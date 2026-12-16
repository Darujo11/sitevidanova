import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MINISTRY_COLORS, ministryIcon, usePublishedMinistries, type Ministry } from "@/lib/ministries";

// Só o cabeçalho da seção fica em site_content; a lista vem da tabela `ministries`
// (painel → Ministérios).
const fallback = {
  eyebrow: "Ministérios",
  title: "Sirva com Seus Dons",
  subtitle: "Cada membro tem um papel especial em nossa comunidade. Descubra onde você pode servir e fazer a diferença.",
};

interface MinistriesProps {
  data?: typeof fallback;
  /** Lista usada na pré-visualização do painel, no lugar da do banco. */
  items?: Ministry[];
}

const Ministries = ({ data, items }: MinistriesProps) => {
  const fetched = useSiteContent("ministries", fallback);
  const c = data ?? fetched;
  const loaded = usePublishedMinistries();
  const ministries = items ?? loaded;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [openId, setOpenId] = useState<string | null>(null);

  const active = ministries?.find((m) => m.id === openId);

  if (ministries && ministries.length === 0) return null;

  return (
    <section id="ministerios" className="py-16 md:py-32 bg-gradient-soft">
      <div className="container mx-auto px-4">
        <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="text-primary font-medium text-xs sm:text-sm tracking-widest uppercase">{c.eyebrow}</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mt-3 sm:mt-4 mb-5 sm:mb-6">{c.title}</h2>
          <p className="text-muted-foreground text-base sm:text-lg">{c.subtitle}</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {!ministries &&
            [0, 1, 2].map((i) => (
              <div key={i} className="h-56 rounded-2xl border border-border bg-card/60 animate-pulse" />
            ))}
          {ministries?.map((ministry, index) => {
            const Icon = ministryIcon(ministry.icon);
            const clickable = ministry.videos.length > 0;
            return (
              <motion.div
                key={ministry.id}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.2 + Math.min(index, 8) * 0.1 }}
                onClick={clickable ? () => setOpenId(ministry.id) : undefined}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                onKeyDown={clickable ? (e) => { if (e.key === "Enter") setOpenId(ministry.id); } : undefined}
                className={`group relative bg-card border border-border rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-card hover:border-primary/30 ${clickable ? "cursor-pointer" : ""}`}
              >
                {ministry.cover_url && (
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={ministry.cover_url}
                      alt={ministry.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
                    {clickable && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-90 group-hover:scale-100">
                          <Play className="w-6 h-6 text-primary fill-primary ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div className="p-6 md:p-8">
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl ${MINISTRY_COLORS[index % MINISTRY_COLORS.length]} flex items-center justify-center mb-5 md:mb-6 transition-transform duration-300 group-hover:scale-110`}>
                    <Icon className="w-6 h-6 md:w-7 md:h-7" />
                  </div>
                  <h3 className="font-display font-semibold text-lg md:text-xl text-foreground mb-2 md:mb-3">{ministry.title}</h3>
                  <p className="text-muted-foreground text-sm md:text-base leading-relaxed whitespace-pre-line">{ministry.description}</p>
                  {clickable && (
                    <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-primary">
                      <Play className="w-4 h-4 fill-primary" /> {ministry.videos.length > 1 ? "Assistir vídeos" : "Assistir vídeo"}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Dialog open={!!active} onOpenChange={(open) => !open && setOpenId(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">{active?.title}</DialogTitle>
          </DialogHeader>
          <div className={`grid gap-6 ${(active?.videos.length ?? 0) > 1 ? "sm:grid-cols-2" : ""}`}>
            {active?.videos.map((video, i) => (
              <div key={`${video.url}-${i}`} className="space-y-2">
                <video
                  src={video.url}
                  controls
                  preload="metadata"
                  playsInline
                  className="w-full rounded-xl bg-black aspect-[9/16] object-cover"
                />
                {active.videos.length > 1 && video.label && (
                  <p className="text-center text-sm font-medium text-muted-foreground">{video.label}</p>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Ministries;
export { fallback as ministriesFallback };
