// Protege as rotas só de membros (/trilha, /ensaios). Sem login, manda para /entrar
// lembrando o endereço completo (inclusive ?exp=), para voltar a ele depois do login.
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthProvider";
import SemAcesso from "./SemAcesso";
import Carregando from "../layout/Carregando";

export default function RotaDeMembro({ children }) {
  const { carregando, usuario, membro } = useAuth();
  const local = useLocation();

  if (carregando) return <Carregando />;
  if (!usuario) return <Navigate to="/entrar" replace state={{ de: local.pathname + local.search }} />;
  if (!membro) return <SemAcesso />;
  return children ?? <Outlet />;
}
