# Plataforma Hydrone

App web (PWA) do projeto **Hydrone**, financiado pela FINEP e executado pela FURG (NAUTEC), em parceria com UFMG, UFPel e IFSul. A plataforma junta três áreas:

| Área | Rota | Acesso | O que é |
|---|---|---|---|
| **Sobre nós** | `/sobre` | público | O projeto, os veículos, os grupos e a equipe. |
| **Primeiros passos** | `/trilha` | membros | Trilha de aprendizado para quem chega ao projeto, com mini-quizzes que liberam a fase seguinte. |
| **Ensaios** | `/ensaios` | membros | O Planejador de Experimentos: planejar, executar e registrar os ensaios dos veículos. |

Este repositório é a evolução do [Planejador de Experimentos](https://github.com/alinetimm/planejador-experimentos) e guarda o histórico dele.

## Rodar no computador

Precisa de Node 20 ou mais novo.

```bash
npm install
npm run dev        # servidor de desenvolvimento em http://localhost:5173
npm run build      # versão de produção em dist/
npm run preview    # serve o dist/ para testar o build
```

O login usa o Firebase do projeto (`hydrone-6ca76`). `localhost` já está autorizado; qualquer outro domínio precisa entrar em Firebase Console › Authentication › Settings › Authorized domains.

### Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `VITE_DRIVE_FOLDER_ID` | Pasta do Drive onde os Ensaios guardam anexos e relatórios. Sem ela, o app usa a pasta padrão do projeto. |

Na Vercel, configure a variável em Settings › Environment Variables. Localmente, use um arquivo `.env.local` (fica fora do git).

## Quem pode entrar

"Membro" é quem está na coleção `membros/{email}` do Firestore ou é gestor (`role: "admin"` no perfil ou claim `admin`). A lista de membros fica só no Firestore e é editada pelos gestores dentro dos Ensaios, em *Membros do projeto*. Quem entra com outra conta vê a tela "Acesso só para membros".

## Como o código está organizado

```
src/
  App.jsx            rotas
  firebase.js        inicialização do Firebase (com cache offline do Firestore)
  cloud.js           login, perfis, membros, experimentos, Drive e Agenda
  auth/              AuthProvider, RotaDeMembro, Entrar, SemAcesso
  layout/            cabeçalho, rodapé e layout comum
  paginas/           Sobre nós e a trilha
  modulos/ensaios/   o planejador
  conteudo/          textos e quizzes da trilha
public/img/          fotos (WebP)
referencia/          protótipos aprovados do visual
firestore.rules      regras do Firestore (este repositório é o dono delas)
```

Detalhes do módulo Ensaios (Drive, Agenda, teste de vácuo, schema dos experimentos) estão em [INSTALACAO.md](INSTALACAO.md).

## Editar a trilha

Os textos ficam em `src/conteudo/`: `trilha.json` define fases, etapas e mensagens, cada etapa tem um `trilha/<id>.md` e cada quiz um `quizzes/<id>.json`, que é um banco de perguntas: cada rodada sorteia 3 delas e embaralha as opções. A foto interativa fica em `anatomia.json` (vistas, pontos de cada vista e quantas peças o desafio sorteia), e os vídeos do Sobre nós em `videos.json` (a seção some quando a lista está vazia). Para mudar a trilha, edite esses arquivos, rode o validador e abra um pull request:

```bash
npm run validar-conteudo
```

Ele confere se toda etapa tem o seu `.md`, se cada banco de quiz tem pelo menos 6 perguntas, sem ids repetidos, com 4 opções diferentes e `correta` entre 0 e 3, se as vistas da foto têm imagem e tamanho, se os pontos estão entre 0 e 100 numa vista que existe se a quantidade do desafio cabe no número de pontos e se os vídeos de `videos.json` existem em `public/` (até 25 MB) ou têm um id do YouTube válido.

Se mexer no sorteio das rodadas (`src/paginas/trilha/regras.js`), rode também `npm run testar-sorteio`, que sorteia mil rodadas por banco com semente fixa.

O progresso de cada pessoa fica em `progresso/{uid}` no Firestore. As respostas dos quizzes estão no código, que é público: o quiz é material de estudo, não prova.

## Regras do Firestore

Um projeto Firebase tem um único conjunto de regras, e quem publica é este repositório (`firestore.rules`). O repositório antigo do planejador não publica mais regras. Para publicar:

```bash
firebase deploy --only firestore:rules
```

## Deploy

Vercel, com o repositório ligado ao projeto: cada push gera um deploy (preview nos branches, produção no `main`). O `vercel.json` manda todas as rotas para o `index.html`, porque as rotas são resolvidas no navegador.
