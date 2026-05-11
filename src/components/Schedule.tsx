import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Clock, Calendar, Star } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";

const fallback = {
  eyebrow: "Programação",
  title: "Nossos Cultos",
  subtitle: "Venha adorar conosco! Temos programação para toda a família durante a semana.",
  item1_day: "Domingo",
  item1_time: "19h30",
  item1_title: "Culto de Celebração",
  item1_desc: "Nosso culto principal com louvor, palavra e comunhão.",
  item2_day: "Quarta-feira",
  item2_time: "19h30",
  item2_title: "Estudo Bíblico",
  item2_desc: "Aprofundamento na Palavra de Deus e momento de oração.",
  note: "* Os horários podem sofrer alterações em datas especiais. Acompanhe nossas redes sociais.",
};

interface ScheduleProps { data?: typeof fallback }

const Schedule = ({ data }: ScheduleProps) => {
  const fetched = useSiteContent("schedule", fallback);
  const c = data ?? fetched;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const items = [
    { day: c.item1_day, time: c.item1_time, title: c.item1_title, description: c.item1_desc, featured: true },
    { day: c.item2_day, time: c.item2_time, title: c.item2_title, description: c.item2_desc, featured: false },
  ];

  return (
    <section id="cultos" className="py-16 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="text-primary font-medium text-xs sm:text-sm tracking-widest uppercase">{c.eyebrow}</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mt-3 sm:mt-4 mb-5 sm:mb-6">{c.title}</h2>
          <p className="text-muted-foreground text-base sm:text-lg">{c.subtitle}</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 max-w-2xl mx-auto">
          {items.map((item, index) => (
            <motion.div key={index} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }} className={`relative rounded-2xl p-6 transition-all duration-300 hover:shadow-card ${item.featured ? "bg-primary text-primary-foreground shadow-golden" : "bg-card border border-border hover:border-primary/30"}`}>
              {item.featured && (
                <div className="absolute -top-2 right-3 bg-golden-light text-warm-brown text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3" /> Destaque
                </div>
              )}
              <div className={`flex items-center gap-2 mb-3 sm:mb-4 ${item.featured ? "text-primary-foreground/80" : "text-primary"}`}>
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">{item.day}</span>
              </div>
              <div className={`flex items-center gap-2 mb-3 sm:mb-4 ${item.featured ? "text-primary-foreground" : "text-foreground"}`}>
                <Clock className="w-5 h-5" />
                <span className="text-3xl font-display font-bold">{item.time}</span>
              </div>
              <h3 className={`font-display font-semibold text-lg mb-2 ${item.featured ? "text-primary-foreground" : "text-foreground"}`}>{item.title}</h3>
              <p className={`text-sm ${item.featured ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{item.description}</p>
            </motion.div>
          ))}
        </div>
        <motion.p initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : {}} transition={{ duration: 0.5, delay: 0.8 }} className="text-center text-muted-foreground mt-10 md:mt-12 text-xs sm:text-sm px-2">
          {c.note}
        </motion.p>
      </div>
    </section>
  );
};

export default Schedule;
export { fallback as scheduleFallback };
