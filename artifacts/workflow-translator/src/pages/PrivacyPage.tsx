import { useEffect } from "react";
import { Link } from "wouter";
import AppHeader from "@/components/AppHeader";

const DEFAULT_TITLE = "Workflow Translator | Workflow Analysis for Messy Business Operations";
const DEFAULT_DESC = "Turn messy business processes into a structured workflow analysis with operational risks, bottlenecks, prioritized fixes, system recommendations, and process improvement metrics.";

export default function PrivacyPage() {
  useEffect(() => {
    document.title = "Privacy Policy — Workflow Translator";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "How Workflow Translator collects, uses, and protects information submitted through the workflow analysis tool.");
    return () => {
      document.title = DEFAULT_TITLE;
      const m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute("content", DEFAULT_DESC);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-8">
          <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-block mb-4">← Back to Workflow Translator</Link>
          <h1 className="text-2xl font-bold text-foreground tracking-tight mb-2">Privacy Policy</h1>
          <p className="text-xs text-muted-foreground">Last updated: May 2026</p>
        </div>

        <div className="space-y-8 text-sm text-foreground/80 leading-relaxed">

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Overview</h2>
            <p>
              Workflow Translator is an early-access tool for analyzing and structuring business
              workflows. We believe in being straightforward about what information we collect and
              how we use it. This policy explains our practices in plain language.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Information we collect</h2>
            <ul className="space-y-2 list-none">
              <li className="flex gap-2">
                <span className="text-muted-foreground shrink-0">·</span>
                <span><strong className="text-foreground font-medium">Email addresses</strong> — only if you voluntarily submit your email via the early-access waitlist form. We do not require an account to use the tool.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-muted-foreground shrink-0">·</span>
                <span><strong className="text-foreground font-medium">Workflow descriptions</strong> — the text you type or paste into the analysis tool to generate your report.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-muted-foreground shrink-0">·</span>
                <span><strong className="text-foreground font-medium">Session usage data</strong> — we track how many analyses you have run per browser session using browser local storage. No personal analytics platform is currently in use.</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">How we use your information</h2>
            <ul className="space-y-2 list-none">
              <li className="flex gap-2">
                <span className="text-muted-foreground shrink-0">·</span>
                <span><strong className="text-foreground font-medium">Email</strong> — to notify you when early-access features or the full workflow report become available. We will not send unrelated marketing.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-muted-foreground shrink-0">·</span>
                <span><strong className="text-foreground font-medium">Workflow text</strong> — processed by a third-party AI language model to generate your analysis report. The text is sent to that service for this purpose only.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-muted-foreground shrink-0">·</span>
                <span><strong className="text-foreground font-medium">Usage data</strong> — to enforce reasonable usage limits and understand how the tool is being used so we can improve it.</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">What we do not do</h2>
            <ul className="space-y-2 list-none">
              <li className="flex gap-2"><span className="text-muted-foreground shrink-0">·</span><span>We do not sell your data.</span></li>
              <li className="flex gap-2"><span className="text-muted-foreground shrink-0">·</span><span>We do not share your email or workflow text with third parties beyond the AI service that powers analysis.</span></li>
              <li className="flex gap-2"><span className="text-muted-foreground shrink-0">·</span><span>We do not require an account or store a user profile.</span></li>
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Third-party services</h2>
            <p className="mb-2">
              Workflow analysis is powered by a third-party AI language model API. Workflow text
              you submit is processed by that service to generate your report. Please refer to
              that provider's privacy policy for details on their data handling practices.
            </p>
            <p>
              The app is hosted on Replit infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Data you submit — important</h2>
            <p className="mb-2">
              Workflow Translator is designed for describing general business processes.
              Please do not submit passwords, financial account credentials, protected health
              information, legally privileged material, or other highly sensitive or confidential data.
            </p>
            <p>
              Submitted workflow text is transiently processed to generate your report. It is not
              guaranteed to be permanently stored or retrievable after your session.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Cookies and local storage</h2>
            <p>
              We use browser local storage — not cookies — to track how many analyses you have
              run in a session. No cross-site tracking or advertising identifiers are used.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Children</h2>
            <p>
              Workflow Translator is not directed at children under 13. We do not knowingly
              collect information from children.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Changes to this policy</h2>
            <p>
              We may update this policy as the product evolves. The "last updated" date at the
              top of this page will reflect any changes.
            </p>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-foreground mb-2">Contact</h2>
            <p>
              Questions about this policy?{" "}
              <a
                href="mailto:sonorandatastrategy@gmail.com"
                className="text-primary hover:underline"
              >
                sonorandatastrategy@gmail.com
              </a>
            </p>
          </section>

        </div>
      </main>
    </div>
  );
}
