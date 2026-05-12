import React, { useState, useRef, useEffect } from "react";
import { useUser } from "@clerk/react";
import { WorkflowOutput } from "@/types/workflow";
import { SAMPLE_INPUT } from "@/lib/sampleWorkflow";
import ResultOutput from "@/components/ResultOutput";
import LoadingState from "@/components/LoadingState";
import PostResultCTA from "@/components/PostResultCTA";
import PaidUnlockCTA from "@/components/PaidUnlockCTA";
import AppHeader from "@/components/AppHeader";
import { useUsageLimit } from "@/hooks/useUsageLimit";

const PENDING_REPORT_KEY = "wt:pendingReport";
const SAVED_REPORT_KEY = "wt:savedReportId";

type AppState = "input" | "loading" | "result" | "error";

const PILL_PROMPTS: Record<string, string> = {
  "Client onboarding":
    "When a new client signs up, I send them a welcome email manually, then follow up a few days later to schedule a kickoff call. I track their info in a spreadsheet, but sometimes details fall through the cracks — like missing signed contracts or not sending login credentials on time. Handoffs between sales and delivery are mostly done over Slack and often require chasing people down.",
  "Scheduling and booking":
    "Clients book appointments by texting or emailing me directly. I check my calendar manually, reply with available times, and sometimes double-book by accident. Reminders go out if I remember. Rescheduling is a long back-and-forth thread. I have no-shows I don't track and no system for cancellations.",
  "Intake and follow-up":
    "New leads come in through a web form, social DMs, and referrals. I copy their info into a spreadsheet, try to respond within a day, and set a phone reminder to follow up if I don't hear back. Some leads go cold because I forget to follow up. There's no consistent intake process and qualification happens informally during the first call.",
  "Order management":
    "Orders come in through our website and sometimes by phone. I manually update a spreadsheet with order details, email the warehouse team, and cc the customer. Fulfillment status is tracked by checking in with the warehouse over chat. Customers often email asking for updates, and I have to chase the team for an answer each time.",
  "Content approvals":
    "Content goes through a few rounds of review before publishing. Writers submit drafts in a shared Google Doc, then tag me in a comment. I review, leave notes, and send back. Sometimes I forget to check for new submissions. Final approval happens over email, but it's easy to lose track of which version is approved and which is still in review.",
  "Inventory coordination":
    "I check stock levels a few times a week by logging into our system and manually counting what's low. I text or email the supplier when I need to reorder. Lead times vary and I sometimes run out before the order arrives. There's no automatic trigger for reorders and the process depends on me remembering to check.",
  "Team handoffs":
    "When a project moves from one team to another — like from sales to implementation — the handoff is usually a verbal summary in a meeting or a quick Slack message. Context gets lost, tasks are duplicated, and the receiving team often has to go back to the original team with questions. There's no formal handoff document or checklist in place.",
  "Lead tracking":
    "New leads come from referrals, LinkedIn, and the website. I add them to a spreadsheet with the date and source, then try to follow up within 48 hours. I track deal stage in a separate column but it gets out of date quickly. I don't have a clear pipeline and it's hard to tell which leads are warm versus cold without reading through old email threads.",
};

export default function Home() {
  const [appState, setAppState] = useState<AppState>("input");
  const [description, setDescription] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [output, setOutput] = useState<WorkflowOutput | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showLimitCapture, setShowLimitCapture] = useState(false);
  const [limitAnalyzing, setLimitAnalyzing] = useState(false);
  const [limitEmail, setLimitEmail] = useState("");
  const [limitEmailSubmitted, setLimitEmailSubmitted] = useState(false);
  const [shortInputMessage, setShortInputMessage] = useState("");
  const { hasReachedLimit, incrementUsage } = useUsageLimit();
  const { isSignedIn, isLoaded: userLoaded } = useUser();
  const [savedReportId, setSavedReportId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SAVED_REPORT_KEY);
    } catch {
      return null;
    }
  });

  const savingRef = useRef(false);
  const [reportIsPaid, setReportIsPaid] = useState(false);
  const [printMode, setPrintMode] = useState<"free" | "full">("free");
  const restoredRef = useRef(false);

  // After a successful Stripe checkout the user lands back here with
  // ?paidReport=<id>. Fetch the report from the server (source of truth for
  // is_paid) and render it in the unlocked state.
  useEffect(() => {
    if (!userLoaded) return;
    if (restoredRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const paidId = params.get("paidReport");
    if (!paidId) return;
    restoredRef.current = true;

    if (!isSignedIn) {
      // Not signed in — bounce to sign-in then come back here.
      const here = window.location.pathname + window.location.search;
      const base = import.meta.env.BASE_URL;
      window.location.href = `${base}sign-in?redirect_url=${encodeURIComponent(here)}`;
      return;
    }

    (async () => {
      try {
        const res = await fetch(
          `${import.meta.env.BASE_URL}api/reports/${encodeURIComponent(paidId)}`,
          { credentials: "include", cache: "no-store" },
        );
        if (!res.ok) return;
        const json = await res.json();
        const report = json?.report;
        if (!report) return;
        setOutput(report.reportJson as WorkflowOutput);
        setReportIsPaid(Boolean(report.isPaid));
        setSavedReportId(report.id);
        try {
          sessionStorage.setItem(SAVED_REPORT_KEY, report.id);
          sessionStorage.removeItem(PENDING_REPORT_KEY);
        } catch {}
        setAppState("result");
        // Clean the query string so a refresh doesn't re-trigger this.
        const url = new URL(window.location.href);
        url.searchParams.delete("paidReport");
        url.searchParams.delete("paidCancelled");
        window.history.replaceState({}, "", url.pathname + url.search);
      } catch {
        // Leave URL alone; the user can retry.
      }
    })();
  }, [userLoaded, isSignedIn]);

  // Anonymous-to-signed-in handoff: when a user signs in and an unsaved
  // report is sitting in sessionStorage, persist it to their account.
  useEffect(() => {
    if (!userLoaded || !isSignedIn) return;
    if (savedReportId) return;
    if (savingRef.current) return;
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(PENDING_REPORT_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    let parsed: { pendingId: string } | null = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      try { sessionStorage.removeItem(PENDING_REPORT_KEY); } catch {}
      return;
    }
    if (!parsed || typeof parsed.pendingId !== "string") return;

    let cancelled = false;
    savingRef.current = true;
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}api/reports`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ pendingId: parsed!.pendingId }),
        });
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;
        const id: string | undefined = json?.report?.id;
        if (id) {
          try {
            sessionStorage.setItem(SAVED_REPORT_KEY, id);
            sessionStorage.removeItem(PENDING_REPORT_KEY);
          } catch {}
          setSavedReportId(id);
          setReportIsPaid(Boolean(json?.report?.isPaid));
        }
      } catch {
        // Network error — leave pendingReport in place; will retry on next mount/auth change.
      } finally {
        savingRef.current = false;
      }
    })();
    return () => { cancelled = true; };
  }, [userLoaded, isSignedIn, savedReportId]);

  const handleLimitEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitEmail.trim()) return;
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/capture-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: limitEmail.trim(),
          source: "limit-form",
        }),
      });
      if (!res.ok) {
        console.error("Failed to save email, server returned", res.status);
      }
    } catch (err) {
      console.error("Failed to save email:", err);
    }
    setLimitEmailSubmitted(true);
  };

  const handleLoadSample = () => {
    setDescription(SAMPLE_INPUT);
  };

  const handlePillClick = (label: string) => {
    const prompt = PILL_PROMPTS[label];
    if (!prompt) return;
    setDescription(prompt);
    setShortInputMessage("");
    setShowLimitCapture(false);
    setTimeout(() => {
      textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      textareaRef.current?.focus();
    }, 50);
  };

  const handleTranslate = async () => {
    if (!description.trim()) {
      setShortInputMessage("Add a little more detail about how the process currently works so the analysis can identify workflow stages, gaps, and recommendations accurately.");
      return;
    }
    setShortInputMessage("");

    if (hasReachedLimit) {
      setLimitAnalyzing(true);
      setTimeout(() => {
        setLimitAnalyzing(false);
        setShowLimitCapture(true);
      }, 400);
      return;
    }

    setAppState("loading");
    setErrorMessage("");

    try {
      const tokenRes = await fetch(`${import.meta.env.BASE_URL}api/translate/token`, {
        method: "POST",
      });
      if (!tokenRes.ok) {
        const err = await tokenRes.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || "Failed to start translation. Please try again.");
      }
      const { token } = await tokenRes.json() as { token: string };

      const response = await fetch(`${import.meta.env.BASE_URL}api/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Translate-Token": token },
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!response.ok) {
        const err = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || `Server error: ${response.status}`);
      }

      const { report, pendingId } = await response.json();
      setOutput(report);
      incrementUsage();
      setAppState("result");
      setReportIsPaid(false);
      // Stash the server-issued pendingId so the full report (including premium
      // fields stored server-side) can be claimed when the user signs in.
      // The actual report JSON is never held client-side before payment.
      try {
        sessionStorage.setItem(
          PENDING_REPORT_KEY,
          JSON.stringify({ pendingId }),
        );
        sessionStorage.removeItem(SAVED_REPORT_KEY);
        setSavedReportId(null);
      } catch {}
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to translate workflow. Please try again.",
      );
      setAppState("error");
    }
  };

  const handleReset = () => {
    setAppState("input");
    setOutput(null);
    setDescription("");
    setErrorMessage("");
    setShowLimitCapture(false);
    setShortInputMessage("");
    try {
      sessionStorage.removeItem(PENDING_REPORT_KEY);
      sessionStorage.removeItem(SAVED_REPORT_KEY);
    } catch {}
    setSavedReportId(null);
    setReportIsPaid(false);
  };

  const handleCheckout = async () => {
    if (!savedReportId) {
      throw new Error("Report is still being saved. Please try again in a moment.");
    }
    const res = await fetch(
      `${import.meta.env.BASE_URL}api/reports/${encodeURIComponent(savedReportId)}/checkout`,
      { method: "POST", credentials: "include" },
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error || `Could not start checkout (${res.status}).`);
    }
    const json = await res.json();
    if (json?.alreadyPaid) {
      // Already unlocked — refetch and reveal.
      setReportIsPaid(true);
      return;
    }
    if (typeof json?.url === "string") {
      window.location.href = json.url;
      return;
    }
    throw new Error("Checkout did not return a redirect URL.");
  };

  const handlePrint = () => {
    // Switch to "full" print mode if the report is unlocked, then restore.
    if (reportIsPaid) {
      setPrintMode("full");
      // Defer print so React commits the new render first.
      setTimeout(() => {
        window.print();
        setTimeout(() => setPrintMode("free"), 0);
      }, 50);
    } else {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      {/* Hero Section */}
      {appState === "input" && (
        <div className="border-b border-border bg-gradient-to-b from-card to-background">
          <div className="max-w-5xl mx-auto px-6 py-7 sm:py-12 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4 max-w-4xl mx-auto leading-tight">
              Turn messy workflows into a clear operational plan.
            </h1>
            <p className="text-base sm:text-lg mx-auto leading-loose max-w-xl sm:max-w-2xl px-4 sm:px-0 font-medium text-[#303742] text-center">Describe how work actually happens across texts, spreadsheets, calendars, DMs, and memory. Identify bottlenecks, unclear ownership, operational risks, and what to improve first.</p>
          </div>
        </div>
      )}
      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8 sm:py-10">
        {/* Input State */}
        {(appState === "input" || appState === "error") && (
          <div className="max-w-2xl mx-auto -mt-4">
            <div className="bg-card border border-card-border rounded-xl p-6 sm:p-10 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <label
                  htmlFor="process-input"
                  className="text-sm font-semibold text-foreground"
                >
                  Describe how work currently happens
                </label>
                <button
                  onClick={handleLoadSample}
                  className="text-xs text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors"
                >See example analysis →</button>
              </div>
              <p className="text-xs text-foreground mb-3">Include the messy parts too: missed follow-ups, manual tracking, unclear ownership, duplicate work, scheduling issues, or scattered communication.</p>

              <textarea
                id="process-input"
                ref={textareaRef}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setShowLimitCapture(false);
                  setShortInputMessage("");
                }}
                placeholder="Clients message me on Instagram or text. I try to respond, check my calendar, sometimes double book, and follow up later if I remember."
                className="w-full h-48 px-4 py-3 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-foreground/55 resize-none hover:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-ring/70 focus:border-ring transition-all"
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                Avoid submitting passwords, financial account details, health records, or other sensitive information.
              </p>
              {appState === "error" && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
                  {errorMessage}
                </div>
              )}

              {shortInputMessage && (
                <p className="text-xs text-amber-600 mt-1">
                  {shortInputMessage}
                </p>
              )}

              {showLimitCapture ? (
                <div className="rounded-lg border border-border bg-muted/30 px-4 py-4">
                  {limitEmailSubmitted ? (
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-emerald-600"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          You're on the early-access list.
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          We'll reach out as more analyses and the full operations
                          blueprint become available.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-muted-foreground mb-2">
                        Nice — you've already run your first workflow.
                      </p>
                      <p className="text-sm font-semibold text-foreground mb-1">
                        Keep going — join early access
                      </p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Enter your email to run another workflow and get updates as more analyses become available.
                      </p>
                      <form
                        onSubmit={handleLimitEmailSubmit}
                        className="flex gap-2"
                      >
                        <input
                          type="email"
                          value={limitEmail}
                          onChange={(e) => setLimitEmail(e.target.value)}
                          placeholder="your@email.com"
                          required
                          autoFocus
                          className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                        />
                        <button
                          type="submit"
                          className="shrink-0 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
                        >
                          Continue →
                        </button>
                      </form>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={handleTranslate}
                    disabled={limitAnalyzing}
                    className="mt-5 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all active:scale-[0.99]"
                  >
                    {limitAnalyzing ? "Analyzing…" : "Generate My Analysis →"}
                  </button>
                  <p className="text-xs text-muted-foreground text-center mt-3">No signup required to try it.</p>
                </>
              )}

              {/* What you'll get */}
              <div className="mt-6 sm:mt-8">
                <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                  What you'll get
                </p>
                <ul className="grid grid-cols-1 gap-y-2.5">
                  {[
                    "Your biggest operational risk",
                    "The top 3 improvements to prioritize",
                    "A mapped workflow with clear stages",
                    "Gaps and friction points rated by severity",
                    "A recommended system structure",
                    "Metrics to track operational improvement",
                  ].map((node, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2.5 text-sm text-muted-foreground"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-primary shrink-0"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {node}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Common workflows people analyze */}
            <div className="mt-8 sm:mt-12">
              <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-4">
                Common workflows people analyze
              </p>
              <div className="flex flex-wrap gap-2 px-1 sm:px-0">
                {[
                  "Client onboarding",
                  "Scheduling and booking",
                  "Intake and follow-up",
                  "Order management",
                  "Content approvals",
                  "Inventory coordination",
                  "Team handoffs",
                  "Lead tracking",
                ].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handlePillClick(label)}
                    className="inline-flex items-center px-3 py-1.5 rounded-full border border-border bg-card text-xs font-medium text-foreground/80 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Built for */}
            <div className="mt-8 sm:mt-12">
              <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                Built for
              </p>
              <p className="text-sm text-foreground/65 leading-relaxed">
                Service businesses and professional practices · Agencies and creative studios · Office managers and admin teams · Operations managers and coordinators · Teams running manual workflows · Spreadsheet-driven businesses
              </p>
            </div>

            {/* How the analysis works */}
            <div className="mt-8 sm:mt-12">
              <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                How the analysis works
              </p>
              <ul className="space-y-2 sm:space-y-1.5">
                {[
                  "Reads how your workflow currently operates",
                  "Maps stages, handoffs, and ownership gaps",
                  "Identifies friction points and likely failure areas",
                  "Highlights operational risks by severity",
                  "Prioritizes what to improve first",
                ].map((item) => (
                  <li key={item} className="text-sm text-foreground/65">
                    – {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Demo video */}
            <div className="mt-8 sm:mt-12 max-w-lg sm:max-w-2xl mx-auto mb-8">
              <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-4">
                See it in action
              </p>
              <div
                className="relative w-full pb-[50%] sm:pb-[56.25%]"
              >
                <iframe
                  src="https://www.youtube.com/embed/7oXmjvrB3aY"
                  title="See how it works"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {appState === "loading" && <LoadingState />}

        {/* Result State */}
        {appState === "result" && output && (
          <>
            <ResultOutput
              output={output}
              onReset={handleReset}
              printMode={printMode}
              unlocked={reportIsPaid}
            />
            <div
              className="mt-6 flex flex-col items-center gap-3 print:hidden"
              id="print-btn"
            >
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border bg-card text-sm font-medium text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                Save to PDF / Print
              </button>
              <p className="text-xs text-muted-foreground italic text-center max-w-md mb-8">
                AI-generated analysis for informational and planning purposes only. May contain inaccuracies and should not replace professional judgment.
              </p>
            </div>
            {!reportIsPaid && (
              <PaidUnlockCTA
                isSignedIn={Boolean(isSignedIn)}
                reportId={savedReportId}
                saving={savingRef.current}
                onCheckout={handleCheckout}
              />
            )}
            {hasReachedLimit && (
              <div className="mt-6 print:hidden" id="post-result-cta">
                <PostResultCTA />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
