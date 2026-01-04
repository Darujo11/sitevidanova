import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Baby, Users, Music, Heart, User, BookOpen } from "lucide-react";

const ministries = [
  {
    icon: Baby,
    title: "Ministério Infantil",
    description:
      "Cuidando e ensinando nossas crianças no caminho do Senhor com amor e dedicação.",
    color: "bg-soft-blue/10 text-soft-blue",
  },
  {
    icon: Users,
    title: "Ministério de Jovens",
    description:
      "Edificando a juventude através de encontros, estudos bíblicos e comunhão.",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Music,
    title: "Ministério de Louvor",
    description:
      "Conduzindo a igreja em adoração através da música que toca corações.",
    color: "bg-golden-light/30 text-primary",
  },
  {
    icon: Heart,
    title: "Ministério de Mulheres",
    description:
      "Fortalecendo as mulheres na fé, no amor e no serviço ao Reino.",
    color: "bg-destructive/10 text-destructive",
  },
  {
    icon: User,
    title: "Ministério de Homens",
    description:
      "Formando homens de Deus, líderes no lar, na igreja e na sociedade.",
    color: "bg-muted text-muted-foreground",
  },
  {
    icon: BookOpen,
    title: "Escola Bíblica",
    description:
      "Aprofundamento nas Escrituras para crescimento espiritual de toda a família.",
    color: "bg-accent text-accent-foreground",
  },
];

const Ministries = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="ministerios" className="py-20 md:py-32 bg-gradient-soft">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-primary font-medium text-sm tracking-widest uppercase">
            Ministérios
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-6">
            Sirva com Seus Dons
          </h2>
          <p className="text-muted-foreground text-lg">
            Cada membro tem um papel especial em nossa comunidade. Descubra onde
            você pode servir e fazer a diferença.
          </p>
        </motion.div>

        {/* Ministries Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ministries.map((ministry, index) => (
            <motion.div
              key={ministry.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              className="group bg-card border border-border rounded-2xl p-8 transition-all duration-300 hover:shadow-card hover:border-primary/30"
            >
              <div
                className={`w-14 h-14 rounded-xl ${ministry.color} flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110`}
              >
                <ministry.icon className="w-7 h-7" />
              </div>

              <h3 className="font-display font-semibold text-xl text-foreground mb-3">
                {ministry.title}
              </h3>

              <p className="text-muted-foreground leading-relaxed">
                {ministry.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Ministries;
