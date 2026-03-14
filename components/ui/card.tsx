import clsx from "clsx";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-[0_25px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}
