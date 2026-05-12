import { Router, Request, Response } from "express";
import { db, capturedEmails, adminSessions } from "@workspace/db";
import { desc, eq, gte, and } from "drizzle-orm";
import { randomUUID } from "crypto";

const router = Router();

const COOKIE_NAME = "admin_session";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

async function isSessionValid(req: Request): Promise<boolean> {
  if (!process.env["ADMIN_API_KEY"]) return false;
  const signed = req.signedCookies as Record<string, string | false>;
  const token = signed[COOKIE_NAME];
  if (!token || typeof token !== "string") return false;

  const now = new Date();
  const rows = await db
    .select()
    .from(adminSessions)
    .where(eq(adminSessions.token, token))
    .limit(1);

  if (rows.length === 0) return false;
  return rows[0].expiresAt > now;
}

function checkAuth(req: Request, res: Response): boolean {
  const adminKey = process.env["ADMIN_API_KEY"];
  const provided = req.headers["x-admin-key"];

  if (!adminKey || provided !== adminKey) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

async function checkAuthOrSession(req: Request, res: Response): Promise<boolean> {
  if (await isSessionValid(req)) return true;
  return checkAuth(req, res);
}

router.get("/", async (req: Request, res: Response) => {
  if (!checkAuth(req, res)) return;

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

router.get("/export", async (req: Request, res: Response) => {
  if (!(await checkAuthOrSession(req, res))) return;

  try {
    const emails = await db
      .select()
      .from(capturedEmails)
      .orderBy(desc(capturedEmails.capturedAt));

    const csvCell = (value: string): string => {
      const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const rows = [
      ["email", "source", "captured_at"],
      ...emails.map((e) => [
        csvCell(e.email),
        csvCell(e.source),
        `"${e.capturedAt.toISOString()}"`,
      ]),
    ];

    const csv = rows.map((r) => r.join(",")).join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="emails.csv"'
    );
    res.send(csv);
  } catch (err) {
    req.log.error({ err }, "Error exporting captured emails");
    res.status(500).json({ error: "Failed to export emails" });
  }
});

router.post("/view", async (req: Request, res: Response) => {
  const adminKey = process.env["ADMIN_API_KEY"];
  const provided: string = (req.body as { key?: string }).key ?? "";

  if (!adminKey || provided !== adminKey) {
    res.setHeader("Content-Type", "text/html");
    res.status(200).send(renderLoginPage("Invalid API key. Please try again."));
    return;
  }

  const token = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const adminIdentifier = "admin";

  await db.insert(adminSessions).values({ token, adminIdentifier, expiresAt });

  res.cookie(COOKIE_NAME, token, {
    signed: true,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env["NODE_ENV"] === "production",
    maxAge: SESSION_DURATION_MS,
  });

  res.redirect(303, "/api/admin/emails/view");
});

router.get("/view", async (req: Request, res: Response) => {
  if (!(await isSessionValid(req))) {
    res.setHeader("Content-Type", "text/html");
    res.send(renderLoginPage());
    return;
  }

  try {
    const sourceFilter =
      typeof req.query["source"] === "string" && req.query["source"]
        ? req.query["source"]
        : null;

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [allEmails, todayEmails, weekEmails] = await Promise.all([
      db.select().from(capturedEmails).orderBy(desc(capturedEmails.capturedAt)),
      db.select().from(capturedEmails).where(gte(capturedEmails.capturedAt, startOfToday)),
      db.select().from(capturedEmails).where(gte(capturedEmails.capturedAt, sevenDaysAgo)),
    ]);

    const filtered = sourceFilter
      ? allEmails.filter((e) => e.source === sourceFilter)
      : allEmails;

    const allSources = [...new Set(allEmails.map((e) => e.source))].sort();

    res.setHeader("Content-Type", "text/html");
    res.send(
      renderDashboard(filtered, {
        total: allEmails.length,
        today: todayEmails.length,
        week: weekEmails.length,
        sources: allSources,
        activeSource: sourceFilter,
      })
    );
  } catch (err) {
    req.log.error({ err }, "Error fetching captured emails for view");
    res.setHeader("Content-Type", "text/html");
    res.status(500).send(renderLoginPage("Server error loading data. Please try again."));
  }
});

router.post("/logout", async (req: Request, res: Response) => {
  const signed = req.signedCookies as Record<string, string | false>;
  const token = signed[COOKIE_NAME];
  if (token && typeof token === "string") {
    await db.delete(adminSessions).where(eq(adminSessions.token, token));
  }
  res.clearCookie(COOKIE_NAME);
  res.redirect(303, "/api/admin/emails/view");
});

function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLoginPage(errorMsg = ""): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin — Sign In</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f5f5f5; color: #111; padding: 2rem;
    }
    .card {
      max-width: 380px; margin: 6rem auto; background: #fff;
      border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.10); padding: 2rem;
    }
    h1 { font-size: 1.3rem; margin-bottom: 1rem; }
    label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem; color: #374151; }
    input {
      width: 100%; padding: 0.55rem 0.75rem; border: 1px solid #d1d5db;
      border-radius: 6px; font-size: 0.95rem; outline: none;
    }
    input:focus { border-color: #6366f1; box-shadow: 0 0 0 2px #e0e7ff; }
    button {
      margin-top: 1rem; width: 100%; background: #4f46e5; color: #fff;
      border: none; border-radius: 6px; padding: 0.65rem; font-size: 0.95rem;
      font-weight: 600; cursor: pointer;
    }
    button:hover { background: #4338ca; }
    .error { color: #dc2626; font-size: 0.85rem; margin-top: 0.6rem; min-height: 1.2em; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Admin — Waitlist Emails</h1>
    <form method="POST" action="/api/admin/emails/view">
      <label for="key">API Key</label>
      <input id="key" name="key" type="password" placeholder="Enter your admin API key" autofocus />
      <button type="submit">Sign in</button>
      ${errorMsg ? `<p class="error">${esc(errorMsg)}</p>` : ""}
    </form>
  </div>
</body>
</html>`;
}

interface CapturedEmail {
  email: string;
  source: string;
  capturedAt: Date;
}

interface DashboardStats {
  total: number;
  today: number;
  week: number;
  sources: string[];
  activeSource: string | null;
}

function renderDashboard(emails: CapturedEmail[], stats: DashboardStats): string {
  const rows = emails
    .map(
      (e) =>
        `<tr>
          <td>${esc(e.email)}</td>
          <td><span class="source-tag">${esc(e.source)}</span></td>
          <td>${e.capturedAt.toISOString().replace("T", " ").slice(0, 19)} UTC</td>
        </tr>`
    )
    .join("");

  const tableBody =
    emails.length === 0
      ? `<tr><td colspan="3" class="empty">No emails${stats.activeSource ? ` for source "${esc(stats.activeSource)}"` : ""} yet.</td></tr>`
      : rows;

  const filterOptions = [
    `<a href="/api/admin/emails/view" class="filter-btn${!stats.activeSource ? " active" : ""}">All sources</a>`,
    ...stats.sources.map(
      (s) =>
        `<a href="/api/admin/emails/view?source=${encodeURIComponent(s)}" class="filter-btn${stats.activeSource === s ? " active" : ""}">${esc(s)}</a>`
    ),
  ].join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Waitlist Emails — Admin</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f5f5f5; color: #111; padding: 2rem; min-height: 100vh;
    }
    .top-bar {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;
    }
    h1 { font-size: 1.4rem; font-weight: 700; }
    .actions { display: flex; gap: 0.5rem; align-items: center; }
    .btn-primary {
      background: #4f46e5; color: #fff; text-decoration: none; border: none;
      border-radius: 6px; padding: 0.5rem 1.1rem; font-size: 0.875rem;
      font-weight: 600; cursor: pointer; display: inline-block;
    }
    .btn-primary:hover { background: #4338ca; }
    .btn-ghost {
      background: transparent; color: #6b7280; border: 1px solid #d1d5db;
      border-radius: 6px; padding: 0.5rem 1rem; font-size: 0.875rem;
      font-weight: 500; cursor: pointer;
    }
    .btn-ghost:hover { background: #f3f4f6; color: #111; }

    .stats {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem; margin-bottom: 1.5rem;
    }
    .stat-card {
      background: #fff; border-radius: 10px; padding: 1.1rem 1.25rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.07);
    }
    .stat-label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
      letter-spacing: 0.05em; color: #6b7280; margin-bottom: 0.35rem; }
    .stat-value { font-size: 1.9rem; font-weight: 700; color: #111; line-height: 1; }

    .filters {
      display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1rem;
    }
    .filter-btn {
      text-decoration: none; font-size: 0.8rem; font-weight: 500;
      padding: 0.3rem 0.75rem; border-radius: 9999px;
      border: 1px solid #d1d5db; color: #374151; background: #fff;
    }
    .filter-btn:hover { border-color: #6366f1; color: #4f46e5; }
    .filter-btn.active { background: #e0e7ff; border-color: #a5b4fc; color: #3730a3; font-weight: 600; }

    .card { background: #fff; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.07); overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    thead { background: #f9fafb; }
    th {
      text-align: left; padding: 0.7rem 1rem; border-bottom: 1px solid #e5e7eb;
      font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.05em; color: #6b7280;
    }
    td { text-align: left; padding: 0.75rem 1rem; border-bottom: 1px solid #f0f0f0; font-size: 0.9rem; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: #fafafa; }
    .source-tag {
      display: inline-block; font-size: 0.75rem; font-weight: 500;
      padding: 0.15rem 0.55rem; border-radius: 9999px;
      background: #f3f4f6; color: #374151; border: 1px solid #e5e7eb;
    }
    .empty { text-align: center; padding: 3rem; color: #9ca3af; font-size: 0.95rem; }
    .row-count { font-size: 0.8rem; color: #9ca3af; margin-bottom: 0.5rem; }
  </style>
</head>
<body>
  <div class="top-bar">
    <h1>Waitlist Emails</h1>
    <div class="actions">
      <a class="btn-primary" href="/api/admin/emails/export">Download CSV</a>
      <form method="POST" action="/api/admin/emails/logout" style="margin:0;">
        <button type="submit" class="btn-ghost">Sign out</button>
      </form>
    </div>
  </div>

  <div class="stats">
    <div class="stat-card">
      <div class="stat-label">Total captured</div>
      <div class="stat-value">${stats.total}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Today</div>
      <div class="stat-value">${stats.today}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Last 7 days</div>
      <div class="stat-value">${stats.week}</div>
    </div>
  </div>

  ${stats.sources.length > 1 ? `<div class="filters">${filterOptions}</div>` : ""}

  <p class="row-count">${emails.length} email${emails.length !== 1 ? "s" : ""}${stats.activeSource ? ` · ${esc(stats.activeSource)}` : ""}</p>

  <div class="card">
    <table>
      <thead>
        <tr><th>Email</th><th>Source</th><th>Captured At</th></tr>
      </thead>
      <tbody>${tableBody}</tbody>
    </table>
  </div>
</body>
</html>`;
}

export default router;
