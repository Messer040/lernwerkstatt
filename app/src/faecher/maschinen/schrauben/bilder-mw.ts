// Bilder zu Machine World 2.2 «Schraubverbindungen» (Buchpaket P57, 12.12.2026). Eigene Motive, nicht massstäblich.
// Farben: Kräfte magenta, Längen und Masse blau. Normteile in der Ansicht (grau), verspannte Teile schraffiert.
import { C, blatt, el, kraft, line, ref, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const K = 2.2;
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = C.GESTELL, extra: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': K, ...extra }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const pf = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
const blau = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { fill: C.L, 'font-size': 19, 'text-anchor': 'middle', 'font-weight': 600, ...o });
const notiz = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 17, fill: C.GRAU, ...o });

// ------------------------------------------------------------------ Kraftverteilung in der Mutter
/** Anteil der Last je Gewindegang. Gang 1 und 2 nach Machine World S. 22 (Buchwerte), Rest abnehmend (Bild). */
export const ANTEIL_MW = [32, 25];
const ANTEIL_BILD = [32, 25, 17, 12, 8, 6];
/** Mutter im Schnitt auf einer Schraube, Balken = Last je Gewindegang (Gang 1 an der Auflage). */
export function kraftverteilung(o: { werte?: boolean; titel?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Kraftverteilung in der Mutter');
  const cx = 170, yA = 250; // Auflage der Mutter oben auf dem Bauteil
  // Bauteil
  s.append(el('rect', { x: 30, y: yA, width: 290, height: 60, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': K }));
  // Schraubenschaft
  rect(s, cx - 34, 20, 68, 290, C.STAHL);
  mitte(s, cx, 10, cx, 320);
  // Mutter im Schnitt (beide Hälften schraffiert)
  const yM = yA - 150;
  for (const x of [cx - 100, cx + 34]) s.append(el('rect', { x, y: yM, width: 66, height: 150, fill: '#d9dee6', stroke: C.INK, 'stroke-width': K }));
  // Gewindegänge rechts (Zähne der Mutter) mit Nummern, Gang 1 unten an der Auflage
  const gh = 150 / 6;
  for (let i = 0; i < 6; i++) {
    const y = yA - (i + 1) * gh;
    s.append(el('path', { d: `M${cx + 34},${y + 2} L${cx + 24},${y + gh / 2} L${cx + 34},${y + gh - 2}`, fill: '#d9dee6', stroke: C.INK, 'stroke-width': 1.4 }));
    s.append(el('path', { d: `M${cx - 34},${y + 2} L${cx - 24},${y + gh / 2} L${cx - 34},${y + gh - 2}`, fill: '#d9dee6', stroke: C.INK, 'stroke-width': 1.4 }));
    // Balken
    const w = ANTEIL_BILD[i] * 7;
    s.append(el('rect', { x: 330, y: y + 4, width: w, height: gh - 8, fill: '#f3c6d8', stroke: C.F, 'stroke-width': 1.4 }));
    txt(s, 318, y + gh / 2 + 6, String(i + 1), { 'font-size': 17, 'text-anchor': 'end' });
    if (o.werte && i < 2) txt(s, 336 + w, y + gh / 2 + 6, `${ANTEIL_MW[i]} %`, { 'font-size': 17, fill: C.F, 'font-weight': 700 });
  }
  txt(s, 330 + 110, yM - 14, 'Last je Gewindegang', { 'font-size': 17, 'text-anchor': 'middle' });
  // Vorspannkraft in der Schraube (nach oben gezogen)
  kraft(s, cx, 70, cx, 22, 'F_V', cx + 46, 46, { 'font-size': 21 });
  notiz(s, 330, yA + 40, 'Gang 1 = an der Auflage', {});
  return s;
}

// ------------------------------------------------------------------ Aufbau einer Schraube
export type Teil = 'kopf' | 'antrieb' | 'schaft' | 'ende';
/** Zylinderschraube mit Innensechskant, Merkmale mit Buchstaben (Reihenfolge = A, B, C, D). */
export function aufbau(reihe: Teil[], o: { titel?: string } = {}): S {
  const s = blatt(250, o.titel ?? 'Aufbau einer Schraube');
  const cy = 120, x0 = 90;
  rect(s, x0, cy - 45, 70, 90); // Kopf
  s.append(el('rect', { x: x0 - 1, y: cy - 16, width: 30, height: 32, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' })); // Innensechskant verdeckt
  rect(s, x0 + 70, cy - 30, 200, 60, C.STAHL); // Schaft
  rect(s, x0 + 270, cy - 30, 170, 60, C.STAHL); // Gewinde
  line(s, x0 + 270, cy - 24, x0 + 430, cy - 24, { 'stroke-width': 1 });
  line(s, x0 + 270, cy + 24, x0 + 430, cy + 24, { 'stroke-width': 1 });
  // Kegelkuppe
  s.append(el('path', { d: `M${x0 + 440},${cy - 30} L${x0 + 460},${cy - 12} L${x0 + 460},${cy + 12} L${x0 + 440},${cy + 30} Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': K }));
  mitte(s, x0 - 16, cy, x0 + 476, cy);
  const ort: Record<Teil, [number, number, number, number]> = {
    kopf: [x0 + 55, cy - 45, x0 + 70, 40],
    antrieb: [x0 + 14, cy + 16, x0 + 14, 215],
    schaft: [x0 + 170, cy + 30, x0 + 170, 215],
    ende: [x0 + 455, cy - 18, x0 + 470, 40],
  };
  reihe.forEach((t, i) => {
    const [x1, y1, x2, y2] = ort[t];
    line(s, x1, y1, x2, y2 + (y2 < cy ? 8 : -20), { 'stroke-width': 1 });
    txt(s, x2, y2, String.fromCharCode(65 + i), { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle' });
  });
  return s;
}

// ------------------------------------------------------------------ Zylinderschraube ISO 4762
/** Zylinderschraube mit Innensechskant, Masse d, L, b, k, s, d_k als Buchstaben (wie MW Aufgabe 2.2.10). */
export function zylinderschraube(o: { werte?: Partial<Record<'d' | 'L' | 'b' | 'k' | 's' | 'dk', string>>; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Zylinderschraube mit Innensechskant');
  const w = o.werte ?? {};
  const cy = 140, x0 = 70, kk = 56, L = 330, bb = 180, dk = 88, d = 52;
  rect(s, x0, cy - dk / 2, kk, dk);
  s.append(el('rect', { x: x0 - 1, y: cy - 18, width: 26, height: 36, fill: 'none', stroke: C.INK, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }));
  rect(s, x0 + kk, cy - d / 2, L, d, C.STAHL);
  line(s, x0 + kk + L - bb, cy - d / 2, x0 + kk + L - bb, cy + d / 2, { 'stroke-width': K });
  line(s, x0 + kk + L - bb, cy - d / 2 + 6, x0 + kk + L, cy - d / 2 + 6, { 'stroke-width': 1 });
  line(s, x0 + kk + L - bb, cy + d / 2 - 6, x0 + kk + L, cy + d / 2 - 6, { 'stroke-width': 1 });
  mitte(s, x0 - 14, cy, x0 + kk + L + 14, cy);
  // Masse
  const yu = cy + dk / 2 + 30;
  for (const x of [x0, x0 + kk, x0 + kk + L]) line(s, x, cy + (x === x0 ? dk / 2 : d / 2) + 4, x, yu + 8, { 'stroke-width': 0.9 });
  pf(s, x0, yu, x0 + kk, yu); blau(s, x0 + kk / 2, yu - 8, w.k ?? 'k');
  pf(s, x0 + kk, yu, x0 + kk + L, yu); blau(s, x0 + kk + L / 2, yu - 8, w.L ?? 'L');
  const yo = cy - dk / 2 - 24;
  line(s, x0 + kk + L - bb, cy - d / 2 - 4, x0 + kk + L - bb, yo - 8, { 'stroke-width': 0.9 });
  line(s, x0 + kk + L, cy - d / 2 - 4, x0 + kk + L, yo - 8, { 'stroke-width': 0.9 });
  pf(s, x0 + kk + L - bb, yo, x0 + kk + L, yo); blau(s, x0 + kk + L - bb / 2, yo - 8, w.b ?? 'b');
  // d_k links, d rechts
  const xk = x0 - 26;
  line(s, x0 - 4, cy - dk / 2, xk - 8, cy - dk / 2, { 'stroke-width': 0.9 }); line(s, x0 - 4, cy + dk / 2, xk - 8, cy + dk / 2, { 'stroke-width': 0.9 });
  pf(s, xk, cy - dk / 2, xk, cy + dk / 2); blau(s, xk - 14, cy + 6, w.dk ?? 'd_k', { 'text-anchor': 'end' });
  const xd = x0 + kk + L + 36;
  line(s, x0 + kk + L + 4, cy - d / 2, xd + 8, cy - d / 2, { 'stroke-width': 0.9 }); line(s, x0 + kk + L + 4, cy + d / 2, xd + 8, cy + d / 2, { 'stroke-width': 0.9 });
  pf(s, xd, cy - d / 2, xd, cy + d / 2); blau(s, xd + 12, cy + 6, w.d ?? 'd', { 'text-anchor': 'start' });
  // Draufsicht auf den Kopf: Innensechskant mit Schlüsselweite s
  const qx = 570, qy = 60, r = 18;
  s.append(el('circle', { cx: qx, cy: qy, r: 36, fill: C.GESTELL, stroke: C.INK, 'stroke-width': K }));
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; pts.push(`${(qx + r * Math.cos(a)).toFixed(1)},${(qy + r * Math.sin(a)).toFixed(1)}`); }
  s.append(el('polygon', { points: pts.join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  const hs = r * Math.sin(Math.PI / 3);
  pf(s, qx - 50, qy - hs, qx - 50, qy + hs);
  line(s, qx - 10, qy - hs, qx - 56, qy - hs, { 'stroke-width': 0.9 }); line(s, qx - 10, qy + hs, qx - 56, qy + hs, { 'stroke-width': 0.9 });
  blau(s, qx - 66, qy + 6, w.s ?? 's', { 'text-anchor': 'end' });
  return s;
}

// ------------------------------------------------------------------ Ringschraube
/** Ringschraube DIN 580 in einem Maschinenteil, Last senkrecht oder unter 45°. */
export function ringschraube(o: { schraeg?: boolean; last?: string; masse?: string; gewinde?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Ringschraube');
  const cx = 320, yP = 210;
  s.append(el('rect', { x: 140, y: yP, width: 360, height: 70, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': K }));
  // Text auf Schraffur: weisser Saum
  const saum = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', fill: C.INK, 'font-size': 19 };
  notiz(s, 150, yP + 42, 'Maschinenteil', saum);
  if (o.masse) notiz(s, 360, yP + 42, o.masse, saum);
  if (o.gewinde) notiz(s, cx + 60, yP - 22, o.gewinde, { fill: C.INK, 'font-size': 20, 'font-weight': 700 });
  // Bund und Ring
  rect(s, cx - 34, yP - 18, 68, 18);
  s.append(el('ellipse', { cx, cy: yP - 62, rx: 46, ry: 44, fill: 'none', stroke: C.INK, 'stroke-width': 13 }));
  s.append(el('ellipse', { cx, cy: yP - 62, rx: 46, ry: 44, fill: 'none', stroke: C.GESTELL, 'stroke-width': 8 }));
  // Gewinde im Teil (verdeckt)
  line(s, cx - 18, yP, cx - 18, yP + 50, { 'stroke-width': 1.2, 'stroke-dasharray': '6 4' });
  line(s, cx + 18, yP, cx + 18, yP + 50, { 'stroke-width': 1.2, 'stroke-dasharray': '6 4' });
  mitte(s, cx, 20, cx, yP + 66);
  const yo = yP - 106;
  if (o.schraeg) {
    kraft(s, cx, yo, cx + 70, yo - 70, o.last ?? 'F', cx + 80, yo - 62, { 'font-size': 20 });
    s.append(el('path', { d: `M${cx},${yo - 50} A50,50 0 0 1 ${cx + 35.4},${yo - 35.4}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
    txt(s, cx + 6, yo - 56, '45°', { 'font-size': 17 });
  } else {
    kraft(s, cx, yo, cx, yo - 80, o.last ?? 'F', cx + 12, yo - 50, { 'font-size': 20 });
  }
  return s;
}
