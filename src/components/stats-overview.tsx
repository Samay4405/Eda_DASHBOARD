"use client";
import { useMemo } from "react";
import { useDataStore } from "@/store/data-store";

function computeProfile(rows: Record<string, unknown>[], schema: any | null) {
  const totalRows = rows.length;
  const totalFeatures = schema?.columns.length ?? 0;
  const numericCount = schema ? schema.columns.filter((c: any) => c.type === "number" || c.type === "integer").length : 0;
  let missing = 0;
  if (totalRows && totalFeatures) {
    for (const r of rows) for (const c of schema!.columns) if (r[c.name] == null || r[c.name] === "") missing++;
  }
  const totalCells = totalRows * totalFeatures || 1;
  const missingPct = (missing / totalCells) * 100;
  const qualityPct = Math.max(0, Math.min(100, 100 - missingPct));
  return { totalRows, totalFeatures, numericCount, missingPct, qualityPct };
}

export function StatsOverview({ compact = false }: { compact?: boolean }) {
  const rows = useDataStore((s) => s.rows);
  const schema = useDataStore((s) => s.schema);
  const chartCount = useDataStore((s) => s.chartCount);
  const profile = useMemo(() => computeProfile(rows, schema), [rows, schema]);
  const base = "glass rounded-xl border border-white/10 p-4";
  const title = "text-xs uppercase tracking-wider text-foreground/60";
  const value = "text-2xl font-semibold";
  const sub = "text-xs text-foreground/60";

  if (!schema) return <div className="text-sm text-foreground/60">Upload data to see preview.</div>;

  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4"}`}>
      <div className={base}>
        <div className={title}>Total Records</div>
        <div className={value}>{profile.totalRows}</div>
      </div>
      <div className={base}>
        <div className={title}>Data Quality</div>
        <div className={value}>{profile.qualityPct.toFixed(1)}%</div>
        <div className={sub}>Missing: {profile.missingPct.toFixed(1)}%</div>
      </div>
      {!compact && (
        <div className={base}>
          <div className={title}>Total Features</div>
          <div className={value}>{profile.totalFeatures}</div>
          <div className={sub}>Numeric: {profile.numericCount}</div>
        </div>
      )}
      <div className={base}>
        <div className={title}>Charts Generated</div>
        <div className={value}>{chartCount}</div>
      </div>
    </div>
  );
}
