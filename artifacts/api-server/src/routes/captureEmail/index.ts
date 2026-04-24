import { Router } from "express";
import { db, capturedEmails } from "@workspace/db";

const router = Router();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/", async (req, res) => {
  const { email, source } = req.body ?? {};

  if (!email || typeof email !== "string" || !isValidEmail(email)) {
    res.status(400).json({ error: "A valid email address is required" });
    return;
  }

  const safeSource = typeof source === "string" ? source.slice(0, 64) : "unknown";

  try {
    await db
      .insert(capturedEmails)
      .values({ email: email.trim(), source: safeSource })
      .onConflictDoNothing();
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error saving captured email");
    res.status(500).json({ error: "Failed to save email" });
  }
});

export default router;
