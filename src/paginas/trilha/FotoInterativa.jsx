// Foto interativa: pontos em coordenadas percentuais sobre a imagem, como botões de 44 px.
// - Explorar: tocar num ponto mostra nome e explicação.
// - Desafio: pede as peças de `desafio` em ordem, sem nomes nos pontos. Acertar pinta de verde;
//   errar mostra "Aí é: <nome>. Tenta de novo!". Estrelas: 0 erros dá 3, até 2 dá 2, mais dá 1.
// O estado fica no hook para a foto (grande no lugar do mapa, no computador) e os controles
// (no painel) andarem juntos.
import { useState } from "react";
import { estrelasDoDesafio } from "./regras";

export function useFotoInterativa(anatomia, onConcluir) {
  const [modo, setModo] = useState("explorar");
  const [ponto, setPonto] = useState(null);
  const [passo, setPasso] = useState(0);
  const [erros, setErros] = useState(0);
  const [mensagem, setMensagem] = useState("");
  const total = anatomia.desafio.length;

  const tocar = (id) => {
    if (modo === "explorar") { setPonto(id); return; }
    if (passo >= total) return;
    if (id === anatomia.desafio[passo]) {
      const p = passo + 1;
      setPasso(p);
      setMensagem(p < total ? "Achou! Vamos para a próxima peça." : "Desafio completo! Você conhece o Hydrone por dentro.");
      if (p === total) onConcluir(estrelasDoDesafio(erros));
    } else {
      setErros((e) => e + 1);
      setMensagem(`Aí é: ${anatomia.pontos.find((x) => x.id === id)?.nome}. Tenta de novo!`);
    }
  };

  const explorar = () => { setModo("explorar"); setPonto(null); setMensagem(""); };
  const desafiar = () => { setModo("desafio"); setPonto(null); setPasso(0); setErros(0); setMensagem(""); };

  const alvo = passo < total ? anatomia.pontos.find((x) => x.id === anatomia.desafio[passo]) : null;
  return { anatomia, modo, ponto, passo, total, alvo, mensagem, completo: passo >= total, tocar, explorar, desafiar };
}

/** A foto com os pontos. No celular rola de lado para os alvos de 44 px não se sobreporem. */
export function FotoComPontos({ foto }) {
  const { anatomia, modo, ponto, passo, tocar, alvo } = foto;
  const explorando = modo === "explorar";
  const achados = explorando ? [] : anatomia.desafio.slice(0, passo);
  const dica = explorando
    ? "Toque nos números para ver o que é cada peça."
    : alvo ? `Desafio: encontre ${alvo.nome}.` : "Desafio completo! Volte ao mapa para seguir a trilha.";

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border-4 border-[#0a0f3d]">
        <div className="relative min-w-[640px]">
          <img src={anatomia.imagem} alt={anatomia.alt} width={1600} height={680} className="block w-full h-auto" />
          {anatomia.pontos.map((p, i) => {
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
            <p className="text-[15px] text-slate-700">Toque nos números da foto para ver o que é cada peça. Quando se sentir pronto, encare o desafio.</p>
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
