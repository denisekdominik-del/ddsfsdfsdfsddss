"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { NumberCounter } from "@/components/ui/number-counter";
import { Sparkline } from "@/components/charts/sparkline";
import { cn, formatPercent } from "@/lib/utils";
import type { HistoryPoint } from "@/types";

type Props = {
  totalValue: number;
  totalValueCZK?: number;
  dayChangeAbs: number;
  dayChangePct: number;
  allTimePnLAbs: number;
  allTimePnLPct: number;
  currency: string;
  sparkline: HistoryPoint[];
};

export function HeroSection({
  totalValue,
  totalValueCZK,
  dayChangeAbs,
  dayChangePct,
  allTimePnLAbs,
  allTimePnLPct,
  currency,
  sparkline,
}: Props) {
  const dayPositive = dayChangeAbs >= 0;
  const allPositive = allTimePnLAbs >= 0;
  const DayArrow = dayPositive ? ArrowUpRight : ArrowDownRight;
  const AllArrow = allPositive ? ArrowUpRight : ArrowDownRight;

  return (
    <GlassCard className="p-6 sm:p-8 overflow-hidden relative">
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 0.5, x: 0 }}
        transition={{ duration: 1.2 }}
        className="absolute inset-y-0 right-0 w-1/2 pointer-events-none"
      >
        <div className="h-full w-full">
          <Sparkline data={sparkline} color="#a78bfa" height={200} />
        </div>
      </motion.div>

      <div className="relative">
        <p className="text-xs uppercase tracking-widest text-slate-400">
          Total portfolio value
        </p>
        <div className="mt-2 flex items-baseline gap-3 flex-wrap">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight">
            <NumberCounter
              value={totalValue}
              prefix={currency === "USD" ? "$" : ""}
              suffix={currency !== "USD" ? ` ${currency}` : ""}
              fractionDigits={2}
            />
          </h1>
          {totalValueCZK !== undefined && currency !== "CZK" && (
            <p className="text-base sm:text-lg text-slate-400">
              ≈ <NumberCounter value={totalValueCZK} fractionDigits={0} /> CZK
            </p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
          <div
            className={cn(
              "flex items-center gap-2 rounded-2xl px-4 py-3 border",
              dayPositive
                ? "bg-emerald-500/10 border-emerald-400/20 text-emerald-200"
                : "bg-rose-500/10 border-rose-400/20 text-rose-200"
            )}
          >
            <DayArrow className="h-5 w-5" />
            <div>
              <p className="text-xs opacity-70">Today</p>
              <p className="font-semibold">
                {formatPercent(dayChangePct)} ·{" "}
                {dayChangeAbs >= 0 ? "+" : ""}
                {dayChangeAbs.toFixed(2)} {currency}
              </p>
            </div>
          </div>
          <div
            className={cn(
              "flex items-center gap-2 rounded-2xl px-4 py-3 border",
              allPositive
                ? "bg-emerald-500/10 border-emerald-400/20 text-emerald-200"
                : "bg-rose-500/10 border-rose-400/20 text-rose-200"
            )}
          >
            <AllArrow className="h-5 w-5" />
            <div>
              <p className="text-xs opacity-70">All time</p>
              <p className="font-semibold">
                {formatPercent(allTimePnLPct)} ·{" "}
                {allTimePnLAbs >= 0 ? "+" : ""}
                {allTimePnLAbs.toFixed(2)} {currency}
              </p>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
