---
id: "p_ener"
titulo: "Propulsão e energia"
tipo: "leitura"
piada: "LiPo estufada não é almofada. Chame o líder do grupo."
materiais:
  - tipo: "leitura"
    titulo: "A Guide to Understanding LiPo Batteries"
    fonte: "Roger's Hobby Center"
    url: "https://rogershobbycenter.com/lipoguide"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Power Modules no ArduPilot"
    fonte: "ardupilot.org"
    url: "https://ardupilot.org/copter/docs/common-powermodule-landingpage.html"
    idioma: "en"
---

Motores brushless, ESCs e baterias LiPo: é aqui que mora a força (e o perigo) do veículo. Uma LiPo maltratada pode estufar e pegar fogo, então leia esta fase com calma.

### Propulsão

- 8 motores aéreos e 3 aquáticos, todos brushless.
- O **ESC** controla a velocidade de cada motor. Os aéreos giram sempre no mesmo sentido e usam ESC unidirecional; os aquáticos precisam ir e voltar e usam ESC bidirecional.

### Baterias LiPo

- Cada célula tem **3,7 V** nominais (4,2 V cheia). O número de células em série é o **S**: uma 4S tem 14,8 V e uma 6S tem 22,2 V.
- A capacidade vem em **mAh**: 5000 mAh = 5 Ah.
- O **C** é a taxa máxima de descarga: 5000 mAh × 20C = 100 A.
- Para guardar por semanas, use o modo *storage* do carregador (cerca de 3,8 V por célula). LiPo estufada não se usa: chame o líder do grupo.

### Conexões

- **XT-60** e **XT-90** para alta corrente; o **XT-90S** tem um resistor anti-faísca.
- O **Power Module** alimenta a Pixhawk e mede a tensão e a corrente da bateria.
