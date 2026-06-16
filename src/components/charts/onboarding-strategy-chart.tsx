"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartSeriesDef, StrategyChartPoint } from "@/domain/types/onboarding";
import { cn, formatCurrency } from "@/lib/utils";

const SERIES_COLORS: Record<string, string> = {
  savings_only: "#94A3B8",
  invested: "#4F46E5",
};

const GOAL_COLOR_ACHIEVED = "#059669";
const GOAL_COLOR_FAR = "#DC2626";
const GOAL_COLOR_PENDING = "#94A3B8";

interface OnboardingStrategyChartProps {
  data: StrategyChartPoint[];
  series: ChartSeriesDef[];
  targetAmount?: number;
  targetYear?: number;
  className?: string;
  height?: number;
  /** Показывать подпись «цель достигнута» / предупреждение под графиком */
  showGoalStatus?: boolean;
}

export function OnboardingStrategyChart({
  data,
  series,
  targetAmount,
  targetYear,
  className,
  height = 280,
  showGoalStatus = true,
}: OnboardingStrategyChartProps) {
  if (!data.length || !series.length) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-xl bg-[var(--border-subtle)] text-sm text-muted",
          className
        )}
        style={{ height }}
      >
        Нет данных для графика
      </div>
    );
  }

  const labels = Object.fromEntries(series.map((s) => [s.id, s.name]));

  const allValues = data.flatMap((point) =>
    series.map((s) => Number(point[s.id]) || 0)
  );
  const maxDataValue = Math.max(...allValues, 1);
  const goalValue = targetAmount != null && targetAmount > 0 ? targetAmount : 0;

  const investedKey = series.find((s) => s.emphasized)?.id ?? "invested";
  const goalYearPoint =
    targetYear != null ? data.find((d) => d.year === targetYear) : data[data.length - 1];
  const forecastAtGoal = goalYearPoint
    ? Number(goalYearPoint[investedKey]) || 0
    : Number(data[data.length - 1]?.[investedKey]) || 0;

  const goalAchieved = goalValue > 0 && forecastAtGoal >= goalValue;
  const goalFarAway = goalValue > 0 && !goalAchieved && goalValue > maxDataValue * 1.15;

  const goalColor = goalAchieved
    ? GOAL_COLOR_ACHIEVED
    : goalFarAway
      ? GOAL_COLOR_FAR
      : GOAL_COLOR_PENDING;

  // Масштаб всегда включает и прогноз, и цель — линии сжимаются, если цель далеко
  const yDomainMax = Math.max(maxDataValue, goalValue) * 1.08;

  const chartYears = data.map((d) => d.year);
  const dotYear =
    targetYear != null && chartYears.includes(targetYear)
      ? targetYear
      : chartYears[chartYears.length - 1]!;

  return (
    <div className={cn("w-full min-w-0", className)}>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart
            data={data}
            margin={{ top: goalFarAway ? 24 : 12, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="year"
              tickFormatter={(v) => `${v}`}
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              domain={[0, yDomainMax]}
              tickFormatter={(v) => formatCurrency(v, "RUB", true)}
              tick={{ fill: "#64748B", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip
              formatter={(value, name) => [
                formatCurrency(Number(value)),
                labels[String(name)] ?? name,
              ]}
              labelFormatter={(label) => `Год ${label}`}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #E2E8F0",
                boxShadow: "0 4px 16px rgba(15,23,42,0.08)",
                fontSize: 13,
              }}
            />
            <Legend formatter={(value) => labels[value] ?? value} />
            {goalValue > 0 && (
              <ReferenceLine
                y={goalValue}
                stroke={goalColor}
                strokeDasharray="6 4"
                strokeWidth={goalAchieved || goalFarAway ? 2 : 1}
                label={{
                  value: goalFarAway
                    ? `Цель ${formatCurrency(goalValue, "RUB", true)}`
                    : goalAchieved
                      ? `Цель достигнута`
                      : "Цель",
                  position: "insideTopRight",
                  fill: goalColor,
                  fontSize: 11,
                  fontWeight: goalAchieved || goalFarAway ? 600 : 400,
                }}
              />
            )}
            {goalFarAway && goalValue > 0 && (
              <ReferenceDot
                x={dotYear}
                y={goalValue}
                r={7}
                fill="#DC2626"
                stroke="#FFFFFF"
                strokeWidth={2}
                label={{
                  value:
                    targetYear != null && targetYear !== dotYear
                      ? `Цель к ${targetYear}`
                      : "Цель",
                  position: "top",
                  fill: "#DC2626",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              />
            )}
            {goalAchieved && goalValue > 0 && goalYearPoint && (
              <ReferenceDot
                x={goalYearPoint.year}
                y={goalValue}
                r={7}
                fill={GOAL_COLOR_ACHIEVED}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            )}
            {series.map((s) => {
              const color = SERIES_COLORS[s.id] ?? "#4F46E5";
              return (
                <Line
                  key={s.id}
                  type="monotone"
                  dataKey={s.id}
                  name={s.id}
                  stroke={color}
                  strokeWidth={s.emphasized ? 3 : 2}
                  dot={s.emphasized ? { r: 4, fill: color } : false}
                  activeDot={{ r: 5 }}
                  strokeDasharray={s.emphasized ? undefined : "6 3"}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {showGoalStatus && goalAchieved && (
        <p className="mt-2 flex items-center gap-2 text-xs font-medium text-success">
          <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-success" />
          Цель достигнута к {targetYear ?? goalYearPoint?.year}: прогноз{" "}
          {formatCurrency(forecastAtGoal)} при цели {formatCurrency(goalValue)}
        </p>
      )}
      {showGoalStatus && goalFarAway && (
        <p className="mt-2 flex items-center gap-2 text-xs text-danger">
          <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-danger" />
          Прогноз на горизонте графика сильно ниже цели — увеличьте взнос, срок или
          скорректируйте сумму
        </p>
      )}
    </div>
  );
}
