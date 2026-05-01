"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight,
  Brain,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NumberCounter } from "@/components/ui/number-counter";
import { PriceChart } from "@/components/charts/price-chart";
import { NewsFeed } from "@/components/dashboard/news-feed";
import { useHistory, useNews, useQuotes } from "@/lib/hooks";
import { usePortfolioStore } from "@/lib/store";
import {
  cn,
  formatCurrency,
  formatPercent,
  logoUrlFor,
} from "@/lib/utils";
import type { PositionThesis } from "@/types";

const RANGES = [
  { id: "1d", label: "1D" },
  { id: "5d", label: "1W" },
  { id: "1mo", label: "1M" },
  { id: "1y", label: "1Y" },
  { id: "max", label: "All" },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

const recColor: Record<string, string> = {
  buy_more: "from-emerald-400 to-emerald-600",
  hold: "from-cyan-400 to-blue-600",
  trim: "from-amber-400 to-orange-600",
  sell: "from-rose-400 to-rose-600",
};

export default function PositionPage() {
  const params = useParams<{ ticker: string }>();
  const router = useRouter();
  const ticker = decodeURIComponent(params.ticker);
  const [range, setRange] = useState<RangeId>("1mo");

  const portfolio = usePortfolioStore((s) => s.portfolio);
  const watchlist = usePortfolioStore((s) => s.watchlist);
  const addToWatchlist = usePortfolioStore((s) => s.addToWatchlist);
  const removeFromWatchlist = usePortfolioStore((s) => s.removeFromWatchlist);
  const inWatchlist = watchlist.some((w) => w.ticker === ticker);

  const position = portfolio?.positions.find((p) => p.ticker === ticker);
  const { quotes } = useQuotes([ticker], 60_000);
  const quote = quotes[ticker];
  const { history, loading: histLoading } = useHistory(ticker, range);
  const { news, loading: newsLoading } = useNews([ticker]);

  const [thesis, setThesis] = useState<PositionThesis | null>(null);
  const [thesisLoading, setThesisLoading] = useState(false);
  const [thesisError, setThesisError] = useState<string | null>(null);

  const loadThesis = async () => {
    if (!position) return;
    setThesisLoading(true);
    setThesisError(null);
    try {
      const res = await fetch("/api/ai-position-thesis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          position,
          quote,
          news: news.slice(0, 6).map((n) => ({
            title: n.title,
            source: n.source,
          })),
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Failed");
      }
      const j = await res.json();
      setThesis(j.thesis);
    } catch (e: any) {
      setThesisError(e.message ?? "Failed");
    } finally {
      setThesisLoading(false);
    }
  };

  useEffect(() => {
    if (position && news.length) loadThesis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.ticker, news.length]);

  const value = useMemo(() => {
    if (!position || !quote) return 0;
    return quote.price * position.quantity;
  }, [position, quote]);
  const cost = position ? position.avgBuyPrice * position.quantity : 0;
  const pnl = value - cost;
  const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
  const dayPositive = (quote?.dayChangePercent ?? 0) >= 0;
  const Arrow = dayPositive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <Button
          size="sm"
          variant={inWatchlist ? "ghost" : "outline"}
          onClick={() =>
            inWatchlist
              ? removeFromWatchlist(ticker)
              : addToWatchlist(ticker, position?.name)
          }
        >
          {inWatchlist ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        </Button>
      </div>

      <GlassCard>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <img
              src={logoUrlFor(ticker, position?.name)}
              alt=""
              className="h-12 w-12 rounded-xl bg-white/10 object-contain"
              onError={(e) =>
                ((e.currentTarget as HTMLImageElement).style.visibility =
                  "hidden")
              }
            />
            <div>
              <h1 className="text-2xl font-semibold">{ticker}</h1>
              <p className="text-sm text-slate-400">
                {position?.name ?? quote?.longName ?? "—"}
                {quote?.exchangeName && ` · ${quote.exchangeName}`}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-semibold">
              {quote
                ? <NumberCounter
                    value={quote.price}
                    prefix={quote.currency === "USD" ? "$" : ""}
                    suffix={quote.currency !== "USD" ? ` ${quote.currency}` : ""}
                  />
                : <Skeleton className="ml-auto h-9 w-32" />}
            </p>
            {quote && (
              <p
                className={cn(
                  "mt-1 inline-flex items-center gap-1 text-sm",
                  dayPositive ? "text-emerald-400" : "text-rose-400"
                )}
              >
                <Arrow className="h-4 w-4" />
                {formatPercent(quote.dayChangePercent)} ·{" "}
                {quote.dayChange.toFixed(2)} {quote.currency}
              </p>
            )}
          </div>
        </div>

        {position && (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Qty" value={position.quantity.toFixed(4)} />
            <Stat
              label="Avg buy"
              value={formatCurrency(
                position.avgBuyPrice,
                quote?.currency ?? position.currency
              )}
            />
            <Stat
              label="Market value"
              value={formatCurrency(value, quote?.currency ?? "USD")}
            />
            <Stat
              label="P&L"
              value={`${pnl >= 0 ? "+" : ""}${pnl.toFixed(2)} · ${formatPercent(pnlPct)}`}
              tone={pnl >= 0 ? "good" : "bad"}
            />
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium">Price</p>
          <div className="flex gap-1 rounded-xl bg-white/5 p-1">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                  range === r.id
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {histLoading ? (
          <div className="h-[340px] skeleton" />
        ) : history.length ? (
          <PriceChart
            data={history}
            currency={quote?.currency ?? "USD"}
            positive={dayPositive}
          />
        ) : (
          <div className="h-[340px] grid place-items-center text-sm text-slate-500">
            No price data
          </div>
        )}
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-indigo-500/30 border border-white/10">
                <Brain className="h-3.5 w-3.5 text-fuchsia-200" />
              </div>
              <p className="text-sm font-medium">AI thesis</p>
            </div>
            <Button size="sm" variant="ghost" onClick={loadThesis} disabled={thesisLoading}>
              <RefreshCw className={`h-3.5 w-3.5 ${thesisLoading ? "animate-spin" : ""}`} />
              {thesisLoading ? "Thinking" : "Refresh"}
            </Button>
          </div>

          {thesisError && (
            <div className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">
              {thesisError.includes("ANTHROPIC_API_KEY")
                ? "Add ANTHROPIC_API_KEY to .env.local to unlock AI insights."
                : thesisError}
            </div>
          )}

          {thesisLoading || !thesis ? (
            <div className="mt-4 space-y-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br ${recColor[thesis.recommendation] ?? recColor.hold} px-3 py-1.5 text-sm font-semibold uppercase tracking-wider text-white shadow-glow`}
                >
                  {thesis.recommendation.replace("_", " ")}
                </span>
                <span className="text-xs text-slate-400">
                  Confidence: {thesis.confidence}
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {thesis.thesis}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-emerald-300">
                    Bull case
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                    {thesis.bullCase.map((b, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="text-emerald-400">+</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-rose-300">
                    Bear case
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                    {thesis.bearCase.map((b, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="text-rose-400">−</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {thesis.catalysts?.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-slate-400">
                    Catalysts to watch
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                    {thesis.catalysts.map((c, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="text-cyan-400">→</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </GlassCard>

        <NewsFeed news={news} loading={newsLoading} />
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "good" | "bad" | "neutral";
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3">
      <p className="text-[11px] uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 text-base font-semibold",
          tone === "good" && "text-emerald-300",
          tone === "bad" && "text-rose-300",
          tone === "neutral" && "text-slate-100"
        )}
      >
        {value}
      </p>
    </div>
  );
}
