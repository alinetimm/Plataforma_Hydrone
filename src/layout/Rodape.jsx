// Rodapé comum da plataforma, discreto, no fim do conteúdo de todas as páginas.
export default function Rodape() {
  return (
    <footer className="border-t-2 border-[#e3e8f5] text-slate-500 text-sm py-5">
      <div className="px-4 sm:px-6 flex flex-wrap justify-between gap-x-6 gap-y-1">
        <span>Projeto Hydrone · NAUTEC · Universidade Federal do Rio Grande (FURG)</span>
        {/* TODO: e-mail de contato do projeto (pendência de conteúdo, perguntar à Aline). */}
        <span>Financiado pela FINEP · Parceria UFMG, UFPel e IFSul</span>
      </div>
    </footer>
  );
}
