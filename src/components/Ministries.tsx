import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { Baby, Users, Music, Heart, User, BookOpen, Play } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const fallback = {
  eyebrow: "Ministérios",
  title: "Sirva com Seus Dons",
  subtitle: "Cada membro tem um papel especial em nossa comunidade. Descubra onde você pode servir e fazer a diferença.",
  m1_title: "Ministério Infantil",
  m1_desc: "Cuidando e ensinando nossas crianças no caminho do Senhor com amor e dedicação.",
  m2_title: "Ministério de Jovens",
  m2_desc: "Edificando a juventude através de encontros, estudos bíblicos e comunhão.",
  m3_title: "Ministério de Louvor",
  m3_desc: "Conduzindo a igreja em adoração através da música que toca corações.",
  m4_title: "Ministério de Mulheres",
  m4_desc: "Fortalecendo as mulheres na fé, no amor e no serviço ao Reino.",
  m5_title: "Ministério de Homens",
  m5_desc: "Formando homens de Deus, líderes no lar, na igreja e na sociedade.",
  m6_title: "Escola Bíblica",
  m6_desc: "Aprofundamento nas Escrituras para crescimento espiritual de toda a família.",
};

const icons = [Baby, Users, Music, Heart, User, BookOpen];
const colors = [
  "bg-soft-blue/10 text-soft-blue",
  "bg-primary/10 text-primary",
  "bg-golden-light/30 text-primary",
  "bg-destructive/10 text-destructive",
  "bg-muted text-muted-foreground",
  "bg-accent text-accent-foreground",
];

const covers: Record<number, string> = {
  1: "/infantil-capa.jpg",
  2: "/teen.jpg",
};

const videos: Record<number, { src: string; label: string }[]> = {
  1: [{ src: "/ministerio-infantil/infantil2.mp4", label: "Infantil" }],
  2: [
    { src: "/ministerio-jovens/jovem.mp4", label: "Jovens" },
    { src: "/ministerio-jovens/teen.mp4", label: "Teens" },
    { src: "/ministerio-jovens/video-jovem.mp4", label: "Jovens" },
  ],
};

interface MinistriesProps { data?: typeof fallback }

const Ministries = ({ data }: MinistriesProps) => {
  const fetched = useSiteContent("ministries", fallback);
  const c = data ?? fetched;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [openMinistry, setOpenMinistry] = useState<number | null>(null);

  const ministries = [1, 2, 3, 4, 5, 6].map((i) => ({
    id: i,
    icon: icons[i - 1],
    title: (c as any)[`m${i}_title`],
    description: (c as any)[`m${i}_desc`],
    color: colors[i - 1],
    cover: covers[i],
    videos: videos[i],
  }));

  const activeMinistry = ministries.find((m) => m.id === openMinistry);

  return (
    <section id="ministerios" className="py-16 md:py-32 bg-gradient-soft">
      <div className="container mx-auto px-4">
        <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="text-primary font-medium text-xs sm:text-sm tracking-widest uppercase">{c.eyebrow}</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mt-3 sm:mt-4 mb-5 sm:mb-6">{c.title}</h2>
          <p className="text-muted-foreground text-base sm:text-lg">{c.subtitle}</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {ministries.map((ministry, index) => {
            const clickable = !!ministry.videos;
            return (
              <motion.div
                key={ministry.id}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                onClick={clickable ? () => setOpenMinistry(ministry.id) : undefined}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                onKeyDown={clickable ? (e) => { if (e.key === "Enter") setOpenMinistry(ministry.id); } : undefined}
                className={`group relative bg-card border border-border rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-card hover:border-primary/30 ${clickable ? "cursor-pointer" : ""}`}
              >
                {ministry.cover && (
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={ministry.cover}
                      alt={ministry.title}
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
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl ${ministry.color} flex items-center justify-center mb-5 md:mb-6 transition-transform duration-300 group-hover:scale-110`}>
                    <ministry.icon className="w-6 h-6 md:w-7 md:h-7" />
                  </div>
                  <h3 className="font-display font-semibold text-lg md:text-xl text-foreground mb-2 md:mb-3">{ministry.title}</h3>
                  <p className="text-muted-foreground text-sm md:text-base leading-relaxed">{ministry.description}</p>
                  {clickable && (
                    <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-primary">
                      <Play className="w-4 h-4 fill-primary" /> {ministry.videos!.length > 1 ? "Assistir vídeos" : "Assistir vídeo"}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Dialog open={!!activeMinistry} onOpenChange={(open) => !open && setOpenMinistry(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">{activeMinistry?.title}</DialogTitle>
          </DialogHeader>
          <div className={`grid gap-6 ${(activeMinistry?.videos?.length ?? 0) > 1 ? "sm:grid-cols-2" : ""}`}>
            {activeMinistry?.videos?.map((video) => (
              <div key={video.src} className="space-y-2">
                <video
                  src={video.src}
                  controls
                  preload="metadata"
                  playsInline
                  className="w-full rounded-xl bg-black aspect-[9/16] object-cover"
                />
                {activeMinistry.videos!.length > 1 && (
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
