import { Router } from "express";
import { db, capturedEmails } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const adminKey = process.env["ADMIN_API_KEY"];
  const provided = req.headers["x-admin-key"];

  if (!adminKey || provided !== adminKey) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const emails = await db
      .select()
      .from(capturedEmails)
      .orderBy(desc(capturedEmails.capturedAt));
    res.json({ count: emails.length, emails });
  } catch (err) {
    req.log.error({ err }, "Error fetching captured emails");
    res.status(500).json({ error: "Failed to fetch emails" });
  }
});

export default router;
