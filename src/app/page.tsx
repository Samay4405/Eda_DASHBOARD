"use client";
import { motion } from "framer-motion";
import { FileUp, Settings2, BarChart2, Sparkles } from "lucide-react";
import { Uploader } from "@/components/uploader";
import { TransformPanel } from "@/components/transform-panel";
import { ChartGrid } from "@/components/chart-grid";
import { InsightCards } from "@/components/insight-cards";
import { StatsOverview } from "@/components/stats-overview";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function HomePage() {
  const [showPreview, setShowPreview] = useState(true);
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.25),rgba(11,15,25,0.9))]" />

      <header className="px-6 pt-8 pb-4">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-3xl md:text-4xl font-semibold tracking-tight"
        >
          AI-EDA Dashboard
        </motion.h1>
        <p className="text-sm text-foreground/70">Upload CSVs, clean with AI, and auto-generate insights.</p>
      </header>

      <main className="px-6 pb-10 space-y-6">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-6">
            <Section title="Upload" icon={<FileUp className="h-4 w-4" />}> 
              <Uploader />
            </Section>
            <Section title="Transform" icon={<Settings2 className="h-4 w-4" />}> 
              <TransformPanel />
            </Section>
          </div>
          <div className="md:col-span-2 space-y-6">
            <Section title="Dashboard Preview" icon={<BarChart2 className="h-4 w-4" />}>
              <div className="flex items-center justify-between pb-3">
                <p className="text-xs text-foreground/70">A quick glance of your dataset quality and size.</p>
                <Button variant="outline" onClick={() => setShowPreview((s) => !s)}>{showPreview ? "Hide" : "Show"}</Button>
              </div>
              {showPreview && <StatsOverview />}
            </Section>
            <Section title="Dashboard" icon={<BarChart2 className="h-4 w-4" />}>
              <ChartGrid />
            </Section>
            <Section title="AI Insights" icon={<Sparkles className="h-4 w-4" />}>
              <div className="pb-3">
                <StatsOverview compact />
              </div>
              <InsightCards />
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass rounded-xl p-4 border border-white/5 shadow-glow"
    >
      <div className="flex items-center gap-2 pb-3">
        <div className="neon-border rounded-md p-1">{icon}</div>
        <h2 className="text-lg font-medium">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}
