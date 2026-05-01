"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useState } from "react";

const COLORS = [
  "#a78bfa",
  "#22d3ee",
  "#34d399",
  "#f472b6",
  "#facc15",
  "#fb7185",
  "#60a5fa",
  "#f97316",
  "#c084fc",
  "#2dd4bf",
];

export type DonutDatum = {
  name: string;
  value: number;
  ticker: string;
  pct: number;
};

export function Donut({
  data,
  onSliceClick,
}: {
  data: DonutDatum[];
  onSliceClick?: (ticker: string) => void;
}) {
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="relative h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="ticker"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={108}
            paddingAngle={2}
            stroke="none"
            isAnimationActive
            animationDuration={900}
            onClick={(e: any) => onSliceClick?.(e.ticker)}
            onMouseEnter={(_, idx) => setActive(idx)}
            onMouseLeave={() => setActive(null)}
          >
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={COLORS[i % COLORS.length]}
                opacity={active === null || active === i ? 1 : 0.45}
                style={{ cursor: "pointer", transition: "opacity .2s" }}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "rgba(10,12,24,0.95)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              color: "#e2e8f0",
            }}
            formatter={(v: number, _n, item: any) => [
              `${item.payload.pct.toFixed(1)}% · ${v.toFixed(0)}`,
              item.payload.ticker,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-xs text-slate-400">
          {active !== null ? data[active].ticker : "Allocation"}
        </div>
        <div className="text-xl font-semibold">
          {active !== null
            ? `${data[active].pct.toFixed(1)}%`
            : `${data.length} positions`}
        </div>
        <div className="text-xs text-slate-500">
          {active !== null
            ? `value ${data[active].value.toFixed(0)}`
            : `total ${total.toFixed(0)}`}
        </div>
      </div>
    </div>
  );
}
