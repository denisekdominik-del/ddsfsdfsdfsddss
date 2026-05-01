"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HistoryPoint } from "@/types";

export function PriceChart({
  data,
  currency = "USD",
  positive = true,
}: {
  data: HistoryPoint[];
  currency?: string;
  positive?: boolean;
}) {
  const color = positive ? "#34d399" : "#f43f5e";
  return (
    <ResponsiveContainer width="100%" height={340}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.45} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="date"
          stroke="#94a3b8"
          tickFormatter={(d) =>
            new Date(d).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          }
          minTickGap={28}
        />
        <YAxis stroke="#94a3b8" domain={["auto", "auto"]} />
        <Tooltip
          contentStyle={{
            background: "rgba(10,12,24,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 12,
            color: "#e2e8f0",
          }}
          formatter={(v: number) => [
            new Intl.NumberFormat("en-US", {
              style: "currency",
              currency,
              maximumFractionDigits: 2,
            }).format(v),
            "Price",
          ]}
          labelFormatter={(d) => new Date(d).toLocaleDateString()}
        />
        <Area
          type="monotone"
          dataKey="close"
          stroke={color}
          strokeWidth={2.2}
          fill="url(#priceGrad)"
          isAnimationActive
          animationDuration={1100}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
