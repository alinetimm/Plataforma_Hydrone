// Certificado de conclusão da trilha (rota /trilha/certificado).
// Mostra nome completo (editável), foto (a do Google ou outra escolhida), grupo, nota de 0 a 10
// e tempo da primeira à última fase. A prévia é o mesmo canvas que vira PNG e PDF.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Award, Download, ImageDown, ImageUp, Loader2, RotateCcw } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import Carregando from "../../layout/Carregando";
import { useProgresso } from "../trilha/useProgresso";
import { TRILHA } from "../trilha/dados";
import { resumoCertificado, textoTempo, andamento } from "../trilha/regras";
import { desenharCertificado, carregarFontes, carregarImagem, fotoGrande } from "./desenhar";

const LADO_FOTO = 320; // a foto escolhida é reduzida para caber folgada no documento do Firestore

// Recorta a foto escolhida no centro, em quadrado, e devolve um JPEG pequeno (data URL).
async function reduzirFoto(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
    const lado = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = c.height = LADO_FOTO;
    c.getContext("2d").drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, LADO_FOTO, LADO_FOTO);
    return c.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const nomeArquivo = (nome) => `Certificado Hydrone - ${nome.trim() || "membro"}`;

export default function Certificado() {
  const { usuario } = useAuth();
  const { carregado, fases, grupo, nomeCompleto, fotoCertificado, salvarCertificado } = useProgresso();
  const resumo = resumoCertificado(TRILHA, fases, grupo);
  const [nome, setNome] = useState("");
  const [imagens, setImagens] = useState({ foto: null, logo: null, prontas: false });
  const [ocupado, setOcupado] = useState("");
  const [erro, setErro] = useState("");
  const canvas = useRef(null);
  const arquivo = useRef(null);

  // Nome: o salvo no progresso ou, na primeira vez, o da conta.
  useEffect(() => { if (carregado) setNome(nomeCompleto || usuario?.nome || ""); }, [carregado, nomeCompleto, usuario?.nome]);

  const fonteFoto = fotoCertificado || fotoGrande(usuario?.foto);
  useEffect(() => {
    let vivo = true;
    (async () => {
      await carregarFontes();
      const [foto, logo] = await Promise.all([carregarImagem(fonteFoto), carregarImagem("/hydrone-logo.png")]);
      if (vivo) setImagens({ foto, logo, prontas: true });
    })();
    return () => { vivo = false; };
  }, [fonteFoto]);

  const dados = resumo.concluido && {
    nome: nome.trim() || "Seu nome",
    foto: imagens.foto, logo: imagens.logo,
    grupo: resumo.grupo.label, nota: resumo.nota, estrelas: resumo.estrelas, maximo: resumo.maximo,
    inicio: resumo.inicio, fim: resumo.fim, tempo: textoTempo(resumo.dias),
  };
  const chave = dados && imagens.prontas ? JSON.stringify({ ...dados, foto: fonteFoto, logo: !!imagens.logo }) : "";
  useEffect(() => {
    if (chave && canvas.current) desenharCertificado(canvas.current, dados, 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  if (!carregado) return <Carregando />;

  if (!resumo.concluido) {
    const { feitas, total } = andamento(TRILHA, fases, grupo);
    return (
      <section className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-[640px] mx-auto bg-white rounded-3xl border border-[#dbe3f5] p-6 sm:p-8 text-center">
          <span className="mx-auto mb-4 w-16 h-16 rounded-full bg-[#fff6e0] text-[#c77d00] flex items-center justify-center"><Award size={32} aria-hidden="true" /></span>
          <h1 className="font-titulo text-3xl text-[#12185a]">Seu certificado está te esperando</h1>
          <p className="mt-3 text-slate-600">Ele aparece aqui quando você concluir a trilha, com o selo final da fase 3. Você já fez {feitas} de {total} fases.</p>
          <Link to="/trilha" className="mt-6 inline-flex min-h-11 items-center px-5 rounded-xl bg-[#3a3ad8] text-white font-extrabold shadow-[0_3px_0_#1e1b78]">Voltar para a trilha</Link>
        </div>
      </section>
    );
  }

  const salvarNome = () => {
    const limpo = nome.trim().replace(/\s+/g, " ");
    if (limpo && limpo !== nomeCompleto) salvarCertificado({ nomeCompleto: limpo });
  };

  const escolherFoto = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setErro("");
    if (!f.type.startsWith("image/")) { setErro("Escolha um arquivo de imagem (JPG ou PNG)."); return; }
    try { salvarCertificado({ fotoCertificado: await reduzirFoto(f) }); }
    catch { setErro("Não foi possível ler essa foto. Tente outra, em JPG ou PNG."); }
  };

  const baixarPng = () => {
    salvarNome();
    canvas.current.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${nomeArquivo(nome)}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  };

  const baixarPdf = async () => {
    salvarNome();
    setOcupado("pdf");
    setErro("");
    try {
      const { jsPDF } = await import("jspdf");
      const grande = document.createElement("canvas");
      desenharCertificado(grande, dados, 3);
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      pdf.addImage(grande.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 297, 210);
      pdf.setProperties({ title: nomeArquivo(nome), subject: "Certificado de conclusão da trilha Primeiros passos" });
      pdf.save(`${nomeArquivo(nome)}.pdf`);
    } catch {
      setErro("Não foi possível gerar o PDF. Tente baixar a imagem.");
    } finally {
      setOcupado("");
    }
  };

  const botao = "min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-4 font-extrabold text-sm";
  return (
    <section className="flex-1 px-4 sm:px-6 py-5 sm:py-6">
      <div className="max-w-[1280px] mx-auto flex flex-col xl:flex-row gap-6 items-start">
        <div className="w-full xl:flex-1 min-w-0">
          <h1 className="font-titulo text-3xl sm:text-4xl text-[#12185a]">Seu certificado</h1>
          <p className="mt-1 mb-4 text-slate-600">Parabéns por concluir a trilha! Confira seu nome e sua foto e baixe o certificado.</p>
          <div className="bg-white rounded-3xl border border-[#dbe3f5] p-2 sm:p-3 shadow-[0_12px_32px_-18px_rgba(18,24,90,0.35)]">
            {imagens.prontas
              ? <canvas ref={canvas} role="img" aria-label={`Certificado de conclusão de ${dados.nome}, grupo ${dados.grupo}, nota ${dados.nota}`} className="w-full h-auto rounded-2xl" />
              : <div className="aspect-[1123/794] flex items-center justify-center text-slate-500 gap-2"><Loader2 className="animate-spin" size={20} /> Montando o certificado…</div>}
          </div>
        </div>

        <aside className="w-full xl:w-[340px] shrink-0 xl:sticky xl:top-20 bg-white rounded-3xl border border-[#dbe3f5] p-5 flex flex-col gap-5">
          <div>
            <label htmlFor="nome-certificado" className="block font-extrabold text-[#12185a] mb-1.5">Nome completo</label>
            <input id="nome-certificado" value={nome} onChange={(e) => setNome(e.target.value)} onBlur={salvarNome} maxLength={80}
              autoComplete="name" className="w-full min-h-11 rounded-xl border-2 border-[#dbe3f5] px-3 text-base focus:outline-none focus:border-[#3a3ad8]" />
            <p className="mt-1.5 text-sm text-slate-500">Como deve aparecer no certificado. Fica salvo no seu progresso.</p>
          </div>

          <div>
            <p className="font-extrabold text-[#12185a] mb-1.5">Foto</p>
            <div className="flex items-center gap-3">
              {fonteFoto
                ? <img src={fonteFoto} alt="" referrerPolicy="no-referrer" className="w-14 h-14 rounded-full object-cover ring-4 ring-[#ffb020]" />
                : <span className="w-14 h-14 rounded-full bg-[#3a3ad8] text-white font-titulo text-2xl flex items-center justify-center ring-4 ring-[#ffb020]">{(nome.trim()[0] || "?").toUpperCase()}</span>}
              <div className="flex flex-col gap-1.5">
                <button type="button" onClick={() => arquivo.current?.click()} className={`${botao} bg-white border-2 border-[#e3e8f5] text-[#12185a] hover:bg-[#f1f4fb]`}>
                  <ImageUp size={18} aria-hidden="true" /> Escolher outra foto
                </button>
                {fotoCertificado && (
                  <button type="button" onClick={() => salvarCertificado({ fotoCertificado: null })} className="text-sm font-bold text-[#3a3ad8] inline-flex items-center gap-1.5 min-h-11">
                    <RotateCcw size={15} aria-hidden="true" /> {usuario?.foto ? "Usar a foto do Google" : "Tirar a foto"}
                  </button>
                )}
              </div>
            </div>
            <input ref={arquivo} type="file" accept="image/*" onChange={escolherFoto} className="sr-only" tabIndex={-1} aria-hidden="true" />
            {!imagens.foto && imagens.prontas && <p className="mt-1.5 text-sm text-slate-500">Sem foto, o certificado mostra a inicial do seu nome.</p>}
          </div>

          <dl className="grid grid-cols-3 gap-2 text-center">
            {[["Nota", resumo.nota.toLocaleString("pt-BR", { minimumFractionDigits: 1 })], ["Grupo", resumo.grupo.label], ["Tempo", textoTempo(resumo.dias)]].map(([r, v]) => (
              <div key={r} className="rounded-2xl bg-[#f4f7fd] border border-[#dbe3f5] px-2 py-2.5">
                <dt className="text-xs font-extrabold text-slate-500">{r}</dt>
                <dd className="font-titulo text-lg leading-tight text-[#12185a] break-words">{v}</dd>
              </div>
            ))}
          </dl>

          {erro && <p role="alert" className="text-sm font-bold text-rose-700">{erro}</p>}
          <div className="flex flex-col gap-2">
            <button type="button" onClick={baixarPdf} disabled={!imagens.prontas || ocupado === "pdf"}
              className={`${botao} bg-[#3a3ad8] hover:bg-[#2f2fb8] text-white shadow-[0_3px_0_#1e1b78] disabled:opacity-60`}>
              {ocupado === "pdf" ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Download size={18} aria-hidden="true" />} Baixar PDF
            </button>
            <button type="button" onClick={baixarPng} disabled={!imagens.prontas}
              className={`${botao} bg-white border-2 border-[#e3e8f5] text-[#12185a] hover:bg-[#f1f4fb] disabled:opacity-60`}>
              <ImageDown size={18} aria-hidden="true" /> Baixar imagem (PNG)
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
