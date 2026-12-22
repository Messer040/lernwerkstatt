// Bilder zur Probeklausur «Riemen-Spannrolle»: Achse, Buchse, Rolle, Halteplatte, Stellwinkel und Zusammenbau.
// Eigenes Motiv. Referenz für Darstellung und Proportionen: K0051 (Rolle mit Buchse auf Achszapfen), K0165 (Buchsen auf Bolzen, Längsschnitt).
// Regeln: NA S. 51–53 (Halbschnitt ohne verdeckte Kanten, Teilschnitt mit Freihandlinie, Wellen und Schrauben längs nicht geschnitten),
// NA S. 57 (abgebrochene Masslinie im Halbschnitt), TB S. 74–75 (Schraffur angrenzender Teile, Umlaufkanten).
import { C, LB, blatt, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { schraffurMuster } from '../ansichten/koerper';

type S = SVGSVGElement;
export type P = [number, number];
export const DICK = LB.breit + 0.4;
const HELL = '#eef2f7';

/** Masse der Spannrolle in mm. Achse y = 0, x = 0 an der linken Stirnseite der Rolle. */
export const M = {
  rolle: { D: 80, kranz: 36, breite: 40, nabe: 44, eindrehung: 44, tiefe: 10, bohrung: 26 },
  buchse: { D: 26, d: 20, L: 30, frei: 23, f1: 10, f2: 20 },
  achse: { bund: 8, dBund: 32, dLauf: 20, zapfen: 14, dZapfen: 16 },
  platte: { t: 15 },
  /** M8: Kernloch ⌀6,8, Gewindeauslauf e1 = 6,2 mm im Regelfall (TB S. 90), Schraube M8×20, Kopf SW 13 (e = 14,4), k = 5,3 */
  gewinde: { d: 8, kern: 6.8, tief: 18, loch: 24.2, l: 20, k: 5.3, e: 14.4 },
  scheibe: { D: 28, s: 4 },
};

export const breit = (s: S, a: P, b: P) => line(s, ...a, ...b, { 'stroke-width': DICK });
export const strich = (s: S, a: P, b: P) => line(s, ...a, ...b, { 'stroke-width': LB.schmal + 0.4, 'stroke-dasharray': '12 4' });
const poly = (s: S, p: P[], fill: string, rand = true) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: rand ? C.INK : 'none', 'stroke-width': rand ? DICK : 0, 'stroke-linejoin': 'miter' }));
const hat = (s: S, name: string, winkel: 45 | -45, abstand: number) => schraffurMuster(s, name, { winkel, abstand, ds: 1 });

/** Koordinaten: mm ab Rolle links/Achse → Bild. dir = −1 spiegelt. */
export type Netz = { ox: number; oy: number; k: number; dir: 1 | -1 };
export const netz = (n: Netz) => (x: number, y: number): P => [n.ox + n.dir * n.k * x, n.oy + n.k * y];

// ================================================================= Achse (bz1)
export const achseLaenge = (lauf: number) => M.achse.bund + lauf + M.achse.zapfen;
/** Achse in der Ansicht, x = 0 am Bund. */
export function achseBild(n: Netz, lauf: number): S {
  const s = blatt(350, 'Achse mit Bund, Lauffläche und Zapfen'), q = netz(n), a = M.achse;
  const L = achseLaenge(lauf), x1 = a.bund, x2 = a.bund + lauf;
  const oben: [number, number][] = [[0, a.dBund / 2], [x1, a.dBund / 2], [x1, a.dLauf / 2], [x2, a.dLauf / 2], [x2, a.dZapfen / 2], [L, a.dZapfen / 2]];
  poly(s, [...oben.map(([x, r]) => q(x, -r)), ...[...oben].reverse().map(([x, r]) => q(x, r))], HELL);
  // Absatzkanten: breite Volllinie über den ganzen grösseren ⌀
  breit(s, q(x1, -a.dBund / 2), q(x1, a.dBund / 2));
  breit(s, q(x2, -a.dLauf / 2), q(x2, a.dLauf / 2));
  mittellinie(s, ...q(-2, 0), ...q(L + 2, 0));
  return s;
}

// ================================================================= Rolle im Vollschnitt (bz3, bz4, bz2, bz8)
/** Kontur der oberen Schnittfläche in mm (r nach oben). */
export function rolleKontur(): [number, number][] {
  const r = M.rolle;
  return [[0, r.D / 2], [r.kranz, r.D / 2], [r.kranz, r.nabe / 2], [r.breite, r.nabe / 2], [r.breite, r.bohrung / 2], [r.tiefe, r.bohrung / 2], [r.tiefe, r.eindrehung / 2], [0, r.eindrehung / 2]];
}
/** kanten: Umlaufkanten hinter dem Schnitt (links ⌀44, Schulter ⌀26, rechts ⌀26). */
export function rolleSchnitt(s: S, n: Netz, o: { kanten?: boolean; links?: boolean; mitte?: boolean; abstand?: number } = {}) {
  const q = netz(n), r = M.rolle, h = hat(s, 'ro', 45, o.abstand ?? 11);
  for (const v of [-1, 1]) poly(s, rolleKontur().map(([x, y]) => q(x, v * y)), h);
  if (o.links ?? o.kanten) breit(s, q(0, -r.eindrehung / 2), q(0, r.eindrehung / 2));
  if (o.kanten) for (const x of [r.tiefe, r.breite]) breit(s, q(x, -r.bohrung / 2), q(x, r.bohrung / 2));
  if (o.mitte) mittellinie(s, ...q(-4, 0), ...q(r.breite + 4, 0));
}

// ================================================================= Zusammenbau (bz2, bz8)
export type ZFehler = 'achse' | 'buchse' | 'kante' | 'schraube' | 'mitte';
/** Zusammenbau im Schnitt. Das axiale Spiel ist zur Deutlichkeit 1 mm gezeichnet. nurRolle = ohne Platte, Scheibe, Schraube. */
export function spannrolle(n: Netz, o: { fehler?: ZFehler[]; nurRolle?: boolean; h?: number; titel?: string } = {}): S {
  const s = blatt(o.h ?? 440, o.titel ?? 'Spannrolle im Schnitt'), q = netz(n), f = new Set(o.fehler ?? []);
  const R = M.rolle, A = M.achse, B = M.buchse, G = M.gewinde, W = M.scheibe;
  const spiel = 1, xp = R.breite + spiel, xz = xp + A.zapfen, xw = xp + M.platte.t, xk = xw + W.s;
  const rect = (x1: number, y1: number, x2: number, y2: number, fill: string) => poly(s, [q(x1, y1), q(x2, y1), q(x2, y2), q(x1, y2)], fill);
  rolleSchnitt(s, n, { links: !f.has('kante') });
  // Buchse mit Freidrehung in der Mitte
  const hb = f.has('buchse') ? hat(s, 'ro', 45, 11) : hat(s, 'bu', -45, 6);
  for (const v of [-1, 1]) {
    const x0 = R.tiefe;
    poly(s, ([[x0, B.D / 2], [x0 + B.L, B.D / 2], [x0 + B.L, B.d / 2], [x0 + B.f2, B.d / 2], [x0 + B.f2, B.frei / 2], [x0 + B.f1, B.frei / 2], [x0 + B.f1, B.d / 2], [x0, B.d / 2]] as P[]).map(([x, y]) => q(x, v * y)), hb);
  }
  if (!o.nurRolle) {
    const hp = hat(s, 'pl', -45, 11), hw = hat(s, 'sb', 45, 6);
    rect(xp, -35, xw, -A.dZapfen / 2, hp); rect(xp, A.dZapfen / 2, xw, 45, hp);
    const w = G.d / 2 + 0.6;
    rect(xw, -W.D / 2, xk, -w, hw); rect(xw, w, xk, W.D / 2, hw);
  }
  // Achse: Vollteil, längs nicht geschnitten
  const x1 = R.tiefe - A.bund, x2 = R.tiefe;
  const auf: [number, number][] = [[x1, A.dBund / 2], [x2, A.dBund / 2], [x2, A.dLauf / 2], [xp, A.dLauf / 2], [xp, A.dZapfen / 2], [xz, A.dZapfen / 2]];
  poly(s, [...auf.map(([x, r]) => q(x, -r)), ...[...auf].reverse().map(([x, r]) => q(x, r))], f.has('achse') ? hat(s, 'ac', 45, 8) : '#fff');
  breit(s, q(x2, -A.dBund / 2), q(x2, A.dBund / 2));
  breit(s, q(xp, -A.dLauf / 2), q(xp, A.dLauf / 2));
  if (!o.nurRolle) {
    // Teilschnitt um das Gewindeloch, Bruchlinie schmal von Hand
    const g = 6.6, xe = xz - G.loch - 3.6, ha = hat(s, 'ac', 45, 8);
    const pf = (p: P[]) => p.map(([x, y]) => q(x, y).join(','));
    const [a, b1, b2, c, d1, d2, d, e1, e2, e, i1, i2, z] = pf([[xz, -g], [xz - 9, -g - 0.6], [xz - 15, -g + 0.7], [xe + 4, -g], [xe + 1, -g + 0.4], [xe - 0.6, -3], [xe, 0], [xe + 0.6, 3], [xe + 0.6, g - 0.5], [xe + 4, g], [xz - 15, g + 0.7], [xz - 9, g - 0.7], [xz, g]]);
    s.append(el('path', { d: `M${a} C${b1} ${b2} ${c} C${d1} ${d2} ${d} C${e1} ${e2} ${e} C${i1} ${i2} ${z}`, fill: ha, stroke: C.INK, 'stroke-width': LB.schmal }));
    breit(s, q(xp, -A.dLauf / 2), q(xp, -A.dZapfen / 2)); breit(s, q(xp, A.dZapfen / 2), q(xp, A.dLauf / 2));
    // Kernloch mit Bohrspitze 118° (gezeichnet 120°), Gewinde schmal, Gewindeende breit
    const rk = G.kern / 2, xl = xz - G.loch, xg = xz - G.tief, sp = rk / Math.tan(Math.PI / 3);
    poly(s, ([[xz, -rk], [xl, -rk], [xl - sp, 0], [xl, rk], [xz, rk]] as P[]).map((p) => q(...p)), '#fff');
    breit(s, q(xl, -rk), q(xl, rk));
    for (const v of [-1, 1]) line(s, ...q(xg, (v * G.d) / 2), ...q(xz, (v * G.d) / 2));
    breit(s, q(xg, -G.d / 2), q(xg, G.d / 2));
    // Stirnfläche der Achse
    breit(s, q(xz, -A.dZapfen / 2), q(xz, A.dZapfen / 2));
    // Schraube: längs nicht geschnitten
    const fs = f.has('schraube') ? hat(s, 'sr', -45, 6) : '#fff', xs = xk - G.l;
    rect(xs, -G.d / 2, xk, G.d / 2, fs);
    for (const v of [-1, 1]) line(s, ...q(xs, v * 3.2), ...q(xk - 1, v * 3.2));
    rect(xk, -G.e / 2, xk + G.k, G.e / 2, fs);
    for (const v of [-1, 1]) breit(s, q(xk, (v * G.e) / 4), q(xk + G.k, (v * G.e) / 4));
  }
  const ende = o.nurRolle ? xz + 4 : xk + G.k + 5;
  if (f.has('mitte')) breit(s, q(-9, 0), q(ende, 0));
  else mittellinie(s, ...q(-9, 0), ...q(ende, 0));
  return s;
}
export const zusammenbauX = { platte: 41 + 7.5, scheibe: 41 + 15 + 2, kopf: 41 + 15 + 4 + 2.6 };

/** Bild zur Passungsaufgabe: Rolle, Buchse und Achse mit beiden Passungsangaben. */
export function passungsBild(): S {
  const n: Netz = { ox: 150, oy: 205, k: 4.6, dir: 1 }, q = netz(n);
  const s = spannrolle(n, { nurRolle: true, h: 410, titel: 'Rolle mit Buchse auf der Achse, zwei Passungen' });
  const x = q(55, 0)[0];
  massV(s, q(0, -M.buchse.d / 2)[1], q(0, M.buchse.d / 2)[1], x + 44, '⌀20 H7/f7', q(41, 0)[0]);
  massV(s, q(0, -M.buchse.D / 2)[1], q(0, M.buchse.D / 2)[1], x + 78, '⌀26 H7/r6', q(40, 0)[0]);
  const teil = (t: string, tx: number, ty: number, z: P) => {
    const [zx, zy] = q(...z);
    line(s, tx + 4, ty - 6, zx, zy);
    s.append(el('circle', { cx: zx, cy: zy, r: 2.6, fill: C.INK }));
    txt(s, tx, ty, t, { 'text-anchor': 'end' });
  };
  teil('Rolle', 118, 66, [5, -31]);
  teil('Buchse', 118, 146, [13, -11.4]);
  teil('Achse', 118, 340, [6, 6]);
  return gross(s, 18);
}

// ================================================================= Buchse im Halbschnitt (bz7)
export type BFehler = 'trenn' | 'verdeckt' | 'zeichen' | 'kette' | 'kante';
export function buchseHalb(n: Netz, fehler: BFehler[] = []): S {
  const s = blatt(400, 'Buchse im Halbschnitt'), q = netz(n), f = new Set(fehler), b = M.buchse, h = hat(s, 'bu', 45, 9);
  // Ansicht oben
  poly(s, [q(0, -b.D / 2), q(b.L, -b.D / 2), q(b.L, 0), q(0, 0)], HELL, false);
  // Schnitt unten
  poly(s, [q(0, b.D / 2), q(b.L, b.D / 2), q(b.L, b.d / 2), q(b.f2, b.d / 2), q(b.f2, b.frei / 2), q(b.f1, b.frei / 2), q(b.f1, b.d / 2), q(0, b.d / 2)], h);
  breit(s, q(0, -b.D / 2), q(b.L, -b.D / 2));
  for (const x of [0, b.L]) breit(s, q(x, -b.D / 2), q(x, b.D / 2));
  if (!f.has('kante')) breit(s, q(b.f1, 0), q(b.f1, b.frei / 2));
  breit(s, q(b.f2, 0), q(b.f2, b.frei / 2));
  if (f.has('verdeckt')) {
    strich(s, q(0, -b.d / 2), q(b.f1, -b.d / 2)); strich(s, q(b.f2, -b.d / 2), q(b.L, -b.d / 2));
    strich(s, q(b.f1, -b.frei / 2), q(b.f2, -b.frei / 2));
    for (const x of [b.f1, b.f2]) strich(s, q(x, -b.frei / 2), q(x, 0));
  }
  if (f.has('trenn')) breit(s, q(-2, 0), q(b.L + 2, 0));
  else mittellinie(s, ...q(-2, 0), ...q(b.L + 2, 0));
  // Masse
  const y1 = q(0, b.D / 2)[1], xl = Math.min(q(0, 0)[0], q(b.L, 0)[0]), xr = Math.max(q(0, 0)[0], q(b.L, 0)[0]);
  massV(s, q(0, -b.D / 2)[1], y1, xl - 40, '⌀26 r6', xl);
  // Innenmasse: Masslinie abgebrochen, ein Pfeil, etwas über die Mittellinie hinaus
  const halb = (x: number, r: number, t: string, xa?: number) => {
    const y = q(0, r)[1], y0 = n.oy - 14;
    if (xa !== undefined) line(s, xa, y, x + 6, y);
    line(s, x, y0, x, y, { 'marker-end': ref(s, 'D') });
    const my = (n.oy + y) / 2 + 2;
    txt(s, x - 6, my, t, { 'text-anchor': 'middle', fill: C.L, transform: `rotate(-90 ${x - 6} ${my})` });
  };
  halb(xr + 44, b.d / 2, f.has('zeichen') ? '20 H7' : '⌀20 H7', xr);
  halb(q((b.f1 + b.f2) / 2, 0)[0] + 8, b.frei / 2, '⌀23');
  massH(s, q(0, 0)[0], q(b.f1, 0)[0], y1 + 34, '10', y1);
  massH(s, q(b.f1, 0)[0], q(b.f2, 0)[0], y1 + 34, '10', q(0, b.frei / 2)[1]);
  if (f.has('kette')) massH(s, q(b.f2, 0)[0], q(b.L, 0)[0], y1 + 34, '10', q(0, b.frei / 2)[1], y1);
  massH(s, q(0, 0)[0], q(b.L, 0)[0], y1 + 66, '30', y1);
  return gross(s, 18);
}

// ================================================================= Halteplatte (bz5)
export type Platte = { L: number; H: number; e: number; u: number; a: number; b: number };
export const PL = { ox: 170, oy: 290, k: 3 };
export const pq = (x: number, y: number): P => [PL.ox + PL.k * x, PL.oy - PL.k * y];
/** Halteplatte in der Vorderansicht: zwei Bohrungen ⌀9 unten (Lage e, u), Bohrung ⌀16 bei (a, b). Schon bemasst: Aussenmasse und Lage der ⌀9. */
export function platteBild(p: Platte): S {
  const s = blatt(430, 'Halteplatte, Vorderansicht');
  const [x0, y0] = pq(0, 0), [x1, y1] = pq(p.L, p.H);
  s.append(el('rect', { x: x0, y: y1, width: x1 - x0, height: y0 - y1, fill: HELL, stroke: C.INK, 'stroke-width': DICK }));
  for (const [x, y, d] of [[p.e, p.u, 9], [p.L - p.e, p.u, 9], [p.a, p.b, 16]]) {
    const [cx, cy] = pq(x, y), r = (d / 2) * PL.k;
    s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': DICK }));
    mittellinie(s, cx - r - 8, cy, cx + r + 8, cy); mittellinie(s, cx, cy - r - 8, cx, cy + r + 8);
  }
  massH(s, x0, pq(p.e, 0)[0], y0 + 32, String(p.e), y0, pq(0, p.u)[1]);
  massH(s, x0, pq(p.L - p.e, 0)[0], y0 + 88, String(p.L - p.e), y0, pq(0, p.u)[1]);
  massH(s, x0, x1, y0 + 116, String(p.L), y0);
  massV(s, pq(0, p.u)[1], y0, x0 - 32, String(p.u), x0);
  massV(s, y1, y0, x0 - 88, String(p.H), x0);
  return gross(s, 18);
}
/** ⌀-Angabe mit Hinweislinie: Pfeil an den Kreis, Linie zeigt auf den Mittelpunkt, Zahl auf dem Absatz. */
export const lochMass = (c: P, r: number, w: number, len: number, breite: number) => {
  const a = (w * Math.PI) / 180, ux = Math.cos(a), uy = -Math.sin(a), k: P = [c[0] + ux * (r + len), c[1] + uy * (r + len)];
  const xe = k[0] + (ux < 0 ? -breite : breite), mx = (k[0] + xe) / 2;
  return {
    x: mx, y: k[1],
    zeichne: (s: S, t: string) => {
      line(s, k[0], k[1], c[0] + ux * r, c[1] + uy * r, { 'marker-end': ref(s, 'D') });
      line(s, k[0], k[1], xe, k[1]);
      txt(s, mx, k[1] - 6, t, { 'text-anchor': 'middle', fill: C.L });
    },
  };
};

// ================================================================= Stellwinkel in zwei Ansichten (bz6)
/** Masse in mm: Fuss 60 × 40 × 16, Wand 14 dick und 50 hoch, Nut unten 14 × 8, Stufe oben 12 tief und 16 breit. */
export const W = { L: 60, B: 40, H: 50, fuss: 16, wand: 14, nutH: 8, nutB: 14, stufe: 38, stufeB: 16, hz: 26, d: 9, lx: 42 };
export const WK = 4;
export const wV = (x: number, z: number): P => [90 + WK * x, 250 - WK * z];
/** Seitenansicht von links, rechts neben der Vorderansicht: vorne liegt rechts. */
export const wS = (y: number, z: number): P => [388 + WK * (W.B - y), 250 - WK * z];
export function winkelBild(vorn: boolean): S {
  const s = blatt(300, 'Stellwinkel: Vorderansicht und Seitenansicht von links'), m = W.B / 2;
  poly(s, [wV(0, 0), wV(W.L, 0), wV(W.L, W.fuss), wV(W.wand, W.fuss), wV(W.wand, W.H), wV(0, W.H)], HELL);
  const st = vorn ? W.stufeB : W.B - W.stufeB, hoch = vorn ? W.B : 0, tief = vorn ? 0 : W.B;
  poly(s, [wS(tief, 0), wS(tief, W.stufe), wS(st, W.stufe), wS(st, W.H), wS(hoch, W.H), wS(hoch, 0),
    ...(vorn ? [m + W.nutB / 2, m - W.nutB / 2] : [m - W.nutB / 2, m + W.nutB / 2]).flatMap((y, i) => (i ? [wS(y, W.nutH), wS(y, 0)] : [wS(y, 0), wS(y, W.nutH)]))], HELL);
  // Bohrung in der Wand
  for (const v of [-1, 1]) strich(s, wV(0, W.hz + (v * W.d) / 2), wV(W.wand, W.hz + (v * W.d) / 2));
  mittellinie(s, ...wV(-3, W.hz), ...wV(W.wand + 3, W.hz));
  const [cx, cy] = wS(m, W.hz), r = (W.d / 2) * WK;
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': DICK }));
  mittellinie(s, cx - r - 9, cy, cx + r + 9, cy); mittellinie(s, cx, cy - r - 9, cx, cy + r + 9);
  // Bohrung im Fuss, von der Nut bis oben
  for (const v of [-1, 1]) {
    strich(s, wV(W.lx + (v * W.d) / 2, W.nutH), wV(W.lx + (v * W.d) / 2, W.fuss));
    strich(s, wS(m + (v * W.d) / 2, W.nutH), wS(m + (v * W.d) / 2, W.fuss));
  }
  mittellinie(s, ...wV(W.lx, W.nutH - 3), ...wV(W.lx, W.fuss + 3));
  mittellinie(s, ...wS(m, W.nutH - 3), ...wS(m, W.fuss + 3));
  txt(s, wV(W.L / 2, 0)[0], 286, 'Vorderansicht', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  txt(s, wS(m, 0)[0], 286, 'von links', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  return s;
}
