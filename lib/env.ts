const requiredVars = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"] as const;

export const isSupabaseConfigured = requiredVars.every((key) => Boolean(process.env[key]));
