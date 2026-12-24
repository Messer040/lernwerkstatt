// Bauteilbilder für das Kapitel Kräfte addieren.
import {
  C, blatt, boden, bolzen, el, kiste, kraft, kraftWinkel, line, resultierende, seil, txt, gross } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

const rad = (a: number) => (a * Math.PI) / 180;

export interface WKraft { F: number; dir: 1 | -1; lab?: string; pl?: string }

/** Wagen mit Kräften auf einer Wirkungslinie, optional mit Kräfteplan darunter. */
export function wagen(fs: WKraft[], o: { plan?: boolean; R?: string; planN?: number } = {}) {
  const nZeig = o.planN ?? fs.length; // Bild-Erklärung: nur die ersten n Pfeile im Kräfteplan
  const n = fs.length;
  const s = blatt(o.plan ? 215 + n * 26 + 52 : 185, 'Wagen mit Kräften auf einer Wirkungslinie');
  boden(s, 110, 147, 420, 10);
  s.append(el('rect', { x: 275, y: 80, width: 90, height: 50, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.3 }));
  [295, 345].forEach((x) => s.append(el('circle', { cx: x, cy: 138, r: 9, fill: '#555' })));
  const sc = 150 / Math.max(...fs.map((q) => q.F), 1);
  let nr = 0, nl = 0;
  // Drei Pfeile auf einer Seite: enger setzen, sonst liegt der dritte auf dem Boden
  const dichter = (d: 1 | -1) => fs.filter((q) => q.F > 0 && q.dir === d).length > 2;
  const yPfeil = (d: 1 | -1, i: number) => (dichter(d) ? 88 + i * 21 : 95 + i * 26);
  fs.forEach((q) => {
    if (q.F <= 0) return;
    if (q.dir > 0) {
      const y = yPfeil(1, nr++);
      kraft(s, 365, y, 365 + q.F * sc, y, q.lab, 365 + q.F * sc + 8, y + 5, { 'font-size': 16 });
    } else {
      const y = yPfeil(-1, nl++);
      kraft(s, 275, y, 275 - q.F * sc, y, q.lab, 275 - q.F * sc - 8, y + 5, { 'text-anchor': 'end', 'font-size': 16 });
    }
  });
  if (o.plan) {
    txt(s, 20, 186, 'Kräfteplan: Kräfte aneinanderreihen', { 'font-size': 16, fill: C.GRAU });
    let v = 0;
    const pts = [0];
    fs.forEach((q) => { v += q.dir * q.F; pts.push(v); });
    const mn = Math.min(...pts), mx = Math.max(...pts), k = 380 / Math.max(mx - mn, 1), X = (u: number) => 130 + (u - mn) * k;
    line(s, X(0), 204, X(0), 215 + n * 26 + 16, { stroke: C.GRAU, 'stroke-dasharray': '3 3' });
    fs.forEach((q, i) => {
      if (q.F > 0 && i < nZeig) kraft(s, X(pts[i]), 215 + i * 26, X(pts[i + 1]), 215 + i * 26, q.pl ?? (q.lab && !q.lab.includes('=') ? q.lab : ''), (X(pts[i]) + X(pts[i + 1])) / 2, 215 + i * 26 - 9, { 'text-anchor': 'middle', 'font-size': 15 });
    });
    const y = 215 + n * 26 + 6;
    if (nZeig < n) return s;
    if (Math.abs(v) > 1e-9) resultierende(s, X(0), y, X(v), y, o.R ?? '', Math.max(X(0), X(v)) + 12, y + 5);
    else {
      s.append(el('circle', { cx: X(0), cy: y, r: 5, fill: C.R }));
      txt(s, X(0) + 12, y + 5, o.R ?? '', { fill: C.R, 'font-weight': 600 });
    }
  }
  return gross(s, 17); // am Handy sonst unter 9 px
}

/** Zwei rechtwinklige Kräfte. show: 0 = nur Kräfte, 1 = mit Rechteck, 2 = mit Resultierender und Winkel. */
export function rechtwinklig(p: { F1: number; F2: number }, show: 0 | 1 | 2 = 0, ohneZahlen = false) {
  const s = blatt(290, 'Zwei rechtwinklige Kräfte an einem Punkt');
  const x0 = 170, y0 = 240, sc = Math.min(300 / p.F1, 170 / p.F2), x1 = x0 + p.F1 * sc, y1 = y0 - p.F2 * sc;
  s.append(el('circle', { cx: x0, cy: y0, r: 7, fill: C.STAHL, stroke: C.STAHLRAND }));
  if (show >= 1) {
    line(s, x1, y0, x1, y1, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    line(s, x0, y1, x1, y1, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  }
  if (show >= 2) {
    resultierende(s, x0, y0, x1, y1, ohneZahlen ? 'F_r' : `F_r = ${fmt(Math.hypot(p.F1, p.F2))} N`, x1 + 12, y1 + 4);
    const a = Math.atan2(p.F2, p.F1);
    s.append(el('path', { d: `M${x0 + 46},${y0} A46,46 0 0 0 ${x0 + 46 * Math.cos(a)},${y0 - 46 * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
    txt(s, x0 + 52, y0 - 10, 'α', { 'font-size': 14 });
  }
  kraft(s, x0, y0, x1, y0, ohneZahlen ? 'F_1' : `F_1 = ${p.F1} N`, x1 + 8, y0 + 5);
  kraft(s, x0, y0, x0, y1, ohneZahlen ? 'F_2' : `F_2 = ${p.F2} N`, x0 - 10, y1 - 8, { 'text-anchor': 'middle' });
  return s;
}

/** Spannzylinder mit Rückholfeder. */
export function spannzylinder(p: { F1: number; F2: number }, o: { Fr?: string } = {}) {
  const s = blatt(230, 'Spannzylinder mit Rückholfeder');
  const y = 110;
  boden(s, 20, 30, 50, 160);
  s.append(el('rect', { x: 70, y: y - 36, width: 70, height: 72, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND }));
  line(s, 140, y, 250, y, { stroke: '#555', 'stroke-width': 10 });
  s.append(el('rect', { x: 240, y: y - 56, width: 200, height: 112, fill: '#e6eef7', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: 400, y: y - 52, width: 26, height: 104, fill: C.STAHL, stroke: C.STAHLRAND }));
  let d = `M250,${y}`;
  for (let i = 1; i <= 10; i++) d += ` L${250 + 15 * i},${y + (i % 2 ? -22 : 22)}`;
  s.append(el('path', { d, fill: 'none', stroke: '#555', 'stroke-width': 1.6 }));
  txt(s, 320, y - 64, 'Rückholfeder', { 'font-size': 15, 'text-anchor': 'middle' });
  txt(s, 413, y - 64, 'Kolben', { 'font-size': 15, 'text-anchor': 'middle' });
  kraft(s, 540, y, 432, y, `F_1 = ${p.F1} N`, 546, y + 5);
  kraft(s, 390, y + 40, 320, y + 40, `F_2 = ${p.F2} N (Feder)`, 360, y + 75, { 'text-anchor': 'middle', 'font-size': 16 });
  resultierende(s, 230, y - 20, 150, y - 20, o.Fr ?? 'F_r = ?', 150, y - 40);
  txt(s, 78, y + 60, 'Werkstück', { 'font-size': 15 });
  return gross(s, 17); // am Handy sonst unter 9 px
}

/** Mast von oben mit zwei rechtwinkligen Drähten. res = Resultierende und Spannseil zeigen. */
export function mast(p: { F1: number; F2: number; a1: number }, o: { res?: boolean } = {}) {
  const s = blatt(300, 'Mast in der Draufsicht mit zwei Drahtzügen');
  const cx = 280, cy = 150;
  s.append(el('circle', { cx, cy, r: 24, fill: '#d7dbe2', stroke: '#555' }));
  txt(s, cx - 30, cy - 70, 'Mast (Draufsicht)', { 'font-size': 15, 'text-anchor': 'end' });
  const k = 110 / Math.max(p.F1, p.F2);
  kraftWinkel(s, cx, cy, p.a1, p.F1 * k + 24, `F_1 = ${p.F1} N`);
  kraftWinkel(s, cx, cy, p.a1 - 90, p.F2 * k + 24, `F_2 = ${p.F2} N`, { dy: 16 });
  line(s, cx, cy - 60, cx, cy - 24, { stroke: '#777', 'stroke-dasharray': '4 3' });
  s.append(el('path', { d: `M${cx},${cy - 50} A50,50 0 0 1 ${cx + 50 * Math.cos(rad(p.a1))},${cy - 50 * Math.sin(rad(p.a1))}`, fill: 'none', stroke: C.INK }));
  txt(s, cx + 12, cy - 56, `${90 - p.a1}°`, { 'font-size': 16 });
  // Bogen von F_1 bis F_2: Die 90° gelten zwischen den Seilkräften, nicht zur Resultierenden
  const P40 = (a: number) => `${cx + 40 * Math.cos(rad(a))},${cy - 40 * Math.sin(rad(a))}`;
  s.append(el('path', { d: `M${P40(p.a1)} A40,40 0 0 1 ${P40(p.a1 - 90)}`, fill: 'none', stroke: C.INK }));
  if (!o.res) txt(s, cx + 48, cy + 6, '90°', { 'font-size': 16 });
  if (o.res) {
    const Fr = Math.hypot(p.F1, p.F2), ar = p.a1 - (Math.atan2(p.F2, p.F1) * 180) / Math.PI;
    kraftWinkel(s, cx, cy, ar, Fr * k * 0.75 + 24, `F_r = ${fmt(Fr)} N`, { res: true });
    const w90 = rad(p.a1 - ar > 45 ? (ar + p.a1) / 2 : (ar + p.a1 - 90) / 2); // in der grösseren Lücke neben F_r
    txt(s, cx + 68 * Math.cos(w90), cy - 68 * Math.sin(w90) + 6, '90°', { 'font-size': 16, 'text-anchor': 'middle' });
    const e = [cx - 150 * Math.cos(rad(ar)), cy + 150 * Math.sin(rad(ar))];
    line(s, cx, cy, e[0], e[1], { stroke: '#555', 'stroke-width': 2.5, 'stroke-dasharray': '8 4' });
    txt(s, e[0], e[1] + 22, 'Spannseil', { 'font-size': 16, 'text-anchor': 'middle' });
  }
  return s;
}

/** Seilrolle mit hängender Last. al = Neigung des Zugseils zur Senkrechten. */
export function seilrolle(p: { FG: number; al: number }, o: { res?: boolean } = {}) {
  const s = blatt(310, 'Seilrolle mit Last und schräg gezogenem Seil');
  const cx = 330, cy = 170, r = 55;
  s.append(el('rect', { x: cx - 8, y: 60, width: 16, height: cy - 60, fill: C.GESTELL, stroke: '#555' }));
  const aR = rad(p.al);
  const t1 = [cx + r, cy], t2 = [cx - r * Math.cos(aR), cy - r * Math.sin(aR)];
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  bolzen(s, cx, cy);
  s.append(el('path', { d: `M${t1[0]},${t1[1]} A${r},${r} 0 0 0 ${t2[0]},${t2[1]}`, fill: 'none', stroke: '#444', 'stroke-width': 3 }));
  seil(s, t1[0], t1[1], t1[0], cy + 70);
  kiste(s, t1[0] - 24, cy + 70, 48, 40);
  kraft(s, t1[0] + 40, cy + 70, t1[0] + 40, cy + 120, `F_G = ${p.FG} N`, t1[0] + 48, cy + 110);
  const L = 90, e = [t2[0] - L * Math.sin(aR), t2[1] - L * Math.cos(aR)];
  line(s, t2[0], t2[1], e[0], e[1], { stroke: '#444', 'stroke-width': 3 });
  kraftWinkel(s, e[0], e[1], 90 + p.al, 40, 'F = F_G', { dx: -12, dy: -2, t: { 'text-anchor': 'end' } });
  line(s, t2[0], t2[1], t2[0], t2[1] - 80, { stroke: '#777', 'stroke-dasharray': '4 3' });
  txt(s, t2[0] - 6, t2[1] - 70, `${p.al}°`, { 'font-size': 16, 'text-anchor': 'end' });
  if (o.res) kraftWinkel(s, cx, cy, (-90 + (90 + p.al)) / 2, 80, `F_r = ${fmt(2 * p.FG * Math.cos(rad((180 - p.al) / 2)))} N`, { res: true });
  return s;
}

/** Hubseil mit zwei Strängen am Behälter. */
export function hubseil(p: { al: number; F: number }, o: { FG?: string; F?: string; note?: string } = {}) {
  const s = blatt(300, 'Zweisträngiges Hubseil mit Behälter');
  const hx = 320, hy = 40, a = rad(p.al / 2), L = 130, yb = hy + L * Math.cos(a), xl = hx - L * Math.sin(a), xr = hx + L * Math.sin(a);
  s.append(el('path', { d: `M${hx},${hy - 26} l0,14 a10,10 0 1 0 -10,10`, fill: 'none', stroke: '#444', 'stroke-width': 3 }));
  line(s, hx, hy, xl, yb, { stroke: '#444', 'stroke-width': 2.5 });
  line(s, hx, hy, xr, yb, { stroke: '#444', 'stroke-width': 2.5 });
  kiste(s, xl - 30, yb, xr - xl + 60, 70);
  txt(s, hx, yb + 40, 'Behälter', { 'text-anchor': 'middle', 'font-size': 16 });
  kraft(s, hx, yb + 74, hx, yb + 120, o.FG ?? 'F_G = ?', hx + 10, yb + 110, { 'font-size': 17 });
  s.append(el('path', { d: `M${hx - 30 * Math.sin(a)},${hy + 30 * Math.cos(a)} A30,30 0 0 0 ${hx + 30 * Math.sin(a)},${hy + 30 * Math.cos(a)}`, fill: 'none', stroke: C.INK }));
  txt(s, hx, Math.min(yb - 8, hy + Math.max(52, 36 / Math.tan(a) + 12)), `α = ${p.al}°`, { 'text-anchor': 'middle', 'font-size': 16 });
  kraftWinkel(s, xr, yb, 90 - p.al / 2, 60, o.F ?? `F = ${p.F} kN`, { dx: 6, t: { 'font-size': 17 } });
  txt(s, 30, 30, o.note ?? 'Seil: Tragkraft je Strang', { 'font-size': 16 });
  return s;
}

/** Zwei Personen ziehen an einer Kiste, Seile im Winkel g2. */
export function zweiPersonen(p: { F1: number; F2: number; g2: number }) {
  const s = blatt(300, 'Kiste mit zwei Seilen im Winkel');
  const cx = 230, cy = 150;
  kiste(s, cx - 40, cy - 30, 80, 60);
  kraftWinkel(s, cx + 40, cy, p.g2 / 2, 120, `F_1 = ${p.F1} N`);
  kraftWinkel(s, cx + 40, cy, -p.g2 / 2, 120, `F_2 = ${p.F2} N`, { dy: 4, dx: 10 });
  line(s, cx + 40, cy, cx + 200, cy, { stroke: '#777', 'stroke-dasharray': '4 3' });
  txt(s, cx + 120, cy - 8, `${p.g2}°`, { 'font-size': 16 });
  return s;
}

/** Kranhaken mit Kiste: Seil oben, Haken, Kiste; Gewichtskräfte nach unten, Seilkraft nach oben. */
export function haken(p: { m: number; mH: number }) {
  const s = blatt(300, 'Kiste am Kranhaken');
  const x = 300;
  seil(s, x, 10, x, 90);
  s.append(el('path', { d: `M${x},90 l0,22 a14,14 0 1 1 -14,14`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 6, 'stroke-linecap': 'round' }));
  seil(s, x - 14, 126, x - 40, 170);
  seil(s, x - 14, 126, x + 26, 170);
  kiste(s, x - 70, 170, 120, 80);
  txt(s, x - 10, 216, `m = ${p.m} kg`, { 'text-anchor': 'middle', 'font-size': 15 });
  txt(s, x + 24, 108, `Haken m_H = ${p.mH} kg`, { 'font-size': 14 });
  kraft(s, x + 6, 70, x + 6, 20, 'F_S = ?', x + 16, 40);
  kraft(s, x - 10, 250, x - 10, 292, 'F_G', x + 2, 284);
  return s;
}

/** Drei Kräfte an einem Knotenblech: F1 rechts, F3 links, F2 oben. */
export function knoten(p: { F1: number; F2: number; F3: number }) {
  const s = blatt(280, 'Drei Kräfte an einem Knotenblech');
  const x0 = 320, y0 = 200, sc = 170 / Math.max(p.F1, p.F2, p.F3);
  s.append(el('polygon', { points: `${x0 - 30},${y0 + 24} ${x0 + 30},${y0 + 24} ${x0 + 18},${y0 - 22} ${x0 - 18},${y0 - 22}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  bolzen(s, x0, y0);
  // Beschriftung aussen an der Pfeilspitze: bei kurzen Pfeilen deckten sich F_1 und F_3 über dem Blech
  kraft(s, x0 + 8, y0, x0 + 8 + p.F1 * sc, y0, `F_1 = ${p.F1} N`, x0 + 16 + p.F1 * sc, y0 + 5);
  kraft(s, x0 - 8, y0, x0 - 8 - p.F3 * sc, y0, `F_3 = ${p.F3} N`, x0 - 16 - p.F3 * sc, y0 + 5, { 'text-anchor': 'end' });
  kraft(s, x0, y0 - 8, x0, y0 - 8 - p.F2 * sc, `F_2 = ${p.F2} N`, x0 + 12, y0 - 8 - p.F2 * sc + 14);
  return s;
}

/** Tauziehen: Seil, Team A zieht links, Team B rechts, jede Person ein Pfeil. */
export function tau(A: number[], Bt: number[]) {
  const s = blatt(245, 'Tauziehen mit zwei Teams');
  const y = 200, sc = 220 / Math.max(...A, ...Bt);
  seil(s, 40, y, 600, y);
  s.append(el('rect', { x: 312, y: y - 14, width: 16, height: 28, fill: C.V, rx: 3 }));
  txt(s, 320, y + 34, 'Mitte', { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  A.forEach((F, i) => { const yy = 40 + i * 48; kraft(s, 300, yy, 300 - F * sc, yy, `A${i + 1} = ${F} N`, 300 - F * sc, yy - 10); });
  Bt.forEach((F, i) => { const yy = 40 + i * 48; kraft(s, 340, yy, 340 + F * sc, yy, `B${i + 1} = ${F} N`, 340 + F * sc, yy - 10, { 'text-anchor': 'end' }); });
  txt(s, 60, y - 16, 'Team A', { 'font-size': 15, 'font-weight': 600 });
  txt(s, 580, y - 16, 'Team B', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'end' });
  return gross(s, 16); // am Handy sonst unter 9 px
}

/**
 * Zentrales Kräftesystem (Tabellenbuch S. 33): zwei Kräfte an einer Ringschraube im X-Y-Koordinatensystem.
 * a1, a2 = spitze Winkel zur x-Achse; F_1 zeigt nach rechts oben, F_2 nach links oben. Optional die Resultierende.
 */
export function komponenten(p: { F1: number; a1: number; F2: number; a2: number }, o: { F1?: string; F2?: string; res?: { F: number; a: number; lab: string } } = {}) {
  const s = blatt(300, 'Zwei Kräfte im X-Y-Koordinatensystem');
  const x0 = 320, y0 = 230, k = 160 / Math.max(p.F1, p.F2, o.res?.F ?? 0);
  // Achsen
  line(s, 90, y0, 560, y0, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  line(s, x0, y0 + 40, x0, 24, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  txt(s, 566, y0 + 5, 'x', { fill: C.GRAU, 'font-size': 16 });
  txt(s, x0 + 8, 34, 'y', { fill: C.GRAU, 'font-size': 16 });
  // Ringschraube auf der Platte
  s.append(el('rect', { x: x0 - 60, y: y0 + 8, width: 120, height: 24, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('circle', { cx: x0, cy: y0, r: 11, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 5 }));
  const bogen = (a0: number, a1: number, rr: number, lab: string, links: boolean) => {
    const P = (a: number) => [x0 + rr * Math.cos((a * Math.PI) / 180), y0 - rr * Math.sin((a * Math.PI) / 180)];
    const [ax, ay] = P(a0), [bx, by] = P(a1);
    s.append(el('path', { d: `M${ax},${ay} A${rr},${rr} 0 0 ${links ? 1 : 0} ${bx},${by}`, fill: 'none', stroke: C.INK }));
    const [tx, ty] = P((a0 + a1) / 2);
    txt(s, tx + (links ? -6 : 6), ty + 4, lab, { 'font-size': 15, 'text-anchor': links ? 'end' : 'start' });
  };
  const [e1x, e1y] = kraftWinkel(s, x0, y0, p.a1, p.F1 * k, o.F1 ?? `F_1 = ${p.F1} N`, { dx: 6, dy: -8, t: { 'font-size': 16 } });
  const [e2x, e2y] = kraftWinkel(s, x0, y0, 180 - p.a2, p.F2 * k, o.F2 ?? `F_2 = ${p.F2} N`, { dx: -6, dy: -8, t: { 'font-size': 16, 'text-anchor': 'end' } });
  bogen(0, p.a1, 64, 'α_1', false);
  bogen(180, 180 - p.a2, 64, 'α_2', true);
  if (o.res) {
    const a = o.res.a;
    kraftWinkel(s, x0, y0, a, o.res.F * k, o.res.lab, { res: true, dx: a > 90 ? -6 : 6, dy: -8, t: { 'font-size': 16, 'text-anchor': a > 90 ? 'end' : 'start' } });
    line(s, e1x, e1y, e1x + (e2x - x0), e1y + (e2y - y0), { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
    line(s, e2x, e2y, e2x + (e1x - x0), e2y + (e1y - y0), { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  }
  return s;
}
