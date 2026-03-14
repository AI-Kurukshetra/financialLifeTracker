"use client";

import { formatCurrency } from "@/utils/format";

interface ObligationPoint {
  name: string;
  value: number;
  color: string;
}

export function MonthlyObligationsChart({ data }: { data: ObligationPoint[] }) {
  const safeData = data.filter((item) => item.value > 0);
  const total = safeData.reduce((sum, item) => sum + item.value, 0);

  if (!safeData.length || total <= 0) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white text-sm text-slate-500">
        No recurring obligations available yet.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="flex h-full w-full">
            {safeData.map((item) => {
              const width = (item.value / total) * 100;
              return (
                <div
                  key={item.name}
                  className="h-full transition-all"
                  style={{
                    width: `${width}%`,
                    background: `linear-gradient(135deg, ${item.color}, ${item.color}CC)`,
                  }}
                  title={`${item.name}: ${formatCurrency(item.value)}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {safeData.map((item) => {
          const share = (item.value / total) * 100;
          return (
            <div key={item.name} className="rounded-xl border border-slate-200 bg-white/90 p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm font-semibold text-slate-700">{item.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">{formatCurrency(item.value)}</p>
                  <p className="text-[11px] font-medium text-slate-500">{share.toFixed(1)}%</p>
                </div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${share}%`,
                    background: `linear-gradient(90deg, ${item.color}, ${item.color}BB)`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
