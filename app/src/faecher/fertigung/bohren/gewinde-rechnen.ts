// Zahlen und Formeln zu «Gewinde bohren» und «Gewindefräsen, Tieflochbohren, Aufbohren» (Fertigung vertiefen, 22.12.2026).
// Quellen: Tabellenbuch Metall S. 90, 139, 173, 179–180, 214, 343, 344, 346, 348; Fachkunde Metall S. 149–152. Tabellen am Seitenbild geprüft.
import { GEWINDE } from './rechnen';

/** Gewindeauslauf e₁ im Grundloch, Regelfall (TB S. 90), nach Nenn-⌀ des Regelgewindes. */
export const E1: Record<number, number> = { 5: 4.2, 6: 5.1, 8: 6.2, 10: 7.3, 12: 8.3, 16: 9.3 };
/** Kurzer Gewindeauslauf: e₂ ≈ 0,625 · e₁ (TB S. 90). */
export const e2 = (e1: number) => 0.625 * e1;
/** Kegelspitze des Bohrers 118°: 0,3 · d (TB S. 350). */
export const spitze = (dk: number) => 0.3 * dk;
/** Grösste nutzbare Gewindelänge b im Grundloch: s − Restboden − Spitze − Auslauf. */
export const bMax = (s: number, rest: number, dk: number, e: number) => s - rest - spitze(dk) - e;
/** Mindesttiefe der Kernlochbohrung ohne Spitze: t = b + e. */
export const lochtiefe = (b: number, e: number) => b + e;

/** Zeit für Gewindebohren mit Rücklauf bei gleicher Drehzahl: t = 2 · L · i : (n · P). Annahme, keine Buchformel. */
export const zeitHinRueck = (L: number, i: number, n: number, P: number) => (2 * L * i) / (n * P);

/** Feingewinde aus TB S. 214 [d, P fein] und Steigung P des Regelgewindes mit gleichem d. */
export const FEIN: { d: number; P: number; regel: number }[] = [
  { d: 8, P: 1, regel: 1.25 }, { d: 10, P: 1, regel: 1.5 }, { d: 12, P: 1, regel: 1.75 }, { d: 16, P: 1.5, regel: 2 }, { d: 20, P: 1.5, regel: 2.5 }, { d: 24, P: 2, regel: 3 },
];
/** Gewindetiefe des Innengewindes H₁ = 0,5413 · P (TB S. 214). */
export const H1 = (P: number) => 0.5413 * P;

/** Gewindeformen: R_m bis 1200 N/mm², Bruchdehnung A mindestens 8 % (TB S. 344). */
export const formbar = (Rm: number, A: number) => Rm <= 1200 && A >= 8;
/** Werkstoffe mit oberem R_m (oder Mindestwert) und A, TB S. 139, 173, 179, 180. */
export const FORM_STOFFE: { name: string; Rm: string; rm: number; A: number }[] = [
  { name: 'S235JR', Rm: '360 … 510', rm: 510, A: 26 },
  { name: 'E295', Rm: '470 … 610', rm: 610, A: 20 },
  { name: 'EN AW-5754 (AlMg3), weich (O)', Rm: '180 … 250', rm: 250, A: 16 },
  { name: 'EN AW-6082, Zustand T6', Rm: 'min. 310', rm: 310, A: 10 },
  { name: 'EN-GJS-500-7', Rm: 'min. 500', rm: 500, A: 7 },
  { name: 'EN-GJS-600-3', Rm: 'min. 600', rm: 600, A: 3 },
  { name: 'EN-GJS-700-2', Rm: 'min. 700', rm: 700, A: 2 },
  { name: 'EN AW-5754 (AlMg3), hart (H14)', Rm: '240 … 290', rm: 290, A: 4 },
];

/** Gewindefräsen, HM beschichtet, TB S. 348: v_c Startwert, f_z für Fräser-⌀ 5, 8, 12, 16 mm. Leichtmetall fehlt absichtlich: Der Wert bei ⌀8 (0,010) ist im Buch wohl ein Druckfehler. */
export const FRAES_D = [5, 8, 12, 16];
export const GEW_FRAESEN: { name: string; vc: number; fz: number[] }[] = [
  { name: 'Baustahl, R_m bis 500 N/mm²', vc: 80, fz: [0.04, 0.06, 0.1, 0.14] },
  { name: 'Vergütungsstahl, R_m bis 650 N/mm²', vc: 70, fz: [0.03, 0.04, 0.075, 0.1] },
  { name: 'Gusseisen mit Lamellengrafit', vc: 110, fz: [0.04, 0.08, 0.14, 0.2] },
];
/** Gewinde zum Fräser-⌀: Fräser muss ins Kernloch passen (TB S. 214). Reihenfolge wie FRAES_D. */
export const FRAES_GEWINDE: { d: number; P: number; kern: number }[] = [
  { d: 8, P: 1.25, kern: 6.8 }, { d: 12, P: 1.75, kern: 10.2 }, { d: 16, P: 2, kern: 14 }, { d: 20, P: 2.5, kern: 17.5 },
];

/** Tieflochbohren mit Einlippenbohrer, HM blank, TB S. 346: v_c Startwert, f für ⌀ 6, 10, 16, 20 mm. */
export const TIEF_D = [6, 10, 16, 20];
export const TIEF: { name: string; vc: number; f: number[] }[] = [
  { name: 'Baustahl, R_m bis 500 N/mm²', vc: 75, f: [0.032, 0.05, 0.06, 0.07] },
  { name: 'Automatenstahl, R_m bis 570 N/mm²', vc: 80, f: [0.035, 0.055, 0.065, 0.08] },
  { name: 'Vergütungsstahl, R_m bis 650 N/mm²', vc: 65, f: [0.02, 0.035, 0.04, 0.05] },
  { name: 'Gusseisen mit Lamellengrafit', vc: 80, f: [0.06, 0.075, 0.085, 0.11] },
];
/** Tiefe der Pilotbohrung in mm nach TB S. 343 (D ab 4 mm, Bohrtiefe bis 40 · D). */
export function pilotTiefe(D: number, x: number): number {
  const z = x <= 20 ? 0 : x <= 30 ? 1 : 2;
  if (D > 12) return [30, 35, 40][z];
  return (D < 7 ? [2, 3, 4] : [2.5, 3.5, 4])[z] * D;
}

/** Aufbohrer: Die Vorbohrung muss mindestens 70 % des Aufbohrer-⌀ haben (FK S. 149). */
export const vorMin = (D: number) => 0.7 * D;
export const aufMax = (vor: number) => vor / 0.7;

export const regel = (d: number) => GEWINDE.find((g) => g.d === d)!;
