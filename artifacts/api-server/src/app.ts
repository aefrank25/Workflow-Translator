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
app.use(cors({ credentials: true, origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
