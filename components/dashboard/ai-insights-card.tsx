"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  AlertTriangle,
  TrendingUp,
  Compass,
  RefreshCw,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AIInsights, Portfolio, Quote } from "@/types";

const gradeColor = (grade: string) => {
  if (grade.startsWith("A")) return "from-emerald-400 to-emerald-600";
  if (grade.startsWith("B")) return "from-cyan-400 to-blue-600";
  if (grade.startsWith("C")) return "from-amber-400 to-orange-600";
  return "from-rose-400 to-rose-600";
};

const tagColor: Record<string, string> = {
  trim: "bg-amber-500/15 text-amber-300 border-amber-400/20",
  add: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
  hold: "bg-slate-500/15 text-slate-300 border-slate-400/20",
  sell: "bg-rose-500/15 text-rose-300 border-rose-400/20",
};

export function AIInsightsCard({
  portfolio,
  quotes,
}: {
  portfolio: Portfolio;
  quotes: Record<string, Quote>;
}) {
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portfolio, quotes }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `Failed (${res.status})`);
      }
      const j = await res.json();
      setInsights(j.insights);
    } catch (e: any) {
      setError(e.message ?? "Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (portfolio.positions.length) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolio.positions.length]);

  return (
    <GlassCard className="relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-fuchsia-500/15 blur-3xl pointer-events-none" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-indigo-500/30 border border-white/10">
            <Brain className="h-4 w-4 text-fuchsia-200" />
          </div>
          <div>
            <p className="text-sm font-medium">AI Insights</p>
            <p className="text-xs text-slate-400">
              Powered by Claude · refreshes on demand
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={load}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Analyzing" : "Refresh"}
        </Button>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {error.includes("ANTHROPIC_API_KEY")
            ? "Add ANTHROPIC_API_KEY to .env.local to unlock AI insights."
            : error}
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <p className="text-xs uppercase tracking-widest text-slate-400">
            Health score
          </p>
          {loading || !insights ? (
            <Skeleton className="mt-2 h-16 w-32" />
          ) : (
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`mt-2 grade-pill bg-gradient-to-br ${gradeColor(
                insights.healthScore
              )} text-white shadow-glow`}
            >
              {insights.healthScore}
            </motion.div>
          )}
          {insights && (
            <p className="mt-3 text-sm text-slate-300">
              {insights.healthScoreReason}
            </p>
          )}

          {insights && (
            <div className="mt-5">
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Diversification
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${insights.diversificationScore}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {insights.diversificationScore} / 100
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div>
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-400">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
              Risk analysis
            </p>
            {loading || !insights ? (
              <div className="mt-2 space-y-1.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
            ) : (
              <ul className="mt-2 grid gap-1.5 text-sm text-slate-300 sm:grid-cols-3">
                <li className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] uppercase text-slate-500">
                    Concentration
                  </p>
                  <p className="mt-1">{insights.riskAnalysis.concentrationRisk}</p>
                </li>
                <li className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] uppercase text-slate-500">
                    Sector
                  </p>
                  <p className="mt-1">{insights.riskAnalysis.sectorExposure}</p>
                </li>
                <li className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] uppercase text-slate-500">
                    Currency
                  </p>
                  <p className="mt-1">{insights.riskAnalysis.currencyRisk}</p>
                </li>
              </ul>
            )}
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 text-fuchsia-300" />
              Suggestions
            </p>
            {loading || !insights ? (
              <div className="mt-2 space-y-2">
                <Skeleton className="h-9" />
                <Skeleton className="h-9" />
                <Skeleton className="h-9" />
              </div>
            ) : (
              <ul className="mt-2 space-y-2">
                <AnimatePresence>
                  {insights.suggestions.map((s, i) => (
                    <motion.li
                      key={`${s.ticker}-${i}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-sm"
                    >
                      <span
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                          tagColor[s.type] ?? tagColor.hold
                        }`}
                      >
                        {s.type}
                      </span>
                      <span className="font-medium text-slate-100">
                        {s.ticker}
                      </span>
                      <span className="text-slate-300">— {s.reason}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-400">
              <Compass className="h-3.5 w-3.5 text-cyan-300" />
              Next steps
            </p>
            {loading || !insights ? (
              <div className="mt-2 space-y-1.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
            ) : (
              <ol className="mt-2 space-y-1.5 text-sm text-slate-300">
                {insights.nextSteps.map((step, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-fuchsia-300 tabular-nums">
                      {i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
