// Bilder zu GPS vertieft (eigene Zeichnungen, keine Buchbilder). Weisser Stil, die Bilder verraten die Antwort nicht.
// messreihe: Welle mit n Messstellen und Tabelle. spanne: SX und SR auf der Zahlengeraden. sortieren: Messwerte als Karten.
// berechnet: O-Ring, durchströmtes Rohr, befüllter Behälter. passungProzess: Welle in Bohrung oder Querschnitt mit Ausreisser.
import { C, LB, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { spez } from './bilder14405';
import { poly, rect, schraffur } from './bilderGrund';

type S = SVGSVGElement;
const FS = 18;
const nummer = (s: S, x: number, y: number, n: string) => {
  s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
  txt(s, x, y + 6, n, { 'font-size': 17, 'text-anchor': 'middle', fill: C.L, 'font-weight': 700 });
};

/** Welle mit n Messstellen (nummeriert) und Tabelle der Zweipunktmasse, 5 Werte pro Zeile. */
export function messreihe(werte: string[], sp?: string[], einheit = 'mm'): S {
  const n = werte.length, bloecke = Math.ceil(n / 5);
  const top = sp ? 40 : 0;
  const ty = top + 150, bh = 2 * 36 + 12;
  const s = blatt(ty + bloecke * bh + 6, 'Prüfprotokoll mit Messstellen');
  if (sp) spez(s, 320, 34, sp, { fs: 21 });
  const y0 = top + 24, y1 = top + 84, xa = 110, xb = 530;
  rect(s, xa, y0, xb - xa, y1 - y0);
  mittellinie(s, xa - 14, (y0 + y1) / 2, xb + 14, (y0 + y1) / 2);
  const dx = (xb - xa) / n;
  werte.forEach((_, i) => {
    const x = xa + dx * (i + 0.5);
    line(s, x, y0 - 4, x, y1 + 4, { stroke: C.L, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
    nummer(s, x, y1 + 24, String(i + 1));
  });
  const w0 = 120, w = 98, x0 = (640 - w0 - 5 * w) / 2;
  for (let b = 0; b < bloecke; b++) {
    const y = ty + b * bh, teil = werte.slice(b * 5, b * 5 + 5);
    const zeile = (yy: number, kopf: string, zellen: string[], fett: boolean) => {
      s.append(el('rect', { x: x0, y: yy, width: w0, height: 36, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x0 + 10, yy + 25, kopf, { 'font-size': FS, 'font-weight': 600 });
      zellen.forEach((z, i) => {
        s.append(el('rect', { x: x0 + w0 + i * w, y: yy, width: w, height: 36, fill: fett ? '#eef2f7' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
        txt(s, x0 + w0 + i * w + w / 2, yy + 25, z, { 'font-size': FS, 'text-anchor': 'middle', fill: fett ? C.INK : C.L, 'font-weight': fett ? 600 : 400 });
      });
    };
    zeile(y, 'Stelle', teil.map((_, i) => String(b * 5 + i + 1)), true);
    zeile(y + 36, einheit, teil, false);
  }
  return s;
}

/** Zahlengerade: SX bekannt, Spanne SR als Klammer nach links, SN gesucht. */
export function spanne(sx: string, sr: string): S {
  const s = blatt(200, 'Spanne auf der Zahlengeraden');
  line(s, 40, 120, 600, 120, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, 600, 150, 'mm', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  const xn = 180, xx = 470;
  s.append(el('circle', { cx: xx, cy: 120, r: 8, fill: C.L }));
  txt(s, xx, 160, `SX = ${sx}`, { 'font-size': FS + 1, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  s.append(el('circle', { cx: xn, cy: 120, r: 8, fill: '#fff', stroke: C.V, 'stroke-width': 2.4 }));
  txt(s, xn, 160, 'SN = ?', { 'font-size': FS + 1, 'text-anchor': 'middle', fill: C.V, 'font-weight': 700 });
  line(s, xn, 60, xn, 104, { stroke: C.GRAU }); line(s, xx, 60, xx, 104, { stroke: C.GRAU });
  line(s, xn, 70, xx, 70, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D'), stroke: C.L });
  txt(s, (xn + xx) / 2, 60, `SR = ${sr}`, { 'font-size': FS + 1, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  return s;
}

/** Fünf Messwerte als Karten in der gegebenen Reihenfolge. Die mittlere Karte ist die Wahl des Kollegen. */
export function sortieren(werte: string[]): S {
  const s = blatt(200, 'Messwerte in der Reihenfolge der Messung');
  const w = 96, g = 18, x0 = (640 - werte.length * w - (werte.length - 1) * g) / 2, mitte = Math.floor(werte.length / 2);
  werte.forEach((v, i) => {
    const x = x0 + i * (w + g);
    s.append(el('rect', { x, y: 60, width: w, height: 60, rx: 8, fill: i === mitte ? '#fff8e1' : '#eef2f7', stroke: i === mitte ? C.V : C.STAHLRAND, 'stroke-width': i === mitte ? 2.4 : 1.4 }));
    txt(s, x + w / 2, 98, v, { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 600 });
    txt(s, x + w / 2, 44, `${i + 1}.`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  });
  const xm = x0 + mitte * (w + g) + w / 2;
  line(s, xm, 176, xm, 128, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
  txt(s, xm + 14, 172, 'Kollege: «Median»', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  return s;
}

/** Teil zum berechneten Durchmesser: 0 O-Ring, 1 durchströmtes Rohr, 2 befüllter Behälter. */
export function berechnet(art: 0 | 1 | 2): S {
  const titel = ['O-Ring, nicht formstabil', 'Rohr mit Durchfluss', 'Behälter, befüllt'][art];
  const s = blatt(260, titel);
  txt(s, 20, 30, titel, { 'font-size': FS, fill: C.GRAU });
  if (art === 0) {
    // O-Ring leicht verformt (Ellipse), daneben Querschnitt
    s.append(el('ellipse', { cx: 230, cy: 145, rx: 120, ry: 92, fill: 'none', stroke: C.INK, 'stroke-width': 18 }));
    s.append(el('ellipse', { cx: 230, cy: 145, rx: 120, ry: 92, fill: 'none', stroke: C.M, 'stroke-width': 15 }));
    s.append(el('circle', { cx: 480, cy: 145, r: 30, fill: C.M, stroke: C.INK, 'stroke-width': LB.breit }));
    txt(s, 480, 210, 'Schnurquerschnitt', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  } else if (art === 1) {
    schraffur(s, 80, 80, 480, 28);
    schraffur(s, 80, 192, 480, 28);
    mittellinie(s, 66, 150, 574, 150);
    for (const y of [124, 150, 176]) line(s, 130, y, 260 + (y === 150 ? 60 : 30), y, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 420, 140, 'Volumenstrom', { 'font-size': FS, fill: C.V, 'text-anchor': 'middle' });
    txt(s, 420, 164, 'gleich bleibend', { 'font-size': FS, fill: C.V, 'text-anchor': 'middle' });
  } else {
    // Behälter im Schnitt mit Füllung
    const xa = 220, xb = 420, ya = 50, yb = 230, d = 14;
    s.append(el('rect', { x: xa + d, y: 100, width: xb - xa - 2 * d, height: yb - d - 100, fill: '#cfe3f7' }));
    line(s, xa + d, 100, xb - d, 100, { stroke: C.L, 'stroke-width': 2 });
    schraffur(s, xa, ya, d, yb - ya);
    schraffur(s, xb - d, ya, d, yb - ya);
    schraffur(s, xa + d, yb - d, xb - xa - 2 * d, d);
    mittellinie(s, 320, ya - 14, 320, yb + 14);
    txt(s, 470, 150, 'Füllung', { 'font-size': FS, fill: C.L });
    txt(s, 470, 176, 'festes Volumen', { 'font-size': FS, fill: C.L });
  }
  return s;
}

/** 0: Welle in Bohrung (Passung, Schnitt). 1: Querschnitt mit Messpunkten und einem Ausreisser (Prozess). */
export function passungProzess(art: 0 | 1): S {
  const s = blatt(260, art === 0 ? 'Welle in Bohrung' : 'Messpunkte am Umfang');
  if (art === 0) {
    schraffur(s, 120, 50, 400, 50);
    schraffur(s, 120, 180, 400, 50);
    rect(s, 60, 104, 520, 72);
    mittellinie(s, 46, 140, 594, 140);
    txt(s, 320, 30, 'Bohrung', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
    txt(s, 590, 96, 'Welle', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  } else {
    const cx = 250, cy = 135, r = 90, pts: number[][] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12, rr = r + (i === 5 ? 22 : 4 * Math.sin(3 * a) + 2 * Math.cos(5 * a));
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    poly(s, pts, '#eef2f7', 1.4);
    pts.forEach(([x, y], i) => s.append(el('circle', { cx: x, cy: y, r: i === 5 ? 7 : 4.5, fill: i === 5 ? C.V : C.L })));
    mittellinie(s, cx - r - 20, cy, cx + r + 20, cy);
    mittellinie(s, cx, cy - r - 20, cx, cy + r + 20);
    line(s, 440, 210, pts[5][0] + 10, pts[5][1] + 4, { stroke: C.V, 'stroke-width': 1.6, 'marker-end': ref(s, 'V') });
    txt(s, 450, 216, 'Ausreisser', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
    txt(s, 440, 60, 'Serie: 500 Teile', { 'font-size': FS, fill: C.GRAU });
  }
  return s;
}

/** Welle mit Querbohrung: zwei Achsen. Spezifikation an der Bohrung. */
export function zweiAchsen(sp: string[]): S {
  const s = blatt(270, 'Welle mit Querbohrung');
  const xa = 90, xb = 500, ya = 100, yb = 200, cx = 300, rb = 22;
  rect(s, xa, ya, xb - xa, yb - ya);
  for (const x of [cx - rb, cx + rb]) line(s, x, ya, x, yb, { 'stroke-dasharray': '8 4', 'stroke-width': 1.4 });
  mittellinie(s, xa - 16, 150, xb + 16, 150);
  mittellinie(s, cx, ya - 16, cx, yb + 16);
  line(s, cx - rb, 70, cx + rb, 70, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, cx - rb, ya, cx - rb, 64); line(s, cx + rb, ya, cx + rb, 64);
  spez(s, cx, 52, sp, { fs: 20 });
  txt(s, xb + 20, 140, 'Achse 1', { 'font-size': FS, fill: C.GRAU });
  txt(s, cx + 10, yb + 40, 'Achse 2', { 'font-size': FS, fill: C.GRAU });
  return s;
}

/** Platte mit n Bohrungen: n ≤ 4 in einer Reihe, sonst Flansch mit Lochkreis. Spezifikation an der Hinweislinie. */
export function lochbild(n: number, sp: string[]): S {
  const s = blatt(300, n <= 4 ? 'Platte mit Bohrungsreihe' : 'Flansch mit Lochkreis');
  if (n <= 4) {
    rect(s, 90, 110, 460, 120);
    const r = 24, xs = Array.from({ length: n }, (_, i) => 90 + (460 * (i + 1)) / (n + 1));
    xs.forEach((x) => {
      s.append(el('circle', { cx: x, cy: 170, r, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
      mittellinie(s, x - r - 10, 170, x + r + 10, 170); mittellinie(s, x, 170 - r - 10, x, 170 + r + 10);
    });
    const hx = xs[0] + r * Math.SQRT1_2, hy = 170 - r * Math.SQRT1_2;
    s.append(el('polyline', { points: `${hx},${hy} ${hx + 50},70 ${hx + 70},70`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D') }));
    spez(s, 320, 62, sp, { fs: 20 });
  } else {
    const cx = 220, cy = 160, R = 125, rk = 88, r = 17;
    s.append(el('circle', { cx, cy, r: R, fill: '#eef2f7', stroke: C.INK, 'stroke-width': LB.breit }));
    s.append(el('circle', { cx, cy, r: 40, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    s.append(el('circle', { cx, cy, r: rk, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'stroke-dasharray': '24 3 2 3' }));
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n, x = cx + rk * Math.cos(a), y = cy + rk * Math.sin(a);
      s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    }
    const a = -Math.PI / 4, bx = cx + rk * Math.cos(a), by = cy + rk * Math.sin(a);
    const hx = bx + r * Math.SQRT1_2, hy = by - r * Math.SQRT1_2;
    s.append(el('polyline', { points: `${hx},${hy} ${hx + 70},50 ${hx + 220},50`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D') }));
    spez(s, hx + 150, 42, sp, { fs: 20 });
  }
  return s;
}

/** Kegel (Achse waagrecht): Zweipunktmass in zwei möglichen Richtungen, 1 quer zur Achse, 2 quer zur Mantellinie. */
export function richtung(): S {
  const s = blatt(280, 'Kegel: Messrichtung');
  const xa = 140, xb = 500, cy = 140, Ra = 100, Rb = 50;
  poly(s, [[xa, cy - Ra], [xb, cy - Rb], [xb, cy + Rb], [xa, cy + Ra]]);
  mittellinie(s, xa - 16, cy, xb + 16, cy);
  const x1 = 260, r1 = Ra - ((Ra - Rb) * (x1 - xa)) / (xb - xa);
  line(s, x1, cy - r1, x1, cy + r1, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') });
  txt(s, x1 - 22, cy + 30, '1', { 'font-size': 22, fill: C.L, 'font-weight': 700 });
  // 2: senkrecht zur oberen Mantellinie
  const k = (Ra - Rb) / (xb - xa), nx = k / Math.hypot(1, k), ny = 1 / Math.hypot(1, k);
  const x2 = 390, y2 = cy - (Ra - k * (x2 - xa));
  let t = 0;
  while (y2 + t * ny < cy + (Ra - k * (x2 - nx * t - xa))) t += 0.5;
  line(s, x2, y2, x2 - nx * t, y2 + ny * t, { stroke: C.V, 'stroke-width': 1.6, 'marker-start': ref(s, 'V'), 'marker-end': ref(s, 'V') });
  txt(s, x2 + 26, cy + 30, '2', { 'font-size': 22, fill: C.V, 'font-weight': 700 });
  txt(s, 320, 268, 'Welche Richtung gilt für das Zweipunktmass?', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}
