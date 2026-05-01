"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, Eye, Upload, RefreshCw, Sparkles } from "lucide-react";
import { usePortfolioStore } from "@/lib/store";
import { formatRelativeTime } from "@/lib/utils";
import { useEffect, useState } from "react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/watchlist", label: "Watchlist", icon: Eye },
  { href: "/", label: "Upload", icon: Upload },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const lastSyncedAt = usePortfolioStore((s) => s.lastSyncedAt);
  const setLastSynced = usePortfolioStore((s) => s.setLastSynced);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-40 glass-bar">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: 12 }}
            className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-indigo-400 via-fuchsia-500 to-cyan-400 shadow-glow"
          >
            <Sparkles className="h-4 w-4 text-white" />
          </motion.div>
          <span className="text-lg font-semibold tracking-tight text-white">
            Den<span className="text-fuchsia-300">Folio</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-white/[0.03] border border-white/10">
          {links.map((l) => {
            const active =
              pathname === l.href ||
              (l.href !== "/" && pathname.startsWith(l.href));
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-xl transition-colors ${
                  active ? "text-white" : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl bg-white/10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:block text-xs text-slate-400" suppressHydrationWarning>
            {lastSyncedAt
              ? `Synced ${formatRelativeTime(lastSyncedAt)}`
              : "Not synced"}
            <span className="hidden">{tick}</span>
          </span>
          <button
            onClick={() => {
              setLastSynced(new Date().toISOString());
              router.refresh();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-100 hover:bg-white/10"
            aria-label="Refresh"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="md:hidden flex justify-center gap-1 px-4 pb-3">
        {links.map((l) => {
          const active =
            pathname === l.href ||
            (l.href !== "/" && pathname.startsWith(l.href));
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm ${
                active
                  ? "bg-white/10 text-white"
                  : "bg-white/[0.03] text-slate-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              {l.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
