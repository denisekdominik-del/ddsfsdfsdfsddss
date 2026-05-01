"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import {
  PortfolioChart,
  type PortfolioChartPoint,
} from "@/components/charts/portfolio-chart";
import type { Position, Quote } from "@/types";

const RANGES = [
  { id: "1mo", label: "1M" },
  { id: "3mo", label: "3M" },
  { id: "6mo", label: "6M" },
  { id: "1y", label: "1Y" },
  { id: "5y", label: "5Y" },
  { id: "max", label: "All" },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

/**
 * Reconstructs a portfolio value series by combining each position's
 * historical close with the position quantity (a simplification —
 * doesn't model when shares were bought, but useful as a directional view).
 */
export function PerformanceCard({
  positions,
  quotes,
  currency,
}: {
  positions: Position[];
  quotes: Record<string, Quote>;
  currency: string;
}) {
  const [range, setRange] = useState<RangeId>("3mo");
  const [series, setSeries] = useState<PortfolioChartPoint[]>([]);
  const [loading, setLoading] = useState(false);

  const tickers = useMemo(() => positions.map((p) => p.ticker), [positions]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      ...tickers.map((t) =>
        fetch(`/api/history?ticker=${encodeURIComponent(t)}&range=${range}`)
          .then((r) => r.json())
          .catch(() => ({ history: [] }))
      ),
      fetch(`/api/history?ticker=^GSPC&range=${range}`)
        .then((r) => r.json())
        .catch(() => ({ history: [] })),
    ]).then((results) => {
      if (!alive) return;
      const positionHistories = results.slice(0, tickers.length);
      const benchmarkHistory: { date: string; close: number }[] =
        (results[tickers.length] as any)?.history ?? [];

      const dateMap = new Map<string, number>();
      tickers.forEach((t, idx) => {
        const h = (positionHistories[idx] as any)?.history ?? [];
        const qty = positions[idx].quantity;
        for (const point of h) {
          const day = point.date.slice(0, 10);
          const cur = dateMap.get(day) ?? 0;
          dateMap.set(day, cur + point.close * qty);
        }
      });

      const sortedDays = Array.from(dateMap.keys()).sort();
      if (!sortedDays.length) {
        setSeries([]);
        setLoading(false);
        return;
      }

      const firstPortfolio = dateMap.get(sortedDays[0]) ?? 0;
      const benchMap = new Map<string, number>();
      for (const b of benchmarkHistory) {
        benchMap.set(b.date.slice(0, 10), b.close);
      }
      const firstBench =
        benchmarkHistory[0]?.close ?? 1;

      const points: PortfolioChartPoint[] = sortedDays.map((day) => {
        const portfolio = dateMap.get(day) ?? 0;
        const bench = benchMap.get(day);
        const benchScaled =
          bench !== undefined && firstBench > 0
            ? (bench / firstBench) * firstPortfolio
            : undefined;
        return { date: day, portfolio, benchmark: benchScaled };
      });
      setSeries(points);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [tickers.join(","), range, positions]);

  return (
    <GlassCard className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Performance</p>
          <p className="text-xs text-slate-400">
            Portfolio value vs S&amp;P 500 (rebased)
          </p>
        </div>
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
      <div className="mt-4">
        {loading ? (
          <div className="h-[300px] skeleton" />
        ) : series.length ? (
          <PortfolioChart data={series} currency={currency} />
        ) : (
          <div className="h-[300px] grid place-items-center text-sm text-slate-500">
            No data for this range
          </div>
        )}
      </div>
    </GlassCard>
  );
}
