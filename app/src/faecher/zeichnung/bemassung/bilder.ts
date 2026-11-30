// Bauteilbilder für «Bemassung» (ISO 129-1). Eigene Zeichnungen, keine Buchbilder.
// Linien wie in der Norm: Körperkanten breit, Mass- und Masshilfslinien schmal.
// Masszahlen blau (Farbe für Längen), gross genug fürs Handy (20 px auf 640 px Breite).
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';

const FS = 20; // Schriftgrösse der Masszahlen
const KANTE = 2.6;
const DUENN = 1.1;
const LUECKE = 4; // Masshilfslinie beginnt mit kleinem Abstand zur Kante
const UEBER = 6; // und ragt etwas über die Masslinie hinaus
const FUELL = '#eef2f7';

type S = SVGSVGElement;

const linie = (s: S, x1: number, y1: number, x2: number, y2: number, w = DUENN, farbe: string = C.INK, extra: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w, ...extra }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  linie(s, x1, y1, x2, y2, 1, C.GRAU, { 'stroke-dasharray': '18 4 3 4' });
const poly = (s: S, p: number[][], fill = FUELL) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': KANTE, 'stroke-linejoin': 'round' }));
const kreis = (s: S, cx: number, cy: number, r: number, w = KANTE, fill = '#fff') =>
  s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': w }));
const zahl = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L, ...o });
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'font-size': 15, fill: C.GRAU, ...o });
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
  s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-size': 16, fill: C.L, 'font-weight': 600 });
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
      txt(s, tx + c * 70 + 35, ty + r * 26 + 19, t, { 'text-anchor': 'middle', 'font-size': 16, fill: r && c ? C.L : C.INK });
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
  linie(s, 230 - f, 90, 230 - f, 200, DUENN);
  // Hinweislinie zur Fase
  linie(s, 230 - f / 2, 90 + f / 2, 262, 52);
  linie(s, 262, 52, 300, 52);
  zahl(s, 300, 46, `${fase} × 45°`, { 'text-anchor': 'end' });
  // Platte im Schnitt mit Senkung (rechts)
  const cx = 480, top = 110, bot = 210, rs = 46, rb = 20;
  s.append(el('path', { d: `M370,${top} L${cx - rs},${top} L${cx - rb},${top + (rs - rb)} L${cx - rb},${bot} L370,${bot} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KANTE }));
  s.append(el('path', { d: `M610,${top} L${cx + rs},${top} L${cx + rb},${top + (rs - rb)} L${cx + rb},${bot} L610,${bot} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': KANTE }));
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
  const s = blatt(230, 'Kantenzustand');
  const ecke = (x: number, w1: string, w2?: string) => {
    poly(s, [[x, 80], [x + 170, 80], [x + 170, 200], [x, 200]]);
    linie(s, x + 170, 80, x + 210, 44);
    linie(s, x + 210, 44, x + 240, 44);
    if (w2) {
      txt(s, x + 214, 34, w1, { 'font-size': 18, fill: C.L });
      txt(s, x + 214, 66, w2, { 'font-size': 18, fill: C.L });
    } else txt(s, x + 214, 38, w1, { 'font-size': 18, fill: C.L });
  };
  ecke(40, plus);
  ecke(340, minus[0], minus[1]);
  notiz(s, 40, 222, 'Kante 1');
  notiz(s, 340, 222, 'Kante 2');
  notiz(s, 400, 222, '(Kantensymbol weggelassen)');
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
  s.append(el('circle', { cx, cy, r: rt, fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '18 4 3 4' }));
  mitte(s, cx - R - 14, cy, cx + R + 14, cy);
  mitte(s, cx, cy - R - 14, cx, cy + R + 14);
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2;
    return [cx + rt * Math.cos(a), cy + rt * Math.sin(a)];
  });
  p.forEach(([x, y]) => kreis(s, x, y, 11, 2));
  // Sehne zwischen zwei Nachbarn (blau, gestrichelt)
  linie(s, p[0][0], p[0][1], p[1][0], p[1][1], 2, C.L, { 'stroke-dasharray': '6 4' });
  txt(s, (p[0][0] + p[1][0]) / 2 + 10, (p[0][1] + p[1][1]) / 2 - 6, 's', { 'font-size': FS, fill: C.L, 'font-style': 'italic' });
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
  const s = blatt(240, 'Lochplatte');
  poly(s, [[90, 110], [550, 110], [550, 200], [90, 200]]);
  [200, 440].forEach((x) => { kreis(s, x, 155, 16); mitte(s, x, 92, x, 218); });
  massW(s, 200, 440, 60, abst, 92);
  notiz(s, 90, 228, 'Gegenstück: zwei Zylinderstifte im gleichen Abstand');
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
  pts.forEach(([x, y], i) => { kreis(s, x, y, 12, 2); mitte(s, x - 20, y, x + 20, y); mitte(s, x, y - 20, x, y + 20); txt(s, x + 14, y - 14, String(i + 1), { 'font-size': 18, fill: C.L, 'font-weight': 600 }); });
  linie(s, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 1.6, C.L, { 'stroke-dasharray': '6 4' });
  const tx = 490, ty = 30;
  const zeilen = [['Pos.', 'X', 'Y'], ['1', String(p1[0]), String(p1[1])], ['2', String(p2[0]), String(p2[1])]];
  zeilen.forEach((z, r) => z.forEach((t, c) => {
    s.append(el('rect', { x: tx + c * 46, y: ty + r * 28, width: 46, height: 28, fill: r ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
    txt(s, tx + c * 46 + 23, ty + r * 28 + 20, t, { 'text-anchor': 'middle', 'font-size': 16, fill: r && c ? C.L : C.INK });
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
