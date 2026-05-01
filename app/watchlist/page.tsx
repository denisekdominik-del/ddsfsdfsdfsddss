"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BellRing,
  Plus,
  Trash2,
  Eye,
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { usePortfolioStore } from "@/lib/store";
import { useQuotes } from "@/lib/hooks";
import {
  cn,
  formatCurrency,
  formatPercent,
  logoUrlFor,
} from "@/lib/utils";
import type { AlertCondition } from "@/types";

export default function WatchlistPage() {
  const watchlist = usePortfolioStore((s) => s.watchlist);
  const addToWatchlist = usePortfolioStore((s) => s.addToWatchlist);
  const removeFromWatchlist = usePortfolioStore((s) => s.removeFromWatchlist);
  const setAlerts = usePortfolioStore((s) => s.setAlerts);
  const markTriggered = usePortfolioStore((s) => s.markTriggered);

  const [tickerInput, setTickerInput] = useState("");
  const tickers = watchlist.map((w) => w.ticker);
  const { quotes } = useQuotes(tickers, 60_000);
  const [permission, setPermission] = useState<NotificationPermission>("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Trigger browser notifications when alerts fire
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    const now = Date.now();
    for (const w of watchlist) {
      const q = quotes[w.ticker];
      if (!q) continue;
      const last = w.lastTriggered ? new Date(w.lastTriggered).getTime() : 0;
      if (now - last < 60 * 60 * 1000) continue; // throttle 1h per ticker
      const fired = w.alerts.find((a) => {
        if (a.type === "above") return q.price >= a.value;
        if (a.type === "below") return q.price <= a.value;
        if (a.type === "movePct")
          return Math.abs(q.dayChangePercent) >= a.value;
        return false;
      });
      if (fired) {
        new Notification(`${w.ticker} alert`, {
          body: alertText(fired) + ` (now ${q.price.toFixed(2)} ${q.currency})`,
        });
        markTriggered(w.ticker);
      }
    }
  }, [JSON.stringify(quotes), JSON.stringify(watchlist), markTriggered]);

  const askPermission = async () => {
    if (!("Notification" in window)) return;
    const p = await Notification.requestPermission();
    setPermission(p);
  };

  const handleAdd = () => {
    const t = tickerInput.trim().toUpperCase();
    if (!t) return;
    addToWatchlist(t);
    setTickerInput("");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Watchlist</h1>
          <p className="text-sm text-slate-400">
            Tickers you want to keep an eye on, with browser alerts.
          </p>
        </div>
        {permission !== "granted" && (
          <Button size="sm" variant="outline" onClick={askPermission}>
            <Bell className="h-3.5 w-3.5" />
            Enable notifications
          </Button>
        )}
      </div>

      <GlassCard>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={tickerInput}
            onChange={(e) => setTickerInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add ticker, e.g. NVDA, ASML, AAPL"
            className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-400/40"
          />
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </GlassCard>

      {watchlist.length === 0 ? (
        <GlassCard className="text-center py-12">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 border border-white/10">
            <Eye className="h-6 w-6 text-slate-300" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">No tickers yet</h2>
          <p className="mt-1 text-sm text-slate-400">
            Add a ticker above to start tracking.
          </p>
        </GlassCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {watchlist.map((w) => {
              const q = quotes[w.ticker];
              const positive = (q?.dayChangePercent ?? 0) >= 0;
              const Arrow = positive ? ArrowUpRight : ArrowDownRight;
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
                <motion.div
                  key={w.ticker}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <GlassCard hover>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={logoUrlFor(w.ticker, w.name)}
                          alt=""
                          className="h-10 w-10 rounded-xl bg-white/10 object-contain"
                          onError={(e) =>
                            ((e.currentTarget as HTMLImageElement).style.visibility =
                              "hidden")
                          }
                        />
                        <div>
                          <Link
                            href={`/position/${encodeURIComponent(w.ticker)}`}
                            className="font-medium hover:text-fuchsia-300"
                          >
                            {w.ticker}
                          </Link>
                          {q?.longName && (
                            <p className="text-xs text-slate-400 truncate max-w-[200px]">
                              {q.longName}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {triggered && (
                          <BellRing className="h-4 w-4 text-amber-300 animate-pulse" />
                        )}
                        <button
                          onClick={() => removeFromWatchlist(w.ticker)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-rose-300"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      <p className="text-2xl font-semibold tabular-nums">
                        {q ? formatCurrency(q.price, q.currency) : "—"}
                      </p>
                      <p
                        className={cn(
                          "inline-flex items-center gap-1 text-sm",
                          positive ? "text-emerald-400" : "text-rose-400"
                        )}
                      >
                        {q && <Arrow className="h-4 w-4" />}
                        {q ? formatPercent(q.dayChangePercent) : ""}
                      </p>
                    </div>

                    <AlertEditor
                      ticker={w.ticker}
                      alerts={w.alerts}
                      onChange={(a) => setAlerts(w.ticker, a)}
                    />

                    <Link
                      href={`/position/${encodeURIComponent(w.ticker)}`}
                      className="mt-3 inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:text-fuchsia-200"
                    >
                      Details <ChevronRight className="h-3 w-3" />
                    </Link>
                  </GlassCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function alertText(a: AlertCondition) {
  if (a.type === "above") return `Price above ${a.value}`;
  if (a.type === "below") return `Price below ${a.value}`;
  return `Day move > ${a.value}%`;
}

function AlertEditor({
  ticker,
  alerts,
  onChange,
}: {
  ticker: string;
  alerts: AlertCondition[];
  onChange: (a: AlertCondition[]) => void;
}) {
  const [type, setType] = useState<AlertCondition["type"]>("above");
  const [val, setVal] = useState("");
  const add = () => {
    const v = parseFloat(val);
    if (!Number.isFinite(v)) return;
    onChange([...alerts, { type, value: v } as AlertCondition]);
    setVal("");
  };
  return (
    <div className="mt-4 border-t border-white/5 pt-3">
      <p className="text-[11px] uppercase tracking-widest text-slate-500">
        Alerts
      </p>
      <ul className="mt-2 space-y-1">
        {alerts.length === 0 && (
          <li className="text-xs text-slate-500">No alerts set</li>
        )}
        {alerts.map((a, i) => (
          <li
            key={i}
            className="flex items-center justify-between rounded-lg bg-white/[0.03] border border-white/5 px-2 py-1.5 text-xs"
          >
            <span>{alertText(a)}</span>
            <button
              onClick={() => onChange(alerts.filter((_, idx) => idx !== i))}
              className="text-slate-500 hover:text-rose-300"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-1.5">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as AlertCondition["type"])}
          className="rounded-lg bg-white/5 border border-white/10 px-2 py-1.5 text-xs"
        >
          <option value="above">{">"}</option>
          <option value="below">{"<"}</option>
          <option value="movePct">% move</option>
        </select>
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder={type === "movePct" ? "e.g. 5" : "price"}
          className="flex-1 rounded-lg bg-white/5 border border-white/10 px-2 py-1.5 text-xs placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-400/40"
        />
        <button
          onClick={add}
          className="rounded-lg bg-white/10 px-2 py-1.5 text-xs hover:bg-white/15"
        >
          Add
        </button>
      </div>
    </div>
  );
}
