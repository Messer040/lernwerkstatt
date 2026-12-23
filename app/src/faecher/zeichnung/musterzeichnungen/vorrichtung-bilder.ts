// Bilder zum Paket «Gruppenzeichnung: Vorrichtung mit Spannhebel» (mzb…). Eigene Vorrichtung mit eigenen Massen, spiegelverkehrt
// aufgebaut (Griff rechts, Werkstück links). Darstellung nach dem Normen-Auszug 2022, Kap. 8 (Referenz: K1110–K1120):
// Gruppenzeichnung in der Ansicht mit Teilschnitt an der Bohrbuchse, verdeckte Kanten als Strichlinien, Werkstück als
// Strich-Zweipunktlinie, Stifte und Schrauben nie längs geschnitten. Alle Masse in mm.
import { C, LB, blatt, el, gross, line, massH, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, indikator, tedMass } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { ORANGE, marke, mitte, schraffur, verdeckt } from '../zeichnungen-lesen/bilder';

type S = SVGSVGElement;
type P = [number, number];
const K = LB.breit;

/** Masse der Vorrichtung. u = waagrecht vom Drehpunkt zum Werkstück, h = Höhe über der Achse des Druckbolzens. */
export const M = {
  r: 25, l: 30, achse: 24, lasche: 18, stift: 13.5, griff: 100,
  bolzen: 72, // Stiftachse bis Stirnfläche des Druckbolzens
  mutter: 10, hals: 8, kopf: 10, B: 185, buchse: 15,
} as const;

const RAD = Math.PI / 180;
/** Lage der Gelenke bei Hebelwinkel a (Grad). a > 0: offen, a = 0: Totpunkt (gestreckt), a < 0: über dem Totpunkt. */
export function lage(a: number) {
  const px = M.r * Math.cos(a * RAD), ph = M.r * Math.sin(a * RAD);
  const b = Math.asin(ph / M.l);
  return { P: [px, ph] as P, G: [px + M.l * Math.cos(b), 0] as P, b: b / RAD };
}
export const OFFEN = 30;
/** Spannstellung: Das Gelenk liegt 1,5 mm unter der Achse (24 − 9 − 13,5). So gleitet der Druckbolzen ⌀20 beim Ausbau über den Stift (mzb13). */
export const ZU = -Math.asin((M.achse - M.lasche / 2 - M.stift) / M.r) / RAD;

export type G = { x0: number; y0: number; k: number };
const X = (g: G, u: number) => g.x0 - u * g.k;
const Y = (g: G, h: number) => g.y0 - h * g.k;

/** Geschlossener Pfad mit gerundeten Ecken. Punkte [u, h, Radius?]. */
function rund(g: G, pts: number[][], offen = false): string {
  const q = pts.map(([u, h, r]) => [X(g, u), Y(g, h), (r ?? 0) * g.k]);
  const n = q.length;
  let d = '';
  q.forEach(([x, y, r], i) => {
    const a = q[(i - 1 + n) % n], b = q[(i + 1) % n];
    if (!r || (offen && (i === 0 || i === n - 1))) { d += `${d ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; return; }
    const la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y), t = Math.min(r, la / 2, lb / 2);
    const x1 = x + ((a[0] - x) / la) * t, y1 = y + ((a[1] - y) / la) * t, x2 = x + ((b[0] - x) / lb) * t, y2 = y + ((b[1] - y) / lb) * t;
    d += `${d ? 'L' : 'M'}${x1.toFixed(1)},${y1.toFixed(1)}Q${x.toFixed(1)},${y.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  });
  return offen ? d : `${d}Z`;
}
const pfad = (s: S, d: string, fill = '#fff', sw: number = K, o: Record<string, string | number> = {}) =>
  s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round', ...o }));
const kreis = (s: S, g: G, [u, h]: P, r: number, fill = '#fff', sw: number = K) =>
  s.append(el('circle', { cx: X(g, u), cy: Y(g, h), r: r * g.k, fill, stroke: C.INK, 'stroke-width': sw }));
const strecke = (s: S, g: G, a: P, b: P, sw: number = K) => line(s, X(g, a[0]), Y(g, a[1]), X(g, b[0]), Y(g, b[1]), { 'stroke-width': sw });
const strich = (s: S, g: G, a: P, b: P) => verdeckt(s, X(g, a[0]), Y(g, a[1]), X(g, b[0]), Y(g, b[1]));
const achse = (s: S, g: G, a: P, b: P) => mitte(s, X(g, a[0]), Y(g, a[1]), X(g, b[0]), Y(g, b[1]));
/** Kreuz aus zwei Mittellinien. */
const kreuz = (s: S, g: G, [u, h]: P, r: number) => { achse(s, g, [u - r, h], [u + r, h]); achse(s, g, [u, h - r], [u, h + r]); };
/** Punkt q + a · Richtung + b · Normale, für schräge Teile. */
const dreh = (q: P, w: number) => (a: number, b: number): P => [q[0] + a * Math.cos(w) - b * Math.sin(w), q[1] + a * Math.sin(w) + b * Math.cos(w)];
/** Freihand-Bruchlinie zwischen zwei Punkten (schmal). */
function bruch(s: S, x1: number, y1: number, x2: number, y2: number) {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / L) * 5, ny = ((x2 - x1) / L) * 5;
  const p = (t: number, q: number) => `${(x1 + (x2 - x1) * t + nx * q).toFixed(1)},${(y1 + (y2 - y1) * t + ny * q).toFixed(1)}`;
  s.append(el('path', { d: `M${p(0, 0)}C${p(0.15, 1)} ${p(0.35, 1)} ${p(0.5, 0)}S${p(0.85, -1)} ${p(1, 0)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
}

// ================================================================= Ansicht von vorn

type FrontO = { a: number; griff: 'ganz' | 'bruch'; bis: number };

/** Griff, Winkelhebel, Lasche, Druckbolzen, Rändelmutter und Einstellschraube bei Hebelwinkel a. bis = Rand links (u). */
function spanner(s: S, g: G, o: FrontO) {
  const { P: pg, G: gg } = lage(o.a);
  const wa = o.a * RAD, wg = (o.a + 90) * RAD, wl = Math.atan2(gg[1] - pg[1], gg[0] - pg[0]);
  const q = (f: (a: number, b: number) => P, pts: number[][]) => pts.map(([a, b, r]) => [...f(a, b), r ?? 0]);
  // Griffbolzen ⌀16 mit Kugelknopf ⌀40
  const f = dreh([0, 0], wg), ende = o.griff === 'ganz' ? 83 : 52;
  if (o.griff === 'ganz') {
    pfad(s, rund(g, q(f, [[24, 8], [ende, 8], [ende, -8], [24, -8]])));
    const t = 17, w = Math.sqrt(20 * 20 - t * t), a1 = f(M.griff - t, w), a2 = f(M.griff - t, -w);
    pfad(s, `M${X(g, a1[0])},${Y(g, a1[1])}A${20 * g.k},${20 * g.k} 0 1 0 ${X(g, a2[0])},${Y(g, a2[1])}Z`);
    achse(s, g, f(18, 0), f(M.griff + 25, 0)); const e = f(M.griff, 24), e2 = f(M.griff, -24); achse(s, g, e, e2);
  } else {
    pfad(s, rund(g, q(f, [[24, 8], [ende, 8], [ende, -8], [24, -8]])), '#fff', 0);
    for (const b of [8, -8]) strecke(s, g, f(24, b), f(ende, b));
    const e1 = f(ende, 8), e2 = f(ende, -8);
    bruch(s, X(g, e1[0]), Y(g, e1[1]), X(g, e2[0]), Y(g, e2[1]));
    achse(s, g, f(18, 0), f(ende + 6, 0));
  }
  // Lasche 46 × 18, Ecken 5 × 45°
  const lf = dreh(pg, wl);
  const lp = q(lf, [[-8, -4], [-3, -9], [33, -9], [38, -4], [38, 4], [33, 9], [-3, 9], [-8, 4]]);
  pfad(s, rund(g, lp));
  // Winkelhebel: Nabe, Arm und Gewindeansatz als ein Teil (zuerst alle Umrisse, dann alle Füllungen)
  const af = dreh([0, 0], wa), phi = Math.asin((14.2 - 10) / M.r);
  const arm = [af(14.2 * Math.sin(phi), 14.2 * Math.cos(phi)), af(M.r + 10 * Math.sin(phi), 10 * Math.cos(phi)), af(M.r + 10 * Math.sin(phi), -10 * Math.cos(phi)), af(14.2 * Math.sin(phi), -14.2 * Math.cos(phi))];
  const teile = (sw: number) => {
    const a = { fill: '#fff', stroke: sw ? C.INK : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round' };
    s.append(el('circle', { cx: X(g, 0), cy: Y(g, 0), r: 14.2 * g.k, ...a }), el('circle', { cx: X(g, pg[0]), cy: Y(g, pg[1]), r: 10 * g.k, ...a }));
    s.append(el('path', { d: rund(g, arm), ...a }), el('path', { d: rund(g, q(f, [[0, 11], [28, 11, 2], [28, -11, 2], [0, -11]])), ...a }));
  };
  teile(2 * K); teile(0);
  // verdeckt im Winkelhebel: Gewinde M10, Schlitzgrund, Lasche
  for (const b of [5, -5]) strich(s, g, f(28, b), f(9, b));
  // Druckbolzen ⌀20
  const gu = gg[0], tip = gu + M.bolzen;
  const bEnde = Math.min(tip, o.bis);
  if (tip <= o.bis) pfad(s, rund(g, [[gu - 10, 8], [gu - 8, 10], [tip - 1, 10], [tip, 9], [tip, -9], [tip - 1, -10], [gu - 8, -10], [gu - 10, -8]]));
  else {
    pfad(s, rund(g, [[bEnde, 10], [gu - 8, 10], [gu - 10, 8], [gu - 10, -8], [gu - 8, -10], [bEnde, -10]], true));
  }
  strecke(s, g, [gu - 8, 10], [gu - 8, -10]);
  if (tip <= o.bis) strecke(s, g, [tip - 1, 10], [tip - 1, -10]);
  // verdeckte Laschenkanten und Schlitzgrund
  pfad(s, rund(g, lp), 'none', LB.schmal, { 'stroke-dasharray': '7 3' });
  strich(s, g, [gu + 12, 10], [gu + 12, -10]);
  strich(s, g, af(14, 12), af(14, -12));
  // Gelenkstifte ⌀10
  for (const c of [pg, gg]) { kreis(s, g, c, 5); kreuz(s, g, c, 12); }
  if (tip > o.bis) return;
  // Einstellschraube, Rändelmutter (Gewindegrundloch: gewindeloch(), nach dem Support)
  const m2 = tip + 2, m3 = tip + M.mutter, k1 = m3 + M.hals, k2 = k1 + M.kopf;
  pfad(s, rund(g, [[m3, 4], [k1, 4], [k1, -4], [m3, -4]]));
  pfad(s, rund(g, [[tip, 10], [m2, 10], [m2, -10], [tip, -10]]));
  pfad(s, rund(g, [[m2, 17], [m2 + 1, 18], [m3 - 1, 18], [m3, 17], [m3, -17], [m3 - 1, -18], [m2 + 1, -18], [m2, -17]]));
  for (const u of [m2 + 1, m3 - 1]) strecke(s, g, [u, 18], [u, -18]);
  for (let h = -16; h <= 16; h += 2) strecke(s, g, [m2 + 1, h], [m3 - 1, h], LB.schmal); // Rändel mit achsparallelen Riefen
  pfad(s, rund(g, [[k1, 9], [k1 + 1, 10], [k2 - 2, 10], [k2, 8], [k2, -8], [k2 - 2, -10], [k1 + 1, -10], [k1, -9]]));
  for (const u of [k1 + 1, k2 - 2]) strecke(s, g, [u, 10], [u, -10]);
  for (let h = -10; h < 10; h += 4) { // Kreuzrändel
    const w = k2 - 2 - (k1 + 1);
    strecke(s, g, [k1 + 1, h], [k2 - 2, Math.min(10, h + w)], LB.schmal);
    strecke(s, g, [k1 + 1, -h], [k2 - 2, Math.max(-10, -h - w)], LB.schmal);
  }
}

/** Gewindegrundloch M10 im Druckbolzen (verdeckt), auch durch das Führungsauge: Gewinde 26 tief, Kernloch 32 tief mit Bohrspitze. */
function gewindeloch(s: S, g: G, a: number) {
  const tip = lage(a).G[0] + M.bolzen, e = tip - 26, k = tip - 32;
  for (const h of [1, -1]) { strich(s, g, [tip, 5 * h], [e, 5 * h]); strich(s, g, [e, 4.3 * h], [k, 4.3 * h]); strich(s, g, [k, 4.3 * h], [k - 2.5, 0]); }
  strich(s, g, [e, 5], [e, -5]); strich(s, g, [k, 4.3], [k, -4.3]);
}

/** Support: Grundplatte mit Lagerauge, zwei Führungsaugen und Auflageblock. bis = Rand links. */
function support(s: S, g: G, bis: number, rechts = -42) {
  const f = 3;
  const oben: number[][] = [[rechts, -46], [rechts, -24], [-15, -24, f], [-15, 0]];
  const ganz = bis >= 250;
  const auge = (u: number) => [[u, -24, f], [u, 16, 4], [u + 14, 16, 4], [u + 14, -24, f]];
  const rest: number[][] = [[15, 0], [15, -24, f]];
  if (bis > 80) rest.push(...auge(66));
  if (bis > 114) rest.push(...auge(100));
  if (ganz) rest.push([150, -24, f], [150, -15], [M.B, -15], [M.B, 22], [229, 22], [229, -24, f], [250, -24], [250, -46], [212, -46], [212, -43], [-12, -43], [-12, -46]);
  else rest.push([bis, -24]);
  const kopf = `A${15 * g.k},${15 * g.k} 0 0 0 ${X(g, 15)},${Y(g, 0)}`;
  const d1 = rund(g, oben, true), d2 = rund(g, rest, true).replace(/^M[-\d.]+,[-\d.]+/, '');
  if (ganz) pfad(s, `${d1}${kopf}${d2}Z`);
  else {
    pfad(s, `${d1}${kopf}${d2}L${X(g, bis)},${Y(g, -46)}Z`, '#fff', 0);
    pfad(s, `${d1.replace(/^M[-\d.]+,[-\d.]+L/, 'M')}${kopf}${d2}`, 'none');
    strecke(s, g, [rechts, -46], [bis, -46]);
    bruch(s, X(g, bis), Y(g, -24), X(g, bis), Y(g, -46));
    bruch(s, X(g, rechts), Y(g, -24), X(g, rechts), Y(g, -46));
  }
  // Nabe des Winkelhebels hinter dem Lagerauge (verdeckt), Lagerstift ⌀16
  s.append(el('path', { d: `M${X(g, -15)},${Y(g, 0)}A${15 * g.k},${15 * g.k} 0 0 1 ${X(g, 15)},${Y(g, 0)}`, transform: `rotate(180 ${X(g, 0)} ${Y(g, 0)})`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'stroke-dasharray': '7 3' }));
  kreis(s, g, [0, 0], 8); kreuz(s, g, [0, 0], 19);
  // Druckbolzen in den Führungsaugen (verdeckt)
  for (const u of [66, 100]) if (bis > u + 14) for (const h of [10, -10]) strich(s, g, [u, h], [u + 14, h]);
}

/** Anschlagstift ⌀6 unter der Lasche. */
function anschlag(s: S, g: G) {
  const t = -M.achse + M.stift;
  pfad(s, rund(g, [[22, -24], [22, t - 1], [22.8, t], [27.2, t], [28, t - 1], [28, -24]], true));
  strecke(s, g, [22, t - 1], [28, t - 1]);
  for (const u of [22, 28]) strich(s, g, [u, -24], [u, t - 30]);
  strich(s, g, [22, t - 30], [28, t - 30]);
  achse(s, g, [25, t + 4], [25, -43]);
}

/** Bohrbuchsenträger mit Teilschnitt an der Bohrbuchse, Zylinderschraube verdeckt, Werkstück als Strich-Zweipunktlinie. */
function block(s: S, g: G, o: { werkstueck?: boolean; schraube?: boolean } = {}) {
  const ub = M.B - M.buchse, h1 = schraffur(s, `t${g.k}`, 45, 8), h2 = schraffur(s, `b${g.k}`, -45, 4);
  pfad(s, rund(g, [[229, 22], [229, 42, 3], [155, 42, 3], [155, 22, 2]]));
  // Teilschnitt: Fläche vom freien Ende bis zur Bruchlinie
  const bl = X(g, 183), y1 = Y(g, 42), y2 = Y(g, 22);
  pfad(s, `${rund(g, [[183, 22], [155, 22, 2], [155, 42, 3], [183, 42]], true)}C${bl - 5},${y1 + (y2 - y1) * 0.3} ${bl + 5},${y1 + (y2 - y1) * 0.6} ${bl},${y2}Z`, h1, 0);
  bruch(s, bl, y1, bl, y2);
  pfad(s, rund(g, [[183, 22], [155, 22, 2], [155, 42, 3], [183, 42]], true), 'none');
  pfad(s, rund(g, [[ub - 6, 42], [ub - 6, 22], [ub + 6, 22], [ub + 6, 42]]));
  for (const v of [1, -1]) pfad(s, rund(g, [[ub + 4 * v, 45], [ub + 7.5 * v, 45], [ub + 7.5 * v, 42], [ub + 6 * v, 42], [ub + 6 * v, 26], [ub + 4 * v, 26]]), h2, 1.6);
  strecke(s, g, [ub - 4, 45], [ub + 4, 45]); strecke(s, g, [ub - 4, 26], [ub + 4, 26]);
  achse(s, g, [ub, 51], [ub, 17]);
  // Freistich in der Ecke der Anlageflächen
  pfad(s, rund(g, [[M.B - 2, -15], [M.B + 1.2, -18], [M.B + 3, -16.2], [M.B, -13]], true), 'none', 1.6);
  if (o.schraube !== false) {
    const u = 208;
    for (const v of [6.5, -6.5]) strich(s, g, [u + v, 42], [u + v, 33.4]);
    strich(s, g, [u - 6.5, 33.4], [u + 6.5, 33.4]);
    for (const v of [4, -4]) strich(s, g, [u + v, 33.4], [u + v, 3.4]);
    strich(s, g, [u - 4, 3.4], [u + 4, 3.4]);
    achse(s, g, [u, 47], [u, -2]);
  }
  if (o.werkstueck !== false) {
    const w: P[] = [[155.2, -15], [155.2, 9], [162, 15], [185, 15], [185, -15]];
    const L = w.reduce((x, p, i) => { const q = w[(i + 1) % 5]; return x + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) * g.k;
    pfad(s, rund(g, w.map((p) => [...p])), 'none', LB.schmal, { 'stroke-dasharray': strichpunkt(L, { punkte: 2, zu: true }) });
  }
}

export type VPos = 'support' | 'traeger' | 'griff' | 'winkel' | 'lasche' | 'druck' | 'einstell' | 'raendel' | 'buchse' | 'schraube' | 'lager' | 'gelenk1' | 'gelenk2' | 'anschlag' | 'kugel';
/** Teile, die in der Ansicht von vorn eine Nummer bekommen können. */
export const VPOS: VPos[] = ['support', 'traeger', 'griff', 'winkel', 'lasche', 'druck', 'einstell', 'raendel', 'buchse', 'schraube', 'lager', 'gelenk1', 'gelenk2', 'anschlag', 'kugel'];

/** Ganze Vorrichtung in der Ansicht von vorn, geöffnet oder gespannt. nummern: [Teil, Text]. */
export function vorrichtung(o: { zu?: boolean; nummern?: [VPos, string][]; werkstueck?: boolean; fluss?: number } = {}): S {
  const s = blatt(412, 'Bohrvorrichtung mit Spannhebel, Ansicht von vorn');
  const g: G = { x0: 495, y0: 278, k: 1.95 }, a = o.zu ? ZU : OFFEN;
  anschlag(s, g);
  spanner(s, g, { a, griff: 'ganz', bis: 400 });
  support(s, g, 250);
  gewindeloch(s, g, a);
  block(s, g, { werkstueck: o.werkstueck });
  achse(s, g, [-22, 0], [158, 0]);
  const { P: p, G: q } = lage(a), wg = (a + 90) * RAD, gr = (L: number): P => [L * Math.cos(wg), L * Math.sin(wg)];
  const n = q[0] + M.bolzen;
  const ORT: Record<VPos, [number, number, P]> = {
    support: [150, 394, [120, -35]], traeger: [28, 150, [222, 32]], griff: o.zu ? [600, 150, gr(52)] : [620, 190, gr(52)],
    winkel: o.zu ? [600, 212, [-7, 20]] : [606, 250, gr(24)], lasche: [370, 190, [p[0] + 16 * Math.cos(lage(a).b * RAD), p[1] - 16 * Math.sin(lage(a).b * RAD) + 2]],
    druck: [310, 190, [83, 6]], einstell: [196, 394, [n + 23, -5]], raendel: [246, 394, [n + 6, -13]],
    buchse: [150, 150, [M.B - M.buchse - 5.2, 43.6]], schraube: [90, 150, [208, 38]],
    lager: [560, 394, [2, -4]], gelenk1: [430, 190, [p[0] + 1, p[1] + 2]], gelenk2: [340, 394, [q[0], -2]],
    anschlag: [446, 394, [25, -19]], kugel: o.zu ? [570, 40, gr(104)] : [470, 60, gr(104)],
  };
  (o.nummern ?? []).forEach(([v, t]) => marke(s, ORT[v][0], ORT[v][1], t, { zu: [X(g, ORT[v][2][0]), Y(g, ORT[v][2][1])] }));
  if (o.fluss) kraftfluss(s, g, a, o.fluss);
  return s;
}

/** Kraftpfeile vom Griff bis zum Werkstück, die ersten n. */
function kraftfluss(s: S, g: G, a: number, n: number) {
  const pf = (p: P, q: P, w = 4) => line(s, X(g, p[0]), Y(g, p[1]), X(g, q[0]), Y(g, q[1]), { stroke: C.F, 'stroke-width': w, 'marker-end': ref(s, 'F') });
  const { P: p, G: q } = lage(a), wg = (a + 90) * RAD, k: P = [M.griff * Math.cos(wg), M.griff * Math.sin(wg)];
  if (n >= 1) pf([k[0] - 24, k[1]], [k[0] + 8, k[1]]);
  if (n >= 2) pf(p, [p[0] + 0.72 * (q[0] - p[0]), p[1] + 0.72 * (q[1] - p[1])]);
  if (n >= 3) pf([q[0] + 14, 0], [q[0] + 60, 0]);
  if (n >= 4) pf([q[0] + M.bolzen + 6, 0], [q[0] + M.bolzen + 46, 0]);
}

/** Spanner gross: Winkelhebel, Lasche, Druckbolzen. a = Hebelwinkel. */
export function spannhebel(o: { a?: number; arm?: string; kraft?: string[]; ringe?: ('D' | 'P' | 'G')[] } = {}): S {
  const s = blatt(342, 'Spannhebel mit Lasche und Druckbolzen');
  const g: G = { x0: 484, y0: 184, k: 3.1 }, a = o.a ?? OFFEN, { P: p, G: q } = lage(a);
  anschlag(s, g);
  spanner(s, g, { a, griff: 'bruch', bis: 142 });
  support(s, g, 142);
  gewindeloch(s, g, a);
  achse(s, g, [-22, 0], [142, 0]);
  const wl = Math.atan2(q[1] - p[1], q[0] - p[0]);
  if (o.arm) { // wirksamer Hebelarm: Lot vom Drehpunkt auf die Wirkungslinie der Lasche
    const t = -(p[0] * Math.cos(wl) + p[1] * Math.sin(wl)), f: P = [p[0] + t * Math.cos(wl), p[1] + t * Math.sin(wl)];
    line(s, X(g, f[0] - 9 * Math.cos(wl)), Y(g, f[1] - 9 * Math.sin(wl)), X(g, q[0] + 8 * Math.cos(wl)), Y(g, q[1] + 8 * Math.sin(wl)), { stroke: C.F, 'stroke-width': 1.6, 'stroke-dasharray': '9 5' });
    line(s, X(g, 0), Y(g, 0), X(g, f[0]), Y(g, f[1]), { stroke: C.L, 'stroke-width': 3, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, 638, 221, o.arm, { 'font-size': 18, fill: C.L, 'font-weight': 700, 'text-anchor': 'end' });
    line(s, 528, 208, X(g, f[0] / 2) + 3, Y(g, f[1] / 2) + 2, { stroke: C.L });
  }
  if (o.kraft) {
    line(s, X(g, p[0]), Y(g, p[1]), X(g, p[0] + 0.7 * (q[0] - p[0])), Y(g, p[1] + 0.7 * (q[1] - p[1])), { stroke: C.F, 'stroke-width': 4.5, 'marker-end': ref(s, 'F') });
    txt(s, X(g, 36), 54, o.kraft[0], { 'font-size': 21, fill: C.F, 'font-weight': 700, 'text-anchor': 'middle' });
    if (o.kraft[1]) {
      line(s, X(g, q[0] + 14), Y(g, 0), X(g, q[0] + 52), Y(g, 0), { stroke: C.F, 'stroke-width': 4.5, 'marker-end': ref(s, 'F') });
      txt(s, X(g, 90), 54, o.kraft[1], { 'font-size': 21, fill: C.F, 'font-weight': 700, 'text-anchor': 'middle' });
    }
  }
  if (o.ringe) for (const r of o.ringe) {
    const c = { D: [0, 0] as P, P: p, G: q }[r];
    s.append(el('circle', { cx: X(g, c[0]), cy: Y(g, c[1]), r: 27, fill: 'none', stroke: ORANGE, 'stroke-width': 3.5 }));
  }
  return s;
}

/** Schema des Hebels in zwei Stellungen: offen und gestreckt. Nur Achsen, damit man den Weg s sieht. */
export function hubSchema(o: { a: number; r: string; l: string; w: string; s: string; b?: string; schritt?: 1 | 2 | 3 }): S {
  const s = blatt(330, 'Weg des Druckbolzens als Schema'), st = o.schritt ?? 3;
  const g: G = { x0: 560, y0: 0, k: 8.4 }, { P: p, G: q } = lage(o.a);
  const y1 = 176, y2 = 250;
  const teil = (y0: number, pp: P, qq: P, farbe: string) => {
    const h: G = { ...g, y0 };
    line(s, X(h, 0), Y(h, 0), X(h, pp[0]), Y(h, pp[1]), { stroke: farbe, 'stroke-width': 7, 'stroke-linecap': 'round' });
    line(s, X(h, pp[0]), Y(h, pp[1]), X(h, qq[0]), Y(h, qq[1]), { stroke: farbe, 'stroke-width': 7, 'stroke-linecap': 'round' });
    for (const c of [[0, 0] as P, pp, qq]) kreis(s, h, c, 0.9);
  };
  mitte(s, X(g, -4), y1, 30, y1);
  teil(y1, p, q, '#5b88b8');
  const h1: G = { ...g, y0: y1 };
  txt(s, X(h1, p[0] / 2) + 14, Y(h1, p[1] / 2) - 18, o.r, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  txt(s, X(h1, (p[0] + q[0]) / 2) - 14, Y(h1, p[1] / 2) - 18, o.l, { 'font-size': 20, fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  s.append(el('path', { d: `M${X(h1, 11)},${y1}A${11 * g.k},${11 * g.k} 0 0 1 ${X(h1, 11 * Math.cos(o.a * RAD))},${Y(h1, 11 * Math.sin(o.a * RAD))}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  txt(s, X(h1, 11) - 8, y1 - 12, o.w, { 'font-size': 19, 'text-anchor': 'end' });
  if (o.b) {
    s.append(el('path', { d: `M${X(h1, q[0] - 11)},${y1}A${11 * g.k},${11 * g.k} 0 0 0 ${X(h1, q[0] - 11 * Math.cos(lage(o.a).b * RAD))},${Y(h1, 11 * Math.sin(lage(o.a).b * RAD))}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
    txt(s, X(h1, q[0] - 11) + 8, y1 - 12, o.b, { 'font-size': 19 });
  }
  txt(s, 632, y1 - 30, 'offen', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'end' });
  if (st >= 2) {
    mitte(s, X(g, -4), y2, 30, y2);
    teil(y2, [M.r, 0], [M.r + M.l, 0], '#9aa7b5');
    txt(s, 632, y2 - 30, 'gestreckt', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'end' });
  }
  if (st >= 3) {
    const xa = X(g, M.r + M.l), xb = X(g, q[0]);
    line(s, xb, y1 + 10, xb, 306); line(s, xa, y2 + 10, xa, 306);
    line(s, xa, 300, xb, 300, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, xb + 12, 306, o.s, { 'font-size': 21, fill: C.L, 'font-weight': 700 });
  }
  return s;
}

/**
 * Schnitt B-B in der Mittelebene, Spannstellung: Die Lasche liegt auf dem Anschlagstift auf. Lasche und Gelenkstifte sind hier
 * quer zur Stiftachse geschnitten (schraffiert), Griffbolzen und Anschlagstift längs (ungeschnitten).
 */
export function anschlagBild(o: { stift?: string; achse?: string; hoehe?: string; ue?: string; hervor?: boolean } = {}): S {
  const s = blatt(400, 'Schnitt B-B: Lasche auf dem Anschlagstift');
  const g: G = { x0: 456, y0: 150, k: 5.4 };
  const hS = schraffur(s, 'as', 45, 12), hW = schraffur(s, 'aw', -45, 9), hL = schraffur(s, 'al', 45, 5), hP = schraffur(s, 'ap', -45, 5);
  const { P: p, G: q } = lage(ZU), wa = ZU * RAD, af = dreh([0, 0], wa), f = dreh([0, 0], (ZU + 90) * RAD), lf = dreh(p, Math.atan2(q[1] - p[1], q[0] - p[0]));
  const re = -30, li = 62;
  // Hinteres Lagerauge (Ansicht) und Grundplatte (geschnitten)
  pfad(s, rund(g, [[-18, -24], [-15, -24, 3], [-15, 0], [15, 0], [15, -24, 3], [18, -24]], true), '#fff');
  pfad(s, rund(g, [[re, -24], [li, -24], [li, -46], [re, -46]]), hS, 0);
  strecke(s, g, [re, -24], [li, -24]); strecke(s, g, [re, -46], [li, -46]);
  for (const u of [re, li]) bruch(s, X(g, u), Y(g, -24), X(g, u), Y(g, -46));
  // hintere Wange des Winkelhebels und des Druckbolzens (Ansicht)
  const phi = Math.asin(5 / M.r), si = Math.sin(phi), co = Math.cos(phi);
  const [a1, a2, a3, a4] = [af(15 * si, 15 * co), af(M.r + 10 * si, 10 * co), af(M.r + 10 * si, -10 * co), af(15 * si, -15 * co)];
  pfad(s, `M${X(g, a1[0])},${Y(g, a1[1])}L${X(g, a2[0])},${Y(g, a2[1])}A${10 * g.k},${10 * g.k} 0 0 0 ${X(g, a3[0])},${Y(g, a3[1])}L${X(g, a4[0])},${Y(g, a4[1])}Z`);
  pfad(s, rund(g, [[li, 10], [q[0] - 8, 10], [q[0] - 10, 8], [q[0] - 10, -8], [q[0] - 8, -10], [li, -10]], true));
  strecke(s, g, [q[0] - 8, 10], [q[0] - 8, -10]);
  // Winkelhebel geschnitten: Nabe bis zum Schlitzgrund, Gewindeansatz
  const e = 22, w = 14, z0 = Math.sqrt(225 - w * w), b1 = Math.sqrt(225 - 121);
  const g1 = af(w, z0), g2 = af(w, -z0), l1 = f(b1, -11), l2 = f(e, -11), r2 = f(e, 11), o1 = f(b1, 11);
  const A = 15 * g.k, XY = (c: P) => `${X(g, c[0]).toFixed(1)},${Y(g, c[1]).toFixed(1)}`;
  pfad(s, `M${XY(g2)}L${XY(g1)}A${A},${A} 0 0 1 ${XY(l1)}L${XY(l2)}L${XY(r2)}L${XY(o1)}A${A},${A} 0 1 1 ${XY(g2)}Z`, hW, 0);
  pfad(s, `M${XY(l2)}L${XY(l1)}A${A},${A} 0 0 0 ${XY(g1)}L${XY(g2)}A${A},${A} 0 1 0 ${XY(o1)}L${XY(r2)}`, 'none');
  bruch(s, X(g, l2[0]), Y(g, l2[1]), X(g, r2[0]), Y(g, r2[1]));
  // Gewindezapfen M10 des Griffbolzens (ungeschnitten)
  pfad(s, rund(g, [[12, 4], [13, 5], [e, 5], [e, -5], [13, -5], [12, -4]].map(([x, y]) => f(x, y)), true), '#fff');
  pfad(s, rund(g, [f(e, -5), f(13, -5), f(12, -4), f(12, 4), f(13, 5), f(e, 5)], true), 'none');
  for (const v of [4.1, -4.1]) strecke(s, g, f(13, v), f(e, v), LB.schmal);
  // Lasche, Anschlagstift, Stifte
  pfad(s, rund(g, [[-8, -4], [-3, -9], [33, -9], [38, -4], [38, 4], [33, 9], [-3, 9], [-8, 4]].map(([x, y]) => [...lf(x, y)])), hL);
  const t = M.stift - M.achse;
  pfad(s, rund(g, [[22, t - 1], [23, t], [27, t], [28, t - 1], [28, t - 29], [27, t - 30], [23, t - 30], [22, t - 29]]));
  strecke(s, g, [22, t - 1], [28, t - 1]); strecke(s, g, [22, t - 29], [28, t - 29]);
  achse(s, g, [25, t - 2], [25, -45]);
  kreis(s, g, [0, 0], 8, hP); kreis(s, g, p, 5, hP); kreis(s, g, q, 5, hP);
  achse(s, g, [-24, 0], [68, 0]);
  achse(s, g, [0, -19], [0, 19]); for (const c of [p, q]) achse(s, g, [c[0], c[1] - 12], [c[0], c[1] + 12]);
  txt(s, 14, 34, 'B-B', { 'font-size': 21, 'font-weight': 700 });
  const D = { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  const x1 = X(g, 38), yt = Y(g, t), yb = Y(g, -M.achse), xm = 74;
  line(s, X(g, 28), yt, x1 - 6, yt); line(s, x1, yt, x1, yb, D);
  txt(s, 0, 0, o.stift ?? '13,5 ±0,1', { 'font-size': 18, fill: C.L, 'text-anchor': 'middle', transform: `translate(${x1 - 6} ${(yt + yb) / 2}) rotate(-90)`, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  line(s, X(g, li), yb, xm - 6, yb); line(s, xm, Y(g, 0), xm, yb, D);
  tedMass(s, xm - 26, (Y(g, 0) + yb) / 2, o.achse ?? '24');
  if (o.hoehe) { // Höhe der Lasche
    const xh = X(g, 41), v = 9;
    line(s, xh, Y(g, v), xh, Y(g, -v), D);
    txt(s, 0, 0, o.hoehe, { 'font-size': 18, fill: C.L, 'text-anchor': 'middle', transform: `translate(${xh - 6} ${Y(g, 0)}) rotate(-90)`, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  }
  if (o.ue) txt(s, 78, 34, o.ue, { 'font-size': 19, fill: C.F, 'font-weight': 600 });
  if (o.hervor) s.append(el('ellipse', { cx: X(g, 25), cy: yt, rx: 34, ry: 18, fill: 'none', stroke: ORANGE, 'stroke-width': 3.5 }));
  return gross(s, 17.5);
}

/** Bohrbuchsenträger mit den Massen, die erst nach dem Zusammenbau geprüft werden. */
export function buchsenBild(o: { hervor?: 'rahmen' | 'ted' | 'a' | 'b' | null } = {}): S {
  const s = blatt(428, 'Bohrbuchsenträger mit Massen der Gruppenzeichnung');
  const g: G = { x0: 1020, y0: 278, k: 4.2 };
  // Auflageblock des Supports (Ausschnitt)
  pfad(s, `${rund(g, [[146, -34], [146, -24], [150, -24], [150, -15], [M.B, -15], [M.B, 22], [229, 22], [229, -34]], true)}Z`, '#fff', 0);
  pfad(s, rund(g, [[143, -24], [150, -24], [150, -15], [M.B, -15], [M.B, 22], [229, 22], [229, -34]], true), 'none');
  bruch(s, X(g, 143), Y(g, -34), X(g, 229), Y(g, -34));
  bruch(s, X(g, 143), Y(g, -24), X(g, 143), Y(g, -34));
  block(s, g);
  const ub = M.B - M.buchse, xb = X(g, ub), xB = X(g, M.B), ym = 26;
  // Bezug B: Anlagefläche des Werkstücks, Bezug A: Auflage
  line(s, xB, Y(g, -13), xB, 12);
  bezug(s, xB, 62, 'B', 'left', 14);
  line(s, X(g, 150), Y(g, -15), 440, Y(g, -15));
  bezug(s, 425, Y(g, -15), 'A', 'up', 16);
  // Abstand Bohrbuchse – Anlagefläche (theoretisch genau)
  line(s, xb, Y(g, 51), xb, ym - 6);
  line(s, xB, ym + 12, xb, ym + 12, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  tedMass(s, (xB + xb) / 2, ym - 8, '15');
  // Durchmesser und Positionstoleranz
  const yd = Y(g, 45) - 14, r = 6 * g.k;
  for (const v of [r, -r]) line(s, xb + v, Y(g, 42), xb + v, yd - 6);
  const ix = 424;
  line(s, xb - r - 14, yd, xb - r, yd, { 'marker-end': ref(s, 'D') });
  line(s, ix, yd, xb + r, yd, { 'marker-end': ref(s, 'D') });
  txt(s, ix, yd - 29, '2× ⌀12 H7 Ⓔ', { 'font-size': 18 });
  const ind = indikator(s, ix, yd - 14, [z('position', '0,02', ['A', 'B'], { zone: '⌀' })]);
  const rahmen = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, rx: 6, fill: 'none', stroke: ORANGE, 'stroke-width': 3 }));
  if (o.hervor === 'rahmen') rahmen(ind.x - 5, ind.y - 5, ind.w + 10, ind.h + 10);
  if (o.hervor === 'ted') rahmen((xB + xb) / 2 - 22, ym - 24, 44, 32);
  if (o.hervor === 'b') rahmen(xB - 58, 44, 56, 36);
  if (o.hervor === 'a') rahmen(406, Y(g, -15) - 60, 38, 58);
  return s;
}

// ================================================================= Schnitt durch die drei Stifte (Spannstellung)

export type SchnittFehler = 'stift' | 'schraffur' | 'auge';
const SK = 5, SX = 490, SY = 200;
/** Punkt im Schnittbild: u waagrecht, v quer zur Achse. */
export const sp = (u: number, v: number): P => [SX - u * SK, SY - v * SK];

/**
 * Schnitt A-A waagrecht durch die Achsen der drei Stifte, Hebel in Spannstellung. Support, Winkelhebel und Lasche geschnitten,
 * Druckbolzen mit Teilschnitt am Schlitz, Stifte ungeschnitten. fehler: absichtlich falsche Darstellung.
 */
export function schnittGelenk(o: { nummern?: ('lager' | 'gelenk1' | 'gelenk2' | 'support' | 'winkel' | 'lasche' | 'druck')[]; texte?: string[]; fehler?: SchnittFehler[]; hervor?: 'gelenk1' | 'gelenk2' | 'lager' } = {}): S {
  const s = blatt(400, 'Schnitt A-A durch die drei Stifte');
  const g: G = { x0: SX, y0: SY, k: SK }, f = (x: SchnittFehler) => !!o.fehler?.includes(x);
  const hS = schraffur(s, 'ss', 45, 11), hW = schraffur(s, 'sw', -45, 9), hL = f('schraffur') ? hW : schraffur(s, 'sl', 45, 5), hD = schraffur(s, 'sd', -45, 5), hF = schraffur(s, 'sf', 45, 6);
  // Grundplatte des Supports liegt tiefer: sichtbare Kanten
  for (const v of [30, -30]) strecke(s, g, [-24, v], [92, v]);
  bruch(s, X(g, 92), Y(g, 30), X(g, 92), Y(g, 17)); bruch(s, X(g, 92), Y(g, -17), X(g, 92), Y(g, -30));
  bruch(s, X(g, -24), Y(g, 30), X(g, -24), Y(g, -30));
  // Lageraugen und Führungsauge (Support, gleiche Schraffur)
  for (const v of [1, -1]) {
    pfad(s, rund(g, [[-15, 16 * v], [-15, 30 * v], [15, 30 * v], [15, 16 * v]]), v < 0 && f('auge') ? schraffur(s, 'sx', 45, 5) : hS);
    pfad(s, rund(g, [[66, 10 * v], [66, 17 * v], [80, 17 * v], [80, 10 * v]]), hS);
  }
  // Winkelhebel mit Schlitz
  pfad(s, rund(g, [[-15, 16], [15, 16], [15, 13, 2], [35, 13, 2], [35, 4], [14, 4], [14, -4], [35, -4], [35, -13, 2], [15, -13, 2], [15, -16], [-15, -16]]), hW);
  // Druckbolzen: Teilschnitt am Schlitz, sonst Ansicht
  pfad(s, rund(g, [[92, 10], [47, 10], [45, 8], [45, 4], [67, 4], [67, -4], [45, -4], [45, -8], [47, -10], [92, -10]], true), '#fff');
  for (const v of [1, -1]) {
    const x = X(g, 70), y1 = Y(g, 10 * v), y2 = Y(g, 4 * v);
    pfad(s, `M${x},${y1}L${X(g, 47)},${y1}L${X(g, 45)},${Y(g, 8 * v)}L${X(g, 45)},${y2}L${x + 3 * SK},${y2}Z`, hD, 0);
    pfad(s, rund(g, [[70, 10 * v], [47, 10 * v], [45, 8 * v], [45, 4 * v], [67, 4 * v]], true), 'none');
  }
  strecke(s, g, [67, 4], [67, -4]);
  bruch(s, X(g, 70), Y(g, 10), X(g, 67), Y(g, 4)); bruch(s, X(g, 67), Y(g, -4), X(g, 70), Y(g, -10));
  bruch(s, X(g, 92), Y(g, 10), X(g, 92), Y(g, -10));
  // Lasche
  pfad(s, rund(g, [[17, 4], [63, 4], [63, -4], [17, -4]]), hL);
  // Stifte ISO 2338 (ungeschnitten): Fase und Kuppe an beiden Enden
  const stift = (u: number, r: number, l: number, fill = '#fff') => {
    const e = l / 2, c = 1.2;
    pfad(s, `M${X(g, u - r)},${Y(g, e - c)}Q${X(g, u)},${Y(g, e + c)} ${X(g, u + r)},${Y(g, e - c)}L${X(g, u + r)},${Y(g, -e + c)}Q${X(g, u)},${Y(g, -e - c)} ${X(g, u - r)},${Y(g, -e + c)}Z`, fill);
    for (const v of [e - c, -e + c]) strecke(s, g, [u - r, v], [u + r, v]);
    achse(s, g, [u, e + 3], [u, -e - 3]);
  };
  stift(0, 8, 65); stift(25, 5, 30, f('stift') ? hF : '#fff'); stift(55, 5, 22);
  achse(s, g, [-26, 0], [94, 0]);
  txt(s, 14, 34, 'A-A', { 'font-size': 21, 'font-weight': 700 });
  const ORT = {
    lager: [560, 30, [1, 28]], gelenk1: [400, 30, [25, 11]], gelenk2: [280, 30, [55, 8]],
    support: [600, 372, [-9, -25]], winkel: [420, 372, [21, -9]], lasche: [310, 372, [40, -2]], druck: [120, 372, [86, -6]],
  } as const;
  (o.nummern ?? []).forEach((n, i) => { const [x, y, q] = ORT[n]; marke(s, x, y, o.texte?.[i] ?? String(i + 1), { zu: [X(g, q[0]), Y(g, q[1])] }); });
  if (o.hervor) {
    const [u, r, l] = { lager: [0, 11, 68], gelenk1: [25, 8, 33], gelenk2: [55, 8, 25] }[o.hervor];
    s.append(el('rect', { x: X(g, u + r), y: Y(g, l / 2), width: 2 * r * SK, height: l * SK, rx: 8, fill: 'none', stroke: ORANGE, 'stroke-width': 3.5 }));
  }
  return s;
}

/** Schlitz und Lasche vergrössert (Spiel übertrieben gezeichnet). */
export function schlitzBild(o: { b: number; lasche: string; seite?: 'links' | 'mitte' | null; spiel?: string }): S {
  const s = blatt(330, 'Lasche im Schlitz des Winkelhebels');
  const k = 15, cx = 300, y0 = 70, y1 = 230, b = 4 * k, sp0 = 13, dx = o.seite === 'links' ? -sp0 : 0;
  const hW = schraffur(s, 'zw', -45, 11), hL = schraffur(s, 'zl', 45, 6);
  // Gabel (unten geschlossen) mit Grund
  pfad(s, `M${cx - b - sp0},${y0}V${y1}H${cx + b + sp0}V${y0}H${cx + b + sp0 + 84}V${y1 + 50}H${cx - b - sp0 - 84}V${y0}Z`, hW);
  pfad(s, `M${cx - b + dx},${y0 - 24}H${cx + b + dx}V${y1 - 14}H${cx - b + dx}Z`, hL);
  mitte(s, cx, y0 - 34, cx, y1 + 62);
  massH(s, cx - b + dx, cx + b + dx, 24, '', y0 - 24);
  txt(s, cx + b + dx + 16, 30, o.lasche, { 'font-size': 20, fill: C.L });
  massH(s, cx - b - sp0, cx + b + sp0, y1 + 74, '', y1, y1);
  // Abmasse übereinander wie im Normen-Auszug: unteres Abmass auf der Zeile des Nennmasses
  const xt = cx + b + sp0 + 14, xa = xt + (o.b >= 10 ? 32 : 20);
  txt(s, xt, y1 + 93, String(o.b), { 'font-size': 20, fill: C.L });
  txt(s, xa, y1 + 73, '+0,2', { 'font-size': 20, fill: C.L }); txt(s, xa, y1 + 93, '+0,1', { 'font-size': 20, fill: C.L });
  if (o.spiel) txt(s, 26, 24, o.spiel, { 'font-size': 20, fill: C.F, 'font-weight': 700 });
  return s;
}

// ================================================================= Stückliste

/** Stückliste nach der Art des Normen-Auszugs: Kopf unten, Pos. 1 zuunterst. zeilen = [Pos., Menge, Benennung/Merkmale]. */
export function liste(zeilen: string[][], o: { hervor?: number[] } = {}): S {
  const ws = [64, 84, 440], x0 = 26, h = 31, alle = [...zeilen, ['Pos.', 'Menge', 'Benennung/Merkmale']];
  const s = blatt(alle.length * h + 18, 'Stückliste der Bohrvorrichtung');
  alle.forEach((r, i) => {
    let x = x0;
    const y = 8 + i * h, kopf = i === alle.length - 1;
    r.forEach((t, j) => {
      s.append(el('rect', { x, y, width: ws[j], height: h, fill: kopf ? '#e8edf4' : o.hervor?.includes(i) ? '#fff3dc' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, j < 2 ? x + ws[j] / 2 : x + 8, y + 22, t, { 'font-size': 18, 'font-weight': kopf ? 700 : 400, 'text-anchor': j < 2 ? 'middle' : 'start' });
      x += ws[j];
    });
  });
  return s;
}
