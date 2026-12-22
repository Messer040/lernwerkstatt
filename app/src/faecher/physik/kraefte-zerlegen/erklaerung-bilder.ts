// Stufenbilder für die Bild-Erklärungen «Kräfte zerlegen» (erklaerung2.ts). Einzelne Bausteine nutzt auch «Kräfte addieren».
// Referenz Bildkatalog: K0774 (schiefe Ebene), K0557/K0559 (Dachbinder), K0425. Eigene Motive.
import { C, LB, blatt, boden, bolzen, el, gross, kiste, kraefteplan, kraft, line, massH, massV, mittellinie, moment, ref, seil, txt, zahnrad } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';

type S = SVGSVGElement;
export type K = { F: number; a: number; lab: string };
const rad = (a: number) => (a * Math.PI) / 180;
export const HELL = '#e08aa9';
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const kern = (t: string) => t.replace(/[_\s\u200b]/g, '');

/** Kraftpfeile mit diesen Beschriftungen wegnehmen (Text und der Pfeil direkt davor). So wächst das Bild Pfeil für Pfeil. */
export const weg = (bild: Bild, ...labels: (string | RegExp)[]): Bild => () => {
  const s = bild();
  for (const l of labels) {
    const t = [...s.querySelectorAll('text')].filter((e) => (typeof l === 'string' ? kern(e.textContent ?? '') === kern(l) : l.test(e.textContent ?? '')));
    if (!t.length) throw new Error(`weg: «${l}» steht nicht im Bild: ${[...s.querySelectorAll('text')].map((e) => e.textContent).join(' | ')}`);
    t.forEach((e) => {
      const v = e.previousElementSibling;
      if (v?.getAttribute('marker-end')) v.remove();
      e.remove();
    });
  }
  return s;
};

/** Eckpunkte des Kräfteplans (gleiche Rechnung wie kraefteplan in core/draw/svg.ts). */
function ecken(fs: K[], h: number): [number, number][] {
  let x = 0, y = 0;
  const pts: [number, number][] = [[0, 0]];
  fs.forEach((q) => { x += q.F * Math.cos(rad(q.a)); y += q.F * Math.sin(rad(q.a)); pts.push([x, y]); });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const W = Math.max(...xs) - Math.min(...xs) || 1, H = Math.max(...ys) - Math.min(...ys) || 1, k = Math.min(420 / W, (h - 110) / H);
  return pts.map(([u, v]) => [110 + (u - Math.min(...xs)) * k, h - 45 - (v - Math.min(...ys)) * k]);
}

/** Kräfteplan Pfeil für Pfeil, mit Winkeln an den Ecken. winkel: [Ecke (0 = A), Beschriftung]. */
export const plan = (fs: K[], o: { n?: number; h?: number; titel?: string; R?: string | false; winkel?: [number, string][]; Mk?: number } = {}): Bild => () => {
  const R = o.R ?? false;
  // Flache Kraftecke: Blatt niedriger machen, sonst bleibt oben viel leerer Platz
  const roh = ecken(fs, 1e4), b = (i: 0 | 1) => Math.max(...roh.map((q) => q[i])) - Math.min(...roh.map((q) => q[i]));
  const h = Math.round(Math.min(o.h ?? 330, (b(1) / b(0)) * 420 + 130));
  const s = kraefteplan(fs, { R, h, n: o.n, titel: `${o.titel ?? (R ? 'Kräfteplan' : 'Krafteck: Pfeile aneinanderhängen')}${o.Mk ? `, M_k = ${o.Mk} N/mm` : ''}` });
  s.children[2].setAttribute('x', '320'); s.children[2].setAttribute('text-anchor', 'middle');
  let pts = ecken(fs, h);
  // waagrecht in die Mitte rücken: Die Rechenzeilen stehen mittig unter dem Bild
  const dx = 320 - (Math.max(...pts.map((q) => q[0])) + Math.min(...pts.map((q) => q[0]))) / 2;
  pts = pts.map(([x, y]) => [x + dx, y]);
  [...s.children].slice(3).forEach((e) => { // 0 defs, 1 Blatt, 2 Titel
    for (const a of ['x', 'x1', 'x2']) if (e.hasAttribute(a)) e.setAttribute(a, String(Number(e.getAttribute(a)) + dx));
  });
  const m = fs.length, zu = Math.hypot(pts[m][0] - pts[0][0], pts[m][1] - pts[0][1]) < 2;
  if (zu) [...s.querySelectorAll('text')].filter((t) => t.textContent === 'E').forEach((t) => t.remove());
  if (Math.max(...pts.map((q) => q[1])) - Math.min(...pts.map((q) => q[1])) < 90) { // flach: A über die Ecke, sonst deckt es die Kraft daneben
    const A = [...s.querySelectorAll('text')].find((t) => t.textContent === 'A');
    A?.setAttribute('x', String(pts[0][0] - 4)); A?.setAttribute('y', String(pts[0][1] - 14));
  }
  const e = zu ? pts.slice(0, m) : pts, mx = e.reduce((a, q) => a + q[0], 0) / e.length, my = e.reduce((a, q) => a + q[1], 0) / e.length;
  (o.winkel ?? []).forEach(([i, lab]) => {
    const p = e[i], q1 = e[(i + 1) % e.length], q0 = e[(i + e.length - 1) % e.length];
    const w = (q: [number, number]) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    let a0 = w(q0), d = w(q1) - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const r = Math.min(40, 0.4 * Math.min(Math.hypot(q0[0] - p[0], q0[1] - p[1]), Math.hypot(q1[0] - p[0], q1[1] - p[1])));
    s.append(el('path', { d: `M${p[0] + r * Math.cos(a0)},${p[1] + r * Math.sin(a0)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${p[0] + r * Math.cos(a0 + d)},${p[1] + r * Math.sin(a0 + d)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    a0 += d / 2;
    if (Math.abs(d) < 0.75 && lab.length > 2) { // schmaler Winkel: Zahl aussen neben den längeren Pfeil
      const L = [q0, q1].map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])), q = L[0] > L[1] ? q0 : q1, l = Math.max(...L);
      const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      let n = [-u[1], u[0]];
      if (n[0] * (mx - p[0]) + n[1] * (my - p[1]) > 0) n = [-n[0], -n[1]];
      const w2 = 10 + lab.length * 4.6 * Math.abs(n[0]) + 9 * Math.abs(n[1]);
      txt(s, p[0] + u[0] * 30 + n[0] * w2, p[1] + u[1] * 30 + n[1] * w2 + 6, lab, { 'font-size': 17, 'text-anchor': 'middle' });
      return;
    }
    // Schmale Winkel: Text weiter weg vom Scheitel, damit er zwischen die Pfeile passt
    const rt = Math.min(Math.max(r + 22, 24 / Math.tan(Math.max(Math.abs(d) / 2, 0.16))), 120);
    txt(s, p[0] + rt * Math.cos(a0), p[1] + rt * Math.sin(a0) + 6, lab, { 'font-size': 17, 'text-anchor': 'middle', ...HALO });
  });
  return s;
};

type Seite = 'H' | 'A' | 'G';
/**
 * Rechtwinkliges Dreieck: H = Hypotenuse, A = Ankathete (am Winkel), G = Gegenkathete. Fehlt ein Text, fehlt die Seite.
 * art 'h': Winkel zur Waagrechten. 'v': Winkel zur Senkrechten, Pfeile nach unten. 'auf': zur Senkrechten, Pfeile nach oben.
 * geo: Längen (blau, ohne Pfeile). hell: Seiten, die nur Teilkräfte sind.
 */
export const dreieck = (al: number, t: Partial<Record<Seite, string>> & { w: string }, o: { art?: 'h' | 'v' | 'auf'; geo?: boolean; hell?: Seite[]; titel?: string; links?: boolean } = {}): Bild => () => {
  const s = blatt(320, 'Rechtwinkliges Dreieck'), art = o.art ?? 'h', a = rad(Math.min(72, Math.max(16, al)));
  const x = (u: number) => (o.links ? 640 - u : u), vor = (anker: 'start' | 'end') => (o.links ? (anker === 'start' ? 'end' : 'start') : anker);
  let P: number[], Q: number[], R: number[];
  if (art === 'h') {
    const A = Math.min(330, 190 / Math.tan(a));
    P = [160, 262]; Q = [160 + A, 262]; R = [160 + A, 262 - A * Math.tan(a)];
  } else {
    const A = Math.min(200, 330 / Math.tan(a)), up = art === 'auf';
    P = [200, up ? 275 : 70]; Q = [200, up ? 275 - A : 70 + A]; R = [200 + A * Math.tan(a), Q[1]];
  }
  const col = (q: Seite) => (o.geo ? C.L : (o.hell ?? []).includes(q) ? HELL : C.F);
  const strich = (p: number[], q: number[], k: Seite) => line(s, x(p[0]), p[1], x(q[0]), q[1], { stroke: col(k), 'stroke-width': o.geo ? 2.5 : 3.4, ...(o.geo ? {} : { 'marker-end': ref(s, 'F') }) });
  const F = o.geo ? C.L : C.F, T = { fill: F, 'font-weight': 600, 'font-size': 18 };
  if (o.titel) txt(s, 20, 28, o.titel, { 'font-size': 17, fill: C.GRAU });
  if (t.A) strich(P, Q, 'A');
  if (t.G) strich(Q, R, 'G');
  if (t.H) strich(P, R, 'H');
  if (t.A && t.G) { // rechter Winkel
    const sx = art === 'h' ? -1 : 1, sy = art === 'h' ? -1 : art === 'auf' ? 1 : -1;
    s.append(el('path', { d: `M${x(Q[0] + sx * 16)},${Q[1]} V${Q[1] + sy * 16} H${x(Q[0])}`, fill: 'none', stroke: C.INK }));
  }
  const m = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  if (art === 'h') {
    if (t.A) txt(s, x(m(P, Q)[0]), 288, t.A, { ...T, 'text-anchor': 'middle' });
    if (t.G) txt(s, x(Q[0] + 12), m(Q, R)[1] + 6, t.G, { ...T, 'text-anchor': vor('start') });
    if (t.H) txt(s, x(m(P, R)[0] - 14), m(P, R)[1] - 12, t.H, { ...T, 'text-anchor': vor('end') });
  } else {
    const auf = art === 'auf';
    if (t.A) txt(s, x(188), m(P, Q)[1] + 6, t.A, { ...T, 'text-anchor': vor('end') });
    if (t.G) txt(s, x(Math.max(m(Q, R)[0], 230)), Q[1] + (auf ? -12 : 26), t.G, { ...T, 'text-anchor': 'middle' });
    if (t.H) txt(s, x(m(P, R)[0] + 16), m(P, R)[1] + (auf ? 14 : 0), t.H, { ...T, 'text-anchor': vor('start') });
  }
  // Winkel am Punkt P: Text auf der Winkelhalbierenden, wenn Platz ist
  const r = Math.min(52, Math.max(28, Math.hypot(Q[0] - P[0], Q[1] - P[1]) - 26)), w0 = art === 'h' ? 0 : art === 'v' ? 90 : -90, da = art === 'h' ? -a : art === 'v' ? -a : a;
  const pt = (k: number, w: number) => [x(P[0] + k * Math.cos(w)), P[1] + k * Math.sin(w)];
  const p0 = pt(r, rad(w0)), p1 = pt(r, rad(w0) + da);
  if (!t.w) return s;
  s.append(el('path', { d: `M${p0} A${r},${r} 0 0 ${(da > 0) !== !!o.links ? 1 : 0} ${p1}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  if (art === 'h') { const q = pt(Math.max(74, 13 / Math.sin(a / 2)), rad(w0) + da / 2); txt(s, q[0] - (o.links ? 0 : 10), q[1] + 6, t.w, { 'font-size': 17, 'text-anchor': vor('start'), ...HALO }); }
  else txt(s, x(P[0] + 10), P[1] + (art === 'v' ? -10 : 22), t.w, { 'font-size': 17, 'text-anchor': vor('start') });
  return s;
};

// ---------- Schrägstirnrad ----------
/** Blick auf den Radumfang, Achse waagrecht. F_N steht rechtwinklig auf der Zahnflanke, F_u in Umfangsrichtung, F_a in Achsrichtung. */
export const schraegstirn = (be: number, stufe: 0 | 1 | 2 | 3, o: { FN?: string; Fu?: string; Fa?: string } = {}): Bild => () => {
  const s = blatt(330, 'Schrägstirnrad: Blick auf den Umfang'), x0 = 200, x1 = 440, y0 = 40, y1 = 290, b = rad(be);
  // Welle links und rechts
  [[130, x0], [x1, 510]].forEach(([p, q]) => s.append(el('rect', { x: p, y: 140, width: q - p, height: 50, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit })));
  s.append(el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  const st = Math.tan(b) * (x1 - x0);
  for (let y = y0 + 14; y < y1 + st; y += 26) {
    // Zahnlinie steigt nach rechts um β gegen die Achse; auf das Rad begrenzen
    const xa = y > y1 ? x0 + (y - y1) / Math.tan(b) : x0, xb = y - st < y0 ? x0 + (y - y0) / Math.tan(b) : x1;
    if (xb - xa > 4) line(s, xa, y - (xa - x0) * Math.tan(b), xb, y - (xb - x0) * Math.tan(b), { stroke: C.STAHLRAND, 'stroke-width': 1.4 });
  }
  mittellinie(s, 112, 165, 528, 165);
  txt(s, 112, 218, 'Achse', { 'font-size': 17, fill: C.GRAU });
  const c = [325, 90], L = 170;
  const T = { 'font-size': 18, ...HALO };
  if (stufe >= 1) line(s, c[0], c[1], c[0], c[1] + L + 16, { stroke: C.INK, 'stroke-dasharray': '5 4' });
  // Zahnlinie steigt nach rechts: Richtung (cos β, −sin β). Rechtwinklig dazu nach unten: (sin β, cos β)
  const e = [c[0] + L * Math.sin(b), c[1] + L * Math.cos(b)];
  if (stufe >= 2) kraft(s, c[0], c[1], c[0], e[1], o.Fu ?? 'F_u = ?', c[0] - 12, c[1] + 110, { ...T, 'text-anchor': 'end' });
  if (stufe >= 3) kraft(s, c[0], e[1], e[0], e[1], o.Fa ?? 'F_a = ?', c[0], e[1] + 26, T);
  if (stufe >= 1) {
    kraft(s, c[0], c[1], e[0], e[1], o.FN ?? 'F_N', c[0] + L * 0.6 * Math.sin(b) + 16, c[1] + 118, T);
    txt(s, c[0] - 6, c[1] - 10, `β = ${be}°`, T);
  } else txt(s, 470, 60, `β = ${be}°`, { 'font-size': 18 });
  return s;
};

/** Zahnrad von der Seite mit Moment, Radius und Umfangskraft. */
export const radMoment = (o: { M: string; r?: string; Fu?: string }): Bild => () => {
  const s = blatt(320, 'Zahnrad mit Drehmoment und Umfangskraft'), cx = 300, cy = 180, r = 105;
  zahnrad(s, cx, cy, r, 30, { h: 12 });
  moment(s, cx, cy, 44, true);
  txt(s, cx, cy + 50, o.M, { fill: C.M, 'font-weight': 600, 'font-size': 18, 'text-anchor': 'middle', ...HALO });
  if (o.r) {
    line(s, cx, cy, cx, cy - r, { stroke: C.L, 'stroke-width': 3 });
    txt(s, cx + 125, cy - 60, o.r, { fill: C.L, 'font-weight': 600, 'font-size': 18 });
    line(s, cx + 120, cy - 64, cx + 3, cy - 72, { stroke: C.L });
  }
  if (o.Fu) kraft(s, cx, cy - r, cx + 130, cy - r, o.Fu, cx + 70, cy - r - 16, { 'font-size': 18 });
  return s;
};

// ---------- Keilspanner freigemacht ----------
/** Baugruppe oder Keil allein. n = Anzahl Kräfte, die schon gezeichnet sind. */
export const keilFrei = (al: number, teil: 'bau' | 'keil', labs: string[]): Bild => () => {
  const s = blatt(340, teil === 'bau' ? 'Baugruppe freigemacht' : 'Keil freigemacht'), a = rad(al);
  const T = { 'font-size': 18, ...HALO };
  if (teil === 'bau') {
    const xl = 170, xr = 440, yb = 220, st = (xr - xl) * Math.tan(a);
    s.append(el('polygon', { points: `${xl},${yb} ${xl},80 ${xr},80 ${xr},${yb - st}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    txt(s, xl + 14, 108, 'Baugruppe', { 'font-size': 17 });
    if (labs[0]) kraft(s, 305, 20, 305, 78, labs[0], 317, 46, T);
    const mx = 350, my = yb - (mx - xl) * Math.tan(a), L = 100;
    if (labs[1]) {
      line(s, mx, my, mx, my + 116, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
      kraft(s, mx + L * Math.sin(a), my + L * Math.cos(a), mx, my, labs[1], mx + L * Math.sin(a) + 12, my + L * Math.cos(a), T);
      txt(s, mx - 8, my + 112, 'α', { 'font-size': 17, 'text-anchor': 'end' });
    }
    if (labs[2]) kraft(s, 80, 150, xl - 2, 150, labs[2], 22, 138, T);
  } else {
    const xl = 170, xr = 470, yb = 230, st = (xr - xl) * Math.tan(a), mx = 370, my = yb - (mx - xl) * Math.tan(a), L = 95;
    s.append(el('polygon', { points: `${xl},${yb} ${xr},${yb} ${xr},${yb - st}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
    txt(s, xr - 12, yb - 10, 'Keil', { 'font-size': 17, 'text-anchor': 'end' });
    if (labs[0]) {
      line(s, mx, my, mx, my - 116, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
      kraft(s, mx - L * Math.sin(a), my - L * Math.cos(a), mx, my, labs[0], mx - L * Math.sin(a) - 10, my - L * Math.cos(a) + 4, { ...T, 'text-anchor': 'end' });
      txt(s, mx + 8, my - 104, 'α', { 'font-size': 17 });
    }
    if (labs[1]) kraft(s, 330, yb + 82, 330, yb + 3, labs[1], 342, yb + 62, T);
    if (labs[2]) kraft(s, xl + 10, yb - 8, xl - 80, yb - 8, labs[2], xl - 84, yb - 24, T);
  }
  return s;
};

// ---------- Leuchte ----------
/** Geometrie der Leuchte: x₁, x₂, d und die Winkel zur Senkrechten, in Stufen. */
export const leuchte = (p: { l1: number; l2: number; w: number; d: number; H: number }, o: { x?: [string, string]; d?: string; hoehe?: string; th?: [string, string]; F?: [string, string]; FG?: string } = {}): Bild => () => {
  const s = blatt(400, 'Leuchte an zwei Seilen');
  const k = Math.min(420 / p.w, 125 / p.d), xa = 320 - (p.w * k) / 2, xb = 320 + (p.w * k) / 2, yh = 105, yb = 370;
  const lx = xa + Math.sqrt(p.l1 ** 2 - p.d ** 2) * k, ly = yh + p.d * k;
  [xa - 30, xb].forEach((x) => s.append(el('rect', { x, y: 70, width: 30, height: yb - 60, fill: ref(s, 'hat'), stroke: '#555' })));
  boden(s, xa, yb, xb - xa, 12);
  line(s, xa, yh, xb, yh, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  seil(s, xa, yh, lx, ly);
  seil(s, xb, yh, lx, ly);
  bolzen(s, xa, yh); bolzen(s, xb, yh);
  s.append(el('circle', { cx: lx, cy: ly + 13, r: 13, fill: C.HOLZ, stroke: '#555', 'stroke-width': LB.breit }));
  const L = { fill: C.L, 'font-size': 17, ...HALO };
  if (o.x) { massH(s, xa, lx, 48, o.x[0], yh - 6); massH(s, lx, xb, 48, o.x[1], yh - 6); } else massH(s, xa, xb, 48, `w = ${p.w} m`, yh - 6);
  if (!o.F && !o.th) {
    txt(s, (xa + lx) / 2 - 6, (yh + ly) / 2 + 22, `l_1 = ${p.l1} m`, { ...L, 'text-anchor': 'end' });
    txt(s, (xb + lx) / 2 + 10, (yh + ly) / 2 + 22, `l_2 = ${p.l2} m`, L);
  }
  if (o.d || o.th) line(s, lx, yh, lx, ly, { stroke: o.d ? C.L : C.GRAU, 'stroke-width': o.d ? 2.5 : 1.5, 'stroke-dasharray': o.d ? 'none' : '5 4' });
  if (o.d) txt(s, lx + 6, yh + 26, o.d, L);
  if (o.th) {
    const r = 44;
    [[xa, o.th[0]], [xb, o.th[1]]].forEach(([x, t]) => {
      const g = (x as number) < lx ? -1 : 1, D = Math.hypot((x as number) - lx, ly - yh);
      s.append(el('path', { d: `M${lx},${ly - r} A${r},${r} 0 0 ${g > 0 ? 1 : 0} ${lx + (((x as number) - lx) / D) * r},${ly - ((ly - yh) / D) * r}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
      txt(s, lx + g * 10, ly - r - 12, t as string, { 'font-size': 17, 'text-anchor': g < 0 ? 'end' : 'start', ...HALO });
    });
  }
  if (o.hoehe) massV(s, yh, yb, xb + 62, o.hoehe, xb + 8);
  else if (!o.FG) massV(s, ly, yb, lx > 320 ? xa + 46 : xb - 26, `H = ${p.H} m`, lx > 320 ? lx - 16 : lx + 16);
  if (o.FG) kraft(s, lx, ly + 26, lx, ly + 92, o.FG, lx + 12, ly + 80, { 'font-size': 18 });
  if (o.F) [[xa, o.F[0]], [xb, o.F[1]]].forEach(([x, t]) => {
    const g = (x as number) < lx ? -1 : 1, D = Math.hypot((x as number) - lx, ly - yh), q = [lx + (((x as number) - lx) / D) * 95, ly - ((ly - yh) / D) * 95];
    kraft(s, lx, ly, q[0], q[1], t as string, q[0] + g * 8, q[1] + 28, { 'font-size': 18, 'text-anchor': g < 0 ? 'end' : 'start', ...HALO });
  });
  return s;
};

// ---------- Spannreck ----------
/** Ein Seil als Raumdiagonale: dx in Stangenrichtung, dy quer, h in der Höhe. */
export const reckSeil = (o: { dx?: string; dy?: string; h?: string; L?: string; F?: string }): Bild => () => {
  const s = blatt(370, 'Ein Seil des Spannrecks räumlich');
  const O = [400, 285], X = [-215, 0], Y = [32, -74], Z = 175; // O = Fuss des Pfostens, Anker = O + X + Y(vorne)
  const A = [O[0] + X[0] - Y[0], O[1] - Y[1] - 20], B = [O[0] + X[0], O[1] - 20], F0 = [O[0], O[1] - 20], K0 = [O[0], O[1] - 20 - Z];
  line(s, F0[0], F0[1], B[0], B[1], { stroke: C.L, 'stroke-width': 2.5 });
  line(s, B[0], B[1], A[0], A[1], { stroke: C.L, 'stroke-width': 2.5 });
  line(s, F0[0], F0[1], A[0], A[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  s.append(el('rect', { x: K0[0] - 5, y: K0[1], width: 10, height: Z, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  line(s, K0[0], K0[1], K0[0] + 150, K0[1], { stroke: C.STAHLRAND, 'stroke-width': 8 });
  txt(s, K0[0] + 60, K0[1] - 14, 'Reckstange', { 'font-size': 17 });
  seil(s, K0[0], K0[1], A[0], A[1]);
  s.append(el('rect', { x: A[0] - 8, y: A[1] - 6, width: 16, height: 12, fill: C.GESTELL, stroke: '#555' }));
  bolzen(s, K0[0], K0[1]);
  const L = { fill: C.L, 'font-size': 18, 'font-weight': 600, ...HALO };
  if (o.dx) txt(s, (F0[0] + B[0]) / 2 + 10, F0[1] - 10, o.dx, { ...L, 'text-anchor': 'middle' });
  if (o.dy) txt(s, (A[0] + B[0]) / 2 - 12, (A[1] + B[1]) / 2 - 4, o.dy, { ...L, 'text-anchor': 'end' });
  if (o.h) txt(s, F0[0] + 14, (F0[1] + K0[1]) / 2 + 6, o.h, L);
  if (o.L) txt(s, (K0[0] + A[0]) / 2 - 20, (K0[1] + A[1]) / 2 - 16, o.L, { ...L, 'text-anchor': 'end' });
  if (o.F) { const t = 0.42; kraft(s, K0[0], K0[1], K0[0] + (A[0] - K0[0]) * t, K0[1] + (A[1] - K0[1]) * t, o.F, K0[0] + (A[0] - K0[0]) * t - 14, K0[1] + (A[1] - K0[1]) * t - 14, { 'font-size': 18, 'text-anchor': 'end' }); }
  return s;
};
/** Pfostenkopf von vorne: Anteile der beiden Seile, senkrecht und in Stangenrichtung. */
export const reckKopf = (o: { senk?: string; laengs?: string; summeS?: string; summeL?: string }): Bild => () => {
  const s = blatt(340, 'Pfostenkopf von vorne'), x = 330, y = 90;
  boden(s, 90, 300, 460, 14);
  s.append(el('rect', { x: x - 7, y, width: 14, height: 210, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  line(s, x, y, x + 210, y, { stroke: C.STAHLRAND, 'stroke-width': 9 });
  seil(s, x, y, 130, 300);
  bolzen(s, x, y);
  txt(s, 540, y - 16, 'Reckstange', { 'font-size': 17, 'text-anchor': 'end' });
  txt(s, 120, 286, '2 Seile', { 'font-size': 17, 'text-anchor': 'end' });
  const T = { 'font-size': 18, ...HALO };
  if (o.senk) { kraft(s, x + 24, y + 12, x + 24, y + 72, o.senk, x + 36, y + 54, T); kraft(s, x + 24, y + 78, x + 24, y + 138, o.senk, x + 36, y + 120, T); }
  if (o.laengs) { kraft(s, x - 12, y - 22, x - 84, y - 22, o.laengs, x - 20, y - 34, { ...T, 'text-anchor': 'end' }); kraft(s, x - 90, y - 22, x - 162, y - 22, o.laengs, x - 170, y - 16, { ...T, 'text-anchor': 'end' }); }
  if (o.summeS) kraft(s, x + 24, y + 12, x + 24, y + 138, o.summeS, x + 36, y + 90, T);
  if (o.summeL) kraft(s, x - 12, y - 22, x - 162, y - 22, o.summeL, x - 20, y - 36, { ...T, 'text-anchor': 'end' });
  return s;
};
/** Pfostenkopf von oben: Queranteile heben sich auf. */
export const reckOben = (p: { dx: number; dy: number }, stufe: 1 | 2): Bild => () => {
  const s = blatt(340, 'Pfostenkopf von oben'), x = 380, y = 175, k = Math.min(220 / p.dx, 130 / p.dy), ax = x - p.dx * k;
  txt(s, 20, 28, 'Draufsicht: ein Pfosten, zwei Seile', { 'font-size': 17, fill: C.GRAU });
  line(s, x, y, 580, y, { stroke: C.STAHLRAND, 'stroke-width': 8 });
  txt(s, 500, y - 14, 'Reckstange', { 'font-size': 17, 'text-anchor': 'middle' });
  [-1, 1].forEach((g) => { seil(s, x, y, ax, y + g * p.dy * k); s.append(el('rect', { x: ax - 8, y: y + g * p.dy * k - 8, width: 16, height: 16, fill: C.GESTELL, stroke: '#555' })); });
  bolzen(s, x, y);
  const T = { 'font-size': 18, ...HALO };
  kraft(s, x, y, x, y - 85, 'quer', x + 10, y - 62, T);
  kraft(s, x, y, x, y + 85, 'quer', x + 10, y + 76, T);
  if (stufe > 1) kraft(s, x, y, x - 120, y, 'längs', x - 128, y + 6, { ...T, 'text-anchor': 'end' });
  return s;
};

// ---------- Zwei Schnüre mit Kraftmessern ----------
export const schnuere = (al: number, o: { FG: string; FS?: string; w?: string }): Bild => () => {
  const s = blatt(360, 'Last an zwei Schnüren mit Kraftmessern'), h = rad(al / 2), L = 190, y0 = 45, xK = 320, yK = y0 + L * Math.cos(h), dx = L * Math.sin(h);
  boden(s, 90, y0 - 14, 460, 14);
  [-1, 1].forEach((g) => {
    const e = al === 0 ? g * 9 : 0; // senkrecht: beide Schnüre nebeneinander zeigen
    const x = xK + g * dx + e;
    seil(s, x, y0, xK + e, yK);
    const c = [x + (xK + e - x) * 0.42, y0 + (yK - y0) * 0.42], w = (Math.atan2(yK - y0, xK + e - x) * 180) / Math.PI;
    s.append(el('rect', { x: c[0] - 24, y: c[1] - 7, width: 48, height: 14, rx: 3, fill: C.HOLZ, stroke: '#555', 'stroke-width': LB.breit, transform: `rotate(${w} ${c[0]} ${c[1]})` }));
    bolzen(s, x, y0);
  });
  line(s, xK, yK, xK, yK + 20, { stroke: '#444', 'stroke-width': 2.2 });
  kiste(s, xK - 24, yK + 20, 48, 34);
  kraft(s, xK, yK + 56, xK, yK + 104, o.FG, xK + 12, yK + 96, { 'font-size': 18 });
  if (al > 0 && al <= 140) {
    const r = 44;
    s.append(el('path', { d: `M${xK - r * Math.sin(h)},${yK - r * Math.cos(h)} A${r},${r} 0 0 1 ${xK + r * Math.sin(h)},${yK - r * Math.cos(h)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, xK, yK - r - 14, o.w ?? `α = ${al}°`, { 'font-size': 17, 'text-anchor': 'middle', ...HALO });
  }
  if (al > 140 || al === 0) txt(s, 40, yK + 90, o.w ?? `α = ${al}°`, { 'font-size': 18 });
  const c = [xK + (al === 0 ? 9 : 0) + dx * 0.58, y0 + (yK - y0) * 0.42]; // rechter Kraftmesser
  if (o.FS) txt(s, al > 140 ? c[0] - 10 : c[0] + 34, al > 140 ? c[1] + 40 : c[1] + 6, o.FS, { 'font-size': 18, fill: C.F, 'font-weight': 600 });
  return s;
};

// ---------- Handwagen auf der Waage ----------
export const handwagen = (al: number, o: { FG?: string; FN?: string; F?: string; Fx?: string; Fy?: string } = {}): Bild => () => {
  const s = blatt(360, 'Handwagen auf der Bodenwaage'), a = rad(al), T = { 'font-size': 18, ...HALO };
  boden(s, 40, 292, 560, 14);
  s.append(el('rect', { x: 90, y: 276, width: 250, height: 16, fill: '#d7dbe2', stroke: '#555', 'stroke-width': LB.breit }));
  txt(s, 100, 334, 'Waage', { 'font-size': 17 });
  s.append(el('polygon', { points: '110,170 330,170 312,232 128,232', fill: C.HOLZ, stroke: '#555', 'stroke-width': LB.breit }));
  [155, 285].forEach((x) => { s.append(el('circle', { cx: x, cy: 252, r: 24, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit })); bolzen(s, x, 252); });
  const D = [322, 200], E = [D[0] + 90 * Math.cos(a), D[1] - 90 * Math.sin(a)];
  line(s, D[0], D[1], E[0], E[1], { stroke: '#6b4f1d', 'stroke-width': 7, 'stroke-linecap': 'round' });
  const L = 145, P = [E[0] + L * Math.cos(a), E[1] - L * Math.sin(a)];
  line(s, E[0], E[1], E[0] + 90, E[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  if (!o.Fx) txt(s, E[0] + 62, E[1] - 8, `${al}°`, T);
  else line(s, E[0], E[1], P[0], E[1], { stroke: HELL, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
  if (o.Fx) txt(s, E[0] + 60, E[1] + 26, o.Fx, { ...T, fill: C.F, 'font-weight': 600, 'text-anchor': 'middle' });
  if (o.Fy) { line(s, P[0], E[1], P[0], P[1], { stroke: HELL, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') }); txt(s, Math.min(P[0] + 10, 630), Math.min(E[1] + 26, 240) - (o.Fx ? 60 : 0), o.Fy, { ...T, fill: C.F, 'font-weight': 600, 'text-anchor': P[0] > 530 ? 'end' : 'start' }); }
  if (o.F) kraft(s, E[0], E[1], P[0], P[1], o.F, P[0] - 16, P[1] - 6, { ...T, 'text-anchor': 'end' });
  if (o.FG) kraft(s, 205, 200, 205, 268, o.FG, 192, 156, { ...T, 'text-anchor': 'middle' });
  if (o.FN) kraft(s, 240, 350, 240, 280, o.FN, 252, 340, T);
  return s;
};

/** F_1 und F_2 als Pfeile auf den Stehleiter-Teilen: Sie drücken gegen das obere Gelenk. */
export function leiterKraefte(s: S, p: { al: number; de: number }, labs: [string?, string?]) {
  const ax = 330, ay = 62;
  ([[-1, p.al / 2 + p.de, labs[0]], [1, p.al / 2 - p.de, labs[1]]] as [number, number, string | undefined][]).forEach(([g, b, lab]) => {
    if (!lab) return;
    const u = [g * Math.sin(rad(b)), Math.cos(rad(b))], n = [g * Math.cos(rad(b)) * 14, -Math.sin(rad(b)) * 14];
    kraft(s, ax + u[0] * 105 + n[0], ay + u[1] * 105 + n[1], ax + u[0] * 30 + n[0], ay + u[1] * 30 + n[1], lab, ax + u[0] * 62 + n[0] * 2.1, ay + u[1] * 62 + n[1] * 2, { 'font-size': 18, 'text-anchor': g < 0 ? 'end' : 'start', ...HALO });
  });
}

/** Winkel β₁ und β₂ mit Zahl aussen neben die Leiterteile schreiben. */
export const leiterWinkel = (bild: Bild, p: { al: number; de: number }): Bild => () => {
  const s = bild(), b = [p.al / 2 + p.de, p.al / 2 - p.de];
  [...s.querySelectorAll('text')].filter((t) => kern(t.textContent ?? '').startsWith('β')).forEach((t, i) => {
    t.remove();
    txt(s, 330 + (i ? 1 : -1) * (150 * Math.tan(rad(b[i])) + 14), 212, `β_${i + 1} = ${b[i]}°`, { 'font-size': 17, 'text-anchor': i ? 'start' : 'end' });
  });
  return s;
};

/** Kräfte auf derselben Wirkungslinie nebeneinander: links die Last nach unten, rechts, was sie trägt. */
export const waage = (FG: number, teile: { F: number; lab: string }[], lab: string): Bild => () => {
  const s = blatt(330, 'Senkrechtes Gleichgewicht'), k = 230 / FG, y0 = 290;
  line(s, 200, y0, 460, y0, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  line(s, 200, y0 - 230, 460, y0 - 230, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  kraft(s, 280, y0 - 230, 280, y0, lab, 266, y0 - 110, { 'font-size': 18, 'text-anchor': 'end' });
  let y = y0;
  teile.forEach((t) => { kraft(s, 370, y, 370, y - t.F * k, t.lab, 384, y - (t.F * k) / 2 + 6, { 'font-size': 18 }); y -= t.F * k; });
  return s;
};

export { gross };
