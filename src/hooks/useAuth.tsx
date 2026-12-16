import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithPhone: (fullName: string, phone: string, password: string) => Promise<{ error: Error | null }>;
  signInWithPhone: (phone: string, password: string) => Promise<{ error: Error | null }>;
  signInAdmin: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Login compartilhado com a Torre de Oração (mesmo projeto Supabase):
// a conta é `<dígitos do WhatsApp>@torredeoracao.app` + senha criada pelo membro.
const AUTH_EMAIL_DOMAIN = "torredeoracao.app";
const phoneDigits = (phone: string) => phone.replace(/\D/g, "");
const phoneToEmail = (digits: string) => `${digits}@${AUTH_EMAIL_DOMAIN}`;

// Algumas contas antigas da Torre foram criadas com o 55 na frente.
// Tenta o número como digitado e depois a variante com/sem 55.
const phoneCandidates = (phone: string) => {
  const d = phoneDigits(phone);
  const list = [d];
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) list.push(d.slice(2));
  if (d.length === 10 || d.length === 11) list.push(`55${d}`);
  return list;
};

// Contas administrativas da Torre (mesmo login do "Admin" / "Admin Geral" de lá).
export const ADMIN_USERNAMES = ["admin", "admingeral"] as const;
const adminEmail = (username: string) => `${username}@torre.local`;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  // Enquanto o papel não é conhecido, quem usa o hook espera: senão um admin
  // é mandado para a Bíblia (ou para fora do /admin) antes da checagem terminar.
  const [roleLoading, setRoleLoading] = useState(false);

  const checkAdmin = async (uid: string) => {
    setRoleLoading(true);
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", uid)
      .eq("role", "admin")
      .maybeSingle();
    setIsAdmin(!!data);
    setRoleLoading(false);
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setRoleLoading(true);
        setTimeout(() => checkAdmin(session.user.id), 0);
      } else {
        setIsAdmin(false);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) checkAdmin(session.user.id);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    return { error };
  };

  const signUpWithPhone = async (fullName: string, phone: string, password: string) => {
    const digits = phoneDigits(phone);
    // O trigger handle_new_user cria o perfil (nome + telefone) e o papel na Torre.
    const { error } = await supabase.auth.signUp({
      email: phoneToEmail(digits),
      password,
      options: {
        data: { full_name: fullName, phone: digits },
      },
    });
    return { error };
  };

  const signInWithPhone = async (phone: string, password: string) => {
    let lastError: Error | null = null;
    for (const digits of phoneCandidates(phone)) {
      const { error } = await supabase.auth.signInWithPassword({
        email: phoneToEmail(digits),
        password,
      });
      if (!error) return { error: null };
      lastError = error;
    }
    return { error: lastError };
  };

  const signInAdmin = async (username: string, password: string) => {
    const name = username.trim().toLowerCase();
    if (!(ADMIN_USERNAMES as readonly string[]).includes(name)) {
      return { error: new Error("Usuário administrativo inválido") };
    }
    const { error } = await supabase.auth.signInWithPassword({ email: adminEmail(name), password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, loading: loading || roleLoading, signIn, signUp, signUpWithPhone, signInWithPhone, signInAdmin, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
