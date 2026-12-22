// Bilder zu Wellen, Lagern und Führungen nach Machine World 4.1 und 4.2 (eigene Zeichnungen, keine Buchbilder).
// Schnittdarstellung: Ringe gegengleich schraffiert, Wellen und Wälzkörper nicht schraffiert.
// Obere und untere Hälfte werden einzeln gezeichnet: Dasselbe Teil hat oben und unten dieselbe Schraffurrichtung.
import { C, blatt, drehsinn, el, geschw, kraft, line, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
/** Zeichenebene: Mittellinie cy, q = 1 obere, −1 untere Hälfte. Punkte sind [x, Radius]. */
interface Z { s: S; cy: number; q: 1 | -1 }
type Pt = [number, number];
const KOERPER = '#f4f7fb';
const FS = 21;

// ---------- Schraffur und Grundformen ----------
const ART = {
  geh: ['#dbe1f4', '#7784ad', 45, 11], deckel: ['#c3d3ec', '#5f7aa5', -45, 9],
  ra: ['#dedede', '#777777', -45, 6], ri: ['#dedede', '#777777', 45, 6],
  mutter: ['#ecdfbd', '#94793a', -45, 6], huelse: ['#e6d3c8', '#94705c', -45, 7],
  rad: ['#d3e6d6', '#5f8a68', 45, 10], welle: ['#cfe0f2', '#6f8fb5', 45, 10], nabe: ['#e3dcef', '#80709f', -45, 9],
} as const;
type Schraff = keyof typeof ART;
function hat(s: S, a: Schraff): string {
  const id = `${s.getAttribute('data-mid')}h${a}`;
  if (!s.querySelector(`[id="${id}"]`)) {
    const [f, l, w, t] = ART[a];
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: t, height: t, patternTransform: `rotate(${w})` },
      el('rect', { width: t, height: t, fill: f }), el('line', { x1: 0, y1: 0, x2: 0, y2: t, stroke: l, 'stroke-width': 1.6 })));
  }
  return `url(#${id})`;
}
const Y = (z: Z, r: number) => z.cy - z.q * r;
const n1 = (v: number) => v.toFixed(1);
const poly = (z: Z, pts: Pt[], fill: string, o: Record<string, string | number> = {}) =>
  z.s.append(el('polygon', { points: pts.map(([x, r]) => `${n1(x)},${n1(Y(z, r))}`).join(' '), fill, stroke: C.INK, 'stroke-width': 1.7, 'stroke-linejoin': 'round', ...o }));
/** Teil, das über die Mittellinie reicht: erste und letzte Kante auf r = 0 bleiben ohne Strich. */
const offen = (z: Z, pts: Pt[], fill: string) => {
  poly(z, pts, fill, { stroke: 'none' });
  z.s.append(el('polyline', { points: pts.map(([x, r]) => `${n1(x)},${n1(Y(z, r))}`).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }));
};
const R = (z: Z, x1: number, x2: number, r1: number, r2: number, fill: string) => poly(z, [[x1, r1], [x2, r1], [x2, r2], [x1, r2]], fill);
const beide = (s: S, cy: number, f: (z: Z) => void) => { f({ s, cy, q: 1 }); f({ s, cy, q: -1 }); };
/** Wellenstück über beide Hälften (nicht schraffiert). */
const welle = (s: S, cy: number, x1: number, x2: number, r: number, gewinde = false) => {
  s.append(el('rect', { x: x1, y: cy - r, width: x2 - x1, height: 2 * r, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.7 }));
  if (gewinde) [-1, 1].forEach((k) => line(s, x1, cy + k * (r - 4), x2, cy + k * (r - 4), { 'stroke-width': 1 }));
};
const t = (s: S, x: number, y: number, w: string, o: Record<string, string | number> = {}) => txt(s, x, y, w, { 'font-size': FS, 'text-anchor': 'middle', ...o });
const buch = (s: S, x: number, y: number, w: string) => t(s, x, y, w, { 'font-size': 26, 'font-weight': 700 });
const nr = (s: S, n: string, x: number, y: number, zx: number, zy: number) => {
  line(s, x, y, zx, zy, { 'stroke-width': 1.2 });
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }), el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  t(s, x, y + 7, n, { 'font-weight': 600 });
};
/** Mass mit grosser Schrift (waagrecht). */
const mH = (s: S, x1: number, x2: number, y: number, w: string, ya: number) => {
  const d = y > ya ? 6 : -6;
  line(s, x1, ya, x1, y + d); line(s, x2, ya, x2, y + d);
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  t(s, (x1 + x2) / 2, y - 8, w, { fill: C.L });
};
const mV = (s: S, y1: number, y2: number, x: number, w: string, xa: number) => {
  const d = x > xa ? 6 : -6;
  line(s, xa, y1, x + d, y1); line(s, xa, y2, x + d, y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const m = (y1 + y2) / 2;
  t(s, x - 8, m, w, { fill: C.L, transform: `rotate(-90 ${x - 8} ${m})` });
};

// ---------- Wälzlager im Schnitt ----------
export type Typ = 'rille' | 'schraegL' | 'schraegR' | 'nu' | 'pendelkugel' | 'tonne' | 'schulter';
/** Wälzlager in der Hälfte z: x = linke Seite, b = Breite, ri = Bohrung, ro = Aussenradius.
 *  schraegR: Drucklinie «/», Innenring stützt gegen Schub nach rechts. schraegL: Drucklinie «\». */
function lager(z: Z, typ: Typ, x: number, b: number, ri: number, ro: number, o: { druck?: boolean } = {}) {
  const h = ro - ri, m = x + b / 2, rm = (ri + ro) / 2, A = hat(z.s, 'ra'), I = hat(z.s, 'ri');
  const kugel = (cx: number, r: number, rk: number) => {
    z.s.append(el('circle', { cx, cy: Y(z, r), r: rk, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.7 }));
    const g = rk + 4;
    line(z.s, cx - g, Y(z, r), cx + g, Y(z, r), { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * g) });
    line(z.s, cx, Y(z, r) - g, cx, Y(z, r) + g, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * g) });
  };
  if (typ === 'rille' || typ === 'schraegL' || typ === 'schraegR' || typ === 'schulter') {
    const rk = Math.min(0.3 * h, 0.38 * b), hoch = 0.42 * rk, tief = 0.94 * rk;
    const [il, ir, al, ar] = typ === 'rille' ? [hoch, hoch, hoch, hoch] : typ === 'schulter' ? [hoch, hoch, tief, hoch]
      : typ === 'schraegR' ? [hoch, tief, tief, hoch] : [tief, hoch, hoch, tief];
    poly(z, [[x, ri], [x + b, ri], [x + b, rm - ir], [m, rm - ir], [m, rm - il], [x, rm - il]], I);
    poly(z, [[x, ro], [x + b, ro], [x + b, rm + ar], [m, rm + ar], [m, rm + al], [x, rm + al]], A);
    kugel(m, rm, rk);
    if (o.druck && typ !== 'rille' && typ !== 'schulter') {
      const k = typ === 'schraegR' ? 1 : -1, w = (30 * Math.PI) / 180, L = h * 0.62;
      line(z.s, m - k * L * Math.sin(w), Y(z, rm - L * Math.cos(w)), m + k * L * Math.sin(w), Y(z, rm + L * Math.cos(w)), { stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
    }
  } else if (typ === 'nu') {
    const rr = 0.27 * h, lw = 0.56 * b, e = (b - lw) / 2;
    R(z, x, x + b, ri, rm - rr, I);
    poly(z, [[x, ro], [x + b, ro], [x + b, rm + 0.5 * rr], [x + b - e, rm + 0.5 * rr], [x + b - e, rm + rr], [x + e, rm + rr], [x + e, rm + 0.5 * rr], [x, rm + 0.5 * rr]], A);
    R(z, x + e, x + b - e, rm - rr, rm + rr, KOERPER);
    line(z.s, x + e - 5, Y(z, rm), x + b - e + 5, Y(z, rm), { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(b - 2 * e + 10) });
  } else {
    // Pendelkugellager und Tonnenlager: Laufbahn im Aussenring kugelig, Mittelpunkt auf der Achse
    const K = ro - 0.15 * h, re = Math.sqrt(K * K - (b * b) / 4), sw = z.q === 1 ? 0 : 1;
    const bogen = `M${x},${Y(z, ro)} L${x + b},${Y(z, ro)} L${x + b},${Y(z, re)} A${K},${K} 0 0 ${sw} ${x},${Y(z, re)} Z`;
    if (typ === 'pendelkugel') {
      const rk = Math.min(0.235 * b, 0.27 * h), ex = 0.25 * b, rb = Math.sqrt((K - rk) ** 2 - ex * ex);
      R(z, x, x + b, ri, rb - 0.45 * rk, I);
      z.s.append(el('path', { d: bogen, fill: A, stroke: C.INK, 'stroke-width': 1.7 }));
      kugel(m - ex, rb, rk); kugel(m + ex, rb, rk);
    } else {
      const lw = 0.56 * b, e = (b - lw) / 2, rEnd = Math.sqrt(K * K - (lw * lw) / 4), D = 0.52 * h, rA = K - D / 2;
      const rU = (r: number) => 2 * rA - r; // Spiegelung an der Rollenachse
      const bord = rU(rEnd) + 0.14 * h;
      const su = z.q === 1 ? 1 : 0;
      z.s.append(el('path', { d: `M${x},${Y(z, ri)} L${x + b},${Y(z, ri)} L${x + b},${Y(z, bord)} L${x + b - e},${Y(z, bord)} L${x + b - e},${Y(z, rU(rEnd))} A${K},${K} 0 0 ${su} ${x + e},${Y(z, rU(rEnd))} L${x + e},${Y(z, bord)} L${x},${Y(z, bord)} Z`, fill: I, stroke: C.INK, 'stroke-width': 1.7 }));
      z.s.append(el('path', { d: bogen, fill: A, stroke: C.INK, 'stroke-width': 1.7 }));
      z.s.append(el('path', { d: `M${x + b - e},${Y(z, rU(rEnd))} A${K},${K} 0 0 ${su} ${x + e},${Y(z, rU(rEnd))} L${x + e},${Y(z, rEnd)} A${K},${K} 0 0 ${z.q === 1 ? 1 : 0} ${x + b - e},${Y(z, rEnd)} Z`, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.7 }));
      line(z.s, x + e - 6, Y(z, rA), x + b - e + 6, Y(z, rA), { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(b - 2 * e + 12) });
    }
  }
}
/** Wellendichtring vereinfacht: Rechteck mit Diagonalkreuz. */
const dicht = (z: Z, x1: number, x2: number, r1: number, r2: number) => {
  R(z, x1, x2, r1, r2, '#fff');
  line(z.s, x1, Y(z, r1), x2, Y(z, r2)); line(z.s, x2, Y(z, r1), x1, Y(z, r2));
};
const ringNut = (z: Z, x1: number, x2: number, r1: number, r2: number) => R(z, x1, x2, r1, r2, '#4b5563');
/** Bohrungskante im Restspalt (TB S. 74): bei x vom Bohrungsradius rb bis zur Welle rw (0 = Achse), nicht über die Welle. */
const kante = (z: Z, x: number, rb: number, rw: number) => line(z.s, x, Y(z, rb), x, Y(z, rw), { 'stroke-width': 1.7 });

/** Lager mit Kraftpfeilen in vier Varianten A–D. Kräfte wirken auf den Innenring (axial) und radial von oben. */
export type Pfeil = { r: number; links: number; rechts: number };
export function pfeilTafel(typ: Typ, reihe: Pfeil[]): S {
  const s = blatt(300, 'Vier Vorschläge für die Kraftpfeile');
  reihe.forEach((p, i) => {
    const m = 80 + i * 160, b = 64, cy = 260;
    buch(s, m, 28, 'ABCD'[i]);
    lager({ s, cy, q: 1 }, typ, m - b / 2, b, 44, 134);
    mittellinie(s, m - 72, cy, m + 72, cy);
    if (p.r) kraft(s, m, cy - 134 - 12 - 22 * p.r, m, cy - 137);
    if (p.links) kraft(s, m - b / 2 - 12 - 10 * p.links, cy - 58, m - b / 2 - 2, cy - 58);
    if (p.rechts) kraft(s, m + b / 2 + 12 + 10 * p.rechts, cy - 58, m + b / 2 + 2, cy - 58);
  });
  t(s, 320, 292, 'Schnitt, obere Hälfte. Strichpunkt = Wellenachse', { 'font-size': 20, fill: C.GRAU });
  return s;
}

/** Aufbau eines abgedichteten Rillenkugellagers, obere Hälfte gross, Teile 1 bis 5. */
export function aufbau(): S {
  const s = blatt(330, 'Abgedichtetes Kugellager im Schnitt');
  const z: Z = { s, cy: 350, q: 1 }, x = 210, b = 220, ri = 80, ro = 290, h = ro - ri, rm = 185, rk = 0.3 * h, sh = 0.42 * rk;
  lager(z, 'rille', x, b, ri, ro);
  [-1, 1].forEach((k) => {
    const g = x + b / 2 + k * (rk + 9);
    R(z, g - 8, g + 8, rm - 13, rm + 13, '#c69a5b');
    const d = x + b / 2 + k * (b / 2 - 13);
    R(z, d - 6, d + 6, rm - sh - 5, rm + sh + 5, '#3f4650');
  });
  nr(s, '1', 130, 70, x + 40, Y(z, ro - 25));
  nr(s, '2', 130, 165, x + 13, Y(z, rm));
  nr(s, '3', 130, 250, x + 40, Y(z, ri + 25));
  nr(s, '4', 520, 95, x + b / 2 + 22, Y(z, rm + 30));
  nr(s, '5', 520, 210, x + b / 2 + rk + 9, Y(z, rm - 6));
  t(s, 320, 312, 'Wellenachse liegt unten', { 'font-size': 20, fill: C.GRAU });
  return s;
}

/** Zwei Lagerstellen (obere Hälfte): links Pendelkugellager, rechts Zylinderrollenlager, beide Ringe axial geklemmt. */
export function zweiStellen(): S {
  const s = blatt(300, 'Zwei Lagerstellen A und B');
  const z: Z = { s, cy: 262, q: 1 };
  ([['pendelkugel', 130, 'A'], ['nu', 450, 'B']] as [Typ, number, string][]).forEach(([typ, x, n]) => {
    poly(z, [[x - 66, 0], [x, 0], [x, 50], [x - 60, 50], [x - 66, 44]], C.STAHL);
    line(s, x - 66, Y(z, 44), x, Y(z, 44));
    R(z, x, x + 80, 0, 60, C.STAHL);
    R(z, x + 80, x + 130, 0, 74, C.STAHL);
    lager(z, typ, x, 80, 60, 142);
    R(z, x - 34, x, 50, 88, hat(s, 'mutter'));
    poly(z, [[x - 24, 142], [x + 80, 142], [x + 80, 128], [x + 130, 128], [x + 130, 190], [x - 24, 190]], hat(s, 'geh'));
    poly(z, [[x, 142], [x, 128], [x - 66, 128], [x - 66, 190], [x - 24, 190], [x - 24, 142]], hat(s, 'deckel'));
    kante(z, x - 66, 128, 44); kante(z, x + 130, 128, 74);
    mittellinie(s, x - 80, z.cy, x + 145, z.cy);
    buch(s, x + 32, 40, n);
  });
  return s;
}

/** Schwimmende Lagerung: beide Innenringe fest, beide Aussenringe mit kleinem Spiel s zum Deckel. */
export function schwimmend(): S {
  const s = blatt(320, 'Kurze Welle mit zwei Rillenkugellagern');
  const cy = 160;
  welle(s, cy, 98, 542, 24); welle(s, cy, 160, 480, 34);
  beide(s, cy, (z) => {
    lager(z, 'rille', 120, 40, 24, 76); lager(z, 'rille', 480, 40, 24, 76);
    ringNut(z, 113, 120, 19, 36); ringNut(z, 520, 527, 19, 36);
    R(z, 100, 190, 76, 120, hat(s, 'geh')); R(z, 450, 540, 76, 120, hat(s, 'geh'));
    offen(z, [[68, 0], [68, 120], [100, 120], [100, 76], [112, 76], [112, 62], [84, 62], [84, 0]], hat(s, 'deckel'));
    offen(z, [[572, 0], [572, 120], [540, 120], [540, 76], [528, 76], [528, 62], [556, 62], [556, 0]], hat(s, 'deckel'));
    R(z, 280, 360, 34, 104, hat(s, 'rad'));
    kante(z, 190, 76, 34); kante(z, 450, 76, 34); kante(z, 112, 62, 24); kante(z, 528, 62, 24);
  });
  mittellinie(s, 50, cy, 590, cy);
  [116, 524].forEach((x, i) => { line(s, x, cy - 69, x + (i ? 70 : -70), 24, { stroke: C.L, 'stroke-width': 1.4 }); });
  t(s, 30, 24, 's', { fill: C.L, 'font-weight': 600 }); t(s, 610, 24, 's', { fill: C.L, 'font-weight': 600 });
  return s;
}

/** Umlaufverhältnis: links Seilrolle auf fester Achse, rechts Radsatz-Achse im festen Gehäuse (Stirnansicht). */
export function umlauf(o: { loesung?: boolean } = {}): S {
  const s = blatt(330, 'Zwei Kugellager von der Stirnseite');
  const bild = (cx: number, aussenDreht: boolean, n: string) => {
    const cy = 160, kreis = (r: number, fill: string, sw = 1.7) => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': sw }));
    if (aussenDreht) kreis(118, hat(s, 'rad')); else s.append(el('rect', { x: cx - 112, y: cy - 112, width: 224, height: 224, rx: 8, fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }));
    kreis(84, o.loesung && aussenDreht ? '#f7cfe0' : '#dedede'); kreis(69, '#fff'); kreis(47, o.loesung && !aussenDreht ? '#f7cfe0' : '#dedede'); kreis(32, hat(s, 'welle'));
    for (let i = 0; i < 9; i++) { const a = (i * 2 * Math.PI) / 9 + Math.PI / 2; s.append(el('circle', { cx: cx + 58 * Math.cos(a), cy: cy + 58 * Math.sin(a), r: 11, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.4 })); }
    if (aussenDreht) { drehsinn(s, cx, cy, 101, true, -90, 90); } else drehsinn(s, cx, cy, 21, true, -90, 130);
    kraft(s, cx, cy + 2, cx, cy + 46);
    txt(s, cx + 8, cy + 20, 'F', { fill: C.F, 'font-size': 20, 'font-weight': 700 });
    t(s, cx - 118, 34, n, { 'font-size': 26, 'font-weight': 700 });
  };
  bild(165, true, 'A'); bild(475, false, 'B');
  t(s, 165, 310, 'Achse steht, Rolle dreht'); t(s, 475, 310, 'Achse dreht, Gehäuse steht');
  return s;
}

/** Ölnebelschmierung: 1 Engstelle, 2 Steigrohr, 3 Prallblech. */
export function oelnebel(): S {
  const s = blatt(330, 'Ölnebelschmierung, Schema');
  const st = { fill: 'none', stroke: C.INK, 'stroke-width': 2.4 };
  // Nebel im Rohr
  s.append(el('path', { d: 'M330,96 L420,60 L600,60 L600,132 L420,132 Z', fill: '#fbe3d4' }));
  s.append(el('path', { d: 'M40,62 L180,62 Q240,62 262,84 L318,84 Q350,82 420,58 L600,58', ...st }));
  s.append(el('path', { d: 'M40,134 L180,134 Q240,134 262,112 L276,112 M296,112 L318,112 Q330,113 344,119 M408,134 L600,134', ...st }));
  geschw(s, 50, 98, 165, 98, 'Druckluft', 58, 48, { 'font-size': FS });
  geschw(s, 520, 98, 600, 98);
  t(s, 516, 48, 'Ölnebel', { fill: C.V, 'font-weight': 600 });
  // Behälter mit Öl
  s.append(el('rect', { x: 228, y: 244, width: 204, height: 62, fill: '#e8b64c' }));
  s.append(el('path', { d: 'M276,170 L228,170 L228,306 L432,306 L432,170 L408,170 L408,134 M344,119 L344,170 L296,170', ...st }));
  // Steigrohr mit Öl
  s.append(el('rect', { x: 276, y: 108, width: 20, height: 182, fill: '#e8b64c', stroke: C.INK, 'stroke-width': 1.8 }));
  for (const [x, y] of [[306, 96], [318, 102], [332, 92], [340, 106], [352, 96]]) s.append(el('circle', { cx: x, cy: y, r: 2.6, fill: '#b07b12' }));
  // Prallblech und Tropfen
  s.append(el('rect', { x: 372, y: 80, width: 7, height: 44, fill: '#4b5563' }));
  for (const y of [146, 176, 206, 230]) s.append(el('ellipse', { cx: 376, cy: y, rx: 4.5, ry: 7, fill: '#c98f1d' }));
  for (let i = 0; i < 18; i++) s.append(el('circle', { cx: 404 + ((i * 37) % 190), cy: 72 + ((i * 23) % 52), r: 1.8, fill: '#c98f1d' }));
  nr(s, '1', 250, 28, 285, 84); nr(s, '2', 170, 220, 278, 210); nr(s, '3', 500, 200, 377, 120);
  t(s, 330, 284, 'Öl');
  return s;
}

/** Rillenkugellager mit Massen und Auszug einer Masstabelle. */
export function massBild(d: number, D: number, B: number, zeilen: [string, number, number][]): S {
  const s = blatt(330, 'Lager mit Massen und Masstabelle');
  const cy = 158, k = 100 / Math.max(D / 2, 1), ro = (D / 2) * k, ri = (d / 2) * k, b = B * k, x = 150 - b / 2;
  beide(s, cy, (z) => lager(z, 'rille', x, b, ri, ro));
  [-1, 1].forEach((v) => line(s, x, cy - v * ri, x, cy + v * ri, { 'stroke-width': 1.7 }));
  line(s, x + b, cy - ri, x + b, cy + ri, { 'stroke-width': 1.7 });
  mittellinie(s, x - 22, cy, x + b + 22, cy);
  mV(s, cy - ro, cy + ro, 40, `⌀${D}`, x);
  mV(s, cy - ri, cy + ri, x + b + 52, `⌀${d}`, x + b);
  mH(s, x, x + b, cy + ro + 40, '', cy + ro);
  t(s, x + b + 26, cy + ro + 46, `${B}`, { fill: C.L });
  const X = [300, 420, 530], y0 = 60;
  t(s, 455, 34, `Tabelle für d = ${d} mm`, { 'font-weight': 600 });
  s.append(el('rect', { x: 280, y: y0, width: 340, height: 44, fill: '#e8eef6' }));
  ['Reihe', 'D', 'B'].forEach((w, i) => t(s, X[i] + 40, y0 + 30, w, { 'font-weight': 600 }));
  zeilen.forEach(([r, a, c], i) => {
    const y = y0 + 44 * (i + 1);
    line(s, 280, y, 620, y, { stroke: '#b8c2ce' });
    [r, String(a), String(c)].forEach((w, j) => t(s, X[j] + 40, y + 30, w));
  });
  s.append(el('rect', { x: 280, y: y0, width: 340, height: 44 * 5, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  return s;
}

/** Lage der Welle im Gleitlager bei drei Drehzahlen. 0 = Stillstand, 1 = langsam, 2 = schnell. Spiel stark übertrieben. */
export function wellenLage(reihe: number[]): S {
  const s = blatt(260, 'Drei Wellenlagen im Gleitlager');
  const L: Pt[] = [[0, 18], [-12, 10], [-4, 3]];
  reihe.forEach((k, i) => {
    const cx = 110 + i * 210, cy = 120;
    s.append(el('circle', { cx, cy, r: 92, fill: hat(s, 'huelse'), stroke: C.INK, 'stroke-width': 1.7 }));
    s.append(el('circle', { cx, cy, r: 72, fill: '#f6dc8a', stroke: C.INK, 'stroke-width': 1.7 }));
    s.append(el('circle', { cx: cx + L[k][0], cy: cy + L[k][1], r: 54, fill: hat(s, 'welle'), stroke: C.INK, 'stroke-width': 1.7 }));
    mittellinie(s, cx - 100, cy, cx + 100, cy); mittellinie(s, cx, cy - 100, cx, cy + 100);
    s.append(el('circle', { cx: cx + L[k][0], cy: cy + L[k][1], r: 4.5, fill: C.F }));
    buch(s, cx, 252, 'ABC'[i]);
  });
  return s;
}

/** Mehrflächengleitlager: drei Lagerflächen mit je einem Schmierkeil. */
export function mehrflaechen(): S {
  const s = blatt(300, 'Gleitlager mit drei Lagerflächen');
  const cx = 320, cy = 150, r = 78;
  s.append(el('circle', { cx, cy, r: 124, fill: '#f6dc8a', stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('circle', { cx, cy, r, fill: hat(s, 'welle'), stroke: C.INK, 'stroke-width': 1.7 }));
  for (let i = 0; i < 3; i++) {
    // Uhrzeigersinn: Spalt wird in Drehrichtung enger
    const a0 = (i * 120 - 90 + 8) * (Math.PI / 180), a1 = ((i + 1) * 120 - 90 - 8) * (Math.PI / 180), aussen: string[] = [], innen: string[] = [];
    for (let j = 0; j <= 24; j++) {
      const a = a0 + ((a1 - a0) * j) / 24, ri = r + 17 - (14 * j) / 24;
      aussen.push(`${n1(cx + 124 * Math.cos(a))},${n1(cy + 124 * Math.sin(a))}`);
      innen.unshift(`${n1(cx + ri * Math.cos(a))},${n1(cy + ri * Math.sin(a))}`);
    }
    s.append(el('polygon', { points: [...aussen, ...innen].join(' '), fill: hat(s, 'deckel'), stroke: C.INK, 'stroke-width': 1.5 }));
    const am = a0 + (a1 - a0) * 0.66;
    kraft(s, cx + 72 * Math.cos(am), cy + 72 * Math.sin(am), cx + 34 * Math.cos(am), cy + 34 * Math.sin(am));
  }
  s.append(el('circle', { cx, cy, r: 4, fill: C.INK }));
  drehsinn(s, cx, cy, 138, true, -90, 40);
  mittellinie(s, 180, cy, 460, cy);
  t(s, 90, 100, 'Öl im Spalt'); line(s, 148, 106, 230, 126, { 'stroke-width': 1.2 });
  t(s, 545, 100, 'Lagerfläche'); line(s, 486, 106, 424, 128, { 'stroke-width': 1.2 });
  return s;
}

/** Magnetlager: vier Elektromagnete um den Rotor, zwei Sensoren, Regler. */
export function magnetlager(): S {
  const s = blatt(320, 'Lager mit vier Elektromagneten');
  const cx = 210, cy = 160;
  s.append(el('circle', { cx, cy, r: 142, fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }), el('circle', { cx, cy, r: 112, fill: '#fff', stroke: C.INK, 'stroke-width': 1.7 }));
  for (let i = 0; i < 4; i++) {
    const g = el('g', { transform: `rotate(${45 + i * 90} ${cx} ${cy})` });
    g.append(el('rect', { x: cx + 66, y: cy - 22, width: 48, height: 44, fill: '#dbe1f4', stroke: C.INK, 'stroke-width': 1.5 }));
    [-1, 1].forEach((k) => g.append(el('rect', { x: cx + 76, y: k < 0 ? cy - 34 : cy + 22, width: 30, height: 12, fill: '#d98a4a', stroke: C.INK, 'stroke-width': 1.2 })));
    s.append(g);
  }
  s.append(el('circle', { cx, cy, r: 58, fill: '#e6e9ee', stroke: C.INK, 'stroke-width': 1.7 }), el('circle', { cx, cy, r: 36, fill: hat(s, 'welle'), stroke: C.INK, 'stroke-width': 1.7 }));
  // Sensoren oben und rechts
  s.append(el('rect', { x: cx - 8, y: cy - 110, width: 16, height: 44, fill: '#2e7d4f', stroke: C.INK }), el('rect', { x: cx + 66, y: cy - 8, width: 44, height: 16, fill: '#2e7d4f', stroke: C.INK }));
  mittellinie(s, cx - 50, cy, cx + 50, cy); mittellinie(s, cx, cy - 50, cx, cy + 50);
  t(s, 530, 88, 'Sensor', { fill: '#2e7d4f', 'font-weight': 600 });
  line(s, cx + 110, cy, 470, 92, { stroke: '#2e7d4f', 'stroke-width': 2 });
  s.append(el('rect', { x: 450, y: 136, width: 160, height: 52, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 1.7 }));
  t(s, 530, 169, 'Regler');
  line(s, 530, 98, 530, 134, { stroke: '#2e7d4f', 'stroke-width': 2, 'marker-end': ref(s, 'M') });
  s.append(el('path', { d: `M530,188 L530,262 L${cx + 78},262 L${cx + 78},${cy + 84}`, fill: 'none', stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') }));
  t(s, 450, 290, 'Strom für die Magnete', { fill: C.V });
  return s;
}

/** Kugelbrunnen: Granitkugel auf einem Wasserfilm unter Druck. */
export function kugelbrunnen(d: string, df: string): S {
  const s = blatt(330, 'Steinkugel in einer Schale mit Wasserzufuhr');
  const cx = 300, cy = 132, r = 108, w = 66;
  const h = Math.sqrt((r + 5) ** 2 - w * w);
  s.append(el('path', { d: `M150,${cy + h} L${cx - w},${cy + h} A${r + 5},${r + 5} 0 0 0 ${cx - 12},${cy + r + 4} L${cx - 12},300 L150,300 Z`, fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('path', { d: `M450,${cy + h} L${cx + w},${cy + h} A${r + 5},${r + 5} 0 0 1 ${cx + 12},${cy + r + 4} L${cx + 12},300 L450,300 Z`, fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('path', { d: `M${cx - w},${cy + h} A${r + 5},${r + 5} 0 0 0 ${cx + w},${cy + h} L${cx + w - 3},${cy + h - 6} A${r},${r} 0 0 1 ${cx - w + 3},${cy + h - 6} Z`, fill: '#7cc3ee' }), el('rect', { x: cx - 11, y: cy + r + 2, width: 22, height: 58, fill: '#7cc3ee' }));
  // Zulaufbohrung: Kanten oben (Übergang zur Schale) und unten (Stirnseite) quer über die Bohrung (TB S. 74)
  for (const y of [cy + r + 4, 300]) line(s, cx - 12, y, cx + 12, y, { 'stroke-width': 1.7 });
  s.append(el('circle', { cx, cy, r, fill: '#c9a9a2', stroke: C.INK, 'stroke-width': 1.7 }));
  mittellinie(s, cx - 122, cy, cx + 122, cy); mittellinie(s, cx, 14, cx, cy + 122);
  kraft(s, cx, cy, cx, cy + 70);
  txt(s, cx + 12, cy + 56, 'F_G', { fill: C.F, 'font-size': FS, 'font-weight': 600 });
  geschw(s, cx, 326, cx, 272);
  t(s, cx + 72, 322, 'Wasser', { fill: C.V });
  mV(s, cy - r, cy + r, 130, d, cx);
  const y = 262;
  line(s, cx - w, cy + h, cx - w, y + 22); line(s, cx + w, cy + h, cx + w, y + 22);
  line(s, cx - w, y + 16, cx + w, y + 16, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D'), stroke: C.INK });
  line(s, cx + w, y + 16, 478, y + 16);
  txt(s, 484, y + 23, df, { fill: C.L, 'font-size': FS });
  return s;
}

/** Sägewelle: A = zwei Schrägkugellager (O), B = Zylinderrollenlager. */
export function saegewelle(o: { druck?: boolean } = {}): S {
  const s = blatt(330, 'Sägewelle mit den Lagerstellen A und B');
  const cy = 178;
  welle(s, cy, 14, 90, 26); welle(s, cy, 90, 130, 50); welle(s, cy, 130, 300, 40); welle(s, cy, 300, 326, 36, true);
  welle(s, cy, 326, 470, 34); welle(s, cy, 470, 553, 28); welle(s, cy, 553, 582, 25, true); welle(s, cy, 582, 624, 21);
  beide(s, cy, (z) => {
    R(z, 34, 44, 26, 64, hat(s, 'nabe')); R(z, 50, 60, 26, 64, hat(s, 'nabe')); R(z, 44, 50, 26, 136, '#8b95a1');
    R(z, 60, 90, 26, 40, hat(s, 'huelse'));
    lager(z, 'schraegR', 130, 42, 40, 86, { druck: o.druck }); lager(z, 'schraegL', 172, 42, 40, 86, { druck: o.druck });
    R(z, 214, 300, 40, 54, hat(s, 'huelse'));
    R(z, 300, 326, 36, 62, hat(s, 'mutter'));
    poly(z, [[110, 86], [214, 86], [214, 76], [440, 76], [440, 66], [530, 66], [530, 118], [110, 118]], hat(s, 'geh'));
    poly(z, [[88, 54], [88, 118], [110, 118], [110, 86], [130, 86], [130, 74], [112, 74], [112, 54]], hat(s, 'deckel'));
    lager(z, 'nu', 470, 42, 28, 66);
    ringNut(z, 463, 470, 56, 73);
    R(z, 512, 553, 28, 40, hat(s, 'huelse'));
    R(z, 553, 580, 25, 48, hat(s, 'mutter'));
    poly(z, [[512, 66], [512, 56], [530, 56], [530, 43], [547, 43], [547, 118], [530, 118], [530, 66]], hat(s, 'deckel'));
    kante(z, 88, 54, 40); kante(z, 440, 66, 34);
  });
  mittellinie(s, 4, cy, 636, cy);
  buch(s, 172, 34, 'A'); buch(s, 491, 34, 'B');
  return s;
}

/** Schneckenwelle (Welle 1): A = zwei Schrägkugellager (X), B = Zylinderrollenlager. Nummern für die axiale Sicherung. */
export function schneckenwelle(o: { druck?: boolean; nummern?: boolean } = {}): S {
  const s = blatt(330, 'Schneckenwelle mit den Lagerstellen A und B');
  const cy = 172;
  welle(s, cy, 62, 88, 23, true); welle(s, cy, 88, 172, 27); welle(s, cy, 172, 250, 38); welle(s, cy, 250, 390, 54); welle(s, cy, 390, 462, 38);
  welle(s, cy, 462, 628, 27);
  for (let x = 262; x < 372; x += 20) line(s, x, cy + 54, x + 14, cy - 54, { 'stroke-width': 1.5 });
  beide(s, cy, (z) => {
    lager(z, 'schraegL', 88, 42, 27, 74, { druck: o.druck }); lager(z, 'schraegR', 130, 42, 27, 74, { druck: o.druck });
    R(z, 64, 88, 23, 43, hat(s, 'mutter'));
    poly(z, [[68, 74], [172, 74], [172, 63], [192, 63], [192, 118], [68, 118]], hat(s, 'geh'));
    offen(z, [[30, 0], [30, 48], [46, 66], [46, 118], [68, 118], [68, 74], [88, 74], [88, 63], [58, 63], [42, 46], [42, 0]], hat(s, 'deckel'));
    lager(z, 'nu', 462, 44, 27, 74);
    ringNut(z, 506, 512, 22, 38);
    poly(z, [[444, 63], [462, 63], [462, 74], [524, 74], [524, 118], [444, 118]], hat(s, 'geh'));
    poly(z, [[506, 74], [506, 63], [526, 63], [526, 44], [544, 44], [544, 118], [524, 118], [524, 74]], hat(s, 'deckel'));
    dicht(z, 528, 543, 27, 44);
    kante(z, 58, 63, 0); kante(z, 192, 63, 38); kante(z, 444, 63, 38);
  });
  mittellinie(s, 14, cy, 636, cy);
  buch(s, 130, 36, 'A'); buch(s, 484, 36, 'B');
  if (o.nummern) { nr(s, '1', 250, 305, 76, cy + 34); nr(s, '2', 320, 270, 509, cy + 32); nr(s, '3', 600, 300, 535, cy + 100); } else t(s, 320, 270, 'Schnecke');
  return s;
}

/** Schneckenradwelle (Welle 2): A = Zylinderrollenlager, B = Rillenkugellager. */
export function radwelle(): S {
  const s = blatt(330, 'Radwelle mit den Lagerstellen A und B');
  const cy = 172;
  welle(s, cy, 12, 508, 34); welle(s, cy, 508, 542, 30, true);
  beide(s, cy, (z) => {
    R(z, 298, 322, 80, 132, hat(s, 'rad'));
    R(z, 250, 370, 34, 80, hat(s, 'rad'));
    R(z, 154, 250, 34, 47, hat(s, 'huelse')); R(z, 370, 466, 34, 47, hat(s, 'huelse'));
    lager(z, 'nu', 112, 42, 34, 78); ringNut(z, 105, 112, 29, 46);
    poly(z, [[98, 78], [154, 78], [154, 68], [194, 68], [194, 120], [98, 120]], hat(s, 'geh'));
    poly(z, [[112, 78], [112, 67], [94, 67], [94, 50], [78, 50], [78, 120], [98, 120], [98, 78]], hat(s, 'deckel'));
    dicht(z, 79, 93, 34, 50);
    lager(z, 'rille', 466, 42, 34, 78);
    R(z, 508, 532, 30, 50, hat(s, 'mutter'));
    poly(z, [[426, 68], [466, 68], [466, 78], [522, 78], [522, 120], [426, 120]], hat(s, 'geh'));
    offen(z, [[568, 0], [568, 50], [544, 74], [544, 120], [522, 120], [522, 78], [508, 78], [508, 67], [536, 67], [556, 46], [556, 0]], hat(s, 'deckel'));
    kante(z, 194, 68, 47); kante(z, 426, 68, 47); kante(z, 536, 67, 30);
  });
  // Passfeder: nur oben, im Längsschnitt nicht schraffiert
  s.append(el('rect', { x: 262, y: cy - 41, width: 96, height: 15, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  mittellinie(s, 4, cy, 590, cy);
  buch(s, 133, 34, 'A'); buch(s, 487, 34, 'B'); t(s, 310, 30, 'Schneckenrad');
  return s;
}

// ================= Wellen =================
export type Kerbe = 'glatt' | 'rille' | 'scharf' | 'rund' | 'riss';
/** Spannung am Rand im Verhältnis zur Mitte (nur Bildwirkung). */
const SPITZE: Record<Kerbe, number> = { glatt: 0, rund: 18, scharf: 32, rille: 48, riss: 62 };
/** Wellenstücke mit Einstichen. verlauf: Spannungsverlauf im Kerbquerschnitt (Zugspannung). */
export function kerben(reihe: Kerbe[], o: { verlauf?: boolean } = {}): S {
  const s = blatt(230, 'Wellenstücke mit verschiedenen Einstichen');
  const n = reihe.length, bw = 640 / n, w = bw - (n > 3 ? 12 : 40);
  reihe.forEach((k, i) => {
    const x = i * bw + (bw - w) / 2, y = 34, h = 130, m = x + w * (n > 3 ? 0.68 : 0.64), T = 24, cy = y + h / 2;
    s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: 'none' }));
    const form = (v: 1 | -1) => {
      const yk = (d: number) => cy - v * (h / 2 - d);
      if (k === 'glatt') return `M${x},${yk(0)} L${x + w},${yk(0)}`;
      if (k === 'rille') return `M${x},${yk(0)} L${m - 13},${yk(0)} L${m},${yk(T)} L${m + 13},${yk(0)} L${x + w},${yk(0)}`;
      if (k === 'scharf') return `M${x},${yk(0)} L${m - 12},${yk(0)} L${m - 12},${yk(T)} L${m + 12},${yk(T)} L${m + 12},${yk(0)} L${x + w},${yk(0)}`;
      if (k === 'rund') return `M${x},${yk(0)} L${m - 12},${yk(0)} L${m - 12},${yk(T - 12)} A12,12 0 0 ${v === 1 ? 0 : 1} ${m + 12},${yk(T - 12)} L${m + 12},${yk(0)} L${x + w},${yk(0)}`;
      return `M${x},${yk(0)} L${m - 2.5},${yk(0)} L${m - 1},${yk(9)} L${m - 4},${yk(15)} L${m},${yk(T)} L${m - 1},${yk(15)} L${m + 2},${yk(9)} L${m + 2.5},${yk(0)} L${x + w},${yk(0)}`;
    };
    ([1, -1] as const).forEach((v) => {
      const d = form(v);
      if (k !== 'glatt') s.append(el('path', { d: `${d} L${x + w},${cy - v * (h / 2 + 3)} L${x},${cy - v * (h / 2 + 3)} Z`, fill: '#fff' }));
      s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
    });
    // Im Grund eines Einstichs sieht man die Umlaufkanten
    if (k === 'scharf' || k === 'rund') [m - 12, m + 12].forEach((a) => line(s, a, cy - h / 2, a, cy + h / 2, { 'stroke-width': 1.6 }));
    if (k === 'rille') { line(s, m, cy - h / 2 + T, m, cy + h / 2 - T, { 'stroke-width': 1.6 }); [m - 13, m + 13].forEach((a) => line(s, a, cy - h / 2, a, cy + h / 2, { 'stroke-width': 1.6 })); }
    [x, x + w].forEach((a) => s.append(el('path', { d: `M${a},${y} q5,${h / 4} 0,${h / 2} q-5,${h / 4} 0,${h / 2}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.1 })));
    mittellinie(s, x - 5, cy, x + w + 5, cy);
    if (o.verlauf) {
      const hk = k === 'glatt' ? h / 2 : h / 2 - T, sc = Math.min(1, (m - x - 12) / 84), pts: string[] = [];
      const sig = (u: number) => sc * (20 + (k === 'glatt' ? 0 : SPITZE[k]) * Math.abs(u) ** 5);
      for (let j = -20; j <= 20; j++) pts.push(`${n1(m - sig(j / 20))},${n1(cy + (hk * j) / 20)}`);
      s.append(el('polygon', { points: `${m},${cy - hk} ${pts.join(' ')} ${m},${cy + hk}`, fill: 'rgba(194,24,91,.18)', stroke: C.F, 'stroke-width': 2 }));
      for (const u of [-1, -0.6, 0, 0.6, 1]) line(s, m, cy + hk * u, m - sig(u) + 1, cy + hk * u, { stroke: C.F, 'stroke-width': 1.4 });
    }
    buch(s, x + w / 2, 212, 'ABCDE'[i]);
  });
  return s;
}

export type BolzenArt = 'splint' | 'ring' | 'mutter' | 'halter';
/** Gelenkbolzen in einer Gabel (Schnitt), rechts verschieden gesichert. */
export function bolzen(art: BolzenArt): S {
  const s = blatt(300, 'Gelenkbolzen in einer Gabel');
  const cy = 150, B = 34, ende = art === 'ring' ? 462 : art === 'halter' ? 470 : 500;
  beide(s, cy, (z) => {
    R(z, 170, 240, B, 96, hat(s, 'geh')); R(z, 360, 430, B, 96, hat(s, 'geh'));
    R(z, 243, 357, B, 80, hat(s, 'nabe'));
  });
  welle(s, cy, 146, 170, 52);
  if (art === 'mutter') { welle(s, cy, 170, 434, B); welle(s, cy, 434, 508, 25, true); } else welle(s, cy, 170, ende, B);
  beide(s, cy, (z) => {
    if (art === 'ring') R(z, 431, 439, B - 6, 52, '#4b5563');
    if (art === 'splint') R(z, 431, 442, B, 58, hat(s, 'mutter'));
    if (art === 'mutter') R(z, 434, 443, 25, 60, hat(s, 'mutter'));
  });
  if (art === 'ring') line(s, 431, cy - 28, 431, cy + 28), line(s, 439, cy - 28, 439, cy + 28);
  if (art === 'mutter') {
    s.append(el('rect', { x: 443, y: cy - 52, width: 42, height: 104, rx: 3, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.7 }));
    [-26, 26].forEach((v) => line(s, 443, cy + v, 485, cy + v, { 'stroke-width': 1.5 }));
  }
  if (art === 'splint') {
    s.append(el('ellipse', { cx: 456, cy: cy - B - 13, rx: 9, ry: 12, fill: 'none', stroke: C.INK, 'stroke-width': 4 }));
    [453, 459].forEach((x) => line(s, x, cy - B - 2, x, cy + B + 4, { 'stroke-width': 3, 'stroke-dasharray': 'none', opacity: 0.85 }));
    s.append(el('path', { d: `M453,${cy + B} q-1,14 -14,22 M459,${cy + B} q1,14 14,22`, fill: 'none', stroke: C.INK, 'stroke-width': 3.4 }));
  }
  if (art === 'halter') {
    // Platte greift oben in eine Quernut des Bolzens und ist an der Gabel verschraubt
    s.append(el('rect', { x: 431, y: cy - B - 1, width: 14, height: 15, fill: '#fff' }));
    s.append(el('rect', { x: 431, y: cy - 88, width: 13, height: 102 - 34 + 20, fill: hat(s, 'mutter'), stroke: C.INK, 'stroke-width': 1.7 }));
    s.append(el('rect', { x: 444, y: cy - 80, width: 13, height: 24, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.7 }));
    s.append(el('rect', { x: 396, y: cy - 75, width: 35, height: 14, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.4 }));
    mittellinie(s, 386, cy - 68, 470, cy - 68);
  }
  mittellinie(s, 126, cy, 526, cy);
  t(s, 300, 32, 'Stange'); t(s, 86, 100, 'Gabel'); t(s, 80, 156, 'Bolzen');
  line(s, 116, 96, 178, 90, { 'stroke-width': 1.2 });
  line(s, 300, 40, 300, 80, { 'stroke-width': 1.2 });
  return s;
}

/** Zahnrad, Hülse und Lager axial festgelegt: 1 Bund, 2 Hülse, 3 Mutter, 4 Passfeder. */
export function axialFest(): S {
  const s = blatt(340, 'Welle mit Zahnrad und Lager im Schnitt');
  const cy = 170;
  welle(s, cy, 40, 140, 32); welle(s, cy, 140, 158, 52); welle(s, cy, 158, 420, 36); welle(s, cy, 420, 458, 31, true);
  beide(s, cy, (z) => {
    poly(z, [[158, 36], [250, 36], [250, 60], [222, 60], [222, 96], [240, 96], [240, 118], [168, 118], [168, 96], [186, 96], [186, 60], [158, 60]], hat(s, 'rad'));
    R(z, 168, 240, 118, 134, '#fff');
    line(s, 160, Y(z, 127), 248, Y(z, 127), { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(88) });
    R(z, 250, 374, 36, 50, hat(s, 'huelse'));
    lager(z, 'rille', 374, 46, 36, 88);
    R(z, 420, 446, 31, 54, hat(s, 'mutter'));
    poly(z, [[340, 76], [374, 76], [374, 88], [452, 88], [452, 136], [340, 136]], hat(s, 'geh'));
    kante(z, 340, 76, 50); kante(z, 452, 88, 31);
  });
  s.append(el('rect', { x: 172, y: cy - 44, width: 66, height: 17, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  mittellinie(s, 24, cy, 480, cy);
  nr(s, '1', 90, 60, 149, cy - 46); nr(s, '4', 300, 40, 214, cy - 36); nr(s, '2', 290, 300, 300, cy + 43); nr(s, '3', 540, 260, 434, cy + 44);
  t(s, 556, 60, 'Gehäuse'); line(s, 510, 58, 440, 56, { 'stroke-width': 1.2 });
  return s;
}

export type Profil = 'keil' | 'polygon' | 'zahn' | 'hohl';
/** Wellenprofil im Querschnitt. */
export function profil(art: Profil): S {
  const s = blatt(250, 'Querschnitt einer Welle');
  const cx = 320, cy = 125, pts: string[] = [], f = hat(s, 'welle'), st = { fill: f, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' };
  const P = (r: number, a: number) => `${n1(cx + r * Math.cos(a))},${n1(cy + r * Math.sin(a))}`;
  if (art === 'hohl') s.append(el('circle', { cx, cy, r: 95, ...st }), el('circle', { cx, cy, r: 58, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  else {
    if (art === 'polygon') for (let i = 0; i < 180; i++) { const a = (i * Math.PI) / 90; pts.push(P(88 + 9 * Math.cos(3 * a + Math.PI / 2), a)); }
    if (art === 'zahn') for (let i = 0; i < 30; i++) { const a = (i * Math.PI) / 15; pts.push(P(84, a), P(96, a + Math.PI / 30)); }
    if (art === 'keil') {
      const hb = 17; // halbe Keilbreite, Flanken parallel
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2, ai = Math.asin(hb / 74), aa = Math.asin(hb / 97);
        pts.push(P(74, a - ai), P(97, a - aa), P(97.8, a), P(97, a + aa), P(74, a + ai));
        for (let j = 1; j < 6; j++) pts.push(P(74, a + ai + ((Math.PI / 3 - 2 * ai) * j) / 6));
      }
    }
    s.append(el('polygon', { points: pts.join(' '), ...st }));
  }
  mittellinie(s, cx - 112, cy, cx + 112, cy); mittellinie(s, cx, cy - 112, cx, cy + 112);
  return s;
}

/** Aufbau einer biegsamen Welle: Schutzschlauch und Drahtlagen, abwechselnd links- und rechtsgängig. */
export function biegsam(): S {
  const s = blatt(240, 'Welle aus mehreren Drahtlagen');
  const cy = 120;
  const stufe = (x1: number, x2: number, r: number, k: 1 | -1, f: string) => {
    s.append(el('rect', { x: x1, y: cy - r, width: x2 - x1, height: 2 * r, fill: f }));
    // Schräge Drähte auf die Stufe gekürzt (gerechnet statt clipPath, damit nichts aus dem Blatt ragt)
    const a = k * r * 0.35;
    for (let x = x1 - 60; x < x2 + 60; x += 12) {
      const xa = x - a, xb = x + a, ya = cy + r, yb = cy - r;
      const t1 = Math.max(0, Math.min((x1 - xa) / (xb - xa), (x2 - xa) / (xb - xa)));
      const t2 = Math.min(1, Math.max((x1 - xa) / (xb - xa), (x2 - xa) / (xb - xa)));
      if (t2 - t1 < 0.02) continue;
      const P = (t: number) => [n1(xa + t * (xb - xa)), n1(ya + t * (yb - ya))];
      const [ax, ay] = P(t1), [bx, by] = P(t2);
      s.append(el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: C.STAHLRAND, 'stroke-width': 2 }));
    }
    s.append(el('rect', { x: x1, y: cy - r, width: x2 - x1, height: 2 * r, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
  };
  stufe(470, 610, 15, 1, '#dbe6f2'); stufe(390, 490, 28, -1, '#c9daec'); stufe(300, 400, 42, 1, '#b8cfe8'); stufe(205, 310, 57, -1, '#a9c4e2');
  s.append(el('rect', { x: 30, y: cy - 78, width: 180, height: 156, rx: 4, fill: '#59636f', stroke: C.INK, 'stroke-width': 1.8 }));
  t(s, 120, cy + 8, 'Schutzschlauch', { fill: '#fff' });
  buch(s, 258, 46, 'A'); buch(s, 345, 62, 'B'); buch(s, 440, 76, 'C');
  t(s, 440, 218, 'A, B, C: Drahtlagen');
  return s;
}

// ================= Führungen =================
/** Kugelgewindetrieb im Schnitt. intern: Umlenkstück in der Mutter, extern: Rohr aussen. */
export function kgt(art: 'intern' | 'extern'): S {
  const s = blatt(320, 'Kugelgewindetrieb im Schnitt');
  const cy = 190, rs = 42, rk = 11, P = 36, rl = rs + 3, x0 = 232, n = 6;
  // Spindel mit runden Rillen, unten um die halbe Steigung versetzt
  const kante = (v: 1 | -1, off: number) => {
    let d = '';
    const y = cy - v * rs, g = Math.sqrt((rk + 1) ** 2 - 9);
    const xs: number[] = [];
    for (let x = x0 + off - 6 * P; x < 600; x += P) if (x > 40) xs.push(x);
    xs.forEach((x) => { d += ` L${x - g},${y} A${rk + 1},${rk + 1} 0 0 ${v === 1 ? 0 : 1} ${x + g},${y}`; });
    return d;
  };
  const oben = kante(1, 0), unten = kante(-1, P / 2);
  s.append(el('path', { d: `M24,${cy - rs}${oben} L616,${cy - rs} L616,${cy + rs} L24,${cy + rs} Z`, fill: C.STAHL }));
  s.append(el('path', { d: `M24,${cy - rs}${oben} L616,${cy - rs}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('path', { d: `M24,${cy + rs}${unten} L616,${cy + rs} L616,${cy + rs + 30} L24,${cy + rs + 30} Z`, fill: '#fff' }), el('path', { d: `M24,${cy + rs}${unten} L616,${cy + rs}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.7 }));
  for (let x = x0 - 5 * P; x < 590; x += P) if (x > 40) line(s, x, cy - rs + 8, x + P / 2, cy + rs - 8, { stroke: C.STAHLRAND, 'stroke-width': 1.2 });
  line(s, 24, cy - rs, 24, cy + rs, { 'stroke-width': 1.7 }); line(s, 616, cy - rs, 616, cy + rs, { 'stroke-width': 1.7 });
  // Mutter im Schnitt
  const x1 = 200, x2 = 446;
  beide(s, cy, (z) => R(z, x1, x2, rs + 6, 104, hat(s, 'geh')));
  const ball = (x: number, y: number, f: string = KOERPER) => s.append(el('circle', { cx: x, cy: y, r: rk, fill: f, stroke: C.INK, 'stroke-width': 1.5 }));
  if (art === 'extern') {
    const xa = x0, xb = x0 + (n - 1) * P, yo = cy - 132;
    const d = `M${xa},${cy - rl} L${xa},${yo + 22} Q${xa},${yo} ${xa + 22},${yo} L${xb - 22},${yo} Q${xb},${yo} ${xb},${yo + 22} L${xb},${cy - rl}`;
    s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 31 }), el('path', { d, fill: 'none', stroke: '#eef2f7', 'stroke-width': 27.5 }));
    for (let x = xa + 24; x <= xb - 22; x += 24) ball(x, yo);
    for (const y of [yo + 25, yo + 49]) { ball(xa, y); ball(xb, y); }
  }
  for (let i = 0; i < n; i++) { ball(x0 + i * P, cy - rl); if (i < n - 0) ball(x0 + P / 2 + i * P - 0, cy + rl); }
  if (art === 'intern') {
    // Umlenkstücke: verbinden je zwei benachbarte Gänge innerhalb der Mutter
    for (const i of [0, 2, 4]) {
      const a = x0 + i * P, b = a + P, yc = cy - rl - 10;
      s.append(el('rect', { x: a - 15, y: cy - 98, width: P + 30, height: 98 - rs - 5, rx: 4, fill: '#ecdfbd', stroke: C.INK, 'stroke-width': 1.6 }));
      const d = `M${a},${cy - rl} L${a},${yc} A${P / 2},${P / 2} 0 0 1 ${b},${yc} L${b},${cy - rl}`;
      s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 27 }), el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 24 }));
      ball((a + b) / 2, yc - P / 2); ball(a, cy - rl); ball(b, cy - rl);
    }
  }
  mittellinie(s, 10, cy, 630, cy);
  t(s, 90, cy - 62, 'Spindel'); t(s, 510, cy + 98, 'Mutter'); line(s, 472, cy + 90, 430, cy + 84, { 'stroke-width': 1.2 });
  return s;
}

/** Flachführung im Querschnitt: 1 Leiste unter dem Bett, 2 Leiste an der Seite. */
export function flachUmgriff(): S {
  const s = blatt(320, 'Flachführung im Querschnitt');
  const p = (pts: Pt[], f: string) => s.append(el('polygon', { points: pts.map((q) => q.join(',')).join(' '), fill: f, stroke: C.INK, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }));
  p([[190, 130], [290, 130], [290, 137], [350, 137], [350, 130], [438, 130], [438, 190], [370, 190], [370, 288], [270, 288], [270, 190], [190, 190]], hat(s, 'geh'));
  p([[120, 60], [520, 60], [520, 194], [454, 194], [454, 130], [188, 130], [188, 194], [120, 194]], hat(s, 'nabe'));
  p([[120, 194], [254, 194], [254, 220], [120, 220]], hat(s, 'mutter'));
  p([[386, 194], [520, 194], [520, 220], [386, 220]], hat(s, 'mutter'));
  p([[440, 133], [452, 133], [452, 187], [440, 187]], '#e0b94d');
  // Stellschraube rechts (nicht geschnitten) und Schrauben der unteren Leisten
  s.append(el('rect', { x: 452, y: 153, width: 92, height: 14, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.5 }), el('rect', { x: 530, y: 144, width: 14, height: 32, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.5 }), el('rect', { x: 552, y: 146, width: 18, height: 28, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.5 }), el('rect', { x: 544, y: 153, width: 8, height: 14, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.5 }));
  mittellinie(s, 436, 160, 584, 160);
  [150, 490].forEach((x) => {
    s.append(el('rect', { x: x - 6, y: 174, width: 12, height: 46, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.4 }), el('rect', { x: x - 11, y: 220, width: 22, height: 12, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.4 }));
    mittellinie(s, x, 166, x, 242);
  });
  mittellinie(s, 320, 44, 320, 304);
  t(s, 210, 46, 'Schlitten'); t(s, 420, 280, 'Bett');
  nr(s, '1', 80, 270, 180, 208); nr(s, '2', 560, 100, 446, 140);
  return s;
}

/** Rollenführung: Profilrollen laufen auf zwei Rundstangen. */
export function rollenfuehrung(): S {
  const s = blatt(330, 'Führung im Querschnitt');
  const kr = (x: number, y: number, w: number, h: number, f: string, o = {}) => s.append(el('rect', { x, y, width: w, height: h, fill: f, stroke: C.INK, 'stroke-width': 1.7, ...o }));
  const yr = 160;
  s.append(el('polygon', { points: '268,112 372,112 372,200 344,222 344,262 400,262 400,290 240,290 240,262 296,262 296,222 268,200', fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }));
  kr(120, 50, 400, 34, hat(s, 'nabe'));
  ([[200, 1], [440, -1]] as [number, number][]).forEach(([x, k]) => {
    const xs = x + k * 62; // Stangenmitte
    s.append(el('circle', { cx: xs, cy: yr, r: 16, fill: '#fff', stroke: 'none' }));
    s.append(el('circle', { cx: xs, cy: yr, r: 15, fill: hat(s, 'ri'), stroke: C.INK, 'stroke-width': 1.7 }));
    // Rolle mit Rille auf beiden Seiten
    const a = 54, g = 12;
    s.append(el('path', { d: `M${x - a},${yr - 26} L${x + a},${yr - 26} L${x + a},${yr - g} A15,15 0 0 0 ${x + a},${yr + g} L${x + a},${yr + 26} L${x - a},${yr + 26} L${x - a},${yr + g} A15,15 0 0 0 ${x - a},${yr - g} Z`, fill: hat(s, 'ra'), stroke: C.INK, 'stroke-width': 1.7 }));
    kr(x - 9, 84, 18, 112, '#dfe3e8'); kr(x - 16, 84, 32, 50, '#dfe3e8'); kr(x - 16, 187, 32, 16, '#dfe3e8');
    mittellinie(s, x, 40, x, 216);
  });
  mittellinie(s, 320, 40, 320, 304);
  t(s, 70, 74, 'Schlitten'); t(s, 470, 284, 'Bett');
  return s;
}

/** Kugelbüchse von der Stirnseite im Schnitt: 1 Aussenring, 2 Käfig, 3 tragende Bahn, 4 Rücklauf. */
export function kugelbuechse(): S {
  const s = blatt(330, 'Kugelbüchse im Querschnitt');
  const cx = 320, cy = 165, rw = 70, rk = 11, rl = rw + 2 * rk;
  s.append(el('circle', { cx, cy, r: 140, fill: hat(s, 'ra'), stroke: C.INK, 'stroke-width': 1.7 }), el('circle', { cx, cy, r: 116, fill: '#e9c79b', stroke: C.INK, 'stroke-width': 1.7 }));
  const A = (a: number, r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + 0.2, w = 0.2;
    const [p1, p2, p3, p4] = [A(a - w, 117), A(a - w, rl), A(a + w, rl), A(a + w, 117)].map((q) => q.map(n1).join(','));
    s.append(el('path', { d: `M${p1} L${p2} A${rl},${rl} 0 0 1 ${p3} L${p4}`, fill: hat(s, 'ra'), stroke: C.INK, 'stroke-width': 1.7 }));
  }
  s.append(el('circle', { cx, cy, r: rw + 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }), el('circle', { cx, cy, r: rw, fill: hat(s, 'welle'), stroke: C.INK, 'stroke-width': 1.7 }));
  const B: number[][] = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + 0.2, t1 = A(a, rw + rk), t2 = A(a + 0.4, 101);
    [t1, t2].forEach((q, j) => s.append(el('circle', { cx: q[0], cy: q[1], r: rk, fill: j ? '#cfd8e2' : KOERPER, stroke: C.INK, 'stroke-width': 1.7 })));
    B.push(t1, t2);
  }
  mittellinie(s, cx - 155, cy, cx + 155, cy); mittellinie(s, cx, 12, cx, 318);
  const k2 = A(-Math.PI / 2 + 0.2 + (2 * Math.PI) / 5 - 0.42, 98);
  nr(s, '1', 530, 40, ...(A(-0.75, 130) as Pt)); nr(s, '2', 540, 110, k2[0], k2[1]); nr(s, '3', 110, 80, B[8][0], B[8][1]); nr(s, '4', 540, 215, B[3][0], B[3][1]);
  t(s, 130, 300, 'Welle'); line(s, 160, 290, 280, 190, { 'stroke-width': 1.2 });
  return s;
}

/** Kugelumlauf in einem Führungswagen, Längsschnitt: unten tragende Reihe, oben Rücklauf. */
export function umlaufwagen(): S {
  const s = blatt(308, 'Führungswagen im Längsschnitt');
  const yU = 206, yO = 130, rk = 13, x1 = 180, x2 = 460, rb = (yU - yO) / 2;
  s.append(el('rect', { x: 20, y: yU + rk, width: 600, height: 52, fill: hat(s, 'ri'), stroke: C.INK, 'stroke-width': 1.7 }));
  // Endplatten und Wagen; die Kugeln schauen unten heraus
  s.append(el('rect', { x: 106, y: 70, width: 46, height: yU - 70 + 6, fill: hat(s, 'mutter'), stroke: C.INK, 'stroke-width': 1.7 }), el('rect', { x: 488, y: 70, width: 46, height: yU - 70 + 6, fill: hat(s, 'mutter'), stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('rect', { x: 152, y: 70, width: 336, height: yU - 70 + 6, fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }));
  const d = `M${x1},${yO} L${x2},${yO} A${rb},${rb} 0 0 1 ${x2},${yU} L${x1},${yU} A${rb},${rb} 0 0 1 ${x1},${yO} Z`;
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2 * rk + 5 }), el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 2 * rk + 2 }));
  // Spalt zwischen Wagen und Schiene freihalten
  s.append(el('rect', { x: 100, y: yU + 6.8, width: 440, height: rk - 7.6, fill: '#fff' }));
  const U = 2 * (x2 - x1) + 2 * Math.PI * rb, n = Math.floor(U / 28.5);
  for (let i = 0; i < n; i++) {
    let u = (i * U) / n, x = 0, y = 0;
    const L = x2 - x1, H = Math.PI * rb;
    if (u < L) { x = x1 + u; y = yU; } else if (u < L + H) { const a = Math.PI / 2 - (u - L) / rb; x = x2 + rb * Math.cos(a); y = (yU + yO) / 2 + rb * Math.sin(a); } else if (u < 2 * L + H) { x = x2 - (u - L - H); y = yO; } else { u -= 2 * L + H; const a = -Math.PI / 2 - u / rb; x = x1 + rb * Math.cos(a); y = (yU + yO) / 2 + rb * Math.sin(a); }
    s.append(el('circle', { cx: x, cy: y, r: rk - 0.5, fill: y > yU - 1 ? KOERPER : '#cfd8e2', stroke: C.INK, 'stroke-width': 1.4 }));
  }
  geschw(s, 260, 46, 370, 46, 'v', 380, 53, { 'font-size': FS });
  t(s, 320, 297, 'Schiene (steht)');
  nr(s, '1', 60, 120, 285, yO); nr(s, '2', 590, 160, 395, yU);
  return s;
}

/**
 * Profilschienenführung im Querschnitt (nach Fachkunde «Montierte Wälzführung», eigene Zeichnung).
 * Schiene mit vier Laufbahnen, Führungswagen mit vier tragenden Kugelreihen und vier Rücklaufkanälen.
 * nummern: 1 Schiene, 2 Wagen, 3 tragende Kugel, 4 Rücklauf. kraefte: Kräfte aus allen Richtungen quer zur Bewegung.
 */
export function profilschiene(o: { nummern?: boolean; kraefte?: boolean } = {}): S {
  const s = blatt(340, 'Profilschienenführung im Querschnitt');
  const st = { stroke: C.INK, 'stroke-width': 1.7, 'stroke-linejoin': 'round' };
  // Maschinenbett und Schlitten
  s.append(el('rect', { x: 140, y: 272, width: 360, height: 48, fill: hat(s, 'geh'), ...st }));
  s.append(el('rect', { x: 176, y: 44, width: 288, height: 46, fill: hat(s, 'deckel'), ...st }));
  // Führungswagen: U-Form um die Schiene
  s.append(el('path', { d: 'M196,90 L444,90 L444,238 L400,238 L400,151.7 L388.3,140 L251.7,140 L240,151.7 L240,238 L196,238 Z', fill: hat(s, 'nabe'), ...st }));
  // Schiene mit Laufbahnen (oben schräg, seitlich Rillen)
  s.append(el('path', { d: 'M270,150 L370,150 L390,170 L390,204.5 A10.5,10.5 0 0 0 390,225.5 L390,272 L250,272 L250,225.5 A10.5,10.5 0 0 0 250,204.5 L250,170 Z', fill: hat(s, 'ri'), ...st }));
  // Befestigungsschraube in der Schiene
  s.append(el('rect', { x: 302, y: 151, width: 36, height: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
  s.append(el('rect', { x: 305, y: 156, width: 30, height: 17, fill: '#9aa4b0', stroke: C.INK, 'stroke-width': 1.2 }), el('rect', { x: 312, y: 173, width: 16, height: 127, fill: '#9aa4b0', stroke: C.INK, 'stroke-width': 1.2 }));
  // Rücklaufkanäle im Wagen
  const kanal: Pt[] = [[218, 120], [422, 120], [218, 200], [422, 200]];
  kanal.forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 11.5, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }), el('circle', { cx: x, cy: y, r: 9.5, fill: '#cfd8e2', stroke: C.INK, 'stroke-width': 1.2 })));
  // tragende Kugeln
  const kugeln: Pt[] = [[252.9, 152.9], [387.1, 152.9], [250, 215], [390, 215]];
  kugeln.forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 10, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.5 })));
  mittellinie(s, 320, 30, 320, 330);
  if (o.nummern) {
    nr(s, '1', 560, 250, 388, 255);
    nr(s, '2', 560, 160, 444, 175);
    nr(s, '3', 80, 110, 252.9, 152.9);
    nr(s, '4', 80, 200, 218, 200);
    t(s, 74, 300, 'Bett', { fill: C.GRAU });
    t(s, 110, 70, 'Schlitten', { fill: C.GRAU });
  }
  if (o.kraefte) {
    kraft(s, 520, 20, 520, 70); kraft(s, 600, 70, 600, 20);
    kraft(s, 120, 165, 186, 165); kraft(s, 580, 205, 520, 205);
    t(s, 560, 104, 'drücken, abheben', { fill: C.F, 'font-size': 17 });
    t(s, 150, 190, 'seitlich', { fill: C.F, 'font-size': 17 });
  }
  return s;
}

/** Luftlager im Querschnitt: aerostatisch (Druckluft durch Düsen) oder aerodynamisch (Luftkeil durch Drehung). Spalt stark vergrössert. */
export function luftlager(art: 'statisch' | 'dynamisch'): S {
  const s = blatt(320, art === 'statisch' ? 'Luftlager mit Druckluft' : 'Luftlager ohne Druckluft');
  const cx = 230, cy = 160, R = 108, rw = 84;
  // Welle: aerodynamisch liegt sie leicht aussermittig, der Spalt wird in Drehrichtung enger
  const ex = art === 'dynamisch' ? 10 : 0, ey = art === 'dynamisch' ? 9 : 0;
  s.append(el('circle', { cx, cy, r: 146, fill: hat(s, 'geh'), stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('circle', { cx, cy, r: R, fill: '#d6ecfa', stroke: C.INK, 'stroke-width': 1.7 }));
  if (art === 'statisch') {
    for (let i = 0; i < 4; i++) {
      const a = ((i * 90 - 45) * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
      // Bohrung mit Düse durch den Lagerring
      const deg = i * 90 - 45;
      s.append(el('rect', { x: cx + R - 2, y: cy - 6, width: 146 - R + 2, height: 12, fill: '#d6ecfa', stroke: C.INK, 'stroke-width': 1.3, transform: `rotate(${deg} ${cx} ${cy})` }));
      geschw(s, cx + 160 * c, cy + 160 * sn, cx + (R + 4) * c, cy + (R + 4) * sn);
    }
  }
  s.append(el('circle', { cx: cx + ex, cy: cy + ey, r: rw, fill: hat(s, 'welle'), stroke: C.INK, 'stroke-width': 1.7 }));
  mittellinie(s, cx - 60, cy, cx + 60, cy); mittellinie(s, cx, cy - 60, cx, cy + 60);
  if (art === 'dynamisch') {
    drehsinn(s, cx + ex, cy + ey, 60, true, -90, 120);
    t(s, 520, 250, 'Luftkeil'); line(s, 470, 246, cx + 76, cy + 69, { 'stroke-width': 1.2 });
    t(s, 520, 60, 'keine Zufuhr', { fill: C.GRAU });
  } else {
    t(s, 530, 60, 'Druckluft', { fill: C.V, 'font-weight': 600 }); line(s, 470, 66, cx + 116, cy - 116, { 'stroke-width': 1.2 });
  }
  t(s, 520, 160, 'Luftspalt'); line(s, 470, 156, cx + R - 6, cy, { 'stroke-width': 1.2 });
  t(s, 520, 300, 'Spalt stark vergrössert', { fill: C.GRAU, 'font-size': 16 });
  return s;
}
