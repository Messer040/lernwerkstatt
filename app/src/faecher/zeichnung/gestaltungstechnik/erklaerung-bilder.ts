// Bausteine für die Bild-Erklärungen Gestaltungstechnik: Motiv allein oder A/B übereinander, dazu der Vorgang
// (flüssiges Metall, Sand, Werkzeug, Kraftlinien). Schlecht = orange, gut = grün, gelb = «hier hinschauen».
// Drehteile: KANTEN zeichnet an jedem Absatz die Volllinie über den ganzen grösseren Durchmesser.
import { C, blatt, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';
import { MOTIVE, PH, type MotivName } from './bilder';
import { bild, bogen, kante, kreis, linie, massS, massW, paar, schraffur } from '../bemassung/erklaerung-bilder';

export { bild, bogen, kante, kreis, linie, massS, massW, paar, schraffur };
export type S = SVGSVGElement;
export type Z = (g: S) => void;
type A = Record<string, string | number>;
export type Art = 'gut' | 'weg' | 'grau' | 'blau' | 'kraft' | 'ink';
export const FARBE: Record<Art, string> = { gut: C.M, weg: C.V, grau: C.GRAU, blau: C.L, kraft: C.F, ink: C.INK };
export const WARM = '#ff9d2e', KALT = '#7f93a8', WERKZEUG = '#d5dbe3', OEL = '#e2b93b';

// ---------- Zeichnen ----------
/** Fläche ohne Rand, durchscheinend (Schraffur bleibt sichtbar). */
export const ton = (g: S, d: string, fill: string = WARM, op = 0.55, o: A = {}) => g.append(el('path', { d, fill, opacity: op, stroke: 'none', 'fill-rule': 'evenodd', ...o }));
export const oval = (g: S, x: number, y: number, rx: number, ry: number, fill: string, op = 1, o: A = {}) => g.append(el('ellipse', { cx: x, cy: y, rx, ry, fill, opacity: op, ...o }));
/** Körperkante (breit). */
export const weg = (g: S, d: string, o: A = {}) => g.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round', ...o }));
export const strich = (g: S, d: string, art: Art = 'weg', w = 3, o: A = {}) => weg(g, d, { stroke: FARBE[art], 'stroke-width': w, ...o });
/** Text mit weissem Rand, damit er über Schraffur und Linien lesbar bleibt. */
export const wort = (g: S, x: number, y: number, t: string, art: Art = 'grau', o: A = {}) => {
  const fett = art === 'gut' || art === 'weg' || art === 'kraft';
  return txt(g, x, y, t, { 'font-size': 19, fill: FARBE[art], 'font-weight': fett ? 700 : 500, stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...o });
};
export const M: A = { 'text-anchor': 'middle' }, R: A = { 'text-anchor': 'end' };
const SPITZE: Record<Art, string> = { gut: 'M', weg: 'V', grau: 'L', blau: 'L', kraft: 'F', ink: 'L' };
export const pf = (g: S, x1: number, y1: number, x2: number, y2: number, art: Art = 'kraft', w = 3.2) => linie(g, x1, y1, x2, y2, w, { stroke: FARBE[art], 'marker-end': ref(g, SPITZE[art]) });
/** Gebogener Pfeil. */
export const pfBogen = (g: S, d: string, art: Art = 'weg', w = 3) => strich(g, d, art, w, { 'marker-end': ref(g, SPITZE[art]) });
/** Doppelpfeil zum Vergleichen (schmal, blau). */
export const dopp = (g: S, x1: number, y1: number, x2: number, y2: number) => linie(g, x1, y1, x2, y2, 1.6, { stroke: C.L, 'marker-start': ref(g, 'D'), 'marker-end': ref(g, 'D') });
export const ring = (g: S, x: number, y: number, rx: number, art: 'gut' | 'weg' | 'gelb' = 'gelb', ry = rx) =>
  g.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: art === 'gelb' ? '#e0b400' : FARBE[art], 'stroke-width': art === 'gelb' ? 4.5 : 3.2, ...(art === 'weg' ? { 'stroke-dasharray': '7 4' } : {}) }));
/** Gelb nachziehen: «diese Linie meine ich». */
export const gelb = (g: S, d: string, w = 8) => weg(g, d, { stroke: '#e0b400', opacity: 0.7, 'stroke-width': w, 'stroke-linecap': 'round' });
export const riss = (g: S, d: string) => strich(g, d, 'weg', 3.2);
export const lunker = (g: S, x: number, y: number, r = 13) => weg(g, `M${x - r},${y} Q${x - r * 0.6},${y - r * 0.8} ${x},${y - r * 0.45} T${x + r},${y - 2} Q${x + r * 0.5},${y + r * 0.7} ${x - r * 0.2},${y + r * 0.5} Z`, { fill: C.INK, 'stroke-width': 1 });
/** Kraftlinien: mehrere Pfade in Magenta. */
export const linien = (g: S, ds: string[], w = 1.8) => ds.forEach((d) => strich(g, d, 'kraft', w));
/** Formsand mit Punkten. */
export function sand(g: S, d: string, op = 0.75) {
  const id = `${g.getAttribute('data-mid')}sand`;
  if (!(g.ownerSVGElement ?? g).querySelector(`#${id}`)) {
    const p = el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 12, height: 12 }, el('rect', { width: 12, height: 12, fill: '#f0dfb8' }));
    for (const [x, y] of [[3, 3], [9, 8], [5, 10]]) p.append(el('circle', { cx: x, cy: y, r: 1.1, fill: '#a9853f' }));
    g.append(el('defs', {}, p));
  }
  g.append(el('path', { d, fill: `url(#${id})`, opacity: op, stroke: '#a9853f', 'stroke-width': 1, 'fill-rule': 'evenodd' }));
}
/** Spiralbohrer von oben: Spitze 118° bei (x, y), Breite w, Länge l. neig = Verschiebung am Kopf (gebogen). */
export function bohrer(g: S, x: number, y: number, w: number, l: number, neig = 0) {
  const h = w / 2 / Math.tan((59 * Math.PI) / 180), r = w / 2, o = y - l;
  const seite = (v: number) => `${x + v * r + neig},${o}`;
  weg(g, `M${seite(-1)} C${x - r + neig},${o + l * 0.5} ${x - r},${y - h - l * 0.3} ${x - r},${y - h} L${x},${y} L${x + r},${y - h} C${x + r},${y - h - l * 0.3} ${x + r + neig},${o + l * 0.5} ${seite(1)}`, { fill: WERKZEUG, stroke: C.GRAU, 'stroke-width': 1.8 });
  if (!neig) for (let k = y - h - 14; k > o + w * 0.55; k -= w * 0.7) strich(g, `M${x - r},${k} Q${x},${k - 2} ${x + r},${k - w * 0.45}`, 'grau', 1.3);
}

// ---------- Kanten an Drehteilen ----------
const senkrecht = (xs: [number, number, number][]): Z => (g) => xs.forEach(([x, a, b]) => linie(g, x, a, x, b, 2.4));
const KANTEN: Partial<Record<MotivName, (gut: boolean) => Z>> = {
  lagerMontage: (gut) => senkrecht(gut ? [[180, 67, 143], [250, 75, 135]] : [[180, 67, 143]]),
  gewindeauslauf: (gut) => senkrecht(gut ? [[280, 45, 165], [306, 82, 128], [572, 70, 140]] : [[280, 45, 165], [572, 70, 140]]),
  freistich: () => senkrecht([[300, 50, 178]]),
  gleicheFreistiche: () => senkrecht([[220, 40, 172], [340, 70, 172], [460, 100, 172]]),
  entlastungskerbe: (gut) => senkrecht(gut ? [[330, 55, 178], [282, 55, 178], [314, 55, 178]] : [[330, 55, 178]]),
  ringOrt: (gut) => { const x = gut ? 200 : 350; return senkrecht([[x - 4, 85, 125], [x + 4, 85, 125]]); },
  rwdr: (gut) => senkrecht(gut ? [[310, 120, 200]] : []),
  ringRand: () => senkrecht([[535, 50, 160]]),
};

// ---------- Motive ----------
function feld(s: S, y0: number, m: MotivName, gut: boolean, o: { b?: string; u?: boolean; zeigen?: boolean; z?: Z }) {
  const id = s.getAttribute('data-mid')!;
  const g = el('g', { transform: `translate(0,${y0})`, 'data-mid': id }) as unknown as S;
  s.append(g);
  if (o.b) {
    g.append(el('rect', { x: 14, y: 14, width: 48, height: 44, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    txt(g, 38, 45, o.b, { ...M, 'font-size': 28, 'font-weight': 700 });
  }
  if (o.u) {
    const f = gut ? C.M : '#b3261e';
    txt(g, 38, 108, gut ? '✓' : '✗', { ...M, 'font-size': 38, 'font-weight': 700, fill: f });
    txt(g, 42, 136, gut ? 'gut' : 'schlecht', { ...M, 'font-size': 19, 'font-weight': 700, fill: f });
  }
  MOTIVE[m]({ s, g: g as unknown as SVGGElement }, gut, !!o.zeigen);
  KANTEN[m]?.(gut)(g);
  o.z?.(g);
}
type O = { b?: string; u?: boolean; zeigen?: boolean; z?: Z; h?: number };
/** Ein Motiv allein. b = Buchstabe, u = Haken oder Kreuz, zeigen = Markierung vom Motiv, z = eigener Zusatz. */
export const solo = (m: MotivName, gut: boolean, o: O = {}): Bild => () => {
  const s = blatt(o.h ?? PH, gut ? 'Bessere Gestaltung' : 'Ungünstige Gestaltung');
  feld(s, 0, m, gut, o);
  return s;
};
/** A und B untereinander wie in der Aufgabe. s/g = Zusatz bei der schlechten/guten Variante. */
export const beide = (m: MotivName, gutOben: boolean, o: { s?: Z; g?: Z; u?: boolean; zeigen?: boolean } = {}): Bild => () => {
  const s = blatt(2 * PH + 8, 'Varianten A und B');
  const f = (y: number, b: string, gut: boolean) => feld(s, y, m, gut, { b, u: o.u, zeigen: o.zeigen, z: gut ? o.g : o.s });
  f(0, 'A', gutOben);
  s.append(el('line', { x1: 10, y1: PH + 4, x2: 630, y2: PH + 4, stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '8 6' }));
  f(PH + 8, 'B', !gutOben);
  return s;
};
/** Kurzform für A/B-Aufgaben: Buchstaben der guten und schlechten Variante und fertige Bilder. */
export const ab = (m: MotivName, p: { g: boolean }) => {
  const G = p.g ? 'A' : 'B', Sch = p.g ? 'B' : 'A';
  return {
    G, S: Sch,
    frage: (s?: Z, g: Z | undefined = s) => beide(m, p.g, { s, g }),
    schlecht: (z?: Z, o: O = {}) => solo(m, false, { b: Sch, z, ...o }),
    gut: (z?: Z, o: O = {}) => solo(m, true, { b: G, z, ...o }),
    ende: beide(m, p.g, { u: true, zeigen: true }),
  };
};

// ---------- Diagramme ----------
export interface Balken { t: string; v: number; w: string; art?: Art }
/** Senkrechte Säulen mit Wert oben und Name unten. plaetze = Zahl der Plätze (spätere bleiben frei). */
export const saeulen = (titel: string, b: Balken[], o: { max: number; plaetze?: number; h?: number }): Bild => bild(o.h ?? 250, titel, (s) => {
  const n = o.plaetze ?? b.length, H = (o.h ?? 250) - 96, y0 = 46 + H, br = 580 / n;
  linie(s, 24, y0, 616, y0, 2);
  b.forEach((q, i) => {
    const x = 30 + i * br, w = Math.min(br - 22, 100), xm = x + br / 2, h = (q.v / o.max) * H;
    s.append(el('rect', { x: xm - w / 2, y: y0 - h, width: w, height: h, fill: FARBE[q.art ?? 'blau'], opacity: 0.8, rx: 2 }));
    txt(s, xm, y0 - h - 8, q.w, { ...M, 'font-size': 20, 'font-weight': 700, fill: FARBE[q.art ?? 'blau'] });
    q.t.split('|').forEach((z, k) => txt(s, xm, y0 + 22 + k * 21, z, { ...M, 'font-size': 18 }));
  });
});
export const achse = mittellinie;
