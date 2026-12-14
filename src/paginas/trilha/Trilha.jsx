// Trilha de Primeiros passos: mapa à esquerda, painel da etapa à direita (no celular, embaixo).
// No computador o mapa é uma coluna estreita, fixa na tela e com rolagem própria; o painel, que é
// onde se lê e responde, fica largo e rola com a página. A foto interativa abre dentro do painel.
// A etapa aberta fica na URL (/trilha/:idDaFase); sem id, abre a próxima disponível.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { TRILHA, mensagens, anatomia } from "./dados";
import { useProgresso } from "./useProgresso";
import { feita, liberada, localizar, proximaDisponivel, seguinte, andamento } from "./regras";
import Mapa from "./Mapa";
import PainelFase from "./PainelFase";
import { useFotoInterativa } from "./FotoInterativa";
import Carregando from "../../layout/Carregando";
import { Award } from "lucide-react";

// "Computador": largura em que mapa e painel ficam lado a lado.
const CONSULTA_COMPUTADOR = "(min-width: 1024px)";

function useComputador() {
  const [sim, setSim] = useState(() => window.matchMedia(CONSULTA_COMPUTADOR).matches);
  useEffect(() => {
    const m = window.matchMedia(CONSULTA_COMPUTADOR);
    const mudou = () => setSim(m.matches);
    m.addEventListener("change", mudou);
    return () => m.removeEventListener("change", mudou);
  }, []);
  return sim;
}

// Largura de um elemento que pode aparecer depois (ref de callback, não useRef).
function useLargura() {
  const [el, setEl] = useState(null);
  const [largura, setLargura] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    const obs = new ResizeObserver(([e]) => setLargura(e.contentRect.width));
    obs.observe(el);
    return () => obs.disconnect();
  }, [el]);
  return [setEl, largura, el];
}

export default function Trilha() {
  const progresso = useProgresso();
  const { carregado, fases, erro } = progresso;
  const { idDaFase } = useParams();
  const navegar = useNavigate();
  const computador = useComputador();
  const painel = useRef(null);
  const [caixaMapa, larguraMapa, elMapa] = useLargura();

  // Grupo visto no mapa: o escolhido (salvo) ou, antes disso, a aba que a pessoa abriu.
  const [grupoLocal, setGrupoLocal] = useState(null);
  const grupo = grupoLocal ?? progresso.grupo ?? TRILHA.superficie.grupos[0].id;
  const tripulante = feita(fases, TRILHA.superficie.requer);

  const proxima = proximaDisponivel(TRILHA, fases, grupo);
  const idValido = idDaFase && TRILHA.etapas[idDaFase] && localizar(TRILHA, idDaFase);
  const selecionada = idValido ? idDaFase : proxima ?? TRILHA.ceu.nos[0];
  const etapa = TRILHA.etapas[selecionada];
  const aberta = liberada(TRILHA, fases, grupo, selecionada);
  const onde = localizar(TRILHA, selecionada);

  // Abrir pela URL uma etapa de outro grupo mostra a aba desse grupo.
  const grupoDaEtapa = onde?.grupo?.id;
  useEffect(() => { if (grupoDaEtapa && grupoDaEtapa !== grupo) setGrupoLocal(grupoDaEtapa); }, [grupoDaEtapa, grupo]);

  // Escolher um grupo vale como escolha só depois do Selo Tripulante (antes, é só espiar).
  const { salvarGrupo } = progresso;
  useEffect(() => { if (carregado && tripulante && grupoLocal) salvarGrupo(grupoLocal); }, [carregado, tripulante, grupoLocal, salvarGrupo]);

  // No computador o mapa tem rolagem própria: mantém a etapa aberta à vista dentro dele.
  const mostrarNoMapa = useCallback((id) => {
    if (!computador || !elMapa) return;
    const no = elMapa.querySelector(`[data-etapa="${id}"]`);
    if (!no) return;
    const caixa = elMapa.getBoundingClientRect(), r = no.getBoundingClientRect();
    if (r.top < caixa.top || r.bottom > caixa.bottom) elMapa.scrollTop += r.top - caixa.top - (caixa.height - r.height) / 2;
  }, [computador, elMapa]);
  useEffect(() => { if (carregado) mostrarNoMapa(selecionada); }, [carregado, selecionada, mostrarNoMapa]);

  const foto = useFotoInterativa(anatomia, (estrelas) => progresso.registrar(selecionada, { estrelas, tentativas: 1 }));
  const { explorar } = foto;
  useEffect(() => { explorar(); }, [selecionada]); // eslint-disable-line react-hooks/exhaustive-deps

  if (idDaFase && !idValido) return <Navigate to="/trilha" replace />;
  if (!carregado) return <Carregando texto="Carregando sua trilha…" />;

  const abrir = (id) => {
    navegar(`/trilha/${id}`);
    // No celular o painel fica embaixo do mapa; no computador, volta ao topo do painel se a pessoa já rolou a página.
    requestAnimationFrame(() => {
      const el = painel.current;
      if (el && (!computador || el.getBoundingClientRect().top < 0)) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };
  const escolherGrupo = (g) => {
    setGrupoLocal(g);
    const g0 = TRILHA.superficie.grupos.find((x) => x.id === g);
    if (g0) navegar(`/trilha/${g0.nos[0]}`);
  };
  const idSeguinte = seguinte(TRILHA, grupo, selecionada);
  const { feitas, total } = andamento(TRILHA, fases, grupo);

  return (
    <section className="flex-1 font-nunito text-[#12185a]">
      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-2 flex flex-wrap gap-x-8 gap-y-4 items-end justify-between">
        <div className="flex-[1_1_520px] min-w-0">
          <h1 className="sr-only">Primeiros passos</h1>
          <p className="text-slate-600 text-base sm:text-lg max-w-[640px]">
            Do céu ao fundo do mar: complete cada fase, passe no mini-quiz e ganhe seus selos. Sem pressa e sem cola.
          </p>
        </div>
        <div className="flex-[0_1_380px] min-w-0 w-full sm:min-w-[260px]">
          <div className="flex justify-between text-[#12185a] font-extrabold text-[15px] mb-1.5">
            <span id="rotulo-andamento">Sua trilha</span><span>{feitas} de {total} fases</span>
          </div>
          <div role="progressbar" aria-labelledby="rotulo-andamento" aria-valuemin={0} aria-valuemax={total} aria-valuenow={feitas}
            className="h-3.5 bg-[#d5def3] rounded-full overflow-hidden">
            <div className="h-full bg-[#ffb020] rounded-full transition-[width] duration-500" style={{ width: `${Math.round((feitas / total) * 100)}%` }} />
          </div>
          {feitas === total && (
            <Link to="/trilha/certificado"
              className="mt-3 min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffb020] text-[#12185a] font-extrabold shadow-[0_3px_0_#c77d00]">
              <Award size={18} aria-hidden="true" /> Ver meu certificado
            </Link>
          )}
        </div>
      </div>

      {erro && (
        <div role="alert" className="max-w-[1280px] mx-auto px-4 sm:px-6 mt-3">
          <p className="bg-[#fee2e2] text-[#991b1b] rounded-xl px-4 py-3 font-bold">
            Não foi possível salvar seu progresso ({erro}). Confira a conexão; se continuar, avise um gestor do projeto.
          </p>
        </div>
      )}

      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-4 pb-12 flex flex-col lg:flex-row gap-6 items-start">
        <div ref={caixaMapa}
          className="rolagem-fina w-full lg:w-[400px] xl:w-[440px] lg:shrink-0 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto overscroll-contain rounded-[28px] overflow-hidden ring-1 ring-[#12185a]/10 shadow-[0_12px_32px_-18px_rgba(18,24,90,0.45)]">
          <Mapa trilha={TRILHA} progresso={fases} grupo={grupo} selecionada={selecionada} proxima={proxima}
            mensagens={mensagens} largura={larguraMapa} onAbrir={abrir} onEscolherGrupo={escolherGrupo} />
        </div>

        <div className="w-full lg:flex-1 min-w-0">
          <PainelFase ref={painel} trilha={TRILHA} etapa={etapa} grupo={grupo} liberada={aberta} registro={fases[selecionada]}
            mensagens={mensagens} foto={foto}
            onConcluir={(r) => progresso.registrar(selecionada, r)}
            onProxima={idSeguinte ? () => abrir(idSeguinte) : null} />
        </div>
      </div>
    </section>
  );
}
