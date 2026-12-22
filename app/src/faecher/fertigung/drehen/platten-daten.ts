// Codetabellen «Wendeschneidplatten und Klemmhalter» (22.12.2026). Nur Kennbuchstaben und Zahlenwerte, eigene Worte.
// Stelle für Stelle am Seitenbild geprüft: Tabellenbuch Metall S. 316 (Platten), S. 323 (Eignung), S. 324 (Klemmhalter);
// Fachkunde Metall S. 157–161, 169. Buchfehler: TB S. 324 unten steht einmal «PCJNL», erklärt wird aber L (95°).

export type Gruppe = 'regel' | 'gleichseitig' | 'ungleichseitig';
export const GRUPPEN: Record<Gruppe, string> = {
  regel: 'gleichseitig und gleichwinklig, auch rund',
  gleichseitig: 'gleichseitig und ungleichwinklig',
  ungleichseitig: 'ungleichseitig (längliche Form)',
};
/** Kennzeichen 1: Plattengeometrie. eps = Eckenwinkel, winkel = Innenwinkel ab der Schneidenecke, ecken = nutzbare Schneidenecken pro Seite. */
export interface Form { name: string; gruppe: Gruppe; eps?: number; winkel: number[]; ecken?: number }
export const FORMEN = {
  H: { name: 'Sechseck', gruppe: 'regel', eps: 120, winkel: Array(6).fill(120), ecken: 6 },
  O: { name: 'Achteck', gruppe: 'regel', eps: 135, winkel: Array(8).fill(135), ecken: 8 },
  P: { name: 'Fünfeck', gruppe: 'regel', eps: 108, winkel: Array(5).fill(108), ecken: 5 },
  R: { name: 'runde Platte', gruppe: 'regel', winkel: [] },
  S: { name: 'Quadrat', gruppe: 'regel', eps: 90, winkel: Array(4).fill(90), ecken: 4 },
  T: { name: 'Dreieck', gruppe: 'regel', eps: 60, winkel: Array(3).fill(60), ecken: 3 },
  C: { name: 'Raute 80°', gruppe: 'gleichseitig', eps: 80, winkel: [80, 100, 80, 100], ecken: 2 },
  D: { name: 'Raute 55°', gruppe: 'gleichseitig', eps: 55, winkel: [55, 125, 55, 125], ecken: 2 },
  E: { name: 'Raute 75°', gruppe: 'gleichseitig', eps: 75, winkel: [75, 105, 75, 105], ecken: 2 },
  M: { name: 'Raute 86°', gruppe: 'gleichseitig', eps: 86, winkel: [86, 94, 86, 94], ecken: 2 },
  V: { name: 'Raute 35°', gruppe: 'gleichseitig', eps: 35, winkel: [35, 145, 35, 145], ecken: 2 },
  W: { name: 'Sechskant mit 3 Ecken von 80°', gruppe: 'gleichseitig', eps: 80, winkel: [80, 160, 80, 160, 80, 160], ecken: 3 },
  L: { name: 'Rechteck', gruppe: 'ungleichseitig', eps: 90, winkel: [90, 90, 90, 90] },
  A: { name: 'Parallelogramm 85°', gruppe: 'ungleichseitig', eps: 85, winkel: [85, 95, 85, 95] },
  B: { name: 'Parallelogramm 82°', gruppe: 'ungleichseitig', eps: 82, winkel: [82, 98, 82, 98] },
  K: { name: 'Parallelogramm 55°', gruppe: 'ungleichseitig', eps: 55, winkel: [55, 125, 55, 125] },
} satisfies Record<string, Form>;
export type FormB = keyof typeof FORMEN;
export const form = (b: FormB): Form => FORMEN[b];

/** Kennzeichen 2: Normal-Freiwinkel α_n in Grad. N = negative Grundform, alle anderen positiv. */
export const FREI = { A: 3, B: 5, C: 7, D: 15, E: 20, F: 25, G: 30, P: 11, N: 0 } as const;
export type FreiB = keyof typeof FREI;

/** Kennzeichen 3: Toleranzklasse, zulässige Abweichung ± in mm für Prüfmass d, Prüfmass m und Plattendicke s ([von, bis] = Bereich). */
type Abw = number | [number, number];
export const TOLERANZ: Record<string, { d: Abw; m: Abw; s: number }> = {
  A: { d: 0.025, m: 0.005, s: 0.025 }, F: { d: 0.013, m: 0.005, s: 0.025 }, C: { d: 0.025, m: 0.013, s: 0.025 },
  H: { d: 0.013, m: 0.013, s: 0.025 }, E: { d: 0.025, m: 0.025, s: 0.025 }, G: { d: 0.025, m: 0.025, s: 0.13 },
  J: { d: [0.05, 0.15], m: 0.005, s: 0.025 }, K: { d: [0.05, 0.15], m: 0.013, s: 0.025 }, L: { d: [0.05, 0.15], m: 0.025, s: 0.025 },
  M: { d: [0.05, 0.15], m: [0.08, 0.2], s: 0.13 }, N: { d: [0.05, 0.15], m: [0.08, 0.2], s: 0.025 }, U: { d: 0.16, m: 0.25, s: 0.13 },
};

/** Kennzeichen 4: Befestigung und Spanbrecher. bohrung: 0 keine, 1 zylindrisch, 2 einseitig gesenkt, 3 beidseitig gesenkt. stufen = Seiten mit Spanleitstufen. */
export interface Typ { bohrung: 0 | 1 | 2 | 3; stufen: 0 | 1 | 2 }
export const TYPEN = {
  N: { bohrung: 0, stufen: 0 }, R: { bohrung: 0, stufen: 1 }, F: { bohrung: 0, stufen: 2 },
  A: { bohrung: 1, stufen: 0 }, M: { bohrung: 1, stufen: 1 }, G: { bohrung: 1, stufen: 2 },
  W: { bohrung: 2, stufen: 0 }, T: { bohrung: 2, stufen: 1 }, Q: { bohrung: 3, stufen: 0 }, U: { bohrung: 3, stufen: 2 },
  B: { bohrung: 2, stufen: 0 }, H: { bohrung: 2, stufen: 1 }, C: { bohrung: 3, stufen: 0 }, J: { bohrung: 3, stufen: 2 },
} satisfies Record<string, Typ>;
export type TypB = keyof typeof TYPEN;
const BOHRUNG = ['ohne Bohrung', 'zylindrische Bohrung', 'einseitig gesenkte Bohrung', 'beidseitig gesenkte Bohrung'];
const STUFEN_TEXT = ['keine Spanleitstufen', 'Spanleitstufen auf einer Seite', 'Spanleitstufen auf beiden Seiten'];
export const typText = (b: TypB) => `${BOHRUNG[TYPEN[b].bohrung]}, ${STUFEN_TEXT[TYPEN[b].stufen]}`;

/** Kennzeichen 7 (Kennzahl): Eckenradius r_ε in mm = Kennzahl · 0,1. */
export const eckenradius = (kennzahl: number) => kennzahl / 10;
export const zwei = (n: number) => String(n).padStart(2, '0');
/** Kennzeichen 8: Ausführung der Schneide. 9: Schneidrichtung. */
export const KANTE = { F: 'scharf', E: 'gerundet', T: 'gefast', S: 'gefast und gerundet', K: 'doppelgefast', P: 'doppelgefast und gerundet' } as const;
export const RICHTUNG = { R: 'rechtsschneidend', L: 'linksschneidend', N: 'rechts- und linksschneidend' } as const;

export interface Platte { form: FormB; frei: FreiB; tol: string; typ: TypB; l: number; s: number; r: number }
/** «CNMG 120408»: r als Kennzahl (08 = 0,8 mm). */
export const plattenName = (p: Platte) => `${p.form}${p.frei}${p.tol}${p.typ} ${zwei(p.l)}${zwei(p.s)}${zwei(p.r)}`;
/** Wie viele Seiten der Platte lassen sich nutzen? Negative Grundform (β = 90°) beidseitig, ausser die Spanleitstufen sind nur auf einer Seite. */
export const seiten = (frei: FreiB, typ: TypB) => (FREI[frei] === 0 && TYPEN[typ].stufen !== 1 && TYPEN[typ].bohrung !== 2 ? 2 : 1);
export const schneidenecken = (p: Pick<Platte, 'form' | 'frei' | 'typ'>) => (form(p.form).ecken ?? 0) * seiten(p.frei, p.typ);

const P = (f: FormB, frei: FreiB, tol: string, typ: TypB, l: number, s: number, r: number): Platte => ({ form: f, frei, tol, typ, l, s, r });
/** Übliche Platten zum Üben. Das erste Beispiel steht in FK S. 161, das zweite in TB S. 316. */
export const PLATTEN: Platte[] = [
  P('C', 'N', 'M', 'G', 12, 4, 8), P('T', 'N', 'G', 'N', 16, 3, 8), P('C', 'N', 'M', 'G', 12, 4, 4), P('C', 'C', 'M', 'T', 6, 2, 4),
  P('C', 'N', 'M', 'A', 12, 4, 12), P('C', 'N', 'M', 'M', 12, 4, 8), P('D', 'N', 'M', 'G', 11, 4, 4), P('D', 'N', 'M', 'G', 15, 6, 8),
  P('D', 'C', 'M', 'T', 7, 2, 4), P('D', 'C', 'G', 'T', 7, 2, 2), P('V', 'N', 'M', 'G', 16, 4, 8), P('V', 'B', 'M', 'T', 16, 4, 4), P('W', 'N', 'M', 'G', 6, 4, 8),
  P('W', 'N', 'M', 'G', 8, 4, 12), P('T', 'N', 'M', 'G', 16, 4, 8), P('T', 'C', 'M', 'T', 11, 2, 4), P('S', 'N', 'M', 'G', 12, 4, 8), P('S', 'C', 'M', 'T', 12, 4, 8),
];

// ---------- Klemmhalter, TB S. 324 ----------
export const SPANN = {
  C: { tb: 'von oben geklemmt', fk: 'Spannfingersystem' },
  D: { tb: 'nur von oben über Bohrung geklemmt', fk: 'Spannpratzensystem' },
  M: { tb: 'von oben und über Bohrung geklemmt', fk: 'Keilspannsystem' },
  P: { tb: 'nur von unten über Bohrung geklemmt', fk: 'Hebelspannsystem' },
  S: { tb: 'durch Befestigungsschrauben geklemmt', fk: 'Schraubspannsystem' },
} as const;
export type SpannB = keyof typeof SPANN;
/** Einstellwinkel κ in Grad und Halterform, Längsrunddrehen. */
export const KAPPA_LAENGS: Record<string, { k: number; abgesetzt: boolean }> = {
  A: { k: 90, abgesetzt: false }, B: { k: 75, abgesetzt: false }, D: { k: 45, abgesetzt: false }, E: { k: 60, abgesetzt: false },
  N: { k: 62.5, abgesetzt: false }, V: { k: 72.5, abgesetzt: false }, G: { k: 90, abgesetzt: true }, H: { k: 107.5, abgesetzt: true },
  J: { k: 93, abgesetzt: true }, L: { k: 95, abgesetzt: true }, T: { k: 60, abgesetzt: true },
};
/** Einstellwinkel κ, Querplandrehen. */
export const KAPPA_PLAN: Record<string, { k: number; abgesetzt: boolean }> = {
  C: { k: 90, abgesetzt: false }, F: { k: 90, abgesetzt: true }, K: { k: 75, abgesetzt: true }, L: { k: 95, abgesetzt: true },
  S: { k: 45, abgesetzt: true }, U: { k: 93, abgesetzt: true }, W: { k: 60, abgesetzt: true }, Y: { k: 85, abgesetzt: true },
};
export const AUSFUEHRUNG = { R: 'rechter Halter', L: 'linker Halter', N: 'neutraler Halter' } as const;
/** Halterlänge l_1 in mm (nur DIN 4984). */
export const LAENGE: Record<string, number> = {
  A: 32, B: 40, C: 50, D: 60, E: 70, F: 80, G: 90, H: 100, J: 110, K: 125, L: 140, M: 150, N: 160, P: 170, Q: 180, R: 200, S: 250, T: 300, U: 350, V: 400, W: 450,
};
/** Kupplungsgrösse Polygonschaft (ISO 26623): d_1 in mm. */
export const KUPPLUNG = { C3: 32, C4: 40, C5: 50, C6: 63, C8: 80 } as const;

export interface Halter { spann: SpannB; form: FormB; kap: string; frei: FreiB; aus: 'R' | 'L'; h: number; b: number; len: string; l: number }
/** «PCLNL 3225 M 16» */
export const halterName = (h: Halter) => `${h.spann}${h.form}${h.kap}${h.frei}${h.aus} ${h.h}${h.b} ${h.len} ${zwei(h.l)}`;
type Kopf = Pick<Halter, 'spann' | 'form' | 'kap' | 'frei'> & { l: number; platte: Omit<Platte, 'form' | 'frei' | 'l'> };
/** Halterköpfe zum Üben (Längsrunddrehen, abgesetzt) mit einer passenden Platte. */
export const KOEPFE: Kopf[] = [
  { spann: 'P', form: 'C', kap: 'L', frei: 'N', l: 12, platte: { tol: 'M', typ: 'G', s: 4, r: 8 } },
  { spann: 'P', form: 'W', kap: 'L', frei: 'N', l: 8, platte: { tol: 'M', typ: 'G', s: 4, r: 8 } },
  { spann: 'P', form: 'D', kap: 'J', frei: 'N', l: 15, platte: { tol: 'M', typ: 'G', s: 6, r: 8 } },
  { spann: 'P', form: 'T', kap: 'G', frei: 'N', l: 16, platte: { tol: 'M', typ: 'G', s: 4, r: 8 } },
  { spann: 'S', form: 'C', kap: 'L', frei: 'C', l: 12, platte: { tol: 'M', typ: 'T', s: 4, r: 8 } },
  { spann: 'S', form: 'D', kap: 'J', frei: 'C', l: 15, platte: { tol: 'M', typ: 'T', s: 4, r: 8 } },
  { spann: 'S', form: 'V', kap: 'J', frei: 'B', l: 16, platte: { tol: 'M', typ: 'T', s: 4, r: 8 } },
];
export const SCHAFT: { h: number; b: number; len: string }[] = [
  { h: 16, b: 16, len: 'H' }, { h: 20, b: 20, len: 'K' }, { h: 25, b: 25, len: 'M' }, { h: 32, b: 25, len: 'P' },
];

// ---------- Rechnen ----------
const RAD = Math.PI / 180;
/** Eingriff der Hauptschneide b = a_p : sin κ. */
export const eingriff = (ap: number, kappa: number) => ap / Math.sin(kappa * RAD);
/** Kleinste Plattengrösse: Es darf höchstens die halbe Schneidenlänge im Eingriff sein (FK S. 160). */
export const lMin = (ap: number, kappa: number) => 2 * eingriff(ap, kappa);
/** Schruppen: f_max ≈ 0,5 · r_ε (FK S. 169), also r_ε ≥ 2 · f. */
export const rMin = (f: number) => 2 * f;
/** Einstellwinkel der Nebenschneide κ_N = 180° − κ − ε. */
export const kappaN = (kappa: number, eps: number) => 180 - kappa - eps;
/** Die Nebenschneide braucht mindestens 2° Luft zur Kontur (FK S. 159). */
export const LUFT = 2;
export const epsMax = (kappa: number, phi: number) => 180 - kappa - phi - LUFT;
/** Preis einer Schneidenecke. */
export const proEcke = (preis: number, ecken: number) => preis / ecken;
export const plattenNoetig = (stueck: number, standmenge: number, ecken: number) => Math.ceil(stueck / (standmenge * ecken) - 1e-9);
