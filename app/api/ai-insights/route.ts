import { NextRequest, NextResponse } from "next/server";
import { claudeJSON } from "@/lib/claude";
import type { AIInsights, Portfolio } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SYSTEM = `You are an experienced portfolio analyst. You write blunt, useful, conversational analysis. You never invent data; if something is unclear from the inputs, you acknowledge it. Output JSON only — no markdown, no commentary.`;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 503 }
    );
  }
  try {
    const body = (await req.json()) as { portfolio: Portfolio; quotes?: any[] };
    const { portfolio, quotes } = body;
    if (!portfolio?.positions?.length) {
      return NextResponse.json({ error: "portfolio required" }, { status: 400 });
    }

    const prompt = `Given the following portfolio data, return a JSON object with these EXACT fields:
- healthScore: letter grade A+ | A | A- | B+ | B | B- | C+ | C | C- | D | F
- healthScoreReason: one sentence explanation
- riskAnalysis: { concentrationRisk: string, sectorExposure: string, currencyRisk: string }
- suggestions: array (3-6 items) of { type: "trim" | "add" | "hold" | "sell", ticker: string, reason: string }
- nextSteps: array of EXACTLY 3 short actionable strings
- diversificationScore: integer 0-100

Be specific — reference actual tickers and numbers. Be honest about over-concentration. Suggestions should be ranked by importance.

Portfolio JSON:
${JSON.stringify({ portfolio, quotes }, null, 2)}

Return ONLY valid JSON, no markdown.`;

    const insights = await claudeJSON<AIInsights>(SYSTEM, prompt, 2000);
    return NextResponse.json({ insights });
  } catch (e) {
    console.error("ai-insights error", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
