import { UploadBox } from "@/components/upload-box";

export default function UploadPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-8 sm:px-10 lg:px-12">
      <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
        <section className="space-y-5">
          <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
            Upload transcript
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Turn an AI coding conversation into an explainable workflow review.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">
            Paste a transcript or upload a plain text file from ChatGPT, Claude, Cursor, or a
            similar tool. The evaluator will parse the conversation, extract workflow signals, and
            score how effectively AI was used during development.
          </p>
          <div className="rounded-[1.75rem] border border-border/70 bg-secondary p-6 text-secondary-foreground shadow-[0_30px_90px_-55px_rgba(20,52,43,0.95)]">
            <p className="text-sm uppercase tracking-[0.2em] text-secondary-foreground/70">
              What gets measured
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-7">
              <li>Prompt clarity and whether the engineer sets direction clearly.</li>
              <li>Context richness through code, logs, and file references.</li>
              <li>Debugging behavior and iterative refinement quality.</li>
              <li>AI dependency balance so the assistant supports, not replaces, engineering.</li>
            </ul>
          </div>
        </section>

        <section>
          <UploadBox />
        </section>
      </div>
    </main>
  );
}
