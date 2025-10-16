import { NextRequest, NextResponse } from "next/server";
import { insights } from "@/lib/langgraph";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const schema = body.schema as any;
  const sample = body.sample as any[];
  const result = await insights(schema, sample);
  return NextResponse.json({ insights: result });
}
