// Cenário animado do mapa da trilha, desenhado em SVG com um traço só (formas chapadas e
// arredondadas, nas cores da plataforma). As referências da Aline (gaivotas, peixes, alga,
// estrela-do-mar) serviram de base para as poses; nenhum arquivo externo é usado.
// Tudo é decorativo (aria-hidden), fica atrás das etapas e não recebe cliques.
// As animações ficam em index.css (classes "cena-*") e param com "reduzir movimento".

const Camada = ({ children }) => (
  <div aria-hidden="true" className="cena pointer-events-none absolute inset-0 overflow-hidden">{children}</div>
);

// Posição e tempo de cada peça: estilos inline para variar sem criar uma classe por peça.
const pos = (estilo) => ({ position: "absolute", ...estilo });

/* ---------- Céu ---------- */

function Nuvem({ largura = 140, estilo }) {
  return (
    <div className="cena-nuvem" style={pos(estilo)}>
      <svg viewBox="0 0 140 64" width={largura}>
        <ellipse cx="70" cy="56" rx="58" ry="6" fill="#7cc4f2" opacity=".35" />
        <g fill="#ffffff">
          <circle cx="40" cy="36" r="20" />
          <circle cx="70" cy="26" r="26" />
          <circle cx="100" cy="36" r="18" />
          <rect x="22" y="34" width="98" height="20" rx="10" />
        </g>
        <path d="M30 50 H112" stroke="#e3f3ff" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function Gaivota({ tamanho = 44, atraso = 0 }) {
  return (
    <svg viewBox="0 0 60 30" width={tamanho} style={{ overflow: "visible" }}>
      <g className="cena-asas" style={{ animationDelay: `${atraso}s` }}>
        <path d="M30 17 C24 7 13 4 2 9 C11 9 21 12 30 21 C39 12 49 9 58 9 C47 4 36 7 30 17Z"
          fill="#ffffff" stroke="#4a5a85" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M2 9 C6 7.5 9 7.4 12 7.8 L9 10.2Z M58 9 C54 7.5 51 7.4 48 7.8 L51 10.2Z" fill="#26325e" />
      </g>
      <ellipse cx="30" cy="19" rx="4" ry="3" fill="#ffffff" stroke="#4a5a85" strokeWidth="1.4" />
      <path d="M33.5 18.5 L37 19.5 L33.5 20.3Z" fill="#ffb020" />
    </svg>
  );
}

function Bando({ estilo, duracao, atraso, escala = 1 }) {
  return (
    <div className="cena-voar" style={pos({ ...estilo, animationDuration: `${duracao}s`, animationDelay: `${atraso}s` })}>
      <div style={{ transform: `scale(${escala})`, transformOrigin: "left top" }} className="relative w-[150px] h-[70px]">
        <span className="absolute left-0 top-6"><Gaivota tamanho={52} /></span>
        <span className="absolute left-[60px] top-0"><Gaivota tamanho={42} atraso={0.25} /></span>
        <span className="absolute left-[108px] top-10"><Gaivota tamanho={34} atraso={0.5} /></span>
      </div>
    </div>
  );
}

export function CenaCeu() {
  return (
    <Camada>
      <svg viewBox="0 0 80 80" width="80" className="cena-sol" style={pos({ right: "-14px", top: "-14px" })}>
        <circle cx="40" cy="40" r="38" fill="#ffe27a" opacity=".45" />
        <circle cx="40" cy="40" r="26" fill="#ffd23f" />
      </svg>
      <Nuvem largura={120} estilo={{ left: "-20px", top: "84px", animationDuration: "14s" }} />
      <Nuvem largura={150} estilo={{ right: "-34px", top: "250px", animationDuration: "18s", animationDelay: "-6s" }} />
      <Nuvem largura={110} estilo={{ left: "-30px", top: "470px", animationDuration: "16s", animationDelay: "-3s" }} />
      <Nuvem largura={130} estilo={{ right: "-40px", top: "650px", animationDuration: "20s", animationDelay: "-9s" }} />
      <Bando estilo={{ top: "34px" }} duracao={34} atraso={-8} />
      <Bando estilo={{ top: "380px" }} duracao={42} atraso={-26} escala={0.75} />
    </Camada>
  );
}

/* ---------- Superfície ---------- */

function Peixe({ corpo, escuro, barriga, largura = 64 }) {
  return (
    <svg viewBox="0 0 84 52" width={largura} style={{ overflow: "visible" }}>
      <path className="cena-cauda" d="M24 26 L4 8 Q9 26 4 44Z" fill={escuro} />
      <path d="M38 10 Q48 0 60 9Z" fill={escuro} />
      <ellipse cx="48" cy="27" rx="28" ry="18" fill={corpo} />
      <path d="M24 31 Q48 50 74 31 Q60 40 48 40 Q34 40 24 31Z" fill={barriga} />
      <path d="M40 12 Q35 27 40 42" stroke={escuro} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M52 30 Q58 36 50 40" stroke={escuro} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="63" cy="22" r="5.5" fill="#ffffff" />
      <circle cx="64.5" cy="22" r="3" fill="#12185a" />
      <path d="M73 30 Q70 32 67 31" stroke={escuro} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Tubarao({ largura = 130 }) {
  return (
    <svg viewBox="0 0 160 70" width={largura} style={{ overflow: "visible" }}>
      <path className="cena-cauda" d="M26 38 L3 12 Q11 37 5 62Z" fill="#4f6a91" />
      <path d="M78 18 L93 0 L101 21Z" fill="#4f6a91" />
      <path d="M40 29 L45 21 L50 28Z" fill="#4f6a91" />
      <path d="M20 37 C40 18 90 12 130 24 C146 29 156 34 158 38 C150 45 136 50 118 52 C86 56 46 52 20 41Z" fill="#6f8bb3" />
      <path d="M38 45 C70 55 112 55 154 42 C142 49 128 53 112 54 C80 57 56 53 38 45Z" fill="#e8f0f8" />
      <path d="M90 47 L76 66 L104 52Z" fill="#4f6a91" />
      <path d="M112 30 Q109 37 112 44 M118 30 Q115 37 118 44 M124 31 Q121 37 124 43" stroke="#4f6a91" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="136" cy="30" r="4" fill="#ffffff" />
      <circle cx="137.2" cy="30" r="2.2" fill="#12185a" />
      <path d="M140 44 Q147 46 153 41" stroke="#2c3f63" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M143 44.6 L144.5 47 L146 44.8 M147.5 44 L149 46.2 L150.4 43.6" stroke="#ffffff" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

// Nada de um lado ao outro do mapa; "volta" nada da direita para a esquerda (espelhado).
function Nadador({ topo, duracao, atraso, volta = false, children }) {
  return (
    <div className={volta ? "cena-nadar-volta" : "cena-nadar"}
      style={pos({ top: topo, animationDuration: `${duracao}s`, animationDelay: `${atraso}s` })}>
      <div className="cena-boiar" style={{ animationDelay: `${atraso / 3}s` }}>
        <div style={volta ? { transform: "scaleX(-1)" } : undefined}>{children}</div>
      </div>
    </div>
  );
}

function Alga({ altura = 120, claro = "#3fbf85", escuro = "#1f8a5c", estilo, atraso = 0 }) {
  return (
    <svg viewBox="0 0 70 130" height={altura} className="cena-alga" style={pos({ bottom: "-4px", ...estilo, animationDelay: `${atraso}s` })}>
      <path d="M22 130 C14 100 26 70 14 30 C30 62 34 98 30 130Z" fill={escuro} />
      <path d="M34 130 C30 90 40 50 32 6 C48 46 46 92 42 130Z" fill={claro} />
      <path d="M44 130 C46 104 52 80 66 56 C58 86 54 108 52 130Z" fill={escuro} />
      <path d="M28 130 C22 110 12 96 2 86 C16 92 30 106 36 130Z" fill={claro} />
      <path d="M36 110 C37 86 38 60 34 30" stroke="#a5f0c8" strokeWidth="1.6" fill="none" opacity=".6" />
    </svg>
  );
}

function Bolhas({ estilo, atraso = 0 }) {
  return (
    <div style={pos(estilo)}>
      {[[0, 10, 0], [10, 6, 1.4], [4, 8, 2.6], [14, 5, 3.6]].map(([x, r, d], i) => (
        <span key={i} className="cena-bolha absolute bottom-0 rounded-full border-2 border-white/60"
          style={{ left: x, width: r * 2, height: r * 2, animationDelay: `${atraso + d}s` }} />
      ))}
    </div>
  );
}

export function CenaSuperficie() {
  return (
    <Camada>
      {/* Brilho da luz entrando na água */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/10 to-transparent" />
      <Nadador topo="150px" duracao={24} atraso={-4}>
        <Peixe corpo="#ff9a3c" escuro="#e0661a" barriga="#ffd08a" />
      </Nadador>
      <Nadador topo="330px" duracao={30} atraso={-15} volta>
        <Peixe corpo="#4fc3d9" escuro="#2a8fb5" barriga="#bdf0f5" largura={56} />
      </Nadador>
      <Nadador topo="250px" duracao={44} atraso={-30}>
        <Tubarao />
      </Nadador>
      <Nadador topo="520px" duracao={20} atraso={-9}>
        <Peixe corpo="#ffd23f" escuro="#e0a81a" barriga="#fff1b0" largura={40} />
      </Nadador>
      <Nadador topo="560px" duracao={20} atraso={-8.2}>
        <Peixe corpo="#ffd23f" escuro="#e0a81a" barriga="#fff1b0" largura={32} />
      </Nadador>
      <Alga altura={130} estilo={{ left: "-8px" }} />
      <Alga altura={96} estilo={{ left: "26px" }} claro="#2fae74" escuro="#17734c" atraso={-1.5} />
      <Alga altura={110} estilo={{ right: "-6px" }} atraso={-0.8} />
      <Bolhas estilo={{ left: "40px", bottom: "100px", width: 30, height: 10 }} />
      <Bolhas estilo={{ right: "28px", bottom: "90px", width: 30, height: 10 }} atraso={-2} />
    </Camada>
  );
}

/* ---------- Fundo ---------- */

function EstrelaDoMar({ tamanho = 54, estilo }) {
  // Cinco braços arredondados (polígono com traço grosso da mesma cor) e pontinhos em cada braço.
  const pontas = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 11 : 26;
    return [30 + r * Math.cos(a), 31 + r * Math.sin(a)];
  });
  const pontos = [];
  for (let b = 0; b < 5; b++) {
    const a = -Math.PI / 2 + (b * 2 * Math.PI) / 5;
    for (const r of [8, 14, 20]) pontos.push([30 + r * Math.cos(a), 31 + r * Math.sin(a)]);
  }
  return (
    <svg viewBox="0 0 60 60" width={tamanho} className="cena-estrela" style={pos(estilo)}>
      <polygon points={pontas.map((p) => p.join(",")).join(" ")} fill="#ff7a3d" stroke="#ff7a3d" strokeWidth="7" strokeLinejoin="round" />
      {pontos.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#ffd2a8" />)}
      <circle cx="30" cy="31" r="3" fill="#ffd2a8" />
    </svg>
  );
}

function PeixeLanterna({ largura = 96 }) {
  return (
    <svg viewBox="0 0 120 86" width={largura} style={{ overflow: "visible" }}>
      <path className="cena-cauda" d="M26 46 L4 28 Q10 46 4 64Z" fill="#1c2a5c" />
      <path d="M24 48 C22 22 52 10 78 18 C96 24 104 38 104 48 C104 64 88 76 62 76 C40 76 26 66 24 48Z" fill="#2d407f" />
      <path d="M50 18 L56 8 L62 18Z M64 18 L70 9 L74 20Z" fill="#1c2a5c" />
      {/* Boca com dentinhos */}
      <path d="M78 56 Q92 62 104 52 L104 60 Q92 72 76 62Z" fill="#0b1433" />
      <path d="M82 58 L85 63 L88 59 L91 64 L94 58 L97 62 L100 56" stroke="#ffffff" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
      <circle cx="84" cy="38" r="6" fill="#ffffff" />
      <circle cx="85.5" cy="38" r="3.2" fill="#0b1433" />
      {/* Antena com a lanterninha */}
      <path d="M74 18 Q80 -6 104 4" stroke="#6f8fd8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle className="cena-lanterna" cx="105" cy="6" r="11" fill="#ffe27a" opacity=".35" />
      <circle cx="105" cy="6" r="5" fill="#fff3b0" />
    </svg>
  );
}

function AguaViva({ largura = 46, cor = "#b89cff", estilo, atraso = 0 }) {
  return (
    <div className="cena-aguaviva" style={pos({ ...estilo, animationDelay: `${atraso}s` })}>
      <svg viewBox="0 0 50 74" width={largura} style={{ overflow: "visible" }}>
        <path d="M14 30 Q10 44 16 54 Q20 62 14 72 M25 30 Q29 46 23 58 Q19 66 25 74 M36 30 Q40 44 34 54 Q30 62 36 72"
          stroke={cor} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".75" />
        <path d="M4 30 C4 8 46 8 46 30 Q41 35 35 30 Q30 35 25 30 Q20 35 15 30 Q10 35 4 30Z" fill={cor} opacity=".9" />
        <path d="M12 22 C14 15 20 12 26 12" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".6" />
      </svg>
    </div>
  );
}

export function CenaFundo() {
  const plancton = [[8, 30], [22, 62], [84, 24], [92, 58], [70, 12], [14, 80], [60, 44], [40, 18]];
  return (
    <Camada>
      {plancton.map(([x, y], i) => (
        <span key={i} className="cena-plancton absolute w-1.5 h-1.5 rounded-full bg-[#9fe7ff]"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.7}s` }} />
      ))}
      <AguaViva estilo={{ right: "8%", top: "70px" }} />
      <AguaViva largura={30} cor="#7fd6ff" estilo={{ left: "6%", top: "150px" }} atraso={-2} />
      <Nadador topo="96px" duracao={40} atraso={-12} volta>
        <PeixeLanterna />
      </Nadador>
      {/* Areia e vegetação do fundo */}
      <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-12">
        <path d="M0 18 Q60 4 130 16 T260 14 T400 12 V40 H0Z" fill="#0c2152" />
        <g fill="#1a3470"><circle cx="70" cy="26" r="2" /><circle cx="190" cy="30" r="1.6" /><circle cx="320" cy="24" r="2.2" /></g>
      </svg>
      <Alga altura={90} claro="#2a9f8a" escuro="#176b63" estilo={{ right: "4px" }} atraso={-1} />
      <Alga altura={64} claro="#2a9f8a" escuro="#176b63" estilo={{ right: "46px" }} atraso={-2.2} />
      <EstrelaDoMar estilo={{ left: "18px", bottom: "8px" }} />
      <EstrelaDoMar tamanho={30} estilo={{ left: "78px", bottom: "4px" }} />
    </Camada>
  );
}
