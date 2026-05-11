import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const sections = [
  { key: "hero", label: "Hero", fields: ["title", "subtitle", "cta"] },
  { key: "about", label: "Sobre", fields: ["title", "paragraph1", "paragraph2"] },
  { key: "schedule", label: "Programação", fields: ["title", "subtitle", "info"] },
  { key: "ministries", label: "Ministérios", fields: ["title", "subtitle"] },
  { key: "location", label: "Localização", fields: ["title", "address", "maps_url"] },
  { key: "contact", label: "Contato", fields: ["title", "phone", "email", "instagram", "facebook"] },
  { key: "footer", label: "Footer", fields: ["text"] },
];

const AdminConteudo = () => {
  const [data, setData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("site_content").select("*").then(({ data }) => {
      const map: Record<string, any> = {};
      (data || []).forEach((row: any) => { map[row.section] = row.data; });
      setData(map);
      setLoading(false);
    });
  }, []);

  const save = async (section: string) => {
    const { error } = await supabase.from("site_content").upsert({ section, data: data[section] || {} });
    if (error) return toast.error(error.message);
    toast.success("Salvo");
  };

  const update = (section: string, field: string, value: string) => {
    setData({ ...data, [section]: { ...(data[section] || {}), [field]: value } });
  };

  if (loading) return <p>Carregando...</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold mb-2">Conteúdo do Site</h1>
      <p className="text-muted-foreground mb-6">Edite os textos das seções do site</p>

      <Tabs defaultValue="hero">
        <TabsList className="flex-wrap h-auto">
          {sections.map((s) => <TabsTrigger key={s.key} value={s.key}>{s.label}</TabsTrigger>)}
        </TabsList>
        {sections.map((s) => (
          <TabsContent key={s.key} value={s.key}>
            <Card className="p-6 space-y-4">
              {s.fields.map((field) => (
                <div key={field}>
                  <Label className="capitalize">{field.replace(/_/g, " ")}</Label>
                  {field.includes("paragraph") || field === "text" || field === "info" ? (
                    <Textarea
                      rows={4}
                      value={data[s.key]?.[field] || ""}
                      onChange={(e) => update(s.key, field, e.target.value)}
                    />
                  ) : (
                    <Input
                      value={data[s.key]?.[field] || ""}
                      onChange={(e) => update(s.key, field, e.target.value)}
                    />
                  )}
                </div>
              ))}
              <Button onClick={() => save(s.key)}>Salvar {s.label}</Button>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default AdminConteudo;
