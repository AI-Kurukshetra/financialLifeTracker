"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function RouteProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // start
    setVisible(true);
    setProgress(12);

    const mid = window.setTimeout(() => setProgress(68), 80);
    const end = window.setTimeout(() => setProgress(100), 260);
    const hide = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 520);

    return () => {
      window.clearTimeout(mid);
      window.clearTimeout(end);
      window.clearTimeout(hide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-[60] h-0.5 w-full bg-transparent">
      <div
        className="h-full w-full origin-left transform bg-gradient-to-r from-teal-500 via-emerald-500 to-sky-400 shadow-[0_0_12px_rgba(16,185,129,0.35)] transition-[transform,opacity] duration-200 ease-out"
        style={{ transform: `scaleX(${progress / 100})`, opacity: progress >= 100 ? 0 : 1 }}
      />
    </div>
  );
}
