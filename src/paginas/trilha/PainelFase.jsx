// Painel da etapa selecionada: piada, texto, vídeo ou link, foto interativa, selo e mini-quiz.
import { forwardRef } from "react";
import { Link } from "react-router";
import Markdown from "react-markdown";
import MiniQuiz from "./MiniQuiz";
import Selo from "./Selo";
import { FotoComPontos, ControlesFoto } from "./FotoInterativa";
import { Cadeado, Play, Externo } from "./Icones";
import { ROTULO_TIPO, rotuloFase } from "./regras";

// O corpo vem do Markdown da etapa: parágrafo de introdução e lista de pontos.
const markdown = {
  p: (props) => <p className="text-base leading-relaxed text-slate-800" {...props} />,
  ul: (props) => <ul className="list-disc pl-5 text-[15px] leading-relaxed text-slate-700 space-y-0.5" {...props} />,
  ol: (props) => <ol className="list-decimal pl-5 text-[15px] leading-relaxed text-slate-700 space-y-0.5" {...props} />,
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#3a3ad8] underline font-semibold">{children}</a>,
  code: (props) => <code className="bg-slate-100 rounded px-1 text-[0.9em]" {...props} />,
};

function CartaoExterno({ url, titulo, sub, icone, corIcone }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="flex gap-3.5 items-center bg-[#12185a] text-white rounded-2xl p-3.5 no-underline shadow-[0_5px_0_#0a0f3d] hover:bg-[#1a2170]">
      <span className="flex-[0_0_52px] h-[52px] rounded-[14px] flex items-center justify-center" style={{ background: corIcone }}>{icone}</span>
      <span className="flex flex-col gap-0.5">
        <span className="font-extrabold text-base">{titulo}</span>
        <span className="text-sm text-[#c7d2fe]">{sub}</span>
      </span>
    </a>
  );
}

const PainelFase = forwardRef(function PainelFase(
  { trilha, etapa, liberada, registro, mensagens, foto, fotoNoPainel, onAbrirPalco, palcoAberto, onConcluir, onProxima },
  ref,
) {
  const concluida = !!registro?.estrelas;

  return (
    <aside ref={ref} aria-label="Fase selecionada" tabIndex={-1}
      className="bg-white rounded-3xl border-4 border-[#0a0f3d] shadow-[0_8px_0_#0a0f3d] p-5 sm:p-6 scroll-mt-4 outline-none">
      <div className="flex gap-2 flex-wrap mb-2.5">
        <span className="bg-[#e0e7ff] text-[#1e1b78] font-extrabold text-[13px] px-2.5 py-1 rounded-lg">{rotuloFase(trilha, etapa.id)}</span>
        <span className="bg-[#fff3d6] text-[#8a5300] font-extrabold text-[13px] px-2.5 py-1 rounded-lg">{ROTULO_TIPO[etapa.tipo]}</span>
      </div>
      <h2 className="font-titulo text-[28px] sm:text-[32px] leading-[1.1] text-[#12185a] mb-3">{etapa.titulo}</h2>

      {!liberada ? (
        <div className="flex gap-3 items-center bg-[#eef2f8] rounded-2xl p-4">
          <Cadeado tamanho={32} />
          <p className="text-base font-bold text-slate-700">{mensagens.bloqueado}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          <p className="bg-[#fff8e6] border-2 border-dashed border-[#f0b44c] rounded-[14px] px-3.5 py-2.5 text-[15px] font-bold text-[#6b4200]">{etapa.piada}</p>
          <Markdown components={markdown}>{etapa.corpo}</Markdown>

          {etapa.fotoEquipe && (
            <img src="/img/equipe_workshop.webp" width={1600} height={900} loading="lazy"
              alt="Equipe do Hydrone reunida no workshop do projeto"
              className="w-full h-auto rounded-2xl border-[3px] border-[#0a0f3d]" />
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
              <ControlesFoto foto={foto} onAbrirPalco={onAbrirPalco} />
              {fotoNoPainel && <div className="bg-[#12185a] rounded-2xl p-3"><FotoComPontos foto={foto} /></div>}
              {!fotoNoPainel && !palcoAberto && (
                <button type="button" onClick={onAbrirPalco}
                  className="min-h-11 bg-[#3a3ad8] text-white rounded-[14px] p-3.5 font-extrabold text-base shadow-[0_5px_0_#1e1b78]">
                  Abrir a foto interativa
                </button>
              )}
              {concluida && (
                <p className="bg-[#dcfce7] rounded-[14px] px-3.5 py-3 font-extrabold text-[#14532d] text-[15px]">
                  Desafio concluído com {registro.estrelas} {registro.estrelas === 1 ? "estrela" : "estrelas"}.
                </p>
              )}
              {foto.completo && onProxima && (
                <button type="button" onClick={onProxima}
                  className="min-h-11 bg-[#ffb020] text-[#12185a] rounded-[14px] p-3.5 font-extrabold text-[17px] shadow-[0_5px_0_#c77d00]">
                  Próxima fase
                </button>
              )}
            </>
          )}

          {etapa.tipo === "selo" && (
            <Selo conquistado={concluida} onResgatar={() => onConcluir({ estrelas: 3, tentativas: 1 })}>
              {concluida && etapa.id === trilha.fundo.nos[trilha.fundo.nos.length - 1] && (
                <Link to="/ensaios" className="min-h-11 inline-flex items-center bg-white text-[#12185a] rounded-[14px] px-5 font-extrabold shadow-[0_5px_0_#8f9bd6]">
                  Ir para os Ensaios
                </Link>
              )}
              {concluida && onProxima && (
                <button type="button" onClick={onProxima}
                  className="min-h-11 bg-white text-[#12185a] rounded-[14px] px-5 font-extrabold shadow-[0_5px_0_#8f9bd6]">
                  Próxima fase
                </button>
              )}
            </Selo>
          )}

          {etapa.quiz && (
            <MiniQuiz key={etapa.id} etapaId={etapa.id} quiz={etapa.quiz} mensagens={mensagens} registro={registro}
              onPassar={onConcluir} onProxima={onProxima} />
          )}
        </div>
      )}
    </aside>
  );
});

export default PainelFase;
