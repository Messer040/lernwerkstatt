// Rechnungen und Tabellenwerte zum Kapitel «Fräsen» (Paket P44, 11.12.2026).
// Quellen: Rechenbuch Metall (RB) S. 214–219, 285–286; Tabellenbuch Metall (TB) S. 332–342; Fachkunde Metall (FK) S. 180–190.
// Nur Zahlenwerte, kein Buchtext. Einheiten wie im Buch: v_c in m/min, d in mm, n in 1/min, f_z, f, a_p, a_e in mm,
// v_f in mm/min, F_c in N, P in kW, t_h in min, Q in cm³/min, φ in Grad.
// Gemeinsam mit «Drehen»: Drehzahl, Drehzahlstufen, k_c, C_1, C_2, Leistung.
export { drehzahl, schnittgeschw, naechsteStufe, stufeKlar, kcAus, kcWerkstoff, KC, C1, C1_NAME, C2, antrieb, STUFEN, type Schneidstoff } from '../drehen/rechnen';
import { STUFEN } from '../drehen/rechnen';

/** Drehzahlstufen des Fräsmaschinen-Diagramms RB S. 214 Bild 3 (90 … 2000 1/min). */
export const FR_STUFEN = STUFEN.filter((n) => n <= 2000);

/** Richtwerte Fräsen allgemein mit Hartmetall, RB S. 214 Tabelle 1 (v_c klein – Startwert – gross; f_z von … bis; a_p max). */
export interface FrGruppe { name: string; werkstoffe: string[]; vc: [number, number, number] }
export const RB_FR: FrGruppe[] = [
  { name: 'Baustahl, Einsatzstahl, Automatenstahl', werkstoffe: ['S235JR', 'E295', 'C15', '10S20'], vc: [100, 200, 300] },
  { name: 'Vergütungsstahl, legierter Einsatzstahl', werkstoffe: ['C45', '16MnCr5', '42CrMo4', '38Cr2'], vc: [150, 175, 200] },
  { name: 'Gusseisen mit Lamellengrafit', werkstoffe: ['GJL-100', 'GJL-200'], vc: [220, 235, 250] },
];
export const RB_FZ: [number, number] = [0.05, 0.33];
export const RB_APMAX = 10;

/** Spezifische Schnittkraft k_c in N/mm² nach Spanungsdicke h, RB S. 215 Tabelle 1 (Auswahl). */
export const RB_KC_H = [0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
export const RB_KC: Record<string, number[]> = {
  S235JR: [2962, 2735, 2633, 2457, 2340, 2253, 2184, 2128, 2080],
  '16MnCr5': [4576, 4050, 3821, 3439, 3191, 3011, 2872, 2759, 2665],
  '42CrMo4': [5448, 4821, 4549, 4094, 3799, 3585, 3419, 3285, 3173],
  'GJL-150': [1782, 1615, 1541, 1415, 1332, 1271, 1223, 1184, 1152],
};
/** k_c aus der RB-Tabelle bei der Spanungsdicke h (h muss ein Tabellenwert sein). */
export const kcTabelle = (w: string, h: number) => {
  const i = RB_KC_H.findIndex((x) => Math.abs(x - h) < 1e-9);
  if (i < 0) throw new Error(`h = ${h} nicht in der Tabelle`);
  return RB_KC[w][i];
};

/** Eingriffswinkel φ nach d/a_e, RB S. 216 Tabelle 1 und TB S. 341 (mittiges Stirnfräsen). */
export const PHI_TAB: [number, number][] = [
  [1.2, 113], [1.25, 106], [1.3, 100], [1.35, 96], [1.4, 91], [1.45, 87], [1.5, 83], [1.55, 80], [1.6, 77],
];
/** φ aus der Tabelle für einen Tabellenwert von d/a_e (sonst undefined). */
export const phiTabelle = (dae: number) => PHI_TAB.find(([q]) => Math.abs(q - dae) < 0.0051)?.[1];
/** Eingriffswinkel beim mittigen (symmetrischen) Stirnfräsen in Grad: sin(φ/2) = a_e : d (FK S. 181). */
export const eingriffswinkel = (d: number, ae: number) => (2 * Math.asin(Math.min(1, ae / d)) * 180) / Math.PI;

/** Vorschub je Fräserumdrehung f = f_z · z in mm. */
export const vorschubU = (fz: number, z: number) => fz * z;
/** Vorschubgeschwindigkeit v_f = n · f_z · z in mm/min. */
export const vorschubGeschw = (n: number, fz: number, z: number) => n * fz * z;
/** Spanungsquerschnitt je Schneide A = a_p · f_z in mm² (h ≈ f_z für d/a_e = 1,2 … 1,6). */
export const querschnittFr = (ap: number, fz: number) => ap * fz;
/** Schnittkraft je Schneide F_c = A · k_c · C_1 · C_2 in N. */
export const schnittkraftFr = (A: number, kc: number, c1 = 1, c2 = 1) => A * kc * c1 * c2;
/** Anzahl der Schneiden im Eingriff z_e = z · φ : 360°. */
export const imEingriff = (z: number, phi: number) => (z * phi) / 360;
/** Schnittleistung P_c = z_e · F_c · v_c in kW (v_c in m/min). */
export const leistungFr = (ze: number, Fc: number, vc: number) => (ze * Fc * vc) / 60 / 1000;
/** Zeitspanungsvolumen Q = a_p · a_e · v_f in cm³/min (FK S. 181). */
export const zeitspanFr = (ap: number, ae: number, vf: number) => (ap * ae * vf) / 1000;
/** Günstiger Fräserdurchmesser d = (1,2 … 1,6) · a_e (RB S. 215, TB S. 341). */
export const dBereich = (ae: number): [number, number] => [1.2 * ae, 1.6 * ae];

/** Hauptnutzungszeit t_h = L · i : v_f = L · i : (n · f) in min. */
export const hauptzeitFr = (L: number, i: number, vf: number) => (L * i) / vf;

/** Anschnitt l_s nach RB S. 218 Tabelle 1 und TB S. 342. */
export const anschnitt = {
  /** Stirnfräsen mittig: l_s = 0,5 · √(d² − a_e²) */
  mittig: (d: number, ae: number) => 0.5 * Math.sqrt(Math.max(0, d * d - ae * ae)),
  /** Stirnfräsen ausser­mittig mit a_e < 0,5 · d und Umfangsfräsen: l_s = √(a_e · d − a_e²) */
  rand: (d: number, ae: number) => Math.sqrt(Math.max(0, ae * d - ae * ae)),
};
export type Lage = 'mittig' | 'aussenGross' | 'aussenKlein' | 'umfang';
export const LAGE: Record<Lage, string> = {
  mittig: 'Stirnfräsen mittig',
  aussenGross: 'Stirnfräsen aussermittig, a_e > 0,5 · d',
  aussenKlein: 'Stirnfräsen aussermittig, a_e < 0,5 · d',
  umfang: 'Umfangsfräsen',
};
/** Vorschubweg L in mm nach RB S. 218 Tabelle 1 / TB S. 342. la und lu getrennt oder als Summe. */
export function vorschubweg(lage: Lage, l: number, d: number, ae: number, la: number, lu: number): number {
  switch (lage) {
    case 'mittig': return l + 0.5 * d + la + lu - anschnitt.mittig(d, ae);
    case 'aussenGross': return l + 0.5 * d + la + lu;
    case 'aussenKlein':
    case 'umfang': return l + la + lu + anschnitt.rand(d, ae);
  }
}

/** Richtwerte Eck- und Planfräsen mit HM-Wendeschneidplatten, TB S. 335 (Auswahl): v_c und f_z (klein – Start – gross) für a_e = (0,5 … 1,0) · d. */
export interface TbPlan { gruppe: string; bsp: string; vc: [number, number, number]; fz: [number, number, number] }
export const TB_PLAN: TbPlan[] = [
  { gruppe: 'Baustahl, R_m ≤ 500 N/mm²', bsp: 'S235JR', vc: [200, 230, 260], fz: [0.1, 0.14, 0.18] },
  { gruppe: 'Einsatzstahl, R_m > 570 N/mm²', bsp: '16MnCr5', vc: [140, 165, 190], fz: [0.1, 0.14, 0.18] },
  { gruppe: 'Vergütungsstahl unlegiert, R_m ≤ 650 N/mm²', bsp: 'C45', vc: [150, 175, 200], fz: [0.1, 0.14, 0.18] },
  { gruppe: 'Vergütungsstahl legiert, R_m > 750 N/mm²', bsp: '42CrMo4', vc: [140, 165, 190], fz: [0.08, 0.12, 0.16] },
  { gruppe: 'Gusseisen mit Lamellengrafit, ≤ 200 HB', bsp: 'EN-GJL-200', vc: [220, 240, 260], fz: [0.08, 0.13, 0.18] },
  { gruppe: 'Al-Knetlegierung, R_m ≤ 300 N/mm²', bsp: 'EN AW-AlMg3', vc: [600, 700, 800], fz: [0.1, 0.14, 0.18] },
];
/** Korrektur 45°-Planfräsen für Stahl (P), TB S. 335 Fussnote: v_c · 1,2; f_z · 1,4. */
export const KORR_45 = { vc: 1.2, fz: 1.4 } as const;

/** Vorschub je Zahn für h_m = 0,2 mm nach a_e : d, TB S. 332 (Scheiben- und Walzenfräser, Auswahl). */
export const TB_HM: [number, number][] = [[0.25, 0.23], [0.2, 0.25], [0.15, 0.28], [0.1, 0.33], [0.05, 0.46]];

// ---------- Teilkopf (TB S. 340) ----------
/** Direktes Teilen: n_l = n_L : T Lochabstände. */
export const teilDirekt = (nL: number, T: number) => nL / T;
/** Lochkreise der Lochscheiben, erste Ausführung (TB S. 340). */
export const LOCHKREISE = [15, 16, 17, 18, 19, 20, 21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49];
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a);
/** Indirektes Teilen: n_k = z : n Umdrehungen, zerlegt in ganze Umdrehungen und Rest auf dem kleinsten passenden Lochkreis. */
export function teilIndirekt(z: number, n: number) {
  const voll = Math.floor(z / n), rest = z - voll * n, g = ggt(rest, n), za = rest / g, ne = n / g;
  const kreis = rest ? LOCHKREISE.find((k) => k % ne === 0) : undefined;
  return { voll, za, ne, kreis, loecher: kreis ? (kreis / ne) * za : 0, passt: (k: number) => k % ne === 0 };
}
