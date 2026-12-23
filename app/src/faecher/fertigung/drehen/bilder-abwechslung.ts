// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Drehen (dr64, dr66, dr67). Eigene Motive.
// Längen blau, Vorschub orange, Kräfte magenta. Absätze der Welle mit Volllinie über den ganzen Durchmesser.
import { C, blatt, gross, kraft, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { linien } from '../../mathe/diagramme/bilder';
import { futter, poly, rect } from './bilder';

const T = { 'font-size': 19 };

/** Durchmesser im Werkstück bemasst, Masszahl neben der Mittellinie (nicht darauf). */
export function dMass(s: SVGSVGElement, x: number, y: number, r: number, t: string) {
  line(s, x, y - r, x, y + r, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = y + Math.max(r * 0.5, 30);
  txt(s, x - 6, my, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': 19, transform: `rotate(-90 ${x - 6} ${my})` });
}

/** Zapfen an der Stange: Rohteil gestrichelt, Schnitte, Weg des Meissels mit Anlauf (dr64). */
export function zapfen(o: { D: number; d: number; l: number; la: number; i: number; t: string; L: string }) {
  const s = blatt(400, 'Zapfen mit Schulter, Rohteil und Vorschubweg');
  const y = 180, xf = 90, xs = 235, k = Math.min(300 / o.l, 8), kr = Math.min(190 / o.D, 4.2), R = (o.D / 2) * kr, r = (o.d / 2) * kr, xe = xs + o.l * k, xa = xe + Math.max(o.la * k, 26);
  futter(s, xf, y, R);
  rect(s, xf + 26, y - R, xs - xf - 26, 2 * R);
  rect(s, xs, y - r, xe - xs, 2 * r);
  // Rohteil: Umriss vor der Bearbeitung, Strich-Zweipunktlinie
  for (const m of [-1, 1]) {
    line(s, xs, y + m * R, xe, y + m * R, { 'stroke-dasharray': strichpunkt(xe - xs, { punkte: 2 }) });
    line(s, xe, y + m * R, xe, y + m * r);
  }
  // Schnitte oben
  const dy = (R - r) / o.i;
  for (let n = 1; n <= o.i; n++) line(s, xa, y - R + n * dy, xs + 3, y - R + n * dy, { stroke: C.V, 'stroke-width': 1.8, 'marker-end': ref(s, 'V') });
  mittellinie(s, xf - 46, y, xa + 30, y);
  poly(s, [[xa, y - r], [xa + 22, y - r - 26], [xa + 22, y - r - 84], [xa + 50, y - r - 84], [xa + 50, y - r - 30], [xa + 12, y - r - 6]], '#7d8794');
  massH(s, xs, xe, y + R + 44, `${o.l}`, y + R + 4, y + r + 4);
  massH(s, xs, xa, y + R + 84, o.L, y + R + 4, y + r + 4);
  dMass(s, xe - 34, y, r, `⌀${o.d}`);
  dMass(s, xf + 74, y, R, `⌀${o.D}`);
  txt(s, (xs + xe) / 2, 34, o.t, { ...T, 'text-anchor': 'middle', fill: C.V });
  txt(s, xs - 6, y + R + 28, 'Schulter', { ...T, 'text-anchor': 'end' });
  return gross(s, 19);
}

/** Zwei Spanungsquerschnitte a_p × f mit Schnittkraft (dr66). */
export function zweiSpaene(o: { ap: string; f1: string; f2: string; F1: string; F2: string; verh: number }) {
  const s = blatt(330, 'Spanungsquerschnitt bei einfachem und doppeltem Vorschub');
  const y0 = 70, h = 150, b = 56;
  [[150, b, o.f1, o.F1, 1], [400, 2 * b, o.f2, o.F2, o.verh]].forEach(([x, w, f, F, v], i) => {
    const X = x as number, B = w as number;
    rect(s, X, y0, B, h, { fill: '#f4d9b0' });
    massH(s, X, X + B, y0 + h + 40, f as string, y0 + h + 4);
    massV(s, y0, y0 + h, X - 34, o.ap, X - 4);
    const len = 60 * (v as number);
    kraft(s, X + B + 26, y0 + 20, X + B + 26, y0 + 20 + len, F as string, X + B + 12, y0 + 6, { ...T });
    txt(s, X + B / 2, 305, i ? 'doppeltes f' : 'einfaches f', { ...T, 'text-anchor': 'middle' });
  });
  return gross(s, 19);
}

/** Gemessenes Rz über dem Vorschub mit theoretischer Kurve (dr67). */
export function rauKurve(o: { r: number; f: number[]; rz: number[]; falsch: number; grenze: number }) {
  const max = Math.max(...o.rz) > 25 ? 40 : Math.max(...o.rz) > 16 ? 30 : 20;
  return linien({
    x: { max: 0.5, schritt: 0.1, zeichen: 'f', einheit: 'mm', teil: 2, d: 1 },
    y: { max, schritt: max > 20 ? 10 : 5, zeichen: 'Rz', einheit: 'µm' },
    kurven: [
      { f: (x) => ((x * x) / (8 * o.r)) * 1000, bis: 0.42 },
      { pts: [[0, o.grenze], [0.5, o.grenze]], farbe: C.V, strich: true },
    ],
    punkte: o.f.map((x, i) => (i === o.falsch ? { x, y: o.rz[i], farbe: C.F, t: 'passt nicht', lage: 'ol' as const } : { x, y: o.rz[i] })),
    titel: 'Rautiefe über dem Vorschub',
  });
}
