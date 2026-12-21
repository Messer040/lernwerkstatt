// Bilder der Fall-Aufgaben (eigene Motive, A13, 21.12.2026).
// Darstellung nach Referenzen aus dem privaten Bildkatalog (Roloff/Matek Aufgabensammlung):
//   antrieb(): K0213 (Antrieb Ketten-Trogförderer: Welle mit Kettenrad, zwei Lager, Kupplung, Motor),
//              K0062 (Wellenende mit Rillenkugellager und Nabe mit Passfeder, Nabe geschnitten und schraffiert)
//   winde():   K0292, K0291 (Getriebeschema mit Motor, Ritzel z_1, Rad z_2 und Seiltrommel)
// Farben wie überall: Kräfte magenta, Längen blau, Momente grün, Drehzahl und Geschwindigkeit orange.
import { C, blatt, el, gross, kiste, line, massV, mittellinie, moment, ref, seil, strichpunkt, txt, geschw } from '../../../core/draw/svg';

type S = SVGSVGElement;
type G = SVGGElement;
const RAND = C.STAHLRAND;
const KUGEL = '#eef2f7';

const mitte = { 'text-anchor': 'middle' } as const;

/** Rechteck in einer Halbansicht (Radien r1 bis r2 über der Mittellinie cy). */
function hRect(g: G, cy: number, x1: number, x2: number, r1: number, r2: number, fill: string, stroke: string = RAND, sw = 1.4) {
  g.append(el('rect', { x: x1, y: cy - r2, width: x2 - x1, height: r2 - r1, fill, stroke, 'stroke-width': sw }));
}

/** Rillenkugellager im Schnitt (obere Hälfte): Innenring, Aussenring schraffiert, Kugel. */
function lagerHalb(s: S, g: G, cy: number, x: number, ri: number, ra: number) {
  const b = 30, t = (ra - ri) * 0.32;
  hRect(g, cy, x, x + b, ri, ri + t, ref(s, 'hat'));
  hRect(g, cy, x, x + b, ra - t, ra, ref(s, 'hat'));
  g.append(el('circle', { cx: x + b / 2, cy: cy - (ri + ra) / 2, r: (ra - ri) * 0.25, fill: KUGEL, stroke: C.INK, 'stroke-width': 1.4 }));
}

/** Spiegelt die obere Hälfte an der Mittellinie. */
function spiegeln(s: S, g: G, cy: number) {
  const u = g.cloneNode(true) as G;
  u.setAttribute('transform', `translate(0 ${2 * cy}) scale(1 -1)`);
  s.append(u);
}

/**
 * Fall 1: Antriebswelle eines Förderbands. Getriebemotor → Kupplung → Welle mit Lager A, Kettenrad (Nabe im Schnitt,
 * Passfeder) und Lager B. Halbschnitt durch Lager und Nabe, Welle ungeschnitten (Normen-Auszug: Vollwellen nicht schneiden).
 */
export function antrieb(o: { P?: string; n?: string; d?: string; F?: boolean } = {}): S {
  const s = blatt(330, 'Antriebswelle mit Kettenrad, Lager A und B');
  const cy = 165;
  const g = el('g', {});
  s.append(g);
  const rW = 20;
  // Getriebemotor (Kasten) und Kupplung
  hRect(g, cy, 118, 140, 0, 13, C.STAHL);
  hRect(g, cy, 140, 160, 0, 40, '#d4d9e2', C.INK, 1.4);
  hRect(g, cy, 163, 183, 0, 40, '#d4d9e2', C.INK, 1.4);
  // Welle (ungeschnitten)
  hRect(g, cy, 183, 600, 0, rW, C.STAHL);
  // Lager A und B mit Lagergehäuse (Stehlager, vereinfacht)
  for (const x of [222, 488]) {
    hRect(g, cy, x - 10, x + 40, 52, 68, C.GESTELL, RAND, 1.2);
    lagerHalb(s, g, cy, x, rW, 52);
  }
  // Kettenrad: Nabe geschnitten (schraffiert), Radscheibe und Zahnkranz
  hRect(g, cy, 318, 398, rW, 46, ref(s, 'hat'));
  hRect(g, cy, 346, 370, 46, 104, ref(s, 'hat'));
  hRect(g, cy, 340, 376, 104, 122, '#ffffff', C.INK, 1.6);
  // Teilkreis des Zahnkranzes (Strichpunktlinie)
  for (const y of [cy - 113, cy + 113]) line(s, 330, y, 386, y, { 'stroke-dasharray': strichpunkt(56), stroke: C.INK });
  spiegeln(s, g, cy);
  s.append(el('rect', { x: 18, y: cy - 62, width: 100, height: 124, fill: '#e6e9ef', stroke: C.INK, 'stroke-width': 1.6 }));
  // Passfeder nur oben (Nut in Welle und Nabe)
  s.append(el('rect', { x: 326, y: cy - rW - 5, width: 64, height: 10, fill: '#f3d98b', stroke: C.INK, 'stroke-width': 1.4 }));
  mittellinie(s, 120, cy, 628, cy);
  // Beschriftung
  const T = (x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { ...mitte, 'font-size': 20, ...a });
  T(68, cy + 7, 'Motor', { 'font-size': 18 });
  T(237, 30, 'A', { 'font-weight': 700, 'font-size': 24 });
  T(503, 30, 'B', { 'font-weight': 700, 'font-size': 24 });
  T(358, 24, 'Kettenrad', { 'font-size': 18 });
  T(161, cy - 52, 'Kupplung', { 'font-size': 16 });
  txt(s, 404, cy - 30, 'Passfeder', { 'font-size': 16, fill: C.INK });
  // Durchmesser der Welle
  massV(s, cy - rW, cy + rW, 440, o.d ?? '⌀d', 440);
  // Leistung und Drehzahl (orange), Drehmoment (grün)
  if (o.P) txt(s, 20, 308, o.P, { fill: C.V, 'font-weight': 600, 'font-size': 18 });
  if (o.n) txt(s, 20, 30, o.n, { fill: C.V, 'font-weight': 600, 'font-size': 18 });
  moment(s, 600, cy, 34, true);
  txt(s, 590, cy - 44, 'M', { fill: C.M, 'font-weight': 700, 'font-size': 20 });
  return gross(s, 16);
}

/** Lagerstelle im Getriebeschema: Kasten mit Kreuz oben und unten an der Welle. */
function lagerKasten(s: S, x: number, y: number) {
  for (const sg of [-1, 1]) {
    const y0 = sg < 0 ? y - 24 : y + 6;
    s.append(el('rect', { x: x - 9, y: y0, width: 18, height: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
    line(s, x - 9, y0, x + 9, y0 + 18, { 'stroke-width': 1.2 });
    line(s, x + 9, y0, x - 9, y0 + 18, { 'stroke-width': 1.2 });
  }
}

/** Zahnrad im Getriebeschema: Rechteck (Kopfkreis), Teilkreis als Strichpunktlinie. */
function radSchema(s: S, x: number, y: number, r: number, label: string, lx: number, ly: number) {
  s.append(el('rect', { x, y: y - r - 4, width: 26, height: 2 * r + 8, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  for (const yy of [y - r, y + r]) line(s, x - 5, yy, x + 31, yy, { 'stroke-dasharray': strichpunkt(36) });
  txt(s, lx, ly, label, { 'font-size': 18, 'font-weight': 600 });
}

/** Fall 2: Seilwinde. Motor mit Ritzel z_1, Rad z_2 auf der Trommelwelle, Seiltrommel, Last m. Getriebeschema in der Seitenansicht. */
export function winde(o: { z1?: string; z2?: string; dT?: string; m?: string; v?: string; eta?: string } = {}): S {
  const s = blatt(380, 'Seilwinde: Motor, Ritzel, Rad und Seiltrommel');
  const yM = 80, yT = 196, r1 = 24, r2 = 92;
  // Motor
  s.append(el('rect', { x: 16, y: yM - 34, width: 86, height: 68, fill: '#e6e9ef', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, 59, yM + 6, 'Motor', { ...mitte, 'font-size': 18 });
  // Wellen (grau)
  s.append(el('rect', { x: 102, y: yM - 5, width: 352, height: 10, fill: '#8d97a3', stroke: RAND }));
  s.append(el('rect', { x: 140, y: yT - 6, width: 314, height: 12, fill: '#8d97a3', stroke: RAND }));
  for (const x of [150, 440]) { lagerKasten(s, x, yM); lagerKasten(s, x, yT); }
  // Seiltrommel
  s.append(el('rect', { x: 186, y: yT - 52, width: 150, height: 104, fill: C.STAHL, stroke: RAND, 'stroke-width': 1.6 }));
  for (let x = 196; x < 336; x += 12) line(s, x, yT - 52, x + 6, yT + 52, { stroke: RAND, 'stroke-width': 0.8 });
  txt(s, 261, yT - 60, 'Seiltrommel', { ...mitte, 'font-size': 16 });
  // Ritzel und Rad (Teilkreise berühren sich)
  radSchema(s, 380, yM, r1, o.z1 ?? 'z_1', 300, yM - 34);
  radSchema(s, 380, yT, r2, o.z2 ?? 'z_2', 412, yT + 82);
  mittellinie(s, 102, yM, 470, yM);
  mittellinie(s, 130, yT, 470, yT);
  // Seil und Last
  seil(s, 196, yT + 52, 196, 302);
  kiste(s, 160, 302, 72, 50);
  txt(s, 196, 334, o.m ?? 'm', { ...mitte, 'font-size': 18, 'font-weight': 600 });
  geschw(s, 252, 340, 252, 292, o.v ?? 'v', 262, 318);
  // Trommeldurchmesser
  massV(s, yT - 52, yT + 52, 520, o.dT ?? 'd_T', 340);
  if (o.eta) txt(s, 470, 340, o.eta, { 'font-size': 18 });
  return gross(s, 16);
}
