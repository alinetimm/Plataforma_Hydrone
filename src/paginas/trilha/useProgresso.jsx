// Progresso da trilha em progresso/{uid} no Firestore (que já funciona offline pelo cache local).
// Fica num contexto para o placar do cabeçalho e a trilha lerem o mesmo estado.
//
// Gravação: sempre com merge e só nos campos que mudaram (fases.<id>, grupo). Assim, um
// aparelho que ainda não recebeu o progresso feito em outro nunca apaga o que já estava salvo.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../auth/AuthProvider";

const ProgressoContext = createContext(null);

const VAZIO = { carregado: false, existe: false, doServidor: false, fases: {}, grupo: null, nomeCompleto: "", fotoCertificado: null };

export function ProgressoProvider({ children }) {
  const { usuario, membro } = useAuth();
  const uid = membro ? usuario?.uid : null;
  const nome = usuario?.nome || "";
  const [estado, setEstado] = useState(VAZIO);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    setEstado(VAZIO);
    setErro(null);
    if (!uid) return;
    return onSnapshot(
      doc(db, "progresso", uid),
      { includeMetadataChanges: true },
      (snap) => {
        // "estimate": a data de uma etapa recém-concluída offline já vem preenchida (o certificado usa as datas).
        const d = snap.data({ serverTimestamps: "estimate" }) || {};
        setEstado({
          carregado: true,
          existe: snap.exists(),
          doServidor: !snap.metadata.fromCache,
          fases: d.fases || {},
          grupo: d.grupo ?? null,
          nomeCompleto: d.nomeCompleto || "",
          fotoCertificado: d.fotoCertificado || null,
        });
      },
      (e) => { setErro(e?.code || "erro"); setEstado((s) => ({ ...s, carregado: true })); },
    );
  }, [uid]);

  // A gravação offline fica na fila do Firestore e só resolve quando chega ao servidor:
  // não esperamos por ela, só avisamos se for recusada.
  const gravar = useCallback((dados) => {
    if (!uid) return;
    setDoc(doc(db, "progresso", uid), { uid, nome, ...dados, atualizadoEm: serverTimestamp() }, { merge: true })
      .then(() => setErro(null))
      .catch((e) => setErro(e?.code || "erro"));
  }, [uid, nome]);

  /** Registra uma etapa concluída, guardando a melhor nota. */
  const registrar = useCallback((id, { estrelas, tentativas }) => {
    const antes = estado.fases[id];
    gravar({
      fases: {
        [id]: {
          estrelas: Math.max(antes?.estrelas || 0, estrelas),
          tentativas,
          concluidaEm: antes?.concluidaEm ?? serverTimestamp(),
        },
      },
    });
  }, [estado.fases, gravar]);

  /** Guarda o grupo escolhido. */
  const salvarGrupo = useCallback((grupo) => {
    if (grupo === estado.grupo) return;
    // As regras exigem `fases` no documento. Se ele ainda não existe (confirmado pelo servidor),
    // cria com o mapa vazio; se só o cache disse que não existe, não arrisca sobrescrever.
    if (estado.existe) gravar({ grupo });
    else if (estado.doServidor) gravar({ grupo, fases: {} });
  }, [estado.existe, estado.doServidor, estado.grupo, gravar]);

  /** Dados do certificado: nome completo e foto escolhida (data URL pequena; null volta para a do Google). */
  const salvarCertificado = useCallback((dados) => {
    if (estado.existe) gravar(dados);
  }, [estado.existe, gravar]);

  const valor = useMemo(() => ({ ...estado, erro, registrar, salvarGrupo, salvarCertificado }),
    [estado, erro, registrar, salvarGrupo, salvarCertificado]);
  return <ProgressoContext.Provider value={valor}>{children}</ProgressoContext.Provider>;
}

export function useProgresso() {
  const ctx = useContext(ProgressoContext);
  if (!ctx) throw new Error("useProgresso precisa estar dentro de <ProgressoProvider>");
  return ctx;
}
