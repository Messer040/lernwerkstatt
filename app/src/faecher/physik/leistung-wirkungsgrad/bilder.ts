// Bauteilbilder für das Kapitel Leistung, Wirkungsgrad.
// Hubbild und Auto kommen aus dem Kapitel Arbeit, Energie.
import { C, blatt, boden, bolzen, el, geschw, kiste, kraft, line, massV, moment, ref, scheibe, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
export { heben, auto } from '../arbeit-energie/bilder';
export { ebene } from '../reibung/bilder';

/** Leistungsfluss: Zufuhr, ein bis drei Bausteine, Abgabe, Verlust nach unten. */
export function fluss(blocks: [string, string][], P: string[], o: { loss?: string[] } = {}) {
  const s = blatt(250, 'Leistungsfluss'), n = blocks.length;
  const bw = n > 2 ? 108 : 120, gap = n > 2 ? 62 : 95, x0 = (640 - (n * bw + (n + 1) * gap)) / 2;
  for (let i = 0; i <= n; i++) {
    const xa = x0 + i * (bw + gap), xb = xa + gap;
    line(s, xa + 6, 110, xb - 6, 110, { stroke: C.V, 'stroke-width': i === 0 ? 5 : i === n ? 3 : 4, 'marker-end': ref(s, 'V') });
    // Bei drei Blöcken erste und letzte Angabe bündig mit dem Bildrand: lange Werte machen das Bild sonst breiter und die Schrift kleiner
    const rand = n > 2 && (i === 0 || i === n);
    if (P[i]) txt(s, !rand ? (xa + xb) / 2 : i ? xb - 6 : xa + 6, 64, P[i], { fill: C.V, 'font-weight': 600, 'text-anchor': !rand ? 'middle' : i ? 'end' : 'start', 'font-size': n > 2 ? 17 : 15 });
  }
  blocks.forEach(([nm, eta], i) => {
    const x = x0 + gap + i * (bw + gap);
    s.append(el('rect', { x, y: 75, width: bw, height: 70, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
    txt(s, x + bw / 2, 105, nm, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 17 });
    txt(s, x + bw / 2, 128, eta, { 'text-anchor': 'middle', 'font-size': n > 2 ? 17 : 15 });
    line(s, x + bw / 2, 147, x + bw / 2, 195, { stroke: '#999', 'stroke-width': 4, 'marker-end': ref(s, 'D') });
    txt(s, x + bw / 2, 218, o.loss?.[i] ?? (n > 2 ? 'Wärme' : 'Verlust (Wärme)'), { 'text-anchor': 'middle', 'font-size': n > 2 ? 17 : 16, fill: C.GRAU });
  });
  return s;
}

/** Förderband mit Last, Zugkraft und Bandgeschwindigkeit. */
export function band(o: { F?: string; v?: string }) {
  const s = blatt(260, 'Förderband');
  s.append(el('rect', { x: 190, y: 168, width: 260, height: 44, fill: '#bbb', stroke: '#444', 'stroke-width': 2 }));
  [190, 450].forEach((x) => {
    s.append(el('circle', { cx: x, cy: 190, r: 22, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
    bolzen(s, x, 190);
    line(s, x, 212, x, 238, { 'stroke-width': 3, stroke: '#777' });
  });
  boden(s, 150, 238, 340, 12);
  kiste(s, 290, 126, 60, 42);
  if (o.v) geschw(s, 360, 112, 440, 112, o.v, 362, 100);
  if (o.F) kraft(s, 200, 150, 280, 150, o.F, 196, 138);
  return s;
}

/** Person steigt eine Treppe: Masse, Höhe, Zeit. */
export function treppe(o: { m: string; h: string; t: string }) {
  const s = blatt(260, 'Treppe steigen'), y0 = 225, st = 5, dx = 56, dy = 20;
  let d = `M110,${y0}`;
  for (let i = 0; i < st; i++) d += ` L${110 + i * dx},${y0 - (i + 1) * dy} L${110 + (i + 1) * dx},${y0 - (i + 1) * dy}`;
  d += ` L${110 + st * dx},${y0} Z`;
  s.append(el('path', { d, fill: '#e6e7ea', stroke: '#555' }));
  const px = 110 + 3 * dx + 28, py = y0 - 4 * dy;
  s.append(el('circle', { cx: px, cy: py - 52, r: 9, fill: '#444' }));
  line(s, px, py - 43, px, py - 16, { stroke: '#444', 'stroke-width': 5 });
  line(s, px, py - 16, px - 8, py, { stroke: '#444', 'stroke-width': 4 });
  line(s, px, py - 16, px + 10, py - 2, { stroke: '#444', 'stroke-width': 4 });
  massV(s, y0 - st * dy, y0, 70, o.h, 106);
  txt(s, 420, 70, o.m, { 'font-size': 14 });
  txt(s, 420, 92, o.t, { 'font-size': 14 });
  txt(s, 420, 114, 'P = ?', { 'font-size': 14, fill: C.V, 'font-weight': 600 });
  return s;
}

/** Riemenscheibe am Motor (Vorderansicht): Umfangskraft F am Riemen, Drehmoment M, Angaben rechts (n, ω, P). */
export function antrieb(o: { d?: string; F?: string; M?: string; zeilen?: string[]; titel?: string }) {
  const s = blatt(290, o.titel ?? 'Riemenscheibe am Motor');
  const cx = 290, cy = 150, r = 88;
  // Riemen läuft nach links weg
  line(s, cx, cy - r, 40, cy - r + 18, { stroke: '#444', 'stroke-width': 5 });
  line(s, cx, cy + r, 40, cy + r - 18, { stroke: '#444', 'stroke-width': 5 });
  scheibe(s, cx, cy, r, { speichen: true });
  if (o.F) kraft(s, cx - 30, cy - r - 14, cx - 160, cy - r - 4, o.F, 60, cy - r - 22);
  if (o.M) {
    moment(s, cx, cy, 36, true);
    // Beschriftung rechts über den Angaben, nicht auf den Speichen
    txt(s, cx + r + 68, cy - 60, o.M, { fill: C.M, 'font-weight': 600, 'font-size': 15 });
  }
  if (o.d) massV(s, cy - r, cy + r, cx + r + 40, o.d, cx);
  (o.zeilen ?? []).forEach((z, i) => txt(s, cx + r + 68, cy - 30 + i * 30, z, { fill: C.V, 'font-weight': 600, 'font-size': 15 }));
  return s;
}

/** Gabelstapler hebt eine Last (Tabellenbuch S. 37, Leistung bei geradliniger Bewegung): Hubkraft F und Hubgeschwindigkeit v nach oben. */
export function stapler(o: { F: string; v: string; zeilen?: string[] }) {
  const s = blatt(290, 'Gabelstapler hebt eine Last');
  const yG = 250, xM = 285;
  boden(s, 90, yG, 480, 14);
  // Fahrzeug, Fahrerschutzdach, Räder
  s.append(el('rect', { x: xM + 14, y: 170, width: 210, height: 58, rx: 8, fill: '#f2c14e', stroke: '#8a6a1a', 'stroke-width': 1.4 }));
  s.append(el('rect', { x: xM + 60, y: 108, width: 110, height: 64, rx: 6, fill: 'none', stroke: '#555', 'stroke-width': 3 }));
  [xM + 50, xM + 190].forEach((x) => {
    s.append(el('circle', { cx: x, cy: yG - 22, r: 22, fill: '#444' }));
    s.append(el('circle', { cx: x, cy: yG - 22, r: 8, fill: '#ccc' }));
  });
  // Hubgerüst, Gabel, Last
  s.append(el('rect', { x: xM - 4, y: 40, width: 12, height: 190, fill: '#777', stroke: '#444' }));
  s.append(el('rect', { x: xM - 110, y: 150, width: 106, height: 7, fill: '#555' }));
  kiste(s, xM - 104, 90, 92, 60);
  // Hubkraft und Hubgeschwindigkeit nach oben
  kraft(s, xM - 58, 86, xM - 58, 30, o.F, xM - 72, 46, { 'text-anchor': 'end', 'font-size': 18 });
  geschw(s, xM - 130, 150, xM - 130, 96, o.v, xM - 140, 116, { 'text-anchor': 'end', 'font-size': 18 });
  (o.zeilen ?? []).forEach((t, i) => txt(s, 540, 60 + i * 24, t, { 'font-size': 18, 'text-anchor': 'end', fill: i === 0 ? C.V : C.INK, 'font-weight': i === 0 ? 600 : 400 }));
  return s;
}

/** Aufzug mit Treibscheibe (Rechenbuch S. 89, Bild 4): Fahrkorb links, Gegengewicht rechts, Hubgeschwindigkeit v. */
export function aufzug(o: { korb: string; gegen: string; v: string; d?: string; M?: string }) {
  const s = blatt(320, 'Aufzug mit Gegengewicht'), cx = 320, cy = 64, r = 46;
  s.append(el('rect', { x: cx - 120, y: 10, width: 240, height: 12, fill: C.GESTELL, stroke: '#555' }));
  line(s, cx - r, cy, cx - r, 170, { stroke: '#444', 'stroke-width': 3 });
  line(s, cx + r, cy, cx + r, 200, { stroke: '#444', 'stroke-width': 3 });
  scheibe(s, cx, cy, r, { speichen: true });
  if (o.M) {
    moment(s, cx, cy, 30, true);
    txt(s, cx + r + 18, cy - 20, o.M, { fill: C.M, 'font-weight': 600, 'font-size': 16 });
  }
  if (o.d) txt(s, cx + r + 18, cy + 8, o.d, { fill: C.L, 'font-size': 16 });
  // Fahrkorb
  s.append(el('rect', { x: cx - r - 60, y: 170, width: 120, height: 100, rx: 4, fill: '#e6e7ea', stroke: '#555', 'stroke-width': 1.6 }));
  txt(s, cx - r, 225, 'Fahrkorb', { 'text-anchor': 'middle', 'font-size': 15 });
  kraft(s, cx - r - 30, 272, cx - r - 30, 312, undefined);
  txt(s, cx - r - 112, 300, o.korb, { fill: C.F, 'font-weight': 600, 'font-size': 16, 'text-anchor': 'end' });
  geschw(s, cx - r - 82, 250, cx - r - 82, 186, o.v, cx - r - 92, 214, { 'text-anchor': 'end', 'font-size': 16 });
  // Gegengewicht
  s.append(el('rect', { x: cx + r - 22, y: 200, width: 44, height: 70, fill: C.GESTELL, stroke: '#555' }));
  kraft(s, cx + r, 272, cx + r, 312, undefined);
  txt(s, cx + r + 30, 300, o.gegen, { fill: C.F, 'font-weight': 600, 'font-size': 16 });
  txt(s, cx + r + 30, 240, 'Gegengewicht', { 'font-size': 15 });
  return s;
}

/** Windturbine von vorn (Rechenbuch S. 90, Bild 4): Rotor mit Durchmesser d, Drehzahl n, Getriebe in der Gondel. */
export function windrad(o: { d: string; zeilen?: string[] }) {
  const s = blatt(320, 'Windturbine'), cx = 250, cy = 140, R = 115;
  s.append(el('polygon', { points: `${cx - 7},${cy} ${cx + 7},${cy} ${cx + 12},310 ${cx - 12},310`, fill: '#e6e7ea', stroke: '#555' }));
  s.append(el('circle', { cx, cy, r: R, fill: 'none', stroke: '#999', 'stroke-dasharray': '6 5' }));
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    s.append(el('polygon', { points: `${cx + nx * 9},${cy + ny * 9} ${cx + ux * R},${cy + uy * R} ${cx - nx * 3 + ux * 30},${cy - ny * 3 + uy * 30}`, fill: '#f4f5f7', stroke: '#555', 'stroke-width': 1.4 }));
  }
  s.append(el('circle', { cx, cy, r: 13, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  moment(s, cx, cy, 40, true);
  massV(s, cy - R, cy + R, cx + R + 30, o.d, cx);
  (o.zeilen ?? []).forEach((z, i) => txt(s, 430, 60 + i * 28, z, { 'font-size': 16, fill: i === 0 ? C.V : C.INK, 'font-weight': i === 0 ? 600 : 400 }));
  return s;
}

/** Wasser wird hochgepumpt oder treibt eine Turbine (Rechenbuch S. 89–90): Becken oben, Maschine unten, Förderhöhe h. */
export function wasser(o: { titel: string; masch: string; h: string; hoch: boolean; zeilen?: string[] }) {
  const s = blatt(300, o.titel), xB = 70, yB = 60, xM = 330, yM = 236;
  s.append(el('rect', { x: xB, y: yB, width: 150, height: 34, fill: '#5aa0d8', stroke: '#2b4c7e' }));
  txt(s, xB + 75, yB - 10, 'Becken oben', { 'text-anchor': 'middle', 'font-size': 15 });
  s.append(el('path', { d: `M${xB + 150},${yB + 26} L${xM - 30},${yB + 26} L${xM - 30},${yM - 22}`, fill: 'none', stroke: '#8ab9e3', 'stroke-width': 12 }));
  const pf = o.hoch ? [xM - 30, yM - 40, xM - 30, yB + 60] : [xM - 30, yB + 60, xM - 30, yM - 40];
  line(s, pf[0], pf[1], pf[2], pf[3], { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  s.append(el('rect', { x: xM - 70, y: yM - 22, width: 120, height: 46, rx: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, xM - 10, yM + 6, o.masch, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600 });
  boden(s, 40, yM + 24, 340, 12);
  massV(s, yB + 26, yM, 30, o.h, xB);
  (o.zeilen ?? []).forEach((z, i) => txt(s, 410, 70 + i * 28, z, { 'font-size': 16, fill: i === 0 ? C.V : C.INK, 'font-weight': i === 0 ? 600 : 400 }));
  return s;
}

// ---------- Prüfstand und Kennlinie (Niveau-Check N7, 21.12.2026) ----------
// Referenz: K0498 (Kennlinie η über P_ab, Arbeitsbuch Physik Bild 49/3), K0492 (Motorbremse). Eigene Motive und eigener Stil.

/** Kennlinie η über P_2: glatte Kurve durch die Messpunkte, Gitter alle dx und alle 0,1.
 *  ablesen: x-Werte mit gestrichelter Ablese-Linie und abgelesenem η (für Lösungsbilder). */
export function kennlinie(o: { titel: string; pts: [number, number][]; xmax: number; dx: number; ablesen?: number[]; punkte?: boolean; marken?: { x: number; t: string }[] }) {
  const s = blatt(330, o.titel), x0 = 92, y0 = 268, Wd = 430, H = 230;
  const X = (p: number) => x0 + (p / o.xmax) * Wd, Y = (e: number) => y0 - e * H;
  for (let i = 0; i <= 10; i++) {
    const e = i / 10;
    line(s, x0, Y(e), x0 + Wd, Y(e), { stroke: i % 2 ? '#e4e7eb' : '#c9ced5' });
    txt(s, x0 - 9, Y(e) + 6, fmt(e, 1), { 'text-anchor': 'end', 'font-size': 17 });
  }
  for (let p = 0; p <= o.xmax + 1e-9; p += o.dx) {
    line(s, X(p), y0, X(p), Y(1), { stroke: '#c9ced5' });
    txt(s, X(p), y0 + 24, fmt(p, 1), { 'text-anchor': 'middle', 'font-size': 17 });
  }
  line(s, x0, y0, x0 + Wd + 26, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, Y(1) - 24, { 'marker-end': ref(s, 'D') });
  txt(s, x0 + Wd + 26, y0 + 50, 'P_2 in kW', { 'font-size': 18, 'text-anchor': 'end', fill: C.V, 'font-weight': 600 });
  txt(s, x0 - 40, Y(1) - 8, 'η', { 'font-size': 22, 'font-weight': 600 });
  // Catmull-Rom → Bézier: Kurve geht genau durch die Messpunkte
  const q = o.pts.map(([p, e]) => [X(p), Y(e)] as [number, number]);
  let d = `M${q[0][0]},${q[0][1]}`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], e = q[Math.min(q.length - 1, i + 2)];
    d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 4 }));
  if (o.punkte !== false) q.slice(1).forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 })));
  (o.ablesen ?? []).forEach((p) => {
    const e = o.pts.find((z) => Math.abs(z[0] - p) < 1e-9)?.[1];
    if (e === undefined) return;
    line(s, X(p), y0, X(p), Y(e), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    line(s, X(p), Y(e), x0, Y(e), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    txt(s, x0 + 8, Y(e) - 7, `η = ${fmt(e, 2)}`, { 'font-size': 17, fill: C.L, 'font-weight': 600 });
  });
  (o.marken ?? []).forEach((m) => {
    const e = o.pts.find((z) => Math.abs(z[0] - m.x) < 1e-9)?.[1] ?? 0;
    txt(s, X(m.x), Y(e) - 14, m.t, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: C.R });
  });
  return s;
}

/** Motorprüfstand: Netz → Leistungsmesser → Motor → Messwelle (M, n) → Bremse. */
export function pruefstand(o: { P1?: string; M?: string; n?: string } = {}) {
  const s = blatt(270, 'Motorprüfstand mit Bremse'), yA = 150;
  // Leistungsmesser
  s.append(el('rect', { x: 20, y: 40, width: 120, height: 56, rx: 6, fill: '#f4f5f7', stroke: '#555', 'stroke-width': 1.4 }));
  txt(s, 80, 64, 'Leistungs-', { 'text-anchor': 'middle', 'font-size': 17 });
  txt(s, 80, 86, 'messer', { 'text-anchor': 'middle', 'font-size': 17 });
  line(s, 80, 96, 80, 124, { stroke: '#444', 'stroke-width': 3 });
  line(s, 80, 124, 120, 124, { stroke: '#444', 'stroke-width': 3 });
  if (o.P1) txt(s, 20, 30, o.P1, { fill: C.V, 'font-weight': 600, 'font-size': 18 });
  // Motor
  s.append(el('rect', { x: 120, y: 100, width: 150, height: 100, rx: 10, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  for (let i = 0; i < 6; i++) line(s, 140 + i * 22, 108, 140 + i * 22, 192, { stroke: C.STAHLRAND, 'stroke-width': 1 });
  txt(s, 195, 244, 'Motor', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 });
  boden(s, 110, 212, 470, 12);
  s.append(el('rect', { x: 130, y: 200, width: 130, height: 12, fill: C.GESTELL, stroke: '#555' }));
  // Welle mit Messwelle
  s.append(el('rect', { x: 270, y: yA - 9, width: 200, height: 18, fill: '#cfd3d8', stroke: '#444', 'stroke-width': 1.4 }));
  s.append(el('rect', { x: 330, y: yA - 18, width: 50, height: 36, rx: 4, fill: '#e9edf3', stroke: '#444', 'stroke-width': 1.4 }));
  txt(s, 355, yA + 46, 'Messwelle', { 'text-anchor': 'middle', 'font-size': 17 });
  // Bremse: Scheibe mit Bremszange
  s.append(el('rect', { x: 470, y: 70, width: 26, height: 160, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 456, y: 62, width: 54, height: 30, rx: 4, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.4 }));
  line(s, 483, 230, 483, 212, { stroke: '#555', 'stroke-width': 3 });
  txt(s, 540, 165, 'Bremse', { 'font-size': 17, 'font-weight': 600 });
  // Messwerte
  if (o.M) {
    moment(s, 355, yA, 36, true);
    txt(s, 355, 80, o.M, { fill: C.M, 'font-weight': 600, 'font-size': 18, 'text-anchor': 'middle' });
  }
  if (o.n) txt(s, 540, 130, o.n, { fill: C.V, 'font-weight': 600, 'font-size': 18 });
  return s;
}

// ---------- Erneuerbare Energien und Herleitung (Abgleich Arbeitsbuch, 22.12.2026) ----------
/** Leistung einer Windturbine über der Windgeschwindigkeit (P ~ v³). marke: Ablesepunkt gestrichelt. */
export function windkurve(o: { va: number; Pa: number; marke?: boolean }) {
  const s = blatt(330, 'Leistung einer Windturbine über der Windgeschwindigkeit'), x0 = 100, y0 = 262, Wd = 460, H = 210;
  const xm = o.va + 1, ym = 2 * o.Pa, X = (v: number) => x0 + (v / xm) * Wd, Y = (P: number) => y0 - (P / ym) * H;
  for (let i = 0; i <= 4; i++) { const P = (i * ym) / 4; line(s, x0, Y(P), x0 + Wd, Y(P), { stroke: '#c9ced5' }); txt(s, x0 - 9, Y(P) + 7, fmt(P), { 'text-anchor': 'end', 'font-size': 20 }); }
  for (let v = 0; v <= xm; v++) { line(s, X(v), y0, X(v), Y(ym), { stroke: '#c9ced5' }); txt(s, X(v), y0 + 25, String(v), { 'text-anchor': 'middle', 'font-size': 20 }); }
  line(s, x0, y0, x0 + Wd + 26, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, Y(ym) - 24, { 'marker-end': ref(s, 'D') });
  txt(s, x0 + 12, Y(ym) - 12, 'P_2 in kW', { 'font-size': 20, fill: C.V, 'font-weight': 600 });
  txt(s, x0 + Wd + 26, y0 + 54, 'Windgeschwindigkeit v in m/s', { 'font-size': 20, 'text-anchor': 'end' });
  let d = '';
  for (let i = 0; i <= 60; i++) { const v = (i / 60) * xm; d += `${i ? 'L' : 'M'}${X(v).toFixed(1)},${Y(o.Pa * (v / o.va) ** 3).toFixed(1)}`; }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3.5 }));
  if (o.marke) {
    line(s, X(o.va), y0, X(o.va), Y(o.Pa), { stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
    line(s, X(o.va), Y(o.Pa), x0, Y(o.Pa), { stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
    s.append(el('circle', { cx: X(o.va), cy: Y(o.Pa), r: 6, fill: C.F }));
  }
  return s;
}

/** Bergbach treibt eine kleine Turbine bei einer Hütte an. */
export function bachturbine(o: { h: string; m: string; P: string }) {
  const s = blatt(330, 'Bach mit Fassung, Druckrohr und Turbine bei der Hütte'), G = { 'font-size': 20 };
  s.append(el('path', { d: 'M20,84 L150,84 L330,270 L620,270 L620,320 L20,320 Z', fill: '#d9cdb8', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M20,70 L118,70 L118,84 L20,84 Z', fill: '#7db8e6', stroke: 'none' }));
  s.append(el('rect', { x: 118, y: 60, width: 10, height: 24, fill: C.STAHL, stroke: C.STAHLRAND }));
  for (const [w, c] of [[13, C.INK], [9, '#7db8e6']] as const) s.append(el('path', { d: 'M123,77 L156,77 L334,250 L366,250', fill: 'none', stroke: c, 'stroke-width': w }));
  s.append(el('circle', { cx: 386, cy: 248, r: 21, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  txt(s, 386, 255, 'T', { ...G, 'text-anchor': 'middle', 'font-weight': 600 });
  s.append(el('rect', { x: 480, y: 210, width: 100, height: 60, fill: '#e2c79a', stroke: C.INK, 'stroke-width': 2 }), el('path', { d: 'M468,212 L530,168 L592,212 Z', fill: '#a9735a', stroke: C.INK, 'stroke-width': 2 }));
  line(s, 402, 262, 480, 262, { stroke: C.V, 'stroke-width': 3 });
  txt(s, 20, 46, o.m, { ...G, fill: C.INK });
  txt(s, 464, 150, o.P, { ...G, fill: C.V, 'font-weight': 600 });
  line(s, 156, 77, 450, 77); line(s, 407, 248, 450, 248);
  line(s, 440, 77, 440, 248, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, 428, 130, o.h, { ...G, fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  return s;
}
