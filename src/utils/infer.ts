import { ColumnType, DataSchema } from "@/lib/utils";

export function inferColumnType(values: unknown[]): ColumnType {
  const nonNulls = values.filter((v) => v !== null && v !== undefined && v !== "");
  if (nonNulls.length === 0) return "unknown";
  const allNumbers = nonNulls.every((v) => typeof v === "number" && Number.isFinite(v));
  if (allNumbers) {
    const allIntegers = nonNulls.every((v) => typeof v === "number" && Number.isInteger(v as number));
    return allIntegers ? "integer" : "number";
  }
  const allBools = nonNulls.every((v) => typeof v === "boolean");
  if (allBools) return "boolean";
  const allDates = nonNulls.every((v) => v instanceof Date || (!isNaN(Date.parse(String(v)))));
  if (allDates) return "date";
  return "string";
}

export function inferSchema(rows: Record<string, unknown>[]): DataSchema {
  const cols = Object.keys(rows[0] ?? {});
  const columns = cols.map((name) => {
    const values = rows.map((r) => r[name]);
    return { name, type: inferColumnType(values) };
  });
  return { columns, rowCount: rows.length };
}

export type ChartSpec = {
  type:
    | "histogram"
    | "bar"
    | "scatter"
    | "line"
    | "box"
    | "violin"
    | "density"
    | "count"
    | "heatmap"
    | "contour"
    | "scattermatrix";
  x?: string;
  y?: string;
  color?: string;
  title: string;
};

export function recommendCharts(schema: DataSchema, opts?: { max?: number }): ChartSpec[] {
  const numCols = schema.columns.filter((c) => c.type === "number" || c.type === "integer");
  const strCols = schema.columns.filter((c) => c.type === "string" || c.type === "boolean");
  const charts: ChartSpec[] = [];
  // Histograms and density for up to 3 numeric columns
  for (const c of numCols.slice(0, 3)) {
    charts.push({ type: "histogram", x: c.name, title: `Distribution of ${c.name}` });
    charts.push({ type: "density", x: c.name, title: `Density of ${c.name}` });
  }
  // Box/Violin for up to 2 numerics
  for (const c of numCols.slice(0, 2)) charts.push({ type: "box", y: c.name, title: `Boxplot of ${c.name}` });
  for (const c of numCols.slice(0, 2)) charts.push({ type: "violin", y: c.name, title: `Violin of ${c.name}` });
  // Scatter/Line for first numeric pairs
  for (let i = 0; i < Math.min(3, numCols.length); i++) {
    for (let j = i + 1; j < Math.min(4, numCols.length); j++) {
      charts.push({ type: "scatter", x: numCols[i].name, y: numCols[j].name, title: `${numCols[i].name} vs ${numCols[j].name}` });
      charts.push({ type: "line", x: numCols[i].name, y: numCols[j].name, title: `Trend: ${numCols[j].name} over ${numCols[i].name}` });
    }
  }
  // Count plot for first categorical
  for (const c of strCols.slice(0, 2)) charts.push({ type: "count", x: c.name, title: `Count of ${c.name}` });
  // Bar (categorical vs numeric)
  for (const s of strCols.slice(0, 2)) {
    for (const n of numCols.slice(0, 2)) {
      charts.push({ type: "bar", x: s.name, y: n.name, title: `${n.name} by ${s.name}` });
    }
  }
  // Heatmap (placeholder, will compute client-side)
  if (numCols.length >= 3) charts.push({ type: "heatmap", title: "Correlation Heatmap" });
  // 2D contour for first pair
  if (numCols.length >= 2) charts.push({ type: "contour", x: numCols[0].name, y: numCols[1].name, title: `Density of ${numCols[0].name} vs ${numCols[1].name}` });
  // Scatter matrix
  if (numCols.length >= 3) charts.push({ type: "scattermatrix", title: "Scatter Matrix (numeric)" });

  const max = opts?.max ?? 24;
  return charts.slice(0, max);
}

export function getNumericColumnNames(schema: DataSchema): string[] {
  return schema.columns.filter((c) => c.type === "number" || c.type === "integer").map((c) => c.name);
}

function pearson(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0, count = 0;
  for (let i = 0; i < n; i++) {
    const xi = x[i];
    const yi = y[i];
    if (!Number.isFinite(xi) || !Number.isFinite(yi)) continue;
    count++;
    sumX += xi; sumY += yi;
    sumXY += xi * yi;
    sumX2 += xi * xi; sumY2 += yi * yi;
  }
  if (count < 2) return 0;
  const cov = sumXY - (sumX * sumY) / count;
  const varX = sumX2 - (sumX * sumX) / count;
  const varY = sumY2 - (sumY * sumY) / count;
  const denom = Math.sqrt(varX * varY);
  if (!Number.isFinite(denom) || denom === 0) return 0;
  const r = cov / denom;
  return Math.max(-1, Math.min(1, r));
}

export function computeCorrelationMatrix(
  rows: Record<string, unknown>[],
  numericCols: string[]
): { labels: string[]; z: number[][] } {
  const columnsData: number[][] = numericCols.map((name) =>
    rows.map((r) => {
      const v = r[name];
      const n = typeof v === "number" ? v : Number(v);
      return Number.isFinite(n) ? n : NaN;
    })
  );
  const size = numericCols.length;
  const z: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      z[i][j] = pearson(columnsData[i], columnsData[j]);
    }
  }
  return { labels: numericCols, z };
}
