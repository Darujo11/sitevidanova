import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { MapPin, Navigation, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import mapImage from "@/assets/map-location.webp";
import { useSiteContent } from "@/hooks/useSiteContent";

const fallback = {
  eyebrow: "Localização",
  title: "Venha nos Conhecer",
  subtitle: "Estamos esperando por você! Nossa igreja está de portas abertas para receber sua família.",
  address: "Av. Carlos Chebabe, 566 - Guarus, Campos dos Goytacazes - RJ",
  maps_url: "https://maps.app.goo.gl/FE9ej7S36nPnmv9E7",
  schedule_text: "Domingos às 19h30",
  verse: '"Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei."',
  verse_ref: "— Mateus 11:28",
  map_image_url: "",
};

interface LocationProps { data?: typeof fallback }

const Location = ({ data }: LocationProps) => {
  const fetched = useSiteContent("location", fallback);
  const c = data ?? fetched;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="localizacao" className="py-16 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="text-primary font-medium text-xs sm:text-sm tracking-widest uppercase">{c.eyebrow}</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mt-3 sm:mt-4 mb-5 sm:mb-6">{c.title}</h2>
          <p className="text-muted-foreground text-base sm:text-lg">{c.subtitle}</p>
        </motion.div>
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8 }} className="rounded-2xl overflow-hidden shadow-card h-64 sm:h-80 lg:h-[400px] relative group cursor-pointer" onClick={() => window.open(c.maps_url, "_blank")}>
            <img src={c.map_image_url || mapImage} alt="Localização da Igreja" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
              <div className="bg-white/90 backdrop-blur-sm rounded-full p-4 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                <Navigation className="w-8 h-8 text-primary" />
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 50 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8, delay: 0.2 }} className="space-y-8">
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <div className="flex items-start gap-4 mb-5 sm:mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">Endereço</h3>
                  <p className="text-muted-foreground text-sm sm:text-base">{c.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-4 mb-6 sm:mb-8">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">Horário Principal</h3>
                  <p className="text-muted-foreground text-sm sm:text-base">{c.schedule_text}</p>
                </div>
              </div>
              <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-golden" onClick={() => window.open(c.maps_url, "_blank")}>
                <Navigation className="w-5 h-5 mr-2" /> Como Chegar
              </Button>
            </div>
            <div className="bg-primary/5 rounded-2xl p-6 md:p-8 border border-primary/10">
              <p className="text-foreground font-display text-lg md:text-xl italic leading-relaxed">{c.verse}</p>
              <p className="text-primary mt-3 sm:mt-4 font-medium text-sm sm:text-base">{c.verse_ref}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Location;
export { fallback as locationFallback };
