"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapLoginError } from "@/utils/auth-errors";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Welcome Back</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Sign in to your account</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">Access your dashboard, reminders, and financial insights securely.</p>

      <form
        className="mt-7 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setLoading(true);
          setError(undefined);

          try {
            if (!email.trim()) {
              setError("Email is required.");
              return;
            }
            if (!password) {
              setError("Password is required.");
              return;
            }

            const supabase = createSupabaseBrowserClient();
            const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

            if (signInError) {
              setError(mapLoginError(signInError.message));
              return;
            }

            router.push("/dashboard");
            router.refresh();
          } catch {
            setError("Unable to sign in. Check Supabase credentials in your environment.");
          } finally {
            setLoading(false);
          }
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-slate-700">Email</span>
          <span className="relative block">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm"
              style={{ paddingLeft: "44px", paddingRight: "16px" }}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-slate-700">Password</span>
          <span className="relative block">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPassword ? "text" : "password"}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm"
              style={{ paddingLeft: "44px", paddingRight: "44px" }}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 z-20 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </label>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <button disabled={loading} className="primary w-full justify-center py-2.5 text-sm disabled:opacity-60 inline-flex items-center gap-2">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Signing in..." : "Login to Dashboard"}
        </button>
      </form>

      <p className="mt-5 text-sm text-slate-600">
        New user?{" "}
        <Link href="/signup" className="font-semibold text-teal-700 underline-offset-4 hover:underline">
          Create account
        </Link>
      </p>
    </div>
  );
}
