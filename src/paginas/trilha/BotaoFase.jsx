// Uma etapa no mapa: círculo de 76×72 px (92×88 no final) com estado, estrelas, título e balão "Começar".
// Estados: concluída (dourado com ✓ ou medalha), disponível (branca com número), travada (cinza com cadeado).
import { Estrela, Medalha, Cadeado, Check } from "./Icones";

export default function BotaoFase({ etapa, numero, feita, liberada, estrelas, selecionada, proxima, deslocamento = 0, grande = false, onAbrir }) {
  const selo = etapa.tipo === "selo";
  let fundo = "#ffffff", sombra = "#3a3ad8";
  if (feita) { fundo = "#ffb020"; sombra = "#c77d00"; }
  else if (!liberada) { fundo = "#c9d3e3"; sombra = "#8f9db5"; }
  const estado = feita ? "concluída" : liberada ? "disponível" : "bloqueada";

  return (
    <div data-etapa={etapa.id} className="flex flex-col items-center gap-1.5" style={{ transform: `translateX(${deslocamento}px)` }}>
      {proxima && (
        <span className="bg-white text-[#3a3ad8] font-extrabold text-[13px] px-2.5 py-1 rounded-[10px] border-2 border-[#3a3ad8]">Começar</span>
      )}
      {feita && !selo && (
        <div className="flex gap-0.5" aria-hidden="true">
          {[0, 1, 2].map((k) => <Estrela key={k} cor={k < estrelas ? "#ffb020" : "#e2e8f0"} borda="#b7791f" />)}
        </div>
      )}
      <button type="button" onClick={onAbrir}
        aria-label={`${etapa.titulo} (${estado}${feita && !selo ? `, ${estrelas} de 3 estrelas` : ""})`}
        aria-current={selecionada ? "step" : undefined}
        className={`no-trilha rounded-full flex items-center justify-center p-0 border-4 ${grande ? "w-[92px] h-[88px]" : "w-[76px] h-[72px]"}`}
        style={{ background: fundo, borderColor: selecionada ? "#ff5a36" : fundo, boxShadow: `0 4px 0 ${sombra}` }}>
        {feita && !selo && <Check />}
        {!feita && !liberada && <Cadeado tamanho={grande ? 30 : 28} />}
        {selo && (feita || liberada) && <Medalha tamanho={grande ? 42 : 36} cor={feita ? "#ffffff" : "#3a3ad8"} />}
        {!feita && liberada && !selo && <span className="font-titulo text-[30px] text-[#3a3ad8]">{numero}</span>}
      </button>
      <span className={`text-[#12185a] font-extrabold text-sm px-2.5 py-1 rounded-[10px] text-center max-w-[190px] ${liberada ? "bg-white" : "bg-[#e2e8f0]"}`}>
        {etapa.titulo}
      </span>
    </div>
  );
}
