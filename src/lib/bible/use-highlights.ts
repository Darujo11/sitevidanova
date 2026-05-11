import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { BibleVersion } from "./use-version";

export type HighlightColor = "gold" | "blue" | "green" | "rose";

export interface BibleHighlight {
  id: string;
  user_id: string;
  version: BibleVersion;
  abbrev: string;
  book_name: string;
  chapter: number;
  verse_number: number;
  start_offset: number;
  end_offset: number;
  selected_text: string;
  color: HighlightColor;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewHighlight {
  version: BibleVersion;
  abbrev: string;
  book_name: string;
  chapter: number;
  verse_number: number;
  start_offset: number;
  end_offset: number;
  selected_text: string;
  color: HighlightColor;
  note?: string | null;
}

let cache: BibleHighlight[] | null = null;
let inflight: Promise<BibleHighlight[]> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function loadFromDb(userId: string): Promise<BibleHighlight[]> {
  const { data, error } = await supabase
    .from("bible_highlights" as any)
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as BibleHighlight[];
}

export function useHighlights() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [highlights, setHighlights] = useState<BibleHighlight[]>(cache ?? []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    const sub = () => setHighlights(cache ?? []);
    listeners.add(sub);
    return () => { listeners.delete(sub); };
  }, []);

  useEffect(() => {
    if (!user) { cache = []; setHighlights([]); setLoading(false); return; }
    if (cache && cache[0]?.user_id === user.id) { setHighlights(cache); setLoading(false); return; }
    if (!inflight) {
      inflight = loadFromDb(user.id)
        .then((list) => { cache = list; emit(); return list; })
        .finally(() => { inflight = null; });
    }
    inflight
      .then((list) => setHighlights(list))
      .catch((e) => console.warn("[highlights] load:", e?.message ?? e))
      .finally(() => setLoading(false));
  }, [user]);

  const requireAuth = (): boolean => {
    if (!user) { toast("Faça login para destacar versículos"); navigate("/auth"); return false; }
    return true;
  };

  const getForVerse = useCallback(
    (version: BibleVersion, abbrev: string, chapter: number, verse: number) =>
      highlights.filter((h) => h.version === version && h.abbrev === abbrev && h.chapter === chapter && h.verse_number === verse),
    [highlights]);

  const create = useCallback(async (payload: NewHighlight): Promise<BibleHighlight | null> => {
    if (!requireAuth() || !user) return null;
    const tempId = `tmp-${Date.now()}`;
    const optimistic: BibleHighlight = {
      id: tempId, user_id: user.id, ...payload, note: payload.note ?? null,
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    const prev = cache ?? [];
    cache = [...prev, optimistic];
    setHighlights(cache);
    emit();
    const { data, error } = await supabase
      .from("bible_highlights" as any)
      .insert({ user_id: user.id, ...payload, note: payload.note ?? null } as any)
      .select("*").single();
    if (error) { cache = prev; setHighlights(cache); emit(); toast.error(error.message ?? "Erro ao destacar"); return null; }
    const real = data as unknown as BibleHighlight;
    cache = [...prev, real];
    setHighlights(cache);
    emit();
    return real;
  }, [user, navigate]);

  const update = useCallback(async (id: string, partial: Partial<Pick<BibleHighlight, "color" | "note">>) => {
    const prev = cache ?? [];
    cache = prev.map((h) => (h.id === id ? { ...h, ...partial } : h));
    setHighlights(cache);
    emit();
    const { error } = await supabase.from("bible_highlights" as any).update(partial as any).eq("id", id);
    if (error) { cache = prev; setHighlights(cache); emit(); toast.error("Não foi possível atualizar"); }
  }, []);

  const remove = useCallback(async (id: string) => {
    const prev = cache ?? [];
    cache = prev.filter((h) => h.id !== id);
    setHighlights(cache);
    emit();
    const { error } = await supabase.from("bible_highlights" as any).delete().eq("id", id);
    if (error) { cache = prev; setHighlights(cache); emit(); toast.error("Não foi possível remover"); }
  }, []);

  return { highlights, loading, getForVerse, create, update, remove };
}

export const HIGHLIGHT_BG: Record<HighlightColor, string> = {
  gold: "bg-amber-200/60 hover:bg-amber-200/80",
  blue: "bg-sky-200/60 hover:bg-sky-200/80",
  green: "bg-emerald-200/60 hover:bg-emerald-200/80",
  rose: "bg-rose-200/60 hover:bg-rose-200/80",
};

export const HIGHLIGHT_DOT: Record<HighlightColor, string> = {
  gold: "bg-amber-400",
  blue: "bg-sky-400",
  green: "bg-emerald-400",
  rose: "bg-rose-400",
};

export const HIGHLIGHT_LABEL: Record<HighlightColor, string> = {
  gold: "Dourado",
  blue: "Azul",
  green: "Verde",
  rose: "Rosa",
};
