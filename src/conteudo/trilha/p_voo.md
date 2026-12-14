---
id: "p_voo"
titulo: "Controle de voo"
tipo: "leitura"
piada: "Calibrar a bússola do lado da caixa de ferramentas é receita de voo em círculos."
materiais:
  - tipo: "leitura"
    titulo: "Documentação do ArduCopter"
    fonte: "ardupilot.org"
    url: "https://ardupilot.org/copter/"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Documentação do ArduSub"
    fonte: "ardusub.com"
    url: "https://www.ardusub.com/"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Calibração da bússola"
    fonte: "ardupilot.org"
    url: "https://ardupilot.org/copter/docs/common-compass-calibration-in-mission-planner.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Guia do QGroundControl"
    fonte: "qgroundcontrol.com"
    url: "https://docs.qgroundcontrol.com/master/en/qgc-user-guide/"
    idioma: "en"
---

A Pixhawk é o cérebro do voo. Ela lê os sensores, estima a atitude e a posição do veículo e calcula quanto cada motor deve girar. O firmware que roda nela é o ArduPilot, e a configuração é feita pela estação de solo.

### Hardware e firmware

- **Pixhawk**: controladora com giroscópio, acelerômetro (juntos formam a **IMU**) e magnetômetro (a bússola).
- **ArduPilot**: firmware de código aberto. O ArduCopter cuida do voo e o **ArduSub** da operação embaixo d'água.
- **GPS** dá a posição no ar, mas não funciona submerso: o sinal não atravessa a água.

### Estação de solo

- **QGroundControl** ou **Mission Planner** calibram sensores, ajustam parâmetros, planejam missões e mostram a telemetria.
- A **telemetria** é o enlace de rádio que troca dados com o veículo em tempo real, usando o protocolo **MAVLink**.
- **Armar** é liberar os motores. Antes disso, a controladora confere sensores, GPS e bateria.
- Calibre a bússola longe de metal e de cabos com corrente: eles distorcem o campo magnético.
