import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { BookOpen, Image, FileText, Mail } from "lucide-react";

const AdminDashboard = () => {
  const [counts, setCounts] = useState({ words: 0, gallery: 0, posts: 0, unreadMessages: 0 });

  useEffect(() => {
    Promise.all([
      supabase.from("daily_words").select("id", { count: "exact", head: true }),
      supabase.from("gallery_images").select("id", { count: "exact", head: true }),
      supabase.from("posts").select("id", { count: "exact", head: true }),
      supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("read", false),
    ]).then(([w, g, p, m]) => {
      setCounts({ words: w.count || 0, gallery: g.count || 0, posts: p.count || 0, unreadMessages: m.count || 0 });
    });
  }, []);

  const cards = [
    { label: "Mensagens Não Lidas", value: counts.unreadMessages, icon: Mail },
    { label: "Palavras do Dia", value: counts.words, icon: BookOpen },
    { label: "Imagens na Galeria", value: counts.gallery, icon: Image },
    { label: "Postagens / Eventos", value: counts.posts, icon: FileText },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold mb-2">Dashboard</h1>
      <p className="text-muted-foreground mb-8">Visão geral do conteúdo do site</p>
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <c.icon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="text-2xl font-bold">{c.value}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
