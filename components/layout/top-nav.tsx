"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronDown, CircleUserRound, LogOut, UserRound } from "lucide-react";
import { APP_ROUTES } from "@/lib/constants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/hooks/use-auth-user";

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthUser();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.username ||
    (user?.email ? user.email.split("@")[0] : "User");
  const initials = displayName
    .split(" ")
    .map((p: string) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-600/60 bg-gradient-to-r from-[#1e2d43] via-[#243651] to-[#2a4060] text-slate-100 shadow-[0_10px_30px_-20px_rgba(2,6,23,0.9)]">
      <div className="mx-auto flex h-[var(--app-header-height)] max-w-7xl items-center gap-4 px-4">
        <Link href="/dashboard" className="text-lg font-extrabold tracking-tight text-slate-100 whitespace-nowrap">
          Financial Life Tracker
        </Link>

        <nav className="flex-1 min-w-0 flex items-center justify-center gap-1 overflow-x-auto rounded-full bg-slate-900/20 p-1 shadow-inner ring-1 ring-slate-200/20">
          {APP_ROUTES.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={clsx(
                "whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition",
                pathname === route.href
                  ? "bg-sky-100 !text-[#0b2545] shadow-sm ring-1 ring-white/70 !font-bold"
                  : "text-slate-200 hover:bg-white/10 hover:text-slate-50",
              )}
            >
              {route.label}
            </Link>
          ))}
        </nav>

        <div className="relative flex shrink-0 justify-end" ref={menuRef}>
          <button
            onClick={() => setOpen((p) => !p)}
            className="flex items-center gap-1 rounded-full border border-slate-300/35 bg-white/10 px-2.5 py-2 text-sm font-semibold text-slate-100 shadow-sm transition hover:-translate-y-[1px] hover:bg-white/15 hover:shadow focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 text-xs font-bold text-white">
              {user ? initials : <CircleUserRound className="h-4 w-4" />}
            </span>
            <ChevronDown className="h-4 w-4 text-slate-200/90" />
          </button>

          {open && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xl ring-1 ring-slate-900/10"
            >
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 text-xs font-bold text-white">
                  {user ? initials : <CircleUserRound className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email ?? "-"}</p>
                </div>
              </div>

              <div className="my-2 h-px bg-slate-100" />

              <button
                role="menuitem"
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                onClick={() => {
                  setOpen(false);
                  router.push("/profile");
                }}
              >
                <UserRound className="h-4 w-4 text-teal-600" />
                Profile
              </button>
              <button
                role="menuitem"
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
