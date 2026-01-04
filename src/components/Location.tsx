import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { MapPin, Navigation, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const Location = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const address = "Av. Carlos Chebabe, 566 - Guarus, Campos dos Goytacazes - RJ";
  const mapsUrl = "https://maps.app.goo.gl/ip2P8wByGHYrQ3pUA";

  return (
    <section id="localizacao" className="py-20 md:py-32 bg-background">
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
            Localização
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-6">
            Venha nos Conhecer
          </h2>
          <p className="text-muted-foreground text-lg">
            Estamos esperando por você! Nossa igreja está de portas abertas para
            receber sua família.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="rounded-2xl overflow-hidden shadow-card h-[400px]"
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d920.6661774890858!2d-41.31956263042966!3d-21.750722598636645!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xbdd5d04f8a59c5%3A0x96c26a98e28e6d77!2sIgreja%20Comunidade%20Vida%20Nova%20Guarus!5e0!3m2!1spt-BR!2sbr!4v1704389200000!5m2!1spt-BR!2sbr"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Localização da Igreja Comunidade Vida Nova Guarus"
            />
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-8"
          >
            {/* Address Card */}
            <div className="bg-card border border-border rounded-2xl p-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    Endereço
                  </h3>
                  <p className="text-muted-foreground">
                    {address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    Horário Principal
                  </h3>
                  <p className="text-muted-foreground">
                    Domingos às 19h30
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-golden"
                onClick={() => window.open(mapsUrl, "_blank")}
              >
                <Navigation className="w-5 h-5 mr-2" />
                Como Chegar
              </Button>
            </div>

            {/* Welcoming Message */}
            <div className="bg-primary/5 rounded-2xl p-8 border border-primary/10">
              <p className="text-foreground font-display text-xl italic leading-relaxed">
                "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos
                aliviarei."
              </p>
              <p className="text-primary mt-4 font-medium">— Mateus 11:28</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Location;
