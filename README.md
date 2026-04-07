# AI Workflow Evaluator

A lightweight Next.js app that analyzes AI-assisted coding transcripts and evaluates how effectively an engineer is using AI during software development.

## Project Overview

This project focuses on workflow quality rather than raw output. It parses a transcript, extracts measurable signals, computes explainable rule-based scores, and optionally adds concise qualitative insights through Mistral or Groq. Supabase can be used to persist analyses for later retrieval.

## Tech Stack

- Next.js App Router
- Tailwind CSS
- ShadCN-style component layer
- Recharts
- Zod
- Supabase
- Mistral or Groq API for optional insight generation

## How It Works

1. A transcript is pasted or uploaded as a `.txt` file.
2. The parser converts raw conversation text into structured messages.
3. Metrics are extracted from the transcript.
4. A rule-based evaluator scores workflow quality across key dimensions.
5. Optional Mistral or Groq insights add short qualitative observations.
6. Results are shown in a dashboard with score cards, charts, and workflow guidance.

## Metrics Definition

- `prompt clarity`: Are prompts detailed enough to guide the AI well?
- `context richness`: Does the engineer provide code, logs, files, and other grounding context?
- `debugging behavior`: Is the workflow evidence-driven when problems appear?
- `iteration efficiency`: Does the conversation move forward in productive loops?
- `AI balance`: Is the engineer steering the work, or over-depending on AI output?

## Tradeoffs

- Rule-based scoring is simpler and explainable, but it will not capture every nuance.
- LLM insights are flexible and helpful, but less deterministic than the scoring engine.
- Supabase persistence is optional so the app still works as a self-contained assignment project.

## Environment Setup

Copy `.env.example` to `.env.local` and add the keys you want to use.

### LLM

- `LLM_PROVIDER=groq` or `LLM_PROVIDER=mistral`
- `LLM_API_KEY=...`
- `LLM_MODEL=...` optional override

If these are missing, the app falls back to built-in heuristic insights.

### Supabase

- `NEXT_PUBLIC_SUPABASE_URL=...`
- `SUPABASE_SERVICE_ROLE_KEY=...`
- `SUPABASE_ANALYSES_TABLE=workflow_analyses`

If Supabase variables are missing, analyses are kept in browser session storage only.

## Suggested Supabase Table

Create a table named `workflow_analyses` with columns:

- `id uuid primary key default gen_random_uuid()`
- `transcript_excerpt text`
- `total_messages int`
- `messages jsonb`
- `metrics jsonb`
- `evaluation jsonb`
- `timeline jsonb`
- `insights jsonb`
- `llm_provider text`
- `source text`
- `created_at timestamptz`

## Development

```bash
npm install
npm run dev
```

## Future Improvements

- Compare multiple sessions side by side
- Add richer transcript import adapters for ChatGPT, Claude, and Cursor export formats
- Support learning-based evaluation or embeddings for more nuanced scoring
- Add authentication and per-user analysis history in Supabase
