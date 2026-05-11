import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PalavraDoDiaDetail = () => {
  const { id } = useParams();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase.from("daily_words").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      setItem(data);
      setLoading(false);
    });
  }, [id]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link to="/palavra-do-dia" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
            <ArrowLeft className="w-4 h-4 mr-1" /> Todas as palavras
          </Link>

          {loading ? (
            <p>Carregando...</p>
          ) : !item ? (
            <p>Não encontrada.</p>
          ) : (
            <article>
              {item.image_url && (
                <img src={item.image_url} alt={item.title} className="w-full rounded-2xl mb-6 aspect-video object-cover" />
              )}
              <div className="flex items-center text-sm text-muted-foreground mb-3">
                <Calendar className="w-4 h-4 mr-1" />
                {new Date(item.published_at).toLocaleDateString("pt-BR", { dateStyle: "long" })}
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">{item.title}</h1>
              <div className="prose prose-lg max-w-none whitespace-pre-line text-foreground">{item.content}</div>
              {item.reference && (
                <p className="mt-6 text-primary font-medium text-lg">— {item.reference}</p>
              )}
            </article>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PalavraDoDiaDetail;
