// Bilder zu Machine World 4.5 (Zahnräder): eigene Zeichnungen, gerechnet mit echter Evolventenverzahnung.
import { C, blatt, drehsinn, el, kraft, line, massV, mittellinie, ref, resultierende, txt } from '../../../../core/draw/svg';
import { zahnWinkel } from '../bilder';

type S = SVGSVGElement;
const PI = Math.PI, G = PI / 180;
const FS = 21;
const STRICHP = '14 4 3 4';
const STAHL2 = '#cfe0f3';
const n1 = (x: number) => x.toFixed(1);
const pol = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const pfad = (p: [number, number][], zu = false) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)},${n1(y)}`).join(' ') + (zu ? ' Z' : '');
const t21 = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const blau = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => t21(s, x, y, t, { fill: C.L, 'font-weight': 600, ...o });
const mitte = { 'text-anchor': 'middle' };
const bogen = (s: S, cx: number, cy: number, r: number, a1: number, a2: number, o: Record<string, string | number> = {}) => {
  const [x1, y1] = pol(cx, cy, r, a1), [x2, y2] = pol(cx, cy, r, a2);
  s.append(el('path', { d: `M${n1(x1)},${n1(y1)} A${n1(r)},${n1(r)} 0 ${Math.abs(a2 - a1) > PI ? 1 : 0} ${a2 > a1 ? 1 : 0} ${n1(x2)},${n1(y2)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, ...o }));
};

/** Umriss einzelner Zähne (Evolvente) um die Winkel `mitten`. innen: Lücken eines Hohlrades. */
function zaehne(cx: number, cy: number, r: number, m: number, z: number, mitten: number[], innen = false): [number, number][] {
  const rk = r + (innen ? 1.25 : 1) * m, rf = r - (innen ? 1 : 1.25) * m;
  const rb = Math.max(rf, r * Math.cos(20 * G));
  const st = [rf, ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => rb + q * (rk - rb))];
  const pts: [number, number][] = [];
  for (const a of mitten) {
    const h = st.map((rho): [number, number] => [rho, Math.max(0.002, zahnWinkel(rho, r, z))]);
    if (m > 10 && !innen) { // grosse Zähne: Rundung am Zahnfuss
      const f = 0.22 * m, w0 = h[0][1];
      h.splice(0, 1, ...[0, 0.25, 0.5, 0.75, 1].map((q): [number, number] => [rf + f * (1 - Math.cos((q * PI) / 2)), w0 + (f * (1 - Math.sin((q * PI) / 2))) / rf]));
    }
    for (const [rho, w] of h) pts.push(pol(cx, cy, rho, a - w));
    for (const [rho, w] of [...h].reverse()) pts.push(pol(cx, cy, rho, a + w));
  }
  return pts;
}

// ---------- Eingriff gross (Ausschnitt) ----------
/** Zwei Räder im Eingriff, stark vergrössert. Die Teilkreise berühren sich. `t` beschriftet die Masse. */
export function eingriff(t: { ha?: string; hf?: string; h?: string; p?: string; c?: string; d?: string; da?: string; df?: string } | null = null): S {
  const s = blatt(t ? 356 : 300, 'Zwei Zahnräder im Eingriff, vergrössert');
  const m = 44, z1 = 18, z2 = 24, r1 = (m * z1) / 2, r2 = (m * z2) / 2;
  const px = t ? 352 : 320, py = 150, c1 = py + r1, c2 = py - r2;
  const s1 = (2 * PI) / z1, s2 = (2 * PI) / z2;
  // Rad 2 oben: Lückenmitte in der Mitte unten, darum Zähne bei ±0,5 Teilung
  const w2 = 1.55 * s2, e2 = 1.95 * s2, ri2 = r2 - 2 * m;
  const ob = zaehne(px, c2, r2, m, z2, [-1.0, 0, 1, 2].map((i) => PI / 2 + (i - 0.5) * s2));
  const rand2: [number, number][] = [pol(px, c2, r2 - 1.25 * m, PI / 2 + e2), ...Array.from({ length: 17 }, (_, i) => pol(px, c2, ri2, PI / 2 + e2 - (2 * e2 * i) / 16)), pol(px, c2, r2 - 1.25 * m, PI / 2 - e2)];
  s.append(el('path', { d: pfad([...ob, ...rand2], true), fill: STAHL2, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  // Rad 1 unten: Zahn genau in der Mitte oben
  const ri1 = r1 - 2.4 * m, w1 = 1.5 * s1;
  const un = zaehne(px, c1, r1, m, z1, [-1, 0, 1].map((i) => -PI / 2 + i * s1));
  const ende = [pol(px, c1, r1 - 1.25 * m, -PI / 2 + w1), ...Array.from({ length: 17 }, (_, i) => pol(px, c1, ri1, -PI / 2 + w1 - (2 * w1 * i) / 16)), pol(px, c1, r1 - 1.25 * m, -PI / 2 - w1)];
  s.append(el('path', { d: pfad([...un, ...ende], true), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  // Teilkreise berühren sich im Wälzpunkt
  bogen(s, px, c1, r1, -PI / 2 - w1 - 0.06, -PI / 2 + w1 + 0.06, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': STRICHP });
  bogen(s, px, c2, r2, PI / 2 - w2, PI / 2 + w2, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': STRICHP });
  s.append(el('circle', { cx: px, cy: py, r: 4.5, fill: C.F }));
  if (!t) return s;
  const D = { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  const ra = r1 + m, rf = r1 - 1.25 * m;
  // Hilfsbögen links und rechts über das Metall hinaus
  const L1 = -PI / 2 - w1 - 14 * G, R1 = -PI / 2 + w1 + 4 * G;
  const hoehen = t.ha !== undefined || t.hf !== undefined || t.h !== undefined;
  for (const r of [ra, r1, rf]) {
    if (hoehen) bogen(s, px, c1, r, L1 - 1.2 * G, -PI / 2 - (r === ra ? s1 : w1), { stroke: C.GRAU });
    bogen(s, px, c1, r, -PI / 2 + (r === ra ? s1 : w1), R1, { stroke: C.GRAU });
  }
  const radial = (a: number, r0: number, r9: number) => { const [x1, y1] = pol(px, c1, r0, a), [x2, y2] = pol(px, c1, r9, a); line(s, x1, y1, x2, y2, D); };
  const A1 = L1 + 9.5 * G, AM = L1 + 4.6 * G;
  if (t.ha !== undefined) radial(A1, r1, ra);
  if (t.hf !== undefined) radial(A1, rf, r1);
  if (t.h !== undefined) radial(L1, rf, ra);
  const schr = (r: number, a: number, dx: number, dy: number, x: string, o = {}) => { const [x0, y0] = pol(px, c1, r, a); blau(s, x0 + dx, y0 + dy, x, o); };
  if (t.ha !== undefined) schr(r1 + m / 2, AM, 0, 6, t.ha, mitte);
  if (t.hf !== undefined) schr(r1 - 0.62 * m, AM, 0, 6, t.hf, mitte);
  if (t.h !== undefined) schr(r1 - 0.1 * m, L1, -14, 16, t.h, { 'text-anchor': 'end' });
  // Teilung auf dem Teilkreis, Mass darunter gezeichnet
  if (t.p !== undefined) {
    const rp = rf - 0.5 * m;
    for (const i of [-1, 0]) { const a = -PI / 2 + i * s1, [x1, y1] = pol(px, c1, r1, a), [x2, y2] = pol(px, c1, rp - 6, a); line(s, x1, y1, x2, y2, { stroke: C.L }); }
    bogen(s, px, c1, rp, -PI / 2 - s1, -PI / 2, D);
    schr(rp, -PI / 2 - s1 / 2, 0, 24, t.p, mitte);
  }
  // Kopfspiel zwischen Kopf von Rad 2 und Fuss von Rad 1
  if (t.c !== undefined) {
    const a = -PI / 2 + s1 / 2, [x, yf] = pol(px, c1, rf, a), yk = pol(px, c2, r2 + m, PI / 2 - s2 / 2)[1];
    line(s, x, yk, x, yf, { stroke: C.F, 'stroke-width': 4 });
    line(s, x, yf, x + 8, yf + 26, { stroke: C.L });
    blau(s, x + 8, yf + 45, t.c, mitte);
  }
  const rechts = (r: number, x: string | undefined) => { if (x !== undefined) { const [x0, y0] = pol(px, c1, r, R1); blau(s, x0 + 5, y0 + 9, x); } };
  rechts(ra, t.da); rechts(r1, t.d); rechts(rf, t.df);
  return s;
}

// ---------- Verzahnungsarten ----------
export type Verz = 'gerade' | 'schraeg' | 'pfeil' | 'doppel';
export const VERZ: Verz[] = ['gerade', 'schraeg', 'pfeil', 'doppel'];

/** Stirnrad von der Seite, Welle waagrecht. Jeder sichtbare Zahn ist aus der Schraubenlinie gerechnet. */
function radVonSeite(s: S, x: number, y: number, r: number, b: number, art: Verz, beta = 20, z = 26) {
  const stahl = { stroke: C.STAHLRAND, 'stroke-width': 1.6 };
  s.append(el('rect', { x: x - b / 2 - 46, y: y - 18, width: b + 92, height: 36, fill: '#dfe6ee', ...stahl }));
  const feld = (x1: number, x2: number, phi: (u: number) => number) => {
    s.append(el('rect', { x: x1, y: y - r, width: x2 - x1, height: 2 * r, fill: '#6f94c2', ...stahl }));
    const halb = 0.24 * ((2 * PI) / z);
    for (let i = -z; i <= z; i++) {
      const a0 = (i + 0.5) * ((2 * PI) / z), o: [number, number][] = [], u: [number, number][] = [];
      let sicht = false;
      for (let k = 0; k <= 12; k++) {
        const xx = x1 + ((x2 - x1) * k) / 12, a = a0 + phi(xx);
        const A = Math.max(-PI / 2, Math.min(PI / 2, a - halb)), B = Math.max(-PI / 2, Math.min(PI / 2, a + halb));
        if (B - A > 0.01) sicht = true;
        o.push([xx, y + r * Math.sin(A)]); u.push([xx, y + r * Math.sin(B)]);
      }
      if (sicht) s.append(el('path', { d: pfad([...o, ...u.reverse()], true), fill: '#d3e4f6', stroke: C.STAHLRAND, 'stroke-width': 0.7 }));
    }
    s.append(el('rect', { x: x1, y: y - r, width: x2 - x1, height: 2 * r, fill: 'none', ...stahl }));
  };
  const k = Math.tan(beta * G) / r;
  if (art === 'gerade') feld(x - b / 2, x + b / 2, () => 0);
  if (art === 'schraeg') feld(x - b / 2, x + b / 2, (u) => (u - x) * k);
  if (art === 'pfeil') feld(x - b / 2, x + b / 2, (u) => -Math.abs(u - x) * k);
  if (art === 'doppel') {
    const l = 13; // halbe Breite der Rille zwischen den beiden Zahnhälften
    s.append(el('rect', { x: x - l, y: y - r + 16, width: 2 * l, height: 2 * r - 32, fill: '#b9cbe0', ...stahl }));
    feld(x - b / 2, x - l, (u) => (u - x + l) * k);
    feld(x + l, x + b / 2, (u) => -(u - x - l) * k);
  }
  mittellinie(s, x - b / 2 - 62, y, x + b / 2 + 62, y);
}

/** Ein Rad gross. kraefte: Umfangskraft und Axialkraft auf den Zahn (Ausgangspunkt auf der Zahnmitte). */
export function verzahnung(art: Verz, o: { kraefte?: boolean; beta?: number; fa?: string; fu?: string; um?: boolean } = {}): S {
  const s = blatt(300, 'Stirnrad von der Seite gesehen');
  const x = 320, y = 150, r = 122, b = art === 'doppel' ? 200 : 170, be = o.beta ?? 20;
  radVonSeite(s, x, y, r, b, art, be);
  if (!o.kraefte) return s;
  const fu = 96, fa = art === 'gerade' ? 0 : Math.max(46, fu * Math.tan(be * G));
  const weg = (x0: number, r0: number) => s.append(el('circle', { cx: x0, cy: r0, r: 5, fill: C.F }));
  const k = o.um ? -1 : 1; // Drehsinn umgekehrt: beide Kräfte kehren um
  const an = (x0: number, vz: number) => {
    const y0 = y - k * 8;
    kraft(s, x0, y0, x0, y0 - k * fu);
    if (fa) kraft(s, x0, y0, x0 + k * vz * fa, y0);
    weg(x0, y0);
    // Namen mit weissem Rand, damit sie auf den Zahnlinien lesbar sind
    const name = (nx: number, ny: number, t: string, anker: string) => t21(s, nx, ny, t, { fill: C.F, 'font-weight': 700, 'text-anchor': anker, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' });
    if (o.fu) name(x0 + vz * 12, y0 - k * 56 + 7, o.fu, vz > 0 ? 'start' : 'end');
    if (o.fa && fa) name(x0 + (k * vz * fa) / 2, k > 0 ? y0 + 30 : y0 - 14, o.fa, 'middle');
  };
  if (art === 'gerade' || art === 'schraeg') an(x, 1);
  else { const q = art === 'pfeil' ? 60 : 72; an(x - q, 1); an(x + q, -1); }
  return s;
}

/** Zwei Räder A und B nebeneinander (Reihenfolge wählbar). */
export function zweiRaeder(reihe: [Verz, Verz]): S {
  const s = blatt(290, 'Zwei Stirnräder A und B von der Seite');
  reihe.forEach((a, i) => {
    const x = 165 + i * 310;
    radVonSeite(s, x, 125, 100, 130, a);
    t21(s, x, 270, 'AB'[i], { ...mitte, 'font-weight': 700 });
  });
  return s;
}

/** Vier Verzahnungsarten mit Namen (Nachschlagen). */
export function vierArten(): S {
  const s = blatt(520, 'Vier Verzahnungsarten bei Stirnrädern');
  const N: Record<Verz, string> = { gerade: 'geradverzahnt', schraeg: 'schrägverzahnt', pfeil: 'pfeilverzahnt', doppel: 'doppelschrägverzahnt' };
  VERZ.forEach((a, i) => {
    const x = 165 + (i % 2) * 310, y = 108 + Math.floor(i / 2) * 255;
    radVonSeite(s, x, y, 92, a === 'doppel' ? 160 : 130, a);
    t21(s, x, y + 130, N[a], mitte);
  });
  return s;
}

/** Axialkraft am Schrägzahn: Zahn abgewickelt, Kraft senkrecht zur Flanke, zerlegt in F_u und F_a. */
export function zahnkraft(beta: number, t: { fu?: string; fa?: string; b?: string } = {}): S {
  const s = blatt(330, 'Schräger Zahn von oben mit Kräften');
  const x = 290, y = 196, be = Math.max(beta, 8) * G;
  // Achsrichtung waagrecht, Zahn um β dazu geneigt
  mittellinie(s, 40, y, 600, y);
  t21(s, 40, y + 28, 'Achsrichtung', { fill: C.GRAU });
  const g = el('g', { transform: `rotate(${n1(be / G)} ${x} ${y})` });
  g.append(el('rect', { x: x - 165, y: y - 24, width: 330, height: 48, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, opacity: 0.75 }));
  g.append(el('line', { x1: x - 180, y1: y, x2: x + 225, y2: y, stroke: C.STAHLRAND, 'stroke-width': 1, 'stroke-dasharray': STRICHP }));
  s.append(g);
  // Winkel β zwischen Achsrichtung und Zahn
  bogen(s, x, y, 212, 0, be, { stroke: C.INK, 'stroke-width': 1.6 });
  const [bx, by] = pol(x, y, 226, be / 2);
  t21(s, bx, by + 7, t.b ?? 'β');
  const H = 150, fa = H * Math.tan(be);
  line(s, x, y - H, x + fa, y - H, { stroke: C.F, 'stroke-width': 1.2, 'stroke-dasharray': '6 5' });
  line(s, x + fa, y, x + fa, y - H, { stroke: C.F, 'stroke-width': 1.2, 'stroke-dasharray': '6 5' });
  resultierende(s, x, y, x + fa, y - H);
  kraft(s, x, y, x, y - H);
  kraft(s, x, y, x + Math.max(fa, 22), y);
  s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.F }));
  t21(s, x - 12, y - H + 22, t.fu ?? 'F_u', { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  t21(s, x + fa + 14, y - 36, t.fa ?? 'F_a', { fill: C.F, 'font-weight': 600 });
  t21(s, x + fa + 14, y - H + 22, 'F', { fill: C.R, 'font-weight': 600 });
  return s;
}

// ---------- Kegelräder ----------
export type Kegel = 'gerade' | 'schraeg' | 'bogen';
export const KEGEL: Kegel[] = ['gerade', 'schraeg', 'bogen'];
/** Kegelräder von oben (Blick in Achsrichtung). Das Kreuz in der Mitte ist die Kegelspitze. */
export function kegelraeder(reihe: Kegel[], namen?: string[]): S {
  const s = blatt(280, 'Kegelräder in Achsrichtung gesehen');
  const n = reihe.length, z = 20, ra = 94, ri = 50;
  reihe.forEach((art, i) => {
    const cx = n === 1 ? 320 : 110 + i * 210, cy = 122;
    s.append(el('circle', { cx, cy, r: ra, fill: '#6f94c2', stroke: C.STAHLRAND, 'stroke-width': 2 }));
    const th = (q: number) => {
      const r = ri + q * (ra - ri), e = 26;
      if (art === 'schraeg') return Math.asin(e / ri) - Math.asin(e / r);
      if (art === 'bogen') return 0.1 * q + 0.34 * q * q;
      return 0;
    };
    for (let k = 0; k < z; k++) {
      const a0 = (k * 2 * PI) / z, w = 0.25 * ((2 * PI) / z);
      const A: [number, number][] = [], B: [number, number][] = [];
      for (let j = 0; j <= 8; j++) {
        const q = j / 8, r = ri + q * (ra - ri), a = a0 + th(q);
        A.push(pol(cx, cy, r, a - w)); B.push(pol(cx, cy, r, a + w));
      }
      s.append(el('path', { d: pfad([...A, ...B.reverse()], true), fill: '#d3e4f6', stroke: C.STAHLRAND, 'stroke-width': 0.8 }));
    }
    s.append(el('circle', { cx, cy, r: ri, fill: '#dfe6ee', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    s.append(el('circle', { cx, cy, r: 20, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    mittellinie(s, cx - ra - 8, cy, cx + ra + 8, cy); mittellinie(s, cx, cy - ra - 8, cx, cy + ra + 8);
    t21(s, cx, 260, namen?.[i] ?? 'ABC'[i], { ...mitte, 'font-weight': namen ? 400 : 700 });
  });
  return s;
}

// ---------- Zahnflanken ----------
export type Kurve = 'evolvente' | 'ortho' | 'epi' | 'hypo';
export const KURVEN: Kurve[] = ['evolvente', 'ortho', 'epi', 'hypo'];
/** Entstehung einer Flankenkurve: gespannter Faden oder rollender Kreis. Ohne Namen. */
export function kurve(art: Kurve): S {
  const s = blatt(300, 'Ein Punkt zeichnet eine Kurve');
  const dick = { fill: 'none', stroke: C.V, 'stroke-width': 4 };
  const punkt = (x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.V, stroke: '#fff', 'stroke-width': 1 }));
  if (art === 'evolvente') {
    const cx = 235, cy = 196, r = 84;
    s.append(el('circle', { cx, cy, r, fill: '#e4edf7', stroke: C.STAHLRAND, 'stroke-width': 2.4 }));
    mittellinie(s, cx - r - 12, cy, cx + r + 12, cy); mittellinie(s, cx, cy - r - 12, cx, cy + r + 12);
    const P = (t: number): [number, number] => { const a = -PI / 2 + t; return [cx + r * (Math.cos(a) + t * Math.sin(a)), cy + r * (Math.sin(a) - t * Math.cos(a))]; };
    const st = (t: number): [number, number] => P(-t); // nach links aufgewickelt, nach rechts gespiegelt
    const sp = ([x, y]: [number, number]): [number, number] => [2 * cx - x, y];
    for (const t of [0.6, 1.1, 1.6, 2.0]) {
      const k = sp(pol(cx, cy, r, -PI / 2 - t)), e = sp(st(t));
      line(s, k[0], k[1], e[0], e[1], { stroke: C.INK, 'stroke-width': 1.4 });
      s.append(el('circle', { cx: k[0], cy: k[1], r: 3, fill: C.INK }));
    }
    s.append(el('path', { d: pfad(Array.from({ length: 41 }, (_, i) => sp(st((i / 40) * 2)))), ...dick }));
    for (const t of [0, 0.6, 1.1, 1.6, 2.0]) punkt(...sp(st(t)));
    return s;
  }
  const kreise: [number, number][] = [], pts: [number, number][] = [], N = 4;
  let r = 42, f: (t: number) => { c: [number, number]; p: [number, number] };
  if (art === 'ortho') {
    r = 46;
    const x0 = 320 - PI * r, y0 = 190;
    line(s, x0 - 40, y0, x0 + 2 * PI * r + 40, y0, { 'stroke-width': 2.4, stroke: C.STAHLRAND });
    s.append(el('rect', { x: x0 - 40, y: y0, width: 2 * PI * r + 80, height: 26, fill: '#e4edf7' }));
    f = (t) => ({ c: [x0 + r * t, y0 - r], p: [x0 + r * t - r * Math.sin(t), y0 - r + r * Math.cos(t)] });
  } else {
    const aus = art === 'epi', R = aus ? 170 : 200, cx = 320, cy = aus ? 292 : 246, v = aus ? 1 : -1;
    r = aus ? 42 : 46;
    const ganz = (2 * PI * r) / R, a0 = -PI / 2 - ganz / 2, d = 14 * G;
    // Grundkreis als Teil einer Scheibe (aussen rollen) oder eines Ringes (innen rollen)
    const [x1, y1] = pol(cx, cy, R, a0 - d), [x2, y2] = pol(cx, cy, R, a0 + ganz + d);
    const R2 = aus ? R - 26 : R + 26, [x3, y3] = pol(cx, cy, R2, a0 + ganz + d), [x4, y4] = pol(cx, cy, R2, a0 - d);
    s.append(el('path', { d: `M${n1(x1)},${n1(y1)} A${R},${R} 0 0 1 ${n1(x2)},${n1(y2)} L${n1(x3)},${n1(y3)} A${R2},${R2} 0 0 0 ${n1(x4)},${n1(y4)} Z`, fill: '#e4edf7' }));
    bogen(s, cx, cy, R, a0 - d, a0 + ganz + d, { 'stroke-width': 2.4, stroke: C.STAHLRAND });
    f = (t) => {
      const a = a0 + (r * t) / R, c = pol(cx, cy, R + v * r, a);
      // Punkt startet im Berührpunkt und dreht um die Kreismitte (Rollen ohne Gleiten)
      const start = a + (aus ? PI : 0), dreh = aus ? t : -t;
      return { c, p: pol(c[0], c[1], r, start + dreh) };
    };
  }
  for (let i = 0; i <= N; i++) kreise.push(f((i / N) * 2 * PI).c);
  for (let i = 0; i <= 60; i++) pts.push(f((i / 60) * 2 * PI).p);
  kreise.forEach(([x, y], i) => {
    const p = f((i / N) * 2 * PI).p;
    s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: C.GRAU, 'stroke-width': i === 1 ? 2 : 1.1 }));
    line(s, x, y, p[0], p[1], { stroke: C.GRAU });
    s.append(el('circle', { cx: x, cy: y, r: 2.5, fill: C.GRAU }));
  });
  s.append(el('path', { d: pfad(pts), ...dick }));
  for (let i = 0; i <= N; i++) punkt(...f((i / N) * 2 * PI).p);
  return s;
}

// ---------- Innenverzahnung ----------
/** Hohlrad mit Ritzel von vorne. Teilkreise berühren sich unten, Achsabstand a = r2 − r1. */
export function hohlrad(p: { z1: number; z2: number }, t: { a?: string; z1?: string; z2?: string; frage?: boolean; beide?: boolean } = {}): S {
  const s = blatt(330, 'Hohlrad mit Ritzel von vorne');
  const r2 = 118, m = (2 * r2) / p.z2, r1 = (m * p.z1) / 2, cx = 250, cy = 162, y1 = cy + r2 - r1;
  const R = r2 + 1.25 * m + 18;
  s.append(el('circle', { cx, cy, r: R, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  const ap2 = (2 * PI) / p.z2, ap1 = (2 * PI) / p.z1;
  s.append(el('path', { d: pfad(zaehne(cx, cy, r2, m, p.z2, Array.from({ length: p.z2 }, (_, i) => PI / 2 + i * ap2), true), true), fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  s.append(el('path', { d: pfad(zaehne(cx, y1, r1, m, p.z1, Array.from({ length: p.z1 }, (_, i) => PI / 2 + i * ap1)), true), fill: STAHL2, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  for (const [y, r] of [[cy, r2], [y1, r1]]) s.append(el('circle', { cx, cy: y, r, fill: 'none', stroke: C.L, 'stroke-width': 1.2, 'stroke-dasharray': STRICHP }));
  s.append(el('circle', { cx, cy: y1, r: 9, fill: '#fff', stroke: C.STAHLRAND }));
  mittellinie(s, cx - R - 12, cy, cx + R + 12, cy); mittellinie(s, cx, cy - R - 12, cx, cy + R + 12);
  mittellinie(s, cx - r1 - 10, y1, cx + r1 + 10, y1);
  drehsinn(s, cx, y1, r1 * 0.62, true, -90, 130);
  if (t.beide) drehsinn(s, cx, cy, r2 * 0.78, true, -90, 60);
  massV(s, cy, y1, 84, '', cx - 14);
  blau(s, 72, (cy + y1) / 2 + 7, t.a ?? 'a', { 'text-anchor': 'end' });
  t21(s, 420, 70, t.z2 ?? `z_2 = ${p.z2}`);
  line(s, 414, 64, cx + (R - 9) * Math.cos(-40 * G), cy + (R - 9) * Math.sin(-40 * G), { stroke: C.INK });
  t21(s, 420, 256, t.z1 ?? `z_1 = ${p.z1}`);
  line(s, 414, 250, cx + (r1 - 6 * 1.2) * Math.cos(0.1), y1 + 4, { stroke: C.INK });
  return s;
}

// ---------- Zahn im Schnitt ----------
/** Ein Zahn gross. 1 = dünne Randschicht, 2 = Kern. haerte: Randschicht dunkel gezeichnet. */
export function zahnHart(): S {
  const s = blatt(300, 'Ein Zahn im Schnitt mit Randschicht und Kern');
  const m = 84, z = 20, r = (m * z) / 2, cx = 300, cy = 142 + r, ap = (2 * PI) / z;
  const rf = r - 1.25 * m;
  const pts = [pol(cx, cy, rf, -PI / 2 - ap / 2), ...zaehne(cx, cy, r, m, z, [-PI / 2]), pol(cx, cy, rf, -PI / 2 + ap / 2)];
  const id = `${s.getAttribute('data-mid')}zh`;
  const d = pfad([...pts, [pts[pts.length - 1][0], 285], [pts[0][0], 285]], true);
  s.querySelector('defs')!.append(el('clipPath', { id }, el('path', { d })));
  s.append(
    el('path', { d, fill: C.STAHL }),
    el('path', { d, fill: ref(s, 'hat'), opacity: 0.45 }),
    el('path', { d: pfad(pts), fill: 'none', stroke: '#33527f', 'stroke-width': 24, 'clip-path': `url(#${id})` }),
    el('path', { d: pfad(pts), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2.4 }),
  );
  const nr = (x: number, y: number, zx: number, zy: number, t: string) => {
    line(s, x, y, zx, zy, { stroke: C.INK, 'stroke-width': 1.4 });
    s.append(el('circle', { cx: zx, cy: zy, r: 3.5, fill: C.INK }), el('circle', { cx: x, cy: y, r: 17, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    t21(s, x, y + 7, t, { ...mitte, 'font-weight': 700 });
  };
  nr(560, 70, cx + 47, 100, '1');
  nr(560, 200, cx + 6, 190, '2');
  return s;
}

// ---------- Modulreihe ----------
export const REIHE: [number, number, number][] = [[1, 3, 0.25], [3, 6, 0.5], [6, 12, 1], [12, 22, 2], [22, 28, 3]];
/** Tabelle Modul und Sprung (Werte aus Machine World S. 146). */
export function modulTabelle(): S {
  const s = blatt(150, 'Tabelle: Modul und Sprung');
  const x0 = 14, w0 = 142, w = 94;
  ['Modul', 'Sprung'].forEach((t, j) => {
    const y = 25 + j * 50;
    s.append(el('rect', { x: x0, y, width: w0, height: 50, fill: '#e4edf7', stroke: C.STAHLRAND }));
    t21(s, x0 + 12, y + 32, `${t} mm`, { 'font-weight': 600 });
    REIHE.forEach(([a, b, sp], i) => {
      s.append(el('rect', { x: x0 + w0 + i * w, y, width: w, height: 50, fill: '#fff', stroke: C.STAHLRAND }));
      t21(s, x0 + w0 + (i + 0.5) * w, y + 32, j ? String(sp).replace('.', ',') : `${a} … ${b}`, mitte);
    });
  });
  return s;
}
