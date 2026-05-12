import { Router, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { db, reports, pendingReports } from "@workspace/db";
import { eq, and, desc, gt } from "drizzle-orm";
import {
  getStripeClient,
  getPriceId,
  REPORT_UNLOCK_PRICE_CENTS,
  REPORT_UNLOCK_PRODUCT_NAME,
} from "../../lib/stripe";
import { redactPremiumFields } from "../../lib/redactReport";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const router = Router();

interface AuthedRequest extends Request {
  userId?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const auth = getAuth(req);
  const claims = auth?.sessionClaims as { userId?: string } | null | undefined;
  const userId = claims?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
}

// POST /api/reports — save a generated report to current user's account.
// Accepts a pendingId (UUID) returned by POST /api/translate. The server
// looks up the full report from the pending store so premium fields never
// travel through the client.
router.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const { pendingId } = req.body ?? {};

  if (typeof pendingId !== "string" || !UUID_RE.test(pendingId)) {
    res.status(400).json({ error: "pendingId is required and must be a valid UUID" });
    return;
  }

  try {
    // Fetch the pending record — enforce expiry so stale tokens cannot be replayed.
    const [pending] = await db
      .select()
      .from(pendingReports)
      .where(
        and(
          eq(pendingReports.id, pendingId),
          gt(pendingReports.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (!pending) {
      res.status(404).json({ error: "Pending report not found or expired. Please generate a new analysis." });
      return;
    }

    // Persist the full report (including premium fields) under the user's account.
    const [row] = await db
      .insert(reports)
      .values({
        clerkUserId: req.userId!,
        workflowInput: pending.workflowInput,
        reportJson: pending.reportJson,
      })
      .returning();

    // Delete the pending record — it has been consumed.
    await db.delete(pendingReports).where(eq(pendingReports.id, pendingId));

    // Return only the fields the user is entitled to (isPaid=false for new reports).
    const redactedJson = redactPremiumFields(row.reportJson, row.isPaid);
    res.json({ report: { ...row, reportJson: redactedJson } });
  } catch (err) {
    req.log.error({ err }, "Error saving report");
    res.status(500).json({ error: "Failed to save report" });
  }
});

// GET /api/reports — list current user's reports (newest first).
// Premium fields are redacted in each row unless that report is paid for.
router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(reports)
      .where(eq(reports.clerkUserId, req.userId!))
      .orderBy(desc(reports.createdAt));
    const redacted = rows.map((row) => ({
      ...row,
      reportJson: redactPremiumFields(row.reportJson, row.isPaid),
    }));
    res.json({ reports: redacted });
  } catch (err) {
    req.log.error({ err }, "Error listing reports");
    res.status(500).json({ error: "Failed to list reports" });
  }
});

// GET /api/reports/:id — fetch a single report owned by the current user.
// Premium fields are redacted unless the report has been paid for.
router.get("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const rawId = req.params["id"];
  const id = typeof rawId === "string" ? rawId : Array.isArray(rawId) ? rawId[0] : undefined;
  if (!id) {
    res.status(400).json({ error: "id is required" });
    return;
  }

  try {
    const [row] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.id, id), eq(reports.clerkUserId, req.userId!)))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    // Enforce entitlement server-side: strip premium fields until paid.
    const redactedJson = redactPremiumFields(row.reportJson, row.isPaid);
    res.json({ report: { ...row, reportJson: redactedJson } });
  } catch (err) {
    req.log.error({ err }, "Error fetching report");
    res.status(500).json({ error: "Failed to fetch report" });
  }
});

// POST /api/reports/:id/checkout — create a Stripe Checkout session to unlock
// the full report. Auth + ownership enforced. Idempotent for already-paid reports.
// Gated by ENABLE_PAID_CHECKOUT env var; returns 503 when not yet enabled.
router.post("/:id/checkout", requireAuth, async (req: AuthedRequest, res) => {
  if (process.env["ENABLE_PAID_CHECKOUT"] !== "true") {
    res
      .status(503)
      .json({ error: "Paid checkout is not yet available. Join the waitlist." });
    return;
  }

  const rawId = req.params["id"];
  const id = typeof rawId === "string" ? rawId : undefined;
  if (!id || !UUID_RE.test(id)) {
    res.status(400).json({ error: "Invalid report id" });
    return;
  }

  try {
    const [report] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.id, id), eq(reports.clerkUserId, req.userId!)))
      .limit(1);

    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    if (report.isPaid) {
      res.json({ paid: true, alreadyPaid: true });
      return;
    }

    // Derive return URLs from the Referer header so the user lands back on
    // the same artifact path (works regardless of preview-path mounting).
    const referer = req.headers.referer || "";
    let baseUrl: string;
    try {
      const u = new URL(referer);
      baseUrl = `${u.origin}${u.pathname}`;
    } catch {
      const proto = (req.headers["x-forwarded-proto"] as string) || req.protocol;
      const host = req.get("host");
      baseUrl = `${proto}://${host}/`;
    }
    const sep = baseUrl.includes("?") ? "&" : "?";
    const successUrl = `${baseUrl}${sep}paidReport=${encodeURIComponent(id)}`;
    const cancelUrl = `${baseUrl}${sep}paidCancelled=${encodeURIComponent(id)}`;

    const stripe = getStripeClient();
    const priceId = getPriceId();
    const lineItem = priceId
      ? { price: priceId, quantity: 1 }
      : {
          quantity: 1,
          price_data: {
            currency: "usd" as const,
            unit_amount: REPORT_UNLOCK_PRICE_CENTS,
            product_data: { name: REPORT_UNLOCK_PRODUCT_NAME },
          },
        };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [lineItem],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: id,
      metadata: { reportId: id, clerkUserId: req.userId! },
    });

    // Track the session id so the webhook can correlate even if metadata
    // were ever stripped.
    await db
      .update(reports)
      .set({ stripeSessionId: session.id })
      .where(eq(reports.id, id));

    if (!session.url) {
      res.status(500).json({ error: "Stripe did not return a checkout URL" });
      return;
    }
    res.json({ url: session.url });
  } catch (err) {
    req.log.error({ err }, "Error creating Stripe checkout session");
    res.status(500).json({ error: "Failed to start checkout" });
  }
});

export default router;
