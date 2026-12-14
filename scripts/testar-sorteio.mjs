// Confere o sorteio das rodadas do mini-quiz com uma semente fixa.
// Uso: npm run testar-sorteio
// Para cada banco de quizzes/, simula uma sessão de mil rodadas seguidas e confere:
// - cada rodada tem o tamanho da etapa (perguntasPorRodada, PERGUNTAS_POR_RODADA ou, na revisão
//   final, REVISAO.cenarios) e perguntas distintas;
// - depois do embaralhamento, `correta` aponta para o mesmo texto do banco;
// - nenhuma rodada repete exatamente o conjunto da anterior;
// - enquanto há perguntas não vistas, a rodada só usa perguntas novas.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sortearRodada, sortearRevisao, PERGUNTAS_POR_RODADA, REVISAO } from "../src/paginas/trilha/regras.js";
import { lerEtapa } from "../src/conteudo/frontmatter.js";

const RODADAS = 1000;
const conteudo = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "conteudo");
const pasta = join(conteudo, "quizzes");
const etapaDe = (arquivo) => lerEtapa(readFileSync(join(conteudo, "trilha", arquivo.replace(".json", ".md")), "utf8"));

// Gerador com semente (mulberry32): o mesmo resultado a cada execução.
function gerador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const falhas = [];
let rodadasFeitas = 0;

for (const [n, arquivo] of readdirSync(pasta).filter((f) => f.endsWith(".json")).sort().entries()) {
  const banco = JSON.parse(readFileSync(join(pasta, arquivo), "utf8"));
  const etapa = etapaDe(arquivo);
  const N = etapa.tipo === "revisao" ? REVISAO.cenarios : etapa.perguntasPorRodada ?? PERGUNTAS_POR_RODADA;
  const original = new Map(banco.map((p) => [p.id, p]));
  const aleatorio = gerador(1234 + n);
  const vistas = new Set();
  let anterior = [];

  for (let r = 1; r <= RODADAS; r++) {
    const naoVistas = banco.length - vistas.size;
    const rodada = sortearRodada(banco, N, [...vistas], aleatorio, anterior);
    const ids = rodada.map((p) => p.id);
    const onde = `${arquivo}, rodada ${r}`;

    if (ids.length !== N || new Set(ids).size !== ids.length) {
      falhas.push(`${onde}: esperava ${N} perguntas distintas, veio [${ids}]`);
    }
    for (const p of rodada) {
      const certa = original.get(p.id);
      if (p.opcoes[p.correta] !== certa.opcoes[certa.correta]) falhas.push(`${onde}: a correta de ${p.id} mudou de texto`);
      if ([...p.opcoes].sort().join("|") !== [...certa.opcoes].sort().join("|")) falhas.push(`${onde}: as opções de ${p.id} mudaram`);
    }
    if (anterior.length && ids.length === anterior.length && ids.every((id) => anterior.includes(id))) {
      falhas.push(`${onde}: repetiu o conjunto da rodada anterior`);
    }
    if (naoVistas >= N && ids.some((id) => vistas.has(id))) {
      falhas.push(`${onde}: usou pergunta já vista havendo ${naoVistas} novas`);
    }

    ids.forEach((id) => vistas.add(id));
    anterior = ids;
    rodadasFeitas += 1;
  }
}

// Revisão final: cenários + uma pergunta de cada uma de REVISAO.sorteadas etapas do caminho.
{
  const arquivos = readdirSync(pasta).filter((f) => f.endsWith(".json"));
  const bancos = Object.fromEntries(arquivos.map((f) => [f.replace(".json", ""), JSON.parse(readFileSync(join(pasta, f), "utf8"))]));
  const cenarios = bancos.final;
  const doCaminho = Object.entries(bancos).filter(([id]) => id !== "final").map(([, b]) => b);
  const origem = new Map(Object.entries(bancos).flatMap(([id, b]) => b.map((p) => [p.id, id])));
  const aleatorio = gerador(99);
  const vistas = new Set();
  let anterior = [];
  for (let r = 1; r <= RODADAS; r++) {
    const rodada = sortearRevisao(cenarios, doCaminho, [...vistas], aleatorio, anterior);
    const ids = rodada.map((p) => p.id);
    const onde = `revisão final, rodada ${r}`;
    const total = REVISAO.cenarios + REVISAO.sorteadas;
    if (ids.length !== total || new Set(ids).size !== total) falhas.push(`${onde}: esperava ${total} perguntas distintas, veio [${ids}]`);
    const deCenarios = ids.filter((id) => origem.get(id) === "final").length;
    if (deCenarios !== REVISAO.cenarios) falhas.push(`${onde}: ${deCenarios} cenários em vez de ${REVISAO.cenarios}`);
    const etapas = ids.filter((id) => origem.get(id) !== "final").map((id) => origem.get(id));
    if (new Set(etapas).size !== etapas.length) falhas.push(`${onde}: repetiu etapa nas sorteadas [${etapas}]`);
    for (const p of rodada) {
      const certa = bancos[origem.get(p.id)].find((x) => x.id === p.id);
      if (p.opcoes[p.correta] !== certa.opcoes[certa.correta]) falhas.push(`${onde}: a correta de ${p.id} mudou de texto`);
    }
    ids.forEach((id) => vistas.add(id));
    anterior = ids;
    rodadasFeitas += 1;
  }
}

if (falhas.length) {
  console.error(`Sorteio com ${falhas.length} problema(s):\n`);
  for (const f of falhas.slice(0, 30)) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`Sorteio ok: ${rodadasFeitas} rodadas (${RODADAS} por banco e ${RODADAS} da revisão final), sem falhas.`);
