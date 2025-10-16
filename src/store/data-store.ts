import { create } from "zustand";
import { inferSchema } from "@/utils/infer";

export interface DatasetState {
  rows: Record<string, unknown>[];
  schema: ReturnType<typeof inferSchema> | null;
  setDataset: (rows: Record<string, unknown>[]) => void;
  chartCount: number;
  setChartCount: (n: number) => void;
  maxCharts: number;
  setMaxCharts: (n: number) => void;
}

export const useDataStore = create<DatasetState>((set: any) => ({
  rows: [],
  schema: null,
  setDataset: (rows: Record<string, unknown>[]) => set({ rows, schema: inferSchema(rows) }),
  chartCount: 0,
  setChartCount: (n: number) => set({ chartCount: n }),
  maxCharts: 12,
  setMaxCharts: (n: number) => set({ maxCharts: n }),
}));
