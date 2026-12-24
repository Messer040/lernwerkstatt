// Bilder zu den Aufgaben nach Rechenbuch Metall S. 65–71 und S. 261 (Abgleich P27, 11.12.2026).
// Eigene Motive. Geschwindigkeit orange, Längen blau, Drehzahl grün, Kräfte magenta.
import { C, blatt, boden, bolzen, el, geschw as geschw0, kiste, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
type A = Record<string, string | number>;

// Schrift 17/18: breite Bilder werden am Handy auf gut die Hälfte verkleinert.
const kl = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 17, ...o });
const geschw = (s: S, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0, o: A = {}) =>
  geschw0(s, x1, y1, x2, y2, label, lx, ly, { 'font-size': 18, ...o });
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => {
  massH(s, x1, x2, y, '', ya);
  txt(s, (x1 + x2) / 2, y - 6, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': 17 });
};

/** Kilometerzähler mit Ziffern in Kästchen. */
function zaehler(s: S, x: number, y: number, km: string, titel: string) {
  kl(s, x, y - 12, titel);
  const z = km.replace(/[.,']/g, '');
  const w = 24;
  [...z].forEach((c, i) => {
    const letzte = i === z.length - 1;
    s.append(el('rect', { x: x + i * w, y, width: w - 2, height: 32, fill: letzte ? '#fbe3d4' : '#f1f3f6', stroke: '#555' }));
    txt(s, x + i * w + 11, y + 23, c, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
  });
  txt(s, x + z.length * w + 6, y + 23, 'km', { 'font-size': 17 });
}

/** Fahrt von A nach B mit zwei Kilometerständen und Fahrzeit. */
export function fahrt(o: { km1: string; km2: string; t: string; v?: string }) {
  const s = blatt(270, 'Kilometerstand vor und nach der Fahrt');
  zaehler(s, 40, 52, o.km1, 'Start');
  zaehler(s, 360, 52, o.km2, 'Ziel');
  const yG = 210;
  line(s, 40, yG, 600, yG, { stroke: '#555', 'stroke-width': 3 });
  for (let x = 60; x < 600; x += 50) line(s, x, yG - 14, x + 24, yG - 14, { stroke: '#bbb', 'stroke-width': 3 });
  // Leichtkraftrad
  const x0 = 120;
  [x0, x0 + 70].forEach((x) => {
    s.append(el('circle', { cx: x, cy: yG - 16, r: 15, fill: 'none', stroke: '#333', 'stroke-width': 4 }));
  });
  s.append(el('path', { d: `M${x0},${yG - 16} L${x0 + 25},${yG - 44} L${x0 + 55},${yG - 44} L${x0 + 70},${yG - 16}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 5 }));
  s.append(el('rect', { x: x0 + 22, y: yG - 56, width: 36, height: 12, rx: 5, fill: '#555' }));
  geschw(s, x0 + 100, yG - 40, x0 + 220, yG - 40, o.v ?? 'v = ?', x0 + 110, yG - 52);
  kl(s, 360, yG - 40, o.t);
  return s;
}

/** Brennschneiden: Blech mit Trennfuge, Brenner fährt mit v. */
export function brennschneiden(o: { s: string; v: string }) {
  const s = blatt(250, 'Brennschneidmaschine schneidet eine Trennfuge');
  s.append(el('rect', { x: 60, y: 120, width: 520, height: 60, fill: C.STAHL, stroke: C.STAHLRAND }));
  line(s, 80, 150, 340, 150, { stroke: '#333', 'stroke-width': 3 });
  line(s, 340, 150, 560, 150, { stroke: '#333', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
  // Brenner
  s.append(el('rect', { x: 328, y: 50, width: 24, height: 60, rx: 4, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('path', { d: 'M334,110 L346,110 L340,138 z', fill: '#f5a623', stroke: C.V }));
  geschw(s, 370, 78, 470, 78, o.v, 380, 66);
  mH(s, 80, 560, 222, o.s, 182);
  kl(s, 60, 36, 'Trennfuge');
  return s;
}

/** Förderband mit mehreren Werkstücken im gleichen Abstand. */
export function band(o: { v: string; s: string; t?: string }) {
  const s = blatt(230, 'Förderband mit Werkstücken im gleichen Abstand');
  s.append(el('rect', { x: 60, y: 130, width: 520, height: 22, rx: 11, fill: '#bbb', stroke: '#444' }));
  [72, 568].forEach((x) => s.append(el('circle', { cx: x, cy: 141, r: 10, fill: C.STAHL, stroke: C.STAHLRAND })));
  const xs = [110, 250, 390];
  xs.forEach((x) => kiste(s, x, 98, 40, 32));
  mH(s, 130, 270, 70, o.s, 96);
  geschw(s, 450, 116, 540, 116, o.v, 450, 104);
  if (o.t) kl(s, 60, 200, o.t);
  return s;
}

/** Schräge Transportanlage: Höhenunterschied h, Steigungswinkel α. */
export function rampe(o: { h: string; al: number; v?: string }) {
  const s = blatt(270, 'Schräge Transportanlage');
  const x0 = 90, y0 = 220, L = 420, a = (o.al * Math.PI) / 180;
  const x1 = x0 + L * Math.cos(a), y1 = y0 - L * Math.sin(a);
  boden(s, 50, y0 + 8, 540, 10);
  line(s, x0, y0, x1, y1, { stroke: '#444', 'stroke-width': 8, 'stroke-linecap': 'round' });
  [x0, x1].forEach((x, i) => s.append(el('circle', { cx: x, cy: i ? y1 : y0, r: 9, fill: C.STAHL, stroke: C.STAHLRAND })));
  line(s, x1, y1, x1 + 60, y1, { stroke: '#444', 'stroke-width': 8 });
  const mx = x0 + L * 0.35 * Math.cos(a), my = y0 - L * 0.35 * Math.sin(a);
  geschw(s, mx - 10, my - 26, mx - 10 + 90 * Math.cos(a), my - 26 - 90 * Math.sin(a), o.v ?? 'v = ?', mx - 40, my - 44);
  line(s, x0, y0, x0 + 130, y0, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  s.append(el('path', { d: `M${x0 + 80},${y0} A80,80 0 0 0 ${x0 + 80 * Math.cos(a)},${y0 - 80 * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
  kl(s, x0 + 92, y0 - 8, `α = ${o.al}°`);
  massV(s, y1, y0, x1 + 90, '', x1 + 4);
  const my2 = (y0 + y1) / 2, tx = x1 + 84;
  txt(s, tx, my2, o.h, { 'text-anchor': 'middle', fill: C.L, 'font-size': 17, transform: `rotate(-90 ${tx} ${my2})` });
  return s;
}

/** Kreissegment schwenkt von I nach II um den Winkel α. */
export function segment(o: { R: string; al: number; t: string; v?: string }) {
  const s = blatt(330, 'Segment schwenkt um den Winkel α');
  const cx = 180, cy = 165, r = 180, a1 = (-o.al / 2 * Math.PI) / 180, a2 = (o.al / 2 * Math.PI) / 180;
  const P = (a: number, rr = r) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  const [x1, y1] = P(a1), [x2, y2] = P(a2);
  s.append(el('path', { d: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} Z`, fill: '#d8e6f5', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: 22, fill: C.GESTELL, stroke: '#555' }));
  bolzen(s, cx, cy);
  // Radius blau
  line(s, cx, cy, x1, y1, { stroke: C.L, 'stroke-width': 2.5 });
  txt(s, (cx + x1) / 2 + 10 * Math.sin(a1), (cy + y1) / 2 - 10 * Math.cos(a1), o.R, { fill: C.L, 'font-size': 18, 'font-weight': 600, 'text-anchor': 'end' });
  // Winkel
  const ra = 60, [w1x, w1y] = P(a1, ra), [w2x, w2y] = P(a2, ra);
  s.append(el('path', { d: `M${w1x},${w1y} A${ra},${ra} 0 0 1 ${w2x},${w2y}`, fill: 'none', stroke: C.INK }));
  kl(s, cx + 70, cy + 6, `α = ${o.al}°`);
  kl(s, x1 + 10, y1 - 4, 'II', { 'font-weight': 600 });
  kl(s, x2 + 10, y2 + 16, 'I', { 'font-weight': 600 });
  // Geschwindigkeit am Umfang (tangential bei I, nach oben)
  const tx = -Math.sin(a2), ty = Math.cos(a2);
  geschw(s, x2 + 6, y2, x2 + 6 - tx * 70, y2 - ty * 70, o.v ?? 'v = ?', x2 + 6 - tx * 35 + ty * 22, y2 - ty * 35 - tx * 22 + 6); // rechts neben der Pfeilmitte
  kl(s, 420, 310, o.t);
  return s;
}

/** Bohreinheit fährt von der Startposition zur Bohrposition. */
export function bohreinheit(o: { s: string; v: string; a: string }) {
  const s = blatt(270, 'Bohreinheit fährt zur Bohrposition');
  const yS = 200;
  s.append(el('rect', { x: 60, y: yS, width: 520, height: 16, fill: C.GESTELL, stroke: '#555' }));
  // Einheit an der Startposition (gestrichelt) und an der Bohrposition
  s.append(el('rect', { x: 90, y: yS - 70, width: 80, height: 70, rx: 4, fill: 'none', stroke: '#777', 'stroke-dasharray': '6 4' }));
  s.append(el('rect', { x: 430, y: yS - 70, width: 80, height: 70, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 510, y: yS - 45, width: 40, height: 18, fill: C.HOLZ, stroke: '#555' }));
  mittellinie(s, 130, yS - 90, 130, yS + 30);
  mittellinie(s, 470, yS - 90, 470, yS + 30);
  mH(s, 130, 470, 52, o.s, yS - 90);
  geschw(s, 200, yS - 36, 330, yS - 36, o.v, 200, yS - 48);
  kl(s, 60, yS + 48, o.a);
  kl(s, 90, yS - 80, 'Start', { 'font-size': 16 });
  kl(s, 462, yS - 80, 'Bohrposition', { 'font-size': 16, 'text-anchor': 'end' });
  return s;
}

/** Maschinentisch einer Langhobelmaschine: Anlauf, Werkstück, Überlauf. */
export function hobeltisch(o: { la: string; l: string; lu: string; v: string }) {
  const s = blatt(250, 'Maschinentisch mit Anlauf und Überlauf');
  const y = 130, xa = 60, xw = 150, xe = 470, xu = 560;
  s.append(el('rect', { x: 40, y: y + 20, width: 560, height: 22, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('rect', { x: xw, y: y - 20, width: xe - xw, height: 40, fill: C.STAHL, stroke: C.STAHLRAND }));
  // Meissel
  s.append(el('polygon', { points: `${xa - 8},${y - 70} ${xa + 8},${y - 70} ${xa + 8},${y - 34} ${xa},${y - 22} ${xa - 8},${y - 34}`, fill: C.HOLZ, stroke: '#555' }));
  [xa, xw, xe, xu].forEach((x) => line(s, x, y - 18, x, y - 54, { stroke: C.GRAU }));
  mH(s, xa, xw, y - 46, o.la, y - 18);
  mH(s, xw, xe, y - 46, o.l, y - 18);
  mH(s, xe, xu, y - 46, o.lu, y - 18);
  geschw(s, 380, y + 80, 260, y + 80, o.v, 250, y + 86, { 'text-anchor': 'end' });
  kl(s, 40, 236, 'Tisch mit Werkstück fährt unter dem Meissel durch');
  return s;
}

/** Förderband über zwei verschieden grosse Räder. */
export function bandZweiRaeder(o: { d1: string; d2: string; v: string; s: string }) {
  const s = blatt(290, 'Förderband über zwei Räder');
  const x1 = 120, x2 = 520, y = 150, r1 = 60, r2 = 32;
  line(s, x1, y - r1, x2, y - r2, { stroke: '#444', 'stroke-width': 5 });
  line(s, x1, y + r1, x2, y + r2, { stroke: '#444', 'stroke-width': 5 });
  [[x1, r1], [x2, r2]].forEach(([x, r]) => {
    s.append(el('circle', { cx: x, cy: y, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    bolzen(s, x, y);
  });
  kiste(s, 260, y - r1 + 8 - 44, 46, 36);
  geschw(s, 330, y - 70, 420, y - 63, o.v, 330, y - 82);
  kl(s, x1 - 30, y + r1 + 30, `Rad 1: ${o.d1}`);
  kl(s, x2 - 100, y + r2 + 58, `Rad 2: ${o.d2}`);
  mH(s, x1, x2, 30, o.s, y - r1 - 4);
  return s;
}

/** Linien in einem Diagramm (v-t, s-t). Achsen mit Zahlen im Schweizer Format. */
export function diagramm(o: {
  linien: { pts: [number, number][]; lab?: string; lx?: number; ly?: number; farbe?: string }[];
  tmax: number;
  vmax: number;
  dt: number;
  dv: number;
  xl?: string;
  yl?: string;
  titel?: string;
  marken?: { t: number; v: number; text: string; dx?: number; dy?: number }[];
}) {
  const s = blatt(280, o.titel ?? 'Diagramm');
  const x0 = 90, y0 = 225, W = 440, H = 170;
  const X = (t: number) => x0 + (t / o.tmax) * W;
  const Y = (v: number) => y0 - (v / o.vmax) * H;
  for (let i = 0; i * o.dt <= o.tmax + 1e-9; i++) {
    const t = i * o.dt;
    line(s, X(t), y0, X(t), y0 - H, { stroke: '#d0d4da' });
    txt(s, X(t), y0 + 22, fmt(t, 3), { 'text-anchor': 'middle', 'font-size': 17 });
  }
  for (let i = 0; i * o.dv <= o.vmax + 1e-9; i++) {
    const v = i * o.dv;
    line(s, x0, Y(v), x0 + W, Y(v), { stroke: '#d0d4da' });
    txt(s, x0 - 8, Y(v) + 6, fmt(v, 3), { 'text-anchor': 'end', 'font-size': 17 });
  }
  line(s, x0, y0, x0 + W + 22, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, y0 - H - 22, { 'marker-end': ref(s, 'D') });
  o.linien.forEach((li) => {
    s.append(el('polyline', { points: li.pts.map((q) => `${X(q[0])},${Y(q[1])}`).join(' '), fill: 'none', stroke: li.farbe ?? C.V, 'stroke-width': 3.5 }));
    if (li.lab) txt(s, X(li.lx ?? li.pts[li.pts.length - 1][0]) + 8, Y(li.ly ?? li.pts[li.pts.length - 1][1]) - 6, li.lab, { fill: li.farbe ?? C.V, 'font-size': 18, 'font-weight': 600 });
  });
  txt(s, x0 + W + 10, y0 + 46, o.xl ?? 't in s', { 'font-size': 17, 'text-anchor': 'end' });
  txt(s, x0 - 10, y0 - H - 30, o.yl ?? 'v in m/s', { 'font-size': 17, fill: C.V, 'font-weight': 600 });
  (o.marken ?? []).forEach((m) =>
    txt(s, X(m.t) + (m.dx ?? 0), Y(m.v) + (m.dy ?? 0), m.text, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 }),
  );
  return s;
}

/** Kleine Tabelle wie im Rechenbuch: Grösse | Wert. «?» wird orange hervorgehoben. */
export function tabelle(zeilen: [string, string][], titel = 'Beschleunigte Bewegung aus dem Stand') {
  const s = blatt(70 + zeilen.length * 44, titel);
  const x0 = 150, w1 = 120, w2 = 220, y0 = 50, h = 44;
  txt(s, x0, 32, titel, { 'font-size': 17, 'font-weight': 600 });
  zeilen.forEach(([g, wert], i) => {
    const y = y0 + i * h, frage = wert === '?';
    s.append(el('rect', { x: x0, y, width: w1, height: h, fill: '#f1f3f6', stroke: '#555' }));
    s.append(el('rect', { x: x0 + w1, y, width: w2, height: h, fill: frage ? '#fbe3d4' : '#fff', stroke: '#555' }));
    txt(s, x0 + w1 / 2, y + 29, g, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600 });
    txt(s, x0 + w1 + w2 / 2, y + 29, wert, { 'text-anchor': 'middle', 'font-size': 19, fill: frage ? C.V : C.INK, 'font-weight': frage ? 700 : 400 });
  });
  return s;
}
