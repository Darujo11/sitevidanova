import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Clock, Calendar, Star } from "lucide-react";

const scheduleItems = [
  {
    day: "Domingo",
    time: "18h00",
    title: "Culto de Celebração",
    description: "Nosso culto principal com louvor, palavra e comunhão.",
    featured: true,
  },
  {
    day: "Quarta-feira",
    time: "19h30",
    title: "Estudo Bíblico",
    description: "Aprofundamento na Palavra de Deus.",
    featured: false,
  },
  {
    day: "Sexta-feira",
    time: "19h30",
    title: "Culto de Oração",
    description: "Momento de busca e intercessão.",
    featured: false,
  },
  {
    day: "Sábado",
    time: "16h00",
    title: "Encontro de Jovens",
    description: "Comunhão e edificação para a juventude.",
    featured: false,
  },
];

const Schedule = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="cultos" className="py-20 md:py-32 bg-background">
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
            Programação
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-6">
            Nossos Cultos
          </h2>
          <p className="text-muted-foreground text-lg">
            Venha adorar conosco! Temos programação para toda a família durante
            a semana.
          </p>
        </motion.div>

        {/* Schedule Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {scheduleItems.map((item, index) => (
            <motion.div
              key={item.day}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              className={`relative rounded-2xl p-6 transition-all duration-300 hover:shadow-card ${
                item.featured
                  ? "bg-primary text-primary-foreground shadow-golden"
                  : "bg-card border border-border hover:border-primary/30"
              }`}
            >
              {item.featured && (
                <div className="absolute -top-3 right-4 bg-golden-light text-warm-brown text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  Destaque
                </div>
              )}

              <div
                className={`flex items-center gap-2 mb-4 ${
                  item.featured ? "text-primary-foreground/80" : "text-primary"
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">{item.day}</span>
              </div>

              <div
                className={`flex items-center gap-2 mb-4 ${
                  item.featured ? "text-primary-foreground" : "text-foreground"
                }`}
              >
                <Clock className="w-5 h-5" />
                <span className="text-2xl font-display font-bold">
                  {item.time}
                </span>
              </div>

              <h3
                className={`font-display font-semibold text-lg mb-2 ${
                  item.featured ? "text-primary-foreground" : "text-foreground"
                }`}
              >
                {item.title}
              </h3>

              <p
                className={`text-sm ${
                  item.featured
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground"
                }`}
              >
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="text-center text-muted-foreground mt-12 text-sm"
        >
          * Os horários podem sofrer alterações em datas especiais.
          Acompanhe nossas redes sociais.
        </motion.p>
      </div>
    </section>
  );
};

export default Schedule;
