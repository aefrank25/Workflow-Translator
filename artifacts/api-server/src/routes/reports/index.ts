import { Router, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { db, reports } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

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

// POST /api/reports — save a generated report to current user's account
router.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const { workflowInput, reportJson } = req.body ?? {};

  if (typeof workflowInput !== "string" || !workflowInput.trim()) {
    res.status(400).json({ error: "workflowInput is required" });
    return;
  }
  if (!reportJson || typeof reportJson !== "object") {
    res.status(400).json({ error: "reportJson is required" });
    return;
  }

  try {
    const [row] = await db
      .insert(reports)
      .values({
        clerkUserId: req.userId!,
        workflowInput: workflowInput.trim(),
        reportJson,
      })
      .returning();
    res.json({ report: row });
  } catch (err) {
    req.log.error({ err }, "Error saving report");
    res.status(500).json({ error: "Failed to save report" });
  }
});

// GET /api/reports — list current user's reports (newest first)
router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(reports)
      .where(eq(reports.clerkUserId, req.userId!))
      .orderBy(desc(reports.createdAt));
    res.json({ reports: rows });
  } catch (err) {
    req.log.error({ err }, "Error listing reports");
    res.status(500).json({ error: "Failed to list reports" });
  }
});

// GET /api/reports/:id — fetch a single report owned by the current user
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
    res.json({ report: row });
  } catch (err) {
    req.log.error({ err }, "Error fetching report");
    res.status(500).json({ error: "Failed to fetch report" });
  }
});

export default router;
