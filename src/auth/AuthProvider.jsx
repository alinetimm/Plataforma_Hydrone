// Estado de login da plataforma inteira: quem está logado e se é membro ou gestor.
// "Membro" segue a mesma regra do firestore.rules: estar em membros/{email} ou ser gestor
// (custom claim `admin` ou `role: "admin"` no perfil).
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import * as cloud from "../cloud";

const AuthContext = createContext(null);

// O link do e-mail só vale uma vez; o StrictMode roda o efeito duas vezes no dev.
let linkDoEmail = null;
const completarLinkDoEmail = () => (linkDoEmail ??= cloud.completeMagicLinkIfPresent());

const SEM_USUARIO = { carregando: false, usuario: null, membro: false, gestor: false, erro: null };

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ ...SEM_USUARIO, carregando: true });
  const [erroLink, setErroLink] = useState(null);
  // Link por e-mail: "pendente" enquanto confere a URL; "sem-link" se a URL não é um link de acesso.
  const [linkDoEmailEstado, setLinkDoEmailEstado] = useState("pendente");
  // Cada mudança de login abre uma verificação nova; uma resposta atrasada da anterior é descartada.
  const verificacao = useRef(0);
  const ultimoUsuario = useRef(null);

  const verificar = useCallback(async (user) => {
    const minha = ++verificacao.current;
    ultimoUsuario.current = user;
    if (!user) { setEstado(SEM_USUARIO); return; }
    const usuario = {
      uid: user.uid,
      nome: user.displayName || (user.email || "").split("@")[0] || "Sem nome",
      email: user.email || "",
      foto: user.photoURL || "",
    };
    setEstado((s) => ({ ...s, carregando: true, usuario }));
    try {
      const gestor = await cloud.podeGerenciarMembros().catch(() => false);
      const membro = gestor || (await cloud.souMembro());
      if (minha === verificacao.current) setEstado({ carregando: false, usuario, membro, gestor, erro: null });
    } catch (e) {
      // Sem conexão e sem cache local: não dá para afirmar que a pessoa não é membro.
      if (minha === verificacao.current) setEstado({ carregando: false, usuario, membro: false, gestor: false, erro: e?.code || "erro" });
    }
  }, []);

  useEffect(() => {
    // Volta do link por e-mail: completa o login em qualquer rota em que a pessoa caia.
    completarLinkDoEmail()
      .then((user) => setLinkDoEmailEstado(user ? "ok" : "sem-link"))
      .catch((e) => { setErroLink(e?.code || "erro"); setLinkDoEmailEstado("erro"); });
    return cloud.watchAuth(verificar);
  }, [verificar]);

  const sair = useCallback(() => cloud.signOutUser(), []);
  const tentarDeNovo = useCallback(() => verificar(ultimoUsuario.current), [verificar]);

  return (
    <AuthContext.Provider value={{ ...estado, erroLink, linkDoEmailEstado, sair, tentarDeNovo }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
