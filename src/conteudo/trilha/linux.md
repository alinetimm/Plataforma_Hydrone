---
id: "linux"
titulo: "Linux e terminal"
tipo: "leitura"
piada: "Dica de veterano: sudo resolve muita coisa. Não resolve tudo."
materiais:
  - tipo: "leitura"
    titulo: "Guia Foca GNU/Linux"
    fonte: "guiafoca.org"
    url: "https://www.guiafoca.org/"
  - tipo: "leitura"
    titulo: "The Linux command line for beginners"
    fonte: "Ubuntu"
    url: "https://ubuntu.com/tutorials/command-line-for-beginners"
    idioma: "en"
  - tipo: "pratica"
    titulo: "Bandit: aprenda o terminal resolvendo desafios"
    fonte: "OverTheWire"
    url: "https://overthewire.org/wargames/bandit/"
    idioma: "en"
---

A Raspberry Pi, a Jetson e as estações do laboratório rodam Ubuntu. No campo não tem monitor nem mouse: você acessa o computador do veículo pela rede e faz tudo pelo terminal. Por isso vale ficar à vontade com ele desde cedo.

### Comandos que você vai usar toda semana

- Navegar: `pwd` (onde estou), `ls` (o que tem aqui), `cd pasta` (entrar), `cd ..` (voltar).
- Arquivos: `cp` copia, `mv` move ou renomeia, `rm` apaga (sem lixeira!) e `chmod +x` deixa um script executável.
- Editar: `nano arquivo` é o mais simples (Ctrl+O salva, Ctrl+X sai); o VS Code com Remote-SSH também funciona muito bem.
- Instalar: `sudo apt install pacote` para o sistema e `pip install pacote` dentro de um ambiente virtual Python.

### Rede e acesso remoto

- `ip a` mostra o seu IP; `ping 192.168.0.10` testa se a outra máquina responde.
- `ssh usuario@ip` abre um terminal na outra máquina e `scp` copia arquivos entre elas.
