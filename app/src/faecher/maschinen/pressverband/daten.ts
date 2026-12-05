// Daten und Rechenwege für «Pressverband und Nieten». Jeder Wert mit Quelle.
// Einheiten: α_l in 1/K (gleich 1/°C), ISO-Abmasse in µm, Durchmesser und Längen in mm.
//
// Quellen:
//   TB  = Tabellenbuch Metall, 48. Aufl., S. 51 «Längenänderung, Durchmesseränderung»: Δl = α_l · l_1 · Δt, Δd = α_l · d_1 · Δt
//   RB  = Rechenbuch Metall, 33. Aufl. 2020, S. 130–132 (Längenänderung), S. 123 (Flächenpressung), S. 290 (Querpressverbindung)
//   NA  = Normen-Auszug SNV 2018, S. 98–100 (Begriffe), Tab. 106/1 (Wellen), Tab. 107/1 (Bohrungen), S. 108, Tab. 112/1 und 112/2
//   KL  = Klausur 1 Maschinentechnik «Niet- und Pressverbindung» (2. Sem., 12.05.2026), Nr. 8 und Nr. 12

/** Längenausdehnungskoeffizienten α_l in 1/K. */
export const WERKSTOFF = {
  /** RB S. 131, Tabelle 1: Stahl, unlegiert 0,000 0119 */
  stahl: { name: 'Stahl, unlegiert', a: 0.0000119 },
  /** RB S. 131, Tabelle 1: Gusseisen 0,000 0105 */
  guss: { name: 'Gusseisen', a: 0.0000105 },
  /** RB S. 131, Tabelle 1: Aluminium 0,000 0238 */
  alu: { name: 'Aluminium', a: 0.0000238 },
  /** RB S. 131, Tabelle 1: CuZn-Legierung 0,000 0185 */
  cuzn: { name: 'CuZn-Legierung', a: 0.0000185 },
  /** KL Nr. 12: Stahl legiert 16,1 · 10⁻⁶ 1/K (Wert aus dem Tabellenbuch, in der Klausur als richtig bewertet) */
  legiert: { name: 'Stahl, legiert', a: 0.0000161 },
} as const;
export type Werkstoff = keyof typeof WERKSTOFF;

/** RB S. 132 Nr. 4: Rillenkugellager, α_l = 0,000 016 1/K (im Aufgabentext gegeben). */
export const ALPHA_WAELZLAGER = 0.000016;

/** α_l als Text mit Komma, z. B. «0,0000119». */
export const alphaText = (a: number) => a.toFixed(7).replace('.', ',');

// ---------- ISO-Abmasse ----------
export type Bereich = '6-10' | '10-18' | '18-30' | '30-50';
export const BEREICH_TEXT: Record<Bereich, string> = {
  '6-10': 'über 6 bis 10 mm',
  '10-18': 'über 10 bis 18 mm',
  '18-30': 'über 18 bis 30 mm',
  '30-50': 'über 30 bis 50 mm',
};
/** Nennmassbereich, «bis einschliesslich» (NA Tab. 106/1). */
export const bereich = (n: number): Bereich => (n <= 10 ? '6-10' : n <= 18 ? '10-18' : n <= 30 ? '18-30' : '30-50');

/** [unteres, oberes] Abmass in µm. Welle: [ei, es]. Bohrung: [EI, ES]. */
export type Abmass = readonly [number, number];
export type WelleKl = 'h6' | 'k6' | 'n6' | 'p6' | 'r6' | 's6';
export type BohrungKl = 'H7' | 'P7' | 'R7';

/** NA Tab. 106/1 «Abmasse der Wellen» (SN EN ISO 286-2), Werte in µm. */
export const WELLE: Record<Bereich, Record<WelleKl, Abmass>> = {
  '6-10': { h6: [-9, 0], k6: [1, 10], n6: [10, 19], p6: [15, 24], r6: [19, 28], s6: [23, 32] },
  '10-18': { h6: [-11, 0], k6: [1, 12], n6: [12, 23], p6: [18, 29], r6: [23, 34], s6: [28, 39] },
  '18-30': { h6: [-13, 0], k6: [2, 15], n6: [15, 28], p6: [22, 35], r6: [28, 41], s6: [35, 48] },
  '30-50': { h6: [-16, 0], k6: [2, 18], n6: [17, 33], p6: [26, 42], r6: [34, 50], s6: [43, 59] },
};

/** NA Tab. 107/1 «Abmasse der Bohrungen» (SN EN ISO 286-2), Werte in µm. */
export const BOHRUNG: Record<Bereich, Record<BohrungKl, Abmass>> = {
  '6-10': { H7: [0, 15], P7: [-24, -9], R7: [-28, -13] },
  '10-18': { H7: [0, 18], P7: [-29, -11], R7: [-34, -16] },
  '18-30': { H7: [0, 21], P7: [-35, -14], R7: [-41, -20] },
  '30-50': { H7: [0, 25], P7: [-42, -17], R7: [-50, -25] },
};

/** Abmass mit Vorzeichen als Text in µm: «+59», «−16», «0». */
export const su = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x));
/** Abmass in mm mit Vorzeichen: «+0,059», «0». */
export const smm = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + (Math.abs(x) / 1000).toFixed(3).replace('.', ','));

/**
 * Übermass in µm, wie in der Klausur als positive Zahl (Welle minus Bohrung).
 * NA S. 99 und RB S. 154 rechnen Bohrung minus Welle und schreiben das Übermass negativ.
 * g = Grösstübermass (Höchstübermass) = es − EI, k = Kleinstübermass (Mindestübermass) = ei − ES.
 */
export const uebermass = (B: Abmass, W: Abmass) => ({ g: W[1] - B[0], k: W[0] - B[1] });

/** Passtoleranz bei Übermasspassung (NA 2.9.3.20): Höchstübermass − Mindestübermass = T_Bohrung + T_Welle. */
export const passtoleranz = (B: Abmass, W: Abmass) => B[1] - B[0] + (W[1] - W[0]);

// ---------- Rechenwege ----------
/** Längen- oder Durchmesseränderung (TB S. 51, RB S. 130): Δl = α_l · l_1 · Δt. */
export const aenderung = (a: number, l1: number, dt: number) => a * l1 * dt;

/**
 * Fügetemperatur (KL Nr. 12): Δd = Ü_g + Fügespiel, Δt = Δd : (α_l · d_1), t_2 = t_1 ± Δt.
 * Alle Längen in mm. d_1 = Mass des Teils, das man erwärmt oder kühlt.
 */
export function fuegen(o: { d1: number; ug: number; spiel: number; a: number; t1: number; art: 'kuehlen' | 'erwaermen' }) {
  const dd = o.ug + o.spiel;
  const dt = dd / (o.a * o.d1);
  const t2 = o.art === 'kuehlen' ? o.t1 - dt : o.t1 + dt;
  return { dd, dt, t2 };
}

/** Flächenpressung am Niet (Lochleibung), RB S. 123: p = F : A mit A = d · s je Niet. */
export const lochleibung = (F: number, n: number, d: number, s: number) => F / (n * d * s);
