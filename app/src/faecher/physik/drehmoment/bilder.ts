// Bauteilbilder für das Kapitel Drehmoment und Hebelgesetz.
import {
  C, balken, blatt, boden, bolzen, drehbock, el, kiste, kraft, line, massH, massV, mittellinie, moment, ref, scheibe, sechskant, txt, zahnrad, gross } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { massVNeben } from '../bild-hilfe';

export function schluessel(p: { F?: number; l: number; M?: number }, gesucht: 'M' | 'F') {
  const s = blatt(260, 'Schraubenschlüssel mit Kraft am Hebelende');
  // Länge bis 400 mm massstäblich, darüber gestaucht, damit der Schlüssel im Blatt (640 breit) bleibt
  const cx = 160, cy = 150, x = cx + Math.min(p.l, 400);
  balken(s, cx - 6, x + 18, cy, 18);
  sechskant(s, cx, cy);
  bolzen(s, cx, cy);
  txt(s, cx - 40, cy + 6, 'D', { 'font-weight': 600, 'font-size': 17 });
  // Schrift 17: das Bild ist breit, am Handy sonst unter 9 px. Langer Schlüssel: F links vom Pfeil
  kraft(s, x, cy + 10, x, cy + 80, gesucht === 'F' ? 'F = ?' : `F = ${p.F} N`, x > 480 ? x - 10 : x + 10, cy + 60, { 'font-size': 17, ...(x > 480 ? { 'text-anchor': 'end' } : {}) });
  massH(s, cx, x, cy - 58, `l = ${p.l} mm`, cy - 26, cy - 12);
  (s.lastElementChild as SVGElement).setAttribute('font-size', '17');
  moment(s, cx, cy, 38, true);
  txt(s, cx - 46, cy - 34, gesucht === 'M' ? 'M = ?' : `M = ${p.M} N·m`, { fill: C.M, 'font-weight': 600, 'text-anchor': 'end', 'font-size': 17 });
  return s;
}

export function schraeg(p: { F: number; L: number; al: number }, zeigeL: boolean) {
  const s = blatt(300, 'Schlüssel mit schräger Kraft und wirksamem Hebelarm');
  const cx = 120, cy = 70, L = p.L, a = (p.al * Math.PI) / 180, ex = cx + L, ux = -Math.cos(a), uy = Math.sin(a);
  balken(s, cx - 6, ex + 16, cy, 18);
  sechskant(s, cx, cy);
  bolzen(s, cx, cy);
  txt(s, cx - 42, cy + 6, 'D', { 'font-weight': 600 });
  const t = L * Math.cos(a), fx = ex + ux * t, fy = cy + uy * t;
  line(s, ex - ux * 45, cy - uy * 45, fx + ux * 25, fy + uy * 25, { stroke: C.F, 'stroke-dasharray': '6 4' });
  txt(s, ex - ux * 45 + 6, cy - uy * 45 + 4, 'Wirkungslinie', { fill: C.F, 'font-size': 15 });
  kraft(s, ex, cy, ex + ux * 80, cy + uy * 80, `F = ${p.F} N`, ex + ux * 80 + 14, cy + uy * 80 + 12);
  line(s, cx, cy, fx, fy, { stroke: C.L, 'stroke-width': 2.5, 'stroke-dasharray': '7 4' });
  const n = 9, h = Math.hypot(cx - fx, cy - fy), wx = (cx - fx) / h, wy = (cy - fy) / h;
  s.append(el('polyline', {
    points: `${fx - ux * n},${fy - uy * n} ${fx - ux * n + wx * n},${fy - uy * n + wy * n} ${fx + wx * n},${fy + wy * n}`,
    fill: 'none', stroke: C.L,
  }));
  txt(s, (cx + fx) / 2 - 10, (cy + fy) / 2 + 22, zeigeL ? `l = ${fmt(L * Math.sin(a))} mm` : 'l = ?', { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  massH(s, cx, ex, cy - 42, `L = ${L} mm`, cy - 22, cy - 12);
  s.append(el('path', { d: `M${ex - 38},${cy} A38,38 0 0 0 ${ex + ux * 38},${cy + uy * 38}`, fill: 'none', stroke: C.INK }));
  txt(s, ex - 58, cy + 24, `α = ${p.al}°`, { 'font-size': 14, 'text-anchor': 'end' });
  return s;
}

type Rechts = [len: number, lab: string];
export function hebel(
  p: { l1: number; lr: number },
  o: { kiste?: boolean; f1: string; d1: string; rechts: Rechts[]; masse: [len: number, lab: string, reihe: number][] },
) {
  const s = blatt(280, 'Zweiseitiger Hebel auf Drehbock');
  const y = 150, x0 = 90, k = 460 / (p.l1 + p.lr), xD = x0 + p.l1 * k;
  boden(s, xD - 70, y + 52, 140, 14);
  drehbock(s, xD, y + 7);
  balken(s, x0 - 16, x0 + 460 + 16, y);
  bolzen(s, xD, y);
  txt(s, xD - 6, y + 40, 'D', { 'font-weight': 600, fill: '#fff', 'font-size': 15 });
  if (o.kiste) kiste(s, x0 - 28, y - 7 - 42, 56, 42);
  kraft(s, x0, y + 9, x0, y + 78, o.f1, x0 - 10, y + 100, { 'text-anchor': 'middle' });
  // Beschriftungen rechts: tiefer setzen, wenn sie eine frühere deckt (z. B. F_3 am rechten Rand über F_2)
  const belegt: [number, number, number][] = [];
  o.rechts.forEach(([len, lab]) => {
    const x = xD + len * k, nah = Math.abs(x - xD) < 90, rand = x > 520;
    const w = lab.replace(/_/g, '').length * 8.5, x1 = rand ? x - 10 - w : x + 10;
    let ly = nah ? y + 98 : y + 70;
    while (belegt.some(([a, b, yy]) => x1 < b + 6 && x1 + w > a - 6 && Math.abs(yy - ly) < 18)) ly += 24;
    belegt.push([x1, x1 + w, ly]);
    kraft(s, x, y + 9, x, y + 78, lab, x + 10, ly, rand ? { 'text-anchor': 'end', dx: -20 } : {});
  });
  massH(s, x0, xD, y - 70, o.d1, y - 12);
  o.masse.forEach(([len, lab, reihe]) => massH(s, xD, xD + len * k, y - 70 - reihe * 26, lab, y - 12));
  return s;
}

export function schubkarre(p: { m: number; l1: number; l2: number }) {
  const s = blatt(290, 'Schubkarre mit Last');
  const y = 180, x0 = 110, k = 440 / 1400, xL = x0 + p.l1 * k, xH = x0 + p.l2 * k;
  boden(s, 40, y + 30, 340, 13);
  s.append(el('circle', { cx: x0, cy: y, r: 30, fill: '#555', stroke: '#222' }));
  s.append(el('circle', { cx: x0, cy: y, r: 17, fill: '#ddd' }));
  balken(s, x0 - 8, xH + 16, y);
  s.append(el('polygon', { points: `${xL - 55},${y - 7} ${xL + 55},${y - 7} ${xL + 68},${y - 62} ${xL - 68},${y - 62}`, fill: C.HOLZ, stroke: '#555' }));
  s.append(el('rect', { x: xH - 4, y: y - 13, width: 26, height: 26, rx: 6, fill: '#444' }));
  bolzen(s, x0, y);
  txt(s, x0 - 52, y + 6, 'D', { 'font-weight': 600, 'font-size': 17 });
  kraft(s, xL, y - 40, xL, y + 26, 'F_G = ?', xL + 74, y - 22, { 'font-size': 17 });
  txt(s, xL + 12, y - 70, `m = ${p.m} kg`, { 'font-size': 16 });
  kraft(s, xH, y + 85, xH, y + 12, 'F = ?', xH + 12, y + 70, { 'font-size': 17 });
  massH(s, x0, xL, y - 100, `l_1 = ${p.l1}`, y - 35, y - 64);
  (s.lastElementChild as SVGElement).setAttribute('font-size', '17');
  massH(s, x0, xH, y - 128, `l_2 = ${p.l2}`, y - 35, y - 16);
  (s.lastElementChild as SVGElement).setAttribute('font-size', '17');
  return s;
}

export function pedal(p: { FP: number; l1: number; l2: number }) {
  const s = blatt(330, 'Bremspedal mit Hauptzylinder');
  const xD = 260, yD = 48, k = 0.8, yr = yD + p.l2 * k, yb = yD + p.l1 * k;
  boden(s, 232, 10, 85, 22);
  s.append(el('polygon', { points: `${xD - 16},32 ${xD + 16},32 ${xD},${yD}`, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('rect', { x: xD, y: yr - 3, width: 95, height: 6, fill: '#888', stroke: '#444' }));
  s.append(el('rect', { x: xD + 85, y: yr - 13, width: 95, height: 26, rx: 3, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  s.append(el('rect', { x: xD + 90, y: yr - 11, width: 8, height: 22, fill: '#555' }));
  txt(s, xD + 190, yr + 5, 'zur Bremse', { 'font-size': 13 });
  txt(s, xD + 88, yr + 30, 'Hauptzylinder', { 'font-size': 13 });
  s.append(el('rect', { x: xD - 8, y: yD - 8, width: 16, height: yb - yD + 22, rx: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.3 }));
  s.append(el('rect', { x: xD - 22, y: yb - 20, width: 13, height: 40, rx: 4, fill: '#444' }));
  bolzen(s, xD, yD);
  bolzen(s, xD, yr);
  txt(s, xD + 14, yD + 2, 'D', { 'font-weight': 600 });
  kraft(s, xD + 14, yr - 16, xD + 78, yr - 16, 'F_K = ?', xD + 16, yr - 24);
  kraft(s, xD - 110, yb, xD - 25, yb, `F_P = ${p.FP} N`, xD - 150, yb + 24);
  massVNeben(s, yD, yr, xD - 40, `l_2 = ${p.l2}`, xD - 10);
  massV(s, yD, yb, xD - 122, `l_1 = ${p.l1}`, xD - 24);
  return s;
}

export function winde(p: { FG: number; L: number; R: number }) {
  const s = blatt(330, 'Seilwinde mit Handkurbel');
  const cx = 390, cy = 135, k = 0.5, R = p.R * k, xh = cx - p.L * k, xr = cx + R;
  boden(s, 300, 285, 105, 14);
  s.append(el('polygon', { points: `${cx - 34},285 ${cx + 14},285 ${cx + 8},${cy} ${cx - 8},${cy}`, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('circle', { cx, cy, r: R, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  balken(s, xh - 8, cx + 8, cy, 13);
  s.append(el('rect', { x: xh - 7, y: cy - 2, width: 14, height: 40, rx: 5, fill: '#444' }));
  bolzen(s, cx, cy);
  txt(s, cx + p.R * k + 12, cy - 30, 'Trommel', { 'font-size': 14 });
  txt(s, xh + 24, cy + 30, 'Kurbel', { 'font-size': 13 });
  line(s, xr, cy, xr, 220, { 'stroke-width': 1.6 });
  kiste(s, xr - 22, 220, 44, 36);
  kraft(s, xr, 256, xr, 312, `F_G = ${p.FG} N`, xr + 10, 300);
  kraft(s, xh, cy - 62, xh, cy - 10, 'F_H = ?', xh - 70, cy - 40);
  massH(s, xh, cx, 40, `L = ${p.L}`, cy - 66, cy - R - 4);
  massH(s, cx, xr, 62, `R = ${p.R}`, cy - R - 4, cy - 4, { aussen: true });
  return s;
}

export function ventil(p: { p: number; d: number; a: number; b: number }) {
  const s = blatt(300, 'Sicherheitsventil mit Hebel und Gewicht');
  const xD = 110, y = 112, k = 0.7, xv = xD + p.a * k, xw = xD + p.b * k;
  s.append(el('rect', { x: 60, y: 180, width: 300, height: 84, fill: '#cfe0f3', stroke: C.STAHLRAND }));
  boden(s, 60, 165, xv - 18 - 60, 16);
  boden(s, xv + 18, 165, 360 - xv - 18, 16);
  drehbock(s, xD, y + 7, 46);
  s.append(el('rect', { x: xv - 4, y: y + 6, width: 8, height: 46, fill: C.STAHL, stroke: C.STAHLRAND }));
  s.append(el('rect', { x: xv - 20, y: y + 50, width: 40, height: 9, fill: C.STAHL, stroke: C.STAHLRAND }));
  balken(s, xD - 14, xw + 18, y);
  bolzen(s, xD, y);
  bolzen(s, xv, y);
  bolzen(s, xw, y);
  txt(s, xD - 40, y + 6, 'D', { 'font-weight': 600 });
  txt(s, 70, 222, 'Dampfkessel');
  txt(s, 70, 244, `p = ${p.p} bar`);
  kraft(s, xv, 250, xv, 188, 'F_V = ?', xv + 12, 236);
  txt(s, xv + 30, y + 48, `Ventil ⌀ d = ${p.d}`, { 'font-size': 16 });
  line(s, xw, y + 6, xw, 150, { 'stroke-width': 1.6 });
  kiste(s, xw - 20, 150, 40, 50);
  kraft(s, xw, 200, xw, 262, 'F_G = ?', xw + 12, 250);
  massH(s, xD, xv, y - 36, `a = ${p.a}`, y - 12);
  massH(s, xD, xw, y - 64, `b = ${p.b}`, y - 12);
  return s;
}

/**
 * Wie an der Tafel (Lehrer, 02.12.2026): Schräge Kraft am Hebelende in F_x (entlang dem Hebel)
 * und F_y (senkrecht zum Hebel) zerlegen. Nur F_y dreht: M = F_y · r = F · sin α · r.
 */
export function schraegZerlegt(p: { F: number; L: number; al: number }, zeigeTeile = true) {
  const s = blatt(280, 'Schräge Kraft in Teilkräfte zerlegt');
  const cx = 120, cy = 70, L = p.L, a = (p.al * Math.PI) / 180, ex = cx + L, ux = -Math.cos(a), uy = Math.sin(a), Lp = 110;
  balken(s, cx - 6, ex + 16, cy, 18);
  sechskant(s, cx, cy);
  bolzen(s, cx, cy);
  txt(s, cx - 42, cy + 6, 'D', { 'font-weight': 600 });
  massH(s, cx, ex, cy - 42, `r = ${L} mm`, cy - 22, cy - 12);
  kraft(s, ex, cy, ex + ux * Lp, cy + uy * Lp, `F = ${p.F} N`, ex + ux * Lp - 10, cy + uy * Lp + 22, { 'text-anchor': 'end' });
  s.append(el('path', { d: `M${ex - 38},${cy} A38,38 0 0 0 ${ex + ux * 38},${cy + uy * 38}`, fill: 'none', stroke: C.INK }));
  txt(s, ex - 58, cy + 24, `α = ${p.al}°`, { 'font-size': 14, 'text-anchor': 'end' });
  if (zeigeTeile) {
    const fy = uy * Lp, fx = ux * Lp;
    const hell = (x2: number, y2: number) => {
      kraft(s, ex, cy, x2, y2);
      s.lastElementChild?.setAttribute('stroke', '#e08aa9');
    };
    hell(ex, cy + fy);
    txt(s, ex + 10, cy + fy / 2 + 6, `F_y = ${fmt(p.F * Math.sin(a))} N`, { fill: C.F, 'font-weight': 600 });
    hell(ex + fx, cy);
    txt(s, ex + fx / 2, cy - 18, `F_x = ${fmt(p.F * Math.cos(a))} N`, { fill: C.F, 'font-size': 13, 'text-anchor': 'middle' });
    line(s, ex, cy + fy, ex + fx, cy + fy, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
    line(s, ex + fx, cy, ex + fx, cy + fy, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  }
  return s;
}

// ---------------- Aufgaben vom BBZ-Blatt (03.12.2026), eigene Motive ----------------

/** Riemenscheibe: Riemen zieht tangential mit F, Hebelarm = Radius r = d : 2. */
export function riemenscheibe(p: { d: number; F?: number; M?: number }) {
  const s = blatt(300, 'Riemenscheibe mit Riemenzug');
  const cx = 230, cy = 150, r = 95;
  scheibe(s, cx, cy, r, { speichen: true });
  // Riemen oben, läuft tangential nach rechts weg
  line(s, cx - 40, cy - r - 1, 560, cy - r - 1, { stroke: '#444', 'stroke-width': 5 });
  s.append(el('path', { d: `M${cx - 40},${cy - r - 1} A${r + 1},${r + 1} 0 0 0 ${cx - r - 1},${cy}`, fill: 'none', stroke: '#444', 'stroke-width': 5 }));
  kraft(s, 430, cy - r - 12, 540, cy - r - 12, p.F === undefined ? 'F = ?' : `F = ${fmt(p.F)} N`, 440, cy - r - 22);
  line(s, cx, cy, cx, cy - r, { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 3' });
  txt(s, cx + 8, cy - r / 2, 'r', { fill: C.L, 'font-weight': 600 });
  massH(s, cx - r, cx + r, cy + r + 30, `d = ${p.d} mm`, cy, cy);
  moment(s, cx, cy, 40, true);
  txt(s, cx + 52, cy + 30, p.M === undefined ? 'M = ?' : `M = ${fmt(p.M)} N·m`, { fill: C.M, 'font-weight': 600 });
  return s;
}

/** Knebel (Windeisen) von oben: zwei Hände drücken gegengleich an den Enden. Gesamtlänge L. */
export function knebel(p: { L: number; M?: number; F?: number }) {
  const s = blatt(260, 'Knebel mit zwei Händen');
  const cx = 320, cy = 130, h = 230;
  balken(s, cx - h, cx + h, cy, 16);
  sechskant(s, cx, cy, 20);
  bolzen(s, cx, cy);
  kraft(s, cx - h + 8, cy - 70, cx - h + 8, cy - 12, p.F === undefined ? 'F = ?' : `F = ${fmt(p.F)} N`, cx - h + 18, cy - 50);
  kraft(s, cx + h - 8, cy + 70, cx + h - 8, cy + 12, p.F === undefined ? 'F = ?' : `F = ${fmt(p.F)} N`, cx + h - 18, cy + 64, { 'text-anchor': 'end' });
  massH(s, cx - h, cx + h, 32, `L = ${p.L} mm`, cy - 12);
  massH(s, cx, cx + h, 222, 'L : 2', cy + 12);
  moment(s, cx, cy, 44, false);
  txt(s, cx - 60, cy + 54, p.M === undefined ? 'M = ?' : `M = ${fmt(p.M)} N·m`, { fill: C.M, 'font-weight': 600, 'text-anchor': 'end' });
  return s;
}

/** Pronyscher Zaum: Bremsbacken auf der Welle, Hebel drückt auf eine Waage. */
export function zaum(p: { l: number; F?: number }) {
  const s = blatt(290, 'Pronyscher Zaum (Bremszaum) mit Waage');
  const cx = 150, cy = 130, r = 55, xW = cx + 380;
  scheibe(s, cx, cy, r);
  // Bremsbacken oben und unten (Holz), Schrauben
  s.append(el('path', { d: `M${cx - r - 4},${cy - 6} A${r + 4},${r + 4} 0 0 1 ${cx + r + 4},${cy - 6} L${cx + r + 14},${cy - 6} L${cx + r + 14},${cy - r - 22} L${cx - r - 14},${cy - r - 22} L${cx - r - 14},${cy - 6} Z`, fill: C.HOLZ, stroke: '#555' }));
  s.append(el('path', { d: `M${cx - r - 4},${cy + 6} A${r + 4},${r + 4} 0 0 0 ${cx + r + 4},${cy + 6} L${cx + r + 14},${cy + 6} L${cx + r + 14},${cy + r + 18} L${cx - r - 14},${cy + r + 18} L${cx - r - 14},${cy + 6} Z`, fill: C.HOLZ, stroke: '#555' }));
  for (const x of [cx - r - 6, cx + r + 6]) line(s, x, cy - r - 30, x, cy + r + 26, { 'stroke-width': 3 });
  // Hebel zur Waage
  balken(s, cx + r + 10, xW + 10, cy - r - 12, 14);
  kiste(s, xW - 30, cy + 30, 60, 26);
  line(s, xW, cy - r - 4, xW, cy + 30, { 'stroke-width': 3 });
  txt(s, xW + 58, cy + 52, 'Waage', { 'font-size': 14 });
  boden(s, xW - 50, cy + 56, 100, 10);
  kraft(s, xW + 22, cy - r + 4, xW + 22, cy + 24, p.F === undefined ? 'F = ?' : `F = ${fmt(p.F)} N`, xW - 12, cy - 10, { 'text-anchor': 'end' });
  mittellinie(s, cx, cy - r - 50, cx, cy + r + 40);
  massH(s, cx, xW, cy + r + 60, `l = ${p.l} mm`, cy + r + 30, cy + 60);
  moment(s, cx, cy, 30, true);
  return gross(s, 16); // am Handy sonst unter 9 px
}

/** Zahnradtrieb: kleines Rad (r1, angetrieben vom Motor) treibt grosses Rad (r2). */
export function radtrieb(p: { r1: number; r2: number; M1?: number; M2?: number; F?: number }) {
  const s = blatt(300, 'Zahnradtrieb mit Zahnkraft');
  const k = 120 / Math.max(p.r1, p.r2), R1 = p.r1 * k, R2 = p.r2 * k;
  const cy = 150, x1 = 120, x2 = x1 + R1 + R2;
  zahnrad(s, x1, cy, R1, Math.round(R1 / 3.5), { zahnAn: 0, fill: '#cfe0f3' });
  zahnrad(s, x2, cy, R2, Math.round(R2 / 3.5), { lueckeAn: Math.PI });
  // Zahnkraft am Eingriffspunkt: auf Rad 2 nach unten, auf Rad 1 nach oben
  const xe = x1 + R1;
  kraft(s, xe + 4, cy - 6, xe + 4, cy + 60, p.F === undefined ? 'F' : `F = ${fmt(p.F)} N`, xe - 6, cy + 48, { 'text-anchor': 'end' });
  line(s, x1, cy, x1, cy - R1, { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 3' });
  txt(s, x1, cy - R1 - 16, `r₁ = ${p.r1}`, { fill: C.L, 'font-weight': 600, 'text-anchor': 'middle', 'font-size': 14 });
  line(s, x2, cy, x2, cy - R2, { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 3' });
  txt(s, x2 + 8, cy - R2 / 2, `r₂ = ${p.r2}`, { fill: C.L, 'font-weight': 600, 'font-size': 14 });
  moment(s, x1, cy, Math.max(16, Math.min(26, R1 - 12)), true);
  moment(s, x2, cy, 34, false);
  txt(s, x1 - 10, cy + R1 + 56, p.M1 === undefined ? 'M₁ = ?' : `M₁ = ${fmt(p.M1)} N·m`, { fill: C.M, 'font-weight': 600, 'text-anchor': 'middle' });
  txt(s, x2, cy + R2 + 26, p.M2 === undefined ? 'M₂ = ?' : `M₂ = ${fmt(p.M2)} N·m`, { fill: C.M, 'font-weight': 600, 'text-anchor': 'middle' });
  txt(s, 20, 22, 'Motor treibt Rad 1', { 'font-size': 13, fill: C.GRAU });
  return s;
}

/** Kragträger in der Wand mit zwei Lasten. Abstände ab der Wand. */
export function krag(p: { l1: number; l2: number; F1: number; F2: number }) {
  const s = blatt(280, 'Kragträger mit zwei Kräften');
  const xW = 70, y = 120, k = 470 / p.l2, x1 = xW + p.l1 * k, x2 = xW + p.l2 * k;
  s.append(el('rect', { x: xW - 40, y: y - 80, width: 40, height: 170, fill: ref(s, 'hat'), stroke: '#555' }));
  s.append(el('rect', { x: xW, y: y - 12, width: x2 - xW + 10, height: 24, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.3 }));
  kraft(s, x1, y - 70, x1, y - 14, `F₁ = ${fmt(p.F1)} N`, x1 - 8, y - 46, { 'text-anchor': 'end' });
  kraft(s, x2, y - 100, x2, y - 14, `F₂ = ${fmt(p.F2)} N`, x2 - 8, y - 88, { 'text-anchor': 'end' });
  massH(s, xW, x1, y + 52, `l₁ = ${p.l1} mm`, y + 14, y + 14, x1 - xW < 110 ? { aussen: true } : {}); // kurz: Masszahl daneben
  massH(s, xW, x2, y + 92, `l₂ = ${p.l2} mm`, y + 14, y + 14);
  moment(s, xW, y, 30, false);
  txt(s, xW + 6, y + 130, 'M_E = ?', { fill: C.M, 'font-weight': 600 });
  txt(s, xW - 20, y - 88, 'Wand', { 'text-anchor': 'middle', 'font-size': 13, fill: C.GRAU });
  return gross(s, 15); // am Handy sonst unter 9 px
}

/**
 * Winkelhebel (Tabellenbuch S. 35): Drehpunkt D in der Ecke, waagrechter Arm l_1 mit F_1 nach unten,
 * senkrechter Arm l_2 mit F_2 waagrecht. Hebellängen = rechtwinkliger Abstand D – Wirkungslinie.
 */
export function winkelhebel(p: { l1: number; l2: number }, o: { F1: string; F2: string; l1: string; l2: string }) {
  const s = blatt(300, 'Winkelhebel mit zwei Kräften');
  const cx = 250, cy = 215, k = Math.min(230 / p.l1, 160 / p.l2);
  const a1 = Math.max(120, p.l1 * k), a2 = Math.max(110, p.l2 * k), xe = cx + a1, yt = cy - a2;
  // Lagerplatte hinter dem Drehpunkt
  s.append(el('rect', { x: cx - 22, y: cy - 16, width: 44, height: 44, rx: 4, fill: C.GESTELL, stroke: '#555' }));
  balken(s, cx - 9, xe + 12, cy, 16);
  s.append(el('rect', { x: cx - 8, y: yt - 12, width: 16, height: a2 + 12, rx: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  bolzen(s, cx, cy);
  txt(s, cx - 30, cy + 22, 'D', { 'font-weight': 600, 'text-anchor': 'end' });
  // F_1 drückt von oben auf das Ende des waagrechten Arms, F_2 zieht oben nach links
  kraft(s, xe, cy - 92, xe, cy - 10, o.F1, xe + 10, cy - 60);
  kraft(s, cx - 10, yt, cx - 110, yt, o.F2, cx - 60, yt - 14, { 'text-anchor': 'middle' });
  massH(s, cx, xe, cy + 52, o.l1, cy + 10);
  massV(s, yt, cy, cx + 44, o.l2, cx + 10);
  return s;
}
