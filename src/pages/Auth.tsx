import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { BookOpen, Home } from "lucide-react";

const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const Auth = () => {
  const { signInWithPhone, signUpWithPhone, signInWithGoogle, user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") || "/biblia";
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  const [signInPhone, setSignInPhone] = useState("");
  const [signUpName, setSignUpName] = useState("");
  const [signUpPhone, setSignUpPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    if (isAdmin) navigate("/admin", { replace: true });
    else navigate(redirect, { replace: true });
  }, [user, isAdmin, loading, navigate, redirect]);

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signInPhone.replace(/\D/g, "").length < 10) {
      toast.error("Número de WhatsApp inválido");
      return;
    }
    setSubmitting(true);
    const { error } = await signInWithPhone(signInPhone);
    setSubmitting(false);
    if (error) toast.error("Número não cadastrado. Faça o cadastro primeiro.");
    else toast.success("Login realizado!");
  };

  const onSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpName.trim()) {
      toast.error("Digite seu nome");
      return;
    }
    if (signUpPhone.replace(/\D/g, "").length < 10) {
      toast.error("Número de WhatsApp inválido");
      return;
    }
    setSubmitting(true);
    const { error } = await signUpWithPhone(signUpName.trim(), signUpPhone);
    setSubmitting(false);
    if (error) {
      if (error.message?.includes("already registered")) {
        toast.error("Esse número já está cadastrado. Faça login.");
        setTab("signin");
        setSignInPhone(signUpPhone);
      } else {
        toast.error(error.message);
      }
    } else {
      toast.success("Conta criada! Bem-vindo(a).");
    }
  };

  const onGoogle = async () => {
    const { error } = await signInWithGoogle();
    if (error) toast.error(error.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary/40 to-background px-4 py-10">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-semibold">Minha Bíblia</h1>
          <p className="text-sm text-muted-foreground text-center mt-1">
            Entre para salvar destaques, favoritos e notas dos seus versículos.
          </p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")} className="mb-6">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="signin">Entrar</TabsTrigger>
            <TabsTrigger value="signup">Cadastrar</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form onSubmit={onSignIn} className="space-y-4 mt-4">
              <div>
                <Label htmlFor="phone-in">WhatsApp</Label>
                <Input
                  id="phone-in"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  required
                  value={signInPhone}
                  onChange={(e) => setSignInPhone(formatPhone(e.target.value))}
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={onSignUp} className="space-y-4 mt-4">
              <div>
                <Label htmlFor="name-up">Nome</Label>
                <Input
                  id="name-up"
                  type="text"
                  placeholder="Seu nome"
                  required
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="phone-up">WhatsApp</Label>
                <Input
                  id="phone-up"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  required
                  value={signUpPhone}
                  onChange={(e) => setSignUpPhone(formatPhone(e.target.value))}
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Criando..." : "Criar conta"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-card px-2 text-muted-foreground">ou</span>
          </div>
        </div>

        <Button type="button" variant="outline" onClick={onGoogle} className="w-full">
          <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.45.35-2.11V7.05H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.95l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>
          Continuar com Google
        </Button>

        <p className="text-center mt-6 text-sm">
          <Link to="/" className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary">
            <Home className="h-3.5 w-3.5" /> Voltar ao site
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default Auth;
