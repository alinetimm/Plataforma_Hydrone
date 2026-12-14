// Painel da etapa selecionada: piada, texto, vídeo ou link, materiais, foto interativa, selo, mini-quiz e revisão final
// (nas etapas com quiz, em abas "Conteúdo" e "Mini-quiz").
import { forwardRef, useId, useRef, useState } from "react";
import { Link } from "react-router";
import Markdown from "react-markdown";
import MiniQuiz from "./MiniQuiz";
import Selo from "./Selo";
import { FotoComPontos, ControlesFoto } from "./FotoInterativa";
import { Cadeado, Play, Externo, Livro, Ferramenta, Estrela } from "./Icones";
import { ROTULO_TIPO, rotuloFase, perguntasDaEtapa, sortearRodada, sortearRevisao, bancosDoCaminho } from "./regras";

// O corpo vem do Markdown da etapa: introdução, subtítulos (###) e listas de pontos.
const markdown = {
  p: (props) => <p className="text-base leading-relaxed text-slate-800 mb-3 last:mb-0" {...props} />,
  h3: (props) => <h3 className="font-extrabold text-[17px] text-[#12185a] mt-5 mb-1.5" {...props} />,
  strong: (props) => <strong className="font-extrabold text-[#12185a]" {...props} />,
  ul: (props) => <ul className="list-disc pl-5 text-[15px] leading-relaxed text-slate-700 space-y-1 mb-3 last:mb-0 marker:text-[#3a3ad8]" {...props} />,
  ol: (props) => <ol className="list-decimal pl-5 text-[15px] leading-relaxed text-slate-700 space-y-1 mb-3 last:mb-0 marker:text-[#3a3ad8]" {...props} />,
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#3a3ad8] underline font-semibold">{children}</a>,
  code: (props) => <code className="bg-slate-100 rounded px-1 text-[0.9em]" {...props} />,
};

function CartaoExterno({ url, titulo, sub, icone, corIcone }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="flex gap-3.5 items-center bg-[#12185a] text-white rounded-2xl p-3.5 no-underline shadow-[0_3px_0_#0a0f3d] hover:bg-[#1a2170]">
      <span className="flex-[0_0_52px] h-[52px] rounded-[14px] flex items-center justify-center" style={{ background: corIcone }}>{icone}</span>
      <span className="flex flex-col gap-0.5">
        <span className="font-extrabold text-base">{titulo}</span>
        <span className="text-sm text-[#c7d2fe]">{sub}</span>
      </span>
    </a>
  );
}

// "Para saber mais": leituras, vídeo-aulas e materiais práticos (campo `materiais` do frontmatter).
const TIPO_MATERIAL = {
  video: { rotulo: "Vídeo-aula", cor: "#e5342b", icone: <Play tamanho={18} /> },
  leitura: { rotulo: "Leitura", cor: "#3a3ad8", icone: <Livro /> },
  pratica: { rotulo: "Prática", cor: "#1fa37a", icone: <Ferramenta /> },
};

function Materiais({ itens }) {
  return (
    <section aria-label="Para saber mais" className="rounded-2xl bg-[#f5f7fb] p-4">
      <h3 className="font-titulo text-[22px] text-[#12185a]">Para saber mais</h3>
      <p className="text-sm text-slate-600 mb-3">Materiais que ajudam a entender a fase e a passar no quiz. Abrem em outra aba.</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {itens.map((m) => {
          const t = TIPO_MATERIAL[m.tipo] || TIPO_MATERIAL.leitura;
          return (
            <li key={m.url}>
              <a href={m.url} target="_blank" rel="noopener noreferrer"
                className="h-full min-h-11 flex gap-3 items-start rounded-xl bg-white border border-slate-200 p-3 hover:border-[#3a3ad8] hover:bg-[#f5f7ff] transition-colors">
                <span className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: t.cor }}>{t.icone}</span>
                <span className="min-w-0">
                  <span className="block font-extrabold text-[15px] leading-snug text-[#12185a]">{m.titulo}</span>
                  <span className="block mt-0.5 text-[13px] text-slate-600">
                    {t.rotulo}{m.fonte ? ` · ${m.fonte}` : ""}{m.idioma === "en" ? " · em inglês" : ""}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Etapas com quiz ganham duas abas: "Conteúdo" (texto e materiais) e "Mini-quiz". As duas ficam
// montadas (a inativa só fica escondida), então dá para voltar ao texto no meio do quiz sem perder as respostas.
function Abas({ conteudo, quiz, estrelas, revisao = false }) {
  const [aba, setAba] = useState("conteudo");
  const topo = useRef(null);
  const id = useId();
  const abas = [
    { id: "conteudo", rotulo: "Conteúdo" },
    { id: "quiz", rotulo: revisao ? "Revisão" : "Mini-quiz" },
  ];
  const trocar = (a, foco = false) => {
    setAba(a);
    requestAnimationFrame(() => {
      if (foco) document.getElementById(`${id}-aba-${a}`)?.focus();
      const el = topo.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };
  // Setas do teclado alternam entre as abas (padrão de abas da ARIA).
  const teclas = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    trocar(aba === "conteudo" ? "quiz" : "conteudo", true);
  };

  return (
    <div ref={topo} className="flex flex-col gap-4 scroll-mt-20">
      <div role="tablist" aria-label="Partes da fase" onKeyDown={teclas} className="flex gap-1 bg-[#eef2fb] p-1 rounded-2xl">
        {abas.map((a) => {
          const ativa = aba === a.id;
          return (
            <button key={a.id} id={`${id}-aba-${a.id}`} type="button" role="tab" aria-selected={ativa}
              aria-controls={`${id}-painel-${a.id}`} tabIndex={ativa ? 0 : -1} onClick={() => trocar(a.id)}
              className={`flex-1 min-h-11 rounded-xl px-3 font-extrabold text-[15px] flex items-center justify-center gap-1.5 transition-colors ${
                ativa ? "bg-white text-[#12185a] shadow-[0_1px_3px_rgba(18,24,90,0.18)]" : "text-slate-600 hover:text-[#12185a]"}`}>
              {a.rotulo}
              {a.id === "quiz" && estrelas > 0 && (
                <span className="flex items-center gap-0.5 text-[13px] text-[#8a5300]">
                  <Estrela tamanho={15} />{estrelas}<span className="sr-only"> {estrelas === 1 ? "estrela" : "estrelas"}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div id={`${id}-painel-conteudo`} role="tabpanel" aria-labelledby={`${id}-aba-conteudo`} hidden={aba !== "conteudo"}
        className="flex flex-col gap-3.5">
        {conteudo}
        <button type="button" onClick={() => trocar("quiz")}
          className="min-h-11 bg-[#ffb020] text-[#12185a] rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_3px_0_#c77d00] active:translate-y-0.5">
          {revisao ? (estrelas > 0 ? "Ver a revisão" : "Começar a revisão") : estrelas > 0 ? "Ver o mini-quiz" : "Ir para o mini-quiz"}
        </button>
      </div>

      <div id={`${id}-painel-quiz`} role="tabpanel" aria-labelledby={`${id}-aba-quiz`} hidden={aba !== "quiz"}>
        {quiz(() => trocar("conteudo"))}
      </div>
    </div>
  );
}

const PainelFase = forwardRef(function PainelFase(
  { trilha, etapa, grupo, liberada, registro, mensagens, foto, onConcluir, onProxima },
  ref,
) {
  const concluida = !!registro?.estrelas;

  const conteudo = (
    <>
      <p className="bg-[#fff8e6] border border-dashed border-[#f0b44c] rounded-[14px] px-3.5 py-2.5 text-[15px] font-bold text-[#6b4200]">{etapa.piada}</p>
      <div><Markdown components={markdown}>{etapa.corpo}</Markdown></div>

      {etapa.fotoEquipe && (
        <img src="/img/equipe_workshop.webp" width={1600} height={900} loading="lazy"
          alt="Equipe do Hydrone reunida no workshop do projeto"
          className="w-full h-auto rounded-2xl" />
      )}

      {etapa.video && (
        <>
          <CartaoExterno url={etapa.video.url} titulo={etapa.video.titulo} sub={`${etapa.video.canal} · abre no YouTube`}
            icone={<Play />} corIcone="#ff3b30" />
          {etapa.video.nota && <p className="text-sm text-slate-600 italic">{etapa.video.nota}</p>}
        </>
      )}

      {etapa.link && (
        <CartaoExterno url={etapa.link.url} titulo={etapa.link.titulo} sub={etapa.link.sub} icone={<Externo />} corIcone="#1fa37a" />
      )}

      {etapa.tipo === "foto" && foto && (
        <>
          <ControlesFoto foto={foto} />
          <div className="bg-[#12185a] rounded-2xl p-3"><FotoComPontos foto={foto} /></div>
          {concluida && (
            <p className="bg-[#dcfce7] rounded-[14px] px-3.5 py-3 font-extrabold text-[#14532d] text-[15px]">
              Desafio concluído com {registro.estrelas} {registro.estrelas === 1 ? "estrela" : "estrelas"}.
            </p>
          )}
          {foto.completo && onProxima && (
            <button type="button" onClick={onProxima}
              className="min-h-11 bg-[#ffb020] text-[#12185a] rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_3px_0_#c77d00]">
              Próxima fase
            </button>
          )}
        </>
      )}

      {etapa.tipo === "selo" && (
        <Selo conquistado={concluida} onResgatar={() => onConcluir({ estrelas: 3, tentativas: 1 })}>
          {concluida && onProxima && (
            <button type="button" onClick={onProxima}
              className="min-h-11 bg-white text-[#12185a] rounded-[14px] px-5 font-extrabold shadow-[0_3px_0_#8f9bd6]">
              Próxima fase
            </button>
          )}
        </Selo>
      )}

      {etapa.materiais?.length > 0 && <Materiais itens={etapa.materiais} />}
    </>
  );

  // Rodada da etapa: sorteio do próprio banco ou, na revisão final, cenários + perguntas do caminho.
  const revisao = etapa.tipo === "revisao";
  const sortear = (vistas, anterior) => (revisao
    ? sortearRevisao(etapa.quiz, bancosDoCaminho(trilha, grupo), vistas, Math.random, anterior)
    : sortearRodada(etapa.quiz, perguntasDaEtapa(etapa), vistas, Math.random, anterior));

  return (
    <aside ref={ref} aria-label="Fase selecionada" tabIndex={-1}
      className="bg-white rounded-3xl border border-[#dbe3f5] shadow-[0_12px_32px_-18px_rgba(18,24,90,0.35)] p-5 sm:p-7 scroll-mt-20 outline-none">
      <div className="flex gap-2 flex-wrap mb-2.5">
        <span className="bg-[#e0e7ff] text-[#1e1b78] font-extrabold text-[13px] px-2.5 py-1 rounded-lg">{rotuloFase(trilha, etapa.id)}</span>
        <span className="bg-[#fff3d6] text-[#8a5300] font-extrabold text-[13px] px-2.5 py-1 rounded-lg">{ROTULO_TIPO[etapa.tipo]}</span>
      </div>
      <h2 className="font-titulo text-[28px] sm:text-[32px] leading-[1.1] text-[#12185a] mb-4">{etapa.titulo}</h2>

      {!liberada ? (
        <div className="flex gap-3 items-center bg-[#eef2f8] rounded-2xl p-4">
          <Cadeado tamanho={32} />
          <p className="text-base font-bold text-slate-700">{mensagens.bloqueado}</p>
        </div>
      ) : etapa.quiz ? (
        <Abas key={etapa.id} conteudo={conteudo} estrelas={registro?.estrelas || 0} revisao={revisao}
          quiz={(onRever) => (
            <MiniQuiz etapaId={etapa.id} tipo={etapa.tipo} sortear={sortear} mensagens={mensagens} registro={registro}
              onPassar={onConcluir} onProxima={onProxima} onRever={onRever}
              depois={revisao && (
                <div className="flex flex-wrap gap-2.5">
                  <Link to="/trilha/certificado" className="flex-1 min-h-11 inline-flex items-center justify-center bg-[#ffb020] text-[#12185a] rounded-[14px] px-5 font-extrabold shadow-[0_3px_0_#c77d00]">
                    Ver meu certificado
                  </Link>
                  <Link to="/ensaios" className="flex-1 min-h-11 inline-flex items-center justify-center bg-white text-[#12185a] border-2 border-[#e3e8f5] rounded-[14px] px-5 font-extrabold">
                    Ir para os Ensaios
                  </Link>
                </div>
              )} />
          )} />
      ) : (
        <div className="flex flex-col gap-3.5">{conteudo}</div>
      )}
    </aside>
  );
});

export default PainelFase;
