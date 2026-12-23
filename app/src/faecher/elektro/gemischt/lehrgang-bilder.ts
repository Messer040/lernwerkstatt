// Bilder zu al11–al13. Eigene Zeichnungen. Referenz: Automatiker-Lehrgang s064-1, s064-2 (R1 in Reihe zu R2 parallel R3).
import { C, el, line } from '../../../core/draw/svg';
import { plan } from '../messen-quelle/lehrgang-bilder';

/** Platine ohne Spannung mit den Messpunkten A, B, C. an = Messpunkte, an denen das Ohmmeter liegt. */
export function messpunkte(o: { R: string[]; an?: [0 | 1 | 2, 0 | 1 | 2]; anz?: string }) {
  const p = plan(400, 'Gemischte Schaltung mit drei Messpunkten'), Y = [50, 190, 350], X = 250;
  p.rv(X, Y[0], Y[1], 'R_1', o.R[0]);
  p.L([170, Y[1]], [330, Y[1]]); p.L([170, Y[2]], [330, Y[2]]);
  p.rv(170, Y[1], Y[2], 'R_2', o.R[1]); p.rv(330, Y[1], Y[2], 'R_3', o.R[2]);
  p.k(X, Y[1]); p.k(X, Y[2]);
  if (o.an) {
    const [a, b] = o.an, xm = 520, y1 = Y[a], y2 = Y[b], st = { 'stroke-width': 3, stroke: C.R };
    line(p.s, X, y1, xm, y1, st); line(p.s, X, y2, xm, y2, st);
    line(p.s, xm, y1, xm, (y1 + y2) / 2 - 22, st); line(p.s, xm, (y1 + y2) / 2 + 22, xm, y2, st);
    p.mv(xm, (y1 + y2) / 2 - 22, (y1 + y2) / 2 + 22, 'Ω', 'P1', o.anz);
  }
  ['A', 'B', 'C'].forEach((n, i) => { p.kl(X, Y[i]); p.T(X + 14, Y[i] - 12, n, { ...p.fett, fill: C.V, 'font-size': 22 }); });
  return p.s;
}

/** Steuerstromkreis: Klemme X1, Taster SF1, dann Magnetspule MB1 parallel zur Leuchte PF1. u = Anzeige gegen 0 V an den Punkten 1–4. */
export function fehlersuche(o: { Rs: string; Rl: string; u?: (string | undefined)[]; stelle?: number; I?: string }) {
  const p = plan(505, 'Steuerstromkreis mit Messpunkten 1 bis 4'), x = 210, u = o.u ?? [];
  p.T(20, 47, '+24 V', { ...p.fett, fill: C.V }); p.T(20, 477, '0 V', p.fett);
  p.L([90, 40], [440, 40]); p.L([90, 470], [440, 470]); p.k(x, 40);
  p.L([x, 40], [x, 112]); p.kl(x, 118); p.T(x + 34, 125, 'Klemme –X1', {});
  p.L([x, 124], [x, 192]); line(p.s, x, 230, x, 192, { 'stroke-width': 4 }); p.k(x, 192); p.k(x, 230);
  p.T(x + 34, 218, 'Taster –SF1 (gedrückt)', {});
  p.L([x, 230], [x, 280], [340, 280]);
  p.rv(x, 280, 400, '–MB1', o.Rs, 'l', { fill: '#fff', h: 50 }); p.lampe(340, 280, 400, '–PF1', o.Rl);
  p.L([340, 400], [x, 400], [x, 470]); p.k(x, 280); p.k(x, 400); p.k(x, 470);
  const Y = [70, 160, 256, 422];
  Y.forEach((y, i) => {
    p.s.append(el('circle', { cx: x - 26, cy: y, r: 13, fill: '#fff', stroke: C.V, 'stroke-width': 2 })); line(p.s, x - 13, y, x - 2, y, { stroke: C.V, 'stroke-width': 2 });
    p.T(x - 26, y + 7, String(i + 1), { ...p.mitte, ...p.fett, fill: C.V });
    if (u[i]) p.T(x - 48, y + 7, u[i]!, { 'text-anchor': 'end', fill: C.L, ...p.fett });
  });
  if (o.stelle !== undefined) { const y = [118, 211, 456][o.stelle]; p.s.append(el('ellipse', { cx: x, cy: y, rx: 26, ry: o.stelle === 2 ? 18 : 24, fill: 'none', stroke: C.F, 'stroke-width': 4 })); }
  if (o.I) p.pf('M', x + 22, 140, x + 22, 186, o.I, x + 34, 170);
  return p.s;
}
