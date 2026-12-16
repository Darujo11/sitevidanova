import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth, ADMIN_USERNAMES } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BookOpen, Home, ShieldCheck } from "lucide-react";

const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const MIN_PASSWORD = 6;

const Auth = () => {
  const { signInWithPhone, signUpWithPhone, signInAdmin, user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") || "/biblia";
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  const [signInPhone, setSignInPhone] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signUpName, setSignUpName] = useState("");
  const [signUpPhone, setSignUpPhone] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [adminUser, setAdminUser] = useState<string>(ADMIN_USERNAMES[0]);
  const [adminPassword, setAdminPassword] = useState("");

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
    if (!signInPassword) {
      toast.error("Digite sua senha");
      return;
    }
    setSubmitting(true);
    const { error } = await signInWithPhone(signInPhone, signInPassword);
    setSubmitting(false);
    if (error) toast.error("WhatsApp ou senha incorretos.");
    else toast.success("Login realizado!");
  };

  // Mesmo acesso dos links "Admin" / "Admin Geral" da Torre de Oração.
  const onAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword) {
      toast.error("Digite a senha do admin");
      return;
    }
    setSubmitting(true);
    const { error } = await signInAdmin(adminUser, adminPassword);
    setSubmitting(false);
    if (error) toast.error("Usuário ou senha incorretos.");
    else toast.success("Bem-vindo, admin.");
  };

  // Mesma recuperação da Torre de Oração: gera senha nova e envia pelo WhatsApp.
  const onForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = forgotPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      toast.error("Informe um número de WhatsApp válido com DDD.");
      return;
    }
    setForgotLoading(true);
    const { error } = await supabase.functions.invoke("recover-password", { body: { phone: digits } });
    setForgotLoading(false);
    if (error) {
      toast.error("Não foi possível processar agora. Tente novamente.");
      return;
    }
    toast.success("Se esse número estiver cadastrado, você receberá uma nova senha no WhatsApp em instantes.");
    setForgotOpen(false);
    setForgotPhone("");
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
    if (signUpPassword.length < MIN_PASSWORD) {
      toast.error(`A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres`);
      return;
    }
    setSubmitting(true);
    const { error } = await signUpWithPhone(signUpName.trim(), signUpPhone, signUpPassword);
    setSubmitting(false);
    if (error) {
      if (error.message?.includes("already registered")) {
        toast.error("Esse número já tem conta (site ou Torre de Oração). Entre com sua senha.");
        setTab("signin");
        setSignInPhone(signUpPhone);
      } else {
        toast.error(error.message);
      }
    } else {
      toast.success("Conta criada! Bem-vindo(a).");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary/40 to-background px-4 py-10">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            {adminMode ? <ShieldCheck className="w-6 h-6 text-primary" /> : <BookOpen className="w-6 h-6 text-primary" />}
          </div>
          <h1 className="font-display text-2xl font-semibold">{adminMode ? "Acesso administrativo" : "Minha Bíblia"}</h1>
          <p className="text-sm text-muted-foreground text-center mt-1">
            {adminMode
              ? "Use o mesmo usuário e senha de admin da Torre de Oração."
              : "Entre para salvar destaques, favoritos e notas dos seus versículos."}
          </p>
          {!adminMode && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              Já participa da Torre de Oração? Use o mesmo WhatsApp e senha.
            </p>
          )}
        </div>

        {adminMode ? (
          <form onSubmit={onAdminSignIn} className="space-y-4 mb-6">
            <div>
              <Label>Usuário</Label>
              <Tabs value={adminUser} onValueChange={setAdminUser}>
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="admin">Admin</TabsTrigger>
                  <TabsTrigger value="admingeral">Admin Geral</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div>
              <Label htmlFor="password-admin">Senha</Label>
              <Input
                id="password-admin"
                type="password"
                autoComplete="current-password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Entrando..." : "Entrar como admin"}
            </Button>
          </form>
        ) : (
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
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password-in">Senha</Label>
                  <button
                    type="button"
                    className="text-xs text-muted-foreground hover:text-primary"
                    onClick={() => {
                      setForgotPhone(signInPhone);
                      setForgotOpen(true);
                    }}
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <Input
                  id="password-in"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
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
              <div>
                <Label htmlFor="password-up">Senha</Label>
                <Input
                  id="password-up"
                  type="password"
                  autoComplete="new-password"
                  placeholder={`Mínimo ${MIN_PASSWORD} caracteres`}
                  required
                  minLength={MIN_PASSWORD}
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Criando..." : "Criar conta"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
        )}

        <p className="text-center text-xs">
          <button
            type="button"
            className="text-muted-foreground underline hover:text-primary"
            onClick={() => {
              setAdminMode((v) => !v);
              setAdminPassword("");
            }}
          >
            {adminMode ? "Entrar como membro" : "Acesso administrativo"}
          </button>
        </p>

        <p className="text-center mt-4 text-sm">
          <Link to="/" className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary">
            <Home className="h-3.5 w-3.5" /> Voltar ao site
          </Link>
        </p>
      </Card>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Recuperar senha</DialogTitle>
            <DialogDescription>
              Informe seu WhatsApp. Enviaremos uma nova senha por lá. Ela vale também para a Torre de Oração.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onForgot} className="space-y-4">
            <div>
              <Label htmlFor="phone-forgot">WhatsApp</Label>
              <Input
                id="phone-forgot"
                type="tel"
                placeholder="(11) 99999-9999"
                required
                value={forgotPhone}
                onChange={(e) => setForgotPhone(formatPhone(e.target.value))}
              />
            </div>
            <Button type="submit" disabled={forgotLoading} className="w-full">
              {forgotLoading ? "Enviando..." : "Enviar nova senha"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Auth;
