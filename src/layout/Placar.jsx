// Placar da trilha (estrelas e selos), na barra superior de todas as páginas.
// No celular mostra só ícone e número; o nome fica para o leitor de tela.
import { useProgresso } from "../paginas/trilha/useProgresso";
import { TRILHA } from "../paginas/trilha/dados";
import { placar } from "../paginas/trilha/regras";
import { Estrela, Medalha } from "../paginas/trilha/Icones";

export default function Placar() {
  const { fases } = useProgresso();
  const { estrelas, selos } = placar(TRILHA, fases);
  const item = "flex items-center gap-1.5 px-3 min-h-9 rounded-full font-extrabold text-[15px] border-2";
  const rotulo = (texto) => <span className="sr-only sm:not-sr-only">{texto}</span>;
  return (
    <div className="flex gap-2" aria-label="Seu placar">
      <span className={`${item} bg-[#fff6e0] border-[#ffe1a1] text-[#8a5300]`}>
        <Estrela tamanho={18} />{estrelas}{rotulo(estrelas === 1 ? " estrela" : " estrelas")}
      </span>
      <span className={`${item} bg-[#eef1ff] border-[#d5dcff] text-[#2f2fb8]`}>
        <Medalha tamanho={18} cor="#3a3ad8" />{selos}{rotulo(selos === 1 ? " selo" : " selos")}
      </span>
    </div>
  );
}
