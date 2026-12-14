---
id: "i_vis"
titulo: "Visão computacional"
tipo: "leitura"
piada: "Sim, aquela mancha verde é alga. Não, não é um tesouro."
materiais:
  - tipo: "leitura"
    titulo: "Tutoriais de OpenCV em Python"
    fonte: "docs.opencv.org"
    url: "https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html"
    idioma: "en"
  - tipo: "pratica"
    titulo: "Espaços de cor e detecção por cor"
    fonte: "docs.opencv.org"
    url: "https://docs.opencv.org/4.x/df/d9d/tutorial_py_colorspaces.html"
    idioma: "en"
  - tipo: "pratica"
    titulo: "Calibração de câmera com OpenCV"
    fonte: "docs.opencv.org"
    url: "https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html"
    idioma: "en"
---

Câmera embaixo d'água sofre: pouca luz, cor que some e partícula por todo lado. A água absorve primeiro os comprimentos de onda longos, então o vermelho desaparece nos primeiros metros e tudo fica azul-esverdeado. Aqui você aprende a tratar isso com o OpenCV.

### Fundamentos

- Uma imagem é uma matriz de **pixels**; cada pixel tem canais. O `cv2.imread` entrega em **BGR**, não RGB.
- **HSV** separa a cor (matiz) do brilho, o que ajuda a detectar objetos pela cor mesmo com a luz mudando.
- O **histograma** conta os pixels por nível de intensidade e mostra contraste e exposição.

### Filtros e bordas

- **Gaussiano** suaviza tudo por igual; **mediana** é ótima contra ruído "sal e pimenta"; **bilateral** suaviza e preserva as bordas.
- **Canny**, **Sobel** e **Laplaciano** detectam bordas.

### Calibração de câmera

Estima os parâmetros intrínsecos (distância focal, centro óptico) e a distorção da lente. Sem isso não dá para medir distâncias na imagem, e embaixo d'água a refração muda tudo: calibre com a câmera dentro da água.
