# Threat Model

## Project Overview

Workflow Translator is a pnpm monorepo with a React frontend (`artifacts/workflow-translator`) and an Express 5 API (`artifacts/api-server`). It accepts free-form business-process descriptions, sends them to the Replit OpenAI integration for structured analysis, stores saved reports in PostgreSQL through Drizzle, and optionally unlocks fuller reports through Stripe. Users authenticate with Clerk for saved report access; a separate admin email dashboard is protected by an API key and signed session cookie.

## Assets

- **User reports and workflow descriptions** — these can contain sensitive operational details, customer references, and internal business processes. Unauthorized access would expose customer and business data.
- **Paid report state and Stripe session linkage** — `isPaid`, `stripeSessionId`, and unlock timestamps control access to paid content and must not be forgeable or misapplied.
- **Captured waitlist emails** — the app stores email addresses and source metadata for lead capture and admin export.
- **Admin access secrets and sessions** — `ADMIN_API_KEY`, `SESSION_SECRET`, and `admin_session` cookies protect privileged access to the waitlist-email dashboard.
- **Application secrets and third-party credentials** — Clerk secrets, Stripe secrets, database credentials, and OpenAI integration credentials would allow account compromise, payment abuse, or data exposure if leaked.
- **AI spend and backend availability** — the public translation endpoint can trigger paid upstream LLM calls, so abuse directly affects cost and service availability.

## Trust Boundaries

- **Browser to API** — all frontend input crosses into an untrusted server boundary; the API must validate and constrain requests independent of client logic.
- **API to PostgreSQL** — the API has direct write access to reports, captured emails, and admin sessions; query scope and row ownership must be enforced server-side.
- **API to third parties** — the server calls Clerk, Stripe, and OpenAI with privileged credentials; request metadata, callback authenticity, and redirect targets matter.
- **Public to authenticated user boundary** — `/api/translate` and `/api/capture-email` are public, while `/api/reports*` requires a valid Clerk-backed user identity.
- **Authenticated user to paid-content boundary** — saved reports exist for signed-in users, but full unlock state depends on verified payment state.
- **User-facing app to admin boundary** — `/api/admin/emails*` exposes privileged lead data and must remain isolated from ordinary users and public web traffic.
- **Production to dev-only boundary** — `artifacts/mockup-sandbox` is development-only and should be ignored unless future deployment wiring makes it reachable.

## Scan Anchors

- Production entry points: `artifacts/api-server/src/app.ts`, `artifacts/api-server/src/index.ts`, `artifacts/api-server/src/routes/**`, `artifacts/workflow-translator/src/App.tsx`, `artifacts/workflow-translator/src/pages/Home.tsx`.
- Highest-risk code areas: `routes/translate`, `routes/reports`, `routes/stripe/webhook`, `routes/admin/emails`, `middlewares/clerkProxyMiddleware.ts`.
- Public surfaces: `POST /api/translate`, `POST /api/capture-email`, Clerk proxy path, frontend sign-in/sign-up routes.
- Authenticated surfaces: `/api/reports`, `/api/reports/:id`, `/api/reports/:id/checkout`.
- Admin surface: `/api/admin/emails`, `/api/admin/emails/export`, `/api/admin/emails/view`, `/api/admin/emails/logout`.
- Dev-only / normally ignore: `artifacts/mockup-sandbox`, `artifacts/pitch-deck`, generated `dist/**` outputs unless they become the production source of truth.

## Threat Categories

### Spoofing

User report endpoints rely on Clerk-derived identity. Every protected report route must derive the acting user from verified Clerk auth on the server, not from client-provided identifiers. Admin access must require possession of `ADMIN_API_KEY` or a valid signed admin session cookie backed by the database.

### Tampering

The client is untrusted for usage limits, payment state, redirect parameters, and report ownership. Server routes must validate request bodies, constrain identifiers, and compute or verify any state transition that grants access to stored reports or paid content. Stripe webhook events must be signature-verified before they mutate report state.

### Information Disclosure

Stored reports, captured emails, admin exports, and any operational details submitted to the AI service must not leak across user boundaries or through overly broad browser/API policy. API responses and logs must avoid exposing secrets, raw stack traces, or another user's stored data. Cross-origin behavior must not allow hostile sites to read authenticated responses.

### Denial of Service

`POST /api/translate` is especially sensitive because each successful request can consume paid upstream AI resources. Public routes must enforce server-side abuse controls such as rate limiting, quotas, or equivalent cost guards; client-side gating alone is not a security control. Request sizes and expensive upstream calls should be bounded so anonymous traffic cannot exhaust service capacity or budget.

### Elevation of Privilege

User-owned reports must be scoped by authenticated owner on every read and write path. Paid unlocks must only apply to the intended report after verified payment. Admin dashboard routes must resist bypass via missing session checks, cross-origin tricks, or untrusted proxy/header input. Any trusted proxy metadata used for auth-related host selection must only come from infrastructure the deployment actually controls.
