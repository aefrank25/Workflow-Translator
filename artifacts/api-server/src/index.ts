import app from "./app";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

if (!process.env["ADMIN_API_KEY"]) {
  logger.warn("ADMIN_API_KEY is not set — all /api/admin/emails requests will be rejected");
}

if (!process.env["SESSION_SECRET"] && !process.env["ADMIN_API_KEY"]) {
  throw new Error(
    "Either SESSION_SECRET or ADMIN_API_KEY must be set to sign admin session cookies. " +
    "Set SESSION_SECRET (preferred) or ADMIN_API_KEY before starting the server."
  );
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
