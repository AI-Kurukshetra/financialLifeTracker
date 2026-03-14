"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";
import { mapSignupError } from "@/utils/auth-errors";

const MOBILE_RE = /^[+]?[0-9\s-]{8,15}$/;

function normalizeMobile(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [loading, setLoading] = useState(false);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
      <p className="mt-1 text-sm text-slate-600">Start tracking your complete financial life in one place.</p>

      <form
        className="mt-6 space-y-3"
        onSubmit={async (event) => {
          event.preventDefault();
          setLoading(true);
          setError(undefined);
          setMessage(undefined);

          try {
            const name = fullName.trim();
            const mobile = normalizeMobile(mobileNumber);

            if (!name) {
              setError("Full name is required.");
              return;
            }
            if (!mobile) {
              setError("Mobile number is required.");
              return;
            }
            if (!MOBILE_RE.test(mobile)) {
              setError("Please enter a valid mobile number.");
              return;
            }
            if (password.length < 6) {
              setError("Password must be at least 6 characters.");
              return;
            }
            if (password !== confirmPassword) {
              setError("Confirm password does not match.");
              return;
            }

            const supabase = createSupabaseBrowserClient();
            const { data, error: signUpError } = await supabase.auth.signUp({
              email: email.trim(),
              password,
              options: {
                data: {
                  full_name: name,
                  mobile_number: mobile,
                  username: name.toLowerCase().replace(/\s+/g, "_"),
                },
              },
            });

            if (signUpError) {
              setError(mapSignupError(signUpError.message));
              return;
            }

            const alreadyExists = Boolean(data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);
            if (alreadyExists) {
              setError("An account with this email already exists.");
              return;
            }

            if (!data?.user) {
              setError("Sign up could not be completed. Please try again.");
              return;
            }

            setMessage("Account created. If email confirmation is enabled, verify your email before logging in.");
            router.push("/login");
            router.refresh();
          } catch {
            setError("Unable to sign up. Check Supabase credentials in your environment.");
          } finally {
            setLoading(false);
          }
        }}
      >
        <input
          className="w-full rounded-lg border border-slate-200 px-3 py-2"
          placeholder="Full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <input
          className="w-full rounded-lg border border-slate-200 px-3 py-2"
          placeholder="Mobile number"
          value={mobileNumber}
          onChange={(e) => setMobileNumber(e.target.value)}
          required
        />
        <input type="email" className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        <input
          type="password"
          className="w-full rounded-lg border border-slate-200 px-3 py-2"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
        />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        {message && <p className="text-xs text-emerald-700">{message}</p>}
        <button disabled={loading} className="primary w-full disabled:opacity-60 inline-flex items-center justify-center gap-2">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Creating..." : "Sign up"}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already have an account? <Link href="/login" className="font-semibold text-teal-700">Login</Link>
      </p>
    </div>
  );
}
