// Regras do jogo da trilha, sem React nem Firebase (fáceis de testar).
// `progresso` é o mapa `fases` do Firestore: { [idDaEtapa]: { estrelas, tentativas, concluidaEm } }.

/** Monta a estrutura da trilha a partir de trilha.json e das etapas carregadas. */
export function montarTrilha(fases, etapas) {
  const [ceu, superficie, fundo] = fases;
  const grupos = Object.entries(superficie.grupos).map(([id, g]) => ({ id, label: g.label, nos: g.nos }));
  return { ceu, superficie: { ...superficie, grupos }, fundo, etapas };
}

export const feita = (progresso, id) => !!progresso?.[id]?.estrelas;

/** Em qual fase (e grupo) fica a etapa. */
export function localizar(trilha, id) {
  if (trilha.ceu.nos.includes(id)) return { fase: trilha.ceu, grupo: null, indice: trilha.ceu.nos.indexOf(id) };
  for (const g of trilha.superficie.grupos) {
    if (g.nos.includes(id)) return { fase: trilha.superficie, grupo: g, indice: g.nos.indexOf(id) };
  }
  if (trilha.fundo.nos.includes(id)) return { fase: trilha.fundo, grupo: null, indice: trilha.fundo.nos.indexOf(id) };
  return null;
}

/** Último nó do grupo: o selo dele. */
export const seloDoGrupo = (trilha, grupoId) => {
  const g = trilha.superficie.grupos.find((x) => x.id === grupoId);
  return g ? g.nos[g.nos.length - 1] : null;
};

/**
 * Etapa liberada?
 * - Céu: a primeira está sempre aberta; cada uma libera a seguinte.
 * - Superfície: tudo travado até o selo de `superficie.requer` (trip); dentro do grupo, em sequência.
 * - Fundo: libera com o selo do grupo escolhido.
 */
export function liberada(trilha, progresso, grupoId, id) {
  const onde = localizar(trilha, id);
  if (!onde) return false;
  if (onde.fase === trilha.ceu) return onde.indice === 0 || feita(progresso, trilha.ceu.nos[onde.indice - 1]);
  if (onde.fase === trilha.superficie) {
    if (!feita(progresso, trilha.superficie.requer)) return false;
    return onde.indice === 0 || feita(progresso, onde.grupo.nos[onde.indice - 1]);
  }
  if (onde.indice > 0) return feita(progresso, trilha.fundo.nos[onde.indice - 1]);
  return feita(progresso, seloDoGrupo(trilha, grupoId));
}

/** Caminho atual: base comum, grupo escolhido e final. */
export function caminho(trilha, grupoId) {
  const g = trilha.superficie.grupos.find((x) => x.id === grupoId) || trilha.superficie.grupos[0];
  return [...trilha.ceu.nos, ...g.nos, ...trilha.fundo.nos];
}

/** Próxima etapa disponível no caminho (ganha o balão "Começar"), ou null se acabou. */
export function proximaDisponivel(trilha, progresso, grupoId) {
  return caminho(trilha, grupoId).find((id) => !feita(progresso, id) && liberada(trilha, progresso, grupoId, id)) ?? null;
}

/** Etapa seguinte no caminho, para o botão "Próxima fase". */
export function seguinte(trilha, grupoId, id) {
  const c = caminho(trilha, grupoId);
  const i = c.indexOf(id);
  return i >= 0 && i < c.length - 1 ? c[i + 1] : null;
}

/** Placar: estrelas das etapas comuns e quantidade de selos. */
export function placar(trilha, progresso) {
  let estrelas = 0;
  let selos = 0;
  for (const [id, f] of Object.entries(progresso || {})) {
    const etapa = trilha.etapas[id];
    if (!etapa || !f?.estrelas) continue;
    if (etapa.tipo === "selo") selos += 1;
    else estrelas += f.estrelas;
  }
  return { estrelas, selos };
}

/** Barra "N de M fases" do caminho atual. */
export function andamento(trilha, progresso, grupoId) {
  const c = caminho(trilha, grupoId);
  const feitas = c.filter((id) => feita(progresso, id)).length;
  return { feitas, total: c.length };
}

/** Estrelas do mini-quiz: 3 na 1ª tentativa, 2 na 2ª, 1 depois disso. */
export const estrelasDoQuiz = (tentativas) => (tentativas <= 1 ? 3 : tentativas === 2 ? 2 : 1);

/** Estrelas do desafio da foto: 0 erros dá 3, até 2 dá 2, mais que isso dá 1. */
export const estrelasDoDesafio = (erros) => (erros === 0 ? 3 : erros <= 2 ? 2 : 1);

export const ROTULO_TIPO = {
  leitura: "Leitura + mini-quiz",
  video: "Vídeo + mini-quiz",
  foto: "Foto interativa + desafio",
  selo: "Selo",
  revisao: "Revisão final",
};

/** Rótulo "Fase N · …" do painel. */
export function rotuloFase(trilha, id) {
  const onde = localizar(trilha, id);
  if (!onde) return "";
  if (onde.fase === trilha.ceu) return "Fase 1 · Céu";
  if (onde.fase === trilha.superficie) return `Fase 2 · ${onde.grupo.label}`;
  return "Fase 3 · Fundo";
}

// ── Sorteios ──
// Funções puras: recebem o gerador de números aleatórios (`aleatorio`, como Math.random)
// para dar para testar com uma semente fixa.

/** Fisher–Yates: devolve uma cópia embaralhada da lista. */
export function embaralhar(lista, aleatorio) {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const mesmoConjunto = (a, b) => !!a && !!b && a.length === b.length && a.every((x) => b.includes(x));

/**
 * Sorteia `n` ids distintos, evitando repetir exatamente o conjunto `anterior`
 * (quando há ids suficientes para isso). A ordem do resultado é a ordem em que serão pedidos.
 */
export function sortearPontos(ids, n, anterior, aleatorio) {
  const qtd = Math.min(n, ids.length);
  let sorteio = embaralhar(ids, aleatorio).slice(0, qtd);
  if (ids.length > qtd) {
    for (let tentativa = 0; mesmoConjunto(sorteio, anterior) && tentativa < 20; tentativa++) {
      sorteio = embaralhar(ids, aleatorio).slice(0, qtd);
    }
    // Garantia final: troca uma peça por outra que ficou de fora.
    if (mesmoConjunto(sorteio, anterior)) {
      const fora = ids.find((id) => !sorteio.includes(id));
      sorteio = [...sorteio.slice(0, -1), fora];
    }
  }
  return sorteio;
}

// ── Mini-quiz: rodadas sorteadas do banco ──

/** Quantas perguntas cada rodada mostra. O validador exige bancos com pelo menos isso + 3. */
/** Perguntas por rodada quando a etapa não define `perguntasPorRodada` no frontmatter. */
export const PERGUNTAS_POR_RODADA = 5;
/** Quantos erros a rodada de uma etapa aceita (decisão da Aline em 14/12/2026). */
export const ERROS_PERMITIDOS = 1;
/** Revisão final: perguntas de cenário do banco próprio + perguntas sorteadas dos quizzes do caminho. */
export const REVISAO = { cenarios: 6, sorteadas: 4, aprovacao: 0.8 };

/** Tamanho da rodada de uma etapa (a revisão final soma cenários e sorteadas). */
export const perguntasDaEtapa = (etapa) =>
  etapa?.tipo === "revisao" ? REVISAO.cenarios + REVISAO.sorteadas : etapa?.perguntasPorRodada ?? PERGUNTAS_POR_RODADA;

/** Passou na rodada? Etapas: até ERROS_PERMITIDOS erros. Revisão final: pelo menos 80% de acerto. */
export const passou = (tipo, acertos, total) =>
  tipo === "revisao" ? acertos >= Math.ceil(total * REVISAO.aprovacao) : total - acertos <= ERROS_PERMITIDOS;

/** Texto da regra, mostrado acima das perguntas. */
export const textoRegra = (tipo, total) =>
  tipo === "revisao"
    ? `Para passar: acerte pelo menos ${Math.ceil(total * REVISAO.aprovacao)} de ${total}.`
    : `Para passar: no máximo ${ERROS_PERMITIDOS} erro em ${total} perguntas.`;

/** Embaralha as 4 opções e recalcula o índice da correta. Devolve uma cópia da pergunta. */
export function embaralharOpcoes(pergunta, aleatorio) {
  const ordem = embaralhar(pergunta.opcoes.map((_, i) => i), aleatorio);
  return {
    ...pergunta,
    opcoes: ordem.map((i) => pergunta.opcoes[i]),
    correta: ordem.indexOf(pergunta.correta),
  };
}

/**
 * Sorteia uma rodada de `n` perguntas distintas do `banco`, já com as opções embaralhadas.
 * Prioridade: perguntas que a pessoa ainda não viu (`vistas`, ids), depois as já vistas
 * que não estavam na rodada `anterior` (ids), e só por último as da rodada anterior.
 * Assim a rodada nunca repete exatamente o conjunto anterior (se o banco tiver mais que `n`).
 */
export function sortearRodada(banco, n, vistas, aleatorio, anterior = []) {
  const jaVista = new Set(vistas);
  const naAnterior = new Set(anterior);
  const novas = banco.filter((p) => !jaVista.has(p.id) && !naAnterior.has(p.id));
  const repetidas = banco.filter((p) => jaVista.has(p.id) && !naAnterior.has(p.id));
  const daAnterior = banco.filter((p) => naAnterior.has(p.id));
  const escolhidas = [
    ...embaralhar(novas, aleatorio),
    ...embaralhar(repetidas, aleatorio),
    ...embaralhar(daAnterior, aleatorio),
  ].slice(0, n);
  return embaralhar(escolhidas, aleatorio).map((p) => embaralharOpcoes(p, aleatorio));
}

/**
 * Rodada da revisão final: REVISAO.cenarios perguntas do banco de cenários e REVISAO.sorteadas
 * dos quizzes do caminho da pessoa (uma de cada etapa sorteada, sem repetir etapa), tudo embaralhado.
 * `bancos` é a lista de bancos das etapas com quiz do caminho (base + grupo).
 */
export function sortearRevisao(cenarios, bancos, vistas, aleatorio, anterior = []) {
  const deCenarios = sortearRodada(cenarios, REVISAO.cenarios, vistas, aleatorio, anterior);
  const etapas = embaralhar(bancos.filter((b) => b?.length), aleatorio).slice(0, REVISAO.sorteadas);
  const doCaminho = etapas.map((banco) => sortearRodada(banco, 1, vistas, aleatorio, anterior)[0]);
  return embaralhar([...deCenarios, ...doCaminho], aleatorio);
}

/** Bancos de quiz das etapas do caminho (base + grupo), sem a própria revisão. */
export const bancosDoCaminho = (trilha, grupoId) =>
  caminho(trilha, grupoId).map((id) => trilha.etapas[id]).filter((e) => e?.quiz && e.tipo !== "revisao").map((e) => e.quiz);

/** Data de uma etapa concluída (Timestamp do Firestore, Date ou nada). */
const dataDe = (v) => (v?.toDate ? v.toDate() : v instanceof Date ? v : null);

/**
 * Resumo para o certificado. Só vale com a etapa `final` concluída.
 * - grupo: o escolhido, se o selo dele foi conquistado; senão, o primeiro grupo com selo.
 * - nota: estrelas das etapas (sem selos) do caminho base + grupo + final, de 0 a 10, uma casa.
 * - tempo: da primeira etapa concluída até a conclusão da `final`.
 */
export function resumoCertificado(trilha, progresso, grupoId) {
  const idFinal = trilha.fundo.nos[trilha.fundo.nos.length - 1];
  if (!feita(progresso, idFinal)) return { concluido: false };
  const grupos = trilha.superficie.grupos;
  const grupo = (grupos.find((g) => g.id === grupoId && feita(progresso, seloDoGrupo(trilha, g.id)))
    || grupos.find((g) => feita(progresso, seloDoGrupo(trilha, g.id))) || grupos[0]);
  const comNota = caminho(trilha, grupo.id).filter((id) => trilha.etapas[id]?.tipo !== "selo");
  const estrelas = comNota.reduce((t, id) => t + (progresso[id]?.estrelas || 0), 0);
  const maximo = comNota.length * 3;
  const nota = maximo ? Math.round((estrelas / maximo) * 100) / 10 : 0;
  const datas = Object.values(progresso).map((f) => dataDe(f?.concluidaEm)).filter(Boolean);
  const fim = dataDe(progresso[idFinal]?.concluidaEm) || new Date();
  const inicio = datas.length ? new Date(Math.min(...datas.map((d) => d.getTime()))) : fim;
  const dias = (fim - inicio) / 86400000;
  return { concluido: true, grupo, estrelas, maximo, nota, inicio, fim, dias };
}

/** "em menos de um dia", "1 dia", "12 dias". */
export const textoTempo = (dias) => (dias < 1 ? "menos de um dia" : `${Math.round(dias)} ${Math.round(dias) === 1 ? "dia" : "dias"}`);
