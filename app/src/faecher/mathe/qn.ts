// Helfer für alle Mathe-Kapitel: Prüfungsstil wie im Qualifikationsnachweis (QN) der BBZ BL.
// QN: geg / ges / lös, jeder Schritt mit «| …» rechts, Resultat doppelt unterstrichen.
import type { ErklEigen } from '../../core/types';
import { fmt } from '../../core/zahl';
import { mische, wahl } from '../zeichnung/gps-grundsaetze/aufgaben';

export { mische, wahl };

type Bild = () => SVGSVGElement;

/** Bild-Erklärung aus [Text, Bild]-Paaren. */
export const E = (...s: [string, Bild | undefined][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });

/** Erste Zeile im Lösungsweg: «geg: … · ges: …». */
export const gg = (geg: string, ges: string) => `<b>geg:</b> ${geg} · <b>ges:</b> ${ges}`;

/** Ganze Zufallszahl a … b. */
export const ganz = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export const ggt = (a: number, b: number): number => (b === 0 ? Math.abs(a) : ggt(b, a % b));
export const kgv = (a: number, b: number) => Math.abs(a * b) / ggt(a, b);

/** Nachkommastellen für drei gültige Ziffern (0,1333 → 3, 53,39 → 1, 12 000 → 0). */
export const stellen = (v: number) => (v === 0 ? 0 : Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v)))));

/** Zahl mit drei gültigen Ziffern (Anzeige). */
export const z3 = (v: number) => fmt(v, stellen(v));

/** Vorzeichen schön: −5 statt -5. */
export const zahl = (v: number, d?: number) => fmt(v, d).replace('-', '−');

/** Bruch gekürzt als Text «6/11» oder ganze Zahl. */
export function bruchText(z: number, n: number): string {
  const g = ggt(z, n) || 1;
  let a = z / g, b = n / g;
  if (b < 0) { a = -a; b = -b; }
  return b === 1 ? zahl(a) : `${zahl(a)}/${b}`;
}

/** Nachkommastellen, mit denen ein Umrechnungs-Resultat genau dasteht (12 000 → 0, 2,355 → 3, 0,000025 → 6). */
export function exakt(v: number, max = 9): number {
  for (let d = 0; d <= max; d++) if (Math.abs(Math.round(v * 10 ** d) / 10 ** d - v) <= 1e-9 * Math.max(1, Math.abs(v))) return d;
  return max;
}

type Fe = { ask: number; v: number; msg: string };
/** Nur Fehlwerte, die klar neben der Lösung liegen (und nicht doppelt). richtig[i] = Lösung der Teilfrage i. */
export function nurKlar(fe: Fe[], richtig: number[], tol = 0.015): Fe[] {
  const out: Fe[] = [];
  for (const f of fe) {
    const r = richtig[f.ask];
    if (!Number.isFinite(f.v) || Math.abs(f.v - r) <= Math.abs(r) * tol) continue;
    if (out.some((o) => o.ask === f.ask && Math.abs(o.v - f.v) <= Math.abs(f.v) * tol)) continue;
    out.push(f);
  }
  return out;
}
