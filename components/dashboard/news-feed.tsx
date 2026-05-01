"use client";

import { motion } from "framer-motion";
import { ExternalLink, Newspaper } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/utils";
import type { NewsItem } from "@/types";

const sentimentStyle: Record<string, string> = {
  positive: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
  neutral: "bg-slate-500/15 text-slate-300 border-slate-400/20",
  negative: "bg-rose-500/15 text-rose-300 border-rose-400/20",
};

export function NewsFeed({
  news,
  loading,
}: {
  news: NewsItem[];
  loading: boolean;
}) {
  return (
    <GlassCard padded={false} className="overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Newspaper className="h-4 w-4 text-fuchsia-300" />
          <p className="text-sm font-medium">News for your tickers</p>
        </div>
        <p className="text-xs text-slate-400">{news.length} stories</p>
      </div>
      <ul className="max-h-[420px] overflow-auto divide-y divide-white/5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="p-4 space-y-2">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-2/5" />
              </li>
            ))
          : news.length === 0
            ? (
                <li className="p-8 text-center text-sm text-slate-500">
                  No news right now. Check back soon.
                </li>
              )
            : news.map((n, i) => (
                <motion.li
                  key={n.id ?? n.url}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.4) }}
                >
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-4 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium text-sm leading-snug">
                        {n.title}
                      </p>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-500 mt-0.5 shrink-0" />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-slate-400">{n.source}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400" suppressHydrationWarning>
                        {formatRelativeTime(n.publishedAt)}
                      </span>
                      {n.sentiment && (
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                            sentimentStyle[n.sentiment]
                          }`}
                        >
                          {n.sentiment}
                        </span>
                      )}
                      {n.tickers.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] tracking-wider text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </a>
                </motion.li>
              ))}
      </ul>
    </GlassCard>
  );
}
