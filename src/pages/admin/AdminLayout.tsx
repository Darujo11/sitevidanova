import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { LayoutDashboard, BookOpen, Image, FileText, Settings, LogOut, Home, Mail, HandHeart, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { to: "/admin", end: true, label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/mensagens", label: "Mensagens", icon: Mail },
  { to: "/admin/palavras", label: "Palavra do Dia", icon: BookOpen },
  { to: "/admin/galeria", label: "Galeria", icon: Image },
  { to: "/admin/ministerios", label: "Ministérios", icon: HandHeart },
  { to: "/admin/postagens", label: "Postagens & Eventos", icon: FileText },
  { to: "/admin/conteudo", label: "Conteúdo do Site", icon: Settings },
  { to: "/admin/secoes", label: "Seções da página", icon: LayoutTemplate },
];

const AdminSidebar = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("read", false)
      .then(({ count }) => setUnreadCount(count || 0));
  }, []);

  const handleLogout = async () => {
    await signOut();
    toast.success("Sessão encerrada");
    navigate("/auth");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        {!collapsed && <h2 className="font-display font-bold text-base">Admin · Vida Nova</h2>}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild tooltip={item.label}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-3 ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : ""}`
                      }
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {item.to === "/admin/mensagens" && unreadCount > 0 && (
                        <span className="ml-auto text-[10px] font-semibold bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 leading-none">
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t border-sidebar-border space-y-1">
        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => navigate("/")}>
          <Home className="h-4 w-4 mr-2" />
          {!collapsed && <span>Ver site</span>}
        </Button>
        <Button variant="ghost" size="sm" className="w-full justify-start text-destructive" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          {!collapsed && <span>Sair</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
};

const AdminLayout = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-muted/20">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center gap-2 border-b border-border bg-card px-3 sticky top-0 z-30">
            <SidebarTrigger />
            <span className="font-display font-semibold text-sm md:text-base">Admin · Vida Nova</span>
          </header>
          <main className="flex-1 p-4 md:p-8 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
