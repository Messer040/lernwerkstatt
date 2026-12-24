// Bauteilbilder für «Bemassung» (ISO 129-1). Eigene Zeichnungen, keine Buchbilder.
// Linien wie in der Norm: Körperkanten breit, Mass- und Masshilfslinien schmal.
// Masszahlen blau (Farbe für Längen), gross genug fürs Handy (20 px auf 640 px Breite).
import { C, LB, blatt, el, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { kantenSymbol } from '../../../core/draw/werkstueck';

const FS = 20; // Schriftgrösse der Masszahlen
const KANTE = 2.6;
const DUENN = 1.1;
const LUECKE = 0; // Masshilfslinie beginnt ohne Lücke an der Kante (NA Fig. 57/1, TB S. 77)
const UEBER = 6; // und ragt etwas über die Masslinie hinaus
const FUELL = '#eef2f7';

type S = SVGSVGElement;

const linie = (s: S, x1: number, y1: number, x2: number, y2: number, w = DUENN, farbe: string = C.INK, extra: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w, ...extra }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => mittellinie(s, x1, y1, x2, y2);
const poly = (s: S, p: number[][], fill = FUELL) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
const kreis = (s: S, cx: number, cy: number, r: number, w = KANTE, fill = '#fff') =>
  s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': w }));
const zahl = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L, ...o });
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'font-size': 18, fill: C.GRAU, ...o });
const pfeile = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

/** Waagrechtes Mass auf Höhe y. Masshilfslinien von y1 (links) bzw. y2 (rechts) aus. */
export function massW(s: S, x1: number, x2: number, y: number, t: string, y1: number, y2 = y1) {
  const r = (ya: number) => (ya > y ? -1 : 1);
  linie(s, x1, y1 - r(y1) * LUECKE, x1, y - r(y1) * UEBER);
  linie(s, x2, y2 - r(y2) * LUECKE, x2, y - r(y2) * UEBER);
  linie(s, x1, y, x2, y, DUENN, C.INK, pfeile(s));
  zahl(s, (x1 + x2) / 2, y - 6, t);
}

/** Senkrechtes Mass bei x. Masshilfslinien von x1 (oben) bzw. x2 (unten) aus. Zahl von rechts lesbar. */
export function massS(s: S, y1: number, y2: number, x: number, t: string, xa1: number, xa2 = xa1) {
  const r = (xa: number) => (xa > x ? -1 : 1);
  linie(s, xa1 - r(xa1) * LUECKE, y1, x - r(xa1) * UEBER, y1);
  linie(s, xa2 - r(xa2) * LUECKE, y2, x - r(xa2) * UEBER, y2);
  linie(s, x, y1, x, y2, DUENN, C.INK, pfeile(s));
  const my = (y1 + y2) / 2;
  zahl(s, x - 7, my, t, { transform: `rotate(-90 ${x - 7} ${my})` });
}

/** Nummer im Kreis (blau), z. B. für «Welches Mass ist falsch?» */
function nummer(s: S, x: number, y: number, n: number | string) {
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
  txt(s, x, y + 6.5, String(n), { 'text-anchor': 'middle', 'font-size': 18, fill: C.L, 'font-weight': 600 });
}

// ---------- Grundregeln: Fertigmass und Hilfsmass ----------
/** Stufenplatte: Masse a, b und das Hilfsmass (a + b) in Klammern. */
export function hilfsmass(a: number, b: number): S {
  const s = blatt(250, 'Stufenplatte mit Hilfsmass');
  const L = 420, x0 = 110, xa = x0 + (L * a) / (a + b);
  poly(s, [[x0, 120], [xa, 120], [xa, 160], [x0 + L, 160], [x0 + L, 210], [x0, 210]]);
  massW(s, x0, xa, 85, String(a), 120);
  massW(s, xa, x0 + L, 85, String(b), 160);
  massW(s, x0, x0 + L, 40, `(${a + b})`, 120, 160);
  return s;
}

// ---------- Bemassungsarten ----------
export type Art = 'reihe' | 'parallel' | 'steigend' | 'koord';
/** Flachstab mit drei Bohrungen, bemasst in der gewählten Art. xs = Abstände ab der linken Kante. */
export function bemassungsart(art: Art, xs: number[]): S {
  const h = art === 'parallel' ? 300 : 260;
  const s = blatt(h, 'Bemassungsart');
  const k = 4, x0 = 90, L = 110 * k, yo = h - 120, yu = h - 40; // Höhe 20 E: Bohrungen bei Y 10
  poly(s, [[x0, yo], [x0 + L, yo], [x0 + L, yu], [x0, yu]]);
  const px = xs.map((x) => x0 + x * k), cy = (yo + yu) / 2;
  px.forEach((x) => { kreis(s, x, cy, 14); mitte(s, x, yo - 8, x, yu + 8); });
  if (art === 'reihe') {
    let prev = x0;
    xs.forEach((x, i) => { massW(s, prev, px[i], yo - 40, String(x - (i ? xs[i - 1] : 0)), i ? yo - 8 : yo); prev = px[i]; });
  } else if (art === 'parallel') {
    xs.forEach((x, i) => massW(s, x0, px[i], yo - 40 - i * 42, String(x), yo, yo - 8));
  } else if (art === 'steigend') {
    const y = yo - 40;
    linie(s, x0, yo - LUECKE, x0, y - 6);
    s.append(el('circle', { cx: x0, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': DUENN }));
    linie(s, x0 + 6, y, px[px.length - 1], y, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
    zahl(s, x0 - 4, y - 12, '0', { 'text-anchor': 'end' });
    xs.forEach((x, i) => {
      linie(s, px[i], yo - 8 - LUECKE, px[i], y - UEBER);
      if (i < xs.length - 1) s.append(el('path', { d: `M${px[i] - 9},${y - 3} L${px[i]},${y} L${px[i] - 9},${y + 3} Z`, fill: C.INK }));
      zahl(s, px[i] + 6, y - 12, String(x), { 'text-anchor': 'start', transform: `rotate(-90 ${px[i] + 6} ${y - 12})` });
    });
  } else {
    // Koordinaten: Nullpunkt links unten, Positionsnummern an den Bohrungen, Tabelle rechts
    s.append(el('circle', { cx: x0, cy: yu, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': DUENN }));
    linie(s, x0 - 7, yu, x0 + 7, yu); linie(s, x0, yu - 7, x0, yu + 7);
    px.forEach((x, i) => txt(s, x + 18, cy - 14, String(i + 1), { 'font-size': 17, fill: C.L, 'font-weight': 600 }));
    const tx = 380, ty = 24;
    const zeilen = [['Pos.', 'X', 'Y'], ...xs.map((x, i) => [String(i + 1), String(x), '10'])];
    zeilen.forEach((z, r) => z.forEach((t, c) => {
      s.append(el('rect', { x: tx + c * 70, y: ty + r * 26, width: 70, height: 26, fill: r ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, tx + c * 70 + 35, ty + r * 26 + 19, t, { 'text-anchor': 'middle', 'font-size': 18, fill: r && c ? C.L : C.INK });
    }));
  }
  return s;
}

// ---------- Fasen und Senkungen ----------
export function faseSenkung(fase: string, senk: number): S {
  const s = blatt(270, 'Fase und Senkung');
  // Welle mit Fase (links)
  const f = 14;
  poly(s, [[40, 90], [230 - f, 90], [230, 90 + f], [230, 200 - f], [230 - f, 200], [40, 200]]);
  mitte(s, 30, 145, 245, 145);
  linie(s, 230 - f, 90, 230 - f, 200, KANTE); // Fasenkante = Körperkante, breit
  // Hinweislinie zur Fase
  linie(s, 230 - f / 2, 90 + f / 2, 262, 52);
  linie(s, 262, 52, 300, 52);
  zahl(s, 300, 46, `${fase} × 45°`, { 'text-anchor': 'end' });
  // Platte im Schnitt mit Senkung (rechts)
  const cx = 480, top = 110, bot = 210, rs = 46, rb = 20;
  s.append(el('path', { d: `M370,${top} L${cx - rs},${top} L${cx - rb},${top + (rs - rb)} L${cx - rb},${bot} L370,${bot} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KANTE }));
  s.append(el('path', { d: `M610,${top} L${cx + rs},${top} L${cx + rb},${top + (rs - rb)} L${cx + rb},${bot} L610,${bot} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KANTE }));
  // Kanten hinter der Schnittebene quer über die offene Bohrung (TB S. 74): Oberseite, Ende der Senkung, Unterseite
  linie(s, cx - rs, top, cx + rs, top, KANTE);
  linie(s, cx - rb, top + (rs - rb), cx + rb, top + (rs - rb), KANTE);
  linie(s, cx - rb, bot, cx + rb, bot, KANTE);
  mitte(s, cx, top - 20, cx, bot + 14);
  linie(s, cx - rs, top - LUECKE, cx - rs, 64); linie(s, cx + rs, top - LUECKE, cx + rs, 64);
  linie(s, cx - rs, 70, cx + rs, 70, DUENN, C.INK, pfeile(s));
  zahl(s, cx, 62, `⌀${senk} × 90°`);
  notiz(s, 40, 250, 'Welle (Ansicht)');
  notiz(s, 370, 250, 'Platte (Schnitt)');
  return s;
}

// ---------- Kantenzustand (ISO 13715), vereinfacht gezeichnet ----------
export function kanten(plus: string, minus: [string, string]): S {
  const s = blatt(270, 'Kantenzustand an zwei Aussenkanten');
  const ecke = (x: number, a1: string, a3?: string) => {
    poly(s, [[x, 130], [x + 170, 130], [x + 170, 225], [x, 225]]);
    kantenSymbol(s, x + 170, 130, { a1, a3, lang: 46, farbe: C.L });
  };
  ecke(30, plus);
  // Zwei Grenzwerte: der obere Grenzwert steht oben (NA S. 228 ff.)
  ecke(340, minus[1], minus[0]);
  notiz(s, 30, 252, 'Kante 1');
  notiz(s, 340, 252, 'Kante 2');
  return s;
}

// ---------- Teilungen ----------
/** Flacheisen mit n gleichen Teilungen. text = Teilungsmass, z. B. «17 × 18 (= ?)». */
export function teilung(n: number, text: string): S {
  const s = blatt(220, 'Teilung');
  const x0 = 60, x1 = 580, yo = 120, yu = 175;
  poly(s, [[x0 - 30, yo], [x1 + 30, yo], [x1 + 30, yu], [x0 - 30, yu]]);
  const st = (x1 - x0) / n;
  const r = Math.min(9, st * 0.32);
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * st;
    kreis(s, x, (yo + yu) / 2, r, 1.8);
  }
  mitte(s, x0 - 40, (yo + yu) / 2, x1 + 40, (yo + yu) / 2);
  linie(s, x0, yo - 8 - LUECKE, x0, 64); linie(s, x0 + st, yo - 8 - LUECKE, x0 + st, 64); linie(s, x1, yo - 8 - LUECKE, x1, 64);
  linie(s, x0, 70, x1, 70, DUENN, C.INK, pfeile(s));
  linie(s, x0 + st, 66, x0 + st, 74);
  zahl(s, (x0 + x1) / 2, 62, text);
  return s;
}

/** Flansch mit n Bohrungen auf dem Teilkreis ⌀d (nur Bild, Masse in der Aufgabe). */
export function lochkreis(n: number, d: number): S {
  const s = blatt(330, 'Lochkreis');
  const cx = 250, cy = 165, R = 140, rt = 100;
  kreis(s, cx, cy, R, KANTE, FUELL);
  kreis(s, cx, cy, 40);
  s.append(el('circle', { cx, cy, r: rt, fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * rt, { zu: true }) }));
  mitte(s, cx - R - 14, cy, cx + R + 14, cy);
  mitte(s, cx, cy - R - 14, cx, cy + R + 14);
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2;
    return [cx + rt * Math.cos(a), cy + rt * Math.sin(a)];
  });
  p.forEach(([x, y]) => kreis(s, x, y, 11, 2));
  // Sehne zwischen zwei Nachbarn (blau, gestrichelt)
  linie(s, p[0][0], p[0][1], p[1][0], p[1][1], 2, C.L, { 'stroke-dasharray': '6 4' });
  // Zeichen s auf der Innenseite der Sehne, frei vom Teilkreis
  const am = Math.PI / n - Math.PI / 2, rs = rt * Math.cos(Math.PI / n) - 17;
  txt(s, cx + rs * Math.cos(am), cy + rs * Math.sin(am) + 5, 's', { 'font-size': FS, fill: C.L, 'font-style': 'italic', 'text-anchor': 'middle' });
  zahl(s, 410, 60, `Teilkreis ⌀${d}`, { 'text-anchor': 'start' });
  zahl(s, 410, 92, `${n}× gleichmässig verteilt`, { 'text-anchor': 'start', 'font-size': 17 });
  return s;
}

// ---------- Formsymbole ----------
export function formsymbole(): S {
  const s = blatt(230, 'Formsymbole');
  const w = 124;
  const feld = (i: number, sym: string, zeichne: (cx: number, cy: number) => void) => {
    const cx = 18 + i * w + w / 2;
    s.append(el('rect', { x: 18 + i * w + 4, y: 20, width: w - 8, height: 190, rx: 8, fill: '#fafbfc', stroke: '#d6d9dd' }));
    zeichne(cx, 100);
    zahl(s, cx, 192, sym, { fill: C.INK, 'font-weight': 600 });
  };
  feld(0, '⌀', (x, y) => { kreis(s, x, y, 34, KANTE, FUELL); mitte(s, x - 44, y, x + 44, y); mitte(s, x, y - 44, x, y + 44); });
  feld(1, 'R', (x, y) => s.append(el('path', { d: `M${x - 40},${y + 36} L${x - 40},${y} A40 40 0 0 1 ${x},${y - 40} L${x + 40},${y - 40}`, fill: 'none', stroke: C.INK, 'stroke-width': KANTE })));
  feld(2, '□', (x, y) => { poly(s, [[x - 32, y - 32], [x + 32, y - 32], [x + 32, y + 32], [x - 32, y + 32]]); linie(s, x - 32, y - 32, x + 32, y + 32, DUENN); linie(s, x + 32, y - 32, x - 32, y + 32, DUENN); });
  feld(3, 'S⌀', (x, y) => { kreis(s, x, y, 34, KANTE, FUELL); s.append(el('ellipse', { cx: x, cy: y, rx: 34, ry: 11, fill: 'none', stroke: C.INK, 'stroke-width': DUENN })); });
  feld(4, 'SW', (x, y) => {
    const p = Array.from({ length: 6 }, (_, i) => [x + 36 * Math.cos((i * Math.PI) / 3), y + 36 * Math.sin((i * Math.PI) / 3)]);
    poly(s, p);
  });
  return s;
}

// ---------- Lochplatte: funktionsgerecht ----------
export function lochplatte(abst: string): S {
  const s = blatt(248, 'Lochplatte');
  poly(s, [[90, 110], [550, 110], [550, 200], [90, 200]]);
  [200, 440].forEach((x) => { kreis(s, x, 155, 16); mitte(s, x, 92, x, 218); });
  massW(s, 200, 440, 60, abst, 92);
  notiz(s, 90, 238, 'Gegenstück: zwei Zylinderstifte im gleichen Abstand');
  return s;
}

// ---------- Blechwinkel ----------
export function blechwinkel(a: number, b: number, t: number, R: number): S {
  const s = blatt(330, 'Blechwinkel');
  const k = 3.2, x0 = 150, y0 = 270; // Aussenecke (unten links)
  const A = a * k, B = b * k, T = Math.max(t * k, 10), Ri = R * k;
  const Ra = Ri + T;
  // Aussenkontur und Innenkontur (90°-Biegung, Aussenecke unten links)
  const d = [
    `M${x0},${y0 - B}`, `L${x0},${y0 - Ra}`, `A${Ra} ${Ra} 0 0 0 ${x0 + Ra},${y0}`, `L${x0 + A},${y0}`,
    `L${x0 + A},${y0 - T}`, `L${x0 + Ra},${y0 - T}`, `A${Ri} ${Ri} 0 0 1 ${x0 + T},${y0 - Ra}`, `L${x0 + T},${y0 - B}`, 'Z',
  ].join(' ');
  s.append(el('path', { d, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
  // Aussenmasse a (unten) und b (links)
  massW(s, x0, x0 + A, y0 + 40, `a = ${a}`, y0);
  massS(s, y0 - B, y0, x0 - 40, `b = ${b}`, x0);
  // Blechdicke t und Innenradius R als Hinweise
  linie(s, x0 + A - 30, y0 - T / 2, x0 + A + 40, y0 - 40);
  txt(s, x0 + A + 44, y0 - 42, `t = ${t}`, { 'font-size': FS, fill: C.L });
  const ax = x0 + Ra - Ri * Math.SQRT1_2, ay = y0 - Ra + Ri * Math.SQRT1_2;
  linie(s, x0 + Ra, y0 - Ra, ax, ay, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  linie(s, x0 + Ra, y0 - Ra, x0 + Ra + 60, y0 - Ra - 60);
  txt(s, x0 + Ra + 64, y0 - Ra - 64, `R${R} (innen)`, { 'font-size': FS, fill: C.L });
  return s;
}

// ---------- Koordinatenbemassung ----------
export function koordinaten(p1: [number, number], p2: [number, number]): S {
  const s = blatt(330, 'Koordinaten');
  // Massstab so, dass beide Bohrungen auf die Platte passen
  const W = Math.max(p1[0], p2[0]) + 16, H = Math.max(p1[1], p2[1]) + 14;
  const k = Math.min(4, 380 / W, 250 / H), x0 = 70, y0 = 290;
  poly(s, [[x0, y0], [x0 + W * k, y0], [x0 + W * k, y0 - H * k], [x0, y0 - H * k]]);
  s.append(el('circle', { cx: x0, cy: y0, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': DUENN }));
  linie(s, x0 - 7, y0, x0 + 7, y0); linie(s, x0, y0 - 7, x0, y0 + 7);
  const pts = [p1, p2].map(([x, y]) => [x0 + x * k, y0 - y * k]);
  pts.forEach(([x, y], i) => { kreis(s, x, y, 12, 2); mitte(s, x - 20, y, x + 20, y); mitte(s, x, y - 20, x, y + 20); const [ox, oy] = pts[1 - i], links = ox > x && oy < y; // Nummer nicht auf die Verbindungslinie
    txt(s, x + (links ? -14 : 14), y - 14, String(i + 1), { 'font-size': 18, fill: C.L, 'font-weight': 600, 'text-anchor': links ? 'end' : 'start' }); });
  linie(s, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 1.6, C.L, { 'stroke-dasharray': '6 4' });
  const tx = 490, ty = 30;
  const zeilen = [['Pos.', 'X', 'Y'], ['1', String(p1[0]), String(p1[1])], ['2', String(p2[0]), String(p2[1])]];
  zeilen.forEach((z, r) => z.forEach((t, c) => {
    s.append(el('rect', { x: tx + c * 46, y: ty + r * 28, width: 46, height: 28, fill: r ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
    txt(s, tx + c * 46 + 23, ty + r * 28 + 20, t, { 'text-anchor': 'middle', 'font-size': 18, fill: r && c ? C.L : C.INK });
  }));
  notiz(s, x0 + 12, y0 + 26, 'Nullpunkt');
  return s;
}

// ---------- Fehler finden ----------
/** Platte mit Bohrung und Rundung. Vier nummerierte Masse; `falsch` sagt, welche falsch gezeichnet sind. */
export function fehlerBild(reihe: number[], falsch: Set<'radius' | 'durchm' | 'abstand' | 'laenge'>): S {
  const s = blatt(345, 'Masse prüfen');
  const x0 = 120, x1 = 470, yo = 140, yu = 250, R = 60;
  s.append(el('path', { d: `M${x0},${yu} L${x0},${yo} L${x1 - R},${yo} A${R} ${R} 0 0 1 ${x1},${yo + R} L${x1},${yu} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  const bx = 230, by = 195;
  kreis(s, bx, by, 26);
  mitte(s, bx - 38, by, bx + 38, by); mitte(s, bx, by - 38, bx, by + 38);
  const nr: Record<string, [number, number]> = {};
  // Länge unten
  const yL = falsch.has('abstand') ? yu + 22 : yu + 56;
  massW(s, x0, x1, yL, '350', yu);
  nr.abstand = [x1 + 40, yL];
  // Bohrung (Durchmesser)
  linie(s, bx - 26 * Math.SQRT1_2, by + 26 * Math.SQRT1_2, bx + 26 * Math.SQRT1_2, by - 26 * Math.SQRT1_2, DUENN, C.INK, pfeile(s));
  linie(s, bx + 26 * Math.SQRT1_2, by - 26 * Math.SQRT1_2, bx + 60, by - 60);
  linie(s, bx + 60, by - 60, bx + 110, by - 60);
  zahl(s, bx + 86, by - 66, falsch.has('durchm') ? '52' : '⌀52');
  nr.durchm = [bx + 140, by - 72];
  // Radius
  const cxr = x1 - R, cyr = yo + R;
  const ex = cxr + R * Math.SQRT1_2, ey = cyr - R * Math.SQRT1_2;
  linie(s, cxr, cyr, ex, ey, DUENN, C.INK, falsch.has('radius') ? pfeile(s) : { 'marker-end': ref(s, 'D') });
  linie(s, ex, ey, ex + 36, ey - 36);
  zahl(s, ex + 50, ey - 40, 'R60', { 'text-anchor': 'start' });
  nr.radius = [ex + 112, ey - 46];
  // Höhe links
  massS(s, yo, yu, x0 - 46, '110', x0);
  nr.laenge = [x0 - 46, yo - 24];
  const ids = ['laenge', 'durchm', 'radius', 'abstand'] as const;
  ids.forEach((id, i) => nummer(s, nr[id][0], nr[id][1], reihe[i] + 1));
  return s;
}

// ---------- Konturpunkte (Übergangspunkte für die Konturerstellung) ----------
/** Ecke oben rechts: Fase c × 45° oder Radius R. */
export type Ecke = { fase: number } | { R: number };
/** Punkt in mm (Nullpunkt unten links) mit Name; `tab` = Werte für die Tabelle ('?' erlaubt). */
export type KPunkt = { n: string; x: number; y: number; tab?: [string, string] };

/** Rechteckplatte mit Fase oder Radius oben rechts, markierten Konturpunkten und Koordinatentabelle. */
export function konturEcke(B: number, H: number, ecke: Ecke, punkte: KPunkt[], o: { mitte?: boolean; hilfe?: boolean; ohneR?: boolean } = {}): S {
  const nTab = punkte.filter((p) => p.tab).length + 1;
  const s = blatt(270 + 80 + nTab * 34 + 10, 'Konturpunkte an der Ecke');
  const k = Math.min(5, 340 / B, 210 / H), x0 = 80, y0 = 270;
  const X = (x: number) => x0 + x * k, Y = (y: number) => y0 - y * k;
  const fase = 'fase' in ecke;
  const c = fase ? ecke.fase : ecke.R;
  const d = fase
    ? `M${X(0)},${Y(0)} L${X(B)},${Y(0)} L${X(B)},${Y(H - c)} L${X(B - c)},${Y(H)} L${X(0)},${Y(H)} Z`
    : `M${X(0)},${Y(0)} L${X(B)},${Y(0)} L${X(B)},${Y(H - c)} A${c * k} ${c * k} 0 0 0 ${X(B - c)},${Y(H)} L${X(0)},${Y(H)} Z`;
  s.append(el('path', { d, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
  // Nullpunkt
  s.append(el('circle', { cx: X(0), cy: Y(0), r: 8, fill: '#fff', stroke: C.INK, 'stroke-width': DUENN }));
  linie(s, X(0) - 8, Y(0), X(0) + 8, Y(0)); linie(s, X(0), Y(0) - 8, X(0), Y(0) + 8);
  txt(s, X(0) + 14, Y(0) - 12, 'Nullpunkt', { 'font-size': 20, fill: C.GRAU });
  // Aussenmasse
  massW(s, X(0), X(B), y0 + 44, String(B), y0);
  massS(s, Y(H), Y(0), x0 - 44, String(H), x0);
  // Fase oder Radius beschriften
  if (fase) {
    const mx = X(B - c / 2), my = Y(H - c / 2);
    linie(s, mx, my, mx + 34, my - 34);
    linie(s, mx + 34, my - 34, mx + 120, my - 34);
    zahl(s, mx + 77, my - 40, `${fmtK(c)} × 45°`);
  } else {
    // Hinweislinie unter 65° (nicht 45°: dort liegt in bm20 der Punkt P3)
    const cx = X(B - c), cy = Y(H - c), r = c * k, ux = Math.cos(rad65), uy = Math.sin(rad65);
    const ex = cx + r * ux, ey = cy - r * uy;
    linie(s, cx, cy, ex, ey, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
    linie(s, ex, ey, ex + 26 * ux, ey - 26 * uy);
    zahl(s, ex + 26 * ux + 4, ey - 26 * uy - 6, o.ohneR ? 'R?' : `R${fmtK(c)}`, { 'text-anchor': 'start', ...(o.ohneR ? { fill: C.V, 'font-weight': 700 } : {}) });
    if (o.mitte) { mitte(s, cx - 22, cy, cx + 22, cy); mitte(s, cx, cy - 22, cx, cy + 22); }
  }
  // Hilfslinien für die Lösung: Abstände c von den Aussenkanten
  if (o.hilfe) {
    const st = { 'stroke-dasharray': '6 4' };
    linie(s, X(B - c), Y(H), X(B - c), Y(0), 1.4, C.L, st);
    linie(s, X(0), Y(H - c), X(B), Y(H - c), 1.4, C.L, st);
  }
  // Punkte
  punkte.forEach((p) => {
    const px = X(p.x), py = Y(p.y);
    s.append(el('circle', { cx: px, cy: py, r: 6, fill: C.V, stroke: '#fff', 'stroke-width': 1.5 }));
    const rechts = p.x >= B - 0.01, oben = p.y >= H - 0.01;
    // Punkt auf keiner Kante (Bogenmitte, Mittelpunkt M)
    const frei = !rechts && !oben;
    const bogen = frei && p.n !== 'M'; // Punkt auf dem Bogen: Name aussen rechts oben (dort ist frei)
    txt(s, px + (rechts || bogen ? 10 : -10), py + (oben || bogen ? -10 : frei ? 22 : 6), p.n, { 'font-size': 19, fill: C.V, 'font-weight': 700, 'text-anchor': rechts || bogen ? 'start' : 'end' });
  });
  // Koordinatentabelle unter dem Teil (so bleibt das Bild schmal und am Handy gross)
  const zeilen = [['Pos.', 'X', 'Y'], ...punkte.filter((p) => p.tab).map((p) => [p.n, p.tab![0], p.tab![1]])];
  const tx = x0 + 40, ty = y0 + 80, bw = 76;
  zeilen.forEach((z, r) => z.forEach((t, cc) => {
    s.append(el('rect', { x: tx + cc * bw, y: ty + r * 34, width: bw, height: 34, fill: r ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
    txt(s, tx + cc * bw + bw / 2, ty + r * 34 + 24, t, { 'text-anchor': 'middle', 'font-size': 20, fill: r && cc ? (t === '?' ? C.V : C.L) : C.INK, 'font-weight': t === '?' ? 700 : 400 });
  }));
  return s;
}
const rad65 = (65 * Math.PI) / 180;
const fmtK = (v: number) => String(v).replace('.', ',');

/** Hebel: Nabe R1 (Mitte im Nullpunkt) und Auge R2 im Abstand L, verbunden mit Tangenten. T1, T2 = obere Übergangspunkte. */
export function hebelKontur(R1: number, R2: number, L: number, loesung = false): S {
  const s = blatt(340, 'Hebel mit Tangenten');
  const k = Math.min(3, 440 / (L + R1 + R2)), cx1 = 90 + R1 * k, cx2 = cx1 + L * k, cy = 150;
  const sb = (R1 - R2) / L, cb = Math.sqrt(1 - sb * sb);
  const r1 = R1 * k, r2 = R2 * k;
  const T1 = [cx1 + r1 * sb, cy - r1 * cb], T2 = [cx2 + r2 * sb, cy - r2 * cb];
  const U1 = [cx1 + r1 * sb, cy + r1 * cb], U2 = [cx2 + r2 * sb, cy + r2 * cb];
  s.append(el('path', {
    d: `M${T1} L${T2} A${r2} ${r2} 0 0 1 ${U2} L${U1} A${r1} ${r1} 0 1 1 ${T1} Z`,
    fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round',
  }));
  kreis(s, cx1, cy, r1 * 0.5); kreis(s, cx2, cy, r2 * 0.5);
  mitte(s, cx1 - r1 - 14, cy, cx2 + r2 + 14, cy);
  mitte(s, cx1, cy - r1 - 14, cx1, cy + r1 + 14); mitte(s, cx2, cy - r2 - 14, cx2, cy + r2 + 14);
  // Masse: L unten, Radien mit Hinweislinie
  massW(s, cx1, cx2, cy + r1 + 50, String(L), cy + r1 + 14, cy + r2 + 14);
  // Radien: Pfeil von der Mitte zum Bogen, Zahl ausserhalb der Kontur
  const rad = (cx: number, r: number, t: string, wink: number, links: boolean) => {
    const ex = cx + r * Math.cos(wink), ey = cy + r * Math.sin(wink);
    linie(s, cx, cy, ex, ey, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
    linie(s, ex, ey, ex + 18 * Math.cos(wink), ey + 18 * Math.sin(wink));
    zahl(s, ex + 22 * Math.cos(wink) + (links ? -2 : 2), ey + 22 * Math.sin(wink) + 16, t, { 'text-anchor': links ? 'end' : 'start' });
  };
  rad(cx1, r1, `R${R1}`, Math.PI * 0.75, true);
  rad(cx2, r2, `R${R2}`, Math.PI * 0.3, false);
  txt(s, cx1 + r1 * 0.5 + 6, cy - 8, '0/0', { 'font-size': 16, fill: C.GRAU });
  if (loesung) {
    const st = { 'stroke-dasharray': '6 4' };
    linie(s, cx1, cy, T1[0], T1[1], 1.8, C.L, st);
    linie(s, cx2, cy, T2[0], T2[1], 1.8, C.L, st);
    // Winkel β zwischen Senkrechter und Radius
    const rb = Math.min(r1 * 0.7, 44);
    s.append(el('path', { d: `M${cx1},${cy - rb} A${rb} ${rb} 0 0 1 ${cx1 + rb * sb},${cy - rb * cb}`, fill: 'none', stroke: C.L, 'stroke-width': 1.6 }));
    // zwischen Kontur und der Hilfslinie der Erklärung (Tangente um R2 nach innen geschoben)
    const rq = r1 - r2 / 2;
    txt(s, cx1 + (rq * sb) / cb + 9, cy - rq * cb + 7, 'β', { 'font-size': 19, fill: C.L, 'font-weight': 700 });
  }
  [[T1, 'T1'], [T2, 'T2']].forEach(([p, n]) => {
    const [px, py] = p as number[];
    s.append(el('circle', { cx: px, cy: py, r: 6, fill: C.V, stroke: '#fff', 'stroke-width': 1.5 }));
    txt(s, px + 8, py - 12, n as string, { 'font-size': 19, fill: C.V, 'font-weight': 700 });
  });
  return s;
}

// =====================================================================
// P18 Abgleich mit Normen-Auszug 2.5 und Tabellenbuch 3.5 (11.12.2026). Eigene Bilder.
// =====================================================================

/** ungefähre Breite einer Masszahl in Bildeinheiten */
const breite = (t: string, fs = FS) => t.length * fs * 0.56;
/** Bogensymbol (kleiner Halbbogen) vor einer Zahl, linke untere Ecke bei (x, y) */
const bogenSym = (s: S, x: number, y: number) =>
  s.append(el('path', { d: `M${x},${y} A7 7 0 0 1 ${x + 14},${y}`, fill: 'none', stroke: C.L, 'stroke-width': 1.6 }));
/** Masslinie mit Masshilfslinien, ohne Zahl (für Zahlen mit Rahmen, Klammern, Symbolen) */
function massWleer(s: S, x1: number, x2: number, y: number, y1: number, y2 = y1) {
  const r = (ya: number) => (ya > y ? -1 : 1);
  linie(s, x1, y1 - r(y1) * LUECKE, x1, y - r(y1) * UEBER);
  linie(s, x2, y2 - r(y2) * LUECKE, x2, y - r(y2) * UEBER);
  linie(s, x1, y, x2, y, DUENN, C.INK, pfeile(s));
}
function massSleer(s: S, y1: number, y2: number, x: number, xa1: number, xa2 = xa1) {
  const r = (xa: number) => (xa > x ? -1 : 1);
  linie(s, xa1 - r(xa1) * LUECKE, y1, x - r(xa1) * UEBER, y1);
  linie(s, xa2 - r(xa2) * LUECKE, y2, x - r(xa2) * UEBER, y2);
  linie(s, x, y1, x, y2, DUENN, C.INK, pfeile(s));
}
/** Pfeilspitze (gefüllt) bei (x, y), zeigt in Richtung dx (±1) */
const spitze = (s: S, x: number, y: number, dx: number) =>
  s.append(el('path', { d: `M${x - dx * 10},${y - 3} L${x},${y} L${x - dx * 10},${y + 3} Z`, fill: C.INK }));

// ---------- Masslinienbegrenzung und Ursprung (NA 2.5.2.3/2.5.2.4, TB S. 77) ----------
export function begrenzungen(): S {
  const s = blatt(300, 'Masslinienbegrenzungen');
  // 1 Masspfeil
  notiz(s, 20, 28, 'Masspfeil', { 'font-size': 18 });
  poly(s, [[60, 120], [280, 120], [280, 138], [60, 138]]);
  massW(s, 60, 280, 84, '50', 120);
  // 2 Schrägstrich
  notiz(s, 340, 28, 'Schrägstrich', { 'font-size': 18 });
  poly(s, [[360, 120], [440, 120], [440, 104], [462, 104], [462, 120], [600, 120], [600, 138], [360, 138]]);
  linie(s, 440, 104 - LUECKE, 440, 78); linie(s, 462, 104 - LUECKE, 462, 78);
  linie(s, 410, 84, 530, 84);
  [440, 462].forEach((x) => linie(s, x - 6, 90, x + 6, 78, 1.6));
  zahl(s, 505, 78, '3');
  // 3 Punkt
  notiz(s, 20, 178, 'Punkt', { 'font-size': 18 });
  poly(s, [[60, 262], [280, 262], [280, 280], [60, 280]]);
  [100, 124, 148].forEach((x) => linie(s, x, 262 - LUECKE, x, 226));
  linie(s, 74, 232, 100, 232, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  linie(s, 100, 232, 148, 232);
  linie(s, 176, 232, 148, 232, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  s.append(el('circle', { cx: 124, cy: 232, r: 3, fill: C.INK }));
  zahl(s, 112, 225, '3'); zahl(s, 136, 225, '3');
  // 4 Ursprung (laufende Bemassung)
  notiz(s, 340, 178, 'Ursprung', { 'font-size': 18 });
  poly(s, [[380, 262], [600, 262], [600, 280], [380, 280]]);
  const y = 232;
  linie(s, 380, 262 - LUECKE, 380, y + 6);
  s.append(el('circle', { cx: 380, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': DUENN }));
  linie(s, 386, y, 580, y, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  [480, 580].forEach((x, i) => {
    linie(s, x, 262 - LUECKE, x, y - UEBER);
    if (!i) spitze(s, x, y, 1);
    zahl(s, x + 6, y - 10, String(40 * (i + 1)), { 'text-anchor': 'start', transform: `rotate(-90 ${x + 6} ${y - 10})` });
  });
  zahl(s, 372, y - 10, '0', { 'text-anchor': 'end' });
  return s;
}

// ---------- Masszahlen lesbar eintragen (NA 2.5.3.1, TB S. 77) ----------
export function lesbarkeit(): S {
  const s = blatt(300, 'Masszahlen eintragen');
  poly(s, [[170, 100], [420, 100], [420, 114], [432, 114], [432, 100], [480, 100], [480, 210], [170, 210]]);
  mitte(s, 320, 84, 320, 272);
  // 1: senkrechtes Mass, von rechts lesbar, mit Punkt hinter der 66
  massS(s, 100, 210, 126, '66.', 170);
  nummer(s, 84, 155, 1);
  // 2: kleiner Absatz, Pfeile von aussen, Zahl über der Verlängerung der Masslinie
  linie(s, 420, 114 - LUECKE, 420, 54); linie(s, 432, 114 - LUECKE, 432, 54);
  linie(s, 396, 60, 420, 60, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  linie(s, 420, 60, 432, 60);
  linie(s, 500, 60, 432, 60, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  zahl(s, 478, 54, '3');
  nummer(s, 530, 54, 2);
  // 3: Mass mit Mittellinie: Zahl neben der Mittellinie
  massWleer(s, 170, 480, 250, 210);
  zahl(s, 266, 244, '120');
  nummer(s, 520, 250, 3);
  return s;
}

// ---------- Weitere Masssymbole: SR, Bogen, t=, Quadrat ----------
export function symbole2(r: number, bogen: number, t: string, q: number): S {
  const s = blatt(290, 'Masssymbole');
  const rahmen = (x: number, y: number) =>
    s.append(el('rect', { x: x + 6, y: y + 6, width: 308, height: 132, rx: 8, fill: '#fafbfc', stroke: '#d6d9dd' }));
  rahmen(0, 0); rahmen(320, 0); rahmen(0, 144); rahmen(320, 144);
  // A: Zapfen mit Kugelkuppe
  s.append(el('path', { d: 'M40,62 L190,62 A44 44 0 0 1 190,122 L40,122 Z', fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  mitte(s, 30, 92, 248, 92);
  linie(s, 214, 70, 240, 42); linie(s, 240, 42, 300, 42);
  zahl(s, 300, 36, `SR${r}`, { 'text-anchor': 'end' });
  nummer(s, 30, 30, 1);
  // B: gebogenes Teil mit Bogenmass
  const cx = 480, cy = 138, ra = 78, ri = 54, h = (50 * Math.PI) / 180;
  const P = (rr: number, a: number) => [cx + rr * Math.sin(a), cy - rr * Math.cos(a)];
  const [ax1, ay1] = P(ra, -h), [ax2, ay2] = P(ra, h), [ix1, iy1] = P(ri, -h), [ix2, iy2] = P(ri, h);
  s.append(el('path', { d: `M${ax1},${ay1} A${ra} ${ra} 0 0 1 ${ax2},${ay2} L${ix2},${iy2} A${ri} ${ri} 0 0 0 ${ix1},${iy1} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  const rm = 100;
  [ax1, ax2].forEach((x, i) => {
    const ay = i ? ay2 : ay1;
    const ym = cy - Math.sqrt(rm * rm - (x - cx) ** 2);
    linie(s, x, ay - LUECKE, x, ym - UEBER);
  });
  const xm1 = ax1, ym1 = cy - Math.sqrt(rm * rm - (ax1 - cx) ** 2), xm2 = ax2;
  s.append(el('path', { d: `M${xm1},${ym1} A${rm} ${rm} 0 0 1 ${xm2},${ym1}`, fill: 'none', stroke: C.INK, 'stroke-width': DUENN, ...pfeile(s) }));
  bogenSym(s, cx - 24, 28);
  zahl(s, cx - 6, 30, String(bogen), { 'text-anchor': 'start' });
  nummer(s, 350, 30, 2);
  // C: Blechteil, nur eine Ansicht, Dicke mit t=
  poly(s, [[50, 180], [250, 180], [250, 262], [50, 262]], '#f4f6f9');
  kreis(s, 100, 221, 14, 2);
  mitte(s, 78, 221, 122, 221); mitte(s, 100, 199, 100, 243);
  zahl(s, 200, 228, `t=${t}`);
  nummer(s, 30, 174, 3);
  // D: Vierkant, nur eine Seite bemasst
  poly(s, [[450, 176], [530, 176], [530, 256], [450, 256]]);
  linie(s, 450, 176, 530, 256); linie(s, 530, 176, 450, 256);
  massSleer(s, 176, 256, 412, 450);
  zahl(s, 404, 216, `□${q}`, { transform: 'rotate(-90 404 216)' });
  nummer(s, 350, 174, 4);
  return s;
}

// ---------- Bogenmass und Sehne (NA 2.5.4.4) ----------
/** Kreisausschnitt mit Winkel a (Grad). b, sTxt = Texte für Bogen und Sehne. */
export function bogenSehne(R: number, a: number, bTxt: string, sTxt: string): S {
  const cy = 244, cx = 320, r = 150, rm = 196, h = (a / 2) * (Math.PI / 180);
  const s = blatt(300, 'Bogen und Sehne');
  const P = (rr: number, w: number) => [cx + rr * Math.sin(w), cy - rr * Math.cos(w)];
  const [x1, y1] = P(r, -h), [x2, y2] = P(r, h);
  s.append(el('path', { d: `M${cx},${cy} L${x1},${y1} A${r} ${r} 0 0 1 ${x2},${y2} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
  // Bogenmass: Masshilfslinien bis 90° parallel zur Winkelhalbierenden, sonst zum Mittelpunkt
  let m1: number[], m2: number[];
  if (a <= 90) {
    const yy = cy - Math.sqrt(rm * rm - (x1 - cx) ** 2);
    linie(s, x1, y1 - LUECKE, x1, yy - UEBER); linie(s, x2, y2 - LUECKE, x2, yy - UEBER);
    m1 = [x1, yy]; m2 = [x2, yy];
  } else {
    const [e1x, e1y] = P(rm + UEBER, -h), [e2x, e2y] = P(rm + UEBER, h), [l1x, l1y] = P(r + LUECKE, -h), [l2x, l2y] = P(r + LUECKE, h);
    linie(s, l1x, l1y, e1x, e1y); linie(s, l2x, l2y, e2x, e2y);
    m1 = P(rm, -h); m2 = P(rm, h);
  }
  s.append(el('path', { d: `M${m1[0]},${m1[1]} A${rm} ${rm} 0 0 1 ${m2[0]},${m2[1]}`, fill: 'none', stroke: C.INK, 'stroke-width': DUENN, ...pfeile(s) }));
  const wb = breite(bTxt);
  bogenSym(s, cx - wb / 2 - 10, cy - rm - 12);
  zahl(s, cx - wb / 2 + 8, cy - rm - 8, bTxt, { 'text-anchor': 'start' });
  // Sehne: unterhalb, Masshilfslinien senkrecht zur Sehne
  const ys = cy + 34;
  linie(s, x1, y1 + LUECKE, x1, ys + UEBER); linie(s, x2, y2 + LUECKE, x2, ys + UEBER);
  linie(s, x1, ys, x2, ys, DUENN, C.INK, pfeile(s));
  zahl(s, cx, ys - 6, sTxt);
  // Winkel und Radius
  s.append(el('path', { d: `M${P(36, -h).join(',')} A36 36 0 0 1 ${P(36, h).join(',')}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.2 }));
  txt(s, cx, cy - 46, `${a}°`, { 'text-anchor': 'middle', 'font-size': 18, fill: C.INK });
  if (a > 90) {
    const [mx, my] = P(r * 0.62, -h);
    txt(s, mx - 12, my + 22, `R${R}`, { 'text-anchor': 'end', 'font-size': 18, fill: C.L });
  } else {
    // zwischen Masshilfslinie der Sehne und Kante des Ausschnitts
    const kx = cx - 36 * Math.tan(h);
    txt(s, (x1 + kx) / 2, cy - 30, `R${R}`, { 'text-anchor': 'middle', 'font-size': 18, fill: C.L });
  }
  return s;
}

// ---------- Funktionsmass, Nichtfunktionsmass, Hilfsmass (NA 2.5.1.4) ----------
export function bolzenMasse(a: number, b: number, c: number, d: number, tb: string, L: string): S {
  const s = blatt(290, 'Bolzen mit Sicherungsring');
  poly(s, [[60, 110], [110, 110], [110, 132], [470, 132], [470, 138], [480, 138], [480, 132], [574, 132], [580, 138], [580, 182], [574, 188], [480, 188], [480, 182], [470, 182], [470, 188], [110, 188], [110, 210], [60, 210]]);
  mitte(s, 46, 160, 596, 160);
  massW(s, 60, 110, 84, String(a), 110, 110);
  massW(s, 110, 470, 84, `${b} ${tb}`, 110, 132);
  massW(s, 480, 580, 84, String(c), 132, 138);
  massW(s, 60, 580, 40, L, 110, 132);
  massSleer(s, 132, 188, 616, 574);
  // Platzmangel: Masszahl in der Verlängerung der Masslinie (NA S. 60)
  linie(s, 616, 188, 616, 282);
  zahl(s, 608, 240, `⌀${d} f7`, { transform: 'rotate(-90 608 240)' });
  nummer(s, 30, 84, 1);
  nummer(s, 290 - breite(`${b} ${tb}`) / 2 - 18, 70, 2);
  nummer(s, 530 - breite(String(c)) / 2 - 18, 70, 3);
  nummer(s, 320 - breite(L) / 2 - 18, 26, 4);
  nummer(s, 616, 112, 5);
  notiz(s, 60, 238, 'Bund und Sicherungsring halten zwei Laschen', { 'font-size': 18 });
  return s;
}

// ---------- Besondere Masse: Klammern, Rahmen, unterstrichen (TB S. 82) ----------
export type Sonder = 'roh' | 'hilf' | 'ted' | 'pruef' | 'unter';
/** Zahl mit Kennzeichnung bei (x, y) = Grundlinie Mitte */
function sonderZahl(s: S, x: number, y: number, v: number, k: Sonder, rot = false) {
  const g = el('g', rot ? { transform: `rotate(-90 ${x} ${y})` } : {});
  s.append(g);
  const t = k === 'roh' ? `[${v}]` : k === 'hilf' ? `(${v})` : String(v);
  const w = breite(t);
  const box = (rx: number) => g.append(el('rect', { x: x - w / 2 - 6, y: y - 19, width: w + 12, height: 25, rx, fill: '#fff', stroke: C.L, 'stroke-width': 1.4 }));
  if (k === 'ted') box(0);
  if (k === 'pruef') box(12.5);
  txt(g as unknown as S, x, y, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L });
  if (k === 'unter') g.append(el('line', { x1: x - w / 2, y1: y + 4, x2: x + w / 2, y2: y + 4, stroke: C.L, 'stroke-width': 1.4 }));
}
export const SONDER_W = [160, 60, 40, 45, 100];
export function besondereMasse(k: Sonder[]): S {
  const s = blatt(320, 'Besondere Masse');
  poly(s, [[110, 90], [380, 90], [380, 130], [530, 130], [530, 200], [110, 200]]);
  kreis(s, 220, 150, 16); mitte(s, 196, 150, 244, 150); mitte(s, 220, 126, 220, 224);
  const W = SONDER_W;
  massWleer(s, 110, 530, 42, 90, 130); sonderZahl(s, 320, 34, W[0], k[0]);
  massSleer(s, 90, 200, 70, 110); sonderZahl(s, 62, 145, W[1], k[1], true);
  massSleer(s, 130, 200, 572, 530); sonderZahl(s, 564, 165, W[2], k[2], true);
  massWleer(s, 110, 220, 244, 200, 228); sonderZahl(s, 165, 236, W[3], k[3]);
  massWleer(s, 110, 380, 290, 200, 130); sonderZahl(s, 300, 282, W[4], k[4]);
  nummer(s, 320 - 52, 28, 1);
  nummer(s, 30, 145, 2);
  nummer(s, 610, 165, 3);
  nummer(s, 165 + 46, 230, 4);
  nummer(s, 300 + 52, 276, 5);
  return s;
}

// ---------- Polarkoordinaten (TB S. 83) ----------
export function polar(r: number, phi: number, loes?: [string, string]): S {
  const s = blatt(300, 'Polarkoordinaten');
  const cx = 190, cy = 156, R = 124, k = 1.75;
  kreis(s, cx, cy, R, KANTE, FUELL);
  mitte(s, cx - R - 16, cy, cx + R + 16, cy); mitte(s, cx, cy - R - 16, cx, cy + R + 16);
  notiz(s, cx + R + 16, cy + 6, 'X', { fill: C.INK, 'font-size': 18 });
  notiz(s, cx + 8, cy - R - 8, 'Y', { fill: C.INK, 'font-size': 18 });
  const w = (phi * Math.PI) / 180, px = cx + r * k * Math.cos(w), py = cy - r * k * Math.sin(w);
  linie(s, cx, cy, px, py, 1.2, C.L, { 'stroke-dasharray': '6 4' });
  s.append(el('path', { d: `M${cx + 34},${cy} A34 34 0 ${phi > 180 ? 1 : 0} 0 ${cx + 34 * Math.cos(w)},${cy - 34 * Math.sin(w)}`, fill: 'none', stroke: C.M, 'stroke-width': 1.6 }));
  kreis(s, px, py, 11, 2);
  s.append(el('circle', { cx, cy, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': DUENN }));
  linie(s, cx - 7, cy, cx + 7, cy); linie(s, cx, cy - 7, cx, cy + 7);
  // Nummer aussen; liegt sie dort auf der Kontur, dann auf der Innenseite
  const ny = py - cy + (Math.sin(w) >= 0 ? -18 : 18), aussen = Math.hypot(Math.abs(px - cx) + 22, ny) < R - 12, re = Math.cos(w) >= 0 === aussen;
  txt(s, px + (re ? 16 : -28), py + (!aussen ? (Math.sin(w) >= 0 ? 3 : 9) : Math.sin(w) >= 0 ? -12 : 24), '1', { 'font-size': 18, fill: C.L, 'font-weight': 600 });
  // Tabelle
  const tx = 360, ty = 40;
  const kopf = loes ? ['Pos.', 'r', 'φ', 'X', 'Y'] : ['Pos.', 'r', 'φ'];
  const zeile = loes ? ['1', String(r), `${phi}°`, loes[0], loes[1]] : ['1', String(r), `${phi}°`];
  const cb = loes ? [48, 44, 52, 66, 66] : [80, 80, 80], cx0 = (c: number) => tx + cb.slice(0, c).reduce((a, b) => a + b, 0);
  [kopf, zeile].forEach((z, ri) => z.forEach((t, c) => {
    s.append(el('rect', { x: cx0(c), y: ty + ri * 28, width: cb[c], height: 28, fill: ri ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
    txt(s, cx0(c) + cb[c] / 2, ty + ri * 28 + 20, t, { 'text-anchor': 'middle', 'font-size': 18, fill: ri && c ? C.L : C.INK });
  }));
  notiz(s, tx, ty + 86, 'φ ab der X-Achse,', { 'font-size': 18 });
  notiz(s, tx, ty + 110, 'gegen den Uhrzeigersinn', { 'font-size': 18 });
  return s;
}

// ---------- Vereinfachte Darstellung von Löchern (TB S. 84) ----------
export function lochVereinfacht(): S {
  const s = blatt(320, 'Vereinfachte Lochangaben');
  notiz(s, 30, 104, 'Draufsicht', { 'font-size': 18 });
  poly(s, [[30, 112], [290, 112], [290, 270], [30, 270]]);
  const kreuz = (x: number, y: number) => { linie(s, x - 12, y, x + 12, y, KANTE); linie(s, x, y - 12, x, y + 12, KANTE); };
  kreuz(90, 170); kreuz(220, 230);
  // Hinweislinie A mit zwei Zeilen
  linie(s, 90, 170, 150, 80); linie(s, 150, 80, 250, 80);
  txt(s, 156, 50, '⌀11 × 6', { 'font-size': 18, fill: C.L });
  txt(s, 156, 74, '⌀6,6', { 'font-size': 18, fill: C.L });
  nummer(s, 270, 62, 1);
  // Hinweislinie B
  linie(s, 220, 230, 300, 302); linie(s, 300, 302, 390, 302);
  txt(s, 306, 296, '⌀10H7', { 'font-size': 18, fill: C.L });
  nummer(s, 410, 296, 2);
  // Schnitt mit achsparallelem Loch
  notiz(s, 380, 104, 'Schnitt', { 'font-size': 18 });
  s.append(el('rect', { x: 380, y: 130, width: 230, height: 70, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KANTE }));
  mitte(s, 495, 112, 495, 218);
  nummer(s, 530, 236, 3);
  return s;
}

export interface LochAngaben { m: number; l: number; t: number; D: number; d: number; ml: number; ll: number }
const STEIGUNG: Record<number, number> = { 8: 1.25, 10: 1.5, 12: 1.75 };
/** Platte (40 dick) mit drei Löchern, vereinfacht bemasst (TB S. 84). voll = Löcher im Schnitt ausführlich gezeichnet. */
export function lochAngaben(p: LochAngaben, voll = false): S {
  const s = blatt(voll ? 290 : 270, voll ? 'Platte im Schnitt mit drei Löchern' : 'Platte mit drei vereinfacht dargestellten Löchern');
  const yo = 120, k = 3.2, yu = yo + 40 * k, xs = [110, 300, 490];
  s.append(el('rect', { x: 20, y: yo, width: 600, height: yu - yo, fill: voll ? ref(s, 'hat') : FUELL, stroke: C.INK, 'stroke-width': KANTE }));
  const weg = (d: string, w = KANTE, fill = 'none') => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
  const gewinde = (x: number, m: number, l: number, t: number | null) => {
    const ra = (m / 2) * k, rk = ((m - STEIGUNG[m]) / 2) * k, yl = yo + l * k, yt = t === null ? yu : yo + t * k;
    if (t === null) weg(`M${x - rk},${yo} H${x + rk} V${yu} H${x - rk} Z`, KANTE, '#fff');
    else { weg(`M${x - rk},${yo} H${x + rk} V${yt} L${x},${yt + rk * 0.577} L${x - rk},${yt} Z`, KANTE, '#fff'); weg(`M${x - rk},${yt} H${x + rk}`); }
    weg(`M${x - ra},${yo} V${yl} M${x + ra},${yo} V${yl}`, DUENN); weg(`M${x - ra},${yl} H${x + ra}`);
  };
  if (voll) {
    gewinde(xs[0], p.m, p.l, p.t);
    const R = (p.D / 2) * k, r = (p.d / 2) * k, f = R - r, x = xs[1];
    weg(`M${x - R},${yo} H${x + R} L${x + r},${yo + f} V${yu} H${x - r} V${yo + f} Z`, KANTE, '#fff'); weg(`M${x - r},${yo + f} H${x + r}`);
    gewinde(xs[2], p.ml, p.ll, null);
  }
  const angabe = (x: number, zeilen: string[], nr: number) => {
    mitte(s, x, yo - 12, x, yu + 12);
    linie(s, x, yo, x + 22, 74, DUENN, C.INK, { 'marker-start': ref(s, 'D') }); linie(s, x + 22, 74, x + 138, 74);
    zeilen.forEach((z, i) => txt(s, x + 26, 68 - (zeilen.length - 1 - i) * 24, z, { 'font-size': FS, fill: C.L }));
    nummer(s, x - 30, 84, nr);
  };
  angabe(xs[0], [`M${p.m} × ${p.l}/${p.t}`], 1);
  angabe(xs[1], [`⌀${p.D} × 90°`, `⌀${p.d}H7`], 2);
  angabe(xs[2], [`M${p.ml}-LH × ${p.ll}`], 3);
  return s;
}

// ---------- Hinweislinien, begrenzter Bereich (TB S. 78, NA 2.5.5.1) ----------
export function hinweisBereich(a: number, l: number): S {
  const s = blatt(290, 'Hinweislinien und Bereich');
  poly(s, [[80, 120], [470, 120], [470, 200], [80, 200]]);
  mitte(s, 64, 160, 486, 160);
  // breite Strichpunktlinie oben
  linie(s, 260, 110, 400, 110, KANTE, C.INK, { 'stroke-dasharray': strichpunkt(140, { d: LB.breit }) });
  massW(s, 80, 260, 64, String(a), 120, 110);
  massW(s, 260, 400, 64, String(l), 110, 110);
  nummer(s, 430, 96, 4);
  // 1: Pfeil auf Körperkante (rechte Stirnkante)
  linie(s, 540, 250, 470, 186, DUENN, C.INK, { 'marker-end': ref(s, 'D') });
  linie(s, 540, 250, 580, 250);
  nummer(s, 596, 250, 1);
  // 2: Punkt in der Fläche
  s.append(el('circle', { cx: 180, cy: 182, r: 3.5, fill: C.INK }));
  linie(s, 180, 182, 140, 250); linie(s, 140, 250, 100, 250);
  nummer(s, 84, 250, 2);
  // 3: endet auf einer Linie (Mittellinie), ohne Zeichen
  linie(s, 380, 160, 410, 250); linie(s, 410, 250, 450, 250);
  nummer(s, 466, 250, 3);
  return s;
}

// ---------- Geschlossene Masskette (TB S. 78) ----------
export function kette(a: number, b: number, c: string, L: string): S {
  const s = blatt(240, 'Masskette');
  poly(s, [[80, 100], [220, 100], [220, 130], [380, 130], [380, 150], [560, 150], [560, 210], [80, 210]]);
  massW(s, 80, 220, 76, String(a), 100, 100);
  massW(s, 220, 380, 76, String(b), 100, 130);
  massW(s, 380, 560, 76, c, 130, 150);
  massW(s, 80, 560, 36, L, 100, 150);
  return s;
}
