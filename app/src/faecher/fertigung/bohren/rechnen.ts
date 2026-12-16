// Rechnungen und Tabellenwerte zum Kapitel «Bohren, Senken, Reiben» (Paket P43, 11.12.2026).
// Quellen: Rechenbuch Metall (RB) S. 220–224, 284; Tabellenbuch Metall (TB) S. 343–350; Fachkunde Metall (FK) S. 144–155.
// Nur Zahlenwerte, kein Buchtext. Einheiten wie im Buch: v_c in m/min, d in mm, n in 1/min, f in mm, F_c in N, P in kW, t_h in min.
// Gemeinsame Formeln (n, v_c, Drehzahlstufe, t_h, k_c, C_1, C_2) kommen aus dem Kapitel «Drehen».
import { C1, C2, KC, STUFEN, drehzahl, hauptzeit, kcAus, naechsteStufe, schnittgeschw, stufeKlar } from '../drehen/rechnen';

export { C1, C2, KC, STUFEN, drehzahl, hauptzeit, kcAus, naechsteStufe, schnittgeschw, stufeKlar };

const RAD = Math.PI / 180;

// ---------- Tabellen ----------

/** Richtwerte HSS-beschichtet, RB S. 220 Tabelle 1: v_c (klein – Startwert – gross) und f für d = 5, 8, 12, 16 mm. */
export interface BohrGruppe { name: string; werkstoffe: string[]; vc: [number, number, number]; f: number[] }
export const RB_D = [5, 8, 12, 16];
export const RB_BOHREN: BohrGruppe[] = [
  { name: 'Baustahl, unlegierter Stahl', werkstoffe: ['S235J0', 'E295', 'C15', 'C22'], vc: [25, 32, 40], f: [0.13, 0.22, 0.27, 0.32] },
  { name: 'Vergütungs- und Einsatzstahl', werkstoffe: ['C45', '16MnCr5', '42CrMo4'], vc: [10, 20, 30], f: [0.05, 0.09, 0.13, 0.15] },
  { name: 'Gusseisen mit Lamellengrafit', werkstoffe: ['GJL-100', 'GJL-200'], vc: [25, 31, 38], f: [0.13, 0.22, 0.27, 0.32] },
];

/** Richtwerte TB S. 345 (Auswahl): v_c HSS beschichtet und HM beschichtet, f für d = 2, 5, 8, 12, 16 mm. */
export interface TbZeile { name: string; bsp: string; hss: [number, number, number]; hm: [number, number, number]; f: number[] }
export const TB_D = [2, 5, 8, 12, 16];
export const TB_BOHREN: TbZeile[] = [
  { name: 'Baustahl, R_m bis 500 N/mm²', bsp: 'S235JR', hss: [38, 50, 63], hm: [70, 85, 100], f: [0.05, 0.13, 0.22, 0.27, 0.32] },
  { name: 'Vergütungsstahl unlegiert, R_m bis 650 N/mm²', bsp: 'C35', hss: [31, 37, 44], hm: [70, 85, 100], f: [0.03, 0.08, 0.11, 0.17, 0.22] },
  { name: 'Vergütungsstahl legiert, R_m über 750 N/mm²', bsp: '42CrMo4+A', hss: [10, 12, 15], hm: [50, 65, 80], f: [0.02, 0.05, 0.09, 0.13, 0.15] },
  { name: 'Gusseisen mit Lamellengrafit, bis 200 HB', bsp: 'EN-GJL-200', hss: [25, 31, 38], hm: [80, 105, 130], f: [0.05, 0.13, 0.22, 0.27, 0.32] },
  { name: 'Al-Knetlegierung, R_m bis 350 N/mm²', bsp: 'AlMg3', hss: [50, 87, 125], hm: [180, 240, 300], f: [0.05, 0.15, 0.19, 0.24, 0.32] },
];

/** Spezifische Schnittkraft k_c in N/mm², RB S. 221 Tabelle 1, Spalten h in mm. */
export const KC_H = [0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
export const KC_BOHREN: Record<string, number[]> = {
  S235JR: [2962, 2735, 2633, 2457, 2340, 2253, 2184, 2128, 2080],
  '16MnCr5': [4576, 4050, 3821, 3439, 3191, 3011, 2872, 2759, 2665],
  '42CrMo4': [5448, 4821, 4549, 4094, 3799, 3585, 3419, 3285, 3173],
  'GJL-150': [1782, 1615, 1541, 1415, 1332, 1271, 1223, 1184, 1152],
};
/** Spalte mit dem nächstliegenden h (wie im Buchbeispiel: h = 0,077 → Spalte 0,08). */
export const kcSpalte = (h: number) => KC_H.reduce((a, b, i) => (Math.abs(b - h) < Math.abs(KC_H[a] - h) ? i : a), 0);
export const kcTabelle = (w: string, h: number) => KC_BOHREN[w][kcSpalte(h)];
/** true, wenn h klar näher an einer Spalte liegt (kein Streitfall beim Ablesen). */
export const kcKlar = (h: number) => {
  const ab = KC_H.map((x) => Math.abs(x - h)).sort((a, b) => a - b);
  return ab[1] - ab[0] > 0.006;
};

/** Bohrertypen nach TB S. 345 (Drallwinkel γ_f von … bis, Spitzenwinkel σ Regelausführung). */
export const TYPEN = {
  N: { drall: [19, 40], sigma: 118, wofuer: 'Stahl bis R_m 1000 N/mm², Grauguss' },
  H: { drall: [10, 19], sigma: 118, wofuer: 'spröde, kurzspanende Werkstoffe: Messing, Plexiglas' },
  W: { drall: [27, 47], sigma: 130, wofuer: 'weiche, langspanende Werkstoffe: Aluminium, PA, PVC' },
} as const;
export type Typ = keyof typeof TYPEN;

/** Anschnitt l_s als Faktor von d nach TB S. 350. */
export const ANSCHNITT_TB: Record<number, number> = { 80: 0.6, 118: 0.3, 130: 0.23, 140: 0.18 };

/** Kegelsenker: Senkwinkel nach FK S. 153. */
export const SENKWINKEL: [number, string][] = [[60, 'Entgraten'], [75, 'Nietköpfe'], [90, 'Senkschrauben'], [120, 'Blechniete']];

/** Senken mit HSS unbeschichtet, TB S. 347 (Auswahl): v_c und f für Senker-d = 6, 10, 16, 20, 25 mm. */
export const SENK_D = [6, 10, 16, 20, 25];
export const TB_SENKEN: { name: string; vc: [number, number, number]; f: number[] }[] = [
  { name: 'Baustahl, R_m bis 500 N/mm²', vc: [26, 28, 30], f: [0.09, 0.12, 0.14, 0.16, 0.2] },
  { name: 'Vergütungsstahl, R_m bis 650 N/mm²', vc: [23, 25, 27], f: [0.08, 0.1, 0.12, 0.14, 0.18] },
  { name: 'Gusseisen mit Lamellengrafit', vc: [11, 16, 20], f: [0.1, 0.12, 0.16, 0.2, 0.25] },
  { name: 'Al-Knetlegierung', vc: [50, 70, 90], f: [0.12, 0.14, 0.18, 0.22, 0.26] },
];

/** Reiben mit HSS-Reibahle unbeschichtet, TB S. 347 (Auswahl): v_c klein – Startwert – gross. */
export const TB_REIBEN: { name: string; ne: boolean; vc: [number, number, number] }[] = [
  { name: 'Baustahl, R_m bis 500 N/mm²', ne: false, vc: [10, 11, 12] },
  { name: 'Vergütungsstahl unlegiert, R_m bis 670 N/mm²', ne: false, vc: [8, 9, 10] },
  { name: 'Gusseisen mit Lamellengrafit', ne: false, vc: [8, 9, 10] },
  { name: 'Al-Knetlegierung', ne: true, vc: [15, 18, 20] },
  { name: 'CuZn-Legierung, kurzspanend', ne: true, vc: [12, 13, 14] },
];
/** Reibzugabe am Durchmesser, TB S. 347 Fussnote: Stahl 0,2 / 0,3 mm, NE 0,3 / 0,4 mm (bis bzw. über d = 20 mm). Gusseisen wie Stahl. */
export const reibzugabe = (d: number, ne: boolean) => (ne ? (d <= 20 ? 0.3 : 0.4) : d <= 20 ? 0.2 : 0.3);

// ---------- Rechnen ----------

/** Linear zwischen zwei Tabellenspalten einschalten (RB S. 220: d = 14 → f zwischen 12 und 16). */
export function zwischen(ds: number[], ws: number[], d: number): number {
  if (d <= ds[0]) return ws[0];
  for (let i = 1; i < ds.length; i++) if (d <= ds[i]) return ws[i - 1] + ((ws[i] - ws[i - 1]) * (d - ds[i - 1])) / (ds[i] - ds[i - 1]);
  return ws[ws.length - 1];
}

/** Vorschubgeschwindigkeit v_f = n · f in mm/min. */
export const vorschubgeschw = (n: number, f: number) => n * f;
/** Spanungsdicke beim Bohren: h = f : 2 · sin (σ : 2). */
export const spandicke = (f: number, sigma: number) => (f / 2) * Math.sin((sigma / 2) * RAD);
/** Spanungsbreite je Schneide: b = d : (2 · sin (σ : 2)). */
export const spanbreite = (d: number, sigma: number) => d / (2 * Math.sin((sigma / 2) * RAD));
/** Spanungsquerschnitt je Schneide: A = d · f : 4 in mm². */
export const querschnitt = (d: number, f: number) => (d * f) / 4;
/** Schnittkraft je Schneide F_c = A · k_c · C_1 · C_2 in N. */
export const schnittkraft = (A: number, kc: number, c1 = 1, c2 = 1) => A * kc * c1 * c2;
/** Schnittleistung P_c = z · F_c · v_c : 2 in kW (v_c in m/min, F_c wirkt in der Mitte der Schneide). */
export const leistung = (Fc: number, vc: number, z = 2) => (z * Fc * vc) / 2 / 60 / 1000;
/** Antriebsleistung P_1 = P_c : η. */
export const antrieb = (Pc: number, eta: number) => Pc / eta;
/** Zeitspanungsvolumen beim Bohren ins Volle: Q = (π · d² : 4) · v_f in cm³/min. */
export const zeitspan = (d: number, vf: number) => ((Math.PI * d * d) / 4) * vf / 1000;

/** Anschnitt l_s = d : (2 · tan (σ : 2)) in mm (RB S. 223). */
export const anschnitt = (d: number, sigma: number) => d / (2 * Math.tan((sigma / 2) * RAD));
/** Anschnitt mit dem Faktor aus TB S. 350 (z. B. 0,3 · d bei 118°). */
export const anschnittTb = (d: number, sigma: number) => ANSCHNITT_TB[sigma] * d;

/** Vorschubweg L nach RB S. 223 Tabelle 1 / TB S. 350. */
export const weg = {
  /** Durchgangsbohrung (Bohren, Reiben): L = l + l_s + l_a + l_u */
  durchgang: (l: number, ls: number, la: number, lu: number) => l + ls + la + lu,
  /** Grundlochbohrung: L = l + l_s + l_a */
  grundloch: (l: number, ls: number, la: number) => l + ls + la,
  /** Senken: L = l + l_a */
  senken: (l: number, la: number) => l + la,
};

// ---------- Gewinde (TB S. 214, 344, 348) ----------
/** Regelgewinde: Nenn-⌀, Steigung, Kernlochbohrer zum Gewindebohren (TB S. 214), Vorbohr-⌀ zum Gewindeformen (TB S. 344). */
export const GEWINDE: { d: number; P: number; kern: number; form: number }[] = [
  { d: 5, P: 0.8, kern: 4.2, form: 4.65 }, { d: 6, P: 1, kern: 5, form: 5.55 }, { d: 8, P: 1.25, kern: 6.8, form: 7.45 },
  { d: 10, P: 1.5, kern: 8.5, form: 9.35 }, { d: 12, P: 1.75, kern: 10.2, form: 11.2 }, { d: 16, P: 2, kern: 14, form: 15.1 },
];
/** Anschnittlänge des Gewindebohrers als Vielfaches der Steigung (TB S. 344). */
export const ANSCHNITT_FORM = { A: 7, B: 4.5, C: 2.5, D: 4.5, E: 1.75 } as const;
/** v_c beim Gewindebohren, HSSE-PM beschichtet (TB S. 348, Startwerte). */
export const VC_GEWINDE: { name: string; vc: number }[] = [
  { name: 'Baustahl, R_m bis 500 N/mm²', vc: 25 }, { name: 'Vergütungsstahl, R_m bis 650 N/mm²', vc: 15 },
  { name: 'Gusseisen mit Lamellengrafit', vc: 25 }, { name: 'CuZn-Legierung', vc: 30 },
];
