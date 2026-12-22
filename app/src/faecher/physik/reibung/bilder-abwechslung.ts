// Bilder zu «Abwechslung Runde 1», Kapitel Reibung (r10–r15). Eigene Motive, Kräfte magenta, Geschwindigkeit orange.
// Referenzen: K0482 (Versuch zur Gleitreibzahl), K0483 (Lagerreibung), K0052 (Rillenkugellager).
import { C, blatt, boden, bolzen, el, geschw, gross, kiste, kraft, line, mittellinie, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

type S = SVGSVGElement;
const T = { 'font-size': 20 };
const HALO = { 'font-size': 20, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const rad = (d: number) => (d * Math.PI) / 180;
const kreis = (s: S, cx: number, cy: number, r: number, o: Record<string, string | number>) => s.append(el('circle', { cx, cy, r, ...o }));

/** Auto wird geschoben: Skizze mit allen Kräften (Lösungsbild r10). */
export function autoSchieben(o: { F: string; FG: string; FN: string; FR: string }) {
  const s = blatt(330, 'Auto wird von Hand geschoben');
  boden(s, 40, 222, 560, 14);
  s.append(el('path', { d: 'M170,196 L170,150 Q172,138 190,136 L232,130 L268,92 Q274,86 284,86 L376,86 Q386,86 392,94 L420,130 L470,138 Q486,142 486,160 L486,196 Z', fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M248,128 L278,98 L322,98 L322,128 Z M334,98 L374,98 L400,128 L334,128 Z', fill: '#eef4fb', stroke: C.STAHLRAND }));
  [232, 424].forEach((x) => { kreis(s, x, 194, 28, { fill: '#444', stroke: '#222' }); kreis(s, x, 194, 14, { fill: '#d7dbe2', stroke: '#555' }); });
  kraft(s, 72, 164, 166, 164, o.F, 104, 146, HALO);
  kraft(s, 328, 150, 328, 292, o.FG, 340, 296, HALO);
  kraft(s, 300, 312, 300, 226, o.FN, 288, 296, { ...HALO, 'text-anchor': 'end' });
  kraft(s, 206, 226, 120, 226, o.FR, 146, 262, HALO);
  geschw(s, 400, 60, 500, 60, 'v = konst.', 400, 44, T);
  return s;
}

/** Gleitlager und Rillenkugellager nebeneinander, Ansicht in Achsrichtung (r12). */
export function lagerVergleich(o: { FN: string; links: string; rechts: string }) {
  const s = blatt(330, 'Gleitlager und Wälzlager im Vergleich'), cy = 170;
  const L = 165, R = 475;
  // Gleitlager: Gehäuse, Lagerbuchse, Welle
  s.append(el('rect', { x: L - 104, y: cy - 90, width: 208, height: 180, rx: 8, fill: '#d7dbe2', stroke: '#555', 'stroke-width': 2 }));
  kreis(s, L, cy, 76, { fill: '#e3c38f', stroke: '#8a6a3a', 'stroke-width': 2 });
  kreis(s, L, cy, 58, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 });
  // Wälzlager: Aussenring, Kugeln, Innenring, Welle
  s.append(el('rect', { x: R - 104, y: cy - 90, width: 208, height: 180, rx: 8, fill: '#d7dbe2', stroke: '#555', 'stroke-width': 2 }));
  kreis(s, R, cy, 82, { fill: '#eef1f5', stroke: '#333', 'stroke-width': 2 });
  kreis(s, R, cy, 70, { fill: '#fff', stroke: '#333', 'stroke-width': 2 });
  kreis(s, R, cy, 48, { fill: '#eef1f5', stroke: '#333', 'stroke-width': 2 });
  for (let i = 0; i < 10; i++) { const a = rad(90 + i * 36); kreis(s, R + 59 * Math.cos(a), cy + 59 * Math.sin(a), 11, { fill: '#c9ced8', stroke: '#333', 'stroke-width': 1.5 }); }
  kreis(s, R, cy, 38, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 });
  for (const x of [L, R]) {
    mittellinie(s, x - 112, cy, x + 112, cy); mittellinie(s, x, cy - 60, x, cy + 100);
    bolzen(s, x, cy);
    kraft(s, x, 14, x, cy - 8, o.FN, x + 12, 34, HALO);
  }
  txt(s, L, 304, o.links, { ...T, 'text-anchor': 'middle' });
  txt(s, R, 304, o.rechts, { ...T, 'text-anchor': 'middle' });
  return s;
}

/** Versuch: Klotz mit Gewichten auf einer Platte, Zug über einen runden Kraftmesser (r13). */
export function reibVersuch() {
  const s = blatt(270, 'Versuch: Reibungszahl messen');
  s.append(el('rect', { x: 50, y: 198, width: 540, height: 20, fill: '#d7dbe2', stroke: '#555', 'stroke-width': 1.5 }));
  txt(s, 590, 246, 'Platte aus unbekanntem Werkstoff', { ...T, 'text-anchor': 'end' });
  s.append(el('rect', { x: 170, y: 144, width: 130, height: 54, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  txt(s, 235, 178, 'Stahl', { ...T, 'text-anchor': 'middle' });
  [126, 108, 90].forEach((y) => s.append(el('rect', { x: 200, y, width: 70, height: 18, rx: 2, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.5 })));
  kraft(s, 235, 18, 235, 88, 'F_N', 247, 42, T);
  line(s, 300, 170, 372, 170, { stroke: '#444', 'stroke-width': 2.5 });
  kreis(s, 406, 170, 34, { fill: '#fff', stroke: '#333', 'stroke-width': 3 });
  for (let i = 0; i <= 6; i++) { const a = rad(150 + i * 40), c = Math.cos(a), q = Math.sin(a); line(s, 406 + 24 * c, 170 + 24 * q, 406 + 30 * c, 170 + 30 * q, { 'stroke-width': 2 }); }
  line(s, 406, 170, 406 + 22 * Math.cos(rad(250)), 170 + 22 * Math.sin(rad(250)), { stroke: '#b3261e', 'stroke-width': 3 });
  kreis(s, 406, 170, 4, { fill: '#333' });
  txt(s, 406, 122, 'Kraftmesser', { ...T, 'text-anchor': 'middle' });
  line(s, 440, 170, 470, 170, { stroke: '#444', 'stroke-width': 2.5 });
  kraft(s, 470, 170, 560, 170, 'F', 548, 156, T);
  kraft(s, 168, 192, 90, 192, 'F_R', 100, 176, T);
  geschw(s, 440, 60, 540, 60, 'v = konst.', 440, 44, T);
  return s;
}

/** Zugkraft über der Zeit: haften, losreissen, gleiten (r14). */
export function losreissen(o: { FH: number; FG: number; max: number; schritt: number; t1: number; loes?: boolean }) {
  return D.linien({
    x: { max: 10, schritt: 2, zeichen: 't', einheit: 's', teil: 2 },
    y: { max: o.max, schritt: o.schritt, zeichen: 'F', einheit: 'N', teil: 2 },
    kurven: [{ pts: [[0, 0], [4, o.FH], [4.4, o.FG], [10, o.FG]], farbe: C.F }],
    punkte: o.loes ? [
      { x: 4, y: o.FH, ablesen: 'y', t: 'reisst los', lage: 'or' },
      { x: 8, y: o.FG, ablesen: 'y', t: 'gleitet', lage: 'ur' },
      { x: o.t1, y: (o.FH * o.t1) / 4, ablesen: true, t: 'haftet', lage: 'ur' },
    ] : [],
    titel: 'Zugkraft am Klotz über der Zeit',
  });
}

/** Kiste am schrägen Seil: F zerlegt in F_x und F_y (Lösungsbild r15). */
export function seilSchraeg(p: { al: number }, o: { F: string; Fx: string; Fy: string; FG: string; FN: string; FR: string; al: string }) {
  const s = blatt(340, 'Kiste am schrägen Seil'), a = rad(p.al), x = 330, y = 168, Lg = 200;
  const ex = x + Lg * Math.cos(a), ey = y - Lg * Math.sin(a), hell = { stroke: '#e08aa9' };
  boden(s, 60, 222, 520, 14);
  kiste(s, 200, 126, 130, 96);
  line(s, ex, y, ex, ey, { ...hell, 'stroke-dasharray': '6 5' });
  line(s, x, ey, ex, ey, { ...hell, 'stroke-dasharray': '6 5' });
  kraft(s, x, y, ex, y, o.Fx, x + 72, y + 28, HALO);
  kraft(s, x, y, x, ey, o.Fy, x - 12, ey + 6, { ...HALO, 'text-anchor': 'end' });
  kraft(s, x, y, ex, ey, o.F, ex - 6, ey - 14, { ...HALO, 'text-anchor': 'end' });
  s.append(el('path', { d: `M${x + 78},${y} A78,78 0 0 0 ${x + 78 * Math.cos(a)},${y - 78 * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
  txt(s, x + 86, y - 10, o.al, HALO);
  kraft(s, 280, 174, 280, 306, o.FG, 292, 304, HALO);
  kraft(s, 236, 316, 236, 226, o.FN, 224, 304, { ...HALO, 'text-anchor': 'end' });
  kraft(s, 198, 214, 104, 214, o.FR, 128, 198, HALO);
  return gross(s, 18);
}
