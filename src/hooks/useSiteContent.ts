import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const cache: Record<string, any> = {};
const listeners: Record<string, Set<(d: any) => void>> = {};

export function useSiteContent<T = any>(section: string, fallback: T): T {
  const [data, setData] = useState<T>(cache[section] ?? fallback);

  useEffect(() => {
    if (!listeners[section]) listeners[section] = new Set();
    const cb = (d: any) => setData({ ...fallback, ...(d || {}) });
    listeners[section].add(cb);

    if (cache[section] === undefined) {
      supabase
        .from("site_content")
        .select("data")
        .eq("section", section)
        .maybeSingle()
        .then(({ data }) => {
          const d = (data as any)?.data || null;
          cache[section] = d;
          listeners[section]?.forEach((l) => l(d));
        });
    } else {
      cb(cache[section]);
    }

    return () => {
      listeners[section]?.delete(cb);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  return data;
}
