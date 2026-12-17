// Bilder zum Kapitel Flächen und Verschnitt. Eigene Zeichnungen, immer massstäblich aus den Werten (keine Buchbilder).
// Kern ist zeichne(): Umriss, Löcher, Mittellinien und Masse stehen in Millimetern (x nach rechts, y nach oben, Ursprung unten links).
// Blech: hellblau. Geschnittenes Metall: schraffiert. Verschnitt: grau. Masse blau mit Masspfeil nach Norm.
import { C, LB, MASS, blatt, el, line, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { textBreite } from '../formelsatz';

type S = SVGSVGElement;
export type P = [number, number];
type O = Record<string, string | number>;
const PI = Math.PI;
const FS = 21;
const HALO = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' } as const;
const rad = (g: number) => (g * PI) / 180;
const n1 = (v: number) => v.toFixed(2);

// ---------- Beschreibung in mm ----------
/** Umriss: M, L, Z und A = Bogen mit Radius r, gross (über 180°), ccw (Gegenuhrzeigersinn). */
type Cmd = ['M' | 'L', number, number] | ['A', number, 0 | 1, 0 | 1, number, number] | ['Z'];
type Fuell = 'blech' | 'schnitt' | 'loch' | 'tafel' | 'teil' | 'ohne';
interface Form { w?: Cmd[]; kreis?: [number, number, number]; ell?: [number, number, number, number]; f: Fuell; duenn?: boolean; strich?: boolean }
type Mass =
  | { m: 'h'; a: P; b: P; t: string; s: 1 | -1; st?: number; vorn?: boolean }
  | { m: 'v'; a: P; b: P; t: string; s: 1 | -1; st?: number; vorn?: boolean }
  /** schräges Mass entlang a–b, ab = Abstand der Masslinie in Bildpunkten (links von a→b positiv) */
  | { m: 's'; a: P; b: P; t: string; ab: number }
  /** Durchmesser durch die Mitte (Winkel w), Text auf der Verlängerung */
  | { m: 'd'; c: P; r: number; w: number; t: string; lang?: number }
  /** Radius mit einem Pfeil am Bogen. zurueck: Masslinie über die Mitte hinaus verlängert, Text dort */
  | { m: 'r'; c: P; r: number; w: number; t: string; lang?: number; zurueck?: boolean }
  /** Winkel am Scheitel c, Bogenradius R und Abstand tr der Masszahl in Bildpunkten */
  | { m: 'w'; c: P; R: number; von: number; bis: number; t: string; tr?: number };
interface Spez {
  formen: Form[];
  /** dünne Volllinien (Teilung, Schenkel) */
  linien?: [P, P][];
  mitte?: [P, P][];
  masse?: Mass[];
  texte?: { p: P; t: string; o?: O }[];
  maxW?: number;
  maxH?: number;
  rand?: { l?: number; r?: number; o?: number; u?: number };
}

function neu(h: number, titel: string): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  s.querySelector('defs')!.append(
    el('pattern', { id: `${id}fl`, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
      el('rect', { width: 10, height: 10, fill: '#dbe8f6' }), el('line', { x1: 5, y1: 0, x2: 5, y2: 10, stroke: '#4a5b6e', 'stroke-width': 1 })),
  );
  return s;
}
const farbe = (s: S, f: Fuell) => ({ blech: '#c4dbf3', teil: '#c4dbf3', schnitt: `url(#${s.getAttribute('data-mid')}fl)`, loch: C.BLATT, tafel: '#e3e6ea', ohne: 'none' })[f];

/** Masslinie von (ax, ay) nach (bx, by) in Bildpunkten. Passt der Text nicht dazwischen, steht er in der Verlängerung. */
function massLinie(s: S, g: SVGGElement, ax: number, ay: number, bx: number, by: number, t0: string, vorn = false) {
  const t = t0.replace(/(\d)\.(\d)/g, '$1,$2'); // Dezimalkomma
  const L = Math.hypot(bx - ax, by - ay), w = (Math.atan2(by - ay, bx - ax) * 180) / PI;
  const q = el('g', { transform: `translate(${n1(ax)} ${n1(ay)}) rotate(${n1(w)})` });
  const z = q as unknown as S, tw = textBreite(t, FS) * 1.05, D = ref(s, 'D');
  const innen = L >= 2 * MASS.pfeilL + 8;
  if (innen) line(z, 0, 0, L, 0, { 'marker-start': D, 'marker-end': D });
  else {
    line(z, 0, 0, L, 0);
    line(z, -24, 0, 0, 0, { 'marker-end': D });
    line(z, L + 24, 0, L, 0, { 'marker-end': D });
  }
  const o = { 'font-size': FS, fill: C.L, 'font-weight': 600, ...HALO };
  if (tw + 4 <= L) txt(z, L / 2, -7, t, { ...o, 'text-anchor': 'middle' });
  else if (vorn) {
    const x = innen ? -8 : -26;
    line(z, innen ? 0 : -24, 0, x - tw, 0);
    txt(z, x, -7, t, { ...o, 'text-anchor': 'end' });
  } else {
    const x = innen ? L + 8 : L + 26;
    line(z, innen ? L : L + 24, 0, x + tw, 0);
    txt(z, x, -7, t, o);
  }
  g.append(q);
}

/** Umfang einer Form in mm (für das Strich-Zweipunkt-Muster). Bogen aus Sehne und Radius, Ellipse nach Ramanujan. */
function umfang(f: Form): number {
  if (f.kreis) return 2 * PI * f.kreis[2];
  if (f.ell) {
    const [a, b] = [f.ell[2], f.ell[3]];
    return PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
  }
  let l = 0, p: P = [0, 0], start: P = [0, 0];
  for (const c of f.w ?? []) {
    if (c[0] === 'M') { p = [c[1], c[2]]; start = p; continue; }
    const q: P = c[0] === 'Z' ? start : c[0] === 'A' ? [c[4], c[5]] : [c[1], c[2]];
    const sehne = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (c[0] === 'A') {
      const w = 2 * Math.asin(Math.min(1, sehne / (2 * c[1])));
      l += c[1] * (c[2] ? 2 * PI - w : w);
    } else l += sehne;
    p = q;
  }
  return l;
}

/** Zeichnet ein Teil der Grösse w × h (mm) massstäblich mit allen Massen. */
function zeichne(titel: string, w: number, h: number, z: Spez): S {
  const st = (f: (m: Mass) => boolean) => Math.max(0, ...(z.masse ?? []).filter(f).map((m) => ('st' in m && m.st ? m.st : 1)));
  const platz = (n: number) => (n ? 36 * n + 30 : 22);
  const rl = z.rand?.l ?? platz(st((m) => m.m === 'v' && m.s === -1)), rr = z.rand?.r ?? platz(st((m) => m.m === 'v' && m.s === 1));
  const ro = z.rand?.o ?? platz(st((m) => m.m === 'h' && m.s === 1)), ru = z.rand?.u ?? (st((m) => m.m === 'h' && m.s === -1) ? 36 * st((m) => m.m === 'h' && m.s === -1) + 18 : 22);
  const k = Math.min(Math.min(z.maxW ?? 400, 636 - rl - rr) / w, (z.maxH ?? 230) / h);
  const s = neu(Math.round(h * k + ro + ru), titel);
  const x0 = (640 - (rl + w * k + rr)) / 2 + rl, y0 = ro + h * k;
  const X = (x: number) => x0 + x * k, Y = (y: number) => y0 - y * k;
  const weg = (cs: Cmd[]) => cs.map((c) => (c[0] === 'Z' ? 'Z' : c[0] === 'A' ? `A${n1(c[1] * k)},${n1(c[1] * k)} 0 ${c[2]} ${c[3] ? 0 : 1} ${n1(X(c[4]))},${n1(Y(c[5]))}` : `${c[0]}${n1(X(c[1]))},${n1(Y(c[2]))}`)).join(' ');
  for (const f of z.formen) {
    const a = { fill: farbe(s, f.f), stroke: f.f === 'tafel' ? C.GRAU : C.INK, 'stroke-width': f.duenn ? LB.schmal : LB.breit, 'stroke-linejoin': 'round', ...(f.strich ? { 'stroke-dasharray': strichpunkt(umfang(f) * k, { punkte: 2, zu: true, d: f.duenn ? LB.schmal : LB.breit }) } : {}) };
    if (f.kreis) s.append(el('circle', { cx: n1(X(f.kreis[0])), cy: n1(Y(f.kreis[1])), r: n1(f.kreis[2] * k), ...a }));
    else if (f.ell) s.append(el('ellipse', { cx: n1(X(f.ell[0])), cy: n1(Y(f.ell[1])), rx: n1(f.ell[2] * k), ry: n1(f.ell[3] * k), ...a }));
    else s.append(el('path', { d: weg(f.w!), ...a }));
  }
  for (const [a, b] of z.linien ?? []) {
    // als Pfad: gehört zum Bauteil, nicht zu den Massen
    s.append(el('path', { d: `M${n1(X(a[0]))},${n1(Y(a[1]))} L${n1(X(b[0]))},${n1(Y(b[1]))}`, stroke: C.INK, 'stroke-width': LB.schmal, fill: 'none' }));
  }
  for (const [a, b] of z.mitte ?? []) {
    const L = Math.hypot(X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])), ex = ((X(b[0]) - X(a[0])) / L) * 10, ey = ((Y(b[1]) - Y(a[1])) / L) * 10;
    mittellinie(s, X(a[0]) - ex, Y(a[1]) - ey, X(b[0]) + ex, Y(b[1]) + ey);
  }
  for (const t of z.texte ?? []) txt(s, X(t.p[0]), Y(t.p[1]) + 7, t.t, { 'font-size': FS, 'font-weight': 600, 'text-anchor': 'middle', ...t.o });
  for (const m of z.masse ?? []) {
    const g = el('g');
    const gs = g as unknown as S;
    const ue = MASS.ueberstand;
    if (m.m === 'h') {
      const y = m.s === 1 ? Y(h) - 34 - ((m.st ?? 1) - 1) * 36 : Y(0) + 36 + ((m.st ?? 1) - 1) * 36;
      for (const p of [m.a, m.b]) line(gs, X(p[0]), Y(p[1]), X(p[0]), y - m.s * ue);
      massLinie(s, g, X(m.a[0]), y, X(m.b[0]), y, m.t, m.vorn);
    } else if (m.m === 'v') {
      const x = m.s === -1 ? X(0) - 34 - ((m.st ?? 1) - 1) * 36 : X(w) + 38 + ((m.st ?? 1) - 1) * 36;
      for (const p of [m.a, m.b]) line(gs, X(p[0]), Y(p[1]), x + m.s * ue, Y(p[1]));
      massLinie(s, g, x, Y(m.a[1]), x, Y(m.b[1]), m.t, m.vorn); // a unten, b oben: von rechts lesbar
    } else if (m.m === 's') {
      const ax = X(m.a[0]), ay = Y(m.a[1]), bx = X(m.b[0]), by = Y(m.b[1]), L = Math.hypot(bx - ax, by - ay);
      const nx = (by - ay) / L, ny = -(bx - ax) / L, q = m.ab, u = q + Math.sign(q) * ue;
      line(gs, ax, ay, ax + nx * u, ay + ny * u);
      line(gs, bx, by, bx + nx * u, by + ny * u);
      massLinie(s, g, ax + nx * q, ay + ny * q, bx + nx * q, by + ny * q, m.t);
    } else if (m.m === 'd' || m.m === 'r') {
      const c = Math.cos(rad(m.w)), si = -Math.sin(rad(m.w)), R = m.r * k, cx = X(m.c[0]), cy = Y(m.c[1]), D = ref(s, 'D');
      const zu = m.m === 'r' && m.zurueck, q = zu ? -(m.lang ?? 30) : R + (m.lang ?? 30), re = c * q >= 0 ? 1 : -1, tw = textBreite(m.t, FS) * 1.05 + 8;
      const ex = cx + c * q, ey = cy + si * q;
      if (m.m === 'd') line(gs, cx - c * R, cy - si * R, cx + c * R, cy + si * R, { 'marker-start': D, 'marker-end': D });
      else line(gs, cx, cy, cx + c * R, cy + si * R, { 'marker-end': D });
      line(gs, zu ? cx : cx + c * R, zu ? cy : cy + si * R, ex, ey);
      line(gs, ex, ey, ex + re * tw, ey);
      txt(gs, ex + (re * tw) / 2, ey - 7, m.t, { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle', ...HALO });
    } else {
      const cx = X(m.c[0]), cy = Y(m.c[1]), D = ref(s, 'D'), q = (a: number, r: number): P => [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))];
      const a = q(m.von, m.R), b = q(m.bis, m.R), mi = q((m.von + m.bis) / 2, m.tr ?? m.R + 20);
      g.append(el('path', { d: `M${a.map(n1).join(',')} A${m.R},${m.R} 0 ${m.bis - m.von > 180 ? 1 : 0} 0 ${b.map(n1).join(',')}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': D, 'marker-end': D }));
      txt(gs, mi[0], mi[1] + 7, m.t, { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle', ...HALO });
    }
    s.append(g);
  }
  return s;
}

const poly = (...p: P[]): Cmd[] => [...p.map((q, i) => [i ? 'L' : 'M', q[0], q[1]] as Cmd), ['Z']];
const recht = (x1: number, y1: number, x2: number, y2: number) => poly([x1, y1], [x2, y1], [x2, y2], [x1, y2]);
const auf = (c: P, r: number, w: number): P => [c[0] + r * Math.cos(rad(w)), c[1] + r * Math.sin(rad(w))];
const kreuz = (c: P, r: number): [P, P][] => [[[c[0] - r, c[1]], [c[0] + r, c[1]]], [[c[0], c[1] - r], [c[0], c[1] + r]]];
const A = (p: P, t: string, o: O = {}) => ({ p, t, o: { ...HALO, ...o } });

// ---------- Einheiten ----------
const STUFEN = ['mm²', 'cm²', 'dm²', 'm²'];
/** Einheiten als Treppe. faktor: mit Umrechnungszahlen (erst in der Lösung). */
export function treppe(faktor = false): S {
  const s = neu(250, 'Flächeneinheiten');
  STUFEN.forEach((e, i) => {
    const x = 30 + i * 150, y = 184 - i * 44;
    s.append(el('rect', { x, y, width: 130, height: 236 - y, fill: '#c4dbf3', stroke: C.INK, 'stroke-width': LB.breit }));
    txt(s, x + 65, y + 32, e, { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle' });
    if (i < 3) {
      s.append(el('path', { d: `M${x + 60},${y - 6} Q${x + 62},${y - 50} ${x + 144},${y - 48}`, fill: 'none', stroke: C.L, 'stroke-width': 2.2, 'marker-end': ref(s, 'L') }));
      txt(s, x + 62, y - 52, faktor ? ': 100' : ': ?', { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' });
    }
  });
  return s;
}
/** 1 cm² aus 100 kleinen Quadraten von 1 mm². */
export function raster(): S {
  const l: [P, P][] = [];
  for (let i = 1; i < 10; i++) l.push([[i, 0], [i, 10]], [[0, i], [10, i]]);
  return zeichne('Ein Quadratzentimeter', 10, 10, {
    formen: [{ w: recht(0, 0, 10, 10), f: 'blech' }, { w: recht(9, 0, 10, 1), f: 'tafel' }], linien: l, maxH: 220, rand: { u: 44 },
    masse: [{ m: 'h', a: [0, 10], b: [10, 10], t: '1 cm = 10 mm', s: 1 }, { m: 'v', a: [0, 0], b: [0, 10], t: '1 cm = 10 mm', s: -1 }, { m: 'v', a: [10, 0], b: [10, 1], t: '1 mm', s: 1 }],
  });
}
export const platte = (l: number, b: number) => zeichne('Blechplatte', l, b, {
  formen: [{ w: recht(0, 0, l, b), f: 'blech' }], masse: [{ m: 'h', a: [0, 0], b: [l, 0], t: `${l}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, b], t: `${b}`, s: -1 }], maxH: 200,
});

// ---------- Geradlinig begrenzte Flächen ----------
export const quadrat = (l: number) => zeichne('Querschnitt eines Stabs', l, l, {
  formen: [{ w: recht(0, 0, l, l), f: 'schnitt' }], maxH: 200, rand: { o: 66, r: 70 },
  masse: [{ m: 'h', a: [0, 0], b: [l, 0], t: `l = ${l}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, l], t: `l = ${l}`, s: -1 }, { m: 's', a: [0, 0], b: [l, l], t: 'e = ?', ab: 0.01 }],
});
/** Raute oder Parallelogramm: Seite l unten, Breite b rechtwinklig dazu, schräge Seite c mit Versatz v. */
export const schief = (l: number, b: number, v: number, c: number) => zeichne('Viereck mit schrägen Seiten', l + v, b, {
  formen: [{ w: poly([0, 0], [l, 0], [l + v, b], [v, b]), f: 'blech' }], maxH: 190,
  masse: [{ m: 'h', a: [0, 0], b: [l, 0], t: `${l}`, s: -1 }, { m: 'v', a: [l, 0], b: [l + v, b], t: `b = ${b}`, s: 1 }, { m: 's', a: [0, 0], b: [v, b], t: `${c}`, ab: 30 }],
  rand: { l: 60, r: 70, o: 30 },
});
export function trapez(l1: number, l2: number, b: number, o: { lm?: boolean; l2?: string } = {}): S {
  const d = (l1 - l2) / 2;
  return zeichne('Trapez', l1, b, {
    formen: [{ w: poly([0, 0], [l1, 0], [l1 - d, b], [d, b]), f: 'blech' }], maxH: 190,
    linien: o.lm ? [[[d / 2, b / 2], [l1 - d / 2, b / 2]]] : [], texte: o.lm ? [A([l1 / 2, b / 2 + b * 0.12], 'l_m')] : [],
    masse: [{ m: 'h', a: [0, 0], b: [l1, 0], t: `l_1 = ${l1}`, s: -1 }, { m: 'h', a: [d, b], b: [l1 - d, b], t: o.l2 ?? `l_2 = ${l2}`, s: 1 }, { m: 'v', a: [0, 0], b: [d, b], t: `b = ${b}`, s: -1 }],
  });
}
export function tausch(a: number, b: number): S {
  const l = (a * a) / b, g = a * 0.9, h = Math.max(a, b);
  return zeichne('Zwei Stabquerschnitte', a + g + l, h, {
    formen: [{ w: recht(0, 0, a, a), f: 'schnitt' }, { w: recht(a + g, 0, a + g + l, b), f: 'schnitt' }], maxH: 170, maxW: 470,
    masse: [{ m: 'h', a: [0, 0], b: [a, 0], t: `${a}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, a], t: `${a}`, s: -1 }, { m: 'h', a: [a + g, 0], b: [a + g + l, 0], t: 'l = ?', s: -1 }, { m: 'v', a: [a + g + l, 0], b: [a + g + l, b], t: `b = ${b}`, s: 1 }],
  });
}
export function dreieck(l: number): S {
  const h = (l * Math.sqrt(3)) / 2;
  return zeichne('Dreieck mit drei gleichen Seiten', l, h, {
    formen: [{ w: poly([0, 0], [l, 0], [l / 2, h]), f: 'schnitt' }], maxH: 210,
    masse: [{ m: 'h', a: [0, 0], b: [l, 0], t: `l = ${l}`, s: -1 }, { m: 'v', a: [l, 0], b: [l / 2, h], t: 'h = ?', s: 1 }],
  });
}

// ---------- Vielecke ----------
/** Sechskant mit waagrechter Schlüsselweite. Umkreis = Rundstahl vor dem Fräsen (schmale Linie, Strich-Zweipunkt). */
export function sechskant(sw: number, o: { SW?: string; D?: string; t?: string; l?: string } = {}): S {
  const D = sw / Math.cos(rad(30)), c: P = [D / 2, D / 2], e = [0, 1, 2, 3, 4, 5].map((i) => auf(c, D / 2, 60 * i + 30));
  const m: Mass[] = [];
  if (o.SW) m.push({ m: 'h', a: e[3], b: e[5], t: o.SW, s: -1 });
  if (o.D) m.push({ m: 'v', a: [D / 2, 0], b: [D / 2, D], t: o.D, s: -1 });
  if (o.t) m.push({ m: 'h', a: [D / 2 + sw / 2, e[0][1]], b: [D, D / 2], t: o.t, s: 1 });
  return zeichne('Sechskant im Rundstahl', D, D, {
    formen: [{ kreis: [c[0], c[1], D / 2], f: 'ohne', duenn: true, strich: true }, { w: poly(...e), f: 'schnitt' }], mitte: kreuz(c, D / 2), maxH: 230, masse: m, rand: { r: 110 },
  });
}
export function vieleck(n: number, D: number, o: { l?: string; d?: string } = {}): S {
  const c: P = [D / 2, D / 2], st = n % 2 ? 90 : 90 + 180 / n, e = Array.from({ length: n }, (_, i) => auf(c, D / 2, st + (i * 360) / n));
  const u = (D / 2) * Math.cos(PI / n), yu = Math.min(...e.map((p) => p[1])), q = e.filter((p) => p[1] < yu + 1e-6).sort((a, b) => a[0] - b[0]);
  // d steht rechtwinklig auf einer Seite: die Richtung nahe bei 40° nehmen (nicht auf der Mittellinie)
  const w = Array.from({ length: n }, (_, i) => (((st + 180 / n + (i * 360) / n) % 360) + 360) % 360).sort((a, b) => Math.abs(a - 40) - Math.abs(b - 40))[0];
  return zeichne('Regelmässiges Vieleck', D, D, {
    formen: [{ kreis: [c[0], c[1], D / 2], f: 'ohne', duenn: true, strich: true }, { w: poly(...e), f: 'blech' }, { kreis: [c[0], c[1], u], f: 'ohne', duenn: true, strich: true }], mitte: kreuz(c, D / 2), maxH: 240,
    masse: [{ m: 'v', a: [D / 2, 0], b: [D / 2, D], t: `D = ${D}`, s: -1 }, { m: 'd', c, r: u, w, t: o.d ?? 'd = ?', lang: 46 }, { m: 'h', a: q[0], b: q[1], t: o.l ?? 'l = ?', s: -1 }],
    rand: { r: 150, o: 44 },
  });
}

// ---------- Kreis, Kreisring, Ellipse ----------
export const kreis = (d: number | null, t: string, f: Fuell = 'schnitt') => {
  const D = d ?? 50, c: P = [D / 2, D / 2];
  return zeichne('Kreisfläche', D, D, { formen: [{ kreis: [D / 2, D / 2, D / 2], f }], mitte: kreuz(c, D / 2), maxH: 190, masse: [{ m: 'h', a: [0, D / 2], b: [D, D / 2], t, s: -1 }], rand: { l: 60, r: 60 } });
};
export const ring = (D: number, d: number) => zeichne('Rohrquerschnitt', D, D, {
  formen: [{ kreis: [D / 2, D / 2, D / 2], f: 'schnitt' }, { kreis: [D / 2, D / 2, d / 2], f: 'loch' }], mitte: kreuz([D / 2, D / 2], D / 2), maxH: 210,
  masse: [{ m: 'v', a: [D / 2, 0], b: [D / 2, D], t: `⌀${D}`, s: -1 }, { m: 'd', c: [D / 2, D / 2], r: d / 2, w: 40, t: `⌀${d}`, lang: ((D - d) / 2) * (210 / D) + 24 }],
  rand: { r: 130 },
});
export const ellipse = (D: number, d: number) => zeichne('Mannloch', D, d, {
  formen: [{ ell: [D / 2, d / 2, D / 2, d / 2], f: 'blech' }], mitte: [[[0, d / 2], [D, d / 2]], [[D / 2, 0], [D / 2, d]]], maxH: 200, maxW: 330,
  masse: [{ m: 'h', a: [0, d / 2], b: [D, d / 2], t: `D = ${D}`, s: -1 }, { m: 'v', a: [D / 2, 0], b: [D / 2, d], t: `d = ${d}`, s: -1 }],
});
/** Ein Rohr verzweigt sich auf n gleiche Rohre: freie Querschnitte im gleichen Massstab. */
export function verzweigung(D: number, n: number): S {
  const d = D / Math.sqrt(n), g = D * 0.35, gg = D * 0.5, w = D + gg + n * d + (n - 1) * g * 0.4, m: Mass[] = [{ m: 'h', a: [0, D / 2], b: [D, D / 2], t: `⌀${String(D).replace('.', ',')}`, s: -1 }];
  const formen: Form[] = [{ kreis: [D / 2, D / 2, D / 2], f: 'blech' }];
  const mitte = kreuz([D / 2, D / 2], D / 2);
  for (let i = 0; i < n; i++) {
    const x = D + gg + d / 2 + i * (d + g * 0.4);
    formen.push({ kreis: [x, D / 2, d / 2], f: 'blech' });
    mitte.push([[x, D / 2 - d / 2], [x, D / 2 + d / 2]], [[x - d / 2, D / 2], [x + d / 2, D / 2]]);
    if (i === 0) m.push({ m: 'h', a: [x - d / 2, D / 2], b: [x + d / 2, D / 2], t: 'd = ?', s: -1 });
  }
  return zeichne('Freie Querschnitte der Rohre', w, D, { formen, mitte, masse: m, maxW: 560, maxH: 170, rand: { l: 30, r: 30 } });
}

// ---------- Kreisausschnitt und Kreisabschnitt ----------
/** Ausschnitt oder Abschnitt mit Radius r, Winkel a (Grad), Öffnung nach oben. */
export function bogen(art: 'ausschnitt' | 'abschnitt', r: number, a: number, o: { l?: string; b?: string; lB?: boolean } = {}): S {
  const c: P = [r, r], p = auf(c, r, 90 - a / 2), q = auf(c, r, 90 + a / 2), g = a > 180 ? 1 : 0;
  const w: Cmd[] = art === 'ausschnitt' ? [['M', ...c], ['L', ...p], ['A', r, g, 1, ...q], ['Z']] : [['M', ...p], ['A', r, g, 1, ...q], ['Z']];
  // Abschnitt: Die Masszahl steht unter der Sehne, sonst darüber (nie auf der Kante)
  const hs = 125 * Math.cos(rad(a / 2)), ab = art === 'abschnitt';
  const m: Mass[] = [{ m: 'w', c, R: ab ? Math.min(34, hs - 6) : 62, ...(ab ? { tr: hs >= 69 ? 53 : hs + 19 } : {}), von: 90 - a / 2, bis: 90 + a / 2, t: `${a}°` }, { m: 'r', c, r, w: art === 'ausschnitt' ? -35 : -30, t: `R${String(r).replace('.', ',')}`, lang: 22 }];
  if (o.l) m.push({ m: 'h', a: q, b: p, t: o.l, s: 1 });
  if (o.b) m.push({ m: 'v', a: q, b: [r, 2 * r], t: o.b, s: -1 });
  return zeichne('Teil einer Kreisfläche', 2 * r, 2 * r, {
    formen: [{ kreis: [r, r, r], f: 'ohne', duenn: true, strich: true }, { w, f: 'blech' }], mitte: kreuz(c, r), maxH: 250, masse: m, rand: { r: 110, l: 66, o: o.lB ? 34 : undefined },
    linien: art === 'abschnitt' ? [[c, p], [c, q]] : [], texte: o.lB ? [A(auf(c, r * 1.16, 90 - a * 0.28), 'l_B', { fill: C.L, 'text-anchor': 'start' })] : [],
  });
}
export function ringstueck(R: number, r: number, a: number): S {
  const w = 2 * R * Math.sin(rad(a / 2)), c: P = [w / 2, 0], A1 = 90 - a / 2, A2 = 90 + a / 2;
  const p = [auf(c, R, A1), auf(c, R, A2), auf(c, r, A2), auf(c, r, A1)];
  return zeichne('Abdeckblech', w, R, {
    formen: [{ w: [['M', ...p[0]], ['A', R, 0, 1, ...p[1]], ['L', ...p[2]], ['A', r, 0, 0, ...p[3]], ['Z']], f: 'blech' }],
    linien: [[c, p[3]], [c, p[2]]], mitte: [[c, [c[0], R]]], maxH: 250, maxW: 420,
    masse: [{ m: 'w', c, R: 120, von: A1, bis: A2, t: `${a}°` }, { m: 'r', c, r: R, w: 90 + a * 0.3, t: `R${R}`, lang: 26 }, { m: 'r', c, r, w: 90 - a * 0.25, t: `R${r}`, lang: 44, zurueck: true }],
    rand: { l: 60, r: 60, o: 56, u: 64 },
  });
}

// ---------- Zusammengesetzte Flächen ----------
export interface Trichter { B: number; b: number; H: number; h1: number; h3: number }
export function trichter(p: Trichter, teile = false): S {
  const { B, b, H, h1, h3 } = p, d = (B - b) / 2;
  return zeichne('Blechzuschnitt', B, H, {
    formen: [{ w: poly([d, 0], [d + b, 0], [d + b, h3], [B, H - h1], [B, H], [0, H], [0, H - h1], [d, h3]), f: 'blech' }],
    linien: teile ? [[[0, H - h1], [B, H - h1]], [[d, h3], [d + b, h3]]] : [],
    texte: teile ? [A([B / 2, H - h1 / 2], 'A_1'), A([B / 2, (H - h1 + h3) / 2], 'A_2'), A([B / 2, h3 / 2], 'A_3')] : [],
    mitte: teile ? [] : [[[B / 2, 0], [B / 2, H]]], maxH: 320,
    masse: [{ m: 'h', a: [0, H], b: [B, H], t: `${B}`, s: 1 }, { m: 'h', a: [d, 0], b: [d + b, 0], t: `${b}`, s: -1 }, { m: 'v', a: [d, 0], b: [0, H], t: `${H}`, s: -1 }, { m: 'v', a: [B, H - h1], b: [B, H], t: `${h1}`, s: 1 }, { m: 'v', a: [d + b, 0], b: [d + b, h3], t: `${h3}`, s: 1 }],
  });
}
export interface Lasche { D: number; l: number; d: number; n: number; t: number }
export function lasche(p: Lasche, teile = false): S {
  const { D, l, d, n, t } = p, r = D / 2, W = r + l;
  return zeichne('Lasche', W, D, {
    formen: [{ w: [['M', r, 0], ['L', W, 0], ['L', W, r - n / 2], ['L', W - t, r], ['L', W, r + n / 2], ['L', W, D], ['L', r, D], ['A', r, 0, 1, r, 0], ['Z']], f: 'blech' }, { kreis: [r, r, d / 2], f: 'loch' }, ...(teile ? [{ w: poly([W, r - n / 2], [W, r + n / 2], [W - t, r]), f: 'tafel' as const, strich: true, duenn: true }] : [])],
    linien: teile ? [[[r, 0], [r, r - d / 2]], [[r, r + d / 2], [r, D]]] : [],
    mitte: teile ? [] : [[[0, r], [W, r]], [[r, 0], [r, D]]], maxH: 240,
    texte: teile ? [A([r + l * 0.55, D * 0.91], 'A_1'), A([r * 0.42, D * 0.82], 'A_2'), A([r, r], 'A_3'), { p: [W, r] as P, t: 'A_4', o: { 'text-anchor': 'start', dx: 8 } }] : [],
    masse: teile ? [] : [{ m: 'v', a: [r, 0], b: [r, D], t: `⌀${D}`, s: -1 }, { m: 'h', a: [r, 0], b: [W, 0], t: `${l}`, s: -1 }, { m: 'v', a: [W, r - n / 2], b: [W, r + n / 2], t: `${n}`, s: 1 }, { m: 'h', a: [W - t, r], b: [W, D], t: `${t}`, s: 1 }, { m: 'd', c: [r, r], r: d / 2, w: 122, t: `⌀${d}`, lang: 150 / Math.sin(rad(122)) - (d / 2) * (240 / D) }],
    rand: { l: 90, o: 66, r: 80 },
  });
}
export interface Doppel { B: number; H: number; h: number; x: number }
export function doppelT(p: Doppel, teile = false): S {
  const { B, H, h, x } = p, s = (H - h) / 2, d = (B - x) / 2;
  return zeichne('Querschnitt einer Pleuelstange', B, H, {
    formen: [...(teile ? [{ w: recht(0, 0, B, H), f: 'tafel' as const, duenn: true }] : []), { w: poly([0, 0], [B, 0], [B, s], [B - d, s], [B - d, H - s], [B, H - s], [B, H], [0, H], [0, H - s], [d, H - s], [d, s], [0, s]), f: 'schnitt' }],
    mitte: [[[B / 2, 0], [B / 2, H]]], maxH: 250, texte: teile ? [A([d / 2, H / 2], 'A_2'), A([B - d / 2, H / 2], 'A_2')] : [],
    masse: [{ m: 'h', a: [0, 0], b: [B, 0], t: `${B}`, s: -1 }, { m: 's', a: [d, H / 2], b: [B - d, H / 2], t: 'x', ab: 0.01 }, { m: 'v', a: [B, s], b: [B, H - s], t: `${h}`, s: 1 }, { m: 'v', a: [B, 0], b: [B, H], t: `${H}`, s: 1, st: 2 }],
  });
}
export function winkel(l: number, b: number, s: number, teile = false): S {
  return zeichne('Winkel aus Flachstahl', l, b, {
    formen: [{ w: poly([0, 0], [l, 0], [l, s], [s, s], [s, b], [0, b]), f: 'schnitt' }], maxH: 220,
    linien: teile ? [[[0, s], [s, s]]] : [],
    texte: teile ? [A([l * 0.55, s / 2], 'A_1'), A([s / 2, b * 0.62], 'A_2')] : [],
    masse: [{ m: 'h', a: [0, 0], b: [l, 0], t: `l = ${l}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, b], t: `b = ${b}`, s: -1 }, { m: 'v', a: [l, 0], b: [l, s], t: `s = ${s}`, s: 1 }, { m: 'h', a: [0, b], b: [s, b], t: `s = ${s}`, s: 1 }],
  });
}
export interface Fuehrung { B: number; h1: number; n: number; t: number; H: number; o: number; u: number }
export function fuehrung(p: Fuehrung, teile = false): S {
  const { B, h1, n, t, H, o, u } = p, m = B / 2;
  return zeichne('Querschnitt einer Führung', B, H, {
    formen: [{ w: poly([0, 0], [m - n / 2, 0], [m - n / 2, t], [m + n / 2, t], [m + n / 2, 0], [B, 0], [B, h1], [m + u / 2, h1], [m + o / 2, H], [m - o / 2, H], [m - u / 2, h1], [0, h1]), f: 'schnitt' }], maxH: 210, maxW: 380,
    mitte: teile ? [] : [[[m, t], [m, H]]], linien: teile ? [[[m - u / 2, h1], [m + u / 2, h1]]] : [],
    texte: teile ? [A([m, (t + h1) / 2], 'A_1'), A([m, t / 2], 'A_2'), A([m, (h1 + H) / 2], 'A_3')] : [],
    masse: [{ m: 'h', a: [m - n / 2, 0], b: [m + n / 2, 0], t: `${n}`, s: -1 }, { m: 'h', a: [0, 0], b: [B, 0], t: `${B}`, s: -1, st: 2 }, { m: 'h', a: [m - o / 2, H], b: [m + o / 2, H], t: `${o}`, s: 1 },
      { m: 'v', a: [0, 0], b: [0, h1], t: `${h1}`, s: -1 }, { m: 'v', a: [0, 0], b: [m - o / 2, H], t: `${H}`, s: -1, st: 2 }, { m: 'v', a: [m + n / 2, 0], b: [m + n / 2, t], t: `${t}`, s: 1 }, { m: 's', a: [m - u / 2, h1], b: [m + u / 2, h1], t: `${u}`, ab: -32 }].filter((x) => !(teile && x.m === 's')) as Mass[],
  });
}

// ---------- Verschnitt ----------
export interface Knoten { L: number; B: number; l1: number; l2: number; b2: number }
export function knotenblech(p: Knoten, teile = false): S {
  const { L, B, l1, l2, b2 } = p;
  return zeichne('Blechtafel mit Knotenblech', L, B, {
    formen: [{ w: recht(0, 0, L, B), f: 'tafel' }, { w: poly([0, 0], [l1 + l2, 0], [l1 + l2, b2], [l1, B]), f: 'blech' }], maxW: 430, maxH: 260,
    linien: teile ? [[[l1, 0], [l1, B]]] : [], texte: teile ? [A([l1 * 0.66, B * 0.3], 'A_1'), A([l1 + l2 / 2, B * 0.35], 'A_2'), A([l1 * 0.28, B * 0.75], 'A_V')] : [],
    masse: [{ m: 'h', a: [0, B], b: [L, B], t: `${L}`, s: 1 }, { m: 'h', a: [0, 0], b: [l1, 0], t: `${l1}`, s: -1 }, { m: 'h', a: [l1, 0], b: [l1 + l2, 0], t: `${l2}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, B], t: `${B}`, s: -1 }, { m: 'v', a: [l1 + l2, 0], b: [l1 + l2, b2], t: `${b2}`, s: 1 }],
  });
}
export interface Streifen { d: number; e: number; a: number }
export function streifen(p: Streifen, feld = false): S {
  const { d, e, a } = p, V = d + e, B = d + 2 * a, n = 4, W = n * V + e, y = B / 2, x = (i: number) => e + d / 2 + i * V;
  return zeichne('Blechstreifen mit runden Scheiben', W, B, {
    formen: [{ w: recht(0, 0, W, B), f: 'tafel' }, ...(feld ? [{ w: recht(x(1) - V / 2, 0, x(1) + V / 2, B), f: 'ohne' as const, duenn: true, strich: true }] : []), ...[0, 1, 2, 3].map((i): Form => ({ kreis: [x(i), y, d / 2], f: 'blech' }))],
    mitte: [0, 1, 2, 3].map((i): [P, P] => [[x(i), y - d / 2], [x(i), y + d / 2]]), maxW: 500,
    masse: [{ m: 'h', a: [x(0), y], b: [x(1), y], t: 'V = ?', s: 1 }, { m: 'h', a: [x(1) + d / 2, y], b: [x(2) - d / 2, y], t: `e = ${p.e}`, s: -1, vorn: true }, { m: 'h', a: [x(3) - d / 2, y], b: [x(3) + d / 2, y], t: `⌀${d}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, B], t: 'B = ?', s: -1 }, { m: 'v', a: [x(3), B - a], b: [W, B], t: `a = ${a}`, s: 1, vorn: true }],
    rand: { l: 60, r: 60 },
  });
}
/** Oben offener Behälter: Ansicht von vorne, Öffnung als schmale Ellipse angedeutet. */
export function behaelter(d: number, h: number): S {
  const k = Math.min(220 / h, 260 / d), w = d * k, H = h * k, x = 320 - w / 2, y = 44, e = Math.min(20, w * 0.11), s = neu(Math.round(H + 130), 'Behälter');
  const a = { stroke: C.INK, 'stroke-width': LB.breit };
  s.append(el('path', { d: `M${x},${y} V${y + H} A${w / 2},${e} 0 0 0 ${x + w},${y + H} V${y}`, fill: '#c4dbf3', ...a }));
  s.append(el('ellipse', { cx: 320, cy: y, rx: w / 2, ry: e, fill: '#8fa9c4', ...a }));
  mittellinie(s, 320, y - e - 10, 320, y + H + e + 10);
  const g = el('g'), q = g as unknown as S, yb = y + H + e + 40;
  for (const xx of [x, x + w]) line(q, xx, y + H, xx, yb + 6);
  massLinie(s, g, x, yb, x + w, yb, `⌀${d}`);
  for (const yy of [y, y + H]) line(q, x, yy, x - 40, yy);
  massLinie(s, g, x - 34, y + H, x - 34, y, `${h}`);
  s.append(g);
  return s;
}
/** Abwicklung des Behälters: Mantel als Rechteck, Boden als Kreis. */
export const abwicklung = (d: number, h: number) => {
  const l = PI * d, g = d * 0.2, W = l + g + d, H = Math.max(h, d);
  return zeichne('Abwicklung', W, H, {
    formen: [{ w: recht(0, 0, l, h), f: 'blech' }, { kreis: [l + g + d / 2, d / 2, d / 2], f: 'blech' }], maxW: 500,
    mitte: kreuz([l + g + d / 2, d / 2], d / 2), texte: [A([l / 2, h / 2], 'Mantel A_M'), { p: [l + g + d * 0.5, d * 0.68], t: 'Boden', o: HALO }],
    masse: [{ m: 'h', a: [0, 0], b: [l, 0], t: `π · ${d}`, s: -1 }, { m: 'v', a: [0, 0], b: [0, h], t: `${h}`, s: -1 }, { m: 'h', a: [l + g, d / 2], b: [l + g + d, d / 2], t: `⌀${d}`, s: -1 }],
  });
};
/** Zwei Balken: gleiche Werkstückfläche, einmal Zuschlag, einmal Verschnitt. Prozentzahlen nur in der Lösung. */
export function balken(p: number, loes = false): S {
  const s = neu(loes ? 300 : 250, 'Zwei Blechbedarfe'), w = 300, x = 30;
  const reihe = (y: number, name: string, f: number, tW: string, tV: string) => {
    const v = w * f;
    txt(s, x, y - 12, name, { 'font-size': FS, 'font-weight': 600 });
    s.append(el('rect', { x, y, width: w, height: 52, fill: '#c4dbf3', stroke: C.INK, 'stroke-width': LB.breit }));
    s.append(el('rect', { x: x + w, y, width: v, height: 52, fill: '#e3e6ea', stroke: C.INK, 'stroke-width': LB.breit }));
    txt(s, x + w / 2, y + 33, tW, { 'font-size': FS, 'font-weight': 600, 'text-anchor': 'middle' });
    txt(s, x + w + v + 10, y + 33, tV, { 'font-size': FS, 'font-weight': 600 });
  };
  const a = p / 100;
  if (loes) {
    reihe(52, `A: Zuschlag ${p} %`, a, 'A_W = 100 %', `+ ${p} %`);
    reihe(170, `B: Verschnitt ${p} %`, a / (1 - a), `A_W = ${100 - p} %`, `${p} %`);
    txt(s, x, 268, 'B: Der ganze Balken ist A_Ges = 100 %.', { 'font-size': FS });
  } else {
    reihe(52, `A: Zuschlag ${p} % auf A_W`, 0.3, 'A_W', 'Zuschlag');
    reihe(160, `B: Verschnitt ${p} % von A_Ges`, 0.3, 'A_W', 'A_V');
  }
  return s;
}
export function tafel(AGes: number, AW: number, o: { p?: string } = {}): S {
  const s = neu(250, 'Blechtafel'), w = 400, h = 190, f = AW / AGes;
  s.append(el('rect', { x: 120, y: 30, width: w, height: h, fill: '#e3e6ea', stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: 120, y: 30, width: w * f, height: h, fill: '#c4dbf3', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, 120 + (w * f) / 2, 118, 'A_W', { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle' });
  txt(s, 120 + (w * f) / 2, 150, `${AW} dm²`, { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, 120 + w * f + (w * (1 - f)) / 2, 118, 'A_V', { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle' });
  if (o.p) txt(s, 120 + w * f + (w * (1 - f)) / 2, 150, o.p, { 'font-size': FS, 'text-anchor': 'middle' });
  return s;
}
export interface Schachtel { l1: number; l2: number; b: number; n: number }
/** Trapeze im Streifen: oben alle gleich, unten jedes zweite gewendet. */
export function schachteln(p: Schachtel, loes?: [string, string]): S {
  const { l1, l2, b, n } = p, lm = (l1 + l2) / 2, d = (l1 - l2) / 2, La = n * l1, Lb = (n - 1) * lm + l1, y2 = 0, y1 = b * 1.35;
  const tr = (x: number, y: number, um: boolean): Form => ({ f: 'blech', w: um ? poly([x + d, y], [x + l1 - d, y], [x + l1, y + b], [x, y + b]) : poly([x, y], [x + l1, y], [x + l1 - d, y + b], [x + d, y + b]) });
  const i = [...Array(n).keys()];
  return zeichne('Trapeze im Blechstreifen', La, y1 + b, {
    formen: [{ w: recht(0, y1, La, y1 + b), f: 'tafel' }, ...i.map((q) => tr(q * l1, y1, false)), { w: recht(0, y2, Lb, y2 + b), f: 'tafel' }, ...i.map((q) => tr(q * lm, y2, q % 2 === 1))],
    maxW: 520, maxH: 250,
    masse: [{ m: 'h', a: [0, y1 + b], b: [La, y1 + b], t: loes?.[0] ?? 'Streifen A: L_A = ?', s: 1 }, { m: 'h', a: [0, 0], b: [Lb, 0], t: loes?.[1] ?? 'Streifen B: L_B = ?', s: -1 }, { m: 'v', a: [0, 0], b: [0, b], t: `${b}`, s: -1 }],
  });
}
export const einTrapez = (p: Schachtel) => trapez(p.l1, p.l2, p.b);
