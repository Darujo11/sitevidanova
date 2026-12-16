import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  EyeOff,
  GalleryHorizontal,
  Image as ImageIcon,
  LayoutGrid,
  Loader2,
  PanelLeft,
  PanelRight,
  Pencil,
  Plus,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import CustomSection from "@/components/CustomSection";
import { cn } from "@/lib/utils";
import {
  BACKGROUNDS,
  LAYOUTS,
  PLACEMENTS,
  isSafeLink,
  normalizeSection,
  type CustomSection as Section,
  type SectionBackground,
  type SectionLayout,
  type SectionPlacement,
} from "@/lib/customSections";

type Draft = Omit<Section, "id"> & { id?: string };

const LAYOUT_ICONS: Record<SectionLayout, LucideIcon> = {
  "image-left": PanelLeft,
  "image-right": PanelRight,
  gallery: LayoutGrid,
  carousel: GalleryHorizontal,
  banner: ImageIcon,
  text: AlignLeft,
};

const placementOrder = Object.keys(PLACEMENTS) as SectionPlacement[];

const emptyDraft = (): Draft => ({
  title: "",
  subtitle: "",
  body: "",
  layout: "image-left",
  background: "light",
  images: [],
  button_label: null,
  button_url: null,
  placement: "gallery",
  menu_label: null,
  sort_order: 0,
  published: true,
});

const AdminSecoes = () => {
  const [items, setItems] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft());

  const load = async () => {
    const { data, error } = await supabase.from("custom_sections").select("*").order("sort_order").order("created_at");
    if (error) toast.error("Erro ao carregar: " + error.message);
    setItems((data ?? []).map(normalizeSection));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const maxImages = LAYOUTS[draft.layout].maxImages;

  const openNew = () => {
    setDraft(emptyDraft());
    setOpen(true);
  };

  const openEdit = (s: Section) => {
    setDraft({ ...s, images: s.images.map((i) => ({ ...i })) });
    setOpen(true);
  };

  const save = async () => {
    const title = draft.title.trim();
    if (!title && !draft.subtitle.trim()) return toast.error("Dê pelo menos um título ou subtítulo à seção");
    const buttonUrl = draft.button_url?.trim() || null;
    const buttonLabel = draft.button_label?.trim() || null;
    if (buttonUrl && !isSafeLink(buttonUrl)) {
      return toast.error("Link do botão inválido. Use https://..., /pagina, #secao, mailto: ou tel:");
    }
    if (buttonLabel && !buttonUrl) return toast.error("Informe o link do botão");

    // Formatos de 1 foto guardam só a primeira; "só texto" não guarda fotos.
    const images = draft.images.filter((i) => i.url).slice(0, maxImages ?? undefined);

    setSaving(true);
    let sortOrder = draft.sort_order;
    const movedPlacement = draft.id && items.find((i) => i.id === draft.id)?.placement !== draft.placement;
    if (!draft.id || movedPlacement) {
      const same = items.filter((i) => i.placement === draft.placement && i.id !== draft.id);
      sortOrder = same.length ? Math.max(...same.map((i) => i.sort_order)) + 1 : 1;
    }
    const payload = {
      title,
      subtitle: draft.subtitle.trim(),
      body: draft.body.trim(),
      layout: draft.layout,
      background: draft.background,
      images: images.map((i) => ({ url: i.url, caption: i.caption.trim() })),
      button_label: buttonUrl ? buttonLabel : null,
      button_url: buttonLabel ? buttonUrl : null,
      placement: draft.placement,
      menu_label: draft.menu_label?.trim() || null,
      sort_order: sortOrder,
      published: draft.published,
    };
    const { error } = draft.id
      ? await supabase.from("custom_sections").update(payload).eq("id", draft.id)
      : await supabase.from("custom_sections").insert(payload);
    setSaving(false);
    if (error) return toast.error("Erro ao salvar: " + error.message);
    toast.success("Seção salva");
    setOpen(false);
    load();
  };

  const remove = async (s: Section) => {
    if (!confirm(`Excluir a seção "${s.title || s.subtitle}"? Essa ação não pode ser desfeita.`)) return;
    const { error } = await supabase.from("custom_sections").delete().eq("id", s.id);
    if (error) return toast.error("Erro ao excluir: " + error.message);
    toast.success("Seção excluída");
    load();
  };

  // Reordena dentro da mesma posição da página.
  const move = async (s: Section, dir: -1 | 1) => {
    const group = items.filter((i) => i.placement === s.placement);
    const idx = group.findIndex((i) => i.id === s.id);
    const other = group[idx + dir];
    if (!other) return;
    const results = await Promise.all([
      supabase.from("custom_sections").update({ sort_order: other.sort_order }).eq("id", s.id),
      supabase.from("custom_sections").update({ sort_order: s.sort_order }).eq("id", other.id),
    ]);
    const failed = results.find((r) => r.error);
    if (failed?.error) toast.error("Erro ao reordenar: " + failed.error.message);
    // Se as duas tinham a mesma ordem, renumera o grupo inteiro.
    if (!failed && other.sort_order === s.sort_order) {
      const reordered = [...group];
      [reordered[idx], reordered[idx + dir]] = [reordered[idx + dir], reordered[idx]];
      await Promise.all(
        reordered.map((i, n) => supabase.from("custom_sections").update({ sort_order: n + 1 }).eq("id", i.id)),
      );
    }
    load();
  };

  const setImage = (i: number, patch: Partial<{ url: string; caption: string }>) =>
    setDraft((d) => ({ ...d, images: d.images.map((img, j) => (j === i ? { ...img, ...patch } : img)) }));

  const moveImage = (i: number, dir: -1 | 1) =>
    setDraft((d) => {
      const list = [...d.images];
      const j = i + dir;
      if (j < 0 || j >= list.length) return d;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...d, images: list };
    });

  const canAddImage = maxImages === undefined || draft.images.length < maxImages;
  const previewSection: Section = { ...draft, id: draft.id ?? "preview-0000" };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Seções da página</h1>
          <p className="text-muted-foreground">
            Crie dobras novas na página inicial: escolha o formato, as fotos e onde ela aparece.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4 mr-2" /> Nova seção
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
        </div>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          Nenhuma seção criada ainda. Clique em <strong>Nova seção</strong> para começar.
        </Card>
      ) : (
        <div className="space-y-6">
          {placementOrder
            .filter((p) => items.some((i) => i.placement === p))
            .map((p) => {
              const group = items.filter((i) => i.placement === p);
              return (
                <div key={p}>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    {PLACEMENTS[p]}
                  </h2>
                  <div className="space-y-2">
                    {group.map((s, idx) => {
                      const LayoutIcon = LAYOUT_ICONS[s.layout];
                      return (
                        <Card key={s.id} className="p-3 flex items-center gap-4">
                          <div className="flex flex-col">
                            <Button variant="ghost" size="icon" className="h-7 w-7" disabled={idx === 0} onClick={() => move(s, -1)} aria-label="Subir">
                              <ArrowUp className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" disabled={idx === group.length - 1} onClick={() => move(s, 1)} aria-label="Descer">
                              <ArrowDown className="w-4 h-4" />
                            </Button>
                          </div>
                          {s.images[0] ? (
                            <img src={s.images[0].url} alt="" className="w-24 h-16 rounded-md object-cover border shrink-0" />
                          ) : (
                            <div className="w-24 h-16 rounded-md border bg-muted flex items-center justify-center shrink-0">
                              <LayoutIcon className="w-6 h-6 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium truncate">{s.title || s.subtitle}</p>
                              {!s.published && (
                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground border rounded px-1.5 py-0.5">
                                  <EyeOff className="w-3 h-3" /> Oculta
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {LAYOUTS[s.layout].label} · fundo {BACKGROUNDS[s.background].toLowerCase()}
                              {s.images.length > 0 && ` · ${s.images.length} foto${s.images.length > 1 ? "s" : ""}`}
                              {s.menu_label && ` · no menu como "${s.menu_label}"`}
                            </p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button variant="outline" size="icon" onClick={() => openEdit(s)} aria-label="Editar">
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => remove(s)} aria-label="Excluir">
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft.id ? "Editar seção" : "Nova seção"}</DialogTitle>
          </DialogHeader>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-6">
            {/* Formulário */}
            <div className="space-y-5">
              <div>
                <Label>Formato</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
                  {(Object.keys(LAYOUTS) as SectionLayout[]).map((key) => {
                    const Icon = LAYOUT_ICONS[key];
                    const selected = draft.layout === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDraft({ ...draft, layout: key })}
                        className={cn(
                          "rounded-lg border p-3 text-left transition-colors",
                          selected ? "border-primary bg-primary/10" : "hover:bg-muted",
                        )}
                        aria-pressed={selected}
                      >
                        <Icon className={cn("w-5 h-5 mb-1", selected ? "text-primary" : "text-muted-foreground")} />
                        <p className="text-sm font-medium leading-tight">{LAYOUTS[key].label}</p>
                        <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">{LAYOUTS[key].hint}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label htmlFor="s-subtitle">Subtítulo (texto pequeno acima do título)</Label>
                <Input
                  id="s-subtitle"
                  maxLength={400}
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  placeholder="Ex.: Eventos"
                />
              </div>
              <div>
                <Label htmlFor="s-title">Título</Label>
                <Input
                  id="s-title"
                  maxLength={160}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Ex.: Retiro de Jovens 2027"
                />
              </div>
              <div>
                <Label htmlFor="s-body">Texto (opcional)</Label>
                <Textarea
                  id="s-body"
                  rows={4}
                  maxLength={5000}
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                />
              </div>

              {maxImages !== 0 && (
                <div className="space-y-3">
                  <div>
                    <Label>{maxImages === 1 ? "Foto" : "Fotos"}</Label>
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG ou WebP até 10 MB.
                      {maxImages === 1 && " Este formato usa uma foto."}
                      {draft.layout === "banner" && " Prefira uma foto horizontal: o texto fica por cima dela."}
                    </p>
                  </div>
                  {draft.images.map((img, i) => (
                    <div key={i} className="rounded-lg border p-3 space-y-2">
                      <div className="flex items-start gap-3">
                        {img.url ? (
                          <img src={img.url} alt="" className="w-20 h-14 rounded object-cover border shrink-0" />
                        ) : (
                          <div className="w-20 h-14 rounded border bg-muted shrink-0" />
                        )}
                        <div className="flex-1 space-y-2">
                          <Input
                            value={img.caption}
                            placeholder="Legenda (opcional)"
                            onChange={(e) => setImage(i, { caption: e.target.value })}
                          />
                          <ImageUpload
                            bucket="site"
                            value={null}
                            label={img.url ? "Trocar foto" : "Enviar foto"}
                            onChange={(url) => setImage(i, { url })}
                          />
                        </div>
                        <div className="flex flex-col">
                          {(maxImages === undefined || maxImages > 1) && (
                            <>
                              <Button type="button" variant="ghost" size="icon" className="h-7 w-7" disabled={i === 0} onClick={() => moveImage(i, -1)} aria-label="Subir foto">
                                <ArrowUp className="w-4 h-4" />
                              </Button>
                              <Button type="button" variant="ghost" size="icon" className="h-7 w-7" disabled={i === draft.images.length - 1} onClick={() => moveImage(i, 1)} aria-label="Descer foto">
                                <ArrowDown className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            aria-label="Remover foto"
                            onClick={() => setDraft((d) => ({ ...d, images: d.images.filter((_, j) => j !== i) }))}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {maxImages !== undefined && draft.images.length > maxImages && (
                    <p className="text-xs text-amber-600">
                      Este formato mostra só {maxImages === 1 ? "a primeira foto" : `${maxImages} fotos`}; as outras não serão salvas.
                    </p>
                  )}
                  {canAddImage && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDraft((d) => ({ ...d, images: [...d.images, { url: "", caption: "" }] }))}
                    >
                      <Plus className="w-4 h-4 mr-1" /> Adicionar foto
                    </Button>
                  )}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="s-btn-label">Botão — texto (opcional)</Label>
                  <Input
                    id="s-btn-label"
                    maxLength={60}
                    value={draft.button_label ?? ""}
                    onChange={(e) => setDraft({ ...draft, button_label: e.target.value })}
                    placeholder="Ex.: Inscreva-se"
                  />
                </div>
                <div>
                  <Label htmlFor="s-btn-url">Botão — link</Label>
                  <Input
                    id="s-btn-url"
                    value={draft.button_url ?? ""}
                    onChange={(e) => setDraft({ ...draft, button_url: e.target.value })}
                    placeholder="https://... ou #contato"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Onde aparece</Label>
                  <Select value={draft.placement} onValueChange={(v) => setDraft({ ...draft, placement: v as SectionPlacement })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {placementOrder.map((p) => (
                        <SelectItem key={p} value={p}>
                          {PLACEMENTS[p]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Fundo</Label>
                  <Select
                    value={draft.background}
                    onValueChange={(v) => setDraft({ ...draft, background: v as SectionBackground })}
                    disabled={draft.layout === "banner"}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(BACKGROUNDS) as SectionBackground[]).map((b) => (
                        <SelectItem key={b} value={b}>
                          {BACKGROUNDS[b]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {draft.layout === "banner" && (
                    <p className="text-[11px] text-muted-foreground mt-1">No banner o fundo é a própria foto.</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="s-menu">Nome no menu do topo (opcional)</Label>
                <Input
                  id="s-menu"
                  maxLength={30}
                  value={draft.menu_label ?? ""}
                  onChange={(e) => setDraft({ ...draft, menu_label: e.target.value })}
                  placeholder="Deixe vazio para não aparecer no menu"
                />
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  id="s-published"
                  checked={draft.published}
                  onCheckedChange={(published) => setDraft({ ...draft, published })}
                />
                <Label htmlFor="s-published">{draft.published ? "Aparece no site" : "Oculta no site (rascunho)"}</Label>
              </div>
            </div>

            {/* Pré-visualização */}
            <Card className="overflow-hidden self-start lg:sticky lg:top-0">
              <div className="px-4 py-2 border-b bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                Pré-visualização
              </div>
              <div className="relative max-h-[70vh] overflow-y-auto bg-background">
                <div className="origin-top-left scale-[0.5] w-[200%] pointer-events-none">
                  <CustomSection section={previewSection} preview />
                </div>
              </div>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSecoes;
