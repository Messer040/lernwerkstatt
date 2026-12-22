// Bilder zu abwechslung.ts (Abwechslung Runde 1, 22.12.2026). Eigene Motive.
// Referenzen im Bildkatalog: K0600 (Wagen auf Rampe mit Umlenkrolle), K0597 (Fallmaschine), K0594 (Fahrbahn).
// Kräfte magenta, Geschwindigkeit und Beschleunigung orange.
import { C, blatt, boden, el, geschw as geschw0, gross, kiste, kraft as kraft0, line, ref, seil, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const T = 17; // Schrift, am Handy (390 px) über 9 px
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const mitte = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': T, ...o });
const kraft = (s: S, a: number, b: number, c: number, d: number, t = '', x = 0, y = 0, o: A = {}) => kraft0(s, a, b, c, d, t, x, y, { 'font-size': T, ...HALO, ...o });
const geschw = (s: S, a: number, b: number, c: number, d: number, t = '', x = 0, y = 0, o: A = {}) => geschw0(s, a, b, c, d, t, x, y, { 'font-size': T, ...o });

/** Rolle mit Aufhängung nach oben. */
function rolle(s: S, x: number, y: number, r: number) {
  s.append(el('circle', { cx: x, cy: y, r, fill: '#e3e8ef', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: x, cy: y, r: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
}

/** Lösungsskizze: Teil auf der Ladefläche beim Bremsen, Kräfte am Teil. */
export function bremskraefte(o: { a: string; v: string }) {
  const s = blatt(300, 'Kräfte am Teil auf der Ladefläche beim Bremsen');
  s.append(el('rect', { x: 60, y: 180, width: 430, height: 18, fill: C.HOLZ, stroke: '#555', 'stroke-width': 2 }));
  s.append(el('rect', { x: 60, y: 198, width: 540, height: 16, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M500,198 V108 Q500,98 510,98 H566 L600,150 V198 Z', fill: '#cfe0f3', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M530,112 H560 L580,146 H530 Z', fill: '#fff', stroke: C.STAHLRAND }));
  boden(s, 20, 246, 600, 12);
  [120, 190, 550].forEach((x) => { s.append(el('circle', { cx: x, cy: 226, r: 20, fill: '#444' })); s.append(el('circle', { cx: x, cy: 226, r: 7, fill: '#ccc' })); });
  s.append(el('rect', { x: 200, y: 122, width: 150, height: 58, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  kraft(s, 275, 150, 275, 226, 'F_G', 286, 170, { stroke: 'none' });
  kraft(s, 255, 180, 255, 100, 'F_N', 220, 112);
  kraft(s, 200, 176, 100, 176, 'F_R', 100, 164);
  geschw(s, 350, 82, 260, 82, o.a, 354, 88);
  geschw(s, 440, 40, 540, 40, o.v, 434, 46, { 'text-anchor': 'end' });
  mitte(s, 320, 286, 'Nur die Reibkraft F_R bremst das Teil', {});
  return gross(s, T);
}

/** Lösungsbild: F-t-Diagramm als Treppe. stufen = [t von, t bis, F]. */
export function ftDiagramm(stufen: [number, number, number][], tmax: number, dt: number) {
  const s = blatt(330, 'F-t-Diagramm'), x0 = 90, W = 470, F = stufen.map((q) => q[2]);
  const Fo = Math.max(...F), Fu = Math.min(...F), H = 210, y0 = 60 + (H * Fo) / (Fo - Fu);
  const X = (t: number) => x0 + (t / tmax) * W, Y = (v: number) => y0 - (v / (Fo - Fu)) * H;
  for (let t = dt; t <= tmax; t += dt) line(s, X(t), Y(Fo), X(t), Y(Fu), { stroke: '#d0d4da' });
  line(s, x0, y0, x0 + W + 26, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, Y(Fu) + 14, x0, Y(Fo) - 24, { 'marker-end': ref(s, 'D') });
  stufen.forEach(([a, b, v]) => {
    if (v !== 0) s.append(el('rect', { x: X(a), y: Math.min(y0, Y(v)), width: X(b) - X(a), height: Math.abs(Y(v) - y0), fill: '#f6d3e0' }));
  });
  const p: string[] = [];
  stufen.forEach(([a, b, v]) => p.push(`${X(a)},${Y(v)}`, `${X(b)},${Y(v)}`));
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 3.5 }));
  return { s, X, Y, y0, fertig(lab: { t: number; v: number; text: string; dy: number }[], eh: string) {
    for (let t = dt; t <= tmax; t += dt) mitte(s, X(t), t > tmax - dt * 1.5 ? y0 - 10 : y0 + 22, String(t), { ...HALO });
    txt(s, x0 - 10, y0 + 6, '0', { 'text-anchor': 'end', 'font-size': T });
    txt(s, x0 + 10, Y(Fo) - 14, `F in ${eh}`, { fill: C.F, 'font-weight': 600, 'font-size': T });
    txt(s, x0 + W + 30, y0 - 32, 't in s', { 'text-anchor': 'end', 'font-size': T });
    lab.forEach((q) => mitte(s, X(q.t), Y(q.v) + q.dy, q.text, { fill: C.F, 'font-weight': 600 }));
    return gross(s, T);
  } };
}

/** Lösungsskizze: Seil über eine Rolle, links die leichtere, rechts die schwerere Masse. */
export function fallmaschine(o: { m1: string; m2: string; a: string }) {
  const s = blatt(380, 'Zwei Massestücke am Seil über einer Rolle');
  boden(s, 220, 16, 200, 14);
  line(s, 320, 30, 320, 84, { 'stroke-width': 4 });
  rolle(s, 320, 84, 40);
  seil(s, 280, 84, 280, 190);
  seil(s, 360, 84, 360, 190);
  kiste(s, 254, 190, 52, 58);
  kiste(s, 330, 190, 60, 70);
  kraft(s, 280, 220, 280, 306, 'F_G2', 214, 306);
  kraft(s, 360, 226, 360, 326, 'F_G1', 372, 324);
  txt(s, 244, 224, o.m2, { 'text-anchor': 'end', 'font-size': T });
  txt(s, 400, 224, o.m1, { 'font-size': T });
  geschw(s, 236, 170, 236, 110, o.a, 226, 146, { 'text-anchor': 'end' });
  geschw(s, 404, 110, 404, 170, o.a, 414, 146);
  mitte(s, 320, 362, 'Antrieb: F_G1 − F_G2, bewegt wird alles');
  return gross(s, T);
}

/** Förderwagen A auf einer Rampe, Seil über eine Rolle oben, Gegengewicht B hängt. al in Grad. */
export function rampenwagen(p: { al: number }, o: { mA: string; mB: string; al: string; FH?: string; FG?: string; a?: string }) {
  const s = blatt(350, 'Wagen auf der Rampe mit Gegengewicht'), al = (p.al * Math.PI) / 180;
  const U = [50, 296], bw = Math.min(400, 215 / Math.tan(al)), O = [U[0] + bw, U[1] - bw * Math.tan(al)];
  const d = [Math.cos(al), -Math.sin(al)], n = [-Math.sin(al), -Math.cos(al)], L = Math.hypot(O[0] - U[0], O[1] - U[1]);
  const P = (k: number, h: number) => [U[0] + d[0] * k + n[0] * h, U[1] + d[1] * k + n[1] * h];
  s.append(el('polygon', { points: `${U} ${O[0]},${U[1]} ${O}`, fill: '#e9e2d3', stroke: '#555', 'stroke-width': 2 }));
  boden(s, 20, U[1], O[0] - 8, 12);
  // Rolle: oben an der Rampe, Seil läuft oben tangential parallel zur Rampe und rechts senkrecht nach unten
  const r = 24, M = P(L + 22, 14);
  line(s, O[0] - 2, O[1] + 4, M[0], M[1], { 'stroke-width': 7, stroke: C.GESTELL });
  const st = [M[0] + n[0] * r, M[1] + n[1] * r], hS = 14 + r, kW = L * 0.36;
  const sa = P(kW + 58, hS);
  seil(s, sa[0], sa[1], st[0], st[1]);
  rolle(s, M[0], M[1], r);
  const yB = Math.max(M[1] + 90, 190);
  seil(s, M[0] + r, M[1], M[0] + r, yB);
  kiste(s, M[0] + r - 26, yB, 52, 52);
  mitte(s, M[0] + r, yB + 34, 'B', { 'font-weight': 700, 'font-size': 20 });
  txt(s, M[0] + r + 34, yB + 32, o.mB, { 'font-size': T });
  // Wagen
  const g = el('g', { transform: `rotate(${-p.al} ${P(kW, 0)})` }), [wx, wy] = P(kW, 0);
  g.append(el('rect', { x: wx - 58, y: wy - 62, width: 116, height: 46, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  [wx - 36, wx + 36].forEach((x) => g.append(el('circle', { cx: x, cy: wy - 10, r: 10, fill: '#444', stroke: '#222' })));
  s.append(g);
  const cW = P(kW, 39);
  mitte(s, cW[0], cW[1] + 7, 'A', { 'font-weight': 700, 'font-size': 20 });
  const lA = P(kW - 20, 96);
  txt(s, lA[0], lA[1], o.mA, { 'text-anchor': 'end', 'font-size': T });
  // Winkel
  s.append(el('path', { d: `M${U[0] + 72},${U[1]} A72,72 0 0 0 ${U[0] + 72 * d[0]},${U[1] + 72 * d[1]}`, fill: 'none', stroke: C.INK }));
  const w = al / 2;
  txt(s, U[0] + 80 * Math.cos(w), U[1] - 80 * Math.sin(w) + 7, o.al, { 'font-size': T });
  if (o.a) { const a = P(kW + 10, 82), b = P(kW + 85, 82); geschw(s, a[0], a[1], b[0], b[1], o.a, b[0] - 6, b[1] - 12, { 'text-anchor': 'end' }); }
  if (o.FH) { const a = P(kW - 58, 30), b = P(kW - 140, 30); kraft(s, a[0], a[1], b[0], b[1], o.FH, b[0] - 8, b[1] - 24, { 'text-anchor': 'middle' }); }
  if (o.FG) kraft(s, M[0] + r, yB + 52, M[0] + r, yB + 112, o.FG, M[0] + r + 12, yB + 104);
  return gross(s, T);
}

/** Lösungsskizze Aufprall: oben vor dem Stoss (v nach rechts), unten danach (v nach links). */
export function aufprall(o: { v: string; F: string }) {
  const s = blatt(280, 'Ball vor und nach dem Aufprall');
  s.append(el('rect', { x: 470, y: 20, width: 40, height: 220, fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': 2 }));
  const ball = (y: number) => { s.append(el('circle', { cx: 330, cy: y, r: 24, fill: '#f7f2e4', stroke: C.INK, 'stroke-width': 2 })); };
  ball(74); geschw(s, 360, 74, 450, 74, `+${o.v}`, 362, 58);
  ball(184); geschw(s, 300, 184, 210, 184, `−${o.v}`, 206, 168);
  txt(s, 40, 80, 'vorher', { 'font-weight': 600, 'font-size': T });
  txt(s, 40, 190, 'nachher', { 'font-weight': 600, 'font-size': T });
  kraft(s, 466, 184, 376, 184, o.F, 372, 168);
  mitte(s, 250, 266, 'Änderung: von +v auf −v, also 2 · v');
  return gross(s, T);
}
