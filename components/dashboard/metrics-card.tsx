"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Award, ShieldAlert, Wallet, BarChart3, Trophy, Skull } from "lucide-react";
import { cn, formatPercent } from "@/lib/utils";

type Metric = {
  label: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  tone?: "good" | "bad" | "neutral";
};

export function MetricsCard({
  bestPerformer,
  worstPerformer,
  avgReturn,
  diversificationScore,
  cashPercent,
  sharpe,
}: {
  bestPerformer: { ticker: string; pct: number } | null;
  worstPerformer: { ticker: string; pct: number } | null;
  avgReturn: number;
  diversificationScore: number;
  cashPercent: number;
  sharpe: number;
}) {
  const metrics: Metric[] = [
    {
      label: "Sharpe (approx)",
      value: sharpe.toFixed(2),
      icon: BarChart3,
      tone: sharpe >= 1 ? "good" : sharpe < 0 ? "bad" : "neutral",
    },
    {
      label: "Best performer",
      value: bestPerformer?.ticker ?? "—",
      sub: bestPerformer ? formatPercent(bestPerformer.pct) : undefined,
      icon: Trophy,
      tone: "good",
    },
    {
      label: "Worst performer",
      value: worstPerformer?.ticker ?? "—",
      sub: worstPerformer ? formatPercent(worstPerformer.pct) : undefined,
      icon: Skull,
      tone: "bad",
    },
    {
      label: "Avg return",
      value: formatPercent(avgReturn),
      icon: Award,
      tone: avgReturn >= 0 ? "good" : "bad",
    },
    {
      label: "Diversification",
      value: `${diversificationScore}/100`,
      icon: ShieldAlert,
      tone:
        diversificationScore >= 70
          ? "good"
          : diversificationScore < 40
            ? "bad"
            : "neutral",
    },
    {
      label: "Cash",
      value: `${cashPercent.toFixed(1)}%`,
      icon: Wallet,
      tone: "neutral",
    },
  ];

  const toneText: Record<string, string> = {
    good: "text-emerald-300",
    bad: "text-rose-300",
    neutral: "text-slate-200",
  };

  return (
    <GlassCard>
      <p className="text-sm font-medium">Performance metrics</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-2xl border border-white/5 bg-white/[0.03] p-3"
            >
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                <Icon className="h-3 w-3" />
                {m.label}
              </div>
              <p
                className={cn(
                  "mt-1 text-lg font-semibold",
                  toneText[m.tone ?? "neutral"]
                )}
              >
                {m.value}
              </p>
              {m.sub && <p className="text-xs text-slate-400">{m.sub}</p>}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
