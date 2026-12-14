// Moldura única da plataforma: menu lateral (computador), barra superior, conteúdo, rodapé e
// barra inferior (celular). Todas as áreas usam a mesma moldura e a mesma fonte (Nunito).
import { Outlet } from "react-router";
import { MenuLateral, BarraSuperior, MenuInferior } from "./Navegacao";
import Rodape from "./Rodape";
import { ProgressoProvider } from "../paginas/trilha/useProgresso";

export default function Layout() {
  return (
    <ProgressoProvider>
      <div className="min-h-dvh bg-[#f4f7fd] text-[#12185a] font-nunito">
        <MenuLateral />
        <div className="md:pl-[88px] xl:pl-60 min-h-dvh flex flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <BarraSuperior />
          <main className="flex-1 flex flex-col">
            <Outlet />
          </main>
          <Rodape />
        </div>
        <MenuInferior />
      </div>
    </ProgressoProvider>
  );
}
