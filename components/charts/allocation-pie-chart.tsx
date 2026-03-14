"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/utils/format";

const DEFAULT_COLORS = ["#0fb2e4", "#10c9a7", "#2563eb", "#7c3aed", "#f59e0b", "#f97316", "#94a3b8"];

interface AllocationData {
  name: string;
  value: number;
  color?: string;
}

export function AllocationPieChart({ data, showLegend = true }: { data: AllocationData[]; showLegend?: boolean }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) {
    return (
      <div className="flex h-80 w-full items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500">
        No allocation data available
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={68}
            outerRadius={112}
            paddingAngle={1}
            labelLine={false}
            label={({ percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={entry.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", boxShadow: "0 12px 32px rgba(15,23,42,0.08)" }}
            formatter={(value) => formatCurrency(Number(value))}
          />
          {showLegend && (
            <Legend
              verticalAlign="bottom"
              height={40}
              wrapperStyle={{ fontSize: 12, color: "#475569", paddingTop: 12 }}
              iconType="circle"
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
