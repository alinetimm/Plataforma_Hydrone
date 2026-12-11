// Mini-quiz: 3 perguntas de 4 opções. Só passa quem acerta todas.
// - Pergunta em branco: mostra `faltando` e não conta tentativa.
// - Depois de conferir, a opção escolhida fica verde (certa) ou vermelha (errada); a certa nunca é revelada.
// - Trocar qualquer resposta limpa as marcações.
// - Estrelas: 3 na 1ª tentativa, 2 na 2ª, 1 depois. Refazer zera as tentativas e guarda a melhor nota.
import { useState } from "react";
import { estrelasDoQuiz } from "./regras";

const LETRAS = "abcd";

export default function MiniQuiz({ quiz, mensagens, registro, onPassar, onProxima }) {
  const [respostas, setRespostas] = useState({});
  const [conferido, setConferido] = useState(false);
  const [resultado, setResultado] = useState(null); // null | "faltando" | "erro" | "passou"
  const [tentativas, setTentativas] = useState(0);
  const [refazendo, setRefazendo] = useState(false);

  const concluida = !!registro?.estrelas;
  const mostrarQuiz = !concluida || refazendo || resultado === "passou";

  const escolher = (pergunta, i) => {
    if (resultado === "passou") return;
    setRespostas((r) => ({ ...r, [pergunta]: i }));
    setConferido(false);
    setResultado(null);
  };

  const conferir = () => {
    if (quiz.some((p) => respostas[p.id] == null)) { setResultado("faltando"); setConferido(false); return; }
    const t = tentativas + 1;
    setTentativas(t);
    setConferido(true);
    if (quiz.every((p) => respostas[p.id] === p.correta)) {
      setResultado("passou");
      onPassar({ estrelas: estrelasDoQuiz(t), tentativas: t });
    } else {
      setResultado("erro");
    }
  };

  const refazer = () => { setRefazendo(true); setRespostas({}); setConferido(false); setResultado(null); setTentativas(0); };

  const indice = (Math.max(tentativas, 1) - 1) % 3;
  const aviso = {
    faltando: { texto: mensagens.faltando, cls: "bg-[#fef3c7] text-[#92400e]" },
    erro: { texto: mensagens.erro[indice], cls: "bg-[#fee2e2] text-[#991b1b]" },
    passou: { texto: mensagens.acerto[indice], cls: "bg-[#dcfce7] text-[#14532d]" },
  }[resultado];
  const n = registro?.estrelas || 0;

  return (
    <div className="border-t-[3px] border-dashed border-slate-300 pt-4 flex flex-col gap-3.5">
      <div className="flex justify-between items-center gap-2 flex-wrap">
        <h3 className="font-titulo text-2xl text-[#12185a]">Mini-quiz</h3>
        <span className="bg-[#ffe4e0] text-[#9f1d10] font-extrabold text-[13px] px-2.5 py-1.5 rounded-[10px]">{mensagens.avisoQuiz}</span>
      </div>

      {concluida && !mostrarQuiz && (
        <div className="flex justify-between items-center gap-2.5 flex-wrap bg-[#dcfce7] rounded-[14px] px-3.5 py-3">
          <span className="font-extrabold text-[#14532d] text-[15px]">Fase concluída com {n} {n === 1 ? "estrela" : "estrelas"}.</span>
          <button type="button" onClick={refazer}
            className="min-h-11 bg-white text-[#14532d] border-2 border-[#16a34a] rounded-[10px] px-3 font-extrabold text-sm">
            Refazer quiz
          </button>
        </div>
      )}

      {mostrarQuiz && (
        <div className="flex flex-col gap-4">
          {quiz.map((p, qi) => {
            const escolhida = respostas[p.id];
            const acertou = escolhida === p.correta;
            return (
              <fieldset key={p.id} className="flex flex-col gap-2">
                <legend className="font-extrabold text-base text-[#12185a] mb-2">{qi + 1}. {p.pergunta}</legend>
                {p.opcoes.map((texto, i) => {
                  const marcada = escolhida === i;
                  let cls = "bg-white border-slate-300 hover:border-[#3a3ad8]";
                  if (marcada) cls = "bg-[#e0e7ff] border-[#3a3ad8]";
                  if (conferido && marcada) cls = acertou ? "bg-[#dcfce7] border-[#16a34a]" : "bg-[#fee2e2] border-[#dc2626]";
                  return (
                    <button key={i} type="button" onClick={() => escolher(p.id, i)} aria-pressed={marcada}
                      className={`min-h-11 text-left border-[3px] rounded-xl px-3 py-2.5 text-[15px] font-semibold text-slate-800 flex gap-2.5 items-start ${cls}`}>
                      <span className="font-titulo text-[#3a3ad8]" aria-hidden="true">{LETRAS[i]}</span>
                      <span>{texto}</span>
                    </button>
                  );
                })}
                {conferido && escolhida != null && (
                  <span className={`font-extrabold text-sm ${acertou ? "text-[#15803d]" : "text-[#b91c1c]"}`}>
                    {acertou ? mensagens.respostaCerta : mensagens.respostaErrada}
                  </span>
                )}
              </fieldset>
            );
          })}

          {aviso && <p role="status" className={`rounded-xl px-3.5 py-3 font-extrabold text-[15px] ${aviso.cls}`}>{aviso.texto}</p>}

          {resultado !== "passou" && (
            <button type="button" onClick={conferir}
              className="min-h-11 bg-[#3a3ad8] text-white rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_5px_0_#1e1b78] active:translate-y-0.5">
              Conferir respostas
            </button>
          )}
          {resultado === "passou" && onProxima && (
            <button type="button" onClick={onProxima}
              className="min-h-11 bg-[#ffb020] text-[#12185a] rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_5px_0_#c77d00] active:translate-y-0.5">
              Próxima fase
            </button>
          )}
        </div>
      )}
    </div>
  );
}
