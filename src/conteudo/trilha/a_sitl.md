---
id: "a_sitl"
titulo: "SITL e pymavlink"
tipo: "leitura"
piada: "No SITL você pode bater o drone quantas vezes quiser. Aproveite."
---

Antes de voar de verdade, a gente voa no computador. E conversa com a Pixhawk em Python, pelo pymavlink.

- SITL: o firmware do ArduPilot rodando no PC
- Gazebo e BiguaSim para simular o ambiente
- MAVLink: o protocolo entre veículo e estação
- pymavlink: biblioteca Python para mandar comandos e ler telemetria
- mavlink-router para distribuir a conexão
