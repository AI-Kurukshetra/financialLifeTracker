"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { DEMO_USER_ID } from "@/mock/financial-demo-data";

interface UseTableDataParams<T extends { id: string; user_id: string }> {
  table: string;
  demoData: T[];
  userId: string;
}

export const useTableData = <T extends { id: string; user_id: string }>({
  table,
  demoData,
  userId,
}: UseTableDataParams<T>) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredDemoData = useMemo(() => demoData.filter((item) => item.user_id === userId), [demoData, userId]);

  const load = useCallback(async () => {
    if (!userId) {
      setData([]);
      setIsDemoMode(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data: rows, error } = await supabase.from(table).select("*").eq("user_id", userId).order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setData((rows as T[]) ?? []);
      setIsDemoMode(false);
    } catch {
      setData(filteredDemoData);
      setIsDemoMode(true);
      setError("Unable to load from Supabase. Showing demo/local data.");
    } finally {
      setLoading(false);
    }
  }, [filteredDemoData, table, userId]);

  useEffect(() => {
    load();
  }, [load]);

  const addRow = useCallback(
    async (payload: Omit<T, "id">) => {
      if (!userId) {
        throw new Error("No authenticated user found.");
      }

      try {
        const supabase = createSupabaseBrowserClient();
        const { data: created, error } = await supabase.from(table).insert(payload).select().single();

        if (error) throw error;

        setData((prev) => [created as T, ...prev]);
      } catch {
        if (userId === DEMO_USER_ID) {
          const row = { ...payload, id: crypto.randomUUID() } as T;
          setData((prev) => [row, ...prev]);
          setIsDemoMode(true);
          return;
        }

        throw new Error("Failed to save record to Supabase.");
      }
    },
    [table, userId],
  );

  const updateRow = useCallback(
    async (id: string, payload: Partial<T>) => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: updated, error } = await supabase.from(table).update(payload).eq("id", id).eq("user_id", userId).select().single();

        if (error) throw error;

        setData((prev) => prev.map((item) => (item.id === id ? (updated as T) : item)));
      } catch {
        if (userId === DEMO_USER_ID) {
          setData((prev) => prev.map((item) => (item.id === id ? { ...item, ...payload } : item)));
          setIsDemoMode(true);
          return;
        }

        throw new Error("Failed to update record in Supabase.");
      }
    },
    [table, userId],
  );

  const removeRow = useCallback(
    async (id: string) => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { error } = await supabase.from(table).delete().eq("id", id).eq("user_id", userId);

        if (error) throw error;
      } catch {
        if (userId !== DEMO_USER_ID) {
          throw new Error("Failed to delete record from Supabase.");
        }
      } finally {
        setData((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [table, userId],
  );

  return {
    data,
    loading,
    isDemoMode,
    error,
    addRow,
    updateRow,
    removeRow,
    reload: load,
  };
};
