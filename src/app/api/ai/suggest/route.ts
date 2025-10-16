import { NextRequest, NextResponse } from "next/server";
import { planner } from "@/lib/langgraph";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const schema = body.schema as any;
  const operations = await planner(schema);
  return NextResponse.json({ operations });
}
