// Bausteine für die Bild-Erklärungen Riemen und Ketten: Trum und Auflage gelb zeigen, Laufrichtung, Tafeln.
// Die Lage der Scheiben entspricht genau den Funktionen in bilder.ts (trieb, massstab, kettentrieb, profil …).
import { C, blatt, el, geschw, kraft, line, mittellinie, ref, resultierende, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { TriebO } from './bilder';

export type S = SVGSVGElement;
type P = [number, number];
const PI = Math.PI;
export const GELB = '#ffd84d', ROT = '#c62828', FS = 21;
const n1 = (x: number) => x.toFixed(1);

/** Breiter gelber Strich: färbt nur die hellen Stellen, die Zeichnung bleibt sichtbar. */
export const halo = (s: S, d: string, w = 20) => s.append(el('path', { d, fill: 'none', stroke: GELB, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'mix-blend-mode:multiply' }));
/** Rechteck gelb tönen und umranden. */
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild => dazu(b, (s) => r.forEach(([x, y, width, height]) =>
  s.append(el('rect', { x, y, width, height, rx: 5, fill: '#fff0a8', style: 'mix-blend-mode:multiply', stroke: '#e0b400', 'stroke-width': 2.5 }))));
export const ring = (b: Bild, x: number, y: number, rx: number, ry = rx): Bild => dazu(b, (s) => s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })));
export const wort = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...o });
export const marke = (s: S, x: number, y: number, gut: boolean, k = 1) => s.append(el('path', {
  d: gut ? `M${x - 9 * k},${y} L${x - 3 * k},${y + 7 * k} L${x + 10 * k},${y - 8 * k}` : `M${x - 8 * k},${y - 8 * k} L${x + 8 * k},${y + 8 * k} M${x + 8 * k},${y - 8 * k} L${x - 8 * k},${y + 8 * k}`,
  fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 4.5, 'stroke-linecap': 'round',
}));

// ---------- Riementrieb ----------
interface Rad { x: number; y: number; r: number; s: 1 | -1 }
/** Scheiben wie in B.trieb: [Scheibe 1, (Rolle), Scheibe 2] in Laufrichtung des Uhrzeigersinns. */
export function lage(o: TriebO = {}) {
  const { r1 = 45, r2 = 90, x1 = 180, x2 = 450, h = 300 } = o, cy = h / 2, f = 3.5;
  const a: Rad = { x: x1, y: cy, r: r1 + f, s: 1 }, b: Rad = { x: x2, y: cy, r: r2 + f, s: o.gekreuzt ? -1 : 1 };
  const t = (r1 + 52) / (x2 - x1), yl = r1 + (r2 - r1) * t, ro = 19;
  const q: Rad = { x: x1 + r1 + 52, y: o.rolle === 'unten' ? cy + yl - 33 + ro : cy - yl + 33 - ro, r: ro + f, s: -1 };
  const R = o.rolle === 'oben' ? [a, q, b] : o.rolle === 'unten' ? [a, b, q] : [a, b];
  return { R, w: B.bahn(R), ib: o.rolle === 'oben' ? 2 : 1, cy, q };
}
const p2 = (a: P) => `${n1(a[0])},${n1(a[1])}`;
/** Ein ganzes Trum gelb (mit Spannrolle: beide Teilstücke). */
export const trum = (b: Bild, o: TriebO, was: 'oben' | 'unten'): Bild => dazu(b, (s) => {
  const { R, w, ib } = lage(o), N = R.length;
  for (let i = was === 'oben' ? 0 : ib; i < (was === 'oben' ? ib : N); i++) halo(s, `M${p2(w.aus[i])}L${p2(w.ein[(i + 1) % N])}`);
});
/** Das Stück, auf dem der Riemen auf Scheibe 1 oder 2 aufliegt, gelb. */
export const auflage = (b: Bild, o: TriebO, ...i: (1 | 2)[]): Bild => dazu(b, (s) => {
  const { R, w, ib } = lage(o);
  for (const k of i) { const j = k === 1 ? 0 : ib, q = R[j]; halo(s, `M${p2(w.ein[j])}A${q.r},${q.r} 0 ${w.winkel[j] > PI ? 1 : 0} ${q.s > 0 ? 1 : 0} ${p2(w.aus[j])}`); }
});
/** Umschlingungswinkel in Grad an Scheibe 1 oder 2. */
export const alpha = (o: TriebO, i: 1 | 2) => { const { w, ib } = lage(o); return (w.winkel[i === 1 ? 0 : ib] * 180) / PI; };
/** Orange Pfeile innen an den Trumen: So läuft der Riemen. */
export const lauf = (b: Bild, o: TriebO, welche: ('oben' | 'unten')[] = ['oben', 'unten']): Bild => dazu(b, (s) => {
  const { R, w, ib } = lage(o), N = R.length, cw = o.cw ?? true;
  for (const t of welche) {
    const i = t === 'oben' ? (o.rolle === 'oben' ? 1 : 0) : o.rolle === 'unten' ? 1 : ib, A = w.aus[i], E = w.ein[(i + 1) % N];
    const L = Math.hypot(E[0] - A[0], E[1] - A[1]), u: P = [(E[0] - A[0]) / L, (E[1] - A[1]) / L], n: P = [-u[1] * 17, u[0] * 17], m = o.gekreuzt ? 0.25 : 0.5;
    const q = (v: number): P => [A[0] + u[0] * (L * m + v) + n[0], A[1] + u[1] * (L * m + v) + n[1]], a = q(cw ? -32 : 32), e = q(cw ? 32 : -32);
    geschw(s, a[0], a[1], e[0], e[1]);
  }
});
/** Zugkräfte der zwei Trume auf Scheibe 1, Pfeile entlang der Trume. */
export const trumKraft = (b: Bild, o: TriebO, oben: number, unten: number): Bild => dazu(b, (s) => {
  const { w, ib } = lage(o), N = w.aus.length, zug = (A: P, E: P, F: number) => { const L = Math.hypot(E[0] - A[0], E[1] - A[1]); kraft(s, A[0], A[1], A[0] + ((E[0] - A[0]) / L) * F, A[1] + ((E[1] - A[1]) / L) * F); };
  if (oben) zug(w.aus[0], w.ein[1], oben);
  if (unten) zug(w.ein[0], w.aus[N - 1 === ib ? ib : N - 1], unten);
});

/** Zwei gleiche Scheiben, das lose Trum hängt durch: oben legt es sich weiter um, unten hängt es weg. */
export const leertrumLage = (oben: boolean): Bild => () => {
  const s = blatt(300, `Leertrum ${oben ? 'oben' : 'unten'}, es hängt durch`), r = 55, cy = 135, x1 = 160, x2 = 480, d = ((oben ? 14 : 16) * PI) / 180, tm = '#6b4a35';
  const pt = (x: number, w: number): P => [x + r * Math.cos(w), cy + r * Math.sin(w)];
  for (const x of [x1, x2]) { s.append(el('circle', { cx: x, cy, r: r - 3, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: x, cy, r: 13, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.6 })); mittellinie(s, x - r - 12, cy, x + r + 12, cy); mittellinie(s, x, cy - r - 12, x, cy + r + 12); }
  // loses Trum: tangential an beide Scheiben, dazwischen eine Kurve
  const y = oben ? -PI / 2 : PI / 2, A = pt(x1, y + d), E = pt(x2, y - d), k: P = [(x1 + x2) / 2, A[1] + Math.tan(d) * ((x2 - x1) / 2 - (oben ? 1 : -1) * r * Math.sin(d))];
  const G1: P = [x1, cy + (oben ? r : -r)], G2: P = [x2, G1[1]];
  const dd = `M${p2(A)}Q${p2(k)} ${p2(E)}A${r},${r} 0 ${oben ? 1 : 0} ${oben ? 1 : 0} ${p2(G2)}L${p2(G1)}A${r},${r} 0 ${oben ? 1 : 0} ${oben ? 1 : 0} ${p2(A)}`;
  for (const [f, b] of [[C.INK, 8.6], [tm, 6]] as const) s.append(el('path', { d: dd, fill: 'none', stroke: f, 'stroke-width': b, 'stroke-linejoin': 'round' }));
  halo(s, `M${p2(E)}A${r},${r} 0 ${oben ? 1 : 0} ${oben ? 1 : 0} ${p2(G2)}`); halo(s, `M${p2(G1)}A${r},${r} 0 ${oben ? 1 : 0} ${oben ? 1 : 0} ${p2(A)}`);
  wort(s, 320, oben ? 66 : 270, 'Leertrum hängt durch', { 'font-weight': 600 });
  wort(s, 320, oben ? 232 : 62, 'Zugtrum gespannt', { 'font-weight': 600 });
  return s;
};

// ---------- Riemen auf der Scheibe (B.reibung): Mitte (280|160), Berührung von oben gegen den Uhrzeigersinn bis 120° ----------
const RX = 280, RY = 160, RR = 78, W0 = -90, W1 = -240;
const rp = (g: number, r: number): P => [RX + r * Math.cos((g * PI) / 180), RY + r * Math.sin((g * PI) / 180)];
export const beruehrung = (b: Bild): Bild => dazu(b, (s) => halo(s, `M${p2(rp(W0, RR + 1))}A${RR + 1},${RR + 1} 0 0 0 ${p2(rp(W1, RR + 1))}`, 16));
/** Tropfen zwischen Riemen und Scheibe. */
export const oel = (b: Bild): Bild => dazu(b, (s) => { for (let g = W0 - 8; g > W1; g -= 16) { const [x, y] = rp(g, RR); s.append(el('circle', { cx: n1(x), cy: n1(y), r: 5, fill: '#e8a317', stroke: '#7a5200', 'stroke-width': 1.2 })); } });
/** Viele kleine Normalkräfte über die ganze Auflage. */
export const druck = (b: Bild, len = 34): Bild => dazu(b, (s) => { for (const g of [-105, -130, -180, -215, -232]) { const a = rp(g, RR + 8 + len), e = rp(g, RR + 7); kraft(s, a[0], a[1], e[0], e[1]); } });

// ---------- Keil in der Rille (B.keilkraft) ----------
const T19 = Math.tan((19 * PI) / 180);
/** Flanken der Rille gelb, dort wo der Riemen anliegt. x = Mitte der Rille, k = Massstab. */
export const flanken = (b: Bild, x: number, k = 1.25, yo = 78): Bild => dazu(b, (s) => { for (const v of [-1, 1]) halo(s, `M${n1(x + v * 50 * k)},${yo}L${n1(x + v * (50 * k - 69 * k * T19))},${n1(yo + 69 * k)}`, 14); });
/** Kräfte am Keil gross, ohne Rille: F wird in F_N1 und F_N2 zerlegt. Gelb das halbe Dreieck mit F : 2 und β : 2. */
export const keilPlan = (o: { F?: string; FN?: string; w?: string } = {}): Bild => () => {
  const s = blatt(290, 'Kräfte am Keil: F und die zwei Normalkräfte'), c: P = [320, 56], F = 180, N = F / 2 / Math.sin((19 * PI) / 180), dx = N * Math.cos((19 * PI) / 180), my = c[1] + F / 2, R = 96;
  s.append(el('polygon', { points: `${p2(c)} ${p2([c[0] + dx, my])} ${p2([c[0], my])}`, fill: '#ffe98a' }));
  for (const k of [-1, 1]) line(s, c[0] + k * dx, my, c[0], c[1] + F, { stroke: C.F, 'stroke-dasharray': '5 4' });
  line(s, c[0], my, c[0] + dx, my, { stroke: C.INK, 'stroke-width': 1.4 });
  const t: P = [c[0] + dx, my];
  s.append(el('path', { d: `M${p2([t[0] - R, t[1]])}A${R},${R} 0 0 1 ${p2([t[0] - R * Math.cos((19 * PI) / 180), t[1] - R * Math.sin((19 * PI) / 180)])}`, fill: 'none', stroke: C.L, 'stroke-width': 2 }));
  for (const k of [-1, 1]) kraft(s, c[0], c[1], c[0] + k * dx, my);
  kraft(s, c[0], c[1], c[0], c[1] + F);
  wort(s, 150, 78, 'F_N1', { fill: C.F, 'font-weight': 600 }); wort(s, 490, 78, o.FN ?? 'F_N2', { fill: C.F, 'font-weight': 600 });
  wort(s, 270, 124, 'F : 2', { fill: C.F, 'font-weight': 600 }); wort(s, c[0], 266, o.F ?? 'F', { fill: C.F, 'font-weight': 600 });
  wort(s, t[0] - R - 34, my - 8, o.w ?? 'β : 2', { fill: C.L, 'font-weight': 600 });
  return s;
};

// ---------- Riemenprofile (B.profil): Was ist das Merkmal? ----------
export const profilMerkmal = (a: B.Profil): Bild => {
  const b: Bild = () => B.profil(a);
  if (a === 'flach') return feld(b, [55, 94, 220, 54]);
  if (a === 'rund') return ring(b, 165, 125, 52);
  if (a === 'keil') return dazu(b, (s) => { for (const v of [-1, 1]) halo(s, `M${165 + v * 62},80L${165 + v * (62 - 92 * Math.tan(PI / 9))},172`, 16); });
  if (a === 'verbund') return feld(b, [52, 98, 226, 70]);
  if (a === 'polyv') return feld(b, [52, 98, 226, 36]);
  return feld(b, [312, 116, 286, 40]);
};
export const profilSeite = (a: B.Profil): Bild => feld(() => B.profil(a), a === 'flach' ? [312, 96, 290, 50] : a === 'rund' ? [312, 80, 290, 90] : a === 'keil' ? [312, 72, 290, 108] : a === 'verbund' ? [312, 72, 290, 98] : a === 'polyv' ? [312, 72, 290, 64] : [312, 116, 286, 40]);

// ---------- Massstäblicher Trieb (B.massstab) ----------
export function massLage(d1: number, d2: number, a: number) {
  const k = Math.min(0.62, 430 / (a + d2 / 2 + d1 / 2)), r1 = (d1 / 2) * k, r2 = (d2 / 2) * k, L = a * k, x1 = 330 - (L + r2 - r1) / 2;
  return { r1, r2, L, x1, x2: x1 + L, cy: Math.max(300, 2 * r2 + 130) / 2, h: Math.max(300, 2 * r2 + 130) };
}
/** Hilfsdreieck: Achsabstand a, Radienunterschied (d_2 − d_1) : 2 und der Winkel β. */
export const hilfsdreieck = (b: Bild, d1: number, d2: number, a: number): Bild => dazu(b, (s) => {
  const { r1, r2, L, x1, x2, cy } = massLage(d1, d2, a), g = Math.asin((r2 - r1) / L), k: P = [x2 - (r2 - r1) * Math.sin(g), cy - (r2 - r1) * Math.cos(g)];
  s.append(el('polygon', { points: `${n1(x1)},${cy} ${n1(x2)},${cy} ${p2(k)}`, fill: GELB, stroke: C.INK, 'stroke-width': 2, style: 'mix-blend-mode:multiply' }));
  const R = Math.min(110, L * 0.6);
  s.append(el('path', { d: `M${n1(x1 + R)},${cy}A${n1(R)},${n1(R)} 0 0 0 ${n1(x1 + R * Math.cos(g))},${n1(cy - R * Math.sin(g))}`, fill: 'none', stroke: C.L, 'stroke-width': 2.2 }));
  wort(s, x1 + R - 8, cy + 26, 'β', { fill: C.L, 'font-weight': 700 });
  txt(s, x1 - 40, 30, '(d_2 − d_1) : 2', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  const z: P = [(x2 + k[0]) / 2, (cy + k[1]) / 2];
  line(s, x1 + 106, 32, z[0], z[1], { stroke: C.L, 'stroke-width': 1.4 }); s.append(el('circle', { cx: n1(z[0]), cy: n1(z[1]), r: 4, fill: C.L }));
});
export const massAuflage = (b: Bild, d1: number, d2: number, a: number, ...i: (1 | 2)[]): Bild => { const m = massLage(d1, d2, a); return auflage(b, { r1: m.r1, r2: m.r2, x1: m.x1, x2: m.x2, h: m.h }, ...i); };
export const massTrume = (b: Bild, d1: number, d2: number, a: number): Bild => { const m = massLage(d1, d2, a), o = { r1: m.r1, r2: m.r2, x1: m.x1, x2: m.x2, h: m.h }; return trum(trum(b, o, 'oben'), o, 'unten'); };

// ---------- Kettentrieb (B.kettentrieb) und Zahnriemen: gleiche Lage wie dort ----------
function loese(R: (x2: number) => Rad[], len: number) {
  let a = 200, b = 620;
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (B.bahn(R(m)).laenge < len) a = m; else b = m; }
  return R(a);
}
export function kettenLage(spanner?: 'oben' | 'unten') {
  const t = 22, rz = (z: number) => (z * t) / (2 * PI), cy = 150;
  const R = loese((x2) => {
    const A: Rad = { x: 150, y: cy, r: rz(13), s: 1 }, E: Rad = { x: x2, y: cy, r: rz(23), s: 1 }, q: Rad = { x: 280, y: spanner === 'unten' ? cy + 70 : cy - 70, r: rz(9), s: -1 };
    return !spanner ? [A, E] : spanner === 'oben' ? [A, q, E] : [A, E, q];
  }, 46 * t);
  return { R, w: B.bahn(R), ib: spanner === 'oben' ? 2 : 1 };
}
export const zahnLage = () => { const rz = (z: number) => (z * 20) / (2 * PI), R = loese((x2) => [{ x: 160, y: 140, r: rz(14), s: 1 }, { x: x2, y: 140, r: rz(26), s: 1 }], 1000); return { R, w: B.bahn(R), ib: 1 }; };
type Lage = ReturnType<typeof kettenLage>;
export const trumVon = (b: Bild, g: Lage, was: 'oben' | 'unten', br = 26): Bild => dazu(b, (s) => { const N = g.R.length; for (let i = was === 'oben' ? 0 : g.ib; i < (was === 'oben' ? g.ib : N); i++) halo(s, `M${p2(g.w.aus[i])}L${p2(g.w.ein[(i + 1) % N])}`, br); });
/** Eingriff an Rad i (Index in g.R). */
export const eingriff = (b: Bild, g: Lage, i: number, br = 26): Bild => dazu(b, (s) => { const q = g.R[i]; halo(s, `M${p2(g.w.ein[i])}A${n1(q.r)},${n1(q.r)} 0 ${g.w.winkel[i] > PI ? 1 : 0} ${q.s > 0 ? 1 : 0} ${p2(g.w.aus[i])}`, br); });
/** Laufrichtung innen an oberem und unterem Trum (ohne Spanner). */
export const kettenLauf = (b: Bild, g: Lage, cw: boolean, welche: ('oben' | 'unten')[] = ['oben', 'unten']): Bild => dazu(b, (s) => {
  for (const t of welche) {
    const i = t === 'oben' ? (g.ib === 2 ? 1 : 0) : g.ib, A = g.w.aus[i], E = g.w.ein[(i + 1) % g.R.length], L = Math.hypot(E[0] - A[0], E[1] - A[1]), u: P = [(E[0] - A[0]) / L, (E[1] - A[1]) / L];
    const q = (v: number): P => [A[0] + u[0] * (L / 2 + v) - u[1] * 22, A[1] + u[1] * (L / 2 + v) + u[0] * 22], a = q(cw ? -32 : 32), e = q(cw ? 32 : -32);
    geschw(s, a[0], a[1], e[0], e[1]);
  }
});

// ---------- Rollenkette (B.rollenkette): Teile gelb ----------
const KX = [125, 255, 385, 515];
/** Teil 1 bis 5 im Schnitt und in der Ansicht, 6 = Teilung. */
export const kettenteil = (b: Bild, n: number): Bild => {
  if (n === 1) return feld(b, [219, 179, 202, 16], [219, 281, 202, 16]);
  if (n === 2) return feld(b, [89, 193, 202, 16], [89, 267, 202, 16], [349, 193, 202, 16], [349, 267, 202, 16]);
  if (n === 3) return feld(b, ...[KX[1], KX[2]].map((x): [number, number, number, number] => [x - 12, 169, 24, 138]));
  if (n === 4) return feld(b, ...KX.map((x): [number, number, number, number] => [x - 18, 193, 36, 90]));
  if (n === 5) return feld(b, ...KX.map((x): [number, number, number, number] => [x - 29, 207, 58, 62]));
  return feld(b, [255, 22, 130, 32]);
};

// ---------- Tafeln ----------
/** Einfache Tafel: links Stichwort, rechts Aussage. gelb = hervorgehobene Zeilen, zeichen = Haken oder Kreuz rechts. */
export const tafel = (titel: string, zeilen: [string, string, boolean?][], o: { gelb?: number[]; b?: number } = {}): Bild => () => {
  const h = 46, b = o.b ?? 210, s = blatt(56 + zeilen.length * h, titel);
  txt(s, 16, 30, titel, { 'font-size': FS, 'font-weight': 700 });
  zeilen.forEach(([a, t, g], i) => {
    const y = 44 + i * h, hell = o.gelb?.includes(i);
    s.append(el('rect', { x: 12, y, width: b, height: h, fill: hell ? '#ffe98a' : '#e2e7ee', stroke: C.GRAU, 'stroke-width': 1 }), el('rect', { x: 12 + b, y, width: 616 - b, height: h, fill: hell ? '#fff6cf' : '#fff', stroke: C.GRAU, 'stroke-width': 1 }));
    txt(s, 22, y + 30, a, { 'font-size': 20, 'font-weight': 600 }); txt(s, 24 + b, y + 30, t, { 'font-size': 20 });
    if (g !== undefined) marke(s, 606, y + 23, g);
  });
  return s;
};
/** Zwei waagrechte Balken zum Vergleichen (gleicher Massstab). */
export const balken = (titel: string, a: [string, number, string], b: [string, number, string]): Bild => () => {
  const s = blatt(190, titel), m = Math.max(a[1], b[1]);
  txt(s, 20, 30, titel, { 'font-size': FS, 'font-weight': 700 });
  ([a, b] as const).forEach(([n, v, t], i) => {
    const y = 50 + i * 68;
    txt(s, 20, y + 28, n, { 'font-size': FS, 'font-weight': 600 });
    s.append(el('rect', { x: 200, y, width: n1((300 * v) / m), height: 40, fill: i ? '#f3c1d4' : '#cfe0f5', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, 210 + (300 * v) / m, y + 28, t, { 'font-size': FS, 'font-weight': 600 });
  });
  line(s, 200, 44, 200, 164, { 'stroke-width': 2 });
  return s;
};
/** Eine Seil- oder Riemenscheibe allein mit zwei Trumkräften nach rechts (F_2 oben, F_1 unten). */
export const zweiZuege = (o: { F1?: string; F2?: string; dreh?: boolean; r?: string; fw?: string; L1?: number; L2?: number; oben?: boolean }): Bild => () => {
  const s = blatt(300, 'Scheibe mit den Kräften der zwei Trume'), x = 170, y = 150, r = 84;
  s.append(el('circle', { cx: x, cy: y, r, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 13, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.6 }));
  mittellinie(s, x - r - 14, y, x + r + 14, y); mittellinie(s, x, y - r - 14, x, y + r + 14);
  const L1 = o.L1 ?? 300, L2 = o.L2 ?? 110, y1 = o.oben ? y - r : y + r, y2 = o.oben ? y + r : y - r; // F_1 unten, mit oben: true oben
  if (o.F2) kraft(s, x, y2, x + L2, y2, o.F2, x + L2 + 12, y2 + 7, { 'font-size': FS });
  if (o.F1) kraft(s, x, y1, x + L1, y1, o.F1, x + L1 / 2 + 60, o.oben ? y1 - 14 : y1 + 30, { 'font-size': FS });
  if (o.r) { line(s, x, y, x, y + r, { stroke: C.L, 'stroke-width': 2.4, 'marker-end': ref(s, 'D') }); txt(s, x + 10, y + 52, o.r, { 'font-size': FS, fill: C.L, 'font-weight': 600 }); }
  if (o.dreh) for (const [rr, cw, f] of [[56, true, C.M], [36, false, C.M]] as const) {
    const a = cw ? -150 : 20, e = cw ? -40 : -110, q = (g: number): P => [x + rr * Math.cos((g * PI) / 180), y + rr * Math.sin((g * PI) / 180)];
    if (cw ? !!o.F2 : !!o.F1) s.append(el('path', { d: `M${p2(q(a))}A${rr},${rr} 0 0 ${cw ? 1 : 0} ${p2(q(e))}`, fill: 'none', stroke: f, 'stroke-width': cw === !!o.oben ? 4 : 2, 'marker-end': ref(s, 'M') }));
  }
  if (o.fw) kraft(s, x, y, x + 330, y, o.fw, x + 210, y - 14, { 'font-size': FS });
  return s;
};
/** Gewinde im Schnitt (Bolzen), erster Schnitt orange, zweiter tiefer. versetzt = Spindel hat sich verdreht. */
export const gewinde = (versetzt: boolean): Bild => () => {
  const s = blatt(230, 'Gewinde im Schnitt mit zwei Durchgängen des Meissels'), T = 60;
  const zug = (tief: number, dx: number) => { let d = 'M40,80'; for (let i = 0; i < 9; i++) { const m = 80 + i * T + dx, b = tief * 0.577; if (m + b < 600) d += `L${n1(m - b)},80L${m},${80 + tief}L${n1(m + b)},80`; } return `${d}L600,80`; };
  s.append(el('path', { d: `${zug(48, 0)}L600,190L40,190z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    el('path', { d: zug(versetzt ? 48 : 26, versetzt ? 24 : 0), fill: 'none', stroke: versetzt ? ROT : C.V, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
  wort(s, 320, 48, versetzt ? 'Schlupf: Der 2. Schnitt liegt daneben' : 'Der 2. Schnitt trifft den gleichen Gang', { 'font-weight': 600, fill: versetzt ? ROT : C.INK });
  wort(s, 320, 172, versetzt ? 'Gewinde zerstört' : 'orange: 1. Schnitt, weniger tief');
  return s;
};

/** Bezeichnung gross in Kästchen: [Zeichen, Bedeutung]. zeige = Bedeutung nur bis zu diesem Kästchen, gelb = hervorgehoben. */
export const bezeichnung = (titel: string, teile: [string, string][], gelb: number, zeige = teile.length): Bild => () => {
  const s = blatt(180, titel), b = 600 / teile.length;
  wort(s, 320, 30, titel, { 'font-weight': 700 });
  teile.forEach(([a, t], i) => {
    const x = 20 + i * b;
    s.append(el('rect', { x: x + 6, y: 52, width: b - 12, height: 62, rx: 6, fill: i === gelb ? '#ffe98a' : '#eef2f7', stroke: C.INK, 'stroke-width': 1.6 }));
    wort(s, x + b / 2, 94, a, { 'font-size': 30, 'font-weight': 700 });
    if (i < zeige) wort(s, x + b / 2, 148, t, { 'font-size': 20, fill: i === gelb ? C.INK : C.GRAU });
  });
  return s;
};
/** Zwei Kräfte vom gleichen Punkt aus nach oben, mit ihren Anteilen. al nach rechts, be nach links von der Senkrechten. teil: x, y oder beide. */
export const anteile = (F1: number, al: number, F2: number, be: number, teil: 'keine' | 'x' | 'y'): Bild => () => {
  const s = blatt(350, 'Zwei Trumkräfte mit waagrechten und senkrechten Anteilen'), k = 260 / (F1 * Math.cos((al * PI) / 180)), x = 260, y = 316;
  const sp = (F: number, g: number, v: number): P => [x + v * F * k * Math.sin((g * PI) / 180), y - F * k * Math.cos((g * PI) / 180)], a = sp(F1, al, 1), b = sp(F2, be, -1);
  mittellinie(s, x, 330, x, 20);
  const w = (g: number, v: number, R: number, t: string) => { const e = (v * g * PI) / 180; s.append(el('path', { d: `M${x},${y - R}A${R},${R} 0 0 ${v > 0 ? 1 : 0} ${n1(x + R * Math.sin(e))},${n1(y - R * Math.cos(e))}`, fill: 'none', stroke: C.L, 'stroke-width': 1.8 })); txt(s, v > 0 ? x + R * Math.sin(e) + 12 : x - 46, v > 0 ? y - R + 14 : y - 4, t, { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': v > 0 ? 'start' : 'end' }); };
  w(al, 1, 96, `α = ${al}°`); w(be, -1, 52, `β = ${be}°`);
  if (teil !== 'keine') for (const [q, n, v] of [[a, 'F_1', 1], [b, 'F_2', -1]] as const) {
    const X = teil === 'x';
    if (X) { line(s, x, y, x, q[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); kraft(s, x, q[1], q[0], q[1], `${n}x`, v > 0 ? q[0] + 12 : q[0] - 4, v > 0 ? q[1] + 24 : q[1] - 12, { 'font-size': FS, 'text-anchor': v > 0 ? 'start' : 'end' }); }
    else { line(s, q[0], q[1], x, q[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); const u = x + v * 5; kraft(s, u, y, u, q[1], `${n}y`, x - 14, v > 0 ? q[1] + 40 : q[1] - 14, { 'font-size': FS, 'text-anchor': 'end' }); }
  }
  kraft(s, x, y, a[0], a[1], teil === 'x' ? undefined : 'F_1', a[0] + 14, a[1] + 14, { 'font-size': FS });
  kraft(s, x, y, b[0], b[1], teil === 'x' ? undefined : 'F_2', b[0] - 14, b[1] + 16, { 'font-size': FS, 'text-anchor': 'end' });
  return s;
};
/** F_y senkrecht, F_x waagrecht, dazu die Resultierende und der Winkel δ zur Senkrechten. */
export const rechtDreieck = (x: number, y: number, R: string, w?: string): Bild => () => {
  const s = blatt(330, 'F_x und F_y ergeben die Resultierende'), k = 260 / y, a: P = [220, 300], b: P = [220, 40], c: P = [220 + x * k, 40];
  kraft(s, a[0], a[1], b[0], b[1], 'F_y', 170, 175, { 'font-size': FS }); kraft(s, b[0], b[1], c[0], c[1], 'F_x', (b[0] + c[0]) / 2 - 12, 26, { 'font-size': FS });
  resultierende(s, a[0], a[1], c[0], c[1], undefined);
  txt(s, 220 + (x * k * 180) / 260 + 24, 130, R, { 'font-size': FS, fill: C.R, 'font-weight': 600 });
  s.append(el('path', { d: `M220,58h${n1(Math.min(18, x * k * 0.5))}v-18`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  if (w) { const g = Math.atan2(x, y), r = 120; s.append(el('path', { d: `M220,${300 - r}A${r},${r} 0 0 1 ${n1(220 + r * Math.sin(g))},${n1(300 - r * Math.cos(g))}`, fill: 'none', stroke: C.L, 'stroke-width': 2 })); txt(s, 220 + r * Math.sin(g) + 22, 300 - r * Math.cos(g) + 22, w, { 'font-size': FS, fill: C.L, 'font-weight': 600 }); }
  return s;
};

// ---------- Kette: Zusatzbilder ----------
/** Nur die Teile des Gelenks von innen nach aussen, von oben gesehen: Bolzen, Büchse, Rolle. gelb = Teil 3, 4 oder 5. */
export const gelenk = (gelb: number): Bild => () => {
  const s = blatt(250, 'Gelenk der Rollenkette in Achsrichtung gesehen'), x = 190, y = 125, f = (n: number, g: string) => (n === gelb ? '#ffd84d' : g);
  for (const [r, n, c] of [[84, 5, '#dbe6f3'], [56, 4, '#efe3c8'], [34, 3, '#c9c4d6']] as const) s.append(el('circle', { cx: x, cy: y, r, fill: f(n, c), stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, x - 104, y, x + 104, y); mittellinie(s, x, 14, x, 236);
  ([[5, 'Rolle', 60, 70], [4, 'Büchse', 125, 45], [3, 'Bolzen', 190, 20]] as const).forEach(([n, t, ty, r]) => { const g = (ty - y) / 90, a: P = [x + r * Math.cos(g), y + r * Math.sin(g)]; line(s, a[0], a[1], 372, ty - 7, { 'stroke-width': 1.3 }); s.append(el('circle', { cx: n1(a[0]), cy: n1(a[1]), r: 3.5, fill: C.INK })); txt(s, 382, ty, `${n} ${t}`, { 'font-size': 23, 'font-weight': n === gelb ? 700 : 500 }); });
  return s;
};
/** Zweifachrollenkette in der Draufsicht: zwei Stränge auf gemeinsamen Bolzen. gelb = beide Stränge. */
export const zweifach = (): S => {
  const s = blatt(300, 'Zweifachrollenkette: zwei Stränge auf gemeinsamen Bolzen'), X = [125, 255, 385, 515];
  const re = (x1: number, x2: number, y1: number, y2: number, fill: string) => s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill, stroke: C.INK, 'stroke-width': 1.8 }));
  for (const x of X) re(x - 9, x + 9, 44, 256, '#c9c4d6');
  for (const y of [98, 202]) {
    for (const x of X) re(x - 24, x + 24, y - 24, y + 24, '#f2e6cf');
    for (const k of [-1, 1]) { const q = (a: number) => [y + k * a, y + k * (a + 9)].sort((m, n) => m - n) as P; for (const [i, j] of [[0, 1], [2, 3]]) re(X[i] - 30, X[j] + 30, ...q(26), C.STAHL); re(X[1] - 30, X[2] + 30, ...q(37), '#cfe3c8'); }
    s.append(el('rect', { x: 88, y: y - 50, width: 464, height: 100, rx: 8, fill: '#fff0a8', style: 'mix-blend-mode:multiply' }));
  }
  for (const x of X) mittellinie(s, x, 28, x, 272);
  return s;
};
/** Breitkeilriemen zwischen zwei Kegelscheiben: eng = Riemen läuft aussen. */
export const breitkeil = (eng: boolean): Bild => () => {
  const s = blatt(270, `Kegelscheiben ${eng ? 'zusammen, der Riemen läuft aussen' : 'auseinander, der Riemen läuft innen'}`), x = 320, y = 224, T = Math.tan((14 * PI) / 180), rR = eng ? 132 : 66, W = 78, spalt = (r: number) => W / 2 + (r - rR) * T;
  for (const k of [-1, 1]) {
    const q = ([r, o]: [number, number]) => `${n1(x + k * (spalt(r) + o))},${n1(y - r)}`;
    s.append(el('polygon', { points: [[16, 0], [168, 0], [168, 26], [50, 60], [16, 60]].map((v) => (v[1] ? `${n1(x + k * (spalt(168) + v[1]))},${n1(y - v[0])}` : q(v as [number, number]))).join(' '), fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    const xp = x + k * (spalt(168) + 78), d = (eng ? -1 : 1) * k * 24; line(s, xp - d, 60, xp + d, 60, { stroke: C.M, 'stroke-width': 4, 'marker-end': ref(s, 'M') });
  }
  s.append(el('rect', { x: 120, y: y - 16, width: 400, height: 22, fill: '#c9c4d6', stroke: C.INK, 'stroke-width': 1.8 }));
  const o = 14; s.append(el('polygon', { points: `${n1(x - spalt(rR - o))},${y - rR + o} ${n1(x + spalt(rR - o))},${y - rR + o} ${n1(x + spalt(rR + o))},${y - rR - o} ${n1(x - spalt(rR + o))},${y - rR - o}`, fill: '#ffd84d', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, 90, y - 5, 550, y - 5);
  return s;
};
/** Doppelkeilriemen im Querschnitt: Keil nach innen und nach aussen, Zugstränge in der Mitte. */
export const doppelkeil = (gelb: 'flanken' | 'strang' | 'keine' = 'keine'): Bild => () => {
  const s = blatt(270, 'Doppelkeilriemen im Querschnitt'), x = 200, y = 135, b = 110, u = 74, h = 88;
  s.append(el('polygon', { points: `${x - b},${y} ${x - u},${y - h} ${x + u},${y - h} ${x + b},${y} ${x + u},${y + h} ${x - u},${y + h}`, fill: '#c9ab8d', stroke: C.INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
  if (gelb === 'flanken') for (const k of [-1, 1]) halo(s, `M${x + k * u},${y - h}L${x + k * b},${y}L${x + k * u},${y + h}`, 18);
  for (let i = -4; i <= 4; i++) s.append(el('circle', { cx: x + i * 21, cy: y, r: 8, fill: gelb === 'strang' ? '#ffd84d' : '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  ([['Gewebe aussen', 62, [x + 86, y - 58]], ['Zugstränge', 142, [x + 84, y]], ['Gummi', 222, [x + 50, y + 52]]] as const).forEach(([t, ty, a]) => { line(s, a[0], a[1], 372, ty - 7, { 'stroke-width': 1.3 }); txt(s, 380, ty, t, { 'font-size': 23, 'font-weight': gelb === 'strang' && t === 'Zugstränge' ? 700 : 500 }); });
  return s;
};
/** Trume 1 bis 3 und Laufpfeile im Bild dreiScheiben (Probetest). Lage wie dort. */
const DREI: Rad[] = [{ x: 130, y: 240, r: 64, s: 1 }, { x: 320, y: 178, r: 50, s: -1 }, { x: 510, y: 240, r: 64, s: 1 }];
export const dreiTrum = (b: Bild, ...i: (1 | 2 | 3)[]): Bild => dazu(b, (s) => { const w = B.bahn(DREI); for (const k of i) halo(s, `M${p2(w.aus[k - 1])}L${p2(w.ein[k % 3])}`, 24); });
export const dreiBogen = (b: Bild, i: 1 | 2 | 3): Bild => dazu(b, (s) => { const w = B.bahn(DREI), q = DREI[i - 1]; halo(s, `M${p2(w.ein[i - 1])}A${q.r},${q.r} 0 ${w.winkel[i - 1] > PI ? 1 : 0} ${q.s > 0 ? 1 : 0} ${p2(w.aus[i - 1])}`, 24); });
export const dreiLauf = (b: Bild, cw: boolean): Bild => dazu(b, (s) => {
  const w = B.bahn(DREI);
  for (const i of [0, 1, 2]) { const A = w.aus[i], E = w.ein[(i + 1) % 3], L = Math.hypot(E[0] - A[0], E[1] - A[1]), u: P = [(E[0] - A[0]) / L, (E[1] - A[1]) / L], h = Math.min(30, L * 0.35), n = 22, q = (v: number): P => [A[0] + u[0] * (L / 2 + v) - u[1] * n, A[1] + u[1] * (L / 2 + v) + u[0] * n], a = q(cw ? -h : h), e = q(cw ? h : -h); geschw(s, a[0], a[1], e[0], e[1]); }
});
/** Kettentrieb schematisch, waagrecht: loses Trum hängt unten durch (oder oben auf das Lasttrum zu). mass = Beschriftung des Durchhangs. */
export const kettenDurchhang = (lastOben: boolean, mass?: string): Bild => () => {
  const s = blatt(300, `Lasttrum ${lastOben ? 'oben' : 'unten'}, das Leertrum hängt durch`), r = 58, cy = 120, x1 = 120, x2 = 520, y = cy + (lastOben ? r : -r), f = 44;
  for (const x of [x1, x2]) { s.append(el('circle', { cx: x, cy, r, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: x, cy, r: 13, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.6 })); mittellinie(s, x - r - 12, cy, x + r + 12, cy); mittellinie(s, x, cy - r - 12, x, cy + r + 12); }
  const g = cy + (lastOben ? -r : r), sw = lastOben ? [1, 0] : [0, 1];
  const d = `M${x1},${y}Q320,${y + 2 * f} ${x2},${y}`, bogen = `M${x2},${y}A${r},${r} 0 0 ${sw[1]} ${x2},${g}L${x1},${g}A${r},${r} 0 0 ${sw[1]} ${x1},${y}`;
  for (const [c, w, da] of [[C.INK, 9, ''], ['#aeb9c6', 6, ''], [C.INK, 6, '1.6 9']] as const) for (const q of [d, bogen]) s.append(el('path', { d: q, fill: 'none', stroke: c, 'stroke-width': w, ...(da ? { 'stroke-dasharray': da } : {}) }));
  halo(s, d, 22);
  wort(s, 320, lastOben ? 44 : 214, 'Lasttrum', { 'font-weight': 600 });
  if (mass) { line(s, x1, y, x2, y, { stroke: C.GRAU, 'stroke-dasharray': '6 5' }); line(s, 320, y, 320, y + f, { stroke: C.L, 'stroke-width': 2, 'marker-end': ref(s, 'D'), 'marker-start': ref(s, 'D') }); wort(s, 320, y + f + 38, mass, { fill: C.L, 'font-weight': 600 }); }
  else wort(s, 320, lastOben ? y + f + 38 : 44, 'Leertrum hängt durch', { 'font-weight': 600 });
  return s;
};
/** Vergleichstabelle: Zeilen bis n ausgefüllt, Zeile n gelb. */
export const vergleich = (n: number): Bild => dazu(() => B.tabelle(true), (s) => {
  const y = 14 + n * 52;
  if (n < 4) for (let j = n + 1; j <= 4; j++) for (let i = 0; i < 4; i++) { s.append(el('rect', { x: 166 + i * 115, y: 14 + j * 52, width: 115, height: 52, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1 })); }
  s.append(el('rect', { x: 14, y, width: 612, height: 52, fill: '#fff0a8', stroke: '#e0b400', 'stroke-width': 2.5, style: 'mix-blend-mode:multiply' }));
});
/** Kettenstück im PIV-Bild gelb. Vorderansicht: Bogen oben oder unten. */
export const pivBogen = (r: number, ...wo: ('oben' | 'unten')[]): Bild => dazu(() => B.piv(r), (s) => {
  const L = (p: number, q: number) => B.bahn([{ x: 0, y: 0, r: p, s: 1 }, { x: 0, y: 168, r: q, s: 1 }]).laenge; let u = 5, o = 80;
  for (let i = 0; i < 40; i++) { const m = (u + o) / 2; if (L(m, r) < L(42, 42)) u = m; else o = m; }
  const R: Rad[] = [{ x: 500, y: 100, r: u, s: 1 }, { x: 500, y: 268, r, s: 1 }], w = B.bahn(R);
  for (const x of wo) { const i = x === 'oben' ? 0 : 1; halo(s, `M${p2(w.ein[i])}A${n1(R[i].r)},${n1(R[i].r)} 0 ${w.winkel[i] > PI ? 1 : 0} 1 ${p2(w.aus[i])}`, 22); }
});
