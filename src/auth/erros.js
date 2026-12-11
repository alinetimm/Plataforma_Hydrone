// Mensagens dos erros de login do Firebase Auth que a pessoa pode encontrar.
const MENSAGENS = {
  "auth/unauthorized-domain":
    "Este endereço ainda não está autorizado no Firebase. Um gestor precisa incluí-lo em Authentication › Settings › Authorized domains.",
  "auth/popup-blocked": "O navegador bloqueou a janela de login. Libere os pop-ups deste site e tente de novo.",
  "auth/network-request-failed": "Sem conexão com a internet. Confira a rede e tente de novo.",
  "auth/invalid-email": "Esse e-mail não parece válido.",
  "auth/operation-not-allowed": "Este jeito de entrar não está ativado no projeto. Use o login com Google.",
  "auth/invalid-action-code": "Este link de acesso já foi usado ou expirou. Peça um novo.",
  "auth/expired-action-code": "Este link de acesso expirou. Peça um novo.",
  "auth/too-many-requests": "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
};

// Fechar a janela do Google não é erro: a pessoa só desistiu.
export const loginCancelado = (codigo) =>
  codigo === "auth/popup-closed-by-user" || codigo === "auth/cancelled-popup-request";

export const explicarErroLogin = (codigo) => MENSAGENS[codigo] || "Não foi possível entrar. Tente de novo.";
