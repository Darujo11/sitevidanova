import { motion } from "framer-motion";
import { ChevronDown, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-worship.jpg";
import ParticlesBackground from "./ParticlesBackground";

const Hero = () => {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background Image with Enhanced Overlay */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Culto de adoração"
          className="w-full h-full object-cover scale-105"
        />
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
        {/* Vignette effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
        {/* Golden accent gradient at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/90 to-transparent" />
      </div>

      {/* Floating Light Particles */}
      <ParticlesBackground />

      {/* Decorative Elements */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-transparent via-golden/50 to-transparent z-20" />

      {/* Content */}
      <div className="relative z-20 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          {/* Bible Verse */}
          <motion.div
            className="inline-flex items-center gap-2 mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="w-8 h-px bg-golden/60" />
            <p className="text-golden text-sm md:text-base font-medium tracking-[0.2em] uppercase">
              "Eis que faço novas todas as coisas" — Apocalipse 21:5
            </p>
            <span className="w-8 h-px bg-golden/60" />
          </motion.div>

          {/* Main Title */}
          <motion.h1
            className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-hero"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            Uma Igreja para Viver o{" "}
            <span className="text-gradient-golden">Novo de Deus</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-lg md:text-xl text-white/90 mb-12 max-w-2xl mx-auto leading-relaxed drop-shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Seja bem-vindo à Comunidade Vida Nova Guarus. Um lugar de fé,
            acolhimento e transformação onde você é família.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Button
              size="lg"
              onClick={() => scrollToSection("#localizacao")}
              className="bg-golden hover:bg-golden-light text-warm-brown text-lg px-8 py-6 font-semibold shadow-golden hover:shadow-golden-hover transition-all duration-300 hover:-translate-y-0.5"
            >
              Venha nos Visitar
            </Button>
            <Button
              size="lg"
              onClick={() => scrollToSection("#cultos")}
              className="bg-white/15 border-2 border-white/70 text-white hover:bg-white/25 hover:border-white backdrop-blur-md text-lg px-8 py-6 font-semibold shadow-lg transition-all duration-300 hover:-translate-y-0.5"
            >
              <Play className="w-5 h-5 mr-1" />
              Ver Programação
            </Button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-white/50 text-xs uppercase tracking-widest">Explore</span>
          <ChevronDown className="w-6 h-6 text-white/60" />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
