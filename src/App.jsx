// Rotas da Plataforma Hydrone (ver tabela de rotas no CLAUDE.md).
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router";
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import RotaDeMembro from "./auth/RotaDeMembro";
import Entrar from "./auth/Entrar";
import Layout from "./layout/Layout";
import Carregando from "./layout/Carregando";
import Sobre from "./paginas/Sobre";
import Trilha from "./paginas/trilha/Trilha";

// O planejador carrega jsPDF, recharts e papaparse: fica num pedaço à parte,
// para o Sobre nós (público) abrir rápido.
const Ensaios = lazy(() => import("./modulos/ensaios/Ensaios"));

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route element={<Layout />}>
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/finishSignIn" element={<VoltaDoLinkPorEmail />} />
          <Route element={<RotaDeMembro />}>
            <Route path="/trilha" element={<Trilha />} />
            <Route path="/trilha/:idDaFase" element={<Trilha />} />
          </Route>
        </Route>
        {/* Até a F3 o planejador segue com a própria tela, sem o layout da plataforma. */}
        <Route path="/ensaios" element={
          <RotaDeMembro>
            <Suspense fallback={<Carregando />}><Ensaios /></Suspense>
          </RotaDeMembro>
        } />
        <Route path="*" element={<Navigate to="/sobre" replace />} />
      </Routes>
    </AuthProvider>
  );
}

// "/" vai para o Sobre nós. Links antigos do planejador (/?exp=<id>) seguem para o experimento.
function Inicio() {
  const { search } = useLocation();
  const exp = new URLSearchParams(search).get("exp");
  return <Navigate to={exp ? `/ensaios?exp=${encodeURIComponent(exp)}` : "/sobre"} replace />;
}

// O link do e-mail cai aqui; o AuthProvider completa o login.
function VoltaDoLinkPorEmail() {
  const { usuario, linkDoEmailEstado } = useAuth();
  if (usuario) return <Navigate to="/trilha" replace />;
  if (linkDoEmailEstado === "erro" || linkDoEmailEstado === "sem-link") return <Navigate to="/entrar" replace />;
  return <Carregando texto="Entrando…" />;
}
