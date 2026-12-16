// Eisen-Kohlenstoff-Zustandsdiagramm als Daten und Logik (Buchpaket P38, 11.12.2026).
// Punkte und Temperaturen wie FK S. 372–373 und TB S. 165–166. Die gebogenen Linien G–S und S–E
// sind aus der «Stahlecke» TB S. 166 abgelesen (Raster 0,2 % / 100 °C, Genauigkeit etwa ±5 °C).
// Wiederverwendbar (z. B. P39 Wärmebehandlung): gs, se, gsk, gse, haertetemp, feld, FELD, PUNKT.

/** Wichtige Temperaturen in °C */
export const T_PSK = 723; // Linie P–S–K (723-°C-Linie)
export const T_G = 911; // Punkt G: reines Eisen, krz ↔ kfz
export const T_A = 1536; // Punkt A: Erstarrungstemperatur von reinem Eisen
/** Linie E–C–F. Im Buch nicht als Zahl angeschrieben, man liest «etwa 1150 °C» ab. Literaturwert 1147 °C. */
export const T_ECF = 1147;
/** Wichtige Kohlenstoffgehalte in % */
export const C_P = 0.02; // Punkt P (im Buch ohne Zahl, ganz nahe bei 0 %)
export const C_S = 0.8; // Punkt S: eutektoid, Perlit
export const C_E = 2.06; // Punkt E: Grenze Stahl / Gusseisen
export const C_C = 4.3; // Punkt C: eutektisch, Ledeburit
export const C_K = 6.67; // Punkt K: reiner Zementit Fe3C

export type PunktName = 'A' | 'C' | 'D' | 'E' | 'F' | 'G' | 'K' | 'P' | 'S';
/** Punkte des Diagramms (C in %, Temperatur in °C). D liegt nur so, wie das Buch es zeichnet. */
export const PUNKT: Record<PunktName, { c: number; t: number; bedeutung: string }> = {
  A: { c: 0, t: T_A, bedeutung: 'Erstarrungstemperatur (Schmelzpunkt) von reinem Eisen' },
  G: { c: 0, t: T_G, bedeutung: 'reines Eisen wandelt von Ferrit (krz) in Austenit (kfz) um' },
  P: { c: C_P, t: T_PSK, bedeutung: 'linkes Ende der 723-°C-Linie' },
  S: { c: C_S, t: T_PSK, bedeutung: 'eutektoider Punkt: Austenit wandelt ganz in Perlit um' },
  E: { c: C_E, t: T_ECF, bedeutung: 'grösste Löslichkeit von Kohlenstoff im Austenit, Grenze Stahl / Gusseisen' },
  C: { c: C_C, t: T_ECF, bedeutung: 'eutektischer Punkt: tiefste Erstarrungstemperatur, Ledeburit entsteht' },
  K: { c: C_K, t: T_PSK, bedeutung: 'rechtes Ende der 723-°C-Linie, reiner Zementit Fe₃C' },
  F: { c: C_K, t: T_ECF, bedeutung: 'rechtes Ende der Linie E–C–F' },
  D: { c: C_K, t: 1330, bedeutung: 'rechtes Ende der Liquiduslinie' },
};

type Pts = [number, number][];
/** Linie G–S, abgelesen TB S. 166 */
export const GS_PTS: Pts = [[0, 911], [0.1, 868], [0.2, 838], [0.3, 812], [0.4, 788], [0.5, 767], [0.6, 749], [0.7, 734], [0.8, 723]];
/** Linie S–E, abgelesen TB S. 166 */
export const SE_PTS: Pts = [[0.8, 723], [1.0, 810], [1.2, 885], [1.4, 955], [1.6, 1020], [1.8, 1085], [2.0, 1135], [2.06, 1147]];
/** Liquiduslinie A–C–D. Bei 0,8 % C beginnt die Erstarrung bei 1480 °C (FK S. 372). */
export const LIQ_PTS: Pts = [[0, 1536], [0.8, 1480], [4.3, 1147], [5, 1215], [6, 1295], [6.67, 1330]];
/** Soliduslinie A–E (darunter E–C–F bei 1147 °C). Bei 0,8 % C ist alles fest unter rund 1380 °C (FK S. 372). */
export const SOL_PTS: Pts = [[0, 1536], [2.06, 1147]];

export const interp = (pts: Pts, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
/** Umgekehrt: x zur Temperatur y auf einer steigenden oder fallenden Linie */
export const invers = (pts: Pts, y: number) => {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  }
  return NaN;
};

/** Temperatur der Linie G–S (0 … 0,8 % C) */
export const gs = (c: number) => interp(GS_PTS, c);
/** Temperatur der Linie S–E (0,8 … 2,06 % C) */
export const se = (c: number) => interp(SE_PTS, c);
/** Linie G–S–K: unter 0,8 % C die Linie G–S, ab 0,8 % C die Linie S–K (723 °C). Gerundet. */
export const gsk = (c: number) => (c < C_S ? Math.round(gs(c)) : T_PSK);
/** Obere Grenze des Austenits ohne zweiten Gefügebestandteil (G–S–E). Gerundet. */
export const gse = (c: number) => Math.round(c < C_S ? gs(c) : se(c));
/** Liquidus (Beginn der Erstarrung) */
export const liquidus = (c: number) => interp(LIQ_PTS, c);
/** Solidus (Ende der Erstarrung) */
export const solidus = (c: number) => (c <= C_E ? interp(SOL_PTS, c) : T_ECF);
/** Linie G–P (Ferrit links davon), gerade wie im Buch gezeichnet */
export const gp = (t: number) => (C_P * (T_G - t)) / (T_G - T_PSK);
/** C-Gehalt auf G–S zu einer Temperatur zwischen 723 und 911 °C */
export const cAufGS = (t: number) => invers(GS_PTS, t);
/** C-Gehalt auf S–E zu einer Temperatur zwischen 723 und 1147 °C */
export const cAufSE = (t: number) => invers(SE_PTS, t);

/** Abstand der Härtetemperatur über G–S–K (FK S. 376: «etwa 40 °C über der Linie GSK»). */
export const HAERTE_UEBER = 40;
/** Härtetemperatur unlegierter Stähle: etwa 40 °C über G–S–K (G–S–K auf 1 °C gerundet). */
export const haertetemp = (c: number) => gsk(c) + HAERTE_UEBER;

// ---------------------------------------------------------------- Gefügefelder
export type Feld = 'S' | 'SA' | 'SZ' | 'A' | 'AF' | 'F' | 'AZ' | 'AZL' | 'LZo' | 'FP' | 'P' | 'PZ' | 'PZL' | 'LZu' | 'L';
/** Namen wie FK S. 372 (TB nennt Korngrenzenzementit auch Sekundärzementit). */
export const FELD: Record<Feld, { name: string; kurz: string }> = {
  S: { name: 'Eisenschmelze', kurz: 'Schmelze' },
  SA: { name: 'Eisenschmelze + Austenitkristalle', kurz: 'Schmelze + A' },
  SZ: { name: 'Eisenschmelze + Zementit', kurz: 'Schmelze + Z' },
  A: { name: 'Austenit', kurz: 'Austenit' },
  AF: { name: 'Austenit + Ferrit', kurz: 'A + F' },
  F: { name: 'Ferrit', kurz: 'Ferrit' },
  AZ: { name: 'Austenit + Korngrenzenzementit', kurz: 'A + KZ' },
  AZL: { name: 'Austenit + Korngrenzenzementit + Ledeburit', kurz: 'A + KZ + Led' },
  LZo: { name: 'Ledeburit + Zementit', kurz: 'Led + Z' },
  FP: { name: 'Ferrit + Perlit', kurz: 'F + P' },
  P: { name: 'Perlit', kurz: 'Perlit' },
  PZ: { name: 'Perlit + Korngrenzenzementit', kurz: 'P + KZ' },
  PZL: { name: 'Perlit + Korngrenzenzementit + Ledeburit', kurz: 'P + KZ + Led' },
  LZu: { name: 'Ledeburit + Zementit', kurz: 'Led + Z' },
  L: { name: 'Ledeburit', kurz: 'Ledeburit' },
};
const gleich = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Gefügefeld beim Kohlenstoffgehalt c (%) und der Temperatur t (°C), langsame Abkühlung. */
export function feld(c: number, t: number): Feld {
  if (t >= liquidus(c)) return 'S';
  if (t > solidus(c)) return c < C_C ? 'SA' : gleich(c, C_C) ? 'S' : 'SZ';
  if (t > T_PSK) {
    if (c >= C_E) return gleich(c, C_C) ? 'L' : c < C_C ? 'AZL' : 'LZo';
    if (c < C_S) return t >= gs(c) ? 'A' : c <= gp(t) ? 'F' : 'AF';
    if (gleich(c, C_S)) return 'A';
    return t >= se(c) ? 'A' : 'AZ';
  }
  if (c <= C_P) return 'F';
  if (c < C_S) return gleich(c, C_S) ? 'P' : 'FP';
  if (gleich(c, C_S)) return 'P';
  if (c < C_E) return 'PZ';
  if (gleich(c, C_C)) return 'L';
  return c < C_C ? 'PZL' : 'LZu';
}
export const feldName = (c: number, t: number) => FELD[feld(c, t)].name;

/** Liegt (c, t) sicher in einem Feld? (Nachbarpunkte im Abstand dc, dt im gleichen Feld) */
export const sicher = (c: number, t: number, dc = 0.06, dt = 20) => {
  const f = feld(c, t);
  return [[-dc, 0], [dc, 0], [0, -dt], [0, dt], [-dc, -dt], [dc, dt], [-dc, dt], [dc, -dt]].every(([a, b]) => c + a >= 0 && feld(c + a, t + b) === f);
};

/** Felder, die in der Nähe von (c, t) liegen (für nahe verwandte Falschantworten). */
export function nachbarn(c: number, t: number): Feld[] {
  const f = feld(c, t), out: Feld[] = [];
  for (const dc of [0, -0.3, 0.3, -0.6, 0.6, -1, 1, -2, 2]) for (const dt of [0, -60, 60, -120, 120, -250, 250]) {
    const a = c + dc, b = t + dt;
    if (a < 0 || a > C_K || b < 0 || b > 1600) continue;
    const g = feld(a, b);
    if (g !== f && !out.some((x) => FELD[x].name === FELD[g].name)) out.push(g);
  }
  return out;
}

/** Gefüge bei Raumtemperatur (langsam abgekühlt) */
export const gefuegeRaum = (c: number) => FELD[feld(c, 20)].name;
/** Stahl bis 2,06 % C, darüber Gusseisen (Diagramm). */
export const werkstoff = (c: number) => (c <= C_E ? 'Stahl' : 'Gusseisen');
/** untereutektoid, eutektoid, übereutektoid (nur Stahl) */
export const eutektoid = (c: number) => (gleich(c, C_S) ? 'eutektoid' : c < C_S ? 'untereutektoid' : 'übereutektoid');

// ---------------------------------------------------------------- Gitter und Gefüge (FK S. 341, 371–373; TB S. 164, 166)
export type Gitter = 'krz' | 'kfz' | 'hex';
export const GITTER: Record<Gitter, { name: string; verformbar: string; beispiele: string[] }> = {
  krz: { name: 'kubisch-raumzentriert', verformbar: 'gut', beispiele: ['Eisen unter 911 °C (Ferrit)', 'Chrom', 'Wolfram', 'Vanadium', 'Molybdän'] },
  kfz: { name: 'kubisch-flächenzentriert', verformbar: 'sehr gut', beispiele: ['Eisen über 911 °C (Austenit)', 'Aluminium', 'Kupfer', 'Nickel', 'Gold', 'Silber'] },
  hex: { name: 'hexagonal', verformbar: 'schlecht', beispiele: ['Magnesium', 'Zink', 'Titan'] },
};
/** Metalle mit ihrem Gitter (bei Raumtemperatur), nach FK S. 341 und TB S. 164 */
export const METALL_GITTER: [string, Gitter][] = [
  ['Chrom', 'krz'], ['Wolfram', 'krz'], ['Vanadium', 'krz'], ['Molybdän', 'krz'],
  ['Aluminium', 'kfz'], ['Kupfer', 'kfz'], ['Nickel', 'kfz'], ['Gold', 'kfz'], ['Silber', 'kfz'],
  ['Magnesium', 'hex'], ['Zink', 'hex'],
];

export type Gefuege = 'ferrit' | 'austenit' | 'zementit' | 'perlit' | 'martensit' | 'ledeburit';
/** Eigenschaften der Stahlgefüge (eigene Worte nach TB S. 166 und FK S. 371–373) */
export const GEFUEGE: Record<Gefuege, { name: string; gitter: string; eigenschaft: string; magnetisch: boolean }> = {
  ferrit: { name: 'Ferrit', gitter: 'α-Eisen, krz', eigenschaft: 'weich, gut umformbar, schmiert beim Zerspanen', magnetisch: true },
  austenit: { name: 'Austenit', gitter: 'γ-Eisen, kfz', eigenschaft: 'weich und zäh, gut warm umformbar (Schmieden)', magnetisch: false },
  zementit: { name: 'Zementit', gitter: 'Eisencarbid Fe₃C', eigenschaft: 'sehr hart und spröde, verschleissfest', magnetisch: true },
  perlit: { name: 'Perlit', gitter: 'Ferrit mit Streifenzementit', eigenschaft: 'streifig, hohe Festigkeit, kaum umformbar', magnetisch: true },
  martensit: { name: 'Martensit', gitter: 'verzerrtes Gitter nach dem Abschrecken', eigenschaft: 'sehr hart, verschleissfest, spröde', magnetisch: true },
  ledeburit: { name: 'Ledeburit', gitter: 'Gefüge bei 4,3 % C aus der Schmelze', eigenschaft: 'hart und spröde, nur im Gusseisen', magnetisch: true },
};

/** Schmiedebereich unlegierter Stähle, abgelesen aus TB S. 166 (auf 5 °C): [C in %, Anfang, Ende]. */
export const SCHMIEDE: [number, number, number][] = [[0.05, 1255, 850], [0.2, 1205, 825], [0.4, 1145, 800], [0.6, 1090, 775], [0.8, 1045, 760], [1, 1015, 750], [1.3, 985, 740]];
