import { motion } from "framer-motion";
import { BookOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCurrentVerse } from "@/lib/bible/use-current-verse";
import { useBibleVersion } from "@/lib/bible/use-version";
import { Skeleton } from "@/components/ui/skeleton";

const VERSION_LABEL: Record<string, string> = { nvi: "NVI", acf: "ACF", aa: "ARA" };

const DailyVerse = () => {
  const { verse, text, loading } = useCurrentVerse();
  const { version } = useBibleVersion();

  return (
    <section className="py-16 md:py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 via-background to-background" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6"
          >
            <BookOpen className="w-8 h-8 text-primary" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-sm uppercase tracking-[0.2em] text-primary font-medium mb-6"
          >
            Versículo do Dia
          </motion.p>

          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            <span className="hidden md:inline absolute -top-4 -left-2 md:-left-8 text-6xl md:text-8xl text-primary/10 font-display leading-none">"</span>

            {loading || !text ? (
              <div className="px-2 md:px-12 space-y-3">
                <Skeleton className="h-6 md:h-8 w-full" />
                <Skeleton className="h-6 md:h-8 w-5/6 mx-auto" />
                <Skeleton className="h-6 md:h-8 w-4/6 mx-auto" />
              </div>
            ) : (
              <p className="font-display text-xl sm:text-2xl md:text-3xl lg:text-4xl text-foreground leading-relaxed italic px-2 md:px-12">
                {text}
              </p>
            )}

            <span className="hidden md:inline absolute -bottom-8 -right-2 md:-right-8 text-6xl md:text-8xl text-primary/10 font-display leading-none rotate-180">"</span>
          </motion.blockquote>

          <motion.cite
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="block mt-8 text-lg md:text-xl font-display text-primary not-italic"
          >
            — {verse?.ref ?? ""} {verse && <span className="text-xs text-muted-foreground ml-2 align-middle">{VERSION_LABEL[version]}</span>}
          </motion.cite>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-8 mx-auto w-24 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/biblia"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium shadow-golden hover:shadow-golden-hover hover:-translate-y-0.5 transition-all"
            >
              <BookOpen className="w-4 h-4" /> Ler a Bíblia completa
            </Link>
            <Link
              to="/palavra-do-dia"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium text-sm transition-colors"
            >
              Ver todas as palavras <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default DailyVerse;
