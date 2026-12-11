// Cabeçalho comum da plataforma: marca, menu das três áreas e conta.
// No celular, o menu quebra para a linha de baixo (flex-wrap) e todo alvo tem 44 px.
import { NavLink, Link, useNavigate, useLocation } from "react-router";
import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useProgresso } from "../paginas/trilha/useProgresso";
import { TRILHA } from "../paginas/trilha/dados";
import { placar } from "../paginas/trilha/regras";
import { Estrela, Medalha } from "../paginas/trilha/Icones";

const AREAS = [
  { para: "/sobre", rotulo: "Sobre nós" },
  { para: "/trilha", rotulo: "Primeiros passos" },
  { para: "/ensaios", rotulo: "Ensaios" },
];

// Na trilha o cabeçalho ganha o visual de jogo: item ativo dourado e placar.
const estiloItem = (jogo) => ({ isActive }) =>
  `min-h-11 flex items-center px-3.5 rounded-[10px] whitespace-nowrap transition ${
    isActive
      ? jogo ? "bg-[#ffb020] text-[#12185a] font-extrabold shadow-[0_4px_0_#c77d00]" : "bg-white text-[#12185a] font-semibold"
      : "text-[#c7d2fe] hover:bg-white/10 hover:text-white font-semibold"
  }`;

function Placar() {
  const { fases } = useProgresso();
  const { estrelas, selos } = placar(TRILHA, fases);
  const item = "flex items-center gap-1.5 bg-[#1e2a7a] px-3 min-h-10 rounded-xl font-extrabold font-nunito";
  return (
    <div className="flex gap-2" aria-label="Seu placar">
      <span className={item}><Estrela />{estrelas} {estrelas === 1 ? "estrela" : "estrelas"}</span>
      <span className={item}><Medalha />{selos} {selos === 1 ? "selo" : "selos"}</span>
    </div>
  );
}

export default function Cabecalho() {
  const { usuario, membro, sair } = useAuth();
  const navegar = useNavigate();
  const jogo = useLocation().pathname.startsWith("/trilha");
  const sairDaConta = async () => { try { await sair(); } finally { navegar("/sobre"); } };

  return (
    <header className="bg-[#12185a] text-white border-b-4 border-[#0a0f3d]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/sobre" className="flex items-center gap-3 min-h-11">
          <img src="/hydrone-mark.png" alt="" className="w-9 h-9 sm:w-10 sm:h-10" />
          <span className="font-titulo text-xl sm:text-2xl leading-none">Plataforma Hydrone</span>
        </Link>

        <nav aria-label="Seções" className="order-last w-full md:order-none md:w-auto flex flex-wrap gap-1.5">
          {AREAS.map((a) => <NavLink key={a.para} to={a.para} className={estiloItem(jogo)}>{a.rotulo}</NavLink>)}
        </nav>

        {usuario ? (
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {jogo && membro && <Placar />}
            {usuario.foto
              ? <img src={usuario.foto} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full" />
              : <span aria-hidden="true" className="w-8 h-8 rounded-full bg-[#3a3ad8] flex items-center justify-center font-bold">{usuario.nome[0]?.toUpperCase()}</span>}
            <span className="hidden lg:inline text-sm text-[#c7d2fe] max-w-40 truncate">{usuario.nome}</span>
            <button onClick={sairDaConta} className="min-h-11 min-w-11 flex items-center justify-center gap-1.5 px-3 rounded-[10px] text-[#c7d2fe] hover:bg-white/10 hover:text-white font-semibold">
              <LogOut size={18} aria-hidden="true" /> <span className="sr-only sm:not-sr-only">Sair</span>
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
