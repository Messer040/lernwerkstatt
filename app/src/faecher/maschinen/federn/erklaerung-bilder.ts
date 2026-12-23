// Bausteine für die Bild-Erklärungen Federn: Merkmal gelb zeigen, Felder, Wege ab L_0, eigene Kennlinien.
// Die Lage entspricht genau den Funktionen in bilder.ts (federbild, tafel, belastung, kombi, werkstoffe …).
import { C, blatt, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import { feld, halo, ring, wort } from '../riemen-ketten/erklaerung-bilder';
import { FEDER } from './aufgaben';
import * as B from './bilder';
import type { Art, Form, Paket } from './bilder';

export { balken, bezeichnung, feld, halo, ring, tafel } from '../riemen-ketten/erklaerung-bilder';
type S = SVGSVGElement;
export type P = [number, number];
const FS = 21;
const zug = (p: P[]) => `M${p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}`;
export const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
/** Name ohne Klammer. */
export const kurz = (a: Art) => FEDER[a][0].split(' (')[0];

// ---------- Federarten ----------
/** Merkmal im grossen Federbild gelb. */
export const merk = (a: Art): Bild => {
  const b: Bild = () => B.federbild(a), R = (...r: [number, number, number, number?][]) => r.reduce<Bild>((q, [x, y, rx, ry]) => ring(q, 320 + x, 170 + y, rx, ry ?? rx), b), H = (...d: P[][]) => dazu(b, (s) => d.forEach((q) => halo(s, zug(q.map(([x, y]) => [320 + x, 170 + y] as P)), 26)));
  switch (a) {
    case 'zug': return R([-155, 0, 58], [155, 0, 58]);
    case 'druck': return R([-122, 0, 26, 84], [122, 0, 26, 84]);
    case 'drehstab': return R([-166, -8, 58, 88], [104, 62, 58, 88]);
    case 'spiral': return R([0, 0, 128]);
    case 'dreh': return H([[-56, -61], [-111, 57]], [[83, -79], [138, 39]]);
    case 'blatt': return R([0, 52, 170, 60]);
    case 'teller': return R([-142, 0, 74, 52], [142, 0, 74, 52]);
    case 'form': return R([0, 88, 78, 46]);
    case 'membran': return R([-135, 0, 90]);
    case 'gummi': return R([0, 0, 104, 74]);
    case 'ring': return R([0, -90, 140, 34], [0, 90, 140, 34]);
  }
};
/** Feld A bis D (bei drei Bildern liegt C unten in der Mitte) gelb. */
export const zelle = (b: Bild, i: number, drei = false): Bild => {
  const y = 4 + Math.floor(i / 2) * 210, h = 202;
  return feld(b, drei && i === 2 ? [160, y, 320, h] : [4 + (i % 2) * 320, y, 312, h]);
};
/** Vier Federn mit ihren Namen darunter. */
export const namen = (t: Art[]): Bild => mitZeilen(() => B.tafel(t), [`A ${kurz(t[0])} · B ${kurz(t[1])}`, `C ${kurz(t[2])} · D ${kurz(t[3])}`]);

// ---------- Werkstoff ----------
/** Kurve eines Werkstoffs (0 Federstahl, 1 Baustahl, 2 Grauguss) gelb, ganz oder nur der elastische Anfang. */
export const stoffKurve = (b: Bild, w: number, elastisch = false): Bild => dazu(b, (s) => halo(s, `M80,295 ${(elastisch ? ['l88,-196', 'l42,-93', 'q12,-14 24,-26'] : ['l88,-196 q14,-28 60,-34 l34,-2', 'l42,-93 l8,8 l10,-5 l10,5 l10,-5 l12,3 q120,-78 220,-72 q50,4 78,34', 'q36,-43 84,-70'])[w]}`, 18));

// ---------- Kennlinien ----------
const FO: Record<Form, (u: number) => number> = { linear: (u) => u, progressiv: (u) => 0.25 * u + 0.75 * u ** 3, degressiv: (u) => 1 - (0.25 * (1 - u) + 0.75 * (1 - u) ** 3) };
const formP = (f: Form, x: number, y: number, w: number, h: number, bis = 1): P[] => Array.from({ length: 31 }, (_, i) => [x + (w * bis * i) / 30, y - h * FO[f]((bis * i) / 30)] as P);
/** Kurve in B.kennArten gelb. */
export const formGelb = (b: Bild, f: Form): Bild => dazu(b, (s) => halo(s, zug(formP(f, 310, 285, 270, 225)), 16));
/** Kurve in B.gleicherEndpunkt gelb, bis = Anteil des Wegs. */
export const endGelb = (b: Bild, f: Form, bis = 1): Bild => dazu(b, (s) => halo(s, zug(formP(f, 110, 285, 400, 225, bis)), 16));
/** Gleiche Wegstücke, und wie viel Kraft jedes Stück dazu braucht. */
export const stufen = (f: Form): Bild => () => {
  const s = blatt(330, 'Kraftzunahme bei gleichen Wegstücken'), x0 = 110, y0 = 285, w = 380, h = 220, X = (u: number) => x0 + u * w, Y = (v: number) => y0 - v * h;
  for (let i = 0; i < 4; i++) {
    const a = i / 4, b = (i + 1) / 4;
    s.append(el('rect', { x: X(a), y: Y(FO[f](b)), width: w / 4, height: (FO[f](b) - FO[f](a)) * h, fill: '#f3c1d4', stroke: C.F, 'stroke-width': 1.4 }));
    line(s, X(b), y0, X(b), Y(FO[f](b)), { stroke: C.L, 'stroke-dasharray': '4 4' });
  }
  s.append(el('path', { d: zug(formP(f, x0, y0, w, h)), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 3 }));
  achsen(s, x0, y0, w, h, 's', 'F');
  return s;
};
function achsen(s: S, x0: number, y0: number, w: number, h: number, ls: string, lF: string, unten = 27) {
  line(s, x0, y0, x0 + w + 26, y0, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, y0 - h - 26, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, x0 + 12, y0 - h - 14, lF, { 'font-size': FS, fill: C.F, 'font-weight': 600 }); txt(s, x0 + w + 28, y0 + unten, ls, { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
}
export interface DgO { sm: number; Fm: number; tx?: [number, string][]; ty?: [number, string][]; lin: [P[], string?][]; fl?: P[][]; blass?: P[][]; W?: [number, number, string][]; titel?: string; ls?: string; lF?: string }
/** Eigenes Kennliniendiagramm: Werte an den Achsen mit Hilfslinien, Geraden, orange Arbeitsflächen. */
export const dg = (o: DgO): Bild => () => {
  const s = blatt(355, o.titel ?? 'Kennlinie der Feder'), x0 = 130, y0 = 285, w = 420, h = 220, X = (a: number) => x0 + (a / o.sm) * w, Y = (a: number) => y0 - (a / o.Fm) * h, q = (p: P[]) => p.map(([a, b]) => [X(a), Y(b)] as P);
  for (const p of o.blass ?? []) s.append(el('path', { d: `${zug(q(p))}z`, fill: '#e2e7ee', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '5 4' }));
  for (const p of o.fl ?? []) s.append(el('path', { d: `${zug(q(p))}z`, fill: C.V, 'fill-opacity': 0.22, stroke: C.V, 'stroke-width': 1.4 }));
  const F = (a: number) => { const l = o.lin[0][0], i = Math.max(1, l.findIndex((p) => p[0] >= a - 1e-9)), [u, v] = [l[i - 1], l[i]]; return u[1] + ((v[1] - u[1]) * (a - u[0])) / (v[0] - u[0]); };
  for (const [a, t] of o.tx ?? []) { line(s, X(a), y0 + 5, X(a), Y(F(a)), { stroke: C.L, 'stroke-dasharray': '5 4' }); txt(s, X(a), y0 + 28, t, { 'font-size': FS, fill: C.L, 'text-anchor': 'middle' }); }
  for (const [a, t] of o.ty ?? []) { const p = (o.tx ?? []).find(([x]) => Math.abs(F(x) - a) < 1e-6 * o.Fm); line(s, x0 - 5, Y(a), p ? X(p[0]) : x0 + 5, Y(a), { stroke: C.F, 'stroke-dasharray': '5 4' }); txt(s, x0 - 10, Y(a) + 7, t, { 'font-size': FS, fill: C.F, 'text-anchor': 'end' }); }
  for (const [p, f] of o.lin) s.append(el('path', { d: zug(q(p)), fill: 'none', stroke: f ?? C.STAHLRAND, 'stroke-width': 3 }));
  achsen(s, x0, y0, w, h, o.ls ?? 's in mm', o.lF ?? 'F in N', o.tx?.length ? 56 : 27);
  for (const [a, b, t] of o.W ?? []) wort(s, X(a), Y(b) + 8, t, { 'font-size': 23, 'font-weight': 700, fill: C.V });
  return s;
};
/** Gerade durch den Nullpunkt in den kombi-Bildern gelb. */
export const kombiGelb = (b: Bild, R: number): Bild => dazu(b, (s) => { const x = Math.min(9.6, 8 / R); halo(s, zug([[300, 290], [300 + x * 29, 290 - R * x * 28.75]]), 16); });
/** Paketlinie im Tellerraster gelb. */
export const paketGelb = (b: Bild, p: Paket): Bild => dazu(b, (s) => halo(s, zug(B.paketLinie(p).map(([a, F]) => [270 + 76 * a, 300 - 74 * F] as P)), 18));
/** Bausteine eines Pakets: Schichten abwechselnd gelb und weiss, mit Zahl der Teller. */
export const schichten = (p: Paket): Bild => () => {
  const o = { ri: 46, ra: 120, h: 20, t: 11 }, H = p.reduce((a, n) => a + o.h + n * o.t, 0), s = blatt(H + 60, 'Tellerpaket mit gezählten Schichten');
  let y = 30;
  p.forEach((n, i) => {
    const h = o.h + n * o.t;
    s.append(el('rect', { x: 50, y, width: 560, height: h, fill: i % 2 ? '#eef2f7' : '#fff0a8' }));
    txt(s, 340, y + h / 2 + 7, `Schicht ${i + 1}: ${n} Teller`, { 'font-size': FS, 'font-weight': 600 });
    y += h;
  });
  B.paket(s, 190, 30, p, o);
  return s;
};

// ---------- Längen ----------
/** Balken: grau = Länge der Feder, blau = Federweg bis L_0. [Name, Länge, Text zur Länge, Text zum Weg] */
export const wege = (L0: number, z: [string, number, string, string?][]): Bild => () => {
  const s = blatt(20 + z.length * 84, 'Federlänge und Federweg ab der ungespannten Länge'), x0 = 158, k = 450 / L0;
  z.forEach(([n, L, a, b], i) => {
    const y = 18 + i * 84, x = x0 + L * k;
    txt(s, 14, y + 28, n, { 'font-size': 20 });
    s.append(el('rect', { x: x0, y, width: L * k, height: 40, fill: '#dbe4ee', stroke: C.INK, 'stroke-width': 1.6 }));
    wort(s, (x0 + x) / 2, y + 28, a, { fill: C.L, 'font-weight': 600 });
    if (b) { s.append(el('rect', { x, y, width: (L0 - L) * k, height: 40, fill: '#8fbbe8', stroke: C.INK, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' })); txt(s, x0 + 450, y + 64, b, { 'font-size': FS, fill: C.L, 'font-weight': 700, 'text-anchor': 'end' }); }
  });
  return s;
};
/** Spalte a bis d im Bild der vier Längen gelb. */
export const spalte = (b: Bild, i: number): Bild => feld(b, [18 + i * 158, 24, 130, 312]);
/** Federweg im Bild der Längen: von L_0 hinunter bis zum Zustand L_n. */
export const wegImBild: Bild = dazu(() => B.laengen(), (s) => {
  line(s, 20, 110, 626, 110, { stroke: C.L, 'stroke-dasharray': '7 5', 'stroke-width': 1.8 });
  line(s, 326, 110, 326, 176, { stroke: C.L, 'stroke-width': 2.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, 318, 176, 350, 176, { stroke: C.L, 'stroke-width': 1.4 });
  txt(s, 308, 151, 's', { 'font-size': 24, fill: C.L, 'font-weight': 700 });
});

// ---------- Probetest ----------
/** Schräge Stange: Gewichtskraft und ihr Anteil längs der Stange. */
export const hangBild = (al: number, FG: string, FH?: string): Bild => () => {
  const s = blatt(330, 'Gewichtskraft an der schrägen Stange'), w = (al * Math.PI) / 180, c = Math.cos(w), q = Math.sin(w), x = 330, y = 110, G = 170, X = (t: number): P => [x - t * c, y + t * q];
  const [a, b] = [X(-205), X(250)];
  line(s, a[0], a[1], b[0], b[1], { 'stroke-width': 22, stroke: C.INK }); line(s, a[0], a[1], b[0], b[1], { 'stroke-width': 18, stroke: '#d5dbe3' });
  line(s, b[0], b[1], b[0] + 190, b[1], { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  s.append(el('path', { d: `M${b[0] + 120},${b[1]}A120,120 0 0 0 ${(b[0] + 120 * c).toFixed(1)},${(b[1] - 120 * q).toFixed(1)}`, fill: 'none', stroke: C.L, 'stroke-width': 2 }));
  txt(s, b[0] + 132, b[1] - 12, `α = ${al}°`, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  kraft(s, x, y, x, y + G, FG, x + 14, y + G - 6, { 'font-size': FS });
  if (FH) { const e = X(G * q); line(s, e[0], e[1], x, y + G, { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); kraft(s, x, y, e[0], e[1], FH, Math.min(e[0] + 10, x - 60), e[1] - 46, { 'font-size': FS, 'text-anchor': 'end' }); }
  s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.INK }));
  return s;
};
/** Kreisfläche mit Durchmesser und Kraft in Achsrichtung. */
export const kreisBild = (titel: string, d: string, F: string, zug = false): Bild => () => {
  const s = blatt(260, titel), x = 160, y = 130;
  s.append(el('circle', { cx: x, cy: y, r: 84, fill: '#ffe98a', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, x - 100, y, x + 100, y); mittellinie(s, x, y - 100, x, y + 100);
  line(s, x - 59, y + 59, x + 59, y - 59, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, x + 59, y - 59, x + 84, y - 84, { stroke: C.L, 'stroke-width': 1.6 }); txt(s, x + 90, y - 84, d, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  // Seitenansicht mit der Kraft
  s.append(el('rect', { x: 330, y: y - 30, width: 130, height: 60, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 })); mittellinie(s, 316, y, 474, y);
  if (zug) kraft(s, 460, y, 556, y, F, 500, y - 18, { 'font-size': FS }); else { s.append(el('rect', { x: 330, y: y - 48, width: 26, height: 96, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 })); kraft(s, 556, y, 464, y, F, 500, y - 18, { 'font-size': FS }); }
  return s;
};
/** Zeile der Tellertabelle gelb. */
export const zeile = (b: Bild, r: number): Bild => feld(b, [40, 240 + (r + 1) * 36, 580, 36]);
