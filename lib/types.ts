export type TranscriptRole = "user" | "assistant" | "system" | "tool" | "unknown";

export type WorkflowPhase = "planning" | "coding" | "debugging" | "review";

export type LlmProvider = "groq" | "mistral" | "heuristic" | null;

export type TranscriptMessage = {
  id: number;
  role: TranscriptRole;
  label: string;
  content: string;
  wordCount: number;
  phase: WorkflowPhase | "unknown";
};

export type WorkflowMetrics = {
  totalTurns: number;
  userTurns: number;
  assistantTurns: number;
  systemTurns: number;
  avgPromptLength: number;
  avgAssistantLength: number;
  codeBlocks: number;
  hasCode: boolean;
  errorMentions: number;
  hasErrorLogs: boolean;
  fileReferences: number;
  questionCount: number;
  planningSignals: number;
  refinementSignals: number;
  debuggingSignals: number;
  dependencySignals: number;
  contextArtifacts: number;
  phases: WorkflowPhase[];
  userShare: number;
  assistantShare: number;
};

export type ScoreDetail = {
  score: number;
  rationale: string;
};

export type WorkflowEvaluation = {
  promptClarity: ScoreDetail;
  contextRichness: ScoreDetail;
  debuggingBehavior: ScoreDetail;
  iterationEfficiency: ScoreDetail;
  aiDependency: ScoreDetail;
  overall: number;
  summary: string;
  strengths: string[];
  risks: string[];
};

export type TimelineEntry = {
  phase: WorkflowPhase;
  count: number;
  share: number;
};

export type WorkflowAnalysis = {
  transcriptExcerpt: string;
  totalMessages: number;
  messages: TranscriptMessage[];
  metrics: WorkflowMetrics;
  evaluation: WorkflowEvaluation;
  timeline: TimelineEntry[];
  insights: string[];
  llmProvider: LlmProvider;
  savedAnalysisId?: string | null;
  createdAt: string;
  source: string;
};
