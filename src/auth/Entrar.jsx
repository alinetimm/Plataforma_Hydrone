// Tela de login: Google (caminho principal) ou link por e-mail.
import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import { LogIn, Mail, Loader2 } from "lucide-react";
import * as cloud from "../cloud";
import { useAuth } from "./AuthProvider";
import { explicarErroLogin, loginCancelado } from "./erros";
import Carregando from "../layout/Carregando";

export default function Entrar() {
  const { carregando, usuario, erroLink } = useAuth();
  const local = useLocation();
  const destino = local.state?.de || "/trilha";
  const [ocupado, setOcupado] = useState(false);
  const [email, setEmail] = useState("");
  const [linkEnviadoPara, setLinkEnviadoPara] = useState("");
  const [erro, setErro] = useState("");
  const mensagemErro = erro || (erroLink ? explicarErroLogin(erroLink) : "");

  if (carregando) return <Carregando />;
  // Já logado: segue para onde ia. Se não for membro, a rota de destino mostra o bloqueio.
  if (usuario) return <Navigate to={destino} replace />;

  const entrarGoogle = async () => {
    setErro(""); setOcupado(true);
    try { await cloud.signInGoogle(); }
    catch (e) { if (!loginCancelado(e?.code)) setErro(explicarErroLogin(e?.code)); }
    finally { setOcupado(false); }
  };

  const enviarLink = async (ev) => {
    ev.preventDefault();
    const limpo = email.trim();
    if (!limpo) return;
    setErro(""); setOcupado(true);
    try { await cloud.sendMagicLink(limpo); setLinkEnviadoPara(limpo); }
    catch (e) { setErro(explicarErroLogin(e?.code)); }
    finally { setOcupado(false); }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#12185a]">Entrar</h1>
        <p className="mt-2 text-sm text-slate-600">
          A trilha de Primeiros passos e os Ensaios são só para membros do projeto Hydrone.
          Entre com a conta que você usa no projeto.
        </p>

        <button onClick={entrarGoogle} disabled={ocupado}
          className="mt-6 w-full min-h-11 flex items-center justify-center gap-2 bg-[#3a3ad8] hover:bg-[#2f2fb8] disabled:opacity-60 text-white font-semibold px-4 py-2.5 rounded-lg">
          {ocupado ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />} Entrar com Google
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
          <span className="flex-1 h-px bg-slate-200" /> ou receba um link por e-mail <span className="flex-1 h-px bg-slate-200" />
        </div>

        {linkEnviadoPara ? (
          <p role="status" className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
            Enviamos um link de acesso para <b>{linkEnviadoPara}</b>. Abra o e-mail neste mesmo aparelho e toque no link.
          </p>
        ) : (
          <form onSubmit={enviarLink} className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="email-entrar" className="sr-only">E-mail</label>
            <input id="email-entrar" type="email" required autoComplete="email" placeholder="seu@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="flex-1 min-h-11 border border-slate-300 rounded-lg px-3 text-slate-900 focus:outline-2 focus:outline-[#3a3ad8]" />
            <button type="submit" disabled={ocupado}
              className="min-h-11 flex items-center justify-center gap-2 border border-[#3a3ad8] text-[#3a3ad8] hover:bg-indigo-50 disabled:opacity-60 font-semibold px-4 rounded-lg">
              <Mail size={18} /> Enviar link
            </button>
          </form>
        )}

        {mensagemErro && <p role="alert" className="mt-4 text-sm text-red-700">{mensagemErro}</p>}
      </div>
    </div>
  );
}
