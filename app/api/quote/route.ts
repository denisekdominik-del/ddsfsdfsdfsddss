import { NextRequest, NextResponse } from "next/server";
import { fetchQuote } from "@/lib/market-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get("ticker");
  if (!ticker) {
    return NextResponse.json({ error: "ticker required" }, { status: 400 });
  }
  try {
    const tickers = ticker.split(",").map((t) => t.trim()).filter(Boolean);
    const quotes = await Promise.all(
      tickers.map(async (t) => {
        try {
          return await fetchQuote(t);
        } catch {
          return null;
        }
      })
    );
    return NextResponse.json({ quotes: quotes.filter(Boolean) });
  } catch (e) {
    console.error("quote error", e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
