"use client";

import Link from "next/link";
import { Eye, BellRing, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { usePortfolioStore } from "@/lib/store";
import { useQuotes } from "@/lib/hooks";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

export function WatchlistMini() {
  const watchlist = usePortfolioStore((s) => s.watchlist);
  const tickers = watchlist.map((w) => w.ticker);
  const { quotes } = useQuotes(tickers, 60_000);

  return (
    <GlassCard padded={false}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-cyan-300" />
          <p className="text-sm font-medium">Watchlist</p>
        </div>
        <Link
          href="/watchlist"
          className="inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:text-fuchsia-200"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <ul className="divide-y divide-white/5 max-h-[260px] overflow-auto">
        {watchlist.length === 0 ? (
          <li className="p-6 text-center text-sm text-slate-500">
            No tickers yet. Add some on the Watchlist page.
          </li>
        ) : (
          watchlist.map((w) => {
            const q = quotes[w.ticker];
            const positive = (q?.dayChangePercent ?? 0) >= 0;
            const triggered =
              q &&
              w.alerts.some((a) => {
                if (a.type === "above") return q.price >= a.value;
                if (a.type === "below") return q.price <= a.value;
                if (a.type === "movePct")
                  return Math.abs(q.dayChangePercent) >= a.value;
                return false;
              });
            return (
              <li
                key={w.ticker}
                className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-2">
                  <p className="font-medium">{w.ticker}</p>
                  {triggered && (
                    <BellRing className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm">
                    {q
                      ? formatCurrency(q.price, q.currency)
                      : <span className="text-slate-500">—</span>}
                  </p>
                  <p
                    className={cn(
                      "text-xs",
                      positive ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {q ? formatPercent(q.dayChangePercent) : ""}
                  </p>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </GlassCard>
  );
}
