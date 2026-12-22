// Bausteine für die Bild-Erklärungen der Parallelschaltung: Zusätze zum Schaltplan aus bilder.ts (Zweig markieren,
// Plus- und Minus-Seite, Stromweg, Aufbau Zweig für Zweig) und Balkenbilder für die Kontrolle.
// Farben: Spannung blau, Teilstrom magenta, Gesamtstrom grün. Orange = Plus-Seite, hellblau = Minus-Seite.
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt, parseZahl } from '../../../core/zahl';
import { parallel, type Zweig } from './bilder';

// Geometrie wie in bilder.ts (parallel)
const XQ = 60, XA = 150, XB = 400, Y0 = 80, DY = 74;
export const PLUS = '#ffd2a8', MINUS = '#c6dcf6', WEG = '#f7b9d2', AN = '#fff3bf';

const num = (e: Element, a: string) => Number(e.getAttribute(a));
/** Anzahl Zweige und Lage der unteren Leitung aus dem Bild lesen. */
function lage(s: SVGSVGElement) {
  const li = Array.from(s.querySelectorAll('line'));
  const links = li.find((e) => num(e, 'x1') === XA && num(e, 'x2') === XA && num(e, 'y1') === Y0);
  const rechts = li.find((e) => num(e, 'x1') === XB && num(e, 'x2') === XB)!;
  const yb = num(rechts, 'y2'), yn = links ? num(links, 'y2') : Y0;
  return { links, yb, yn, ym: (Y0 + yb) / 2 };
}
/** Element hinter die Zeichnung legen (direkt nach dem weissen Blatt). */
export const hinten = (s: SVGSVGElement, e: Element) => s.insertBefore(e, s.children[2] ?? null);
export const band = (d: string, farbe: string, w = 13) => el('path', { d, fill: 'none', stroke: farbe, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });

/** Diese Zweige sind jetzt dran: gelb hinterlegt (0 = oberster). */
export const zweig = (b: Bild, ...ks: number[]): Bild => dazu(b, (s) => ks.forEach((k) =>
  hinten(s, el('rect', { x: XA - 4, y: Y0 + k * DY - 35, width: XB - XA + 8, height: 71, rx: 8, fill: AN }))));

/** Plus-Seite orange, Minus-Seite hellblau: zeigt, dass jeder Zweig an derselben Spannung liegt. */
export const seiten = (b: Bild): Bild => dazu(b, (s) => {
  const { yb, yn, ym } = lage(s);
  hinten(s, band(`M${XQ},${ym - 30}V${Y0}H${XA}V${yn}`, PLUS));
  hinten(s, band(`M${XQ},${ym + 30}V${yb}H${XB}V${Y0}`, MINUS));
});

/** Stromweg von + durch Zweig k zurück zu −. */
export const weg = (b: Bild, ...ks: number[]): Bild => dazu(b, (s) => {
  const { yb, ym } = lage(s);
  ks.forEach((k) => hinten(s, band(`M${XQ},${ym - 30}V${Y0}H${XA}V${Y0 + k * DY}H${XB}V${yb}H${XQ}V${ym + 30}`, WEG, 11)));
});

/** Knoten links und rechts hervorheben. */
export const knotenAn = (b: Bild): Bild => dazu(b, (s) => {
  const { yn } = lage(s);
  for (const x of [XA, XB]) hinten(s, band(`M${x},${Y0}V${yn}`, '#ffd84d', 15));
  txt(s, XA + 1, yn + 26, 'Knoten', { 'text-anchor': 'end', 'font-weight': 600, 'font-size': 15 });
});

/** Schaltplan erst mit den obersten n Zweigen zeigen (0 = nur Quelle und die zwei Leitungen). Als letzten Schritt anwenden. */
export const bisZweig = (b: Bild, n: number): Bild => dazu(b, (s) => {
  const { links, yn } = lage(s), alle = Math.round((yn - Y0) / DY) + 1;
  for (const e of Array.from(s.children)) {
    const t = e.tagName;
    if (t === 'defs' || t === 'g' || t === 'path' || e.getAttribute('width') === '640') continue;
    const xs = t === 'line' ? [num(e, 'x1'), num(e, 'x2')] : t === 'circle' ? [num(e, 'cx')] : [num(e, 'x')];
    const ys = t === 'line' ? [num(e, 'y1'), num(e, 'y2')] : t === 'circle' ? [num(e, 'cy')] : [num(e, 'y')];
    if (e === links || !xs.every((x) => x >= XA - 5 && x <= XB + 2)) continue;
    for (let k = n; k < alle; k++) if (ys.every((y) => Math.abs(y - Y0 - k * DY) <= 37)) e.remove();
    if (n === 1 && t === 'circle' && e.getAttribute('r') === '3.5') e.remove();
  }
  if (n === 0) links?.remove();
  else links?.setAttribute('y2', String(Y0 + (n - 1) * DY));
});

/** Plan mit einem einzigen Zweig (gleich hoch wie mit zwei Zweigen, damit die Quelle Platz hat). */
export const einer = (z: Zweig, o: { U?: string; I?: string } = {}): Bild =>
  bisZweig(() => parallel([z, { name: '' }], { U: o.U, I: o.I, titel: 'Schaltung mit einem Widerstand' }), 1);

/** Ersatzschaltung: ein einziger Widerstand statt aller Zweige. */
export const ersatz = (wert: string, o: { U?: string; I?: string; name?: string } = {}): Bild => () =>
  einer({ name: o.name ?? 'R', wert }, o)();

/** Rechenzeilen unter dem Bild. RZ: letzte Zeile ist das Resultat. */
export const Z = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z);
export const RZ = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });

/** Balken: [Name, Zahl, Text]. */
export type Balken = [name: string, wert: number, text: string];
const BX = 118, BW = 350, BH = 26, BZ = 44;
const zeile = (s: SVGSVGElement, y: number, x: number, w: number, [n, , t]: Balken, farbe: string, hell = false) => {
  txt(s, BX - 12, y + 20, n, { 'text-anchor': 'end', 'font-size': 20, 'font-weight': 600, fill: farbe });
  s.append(el('rect', { x, y, width: Math.max(w, 2), height: BH, rx: 2, fill: farbe, 'fill-opacity': hell ? 0.4 : 0.8, stroke: farbe, 'stroke-width': 1.5 }));
  txt(s, x + Math.max(w, 2) + 10, y + 20, t, { 'font-size': 20, fill: farbe, 'font-weight': 600 });
};

/** Grössen vergleichen: alle Balken beginnen links. Kräftig = darauf kommt es an (Standard: der letzte, das Resultat). */
export const vergleich = (b: Balken[], farbe: string = C.STAHLRAND, titel = 'Vergleich', stark = b.length - 1): Bild => () => {
  const s = blatt(20 + b.length * BZ + 6, titel), max = Math.max(...b.map((x) => x[1]));
  b.forEach((x, i) => zeile(s, 16 + i * BZ, BX, (x[1] / max) * BW, x, farbe, i !== stark));
  return s;
};

/** Teile zusammenzählen: Jeder Balken beginnt, wo der vorige aufhört. Unten die Summe. */
export const summe = (teile: Balken[], ganz: Balken, o: { teil?: string; ganz?: string; titel?: string } = {}): Bild => () => {
  const s = blatt(24 + (teile.length + 1) * BZ + 6, o.titel ?? 'Summe'), tot = teile.reduce((a, x) => a + x[1], 0);
  let x = 0;
  teile.forEach((t, i) => {
    const w = (t[1] / tot) * BW;
    zeile(s, 16 + i * BZ, BX + x, w, t, o.teil ?? C.F, true);
    x += w;
    if (i < teile.length - 1) line(s, BX + x, 16 + i * BZ + BH, BX + x, 16 + (i + 1) * BZ, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  });
  const y = 16 + teile.length * BZ;
  line(s, BX + BW, y - BZ + BH, BX + BW, y + 4, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  zeile(s, y + 4, BX, BW, ganz, o.ganz ?? C.M);
  return s;
};

/** Knotenregel als Bild: oben alle zufliessenden, unten alle abfliessenden Ströme. Beide Reihen sind gleich lang. */
export const bilanz = (zu: Balken[], ab: Balken[]): Bild => () => {
  const s = blatt(60 + (zu.length + ab.length) * BZ + 40, 'Bilanz am Knoten');
  const tot = Math.max(...[zu, ab].map((r) => r.reduce((a, x) => a + x[1], 0)));
  let y = 10;
  ([['fliesst zu', zu, C.F], ['fliesst ab', ab, C.R]] as [string, Balken[], string][]).forEach(([t, r, farbe]) => {
    txt(s, BX, y + 16, t, { 'font-size': 19, 'font-weight': 600, fill: farbe });
    y += 26;
    let x = 0;
    r.forEach((b) => { const w = (b[1] / tot) * BW; zeile(s, y, BX + x, w, b, farbe, true); x += w; y += BZ - 8; });
    y += 8;
  });
  line(s, BX + BW, 10, BX + BW, y - 4, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  return s;
};

/** Gerundeter Anzeigewert als Zahl, für ehrliche Kontrollen. */
export const rd = (x: number, d?: number) => parseZahl(fmt(x, d));
/** «=» wenn die gezeigten Zahlen genau aufgehen, sonst «≈». */
export const gl = (gerechnet: number, soll: number) => (Math.abs(gerechnet - soll) <= 1e-6 * Math.max(1e-9, Math.abs(soll)) ? '=' : '≈');
/** Nachkommastellen, mit denen die gezeigten Teile zur gezeigten Summe passen. undefined = normale Rundung. */
export const stellen = (xs: number[], ganz = xs.reduce((a, x) => a + x, 0)): number | undefined => {
  const reihe = [undefined, 2, 3, 4], ok = reihe.findIndex((d) => fmt(xs.reduce((a, x) => a + rd(x, d), 0)) === fmt(ganz));
  return ok < 0 ? 4 : reihe[ok];
};
/** «2 A + 1,5 A + 0,5 A» mit den passenden Stellen. */
export function plus(xs: number[], einheit: string): { teile: string } {
  const d = stellen(xs);
  return { teile: xs.map((x) => `${fmt(x, d)} ${einheit}`).join(' + ') };
}

// Kurze Schreibweisen mit Einheit
export const A = (x: number, d?: number) => `${fmt(x, d)} A`;
export const mA = (x: number, d?: number) => `${fmt(x, d)} mA`;
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
export const om = (x: number, d?: number) => `${fmt(x, d)} Ω`;
/** Balkenfarben: Teilstrom, Gesamtstrom, Widerstand/Leitwert, Summe von Kehrwerten. */
export const FT = '#c2185b', FG = '#2e7d4f', FR = '#2b4c7e', FK = '#18212b';

/** Feld gelb hinterlegen (Bildeinheiten). */
export const feld = (b: Bild, ...r: [x: number, y: number, w: number, h: number][]): Bild => dazu(b, (s) => r.forEach(([x, y, w, h]) =>
  hinten(s, el('rect', { x, y, width: w, height: h, rx: 8, fill: AN }))));
/** Kreis um eine Stelle: «hier hinschauen». */
export const ring = (b: Bild, x: number, y: number, r = 17): Bild => dazu(b, (s) => { s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#e08a00', 'stroke-width': 3.5 })); });
/** Plus- und Minus-Leitung waagrecht einfärben (bezug und zweiQuellen aus bilder-abe.ts). */
export const leitungen = (b: Bild, x1: number, x2: number, yPlus: number, yMinus: number): Bild => dazu(b, (s) => {
  hinten(s, band(`M${x1},${yPlus}H${x2}`, PLUS));
  hinten(s, band(`M${x1},${yMinus}H${x2}`, MINUS));
});
