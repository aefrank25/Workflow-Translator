export interface WorkflowStage {
  name: string;
  goal: string;
  entryTrigger: string;
  exitCondition: string;
}

export interface ProcessStep {
  stepNumber: number;
  action: string;
  owner: string;
  tool: string;
  output: string;
}

export interface GapPoint {
  gap: string;
  whyItMatters: string;
  riskLevel: "Low" | "Medium" | "High";
}

export interface SystemStructure {
  systemType: string;
  coreRecords: string[];
  requiredFields: string[];
  suggestedStatuses: string[];
}

export interface MeasurementSuggestion {
  metric: string;
  whyItMatters: string;
}

export interface Improvement {
  recommendation: string;
  whyFirst: string;
  expectedImpact: string;
}

export interface WorkflowOutput {
  analysisDerivation: string[];
  processType: string;
  primaryFailureMode: string;
  assumptions?: string[];
  outcomes: string[];
  workflowSummary: string;
  workflowStages: WorkflowStage[];
  processFlow?: ProcessStep[];
  gapsAndFrictionPoints: GapPoint[];
  recommendedSystemStructure?: SystemStructure;
  measurementSuggestions?: MeasurementSuggestion[];
  firstThreeImprovements: Improvement[];
}
