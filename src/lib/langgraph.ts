import { ChatOpenAI } from "@langchain/openai";

const hasKey = !!process.env.OPENAI_API_KEY;
const llm = hasKey
  ? new ChatOpenAI({ model: "gpt-4o-mini", temperature: 0.2 })
  : null;

export async function planner(schema: any) {
  if (!llm) {
    // Fallback: simple heuristic ops
    const numCol = schema.columns.find((c: any) => c.type === "number" || c.type === "integer");
    return numCol ? [{ kind: "fillNA", column: numCol.name, strategy: "mean" }] : [];
  }
  const prompt = `You are a data wrangling assistant. Given this inferred schema JSON, suggest 1-3 transformation operations to clean and prepare data for EDA. Use this TypeScript union schema:
  type Operation =
    | { kind: "dropColumns"; columns: string[] }
    | { kind: "filter"; column: string; op: "==" | ">" | "<"; value: any }
    | { kind: "fillNA"; column: string; strategy: "mean" | "median" | "mode" | "zero" | "empty" };
  Return ONLY valid JSON array for operations.
  Schema: ${JSON.stringify(schema)}`;
  const res = await llm.invoke(prompt);
  try { return JSON.parse(res.content as string); } catch { return []; }
}

export async function insights(schema: any, sample: any[]) {
  if (!llm) {
    // Simple local insights
    const rows = sample.length;
    const cols = schema.columns.length;
    return [
      { title: "Dataset shape", detail: `${rows} rows × ${cols} columns in sample` },
    ];
  }
  const prompt = `You are an EDA analyst. Summarize 3-5 key insights, correlations, outliers, or recommendations. Write concise bullets with a short title and a detail sentence. Respond as JSON array of {"title": string, "detail": string}.
  Schema: ${JSON.stringify(schema)}
  Sample (first rows): ${JSON.stringify(sample.slice(0, 20))}`;
  const res = await llm.invoke(prompt);
  try { return JSON.parse(res.content as string); } catch { return []; }
}
