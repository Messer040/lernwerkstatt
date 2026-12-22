// Bilder zur Probeklausur Darstellende Geometrie (Stoff TopDesign Kap. 14 und 15). Eigene Teile und Werte, Projektionsmethode 1.
// Jeder Körper ist ein 3D-Modell. Alle Ansichten entstehen aus denselben Punkten P (x/y/z) mit risse(), darum fluchten sie genau.
// Im Bildkatalog gibt es keine Treffer (gesucht: durchdringung, kegel schnitt, prisma pyramide, übergang rohr). Darstellung nach TopDesign S. 233–266.
import { C, LB, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';

type S = SVGSVGElement;
export type Pt = [number, number];
/** Raumpunkt P (x/y/z) wie TopDesign S. 243: x nach links, y nach vorn, z nach oben. */
export type P3 = [number, number, number];
type O = Record<string, string | number>;

const FS = 20, GRAD = Math.PI / 180, HELL = '#dcebfa';
const BREIT = { 'stroke-width': LB.breit, 'stroke-linecap': 'round' } as const;
const BL = { stroke: C.L, 'stroke-width': 1.3 } as const;
const HALO = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' } as const;
const zahl = (v: number, d = 1) => v.toFixed(Number.isInteger(+v.toFixed(d)) ? 0 : d).replace('.', ',');

// ================================================================= Risse
/** Vorderansicht, Draufsicht und Seitenansicht von links im Massstab m. O = (ox, oy), gapD und gapS schieben D nach unten und SL nach rechts. */
export const risse = (ox: number, oy: number, m: number, gapD = 0, gapS = 0) => ({
  V: ([x, , z]: P3): Pt => [ox - x * m, oy - z * m],
  D: ([x, y]: P3): Pt => [ox - x * m, oy + gapD + y * m],
  SL: ([, y, z]: P3): Pt => [ox + gapS + y * m, oy - z * m],
});
const reihe = (n: number, f: (t: number) => P3): P3[] => [...Array(n + 1)].map((_, i) => f(i / n));

// ================================================================= Bausteine
const wort = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...o });
const zug = (s: S, p: Pt[], o: O = {}, zu = false) =>
  s.append(el('path', { d: `M${p.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(' L')}${zu ? ' Z' : ''}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round', ...o }));
const strich = (s: S, a: Pt, b: Pt, o: O = {}) => line(s, a[0], a[1], b[0], b[1], o);
const achse = (s: S, a: Pt, b: Pt, u = 10) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; mittellinie(s, a[0] - e[0] * u, a[1] - e[1] * u, b[0] + e[0] * u, b[1] + e[1] * u); };
const punkt = (s: S, p: Pt, f: string = C.L, r = 4.5) => s.append(el('circle', { cx: p[0].toFixed(2), cy: p[1].toFixed(2), r, fill: f }));
const oval = (s: S, c: Pt, rx: number, ry: number, o: O = {}) => s.append(el('ellipse', { cx: c[0].toFixed(2), cy: c[1].toFixed(2), rx: rx.toFixed(2), ry: ry.toFixed(2), fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, ...o }));
const gr = (s: S) => { const t = s.querySelectorAll('text'); t[t.length - 1].setAttribute('font-size', String(FS)); };
const mH = (...a: Parameters<typeof massH>) => { massH(...a); gr(a[0]); };
const mV = (...a: Parameters<typeof massV>) => { massV(...a); gr(a[0]); };
/** Punktname mit Strichen: ′ Draufsicht, ″ Vorderansicht, ‴ Seitenansicht. */
const name = (s: S, p: Pt, t: string, dx: number, dy: number, o: O = {}) => wort(s, p[0] + dx, p[1] + dy, t, { 'font-weight': 700, ...HALO, ...o });
const kasten = (s: S, a: Pt, b: Pt, o: O = {}) => zug(s, [a, [b[0], a[1]], b, [a[0], b[1]]], o, true);

/** Achsenkreuz mit Ursprung O und den vier Armen. */
function achsen(s: S, ox: number, oy: number, li: number, re: number, ob: number, un: number) {
  line(s, ox - li, oy, ox + re, oy); line(s, ox, oy - ob, ox, oy + un);
  const sp = (x: number, y: number, dx: number, dy: number) =>
    s.append(el('path', { d: `M${x},${y} L${x - 10 * dx - 3.5 * dy},${y - 10 * dy - 3.5 * dx} L${x - 10 * dx + 3.5 * dy},${y - 10 * dy + 3.5 * dx} Z`, fill: C.INK }));
  sp(ox - li, oy, -1, 0); sp(ox + re, oy, 1, 0); sp(ox, oy - ob, 0, -1); sp(ox, oy + un, 0, 1);
  // Namen in der Verlängerung der Achsen, damit sie keine Punktnamen berühren
  wort(s, ox - li - 9, oy + 5, 'x'); wort(s, ox + re + 9, oy + 5, 'y'); wort(s, ox, oy - ob - 5, 'z'); wort(s, ox, oy + un + 15, 'y');
}

// ================================================================= dgk1: schräg geschnittener Bolzen
export interface Bolzen { d: number; lD: number }
/** Winkel zur Achse und wahre Länge aus ⌀ und Länge in der Draufsicht. */
export const bolzen = ({ d, lD }: Bolzen) => ({ al: Math.atan(d / lD) / GRAD, w: Math.hypot(d, lD) });
/** Punkt der Schnittkurve: Zylinderachse waagrecht, Schnittebene steigt von rechts unten (x = 0) nach links oben (x = lD). */
export const schnittPunkt = ({ d, lD }: Bolzen, w: number): P3 => { const y = (d / 2) * Math.cos(w), z = (d / 2) * (1 + Math.sin(w)); return [(lD * z) / d, y, z]; };

export function bolzenBild(p: Bolzen, loes = false): S {
  const { d, lD } = p, r = d / 2, L = lD + 0.7 * d, m = Math.min(285 / L, 118 / d), { al, w } = bolzen(p);
  const u: Pt = [lD / w, d / w], n: Pt = [d / w, -lD / w]; // im Bild: entlang der Schräge (nach rechts unten), rechtwinklig dazu (nach rechts oben)
  const ab = r * m + 40, hoch = Math.max(0, ab * -n[1] + r * m * -n[1] + (w / 2) * m * u[1] - r * m);
  const oy = (loes ? 26 + hoch : 44) + d * m, ox = 100 + L * m, R = risse(ox, oy, m, 62 + r * m, 64 + r * m);
  const s = blatt(oy + 62 + d * m + (loes ? 42 : 74), loes ? 'Bolzen mit wahrer Schnittfläche' : 'Schräg geschnittener Bolzen in drei Ansichten');
  // V
  zug(s, [R.V([0, 0, 0]), R.V([lD, 0, d]), R.V([L, 0, d]), R.V([L, 0, 0])], {}, true);
  achse(s, R.V([L, 0, r]), R.V([0, 0, r]));
  // D: Schnittfläche liegt oben und ist ganz sichtbar
  const kurve = reihe(120, (t) => schnittPunkt(p, 2 * Math.PI * t));
  zug(s, [R.D([lD / 2, r, 0]), R.D([L, r, 0]), R.D([L, -r, 0]), R.D([lD / 2, -r, 0])]);
  zug(s, kurve.map(R.D), { 'data-kurve': 'D', ...(loes ? { fill: HELL } : {}) }, true);
  achse(s, R.D([L, 0, 0]), R.D([0, 0, 0])); achse(s, R.D([lD / 2, -r, 0]), R.D([lD / 2, r, 0]), 8);
  const A = R.V([lD, 0, d]), B = R.V([0, 0, 0]), M: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // Winkel zur Achse
  const rw = 46, e: Pt = [M[0] - rw, M[1]], f: Pt = [M[0] - u[0] * rw, M[1] - u[1] * rw];
  s.append(el('path', { d: `M${e.join(',')} A${rw},${rw} 0 0 1 ${f.map((v) => v.toFixed(2)).join(',')}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  wort(s, M[0] - 66, M[1] - 66 * Math.tan((al / 2) * GRAD) + 6, 'α', { fill: C.L, ...HALO });
  if (!loes) {
    // SL
    oval(s, R.SL([0, 0, r]), r * m, r * m);
    achse(s, R.SL([0, -r, r]), R.SL([0, r, r])); achse(s, R.SL([0, 0, 0]), R.SL([0, 0, d]));
    mV(s, R.V([L, 0, d])[1], R.V([L, 0, 0])[1], R.V([L, 0, 0])[0] - 38, `⌀${d}`, R.V([L, 0, 0])[0]);
    mH(s, R.D([lD, 0, 0])[0], R.D([0, 0, 0])[0], R.D([0, r, 0])[1] + 42, String(lD), R.D([0, 0, 0])[1]);
    return s;
  }
  // Ansicht auf die Schnittebene: gleiche Länge wie die Schräge in V, Breite d aus der Draufsicht
  const c: Pt = [M[0] + n[0] * ab, M[1] + n[1] * ab], q = (a: number, b: number): Pt => [c[0] + u[0] * a * m + n[0] * b * m, c[1] + u[1] * a * m + n[1] * b * m];
  for (const [a, P] of [[-w / 2, A], [w / 2, B]] as [number, Pt][]) { strich(s, P, q(a, 0), { stroke: C.GRAU }); }
  for (const x of [0, lD]) strich(s, R.V([x, 0, x ? d : 0]), R.D([x, 0, 0]), { stroke: C.GRAU });
  zug(s, kurve.map((k) => q(w / 2 - (k[0] / lD) * w, k[1])), { fill: HELL, 'data-kurve': 'wahr' }, true);
  achse(s, q(-w / 2, 0), q(w / 2, 0)); achse(s, q(0, -r), q(0, r));
  strich(s, A, B, { stroke: C.L, 'stroke-width': 3.4 });
  wort(s, c[0], c[1] - 8, `l = ${zahl(w)}`, { fill: C.L, 'font-weight': 600, transform: `rotate(${(al).toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)})`, ...HALO });
  wort(s, R.D([lD / 2, 0, 0])[0], R.D([0, r, 0])[1] + 30, 'verkürzt', { fill: C.L });
  return s;
}

// ================================================================= dgk2: Vierkantzapfen über Eck auf dem Zylinder
export interface Eck { D: number; e: number }
export const ECK_ARTEN = ['spitz', 'rund', 'gerade', 'flach'] as const;
export type EckArt = (typeof ECK_ARTEN)[number];
/** Höhe der Kante über der Zylinderachse. Richtig ist 'spitz': Zapfenfläche |x| + |y| = e : 2, Zylinder y² + z² = R². */
export function eckHoehe({ D, e }: Eck, art: EckArt, x: number): number {
  const R = D / 2, r = e / 2, a = Math.abs(x), unten = Math.sqrt(R * R - r * r);
  if (art === 'spitz') return Math.sqrt(R * R - (r - a) ** 2);
  if (art === 'rund') return Math.sqrt(R * R - (r * r - a * a));
  return art === 'gerade' ? unten + ((R - unten) * a) / r : R;
}
export const eckTiefe = ({ D, e }: Eck) => D / 2 - Math.sqrt((D / 2) ** 2 - (e / 2) ** 2);
const eckKurve = (p: Eck, art: EckArt) => reihe(64, (t) => { const x = p.e * (t - 0.5); return [x, p.e / 2 - Math.abs(x), eckHoehe(p, art, x)]; });

export function eckBild(p: Eck, o: { wahl?: EckArt[]; loes?: boolean } = {}): S {
  const { D, e } = p, R = D / 2, r = e / 2, m = 132 / D, L = 0.76 * D, H = R + 0.42 * D, yk = Math.sqrt(R * R - r * r);
  const ox = 182, oy = 34 + H * m, K = risse(ox, oy, m, R * m * 2 + 44, L * m + R * m + 78);
  const yD = K.D([0, R, 0])[1], s = blatt(yD + (o.wahl ? 334 : 24), 'Liegender Zylinder mit Vierkantzapfen über Eck');
  const seite = (Q: Pt[]) => zug(s, Q);
  // V: Mantellinie oben ist beim Zapfen unterbrochen
  seite([K.V([r, 0, R]), K.V([L, 0, R]), K.V([L, 0, -R]), K.V([-L, 0, -R]), K.V([-L, 0, R]), K.V([-r, 0, R])]);
  seite([K.V([r, 0, R]), K.V([r, 0, H]), K.V([-r, 0, H]), K.V([-r, 0, R])]);
  strich(s, K.V([0, r, H]), K.V([0, r, o.loes ? yk : R + 0.18 * D]), BREIT);
  achse(s, K.V([L, 0, 0]), K.V([-L, 0, 0]));
  // SL: Stirnfläche ganz sichtbar, Zapfen dahinter
  oval(s, K.SL([0, 0, 0]), R * m, R * m);
  seite([K.SL([0, -r, yk]), K.SL([0, -r, H]), K.SL([0, r, H]), K.SL([0, r, yk])]);
  strich(s, K.SL([r, 0, H]), K.SL([r, 0, R]), BREIT);
  achse(s, K.SL([0, -R, 0]), K.SL([0, R, 0])); achse(s, K.SL([0, 0, R - 2]), K.SL([0, 0, -R]), 8);
  // D
  zug(s, [K.D([L, R, 0]), K.D([-L, R, 0]), K.D([-L, -R, 0]), K.D([L, -R, 0])], {}, true);
  zug(s, [K.D([r, 0, H]), K.D([0, r, H]), K.D([-r, 0, H]), K.D([0, -r, H])], {}, true);
  achse(s, K.D([L, 0, 0]), K.D([-L, 0, 0])); achse(s, K.D([0, -R, 0]), K.D([0, R, 0]), 8);
  if (!o.loes) {
    wort(s, ox, K.V([0, 0, R])[1] + 12, '?', { fill: C.L, 'font-size': 28, 'font-weight': 700 });
    mH(s, K.SL([0, -R, 0])[0], K.SL([0, R, 0])[0], K.SL([0, 0, -R])[1] + 40, `⌀${D}`, oy);
    mH(s, K.V([r, 0, H])[0], K.V([-r, 0, H])[0], K.V([0, 0, H])[1] - 12, '', K.V([0, 0, H])[1]);
    wort(s, K.V([-r, 0, H])[0] + 10, K.V([0, 0, H])[1] - 6, String(e), { fill: C.L, 'text-anchor': 'start' });
  } else {
    // eine Hilfsebene parallel zu V im Abstand y = e : 4
    const y = r / 2, z = Math.sqrt(R * R - y * y), P: P3[] = [[r - y, y, z], [y - r, y, z]];
    const [a, b] = [K.SL([0, y, z]), K.D([-L, y, 0])], eck: Pt = [K.SL([0, y, 0])[0], b[1]];
    strich(s, K.V(P[0]), a, BL); strich(s, a, eck, BL); strich(s, K.D([L, y, 0]), eck, BL);
    for (const q of P) { strich(s, K.D(q), K.V(q), BL); punkt(s, K.D(q)); punkt(s, K.V(q)); }
    punkt(s, a);
    const g = K.D([0, 0, 0])[1], x0 = K.SL([0, 0, 0])[0];
    line(s, x0 - 30, g - 30, x0 + R * m, g + R * m); wort(s, x0 + R * m + 8, g + R * m - 14, '45°', { 'text-anchor': 'start' });
    wort(s, eck[0] - 14, b[1] + 26, 'Hilfsebene', { fill: C.L, 'text-anchor': 'end', ...HALO });
    zug(s, eckKurve(p, 'spitz').map(K.V), { stroke: C.L, 'stroke-width': 2.8, 'data-kurve': 'V' });
    const xt = K.V([-L, 0, 0])[0] + 24;
    strich(s, K.V([0, r, yk]), [xt + 6, K.V([0, r, yk])[1]]); strich(s, K.V([-L, 0, R]), [xt + 6, K.V([0, 0, R])[1]]);
    line(s, xt, K.V([0, 0, R])[1], xt, K.V([0, 0, yk])[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    wort(s, xt + 6, K.V([0, 0, R])[1] - 12, `t = ${zahl(eckTiefe(p))}`, { fill: C.L });
  }
  if (o.wahl) o.wahl.forEach((art, i) => {
    const mk = 138 / D, x = 186 + (i % 2) * 300, y = yD + 160 + Math.floor(i / 2) * 156, k = risse(x, y, mk), top = R + 0.3 * D;
    wort(s, x - L * mk - 24, y - R * mk + 18, 'ABCD'[i], { fill: C.L, 'font-size': 24, 'font-weight': 700 });
    zug(s, [k.V([r, 0, R]), k.V([L, 0, R]), k.V([L, 0, 0])]); zug(s, [k.V([-r, 0, R]), k.V([-L, 0, R]), k.V([-L, 0, 0])]);
    zug(s, [k.V([r, 0, R]), k.V([r, 0, top]), k.V([-r, 0, top]), k.V([-r, 0, R])]);
    strich(s, k.V([0, 0, top]), k.V([0, 0, eckHoehe(p, art, 0)]), BREIT);
    zug(s, eckKurve(p, art).map(k.V), { 'data-kurve': art });
    achse(s, k.V([L, 0, 0]), k.V([-L, 0, 0]));
  });
  return s;
}

// ================================================================= dgk3: Stutzen mit Bogen, Abwicklung wählen
export interface Stutzen { d: number; h0: number }
export const ABW_ARTEN = ['bogen', 'gerade', 'welle', 'naht'] as const;
export type AbwArt = (typeof ABW_ARTEN)[number];
/** Punkt am oberen Rand: φ ab der Schweissnaht (links, kürzeste Mantellinie). Der Rand ist in V ein Viertelkreis mit Radius d. */
export function randPunkt({ d, h0 }: Stutzen, phi: number): P3 {
  const x = (d / 2) * Math.cos(phi), weg = d / 2 - x;
  return [x, (d / 2) * Math.sin(phi), h0 + Math.sqrt(Math.max(0, d * d - (d - weg) ** 2))];
}
/** Randhöhe im Vorschlag, t = Anteil des Umfangs (0 bis 1). Richtig ist 'bogen'. */
export function randHoehe(p: Stutzen, art: AbwArt, t: number): number {
  const phi = 2 * Math.PI * t;
  if (art === 'bogen') return randPunkt(p, phi)[2];
  if (art === 'naht') return randPunkt(p, phi + Math.PI)[2];
  return art === 'gerade' ? p.h0 + p.d * (1 - Math.abs(2 * t - 1)) : p.h0 + (p.d / 2) * (1 - Math.cos(phi));
}
function abwicklung(s: S, p: Stutzen, art: AbwArt, x0: number, y0: number, m: number) {
  const L = Math.PI * p.d * m;
  zug(s, [[x0, y0], ...[...Array(241)].map((_, i): Pt => [x0 + (L * i) / 240, y0 - randHoehe(p, art, i / 240) * m]), [x0 + L, y0]], { fill: '#f4f7fa', 'data-kurve': art }, true);
  return L;
}
export function stutzenBild(p: Stutzen, o: { wahl?: AbwArt[]; n?: number } = {}): S {
  const { d, h0 } = p, r = d / 2, loes = !o.wahl, m = (loes ? 108 : 124) / d, ox = loes ? 146 : 170, oy = 34 + (h0 + d) * m, K = risse(ox, oy, m, r * m + (loes ? 66 : 54));
  const yD = K.D([0, r, 0])[1], s = blatt(loes ? yD + 30 : Math.max(yD + 66, 4 * ((h0 + d) * (264 / (Math.PI * d)) + 26) + 8), loes ? 'Stutzen und seine Abwicklung' : 'Stutzen mit gebogenem Rand und vier Abwicklungen');
  const rand = reihe(60, (t) => randPunkt(p, Math.PI * t));
  zug(s, [K.V([r, 0, 0]), ...rand.map(K.V), K.V([-r, 0, 0])], { 'data-kurve': 'V' }, true);
  achse(s, K.V([0, 0, randPunkt(p, Math.PI / 2)[2]]), K.V([0, 0, 0]), 12);
  oval(s, K.D([0, 0, 0]), r * m, r * m);
  achse(s, K.D([r, 0, 0]), K.D([-r, 0, 0])); achse(s, K.D([0, -r, 0]), K.D([0, r, 0]));
  if (o.wahl) {
    // Radius des Bogens, Mittelpunkt auf der rechten Mantellinie
    const M = K.V([-r, 0, h0]), w = 38 * GRAD, E: Pt = [M[0] - d * m * Math.cos(w), M[1] - d * m * Math.sin(w)];
    line(s, M[0] - 6, M[1], M[0] + 6, M[1]);
    line(s, M[0], M[1], E[0], E[1], { 'marker-end': ref(s, 'D') });
    const q: Pt = [(M[0] + E[0]) / 2, (M[1] + E[1]) / 2];
    wort(s, q[0] + 5, q[1] - 7, `R${d}`, { fill: C.L, transform: `rotate(38 ${q[0].toFixed(2)} ${q[1].toFixed(2)})`, ...HALO });
    mV(s, M[1], oy, M[0] + 34, String(h0), M[0]);
    mH(s, K.D([r, 0, 0])[0], K.D([-r, 0, 0])[0], yD + 44, `⌀${d}`, K.D([0, 0, 0])[1]);
    const N = K.V([r, 0, h0 / 2]);
    wort(s, 6, N[1] - 66, 'Schweiss-', { fill: C.L, 'text-anchor': 'start' }); wort(s, 6, N[1] - 44, 'naht', { fill: C.L, 'text-anchor': 'start' });
    line(s, 50, N[1] - 48, N[0], N[1], { 'marker-end': ref(s, 'D') });
    const mk = 264 / (Math.PI * d), hh = (h0 + d) * mk;
    o.wahl.forEach((art, i) => {
      const y = 10 + (i + 1) * (hh + 26) - 18;
      wort(s, 340, y - hh + 18, 'ABCD'[i], { fill: C.L, 'font-size': 24, 'font-weight': 700 });
      abwicklung(s, p, art, 364, y, mk);
    });
    return s;
  }
  // Lösung: 12 Mantellinien, Höhen waagrecht übertragen
  const x0 = 250, L = abwicklung(s, p, 'bogen', x0, oy, m), n = o.n ?? 3;
  for (let i = 0; i <= 12; i++) {
    const P = randPunkt(p, (i * Math.PI) / 6), x = x0 + (L * i) / 12, an = i === n, h: Pt = [x, oy - P[2] * m];
    if (i <= 6) { strich(s, K.V(P), h, { stroke: an ? C.L : '#9aa3ad', 'stroke-width': an ? 1.6 : 1, 'stroke-dasharray': '5 4' }); if (i > 0 && i < 6) strich(s, K.V([P[0], 0, 0]), K.V(P), an ? { stroke: C.L, 'stroke-width': 3 } : {}); }
    if (i > 0 && i < 12) strich(s, [x, oy], h, an ? { stroke: C.L, 'stroke-width': 3 } : {});
    wort(s, x, oy + 22, String(i), an ? { fill: C.L, 'font-weight': 700 } : {});
    if (i < 12) { const c = K.D([0, 0, 0]), k = K.D(P), v: Pt = [(k[0] - c[0]) / (r * m), (k[1] - c[1]) / (r * m)]; wort(s, c[0] + v[0] * (r * m + 18), c[1] + v[1] * (r * m + 16) + 7, String(i), { 'font-size': 18, ...(an ? { fill: C.L, 'font-weight': 700 } : {}) }); punkt(s, k, an ? C.L : C.INK, 2.6); }
  }
  wort(s, x0, yD - r * m - 6, `L = π · d = ${zahl(Math.PI * d)}`, { fill: C.L, 'text-anchor': 'start' });
  wort(s, x0, yD - r * m + 24, `h_${n} = ${zahl(randPunkt(p, (n * Math.PI) / 6)[2])}`, { fill: C.L, 'text-anchor': 'start' });
  return s;
}

// ================================================================= dgk4: drei Stäbe
export type Wo = 'V' | 'D' | 'SL' | 'keine';
export type Strecke = [P3, P3];
/** Ansicht mit der wahren Länge: Die Strecke liegt parallel zur Bildebene, wenn eine Koordinate an beiden Enden gleich ist. */
export const wahrIn = ([a, b]: Strecke): Wo => (a[1] === b[1] ? 'V' : a[2] === b[2] ? 'D' : a[0] === b[0] ? 'SL' : 'keine');
export function staebeBild(st: Strecke[], loes = false): S {
  const s = blatt(284, 'Drei Stäbe in Vorderansicht und Draufsicht'), m = 1.85, oy = 158;
  st.forEach(([A, B], i) => {
    const ox = 116 + i * 206, R = risse(ox, oy, m), wo = wahrIn([A, B]);
    achsen(s, ox, oy, 86, 80, 102, 96);
    wort(s, ox, 24, `Stab ${i + 1}`, { 'font-weight': 700, fill: C.L });
    for (const P of [A, B]) {
      strich(s, R.V(P), R.D(P), { stroke: C.GRAU });
      if (loes) strich(s, R.V(P), R.SL(P), { stroke: C.GRAU });
    }
    const ans: [Wo, (p: P3) => Pt, string][] = [['V', R.V, '″'], ['D', R.D, '′'], ...(loes ? [['SL', R.SL, '‴'] as [Wo, (p: P3) => Pt, string]] : [])];
    for (const [k, f, z] of ans) {
      const a = f(A), b = f(B), l = Math.hypot(b[0] - a[0], b[1] - a[1]), an = loes && k === wo;
      const u: Pt = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], quer = Math.abs(u[0]) < 0.05;
      strich(s, a, b, an ? { stroke: C.L, 'stroke-width': 4, 'stroke-linecap': 'round', 'data-wahr': k } : BREIT);
      for (const [P, q, v] of [['A', a, 1], ['B', b, -1]] as [string, Pt, number][]) {
        punkt(s, q, an ? C.L : C.INK, 3.6);
        // SL: Namen über und unter den Enden, sonst links und rechts daneben
        const tief = q[1] > (v > 0 ? b : a)[1] + 1;
        const dx = quer ? (k === 'SL' ? 21 : -17) : k === 'SL' ? (tief ? -20 * v * Math.sign(u[0]) : 0) : v * Math.sign(u[0]) * 19, dy = quer ? v * u[1] * 4 + 7 : k === 'SL' ? (tief ? 14 : -9) : k === 'V' ? 2 : 9;
        name(s, q, P + z, dx, dy, an ? { fill: C.L } : {});
      }
    }
  });
  return s;
}

// ================================================================= dgk5: Umklappen in die Draufsicht
export const KLAPP_FEHLER = ['y', 'seiten', 'schief'] as const;
export type KlappFehler = (typeof KLAPP_FEHLER)[number];
/** Umgeklappte Endpunkte in der Draufsicht (mm, x nach links, y nach unten). f = null: richtig. */
export function klappPunkte([A, B]: Strecke, f: KlappFehler | null): [Pt, Pt] {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy);
  let n: Pt = [dy / l, -dx / l];
  if (n[1] < 0) n = [-n[0], -n[1]]; // nach unten, weg von der x-Achse
  const g = f === 'y' ? [A[1], B[1]] : [A[2], B[2]];
  if (f === 'schief') return [[A[0], A[1] + g[0]], [B[0], B[1] + g[1]]];
  const v = f === 'seiten' ? (A[2] < B[2] ? [-1, 1] : [1, -1]) : [1, 1];
  return [[A[0] + n[0] * g[0] * v[0], A[1] + n[1] * g[0] * v[0]], [B[0] + n[0] * g[1] * v[1], B[1] + n[1] * g[1] * v[1]]];
}
export const klappLaenge = (st: Strecke, f: KlappFehler | null) => { const [a, b] = klappPunkte(st, f); return Math.hypot(a[0] - b[0], a[1] - b[1]); };

export function klappBild(st: Strecke, f: KlappFehler, loes = false): S {
  const [A, B] = st, m = 3, ox = 440, art = loes ? null : f, [a0, b0] = klappPunkte(st, art);
  const zMax = Math.max(A[2], B[2]), yMax = Math.max(A[1], B[1], a0[1], b0[1]), oy = 52 + zMax * m;
  const s = blatt(oy + yMax * m + 50, 'Seil AB in Vorderansicht und Draufsicht, umgeklappt'), R = risse(ox, oy, m), F = loes ? C.L : C.R;
  achsen(s, ox, oy, 80 * m + 40, 120, zMax * m + 26, yMax * m + 24);
  wort(s, 66, 26, 'V', { fill: C.GRAU }); wort(s, 66, oy + 34, 'D', { fill: C.GRAU });
  for (const P of st) strich(s, R.V(P), R.D(P), { stroke: C.GRAU });
  const at = (q: Pt): Pt => R.D([q[0], q[1], 0]);
  ([[A, a0, 'A', 'a'], [B, b0, 'B', 'b']] as [P3, Pt, string, string][]).forEach(([P, q, nam]) => {
    const p1 = R.D(P), p2 = at(q), l = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), e: Pt = [(p2[0] - p1[0]) / l, (p2[1] - p1[1]) / l];
    strich(s, p1, p2, { stroke: F, 'stroke-width': 1.8 });
    if (art !== 'schief') {
      // rechter Winkel zur Strecke: Viertelbogen mit Punkt
      const o = R.D(nam === 'A' ? B : A), k = Math.hypot(o[0] - p1[0], o[1] - p1[1]), g: Pt = [(o[0] - p1[0]) / k, (o[1] - p1[1]) / k], w = 15;
      s.append(el('path', { d: `M${p1[0] + g[0] * w},${p1[1] + g[1] * w} A${w},${w} 0 0 ${g[0] * e[1] - g[1] * e[0] > 0 ? 1 : 0} ${p1[0] + e[0] * w},${p1[1] + e[1] * w}`, fill: 'none', stroke: F, 'stroke-width': 1.2 }));
      punkt(s, [p1[0] + (g[0] + e[0]) * 6, p1[1] + (g[1] + e[1]) * 6], F, 1.8);
    }
    const v = Math.round(l / m), hoch = p2[1] < p1[1], seite = nam === 'A' || hoch ? -1 : 1, mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    wort(s, mx + seite * (10 + 5 * Math.abs(e[1])), my + 7, loes ? `z_${nam} = ${v}` : String(v), { fill: F, 'font-weight': 600, 'text-anchor': seite < 0 ? 'end' : 'start', ...HALO });
    punkt(s, p2, F, 3.6);
  });
  strich(s, at(a0), at(b0), { stroke: F, 'stroke-width': 3, 'stroke-dasharray': '10 5', 'data-wahr': 'D' });
  const c: Pt = [(at(a0)[0] + at(b0)[0]) / 2, (at(a0)[1] + at(b0)[1]) / 2];
  let w = Math.atan2(at(b0)[1] - at(a0)[1], at(b0)[0] - at(a0)[0]) / GRAD;
  if (w > 90) w -= 180; if (w <= -90) w += 180;
  const unten = art !== 'seiten';
  wort(s, c[0], c[1] + (unten ? 25 : -9), loes ? `w_L = ${zahl(klappLaenge(st, null))}` : `${zahl(klappLaenge(st, f))}`, { fill: F, 'font-weight': 600, transform: `rotate(${w.toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)})`, ...HALO });
  for (const [Q, z] of [[R.V, '″'], [R.D, '′']] as [(p: P3) => Pt, string][]) {
    strich(s, Q(A), Q(B), { ...BREIT, 'stroke-width': 2.4 });
    punkt(s, Q(A), C.INK); punkt(s, Q(B), C.INK);
    name(s, Q(A), 'A' + z, -18, z === '′' && at(a0)[1] < Q(A)[1] ? 24 : -6); name(s, Q(B), 'B' + z, 20, z === '″' ? -6 : -4);
  }
  return s;
}

// ================================================================= dgk6: Blech in wahrer Grösse
export interface Blech { b: number; b2: number; dy: number; dz: number }
export const BLECH_ARTEN = ['wahr', 'V', 'D', 'summe'] as const;
export type BlechArt = (typeof BLECH_ARTEN)[number];
export const blechHoehe = ({ dy, dz }: Blech, art: BlechArt) => ({ wahr: Math.hypot(dy, dz), V: dz, D: dy, summe: dy + dz })[art];
export const blechFlaeche = (p: Blech) => ((p.b + p.b2) / 2) * blechHoehe(p, 'wahr') / 100;
const X0 = 12, Y0 = 10, Z0 = 12;
/** Ecken des Blechs im Raum. Unten vorn, oben hinten, rechte Kante rechtwinklig. */
export const blechEcken = ({ b, b2, dy, dz }: Blech): P3[] => [[X0, Y0 + dy, Z0], [X0 + b, Y0 + dy, Z0], [X0 + b2, Y0, Z0 + dz], [X0, Y0, Z0 + dz]];

export function blechBild(p: Blech, o: { wahl?: BlechArt[] } = {}): S {
  const m = 2.1, loes = !o.wahl, w = blechHoehe(p, 'wahr'), oben = Z0 + (loes ? w : p.dz), ox = 330, oy = 58 + oben * m, R = risse(ox, oy, m), E = blechEcken(p);
  const s = blatt(oy + (loes ? 50 : 90 + 1.5 * (p.dy + p.dz) + 34), loes ? 'Wahre Fläche durch Paralleldrehen' : 'Schräges Blech in Vorderansicht und Seitenansicht');
  achsen(s, ox, oy, 262, 210, oben * m + 24, 26);
  wort(s, 90, 24, 'V', { fill: C.GRAU }); wort(s, 600, 24, 'SL', { fill: C.GRAU });
  zug(s, E.map(R.V), { fill: HELL, 'data-flaeche': 'V' }, true);
  strich(s, R.SL(E[0]), R.SL(E[3]), { ...BREIT, 'stroke-width': 3 });
  const yb = R.V(E[0])[1], yt = R.V(E[3])[1];
  if (loes) {
    // Paralleldrehen in SL um die untere Kante, dann waagrecht nach V
    const f = R.SL(E[0]), t = R.SL(E[3]), D0: Pt = [f[0], f[1] - w * m];
    s.append(el('path', { d: `M${t.join(',')} A${w * m},${w * m} 0 0 1 ${D0.join(',')}`, fill: 'none', ...BL, 'marker-end': ref(s, 'L') }));
    strich(s, f, D0, { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '10 5' });
    strich(s, f, t, { stroke: C.L, 'stroke-width': 3.4 });
    wort(s, D0[0] + 10, (f[1] + D0[1]) / 2, `w_L = ${zahl(w)}`, { fill: C.L, 'text-anchor': 'start', 'font-weight': 600 });
    strich(s, D0, [R.V([X0 + p.b2, 0, 0])[0], D0[1]], BL);
    for (const x of [X0, X0 + p.b2]) strich(s, R.V([x, 0, Z0 + p.dz]), R.V([x, 0, Z0 + w]), BL);
    zug(s, [E[0], E[1], [X0 + p.b2, 0, Z0 + w], [X0, 0, Z0 + w]].map((q) => R.V(q as P3)), { stroke: C.L, 'stroke-width': 2.6, 'stroke-dasharray': '10 5', 'data-flaeche': 'wahr' }, true);
    wort(s, R.V([X0, 0, 0])[0] - 4, D0[1] - 10, 'wahre Fläche', { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
    strich(s, R.V(E[0]), f, { stroke: C.GRAU });
    return s;
  }
  strich(s, R.V(E[3]), R.SL(E[3]), { stroke: C.GRAU }); strich(s, R.V(E[0]), R.SL(E[0]), { stroke: C.GRAU });
  mV(s, yt, yb, R.V(E[1])[0] - 34, String(p.dz), R.V(E[1])[0]); strich(s, R.V(E[2]), [R.V(E[1])[0], yt]);
  mH(s, R.V(E[2])[0], R.V(E[3])[0], yt - 20, String(p.b2), yt);
  mH(s, R.V(E[1])[0], R.V(E[0])[0], oy + 34, String(p.b), yb);
  mH(s, R.SL(E[3])[0], R.SL(E[0])[0], yt - 20, String(p.dy), yt, yb);
  const mk = 1.5, yu = oy + 60 + mk * (p.dy + p.dz);
  o.wahl!.forEach((art, i) => {
    const x = 146 + i * 154, h = blechHoehe(p, art) * mk, q = (u: number, v: number): Pt => [x - u * mk, yu - v];
    zug(s, [q(0, 0), q(p.b, 0), q(p.b2, h), q(0, h)], { fill: '#f4f7fa', 'data-flaeche': art }, true);
    wort(s, x - (p.b / 2) * mk, yu + 28, 'ABCD'[i], { fill: C.L, 'font-size': 24, 'font-weight': 700 });
  });
  return s;
}

// ================================================================= dgk7: Seil durch den Pfosten
export interface Pfosten { x: Pt; y: Pt; A: P3; B: P3 }
export type Aus = 'vorn' | 'rechts' | 'hinten';
export const PH = 100; // Höhe des Pfostens in mm
export const seil = ({ A, B }: Pfosten, t: number) => A.map((a, i) => a + (B[i] - a) * t) as P3;
/** Durchstosspunkte G (Eintritt links) und H (Austritt): Schnitt der Geraden mit allen Seitenflächen. */
export function durchstoss(p: Pfosten): { G: P3; H: P3; aus: Aus; tG: number; tH: number } {
  const { A, B } = p, tx = (x: number) => (A[0] - x) / (A[0] - B[0]), ty = (y: number) => (y - A[1]) / (B[1] - A[1]);
  const tG = tx(p.x[1]);
  const [aus, tH] = ([['rechts', tx(p.x[0])], [B[1] > A[1] ? 'vorn' : 'hinten', ty(B[1] > A[1] ? p.y[1] : p.y[0])]] as [Aus, number][]).sort((a, b) => a[1] - b[1])[0];
  return { G: seil(p, tG), H: seil(p, tH), aus, tG, tH };
}
export function pfostenBild(p: Pfosten, loes = false): S {
  const m = 2.15, ox = 356, oy = 28 + 106 * m, R = risse(ox, oy, m), { G, H, tH } = durchstoss(p), g = { stroke: C.V, 'stroke-width': 2.6 };
  const s = blatt(oy + 106 * m + (loes ? 26 : 96), 'Seil AB durch einen Holzpfosten');
  achsen(s, ox, oy, 150 * m, loes ? 106 * m + 14 : 92, 106 * m, 106 * m + (loes ? 0 : 70));
  const [xr, xl] = p.x, [yh, yv] = p.y;
  kasten(s, R.V([xl, 0, PH]), R.V([xr, 0, 0]), { fill: '#fdf3d6' }); kasten(s, R.D([xl, yh, 0]), R.D([xr, yv, 0]), { fill: '#fdf3d6' });
  if (loes) kasten(s, R.SL([0, yh, PH]), R.SL([0, yv, 0]), { fill: '#fdf3d6' });
  wort(s, 62, 24, 'V', { fill: C.GRAU }); wort(s, 62, oy + 106 * m, 'D', { fill: C.GRAU }); if (loes) wort(s, 612, 24, 'SL', { fill: C.GRAU });
  for (const x of [xl, xr]) { const q = R.D([x, 0, 0]); if (!loes) strich(s, q, R.D([x, yh, 0]), { stroke: C.GRAU }); }
  if (!loes) {
    mH(s, R.V([xl, 0, 0])[0], ox, oy + 106 * m + 54, String(xl), R.D([0, yv, 0])[1], oy);
    mH(s, R.V([xr, 0, 0])[0], ox, oy + 106 * m + 22, String(xr), R.D([0, yv, 0])[1], oy);
    // Kleines Mass: Zahl über der x-Achse, sonst liegt sie auf den Hilfslinien
    const eng = yh < 14, yz = oy - 20; mV(s, oy, R.D([0, yh, 0])[1], ox + 30, eng ? '' : String(yh), ox);
    if (eng) { strich(s, [ox + 30, oy], [ox + 30, yz - 14]); txt(s, ox + 22, yz, String(yh), { 'text-anchor': 'middle', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${ox + 22} ${yz})` }); }
    mV(s, oy, R.D([0, yv, 0])[1], ox + 62, String(yv), R.D([xr, 0, 0])[0]);
    strich(s, R.D([xr, yh, 0]), [ox + 38, R.D([0, yh, 0])[1]]);
    for (const f of [R.V, R.D]) strich(s, f(p.A), f(p.B), g);
  } else {
    const ans: [(q: P3) => Pt, (q: P3) => boolean, string][] = [
      [R.V, (q) => q[0] < xr + 1e-6 || q[0] > xl || q[1] > yv - 1e-6, 'V'], [R.D, () => true, 'D'], [R.SL, (q) => q[1] < yh + 1e-6 || q[1] > yv - 1e-6 || q[0] > xl - 1e-6, 'SL']];
    // Hilfsebene senkrecht zur Draufsicht schneidet aus dem Pfosten ein Rechteck
    kasten(s, R.V([G[0], 0, PH]), R.V([H[0], 0, 0]), { fill: C.L, 'fill-opacity': 0.14, stroke: C.L, 'stroke-width': 1.3 });
    for (const q of [G, H]) { strich(s, R.V(q), R.D(q), { ...BL, 'stroke-dasharray': '4 3' }); strich(s, R.V(q), R.SL(q), { ...BL, 'stroke-dasharray': '4 3' }); }
    for (const [f, frei, k] of ans) {
      strich(s, f(p.A), f(G), g); strich(s, f(G), f(H), { ...g, 'stroke-dasharray': '7 5', 'data-innen': k });
      const pts = reihe(200, (t) => seil(p, tH + (1 - tH) * t)), i = pts.findIndex(frei);
      if (i) strich(s, f(H), i > 0 ? f(pts[i]) : f(p.B), { ...g, 'stroke-dasharray': '7 5', 'data-verdeckt': k });
      if (i >= 0) strich(s, f(pts[i]), f(p.B), g);
      const z = { V: '″', D: '′', SL: '‴' }[k]!;
      for (const [q, n] of [[G, 'G'], [H, 'H']] as [P3, string][]) { punkt(s, f(q)); name(s, f(q), n + z, 0, k === 'D' ? 26 : -12, { fill: C.L }); }
    }
  }
  for (const [f, z] of [[R.V, '″'], [R.D, '′'], ...(loes ? [[R.SL, '‴']] : [])] as [(q: P3) => Pt, string][])
    for (const [q, n] of [[p.A, 'A'], [p.B, 'B']] as [P3, string][]) { punkt(s, f(q), C.INK, 3.6); name(s, f(q), n + z, z === '‴' ? 18 : n === 'A' ? -6 : 4, -11); }
  return s;
}

// ================================================================= dgk8: Kegel parallel zur Achse geschnitten
export interface Kegel { D: number; h: number; e: number; z: number }
export const kegelR = ({ D, h }: Kegel, z: number) => (D / 2) * (1 - z / h);
/** Höchster Punkt der Hyperbel und halbe Breite auf der Höhe z. */
export const scheitel = (p: Kegel) => p.h * (1 - (2 * p.e) / p.D);
export const halbeBreite = (p: Kegel, z: number) => Math.sqrt(Math.max(0, kegelR(p, z) ** 2 - p.e ** 2));
/** Punkt der Hyperbel, t = −1 bis 1 (Fusspunkte vorn und hinten bei ±1). */
export const hyperbel = (p: Kegel, t: number): P3 => { const y = t * halbeBreite(p, 0); return [p.e, y, p.h * (1 - (2 * Math.hypot(p.e, y)) / p.D)]; };

export function kegelBild(p: Kegel, loes = false): S {
  const { D, h, e, z } = p, R = D / 2, m = Math.min(168 / D, 176 / h), ox = 188, oy = 30 + h * m, K = risse(ox, oy, m, R * m + 66, 2 * R * m + 96);
  const s = blatt(oy + 66 + D * m + (loes ? 26 : 26), 'Kegel mit Schnitt parallel zur Achse'), zs = scheitel(p), y0 = halbeBreite(p, 0), yz = halbeBreite(p, z);
  // V: abgeschnittener Teil mit Strich-Zweipunktlinie
  zug(s, [K.V([e, 0, 0]), K.V([e, 0, zs]), K.V([0, 0, h]), K.V([-R, 0, 0])], {}, true);
  linie(s, '05.1', ...K.V([e, 0, zs]), ...K.V([R, 0, 0]), { punktMin: 2 }); linie(s, '05.1', ...K.V([R, 0, 0]), ...K.V([e, 0, 0]), { punktMin: 2 });
  achse(s, K.V([0, 0, h]), K.V([0, 0, 0]));
  // D
  const w = Math.acos(e / R), bog = (a: number, b: number, f = R): P3[] => reihe(90, (t) => [f * Math.cos(a + (b - a) * t), f * Math.sin(a + (b - a) * t), 0]);
  if (loes) { zug(s, bog(0, 2 * Math.PI, kegelR(p, z)).map(K.D), { stroke: C.L, 'stroke-width': 1.3 }); }
  zug(s, bog(w, 2 * Math.PI - w).map(K.D), {}, true);
  zug(s, bog(-w, w).map(K.D), { 'stroke-width': LB.schmal, 'stroke-dasharray': '16 3 2 3 2 3' });
  achse(s, K.D([R, 0, 0]), K.D([-R, 0, 0])); achse(s, K.D([0, -R, 0]), K.D([0, R, 0]));
  // SL
  if (loes) zug(s, reihe(120, (t) => hyperbel(p, 2 * t - 1)).map(K.SL), { fill: HELL, stroke: C.L, 'stroke-width': 2.6, 'data-kurve': 'SL' });
  zug(s, [K.SL([0, -R, 0]), K.SL([0, 0, h]), K.SL([0, R, 0])], {}, true);
  achse(s, K.SL([0, 0, h]), K.SL([0, 0, 0]));
  // Hilfsschnitt auf der Höhe z
  strich(s, [K.V([R, 0, z])[0] - 8, K.V([0, 0, z])[1]], [K.SL([0, R, z])[0] + 8, K.V([0, 0, z])[1]], BL);
  if (!loes) {
    wort(s, K.SL([0, 0, 0])[0], K.SL([0, 0, h * 0.44])[1] + 8, '?', { fill: C.L, 'font-size': 30, 'font-weight': 700, ...HALO });
    mV(s, K.V([0, 0, h])[1], oy, K.V([R, 0, 0])[0] - 60, String(h), K.V([R, 0, 0])[0]); strich(s, K.V([0, 0, h]), [K.V([R, 0, 0])[0], K.V([0, 0, h])[1]]);
    mV(s, K.V([0, 0, z])[1], oy, K.V([R, 0, 0])[0] - 28, String(z), K.V([R, 0, 0])[0]);
    mH(s, K.V([e, 0, 0])[0], ox, oy + 32, String(e), oy);
    mH(s, K.SL([0, -R, 0])[0], K.SL([0, R, 0])[0], oy + 42, `⌀${D}`, oy);
    wort(s, K.SL([0, 0, 0])[0] - 60, oy + 98, 'Blau: waagrechter', { fill: C.L, 'text-anchor': 'start', dx: -40 }); wort(s, K.SL([0, 0, 0])[0] - 60, oy + 124, 'Hilfsschnitt', { fill: C.L, 'text-anchor': 'start', dx: -40 });
    return s;
  }
  for (const v of [-1, 1]) {
    const P: P3 = [e, v * yz, z], d = K.D(P), sl = K.SL(P), eck: Pt = [sl[0], d[1]];
    strich(s, d, eck, BL); strich(s, eck, sl, BL); punkt(s, d); punkt(s, sl);
    punkt(s, K.SL([e, v * y0, 0]));
  }
  strich(s, K.V([e, 0, z]), K.D([e, yz, 0]), BL); punkt(s, K.V([e, 0, z]));
  const g = K.D([0, 0, 0])[1], x0 = K.SL([0, 0, 0])[0];
  line(s, x0 - R * m * 0.9, g - R * m * 0.9, x0 + R * m * 0.9, g + R * m * 0.9); wort(s, x0 + R * m * 0.9 + 6, g + R * m * 0.9 - 14, '45°', { 'text-anchor': 'start' });
  strich(s, K.V([e, 0, zs]), K.SL([e, 0, zs]), { stroke: C.GRAU }); punkt(s, K.SL([e, 0, zs])); punkt(s, K.V([e, 0, zs]));
  return s;
}

// ================================================================= dgk9: Übergang von rund auf eckig
export interface Uebergang { D: number; a: number; h: number }
/** Kante von der Ecke E (oben) zum Punkt P auf dem unteren Kreis, ganz vorn. */
export const uebKante = ({ D, a, h }: Uebergang): Strecke => [[a / 2, a / 2, h], [0, D / 2, 0]];
export const uebLaengen = (p: Uebergang) => { const [E, P] = uebKante(p), l = Math.hypot(E[0] - P[0], E[1] - P[1]); return { l, w: Math.hypot(l, p.h) }; };

export function uebergangBild(p: Uebergang, loes = false): S {
  const { D, a, h } = p, R = D / 2, r = a / 2, m = Math.min(200 / D, 180 / h), ox = 210, oy = 58 + h * m, K = risse(ox, oy, m, R * m + 44), [E, P] = uebKante(p), { l, w } = uebLaengen(p);
  const s = blatt(oy + 44 + D * m + (loes ? 34 : 72), 'Übergangskörper von rund auf eckig');
  zug(s, [K.V([r, 0, h]), K.V([-r, 0, h]), K.V([-R, 0, 0]), K.V([R, 0, 0])], {}, true);
  for (const v of [-1, 1]) strich(s, K.V([v * r, r, h]), K.V([0, R, 0]));
  achse(s, K.V([0, 0, h]), K.V([0, 0, 0]));
  oval(s, K.D([0, 0, 0]), R * m, R * m); kasten(s, K.D([r, -r, 0]), K.D([-r, r, 0]));
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const q of [[0, y * R, 0], [x * R, 0, 0]] as P3[]) strich(s, K.D([x * r, y * r, 0]), K.D(q));
  achse(s, K.D([R, 0, 0]), K.D([-R, 0, 0])); achse(s, K.D([0, -R, 0]), K.D([0, R, 0]));
  for (const [f, z] of [[K.V, '″'], [K.D, '′']] as [(q: P3) => Pt, string][]) {
    strich(s, f(E), f(P), { stroke: C.L, 'stroke-width': 3.4 });
    punkt(s, f(E)); punkt(s, f(P));
    name(s, f(E), 'E' + z, -18, z === '″' ? -6 : 0, { fill: C.L }); name(s, f(P), 'P' + z, 22, z === '″' ? -8 : 22, { fill: C.L });
  }
  if (!loes) {
    mH(s, K.V([r, 0, h])[0], K.V([-r, 0, h])[0], K.V([0, 0, h])[1] - 28, String(a), K.V([0, 0, h])[1]);
    mV(s, K.V([0, 0, h])[1], oy, K.V([R, 0, 0])[0] - 32, String(h), K.V([R, 0, 0])[0]); strich(s, K.V([r, 0, h]), [K.V([R, 0, 0])[0], K.V([0, 0, h])[1]]);
    mH(s, K.D([R, 0, 0])[0], K.D([-R, 0, 0])[0], K.D([0, R, 0])[1] + 56, `⌀${D}`, K.D([0, 0, 0])[1]);
    wort(s, 350, 40, 'Oben: Vierkant', { 'text-anchor': 'start' }); wort(s, 350, 66, 'Unten: Kreis', { 'text-anchor': 'start' });
    wort(s, 350, 92, 'Schmale Linien:', { 'text-anchor': 'start' }); wort(s, 350, 118, 'Dreiecke im Mantel', { 'text-anchor': 'start' });
    return s;
  }
  // wahre Länge: rechtwinkliges Dreieck aus Höhe h und Länge l in der Draufsicht (wie TopDesign S. 265)
  const x0 = 420, T: Pt = [x0, oy - h * m], F: Pt = [x0, oy], Q: Pt = [x0 + l * m, oy];
  strich(s, K.V([-r, 0, h]), T, { stroke: C.GRAU }); strich(s, K.V([-R, 0, 0]), Q, { stroke: C.GRAU });
  strich(s, T, F, BREIT); strich(s, F, Q, { stroke: C.L, 'stroke-width': 3.4 }); strich(s, T, Q, { stroke: C.L, 'stroke-width': 3.4, 'stroke-dasharray': '10 5', 'data-wahr': 'w' });
  wort(s, x0 - 10, (T[1] + F[1]) / 2, `h = ${zahl(h)}`, { 'text-anchor': 'end' });
  wort(s, x0 + (l * m) / 2, oy + 28, `l_D = ${zahl(l)}`, { fill: C.L, 'font-weight': 600 });
  wort(s, (T[0] + Q[0]) / 2 + 12, (T[1] + Q[1]) / 2, `w_L = ${zahl(w)}`, { fill: C.L, 'font-weight': 600, 'text-anchor': 'start' });
  const c = K.D([(E[0] + P[0]) / 2, (E[1] + P[1]) / 2, 0]);
  wort(s, c[0] + 8, c[1] - 4, 'l_D', { fill: C.L, 'text-anchor': 'start' });
  return s;
}
