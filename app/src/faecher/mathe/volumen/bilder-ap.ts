// Bilder zu vo31, vo32, vo35 (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene Motive.
// Referenz Bildkatalog: K0442 (Aufhängung), K0443 (Kugel ausgelenkt), K0401 (Volumen durch Eintauchen).
import { C, LB, blatt, boden, bolzen, el, kraft, kraftWinkel, line, massH, massV, mittellinie, seil, txt } from '../../../core/draw/svg';

/** Holzbalken am Seilgehänge, massstäblich. Masse in mm. */
export function balkenGehaenge(p: { L: number; a: number; s: number; q: number }, o: { F?: string } = {}) {
  const s = blatt(400, 'Holzbalken an zwei Seilen');
  const c = p.L / 2 - p.a, h = Math.sqrt(p.s ** 2 - c ** 2), k = Math.min(500 / p.L, 190 / h), xm = 320, x0 = xm - (p.L * k) / 2, x1 = xm + (p.L * k) / 2;
  const yH = 60, yB = yH + h * k, d = Math.max(p.q * k, 34), xl = xm - c * k, xr = xm + c * k;
  s.append(el('path', { d: `M${xm},16 L${xm},${yH - 28} a12,12 0 1 1 -12,12`, fill: 'none', stroke: '#444', 'stroke-width': 5, 'stroke-linecap': 'round' }));
  seil(s, xm, yH - 4, xl, yB); seil(s, xm, yH - 4, xr, yB);
  s.append(el('rect', { x: x0, y: yB, width: p.L * k, height: d, fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
  [0.35, 0.7].forEach((t) => line(s, x0 + 8, yB + d * t, x1 - 8, yB + d * t - 3, { stroke: '#c9a24a' }));
  [xl, xr].forEach((x) => { s.append(el('rect', { x: x - 4, y: yB - 2, width: 8, height: d + 4, fill: '#777', stroke: '#444' })); });
  if (o.F) {
    const w = (Math.atan2(h, c) * 180) / Math.PI;
    kraftWinkel(s, xl, yB, w, 100, o.F, { dx: -14, dy: -6, t: { 'font-size': 19, 'text-anchor': 'end' } });
    kraftWinkel(s, xr, yB, 180 - w, 100, 'F', { dx: 14, dy: -6, t: { 'font-size': 19 } });
    kraft(s, xm, yB + d / 2, xm, yB + d + 75, 'F_G', xm + 12, yB + d + 66, { 'font-size': 19 });
  } else {
    // Seillänge steht am Seil
    txt(s, (xm + xr) / 2 + 16, (yH + yB) / 2 - 8, `${p.s}`, { 'font-size': 19, fill: C.L });
    txt(s, (xm + xl) / 2 - 16, (yH + yB) / 2 - 8, `${p.s}`, { 'font-size': 19, fill: C.L, 'text-anchor': 'end' });
    // Schmales Mass: Masszahl nach innen neben die Masslinie, sonst steht sie auf den Masshilfslinien
    const eng = p.a * k < 44, zahl = eng ? '' : `${p.a}`;
    massH(s, x0, xl, yB + d + 34, zahl, yB + d + 4);
    massH(s, xr, x1, yB + d + 34, zahl, yB + d + 4);
    if (eng) { txt(s, xl + 8, yB + d + 39, `${p.a}`, { fill: C.L, 'font-size': 19 }); txt(s, xr - 8, yB + d + 39, `${p.a}`, { fill: C.L, 'font-size': 19, 'text-anchor': 'end' }); }
    massH(s, x0, x1, yB + d + 66, `${p.L}`, yB + d + 4);
  }
  return s;
}

/** Stahlkugel am Seil, um a zur Seite gezogen. l und a in m. */
export function kugelSeil(p: { l: number; a: number }, o: { F: string; FS: string; FG: string }) {
  const s = blatt(430, 'Stahlkugel am Seil, zur Seite gezogen');
  const w = Math.asin(p.a / p.l), L = 250, x0 = 190, y0 = 50, x = x0 + L * Math.sin(w), y = y0 + L * Math.cos(w);
  boden(s, x0 - 60, y0 - 26, 120, 18);
  mittellinie(s, x0, y0, x0, y + 84);
  seil(s, x0, y0 - 8, x, y);
  bolzen(s, x0, y0 - 4);
  s.append(el('circle', { cx: x, cy: y, r: 30, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  kraft(s, x, y, x + 110, y, o.F, x + 60, y - 14, { 'font-size': 19 });
  kraftWinkel(s, x, y, 90 + (w * 180) / Math.PI, 125, o.FS, { dx: 16, dy: 0, t: { 'font-size': 19 } });
  kraft(s, x, y, x, y + 82, o.FG, x + 12, y + 76, { 'font-size': 19 });
  // Kleiner Winkel: Zwischen Mittellinie und Seil ist kein Platz, α steht links mit Bogen und Hinweislinie
  const wm = w / 2, r = 120, P = (a: number, q = r) => `${(x0 + q * Math.sin(a)).toFixed(1)},${(y0 + q * Math.cos(a)).toFixed(1)}`;
  s.append(el('path', { d: `M${P(0)} A${r},${r} 0 0 0 ${P(w)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  if (r * w > 46) txt(s, x0 + 100 * Math.sin(wm), y0 + 100 * Math.cos(wm) + 4, 'α', { 'font-size': 20, 'text-anchor': 'middle' });
  else { line(s, x0 + r * Math.sin(wm), y0 + r * Math.cos(wm), x0 - 26, y0 + r - 18); txt(s, x0 - 30, y0 + r - 14, 'α', { 'font-size': 20, 'text-anchor': 'end' }); }
  massH(s, x0, x, y + 112, 'a', y + 90, y + 90);
  return s;
}

/** Standzylinder vor und nach dem Eintauchen. h1, h2 in mm. */
export function eintauchen(p: { d: number; h1: number; h2: number }) {
  const s = blatt(390, 'Standzylinder vor und nach dem Eintauchen');
  const yb = 310, k = 230 / Math.max(p.h2 + 20, 100), b = Math.min(110, Math.max(70, p.d * k)) / 2;
  [170, 460].forEach((x, i) => {
    const h = (i ? p.h2 : p.h1) * k;
    s.append(el('rect', { x: x - b, y: yb - h, width: 2 * b, height: h, fill: '#cfe6f7' }));
    line(s, x - b, yb - h, x + b, yb - h, { stroke: C.L, 'stroke-width': 1.5 });
    if (i) {
      const r = b * 0.72, H = Math.min((p.h2 - p.h1) * k * 1.0, h - 14);
      s.append(el('path', { d: `M${x - r},${yb - 3} L${x - r * 0.9},${yb - H * 0.7} L${x - r * 0.3},${yb - H} L${x + r * 0.6},${yb - H * 0.9} L${x + r},${yb - H * 0.4} L${x + r * 0.8},${yb - 3}z`, fill: '#8c9198', stroke: C.INK, 'stroke-width': LB.breit }));
    }
    s.append(el('path', { d: `M${x - b},50 L${x - b},${yb} L${x + b},${yb} L${x + b},50`, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
    line(s, x - b - 14, yb, x + b + 14, yb, { 'stroke-width': 5 });
    massV(s, yb - h, yb, x - b - 34, `${i ? p.h2 : p.h1}`, x - b - 2);
    massH(s, x - b, x + b, yb + 36, `⌀${p.d}`, yb + 6);
    txt(s, x, 32, i ? 'nachher' : 'vorher', { 'font-size': 19, 'text-anchor': 'middle', 'font-weight': 600 });
  });
  return s;
}
