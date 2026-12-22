// Kleine Helfer für die Bild-Erklärungen in Drehmoment, An der Wand und Umfangskraft. Anleitung: docs/BILD_ERKLAERUNG.md
import type { Task } from '../../../core/types';
import { C, el, line, ref, txt } from '../../../core/draw/svg';
import { ohneHtml } from '../../../core/formel';
import { mitZeilen, type Bild } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
type A = Record<string, string | number>;
export type Paar = [string, Bild?];
export const HOF: A = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };

/** Aufgabenbild und Lösungsbild einer Aufgabe holen (auch wenn die Bildfunktion nicht exportiert ist). */
export const bildVon = (ts: Task[], id: string) => {
  const t = ts.find((x) => x.id === id)!;
  return { auf: (p: unknown): Bild => () => t.draw!(p), loes: (p: unknown): Bild => () => t.loesungsbild!(p) };
};

/** Rechenzeile fürs Bild: bricht vor « = » um, höchstens 38 Zeichen pro Zeile. */
export function zeilen(html: string, max = 38): string[] {
  const t = ohneHtml(html);
  const lang = (x: string) => x.replace(/[_{}]/g, '').length;
  if (lang(t) <= max) return [t];
  const out: string[] = [];
  t.split(/(?= = )/).forEach((s) => {
    const i = out.length - 1;
    if (i >= 0 && lang(out[i] + s) <= (lang(out[i]) < 10 ? 44 : max)) out[i] += s;
    else out.push(s.trim());
  });
  return out;
}
/** Schritt mit Rechnung: gleiche Zeile im Text und unter dem Bild. */
export const rechne = (b: Bild, vor: string, html: string, nach = ''): Paar => [`${vor} ${eq(html)}${nach && `. ${nach}`}`, mitZeilen(b, zeilen(html))];
/** Schritt mit Resultat (gelb hinterlegt). */
export const ergibt = (b: Bild, vor: string, html: string, nach = '', max = 38): Paar => [`${vor} ${eq(html)}${nach && `. ${nach}`}`, mitZeilen(b, zeilen(html, max), { resultat: true })];
/** Kontrolle: zwei gerechnete Werte vergleichen, mit = oder ≈ (gerundet). */
export const gl = (a: number, b: number) => (fmt(a) === fmt(b) ? '=' : '≈');

/** Drehpfeil (grün) um (cx,cy) von Winkel a1 nach a2 (Grad, 0 = rechts, 90 = unten). Spitze bei a2. */
export function bogen(s: S, cx: number, cy: number, r: number, a1: number, a2: number, lab?: string, lx = 0, ly = 0, o: A = {}) {
  const p = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  s.append(el('path', { d: `M${p(a1)} A${r},${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${a2 > a1 ? 1 : 0} ${p(a2)}`, fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }));
  if (lab) txt(s, lx, ly, lab, { fill: C.M, 'font-weight': 700, 'font-size': 17, ...HOF, ...o });
}
/** Hebelarm als dicke blaue Linie. */
export const arm = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.L, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.85 });
/** Gelber Ring: «hierhin schauen». */
export const ring = (s: S, cx: number, cy: number, r = 16) => s.append(el('circle', { cx, cy, r, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
/** Beschriftung im Bild verschieben oder anders setzen (z. B. wenn das Resultat länger ist als «?»). */
export const setz = (b: Bild, was: string, o: A): Bild => () => {
  const s = b(), kern = (t: string) => t.replace(/[_{}\s\u200b]/g, '');
  const t = Array.from(s.querySelectorAll('text')).find((e) => kern(e.textContent ?? '') === kern(was));
  if (!t) throw new Error(`setz: «${was}» steht nicht im Bild.`);
  for (const k in o) t.setAttribute(k, String(o[k]));
  return s;
};
