import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, ArrowLeft, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface DailyWord {
  id: string;
  title: string;
  content: string;
  reference: string | null;
  image_url: string | null;
  published_at: string;
}

const PalavraDoDia = () => {
  const [items, setItems] = useState<DailyWord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("daily_words")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .then(({ data }) => {
        setItems(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
            <ArrowLeft className="w-4 h-4 mr-1" /> Voltar ao início
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">Palavra do Dia</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Reflexões e versículos para fortalecer sua caminhada de fé
            </p>
          </motion.div>

          {loading ? (
            <p className="text-center text-muted-foreground">Carregando...</p>
          ) : items.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhuma palavra publicada ainda.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={`/palavra-do-dia/${item.id}`}
                    className="block bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all h-full"
                  >
                    {item.image_url && (
                      <div className="aspect-video overflow-hidden">
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center text-xs text-muted-foreground mb-2">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(item.published_at).toLocaleDateString("pt-BR")}
                      </div>
                      <h2 className="font-display text-xl font-semibold mb-2 line-clamp-2">{item.title}</h2>
                      <p className="text-muted-foreground text-sm line-clamp-3">{item.content}</p>
                      {item.reference && (
                        <p className="mt-3 text-primary text-sm font-medium">— {item.reference}</p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PalavraDoDia;
