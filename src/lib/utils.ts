import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(...inputs));
}

export type ColumnType = "number" | "integer" | "string" | "boolean" | "date" | "unknown";

export interface DataSchema {
  columns: { name: string; type: ColumnType }[];
  rowCount: number;
}

export const isNumeric = (x: unknown) => typeof x === "number" && Number.isFinite(x);
