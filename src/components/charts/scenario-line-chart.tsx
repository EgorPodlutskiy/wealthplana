"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, cn } from "@/lib/utils";

interface ScenarioLineChartProps {
  data: {
    year: number;
    base?: number;
    optimistic?: number;
    stress?: number;
  }[];
  className?: string;
  height?: number;
}

const LABELS: Record<string, string> = {
  base: "Base",
  optimistic: "Optimistic",
  stress: "Stress",
};

export function ScenarioLineChart({
  data,
  className,
  height = 300,
}: ScenarioLineChartProps) {
  return (
    <div className={cn("w-full min-w-0", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="year"
            tickFormatter={(v) => `${v} г.`}
            tick={{ fill: "#64748B", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            dy={8}
          />
          <YAxis
            tickFormatter={(v) => formatCurrency(v, "RUB", true)}
            tick={{ fill: "#64748B", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value)),
              LABELS[String(name)] ?? name,
            ]}
            labelFormatter={(label) => `Год ${label}`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E2E8F0",
              boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
              fontSize: 13,
            }}
          />
          <Legend formatter={(value) => LABELS[value] ?? value} />
          <Line type="monotone" dataKey="base" stroke="#4F46E5" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="optimistic" stroke="#059669" strokeWidth={2} dot={false} strokeDasharray="5 5" />
          <Line type="monotone" dataKey="stress" stroke="#DC2626" strokeWidth={2} dot={false} strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
