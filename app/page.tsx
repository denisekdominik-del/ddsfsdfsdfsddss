"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  TrendingUp,
  Brain,
  Newspaper,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Confetti } from "@/components/ui/confetti";
import { usePortfolioStore } from "@/lib/store";
import type { Portfolio } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const setPortfolio = usePortfolioStore((s) => s.setPortfolio);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) {
      setFile(f);
      setError(null);
    }
  }, []);

  const handleAnalyze = async () => {
    if (!file) return;
    setParsing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-portfolio", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `Parse failed (${res.status})`);
      }
      const { portfolio } = (await res.json()) as { portfolio: Portfolio };
      if (!portfolio?.positions?.length) {
        throw new Error("No positions found in this file.");
      }
      setPortfolio(portfolio);
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1100);
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="relative">
      <Confetti trigger={success} />

      <section className="text-center pt-6 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
        >
          <Sparkles className="h-3 w-3 text-fuchsia-300" />
          Local-first · Trading 212 friendly · AI-powered
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.5 }}
          className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight"
        >
          Your portfolio,{" "}
          <span className="bg-gradient-to-br from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
            beautifully analyzed
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-3 mx-auto max-w-2xl text-base sm:text-lg text-slate-400"
        >
          Drop your Trading 212 statement (CSV or PDF). Get live prices, AI
          insights, news that actually matters, and recommendations — in
          seconds.
        </motion.p>
      </section>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <GlassCard padded={false} className="overflow-hidden">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative cursor-pointer p-10 sm:p-16 text-center transition-colors ${
              isDragging
                ? "bg-fuchsia-500/10 border-fuchsia-400/40"
                : "hover:bg-white/[0.03]"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.pdf,text/csv,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setFile(f);
                setError(null);
              }}
            />
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/30 border border-white/10">
              <UploadCloud className="h-8 w-8 text-fuchsia-200" />
            </div>
            <p className="mt-4 text-lg font-medium">
              {isDragging
                ? "Drop your statement"
                : "Drag & drop your statement"}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              or click to browse · CSV or PDF · stays in your browser
            </p>

            <AnimatePresence mode="wait">
              {file && (
                <motion.div
                  key={file.name}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mx-auto mt-6 flex max-w-md items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-4 text-left"
                >
                  {file.name.toLowerCase().endsWith(".pdf") ? (
                    <FileText className="h-6 w-6 text-rose-300" />
                  ) : (
                    <FileSpreadsheet className="h-6 w-6 text-emerald-300" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm">{file.name}</p>
                    <p className="text-xs text-slate-400">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="border-t border-white/10 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-slate-400">
              Tip: in Trading 212 → History → Export → CSV
            </p>
            <Button
              size="lg"
              onClick={handleAnalyze}
              disabled={!file || parsing}
            >
              {parsing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze portfolio
                </>
              )}
            </Button>
          </div>
        </GlassCard>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="h-4 w-4" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: TrendingUp,
            title: "Live market data",
            body: "Yahoo Finance prices refreshed every 60s. Sparklines, day moves, history.",
          },
          {
            icon: Brain,
            title: "AI insights",
            body: "Claude analyzes concentration, sector & FX risk, and gives you 3 next steps.",
          },
          {
            icon: Newspaper,
            title: "Personal news",
            body: "Only news that touches your tickers, with sentiment & a why-it-matters tagline.",
          },
        ].map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.05 }}
          >
            <GlassCard hover>
              <c.icon className="h-5 w-5 text-fuchsia-300" />
              <p className="mt-3 font-medium">{c.title}</p>
              <p className="mt-1 text-sm text-slate-400">{c.body}</p>
            </GlassCard>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
