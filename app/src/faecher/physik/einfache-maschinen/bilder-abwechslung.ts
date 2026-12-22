// Bilder zu «Abwechslung Runde 1», Kapitel Einfache Maschinen (m47–m52). Eigene Motive.
// Referenzen: K0505, K0506 (Keil, Kräfte an den Wangen), K0511 (Schraubenflaschenzug), K0500 (schiefe Ebene).
import { C, blatt, el, gross, kraft, line, massH, massV, mittellinie, ref, txt, zahnrad } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';
import { ebene } from './bilder';

type S = SVGSVGElement;
const T = { 'font-size': 20 };
const HALO = { 'font-size': 20, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const rad = (d: number) => (d * Math.PI) / 180;
const kreis = (s: S, cx: number, cy: number, r: number, o: Record<string, string | number>) => s.append(el('circle', { cx, cy, r, ...o }));

/** Stahlkeil im Spalt eines Baumstamms (Blick auf die Stirnseite). FN: Kräfte rechtwinklig auf die Wangen, FR: Haftreibung hält den Keil fest. */
export function spaltkeil(p: { be: number }, o: { F?: string; FN?: string; FR?: string; be: string; halb?: boolean }) {
  const s = blatt(370, 'Keil im Baumstamm'), cx = 320, yS = 240, H = 172;
  const h = rad(Math.max(24, Math.min(56, p.be)) / 2), tn = Math.tan(h);
  // Stamm mit Rinde und Jahrringen
  kreis(s, cx, 226, 132, { fill: '#8a6a3a', stroke: '#5b4423', 'stroke-width': 2 });
  kreis(s, cx, 226, 122, { fill: C.HOLZ, stroke: '#8a6a3a' });
  [96, 70, 44].forEach((r) => kreis(s, cx, 226, r, { fill: 'none', stroke: '#c9a24f', 'stroke-width': 1.5 }));
  // Spalt unter der Keilspitze
  s.append(el('polygon', { points: `${cx - 9},${yS - 20} ${cx + 9},${yS - 20} ${cx + 2},318 ${cx - 2},322`, fill: '#4a3719' }));
  s.append(el('polygon', { points: `${cx},${yS} ${cx - H * tn},${yS - H} ${cx + H * tn},${yS - H}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  mittellinie(s, cx, yS - H - 8, cx, yS + 14);
  if (o.F) kraft(s, cx, 8, cx, yS - H - 2, o.F, cx + 14, 30, HALO);
  // Punkt auf der Wange, r Einheiten über der Spitze (Seite q = −1 links, +1 rechts)
  const W = (q: number, r: number, a = 0) => [cx + q * (r * Math.sin(h) + a * Math.cos(h)), yS - r * Math.cos(h) + a * Math.sin(h)];
  if (o.FN) for (const q of [-1, 1]) {
    const a = W(q, 78, 118), b = W(q, 78, 1);
    kraft(s, a[0], a[1], b[0], b[1], o.FN, a[0] + q * 10, a[1] + 8, { ...HALO, 'text-anchor': q < 0 ? 'end' : 'start' });
  }
  if (o.FR) for (const q of [-1, 1]) {
    const a = W(q, 152, 6), b = W(q, 84, 6), t = W(q, 122, 18);
    kraft(s, a[0], a[1], b[0], b[1], o.FR, t[0], t[1] + 4, { ...HALO, 'text-anchor': q < 0 ? 'end' : 'start' });
  }
  // Keilwinkel mit Hinweislinie
  const R = 146, l = [cx - R * Math.sin(h), yS - R * Math.cos(h)], r = o.halb ? [cx, yS - R] : [cx + R * Math.sin(h), yS - R * Math.cos(h)];
  s.append(el('path', { d: `M${l[0]},${l[1]} A${R},${R} 0 0 1 ${r[0]},${r[1]}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  const mx = o.halb ? cx - R * Math.sin(h / 2) : cx - R * Math.sin(h / 2), my = yS - R * Math.cos(h / 2);
  line(s, mx, my, 226, 40);
  line(s, 226, 40, 210, 40);
  txt(s, 204, 46, o.be, { ...T, 'text-anchor': 'end' });
  return s;
}

/** Schraubenflaschenzug (Prinzip): Haspelrad und Schnecke auf einer Welle, Schneckenrad und Kettennuss auf der anderen, lose Rolle mit Last. */
export function schraubenflaschenzug(o: { F1: string; F2: string; d1: string; d2: string; z1: string; z2: string }) {
  const s = blatt(490, 'Schraubenflaschenzug'), yw = 188, xr = 390, yr = 106, xh = 170;
  const kette = (x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: '#333', 'stroke-width': 4.5, 'stroke-dasharray': '9 4', 'stroke-linecap': 'butt' });
  // Schneckenwelle mit Lagern
  s.append(el('rect', { x: 140, y: yw - 7, width: 384, height: 14, fill: '#d7dbe2', stroke: '#333', 'stroke-width': 1.5 }));
  for (const x of [292, 482]) for (const y of [yw - 25, yw + 7]) s.append(el('rect', { x, y, width: 26, height: 18, fill: ref(s, 'hat'), stroke: '#333', 'stroke-width': 1.5 }));
  // Schneckenrad mit Kettennuss
  zahnrad(s, xr, yr, 60, 30, { h: 9, nabe: false });
  // Schnecke mit Gewindegängen
  s.append(el('rect', { x: 334, y: yw - 22, width: 112, height: 44, fill: '#c9ced8', stroke: '#333', 'stroke-width': 2 }));
  for (let x = 342; x < 436; x += 14) line(s, x, yw + 22, x + 9, yw - 22, { stroke: '#555', 'stroke-width': 1.5 });
  kreis(s, xr, yr, 30, { fill: '#e3c38f', stroke: '#8a6a3a', 'stroke-width': 2 });
  kreis(s, xr, yr, 10, { fill: '#d7dbe2', stroke: '#333', 'stroke-width': 1.5 });
  mittellinie(s, xr - 78, yr, xr + 78, yr); mittellinie(s, xr, yr - 78, xr, yr + 70);
  mittellinie(s, 124, yw, 536, yw);
  // Haspelrad in Seitenansicht
  s.append(el('rect', { x: xh - 14, y: yw - 78, width: 28, height: 156, rx: 3, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  line(s, xh - 5, yw - 78, xh - 5, yw + 78, { stroke: C.STAHLRAND }); line(s, xh + 5, yw - 78, xh + 5, yw + 78, { stroke: C.STAHLRAND });
  kette(xh, yw - 74, xh, 316);
  kraft(s, xh, 316, xh, 386, o.F1, xh - 14, 378, { ...HALO, 'text-anchor': 'end' });
  massV(s, yw - 78, yw + 78, 96, o.d1, xh - 14);
  // Lastkette: fest am Gehäuse – lose Rolle – Kettennuss
  const xl = 360, yl = 330, R = 60;
  s.append(el('rect', { x: xl - R - 9, y: yw + 25, width: 18, height: 26, rx: 5, fill: C.GESTELL, stroke: '#333', 'stroke-width': 1.5 }));
  kreis(s, xl, yl, R - 3, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 });
  kette(xl - R, yw + 44, xl - R, yl);
  kette(xr + 30, yr, xl + R, yl);
  s.append(el('path', { d: `M${xl - R},${yl} A${R},${R} 0 0 0 ${xl + R},${yl}`, fill: 'none', stroke: '#333', 'stroke-width': 4.5, 'stroke-dasharray': '9 4' }));
  s.append(el('rect', { x: xl - 9, y: yl - 12, width: 18, height: 86, rx: 8, fill: C.GESTELL, stroke: '#333', 'stroke-width': 1.5 }));
  kreis(s, xl, yl, 5, { fill: '#333' });
  s.append(el('rect', { x: xl - 34, y: yl + 74, width: 68, height: 34, rx: 3, fill: '#d7dbe2', stroke: '#333', 'stroke-width': 2 }));
  kraft(s, xl, yl + 91, xl, yl + 152, o.F2, xl + 14, yl + 146, HALO);
  // Namen
  const name = (y: number, zeilen: string[], x: number, yz: number) => {
    line(s, x, yz, 494, y - 6); kreis(s, x, yz, 2.5, { fill: C.INK });
    zeilen.forEach((t, i) => txt(s, 500, y + i * 23, t, HALO));
  };
  name(32, ['Schneckenrad', o.z2], xr + 34, yr - 38);
  name(94, ['Kettennuss', o.d2], xr + 18, yr - 12);
  name(262, ['Schnecke', o.z1], 438, yw + 12);
  txt(s, 124, 92, 'Haspelrad', { ...T, 'text-anchor': 'middle' });
  txt(s, 278, 398, 'lose Rolle', { ...T, 'text-anchor': 'end' });
  line(s, 282, 392, xl - 34, yl + 38);
  return gross(s, 20); // am Handy sonst unter 9 px
}

/** F_H und F_N über dem Neigungswinkel. */
export function ebeneKurven(p: { FG: number }, o: { namen: boolean }) {
  const k = p.FG / 10;
  return D.linien({
    x: { max: 90, schritt: 15, zeichen: 'α', einheit: '°' }, y: { max: p.FG, schritt: 2 * k, zeichen: 'F', einheit: 'N' },
    kurven: [{ f: (x) => p.FG * Math.sin(rad(x)), farbe: C.F }, { f: (x) => p.FG * Math.cos(rad(x)), farbe: C.R, strich: true }],
    punkte: [
      { x: 60, y: p.FG * Math.sin(rad(60)), t: o.namen ? 'F_H (Kurve 1)' : 'Kurve 1', lage: 'ol', farbe: C.F },
      { x: 72, y: p.FG * Math.cos(rad(72)), t: o.namen ? 'F_N (Kurve 2)' : 'Kurve 2', lage: 'ul', farbe: C.R },
    ],
    titel: 'Hangabtriebskraft und Normalkraft über dem Neigungswinkel',
  });
}

/** Skizze Passstrasse: Steigung = Höhe durch waagrechte Länge (Lösungsbild m51). */
export function passstrasse(o: { al: string; st: string }) {
  const s = ebene({ al: 18 }, { FG: 'F_G', FH: 'F_H', FN: 'F_N', comp: [44, 74], h: o.st, l: 's', al: o.al });
  s.setAttribute('viewBox', '0 0 640 350');
  s.setAttribute('data-blatt', '640 350');
  s.querySelector('rect')?.setAttribute('height', '350');
  massH(s, 110, 110 + 400 * Math.cos(rad(18)), 330, 'waagrecht 100 %', 262);
  return s;
}
