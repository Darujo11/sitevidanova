import { Heart, Facebook, Instagram, Youtube } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import pkg from "../../package.json";

const fallback = {
  description: "Uma igreja para viver o novo de Deus. Venha fazer parte da nossa família.",
  facebook_url: "https://www.facebook.com/guarus.vng.9/",
  instagram_url: "https://www.instagram.com/vng_guarus?igsh=Mjg0YjkyM21hM2lu",
  youtube_url: "#",
};

interface FooterProps { data?: typeof fallback }

const Footer = ({ data }: FooterProps) => {
  const fetched = useSiteContent("footer", fallback);
  const c = data ?? fetched;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-foreground text-primary-foreground py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8 text-center sm:text-left">
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-lg">V</span>
              </div>
              <div>
                <p className="font-display font-semibold text-lg">Vida Nova</p>
                <p className="text-primary-foreground/70 text-xs">Guarus</p>
              </div>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">{c.description}</p>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><a href="#sobre" className="hover:text-primary-foreground transition-colors">Sobre Nós</a></li>
              <li><a href="#cultos" className="hover:text-primary-foreground transition-colors">Programação</a></li>
              <li><a href="#ministerios" className="hover:text-primary-foreground transition-colors">Ministérios</a></li>
              <li><a href="#contato" className="hover:text-primary-foreground transition-colors">Contato</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold mb-4">Redes Sociais</h4>
            <div className="flex gap-4 justify-center sm:justify-start">
              <a href={c.facebook_url} className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors" aria-label="Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href={c.instagram_url} className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href={c.youtube_url} className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors" aria-label="YouTube">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 pt-8 text-center space-y-2">
          <p className="text-primary-foreground/60 text-sm flex items-center justify-center gap-1 flex-wrap">
            © {currentYear} Igreja Comunidade Vida Nova Guarus. Feito com{" "}
            <Heart className="w-4 h-4 text-primary inline" /> para a glória de Deus.
          </p>
          <p className="text-primary-foreground/60 text-sm flex items-center justify-center gap-1 flex-wrap">
            Feito com <Heart className="w-4 h-4 fill-primary text-primary inline" /> por{" "}
            <a
              href="https://wa.me/5522999491428"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline-offset-4 hover:underline hover:text-primary transition-colors"
            >
              Fabio Ventura
            </a>
          </p>
          <p className="text-primary-foreground/40 text-xs">v{pkg.version}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
export { fallback as footerFallback };
