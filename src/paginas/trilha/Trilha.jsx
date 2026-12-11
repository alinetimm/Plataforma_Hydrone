// Trilha de Primeiros passos: mapa à esquerda, painel da etapa à direita (no celular, embaixo).
// A etapa aberta fica na URL (/trilha/:idDaFase); sem id, abre a próxima disponível.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { TRILHA, mensagens, anatomia } from "./dados";
import { useProgresso } from "./useProgresso";
import { feita, liberada, localizar, proximaDisponivel, seguinte, andamento } from "./regras";
import Mapa from "./Mapa";
import PainelFase from "./PainelFase";
import { useFotoInterativa, FotoComPontos } from "./FotoInterativa";
import Carregando from "../../layout/Carregando";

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
  return [setEl, largura];
}

export default function Trilha() {
  const progresso = useProgresso();
  const { carregado, fases, erro } = progresso;
  const { idDaFase } = useParams();
  const navegar = useNavigate();
  const computador = useComputador();
  const painel = useRef(null);
  const [caixaMapa, larguraMapa] = useLargura();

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

  // Foto interativa: no computador, abre grande no lugar do mapa.
  const [palco, setPalco] = useState(null);
  const palcoAberto = computador && palco === selecionada && etapa?.tipo === "foto" && aberta;
  const foto = useFotoInterativa(anatomia, (estrelas) => progresso.registrar(selecionada, { estrelas, tentativas: 1 }));
  const { explorar } = foto;
  useEffect(() => { explorar(); }, [selecionada]); // eslint-disable-line react-hooks/exhaustive-deps

  if (idDaFase && !idValido) return <Navigate to="/trilha" replace />;
  if (!carregado) return <Carregando texto="Carregando sua trilha…" />;

  const abrir = (id) => {
    navegar(`/trilha/${id}`);
    const e = TRILHA.etapas[id];
    if (e.tipo === "foto" && liberada(TRILHA, fases, grupo, id)) setPalco(id);
    // No celular o painel fica embaixo do mapa: leva a pessoa até ele.
    if (!computador) requestAnimationFrame(() => painel.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const escolherGrupo = (g) => {
    setGrupoLocal(g);
    const g0 = TRILHA.superficie.grupos.find((x) => x.id === g);
    if (g0) navegar(`/trilha/${g0.nos[0]}`);
  };
  const idSeguinte = seguinte(TRILHA, grupo, selecionada);
  const { feitas, total } = andamento(TRILHA, fases, grupo);

  return (
    <section className="flex-1 bg-[#0f1650] font-nunito text-[#12185a]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-5 pt-7 pb-2 flex flex-wrap gap-5 items-end justify-between">
        <div className="flex-[1_1_520px] min-w-0">
          <h1 className="font-titulo text-[40px] sm:text-[52px] leading-[1.05] text-white">Primeiros passos</h1>
          <p className="mt-2 text-[#c7d2fe] text-lg max-w-[640px]">
            Do céu ao fundo do mar: complete cada fase, passe no mini-quiz e ganhe seus selos. Sem pressa e sem cola.
          </p>
        </div>
        <div className="flex-[0_1_380px] min-w-[260px] w-full">
          <div className="flex justify-between text-white font-extrabold text-[15px] mb-1.5">
            <span id="rotulo-andamento">Sua trilha</span><span>{feitas} de {total} fases</span>
          </div>
          <div role="progressbar" aria-labelledby="rotulo-andamento" aria-valuemin={0} aria-valuemax={total} aria-valuenow={feitas}
            className="h-5 bg-[#26307a] rounded-[10px] border-[3px] border-[#0a0f3d] overflow-hidden">
            <div className="h-full bg-[#ffb020] transition-[width] duration-500" style={{ width: `${Math.round((feitas / total) * 100)}%` }} />
          </div>
        </div>
      </div>

      {erro && (
        <div role="alert" className="max-w-[1240px] mx-auto px-4 sm:px-5 mt-3">
          <p className="bg-[#fee2e2] text-[#991b1b] rounded-xl px-4 py-3 font-bold">
            Não foi possível salvar seu progresso ({erro}). Confira a conexão; se continuar, avise um gestor do projeto.
          </p>
        </div>
      )}

      <div className="max-w-[1240px] mx-auto px-4 sm:px-5 pt-4 pb-12 flex flex-col lg:flex-row gap-6 items-start">
        <div ref={caixaMapa} className="w-full lg:flex-1 min-w-0 rounded-[28px] overflow-hidden border-4 border-[#0a0f3d]">
          {palcoAberto ? (
            <div className="bg-[#12185a] p-5">
              <div className="flex justify-between items-center gap-3 flex-wrap mb-3.5">
                <h2 className="font-titulo text-white text-[28px]">{etapa.titulo}</h2>
                <button type="button" onClick={() => setPalco(null)}
                  className="min-h-11 bg-white text-[#12185a] rounded-xl px-4 font-extrabold text-[15px] shadow-[0_4px_0_#8f9bd6]">
                  Voltar ao mapa
                </button>
              </div>
              <FotoComPontos foto={foto} />
            </div>
          ) : (
            <Mapa trilha={TRILHA} progresso={fases} grupo={grupo} selecionada={selecionada} proxima={proxima}
              mensagens={mensagens} largura={larguraMapa} onAbrir={abrir} onEscolherGrupo={escolherGrupo} />
          )}
        </div>

        <div className="w-full lg:w-[420px] lg:shrink-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pb-2 rounded-3xl">
          <PainelFase ref={painel} trilha={TRILHA} etapa={etapa} liberada={aberta} registro={fases[selecionada]}
            mensagens={mensagens} foto={foto} fotoNoPainel={!computador} palcoAberto={palcoAberto}
            onAbrirPalco={() => setPalco(selecionada)}
            onConcluir={(r) => progresso.registrar(selecionada, r)}
            onProxima={idSeguinte ? () => abrir(idSeguinte) : null} />
        </div>
      </div>
    </section>
  );
}
