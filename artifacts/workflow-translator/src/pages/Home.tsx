import { useState } from "react";
import { WorkflowOutput } from "@/types/workflow";
import { SAMPLE_INPUT } from "@/lib/sampleWorkflow";
import ResultOutput from "@/components/ResultOutput";
import LoadingState from "@/components/LoadingState";
import PostResultCTA from "@/components/PostResultCTA";
import EarlyAccessCTA from "@/components/EarlyAccessCTA";
import { useUsageLimit } from "@/hooks/useUsageLimit";

type AppState = "input" | "loading" | "result" | "error";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("input");
  const [description, setDescription] = useState("");
  const [output, setOutput] = useState<WorkflowOutput | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showLimitCapture, setShowLimitCapture] = useState(false);
  const [limitAnalyzing, setLimitAnalyzing] = useState(false);
  const [limitEmail, setLimitEmail] = useState("");
  const [limitEmailSubmitted, setLimitEmailSubmitted] = useState(false);
  const [shortInputMessage, setShortInputMessage] = useState("");
  const { hasReachedLimit, incrementUsage } = useUsageLimit();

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
      const response = await fetch(`${import.meta.env.BASE_URL}api/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!response.ok) {
        const err = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      setOutput(data);
      incrementUsage();
      setAppState("result");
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
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card print:hidden">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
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
                className="text-primary-foreground"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
            </div>
            <span className="font-semibold text-foreground">
              Workflow Translator
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Analyst-quality output
          </span>
        </div>
      </header>
      {/* Hero Section */}
      {appState === "input" && (
        <div className="border-b border-border bg-gradient-to-b from-card to-background">
          <div className="max-w-5xl mx-auto px-6 py-7 sm:py-12 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4 max-w-4xl mx-auto leading-tight">
              Turn messy workflows into a clear operational plan.
            </h1>
            <p className="text-lg mx-auto leading-relaxed max-w-2xl font-medium text-[#303742] text-center">Describe how work actually happens across texts, spreadsheets, calendars, DMs, and memory. Get a structured workflow analysis of risks, bottlenecks, and what to fix first.</p>
          </div>
        </div>
      )}
      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8 sm:py-10">
        {/* Input State */}
        {(appState === "input" || appState === "error") && (
          <div className="max-w-2xl mx-auto -mt-4">
            <div className="bg-card border border-card-border rounded-xl p-6 sm:p-8 shadow-sm">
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
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setShowLimitCapture(false);
                  setShortInputMessage("");
                }}
                placeholder="Clients message me on Instagram or text. I try to respond, check my calendar, sometimes double book, and follow up later if I remember."
                className="w-full h-48 px-4 py-3 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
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
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all active:scale-[0.99]"
                  >
                    {limitAnalyzing ? "Analyzing…" : "Generate My Analysis →"}
                  </button>
                </>
              )}

              {/* What you'll get */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                  What you'll get
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                  {[
                    "Your biggest operational risk",
                    "The top 3 improvements to prioritize",
                    "A mapped workflow with clear stages",
                    "Gaps and friction points rated by severity",
                    "A recommended system structure",
                    "Metrics to track operational improvement",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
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
                        className="text-primary mt-0.5 shrink-0"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Common workflows people analyze */}
            <div className="mt-10">
              <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-4">
                Common workflows people analyze
              </p>
              <div className="flex flex-wrap gap-2">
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
                  <span
                    key={label}
                    className="inline-flex items-center px-3 py-1.5 rounded-full border border-border bg-card text-xs font-medium text-foreground/80"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Built for */}
            <div className="mt-8">
              <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                Built for
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Small business owners · Operators and office managers · Agencies and service businesses · Consultants and coordinators · Teams running processes manually
              </p>
            </div>

            {/* Demo video */}
            <div className="mt-14 max-w-2xl mx-auto">
              <div
                className="relative w-full"
                style={{ paddingBottom: "56.25%" }}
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
            <ResultOutput output={output} onReset={handleReset} />
            <EarlyAccessCTA />
            {hasReachedLimit && (
              <div className="mt-6 print:hidden" id="post-result-cta">
                <PostResultCTA />
              </div>
            )}
            <div
              className="mt-6 mb-8 flex justify-center print:hidden"
              id="print-btn"
            >
              <button
                onClick={() => window.print()}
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
            </div>
          </>
        )}
      </main>
    </div>
  );
}
