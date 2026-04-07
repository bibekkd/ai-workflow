import type { TranscriptMessage, TranscriptRole, WorkflowPhase } from "@/lib/types";

const roleMap: Record<string, TranscriptRole> = {
  user: "user",
  human: "user",
  assistant: "assistant",
  ai: "assistant",
  chatgpt: "assistant",
  claude: "assistant",
  cursor: "assistant",
  copilot: "assistant",
  model: "assistant",
  system: "system",
  tool: "tool",
};

const rolePattern =
  /^\s*(?:\[[^\]]+\]\s*)?(user|human|assistant|ai|chatgpt|claude|cursor|copilot|model|system|tool)\s*[:>\-]\s*(.*)$/i;

const planningPattern = /\b(plan|approach|outline|architecture|first\b|next\b|step|strategy|design)\b/i;
const codingPattern = /\b(code|component|function|route|implement|build|refactor|typescript|tsx|next\.js)\b/i;
const debuggingPattern = /\b(error|exception|failing|failed|debug|stack trace|traceback|fix|issue|bug)\b/i;
const reviewPattern = /\b(review|improve|tradeoff|cleanup|polish|test|verify|ship|final)\b/i;

function countWords(content: string) {
  return content.trim().split(/\s+/).filter(Boolean).length;
}

function detectPhase(content: string): WorkflowPhase | "unknown" {
  if (debuggingPattern.test(content)) {
    return "debugging";
  }

  if (codingPattern.test(content)) {
    return "coding";
  }

  if (planningPattern.test(content)) {
    return "planning";
  }

  if (reviewPattern.test(content)) {
    return "review";
  }

  return "unknown";
}

function buildMessage(id: number, role: TranscriptRole, label: string, content: string): TranscriptMessage {
  const cleaned = content.trim();

  return {
    id,
    role,
    label,
    content: cleaned,
    wordCount: countWords(cleaned),
    phase: detectPhase(cleaned),
  };
}

function buildFallbackMessages(raw: string) {
  const blocks = raw
    .split(/\n\s*\n+/)
    .map((block) => block.trim())
    .filter(Boolean);
  const segments =
    blocks.length > 1
      ? blocks
      : raw
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

  return segments.map((segment, index) =>
    buildMessage(index + 1, index % 2 === 0 ? "user" : "assistant", index % 2 === 0 ? "User" : "Assistant", segment),
  );
}

export function parseTranscript(raw: string): TranscriptMessage[] {
  const normalized = raw.replace(/\r\n?/g, "\n").trim();

  if (!normalized) {
    return [];
  }

  const lines = normalized.split("\n");
  const parsed: Array<{ role: TranscriptRole; label: string; content: string }> = [];
  let current: { role: TranscriptRole; label: string; parts: string[] } | null = null;
  let explicitRoles = 0;

  for (const line of lines) {
    const match = rolePattern.exec(line);

    if (match) {
      explicitRoles += 1;

      if (current) {
        parsed.push({
          role: current.role,
          label: current.label,
          content: current.parts.join("\n").trim(),
        });
      }

      const rawRole = match[1].toLowerCase();
      current = {
        role: roleMap[rawRole] ?? "unknown",
        label: match[1],
        parts: match[2] ? [match[2]] : [],
      };
      continue;
    }

    if (!line.trim()) {
      if (current?.parts.length) {
        current.parts.push("");
      }
      continue;
    }

    if (current) {
      current.parts.push(line);
    }
  }

  if (current) {
    parsed.push({
      role: current.role,
      label: current.label,
      content: current.parts.join("\n").trim(),
    });
  }

  if (explicitRoles === 0) {
    return buildFallbackMessages(normalized);
  }

  return parsed
    .filter((message) => message.content)
    .map((message, index) => buildMessage(index + 1, message.role, message.label, message.content));
}
