import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, User, LogOut, BookmarkCheck, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { usePublishedSections, sectionAnchor } from "@/lib/customSections";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { href: "#inicio", label: "Início" },
  { href: "#sobre", label: "Sobre" },
  { href: "#cultos", label: "Cultos" },
  { href: "#ministerios", label: "Ministérios" },
  { href: "#galeria", label: "Galeria" },
  { href: "/palavra-do-dia", label: "Palavra do Dia", route: true },
  { href: "/biblia", label: "Bíblia", route: true },
  { href: "#oracao", label: "Oração" },
  { href: "#localizacao", label: "Localização" },
  { href: "#contato", label: "Contato" },
];

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const sections = usePublishedSections();
  // Seções do painel marcadas para aparecer no menu entram antes de "Localização".
  const customLinks = sections
    .filter((s) => s.menu_label?.trim())
    .map((s) => ({ href: `#${sectionAnchor(s)}`, label: s.menu_label!.trim() }));
  const locIndex = navLinks.findIndex((l) => l.href === "#localizacao");
  const links = customLinks.length
    ? [...navLinks.slice(0, locIndex), ...customLinks, ...navLinks.slice(locIndex)]
    : navLinks;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNav = (link: { href: string; route?: boolean }) => {
    setIsOpen(false);
    if (link.route) {
      navigate(link.href);
      return;
    }
    if (location.pathname !== "/") {
      navigate("/" + link.href);
      return;
    }
    const element = document.querySelector(link.href);
    if (element) element.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md shadow-soft"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <motion.a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              handleNav({ href: "#inicio" });
            }}
            className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <img
              src={scrolled ? "/logo-icon-color.png" : "/logo-icon-white.png"}
              alt="Vida Nova Guarus"
              className="h-9 sm:h-11 w-auto shrink-0 object-contain"
            />
            <div className="block min-w-0">
              <p className={`font-display font-semibold text-sm sm:text-lg leading-tight truncate ${scrolled ? 'text-foreground' : 'text-primary-foreground'}`}>
                Vida Nova
              </p>
              <p className={`text-[10px] sm:text-xs truncate ${scrolled ? 'text-muted-foreground' : 'text-primary-foreground/80'}`}>
                Guarus
              </p>
            </div>
          </motion.a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-8">
            {links.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link);
                }}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  scrolled ? "text-foreground" : "text-primary-foreground"
                }`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                {link.label}
              </motion.a>
            ))}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="flex items-center gap-2"
            >
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className={scrolled ? "text-foreground" : "text-primary-foreground hover:bg-white/10"}>
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="truncate text-xs">
                      {(user.user_metadata?.full_name as string | undefined) || user.email}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/biblia/minha" className="cursor-pointer">
                        <BookmarkCheck className="h-4 w-4 mr-2" /> Minha Bíblia
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer">
                      <LogOut className="h-4 w-4 mr-2" /> Sair
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/auth")}
                  className={scrolled ? "text-foreground" : "text-primary-foreground hover:bg-white/10"}
                >
                  <LogIn className="h-4 w-4 mr-1" /> Entrar
                </Button>
              )}
              <Button
                onClick={() => handleNav({ href: "#contato" })}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-golden"
              >
                Fale Conosco
              </Button>
            </motion.div>
          </nav>

          {/* Mobile actions */}
          <div className="lg:hidden flex items-center gap-0 shrink-0">
            {user ? (
              <Button variant="ghost" size="icon" onClick={() => navigate("/biblia/minha")} className={`h-10 w-10 ${scrolled ? "text-foreground" : "text-primary-foreground hover:bg-white/10"}`} aria-label="Minha conta">
                <User className="h-5 w-5" />
              </Button>
            ) : (
              <Button variant="ghost" size="icon" onClick={() => navigate("/auth")} className={`h-10 w-10 ${scrolled ? "text-foreground" : "text-primary-foreground hover:bg-white/10"}`} aria-label="Entrar">
                <LogIn className="h-5 w-5" />
              </Button>
            )}
            <button
              className="h-11 w-11 inline-flex items-center justify-center"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className={`w-6 h-6 ${scrolled ? "text-foreground" : "text-primary-foreground"}`} />
              ) : (
                <Menu className={`w-6 h-6 ${scrolled ? "text-foreground" : "text-primary-foreground"}`} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-t border-border"
          >
            <nav className="container mx-auto px-4 py-6 flex flex-col gap-4">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link);
                  }}
                  className="text-foreground hover:text-primary transition-colors py-2 text-lg"
                >
                  {link.label}
                </a>
              ))}
              {user ? (
                <>
                  <Link to="/biblia/minha" onClick={() => setIsOpen(false)} className="text-foreground hover:text-primary py-2 text-lg flex items-center gap-2">
                    <BookmarkCheck className="h-4 w-4" /> Minha Bíblia
                  </Link>
                  <button onClick={() => { signOut(); setIsOpen(false); }} className="text-left text-foreground hover:text-primary py-2 text-lg flex items-center gap-2">
                    <LogOut className="h-4 w-4" /> Sair
                  </button>
                </>
              ) : (
                <Link to="/auth" onClick={() => setIsOpen(false)} className="text-foreground hover:text-primary py-2 text-lg flex items-center gap-2">
                  <LogIn className="h-4 w-4" /> Entrar
                </Link>
              )}
              <Button
                onClick={() => handleNav({ href: "#contato" })}
                className="mt-4 w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Fale Conosco
              </Button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
