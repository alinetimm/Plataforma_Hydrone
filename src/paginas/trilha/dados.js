// A trilha montada uma vez a partir do conteúdo (usada pela página e pelo placar do cabeçalho).
import { fases, etapas, mensagens, anatomia } from "../../conteudo/carregar";
import { montarTrilha } from "./regras";

export const TRILHA = montarTrilha(fases, etapas);
export { mensagens, anatomia };
