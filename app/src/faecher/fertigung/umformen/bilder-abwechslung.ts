// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Umformen und Schneiden (um75, um77, um78). Eigene Motive.
// Längen blau, Schnittlinie orange, Biegelinie violett.
import { C, blatt, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

/** Hutprofil von vorne: Lasche a, Höhe h, Breite w (Aussenmasse), Blechdicke s, Innenradius r (um75). */
export function hut(o: { a: number; h: number; w: number; s: number; r: number }) {
  const s = blatt(380, 'Hutprofil von vorne');
  const ges = o.w + 2 * (o.a - o.s), k = Math.min(400 / ges, 180 / o.h), t = o.s / 2, m = o.r + t;
  const X = (x: number) => 320 + x * k, Y = (y: number) => 270 - y * k, xa = o.w / 2 - t, xe = o.w / 2 - o.s + o.a, yo = o.h - t, R = m * k;
  // Mittellinie des Blechs: links unten nach rechts unten
  const d = `M${X(-xe)},${Y(t)} H${X(-xa - m)} A${R},${R} 0 0 0 ${X(-xa)},${Y(t + m)} V${Y(yo - m)} A${R},${R} 0 0 1 ${X(-xa + m)},${Y(yo)} H${X(xa - m)} A${R},${R} 0 0 1 ${X(xa)},${Y(yo - m)} V${Y(t + m)} A${R},${R} 0 0 0 ${X(xa + m)},${Y(t)} H${X(xe)}`;
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': o.s * k + 4 }));
  s.append(el('path', { d, fill: 'none', stroke: '#c9d3de', 'stroke-width': o.s * k }));
  for (const v of [-1, 1]) line(s, X(v * xe), Y(0) + 2, X(v * xe), Y(o.s) - 2, { 'stroke-width': 2 });
  // Biegestellen nummerieren
  ([[-xa - m, t + m, 1], [-xa + m, yo - m, 2], [xa - m, yo - m, 3], [xa + m, t + m, 4]] as const).forEach(([x, y, n], i) => {
    const px = X(x) + (i === 0 ? -12 : i === 3 ? 12 : i === 1 ? 12 : -12), py = Y(y) + (i === 0 || i === 3 ? -14 : 20);
    s.append(el('circle', { cx: px, cy: py, r: 14, fill: '#fff', stroke: C.R, 'stroke-width': 1.6 }));
    txt(s, px, py + 7, String(n), { 'text-anchor': 'middle', fill: C.R, 'font-weight': 700 });
  });
  massH(s, X(-o.w / 2), X(o.w / 2), Y(o.h) - 36, `${o.w}`, Y(o.h));
  massH(s, X(-xe), X(-o.w / 2 + o.s), Y(0) + 46, `${o.a}`, Y(0));
  massH(s, X(o.w / 2 - o.s), X(xe), Y(0) + 46, `${o.a}`, Y(0));
  massV(s, Y(o.h), Y(0), X(xe) + 44, `${o.h}`, X(o.w / 2));
  txt(s, 320, 362, `4 Biegestellen, s = ${o.s}, r = ${o.r}`.replace(/\./g, ','), { 'text-anchor': 'middle' });
  return gross(s, 19);
}

/** Blechtafel mit den zwei Lagen der Zuschnitte (um77). */
export function tafel(o: { L: number; B: number; a: number; b: number }) {
  // Höhe aus der wirklichen Tafel, damit auch breite Tafeln Platz haben
  const k = 400 / o.L, w = 400, h = o.B * k, x = 120, yB = 44 + h + 76;
  const s = blatt(yB + h + 100, 'Blechtafel mit zwei Lagen der Zuschnitte');
  ([['A', o.a, o.b, 44], ['B', o.b, o.a, yB]] as const).forEach(([n, p, q, y]) => {
    const nx = Math.floor(o.L / p + 1e-9), ny = Math.floor(o.B / q + 1e-9);
    s.append(el('rect', { x, y, width: w, height: h, fill: '#f4d9b0', stroke: C.INK, 'stroke-width': 2 }));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s.append(el('rect', { x: x + i * p * k, y: y + j * q * k, width: p * k, height: q * k, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1 }));
    txt(s, x - 20, y + h / 2 + 8, n, { 'text-anchor': 'end', 'font-weight': 700, 'font-size': 26 });
    // Biegelinie (parallel zur kurzen Seite) auf dem ersten Teil
    if (n === 'A') line(s, x + (p * k) / 2, y, x + (p * k) / 2, y + q * k, { stroke: C.R, 'stroke-width': 3 });
    else line(s, x, y + (q * k) / 2, x + p * k, y + (q * k) / 2, { stroke: C.R, 'stroke-width': 3 });
    txt(s, x + w / 2, y + h + 26, `${nx} × ${ny} = ${nx * ny} Teile`, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  });
  line(s, 230, yB - 28, 410, yB - 28, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  txt(s, 222, yB - 21, 'Walzrichtung', { fill: C.V, 'text-anchor': 'end' });
  txt(s, 320, yB + h + 74, 'Violett: Biegelinie am ersten Teil', { fill: C.R, 'text-anchor': 'middle' });
  return gross(s, 19);
}

/** Langloch mit Schnittlinie: zwei Geraden und zwei Halbkreise (um78). */
export function langloch(o: { l: number; b: number }) {
  const s = blatt(330, 'Langloch mit Schnittlinie');
  const k = Math.min(380 / o.l, 130 / o.b), w = o.l * k, r = (o.b * k) / 2, x = 300 - w / 2, y = 160;
  s.append(el('rect', { x: 40, y: 60, width: 520, height: 200, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1 }));
  s.append(el('rect', { x, y: y - r, width: w, height: 2 * r, rx: r, fill: '#fff', stroke: C.V, 'stroke-width': 4 }));
  mittellinie(s, x - 18, y, x + w + 18, y);
  for (const mx of [x + r, x + w - r]) mittellinie(s, mx, y - r - 14, mx, y + r + 14);
  massH(s, x, x + w, 290, `${o.l}`, y + 4);
  massH(s, x + r, x + w - r, 36, `${o.l} − ${o.b} = ${o.l - o.b}`, y - r - 14);
  massV(s, y - r, y + r, 598, `${o.b}`, x + w - r);
  return gross(s, 19);
}
