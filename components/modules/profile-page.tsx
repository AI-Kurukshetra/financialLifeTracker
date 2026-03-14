"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useAuthUser } from "@/hooks/use-auth-user";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const MOBILE_RE = /^[+]?[0-9\s-]{8,15}$/;

function normalizeMobile(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

interface ProfileFormState {
  full_name: string;
  email: string;
  mobile_number: string;
  avatar_url: string;
}

const EMPTY_PROFILE: ProfileFormState = {
  full_name: "",
  email: "",
  mobile_number: "",
  avatar_url: "",
};

function isMissingColumnError(message: string) {
  const lower = message.toLowerCase();
  return lower.includes("column") && lower.includes("does not exist");
}

function isRlsError(message: string) {
  const lower = message.toLowerCase();
  return lower.includes("row-level security") || lower.includes("violates row-level security policy");
}

export function ProfilePage() {
  const { user, loading } = useAuthUser();
  const [profile, setProfile] = useState<ProfileFormState>(EMPTY_PROFILE);
  const [supportsExtendedColumns, setSupportsExtendedColumns] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string>();
  const [profileSuccess, setProfileSuccess] = useState<string>();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string>();
  const [passwordSuccess, setPasswordSuccess] = useState<string>();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setLoadingProfile(false);
      return;
    }

    let cancelled = false;

    const loadProfile = async () => {
      setLoadingProfile(true);
      setProfileError(undefined);
      setProfile((prev) => ({
        ...prev,
        email: user.email ?? "",
        full_name: prev.full_name || String(user.user_metadata?.full_name ?? ""),
        mobile_number: prev.mobile_number || String(user.user_metadata?.mobile_number ?? ""),
        avatar_url: prev.avatar_url || String(user.user_metadata?.avatar_url ?? ""),
      }));

      try {
        const supabase = createSupabaseBrowserClient();
        const profileQuery = supabase
          .from("profiles")
          .select("id, full_name, email, mobile_number, avatar_url")
          .eq("id", user.id)
          .maybeSingle();
        let { data, error } = await profileQuery;

        if (error && isMissingColumnError(error.message)) {
          setSupportsExtendedColumns(false);
          const fallback = await supabase.from("profiles").select("id, full_name").eq("id", user.id).maybeSingle();
          data = fallback.data ? { ...fallback.data, email: null, mobile_number: null, avatar_url: null } : null;
          error = fallback.error;
        }

        if (error) {
          setProfileError(error.message);
          return;
        }

        const derivedFullName = String(user.user_metadata?.full_name ?? "");
        const derivedMobile = String(user.user_metadata?.mobile_number ?? "");
        const derivedAvatar = String(user.user_metadata?.avatar_url ?? "");

        const nextProfile: ProfileFormState = {
          full_name: data?.full_name ?? derivedFullName,
          email: user.email ?? data?.email ?? "",
          mobile_number: data?.mobile_number ?? derivedMobile,
          avatar_url: data?.avatar_url ?? derivedAvatar,
        };

        if (!cancelled) {
          setProfile(nextProfile);
        }

        // If the row is missing, keep the form populated from auth session/metadata.
        // Row creation will be attempted during save if required.
      } catch {
        if (!cancelled) {
          setProfileError("Unable to load profile right now.");
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [loading, user]);

  const canSaveProfile = useMemo(() => !savingProfile && !loadingProfile && Boolean(user), [savingProfile, loadingProfile, user]);

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !canSaveProfile) return;

    setProfileError(undefined);
    setProfileSuccess(undefined);

    const fullName = profile.full_name.trim();
    const mobile = normalizeMobile(profile.mobile_number);

    if (!fullName) {
      setProfileError("Full name is required.");
      return;
    }
    if (!mobile) {
      setProfileError("Mobile number is required.");
      return;
    }
    if (!MOBILE_RE.test(mobile)) {
      setProfileError("Please enter a valid mobile number.");
      return;
    }

    setSavingProfile(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const basePayload = {
        id: user.id,
        full_name: fullName,
        updated_at: new Date().toISOString(),
      };
      const extendedPayload = {
        ...basePayload,
        email: user.email || profile.email || null,
        mobile_number: mobile,
        avatar_url: profile.avatar_url.trim() || null,
      };

      let saveError: { message: string } | null = null;
      let rowsUpdated = 0;
      if (supportsExtendedColumns) {
        const { data: updatedRows, error } = await supabase.from("profiles").update(extendedPayload).eq("id", user.id).select("id");
        rowsUpdated = updatedRows?.length ?? 0;
        saveError = error;
        if (error && isMissingColumnError(error.message)) {
          setSupportsExtendedColumns(false);
          const { data: fallbackRows, error: fallbackError } = await supabase.from("profiles").update(basePayload).eq("id", user.id).select("id");
          rowsUpdated = fallbackRows?.length ?? 0;
          saveError = fallbackError;
        }
      } else {
        const { data: updatedRows, error } = await supabase.from("profiles").update(basePayload).eq("id", user.id).select("id");
        rowsUpdated = updatedRows?.length ?? 0;
        saveError = error;
      }

      if (saveError) {
        setProfileError(saveError.message);
        return;
      }

      if (rowsUpdated === 0) {
        const baseInsert = {
          id: user.id,
          full_name: fullName,
          updated_at: new Date().toISOString(),
        };
        const extendedInsert = {
          ...baseInsert,
          email: user.email || profile.email || null,
          mobile_number: mobile,
          avatar_url: profile.avatar_url.trim() || null,
        };

        const { error: insertError } = supportsExtendedColumns
          ? await supabase.from("profiles").insert(extendedInsert)
          : await supabase.from("profiles").insert(baseInsert);

        if (insertError && supportsExtendedColumns && isMissingColumnError(insertError.message)) {
          setSupportsExtendedColumns(false);
          const { error: fallbackInsertError } = await supabase.from("profiles").insert(baseInsert);
          if (fallbackInsertError) {
            setProfileError(
              isRlsError(fallbackInsertError.message)
                ? "Profile insert is blocked by database RLS policy. Please run the latest profile migration SQL."
                : fallbackInsertError.message,
            );
            return;
          }
        } else if (insertError) {
          setProfileError(
            isRlsError(insertError.message)
              ? "Profile insert is blocked by database RLS policy. Please run the latest profile migration SQL."
              : insertError.message,
          );
          return;
        }
      }

      const { error: authUpdateError } = await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          mobile_number: mobile,
          avatar_url: profile.avatar_url.trim() || null,
        },
      });

      if (authUpdateError) {
        setProfileError(authUpdateError.message);
        return;
      }

      setProfile((prev) => ({ ...prev, full_name: fullName, mobile_number: mobile }));
      setProfileSuccess("Profile updated successfully.");
    } catch {
      setProfileError("Could not update profile right now.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordUpdate = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || savingPassword) return;

    setPasswordError(undefined);
    setPasswordSuccess(undefined);

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Confirm password does not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordError(error.message);
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Password updated successfully.");
    } catch {
      setPasswordError("Could not update password right now.");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading || loadingProfile) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading profile...
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Profile Settings</h2>
        <p className="mt-1 text-sm text-slate-600">Manage your personal details used across Financial Life Tracker.</p>

        <form className="mt-5 space-y-3" onSubmit={handleSaveProfile}>
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <input
              className="mt-1 w-full"
              value={profile.full_name}
              onChange={(event) => setProfile((prev) => ({ ...prev, full_name: event.target.value }))}
              placeholder="Full name"
              required
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              className="mt-1 w-full cursor-not-allowed border-slate-200 bg-slate-100 text-slate-700 opacity-100 disabled:text-slate-700"
              value={profile.email}
              disabled
              readOnly
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Mobile number
            <input
              className="mt-1 w-full"
              value={profile.mobile_number}
              onChange={(event) => setProfile((prev) => ({ ...prev, mobile_number: event.target.value }))}
              placeholder="Mobile number"
              required
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Avatar URL (optional)
            <input
              className="mt-1 w-full"
              value={profile.avatar_url}
              onChange={(event) => setProfile((prev) => ({ ...prev, avatar_url: event.target.value }))}
              placeholder="https://..."
            />
          </label>

          {profileError && <p className="text-xs text-rose-600">{profileError}</p>}
          {profileSuccess && <p className="text-xs text-emerald-700">{profileSuccess}</p>}

          <button disabled={!canSaveProfile} className="primary inline-flex items-center gap-2 text-sm disabled:opacity-60">
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            {savingProfile ? "Saving..." : "Save changes"}
          </button>
        </form>
      </Card>

      <div className="space-y-4">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Change Password</h2>
          <p className="mt-1 text-sm text-slate-600">Optional. Update your account password securely.</p>

          <form className="mt-5 space-y-3" onSubmit={handlePasswordUpdate}>
            <label className="block text-sm font-medium text-slate-700">
              New password
              <input
                type="password"
                className="mt-1 w-full"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={6}
                placeholder="New password"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Confirm new password
              <input
                type="password"
                className="mt-1 w-full"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={6}
                placeholder="Confirm new password"
              />
            </label>

            {passwordError && <p className="text-xs text-rose-600">{passwordError}</p>}
            {passwordSuccess && <p className="text-xs text-emerald-700">{passwordSuccess}</p>}

            <button disabled={savingPassword} className="btn btn-secondary text-sm disabled:opacity-60">
              {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingPassword ? "Updating..." : "Update password"}
            </button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Account Scope</h2>
          <p className="mt-3 text-sm text-slate-600">
            All records in this app are linked to your authenticated <span className="font-semibold text-slate-800">user_id</span> and isolated via Supabase RLS.
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs text-emerald-700">
            <ShieldCheck className="h-4 w-4" /> User-scoped access is active.
          </p>
          <p className="mt-2 text-xs text-slate-500 break-all">User ID: {user?.id ?? "Not available"}</p>
        </Card>
      </div>
    </div>
  );
}
