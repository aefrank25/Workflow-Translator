import { Router } from "express";
import { db, capturedEmails } from "@workspace/db";
import { z } from "zod/v4";

const router = Router();

const CaptureEmailBody = z.object({
  email: z.email(),
  source: z.string().optional().default("unknown"),
});

router.post("/", async (req, res) => {
  const parseResult = CaptureEmailBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "A valid email address is required" });
    return;
  }

  const { email, source } = parseResult.data;

  try {
    await db.insert(capturedEmails).values({ email, source });
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error saving captured email");
    res.status(500).json({ error: "Failed to save email" });
  }
});

export default router;
