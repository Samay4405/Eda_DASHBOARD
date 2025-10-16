"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useDataStore } from "@/store/data-store";
import { StatsOverview } from "@/components/stats-overview";

type Insight = { title: string; detail: string };

export function InsightCards() {
  const rows = useDataStore((s) => s.rows);
  const schema = useDataStore((s) => s.schema);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const run = async () => {
      if (!schema || rows.length === 0) return setInsights([]);
      setLoading(true);
      try {
        const res = await fetch("/api/ai/insights", { method: "POST", body: JSON.stringify({ schema, sample: rows.slice(0, 100) }) });
        const data = await res.json();
        setInsights(data.insights as Insight[]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [schema, rows]);

  if (!schema) return <p className="text-sm text-foreground/60">Upload data to generate insights.</p>;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="md:col-span-2">
        <StatsOverview compact />
      </div>
      {loading && <p className="text-sm text-foreground/60">Generating insights…</p>}
      {!loading && insights.map((ins, idx) => (
        <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className="glass rounded-lg p-3 border border-white/10">
          <h4 className="text-sm font-semibold">{ins.title}</h4>
          <p className="text-xs text-foreground/70">{ins.detail}</p>
        </motion.div>
      ))}
    </div>
  );
}
