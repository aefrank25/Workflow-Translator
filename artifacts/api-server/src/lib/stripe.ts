import Stripe from "stripe";

let cachedClient: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (cachedClient) return cachedClient;
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  cachedClient = new Stripe(key);
  return cachedClient;
}

export function getWebhookSecret(): string {
  const s = process.env["STRIPE_WEBHOOK_SECRET"];
  if (!s) throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
  return s;
}

export function getPriceId(): string | undefined {
  const v = process.env["STRIPE_PRICE_ID"];
  return v && v.trim() ? v.trim() : undefined;
}

export const REPORT_UNLOCK_PRICE_CENTS = 1900;
export const REPORT_UNLOCK_PRODUCT_NAME =
  "Workflow Translator — Detailed Workflow Report";
