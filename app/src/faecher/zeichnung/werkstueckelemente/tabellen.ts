// Tabellenwerte «Werkstückelemente» (P50, 11.12.2026).
// Quellen: Normen-Auszug SNV 2018 (NA) S. 221–232, Tabellenbuch Metall 2022 (TB) S. 89–93.
// Nur Zahlen aus den Tabellen, kein Buchtext. Geprüft in tests/werkstueckelemente-buch.test.ts.

// ---------------------------------------------------------------- Zentrierbohrungen
/** Zeile aus NA Tab. 224/1 (ISO 6411). Wellen-Ø V für Form A und B, W für Form R (nur Richtlinie). */
export interface Zb {
  /** Wellen-Ø V über … bis (Form A, B); über 0 = «bis» ohne Untergrenze, bis 0 = «über» ohne Obergrenze */
  V: [number, number];
  /** Wellen-Ø W über … bis (Form R) */
  W: [number, number];
  d1: number; d2: number; d3: number;
  /** Tiefe t₁ min (Form A, R) und t₂ min (Form B) */
  t1: number; t2: number;
  /** Tiefe der Schutzsenkung (Form B) */
  b: number;
  /** Abstechmasse a₁ (Form A, R) und a₂ (Form B), nur wenn die Bohrung nicht verbleibt */
  a1: number; a2: number;
}
export const ZB_6411: Zb[] = [
  { V: [0, 8], W: [0, 6], d1: 1, d2: 2.12, d3: 3.15, t1: 1.9, t2: 2.2, b: 0.3, a1: 3, a2: 3.5 },
  { V: [8, 12], W: [6, 10], d1: 1.6, d2: 3.35, d3: 5, t1: 2.9, t2: 3.4, b: 0.5, a1: 5, a2: 5.5 },
  { V: [12, 18], W: [10, 16], d1: 2, d2: 4.25, d3: 6.3, t1: 3.7, t2: 4.3, b: 0.6, a1: 6, a2: 6.6 },
  { V: [18, 25], W: [16, 25], d1: 2.5, d2: 5.3, d3: 8, t1: 4.6, t2: 5.4, b: 0.8, a1: 7, a2: 8.3 },
  { V: [25, 40], W: [25, 40], d1: 3.15, d2: 6.7, d3: 10, t1: 5.9, t2: 6.8, b: 0.9, a1: 9, a2: 10 },
  { V: [40, 80], W: [40, 63], d1: 4, d2: 8.5, d3: 12.5, t1: 7.4, t2: 8.6, b: 1.2, a1: 11, a2: 12.7 },
  { V: [80, 180], W: [63, 80], d1: 6.3, d2: 13.2, d3: 18, t1: 11.5, t2: 12.9, b: 1.4, a1: 18, a2: 20 },
  { V: [180, 0], W: [80, 0], d1: 10, d2: 21.2, d3: 28, t1: 18.4, t2: 20.4, b: 2, a1: 28, a2: 31 },
];
/** Zeile zum Wellen-Ø (über … bis). Form R nimmt Spalte W. */
export function zbZuWelle(d: number, form: 'A' | 'B' | 'R'): Zb {
  const k = form === 'R' ? 'W' : 'V';
  return ZB_6411.find((z) => d > z[k][0] && (z[k][1] === 0 || d <= z[k][1]))!;
}
export const zbBereich = (z: Zb, form: 'A' | 'B' | 'R') => {
  const [u, o] = form === 'R' ? z.W : z.V;
  return u === 0 ? `bis ${fz(o)} mm` : o === 0 ? `über ${fz(u)} mm` : `über ${fz(u)} bis ${fz(o)} mm`;
};
/** Bezeichnung nach NA und TB: «ISO 6411-A4/8,5» (d₁/d₂). */
export const zbBez = (form: 'A' | 'B' | 'R', z: Zb) => `ISO 6411-${form}${fz(z.d1)}/${fz(z.d2)}`;

/** Zentrierbohrung 60° mit Gewinde, NA Tab. 225/1 (DIN 332-2, Form D und DS). */
export interface Zd { welle: [number, number]; d1: number; d2: number; d3: number; d4: number; d5: number; t1: number; t2: number; t3: number }
export const ZD_332: Zd[] = [
  { welle: [10, 13], d1: 4, d2: 3.3, d3: 4.3, d4: 6.7, d5: 7.4, t1: 10, t2: 14, t3: 3.2 },
  { welle: [13, 16], d1: 5, d2: 4.2, d3: 5.3, d4: 8.1, d5: 8.8, t1: 12.5, t2: 17, t3: 4 },
  { welle: [16, 21], d1: 6, d2: 5, d3: 6.4, d4: 9.6, d5: 10.5, t1: 16, t2: 21, t3: 5 },
  { welle: [21, 24], d1: 8, d2: 6.8, d3: 8.4, d4: 12.2, d5: 13.2, t1: 19, t2: 25, t3: 6 },
  { welle: [24, 30], d1: 10, d2: 8.5, d3: 10.5, d4: 14.9, d5: 16.3, t1: 22, t2: 30, t3: 7.5 },
  { welle: [30, 38], d1: 12, d2: 10.2, d3: 13, d4: 18.1, d5: 19.8, t1: 28, t2: 37, t3: 9.5 },
  { welle: [38, 50], d1: 16, d2: 14, d3: 17, d4: 23, d5: 25.3, t1: 36, t2: 45, t3: 12 },
  { welle: [50, 85], d1: 20, d2: 17.5, d3: 21, d4: 28.4, d5: 31.3, t1: 42, t2: 53, t3: 15 },
  { welle: [85, 130], d1: 24, d2: 21, d3: 25, d4: 34.2, d5: 38, t1: 50, t2: 63, t3: 18 },
];
export const zdZuWelle = (d: number) => ZD_332.find((z) => d > z.welle[0] && d <= z.welle[1])!;

/** Formen der Zentrierbohrung. NA (ISO 6411): A, B, R. TB (DIN 332-1): R, A, B, C. */
export const ZB_FORM = {
  A: 'ohne Schutzsenkung',
  B: 'mit Schutzsenkung',
  R: 'mit Radiusform',
} as const;
/** TB S. 92 (DIN 332-1): Laufflächen und Schutzsenkung */
export const ZB_FORM_TB = {
  R: 'gewölbte Laufflächen, ohne Schutzsenkung',
  A: 'gerade Laufflächen, ohne Schutzsenkung',
  B: 'gerade Laufflächen, kegelförmige Schutzsenkung',
  C: 'gerade Laufflächen, kegelstumpfförmige Schutzsenkung',
} as const;

// ---------------------------------------------------------------- Freistiche ISO 18388 (früher DIN 509)
/**
 * Zeile aus TB S. 93, Form E und F (= NA 2018 Tab. 226/1, dort DIN 509). a_F null = keine Senkung nötig (TB: 0, NA 2018: «–»).
 * NA 2022 (ISO 18388) bestätigt 0,4 × 0,2 (S. 525), 0,8 × 0,3 (S. 525) und 1,2 × 0,2 (S. 69). Die ganze Tabelle 2022 lag nicht vor.
 */
export interface Fs {
  r: number; reihe: 1 | 2; t1: number; f: number; g: number; t2: number;
  /** Mindestmass a der Senkung am Gegenstück */
  aE: number; aF: number | null;
  /** Empfohlene d₁ «über … bis» bei üblicher Beanspruchung (null = –), 0 bei «bis» = ohne Obergrenze */
  ueblich: [number, number] | null;
  /** … bei erhöhter Wechselbeanspruchung */
  wechsel: [number, number] | null;
}
export const FS_TAB: Fs[] = [
  { r: 0.2, reihe: 2, t1: 0.1, f: 1, g: 0.9, t2: 0.1, aE: 0.2, aF: null, ueblich: [1.6, 3], wechsel: null },
  { r: 0.4, reihe: 1, t1: 0.2, f: 2, g: 1.1, t2: 0.1, aE: 0.3, aF: null, ueblich: [3, 18], wechsel: null },
  { r: 0.6, reihe: 2, t1: 0.2, f: 2, g: 1.4, t2: 0.1, aE: 0.5, aF: 0.15, ueblich: [10, 18], wechsel: null },
  { r: 0.6, reihe: 2, t1: 0.3, f: 2.5, g: 2.1, t2: 0.2, aE: 0.4, aF: null, ueblich: [18, 80], wechsel: null },
  { r: 0.8, reihe: 1, t1: 0.3, f: 2.5, g: 2.3, t2: 0.2, aE: 0.6, aF: 0.05, ueblich: [18, 80], wechsel: null },
  { r: 1, reihe: 2, t1: 0.2, f: 2.5, g: 1.8, t2: 0.1, aE: 0.9, aF: 0.45, ueblich: null, wechsel: [18, 50] },
  { r: 1, reihe: 2, t1: 0.4, f: 4, g: 3.2, t2: 0.3, aE: 0.7, aF: null, ueblich: [80, 0], wechsel: null },
  { r: 1.2, reihe: 1, t1: 0.2, f: 2.5, g: 2, t2: 0.1, aE: 1.1, aF: 0.6, ueblich: null, wechsel: [18, 50] },
  { r: 1.2, reihe: 1, t1: 0.4, f: 4, g: 3.4, t2: 0.3, aE: 0.9, aF: 0.1, ueblich: [80, 0], wechsel: null },
  { r: 1.6, reihe: 1, t1: 0.3, f: 4, g: 3.1, t2: 0.2, aE: 1.4, aF: 0.6, ueblich: null, wechsel: [50, 80] },
  { r: 2.5, reihe: 1, t1: 0.4, f: 5, g: 4.8, t2: 0.3, aE: 2.2, aF: 1, ueblich: null, wechsel: [80, 125] },
  { r: 4, reihe: 1, t1: 0.5, f: 7, g: 6.4, t2: 0.3, aE: 3.6, aF: 2.1, ueblich: null, wechsel: [125, 0] },
];
/** «0,8 × 0,3» */
export const fsMass = (x: Fs) => `${fz(x.r)} × ${fz(x.t1)}`;
/** NA 2022 S. 68: «Freistich ISO 18388-E 0,8 × 0,3» */
export const fsBez = (form: 'E' | 'F', x: Fs) => `Freistich ISO 18388-${form} ${fsMass(x)}`;
const drin = (d: number, b: [number, number] | null) => !!b && d > b[0] && (b[1] === 0 || d <= b[1]);
/** Empfohlene Freistiche für d₁ (Reihe 1 zuerst). */
export function fsZu(d: number, wechsel: boolean): Fs[] {
  return FS_TAB.filter((x) => drin(d, wechsel ? x.wechsel : x.ueblich)).sort((a, b) => a.reihe - b.reihe);
}
export const fsBereich = (b: [number, number]) => (b[1] === 0 ? `über ${fz(b[0])} mm` : `über ${fz(b[0])} bis ${fz(b[1])} mm`);

// ---------------------------------------------------------------- Rändel
/** NA Tab. 223/1 (ISO 13444): Teilung p nach Aussen-Ø d₁ (über … bis) und Breite b. null = –. */
export const RAENDEL_B: [number, number][] = [[2, 4], [4, 8], [8, 16], [16, 32]];
export const RAENDEL: { d: [number, number]; p: (number | null)[] }[] = [
  { d: [0, 3], p: [0.4, 0.4, 0.5, null] },
  { d: [3, 6], p: [0.4, 0.5, 0.6, 0.6] },
  { d: [6, 10], p: [0.5, 0.6, 0.6, 0.8] },
  { d: [10, 20], p: [0.6, 0.6, 0.8, 1] },
  { d: [20, 30], p: [0.6, 0.8, 0.8, 1] },
  { d: [30, 60], p: [0.8, 0.8, 1, 1.2] },
  { d: [60, 100], p: [0.8, 1, 1.2, 1.2] },
  { d: [100, 0], p: [null, 1, 1.6, 1.6] },
];
/** Teilung p für d₁ und b (b nie genau auf einer Grenze wählen). */
export function raendelP(d1: number, b: number): number | null {
  const z = RAENDEL.find((r) => d1 > r.d[0] && (r.d[1] === 0 || d1 <= r.d[1]))!;
  const i = RAENDEL_B.findIndex(([u, o]) => b > u && b <= o);
  return i < 0 ? null : z.p[i];
}
/** Ausgangs-Ø vor dem Rändeln. NA: Typ A d = d₁ − 0,5 p, Typ B d = d₁ − 0,67 p. */
export const raendelD = (typ: 'A' | 'B', d1: number, p: number) => d1 - (typ === 'A' ? 0.5 : 0.67) * p;
/** TB S. 92 (DIN 82): Kurzzeichen, Benennung, Faktor in d₂ = d₁ − k · t */
export const DIN82: Record<string, { ben: string; spitze: string; k: number }> = {
  RAA: { ben: 'Rändel mit achsparallelen Riefen', spitze: '–', k: 0.5 },
  RBR: { ben: 'Rechtsrändel', spitze: '–', k: 0.5 },
  RBL: { ben: 'Linksrändel', spitze: '–', k: 0.5 },
  RGE: { ben: 'Links-Rechtsrändel', spitze: 'erhöht', k: 0.67 },
  RGV: { ben: 'Links-Rechtsrändel', spitze: 'vertieft', k: 0.33 },
  RKE: { ben: 'Kreuzrändel', spitze: 'erhöht', k: 0.67 },
  RKV: { ben: 'Kreuzrändel', spitze: 'vertieft', k: 0.33 },
};
/** Genormte Teilungen t nach TB S. 92 */
export const DIN82_T = [0.5, 0.6, 0.8, 1, 1.2, 1.6];

// ---------------------------------------------------------------- Butzen DIN 6785 (TB S. 89)
export const BUTZEN: { d: [number, number]; d2: number; l: number }[] = [
  { d: [0, 3], d2: 0.3, l: 0.2 },
  { d: [3, 5], d2: 0.5, l: 0.3 },
  { d: [5, 8], d2: 0.8, l: 0.5 },
  { d: [8, 12], d2: 1, l: 0.6 },
  { d: [12, 18], d2: 1.5, l: 0.9 },
  { d: [18, 26], d2: 2, l: 1.2 },
  { d: [26, 40], d2: 2.5, l: 2 },
  { d: [40, 60], d2: 3.5, l: 3 },
];
export const butzenZu = (d: number) => BUTZEN.find((b) => d > b.d[0] && d <= b.d[1])!;

// ---------------------------------------------------------------- Neigung ISO 2538 (NA Tab. 222/1)
export interface Ng { x: number; proz: number; winkel: string; grad: number; anw: string }
export const NEIGUNG: Ng[] = [
  { x: 1, proz: 100, winkel: '45°', grad: 45, anw: 'Anfasungen' },
  { x: 1.732051, proz: 57.74, winkel: '30°', grad: 30, anw: 'Spanneisen' },
  { x: 2.747477, proz: 36.4, winkel: '20°', grad: 20, anw: 'Zahnstangen (Eingriffswinkel)' },
  { x: 3.732051, proz: 26.8, winkel: '15°', grad: 15, anw: 'Passfedern Form G' },
  { x: 5.671282, proz: 17.63, winkel: '10°', grad: 10, anw: 'Spannriegel für Vorrichtungen' },
  { x: 7.142857, proz: 14, winkel: "7° 58' 16\"", grad: 7 + 58 / 60 + 16 / 3600, anw: 'Warmgewalzte I-Träger' },
  { x: 10, proz: 10, winkel: "5° 42' 38\"", grad: 5 + 42 / 60 + 38 / 3600, anw: 'Ambosshorn' },
  { x: 11.430052, proz: 8.75, winkel: '5°', grad: 5, anw: 'Steilflankennaht (Vorbereitung)' },
  { x: 12.5, proz: 8, winkel: "4° 34' 29\"", grad: 4 + 34 / 60 + 29 / 3600, anw: 'Warmgewalzter U-Stahl' },
  { x: 20, proz: 5, winkel: "2° 51' 45\"", grad: 2 + 51 / 60 + 45 / 3600, anw: 'Warmgewalzter U-Stahl' },
  { x: 28.636253, proz: 3.5, winkel: '2°', grad: 2, anw: 'Einstichdrehmeissel (Freiwinkel)' },
  { x: 50, proz: 2, winkel: "1° 8' 45\"", grad: 1 + 8 / 60 + 45 / 3600, anw: 'Warmgewalzte T-Träger' },
  { x: 57.289962, proz: 1.75, winkel: '1°', grad: 1, anw: 'Einstichdrehmeissel (Freiwinkel)' },
  { x: 100, proz: 1, winkel: "34' 23\"", grad: 34 / 60 + 23 / 3600, anw: 'Keile mit Anzug' },
];
/** Neigung S = (H − h) : L */
export const neigungS = (H: number, h: number, L: number) => (H - h) / L;
/** Winkel β in Grad aus S */
export const neigungGrad = (S: number) => (Math.atan(S) * 180) / Math.PI;
/** Grad → «5° 42' 38"» */
export function gms(g: number): string {
  let d = Math.floor(g), m = Math.floor((g - d) * 60), s = Math.round(((g - d) * 60 - m) * 60);
  if (s === 60) { s = 0; m++; }
  if (m === 60) { m = 0; d++; }
  return `${d}° ${m}' ${s}"`;
}

// ---------------------------------------------------------------- Werkstückkanten ISO 13715
/** TB S. 89: Masse a (mm), Reihen */
export const KANTE_A = { abtrag: [0.1, 0.3, 0.5, 1, 2.5], grat: [0.1, 0.3, 0.5, 1, 2.5], scharf: [0.05, 0.02] };
/** Grenze scharfkantig (NA S. 231): |a| ≤ 0,05 */
export const SCHARF = 0.05;

/** Zahl mit Komma, ohne unnötige Nullen */
export function fz(x: number): string {
  return String(+x.toFixed(3)).replace('.', ',');
}
