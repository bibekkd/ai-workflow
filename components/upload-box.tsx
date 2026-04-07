"use client";

import { ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, LoaderCircle, Sparkles, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const SESSION_STORAGE_KEY = "ai-workflow-evaluator:latest-analysis";

const sampleTranscript = `User: I need help debugging a failing Next.js route handler. The POST request is returning 500 and I think the payload parsing is wrong.

Assistant: Share the current route handler and the exact error response so I can narrow it down.

User: Here is the file:
\`\`\`ts
export async function POST(req: Request) {
  const { text } = req.json();
  return Response.json({ ok: true, text });
}
\`\`\`
The browser shows "TypeError: Cannot destructure property 'text' of 'req.json(...)' as it is undefined".

Assistant: The issue is that \`req.json()\` returns a promise, so the destructuring happens before the body resolves.

User: That makes sense. Can you rewrite it and also suggest lightweight validation?

Assistant: Yes. Update it to:
\`\`\`ts
export async function POST(req: Request) {
  const body = await req.json();
  const text = typeof body?.text === "string" ? body.text : "";
  if (!text) {
    return Response.json({ error: "Missing text" }, { status: 400 });
  }
  return Response.json({ ok: true, text });
}
\`\`\`
You could use zod for validation next.

User: Great, now help me think through whether saving analyses in Supabase is worth it for an assignment app or if it should stay optional.`;

export function UploadBox() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const fileText = await file.text();
    setText(fileText);
    setFileName(file.name);
    setError(null);
  };

  const handleAnalyze = () => {
    if (!text.trim()) {
      setError("Add a transcript before running the evaluation.");
      return;
    }

    void (async () => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text,
            source: fileName ? "file-upload" : "paste",
          }),
        });

        const data = (await response.json()) as {
          error?: string;
          analysis?: { savedAnalysisId?: string | null };
        };

        if (!response.ok || !data.analysis) {
          throw new Error(data.error ?? "The transcript could not be analyzed.");
        }

        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data.analysis));

        const idSuffix = data.analysis.savedAnalysisId ? `?id=${data.analysis.savedAnalysisId}` : "";
        router.push(`/dashboard${idSuffix}`);
      } catch (submitError) {
        setError(
          submitError instanceof Error
            ? submitError.message
            : "Something went wrong while analyzing the transcript.",
        );
      } finally {
        setIsSubmitting(false);
      }
    })();
  };

  return (
    <Card className="overflow-hidden border-border/70 bg-card/88 shadow-[0_40px_120px_-60px_rgba(33,26,20,0.65)]">
      <CardHeader className="border-b border-border/60 bg-background/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="outline">Input</Badge>
            <CardTitle className="mt-3 text-2xl">Transcript workspace</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setText(sampleTranscript);
              setFileName("sample-transcript.txt");
              setError(null);
            }}
          >
            <Sparkles className="size-4" />
            Load sample
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-6">
        <label
          className={cn(
            "group flex cursor-pointer items-center justify-between rounded-[1.5rem] border border-dashed border-border/80 bg-background/75 px-5 py-4 transition-colors hover:border-accent/70 hover:bg-accent/6",
            fileName && "border-solid border-accent/60",
          )}
        >
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-accent/12 text-accent">
              <Upload className="size-5" />
            </div>
            <div>
              <p className="font-medium text-foreground">Upload a .txt transcript</p>
              <p className="text-sm text-muted-foreground">
                {fileName ?? "Drag in or choose a plain text export from your AI tool"}
              </p>
            </div>
          </div>
          <input
            type="file"
            accept=".txt,text/plain"
            className="hidden"
            onChange={handleFileChange}
          />
          <FileText className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </label>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
              Paste transcript
            </p>
            <span className="text-sm text-muted-foreground">{text.length} characters</span>
          </div>
          <textarea
            className="min-h-[360px] w-full rounded-[1.5rem] border border-border/70 bg-background/80 p-5 font-mono text-sm leading-7 text-foreground outline-none ring-0 transition-shadow placeholder:text-muted-foreground/80 focus:border-accent/75 focus:shadow-[0_0_0_4px_rgba(199,106,45,0.12)]"
            placeholder="Paste a coding transcript with user / assistant turns here..."
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setError(null);
            }}
          />
        </div>

        {error ? (
          <div className="rounded-2xl border border-[rgba(142,59,46,0.24)] bg-[rgba(142,59,46,0.08)] px-4 py-3 text-sm text-[rgb(124,50,40)]">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">
            Scoring works without API keys. Mistral or Groq insights and Supabase persistence become
            active automatically when the relevant environment variables are set.
          </p>
          <Button onClick={handleAnalyze} disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
            {isSubmitting ? "Analyzing..." : "Analyze transcript"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
