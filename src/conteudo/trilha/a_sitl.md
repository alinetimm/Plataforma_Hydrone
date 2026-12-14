---
id: "a_sitl"
titulo: "SITL e pymavlink"
tipo: "leitura"
piada: "No SITL você pode bater o drone quantas vezes quiser. Aproveite."
materiais:
  - tipo: "leitura"
    titulo: "SITL: simulador do ArduPilot"
    fonte: "ardupilot.org"
    url: "https://ardupilot.org/dev/docs/sitl-simulator-software-in-the-loop.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "pymavlink: guia e exemplos"
    fonte: "mavlink.io"
    url: "https://mavlink.io/en/mavgen_python/"
    idioma: "en"
  - tipo: "pratica"
    titulo: "Exemplos de pymavlink do ArduSub"
    fonte: "ardusub.com"
    url: "https://www.ardusub.com/developers/pymavlink.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "Mensagens MAVLink (lista comum)"
    fonte: "mavlink.io"
    url: "https://mavlink.io/en/messages/common.html"
    idioma: "en"
  - tipo: "leitura"
    titulo: "mavlink-router"
    fonte: "GitHub"
    url: "https://github.com/mavlink-router/mavlink-router"
    idioma: "en"
---

Antes de voar de verdade, a gente voa no computador. No **SITL** (Software-in-the-Loop), o mesmo firmware do ArduPilot que roda na Pixhawk roda no PC, ligado a um modelo físico simulado. Erros de código derrubam só um drone virtual.

### O ambiente de simulação

- **SITL**: o ArduPilot rodando no PC, sem risco ao hardware.
- **Gazebo** e **BiguaSim** (desenvolvido na FURG) simulam o ambiente, inclusive o meio aquático.
- **MAVLink**: o protocolo de mensagens entre o veículo, a estação de solo e o computador de bordo. O **heartbeat** é a mensagem periódica que mostra que o sistema está vivo.
- **mavlink-router** distribui a conexão para vários programas ao mesmo tempo.

### Falando com o veículo em Python

O **pymavlink** lê telemetria e manda comandos. O roteiro básico:

1. `mavutil.mavlink_connection("udp:127.0.0.1:14550")` abre a conexão.
2. `wait_heartbeat()` espera o veículo se apresentar.
3. Depois disso, troque o modo (por exemplo, **Loiter**, que segura a posição com o GPS), arme e envie comandos.
