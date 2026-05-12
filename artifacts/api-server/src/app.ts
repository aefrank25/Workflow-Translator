import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { stripeWebhookHandler } from "./routes/stripe/webhook";
import { logger } from "./lib/logger";

const app: Express = express();

// Trust one proxy hop so req.ip is the real client IP from X-Forwarded-For
// set by the outermost reverse proxy (Replit / cloud load balancer).
// This must be set before any middleware that keys on req.ip (e.g. rate limiting).
app.set("trust proxy", 1);

const cookieSecrets: string[] = [];

const sessionSecret = process.env["SESSION_SECRET"] ?? "";
if (sessionSecret) cookieSecrets.push(sessionSecret);

const sessionSecretOld = process.env["SESSION_SECRET_OLD"] ?? "";
if (sessionSecretOld) cookieSecrets.push(sessionSecretOld);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Clerk proxy must be mounted BEFORE body parsers (it streams raw bytes).
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// Stripe webhook needs the raw request body for signature verification.
// MUST be registered BEFORE express.json() — otherwise the body becomes
// a parsed object and signature verification fails.
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler,
);

app.use(cookieParser(cookieSecrets.length > 0 ? cookieSecrets : undefined));

const allowedOrigins: string[] = (() => {
  const env = process.env["ALLOWED_ORIGINS"];
  if (env) return env.split(",").map((o) => o.trim()).filter(Boolean);
  const replitDomain = process.env["REPLIT_DEV_DOMAIN"];
  if (replitDomain) return [`https://${replitDomain}`];
  return [];
})();

if (allowedOrigins.length === 0) {
  logger.warn(
    "ALLOWED_ORIGINS is not configured and REPLIT_DEV_DOMAIN is not set. " +
      "Cross-origin requests to the API will be blocked. " +
      "Set ALLOWED_ORIGINS to a comma-separated list of permitted origins.",
  );
}

app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, false);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, origin);
      } else {
        callback(null, false);
      }
    },
  }),
);

app.use(express.json({ limit: "50kb" }));
app.use(express.urlencoded({ extended: true, limit: "50kb" }));

app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env["CLERK_PUBLISHABLE_KEY"],
    ),
  })),
);

app.use("/api", router);

export default app;
