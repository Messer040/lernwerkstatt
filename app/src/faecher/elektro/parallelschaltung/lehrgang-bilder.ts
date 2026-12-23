// Bilder zu al5–al10. Eigene Zeichnungen.
// Referenz: Automatiker-Lehrgang s058-1 (Parallel zum Messen), s062-1 (Messschaltung), s060-2 (n gleiche Widerstände).
import { C, el } from '../../../core/draw/svg';
import { diagramm } from '../leistung/bilder-ap';
import { plan } from '../messen-quelle/lehrgang-bilder';

const YO = 100, YU = 340;

/** Drei Zweige, P1 in der Zuleitung, P2 in der Sammelleitung nach R1, P3 im Zweig von R3, P4 an der Quelle. a = Anzeigen P1…P4. */
export function messParallel(o: { R: string[]; a?: (string | undefined)[]; ohneR1?: boolean }) {
  const p = plan(370, 'Parallelschaltung mit vier Messgeräten'), a = o.a ?? [];
  p.q(40, YO, YU); p.L([40, YO], [98, YO]); p.L([142, YO], [388, YO]); p.L([432, YO], [600, YO]); p.L([40, YU], [600, YU]);
  p.mh(120, YO, 'A', 'P1', a[0]);
  p.mv(165, YO, YU, 'V', 'P4', a[3]); p.k(165, YO); p.k(165, YU);
  if (o.ohneR1) { p.kl(350, YO); p.kl(350, YU); p.T(350, 226, 'R1 weg', { ...p.mitte, fill: C.GRAU }); } else { p.rv(350, YO, YU, 'R1', o.R[0]); p.k(350, YO); p.k(350, YU); }
  p.mh(410, YO, 'A', 'P2', a[1]);
  p.rv(490, YO, YU, 'R2', o.R[1]); p.k(490, YO); p.k(490, YU);
  p.mv(600, YO, 200, 'A', 'P3', a[2], 'l'); p.rv(600, 200, YU, 'R3', o.R[2]);
  return p.s;
}

/** Messprotokoll: Strommesser, Spannungsmesser, drei Widerstände, Ohmmeter gestrichelt. offen: Zweig ohne Verbindung (0…2). */
export function protokoll(o: { R: string[]; U?: string; I?: string; ohm?: string; offen?: number; ohneOhm?: boolean; i?: (string | undefined)[] }) {
  const p = plan(390, 'Messschaltung an drei parallelen Widerständen'), xs = o.ohneOhm ? [330, 450, 570] : [272, 380, 488], xe = xs[2];
  p.L([40, YO], [158, YO]); p.L([202, YO], [xe, YO]); p.L([40, YU], [xe, YU]);
  p.kl(40, YO, '+'); p.kl(40, YU, '−', 0, 32);
  p.mv(80, YO, YU, 'V', 'P2', o.U); p.k(80, YO); p.k(80, YU);
  p.mh(180, YO, 'A', 'P1', o.I);
  xs.forEach((x, i) => {
    if (o.offen === i) { p.rv(x, 150, YU, `R${i + 1}`, o.R[i]); p.L([x, 150], [x + 16, 122]); p.T(x - 10, 134, 'lose', { 'text-anchor': 'end', fill: C.F, ...p.fett }); } else p.rv(x, YO, YU, `R${i + 1}`, o.R[i]);
    if (i < 2 || !o.ohneOhm) { p.k(x, YO); p.k(x, YU); }
    if (o.i?.[i]) p.T(x, YU + 26, o.i[i]!, { ...p.mitte, fill: C.F, ...p.fett });
  });
  if (!o.ohneOhm) {
    const st = { 'stroke-width': 2, 'stroke-dasharray': '7 5', stroke: C.INK };
    for (const y of [YO, YU]) p.s.append(el('line', { x1: xe, y1: y, x2: 585, y2: y, ...st }));
    p.mv(585, YO, YU, 'Ω', 'P3', undefined, 'r', { strich: true });
    if (o.ohm) p.T(632, YO - 16, o.ohm, { 'text-anchor': 'end', fill: C.R, ...p.fett });
  }
  return p.s;
}

/** R und I über der Anzahl gleicher Widerstände. */
export function anzahlDiagramm(R1: number, U: number, o: { n?: number; namen?: boolean } = {}) {
  const ns = [1, 2, 3, 4, 5, 6], glatt = Array.from({ length: 51 }, (_, i) => 1 + i / 10);
  return diagramm({
    titel: 'Zwei Grössen über der Anzahl gleicher Widerstände', x: [0, 7, 1], y: [0, 14, 1, 2], xn: 'Anzahl n', yn: 'kΩ bzw. mA', h: 420,
    kurven: [
      { pts: glatt.map((n) => [n, R1 / n]), farbe: C.R, name: o.namen ? 'R' : 'A', nx: 6.15, ny: R1 / 6 - 0.6 },
      { pts: glatt.map((n) => [n, (n * U) / R1]), farbe: C.M, name: o.namen ? 'I' : 'B', nx: 6.15, ny: (6 * U) / R1 - 0.6 },
    ],
    punkte: [...ns.map((n) => ({ x: n, y: R1 / n, lot: o.n === n })), ...ns.map((n) => ({ x: n, y: (n * U) / R1, lot: o.n === n }))],
  });
}

/** Messaufbau mit zwei Fehlern: P2 (A) parallel zu R2, P3 (V) in Reihe mit R3. richtig: getauscht. */
export function falscherAufbau(richtig = false, hebe?: 'P2' | 'P3' | 'weg') {
  const p = plan(400, richtig ? 'Messaufbau richtig' : 'Messaufbau mit Fehlern'), yo = 80, yu = 370;
  p.q(45, yo, yu); p.L([45, yo], [98, yo]); p.L([142, yo], [560, yo]); p.L([45, yu], [560, yu]);
  p.mh(120, yo, 'A', 'P1');
  p.mv(180, yo, yu, 'V', 'P4'); p.k(180, yo); p.k(180, yu);
  p.rv(295, yo, yu, 'R1'); p.k(295, yo); p.k(295, yu);
  p.rv(560, 205, yu, 'R3', undefined, 'r');
  p.rv(450, yo, yu, 'R2', undefined, 'r'); p.k(450, yo); p.k(450, yu);
  p.mv(390, yo, yu, richtig ? 'V' : 'A', 'P2', undefined, 'l'); p.k(390, yo); p.k(390, yu);
  p.mv(560, yo, 205, richtig ? 'A' : 'V', 'P3', undefined, 'r');
  if (hebe === 'P2' || hebe === 'P3') p.s.append(el('circle', { cx: hebe === 'P2' ? 390 : 560, cy: hebe === 'P2' ? 225 : 142.5, r: 25, fill: 'none', stroke: C.F, 'stroke-width': 4 }));
  if (hebe === 'weg') { p.pf('F', 210, yo - 16, 380, yo - 16, 'Kurzschluss', 295, yo - 28, p.mitte); p.pf('F', 372, 100, 372, 190); p.pf('F', 372, 260, 372, 350); }
  return p.s;
}

/** Bauteile zum Selbst-Verbinden (Anschlüsse siehe lehrgang.ts). */
export function bausatz() {
  const p = plan(420, 'Bauteile für die Messschaltung');
  p.q(70, 150, 270); p.mh(210, 60, 'A', 'P1', undefined, true); p.L([170, 60], [188, 60]); p.L([232, 60], [250, 60]);
  p.mv(210, 170, 290, 'V', 'P2'); p.rv(380, 170, 290, 'R1', undefined, 'r'); p.rv(520, 170, 290, 'R2', undefined, 'r');
  return p.s;
}
