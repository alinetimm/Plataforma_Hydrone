# Plataforma Hydrone: instruções para o Claude Code

Este repositório é a **Plataforma Hydrone**, a evolução do Planejador de Experimentos (`alinetimm/planejador-experimentos`). Ele começou como um clone do planejador, com o histórico preservado, e a plataforma é construída em cima desse código. A plataforma junta três áreas num app só:

1. **Sobre nós**: página pública sobre o projeto, os veículos, os grupos e a equipe.
2. **Primeiros passos**: trilha de aprendizado gamificada para novos membros, com mini-quizzes que liberam a fase seguinte.
3. **Ensaios**: o Planejador de Experimentos atual, migrado para dentro da plataforma sem perder nenhuma função.

O projeto Hydrone é financiado pela FINEP e executado pela FURG (NAUTEC), em parceria com UFMG, UFPel e IFSul. A interface é toda em português do Brasil.

## Decisões já tomadas (não reabrir sem perguntar)

- Repositório novo, com o mesmo backend Firebase do planejador (`hydrone-6ca76`).
- A trilha tem só conteúdo e mini-quizzes. Não há exercícios com entregável nem revisão de líder.
- Identidade única e lúdica em toda a plataforma (decisão da Aline em 14/12/2026, revendo o "Sobre nós sóbrio"). O Sobre nós fica mais visual, com fotos.
- Sem ofensiva de dias seguidos nem metas da semana: não combinam com o uso do time.
- Sobre nós é público (sem login). O direito de imagem de todas as pessoas das fotos já está garantido.
- O conteúdo usa ROS 2 **Jazzy** e **pymavlink**. Não mencionar MAVROS.
- Há uma fase de treinamento no Taiga do projeto (https://taigac3.furg.br/).
- Terminologia: sempre "ensaio", nunca "corrida".

## Como trabalhar comigo (Aline)

- Trabalhe **uma fase de cada vez** (lista em "Fases de implementação"). Ao fim de cada fase, pare, mostre o que mudou e como testar, e espere meu OK antes de seguir.
- Qualquer decisão estrutural que não esteja aqui: proponha com prós e contras e pergunte antes de implementar.
- Remotes: `origin` é o repositório novo, onde vão todos os pushes. `planejador` é o repositório antigo, só para consulta, e **nunca recebe push**.
- Código, comentários, mensagens de commit e interface em português.
- **Nunca se adicione aos commits.** Os commits e PRs não podem ter:
  - trailer `Co-Authored-By: Claude`;
  - linha "Generated with Claude Code";
  - link de sessão do claude.ai;
  - qualquer outra menção ao Claude, seja na mensagem do commit, na descrição do PR, no autor ou no committer.

  Os commits saem só no nome de quem usa o repositório. O arquivo `.claude/settings.json` deste repositório já desliga a atribuição automática (`"attribution": { "commit": "", "pr": "" }`). Mesmo assim, confira a mensagem antes de cada commit e não mude esse arquivo.
- O repositório é público: nada de segredo no código. A lista de membros fica no Firestore, nunca no repositório.
- Antes de encerrar cada fase: `npm run build` sem erro, `npm run validar-conteudo` sem erro e teste na largura de celular (390 px no DevTools).

## Stack

Mesma do planejador, para a migração ser direta:

- Vite 6, React 19, Tailwind CSS v4 (`@tailwindcss/vite`), `vite-plugin-pwa`
- Firebase 12: Auth (Google e link por e-mail) e Firestore com cache local persistente. Plano Spark: **sem** Storage e **sem** Cloud Functions.
- `lucide-react`, `recharts`, `papaparse`, `jspdf`, `jspdf-autotable` (usados pelo módulo Ensaios)
- Novas dependências: `react-router` (v7) para rotas, `react-markdown` para o conteúdo da trilha e `yaml` para ler o frontmatter
- Deploy na Vercel, em projeto novo

## Backend: o mesmo projeto Firebase

- `src/firebase.js` já está no repositório. Mantenha como está: ele liga o cache persistente do Firestore (modo offline).
- `src/cloud.js` também já está aqui, com login, perfis, membros, gestor, Drive, Agenda, biblioteca e experimentos. Ele fica em `src/cloud.js` e é compartilhado pela autenticação e pelo módulo Ensaios.
- **Regras do Firestore: atenção.** Um projeto Firebase tem um único conjunto de regras. Este repositório passa a ser o **dono** de `firestore.rules` (o arquivo já veio do planejador). Acrescente a coleção nova abaixo. A partir do primeiro deploy feito daqui, ninguém publica regras pelo repositório antigo. Me avise antes do primeiro `firebase deploy --only firestore:rules`.
- Domínio novo: o domínio da Vercel precisa entrar em Firebase Console › Authentication › Settings › Authorized domains. Sem isso, o login Google, o link por e-mail e os popups de acesso ao Drive e à Agenda falham.
- Variável `VITE_DRIVE_FOLDER_ID`: a mesma do planejador, configurada também no projeto novo da Vercel.

### Coleção nova: `progresso/{uid}`

```js
{
  uid, nome,
  grupo: "prototipacao" | "autonomia" | "inspecao" | null,
  nomeCompleto: String,           // opcional, para o certificado
  fotoCertificado: String | null, // opcional: data URL JPEG de 320 px
  fases: { "<idDaFase>": { estrelas: 1 | 2 | 3, tentativas: Number, concluidaEm: Timestamp } },
  atualizadoEm: serverTimestamp(),
}
```

Os selos são fases do tipo `selo`: entram em `fases` como as outras.

```
match /progresso/{uid} {
  allow read: if autenticado() && (uid == eu() || gestor());
  allow create, update: if autenticado() && uid == eu()
                        && request.resource.data.uid == eu()
                        && request.resource.data.fases is map;
  allow delete: if gestor();
}
```

As respostas dos quizzes ficam no código, que é público. Tudo bem: o quiz é material de estudo, não prova. Não crie validação no servidor (exigiria Cloud Functions e plano Blaze).

## Estrutura sugerida

```
src/
  main.jsx
  App.jsx                  rotas
  firebase.js, cloud.js    copiados do planejador
  auth/                    AuthProvider (contexto), RotaDeMembro, Entrar.jsx, SemAcesso.jsx
  layout/                  Layout.jsx, Navegacao.jsx, Placar.jsx, areas.js, Rodape.jsx
  paginas/
    Sobre.jsx
    trilha/                Trilha.jsx, Mapa.jsx, BotaoFase.jsx, PainelFase.jsx,
                           MiniQuiz.jsx, FotoInterativa.jsx, Selo.jsx, regras.js, useProgresso.js
  modulos/ensaios/         planejador migrado
  conteudo/                trilha.json, trilha/*.md, quizzes/*.json, anatomia.json, videos.json, carregar.js
scripts/validar-conteudo.mjs
public/img/                fotos em WebP
.claude/settings.json      desliga a atribuição do Claude nos commits e PRs (versionar, não alterar)
```

O conteúdo de `src/conteudo/` e as imagens de `public/img/` já vêm prontos no pacote inicial. A pasta `referencia/` tem os protótipos aprovados.

## Rotas

| Rota | Acesso | Conteúdo |
|---|---|---|
| `/` | público | redireciona para `/sobre` |
| `/sobre` | público | Sobre nós |
| `/entrar` | público | login Google ou link por e-mail |
| `/trilha` e `/trilha/:idDaFase` | membro | mapa da trilha e painel da fase aberta |
| `/trilha/certificado` | membro | certificado de conclusão da trilha |
| `/ensaios` | membro | planejador; `?exp=<id>` continua abrindo um experimento direto |

"Membro" segue a regra que já existe: estar em `membros/{email}` ou ser gestor (`role: "admin"` ou claim `admin`). Quem entra com uma conta que não é membro vê a tela "Acesso só para membros", reaproveitada do planejador.

## Trilha: regras do jogo

**Conteúdo.** `src/conteudo/trilha.json` define as três fases, a ordem das etapas e as mensagens. Cada etapa tem um arquivo `src/conteudo/trilha/<id>.md`: frontmatter YAML (`id`, `titulo`, `tipo`, `piada` e, quando houver, `video`, `link`, `fotoEquipe`, `materiais` ou `perguntasPorRodada`), seguido do corpo em Markdown (introdução que explica o porquê do assunto, subtítulos `###` e listas com os pontos principais). `materiais` é a lista "Para saber mais" do painel: `{ tipo: "video" | "leitura" | "pratica", titulo, fonte, url, idioma? }` (`idioma: "en"` mostra "em inglês"; sem ele, vale português). Os quizzes ficam em `src/conteudo/quizzes/<id>.json`, com `{ id, pergunta, opcoes[4], correta, explicacao }` (`explicacao` é opcional, mas toda pergunta deve ter uma). A foto interativa fica em `src/conteudo/anatomia.json`. Carregue tudo com `import.meta.glob` (`eager`, `query: "?raw"` para os `.md`). Editar a trilha é editar esses arquivos e abrir um pull request.

**Tipos de etapa.** `leitura` (texto e mini-quiz), `video` (texto, cartão do YouTube que abre em nova aba e mini-quiz), `foto` (foto interativa e desafio), `selo` (botão "Resgatar selo") e `revisao` (só a etapa `final`: revisão geral, ver abaixo).

**Fases e travas.**
- Fase 1, Céu (base comum): etapas em sequência; cada uma libera a seguinte.
- Fase 2, Superfície: três abas de grupo (Prototipação, Autonomia, Inspeção). Tudo fica travado até o Selo Tripulante (`trip`). Dentro do grupo, a sequência continua. O grupo escolhido vai para `progresso.grupo`. Trocar de grupo é permitido, e o progresso fica salvo por etapa.
- Fase 3, Fundo: a etapa `final` (revisão final) libera com o selo do grupo escolhido. Passar nela libera o certificado.
- Clicar numa etapa travada abre o painel com a mensagem `mensagens.bloqueado`.
- A próxima etapa disponível ganha o balão "Começar".

**Painel em abas.** Etapas com quiz (`leitura`, `video` e `revisao`) mostram duas abas no painel: "Conteúdo" (piada, texto, vídeo ou link e "Para saber mais") e "Mini-quiz". A aba do quiz mostra as estrelas quando a etapa já foi concluída. O fim do conteúdo tem o botão "Ir para o mini-quiz", e o quiz, depois de um erro, tem "Rever o conteúdo". As duas abas ficam montadas, então trocar de aba não perde as respostas. Etapas `foto` e `selo` não têm abas.

**Mini-quiz.**
- Cada `quizzes/<id>.json` é um banco de perguntas. Cada rodada mostra `perguntasPorRodada` (frontmatter da etapa: 5 nas etapas comuns, 6 nas de mais conteúdo; sem ele, vale `PERGUNTAS_POR_RODADA`, 5, em `regras.js`), sorteadas por `sortearRodada`: dá preferência às que a pessoa ainda não viu naquela etapa, nesta sessão, e nunca repete exatamente o conjunto da rodada anterior. A ordem das 4 opções é embaralhada a cada rodada (`embaralharOpcoes`), com o índice da correta recalculado. O aviso `mensagens.avisoQuiz` fica sempre visível no topo.
- "Conferir respostas" com pergunta em branco mostra `mensagens.faltando` e não conta tentativa. Cada "Conferir" com tudo respondido conta uma tentativa.
- Regra de aprovação (decisão da Aline em 14/12/2026, `passou` em `regras.js`): nas etapas, passa com até 1 erro (`ERROS_PERMITIDOS`); na revisão final, com pelo menos 80% (8 de 10). A regra aparece acima das perguntas, e o resultado mostra "Você acertou X de Y". Depois de conferir, a opção escolhida fica verde se está certa e vermelha se está errada. Quando erra, a resposta certa é revelada (verde, com borda tracejada) e aparece a `explicacao` da pergunta. Decisão da Aline em 14/12/2026: o quiz é material de estudo, então errar tem que ensinar.
- Ao não passar, as opções da rodada travam, aparece `mensagens.erro[(tentativa - 1) % 3]` e o botão "Tentar de novo", que abre uma rodada nova, com outras perguntas.
- Ao passar, mostra `mensagens.acerto[...]`, registra as estrelas (3 na 1ª tentativa, 2 na 2ª, 1 depois disso) e aparece o botão "Próxima fase".
- Etapa concluída mostra "Fase concluída com N estrelas" e o botão "Refazer quiz". Refazer zera as tentativas, guarda a melhor nota e começa com uma rodada nova.
- `npm run testar-sorteio` roda o sorteio mil vezes por banco e mil rodadas da revisão final, com semente fixa.
- Opções "menos óbvias" (decisão da Aline em 14/12/2026): as erradas devem ser plausíveis (erros comuns, conceitos vizinhos) e do mesmo tamanho da certa, sem "nunca", "sempre" ou "só" que denunciem o erro. O validador avisa quando a certa é a opção mais longa em mais de 40% do banco. Meta: bancos de 12 perguntas por etapa, para as rodadas de 5 ou 6 não se repetirem.

**Revisão final (etapa `final`, tipo `revisao`).** Rodada de 10 perguntas (`REVISAO` em `regras.js`): 6 do banco de cenários `quizzes/final.json` (situações do dia a dia que juntam vários assuntos da base comum) e 4 sorteadas dos quizzes do caminho da pessoa (base + grupo), uma de cada etapa, sem repetir etapa (`sortearRevisao`). Passa com 8 de 10. Ao passar, aparecem "Ver meu certificado" e "Ir para os Ensaios". As estrelas da revisão entram na nota do certificado.

**Foto interativa.**
- `anatomia.json` tem `vistas` (`id`, `nome`, `imagem`, `largura`, `altura`, `alt`), `pontos` (`id`, `nome`, `vista`, `x`, `y`, `texto`) e `desafio: { quantidade }`. Nenhum id de ponto fica no código.
- Acima da foto, um botão por vista (44 px, `aria-pressed`, quebra linha no celular). Só aparecem os pontos da vista ativa, e a foto usa `largura` e `altura` da vista.
- Os pontos ficam em coordenadas percentuais (`x`, `y`) sobre a imagem, como botões de 44 px, numerados de forma global (1 a N, na ordem do JSON).
- Modo Explorar: tocar num ponto mostra nome e explicação no painel. Trocar de vista limpa o ponto selecionado.
- Modo Desafio: cada vez que começa, sorteia `desafio.quantidade` pontos distintos entre todas as vistas (Fisher–Yates em `regras.js`), sem repetir exatamente o conjunto da vez anterior, e pede um por vez, sem mostrar nomes nos pontos. A foto troca sozinha para a vista da peça pedida. Acertar pinta o ponto de verde. Errar mostra "Aí é: <nome>. Tenta de novo!". Estrelas por erros: 0 dá 3, até 2 dá 2, mais que isso dá 1.
- A foto fica sempre dentro do painel da etapa. No computador o painel é largo e a foto cabe inteira; no celular, ela rola de lado (largura mínima de 640 px) para os alvos de 44 px não se sobreporem.

**Placar (HUD).** Na barra superior, em todas as páginas: total de estrelas e de selos. No topo da trilha: barra "N de M fases" do caminho atual (base, grupo escolhido e final).

**Certificado (decisão da Aline em 14/12/2026).** Quem conclui a etapa `final` ganha o certificado em `/trilha/certificado` (botão "Ver meu certificado" ao passar na revisão final e abaixo da barra "Sua trilha"). Antes disso, a página mostra quantas fases faltam.
- Mostra nome completo, foto, grupo, nota final, tempo, período, data e a assinatura "Coordenação do Projeto Hydrone · NAUTEC · FURG". Sem código de verificação por enquanto.
- Nota de 0 a 10, com uma casa: estrelas das etapas com nota (sem os selos) do caminho base + grupo + final, divididas pelo máximo (3 por etapa).
- Grupo: o escolhido, se o selo dele foi conquistado; senão, o primeiro grupo com selo.
- Tempo: da primeira etapa concluída (`concluidaEm` mais antigo) até a conclusão da `final`. Abaixo de 24 h aparece "menos de um dia".
- Nome e foto ficam em `progresso/{uid}`: `nomeCompleto` (texto) e `fotoCertificado` (JPEG quadrado de 320 px em data URL, ou `null` para usar a foto do Google). Sem Storage no plano Spark, por isso a foto vai reduzida no próprio documento.
- O desenho é um `<canvas>` (`src/paginas/certificado/desenhar.js`), com as fontes e cores da plataforma. A mesma imagem vira a prévia, o PNG e o PDF (A4 deitado, jsPDF carregado só ao clicar).

**Persistência.** O progresso fica em `progresso/{uid}` no Firestore, que já funciona offline pelo cache. Não use `localStorage` para o progresso.

**Botões de protótipo** ("liberar todas as fases" e "zerar progresso") existem só no protótipo. Na versão real, o "zerar" fica disponível apenas para gestores, num painel futuro.

## Visual

Abra `referencia/prototipo-trilha.dc.html` e `referencia/prototipo-sobre.dc.html`. Eles estão no formato do canvas de design do Claude: leia o markup e os estilos para tirar layout, cores, textos e comportamento, mas não copie o formato nem o runtime.

**Trilha (estilo jogo).**
- Visual leve (decisão da Aline em 14/12/2026, revisando o protótipo): fundo `#f4f7fd` da moldura, títulos `#12185a`, texto de apoio `slate-600`. Mapa e painel são cartões com borda fina e sombra difusa, sem borda grossa escura.
- Cores: destaque `#3a3ad8`; dourado `#ffb020` com sombra `#c77d00`; anel de seleção `#ff5a36`; sombras sólidas dos botões em `#0a0f3d` ou na cor escura do próprio botão.
- Faixas do mapa: céu `#8fd3ff`, superfície `#1f78c2`, fundo `#12306b`, separadas por ondas em SVG.
- Cenário animado (`Cenario.jsx`, redesenho R3): ilustrações próprias em SVG, num traço só (formas chapadas e arredondadas). Céu: sol, nuvens e bandos de gaivotas. Superfície: peixes, um tubarão, algas e bolhas. Fundo: peixe-lanterna com a luz piscando, águas-vivas, plâncton, areia, algas e estrelas-do-mar. Tudo `aria-hidden`, atrás das etapas e sem receber cliques. As animações são CSS (`cena-*` em `index.css`) e param com "reduzir movimento". Não usar GIFs nem imagens de terceiros no cenário (repositório público, licença e peso).
- Fontes: Contrail One nos títulos e Nunito no texto.
- Botões com sombra sólida deslocada, mais fina que no protótipo: `0 3px 0` nos botões e `0 4px 0` nas etapas do mapa.
- Etapas são círculos de 76×72 px em zigue-zague, com deslocamentos `[0, 90, 150, 90, 0, -90, -150, -90]` px.
- Estados das etapas: concluída (dourado com ✓ ou medalha), disponível (branca com número), travada (cinza com cadeado).
- Contraste de texto de pelo menos 4,5:1.

**Sobre nós.** Mesma moldura, fonte (Nunito) e cores do resto da plataforma, com mais fotos (`public/img/`).
- Ordem das seções: abertura, "O que desenvolvemos", "Do ar para a água" (`/img/do-ar-para-a-agua.webp`), "Veja o Hydrone em ação", "Como nos organizamos", equipe, instituições e marcos.
- "Veja o Hydrone em ação" lê `src/conteudo/videos.json` (`titulo`, `descricao`, `tipo`) e some quando a lista está vazia. `tipo: "arquivo"` usa `arquivo` e `poster` em `public/video/`, com `<video controls playsinline preload="none">`, sem autoplay; o arquivo fica abaixo de 25 MB (comprimido com ffmpeg em 720p). Vídeo mais longo ou maior vai para o YouTube (pode ser "não listado") com `tipo: "youtube"` e `youtubeId`: aparece uma fachada com a miniatura, e o `<iframe>` do `youtube-nocookie.com` só carrega depois do clique. Uma coluna no celular, até duas no computador.

**Moldura da plataforma (redesenho R1, 14/12/2026).** Todas as páginas usam a mesma moldura (`src/layout/`), inspirada no padrão de apps de aprendizado, mas com a identidade do Hydrone:
- Menu lateral fixo à esquerda no computador (`MenuLateral`): marca, as áreas de `areas.js` (Trilha, Ensaios, Sobre nós) e, embaixo, a conta e "Sair" (ou "Entrar"). Entre 768 e 1279 px mostra só ícones com rótulo pequeno (88 px); a partir de 1280 px, completo (240 px).
- Barra superior presa no topo (`BarraSuperior`, 64 px): título da área em Contrail One e o placar. Elementos presos dentro do conteúdo usam `top-20` e `scroll-mt-20` para não ficar atrás dela.
- No celular (abaixo de 768 px), o menu lateral vira uma barra de ícones fixa embaixo (`MenuInferior`), com "Conta" abrindo um cartão com nome, e-mail e "Sair".
- Fundo da página `#f4f7fd`, cartões brancos com borda `#e3e8f5` ou `#dbe3f5`, fonte Nunito em todo o texto (a Inter saiu).
- Nenhuma área tem cabeçalho ou menu próprio.
- Ensaios (R2): as três etapas viram um indicador de passos (1 Sobre o ensaio, 2 Experimento, 3 Finalizar e enviar) no topo do conteúdo. As ações que ficavam no menu do módulo (Salvar, Experimentos do time, Analisar dados, Novo rascunho, Membros do projeto para gestores e Instalar app) ficam numa coluna "Ações" à direita a partir de 1024 px e, abaixo disso, numa faixa de botões com rolagem lateral logo abaixo das etapas. "Analisar dados" abre dentro da moldura, com o botão "Voltar ao ensaio". Cartões `rounded-3xl` com borda `#dbe3f5`, títulos de seção em Contrail One, azul `#3a3ad8` no lugar do `blue-700`.
- Próxima fase do redesenho: R4 (Sobre nós mais visual e seção de Publicações).

**Layout da trilha.** No computador (a partir de 1024 px), o mapa é uma coluna estreita (400 a 440 px), fixa na tela e com rolagem própria, que acompanha a etapa aberta; o painel da etapa é a coluna larga e rola com a página. Abaixo de 1024 px, o painel desce para baixo do mapa.

**Celular.** O painel da fase desce para baixo do mapa. No quiz, a etiqueta "Sua resposta" ou "Resposta certa" desce para baixo do texto da opção. Todo alvo de toque tem pelo menos 44 px.

## Migração do planejador (módulo Ensaios)

1. O código do planejador já está neste repositório. Use `git mv` (para manter o histórico) e mova `src/App.jsx` para `src/modulos/ensaios/Ensaios.jsx`.
2. Mova também os outros componentes (`AnalisarDados`, `AnaliseBancada`, `ColaboracaoExperimento`, `Finalizar`, `PainelTime`, `PlanilhaCampo`, `TesteVacuo`) para `src/modulos/ensaios/`. Para `src/lib/`, proponha antes onde cada arquivo fica: o que é só dos ensaios vai para `src/modulos/ensaios/lib/`, e o que for compartilhado fica em `src/lib/`.
3. Tire do módulo a tela de login, o cabeçalho e o rodapé próprios. Use o `AuthProvider` e o layout da plataforma. Mantenha toda a lógica de experimentos igual.
4. Ajuste o link direto para `/ensaios?exp=<id>`.
5. Aceite da migração: tudo o que o planejador faz hoje funciona igual em `/ensaios`. Isso inclui criar, salvar e reabrir experimento, editar a biblioteca, compartilhar com editor, comentários e histórico, anexar ao Drive, aviso pela Agenda, teste de vácuo, planilha de campo, PDF, painel do time e análise de dados.

## Fases de implementação

- **F0, base.** Arrumação do repositório herdado:
  - tirar `dist/` do versionamento (hoje está commitado) e pôr no `.gitignore`;
  - `name` do `package.json` passa a ser `plataforma-hydrone`;
  - README novo.

  Depois disso: rotas, layout, `AuthProvider` com a regra de membros, PWA (nome "Plataforma Hydrone") e deploy de preview na Vercel. Até a F3, o planejador continua funcionando na rota `/ensaios` do jeito que está. Aceite: login funciona no domínio de preview, e quem não é membro vê a tela de bloqueio.
- **F1, Sobre nós.** Página pública conforme `referencia/prototipo-sobre.dc.html`.
- **F2, trilha.** `src/conteudo/carregar.js`, `scripts/validar-conteudo.mjs` (`npm run validar-conteudo`), mapa, painel, mini-quiz, foto interativa, selos, `progresso/{uid}` e a regra nova. Aceite: dá para ir da fase 1 ao `final` só passando nos quizzes, e o progresso volta depois de recarregar a página.
- **F3, Ensaios.** Migração conforme a seção acima.
- **F4, depois (pergunte antes).** Painel de progresso da trilha para gestores. Redirecionamento do domínio antigo do planejador para `/ensaios`, preservando `?exp=`.

O validador de conteúdo confere:
- toda etapa de `trilha.json` tem o seu `.md`;
- toda etapa de tipo `leitura`, `video` ou `revisao` tem um banco de pelo menos 6 perguntas (e pelo menos o tamanho da rodada + 3; `perguntasPorRodada` entre 3 e 10), sem ids repetidos, com 4 opções distintas, `correta` entre 0 e 3 e, quando houver, `explicacao` em texto;
- todo item de `materiais` tem `tipo` válido, `titulo` e `url` com https://;
- toda vista da anatomia tem `id`, `nome`, `imagem`, `largura`, `altura` e `alt`, e a imagem existe em `public/`;
- todo ponto aponta para uma vista que existe e tem `x` e `y` entre 0 e 100, sem ids repetidos;
- `desafio.quantidade` é um inteiro entre 1 e o número de pontos;
- todo vídeo de `videos.json` tem título e tipo válido; o `arquivo` (até 25 MB) e o `poster` existem em `public/`, e o `youtubeId` tem 11 caracteres.

## Pendências de conteúdo

Marque como `TODO` no código e me pergunte:
- ano de início do projeto e e-mail de contato (no Sobre nós);
- como é o acesso ao Taiga (o texto supõe "peça ao líder do seu grupo para te adicionar");
- 8 motores aéreos, dois em cada braço (pares coaxiais): confirmado. O número de propulsores aquáticos ("3 aquáticos", em `trilha/p_ener.md`) ainda espera confirmação;
- o vídeo da seção "Veja o Hydrone em ação" (por enquanto `videos.json` está vazio e a seção fica escondida);
- a playlist de ROS 2 (Minicurso ROS2, de Ricardo Grando) não diz qual versão usa; o texto já orienta trocar a distro por `jazzy`.
