import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

const cookieSecrets: string[] = [];

const sessionSecret = process.env["SESSION_SECRET"] ?? "";
if (sessionSecret) cookieSecrets.push(sessionSecret);

const sessionSecretOld = process.env["SESSION_SECRET_OLD"] ?? "";
if (sessionSecretOld) cookieSecrets.push(sessionSecretOld);

app.use(cookieParser(cookieSecrets.length > 0 ? cookieSecrets : undefined));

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
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
