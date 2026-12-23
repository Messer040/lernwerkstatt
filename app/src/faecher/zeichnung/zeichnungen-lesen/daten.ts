// Daten und Rechenwege für «Zeichnungen lesen» (Paket P37, 11.12.2026).
// Quellen (Normen-Auszug SNV 2018 = NA, Heilige Bibliothek: Werte genau wie im Buch):
//   NA Tab. 106/1 «Abmasse der Wellen» und Tab. 107/1 «Abmasse der Bohrungen» (SN EN ISO 286-2), Werte in µm
//   Allgemeintoleranzen ISO 2768-1, Reihe f / m / c (gleiche Werte wie Kapitel «Passungen»)
//   NA S. 224 Zentrierbohrung ISO 6411-A, NA 2022 S. 68–69 Freistich ISO 18388-E, NA S. 228–232 Werkstückkanten ISO 13715
//   NA S. 468–475 Erläuterungen zu den Zeichnungsbeispielen (Welle, Bohrvorrichtung, Schwenkhebel, Hebel)
// Eigene Bauteile und Werte, keine Buchzeichnung abgezeichnet.

export type Band = '6-10' | '10-18' | '18-30' | '30-50';
/** Nennmassbereich «über … bis einschliesslich» (NA Tab. 106/1, 107/1). */
export const band = (n: number): Band => (n <= 10 ? '6-10' : n <= 18 ? '10-18' : n <= 30 ? '18-30' : '30-50');
export const BAND_TEXT: Record<Band, string> = { '6-10': 'über 6 bis 10', '10-18': 'über 10 bis 18', '18-30': 'über 18 bis 30', '30-50': 'über 30 bis 50' };

/** [unteres, oberes] Abmass in µm. */
export type Paar = readonly [number, number];

/** NA Tab. 106/1 Abmasse der Wellen (Auszug). */
export const WELLE: Record<string, Record<Band, Paar>> = {
  f7: { '6-10': [-28, -13], '10-18': [-34, -16], '18-30': [-41, -20], '30-50': [-50, -25] },
  g6: { '6-10': [-14, -5], '10-18': [-17, -6], '18-30': [-20, -7], '30-50': [-25, -9] },
  h6: { '6-10': [-9, 0], '10-18': [-11, 0], '18-30': [-13, 0], '30-50': [-16, 0] },
  k6: { '6-10': [1, 10], '10-18': [1, 12], '18-30': [2, 15], '30-50': [2, 18] },
  m6: { '6-10': [6, 15], '10-18': [7, 18], '18-30': [8, 21], '30-50': [9, 25] },
  n6: { '6-10': [10, 19], '10-18': [12, 23], '18-30': [15, 28], '30-50': [17, 33] },
};

/** NA Tab. 107/1 Abmasse der Bohrungen (Auszug). */
export const BOHRUNG: Record<string, Record<Band, Paar>> = {
  F7: { '6-10': [13, 28], '10-18': [16, 34], '18-30': [20, 41], '30-50': [25, 50] },
  G7: { '6-10': [5, 20], '10-18': [6, 24], '18-30': [7, 28], '30-50': [9, 34] },
  H7: { '6-10': [0, 15], '10-18': [0, 18], '18-30': [0, 21], '30-50': [0, 25] },
  N9: { '6-10': [-36, 0], '10-18': [-43, 0], '18-30': [-52, 0], '30-50': [-62, 0] },
  P9: { '6-10': [-51, -15], '10-18': [-61, -18], '18-30': [-74, -22], '30-50': [-88, -26] },
};

/** Abmasse einer Toleranzklasse (Kleinbuchstabe = Welle, Grossbuchstabe = Bohrung). */
export function abmass(n: number, kl: string): Paar {
  const t = (kl[0] === kl[0].toUpperCase() ? BOHRUNG : WELLE)[kl];
  if (!t) throw new Error(`Toleranzklasse ${kl} fehlt`);
  return t[band(n)];
}

/** Höchst- und Mindestmass in mm (G_o, G_u). */
export function grenzmasse(n: number, kl: string) {
  const [u, o] = abmass(n, kl);
  return { go: +(n + o / 1000).toFixed(4), gu: +(n + u / 1000).toFixed(4), T: o - u };
}

/**
 * Passung Bohrung/Welle in µm (NA S. 98–99, Kapitel «Passungen»):
 * Höchstspiel P_SH = ES − ei, Mindestspiel P_SM = EI − es. Negativ = Übermass (Höchstübermass P_ÜH = EI − es).
 */
export function passung(n: number, bohrung: string, welle: string) {
  const [EI, ES] = abmass(n, bohrung), [ei, es] = abmass(n, welle);
  const psh = ES - ei, psm = EI - es;
  const art = psm >= 0 ? 'Spielpassung' : psh <= 0 ? 'Übermasspassung' : 'Übergangspassung';
  return { psh, psm, art } as const;
}

// ---------- Allgemeintoleranzen ISO 2768-1 (Grenzabmasse ± in mm) ----------
const AT_BER: [number, number][] = [[0.5, 3], [3, 6], [6, 30], [30, 120], [120, 400], [400, 1000]];
const AT: Record<'f' | 'm' | 'c', number[]> = {
  f: [0.05, 0.05, 0.1, 0.15, 0.2, 0.3],
  m: [0.1, 0.1, 0.2, 0.3, 0.5, 0.8],
  c: [0.2, 0.3, 0.5, 0.8, 1.2, 2],
};
/** Grenzabmass ± in mm für ein Längenmass ohne Toleranzangabe. */
export function allgemein(l: number, k: 'f' | 'm' | 'c'): number {
  const i = AT_BER.findIndex(([a, b]) => l > a && l <= b);
  if (i < 0) throw new Error(`Länge ${l} ausserhalb`);
  return AT[k][i];
}
export const allgemeinBereich = (l: number) => {
  const [a, b] = AT_BER[AT_BER.findIndex(([x, y]) => l > x && l <= y)];
  return `über ${String(a).replace('.', ',')} bis ${b}`;
};

// ---------- Welle (eigenes Beispiel «Antriebswelle») ----------
/** Abschnitte von links nach rechts: Durchmesser, Länge in mm, Toleranzklasse. */
export const WELLE_ABSCHNITTE = [
  { d: 25, l: 40, kl: 'k6', name: 'Kupplungssitz' },
  { d: 30, l: 25, kl: 'k6', name: 'Lagersitz links' },
  { d: 40, l: 60, kl: '', name: 'Bund' },
  { d: 30, l: 25, kl: 'k6', name: 'Lagersitz rechts' },
  { d: 22, l: 30, kl: '', name: 'Wellenende' },
] as const;
export const WELLE_GESAMT = WELLE_ABSCHNITTE.reduce((a, b) => a + b.l, 0);

/** Fehlendes Kettenmass: Gesamtlänge minus die bemassten Abschnitte. */
export const fehlendesMass = (gesamt: number, teile: number[]) => +(gesamt - teile.reduce((a, b) => a + b, 0)).toFixed(3);

/** Passfeder für ⌀ über 22 bis 30 (DIN 6885): b × h = 8 × 7, Wellennuttiefe t1 = 4. */
export const NUT = { b: 8, h: 7, t1: 4, l: 28 };
/** Restmass unter der Nut: d − t1 (so wird die Nuttiefe auf Zeichnungen oft bemasst). */
export const restmass = (d: number, t1: number) => d - t1;

/** Masstab-Umrechnung: wirkliches Mass = gemessen auf dem Papier : Massstabsfaktor (5 : 1 → 5). */
export const wirklich = (papier: number, m: number) => +(papier / m).toFixed(4);

// ---------- Bohrvorrichtung ----------
/** Bohrbuchse: innen ⌀d F7 (führt den Bohrer), aussen ⌀D n6, sitzt in der Bohrplatte ⌀D H7. */
export const BUCHSEN = [
  { d: 6, D: 10 },
  { d: 10, D: 15 },
  { d: 15, D: 22 },
] as const;

// ---------- Blechhebel (gebogen, laserstrahlgeschnitten) ----------
/**
 * Gestreckte Länge eines 90°-Biegeteils über die neutrale Faser.
 * a, b = Aussenmasse der Schenkel, s = Blechdicke, r = Innenradius, k = Lage der neutralen Faser (Anteil von s ab innen).
 * L = (a − s − r) + (b − s − r) + π/2 · (r + k · s)
 */
export function gestreckt(a: number, b: number, s: number, r: number, k: number) {
  const gerade = a - s - r + (b - s - r);
  const bogen = (Math.PI / 2) * (r + k * s);
  return { gerade, bogen, L: gerade + bogen };
}

/** Ausgleichswerte v je Biegestelle bei 90° (TB S. 387): je Biegeradius r Paare [Blechdicke s, v] in mm. Auszug. */
export const V90: Record<number, [number, number][]> = {
  2.5: [[1.5, 3.2], [2, 4.0], [2.5, 4.8]],
  4: [[1.5, 3.7], [2, 4.5], [2.5, 5.2], [3, 6.0], [3.5, 6.9]],
  6: [[3, 6.7], [3.5, 7.5], [4, 8.3], [4.5, 9.1], [5, 9.9]],
};
export const ausgleich = (r: number, s: number): number => V90[r].find(([x]) => x === s)![1];

/** Thermischer Schnitt ISO 9013-231 (NA S. 474): Reihenfolge der drei Ziffern. */
export const SCHNITT_ZIFFERN = [
  'Rechtwinkligkeits- oder Neigungstoleranz (Bereich)',
  'gemittelte Rautiefe (Bereich)',
  'Toleranzklasse für die Grenzabmasse',
] as const;
