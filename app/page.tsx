import Link from "next/link";
import { ArrowRight, Bot, BrainCircuit, Database, LineChart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const highlights = [
  {
    title: "Explainable scoring",
    description:
      "Rule-based evaluation keeps every score grounded in observable workflow signals instead of opaque AI-only grading.",
    icon: BrainCircuit,
  },
  {
    title: "Optional LLM insight layer",
    description:
      "Mistral or Groq can add concise qualitative feedback when keys are present, while the primary evaluation still works offline.",
    icon: Bot,
  },
  {
    title: "Supabase-ready backend",
    description:
      "Analyses can be stored and reloaded through Supabase when you add environment variables and a table.",
    icon: Database,
  },
];

const scorePreview = [
  { label: "Prompt clarity", value: "8.2" },
  { label: "Context richness", value: "9.1" },
  { label: "Debugging behavior", value: "7.8" },
  { label: "AI balance", value: "7.4" },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-8 sm:px-10 lg:px-12">
      <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <Badge variant="secondary" className="w-fit">
            AI Workflow Evaluator
          </Badge>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
              Review how thoughtfully an engineer uses AI while building software.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Paste a coding transcript, detect workflow patterns, score the collaboration quality,
              and surface practical improvement areas across prompting, debugging, iteration, and
              context-sharing.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/upload">
                Analyze a transcript
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/dashboard">Preview dashboard</Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-border/70 bg-card/90 p-5 shadow-[0_20px_70px_-45px_rgba(33,26,20,0.55)] backdrop-blur">
              <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
                Evaluation lens
              </p>
              <p className="mt-3 text-2xl font-medium text-foreground">
                Workflow quality over raw output.
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-secondary p-5 text-secondary-foreground shadow-[0_20px_70px_-45px_rgba(20,52,43,0.85)]">
              <p className="text-sm uppercase tracking-[0.22em] text-secondary-foreground/70">
                Best for
              </p>
              <p className="mt-3 text-2xl font-medium">
                Assignments, coaching, retrospectives, and portfolio demos.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-card/85 p-6 shadow-[0_40px_120px_-55px_rgba(33,26,20,0.6)] backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
                Sample snapshot
              </p>
              <h2 className="mt-2 text-2xl font-semibold">Healthy AI-assisted workflow</h2>
            </div>
            <div className="rounded-full border border-border/60 bg-background/70 px-4 py-2 text-sm text-muted-foreground">
              7.9 overall
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {scorePreview.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border/60 bg-background/70 p-4"
              >
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-3xl bg-gradient-to-br from-[rgba(199,106,45,0.18)] via-transparent to-[rgba(20,52,43,0.18)] p-5">
            <div className="flex items-center gap-3">
              <LineChart className="size-5 text-accent" />
              <p className="font-medium">Timeline detection</p>
            </div>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              The app identifies planning, coding, debugging, and review phases to show whether the
              session had structure or drifted into reactive prompting.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-5 md:grid-cols-3">
        {highlights.map(({ title, description, icon: Icon }) => (
          <Card key={title} className="border-border/70 bg-card/85">
            <CardHeader>
              <div className="flex size-11 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                <Icon className="size-5" />
              </div>
              <CardTitle className="pt-4 text-xl">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-7 text-muted-foreground">{description}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
