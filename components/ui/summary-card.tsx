import clsx from "clsx";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface SummaryCardProps {
  title: string;
  value: string;
  hint?: string;
  tone?: "default" | "success" | "danger";
  icon?: ReactNode;
  className?: string;
  featured?: boolean;
}

export function SummaryCard({ title, value, hint, tone = "default", icon, className, featured }: SummaryCardProps) {
  return (
    <Card
      className={clsx(
        "p-5 bg-white",
        featured && "border-sky-200 bg-gradient-to-br from-sky-50 via-white to-emerald-50",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">{title}</p>
          <p
            className={clsx("text-3xl font-extrabold leading-tight text-slate-900", {
              "text-emerald-600": tone === "success",
              "text-rose-600": tone === "danger",
            })}
          >
            {value}
          </p>
          {hint && <p className="text-xs font-medium text-slate-500">{hint}</p>}
        </div>
        {icon && (
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-emerald-100 text-slate-700 shadow-inner">
            {icon}
          </span>
        )}
      </div>
    </Card>
  );
}
