"use client";
import Papa from "papaparse";
import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDataStore } from "@/store/data-store";

export function Uploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const setDataset = useDataStore((s) => s.setDataset);

  const onFiles = useCallback((file: File) => {
    setLoading(true);
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as Record<string, unknown>[];
        setDataset(rows);
        setLoading(false);
      },
      error: () => setLoading(false),
    });
  }, [setDataset]);

  return (
    <div className="space-y-3">
      <div
        className="grid place-items-center text-center rounded-lg border-2 border-dashed border-white/10 p-6 hover:border-accent transition-colors"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) onFiles(f);
        }}
      >
        <p className="text-sm text-foreground/70">Drag & drop CSV here</p>
        <p className="text-xs text-foreground/60">or</p>
        <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={loading}>
          {loading ? "Parsing…" : "Choose File"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFiles(f);
          }}
        />
      </div>
      <p className="text-xs text-foreground/60">We parse locally in your browser. No raw data leaves your device.</p>
    </div>
  );
}
