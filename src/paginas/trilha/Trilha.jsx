// Trilha de Primeiros passos: provisória até a F2 (referencia/prototipo-trilha.dc.html).
import { useAuth } from "../../auth/AuthProvider";

export default function Trilha() {
  const { usuario } = useAuth();
  return (
    <section className="flex-1 bg-[#0f1650] text-white font-nunito">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-titulo text-4xl">Primeiros passos</h1>
        <p className="mt-2 text-lg text-[#c7d2fe]">Oi, {usuario?.nome}! A trilha chega na próxima fase do projeto.</p>
      </div>
    </section>
  );
}
