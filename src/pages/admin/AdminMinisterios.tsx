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
import { ArrowDown, ArrowUp, EyeOff, Loader2, Pencil, Plus, Trash2, Video, X } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import { MINISTRY_ICONS, ministryIcon, normalizeMinistry, type Ministry } from "@/lib/ministries";

type Draft = Omit<Ministry, "id"> & { id?: string };

const emptyDraft = (sort_order: number): Draft => ({
  title: "",
  description: "",
  icon: "heart",
  cover_url: null,
  videos: [],
  sort_order,
  published: true,
});

const AdminMinisterios = () => {
  const [items, setItems] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft(0));

  const load = async () => {
    const { data, error } = await supabase
      .from("ministries")
      .select("*")
      .order("sort_order")
      .order("created_at");
    if (error) toast.error("Erro ao carregar: " + error.message);
    setItems((data ?? []).map(normalizeMinistry));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    const next = items.length ? Math.max(...items.map((m) => m.sort_order)) + 1 : 1;
    setDraft(emptyDraft(next));
    setOpen(true);
  };

  const openEdit = (m: Ministry) => {
    setDraft({ ...m, videos: m.videos.map((v) => ({ ...v })) });
    setOpen(true);
  };

  const save = async () => {
    if (!draft.title.trim()) return toast.error("Dê um nome ao ministério");
    setSaving(true);
    const payload = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      icon: draft.icon,
      cover_url: draft.cover_url || null,
      videos: draft.videos
        .filter((v) => v.url)
        .map((v) => ({ url: v.url, label: v.label.trim() })),
      sort_order: draft.sort_order,
      published: draft.published,
    };
    const { error } = draft.id
      ? await supabase.from("ministries").update(payload).eq("id", draft.id)
      : await supabase.from("ministries").insert(payload);
    setSaving(false);
    if (error) return toast.error("Erro ao salvar: " + error.message);
    toast.success("Ministério salvo");
    setOpen(false);
    load();
  };

  const remove = async (m: Ministry) => {
    if (!confirm(`Excluir o ministério "${m.title}"? Essa ação não pode ser desfeita.`)) return;
    const { error } = await supabase.from("ministries").delete().eq("id", m.id);
    if (error) return toast.error("Erro ao excluir: " + error.message);
    toast.success("Ministério excluído");
    load();
  };

  // Troca a posição com o vizinho e salva as duas ordens.
  const move = async (index: number, dir: -1 | 1) => {
    const other = index + dir;
    if (other < 0 || other >= items.length) return;
    const list = [...items];
    [list[index], list[other]] = [list[other], list[index]];
    const renumbered = list.map((m, i) => ({ ...m, sort_order: i + 1 }));
    setItems(renumbered);
    const changed = renumbered.filter((m, i) => m.sort_order !== items[i]?.sort_order || m.id !== items[i]?.id);
    const results = await Promise.all(
      changed.map((m) => supabase.from("ministries").update({ sort_order: m.sort_order }).eq("id", m.id)),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      toast.error("Erro ao reordenar: " + failed.error.message);
      load();
    }
  };

  const setVideo = (i: number, patch: Partial<{ url: string; label: string }>) =>
    setDraft((d) => ({ ...d, videos: d.videos.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Ministérios</h1>
          <p className="text-muted-foreground">
            Crie, edite, reordene ou oculte os ministérios. Cada um pode ter foto de capa e vídeos.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4 mr-2" /> Novo ministério
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
        </div>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          Nenhum ministério cadastrado. Enquanto a lista estiver vazia, a seção não aparece no site.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((m, i) => {
            const Icon = ministryIcon(m.icon);
            return (
              <Card key={m.id} className="p-3 flex items-center gap-4">
                <div className="flex flex-col">
                  <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir">
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Descer">
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                </div>
                {m.cover_url ? (
                  <img src={m.cover_url} alt="" className="w-24 h-16 rounded-md object-cover border shrink-0" />
                ) : (
                  <div className="w-24 h-16 rounded-md border bg-muted flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{m.title}</p>
                    {!m.published && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground border rounded px-1.5 py-0.5">
                        <EyeOff className="w-3 h-3" /> Oculto
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{m.description}</p>
                  {m.videos.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5 inline-flex items-center gap-1">
                      <Video className="w-3 h-3" /> {m.videos.length} vídeo{m.videos.length > 1 ? "s" : ""}
                    </p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button variant="outline" size="icon" onClick={() => openEdit(m)} aria-label="Editar">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => remove(m)} aria-label="Excluir">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft.id ? "Editar ministério" : "Novo ministério"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <div>
              <Label htmlFor="m-title">Nome</Label>
              <Input
                id="m-title"
                value={draft.title}
                maxLength={120}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Ex.: Ministério de Casais"
              />
            </div>

            <div>
              <Label htmlFor="m-desc">Descrição</Label>
              <Textarea
                id="m-desc"
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Ícone</Label>
                <Select value={draft.icon} onValueChange={(icon) => setDraft({ ...draft, icon })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(MINISTRY_ICONS).map(([key, { label, icon: Icon }]) => (
                      <SelectItem key={key} value={key}>
                        <span className="inline-flex items-center gap-2">
                          <Icon className="w-4 h-4" /> {label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-3 pb-2">
                <Switch
                  id="m-published"
                  checked={draft.published}
                  onCheckedChange={(published) => setDraft({ ...draft, published })}
                />
                <Label htmlFor="m-published">{draft.published ? "Aparece no site" : "Oculto no site"}</Label>
              </div>
            </div>

            <div>
              <Label>Foto de capa (opcional)</Label>
              <p className="text-xs text-muted-foreground mb-1">Horizontal, 16:10. Sem capa, o card mostra só o ícone.</p>
              <ImageUpload
                bucket="ministries"
                value={draft.cover_url}
                onChange={(url) => setDraft({ ...draft, cover_url: url })}
              />
              {draft.cover_url && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setDraft({ ...draft, cover_url: null })}>
                  Remover capa
                </Button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <Label>Vídeos (opcional)</Label>
                <p className="text-xs text-muted-foreground">
                  MP4 de até 50 MB, de preferência vertical. Com vídeo, o card abre um player ao ser clicado.
                </p>
              </div>
              {draft.videos.map((v, i) => (
                <div key={i} className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={v.label}
                      placeholder="Legenda (ex.: Teens)"
                      onChange={(e) => setVideo(i, { label: e.target.value })}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remover vídeo"
                      onClick={() => setDraft((d) => ({ ...d, videos: d.videos.filter((_, j) => j !== i) }))}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <ImageUpload bucket="ministries" kind="video" value={v.url || null} onChange={(url) => setVideo(i, { url })} />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDraft((d) => ({ ...d, videos: [...d.videos, { url: "", label: "" }] }))}
              >
                <Plus className="w-4 h-4 mr-1" /> Adicionar vídeo
              </Button>
            </div>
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

export default AdminMinisterios;
