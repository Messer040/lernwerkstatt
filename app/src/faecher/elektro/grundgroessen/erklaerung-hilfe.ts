// Kleine Helfer für die Bild-Erklärungen «Grundgrössen»: Farben im Text, Rechenzeilen und Zusatzbilder.
// Anleitung: docs/BILD_ERKLAERUNG.md. Farben: Strom grün, Spannung und Masse blau, Spannungsabfall magenta.
import type { ErklEigen, ErklTexte } from '../../../core/types';
import { E, dazu, mitZeilen, type Bild } from '../../../core/schritte';
import { C, blatt, el, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { f as te, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';

export type Zeile = [string, Bild];
const mitte = { 'text-anchor': 'middle' };
const fett = { 'font-weight': 600 };

/** Zahl und Einheit bleiben auf einer Zeile, Formelzeichen bekommen die Farbe aus dem Bild. */
export const farbe = (t: string) => t
  .replace(/(\d) (?=(1\/K|°C|kΩ|MΩ|mΩ|Ω|µA|mA|kA|fA|Ah|As|A|µV|kW|mV|kV|V|W|K|S|h|mm²|mm|km|cm|m|%)(?![A-Za-zäöü²]))/g, '$1\u00a0')
  .replace(/(?<![A-Za-zÄÖÜäöüΩ_])U_[av](?![A-Za-zÄÖÜäöü_])/g, (g) => te(g))
  .replace(/(?<![A-Za-zÄÖÜäöüΩ_>])U(_[A-Za-z0-9]+)?(?![A-Za-zÄÖÜäöü_])/g, (g) => l(g))
  .replace(/(?<![A-Za-zÄÖÜäöü_])I(_[A-Za-z0-9]+)?(?![A-Za-zÄÖÜäöü_])/g, (g) => m(g))
  .replace(/(?<![A-Za-zÄÖÜäöü_<\/])[ld](_[A-Za-z0-9]+)?(?![A-Za-z0-9ÄÖÜäöü_)>])/g, (g) => l(g))
  .replace(/\d[\d',]*\u00a0[mµ]?A(?![A-Za-zäöü/])/g, (g) => m(g));

export const EF = (s: Zeile[], o: Partial<ErklTexte> = {}): ErklEigen => E(s.map(([c, b]) => [farbe(c), b]), o);

/** Rechnung unter dem Bild, letzte Zeile = Resultat. */
export const rz = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
/** Rechenzeilen ohne Resultat. */
export const nz = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z);

/** Zeile i der Werkstofftabelle (bilder.ts tabelle) umrahmen. */
export const zeileT = (b: Bild, ...i: number[]): Bild => dazu(b, (s) => i.forEach((k) => s.append(el('rect', { x: 70, y: 52 + k * 36, width: 500, height: 36, fill: 'none', stroke: C.V, 'stroke-width': 3.4 }))));
/** Zeile i der Messtabelle (bilder.ts versuchsTabelle) umrahmen. */
export const zeileV = (b: Bild, ...i: number[]): Bild => dazu(b, (s) => i.forEach((k) => s.append(el('rect', { x: 20, y: 56 + k * 42, width: 600, height: 42, fill: 'none', stroke: C.V, 'stroke-width': 3.4 }))));

/** Normquerschnitte als Kreise nebeneinander. min = Mindestquerschnitt, wahl = gewählter Normwert (grün). */
export function normReihe(nq: number[], min: number, wahl?: number): Bild {
  return () => {
    const s = blatt(215, 'Normquerschnitte');
    txt(s, 320, 30, `gebraucht: mindestens ${fmt(min, 2)} mm²`, { ...mitte, ...fett, 'font-size': 20 });
    nq.forEach((q, i) => {
      const x = 65 + i * 102, r = 9 * Math.sqrt(q), klein = q < min, an = q === wahl;
      s.append(el('circle', { cx: x, cy: 95, r, fill: klein ? '#e4e7ec' : '#e0915a', stroke: klein ? '#9aa3ad' : '#9a5426', 'stroke-width': 1.6 }));
      if (an) s.append(el('rect', { x: x - 46, y: 48, width: 92, height: 148, rx: 8, fill: 'none', stroke: C.M, 'stroke-width': 3.4 }));
      txt(s, x, 160, fmt(q), { ...mitte, ...fett, 'font-size': 21, fill: klein ? C.GRAU : C.INK });
      txt(s, x, 184, klein ? 'zu dünn' : an ? 'passt' : 'zu dick', { ...mitte, 'font-size': 17, fill: an ? C.M : C.GRAU });
    });
    return s;
  };
}

export const VORSATZ: [string, number][] = [['M', 6], ['k', 3], ['1', 0], ['m', -3], ['µ', -6], ['n', -9], ['p', -12], ['f', -15]];
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const hoch = (n: number) => `10${n < 0 ? '⁻' : ''}${String(Math.abs(n)).split('').map((z) => HOCH[+z]).join('')}`;
/** Treppe der Vorsätze von Mega bis Femto. von/bis = Weg auf der Treppe (Index in VORSATZ). */
export function treppe(von?: number, bis?: number): Bild {
  return () => {
    const s = blatt(300, 'Treppe der Vorsätze');
    VORSATZ.forEach(([v, n], i) => {
      const x = 28 + i * 74, y = 50 + i * 22, a = von !== undefined && bis !== undefined, an = a && i >= Math.min(von, bis) && i <= Math.max(von, bis);
      s.append(el('rect', { x, y, width: 70, height: 58, rx: 6, fill: an ? '#fdeadf' : '#f2f4f7', stroke: an ? C.V : '#9aa3ad', 'stroke-width': an ? 2.6 : 1.2 }));
      txt(s, x + 35, y + 25, v, { ...mitte, ...fett, 'font-size': 22 });
      txt(s, x + 35, y + 48, n === 0 ? '1' : hoch(n), { ...mitte, 'font-size': 18, fill: C.L });
    });
    line(s, 330, 56, 540, 118, { stroke: C.L, 'stroke-width': 2.4, 'marker-end': ref(s, 'L') });
    txt(s, 450, 66, 'pro Stufe · 1000', { 'font-size': 18, fill: C.L, ...fett });
    txt(s, 40, 262, 'nach oben: pro Stufe : 1000', { 'font-size': 18, fill: C.GRAU });
    return s;
  };
}

/** Kohlebürste als Quader, Strom der Länge nach. */
export function buerste(o: { l: string; b: string; h: string; A?: string }): Bild {
  return () => {
    const s = blatt(270, 'Kohlebürste');
    const X = 180, Y = 110, L = 270, H = 70, d = 40;
    const st = { stroke: C.INK, 'stroke-width': 2 };
    s.append(el('path', { d: `M${X},${Y}l${d},${-d}h${L}l${-d},${d}z`, fill: '#8d949c', ...st }));
    s.append(el('path', { d: `M${X + L},${Y}l${d},${-d}v${H}l${-d},${d}z`, fill: o.A ? '#f7c9a8' : '#5f666e', ...st }));
    s.append(el('rect', { x: X, y: Y, width: L, height: H, fill: '#747b83', ...st }));
    txt(s, X + L / 2, Y + 42, 'Kohle', { ...mitte, ...fett, 'font-size': 20, fill: '#ffffff' });
    line(s, 20, Y + 35, X - 72, Y + 35, { stroke: C.M, 'stroke-width': 3.4, 'marker-end': ref(s, 'M') });
    txt(s, 24, Y + 22, 'I', { fill: C.M, ...fett, 'font-size': 21 });
    massH(s, X, X + L, Y + H + 44, o.l, Y + H);
    massV(s, Y, Y + H, X - 32, o.h, X);
    line(s, X + L + 14, Y + H + 2, X + L + d + 14, Y + H - d + 2, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, X + L + d + 6, Y + H + 10, o.b, { fill: C.L, 'font-size': 18, ...fett });
    if (o.A) txt(s, X + L + d + 14, Y - 6, o.A, { fill: C.V, 'font-size': 18, ...fett });
    return s;
  };
}

/** Akku mit Bezugspfeil (grau) und wirklicher Stromrichtung (grün). hinein = Strom fliesst in den Akku. */
export function bezug(o: { pfeilHinein: boolean; stromHinein?: boolean; wert?: string }): Bild {
  return () => {
    const s = blatt(215, 'Akku mit Bezugspfeil');
    s.append(el('rect', { x: 400, y: 60, width: 160, height: 110, rx: 10, fill: '#cfe3d4', stroke: '#2e6b40', 'stroke-width': 1.8 }));
    txt(s, 480, 122, 'Akku', { ...mitte, ...fett, 'font-size': 22 });
    line(s, 70, 115, 400, 115, { 'stroke-width': 2 });
    const pf = (y: number, rein: boolean, a: Record<string, string | number>) => line(s, rein ? 130 : 360, y, rein ? 360 : 130, y, { 'stroke-width': 3.6, ...a });
    pf(85, o.pfeilHinein, { stroke: C.GRAU, 'marker-end': ref(s, 'D') });
    txt(s, 245, 70, 'Bezugspfeil', { ...mitte, ...fett, 'font-size': 19, fill: C.GRAU });
    if (o.stromHinein !== undefined) {
      pf(145, o.stromHinein, { stroke: C.M, 'marker-end': ref(s, 'M') });
      txt(s, 245, 178, o.wert ?? 'Strom', { ...mitte, ...fett, 'font-size': 20, fill: C.M });
    }
    return s;
  };
}

/** Kleine Schriften (Masse, Nebentexte) auf 17 anheben, damit sie auch mit Rechenzeilen am Handy gut lesbar sind. */
export const gross = (b: Bild): Bild => dazu(b, (s) => s.querySelectorAll('text').forEach((t) => { if (+(t.getAttribute('font-size') ?? 17) < 17) t.setAttribute('font-size', '17'); }));
