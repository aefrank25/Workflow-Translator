import { Show, useUser, useClerk } from "@clerk/react";
import { useLocation } from "wouter";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

// Auth controls are shown in the header only when paid checkout is live.
// In waitlist mode (VITE_ENABLE_PAID_CHECKOUT not set / false) the header
// stays minimal. Auth routes and all auth infrastructure remain fully intact.
const SHOW_AUTH_CONTROLS =
  import.meta.env.VITE_ENABLE_PAID_CHECKOUT === "true";

export default function AppHeader() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();

  const handleSignOut = async () => {
    await signOut({ redirectUrl: basePath || "/" });
  };

  const userLabel =
    user?.primaryEmailAddress?.emailAddress ??
    user?.firstName ??
    user?.username ??
    "Account";

  return (
    <header className="border-b border-border bg-card print:hidden">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <a href={basePath || "/"} className="flex items-center gap-2.5">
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
        </a>

        {SHOW_AUTH_CONTROLS && (
          <div className="flex items-center gap-3">
            <Show when="signed-out">
              <button
                type="button"
                onClick={() => setLocation("/sign-in")}
                className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                Sign in
              </button>
            </Show>
            <Show when="signed-in">
              <span className="hidden sm:inline text-sm text-muted-foreground max-w-[180px] truncate">
                {userLabel}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                Sign out
              </button>
            </Show>
          </div>
        )}
      </div>
    </header>
  );
}
