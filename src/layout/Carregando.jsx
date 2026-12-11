import { Loader2 } from "lucide-react";

export default function Carregando({ texto = "Carregando…" }) {
  return (
    <div role="status" className="flex-1 min-h-[50vh] flex items-center justify-center gap-2 text-slate-500">
      <Loader2 size={20} className="animate-spin" /> {texto}
    </div>
  );
}
