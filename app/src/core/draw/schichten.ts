// Bild in Schichten aufbauen (für die Bild-Erklärung): Bauteil → Masse → Kräfte → Resultierende → Momente → Geschwindigkeit/Energie.
// Die Schicht erkennt man an den festen Farben (C.F, C.R, C.L, C.M, C.V). So baut sich jedes Bauteilbild Schritt für Schritt auf.
import { C } from './svg';

export type Schicht = 'bauteil' | 'mass' | 'kraft' | 'res' | 'moment' | 'energie';
export const SCHICHTEN: Schicht[] = ['bauteil', 'mass', 'kraft', 'res', 'moment', 'energie'];

const FARBE: Record<string, Schicht> = {
  [C.F.toLowerCase()]: 'kraft',
  [C.R.toLowerCase()]: 'res',
  [C.L.toLowerCase()]: 'mass',
  [C.M.toLowerCase()]: 'moment',
  [C.V.toLowerCase()]: 'energie',
};

function farbeVon(e: Element): Schicht | null {
  for (const a of ['stroke', 'fill']) {
    const v = (e.getAttribute(a) ?? '').toLowerCase();
    if (FARBE[v]) return FARBE[v];
  }
  const m = e.getAttribute('marker-end') ?? '';
  if (/F\)$/.test(m)) return 'kraft';
  if (/R\)$/.test(m)) return 'res';
  if (/D\)$/.test(m)) return 'mass';
  return null;
}

function schichtVon(e: Element): Schicht {
  const eigene = farbeVon(e);
  if (eigene) return eigene;
  // Gruppen: erste farbige Unterform zählt
  for (const k of Array.from(e.querySelectorAll('*'))) {
    const f = farbeVon(k);
    if (f) return f;
  }
  return 'bauteil';
}

const istDuenneLinie = (e: Element) =>
  e.tagName.toLowerCase() === 'line' && Number(e.getAttribute('stroke-width') ?? 1) <= 1.2 && !e.getAttribute('stroke-dasharray') && farbeVon(e) === null;

/** Ordnet jedem sichtbaren Element des Bilds eine Schicht zu. */
export function schichtenVon(svg: SVGSVGElement): Schicht[] {
  const kids = Array.from(svg.children);
  const s = kids.map((e) => (['defs', 'title', 'desc', 'style'].includes(e.tagName.toLowerCase()) ? 'bauteil' : schichtVon(e)));
  // Masshilfslinien: schmale schwarze Linien direkt vor einer Masslinie gehören zum Mass
  for (let i = 0; i < kids.length; i++) {
    if (s[i] !== 'mass') continue;
    for (let j = i - 1, n = 0; j >= 0 && n < 3; j--, n++) {
      if (s[j] === 'bauteil' && istDuenneLinie(kids[j])) s[j] = 'mass';
      else if (s[j] !== 'mass') break;
    }
  }
  return s;
}

/** Welche Schichten kommen im Bild vor (in Aufbau-Reihenfolge)? */
export function vorhandeneSchichten(svg: SVGSVGElement): Schicht[] {
  const da = new Set(schichtenVon(svg));
  return SCHICHTEN.filter((x) => da.has(x));
}

/** Bild nur bis und mit Schicht `bis` (Reihenfolge SCHICHTEN). */
export function bisSchicht(svg: SVGSVGElement, bis: Schicht): SVGSVGElement {
  const grenze = SCHICHTEN.indexOf(bis);
  const s = schichtenVon(svg);
  Array.from(svg.children).forEach((e, i) => {
    if (SCHICHTEN.indexOf(s[i]) > grenze) e.remove();
  });
  return svg;
}
