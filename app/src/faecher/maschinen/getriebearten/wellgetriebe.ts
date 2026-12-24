// Harmonic-Drive-Getriebe: eigene, vereinfachte Zeichnungen.
// Schnitt mit Nummern 1–6 und Stirnansicht, in der die Zahneingriffe mit dem Wave Generator wandern.
// Farben: Antrieb grün, Flexspline und Abtrieb rot, Circular Spline blau, Gehäuse grau.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const GRUEN = '#5fbf4a', GRUEN_R = '#2f7d25';
const ROT = '#e0574f', ROT_R = '#9b2a24';
const BLAU = '#4f6fe0', BLAU_R = '#24399b';
const GEH = '#c9d3df', GEH_R = '#59636e';
const LAGER = '#d9d9d9';

const r = (s: S, x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.4) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke, 'stroke-width': sw }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.GRAU, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1), { d: 0.9 }) }));

function nummer(s: S, n: string, x: number, y: number, zx: number, zy: number) {
  s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.INK, 'stroke-width': 1.3 }));
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
  s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, n, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
}

function kugellager(s: S, x: number, y: number, w: number, h: number) {
  r(s, x, y, w, h, LAGER, '#777', 1);
  s.append(el('circle', { cx: x + w / 2, cy: y + h / 2, r: Math.min(w, h) * 0.32, fill: '#9a9a9a', stroke: '#555' }));
}

/** Längsschnitt (halbiert gedacht, oben und unten gleich). zeige = welche Nummern beschriftet werden. */
export function wellSchnitt(zeige: number[] = [1, 2, 3, 4, 5, 6], titel = 'Harmonic-Drive-Getriebe im Schnitt'): S {
  const s = blatt(330, titel);
  const cy = 170;
  // Gehäuse (6)
  r(s, 150, cy - 120, 330, 24, GEH, GEH_R);
  r(s, 150, cy + 96, 330, 24, GEH, GEH_R);
  r(s, 150, cy - 96, 22, 66, GEH, GEH_R);
  r(s, 150, cy + 30, 22, 66, GEH, GEH_R);
  r(s, 458, cy - 96, 22, 70, GEH, GEH_R);
  r(s, 458, cy + 26, 22, 70, GEH, GEH_R);
  // Circular Spline (4): starrer Ring mit Innenverzahnung, im Gehäuse fest
  r(s, 230, cy - 96, 46, 22, BLAU, BLAU_R);
  r(s, 230, cy + 74, 46, 22, BLAU, BLAU_R);
  for (let x = 232; x < 274; x += 7) {
    s.append(el('polygon', { points: `${x},${cy - 74} ${x + 3.5},${cy - 68} ${x + 7},${cy - 74}`, fill: BLAU_R }));
    s.append(el('polygon', { points: `${x},${cy + 74} ${x + 3.5},${cy + 68} ${x + 7},${cy + 74}`, fill: BLAU_R }));
  }
  // Flexspline (3): dünnwandiger Topf, vorne Aussenverzahnung, Boden am Abtrieb
  const fs = (y1: number, y2: number) => r(s, 228, y1, 170, y2 - y1, ROT, ROT_R, 1);
  fs(cy - 68, cy - 62);
  fs(cy + 62, cy + 68);
  r(s, 392, cy - 68, 8, 136, ROT, ROT_R, 1);
  // Antriebswelle (1) mit Wave Generator (2)
  r(s, 40, cy - 16, 230, 32, GRUEN, GRUEN_R);
  r(s, 236, cy - 56, 30, 112, GRUEN, GRUEN_R);
  kugellager(s, 234, cy - 62, 34, 10);
  kugellager(s, 234, cy + 52, 34, 10);
  kugellager(s, 172, cy - 40, 30, 22);
  kugellager(s, 172, cy + 18, 30, 22);
  // Abtriebswelle (5)
  r(s, 400, cy - 22, 210, 44, ROT, ROT_R);
  kugellager(s, 430, cy - 52, 28, 30);
  kugellager(s, 430, cy + 22, 28, 30);
  mitte(s, 20, cy, 625, cy);
  txt(s, 46, cy + 38, 'Antrieb', { 'font-size': 18.5, fill: C.GRAU });
  txt(s, 540, cy - 30, 'Abtrieb', { 'font-size': 18.5, fill: C.GRAU });
  const N: Record<number, [number, number, number, number]> = {
    1: [70, 60, 100, cy - 10],
    2: [250, 300, 252, cy + 40],
    3: [340, 40, 330, cy - 65],
    4: [190, 300, 253, cy + 86],
    5: [560, 290, 540, cy + 12],
    6: [430, 300, 400, cy + 108],
  };
  zeige.forEach((n) => nummer(s, String(n), ...N[n]));
  return s;
}

/** Stirnansicht: Circular Spline (Ring), Flexspline (Ellipse) und Wave Generator. w = Drehwinkel des Wave Generators in Grad. */
export function wellFront(w = 0, o: { pfeil?: boolean; titel?: string } = {}): S {
  const s = blatt(360, o.titel ?? 'Harmonic-Drive-Getriebe von vorne');
  const cx = 320, cy = 165, R = 128;
  const rad = (g: number) => (g * Math.PI) / 180;
  // Circular Spline: Ring mit Innenzähnen
  s.append(el('circle', { cx, cy, r: R + 22, fill: BLAU, stroke: BLAU_R, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy, r: R, fill: '#fff', stroke: BLAU_R, 'stroke-width': 1 }));
  for (let i = 0; i < 72; i++) {
    const a = rad(i * 5), a1 = rad(i * 5 - 1.6), a2 = rad(i * 5 + 1.6);
    s.append(el('polygon', { points: `${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} ${cx + (R - 7) * Math.cos(a)},${cy + (R - 7) * Math.sin(a)} ${cx + R * Math.cos(a2)},${cy + R * Math.sin(a2)}`, fill: BLAU_R }));
  }
  // Flexspline: elliptisch verformt, grosse Achse in Richtung w
  const g = el('g', { transform: `rotate(${w} ${cx} ${cy})` });
  s.append(g);
  const ra = R - 4, rb = R - 26;
  g.append(el('ellipse', { cx, cy, rx: ra, ry: rb, fill: ROT, stroke: ROT_R, 'stroke-width': 1.5 }));
  for (let i = 0; i < 70; i++) {
    const t = rad((i * 360) / 70), x = cx + ra * Math.cos(t), y = cy + rb * Math.sin(t);
    const nx = (Math.cos(t) / ra), ny = (Math.sin(t) / rb), n = Math.hypot(nx, ny);
    g.append(el('line', { x1: x, y1: y, x2: x + (nx / n) * 6, y2: y + (ny / n) * 6, stroke: ROT_R, 'stroke-width': 2 }));
  }
  g.append(el('ellipse', { cx, cy, rx: ra - 12, ry: rb - 12, fill: LAGER, stroke: '#777' }));
  // Wave Generator (elliptische Scheibe)
  g.append(el('ellipse', { cx, cy, rx: ra - 24, ry: rb - 24, fill: GRUEN, stroke: GRUEN_R, 'stroke-width': 1.5 }));
  g.append(el('circle', { cx, cy, r: 14, fill: '#fff', stroke: GRUEN_R }));
  // Eingriffszonen markieren
  [0, 180].forEach((d) => {
    const a = rad(w + d);
    s.append(el('circle', { cx: cx + (R - 3) * Math.cos(a), cy: cy + (R - 3) * Math.sin(a), r: 15, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  });
  if (o.pfeil) {
    s.append(el('path', { d: `M${cx + 40},${cy - 20} A45,45 0 0 1 ${cx + 20},${cy + 40}`, fill: 'none', stroke: C.M, 'stroke-width': 3 }));
  }
  txt(s, 18, 30, 'blau: Circular Spline (fest)', { 'font-size': 14, fill: BLAU_R });
  txt(s, 18, 50, 'rot: Flexspline', { 'font-size': 14, fill: ROT_R });
  txt(s, 18, 70, 'grün: Wave Generator', { 'font-size': 14, fill: GRUEN_R });
  txt(s, 18, 345, 'Orange Kreise: hier greifen die Zähne ein', { 'font-size': 14, fill: C.V });
  return s;
}
