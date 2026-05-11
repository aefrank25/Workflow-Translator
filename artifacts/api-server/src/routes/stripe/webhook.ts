import type { Request, Response } from "express";
import type Stripe from "stripe";
import { db, reports } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { getStripeClient, getWebhookSecret } from "../../lib/stripe";

export async function stripeWebhookHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const signature = req.headers["stripe-signature"];
  if (!signature || Array.isArray(signature)) {
    res.status(400).json({ error: "Missing stripe-signature header" });
    return;
  }

  if (!Buffer.isBuffer(req.body)) {
    req.log?.error(
      "Stripe webhook body is not a Buffer — express.json() likely ran first.",
    );
    res.status(500).json({ error: "Webhook misconfigured" });
    return;
  }

  let event: Stripe.Event;
  try {
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      getWebhookSecret(),
    );
  } catch (err) {
    req.log?.warn({ err }, "Stripe webhook signature verification failed");
    res.status(400).json({ error: "Invalid signature" });
    return;
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "paid") {
        const reportId =
          (session.metadata && session.metadata["reportId"]) ||
          session.client_reference_id ||
          undefined;
        if (reportId) {
          await db
            .update(reports)
            .set({
              isPaid: true,
              unlockedAt: new Date(),
              stripeSessionId: session.id,
            })
            .where(
              and(eq(reports.id, reportId), eq(reports.isPaid, false)),
            );
        } else {
          req.log?.warn(
            { sessionId: session.id },
            "checkout.session.completed missing reportId metadata",
          );
        }
      }
    }
  } catch (err) {
    req.log?.error({ err, eventType: event.type }, "Stripe webhook handler error");
    res.status(500).json({ error: "Webhook processing error" });
    return;
  }

  res.json({ received: true });
}
