// Carrega o conteúdo da trilha (no build, pelo Vite): estrutura, etapas, quizzes e a foto interativa.
// Para editar a trilha, mexa só nos arquivos desta pasta; `npm run validar-conteudo` confere tudo.
import trilha from "./trilha.json";
import anatomia from "./anatomia.json";
import { lerEtapa } from "./frontmatter";

const arquivosMd = import.meta.glob("./trilha/*.md", { eager: true, query: "?raw", import: "default" });
const arquivosQuiz = import.meta.glob("./quizzes/*.json", { eager: true, import: "default" });

const idDoArquivo = (caminho) => caminho.split("/").pop().replace(/\.(md|json)$/, "");

const quizzes = Object.fromEntries(Object.entries(arquivosQuiz).map(([c, q]) => [idDoArquivo(c), q]));

/** Etapas por id: frontmatter + `corpo` (Markdown) + `quiz` (quando houver). */
export const etapas = Object.fromEntries(
  Object.entries(arquivosMd).map(([caminho, texto]) => {
    const id = idDoArquivo(caminho);
    return [id, { ...lerEtapa(texto, caminho), id, quiz: quizzes[id] || null }];
  }),
);

export const fases = trilha.fases;
export const mensagens = trilha.mensagens;
export { anatomia };
