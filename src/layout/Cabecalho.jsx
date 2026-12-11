// Cabeçalho comum da plataforma: marca, menu das três áreas e conta.
// No celular, o menu quebra para a linha de baixo (flex-wrap) e todo alvo tem 44 px.
import { NavLink, Link, useNavigate } from "react-router";
import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";

const AREAS = [
  { para: "/sobre", rotulo: "Sobre nós" },
  { para: "/trilha", rotulo: "Primeiros passos" },
  { para: "/ensaios", rotulo: "Ensaios" },
];

const estiloItem = ({ isActive }) =>
  `min-h-11 flex items-center px-3.5 rounded-[10px] font-semibold whitespace-nowrap transition ${
    isActive ? "bg-white text-[#12185a]" : "text-[#c7d2fe] hover:bg-white/10 hover:text-white"
  }`;

export default function Cabecalho() {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();
  const sairDaConta = async () => { try { await sair(); } finally { navegar("/sobre"); } };

  return (
    <header className="bg-[#12185a] text-white border-b-4 border-[#0a0f3d]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/sobre" className="flex items-center gap-3 min-h-11">
          <img src="/hydrone-mark.png" alt="" className="w-9 h-9 sm:w-10 sm:h-10" />
          <span className="font-titulo text-xl sm:text-2xl leading-none">Plataforma Hydrone</span>
        </Link>

        <nav aria-label="Seções" className="order-last w-full md:order-none md:w-auto flex flex-wrap gap-1.5">
          {AREAS.map((a) => <NavLink key={a.para} to={a.para} className={estiloItem}>{a.rotulo}</NavLink>)}
        </nav>

        {usuario ? (
          <div className="flex items-center gap-2">
            {usuario.foto
              ? <img src={usuario.foto} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full" />
              : <span aria-hidden="true" className="w-8 h-8 rounded-full bg-[#3a3ad8] flex items-center justify-center font-bold">{usuario.nome[0]?.toUpperCase()}</span>}
            <span className="hidden lg:inline text-sm text-[#c7d2fe] max-w-40 truncate">{usuario.nome}</span>
            <button onClick={sairDaConta} className="min-h-11 flex items-center gap-1.5 px-3 rounded-[10px] text-[#c7d2fe] hover:bg-white/10 hover:text-white font-semibold">
              <LogOut size={18} /> Sair
            </button>
          </div>
        ) : (
          <Link to="/entrar" className="min-h-11 flex items-center gap-1.5 px-3.5 rounded-[10px] bg-[#3a3ad8] hover:bg-[#2f2fb8] font-semibold">
            <LogIn size={18} /> Entrar
          </Link>
        )}
      </div>
    </header>
  );
}
