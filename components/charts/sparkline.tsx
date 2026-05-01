"use client";

import { Area, AreaChart, ResponsiveContainer } from "recharts";
import type { HistoryPoint } from "@/types";

export function Sparkline({
  data,
  color = "#a78bfa",
  height = 36,
}: {
  data: HistoryPoint[];
  color?: string;
  height?: number;
}) {
  if (!data?.length) return <div className="h-full w-full opacity-40" />;
  const id = `spark-${color.replace("#", "")}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="close"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#${id})`}
          isAnimationActive
          animationDuration={900}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
