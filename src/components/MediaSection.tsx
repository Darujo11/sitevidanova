import { motion } from "framer-motion";
import { Play, Youtube, Headphones, Calendar } from "lucide-react";
import { Button } from "./ui/button";

interface Sermon {
  id: number;
  title: string;
  speaker: string;
  date: string;
  thumbnail: string;
  videoId?: string;
}

const sermons: Sermon[] = [
  {
    id: 1,
    title: "O Poder da Fé em Tempos Difíceis",
    speaker: "Pr. João Silva",
    date: "29 Dez 2024",
    thumbnail: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=400&h=225&fit=crop",
  },
  {
    id: 2,
    title: "Vivendo em Comunhão",
    speaker: "Pr. Maria Santos",
    date: "22 Dez 2024",
    thumbnail: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=400&h=225&fit=crop",
  },
  {
    id: 3,
    title: "A Graça Transformadora",
    speaker: "Pr. João Silva",
    date: "15 Dez 2024",
    thumbnail: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400&h=225&fit=crop",
  },
];

const MediaSection = () => {
  return (
    <section id="mensagens" className="py-20 md:py-28 bg-gradient-to-b from-background to-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm uppercase tracking-[0.2em] text-primary font-medium">
            Palavra que Transforma
          </span>
          <h2 className="font-display text-4xl md:text-5xl text-foreground mt-4 mb-6">
            Últimas Mensagens
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Assista às pregações mais recentes e seja edificado pela Palavra de Deus
          </p>
        </motion.div>

        {/* Featured Video */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto mb-16"
        >
          <div className="relative group rounded-2xl overflow-hidden shadow-card bg-card">
            {/* Video Thumbnail/Placeholder */}
            <div className="relative aspect-video bg-muted">
              <img
                src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&h=675&fit=crop"
                alt="Pregação em destaque"
                className="w-full h-full object-cover"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-foreground/40 group-hover:bg-foreground/30 transition-colors duration-300" />
              
              {/* Play Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center shadow-golden group-hover:shadow-golden-hover transition-shadow">
                  <Play className="w-8 h-8 text-primary-foreground ml-1" fill="currentColor" />
                </div>
              </motion.button>

              {/* Duration Badge */}
              <div className="absolute bottom-4 right-4 bg-foreground/80 text-background px-3 py-1 rounded text-sm font-medium">
                45:32
              </div>
            </div>

            {/* Video Info */}
            <div className="p-6">
              <h3 className="font-display text-2xl text-foreground mb-2">
                Esperança que Não Decepciona
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Headphones className="w-4 h-4" />
                  Pr. João Silva
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  05 Jan 2025
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recent Sermons Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {sermons.map((sermon, index) => (
            <motion.div
              key={sermon.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <div className="bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 border border-border/50 hover:border-primary/30">
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={sermon.thumbnail}
                    alt={sermon.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/10 transition-colors" />
                  
                  {/* Play Icon */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center">
                      <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h4 className="font-display text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {sermon.title}
                  </h4>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{sermon.speaker}</span>
                    <span>{sermon.date}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center"
        >
          <Button
            variant="outline"
            size="lg"
            className="group border-primary/30 hover:border-primary hover:bg-primary/5"
          >
            <Youtube className="w-5 h-5 mr-2 text-primary" />
            Ver Mais no YouTube
            <motion.span
              className="ml-2"
              initial={{ x: 0 }}
              whileHover={{ x: 4 }}
            >
              →
            </motion.span>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default MediaSection;
