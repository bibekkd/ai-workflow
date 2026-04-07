import type { ScoreDetail, WorkflowEvaluation, WorkflowMetrics } from "@/lib/types";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundScore(value: number) {
  return Math.round(value * 10) / 10;
}

function makeDetail(score: number, rationale: string): ScoreDetail {
  return {
    score: roundScore(score),
    rationale,
  };
}

function scorePromptClarity(metrics: WorkflowMetrics) {
  const score = clamp(
    2.8 +
      (metrics.avgPromptLength >= 140 ? 2.5 : metrics.avgPromptLength >= 70 ? 1.4 : 0.4) +
      Math.min(metrics.questionCount, 4) * 0.5 +
      Math.min(metrics.planningSignals, 4) * 0.4 +
      (metrics.userTurns >= 2 ? 1.1 : 0.3),
    1,
    10,
  );

  return makeDetail(
    score,
    metrics.avgPromptLength >= 140
      ? "The prompts carry enough detail to give the model direction instead of forcing guesses."
      : "The prompts are fairly short, so the assistant has to infer more context than ideal.",
  );
}

function scoreContextRichness(metrics: WorkflowMetrics) {
  const score = clamp(
    2.7 +
      (metrics.hasCode ? 2.2 : 0.5) +
      Math.min(metrics.fileReferences, 4) * 0.65 +
      (metrics.hasErrorLogs ? 1.7 : 0.4) +
      Math.min(metrics.contextArtifacts, 6) * 0.25,
    1,
    10,
  );

  return makeDetail(
    score,
    metrics.contextArtifacts >= 4
      ? "The transcript includes useful grounding material like code, files, or concrete errors."
      : "There is limited grounding material, so the assistant has less engineering context to work with.",
  );
}

function scoreDebuggingBehavior(metrics: WorkflowMetrics) {
  const score = clamp(
    2.4 +
      (metrics.hasErrorLogs ? 2 : 0.8) +
      Math.min(metrics.debuggingSignals, 5) * 0.75 +
      (metrics.refinementSignals > 0 ? 1.2 : 0.3),
    1,
    10,
  );

  return makeDetail(
    score,
    metrics.hasErrorLogs
      ? "The engineer surfaces errors and iterates on them instead of asking for generic fixes."
      : "Debugging signals are light, so the workflow looks more solution-seeking than diagnosis-driven.",
  );
}

function scoreIterationEfficiency(metrics: WorkflowMetrics) {
  const turnScore =
    metrics.totalTurns <= 2
      ? 1.2
      : metrics.totalTurns <= 14
        ? 3.2
        : metrics.totalTurns <= 28
          ? 2.3
          : 1.2;

  const score = clamp(
    2.2 +
      turnScore +
      Math.min(metrics.refinementSignals, 4) * 0.7 +
      (metrics.userTurns > 0 && metrics.assistantTurns > 0 ? 1.1 : 0.2),
    1,
    10,
  );

  return makeDetail(
    score,
    metrics.totalTurns <= 14
      ? "The session shows a healthy amount of back-and-forth without obvious thrashing."
      : "There may be some churn in the iteration loop, which can indicate unclear direction or repeated retries.",
  );
}

function scoreAiDependency(metrics: WorkflowMetrics) {
  const balanceBand =
    metrics.userShare >= 0.35 && metrics.userShare <= 0.65
      ? 2.8
      : metrics.userShare >= 0.25
        ? 1.8
        : 0.8;

  const score = clamp(
    3.2 +
      balanceBand +
      (metrics.dependencySignals === 0 ? 2 : Math.max(0.3, 1.6 - metrics.dependencySignals * 0.45)) +
      (metrics.planningSignals > 0 ? 0.9 : 0.2),
    1,
    10,
  );

  return makeDetail(
    score,
    score >= 7.5
      ? "The engineer appears to use AI as a collaborator, not just a code vending machine."
      : "The session leans toward heavy AI dependence or under-specified asks, which lowers ownership signals.",
  );
}

export function evaluateWorkflow(metrics: WorkflowMetrics): WorkflowEvaluation {
  const promptClarity = scorePromptClarity(metrics);
  const contextRichness = scoreContextRichness(metrics);
  const debuggingBehavior = scoreDebuggingBehavior(metrics);
  const iterationEfficiency = scoreIterationEfficiency(metrics);
  const aiDependency = scoreAiDependency(metrics);

  const overall = roundScore(
    promptClarity.score * 0.22 +
      contextRichness.score * 0.24 +
      debuggingBehavior.score * 0.2 +
      iterationEfficiency.score * 0.18 +
      aiDependency.score * 0.16,
  );

  const strengths = [
    promptClarity.score >= 7.5 ? "Prompts generally establish intent clearly enough for targeted AI help." : null,
    contextRichness.score >= 7.5 ? "The engineer provides solid working context through code, files, or errors." : null,
    debuggingBehavior.score >= 7.5 ? "The workflow includes concrete debugging evidence instead of purely abstract requests." : null,
    iterationEfficiency.score >= 7.5 ? "Iteration stays fairly efficient, with progress happening in manageable loops." : null,
    aiDependency.score >= 7.5 ? "Ownership remains visible because the engineer is guiding the assistant rather than outsourcing thinking." : null,
  ].filter((value): value is string => Boolean(value));

  const risks = [
    promptClarity.score < 6.5 ? "Short or underspecified prompts may force the AI to make avoidable assumptions." : null,
    contextRichness.score < 6.5 ? "Missing code snippets, logs, or file references reduce the reliability of the assistant's suggestions." : null,
    debuggingBehavior.score < 6.5 ? "The transcript shows limited diagnosis detail, so fixes may be more generic than evidence-based." : null,
    iterationEfficiency.score < 6.5 ? "The back-and-forth may be either too shallow or too churn-heavy to show strong iteration discipline." : null,
    aiDependency.score < 6.5 ? "The engineer may be leaning too heavily on AI output instead of steering the work with explicit reasoning." : null,
  ].filter((value): value is string => Boolean(value));

  return {
    promptClarity,
    contextRichness,
    debuggingBehavior,
    iterationEfficiency,
    aiDependency,
    overall,
    summary:
      overall >= 8
        ? "This transcript reflects a mature AI workflow with clear direction, grounded context, and healthy collaboration patterns."
        : overall >= 6.5
          ? "This workflow is solid overall, with good collaboration habits and a few opportunities to sharpen prompting or context-sharing."
          : "This transcript shows useful AI usage, but the workflow would benefit from clearer prompts, stronger grounding, or better iteration structure.",
    strengths: strengths.length > 0 ? strengths : ["The transcript still demonstrates enough structure to produce a meaningful evaluation."],
    risks: risks.length > 0 ? risks : ["No major workflow red flags were detected in this transcript."],
  };
}
