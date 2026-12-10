// Bilder zum Kapitel Dämpfungselemente. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Dunkel mit Kreuzschraffur = Gummi, gelb-orange = Öl, hellblau = Gas oder Luft, schraffiert = Metall im Schnitt.
import { C, blatt, el, geschw, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
const FS = 21;
const OEL = '#f8d58c', GAS = '#cfe6f7', BLANK = '#e6ebf1', TEIL = '#cfd6de', DICHT = '#23282f';

const muster = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}${n})`;
function bild(titel: string, h = 330): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const m = (n: string, f: string, w: number) => el('pattern', { id: id + n, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${w})` },
    el('rect', { width: 9, height: 9, fill: f }), el('line', { x1: 4, y1: 0, x2: 4, y2: 9, stroke: '#3d4b5c', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(m('A', '#dbe3ec', 45), m('B', '#c3d7ee', -45), m('K', '#f0dfae', 45),
    el('pattern', { id: id + 'G', patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
      el('rect', { width: 10, height: 10, fill: '#7b8087' }), el('path', { d: 'M5,0V10M0,5H10', stroke: '#23282f', 'stroke-width': 1 })),
    el('pattern', { id: id + 'Z', patternUnits: 'userSpaceOnUse', width: 10, height: 10 },
      el('rect', { width: 10, height: 10, fill: '#b9d9ee' }), el('circle', { cx: 5, cy: 5, r: 2.4, fill: '#fff', stroke: '#4a7ea3', 'stroke-width': 0.8 })));
  return s;
}
const poly = (s: S, p: P[], fill: string, o: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill, stroke: C.INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', ...o }));
const kasten = (s: S, x1: number, x2: number, y1: number, y2: number, fill: string, o: Record<string, string | number> = {}) =>
  poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, o);
const pfad = (s: S, d: string, fill: string, o: Record<string, string | number> = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', ...o }));
const kreis = (s: S, x: number, y: number, r: number, fill: string) => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': 1.5 }));
/** Drehteil mit waagrechter Achse cy: Punkte [x, Radius], oben und unten. */
const drehX = (s: S, cy: number, p: P[], fill: string) => [-1, 1].forEach((q) => poly(s, p.map(([x, r]) => [x, cy + q * r] as P), fill));
const ringX = (s: S, cy: number, x1: number, x2: number, r1: number, r2: number, fill: string) => drehX(s, cy, [[x1, r1], [x2, r1], [x2, r2], [x1, r2]], fill);
/** Drehteil mit senkrechter Achse cx: Punkte [Radius, y], links und rechts. */
const drehY = (s: S, cx: number, p: P[], fill: string) => [-1, 1].forEach((q) => poly(s, p.map(([r, y]) => [cx + q * r, y] as P), fill));
const ringY = (s: S, cx: number, r1: number, r2: number, y1: number, y2: number, fill: string) => drehY(s, cx, [[r1, y1], [r2, y1], [r2, y2], [r1, y2]], fill);
function nr(s: S, n: number | string, x: number, y: number, tx: number, ty: number) {
  line(s, x, y, tx, ty);
  kreis(s, tx, ty, 2.5, C.INK);
  kreis(s, x, y, 16, '#fff');
  txt(s, x, y + 7, String(n), { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
}
const t21 = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const mitteT = { 'text-anchor': 'middle' } as const;
/** Schwingpfeil: orange, zwei Spitzen. */
function schwing(s: S, x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, o = { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') };
  line(s, mx, my, x1, y1, o); line(s, mx, my, x2, y2, o);
}
const weg = (s: S, p: P[]) => s.append(el('polyline', { points: p.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 3, 'stroke-linejoin': 'round', 'marker-end': ref(s, 'V') }));
/** Boden mit Schraffur unter der Linie y. */
function grund(s: S, x1: number, x2: number, y: number) {
  s.append(el('rect', { x: x1, y, width: x2 - x1, height: 16, fill: muster(s, 'A'), stroke: 'none' }));
  line(s, x1, y, x2, y, { 'stroke-width': 2 });
}
/** Gummiklotz zwischen zwei Platten, seitlich ausgebaucht. */
const klotz = (s: S, x1: number, x2: number, y1: number, y2: number, b = 8) =>
  pfad(s, `M${x1},${y1} L${x2},${y1} Q${x2 + b},${(y1 + y2) / 2} ${x2},${y2} L${x1},${y2} Q${x1 - b},${(y1 + y2) / 2} ${x1},${y1}z`, muster(s, 'G'));
/** Sechskant in der Seitenansicht (Kopf oder Mutter) mit senkrechter Achse. */
function kopf(s: S, cx: number, y1: number, y2: number, r = 19) {
  kasten(s, cx - r, cx + r, y1, y2, TEIL);
  for (const q of [-1, 1]) line(s, cx + (q * r) / 2, y1, cx + (q * r) / 2, y2);
}

// ---------- Arten ----------
export type Art = 'gummi' | 'luft' | 'oel';
export function arten(a: Art): S {
  const s = bild('Dämpfungselement im Schnitt');
  if (a === 'gummi') {
    kasten(s, 210, 430, 85, 115, muster(s, 'A')); klotz(s, 235, 405, 115, 215, 26); kasten(s, 210, 430, 215, 245, muster(s, 'A'));
    grund(s, 130, 510, 245);
  } else if (a === 'luft') {
    balg(s, 320, 95, 235, 88);
    grund(s, 130, 510, 255);
  } else {
    kasten(s, 270, 370, 100, 240, OEL, { stroke: 'none' });
    ringY(s, 320, 50, 64, 100, 240, muster(s, 'A'));
    kasten(s, 256, 384, 240, 256, muster(s, 'A'));
    ringY(s, 320, 12, 64, 88, 104, muster(s, 'B'));
    ringY(s, 320, 12, 24, 160, 184, muster(s, 'K')); ringY(s, 320, 34, 50, 160, 184, muster(s, 'K'));
    kasten(s, 309, 331, 40, 184, BLANK);
    mittellinie(s, 320, 28, 320, 274);
    grund(s, 130, 510, 256);
  }
  if (a !== 'oel') mittellinie(s, 320, 60, 320, 274);
  schwing(s, 500, 80, 500, 170);
  return s;
}
/** Faltenbalg mit Luft zwischen zwei Platten. */
function balg(s: S, cx: number, y1: number, y2: number, r: number) {
  const ym = (y1 + y2) / 2, q = (ym - y1 - 8) / 2;
  const seite = (k: number) => `C${cx + k * (r + 30)},${y1 + 4} ${cx + k * (r + 30)},${y1 + 2 * q - 2} ${cx + k * r},${ym - 6}`;
  const seite2 = (k: number) => `C${cx + k * (r + 30)},${ym + 8} ${cx + k * (r + 30)},${y2 - 4} ${cx + k * (r - 18)},${y2}`;
  // Luft: links und rechts bis an die Balgwand, dazwischen voll
  for (const k of [-1, 1]) pfad(s, `M${cx},${y1} L${cx + k * (r - 18)},${y1} ${seite(k)} L${cx + k * r},${ym + 6} ${seite2(k)} L${cx},${y2}z`, GAS, { stroke: GAS });
  for (const k of [-1, 1]) {
    s.append(el('path', { d: `M${cx + k * (r - 18)},${y1} ${seite(k)} L${cx + k * r},${ym + 6} ${seite2(k)}`, fill: 'none', stroke: '#3d4248', 'stroke-width': 8, 'stroke-linejoin': 'round' }));
    kreis(s, cx + k * (r + 2), ym, 6, TEIL);
  }
  kasten(s, cx - r - 10, cx + r + 10, y1 - 20, y1, muster(s, 'A'));
  kasten(s, cx - r - 10, cx + r + 10, y2, y2 + 20, muster(s, 'A'));
}

// ---------- Schwingung ----------
/** Eine gedämpfte Schwingung mit Hüllkurve. q = Amplitudenverhältnis pro Schwingung. */
function kurve(s: S, x0: number, w: number, y0: number, A: number, q: number, n: number, huelle = true) {
  const p: string[] = [], a: string[] = [], b: string[] = [];
  for (let i = 0; i <= 60 * n; i++) {
    const t = i / 60, x = (x0 + (w * t) / n).toFixed(1), h = A * q ** t;
    p.push(`${x},${(y0 - h * Math.cos(2 * Math.PI * t)).toFixed(1)}`); a.push(`${x},${(y0 - h).toFixed(1)}`); b.push(`${x},${(y0 + h).toFixed(1)}`);
  }
  const pl = (d: string[], o: Record<string, string | number>) => s.append(el('polyline', { points: d.join(' '), fill: 'none', ...o }));
  if (huelle) { pl(a, { stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' }); pl(b, { stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' }); }
  pl(p, { stroke: C.L, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
}
function zeitachse(s: S, x0: number, x1: number, y0: number, h: number) {
  line(s, x0, y0 + h, x0, y0 - h, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x1, y0, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  t21(s, x1 - 6, y0 + 26, 't');
}
/** Zwei Diagramme übereinander: oben (A) und unten (B). */
export function schwingungen(qA: number, qB: number): S {
  const s = bild('Zwei Schwingungsdiagramme', 400);
  ([['A', qA, 105], ['B', qB, 300]] as [string, number, number][]).forEach(([n, q, y]) => {
    zeitachse(s, 90, 600, y, 86);
    kurve(s, 90, 480, y, 68, q, 4.5);
    t21(s, 30, y + 8, n, { 'font-weight': 700, 'font-size': 26 });
    t21(s, 102, y - 74, 'y');
  });
  return s;
}
/** Eine Schwingung mit eingetragenen Amplituden A_0 und A_1. */
export function amplituden(q: number): S {
  const s = bild('Gedämpfte Schwingung mit Hüllkurve', 320), y0 = 165, x0 = 90, n = 4, w = 470, A = 105;
  zeitachse(s, x0, 600, y0, 135);
  kurve(s, x0, w, y0, A, q, n);
  const x1 = x0 + w / n, o = { stroke: C.L, 'stroke-width': 2, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  line(s, x0 - 22, y0 - A, x0 + 8, y0 - A); line(s, x0 - 22, y0, x0, y0);
  line(s, x0 - 16, y0, x0 - 16, y0 - A, o); t21(s, x0 - 62, y0 - A / 2 + 7, 'A_0', { fill: C.L, 'font-weight': 600 });
  line(s, x1, y0, x1, y0 - A * q, o); t21(s, x1 + 10, y0 + 30, 'A_1', { fill: C.L, 'font-weight': 600 });
  line(s, x1 + 10, y0 + 12, x1 + 2, y0 - 12);
  t21(s, x0 + 12, y0 - 116, 'y');
  return s;
}

// ---------- Gummi: Einbau ----------
export type Anord = 'kloetze' | 'ringdruck' | 'ringzug' | 'schub' | 'zug' | 'topf' | 'schraube' | 'schraubegut';
function anord(s: S, a: Anord, c: number) {
  const A = muster(s, 'A'), B = muster(s, 'B'), G = muster(s, 'G');
  const F = (y1: number, y2: number, yt = y1 + 20) => { kraft(s, c, y1, c, y2); t21(s, c + 14, yt, 'F', { fill: C.F, 'font-weight': 600 }); };
  if (a === 'kloetze') {
    for (const x of [-72, 0, 72]) klotz(s, c + x - 26, c + x + 26, 165, 210, 8);
    kasten(s, c - 106, c + 106, 137, 165, A); kasten(s, c - 106, c + 106, 210, 238, B);
    grund(s, c - 130, c + 130, 238); F(70, 134);
  } else if (a === 'ringdruck' || a === 'ringzug') {
    const d = a === 'ringdruck';
    const i1 = d ? 118 : 176, i2 = d ? 206 : 264;
    kasten(s, c - 130, c - 62, 250, 264, A); kasten(s, c + 62, c + 130, 250, 264, A);
    drehY(s, c, [[62, 140], [74, 140], [74, 238], [104, 238], [104, 250], [62, 250]], B);
    drehY(s, c, [[30, i1], [62, 144], [62, 246], [30, i2]].map(([r, y]) => [r, y] as P), G);
    kasten(s, c - 18, c + 18, i1 - 10, i2 + 8, '#fff');
    ringY(s, c, 18, 30, i1 - 10, i2 + 8, A);
    mittellinie(s, c, i1 - 22, c, 284);
    F(d ? 44 : 92, i1 - 12);
  } else if (a === 'schub') {
    ringY(s, c, 11, 50, 145, 215, G);
    kasten(s, c - 11, c + 11, 110, 235, A);
    drehY(s, c, [[50, 130], [62, 130], [62, 246], [104, 246], [104, 258], [50, 258]], B);
    grund(s, c - 130, c + 130, 258); F(44, 107);
  } else if (a === 'zug') {
    grund(s, c - 120, c + 120, 74);
    s.lastElementChild!.setAttribute('y1', '90'); s.lastElementChild!.setAttribute('y2', '90');
    kasten(s, c - 60, c + 60, 90, 112, B);
    klotz(s, c - 44, c + 44, 112, 182, -14);
    kasten(s, c - 60, c + 60, 182, 204, A); F(206, 276, 250);
  } else if (a === 'topf') {
    poly(s, [[c - 84, 150], [c - 64, 150], [c - 64, 222], [c + 64, 222], [c + 64, 150], [c + 84, 150], [c + 84, 242], [c - 84, 242]], B);
    kasten(s, c - 64, c + 64, 172, 222, G); kasten(s, c - 60, c + 60, 118, 172, A);
    grund(s, c - 130, c + 130, 242); F(50, 115);
  } else if (a === 'schraube') {
    ringY(s, c, 11, 58, 152, 192, G);
    for (const q of [-1, 1]) pfad(s, `M${c + q * 58},152 Q${c + q * 72},172 ${c + q * 58},192`, G);
    ringY(s, c, 15, 100, 130, 152, A); ringY(s, c, 15, 100, 192, 214, B);
    kasten(s, c - 11, c + 11, 112, 250, BLANK); kopf(s, c, 112, 130); kopf(s, c, 214, 236);
    mittellinie(s, c, 98, c, 262); schwing(s, c + 88, 70, c + 88, 126);
  } else {
    ringY(s, c, 15, 56, 122, 150, G); ringY(s, c, 15, 56, 172, 200, G); ringY(s, c, 15, 30, 150, 172, G);
    ringY(s, c, 30, 110, 150, 172, A); ringY(s, c, 13, 60, 114, 122, TEIL); ringY(s, c, 13, 100, 200, 222, B);
    ringY(s, c, 11, 16, 122, 200, TEIL);
    kasten(s, c - 11, c + 11, 96, 258, BLANK); kopf(s, c, 96, 114); kopf(s, c, 222, 244);
    mittellinie(s, c, 82, c, 270); schwing(s, c + 92, 90, c + 92, 146);
  }
}
/** Zwei Anordnungen nebeneinander (1 links, 2 rechts). */
export function einbau(a: Anord, b?: Anord): S {
  const s = bild('Gummielemente im Schnitt', 310);
  if (!b) { anord(s, a, 320); return s; }
  anord(s, a, 165); anord(s, b, 480);
  line(s, 322, 20, 322, 290, { stroke: '#c9ced6' });
  for (const [n, x] of [['1', 34], ['2', 350]] as [string, number][]) { kreis(s, x, 34, 17, '#fff'); t21(s, x, 41, n, { ...mitteT, 'font-weight': 700 }); }
  return s;
}
/** Gummiklotz unbelastet und zusammengedrückt, Seitenlängen a und a_1, Höhen h und h_1. */
export function volumen(verh: number): S {
  const s = bild('Gummiklotz unbelastet und belastet', 330), yB = 245, h = 110, b = 120;
  const h1 = h * verh, b1 = b / Math.sqrt(verh);
  const teil = (c: number, w: number, hh: number, la: string, lh: string) => {
    kasten(s, c - 110, c + 110, yB - hh - 18, yB - hh, muster(s, 'A'));
    kasten(s, c - w / 2, c + w / 2, yB - hh, yB, muster(s, 'G'));
    grund(s, c - 120, c + 120, yB);
    const o = { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
    for (const q of [-1, 1]) line(s, c + (q * w) / 2, yB + 2, c + (q * w) / 2, yB + 42);
    line(s, c - w / 2, yB + 36, c + w / 2, yB + 36, o); t21(s, c, yB + 62, la, { ...mitteT, fill: C.L, 'font-weight': 600 });
    line(s, c + w / 2, yB - hh, c + 102, yB - hh); line(s, c + 94, yB - hh, c + 94, yB, o);
    t21(s, c + 102, yB - hh / 2 + 7, lh, { fill: C.L, 'font-weight': 600 });
  };
  teil(150, b, h, 'a', 'h'); teil(470, b1, h1, 'a_1', 'h_1');
  kraft(s, 470, yB - h1 - 92, 470, yB - h1 - 21, 'F', 484, yB - h1 - 62, { 'font-size': FS });
  return s;
}

// ---------- Gummi: Anwendungen ----------
export type App = 'kuehler' | 'puffer' | 'motor' | 'fuss' | 'spann' | 'aufhaengung';
export function anwendung(a: App): S {
  const s = bild('Einsatz eines Dämpfungselements');
  const A = muster(s, 'A'), B = muster(s, 'B'), G = muster(s, 'G');
  if (a === 'kuehler') {
    poly(s, [[160, 60], [178, 60], [178, 284], [462, 284], [462, 60], [480, 60], [480, 302], [160, 302]], A);
    kasten(s, 300, 340, 40, 52, TEIL);
    poly(s, [[204, 72], [250, 52], [390, 52], [436, 72], [436, 258], [204, 258]], BLANK);
    kasten(s, 218, 422, 90, 244, '#fff');
    for (let x = 226; x < 420; x += 8) line(s, x, 90, x, 244, { stroke: '#7d8894' });
    for (let y = 104; y < 244; y += 14) line(s, 218, y, 422, y, { stroke: '#7d8894' });
    for (const x of [236, 404]) klotz(s, x - 18, x + 18, 258, 284, 5);
    for (const [x1, x2] of [[178, 204], [436, 462]]) kasten(s, x1, x2, 130, 168, G);
  } else if (a === 'puffer') {
    kasten(s, 130, 230, 70, 260, A);
    kasten(s, 230, 244, 84, 246, B);
    pfad(s, 'M244,84 L286,94 Q352,165 286,236 L244,246z', G);
    pfad(s, 'M244,134 L252,134 Q276,165 252,196 L244,196z', TEIL); kasten(s, 160, 244, 150, 180, BLANK);
    mittellinie(s, 112, 165, 364, 165);
    kasten(s, 450, 540, 70, 260, B);
    geschw(s, 440, 290, 340, 290, 'v', 382, 278, { 'font-size': FS });
  } else if (a === 'motor') {
    kasten(s, 196, 236, 100, 180, TEIL);
    for (const q of [-1, 1]) poly(s, [[320 + q * 40, 200], [320 + q * 78, 180], [320 + q * 86, 236], [320 + q * 110, 236], [320 + q * 110, 246], [320 + q * 46, 246], [320 + q * 46, 236]], TEIL);
    kreis(s, 320, 140, 88, BLANK); kreis(s, 320, 140, 78, '#f4f6f9'); kreis(s, 320, 140, 34, TEIL); kreis(s, 320, 140, 13, BLANK);
    mittellinie(s, 320, 40, 320, 300); mittellinie(s, 180, 140, 424, 140);
    for (const c of [242, 398]) {
      poly(s, [[c - 24, 254], [c + 24, 254], [c + 44, 278], [c - 44, 278]], G);
      kasten(s, c - 30, c + 30, 246, 254, A); kasten(s, c - 54, c + 54, 278, 286, B);
    }
    grund(s, 120, 520, 286);
  } else if (a === 'fuss') {
    poly(s, [[214, 206], [426, 206], [438, 258], [202, 258]], G);
    pfad(s, 'M190,236 L190,214 Q192,194 216,194 L424,194 Q448,194 450,214 L450,236 L438,236 L438,220 Q438,206 424,206 L216,206 Q202,206 202,220 L202,236z', B);
    kasten(s, 290, 350, 206, 226, B);
    kasten(s, 110, 296, 158, 182, A); kasten(s, 344, 400, 158, 182, A);
    kasten(s, 308, 332, 60, 222, BLANK); for (const x of [312, 328]) line(s, x, 78, x, 222, { stroke: C.GRAU });
    kopf(s, 320, 42, 60, 26); kopf(s, 320, 134, 154, 26); kasten(s, 286, 354, 154, 158, TEIL);
    kopf(s, 320, 182, 194, 26);
    mittellinie(s, 320, 28, 320, 274);
    grund(s, 110, 530, 258);
  } else if (a === 'spann') {
    kasten(s, 296, 344, 60, 130, BLANK); kreis(s, 320, 44, 30, TEIL); kreis(s, 320, 44, 8, BLANK);
    const r = (w: number, f: string) => s.append(el('rect', { x: 320 - w, y: 210 - w, width: 2 * w, height: 2 * w, rx: 12, fill: f, stroke: C.INK, 'stroke-width': 1.5 }));
    r(94, B); r(82, '#fff');
    for (const i of [-1, 1]) for (const k of [-1, 1]) kreis(s, 320 + i * 56.5, 210 + k * 56.5, 25.5, G);
    for (const [w, f] of [[54, A], [42, '#fff']] as [number, string][]) s.append(el('rect', { x: 320 - w, y: 210 - w, width: 2 * w, height: 2 * w, rx: 6, fill: f, stroke: C.INK, 'stroke-width': 1.5, transform: 'rotate(45 320 210)' }));
    mittellinie(s, 320, 4, 320, 322); mittellinie(s, 212, 210, 428, 210);
    s.append(el('path', { d: 'M372,52 A166,166 0 0 1 448,104', fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }));
  } else {
    kasten(s, 150, 172, 20, 310, A);
    kasten(s, 268, 320, 60, 240, TEIL); pfad(s, 'M320,90 L400,90 Q450,92 450,150 Q450,208 400,210 L320,210z', BLANK);
    kasten(s, 450, 462, 136, 164, TEIL);
    for (const [y, q] of [[80, 1], [220, -1]]) {
      poly(s, [[172, y - 6], [226, y - 6], [226, y + 6], [172, y + 6]], TEIL);
      poly(s, [[230, y - 6], [290, y - 6], [290, y + 6], [230, y + 6]], TEIL);
      kreis(s, 226, y, 24, BLANK); kreis(s, 226, y, 19, G); kreis(s, 226, y, 8, TEIL); kreis(s, 226, y, 2, C.INK);
      mittellinie(s, 226, y, 226 + 154, y + q * 70);
    }
    mittellinie(s, 256, 150, 474, 150);
    kreis(s, 380, 150, 5, C.INK); t21(s, 394, 144, 'S');
  }
  return s;
}

// ---------- Kennlinien ----------
export type Kenn = 'ind' | 'pneu' | 'hyd';
const FORM: Record<Kenn, (x: number) => number> = {
  ind: (x) => (x < 0.08 ? x / 0.08 : x > 0.94 ? (1 - x) / 0.06 : 1),
  pneu: (x) => 0.25 * x + 0.75 * x ** 3.2,
  hyd: (x) => (x < 0.1 ? Math.sin((x / 0.1) * (Math.PI / 2)) : Math.exp(-(x - 0.1) * 3.1) - Math.exp(-2.79) * ((x - 0.1) / 0.9)),
};
/** Drei Kennlinien mit gleicher Fläche. folge[i] = Art der Kurve A, B, C. */
export function kennlinien(folge: Kenn[], namen = false): S {
  const s = bild('Bremskraft über dem Bremsweg', 370), x0 = 70, y0 = 315, w = 480;
  line(s, x0, y0, x0, 30, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') }); line(s, x0, y0, 600, y0, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  t21(s, 30, 48, 'F', { fill: C.F, 'font-weight': 600 }); t21(s, 584, 343, 's', { fill: C.L, 'font-weight': 600 });
  line(s, x0 + w, y0, x0 + w, y0 + 8); t21(s, x0 + w, y0 + 32, 'Hub', mitteT);
  const farbe = [C.L, C.F, C.M];
  folge.forEach((k, i) => {
    let fl = 0; const N = 240, p: string[] = [];
    for (let j = 0; j < N; j++) fl += FORM[k]((j + 0.5) / N) / N;
    for (let j = 0; j <= N; j++) p.push(`${(x0 + (w * j) / N).toFixed(1)},${(y0 - (FORM[k](j / N) * 80) / fl).toFixed(1)}`);
    s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: farbe[i], 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    const pos: Record<Kenn, [number, number]> = namen ? { ind: [265, 218], pneu: [364, 100], hyd: [142, 70] } : { ind: [330, 216], pneu: [494, 70], hyd: [142, 70] };
    const name = { ind: 'Industrie-Stossdämpfer', pneu: 'pneumatisch', hyd: 'hydraulischer Zylinder' }[k];
    if (namen && k === 'ind') { t21(s, 110, 250, 'Industrie-', { fill: farbe[i], 'font-weight': 700 }); t21(s, 110, 273, 'Stossdämpfer', { fill: farbe[i], 'font-weight': 700 }); return; }
    t21(s, pos[k][0], pos[k][1], namen ? name : 'ABC'[i], { fill: farbe[i], 'font-weight': 700, 'font-size': namen ? FS : 26 });
  });
  return s;
}

// ---------- Stossdämpfer ----------
/** Hydropneumatischer Stossdämpfer: 1 Kolbenstange, 2 Kolben mit Bohrungen, 3 Trennkolben, 4 Gasraum. */
export function hydropneu(): S {
  const s = bild('Stossdämpfer im Längsschnitt', 300), cy = 150, A = muster(s, 'A'), B = muster(s, 'B');
  kasten(s, 190, 430, cy - 52, cy + 52, OEL, { stroke: 'none' }); kasten(s, 452, 530, cy - 52, cy + 52, GAS, { stroke: 'none' });
  ringX(s, cy, 176, 544, 52, 64, A); ringX(s, cy, 176, 194, 12, 52, B); kasten(s, 530, 546, cy - 64, cy + 64, A);
  ringX(s, cy, 194, 202, 12, 22, DICHT);
  drehX(s, cy, [[290, 0], [316, 0], [316, 24], [290, 24]], muster(s, 'K')); ringX(s, cy, 290, 316, 34, 52, muster(s, 'K'));
  kasten(s, 80, 292, cy - 12, cy + 12, BLANK);
  kasten(s, 430, 452, cy - 51, cy + 51, B); for (const q of [-1, 1]) kasten(s, 437, 445, cy + q * 42, cy + q * 52, DICHT);
  for (const x of [58, 572]) { kreis(s, x, cy, 26, TEIL); kreis(s, x, cy, 13, '#fff'); }
  mittellinie(s, 20, cy, 612, cy);
  for (const q of [-1, 1]) weg(s, [[330, cy + q * 29], [262, cy + q * 29]]);
  weg(s, [[100, cy + 40], [156, cy + 40]]);
  nr(s, 1, 120, 40, 150, cy - 6); nr(s, 2, 303, 30, 303, cy - 44); nr(s, 3, 441, 30, 441, cy - 26); nr(s, 4, 560, 40, 498, cy - 24);
  return s;
}

export const IND_TEILE = ['Rückstellfeder', 'Kolbenstange', 'Einstellschraube', 'Rückschlagventil', 'Kolben', 'Drosselbohrungen', 'Dämpfungsrohr', 'Gasspeicher', 'Anschlagkappe'];
/** Industrie-Stossdämpfer. modus: Nummern 1–9, Buchstaben für Räume oder Ölfluss beim Einfahren. */
export function industrie(modus: 'nummern' | 'raeume' | 'fluss'): S {
  const s = bild('Einstellbarer Stossdämpfer im Längsschnitt', 420), cy = 215, A = muster(s, 'A'), B = muster(s, 'B'), K = muster(s, 'K');
  const D = modus === 'fluss' ? 70 : 0; // Hub
  const R = (x1: number, x2: number, r1: number, r2: number, f: string) => ringX(s, cy, x1, x2, r1, r2, f);
  const oel = modus === 'raeume' ? '#fff' : OEL;
  // Räume im Gehäuse
  kasten(s, 250, 556, cy - 92, cy + 92, oel, { stroke: 'none' });
  R(350, 548, 80, 92, modus === 'raeume' ? '#fff' : muster(s, 'Z'));
  // Gehäuse, Führung, Deckel
  drehX(s, cy, [[196, 92], [570, 92], [570, 102], [556, 102], [556, 116], [262, 116], [262, 102], [196, 102]], A);
  drehX(s, cy, [[204, 21], [258, 21], [258, 46], [252, 46], [252, 92], [204, 92]], B);
  drehX(s, cy, [[556, 0], [588, 0], [588, 92], [548, 92], [548, 58], [556, 58]], B);
  R(212, 226, 21, 33, DICHT);
  // Rohr (gebohrt unten), Regelhülse
  R(252, 556, 46, 58, A);
  R(300, 548, 58, 68, K);
  s.append(el('rect', { x: 262, y: cy + 45, width: 14, height: 14, fill: oel }));
  for (const x of [262, 276]) line(s, x, cy + 46, x, cy + 58, { 'stroke-width': 1.5 });
  for (const x of BOHR) { s.append(el('rect', { x: x - 3.5, y: cy + 45, width: 7, height: 24, fill: oel })); for (const q of [-3.5, 3.5]) line(s, x + q, cy + 46, x + q, cy + 68); }
  // Einstellschraube
  poly(s, [[304, cy - 126], [314, cy - 126], [314, cy - 92], [319, cy - 92], [319, cy - 60], [329, cy - 60], [329, cy - 92], [334, cy - 92], [334, cy - 126], [344, cy - 126], [344, cy - 146], [327, cy - 146], [327, cy - 138], [321, cy - 138], [321, cy - 146], [304, cy - 146]], K);
  // Kolben mit Kugel (Rückschlagventil)
  const xk = 290 + D;
  const kolb: P[] = [[xk, 0], [xk, 34], [xk + 18, 34], [xk + 18, 46], [xk + 42, 46], [xk + 42, 15], [xk + 30, 15], [xk + 22, 6], [xk + 22, 0]];
  drehX(s, cy, kolb, K);
  for (const q of [-1, 1]) s.append(el('rect', { x: xk + 8, y: Math.min(cy, cy + q * 35), width: 7, height: 35, fill: oel }));
  s.append(el('rect', { x: xk + 8, y: cy - 6, width: 15, height: 12, fill: oel }));
  for (const q of [-1, 1]) { line(s, xk + 8, cy + q * 34, xk + 8, cy); line(s, xk + 15, cy + q * 34, xk + 15, cy + q * 6); line(s, xk + 15, cy + q * 6, xk + 22, cy + q * 6); kasten(s, xk + 25, xk + 33, cy + q * 39, cy + q * 46, DICHT); }
  kreis(s, xk + 27, cy, 8.5, BLANK);
  // Kolbenstange, Kappe, Feder
  kasten(s, 52 + D, xk, cy - 20, cy + 20, BLANK);
  const xa = 66 + D, n = 5, st = (196 - xa) / n;
  for (let i = 0; i < n; i++) {
    const x1 = xa + st * (i + 0.5) - st / 4, x2 = x1 + st / 2;
    poly(s, [[x1 - 5, cy - 66], [x1 + 5, cy - 66], [x1 + 5 + (st / 2) * 0.35, cy - 20], [x1 - 5 + (st / 2) * 0.35, cy - 20]], BLANK);
    poly(s, [[x2 - 5, cy + 66], [x2 + 5, cy + 66], [x2 + 5 - (st / 2) * 0.35, cy + 20], [x2 - 5 - (st / 2) * 0.35, cy + 20]], BLANK);
    kreis(s, x1, cy - 66, 7, A); kreis(s, x2, cy + 66, 7, A);
  }
  drehX(s, cy, [[34 + D, 0], [52 + D, 0], [52 + D, 20], [72 + D, 20], [72 + D, 52], [xa, 52], [xa, 76], [42 + D, 76], [34 + D, 50]], A);
  mittellinie(s, 16, cy, 608, cy);
  if (modus === 'nummern') {
    nr(s, 9, 40, 70, 50, cy - 62); nr(s, 1, 105, 70, 118, cy - 66); nr(s, 2, 170, 70, 180, cy - 8);
    nr(s, 4, 232, 46, xk + 27, cy - 3); nr(s, 3, 380, 30, 336, cy - 130); nr(s, 5, 250, 392, xk + 35, cy + 30);
    nr(s, 6, 430, 392, BOHR[2], cy + 62); nr(s, 7, 470, 46, 440, cy - 52); nr(s, 8, 560, 46, 520, cy - 86);
  } else if (modus === 'raeume') {
    const g = (b: string, x: number, y: number, tx: number, ty: number) => nr(s, b, x, y, tx, ty);
    g('A', 450, 210, 450, 210); g('B', 470, 46, 440, cy - 74); g('C', 170, 60, 165, cy - 6); g('D', 121, 380, 121, cy + 40); g('E', 250, 392, 284, cy + 40);
  } else {
    weg(s, [[40, 60], [100, 60]]);
    for (const x of BOHR.filter((b) => b > xk + 42)) line(s, x, cy + 28, x, cy + 71, { stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') });
    weg(s, [[540, cy + 75], [269, cy + 75], [269, cy + 40]]);
  }
  return s;
}
const BOHR = [350, 400, 444, 482, 513, 536];

export const ZWEI_TEILE = ['Gummilager', 'Kolbenstange', 'Schutzrohr', 'Stangendichtung', 'Arbeitsraum', 'inneres Rohr', 'äusseres Rohr', 'Ausgleichsraum', 'Kolben mit Ventilen', 'Bodenventil'];
/** Zweirohr-Dämpfer. fluss: Ölweg beim Einfedern oder Ausfedern. */
export function zweirohr(fluss?: 'ein' | 'aus', nummern = true): S {
  const s = bild('Schwingungsdämpfer im Längsschnitt', 600), c = 320, A = muster(s, 'A'), B = muster(s, 'B'), K = muster(s, 'K'), G = muster(s, 'G');
  const auge = (y: number) => {
    kasten(s, c - 42, c + 42, y, y + 8, A); kasten(s, c - 42, c + 42, y + 50, y + 58, A);
    kasten(s, c - 42, c + 42, y + 8, y + 18, G); kasten(s, c - 42, c + 42, y + 40, y + 50, G);
    kasten(s, c - 48, c + 48, y + 18, y + 40, BLANK); mittellinie(s, c - 62, y + 29, c + 62, y + 29);
  };
  // Öl und Luft
  kasten(s, c - 76, c + 76, 160, 250, GAS, { stroke: 'none' }); kasten(s, c - 76, c + 76, 250, 516, OEL, { stroke: 'none' });
  kasten(s, c - 40, c + 40, 160, 480, OEL, { stroke: 'none' });
  for (const q of [-1, 1]) line(s, c + q * 48, 250, c + q * 76, 250, { stroke: C.L, 'stroke-width': 2 });
  // Schutzrohr
  drehY(s, c, [[0, 78], [100, 78], [100, 330], [92, 330], [92, 88], [0, 88]], A);
  // äusseres Rohr mit Boden und Deckel
  drehY(s, c, [[12, 136], [84, 136], [84, 526], [0, 526], [0, 516], [76, 516], [76, 146], [12, 146]], B);
  // Führung mit Dichtung, inneres Rohr
  ringY(s, c, 12, 76, 146, 164, A); ringY(s, c, 11, 22, 148, 162, DICHT);
  ringY(s, c, 40, 48, 164, 482, A);
  // Bodenventil und Kolben
  const ventil = (y1: number, y2: number, f: string) => {
    kasten(s, c - 39.5, c + 39.5, y1, y2, f);
    for (const q of [-1, 1]) {
      s.append(el('rect', { x: c + q * 25 - 3.5, y: y1 - 1, width: 7, height: y2 - y1 + 2, fill: OEL }));
      for (const k of [-3.5, 3.5]) line(s, c + q * 25 + k, y1, c + q * 25 + k, y2);
      // Plattenventil: links oben, rechts unten
      const y = q < 0 ? y1 - 3 : y2 + 3;
      line(s, c + q * 25 - 10, y, c + q * 25 + 10, y, { 'stroke-width': 3.5 });
    }
  };
  ventil(464, 482, B);
  ventil(330, 354, K);
  kasten(s, c - 11, c + 11, 88, 332, BLANK);
  auge(20); auge(526);
  mittellinie(s, c, 8, c, 594);
  if (fluss) {
    const ein = fluss === 'ein', x = ein ? c - 25 : c + 25;
    weg(s, ein ? [[x, 388], [x, 300]] : [[x, 296], [x, 388]]);
    const xb = ein ? c + 25 : c - 25, xr = ein ? c + 62 : c - 62;
    weg(s, ein ? [[xb, 436], [xb, 501], [xr, 501], [xr, 420]] : [[xr, 420], [xr, 501], [xb, 501], [xb, 430]]);
    weg(s, ein ? [[462, 90], [462, 170]] : [[462, 170], [462, 90]]);
    t21(s, 480, 138, ein ? 'einfedern' : 'ausfedern', { fill: C.V, 'font-weight': 600 });
  }
  if (nummern) {
    const l = 120, r = 520;
    nr(s, 1, l, 40, c - 30, 33); nr(s, 2, r, 60, c + 5, 110); nr(s, 3, l, 120, c - 96, 150); nr(s, 4, r, 125, c + 17, 155);
    nr(s, 5, r, 250, c + 24, 270); nr(s, 6, l, 290, c - 44, 300); nr(s, 7, r, 400, c + 80, 410); nr(s, 8, l, 390, c - 62, 420);
    nr(s, 9, l, 470, c - 12, 346); nr(s, 10, r, 500, c + 8, 474);
  }
  return s;
}
/** Luftfederbein: 1 Öl, 2 Gas unter dem Trennkolben, 3 Gummilager. */
export function federbein(): S {
  const s = bild('Federbein im Längsschnitt', 590), c = 300, A = muster(s, 'A'), B = muster(s, 'B'), K = muster(s, 'K'), G = muster(s, 'G');
  // Luft im Balg
  kasten(s, c - 56, c + 56, 104, 372, GAS, { stroke: 'none' });
  for (const q of [-1, 1]) s.append(el('path', { d: `M${c + q * 61},220 L${c + q * 61},368 Q${c + q * 61},384 ${c + q * 53},384 Q${c + q * 46},384 ${c + q * 46},368 L${c + q * 46},272`, fill: GAS, stroke: '#3d4248', 'stroke-width': 8, 'stroke-linejoin': 'round' }));
  // Topf oben
  drehY(s, c, [[0, 92], [70, 92], [70, 226], [65, 226], [57, 226], [57, 106], [0, 106]], A);
  ringY(s, c, 65, 76, 206, 236, TEIL);
  // Leitung
  kasten(s, c + 56, c + 150, 136, 146, GAS); kasten(s, c + 70, c + 84, 130, 152, TEIL);
  t21(s, c + 158, 148, 'Druckluft');
  // Dämpferrohr
  kasten(s, c - 34, c + 34, 282, 426, OEL, { stroke: 'none' }); kasten(s, c - 34, c + 34, 444, 490, GAS, { stroke: 'none' });
  drehY(s, c, [[34, 276], [42, 276], [42, 502], [0, 502], [0, 490], [34, 490]], B);
  ringY(s, c, 9, 50, 258, 276, A); ringY(s, c, 9, 34, 276, 284, DICHT);
  kasten(s, c - 33.5, c + 33.5, 426, 444, A); for (const q of [-1, 1]) kasten(s, Math.min(c + q * 27, c + q * 33.5), Math.max(c + q * 27, c + q * 33.5), 431, 439, DICHT);
  ringY(s, c, 9, 16, 360, 378, K); ringY(s, c, 23, 33.5, 360, 378, K);
  kasten(s, c - 8, c + 8, 106, 382, BLANK);
  // Lager oben
  kasten(s, c - 10, c + 10, 22, 92, BLANK); ringY(s, c, 10, 40, 42, 62, G); ringY(s, c, 10, 40, 70, 90, G); ringY(s, c, 18, 110, 62, 70, B); ringY(s, c, 10, 46, 36, 42, TEIL); kopf(s, c, 18, 36, 20);
  // Auge unten
  kasten(s, c - 42, c + 42, 502, 510, A); kasten(s, c - 42, c + 42, 552, 560, A); kasten(s, c - 42, c + 42, 510, 520, G); kasten(s, c - 42, c + 42, 542, 552, G);
  kasten(s, c - 48, c + 48, 520, 542, BLANK); mittellinie(s, c - 62, 531, c + 62, 531); mittellinie(s, c, 6, c, 580);
  nr(s, 1, 470, 350, c + 24, 400); nr(s, 2, 470, 430, c + 18, 468); nr(s, 3, 470, 510, c + 30, 515);
  return s;
}

// ---------- Geschwindigkeit über dem Weg ----------
/** Kolben, der Bohrungen überfährt (Schnitt). */
export function bohrungszylinder(): S {
  const s = bild('Kolben im Zylinder mit Bohrungen', 290), cy = 170, A = muster(s, 'A');
  kasten(s, 150, 500, cy - 50, cy + 50, OEL, { stroke: 'none' });
  poly(s, [[150, cy + 50], [500, cy + 50], [500, cy - 50], [560, cy - 50], [560, cy + 84], [150, cy + 84]], A);
  let x = 150;
  for (const b of [235, 345, 410, 455]) { kasten(s, x, b - 6, cy - 84, cy - 50, A); s.append(el('rect', { x: b - 6, y: cy - 84, width: 12, height: 34, fill: OEL })); x = b + 6; }
  poly(s, [[x, cy - 84], [560, cy - 84], [560, cy - 50], [x, cy - 50]], A);
  ringX(s, cy, 134, 150, 25, 84, muster(s, 'B'));
  kasten(s, 30, 262, cy - 24, cy + 24, BLANK);
  kasten(s, 262, 306, cy - 49, cy + 49, muster(s, 'K')); for (const q of [-1, 1]) kasten(s, 278, 290, cy + q * 40, cy + q * 49, DICHT);
  mittellinie(s, 14, cy, 580, cy);
  for (const b of [345, 410, 455]) weg(s, [[b, cy - 38], [b, cy - 104]]);
  geschw(s, 40, cy - 46, 110, cy - 46, 'v', 68, cy - 56, { 'font-size': FS });
  return s;
}
export type VArt = 'wurzel' | 'konst' | 'steigt' | 'kriecht';
const VF: Record<VArt, (x: number) => number> = {
  wurzel: (x) => Math.sqrt(1 - x),
  konst: (x) => (x < 0.94 ? 1 : 1 - (x - 0.94) / 0.06),
  steigt: (x) => Math.sqrt(x),
  kriecht: (x) => Math.exp(-5 * x) * (1 - x ** 8),
};
function vdiag(s: S, k: VArt, x0: number, y0: number, w: number, h: number) {
  for (let i = 1; i <= 5; i++) { line(s, x0 + (w * i) / 5, y0, x0 + (w * i) / 5, y0 - h, { stroke: '#d5dae1' }); line(s, x0, y0 - (h * i) / 5, x0 + w, y0 - (h * i) / 5, { stroke: '#d5dae1' }); }
  line(s, x0, y0, x0, y0 - h - 22, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0 + w + 24, y0, { 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  const p: string[] = []; for (let j = 0; j <= 100; j++) p.push(`${(x0 + (w * j) / 100).toFixed(1)},${(y0 - h * VF[k](j / 100)).toFixed(1)}`);
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.V, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
}
/** Vier kleine Diagramme A bis D. */
export function vWahl(folge: VArt[]): S {
  const s = bild('Vier Diagramme: Geschwindigkeit über dem Weg', 430);
  folge.forEach((k, i) => {
    const x0 = 74 + (i % 2) * 310, y0 = 178 + Math.floor(i / 2) * 210;
    vdiag(s, k, x0, y0, 200, 118);
    t21(s, x0 - 26, y0 - 124, 'v', { fill: C.V, 'font-weight': 600 }); t21(s, x0 + 212, y0 + 28, 's', { fill: C.L, 'font-weight': 600 });
    t21(s, x0 - 50, y0 - 50, 'ABCD'[i], { 'font-weight': 700, 'font-size': 26 });
  });
  return s;
}
/** Verlauf bei gleichbleibender Bremskraft mit einem Punkt bei x = s : s_H. */
export function vVerlauf(x?: number): S {
  const s = bild('Geschwindigkeit über dem Hub', 340), x0 = 90, y0 = 275, w = 440, h = 200;
  vdiag(s, 'wurzel', x0, y0, w, h);
  t21(s, 36, y0 - h + 8, 'v_0', { fill: C.V, 'font-weight': 600 }); t21(s, x0 + w, y0 + 32, 's_H', { ...mitteT, fill: C.L, 'font-weight': 600 });
  t21(s, 100, 46, 'v'); t21(s, 566, y0 + 28, 's');
  if (x !== undefined) {
    const px = x0 + w * x, py = y0 - h * Math.sqrt(1 - x);
    line(s, px, y0, px, py, { stroke: C.L, 'stroke-dasharray': '6 4', 'stroke-width': 2 }); line(s, x0, py, px, py, { stroke: C.V, 'stroke-dasharray': '6 4', 'stroke-width': 2 });
    kreis(s, px, py, 6, C.V);
    t21(s, px, y0 + 32, 's_1', { ...mitteT, fill: C.L, 'font-weight': 600 }); t21(s, 36, py + 8, 'v_1', { fill: C.V, 'font-weight': 600 });
  }
  return s;
}

// ---------- Rechnen ----------
/** Schlitten fährt gegen einen Stossdämpfer oder einen festen Anschlag. */
export function schlitten(o: { starr?: boolean } = {}): S {
  const s = bild('Schlitten vor dem Anschlag', 300), A = muster(s, 'A');
  grund(s, 30, 610, 230);
  kasten(s, 90, 260, 130, 206, '#bcd7f2'); t21(s, 175, 176, 'm', { ...mitteT, 'font-weight': 600 });
  for (const x of [125, 225]) { kreis(s, x, 216, 14, TEIL); kreis(s, x, 216, 3, C.INK); }
  geschw(s, 110, 102, 210, 102, 'v', 152, 88, { 'font-size': FS });
  poly(s, [[540, 100], [570, 100], [570, 230], [516, 230], [516, 212], [540, 200]], A);
  if (o.starr) { kasten(s, 480, 540, 146, 190, TEIL); t21(s, 352, 130, 'fester Anschlag'); return s; }
  kasten(s, 424, 540, 144, 192, BLANK); kasten(s, 344, 424, 159, 177, TEIL); kasten(s, 330, 344, 146, 190, TEIL);
  mittellinie(s, 316, 168, 582, 168);
  line(s, 330, 144, 330, 108); line(s, 410, 156, 410, 108);
  line(s, 330, 114, 410, 114, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); t21(s, 370, 104, 's', { ...mitteT, fill: C.L, 'font-weight': 600 });
  return s;
}
/** Luftfeder mit Last F, Druck p und wirksamem Durchmesser d. */
export function luftfeder(): S {
  const s = bild('Luftfeder im Schnitt', 350);
  balg(s, 300, 120, 250, 88); grund(s, 130, 470, 270);
  mittellinie(s, 300, 84, 300, 300);
  kraft(s, 300, 30, 300, 96, 'F', 316, 56, { 'font-size': FS });
  for (const x of [250, 350]) line(s, x, 190, x, 128, { stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') });
  t21(s, 312, 180, 'p', { fill: C.V, 'font-weight': 700 });
  const o = { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  for (const q of [-1, 1]) line(s, 300 + q * 88, 190, 300 + q * 88, 322);
  line(s, 212, 316, 388, 316, o); t21(s, 300, 342, 'd', { ...mitteT, fill: C.L, 'font-weight': 600 });
  kasten(s, 388, 500, 106, 114, GAS); t21(s, 508, 118, 'Ventil');
  return s;
}
