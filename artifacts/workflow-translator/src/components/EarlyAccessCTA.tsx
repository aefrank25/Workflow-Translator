import { useState } from "react";

export default function EarlyAccessCTA() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await fetch(`${import.meta.env.BASE_URL}api/capture-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "early-access" }),
      });
    } catch {}
    setSubmitted(true);
  };

  return (
    <div
      id="early-access"
      className="mt-10 rounded-xl border border-border bg-card shadow-sm overflow-hidden print:hidden scroll-mt-6"
    >
      <div className="px-6 py-6">
        {submitted ? (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
              <svg
                width="14"
                height="14"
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
                We'll reach out when the full operations blueprint is available.
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-base font-semibold text-foreground mb-1.5">
              Get the complete workflow report
            </p>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed max-w-xl">
              Free analysis includes your biggest risks, workflow stages, and top fixes.
              Full reports will include detailed process maps, system recommendations,
              and operational measurement plans.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-2 sm:items-center"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="flex-1 sm:max-w-xs px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
              <button
                type="submit"
                className="shrink-0 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Get the detailed workflow report →
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
