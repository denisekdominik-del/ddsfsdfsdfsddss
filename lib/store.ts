"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Portfolio, WatchlistItem, AlertCondition } from "@/types";

interface PortfolioState {
  portfolio: Portfolio | null;
  watchlist: WatchlistItem[];
  lastSyncedAt: string | null;
  setPortfolio: (p: Portfolio | null) => void;
  clearPortfolio: () => void;
  addToWatchlist: (ticker: string, name?: string) => void;
  removeFromWatchlist: (ticker: string) => void;
  setAlerts: (ticker: string, alerts: AlertCondition[]) => void;
  markTriggered: (ticker: string) => void;
  setLastSynced: (iso: string) => void;
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set) => ({
      portfolio: null,
      watchlist: [],
      lastSyncedAt: null,
      setPortfolio: (p) =>
        set({ portfolio: p, lastSyncedAt: new Date().toISOString() }),
      clearPortfolio: () => set({ portfolio: null }),
      addToWatchlist: (ticker, name) =>
        set((s) =>
          s.watchlist.some((w) => w.ticker === ticker)
            ? s
            : {
                watchlist: [
                  ...s.watchlist,
                  {
                    ticker: ticker.toUpperCase(),
                    name,
                    addedAt: new Date().toISOString(),
                    alerts: [],
                  },
                ],
              }
        ),
      removeFromWatchlist: (ticker) =>
        set((s) => ({
          watchlist: s.watchlist.filter((w) => w.ticker !== ticker),
        })),
      setAlerts: (ticker, alerts) =>
        set((s) => ({
          watchlist: s.watchlist.map((w) =>
            w.ticker === ticker ? { ...w, alerts } : w
          ),
        })),
      markTriggered: (ticker) =>
        set((s) => ({
          watchlist: s.watchlist.map((w) =>
            w.ticker === ticker
              ? { ...w, lastTriggered: new Date().toISOString() }
              : w
          ),
        })),
      setLastSynced: (iso) => set({ lastSyncedAt: iso }),
    }),
    {
      name: "denfolio:v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
