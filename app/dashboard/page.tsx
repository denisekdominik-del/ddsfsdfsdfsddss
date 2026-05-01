"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Inbox } from "lucide-react";
import { usePortfolioStore } from "@/lib/store";
import { useNews, useQuotes } from "@/lib/hooks";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { HeroSection } from "@/components/dashboard/hero";
import { AllocationCard } from "@/components/dashboard/allocation-card";
import { HoldingsTable } from "@/components/dashboard/holdings-table";
import { PerformanceCard } from "@/components/dashboard/performance-card";
import { AIInsightsCard } from "@/components/dashboard/ai-insights-card";
import { NewsFeed } from "@/components/dashboard/news-feed";
import { MetricsCard } from "@/components/dashboard/metrics-card";
import { WatchlistMini } from "@/components/dashboard/watchlist-mini";
import type { HistoryPoint } from "@/types";

export default function DashboardPage() {
  const portfolio = usePortfolioStore((s) => s.portfolio);
  const tickers = useMemo(
    () => portfolio?.positions.map((p) => p.ticker) ?? [],
    [portfolio]
  );
  const { quotes } = useQuotes(tickers, 60_000);
  const [sparklines, setSparklines] = useState<Record<string, HistoryPoint[]>>(
    {}
  );
  const [pfSpark, setPfSpark] = useState<HistoryPoint[]>([]);
  const { news, loading: newsLoading } = useNews(tickers);

  useEffect(() => {
    if (!tickers.length) return;
    let alive = true;
    Promise.all(
      tickers.map((t) =>
        fetch(`/api/history?ticker=${encodeURIComponent(t)}&range=1mo`)
          .then((r) => r.json())
          .then((j) => [t, j.history ?? []] as const)
          .catch(() => [t, []] as const)
      )
    ).then((entries) => {
      if (!alive) return;
      const map: Record<string, HistoryPoint[]> = {};
      for (const [t, h] of entries) map[t] = h;
      setSparklines(map);

      const dateMap = new Map<string, number>();
      portfolio?.positions.forEach((p) => {
        const h = map[p.ticker] ?? [];
        for (const point of h) {
          const day = point.date.slice(0, 10);
          dateMap.set(day, (dateMap.get(day) ?? 0) + point.close * p.quantity);
        }
      });
      const series: HistoryPoint[] = Array.from(dateMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([d, v]) => ({ date: d, close: v }));
      setPfSpark(series);
    });
    return () => {
      alive = false;
    };
  }, [tickers.join(","), portfolio]);

  if (!portfolio) {
    return (
      <div className="grid place-items-center py-24">
        <GlassCard className="max-w-md text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 border border-white/10">
            <Inbox className="h-6 w-6 text-slate-300" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">No portfolio loaded</h2>
          <p className="mt-2 text-sm text-slate-400">
            Upload your Trading 212 statement to see your dashboard.
          </p>
          <Link href="/" className="mt-6 inline-block">
            <Button>Upload statement</Button>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const totals = portfolio.positions.reduce(
    (acc, p) => {
      const q = quotes[p.ticker];
      const price = q?.price ?? p.avgBuyPrice;
      const value = price * p.quantity;
      const cost = p.avgBuyPrice * p.quantity;
      const dayAbs = (q?.dayChange ?? 0) * p.quantity;
      acc.value += value;
      acc.cost += cost;
      acc.dayAbs += dayAbs;
      return acc;
    },
    { value: 0, cost: 0, dayAbs: 0 }
  );

  const totalValue = totals.value + portfolio.cashBalance;
  const dayPct =
    totals.value - totals.dayAbs > 0
      ? (totals.dayAbs / (totals.value - totals.dayAbs)) * 100
      : 0;
  const allTimePnLAbs = totals.value - totals.cost;
  const allTimePnLPct = totals.cost > 0 ? (allTimePnLAbs / totals.cost) * 100 : 0;

  // Use first quote currency as display currency, fall back to base
  const displayCurrency =
    Object.values(quotes)[0]?.currency ?? portfolio.baseCurrency;

  // Approximate CZK conversion (USD≈24, EUR≈25). Quick heuristic for the hero hint.
  const czkRates: Record<string, number> = { USD: 24, EUR: 25, GBP: 28, CZK: 1 };
  const totalValueCZK = totalValue * (czkRates[displayCurrency] ?? 1);

  const slices = portfolio.positions
    .map((p) => {
      const q = quotes[p.ticker];
      const value = (q?.price ?? p.avgBuyPrice) * p.quantity;
      return {
        ticker: p.ticker,
        name: p.name,
        value,
        pct: 0,
      };
    })
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const sumValues = slices.reduce((s, x) => s + x.value, 0);
  for (const s of slices) s.pct = sumValues > 0 ? (s.value / sumValues) * 100 : 0;

  const holdingRows = portfolio.positions.map((p) => ({
    position: p,
    quote: quotes[p.ticker],
    history: sparklines[p.ticker],
  }));

  const perf = portfolio.positions
    .map((p) => {
      const q = quotes[p.ticker];
      const price = q?.price ?? p.avgBuyPrice;
      const pct =
        p.avgBuyPrice > 0 ? ((price - p.avgBuyPrice) / p.avgBuyPrice) * 100 : 0;
      return { ticker: p.ticker, pct };
    })
    .sort((a, b) => b.pct - a.pct);
  const bestPerformer = perf[0] ?? null;
  const worstPerformer = perf.length ? perf[perf.length - 1] : null;
  const avgReturn = perf.length
    ? perf.reduce((s, x) => s + x.pct, 0) / perf.length
    : 0;

  // Diversification: 100 - HHI (Herfindahl-Hirschman, normalised to 0..100)
  const weights = slices.map((s) => s.pct / 100);
  const hhi = weights.reduce((s, w) => s + w * w, 0);
  const minHhi = portfolio.positions.length
    ? 1 / portfolio.positions.length
    : 1;
  const diversificationScore = Math.max(
    0,
    Math.min(100, Math.round(((1 - hhi) / (1 - minHhi || 1)) * 100))
  );

  const cashPercent = totalValue > 0 ? (portfolio.cashBalance / totalValue) * 100 : 0;

  // Sharpe approximation: mean daily return / std dev * sqrt(252).
  // Use pfSpark to derive daily returns.
  let sharpe = 0;
  if (pfSpark.length > 5) {
    const rets: number[] = [];
    for (let i = 1; i < pfSpark.length; i++) {
      const a = pfSpark[i - 1].close;
      const b = pfSpark[i].close;
      if (a > 0) rets.push((b - a) / a);
    }
    if (rets.length) {
      const mean = rets.reduce((s, x) => s + x, 0) / rets.length;
      const variance =
        rets.reduce((s, x) => s + (x - mean) ** 2, 0) / rets.length;
      const std = Math.sqrt(variance);
      sharpe = std > 0 ? (mean / std) * Math.sqrt(252) : 0;
    }
  }

  const container = {
    show: { transition: { staggerChildren: 0.06 } },
  };
  const item = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-5"
    >
      <motion.div variants={item}>
        <HeroSection
          totalValue={totalValue}
          totalValueCZK={totalValueCZK}
          dayChangeAbs={totals.dayAbs}
          dayChangePct={dayPct}
          allTimePnLAbs={allTimePnLAbs}
          allTimePnLPct={allTimePnLPct}
          currency={displayCurrency}
          sparkline={pfSpark}
        />
      </motion.div>

      <motion.div variants={item} className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <AllocationCard slices={slices} />
        </div>
        <div className="lg:col-span-2">
          <PerformanceCard
            positions={portfolio.positions}
            quotes={quotes}
            currency={displayCurrency}
          />
        </div>
      </motion.div>

      <motion.div variants={item}>
        <AIInsightsCard portfolio={portfolio} quotes={quotes} />
      </motion.div>

      <motion.div variants={item}>
        <HoldingsTable rows={holdingRows} />
      </motion.div>

      <motion.div variants={item} className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <NewsFeed news={news} loading={newsLoading} />
        </div>
        <div className="space-y-5">
          <WatchlistMini />
          <MetricsCard
            bestPerformer={bestPerformer}
            worstPerformer={worstPerformer}
            avgReturn={avgReturn}
            diversificationScore={diversificationScore}
            cashPercent={cashPercent}
            sharpe={sharpe}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
