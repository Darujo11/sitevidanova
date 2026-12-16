import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Trash2, Pencil } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";

const AdminGaleria = () => {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>({ title: "", alt: "", image_url: "", sort_order: 0 });

  const load = async () => {
    const { data } = await supabase.from("gallery_images").select("*").order("sort_order").order("created_at", { ascending: false });
    setItems(data || []);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.image_url) return toast.error("Envie uma imagem");
    const payload = { title: editing.title, alt: editing.alt || editing.title, image_url: editing.image_url, sort_order: Number(editing.sort_order) || 0 };
    if (editing.id) {
      const { error } = await supabase.from("gallery_images").update(payload).eq("id", editing.id);
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("gallery_images").insert(payload);
      if (error) return toast.error(error.message);
    }
    toast.success("Salvo");
    setOpen(false);
    load();
  };

  // Fotos que o site mostra enquanto a galeria está vazia (arquivos em public/galeria).
  const importDefaults = async () => {
    const defaults = [
      { title: "Culto de Adoração", alt: "Culto de adoração", image_url: "/galeria/foto-1.webp", sort_order: 1 },
      { title: "Momento de Louvor", alt: "Momento de louvor", image_url: "/galeria/foto-2.webp", sort_order: 2 },
      { title: "Nossa Comunidade", alt: "Nossa comunidade", image_url: "/galeria/foto-3.webp", sort_order: 3 },
      { title: "Celebração", alt: "Celebração", image_url: "/galeria/foto-4.webp", sort_order: 4 },
      { title: "Ministério", alt: "Ministério", image_url: "/galeria/foto-5.webp", sort_order: 5 },
    ];
    const { error } = await supabase.from("gallery_images").insert(defaults);
    if (error) return toast.error(error.message);
    toast.success("Fotos padrão importadas. Agora você pode editar ou apagar cada uma.");
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Excluir esta imagem?")) return;
    await supabase.from("gallery_images").delete().eq("id", id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Galeria</h1>
          <p className="text-muted-foreground">Adicione, edite ou remova imagens</p>
        </div>
        <Button onClick={() => { setEditing({ title: "", alt: "", image_url: "", sort_order: 0 }); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> Nova imagem
        </Button>
      </div>

      {items.length === 0 && (
        <Card className="p-6 mb-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            A galeria está vazia, então o site mostra as 5 fotos padrão. Importe essas fotos para poder trocar ou
            apagar cada uma. Se você adicionar uma foto nova sem importar, só as fotos novas aparecem no site.
          </p>
          <Button variant="outline" onClick={importDefaults}>Importar fotos padrão</Button>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((g) => (
          <Card key={g.id} className="overflow-hidden group relative">
            <img src={g.image_url} alt={g.alt || ""} className="w-full aspect-square object-cover" />
            <div className="p-2">
              <p className="text-sm font-medium truncate">{g.title}</p>
              <p className="text-xs text-muted-foreground">Ordem: {g.sort_order}</p>
            </div>
            <div className="absolute top-2 right-2 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition">
              <Button size="icon" variant="secondary" className="h-7 w-7" onClick={() => { setEditing(g); setOpen(true); }}>
                <Pencil className="w-3 h-3" />
              </Button>
              <Button size="icon" variant="destructive" className="h-7 w-7" onClick={() => remove(g.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing.id ? "Editar" : "Nova imagem"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Imagem</Label>
              <ImageUpload bucket="gallery" value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} />
            </div>
            <div>
              <Label>Título</Label>
              <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <Label>Texto alternativo</Label>
              <Input value={editing.alt || ""} onChange={(e) => setEditing({ ...editing, alt: e.target.value })} />
            </div>
            <div>
              <Label>Ordem</Label>
              <Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} />
            </div>
            <Button onClick={save} className="w-full">Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminGaleria;
