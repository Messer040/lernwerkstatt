// Bilder der Fall-Aufgaben (eigene Motive, A13, 21.12.2026).
// Darstellung nach Referenzen aus dem privaten Bildkatalog (Roloff/Matek Aufgabensammlung):
//   antrieb(): K0213 (Antrieb Ketten-Trogförderer: Welle mit Kettenrad, zwei Lager, Kupplung, Motor),
//              K0062 (Wellenende mit Rillenkugellager und Nabe mit Passfeder, Nabe geschnitten und schraffiert)
//   winde():   K0292, K0291 (Getriebeschema mit Motor, Ritzel z_1, Rad z_2 und Seiltrommel)
//   getriebeWelle(): K0384 (Getriebewelle mit Rad zwischen Fest- und Loslager, Masse von Lagermitte zu Radmitte, Zahnkraft am Teilkreis)
//   scheibenkupplung(): K0131, K0224 (Scheibenkupplung im Halbschnitt, Schraube auf dem Lochkreis, F_V als Zug in der Schraube)
// Farben wie überall: Kräfte magenta, Längen blau, Momente grün, Drehzahl und Geschwindigkeit orange.
import { C, blatt, el, gross, kiste, kraft, line, massH, massV, mittellinie, moment, ref, seil, strichpunkt, txt, geschw } from '../../../core/draw/svg';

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

/** Senkrechtes Durchmessermass, Masszahl im freien Bereich über der Welle (bei Höhe yZahl), nicht auf der Welle. */
function durchmesser(s: S, y1: number, y2: number, x: number, label: string, xa: number, yZahl: number) {
  massV(s, y1, y2, x, '', xa);
  const tx = x - 8;
  txt(s, tx, yZahl, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': 20, transform: `rotate(-90 ${tx} ${yZahl})` });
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
  T(150, cy - 74, 'Kupplung', { 'font-size': 18 });
  txt(s, 386, cy - 62, 'Passfeder', { 'font-size': 18, fill: C.INK });
  line(s, 418, cy - 56, 386, cy - 25, { 'stroke-width': 1.4 });
  // Durchmesser der Welle
  // Masszahl unter der Welle: auf der Welle ist zu wenig Platz, dort liefe die Mittellinie durch die Zahl
  line(s, 556, cy + rW, 556, cy + 78);
  durchmesser(s, cy - rW, cy + rW, 556, o.d ?? '⌀d', 556, cy + 52);
  // Leistung und Drehzahl (orange), Drehmoment (grün)
  if (o.P) txt(s, 20, 308, o.P, { fill: C.V, 'font-weight': 600, 'font-size': 18 });
  if (o.n) txt(s, 20, 30, o.n, { fill: C.V, 'font-weight': 600, 'font-size': 18 });
  moment(s, 600, cy, 34, true);
  txt(s, 590, cy - 44, 'M', { fill: C.M, 'font-weight': 700, 'font-size': 20 });
  return gross(s, 18);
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
  return gross(s, 18);
}

/**
 * Fall 3: Getriebewelle mit Stirnrad zwischen Festlager A und Loslager B. Rad im Schnitt, Welle ungeschnitten.
 * Zahnnormalkraft F_n oben am Teilkreis, Masse a und l unten (von Lagermitte zu Radmitte).
 */
export function getriebeWelle(o: { a: number; l: number; aT?: string; lT?: string; d?: string; F?: string; frage?: boolean }): S {
  const s = blatt(372, 'Getriebewelle mit Stirnrad zwischen Lager A und B');
  const cy = 196, xA = 110, xB = 530, xg = xA + ((xB - xA) * o.a) / o.l, rW = 18, rT = 84;
  const g = el('g', {});
  s.append(g);
  hRect(g, cy, 30, 610, 0, rW, C.STAHL);
  lagerHalb(s, g, cy, xA - 15, rW, 46);
  lagerHalb(s, g, cy, xB - 15, rW, 46);
  hRect(g, cy, xg - 26, xg + 26, rW, 34, ref(s, 'hat'));
  hRect(g, cy, xg - 18, xg + 18, 34, rT + 6, ref(s, 'hat'));
  line(s, xg - 28, cy - rT, xg + 28, cy - rT, { 'stroke-dasharray': strichpunkt(56), stroke: C.INK });
  line(s, xg - 28, cy + rT, xg + 28, cy + rT, { 'stroke-dasharray': strichpunkt(56), stroke: C.INK });
  spiegeln(s, g, cy);
  mittellinie(s, 20, cy, 622, cy);
  for (const x of [xA, xB]) mittellinie(s, x, cy - 62, x, cy + 104);
  mittellinie(s, xg, cy - 104, xg, cy + 104);
  const T = (x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { ...mitte, 'font-size': 18, ...a });
  T(xA, 104, o.frage ? 'Lager A' : 'Festlager A');
  T(xB, 104, o.frage ? 'Lager B' : 'Loslager B');
  // Zahnkraft am Teilkreis (oben, Eingriff mit dem Gegenrad)
  kraft(s, xg, cy - rT - 82, xg, cy - rT - 2, o.F ?? 'F_n', xg + 12, cy - rT - 50);
  // Teilkreisdurchmesser
  durchmesser(s, cy - rT, cy + rT, xg + 58, o.d ?? '⌀d', xg + 28, cy - 52);
  // Masse unten
  massH(s, xA, xg, cy + 128, o.aT ?? 'a', cy + 50, cy + 104);
  massH(s, xA, xB, cy + 160, o.lT ?? 'l', cy + 50, cy + 50);
  return gross(s, 18);
}

/**
 * Fall 4: Scheibenkupplung im Halbschnitt. Zwei Kupplungshälften auf zwei Wellenenden, verschraubt auf dem Lochkreis D_L.
 * Das Drehmoment geht durch Reibung in der Trennfuge (Reibschluss). Die Schraube ist nur auf Zug belastet (F_V).
 */
export function scheibenkupplung(o: { DL?: string; zS?: number; FV?: boolean } = {}): S {
  const s = blatt(356, 'Scheibenkupplung mit Schrauben auf dem Lochkreis');
  const cy = 196, rW = 24, rL = 88, xT = 320;
  const g = el('g', {});
  s.append(g);
  // Wellen
  hRect(g, cy, 24, xT - 2, 0, rW, C.STAHL);
  hRect(g, cy, xT + 2, 616, 0, rW, C.STAHL);
  // Naben und Flansche (geschnitten)
  hRect(g, cy, 170, xT, rW, 46, ref(s, 'hat'));
  hRect(g, cy, xT - 48, xT, 46, 118, ref(s, 'hat'));
  hRect(g, cy, xT, 470, rW, 46, ref(s, 'hat'));
  hRect(g, cy, xT, xT + 48, 46, 118, ref(s, 'hat'));
  // Schraube (ungeschnitten) mit Kopf und Mutter
  hRect(g, cy, xT - 58, xT + 58, rL - 9, rL + 9, '#ffffff', C.INK, 1.6);
  hRect(g, cy, xT - 82, xT - 58, rL - 16, rL + 16, '#ffffff', C.INK, 1.6);
  hRect(g, cy, xT + 58, xT + 80, rL - 16, rL + 16, '#ffffff', C.INK, 1.6);
  spiegeln(s, g, cy);
  mittellinie(s, 14, cy, 626, cy);
  for (const y of [cy - rL, cy + rL]) mittellinie(s, xT - 96, y, xT + 96, y);
  // Trennfuge = Reibfläche
  line(s, xT, cy - 118, xT, cy + 118, { stroke: C.V, 'stroke-width': 3 });
  txt(s, xT, cy + 142, 'Reibfläche', { ...mitte, fill: C.V, 'font-size': 17, 'font-weight': 600 });
  if (o.FV ?? true) {
    kraft(s, xT - 84, cy - rL - 30, xT - 134, cy - rL - 30, 'F_V', xT - 160, cy - rL - 40);
    kraft(s, xT + 82, cy - rL - 30, xT + 132, cy - rL - 30, 'F_V', xT + 128, cy - rL - 40);
  }
  durchmesser(s, cy - rL, cy + rL, 560, o.DL ?? '⌀D_L', xT + 96, cy - 56);
  moment(s, 50, cy, 40, true);
  txt(s, 40, cy - 50, 'M', { fill: C.M, 'font-weight': 700, 'font-size': 20 });
  if (o.zS) txt(s, 470, 318, `${o.zS} Schrauben`, { 'font-size': 17 });
  return gross(s, 18);
}
