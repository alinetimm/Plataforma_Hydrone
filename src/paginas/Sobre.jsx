// Sobre nós: página pública e sóbria, conforme referencia/prototipo-sobre.dc.html.
import { Link } from "react-router";
import Videos from "./sobre/Videos";

const NUMEROS = [
  ["2", "veículos que operam juntos"],
  ["4", "instituições"],
  ["30+", "pesquisadores e estudantes"],
  ["14", "artigos aceitos no SBR 2026"],
];

const VEICULOS = [
  {
    nome: "Hydrone",
    foto: { src: "/img/hydrone_campo.webp", alt: "Hydrone pousado sobre tapete azul em área externa", largura: 602, altura: 800 },
    texto: "Veículo híbrido aéreo-subaquático baseado em um multirrotor com propulsão aérea e aquática. Voa até o ponto de interesse, mergulha para a inspeção e volta à superfície.",
  },
  {
    nome: "WhiteBoat",
    foto: { src: "/img/whiteboat.webp", alt: "WhiteBoat navegando em água calma", largura: 800, altura: 602 },
    texto: "Base móvel de superfície (USV) do tipo catamarã. Serve de plataforma de pouso para o Hydrone e de base para as missões colaborativas.",
  },
];

const GRUPOS = [
  { nome: "Prototipação", cor: "#12185a", texto: "Projeto mecânico, montagem, eletrônica e sistemas embarcados dos veículos, da bancada ao teste em água." },
  { nome: "Autonomia", cor: "#3a3ad8", texto: "Modelagem matemática, controle, planejamento, localização e navegação, com ROS 2 e ArduPilot." },
  { nome: "Inspeção e Monitoramento", cor: "#2b8bd6", texto: "Visão computacional, deep learning e percepção subaquática aplicadas a estruturas offshore e ao ambiente." },
];

const INSTITUICOES = ["FINEP · financiamento", "FURG · execução", "UFMG", "UFPel", "IFSul"];

// TODO: ano de início do projeto (pendência de conteúdo, perguntar à Aline).
// Enquanto não vier, o marco "Início do projeto" fica fora da lista em vez de mostrar "[ANO]".
const ANO_INICIO = null;

const MARCOS = [
  ANO_INICIO && { quando: ANO_INICIO, oque: "Início do projeto com financiamento da FINEP." },
  { quando: "2026", oque: "14 artigos aceitos no Simpósio Brasileiro de Robótica (SBR)." },
  { quando: "Fev. 2027", oque: "3º workshop do projeto, na FURG, Campus Carreiros (23 e 24 de fevereiro)." },
].filter(Boolean);

const caixa = "max-w-[1200px] mx-auto px-4 sm:px-6";
const tituloSecao = "text-[26px] sm:text-[30px] font-bold leading-tight";

export default function Sobre() {
  return (
    <div className="font-inter text-slate-900">
      {/* Abertura */}
      <section className={`${caixa} pt-10 sm:pt-16 pb-12 flex flex-wrap gap-10 lg:gap-12 items-center`}>
        <div className="flex-[1_1_440px] min-w-0">
          <p className="mb-3 text-sm font-semibold tracking-[0.08em] uppercase text-[#3a3ad8]">Projeto Hydrone · FINEP</p>
          <h1 className="text-[34px] sm:text-[46px] leading-[1.1] font-bold text-[#12185a]">
            Drone híbrido aéreo-subaquático para inspeção e monitoramento ambiental offshore
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-700">
            O Hydrone desenvolve sistemas robóticos híbridos aéreo-subaquáticos para inspeção subsea e monitoramento
            ambiental em atividades offshore. O projeto é financiado pela FINEP, executado pela FURG e conduzido em
            parceria com UFMG, UFPel e IFSul.
          </p>
          <dl className="mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 gap-y-5">
            {NUMEROS.map(([n, rotulo]) => (
              <div key={rotulo} className="flex flex-col-reverse">
                <dt className="text-sm text-slate-600">{rotulo}</dt>
                <dd className="text-[34px] font-bold leading-tight text-[#12185a]">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="flex-[1_1_520px] min-w-0">
          <img src="/img/equipe_workshop.webp" width={1600} height={900} fetchPriority="high"
            alt="Equipe do Hydrone reunida em auditório, ao lado do banner do projeto"
            className="w-full h-auto rounded-xl block" />
          <figcaption className="mt-2 text-[13px] text-slate-600">Equipe reunida no workshop do projeto.</figcaption>
        </figure>
      </section>

      {/* Veículos */}
      <section className="bg-[#f5f7fb] py-14">
        <div className={caixa}>
          <h2 className={`${tituloSecao} mb-2 text-[#12185a]`}>O que desenvolvemos</h2>
          <p className="mb-7 text-[17px] text-slate-600 max-w-[760px]">
            Dois veículos que trabalham em conjunto ampliam o alcance e o tempo de operação das missões em ambientes aquáticos e costeiros.
          </p>
          <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))]">
            {VEICULOS.map((v) => (
              <article key={v.nome} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-wrap">
                <img src={v.foto.src} alt={v.foto.alt} width={v.foto.largura} height={v.foto.altura} loading="lazy"
                  className="flex-[1_1_180px] w-[180px] h-[280px] object-cover" />
                <div className="flex-[1_1_220px] p-6">
                  <h3 className="mb-2 text-[21px] font-bold text-[#12185a]">{v.nome}</h3>
                  <p className="text-[15px] leading-relaxed text-slate-700">{v.texto}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Do ar para a água */}
      <section className={`${caixa} py-14`}>
        <h2 className={`${tituloSecao} mb-6 text-[#12185a]`}>Do ar para a água</h2>
        <figure>
          <img src="/img/do-ar-para-a-agua.webp" width={1440} height={810} loading="lazy"
            alt="Sequência de dez quadros de um ensaio do Hydrone no tanque de testes, do voo ao mergulho e de volta ao voo"
            className="w-full h-auto rounded-xl block" />
          <figcaption className="mt-3 text-[15px] text-slate-600">
            Ensaio no tanque de testes: o Hydrone decola, pousa na água, mergulha, volta à superfície e retorna ao ponto de partida.
          </figcaption>
        </figure>
      </section>

      <Videos caixa={caixa} tituloSecao={tituloSecao} />

      {/* Grupos */}
      <section className={`${caixa} py-14`}>
        <h2 className={`${tituloSecao} mb-2 text-[#12185a]`}>Como nos organizamos</h2>
        <p className="mb-7 text-[17px] text-slate-600 max-w-[760px]">
          A equipe se divide em três grupos temáticos, que trabalham juntos nos testes de campo.
        </p>
        <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))]">
          {GRUPOS.map((g) => (
            <div key={g.nome} className="border-t-4 pt-4" style={{ borderColor: g.cor }}>
              <h3 className="mb-2 text-[19px] font-bold text-[#12185a]">{g.nome}</h3>
              <p className="text-[15px] leading-relaxed text-slate-700">{g.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Equipe */}
      <section className="bg-[#12185a] text-white py-14">
        <div className={`${caixa} flex flex-wrap gap-10 items-center`}>
          <img src="/img/laboratorio.webp" width={1600} height={1200} loading="lazy"
            alt="Equipe do Hydrone no laboratório do NAUTEC, entre bancadas e ferramentas"
            className="flex-[1_1_460px] min-w-0 w-full h-auto rounded-xl" />
          <div className="flex-[1_1_380px] min-w-0">
            <h2 className={`${tituloSecao} mb-3`}>Nossa equipe</h2>
            <p className="mb-4 text-[17px] leading-relaxed text-[#dbe2ff]">
              Somos mais de 30 pessoas entre professores, pós-graduandos e estudantes de graduação. A base fica no NAUTEC
              (Núcleo de Automação e Tecnologia) da FURG, em Rio Grande (RS), onde os veículos são montados e testados.
            </p>
            <p className="text-[17px] leading-relaxed text-[#dbe2ff]">Novos membros começam pela trilha de primeiros passos desta plataforma.</p>
            <Link to="/trilha" className="mt-6 inline-flex items-center min-h-11 bg-white text-[#12185a] font-semibold px-5 py-3.5 rounded-[10px] hover:bg-indigo-50">
              Ver a trilha de primeiros passos
            </Link>
          </div>
        </div>
      </section>

      {/* Instituições e marcos */}
      <section className={`${caixa} py-14 flex flex-wrap gap-12`}>
        <div className="flex-[1_1_420px] min-w-0">
          <h2 className={`${tituloSecao} mb-5 text-[#12185a]`}>Instituições</h2>
          <ul className="flex flex-wrap gap-2.5">
            {INSTITUICOES.map((i) => (
              <li key={i} className="border border-slate-300 rounded-lg px-3.5 py-2.5 font-semibold text-[#12185a]">{i}</li>
            ))}
          </ul>
        </div>
        <div className="flex-[1_1_420px] min-w-0">
          <h2 className={`${tituloSecao} mb-5 text-[#12185a]`}>Marcos</h2>
          <ol className="flex flex-col gap-4">
            {MARCOS.map((m) => (
              <li key={m.quando} className="flex gap-4">
                <span className="flex-[0_0_96px] font-bold text-[#3a3ad8]">{m.quando}</span>
                <span className="text-slate-700 leading-normal">{m.oque}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
