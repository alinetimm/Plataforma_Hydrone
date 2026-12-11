// Etapa do tipo selo: medalha e botão "Resgatar selo".
import { Medalha } from "./Icones";

export default function Selo({ conquistado, onResgatar, children }) {
  return (
    <div className="flex flex-col items-center gap-3 bg-[#12185a] rounded-[20px] p-6 text-center">
      <div className="w-[120px] h-[120px] rounded-full border-[6px] border-white flex items-center justify-center shadow-[0_8px_0_#0a0f3d]"
        style={{ background: conquistado ? "#ffb020" : "#26307a" }}>
        <Medalha tamanho={64} cor={conquistado ? "#ffffff" : "#8f9bd6"} traco={2} />
      </div>
      {conquistado ? (
        <p role="status" className="text-[#ffd27a] font-extrabold text-[17px]">Selo conquistado!</p>
      ) : (
        <button type="button" onClick={onResgatar}
          className="min-h-11 bg-[#ffb020] text-[#12185a] rounded-[14px] px-[22px] py-3.5 font-extrabold text-[17px] shadow-[0_5px_0_#c77d00] active:translate-y-0.5">
          Resgatar selo
        </button>
      )}
      {children}
    </div>
  );
}
