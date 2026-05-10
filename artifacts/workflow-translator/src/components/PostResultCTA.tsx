import { useState } from "react";

export default function PostResultCTA() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem("workflowCapturedEmails") || "[]");
      localStorage.setItem(
        "workflowCapturedEmails",
        JSON.stringify([...existing, { email: email.trim(), capturedAt: new Date().toISOString() }])
      );
    } catch {}
    try {
      await fetch(`${import.meta.env.BASE_URL}api/capture-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "post-result-cta" }),
      });
    } catch {}
    setSubmitted(true);
  };

  return (
    <div className="mt-4 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="px-6 py-5">
        {submitted ? (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">You're on the early-access list.</p>
              <p className="text-xs text-muted-foreground mt-0.5">We'll reach out as more analyses and saved results become available.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground mb-0.5">Want updates as more analyses and saved history become available?</p>
              <p className="text-xs text-muted-foreground">Join early access. No spam — we'll only reach out when it's ready.</p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="flex-1 sm:w-52 px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
              <button
                type="submit"
                className="shrink-0 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Join early access
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
