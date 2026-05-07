import { useState } from "react";
import { WorkflowOutput } from "@/types/workflow";
import { SAMPLE_INPUT } from "@/lib/sampleWorkflow";
import ResultOutput from "@/components/ResultOutput";
import LoadingState from "@/components/LoadingState";
import PostResultCTA from "@/components/PostResultCTA";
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
      setShortInputMessage("Please enter a bit more detail before analyzing.");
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
          <div className="max-w-5xl mx-auto px-6 py-10 sm:py-12 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-5">
              No signup required
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4 max-w-3xl mx-auto leading-tight">
              Uncover workflow failures.<br />Get prioritized fixes.
            </h1>
            <p className="text-lg mx-auto leading-relaxed text-center sm:whitespace-nowrap font-medium text-[#303742]">Workflow Translator analyzes how work actually happens, identifies failure points, and shows you what to fix first.</p>
            <p className="mt-2 mx-auto text-[12px] text-center sm:whitespace-nowrap font-medium text-[#2a2f3bd6]">Example: A booking workflow revealed double bookings, missed follow-ups, and unclear confirmation ownership.</p>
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
                  Describe your current process
                </label>
                <button
                  onClick={handleLoadSample}
                  className="text-sm text-primary hover:text-primary/80 font-medium transition-colors border border-primary/30 hover:border-primary/60 px-3 py-1 rounded-lg"
                >
                  Try a sample workflow (see output)→
                </button>
              </div>
              <p className="text-xs text-foreground mb-3">Write or paste how the process currently works. Messy is fine.</p>

              <p className="text-xs text-muted-foreground mb-3 max-w-lg leading-relaxed">
                <span className="font-medium text-foreground">Example:</span>{" "}
                Clients message me on Instagram or text. I try to respond, check
                my calendar, sometimes double book, and follow up later if I
                remember.
              </p>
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
              <div className="flex items-center justify-between mt-1.5 mb-3">
                <p className="text-xs text-muted-foreground">
                  {description.length === 0
                    ? "A few sentences works best (about 2–4 sentences)"
                    : `${description.length} characters`}
                </p>
                {description.length > 0 && description.length < 200 && (
                  <p className="text-xs text-amber-600">
                    Add more detail for better results
                  </p>
                )}
              </div>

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
                          You're on the list.
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          We'll reach out when additional analyses and saved
                          results become available.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-muted-foreground mb-2">
                        You've already run your first workflow — keep going.
                      </p>
                      <p className="text-sm font-semibold text-foreground mb-1">
                        Keep going
                      </p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Enter your email to run another workflow.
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
                    {limitAnalyzing ? "Analyzing…" : "Analyze My Workflow →"}
                  </button>
                  {description.trim().length > 0 &&
                    description.trim().length < 200 && (
                      <p className="text-center text-xs text-muted-foreground mt-2">
                        More detail will produce a more accurate analysis.
                      </p>
                    )}
                </>
              )}

              {/* What you'll get */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                  What you'll get
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                  {[
                    "The single biggest failure point in your process",
                    "The first 3 things to fix, in priority order",
                    "Every stage of your workflow, mapped and named",
                    "All gaps and friction points, rated by risk",
                    "A recommended system structure with fields and statuses",
                    "Metrics to know if improvements are working",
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

            {/* How it works */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  ),
                  title: "Describe your process",
                  desc: "Write how your workflow actually runs — no need to clean it up first.",
                },
                {
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  ),
                  title: "Get a full analysis",
                  desc: "Workflow Translator maps every stage, surfaces gaps, and rates them by risk level.",
                },
                {
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  ),
                  title: "Know what to fix first",
                  desc: "You get a prioritized fix plan, a recommended system structure, and metrics to track.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center text-center px-5 py-8 rounded-lg bg-muted/60 shadow-sm"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-3">
                    {item.icon}
                  </div>
                  <p className="text-base font-semibold text-foreground mb-1 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-foreground/70 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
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
            {hasReachedLimit && (
              <div className="mt-10 print:hidden" id="post-result-cta">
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
