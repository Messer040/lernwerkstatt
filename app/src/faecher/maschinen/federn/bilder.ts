// Bilder zum Kapitel Federn. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Kräfte magenta, Drehmomente grün, Wege und Längen blau, Federarbeit orange. Schnittflächen schraffiert.
import { C, blatt, el, kraft, line, massH, massV, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
type G = SVGSVGElement | SVGGElement;
type P = [number, number];
const FS = 21;
const HELL = '#dbe4ee', DUNKEL = '#8fa1b5', BLECH = '#e6ebf1', GUMMI = '#4a4f57';
const B1 = '#bcd7f2', B1D = '#7ba4cf', B2 = '#cfe6c9', B2D = '#8fbb86';
const LINIE = C.STAHLRAND;

/** Linienbreite der Kanten. In verkleinerten Bildern wird sie entsprechend vergrössert. */
let LW = 1.5;
let zaehler = 0;

// ---------- Grundbausteine ----------
const z1 = (n: number) => n.toFixed(1);
const pfad = (g: G, d: string, fill = 'none', w = LW, o: Record<string, string | number> = {}) =>
  g.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round', ...o }));
const poly = (g: G, p: P[], fill: string) => pfad(g, `M${p.map(([x, y]) => `${z1(x)},${z1(y)}`).join('L')}z`, fill);
const rect = (g: G, x1: number, y1: number, x2: number, y2: number, fill: string) => poly(g, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill);
const kreis = (g: G, x: number, y: number, r: number, fill: string) => g.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': LW }));
const lin = (g: G, x1: number, y1: number, x2: number, y2: number, w = LW, o: Record<string, string | number> = {}) =>
  g.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const mitte = (g: G, x1: number, y1: number, x2: number, y2: number) => lin(g, x1, y1, x2, y2, LW * 0.66, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
/** Runder Draht oder Blech von der Kante: dunkler Rand, helle Füllung. */
function draht(g: G, d: string, b: number, fill: string = HELL, cap = 'butt') {
  const o = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': cap } as const;
  g.append(el('path', { d, ...o, stroke: C.INK, 'stroke-width': b }));
  g.append(el('path', { d, ...o, stroke: fill, 'stroke-width': b - 2 * LW }));
}

function bild(titel: string, h = 330): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const m = (n: string, f: string, w: number) => el('pattern', { id: id + n, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${w})` },
    el('rect', { width: 9, height: 9, fill: f }), el('line', { x1: 4, y1: 0, x2: 4, y2: 9, stroke: '#3d4b5c', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(m('A', B1, 45), m('B', B2, -45), m('W', '#f2ead8', 45), m('T', HELL, 45), m('U', HELL, -45));
  return s;
}
const muster = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}${n})`;

interface WendelO { a0: number; a1: number; R: number; d: number; n: number; senk?: boolean; c?: number; hell?: string; dunkel?: string; plan?: boolean; teil?: 'hinten' | 'vorne' }
/**
 * Schraubenfeder in der Ansicht. Achse waagrecht (oder senkrecht mit senk) von a0 bis a1, mittlerer Radius R, Draht d, n Windungen.
 * plan: Enden angelegt (Steigung = d) und plan geschliffen. teil: nur die hinteren oder nur die vorderen Halbwindungen.
 */
function wendel(g: G, o: WendelO) {
  const { a0, a1, R, d, n } = o, c = o.c ?? 0, L = a1 - a0;
  const ax = (t: number) => {
    if (!o.plan) return a0 + (L * t) / n;
    const p = (L - 2 * d) / (n - 2);
    return t <= 1 ? a0 + d * t : t >= n - 1 ? a1 - d * (n - t) : a0 + d + p * (t - 1);
  };
  const pt = (t: number) => { const a = ax(t), r = c - R * Math.cos(2 * Math.PI * t); return o.senk ? `${z1(r)},${z1(a)}` : `${z1(a)},${z1(r)}`; };
  const q = el('g', {});
  if (o.plan) {
    const id = `fe-clip${++zaehler}`, b = R + d;
    q.append(el('clipPath', { id }, o.senk ? el('rect', { x: c - b, y: a0, width: 2 * b, height: L }) : el('rect', { x: a0, y: c - b, width: L, height: 2 * b })));
    q.setAttribute('clip-path', `url(#${id})`);
  }
  const halb = (vorne: boolean) => {
    for (let k = vorne ? 0 : 1; k < 2 * n; k += 2) {
      const p: string[] = [];
      for (let i = 0; i <= 14; i++) p.push(pt((k + i / 14) / 2));
      draht(q, `M${p.join('L')}`, d, vorne ? o.hell ?? HELL : o.dunkel ?? DUNKEL, 'round');
    }
  };
  if (o.teil !== 'vorne') halb(false);
  if (o.teil !== 'hinten') halb(true);
  g.append(q);
  if (o.plan && o.teil !== 'hinten') for (const a of [a0, a1]) {
    const b = R + d / 2;
    if (o.senk) lin(g, c - b, a, c + b, a); else lin(g, a, c - b, a, c + b);
  }
}

/** Zugfeder mit zwei Ösen, Achse waagrecht auf Höhe cy. Die Windungen liegen aneinander, Öse und letzte Windung sind ein Draht. */
function zugfeder(g: G, a0: number, a1: number, cy: number, R: number, n: number) {
  const N = 2 * n - 1, p = (2 * (a1 - a0)) / N, cx = (a0 + a1) / 2;
  const halb = (k: number): P[] => Array.from({ length: 15 }, (_, i) => [a0 + (p / 2) * (k + i / 14), cy - R * Math.cos(Math.PI * (k + i / 14))] as P);
  const zug = (q: P[]) => `M${q.map(([x, y]) => `${z1(x)},${z1(y)}`).join('L')}`;
  for (let k = 1; k < N; k += 2) draht(g, zug(halb(k)), p, DUNKEL, 'round');
  // Öse links: Kreisbogen, dann gerade in die erste Windung. Rechts punktsymmetrisch dazu.
  const oese: P[] = [];
  for (let w = 50; w <= 270; w += 5) oese.push([a0 - R + R * Math.cos((w * Math.PI) / 180), cy + R * Math.sin((w * Math.PI) / 180)]);
  const links: P[] = [...oese, ...halb(0)];
  draht(g, zug(links), p);
  for (let k = 2; k < N - 1; k += 2) draht(g, zug(halb(k)), p, HELL, 'round');
  draht(g, zug(links.map(([x, y]) => [2 * cx - x, 2 * cy - y] as P)), p);
}

/** Tellerfeder im Schnitt. Innenrand oben, Mitte (0|0). */
function tellerSchnitt(g: G, ri: number, ra: number, h: number, t: number, fl: string, fr: string) {
  const dx = ra - ri, l = Math.hypot(dx, h), nx = (-h / l) * (t / 2), ny = (dx / l) * (t / 2);
  const p: P[] = [[ri - nx, -h / 2 - ny], [ra - nx, h / 2 - ny], [ra + nx, h / 2 + ny], [ri + nx, -h / 2 + ny]];
  // sichtbare Kanten hinter der Schnittebene
  for (const i of [0, 2, 3]) lin(g, -p[i][0], p[i][1], p[i][0], p[i][1], LW * 0.8);
  poly(g, p, fr);
  poly(g, p.map(([x, y]) => [-x, y] as P), fl);
}

// ---------- Federarten (Aufgabe 4.8.1) ----------
export type Art = 'zug' | 'druck' | 'drehstab' | 'spiral' | 'dreh' | 'blatt' | 'teller' | 'form' | 'membran' | 'gummi' | 'ring';
export const ARTEN: Art[] = ['zug', 'druck', 'drehstab', 'spiral', 'dreh', 'blatt', 'teller', 'form', 'membran', 'gummi', 'ring'];

const FEDER: Record<Art, (g: G, s: S) => void> = {
  zug: (g) => { zugfeder(g, -110, 110, 0, 45, 16); mitte(g, -222, 0, 222, 0); },
  druck: (g) => { wendel(g, { a0: -130, a1: 130, R: 62, d: 15, n: 8, plan: true }); mitte(g, -150, 0, 150, 0); },
  drehstab: (g) => {
    const hebel = (x: number, y: number, f: string) => {
      const [tx, ty] = [x - 42, y + 85], r1 = 30, r2 = 13, l = Math.hypot(42, 85), w = Math.atan2(85, -42), b = Math.acos((r1 - r2) / l);
      const q = (cx: number, cy: number, r: number, a: number) => `${z1(cx + r * Math.cos(a))},${z1(cy + r * Math.sin(a))}`;
      pfad(g, `M${q(x, y, r1, w + b)}A${r1},${r1} 0 1 1 ${q(x, y, r1, w - b)}L${q(tx, ty, r2, w - b)}A${r2},${r2} 0 0 1 ${q(tx, ty, r2, w + b)}z`, f);
      return [tx, ty] as P;
    };
    const voll = (x: number, y: number) => { hebel(x, y, DUNKEL); const [a, b] = hebel(x + 9, y + 3, HELL); kreis(g, a, b, 4.5, '#fff'); };
    voll(-150, -50);
    draht(g, 'M-141,-47L125,24', 20, BLECH);
    voll(120, 20);
    kreis(g, 129, 23, 10, BLECH);
  },
  spiral: (g, s) => {
    const p: string[] = [], N = 2.5;
    for (let i = 0; i <= 120; i++) { const u = i / 120, a = Math.PI / 2 + u * N * 2 * Math.PI, r = 45 + u * 73; p.push(`${z1(r * Math.cos(a))},${z1(r * Math.sin(a))}`); }
    rect(g, 62, -142, 92, -94, ref(s, 'hat'));
    kreis(g, 0, 0, 41, BLECH);
    draht(g, `M${p.join('L')}L62,-118`, 8);
  },
  dreh: (g) => {
    const R = 62, w = (25 * Math.PI) / 180, c = Math.cos(w), q = Math.sin(w), l = 130;
    for (let i = 3; i >= 0; i--) {
      const x = i * 9, y = -35 - i * 6;
      const ring = (sx: number) => { const px = x + sx * R * c, py = y - R * q; return `M${z1(px + sx * l * q)},${z1(py + l * c)}L${z1(px)},${z1(py)}A${R},${R} 0 1 ${sx < 0 ? 1 : 0} ${z1(2 * x - px)},${z1(2 * y - py)}A${R},${R} 0 1 ${sx < 0 ? 1 : 0} ${z1(px)},${z1(py)}`; };
      if (i === 3) draht(g, ring(1), 13, HELL);
      else if (i === 0) draht(g, ring(-1), 13, HELL);
      else draht(g, `M${x - R},${y}A${R},${R} 0 1 1 ${x + R},${y}A${R},${R} 0 1 1 ${x - R},${y}z`, 13, HELL);
    }
  },
  blatt: (g) => {
    const y = (x: number) => 45 - 62 * (x / 205) ** 2;
    for (let i = 3; i >= 0; i--) {
      const b = 205 - 44 * i, p: string[] = [];
      for (let k = 0; k <= 24; k++) { const x = -b + (2 * b * k) / 24; p.push(`${z1(x)},${z1(y(x) + i * 11)}`); }
      if (i === 0) {
        // Hauptblatt mit zwei gerollten Augen, in einem Zug
        const a = Math.atan((2 * 62) / 205), T: P = [Math.cos(a), -Math.sin(a)], N: P = [-Math.sin(a), -Math.cos(a)], r = 14;
        for (let w = 20; w <= 300; w += 10) {
          const u = r * Math.sin((w * Math.PI) / 180), h = r * (1 - Math.cos((w * Math.PI) / 180));
          const x = b + T[0] * u + N[0] * h, yy = y(b) + T[1] * u + N[1] * h;
          p.push(`${z1(x)},${z1(yy)}`); p.unshift(`${z1(-x)},${z1(yy)}`);
        }
      }
      draht(g, `M${p.join('L')}`, 11);
    }
    rect(g, -18, 34, 18, 90, BLECH);
  },
  teller: (g, s) => { tellerSchnitt(g, 90, 195, 48, 22, muster(s, 'U'), muster(s, 'T')); mitte(g, 0, -60, 0, 60); },
  form: (g) => {
    const p: string[] = [], bogen = (r: number, a: number, b: number) => { const n = Math.ceil(Math.abs(b - a) / 4); for (let i = 0; i <= n; i++) { const w = ((a + ((b - a) * i) / n) * Math.PI) / 180; p.push(`${z1(r * Math.cos(w))},${z1(r * Math.sin(w))}`); } };
    bogen(115, 125, 415); bogen(48, 415, 385); bogen(78, 385, 283); bogen(48, 283, 257); bogen(78, 257, 155); bogen(48, 155, 125);
    pfad(g, `M${p.join('L')}z`, HELL);
  },
  membran: (g, s) => {
    kreis(g, -135, 0, 112, HELL);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + Math.PI / 12, c = Math.cos(a), q = Math.sin(a);
      draht(g, `M${z1(-135 + 26 * c)},${z1(26 * q)}L${z1(-135 + 76 * c)},${z1(76 * q)}`, 3 + 2 * LW, '#fff');
      kreis(g, -135 + 78 * c, 78 * q, 7, '#fff');
    }
    kreis(g, -135, 0, 30, '#fff');
    mitte(g, -260, 0, -10, 0); mitte(g, -135, -125, -135, 125);
    const t = el('g', { transform: 'translate(155 0) rotate(90)' });
    tellerSchnitt(t, 30, 112, 38, 10, muster(s, 'U'), muster(s, 'T'));
    g.append(t);
    mitte(g, 110, 0, 205, 0);
  },
  gummi: (g, s) => {
    for (const q of [-1, 1]) {
      poly(g, [[-14, q * 66], [-14, q * 101], [-10, q * 106], [10, q * 106], [14, q * 101], [14, q * 66]], BLECH);
      for (const x of [-11, 11]) lin(g, x, q * 67, x, q * 104, LW * 0.6);
      lin(g, -14, q * 101, 14, q * 101, LW * 0.8);
    }
    pfad(g, 'M-75,-55L75,-55Q62,0 75,55L-75,55Q-62,0 -75,-55z', GUMMI);
    rect(g, -75, -67, 75, -55, muster(s, 'T')); rect(g, -75, 55, 75, 67, muster(s, 'T'));
    mitte(g, 0, -118, 0, 118);
  },
  ring: (g, s) => {
    for (const x of [-95, -85, -35, -25, 25, 35, 85, 95]) lin(g, x, -70, x, 70, LW * 0.8);
    for (const q of [-1, 1]) {
      for (const x of [-90, -30, 30, 90]) poly(g, ([[-25, 110], [25, 110], [25, 98], [4, 82], [-4, 82], [-25, 98]] as P[]).map(([a, r]) => [x + a, q * r] as P), muster(s, 'A'));
      for (const x of [-60, 0, 60]) poly(g, ([[-25, 70], [25, 70], [25, 82.8], [4, 98.8], [-4, 98.8], [-25, 82.8]] as P[]).map(([a, r]) => [x + a, q * r] as P), muster(s, 'B'));
      for (const k of [-1, 1]) poly(g, ([[0, 70], [-25, 70], [-25, 82.8], [-4, 98.8], [0, 98.8]] as P[]).map(([a, r]) => [k * (120 + a), q * r] as P), muster(s, 'B'));
    }
    for (const k of [-1, 1]) rect(g, k * 120, -106, k * 134, 106, BLECH);
    mitte(g, -150, 0, 150, 0);
  },
};

/** Pfeil: F = Kraft [x1, y1, x2, y2], M = Moment als Bogen [cx, cy, rx, ry, Startwinkel, Endwinkel]. */
type Pf = ['F', number, number, number, number] | ['M', number, number, number, number, number, number];
const paar = (x1: number, y1: number, x2: number, y2: number): Pf[] => [['F', x1, y1, x2, y2], ['F', -x1, y1, -x2, y2]];
const senk = (x: number, y1: number, y2: number): Pf[] => [['F', x, y1, x, y2], ['F', x, -y1, x, -y2]];
/** Index 0 = richtige Belastung, 1 und 2 = falsch. */
const PFEIL: Record<Art, [Pf[], Pf[], Pf[]]> = {
  zug: [paar(196, 0, 290, 0), paar(290, 0, 212, 0), [['M', 238, 0, 16, 48, -70, 70], ['M', -238, 0, 16, 48, 110, 250]]],
  druck: [paar(245, 0, 136, 0), paar(138, 0, 245, 0), [['F', 0, -160, 0, -76], ...paar(110, 160, 110, 76)]],
  drehstab: [[['M', -141, -47, 122, 122, 98, 138], ['M', 129, 23, 122, 122, 138, 98]], [['M', -141, -47, 122, 122, 98, 138], ['M', 129, 23, 122, 122, 98, 138]], [['F', -186, -59, -275, -83], ['F', 160, 31, 250, 55]]],
  spiral: [[['M', 0, 0, 25, 25, -30, -330]], [['F', 0, 0, 0, 160]], paar(215, 0, 126, 0)],
  dreh: [[['F', -220, 50, -120, 50], ['F', 255, 32, 148, 32]], [['F', -112, 60, -152, 146], ['F', 140, 42, 180, 128]], [['F', 12, -164, 12, -126], ['F', 0, 120, 0, 36]]],
  blatt: [[['F', 0, 162, 0, 94], ...paar(198, -125, 198, -52)], paar(214, -28, 290, -28), [['F', 0, -62, 0, 31], ...paar(198, -125, 198, -52)]],
  teller: [[...paar(92, -130, 92, -38), ...paar(190, 130, 190, 38)], paar(290, 22, 204, 22), [...paar(194, -80, 194, 8), ...paar(194, 130, 194, 38)]],
  form: [paar(56, 47, 190, 47), paar(220, 0, 118, 0), [['F', 0, -163, 0, -118], ...paar(62, 163, 62, 104)]],
  membran: [[['F', 290, -30, 186, -30], ['F', 290, 30, 186, 30], ['F', 40, -108, 128, -108], ['F', 40, 108, 128, 108]], senk(138, -118, -163), [['F', 40, -108, 128, -108], ['F', 40, 108, 128, 108], ['F', 240, -108, 146, -108], ['F', 240, 108, 146, 108]]],
  gummi: [senk(0, -163, -107), senk(0, -107, -163), [['M', 0, -88, 48, 13, 160, 20], ['M', 0, 88, 48, 13, 20, 160]]],
  ring: [paar(245, 0, 137, 0), paar(138, 0, 245, 0), senk(0, -163, -112)],
};
function pfeile(s: S, g: G, ps: Pf[], k: number) {
  const w = k < 1 ? 2.4 / k : 3.2;
  for (const p of ps) {
    if (p[0] === 'F') g.append(el('line', { x1: p[1], y1: p[2], x2: p[3], y2: p[4], stroke: C.F, 'stroke-width': w, 'marker-end': ref(s, 'F') }));
    else {
      const [, cx, cy, rx, ry, a, b] = p, q = (t: number) => `${z1(cx + rx * Math.cos((t * Math.PI) / 180))},${z1(cy + ry * Math.sin((t * Math.PI) / 180))}`;
      g.append(el('path', { d: `M${q(a)}A${rx},${ry} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${q(b)}`, fill: 'none', stroke: C.M, 'stroke-width': w, 'marker-end': ref(s, 'M') }));
    }
  }
}
function setze(s: S, art: Art, cx: number, cy: number, k: number, ps: Pf[] = []) {
  const g = el('g', { transform: `translate(${cx} ${cy}) scale(${k})` });
  LW = k < 1 ? 1 / k : 1.5;
  FEDER[art](g, s);
  LW = 1.5;
  pfeile(s, g, ps, k);
  s.append(g);
}
const buchstabe = (s: S, x: number, y: number, t: string) => txt(s, x, y, t, { 'font-size': 28, 'font-weight': 700 });

/** Eine Feder gross, wahlweise mit der richtigen Belastung. */
export function federbild(art: Art, mitKraft = false): S {
  const s = bild(mitKraft ? 'Feder mit Belastung' : 'Feder ohne Beschriftung', 340);
  setze(s, art, 320, 170, 1, mitKraft ? PFEIL[art][0] : []);
  return s;
}
const ZELLE = (i: number): P => [160 + (i % 2) * 320, 105 + Math.floor(i / 2) * 210];
/** Vier verschiedene Federn A bis D. */
export function tafel(arten: Art[]): S {
  const s = bild('Vier Federn A bis D', 420);
  arten.forEach((a, i) => { const [x, y] = ZELLE(i); setze(s, a, x, y, 0.53); buchstabe(s, x - 150, y - 72, 'ABCD'[i]); });
  line(s, 320, 12, 320, 408, { stroke: '#c9ced6' }); line(s, 12, 210, 628, 210, { stroke: '#c9ced6' });
  return s;
}
/** Gleiche Feder dreimal, mit verschiedenen Pfeilen. reihe = Reihenfolge der Varianten (0 = richtig). */
export function belastung(art: Art, reihe: number[]): S {
  const s = bild('Gleiche Feder dreimal mit verschiedenen Pfeilen A bis C', 420);
  reihe.forEach((v, i) => { const [x, y] = i === 2 ? [320, 315] : ZELLE(i); setze(s, art, x, y, 0.53, PFEIL[art][v]); buchstabe(s, x - 150, y - 72, 'ABC'[i]); });
  line(s, 320, 12, 320, 210, { stroke: '#c9ced6' }); line(s, 12, 210, 628, 210, { stroke: '#c9ced6' });
  return s;
}

// ---------- Diagramme ----------
interface Dia { X: (s: number) => number; Y: (F: number) => number; x0: number; y0: number }
interface DiaO { x0: number; y0: number; w: number; h: number; sm: number; Fm: number; tx?: number[]; ty?: number[]; ls?: string; lF?: string; gitter?: boolean; null0?: boolean }
/** Achsenkreuz Federkraft F über Federweg s. */
function dia(s: S, o: DiaO): Dia {
  const { x0, y0, w, h } = o, X = (a: number) => x0 + (a / o.sm) * w, Y = (b: number) => y0 - (b / o.Fm) * h;
  for (const t of o.tx ?? []) {
    if (o.gitter) line(s, X(t), y0, X(t), y0 - h, { stroke: '#c9ced6' });
    else line(s, X(t), y0, X(t), y0 + 6);
    txt(s, X(t), y0 + 27, fmt(t), { 'font-size': FS, 'text-anchor': 'middle', fill: C.L });
  }
  for (const t of o.ty ?? []) {
    if (o.gitter) line(s, x0, Y(t), x0 + w, Y(t), { stroke: '#c9ced6' });
    else line(s, x0 - 6, Y(t), x0, Y(t));
    txt(s, x0 - 10, Y(t) + 7, fmt(t), { 'font-size': FS, 'text-anchor': 'end', fill: C.F });
  }
  line(s, x0, y0, x0 + w + 26, y0, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, y0 - h - 26, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  if (o.null0 !== false) txt(s, x0 - 10, y0 + 22, '0', { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, x0 + 12, y0 - h - 14, o.lF ?? 'F', { 'font-size': FS, fill: C.F, 'font-weight': 600 });
  txt(s, x0 + w + 28, y0 + (o.tx ? 54 : 27), o.ls ?? 's', { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  return { X, Y, x0, y0 };
}
const kurve = (s: S, p: P[], farbe: string = LINIE, o: Record<string, string | number> = {}) =>
  s.append(el('polyline', { points: p.map(([x, y]) => `${z1(x)},${z1(y)}`).join(' '), fill: 'none', stroke: farbe, 'stroke-width': 3, 'stroke-linejoin': 'round', ...o }));
const flaeche = (s: S, p: P[]) => s.append(el('polygon', { points: p.map(([x, y]) => `${z1(x)},${z1(y)}`).join(' '), fill: C.V, 'fill-opacity': 0.2 }));
/** Buchstabe oder Nummer im Kreis. */
function marke(s: S, x: number, y: number, t: string, farbe: string = C.INK) {
  s.append(el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: farbe, 'stroke-width': 2 }));
  txt(s, x, y + 7.5, t, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600, fill: farbe });
}

/** Drei Kennlinien mit Raster. R[i] in N/mm gehört zum Buchstaben A, B, C. */
export function hartWeich(R: number[]): S {
  const s = bild('Diagramm mit drei Federkennlinien A bis C', 360);
  const d = dia(s, { x0: 90, y0: 290, w: 460, h: 230, sm: 10, Fm: 200, tx: [2, 4, 6, 8, 10], ty: [40, 80, 120, 160, 200], gitter: true, lF: 'F in N', ls: 's in mm' });
  R.forEach((r, i) => {
    const se = Math.min(10, 200 / r), e: P = [d.X(se), d.Y(r * se)];
    kurve(s, [[d.x0, d.y0], e]);
    const u = se < 10 ? 0.82 : 0.9;
    marke(s, d.X(se * u), d.Y(r * se * u), 'ABC'[i]);
  });
  return s;
}

export type Form = 'linear' | 'progressiv' | 'degressiv';
const FORM: Record<Form, (u: number) => number> = { linear: (u) => u, progressiv: (u) => 0.25 * u + 0.75 * u ** 3, degressiv: (u) => 1 - (0.25 * (1 - u) + 0.75 * (1 - u) ** 3) };
const formKurve = (d: Dia, f: Form, sm = 1, Fm = 1): P[] => Array.from({ length: 31 }, (_, i) => [d.X((sm * i) / 30), d.Y(Fm * FORM[f](i / 30))] as P);
/** Links eine Feder, rechts drei Kennlinien A bis C in der gegebenen Reihenfolge. */
export function kennArten(feder: 'druck' | 'gummi' | 'saeule', reihe: Form[], gewaehlt?: Form): S {
  const s = bild('Feder und drei Kennlinien A bis C', 330);
  const g = el('g', { transform: 'translate(135 165)' });
  s.append(g);
  if (feder === 'druck') wendel(g, { a0: -85, a1: 85, R: 46, d: 13, n: 8, senk: true, plan: true });
  if (feder === 'gummi') FEDER.gummi(g, s);
  if (feder === 'saeule') paket(g, 0, -84, [1, 1, 1, 1, 1, 1], { ri: 34, ra: 78, h: 18, t: 10 });
  const oben = feder === 'gummi' ? 56 : 78;
  kraft(s, 135, 18, 135, oben, 'F', 148, 36, { 'font-size': FS });
  if (feder !== 'gummi') line(s, 45, feder === 'druck' ? 250 : 249, 225, feder === 'druck' ? 250 : 249, { 'stroke-width': 3 });
  const d = dia(s, { x0: 310, y0: 285, w: 270, h: 225, sm: 1, Fm: 1 });
  if (gewaehlt) flaeche(s, [...formKurve(d, gewaehlt), [d.X(1), d.y0]]);
  reihe.forEach((f, i) => {
    kurve(s, formKurve(d, f), gewaehlt && f !== gewaehlt ? '#b8c0ca' : LINIE);
    const u = { linear: 0.5, progressiv: 0.66, degressiv: 0.34 }[f];
    marke(s, d.X(u), d.Y(FORM[f](u)), 'ABC'[i]);
  });
  if (gewaehlt) txt(s, d.X(0.6), d.Y(0.07), 'W', { 'font-size': 24, fill: C.V, 'font-weight': 700 });
  return s;
}
/** Drei Kennlinien mit gleichem Endpunkt (s | F). */
export function gleicherEndpunkt(reihe: Form[], sm: number, Fm: number, voll?: Form): S {
  const s = bild('Drei Kennlinien mit gleichem Endpunkt', 350);
  const d = dia(s, { x0: 110, y0: 285, w: 400, h: 225, sm, Fm, tx: [sm], ty: [Fm], lF: 'F in N', ls: 's in mm' });
  line(s, d.x0, d.Y(Fm), d.X(sm), d.Y(Fm), { 'stroke-dasharray': '5 4', stroke: C.GRAU });
  line(s, d.X(sm), d.y0, d.X(sm), d.Y(Fm), { 'stroke-dasharray': '5 4', stroke: C.GRAU });
  if (voll) flaeche(s, [...formKurve(d, voll, sm, Fm), [d.X(sm), d.y0]]);
  reihe.forEach((f, i) => {
    kurve(s, formKurve(d, f, sm, Fm));
    const u = { linear: 0.5, progressiv: 0.66, degressiv: 0.34 }[f];
    marke(s, d.X(sm * u), d.Y(Fm * FORM[f](u)), 'ABC'[i]);
  });
  return s;
}

/** Zugfeder an der Wand, drei Messungen über dem Massstab (Aufgabe 4.8.6). F in N pro Schritt ds in mm. */
export function zugMessung(p: { F: number; ds: number }): S {
  const s = bild('Zugfeder mit drei Messungen und Massstab', 320), cy = 110;
  s.append(el('rect', { x: 16, y: 40, width: 26, height: 140, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.5 }));
  zugfeder(s, 112, 232, cy, 32, 12);
  rect(s, 42, cy - 12, 62, cy + 12, BLECH); kreis(s, 62, cy, 9, BLECH);
  mittellinie(s, 34, cy, 620, cy);
  const x0 = 296, u = 95;
  // Endlage der Öse bei 0, dann drei Lagen mit Kraft
  for (let i = 0; i <= 3; i++) {
    const x = x0 + i * u;
    line(s, x, cy - 52, x, 232, { stroke: C.GRAU, 'stroke-dasharray': i ? '6 4' : '0' });
    txt(s, x, 270, fmt(i * p.ds), { 'font-size': FS, 'text-anchor': 'middle', fill: C.L });
    if (i) txt(s, x, cy - 62, `${fmt(i * p.F)} N`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.F, 'font-weight': 600 });
  }
  kraft(s, x0 + 8, cy, x0 + 68, cy);
  rect(s, 276, 216, 606, 246, '#eef3fa');
  for (let i = 0; i <= 12; i++) line(s, x0 + (i * u) / 4, 216, x0 + (i * u) / 4, i % 4 ? 226 : 234);
  txt(s, 606, 300, 's in mm', { 'font-size': FS, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 });
  return s;
}
/** Kennlinie der Zugfeder mit Arbeitsbereich von sa bis sb. */
export function zugKennlinie(p: { F: number; ds: number; sa: number; sb: number }): S {
  const s = bild('Kennlinie mit Arbeitsbereich', 360), R = p.F / p.ds;
  const d = dia(s, { x0: 100, y0: 290, w: 440, h: 225, sm: 3 * p.ds, Fm: 3 * p.F, tx: [p.ds, 2 * p.ds, 3 * p.ds], ty: [p.F, 2 * p.F, 3 * p.F], gitter: true, lF: 'F in N', ls: 's in mm' });
  flaeche(s, [[d.X(p.sa), d.y0], [d.X(p.sa), d.Y(R * p.sa)], [d.X(p.sb), d.Y(R * p.sb)], [d.X(p.sb), d.y0]]);
  for (const x of [p.sa, p.sb]) {
    line(s, d.X(x), d.y0, d.X(x), d.Y(R * x), { stroke: C.V, 'stroke-width': 2 });
    line(s, d.x0, d.Y(R * x), d.X(x), d.Y(R * x), { stroke: C.F, 'stroke-dasharray': '6 4' });
  }
  kurve(s, [[d.x0, d.y0], [d.X(3 * p.ds), d.Y(3 * p.F)]]);
  txt(s, (d.X(p.sa) + d.X(p.sb)) / 2, d.y0 - 18, 'W', { 'font-size': 24, fill: C.V, 'font-weight': 700, 'text-anchor': 'middle' });
  return s;
}

// ---------- Längen und Vorspannung ----------
export type Laenge = 'L0' | 'L1' | 'Ln' | 'Lc';
const LAENGE: Record<Laenge, number> = { L0: 190, L1: 152, Ln: 124, Lc: 108 };
export const LAENGEN: Laenge[] = ['L0', 'L1', 'Ln', 'Lc'];
/** Gleiche Druckfeder in vier Zuständen a bis d. frage = Zustand mit Fragezeichen, sonst alle Masse. */
export function laengen(frage?: Laenge): S {
  const s = bild('Druckfeder in vier Zuständen a bis d', 350), yb = 300;
  line(s, 14, yb, 626, yb, { 'stroke-width': 3 });
  const name: Record<Laenge, string> = { L0: 'L_0', L1: 'L_1', Ln: 'L_n', Lc: 'L_c' }, fn = { L0: '', L1: 'F_1', Ln: 'F_n', Lc: 'F_c' };
  LAENGEN.forEach((l, i) => {
    const x = 66 + i * 158, yo = yb - LAENGE[l];
    wendel(s, { a0: yo, a1: yb, R: 32, d: 12, n: 9, senk: true, c: x, plan: true });
    const F = { L0: 0, L1: 38, Ln: 66, Lc: 82 }[l];
    if (F) kraft(s, x, yo - 4 - F, x, yo - 2, frage ? undefined : fn[l], x + 12, yo - F + 16, { 'font-size': FS });
    if (!frage || frage === l) massVgross(s, yo, yb, x + 75, frage ? '?' : name[l], x + 40);
    txt(s, x, yb + 32, 'abcd'[i], { 'font-size': FS, 'text-anchor': 'middle' });
  });
  return s;
}
/** Senkrechtes Mass mit grosser Zahl (Handy). */
function massVgross(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  massV(s, y1, y2, x, '', xa);
  const my = (y1 + y2) / 2;
  txt(s, x - 8, my, t, { 'font-size': t === '?' ? 28 : FS, fill: C.L, 'text-anchor': 'middle', 'font-weight': 600, transform: `rotate(-90 ${x - 8} ${my})` });
}
/** Feder unbelastet und auf Block. */
export function block(p: { L0: number; n: number; d: number }): S {
  const s = bild('Druckfeder unbelastet und auf Block', 340), yb = 305, k = 210 / p.L0, d = p.d * k;
  line(s, 60, yb, 580, yb, { 'stroke-width': 3 });
  const yc = yb - p.n * d;
  wendel(s, { a0: yb - 210, a1: yb, R: 46, d, n: p.n, senk: true, c: 170, plan: true });
  wendel(s, { a0: yc, a1: yb, R: 46, d, n: p.n, senk: true, c: 420, plan: true });
  kraft(s, 420, yc - 80, 420, yc - 2, 'F_c', 434, yc - 52, { 'font-size': FS });
  massVgross(s, yb - 210, yb, 264, `L_0 = ${p.L0}`, 170 + 46 + d / 2);
  massVgross(s, yc, yb, 514, 'L_c', 420 + 46 + d / 2);
  txt(s, 170, 60, 'unbelastet', { 'font-size': FS, 'text-anchor': 'middle' });
  return s;
}

/** Ventil im Zylinderkopf, links geschlossen, rechts offen. */
export function ventil(): S {
  const s = bild('Ventil geschlossen und offen', 370), yk = 220;
  const eins = (cx: number, hub: number, lab: string, t: string) => {
    const yt = yk - 124 + hub;
    // Zylinderkopf im Schnitt mit Ventilsitz
    for (const q of [-1, 1]) poly(s, [[cx + q * 9, yk], [cx + q * 105, yk], [cx + q * 105, yk + 62], [cx + q * 50, yk + 62], [cx + q * 36, yk + 48], [cx + q * 26, yk + 48], [cx + q * 26, yk + 22], [cx + q * 9, yk + 22]], muster(s, q < 0 ? 'A' : 'A'));
    wendel(s, { a0: yt, a1: yk, R: 42, d: 11, n: 7, senk: true, c: cx, plan: true, teil: 'hinten' });
    // Ventil: Schaft und Teller
    poly(s, [[cx - 7, yt - 26], [cx + 7, yt - 26], [cx + 7, yk + 36 + hub], [cx + 34, yk + 46 + hub], [cx + 49, yk + 61 + hub], [cx + 49, yk + 67 + hub], [cx - 49, yk + 67 + hub], [cx - 49, yk + 61 + hub], [cx - 34, yk + 46 + hub], [cx - 7, yk + 36 + hub]], BLECH);
    wendel(s, { a0: yt, a1: yk, R: 42, d: 11, n: 7, senk: true, c: cx, plan: true, teil: 'vorne' });
    rect(s, cx - 54, yt - 12, cx + 54, yt, '#f7e0a3'); // Federteller
    // Offenes Ventil: Kanten der Bohrung am Absatz und an der Unterseite bis zum Schaft (TB S. 74); geschlossen deckt der Teller sie ab
    if (hub) for (const [y, r] of [[yk + 48, 36], [yk + 62, 50]]) for (const q of [-1, 1]) line(s, cx + q * r, y, cx + q * 7, y, { stroke: C.INK, 'stroke-width': 2 });
    mittellinie(s, cx, yt - 36, cx, yk + 80 + hub);
    massVgross(s, yt, yk, cx + 88, lab, cx + 54);
    txt(s, cx - 64, yt - 26, t, { 'font-size': FS, 'text-anchor': 'end' });
  };
  eins(180, 0, 'L_1', 'zu');
  eins(480, 32, 'L_2', 'offen');
  return s;
}

/** Vorgespannte Feder: Kennlinie ohne (A) und mit (B) Vorspannung, flaechen = Federarbeit zeigen. */
export function vorspannung(flaechen = false): S {
  const s = bild('Zwei parallele Kennlinien', 350), h = 225;
  const d = dia(s, { x0: 90, y0: 290, w: 420, h, sm: 10, Fm: 10 });
  if (flaechen) { flaeche(s, [[d.x0, d.y0], [d.x0, d.Y(3)], [d.X(9), d.Y(9.3)], [d.X(9), d.y0]]); flaeche(s, [[d.x0, d.y0], [d.X(9), d.Y(6.3)], [d.X(9), d.y0]]); line(s, d.X(9), d.y0, d.X(9), d.Y(9.3), { stroke: C.V }); }
  kurve(s, [[d.x0, d.y0], [d.X(9), d.Y(6.3)]]);
  kurve(s, [[d.x0, d.Y(3)], [d.X(9), d.Y(9.3)]]);
  marke(s, d.X(5.5), d.Y(3.85), 'A'); marke(s, d.X(4.5), d.Y(6.15), 'B');
  return s;
}
/** Federbein liegend: Feder sitzt vorgespannt zwischen zwei Federtellern auf dem Dämpfer. */
export function federbein(): S {
  const s = bild('Federbein eines Motorrads', 270), cy = 125;
  const auge = (x: number) => { kreis(s, x, cy, 30, BLECH); kreis(s, x, cy, 14, '#fff'); };
  rect(s, 78, cy - 13, 130, cy + 13, BLECH); rect(s, 510, cy - 9, 562, cy + 9, BLECH);
  wendel(s, { a0: 142, a1: 486, R: 58, d: 17, n: 8, c: cy, plan: true, teil: 'hinten', hell: '#f2b183', dunkel: '#c98250' });
  rect(s, 130, cy - 32, 330, cy + 32, BLECH); rect(s, 330, cy - 9, 510, cy + 9, '#f5f7fa');
  wendel(s, { a0: 142, a1: 486, R: 58, d: 17, n: 8, c: cy, plan: true, teil: 'vorne', hell: '#f2b183', dunkel: '#c98250' });
  rect(s, 128, cy - 76, 142, cy + 76, '#8e99a5'); rect(s, 486, cy - 76, 500, cy + 76, '#8e99a5');
  auge(56); auge(584);
  mittellinie(s, 14, cy, 626, cy);
  txt(s, 135, 238, 'Federteller, verstellbar', { 'font-size': FS });
  line(s, 135, 216, 135, cy + 70); s.append(el('circle', { cx: 135, cy: cy + 70, r: 3, fill: C.INK }));
  return s;
}
/** Kennlinie mit Vorspannung: Trapezfläche unter der Geraden. */
export function trapez(p: { sv: number; ds: number; F0: string; F1: string }): S {
  const s = bild('Federarbeit als Trapezfläche', 360), g = p.sv + p.ds;
  const d = dia(s, { x0: 120, y0: 285, w: 420, h: 220, sm: g, Fm: g, tx: [p.sv, g], ls: 's in mm', lF: 'F in N' });
  flaeche(s, [[d.X(p.sv), d.y0], [d.X(p.sv), d.Y(p.sv)], [d.X(g), d.Y(g)], [d.X(g), d.y0]]);
  kurve(s, [[d.x0, d.y0], [d.X(g), d.Y(g)]]);
  for (const [x, t] of [[p.sv, p.F0], [g, p.F1]] as [number, string][]) {
    line(s, d.x0, d.Y(x), d.X(x), d.Y(x), { stroke: C.F, 'stroke-dasharray': '6 4' });
    line(s, d.X(x), d.y0, d.X(x), d.Y(x), { stroke: C.V, 'stroke-width': 2 });
    txt(s, d.x0 - 10, d.Y(x) + 7, t, { 'font-size': FS, fill: C.F, 'text-anchor': 'end' });
  }
  txt(s, d.X(p.sv + p.ds * 0.62), d.Y(g * 0.28), 'W', { 'font-size': 26, fill: C.V, 'font-weight': 700, 'text-anchor': 'middle' });
  return s;
}

// ---------- Federn kombinieren (Aufgabe 4.8.7) ----------
export type Schaltung = 'reihe' | 'parallel';
function anordnung(s: S, a: Schaltung, cx: number) {
  const platte = (y: number, b = 72) => rect(s, cx - b, y, cx + b, y + 14, '#8e99a5');
  if (a === 'reihe') {
    wendel(s, { a0: 82, a1: 172, R: 30, d: 9, n: 8, senk: true, c: cx, plan: true, hell: B2, dunkel: B2D });
    wendel(s, { a0: 186, a1: 290, R: 38, d: 11, n: 7, senk: true, c: cx, plan: true, hell: B1, dunkel: B1D });
    platte(68); platte(172); platte(290);
    marke(s, cx + 92, 128, '1'); marke(s, cx + 92, 238, '2');
  } else {
    const o = { a0: 82, a1: 290, senk: true, c: cx, plan: true };
    const aussen = { ...o, R: 54, d: 15, n: 7, hell: B1, dunkel: B1D }, innen = { ...o, R: 28, d: 10, n: 10, hell: B2, dunkel: B2D };
    // Aussenfeder im Schnitt: nur hintere Halbwindungen und die geschnittenen Drähte, innen liegt die zweite Feder
    wendel(s, { ...aussen, teil: 'hinten' });
    wendel(s, innen);
    const p = (208 - 30) / 5;
    const ax = (t: number) => (t <= 1 ? 82 + 15 * t : t >= 6 ? 290 - 15 * (7 - t) : 97 + p * (t - 1));
    for (let k = 0; k < 7; k++) { kreis(s, cx + 54, Math.min(282, Math.max(90, ax(k + 0.5))), 7.5, muster(s, 'A')); if (k > 0) kreis(s, cx - 54, ax(k), 7.5, muster(s, 'A')); }
    platte(68, 84); platte(290, 84);
    marke(s, cx + 110, 140, '1'); line(s, cx + 94, 142, cx + 28, 151); s.append(el('circle', { cx: cx + 28, cy: 151, r: 3, fill: C.INK }));
    marke(s, cx + 110, 220, '2'); line(s, cx + 94, 220, cx + 56, 222); s.append(el('circle', { cx: cx + 56, cy: 222, r: 3, fill: C.INK }));
  }
  kraft(s, cx, 14, cx, 65, 'F', cx + 12, 34, { 'font-size': FS });
}
/** Steigungen: Feder 1 = 1, Feder 2 = 0,6. */
const KOMBI = { parallel: 1.6, mittel: 0.8, reihe: 0.375 };
export type Ersatz = keyof typeof KOMBI;
/** Anordnung und Diagramm mit den Kennlinien 1, 2 und drei Vorschlägen A bis C für die Ersatzkennlinie 3. */
export function kombi(a: Schaltung, reihe: Ersatz[], loesung = false): S {
  const s = bild('Zwei Federn zusammen und ein Diagramm', 340);
  anordnung(s, a, 105);
  const d = dia(s, { x0: 300, y0: 290, w: 290, h: 230, sm: 10, Fm: 8 });
  const g = (R: number, o: Record<string, string | number> = {}, f: string = LINIE): P => { const x = Math.min(9.6, 8 / R); kurve(s, [[d.x0, d.y0], [d.X(x), d.Y(R * x)]], f, o); return [x, R * x]; };
  g(1, {}, '#3f8a3a'); g(0.6, {}, '#2f6fb0');
  if (!loesung) {
    reihe.forEach((e, i) => { const [x, y] = g(KOMBI[e], { 'stroke-dasharray': '9 6', 'stroke-width': 2.2 }, C.INK); marke(s, d.X(x), d.Y(y), 'ABC'[i]); });
    marke(s, d.X(4.4), d.Y(4.4), '1', '#3f8a3a'); marke(s, d.X(5.4), d.Y(3.24), '2', '#2f6fb0');
  } else {
    const [x, y] = g(KOMBI[a], { 'stroke-width': 4 }, C.R);
    marke(s, d.X(x), d.Y(y), '3', C.R);
    marke(s, d.X(6.4), d.Y(6.4), '1', '#3f8a3a'); marke(s, d.X(7.6), d.Y(4.56), '2', '#2f6fb0');
    if (a === 'reihe') {
      // gleiche Kraft F = 3: s1 = 3, s2 = 5, s3 = 8
      line(s, d.x0, d.Y(3), d.X(8), d.Y(3), { stroke: C.F, 'stroke-dasharray': '6 4', 'stroke-width': 1.6 });
      for (const q of [3, 5, 8]) line(s, d.X(q), d.Y(3), d.X(q), d.y0, { stroke: C.L, 'stroke-dasharray': '4 4' });
      txt(s, d.X(2.95), d.y0 + 27, 's_1', { 'font-size': FS, fill: C.L, 'text-anchor': 'middle' }); txt(s, d.X(5), d.y0 + 27, 's_2', { 'font-size': FS, fill: C.L, 'text-anchor': 'middle' }); txt(s, d.X(8), d.y0 + 27, 's_3', { 'font-size': FS, fill: C.L, 'text-anchor': 'middle' });
    } else {
      // gleicher Weg s = 4: F1 = 4, F2 = 2,4, F3 = 6,4
      line(s, d.X(4), d.y0, d.X(4), d.Y(6.4), { stroke: C.L, 'stroke-dasharray': '6 4', 'stroke-width': 1.6 });
      for (const [q, t] of [[4, 'F_1'], [2.4, 'F_2'], [6.4, 'F_3']] as [number, string][]) { line(s, d.x0, d.Y(q), d.X(4), d.Y(q), { stroke: C.F, 'stroke-dasharray': '4 4' }); txt(s, d.x0 - 8, d.Y(q) + 7, t, { 'font-size': FS, fill: C.F, 'text-anchor': 'end' }); }
    }
  }
  return s;
}
/** Nur die Anordnung, gross in der Mitte. */
export function schaltung(a: Schaltung, zeilen: string[] = []): S {
  const s = bild('Zwei Federn zusammen', 330);
  anordnung(s, a, 160);
  zeilen.forEach((t, i) => txt(s, 340, 130 + i * 40, t, { 'font-size': 23 }));
  return s;
}

/** Aufgabe 4.8.8, erster Teil: links Zugfeder mit oder ohne Vorspannung, rechts kurze und lange Feder. */
export function zuordnung(tauschL: boolean, tauschR: boolean): S {
  const s = bild('Zwei Diagramme mit den Kennlinien A bis D und die Federn dazu', 490);
  const l = dia(s, { x0: 50, y0: 225, w: 220, h: 170, sm: 10, Fm: 10 }), r = dia(s, { x0: 370, y0: 225, w: 220, h: 170, sm: 10, Fm: 10 });
  kurve(s, [[l.x0, l.Y(4)], [l.X(6.6), l.Y(10)]]); kurve(s, [[l.x0, l.y0], [l.X(10), l.Y(9.1)]]);
  marke(s, l.X(3.4), l.Y(7.1), tauschL ? 'B' : 'A'); marke(s, l.X(6.4), l.Y(5.82), tauschL ? 'A' : 'B');
  kurve(s, [[r.x0, r.y0], [r.X(7.5), r.Y(10)]]); kurve(s, [[r.x0, r.y0], [r.X(10), r.Y(7.4)]]);
  marke(s, r.X(5.2), r.Y(6.93), tauschR ? 'D' : 'C'); marke(s, r.X(7.4), r.Y(5.48), tauschR ? 'C' : 'D');
  zugfeder(s, 100, 220, 345, 28, 12); mittellinie(s, 34, 345, 286, 345);
  txt(s, 160, 412, 'Zugfeder', { 'font-size': FS, 'text-anchor': 'middle' });
  line(s, 372, 445, 600, 445, { 'stroke-width': 3 });
  const p = 22.5;
  wendel(s, { a0: 445 - 10 - 4 * p, a1: 445, R: 28, d: 10, n: 5, senk: true, c: 430, plan: true });
  wendel(s, { a0: 445 - 10 - 7 * p, a1: 445, R: 28, d: 10, n: 8, senk: true, c: 540, plan: true });
  txt(s, 430, 476, 'kurz', { 'font-size': FS, 'text-anchor': 'middle' }); txt(s, 540, 476, 'lang', { 'font-size': FS, 'text-anchor': 'middle' });
  return s;
}

// ---------- Tellerfedern schichten (Aufgaben 4.8.8 und 4.8.9) ----------
/** Schichten von oben nach unten: Zahl = Anzahl gleichsinnig geschichteter Teller, die Schichten liegen wechselsinnig. */
export type Paket = number[];
/**
 * Kennlinie eines Pakets aus gleichen Tellern. Ein Teller ist bei Kraft 1 und Weg 1 flach.
 * Eine Schicht mit n Tellern braucht die n-fache Kraft für den gleichen Weg und ist bei F = n flach.
 */
export function paketWeg(p: Paket, F: number): number { return p.reduce((a, n) => a + Math.min(F, n) / n, 0); }
export function paketLinie(p: Paket): P[] {
  const F = [0, ...[...new Set(p)].sort((a, b) => a - b)];
  return F.map((x) => [paketWeg(p, x), x] as P);
}
interface PakO { ri: number; ra: number; h: number; t: number }
/** Tellerpaket im Schnitt (ohne Schraffur, weil die Teller dünn sind). y = Oberkante. Gibt die Unterkante zurück. */
export function paket(g: G, cx: number, y: number, p: Paket, o: PakO = { ri: 24, ra: 56, h: 14, t: 7 }): number {
  let y0 = y;
  const { ri, ra, h, t } = o;
  lin(g, cx - ri, y0, cx + ri, y0, 1);
  p.forEach((n, i) => {
    const auf = i % 2 === 0;
    for (let k = 0; k < n; k++) {
      const a = y0 + k * t, yi = auf ? a : a + h, ya = auf ? a + h : a;
      for (const q of [-1, 1]) poly(g, [[cx + q * ri, yi], [cx + q * ra, ya], [cx + q * ra, ya + t], [cx + q * ri, yi + t]], HELL);
    }
    y0 += h + n * t;
    const b = auf ? ra : ri;
    lin(g, cx - b, y0, cx + b, y0, 1);
  });
  mitte(g, cx, y - 12, cx, y0 + 12);
  return y0;
}
const paketHoehe = (p: Paket, o: PakO) => p.reduce((a, n) => a + o.h + n * o.t, 0);

/** Die fünf Pakete der Buchaufgabe. Nummer 5 ist das gesuchte Paket. */
export const PAKETE: Paket[] = [[1], [1, 1, 1, 1], [3], [1, 2, 2], [3, 3]];
function raster(s: S, x0: number, y0: number, ux: number, uy: number): Dia {
  const d = dia(s, { x0, y0, w: 4 * ux, h: 3 * uy, sm: 4, Fm: 3, tx: [1, 2, 3, 4], ty: [1, 2, 3], gitter: true });
  return d;
}
/** Raster mit fünf Kennlinien (namen[i] = Buchstabe von Paket i+1), links das gefragte Paket. */
export function tellerDiagramm(namen: string[], zeige: number, hervor = false): S {
  const s = bild('Tellerfederpaket und Diagramm mit den Kennlinien A bis E', 370);
  const o = { ri: 34, ra: 80, h: 18, t: 10 }, p = PAKETE[zeige], y = 185 - paketHoehe(p, o) / 2;
  paket(s, 110, y, p, o);
  kraft(s, 110, y - 70, 110, y - 16, 'F', 124, y - 44, { 'font-size': FS });
  const d = raster(s, 270, 300, 76, 74);
  const pos: P[] = [[1.17, 1.19], [4.23, 1], [1, 3.25], [3.17, 2.2], [2.04, 3.25]];
  const reihenfolge = hervor ? [0, 1, 2, 3, 4].filter((i) => i !== zeige).concat(zeige) : [0, 1, 2, 3, 4];
  for (const i of reihenfolge) kurve(s, paketLinie(PAKETE[i]).map(([a, b]) => [d.X(a), d.Y(b)] as P), hervor && i === zeige ? C.R : LINIE, { 'stroke-width': hervor && i === zeige ? 4.5 : 2.6 });
  for (const p of PAKETE) { const [a, b] = paketLinie(p).pop()!; s.append(el('circle', { cx: d.X(a), cy: d.Y(b), r: 3.5, fill: LINIE })); }
  PAKETE.forEach((_, i) => marke(s, d.X(pos[i][0]), d.Y(pos[i][1]), namen[i], hervor && i === zeige ? C.R : C.INK));
  return s;
}
/** Oben die gewünschte Kennlinie, unten vier Pakete A bis D. */
export function paketWahl(ziel: Paket, wahl: Paket[]): S {
  const s = bild('Gewünschte Kennlinie und vier Tellerpakete A bis D', 590);
  const d = raster(s, 150, 265, 90, 66), l = paketLinie(ziel);
  kurve(s, [[d.x0, d.y0], ...l.slice(1).map(([a, b]) => [d.X(a), d.Y(b)] as P)], C.R, { 'stroke-width': 4 });
  const e = l[l.length - 1];
  s.append(el('circle', { cx: d.X(e[0]), cy: d.Y(e[1]), r: 5, fill: C.R }));
  const o = { ri: 26, ra: 60, h: 15, t: 8 };
  wahl.forEach((p, i) => { const x = 82 + i * 158; paket(s, x, 545 - paketHoehe(p, o), p, o); buchstabe(s, x - 10, 385, 'ABCD'[i]); });
  return s;
}
/** Aufgabe 4.8.9: 1 bis n Teller wechselsinnig, Kennlinien enden bei gleicher Kraft. */
export function tellerReihe(n = 4): S {
  const s = bild('Kennlinien von einem bis vier Tellern, wechselsinnig geschichtet', 425);
  const d = dia(s, { x0: 80, y0: 215, w: 480, h: 130, sm: 4, Fm: 1, tx: [], lF: 'Kraft', ls: 'Weg' });
  line(s, d.x0, d.Y(1), d.X(n), d.Y(1), { stroke: C.F, 'stroke-dasharray': '6 4' });
  const o = { ri: 20, ra: 46, h: 13, t: 7 };
  for (let i = 1; i <= n; i++) {
    const p = Array<number>(i).fill(1);
    kurve(s, paketLinie(p).map(([a, b]) => [d.X(a), d.Y(b)] as P));
    line(s, d.X(i), d.Y(1), d.X(i), d.y0, { stroke: C.L, 'stroke-dasharray': '4 4' });
    txt(s, d.X(i), 242, i === 1 ? 's' : `${i} · s`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L });
    paket(s, d.X(i), 400 - paketHoehe(p, o), p, o);
  }
  txt(s, d.x0 - 10, d.Y(1) + 7, 'F', { 'font-size': FS, 'text-anchor': 'end', fill: C.F });
  return s;
}
/** Ein Teller mit Innen- und Aussenkraft, Weg bis flach. */
export function einTeller(): S {
  const s = bild('Einzelne Tellerfeder im Schnitt', 250);
  const g = el('g', { transform: 'translate(320 130)' });
  FEDER.teller(g, s); s.append(g);
  pfeile(s, g, [...paar(92, -110, 92, -38), ...paar(190, 110, 190, 38)], 1);
  return s;
}
/** Fertig ausgelegtes Paket: n gleichsinnig, i Schichten wechselsinnig. */
export function auslegung(n: number, i: number): S {
  const o = { ri: 46, ra: 110, h: 14, t: 7 }, p = Array<number>(i).fill(n), h = paketHoehe(p, o);
  const s = bild('Tellerpaket auf einem Führungsbolzen', h + 130);
  paket(s, 320, 68, p, { ...o, ri: 40 });
  // Druckstück mit Führungsbolzen aus einem Stück, unten läuft der Bolzen durch die Bohrung der Platte
  poly(s, [[200, 54], [440, 54], [440, 68], [358, 68], [358, 68 + h + 34], [282, 68 + h + 34], [282, 68], [200, 68]], BLECH);
  rect(s, 170, 68 + h, 280, 88 + h, muster(s, 'A')); rect(s, 360, 68 + h, 470, 88 + h, muster(s, 'A'));
  mittellinie(s, 320, 44, 320, 68 + h + 46);
  kraft(s, 320, 6, 320, 50, 'F', 334, 28, { 'font-size': FS });
  return s;
}

// ---------- Werkstoff (Aufgabe 4.8.3) ----------
/** Spannungs-Dehnungs-Diagramm mit drei Werkstoffen. reihe[i]: 0 = Federstahl, 1 = Baustahl, 2 = Grauguss. */
export function werkstoffe(reihe: number[]): S {
  const s = bild('Spannungs-Dehnungs-Diagramm mit drei Werkstoffen A bis C', 350), x0 = 80, y0 = 295;
  line(s, x0, y0, 590, y0, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, 28, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, x0 + 14, 42, 'Spannung σ', { 'font-size': FS }); txt(s, 590, 326, 'Dehnung ε', { 'font-size': FS, 'text-anchor': 'end' });
  const D = ['l88,-196 q14,-28 60,-34 l34,-2', 'l42,-93 l8,8 l10,-5 l10,5 l10,-5 l12,3 q120,-78 220,-72 q50,4 78,34', 'q36,-43 84,-70'];
  const M: P[] = [[x0 + 120, y0 - 224], [x0 + 300, y0 - 152], [x0 + 70, y0 - 60]];
  reihe.forEach((w) => s.append(el('path', { d: `M${x0},${y0} ${D[w]}`, fill: 'none', stroke: LINIE, 'stroke-width': 3, 'stroke-linejoin': 'round' })));
  const enden: P[] = [[x0 + 182, y0 - 232], [x0 + 390, y0 - 122], [x0 + 84, y0 - 70]];
  enden.forEach(([x, y]) => { line(s, x - 6, y - 6, x + 6, y + 6, { 'stroke-width': 2.4 }); line(s, x - 6, y + 6, x + 6, y - 6, { 'stroke-width': 2.4 }); });
  reihe.forEach((w, i) => marke(s, w === 2 ? enden[2][0] + 34 : M[w][0], w === 2 ? enden[2][1] + 36 : M[w][1], 'ABC'[i]));
  txt(s, 400, 60, '× = Bruch', { 'font-size': FS });
  return s;
}

/** Druckfeder liegend, um s zusammengedrückt (Aufgabe 4.8.4). */
export function gedrueckt(sText: string, F = 'F'): S {
  const s = bild('Druckfeder wird zusammengedrückt', 280), cy = 125;
  s.append(el('rect', { x: 500, y: 40, width: 28, height: 170, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.5 }));
  line(s, 150, cy - 70, 150, cy + 70, { stroke: C.GRAU, 'stroke-dasharray': '8 5', 'stroke-width': 1.6 });
  wendel(s, { a0: 210, a1: 500, R: 54, d: 15, n: 9, c: cy, plan: true });
  rect(s, 196, cy - 70, 210, cy + 70, BLECH);
  mittellinie(s, 120, cy, 545, cy);
  kraft(s, 70, cy, 192, cy, F, F === 'F' ? 78 : 20, cy - 14, { 'font-size': 23 });
  massH(s, 150, 210, 235, '', cy + 72);
  txt(s, 226, 242, sText, { 'font-size': FS, fill: C.L });
  return s;
}
