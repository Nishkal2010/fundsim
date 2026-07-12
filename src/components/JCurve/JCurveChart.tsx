import React from "react"; // kept
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { JCurvePoint } from "../../types/fund";

interface JCurveChartProps {
  points: JCurvePoint[];
  scenarioPoints?: JCurvePoint[];
  breakevenYear: number | null;
  troughYear: number;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-lg text-xs"
        style={{
          background: "#1b1d22",
          border: "1px solid #2b2d34",
          color: "#ece9e2",
        }}
      >
        <div className="font-semibold mb-1 text-[#a6a8b0]">Year {label}</div>
        {payload.map((p) => (
          <div
            key={p.name}
            style={{ color: p.color }}
            className="flex justify-between gap-4"
          >
            <span>{p.name}</span>
            <span className="tabular-nums font-medium">
              {p.value?.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function JCurveChart({
  points,
  scenarioPoints,
  breakevenYear,
  troughYear,
}: JCurveChartProps) {
  const allData = points.map((p, i) => ({
    year: p.year,
    "Net Cash Flow": parseFloat(p.netCashFlow.toFixed(2)),
    "NAV + Net": parseFloat(p.nav.toFixed(2)),
    ...(scenarioPoints
      ? {
          "Scenario B": parseFloat(
            (scenarioPoints[i]?.netCashFlow ?? 0).toFixed(2),
          ),
        }
      : {}),
  }));

  const minValue =
    allData.length > 0
      ? Math.min(
          ...allData.map((d) => Math.min(d["Net Cash Flow"], d["NAV + Net"])),
        ) - 5
      : -5;
  const maxValue =
    allData.length > 0
      ? Math.max(
          ...allData.map((d) => Math.max(d["Net Cash Flow"], d["NAV + Net"])),
        ) + 5
      : 5;

  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "#141519", border: "1px solid #2b2d34" }}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#ece9e2]">
          J-Curve: Net Cash Flow & NAV
        </h3>
        <p className="text-xs text-[#7d808a] mt-0.5">
          As % of committed capital
        </p>
      </div>
      <ResponsiveContainer width="100%" height={360}>
        <ComposedChart
          data={allData}
          margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
        >
          <defs>
            <linearGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e0524f" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#e0524f" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="greenGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="5%" stopColor="#1fa971" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#1fa971" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#1b1d22" />
          <XAxis
            dataKey="year"
            tick={{ fill: "#7d808a", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            label={{
              value: "Year",
              position: "insideBottomRight",
              offset: -5,
              fill: "#7d808a",
              fontSize: 11,
            }}
          />
          <YAxis
            tick={{ fill: "#7d808a", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[minValue, maxValue]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#a6a8b0" }} />

          {/* Shaded zones */}
          <ReferenceArea y1={minValue} y2={0} fill="url(#redGrad)" />
          <ReferenceArea y1={0} y2={maxValue} fill="url(#greenGrad)" />

          {/* Zero line */}
          <ReferenceLine
            y={0}
            stroke="#2b2d34"
            strokeWidth={2}
            label={{
              value: "0%",
              position: "right",
              fill: "#7d808a",
              fontSize: 10,
            }}
          />

          {/* Trough annotation */}
          <ReferenceLine
            x={troughYear}
            stroke="#e0524f"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: "Trough",
              position: "top",
              fill: "#e0524f",
              fontSize: 10,
            }}
          />

          {/* Breakeven annotation */}
          {breakevenYear && (
            <ReferenceLine
              x={breakevenYear}
              stroke="#1fa971"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: "Breakeven",
                position: "top",
                fill: "#1fa971",
                fontSize: 10,
              }}
            />
          )}

          <Line
            type="monotone"
            dataKey="NAV + Net"
            stroke="#4e83d6"
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={false}
            activeDot={{ r: 4, fill: "#4e83d6" }}
            opacity={0.7}
          />
          <Line
            type="monotone"
            dataKey="Net Cash Flow"
            stroke="#c6a14b"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: "#c6a14b" }}
          />
          {scenarioPoints && (
            <Line
              type="monotone"
              dataKey="Scenario B"
              stroke="#e8913a"
              strokeWidth={2}
              strokeDasharray="8 4"
              dot={false}
              activeDot={{ r: 4, fill: "#e8913a" }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
