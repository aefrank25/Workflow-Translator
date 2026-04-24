import { Router, Request, Response } from "express";
import { db, capturedEmails } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

function checkAuth(req: Request, res: Response): boolean {
  const adminKey = process.env["ADMIN_API_KEY"];
  const provided = req.headers["x-admin-key"];

  if (!adminKey || provided !== adminKey) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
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
  if (!checkAuth(req, res)) return;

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

router.get("/view", (_req: Request, res: Response) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Captured Emails — Admin</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f5f5f5;
      color: #111;
      padding: 2rem;
    }
    #login {
      max-width: 380px;
      margin: 6rem auto;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.10);
      padding: 2rem;
    }
    #login h1 { font-size: 1.3rem; margin-bottom: 1rem; }
    #login label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem; color: #374151; }
    #login input {
      width: 100%; padding: 0.55rem 0.75rem; border: 1px solid #d1d5db;
      border-radius: 6px; font-size: 0.95rem; outline: none;
    }
    #login input:focus { border-color: #6366f1; box-shadow: 0 0 0 2px #e0e7ff; }
    #login button {
      margin-top: 1rem; width: 100%; background: #4f46e5; color: #fff;
      border: none; border-radius: 6px; padding: 0.65rem; font-size: 0.95rem;
      font-weight: 600; cursor: pointer;
    }
    #login button:hover { background: #4338ca; }
    #error-msg { color: #dc2626; font-size: 0.85rem; margin-top: 0.6rem; min-height: 1.2em; }

    #main { display: none; }
    .header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;
    }
    h1 { font-size: 1.5rem; font-weight: 700; }
    .badge {
      background: #e0e7ff; color: #3730a3; border-radius: 9999px;
      padding: 0.25rem 0.75rem; font-size: 0.85rem; font-weight: 600;
    }
    .export-btn {
      background: #4f46e5; color: #fff; border: none; border-radius: 6px;
      padding: 0.5rem 1.1rem; font-size: 0.9rem; font-weight: 600; cursor: pointer;
    }
    .export-btn:hover { background: #4338ca; }
    .card { background: #fff; border-radius: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    thead { background: #f0f0f0; }
    th, td { text-align: left; padding: 0.75rem 1rem; border-bottom: 1px solid #e5e7eb; font-size: 0.92rem; }
    th { font-weight: 600; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: #fafafa; }
    .empty { text-align: center; padding: 3rem; color: #9ca3af; font-size: 1rem; }
  </style>
</head>
<body>
  <div id="login">
    <h1>Admin — Captured Emails</h1>
    <label for="keyInput">API Key</label>
    <input id="keyInput" type="password" placeholder="Enter your admin API key" />
    <button onclick="load()">Sign in</button>
    <p id="error-msg"></p>
  </div>

  <div id="main">
    <div class="header">
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <h1>Captured Emails</h1>
        <span class="badge" id="count-badge"></span>
      </div>
      <button class="export-btn" onclick="exportCsv()">Download CSV</button>
    </div>
    <div class="card" id="table-container"></div>
  </div>

  <script>
    let currentKey = "";

    async function load() {
      const key = document.getElementById("keyInput").value.trim();
      if (!key) { showError("Please enter your API key."); return; }

      const res = await fetch("/api/admin/emails", {
        headers: { "x-admin-key": key }
      });

      if (res.status === 401) { showError("Invalid API key. Please try again."); return; }
      if (!res.ok) { showError("Server error. Please try again."); return; }

      const data = await res.json();
      currentKey = key;
      renderTable(data.emails);
      document.getElementById("login").style.display = "none";
      document.getElementById("main").style.display = "block";
    }

    function showError(msg) {
      document.getElementById("error-msg").textContent = msg;
    }

    function renderTable(emails) {
      document.getElementById("count-badge").textContent = emails.length + " total";
      const container = document.getElementById("table-container");
      if (emails.length === 0) {
        container.innerHTML = '<p class="empty">No emails captured yet.</p>';
        return;
      }
      const rows = emails.map(e =>
        "<tr><td>" + esc(e.email) + "</td><td>" + esc(e.source) + "</td><td>" +
        e.capturedAt.replace("T", " ").slice(0, 19) + " UTC</td></tr>"
      ).join("");
      container.innerHTML =
        "<table><thead><tr><th>Email</th><th>Source</th><th>Captured At</th></tr></thead><tbody>" +
        rows + "</tbody></table>";
    }

    async function exportCsv() {
      const res = await fetch("/api/admin/emails/export", {
        headers: { "x-admin-key": currentKey }
      });
      if (!res.ok) { alert("Export failed."); return; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "emails.csv";
      a.click();
      URL.revokeObjectURL(url);
    }

    function esc(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    document.getElementById("keyInput").addEventListener("keydown", function(e) {
      if (e.key === "Enter") load();
    });
  </script>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

export default router;
