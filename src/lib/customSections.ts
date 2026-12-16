import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type SectionLayout = "image-left" | "image-right" | "gallery" | "carousel" | "banner" | "text";
export type SectionBackground = "light" | "soft" | "dark";
export type SectionPlacement =
  | "hero"
  | "about"
  | "schedule"
  | "ministries"
  | "gallery"
  | "prayer"
  | "location"
  | "contact";

export interface SectionImage {
  url: string;
  caption: string;
}

export interface CustomSection {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  layout: SectionLayout;
  background: SectionBackground;
  images: SectionImage[];
  button_label: string | null;
  button_url: string | null;
  placement: SectionPlacement;
  menu_label: string | null;
  sort_order: number;
  published: boolean;
}

export const LAYOUTS: Record<SectionLayout, { label: string; hint: string; maxImages?: number }> = {
  "image-left": { label: "Foto à esquerda", hint: "Uma foto ao lado do texto", maxImages: 1 },
  "image-right": { label: "Foto à direita", hint: "Texto ao lado de uma foto", maxImages: 1 },
  gallery: { label: "Grade de fotos", hint: "Título em cima e várias fotos em grade" },
  carousel: { label: "Carrossel", hint: "Fotos passando uma de cada vez" },
  banner: { label: "Banner", hint: "Foto de fundo com o texto por cima", maxImages: 1 },
  text: { label: "Só texto", hint: "Título, subtítulo e texto centralizados", maxImages: 0 },
};

export const BACKGROUNDS: Record<SectionBackground, string> = {
  light: "Claro",
  soft: "Suave",
  dark: "Escuro",
};

// Ordem igual à da página inicial (src/pages/Index.tsx).
export const PLACEMENTS: Record<SectionPlacement, string> = {
  hero: "Depois do topo (Hero)",
  about: "Depois de Sobre",
  schedule: "Depois de Cultos",
  ministries: "Depois de Ministérios",
  gallery: "Depois da Galeria",
  prayer: "Depois de Pedido de Oração",
  location: "Depois de Localização",
  contact: "No fim da página (depois de Contato)",
};

/** Mesma regra do banco: bloqueia `javascript:` e afins no link do botão. */
export const isSafeLink = (url: string) => /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url.trim());

export const sectionAnchor = (s: Pick<CustomSection, "id">) => `secao-${s.id.slice(0, 8)}`;

type Row = Partial<Omit<CustomSection, "images">> & { id: string; images?: unknown };

const isImage = (v: unknown): v is SectionImage =>
  !!v && typeof (v as SectionImage).url === "string" && (v as SectionImage).url !== "";

export const normalizeSection = (row: Row): CustomSection => ({
  id: row.id,
  title: row.title ?? "",
  subtitle: row.subtitle ?? "",
  body: row.body ?? "",
  layout: (row.layout ?? "image-left") as SectionLayout,
  background: (row.background ?? "light") as SectionBackground,
  images: Array.isArray(row.images)
    ? row.images.filter(isImage).map((v) => ({ url: v.url, caption: typeof v.caption === "string" ? v.caption : "" }))
    : [],
  button_label: row.button_label ?? null,
  button_url: row.button_url ?? null,
  placement: (row.placement ?? "gallery") as SectionPlacement,
  menu_label: row.menu_label ?? null,
  sort_order: row.sort_order ?? 0,
  published: row.published ?? true,
});

// Uma busca por carregamento de página, compartilhada entre a home e o menu.
let cache: Promise<CustomSection[]> | null = null;

const fetchPublished = () => {
  if (!cache) {
    cache = Promise.resolve(
      supabase
        .from("custom_sections")
        .select("*")
        .eq("published", true)
        .order("sort_order")
        .order("created_at"),
    ).then(({ data, error }) => {
      if (error) {
        console.error("Erro ao carregar seções:", error.message);
        cache = null;
        return [];
      }
      return (data ?? []).map(normalizeSection);
    });
  }
  return cache;
};

export function usePublishedSections(): CustomSection[] {
  const [items, setItems] = useState<CustomSection[]>([]);
  useEffect(() => {
    let active = true;
    fetchPublished().then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, []);
  return items;
}
