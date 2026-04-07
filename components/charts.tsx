"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowAnalysis } from "@/lib/types";

type EvaluationChartsProps = {
  analysis: WorkflowAnalysis;
};

export function EvaluationCharts({ analysis }: EvaluationChartsProps) {
  const scoreData = [
    { metric: "Prompt", score: analysis.evaluation.promptClarity.score },
    { metric: "Context", score: analysis.evaluation.contextRichness.score },
    { metric: "Debug", score: analysis.evaluation.debuggingBehavior.score },
    { metric: "Iteration", score: analysis.evaluation.iterationEfficiency.score },
    { metric: "AI balance", score: analysis.evaluation.aiDependency.score },
  ];

  const metricBars = [
    { metric: "Turns", value: analysis.metrics.totalTurns },
    { metric: "Code", value: analysis.metrics.codeBlocks },
    { metric: "Errors", value: analysis.metrics.errorMentions },
    { metric: "Files", value: analysis.metrics.fileReferences },
    { metric: "Questions", value: analysis.metrics.questionCount },
  ];

  const timelineData = analysis.timeline.map((entry) => ({
    phase: entry.phase,
    share: Number((entry.share * 100).toFixed(1)),
  }));

  return (
    <div className="grid gap-6">
      <Card className="border-border/70 bg-card/88">
        <CardHeader>
          <CardTitle className="text-2xl">Score radar</CardTitle>
        </CardHeader>
        <CardContent className="h-[360px] pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={scoreData} outerRadius="72%">
              <PolarGrid stroke="rgba(109,93,77,0.25)" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{
                  fill: "rgba(109,93,77,1)",
                  fontSize: 12,
                  fontFamily: "var(--font-display)",
                }}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="var(--chart-1)"
                fill="rgba(199,106,45,0.28)"
                strokeWidth={2}
              />
              <Tooltip
                formatter={(value) => {
                  const numericValue = typeof value === "number" ? value : Number(value ?? 0);
                  return [`${numericValue.toFixed(1)} / 10`, "Score"];
                }}
                contentStyle={{
                  borderRadius: 20,
                  border: "1px solid rgba(220,199,168,0.75)",
                  backgroundColor: "rgba(255,250,242,0.96)",
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="border-border/70 bg-card/88">
          <CardHeader>
            <CardTitle className="text-2xl">Signal counts</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metricBars}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(109,93,77,0.12)" />
                <XAxis
                  dataKey="metric"
                  tick={{
                    fill: "rgba(109,93,77,1)",
                    fontSize: 12,
                    fontFamily: "var(--font-display)",
                  }}
                />
                <YAxis
                  tick={{
                    fill: "rgba(109,93,77,1)",
                    fontSize: 12,
                    fontFamily: "var(--font-code)",
                  }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(199,106,45,0.08)" }}
                  contentStyle={{
                    borderRadius: 20,
                    border: "1px solid rgba(220,199,168,0.75)",
                    backgroundColor: "rgba(255,250,242,0.96)",
                  }}
                />
                <Bar dataKey="value" fill="var(--chart-2)" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/88">
          <CardHeader>
            <CardTitle className="text-2xl">Timeline phases</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            {timelineData.map((entry) => (
              <div key={entry.phase} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize text-foreground">{entry.phase}</span>
                  <span className="font-mono text-muted-foreground">{entry.share.toFixed(1)}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted/85">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-secondary"
                    style={{ width: `${Math.max(entry.share, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
