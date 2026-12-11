// Rodapé comum da plataforma, conforme referencia/prototipo-sobre.dc.html.
export default function Rodape() {
  return (
    <footer className="bg-[#0a0f3d] text-[#a5b4fc] py-7 text-sm">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap justify-between gap-3">
        <span>Projeto Hydrone · NAUTEC · Universidade Federal do Rio Grande (FURG)</span>
        {/* TODO: e-mail de contato do projeto (pendência de conteúdo, perguntar à Aline). */}
        <span>Financiado pela FINEP · Parceria UFMG, UFPel e IFSul</span>
      </div>
    </footer>
  );
}
