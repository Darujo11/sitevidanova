import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Heart, Target, Eye } from "lucide-react";
import communityImage from "@/assets/community.jpg";

const values = [
  {
    icon: Heart,
    title: "Missão",
    description:
      "Levar o amor de Cristo a toda pessoa, edificando vidas através da Palavra de Deus e do serviço ao próximo.",
  },
  {
    icon: Eye,
    title: "Visão",
    description:
      "Ser uma igreja que transforma vidas e comunidades através do evangelho de Jesus Cristo.",
  },
  {
    icon: Target,
    title: "Valores",
    description:
      "Amor, Fé, Comunhão, Serviço, Integridade e Compromisso com a Palavra de Deus.",
  },
];

const About = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="sobre" className="py-20 md:py-32 bg-gradient-soft">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image */}
          <motion.div
            ref={ref}
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-card">
              <img
                src={communityImage}
                alt="Nossa comunidade"
                className="w-full aspect-square object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
            </div>
            {/* Decorative element */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary/10 rounded-2xl -z-10" />
            <div className="absolute -top-6 -left-6 w-24 h-24 bg-soft-blue/10 rounded-2xl -z-10" />
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="text-primary font-medium text-sm tracking-widest uppercase">
              Sobre Nós
            </span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-6">
              Comunidade Vida Nova Guarus
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              Somos uma família de fé, unidos pelo amor de Cristo. Nossa igreja
              nasceu do desejo de criar um espaço acolhedor onde todos possam
              experimentar o poder transformador do evangelho.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-10">
              Aqui, você encontrará um lugar para adorar, crescer na fé e servir
              ao próximo. Acreditamos que cada pessoa tem um propósito único em
              Deus, e nossa missão é ajudá-lo a descobrir e viver esse chamado.
            </p>

            {/* Mission, Vision, Values */}
            <div className="space-y-6">
              {values.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-lg text-foreground mb-1">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {item.description}
                    </p>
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
