// Buchdaten für das Kapitel «Zeichnungsgrundlagen» (Heilige Bibliothek: Werte und Begriffe genau wie im Buch).
// NA = Normen-Auszug SNV/Swissmem 2018 (16. Aufl.), TB = Tabellenbuch Metall (48. Aufl.). Seite = gedruckte Buchseite.
// Nur Werte, die im Buch stehen. Gerechnete Werte (Massstab, Linienelemente, Stufensprung) rechnen die Aufgaben selbst.

// ---------------------------------------------------------------- Formate
export type FormatId = 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6';
export const FORMAT_IDS: FormatId[] = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'];

/**
 * Formate Reihe A in mm: k × l = beschnittenes Blatt (kurze × lange Seite), zk × zl = Zeichenfläche.
 * NA S. 44, Tab. 44/1 (A0–A4, SN EN ISO 5457). TB S. 66 (gleiche Werte, dazu A5 und A6 ohne Zeichenfläche).
 */
export const FORMATE: Record<FormatId, { k: number; l: number; zk?: number; zl?: number }> = {
  A0: { k: 841, l: 1189, zk: 821, zl: 1159 },
  A1: { k: 594, l: 841, zk: 574, zl: 811 },
  A2: { k: 420, l: 594, zk: 400, zl: 564 },
  A3: { k: 297, l: 420, zk: 277, zl: 390 },
  A4: { k: 210, l: 297, zk: 180, zl: 277 },
  A5: { k: 148, l: 210 },
  A6: { k: 105, l: 148 },
};
/** Nummer des Formats (A0 = 0 … A6 = 6). */
export const fNr = (f: FormatId) => Number(f.slice(1));

// ---------------------------------------------------------------- Massstäbe
/** NA S. 44, Tab. 44/2 (SN ISO 5455): Vergrösserungen n : 1. */
export const M_VERGR = [50, 20, 10, 5, 2];
/** NA S. 44, Tab. 44/2: Verkleinerungen 1 : n. TB S. 65 hat zusätzlich 1 : 2000, 1 : 5000, 1 : 10 000. */
export const M_VERKL = [2, 5, 10, 20, 50, 100, 200, 500, 1000];
export const M_VERKL_TB = [...M_VERKL, 2000, 5000, 10000];
/** Massstab als Zahl: 5:1 → 5, 1:5 → 0,2. */
export type Massstab = { z: number; n: number };
export const mWert = (m: Massstab) => m.z / m.n;
export const mText = (m: Massstab) => `${m.z} : ${m.n}`;
/** Alle genormten Massstäbe aus NA Tab. 44/2, vom grössten zum kleinsten. */
export const MASSSTAEBE: Massstab[] = [...M_VERGR.map((z) => ({ z, n: 1 })), { z: 1, n: 1 }, ...M_VERKL.map((n) => ({ z: 1, n }))];

// ---------------------------------------------------------------- Linien
export type LinieId = '01.1' | 'freihand' | 'zickzack' | '01.2' | '02.1' | '02.2' | '04.1' | '04.2' | '05.1' | 'punkt';
export type Muster = 'voll' | 'freihand' | 'zickzack' | 'strich' | 'strichpunkt' | 'zweipunkt' | 'punkt';
export interface Linie {
  /** Benennung wie TB S. 68 (Kurzform ohne «(langer Strich)»), Schreibweise «Strichpunktlinie» nach NA (TB: Strich-Punktlinie) */
  name: string;
  /** ISO-Nummer (DIN ISO 128-24). Freihand- und Zickzacklinie gehören zu 01.1. */
  nr: string;
  breit: boolean;
  muster: Muster;
  /** Linienart-Buchstabe im NA, Tab. 22/1 der gedruckten Ausgabe (Foto 11.12.): A, B, C, D, F, G, H, J, K. Kein E. */
  na?: string;
  /** Anwendungsbeispiele, TB S. 68 (Auswahl, Wortlaut gekürzt) */
  anw: string[];
}
/** TB S. 68 «Linien in Zeichnungen der mechanischen Technik» (DIN ISO 128-24), NA S. 40–41 (Tab. 40/1, Rangordnung). */
export const LINIEN: Record<LinieId, Linie> = {
  '01.1': {
    name: 'Volllinie, schmal', nr: '01.1', breit: false, muster: 'voll', na: 'B',
    anw: ['Mass- und Masshilfslinien', 'Hinweis- und Bezugslinien', 'Gewindegrund', 'Schraffuren', 'kurze Mittellinien', 'Lichtkanten bei Durchdringungen',
      'Diagonalkreuze zur Kennzeichnung ebener Flächen', 'Umrahmungen von Einzelheiten', 'Umrisse eingeklappter Schnitte', 'Ursprungskreise und Masslinienbegrenzungen'],
  },
  freihand: {
    name: 'Freihandlinie, schmal', nr: '01.1', breit: false, muster: 'freihand', na: 'C',
    anw: ['Begrenzung von Teilansichten und Teilschnitten, vorzugsweise von Hand gezeichnet'],
  },
  zickzack: {
    name: 'Zickzacklinie, schmal', nr: '01.1', breit: false, muster: 'zickzack', na: 'D',
    anw: ['Begrenzung von Teilansichten und Teilschnitten, vorzugsweise mit CAD gezeichnet'],
  },
  '01.2': {
    name: 'Volllinie, breit', nr: '01.2', breit: true, muster: 'voll', na: 'A',
    anw: ['sichtbare Kanten und Umrisse', 'Gewindespitzen', 'Grenze der nutzbaren Gewindelänge', 'Schnittpfeillinien', 'Oberflächenstrukturen (z. B. Rändel)'],
  },
  '02.1': { name: 'Strichlinie, schmal', nr: '02.1', breit: false, muster: 'strich', na: 'F', anw: ['verdeckte Kanten', 'verdeckte Umrisse'] },
  '02.2': { name: 'Strichlinie, breit', nr: '02.2', breit: true, muster: 'strich', anw: ['Bereiche mit zulässiger Oberflächenbehandlung (z. B. Wärmebehandlung)'] },
  '04.1': { name: 'Strichpunktlinie, schmal', nr: '04.1', breit: false, muster: 'strichpunkt', na: 'G', anw: ['Mittellinien', 'Symmetrielinien', 'Teilkreise bei Verzahnungen', 'Lochkreise'] },
  '04.2': {
    name: 'Strichpunktlinie, breit', nr: '04.2', breit: true, muster: 'strichpunkt', na: 'H',
    anw: ['Kennzeichnung von Schnittebenen', 'Bereiche mit (begrenzter) geforderter Oberflächenbehandlung (z. B. Wärmebehandlung)'],
  },
  '05.1': {
    name: 'Strich-Zweipunktlinie, schmal', nr: '05.1', breit: false, muster: 'zweipunkt', na: 'J',
    anw: ['Umrisse benachbarter Teile', 'Endstellungen beweglicher Teile', 'Schwerlinien', 'Umrisse vor der Formgebung', 'Teile vor der Schnittebene', 'Projizierte Toleranzzone'],
  },
  // Nur im Normen-Auszug (Tab. 22/1 gedruckt): Punktlinie breit, ISO Nr. 07.2, Breite 0,5 / 0,7 mm.
  punkt: { name: 'Punktlinie, breit', nr: '07.2', breit: true, muster: 'punkt', na: 'K', anw: ['Bereiche, in denen eine Wärmebehandlung nicht zulässig ist'] },
};
export const LINIE_IDS = Object.keys(LINIEN) as LinieId[];
/** Nahe Verwandte (für falsche Antworten aus der gleichen Familie). */
export const LINIE_NAH: Record<LinieId, LinieId[]> = {
  '01.1': ['01.2', '02.1', '04.1'],
  freihand: ['zickzack', '01.1', '05.1'],
  zickzack: ['freihand', '01.1', '02.1'],
  '01.2': ['01.1', '02.2', '04.2'],
  '02.1': ['02.2', '01.1', '04.1'],
  '02.2': ['02.1', '04.2', '01.2'],
  '04.1': ['04.2', '05.1', '02.1'],
  '04.2': ['04.1', '02.2', '01.2'],
  '05.1': ['04.1', '02.1', '01.1'],
  punkt: ['02.2', '04.2', '02.1'],
};

/** Empfohlene Linienbreiten in mm, NA S. 40, Tab. 40/1. */
export const BREITE = { breit: { klein: 0.5, gross: 0.7 }, schmal: { klein: 0.25, gross: 0.35 } } as const;
/** «klein» = A4/A3/A2, «gross» = A1/A0 (NA Tab. 40/1). */
export const formatGruppe = (f: FormatId) => (fNr(f) <= 1 ? 'gross' : 'klein');

/** Liniengruppen, TB S. 69 (DIN ISO 128-24): Gruppe, breite Linien, schmale Linien, Mass- und Toleranzangaben/grafische Sinnbilder. */
export const LINIENGRUPPEN: { g: number; breit: number; schmal: number; mass: number }[] = [
  { g: 0.25, breit: 0.25, schmal: 0.13, mass: 0.18 },
  { g: 0.35, breit: 0.35, schmal: 0.18, mass: 0.25 },
  { g: 0.5, breit: 0.5, schmal: 0.25, mass: 0.35 },
  { g: 0.7, breit: 0.7, schmal: 0.35, mass: 0.5 },
  { g: 1, breit: 1, schmal: 0.5, mass: 0.7 },
  { g: 1.4, breit: 1.4, schmal: 0.7, mass: 1 },
  { g: 2, breit: 2, schmal: 1, mass: 1.4 },
];

/** Längen von Linienelementen als Vielfaches der Linienbreite d, TB S. 68 (DIN EN ISO 128-20). Punkte: < 0,5 · d. */
export const ELEMENT = { langerStrich: 24, strich: 12, luecke: 3, punkt: 0.5 } as const;

/** Linienabstand mindestens 2 × Linienbreite, aber mindestens 0,7 mm. NA S. 40. */
export const ABSTAND_FAKTOR = 2, ABSTAND_MIN = 0.7;

/** Rangordnung sich überdeckender Linien, NA S. 41 (ISO 128-24). */
export const RANG: { was: string; l: LinieId }[] = [
  { was: 'sichtbare Kanten und Umrisse', l: '01.2' },
  { was: 'verdeckte Kanten und Umrisse', l: '02.1' },
  { was: 'Kennzeichnung der Schnittebenen', l: '04.2' },
  { was: 'Mittellinien und Symmetrielinien', l: '04.1' },
  { was: 'Schwerpunktlinien', l: '05.1' },
  { was: 'Hilfslinien', l: '01.1' },
];

// ---------------------------------------------------------------- Schrift
/** Schrifthöhen h (Nennmasse) in mm, TB S. 64. NA Tab. 42/1 beginnt bei 2,5. */
export const SCHRIFT_H = [1.8, 2.5, 3.5, 5, 7, 10, 14, 20];
/** NA S. 42, Tab. 42/1 Schriftform Typ B: h, Buchstabenabstand a, Zeilenabstand min. b, Kleinbuchstaben c, Linienbreite d (mm). */
export const SCHRIFT_B: { h: number; a: number; b: number; c: number; d: number }[] = [
  { h: 2.5, a: 0.5, b: 3.5, c: 1.8, d: 0.25 },
  { h: 3.5, a: 0.7, b: 5, c: 2.5, d: 0.35 },
  { h: 5, a: 1, b: 7, c: 3.5, d: 0.5 },
  { h: 7, a: 1.4, b: 10, c: 5, d: 0.7 },
  { h: 10, a: 2, b: 14, c: 7, d: 1 },
  { h: 14, a: 2.8, b: 20, c: 10, d: 1.4 },
  { h: 20, a: 4, b: 28, c: 14, d: 2 },
];
/** Linienbreite d der Schrift: Form A = h/14 (schmal, «Engschrift»), Form B = h/10 (normal). NA S. 42, TB S. 64. */
export const SCHRIFT_TEILER = { A: 14, B: 10 } as const;
/** Kleinste Schrifthöhe 3,5 mm, für Indexangaben 2,5 mm. NA S. 42. */
export const H_MIN = 3.5, H_INDEX = 2.5;

/** Griechisches Alphabet, TB S. 64 (Namen wie im Buch). */
export const GRIECHISCH: { g: string; k: string; name: string }[] = [
  { g: 'Α', k: 'α', name: 'Alpha' }, { g: 'Β', k: 'β', name: 'Beta' }, { g: 'Γ', k: 'γ', name: 'Gamma' }, { g: 'Δ', k: 'δ', name: 'Delta' },
  { g: 'Ε', k: 'ε', name: 'Epsilon' }, { g: 'Ζ', k: 'ζ', name: 'Zeta' }, { g: 'Η', k: 'η', name: 'Eta' }, { g: 'Θ', k: 'θ', name: 'Theta' },
  { g: 'Ι', k: 'ι', name: 'Jota' }, { g: 'Κ', k: 'κ', name: 'Kappa' }, { g: 'Λ', k: 'λ', name: 'Lambda' }, { g: 'Μ', k: 'μ', name: 'Mü' },
  { g: 'Ν', k: 'ν', name: 'Nü' }, { g: 'Ξ', k: 'ξ', name: 'Ksi' }, { g: 'Ο', k: 'ο', name: 'Omikron' }, { g: 'Π', k: 'π', name: 'Pi' },
  { g: 'Ρ', k: 'ρ', name: 'Rho' }, { g: 'Σ', k: 'σ', name: 'Sigma' }, { g: 'Τ', k: 'τ', name: 'Tau' }, { g: 'Υ', k: 'υ', name: 'Ypsilon' },
  { g: 'Φ', k: 'φ', name: 'Phi' }, { g: 'Χ', k: 'χ', name: 'Chi' }, { g: 'Ψ', k: 'ψ', name: 'Psi' }, { g: 'Ω', k: 'ω', name: 'Omega' },
];

/** Römische Ziffern, Regeln nach TB S. 64 (I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000; 4 = IV, 9 = IX, 40 = XL, 90 = XC, 400 = CD, 900 = CM). */
export function roemisch(n: number): string {
  const W: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [w, z] of W) while (n >= w) { s += z; n -= w; }
  return s;
}

// ---------------------------------------------------------------- Schriftfeld
/** Datenfelder in Schriftfeldern, TB S. 66 (DIN EN ISO 7200). max = Höchstzahl der Zeichen (null = nicht festgelegt). */
export const FELDER: { nr: number; name: string; max: number | null; pflicht: boolean }[] = [
  { nr: 1, name: 'Eigentümer der Zeichnung', max: null, pflicht: true },
  { nr: 2, name: 'Titel (Zeichnungsname)', max: 25, pflicht: true },
  { nr: 3, name: 'Zusätzlicher Titel', max: 25, pflicht: false },
  { nr: 4, name: 'Sachnummer', max: 16, pflicht: true },
  { nr: 5, name: 'Änderungsindex', max: 2, pflicht: false },
  { nr: 6, name: 'Ausgabedatum der Zeichnung', max: 10, pflicht: true },
  { nr: 7, name: 'Sprachenzeichen', max: 4, pflicht: false },
  { nr: 8, name: 'Blatt-Nummer und Anzahl der Blätter', max: 4, pflicht: false },
  { nr: 9, name: 'Dokumentenart', max: 30, pflicht: true },
  { nr: 10, name: 'Dokumentenstatus', max: 20, pflicht: false },
  { nr: 11, name: 'Verantwortliche Abteilung', max: 10, pflicht: false },
  { nr: 12, name: 'Technische Referenz', max: 20, pflicht: false },
  { nr: 13, name: 'Zeichnungs-Ersteller', max: 20, pflicht: true },
  { nr: 14, name: 'Genehmigende Person', max: 20, pflicht: true },
  { nr: 15, name: 'Klassifikation/Schlüsselwörter', max: null, pflicht: false },
];
/** Breite des Schriftfeldes in mm, TB S. 66. */
export const SCHRIFTFELD_BREITE = 180;

// ---------------------------------------------------------------- Normzahlen
/** Grundreihe R40 (Hauptwerte 1 bis 10), TB S. 65 (DIN 323-1), NA S. 86 Tab. 86/1. */
export const R40 = [1, 1.06, 1.12, 1.18, 1.25, 1.32, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.12, 2.24, 2.36, 2.5, 2.65, 2.8, 3, 3.15, 3.35, 3.55, 3.75,
  4, 4.25, 4.5, 4.75, 5, 5.3, 5.6, 6, 6.3, 6.7, 7.1, 7.5, 8, 8.5, 9, 9.5, 10];
/** R20, R10, R5: jedes 2., 4., 8. Glied von R40 (so stehen sie in der Tabelle TB S. 65). */
export const REIHE: Record<5 | 10 | 20 | 40, number[]> = {
  40: R40,
  20: R40.filter((_, i) => i % 2 === 0),
  10: R40.filter((_, i) => i % 4 === 0),
  5: R40.filter((_, i) => i % 8 === 0),
};
/** Stufensprung (Multiplikator), gerundet wie TB S. 65 und NA S. 85. */
export const STUFENSPRUNG: Record<5 | 10 | 20 | 40, number> = { 5: 1.6, 10: 1.25, 20: 1.12, 40: 1.06 };

/** Radien (DIN 250), TB S. 65. bevorzugt = fett gedruckt. */
export const RADIEN = [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.6, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90,
  100, 110, 125, 140, 160, 180, 200];
export const RADIEN_BEVORZUGT = RADIEN.filter((_, i) => i % 2 === 0);

/** Behälter nach Normzahlen, NA S. 85, Tab. 85/1: Durchmesser und Höhe aus R10, Inhalt ca. in Litern (Reihe R10/3). */
export const BEHAELTER: { d: number; h: number; V: number }[] = [
  { d: 100, h: 125, V: 1 },
  { d: 125, h: 160, V: 2 },
  { d: 160, h: 200, V: 4 },
  { d: 200, h: 250, V: 8 },
];
