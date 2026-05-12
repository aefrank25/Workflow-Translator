import { useState } from "react";
import { WorkflowOutput, GapPoint } from "@/types/workflow";

type PrintMode = "free" | "full";

interface ResultOutputProps {
  output: WorkflowOutput;
  onReset: () => void;
  printMode?: PrintMode;
  /**
   * When true, the detailed sections (Process Flow, Recommended System
   * Structure, Measurement Suggestions) are revealed. When false (default),
   * those sections render as locked previews with a CTA to unlock.
   */
  unlocked?: boolean;
}

const EARLY_ACCESS_SECTIONS = [
  {
    label: "Section 03",
    title: "Process Flow",
    accentColor: "border-l-violet-300",
    description:
      "Detailed operational flow with owners, tools, handoffs, and expected outputs.",
    appendixDescription:
      "Detailed operational process mapping is available in the full operations blueprint, including ownership, system/tool mapping, handoffs, and expected outputs.",
  },
  {
    label: "Section 05",
    title: "Recommended System Structure",
    accentColor: "border-l-cyan-300",
    description:
      "Records, fields, statuses, and system structure to support the workflow reliably.",
    appendixDescription:
      "Suggested records, required fields, and statuses are available in the full operations blueprint, scoped to the system type that best fits this workflow.",
  },
  {
    label: "Section 06",
    title: "Measurement Suggestions",
    accentColor: "border-l-emerald-300",
    description:
      "Operational KPIs to track whether improvements are working.",
    appendixDescription:
      "Operational KPIs and the rationale for each metric are available in the full operations blueprint, sized to this workflow's risk areas.",
  },
] as const;

function ImplementationSectionPreview({
  label,
  title,
  description,
  accentColor,
}: {
  label: string;
  title: string;
  description: string;
  accentColor: string;
}) {
  return (
    <div
      className={`bg-card border border-card-border border-l-[2px] ${accentColor} rounded-xl shadow-sm overflow-hidden`}
    >
      <div className="px-6 py-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
            {label}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted/70 border border-border text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">
            Full report
          </span>
        </div>
        <h2 className="text-base font-semibold text-foreground tracking-tight">
          {title}
        </h2>
        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
          {description}
        </p>
        <p className="text-xs text-muted-foreground/90 mt-2 leading-relaxed">
          Included in the complete workflow report.
        </p>
        <a
          href="#early-access"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:opacity-80 transition-opacity mt-3"
        >
          Join the full report waitlist
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}

const RISK_BORDER: Record<GapPoint["riskLevel"], string> = {
  High: "border-l-red-500",
  Medium: "border-l-amber-400",
  Low: "border-l-emerald-500",
};

const RISK_BADGE: Record<GapPoint["riskLevel"], string> = {
  High: "bg-red-50 text-red-700 border border-red-200",
  Medium: "bg-amber-50 text-amber-700 border border-amber-200",
  Low: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

const RISK_DOT: Record<GapPoint["riskLevel"], string> = {
  High: "bg-red-500",
  Medium: "bg-amber-400",
  Low: "bg-emerald-500",
};

function SectionCard({
  children,
  accentColor = "border-l-primary",
  borderWidth = "border-l-[3px]",
  className = "",
}: {
  children: React.ReactNode;
  accentColor?: string;
  borderWidth?: string;
  className?: string;
}) {
  return (
    <div
      className={`bg-card border border-card-border ${borderWidth} ${accentColor} rounded-xl shadow-sm overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeader({
  icon,
  label,
  title,
  emphasis = false,
  tintClass = "",
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  emphasis?: boolean;
  tintClass?: string;
}) {
  return (
    <div className={`px-6 ${emphasis ? "pt-6 pb-5" : "pt-5 pb-4"} border-b border-border/60 ${tintClass}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
          {label}
        </span>
      </div>
      <h2 className={`${emphasis ? "text-lg" : "text-base"} font-semibold text-foreground tracking-tight`}>
        {title}
      </h2>
    </div>
  );
}

function CollapsibleSection({
  icon,
  label,
  title,
  subtitle,
  accentColor = "border-l-slate-300",
  open,
  onToggle,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  subtitle: string;
  accentColor?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`bg-card border border-card-border border-l-[2px] ${accentColor} rounded-xl shadow-sm overflow-hidden`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full text-left px-6 py-4 hover:bg-muted/40 transition-colors flex items-start justify-between gap-4 print:cursor-default print:hover:bg-transparent"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-muted-foreground">{icon}</span>
            <span className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
              {label}
            </span>
          </div>
          <h2 className="text-base font-semibold text-foreground tracking-tight">{title}</h2>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{subtitle}</p>
        </div>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-muted-foreground shrink-0 mt-1 transition-transform duration-200 ${open ? "rotate-180" : ""} print:hidden`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div className={`${open ? "block" : "hidden print:block"} border-t border-border/60`}>
        {children}
      </div>
    </div>
  );
}

function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${className}`}
    >
      {children}
    </span>
  );
}

const icons = {
  summary: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  stages: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  flow: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  gaps: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  system: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  ),
  metrics: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  improvements: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  derivation: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

const METRIC_ICONS = [
  <svg key="0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
  <svg key="1" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
  <svg key="2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  <svg key="3" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  <svg key="4" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32" /></svg>,
  <svg key="5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
];

export default function ResultOutput({ output, onReset, printMode = "free", unlocked = false }: ResultOutputProps) {
  const [derivationOpen, setDerivationOpen] = useState(false);
  const [processFlowOpen, setProcessFlowOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(false);
  const [metricsOpen, setMetricsOpen] = useState(false);
  // When unlocked, reveal the detailed sections; otherwise show locked previews.
  // The previous `isFree` flag (derived from printMode) is replaced by this
  // server-driven unlock state so the screen and PDF reflect the real entitlement.
  const isFree = !unlocked;

  const generatedAt = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="w-full max-w-4xl mx-auto pb-20" data-print-mode={printMode}>
      {/* Report Header */}
      <div className="flex items-start justify-between gap-4 mb-7">
        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground mb-1">
            Process Diagnostic
          </p>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Workflow Analysis Report
          </h1>
          <p className="text-xs text-muted-foreground mt-1">{generatedAt}</p>
        </div>
        <button
          onClick={onReset}
          className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors print:hidden"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          New Analysis
        </button>
      </div>

      {/* Analysis Derivation — collapsible preamble */}
      {output.analysisDerivation && output.analysisDerivation.length > 0 && (
        <div className="mb-5">
          <CollapsibleSection
            icon={icons.derivation}
            label="Method"
            title="How this analysis was derived"
            subtitle="Signals and operational assumptions inferred from the workflow description."
            accentColor="border-l-slate-300"
            open={derivationOpen}
            onToggle={() => setDerivationOpen((v) => !v)}
          >
            <div className="px-6 py-5">
              <ul className="space-y-2">
                {output.analysisDerivation.map((point, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 shrink-0 mt-1.5" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </CollapsibleSection>
        </div>
      )}

      <div className="space-y-5">
        {/* 🚨 Main Issue — emphasized */}
        {output.primaryFailureMode && (
          <SectionCard accentColor="border-l-red-600" borderWidth="border-l-[5px]">
            <SectionHeader
              icon={icons.gaps}
              label="Diagnosis"
              title="🚨 Main Issue"
              emphasis
              tintClass="bg-red-50/40"
            />
            <div className="px-6 py-5">
              <p className="text-[15px] text-foreground leading-relaxed">{output.primaryFailureMode}</p>
            </div>
          </SectionCard>
        )}

        {/* 🔥 Top 3 Fixes — emphasized */}
        {output.firstThreeImprovements && output.firstThreeImprovements.length > 0 && (
          <SectionCard accentColor="border-l-orange-500" borderWidth="border-l-[5px]">
            <SectionHeader
              icon={icons.improvements}
              label="Start Here"
              title="🔥 Top 3 Fixes"
              emphasis
              tintClass="bg-orange-50/40"
            />
            <div className="px-6 py-5">
              <ol className="space-y-3">
                {output.firstThreeImprovements.map((imp, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm font-medium text-foreground leading-snug">{imp.recommendation}</p>
                  </li>
                ))}
              </ol>
            </div>
          </SectionCard>
        )}

        {/* 1. Workflow Summary */}
        <SectionCard accentColor="border-l-slate-400">
          <SectionHeader
            icon={icons.summary}
            label="Section 01"
            title="Workflow Summary"
          />
          <div className="px-6 py-5">
            <p className="text-sm text-foreground leading-relaxed">{output.workflowSummary}</p>

            {(output.processType || (output.assumptions && output.assumptions.length > 0)) && (
              <div className="mt-5 pt-4 border-t border-border/60 space-y-3">
                {output.processType && (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Process Type</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                      {output.processType}
                    </span>
                  </div>
                )}
                {output.assumptions && output.assumptions.length > 0 && (
                  <div className="flex items-start gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground shrink-0 mt-0.5">Assumptions</span>
                    <div className="flex flex-wrap gap-1.5">
                      {output.assumptions.map((a, i) => (
                        <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted/60 border border-border text-[11px] text-muted-foreground">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </SectionCard>

        {/* 2. Workflow Stages */}
        <SectionCard accentColor="border-l-blue-500">
          <SectionHeader
            icon={icons.stages}
            label="Section 02"
            title="Workflow Stages"
          />
          <div className="px-6 py-5">
            <div className="flex items-center gap-1.5 flex-wrap mb-5">
              {output.workflowStages.map((stage, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-medium text-blue-800">
                    <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    {stage.name}
                  </span>
                  {i < output.workflowStages.length - 1 && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-300 shrink-0">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {output.workflowStages.map((stage, i) => (
                <div key={i} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm font-semibold text-foreground">{stage.name}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Goal</p>
                      <p className="text-xs text-foreground leading-relaxed">{stage.goal}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Entry Trigger</p>
                      <p className="text-xs text-foreground leading-relaxed">{stage.entryTrigger}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1">Exit Condition</p>
                      <p className="text-xs text-foreground leading-relaxed">{stage.exitCondition}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* 3. Process Flow — early access on free, full on full */}
        {isFree ? (
          <ImplementationSectionPreview
            label={EARLY_ACCESS_SECTIONS[0].label}
            title={EARLY_ACCESS_SECTIONS[0].title}
            description={EARLY_ACCESS_SECTIONS[0].description}
            accentColor={EARLY_ACCESS_SECTIONS[0].accentColor}
          />
        ) : (
        <CollapsibleSection
          icon={icons.flow}
          label="Section 03"
          title="Process Flow"
          subtitle="Detailed operational flow from intake through follow-up."
          accentColor="border-l-violet-300"
          open={processFlowOpen}
          onToggle={() => setProcessFlowOpen((v) => !v)}
        >
          <div className="px-6 py-5">
            <div className="space-y-0">
              {(output.processFlow ?? []).map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="flex items-center justify-center w-7 h-7 rounded-full bg-violet-100 text-violet-700 text-xs font-bold shrink-0 mt-0.5">
                      {step.stepNumber}
                    </div>
                    {i < (output.processFlow ?? []).length - 1 && (
                      <div className="w-px flex-1 bg-violet-100 mt-1 mb-1 min-h-[20px]" />
                    )}
                  </div>
                  <div className="pb-5 flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground mb-2">{step.action}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <Pill className="bg-slate-50 text-slate-600 border-slate-200">
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        {step.owner}
                      </Pill>
                      <Pill className="bg-violet-50 text-violet-700 border-violet-200">
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                          <line x1="8" y1="21" x2="16" y2="21" />
                          <line x1="12" y1="17" x2="12" y2="21" />
                        </svg>
                        {step.tool}
                      </Pill>
                      <Pill className="bg-emerald-50 text-emerald-700 border-emerald-200">
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        {step.output}
                      </Pill>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>
        )}

        {/* 4. Gaps and Friction Points */}
        <SectionCard accentColor="border-l-red-500">
          <SectionHeader
            icon={icons.gaps}
            label="Section 04"
            title="Gaps & Friction Points"
          />
          <div className="px-6 py-5">
            <div className="space-y-4">
              {output.gapsAndFrictionPoints.map((gap, i) => (
                <div
                  key={i}
                  className={`rounded-lg border-l-[3px] border border-border bg-background p-4 ${RISK_BORDER[gap.riskLevel]}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${RISK_DOT[gap.riskLevel]}`} />
                      <p className="text-sm font-semibold text-foreground leading-snug">{gap.gap}</p>
                    </div>
                    <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide uppercase ${RISK_BADGE[gap.riskLevel]}`}>
                      {gap.riskLevel}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed pl-[18px]">
                    {gap.whyItMatters}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-border flex items-center gap-4">
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Risk</span>
              {(["High", "Medium", "Low"] as const).map((level) => (
                <span key={level} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className={`w-2 h-2 rounded-full ${RISK_DOT[level]}`} />
                  {level}
                </span>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* 5. Recommended System Structure — early access on free, full on full */}
        {isFree ? (
          <ImplementationSectionPreview
            label={EARLY_ACCESS_SECTIONS[1].label}
            title={EARLY_ACCESS_SECTIONS[1].title}
            description={EARLY_ACCESS_SECTIONS[1].description}
            accentColor={EARLY_ACCESS_SECTIONS[1].accentColor}
          />
        ) : (
        <CollapsibleSection
          icon={icons.system}
          label="Section 05"
          title="Recommended System Structure"
          subtitle="Suggested records, fields, and statuses to support the workflow reliably."
          accentColor="border-l-cyan-300"
          open={systemOpen}
          onToggle={() => setSystemOpen((v) => !v)}
        >
          <div className="px-6 py-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">System Type</span>
              <span className="text-sm font-semibold text-foreground">{output.recommendedSystemStructure?.systemType}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg bg-muted/40 border border-border p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-600">
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  </svg>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Core Records</p>
                </div>
                <ul className="space-y-1.5">
                  {(output.recommendedSystemStructure?.coreRecords ?? []).map((r, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-600">
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Required Fields</p>
                </div>
                <ul className="space-y-1.5">
                  {(output.recommendedSystemStructure?.requiredFields ?? []).map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0 mt-1.5" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-muted/40 border border-border p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-600">
                    <polyline points="9 11 12 14 22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Suggested Statuses</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(output.recommendedSystemStructure?.suggestedStatuses ?? []).map((s, i) => (
                    <Pill key={i} className="bg-cyan-50 text-cyan-700 border-cyan-200">
                      {s}
                    </Pill>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CollapsibleSection>
        )}

        {/* 6. Measurement Suggestions — early access on free, full on full */}
        {isFree ? (
          <ImplementationSectionPreview
            label={EARLY_ACCESS_SECTIONS[2].label}
            title={EARLY_ACCESS_SECTIONS[2].title}
            description={EARLY_ACCESS_SECTIONS[2].description}
            accentColor={EARLY_ACCESS_SECTIONS[2].accentColor}
          />
        ) : (
        <CollapsibleSection
          icon={icons.metrics}
          label="Section 06"
          title="Measurement Suggestions"
          subtitle="Metrics to track whether operational improvements are working."
          accentColor="border-l-emerald-300"
          open={metricsOpen}
          onToggle={() => setMetricsOpen((v) => !v)}
        >
          <div className="px-6 py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(output.measurementSuggestions ?? []).map((m, i) => (
                <div key={i} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                      {METRIC_ICONS[i % METRIC_ICONS.length]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground mb-1">{m.metric}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{m.whyItMatters}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>
        )}

        {/* 7. Detailed Improvement Plan */}
        <SectionCard accentColor="border-l-amber-500">
          <SectionHeader
            icon={icons.improvements}
            label="Section 07"
            title="Detailed Improvement Plan"
          />
          <div className="px-6 py-5">
            <div className="space-y-5">
              {output.firstThreeImprovements.map((imp, i) => (
                <div key={i} className="rounded-lg border border-border bg-background overflow-hidden">
                  <div className="flex items-start gap-4 p-5">
                    <div className="shrink-0">
                      <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-base font-bold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground mb-3 leading-snug">
                        {imp.recommendation}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="rounded-md bg-muted/50 border border-border/60 p-3">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Why First</p>
                          </div>
                          <p className="text-xs text-foreground leading-relaxed">{imp.whyFirst}</p>
                        </div>
                        <div className="rounded-md bg-amber-50 border border-amber-200/80 p-3">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
                              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                              <polyline points="16 7 22 7 22 13" />
                            </svg>
                            <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-widest">Expected Impact</p>
                          </div>
                          <p className="text-xs text-foreground leading-relaxed">{imp.expectedImpact}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* What This Enables (unnumbered, after Section 07) — web only on free, full PDF on full */}
      {output.outcomes && output.outcomes.length > 0 && (
        <div className={`mt-5 rounded-xl border border-border bg-card overflow-hidden shadow-sm ${isFree ? "print:hidden" : ""}`}>
          <div className="px-6 pt-5 pb-4 border-b border-border/60">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-muted-foreground">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                  <polyline points="16 7 22 7 22 13" />
                </svg>
              </span>
              <span className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                Expected Outcomes
              </span>
            </div>
            <h2 className="text-base font-semibold text-foreground">What This Enables</h2>
          </div>
          <div className="px-6 py-5">
            <ul className="space-y-2.5">
              {output.outcomes.map((outcome, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-sm text-foreground leading-relaxed">{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Print-only appendix — early-access teaser blocks (free mode) */}
      {isFree && (
        <div className="hidden print:block mt-6 pt-4 border-t border-border">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground mb-3">
            Appendix · Full Workflow Report
          </p>
          <div className="space-y-3">
            {EARLY_ACCESS_SECTIONS.map((s) => (
              <div key={s.title} className="border-l-2 border-border pl-3 py-1">
                <p className="text-xs font-semibold text-foreground">{s.title}</p>
                <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                  {s.appendixDescription}
                </p>
                <p className="text-[10px] text-muted-foreground/80 mt-1 italic">
                  Available in the full workflow report.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report footer */}
      <div className="mt-8 pt-5 border-t border-border flex items-center justify-between">
        <p className="text-[11px] text-muted-foreground">
          Workflow Translator · Process Diagnostic Report
        </p>
        <p className="text-[11px] text-muted-foreground">{generatedAt}</p>
      </div>
    </div>
  );
}
