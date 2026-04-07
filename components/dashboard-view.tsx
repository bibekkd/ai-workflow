"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Database, Sparkles } from "lucide-react";
import { EvaluationCharts } from "@/components/charts";
import { ScoreCard } from "@/components/score-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowAnalysis } from "@/lib/types";

const SESSION_STORAGE_KEY = "ai-workflow-evaluator:latest-analysis";

export function DashboardView() {
  const searchParams = useSearchParams();
  const analysisId = searchParams.get("id");
  const [analysis, setAnalysis] = useState<WorkflowAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalysis = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (analysisId) {
          const response = await fetch(`/api/analyze?id=${analysisId}`, {
            cache: "no-store",
          });

          if (!response.ok) {
            throw new Error("We could not load this saved analysis from Supabase.");
          }

          const data = (await response.json()) as { analysis: WorkflowAnalysis };
          setAnalysis(data.analysis);

          if (typeof window !== "undefined") {
            window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data.analysis));
          }

          return;
        }

        if (typeof window !== "undefined") {
          const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY);

          if (stored) {
            setAnalysis(JSON.parse(stored) as WorkflowAnalysis);
            return;
          }
        }

        setError("No analysis found yet. Upload a transcript first to generate the dashboard.");
      } catch (loadError) {
        const message =
          loadError instanceof Error
            ? loadError.message
            : "Something went wrong while loading the evaluation.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void loadAnalysis();
  }, [analysisId]);

  if (isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-8 sm:px-10 lg:px-12">
        <div className="rounded-[2rem] border border-border/70 bg-card/85 p-10 shadow-[0_35px_110px_-55px_rgba(33,26,20,0.62)]">
          <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
            Preparing dashboard
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Analyzing workflow signals...</h1>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-36 animate-pulse rounded-3xl bg-muted/60" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!analysis || error) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-8 sm:px-10 lg:px-12">
        <Card className="border-border/70 bg-card/88 shadow-[0_35px_110px_-55px_rgba(33,26,20,0.62)]">
          <CardHeader>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-accent/12 text-accent">
              <AlertCircle className="size-5" />
            </div>
            <CardTitle className="pt-4 text-3xl">Dashboard unavailable</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-muted-foreground">
            <p className="max-w-2xl text-base leading-8">
              {error ??
                "No analysis is available yet. Upload a transcript to generate a workflow report."}
            </p>
            <Button asChild>
              <Link href="/upload">
                Go to upload
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const scoreCards = [
    {
      title: "Prompt clarity",
      value: analysis.evaluation.promptClarity.score,
      description: analysis.evaluation.promptClarity.rationale,
    },
    {
      title: "Context richness",
      value: analysis.evaluation.contextRichness.score,
      description: analysis.evaluation.contextRichness.rationale,
    },
    {
      title: "Debugging behavior",
      value: analysis.evaluation.debuggingBehavior.score,
      description: analysis.evaluation.debuggingBehavior.rationale,
    },
    {
      title: "Iteration efficiency",
      value: analysis.evaluation.iterationEfficiency.score,
      description: analysis.evaluation.iterationEfficiency.rationale,
    },
    {
      title: "AI balance",
      value: analysis.evaluation.aiDependency.score,
      description: analysis.evaluation.aiDependency.rationale,
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-8 sm:px-10 lg:px-12">
      <section className="rounded-[2rem] border border-border/70 bg-card/88 p-6 shadow-[0_35px_110px_-55px_rgba(33,26,20,0.62)] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary">Workflow report</Badge>
              <Badge variant="outline">{analysis.totalMessages} parsed turns</Badge>
              <Badge variant="outline">
                Insight mode:{" "}
                {analysis.llmProvider === "heuristic"
                  ? "Heuristic fallback"
                  : analysis.llmProvider ?? "Not configured"}
              </Badge>
              {analysis.savedAnalysisId ? (
                <Badge variant="outline" className="gap-2">
                  <Database className="size-3.5" />
                  Saved to Supabase
                </Badge>
              ) : null}
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
                Evaluation summary
              </p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight">
                Overall score: {analysis.evaluation.overall.toFixed(1)} / 10
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
                {analysis.evaluation.summary}
              </p>
            </div>
          </div>
          <div className="rounded-[1.75rem] border border-border/70 bg-background/80 px-6 py-5">
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Transcript excerpt</p>
            <p className="mt-3 max-w-lg text-sm leading-7 text-foreground">{analysis.transcriptExcerpt}</p>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-5">
        {scoreCards.map((item) => (
          <ScoreCard
            key={item.title}
            title={item.title}
            value={item.value}
            description={item.description}
          />
        ))}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <EvaluationCharts analysis={analysis} />
        <div className="space-y-6">
          <Card className="border-border/70 bg-card/88">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                  <Sparkles className="size-4.5" />
                </div>
                <CardTitle className="text-2xl">Insights</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.insights.map((insight) => (
                <div
                  key={insight}
                  className="rounded-2xl border border-border/60 bg-background/70 p-4 text-sm leading-7 text-muted-foreground"
                >
                  {insight}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/70 bg-card/88">
              <CardHeader>
                <CardTitle className="text-xl">Strengths</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-7 text-muted-foreground">
                {analysis.evaluation.strengths.map((strength) => (
                  <div key={strength} className="rounded-2xl bg-background/70 p-4">
                    {strength}
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="border-border/70 bg-card/88">
              <CardHeader>
                <CardTitle className="text-xl">Watchouts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-7 text-muted-foreground">
                {analysis.evaluation.risks.map((risk) => (
                  <div key={risk} className="rounded-2xl bg-background/70 p-4">
                    {risk}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
