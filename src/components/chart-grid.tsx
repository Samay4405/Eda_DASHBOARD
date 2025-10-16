"use client";
import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useDataStore } from "@/store/data-store";
import { recommendCharts, computeCorrelationMatrix, getNumericColumnNames } from "@/utils/infer";
import { Button } from "@/components/ui/button";

export function ChartGrid() {
  const Plot = dynamic(() => import("react-plotly.js"), { ssr: false }) as any;
  const rows = useDataStore((s) => s.rows);
  const schema = useDataStore((s) => s.schema);
  const maxCharts = useDataStore((s) => s.maxCharts);
  const setMaxCharts = useDataStore((s) => s.setMaxCharts);
  const setChartCount = useDataStore((s) => s.setChartCount);
  const charts = useMemo(() => (schema ? recommendCharts(schema, { max: maxCharts }) : []), [schema, maxCharts]);
  useMemo(() => { setChartCount(charts.length); }, [charts, setChartCount]);

  if (!rows.length || !schema) return <p className="text-sm text-foreground/60">Upload data to see charts.</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs text-foreground/70">Showing {charts.length} charts</div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setMaxCharts(Math.max(4, maxCharts - 4))}>-4</Button>
          <Button variant="outline" onClick={() => setMaxCharts(maxCharts + 4)}>+4</Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
      {charts.map((c: any, idx: number) => {
        const x = c.x ? rows.map((r: Record<string, any>) => r[c.x!]) : undefined;
        const y = c.y ? rows.map((r: Record<string, any>) => r[c.y!]) : undefined;
        const trace = (() => {
          switch (c.type) {
            case "histogram":
              return { type: "histogram", x } as any;
            case "scatter":
              return { type: "scatter", mode: "markers", x, y } as any;
            case "bar":
              return { type: "bar", x, y } as any;
            case "line":
              return { type: "scatter", mode: "lines", x, y } as any;
            case "box":
              return { type: "box", y } as any;
            case "density":
              // Approximate density with smoothed histogram bars (simple)
              return { type: "histogram", x, histnorm: "probability density" } as any;
            case "violin":
              return { type: "violin", y, points: "all" } as any;
            case "count":
              if (!x) return { type: "bar" } as any;
              const counts: Record<string, number> = {};
              (x as any[]).forEach((v) => (counts[String(v)] = (counts[String(v)] ?? 0) + 1));
              return { type: "bar", x: Object.keys(counts), y: Object.values(counts) } as any;
            case "heatmap": {
              const numNames = getNumericColumnNames(schema);
              if (numNames.length >= 2) {
                const mat = computeCorrelationMatrix(rows as any[], numNames.slice(0, 8));
                return {
                  type: "heatmap",
                  z: mat.z,
                  x: mat.labels,
                  y: mat.labels,
                  colorscale: "RdBu",
                  zmin: -1,
                  zmax: 1,
                } as any;
              }
              return { type: "heatmap", z: [[0]] } as any;
            }
            case "contour":
              return { type: "histogram2dcontour", x, y, contours: { coloring: "heatmap" } } as any;
            case "scattermatrix": {
              const numNames = getNumericColumnNames(schema).slice(0, 5);
              const dims = numNames.map((name) => ({ label: name, values: rows.map((r: any) => r[name]) }));
              if (dims.length >= 2) {
                return { type: "splom", dimensions: dims, showupperhalf: false, diagonal: { visible: false } } as any;
              }
              return { type: "scatter" } as any;
            }
          }
        })();
        return (
          <div key={idx} className="rounded-lg border border-white/10 p-2 glass">
            <Plot
              data={[trace]}
              layout={{
                title: { text: c.title, font: { color: "#e5f0ff" } },
                paper_bgcolor: "rgba(0,0,0,0)",
                plot_bgcolor: "rgba(0,0,0,0)",
                font: { color: "#e5f0ff" },
                margin: { t: 40, r: 10, l: 40, b: 40 },
              }}
              config={{ displayModeBar: false, responsive: true }}
              style={{ width: "100%", height: 320 }}
            />
          </div>
        );
      })}
      </div>
    </div>
  );
}
