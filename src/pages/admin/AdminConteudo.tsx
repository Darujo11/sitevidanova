import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import ImageUpload from "@/components/admin/ImageUpload";

import Hero, { heroFallback } from "@/components/Hero";
import About, { aboutFallback } from "@/components/About";
import Schedule, { scheduleFallback } from "@/components/Schedule";
import Ministries, { ministriesFallback } from "@/components/Ministries";
import Location, { locationFallback } from "@/components/Location";
import Contact, { contactFallback } from "@/components/Contact";
import Footer, { footerFallback } from "@/components/Footer";

type FieldType = "input" | "textarea" | "image";
interface Field { key: string; label: string; type?: FieldType; hint?: string }

const sections: Array<{
  key: string;
  label: string;
  fallback: any;
  fields: Field[];
  Component: any;
}> = [
  {
    key: "hero", label: "Hero", fallback: heroFallback, Component: Hero,
    fields: [
      { key: "background_url", label: "Imagem de fundo", type: "image", hint: "Foto horizontal, de preferência 1920×1080 ou maior (até 10 MB)." },
      { key: "verse", label: "Versículo do topo" },
      { key: "title", label: "Título principal" },
      { key: "highlight", label: "Destaque dourado" },
      { key: "subtitle", label: "Subtítulo", type: "textarea" },
      { key: "cta_primary", label: "Botão primário" },
      { key: "cta_secondary", label: "Botão secundário" },
    ],
  },
  {
    key: "about", label: "Sobre", fallback: aboutFallback, Component: About,
    fields: [
      { key: "eyebrow", label: "Sobre-título" },
      { key: "title", label: "Título" },
      { key: "paragraph1", label: "Parágrafo 1", type: "textarea" },
      { key: "paragraph2", label: "Parágrafo 2", type: "textarea" },
      { key: "mission_title", label: "Missão — título" },
      { key: "mission_text", label: "Missão — texto", type: "textarea" },
      { key: "vision_title", label: "Visão — título" },
      { key: "vision_text", label: "Visão — texto", type: "textarea" },
      { key: "values_title", label: "Valores — título" },
      { key: "values_text", label: "Valores — texto", type: "textarea" },
      { key: "image_url", label: "Foto da seção", type: "image", hint: "Foto quadrada ou 4:3 (até 10 MB)." },
    ],
  },
  {
    key: "schedule", label: "Programação", fallback: scheduleFallback, Component: Schedule,
    fields: [
      { key: "eyebrow", label: "Sobre-título" },
      { key: "title", label: "Título" },
      { key: "subtitle", label: "Subtítulo", type: "textarea" },
      { key: "item1_day", label: "Culto 1 — Dia" },
      { key: "item1_time", label: "Culto 1 — Hora" },
      { key: "item1_title", label: "Culto 1 — Título" },
      { key: "item1_desc", label: "Culto 1 — Descrição", type: "textarea" },
      { key: "item2_day", label: "Culto 2 — Dia" },
      { key: "item2_time", label: "Culto 2 — Hora" },
      { key: "item2_title", label: "Culto 2 — Título" },
      { key: "item2_desc", label: "Culto 2 — Descrição", type: "textarea" },
      { key: "note", label: "Observação", type: "textarea" },
    ],
  },
  {
    key: "ministries", label: "Ministérios", fallback: ministriesFallback, Component: Ministries,
    fields: [
      { key: "eyebrow", label: "Sobre-título" },
      { key: "title", label: "Título" },
      { key: "subtitle", label: "Subtítulo", type: "textarea" },
    ],
  },
  {
    key: "location", label: "Localização", fallback: locationFallback, Component: Location,
    fields: [
      { key: "eyebrow", label: "Sobre-título" },
      { key: "title", label: "Título" },
      { key: "subtitle", label: "Subtítulo", type: "textarea" },
      { key: "address", label: "Endereço completo" },
      { key: "maps_url", label: "URL Google Maps" },
      { key: "schedule_text", label: "Horário Principal" },
      { key: "verse", label: "Versículo", type: "textarea" },
      { key: "verse_ref", label: "Referência do versículo" },
      { key: "map_image_url", label: "Imagem do mapa", type: "image", hint: "Aparece no card de localização (até 10 MB)." },
    ],
  },
  {
    key: "contact", label: "Contato", fallback: contactFallback, Component: Contact,
    fields: [
      { key: "eyebrow", label: "Sobre-título" },
      { key: "title", label: "Título" },
      { key: "subtitle", label: "Subtítulo", type: "textarea" },
      { key: "address", label: "Endereço" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Telefone (exibido)" },
      { key: "whatsapp", label: "WhatsApp (números)" },
      { key: "welcome_title", label: "Boas-vindas — Título" },
      { key: "welcome_text", label: "Boas-vindas — Texto", type: "textarea" },
    ],
  },
  {
    key: "footer", label: "Footer", fallback: footerFallback, Component: Footer,
    fields: [
      { key: "description", label: "Descrição", type: "textarea" },
      { key: "facebook_url", label: "URL Facebook" },
      { key: "instagram_url", label: "URL Instagram" },
      { key: "youtube_url", label: "URL YouTube" },
    ],
  },
];

const AdminConteudo = () => {
  const [data, setData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [active, setActive] = useState("hero");

  const load = async () => {
    const { data: rows } = await supabase.from("site_content").select("*");
    const map: Record<string, any> = {};
    sections.forEach((s) => { map[s.key] = { ...s.fallback }; });
    (rows || []).forEach((row: any) => {
      map[row.section] = { ...(map[row.section] || {}), ...(row.data || {}) };
    });
    setData(map);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (key: string) => {
    setSavingKey(key);
    const { error } = await supabase.from("site_content").upsert({ section: key, data: data[key] || {} });
    setSavingKey(null);
    if (error) return toast.error(error.message);
    toast.success("Salvo com sucesso");
  };

  const update = (section: string, field: string, value: string) => {
    setData((prev) => ({ ...prev, [section]: { ...(prev[section] || {}), [field]: value } }));
  };

  const reset = (key: string) => {
    const s = sections.find((x) => x.key === key)!;
    setData((prev) => ({ ...prev, [key]: { ...s.fallback } }));
    toast.info("Restaurado para o padrão (não salvo ainda)");
  };

  const activeSection = useMemo(() => sections.find((s) => s.key === active)!, [active]);

  if (loading) return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Carregando...</div>;

  const PreviewComponent = activeSection.Component;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold mb-2">Conteúdo do Site</h1>
        <p className="text-muted-foreground">Edite textos e imagens e veja a pré-visualização ao vivo. Clique em Salvar em cada aba.</p>
      </div>

      <Tabs value={active} onValueChange={setActive}>
        <TabsList className="flex-wrap h-auto">
          {sections.map((s) => <TabsTrigger key={s.key} value={s.key}>{s.label}</TabsTrigger>)}
        </TabsList>

        {sections.map((s) => (
          <TabsContent key={s.key} value={s.key} className="mt-6">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6">
              {/* Form */}
              <Card className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                {s.key === "ministries" && (
                  <p className="text-sm text-muted-foreground rounded-md border bg-muted/40 p-3">
                    Aqui ficam só os textos do topo da seção. Para criar, editar, reordenar ou apagar ministérios,
                    com fotos e vídeos, use a página{" "}
                    <Link to="/admin/ministerios" className="text-primary underline">Ministérios</Link>.
                  </p>
                )}
                {s.fields.map((field) => (
                  <div key={field.key}>
                    <Label>{field.label}</Label>
                    {field.hint && <p className="text-xs text-muted-foreground mb-1">{field.hint}</p>}
                    {field.type === "image" ? (
                      <div className="space-y-2">
                        <ImageUpload
                          bucket="site"
                          value={data[s.key]?.[field.key] || null}
                          onChange={(url) => update(s.key, field.key, url)}
                        />
                        {data[s.key]?.[field.key] ? (
                          <Button type="button" variant="ghost" size="sm" onClick={() => update(s.key, field.key, "")}>
                            Voltar para a imagem padrão
                          </Button>
                        ) : (
                          <p className="text-xs text-muted-foreground">Usando a imagem padrão do site.</p>
                        )}
                      </div>
                    ) : field.type === "textarea" ? (
                      <Textarea
                        rows={3}
                        value={data[s.key]?.[field.key] ?? ""}
                        onChange={(e) => update(s.key, field.key, e.target.value)}
                      />
                    ) : (
                      <Input
                        value={data[s.key]?.[field.key] ?? ""}
                        onChange={(e) => update(s.key, field.key, e.target.value)}
                      />
                    )}
                  </div>
                ))}
                <div className="flex gap-2 pt-2 sticky bottom-0 bg-card">
                  <Button onClick={() => save(s.key)} disabled={savingKey === s.key}>
                    {savingKey === s.key && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Salvar
                  </Button>
                  <Button variant="outline" onClick={() => load()}>Descartar</Button>
                  <Button variant="ghost" onClick={() => reset(s.key)}>Restaurar padrão</Button>
                </div>
              </Card>

              {/* Live preview */}
              <Card className="overflow-hidden">
                <div className="px-4 py-2 border-b bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  Pré-visualização ao vivo
                </div>
                <div className="relative h-[80vh] overflow-y-auto bg-background">
                  <div className="origin-top-left scale-[0.55] w-[181.8%]">
                    {s.key === active && data[s.key] && (
                      <PreviewComponent data={data[s.key]} />
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default AdminConteudo;
