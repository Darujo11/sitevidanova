import { useEffect, useState } from "react";
import {
  Baby,
  BookOpen,
  Church,
  Cross,
  HandHeart,
  Handshake,
  Heart,
  Mic,
  Music,
  Sparkles,
  Sprout,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export interface MinistryVideo {
  url: string;
  label: string;
}

export interface Ministry {
  id: string;
  title: string;
  description: string;
  icon: string;
  cover_url: string | null;
  videos: MinistryVideo[];
  sort_order: number;
  published: boolean;
}

// Ícones que o admin pode escolher para cada ministério.
export const MINISTRY_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  baby: { label: "Criança", icon: Baby },
  users: { label: "Grupo", icon: Users },
  user: { label: "Pessoa", icon: User },
  music: { label: "Música", icon: Music },
  mic: { label: "Microfone", icon: Mic },
  heart: { label: "Coração", icon: Heart },
  "hand-heart": { label: "Cuidado", icon: HandHeart },
  handshake: { label: "Acolhimento", icon: Handshake },
  "book-open": { label: "Bíblia", icon: BookOpen },
  church: { label: "Igreja", icon: Church },
  cross: { label: "Cruz", icon: Cross },
  sprout: { label: "Crescimento", icon: Sprout },
  sparkles: { label: "Brilho", icon: Sparkles },
};

export const ministryIcon = (key: string): LucideIcon => MINISTRY_ICONS[key]?.icon ?? Heart;

// Cores dos ícones, alternadas pela posição do card.
export const MINISTRY_COLORS = [
  "bg-soft-blue/10 text-soft-blue",
  "bg-primary/10 text-primary",
  "bg-golden-light/30 text-primary",
  "bg-destructive/10 text-destructive",
  "bg-muted text-muted-foreground",
  "bg-accent text-accent-foreground",
];

type MinistryRow = Partial<Omit<Ministry, "videos">> & { id: string; videos?: unknown };

const isVideo = (v: unknown): v is MinistryVideo =>
  !!v && typeof (v as MinistryVideo).url === "string" && (v as MinistryVideo).url !== "";

export const normalizeMinistry = (row: MinistryRow): Ministry => ({
  id: row.id,
  title: row.title ?? "",
  description: row.description ?? "",
  icon: row.icon ?? "heart",
  cover_url: row.cover_url ?? null,
  videos: Array.isArray(row.videos)
    ? row.videos.filter(isVideo).map((v) => ({ url: v.url, label: typeof v.label === "string" ? v.label : "" }))
    : [],
  sort_order: row.sort_order ?? 0,
  published: row.published ?? true,
});

/** Ministérios publicados, na ordem definida no painel. `null` enquanto carrega. */
export function usePublishedMinistries(): Ministry[] | null {
  const [items, setItems] = useState<Ministry[] | null>(null);

  useEffect(() => {
    let active = true;
    supabase
      .from("ministries")
      .select("*")
      .eq("published", true)
      .order("sort_order")
      .order("created_at")
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Erro ao carregar ministérios:", error.message);
          setItems([]);
          return;
        }
        setItems((data ?? []).map(normalizeMinistry));
      });
    return () => {
      active = false;
    };
  }, []);

  return items;
}
