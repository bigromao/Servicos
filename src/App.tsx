import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "@/pages/auth/Login";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";
import Register from "@/pages/auth/Register";
import Dashboard from "@/pages/Dashboard";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import EstoqueCentral from "@/pages/EstoqueCentral";
import Concessionarias from "@/pages/Concessionarias";
import ConcessionariaEstoque from "@/pages/ConcessionariaEstoque";
import Pedidos from "@/pages/Pedidos";
import NotasFiscais from "@/pages/NotasFiscais";
import OrdensServico from "@/pages/OrdensServico";
import MinhasOrdensServico from "@/pages/MinhasOrdensServico";
import Relatorios from "@/pages/Relatorios";
import RelatorioVendas from "@/pages/RelatorioVendas";
import RelatorioMovimentacoes from "@/pages/RelatorioMovimentacoes";
import RelatorioOrdensServico from "@/pages/RelatorioOrdensServico";
import RelatorioEstoqueConcessionarias from "@/pages/RelatorioEstoqueConcessionarias";
import Cadastros from "@/pages/Cadastros";
import Usuarios from "@/pages/Usuarios";
import Tecnicos from "@/pages/Tecnicos";
import Peliculas from "@/pages/Peliculas";

function ProtectedRoute() {
  const token = useAuth((state) => state.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/register" element={<Register />} />

        
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/estoque-central" element={<EstoqueCentral />} />
          <Route path="/concessionarias" element={<Concessionarias />} />
          <Route path="/concessionarias/:id/estoque" element={<ConcessionariaEstoque />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/notas-fiscais" element={<NotasFiscais />} />
          <Route path="/ordens-servico" element={<OrdensServico />} />
          <Route path="/minhas-ordens-servico" element={<MinhasOrdensServico />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="/relatorios/vendas" element={<RelatorioVendas />} />
          <Route path="/relatorios/movimentacoes" element={<RelatorioMovimentacoes />} />
          <Route path="/relatorios/ordens-servico" element={<RelatorioOrdensServico />} />
          <Route path="/relatorios/estoque-concessionarias" element={<RelatorioEstoqueConcessionarias />} />
          <Route path="/cadastros" element={<Cadastros />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/tecnicos" element={<Tecnicos />} />
          <Route path="/peliculas" element={<Peliculas />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
