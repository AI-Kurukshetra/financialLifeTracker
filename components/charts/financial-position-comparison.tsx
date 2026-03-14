"use client";

import { formatCurrency } from "@/utils/format";

interface PositionPoint {
  name: string;
  value: number;
  color: string;
}

export function FinancialPositionComparison({ data }: { data: PositionPoint[] }) {
  const assets = data.find((item) => item.name === "Assets")?.value ?? 0;
  const loans = data.find((item) => item.name === "Loans")?.value ?? 0;
  const netWorth = data.find((item) => item.name === "Net Worth")?.value ?? assets - loans;

  const hasAny = assets > 0 || loans > 0 || netWorth !== 0;
  if (!hasAny) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white text-sm text-slate-500">
        No balance comparison data available yet.
      </div>
    );
  }

  const debtRatio = assets > 0 ? Math.min(100, (loans / assets) * 100) : 0;
  const maxScale = Math.max(assets, loans, Math.abs(netWorth), 1);

  const rows = [
    { label: "Assets", value: assets, color: "#0ea5e9" },
    { label: "Loans", value: loans, color: "#f59e0b" },
    { label: "Net Worth", value: netWorth, color: netWorth >= 0 ? "#10b981" : "#ef4444" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div
          className="relative h-20 w-20 shrink-0 rounded-full"
          style={{
            background: `conic-gradient(#f59e0b ${debtRatio}%, #10b981 ${debtRatio}% 100%)`,
          }}
        >
          <div className="absolute inset-[7px] flex items-center justify-center rounded-full bg-white text-center">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Debt</p>
              <p className="text-sm font-bold text-slate-900">{debtRatio.toFixed(0)}%</p>
            </div>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Financial Position</p>
          <p className={`mt-1 text-xl font-black ${netWorth >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{formatCurrency(netWorth)}</p>
          <p className="text-xs text-slate-500">Net worth after liabilities</p>
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((row) => {
          const width = Math.min(100, (Math.abs(row.value) / maxScale) * 100);
          return (
            <div key={row.label} className="rounded-xl border border-slate-200 bg-white/90 p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-700">{row.label}</span>
                <span className={`text-sm font-bold ${row.label === "Loans" ? "text-amber-600" : row.label === "Net Worth" && row.value < 0 ? "text-rose-600" : "text-slate-900"}`}>
                  {formatCurrency(row.value)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${width}%`,
                    background: `linear-gradient(90deg, ${row.color}, ${row.color}C0)`,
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
