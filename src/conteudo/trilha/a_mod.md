---
id: "a_mod"
titulo: "Modelagem e controle"
tipo: "leitura"
piada: "Ajustar PID na tentativa e erro é tradição. Anotar os ganhos também deveria ser."
materiais:
  - tipo: "video"
    titulo: "Understanding PID Control (série de vídeos curtos)"
    fonte: "MATLAB Tech Talks, Brian Douglas"
    url: "https://www.mathworks.com/videos/series/understanding-pid-control.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Handbook of Marine Craft Hydrodynamics and Motion Control (livro e materiais)"
    fonte: "Thor I. Fossen"
    url: "https://www.fossen.biz/"
    idioma: "en"
---

A modelagem matemática é a base da simulação e do controle dos veículos. Com um bom modelo dá para testar controladores no computador antes de arriscar o veículo, e entender por que ele se comporta de um jeito no ar e de outro na água.

### Referenciais e atitude

- **Referencial do corpo** (preso ao veículo) e **inercial** (preso à Terra). O mais usado é o **NED**: x para o norte, y para o leste e z para baixo.
- **Ângulos de Euler**: roll (em torno de x), pitch (em torno de y) e yaw (em torno de z).

### Dinâmica

- Um corpo rígido tem **6 graus de liberdade**: 3 de translação e 3 de rotação.
- **Newton-Euler** dá as equações de movimento. A **notação SNAME** padroniza os nomes: u, v, w são as velocidades lineares e p, q, r as angulares.
- Na água aparecem **empuxo**, **arrasto** e **massa adicionada**; por isso o modelo muda quando o Hydrone mergulha.

### Controle

- **PID**: o P reage ao erro atual, o I acumula o erro e elimina o erro em regime permanente, e o D antecipa a tendência.
- Controle adaptativo para lidar com mudanças no modelo.
- Índices de desempenho: **ISE** (erro ao quadrado), **IAE** (erro absoluto) e **ITAE** (erro absoluto ponderado pelo tempo).
