import { Link } from "wouter";

export default function AppFooter() {
  return (
    <footer className="border-t border-border print:hidden">
      <div className="max-w-5xl mx-auto px-6 py-6 flex flex-wrap items-center gap-x-5 gap-y-2 opacity-80">
        <span className="text-xs text-muted-foreground">
          © 2026 Workflow Translator
        </span>
        <Link
          href="/privacy"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Privacy
        </Link>
        <Link
          href="/terms"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Terms
        </Link>
        <a
          href="mailto:sonorandatastrategy@gmail.com"
          className="text-xs text-muted-foreground hover:text-foreground hover:underline focus:outline-none focus-visible:text-foreground focus-visible:underline focus-visible:rounded-sm transition-colors"
        >
          Contact
        </a>
      </div>
    </footer>
  );
}
