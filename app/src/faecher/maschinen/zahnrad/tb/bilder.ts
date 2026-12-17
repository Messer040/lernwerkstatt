// Bilder zu TB S. 268: Kegelrad, Schnecke, Schneckenrad im Schnitt (eigene Zeichnungen, Schema, nicht massstäblich).
import { C, blatt, el, line, massV, mittellinie, ref, txt, strichpunkt } from '../../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
const G = Math.PI / 180, RAND = C.STAHLRAND, ZAHN = '#eef2f7';
const pfad = (p: P[]) => p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
const poly = (s: S, p: P[], fill: string) => s.append(el('polygon', { points: pfad(p), fill, stroke: RAND, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
const strich = (s: S, a: P, b: P) => line(s, a[0], a[1], b[0], b[1], { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.hypot(b[0] - a[0], b[1] - a[1])) });
const t = (s: S, x: number, y: number, w: string, o: Record<string, string | number> = {}) => txt(s, x, y, w, { 'font-size': 21, 'text-anchor': 'middle', ...o });
/** Mass senkrecht, Masszahl gedreht bei ym (frei von Mittellinien). xa = Beginn der Hilfslinien. */
function mv(s: S, y1: number, y2: number, x: number, lab: string, xa: number, ym = (y1 + y2) / 2) {
  massV(s, y1, y2, x, '', xa);
  t(s, x - 7, ym, lab, { fill: C.L, 'font-weight': 600, transform: `rotate(-90 ${x - 7} ${ym})` });
}
/** Winkelbogen um c von w1 bis w2 (Grad, 0 = rechts, positiv = nach oben). */
function bogen(s: S, c: P, r: number, w1: number, w2: number) {
  const q = (w: number) => `${(c[0] + r * Math.cos(w * G)).toFixed(1)},${(c[1] - r * Math.sin(w * G)).toFixed(1)}`;
  s.append(el('path', { d: `M${q(w1)} A${r},${r} 0 0 0 ${q(w2)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
}

/**
 * Kegelrad 1 im Schnitt, Kegelspitze links. Oben der Kopfkegelwinkel γ_1, unten der Teilkegelwinkel δ_1.
 * Alle Zahnkanten laufen zur Kegelspitze, d und d_a liegen an der Aussenkante.
 */
export function kegelrad(o: { info: string; d?: string; da?: string }): S {
  const s = blatt(490, 'Kegelrad im Schnitt');
  const X = 115, Y = 262, de = 32, R = 330, m = 26;
  const c = Math.cos(de * G), n = Math.sin(de * G);
  // Punkte als [Abstand von der Kegelspitze, Radius]: T Teilkreis, K Zahnkopf, F Zahnfuss
  const T: P = [R * c, R * n], K: P = [T[0] - m * n, T[1] + m * c], F: P = [T[0] + 1.2 * m * n, T[1] - 1.2 * m * c];
  const i = (q: P): P => [q[0] * 0.66, q[1] * 0.66], Ki = i(K), Fi = i(F);
  const H: P = [F[0] + 24 * n, F[1] - 24 * c];
  const auf = (q: P, sg: number): P => [X + q[0], Y - sg * q[1]];
  for (const sg of [1, -1]) {
    poly(s, ([F, H, [H[0], 80], [365, 80], [365, 34], [Fi[0], 34], Fi] as P[]).map((q) => auf(q, sg)), ref(s, 'hat'));
    poly(s, [K, F, Fi, Ki].map((q) => auf(q, sg)), ZAHN);
    strich(s, [X, Y], auf([T[0] * 1.06, T[1] * 1.06], sg));
  }
  // Bohrung: sichtbare Kanten
  for (const x of [Fi[0], 365]) line(s, X + x, Y - 34, X + x, Y + 34, { stroke: RAND, 'stroke-width': 1.6 });
  mittellinie(s, 40, Y, 505, Y);
  mittellinie(s, X, 70, X, 470);
  const ga = Math.atan2(K[1], K[0]) / G, ke = auf(Ki, 1);
  line(s, X, Y, ke[0], ke[1], { stroke: C.L, 'stroke-width': 1.3 });
  bogen(s, [X, Y], 132, 0, ga);
  bogen(s, [X, Y], 132, -de, 0);
  t(s, X + 98, Y - 14, 'γ_1', { fill: C.L, 'font-weight': 600 });
  t(s, X + 98, Y + 32, 'δ_1', { fill: C.L, 'font-weight': 600 });
  bogen(s, [X, Y], 36, 90, 180);
  t(s, 58, Y - 48, 'Σ = 90°', { fill: C.L, 'font-size': 20 });
  mv(s, Y - T[1], Y + T[1], 545, o.d ?? 'd_1', X + T[0], Y - 62);
  mv(s, Y - K[1], Y + K[1], 605, o.da ?? 'd_a1', X + K[0], Y - 62);
  t(s, 320, 30, o.info);
  t(s, X + 10, 462, 'Achse Rad 2', { 'text-anchor': 'start', 'font-size': 19, fill: C.GRAU });
  t(s, X - 8, Y + 30, 'Spitze', { 'text-anchor': 'end', 'font-size': 19, fill: C.GRAU });
  return s;
}

/** Schnecke von der Seite (rechtsgängig). z1 Gänge: p_z reicht über z1 Teilungen p_x. */
export function schnecke(o: { z1: number; info: string }): S {
  const s = blatt(345, 'Schnecke von der Seite');
  const Y = 218, m = 20, p = Math.PI * m, r = 60, ra = r + m, rf = r - 1.2 * m, xa = 115, xe = 525, tn = Math.tan(20 * G);
  const halb = p / 4; // halbe Zahndicke auf dem Teilkreis
  const prof = (versatz: number): P[] => {
    const q: P[] = [[xa, rf]];
    for (let k = -8; k < 14; k++) {
      const x = xa + versatz + k * p;
      const z: P[] = [[x - halb - 1.2 * m * tn, rf], [x - halb + m * tn, ra], [x + halb - m * tn, ra], [x + halb + 1.2 * m * tn, rf]];
      if (z[0][0] > xa + 2 && z[3][0] < xe - 2) q.push(...z);
    }
    q.push([xe, rf]);
    return q;
  };
  const v = p * 0.62, schub = (o.z1 * p) / 2; // auf der Gegenseite sind die Zähne um p_z / 2 verschoben
  const oben = prof(v), unten = prof(v + schub);
  s.append(el('rect', { x: 84, y: Y - 28, width: 472, height: 56, fill: C.STAHL, stroke: RAND, 'stroke-width': 2 }));
  const umriss: P[] = [...oben.map((q): P => [q[0], Y - q[1]]), ...[...unten].reverse().map((q): P => [q[0], Y + q[1]])];
  poly(s, umriss, C.STAHL);
  const clip = `${s.getAttribute('data-mid')}schnecke`;
  s.querySelector('defs')!.append(el('clipPath', { id: clip }, el('polygon', { points: pfad(umriss) })));
  // Zahnkanten vorn: von oben nach unten um p_z / 2 nach rechts (rechtsgängig)
  for (const [x, rr] of oben) if (rr === ra) {
    const f = x + schub <= xe ? 1 : (xe - x) / schub;
    line(s, x, Y - ra, x + schub * f, Y - ra + 2 * ra * f, { stroke: RAND, 'stroke-width': 1.3, 'clip-path': `url(#${clip})` });
  }
  strich(s, [xa - 8, Y - r], [xe + 8, Y - r]);
  strich(s, [xa - 8, Y + r], [xe + 8, Y + r]);
  mittellinie(s, 68, Y, 572, Y);
  const kopf = oben.filter((q) => q[1] === ra), x1 = kopf[0][0];
  const mass = (x2: number, y: number, lab: string) => {
    line(s, x1, Y - ra, x1, y - 6);
    line(s, x2, Y - ra, x2, y - 6);
    line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    t(s, (x1 + x2) / 2, y - 7, lab, { fill: C.L, 'font-weight': 600 });
  };
  mass(x1 + p, 112, 'p_x');
  mass(x1 + o.z1 * p, 70, 'p_z');
  mv(s, Y - r, Y + r, 46, 'd_1', xa - 8, Y - 22);
  mv(s, Y - ra, Y + ra, 606, 'd_a1', kopf[kopf.length - 1][0], Y - 26);
  t(s, 320, 28, o.info);
  return s;
}

/** Schneckenrad im Schnitt, unten die Schnecke von vorn. Achsabstand a, Kehle mit r_k um die Schneckenachse. */
export function schneckenrad(o: { info: string; m?: Partial<Record<'d1' | 'a' | 'rk', string>> }): S {
  const s = blatt(560, 'Schneckenrad im Schnitt mit Schnecke');
  const X = 250, Y = 250, m = 20, r2 = 130, r1 = 70, a = r1 + r2, rk = r1 - m, ra2 = r2 + m, rA = ra2 + m / 2, L = o.m ?? {};
  /** Bogen um die Schneckenachse, von links nach rechts (Höhe ab Radachse) */
  const kehle = (r: number, x: number): P[] => Array.from({ length: 25 }, (_, i) => { const q = -x + (2 * x * i) / 24; return [q, a - Math.sqrt(r * r - q * q)]; });
  const xk = Math.sqrt(rk * rk - (a - rA) ** 2), B = 46, rf = r1 + 1.2 * m;
  // Schnecke von vorn (hinter dem Rad): Kopfkreis, Kern geschnitten
  s.append(el('circle', { cx: X, cy: Y + a, r: r1 + m, fill: C.STAHL, stroke: RAND, 'stroke-width': 2 }));
  s.append(el('circle', { cx: X, cy: Y + a, r: r1 - 1.2 * m, fill: ref(s, 'hat'), stroke: RAND, 'stroke-width': 2 }));
  for (const sg of [1, -1]) {
    const auf = (q: P): P => [X + q[0], Y + sg * q[1]];
    const grund = kehle(rf, B);
    poly(s, ([[-B, rA], ...kehle(rk, xk), [B, rA], ...[...grund].reverse()] as P[]).map(auf), ZAHN);
    poly(s, ([...grund, [B, 88], [15, 88], [15, 62], [B, 62], [B, 27], [-B, 27], [-B, 62], [-15, 62], [-15, 88], [-B, 88]] as P[]).map(auf), ref(s, 'hat'));
  }
  for (const x of [X - B, X + B]) line(s, x, Y - 27, x, Y + 27, { stroke: RAND, 'stroke-width': 1.6 });
  // Teilkreise von Rad und Schnecke berühren sich
  for (const y of [Y - r2, Y + r2]) strich(s, [X - B - 8, y], [X + B + 8, y]);
  s.append(el('circle', { cx: X, cy: Y + a, r: r1, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(2 * Math.PI * r1, { zu: true }) }));
  mittellinie(s, X - 80, Y, 572, Y);
  mittellinie(s, X - 108, Y + a, 572, Y + a);
  mittellinie(s, X, 46, X, Y + a + 100);
  mv(s, Y - rA, Y + rA, 70, 'd_A', X - B, Y - 50);
  mv(s, Y - r2, Y + r2, 385, 'd_2', X + B + 8, Y - 50);
  mv(s, Y - ra2, Y + ra2, 450, 'd_a2', X, Y - 50);
  mv(s, Y, Y + a, 552, L.a ?? 'a', 560, Y + 76);
  mv(s, Y + a - r1, Y + a + r1, 125, L.d1 ?? 'd_1', X, Y + a - 1);
  // r_k: vom Mittelpunkt der Kehle (oben, gespiegelte Schneckenachse) auf den Bogen
  const w = 52 * G, my = Y - a;
  line(s, X, my, X + rk * Math.cos(w), my + rk * Math.sin(w), { stroke: C.L, 'stroke-width': 1.5, 'marker-end': ref(s, 'D') });
  s.append(el('circle', { cx: X, cy: my, r: 3, fill: C.L }));
  t(s, X + 30, my + 12, L.rk ?? 'r_k', { fill: C.L, 'font-weight': 600, 'text-anchor': 'start' });
  t(s, 320, 28, o.info);
  return s;
}
