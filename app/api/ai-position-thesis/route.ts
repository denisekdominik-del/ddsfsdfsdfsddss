import { NextRequest, NextResponse } from "next/server";
import { claudeJSON } from "@/lib/claude";
import type { Position, PositionThesis, Quote } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SYSTEM = `You are a stock analyst. You output JSON only. No markdown. No prose. Be concise, balanced, and evidence-based. Do not fabricate financial figures you cannot derive from the inputs.`;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 503 }
    );
  }
  try {
    const body = (await req.json()) as {
      position: Position;
      quote?: Quote | null;
      news?: { title: string; source: string }[];
    };
    const { position, quote, news } = body;
    if (!position?.ticker) {
      return NextResponse.json({ error: "position required" }, { status: 400 });
    }
    const prompt = `For the following position, return JSON with EXACT fields:
- recommendation: "buy_more" | "hold" | "trim" | "sell"
- confidence: "low" | "medium" | "high"
- thesis: 2-3 sentences explaining the call
- bullCase: array of 3 bullet strings
- bearCase: array of 3 bullet strings
- catalysts: array of 2-4 upcoming events / drivers worth watching

Inputs:
${JSON.stringify({ position, quote, news }, null, 2)}

Return ONLY JSON, no markdown.`;
    const thesis = await claudeJSON<PositionThesis>(SYSTEM, prompt, 1200);
    return NextResponse.json({ thesis });
  } catch (e) {
    console.error("ai-thesis error", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
