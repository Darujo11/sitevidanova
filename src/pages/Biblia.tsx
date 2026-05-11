import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, BookOpen, Search, Palette, Check, Home, Star, StickyNote, Trash2, BookmarkCheck } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useReaderTheme, READER_THEMES } from "@/lib/bible/use-reader-theme";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useBibleVersion, type BibleVersion } from "@/lib/bible/use-version";
import { getCachedBooks, getCachedChapter, loadBooks, loadChapter } from "@/lib/bible/chapter-cache";
import type { BibleBook, ChapterPayload } from "@/lib/bible/api";
import { useFavorites } from "@/lib/bible/use-favorites";
import { useHighlights, HIGHLIGHT_BG, HIGHLIGHT_DOT, type HighlightColor, type BibleHighlight } from "@/lib/bible/use-highlights";
import { useAuth } from "@/hooks/useAuth";

const VERSION_LABEL: Record<BibleVersion, string> = { nvi: "NVI", acf: "ACF", aa: "ARA" };

const Biblia = () => {
  const [params, setParams] = useSearchParams();
  const livro = params.get("livro");
  const cap = params.get("cap");
  const capNum = cap ? Number(cap) : null;

  const { version, setVersion } = useBibleVersion();
  const [books, setBooks] = useState<BibleBook[] | null>(() => getCachedBooks());
  const [booksError, setBooksError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadBooks()
      .then((b) => !cancelled && (setBooks(b), setBooksError(null)))
      .catch((e) => !cancelled && setBooksError(e?.message ?? "Erro ao carregar livros"));
    return () => { cancelled = true; };
  }, []);

  const currentBook = useMemo(
    () => books?.find((b) => b.abbrev.pt === livro) ?? null,
    [books, livro],
  );

  useEffect(() => {
    const baseTitle = "Bíblia Online — Comunidade Vida Nova Guarus";
    if (currentBook && capNum) {
      document.title = `${currentBook.name} ${capNum} — Bíblia ${VERSION_LABEL[version]}`;
    } else if (currentBook) {
      document.title = `${currentBook.name} — Bíblia Online`;
    } else {
      document.title = baseTitle;
    }
  }, [currentBook, capNum, version]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [livro, capNum]);

  const goHome = () => setParams({});
  const openBook = (abbrev: string) => setParams({ livro: abbrev });
  const openChapter = (abbrev: string, chapter: number) =>
    setParams({ livro: abbrev, cap: String(chapter) });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <Home className="h-4 w-4" /> Voltar ao site
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/biblia/minha" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
              <BookmarkCheck className="h-4 w-4" /> <span className="hidden sm:inline">Minha Bíblia</span>
            </Link>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="font-display font-semibold">Bíblia</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container px-4 sm:px-6 py-6 md:py-10 max-w-4xl mx-auto">
        {!livro && (
          <BookListView
            books={books} error={booksError} search={search}
            onSearch={setSearch} onOpen={openBook}
            onRetry={() => {
              setBooksError(null);
              loadBooks().then(setBooks).catch((e) => setBooksError(e?.message ?? "Erro"));
            }}
          />
        )}

        {livro && !capNum && currentBook && (
          <ChapterGridView
            book={currentBook} onBack={goHome}
            onOpen={(c) => openChapter(currentBook.abbrev.pt, c)}
          />
        )}

        {livro && capNum && currentBook && (
          <ChapterReaderView
            book={currentBook} chapter={capNum} version={version} setVersion={setVersion}
            onBackToBook={() => setParams({ livro: currentBook.abbrev.pt })}
            onPrev={() => capNum > 1 && openChapter(currentBook.abbrev.pt, capNum - 1)}
            onNext={() => capNum < currentBook.chapters && openChapter(currentBook.abbrev.pt, capNum + 1)}
          />
        )}

        {livro && !currentBook && books && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Livro não encontrado.</p>
            <Button variant="outline" onClick={goHome}>Voltar aos livros</Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Biblia;

/* ---------------- Lista de livros ---------------- */

function BookListView({
  books, error, search, onSearch, onOpen, onRetry,
}: {
  books: BibleBook[] | null;
  error: string | null;
  search: string;
  onSearch: (s: string) => void;
  onOpen: (abbrev: string) => void;
  onRetry: () => void;
}) {
  const filtered = useMemo(() => {
    if (!books) return null;
    const q = search.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) => b.name.toLowerCase().includes(q) || b.abbrev.pt.toLowerCase().includes(q),
    );
  }, [books, search]);

  const grouped = useMemo(() => {
    if (!filtered) return null;
    const vt: Record<string, BibleBook[]> = {};
    const nt: Record<string, BibleBook[]> = {};
    filtered.forEach((b) => {
      const target = b.testament === "VT" ? vt : nt;
      (target[b.group] ||= []).push(b);
    });
    return { vt, nt };
  }, [filtered]);

  return (
    <section>
      <header className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-primary" />
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold">Bíblia Sagrada</h1>
        </div>
        <p className="text-sm text-muted-foreground">Navegue pelos livros, capítulos e versículos.</p>
      </header>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Buscar livro (ex.: Salmos, Jo, Romanos)"
          className="pl-9"
        />
      </div>

      {error && !books && (
        <div className="text-center py-8">
          <p className="text-sm text-destructive mb-3">Não foi possível carregar os livros.</p>
          <Button variant="outline" onClick={onRetry}>Tentar novamente</Button>
        </div>
      )}

      {!books && !error && (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      )}

      {grouped && (
        <div className="space-y-8">
          <TestamentBlock title="Antigo Testamento" groups={grouped.vt} onOpen={onOpen} />
          <TestamentBlock title="Novo Testamento" groups={grouped.nt} onOpen={onOpen} />
        </div>
      )}
    </section>
  );
}

function TestamentBlock({
  title, groups, onOpen,
}: {
  title: string;
  groups: Record<string, BibleBook[]>;
  onOpen: (abbrev: string) => void;
}) {
  const entries = Object.entries(groups);
  if (entries.length === 0) return null;
  return (
    <div>
      <h2 className="text-[11px] uppercase tracking-[0.25em] text-primary mb-3 font-semibold">{title}</h2>
      <div className="space-y-5">
        {entries.map(([group, items]) => (
          <div key={group}>
            <h3 className="text-xs text-muted-foreground mb-2">{group}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {items.map((b) => (
                <button
                  key={b.abbrev.pt}
                  onClick={() => onOpen(b.abbrev.pt)}
                  className="bg-card border border-border rounded-lg px-3 py-2.5 text-left hover:border-primary/40 hover:shadow-soft transition-all"
                >
                  <p className="text-sm font-medium truncate">{b.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {b.chapters} cap · {b.abbrev.pt.toUpperCase()}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Grade de capítulos ---------------- */

function ChapterGridView({
  book, onBack, onOpen,
}: {
  book: BibleBook;
  onBack: () => void;
  onOpen: (chapter: number) => void;
}) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-5">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Livros
        </Button>
      </div>
      <header className="mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-semibold">{book.name}</h1>
        <p className="text-sm text-muted-foreground">
          {book.chapters} capítulos · {book.group} · {book.author}
        </p>
      </header>
      <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
        {Array.from({ length: book.chapters }, (_, i) => i + 1).map((c) => (
          <button
            key={c}
            onClick={() => onOpen(c)}
            className="bg-card border border-border aspect-square rounded-lg flex items-center justify-center text-sm font-medium hover:border-primary/60 hover:text-primary transition-colors"
          >
            {c}
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Leitor de capítulo ---------------- */

type SelectionPayload = {
  verseNumber: number;
  start: number;
  end: number;
  text: string;
  rect: { x: number; y: number };
};

const COLORS: HighlightColor[] = ["gold", "blue", "green", "rose"];

function ChapterReaderView({
  book, chapter, version, setVersion, onBackToBook, onPrev, onNext,
}: {
  book: BibleBook;
  chapter: number;
  version: BibleVersion;
  setVersion: (v: BibleVersion) => void;
  onBackToBook: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const abbrev = book.abbrev.pt;
  const { theme, setTheme } = useReaderTheme();
  const { user } = useAuth();
  const [data, setData] = useState<ChapterPayload | null>(() => getCachedChapter(version, abbrev, chapter));
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState<string | null>(null);

  const { isFavorite, toggle: toggleFav } = useFavorites();
  const { getForVerse, create: createHl, update: updateHl, remove: removeHl } = useHighlights();

  const [sel, setSel] = useState<SelectionPayload | null>(null);
  const [activeHl, setActiveHl] = useState<BibleHighlight | null>(null);
  const [noteText, setNoteText] = useState("");
  const articleRef = useRef<HTMLElement | null>(null);

  const fetchIt = useMemo(
    () => () => {
      setError(null);
      setLoading(true);
      loadChapter(version, abbrev, chapter)
        .then((d) => { setData(d); setLoading(false); })
        .catch((e) => {
          setError(e?.message ?? "Erro ao carregar capítulo");
          setLoading(false);
        });
    },
    [version, abbrev, chapter],
  );

  useEffect(() => {
    const cached = getCachedChapter(version, abbrev, chapter);
    setData(cached);
    setError(null);
    if (!cached) fetchIt();
    else setLoading(false);
  }, [version, abbrev, chapter, fetchIt]);

  const copyChapter = async () => {
    if (!data) return;
    const txt = data.verses.map((v) => `${v.number} ${v.text}`).join(" ");
    const payload = `${book.name} ${chapter} (${VERSION_LABEL[version]})\n\n${txt}`;
    try {
      await navigator.clipboard.writeText(payload);
      toast("Capítulo copiado 🙌");
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const themeBg: Record<string, string> = {
    default: "",
    sepia: "bg-[hsl(40_35%_92%)] text-[hsl(30_30%_15%)]",
    light: "bg-[hsl(40_20%_98%)] text-foreground",
    night: "bg-[hsl(222_30%_10%)] text-[hsl(40_15%_85%)]",
  };

  const chapFav = isFavorite("chapter", version, abbrev, chapter, null);

  // Detecta seleção dentro do article
  const handleMouseUp = () => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !articleRef.current) {
        setSel(null);
        return;
      }
      const range = selection.getRangeAt(0);
      // Encontra o <li data-verse=...> que contém a seleção
      let node: Node | null = range.commonAncestorContainer;
      while (node && !(node instanceof HTMLElement && node.dataset.verse)) {
        node = node.parentNode;
      }
      if (!node) { setSel(null); return; }
      const li = node as HTMLElement;
      const verseNumber = Number(li.dataset.verse);
      const textHost = li.querySelector<HTMLElement>("[data-verse-text]");
      if (!textHost) { setSel(null); return; }

      // Calcula offset somando textContent até atingir o range start/end
      const fullText = textHost.textContent ?? "";
      const tmpRange = document.createRange();
      tmpRange.selectNodeContents(textHost);
      try {
        tmpRange.setEnd(range.startContainer, range.startOffset);
      } catch { setSel(null); return; }
      const start = tmpRange.toString().length;
      const selectedText = selection.toString();
      const end = start + selectedText.length;
      if (end <= start || end > fullText.length) { setSel(null); return; }

      const rect = range.getBoundingClientRect();
      setSel({
        verseNumber,
        start,
        end,
        text: selectedText,
        rect: { x: rect.left + rect.width / 2, y: rect.top },
      });
    }, 0);
  };

  const closeSel = () => {
    setSel(null);
    window.getSelection()?.removeAllRanges();
  };

  const applyColor = async (color: HighlightColor) => {
    if (!sel) return;
    if (!user) {
      toast("Faça login para destacar versículos");
      return;
    }
    await createHl({
      version, abbrev, book_name: book.name, chapter,
      verse_number: sel.verseNumber, start_offset: sel.start, end_offset: sel.end,
      selected_text: sel.text, color,
    });
    closeSel();
    toast.success("Destaque salvo ✨");
  };

  const favoriteVerse = async () => {
    if (!sel || !data) return;
    await toggleFav({
      kind: "verse", version, abbrev, book_name: book.name, chapter,
      number: sel.verseNumber, text_snippet: sel.text || data.verses.find((v) => v.number === sel.verseNumber)?.text || null,
    });
    closeSel();
  };

  const openNoteFromSel = async () => {
    if (!sel) return;
    if (!user) { toast("Faça login para anotar"); return; }
    // Cria destaque dourado e abre dialog para editar nota
    const created = await createHl({
      version, abbrev, book_name: book.name, chapter,
      verse_number: sel.verseNumber, start_offset: sel.start, end_offset: sel.end,
      selected_text: sel.text, color: "gold", note: "",
    });
    closeSel();
    if (created) { setActiveHl(created); setNoteText(""); }
  };

  const saveNote = async () => {
    if (!activeHl) return;
    await updateHl(activeHl.id, { note: noteText.trim() || null });
    setActiveHl(null);
    toast.success("Nota salva 📝");
  };

  const deleteHl = async () => {
    if (!activeHl) return;
    await removeHl(activeHl.id);
    setActiveHl(null);
  };

  return (
    <section className={cn("rounded-lg p-4 -mx-4", themeBg[theme])}>
      <div className="sticky top-14 z-30 -mx-4 px-4 py-3 mb-5 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Button variant="ghost" size="sm" onClick={onBackToBook} className="shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="font-display text-lg md:text-xl font-semibold truncate">
              {book.name} <span className="text-primary">{chapter}</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={version} onValueChange={(v) => setVersion(v as BibleVersion)}>
              <TabsList className="h-8">
                <TabsTrigger value="nvi" className="h-6 px-2.5 text-[11px]">NVI</TabsTrigger>
                <TabsTrigger value="acf" className="h-6 px-2.5 text-[11px]">ACF</TabsTrigger>
                <TabsTrigger value="aa" className="h-6 px-2.5 text-[11px]">ARA</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              variant="ghost" size="sm" className="h-8 px-2"
              onClick={() => toggleFav({
                kind: "chapter", version, abbrev, book_name: book.name, chapter,
              })}
              aria-label="Favoritar capítulo"
              title={chapFav ? "Remover capítulo dos favoritos" : "Favoritar capítulo"}
            >
              <Star className={cn("h-3.5 w-3.5", chapFav && "fill-primary text-primary")} />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 px-2" onClick={copyChapter} aria-label="Copiar capítulo">
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-2" aria-label="Tema de leitura">
                  <Palette className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel className="text-xs">Tema de leitura</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {READER_THEMES.map((t) => (
                  <DropdownMenuItem key={t.value} onClick={() => setTheme(t.value)} className="gap-2 cursor-pointer">
                    <span className={cn("h-4 w-4 rounded-full shrink-0", t.swatch)} />
                    <span className="flex-1">{t.label}</span>
                    {theme === t.value && <Check className="h-3.5 w-3.5 text-primary" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {loading && !data && (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
        </div>
      )}

      {error && !data && (
        <div className="text-center py-10">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" onClick={fetchIt}>Tentar novamente</Button>
        </div>
      )}

      {data && (
        <article ref={articleRef} onMouseUp={handleMouseUp} onTouchEnd={handleMouseUp}>
          <ol className="space-y-3">
            {data.verses.map((v) => {
              const verseHls = getForVerse(version, abbrev, chapter, v.number);
              return (
                <li
                  key={v.number}
                  id={`v${v.number}`}
                  data-verse={v.number}
                  className="font-display text-base md:text-lg leading-relaxed scroll-mt-32"
                >
                  <sup className="text-primary text-xs font-sans font-semibold mr-1.5 align-super select-none">
                    {v.number}
                  </sup>
                  <span data-verse-text>
                    <RenderVerseText text={v.text} highlights={verseHls} onClickHl={(h) => { setActiveHl(h); setNoteText(h.note ?? ""); }} />
                  </span>
                </li>
              );
            })}
          </ol>
        </article>
      )}

      <div className="flex items-center justify-between gap-2 mt-8">
        <Button variant="outline" onClick={onPrev} disabled={chapter <= 1} className="flex-1">
          <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
        </Button>
        <Button variant="outline" onClick={onNext} disabled={chapter >= book.chapters} className="flex-1">
          Próximo <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      <p className="text-center mt-4">
        <Link to="/biblia" className="text-xs text-muted-foreground hover:text-primary">
          ← Todos os livros
        </Link>
      </p>

      {/* Floating selection menu */}
      {sel && (
        <div
          className="fixed z-50 -translate-x-1/2 -translate-y-full"
          style={{ left: sel.rect.x, top: Math.max(60, sel.rect.y - 8) }}
        >
          <div className="bg-popover text-popover-foreground border border-border rounded-full shadow-lg flex items-center gap-1 px-2 py-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => applyColor(c)}
                className={cn("h-6 w-6 rounded-full ring-1 ring-border hover:scale-110 transition-transform", HIGHLIGHT_DOT[c])}
                aria-label={`Destacar com ${c}`}
                title={`Destacar`}
              />
            ))}
            <span className="w-px h-5 bg-border mx-1" />
            <Button size="sm" variant="ghost" className="h-7 px-2" onClick={openNoteFromSel} title="Adicionar nota">
              <StickyNote className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant="ghost" className="h-7 px-2" onClick={favoriteVerse} title="Favoritar versículo">
              <Star className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Highlight detail dialog */}
      <Dialog open={!!activeHl} onOpenChange={(o) => !o && setActiveHl(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {activeHl && <>Destaque · {book.name} {chapter}:{activeHl.verse_number}</>}
            </DialogTitle>
          </DialogHeader>

          {activeHl && (
            <div className="space-y-4">
              <p className="text-sm italic p-3 rounded bg-muted/50">"{activeHl.selected_text}"</p>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Cor</p>
                <div className="flex items-center gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateHl(activeHl.id, { color: c })}
                      className={cn(
                        "h-8 w-8 rounded-full ring-1 ring-border transition-transform hover:scale-110",
                        HIGHLIGHT_DOT[c],
                        activeHl.color === c && "ring-2 ring-primary",
                      )}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Nota pessoal</p>
                <Textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Escreva uma reflexão..."
                  rows={4}
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-2 flex-row justify-between">
            <Button variant="ghost" onClick={deleteHl} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-1" /> Remover
            </Button>
            <Button onClick={saveNote}>Salvar nota</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/* Renderiza o texto do versículo com segmentos coloridos */
function RenderVerseText({
  text, highlights, onClickHl,
}: {
  text: string;
  highlights: BibleHighlight[];
  onClickHl: (h: BibleHighlight) => void;
}) {
  if (highlights.length === 0) return <>{text}</>;

  // Constrói pontos de quebra
  const points = new Set<number>([0, text.length]);
  highlights.forEach((h) => {
    points.add(Math.max(0, Math.min(text.length, h.start_offset)));
    points.add(Math.max(0, Math.min(text.length, h.end_offset)));
  });
  const sorted = Array.from(points).sort((a, b) => a - b);

  const parts: { from: number; to: number; hl: BibleHighlight | null }[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const from = sorted[i];
    const to = sorted[i + 1];
    if (from === to) continue;
    // Encontra primeiro highlight cobrindo [from,to)
    const hl = highlights.find((h) => h.start_offset <= from && h.end_offset >= to) ?? null;
    parts.push({ from, to, hl });
  }

  return (
    <>
      {parts.map((p, idx) => {
        const seg = text.slice(p.from, p.to);
        if (!p.hl) return <span key={idx}>{seg}</span>;
        return (
          <span
            key={idx}
            className={cn("rounded px-0.5 cursor-pointer transition-colors", HIGHLIGHT_BG[p.hl.color])}
            onClick={(e) => { e.stopPropagation(); onClickHl(p.hl!); }}
          >
            {seg}
          </span>
        );
      })}
    </>
  );
}
