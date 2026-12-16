import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Heart, Target, Eye } from "lucide-react";
import communityImage from "@/assets/community.webp";
import { useSiteContent } from "@/hooks/useSiteContent";

const fallback = {
  eyebrow: "Sobre Nós",
  title: "Comunidade Vida Nova Guarus",
  paragraph1: "Somos uma família de fé, unidos pelo amor de Cristo. Nossa igreja nasceu do desejo de criar um espaço acolhedor onde todos possam experimentar o poder transformador do evangelho.",
  paragraph2: "Aqui, você encontrará um lugar para adorar, crescer na fé e servir ao próximo. Acreditamos que cada pessoa tem um propósito único em Deus, e nossa missão é ajudá-lo a descobrir e viver esse chamado.",
  mission_title: "Missão",
  mission_text: "Levar o amor de Cristo a toda pessoa, edificando vidas através da Palavra de Deus e do serviço ao próximo.",
  vision_title: "Visão",
  vision_text: "Ser uma igreja que transforma vidas e comunidades através do evangelho de Jesus Cristo.",
  values_title: "Valores",
  values_text: "Amor, Fé, Comunhão, Serviço, Integridade e Compromisso com a Palavra de Deus.",
  image_url: "",
};

interface AboutProps { data?: typeof fallback }

const About = ({ data }: AboutProps) => {
  const fetched = useSiteContent("about", fallback);
  const c = data ?? fetched;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const values = [
    { icon: Heart, title: c.mission_title, description: c.mission_text },
    { icon: Eye, title: c.vision_title, description: c.vision_text },
    { icon: Target, title: c.values_title, description: c.values_text },
  ];

  return (
    <section id="sobre" className="py-16 md:py-32 bg-gradient-soft">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center">
          <motion.div ref={ref} initial={{ opacity: 0, x: -50 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8 }} className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-card">
              <img src={c.image_url || communityImage} alt="Nossa comunidade" loading="lazy" decoding="async" className="w-full aspect-[4/3] sm:aspect-square object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
            </div>
            <div className="hidden sm:block absolute -bottom-6 -right-6 w-32 h-32 bg-primary/10 rounded-2xl -z-10" />
            <div className="hidden sm:block absolute -top-6 -left-6 w-24 h-24 bg-soft-blue/10 rounded-2xl -z-10" />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 50 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8, delay: 0.2 }}>
            <span className="text-primary font-medium text-sm tracking-widest uppercase">{c.eyebrow}</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-5 sm:mb-6">{c.title}</h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-5 sm:mb-6">{c.paragraph1}</p>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-8 sm:mb-10">{c.paragraph2}</p>
            <div className="space-y-6">
              {values.map((item, index) => (
                <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }} className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-lg text-foreground mb-1">{item.title}</h3>
                    <p className="text-muted-foreground text-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;
export { fallback as aboutFallback };
