import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import PalavraDoDia from "./pages/PalavraDoDia";
import PalavraDoDiaDetail from "./pages/PalavraDoDiaDetail";
import Biblia from "./pages/Biblia";
import MinhaBiblia from "./pages/MinhaBiblia";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPalavras from "./pages/admin/AdminPalavras";
import AdminGaleria from "./pages/admin/AdminGaleria";
import AdminPostagens from "./pages/admin/AdminPostagens";
import AdminConteudo from "./pages/admin/AdminConteudo";
import AdminMinisterios from "./pages/admin/AdminMinisterios";
import AdminSecoes from "./pages/admin/AdminSecoes";
import AdminMensagens from "./pages/admin/AdminMensagens";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/palavra-do-dia" element={<PalavraDoDia />} />
            <Route path="/palavra-do-dia/:id" element={<PalavraDoDiaDetail />} />
            <Route path="/biblia" element={<Biblia />} />
            <Route path="/biblia/minha" element={<MinhaBiblia />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="palavras" element={<AdminPalavras />} />
              <Route path="galeria" element={<AdminGaleria />} />
              <Route path="postagens" element={<AdminPostagens />} />
              <Route path="mensagens" element={<AdminMensagens />} />
              <Route path="conteudo" element={<AdminConteudo />} />
              <Route path="ministerios" element={<AdminMinisterios />} />
              <Route path="secoes" element={<AdminSecoes />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
