// Bilder für «Wellen und Achsen» (eigene Motive, vereinfacht).
// Farben: Kräfte magenta, Längen blau, Drehmoment grün, Geschwindigkeit orange.
import { C, blatt, gross, boden, el, kraft, line, massH, mittellinie, moment, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const STAHL = C.STAHL, RAND = C.STAHLRAND;
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = STAHL, rx = 0) =>
  s.append(el('rect', { x, y, width: w, height: h, rx, fill, stroke: RAND, 'stroke-width': 1.4 }));
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 15, fill: C.GRAU, ...o });
const nummer = (s: S, n: string, x: number, y: number, zx: number, zy: number) => {
  line(s, x, y, zx, zy, { stroke: C.INK, 'stroke-width': 1.2 });
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, n, { 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 600 });
};
/** Lager als Block mit Kreuz (vereinfacht) */
const lager = (s: S, x: number, y: number, h = 30) => {
  rect(s, x - 14, y - h / 2, 28, h, '#e6e9ee', 3);
  line(s, x - 14, y - h / 2, x + 14, y + h / 2, { stroke: '#888' });
  line(s, x + 14, y - h / 2, x - 14, y + h / 2, { stroke: '#888' });
};
const rad = (s: S, x: number, y: number, r: number, w = 18, fill = '#555') => rect(s, x - w / 2, y - r, w, 2 * r, fill, 3);

export type Szene = 'welle' | 'fest' | 'umlauf';

/** Drei Situationen: Antriebswelle, feststehende Achse (Rad dreht lose), umlaufende Achse (Radsatz). */
export function szene(typ: Szene, o: { nr?: string } = {}): S {
  const s = blatt(250, 'Welches Bauteil ist das?');
  const y = 120;
  if (typ === 'welle') {
    rect(s, 40, y - 45, 110, 90, '#d5dbe3', 6);
    notiz(s, 95, y + 6, 'Motor', { 'text-anchor': 'middle', fill: C.INK });
    rect(s, 150, y - 10, 380, 20);
    [230, 450].forEach((x) => lager(s, x, y, 40));
    rect(s, 520, y - 70, 30, 140, '#c8d3df', 4);
    notiz(s, 535, y + 95, 'Riemenscheibe', { 'text-anchor': 'middle' });
    moment(s, 330, y, 34, true);
    txt(s, 330, y - 44, 'M', { fill: C.M, 'font-weight': 600, 'text-anchor': 'middle' });
  } else if (typ === 'fest') {
    // Gabel, Achse eingespannt, Rad dreht lose
    s.append(el('polygon', { points: `200,30 230,30 230,${y} 200,${y}`, fill: C.GESTELL, stroke: '#555' }));
    s.append(el('polygon', { points: `410,30 440,30 440,${y} 410,${y}`, fill: C.GESTELL, stroke: '#555' }));
    rect(s, 170, y - 8, 300, 16);
    rad(s, 320, y, 80, 60, '#666');
    rect(s, 300, y - 14, 40, 28, '#e6e9ee', 3);
    notiz(s, 320, 232, 'Rad dreht lose, das blaue Teil steht still', { 'text-anchor': 'middle' });
    [185, 455].forEach((x) => s.append(el('circle', { cx: x, cy: y, r: 9, fill: '#888', stroke: '#444' })));
  } else {
    rect(s, 80, y - 10, 480, 20);
    rad(s, 150, y, 70, 22);
    rad(s, 490, y, 70, 22);
    [100, 540].forEach((x) => lager(s, x, y, 34));
    kraft(s, 100, y - 90, 100, y - 22, 'F', 110, y - 70, { 'font-size': 20 });
    kraft(s, 540, y - 90, 540, y - 22, 'F', 550, y - 70, { 'font-size': 20 });
    notiz(s, 320, 232, 'Räder fest aufgepresst, alles dreht mit', { 'text-anchor': 'middle', 'font-size': 19 });
  }
  mittellinie(s, 20, y, 620, y);
  if (o.nr) txt(s, 20, 30, o.nr, { 'font-size': 18, 'font-weight': 600 });
  return gross(s);
}

/** Kraft-Zeit-Verlauf für Belastungsfall I, II oder III. */
export function lastfall(fall: 1 | 2 | 3, titel = 'Kraft über der Zeit'): S {
  const s = blatt(230, titel);
  const x0 = 60, y0 = 120, W = 520, A = 70;
  line(s, x0, 20, x0, 215, { stroke: C.INK, 'stroke-width': 1.4 });
  line(s, x0, y0, x0 + W + 20, y0, { stroke: C.INK, 'stroke-width': 1.4 });
  txt(s, x0 - 12, 32, 'F', { 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  txt(s, x0 + W + 18, y0 + 22, 't', { 'text-anchor': 'end' });
  const pts: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200, x = x0 + t * W;
    let f = 0;
    if (fall === 1) f = t < 0.12 ? (t / 0.12) * A : A;
    else if (fall === 2) f = (A / 2) * (1 - Math.cos(t * Math.PI * 8));
    else f = A * Math.sin(t * Math.PI * 8);
    pts.push(`${x.toFixed(1)},${(y0 - f).toFixed(1)}`);
  }
  s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 3 }));
  return gross(s);
}

export type Kerbe = 'riss' | 'rille' | 'scharf' | 'rund' | 'glatt';
export const KERBE_NAME: Record<Kerbe, string> = {
  riss: 'feiner Anriss', rille: 'scharfe V-Rille', scharf: 'Einstich, scharfkantig', rund: 'Einstich, ausgerundet', glatt: 'glatte Welle',
};
/** Vier Wellenstücke mit verschiedenen Einstichen, beschriftet mit Buchstaben. */
export function kerben(reihe: Kerbe[], buchstaben = ['A', 'B', 'C', 'D']): S {
  const s = blatt(220, 'Vier Einstiche im Vergleich');
  reihe.forEach((k, i) => {
    const x = 30 + i * 152, y = 70, w = 130, h = 80, m = x + w / 2;
    rect(s, x, y, w, h);
    const top = (d: string) => s.append(el('path', { d, fill: '#fff', stroke: RAND, 'stroke-width': 1.4 }));
    if (k === 'rille') { top(`M${m - 14},${y} L${m},${y + 20} L${m + 14},${y} Z`); top(`M${m - 14},${y + h} L${m},${y + h - 20} L${m + 14},${y + h} Z`); }
    if (k === 'scharf') { top(`M${m - 12},${y} L${m - 12},${y + 18} L${m + 12},${y + 18} L${m + 12},${y} Z`); top(`M${m - 12},${y + h} L${m - 12},${y + h - 18} L${m + 12},${y + h - 18} L${m + 12},${y + h} Z`); }
    if (k === 'rund') { top(`M${m - 18},${y} Q${m - 18},${y + 18} ${m},${y + 18} Q${m + 18},${y + 18} ${m + 18},${y} Z`); top(`M${m - 18},${y + h} Q${m - 18},${y + h - 18} ${m},${y + h - 18} Q${m + 18},${y + h - 18} ${m + 18},${y + h} Z`); }
    if (k === 'riss') { line(s, m, y, m + 2, y + 16, { stroke: C.INK, 'stroke-width': 1.4 }); line(s, m, y + h, m - 2, y + h - 16, { stroke: C.INK, 'stroke-width': 1.4 }); }
    mittellinie(s, x - 6, y + h / 2, x + w + 6, y + h / 2);
    txt(s, m, y + h + 34, buchstaben[i], { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600 });
  });
  return gross(s);
}

/** Gelenkwelle zwischen zwei nicht fluchtenden Wellen, optional mit Teleskopstück. */
export function gelenkwelle(o: { teleskop?: boolean; winkel?: string } = {}): S {
  const s = blatt(256, 'Gelenkwelle');
  rect(s, 20, 70, 120, 26);
  notiz(s, 30, 60, 'Getriebe');
  const g1 = { x: 150, y: 83 }, g2 = { x: 470, y: 160 };
  s.append(el('circle', { cx: g1.x, cy: g1.y, r: 14, fill: '#e6e9ee', stroke: RAND, 'stroke-width': 1.4 }));
  s.append(el('circle', { cx: g2.x, cy: g2.y, r: 14, fill: '#e6e9ee', stroke: RAND, 'stroke-width': 1.4 }));
  const dx = g2.x - g1.x, dy = g2.y - g1.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const P = (t: number) => [g1.x + ux * t, g1.y + uy * t];
  const a = P(16), b = P(L - 16), mid = P(L / 2);
  line(s, a[0], a[1], b[0], b[1], { stroke: RAND, 'stroke-width': 14, 'stroke-linecap': 'round' });
  line(s, a[0], a[1], b[0], b[1], { stroke: STAHL, 'stroke-width': 10, 'stroke-linecap': 'round' });
  if (o.teleskop) {
    const c = P(L / 2 - 40), d = P(L / 2 + 40);
    line(s, c[0], c[1], d[0], d[1], { stroke: RAND, 'stroke-width': 22 });
    line(s, c[0], c[1], d[0], d[1], { stroke: '#c8d3df', 'stroke-width': 18 });
    txt(s, mid[0] + 10, mid[1] - 26, 'Teleskopstück', { fill: C.L, 'font-size': 15 });
  }
  rect(s, 484, 147, 130, 26);
  notiz(s, 626, 208, 'Hinterachse', { 'text-anchor': 'end' });
  notiz(s, 626, 236, 'federt ein und aus', { 'text-anchor': 'end' });
  txt(s, 600, 138, '↕', { 'font-size': 26, fill: C.GRAU });
  if (o.winkel) txt(s, 300, 60, o.winkel, { fill: C.L });
  return gross(s);
}

/** Vollwelle und Hohlwelle im Querschnitt. */
export function querschnitte(o: { D: string; d: string }): S {
  const s = blatt(240, 'Vollwelle und Hohlwelle im Querschnitt');
  const r = 80, cy = 120;
  s.append(el('circle', { cx: 170, cy, r, fill: STAHL, stroke: RAND, 'stroke-width': 1.6 }));
  s.append(el('circle', { cx: 450, cy, r, fill: STAHL, stroke: RAND, 'stroke-width': 1.6 }));
  s.append(el('circle', { cx: 450, cy, r: r * 0.55, fill: '#fff', stroke: RAND, 'stroke-width': 1.6 }));
  massH(s, 90, 250, 225, o.D, cy, cy);
  massH(s, 450 - r * 0.55, 450 + r * 0.55, cy + 6, o.d, cy, cy);
  massH(s, 370, 530, 225, o.D, cy, cy);
  notiz(s, 170, 25, 'Vollwelle', { 'text-anchor': 'middle', fill: C.INK });
  notiz(s, 450, 25, 'Hohlwelle', { 'text-anchor': 'middle', fill: C.INK });
  return gross(s);
}

/** Abgesetzte Welle mit Stirnzapfen, Halszapfen und Lagern; Nummern 1–3. */
export function zapfenWelle(): S {
  const s = blatt(220, 'Zapfen an einer Welle');
  const y = 110;
  rect(s, 30, y - 18, 90, 36);
  rect(s, 120, y - 30, 260, 60);
  rect(s, 380, y - 18, 110, 36);
  rect(s, 490, y - 12, 120, 24);
  lager(s, 75, y, 56);
  lager(s, 435, y, 56);
  mittellinie(s, 15, y, 625, y);
  nummer(s, '1', 75, 30, 75, y - 30);
  nummer(s, '2', 435, 30, 435, y - 30);
  nummer(s, '3', 560, 190, 560, y + 12);
  notiz(s, 250, y + 6, 'Wellenmitte', { 'text-anchor': 'middle', fill: C.INK });
  return gross(s);
}

/** Welle in Fest- und Loslager mit Wärmedehnung. */
export function festLos(o: { L?: string; dl?: string; Fax?: string; zweiFest?: boolean } = {}): S {
  const s = blatt(250, o.zweiFest ? 'Welle mit zwei Festlagern' : 'Fest- und Loslager');
  const y = 110, A = 120, B = 500;
  rect(s, 60, y - 14, 520, 28);
  // Festlager: Lager mit beidseitigen Anschlägen
  lager(s, A, y, 50);
  for (const x of o.zweiFest ? [A, B] : [A]) {
    rect(s, x - 22, y - 30, 6, 60, '#888');
    rect(s, x + 16, y - 30, 6, 60, '#888');
  }
  lager(s, B, y, 50);
  boden(s, A - 40, y + 30, 80, 14);
  boden(s, B - 40, y + 30, 80, 14);
  notiz(s, A, y + 70, 'Festlager', { 'text-anchor': 'middle', fill: C.INK });
  notiz(s, B, y + 70, o.zweiFest ? 'Festlager' : 'Loslager', { 'text-anchor': 'middle', fill: C.INK });
  if (!o.zweiFest) txt(s, B + 40, y - 30, '↔', { 'font-size': 22, fill: C.L });
  if (o.Fax) kraft(s, 20, y, 58, y, o.Fax, 10, y - 16);
  if (o.L) massH(s, A, B, 40, o.L, y - 30, y - 30);
  if (o.dl) txt(s, B + 30, y - 70, o.dl, { fill: C.L });
  mittellinie(s, 40, y, 600, y);
  return gross(s);
}

/** Kurbelwelle vereinfacht mit Nummern: 1 Wellenzapfen, 2 Wange, 3 Kurbelzapfen. */
export function kurbelwelle(): S {
  const s = blatt(240, 'Kurbelwelle (vereinfacht)');
  const y = 140;
  rect(s, 30, y - 14, 130, 28);
  rect(s, 160, y - 80, 22, 110);
  rect(s, 182, y - 80, 120, 28);
  rect(s, 302, y - 80, 22, 110);
  rect(s, 324, y - 14, 130, 28);
  rect(s, 454, y - 80, 22, 110);
  rect(s, 476, y - 80, 120, 28);
  mittellinie(s, 15, y, 625, y);
  mittellinie(s, 170, y - 66, 470, y - 66);
  nummer(s, '1', 90, 210, 90, y + 14);
  nummer(s, '2', 171, 30, 171, y - 80);
  nummer(s, '3', 242, 30, 242, y - 80);
  return gross(s);
}
