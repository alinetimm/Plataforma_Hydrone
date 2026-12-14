---
id: "i_dl"
titulo: "Deep learning"
tipo: "leitura"
piada: "Treinar 300 épocas sem olhar a validação é como voar sem telemetria."
materiais:
  - tipo: "video"
    titulo: "Redes neurais, de forma visual"
    fonte: "3Blue1Brown (com legendas em português)"
    url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Learn the Basics: primeiros passos com PyTorch"
    fonte: "pytorch.org"
    url: "https://pytorch.org/tutorials/beginner/basics/intro.html"
    idioma: "en"
  - tipo: "pratica"
    titulo: "Documentação da Ultralytics (YOLO)"
    fonte: "docs.ultralytics.com"
    url: "https://docs.ultralytics.com/"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Dive into Deep Learning (livro interativo)"
    fonte: "d2l.ai"
    url: "https://d2l.ai/"
    idioma: "en"
---

Detecção, segmentação e estimativa de profundidade para inspeção subaquática, com **PyTorch**. A ideia é ensinar uma rede a reconhecer o que interessa (corrosão, incrustações, estruturas) a partir de imagens anotadas.

### As tarefas

- **Detecção**: uma caixa e uma classe por objeto (ex.: **YOLOv8**).
- **Segmentação semântica**: uma classe por pixel, com o contorno exato (ex.: **U-Net**, **SegFormer**).

### Treinando bem

- **CNNs** aprendem filtros direto dos dados. **Transfer learning** parte de pesos já treinados e ajusta para as nossas imagens, com bem menos dados.
- Separe **treino**, **validação** (para ajustar e perceber overfitting) e **teste** (só para a avaliação final).
- **Overfitting**: o modelo decora o treino e vai mal em dados novos. **Data augmentation** e regularização ajudam.

### Métricas

- **Precisão**: das detecções, quantas estão certas. **Recall**: dos objetos reais, quantos foram encontrados.
- **IoU**: sobreposição entre a previsão e a anotação. **mAP** resume precisão e recall em vários limiares.
