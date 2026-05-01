"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { AlertOctagon } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="grid place-items-center py-24">
      <GlassCard className="max-w-md text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-500/10 border border-rose-400/20">
          <AlertOctagon className="h-6 w-6 text-rose-300" />
        </div>
        <h2 className="mt-4 text-xl font-semibold">Something went wrong</h2>
        <p className="mt-2 text-sm text-slate-400">{error.message}</p>
        <div className="mt-5">
          <Button onClick={reset}>Try again</Button>
        </div>
      </GlassCard>
    </div>
  );
}
