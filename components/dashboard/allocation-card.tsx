"use client";

import { useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { Donut, type DonutDatum } from "@/components/charts/donut";

export function AllocationCard({ slices }: { slices: DonutDatum[] }) {
  const router = useRouter();
  return (
    <GlassCard hover className="overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium">Allocation</p>
        <p className="text-xs text-slate-400">click slice → details</p>
      </div>
      <Donut
        data={slices}
        onSliceClick={(t) =>
          router.push(`/position/${encodeURIComponent(t)}`)
        }
      />
      <ul className="mt-4 grid grid-cols-2 gap-1.5 text-xs">
        {slices.slice(0, 8).map((s, i) => (
          <li
            key={s.ticker}
            className="flex items-center gap-2 truncate"
            title={s.name}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: [
                  "#a78bfa",
                  "#22d3ee",
                  "#34d399",
                  "#f472b6",
                  "#facc15",
                  "#fb7185",
                  "#60a5fa",
                  "#f97316",
                ][i % 8],
              }}
            />
            <span className="truncate">{s.ticker}</span>
            <span className="ml-auto tabular-nums text-slate-400">
              {s.pct.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
