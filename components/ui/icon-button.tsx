"use client";

import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type Variant = "ghost" | "danger";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function IconButton({ variant = "ghost", className, ...props }: IconButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-full border px-2.5 py-2 text-slate-600 transition hover:-translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-offset-1";
  const variants: Record<Variant, string> = {
    ghost: "border-slate-200 bg-white/90 hover:bg-slate-50 hover:shadow-sm focus:ring-teal-200",
    danger: "border-rose-200 bg-rose-50/80 text-rose-700 hover:bg-rose-50 focus:ring-rose-200",
  };

  return <button className={clsx(base, variants[variant], className)} {...props} />;
}
