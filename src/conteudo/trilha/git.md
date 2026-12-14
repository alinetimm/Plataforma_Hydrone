---
id: "git"
titulo: "Git e GitHub"
tipo: "leitura"
piada: "Commit com a mensagem \"ajustes\" é proibido por lei (do laboratório)."
materiais:
  - tipo: "video"
    titulo: "Curso de Git e GitHub (introdução visual, sem terminal)"
    fonte: "Curso em Vídeo, prof. Gustavo Guanabara"
    url: "https://www.youtube.com/playlist?list=PLHz_AreHm4dm7ZULPAmadvNhH6vk9oNZA"
  - tipo: "leitura"
    titulo: "Pro Git, o livro oficial (em português)"
    fonte: "git-scm.com"
    url: "https://git-scm.com/book/pt-br/v2"
  - tipo: "pratica"
    titulo: "Learn Git Branching: branches e merges num jogo visual"
    fonte: "learngitbranching.js.org"
    url: "https://learngitbranching.js.org/?locale=pt_BR"
  - tipo: "pratica"
    titulo: "GitHub Skills: cursos práticos dentro do GitHub"
    fonte: "skills.github.com"
    url: "https://skills.github.com/"
    idioma: "en"
---

Todo o código do projeto vive no GitHub. O Git guarda o histórico de cada mudança, deixa várias pessoas trabalharem no mesmo código ao mesmo tempo e permite voltar atrás quando algo quebra. Antes de qualquer atividade técnica, você precisa saber versionar o seu trabalho.

### O ciclo do dia a dia

1. `git pull` para trazer o que o time mudou.
2. `git checkout -b minha-branch` para trabalhar numa branch própria.
3. Edite, confira com `git status` e escolha o que vai no commit com `git add`.
4. `git commit -m "Corrige o cálculo da bateria"`: mensagem curta, no imperativo, dizendo o que mudou.
5. `git push` e abra um **pull request** para o time revisar antes de entrar na branch principal.

### Também é importante

- **Conflito de merge**: quando duas pessoas mudam a mesma linha, o Git pede que você escolha o resultado.
- **.gitignore**: lista o que não deve ser versionado (arquivos gerados, dados grandes, senhas e chaves).
