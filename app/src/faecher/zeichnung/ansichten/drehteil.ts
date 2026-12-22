// Drehteile (rotationssymmetrisch) in Ansicht, Vollschnitt, Halbschnitt und Teilschnitt. Achse waagrecht.
// Regeln: TB S. 74–75, NA S. 50–51. Im Schnitt: Schnittfläche schraffiert, Umlaufkanten hinter der Schnittebene gezeichnet,
// keine verdeckten Kanten. Halbschnitt: Schnitthälfte bei waagrechter Mittellinie bevorzugt unten, Ansichtshälfte ohne verdeckte Kanten.
// Teilschnitt: Bruchlinie als schmale Freihandlinie (NA S. 51).
import { C, LB, el } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';
import { schraffurMuster } from './koerper';

type S = SVGSVGElement;
/** Absätze von links nach rechts: [Länge, Durchmesser] in mm. innen: Bohrung von links (Durchmesser 0 = keine Bohrung). */
export interface Drehteil { name: string; aussen: [number, number][]; innen?: [number, number][] }

/** Eigene Übungsteile (Masse in mm). */
export const DREHTEILE: Drehteil[] = [
  { name: 'Bundbuchse', aussen: [[10, 60], [30, 40]], innen: [[28, 24], [12, 30]] },
  { name: 'Stufenbuchse', aussen: [[15, 50], [25, 38], [12, 30]], innen: [[20, 22], [32, 16]] },
  { name: 'Hülse', aussen: [[50, 40]], innen: [[15, 28], [35, 20]] },
  { name: 'Lagerdeckel', aussen: [[8, 70], [14, 52]], innen: [[10, 30], [12, 20]] },
];
/** Welle mit Sackloch für den Teilschnitt. */
export const WELLE_SACKLOCH: Drehteil = { name: 'Welle mit Sackloch', aussen: [[45, 36], [35, 28]], innen: [[18, 14]] };

/** Abschnitte [x0, x1, Radius] einer Stufenfolge. */
function abschnitte(st: [number, number][] | undefined): [number, number, number][] {
  const r: [number, number, number][] = [];
  let x = 0;
  for (const [l, d] of st ?? []) { r.push([x, x + l, d / 2]); x += l; }
  return r;
}
export const laenge = (t: Drehteil) => t.aussen.reduce((a, s) => a + s[0], 0);
export const dMax = (t: Drehteil) => Math.max(...t.aussen.map((s) => s[1]));
const radius = (ab: [number, number, number][], x: number) => ab.find((a) => x >= a[0] && x < a[1])?.[2] ?? 0;

export type DArt = 'ansicht' | 'voll' | 'halb' | 'teil';
/** Zeichenfehler für «Fehler finden». */
export type DFehler = 'verdeckt' | 'bohrungSchraffiert' | 'umlaufFehlt' | 'stirnFehlt' | 'richtung';

export interface DOpt {
  /** Ansicht: verdeckte Bohrung zeigen */
  verdeckt?: boolean;
  fehler?: DFehler | null;
  /** Breite der schmalen Linie (breit = 2 · ds) */
  ds?: number;
  farbe?: string;
  /** Schraffurabstand in Bildeinheiten */
  abstand?: number;
  /** Teilschnitt: geschnitten von x = 0 bis bis (mm) */
  bis?: number;
}

/** Punkte der Freihandlinie wie grundlagen/bilder.ts (gleiche Formel), damit die Schraffur genau dort endet. */
export function freihandPunkte(x1: number, y1: number, x2: number, y2: number, ds: number): string[] {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux, a = 2.5 + 1.5 * ds;
  const P = (t: number, q: number) => `${(x1 + ux * t + nx * q).toFixed(1)},${(y1 + uy * t + ny * q).toFixed(1)}`;
  const pts: string[] = [];
  for (let t = 0; t <= len; t += 3) pts.push(P(t, Math.min(1, t / 25, (len - t) / 25) * (a * Math.sin(t * 0.05) + 0.6 * a * Math.sin(t * 0.13 + 1))));
  pts.push(P(len, 0));
  return pts;
}

/** Zeichnet das Drehteil: (x0, ya) = linkes Ende auf der Achse, m = Bildeinheiten pro mm. */
export function drehteil(s: S, t: Drehteil, x0: number, ya: number, m: number, art: DArt, o: DOpt = {}) {
  const ds = o.ds ?? LB.schmal, f = o.fehler ?? null, farbe = o.farbe ?? C.INK;
  const A = abschnitte(t.aussen), I = abschnitte(t.innen).filter((a) => a[2] > 0);
  const L = laenge(t);
  const xc = art === 'teil' ? (o.bis ?? L / 2) : L; // Ende des geschnittenen Bereichs
  const X = (x: number) => x0 + x * m, Y = (y: number) => ya - y * m;
  const sicht = (x1: number, y1: number, x2: number, y2: number) => linie(s, '01.2', X(x1), Y(y1), X(x2), Y(y2), { ds, farbe });
  const verd = (x1: number, y1: number, x2: number, y2: number) => linie(s, '02.1', X(x1), Y(y1), X(x2), Y(y2), { ds, farbe });
  const ri = (x: number) => radius(I, x), Ra = (x: number) => radius(A, x);
  // geschnittene Hälften: +1 = oben, −1 = unten
  const geschnitten: number[] = art === 'voll' || art === 'teil' ? [1, -1] : art === 'halb' ? [-1] : [];
  const imSchnitt = (h: number, x: number) => geschnitten.includes(h) && x <= xc + 1e-9;
  // --- Schraffur (zuerst, Linien darüber)
  const hat = schraffurMuster(s, 'dt', { abstand: o.abstand ?? 8, ds, farbe });
  const hat2 = schraffurMuster(s, 'dt2', { abstand: o.abstand ?? 8, ds, farbe, winkel: -45 });
  // Schraffur beim Teilschnitt etwas über die Bruchlinie hinaus, der Clip schneidet sie genau ab
  const xh = art === 'teil' ? Math.min(L, xc + 7 / m) : L;
  const xs = [...new Set([0, xh, ...A.flatMap((a) => [a[0], a[1]]), ...I.flatMap((a) => [a[0], a[1]])])].filter((x) => x <= xh).sort((a, b) => a - b);
  // Teilschnitt: Schraffur endet genau an der Freihandlinie
  let clip = '';
  if (art === 'teil') {
    const R = Ra(xc - 1e-6), pts = freihandPunkte(X(xc), Y(R), X(xc), Y(-R), ds);
    const id = `${s.getAttribute('data-mid')}tc${Math.round(X(0))}x${Math.round(ya)}`;
    s.querySelector('defs')!.append(el('clipPath', { id }, el('path', { d: `M${X(0) - 6},${Y(R) - 6} L${pts.join(' L')} L${X(0) - 6},${Y(-R) + 6} Z` })));
    clip = `url(#${id})`;
  }
  for (const h of geschnitten) {
    const aussen: string[] = [], innen: string[] = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const xm = (xs[i] + xs[i + 1]) / 2, R = Ra(xm), r = f === 'bohrungSchraffiert' ? 0 : ri(xm);
      aussen.push(`${X(xs[i])},${Y(h * R)} ${X(xs[i + 1])},${Y(h * R)}`);
      innen.unshift(`${X(xs[i + 1])},${Y(h * r)} ${X(xs[i])},${Y(h * r)}`);
    }
    const muster = f === 'richtung' && h === -1 ? hat2 : hat;
    s.append(el('path', { d: `M${aussen.join(' L')} L${innen.join(' L')} Z`, fill: muster, stroke: 'none', ...(clip ? { 'clip-path': clip } : {}) }));
  }
  // --- Mittellinie
  linie(s, '04.1', X(-4), ya, X(L + 4), ya, { ds, punktMin: 2.2 * ds, farbe });
  // --- Aussenkontur
  for (const h of [1, -1]) for (const [a, b, R] of A) sicht(a, h * R, b, h * R);
  // Absätze aussen und Stirnflächen
  for (const x of [0, ...A.map((a) => a[1])]) {
    const links = x === 0 ? 0 : Ra(x - 1e-6), rechts = x === L ? 0 : Ra(x + 1e-6);
    const Rg = Math.max(links, rechts), Rk = Math.min(links, rechts);
    for (const h of [1, -1]) {
      if (!imSchnitt(h, x)) { sicht(x, 0, x, h * Rg); continue; }
      // Stirnflächen: Die hintere Hälfte der Bohrungskante ist sichtbar, die Linie geht über die Bohrung durch (TB S. 74, TopDesign S. 49)
      if (f !== 'stirnFehlt' && (x === 0 || x === L)) { sicht(x, 0, x, h * Rg); continue; }
      // Absatz aussen: Linie nur über den Absatz, nicht durch die Schnittfläche (Fehler «Stirnkante fehlt»: nur die Schnittfläche)
      const r = x === 0 ? ri(1e-6) : x === L ? ri(L - 1e-6) : Math.max(ri(x - 1e-6), ri(x + 1e-6));
      const von = Rk > 0 ? Rk : r;
      if (Rg > von) sicht(x, h * von, x, h * Rg);
    }
  }
  // --- Bohrung im Schnitt: Mantellinien und Umlaufkanten
  for (const h of geschnitten) for (const [a, b, r] of I) if (a < xc) sicht(a, h * r, Math.min(b, xc), h * r);
  const grenzenI = [...new Set(I.flatMap((a) => [a[0], a[1]]))].filter((x) => x > 0 && x < L);
  for (const x of grenzenI) {
    const rg = Math.max(ri(x - 1e-6), ri(x + 1e-6));
    const rk = Math.min(ri(x - 1e-6), ri(x + 1e-6));
    // Fehler «Umlaufkante fehlt»: nur der Rand der Schnittfläche (rk bis rg) bleibt, die Kante hinter der Schnittebene fehlt
    for (const h of geschnitten) if (x < xc) sicht(x, f === 'umlaufFehlt' ? h * rk : 0, x, h * rg);
  }
  // --- verdeckte Bohrung in der Ansicht (bzw. Fehler: in der Ansichtshälfte des Halbschnitts)
  const zeig = (art === 'ansicht' && o.verdeckt) || f === 'verdeckt';
  if (zeig) for (const h of [1, -1].filter((h) => !geschnitten.includes(h))) {
    for (const [a, b, r] of I) verd(a, h * r, b, h * r);
    for (const x of grenzenI) verd(x, 0, x, h * Math.max(ri(x - 1e-6), ri(x + 1e-6)));
  }
  // --- Teilschnitt: Bruchlinie (schmale Freihandlinie)
  if (art === 'teil') linie(s, 'freihand', X(xc), Y(Ra(xc - 1e-6)), X(xc), Y(-Ra(xc - 1e-6)), { ds, farbe });
  return { L, D: dMax(t) };
}
