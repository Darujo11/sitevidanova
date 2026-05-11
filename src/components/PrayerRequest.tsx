import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Send, Shield, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { useToast } from "@/hooks/use-toast";

const PHONE_NUMBER = "5522999770291";

const PrayerRequest = () => {
  const [name, setName] = useState("");
  const [prayerType, setPrayerType] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const prayerTypes = [
    "Saúde",
    "Família",
    "Trabalho",
    "Restauração",
    "Gratidão",
    "Outro",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || trimmedName.length > 100) {
      toast({
        title: "Nome inválido",
        description: "Por favor, insira um nome válido (até 100 caracteres).",
        variant: "destructive",
      });
      return;
    }

    if (!prayerType) {
      toast({
        title: "Selecione um motivo",
        description: "Por favor, selecione um motivo de oração.",
        variant: "destructive",
      });
      return;
    }

    if (!trimmedMessage || trimmedMessage.length > 1000) {
      toast({
        title: "Pedido inválido",
        description: "Por favor, descreva seu pedido (até 1000 caracteres).",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    // Build WhatsApp message
    const whatsappMessage = encodeURIComponent(
      `🙏 *Pedido de Oração*\n\n` +
      `*Nome:* ${trimmedName}\n` +
      `*Motivo:* ${prayerType}\n\n` +
      `*Pedido:*\n${trimmedMessage}\n\n` +
      `_Enviado pelo site da Igreja Comunidade Vida Nova Guarus_`
    );

    const whatsappUrl = `https://wa.me/${PHONE_NUMBER}?text=${whatsappMessage}`;

    // Open WhatsApp
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    // Reset form
    setName("");
    setPrayerType("");
    setMessage("");
    setIsSubmitting(false);

    toast({
      title: "Redirecionando para o WhatsApp",
      description: "Envie a mensagem para concluir seu pedido de oração.",
    });
  };

  return (
    <section id="oracao" className="py-16 md:py-28 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/30 via-background to-background" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      
      {/* Decorative circles */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-48 h-48 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6"
            >
              <Heart className="w-8 h-8 text-primary" />
            </motion.div>

            <span className="block text-sm uppercase tracking-[0.2em] text-primary font-medium mb-4">
              Estamos Aqui por Você
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground mb-5 sm:mb-6">
              Pedido de Oração
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
              Compartilhe seu coração conosco. Nossa equipe de intercessores está pronta 
              para orar por você com amor e dedicação. Seu pedido será tratado com total 
              sigilo e respeito.
            </p>
          </motion.div>

          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden"
          >
            {/* Privacy Badge */}
            <div className="bg-secondary/50 px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-center gap-2 border-b border-border/50 text-center">
              <Shield className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs sm:text-sm text-muted-foreground">
                Seu pedido é confidencial e será tratado com carinho pela nossa equipe pastoral
              </span>
            </div>

            <form onSubmit={handleSubmit} className="p-5 md:p-8 space-y-6">
              {/* Name Input */}
              <div className="space-y-2">
                <label htmlFor="prayer-name" className="block text-sm font-medium text-foreground">
                  Seu Nome
                </label>
                <Input
                  id="prayer-name"
                  type="text"
                  placeholder="Como podemos te chamar?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  className="bg-background border-border/50 focus:border-primary/50 h-12"
                  required
                />
              </div>

              {/* Prayer Type Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-foreground">
                  Motivo da Oração
                </label>
                <div className="flex flex-wrap gap-2">
                  {prayerTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPrayerType(type)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                        prayerType === type
                          ? "bg-primary text-primary-foreground shadow-golden"
                          : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Textarea */}
              <div className="space-y-2">
                <label htmlFor="prayer-message" className="block text-sm font-medium text-foreground">
                  Seu Pedido
                </label>
                <Textarea
                  id="prayer-message"
                  placeholder="Compartilhe seu pedido de oração... Fique à vontade para escrever o que está em seu coração."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  rows={5}
                  className="bg-background border-border/50 focus:border-primary/50 resize-none"
                  required
                />
                <p className="text-xs text-muted-foreground text-right">
                  {message.length}/1000 caracteres
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 md:h-14 text-base md:text-lg font-semibold shadow-golden hover:shadow-golden-hover transition-all duration-300"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                {isSubmitting ? "Enviando..." : "Enviar Pedido via WhatsApp"}
                <Send className="w-4 h-4 ml-2" />
              </Button>

              {/* Encouraging message */}
              <p className="text-center text-sm text-muted-foreground italic">
                "Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós." — 1 Pedro 5:7
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PrayerRequest;
