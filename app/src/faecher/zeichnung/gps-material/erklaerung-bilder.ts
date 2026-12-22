// Bilder nur für die Bild-Erklärung Materialbedingungen: schiefer Bolzen und schiefe Bohrung in ihrer Grenze, Prüftafel, Buchsenwand, Flächen um eine Achse.
// Alles schematisch und stark übertrieben. Darstellung wie bilder.ts (Referenz: K1020–K1025, NA S. 73).
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';

type S = SVGSVGElement;
type Pt = [number, number];
const FUELL = '#eef2f7', BREIT = 2.4, G = 20;
/** Bild auf eigenem Blatt. */
export const bild = (h: number, titel: string, mal: (s: S) => void): Bild => () => { const s = blatt(h, titel); mal(s); return s; };
/** Text 20, Farbe wählbar. */
const w = (s: S, x: number, y: number, t: string, fill: string = C.INK, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': G, fill, ...o });
const wm = (s: S, x: number, y: number, t: string, fill: string = C.INK, o: Record<string, string | number> = {}) => w(s, x, y, t, fill, { 'text-anchor': 'middle', ...o });
const poly = (s: S, p: Pt[], schnitt = false) => s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: schnitt ? ref(s, 'hat') : FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
const mass = (s: S, x1: number, y1: number, x2: number, y2: number, f: string = C.INK) => line(s, x1, y1, x2, y2, { stroke: f, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
const grenze = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.R, 'stroke-width': 2.4, 'stroke-dasharray': '9 5' });
/** Resultatzeile gelb. */
export const merk = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
/** Gelbe Fläche über Tabellenzellen oder Bildteile. */
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, rx: 4, fill: '#ffd400', 'fill-opacity': 0.3, stroke: '#e0b400', 'stroke-width': 3 }))));

/** Bolzen auf Platte in der Grenze MMVS. r = halbe Dicke; je dünner, desto schiefer darf er stehen (Grenze fest bei ±62). */
export const bolzen = (o: { r: number; gerade?: boolean; grenze?: string; dick?: string; f?: string }): Bild => bild(280, 'Bolzen in seiner Grenze', (s) => {
  const cx = 220, B = 62, yo = 60, yu = 210, k = o.gerade ? 0 : 2 * (B - o.r), u = cx - k / 2, ob = cx + k / 2;
  poly(s, [[70, yu], [370, yu], [370, 262], [70, 262]]);
  poly(s, [[u - o.r, yu], [ob - o.r, yo], [ob + o.r, yo], [u + o.r, yu]]);
  line(s, u, yu + 6, ob, yo - 6, { stroke: C.GRAU, 'stroke-dasharray': '14 4 3 4' });
  if (o.grenze) { grenze(s, cx - B, 40, cx - B, yu); grenze(s, cx + B, 40, cx + B, yu); mass(s, cx - B, 30, cx + B, 30, C.R); w(s, 400, 38, o.grenze, C.R, { 'font-weight': 700 }); line(s, cx + B, 30, 394, 30, { stroke: C.R, 'stroke-width': 1 }); }
  const ym = 164, xm = u + ((yu - ym) / (yu - yo)) * k;
  if (o.dick) { mass(s, xm - o.r, ym, xm + o.r, ym); line(s, xm + o.r, ym, 394, ym, { 'stroke-width': 1 }); w(s, 400, ym + 7, o.dick); }
  if (o.f && k > 0) { for (const x of [u, ob]) line(s, x, yo + 4, x, yo + 44, { stroke: C.V, 'stroke-width': 1.6 }); mass(s, u, yo + 34, ob, yo + 34, C.V); line(s, ob, yo + 34, 394, yo + 34, { stroke: C.V, 'stroke-width': 1 }); w(s, 400, yo + 41, o.f, C.V, { 'font-weight': 700 }); }
});
/** Schiefe oder gerade Bohrung im Deckel. Frei bleibt der gerade Raum zwischen den violetten Linien. */
export const loch = (o: { k: number; dick?: string; frei?: string }): Bild => bild(260, 'Bohrung im Deckel', (s) => {
  const cx = 220, R = 72, yo = 74, yu = 200, u = cx - o.k / 2, ob = cx + o.k / 2;
  poly(s, [[60, yo], [ob - R, yo], [u - R, yu], [60, yu]], true); poly(s, [[ob + R, yo], [380, yo], [380, yu], [u + R, yu]], true);
  line(s, ob - R, yo, ob + R, yo, { 'stroke-width': BREIT }); line(s, u - R, yu, u + R, yu, { 'stroke-width': BREIT });
  line(s, u, yu + 8, ob, yo - 8, { stroke: C.GRAU, 'stroke-dasharray': '14 4 3 4' });
  if (o.dick) { mass(s, ob - R, 44, ob + R, 44); for (const x of [ob - R, ob + R]) line(s, x, yo - 3, x, 36, { 'stroke-width': 1 }); line(s, ob + R, 44, 394, 44, { 'stroke-width': 1 }); w(s, 400, 51, o.dick); }
  if (o.frei) { const f = R - o.k / 2; for (const x of [cx - f, cx + f]) grenze(s, x, yo, x, 226); mass(s, cx - f, 220, cx + f, 220, C.R); line(s, cx + f, 220, 394, 220, { stroke: C.R, 'stroke-width': 1 }); w(s, 400, 227, o.frei, C.R, { 'font-weight': 700 }); }
});
/** Balken, der ein Mass in Stücke teilt. Breiten schematisch. */
export const teilung = (ganz: string, st: [breite: number, text: string, farbe: string][], an: number[] = []): Bild => bild(170, 'Aufteilung der Bohrung', (s) => {
  mass(s, 20, 40, 620, 40, C.L); wm(s, 320, 28, ganz, C.L, { 'font-weight': 700 });
  let x = 20; const summe = st.reduce((a, q) => a + q[0], 0);
  st.forEach(([b, t, f], i) => { const br = (b / summe) * 600; s.append(el('rect', { x, y: 60, width: br, height: 54, fill: an.includes(i) ? '#ffe98a' : '#fff', stroke: f, 'stroke-width': 2.4 })); wm(s, x + br / 2, 94, t, f, { 'font-weight': 700 }); x += br; });
  wm(s, 320, 150, 'schematisch, nicht massstäblich', C.GRAU, { 'font-size': 18 });
});
/** Durchgangsschraube mit Mutter: zwei gleiche Bohrungen, gegeneinander versetzt, die Schraube sucht sich die Mitte. */
export const loseSchraube = (d: string): Bild => bild(280, 'Lose Schraube mit Mutter', (s) => {
  const cx = 220, r = 34, R = 50, e = R - r;
  for (const [y, v] of [[90, e], [140, -e]]) { poly(s, [[60, y], [cx + v - R, y], [cx + v - R, y + 50], [60, y + 50]], true); poly(s, [[cx + v + R, y], [380, y], [380, y + 50], [cx + v + R, y + 50]], true); for (const q of [y, y + 50]) line(s, cx + v - R, q, cx + v + R, q, { 'stroke-width': BREIT }); }
  poly(s, [[cx - r, 90], [cx + r, 90], [cx + r, 246], [cx - r, 246]]); poly(s, [[cx - 64, 54], [cx + 64, 54], [cx + 64, 90], [cx - 64, 90]]); poly(s, [[cx - 64, 190], [cx + 64, 190], [cx + 64, 226], [cx - 64, 226]]);
  mittellinie(s, cx, 36, cx, 264);
  w(s, 400, 80, `Schraube ${d}, lose`); w(s, 400, 122, 'Bohrung nach rechts', C.L); w(s, 400, 172, 'Bohrung nach links', C.L); w(s, 400, 218, 'Mutter');
});
/** Draufsicht: Bohrung nach links oder rechts verschoben. In der Mitte bleibt der Kreis MMVS immer frei. */
export const lochVersatz = (o: { d: string; t: string; frei?: string; stift?: boolean }): Bild => bild(280, 'Bohrung in den äussersten Lagen', (s) => {
  const cx = 190, cy = 140, R = 100, e = 20;
  for (const v of [-e, e]) { s.append(el('circle', { cx: cx + v, cy, r: R, fill: 'none', stroke: C.INK, 'stroke-width': BREIT })); s.append(el('circle', { cx: cx + v, cy, r: 4, fill: C.V })); }
  if (o.frei) s.append(el('circle', { cx, cy, r: R - e, fill: o.stift ? '#e3dcf3' : 'none', 'fill-opacity': 0.7, stroke: C.R, 'stroke-width': 2.4, 'stroke-dasharray': '9 5' }));
  mittellinie(s, cx - 134, cy, cx + 134, cy); mittellinie(s, cx, cy - 120, cx, cy + 120);
  w(s, 350, 60, `Bohrung ${o.d}`); w(s, 350, 90, 'einmal links, einmal rechts'); w(s, 350, 142, `Mitten: höchstens ${o.t} auseinander`, C.V, { 'font-size': 18 });
  if (o.frei) { w(s, 350, 196, o.stift ? 'Prüfstift passt immer' : 'bleibt immer frei', C.R); w(s, 350, 226, o.frei, C.R, { 'font-weight': 700 }); }
});
/** Grenzlehrdorn: links Gutseite (lang), rechts Ausschussseite (kurz). */
export const dorn = (gut: string, aus: string): Bild => bild(210, 'Grenzlehrdorn', (s) => {
  const y = 100;
  poly(s, [[40, y - 34], [230, y - 34], [230, y + 34], [40, y + 34]]); poly(s, [[230, y - 18], [430, y - 18], [430, y + 18], [230, y + 18]]); poly(s, [[430, y - 38], [530, y - 38], [530, y + 38], [430, y + 38]]);
  mittellinie(s, 24, y, 546, y);
  wm(s, 135, 52, 'Gutseite', C.M, { 'font-weight': 700 }); wm(s, 480, 48, 'Ausschussseite', C.F, { 'font-weight': 700 });
  wm(s, 135, 162, gut, C.L, { 'font-weight': 700 }); wm(s, 480, 166, aus, C.L, { 'font-weight': 700 }); wm(s, 135, 190, 'muss hinein', C.M); wm(s, 480, 194, 'darf nicht hinein', C.F);
});
/** Prüftafel mit Spalten; Zellen «gut»/«Ausschuss» farbig. an = Zeilen gelb. */
export const tafel = (kopf: string[], zeilen: string[][], an: number[] = []): Bild => bild(46 + zeilen.length * 40 + 16, 'Prüftafel', (s) => {
  const n = kopf.length, x0 = 10, b0 = 70, b = (620 - b0) / (n - 1), X = (i: number) => (i ? x0 + b0 + (i - 1) * b : x0), B = (i: number) => (i ? b : b0);
  [kopf, ...zeilen].forEach((z, r) => z.forEach((t, i) => {
    const y = 8 + r * 40, gelb = an.includes(r - 1);
    s.append(el('rect', { x: X(i), y, width: B(i), height: 40, fill: r === 0 ? '#dbe8f6' : gelb ? '#ffe98a' : '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
    wm(s, X(i) + B(i) / 2, y + 27, t, t === 'gut' ? C.M : t === 'Ausschuss' ? C.F : C.INK, r === 0 || i === 0 || t === 'gut' || t === 'Ausschuss' ? { 'font-weight': 700 } : {});
  }));
});
/** Leiste zwischen den Grenzen: Dicke h, Durchbiegung f (Pixel). */
export const leiste = (o: { h: number; f: number; dicke: string; eben: string; grenze: string }): Bild => bild(240, 'Leiste in der Nut', (s) => {
  const yo = 60, yu = 180, x = 50, B = 330, c = 2 * o.f, p: Pt[] = [];
  const y = (t: number) => yu - c * 2 * t * (1 - t);
  for (let i = 0; i <= 30; i++) p.push([x + (B * i) / 30, y(i / 30)]);
  poly(s, [...p, ...[...p].reverse().map(([a, b]): Pt => [a, b - o.h])]);
  grenze(s, 20, yo, 420, yo); grenze(s, 20, yu, 420, yu);
  mass(s, 412, yo, 412, yu, C.R); w(s, 426, 126, o.grenze, C.R, { 'font-weight': 700 });
  const q = 0.12; mass(s, x + B * q, y(q), x + B * q, y(q) - o.h); w(s, x + B * q + 10, y(q) - o.h / 2 + 7, o.dicke);
  if (o.f > 0) mass(s, x + B / 2, yu, x + B / 2, yu - o.f, C.V);
  wm(s, 215, 216, o.eben, C.V, { 'font-weight': 600 });
});
/** Zwei Wangen: gemeinsame Hülle (CZ) oder jede mit eigener Hülle (nur E). */
export const huellen = (gemeinsam: boolean): Bild => bild(230, 'Hüllen in zwei Bohrungen', (s) => {
  const v = gemeinsam ? 6 : 26;
  for (const [x, d] of [[90, -v], [330, v]]) {
    const m = 112 + d;
    poly(s, [[x, 40], [x + 110, 40], [x + 110, m - 36], [x, m - 36]], true); poly(s, [[x, m + 36], [x + 110, m + 36], [x + 110, 184], [x, 184]], true);
    for (const q of [x, x + 110]) line(s, q, m - 36, q, m + 36, { 'stroke-width': BREIT });
    if (!gemeinsam) for (const k of [-32, 32]) grenze(s, x - 24, m + k, x + 134, m + k);
  }
  if (gemeinsam) for (const k of [-30, 30]) grenze(s, 50, 112 + k, 480, 112 + k);
  w(s, 496, 108, gemeinsam ? 'eine Hülle' : 'zwei Hüllen', C.R, { 'font-weight': 700 }); w(s, 496, 134, gemeinsam ? 'für beide' : 'jede für sich', C.R);
  wm(s, 265, 216, gemeinsam ? 'Der gerade Bolzen geht durch' : 'Jede Bohrung gut, der Bolzen klemmt', gemeinsam ? C.M : C.F, { 'font-weight': 600 });
});
/** Stirnansicht der Buchse: Bohrung r um e nach links verschoben, Grenze r + e. */
export const wand = (o: { r: number; e: number; bohr: string; versatz: string; grenze: string; s?: string }): Bild => bild(300, 'Wand der Buchse', (s) => {
  const cx = 180, cy = 150, R = 124;
  s.append(el('circle', { cx, cy, r: R, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT }), el('circle', { cx: cx - o.e, cy, r: o.r, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }), el('circle', { cx, cy, r: o.r + o.e, fill: 'none', stroke: C.R, 'stroke-width': 2.4, 'stroke-dasharray': '9 5' }));
  mittellinie(s, cx - R - 12, cy, cx + R + 12, cy); mittellinie(s, cx, cy - R - 12, cx, cy + R + 12);
  s.append(el('circle', { cx: cx - o.e, cy, r: 4.5, fill: C.V }));
  if (o.s) line(s, cx - R, cy, cx - o.r - o.e, cy, { stroke: C.F, 'stroke-width': 6 });
  w(s, 340, 60, o.bohr); w(s, 340, 104, o.versatz, C.V); w(s, 340, 148, o.grenze, C.R); if (o.s) w(s, 340, 192, o.s, C.F, { 'font-weight': 700 });
  w(s, 340, 270, 'Versatz stark vergrössert', C.GRAU, { 'font-size': 18 });
});
/** Flächen im gleichen Abstand um A, Richtungen in Grad. */
export const flaechen = (win: number[], text: string, o: { alt?: number[]; boden?: string } = {}): Bild => bild(320, 'Flächen um die Achse A', (s) => {
  const cx = 200, cy = 150, a = 92, half = a * Math.tan(Math.PI / win.length) - 6;
  const zug = (g: number, st: Record<string, string | number>) => { const q = (g * Math.PI) / 180, c = Math.cos(q), n = -Math.sin(q); line(s, cx + a * c - half * n, cy + a * n + half * c, cx + a * c + half * n, cy + a * n - half * c, st); };
  (o.alt ?? []).forEach((g) => zug(g, { stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
  win.forEach((g) => { const q = (g * Math.PI) / 180; zug(g, { stroke: C.V, 'stroke-width': 14, opacity: 0.3 }); zug(g, { stroke: C.INK, 'stroke-width': 3 }); line(s, cx, cy, cx + a * Math.cos(q), cy - a * Math.sin(q), { stroke: C.L, 'stroke-width': 1.2 }); });
  s.append(el('circle', { cx, cy, r: 6, fill: C.F })); w(s, 350, 60, 'Achse A', C.F, { 'font-weight': 700 }); w(s, 350, 100, 'Abstand zu A gleich', C.L); w(s, 350, 140, text, C.V, { 'font-weight': 700 });
  if (o.boden) wm(s, 320, 304, o.boden);
});
/** Zone einer Fläche im Seitenblick: Sollfläche in der Mitte, t : 2 nach innen und aussen. */
export const zone = (o: { e: string; halb: string; aussen?: string }): Bild => bild(230, 'Zone einer Fläche', (s) => {
  line(s, 60, 30, 60, 190, { stroke: C.F, 'stroke-dasharray': '14 4 3 4', 'stroke-width': 2 }); w(s, 72, 46, 'Achse A', C.F);
  s.append(el('rect', { x: 340, y: 30, width: 100, height: 130, fill: C.V, opacity: 0.18 })); for (const x of [340, 440]) line(s, x, 30, x, 160, { stroke: C.V, 'stroke-width': 2 });
  line(s, 390, 24, 390, 190, { 'stroke-width': 2, 'stroke-dasharray': '14 4 3 4' });
  mass(s, 60, 118, 390, 118, C.L); wm(s, 220, 108, o.e, C.L, { 'font-weight': 700 }); mass(s, 340, 60, 390, 60, C.V); mass(s, 390, 60, 440, 60, C.V); w(s, 452, 66, `je ${o.halb}`, C.V, { 'font-weight': 700 });
  wm(s, 390, 212, 'Sollfläche', C.GRAU, { 'font-size': 18 });
  if (o.aussen) { mass(s, 60, 150, 440, 150, C.M); w(s, 452, 157, o.aussen, C.M, { 'font-weight': 700 }); }
});
/** Bohrung F8: kleinste und grösste Bohrung als Zahlenstrahl. */
export const strahl = (p: { x: number; t: string; u: string; f?: string }[], von?: string): Bild => bild(170, 'Masse auf dem Zahlenstrahl', (s) => {
  line(s, 30, 80, 610, 80, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  if (von) { const [a, b] = [p[p.length - 2].x, p[p.length - 1].x]; line(s, a, 80, b, 80, { stroke: C.V, 'stroke-width': 8, opacity: 0.5 }); wm(s, (a + b) / 2, 56, von, C.V, { 'font-weight': 700 }); }
  p.forEach((q) => { line(s, q.x, 66, q.x, 94, { stroke: q.f ?? C.L, 'stroke-width': 3 }); wm(s, q.x, 122, q.t, q.f ?? C.L, { 'font-weight': 700 }); wm(s, q.x, 148, q.u, C.GRAU, { 'font-size': 18 }); });
});
