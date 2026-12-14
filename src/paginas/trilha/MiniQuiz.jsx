// Mini-quiz e revisão final. Cada quizzes/<id>.json é um banco; a rodada é sorteada por `sortear`
// (regras.js: sortearRodada nas etapas, sortearRevisao na revisão final).
// - O sorteio prefere perguntas ainda não vistas nesta etapa, nesta sessão, e nunca repete o conjunto
//   da rodada anterior. A ordem das 4 opções é embaralhada a cada rodada.
// - Regra de aprovação em regras.js (`passou`): etapas aceitam até 1 erro; a revisão final pede 80%.
//   Pergunta em branco: mostra `faltando` e não conta tentativa.
// - Cada "Conferir" com tudo respondido conta uma tentativa. Com erro, as opções da rodada travam:
//   a escolhida fica verde (certa) ou vermelha (errada), a certa é revelada em verde e aparece a
//   `explicacao` da pergunta (quando houver). O botão "Tentar de novo" abre uma rodada nova.
// - Estrelas: 3 na 1ª tentativa, 2 na 2ª, 1 depois. "Refazer quiz" zera as tentativas, guarda a
//   melhor nota e começa com uma rodada nova.
import { useEffect, useRef, useState } from "react";
import { estrelasDoQuiz, passou as aprovado, textoRegra } from "./regras";

const LETRAS = "abcd";

// Memória da sessão, por etapa: ids já vistos e a rodada anterior. Some ao recarregar a página.
const memoria = new Map();
const lembrar = (etapaId) => {
  if (!memoria.has(etapaId)) memoria.set(etapaId, { vistas: new Set(), anterior: [] });
  return memoria.get(etapaId);
};
/**
 * @param sortear (vistas, anterior) => rodada; vistas e anterior são ids desta etapa nesta sessão
 * @param tipo tipo da etapa ("revisao" muda a regra e o título)
 * @param depois o que mostrar depois de concluída (ex.: links para o certificado)
 */
export default function MiniQuiz({ etapaId, tipo, sortear, mensagens, registro, onPassar, onProxima, onRever, depois }) {
  const novaRodadaSorteada = () => { const m = lembrar(etapaId); return sortear([...m.vistas], m.anterior); };
  const [rodada, setRodada] = useState(novaRodadaSorteada);
  const [acertos, setAcertos] = useState(0);
  const [respostas, setRespostas] = useState({});
  const [resultado, setResultado] = useState(null); // null | "faltando" | "erro" | "passou"
  const [tentativas, setTentativas] = useState(0);
  const [refazendo, setRefazendo] = useState(false);
  const titulo = useRef(null);

  const concluida = !!registro?.estrelas;
  const mostrarQuiz = !concluida || refazendo || resultado === "passou";
  const travada = resultado === "erro" || resultado === "passou";

  // Registra a rodada como vista só quando ela aparece na tela.
  useEffect(() => {
    if (!mostrarQuiz) return;
    const m = lembrar(etapaId);
    rodada.forEach((p) => m.vistas.add(p.id));
    m.anterior = rodada.map((p) => p.id);
  }, [etapaId, rodada, mostrarQuiz]);

  const escolher = (pergunta, i) => {
    if (travada) return;
    setRespostas((r) => ({ ...r, [pergunta]: i }));
    setResultado(null);
  };

  const conferir = () => {
    if (rodada.some((p) => respostas[p.id] == null)) { setResultado("faltando"); return; }
    const t = tentativas + 1;
    setTentativas(t);
    const certas = rodada.filter((p) => respostas[p.id] === p.correta).length;
    setAcertos(certas);
    if (aprovado(tipo, certas, rodada.length)) {
      setResultado("passou");
      onPassar({ estrelas: estrelasDoQuiz(t), tentativas: t });
    } else {
      setResultado("erro");
    }
  };

  const novaRodada = () => {
    setRodada(novaRodadaSorteada());
    setRespostas({});
    setResultado(null);
    titulo.current?.focus();
  };

  const tentarDeNovo = () => novaRodada();
  const refazer = () => { setRefazendo(true); setTentativas(0); novaRodada(); };

  const indice = (Math.max(tentativas, 1) - 1) % 3;
  const aviso = {
    faltando: { texto: mensagens.faltando, cls: "bg-[#fef3c7] text-[#92400e]" },
    erro: { texto: mensagens.erro[indice], cls: "bg-[#fee2e2] text-[#991b1b]" },
    passou: { texto: mensagens.acerto[indice], cls: "bg-[#dcfce7] text-[#14532d]" },
  }[resultado];
  const n = registro?.estrelas || 0;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex justify-between items-center gap-2 flex-wrap">
        <h3 ref={titulo} tabIndex={-1} className="font-titulo text-2xl text-[#12185a] outline-none">{tipo === "revisao" ? "Revisão final" : "Mini-quiz"}</h3>
        <span className="bg-[#ffe4e0] text-[#9f1d10] font-extrabold text-[13px] px-2.5 py-1.5 rounded-[10px]">{mensagens.avisoQuiz}</span>
      </div>
      {mostrarQuiz && <p className="-mt-1.5 text-sm font-bold text-slate-600">{textoRegra(tipo, rodada.length)}</p>}

      {concluida && !mostrarQuiz && (
        <div className="flex justify-between items-center gap-2.5 flex-wrap bg-[#dcfce7] rounded-[14px] px-3.5 py-3">
          <span className="font-extrabold text-[#14532d] text-[15px]">{tipo === "revisao" ? "Revisão concluída" : "Fase concluída"} com {n} {n === 1 ? "estrela" : "estrelas"}.</span>
          <button type="button" onClick={refazer}
            className="min-h-11 bg-white text-[#14532d] border-2 border-[#16a34a] rounded-[10px] px-3 font-extrabold text-sm">
            {tipo === "revisao" ? "Refazer revisão" : "Refazer quiz"}
          </button>
        </div>
      )}
      {concluida && !mostrarQuiz && depois}

      {mostrarQuiz && (
        <div className="flex flex-col gap-4">
          {rodada.map((p, qi) => {
            const escolhida = respostas[p.id];
            const acertou = escolhida === p.correta;
            return (
              <fieldset key={p.id} className="flex flex-col gap-2">
                <legend className="font-extrabold text-base text-[#12185a] mb-2">{qi + 1}. {p.pergunta}</legend>
                {p.opcoes.map((texto, i) => {
                  const marcada = escolhida === i;
                  const certa = i === p.correta;
                  // Depois de conferir: a escolhida fica verde ou vermelha, e a certa aparece em verde.
                  const revelada = travada && !acertou && certa;
                  let cls = "bg-white border-slate-200 hover:border-[#3a3ad8] hover:bg-[#f5f7ff]";
                  if (marcada) cls = "bg-[#eef0ff] border-[#3a3ad8]";
                  if (travada) cls = "bg-white border-slate-200 opacity-70";
                  if (travada && marcada) cls = acertou ? "bg-[#dcfce7] border-[#16a34a]" : "bg-[#fee2e2] border-[#dc2626]";
                  if (revelada) cls = "bg-[#f0fdf4] border-[#16a34a] border-dashed";
                  return (
                    <button key={i} type="button" onClick={() => escolher(p.id, i)} aria-pressed={marcada} disabled={travada}
                      className={`min-h-11 disabled:cursor-default text-left border-2 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-slate-800 flex flex-wrap sm:flex-nowrap gap-x-2.5 gap-y-1 items-start transition-colors ${cls}`}>
                      <span className="font-titulo text-[#3a3ad8]" aria-hidden="true">{LETRAS[i]}</span>
                      <span className="flex-1 min-w-0">{texto}</span>
                      {travada && marcada && (
                        <span className={`basis-full sm:basis-auto pl-5 sm:pl-0 shrink-0 text-xs font-extrabold uppercase tracking-wide ${acertou ? "text-[#15803d]" : "text-[#b91c1c]"}`}>
                          {acertou ? "Sua resposta ✓" : "Sua resposta ✗"}
                        </span>
                      )}
                      {revelada && <span className="basis-full sm:basis-auto pl-5 sm:pl-0 shrink-0 text-xs font-extrabold uppercase tracking-wide text-[#15803d]">Resposta certa</span>}
                    </button>
                  );
                })}
                {travada && escolhida != null && (
                  <div className={`rounded-xl px-3.5 py-2.5 text-[15px] leading-relaxed ${acertou ? "bg-[#f0fdf4] text-[#14532d]" : "bg-[#fff7ed] text-[#7c2d12]"}`}>
                    <p className="font-extrabold">
                      {acertou ? mensagens.respostaCerta : `${mensagens.respostaErrada} A certa é a letra ${LETRAS[p.correta]}.`}
                    </p>
                    {p.explicacao && (!acertou || resultado === "erro") && <p className="mt-1">{p.explicacao}</p>}
                  </div>
                )}
              </fieldset>
            );
          })}

          {aviso && (
            <p role="status" className={`rounded-xl px-3.5 py-3 font-extrabold text-[15px] ${aviso.cls}`}>
              {aviso.texto}
              {(resultado === "erro" || resultado === "passou") && <span className="block font-bold text-sm mt-0.5">Você acertou {acertos} de {rodada.length}.</span>}
            </p>
          )}
          {resultado === "erro" && (
            <div className="flex flex-wrap items-center justify-between gap-2 -mt-1.5">
              <p className="text-sm text-slate-600 flex-[1_1_240px]">
                Leia as explicações acima e, se precisar, reveja o conteúdo e os materiais da fase. A próxima rodada traz outras perguntas.
              </p>
              {onRever && (
                <button type="button" onClick={onRever}
                  className="min-h-11 bg-white text-[#3a3ad8] border-2 border-[#c7d2fe] hover:border-[#3a3ad8] rounded-xl px-3.5 font-extrabold text-sm">
                  Rever o conteúdo
                </button>
              )}
            </div>
          )}

          {resultado === "erro" && (
            <button type="button" onClick={tentarDeNovo}
              className="min-h-11 bg-[#3a3ad8] text-white rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_3px_0_#1e1b78] active:translate-y-0.5">
              Tentar de novo
            </button>
          )}
          {resultado !== "passou" && resultado !== "erro" && (
            <button type="button" onClick={conferir}
              className="min-h-11 bg-[#3a3ad8] text-white rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_3px_0_#1e1b78] active:translate-y-0.5">
              Conferir respostas
            </button>
          )}
          {resultado === "passou" && depois}
          {resultado === "passou" && onProxima && (
            <button type="button" onClick={onProxima}
              className="min-h-11 bg-[#ffb020] text-[#12185a] rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_3px_0_#c77d00] active:translate-y-0.5">
              Próxima fase
            </button>
          )}
        </div>
      )}
    </div>
  );
}
