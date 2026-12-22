// Bilder für «Fehler antippen: Bemassung» (bf1–bf8). Jede Funktion zeichnet richtig und, je nach Schalter in f, falsch.
// Darstellung nach NA S. 57–68 und 82–84, TB S. 77–81. Eigene Motive.
// Referenz Bildkatalog: K0218, K0060 (Wellen), K0823 (Buchse im Schnitt), K0794 (Flansch mit Lochkreis).
import { C, LB, MASS, blatt, el, line, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { schraffurMuster } from '../ansichten/koerper';

export type S = SVGSVGElement;
/** Masszahl: Text oder Nennmass mit zwei Abmassen (oberes, unteres) */
export type Zahl = string | { n: string; o: string; u: string };
/** Weiterer Ort für dieselbe Stelle: Punkt oder Strecke */
type Strecke = [number, number] | [number, number, number, number];
/** Antippbare Stelle ohne Fehlerangabe. ok = Rückmeldung, wenn die Stelle richtig ist. */
export interface Ort { id: string; name: string; x: number; y: number; x2?: number; y2?: number; auch?: Strecke[]; ok: string }
export interface Bild { s: S; orte: Ort[] }
export type F = ReadonlySet<string>;

const FS = 20, FT = 18, KANTE = LB.breit + 0.4, FUELL = '#eef2f7';
const breite = (t: string, fs = FS) => t.length * fs * 0.56;

// ---------- Bausteine ----------
const kante = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': KANTE, 'stroke-linecap': 'round' });
const flaeche = (s: S, p: number[][], fill = FUELL) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
const kreis = (s: S, x: number, y: number, r: number, fill = '#fff') => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': KANTE }));
const pfeile = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

/** Masszahl mit Mitte x und Fusslinie y, gedreht um w Grad. Zwei Abmasse: oberes oben, unteres auf der Fusslinie (NA Fig. 68/3). */
function zahl(s: S, x: number, y: number, t: Zahl, w = 0) {
  const g = el('g', w ? { transform: `rotate(${w} ${x} ${y})` } : {});
  s.append(g);
  const z = (zx: number, zy: number, tx: string, anker: string, fs: number) => txt(g as unknown as S, zx, zy, tx, { 'text-anchor': anker, 'font-size': fs, fill: C.L });
  if (typeof t === 'string') { z(x, y, t, 'middle', FS); return; }
  const b1 = breite(t.n), b2 = Math.max(breite(t.o, FT), breite(t.u, FT)), l = x - (b1 + b2 + 6) / 2;
  z(l, y, t.n, 'start', FS);
  // 0 ohne Vorzeichen steht unter der Ziffer, nicht unter dem Vorzeichen (NA Fig. 68/4 und 68/5)
  const ein = (u: string) => l + b1 + 6 + (u === '0' ? 11 : 0);
  z(ein(t.o), y - 17, t.o, 'start', FT);
  z(ein(t.u), y, t.u, 'start', FT);
}

interface MassOpt { hilfe?: boolean; unten?: boolean; verkehrt?: boolean }
/** Waagrechtes Mass. hilfe: false = ohne Masshilfslinien, unten = Zahl unter der Linie (falsch). */
function mH(s: S, x1: number, x2: number, y: number, t: Zahl, ya: number, yb = ya, o: MassOpt = {}) {
  const e = (q: number) => y + (y < q ? -1 : 1) * MASS.ueberstand;
  if (o.hilfe !== false) { line(s, x1, ya, x1, e(ya)); line(s, x2, yb, x2, e(yb)); }
  line(s, x1, y, x2, y, pfeile(s));
  zahl(s, (x1 + x2) / 2, o.unten ? y + 20 : y - 6, t);
}
/** Senkrechtes Mass, Zahl links, von rechts lesbar. verkehrt = von links lesbar (falsch). */
function mV(s: S, y1: number, y2: number, x: number, t: Zahl, xa: number, xb = xa, o: MassOpt = {}) {
  const e = (q: number) => x + (x < q ? -1 : 1) * MASS.ueberstand;
  if (o.hilfe !== false) { line(s, xa, y1, e(xa), y1); line(s, xb, y2, e(xb), y2); }
  line(s, x, y1, x, y2, pfeile(s));
  const m = (y1 + y2) / 2;
  if (o.verkehrt) zahl(s, x - 20, m, t, 90); else zahl(s, x - 6, m, t, -90);
}
/** Hinweislinie von (px, py) zum Knick (kx, ky), dann waagrechte Bezugslinie mit Text. nach: 1 = rechts, −1 = links. */
function hinweis(s: S, px: number, py: number, kx: number, ky: number, t: string, nach: 1 | -1 = 1, punkt = false) {
  const b = breite(t) + 6;
  line(s, kx, ky, px, py, punkt ? {} : { 'marker-end': ref(s, 'D') });
  if (punkt) s.append(el('circle', { cx: px, cy: py, r: 3, fill: C.INK }));
  line(s, kx, ky, kx + nach * b, ky);
  zahl(s, kx + (nach * b) / 2, ky - 6, t);
}
/** Hinweislinie auf einen Kreis: Pfeil am Umfang, Richtung Mittelpunkt. */
function hinweisKreis(s: S, cx: number, cy: number, r: number, kx: number, ky: number, t: string, nach: 1 | -1 = 1) {
  const l = Math.hypot(kx - cx, ky - cy);
  hinweis(s, cx + ((kx - cx) * r) / l, cy + ((ky - cy) * r) / l, kx, ky, t, nach);
}
const nenn = (t: Zahl) => (typeof t === 'string' ? t : t.n);
/** Rand eines Lochs: vier Punkte, damit auch der Rand antippbar ist */
const rand = (x: number, y: number, r: number): Strecke[] => [[x, y - r], [x, y + r], [x - r, y], [x + r, y]];
const oH = (id: string, x1: number, x2: number, y: number, t: Zahl, ok: string): Ort => {
  const m = (x1 + x2) / 2, d = Math.max(0, (x2 - x1) / 2 - 20);
  return { id, name: `Mass ${nenn(t)}`, x: m - d, y: y - 4, x2: m + d, y2: y - 4, ok };
};
const oV = (id: string, y1: number, y2: number, x: number, t: Zahl, ok: string): Ort => {
  const m = (y1 + y2) / 2, d = Math.max(0, (y2 - y1) / 2 - 20);
  return { id, name: `Mass ${nenn(t)}`, x: x - 4, y: m - d, x2: x - 4, y2: m + d, ok };
};

// ---------- bf1 Welle ----------
export interface Welle { a: number; b: number; c: number; d1: number; D: number; d2: number }
export function welle(p: Welle, f: F): Bild {
  const s = blatt(330, 'Welle mit Bund, bemasst'), k = 4, x0 = 200, ax = 170;
  const xa = x0 + p.a * k, xb = xa + p.b * k, xe = xb + p.c * k, r1 = p.d1 * k / 2, R = p.D * k / 2, r2 = p.d2 * k / 2;
  flaeche(s, [[x0, ax - r1], [xa, ax - r1], [xa, ax - R], [xb, ax - R], [xb, ax - r2], [xe, ax - r2], [xe, ax + r2], [xb, ax + r2], [xb, ax + R], [xa, ax + R], [xa, ax + r1], [x0, ax + r1]]);
  kante(s, xa, ax - R, xa, ax + R); kante(s, xb, ax - R, xb, ax + R);
  mittellinie(s, x0 - 14, ax, xe + 14, ax);
  const L = String(p.a + p.b + p.c), yL = f.has('nahe') ? ax - R - 10 : ax - R - 42, yu = ax + R + 44;
  const tA = f.has('mm') ? `${p.a} mm` : f.has('zuviel') ? `⌀${p.a}` : String(p.a), tD = f.has('ohne') ? String(p.D) : `⌀${p.D}`;
  mH(s, x0, xe, yL, L, ax - r1, ax - r2);
  mH(s, x0, xa, yu, tA, ax + r1, ax + R);
  mH(s, xb, xe, yu, String(p.c), ax + R, ax + r2, { unten: f.has('unten') });
  mV(s, ax - r1, ax + r1, x0 - 40, `⌀${p.d1}`, x0);
  mV(s, ax - R, ax + R, x0 - 84, tD, xa);
  mV(s, ax - r2, ax + r2, xe + 44, `⌀${p.d2}`, xe, xe, { hilfe: !f.has('hilfe') });
  return { s, orte: [
    oH('L', x0, xe, yL, L, 'Die Gesamtlänge ist richtig bemasst.'),
    oH('a', x0, xa, yu, tA, 'Die Länge des linken Zapfens ist richtig bemasst.'),
    oH('c', xb, xe, yu, String(p.c), 'Die Länge des rechten Zapfens ist richtig bemasst.'),
    oV('d1', ax - r1, ax + r1, x0 - 40, `⌀${p.d1}`, 'Der Durchmesser des linken Zapfens ist richtig bemasst.'),
    oV('D', ax - R, ax + R, x0 - 84, tD, 'Der Durchmesser des Bunds ist richtig bemasst.'),
    oV('d2', ax - r2, ax + r2, xe + 44, `⌀${p.d2}`, 'Der Durchmesser des rechten Zapfens ist richtig bemasst.'),
    { id: 'k1', name: 'Kante links am Bund', x: xa, y: ax - R + 12, x2: xa, y2: ax - 20, ok: 'Absatzkante: breite Volllinie über den ganzen grossen ⌀. Richtig.' },
    { id: 'k2', name: 'Kante rechts am Bund', x: xb, y: ax + 20, x2: xb, y2: ax + R - 12, ok: 'Absatzkante: breite Volllinie über den ganzen grossen ⌀. Richtig.' },
    { id: 'm', name: 'Mittellinie', x: xb + 40, y: ax, x2: xe - 30, y2: ax, ok: 'Schmale Strichpunktlinie, ragt etwas über das Teil hinaus. Richtig.' },
  ] };
}

// ---------- bf2 Lochplatte ----------
export interface Lochplatte { L: number; H: number; x1: number; x2: number; y: number; d1: number; d2: number; t: number }
export function lochplatte(p: Lochplatte, f: F): Bild {
  const s = blatt(380, 'Platte mit zwei Bohrungen, bemasst'), k = 4, x0 = 190, y0 = 60, xe = x0 + p.L * k, yb = y0 + p.H * k;
  const a = x0 + p.x1 * k, b = x0 + p.x2 * k, cy = yb - p.y * k, r1 = p.d1 * k / 2, r2 = p.d2 * k / 2;
  flaeche(s, [[x0, y0], [xe, y0], [xe, yb], [x0, yb]]);
  kreis(s, a, cy, r1); kreis(s, b, cy, r2);
  mittellinie(s, a - r1 - 10, cy, b + r2 + 10, cy);
  mittellinie(s, a, cy - r1 - 10, a, cy + r1 + 10); mittellinie(s, b, cy - r2 - 10, b, cy + r2 + 10);
  const y1 = yb + 40, y2 = yb + 78, y3 = yb + 116;
  const tL = f.has('zuviel') ? `⌀${p.L}` : String(p.L), t1 = f.has('radius') ? `R${p.d1 / 2}` : `⌀${p.d1}`;
  mH(s, x0, a, y1, String(p.x1), yb, cy + r1 + 10);
  let o2: Ort;
  if (f.has('mitte')) {
    // Mittellinie als Masslinie missbraucht: nur Pfeile und Zahl auf der Strichpunktlinie
    line(s, a, cy, a + 12, cy, { 'marker-start': ref(s, 'D') }); line(s, b - 12, cy, b, cy, { 'marker-end': ref(s, 'D') });
    zahl(s, (a + r1 + b - r2) / 2, cy - 7, String(p.x2 - p.x1));
    const m = (a + r1 + b - r2) / 2;
    o2 = { id: 'x2', name: `Mass ${p.x2 - p.x1}`, x: m - 8, y: cy - 8, x2: m + 8, y2: cy - 8, auch: [[a + 10, cy, f.has('fehlt') ? b - r2 : b - 10, cy]], ok: '' };
  } else {
    const kn = f.has('kante'), xx = kn ? b - r2 : b, w = kn ? p.x2 - p.d2 / 2 : p.x2;
    mH(s, x0, xx, y2, String(w), yb, kn ? cy : cy + r2 + 10);
    o2 = oH('x2', x0, xx, y2, String(w), 'Abstand von der Kante zur Lochmitte: richtig.');
  }
  mH(s, x0, xe, y3, tL, yb);
  mV(s, cy, yb, x0 - 40, String(p.y), a - r1 - 10, x0);
  mV(s, y0, yb, x0 - 82, String(p.H), x0, x0, { verkehrt: f.has('lesbar') });
  hinweisKreis(s, a, cy, r1, a + 26, y0 - 18, t1);
  if (!f.has('fehlt')) hinweisKreis(s, b, cy, r2, b + 40, y0 - 18, `⌀${p.d2}`);
  hinweis(s, a + 62, y0 + 46, a + 76, y0 + 32, `t=${p.t}`, 1, true);
  const orte: Ort[] = [
    oH('x1', x0, a, y1, String(p.x1), 'Abstand von der Kante zur Lochmitte: richtig.'), o2,
    oH('L', x0, xe, y3, tL, 'Die Gesamtlänge liegt als grösstes Mass aussen. Richtig.'),
    oV('y', cy, yb, x0 - 40, String(p.y), 'Die Höhe der Lochmitten ist richtig bemasst.'),
    oV('H', y0, yb, x0 - 82, String(p.H), 'Die Höhe der Platte ist richtig bemasst.'),
    { id: 'd1', name: `Angabe ${t1}`, x: a + 45, y: y0 - 24, auch: [[a + 24, y0 - 10, a + 16, y0 + 24]], ok: 'Der Durchmesser der linken Bohrung ist richtig bemasst.' },
    { id: 't', name: `Angabe t=${p.t}`, x: a + 94, y: y0 + 28, ok: 'Dicke der Platte mit t und Punkt in der Fläche: richtig.' },
    { id: 'b1', name: 'Bohrung links', x: a, y: f.has('mitte') ? cy - r1 : cy, auch: rand(a, cy, r1).slice(0, 2), ok: 'Diese Bohrung ist richtig gezeichnet, mit Mittellinien.' },
    { id: 'b2', name: 'Bohrung rechts', x: b, y: f.has('mitte') && !f.has('fehlt') ? cy - r2 + 4 : cy, auch: f.has('mitte') ? rand(b, cy, r2).slice(0, 2) : rand(b, cy, r2), ok: 'Diese Bohrung ist richtig gezeichnet, mit Mittellinien.' },
  ];
  if (!f.has('fehlt')) orte.push({ id: 'd2', name: `Angabe ⌀${p.d2}`, x: b + 60, y: y0 - 24, auch: [[b + 38, y0 - 10, b + 28, y0 + 14]], ok: 'Der Durchmesser der rechten Bohrung ist richtig bemasst.' });
  return { s, orte };
}

// ---------- bf3 Buchse im Vollschnitt ----------
export interface Buchse { D: number; da: number; di: number; L: number; b: number }
export function buchse(p: Buchse, f: F): Bild {
  const s = blatt(420, 'Buchse mit Bund im Vollschnitt, bemasst'), k = 4, x0 = 170, ax = 190, xb = x0 + p.b * k, xe = x0 + p.L * k;
  const R = p.D * k / 2, ra = p.da * k / 2, ri = p.di * k / 2, c = 8, hat = schraffurMuster(s, 'b', { abstand: 9 });
  for (const v of [-1, 1]) flaeche(s, [[x0, ax + v * R], [xb, ax + v * R], [xb, ax + v * ra], [xe - c, ax + v * ra], [xe, ax + v * (ra - c)], [xe, ax + v * ri], [x0, ax + v * ri]], hat);
  // Kanten hinter dem Schnitt: Stirnseiten laufen über die offene Bohrung (TB S. 74)
  kante(s, x0, ax - ri, x0, ax + ri); kante(s, xe, ax - ri, xe, ax + ri);
  mittellinie(s, f.has('kreuz') ? x0 - 84 : x0 - 14, ax, xe + 14, ax);
  const y1 = ax + R + 42, y2 = ax + R + 82, tB = f.has('ohne') ? String(p.di) : `⌀${p.di}`;
  const bohr: Zahl = f.has('abmass') ? { n: tB, o: '0', u: '+0,021' } : { n: tB, o: '+0,021', u: '0' };
  const rest = p.L - p.b, tR = f.has('hilfsmass') ? `(${rest} ±0,1)` : `(${rest})`, xi = xe + 92, xo = xe + 134;
  mH(s, x0, xb, y1, String(p.b), ax + R);
  mH(s, xb, xe, y1, tR, ax + R, ax + ra - c);
  mH(s, x0, xe, y2, String(p.L), ax + R, ax + ra - c);
  mV(s, ax - R, ax + R, x0 - 42, `⌀${p.D}`, x0);
  mV(s, ax - ri, ax + ri, xi, bohr, xe);
  mV(s, ax - ra, ax + ra, xo, `⌀${p.da}`, xe - c);
  if (f.has('wand')) mV(s, ax - ra, ax - ri, xe + 38, String((p.da - p.di) / 2), xe - c, xe);
  // Fase: Masspfeile von aussen (NA Fig. 63/4)
  const yf = ax - ra - 48, tF = f.has('winkel') ? '2' : '2 × 45°';
  line(s, xe - c, ax - ra, xe - c, yf - 6); line(s, xe, ax - ra + c, xe, yf - 6);
  line(s, xe - c - 26, yf, xe - c, yf, { 'marker-end': ref(s, 'D') });
  line(s, xe + 94, yf, xe, yf, { 'marker-end': ref(s, 'D') });
  zahl(s, xe + 54, yf - 6, tF);
  const orte: Ort[] = [
    oV('D', ax - R, ax + R, x0 - 42, `⌀${p.D}`, 'Der Durchmesser des Bunds ist richtig bemasst.'),
    { ...oV('di', ax - ri, ax + ri, xi, bohr, 'Durchmesser der Bohrung mit Abmassen: oberes oben, unteres unten. Richtig.'), x: xi - 14, x2: xi - 14 },
    oV('da', ax - ra, ax + ra, xo, `⌀${p.da}`, 'Der Aussendurchmesser ist richtig bemasst.'),
    { id: 'fase', name: 'Mass der Fase', x: xe + 30, y: yf - 6, x2: xe + 74, y2: yf - 6, ok: 'Eine 45°-Fase darf so vereinfacht bemasst werden. Richtig.' },
    oH('b', x0, xb, y1, String(p.b), 'Die Breite des Bunds ist richtig bemasst.'),
    oH('rest', xb, xe, y1, tR, 'Hilfsmass in runden Klammern, ohne Toleranz. Richtig.'),
    oH('L', x0, xe, y2, String(p.L), 'Die Gesamtlänge liegt aussen. Richtig.'),
    { id: 'm', name: 'Mittellinie in der Bohrung', x: x0 + 40, y: ax, x2: xe - 30, y2: ax, ok: 'Die Achse der Bohrung ist mit einer Strichpunktlinie gezeichnet. Richtig.' },
    { id: 's', name: 'Schraffur', x: xb + 40, y: ax + (ra + ri) / 2, x2: xe - 40, y2: ax + (ra + ri) / 2, auch: [[xb + 40, ax - (ra + ri) / 2, xe - 40, ax - (ra + ri) / 2]], ok: 'Die Schnittfläche ist schmal unter 45° schraffiert. Richtig.' },
  ];
  if (f.has('wand')) orte.push({ id: 'wand', name: `Mass ${(p.da - p.di) / 2} an der Wand`, x: xe + 34, y: ax - (ra + ri) / 2, ok: '' });
  return { s, orte };
}

// ---------- bf4 Winkel in zwei Ansichten ----------
export interface Winkel { W: number; H: number; t: number; w: number; B: number; d: number; h: number }
export function winkel(p: Winkel, f: F): Bild {
  const s = blatt(300, 'Winkel in Vorder- und Seitenansicht, bemasst'), k = 3, x0 = 90, yb = 215, xe = x0 + p.W * k, yo = yb - p.H * k, xw = xe - p.w * k, yt = yb - p.t * k;
  const sx = xe + 98, sb = sx + p.B * k, mx = (sx + sb) / 2, cy = yb - p.h * k, r = p.d * k / 2;
  // Vorderansicht (prismatisch: Umriss genügt), Bohrung verdeckt
  flaeche(s, [[x0, yt], [xw, yt], [xw, yo], [xe, yo], [xe, yb], [x0, yb]]);
  for (const v of [-1, 1]) line(s, xw, cy + v * r, xe, cy + v * r, { 'stroke-dasharray': '7 3' });
  mittellinie(s, xw - 10, cy, xe + 10, cy);
  // Seitenansicht von links: Kante der Grundplatte sichtbar
  flaeche(s, [[sx, yo], [sb, yo], [sb, yb], [sx, yb]]); kante(s, sx, yt, sb, yt);
  kreis(s, mx, cy, r);
  mittellinie(s, mx, yo - 10, mx, yb + 10); mittellinie(s, mx - r - 10, cy, mx + r + 10, cy);
  const tW = f.has('mm') ? `${p.W} mm` : String(p.W), tB = f.has('zuviel') ? `⌀${p.B}` : String(p.B), yu = yb + 44;
  mH(s, x0, xe, yu, tW, yb, yb, { hilfe: !f.has('hilfe') });
  mV(s, yt, yb, x0 - 36, String(p.t), x0);
  mV(s, yo, yb, xe + 72, String(p.H), xe);
  if (!f.has('fehlt')) mH(s, xw, xe, yo - 38, String(p.w), yo);
  mH(s, sx, sb, yu, tB, yb);
  const kn = f.has('lochkante'), th = String(kn ? p.h - p.d / 2 : p.h), yh = kn ? cy + r : cy, xh = sb + 42;
  mV(s, yh, yb, xh, th, kn ? mx : mx + r + 10, sb);
  let od: Ort;
  if (f.has('verdeckt')) {
    mV(s, cy - r, cy + r, xe + 36, `⌀${p.d}`, xe);
    od = { id: 'd', name: `Mass ⌀${p.d}`, x: xe + 30, y: cy, auch: [[xe + 30, cy - r, xe + 30, cy + r]], ok: '' };
  } else {
    hinweisKreis(s, mx, cy, r, sb + 8, yo - 14, `⌀${p.d}`);
    od = { id: 'd', name: `Mass ⌀${p.d}`, x: sb + 28, y: yo - 20, ok: 'Der Durchmesser steht dort, wo die Bohrung als Kreis sichtbar ist. Richtig.' };
  }
  const orte: Ort[] = [
    oH('W', x0, xe, yu, tW, 'Die Länge des Winkels ist richtig bemasst.'),
    oV('t', yt, yb, x0 - 36, String(p.t), 'Die Dicke der Grundplatte ist richtig bemasst.'),
    { ...oV('H', yo, yb, xe + 72, String(p.H), 'Die Höhe ist richtig bemasst.'), y: (yo + yb) / 2 - 12, y2: (yo + yb) / 2 + 12 },
    oH('B', sx, sb, yu, tB, 'Die Breite des Winkels ist richtig bemasst.'), od,
    oV('h', yh, yb, xh, th, 'Die Höhe der Bohrung geht bis zur Lochmitte. Richtig.'),
    { id: 'schenkel', name: 'Senkrechter Schenkel', x: (xw + xe) / 2, y: yt + 6, auch: f.has('fehlt') ? [[(xw + xe) / 2, yo - 24, (xw + xe) / 2, yo + 8]] : [[(xw + xe) / 2, yo + 8]], ok: 'Die Form des Schenkels ist richtig gezeichnet.' },
    { id: 'verd', name: 'Gestrichelte Linien', x: (xw + xe) / 2, y: cy, ok: 'Die Bohrung ist hier verdeckt, darum gestrichelt. Richtig.' },
    { id: 'kante', name: 'Kante unten in der Seitenansicht', x: sx + 14, y: yt, x2: sb - 14, y2: yt, ok: 'Oberkante der Grundplatte: von links sichtbar. Richtig.' },
    { id: 'm', name: 'Bohrung in der Seitenansicht', x: mx, y: cy, auch: rand(mx, cy, r).slice(2), ok: 'Die Mittellinie zeigt: Die Bohrung liegt in der Mitte der Breite. Dafür braucht es kein Lagemass.' },
  ];
  if (!f.has('fehlt')) orte.push(oH('w', xw, xe, yo - 38, String(p.w), 'Die Dicke des Schenkels ist richtig bemasst.'));
  return { s, orte };
}

// ---------- bf5 Flansch ----------
export interface Flansch { D: number; lk: number; di: number; n: number; d: number; stift: number; t: number }
export function flansch(p: Flansch, f: F): Bild {
  const s = blatt(480, 'Flansch mit Lochkreis, bemasst'), k = 3, cx = 320, cy = 200, R = p.D * k / 2, rl = p.lk * k / 2, ri = p.di * k / 2, r = p.d * k / 2, rs = p.stift * k / 2, q = Math.SQRT1_2;
  kreis(s, cx, cy, R, FUELL); kreis(s, cx, cy, ri);
  s.append(el('circle', { cx, cy, r: rl, fill: 'none', stroke: C.GRAU, 'stroke-width': LB.schmal, 'stroke-dasharray': strichpunkt(2 * Math.PI * rl, { zu: true }) }));
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) kreis(s, cx + a * rl, cy + b * rl, r);
  const px = cx + rl * q, py = cy - rl * q, ra = R + 34, y1 = cy + R + 44, y2 = cy + R + 84;
  kreis(s, px, py, rs);
  mittellinie(s, cx - R - 12, cy, cx + R + 12, cy);
  mittellinie(s, cx, cy - ra - 6, cx, f.has('kreuz') ? y1 + 8 : cy + R + 12);
  // Radiale Mittellinie der Stiftbohrung, zugleich Masshilfslinie des Winkels
  mittellinie(s, cx + (rl - 16) * q, cy - (rl - 16) * q, cx + (ra + 6) * q, cy - (ra + 6) * q);
  const tD = f.has('ohne') ? String(p.D) : `⌀${p.D}`, tW = f.has('grad') ? '45' : '45°', tL = f.has('radius') ? `R${p.lk / 2}` : `⌀${p.lk}`;
  mH(s, cx - ri, cx + ri, y1, `⌀${p.di}`, cy);
  let oD: Ort;
  if (f.has('mitte')) {
    line(s, cx - R, cy, cx - R + 12, cy, { 'marker-start': ref(s, 'D') }); line(s, cx + R - 12, cy, cx + R, cy, { 'marker-end': ref(s, 'D') });
    zahl(s, cx + ri / 2 + 2, cy - 7, tD);
    oD = { id: 'D', name: `Mass ${tD}`, x: cx + ri / 2 + 2, y: cy - 12, auch: [[cx - R + 8, cy], [cx + R - 8, cy]], ok: '' };
  } else {
    mH(s, cx - R, cx + R, y2, tD, cy);
    oD = oH('D', cx - R, cx + R, y2, tD, 'Der Aussendurchmesser liegt als grösstes Mass aussen. Richtig.');
  }
  // Winkel als Kreisbogen um den Mittelpunkt (NA S. 62)
  s.append(el('path', { d: `M${cx},${cy - ra} A${ra},${ra} 0 0 1 ${cx + ra * q},${cy - ra * q}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, ...pfeile(s) }));
  const w = (22.5 * Math.PI) / 180, wx = cx + (ra + 7) * Math.sin(w), wy = cy - (ra + 7) * Math.cos(w);
  zahl(s, wx, wy, tW, 22.5);
  if (!f.has('fehlt')) {
    if (f.has('radius')) line(s, cx, cy, cx + rl * q, cy + rl * q, { 'marker-end': ref(s, 'D') });
    else line(s, cx - rl * q, cy - rl * q, cx + rl * q, cy + rl * q, pfeile(s));
    zahl(s, cx + 44 * q, cy + 32 * q, tL, 45);
  }
  hinweisKreis(s, cx - rl, cy, r, cx - R - 10, cy - 60, `${p.n}× ⌀${p.d}`, -1);
  hinweisKreis(s, px, py, rs, cx + R + 6, cy - 62, `⌀${p.stift}`);
  hinweis(s, cx + 98, cy + 66, cx + R + 6, cy + 92, `t=${p.t}`, 1, true);
  // Lochkreis zwischen den Bohrungen (Grad, im Uhrzeigersinn ab rechts). Ohne Durchmessermass ist er überall antippbar.
  const lkWinkel = f.has('fehlt') ? [22, 45, 68, 112, 157, 203, 225, 247, 293, 337] : [112, 157, 203, 247, 337];
  const orte: Ort[] = [
    oD, oH('di', cx - ri, cx + ri, y1, `⌀${p.di}`, 'Der Durchmesser der Bohrung ist richtig bemasst.'),
    { id: 'wi', name: 'Winkel der Stiftbohrung', x: wx + 2, y: wy - 4, ok: 'Winkel mit Bogen um den Mittelpunkt und Grad-Zeichen. Richtig.' },
    { id: 'n', name: `Angabe ${p.n}× ⌀${p.d}`, x: cx - R - 60, y: cy - 66, x2: cx - R - 24, y2: cy - 66, ok: 'Gleiche Bohrungen darf man einmal mit der Anzahl angeben. Richtig.' },
    { id: 'st', name: `Angabe ⌀${p.stift}`, x: cx + R + 22, y: cy - 68, ok: 'Der Durchmesser der Stiftbohrung ist richtig bemasst.' },
    { id: 't', name: `Angabe t=${p.t}`, x: cx + R + 28, y: cy + 86, ok: 'Dicke des Flansches mit t und Punkt in der Fläche. Richtig.' },
    { id: 'lkl', name: 'Strichpunktkreis', x: cx - rl * q, y: cy + rl * q, auch: lkWinkel.map((g): Strecke => [cx + rl * Math.cos((g * Math.PI) / 180), cy + rl * Math.sin((g * Math.PI) / 180)]), ok: 'Der Lochkreis ist mit einer schmalen Strichpunktlinie gezeichnet. Richtig.' },
    { id: 'm', name: 'Mittellinie oben', x: cx, y: cy - (ri + rl - r) / 2 + 6, ok: 'Mittellinie als schmale Strichpunktlinie. Richtig.' },
    { id: 'b', name: 'Bohrung unten', x: cx, y: cy + rl, auch: rand(cx, cy + rl, r).slice(0, 2), ok: 'Diese Bohrung ist mit der Anzahlangabe schon bemasst. Richtig.' },
  ];
  if (!f.has('fehlt')) orte.push({ id: 'lk', name: `Mass ${tL}`, x: cx + 49 * q, y: cy + 27 * q + 6, auch: [[cx + 60 * q, cy + 60 * q, cx + (rl - 14) * q, cy + (rl - 14) * q], ...(f.has('radius') ? [] : [[cx - (rl - 14) * q, cy - (rl - 14) * q, cx - 40 * q, cy - 40 * q] as Strecke])], ok: 'Der Durchmesser des Lochkreises ist richtig bemasst.' });
  return { s, orte };
}

// ---------- bf6 Bolzen mit Aussen- und Innengewinde ----------
/** ka = Kern-⌀ des Aussengewindes, ki = Kernloch des Innengewindes (nur für die Zeichnung) */
export interface Gewinde { D: number; l: number; L: number; M: number; ka: number; b: number; Mi: number; ki: number; ti: number }
export function gewindebolzen(p: Gewinde, f: F): Bild {
  const s = blatt(400, 'Bolzen mit Aussen- und Innengewinde, bemasst'), k = 4, x0 = 150, ax = 185, xs = x0 + p.l * k, xe = x0 + p.L * k, xg = xe - p.b * k;
  const R = p.D * k / 2, r = p.M * k / 2, rk = p.ka * k / 2, c = r - rk, ri = p.Mi * k / 2, rik = p.ki * k / 2, xt = x0 + p.ti * k, xk = xt + 26, sp = rik * 0.58;
  flaeche(s, [[x0, ax - R], [xs, ax - R], [xs, ax - r], [xe - c, ax - r], [xe, ax - rk], [xe, ax + rk], [xe - c, ax + r], [xs, ax + r], [xs, ax + R], [x0, ax + R]]);
  // Aussengewinde: Aussen-⌀ breit, Kern-⌀ schmal, Gewindeende breit (NA S. 82)
  kante(s, xs, ax - R, xs, ax + R); kante(s, xg, ax - r, xg, ax + r); kante(s, xe - c, ax - r, xe - c, ax + r);
  for (const v of [-1, 1]) line(s, xg, ax + v * rk, xe, ax + v * rk);
  // Teilschnitt mit Freihandlinie, Schraffur bis an die Kernlinie
  const yo = ri + 26, xf = xk + sp + 16;
  s.append(el('path', { d: `M${x0},${ax - yo} C${x0 + 30},${ax - yo - 9} ${x0 + 50},${ax - yo + 8} ${x0 + 80},${ax - yo + 1} S${xf - 6},${ax - yo + 4} ${xf - 4},${ax - 22} S${xf + 5},${ax + 12} ${xf - 6},${ax + 34} S${x0 + 90},${ax + yo - 6} ${x0 + 62},${ax + yo} S${x0 + 24},${ax + yo - 6} ${x0},${ax + yo}`, fill: schraffurMuster(s, 'g', { abstand: 9 }), stroke: C.INK, 'stroke-width': LB.schmal }));
  s.append(el('polygon', { points: [[x0, ax - rik], [xk, ax - rik], [xk + sp, ax], [xk, ax + rik], [x0, ax + rik]].map((q) => q.join(',')).join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
  kante(s, xk, ax - rik, xk, ax + rik); kante(s, xt, ax - ri, xt, ax + ri); kante(s, x0, ax - R, x0, ax + R);
  for (const v of [-1, 1]) line(s, x0, ax + v * ri, xt, ax + v * ri);
  mittellinie(s, x0 - 14, ax, xe + 14, ax);
  const tD = f.has('ohne') ? String(p.D) : `⌀${p.D}`, tM = f.has('zuviel') ? `⌀M${p.M}` : `M${p.M}`, tI = f.has('ohneM') ? `⌀${p.Mi}` : `M${p.Mi}`;
  const rm = f.has('kern') ? rk : r, y1 = ax + R + 42, y2 = ax + R + 82, yT = ax - R - (f.has('nahe') ? 10 : 42);
  mV(s, ax - rm, ax + rm, xe + 42, tM, f.has('kern') ? xe : xe - c);
  mV(s, ax - R, ax + R, xe + 84, tD, xs);
  mV(s, ax - ri, ax + ri, x0 - 42, tI, x0);
  mH(s, x0, xs, y1, String(p.l), ax + R);
  mH(s, xg, xe, y1, String(p.b), ax + r, ax + rk);
  mH(s, x0, xe, y2, String(p.L), ax + R, ax + rk);
  if (!f.has('fehlt')) mH(s, x0, xt, yT, String(p.ti), ax - R, ax - ri);
  const orte: Ort[] = [
    oV('M', ax - rm, ax + rm, xe + 42, tM, 'Das Aussengewinde ist am Aussendurchmesser bemasst. Richtig.'),
    oV('D', ax - R, ax + R, xe + 84, tD, 'Der Durchmesser des Schafts ist richtig bemasst.'),
    oV('Mi', ax - ri, ax + ri, x0 - 42, tI, 'Das Innengewinde ist am Aussendurchmesser des Gewindes bemasst. Richtig.'),
    oH('l', x0, xs, y1, String(p.l), 'Die Länge des Schafts ist richtig bemasst.'),
    oH('b', xg, xe, y1, String(p.b), 'Die nutzbare Gewindelänge ist richtig bemasst.'),
    oH('L', x0, xe, y2, String(p.L), 'Die Gesamtlänge liegt aussen. Richtig.'),
    { id: 'ig', name: 'Innengewinde im Teilschnitt', x: x0 + 24, y: ax, x2: xt - 24, y2: ax, auch: [[x0 + 14, ax - ri, xt - 8, ax - ri], [x0 + 14, ax + ri, xt - 8, ax + ri], [xt, ax - 14, xt, ax + 14]], ok: 'Das Innengewinde ist richtig dargestellt: Kernloch breit, Gewinde schmal.' },
    { id: 'kl', name: 'Schmale Linie am Aussengewinde', x: xg + 26, y: ax + rk, x2: xe - 26, y2: ax + rk, auch: [[xg + 26, ax - rk, xe - 26, ax - rk]], ok: 'Der Kerndurchmesser ist beim Aussengewinde eine schmale Volllinie. Richtig.' },
    { id: 'ge', name: 'Kante am Gewindeende', x: xg, y: ax - 22, x2: xg, y2: ax, ok: 'Das Ende des nutzbaren Gewindes ist eine breite Volllinie. Richtig.' },
  ];
  if (!f.has('fehlt')) orte.push(oH('ti', x0, xt, yT, String(p.ti), 'Die nutzbare Länge des Innengewindes ist richtig bemasst.'));
  return { s, orte };
}

// ---------- bf7 Führungsleiste mit Nut, toleriert ----------
export interface Leiste { a: number; n: number; c: number; H: number; h: number; t: number }
export function leiste(p: Leiste, f: F): Bild {
  const s = blatt(400, 'Führungsleiste mit Nut und tolerierten Massen'), k = 5, x0 = 130, y0 = 150, B = p.a + p.n + p.c, xa = x0 + p.a * k, xb = xa + p.n * k, xe = x0 + B * k, yb = y0 + p.H * k, yn = y0 + p.h * k;
  flaeche(s, [[x0, y0], [xa, y0], [xa, yn], [xb, yn], [xb, y0], [xe, y0], [xe, yb], [x0, yb]]);
  const y1 = y0 - 42, y2 = y0 - 100, tC = f.has('hilfsmass') ? `(${p.c} ±0,1)` : f.has('kette') ? String(p.c) : `(${p.c})`;
  const nut: Zahl = f.has('abmass') ? { n: String(p.n), o: '0', u: '+0,05' } : { n: String(p.n), o: '+0,05', u: '0' };
  const ges: Zahl = { n: String(B), o: f.has('null') ? '−0' : '0', u: '−0,1' }, tH = f.has('mm') ? `${p.H} ±0,1 mm` : `${p.H} ±0,1`;
  mH(s, x0, xa, y1, `${p.a} ±0,1`, y0);
  mH(s, xa, xb, y1, nut, y0);
  mH(s, xb, xe, y1, tC, y0);
  mH(s, x0, xe, y2, ges, y0);
  if (!f.has('fehlt')) mV(s, y0, yn, xe + 42, String(p.h), xe, xb);
  mV(s, y0, yb, xe + 84, tH, xe);
  hinweis(s, x0 + 30, yb - 24, x0 + 44, yb - 40, `t=${p.t}`, 1, true);
  const orte: Ort[] = [
    oH('a', x0, xa, y1, String(p.a), 'Symmetrische Abmasse stehen in einer Zeile mit ±. Richtig.'),
    { ...oH('n', xa, xb, y1, nut, 'Oberes Abmass oben, unteres unten, 0 ohne Vorzeichen. Richtig.') },
    { ...oH('c', xb, xe, y1, tC, 'Hilfsmass in runden Klammern, ohne Toleranz. So ist die Masskette offen. Richtig.') },
    oH('B', x0, xe, y2, ges, 'Oberes Abmass oben, unteres unten, 0 ohne Vorzeichen. Richtig.'),
    oV('H', y0, yb, xe + 84, String(p.H), 'Die Höhe mit ± ist richtig bemasst.'),
    { id: 't', name: `Angabe t=${p.t}`, x: x0 + 68, y: yb - 46, ok: 'Dicke der Leiste mit t und Punkt in der Fläche. Richtig.' },
    { id: 'nut', name: 'Nut', x: (xa + xb) / 2, y: yn - 14, auch: [[xa + 14, yn, xb - 14, yn], [xa, y0 + 24, xa, yn - 10], [xb, y0 + 24, xb, yn - 10], [(xa + xb) / 2, y0 + 16, (xa + xb) / 2, yn - 14]], ok: 'Die Form der Nut ist richtig gezeichnet.' },
    { id: 'uk', name: 'Unterkante', x: x0 + 90, y: yb, x2: xe - 40, y2: yb, ok: 'Sichtbare Kante: breite Volllinie. Richtig.' },
    { id: 'lk', name: 'Linke Aussenkante', x: x0, y: y0 + 30, x2: x0, y2: yb - 40, ok: 'Sichtbare Kante: breite Volllinie. Richtig.' },
  ];
  if (!f.has('fehlt')) orte.push(oV('h', y0, yn, xe + 42, String(p.h), 'Die Tiefe der Nut ist richtig bemasst.'));
  return { s, orte };
}

// ---------- bf8 Grundplatte mit Langloch und Rundung ----------
export interface Grundplatte { L: number; H: number; a: number; e: number; w: number; x: number; y: number; d: number; R: number; t: number }
export function grundplatte(p: Grundplatte, f: F): Bild {
  const s = blatt(390, 'Grundplatte mit Langloch und Rundung, bemasst'), k = 3.8, x0 = 140, y0 = 90, xe = x0 + p.L * k, yb = y0 + p.H * k;
  const a = x0 + p.a * k, b = a + p.e * k, hx = x0 + p.x * k, cy = yb - p.y * k, w = p.w * k / 2, r = p.d * k / 2, R = p.R * k, q = Math.SQRT1_2;
  s.append(el('path', { d: `M${x0},${y0} L${xe - R},${y0} A${R},${R} 0 0 1 ${xe},${y0 + R} L${xe},${yb} L${x0},${yb} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: `M${a},${cy - w} L${b},${cy - w} A${w},${w} 0 0 1 ${b},${cy + w} L${a},${cy + w} A${w},${w} 0 0 1 ${a},${cy - w} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': KANTE }));
  kreis(s, hx, cy, r);
  mittellinie(s, a - w - 10, cy, hx + r + 10, cy);
  for (const [x, h] of [[a, w], [b, w], [hx, r]]) mittellinie(s, x, cy - h - 10, x, cy + h + 10);
  const yT = y0 - 42, u1 = yb + 42, u2 = yb + 82, um = f.has('reihe');
  mH(s, x0, a, yT, String(p.a), y0, cy - w - 10);
  mH(s, a, b, yT, String(p.e), cy - w - 10);
  mH(s, x0, hx, um ? u2 : u1, String(p.x), yb, cy + r + 10);
  mH(s, x0, xe, um ? u1 : u2, String(p.L), yb);
  if (!f.has('fehlt')) mV(s, cy - w, cy + w, x0 - 40, String(p.w), a);
  mV(s, cy, yb, xe + 42, String(p.y), hx + r + 10, xe, { hilfe: !f.has('hilfe') });
  mV(s, y0, yb, xe + 84, String(p.H), xe - R, xe, { verkehrt: f.has('lesbar') });
  // Rundung: Masslinie vom Mittelpunkt, ein Pfeil am Bogen (NA S. 61)
  const mx = xe - R, my = y0 + R, tR = f.has('rund') ? `⌀${2 * p.R}` : `R${p.R}`, rx = mx + (R / 2 - 6) * q - 6 * q, ry = my - (R / 2 - 6) * q - 6 * q;
  line(s, mx, my, mx + R * q, my - R * q, { 'marker-end': ref(s, 'D') });
  zahl(s, rx, ry, tR, -45);
  let od: Ort;
  const kb = breite(`⌀${p.d}`) + 6;
  if (f.has('kreuz')) {
    hinweisKreis(s, hx, cy, r, xe - kb / 2 - 7, yb - 22, `⌀${p.d}`);
    od = { id: 'd', name: `Angabe ⌀${p.d}`, x: xe - 7, y: yb - 28, ok: '' };
  } else {
    hinweisKreis(s, hx, cy, r, hx - 32, y0 + 38, `⌀${p.d}`, -1);
    od = { id: 'd', name: `Angabe ⌀${p.d}`, x: hx - 32 - kb / 2, y: y0 + 32, ok: 'Der Durchmesser der Bohrung ist richtig bemasst.' };
  }
  hinweis(s, b + 6, yb - 10, b + 16, yb - 18, `t=${p.t}`, 1, true);
  const orte: Ort[] = [
    oH('a', x0, a, yT, String(p.a), 'Der Abstand von der Kante zur ersten Mitte des Langlochs ist richtig bemasst.'),
    oH('e', a, b, yT, String(p.e), 'Abstand der zwei Mittelpunkte des Langlochs. Richtig.'),
    { id: 'stapel', name: `Reihenfolge der Masse ${p.x} und ${p.L}`, x: (x0 + xe) / 2 - 30, y: u1 - 2, x2: (x0 + xe) / 2 - 30, y2: u2 - 4, auch: [[x0 + 20, u1 - 4, (um ? xe : hx) - 20, u1 - 4], [x0 + 20, u2 - 4, (um ? hx : xe) - 20, u2 - 4]], ok: 'Kleines Mass innen, grosses Mass aussen. So kreuzt keine Hilfslinie eine Masslinie. Richtig.' },
    { id: 'R', name: `Mass ${tR}`, x: rx + 6, y: ry + 6, ok: 'Rundung mit R, Masslinie vom Mittelpunkt aus. Richtig.' }, od,
    oV('y', cy, yb, xe + 42, String(p.y), 'Die Höhe der Lochmitte ist richtig bemasst.'),
    oV('H', y0, yb, xe + 84, String(p.H), 'Die Höhe der Platte ist richtig bemasst.'),
    { id: 't', name: `Angabe t=${p.t}`, x: b + 40, y: yb - 22, ok: 'Dicke der Platte mit t und Punkt in der Fläche. Richtig.' },
    { id: 'll', name: 'Langloch', x: a, y: cy, x2: b, y2: cy, auch: [[a, cy - w, b, cy - w], [a, cy + w, b, cy + w], [a - w, cy], [b + w, cy]], ok: 'Das Langloch ist richtig gezeichnet, mit Mittellinien.' },
    { id: 'bo', name: 'Bohrung', x: hx, y: cy, auch: rand(hx, cy, r).slice(2), ok: 'Die Bohrung ist richtig gezeichnet, mit Mittellinien.' },
    { id: 'ok', name: 'Oberkante', x: b + 40, y: y0, x2: xe - R - 30, y2: y0, ok: 'Sichtbare Kante: breite Volllinie. Richtig.' },
    { id: 'li', name: 'Linke Aussenkante', x: x0, y: y0 + 24, x2: x0, y2: cy - w - 24, ok: 'Sichtbare Kante: breite Volllinie. Richtig.' },
  ];
  if (!f.has('fehlt')) orte.push(oV('w', cy - w, cy + w, x0 - 40, String(p.w), 'Die Breite des Langlochs ist richtig bemasst.'));
  return { s, orte };
}
