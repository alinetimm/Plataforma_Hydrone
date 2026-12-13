// "Veja o Hydrone em ação": lê src/conteudo/videos.json. Some quando a lista está vazia.
// - tipo "arquivo": <video> com controles, sem autoplay e sem baixar nada antes do play (preload="none").
// - tipo "youtube": fachada com a miniatura; o <iframe> do youtube-nocookie.com só carrega depois do clique.
import { useState } from "react";
import { Play } from "lucide-react";
import videos from "../../conteudo/videos.json";

function VideoArquivo({ video }) {
  return (
    <video controls playsInline preload="none" poster={video.poster || undefined}
      className="w-full aspect-video bg-black rounded-xl block">
      <source src={video.arquivo} type="video/mp4" />
      Seu navegador não toca vídeos. <a href={video.arquivo}>Baixe o vídeo</a>.
    </video>
  );
}

function VideoYoutube({ video }) {
  const [tocando, setTocando] = useState(false);
  if (tocando) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
        title={video.titulo}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full aspect-video rounded-xl block border-0 bg-black" />
    );
  }
  return (
    <button type="button" onClick={() => setTocando(true)} aria-label={`Assistir no YouTube: ${video.titulo}`}
      className="group relative w-full aspect-video rounded-xl overflow-hidden bg-black block focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#3a3ad8]">
      <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy"
        className="w-full h-full object-cover opacity-90 group-hover:opacity-100" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex items-center justify-center w-[72px] h-[52px] rounded-2xl bg-[#12185a]/85 text-white group-hover:bg-[#3a3ad8]">
          <Play size={28} fill="currentColor" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

export default function Videos({ caixa, tituloSecao }) {
  if (!videos.length) return null;
  const grade = videos.length === 1 ? "max-w-[760px]" : "grid gap-8 md:grid-cols-2";
  return (
    <section className="bg-[#f5f7fb] py-14">
      <div className={caixa}>
        <h2 className={`${tituloSecao} mb-7 text-[#12185a]`}>Veja o Hydrone em ação</h2>
        <div className={grade}>
          {videos.map((v) => (
            <article key={v.arquivo || v.youtubeId} className="min-w-0">
              {v.tipo === "youtube" ? <VideoYoutube video={v} /> : <VideoArquivo video={v} />}
              <h3 className="mt-4 mb-1 text-[19px] font-bold text-[#12185a]">{v.titulo}</h3>
              {v.descricao && <p className="text-[15px] leading-relaxed text-slate-700">{v.descricao}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
