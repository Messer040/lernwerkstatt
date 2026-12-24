// Bilder für «Zusammenbau lesen: Lagerung und Kupplung» (R2, 18.12.2026).
// Eigene Zeichnungen nach der Art der Vorlagen Machine World 4.10.12 (Lagerung 6206) und 4.10.13 (Schnellverschlusskupplung).
// Nichts abgezeichnet. Darstellung nach Normen-Auszug: Schraffur 45°, gleiches Teil gleiche Schraffur, Nachbarteile verschieden
// (NA S. 53); Wellen, Schrauben, Kugeln und Ventilkegel ungeschnitten (NA S. 51, 2.4.4); schmale Schnittflächen geschwärzt
// (NA S. 54, Fig. 54/1); Halbschnitt ohne verdeckte Kanten (NA S. 51); Wälzlager und Dichtung vereinfacht (NA S. 151).
import { C, LB, blatt, el, line, txt } from '../../../core/draw/svg';
import { marke, mitte, schraffur } from './bilder';

type S = SVGSVGElement;
const K = LB.breit;
type P = [number, number];

/** Zeichenfläche in mm: x längs der Achse, r = Abstand von der Achse. unten = Seite unter der Achse. */
function raster(ox: number, ya: number, k: number) {
  const X = (x: number) => ox + x * k;
  const Y = (r: number, unten = false) => (unten ? ya + r * k : ya - r * k);
  const pts = (p: P[], unten = false) => p.map(([x, r]) => `${X(x).toFixed(1)},${Y(r, unten).toFixed(1)}`).join(' ');
  return { X, Y, pts };
}

const polyg = (s: S, points: string, fill: string, sw: number = K) =>
  s.append(el('polygon', { points, fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));

/** Fläche an der Achse: gefüllt, Umriss ohne die Kante auf der Achse (dort liegt die Mittellinie). */
function anAchse(s: S, points: string, fill: string) {
  s.append(el('polygon', { points, fill, stroke: 'none' }));
  s.append(el('polyline', { points, fill: 'none', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
}

/** Freihand-Bruchlinie (schmal) senkrecht von y1 bis y2. */
function bruch(s: S, x: number, y1: number, y2: number) {
  const h = y2 - y1;
  s.append(el('path', { d: `M${x},${y1} c6,${h * 0.25} -6,${h * 0.45} 0,${h * 0.6} s-5,${h * 0.3} 0,${h * 0.4}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
}

// ================================================================= Lagerung mit zwei Rillenkugellagern 6206

export type LPos = 'gehaeuse' | 'deckel' | 'welle' | 'lager' | 'huelse' | 'schraube' | 'rwdr' | 'oring';
export const LPOS: LPos[] = ['gehaeuse', 'deckel', 'welle', 'lager', 'huelse', 'schraube', 'rwdr', 'oring'];
export const LPOS_NAME: Record<LPos, string> = {
  gehaeuse: 'Gehäuse', deckel: 'Lagerdeckel', welle: 'Welle', lager: 'Rillenkugellager', huelse: 'Distanzhülse',
  schraube: 'Zylinderschraube', rwdr: 'Radial-Wellendichtring', oring: 'O-Ring',
};
/** Fehler in der Lagerung (für «Fehler finden»). */
export type LFehler = 'welle' | 'deckel' | 'kugel' | 'schraube';
/** Flächen mit Buchstaben (für «gleiche Schraffur»). */
export type LFlaeche = 'A' | 'B' | 'C' | 'D';

const LK = 3.2, LOX = 30, LYA = 258;

/**
 * Lagerung einer Welle ⌀30 mit zwei Rillenkugellagern 6206 im Schnitt (nur über der Achse, wie in der Vorlage).
 * Links Lagerdeckel mit Radial-Wellendichtring (allgemeines Symbol, NA Fig. 151/1) und O-Ring (geschwärzt), rechts Spaltdichtung
 * mit Rillen in der Gehäusewand. Die Schmierbohrung trennt das Gehäuse in der Schnittebene in zwei Flächen.
 */
export function lagerung(o: { nummern?: LPos[]; fehler?: LFehler | null; vereinfacht?: boolean; flaechen?: LFlaeche[] } = {}): S {
  const s = blatt(330, 'Lagerung mit zwei Rillenkugellagern im Schnitt');
  const { X, Y, pts } = raster(LOX, LYA, LK);
  const hG = schraffur(s, 'lg', 45, 9), hD = schraffur(s, 'ld', -45, 9), hH = schraffur(s, 'lh', -45, 5);
  const hA = schraffur(s, 'la', 45, 4), hI = schraffur(s, 'li', -45, 4);
  const hDeckel = o.fehler === 'deckel' ? hG : hD;

  // Welle ⌀30 mit Bund ⌀36 zwischen den Lagern (ungeschnitten, Enden mit Bruchlinie)
  const welle: P[] = [[0, 0], [0, 15], [60, 15], [60, 18], [120, 18], [120, 15], [182, 15], [182, 0]];
  s.append(el('polygon', { points: pts(welle), fill: o.fehler === 'welle' ? schraffur(s, 'lw', 45, 7) : '#fff', stroke: 'none' }));
  line(s, X(0), Y(15), X(60), Y(15), { 'stroke-width': K }); line(s, X(60), Y(15), X(60), Y(18), { 'stroke-width': K });
  line(s, X(60), Y(18), X(120), Y(18), { 'stroke-width': K }); line(s, X(120), Y(18), X(120), Y(15), { 'stroke-width': K });
  line(s, X(120), Y(15), X(182), Y(15), { 'stroke-width': K });
  bruch(s, X(0), Y(15), Y(0)); bruch(s, X(182), Y(15), Y(0));

  // Gehäuse: zwei Flächen links und rechts der Schmierbohrung, gleiche Schraffur. Rechts die Wand mit Spaltdichtung.
  polyg(s, pts([[34, 31], [34, 52], [88, 52], [88, 31]]), hG);
  polyg(s, pts([[92, 31], [92, 52], [150, 52], [150, 15.8], [136, 15.8], [136, 31]]), hG);
  // Rillen der Spaltdichtung
  for (const x of [139, 143, 147]) polyg(s, pts([[x, 15.8], [x, 17.4], [x + 1.6, 17.4], [x + 1.6, 15.8]]), '#fff', LB.schmal * 1.4);
  // Gewindeloch für die Zylinderschraube (Sackloch)
  polyg(s, pts([[34, 40], [49, 40], [51, 43], [49, 46], [34, 46]]), '#fff', LB.schmal * 1.4);

  // Lagerdeckel mit Zentrieransatz, Sitz für den Wellendichtring und Nut für den O-Ring
  polyg(s, pts([[16, 21], [16, 52], [34, 52], [34, 31], [37, 31], [37, 28.6], [41, 28.6], [41, 31], [44, 31], [44, 25.5], [27, 25.5], [27, 17], [24, 17], [24, 21]]), hDeckel);
  // Durchgangsloch für die Schraube
  polyg(s, pts([[16, 39.6], [34, 39.6], [34, 46.4], [16, 46.4]]), '#fff', LB.schmal * 1.4);

  // Distanzhülse zwischen den Aussenringen, mit Schmierloch
  polyg(s, pts([[60, 26], [60, 31], [88, 31], [88, 26]]), hH);
  polyg(s, pts([[92, 26], [92, 31], [120, 31], [120, 26]]), hH);

  // Rillenkugellager 6206 (d 30, D 62, B 16)
  for (const x0 of [44, 120]) {
    if (o.vereinfacht) {
      // NA Fig. 151/4: Viereck mit freistehendem, aufrechtem Kreuz
      polyg(s, pts([[x0, 15], [x0, 31], [x0 + 16, 31], [x0 + 16, 15]]), '#fff');
      const cx = X(x0 + 8), cy = Y(23), a = 4.5 * LK;
      line(s, cx - a, cy, cx + a, cy, { 'stroke-width': K }); line(s, cx, cy - a, cx, cy + a, { 'stroke-width': K });
      continue;
    }
    polyg(s, pts([[x0, 25.5], [x0, 31], [x0 + 16, 31], [x0 + 16, 25.5]]), hA);
    polyg(s, pts([[x0, 15], [x0, 20.5], [x0 + 16, 20.5], [x0 + 16, 15]]), hI);
    s.append(el('circle', { cx: X(x0 + 8), cy: Y(23), r: 4.75 * LK, fill: o.fehler === 'kugel' ? schraffur(s, `lk${x0}`, 45, 4) : '#fff', stroke: C.INK, 'stroke-width': K }));
    line(s, X(x0 + 8) - 4, Y(23), X(x0 + 8) + 4, Y(23)); line(s, X(x0 + 8), Y(23) - 4, X(x0 + 8), Y(23) + 4);
  }

  // Radial-Wellendichtring 30 × 42 × 7: allgemeines Symbol (Viereck mit Diagonalkreuz)
  polyg(s, pts([[16, 15], [16, 21], [23, 21], [23, 15]]), '#fff');
  line(s, X(16), Y(21), X(23), Y(15)); line(s, X(16), Y(15), X(23), Y(21));
  // O-Ring (schmale Schnittfläche, geschwärzt)
  s.append(el('circle', { cx: X(39), cy: Y(29.8), r: 1.3 * LK, fill: C.INK }));

  // Zylinderschraube M6 (ungeschnitten): Kopf links aussen, Schaft durch den Deckel ins Gehäuse
  const hS = o.fehler === 'schraube' ? schraffur(s, 'ls', 45, 5) : '#fff';
  polyg(s, pts([[10, 38], [10, 48], [16, 48], [16, 38]]), hS);
  polyg(s, pts([[16, 40], [16, 46], [46, 46], [46, 40]]), hS);
  line(s, X(34), Y(40.6), X(46), Y(40.6)); line(s, X(34), Y(45.4), X(46), Y(45.4));
  mitte(s, X(5), Y(43), X(54), Y(43));

  // Mittellinien: Wellenachse, Schmierbohrung, Kugeln
  mitte(s, X(-6), Y(0), X(188), Y(0));
  mitte(s, X(90), Y(24), X(90), Y(56));
  txt(s, X(176), Y(15) + 22, '⌀30', { 'font-size': 20, fill: C.L, 'text-anchor': 'end' });

  // Flächen mit Buchstaben (weisses Feld, damit die Schraffur den Buchstaben nicht kreuzt: NA Fig. 53/5)
  const FL: Record<LFlaeche, P> = { A: [60, 43], B: [118, 43], C: [21, 32], D: [74, 28.5] };
  (o.flaechen ?? []).forEach((f) => {
    const [x, r] = FL[f];
    s.append(el('rect', { x: X(x) - 11, y: Y(r) - 12, width: 22, height: 24, fill: '#fff' }));
    txt(s, X(x), Y(r) + 7, f, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L });
  });

  // Positionsnummern: Kreis oben oder unten, Punkt auf dem Teil
  const ORT: Record<LPos, [number, number, number, number]> = {
    gehaeuse: [X(140), 36, X(140), Y(44)],
    deckel: [X(30), 36, X(28), Y(49)],
    schraube: [X(4), 120, X(12), Y(44)],
    huelse: [X(106), 36, X(106), Y(28.5)],
    lager: [X(72), 36, X(52), Y(30)],
    welle: [X(160), 300, X(160), Y(8)],
    rwdr: [X(12), 300, X(19.5), Y(16.5)],
    oring: [X(55), 300, X(39), Y(29.8)],
  };
  (o.nummern ?? []).forEach((p, i) => marke(s, ORT[p][0], ORT[p][1], String(i + 1), { zu: [ORT[p][2], ORT[p][3]] }));
  return s;
}

// ================================================================= Schnellverschlusskupplung im Halbschnitt

export type KPos = 'muffe' | 'stecker' | 'huelse' | 'kugel' | 'feder' | 'kegel' | 'oring';
export const KPOS: KPos[] = ['muffe', 'stecker', 'huelse', 'kugel', 'feder', 'kegel', 'oring'];
export const KPOS_NAME: Record<KPos, string> = {
  muffe: 'Kupplungsmuffe', stecker: 'Kupplungsstecker', huelse: 'Schiebehülse', kugel: 'Kugel', feder: 'Druckfeder', kegel: 'Ventilkegel', oring: 'O-Ring',
};
/** Markierte Stellen in der Kupplung. */
export type KStelle = 'raendel' | 'oring' | 'kugel' | 'muffe2';

const KK = 3.3, KOX = 40, KYA = 168;

/**
 * Schnellverschlusskupplung (gekuppelt) im Halbschnitt: oben Ansicht, unten Schnitt, getrennt durch die Mittellinie.
 * Links Kupplungsmuffe mit Schiebehülse (gerändelt) und Kugeln, rechts Kupplungsstecker. In beiden ein Ventilkegel mit Druckfeder;
 * die Stössel drücken sich gegenseitig auf, das Öl fliesst. Die Kugelbohrung trennt die Muffe im Schnitt in zwei Flächen.
 */
export function kupplungHalb(o: { nummern?: KPos[]; stellen?: KStelle[]; vollschnitt?: boolean } = {}): S {
  const s = blatt(330, 'Schnellverschlusskupplung im Halbschnitt');
  const { X, Y, pts } = raster(KOX, KYA, KK);
  const hM = schraffur(s, 'km', 45, 8), hS = schraffur(s, 'ks', -45, 8), hH = schraffur(s, 'kh', -45, 4);

  // Oben: Ansicht (nur sichtbare Kanten, keine verdeckten)
  const ansicht = (unten: boolean) => {
    const aussen: P[] = [[0, 0], [0, 10.5], [18, 10.5], [18, 15.5], [36, 15.5], [36, 14], [50, 14], [50, 19], [100, 19], [100, 12], [130, 12], [130, 15.5], [148, 15.5], [148, 10.5], [170, 10.5], [170, 0]];
    anAchse(s, pts(aussen, unten), '#fff');
    for (const x of [18, 36, 50, 100, 130, 148]) {
      const r = Math.min(...aussen.filter((p) => p[0] === x).map((p) => p[1]));
      line(s, X(x), Y(0, unten), X(x), Y(r, unten), { 'stroke-width': K });
    }
    // Sechskant: Kanten der Seitenflächen
    for (const x of [18, 130]) line(s, X(x), Y(7.75, unten), X(x + 18), Y(7.75, unten), { 'stroke-width': K });
    // Aussengewinde: Kernlinie schmal
    line(s, X(0), Y(9.3, unten), X(15), Y(9.3, unten)); line(s, X(151), Y(9.3, unten), X(170), Y(9.3, unten));
    line(s, X(15), Y(10.5, unten), X(15), Y(9.3, unten), { 'stroke-width': K }); line(s, X(151), Y(10.5, unten), X(151), Y(9.3, unten), { 'stroke-width': K });
    // Rändel (Kreuzrändel) auf der Schiebehülse
    const x1 = X(56), x2 = X(94), y1 = Y(19, unten), y2 = Y(14.6, unten), d = 9;
    const g = el('g', {});
    for (let x = x1 - (y2 - y1) * (unten ? -1 : 1); x < x2; x += d) {
      g.append(el('line', { x1: x, y1, x2: x + Math.abs(y2 - y1), y2, stroke: C.INK, 'stroke-width': 0.8 }));
      g.append(el('line', { x1: x + Math.abs(y2 - y1), y1, x2: x, y2, stroke: C.INK, 'stroke-width': 0.8 }));
    }
    const cp = el('clipPath', { id: `${s.getAttribute('data-mid')}rk${unten ? 'u' : 'o'}` }, el('rect', { x: x1, y: Math.min(y1, y2), width: x2 - x1, height: Math.abs(y2 - y1) }));
    s.querySelector('defs')!.append(cp);
    g.setAttribute('clip-path', `url(#${cp.getAttribute('id')})`);
    s.append(g);
    line(s, x1, y2, x2, y2); line(s, x1, y1, x1, y2); line(s, x2, y1, x2, y2);
  };
  ansicht(false);

  // Unten: Schnitt
  const U = true;
  const schnitt = (unten: boolean) => {
    // Kupplungsmuffe (zwei Flächen: hinter und vor der Kugelbohrung)
    polyg(s, pts([[0, 10.5], [18, 10.5], [18, 15.5], [36, 15.5], [36, 14], [84, 14], [84, 9], [82, 9], [82, 11], [79, 11], [79, 9], [77, 9], [77, 5.5], [74, 5.5], [72, 8], [40, 8], [40, 5], [0, 5]], unten), hM);
    polyg(s, pts([[89, 9], [89, 14], [95, 14], [95, 9]], unten), hM);
    // Schiebehülse
    polyg(s, pts([[50, 14], [50, 19], [100, 19], [100, 14]], unten), hH);
    // Kupplungsstecker
    polyg(s, pts([[78, 5.5], [78, 9], [84, 9], [84, 8.4], [89, 8.4], [89, 9], [100, 9], [100, 12], [130, 12], [130, 15.5], [148, 15.5], [148, 10.5], [170, 10.5], [170, 5], [122, 5], [122, 8], [92, 8], [90, 5.5]], unten), hS);
    // Gewinde im Schnitt: Kernlinie schmal
    line(s, X(0), Y(9.3, unten), X(15), Y(9.3, unten)); line(s, X(151), Y(9.3, unten), X(170), Y(9.3, unten));
    // Bohrungskanten hinter der Schnittebene an Stirnseiten und Absätzen (TB S. 74), nur wo die Bohrung frei ist
    // [x, von r, bis r]: unter r = 2,5 verdeckt der Stössel des Ventilkegels die Kante.
    for (const [x, r0, r1] of [[0, 0, 5], [40, 0, 5], [72, 2.5, 8], [74, 2.5, 5.5], [77, 2.5, 5.5], [78, 2.5, 5.5], [90, 2.5, 5.5], [92, 2.5, 8], [122, 0, 5], [170, 0, 5]])
      line(s, X(x), Y(r0, unten), X(x), Y(r1, unten), { 'stroke-width': K });
    // Ventilkegel (ungeschnitten)
    anAchse(s, pts([[52, 0], [52, 7], [66, 7], [70, 2.5], [78, 2.5], [78, 0]], unten), '#fff');
    anAchse(s, pts([[78, 0], [78, 2.5], [93, 2.5], [97, 7], [110, 7], [110, 0]], unten), '#fff');
    line(s, X(66), Y(7, unten), X(66), Y(0, unten)); line(s, X(97), Y(7, unten), X(97), Y(0, unten));
    // Druckfedern: Drahtquerschnitte geschwärzt
    for (const [a, b] of [[40, 52], [110, 122]]) {
      for (let x = a + 1.2; x < b; x += 2.4) s.append(el('circle', { cx: X(x), cy: Y(6.2, unten), r: 0.75 * KK, fill: C.INK }));
    }
    // Kugel (ungeschnitten)
    s.append(el('circle', { cx: X(86.5), cy: Y(11.2, unten), r: 2.5 * KK, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
    // O-Ring (schmale Schnittfläche, geschwärzt)
    s.append(el('circle', { cx: X(80.5), cy: Y(10, unten), r: 1.1 * KK, fill: C.INK }));
  };
  schnitt(U);
  if (o.vollschnitt) schnitt(false);

  mitte(s, X(-8), Y(0), X(178), Y(0));

  const ST: Record<KStelle, [string, number, number, number, number]> = {
    raendel: ['A', X(75), 40, X(75), Y(17)],
    oring: ['B', X(66), 296, X(80.5), Y(10, U)],
    kugel: ['C', X(108), 296, X(86.5), Y(13, U)],
    muffe2: ['D', X(92), 40, X(92), Y(12.5, U)],
  };
  (o.stellen ?? []).forEach((k) => {
    const [t, x, y, zx, zy] = ST[k];
    marke(s, x, y, t, { zu: [zx, zy], farbe: '#e8890c' });
  });
  const ORT: Record<KPos, [number, number, number, number]> = {
    muffe: [X(25), 296, X(25), Y(12, U)],
    stecker: [X(140), 296, X(140), Y(12, U)],
    huelse: [X(62), 40, X(62), Y(17)],
    kugel: [X(108), 296, X(86.5), Y(13, U)],
    feder: [X(44), 296, X(45.8), Y(6.2, U)],
    kegel: [X(104), 40, X(104), Y(3.5, U)],
    oring: [X(66), 296, X(80.5), Y(10, U)],
  };
  (o.nummern ?? []).forEach((p, i) => marke(s, ORT[p][0], ORT[p][1], String(i + 1), { zu: [ORT[p][2], ORT[p][3]] }));
  return s;
}
