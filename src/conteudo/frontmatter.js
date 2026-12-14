// Separa o frontmatter YAML do corpo Markdown de uma etapa da trilha.
// Usado pelo app (carregar.js) e pelo validador (scripts/validar-conteudo.mjs).
import { parse } from "yaml";

const PADRAO = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export function lerEtapa(texto, arquivo = "") {
  const m = String(texto).match(PADRAO);
  if (!m) throw new Error(`${arquivo}: falta o frontmatter entre linhas "---"`);
  const dados = parse(m[1]) ?? {};
  return { ...dados, corpo: m[2].trim() };
}

export const TIPOS = ["leitura", "video", "foto", "selo", "revisao"];
export const TIPOS_COM_QUIZ = ["leitura", "video", "revisao"];
export const TIPOS_MATERIAL = ["video", "leitura", "pratica"];
