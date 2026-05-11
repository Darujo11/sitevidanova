import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";

const empty = { title: "", content: "", image_url: "", type: "post", event_date: "", published: true };

const AdminPostagens = () => {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(empty);

  const load = async () => {
    const { data } = await supabase.from("posts").select("*").order("published_at", { ascending: false });
    setItems(data || []);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    const payload: any = {
      title: editing.title,
      content: editing.content,
      image_url: editing.image_url || null,
      type: editing.type,
      event_date: editing.event_date ? new Date(editing.event_date).toISOString() : null,
      published: editing.published,
    };
    const { error } = editing.id
      ? await supabase.from("posts").update(payload).eq("id", editing.id)
      : await supabase.from("posts").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Salvo");
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Excluir?")) return;
    await supabase.from("posts").delete().eq("id", id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Postagens & Eventos</h1>
          <p className="text-muted-foreground">Crie e gerencie postagens e eventos</p>
        </div>
        <Button onClick={() => { setEditing(empty); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> Nova postagem
        </Button>
      </div>

      <div className="grid gap-3">
        {items.map((p) => (
          <Card key={p.id} className="p-4 flex items-center gap-4">
            {p.image_url && <img src={p.image_url} className="w-16 h-16 rounded object-cover" alt="" />}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{p.type === "event" ? "Evento" : "Post"}</span>
                <h3 className="font-semibold truncate">{p.title}</h3>
                {!p.published && <span className="text-xs bg-muted px-2 py-0.5 rounded">rascunho</span>}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1">{p.content}</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => { setEditing({ ...p, event_date: p.event_date ? p.event_date.slice(0, 16) : "" }); setOpen(true); }}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={() => remove(p.id)}>
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing.id ? "Editar" : "Nova postagem"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tipo</Label>
              <Select value={editing.type} onValueChange={(v) => setEditing({ ...editing, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="post">Postagem</SelectItem>
                  <SelectItem value="event">Evento</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Título</Label>
              <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <Label>Conteúdo</Label>
              <Textarea rows={6} value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
            </div>
            {editing.type === "event" && (
              <div>
                <Label>Data do evento</Label>
                <Input type="datetime-local" value={editing.event_date || ""} onChange={(e) => setEditing({ ...editing, event_date: e.target.value })} />
              </div>
            )}
            <div>
              <Label>Imagem</Label>
              <ImageUpload bucket="posts" value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={editing.published} onCheckedChange={(v) => setEditing({ ...editing, published: v })} />
              <Label>Publicado</Label>
            </div>
            <Button onClick={save} className="w-full">Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPostagens;
