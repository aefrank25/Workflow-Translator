import { WorkflowOutput, GapPoint } from "@/types/workflow";

interface ResultOutputProps {
  output: WorkflowOutput;
  onReset: () => void;
}

const RISK_COLORS: Record<GapPoint["riskLevel"], string> = {
  High: "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function SectionHeader({ number, title }: { number: number; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-semibold shrink-0">
        {number}
      </span>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-card-border rounded-xl p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${className}`}>
      {children}
    </span>
  );
}

export default function ResultOutput({ output, onReset }: ResultOutputProps) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 pb-16">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Analysis Complete</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Your structured workflow breakdown is ready</p>
        </div>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background text-foreground hover:bg-muted transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Start Over
        </button>
      </div>

      {/* 1. Workflow Summary */}
      <Card>
        <SectionHeader number={1} title="Workflow Summary" />
        <p className="text-base text-foreground leading-relaxed">{output.workflowSummary}</p>
      </Card>

      {/* 2. Workflow Stages */}
      <Card>
        <SectionHeader number={2} title="Workflow Stages" />
        <div className="space-y-3">
          {output.workflowStages.map((stage, i) => (
            <div key={i} className="border border-border rounded-lg p-4 bg-background">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stage {i + 1}</span>
                <span className="text-base font-semibold text-foreground">{stage.name}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Goal</span>
                  <span className="text-foreground">{stage.goal}</span>
                </div>
                <div>
                  <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Entry Trigger</span>
                  <span className="text-foreground">{stage.entryTrigger}</span>
                </div>
                <div>
                  <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Exit Condition</span>
                  <span className="text-foreground">{stage.exitCondition}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 3. Process Flow */}
      <Card>
        <SectionHeader number={3} title="Process Flow" />
        <div className="space-y-0">
          {output.processFlow.map((step, i) => (
            <div key={i} className="flex gap-4 group">
              <div className="flex flex-col items-center">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-semibold shrink-0 mt-1">
                  {step.stepNumber}
                </div>
                {i < output.processFlow.length - 1 && (
                  <div className="w-px flex-1 bg-border mt-1 mb-1" />
                )}
              </div>
              <div className="pb-4 flex-1">
                <p className="font-medium text-foreground text-sm">{step.action}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                  <span className="text-xs text-muted-foreground">
                    <span className="font-medium">Owner:</span> {step.owner}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-medium">Tool:</span> {step.tool}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-medium">Output:</span> {step.output}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 4. Gaps and Friction Points */}
      <Card>
        <SectionHeader number={4} title="Gaps and Friction Points" />
        <div className="space-y-3">
          {output.gapsAndFrictionPoints.map((gap, i) => (
            <div key={i} className="border border-border rounded-lg p-4 bg-background">
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="font-semibold text-sm text-foreground">{gap.gap}</p>
                <Tag className={RISK_COLORS[gap.riskLevel]}>
                  {gap.riskLevel} Risk
                </Tag>
              </div>
              <p className="text-sm text-muted-foreground">{gap.whyItMatters}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* 5. Recommended System Structure */}
      <Card>
        <SectionHeader number={5} title="Recommended System Structure" />
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">System Type</span>
            <span className="font-semibold text-foreground">{output.recommendedSystemStructure.systemType}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Core Records</p>
              <ul className="space-y-1.5">
                {output.recommendedSystemStructure.coreRecords.map((r, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Required Fields</p>
              <ul className="space-y-1.5">
                {output.recommendedSystemStructure.requiredFields.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Suggested Statuses</p>
              <div className="flex flex-wrap gap-1.5">
                {output.recommendedSystemStructure.suggestedStatuses.map((s, i) => (
                  <Tag key={i} className="bg-accent text-accent-foreground border-accent-border">
                    {s}
                  </Tag>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 6. Measurement Suggestions */}
      <Card>
        <SectionHeader number={6} title="Measurement Suggestions" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {output.measurementSuggestions.map((m, i) => (
            <div key={i} className="border border-border rounded-lg p-4 bg-background">
              <p className="font-semibold text-sm text-foreground mb-1">{m.metric}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{m.whyItMatters}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* 7. First 3 Improvements */}
      <Card>
        <SectionHeader number={7} title="First 3 Improvements" />
        <div className="space-y-4">
          {output.firstThreeImprovements.map((imp, i) => (
            <div key={i} className="relative border border-border rounded-lg p-5 bg-background">
              <div className="flex items-start gap-4">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary text-sm font-bold shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-foreground mb-3">{imp.recommendation}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-md bg-muted/50 p-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Why First</p>
                      <p className="text-xs text-foreground leading-relaxed">{imp.whyFirst}</p>
                    </div>
                    <div className="rounded-md bg-primary/5 p-3">
                      <p className="text-xs font-semibold text-primary/70 uppercase tracking-wide mb-1">Expected Impact</p>
                      <p className="text-xs text-foreground leading-relaxed">{imp.expectedImpact}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
