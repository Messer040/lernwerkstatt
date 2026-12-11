// Buchwerte für «Normbezeichnungen» (P34, 11.12.2026).
// Quellen: Tabellenbuch Metall 48. Aufl. (TB) S. 218–249 und Normen-Auszug SNV 2018 (NA) S. 244–276.
// Seitenzahlen der PDF-Ausgaben; Elias' gedruckte Ausgaben können andere Seiten haben.
// Nur Zahlen und Bezeichnungen, kein Buchtext.

/** Gewinde-Nenn-Ø, für die die Tabellen hier Werte haben. */
export const GEWINDE = [3, 4, 5, 6, 8, 10, 12, 16, 20] as const;
export type Gew = (typeof GEWINDE)[number];

/** Steigung Regelgewinde P in mm (TB Gewindetabelle). */
export const STEIGUNG: Record<Gew, number> = { 3: 0.5, 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 16: 2, 20: 2.5 };

// ---------------- Festigkeitsklassen ----------------
/** Festigkeitsklassen für Schrauben aus unlegiertem und legiertem Stahl (TB S. 220, NA S. 260). */
export const KLASSEN = ['4.6', '4.8', '5.6', '5.8', '6.8', '8.8', '9.8', '10.9', '12.9'] as const;
export type Klasse = (typeof KLASSEN)[number];

/** R_m = erste Zahl · 100 N/mm² (TB S. 220: R_m = 9 · 100 N/mm²). */
export const rm = (k: string) => Number(k.split('.')[0]) * 100;
/** R_e = erste Zahl · zweite Zahl · 10 N/mm² (TB S. 220: R_e = 9 · 8 · 10 N/mm²). */
export const re = (k: string) => Number(k.split('.')[0]) * Number(k.split('.')[1]) * 10;

/** Nichtrostende Schrauben (TB S. 220, Tabelle «Festigkeitsklassen und Werkstoffkennwerte»), Werte bis M20. */
export const ROSTFREI: Record<string, { rm: number; re: number; a: number }> = {
  'A2-50': { rm: 500, re: 210, a: 20 },
  'A4-50': { rm: 500, re: 210, a: 20 },
  'A2-70': { rm: 700, re: 450, a: 13 },
};

/** Passende Mutter-Festigkeitsklasse zur Schraube (NA Tab. 263/2 «Paarung»). */
export const MUTTER_ZU: Record<string, number> = { '5.6': 5, '5.8': 5, '6.8': 6, '8.8': 8, '10.9': 10, '12.9': 12 };

// ---------------- Kopfmasse (NA Tab. 254/1) ----------------
/** Sechskantschraube ISO 4014/4017: s Schlüsselweite, e Eckenmass min., k Kopfhöhe. */
export const SK: Record<Gew, { s: number; e: number; k: number }> = {
  3: { s: 5.5, e: 6.01, k: 2 }, 4: { s: 7, e: 7.66, k: 2.8 }, 5: { s: 8, e: 8.79, k: 3.5 },
  6: { s: 10, e: 11.05, k: 4 }, 8: { s: 13, e: 14.38, k: 5.3 }, 10: { s: 16, e: 17.77, k: 6.4 },
  12: { s: 18, e: 20.03, k: 7.5 }, 16: { s: 24, e: 26.75, k: 10 }, 20: { s: 30, e: 33.53, k: 12.5 },
};
/** Zylinderschraube ISO 4762: s Innensechskant, dk Kopf-Ø max., k Kopfhöhe max. */
export const ZYL: Record<Gew, { s: number; dk: number; k: number }> = {
  3: { s: 2.5, dk: 5.5, k: 3 }, 4: { s: 3, dk: 7, k: 4 }, 5: { s: 4, dk: 8.5, k: 5 },
  6: { s: 5, dk: 10, k: 6 }, 8: { s: 6, dk: 13, k: 8 }, 10: { s: 8, dk: 16, k: 10 },
  12: { s: 10, dk: 18, k: 12 }, 16: { s: 14, dk: 24, k: 16 }, 20: { s: 17, dk: 30, k: 20 },
};
/** Innensechsrund (TB S. 235 «T…/M…», NA Tab. 254/1 A1). M8 fehlt: TB nennt T40 und T45. */
export const TORX: Partial<Record<Gew, number>> = { 3: 10, 4: 20, 5: 25, 6: 30, 10: 50, 12: 55, 16: 60 };

// ---------------- Muttern und Scheiben ----------------
/** Sechskantmutter ISO 4032: Mutterhöhe m max. (NA Tab. 256/1, TB S. 240). */
export const MUTTER_M: Record<Gew, number> = { 3: 2.4, 4: 3.2, 5: 4.7, 6: 5.2, 8: 6.8, 10: 8.4, 12: 10.8, 16: 14.8, 20: 18 };

/** Flache Scheiben (NA Tab. 257/1): d1 innen, d2 aussen, h Dicke (Nennmass). */
export const SCHEIBE_N: Record<Gew, { d1: number; d2: number; h: number }> = { // ISO 7089, normale Reihe
  3: { d1: 3.2, d2: 7, h: 0.5 }, 4: { d1: 4.3, d2: 9, h: 0.8 }, 5: { d1: 5.3, d2: 10, h: 1 },
  6: { d1: 6.4, d2: 12, h: 1.6 }, 8: { d1: 8.4, d2: 16, h: 1.6 }, 10: { d1: 10.5, d2: 20, h: 2 },
  12: { d1: 13, d2: 24, h: 2.5 }, 16: { d1: 17, d2: 30, h: 3 }, 20: { d1: 21, d2: 37, h: 3 },
};
export const SCHEIBE_K: Record<Gew, { d1: number; d2: number; h: number }> = { // ISO 7092, kleine Reihe
  3: { d1: 3.2, d2: 6, h: 0.5 }, 4: { d1: 4.3, d2: 8, h: 0.5 }, 5: { d1: 5.3, d2: 9, h: 1 },
  6: { d1: 6.4, d2: 11, h: 1.6 }, 8: { d1: 8.4, d2: 15, h: 1.6 }, 10: { d1: 10.5, d2: 18, h: 1.6 },
  12: { d1: 13, d2: 20, h: 2 }, 16: { d1: 17, d2: 28, h: 2.5 }, 20: { d1: 21, d2: 34, h: 3 },
};

// ---------------- Durchgangslöcher und Senkungen ----------------
/** Durchgangslöcher ISO 273 / DIN EN 20273 (TB S. 220, NA Tab. 258/1): fein H12, mittel H13, grob H14. */
export const DURCH: Record<Gew, { fein: number; mittel: number; grob: number }> = {
  3: { fein: 3.2, mittel: 3.4, grob: 3.6 }, 4: { fein: 4.3, mittel: 4.5, grob: 4.8 }, 5: { fein: 5.3, mittel: 5.5, grob: 5.8 },
  6: { fein: 6.4, mittel: 6.6, grob: 7 }, 8: { fein: 8.4, mittel: 9, grob: 10 }, 10: { fein: 10.5, mittel: 11, grob: 12 },
  12: { fein: 13, mittel: 13.5, grob: 14.5 }, 16: { fein: 17, mittel: 17.5, grob: 18.5 }, 20: { fein: 21, mittel: 22, grob: 24 },
};
export type Reihe = 'fein' | 'mittel' | 'grob';
export const TOL_REIHE: Record<Reihe, string> = { fein: 'H12', mittel: 'H13', grob: 'H14' };

/** Zugabe Z für die Senktiefe (TB S. 237): über 1,4 bis 6: 0,4; über 6 bis 20: 0,6; über 20 bis 27: 0,8. */
export const zugabe = (d: number) => (d <= 1.4 ? 0.2 : d <= 6 ? 0.4 : d <= 20 ? 0.6 : d <= 27 ? 0.8 : 1);

/** Senkung für Zylinderschrauben DIN 974-1 (TB S. 237): d1 Reihe 1 (ohne Unterlegteil), Reihe 4 (Scheibe ISO 7092), t für ISO 4762. */
export const SENK_ZYL: Record<Gew, { r1: number; r4: number; t: number }> = {
  3: { r1: 6.5, r4: 7, t: 3.4 }, 4: { r1: 8, r4: 9, t: 4.4 }, 5: { r1: 10, r4: 11, t: 5.4 },
  6: { r1: 11, r4: 13, t: 6.4 }, 8: { r1: 15, r4: 16, t: 8.6 }, 10: { r1: 18, r4: 20, t: 10.6 },
  12: { r1: 20, r4: 24, t: 12.6 }, 16: { r1: 26, r4: 30, t: 16.6 }, 20: { r1: 33, r4: 36, t: 20.6 },
};

/** Kegelige Senkung 90° für Senkschrauben mit Kreuzschlitz/Schlitz/Innensechsrund (ISO 15065, TB S. 236, NA Tab. 259/1). */
export const SENK_15065: Partial<Record<Gew, { d1: number; d2: number }>> = {
  3: { d1: 3.4, d2: 6.3 }, 4: { d1: 4.5, d2: 9.4 }, 5: { d1: 5.5, d2: 10.4 }, 6: { d1: 6.6, d2: 12.6 }, 8: { d1: 9, d2: 17.3 }, 10: { d1: 11, d2: 20 },
};
/** Kegelige Senkung 90° für Senkschrauben mit Innensechskant ISO 10642: DIN 74 Form F (TB S. 236; NA nennt 6,94 / 9,18 / …). */
export const SENK_74F: Partial<Record<Gew, { d1: number; d2: number }>> = {
  3: { d1: 3.4, d2: 6.9 }, 4: { d1: 4.5, d2: 9.2 }, 5: { d1: 5.5, d2: 11.5 }, 6: { d1: 6.6, d2: 13.7 }, 8: { d1: 9, d2: 18.3 },
  10: { d1: 11, d2: 22.7 }, 12: { d1: 13.5, d2: 27.2 }, 16: { d1: 17.5, d2: 34 }, 20: { d1: 22, d2: 40.7 },
};

// ---------------- Längen ----------------
/** Nennlängen l für ISO 4017 (TB S. 221): 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 35 … 60, 65, 70, 80, 90 … 140, 150, 160, 180, 200. */
export const NENNL_4017 = [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 180, 200];
/** nächste genormte Nennlänge ≥ x */
export const naechsteL = (x: number) => NENNL_4017.find((l) => l >= x - 1e-9) ?? 200;

// ---------------- Stifte und Niete ----------------
/** Spannstift ISO 8752 schwere Ausführung: s Wanddicke (TB S. 249), d1max vor Einbau (TB), F Mindest-Abscherkraft zweischnittig in kN (NA Tab. 273/1). */
export const SPANN: Record<number, { s: number; d1max: number; F: number }> = {
  2: { s: 0.4, d1max: 2.4, F: 2.82 }, 3: { s: 0.6, d1max: 3.5, F: 6.32 }, 4: { s: 0.8, d1max: 4.6, F: 11.24 },
  5: { s: 1, d1max: 5.6, F: 17.54 }, 6: { s: 1.2, d1max: 6.7, F: 26.04 }, 8: { s: 1.5, d1max: 8.8, F: 42.76 },
  10: { s: 2, d1max: 10.8, F: 70.16 }, 12: { s: 2.5, d1max: 12.8, F: 104.1 },
};

/** Kegelstift ISO 2339: Kegel 1 : 50, d = kleiner Durchmesser (TB S. 248/249, NA S. 272). Längenbereich nach TB. */
export const KEGEL: Record<number, [number, number]> = { 4: [14, 55], 5: [18, 60], 6: [22, 90], 8: [22, 120], 10: [26, 160], 12: [32, 180] };

/** Geschlossener Blindniet mit Flachkopf ISO 15973 (NA Tab. 275/1, 275/2): Nietloch d2 und Klemmbereiche x je Schaftlänge L. */
export interface Niet { nenn: number; lochMin: number; lochMax: number; L: { L: number; x: [number, number] }[] }
export const BLIND: Niet[] = [
  { nenn: 3.2, lochMin: 3.3, lochMax: 3.4, L: [{ L: 8, x: [2, 3.5] }, { L: 9.5, x: [3.5, 5] }, { L: 11, x: [5, 6.5] }, { L: 12.5, x: [6.5, 8] }] },
  { nenn: 4, lochMin: 4.1, lochMax: 4.2, L: [{ L: 8, x: [0.5, 3.5] }, { L: 9.5, x: [3.5, 5] }, { L: 11, x: [5, 6.5] }, { L: 12.5, x: [6.5, 8] }, { L: 14.5, x: [8, 10] }] },
  { nenn: 4.8, lochMin: 4.9, lochMax: 5, L: [{ L: 8.5, x: [0.5, 3.5] }, { L: 9.5, x: [3.5, 5] }, { L: 11, x: [5, 6.5] }, { L: 13, x: [6.5, 8] }, { L: 14.5, x: [8, 10] }, { L: 16, x: [9.5, 11] }, { L: 18, x: [11, 13] }, { L: 21, x: [13, 16] }] },
];
/** Schaftlänge für die Klemmlänge x (x liegt im Bereich, nicht auf der Grenze). */
export const nietL = (n: Niet, x: number) => n.L.find((r) => x > r.x[0] && x < r.x[1])?.L;
/** Näherung NA S. 275, Fussnote: h = L − x − 1 */
export const nietH = (L: number, x: number) => L - x - 1;

/** Zahl im Buchstil: 6,4 / 13,5 / 2,82 */
export const z = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', ',');
