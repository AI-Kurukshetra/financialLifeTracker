import { Card } from "@/components/ui/card";

interface FinancialHealthWidgetProps {
  score: number;
  label: string;
  factors: Array<{ name: string; value: number }>;
}

export function FinancialHealthWidget({ score, label, factors }: FinancialHealthWidgetProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <Card className="h-full bg-gradient-to-br from-white via-sky-50 to-emerald-50">
      <h3 className="text-sm font-semibold text-slate-600">Financial Health Score</h3>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative h-28 w-28">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 120 120">
            <defs>
              <linearGradient id="healthGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0fb2e4" />
                <stop offset="100%" stopColor="#10c9a7" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#healthGradient)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-bold text-slate-900">{clamped}</p>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">out of 100</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p>
          <p className="mt-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{label}</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {factors.map((factor) => (
          <div key={factor.name}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">{factor.name}</span>
              <span className="font-semibold text-slate-800">{Math.round(factor.value)}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500" style={{ width: `${Math.min(100, Math.max(0, factor.value))}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
