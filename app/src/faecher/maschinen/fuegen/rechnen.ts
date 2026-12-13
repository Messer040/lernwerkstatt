// Rechnungen und Tabellenwerte zum Kapitel «Fügen: Schweissen, Löten, Kleben» (Buchpaket P45, 11.12.2026).
// Quellen: Rechenbuch Metall S. 257–259 (Nahtquerschnitt, Elektrodenbedarf), S. 289 Nr. 4 (Lötverbindung);
// Fachkunde Metall S. 235–260; Tabellenbuch Metall S. 397–412 (Gasflaschen S. 400, 406–407, Löten S. 408–410,
// Kleben S. 411–412); Normen-Auszug S. 192–197. Werte aus Tabellen in eigener Form. Test: tests/fuegen-buch.test.ts.

const rad = (g: number) => (g * Math.PI) / 180;

// ---------------- Nahtquerschnitt (RB S. 257) ----------------
/** Kehlnaht (gleichschenklig, Öffnungswinkel α, meist 90°): A = a² · tan(α/2). Bei 90°: A = a². */
export const aKehl = (a: number, alpha = 90) => a * a * Math.tan(rad(alpha / 2));
/** V-Naht mit Nahtdicke t (≈ Blechdicke), Öffnungswinkel α und Spalt b (Zeichen nach TB S. 402): A = t² · tan(α/2) + t · b.
 *  Das Rechenbuch S. 257 schreibt a und s. */
export const aV = (t: number, alpha: number, b: number) => t * t * Math.tan(rad(alpha / 2)) + t * b;
/** I-Naht: Rechteck aus Spalt b und Dicke t (TB S. 402). */
export const aI = (b: number, t: number) => b * t;
/** X-Naht (Doppel-V-Naht), symmetrisch: zwei V-Hälften mit Höhe t/2, dazu der Spalt über die ganze Dicke. */
export const aX = (t: number, alpha: number, b: number) => 2 * (t / 2) ** 2 * Math.tan(rad(alpha / 2)) + t * b;
/** Volumen der Schweissnaht in mm³ (A in mm², L in mm, n Nähte). */
export const vNaht = (A: number, L: number, n = 1) => A * L * n;
/** Masse in g aus Volumen in mm³ und Dichte in g/cm³ (Stahl 7,85). */
export const masse = (V_mm3: number, rho = 7.85) => (V_mm3 / 1000) * rho;

// ---------------- Elektrodenbedarf (RB S. 257–258) ----------------
/** Stummelverlust beim Einspannen: ℓ_E = ℓ − 30 mm. */
export const STUMMEL = 30;
export const lE = (l: number) => l - STUMMEL;
/** Nutzbares Volumen einer Stabelektrode: V_E = π · d² / 4 · ℓ_E. */
export const vE = (d: number, l: number) => ((Math.PI * d * d) / 4) * lE(l);
/** Elektrodenbedarf, ungerundet: Z = V_S : V_E. */
export const zRoh = (VS: number, VE: number) => VS / VE;
/** Ganze Elektroden: immer aufrunden. Kleine Rundungsreste (z. B. 3,0000001) zählen nicht. */
export const aufrunden = (z: number) => Math.ceil(z - 1e-9);
/** Elektrodenbedarf aus Tabelle: Z = L · z_s (L in m, z_s in Stück/m). */
export const zTab = (L_m: number, zs: number) => L_m * zs;

export type Lage = { art: 'W' | 'F' | 'D' | ''; n: number; d: string; zs: number; m: number };
export type Zeile = { a: number; s?: number; lagen: Lage[]; mGes: number };
/** Rechenbuch S. 258, Tabelle 1 (Richtwerte, S355J0, 100 % Ausbringung, Elektroden 450 mm). Kehlnähte 90°. */
export const KEHL: Zeile[] = [
  { a: 3, lagen: [{ art: '', n: 1, d: '3,2 × 450', zs: 3.2, m: 80 }], mGes: 80 },
  { a: 4, lagen: [{ art: '', n: 1, d: '4 × 450', zs: 3.6, m: 140 }], mGes: 140 },
  { a: 5, lagen: [{ art: '', n: 3, d: '3,2 × 450', zs: 8.6, m: 215 }], mGes: 215 },
  { a: 6, lagen: [{ art: '', n: 3, d: '4 × 450', zs: 8, m: 310 }], mGes: 310 },
  { a: 8, lagen: [{ art: 'W', n: 1, d: '4 × 450', zs: 3, m: 120 }, { art: 'D', n: 2, d: '5 × 450', zs: 7, m: 430 }], mGes: 550 },
  { a: 10, lagen: [{ art: 'W', n: 1, d: '4 × 450', zs: 3, m: 120 }, { art: 'D', n: 4, d: '5 × 450', zs: 12.3, m: 745 }], mGes: 865 },
  { a: 12, lagen: [{ art: 'W', n: 1, d: '4 × 450', zs: 3, m: 120 }, { art: 'D', n: 4, d: '5 × 450', zs: 18.5, m: 1125 }], mGes: 1245 },
];
/** V-Nähte 60°, Nahtdicke ≈ Blechdicke (Rechenbuch S. 258). */
export const VNAHT: Zeile[] = [
  { a: 4, s: 1, lagen: [{ art: 'W', n: 1, d: '3,2 × 450', zs: 3, m: 75 }, { art: 'D', n: 1, d: '4 × 450', zs: 2, m: 80 }], mGes: 155 },
  { a: 5, s: 1.5, lagen: [{ art: 'W', n: 1, d: '3,2 × 450', zs: 4, m: 100 }, { art: 'D', n: 1, d: '4 × 450', zs: 2.9, m: 110 }], mGes: 210 },
  { a: 6, s: 2, lagen: [{ art: 'W', n: 1, d: '3,2 × 450', zs: 4, m: 100 }, { art: 'D', n: 2, d: '4 × 450', zs: 4.7, m: 185 }], mGes: 285 },
  { a: 8, s: 2, lagen: [{ art: 'W', n: 1, d: '3,2 × 450', zs: 4, m: 100 }, { art: 'F', n: 1, d: '4 × 450', zs: 3.7, m: 145 }, { art: 'D', n: 1, d: '5 × 450', zs: 3.5, m: 215 }], mGes: 460 },
  { a: 10, s: 2, lagen: [{ art: 'W', n: 1, d: '3,2 × 450', zs: 4, m: 100 }, { art: 'F', n: 1, d: '4 × 450', zs: 4, m: 195 }, { art: 'D', n: 1, d: '5 × 450', zs: 6.2, m: 380 }], mGes: 675 },
];
export const LAGE_NAME = { W: 'Wurzellage', F: 'Fülllage', D: 'Decklage', '': 'Lage' } as const;

// ---------------- Fügen allgemein (FK S. 236) ----------------
/** Reibungskraft bei n Reibflächen: F_R = μ · F_N · n. */
export const reibkraft = (mu: number, FN: number, n = 1) => mu * FN * n;

// ---------------- Gasflaschen (TB S. 400, 406–407; FK S. 256) ----------------
/** Gasvorrat in Litern (Normzustand ≈ 1 bar) aus Flaschenvolumen in l und Überdruck in bar: V_Gas ≈ V · p. */
export const gasVorrat = (V_l: number, p_bar: number) => V_l * p_bar;
/** Brenndauer in min aus Gasvorrat in l und Verbrauch Q in l/min. */
export const brenndauer = (V_gas_l: number, Q: number) => V_gas_l / Q;

export type GasId = 'sauerstoff' | 'acetylen' | 'wasserstoff' | 'argon' | 'helium' | 'arco2' | 'co2' | 'stickstoff';
export type Gas = { name: string; schulter: string; mantel: string; bisher: string; css: string; cssMantel: string; V: number[]; p: number[]; menge: string[]; brennbar: boolean };
/** Tabellenbuch S. 400 (DIN EN 1089-3) und S. 407. Farbe der Flaschenschulter ist verbindlich zur Erkennung, der Mantel nicht genormt. */
export const GASE: Record<GasId, Gas> = {
  sauerstoff: { name: 'Sauerstoff', schulter: 'weiss', mantel: 'grau', bisher: 'blau', css: '#fbfaf2', cssMantel: '#8a8e92', V: [40, 50], p: [150, 200], menge: ['6 m³', '10 m³'], brennbar: false },
  acetylen: { name: 'Acetylen', schulter: 'kastanienbraun', mantel: 'kastanienbraun', bisher: 'gelb', css: '#83462c', cssMantel: '#83462c', V: [40, 50], p: [19, 19], menge: ['8 kg', '10 kg'], brennbar: true },
  wasserstoff: { name: 'Wasserstoff', schulter: 'rot', mantel: 'rot', bisher: 'rot', css: '#c0141c', cssMantel: '#c0141c', V: [10, 50], p: [200, 200], menge: ['2 m³', '10 m³'], brennbar: true },
  argon: { name: 'Argon', schulter: 'dunkelgrün', mantel: 'grau', bisher: 'grau', css: '#0a7a45', cssMantel: '#8a8e92', V: [10, 50], p: [200, 200], menge: ['2 m³', '10 m³'], brennbar: false },
  helium: { name: 'Helium', schulter: 'braun', mantel: 'grau', bisher: 'grau', css: '#8a5f4a', cssMantel: '#8a8e92', V: [10, 50], p: [200, 200], menge: ['2 m³', '10 m³'], brennbar: false },
  arco2: { name: 'Argon-CO₂-Gemisch', schulter: 'leuchtend grün', mantel: 'grau', bisher: 'grau', css: '#4cb34a', cssMantel: '#8a8e92', V: [20, 50], p: [200, 200], menge: ['4 m³', '10 m³'], brennbar: false },
  co2: { name: 'Kohlendioxid', schulter: 'grau', mantel: 'grau', bisher: 'grau', css: '#8a8e92', cssMantel: '#8a8e92', V: [10, 50], p: [58, 58], menge: ['7,5 m³', '20 m³'], brennbar: false },
  stickstoff: { name: 'Stickstoff', schulter: 'schwarz', mantel: 'grau', bisher: 'dunkelgrün', css: '#111111', cssMantel: '#8a8e92', V: [40, 50], p: [150, 200], menge: ['6 m³', '10 m³'], brennbar: false },
};
/** Allgemeine Kennzeichenregel (TB S. 406): Farbe der Schulter nach der Hauptgefahr. */
export const REGEL = [
  { farbe: 'gelb', css: '#f7e53a', eig: 'giftig und/oder korrosiv', bsp: 'Ammoniak, Chlor' },
  { farbe: 'rot', css: '#c0141c', eig: 'entzündbar', bsp: 'Wasserstoff, Methan' },
  { farbe: 'hellblau', css: '#1a80c0', eig: 'oxidierend', bsp: 'Gemisch mit mehr als 23,5 % Sauerstoff' },
  { farbe: 'leuchtend grün', css: '#4cb34a', eig: 'inert (reaktionsträge)', bsp: 'Krypton, Neon, Schweissschutzgase' },
] as const;
/** Arbeitsdrücke beim Gasschmelzschweissen (FK S. 256). */
export const ARBEITSDRUCK = { sauerstoff: 2.5, acetylenMin: 0.25, acetylenMax: 0.5 };

// ---------------- Löten (FK S. 242–246, TB S. 408–410, NA S. 192–195) ----------------
/** Einteilung nach Arbeitstemperatur: unter 450 °C weich, über 450 °C hart, über 900 °C Hochtemperaturlöten. */
export const lotArt = (T: number) => (T > 900 ? 'Hochtemperaturlöten' : T > 450 ? 'Hartlöten' : 'Weichlöten');
/** Lötspalt aus Bohrung D und Rohr/Zapfen d (beide in mm): s = (D − d) : 2. */
export const spalt = (D: number, d: number) => Math.round(((D - d) / 2) * 1e6) / 1e6;
/** Richtwert für den Lötspalt (FK S. 243, NA S. 193): 0,05 … 0,2 mm. Über 0,25 mm (TB) bzw. 0,5 mm (NA): Lötfuge. */
export const SPALT_MIN = 0.05, SPALT_MAX = 0.2;
/** Scherspannung in einer Überlappnaht: τ = F : (b · l_ü). */
export const tau = (F: number, b: number, l: number) => F / (b * l);
/** Grösste sinnvolle Überlappung beim Löten (TB S. 410): l_ü max ≈ 5 · s. */
export const lUeMax = (s: number) => 5 * s;

// ---------------- Kleben (FK S. 240–241, TB S. 411–412) ----------------
/** Bruchkraft einer Überlappklebung: F = τ_B · b · l_ü. */
export const bruchkraft = (tauB: number, b: number, l: number) => tauB * b * l;
/** Nötige Überlappung: l_ü = F · ν : (τ_B · b). */
export const lNoetig = (F: number, nu: number, tauB: number, b: number) => (F * nu) / (tauB * b);
/** Überlappung beim Kleben von Blechen nach FK S. 240: etwa 5- bis 20-mal die Blechdicke. */
export const UEBERLAPP = { min: 5, max: 20 };

export type Klebstoff = { name: string; kurz: string; T: string; zeit: string; Tmax: number; tauB: string; tauMax: number; elast: 'gering' | 'vorhanden' };
/** Tabellenbuch S. 411 (Auszug, Richtwerte). Zugscherfestigkeit τ_B in N/mm². */
export const KLEBSTOFFE: Klebstoff[] = [
  { name: 'Methylmethacrylat', kurz: 'MMA', T: '0…30 °C', zeit: '1 h', Tmax: 80, tauB: '6…30', tauMax: 30, elast: 'gering' },
  { name: 'Epoxidharz', kurz: 'EP', T: '20…150 °C', zeit: '1 h…12 h', Tmax: 150, tauB: '10…35', tauMax: 35, elast: 'gering' },
  { name: 'Phenolharz', kurz: 'PF', T: '120…200 °C', zeit: '60 s', Tmax: 140, tauB: '20', tauMax: 20, elast: 'gering' },
  { name: 'Polyurethan', kurz: 'PUR', T: '50 °C', zeit: '> 24 h', Tmax: 40, tauB: '10…50', tauMax: 50, elast: 'vorhanden' },
  { name: 'Polyesterharz', kurz: 'UP', T: '25 °C', zeit: '1 h', Tmax: 170, tauB: '60', tauMax: 60, elast: 'gering' },
  { name: 'Polychloropren', kurz: 'CR', T: '50 °C', zeit: '1 h', Tmax: 110, tauB: '5', tauMax: 5, elast: 'vorhanden' },
  { name: 'Cyanacrylat', kurz: '', T: '20 °C', zeit: '40 s', Tmax: 120, tauB: '20…35', tauMax: 35, elast: 'gering' },
  { name: 'Schmelzklebstoff', kurz: '', T: '20 °C', zeit: '> 30 s', Tmax: 50, tauB: '2…5', tauMax: 5, elast: 'vorhanden' },
];

// ---------------- Schweissverfahren (FK S. 248, 260; TB S. 398) ----------------
/** Prozessnummern nach ISO 4063 (Auswahl, TB S. 398 / FK S. 248). */
export const PROZESS: [number, string][] = [
  [111, 'Lichtbogenhandschweissen'],
  [12, 'Unterpulverschweissen'],
  [131, 'Metall-Inertgasschweissen (MIG)'],
  [135, 'Metall-Aktivgasschweissen (MAG)'],
  [141, 'Wolfram-Inertgasschweissen (WIG)'],
  [15, 'Plasmaschweissen'],
  [21, 'Punktschweissen'],
  [22, 'Rollennahtschweissen'],
  [23, 'Buckelschweissen'],
  [311, 'Gasschweissen mit Sauerstoff-Acetylen-Flamme'],
  [42, 'Reibschweissen'],
  [51, 'Elektronenstrahlschweissen'],
  [52, 'Laserstrahlschweissen'],
  [78, 'Bolzenschweissen'],
];
/** Schweisspositionen nach ISO 6947 (TB S. 398). */
export const POSITION: [string, string][] = [
  ['PA', 'Wannenposition'],
  ['PB', 'Horizontalposition'],
  ['PC', 'Querposition'],
  ['PD', 'Horizontal-Überkopfposition'],
  ['PE', 'Überkopfposition'],
  ['PF', 'Steigposition'],
  ['PG', 'Fallposition'],
];
/** Mindeststreckgrenze aus der Kennziffer im Elektroden- bzw. Drahtkurzzeichen: R_e = 10 · Kennziffer (TB S. 399, 401). */
export const reAusKennziffer = (k: number) => 10 * k;
/** Leerlaufspannungen der Schweissstromquelle in V, höchstens (FK S. 250). */
export const LEERLAUF = { normal: { dc: 113, ac: 80 }, eng: { dc: 100, ac: 42 } };
