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

if (!process.env["SESSION_SECRET"]) {
  throw new Error(
    "SESSION_SECRET must be set to sign admin session cookies. " +
    "Set SESSION_SECRET before starting the server."
  );
}

if (process.env["SESSION_SECRET_OLD"]) {
  logger.info(
    "SESSION_SECRET_OLD is set — existing sessions signed with the old secret will remain valid during rotation"
  );
} else {
  logger.info(
    "SESSION_SECRET_OLD is not set — to rotate the session secret without logging everyone out, " +
    "set SESSION_SECRET_OLD to the previous SESSION_SECRET value before updating SESSION_SECRET"
  );
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
