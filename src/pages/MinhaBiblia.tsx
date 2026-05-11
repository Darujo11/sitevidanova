import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Home, BookOpen, Star, Trash2, Highlighter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/lib/bible/use-favorites";
import { useHighlights, HIGHLIGHT_DOT, HIGHLIGHT_LABEL } from "@/lib/bible/use-highlights";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const MinhaBiblia = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { favorites, loading: lf, remove: removeFav } = useFavorites();
  const { highlights, loading: lh, remove: removeHl } = useHighlights();
  const [tab, setTab] = useState<"fav" | "hl">("fav");

  useEffect(() => {
    document.title = "Minha Bíblia — Comunidade Vida Nova Guarus";
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?redirect=/biblia/minha", { replace: true });
  }, [user, loading, navigate]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <Home className="h-4 w-4" /> Voltar ao site
          </Link>
          <Link to="/biblia" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <BookOpen className="h-4 w-4" /> Bíblia
          </Link>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold">Minha Bíblia</h1>
          <p className="text-muted-foreground text-sm">Seus favoritos, destaques e notas pessoais.</p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList>
            <TabsTrigger value="fav"><Star className="h-3.5 w-3.5 mr-1.5" /> Favoritos ({favorites.length})</TabsTrigger>
            <TabsTrigger value="hl"><Highlighter className="h-3.5 w-3.5 mr-1.5" /> Destaques ({highlights.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="fav" className="mt-5 space-y-3">
            {lf && <p className="text-sm text-muted-foreground">Carregando...</p>}
            {!lf && favorites.length === 0 && <EmptyState text="Você ainda não favoritou nada." />}
            {favorites.map((f) => (
              <Card key={f.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    to={`/biblia?livro=${f.abbrev}&cap=${f.chapter}${f.number ? `#v${f.number}` : ""}`}
                    className="font-display font-semibold text-primary hover:underline"
                  >
                    {f.book_name} {f.chapter}{f.number ? `:${f.number}` : ""}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {f.kind === "chapter" ? "Capítulo" : "Versículo"} · {f.version.toUpperCase()}
                  </p>
                  {f.text_snippet && <p className="text-sm mt-2 italic line-clamp-3">"{f.text_snippet}"</p>}
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeFav(f.id)} aria-label="Remover">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="hl" className="mt-5 space-y-3">
            {lh && <p className="text-sm text-muted-foreground">Carregando...</p>}
            {!lh && highlights.length === 0 && <EmptyState text="Você ainda não criou destaques." />}
            {highlights.map((h) => (
              <Card key={h.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("w-3 h-3 rounded-full shrink-0", HIGHLIGHT_DOT[h.color])} />
                    <Link
                      to={`/biblia?livro=${h.abbrev}&cap=${h.chapter}#v${h.verse_number}`}
                      className="font-display font-semibold text-primary hover:underline"
                    >
                      {h.book_name} {h.chapter}:{h.verse_number}
                    </Link>
                    <span className="text-[11px] text-muted-foreground">{HIGHLIGHT_LABEL[h.color]} · {h.version.toUpperCase()}</span>
                  </div>
                  <p className="text-sm italic">"{h.selected_text}"</p>
                  {h.note && <p className="text-sm mt-2 p-2 rounded bg-muted/50">{h.note}</p>}
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeHl(h.id)} aria-label="Remover">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

const EmptyState = ({ text }: { text: string }) => (
  <div className="text-center py-10 text-muted-foreground">
    <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-40" />
    <p className="text-sm mb-4">{text}</p>
    <Button asChild variant="outline"><Link to="/biblia">Abrir a Bíblia</Link></Button>
  </div>
);

export default MinhaBiblia;
