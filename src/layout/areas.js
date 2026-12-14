// Áreas da plataforma: a mesma lista alimenta o menu lateral (computador), a barra inferior
// (celular) e o título da barra superior.
import { MapIcon, FlaskConical, Info } from "lucide-react";

export const AREAS = [
  { para: "/trilha", rotulo: "Trilha", titulo: "Primeiros passos", Icone: MapIcon },
  { para: "/ensaios", rotulo: "Ensaios", titulo: "Ensaios", Icone: FlaskConical },
  { para: "/sobre", rotulo: "Sobre nós", titulo: "Sobre nós", Icone: Info },
];

/** Área da rota atual (a primeira cujo caminho começa a URL). */
export const areaDe = (caminho) => AREAS.find((a) => caminho.startsWith(a.para)) || null;
