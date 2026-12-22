// Bilder zur Probeklausur Zeichnungslesen (Stoff TopDesign Kap. 10). Eigene Baugruppe: Riemenspannrolle mit stehender Achse.
// Referenz für die Darstellung: K0051 (Rolle auf Achszapfen), K0052 (Lager mit Sicherungsring), K0209 (Bandrolle, stehende Achse).
// Nichts abgezeichnet. Schraffur und ungeschnittene Teile nach Normen-Auszug S. 51–54.
// Masse nach Tabellenbuch: 6004 (S. 275), Ring 20×1,2 (S. 279), M5 (S. 224), M16-Mutter (S. 240), Scheibe 16 (S. 245), Durchgangsloch M16 = 17,5 (S. 220).
import { C, LB, blatt, el, line, txt } from '../../../core/draw/svg';
import { marke, mitte, schraffur, zweipunkt } from './bilder';

type S = SVGSVGElement;
type P = [number, number];
const K = LB.breit, k = 4.6;

/** Lager 6004, Sicherungsring DIN 471-20×1,2 und Achse in mm. */
export const SR = { d: 20, B: 12, D: 42, s: 1.2, d2: 19, m: 1.3, schaft: 16, slot: 17.5, schraube: 16 };

export type Fehlt = 'huelse' | 'ring' | 'scheibe' | 'schraube';
/** L = Länge der Distanzhülse, t = Dicke des Deckels, l = Länge des Langlochs (mm). */
export interface SpannOpt { L?: number; t?: number; l?: number; nummern?: number[]; fehlt?: Fehlt | null; unten?: number }

/**
 * Riemenspannrolle im Schnitt. Achse steht still und ist mit Mutter und Scheibe im Langloch vom Halter geklemmt.
 * Axiale Sicherung: Achsschulter – Innenring – Hülse – Innenring – Sicherungsring; Aussenringe zwischen Rollenschulter und Deckel.
 * x = 0 an der linken Halterfläche, r = Abstand von der Achse.
 */
export function spannrolle(o: SpannOpt = {}): S {
  const L = o.L ?? 12, t = o.t ?? 5, l2 = (o.l ?? 46) / 2;
  const s = blatt(556 + (o.unten ?? 0), 'Riemenspannrolle im Schnitt');
  const ox = 320 - ((36.5 + L + t) / 2) * k, ya = 268;
  const X = (x: number) => ox + x * k, Y = (r: number) => ya - r * k;
  const poly = (p: P[], fill = '#fff', sw: number = K) => s.append(el('polygon', { points: p.map(([x, r]) => `${X(x).toFixed(1)},${Y(r).toFixed(1)}`).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
  const re = (x1: number, x2: number, r1: number, r2: number, fill = '#fff', sw: number = K) => poly([[x1, r1], [x2, r1], [x2, r2], [x1, r2]], fill, sw);
  const ln = (x1: number, r1: number, x2: number, r2: number, w: number = K) => line(s, X(x1), Y(r1), X(x2), Y(r2), { 'stroke-width': w });
  const hH = schraffur(s, 'h', 45, 10), hR = schraffur(s, 'r', -45, 10), hD = schraffur(s, 'd', 45, 7);
  const hA = schraffur(s, 'a', 45, 4), hI = schraffur(s, 'i', -45, 4), hB = schraffur(s, 'b', 45, 5.5);
  const b1 = 23, b2 = b1 + SR.B + L, re2 = b2 + SR.B, rr = re2 + 6;

  // 1 Halter: zwei Schnittflächen über und unter dem Langloch, dazwischen die Kanten vom Lochrand dahinter
  re(0, 12, l2, l2 + 12, hH);
  s.append(el('path', { d: `M${X(0)},${Y(-l2)} L${X(12)},${Y(-l2)} L${X(12)},${Y(-53)} c-14,8 -20,-10 -30,-2 s-18,4 -25.2,2 Z`, fill: hH, stroke: 'none' }));
  ln(0, -l2, 12, -l2); ln(0, -l2, 0, -53); ln(12, -l2, 12, -53);
  s.append(el('path', { d: `M${X(12)},${Y(-53)} c-14,8 -20,-10 -30,-2 s-18,4 -25.2,2`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  ln(0, -l2, 0, l2); ln(12, -l2, 12, l2);

  for (const v of [1, -1]) {
    // 3 Rolle mit zwei Borden und Schulter links
    poly(([[20.5, 17.8], [20.5, 45], [24.5, 45], [24.5, 40], [rr - 4, 40], [rr - 4, 45], [rr, 45], [rr, 21], [b1, 21], [b1, 17.8]] as P[]).map(([x, r]) => [x, v * r]), hR);
    ln(20.5, v * 12.5, 20.5, v * 17.8);
    // Gewindeloch M5 für den Deckel
    const g = rr + t - SR.schraube;
    poly([[g - 3, v * 28.9], [g - 4.2, v * 31], [g - 3, v * 33.1], [rr, v * 33.1], [rr, v * 28.9]]);
    ln(g - 1, v * 28.5, rr, v * 28.5, LB.schmal); ln(g - 1, v * 33.5, rr, v * 33.5, LB.schmal);
    // 5 Deckel: Zentrieransatz hält den rechten Aussenring
    poly(([[rr + t, 0], [rr + t, 37], [rr, 37], [rr, 21], [re2, 21], [re2, 18], [rr, 18], [rr, 0]] as P[]).map(([x, r]) => [x, v * r]), hD, 0);
    s.append(el('polyline', { points: ([[rr + t, 0], [rr + t, 37], [rr, 37], [rr, 21], [re2, 21], [re2, 18], [rr, 18], [rr, 0]] as P[]).map(([x, r]) => `${X(x)},${Y(v * r)}`).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
    ln(re2, v * 10, re2, v * 18);
    re(rr, rr + t, v * 28.25, v * 33.75); // Durchgangsloch 5,5
    // 8 Zylinderschraube M5×16
    if (o.fehlt !== 'schraube') {
      re(g, rr + t, v * 28.5, v * 33.5);
      ln(g, v * 28.9, rr + t, v * 28.9, LB.schmal); ln(g, v * 33.1, rr + t, v * 33.1, LB.schmal);
      re(rr + t, rr + t + 5, v * 26.75, v * 35.25);
    }
    mitte(s, X(g - 7), Y(v * 31), X(rr + t + 8), Y(v * 31));
    // 6 Rillenkugellager 6004 mit Dichtscheiben
    for (const x of [b1, b2]) {
      re(x, x + SR.B, v * 13.8, v * 17.4);
      s.append(el('circle', { cx: X(x + 6), cy: Y(v * 15.6), r: 3.2 * k, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
      re(x, x + SR.B, v * 17.4, v * 21, hA); re(x, x + SR.B, v * 10, v * 13.8, hI);
      // Kugel tritt in die Laufrillen ein
      s.append(el('circle', { cx: X(x + 6), cy: Y(v * 15.6), r: 3.2 * k, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
      line(s, X(x + 6) - 4, Y(v * 15.6), X(x + 6) + 4, Y(v * 15.6)); line(s, X(x + 6), Y(v * 15.6) - 4, X(x + 6), Y(v * 15.6) + 4);
    }
    // 4 Distanzhülse zwischen den Innenringen
    if (o.fehlt !== 'huelse') re(b1 + SR.B, b2, v * 10, v * 13, hB);
  }

  // 2 Achse (ungeschnitten): Gewinde M16, Bund mit Schlüsselflächen, Schulter, Lagersitz ⌀20
  const e0 = -21.5, e1 = re2 + 4.2;
  poly([[e0, -6.8], [e0, 6.8], [e0 + 1.2, 8], [12, 8], [12, 16], [20, 16], [20, 12.5], [b1, 12.5], [b1, 10], [re2, 10], [re2, 9.5], [re2 + 1.3, 9.5], [re2 + 1.3, 10], [e1 - 1, 10], [e1, 9],
    [e1, -9], [e1 - 1, -10], [re2 + 1.3, -10], [re2 + 1.3, -9.5], [re2, -9.5], [re2, -10], [b1, -10], [b1, -12.5], [20, -12.5], [20, -16], [12, -16], [12, -8], [e0 + 1.2, -8]]);
  for (const [x, r] of [[e0 + 1.2, 8], [5, 8], [12, 16], [20, 16], [b1, 12.5], [re2, 10], [re2 + 1.3, 10], [e1 - 1, 10]]) ln(x, -r, x, r);
  ln(e0, 6.8, 5, 6.8, LB.schmal); ln(e0, -6.8, 5, -6.8, LB.schmal);
  ln(12, 8.6, 20, 8.6); ln(12, -8.6, 20, -8.6);
  ln(12, 8.6, 20, -8.6, LB.schmal); ln(12, -8.6, 20, 8.6, LB.schmal);
  // 7 Sicherungsring (schmale Schnittfläche, geschwärzt)
  if (o.fehlt !== 'ring') for (const v of [1, -1]) s.append(el('rect', { x: X(re2), y: Math.min(Y(v * 9.5), Y(v * 14.2)), width: SR.s * k, height: 4.7 * k, fill: C.INK, stroke: C.INK, 'stroke-width': 1 }));
  // 10 Scheibe, 9 Sechskantmutter M16
  const m0 = o.fehlt === 'scheibe' ? 0 : -3;
  if (o.fehlt !== 'scheibe') re(-3, 0, -15, 15);
  re(m0 - 14.8, m0, -13.4, 13.4); ln(m0 - 14.8, 6.7, m0, 6.7); ln(m0 - 14.8, -6.7, m0, -6.7);

  mitte(s, X(-27), Y(0), X(rr + t + 11), Y(0));
  // Riemen als Nachbarteil
  zweipunkt(s, [[X(26.5), Y(40)], [X(rr - 6), Y(40)], [X(rr - 6), Y(43.4)], [X(26.5), Y(43.4)]], '#fff');
  line(s, X(37), Y(41.7), X(43), 34); txt(s, X(43) + 4, 32, 'Riemen', { 'font-size': 20 });

  const ORT: Record<number, [number, number, number, number]> = {
    1: [X(-14), Y(-40), X(4), Y(-37)],
    2: [X(14), 530, X(16), Y(-12)],
    3: [X(18), 32, X(30), Y(34)],
    4: [X(b1 + 12 + L / 2), 530, X(b1 + 12 + L / 2), Y(-11.5)],
    5: [X(rr + t + 14), Y(-14), X(rr + t / 2), Y(-20)],
    6: [X(28), 530, X(27), Y(-19.5)],
    7: [X(re2 + 3), 530, X(re2 + 0.6), Y(-12.5)],
    8: [X(rr + t + 14), Y(41), X(rr + t + 3), Y(33)],
    9: [X(-24), Y(28), X(m0 - 9), Y(10)],
    10: [X(-13), Y(36), X(-1.5), Y(13)],
  };
  (o.nummern ?? []).forEach((n) => marke(s, ORT[n][0], ORT[n][1], String(n), { zu: [ORT[n][2], ORT[n][3]] }));
  return s;
}

/** Vier Ansichten vom Halter: 0 Langloch senkrecht (richtig), 1 rundes Loch, 2 Langloch waagrecht, 3 Schlitz oben offen. ord = Reihenfolge A–D. */
export function halterWahl(ord: number[], l: number, richtig = false): S {
  const s = spannrolle({ l, nummern: [1], unten: 270 }), oy = 698, q = 2.2;
  ord.forEach((a, i) => {
    const cx = 90 + i * 153, w = 66, o = oy - (l / 2 + 12) * q, u = oy + 100, b = (17.5 / 2) * q, h = (l / 2) * q;
    if (richtig && a === 0) s.append(el('rect', { x: cx - 74, y: 584, width: 148, height: 226, rx: 8, fill: '#e6f4ea', stroke: C.M, 'stroke-width': 2.5 }));
    const oben = a === 3 ? `L${cx - b},${o} L${cx - b},${oy + h - b} A${b},${b} 0 0 0 ${cx + b},${oy + h - b} L${cx + b},${o} ` : '';
    const rand = `M${cx - w},${u} L${cx - w},${o} ${oben}L${cx + w},${o} L${cx + w},${u}`;
    const br = `c-27,8 -45,-8 -66,0 s-45,6 -66,0`;
    s.append(el('path', { d: `${rand} ${br} Z`, fill: '#fff', stroke: 'none' }), el('path', { d: rand, fill: 'none', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }), el('path', { d: `M${cx + w},${u} ${br}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
    const hh = a === 0 ? h : b, bb = a === 2 ? h : b;
    if (a !== 3) s.append(el('rect', { x: cx - bb, y: oy - hh, width: 2 * bb, height: 2 * hh, rx: b, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
    mitte(s, cx, o - 8, cx, u - 6);
    mitte(s, cx - w - 8, oy, cx + w + 8, oy);
    txt(s, cx - w + 2, o - 8, 'ABCD'[i], { 'font-size': 24, 'font-weight': 700, fill: C.L });
  });
  return s;
}

/** Stückliste, Pos. 1 unten wie auf dem Zeichnungsblatt. n = Anzahl Deckelschrauben, t = Deckeldicke. */
export const zeilen = (n: number, t: number): [number, string, string][] => [
  [1, 'Halter', 'S235JR'], [1, 'Achse', 'C45E'], [1, 'Rolle', 'S355J2'], [1, 'Distanzhülse', 'S235JR'], [1, 'Deckel', `S235JR, Dicke ${t}`],
  [2, 'Rillenkugellager', 'DIN 625-6004-2RS'], [1, 'Sicherungsring', 'DIN 471-20×1,2'], [n, 'Zylinderschraube', 'ISO 4762-M5×16-8.8'],
  [1, 'Sechskantmutter', 'ISO 4032-M16-8'], [1, 'Scheibe', 'ISO 7090-16-200 HV'],
];
export function liste(n: number, t: number): S {
  const h = 34, ws = [58, 58, 218, 286], r = zeilen(n, t).map(([m, a, b], i) => [String(i + 1), String(m), a, b]).reverse();
  const s = blatt((r.length + 1) * h + 20, 'Stückliste der Riemenspannrolle');
  [...r, ['Pos.', 'Stk.', 'Benennung', 'Norm oder Werkstoff']].forEach((z, i) => {
    let x = 10; const kopf = i === r.length;
    z.forEach((c, j) => {
      s.append(el('rect', { x, y: 10 + i * h, width: ws[j], height: h, fill: kopf ? '#e8edf4' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x + 8, 34 + i * h, c, { 'font-size': 20, 'font-weight': kopf ? 700 : 400 });
      x += ws[j];
    });
  });
  return s;
}
