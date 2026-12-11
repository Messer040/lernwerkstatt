// Rechnen an Schraubenverbindungen (Buchpaket P35, 11.12.2026). Alle Resultate der Aufgaben kommen von hier
// (geprüft in tests/schrauben-buch.test.ts an den Buchbeispielen).
// Formelzeichen wie Rechenbuch Metall (RB) S. 183–186: F_B Betriebskraft, S Spannungsquerschnitt, σ_v Vorspannung,
// ν Sicherheit, μ Reibungszahl, F_V Vorspannkraft, M_A Anziehdrehmoment, F_H Handkraft, ℓ Schlüsselradius.
// Andere Schreibweisen: Tabellenbuch (TB) S. 230 F_A statt F_B; Fachkunde (FK) S. 433 A_s statt S, S. 436 F_1 · l.

export type Gewinde = 4 | 5 | 6 | 8 | 10 | 12 | 16 | 20 | 24;
export type Klasse = '4.6' | '4.8' | '5.6' | '5.8' | '6.8' | '8.8' | '9.8' | '10.9' | '12.9';
export const KLASSEN: Klasse[] = ['4.6', '4.8', '5.6', '5.8', '6.8', '8.8', '9.8', '10.9', '12.9'];

/** Gewinde als Text: «M10». */
export const mText = (d: number) => `M${d}`;

/**
 * Regelgewinde (TB S. 214): Steigung P, Flanken-⌀ d_2, Kern-⌀ d_3, Spannungsquerschnitt S in mm².
 * S für M5 bis M16 auch RB S. 184, Tabelle 1 (gleiche Werte).
 */
export const REGEL: Record<Gewinde, { P: number; d2: number; d3: number; S: number }> = {
  4: { P: 0.7, d2: 3.55, d3: 3.14, S: 8.78 },
  5: { P: 0.8, d2: 4.48, d3: 4.02, S: 14.2 },
  6: { P: 1, d2: 5.35, d3: 4.77, S: 20.1 },
  8: { P: 1.25, d2: 7.19, d3: 6.47, S: 36.6 },
  10: { P: 1.5, d2: 9.03, d3: 8.16, S: 58 },
  12: { P: 1.75, d2: 10.86, d3: 9.85, S: 84.3 },
  16: { P: 2, d2: 14.7, d3: 13.55, S: 157 },
  20: { P: 2.5, d2: 18.38, d3: 16.93, S: 245 },
  24: { P: 3, d2: 22.05, d3: 20.32, S: 353 },
};

/** Gewinde der RB-Tabelle S. 184 (Auswahl nach S). */
export const RB_GEWINDE: Gewinde[] = [5, 6, 8, 10, 12, 16];
/** Gewinde mit S aus TB S. 214 (grössere Auswahl). */
export const TB_GEWINDE: Gewinde[] = [4, 5, 6, 8, 10, 12, 16, 20, 24];

/** Spannungsquerschnitt aus d_2 und d_3: S = π/4 · ((d_2 + d_3) : 2)² (TB S. 214). */
export const sAusD = (d2: number, d3: number) => (Math.PI / 4) * ((d2 + d3) / 2) ** 2;

/** Kleinstes Gewinde der Liste mit S ≥ S_erf. Gibt null, wenn keines reicht. */
export function gewindeFuerS(Serf: number, liste: Gewinde[] = RB_GEWINDE): Gewinde | null {
  for (const d of liste) if (REGEL[d].S >= Serf - 1e-9) return d;
  return null;
}

// ---------- Festigkeitsklasse ----------
/** Ziffern der Festigkeitsklasse: 8.8 → [8, 8], 10.9 → [10, 9]. */
export const ziffern = (k: Klasse): [number, number] => {
  const [a, b] = k.split('.').map(Number);
  return [a, b];
};
/** Zugfestigkeit R_m = Z_1 · 100 (RB S. 183, FK S. 433). */
export const rm = (k: Klasse) => ziffern(k)[0] * 100;
/** Streckgrenze R_e = Z_1 · Z_2 · 10 (RB S. 183, FK S. 433). */
export const re = (k: Klasse) => ziffern(k)[0] * ziffern(k)[1] * 10;
/** Festigkeitsklasse der passenden Mutter (FK S. 433, Tabelle 2): 8.8 → 8. */
export const mutterKlasse = (k: Klasse) => ziffern(k)[0];

// ---------- Montage ohne Kontrolle des Anziehdrehmoments ----------
/** Vorspannung σ_v (Erfahrungswert): RB S. 183, Tabelle 1 (M5–M12), TB S. 230 (M4–M20). */
export function sigmaV(d: Gewinde): number {
  if (d <= 6) return 350;
  if (d <= 12) return 280;
  return 180;
}
/** Verwendbare Festigkeitsklassen (RB S. 183, Tabelle 1): M5, M6 nur 8.8; M8–M12 6.8 und 8.8. */
export const klassenRB = (d: Gewinde): Klasse[] => (d <= 6 ? ['8.8'] : ['6.8', '8.8']);
/** Mindest-Streckgrenze R_e min = 1,5 · σ_v (RB S. 183; TB S. 230: R_e erf ≥ 1,5 · σ_v). */
export const reMin = (sv: number) => 1.5 * sv;
/** Erfahrungswerte der Vorspannkraft F_v beim Anziehen von Hand (TB S. 230). */
export const FV_HAND: Partial<Record<Gewinde, number>> = { 4: 3000, 6: 7000, 8: 10000, 10: 16000, 12: 23000, 16: 28000, 20: 44000 };

/** Sicherheit bei Schrauben mit Betriebskraft (RB S. 184, TB S. 230): ν = 2,5. */
export const NU_B = 2.5;
/** Zulässige Spannung σ_zul = R_e : ν. */
export const sigmaZul = (Re: number, nu: number) => Re / nu;
/** Spannungsquerschnitt S = F_B : σ_zul. */
export const sErf = (FB: number, szul: number) => FB / szul;

// ---------- Montage mit kontrolliertem Anziehdrehmoment ----------
/**
 * Vorspannkräfte F_V in N und Anziehdrehmomente M_A in N·m für Schaftschrauben, leicht geölt (μ = 0,12).
 * RB S. 185, Tabelle 1 (M8–M16, 8.8 und 10.9) und FK S. 436, Tabelle 1 (dazu 12.9, M20, M24, μ = 0,08 und 0,14).
 * Hinweis: TB S. 232 (VDI 2230, 2015) hat etwas andere Werte, z. B. M8 – 8.8: F_V = 18,6 kN, M_A = 24,6 N·m.
 */
export const TAB: Record<8 | 10 | 12 | 16 | 20 | 24, Record<'8.8' | '10.9' | '12.9', { FV: number; MA: number }>> = {
  8: { '8.8': { FV: 17200, MA: 23.1 }, '10.9': { FV: 25200, MA: 34 }, '12.9': { FV: 29500, MA: 39.6 } },
  10: { '8.8': { FV: 27300, MA: 46 }, '10.9': { FV: 40200, MA: 68 }, '12.9': { FV: 47000, MA: 80 } },
  12: { '8.8': { FV: 39900, MA: 80 }, '10.9': { FV: 58500, MA: 117 }, '12.9': { FV: 68500, MA: 137 } },
  16: { '8.8': { FV: 75300, MA: 194 }, '10.9': { FV: 111000, MA: 285 }, '12.9': { FV: 130000, MA: 333 } },
  20: { '8.8': { FV: 121000, MA: 391 }, '10.9': { FV: 173000, MA: 557 }, '12.9': { FV: 202000, MA: 653 } },
  24: { '8.8': { FV: 175000, MA: 675 }, '10.9': { FV: 250000, MA: 960 }, '12.9': { FV: 291000, MA: 1125 } },
};
export type TabGewinde = keyof typeof TAB;
export const TAB_GEWINDE: TabGewinde[] = [8, 10, 12, 16, 20, 24];
/** Gewinde der RB-Tabelle S. 185 (nur 8.8 und 10.9). */
export const RB185_GEWINDE: TabGewinde[] = [8, 10, 12, 16];

/** Kleinstes Gewinde mit F_V (Tabelle, μ = 0,12) ≥ F_erf. */
export function gewindeFuerFV(Ferf: number, kl: '8.8' | '10.9' | '12.9', liste: TabGewinde[] = RB185_GEWINDE): TabGewinde | null {
  for (const d of liste) if (TAB[d][kl].FV >= Ferf - 1e-9) return d;
  return null;
}

/** Auflagedurchmesser d_w in mm (RB S. 185, Tabelle 2): Sechskantschraube ISO 4014 und Zylinderschraube ISO 4762. */
export const DW: Record<'sechskant' | 'zylinder', Record<8 | 10 | 12 | 16, number>> = {
  sechskant: { 8: 11.6, 10: 14.6, 12: 16.6, 16: 22 },
  zylinder: { 8: 13, 10: 16, 12: 18, 16: 24 },
};
/** Durchgangsbohrung d_h in mm (RB S. 185, Tabelle 3). */
export const DH: Record<'fein' | 'mittel', Record<8 | 10 | 12 | 16, number>> = {
  fein: { 8: 8.4, 10: 10.5, 12: 13, 16: 17 },
  mittel: { 8: 9, 10: 11, 12: 13.5, 16: 17.5 },
};

/** Auflagefläche A = π/4 · (d_w² − d_h²). */
export const auflage = (dw: number, dh: number) => (Math.PI / 4) * (dw * dw - dh * dh);
/** Flächenpressung p = F_V : A. */
export const pressung = (FV: number, A: number) => FV / A;
/** Zulässige Flächenpressung an der Kopfauflage p_zul = 1,2 · R_e (RB S. 185). */
export const pZul = (ReBauteil: number) => 1.2 * ReBauteil;

/** Erforderliche Vorspannkraft (alle Schrauben zusammen) F_V erf = ν · F_Q : μ (TB S. 230). */
export const fvErf = (FQ: number, nu: number, mu: number) => (nu * FQ) / mu;
/** Übertragbares Drehmoment einer Scheibenkupplung (RB S. 185): M = n · F_V · μ : ν · r (r in m → N·m). */
export const kupplungM = (n: number, FV: number, mu: number, nu: number, r_m: number) => ((n * FV * mu) / nu) * r_m;
/** Umfangskraft je Schraube bei einer Kupplung (TB S. 230): F_B = M_K : (n · d/2). */
export const fbKupplung = (MK: number, n: number, d_m: number) => MK / (n * (d_m / 2));

/** Anziehdrehmoment von Hand: M_A = F_H · ℓ (RB S. 183; FK S. 436: M_A = F_1 · l). ℓ in m. */
export const maHand = (FH: number, l_m: number) => FH * l_m;

/** Vorspannkraft mit Reibung (FK S. 437): F_V = M_A · 2 · π : P · η. M_A in N·mm, P in mm. */
export const fvAusMA = (MA_Nmm: number, P: number, eta: number) => ((MA_Nmm * 2 * Math.PI) / P) * eta;
/** Anziehdrehmoment (FK S. 437): M_A = F_V · P : (2 · π · η). Ergebnis in N·mm. */
export const maAusFV = (FV: number, P: number, eta: number) => (FV * P) / (2 * Math.PI * eta);

/** Zugspannung im Spannungsquerschnitt σ_z = F_V : S. */
export const sigmaZ = (F: number, S: number) => F / S;

// ---------- Anziehdrehmoment nach VDI 2230 (TB S. 231) ----------
export const GRAD = 180 / Math.PI;
/** Steigungswinkel φ in Grad: tan φ = P : (π · d_2). */
export const steigungswinkel = (P: number, d2: number) => Math.atan(P / (Math.PI * d2)) * GRAD;
/** Reibungswinkel ρ' im Gewinde in Grad: tan ρ' = μ_G : cos(60°/2). */
export const reibwinkel = (muG: number) => Math.atan(muG / Math.cos(Math.PI / 6)) * GRAD;
/** Wirksamer Reibungsdurchmesser der Kopfauflage bei Sechskantschrauben: d_K ≈ 2 · 0,65 · d = 1,3 · d. */
export const dK = (d: number) => 1.3 * d;
/** M_A = F_V · ½ · [d_2 · tan(φ + ρ') + μ_K · d_K]. F_V in N, Längen in mm, Ergebnis in N·mm. */
export function maVDI(FV: number, d2: number, phi: number, rho: number, muK: number, dk: number) {
  return FV * 0.5 * (d2 * Math.tan((phi + rho) / GRAD) + muK * dk);
}

// ---------- Selbsthemmung (FK S. 428) ----------
/** Hangabtriebskraft F_H = F_S · sin α, Normalkraft F_N = F_S · cos α, Reibungskraft F_R = μ · F_N. */
export function schiefeEbene(FS: number, alphaGrad: number, mu: number) {
  const a = alphaGrad / GRAD;
  const FH = FS * Math.sin(a), FN = FS * Math.cos(a);
  return { FH, FN, FR: mu * FN, haelt: FH < mu * FN };
}

// ---------- Gestaltung (NA S. 246–248) ----------
/** Fall nach Normen-Auszug Fig. 248/1 aus dem Klemmlängenverhältnis L_k : d. */
export function klemmFall(Lk: number, d: number): 'kurz' | 'mittel' | 'lang' {
  const x = Lk / d;
  if (x < 2) return 'kurz';
  if (x < 5) return 'mittel';
  return 'lang';
}
