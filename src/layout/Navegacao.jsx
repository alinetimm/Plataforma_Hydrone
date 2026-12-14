// Moldura da plataforma, igual em todas as páginas:
// - MenuLateral: fixo à esquerda no computador (só ícones entre 768 e 1279 px, completo a partir de 1280 px);
// - BarraSuperior: título da área e placar, presa no topo;
// - MenuInferior: barra de ícones fixa embaixo, no celular (abaixo de 768 px).
// Todo alvo de toque tem pelo menos 44 px.
import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router";
import { LogIn, LogOut, UserRound, X } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import Placar from "./Placar";
import { AREAS, areaDe } from "./areas";

function Avatar({ usuario, tamanho = "w-9 h-9" }) {
  if (usuario?.foto) return <img src={usuario.foto} alt="" referrerPolicy="no-referrer" className={`${tamanho} rounded-full shrink-0 ring-2 ring-white`} />;
  return (
    <span aria-hidden="true" className={`${tamanho} rounded-full shrink-0 bg-[#3a3ad8] text-white flex items-center justify-center font-extrabold`}>
      {usuario?.nome?.[0]?.toUpperCase() || "?"}
    </span>
  );
}

function useSair() {
  const { sair } = useAuth();
  const navegar = useNavigate();
  return async () => { try { await sair(); } finally { navegar("/sobre"); } };
}

function Marca({ compacta = false }) {
  return (
    <Link to="/sobre" className="flex items-center gap-2.5 min-h-11 rounded-xl" aria-label="Plataforma Hydrone, ir para Sobre nós">
      <img src="/hydrone-mark.png" alt="" className="w-10 h-10 shrink-0" />
      {!compacta && <span className="font-titulo text-[26px] leading-none text-[#12185a]">Hydrone</span>}
    </Link>
  );
}

export function MenuLateral() {
  const { usuario } = useAuth();
  const sair = useSair();
  const item = ({ isActive }) =>
    `min-h-12 flex flex-col items-center justify-center gap-1 px-1 py-1.5 rounded-2xl border-2 font-extrabold text-[11px] transition-colors xl:flex-row xl:justify-start xl:gap-3.5 xl:px-3.5 xl:text-[15px] ${
      isActive ? "bg-[#eef1ff] border-[#3a3ad8] text-[#2f2fb8]" : "border-transparent text-[#4a5280] hover:bg-[#f1f4fb]"}`;

  return (
    <aside aria-label="Menu principal"
      className="hidden md:flex fixed inset-y-0 left-0 z-40 w-[88px] xl:w-60 flex-col bg-white border-r-2 border-[#e3e8f5] px-2.5 xl:px-4 py-5">
      <div className="px-1.5 xl:px-2 mb-6 flex justify-center xl:justify-start">
        <span className="xl:hidden"><Marca compacta /></span>
        <span className="hidden xl:block"><Marca /></span>
      </div>
      <nav aria-label="Áreas" className="flex flex-col gap-1.5">
        {AREAS.map(({ para, rotulo, Icone }) => (
          <NavLink key={para} to={para} className={item}>
            <Icone size={24} aria-hidden="true" className="shrink-0" />
            <span>{rotulo}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t-2 border-[#eef1f8] flex flex-col gap-2">
        {usuario ? (
          <>
            <div className="flex items-center gap-3 px-1 xl:px-2 justify-center xl:justify-start" title={usuario.nome}>
              <Avatar usuario={usuario} />
              <span className="hidden xl:block min-w-0">
                <span className="block font-extrabold text-sm truncate">{usuario.nome}</span>
                <span className="block text-xs text-slate-500 truncate">{usuario.email}</span>
              </span>
            </div>
            <button type="button" onClick={sair}
              className="min-h-11 flex items-center justify-center xl:justify-start gap-2.5 rounded-2xl px-3 font-extrabold text-sm text-[#4a5280] hover:bg-[#f1f4fb]">
              <LogOut size={20} aria-hidden="true" /><span className="sr-only xl:not-sr-only">Sair</span>
            </button>
          </>
        ) : (
          <Link to="/entrar"
            className="min-h-11 flex items-center justify-center gap-2 rounded-2xl px-3 bg-[#3a3ad8] text-white font-extrabold text-sm shadow-[0_3px_0_#1e1b78]">
            <LogIn size={20} aria-hidden="true" /><span className="sr-only xl:not-sr-only">Entrar</span>
          </Link>
        )}
      </div>
    </aside>
  );
}

export function BarraSuperior() {
  const { pathname } = useLocation();
  const { usuario, membro } = useAuth();
  const area = areaDe(pathname);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b-2 border-[#e3e8f5]">
      <div className="h-16 px-4 sm:px-6 flex items-center gap-3">
        <span className="md:hidden"><Marca compacta /></span>
        <p className="font-titulo text-[22px] sm:text-[26px] leading-none text-[#12185a] truncate">
          {area?.titulo || "Plataforma Hydrone"}
        </p>
        <div className="ml-auto flex items-center gap-2">
          {usuario && membro && <Placar />}
          {!usuario && (
            <Link to="/entrar" className="md:hidden min-h-11 flex items-center gap-1.5 px-3.5 rounded-xl bg-[#3a3ad8] text-white font-extrabold text-sm shadow-[0_3px_0_#1e1b78]">
              <LogIn size={18} aria-hidden="true" /> Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

// Conta no celular: um cartão acima da barra inferior, com nome, e-mail e "Sair".
function Conta({ onFechar }) {
  const { usuario } = useAuth();
  const sair = useSair();
  const caixa = useRef(null);
  useEffect(() => {
    // O botão "Conta" alterna sozinho; um toque nele não conta como "fora".
    const fora = (e) => { if (!caixa.current?.contains(e.target) && !e.target.closest?.("[data-botao-conta]")) onFechar(); };
    const esc = (e) => { if (e.key === "Escape") onFechar(); };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc); };
  }, [onFechar]);

  return (
    <div ref={caixa} role="dialog" aria-label="Sua conta"
      className="absolute bottom-full right-3 mb-2 w-[min(18rem,calc(100vw-1.5rem))] bg-white rounded-2xl border-2 border-[#e3e8f5] shadow-[0_12px_32px_-12px_rgba(18,24,90,0.35)] p-4">
      <div className="flex items-start gap-3">
        <Avatar usuario={usuario} tamanho="w-11 h-11" />
        <div className="min-w-0 flex-1">
          <p className="font-extrabold truncate">{usuario?.nome}</p>
          <p className="text-sm text-slate-500 truncate">{usuario?.email}</p>
        </div>
        <button type="button" onClick={onFechar} aria-label="Fechar" className="min-w-11 min-h-11 -m-2 flex items-center justify-center text-slate-500">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={sair}
        className="mt-3 w-full min-h-11 flex items-center justify-center gap-2 rounded-xl border-2 border-[#e3e8f5] font-extrabold text-[#4a5280]">
        <LogOut size={18} aria-hidden="true" /> Sair
      </button>
    </div>
  );
}

export function MenuInferior() {
  const { usuario } = useAuth();
  const { pathname } = useLocation();
  const [conta, setConta] = useState(false);
  useEffect(() => setConta(false), [pathname]);

  const item = ({ isActive }) =>
    `flex-1 min-h-14 flex flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-extrabold ${
      isActive ? "text-[#2f2fb8] bg-[#eef1ff]" : "text-[#4a5280]"}`;

  return (
    <nav aria-label="Menu principal"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#e3e8f5] px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
      <div className="relative flex gap-1">
        {AREAS.map(({ para, rotulo, Icone }) => (
          <NavLink key={para} to={para} className={item}>
            <Icone size={24} aria-hidden="true" /><span>{rotulo}</span>
          </NavLink>
        ))}
        {usuario && (
          <button type="button" data-botao-conta onClick={() => setConta((c) => !c)} aria-expanded={conta}
            className={`flex-1 min-h-14 flex flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-extrabold ${conta ? "text-[#2f2fb8] bg-[#eef1ff]" : "text-[#4a5280]"}`}>
            {usuario.foto ? <Avatar usuario={usuario} tamanho="w-6 h-6" /> : <UserRound size={24} aria-hidden="true" />}
            <span>Conta</span>
          </button>
        )}
        {conta && <Conta onFechar={() => setConta(false)} />}
      </div>
    </nav>
  );
}
