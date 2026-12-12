// Pneumatik im Code: Kolbenkraft, Luftverbrauch, Ventilbezeichnung und kleine Schaltpläne auswerten (Paket P52, 12.12.2026).
// Formelzeichen wie Rechenbuch Metall S. 95–100 und Tabellenbuch Metall S. 436–437:
//   F = p_e · A · η (wirksame Kolbenkraft), A = π · D² : 4 (RB: D, TB: d_1), Rückhub mit Ringfläche π · (D² − d²) : 4 (TB: d_2 Stange).
//   Q = A · s · n · (p_e + p_amb) : p_amb (einfachwirkend), Q ≈ 2 · A · s · n · (p_e + p_amb) : p_amb (doppeltwirkend);
//   mit Tabelle bzw. Diagramm: Q = q · s · n bzw. Q ≈ 2 · q · s · n.
// Die Logik der Schaltpläne (UND/ODER/NICHT) kommt aus steuerung/logik/logik.ts.
import { E, NICHT, ODER, UND, wert, type Ausdruck, type Belegung, type Bit } from '../logik/logik';

/** Luftdruck für Rechnungen (RB S. 95: p_amb ≈ 1 bar). */
export const P_AMB = 1;

/** Kreisfläche in cm² aus Durchmesser in mm. */
export const flaeche = (Dmm: number) => (Math.PI * (Dmm / 10) ** 2) / 4;
/** Kreisringfläche in cm² (Kolbenstangenseite) aus D und d in mm. */
export const ringflaeche = (Dmm: number, dmm: number) => (Math.PI * ((Dmm / 10) ** 2 - (dmm / 10) ** 2)) / 4;

/** Wirksame Kolbenkraft in N: p_e in bar, A in cm² (1 bar = 10 N/cm²). */
export const kolbenkraft = (pe: number, Acm2: number, eta: number) => pe * 10 * Acm2 * eta;
/** Theoretische Kolbenkraft F_th = p_e · A in N (Fachkunde S. 562). */
export const kraftTheorie = (pe: number, Acm2: number) => pe * 10 * Acm2;
/** Nötiger Überdruck in bar für eine Kraft F (N). */
export const druckFuer = (F: number, Acm2: number, eta: number) => F / (10 * Acm2 * eta);
/** Nötiger Kolbendurchmesser in mm für eine Kraft F (N). */
export const durchmesserFuer = (F: number, pe: number, eta: number) => Math.sqrt((4 * (F / (pe * 10 * eta))) / Math.PI) * 10;

/** Luftverbrauch Q in l/min (angesaugte Luft bei p_amb). A in cm², s in cm, n in 1/min. */
export function luftverbrauch(Acm2: number, scm: number, n: number, pe: number, dw = false, pamb = P_AMB) {
  return ((dw ? 2 : 1) * Acm2 * scm * n * (pe + pamb)) / pamb / 1000;
}
/** Luftverbrauch mit dem spezifischen Luftverbrauch q (l/cm): Q = q · s · n (doppeltwirkend ≈ 2 · q · s · n). */
export const luftverbrauchQ = (q: number, scm: number, n: number, dw = false) => (dw ? 2 : 1) * q * scm * n;

/** Rechenbuch Metall S. 99, Tabelle 1: spezifischer Luftverbrauch q in l je cm Hub, einfachwirkend. */
export const Q_TABELLE: Record<number, Record<number, number>> = {
  25: { 4: 0.024, 6: 0.033, 8: 0.043 },
  35: { 4: 0.047, 6: 0.066, 8: 0.084 },
  50: { 4: 0.096, 6: 0.134, 8: 0.172 },
  70: { 4: 0.19, 6: 0.26, 8: 0.34 },
  100: { 4: 0.383, 6: 0.54, 8: 0.69 },
};
export const Q_D = [25, 35, 50, 70, 100] as const;
export const Q_P = [4, 6, 8] as const;

/** Tabellenbuch Metall S. 436: Pneumatikzylinder (Auswahl), Kräfte bei p_e = 6 bar und η = 0,88. */
export const TB_ZYL: { d: number; stange: number; druckEW: number | null; druckDW: number; zugDW: number }[] = [
  { d: 12, stange: 6, druckEW: 50, druckDW: 58, zugDW: 54 },
  { d: 16, stange: 8, druckEW: 96, druckDW: 106, zugDW: 79 },
  { d: 20, stange: 8, druckEW: 151, druckDW: 164, zugDW: 137 },
  { d: 25, stange: 10, druckEW: 241, druckDW: 259, zugDW: 216 },
  { d: 32, stange: 12, druckEW: 375, druckDW: 422, zugDW: 364 },
  { d: 40, stange: 16, druckEW: 644, druckDW: 665, zugDW: 560 },
  { d: 50, stange: 20, druckEW: 968, druckDW: 1040, zugDW: 870 },
  { d: 63, stange: 20, druckEW: 1560, druckDW: 1650, zugDW: 1480 },
  { d: 80, stange: 25, druckEW: 2530, druckDW: 2660, zugDW: 2400 },
  { d: 100, stange: 25, druckEW: 4010, druckDW: 4150, zugDW: 3890 },
  { d: 125, stange: 32, druckEW: null, druckDW: 6480, zugDW: 6060 },
  { d: 160, stange: 40, druckEW: null, druckDW: 10600, zugDW: 9960 },
  { d: 200, stange: 40, druckEW: null, druckDW: 16600, zugDW: 15900 },
];
/** Normdurchmesser der Pneumatikzylinder (TB S. 436). */
export const NORM_D = TB_ZYL.map((z) => z.d);
/** Kleinster Normzylinder, dessen Kraft (bei p_e, η) mindestens F ist. */
export const normzylinder = (F: number, pe: number, eta: number, liste: readonly number[] = NORM_D) =>
  liste.find((d) => kolbenkraft(pe, flaeche(d), eta) >= F) ?? null;

// ---------- Wegeventile ----------

/** Anschlussbezeichnung (TB S. 429): Pneumatik mit Zahlen, Hydraulik mit Buchstaben. */
export const ANSCHLUSS: { rolle: string; pneu: string; hydr: string }[] = [
  { rolle: 'Zufluss, Druckanschluss', pneu: '1', hydr: 'P' },
  { rolle: 'Arbeitsanschlüsse', pneu: '2, 4, 6', hydr: 'A, B, C' },
  { rolle: 'Entlüftung, Abfluss', pneu: '3, 5, 7', hydr: 'R, S, T' },
  { rolle: 'Steueranschlüsse', pneu: '12, 14', hydr: 'X, Y, Z' },
];
/** Steueranschluss 12 verbindet 1 mit 2, Steueranschluss 14 verbindet 1 mit 4 (TB S. 429, Fussnote 4). */
export const steuerVerbindet = (st: 12 | 14) => [1, st % 10] as const;
/** Rolle eines pneumatischen Anschlusses nach seiner Zahl. */
export function rolle(n: number): 'Druck' | 'Arbeit' | 'Entlüftung' | 'Steuer' {
  if (n === 1) return 'Druck';
  if (n >= 10) return 'Steuer';
  return n % 2 === 0 ? 'Arbeit' : 'Entlüftung';
}

/** Ventiltypen mit Anschlüssen und Stellungen (Bezeichnung n/m: n Anschlüsse, m Schaltstellungen). */
export type VentilTyp = '2/2' | '3/2' | '3/3' | '4/2' | '4/3' | '5/2' | '5/3';
export const anschluesse = (t: VentilTyp) => Number(t.split('/')[0]);
export const stellungen = (t: VentilTyp) => Number(t.split('/')[1]);

// ---------- Kleine Schaltpläne auswerten ----------

/** Betätigung eines Signalventils (TB S. 429). */
export type Bet = 'druckknopf' | 'hebel' | 'pedal' | 'rolle' | 'rollhebel' | 'stoessel';
export const BET_NAME: Record<Bet, string> = {
  druckknopf: 'Druckknopf', hebel: 'Hebel', pedal: 'Pedal', rolle: 'Rollenstössel', rollhebel: 'Rollenhebel', stoessel: 'Stössel',
};

/** Signalventil (3/2-Wegeventil mit Federrückstellung). `offen`: Durchfluss-Ruhestellung (in Ruhe 1 → 2). */
export interface Signal { name: string; bet: Bet; offen?: boolean }

/** Schaltplan: Stellglied, Verknüpfung und Signalgeber. */
export interface Plan {
  /** Antrieb: einfach- oder doppeltwirkender Zylinder */
  zyl: 'ew' | 'dw';
  /**
   * Stellglied: 'direkt' = handbetätigtes 3/2-Ventil schaltet den EW-Zylinder direkt;
   * '32' = 3/2-Wegeventil, pneumatisch (12) mit Feder; '52f' = 5/2-Wegeventil, pneumatisch (14) mit Feder; '52i' = 5/2-Impulsventil (14 und 12).
   */
  stell: 'direkt' | '32' | '52f' | '52i';
  /** Verknüpfung der Signale am Steueranschluss 14 (bzw. 12 beim 3/2-Ventil) */
  logik: 'keine' | 'UND' | 'ODER';
  signale: Signal[];
  /** Rücksetzsignal am Anschluss 12 des Impulsventils */
  ruck?: Signal;
  /** Fehler im Plan: Arbeitsleitungen 2 und 4 vertauscht */
  vertauscht?: boolean;
}

/** Ausgang eines Signalventils: betätigt (1) oder nicht (0) → Luft an 2 (1) oder nicht (0). */
export const signalAus = (s: Signal, gedrueckt: Bit): Bit => (s.offen ? (gedrueckt ? 0 : 1) : gedrueckt);

/** Ausdruck für das Steuersignal (14 bzw. 12 beim 3/2-Ventil), Eingänge mit dem Namen der Signalventile. */
export function steuerAusdruck(p: Plan): Ausdruck {
  const sig = p.signale.map((s) => (s.offen ? NICHT(E(s.name)) : E(s.name)));
  if (sig.length === 1 || p.logik === 'keine') return sig[0];
  return p.logik === 'UND' ? UND(...sig) : ODER(...sig);
}

/** Steuersignal bei gegebenen Tasten (Name → 0/1). */
export const steuerSignal = (p: Plan, b: Belegung): Bit => wert(steuerAusdruck(p), b);

/**
 * Zustand des Zylinders nach dem Betätigen: 1 = ausgefahren, 0 = eingefahren.
 * `vorher`: Stellung vor dem Betätigen (nur beim Impulsventil wichtig, es speichert).
 * Beim Impulsventil mit Signal an 14 und 12 gleichzeitig (Signalüberschneidung) bleibt die alte Stellung.
 */
export function zylinderNach(p: Plan, b: Belegung, vorher: Bit = 0): Bit {
  const s14 = steuerSignal(p, b);
  let aus: Bit;
  if (p.stell === '52i') {
    const s12 = p.ruck ? signalAus(p.ruck, b[p.ruck.name] ?? 0) : 0;
    aus = s14 && !s12 ? 1 : s12 && !s14 ? 0 : vorher;
  } else aus = s14;
  return p.vertauscht && p.zyl === 'dw' ? ((1 - aus) as Bit) : aus;
}
