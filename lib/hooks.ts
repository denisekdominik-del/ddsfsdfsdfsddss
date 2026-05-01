"use client";

import { useEffect, useState, useRef } from "react";
import type { Quote, HistoryPoint, NewsItem } from "@/types";

export function useQuotes(tickers: string[], refreshMs = 60_000) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = tickers.join(",");
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!key) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const fetchAll = async () => {
      try {
        if (!aliveRef.current) return;
        setLoading(true);
        const res = await fetch(`/api/quote?ticker=${encodeURIComponent(key)}`);
        const json = await res.json();
        const map: Record<string, Quote> = {};
        for (const q of json.quotes ?? []) map[q.ticker] = q;
        if (aliveRef.current) setQuotes(map);
      } catch (e: any) {
        if (aliveRef.current) setError(e?.message ?? "fetch error");
      } finally {
        if (aliveRef.current) setLoading(false);
      }
    };
    fetchAll();
    if (refreshMs > 0) timer = setInterval(fetchAll, refreshMs);
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [key, refreshMs]);

  return { quotes, loading, error };
}

export function useHistory(ticker: string, range: string) {
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!ticker) return;
    let alive = true;
    setLoading(true);
    fetch(`/api/history?ticker=${encodeURIComponent(ticker)}&range=${range}`)
      .then((r) => r.json())
      .then((j) => {
        if (alive) setHistory(j.history ?? []);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [ticker, range]);
  return { history, loading };
}

export function useNews(tickers: string[]) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const key = tickers.join(",");
  useEffect(() => {
    if (!key) return;
    let alive = true;
    setLoading(true);
    fetch(`/api/news?tickers=${encodeURIComponent(key)}`)
      .then((r) => r.json())
      .then((j) => {
        if (alive) setNews(j.news ?? []);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [key]);
  return { news, loading };
}
