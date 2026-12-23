// Bilder zu ISO 14405-1, -2, -3 nach Normen-Auszug 2.5.10–2.5.12 (eigene Teile und Werte, keine Buchbilder).
// welleSpez: Mass-Spezifikation mit Modifikatoren (Tab. 70/1). abstandStufe: ±-Abstand mehrdeutig (Fig. 76/1).
// lochPlatte: Abstände in zwei Richtungen (Fig. 77/2). radiusTeil: Radius (Fig. 77/1).
// winkelSpez: Winkelgrössenmass an Keil oder Kegelstumpf (Tab. 79/1, 79/2). konsole: zwei Allgemeintoleranzen.
import { C, LB, MASS, blatt, el, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, kreisBuchstabe, tedMass } from '../../../core/draw/gps';
import { z } from '../../../core/gps';

const FILL = '#eef2f7';
const umriss = (s: SVGSVGElement, pts: number[][]) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: FILL, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));

/** Breite eines Textstücks in Geist (geschätzt). */
const tb = (t: string, fs: number) => [...t].reduce((a, c) => a + (c === ',' || c === '.' || c === ' ' ? 0.3 : c === '°' || c === "'" ? 0.4 : 0.6) * fs, 0);

/**
 * Mass-Spezifikation aus Teilen: «(GX)» = eingekreistes Symbol, «<>» = Doppelpfeil (zwischen), sonst Text.
 * Mittig bei cx, Grundlinie y. dreh = um −90° gedreht (für Masse an senkrechten Masslinien).
 */
export function spez(s: SVGSVGElement, cx: number, y: number, teile: string[], o: { fs?: number; dreh?: boolean; farbe?: string } = {}) {
  const fs = o.fs ?? 17, farbe = o.farbe ?? C.L, luecke = fs * 0.45;
  const breiten = teile.map((t) => (t === '<>' ? fs * 2.4 : /^\(.+\)$/.test(t) ? (t.length - 2 === 1 ? fs * 1.25 : fs * (0.62 * (t.length - 2) + 0.7)) : tb(t, fs)));
  const gesamt = breiten.reduce((a, b) => a + b, 0) + luecke * (teile.length - 1);
  const g = el('g', o.dreh ? { transform: `rotate(-90 ${cx} ${y})` } : {});
  s.append(g);
  let x = cx - gesamt / 2;
  const mitteY = y - fs * 0.36;
  teile.forEach((t, i) => {
    const w = breiten[i];
    if (t === '<>') {
      g.append(el('line', { x1: x + 4, y1: mitteY, x2: x + w - 4, y2: mitteY, stroke: farbe, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
    } else if (/^\(.+\)$/.test(t)) {
      const b = t.slice(1, -1);
      if (b.length === 1) kreisBuchstabe(g as unknown as SVGSVGElement, b, x + w / 2, mitteY, fs * 0.6, farbe);
      else {
        g.append(el('rect', { x: x + 1, y: mitteY - fs * 0.6, width: w - 2, height: fs * 1.2, rx: fs * 0.6, fill: 'none', stroke: farbe, 'stroke-width': 1.2 }));
        const e = el('text', { x: x + w / 2, y: mitteY + fs * 0.33, 'text-anchor': 'middle', 'font-size': fs * 0.9, fill: farbe });
        e.textContent = b;
        g.append(e);
      }
    } else {
      const e = el('text', { x, y, 'font-size': fs, fill: farbe });
      e.textContent = t;
      g.append(e);
    }
    x += w + luecke;
  });
  return gesamt;
}

/** Welle (Achse senkrecht) mit 1 bis 3 Bunden gleichen Durchmessers und der Spezifikation am Durchmesser. */
export function welleSpez(teile: string[], o: { bunde?: 1 | 2 | 3; zwischen?: boolean } = {}): SVGSVGElement {
  const n = o.bunde ?? 1;
  const s = blatt(300, 'Welle mit Mass-Spezifikation');
  const x0 = 250, x1 = 390, y0 = 110, y1 = 262;
  if (n === 1) umriss(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  else {
    const bh = n === 2 ? 52 : 36, gap = (y1 - y0 - n * bh) / (n - 1);
    for (let i = 0; i < n - 1; i++) {
      const ya = y0 + i * (bh + gap) + bh;
      umriss(s, [[x0 + 24, ya], [x1 - 24, ya], [x1 - 24, ya + gap], [x0 + 24, ya + gap]]);
    }
    for (let i = 0; i < n; i++) {
      const ya = y0 + i * (bh + gap);
      umriss(s, [[x0, ya], [x1, ya], [x1, ya + bh], [x0, ya + bh]]);
    }
  }
  mittellinie(s, 320, y0 - 14, 320, y1 + 14);
  // Durchmesser oben: Masshilfslinien ab der Kante
  massH(s, x0, x1, 72, '', y0);
  spez(s, 320, 54, teile); // über den Masshilfslinien, auch bei langen Angaben
  if (o.zwischen) {
    for (const [b, y] of [['A', 140], ['B', 232]] as [string, number][]) {
      line(s, x1, y, x1 + 22, y, { 'stroke-width': 1.4 });
      txt(s, x1 + 28, y + 6, b, { 'font-size': 17, fill: C.L });
    }
  }
  return s;
}

/** Stufenteil: Abstand zweier Flächen gleicher Richtung. Links die Zeichnung, rechts das reale Teil (übertrieben). */
export function abstandStufe(mass: string): SVGSVGElement {
  const s = blatt(330, 'Abstand zweier Flächen mit Plus-Minus-Toleranz');
  txt(s, 30, 26, 'Zeichnung', { 'font-size': 17, fill: C.GRAU });
  txt(s, 350, 26, 'Reales Teil (übertrieben)', { 'font-size': 17, fill: C.GRAU });
  // Zeichnung: linke Fläche x = 40, Stufenfläche x = 160
  umriss(s, [[40, 170], [160, 170], [160, 100], [290, 100], [290, 262], [40, 262]]);
  line(s, 40, 168, 40, 66); line(s, 160, 98, 160, 66);
  line(s, 40, 72, 160, 72, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, 100, 66, mass, { 'text-anchor': 'middle', fill: C.L, 'font-size': 17 });
  // Reales Teil: linke Fläche schief, Stufenfläche gerade
  const lo = 372, lu = 360, st = 480;
  umriss(s, [[lo, 170], [st, 170], [st, 100], [610, 100], [610, 262], [lu, 262]]);
  const v = { stroke: C.V, 'stroke-width': 1.4 };
  line(s, lo, 168, lo, 66, { ...v, 'stroke-dasharray': '5 4' }); line(s, st, 98, st, 66, { ...v, 'stroke-dasharray': '5 4' });
  line(s, lo, 72, st, 72, { ...v, 'marker-start': ref(s, 'V'), 'marker-end': ref(s, 'V') });
  txt(s, (lo + st) / 2, 66, 'a', { 'text-anchor': 'middle', fill: C.V, 'font-size': 18, 'font-weight': 600 });
  line(s, lu, 264, lu, 300, { ...v, 'stroke-dasharray': '5 4' }); line(s, st, 172, st, 300, { ...v, 'stroke-dasharray': '5 4' });
  line(s, lu, 294, st, 294, { ...v, 'marker-start': ref(s, 'V'), 'marker-end': ref(s, 'V') });
  txt(s, (lu + st) / 2, 288, 'b', { 'text-anchor': 'middle', fill: C.V, 'font-size': 18, 'font-weight': 600 });
  txt(s, 30, 312, 'a ≠ b', { 'font-size': 18, fill: C.V, 'font-weight': 600 });
  return s;
}

/** Platte mit Bohrung, bemasst von zwei Kanten. eindeutig = Masse im Kästchen und Positionstoleranz mit Bezügen. */
export function lochPlatte(p: { l1: number; l2: number; d: number; t: string; pos: string }, eindeutig: boolean): SVGSVGElement {
  const s = blatt(350, eindeutig ? 'Bohrung mit Positionstoleranz' : 'Bohrung mit Plus-Minus-Abständen');
  const x0 = 170, x1 = 470, y0 = 70, y1 = 270, k = 3.2;
  const cx = x0 + p.l1 * k, cy = y1 - p.l2 * k, r = (p.d * k) / 2;
  umriss(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, cx - r - 14, cy, cx + r + 14, cy);
  mittellinie(s, cx, cy - r - 14, cx, cy + r + 14);
  // L1 unten, L2 links (Masshilfslinien: Mittellinien verlängert)
  line(s, cx, cy + r + 14, cx, 312, { stroke: C.INK });
  line(s, x0, y1 + 2, x0, 312);
  line(s, x0, 306, cx, 306, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, cx - r - 14, cy, 122, cy);
  line(s, x0 - 2, y1, 122, y1);
  line(s, 128, cy, 128, y1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = (cy + y1) / 2;
  if (eindeutig) {
    tedMass(s, (x0 + cx) / 2, 290, String(p.l1));
    const e = el('g', { transform: `rotate(-90 112 ${my})` });
    s.append(e);
    tedMass(e as unknown as SVGSVGElement, 112, my, String(p.l2));
  } else {
    txt(s, (x0 + cx) / 2, 300, `${p.l1} ${p.t}`, { 'text-anchor': 'middle', fill: C.L, 'font-size': MASS.schrift + 2 });
    txt(s, 122, my, `${p.l2} ${p.t}`, { 'text-anchor': 'middle', fill: C.L, 'font-size': MASS.schrift + 2, transform: `rotate(-90 122 ${my})` });
  }
  // Durchmesser mit Hinweislinie nach rechts oben
  const a = Math.PI / 4, hx = cx + r * Math.cos(a), hy = cy - r * Math.sin(a);
  const kx = hx + 50, ky = 40;
  s.append(el('polyline', { points: `${kx + 110},${ky} ${kx},${ky} ${hx},${hy}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') }));
  txt(s, kx + 6, ky - 6, `⌀${p.d}`, { fill: C.L, 'font-size': MASS.schrift + 2 });
  if (eindeutig) {
    const zeile = [z('position', p.pos, ['A', 'B'], { zone: '⌀' })];
    indikator(s, kx + 58, ky - 28, zeile);
    bezug(s, x0 + 230, y1, 'A', 'down', 12);
    bezug(s, x0, y0 + 40, 'B', 'left', 12);
  }
  return s;
}

/** Viertelkreis-Teil mit Radius. eindeutig = R im Kästchen und Flächenprofil. */
export function radiusTeil(r: number, t: string, eindeutig: boolean): SVGSVGElement {
  const s = blatt(300, eindeutig ? 'Radius mit Flächenprofil' : 'Radius mit Plus-Minus-Toleranz');
  const ox = 200, oy = 260, R = 190;
  s.append(el('path', { d: `M${ox},${oy} L${ox},${oy - R} A${R},${R} 0 0 1 ${ox + R},${oy} Z`, fill: FILL, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  const a = (55 * Math.PI) / 180, px = ox + R * Math.cos(a), py = oy - R * Math.sin(a);
  const kx = px + 60, ky = py - 60;
  s.append(el('polyline', { points: `${kx + (eindeutig ? 50 : 100)},${ky} ${kx},${ky} ${px},${py}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') }));
  if (eindeutig) {
    tedMass(s, kx + 26, ky - 14, `R${r}`);
    const b = (25 * Math.PI) / 180, qx = ox + R * Math.cos(b), qy = oy - R * Math.sin(b);
    const zeile = [z('flaechenprofil', t)];
    const fx = qx + 70, fy = qy - 50;
    hinweislinie(s, [[fx, fy + 15], [qx + 20, fy + 15], [qx, qy]]);
    indikator(s, fx, fy, zeile);
  } else {
    txt(s, kx + 6, ky - 6, `R${r} ${t}`, { fill: C.L, 'font-size': MASS.schrift + 2 });
  }
  return s;
}

/**
 * Kegelstumpf (Achse waagrecht, mit Mittellinie) oder abgeschnittener Keil (Seitenansicht) mit Öffnungswinkel alpha.
 * Winkelmass als Bogen links vom grossen Ende, Spezifikation gedreht am Bogen.
 */
export function winkelSpez(art: 'kegel' | 'keil', alpha: number, teile: string[]): SVGSVGElement {
  const s = blatt(340, art === 'kegel' ? 'Kegelstumpf mit Winkelgrössenmass' : 'Abgeschnittener Keil mit Winkelgrössenmass');
  txt(s, 20, 28, art === 'kegel' ? 'Kegelstumpf' : 'Keil, Seitenansicht', { 'font-size': 17, fill: C.GRAU });
  const ay = 175, xg = 230, Rg = 110, h = Math.tan(((alpha / 2) * Math.PI) / 180);
  const L = Math.min(210, (Rg - 30) / h), xk = xg + L, rk = Rg - L * h;
  umriss(s, [[xg, ay - Rg], [xk, ay - rk], [xk, ay + rk], [xg, ay + Rg]]);
  if (art === 'kegel') mittellinie(s, xg - 16, ay, xk + 16, ay);
  // Bogen um die Spitze, links vom grossen Ende
  const sx = xg + Rg / h, Rb = sx - (xg - 46), wa = (alpha / 2) * Math.PI / 180;
  const bx = sx - Rb * Math.cos(wa), by = Rb * Math.sin(wa);
  for (const sg of [-1, 1]) line(s, xg, ay + sg * Rg, sx - (Rb + 8) * Math.cos(wa), ay + sg * (Rb + 8) * Math.sin(wa));
  s.append(el('path', { d: `M${bx},${ay - by} A${Rb},${Rb} 0 0 0 ${bx},${ay + by}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  spez(s, sx - Rb - 8, ay, teile, { dreh: true });
  return s;
}

/** Geschweisste Konsole (Platte, Vorderansicht) mit zwei Bohrungen und zwei Allgemeintoleranz-Angaben. */
export function konsole(a: number, b: number, c: number): SVGSVGElement {
  const s = blatt(330, 'Geschweisste Konsole mit zwei Allgemeintoleranzen');
  const x0 = 110, w = 420, k = w / c, y0 = 100, y1 = 200, ym = 150;
  umriss(s, [[x0, y0], [x0 + w, y0], [x0 + w, y1], [x0, y1]]);
  for (const v of [a, b]) {
    const cx = x0 + v * k;
    s.append(el('circle', { cx, cy: ym, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, cx - 26, ym, cx + 26, ym);
    mittellinie(s, cx, ym + 26, cx, y0 + 4);
  }
  const fz = (v: number) => String(v).replace('.', ',');
  massH(s, x0, x0 + a * k, 70, fz(a), y0 - 2);
  massH(s, x0, x0 + b * k, 44, fz(b), y0 - 2);
  massH(s, x0, x0 + w, 236, fz(c), y1 + 2);
  txt(s, x0, 280, 'Allgemeintoleranzen ISO 13920-B', { 'font-size': 17, fill: C.INK });
  txt(s, x0, 308, 'Allgemeintoleranzen ISO 2768-m', { 'font-size': 17, fill: C.INK });
  return s;
}
