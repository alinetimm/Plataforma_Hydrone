// Conta logada que não é membro (nem gestor). Texto reaproveitado do planejador.
import { useNavigate, Link } from "react-router";
import { ShieldOff, LogOut, WifiOff, RotateCcw } from "lucide-react";
import { useAuth } from "./AuthProvider";

export default function SemAcesso() {
  const { usuario, erro, sair, tentarDeNovo } = useAuth();
  const navegar = useNavigate();
  const trocarConta = async () => { try { await sair(); } catch { /* segue para o login mesmo assim */ } navegar("/entrar"); };

  // Não deu para consultar a lista (sem conexão e sem cache): não afirma que a pessoa não é membro.
  if (erro) {
    return (
      <Cartao icone={<WifiOff size={20} className="text-slate-600" />} titulo="Não foi possível confirmar seu acesso">
        <p className="text-sm text-slate-600 mb-5">
          Sem conexão, não deu para consultar a lista de membros. Confira a internet e tente de novo.
        </p>
        <button onClick={tentarDeNovo} className="w-full min-h-11 flex items-center justify-center gap-2 bg-[#3a3ad8] hover:bg-[#2f2fb8] text-white font-semibold px-4 rounded-lg">
          <RotateCcw size={18} /> Tentar de novo
        </button>
      </Cartao>
    );
  }

  return (
    <Cartao icone={<ShieldOff size={20} className="text-amber-700" />} titulo="Acesso só para membros">
      <p className="text-sm text-slate-600 mb-3">
        A conta <b className="break-all">{usuario?.email}</b> não está na lista de membros do projeto Hydrone.
      </p>
      <p className="text-sm text-slate-600 mb-5">
        Peça a um gestor do projeto para incluir este e-mail em <i>Membros do projeto</i>, ou entre com a conta Google que você usa no projeto.
      </p>
      <button onClick={trocarConta} className="w-full min-h-11 flex items-center justify-center gap-2 bg-[#3a3ad8] hover:bg-[#2f2fb8] text-white font-semibold px-4 rounded-lg">
        <LogOut size={18} /> Entrar com outra conta
      </button>
      <Link to="/sobre" className="mt-3 min-h-11 flex items-center justify-center text-sm font-semibold text-[#3a3ad8] hover:underline">
        Conhecer o projeto Hydrone
      </Link>
    </Cartao>
  );
}

function Cartao({ icone, titulo, children }) {
  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <h1 className="text-xl font-bold text-[#12185a] mb-3 flex items-center gap-2">{icone} {titulo}</h1>
        {children}
      </div>
    </div>
  );
}
