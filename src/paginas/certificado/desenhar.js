// Desenha o certificado num <canvas> (A4 deitado). A mesma imagem serve de prévia na tela,
// de PNG e de página do PDF, então o que a pessoa vê é exatamente o que baixa.
// As fontes da plataforma (Contrail One e Nunito) já estão carregadas pela página; sem rede,
// caem na fonte do sistema.

export const LARGURA = 1123; // A4 deitado em 96 dpi; o desenho é feito nessa escala
export const ALTURA = 794;

const COR = { marinho: "#12185a", destaque: "#3a3ad8", apoio: "#4a5280", ouro: "#ffb020", borda: "#dbe3f5", fundo: "#f4f7fd" };
const TITULO = '"Contrail One", "Arial Narrow", sans-serif';
const TEXTO = 'Nunito, ui-sans-serif, system-ui, sans-serif';

const dataBR = (d) => d.toLocaleDateString("pt-BR");
const dataExtenso = (d) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
const notaBR = (n) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export async function carregarFontes() {
  if (!document.fonts?.load) return;
  await Promise.allSettled([
    document.fonts.load(`46px ${TITULO}`),
    document.fonts.load(`400 18px ${TEXTO}`),
    document.fonts.load(`700 14px ${TEXTO}`),
    document.fonts.load(`800 14px ${TEXTO}`),
  ]);
}

/** Carrega uma imagem que pode ir para o canvas sem "sujá-lo" (CORS); null se não der. */
export function carregarImagem(src) {
  return new Promise((ok) => {
    if (!src) return ok(null);
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("/")) img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
}

/** Foto do Google em tamanho maior (as URLs terminam em "=s96-c"). */
export const fotoGrande = (url) => (url ? url.replace(/=s\d+(-c)?$/, "=s512-c") : null);

function retangulo(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function quebrarLinhas(ctx, texto, largura) {
  const linhas = [];
  let linha = "";
  for (const palavra of texto.split(" ")) {
    const teste = linha ? `${linha} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && linha) { linhas.push(linha); linha = palavra; }
    else linha = teste;
  }
  if (linha) linhas.push(linha);
  return linhas;
}

function ondas(ctx) {
  const faixa = (y, cor, amplitude, fase) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= LARGURA; x += 10) ctx.lineTo(x, y + Math.sin(x / 70 + fase) * amplitude);
    ctx.lineTo(LARGURA, ALTURA);
    ctx.lineTo(0, ALTURA);
    ctx.closePath();
    ctx.fillStyle = cor;
    ctx.fill();
  };
  faixa(672, "#8fd3ff", 6, 0);
  faixa(694, "#1f78c2", 7, 1.6);
  faixa(718, "#12306b", 6, 3.1);
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ nome: string, foto: HTMLImageElement|null, logo: HTMLImageElement|null,
 *           grupo: string, nota: number, estrelas: number, maximo: number,
 *           inicio: Date, fim: Date, tempo: string }} d
 * @param {number} escala pixels por unidade do desenho (3 dá ~290 dpi no A4)
 */
export function desenharCertificado(canvas, d, escala = 3) {
  canvas.width = LARGURA * escala;
  canvas.height = ALTURA * escala;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.textBaseline = "alphabetic";

  // Fundo e cartão
  ctx.fillStyle = COR.fundo;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
  ctx.save();
  retangulo(ctx, 24, 24, LARGURA - 48, ALTURA - 48, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();
  ondas(ctx);
  ctx.fillStyle = "#cfe0ff";
  ctx.font = `700 13px ${TEXTO}`;
  ctx.textAlign = "center";
  ctx.fillText("Projeto Hydrone · NAUTEC · Universidade Federal do Rio Grande (FURG) · Financiado pela FINEP", LARGURA / 2, 752);
  ctx.restore();
  retangulo(ctx, 24, 24, LARGURA - 48, ALTURA - 48, 28);
  ctx.strokeStyle = COR.borda;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Logo
  if (d.logo) ctx.drawImage(d.logo, 92, 66, 120, 93);

  // Foto (círculo com anel dourado)
  const cx = 152 + 0, cy = 360, r = 98;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fillStyle = COR.ouro;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (d.foto) {
    const lado = Math.min(d.foto.naturalWidth, d.foto.naturalHeight);
    const sx = (d.foto.naturalWidth - lado) / 2, sy = (d.foto.naturalHeight - lado) / 2;
    ctx.drawImage(d.foto, sx, sy, lado, lado, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = COR.destaque;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `86px ${TITULO}`;
    ctx.textAlign = "center";
    ctx.fillText((d.nome.trim()[0] || "?").toUpperCase(), cx, cy + 30);
  }
  ctx.restore();

  // Texto
  const x0 = 300, larguraTexto = 740;
  ctx.textAlign = "left";
  ctx.fillStyle = COR.destaque;
  ctx.font = `800 15px ${TEXTO}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
  ctx.fillText("CERTIFICADO DE CONCLUSÃO", x0, 112);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.fillStyle = COR.marinho;
  ctx.font = `44px ${TITULO}`;
  ctx.fillText("Trilha Primeiros passos", x0, 160);

  ctx.fillStyle = COR.apoio;
  ctx.font = `400 19px ${TEXTO}`;
  ctx.fillText("Certificamos que", x0, 232);

  let tamanho = 46;
  ctx.font = `${tamanho}px ${TITULO}`;
  while (ctx.measureText(d.nome).width > larguraTexto && tamanho > 26) { tamanho -= 2; ctx.font = `${tamanho}px ${TITULO}`; }
  ctx.fillStyle = COR.marinho;
  ctx.fillText(d.nome, x0, 288);
  ctx.fillStyle = COR.ouro;
  retangulo(ctx, x0, 300, Math.min(ctx.measureText(d.nome).width, larguraTexto), 5, 3);
  ctx.fill();

  ctx.fillStyle = COR.marinho;
  ctx.font = `400 19px ${TEXTO}`;
  const frase = `concluiu a trilha de formação de novos membros do Projeto Hydrone, no grupo ${d.grupo}, `
    + `de ${dataBR(d.inicio)} a ${dataBR(d.fim)}, com todas as fases, mini-quizzes e selos.`;
  quebrarLinhas(ctx, frase, larguraTexto).forEach((l, i) => ctx.fillText(l, x0, 350 + i * 29));

  // Cartões com nota, grupo e tempo
  const cartoes = [
    ["NOTA FINAL", notaBR(d.nota), `${d.estrelas} de ${d.maximo} estrelas`],
    ["GRUPO", d.grupo, "Fase 2 · Superfície"],
    ["TEMPO", d.tempo, "da primeira à última fase"],
  ];
  const wc = 232, hc = 104, gap = 22, yc = 432;
  cartoes.forEach(([rotulo, valor, sub], i) => {
    const xc = x0 + i * (wc + gap);
    retangulo(ctx, xc, yc, wc, hc, 18);
    ctx.fillStyle = COR.fundo;
    ctx.fill();
    ctx.strokeStyle = COR.borda;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = COR.apoio;
    ctx.font = `800 12px ${TEXTO}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.fillText(rotulo, xc + 18, yc + 28);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.fillStyle = COR.marinho;
    let t = 32;
    ctx.font = `${t}px ${TITULO}`;
    while (ctx.measureText(valor).width > wc - 36 && t > 18) { t -= 2; ctx.font = `${t}px ${TITULO}`; }
    ctx.fillText(valor, xc + 18, yc + 66);
    ctx.fillStyle = COR.apoio;
    ctx.font = `400 13px ${TEXTO}`;
    ctx.fillText(sub, xc + 18, yc + 89);
  });

  // Data e assinatura
  ctx.fillStyle = COR.apoio;
  ctx.font = `400 16px ${TEXTO}`;
  ctx.fillText(`Rio Grande (RS), ${dataExtenso(d.fim)}`, x0, 622);
  const xa = 770, wa = 270;
  ctx.strokeStyle = COR.marinho;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(xa, 598);
  ctx.lineTo(xa + wa, 598);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = COR.marinho;
  ctx.font = `700 15px ${TEXTO}`;
  ctx.fillText("Coordenação do Projeto Hydrone", xa + wa / 2, 620);
  ctx.fillStyle = COR.apoio;
  ctx.font = `400 13px ${TEXTO}`;
  ctx.fillText("NAUTEC · FURG", xa + wa / 2, 640);
}
