---
id: "a_ros"
titulo: "ROS 2 Jazzy"
tipo: "video"
piada: "Se o nó não aparece no ros2 node list, ele não existe. Filosofia ROS."
video:
  url: "https://www.youtube.com/playlist?list=PLhxZVyws6Ytssb_CJA5cKxY5IxecOvJao"
  titulo: "Minicurso ROS2"
  canal: "Ricardo Grando, 20 vídeos"
  nota: "Se o vídeo usar outra versão do ROS 2, troque o nome da distro por jazzy nos comandos."
materiais:
  - tipo: "leitura"
    titulo: "Tutoriais oficiais do ROS 2 Jazzy"
    fonte: "docs.ros.org"
    url: "https://docs.ros.org/en/jazzy/Tutorials.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Conceitos do ROS 2: nós, tópicos, serviços e ações"
    fonte: "docs.ros.org"
    url: "https://docs.ros.org/en/jazzy/Concepts.html"
    idioma: "en"
  - tipo: "pratica"
    titulo: "Instalar o ROS 2 Jazzy no Ubuntu"
    fonte: "docs.ros.org"
    url: "https://docs.ros.org/en/jazzy/Installation/Ubuntu-Install-Debs.html"
    idioma: "en"
---

O ROS 2 é o framework de software do projeto, na versão **Jazzy**. Ele organiza o código em pequenos programas independentes (os nós) que trocam mensagens entre si. Diferente do ROS 1, não existe um ROS Master: os nós se descobrem sozinhos na rede pelo DDS. Assista ao minicurso e depois encare o quiz.

### Formas de comunicação

- **Tópicos**: fluxo contínuo de dados. Um nó publica e quem tiver interesse assina (ex.: leituras de um sensor).
- **Serviços**: pergunta e resposta rápida (ex.: ler ou mudar uma configuração).
- **Ações**: tarefas longas, com retorno durante a execução e opção de cancelar (ex.: uma manobra).
- **Parâmetros** configuram os nós; **launch files** sobem vários nós de uma vez.
- **QoS** define as políticas de entrega, como confiabilidade e histórico.

### No terminal

- `colcon build` compila o workspace; depois rode `source install/setup.bash`.
- `ros2 node list`, `ros2 topic list` e `ros2 topic echo /topico` para inspecionar o sistema.
- `rqt_graph` desenha o grafo de nós e tópicos; o **RViz2** mostra dados em 3D.
