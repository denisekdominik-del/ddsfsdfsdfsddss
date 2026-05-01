import { NextRequest, NextResponse } from "next/server";
import { fetchHistory, type Range } from "@/lib/market-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const validRanges: Range[] = ["1d", "5d", "1mo", "3mo", "6mo", "1y", "5y", "max"];

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get("ticker");
  const rangeParam = (req.nextUrl.searchParams.get("range") ?? "1mo") as Range;
  const range = validRanges.includes(rangeParam) ? rangeParam : "1mo";
  if (!ticker) {
    return NextResponse.json({ error: "ticker required" }, { status: 400 });
  }
  try {
    const data = await fetchHistory(ticker, range);
    return NextResponse.json({ ticker, range, history: data });
  } catch (e) {
    console.error("history error", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
