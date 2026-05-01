"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  ChevronRight,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Sparkline } from "@/components/charts/sparkline";
import { cn, formatCurrency, formatPercent, logoUrlFor } from "@/lib/utils";
import type { Position, Quote, HistoryPoint } from "@/types";

type Row = {
  position: Position;
  quote?: Quote;
  history?: HistoryPoint[];
};

type SortKey =
  | "ticker"
  | "quantity"
  | "avgBuyPrice"
  | "price"
  | "value"
  | "pnl"
  | "pnlPct"
  | "dayPct";

type SortDir = "asc" | "desc";

export function HoldingsTable({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "value",
    dir: "desc",
  });

  const enriched = useMemo(() => {
    return rows.map(({ position, quote, history }) => {
      const price = quote?.price ?? position.avgBuyPrice;
      const value = price * position.quantity;
      const cost = position.avgBuyPrice * position.quantity;
      const pnl = value - cost;
      const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
      const dayPct = quote?.dayChangePercent ?? 0;
      return {
        position,
        quote,
        history,
        price,
        value,
        cost,
        pnl,
        pnlPct,
        dayPct,
      };
    });
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = q
      ? enriched.filter(
          (r) =>
            r.position.ticker.toLowerCase().includes(q) ||
            r.position.name.toLowerCase().includes(q)
        )
      : enriched.slice();
    out.sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      switch (sort.key) {
        case "ticker":
          return a.position.ticker.localeCompare(b.position.ticker) * dir;
        case "quantity":
          return (a.position.quantity - b.position.quantity) * dir;
        case "avgBuyPrice":
          return (a.position.avgBuyPrice - b.position.avgBuyPrice) * dir;
        case "price":
          return (a.price - b.price) * dir;
        case "value":
          return (a.value - b.value) * dir;
        case "pnl":
          return (a.pnl - b.pnl) * dir;
        case "pnlPct":
          return (a.pnlPct - b.pnlPct) * dir;
        case "dayPct":
          return (a.dayPct - b.dayPct) * dir;
        default:
          return 0;
      }
    });
    return out;
  }, [enriched, query, sort]);

  const toggle = (key: SortKey) => {
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" }
    );
  };

  const Th = ({ k, children }: { k: SortKey; children: React.ReactNode }) => {
    const Icon =
      sort.key !== k
        ? ArrowUpDown
        : sort.dir === "asc"
          ? ArrowUp
          : ArrowDown;
    return (
      <th
        className="px-3 py-3 text-left font-medium text-slate-400 cursor-pointer select-none hover:text-slate-100"
        onClick={() => toggle(k)}
      >
        <span className="inline-flex items-center gap-1">
          {children}
          <Icon className="h-3 w-3" />
        </span>
      </th>
    );
  };

  return (
    <GlassCard padded={false}>
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/5">
        <div>
          <p className="text-sm font-medium">Holdings</p>
          <p className="text-xs text-slate-400">
            {filtered.length} of {enriched.length} positions
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticker or name…"
            className="w-48 sm:w-64 rounded-xl bg-white/5 border border-white/10 pl-9 pr-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-400/40"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs">
            <tr className="border-b border-white/5">
              <Th k="ticker">Position</Th>
              <Th k="quantity">Qty</Th>
              <Th k="avgBuyPrice">Avg buy</Th>
              <Th k="price">Price</Th>
              <Th k="value">Value</Th>
              <Th k="pnl">P&L</Th>
              <Th k="dayPct">Day</Th>
              <th className="px-3 py-3 text-left font-medium text-slate-400">
                30d
              </th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => {
              const ticker = r.position.ticker;
              const positive = r.pnl >= 0;
              const dayPositive = r.dayPct >= 0;
              return (
                <motion.tr
                  key={ticker}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.4) }}
                  className="border-b border-white/[0.04] hover:bg-white/[0.03]"
                >
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={logoUrlFor(ticker, r.position.name)}
                        alt=""
                        className="h-8 w-8 rounded-lg bg-white/10 object-contain"
                        onError={(e) =>
                          ((e.currentTarget as HTMLImageElement).style.visibility =
                            "hidden")
                        }
                      />
                      <div className="min-w-0">
                        <p className="font-medium">{ticker}</p>
                        <p className="truncate max-w-[180px] text-xs text-slate-400">
                          {r.position.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    {r.position.quantity.toFixed(4)}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-300">
                    {formatCurrency(
                      r.position.avgBuyPrice,
                      r.quote?.currency ?? r.position.currency
                    )}
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    {r.quote
                      ? formatCurrency(r.price, r.quote.currency)
                      : "—"}
                  </td>
                  <td className="px-3 py-3 tabular-nums font-medium">
                    {formatCurrency(
                      r.value,
                      r.quote?.currency ?? r.position.currency
                    )}
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    <div
                      className={cn(
                        "font-medium",
                        positive ? "text-emerald-400" : "text-rose-400"
                      )}
                    >
                      {positive ? "+" : ""}
                      {r.pnl.toFixed(2)}
                    </div>
                    <div
                      className={cn(
                        "text-xs",
                        positive ? "text-emerald-300/80" : "text-rose-300/80"
                      )}
                    >
                      {formatPercent(r.pnlPct)}
                    </div>
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    <span
                      className={cn(
                        "inline-flex rounded-lg px-2 py-0.5 text-xs",
                        dayPositive
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      )}
                    >
                      {formatPercent(r.dayPct)}
                    </span>
                  </td>
                  <td className="px-3 py-3 w-28">
                    <div className="h-9 w-24">
                      <Sparkline
                        data={r.history ?? []}
                        color={positive ? "#34d399" : "#f43f5e"}
                        height={36}
                      />
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      href={`/position/${encodeURIComponent(ticker)}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs hover:bg-white/10"
                    >
                      View <ChevronRight className="h-3 w-3" />
                    </Link>
                  </td>
                </motion.tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-3 py-12 text-center text-sm text-slate-500"
                >
                  No matches.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
