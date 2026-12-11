// Daten zur Wärmebehandlung unlegierter und legierter Stähle.
// Abgleich P39 (11.12.2026) mit FK S. 374–383, TB S. 166–170 und NA S. 324–327.
// Linien G–S, S–E und Härtetemperatur kommen aus dem Fe-C-Diagramm (fe-c/diagramm.ts, TB S. 166).
import { pick } from '../../core/zahl';
import { gse, gsk, haertetemp, interp, T_PSK } from './fe-c/diagramm';

export { gse, gsk, haertetemp };
/** Linie P–S–K in °C */
export const PSK = T_PSK;

// ---- Glühverfahren (FK S. 374, TB S. 166–167) ----
export type Gluehen = 'spannung' | 'rekrist' | 'weich' | 'normal' | 'diffusion';
export const GLUEHEN: Record<Gluehen, { name: string; bereich: string; dauer: string; zweck: string }> = {
  spannung: { name: 'Spannungsarmglühen', bereich: '550 … 650 °C', dauer: '1 bis 2 Stunden', zweck: 'Eigenspannungen nach Giessen, Walzen, Schmieden oder Schweissen abbauen, ohne das Gefüge umzuwandeln.' },
  rekrist: { name: 'Rekristallisationsglühen', bereich: '550 … 650 °C', dauer: 'mehrere Stunden', zweck: 'Ein durch Kaltverformung verzerrtes Gefüge wieder unverzerrt machen. Es bilden sich neue Körner.' },
  weich: { name: 'Weichglühen', bereich: '680 … 750 °C (um P–S–K)', dauer: 'mehrere Stunden', zweck: 'Den Stahl weich, gut umformbar und spanbar machen. Der Streifenzementit formt sich körnig (kugelig) ein.' },
  normal: { name: 'Normalglühen', bereich: 'knapp über G–S–K', dauer: 'kurz', zweck: 'Ein ungleichmässiges oder grobkörniges Gefüge in ein feinkörniges, gleichmässiges Gefüge umwandeln.' },
  diffusion: { name: 'Diffusionsglühen', bereich: '1050 … 1250 °C', dauer: 'sehr lange', zweck: 'Konzentrationsunterschiede im Gussstück (Seigerungen) ausgleichen.' },
};
export const GLUEH_ARTEN = Object.keys(GLUEHEN) as Gluehen[];
/** Anlasstemperaturen: Buchwerte nach FK S. 376/379 und TB S. 167 (die Bücher geben verschiedene Bereiche an). */
export const ANLASS_HAERTEN = { fk: '200 … 350 °C', tb: '100 … 300 °C' };
export const ANLASS_VERGUETEN = { fk: '500 … 700 °C', tb: '400 … 650 °C' };

// ---- Vergütungsschaubild (Kurven abgelesen: C45E FK S. 379 Bild 3, die anderen FK S. 380 Bild 1) ----
export type Stahl = 'C35E' | 'C45E' | '34Cr4' | '30CrNiMo8';
export const STAEHLE: Stahl[] = ['C35E', 'C45E', '34Cr4', '30CrNiMo8'];
type Pts = [number, number][];
interface Kurve { rm: Pts; re: Pts; a: Pts; von: number; bis: number; max: number }
export const SCHAUBILD: Record<Stahl, Kurve> = {
  // Buch: bei 550 °C R_m = 730, R_e = 390 N/mm², A = 16 % (FK S. 379); R_m = 700 N/mm² bei 630 °C (FK S. 383)
  C45E: {
    rm: [[500, 755], [550, 730], [600, 713], [630, 700], [650, 688], [700, 638]],
    re: [[500, 410], [550, 390], [600, 372], [650, 343], [700, 300]],
    a: [[500, 13.5], [550, 16], [600, 18], [650, 19.7], [700, 21]],
    von: 500, bis: 700, max: 800,
  },
  C35E: {
    rm: [[475, 730], [550, 669], [600, 631], [650, 601], [675, 592]],
    re: [[475, 445], [525, 403], [575, 376], [625, 352], [675, 337]],
    a: [[475, 12], [575, 17.3], [625, 19.9], [675, 21]],
    von: 475, bis: 675, max: 1000,
  },
  // Buch: R_e ≈ 620 N/mm² bei 550 °C (FK S. 383, Aufgabe 4)
  '34Cr4': {
    rm: [[475, 975], [550, 853], [600, 770], [650, 678], [675, 632]],
    re: [[475, 693], [550, 620], [600, 568], [650, 492], [675, 456]],
    a: [[475, 11.3], [575, 15], [625, 16.6], [675, 18.1]],
    von: 475, bis: 675, max: 1200,
  },
  '30CrNiMo8': {
    rm: [[550, 1180], [575, 1120], [600, 1055], [650, 924], [675, 856]],
    re: [[550, 983], [575, 878], [600, 778], [650, 565], [675, 465]],
    a: [[550, 11.7], [600, 13], [650, 14.6], [675, 15.3]],
    von: 550, bis: 675, max: 1400,
  },
};
export type Groesse = 'rm' | 're' | 'a';
export const GROESSE: Record<Groesse, { name: string; zeichen: string; unit: string }> = {
  rm: { name: 'Zugfestigkeit', zeichen: 'R_m', unit: 'N/mm²' },
  re: { name: 'Streckgrenze', zeichen: 'R_e', unit: 'N/mm²' },
  a: { name: 'Bruchdehnung', zeichen: 'A', unit: '%' },
};
/** Genauer Kurvenwert (nicht gerundet) bei der Anlasstemperatur t. */
export const kurve = (s: Stahl, g: Groesse, t: number) => interp(SCHAUBILD[s][g], t);
/** Abgelesener Wert aus dem Schaubild: R_m, R_e auf 5 N/mm², A auf 0,5 % gerundet. */
export const wert = (s: Stahl, g: Groesse, t: number) => {
  const v = kurve(s, g, t);
  return g === 'a' ? Math.round(v * 2) / 2 : Math.round(v / 5) * 5;
};
/** Anlasstemperaturen im Raster 25 °C, für die das Schaubild Kurven hat. */
export const anlassRaster = (s: Stahl) => {
  const out: number[] = [];
  for (let t = Math.ceil(SCHAUBILD[s].von / 25) * 25; t <= SCHAUBILD[s].bis; t += 25) out.push(t);
  return out;
};
/** Höchste Anlasstemperatur (Raster 5 °C), bei der die Grösse g noch mindestens min erreicht. */
export const hoechsteT = (s: Stahl, g: 'rm' | 're', min: number) => {
  let best = 0;
  for (let t = SCHAUBILD[s].von; t <= SCHAUBILD[s].bis; t += 5) if (kurve(s, g, t) >= min - 0.5) best = t;
  return best;
};

// ---- Tabelle unlegierte Kaltarbeitsstähle (TB S. 168, DIN EN ISO 4957) ----
export interface Kalt { name: string; nr: string; weich: string; von: number; bis: number; mittel: string; tiefe: number; durch: number; hrc: [number, number, number, number] }
export const KALT: Kalt[] = [
  { name: 'C45U', nr: '1.1730', weich: '680…710', von: 800, bis: 820, mittel: 'Wasser', tiefe: 3.5, durch: 15, hrc: [58, 58, 54, 48] },
  { name: 'C70U', nr: '1.1520', weich: '680…710', von: 790, bis: 810, mittel: 'Wasser', tiefe: 3.0, durch: 10, hrc: [64, 63, 60, 53] },
  { name: 'C80U', nr: '1.1525', weich: '680…710', von: 780, bis: 800, mittel: 'Wasser', tiefe: 3.0, durch: 10, hrc: [64, 64, 60, 54] },
  { name: 'C90U', nr: '1.1535', weich: '680…710', von: 770, bis: 790, mittel: 'Wasser', tiefe: 3.0, durch: 10, hrc: [64, 64, 61, 54] },
  { name: 'C105U', nr: '1.1545', weich: '680…710', von: 770, bis: 790, mittel: 'Wasser', tiefe: 3.0, durch: 10, hrc: [65, 64, 62, 56] },
];
/** Spalten der Härte: nach dem Härten, Anlassen bei 100, 200, 300 °C. */
export const ANLASS = [0, 100, 200, 300];
export const kalt = (n: string) => KALT.find((k) => k.name === n)!;
/** C-Gehalt aus dem Kurznamen (C80U → 0,80 %, C45E → 0,45 %) */
export const cAusName = (n: string) => Number(/^C(\d+)/.exec(n)![1]) / 100;

/** Höchste Anlasstemperatur aus der Tabelle, die mindestens hrcMin ergibt (−1 = keine). */
export const anlassFuer = (k: Kalt, hrcMin: number) => {
  let best = -1;
  for (let i = 1; i < 4; i++) if (k.hrc[i] >= hrcMin) best = ANLASS[i];
  return best;
};

// ---- Tabelle Vergütungsstähle (TB S. 169, DIN EN ISO 683-1 und 683-2) ----
/** Härten: unterer Wert gilt fürs Abschrecken in Wasser, oberer für Öl (TB S. 169, Fussnote 4). */
export interface Verg { name: string; nr: string; normal?: [number, number]; von: number; bis: number; mittel: string; anlassen: [number, number] }
export const VERG: Verg[] = [
  { name: 'C35E', nr: '1.1181', normal: [860, 900], von: 840, bis: 880, mittel: 'Wasser oder Öl', anlassen: [550, 660] },
  { name: 'C45E', nr: '1.1191', normal: [840, 880], von: 820, bis: 860, mittel: 'Wasser oder Öl', anlassen: [550, 660] },
  { name: 'C60E', nr: '1.1221', normal: [820, 860], von: 800, bis: 840, mittel: 'Öl oder Wasser', anlassen: [550, 660] },
  { name: '34Cr4', nr: '1.7033', von: 830, bis: 870, mittel: 'Wasser oder Öl', anlassen: [540, 680] },
  { name: '42CrMo4', nr: '1.7225', von: 820, bis: 860, mittel: 'Öl oder Wasser', anlassen: [540, 680] },
  { name: '50CrMo4', nr: '1.7228', von: 820, bis: 860, mittel: 'Öl', anlassen: [540, 680] },
  { name: '30CrNiMo8', nr: '1.6580', von: 830, bis: 860, mittel: 'Öl', anlassen: [540, 680] },
];
export const verg = (n: string) => VERG.find((k) => k.name === n)!;

// ---- Randzone (FK S. 381–382, TB S. 167 und 170) ----
export const RAND = {
  aufkohlen: [880, 980] as [number, number], // °C, mehrere Stunden
  randC: [0.6, 0.8] as [number, number], // % C in der Randschicht nach dem Aufkohlen
  einsatzC: [0.1, 0.2] as [number, number], // % C der Einsatzstähle
  anlassenEinsatz: [150, 200] as [number, number],
  nitrierSalz: [560, 580] as [number, number],
  nitrierGas: [500, 520] as [number, number],
  nitrierHV: 1200,
  /** TB S. 170: vor dem Nitrieren mindestens 50 °C über der Nitriertemperatur anlassen */
  nitrierAnlassPlus: 50,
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
