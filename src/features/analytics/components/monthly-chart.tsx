"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "@/lib/utils";
import type { MonthlyStatistics } from "@/types/entities";

interface MonthlyChartProps {
  stats: MonthlyStatistics;
}

/** مخطط أعمدة بسيط يعرض القيم الفعلية من GET /dashboard/monthly-statistics. */
export default function MonthlyChart({ stats }: MonthlyChartProps) {
  const data = [
    { name: "بلاغات مضافة", value: stats.phonesAdded, color: "#0E2F76" },
    { name: "محلات مسجلة", value: stats.usersAdded, color: "#12805C" },
  ];

  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 16, left: -12, bottom: 4 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#172B4D", fontSize: 12, fontWeight: 600 }}
            tickLine={false}
            axisLine={{ stroke: "#E2E8F0" }}
          />
          <YAxis
            tick={{ fill: "#64748B", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            width={40}
          />
          <Tooltip
            cursor={{ fill: "#F4F7FC" }}
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const item = payload[0]?.payload as { name: string; value: number; color: string };
              return (
                <div
                  dir="rtl"
                  className="rounded-lg border border-line bg-white px-3 py-2 shadow-raised"
                >
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <span
                      className="inline-block size-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    {item.name}:{" "}
                    <span className="font-bold text-ink">{formatNumber(item.value)}</span>
                  </p>
                </div>
              );
            }}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={72}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
