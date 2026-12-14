// Mapa da trilha em três faixas (céu, superfície, fundo) separadas por ondas, com as etapas em zigue-zague
// e o cenário animado (Cenario.jsx) atrás delas.
import BotaoFase from "./BotaoFase";
import { CenaCeu, CenaSuperficie, CenaFundo } from "./Cenario";
import { feita, liberada } from "./regras";

const DESLOCAMENTOS = [0, 90, 150, 90, 0, -90, -150, -90];
// O zigue-zague encolhe para caber na largura do mapa: o rótulo (até 190 px) deslocado
// não pode passar da faixa útil (largura menos 20 px de cada lado).
const LARGURA_ROTULO = 190;
const escala = (largura) => Math.max(0, Math.min(1, (largura - 40 - LARGURA_ROTULO) / 2 / 150));

function Etiqueta({ numero, titulo, corTitulo, sombra }) {
  return (
    <div className="relative flex items-center gap-2.5 flex-wrap mb-4">
      <span className="bg-white text-[#12185a] font-titulo text-base px-3 py-1.5 rounded-[10px]" style={{ boxShadow: `0 3px 0 ${sombra}` }}>
        Fase {numero}
      </span>
      <h2 className="font-titulo text-[26px] sm:text-[30px] leading-tight" style={{ color: corTitulo }}>{titulo}</h2>
    </div>
  );
}

function Onda({ de, para, crista }) {
  const d = crista
    ? "M0 22 Q50 2 100 22 T200 22 T300 22 T400 22 T500 22 T600 22 T700 22 T800 22 V40 H0 Z"
    : "M0 18 Q50 38 100 18 T200 18 T300 18 T400 18 T500 18 T600 18 T700 18 T800 18 V40 H0 Z";
  return (
    <svg viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true" className="block w-full h-10" style={{ background: de }}>
      <path d={d} fill={para} />
    </svg>
  );
}

export default function Mapa({ trilha, progresso, grupo, selecionada, proxima, mensagens, largura, onAbrir, onEscolherGrupo }) {
  const k = escala(largura);
  const botoes = (ids, { grande = false, zigue = true } = {}) =>
    ids.map((id, i) => {
      const etapa = trilha.etapas[id];
      return (
        <li key={id}>
          <BotaoFase etapa={etapa} numero={i + 1} grande={grande}
            feita={feita(progresso, id)} liberada={liberada(trilha, progresso, grupo, id)}
            estrelas={progresso[id]?.estrelas || 0} selecionada={selecionada === id} proxima={proxima === id}
            deslocamento={zigue ? Math.round(DESLOCAMENTOS[i % 8] * k) : 0} onAbrir={() => onAbrir(id)} />
        </li>
      );
    });

  const g = trilha.superficie.grupos.find((x) => x.id === grupo) || trilha.superficie.grupos[0];
  const tripulante = feita(progresso, trilha.superficie.requer);

  return (
    <div>
      {/* Céu */}
      <section aria-labelledby="fase-ceu" className="bg-[#8fd3ff] px-5 pt-7 pb-9 relative overflow-hidden">
        <CenaCeu />
        <div id="fase-ceu" className="relative"><Etiqueta numero={trilha.ceu.numero} titulo={trilha.ceu.titulo} corTitulo="#12185a" sombra="#5aa9de" /></div>
        <ol className="relative flex flex-col items-center gap-3.5">{botoes(trilha.ceu.nos)}</ol>
      </section>

      <Onda de="#8fd3ff" para="#1f78c2" crista />

      {/* Superfície */}
      <section aria-labelledby="fase-superficie" className="bg-[#1f78c2] px-5 pt-5 pb-28 relative overflow-hidden">
        <CenaSuperficie />
        <div id="fase-superficie" className="relative"><Etiqueta numero={trilha.superficie.numero} titulo={trilha.superficie.titulo} corTitulo="#ffffff" sombra="#1b5f9e" /></div>
        <div role="group" aria-label="Escolha o grupo" className="relative flex gap-2.5 flex-wrap mb-2.5">
          {trilha.superficie.grupos.map((x) => {
            const ativo = x.id === g.id;
            return (
              <button key={x.id} type="button" onClick={() => onEscolherGrupo(x.id)} aria-pressed={ativo}
                className="min-h-11 rounded-[14px] px-[18px] py-3 font-extrabold text-base"
                style={{ background: ativo ? "#ffb020" : "#1f6fb5", color: ativo ? "#12185a" : "#ffffff", boxShadow: `0 3px 0 ${ativo ? "#c77d00" : "#155289"}` }}>
                {x.label}
              </button>
            );
          })}
        </div>
        {!tripulante && <p className="relative mb-3 text-white font-bold text-[15px]">{mensagens.semTripulante}</p>}
        <ol className="relative flex flex-col items-center gap-3.5 mt-3">{botoes(g.nos)}</ol>
      </section>

      <Onda de="#1f78c2" para="#12306b" />

      {/* Fundo */}
      <section aria-labelledby="fase-fundo" className="bg-[#12306b] px-5 pt-5 pb-24 relative overflow-hidden">
        <CenaFundo />
        <div id="fase-fundo" className="relative"><Etiqueta numero={trilha.fundo.numero} titulo={trilha.fundo.titulo} corTitulo="#ffffff" sombra="#0a1a44" /></div>
        <ol className="relative flex flex-col items-center gap-3.5">{botoes(trilha.fundo.nos, { grande: true, zigue: false })}</ol>
      </section>
    </div>
  );
}
