// Bilder zu den Aufgaben wa46 bis wa57 (Dehnung, Wärmewiderstand, Dämmung). Eigene, vereinfachte Zeichnungen.
// Referenzen im Bildkatalog: K0626 (Ventiltrieb mit Kipphebel), K0627 und K0629 (Seil mit Durchhang),
// K0630 (Diagramm Kühlblech), K0631 (Wärmewiderstände in Reihe).
import { C, el, line, mittellinie, ref } from '../../../core/draw/svg';
import { FETT, HEISS, TEMP, bild, kr, mH, mV, mitte, mu, pfeil, pkt, re, text } from './bilder';

type S = SVGSVGElement;
type P = [number, number];
const poly = (s: S, p: P[], fill: string, w = 2) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
/** Kleines Mass mit Pfeilen von aussen (Platzmangel), Text daneben. */
function mKlein(s: S, y1: number, y2: number, x: number, xa: number, t: string, tx: number, ty: number) {
  for (const y of [y1, y2]) line(s, xa, y, x + (x > xa ? 6 : -6), y);
  line(s, x, y1 - 26, x, y1, { 'marker-end': ref(s, 'D') });
  line(s, x, y2 + 26, x, y2, { 'marker-end': ref(s, 'D') });
  text(s, tx, ty, t, { fill: C.L, ...FETT });
}

/** Ventiltrieb: Motorblock im Schnitt, Kipphebel, links Ventil, rechts Stange, Stössel und Nocken. */
export function ventil(o: { s: string; V: string; Sa: string; St: string; N: string }): S {
  const s = bild('Ventiltrieb mit Ventilspiel', 480), xv = 170, xs = 440, yh = 98, ys = 116;
  const A = mu(s, 'A');
  // Motorblock mit Lagerbock, Ventilsitz links und Stösselführung rechts
  poly(s, [[xv + 9, 262], [222, 262], [222, 150], [276, 150], [288, 70], [322, 70], [334, 150], [390, 150], [390, 300], [xs - 15, 300], [xs - 15, 344], [390, 344], [390, 430], [222, 430], [222, 334], [200, 334], [xv + 9, 300]], A);
  poly(s, [[96, 262], [xv - 9, 262], [xv - 9, 300], [140, 334], [96, 334]], A);
  re(s, xs + 15, xs + 46, 300, 344, A);
  // Ventil
  poly(s, [[xv - 7, ys], [xv + 7, ys], [xv + 7, 306], [xv + 32, 334], [xv + 32, 344], [xv - 32, 344], [xv - 32, 334], [xv - 7, 306]], '#dfe5eb');
  line(s, xv - 32, 334, xv + 32, 334, { 'stroke-width': 2 });
  // Stange, Stössel, Nocken
  re(s, xs - 6, xs + 6, yh, 286, '#dfe5eb');
  re(s, xs - 15, xs + 15, 286, 352, '#c3ccd6');
  s.append(el('path', { d: `M${xs - 30},382 A30,30 0 0 1 ${xs + 30},382 C${xs + 30},404 ${xs + 14},432 ${xs},432 C${xs - 14},432 ${xs - 30},404 ${xs - 30},382z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  kr(s, xs, 382, 11, '#fff');
  // Kipphebel
  poly(s, [[xv - 14, yh - 24], [xs + 14, yh - 24], [xs + 14, yh], [xv - 14, yh]], C.STAHL);
  kr(s, 305, yh - 12, 17, '#dfe5eb'); kr(s, 305, yh - 12, 8, '#fff');
  mittellinie(s, xv, 60, xv, 360); mittellinie(s, xs, 60, xs, 440); mittellinie(s, xs - 40, 382, xs + 40, 382);
  // Masse
  mKlein(s, yh, ys, 116, xv - 14, o.s, 20, 58);
  mV(s, ys, 344, 66, o.V, xv - 32);
  mV(s, yh, 286, 560, o.Sa, xs + 14); mV(s, 286, 352, 560, o.St, xs + 15); mV(s, 352, 382, 560, '', xs + 40);
  text(s, 572, 374, o.N, { fill: C.L, ...FETT });
  text(s, 572, 200, 'Stange'); text(s, 572, 326, 'Stössel', { 'font-size': 19 }); text(s, 572, 410, 'Nocken', { 'font-size': 19 });
  mitte(s, xv, 376, 'Ventil');
  s.append(el('rect', { x: 232, y: 196, width: 148, height: 62, fill: '#fff', opacity: 0.85 }));
  mitte(s, 306, 222, 'Motorblock'); mitte(s, 306, 248, 'Aluminium');
  mitte(s, 320, 470, 'Spiel stark vergrössert, Masse in mm', { fill: C.GRAU });
  return s;
}

/** Ring im Vollschnitt auf einem Zylinder (Ansicht), Spiel stark vergrössert. */
export function ring(o: { D: string; d: string; ring: string; zyl: string }): S {
  const s = bild('Ring mit Spiel auf einem Zylinder', 390), cx = 270, r = 100, g = 12;
  re(s, cx - r, cx + r, 84, 296, '#dfe5eb');
  for (const v of [-1, 1]) re(s, Math.min(cx + v * (r + g), cx + v * (r + g + 46)), Math.max(cx + v * (r + g), cx + v * (r + g + 46)), 140, 230, mu(s, 'A'));
  // Körperkanten des Rings hinter dem Spalt
  for (const y of [140, 230]) for (const v of [-1, 1]) line(s, cx + v * r, y, cx + v * (r + g), y, { 'stroke-width': 2 });
  mittellinie(s, cx, 66, cx, 312);
  mH(s, cx - r - g, cx + r + g, 44, o.D, 140);
  mH(s, cx - r, cx + r, 344, o.d, 296);
  line(s, 420, 186, 468, 160); text(s, 474, 158, 'Ring:'); text(s, 474, 186, o.ring, FETT);
  line(s, cx + 60, 270, 468, 270, { 'marker-start': ref(s, 'D') }); text(s, 474, 268, 'Zylinder:'); text(s, 474, 296, o.zyl, FETT);
  mitte(s, 320, 380, 'Spiel stark vergrössert, Masse in mm', { fill: C.GRAU });
  return s;
}

/** Lampe an einem Seil zwischen zwei Hallen. halb: rechte Hälfte als rechtwinkliges Dreieck hervorgehoben. */
export function seil(o: { b: string; d: string; halb?: { b2: string; l2: string } }): S {
  const s = bild('Hoflampe an einem Seil', 370), x1 = 90, x2 = 550, xm = 320, y0 = 110, yd = 190;
  for (const [a, b] of [[14, x1], [x2, 626]]) { re(s, a, b, 70, 310, '#d9dee4'); re(s, a, b, 56, 70, '#8a94a0'); for (let x = a + 18; x < b; x += 20) line(s, x, 70, x, 310, { stroke: '#aeb7c2' }); }
  s.append(el('rect', { x: 14, y: 310, width: 612, height: 16, fill: ref(s, 'hat') })); line(s, 14, 310, 626, 310, { 'stroke-width': 2 });
  if (o.halb) poly(s, [[xm, y0], [x2, y0], [xm, yd]], '#fbe6d5', 1);
  line(s, x1, y0, x2, y0, { stroke: C.GRAU, 'stroke-dasharray': '12 4 2 4' });
  line(s, x1, y0, xm, yd, { 'stroke-width': 3 }); line(s, xm, yd, x2, y0, { 'stroke-width': 3 });
  for (const x of [x1, x2]) kr(s, x, y0, 6, '#fff');
  poly(s, [[xm - 10, yd], [xm + 10, yd], [xm + 30, yd + 26], [xm - 30, yd + 26]], '#5a6673'); s.append(el('path', { d: `M${xm - 16},${yd + 26} A16,12 0 0 0 ${xm + 16},${yd + 26}z`, fill: '#ffe9a8', stroke: C.INK, 'stroke-width': 1.6 }));
  mH(s, x1, x2, 40, o.b, y0 - 6);
  if (o.halb) {
    line(s, xm, y0, xm, yd, { 'stroke-width': 2, stroke: C.L });
    mitte(s, (xm + x2) / 2, y0 - 10, o.halb.b2, { fill: C.L, ...FETT }); text(s, 420, 184, o.halb.l2, { fill: C.L, ...FETT });
    text(s, xm - 10, 146, o.d, { fill: C.L, 'text-anchor': 'end', ...FETT });
  } else {
    line(s, 226, yd, xm - 14, yd);
    line(s, 236, y0, 236, yd, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    text(s, 226, yd + 32, o.d, { fill: C.L, 'text-anchor': 'middle', ...FETT });
  }
  mitte(s, 320, 356, 'Durchhang stark vergrössert', { fill: C.GRAU });
  return s;
}

/** Transistor auf einem Kühlkörper, daneben die Wärmewiderstände in Reihe. */
export function kuehlkette(o: { tj: string; tu: string; tg: string; G: string; P?: string; K: string; Pv: string }): S {
  const s = bild('Transistor auf Kühlkörper mit Wärmewiderständen in Reihe', 440);
  // Schnitt: Chip, Gehäuse, Kühlkörper mit Rippen nach unten
  poly(s, [[40, 190], [300, 190], [300, 330], [282, 330], [282, 226], [238, 226], [238, 330], [220, 330], [220, 226], [179, 226], [179, 330], [161, 330], [161, 226], [120, 226], [120, 330], [102, 330], [102, 226], [58, 226], [58, 330], [40, 330]], mu(s, 'A'));
  if (o.P) re(s, 90, 250, 180, 190, '#f3d98b');
  const yb = o.P ? 180 : 190;
  re(s, 90, 250, yb - 74, yb, '#5a6673'); re(s, 90, 250, yb - 16, yb, '#dfe5eb');
  re(s, 135, 205, yb - 34, yb - 16, HEISS);
  mitte(s, 170, yb - 46, 'Transistor', { fill: '#fff' });
  mitte(s, 170, 82, o.Pv, { fill: C.V, ...FETT });
  for (const x of [80, 140, 200, 260]) pfeil(s, x, 344, x, 386);
  mitte(s, 170, 420, 'Kühlkörper, Luft');
  // Reihenschaltung
  const R = o.P ? [o.G, o.P, o.K] : [o.G, o.K], x = 400, h = o.P ? 62 : 96, luft = 48;
  const y0 = 40, T = o.P ? [o.tj, o.tg, '', o.tu] : [o.tj, o.tg, o.tu];
  let y = y0;
  R.forEach((t, i) => {
    line(s, x, y, x, y + luft / 2, { 'stroke-width': 2 });
    re(s, x - 17, x + 17, y + luft / 2, y + luft / 2 + h, '#fff');
    line(s, x, y + luft / 2 + h, x, y + luft + h, { 'stroke-width': 2 });
    text(s, x + 28, y + luft / 2 + h / 2 + 7, t, FETT);
    if (T[i]) text(s, x + 28, y + 7, T[i], { fill: TEMP, ...FETT });
    y += luft + h;
  });
  text(s, x + 28, y + 7, T[T.length - 1], { fill: TEMP, ...FETT });
  for (let i = 0; i <= R.length; i++) kr(s, x, y0 + i * (luft + h), 5, '#fff');
  mitte(s, 480, 420, 'in Reihe wie Widerstände', { fill: C.GRAU });
  return s;
}

/** Diagramm: Wärmewiderstand eines quadratischen Alublechs über der Kantenlänge. kurven: Punkte [cm, K/W]. */
export function blechDiagramm(o: { kurven: { n: string; p: P[] }[]; zeige?: { L: number; R: number } }): S {
  const s = bild('Wärmewiderstand über der Kantenlänge', 460), x0 = 90, y0 = 380;
  const X = (L: number) => x0 + (L - 6) * 33, Y = (R: number) => y0 - (R - 2) * 24;
  for (let L = 6; L <= 20; L += 2) { line(s, X(L), Y(2), X(L), Y(16), { stroke: '#c3cad2' }); mitte(s, X(L), y0 + 26, String(L)); }
  for (let R = 2; R <= 16; R++) { line(s, X(6), Y(R), X(20), Y(R), { stroke: R % 2 ? '#e3e7ec' : '#c3cad2' }); if (R % 2 === 0) text(s, x0 - 10, Y(R) + 7, String(R), { 'text-anchor': 'end' }); }
  line(s, x0, y0, X(20) + 26, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, 24, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  o.kurven.forEach((k, i) => {
    // glatte Kurve durch die Punkte (Catmull-Rom als Bézier)
    const q = k.p.map(([a, b]) => [X(a), Y(b)] as P), f = (n: number) => q[Math.max(0, Math.min(q.length - 1, n))];
    let d = `M${q[0][0].toFixed(1)},${q[0][1].toFixed(1)}`;
    for (let n = 0; n < q.length - 1; n++) {
      const [a, b, c, e] = [f(n - 1), f(n), f(n + 1), f(n + 2)];
      d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
    }
    s.append(el('path', { d, fill: 'none', stroke: i ? C.L : TEMP, 'stroke-width': 3 }));
  });
  o.kurven.forEach((k, i) => { line(s, 372, 62 + i * 34, 412, 62 + i * 34, { stroke: i ? C.L : TEMP, 'stroke-width': 3 }); s.append(el('rect', { x: 420, y: 46 + i * 34, width: 150, height: 30, fill: '#fff' })); text(s, 424, 69 + i * 34, k.n, FETT); });
  if (o.zeige) {
    const { L, R } = o.zeige;
    line(s, x0, Y(R), X(L), Y(R), { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '8 5' }); line(s, X(L), Y(R), X(L), y0, { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '8 5', 'marker-end': ref(s, 'V') });
    kr(s, X(L), Y(R), 6, C.V, 1);
  }
  text(s, x0 + 14, 34, 'R_thK in K/W', FETT);
  mitte(s, X(13), 444, 'Kantenlänge in cm', FETT);
  return s;
}

/** Decke mit Dämmplatte im Schnitt (Lösungsskizze). */
export function decke(o: { beton: string; daemm: string; R1: string; R2: string }): S {
  const s = bild('Kellerdecke mit Dämmplatte', 330);
  re(s, 60, 380, 70, 180, mu(s, 'W')); re(s, 60, 380, 180, 224, mu(s, 'B'));
  for (const x of [120, 220, 320]) pfeil(s, x, 56, x, 18, 5);
  for (const x of [120, 220, 320]) pfeil(s, x, 276, x, 238, 5);
  // Pfeile zeigen nach oben: vom warmen Raum unten nach oben
  text(s, 396, 104, 'Beton', FETT); text(s, 396, 132, o.beton, { fill: C.L }); text(s, 396, 160, o.R1);
  text(s, 396, 206, 'Dämmplatte', FETT); text(s, 396, 234, o.daemm, { fill: C.L }); text(s, 396, 262, o.R2);
  text(s, 350, 44, 'Φ', { fill: C.V, ...FETT });
  mitte(s, 320, 316, 'Schichten nacheinander: R zusammenzählen', { fill: C.GRAU });
  return s;
}

/** Wärmestrom pro m² über der Dämmdicke, Punkte aus der Wertetabelle. */
export function daemmkurve(o: { f: (mm: number) => number; best: number }): S {
  const s = bild('Wärmestrom über der Dämmdicke', 400), x0 = 90, y0 = 320, F0 = o.f(0);
  const X = (mm: number) => x0 + mm * 3.9, Y = (F: number) => y0 - (F / F0) * 260;
  const st = F0 > 70 ? 20 : 10;
  for (let F = st; F <= F0; F += st) { line(s, x0, Y(F), X(120), Y(F), { stroke: '#d5dbe2' }); text(s, x0 - 10, Y(F) + 7, String(F), { 'text-anchor': 'end' }); }
  text(s, x0 - 10, y0 + 7, '0', { 'text-anchor': 'end' });
  s.append(el('rect', { x: X(o.best) - 9, y: Y(o.f(o.best)), width: 18, height: y0 - Y(o.f(o.best)), fill: '#fbe6d5' }));
  const p: P[] = []; for (let m = 0; m <= 120; m += 2) p.push([X(m), Y(o.f(m))]);
  s.append(el('polyline', { points: pkt(p), fill: 'none', stroke: TEMP, 'stroke-width': 3.5 }));
  line(s, x0, y0, X(120) + 34, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, 24, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  for (let m = 0; m <= 120; m += 20) { mitte(s, X(m), y0 + 28, String(m)); kr(s, X(m), Y(o.f(m)), 5, m === o.best ? C.V : TEMP, 1); }
  text(s, x0 + 14, 34, 'Φ in W pro m²', FETT); mitte(s, 330, 384, 'Dämmdicke in mm', FETT);
  text(s, X(o.best) + 14, Y(o.f(o.best)) - 16, `gewählt: ${o.best} mm`, { fill: C.V, ...FETT });
  return s;
}
