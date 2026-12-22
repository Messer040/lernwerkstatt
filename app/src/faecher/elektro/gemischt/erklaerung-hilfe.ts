// Kleine Helfer für die Bild-Erklärungen «Gemischte Schaltungen»: Schaltplan als Bild, Farben im Text,
// Zusammenfassen Stufe für Stufe mit eigener Begründung je Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { ErklEigen, ErklTexte } from '../../../core/types';
import { E, mitZeilen, type Bild } from '../../../core/schritte';
import { el } from '../../../core/draw/svg';
import { eq, l as sp, m as st, r as ev } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { schaltung, type Opt } from './bilder';
import { schrittFormel, schrittText, vereinfache, type El } from './netz';

export type Zeile = [string, Bild];
export const om = (x: number, d?: number) => `${fmt(x, d)} Ω`;
export const ma = (x: number) => `${fmt(x * 1000)} mA`;
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
export const A = (x: number, d = 3) => `${fmt(x, d)} A`;

/** Farben im Text wie im Bild: Spannung blau, Strom grün, Ersatzwiderstand violett. */
export const farbe = (t: string) => t
  .replace(/(\d) (?=(Ω|m?A|V)(?![A-Za-zäöü]))/g, '$1\u00a0')
  .replace(/(?<![A-Za-zÄÖÜäöüΩ_])U(_[A-Za-z0-9]+)?(?![A-Za-zÄÖÜäöü_])/g, (g) => sp(g))
  .replace(/(?<![A-Za-zÄÖÜäöü_])I(_[A-Za-z0-9]+)?(?![A-Za-zÄÖÜäöü_])/g, (g) => st(g))
  .replace(/(?<![A-Za-zÄÖÜäöü_])R(_(\d\d+|2L|2x|ab|ges))?(?![A-Za-z0-9ÄÖÜäöü_])/g, (g) => ev(g))
  .replace(/\d[\d',]*\u00a0V(?![A-Za-zäöü])/g, (g) => sp(g))
  .replace(/\d[\d',]*\u00a0m?A(?![A-Za-zäöü])/g, (g) => st(g));

export const EF = (s: Zeile[], o: Partial<ErklTexte> = {}): ErklEigen => E(s.map(([c, b]) => [farbe(c), b]), o);

/** Schaltplan als Bild. */
export const plan = (n: El, o: Opt = {}): Bild => () => schaltung(n, o);
/** Schmale Pläne etwas nach rechts rücken, damit die mittigen Rechenzeilen links nicht über das Blatt ragen. */
const rueck = (b: Bild): Bild => () => {
  const s = b();
  const teile = Array.from(s.children).filter((e) => e.tagName !== 'defs' && e.getAttribute('width') !== '640');
  s.append(el('g', { transform: 'translate(40 0)' }, ...teile));
  return s;
};
const lang = (t: string) => t.replace(/[_{}]/g, '').length;
/** Bild mit Rechenzeilen, die letzte ist das Resultat. Lange letzte Zeile: Resultat auf eine eigene Zeile. */
export function rz(b: Bild, ...z: string[]): Bild {
  const letzte = z[z.length - 1], i = letzte.lastIndexOf(' = ');
  if (z.length > 2 || lang(letzte) <= 27 || i < 1) return mitZeilen(rueck(b), z, { resultat: true });
  const wort = (x: string) => /^([A-Za-z]+(_\w+)?) = /.exec(x + ' = ')?.[1];
  const name = wort(letzte) ?? wort(z[0].replace(/^1 : /, '')) ?? '';
  return mitZeilen(rueck(b), [...z.slice(0, -1), letzte.slice(0, i), `${name}${letzte.slice(i)}`.trim()], { resultat: true });
}
/** Zwischenschritt: Zeile ohne Resultat-Kästchen. */
export const nz = (b: Bild, ...z: string[]): Bild => mitZeilen(rueck(b), z);

/** Zusammenfassen von innen nach aussen: pro Stufe zuerst das Warum (eigener Text), dann die Rechnung mit neuem Plan. */
export function zus(netz: El, warum: string[], o: Opt = {}, vor: string[] = []): Zeile[] {
  const s = vereinfache(netz);
  if (s.length !== warum.length) throw new Error(`zus: ${s.length} Stufen, aber ${warum.length} Begründungen`);
  return s.flatMap((x, i): Zeile[] => [
    [warum[i], plan(x.vorher, o)],
    [`${vor[i] ?? ''}${eq(schrittText(x))}`, rz(plan(x.nachher, o), schrittFormel(x), schrittText(x).slice(schrittFormel(x).length + 1))],
  ]);
}

/** Summe zweier gerundeter Werte so anschreiben, dass sie auch mit dem Taschenrechner aufgeht. */
export function summe(a: number, b: number, einheit: string, minus = false): string {
  const z = minus ? a - b : a + b, op = minus ? '−' : '+';
  const rd = (x: number, n: number) => Math.round(x * 10 ** n) / 10 ** n;
  for (const n of [1, 2, 3, 0]) {
    const s = minus ? rd(a, n) - rd(b, n) : rd(a, n) + rd(b, n);
    if (Math.abs(s - rd(z, n)) < 1e-6) return `${fmt(a, n)} ${einheit} ${op} ${fmt(b, n)} ${einheit} = ${fmt(z, n)} ${einheit}`;
  }
  return `${fmt(a, 2)} ${einheit} ${op} ${fmt(b, 2)} ${einheit} ≈ ${fmt(z, 1)} ${einheit}`;
}
