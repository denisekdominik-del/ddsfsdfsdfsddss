import yahooFinance from "yahoo-finance2";
import type { HistoryPoint, Quote } from "@/types";

// Suppress yahoo-finance2 schema validation noise — it's overly strict.
yahooFinance.suppressNotices?.(["yahooSurvey"]);

export type Range = "1d" | "5d" | "1mo" | "3mo" | "6mo" | "1y" | "5y" | "max";

export async function fetchQuote(ticker: string): Promise<Quote> {
  const q = await yahooFinance.quote(ticker);
  if (!q) throw new Error(`No quote for ${ticker}`);
  const price = q.regularMarketPrice ?? 0;
  const previousClose = q.regularMarketPreviousClose ?? price;
  const dayChange = price - previousClose;
  const dayChangePercent =
    previousClose > 0 ? (dayChange / previousClose) * 100 : 0;
  return {
    ticker: q.symbol ?? ticker,
    price,
    currency: q.currency ?? "USD",
    dayChange,
    dayChangePercent,
    previousClose,
    marketState: q.marketState as string | undefined,
    longName: q.longName ?? q.shortName,
    exchangeName: q.fullExchangeName,
  };
}

export async function fetchHistory(
  ticker: string,
  range: Range = "1mo"
): Promise<HistoryPoint[]> {
  const intervalMap: Record<Range, "1d" | "1wk" | "1mo"> = {
    "1d": "1d",
    "5d": "1d",
    "1mo": "1d",
    "3mo": "1d",
    "6mo": "1d",
    "1y": "1d",
    "5y": "1wk",
    max: "1mo",
  };
  const period1 = (() => {
    const now = new Date();
    const d = new Date(now);
    switch (range) {
      case "1d":
        d.setDate(d.getDate() - 5);
        break;
      case "5d":
        d.setDate(d.getDate() - 7);
        break;
      case "1mo":
        d.setMonth(d.getMonth() - 1);
        break;
      case "3mo":
        d.setMonth(d.getMonth() - 3);
        break;
      case "6mo":
        d.setMonth(d.getMonth() - 6);
        break;
      case "1y":
        d.setFullYear(d.getFullYear() - 1);
        break;
      case "5y":
        d.setFullYear(d.getFullYear() - 5);
        break;
      case "max":
        d.setFullYear(d.getFullYear() - 25);
        break;
    }
    return d;
  })();

  try {
    const result = await yahooFinance.chart(ticker, {
      period1,
      interval: intervalMap[range],
    });
    const quotes = result.quotes ?? [];
    return quotes
      .filter((q) => q.close != null)
      .map((q) => ({
        date: q.date.toISOString(),
        close: q.close as number,
      }));
  } catch (e) {
    console.error("history error", ticker, e);
    return [];
  }
}

export async function fetchYahooNews(tickers: string[], limit = 25) {
  if (tickers.length === 0) return [];
  const all = await Promise.all(
    tickers.slice(0, 8).map(async (t) => {
      try {
        const r = await yahooFinance.search(t, { newsCount: 5 });
        return (r.news ?? []).map((n) => ({
          id: n.uuid,
          title: n.title,
          summary: undefined,
          url: n.link,
          source: n.publisher,
          publishedAt: new Date((n.providerPublishTime ?? 0) * 1000).toISOString(),
          tickers: n.relatedTickers?.length ? n.relatedTickers : [t],
        }));
      } catch {
        return [];
      }
    })
  );
  const flat = all.flat();
  // dedupe by url
  const seen = new Set<string>();
  const out: typeof flat = [];
  for (const n of flat) {
    if (seen.has(n.url)) continue;
    seen.add(n.url);
    out.push(n);
  }
  return out
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, limit);
}
