import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";

interface Word {
  id: string;
  title: string;
  content: string;
  reference: string | null;
  image_url: string | null;
  published: boolean;
  published_at: string;
}

const empty = { id: "", title: "", content: "", reference: "", image_url: "", published: true };

const AdminPalavras = () => {
  const [items, setItems] = useState<Word[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(empty);

  const load = async () => {
    const { data } = await supabase.from("daily_words").select("*").order("published_at", { ascending: false });
    setItems(data || []);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    const payload = {
      title: editing.title,
      content: editing.content,
      reference: editing.reference || null,
      image_url: editing.image_url || null,
      published: editing.published,
    };
    if (editing.id) {
      const { error } = await supabase.from("daily_words").update(payload).eq("id", editing.id);
      if (error) return toast.error(error.message);
      toast.success("Atualizado");
    } else {
      const { error } = await supabase.from("daily_words").insert(payload);
      if (error) return toast.error(error.message);
      toast.success("Criado");
    }
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Excluir esta palavra?")) return;
    const { error } = await supabase.from("daily_words").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Excluído");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Palavra do Dia</h1>
          <p className="text-muted-foreground">Gerencie as palavras publicadas no site</p>
        </div>
        <Button onClick={() => { setEditing(empty); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> Nova palavra
        </Button>
      </div>

      <div className="grid gap-3">
        {items.map((w) => (
          <Card key={w.id} className="p-4 flex items-center gap-4">
            {w.image_url && <img src={w.image_url} className="w-16 h-16 rounded object-cover" alt="" />}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate">{w.title}</h3>
                {!w.published && <span className="text-xs bg-muted px-2 py-0.5 rounded">rascunho</span>}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1">{w.content}</p>
              <p className="text-xs text-muted-foreground">{new Date(w.published_at).toLocaleDateString("pt-BR")}</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => { setEditing(w); setOpen(true); }}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={() => remove(w.id)}>
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing.id ? "Editar palavra" : "Nova palavra"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <Label>Conteúdo</Label>
              <Textarea rows={6} value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
            </div>
            <div>
              <Label>Referência (ex: João 3:16)</Label>
              <Input value={editing.reference || ""} onChange={(e) => setEditing({ ...editing, reference: e.target.value })} />
            </div>
            <div>
              <Label>Imagem</Label>
              <ImageUpload bucket="daily-words" value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} />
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

export default AdminPalavras;
