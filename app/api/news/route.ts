import { NextRequest, NextResponse } from "next/server";
import { fetchYahooNews } from "@/lib/market-data";
import type { NewsItem } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const positiveWords = [
  "beat",
  "beats",
  "surge",
  "surges",
  "record",
  "growth",
  "rally",
  "upgrade",
  "soars",
  "gain",
  "gains",
  "profit",
];
const negativeWords = [
  "miss",
  "misses",
  "drop",
  "drops",
  "fall",
  "falls",
  "plunge",
  "downgrade",
  "loss",
  "losses",
  "lawsuit",
  "fraud",
  "concern",
  "warning",
];

function classify(text: string): "positive" | "neutral" | "negative" {
  const t = text.toLowerCase();
  let p = 0;
  let n = 0;
  for (const w of positiveWords) if (t.includes(w)) p++;
  for (const w of negativeWords) if (t.includes(w)) n++;
  if (p > n) return "positive";
  if (n > p) return "negative";
  return "neutral";
}

export async function GET(req: NextRequest) {
  const tickersParam = req.nextUrl.searchParams.get("tickers") ?? "";
  const tickers = tickersParam.split(",").map((t) => t.trim()).filter(Boolean);
  if (!tickers.length) {
    return NextResponse.json({ news: [] });
  }
  try {
    const raw = await fetchYahooNews(tickers, 30);
    const news: NewsItem[] = raw.map((n) => ({
      ...n,
      sentiment: classify(n.title),
    }));
    return NextResponse.json({ news });
  } catch (e) {
    console.error("news error", e);
    return NextResponse.json({ news: [] });
  }
}
