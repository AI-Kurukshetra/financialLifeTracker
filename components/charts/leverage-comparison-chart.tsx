"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/utils/format";

interface LeveragePoint {
  name: string;
  value: number;
  color: string;
}

export function LeverageComparisonChart({ data }: { data: LeveragePoint[] }) {
  if (!data.length) {
    return (
      <div className="flex h-72 w-full items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500">
        No data to display
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 12, right: 18, left: 0, bottom: 8 }}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0fb2e4" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#10c9a7" stopOpacity={0.85} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 100000)}L`} />
          <Tooltip
            contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", boxShadow: "0 12px 32px rgba(15,23,42,0.08)" }}
            formatter={(value) => formatCurrency(Number(value))}
          />
          <Bar
            dataKey="value"
            radius={[12, 12, 10, 10]}
            barSize={38}
            label={{
              position: "top",
              fill: "#0f172a",
              fontSize: 11,
              formatter: (value: unknown) => `${Math.round(Number(value ?? 0) / 100000)}L`,
            }}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color ?? "url(#barGradient)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
