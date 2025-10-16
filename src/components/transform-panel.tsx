"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDataStore } from "@/store/data-store";

type Operation =
  | { kind: "dropColumns"; columns: string[] }
  | { kind: "filter"; column: string; op: "==" | ">" | "<"; value: any }
  | { kind: "fillNA"; column: string; strategy: "mean" | "median" | "mode" | "zero" | "empty" };

export function TransformPanel() {
  const rows = useDataStore((s) => s.rows);
  const schema = useDataStore((s) => s.schema);
  const setDataset = useDataStore((s) => s.setDataset);
  const [ops, setOps] = useState<Operation[]>([]);
  const columns = useMemo(() => schema?.columns.map((c: any) => c.name) ?? [], [schema]);
  const [loading, setLoading] = useState(false);

  const applyOps = () => {
    let newRows = [...rows];
    for (const op of ops) {
      if (op.kind === "dropColumns") {
        newRows = newRows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !op.columns.includes(k))));
      } else if (op.kind === "filter") {
        newRows = newRows.filter((r) => {
          const v = r[op.column] as any;
          if (op.op === "==") return String(v) === String(op.value);
          if (op.op === ">") return Number(v) > Number(op.value);
          if (op.op === "<") return Number(v) < Number(op.value);
          return true;
        });
      } else if (op.kind === "fillNA") {
        if (op.strategy === "zero") {
          newRows = newRows.map((r) => ({ ...r, [op.column]: r[op.column] ?? 0 }));
        } else if (op.strategy === "empty") {
          newRows = newRows.map((r) => ({ ...r, [op.column]: r[op.column] ?? "" }));
        } else {
          const colVals = newRows.map((r) => r[op.column]).filter((v) => v != null) as number[];
          if (!colVals.length) continue;
          const mean = colVals.reduce((a, b) => a + Number(b), 0) / colVals.length;
          const median = [...colVals].sort((a, b) => a - b)[Math.floor(colVals.length / 2)];
          const mode = Object.entries(colVals.reduce<Record<string, number>>((acc, v) => ((acc[String(v)] = (acc[String(v)] ?? 0) + 1), acc), {})).sort((a, b) => b[1] - a[1])[0][0];
          const fill = op.strategy === "mean" ? mean : op.strategy === "median" ? median : Number(mode);
          newRows = newRows.map((r) => ({ ...r, [op.column]: r[op.column] ?? fill }));
        }
      }
    }
    setDataset(newRows);
  };

  const aiSuggest = async () => {
    if (!schema) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/suggest", { method: "POST", body: JSON.stringify({ schema }) });
      const data = await res.json();
      setOps(data.operations as Operation[]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button onClick={aiSuggest} disabled={!schema || loading}>{loading ? "Thinking…" : "AI Suggest"}</Button>
        <Button variant="outline" onClick={applyOps} disabled={!ops.length}>Apply</Button>
      </div>
      <div className="text-xs text-foreground/70">
        {ops.length ? `${ops.length} operation(s) ready` : "No operations yet. Use AI Suggest or add manually."}
      </div>
      {/* Minimal manual editor for demo */}
      {columns.length > 0 && (
        <div className="space-y-2">
          <Button
            variant="ghost"
            onClick={() => setOps((o: Operation[]) => [...o, { kind: "dropColumns", columns: [columns[0]] }])}
          >Drop first column</Button>
          <Button
            variant="ghost"
            onClick={() => setOps((o: Operation[]) => [...o, { kind: "fillNA", column: columns[0], strategy: "mean" }])}
          >Impute mean for first column</Button>
        </div>
      )}
    </div>
  );
}
