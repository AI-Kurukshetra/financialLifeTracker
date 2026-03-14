import type { ReactNode } from "react";
import { BarChart3, ShieldCheck, Wallet2 } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-[0_40px_100px_-55px_rgba(15,23,42,0.45)] backdrop-blur-sm lg:grid-cols-[1.05fr_1fr]">
        <section className="hidden bg-gradient-to-br from-[#0d3b7f] via-[#0f4f9c] to-[#0ea5b6] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100/90">Financial Life Tracker</p>
            <h1 className="mt-6 max-w-md text-4xl font-bold leading-tight">Your complete financial life, unified in one premium dashboard.</h1>
            <p className="mt-4 max-w-md text-sm text-cyan-50/90">
              Track investments, loans, insurance, reminders, and personal borrow/lend records with clarity.
            </p>
          </div>
          <div className="grid gap-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Wallet2 className="h-4 w-4" /> Unified Net Worth
              </p>
              <p className="mt-1 text-xs text-cyan-100/90">Get assets, liabilities, and obligations in a single snapshot.</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <BarChart3 className="h-4 w-4" /> Actionable Insights
              </p>
              <p className="mt-1 text-xs text-cyan-100/90">Understand financial health and upcoming due dates instantly.</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="h-4 w-4" /> Secure by Design
              </p>
              <p className="mt-1 text-xs text-cyan-100/90">User-scoped records protected with Supabase authentication and RLS.</p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center bg-gradient-to-b from-white to-slate-50/70 p-5 sm:p-8">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_25px_90px_-55px_rgba(15,23,42,0.5)] sm:p-8">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
