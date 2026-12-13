// Confere o sorteio das rodadas do mini-quiz com uma semente fixa.
// Uso: npm run testar-sorteio
// Para cada banco de quizzes/, simula uma sessão de mil rodadas seguidas e confere:
// - cada rodada tem PERGUNTAS_POR_RODADA perguntas distintas;
// - depois do embaralhamento, `correta` aponta para o mesmo texto do banco;
// - nenhuma rodada repete exatamente o conjunto da anterior;
// - enquanto há perguntas não vistas, a rodada só usa perguntas novas.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sortearRodada, PERGUNTAS_POR_RODADA } from "../src/paginas/trilha/regras.js";

const RODADAS = 1000;
const pasta = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "conteudo", "quizzes");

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
  const original = new Map(banco.map((p) => [p.id, p]));
  const aleatorio = gerador(1234 + n);
  const vistas = new Set();
  let anterior = [];

  for (let r = 1; r <= RODADAS; r++) {
    const naoVistas = banco.length - vistas.size;
    const rodada = sortearRodada(banco, PERGUNTAS_POR_RODADA, [...vistas], aleatorio, anterior);
    const ids = rodada.map((p) => p.id);
    const onde = `${arquivo}, rodada ${r}`;

    if (ids.length !== PERGUNTAS_POR_RODADA || new Set(ids).size !== ids.length) {
      falhas.push(`${onde}: esperava ${PERGUNTAS_POR_RODADA} perguntas distintas, veio [${ids}]`);
    }
    for (const p of rodada) {
      const certa = original.get(p.id);
      if (p.opcoes[p.correta] !== certa.opcoes[certa.correta]) falhas.push(`${onde}: a correta de ${p.id} mudou de texto`);
      if ([...p.opcoes].sort().join("|") !== [...certa.opcoes].sort().join("|")) falhas.push(`${onde}: as opções de ${p.id} mudaram`);
    }
    if (anterior.length && ids.length === anterior.length && ids.every((id) => anterior.includes(id))) {
      falhas.push(`${onde}: repetiu o conjunto da rodada anterior`);
    }
    if (naoVistas >= PERGUNTAS_POR_RODADA && ids.some((id) => vistas.has(id))) {
      falhas.push(`${onde}: usou pergunta já vista havendo ${naoVistas} novas`);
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
console.log(`Sorteio ok: ${rodadasFeitas} rodadas (${RODADAS} por banco), sem falhas.`);
