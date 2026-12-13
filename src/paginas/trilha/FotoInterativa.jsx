// Foto interativa em várias vistas (anatomia.json): pontos em coordenadas percentuais sobre a
// imagem de cada vista, como botões de 44 px, numerados de forma global (1 a N, na ordem do JSON).
// - Vistas: botões acima da foto; só aparecem os pontos da vista ativa. Trocar de vista limpa
//   o ponto selecionado no modo Explorar.
// - Explorar: tocar num ponto mostra nome e explicação.
// - Desafio: sorteia `desafio.quantidade` pontos entre todas as vistas (sem repetir o conjunto da
//   vez anterior) e pede um por vez, trocando sozinho para a vista da peça pedida. Acertar pinta
//   de verde; errar mostra "Aí é: <nome>. Tenta de novo!". Estrelas: 0 erros dá 3, até 2 dá 2, mais dá 1.
// O estado fica no hook para a foto (grande no lugar do mapa, no computador) e os controles
// (no painel) andarem juntos.
import { useRef, useState } from "react";
import { estrelasDoDesafio, sortearPontos } from "./regras";

export function useFotoInterativa(anatomia, onConcluir) {
  const { vistas, pontos } = anatomia;
  const [vista, setVista] = useState(vistas[0].id);
  const [modo, setModo] = useState("explorar");
  const [ponto, setPonto] = useState(null);
  const [alvos, setAlvos] = useState([]);
  const [passo, setPasso] = useState(0);
  const [erros, setErros] = useState(0);
  const [mensagem, setMensagem] = useState("");
  const conjuntoAnterior = useRef(null);
  const total = alvos.length;
  const vistaDe = (id) => pontos.find((p) => p.id === id)?.vista;

  const tocar = (id) => {
    if (modo === "explorar") { setPonto(id); return; }
    if (passo >= total) return;
    if (id === alvos[passo]) {
      const p = passo + 1;
      setPasso(p);
      if (p < total) {
        setMensagem("Achou! Vamos para a próxima peça.");
        setVista(vistaDe(alvos[p]));
      } else {
        setMensagem("Desafio completo! Você conhece o Hydrone por dentro.");
        onConcluir(estrelasDoDesafio(erros));
      }
    } else {
      setErros((e) => e + 1);
      setMensagem(`Aí é: ${pontos.find((x) => x.id === id)?.nome}. Tenta de novo!`);
    }
  };

  const trocarVista = (id) => { setVista(id); setPonto(null); };
  const explorar = () => { setModo("explorar"); setPonto(null); setMensagem(""); };
  const desafiar = () => {
    const sorteados = sortearPontos(pontos.map((p) => p.id), anatomia.desafio.quantidade, conjuntoAnterior.current, Math.random);
    conjuntoAnterior.current = sorteados;
    setAlvos(sorteados);
    setModo("desafio"); setPonto(null); setPasso(0); setErros(0); setMensagem("");
    setVista(vistaDe(sorteados[0]));
  };

  const alvo = passo < total ? pontos.find((x) => x.id === alvos[passo]) : null;
  return {
    anatomia, vista, modo, ponto, alvos, passo, total, alvo, mensagem,
    completo: modo === "desafio" && total > 0 && passo >= total,
    tocar, trocarVista, explorar, desafiar,
  };
}

/** Botões das vistas, a foto da vista ativa e os pontos dela. */
export function FotoComPontos({ foto }) {
  const { anatomia, vista, modo, ponto, alvos, passo, tocar, trocarVista, alvo } = foto;
  const explorando = modo === "explorar";
  const achados = explorando ? [] : alvos.slice(0, passo);
  const v = anatomia.vistas.find((x) => x.id === vista) || anatomia.vistas[0];
  const dica = explorando
    ? "Toque nos números para ver o que é cada peça."
    : alvo ? `Desafio: encontre ${alvo.nome}.` : "Desafio completo! Volte ao mapa para seguir a trilha.";

  return (
    <div>
      <div role="group" aria-label="Vistas do Hydrone" className="flex flex-wrap gap-2 mb-3">
        {anatomia.vistas.map((x) => {
          const ativa = x.id === v.id;
          return (
            <button key={x.id} type="button" onClick={() => trocarVista(x.id)} aria-pressed={ativa}
              className="min-h-11 rounded-xl px-3.5 py-2 font-extrabold text-sm"
              style={{ background: ativa ? "#ffb020" : "#1f6fb5", color: ativa ? "#12185a" : "#ffffff", boxShadow: `0 4px 0 ${ativa ? "#c77d00" : "#0a0f3d"}` }}>
              {x.nome}
            </button>
          );
        })}
      </div>
      {/* No celular a foto rola de lado: com 640 px os alvos de 44 px não se sobrepõem. */}
      <div className="overflow-x-auto rounded-2xl border-4 border-[#0a0f3d] bg-white">
        <div className="relative min-w-[640px]">
          <img src={v.imagem} alt={v.alt} width={v.largura} height={v.altura} className="block w-full h-auto" />
          {anatomia.pontos.map((p, i) => {
            if (p.vista !== v.id) return null;
            const achado = achados.includes(p.id);
            const cor = achado ? "#16a34a" : explorando && ponto === p.id ? "#ff5a36" : "#3a3ad8";
            return (
              <button key={p.id} type="button" onClick={() => tocar(p.id)}
                aria-label={explorando ? p.nome : `Peça ${i + 1}${achado ? " (encontrada)" : ""}`}
                aria-pressed={explorando ? ponto === p.id : undefined}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-[3px] border-white text-white font-titulo text-lg p-0 shadow-[0_4px_0_#0a0f3d]"
                style={{ left: `${p.x}%`, top: `${p.y}%`, background: cor }}>
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-[#e0e7ff] text-base font-bold" aria-live="polite">{dica}</p>
    </div>
  );
}

/** Controles do painel: modo, explicação do ponto ou peça pedida no desafio. */
export function ControlesFoto({ foto, onAbrirPalco }) {
  const { anatomia, modo, ponto, passo, total, alvo, mensagem, explorar, desafiar } = foto;
  const explorando = modo === "explorar";
  const info = anatomia.pontos.find((x) => x.id === ponto);
  const estilo = (ativo) => (ativo ? "bg-[#12185a] text-white" : "bg-white text-[#12185a]");

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Modo da foto" className="flex gap-2">
        <button type="button" onClick={explorar} aria-pressed={explorando}
          className={`flex-1 min-h-11 border-[3px] border-[#12185a] rounded-xl p-2.5 font-extrabold text-[15px] ${estilo(explorando)}`}>Explorar</button>
        <button type="button" onClick={() => { desafiar(); onAbrirPalco?.(); }} aria-pressed={!explorando}
          className={`flex-1 min-h-11 border-[3px] border-[#12185a] rounded-xl p-2.5 font-extrabold text-[15px] ${estilo(!explorando)}`}>Desafio</button>
      </div>

      {explorando ? (
        <div className="bg-[#eef2ff] rounded-2xl p-3.5" aria-live="polite">
          {info ? (
            <>
              <div className="font-titulo text-[22px] text-[#1e1b78]">{info.nome}</div>
              <p className="mt-1.5 text-[15px] leading-normal text-slate-800">{info.texto}</p>
            </>
          ) : (
            <p className="text-[15px] text-slate-700">Escolha uma vista e toque nos números da foto para ver o que é cada peça. Quando se sentir pronto, encare o desafio.</p>
          )}
        </div>
      ) : (
        <div className="bg-[#12185a] text-white rounded-2xl p-4" aria-live="polite">
          <div className="text-sm font-bold text-[#c7d2fe]">Peça {Math.min(passo + 1, total)} de {total}</div>
          <div className="font-titulo text-2xl mt-0.5">{alvo ? `Encontre: ${alvo.nome}` : "Achou todas!"}</div>
          {mensagem && <p className="mt-2 text-[15px] font-bold text-[#ffd27a]">{mensagem}</p>}
        </div>
      )}
    </div>
  );
}
