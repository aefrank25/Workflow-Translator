import { useState } from "react";

interface PaidUnlockCTAProps {
  isSignedIn: boolean;
  reportId: string | null;
  saving: boolean;
  onCheckout: () => Promise<void>;
}

export default function PaidUnlockCTA({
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
    <div
      id="early-access"
      className="mt-10 rounded-xl border border-border bg-card shadow-sm overflow-hidden print:hidden scroll-mt-6"
    >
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
    </div>
  );
}
