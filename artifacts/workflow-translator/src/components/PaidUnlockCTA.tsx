import { useState } from "react";

// When VITE_ENABLE_PAID_CHECKOUT is set to "true", the live Stripe checkout
// flow is exposed. Otherwise the component shows a waitlist email capture so
// users can express interest while the paid unlock is being finalised.
const PAID_CHECKOUT_ENABLED =
  import.meta.env.VITE_ENABLE_PAID_CHECKOUT === "true";

interface PaidUnlockCTAProps {
  isSignedIn: boolean;
  reportId: string | null;
  saving: boolean;
  onCheckout: () => Promise<void>;
}

// ─── Waitlist mode ─────────────────────────────────────────────────────────

function WaitlistCard() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await fetch(`${import.meta.env.BASE_URL}api/capture-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "full-report-waitlist" }),
      });
    } catch {}
    setSubmitted(true);
  };

  return (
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
              You're on the list.
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              I'll notify you when paid report access is available.
            </p>
          </div>
        </div>
      ) : (
        <>
          <p className="text-base font-semibold text-foreground mb-1.5">
            Get the complete workflow report
          </p>
          <p className="text-xs text-muted-foreground mb-1.5 leading-relaxed max-w-xl">
            The free analysis includes your biggest risks, workflow stages, and
            top fixes. Complete reports will add detailed process flow, system
            recommendations, measurement suggestions, and a clean full-report
            PDF.
          </p>
          <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
            Paid full-report access is coming soon.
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
              Join the full report waitlist →
            </button>
          </form>
          <p className="text-[11px] text-muted-foreground mt-2">
            I'll notify you when paid report access is available.
          </p>
        </>
      )}
    </div>
  );
}

// ─── Checkout mode ──────────────────────────────────────────────────────────

function CheckoutCard({
  isSignedIn,
  reportId,
  saving,
  onCheckout,
}: PaidUnlockCTAProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setError(null);
    if (!isSignedIn) {
      const here = window.location.pathname + window.location.search;
      const base = import.meta.env.BASE_URL;
      window.location.href = `${base}sign-in?redirect_url=${encodeURIComponent(here)}`;
      return;
    }
    setLoading(true);
    try {
      await onCheckout();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not start checkout. Please try again.",
      );
      setLoading(false);
    }
  };

  const preparing = isSignedIn && !reportId && saving;
  const disabled = loading || preparing;

  let buttonLabel = "Get the detailed workflow report →";
  if (loading) buttonLabel = "Starting checkout…";
  else if (preparing) buttonLabel = "Preparing your report…";
  else if (!isSignedIn) buttonLabel = "Sign in to continue →";

  return (
    <div className="px-6 py-6">
      <p className="text-base font-semibold text-foreground mb-1.5">
        Get the complete workflow report
      </p>
      <p className="text-xs text-muted-foreground mb-4 leading-relaxed max-w-xl">
        Unlock the detailed Process Flow, Recommended System Structure, and
        Measurement Suggestions sections for this report. One-time payment of
        $19. No subscription.
      </p>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {buttonLabel}
      </button>
      {error && (
        <p className="text-xs text-destructive mt-3" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Public export ───────────────────────────────────────────────────────────

export default function PaidUnlockCTA(props: PaidUnlockCTAProps) {
  return (
    <div
      id="early-access"
      className="mt-10 rounded-xl border border-border bg-card shadow-sm overflow-hidden print:hidden scroll-mt-6"
    >
      {PAID_CHECKOUT_ENABLED ? (
        <CheckoutCard {...props} />
      ) : (
        <WaitlistCard />
      )}
    </div>
  );
}
