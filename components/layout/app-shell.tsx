"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AssistantChat } from "@/components/assistant/assistant-chat";
import { TopNav } from "@/components/layout/top-nav";
import { RouteProgress } from "@/components/layout/route-progress";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <RouteProgress />
      <TopNav />
      <main key={pathname} className="mx-auto max-w-7xl px-4 py-6 animate-fade-in">
        {children}
      </main>
      <AssistantChat />
    </div>
  );
}
