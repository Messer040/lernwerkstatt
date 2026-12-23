// Bilder nur für die Bild-Erklärung «Dämpfungselemente»: Energiefluss, Funktionen, Beanspruchung von Gummi, Kolben über Bohrungen,
// Kraft über Weg, Balken. Eigene Motive. Darstellung (Gummi dunkel mit Kreuzschraffur, Öl gelb, Gas hellblau) wie bilder.ts, nach Machine World 4.9.
import { C, blatt, el, kraft, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { ring } from '../../zeichnung/passungen/erklaerung-bilder';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const OEL = '#f8d58c', PLATTE = '#cfd6de', BLANK = '#e6ebf1', GELB = '#fff8dc', RAND = '#e0b400', ROT = '#d32f2f';

const bild = (h: number, titel: string, z: (s: S) => void): Bild => () => {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  s.querySelector('defs')!.append(el('pattern', { id: `${id}Gu`, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
    el('rect', { width: 10, height: 10, fill: '#7b8087' }), el('path', { d: 'M5,0V10M0,5H10', stroke: '#23282f', 'stroke-width': 1 })));
  z(s);
  return s;
};
const gu = (s: S) => `url(#${s.getAttribute('data-mid')}Gu)`;
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.8, ...o }));
const pfad = (s: S, d: string, fill: string, o: A = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round', ...o }));
const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 19, 'text-anchor': 'middle', ...o });
const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, f: 'V' | 'F' | 'D' | 'M' = 'V') => line(s, x1, y1, x2, y2, { stroke: f === 'D' ? C.INK : C[f], 'stroke-width': 3, 'marker-end': ref(s, f) });
const karte = (s: S, x: number, w: number, h: number, an: boolean) => s.append(el('rect', { x, y: 6, width: w, height: h, rx: 8, fill: an ? GELB : '#fff', stroke: an ? RAND : '#d5dae1', 'stroke-width': an ? 3 : 1.5 }));

export { ring };
/** Gelber Rahmen um einen Teil des Bildes. */
export const feld = (b: Bild, x: number, y: number, w: number, h: number): Bild => dazu(b, (s) => s.append(el('rect', { x, y, width: w, height: h, rx: 8, fill: 'none', stroke: RAND, 'stroke-width': 3.5 })));

/** Wohin geht die Energie? Zeile 0: speichern, Zeile 1: in Wärme wandeln. */
export const energie = (gelb?: 0 | 1, namen: [string, string] = ['Stahlfeder', 'Dämpfer']): Bild => bild(230, 'Weg der Energie', (s) => {
  [0, 1].forEach((i) => {
    const y = 14 + i * 108, an = gelb === i;
    s.append(el('rect', { x: 8, y: y - 6, width: 624, height: 96, rx: 8, fill: an ? GELB : 'none', stroke: an ? RAND : 'none', 'stroke-width': 3 }));
    const k = (x: number, a: string, b: string, f: string) => { rect(s, x, y + 6, 176, 72, f, { rx: 6 }); wort(s, x + 88, y + 38, a, { 'font-weight': 600 }); wort(s, x + 88, y + 63, b, { 'font-size': 18 }); };
    k(20, 'Bewegung', 'Energie hinein', '#fff'); k(232, namen[i], i ? 'reibt oder drosselt' : 'speichert', i ? '#e3e7ec' : '#e3e7ec');
    k(446, i ? 'Wärme' : 'Bewegung', i ? 'kommt nicht zurück' : 'kommt zurück', i ? '#fde2cc' : '#cfe6f7');
    pfeil(s, 199, y + 42, 229, y + 42); pfeil(s, 411, y + 42, 443, y + 42);
  });
});

/** Die drei Funktionen: S Schwingung, D Bindeglied, A Anschlag. */
export const funktion = (gelb?: 'S' | 'D' | 'A'): Bild => bild(230, 'Drei Funktionen von Dämpfungselementen', (s) => {
  (['S', 'D', 'A'] as const).forEach((k, i) => {
    const x = 8 + i * 210, m = x + 102;
    karte(s, x, 204, 216, gelb === k);
    if (k === 'S') {
      rect(s, m - 60, 66, 120, 60, BLANK); for (const q of [-38, 38]) rect(s, m + q - 16, 126, 32, 24, gu(s));
      line(s, m - 90, 150, m + 90, 150, { 'stroke-width': 2.2 }); pfeil(s, m, 40, m, 20); pfeil(s, m, 40, m, 60);
    } else if (k === 'D') {
      rect(s, m - 88, 84, 60, 28, BLANK); rect(s, m + 28, 84, 60, 28, BLANK); rect(s, m - 28, 50, 14, 96, PLATTE); rect(s, m + 14, 50, 14, 96, PLATTE); rect(s, m - 14, 54, 28, 88, gu(s));
      mittellinie(s, m - 98, 98, m + 98, 98);
      s.append(el('path', { d: `M${m - 66},128 A16,34 0 0 1 ${m - 66},68`, fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }));
    } else {
      rect(s, m - 88, 74, 70, 56, BLANK); pfeil(s, m - 80, 56, m - 30, 56); pfad(s, `M${m + 60},70 L${m + 34},78 Q${m + 14},102 ${m + 34},126 L${m + 60},134z`, gu(s)); rect(s, m + 60, 52, 22, 98, PLATTE);
      line(s, m - 90, 150, m + 90, 150, { 'stroke-width': 2.2 });
    }
    wort(s, m, 182, ['schwingt dauernd', 'verbindet zwei Teile', 'Stoss am Wegende'][i], { 'font-size': 18 });
    wort(s, m, 208, ['Schwingung dämpfen', 'Bindeglied', 'Anschlag'][i], { 'font-size': 18, 'font-weight': 600 });
  });
});

/** Gummi unter Last: Druck, Schub, Zug, eingeschlossen. Gestrichelt = ohne Last. */
export type Last = 'druck' | 'schub' | 'zug' | 'zu';
export const last = (gelb?: Last, urteil = true): Bild => bild(250, 'Gummi unter Last', (s) => {
  (['druck', 'schub', 'zug', 'zu'] as const).forEach((k, i) => {
    const x = 6 + i * 158, m = x + 76, G = gu(s), gut = i < 2;
    karte(s, x, 152, 236, gelb === k);
    const strich = { fill: 'none', 'stroke-dasharray': '5 4', stroke: C.GRAU, 'stroke-width': 1.8 };
    if (k === 'druck') {
      pfad(s, `M${m - 36},104 H${m + 36} Q${m + 56},130 ${m + 36},156 H${m - 36} Q${m - 56},130 ${m - 36},104z`, G); rect(s, m - 36, 86, 72, 70, 'none', strich);
      rect(s, m - 50, 92, 100, 12, PLATTE); rect(s, m - 50, 156, 100, 12, PLATTE); kraft(s, m, 40, m, 90);
    } else if (k === 'schub') {
      pfad(s, `M${m - 14},98 H${m + 46} L${m + 26},156 H${m - 34}z`, G); rect(s, m - 34, 98, 60, 58, 'none', strich);
      rect(s, m - 34, 86, 90, 12, PLATTE); rect(s, m - 50, 156, 100, 12, PLATTE); kraft(s, m - 30, 66, m + 30, 66);
    } else if (k === 'zug') {
      pfad(s, `M${m - 34},76 H${m + 34} Q${m + 16},112 ${m + 34},148 H${m - 34} Q${m - 16},112 ${m - 34},76z`, G); rect(s, m - 34, 76, 68, 46, 'none', strich);
      rect(s, m - 50, 64, 100, 12, PLATTE); rect(s, m - 50, 148, 100, 12, PLATTE); kraft(s, m, 162, m, 190);
      pfad(s, `M${m - 26},108 l10,5 l-10,5`, '#fff', { stroke: ROT }); pfad(s, `M${m + 26},108 l-10,5 l10,5`, '#fff', { stroke: ROT });
    } else {
      pfad(s, `M${m - 56},84 V168 H${m + 56} V84 H${m + 42} V154 H${m - 42} V84z`, PLATTE); rect(s, m - 42, 108, 84, 46, G); rect(s, m - 38, 92, 76, 16, PLATTE); kraft(s, m, 40, m, 90);
    }
    wort(s, m, 212, ['Druck', 'Schub', 'Zug', 'eingeschlossen'][i], { 'font-size': 18, 'font-weight': 600 });
    if (urteil) wort(s, m, 234, ['gut', 'gut', 'reisst ein', 'wird hart'][i], { 'font-size': 18, fill: gut ? C.M : ROT });
  });
});

/** Kolben fährt über Bohrungen: drei Stellungen. n = sichtbare Stellungen, gelb = Stellung. */
export const bohrungen = (n = 3, gelb?: number): Bild => bild(200, 'Kolben überfährt die Drosselbohrungen', (s) => {
  const lo = [66, 96, 122, 144, 162], pos = [24, 80, 132];
  [0, 1, 2].forEach((i) => {
    const x = 8 + i * 210;
    karte(s, x, 204, 186, gelb === i + 1);
    if (i >= n) { wort(s, x + 102, 100, '?', { 'font-size': 26, fill: C.GRAU }); return; }
    rect(s, x + 12, 70, 176, 62, OEL); rect(s, x + 12, 58, 176, 12, PLATTE);
    for (const b of lo) {
      const offen = b > pos[i] + 24;
      rect(s, x + b - 4, 58, 8, 12, offen ? OEL : '#fff', { 'stroke-width': 1.2 });
      if (offen) line(s, x + b, 66, x + b, 34, { stroke: C.V, 'stroke-width': 2.2, 'marker-end': ref(s, 'V') });
    }
    rect(s, x + 4, 94, pos[i] - 2, 14, BLANK); rect(s, x + pos[i], 71, 20, 60, PLATTE);
    wort(s, x + 102, 156, ['5 Bohrungen offen', '3 Bohrungen offen', '1 Bohrung offen'][i], { 'font-size': 18, 'font-weight': 600 });
    wort(s, x + 102, 180, ['v gross', 'v kleiner', 'v fast 0'][i], { 'font-size': 18, fill: C.V });
  });
});

/** Bremskraft über dem Weg als Rechtecke (Fläche = Energie). Nicht massstäblich. */
export const kraftWeg = (o: { s: string; F: string; W: string; s2?: string; F2?: string }): Bild => bild(300, 'Bremskraft über dem Bremsweg', (s) => {
  const x0 = 120, y0 = 236;
  pfeil(s, x0, y0, x0, 24, 'D'); pfeil(s, x0, y0, 612, y0, 'D');
  if (o.F2) { rect(s, x0, 50, 34, y0 - 50, '#f9d7e4', { stroke: C.F }); txt(s, x0 + 46, 66, `fester Anschlag: ${o.F2}`, { 'font-size': 19, fill: C.F, 'font-weight': 600 }); txt(s, x0 + 46, 92, `Weg nur ${o.s2}`, { 'font-size': 19, fill: C.L }); }
  rect(s, x0, 172, 420, y0 - 172, o.F2 ? '#dcebdc' : '#f9d7e4', { stroke: o.F2 ? C.M : C.F });
  wort(s, x0 + 230, 212, o.W, { fill: C.V, 'font-weight': 600 });
  txt(s, x0 - 12, 180, o.F, { 'font-size': 19, 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  massH(s, x0, x0 + 420, 262, '', y0); wort(s, x0 + 210, 286, o.s, { fill: C.L, 'font-weight': 600 });
  txt(s, x0 - 12, 40, 'F', { 'font-size': 19, 'text-anchor': 'end', fill: C.F });
});

/** Ausschläge nach 0, 1, 2 … Schwingungen als Balken. zeig = beschriftete Balken, grenze = gestrichelte Linie. */
export const ausschlag = (w: number[], o: { zeig: [number, string][]; n?: number; gelb?: number; grenze?: string }): Bild => bild(280, 'Ausschlag nach jeder Schwingung', (s) => {
  const y0 = 226, h = 170, dx = Math.min(100, 580 / w.length);
  line(s, 30, y0, 630, y0, { 'stroke-width': 1.8 });
  w.forEach((v, i) => {
    const x = 36 + i * dx, hh = (v / w[0]) * h;
    if (i <= (o.n ?? w.length)) rect(s, x, y0 - hh, dx * 0.62, hh, i === o.gelb ? '#ffe27a' : '#bcd7f2'); else rect(s, x, y0 - 24, dx * 0.62, 24, '#fff', { 'stroke-dasharray': '4 4', 'stroke-width': 1 });
    wort(s, x + dx * 0.31, y0 + 24, String(i), { 'font-size': 18 });
    const z = o.zeig.find((q) => q[0] === i); if (z) wort(s, x + dx * 0.31, y0 - hh - 10, z[1], { fill: C.L, 'font-weight': 600, 'font-size': 18 });
  });
  if (o.grenze) { line(s, 30, y0 - h / 10, 630, y0 - h / 10, { stroke: ROT, 'stroke-width': 2, 'stroke-dasharray': '7 5' }); txt(s, 630, y0 - h + 10, o.grenze, { 'font-size': 19, 'text-anchor': 'end', fill: ROT }); }
  wort(s, 330, 274, 'Anzahl Schwingungen n', { 'font-size': 18, fill: C.GRAU });
});

/** Grundfläche des Gummiklotzes von oben: vorher und unter Last. */
export const grundflaeche = (o: { a: string; A?: string; a1?: string; A1?: string; verh: number }): Bild => bild(290, 'Grundfläche von oben', (s) => {
  const a = 130, b = a / Math.sqrt(o.verh);
  const q = (cx: number, w: number, n: string, t: string, F?: string) => {
    rect(s, cx - w / 2, 130 - w / 2, w, w, gu(s)); if (F) { rect(s, cx - 58, 114, 116, 32, '#fff', { 'stroke-width': 1 }); wort(s, cx, 137, F, { 'font-size': 18, 'font-weight': 600 }); }
    massH(s, cx - w / 2, cx + w / 2, 232, '', 130 + w / 2); wort(s, cx, 226, n, { fill: C.L, 'font-weight': 600 }); wort(s, cx, 270, t, { fill: C.GRAU, 'font-size': 18 });
  };
  q(170, a, o.a, 'ohne Last', o.A); if (o.a1) { q(460, b, o.a1, 'unter Last', o.A1); rect(s, 460 - a / 2, 130 - a / 2, a, a, 'none', { stroke: '#fff', 'stroke-dasharray': '6 4', 'stroke-width': 2.5 }); }
});

/** Kreisfläche mit Durchmesser und (optional) Länge als Zylinder. */
export const kreis = (o: { d: string; A?: string; s?: string }): Bild => bild(270, 'Kreisfläche', (s) => {
  const cx = o.s ? 150 : 320;
  s.append(el('circle', { cx, cy: 115, r: 82, fill: '#bcd7f2', stroke: C.INK, 'stroke-width': 2.2 }));
  mittellinie(s, cx - 100, 115, cx + 100, 115); mittellinie(s, cx, 15, cx, 215);
  massH(s, cx - 82, cx + 82, 232, '', 115); wort(s, cx, 256, o.d, { fill: C.L, 'font-weight': 600 });
  if (o.A) { rect(s, cx - 62, 82, 124, 30, '#fff', { 'stroke-width': 1 }); wort(s, cx, 104, o.A, { 'font-size': 18, 'font-weight': 600 }); };
  if (o.s) { rect(s, 330, 33, 260, 164, '#bcd7f2'); mittellinie(s, 312, 115, 608, 115); massH(s, 330, 590, 232, '', 197); wort(s, 460, 256, o.s, { fill: C.L, 'font-weight': 600 }); }
});

/** Hub und Energie als zwei Balken: gleicher Anteil verbraucht, gleicher Anteil übrig. */
export const rest = (x: number, o: { s1: string; r: string; e1: string; er: string }): Bild => bild(230, 'Hub und übrige Energie', (s) => {
  [[o.s1, o.r, 'Weg'], [o.e1, o.er, 'Energie']].forEach(([a, b, n], i) => {
    const y = 40 + i * 100, w = 520 * x;
    txt(s, 60, y - 10, n, { 'font-size': 19, 'font-weight': 600 });
    rect(s, 60, y, w, 34, i ? '#fde2cc' : '#e3e7ec'); rect(s, 60 + w, y, 520 - w, 34, i ? '#ffb27a' : '#bcd7f2');
    txt(s, 60, y + 56, a, { 'font-size': 19, fill: C.GRAU }); txt(s, 580, y + 56, b, { 'font-size': 19, 'text-anchor': 'end', 'font-weight': 600, fill: i ? C.V : C.L });
  });
});
