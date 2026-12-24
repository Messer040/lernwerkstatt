// Zahnräder darstellen und bemassen: eigene Zeichnungen nach den Regeln im Tabellenbuch S. 122–123 (Heilige Bibliothek).
// Regeln wie im Buch: Kopfkreis breite Volllinie, Teilkreis schmale Strichpunktlinie (ragt über den Umriss hinaus),
// Fusskreis in der Ansicht nicht gezeichnet, im Schnitt Fusslinie breit, Zähne im Schnitt nicht schraffiert.
// Eingriff im Schnitt: Kopf des einen Rades verdeckt (Strichlinie). Schrägverzahnung: drei schmale Volllinien.
import { C, blatt, el, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.4, N = 1; // breite und schmale Linie
// STRICHP = Merker: L() und kreis() rechnen daraus die Strichpunktlinie nach Länge bzw. Umfang (strichpunkt(), TB S. 68).
const STRICHP = 'strichpunkt', STRICH = '7 4';
const sp = (dash: string | undefined, len: number, zu = false) => (dash === STRICHP ? strichpunkt(len, { zu }) : dash);
/** Länge einer quadratischen Bézierkurve (für die Strichpunktlinie auf gebogenen Teillinien). */
const qLaenge = (x0: number, y0: number, xc: number, yc: number, x1: number, y1: number) => {
  let l = 0, px = x0, py = y0;
  for (let i = 1; i <= 20; i++) {
    const t = i / 20, x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * xc + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * yc + t * t * y1;
    l += Math.hypot(x - px, y - py); px = x; py = y;
  }
  return l;
};
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, dash?: string, farbe: string = C.INK) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': sp(dash, Math.hypot(x2 - x1, y2 - y1)) } : {}) }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.9, STRICHP);
const kreis = (s: S, cx: number, cy: number, r: number, w = B, dash?: string) =>
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': sp(dash, 2 * Math.PI * r, true) } : {}) }));
const rect = (s: S, x: number, y: number, w: number, h: number, fill = '#fff', sw = B) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw }));
const blau = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'font-size': 17, fill: C.L, 'text-anchor': 'middle', ...o });

/** Schraffur, Richtung 45° oder −45°. */
function schraffur(s: S, winkel = 45): string {
  const id = `${s.getAttribute('data-mid')}zr${winkel < 0 ? 'm' : 'p'}`;
  if (!s.querySelector(`#${id}`))
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${winkel})` },
      el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${id})`;
}

/** Nummer im Kreis (blau) mit Hinweislinie zum Punkt (zx, zy). */
export function nummer(s: S, n: string | number, x: number, y: number, zx?: number, zy?: number, farbe: string = C.L) {
  if (zx !== undefined && zy !== undefined) {
    s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: farbe, 'stroke-width': 1.3 }));
    s.append(el('circle', { cx: zx, cy: zy, r: 3.2, fill: farbe }));
  }
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: farbe, 'stroke-width': 1.8 }));
  txt(s, x, y + 6, String(n), { 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 700, fill: farbe });
}

/** Bohrung mit Passfedernut oben (Vorderansicht). */
function bohrung(s: S, cx: number, cy: number, r: number) {
  const b = r * 0.55, t = r * 0.3, a = Math.asin(b / 2 / r);
  const x1 = cx - b / 2, x2 = cx + b / 2, y0 = cy - r * Math.cos(a);
  s.append(el('path', { d: `M${x2},${y0} A${r},${r} 0 1 1 ${x1},${y0} L${x1},${cy - r - t} L${x2},${cy - r - t} Z`, fill: '#eef2f6', stroke: C.INK, 'stroke-width': B }));
}

// ---------------------------------------------------------------- Stirnrad (Ansicht + Halbschnitt)
export type StirnFehler = 'fusskreis' | 'schraffur' | 'teilkreis' | 'kopf';
export const STIRN_FEHLER: Record<StirnFehler, string> = {
  fusskreis: 'Der Fusskreis ist in der Vorderansicht als breiter Kreis gezeichnet.',
  schraffur: 'Die Zähne sind im Schnitt schraffiert.',
  teilkreis: 'Der Teilkreis ist als breite Volllinie gezeichnet.',
  kopf: 'Der Kopfkreis ist als schmale Strichpunktlinie gezeichnet.',
};

/**
 * Stirnrad mit Steg und beidseitiger Nabe. Links Seitenansicht (oben Ansicht, unten Schnitt), rechts Vorderansicht.
 * nr: Nummern 1 Kopfkreis, 2 Teilkreis, 3 Fusslinie im Schnitt, 4 Zahnbereich im Schnitt. fehler: eine falsche Darstellung.
 */
export function stirnrad(o: { nr?: boolean; fehler?: StirnFehler | null; titel?: string } = {}): S {
  const s = blatt(310, o.titel ?? 'Stirnrad: Seitenansicht im Halbschnitt und Vorderansicht');
  const cy = 155, ra = 112, rt = 101, rf = 88, rk = 70, rn = 40, rb = 22;
  const xK1 = 115, xK2 = 175, xS1 = 135, xS2 = 155, xN1 = 92, xN2 = 198; // Kranz, Steg, Nabe
  const sch = o.fehler === 'schraffur';
  const wK = o.fehler === 'kopf' ? N : B, dK = o.fehler === 'kopf' ? STRICHP : undefined;
  // --- obere Hälfte: Ansicht
  const ob = (y: number) => cy - y;
  s.append(el('path', {
    d: `M${xN1},${cy} L${xN1},${ob(rn)} L${xS1},${ob(rn)} L${xS1},${ob(rk)} L${xK1},${ob(rk)} L${xK1},${ob(ra)} L${xK2},${ob(ra)} L${xK2},${ob(rk)} L${xS2},${ob(rk)} L${xS2},${ob(rn)} L${xN2},${ob(rn)} L${xN2},${cy}`,
    fill: '#fff', stroke: C.INK, 'stroke-width': B,
  }));
  if (o.fehler === 'kopf') { rect(s, xK1 - 1, ob(ra) - 2, xK2 - xK1 + 2, 4, '#fff', 0); L(s, xK1, ob(ra), xK2, ob(ra), wK, dK); }
  // --- untere Hälfte: Schnitt
  const un = (y: number) => cy + y;
  const h1 = schraffur(s, 45);
  // Nabe + Steg + Kranz als ein geschnittenes Teil, Zahnbereich weiss
  s.append(el('path', {
    d: `M${xN1},${un(rb)} L${xN2},${un(rb)} L${xN2},${un(rn)} L${xS2},${un(rn)} L${xS2},${un(rk)} L${xK2},${un(rk)} L${xK2},${un(rf)} L${xK1},${un(rf)} L${xK1},${un(rk)} L${xS1},${un(rk)} L${xS1},${un(rn)} L${xN1},${un(rn)} Z`,
    fill: h1, stroke: C.INK, 'stroke-width': B,
  }));
  rect(s, xK1, un(rf), xK2 - xK1, ra - rf, sch ? h1 : '#fff');
  L(s, xK1, un(rf), xK2, un(rf), B); // Fusslinie breit
  if (o.fehler === 'kopf') { rect(s, xK1 - 1, un(ra) - 2, xK2 - xK1 + 2, 4, '#fff', 0); L(s, xK1, un(ra), xK2, un(ra), wK, dK); }
  // Bohrung: Kanten im Schnitt, an beiden Stirnseiten die Bohrungskante bis zur Mittellinie (TB S. 74)
  L(s, xN1, un(rb), xN2, un(rb), B);
  for (const x of [xN1, xN2]) L(s, x, cy, x, un(rb), B);
  // Teilkreis als Strichpunktlinie, ragt hinaus
  const tw = o.fehler === 'teilkreis' ? B : N, td = o.fehler === 'teilkreis' ? undefined : STRICHP;
  L(s, xK1 - 14, ob(rt), xK2 + 14, ob(rt), tw, td);
  L(s, xK1 - 14, un(rt), xK2 + 14, un(rt), tw, td);
  mitte(s, xN1 - 22, cy, xN2 + 22, cy);
  // --- Vorderansicht
  const cx = 470;
  kreis(s, cx, cy, ra, wK, dK);
  kreis(s, cx, cy, rt, tw, td);
  if (o.fehler === 'fusskreis') kreis(s, cx, cy, rf, B);
  kreis(s, cx, cy, rk, B);
  kreis(s, cx, cy, rn, B);
  bohrung(s, cx, cy, rb);
  mitte(s, cx - ra - 16, cy, cx + ra + 16, cy); mitte(s, cx, cy - ra - 16, cx, cy + ra + 16);
  if (o.nr) {
    const w = (g: number, r: number) => [cx + r * Math.cos((g * Math.PI) / 180), cy + r * Math.sin((g * Math.PI) / 180)];
    const [x1, y1] = w(-35, ra); nummer(s, 1, 618, 40, x1, y1);
    const [x2, y2] = w(30, rt); nummer(s, 2, 618, 270, x2, y2);
    nummer(s, 3, 40, 252, xK1 + 12, un(rf));
    nummer(s, 4, 250, 290, xK2 - 12, un(rf + 12));
  }
  return s;
}

// ---------------------------------------------------------------- Radpaar im Eingriff
export type PaarFehler = 'beideVoll' | 'teilkreiseAbstand';
/** Zwei Stirnräder im Eingriff: links Schnitt durch beide Achsen, rechts Vorderansicht. */
export function radpaar(o: { nr?: boolean; fehler?: PaarFehler | null; titel?: string; a?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Stirnradpaar im Eingriff');
  const m = 8, c1 = 100, rt1 = 70, rt2 = 44, c2 = c1 + rt1 + rt2 + (o.fehler === 'teilkreiseAbstand' ? 8 : 0);
  const R = (rt: number) => ({ ra: rt + m, rt, rf: rt - 1.25 * m });
  const r1 = { ...R(rt1), rn: 32, rb: 18 }, r2 = { ...R(rt2), rn: 22, rb: 11 };
  const x1 = 120, x2 = 180, xn1 = 100, xn2 = 200;
  const h = [schraffur(s, 45), schraffur(s, -45)];
  // Schnitt Rad 1 (oben) und Rad 2 (unten), je obere und untere Hälfte
  const teil = (c: number, r: typeof r1, dir: -1 | 1, hat: string, kopfVerdeckt: boolean, mitNabe: boolean) => {
    const y = (v: number) => c + dir * v;
    const nb1 = mitNabe ? xn1 : x1, nb2 = mitNabe ? xn2 : x2;
    s.append(el('path', { d: `M${nb1},${y(r.rb)} L${nb2},${y(r.rb)} L${nb2},${y(r.rn)} L${x2},${y(r.rn)} L${x2},${y(r.rf)} L${x1},${y(r.rf)} L${x1},${y(r.rn)} L${nb1},${y(r.rn)} Z`, fill: hat, stroke: C.INK, 'stroke-width': B }));
    // Zahnbereich: Flanken und Kopf
    L(s, x1, y(r.rf), x1, y(r.ra), B); L(s, x2, y(r.rf), x2, y(r.ra), B);
    L(s, x1, y(r.ra), x2, y(r.ra), kopfVerdeckt ? N : B, kopfVerdeckt ? STRICH : undefined);
    L(s, x1, y(r.rf), x2, y(r.rf), B);
    L(s, x1 - 14, y(r.rt), x2 + 14, y(r.rt), N, STRICHP);
  };
  const verdeckt = o.fehler !== 'beideVoll';
  teil(c1, r1, -1, h[0], false, true); teil(c1, r1, 1, h[0], verdeckt, true);
  teil(c2, r2, -1, h[1], false, true); teil(c2, r2, 1, h[1], false, true);
  // Leere Bohrungen: Bohrungskante an beiden Stirnseiten (TB S. 74)
  for (const [c, r] of [[c1, r1], [c2, r2]] as const) for (const x of [xn1, xn2]) L(s, x, c - r.rb, x, c + r.rb, B);
  mitte(s, xn1 - 22, c1, xn2 + 22, c1); mitte(s, xn1 - 22, c2, xn2 + 22, c2);
  // Vorderansicht
  const cx = 450;
  for (const [c, r] of [[c1, r1], [c2, r2]] as const) {
    kreis(s, cx, c, r.ra, B); kreis(s, cx, c, r.rt, N, STRICHP); kreis(s, cx, c, r.rn, B); bohrung(s, cx, c, r.rb);
    mitte(s, cx - r.ra - 16, c, cx + r.ra + 16, c);
  }
  mitte(s, cx, c1 - r1.ra - 14, cx, c2 + r2.ra + 14);
  if (o.a) {
    L(s, 590, c1, 600, c1, 0.8); L(s, cx + 40, c2, 600, c2, 0.8); L(s, cx + 82, c1, 600, c1, 0.8);
    L(s, 594, c1, 594, c2, 1.2, undefined, C.L);
    s.append(el('path', { d: `M594,${c1} l-4,10 h8 z M594,${c2} l-4,-10 h8 z`, fill: C.L }));
    blau(s, 584, (c1 + c2) / 2 + 6, o.a, { transform: `rotate(-90 584 ${(c1 + c2) / 2})` });
  }
  if (o.nr) {
    nummer(s, 1, 40, c1 + rt1 + 4, x1 + 6, c1 + r1.ra);
    nummer(s, 2, 260, c1 + rt1 - 30, x2 + 8, c1 + rt1);
  }
  return s;
}

// ---------------------------------------------------------------- Schrägverzahnung (Seitenansicht zweier Räder)
export type Steigung = 'links' | 'rechts';
/** Zwei schrägverzahnte Räder in der Ansicht. Drei schmale Volllinien zeigen die Richtung. text: Beschriftung (oder «?»). */
export function schraeg(r1: Steigung, r2: Steigung, o: { text1?: string; text2?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Schrägverzahnte Stirnräder in der Ansicht');
  const m = 8, c1 = 100, rt1 = 70, rt2 = 44, c2 = c1 + rt1 + rt2;
  const x1 = 240, x2 = 300;
  const rad = (c: number, rt: number, rn: number, st: Steigung) => {
    const ra = rt + m;
    rect(s, x1, c - ra, x2 - x1, 2 * ra);
    rect(s, x1 - 24, c - rn, 24, 2 * rn); rect(s, x2, c - rn, 24, 2 * rn);
    rect(s, x1, c - ra, x2 - x1, 2 * ra, 'none');
    L(s, x1 - 14, c - rt, x2 + 14, c - rt, N, STRICHP); L(s, x1 - 14, c + rt, x2 + 14, c + rt, N, STRICHP);
    mitte(s, x1 - 50, c, x2 + 50, c);
    // drei schmale Volllinien, links steigend = «/», rechts steigend = «\» (Achse waagrecht)
    const ym = c - rt / 2 - 6, dy = 26, sp = 10;
    for (let i = -1; i <= 1; i++) {
      const yy = ym + i * sp;
      if (st === 'links') L(s, x1, yy + dy / 2, x2, yy - dy / 2, N);
      else L(s, x1, yy - dy / 2, x2, yy + dy / 2, N);
    }
    return ym;
  };
  const y1 = rad(c1, rt1, 30, r1), y2 = rad(c2, rt2, 22, r2);
  const t = (y: number, tx: string | undefined) => {
    if (!tx) return;
    L(s, x2 - 18, y, 380, y - 22, 1.2);
    txt(s, 386, y - 18, tx, { 'font-size': 18, fill: C.INK });
  };
  t(y1, o.text1); t(y2, o.text2);
  return s;
}

// ---------------------------------------------------------------- Arten von Verzahnungen (kleine Bilder A–D)
export type Art = 'kegel' | 'schneckenrad' | 'zahnstange' | 'hohlrad' | 'kette' | 'riemen' | 'schnecke' | 'stirn';
export const ART_NAME: Record<Art, string> = {
  stirn: 'Stirnrad',
  kegel: 'Kegelrad',
  schneckenrad: 'Schneckenrad',
  zahnstange: 'Stirnrad mit Zahnstange',
  hohlrad: 'Stirnrad mit innenliegendem Gegenrad',
  kette: 'Kettenräder',
  riemen: 'Zahnriemen',
  schnecke: 'Schnecke',
};

function zelle(s: S, art: Art, ox: number, oy: number) {
  const cx = ox + 75;
  if (art === 'stirn') {
    kreis(s, cx, oy + 90, 62); kreis(s, cx, oy + 90, 55, N, STRICHP); kreis(s, cx, oy + 90, 22); bohrung(s, cx, oy + 90, 11);
    mitte(s, cx - 72, oy + 90, cx + 72, oy + 90); mitte(s, cx, oy + 20, cx, oy + 160);
  }
  if (art === 'kegel') {
    // Seitenansicht eines Kegelrades: Rücken senkrecht, Zähne verjüngen sich zur Spitze rechts
    const xr = ox + 40, xv = ox + 82, yt = oy + 25, yb = oy + 155, ym = oy + 90, k = 20;
    s.append(el('path', { d: `M${xr},${yt} L${xr + 10},${yt - 6} L${xv},${yt + k} L${xv},${yb - k} L${xr + 10},${yb + 6} L${xr},${yb} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    rect(s, xr - 26, ym - 26, 26, 52);
    L(s, xr + 5, yt - 3, ox + 140, ym, N, STRICHP); L(s, xr + 5, yb + 3, ox + 140, ym, N, STRICHP);
    mitte(s, xr - 36, ym, ox + 148, ym);
  }
  if (art === 'schneckenrad') {
    const x1 = ox + 50, x2 = ox + 100, yt = oy + 22, yb = oy + 158, ym = oy + 90;
    s.append(el('path', { d: `M${x1},${yt} Q${(x1 + x2) / 2},${yt + 16} ${x2},${yt} L${x2},${yb} Q${(x1 + x2) / 2},${yb - 16} ${x1},${yb} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    s.append(el('path', { d: `M${x1 - 8},${yt + 14} Q${(x1 + x2) / 2},${yt + 30} ${x2 + 8},${yt + 14}`, fill: 'none', stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': strichpunkt(qLaenge(x1 - 8, yt + 14, (x1 + x2) / 2, yt + 30, x2 + 8, yt + 14)) }));
    s.append(el('path', { d: `M${x1 - 8},${yb - 14} Q${(x1 + x2) / 2},${yb - 30} ${x2 + 8},${yb - 14}`, fill: 'none', stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': strichpunkt(qLaenge(x1 - 8, yb - 14, (x1 + x2) / 2, yb - 30, x2 + 8, yb - 14)) }));
    rect(s, x1 - 20, ym - 24, 20, 48); rect(s, x2, ym - 24, 20, 48);
    mitte(s, x1 - 34, ym, x2 + 34, ym);
  }
  if (art === 'zahnstange') {
    const cyr = oy + 70;
    kreis(s, cx, cyr, 52); kreis(s, cx, cyr, 46, N, STRICHP); kreis(s, cx, cyr, 18);
    mitte(s, cx - 62, cyr, cx + 62, cyr); mitte(s, cx, oy + 8, cx, oy + 170);
    rect(s, ox + 8, cyr + 40, 134, 30);
    L(s, ox, cyr + 46, ox + 150, cyr + 46, N, STRICHP);
  }
  if (art === 'hohlrad') {
    const cyr = oy + 88;
    kreis(s, cx, cyr, 70); kreis(s, cx, cyr, 56); kreis(s, cx, cyr, 61, N, STRICHP);
    const c2 = cyr + 61 - 28;
    kreis(s, cx, c2, 33); kreis(s, cx, c2, 28, N, STRICHP); bohrung(s, cx, c2, 9);
    mitte(s, cx - 78, cyr, cx + 78, cyr); mitte(s, cx, oy + 8, cx, oy + 168);
  }
  if (art === 'kette') {
    const a = oy + 45, b = oy + 128;
    kreis(s, cx, a, 30); kreis(s, cx, a, 26, N, STRICHP); kreis(s, cx, a, 9);
    kreis(s, cx, b, 42); kreis(s, cx, b, 37, N, STRICHP); kreis(s, cx, b, 12);
    L(s, cx - 26, a, cx - 37, b, N, STRICHP); L(s, cx + 26, a, cx + 37, b, N, STRICHP);
    mitte(s, cx, oy + 5, cx, oy + 178);
  }
  if (art === 'riemen') {
    const a = oy + 45, b = oy + 125;
    kreis(s, cx, a, 26); kreis(s, cx, a, 10); kreis(s, cx, b, 38); kreis(s, cx, b, 12);
    // Riemen aussen breit, Teillinie schmal
    s.append(el('path', { d: `M${cx - 33},${a} A33,33 0 0 1 ${cx + 33},${a} L${cx + 46},${b} A46,46 0 0 1 ${cx - 46},${b} Z`, fill: 'none', stroke: C.INK, 'stroke-width': B }));
    s.append(el('path', { d: `M${cx - 29},${a} A29,29 0 0 1 ${cx + 29},${a} L${cx + 42},${b} A42,42 0 0 1 ${cx - 42},${b} Z`, fill: 'none', stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': strichpunkt(Math.PI * (29 + 42) + 2 * Math.hypot(13, b - a), { zu: true }) }));
    for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.18, x = cx - 33 - 13 * t, y = a + (b - a) * t; L(s, x, y, x + 5, y + 1, B); }
    mitte(s, cx, oy + 5, cx, oy + 178);
  }
  if (art === 'schnecke') {
    const y1 = oy + 62, y2 = oy + 118, x1 = ox + 30, x2 = ox + 120;
    rect(s, x1, y1, x2 - x1, y2 - y1);
    L(s, x1 - 8, y1 + 7, x2 + 8, y1 + 7, N, STRICHP); L(s, x1 - 8, y2 - 7, x2 + 8, y2 - 7, N, STRICHP);
    rect(s, x1 - 24, (y1 + y2) / 2 - 12, 24, 24); rect(s, x2, (y1 + y2) / 2 - 12, 24, 24);
    mitte(s, x1 - 32, (y1 + y2) / 2, x2 + 32, (y1 + y2) / 2);
  }
}

/** Vier kleine Darstellungen A–D. */
export function arten(reihe: Art[], titel = 'Darstellungen von Verzahnungen'): S {
  const s = blatt(220, titel);
  reihe.slice(0, 4).forEach((a, i) => {
    const ox = 8 + i * 158;
    zelle(s, a, ox, 6);
    txt(s, ox + 75, 210, 'ABCD'[i], { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
    if (i) L(s, ox - 4, 10, ox - 4, 215, 0.8, undefined, '#c8d0da');
  });
  return s;
}

/** Eine Darstellung gross (für die Bild-Erklärung). */
export function artGross(a: Art): S {
  const s = blatt(190, ART_NAME[a]);
  zelle(s, a, 245, 4);
  return s;
}

// ---------------------------------------------------------------- Bemassung (Buch S. 123, eigene Form)
/** Bedeutung der Nummern 1–7 an einem Stirnrad (wie Tabellenbuch S. 123). */
export const BEMASS: Record<number, string> = {
  1: 'Kopfkreisdurchmesser d_a mit Abmassen',
  2: 'Fusskreisdurchmesser d_f, wenn Angabe der Zahnhöhe fehlt',
  3: 'Zahnbreite b',
  4: 'Bezugselement',
  5: 'Planlauftoleranz sowie Parallelität der Stirnflächen',
  6: 'Rundlauftoleranz',
  7: 'Oberflächen-Kennzeichnung für die Zahnflanken',
};

/** Stirnrad im Vollschnitt mit den Angaben 1–7 als Nummern. hervor: diese Nummer orange. */
export function bemassung(o: { hervor?: number; titel?: string } = {}): S {
  const s = blatt(360, o.titel ?? 'Stirnrad: geometrische Angaben');
  const cy = 170, ra = 110, rf = 90, rn = 44, rb = 24, x1 = 230, x2 = 300, xn2 = 350;
  const h = schraffur(s, 45);
  for (const d of [-1, 1]) {
    const y = (v: number) => cy + d * v;
    s.append(el('path', { d: `M${x1},${y(rb)} L${xn2},${y(rb)} L${xn2},${y(rn)} L${x2},${y(rn)} L${x2},${y(rf)} L${x1},${y(rf)} Z`, fill: h, stroke: C.INK, 'stroke-width': B }));
    rect(s, x1, Math.min(y(rf), y(ra)), x2 - x1, ra - rf);
    L(s, x1 - 12, y(ra - 8), x2 + 12, y(ra - 8), N, STRICHP);
  }
  for (const x of [x1, xn2]) L(s, x, cy - rb, x, cy + rb, B); // Bohrungskante an den Stirnseiten (TB S. 74)
  mitte(s, x1 - 30, cy, xn2 + 30, cy);
  const f = (n: number) => (o.hervor === n ? C.V : C.L);
  const pfeil = (x: number, y: number, rot: number, farbe: string) =>
    s.append(el('path', { d: 'M0,0 l-11,-4 v8 z', fill: farbe, transform: `translate(${x} ${y}) rotate(${rot})` }));
  const massV = (x: number, ya: number, yb: number, n: number) => {
    L(s, x - 6, ya, x1 - 4, ya, 0.8, undefined, f(n)); L(s, x - 6, yb, x1 - 4, yb, 0.8, undefined, f(n));
    L(s, x, ya, x, yb, 1.3, undefined, f(n)); pfeil(x, ya, -90, f(n)); pfeil(x, yb, 90, f(n));
  };
  // 1 Kopfkreis, 2 Fusskreis
  massV(70, cy - ra, cy + ra, 1); nummer(s, 1, 70, cy, undefined, undefined, f(1));
  massV(140, cy - rf, cy + rf, 2); nummer(s, 2, 140, cy + 40, undefined, undefined, f(2));
  // 3 Zahnbreite oben
  L(s, x1, cy - ra - 4, x1, cy - ra - 46, 0.8, undefined, f(3)); L(s, x2, cy - ra - 4, x2, cy - ra - 46, 0.8, undefined, f(3));
  L(s, x1, cy - ra - 38, x2, cy - ra - 38, 1.3, undefined, f(3)); pfeil(x1, cy - ra - 38, 180, f(3)); pfeil(x2, cy - ra - 38, 0, f(3));
  nummer(s, 3, (x1 + x2) / 2, cy - ra - 38 - 2, undefined, undefined, f(3));
  // 4 Bezugselement an der Bohrung (Dreieck auf Masslinie)
  const xb = 420;
  L(s, xn2 + 4, cy - rb, xb + 6, cy - rb, 0.8, undefined, f(4)); L(s, xn2 + 4, cy + rb, xb + 6, cy + rb, 0.8, undefined, f(4));
  L(s, xb, cy - rb, xb, cy + rb, 1.3, undefined, f(4)); pfeil(xb, cy + rb, 90, f(4));
  s.append(el('path', { d: `M${xb - 8},${cy - rb} L${xb + 8},${cy - rb} L${xb},${cy - rb - 12} Z`, fill: f(4) }));
  L(s, xb, cy - rb - 12, xb, cy - rb - 40, 1.3, undefined, f(4));
  rect(s, xb - 14, cy - rb - 68, 28, 28, '#fff', 1.4);
  txt(s, xb, cy - rb - 47, 'A', { 'font-size': 19, 'text-anchor': 'middle', fill: f(4) });
  nummer(s, 4, xb + 34, cy + 6, undefined, undefined, f(4));
  // 5 Planlauf an Stirnfläche (Pfeil auf Seitenfläche Zahnkranz)
  L(s, x1 - 70, cy + ra + 30, x1 - 2, cy + rf + 6, 1.3, undefined, f(5)); pfeil(x1 - 2, cy + rf + 6, -20, f(5));
  nummer(s, 5, x1 - 84, cy + ra + 36, undefined, undefined, f(5));
  L(s, xn2 + 70, cy + 80, xn2 + 2, cy + rn - 10, 1.3, undefined, f(5)); pfeil(xn2 + 2, cy + rn - 10, 210, f(5));
  nummer(s, 5, xn2 + 84, cy + 86, undefined, undefined, f(5));
  // 6 Rundlauf auf Kopfkreis von unten
  L(s, (x1 + x2) / 2, cy + ra + 46, (x1 + x2) / 2, cy + ra + 2, 1.3, undefined, f(6)); pfeil((x1 + x2) / 2, cy + ra + 2, -90, f(6));
  nummer(s, 6, (x1 + x2) / 2, cy + ra + 46 + 6, undefined, undefined, f(6));
  // 7 Oberflächenzeichen an der Zahnflanke
  const xs = x2 + 50, ys = cy - ra + 6;
  s.append(el('path', { d: `M${x2 + 2},${ys} l12,14 l22,-40 h30`, fill: 'none', stroke: f(7), 'stroke-width': 1.5 }));
  nummer(s, 7, xs + 46, ys - 26, undefined, undefined, f(7));
  return s;
}

// ---------------------------------------------------------------- Tabelle Verzahnungsangaben
export interface Tab { m: number; z: number; q: string; a: string; z2: number; sach?: string }
/** Tabelle «Geradverzahnung (aussen) für Stirnrad». frage: Zeile mit «?» statt Wert. hervor: Zeile orange. */
export function tabelle(t: Tab, o: { frage?: 'm' | 'z' | 'q' | 'a' | 'z2'; hervor?: 'm' | 'z' | 'q' | 'a' | 'z2'; titel?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Angaben zur Verzahnung');
  const X = 40, W1 = 400, W2 = 160, Y = 14, Hh = 34;
  const zeilen: [string, string, string, string | null][] = [
    ['Modul', 'm_n', String(t.m).replace('.', ','), 'm'],
    ['Zähnezahl', 'z', String(t.z), 'z'],
    ['Bezugsprofil', '', 'DIN 867', null],
    ['Verzahnungsqualität, Toleranzfeld', '', t.q, 'q'],
    ['Achsabstand im Gehäuse', 'a', t.a, 'a'],
    ['Gegenrad: Sachnummer', '', t.sach ?? '25564', null],
    ['Gegenrad: Zähnezahl', 'z', String(t.z2), 'z2'],
  ];
  rect(s, X, Y, W1 + W2, Hh, '#f0f2f5', 1.4);
  txt(s, X + 10, Y + 23, 'Geradverzahnung (aussen) für Stirnrad', { 'font-size': 18, 'font-weight': 700 });
  rect(s, X, Y + Hh, W1, Hh, '#fff', 1.2); rect(s, X + W1, Y + Hh, W2, Hh, '#fff', 1.2);
  txt(s, X + 10, Y + Hh + 23, 'Angaben', { 'font-size': 17 }); txt(s, X + W1 + 10, Y + Hh + 23, 'Beispiel', { 'font-size': 17 });
  zeilen.forEach(([a, sym, w, key], i) => {
    const y = Y + Hh * (i + 2);
    const hv = key && o.hervor === key;
    rect(s, X, y, W1, Hh, hv ? '#fff1e6' : '#fff', 1.2); rect(s, X + W1, y, W2, Hh, hv ? '#fff1e6' : '#fff', 1.2);
    txt(s, X + 10, y + 23, a, { 'font-size': 17 });
    if (sym) txt(s, X + W1 - 14, y + 23, sym, { 'font-size': 17, 'text-anchor': 'end', 'font-style': 'italic' });
    const frag = key && o.frage === key;
    txt(s, X + W1 + 10, y + 23, frag ? '?' : w, { 'font-size': 17, fill: frag ? C.V : hv ? C.V : C.INK, 'font-weight': frag || hv ? 700 : 400 });
  });
  return s;
}

// ---------------------------------------------------------------- Verzahnungsqualität (Balken wie Buch)
export const ANWENDUNG: [string, number, number][] = [
  ['Lehren', 2, 4], ['Messgeräte', 5, 7], ['Kraftfahrzeuge', 5, 9], ['Werkzeugmaschinen', 5, 10], ['Landmaschinen', 6, 12], ['Hebe- und Fördermaschinen', 7, 12],
];
export const HERSTELLUNG: [string, number, number][] = [
  ['honen', 1, 6], ['schleifen', 2, 8], ['schaben', 5, 8], ['walzfräsen, walzstossen', 5, 10], ['formfräsen, formstossen', 7, 12], ['stanzen, pressen, sintern', 8, 12],
];

/** Balkenbild Verzahnungsqualität 1–12. art: Anwendung oder Herstellung. markiere: senkrechte Linie bei Qualität q. */
export function qualitaet(art: 'anwendung' | 'herstellung', o: { hervor?: string; markiere?: number; titel?: string } = {}): S {
  const rows = art === 'anwendung' ? ANWENDUNG : HERSTELLUNG;
  const s = blatt(350, o.titel ?? (art === 'anwendung' ? 'Verzahnungsqualität nach Anwendung' : 'Verzahnungsqualität nach Herstellungsverfahren'));
  const X = 20, W = 600, cw = W / 12, Y = 50, H = 42;
  txt(s, X, 30, 'Verzahnungsqualität', { 'font-size': 18, 'font-weight': 700 });
  for (let q = 1; q <= 12; q++) {
    rect(s, X + (q - 1) * cw, Y, cw, 30, q === o.markiere ? '#ffe2cc' : '#f0f2f5', 1);
    txt(s, X + (q - 0.5) * cw, Y + 22, String(q), { 'font-size': 18, 'text-anchor': 'middle' });
  }
  const worte: SVGTextElement[] = [];
  rows.forEach(([n, a, b], i) => {
    const y = Y + 36 + i * H, hv = o.hervor === n;
    rect(s, X + (a - 1) * cw, y, (b - a + 1) * cw, H - 6, hv ? '#ffe2cc' : '#e8eef6', hv ? 2 : 1.2);
    worte.push(txt(s, X + (a - 1) * cw + 8, y + 25, n, { 'font-size': 18, 'font-weight': hv ? 700 : 400, 'paint-order': 'stroke', stroke: hv ? '#ffe2cc' : '#e8eef6', 'stroke-width': 6, 'stroke-linejoin': 'round' }));
  });
  if (o.markiere) {
    const x = X + (o.markiere - 0.5) * cw;
    L(s, x, Y + 30, x, Y + 36 + rows.length * H, 2.4, '6 4', C.V);
    worte.forEach((t) => s.append(t)); // Wörter über der Linie, Linie dahinter unterbrochen
  }
  return s;
}
