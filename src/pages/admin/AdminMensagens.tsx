import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Trash2, Mail, MailOpen } from "lucide-react";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  created_at: string;
}

const AdminMensagens = () => {
  const [items, setItems] = useState<ContactMessage[]>([]);

  const load = async () => {
    const { data } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    setItems(data || []);
  };
  useEffect(() => { load(); }, []);

  const markRead = async (item: ContactMessage) => {
    if (item.read) return;
    await supabase.from("contact_messages").update({ read: true }).eq("id", item.id);
    setItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, read: true } : m)));
  };

  const remove = async (id: string) => {
    if (!confirm("Excluir esta mensagem?")) return;
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setItems((prev) => prev.filter((m) => m.id !== id));
  };

  const unreadCount = items.filter((m) => !m.read).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Mensagens de Contato</h1>
        <p className="text-muted-foreground">
          {unreadCount > 0 ? `${unreadCount} mensagem${unreadCount > 1 ? "ns" : ""} não lida${unreadCount > 1 ? "s" : ""}` : "Tudo lido"}
        </p>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">Nenhuma mensagem recebida ainda.</Card>
      ) : (
        <div className="grid gap-3">
          {items.map((m) => (
            <Card
              key={m.id}
              className={`p-4 cursor-pointer transition-colors ${!m.read ? "border-primary/50 bg-primary/5" : ""}`}
              onClick={() => markRead(m)}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  {m.read ? <MailOpen className="w-5 h-5 text-primary" /> : <Mail className="w-5 h-5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-semibold truncate">{m.name}</h3>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {new Date(m.created_at).toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <a
                    href={`mailto:${m.email}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-sm text-primary hover:underline"
                  >
                    {m.email}
                  </a>
                  <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{m.message}</p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => { e.stopPropagation(); remove(m.id); }}
                  className="shrink-0"
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMensagens;
