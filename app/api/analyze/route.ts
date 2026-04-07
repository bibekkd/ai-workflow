import { z } from "zod";
import { generateAiInsights } from "@/lib/ai";
import { evaluateWorkflow } from "@/lib/evaluator";
import { extractMetrics, getTimeline } from "@/lib/metrics";
import { parseTranscript } from "@/lib/parser";
import { getAnalysisRecord, saveAnalysisRecord } from "@/lib/supabase";
import type { WorkflowAnalysis } from "@/lib/types";

const analyzeRequestSchema = z.object({
  text: z
    .string()
    .min(20, "Please provide a more complete transcript.")
    .max(100_000, "Transcript is too long for this lightweight assignment app."),
  source: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = analyzeRequestSchema.parse(await request.json());
    const messages = parseTranscript(body.text);

    if (messages.length < 2) {
      return Response.json(
        {
          error:
            "The transcript could not be split into enough messages. Add clearer speaker markers or more conversation context.",
        },
        { status: 400 },
      );
    }

    const metrics = extractMetrics(messages);
    const evaluation = evaluateWorkflow(metrics);
    const timeline = getTimeline(messages);
    const aiResponse = await generateAiInsights(metrics, evaluation);

    const analysis: WorkflowAnalysis = {
      transcriptExcerpt: body.text.replace(/\s+/g, " ").trim().slice(0, 280),
      totalMessages: messages.length,
      messages,
      metrics,
      evaluation,
      timeline,
      insights: aiResponse.insights,
      llmProvider: aiResponse.provider,
      createdAt: new Date().toISOString(),
      source: body.source ?? "manual",
    };

    const savedAnalysisId = await saveAnalysisRecord(analysis);

    return Response.json({
      analysis: {
        ...analysis,
        savedAnalysisId,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
    }

    const message =
      error instanceof Error ? error.message : "Something went wrong while analyzing the transcript.";

    return Response.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "Missing analysis id." }, { status: 400 });
  }

  const analysis = await getAnalysisRecord(id);

  if (!analysis) {
    return Response.json(
      {
        error:
          "This analysis could not be loaded. Check your Supabase configuration and make sure the row exists.",
      },
      { status: 404 },
    );
  }

  return Response.json({
    analysis,
  });
}
