# AI-EDA Dashboard

A production-ready Next.js + TypeScript app for AI-assisted EDA on CSVs. Upload data, apply AI-suggested cleaning, auto-generate interactive Plotly dashboards, and view insights.

## Tech
- Next.js (App Router) + React 18 + TypeScript
- TailwindCSS + shadcn/ui-style components + Framer Motion
- Plotly (react-plotly.js)
- PapaParse for CSV parsing
- Zustand for state, Zod for types
- LangGraph/OpenAI for AI workflows (optional)

## Setup
1. Create env file:
```
copy .env.example .env.local
```
2. Install deps and run:
```
npm install
npm run dev
```
3. Optional: set OPENAI_API_KEY in .env.local for AI features.

## Scripts
- dev: run dev server at http://localhost:3000
- build: production build
- start: start production server
- lint, typecheck, format

## Notes
- AI endpoints degrade gracefully without API keys using heuristics.
- No file uploads to server; CSV parsed client-side.
