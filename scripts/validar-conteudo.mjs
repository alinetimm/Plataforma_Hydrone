// Confere o conteúdo da trilha antes do build ou de um pull request.
// Uso: npm run validar-conteudo
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { lerEtapa, TIPOS, TIPOS_COM_QUIZ, TIPOS_MATERIAL } from "../src/conteudo/frontmatter.js";
import { PERGUNTAS_POR_RODADA, REVISAO } from "../src/paginas/trilha/regras.js";

// Cada quiz é um banco: cada rodada sorteia N perguntas dele (perguntasPorRodada da etapa, ou
// PERGUNTAS_POR_RODADA; na revisão final, REVISAO.cenarios). O banco precisa de pelo menos N + 3.
const minimoNoBanco = (n) => Math.max(6, n + 3);
// Alerta (não é erro) quando a resposta certa costuma ser a opção mais longa: é a pista mais comum.
const LIMITE_CERTA_MAIS_LONGA = 0.4;
const avisos = [];

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "conteudo");
const erros = [];
const erro = (msg) => erros.push(msg);
const lerJson = (caminho) => {
  try { return JSON.parse(readFileSync(caminho, "utf8")); }
  catch (e) { erro(`${caminho}: JSON inválido (${e.message})`); return null; }
};

const trilha = lerJson(join(raiz, "trilha.json")) || { fases: [], mensagens: {} };

// Ids de etapa, na ordem em que aparecem em trilha.json.
const ids = [];
for (const fase of trilha.fases || []) {
  if (Array.isArray(fase.nos)) ids.push(...fase.nos);
  for (const [grupo, def] of Object.entries(fase.grupos || {})) {
    if (!Array.isArray(def.nos) || !def.nos.length) erro(`trilha.json: o grupo "${grupo}" não tem etapas`);
    else ids.push(...def.nos);
  }
}
if (!ids.length) erro("trilha.json: nenhuma etapa encontrada");
for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) erro(`trilha.json: a etapa "${id}" aparece mais de uma vez`);
for (const id of ["trip", "final"]) if (!ids.includes(id)) erro(`trilha.json: falta a etapa "${id}", que as travas usam`);

// Mensagens que a interface usa.
const msg = trilha.mensagens || {};
for (const chave of ["avisoQuiz", "faltando", "bloqueado", "semTripulante", "respostaCerta", "respostaErrada"]) {
  if (typeof msg[chave] !== "string" || !msg[chave].trim()) erro(`trilha.json: falta mensagens.${chave}`);
}
for (const chave of ["erro", "acerto"]) {
  if (!Array.isArray(msg[chave]) || msg[chave].length !== 3) erro(`trilha.json: mensagens.${chave} precisa ter 3 frases`);
}

// Cada etapa: .md com frontmatter válido e, se for leitura ou vídeo, quiz válido.
for (const id of ids) {
  const md = join(raiz, "trilha", `${id}.md`);
  if (!existsSync(md)) { erro(`trilha/${id}.md não existe`); continue; }
  let etapa;
  try { etapa = lerEtapa(readFileSync(md, "utf8"), `trilha/${id}.md`); }
  catch (e) { erro(e.message); continue; }

  if (etapa.id !== id) erro(`trilha/${id}.md: o id do frontmatter é "${etapa.id}", deveria ser "${id}"`);
  if (!etapa.titulo) erro(`trilha/${id}.md: falta titulo`);
  if (!etapa.piada) erro(`trilha/${id}.md: falta piada`);
  if (!TIPOS.includes(etapa.tipo)) erro(`trilha/${id}.md: tipo "${etapa.tipo}" inválido (use ${TIPOS.join(", ")})`);
  if (etapa.tipo === "video" && !etapa.video?.url) erro(`trilha/${id}.md: etapa de vídeo sem video.url`);
  if (etapa.video && !/^https:\/\//.test(etapa.video.url || "")) erro(`trilha/${id}.md: video.url precisa começar com https://`);
  if (etapa.link && !/^https:\/\//.test(etapa.link.url || "")) erro(`trilha/${id}.md: link.url precisa começar com https://`);
  if (etapa.materiais != null) {
    if (!Array.isArray(etapa.materiais)) erro(`trilha/${id}.md: "materiais" precisa ser uma lista`);
    else etapa.materiais.forEach((m, i) => {
      const onde = `trilha/${id}.md, material ${i + 1}`;
      if (!TIPOS_MATERIAL.includes(m?.tipo)) erro(`${onde}: tipo "${m?.tipo}" inválido (use ${TIPOS_MATERIAL.join(", ")})`);
      if (typeof m?.titulo !== "string" || !m.titulo.trim()) erro(`${onde}: falta titulo`);
      if (!/^https:\/\//.test(m?.url || "")) erro(`${onde}: url precisa começar com https://`);
      if (m?.idioma != null && !["pt", "en"].includes(m.idioma)) erro(`${onde}: idioma precisa ser "pt" ou "en"`);
    });
  }

  const caminhoQuiz = join(raiz, "quizzes", `${id}.json`);
  if (!TIPOS_COM_QUIZ.includes(etapa.tipo)) continue;
  if (!existsSync(caminhoQuiz)) { erro(`quizzes/${id}.json não existe (etapa de ${etapa.tipo} precisa de quiz)`); continue; }
  const quiz = lerJson(caminhoQuiz);
  if (!quiz) continue;
  if (!Array.isArray(quiz)) { erro(`quizzes/${id}.json: precisa ser uma lista de perguntas`); continue; }
  const porRodada = etapa.tipo === "revisao" ? REVISAO.cenarios : etapa.perguntasPorRodada ?? PERGUNTAS_POR_RODADA;
  if (etapa.perguntasPorRodada != null && (!Number.isInteger(etapa.perguntasPorRodada) || etapa.perguntasPorRodada < 3 || etapa.perguntasPorRodada > 10)) {
    erro(`trilha/${id}.md: "perguntasPorRodada" precisa ser um inteiro de 3 a 10`);
  }
  const minimo = minimoNoBanco(porRodada);
  if (quiz.length < minimo) erro(`quizzes/${id}.json: o banco tem ${quiz.length} perguntas, precisa de pelo menos ${minimo} (rodada de ${porRodada})`);
  const maisLonga = quiz.filter((p) => {
    const tam = (p.opcoes || []).map((o) => String(o).length);
    const max = Math.max(...tam);
    return tam[p.correta] === max && tam.filter((t) => t === max).length === 1;
  }).length;
  if (quiz.length && maisLonga / quiz.length > LIMITE_CERTA_MAIS_LONGA) {
    avisos.push(`quizzes/${id}.json: a certa é a opção mais longa em ${maisLonga} de ${quiz.length} perguntas (deixe as erradas do mesmo tamanho)`);
  }
  quiz.forEach((p, i) => {
    const onde = `quizzes/${id}.json, pergunta ${i + 1}${p?.id ? ` (${p.id})` : ""}`;
    if (!p.id) erro(`${onde}: falta id`);
    if (!p.pergunta) erro(`${onde}: falta o texto da pergunta`);
    if (!Array.isArray(p.opcoes) || p.opcoes.length !== 4 || p.opcoes.some((o) => typeof o !== "string" || !o.trim())) {
      erro(`${onde}: precisa de 4 opções preenchidas`);
    } else if (new Set(p.opcoes.map((o) => o.trim().toLowerCase())).size !== 4) {
      erro(`${onde}: as 4 opções precisam ser diferentes`);
    }
    if (!Number.isInteger(p.correta) || p.correta < 0 || p.correta > 3) erro(`${onde}: "correta" precisa ser 0, 1, 2 ou 3`);
    if (p.explicacao != null && (typeof p.explicacao !== "string" || !p.explicacao.trim())) erro(`${onde}: "explicacao" precisa ser um texto`);
  });
  const idsPerguntas = quiz.map((p) => p.id);
  if (new Set(idsPerguntas).size !== idsPerguntas.length) erro(`quizzes/${id}.json: ids de pergunta repetidos`);
}

// Arquivos soltos que nenhuma etapa usa (provável erro de digitação no id).
for (const pasta of ["trilha", "quizzes"]) {
  for (const arq of readdirSync(join(raiz, pasta))) {
    const id = arq.replace(/\.(md|json)$/, "");
    if (!ids.includes(id)) erro(`${pasta}/${arq} não corresponde a nenhuma etapa de trilha.json`);
  }
}

// Foto interativa: vistas, pontos e desafio sorteado.
const anatomia = lerJson(join(raiz, "anatomia.json"));
if (anatomia) {
  const vistas = Array.isArray(anatomia.vistas) ? anatomia.vistas : [];
  if (!vistas.length) erro("anatomia.json: falta a lista vistas");
  for (const v of vistas) {
    const onde = `anatomia.json, vista ${JSON.stringify(v.id)}`;
    for (const campo of ["id", "nome", "imagem", "alt"]) if (typeof v[campo] !== "string" || !v[campo].trim()) erro(`${onde}: falta ${campo}`);
    for (const campo of ["largura", "altura"]) if (!Number.isInteger(v[campo]) || v[campo] <= 0) erro(`${onde}: ${campo} precisa ser um inteiro positivo`);
    if (v.imagem && !existsSync(join(raiz, "..", "..", "public", v.imagem))) erro(`${onde}: a imagem ${v.imagem} não existe em public/`);
  }
  const idsVistas = vistas.map((v) => v.id);
  if (new Set(idsVistas).size !== idsVistas.length) erro("anatomia.json: ids de vista repetidos");

  const pontos = Array.isArray(anatomia.pontos) ? anatomia.pontos : [];
  if (!pontos.length) erro("anatomia.json: nenhum ponto");
  for (const p of pontos) {
    const onde = `anatomia.json, ponto ${JSON.stringify(p.id)}`;
    if (!p.id || !p.nome || !p.texto) erro(`${onde}: falta id, nome ou texto`);
    if (!idsVistas.includes(p.vista)) erro(`${onde}: a vista "${p.vista}" não existe`);
    for (const eixo of ["x", "y"]) {
      if (typeof p[eixo] !== "number" || p[eixo] < 0 || p[eixo] > 100) erro(`${onde}: ${eixo} precisa estar entre 0 e 100`);
    }
  }
  const idsPontos = pontos.map((p) => p.id);
  for (const id of new Set(idsPontos.filter((id, i) => idsPontos.indexOf(id) !== i))) erro(`anatomia.json: o ponto "${id}" aparece mais de uma vez`);

  const qtd = anatomia.desafio?.quantidade;
  if (!Number.isInteger(qtd) || qtd < 1 || qtd > pontos.length) erro(`anatomia.json: desafio.quantidade precisa ser um inteiro entre 1 e ${pontos.length}`);
}

// Vídeos do Sobre nós (videos.json): lista que pode ficar vazia (a seção some).
const MAX_VIDEO_MB = 25;
const publico = (caminho) => join(raiz, "..", "..", "public", caminho);
const videos = lerJson(join(raiz, "videos.json"));
if (videos && !Array.isArray(videos)) erro("videos.json: precisa ser uma lista");
for (const [i, v] of (Array.isArray(videos) ? videos : []).entries()) {
  const onde = `videos.json, vídeo ${i + 1}`;
  if (typeof v.titulo !== "string" || !v.titulo.trim()) erro(`${onde}: falta o título`);
  if (v.descricao != null && typeof v.descricao !== "string") erro(`${onde}: "descricao" precisa ser texto`);
  if (v.tipo === "arquivo") {
    if (typeof v.arquivo !== "string" || !v.arquivo.startsWith("/")) erro(`${onde}: "arquivo" precisa ser um caminho começando com /`);
    else if (!existsSync(publico(v.arquivo))) erro(`${onde}: o arquivo ${v.arquivo} não existe em public/`);
    else if (statSync(publico(v.arquivo)).size > MAX_VIDEO_MB * 1024 * 1024) erro(`${onde}: ${v.arquivo} passa de ${MAX_VIDEO_MB} MB (publique no YouTube e use tipo "youtube")`);
    if (v.poster != null && (typeof v.poster !== "string" || !existsSync(publico(v.poster)))) erro(`${onde}: o poster ${v.poster} não existe em public/`);
  } else if (v.tipo === "youtube") {
    if (typeof v.youtubeId !== "string" || !/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)) erro(`${onde}: "youtubeId" precisa ser o id de 11 caracteres do vídeo`);
  } else {
    erro(`${onde}: "tipo" precisa ser "arquivo" ou "youtube"`);
  }
}

if (avisos.length) {
  console.warn(`Atenção (${avisos.length}):`);
  for (const a of avisos) console.warn(`  ! ${a}`);
  console.warn("");
}
if (erros.length) {
  console.error(`Conteúdo com ${erros.length} problema(s):\n`);
  for (const e of erros) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`Conteúdo ok: ${ids.length} etapas, ${ids.filter((id) => existsSync(join(raiz, "quizzes", `${id}.json`))).length} quizzes e ${anatomia?.pontos?.length ?? 0} pontos em ${anatomia?.vistas?.length ?? 0} vistas na foto, ${Array.isArray(videos) ? videos.length : 0} vídeo(s) no Sobre nós.`);
