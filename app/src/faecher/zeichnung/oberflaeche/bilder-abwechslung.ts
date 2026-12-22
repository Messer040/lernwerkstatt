// Lösungsbilder für «Oberflächenbeschaffenheit», Abwechslung Runde 2 (22.12.2026). Eigene Motive, Symbole nach NA 2.8.
import { C, blatt, el, line, strichpunkt, txt } from '../../../core/draw/svg';
import { hinweislinie } from '../../../core/draw/gps';
import { drehteil } from '../bemassung/bilder-abwechslung';
import { abstand, symbol } from './bilder';

type S = SVGSVGElement;
const sym = (s: S, x: number, y: number, ra: string) => symbol(s, x, y, { art: 'spanend', k: 4, fs: 18, ra, w: (abstand(ra).length * 18 * 0.54) / 4 + 1.6 });

/** Dreieckprofil und Rechteckprofil mit gleicher Höhe ±A, je mit Ra-Band. */
export function zweiProfile(A: number, loes = true): S {
  const s = blatt(400, 'Dreieckprofil und Rechteckprofil mit gleicher Höhe');
  const h = 52, x0 = 60, x1 = 440, n = 5, b = (x1 - x0) / n;
  const reihe = (y: number, name: string, eck: boolean, ra: number) => {
    let d = `M${x0},${y}`;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * b;
      d += eck ? ` V${y - h} H${x + b / 2} V${y + h} H${x + b} V${y}` : ` L${x + b / 4},${y - h} L${x + (3 * b) / 4},${y + h} L${x + b},${y}`;
    }
    if (loes) s.append(el('rect', { x: x0, y: y - (ra / A) * h, width: x1 - x0, height: (ra / A) * h, fill: '#dbe7f5' }));
    s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    line(s, x0 - 16, y, x1 + 16, y, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(x1 - x0 + 32) });
    txt(s, x0, y - h - 14, name, { 'font-size': 19 });
    txt(s, x1 + 30, y - 16, `Rz = ${2 * A} µm`, { 'font-size': 20, fill: C.INK });
    txt(s, x1 + 30, y + 14, `Ra = ${String(ra).replace('.', ',')} µm`, { 'font-size': 20, fill: C.L, 'font-weight': 700 });
  };
  reihe(100, 'Dreieckprofil', false, A / 2);
  reihe(280, 'Rechteckprofil', true, A);
  txt(s, x0, 372, `blau: Höhe Ra ab der Mittellinie`, { 'font-size': 18, fill: C.L });
  return s;
}

/** Führungsbolzen: Kopf, Führungsschaft, Gewindezapfen, mit Oberflächenangaben und Sammelangabe. Referenz K0374, K0060. */
export function fuehrungsbolzen(o: { D: number; d: number; m: number; kern: number; raS: string; raA: string; raR: string; stirn?: string }): S {
  const { s, X, cy, k } = drehteil({ stufen: [{ d: o.D, l: o.D * 0.3 }, { d: o.d, l: o.D * 1.1 }, { d: o.m, l: o.D * 0.65 }], faseR: 1.5, kern: o.kern, ohneD: true, titel: 'Führungsbolzen mit Oberflächenangaben', masse: [] });
  const [vb0, vb1] = [640, 440];
  s.setAttribute('viewBox', `0 0 ${vb0} ${vb1}`); s.dataset.blatt = `${vb0} ${vb1}`;
  const r = (x: number) => (x * k) / 2;
  sym(s, X[1] + 60, cy - r(o.d), o.raS);
  // Anlagefläche: Hinweislinie mit Pfeil auf die Kopffläche rechts
  const yk = cy + r(o.D) + 78;
  hinweislinie(s, [[X[1] + 170, yk], [X[1] + 40, yk], [X[1], cy + (r(o.D) + r(o.d)) / 2]]);
  sym(s, X[1] + 70, yk, o.raA);
  if (o.stirn) {
    hinweislinie(s, [[X[3] + 100, yk], [X[3] + 24, yk], [X[3], cy + r(o.m) * 0.5]]);
    sym(s, X[3] + 36, yk, o.stirn);
  }
  txt(s, X[2] + 14, cy - r(o.m) - 14, `M${o.m}`, { 'font-size': 20, fill: C.L });
  const ys = 420;
  txt(s, 40, ys - 14, 'Beim Schriftfeld:', { 'font-size': 18, fill: C.GRAU });
  sym(s, 220, ys, o.raR);
  const kl = (x: number, a: number) => s.append(el('path', { d: `M${x},${ys - 52} q${a},29 0,58`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  kl(348, -14); symbol(s, 362, ys, { k: 4 }); kl(396, 14);
  return s;
}
