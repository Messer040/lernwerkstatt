// Rechnungen und Tabellenwerte zum Kapitel «Drehen» (Paket P42, 11.12.2026).
// Quellen: Rechenbuch Metall (RB) S. 204–211, Tabellenbuch Metall (TB) S. 310–331. Nur Zahlenwerte, kein Buchtext.
// Einheiten wie im Buch: v_c in m/min, d in mm, n in 1/min, f und a_p in mm, F_c in N, P in kW, t_h in min, R_th in µm.

/** Richtwerte Längsrunddrehen mit Hartmetall, RB S. 204 Tabelle 1 (klein – Startwert – gross). */
export interface VcGruppe { name: string; werkstoffe: string[]; schruppen: [number, number, number]; schlichten: [number, number, number] }
export const RB_VC: VcGruppe[] = [
  { name: 'Baustahl, Einsatzstahl, Automatenstahl', werkstoffe: ['S235J0', 'E295', 'C15', '10S20'], schruppen: [100, 160, 220], schlichten: [200, 250, 360] },
  { name: 'Vergütungsstahl, legierter Einsatzstahl', werkstoffe: ['C45', '16MnCr5', '42CrMo4', '38Cr2'], schruppen: [90, 135, 180], schlichten: [100, 150, 200] },
  { name: 'Gusseisen mit Lamellengrafit', werkstoffe: ['GJL-100', 'GJL-200'], schruppen: [140, 190, 240], schlichten: [230, 300, 370] },
];
/** Vorschub f und Schnitttiefe a_p nach RB S. 204 Tabelle 1 (von … bis). */
export const RB_F = { schruppen: [0.25, 0.6], schlichten: [0.1, 0.25] } as const;
export const RB_AP = { schruppen: [2, 6], schlichten: [0.2, 2] } as const;

/** Basiswerte der spezifischen Schnittkraft, TB S. 311 (Auswahl): k_c1.1 in N/mm², m_c ohne Einheit. */
export const KC: Record<string, { kc11: number; mc: number }> = {
  S235JR: { kc11: 1780, mc: 0.17 },
  E295: { kc11: 1990, mc: 0.26 },
  E335: { kc11: 2110, mc: 0.17 },
  C15: { kc11: 1820, mc: 0.22 },
  C45: { kc11: 1680, mc: 0.26 },
  '16MnCr5': { kc11: 2100, mc: 0.26 },
  '11SMnPb30': { kc11: 1200, mc: 0.18 },
  '42CrMo4': { kc11: 2500, mc: 0.26 },
  'GJL-150': { kc11: 950, mc: 0.21 },
  'GJL-200': { kc11: 1020, mc: 0.25 },
  AlMg3: { kc11: 780, mc: 0.23 },
  CuZn40Pb2: { kc11: 780, mc: 0.18 },
};
/** Korrekturfaktor C_1 für den Schneidstoff, RB S. 206 / TB S. 329. */
export const C1 = { HSS: 1.2, HM: 1.0, Keramik: 0.9 } as const;
export type Schneidstoff = keyof typeof C1;
export const C1_NAME: Record<Schneidstoff, string> = { HSS: 'Schnellarbeitsstahl', HM: 'Hartmetall', Keramik: 'Schneidkeramik' };
/** Korrekturfaktor C_2 für den Verschleiss: mit Abstumpfung 1,3, ohne 1,0. */
export const C2 = { stumpf: 1.3, scharf: 1.0 } as const;

/** Lastdrehzahlen eines Stufenrädergetriebes wie im Drehzahldiagramm RB S. 205 (geometrisch gestuft, Faktor ≈ 1,4). */
export const STUFEN = [90, 125, 180, 250, 355, 500, 710, 1000, 1400, 2000, 2800];
/** Übliche Eckenradien r_ε von Wendeschneidplatten in mm (RB S. 209, TB S. 323). */
export const RADIEN = [0.2, 0.4, 0.8, 1.2, 1.6];

const RAD = Math.PI / 180;

/** Drehzahl n in 1/min aus v_c in m/min und d in mm: n = v_c : (π · d). */
export const drehzahl = (vc: number, d: number) => (vc * 1000) / (Math.PI * d);
/** Schnittgeschwindigkeit v_c in m/min: v_c = π · d · n. */
export const schnittgeschw = (d: number, n: number) => (Math.PI * d * n) / 1000;
/** Mittlerer Durchmesser beim Quer-Plandrehen: d_m = (d + d_1) : 2. Vollzylinder: d_1 = 0. */
export const dMittel = (d: number, d1 = 0) => (d + d1) / 2;
/** Nächstliegende Stufe (RB S. 205: «die am nächsten liegende Drehzahl»). */
export const naechsteStufe = (n: number, stufen = STUFEN) => stufen.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
/** true, wenn die nächstliegende Stufe klar ist (Abstand zur zweitnächsten mindestens 15 % grösser). */
export const stufeKlar = (n: number, stufen = STUFEN) => {
  const ab = stufen.map((s) => Math.abs(s - n)).sort((a, b) => a - b);
  return ab[1] > ab[0] * 1.15 + 5;
};

/** Anzahl der Schnitte i = (d − d_1) : (2 · a_p), immer aufrunden. */
export const schnitte = (d: number, d1: number, ap: number) => Math.ceil((d - d1) / (2 * ap) - 1e-9);
/** Gleiche Zustellung bei i Schnitten: a_p = (d − d_1) : (2 · i). */
export const zustellung = (d: number, d1: number, i: number) => (d - d1) / (2 * i);

/** Spanungsquerschnitt A = a_p · f in mm². */
export const querschnitt = (ap: number, f: number) => ap * f;
/** Spanungsdicke h = f · sin κ in mm. */
export const spandicke = (f: number, kappa: number) => f * Math.sin(kappa * RAD);
/** Spanungsbreite b = a_p : sin κ in mm. */
export const spanbreite = (ap: number, kappa: number) => ap / Math.sin(kappa * RAD);
/** Spezifische Schnittkraft k_c = k_c1.1 : h^m_c in N/mm² (TB S. 311). */
export const kcAus = (kc11: number, mc: number, h: number) => kc11 / h ** mc;
export const kcWerkstoff = (w: string, h: number) => kcAus(KC[w].kc11, KC[w].mc, h);
/** Schnittkraft F_c = A · k_c · C_1 · C_2 in N. */
export const schnittkraft = (A: number, kc: number, c1 = 1, c2 = 1) => A * kc * c1 * c2;
/** Schnittleistung P_c = F_c · v_c in kW (v_c in m/min). */
export const leistung = (Fc: number, vc: number) => (Fc * vc) / 60 / 1000;
/** Antriebsleistung P_1 = P_c : η in kW. */
export const antrieb = (Pc: number, eta: number) => Pc / eta;
/** Zeitspanungsvolumen Q = a_p · f · v_c in cm³/min (TB S. 310). */
export const zeitspan = (ap: number, f: number, vc: number) => (ap * f * vc * 1000) / 1000;

/** Theoretische Rautiefe R_th ≈ f² : (8 · r_ε) in µm (f und r_ε in mm). */
export const rautiefe = (f: number, r: number) => ((f * f) / (8 * r)) * 1000;
/** Grösster Vorschub für eine Rautiefe R_th (µm): f = √(8 · r_ε · R_th). */
export const vorschubMax = (rth: number, r: number) => Math.sqrt(8 * r * (rth / 1000));
/** Kleinster Eckenradius für R_th (µm): r_ε = f² : (8 · R_th). */
export const radiusMin = (rth: number, f: number) => (f * f) / (8 * (rth / 1000));

/** Hauptnutzungszeit t_h = L · i : (n · f) in min. */
export const hauptzeit = (L: number, i: number, n: number, f: number) => (L * i) / (n * f);
/** CNC mit konstanter Schnittgeschwindigkeit (TB S. 331): t_h = π · d_m · (L · i) : (v_c · f). v_c in m/min, Masse in mm → min. */
export const hauptzeitVc = (dm: number, Li: number, vc: number, f: number) => (Math.PI * dm * Li) / (vc * 1000 * f);
/** Vorschubweg nach RB S. 210 Tabelle 1. */
export const weg = {
  /** Längs-Runddrehen ohne Ansatz: L = l + l_a + l_u */
  laengsOhne: (l: number, la: number, lu: number) => l + la + lu,
  /** Längs-Runddrehen mit Ansatz: L = l + l_a */
  laengsMit: (l: number, la: number) => l + la,
  /** Quer-Plandrehen Vollzylinder ohne Ansatz: L = d : 2 + l_a */
  planVoll: (d: number, la: number) => d / 2 + la,
  /** Quer-Plandrehen mit Ansatz: L = (d − d_1) : 2 + l_a */
  planAnsatz: (d: number, d1: number, la: number) => (d - d1) / 2 + la,
  /** Quer-Plandrehen Hohlzylinder: L = (d − d_1) : 2 + l_a + l_u */
  planHohl: (d: number, d1: number, la: number, lu: number) => (d - d1) / 2 + la + lu,
};
