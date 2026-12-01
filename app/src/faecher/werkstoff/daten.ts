// Daten zur Wärmebehandlung unlegierter und legierter Stähle.
// Werte vereinfacht nach den Buchseiten vom 01.12.2026 (Originale im privaten Repo,
// unterlagen/bilder/2026-12-01-waermebehandlung/). Für Übungen, nicht für die Konstruktion.
import { pick } from '../../core/zahl';

/** Linie GS im Fe-C-Diagramm (Stützpunkte, C in %, Temperatur in °C). */
const GS: [number, number][] = [
  [0, 911], [0.1, 885], [0.2, 855], [0.3, 825], [0.4, 795], [0.5, 770], [0.6, 750], [0.7, 735], [0.8, 723],
];
/** Linie SE (Löslichkeit von Kohlenstoff im Austenit). */
const SE: [number, number][] = [[0.8, 723], [1.0, 780], [1.2, 825], [1.4, 865]];

const interp = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

/** Temperatur der Linie GSK beim Kohlenstoffgehalt c (unter 0,8 %: GS, ab 0,8 %: SK = 723 °C). */
export const gsk = (c: number) => (c < 0.8 ? Math.round(interp(GS, c)) : 723);
/** Temperatur der Linie GSE (obere Grenze des Austenits). */
export const gse = (c: number) => Math.round(c < 0.8 ? interp(GS, c) : interp(SE, c));
/** Härtetemperatur unlegierter Stähle: rund 40 °C über GSK. */
export const haertetemp = (c: number) => gsk(c) + 40;
export const PSK = 723;

/** Gefüge bei Raumtemperatur. */
export const gefuegeName = (c: number) => (c < 0.8 ? 'Ferrit + Perlit' : c === 0.8 ? 'Perlit' : 'Perlit + Zementit');

// ---- Glühverfahren ----
export type Gluehen = 'spannung' | 'rekrist' | 'weich' | 'normal' | 'diffusion';
export const GLUEHEN: Record<Gluehen, { name: string; bereich: string; zweck: string }> = {
  spannung: { name: 'Spannungsarmglühen', bereich: 'ca. 550–650 °C', zweck: 'Eigenspannungen nach Schweissen, Richten oder grobem Spanen abbauen, ohne das Gefüge zu ändern.' },
  rekrist: { name: 'Rekristallisationsglühen', bereich: 'ca. 550–650 °C', zweck: 'Ein kaltverformtes, verfestigtes Gefüge wieder verformbar machen (neue Körner bilden sich).' },
  weich: { name: 'Weichglühen', bereich: 'knapp um PSK, ca. 680–750 °C', zweck: 'Den Stahl weich und gut spanbar machen. Der Zementit formt sich kugelig ein.' },
  normal: { name: 'Normalglühen', bereich: 'ca. 30–50 °C über GSK', zweck: 'Grobkörniges oder ungleichmässiges Gefüge in ein feinkörniges, gleichmässiges Gefüge umwandeln.' },
  diffusion: { name: 'Diffusionsglühen', bereich: 'ca. 1050–1250 °C', zweck: 'Ungleich verteilte Legierungselemente (Seigerungen) durch lange Glühdauer ausgleichen.' },
};
export const GLUEH_ARTEN = Object.keys(GLUEHEN) as Gluehen[];

// ---- Vergütungsschaubild (vereinfacht linear zwischen 450 °C und 700 °C) ----
export type Stahl = 'C35E' | 'C45E' | '34Cr4' | '30CrNiMo8';
export const STAEHLE: Stahl[] = ['C35E', 'C45E', '34Cr4', '30CrNiMo8'];
interface Kurve { rm: [number, number]; re: [number, number]; a: [number, number]; max: number }
export const SCHAUBILD: Record<Stahl, Kurve> = {
  C35E: { rm: [760, 600], re: [470, 350], a: [15, 22], max: 1000 },
  C45E: { rm: [800, 640], re: [450, 300], a: [12, 21], max: 1000 },
  '34Cr4': { rm: [980, 660], re: [720, 470], a: [11, 18], max: 1200 },
  '30CrNiMo8': { rm: [1250, 930], re: [1150, 520], a: [9, 16], max: 1400 },
};
export type Groesse = 'rm' | 're' | 'a';
export const GROESSE: Record<Groesse, { name: string; zeichen: string; unit: string }> = {
  rm: { name: 'Zugfestigkeit', zeichen: 'R_m', unit: 'N/mm²' },
  re: { name: 'Streckgrenze', zeichen: 'R_e', unit: 'N/mm²' },
  a: { name: 'Bruchdehnung', zeichen: 'A', unit: '%' },
};
/** Wert aus dem Schaubild bei der Anlasstemperatur t (450…700 °C). */
export const wert = (s: Stahl, g: Groesse, t: number) => {
  const [a, b] = SCHAUBILD[s][g];
  const v = a + ((b - a) * (t - 450)) / 250;
  return g === 'a' ? Math.round(v * 2) / 2 : Math.round(v / 5) * 5;
};
/** Höchste Anlasstemperatur (Raster 25 °C), bei der die Grösse g noch mindestens min erreicht. */
export const hoechsteT = (s: Stahl, g: 'rm' | 're', min: number) => {
  let best = 0;
  for (let t = 450; t <= 700; t += 25) if (wert(s, g, t) >= min) best = t;
  return best;
};

// ---- Tabelle Kaltarbeitsstähle (Buch, Aufgabe 11) ----
export interface Kalt { name: string; nr: string; von: number; bis: number; mittel: string; hrc: [number, number, number, number] }
export const KALT: Kalt[] = [
  { name: 'C45U', nr: '1.1730', von: 800, bis: 820, mittel: 'Wasser', hrc: [58, 58, 54, 48] },
  { name: 'C70U', nr: '1.1520', von: 790, bis: 810, mittel: 'Wasser', hrc: [64, 63, 60, 53] },
  { name: 'C80U', nr: '1.1525', von: 780, bis: 820, mittel: 'Wasser', hrc: [64, 64, 60, 54] },
  { name: 'C90U', nr: '1.1535', von: 800, bis: 830, mittel: 'Wasser', hrc: [64, 64, 61, 54] },
  { name: 'C105U', nr: '1.1545', von: 770, bis: 800, mittel: 'Wasser', hrc: [65, 64, 62, 56] },
];
/** Spalten der Härte: nach dem Härten, Anlassen bei 100, 200, 300 °C. */
export const ANLASS = [0, 100, 200, 300];
export const kalt = (n: string) => KALT.find((k) => k.name === n)!;

/** Höchste Anlasstemperatur aus der Tabelle, die mindestens hrcMin ergibt (0 = nicht anlassen möglich). */
export const anlassFuer = (k: Kalt, hrcMin: number) => {
  let best = -1;
  for (let i = 1; i < 4; i++) if (k.hrc[i] >= hrcMin) best = ANLASS[i];
  return best;
};

/** Beim ersten Aufruf die Buchwerte, danach Zufallswerte. */
export function buch<P>(b: P, zufall: () => P): () => P {
  let erst = true;
  return () => {
    if (erst) {
      erst = false;
      return b;
    }
    return zufall();
  };
}

/** Auswahl mit wechselnder Stelle der richtigen Antwort. opts[0] und why[0] gehören zur richtigen Antwort. */
export function wahl(k: string, opts: string[], why: string[], pos: number) {
  const n = opts.length, s = pos % n;
  const o = opts.map((_, i) => opts[(i - s + n) % n]);
  const w = why.map((_, i) => why[(i - s + n) % n]);
  return { kind: 'choice' as const, k, opts: o, a: s, why: w.map((x, i) => (i === s ? undefined : x)) };
}
export const pos = () => pick([0, 1, 2, 3, 4]);
