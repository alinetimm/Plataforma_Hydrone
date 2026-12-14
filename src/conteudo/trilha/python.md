---
id: "python"
titulo: "Python"
tipo: "video"
piada: "Indentação errada é a principal causa de choro no laboratório."
video:
  url: "https://www.youtube.com/playlist?list=PLHz_AreHm4dlKP6QQCekuIPky1CiwmdI6"
  titulo: "Curso de Python 3, Mundo 1: Fundamentos"
  canal: "Curso em Vídeo, prof. Gustavo Guanabara"
  nota: "Sim, são muitos vídeos. Não, assistir em 2x sem prestar atenção não conta."
materiais:
  - tipo: "leitura"
    titulo: "Tutorial oficial do Python (em português)"
    fonte: "docs.python.org"
    url: "https://docs.python.org/pt-br/3/tutorial/"
  - tipo: "leitura"
    titulo: "venv: ambientes virtuais"
    fonte: "docs.python.org"
    url: "https://docs.python.org/pt-br/3/library/venv.html"
  - tipo: "leitura"
    titulo: "NumPy para iniciantes"
    fonte: "numpy.org"
    url: "https://numpy.org/doc/stable/user/absolute_beginners.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Matplotlib: primeiros gráficos"
    fonte: "matplotlib.org"
    url: "https://matplotlib.org/stable/users/explain/quick_start.html"
    idioma: "en"
---

Python é a linguagem principal do projeto: scripts de ensaio, análise de dados, visão computacional e a conversa com a Pixhawk pelo pymavlink. Assista ao Mundo 1 do Curso em Vídeo e use os materiais abaixo para consultar quando travar.

### O que cai no dia a dia

- Estruturas: listas `[1, 2]`, dicionários `{"chave": valor}`, tuplas e conjuntos. Índices começam em 0.
- Funções (`def soma(a, b):`), classes e orientação a objetos. A indentação faz parte da sintaxe.
- Arquivos: `with open("dados.csv") as f:` fecha o arquivo sozinho; CSV, JSON e YAML têm bibliotecas prontas.
- **NumPy** para vetores e matrizes e **Matplotlib** para gráficos.
- **Ambientes virtuais**: `python3 -m venv .venv` e `source .venv/bin/activate` isolam as bibliotecas de cada projeto.
