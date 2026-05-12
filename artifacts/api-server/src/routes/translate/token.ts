import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { issueTranslateToken } from "../../lib/translateToken";

const router = Router();

const tokenRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

router.post("/", tokenRateLimit, (req, res) => {
  const ip = req.ip ?? "unknown";
  const token = issueTranslateToken(ip);
  res.json({ token });
});

export default router;
