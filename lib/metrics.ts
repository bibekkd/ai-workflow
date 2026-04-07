import type { TimelineEntry, TranscriptMessage, WorkflowMetrics, WorkflowPhase } from "@/lib/types";

const filePattern = /\b[\w./-]+\.(ts|tsx|js|jsx|json|md|sql|css|html|py|go|java|kt|rb|php)\b/gi;
const errorPattern = /\b(error|exception|traceback|stack trace|failed|failure|bug|issue)\b/gi;
const planningPattern = /\b(plan|approach|outline|step|first\b|next\b|architecture|strategy)\b/gi;
const refinementPattern = /\b(iterate|refine|tweak|change|adjust|improve|update|instead)\b/gi;
const debuggingPattern = /\b(debug|fix|error|exception|traceback|failing|failed|issue|test)\b/gi;
const dependencyPattern =
  /\b(do it all|give me the full code|write the whole thing|complete solution|just solve it|fully implement)\b/gi;

function countMatches(content: string, pattern: RegExp) {
  return content.match(pattern)?.length ?? 0;
}

function averageLength(messages: TranscriptMessage[]) {
  if (messages.length === 0) {
    return 0;
  }

  return Math.round(messages.reduce((total, message) => total + message.content.length, 0) / messages.length);
}

export function extractMetrics(messages: TranscriptMessage[]): WorkflowMetrics {
  const userMessages = messages.filter((message) => message.role === "user");
  const assistantMessages = messages.filter((message) => message.role === "assistant");
  const systemMessages = messages.filter((message) => message.role === "system" || message.role === "tool");
  const wholeTranscript = messages.map((message) => message.content).join("\n");
  const codeFenceCount = countMatches(wholeTranscript, /```/g);
  const codeBlocks = Math.max(0, Math.ceil(codeFenceCount / 2));
  const errorMentions = countMatches(wholeTranscript, errorPattern);
  const fileReferences = countMatches(wholeTranscript, filePattern);
  const planningSignals = countMatches(wholeTranscript, planningPattern);
  const refinementSignals = countMatches(wholeTranscript, refinementPattern);
  const debuggingSignals = countMatches(wholeTranscript, debuggingPattern);
  const dependencySignals = countMatches(wholeTranscript, dependencyPattern);
  const questionCount = userMessages.reduce(
    (total, message) => total + countMatches(message.content, /\?/g),
    0,
  );
  const phases = Array.from(
    new Set(
      messages
        .map((message) => message.phase)
        .filter((phase): phase is WorkflowPhase => phase !== "unknown"),
    ),
  );

  return {
    totalTurns: messages.length,
    userTurns: userMessages.length,
    assistantTurns: assistantMessages.length,
    systemTurns: systemMessages.length,
    avgPromptLength: averageLength(userMessages),
    avgAssistantLength: averageLength(assistantMessages),
    codeBlocks,
    hasCode: codeBlocks > 0,
    errorMentions,
    hasErrorLogs: errorMentions > 0,
    fileReferences,
    questionCount,
    planningSignals,
    refinementSignals,
    debuggingSignals,
    dependencySignals,
    contextArtifacts: codeBlocks + fileReferences + errorMentions,
    phases,
    userShare: messages.length === 0 ? 0 : userMessages.length / messages.length,
    assistantShare: messages.length === 0 ? 0 : assistantMessages.length / messages.length,
  };
}

export function getTimeline(messages: TranscriptMessage[]): TimelineEntry[] {
  const phases: WorkflowPhase[] = ["planning", "coding", "debugging", "review"];
  const total = messages.length || 1;

  return phases.map((phase) => {
    const count = messages.filter((message) => message.phase === phase).length;

    return {
      phase,
      count,
      share: count / total,
    };
  });
}
