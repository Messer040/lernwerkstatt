// Bilder zum Kapitel «CAD-Systemtechnik und Arbeitsplanung» (TopDesign Kap. 11 und 12, S. 189–211; 22.12.2026).
// Eigene Motive im weissen Stil. Referenzen: TopDesign S. 191, 193, 196–203, 207–209 (Darstellung), K1033 (Drahtmodell), K0059 (abgesetzter Zapfen mit Fase).
// Schrift mindestens 19 Einheiten (Handy 390 px ab etwa 10 px), darum auch die Masszahlen.
import { C, LB, MASS, blatt, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
type A = Record<string, string | number>;
type P2 = [number, number];
const FS = 19;
const mitte: A = { 'text-anchor': 'middle' };
const BREIT = LB.breit + 0.6;
const FL = '#eef2f7';
const R = (s: S, x: number, y: number, w: number, h: number, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, rx: 6, ...o }));
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const K = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) => line(s, x1, y1, x2, y2, { 'stroke-width': BREIT, 'stroke-linecap': 'round', ...o });
const poly = (s: Element, p: P2[], o: A = {}) => s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: FL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round', ...o }));
function pfeil(s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK, w = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 12;
  line(s, x1, y1, x2 - Math.cos(a) * k * 0.8, y2 - Math.sin(a) * k * 0.8, { stroke: farbe, 'stroke-width': w });
  poly(s, [[x2, y2], [x2 - k * Math.cos(a - 0.4), y2 - k * Math.sin(a - 0.4)], [x2 - k * Math.cos(a + 0.4), y2 - k * Math.sin(a + 0.4)]], { fill: farbe, stroke: 'none' });
}
let zaehler = 0;
/** Schraffur 45° (NA: schmale Volllinie), eigene Ausschnitt-ID. */
function schraffur(s: S, p: P2[], o: { links?: boolean; dicht?: number } = {}) {
  const id = `cc${++zaehler}h`, d = o.dicht ?? 9;
  s.append(el('defs', {}, el('pattern', { id, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: `rotate(${o.links ? -45 : 45})` }, el('line', { x1: 0, y1: 0, x2: 0, y2: d, stroke: C.INK, 'stroke-width': 1.5 }))));
  poly(s, p, { fill: `url(#${id})`, stroke: 'none' });
}

// ---------- CAD-System: Hardware und Software ----------
export const ZWEIGE = ['Rechner', 'Peripheriegeräte', 'Betriebssysteme', 'Anwendersoftware'] as const;
const ZWEIG_ZEILEN = [['Rechner'], ['Peripherie-', 'geräte'], ['Betriebs-', 'systeme'], ['Anwender-', 'software']];
/** beispiele: pro Zweig eine Liste. */
export function systembaum(beispiele?: string[][]): S {
  const n = beispiele ? Math.max(...beispiele.map((b) => b.length)) : 0;
  const s = blatt(242 + n * 32 + (n ? 14 : 0), 'Aufbau eines CAD-Systems');
  const kasten = (x: number, y: number, w: number, t: string, f: string) => { R(s, x - w / 2, y, w, 40, { fill: f }); T(s, x, y + 26, t, { ...mitte, 'font-weight': 600 }); };
  const xs = [82, 241, 400, 559];
  const L = (...p: P2[]) => s.append(el('polyline', { points: p.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  L([320, 50], [320, 68]); L([161, 86], [161, 68], [479, 68], [479, 86]);
  for (const [m, a, b] of [[161, xs[0], xs[1]], [479, xs[2], xs[3]]]) { L([m, 126], [m, 146]); L([a, 166], [a, 146], [b, 146], [b, 166]); }
  kasten(320, 10, 150, 'CAD-System', '#fff');
  kasten(161, 86, 130, 'Hardware', '#d6e2f3'); kasten(479, 86, 130, 'Software', '#f9dfe0');
  ZWEIGE.forEach((_, i) => {
    R(s, xs[i] - 77, 166, 154, 64, { fill: '#fff' });
    const t = ZWEIG_ZEILEN[i];
    t.forEach((x, j) => T(s, xs[i], 205 + (j - (t.length - 1) / 2) * 24, x, { ...mitte, 'font-weight': 600 }));
    if (beispiele) {
      R(s, xs[i] - 77, 238, 154, n * 32 + 8, { fill: '#f4f7fb', stroke: '#9fb2c8', 'stroke-width': 1.5 });
      beispiele[i].forEach((b, j) => T(s, xs[i], 262 + j * 32, b, mitte));
    }
  });
  return s;
}

// ---------- Teilsysteme der computerunterstützten Produktion ----------
export type Pfad = 'cad-cap' | 'cap-cam' | 'cad-caq' | 'cap-pps' | 'pps-cap' | 'cap-caq' | 'caq-cap' | 'pps-cam' | 'cam-pps' | 'caq-cam' | 'cam-caq';
const PFADE: Record<Pfad, [number, number, number, number]> = {
  'cad-cap': [320, 92, 320, 156], 'cap-cam': [320, 232, 320, 296], 'cad-caq': [390, 54, 514, 54],
  'cap-pps': [250, 178, 126, 178], 'pps-cap': [126, 212, 250, 212], 'cap-caq': [390, 178, 514, 178], 'caq-cap': [514, 212, 390, 212],
  'pps-cam': [126, 318, 250, 318], 'cam-pps': [250, 352, 126, 352], 'caq-cam': [514, 318, 390, 318], 'cam-caq': [390, 352, 514, 352],
};
/** marken: Pfad → Buchstabe (orange). leer: dieses Teilsystem bekommt ein Fragezeichen. */
export function verbund(o: { marken?: Partial<Record<Pfad, string>>; leer?: string } = {}): S {
  const s = blatt(392, 'Teilsysteme der computerunterstützten Produktion');
  const box = (x: number, y: number, w: number, h: number, t: string, f: string) => {
    const q = o.leer === t;
    R(s, x, y, w, h, { fill: f, rx: 10, ...(q ? { stroke: C.V, 'stroke-width': 3 } : {}) });
    T(s, x + w / 2, y + h / 2 + 8, q ? '?' : t, { ...mitte, 'font-weight': 700, 'font-size': 24, ...(q ? { fill: C.V } : {}) });
  };
  box(14, 16, 108, 360, 'PPS', '#f9e3e3'); box(518, 16, 108, 360, 'CAQ', '#dcdcda');
  box(250, 16, 140, 74, 'CAD', '#d6e2f3'); box(250, 158, 140, 74, 'CAP', '#d6e2f3'); box(250, 298, 140, 74, 'CAM', '#d6e2f3');
  for (const [k, [x1, y1, x2, y2]] of Object.entries(PFADE) as [Pfad, [number, number, number, number]][]) {
    const m = o.marken?.[k];
    pfeil(s, x1, y1, x2, y2, m ? C.V : C.GRAU, m ? 4 : 2.5);
    if (m) {
      const cx = (x1 + x2) / 2 + (y1 === y2 ? (y1 === 178 || y1 === 318 ? -20 : 20) : 0), cy = (y1 + y2) / 2 - (y1 === y2 ? 0 : 4); // übereinander liegende Pfeile: Kreise versetzt
      s.append(el('circle', { cx, cy, r: 16, fill: '#fff', stroke: C.V, 'stroke-width': 2.5 }));
      T(s, cx, cy + 7, m, { ...mitte, 'font-weight': 700, 'font-size': 20, fill: C.V });
    }
  }
  return s;
}

// ---------- Ebenentechnik: Buchse im Halbschnitt ----------
export const EBENEN = ['Körperkanten', 'Mittellinie', 'Bemassung', 'Schraffur', 'Zeichnungsrahmen'] as const;
/** Halbschnitt: oben Ansicht, unten Schnitt. teil 0 = Bund links, 1 = Bund rechts. an = Nummern der eingeblendeten Ebenen (0–4). */
export function ebenen(an: readonly number[], teil: 0 | 1 = 0): S {
  const s = blatt(400, 'Zeichnung mit Ebenen');
  s.setAttribute('data-absicht', 'halbschnitt'); // Bild-Check: Absatzkante nur in der Ansichtshälfte, unten ist Schnitt
  const D = teil ? [76, 48, 26] : [84, 52, 30], b = teil ? 18 : 24, L = teil ? 96 : 84, k = 2.3, y = 165;
  const x0 = 320 - (L * k) / 2, x1 = x0 + L * k, xb = teil ? x1 - b * k : x0 + b * k;
  const [R1, R2, r] = D.map((d) => (d * k) / 2), hat = (i: number) => an.includes(i);
  const xa = teil ? x1 : x0, xz = teil ? x0 : x1; // xa = Seite mit Bund
  if (hat(3)) schraffur(s, [[xa, y + r], [xa, y + R1], [xb, y + R1], [xb, y + R2], [xz, y + R2], [xz, y + r]]);
  if (hat(0)) {
    poly(s, [[xa, y - R1], [xb, y - R1], [xb, y - R2], [xz, y - R2], [xz, y + R2], [xb, y + R2], [xb, y + R1], [xa, y + R1]], { fill: 'none' });
    K(s, xb, y - R1, xb, y); // Absatzkante in der Ansichtshälfte bis zur Mittellinie
    K(s, xa, y + r, xz, y + r);
  }
  if (hat(1)) mittellinie(s, x0 - 16, y, x1 + 16, y);
  if (hat(2)) {
    const li = teil ? xz : xa, re = teil ? xa : xz, Rl = teil ? R2 : R1, Rr = teil ? R1 : R2;
    massV(s, y - Rl, y + Rl, li - 44, `⌀${teil ? D[1] : D[0]}`, li);
    massV(s, y - Rr, y + Rr, re + 76, `⌀${teil ? D[0] : D[1]}`, re);
    // Innendurchmesser im Halbschnitt: ein Masspfeil, Masslinie über die Mittellinie hinaus
    line(s, re, y + r, re + 40 + MASS.ueberstand, y + r);
    line(s, re + 40, y - 14, re + 40, y + r, { 'marker-end': ref(s, 'D') });
    txt(s, re + 34, y - 4, `⌀${D[2]}`, { 'font-size': MASS.schrift, fill: C.L, transform: `rotate(-90 ${re + 34} ${y - 4})` });
    const yu = y + R1 + 34;
    if (teil) massH(s, xb, x1, yu, `${b}`, y + R1); else massH(s, x0, xb, yu, `${b}`, y + R1);
    massH(s, x0, x1, yu + 34, `${L}`, y + (teil ? R2 : R1), y + (teil ? R1 : R2));
  }
  if (hat(4)) {
    s.append(el('rect', { x: 14, y: 12, width: 612, height: 376, fill: 'none', stroke: C.INK, 'stroke-width': BREIT }));
    const sx = 390, sy = 340;
    s.append(el('rect', { x: sx, y: sy, width: 236, height: 48, fill: 'none', stroke: C.INK, 'stroke-width': BREIT }));
    line(s, sx, sy + 24, 626, sy + 24); line(s, sx + 90, sy, sx + 90, 388); line(s, sx + 170, sy + 24, sx + 170, 388);
  } else s.append(el('rect', { x: 14, y: 12, width: 612, height: 376, fill: 'none', stroke: '#c3cdd8', 'stroke-width': 1 })); // Bildschirmrand
  return gross(s, FS);
}

// ---------- Tabelle ----------
export interface Spalte { t: string; w: number; l?: boolean }
/** Tabelle mit Kopfzeile. hl = Zeilen oder «Zeile,Spalte» orange. */
export function tabelle(titel: string, sp: Spalte[], zeilen: string[][], o: { hl?: (number | string)[]; y0?: number; blatt?: S; zeile?: number } = {}): S {
  const zh = o.zeile ?? 36, y0 = o.y0 ?? 8, ges = sp.reduce((a, x) => a + x.w, 0), x0 = (640 - ges) / 2;
  const s = o.blatt ?? blatt(y0 + 40 + (zeilen.length + 1) * zh + 8, titel);
  R(s, x0, y0, ges, 36, { fill: '#e7edf5', rx: 0, 'stroke-width': 1.5 });
  T(s, x0 + 10, y0 + 24, titel, { 'font-weight': 700 });
  [sp.map((x) => x.t), ...zeilen].forEach((z, i) => {
    let x = x0;
    const y = y0 + 36 + i * zh;
    z.forEach((t, j) => {
      const h = i > 0 && (o.hl?.includes(i - 1) || o.hl?.includes(`${i - 1},${j}`));
      R(s, x, y, sp[j].w, zh, { rx: 0, 'stroke-width': 1.2, fill: h ? '#fdebd8' : i ? '#fff' : '#f4f7fb' });
      T(s, sp[j].l ? x + 9 : x + sp[j].w / 2, y + zh / 2 + 6, t, { ...(sp[j].l ? {} : mitte), ...(i ? {} : { 'font-weight': 600 }), ...(h ? { fill: C.V, 'font-weight': 600 } : {}) });
      x += sp[j].w;
    });
  });
  return s;
}

// ---------- Variantentechnik: abgesetzter Bolzen ----------
export interface Var { D1: number; D2: number; D3: number; L1: number; L2: number; L3: number; F: number }
/** Bolzen in der Ansicht. Ohne v: Grundform mit den Variablen. Mit v: massstäblich mit Zahlen. */
export function bolzen(v?: Var, o: { gesamt?: string } = {}): S {
  const s = blatt(v ? 340 : 320, v ? 'Variante massstäblich' : 'Grundform mit Variablen');
  const g: Var = v ?? { D1: 50, D2: 34, D3: 20, L1: 46, L2: 30, L3: 26, F: 3 };
  const L = g.L1 + g.L2 + g.L3, k = Math.min(370 / L, 170 / g.D1), x0 = 320 - (L * k) / 2, y = 132;
  const x = [x0, x0 + g.L1 * k, x0 + (g.L1 + g.L2) * k, x0 + L * k], r = [g.D1, g.D2, g.D3].map((d) => (d * k) / 2), f = g.F * k;
  poly(s, [[x[0], y - r[0]], [x[1], y - r[0]], [x[1], y - r[1]], [x[2], y - r[1]], [x[2], y - r[2]], [x[3] - f, y - r[2]], [x[3], y - r[2] + f], [x[3], y + r[2] - f], [x[3] - f, y + r[2]], [x[2], y + r[2]], [x[2], y + r[1]], [x[1], y + r[1]], [x[1], y + r[0]], [x[0], y + r[0]]]);
  K(s, x[1], y - r[0], x[1], y + r[0]); K(s, x[2], y - r[1], x[2], y + r[1]); K(s, x[3] - f, y - r[2], x[3] - f, y + r[2]);
  mittellinie(s, x0 - 16, y, x[3] + 16, y);
  const n = (a: keyof Var, d = '') => (v ? `${d}${fmt(g[a])}` : a);
  massV(s, y - r[0], y + r[0], x0 - 42, n('D1', '⌀'), x0);
  massV(s, y - r[2], y + r[2], x[3] + 44, n('D3', '⌀'), x[3] - f);
  massV(s, y - r[1], y + r[1], x[3] + 80, n('D2', '⌀'), x[2]);
  const yu = y + r[0] + 36;
  massH(s, x[0], x[1], yu, n('L1'), y + r[0]); massH(s, x[1], x[2], yu, n('L2'), y + r[0], y + r[1]); massH(s, x[2], x[3], yu, n('L3'), y + r[1], y + r[2] - f);
  if (o.gesamt) massH(s, x[0], x[3], yu + 40, o.gesamt, y + r[0], y + r[2] - f);
  // Fase mit Hinweislinie
  const fx = x[3] - f / 2, fy = y - r[2] + f / 2;
  line(s, fx, fy, fx + 26, y - r[0] - 14); line(s, fx + 26, y - r[0] - 14, fx + 100, y - r[0] - 14);
  txt(s, fx + 30, y - r[0] - 20, v ? `${fmt(g.F)} × 45°` : 'Fase F', { 'font-size': MASS.schrift, fill: C.L });
  return gross(s, FS);
}

// ---------- Makrotechnik: Schraube mit Basispunkt und Einfügepunkt ----------
/** Sechskantschraube, Basispunkt unter dem Kopf in (x, y), Richtung w in Grad (gegen den Uhrzeiger), k = Einheiten pro mm. */
function schraube(s: S, x: number, y: number, w: number, l: number, k: number) {
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${-w})` }), hk = 6.4 * k, e = (17.8 * k) / 2, d = (10 * k) / 2, b = Math.min(26, l - 6) * k;
  const z = (q: P2[], o: A = {}) => poly(g, q, { 'stroke-width': 2, ...o });
  z([[-hk, -e], [0, -e], [0, e], [-hk, e]], { fill: '#d5e3f3' });
  for (const t of [-e / 2, e / 2]) g.append(el('line', { x1: -hk, x2: 0, y1: t, y2: t, stroke: C.INK, 'stroke-width': 2 }));
  z([[0, -d], [l * k - k, -d], [l * k, -d + k], [l * k, d - k], [l * k - k, d], [0, d]], { fill: '#d5e3f3' });
  g.append(el('line', { x1: l * k - k, x2: l * k - k, y1: -d, y2: d, stroke: C.INK, 'stroke-width': 2 }));
  g.append(el('line', { x1: l * k - b, x2: l * k - b, y1: -d, y2: d, stroke: C.INK, 'stroke-width': 2 }));
  for (const t of [-1, 1]) g.append(el('line', { x1: l * k - b, x2: l * k - k, y1: t * d * 0.84, y2: t * d * 0.84, stroke: C.INK, 'stroke-width': 1 }));
  s.append(g);
}
export function makro(p: { x: number; y: number; w: number; l: number }, fertig = false): S {
  const s = blatt(430, 'Makro einfügen'), k = 4.4, X = (v: number) => 44 + v * k, Y = (v: number) => 384 - v * k;
  for (let i = 0; i <= 80; i += 10) { line(s, X(i), Y(0), X(i), Y(80), { stroke: '#dbe3ec' }); line(s, X(0), Y(i), X(80), Y(i), { stroke: '#dbe3ec' }); }
  for (let i = 20; i <= 80; i += 20) { T(s, X(i), Y(0) + 24, `${i}`, { ...mitte, fill: C.L }); T(s, X(0) - 8, Y(i) + 6, `${i}`, { 'text-anchor': 'end', fill: C.L }); }
  pfeil(s, X(0), Y(0), X(84), Y(0), C.L); pfeil(s, X(0), Y(0), X(0), Y(84), C.L);
  T(s, X(84) + 6, Y(0) + 6, 'X', { fill: C.L, 'font-weight': 700 }); T(s, X(0) + 10, Y(84) + 12, 'Y', { fill: C.L, 'font-weight': 700 });
  const a = (p.w * Math.PI) / 180, ex = X(p.x), ey = Y(p.y), l = p.l * k;
  if (fertig) schraube(s, ex, ey, p.w, p.l, k);
  line(s, ex, ey, ex + Math.cos(a) * (l + 24), ey - Math.sin(a) * (l + 24), { stroke: C.GRAU, 'stroke-dasharray': '10 5' });
  line(s, ex, ey, ex + 66, ey, { stroke: C.GRAU });
  const rb = 46;
  s.append(el('path', { d: `M${ex + rb},${ey}A${rb},${rb} 0 0 0 ${ex + rb * Math.cos(a)},${ey - rb * Math.sin(a)}`, fill: 'none', stroke: C.V, 'stroke-width': 2 }));
  if (!fertig) T(s, ex + 54 * Math.cos(a / 2) + 2, ey - 54 * Math.sin(a / 2) + 8, `${p.w}°`, { fill: C.V, 'font-weight': 600 });
  s.append(el('circle', { cx: ex, cy: ey, r: 6, fill: C.V }));
  T(s, ex + (fertig ? 52 : -40), ey + 25, `E (${p.x} | ${p.y})`, { fill: C.V, 'font-weight': 600 });
  if (fertig) s.append(el('circle', { cx: ex + Math.cos(a) * l, cy: ey - Math.sin(a) * l, r: 6, fill: C.M }));
  // Makro aus der Bibliothek
  R(s, 452, 14, 180, 196, { fill: '#f7f9fc', stroke: '#9fb2c8' });
  T(s, 542, 42, 'Bibliothek', { ...mitte, 'font-weight': 700 });
  const kb = 2.6, xb = 542 - ((p.l - 6.4) * kb) / 2;
  schraube(s, xb, 92, 0, p.l, kb);
  s.append(el('circle', { cx: xb, cy: 92, r: 6, fill: C.V }));
  massH(s, xb, xb + p.l * kb, 142, `${p.l}`, 104);
  T(s, 542, 172, 'Basispunkt:', { ...mitte, fill: C.V }); T(s, 542, 196, 'unter dem Kopf', { ...mitte, fill: C.V });
  return gross(s, FS);
}

// ---------- Räumliche Körper (isometrisch, Blick von vorn links oben) ----------
type Iso = (x: number, y: number, z: number) => P2;
const iso = (k: number, ox: number, oy: number): Iso => (x, y, z) => [ox + (x - y) * 0.866 * k, oy - (x + y) * 0.5 * k - z * k];
const VORN = '#d5e3f3', OBEN = '#eaf1f9', LINKS = '#b9cfe8';
const linie = (s: S, a: P2, b: P2, o: A = {}) => K(s, a[0], a[1], b[0], b[1], o);
const kreis = (f: (t: number) => P2): P2[] => Array.from({ length: 72 }, (_, i) => f((i * Math.PI) / 36));
/** Quader ab (x, y, z). */
function quader(s: S, q: Iso, [x, y, z]: number[], [l, t, h]: number[], f: string[] = [VORN, OBEN, LINKS]) {
  poly(s, [q(x, y, z), q(x + l, y, z), q(x + l, y, z + h), q(x, y, z + h)], { fill: f[0] });
  poly(s, [q(x, y, z + h), q(x + l, y, z + h), q(x + l, y + t, z + h), q(x, y + t, z + h)], { fill: f[1] });
  poly(s, [q(x, y, z), q(x, y + t, z), q(x, y + t, z + h), q(x, y, z + h)], { fill: f[2] });
}
/** Stehender Zylinder, Mitte (x, y), ab z. */
function zylinder(s: S, q: Iso, [x, y, z]: number[], d: number, h: number, f: string[] = [VORN, OBEN]) {
  const r = d / 2, ring = (zz: number) => kreis((t) => q(x + r * Math.cos(t), y + r * Math.sin(t), zz));
  const o = ring(z + h), u = ring(z), li = (a: P2[]) => a.reduce((m, p) => (p[0] < m[0] ? p : m)), re = (a: P2[]) => a.reduce((m, p) => (p[0] > m[0] ? p : m));
  const ul = li(u), ur = re(u), rest = u.filter((p) => p[1] >= ul[1]).sort((a, b) => a[0] - b[0]);
  poly(s, [li(o), ...rest, ur, re(o)], { fill: f[0] });
  poly(s, o, { fill: f[1] });
}
/** Runde Öffnung in einer Deckfläche mit sichtbarer Innenwand. */
function loch(s: S, q: Iso, [x, y, z]: number[], d: number) {
  poly(s, kreis((t) => q(x + (d / 2) * Math.cos(t), y + (d / 2) * Math.sin(t), z)), { fill: '#6f8197' });
}

export type Modell = '2D' | 'draht' | 'flaeche' | 'volumen';
export const MODELLE: Record<Modell, string> = { '2D': '2D-Kantenmodell', draht: '3D-Kantenmodell', flaeche: '3D-Flächenmodell', volumen: '3D-Volumenmodell' };
const G = { L: 84, H: 50, Ls: 40, h: 27, T: 42, bx: 62, bz: 25, d: 20 };
/** Stufenklotz mit Bohrung als Modell. Flächen- und Volumenmodell sind am linken Ende aufgeschnitten. */
function modellIn(s: S, m: Modell, k: number, ox: number, oy: number) {
  if (m === '2D') {
    const x = ox - 105 * k * 0.72, y = oy, kk = k * 0.95, X = (v: number) => x + v * kk, Y = (v: number) => y - v * kk;
    poly(s, [[X(0), Y(0)], [X(G.L), Y(0)], [X(G.L), Y(G.H)], [X(G.Ls), Y(G.H)], [X(G.Ls), Y(G.h)], [X(0), Y(G.h)]], { fill: 'none' });
    s.append(el('circle', { cx: X(G.bx), cy: Y(G.bz), r: (G.d / 2) * kk, fill: 'none', stroke: C.INK, 'stroke-width': BREIT }));
    mittellinie(s, X(G.bx - 14), Y(G.bz), X(G.bx + 14), Y(G.bz)); mittellinie(s, X(G.bx), Y(G.bz - 14), X(G.bx), Y(G.bz + 14));
    const u = X(G.L) + 26 * kk; // Seitenansicht von links, rechts neben der Vorderansicht
    poly(s, [[u, Y(0)], [u + G.T * kk, Y(0)], [u + G.T * kk, Y(G.H)], [u, Y(G.H)]], { fill: 'none' });
    K(s, u, Y(G.h), u + G.T * kk, Y(G.h));
    for (const z of [G.bz - G.d / 2, G.bz + G.d / 2]) line(s, u, Y(z), u + G.T * kk, Y(z), { 'stroke-dasharray': '9 4', 'stroke-width': 1.4 });
    mittellinie(s, u - 8, Y(G.bz), u + G.T * kk + 8, Y(G.bz));
    return;
  }
  const q = iso(k, ox, oy), pr: P2[] = [[0, 0], [G.L, 0], [G.L, G.H], [G.Ls, G.H], [G.Ls, G.h], [0, G.h]];
  const rund = (y: number) => kreis((t) => q(G.bx + (G.d / 2) * Math.cos(t), y, G.bz + (G.d / 2) * Math.sin(t)));
  if (m === 'draht') {
    const o = { fill: 'none', 'stroke-width': 2.2 };
    for (const y of [0, G.T]) { poly(s, pr.map(([x, z]) => q(x, y, z)), o); poly(s, rund(y), o); }
    for (const [x, z] of pr) linie(s, q(x, 0, z), q(x, G.T, z), { 'stroke-width': 2.2 });
    const a = rund(0), b = rund(G.T), n = (p: P2) => p[0] * 0.5 - p[1] * 0.866; // Mantellinien: äusserste Punkte quer zur Tiefe
    for (const v of [1, -1]) { const i = a.reduce((mi, p, j) => (v * n(p) > v * n(a[mi]) ? j : mi), 0); linie(s, a[i], b[i], { 'stroke-width': 2.2 }); }
    return;
  }
  poly(s, pr.map(([x, z]) => q(x, 0, z)), { fill: VORN });
  poly(s, [q(0, 0, G.h), q(G.Ls, 0, G.h), q(G.Ls, G.T, G.h), q(0, G.T, G.h)], { fill: OBEN });
  poly(s, [q(G.Ls, 0, G.H), q(G.L, 0, G.H), q(G.L, G.T, G.H), q(G.Ls, G.T, G.H)], { fill: OBEN });
  poly(s, [q(G.Ls, 0, G.h), q(G.Ls, G.T, G.h), q(G.Ls, G.T, G.H), q(G.Ls, 0, G.H)], { fill: LINKS });
  poly(s, rund(0), { fill: '#6f8197' });
  const sch: P2[] = [q(0, 0, 0), q(0, G.T, 0), q(0, G.T, G.h), q(0, 0, G.h)];
  if (m === 'volumen') { poly(s, sch, { fill: '#fff' }); schraffur(s, sch, { dicht: Math.max(6, k * 3.4), links: true }); poly(s, sch, { fill: 'none' }); return; }
  // Flächenmodell: innen hohl. Durch die Öffnung sieht man Boden und Rückwand.
  const id = `cc${++zaehler}c`;
  s.append(el('defs', {}, el('clipPath', { id }, el('polygon', { points: sch.map((p) => p.join(',')).join(' ') }))));
  poly(s, sch, { fill: '#fff8e6', stroke: 'none' });
  const g = el('g', { 'clip-path': `url(#${id})` });
  poly(g, [q(0, 0, 0), q(G.L, 0, 0), q(G.L, G.T, 0), q(0, G.T, 0)], { fill: '#f3e3b8', 'stroke-width': 1.5 });
  s.append(g);
  poly(s, sch, { fill: 'none' });
}
export function modell(m: Modell): S {
  const s = blatt(m === '2D' ? 230 : 330, 'Rechnermodell eines Stufenklotzes');
  modellIn(s, m, 2.6, m === '2D' ? 330 : 270, m === '2D' ? 190 : 312);
  return s;
}
/** Drei Modelle nebeneinander mit Buchstaben. */
export function modelle3(ms: Modell[]): S {
  const s = blatt(262, 'Drei Rechnermodelle desselben Körpers');
  ms.forEach((m, i) => { modellIn(s, m, 1.72, 70 + i * 213, 206); T(s, 106 + i * 213, 248, 'ABC'[i], { ...mitte, 'font-weight': 700, 'font-size': 24 }); });
  return s;
}

// ---------- Subtraktionsmethode: Quader − Zylinder − Quader = Körper ----------
export interface Stufe { L: number; T: number; H: number; a: number; c: number; d: number } // a = Länge der Stufe, c = Tiefe des Absatzes
export function subtraktion(p: Stufe): S {
  const s = blatt(346, 'Volumenkörper mit der Subtraktionsmethode'), k = 1.5, bl: A = { fill: C.L, 'font-weight': 600 }, h = p.H - p.c;
  const ox = 56, oy = 170, q = iso(k, ox + 8, oy);
  const mitteVon = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dreiMasse = (i: Iso, l: number, t: number, hh: number) => {
    const m1 = mitteVon(i(0, 0, 0), i(l, 0, 0)), m2 = mitteVon(i(0, 0, 0), i(0, t, 0)), m3 = mitteVon(i(l, 0, 0), i(l, 0, hh));
    T(s, m1[0] + 8, m1[1] + 22, `${l}`, bl); T(s, m2[0] - 8, m2[1] + 22, `${t}`, { ...bl, 'text-anchor': 'end' }); T(s, m3[0] + 7, m3[1] + 6, `${hh}`, bl);
  };
  quader(s, q, [0, 0, 0], [p.L, p.T, p.H]); dreiMasse(q, p.L, p.T, p.H);
  T(s, 215, 120, '−', { ...mitte, 'font-size': 34, 'font-weight': 700 });
  const q2 = iso(k, 268, 150);
  zylinder(s, q2, [0, 0, 0], p.d, h, ['#f8d9c4', '#fdeee2']);
  T(s, 268, 186, `⌀${p.d}`, { ...bl, ...mitte }); T(s, 268 + p.d * 0.92 + 8, 144 - (h * k) / 2, `${h}`, bl);
  T(s, 350, 120, '−', { ...mitte, 'font-size': 34, 'font-weight': 700 });
  const q3 = iso(k, 432, 160);
  quader(s, q3, [0, 0, 0], [p.a, p.T, p.c], ['#f8d9c4', '#fdeee2', '#efc3a5']); dreiMasse(q3, p.a, p.T, p.c);
  // Ergebnis unten
  T(s, 210, 286, '=', { ...mitte, 'font-size': 34, 'font-weight': 700 });
  stufe(s, iso(k, 320, 334), p);
  return s;
}
function stufe(s: S, q: Iso, p: Stufe) {
  const h = p.H - p.c;
  quader(s, q, [p.a, 0, 0], [p.L - p.a, p.T, p.H]);
  quader(s, q, [0, 0, 0], [p.a, p.T, h]);
  // ein Körper: keine Kante zwischen den beiden Teilen der Vorderseite
  poly(s, [q(0, 0, 0), q(p.L, 0, 0), q(p.L, 0, p.H), q(p.a, 0, p.H), q(p.a, 0, h), q(0, 0, h)], { fill: VORN });
  loch(s, q, [p.a / 2, p.T / 2, h], p.d);
}

// ---------- Reihenfolge der Verknüpfung: Platte, Zapfen, Bohrung ----------
export interface Zapfen { l: number; t: number; D: number; h: number; d: number }
export function zapfenplatte(p: Zapfen): S {
  const s = blatt(300, 'Platte mit durchbohrtem Zapfen'), k = 2.1, q = iso(k, 320, 288);
  quader(s, q, [0, 0, 0], [p.l, p.l, p.t]);
  zylinder(s, q, [p.l / 2, p.l / 2, p.t], p.D, p.h);
  loch(s, q, [p.l / 2, p.l / 2, p.t + p.h], p.d);
  return s;
}
/** Zwei Schnitte: links falsch (fall 0 = Bohrung vor dem Zapfen, 1 = Bohrung nur so tief wie der Zapfen), rechts richtig. */
export function zapfenSchnitt(p: Zapfen, fall: number): S {
  const s = blatt(250, 'Schnitt: falsch und richtig'), k = 3;
  const bild = (cx: number, von: number, bis: number, t: string, f: string) => { // Bohrung von Höhe von bis bis
    const Y = (z: number) => 190 - z * k, X = (x: number) => cx + x * k, H = p.t + p.h, r = p.d / 2, a = p.l / 2, D = p.D / 2;
    const aus: P2[] = [[X(-a), Y(0)], [X(a), Y(0)], [X(a), Y(p.t)], [X(D), Y(p.t)], [X(D), Y(H)], [X(-D), Y(H)], [X(-D), Y(p.t)], [X(-a), Y(p.t)]];
    schraffur(s, aus);
    poly(s, [[X(-r), Y(von)], [X(r), Y(von)], [X(r), Y(bis)], [X(-r), Y(bis)]], { fill: '#fff' });
    poly(s, aus, { fill: 'none' });
    for (const z of [von, bis]) if (z === 0 || z === H) K(s, X(-r), Y(z), X(r), Y(z));
    mittellinie(s, cx, Y(H) - 14, cx, Y(0) + 14);
    T(s, cx, 236, t, { ...mitte, 'font-weight': 700, fill: f });
  };
  const H = p.t + p.h;
  bild(165, fall ? p.t : 0, fall ? H : p.t, 'falsch', C.V); bild(475, 0, H, 'richtig', C.M);
  return s;
}

// ---------- Mitte der Toleranzwerte: Kontur mit Nut ----------
export function kontur(m: { B: string; N: string; H: string }): S {
  const s = blatt(320, 'Kontur mit tolerierten Massen'), x0 = 170, x1 = 440, n0 = 255, n1 = 355, y0 = 90, yt = 160, y1 = 240;
  poly(s, [[x0, y1], [x1, y1], [x1, y0], [n1, y0], [n1, yt], [n0, yt], [n0, y0], [x0, y0]]);
  massH(s, n0, n1, 50, m.N, y0, undefined, { aussen: m.N.length > 7 }); massH(s, x0, x1, 282, m.B, y1); massV(s, y0, y1, 124, m.H, x0);
  return gross(s, FS);
}

// ---------- Modell über eine neutrale Datei in ein anderes CAD bringen ----------
/** Schritte wie TopDesign S. 203 (dort mit DXF für die 2D-Zeichnung), hier heutiger Stand: STEP für das 3D-Modell. */
export const KONVERT = ['Datei aus System A', 'Umwandlung', 'Einlesen', 'Modell in System B'] as const;
/** frage = Nummern der leeren Felder. */
export function konvert(frage: readonly number[]): S {
  const s = blatt(210, 'Weg der Daten von System A zu System B'), w = 134;
  const zeilen = [['Datei aus', 'System A'], ['Umwandlung'], ['Einlesen'], ['Modell in', 'System B']];
  T(s, 77, 26, 'CAD-System A', { ...mitte, fill: C.L, 'font-weight': 600 }); T(s, 563, 26, 'CAD-System B', { ...mitte, fill: C.L, 'font-weight': 600 });
  zeilen.forEach((z, i) => {
    const x = 10 + i * 162, q = frage.includes(i);
    R(s, x, 44, w, 74, { fill: q ? '#fdebd8' : '#eaf1f9', ...(q ? { stroke: C.V } : {}) });
    if (q) T(s, x + w / 2, 90, `Feld ${i + 1}: ?`, { ...mitte, fill: C.V, 'font-weight': 700, 'font-size': 20 });
    else z.forEach((t, j) => T(s, x + w / 2, 87 + (j - (z.length - 1) / 2) * 24, t, mitte));
    if (i < 3) pfeil(s, x + w + 2, 81, x + 160, 81, C.L);
  });
  for (const [x, a] of [[239, 'in eine'], [401, 'der']] as const) { pfeil(s, x, 152, x, 122, C.INK, 2); T(s, x, 172, a, mitte); T(s, x, 196, 'STEP-Datei', mitte); }
  return s;
}

// ---------- Austauschformate: Was steckt in der Datei? ----------
export type Inhalt = 'koerper' | 'kontur' | 'netz' | 'blatt';
/** Vier Karten nebeneinander mit Buchstaben. namen: Format unter der Karte (Lösungsbild). */
export function formate(ks: readonly Inhalt[], namen?: Record<Inhalt, string>): S {
  const s = blatt(namen ? 232 : 200, 'Inhalt von vier Austauschdateien'), w = 148, pr: P2[] = [[0, 0], [84, 0], [84, 50], [40, 50], [40, 27], [0, 27]];
  ks.forEach((k, i) => {
    const x = 8 + i * 158.7, mx = x + w / 2, t: A = { 'stroke-width': 2 };
    R(s, x, 8, w, 150, { fill: '#fff', stroke: '#9fb2c8', 'stroke-width': 1.5 });
    if (k === 'koerper' || k === 'netz') {
      const q = iso(1.04, mx - 20, 143), f = (p: number[][], c: string) => poly(s, p.map((a) => q(a[0], a[1], a[2])), { fill: c, ...t });
      const T3 = 40, vo = pr.map(([a, z]) => [a, 0, z]);
      f(vo, VORN); f([[0, 0, 27], [40, 0, 27], [40, T3, 27], [0, T3, 27]], OBEN); f([[40, 0, 50], [84, 0, 50], [84, T3, 50], [40, T3, 50]], OBEN);
      f([[40, 0, 27], [40, T3, 27], [40, T3, 50], [40, 0, 50]], LINKS); f([[0, 0, 0], [0, T3, 0], [0, T3, 27], [0, 0, 27]], LINKS);
      // Bohrung: im Körper ein echter Kreis, im Netz ein Vieleck mit Dreiecken
      const n = k === 'netz' ? 8 : 48, ring = Array.from({ length: n }, (_, j) => [62 + 11 * Math.cos((j * 2 * Math.PI) / n), 0, 25 + 11 * Math.sin((j * 2 * Math.PI) / n)]);
      f(ring, '#6f8197');
      if (k === 'netz') {
        const l3 = (a: number[], b: number[]) => { const [p1, p2] = [q(a[0], a[1], a[2]), q(b[0], b[1], b[2])]; line(s, p1[0], p1[1], p2[0], p2[1], { 'stroke-width': 1 }); };
        const e = [[84, 0, 25], [84, 0, 50], [62, 0, 50], [40, 0, 50], [40, 0, 27], [40, 0, 0], [62, 0, 0], [84, 0, 0]];
        ring.forEach((a, j) => { l3(a, e[j]); l3(a, e[(j + 1) % 8]); });
        l3([40, 0, 27], [40, 0, 0]); l3([0, 0, 0], [40, 0, 27]); l3([0, 0, 27], [40, T3, 27]); l3([40, 0, 50], [84, T3, 50]); l3([40, 0, 27], [40, T3, 50]); l3([0, 0, 0], [0, T3, 27]);
      }
    } else if (k === 'kontur') {
      const X = (a: number) => mx - 57 + a * 1.36, Y = (z: number) => 116 - z * 1.36;
      poly(s, pr.map(([a, z]) => [X(a), Y(z)]), { fill: 'none', ...t }); s.append(el('circle', { cx: X(62), cy: Y(25), r: 15, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
    } else {
      s.append(el('rect', { x: mx - 62, y: 38, width: 124, height: 90, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      s.append(el('rect', { x: mx + 2, y: 110, width: 60, height: 18, fill: '#e7edf5', stroke: C.INK, 'stroke-width': 1.5 }));
      const X = (a: number) => mx - 40 + a * 0.8, Y = (z: number) => 92 - z * 0.8;
      poly(s, pr.map(([a, z]) => [X(a), Y(z)]), { fill: 'none', 'stroke-width': 1.8 }); s.append(el('circle', { cx: X(62), cy: Y(25), r: 8.8, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
      line(s, X(0), Y(0) + 2, X(0), 104, { stroke: C.L }); line(s, X(84), Y(0) + 2, X(84), 104, { stroke: C.L }); line(s, X(0), 101, X(84), 101, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    }
    T(s, mx, 188, 'ABCD'[i], { ...mitte, 'font-weight': 700, 'font-size': 24 });
    if (namen) T(s, mx, 218, namen[k], { ...mitte, 'font-weight': 700, fill: C.M });
  });
  return s;
}

// ---------- Änderung im 3D-Modell: Was hängt daran? ----------
/** stand: im Lösungsbild. Verknüpfte Dateien ziehen nach (grün), exportierte bleiben alt (orange). */
export function verknuepft(alt: number, neu: number, loesung = false): S {
  const s = blatt(300, 'Dateien rund um das 3D-Modell');
  const box = (x: number, y: number, w: number, a: string, b: string, art: 'modell' | 'link' | 'export') => {
    const f: A = art === 'modell' ? { fill: '#d6e2f3' } : !loesung ? { fill: '#fff' } : art === 'link' ? { fill: '#e2f1e6', stroke: C.M, 'stroke-width': 3 } : { fill: '#fdebd8', stroke: C.V, 'stroke-width': 3 };
    R(s, x, y, w, 68, f); T(s, x + w / 2, y + 29, a, { ...mitte, 'font-weight': 700 }); T(s, x + w / 2, y + 54, b, mitte);
  };
  const ds = `⌀${loesung ? neu : alt}`, w = 148, xs = [8, 166, 324, 482];
  for (const [i, x] of xs.entries()) {
    const link = i < 2, f = !loesung ? C.GRAU : link ? C.M : C.V, m = x + w / 2, st = loesung ? (link ? 300 : 340) : 320;
    s.append(el('polyline', { points: `${st},78 ${st},118 ${m},118 ${m},162`, fill: 'none', stroke: f, 'stroke-width': 2.5, ...(loesung && !link ? { 'stroke-dasharray': '9 5' } : {}) }));
    pfeil(s, m, 160, m, 186, f, 2.5);
  }
  box(210, 10, 220, '3D-Modell «Zapfen»', `⌀${alt} → ⌀${neu}`, 'modell');
  box(xs[0], 188, w, 'Zeichnung', ds, 'link'); box(xs[1], 188, w, 'Baugruppe', ds, 'link'); box(xs[2], 188, w, 'STEP-Datei', `⌀${alt}`, 'export'); box(xs[3], 188, w, 'PDF', `⌀${alt}`, 'export');
  if (loesung) { T(s, 161, 286, 'verknüpft: zieht nach', { ...mitte, fill: C.M, 'font-weight': 600 }); T(s, 477, 286, 'exportiert: bleibt alt', { ...mitte, fill: C.V, 'font-weight': 600 }); }
  return s;
}

// ---------- Baugruppe: Schraube mit Verknüpfungen einbauen ----------
/** Schnitt durch die Platte (Durchgangsloch), Schraube M10 × l schwebt daneben. namen: Buchstaben für Schraubenachse, Auflage, Lochachse, Plattenoberseite. Durchgangsloch ⌀11 für M10: Tabellenbuch Metall S. 220. Referenz: K0135 (Schraube ungeschnitten, Bauteile schraffiert, Spalt im Durchgangsloch). */
export function einbau(p: { l: number; t: number; namen: string[] }, fertig = false): S {
  const s = blatt(344, 'Schraube in eine Platte einbauen'), k = 3.2, yo = 128, yu = yo + p.t * k, xl = 440, r = 5.5 * k, x0 = 250, x1 = 600;
  for (const [a, b] of [[x0, xl - r], [xl + r, x1]]) { const q: P2[] = [[a, yo], [b, yo], [b, yu], [a, yu]]; poly(s, q, { fill: '#fff' }); schraffur(s, q, { dicht: 11 }); poly(s, q, { fill: 'none' }); }
  K(s, xl - r, yo, xl + r, yo); K(s, xl - r, yu, xl + r, yu); // Lochkanten; die Schraube verdeckt sie, im Spalt bleiben sie sichtbar
  const sx = fertig ? xl : 110, sy = fertig ? yo : 76;
  schraube(s, sx, sy, -90, p.l, k);
  mittellinie(s, sx, sy - 6.4 * k - 14, sx, sy + p.l * k + 14);
  if (!fertig) mittellinie(s, xl, yo - 22, xl, yu + 22);
  const marke = (n: string, x: number, y: number, tx: number, ty: number) => {
    line(s, x, y, tx, ty, { stroke: C.V, 'stroke-width': 1.8 }); s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.V }));
    s.append(el('circle', { cx: tx, cy: ty, r: 17, fill: '#fff', stroke: C.V, 'stroke-width': 2.5 })); T(s, tx, ty + 7, n, { ...mitte, 'font-weight': 700, 'font-size': 20, fill: C.V });
  };
  if (!fertig) {
    marke(p.namen[0], sx, sy + p.l * k * 0.62, 36, sy + p.l * k * 0.62); marke(p.namen[1], sx + 7 * k, sy, 202, 104);
    marke(p.namen[2], xl, yu + 16, 510, yu + 44); marke(p.namen[3], 540, yo, 580, yo - 48);
  }
  massV(s, yo, yu, x0 - 24, `${p.t}`, x0);
  if (fertig) massV(s, yu, yo + p.l * k, xl + 84, `${p.l - p.t}`, xl + 5 * k); else massV(s, sy, sy + p.l * k, 168, `${p.l}`, sx + 5 * k);
  return gross(s, FS);
}

// ---------- Arbeitsplanungsablauf ----------
export const ABLAUF = ['Analysieren des Auftrags', 'Planung der Rohteilfertigung', 'Planung vorbereitender Arbeiten', 'Planung der Fertigungsschritte', 'Planung der Kontrollmessungen'] as const;
export function ablauf(frage?: number): S {
  const s = blatt(446, 'Ablauf der Arbeitsplanung');
  ['Auftrag', ...ABLAUF, 'Fertigung des Werkstücks'].forEach((t, i) => {
    const y = 10 + i * 62, rand = i === 0 || i === 6, q = frage === i - 1;
    R(s, 150, y, 340, 42, { fill: q ? '#fdebd8' : rand ? '#f9e3e3' : '#d6e2f3', ...(q ? { stroke: C.V, 'stroke-width': 3 } : {}) });
    T(s, 320, y + 28, q ? '?' : t, { ...mitte, 'font-size': q ? 24 : 19, 'font-weight': q ? 700 : 500, ...(q ? { fill: C.V } : {}) });
    if (i < 6) pfeil(s, 320, y + 43, 320, y + 61, C.INK, 2.5);
  });
  return s;
}

// ---------- Auftragszeit als Zeitband ----------
export function zeitband(tr: string, te: string, m: number): S {
  const s = blatt(170, 'Auftragszeit'), x0 = 14, w = 612, br = 170, n = 5, b = (w - br) / n;
  R(s, x0, 50, br, 56, { fill: '#fdebd8', rx: 0 }); T(s, x0 + br / 2, 84, tr, { ...mitte, 'font-weight': 600, fill: C.V });
  for (let i = 0; i < n; i++) {
    const x = x0 + br + i * b;
    R(s, x, 50, b, 56, { fill: '#d6e2f3', rx: 0 });
    T(s, x + b / 2, 84, i === 3 ? '…' : te, { ...mitte, 'font-weight': 600, fill: C.L });
  }
  T(s, x0 + br / 2, 34, 'einmal rüsten', mitte); T(s, x0 + br + (w - br) / 2, 34, `${m} Stück`, mitte);
  pfeil(s, x0, 132, x0 + w, 132, C.INK, 2); T(s, x0 + w / 2, 160, 'Auftragszeit T', { ...mitte, 'font-weight': 700 });
  return s;
}

// ---------- Klausur: Anschlagwinkel aus vier Grundkörpern ----------
export interface Winkel { L: number; T: number; t: number; w: number; H: number; d: number; h: number } // w = Dicke der Wand, H = Höhe der Wand, d, h = Stifte
export function winkel(p: Winkel): S {
  const s = blatt(340, 'Anschlagwinkel mit zwei Stiften'), k = 2.3, q = iso(k, 262, 312), bl: A = { fill: C.L, 'font-weight': 600 };
  quader(s, q, [0, p.T - p.w, p.t], [p.L, p.w, p.H], ['#dcefe1', '#eef8f0', '#bfe0c8']);
  quader(s, q, [0, 0, 0], [p.L, p.T, p.t]);
  quader(s, q, [0, p.T - p.w, p.t], [p.L, p.w, p.H], ['#dcefe1', '#eef8f0', '#bfe0c8']);
  const ym = (p.T - p.w) / 2;
  for (const x of [p.L * 0.75, p.L * 0.25]) zylinder(s, q, [x, ym, p.t], p.d, p.h, ['#f8d9c4', '#fdeee2']);
  const m = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const a = m(q(0, 0, 0), q(p.L, 0, 0)), b = m(q(0, 0, 0), q(0, p.T, 0)), c = q(p.L, 0, p.t / 2), e = q(p.L, p.T - p.w, p.t + p.H * 0.55), f = q(0, p.T - p.w / 2, p.t + p.H);
  T(s, a[0] + 8, a[1] + 24, `${p.L}`, bl); T(s, b[0] - 8, b[1] + 24, `${p.T}`, { ...bl, 'text-anchor': 'end' });
  T(s, c[0] + 8, c[1] + 6, `${p.t}`, bl); T(s, e[0] + 8, e[1] + 6, `${p.H}`, bl); T(s, f[0] - 20, f[1] - 8, `${p.w}`, { ...bl, 'text-anchor': 'end' });
  return s;
}

// ---------- Klausur: Drehteil und Arbeitsplan ----------
/** Zapfen auf der CNC-Drehmaschine: Bund ⌀D × b, Zapfen ⌀d g6 × l mit Fase. */
export function zapfen(p: { D: number; d: number; b: number; l: number }, zeilen: string[][], hl: (number | string)[]): S {
  const zh = 36, s = blatt(262 + 36 + (zeilen.length + 1) * zh + 8, 'Zapfen und Arbeitsplan'), k = Math.min(170 / p.D, 300 / (p.b + p.l)), y = 104;
  const x0 = 300 - ((p.b + p.l) * k) / 2, xb = x0 + p.b * k, x1 = xb + p.l * k, r1 = (p.D * k) / 2, r2 = (p.d * k) / 2, f = 2 * k;
  poly(s, [[x0, y - r1], [xb, y - r1], [xb, y - r2], [x1 - f, y - r2], [x1, y - r2 + f], [x1, y + r2 - f], [x1 - f, y + r2], [xb, y + r2], [xb, y + r1], [x0, y + r1]]);
  K(s, xb, y - r1, xb, y + r1); K(s, x1 - f, y - r2, x1 - f, y + r2);
  mittellinie(s, x0 - 16, y, x1 + 16, y);
  massV(s, y - r1, y + r1, x0 - 40, `⌀${p.D}`, x0); massV(s, y - r2, y + r2, x1 + 46, `⌀${p.d} g6`, x1 - f);
  massH(s, x0, xb, y + r1 + 36, `${p.b}`, y + r1); massH(s, xb, x1, y + r1 + 36, `${p.l}`, y + r1, y + r2 - f);
  tabelle(`Arbeitsplan Zapfen, Rd ${p.D + 5} × ${p.b + p.l + 2}`, [{ t: 'Nr.', w: 50 }, { t: 'Arbeitsschritt', w: 262, l: true }, { t: 'Werkzeug, Prüfmittel', w: 230, l: true }, { t: 'n', w: 74 }], zeilen, { blatt: s, y0: 262, hl, zeile: zh });
  return gross(s, FS);
}

// ---------- Klausur: Spannstelle (Zusammenstellung im Schnitt) ----------
export const TEILE = ['Grundplatte', 'Stiftschraube', 'Druckfeder', 'Spannplatte', 'Scheibe', 'Mutter'] as const;
export function spannstelle(): S {
  const s = blatt(412, 'Spannstelle im Schnitt'), x = 320, r = 16, ga = 25;
  const platte = (xl: number, xr: number, yo: number, yu: number, loch: number, links: boolean) => {
    for (const [a, b] of [[xl, x - loch], [x + loch, xr]]) { poly(s, [[a, yo], [b, yo], [b, yu], [a, yu]], { fill: '#fff' }); schraffur(s, [[a, yo], [b, yo], [b, yu], [a, yu]], { links, dicht: 11 }); poly(s, [[a, yo], [b, yo], [b, yu], [a, yu]], { fill: 'none' }); }
  };
  // Grundplatte mit Gewindegrundloch: Kernloch mit Bohrspitze, schraffiert bis zum Kernloch
  const gp: P2[] = [[150, 300], [x - r + 3, 300], [x - r + 3, 368], [x, 375.5], [x + r - 3, 368], [x + r - 3, 300], [490, 300], [490, 396], [150, 396]];
  poly(s, gp, { fill: '#fff' }); schraffur(s, gp, { dicht: 11 }); poly(s, gp, { fill: 'none' });
  K(s, x - r + 3, 368, x + r - 3, 368); K(s, x - r, 358, x + r, 358);
  for (const v of [-1, 1]) line(s, x + v * r, 340, x + v * r, 358, { 'stroke-width': 1.2 });
  platte(190, 450, 170, 212, r + 3, true);
  for (const v of [170, 212]) K(s, x - r - 3, v, x + r + 3, v); // Lochkanten im Spalt
  // Stiftschraube, ungeschnitten
  poly(s, [[x - r + 3, 76], [x + r - 3, 76], [x + r, 79], [x + r, 341], [x + r - 3, 344], [x - r + 3, 344], [x - r, 341], [x - r, 79]], { fill: '#d5e3f3' });
  K(s, x - r, 79, x + r, 79); K(s, x - r, 300, x + r, 300); K(s, x - r, 182, x + r, 182);
  for (const v of [-1, 1]) { line(s, x + v * (r - 3), 79, x + v * (r - 3), 182, { 'stroke-width': 1.2 }); line(s, x + v * (r - 3), 300, x + v * (r - 3), 341, { 'stroke-width': 1.2 }); }
  // Druckfeder im Schnitt: Drahtquerschnitte links und rechts, Steigung versetzt
  const draht = (v: number, y: number) => s.append(el('circle', { cx: x + v * ga, cy: y, r: 6, fill: '#5a6673', stroke: C.INK, 'stroke-width': 1.5 }));
  for (let i = 0; i < 5; i++) { draht(-1, 219 + i * 18.5); if (i < 4) draht(1, 228.2 + i * 18.5); }
  // Scheibe und Mutter, ungeschnitten
  s.append(el('rect', { x: x - 36, y: 160, width: 72, height: 10, fill: '#eaf1f9', stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('rect', { x: x - 32, y: 128, width: 64, height: 32, fill: '#eaf1f9', stroke: C.INK, 'stroke-width': BREIT }));
  K(s, x - 16, 128, x - 16, 160); K(s, x + 16, 128, x + 16, 160);
  mittellinie(s, x, 60, x, 406);
  const pos = (n: number, px: number, py: number, tx: number, ty: number) => {
    line(s, px, py, tx, ty); s.append(el('circle', { cx: px, cy: py, r: 3, fill: C.INK }));
    T(s, tx + (tx < x ? -8 : 8), ty + 7, `${n}`, { 'text-anchor': tx < x ? 'end' : 'start', 'font-weight': 700, 'font-size': 22 });
  };
  pos(1, 200, 340, 116, 340); pos(2, x + 6, 96, 530, 70); pos(3, x + ga, 246.7, 530, 256); pos(4, 220, 190, 116, 190); pos(5, x + 30, 165, 530, 150); pos(6, x + 24, 140, 530, 110);
  return s;
}
