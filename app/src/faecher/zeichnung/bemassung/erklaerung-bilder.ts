// Bausteine für die Bild-Erklärungen Bemassung: Stelle gelb zeigen, falsch/richtig nebeneinander, Einzelheiten gross.
// Linien nach Normen-Auszug S. 57–59: Kanten breit, Mass- und Masshilfslinien schmal, Masszahl über der Masslinie.
import { C, blatt, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { massS, massW } from './bilder';

export type S = SVGSVGElement;
type A = Record<string, string | number>;
export const GELB = '#ffd84d', GRAD = Math.PI / 180;
export { massS, massW };

export const linie = (s: S, x1: number, y1: number, x2: number, y2: number, w = 1.1, o: A = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
export const kante = (s: S, d: string, fill = '#eef2f7') => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
export const kreis = (s: S, cx: number, cy: number, r: number, fill = '#fff') => {
  s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': 2.6 }));
  mittellinie(s, cx - r - 12, cy, cx + r + 12, cy); mittellinie(s, cx, cy - r - 12, cx, cy + r + 12);
};
export const achse = mittellinie;
export const zahl = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': 20, fill: C.L, ...o });
export const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 18, fill: C.GRAU, ...o });
export const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number) => linie(s, x1, y1, x2, y2, 1.1, { 'marker-end': ref(s, 'D') });
/** Schmales Mass: Pfeile von aussen, Zahl rechts über der verlängerten Masslinie. */
export const massAussen = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => {
  linie(s, x1, ya, x1, y - 6); linie(s, x2, ya, x2, y - 6); linie(s, x1, y, x2, y);
  pfeil(s, x1 - 28, y, x1, y); pfeil(s, x2 + 60, y, x2, y); zahl(s, x2 + 38, y - 6, t);
};
/** Kreisbogen (Winkel in Grad, 0 = rechts, gegen den Uhrzeigersinn). */
export const bogen = (s: S, cx: number, cy: number, r: number, a: number, b: number, o: A = {}) => {
  const P = (w: number) => `${(cx + r * Math.cos(w * GRAD)).toFixed(1)},${(cy - r * Math.sin(w * GRAD)).toFixed(1)}`;
  s.append(el('path', { d: `M${P(a)} A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${P(b)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.1, ...o }));
};
export const gelbForm = { stroke: '#e0b400', fill: 'none', opacity: 0.75, 'stroke-width': 7, 'stroke-linecap': 'round' };

/** Linien im Bild gelb nachziehen. */
export const strich = (b: Bild, ...l: [number, number, number, number][]): Bild =>
  dazu(b, (s) => l.forEach(([x1, y1, x2, y2]) => s.append(el('line', { x1, y1, x2, y2, ...gelbForm }))));
export const ring = (b: Bild, x: number, y: number, rx = 24, ry = rx): Bild =>
  dazu(b, (s) => s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })));
/** Rechtecke (Tabellenzellen, Felder) gelb tönen. */
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, fill: '#ffe98a', style: 'mix-blend-mode:multiply', stroke: '#e0b400', 'stroke-width': 2.5 }))));
/** Nummern im Kreis gelb füllen. */
export const nr = (b: Bild, ...n: (number | string)[]): Bild => dazu(b, (s) => {
  for (const x of n) {
    const t = Array.from(s.querySelectorAll('text')).find((e) => e.textContent === String(x) && e.previousElementSibling?.tagName.toLowerCase() === 'circle');
    if (!t) throw new Error(`nr: Nummer ${x} fehlt im Bild`);
    t.previousElementSibling!.setAttribute('fill', GELB);
  }
});
export const bild = (h: number, titel: string, z: (s: S) => void): Bild => () => { const s = blatt(h, titel); z(s); return s; };

const marke = (s: S, x: number, y: number, gut: boolean) => s.append(el('path', {
  d: gut ? `M${x - 9},${y} L${x - 3},${y + 7} L${x + 10},${y - 8}` : `M${x - 8},${y - 8} L${x + 8},${y + 8} M${x + 8},${y - 8} L${x - 8},${y + 8}`,
  fill: 'none', stroke: gut ? C.M : '#d32f2f', 'stroke-width': 4, 'stroke-linecap': 'round',
}));
export type Teil = { t: string; gut?: boolean; z: (s: S) => void };
/** Zwei Felder nebeneinander (je 304 × h, eigene Koordinaten ab 0), mit Titel oben und Haken oder Kreuz. */
export const paar = (a: Teil, b: Teil, h = 170): Bild => () => {
  const s = blatt(h + 44, `${a.t} / ${b.t}`), id = s.getAttribute('data-mid')!;
  [a, b].forEach((q, i) => {
    const g = el('g', { transform: `translate(${8 + i * 320},38)`, 'data-mid': id }) as unknown as S;
    s.append(el('rect', { x: 8 + i * 320, y: 4, width: 304, height: h + 34, rx: 8, fill: '#fafbfc', stroke: '#d6d9dd' }), g);
    txt(s, (q.gut === undefined ? 20 : 48) + i * 320, 30, q.t, { 'font-size': 19, 'font-weight': 600 });
    if (q.gut !== undefined) marke(s, 30 + i * 320, 24, q.gut);
    q.z(g);
  });
  return s;
};
/** Schraffur 45° (hell) als Füllung. */
export const schraffur = (s: S, winkel = 45): string => {
  const id = `${s.getAttribute('data-mid')}w${winkel < 0 ? 'm' : ''}${Math.abs(winkel)}`;
  if (!s.querySelector(`#${id}`)) {
    const p = el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: `rotate(${winkel})` },
      el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 1 }));
    s.append(el('defs', {}, p));
  }
  return `url(#${id})`;
};
/** Ecke mit Fase gross: Breite waagrecht, Winkel w zur Waagrechten. */
export const faseGross = (w: number, breite: string, winkel = `${w}°`): Bild => bild(230, 'Fase vergrössert', (s) => {
  const W = w === 45 ? 100 : 140, x0 = 440 - W, H = W * Math.tan(w * GRAD), r = w === 45 ? 56 : 66;
  kante(s, `M120,70 L${x0},70 L440,${70 + H} L440,220 L120,220 Z`);
  linie(s, x0, 70, x0 + r + 12, 70);
  bogen(s, x0, 70, r, 0, -w);
  massW(s, x0, 440, 34, breite, 70, 70 + H);
  zahl(s, x0 + r + 8, w === 45 ? 100 : 93, winkel, { 'text-anchor': 'start', 'font-size': 18 });
});
/** Toleranzfeld an der Nulllinie: h (hängt unten) oder H (steht oben), Abmass v in µm. */
export const tolFeld = (n: string, N: string, v: number, unten: boolean, text?: string): Bild => bild(230, `Toleranzfeld ${n}`, (s) => {
  const y = unten ? 80 : 170, y2 = unten ? 180 : 70;
  s.append(el('rect', { x: 200, y: Math.min(y, y2), width: 90, height: 100, fill: unten ? '#cfe4f7' : '#ddd3f3', stroke: C.INK, 'stroke-width': 1.4 }));
  linie(s, 60, y, 560, y, 2.4);
  wort(s, 60, y - 8, 'Nulllinie'); zahl(s, 60, y + 24, `N = ${N}`, { 'text-anchor': 'start' });
  txt(s, 245, 132, n, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700 });
  linie(s, 290, y2, 560, y2);
  zahl(s, 310, y + (unten ? -8 : 24), `${unten ? 'es' : 'EI'} = 0`, { 'text-anchor': 'start' });
  zahl(s, 310, y2 + (unten ? 24 : -8), text ?? `${unten ? 'ei = −' : 'ES = +'}${v} µm`, { 'text-anchor': 'start' });
});
