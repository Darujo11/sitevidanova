import { motion } from "framer-motion";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { isSafeLink, sectionAnchor, type CustomSection as Section, type SectionImage } from "@/lib/customSections";

const BG: Record<Section["background"], string> = {
  light: "bg-background",
  soft: "bg-gradient-soft",
  dark: "bg-warm-brown text-white",
};

const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6 },
};

const Placeholder = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center justify-center rounded-2xl bg-muted text-muted-foreground", className)}>
    <ImageIcon className="w-10 h-10 opacity-50" />
  </div>
);

const CtaButton = ({ s, onDark }: { s: Section; onDark: boolean }) => {
  if (!s.button_label || !s.button_url || !isSafeLink(s.button_url)) return null;
  const external = /^https?:\/\//i.test(s.button_url);
  return (
    <Button
      asChild
      size="lg"
      className={cn(
        "mt-8 font-semibold",
        onDark
          ? "bg-golden hover:bg-golden-light text-warm-brown"
          : "bg-primary hover:bg-primary/90 text-primary-foreground",
      )}
    >
      <a href={s.button_url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {s.button_label}
      </a>
    </Button>
  );
};

const TextBlock = ({ s, center, onDark }: { s: Section; center?: boolean; onDark: boolean }) => (
  <div className={cn(center && "text-center max-w-3xl mx-auto")}>
    {s.subtitle && (
      <span className={cn("font-medium text-xs sm:text-sm tracking-widest uppercase", onDark ? "text-golden" : "text-primary")}>
        {s.subtitle}
      </span>
    )}
    {s.title && (
      <h2
        className={cn(
          "font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-5 sm:mb-6",
          onDark ? "text-white" : "text-foreground",
        )}
      >
        {s.title}
      </h2>
    )}
    {s.body && (
      <p
        className={cn(
          "text-base sm:text-lg leading-relaxed whitespace-pre-line",
          onDark ? "text-white/85" : "text-muted-foreground",
        )}
      >
        {s.body}
      </p>
    )}
    <CtaButton s={s} onDark={onDark} />
  </div>
);

const Caption = ({ text, onDark }: { text: string; onDark: boolean }) =>
  text ? (
    <p className={cn("mt-2 text-sm text-center", onDark ? "text-white/75" : "text-muted-foreground")}>{text}</p>
  ) : null;

interface Props {
  section: Section;
  /** Na pré-visualização do painel não anima (as fotos aparecem na hora). */
  preview?: boolean;
}

const CustomSection = ({ section: s, preview }: Props) => {
  const [zoom, setZoom] = useState<SectionImage | null>(null);
  const onDark = s.background === "dark";
  const first = s.images[0];
  const anim = preview ? {} : reveal;

  if (s.layout === "banner") {
    return (
      <section id={sectionAnchor(s)} className="relative min-h-[60vh] flex items-center overflow-hidden scroll-mt-20">
        <div className="absolute inset-0">
          {first ? (
            <img src={first.url} alt={first.caption || s.title} loading="lazy" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-warm-brown" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/75" />
        </div>
        <motion.div {...anim} className="relative z-10 container mx-auto px-4 py-20">
          <TextBlock s={s} center onDark />
        </motion.div>
      </section>
    );
  }

  return (
    <section id={sectionAnchor(s)} className={cn("py-16 md:py-28 scroll-mt-20", BG[s.background])}>
      <div className="container mx-auto px-4">
        {(s.layout === "image-left" || s.layout === "image-right") && (
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <motion.div {...anim} className={cn(s.layout === "image-right" && "lg:order-2")}>
              {first ? (
                <figure>
                  <img
                    src={first.url}
                    alt={first.caption || s.title}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover rounded-2xl shadow-card"
                  />
                  <Caption text={first.caption} onDark={onDark} />
                </figure>
              ) : (
                <Placeholder className="w-full aspect-[4/3]" />
              )}
            </motion.div>
            <motion.div {...anim}>
              <TextBlock s={s} onDark={onDark} />
            </motion.div>
          </div>
        )}

        {s.layout === "text" && (
          <motion.div {...anim}>
            <TextBlock s={s} center onDark={onDark} />
          </motion.div>
        )}

        {(s.layout === "gallery" || s.layout === "carousel") && (
          <>
            <motion.div {...anim} className="mb-10 md:mb-14">
              <TextBlock s={s} center onDark={onDark} />
            </motion.div>

            {s.images.length === 0 && <Placeholder className="w-full max-w-3xl mx-auto aspect-[16/9]" />}

            {s.layout === "gallery" && s.images.length > 0 && (
              <div
                className={cn(
                  "grid gap-4 md:gap-6",
                  s.images.length === 1 ? "max-w-3xl mx-auto" : "grid-cols-2",
                  s.images.length >= 3 && "md:grid-cols-3",
                )}
              >
                {s.images.map((img, i) => (
                  <motion.figure key={`${img.url}-${i}`} {...anim}>
                    <button
                      type="button"
                      onClick={() => setZoom(img)}
                      className="block w-full overflow-hidden rounded-xl group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label={img.caption ? `Ampliar: ${img.caption}` : "Ampliar foto"}
                    >
                      <img
                        src={img.url}
                        alt={img.caption || s.title}
                        loading="lazy"
                        className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                    <Caption text={img.caption} onDark={onDark} />
                  </motion.figure>
                ))}
              </div>
            )}

            {s.layout === "carousel" && s.images.length > 0 && (
              <motion.div {...anim} className="max-w-4xl mx-auto px-10 sm:px-14">
                <Carousel opts={{ loop: s.images.length > 1 }}>
                  <CarouselContent>
                    {s.images.map((img, i) => (
                      <CarouselItem key={`${img.url}-${i}`}>
                        <figure>
                          <img
                            src={img.url}
                            alt={img.caption || s.title}
                            loading="lazy"
                            className="w-full aspect-[16/9] object-cover rounded-2xl"
                          />
                          <Caption text={img.caption} onDark={onDark} />
                        </figure>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  {s.images.length > 1 && (
                    <>
                      <CarouselPrevious />
                      <CarouselNext />
                    </>
                  )}
                </Carousel>
              </motion.div>
            )}
          </>
        )}
      </div>

      <Dialog open={!!zoom} onOpenChange={(open) => !open && setZoom(null)}>
        <DialogContent className="max-w-5xl p-2 bg-black border-0">
          <DialogTitle className="sr-only">{zoom?.caption || s.title || "Foto"}</DialogTitle>
          {zoom && <img src={zoom.url} alt={zoom.caption || s.title} className="w-full max-h-[85vh] object-contain rounded" />}
          {zoom?.caption && <p className="text-center text-white/80 text-sm pb-2">{zoom.caption}</p>}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default CustomSection;
