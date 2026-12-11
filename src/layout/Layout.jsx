import { Outlet } from "react-router";
import Cabecalho from "./Cabecalho";
import Rodape from "./Rodape";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-inter">
      <Cabecalho />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Rodape />
    </div>
  );
}
