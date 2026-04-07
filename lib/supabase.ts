import { createClient } from "@supabase/supabase-js";
import type { WorkflowAnalysis } from "@/lib/types";

const tableName = process.env.SUPABASE_ANALYSES_TABLE ?? "workflow_analyses";

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function saveAnalysisRecord(analysis: WorkflowAnalysis) {
  const client = getSupabaseClient();

  if (!client) {
    return null;
  }

  const payload = {
    transcript_excerpt: analysis.transcriptExcerpt,
    total_messages: analysis.totalMessages,
    messages: analysis.messages,
    metrics: analysis.metrics,
    evaluation: analysis.evaluation,
    timeline: analysis.timeline,
    insights: analysis.insights,
    llm_provider: analysis.llmProvider,
    source: analysis.source,
    created_at: analysis.createdAt,
  };

  const { data, error } = await client.from(tableName).insert(payload).select("id").single();

  if (error) {
    console.error("Supabase insert failed:", error.message);
    return null;
  }

  return (data?.id as string | undefined) ?? null;
}

export async function getAnalysisRecord(id: string): Promise<WorkflowAnalysis | null> {
  const client = getSupabaseClient();

  if (!client) {
    return null;
  }

  const { data, error } = await client.from(tableName).select("*").eq("id", id).single();

  if (error || !data) {
    console.error("Supabase fetch failed:", error?.message ?? "missing row");
    return null;
  }

  return {
    transcriptExcerpt: data.transcript_excerpt,
    totalMessages: data.total_messages,
    messages: data.messages ?? [],
    metrics: data.metrics,
    evaluation: data.evaluation,
    timeline: data.timeline,
    insights: data.insights,
    llmProvider: data.llm_provider,
    savedAnalysisId: data.id,
    createdAt: data.created_at,
    source: data.source ?? "supabase",
  } as WorkflowAnalysis;
}
