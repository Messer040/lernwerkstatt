// Bilder für die Knobelaufgaben mit rotem Punkt (eigene Motive).
// Feste Farben: Kräfte magenta (kraft), Längen blau (massH/massV), Momente grün, Geschwindigkeit orange.
import {
  C, balken, blatt, bolzen, boden, drehbock, el, geschw, kraft, line, massH, massV, mittellinie, scheibe, seil, txt, gross } from '../../../core/draw/svg';

type S = SVGSVGElement;
const STAHL = C.STAHL, RAND = C.STAHLRAND;
const MAT: Record<string, string> = { Stahl: '#a9cbee', Grauguss: '#9aa4ae', Aluminium: '#dde3ea', Messing: '#e8c76a', Kupfer: '#e09a6a', Beton: '#c8c4bc', Holz: C.HOLZ, Wasser: '#bfe0f5' };
const farbe = (m: string) => MAT[m] ?? STAHL;
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = STAHL, rx = 0) =>
  s.append(el('rect', { x, y, width: w, height: h, rx, fill, stroke: RAND, 'stroke-width': 1.4 }));
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 15, fill: C.GRAU, ...o });

export type Form = 'quader' | 'zylinder' | 'rohr' | 'kugel' | 'platte';

/** Der Körper allein mit seinen Massen: daraus Volumen und Masse. */
export function koerper(form: Form, mat: string, m: { a?: string; b?: string; c?: string; d?: string; di?: string; L?: string }, titel = 'Bauteil'): S {
  const s = blatt(250, `${titel} (${mat})`);
  const f = farbe(mat);
  if (form === 'quader' || form === 'platte') {
    const w = 300, h = form === 'platte' ? 40 : 110, x = 150, y = 70, dx = 50, dy = -34;
    s.append(el('polygon', { points: `${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`, fill: f, stroke: RAND, 'stroke-width': 1.4, opacity: 0.8 }));
    s.append(el('polygon', { points: `${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}`, fill: f, stroke: RAND, 'stroke-width': 1.4, opacity: 0.65 }));
    rect(s, x, y, w, h, f);
    if (m.a) massH(s, x, x + w, y + h + 34, m.a, y + h + 4);
    if (m.c) massV(s, y, y + h, x - 30, m.c, x - 4);
    if (m.b) txt(s, x + w + dx / 2 + 10, y + h + dy / 2 + 18, m.b, { fill: C.L, 'font-size': 18 });
  } else if (form === 'zylinder' || form === 'rohr') {
    const x = 140, y = 70, w = 340, h = 110;
    rect(s, x, y, w, h, f, 4);
    if (form === 'rohr') {
      line(s, x, y + 22, x + w, y + 22, { stroke: RAND, 'stroke-dasharray': '7 4' });
      line(s, x, y + h - 22, x + w, y + h - 22, { stroke: RAND, 'stroke-dasharray': '7 4' });
    }
    mittellinie(s, x - 16, y + h / 2, x + w + 16, y + h / 2);
    if (m.L) massH(s, x, x + w, y + h + 34, m.L, y + h + 4);
    if (m.d) massV(s, y, y + h, x + w + 34, m.d, x + w + 4);
    if (m.di) massV(s, y + 22, y + h - 22, x - 30, m.di, x - 4);
  } else {
    const cx = 320, cy = 125, r = 75;
    s.append(el('circle', { cx, cy, r, fill: f, stroke: RAND, 'stroke-width': 1.4 }));
    s.append(el('ellipse', { cx: cx - 22, cy: cy - 24, rx: 18, ry: 12, fill: '#fff', opacity: 0.5 }));
    mittellinie(s, cx - r - 14, cy, cx + r + 14, cy);
    if (m.d) massH(s, cx - r, cx + r, cy + r + 30, m.d, cy, cy);
  }
  return s;
}

/** Last am Kranhaken, dazu waagrechter Zug am Seil (zwei Kräfte rechtwinklig). */
export function hakenZug(o: { FG?: string; Fh?: string; Fr?: string; mat: string }): S {
  const s = blatt(300, 'Last am Haken, seitlich gezogen');
  const x = 300, y = 60, yb = 200;
  line(s, x, 10, x, y, { stroke: '#444', 'stroke-width': 3 });
  s.append(el('path', { d: `M${x},${y} q 0 18 12 18`, fill: 'none', stroke: '#444', 'stroke-width': 3 }));
  seil(s, x, y, x - 60, yb);
  seil(s, x, y, x + 60, yb);
  rect(s, x - 100, yb, 200, 50, farbe(o.mat));
  notiz(s, x, yb + 31, o.mat, { 'text-anchor': 'middle', fill: C.INK });
  kraft(s, x, y, x, y + 110, o.FG ?? 'F_G', x - 54, y + 100, { 'text-anchor': 'end' });
  kraft(s, x, y, x + 170, y, o.Fh ?? 'F_h', x + 90, y - 12);
  line(s, x + 170, y, x + 240, y, { stroke: '#444', 'stroke-width': 2.2, 'stroke-dasharray': '5 4' });
  if (o.Fr) {
    line(s, x, y, x + 110, y + 110, { stroke: C.R, 'stroke-width': 4 });
    txt(s, x + 116, y + 116, o.Fr, { fill: C.R, 'font-weight': 600 });
  }
  return s;
}

/** Beschriftung in einem fertigen Bild ersetzen (z. B. damit ein gesuchter Wert nicht verraten wird). */
export function umbenennen(svg: S, alt: RegExp, neu: string): S {
  // txt() stellt den Index tief («F_G»), darum den Inhalt von dort übernehmen
  const n = txt(svg, 0, 0, neu);
  n.remove();
  svg.querySelectorAll('text').forEach((t) => { if (alt.test(t.textContent ?? '')) t.innerHTML = n.innerHTML; });
  return svg;
}

/** Block auf schiefer Ebene. */
export function rampe(o: { al: number; mat: string; F?: string; FG?: string; info?: string }): S {
  const s = blatt(300, 'Block auf schiefer Ebene');
  const x0 = 60, y0 = 250, L = 500, a = (o.al * Math.PI) / 180, x1 = x0 + L * Math.cos(a), y1 = y0 - L * Math.sin(a);
  s.append(el('polygon', { points: `${x0},${y0} ${x1},${y0} ${x1},${y1}`, fill: C.GESTELL, stroke: '#555' }));
  const u = [Math.cos(a), -Math.sin(a)], n = [-Math.sin(a), -Math.cos(a)];
  const bx = x0 + 230 * u[0], by = y0 + 230 * u[1], bw = 110, bh = 60;
  const P = (s1: number, s2: number) => `${bx + s1 * u[0] + s2 * n[0]},${by + s1 * u[1] + s2 * n[1]}`;
  s.append(el('polygon', { points: `${P(0, 0)} ${P(bw, 0)} ${P(bw, bh)} ${P(0, bh)}`, fill: farbe(o.mat), stroke: RAND, 'stroke-width': 1.4 }));
  const cx = bx + (bw / 2) * u[0] + (bh / 2) * n[0], cy = by + (bw / 2) * u[1] + (bh / 2) * n[1];
  kraft(s, cx, cy, cx, cy + 90, o.FG ?? 'F_G', cx + 10, cy + 84);
  if (o.F) kraft(s, cx + (bw / 2 + 10) * u[0], cy + (bw / 2 + 10) * u[1], cx + (bw / 2 + 110) * u[0], cy + (bw / 2 + 110) * u[1], o.F, cx + (bw / 2 + 90) * u[0], cy + (bw / 2 + 90) * u[1] - 14);
  s.append(el('path', { d: `M${x0 + 70},${y0} A70,70 0 0 0 ${x0 + 70 * Math.cos(a)},${y0 - 70 * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
  txt(s, x0 + 80, y0 - 10, `α = ${o.al}°`, { 'font-size': 15 });
  if (o.info) notiz(s, 20, 30, o.info);
  return s;
}

/** Hebel auf Drehbock: Last links, Gegengewicht (Zylinder) rechts. */
export function hebelGewicht(o: { l1: string; l2: string; F1?: string; mat: string; G?: string }): S {
  const s = blatt(270, 'Hebel mit Gegengewicht');
  const D = 260, y = 110;
  balken(s, 60, 560, y, 16);
  drehbock(s, D, y + 8, 60);
  boden(s, D - 60, y + 68, 120, 14);
  bolzen(s, D, y);
  kraft(s, 90, y - 90, 90, y - 10, o.F1 ?? 'F_1', 100, y - 70);
  const gx = 500;
  seil(s, gx, y + 8, gx, y + 40);
  rect(s, gx - 30, y + 40, 60, 70, farbe(o.mat), 6);
  notiz(s, gx, y + 130, o.G ?? 'Gegengewicht', { 'text-anchor': 'middle' });
  massH(s, 90, D, y - 40, o.l1, y - 12, y - 12);
  massH(s, D, gx, y - 40, o.l2, y - 12, y - 12);
  return s;
}

/** Seiltrommel hebt eine Last; optional Kurbel oder Motor mit Getriebe. */
export function trommelHub(o: { d: string; mat: string; F?: string; M?: string; kurbel?: string; motor?: string; v?: string; info?: string[] }): S {
  const s = blatt(320, 'Seiltrommel hebt eine Last');
  const cx = 220, cy = 90, r = 50;
  boden(s, cx - 90, 10, 180, 14);
  line(s, cx, 24, cx, cy, { stroke: '#555', 'stroke-width': 6 });
  scheibe(s, cx, cy, r);
  if (o.d) massV(s, cy - r, cy + r, cx - r - 24, o.d, cx - 4);
  seil(s, cx + r, cy, cx + r, 210);
  rect(s, cx + r - 45, 210, 90, 60, farbe(o.mat), 4);
  notiz(s, cx + r, 245, o.mat, { 'text-anchor': 'middle', fill: C.INK });
  if (o.F) kraft(s, cx + r, 206, cx + r, 136, o.F, cx + r + 12, 172); // Seilkraft zieht die Last nach oben
  if (o.v) geschw(s, cx + r - 60, 270, cx + r - 60, 200, o.v, cx + r - 70, 236, { 'text-anchor': 'end' });
  if (o.M) txt(s, cx, cy - r - 10, o.M, { fill: C.M, 'font-weight': 600, 'text-anchor': 'middle' });
  if (o.kurbel) {
    line(s, cx, cy, cx + 150, cy - 60, { stroke: C.INK, 'stroke-width': 6, 'stroke-linecap': 'round' });
    txt(s, cx + 160, cy - 64, o.kurbel, { fill: C.L });
  }
  if (o.motor) {
    rect(s, 440, cy - 30, 150, 60, '#e6e9ee', 6);
    txt(s, 515, cy + 6, o.motor, { 'text-anchor': 'middle', 'font-size': 15 });
    line(s, cx + r, cy - 4, 440, cy - 4, { stroke: '#555', 'stroke-width': 4 });
  }
  (o.info ?? []).forEach((t, i) => notiz(s, 400, 200 + i * 22, t));
  return s;
}

/** Block auf dem Boden: optional Zugkraft, Kippkante. */
export function blockBoden(o: { mat: string; F?: string; Fhoch?: boolean; b?: string; h?: string; FG?: string; mu?: string; v?: string }): S {
  const s = blatt(290, 'Block auf dem Boden');
  const x = 200, y = 80, w = 200, hh = 140;
  boden(s, 40, y + hh, 560, 16);
  rect(s, x, y, w, hh, farbe(o.mat));
  notiz(s, x + w / 2, y + hh / 2, o.mat, { 'text-anchor': 'middle', fill: C.INK });
  kraft(s, x + w / 2, y + hh / 2 + 12, x + w / 2, y + hh - 6, o.FG ?? 'F_G', x + w / 2 + 10, y + hh - 16); // bleibt im Block, nicht auf der Bodenschraffur
  if (o.F) {
    if (o.Fhoch) kraft(s, x - 110, y + 6, x - 4, y + 6, o.F, x - 110, y - 8);
    else kraft(s, x + w + 4, y + hh / 2, x + w + 120, y + hh / 2, o.F, x + w + 30, y + hh / 2 - 12);
  }
  if (o.b) massH(s, x, x + w, y + hh + 50, o.b, y + hh + 16);
  if (o.h) massV(s, y, y + hh, x + w + 40, o.h, x + w + 4);
  if (o.mu) notiz(s, 50, y + hh + 50, o.mu);
  if (o.v) geschw(s, x, y - 20, x + 110, y - 20, o.v, x + 120, y - 16);
  return gross(s, 16); // am Handy sonst unter 9 px
}

/** Mobile: Stab an einer Schnur, links und rechts je eine Kugel. */
export function mobile(o: { L: string; x?: string; m1: string; m2: string }): S {
  const s = blatt(260, 'Mobile im Gleichgewicht');
  const y = 80, xa = 80, xb = 560, xp = 250;
  line(s, xp, 10, xp, y, { stroke: '#444', 'stroke-width': 2 });
  balken(s, xa, xb, y, 10);
  bolzen(s, xp, y);
  seil(s, xa + 10, y, xa + 10, y + 60);
  s.append(el('circle', { cx: xa + 10, cy: y + 95, r: 35, fill: MAT.Messing, stroke: RAND }));
  notiz(s, xa + 10, y + 155, o.m1, { 'text-anchor': 'middle' });
  seil(s, xb - 10, y, xb - 10, y + 70);
  s.append(el('circle', { cx: xb - 10, cy: y + 100, r: 30, fill: MAT.Aluminium, stroke: RAND }));
  notiz(s, xb - 10, y + 155, o.m2, { 'text-anchor': 'middle' });
  massH(s, xa + 10, xb - 10, 32, o.L, y - 6, y - 6);
  if (o.x) massH(s, xa + 10, xp, 56, o.x, y - 6, y - 6);
  return s;
}

/** Wasser aus einem Becken in einen Hochtank pumpen. */
export function pumpe(o: { h: string; V: string; t?: string }): S {
  const s = blatt(300, 'Pumpe fördert Wasser hoch');
  rect(s, 60, 220, 200, 60, MAT.Wasser);
  rect(s, 420, 30, 160, 70, MAT.Wasser);
  line(s, 170, 240, 170, 170, { stroke: '#555', 'stroke-width': 8 });
  rect(s, 140, 140, 60, 40, '#e6e9ee', 6);
  txt(s, 170, 166, 'P', { 'text-anchor': 'middle', 'font-weight': 600 });
  s.append(el('polyline', { points: '170,140 170,60 420,60', fill: 'none', stroke: '#555', 'stroke-width': 8 }));
  massV(s, 65, 250, 600, o.h, 582);
  notiz(s, 70, 268, o.V); // im Becken, links neben dem Rohr
  if (o.t) notiz(s, 420, 125, o.t);
  return gross(s, 16); // am Handy sonst unter 9 px
}

/** Drehteil: Rohling und Fertigdurchmesser. */
export function drehteil(o: { D: string; d: string; L: string; n?: string; v?: string }): S {
  const s = blatt(250, 'Längsdrehen');
  const x = 120, y = 60, w = 360, H = 120, h = 80;
  rect(s, x, y, w, H, '#e6e9ee');
  rect(s, x, y + (H - h) / 2, w, h, STAHL);
  mittellinie(s, x - 20, y + H / 2, x + w + 9, y + H / 2);
  massV(s, y, y + H, x - 30, o.D, x - 4);
  massV(s, y + (H - h) / 2, y + (H + h) / 2, x + w + 30, o.d, x + w + 4);
  massH(s, x, x + w, y + H + 34, o.L, y + H + 4);
  if (o.v) geschw(s, x + 60, y - 14, x + 160, y - 14, o.v, x + 170, y - 10);
  if (o.n) txt(s, x + w - 40, y - 10, o.n, { fill: C.M, 'font-weight': 600 });
  return s;
}

/** Welle mit zwei Lagern, Scheibe auf dem Kragarm rechts. */
export function kragwelle(o: { l: string; c: string; F?: string; FA?: string; FB?: string }): S {
  const s = blatt(270, 'Welle mit Scheibe auf dem Kragarm');
  const y = 110, A = 100, B = 380, P = 540;
  balken(s, 70, 580, y, 18);
  [A, B].forEach((x, i) => {
    s.append(el('polygon', { points: `${x},${y + 10} ${x - 18},${y + 44} ${x + 18},${y + 44}`, fill: C.GESTELL, stroke: '#555' }));
    txt(s, x, y + 66, i ? 'B' : 'A', { 'text-anchor': 'middle', 'font-weight': 600 });
  });
  rect(s, P - 16, y - 70, 32, 140, MAT.Grauguss, 3);
  kraft(s, P, y + 74, P, y + 150, o.F ?? 'F_G', P + 10, y + 140);
  if (o.FA) kraft(s, A, y - 10, A, y - 80, o.FA, A + 10, y - 60);
  if (o.FB) kraft(s, B, y + 120, B, y + 48, o.FB, B + 10, y + 110);
  massH(s, A, B, 30, o.l, y - 12, y - 12);
  massH(s, B, P, 30, o.c, y - 12, y - 72);
  return s;
}

/** Förderband mit Barren. */
export function band(o: { v: string; a: string; mat: string }): S {
  const s = blatt(220, 'Förderband');
  const y = 130;
  s.append(el('rect', { x: 60, y: y, width: 520, height: 30, rx: 15, fill: '#d5d9df', stroke: '#555' }));
  [75, 565].forEach((x) => scheibe(s, x, y + 15, 14));
  for (let i = 0; i < 4; i++) rect(s, 110 + i * 120, y - 34, 60, 34, farbe(o.mat), 3);
  massH(s, 110, 230, y - 60, o.a, y - 36, y - 36);
  geschw(s, 300, y + 60, 420, y + 60, o.v, 430, y + 64);
  return s;
}

/** Wagen mit Ladung auf einer Ebene. */
export function wagenLast(o: { mat: string; F?: string; v?: string; info?: string }): S {
  const s = blatt(240, 'Wagen mit Ladung');
  const y = 170;
  boden(s, 30, y + 20, 580, 14);
  rect(s, 170, y - 70, 240, 60, '#e6e9ee', 4);
  rect(s, 200, y - 120, 180, 50, farbe(o.mat), 3);
  notiz(s, 290, y - 90, o.mat, { 'text-anchor': 'middle', fill: C.INK });
  [210, 370].forEach((x) => s.append(el('circle', { cx: x, cy: y, r: 20, fill: '#555', stroke: C.INK })));
  if (o.F) kraft(s, 412, y - 40, 540, y - 40, o.F, 450, y - 52);
  if (o.v) geschw(s, 200, y - 140, 320, y - 140, o.v, 330, y - 136);
  if (o.info) notiz(s, 30, 30, o.info);
  return gross(s, 17); // am Handy sonst unter 9 px
}

/** Flaschenzug, vereinfacht: obere und untere Flasche mit n tragenden Seilen. */
export function flaschenzug(o: { n: number; mat: string; F?: string; h?: string }): S {
  const s = blatt(330, `Flaschenzug mit ${o.n} tragenden Seilen`);
  const cx = 260;
  boden(s, cx - 110, 10, 220, 14);
  rect(s, cx - 70, 30, 140, 40, '#e6e9ee', 6);
  rect(s, cx - 70, 170, 140, 36, '#e6e9ee', 6);
  for (let i = 0; i < o.n; i++) {
    const x = cx - 55 + (i * 110) / Math.max(1, o.n - 1);
    seil(s, x, 70, x, 170);
  }
  seil(s, cx + 55, 70, cx + 150, 70);
  seil(s, cx + 150, 70, cx + 150, 150);
  if (o.F) kraft(s, cx + 150, 150, cx + 150, 230, o.F, cx + 160, 220);
  line(s, cx, 206, cx, 230, { stroke: '#555', 'stroke-width': 3 });
  rect(s, cx - 80, 230, 160, 70, farbe(o.mat), 4);
  notiz(s, cx, 270, o.mat, { 'text-anchor': 'middle', fill: C.INK });
  if (o.h) massV(s, 230, 300, cx - 110, o.h, cx - 84);
  return s;
}
