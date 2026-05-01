"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type PortfolioChartPoint = {
  date: string;
  portfolio: number;
  benchmark?: number;
};

export function PortfolioChart({
  data,
  showBenchmark = true,
  currency = "USD",
}: {
  data: PortfolioChartPoint[];
  showBenchmark?: boolean;
  currency?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="pfGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="date"
          tickFormatter={(d) =>
            new Date(d).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          }
          minTickGap={30}
          stroke="#94a3b8"
        />
        <YAxis
          domain={["auto", "auto"]}
          stroke="#94a3b8"
          tickFormatter={(v) => `${Math.round(v / 1000)}k`}
        />
        <Tooltip
          contentStyle={{
            background: "rgba(10,12,24,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 12,
            color: "#e2e8f0",
          }}
          formatter={(value: number, name) => [
            new Intl.NumberFormat("en-US", {
              style: "currency",
              currency,
              maximumFractionDigits: 0,
            }).format(value),
            name === "portfolio" ? "Portfolio" : "S&P 500",
          ]}
          labelFormatter={(d) => new Date(d).toLocaleDateString()}
        />
        <Area
          type="monotone"
          dataKey="portfolio"
          stroke="#a78bfa"
          strokeWidth={2.2}
          fill="url(#pfGrad)"
          isAnimationActive
          animationDuration={1100}
        />
        {showBenchmark && (
          <Line
            type="monotone"
            dataKey="benchmark"
            stroke="#22d3ee"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
            isAnimationActive
            animationDuration={1300}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
