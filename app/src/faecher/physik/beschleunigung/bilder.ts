// Bauteilbilder für das Kapitel Beschleunigungs- und Gewichtskraft.
// Kräfte magenta, Geschwindigkeit und Beschleunigung orange (feste Farben).
import { C, blatt, boden, el, geschw as geschw0, kiste, kraft as kraft0, gross, line, massV, ref, saeulen as saeulen0, seil, txt } from '../../../core/draw/svg';
import { freistellen } from '../bild-hilfe';

// Pfeil-Beschriftung grösser für das Handy (Schrift 18 statt 15)
type Attrs = Record<string, string | number>;
const kraft = (s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0, o: Attrs = {}) =>
  kraft0(s, x1, y1, x2, y2, label, lx, ly, { 'font-size': 18, ...o });
const geschw = (s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0, o: Attrs = {}) =>
  geschw0(s, x1, y1, x2, y2, label, lx, ly, { 'font-size': 18, ...o });
/** Säulenbild, Schrift ab 16 (am Handy sonst unter 9 px). */
export const saeulen = (...a: Parameters<typeof saeulen0>) => gross(saeulen0(...a), 16);
export { heben } from '../arbeit-energie/bilder';

type S = SVGSVGElement;
type A = Record<string, string | number>;

const kl = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 17, ...o });
const gestrichelt = (s: S, x: number, y: number, w: number, h: number) =>
  s.append(el('rect', { x, y, width: w, height: h, rx: 4, fill: 'none', stroke: '#777', 'stroke-dasharray': '6 4' }));
const GRAU = { fill: '#d7dbe2', stroke: '#555' };

/** Pkw von der Seite. x0 = linke Kante, yG = Boden unter den Rädern. Breite 180 px. */
function pkw(s: S, x0: number, yG: number) {
  s.append(el('rect', { x: x0 + 40, y: yG - 77, width: 95, height: 36, rx: 10, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: x0, y: yG - 47, width: 180, height: 34, rx: 10, fill: C.STAHL, stroke: C.STAHLRAND }));
  [x0 + 35, x0 + 145].forEach((x) => {
    s.append(el('circle', { cx: x, cy: yG - 13, r: 13, fill: '#444' }));
    s.append(el('circle', { cx: x, cy: yG - 13, r: 5, fill: '#ccc' }));
  });
}

/** Pkw mit Kraft F, Beschleunigung a und Geschwindigkeit v. bremst: F und a zeigen nach hinten. */
export function wagen(o: { m?: string; F?: string; a?: string; v?: string; bremst?: boolean } = {}) {
  const s = blatt(240, 'Fahrzeug');
  boden(s, 60, 195, 520, 14);
  pkw(s, 230, 195);
  if (o.m) txt(s, 320, 106, o.m, { 'text-anchor': 'middle', 'font-size': 18 });
  if (o.v) geschw(s, 418, 92, 508, 92, o.v, 420, 80);
  if (o.bremst) {
    if (o.F) kraft(s, 222, 170, 132, 170, o.F, 222, 158, { 'text-anchor': 'end' });
    if (o.a) geschw(s, 222, 130, 132, 130, o.a, 222, 118, { 'text-anchor': 'end' });
  } else {
    if (o.F) kraft(s, 418, 170, 508, 170, o.F, 420, 158);
    if (o.a) geschw(s, 418, 130, 508, 130, o.a, 420, 118);
  }
  return s;
}

/** Güterzug mit Lok vorne rechts. */
export function zug(o: { m?: string; F?: string; a?: string } = {}) {
  const s = blatt(220, 'Güterzug');
  boden(s, 40, 172, 560, 12);
  s.append(el('rect', { x: 100, y: 104, width: 110, height: 52, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 215, y: 104, width: 110, height: 52, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 330, y: 96, width: 140, height: 60, rx: 6, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 420, y: 74, width: 50, height: 24, rx: 4, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  [130, 180, 245, 295, 360, 440].forEach((x) => {
    s.append(el('circle', { cx: x, cy: 164, r: 8, fill: '#444' }));
  });
  if (o.m) txt(s, 100, 92, o.m, { 'font-size': 18 });
  if (o.F) kraft(s, 470, 130, 560, 130, o.F, 474, 118);
  if (o.a) geschw(s, 480, 90, 570, 90, o.a, 484, 78);
  return s;
}

/** Linearantrieb: Schlitten auf der Führung, optional mit Last. */
export function schlitten(o: { m?: string; F?: string; a?: string; last?: string }) {
  const s = blatt(250, 'Linearantrieb');
  const y = 160;
  s.append(el('rect', { x: 60, y, width: 520, height: 26, ...GRAU }));
  s.append(el('rect', { x: 220, y: y - 46, width: 150, height: 46, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  txt(s, 295, y - 18, 'Schlitten', { 'text-anchor': 'middle', 'font-size': 17 });
  if (o.last) {
    kiste(s, 260, y - 86, 70, 40);
    txt(s, 295, y - 62, o.last, { 'text-anchor': 'middle', 'font-size': 17 });
  }
  if (o.F) kraft(s, 370, y - 24, 470, y - 24, o.F, 476, y - 20);
  if (o.a) geschw(s, 240, y + 58, 320, y + 58, o.a, 326, y + 63);
  if (o.m) txt(s, 30, 30, o.m, { 'font-size': 18 });
  return s;
}

/** Fussball beim Schuss: Kraft von links, Geschwindigkeit nach rechts. */
export function ball(o: { info?: string; F?: string; a?: string; v?: string } = {}) {
  const s = blatt(230, 'Fussball');
  const cx = 260, cy = 130;
  boden(s, 40, 170, 560, 10);
  s.append(el('circle', { cx, cy, r: 30, fill: '#fff', stroke: '#444', 'stroke-width': 2 }));
  [[0, -14], [-14, 8], [14, 8]].forEach(([dx, dy]) => s.append(el('circle', { cx: cx + dx, cy: cy + dy, r: 7, fill: '#444' })));
  if (o.F) kraft(s, 150, cy, 226, cy, o.F, 130, cy - 14);
  if (o.v) geschw(s, 300, cy - 50, 420, cy - 50, o.v, 426, cy - 46);
  if (o.a) geschw(s, 300, cy + 4, 380, cy + 4, o.a, 386, cy + 9);
  s.append(el('rect', { x: 580, y: 40, width: 12, height: 130, fill: '#fff', stroke: '#555' }));
  line(s, 592, 40, 632, 40, { stroke: '#555', 'stroke-width': 6 });
  if (o.info) txt(s, 30, 30, o.info, { 'font-size': 18 });
  return s;
}

/** Hubzylinder mit Last auf der Plattform. */
export function hubzylinder(o: { m?: string; F?: string }) {
  const s = blatt(280, 'Hubzylinder');
  const cx = 320;
  boden(s, 120, 250, 400, 12);
  s.append(el('rect', { x: cx - 90, y: 110, width: 180, height: 16, fill: C.GESTELL, stroke: '#555' }));
  kiste(s, cx - 50, 60, 100, 50);
  if (o.m) txt(s, cx, 90, o.m, { 'text-anchor': 'middle', 'font-size': 18 });
  s.append(el('rect', { x: cx - 20, y: 126, width: 40, height: 124, ...GRAU }));
  s.append(el('rect', { x: cx - 8, y: 126, width: 16, height: 60, fill: C.STAHL, stroke: C.STAHLRAND }));
  kl(s, cx - 30, 226, 'Hubzylinder', { 'text-anchor': 'end' });
  if (o.F) kraft(s, cx + 120, 210, cx + 120, 130, o.F, cx + 132, 176);
  return s;
}

/** Hebebühne mit Pkw. */
export function hebebuehne(o: { m?: string; FG?: string }) {
  const s = blatt(280, 'Hebebühne');
  const yG = 250, h = 120;
  boden(s, 80, yG, 480, 12);
  [150, 470].forEach((x) => s.append(el('rect', { x: x - 8, y: 60, width: 16, height: yG - 60, fill: C.GESTELL, stroke: '#555' })));
  s.append(el('rect', { x: 170, y: yG - h, width: 280, height: 8, fill: '#777' }));
  pkw(s, 230, yG - h);
  if (o.m) txt(s, 30, 34, o.m, { 'font-size': 18 });
  if (o.FG) kraft(s, 320, yG - h - 30, 320, yG - 28, o.FG, 330, yG - 40);
  return s;
}

/** Bauteil fällt aus der Höhe h. */
export function fallend(o: { m?: string; h?: string; F?: string }) {
  const s = blatt(300, 'Fallendes Bauteil');
  boden(s, 200, 262, 240, 14);
  kiste(s, 272, 50, 96, 50);
  if (o.m) txt(s, 320, 80, o.m, { 'text-anchor': 'middle', 'font-size': 18 });
  gestrichelt(s, 272, 212, 96, 50);
  if (o.h) massV(s, 100, 262, 236, o.h, 268);
  if (o.F) kraft(s, 320, 104, 320, 180, o.F, 330, 150);
  return s;
}

/** Aufzug im Schacht. ab = Beschleunigung nach unten. */
export function aufzug(o: { m?: string; FS?: string; FG?: string; a?: string; ab?: boolean }) {
  const s = blatt(300, 'Aufzug');
  s.append(el('rect', { x: 150, y: 10, width: 320, height: 280, fill: 'none', stroke: '#555', 'stroke-width': 2 }));
  s.append(el('rect', { x: 242, y: 110, width: 116, height: 80, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  seil(s, 300, 10, 300, 110);
  if (o.m) txt(s, 300, 155, o.m, { 'text-anchor': 'middle', 'font-size': 17 });
  if (o.FS) kraft(s, 325, 104, 325, 34, o.FS, 335, 64);
  if (o.FG) kraft(s, 275, 190, 275, 262, o.FG, 292, 252);
  if (o.a) {
    if (o.ab) geschw(s, 520, 120, 520, 200, o.a, 530, 166);
    else geschw(s, 520, 200, 520, 120, o.a, 530, 166);
  }
  return s;
}

/** Lkw bremst, Kiste auf der Ladefläche. */
export function ladung(o: { m?: string; mu?: string; a?: string; v?: string }) {
  const s = blatt(250, 'Lkw mit Ladung');
  boden(s, 40, 195, 560, 14);
  s.append(el('rect', { x: 110, y: 150, width: 370, height: 22, fill: C.STAHL, stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 400, y: 100, width: 80, height: 50, rx: 6, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 440, y: 110, width: 28, height: 22, rx: 3, fill: '#fff', stroke: C.STAHLRAND }));
  [160, 250, 430].forEach((x) => {
    s.append(el('circle', { cx: x, cy: 182, r: 13, fill: '#444' }));
    s.append(el('circle', { cx: x, cy: 182, r: 5, fill: '#ccc' }));
  });
  kiste(s, 170, 90, 100, 60);
  if (o.m) txt(s, 220, 125, o.m, { 'text-anchor': 'middle', 'font-size': 17 });
  if (o.a) geschw(s, 380, 112, 290, 112, o.a, 290, 100);
  if (o.v) geschw(s, 420, 70, 520, 70, o.v, 526, 75);
  if (o.mu) txt(s, 30, 30, o.mu, { 'font-size': 18 });
  return s;
}

/** v-t-Diagramm. marken beschriften Abschnitte (Position in Daten, Versatz in px). */
export function vt(
  pts: [number, number][],
  o: {
    tmax: number;
    dt?: number;
    dv?: number;
    vmax?: number;
    vl?: string;
    tl?: string;
    titel?: string;
    marken?: { t: number; v: number; text: string; dx?: number; dy?: number }[];
  },
) {
  const s = blatt(260, 'v-t-Diagramm');
  const x0 = 80, y0 = 210, W = 460, H = 160;
  const vm = o.vmax ?? Math.max(...pts.map((q) => q[1])) * 1.15;
  const X = (t: number) => x0 + (t / o.tmax) * W;
  const Y = (v: number) => y0 - (v / vm) * H;
  const dt = o.dt ?? 4, dv = o.dv ?? 10;
  for (let i = 0; i * dt <= o.tmax; i++) {
    const t = i * dt;
    line(s, X(t), y0, X(t), y0 - H, { stroke: '#d0d4da' });
    txt(s, X(t), y0 + 20, String(t), { 'text-anchor': 'middle', 'font-size': 17 });
  }
  for (let i = 0; i * dv <= vm; i++) {
    const v = i * dv;
    line(s, x0, Y(v), x0 + W, Y(v), { stroke: '#d0d4da' });
    txt(s, x0 - 8, Y(v) + 4, String(v), { 'text-anchor': 'end', 'font-size': 17 });
  }
  line(s, x0, y0, x0 + W + 20, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, y0 - H - 20, { 'marker-end': ref(s, 'D') });
  s.append(
    el('polyline', { points: pts.map((q) => `${X(q[0])},${Y(q[1])}`).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 3.5 }),
  );
  txt(s, x0 + W + 26, y0 + 5, o.tl ?? 't in s', { 'font-size': 17 });
  txt(s, x0, y0 - H - 30, o.vl ?? 'v in m/s', { 'font-size': 17, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
  if (o.titel) txt(s, x0 + W, 30, o.titel, { 'font-size': 17, 'text-anchor': 'end' });
  (o.marken ?? []).forEach((m) =>
    txt(s, X(m.t) + (m.dx ?? 0), Y(m.v) + (m.dy ?? 0), m.text, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 }),
  );
  return s;
}

/** Masse auf der Kreisbahn: Radius r, Umfangsgeschwindigkeit v (tangential), Zentripetalkraft F_z zur Mitte. */
export function kreisbahn(o: { m?: string; r?: string; v?: string; F?: string; n?: string; titel?: string }) {
  const s = blatt(300, o.titel ?? 'Masse auf der Kreisbahn'), cx = 250, cy = 160, R = 115;
  s.append(el('circle', { cx, cy, r: R, fill: 'none', stroke: '#888', 'stroke-dasharray': '7 5', 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy, r: 12, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('circle', { cx, cy, r: 3, fill: '#333' }));
  const a1 = (130 * Math.PI) / 180, a2 = (230 * Math.PI) / 180, rr = 40;
  s.append(el('path', {
    d: `M${cx + rr * Math.cos(a1)},${cy + rr * Math.sin(a1)} A${rr},${rr} 0 0 1 ${cx + rr * Math.cos(a2)},${cy + rr * Math.sin(a2)}`,
    fill: 'none', stroke: C.M, 'stroke-width': 2.5, 'marker-end': ref(s, 'M'),
  }));
  if (o.n) txt(s, cx - 50, cy + 6, o.n, { fill: C.M, 'font-weight': 600, 'text-anchor': 'end', 'font-size': 17 });
  const mx = cx + R, my = cy;
  // Radius senkrecht nach unten, Beschriftungen frei von Linien und Pfeilen (F_z unter dem Pfeil, m rechts der Masse)
  line(s, cx, cy + 12, cx, cy + R, { stroke: C.L, 'stroke-width': 2 });
  if (o.r) txt(s, cx + 10, cy + R * 0.66, o.r, { fill: C.L, 'font-weight': 600, 'font-size': 17 });
  if (o.F) kraft(s, mx - 18, my, cx + 18, my, o.F, (cx + mx) / 2 + 6, my + 36, { 'text-anchor': 'middle' });
  s.append(el('circle', { cx: mx, cy: my, r: 16, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  if (o.m) txt(s, mx + 22, my + 6, o.m, { 'font-size': 17 });
  geschw(s, mx, my - 20, mx, my - 110, o.v ?? 'v', mx + 12, my - 80);
  return freistellen(s, o.r ?? '', o.F ?? '', o.n ?? ''); // die Kreisbahn läuft sonst durch die Schrift
}

/**
 * Fahrzeug mit Antriebskraft F_A (vorwärts), Fahrwiderstand F_R und optional Windkraft F_W (rückwärts).
 * Kräfte magenta, Beschleunigung orange. Eigenes Motiv (Niveau-Check N4, AP 3.2.2).
 */
export function fahrt(o: { m?: string; FA?: string; FR?: string; FW?: string; a?: string; titel?: string }) {
  const s = blatt(270, o.titel ?? 'Fahrzeug fährt an');
  boden(s, 40, 225, 560, 14);
  // Lieferwagen: Kasten hinten, Kabine vorne rechts
  s.append(el('rect', { x: 200, y: 120, width: 170, height: 78, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 372, y: 146, width: 70, height: 52, rx: 8, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 400, y: 152, width: 34, height: 20, rx: 3, fill: '#fff', stroke: C.STAHLRAND }));
  [240, 400].forEach((x) => {
    s.append(el('circle', { cx: x, cy: 210, r: 15, fill: '#444' }));
    s.append(el('circle', { cx: x, cy: 210, r: 5, fill: '#ccc' }));
  });
  if (o.m) txt(s, 285, 164, o.m, { 'text-anchor': 'middle', 'font-size': 18 });
  if (o.FA) kraft(s, 445, 180, 545, 180, o.FA, 450, 168);
  if (o.FR) kraft(s, 198, 186, 108, 186, o.FR, 196, 210, { 'text-anchor': 'end' });
  if (o.FW) kraft(s, 198, 140, 108, 140, o.FW, 196, 128, { 'text-anchor': 'end' });
  if (o.a) geschw(s, 445, 120, 525, 120, o.a, 450, 108);
  return s;
}

/**
 * Schlitten auf waagrechter Führung, Seil über eine Umlenkrolle an der Kante, Gegengewicht hängt.
 * Eigenes Motiv; Aufbau wie Fahrbahnversuch (Referenz: K0594).
 */
export function gegengewicht(o: { mW?: string; mH?: string; mu?: string; a?: string }) {
  const s = blatt(320, 'Schlitten mit Gegengewicht');
  const yT = 150, xK = 470;
  s.append(el('rect', { x: 40, y: yT, width: xK - 40, height: 22, ...GRAU }));
  s.append(el('rect', { x: xK - 30, y: yT + 22, width: 26, height: 130, ...GRAU }));
  s.append(el('rect', { x: 150, y: yT - 50, width: 140, height: 50, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  if (o.mW) txt(s, 220, yT - 19, o.mW, { 'text-anchor': 'middle', 'font-size': 17 });
  // Rolle an der Kante
  const rx = xK + 16, ry = yT - 16, r = 16;
  s.append(el('circle', { cx: rx, cy: ry, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: rx, cy: ry, r: 3, fill: C.INK }));
  line(s, xK - 4, yT, rx, ry, { 'stroke-width': 3 });
  seil(s, 290, ry - r, rx, ry - r);
  seil(s, rx + r, ry, rx + r, 222);
  kiste(s, rx + r - 26, 222, 52, 46);
  if (o.mH) txt(s, rx + r + 34, 250, o.mH, { 'font-size': 17 });
  if (o.mu) txt(s, 60, yT + 52, o.mu, { 'font-size': 17 });
  if (o.a) geschw(s, 300, 70, 380, 70, o.a, 300, 58);
  return s;
}
