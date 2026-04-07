import type { WorkflowEvaluation, WorkflowMetrics } from "@/lib/types";

type RemoteLlmProvider = "groq" | "mistral";

function parseJsonResponse(content: string) {
  const cleaned = content.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned) as { insights?: string[] };
  } catch {
    return null;
  }
}

function heuristicInsights(metrics: WorkflowMetrics, evaluation: WorkflowEvaluation) {
  const insights = [
    evaluation.promptClarity.score >= 7.5
      ? "Prompt quality is a clear strength here: the engineer gives the model enough direction to produce targeted help."
      : "Prompt clarity is the first upgrade to make. Adding goals, constraints, and expected output would raise evaluation quality quickly.",
    metrics.contextArtifacts >= 4
      ? "The transcript includes solid engineering context, which makes the assistant's output more trustworthy and less generic."
      : "The workflow would improve with more grounding context such as code excerpts, exact errors, or file names.",
    evaluation.aiDependency.score >= 7
      ? "AI use looks balanced overall, with evidence that the engineer is steering the session instead of outsourcing all reasoning."
      : "The session hints at AI over-reliance. More explicit decision-making from the engineer would make the collaboration stronger.",
  ];

  return insights;
}

function resolveProvider(): { provider: RemoteLlmProvider | null; apiKey: string | null; model: string | null } {
  const provider = (process.env.LLM_PROVIDER ?? "").toLowerCase();
  const apiKey = process.env.LLM_API_KEY ?? null;
  const model = process.env.LLM_MODEL ?? null;

  if (provider === "groq" || provider === "mistral") {
    return { provider, apiKey, model };
  }

  return { provider: null, apiKey, model };
}

function getEndpoint(provider: RemoteLlmProvider) {
  return provider === "groq"
    ? "https://api.groq.com/openai/v1/chat/completions"
    : "https://api.mistral.ai/v1/chat/completions";
}

function getDefaultModel(provider: RemoteLlmProvider) {
  return provider === "groq" ? "llama-3.3-70b-versatile" : "mistral-large-latest";
}

export async function generateAiInsights(metrics: WorkflowMetrics, evaluation: WorkflowEvaluation) {
  const { provider, apiKey, model } = resolveProvider();

  if (!provider || !apiKey) {
    return {
      insights: heuristicInsights(metrics, evaluation),
      provider: "heuristic" as const,
    };
  }

  try {
    const response = await fetch(getEndpoint(provider), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model ?? getDefaultModel(provider),
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You evaluate AI-assisted software engineering workflows. Return strict JSON in the shape {\"insights\": string[]} with exactly 3 concise insights.",
          },
          {
            role: "user",
            content: JSON.stringify({
              metrics,
              evaluation,
              instruction:
                "Focus on workflow quality, context sharing, iteration discipline, and AI dependence. Each insight should be one sentence.",
            }),
          },
        ],
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`LLM request failed with status ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };

    const content = data.choices?.[0]?.message?.content;
    const parsed = content ? parseJsonResponse(content) : null;

    if (!parsed?.insights || parsed.insights.length === 0) {
      throw new Error("LLM response did not include parseable insights.");
    }

    return {
      insights: parsed.insights.slice(0, 3),
      provider,
    };
  } catch {
    return {
      insights: heuristicInsights(metrics, evaluation),
      provider: "heuristic" as const,
    };
  }
}
