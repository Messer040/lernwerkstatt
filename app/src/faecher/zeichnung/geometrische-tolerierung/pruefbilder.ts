// Bilder zur Form- und Lageprüfung (nach Fachkunde Metall S. 58–67). Eigene Zeichnungen, nichts aus dem Buch.
// Koordinaten in Rastereinheiten (1 E = 4 px) wie in der GPS-Werkstatt. Formabweichungen stark überhöht.
import { C, el, ref, txt } from '../../../core/draw/svg';
import { z } from '../../../core/gps';
import { Zeichnung } from '../gps-werkstatt/bilder';
import { hs } from '../gps-werkstatt/aufgaben';

const E = 4;

/**
 * Schrift der breiten Prüfbilder (Stativ neben dem Teil) fürs Handy: alles unter 17,5 wird 17,5.
 * Das Bild ist 640 breit, bei 390 px Bildschirm also mindestens etwa 9 px (13.12., Optik).
 */
export function handySchrift(s: SVGSVGElement, min = 17.5): SVGSVGElement {
  for (const t of Array.from(s.querySelectorAll('text'))) {
    const fs = Number(t.getAttribute('font-size'));
    if (!fs || fs >= min) continue;
    t.setAttribute('font-size', String(min));
    // Zahlen in Kreisen (Messstelle, Zifferblatt) bleiben mittig: Grundlinie etwas tiefer.
    if (t.getAttribute('text-anchor') === 'middle') {
      const dy = t.textContent === '0' && fs === 13 ? 3.5 : (min - fs) * 0.35;
      t.setAttribute('y', String(Number(t.getAttribute('y')) + dy));
      if (t.textContent === '0' && fs === 13) t.setAttribute('x', String(Number(t.getAttribute('x')) + 1.5));
    }
  }
  return s;
}
/** Grauer Hinweis, gross genug fürs Handy (18). */
const nz = (d: Zeichnung, x: number, y: number, t: string) => txt(d.s, x * E, y * E, t, { 'font-size': 18, fill: C.GRAU });
const pfad = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${(x * E).toFixed(1)},${(y * E).toFixed(1)}`).join(' L') + ' Z';

/** Unrunder Querschnitt: r(θ) = R + a · cos(n · θ). Bei n = 3 ist das ein Gleichdick (überall gleich breit). */
function unrund(d: Zeichnung, cx: number, cy: number, R: number, a: number, n: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 120; i++) {
    const t = (i / 120) * 2 * Math.PI, r = R + a * Math.cos(n * (t - Math.PI / 2));
    pts.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]);
  }
  d.s.append(el('path', { d: pfad(pts), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  d.mitte(cx - R - 4, cy, cx + R + 4, cy);
  d.mitte(cx, cy - R - 4, cx, cy + R + 4);
}

/** Welle im Prisma (90°) oder auf der Messplatte (180°), Messuhr von oben. Anzeige in Hundertstel. */
export function prismaRundheit(alpha: 90 | 180, n: 2 | 3, wert: number): SVGSVGElement {
  const d = new Zeichnung(100, 'Rundheit im Prisma prüfen');
  const R = 15, cx = 70, tisch = 84;
  d.messtisch(22, 158, tisch, alpha === 180 ? 'Messplatte' : 'Messtisch');
  let cy: number;
  if (alpha === 90) {
    const apex = tisch - 8;
    cy = apex - R * Math.SQRT2;
    const top = cy + 5, h = apex - top;
    const pts: [number, number][] = [[cx - 26, top], [cx - h, top], [cx, apex], [cx + h, top], [cx + 26, top], [cx + 26, tisch], [cx - 26, tisch]];
    d.s.append(el('path', { d: pfad(pts), fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(d.s, (cx - 18) * E, (tisch - 2) * E, 'Prisma 90°', { 'font-size': 18, fill: C.INK });
  } else {
    cy = tisch - R;
  }
  unrund(d, cx, cy, R, 1.6, n);
  d.messuhr(cx, cy - R, wert / 100, tisch, 152);
  nz(d, 100, cy - 6, 'Welle wird');
  nz(d, 100, cy - 1, 'langsam gedreht');
  d.notiz(22, 97, `Uhr im Bild: Anzeige ${hs(wert)} mm`, true);
  return handySchrift(d.s);
}

/** Ring im Dreibackenfutter wird zum Gleichdick. Rechts: Zweipunktmessung zeigt überall dasselbe. */
export function dreibacken(): SVGSVGElement {
  const d = new Zeichnung(86, 'Dreibackenfutter und Gleichdick');
  // Futter
  const fx = 42, fy = 42;
  d.s.append(el('circle', { cx: fx * E, cy: fy * E, r: 30 * E, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.6 }));
  unrund(d, fx, fy, 14, 1.8, 3);
  for (const g of [90, 210, 330]) {
    const t = (g * Math.PI) / 180, ux = Math.cos(t), uy = -Math.sin(t);
    const r1 = 15.8, r2 = 27, b = 4;
    const p: [number, number][] = [
      [fx + ux * r1 - uy * b, fy + uy * r1 + ux * b], [fx + ux * r2 - uy * b, fy + uy * r2 + ux * b],
      [fx + ux * r2 + uy * b, fy + uy * r2 - ux * b], [fx + ux * r1 + uy * b, fy + uy * r1 - ux * b],
    ];
    d.s.append(el('path', { d: pfad(p), fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.6 }));
    d.s.append(el('line', { x1: (fx + ux * (r2 + 4)) * E, y1: (fy + uy * (r2 + 4)) * E, x2: (fx + ux * (r1 + 1)) * E, y2: (fy + uy * (r1 + 1)) * E, stroke: C.F, 'stroke-width': 2.4, 'marker-end': ref(d.s, 'F') }));
  }
  nz(d, 14, 82, 'Spannkräfte drücken den Ring');
  // Gleichdick zwischen zwei parallelen Messflächen
  const gx = 122, gy = 44;
  unrund(d, gx, gy, 14, 1.8, 3);
  const ob = gy - 15.8, un = gy + 12.2;
  d.linie(100, ob, 144, ob, 2);
  d.linie(100, un, 144, un, 2);
  d.mass(150, ob, 150, un, '');
  txt(d.s, 153 * E, (gy + 0) * E, 'D', { 'font-size': 18, fill: C.L });
  nz(d, 96, 70, 'Zweipunktmessung:');
  nz(d, 96, 75, 'D überall gleich');
  return d.s;
}

/** Welle zwischen Spitzen oder in Prismen an den Lagerzapfen. Messuhr am mittleren Teil, Messebenen 1–3. */
export function rundlaufBild(art: 'spitzen' | 'prismen', sym: 'lauf' | 'koaxialitaet', tol: string, wert: number): SVGSVGElement {
  const d = new Zeichnung(112, art === 'spitzen' ? 'Rundlauf zwischen Spitzen' : 'Rundlauf in Prismen');
  const y = 58, tisch = 92;
  d.rahmen(4, 2, [z(sym, tol, ['A-B'], sym === 'koaxialitaet' ? { zone: '⌀' } : {})], [[[66, 0], [66, 18], [70, 18], [70, y - 12]]]);
  d.messtisch(4, 156, tisch, 'Messtisch');
  if (art === 'spitzen') {
    for (const [x0, x1, tip] of [[4, 12, 16], [148, 156, 144]] as const) {
      d.s.append(el('rect', { x: Math.min(x0, x1) * E, y: (y - 6) * E, width: 8 * E, height: (tisch - y + 6) * E, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 }));
      const k = x0 < 100 ? 12 : 148;
      d.s.append(el('path', { d: pfad([[k, y - 4], [tip, y], [k, y + 4]]), fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 }));
    }
  }
  // Messuhr zuerst: die Säule steht hinter der Welle
  d.messuhr(98, y - 12, wert / 100, tisch, 116);
  // Welle: Zapfen A, Mittelteil (toleriert), Zapfen B
  d.welle([[16, y - 7], [44, y - 7], [44, y - 12], [110, y - 12], [110, y - 7], [144, y - 7], [144, y + 7], [110, y + 7], [110, y + 12], [44, y + 12], [44, y + 7], [16, y + 7]]);
  d.mitte(12, y, 148, y);
  d.markiere(46, y - 12, 108, y - 12);
  if (art === 'prismen') {
    d.prisma(22, 38, y + 7, tisch);
    d.prisma(122, 138, y + 7, tisch);
  }
  d.bezug(30, y - 7, 'A', 'up', 12);
  d.bezug(128, y - 7, 'B', 'up', 12);
  [56, 77, 98].forEach((x, i) => d.stelle(x, y + 4, i + 1));
  d.notiz(4, 109, `Uhr im Bild: Messebene 3, Anzeige ${hs(wert)} mm`, true);
  return handySchrift(d.s);
}

/** Leiste auf zwei Auflagen (eine höher), Messwerte als Punkte im Diagramm. Werte in Hundertstel. */
export function geradheitDiagramm(w: number[], zone?: { a: number; b: number; f: number }): SVGSVGElement {
  const d = new Zeichnung(92, 'Geradheit: Messwerte');
  const x0 = 26, dx = 28, yb = 76, sk = 2.4;
  const lo = Math.min(...w, zone ? Math.min(...w.map((_, i) => zone.a + zone.b * i)) : 0);
  const Y = (v: number) => yb - (v - lo) * sk;
  nz(d, 4, 8, 'Anzeige der Messuhr, überhöht gezeichnet');
  d.linie(x0 - 8, yb + 4, x0 + dx * (w.length - 1) + 8, yb + 4, 1);
  if (zone) {
    const xe = x0 + dx * (w.length - 1);
    for (const off of [0, zone.f]) {
      d.s.append(el('line', { x1: (x0 - 6) * E, y1: Y(zone.a - zone.b / dx * 6 + off) * E, x2: (xe + 6) * E, y2: Y(zone.a + zone.b * (w.length - 1) + zone.b / dx * 6 + off) * E, stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '8 5' }));
    }
  }
  w.forEach((v, i) => {
    const x = x0 + dx * i;
    d.s.append(el('line', { x1: x * E, y1: (yb + 4) * E, x2: x * E, y2: Y(v) * E, stroke: '#cfd6df', 'stroke-width': 1 }));
    d.s.append(el('circle', { cx: x * E, cy: (yb + 10) * E, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.4 }));
    txt(d.s, x * E, (yb + 10) * E + 6, String(i + 1), { 'text-anchor': 'middle', 'font-size': 18, fill: C.L });
    d.s.append(el('circle', { cx: x * E, cy: Y(v) * E, r: 6, fill: C.L }));
    txt(d.s, x * E, Y(v) * E - 12, hs(v), { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 });
  });
  return d.s;
}

/** Planglas auf der Messfläche eines Endmasses: n Interferenzstreifen. */
export function planglas(n: number): SVGSVGElement {
  const d = new Zeichnung(84, 'Planglas auf einem Endmass');
  const cx = 62, cy = 42, r = 26;
  d.teil([[24, 24], [100, 24], [100, 60], [24, 60]]);
  d.s.append(el('circle', { cx: cx * E, cy: cy * E, r: r * E, fill: '#e3f0fb', stroke: C.L, 'stroke-width': 2 }));
  const sp = (2 * r) / (n + 1);
  for (let k = 1; k <= n; k++) {
    const xs = cx - r + k * sp;
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const yy = cy - r + (i / 60) * 2 * r;
      const x = xs - 2 + 4 * (1 - ((yy - cy) / r) ** 2);
      if ((x - cx) ** 2 + (yy - cy) ** 2 <= (r - 0.8) ** 2) pts.push(`${(x * E).toFixed(1)},${(yy * E).toFixed(1)}`);
    }
    d.s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 3.2 }));
  }
  nz(d, 108, 30, 'Planglas');
  nz(d, 108, 36, '(von oben)');
  nz(d, 108, 52, 'Messfläche');
  nz(d, 108, 58, 'des Endmasses');
  d.notiz(24, 78, 'Zähle die dunklen Streifen.', true);
  return d.s;
}

/** Richtwaage auf einem Maschinenbett, Libelle vergrössert: Blase um n Teilstriche aus der Mitte. */
export function richtwaage(n: number, L: string): SVGSVGElement {
  const d = new Zeichnung(90, 'Richtwaage');
  // Libelle vergrössert
  d.s.append(el('rect', { x: 30 * E, y: 10 * E, width: 100 * E, height: 14 * E, rx: 7 * E, fill: '#f4fbe8', stroke: C.INK, 'stroke-width': 1.6 }));
  for (let k = -6; k <= 6; k++) {
    const x = 80 + k * 6;
    d.s.append(el('line', { x1: x * E, y1: 10 * E, x2: x * E, y2: (k === 0 ? 16 : 13) * E, stroke: C.INK, 'stroke-width': k === 0 ? 2 : 1 }));
  }
  d.s.append(el('ellipse', { cx: (80 + n * 6) * E, cy: 17 * E, rx: 9 * E, ry: 4.6 * E, fill: '#fff', stroke: C.M, 'stroke-width': 2 }));
  txt(d.s, 80 * E, 32 * E, 'Libelle vergrössert, Mitte = langer Strich', { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
  // Bett und Waage
  d.teil([[8, 62], [152, 62], [152, 74], [8, 74]]);
  d.s.append(el('rect', { x: 64 * E, y: 52 * E, width: 32 * E, height: 10 * E, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.6 }));
  d.s.append(el('line', { x1: 80 * E, y1: 36 * E, x2: 80 * E, y2: 51 * E, stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }));
  d.mass(8, 80, 152, 80, '');
  txt(d.s, 80 * E, 78 * E, `Maschinenbett L = ${L}`, { 'text-anchor': 'middle', 'font-size': 18, fill: C.L });
  nz(d, 100, 58, 'Richtwaage');
  return d.s;
}

/** Rundheitsprofil vom Formmessgerät mit zwei konzentrischen Kreisen. */
export function rundheitsprofil(): SVGSVGElement {
  const d = new Zeichnung(92, 'Rundheitsprofil');
  const cx = 56, cy = 46, R = 30;
  const rf = (t: number) => R + 2.2 * Math.sin(5 * t) + 1.4 * Math.cos(3 * t + 1) + 0.6 * Math.sin(11 * t);
  const pts: [number, number][] = [];
  let mn = 1e9, mx = 0;
  for (let i = 0; i < 360; i++) {
    const t = (i / 360) * 2 * Math.PI, r = rf(t);
    mn = Math.min(mn, r); mx = Math.max(mx, r);
    pts.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]);
  }
  for (const [r, f] of [[mx, 'Kreis aussen'], [mn, 'Kreis innen']] as const) {
    d.s.append(el('circle', { cx: cx * E, cy: cy * E, r: r * E, fill: 'none', stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '7 4' }));
    void f;
  }
  d.s.append(el('path', { d: pfad(pts), fill: 'none', stroke: C.V, 'stroke-width': 2.6 }));
  d.s.append(el('circle', { cx: cx * E, cy: cy * E, r: 4, fill: C.INK }));
  nz(d, 96, 22, 'orange: Messprofil');
  nz(d, 96, 30, 'blau: zwei Kreise mit');
  nz(d, 96, 36, 'gemeinsamer Mitte');
  nz(d, 96, 50, 'bis 3600 Messpunkte');
  nz(d, 96, 56, 'pro Umdrehung');
  nz(d, 96, 70, 'Abweichung stark');
  nz(d, 96, 76, 'überhöht gezeichnet');
  return d.s;
}
