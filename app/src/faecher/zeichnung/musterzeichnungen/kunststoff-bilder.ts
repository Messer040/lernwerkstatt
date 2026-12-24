// Bilder für das Paket «Kunststoffteil, Blechteil und Kaufteil». Eigene Motive (Führungsrolle, Rohrhalter, Bügel, Stützblech,
// Kegelgriff, Anlaufscheibe) nach der Darstellung im Normen-Auszug 2022, Kap. 8. Nichts 1:1 nachgezeichnet.
// Referenz: K1122 (S. 556), K1123 (S. 557), K1101 (S. 564), K1102 (S. 565), K1103 (S. 566), K1104 (S. 567).
import { C, LB, blatt, el, gross, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { hinweislinie, indikator } from '../../../core/draw/gps';
import { kantenEcke, kantenSymbol } from '../../../core/draw/werkstueck';
import { z } from '../../../core/gps';
import { fmt } from '../../../core/zahl';
import { symbol as oSym } from '../oberflaeche/bilder';
import { mitte, schraffur, verdeckt, zweipunkt } from '../zeichnungen-lesen/bilder';

type S = SVGSVGElement;
type P = [number, number];
const K = LB.breit;
const FS = 17.5;

/** Schraffur für Kunststoff: zwei Scharen schmaler Linien unter 45°, gekreuzt. */
export function kreuz(s: S, id: string, abstand: number): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  const l = { stroke: C.INK, 'stroke-width': 0.9 };
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: 'rotate(45)' },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }),
    el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, ...l }), el('line', { x1: 0, y1: 0, x2: abstand, y2: 0, ...l })));
  return `url(#${full})`;
}
const flaeche = (s: S, p: P[], fill = '#fff', sw: number = K) =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
const breit = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': K });
/** Hinweislinie mit Punkt auf der Fläche. */
const zeig = (s: S, x1: number, y1: number, x2: number, y2: number) => {
  line(s, x1, y1, x2, y2);
  s.append(el('circle', { cx: x2, cy: y2, r: 3.4, fill: C.INK }));
};
/** Oranger Ring um eine Stelle (für Erklärung und Lösung). */
export const ring = (s: S, x: number, y: number, r = 22) => s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#e8890c', 'stroke-width': 3.5 }));

/** Senkrechtes Mass mit theoretisch genauem Mass im Kästchen. */
function massVTed(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  massV(s, y1, y2, x, '', xa);
  s.lastElementChild!.remove();
  const my = (y1 + y2) / 2, b = t.length * 10 + 12;
  const g = el('g', { transform: `rotate(-90 ${x - 16} ${my})` });
  g.append(el('rect', { x: x - 16 - b / 2, y: my - 11, width: b, height: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 1.1 }));
  const e = el('text', { x: x - 16, y: my + 6, 'text-anchor': 'middle', 'font-size': FS, fill: C.L });
  e.textContent = t;
  g.append(e);
  s.append(g);
}
/** Mass mit zwei Abmassen übereinander. (x, y) = Anfang der Masszahl. */
function tolText(s: S, x: number, y: number, n: string, oben: string, unten: string) {
  txt(s, x, y, n, { 'font-size': FS, fill: C.L });
  const xt = x + n.length * 8.4 + 4;
  txt(s, xt, y - 16, oben, { 'font-size': 16.5, fill: C.L });
  txt(s, xt + 10, y, unten, { 'font-size': 16.5, fill: C.L });
}

// ================================================================= Führungsrolle komplett

export type RFehler = 'halter' | 'kappe' | 'bolzen' | 'kugel';
export interface RolleOpt { b?: number; t?: number; a?: number; namen?: boolean; fehler?: RFehler[]; masse?: string | false }
const RK = 4.2, ROX = 176, RYA = 290;
/** Lager 6201: d 12, D 32, B 10 (TB S. 275). */
export const LAGER = { d: 12, D: 32, B: 10 };
export const RX = (x: number) => ROX + x * RK;
export const RY = (r: number) => RYA - r * RK;

/**
 * Führungsrolle im Vollschnitt. b = Rollenbreite, t = linke Rollenkante bis Lager, a = Luft zwischen Rolle und Halter (mm).
 * Rolle und Abdeckkappe sind aus Kunststoff. Halter und Mutter gehören nicht zur Baugruppe.
 */
export function rolle(o: RolleOpt = {}): S {
  const { b = 32, t = 9, a = 2, fehler = [] } = o;
  const s = blatt(500, 'Führungsrolle im Schnitt');
  const X = RX, Y = RY, h0 = b + a, tr = t + LAGER.B;
  const pg = (p: P[], fill?: string, u = 1) => flaeche(s, p.map(([x, r]) => [X(x), Y(r * u)] as P), fill);
  const hR = kreuz(s, 'rr', 15), hK = fehler.includes('kappe') ? hR : kreuz(s, 'rk', 7);
  const hL = schraffur(s, 'rl', 45, 5), hB = schraffur(s, 'rb', -45, 5);
  // Kanten hinter der Schnittebene (offene Bohrungen)
  for (const [x, r] of [[0, 34], [b, 34], [t - 3, 13.3], [tr + 3, 10], [tr + 6, 10]]) breit(s, X(x), Y(r), X(x), Y(-r));
  // Angrenzende Teile: Halter (oben abgewinkelt) und Mutter
  zweipunkt(s, [[h0, -22], [h0 + 6, -22], [h0 + 6, 56], [h0 + 36, 56], [h0 + 36, 62], [h0, 62]].map(([x, r]) => [X(x), Y(r)]), fehler.includes('halter') ? schraffur(s, 'rh', 45, 8) : 'none');
  mitte(s, X(h0 + 25), Y(52), X(h0 + 25), Y(66));
  zweipunkt(s, [[h0 + 6, -10.4], [h0 + 16.8, -10.4], [h0 + 16.8, 10.4], [h0 + 6, 10.4]].map(([x, r]) => [X(x), Y(r)]), '#fff');
  for (const u of [1, -1]) {
    // Rolle: Kranz, Steg, Nabe mit Bund links vom Lager
    pg([[0, 38], [b, 38], [b, 34], [t + 8, 34], [t + 8, 20], [tr + 3, 20], [tr + 3, 16], [t, 16], [t, 13.3], [t - 3, 13.3], [t - 3, 20], [t + 4, 20], [t + 4, 34], [0, 34]], hR, u);
    // Abdeckkappe: Scheibe mit Ansatz, der den Aussenring hält
    pg([[tr + 3, 34], [tr + 6, 34], [tr + 6, 10], [tr + 3, 10], [tr + 3, 13.3], [tr, 13.3], [tr, 16], [tr + 3, 16]], hK, u);
    // Rillenkugellager
    pg([[t, 6], [tr, 6], [tr, 9.4], [t, 9.4]], hL, u);
    pg([[t, 12.7], [tr, 12.7], [tr, 16], [t, 16]], hL, u);
    for (const x of [t + 0.8, tr - 0.8]) breit(s, X(x), Y(9.4 * u), X(x), Y(12.7 * u));
    s.append(el('circle', { cx: X(t + 5), cy: Y(11 * u), r: 3 * RK, fill: fehler.includes('kugel') ? schraffur(s, `ku${u + 1}`, 45, 5) : '#fff', stroke: C.INK, 'stroke-width': K }));
    line(s, X(t + 5) - 7, Y(11 * u), X(t + 5) + 7, Y(11 * u)); line(s, X(t + 5), Y(11 * u) - 7, X(t + 5), Y(11 * u) + 7);
    // Distanzbuchse
    pg([[tr, 6], [h0, 6], [h0, 8.8], [tr, 8.8]], hB, u);
  }
  // Achsbolzen mit Sechskantkopf und Gewinde M12 (ungeschnitten)
  const hA = fehler.includes('bolzen') ? schraffur(s, 'ra', 45, 8) : '#fff', xe = h0 + 21, xg = tr + 5;
  pg([[t - 8, -9.2], [t, -9.2], [t, 9.2], [t - 8, 9.2]], hA);
  if (!fehler.includes('bolzen')) for (const r of [4.6, -4.6]) breit(s, X(t - 8), Y(r), X(t), Y(r));
  pg([[t, -6], [xe - 1, -6], [xe, -5], [xe, 5], [xe - 1, 6], [t, 6]], hA);
  breit(s, X(xe - 1), Y(6), X(xe - 1), Y(-6)); breit(s, X(xg), Y(6), X(xg), Y(-6));
  for (const r of [5.1, -5.1]) line(s, X(xg), Y(r), X(xe), Y(r));
  mitte(s, X(-7), Y(0), X(h0 + 28), Y(0));

  if (o.namen) {
    const n = (x: number, y: number, z1: string, z2: string, lx: number, zx: number, r: number) => {
      txt(s, x, y, z1, { 'font-size': FS }); txt(s, x, y + 21, z2, { 'font-size': FS });
      zeig(s, lx, y + 4, X(zx), Y(r));
    };
    n(8, 96, 'Rolle', '30-210-101', 106, 5, 36);
    n(8, 200, 'Achsbolzen', '30-210-103', 104, t - 5, 7);
    n(8, 380, 'Rillenkugellager', 'DIN 625-6201-2Z', 144, t + 2, -14.4);
    n(476, 200, 'Halter', '30-200-005', 470, h0 + 3, 28);
    txt(s, 476, 272, 'Mutter', { 'font-size': FS }); zeig(s, 470, 268, X(h0 + 14), Y(8));
    n(476, 340, 'Distanzbuchse', '30-210-104', 470, h0 - 4, -7.4);
    n(476, 420, 'Abdeckkappe', '30-210-102', 470, tr + 4.5, -28);
  }
  if (o.masse) {
    const y = RY(38) - 34;
    massH(s, X(0), X(t), y, String(t), Y(38), Y(16)); massH(s, X(t), X(tr), y, String(LAGER.B), Y(16)); massH(s, X(tr), X(h0), y, o.masse, Y(16), Y(38));
    massH(s, X(0), X(b), RY(-38) + 40, String(b), Y(-38)); 
    // kleine Luft: Masspfeile von aussen (NA S. 59)
    const yu = RY(-38) + 40;
    line(s, X(h0), Y(-22), X(h0), yu + 6);
    line(s, X(h0) + 44, yu, X(h0), yu, { 'marker-end': ref(s, 'D') });
    txt(s, X(h0) + 20, yu - 6, String(a), { 'font-size': FS, fill: C.L });
  }
  return gross(s, FS);
}

// ================================================================= Rohrhalter komplett (Kunststoffteil mit Gewindebuchsen)

/** Profil der schrägen Stütze: Anzahl Flansche quer zum Steg. voll = Vollprofil. */
export type Profil = 'T' | 'I' | 'III' | 'voll';
export const PROFIL_NAME: Record<Profil, string> = { T: 'Steg mit einem Flansch', I: 'Steg mit zwei Flanschen', III: 'Steg mit drei Flanschen', voll: 'Vollprofil' };
const FL = 2.5;
/** Kanten der Stütze in der Ansicht, Abstand von der Achse der Stütze (mm). */
export function kanten(p: Profil, w: number): number[] {
  const h = w / 2;
  return { T: [-h, -h + FL, h], I: [-h, -h + FL, h - FL, h], III: [-h, -h + FL, -FL / 2, FL / 2, h - FL, h], voll: [-h, h] }[p];
}
export interface HalterOpt { H?: number; D?: number; d?: number; w?: number; profil?: Profil; gesamt?: string; masse?: boolean; schnitt?: boolean; ebenheit?: boolean; ox?: number; waag?: string; breite?: string }
const HK = 4.2;
const S60 = Math.sin(Math.PI / 3), T60 = Math.tan(Math.PI / 3);

/** Einzelner Querschnitt der Stütze, Mitte (cx, cy), Steg waagrecht. */
function profilBild(s: S, p: Profil, cx: number, cy: number, w: number, k: number, fill: string) {
  const h = (w / 2) * k, f = FL * k, q = 10 * k, st = (FL / 2) * k;
  if (p === 'voll') { flaeche(s, [[cx - h, cy - q], [cx + h, cy - q], [cx + h, cy + q], [cx - h, cy + q]], fill); return; }
  const fl: P[] = [[-h, -h + f]];
  if (p === 'III') fl.push([-f / 2, f / 2]);
  if (p !== 'T') fl.push([h - f, h]);
  const oben: P[] = [], unten: P[] = [];
  for (const [l, r] of fl) {
    oben.push([cx + l, cy - st], [cx + l, cy - q], [cx + r, cy - q], [cx + r, cy - st]);
    unten.push([cx + l, cy + st], [cx + l, cy + q], [cx + r, cy + q], [cx + r, cy + st]);
  }
  if (p === 'T') { oben.push([cx + h, cy - st]); unten.push([cx + h, cy + st]); }
  flaeche(s, [...oben, ...unten.reverse()], fill);
}

/**
 * Rohrhalter, Schnitt A-A. H = Achshöhe, D/d = Ring aussen/innen, w = Breite der Stütze quer zur Achse. Stütze 60° geneigt und in Ansicht.
 * schnitt = Schnittlinie B-B quer zur Stütze.
 */
function halterIn(s: S, o: HalterOpt) {
  const { H = 50, D = 30, d = 22, w = 14, profil = 'I' } = o;
  const ox = o.ox ?? 200, yb = 40 + (H + D / 2) * HK;
  const X = (x: number) => ox + x * HK, Y = (y: number) => yb - y * HK;
  const hK = kreuz(s, 'hk', 9), hB = schraffur(s, 'hb', 45, 4);
  const yo = H - D / 2, xm = (y: number) => 20 + (y - 6) / T60; // Achse der Stütze
  // Stütze (Rippe, nicht längs geschnitten)
  const br = kanten(profil, w);
  flaeche(s, [[X(xm(6) + br[0] / S60), Y(6)], [X(xm(yo) + br[0] / S60), Y(yo)], [X(xm(yo) + w / 2 / S60), Y(yo)], [X(xm(6) + w / 2 / S60), Y(6)]]);
  for (const q of br) breit(s, X(xm(6) + q / S60), Y(6), X(xm(yo) + q / S60), Y(yo));
  mitte(s, X(xm(3)), Y(3), X(xm(yo + 2)), Y(yo + 2));
  // Fussplatte mit vier Füssen und Gewindebuchsen
  flaeche(s, [[X(0), Y(0)], [X(0), Y(6)], [X(44), Y(6)], [X(44), Y(0)], [X(32), Y(0)], [X(32), Y(1.5)], [X(12), Y(1.5)], [X(12), Y(0)]], hK);
  breit(s, X(12), Y(0), X(32), Y(0));
  for (const c of [6, 38]) {
    flaeche(s, [[X(c - 4), Y(0)], [X(c - 4), Y(6)], [X(c + 4), Y(6)], [X(c + 4), Y(0)]], hB);
    flaeche(s, [[X(c - 2.5), Y(0)], [X(c - 2.5), Y(6)], [X(c + 2.5), Y(6)], [X(c + 2.5), Y(0)]]);
    for (const q of [-3, 3]) line(s, X(c + q), Y(0), X(c + q), Y(6));
    mitte(s, X(c), Y(-2.5), X(c), Y(8.5));
  }
  // Ring mit Wand rechts
  const xr = xm(yo) - 11, xl = xr + 22;
  flaeche(s, [[X(xr), Y(H + D / 2)], [X(xl), Y(H + D / 2)], [X(xl), Y(yo)], [X(xr), Y(yo)]], '#fff');
  for (const u of [1, -1]) {
    const R = (r: number) => Y(H + r * u);
    flaeche(s, [[X(xr), R(D / 2)], [X(xl), R(D / 2)], [X(xl), R(5)], [X(xl - 4), R(5)], [X(xl - 4), R(d / 2)], [X(xr), R(d / 2)]], hK);
  }
  for (const x of [xl - 4, xl]) breit(s, X(x), Y(H + 5), X(x), Y(H - 5));
  mitte(s, X(xr) - 14, Y(H), X(xl) + 14, Y(H));
  return { X, Y, xm, xr, xl, yo };
}

export function halter(o: HalterOpt = {}): S {
  const { H = 50, D = 30, d = 22, w = 14 } = o;
  const s = blatt(60 + (H + D / 2) * HK + (o.ebenheit ? 90 : 40), 'Rohrhalter aus Kunststoff im Schnitt');
  const { X, Y, xm, xr, xl } = halterIn(s, o);
  if (o.masse) {
    massVTed(s, Y(H), Y(0), X(0) - 34, String(H), X(0));
    line(s, X(0) - 34, Y(H), X(xr) - 14, Y(H));
    massV(s, Y(H + D / 2), Y(0), X(0) - 84, o.gesamt ?? '(?)', X(0)); line(s, X(0) - 84, Y(H + D / 2), X(xr), Y(H + D / 2));
    massV(s, Y(H + D / 2), Y(H - D / 2), X(xl) + 76, `⌀${D}`, X(xl)); massV(s, Y(H + d / 2), Y(H - d / 2), X(xl) + 40, `⌀${d}`, X(xl) - 4 * HK);
    massV(s, Y(6), Y(0), X(44) + 34, '6', X(44));
  }
  if (o.ebenheit) {
    const y = Y(0) + 34;
    txt(s, X(22), y - 8, '4×', { 'font-size': FS });
    const m = indikator(s, X(22), y, [z('ebenheit', '0,05 CZ')]);
    const feld = [...s.querySelectorAll('rect')].pop()!; // Wertfeld etwas breiter: «CZ» sind breite Buchstaben
    feld.setAttribute('width', String(Number(feld.getAttribute('width')) + 8));
    hinweislinie(s, [[m.x, m.ym], [X(11), m.ym], [X(11), Y(0)]]);
  }
  if (o.waag) {
    // waagrechter Schnitt durch die Stütze: Breite über alles
    const y = 13, l = xm(y) - w / 2 / S60, r = xm(y) + w / 2 / S60;
    line(s, X(l) - 40, Y(y), X(r) + 14, Y(y), { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '10 5' });
    line(s, X(l), Y(y), X(r), Y(y), { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, X(l) - 46, Y(y) + 6, o.waag, { 'font-size': FS, fill: C.L, 'text-anchor': 'end' });
  }
  if (o.breite) {
    // Breite quer zur Achse der Stütze
    const y = 31, c: P = [X(xm(y)), Y(y)], q = (w / 2) * HK, u: P = [S60, 0.5];
    line(s, c[0] - q * u[0], c[1] - q * u[1], c[0] + q * u[0], c[1] + q * u[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    line(s, c[0] + q * u[0], c[1] + q * u[1], c[0] + (q + 34) * u[0], c[1] + (q + 34) * u[1]);
    txt(s, c[0] + (q + 38) * u[0], c[1] + (q + 38) * u[1] + 6, o.breite, { 'font-size': FS, fill: C.L });
    const ax = X(xm(6) + w / 2 / S60), ay = Y(6);
    line(s, ax, ay, ax + 100, ay);
    s.append(el('path', { d: `M${ax + 70},${ay} A70,70 0 0 0 ${ax + 35},${ay - 70 * S60}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
    txt(s, ax + 70, ay - 34, '60°', { 'font-size': FS, fill: C.L });
  }
  return gross(s, FS);
}

/** Ansicht der Stütze mit Schnittlinie B-B, dazu vier Querschnitte A–D in der Reihenfolge `ord`. ziel = richtiger wird markiert. */
export function profilWahl(profil: Profil, ord: Profil[], ziel = false): S {
  const s = blatt(330, 'Rohrhalter mit Schnittlinie und vier Querschnitten');
  const { X, Y, xm } = halterIn(s, { profil, H: 48, D: 28, d: 20, ox: 24 });
  // Schnittlinie quer zur Achse der Stütze, Pfeile zeigen schräg nach unten
  const y = 21, c: P = [X(xm(y)), Y(y)], u: P = [S60, 0.5], n: P = [-0.5, S60];
  const a: P = [c[0] - 66 * u[0], c[1] - 66 * u[1]], e: P = [c[0] + 66 * u[0], c[1] + 66 * u[1]];
  mitte(s, a[0], a[1], e[0], e[1]);
  for (const [p, v] of [[a, 1], [e, -1]] as [P, number][]) {
    line(s, p[0], p[1], p[0] + v * 16 * u[0], p[1] + v * 16 * u[1], { 'stroke-width': K * 1.4 });
    line(s, p[0] - 30 * n[0], p[1] - 30 * n[1], p[0], p[1], { 'marker-end': ref(s, 'D'), 'stroke-width': 1.6 });
    txt(s, p[0] - v * 14 * u[0] - 30 * n[0], p[1] - v * 14 * u[1] - 30 * n[1] + 6, 'B', { 'font-size': 20, 'text-anchor': 'middle' });
  }
  const h = kreuz(s, 'pw', 9);
  txt(s, 452, 24, 'B-B', { 'font-size': 20, 'text-anchor': 'middle' });
  ord.forEach((p, i) => {
    const cx = 370 + (i % 2) * 160, cy = 96 + Math.floor(i / 2) * 142;
    profilBild(s, p, cx, cy, 14, 4.8, h);
    mitte(s, cx - 48, cy, cx + 48, cy);
    txt(s, cx - 66, cy + 7, 'ABCD'[i], { 'font-size': 22, 'font-weight': 700, fill: C.L, 'text-anchor': 'middle' });
    if (ziel && p === profil) s.append(el('rect', { x: cx - 80, y: cy - 58, width: 136, height: 116, rx: 8, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 }));
  });
  return s;
}

/** Fuss mit eingespritzter Gewindebuchse, vergrössert (DIN 16903 Form B, M6: l1 = 6, d5 = 8, b1 = 2,4, a1 = 1,8; Rille etwas tiefer gezeichnet). */
export function buchse(o: { farbe?: boolean } = {}): S {
  const s = blatt(270, 'Gewindebuchse im Kunststoff, Einzelheit im Schnitt');
  const k = 24, X = (x: number) => 320 + x * k, Y = (y: number) => 50 + y * k;
  const hK = kreuz(s, 'bk', 19), hB = schraffur(s, 'bb', 45, 9);
  for (const u of [1, -1]) {
    // Kunststoff aussen mit Freihand-Bruchlinie
    s.append(el('path', { d: `M${X(4 * u)},${Y(0)} H${X(8 * u)} c10,40 -12,70 0,${3.2 * k} s-8,40 0,${2.8 * k} H${X(4 * u)} Z`, fill: hK, stroke: 'none' }));
    breit(s, X(4 * u), Y(0), X(8 * u), Y(0)); breit(s, X(4 * u), Y(6), X(8 * u), Y(6));
    s.append(el('path', { d: `M${X(8 * u)},${Y(0)} c10,40 -12,70 0,${3.2 * k} s-8,40 0,${2.8 * k}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
    // Buchse mit Rille in der Mitte
    flaeche(s, ([[2.5, 0], [4, 0], [4, 1.8], [3.6, 1.8], [3.6, 4.2], [4, 4.2], [4, 6], [2.5, 6]] as P[]).map(([x, y]) => [X(x * u), Y(y)] as P), o.farbe ? '#ffd9a8' : hB);
    // Kunststoff in der Rille
    flaeche(s, ([[3.6, 1.8], [4, 1.8], [4, 4.2], [3.6, 4.2]] as P[]).map(([x, y]) => [X(x * u), Y(y)] as P), hK, 0.01);
    breit(s, X(3.6 * u), Y(1.8), X(3.6 * u), Y(4.2)); breit(s, X(3.6 * u), Y(1.8), X(4 * u), Y(1.8)); breit(s, X(3.6 * u), Y(4.2), X(4 * u), Y(4.2));
    line(s, X(3 * u), Y(0), X(3 * u), Y(6));
  }
  breit(s, X(-2.5), Y(0), X(2.5), Y(0)); breit(s, X(-2.5), Y(6), X(2.5), Y(6));
  mitte(s, 320, 30, 320, 206);
  txt(s, 80, 90, '1', { 'font-size': 21 }); zeig(s, 94, 84, X(-6), Y(3));
  txt(s, 552, 90, '2', { 'font-size': 21 }); zeig(s, 548, 84, X(3.5), Y(0.9));
  massH(s, X(-3), X(3), 232, 'M6', Y(6));
  return gross(s, 20);
}

/** Angaben über dem Schriftfeld, Stückliste und Schriftfeld des Rohrhalters. */
export function angaben(o: { tg: number; hervor?: 'tol' | 'liste' | 'stoff' | 'ra' }): S {
  const s = blatt(330, 'Angaben, Stückliste und Schriftfeld des Rohrhalters');
  const T = (x: number, y: number, t: string, f = 18, a: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': f, ...a });
  const R = (x: number, y: number, w: number, h: number, sw: number = 1) => s.append(el('rect', { x, y, width: w, height: h, fill: 'none', stroke: C.INK, 'stroke-width': sw }));
  T(20, 34, 'Tolerierung ISO 8015'); T(20, 60, `Allgemeintoleranzen ISO 20457-TG${o.tg}`); T(20, 86, 'Nicht bemasste Radien R0,5 ±0,1');
  oSym(s, 500, 76, { art: 'spanlos', ra: 'Ra 3,2', w: 20, fs: 18, k: 4 });
  const y = 108;
  for (const [i, z1] of [['2', '4', `Gewindebuchse DIN 16903B M6-35S20K+V`], ['1', '1', 'Rohrhalter']].entries()) {
    R(20, y + i * 34, 600, 34); line(s, 62, y + i * 34, 62, y + i * 34 + 34); line(s, 104, y + i * 34, 104, y + i * 34 + 34);
    T(41, y + 23 + i * 34, z1[0], 18, { 'text-anchor': 'middle' }); T(83, y + 23 + i * 34, z1[1], 18, { 'text-anchor': 'middle' }); T(114, y + 23 + i * 34, z1[2]);
  }
  const y2 = y + 68, G = { fill: C.GRAU };
  R(20, y2, 600, 136, K); breit(s, 380, y2, 380, y2 + 136); breit(s, 20, y2 + 62, 620, y2 + 62); breit(s, 510, y2, 510, y2 + 62);
  T(28, y2 + 20, 'Werkstoff / Werkstoff-Nr.', 18, G); T(28, y2 + 48, 'PA66-GF30', 20);
  T(388, y2 + 20, 'Format', 18, G); T(388, y2 + 48, 'A3', 20); T(518, y2 + 20, 'Massstab', 18, G); T(518, y2 + 48, '2:1', 20);
  T(28, y2 + 84, 'Titel, Zusätzlicher Titel', 18, G); T(28, y2 + 116, 'Rohrhalter komplett', 23);
  T(388, y2 + 84, 'Sachnummer', 18, G); T(388, y2 + 116, '30-215-001', 23);
  const HV = { tol: [12, 40, 400, 28], liste: [14, y - 4, 612, 42], stoff: [22, y2 + 3, 354, 56], ra: [480, 14, 140, 72] } as const;
  if (o.hervor) { const [x, yy, w, h] = HV[o.hervor]; s.append(el('rect', { x, y: yy, width: w, height: h, rx: 6, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 })); }
  return s;
}

// ================================================================= Formschräge und Teilungsebene

/** Griffschale in der Vorderansicht mit Teilungsebene M. zeigen = wirkliche Form, stark übertrieben. */
export function formschraege(o: { h: number; B: number; al: number; zeigen?: boolean; kante?: string; mitteText?: string }): S {
  const s = blatt(400, 'Griffschale mit Teilungsebene und Formschräge');
  const k = 3.4, cx = 330, cy = 206, w = (o.B / 2) * k, h = (o.h / 2) * k, dz = o.zeigen ? 14 : 0;
  flaeche(s, [[cx - w, cy - h], [cx, cy - h - dz], [cx + w, cy - h], [cx + w, cy + h], [cx, cy + h + dz], [cx - w, cy + h]], '#f3f6fa');
  s.append(el('circle', { cx: cx + w / 2, cy, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  mitte(s, cx + w / 2 - 26, cy, cx + w / 2 + 26, cy); mitte(s, cx + w / 2, cy - 26, cx + w / 2, cy + 26);
  // Teilungsebene: schmale Volllinie, Sinnbild Raute mit M, kombiniertes Neigungssymbol
  const yo = cy - h - 18 - dz, yu = cy + h + dz;
  line(s, cx, yo - 96, cx, yu + 62);
  s.append(el('polygon', { points: `${cx - 22},${yo} ${cx + 22},${yo} ${cx},${yo - 15}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  const tp = `${fmt(o.al)}°TP`;
  for (const x of [cx - 9, cx + 23]) txt(s, x, yo - 56, tp, { 'font-size': 18, 'text-anchor': 'middle', transform: `rotate(-90 ${x} ${yo - 56})` });
  s.append(el('polygon', { points: `${cx},${yu + 18} ${cx + 14},${yu + 32} ${cx},${yu + 46} ${cx - 14},${yu + 32}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  txt(s, cx - 34, yu + 39, 'M', { 'font-size': 19, 'text-anchor': 'middle' });
  massV(s, cy - h, cy + h, cx - w - 34, o.kante ?? String(o.h), cx - w);
  massH(s, cx - w, cx + w, yu + 86, String(o.B), cy + h);
  if (o.mitteText) {
    const x = cx + w + 50;
    massV(s, cy - h - dz, cy + h + dz, x, o.mitteText, cx);
  }
  return gross(s, 18);
}

// ================================================================= Bügel mit Abwicklung

export interface BuegelP { a: number; b: number; c: number; s: number; R: number; k: number }
/** Gestreckte Länge des U-Bügels mit zwei Bögen 90° (Aussenmasse a, b, c). */
export function buegelLaenge(p: BuegelP) {
  const g = [p.a - p.s - p.R, p.b - 2 * (p.s + p.R), p.c - p.s - p.R];
  const gerade = +(g[0] + g[1] + g[2]).toFixed(3), bogen = (Math.PI / 2) * (p.R + p.k * p.s);
  return { g, gerade, bogen, L: gerade + 2 * bogen };
}
/** Bügel gebogen (oben) und Abwicklung (unten). neutral = neutrale Faser einzeichnen. */
export function buegel(p: BuegelP, o: { L?: string; neutral?: boolean } = {}): S {
  const s = blatt(470, 'Bügel aus Blech: Fertigteil und Abwicklung');
  const k = 2.6, x0 = 110, yu = 190, X = (x: number) => x0 + x * k, Y = (y: number) => yu - y * k;
  const u = (v: number) => {
    // Umriss im Abstand v von der Aussenseite: links hoch, Bogen, unten, Bogen, rechts hoch
    const r = p.s + p.R - v;
    return { r, vor: `M${X(v)},${Y(p.a)} V${Y(p.s + p.R)} A${r * k},${r * k} 0 0 0 ${X(p.s + p.R)},${Y(v)} H${X(p.b - p.s - p.R)} A${r * k},${r * k} 0 0 0 ${X(p.b - v)},${Y(p.s + p.R)} V${Y(p.c)}`,
      zur: `L${X(p.b - v)},${Y(p.c)} V${Y(p.s + p.R)} A${r * k},${r * k} 0 0 1 ${X(p.b - p.s - p.R)},${Y(v)} H${X(p.s + p.R)} A${r * k},${r * k} 0 0 1 ${X(v)},${Y(p.s + p.R)} V${Y(p.a)} Z` };
  };
  s.append(el('path', { d: `${u(0).vor} ${u(p.s).zur}`, fill: '#fff', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  if (o.neutral) s.append(el('path', { d: u(p.s * (1 - p.k)).vor, fill: 'none', stroke: C.V, 'stroke-width': 2.4, 'stroke-dasharray': '9 4' }));
  // Löcher in den Schenkeln: verdeckt, mit Mittellinie
  for (const [x, y] of [[0, p.a * 0.58], [p.b - p.s, p.c * 0.58]]) {
    for (const q of [-11 / k, 11 / k]) verdeckt(s, X(x), Y(y + q), X(x + p.s), Y(y + q));
    line(s, X(x) - 8, Y(y), X(x + p.s) + 8, Y(y));
  }
  massV(s, Y(p.a), Y(0), X(0) - 32, String(p.a), X(0)); massV(s, Y(p.c), Y(0), X(p.b) + 46, String(p.c), X(p.b));
  massH(s, X(0), X(p.b), yu + 38, String(p.b), yu);
  // Radius innen, zweimal gleich
  const q = p.R * (1 - Math.SQRT1_2), rx = X(p.s + q), ry = Y(p.s + q);
  hinweislinie(s, [[rx + 100, ry - 46], [rx + 46, ry - 46], [rx, ry]]);
  txt(s, rx + 48, ry - 52, `2× R${fmt(p.R)}`, { 'font-size': FS, fill: C.L });
  txt(s, X(p.b) - 92, Y(p.s) - 34, `t = ${fmt(p.s)}`, { 'font-size': FS, fill: C.L }); zeig(s, X(p.b) - 98, Y(p.s) - 28, X(p.b) - 120, Y(p.s / 2));
  // Abwicklung
  const l = buegelLaenge(p), xa = 320 - (l.L * k) / 2, ya = 292, bh = 76;
  txt(s, xa, ya - 14, 'Abwicklung', { 'font-size': 18 });
  s.append(el('rect', { x: xa, y: ya, width: l.L * k, height: bh, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  for (const x of [l.g[0] + l.bogen / 2, l.g[0] + l.bogen * 1.5 + l.g[1]]) line(s, xa + x * k, ya, xa + x * k, ya + bh);
  const loch = (x: number) => { s.append(el('circle', { cx: x, cy: ya + bh / 2, r: 11, fill: '#fff', stroke: C.INK, 'stroke-width': K })); mitte(s, x - 19, ya + bh / 2, x + 19, ya + bh / 2); mitte(s, x, ya + bh / 2 - 19, x, ya + bh / 2 + 19); };
  loch(xa + (l.L - p.c * 0.42) * k); loch(xa + p.a * 0.42 * k);
  massH(s, xa, xa + l.L * k, ya + bh + 42, `(${o.L ?? '?'}) *)`, ya + bh);
  txt(s, 330, 448, `*) Abwicklungsfaktor k = ${fmt(p.k)}`, { 'font-size': FS });
  return gross(s, FS);
}

// ================================================================= Stützblech (Laserteil) und Schlitz

export interface ZapfenP { z: number; dz: number; ds: number; tz: number; ts: number }
/** Stützblech in einer Ansicht, darunter der Schlitz im Grundblech in der Draufsicht. */
export function stuetzblech(p: ZapfenP, o: { hervor?: 'dicke' | 'rueck' | 'spiel' } = {}): S {
  const s = blatt(470, 'Stützblech mit Steckzapfen und Schlitz im Grundblech');
  const x0 = 96, yb = 236, k = 3, zx = 150, zw = p.z * k;
  const xr = x0 + 130 * k, X2 = zx + 60 + zw;
  flaeche(s, [[x0, yb - 20 * k], [x0 + 26 * k, yb - 20 * k], [x0 + 104 * k, yb - 52 * k], [xr, yb - 52 * k], [xr, yb], [X2, yb], [X2, yb + 9], [X2 - zw, yb + 9], [X2 - zw, yb], [x0, yb]]);
  // Dicke
  txt(s, xr + 30, 60, 't = 3', { 'font-size': 18, fill: C.L }); line(s, xr + 26, 66, xr + 78, 66); zeig(s, xr + 26, 66, xr - 24, 112);
  // Oberfläche vorn (Punkt) und hinten (Kreis, Strichlinie)
  oSym(s, x0 + 70, 58, { art: 'spanlos', ra: 'Ra 3,2', w: 15, fs: 17, k: 3.6 });
  line(s, x0 + 54, 58, x0 + 170, 58); zeig(s, x0 + 170, 58, x0 + 236, 190);
  verdeckt(s, x0 + 170, 58, x0 + 152, 196); s.append(el('circle', { cx: x0 + 151.5, cy: 200, r: 4.2, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  massH(s, x0, xr, yb + 84, '130', yb); massV(s, yb - 52 * k, yb, xr + 44, '52', xr); massV(s, yb - 20 * k, yb, x0 - 30, '20', x0);
  // Zapfen
  const yz = yb + 44;
  line(s, X2 - zw, yb + 9, X2 - zw, yz + 6); line(s, X2, yb + 9, X2, yz + 6);
  line(s, X2 - zw, yz, X2, yz, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); line(s, X2, yz, X2 + 104, yz);
  tolText(s, X2 + 14, yz - 5, fmt(p.z + p.dz, 1), `+${fmt(p.tz, 1)}`, '0');
  txt(s, 16, 30, 'Stützblech', { 'font-size': 18, 'font-weight': 600 });
  // Grundblech, Draufsicht, Ausschnitt
  const yg = 376, sw = (p.z + p.ds) * k, sx = X2 - zw / 2 - sw / 2;
  txt(s, 16, yg - 14, 'Grundblech (Ausschnitt)', { 'font-size': 18, 'font-weight': 600 });
  s.append(el('path', { d: `M${x0},${yg} H${xr}`, stroke: C.INK, 'stroke-width': K }));
  s.append(el('path', { d: `M${x0},${yg} c5,20 -6,40 0,64 M${xr},${yg} c5,20 -6,40 0,64`, stroke: C.INK, 'stroke-width': 1, fill: 'none' }));
  s.append(el('rect', { x: sx, y: yg + 14, width: sw, height: 10, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  const ys = yg + 58;
  line(s, sx, yg + 24, sx, ys + 6); line(s, sx + sw, yg + 24, sx + sw, ys + 6);
  line(s, sx, ys, sx + sw, ys, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); line(s, sx + sw, ys, sx + sw + 104, ys);
  tolText(s, sx + sw + 14, ys - 5, fmt(p.z + p.ds, 1), `+${fmt(p.ts, 1)}`, '0');
  if (o.hervor === 'dicke') ring(s, xr + 52, 56, 36);
  if (o.hervor === 'rueck') ring(s, x0 + 151.5, 200, 20);
  if (o.hervor === 'spiel') { ring(s, X2 - zw / 2, yb + 6, zw / 2 + 16); ring(s, sx + sw / 2, yg + 21, sw / 2 + 14); }
  return gross(s, FS);
}

// ================================================================= Kegelgriff (Einkaufsteil)

export interface GriffP { r: number; lm: number; lg: number; ls: number }
/** Kegelgriff mit Teilausbruch. r = Kugelradius, lm = Stirnfläche bis Kugelmitte, lg = Gewindeende, ls = Senkungstiefe. */
export function griff(p: GriffP, o: { gesamt?: string; ring?: 'sr' | 'schraffur' | 'gewinde' } = {}): S {
  const s = blatt(420, 'Kegelgriff, Einkaufsteil mit Hilfsmassen');
  const k = 4.6, xs = 510, ya = 205, X = (x: number) => xs - x * k, Y = (r: number) => ya - r * k;
  const re = 8, dx = p.lm, hK = kreuz(s, 'gk', 9);
  // Tangente vom Rand der Stirnfläche an die Kugel
  const dist = Math.hypot(dx, re), phi = Math.atan2(re, dx) + Math.acos(p.r / dist); // Winkel von der Kugelmitte nach rechts oben
  const tx = p.lm - p.r * Math.cos(phi), ty = p.r * Math.sin(phi);
  s.append(el('path', { d: `M${X(0)},${Y(re)} L${X(tx)},${Y(ty)} A${p.r * k},${p.r * k} 0 1 0 ${X(tx)},${Y(-ty)} L${X(0)},${Y(-re)} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  // Teilausbruch: Fläche zwischen Bruchlinie und Bohrung
  const xk = p.lg + 5, xsp = xk + 2.2;
  const bruch = `M${X(0)},${Y(re)} L${X(6)},${Y(re + (6 * (ty - re)) / tx)} C${X(p.lg * 0.5)},${Y(re - 1.6)} ${X(p.lg * 0.7)},${Y(re + 2.4)} ${X(xsp + 0.5)},${Y(6)} C${X(xsp + 5)},${Y(3)} ${X(xsp + 5)},${Y(-3)} ${X(xsp + 0.5)},${Y(-6)} C${X(p.lg * 0.7)},${Y(-re - 2.4)} ${X(p.lg * 0.5)},${Y(-re + 1.6)} ${X(6)},${Y(-re - (6 * (ty - re)) / tx)} L${X(0)},${Y(-re)} Z`;
  s.append(el('path', { d: bruch, fill: hK, stroke: C.INK, 'stroke-width': 1 }));
  breit(s, X(0), Y(re), X(6), Y(re + (6 * (ty - re)) / tx)); breit(s, X(0), Y(-re), X(6), Y(-re - (6 * (ty - re)) / tx)); breit(s, X(0), Y(re), X(0), Y(-re));
  // Bohrung: Senkung ⌀8,4, Gewinde M8, Kernloch mit Spitze
  flaeche(s, [[X(p.ls), Y(3.4)], [X(xk), Y(3.4)], [X(xsp), Y(0)], [X(xk), Y(-3.4)], [X(p.ls), Y(-3.4)]]);
  flaeche(s, [[X(0), Y(4.6)], [X(p.ls), Y(4.6)], [X(p.ls), Y(-4.6)], [X(0), Y(-4.6)]]);
  breit(s, X(xk), Y(3.4), X(xk), Y(-3.4)); breit(s, X(p.lg), Y(4), X(p.lg), Y(-4));
  for (const r of [4, -4]) line(s, X(p.ls), Y(r), X(p.lg), Y(r));
  mitte(s, X(p.lm + p.r) - 14, ya, xs + 14, ya); mitte(s, X(p.lm), Y(p.r) - 12, X(p.lm), Y(-p.r) + 12);
  // Hilfsmasse
  massH(s, X(p.lg), xs, 82, `(${p.lg})`, Y(4), Y(re)); massH(s, X(p.ls), xs, 116, `(${p.ls})`, Y(4.6), Y(re));
  massH(s, X(p.lm), xs, 324, `(${p.lm})`, Y(-p.r), Y(-re)); massH(s, X(p.lm + p.r), xs, 362, `(${o.gesamt ?? '?'})`, ya, Y(-re));
  massV(s, Y(re), Y(-re), xs + 78, '(⌀16)', xs); massV(s, Y(4.6), Y(-4.6), xs + 40, '', xs); s.lastElementChild!.remove();
  txt(s, xs + 34, ya - 72, '(⌀9,2)', { 'font-size': FS, fill: C.L }); line(s, xs + 40, Y(4.6), xs + 40, ya - 66);
  const w = (-140 * Math.PI) / 180, kx = X(p.lm) + p.r * k * Math.cos(w), ky = ya + p.r * k * Math.sin(w);
  hinweislinie(s, [[kx - 72, ky - 44], [kx - 40, ky - 44], [kx, ky]]);
  txt(s, kx - 88, ky - 52, `(SR${fmt(p.r)})`, { 'font-size': FS, fill: C.L });
  const xm = X((p.lg + p.ls) / 2);
  txt(s, xm - 6, 150, '(M8)', { 'font-size': FS, fill: C.L, 'text-anchor': 'end' });
  line(s, xm, 134, xm, Y(-4), { 'marker-end': ref(s, 'D') }); line(s, xm, Y(0), xm, Y(4), { 'marker-end': ref(s, 'D') });
  if (o.ring === 'sr') ring(s, kx - 50, ky - 56, 42);
  if (o.ring === 'schraffur') ring(s, X(p.lg * 0.62), Y(-5.6), 24);
  if (o.ring === 'gewinde') ring(s, xm, ya, 30);
  return gross(s, FS);
}

// ================================================================= Anlaufscheibe mit Schichtangabe

export interface ScheibeP { D: number; d: number; n: number }
/** Scheibe in zwei Ansichten mit Oberflächen- und Schichtangabe. */
export function scheibe(p: ScheibeP, o: { ring?: 'plan' | 'schicht' | 'bohrung' } = {}): S {
  const s = blatt(460, 'Anlaufscheibe mit Schichtangabe');
  const k = 2.7, cx = 160, cy = 176, r = (p.D / 2) * k, ri = (p.d / 2) * k, sx = 380, sb = 9;
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': K }), el('circle', { cx, cy, r: ri, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  mitte(s, cx - r - 12, cy, cx + r + 12, cy); mitte(s, cx, cy - r - 12, cx, cy + r + 12);
  flaeche(s, [[sx, cy - r], [sx + sb, cy - r], [sx + sb, cy + r], [sx, cy + r]]);
  for (const y of [cy - ri, cy + ri]) verdeckt(s, sx, y, sx + sb, y);
  mitte(s, sx - 14, cy, sx + sb + 14, cy);
  massH(s, cx - r, cx + r, cy + r + 40, `⌀${p.D} ±1`, cy);
  const yb = cy + r * 0.55;
  line(s, cx - ri, cy, cx - ri, yb + 6); line(s, cx + ri, cy, cx + ri, yb + 6);
  line(s, cx - ri, yb, cx + ri, yb, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  // Masszahl ausserhalb der Scheibe, damit sie am Handy lesbar bleibt
  line(s, cx + ri, yb, cx + r + 84, yb); txt(s, cx + r + 4, yb - 7, `⌀${fmt(p.d)} H13`, { 'font-size': FS, fill: C.L });
  const ym = cy - r - 30;
  line(s, sx, cy - r, sx, ym - 6); line(s, sx + sb, cy - r, sx + sb, ym - 6);
  line(s, sx - 30, ym, sx, ym, { 'marker-end': ref(s, 'D') }); line(s, sx + sb + 60, ym, sx + sb, ym, { 'marker-end': ref(s, 'D') });
  txt(s, sx + sb + 24, ym - 6, '(2)', { 'font-size': FS, fill: C.L });
  // beide Planflächen: ohne Materialabtrag
  oSym(s, sx, cy - 56, { art: 'spanlos', dreh: -90, k: 3.6 });
  hinweislinie(s, [[sx + 78, cy - 34], [sx + 44, cy - 34], [sx + sb, cy - 8]]);
  oSym(s, sx + 60, cy - 34, { art: 'spanlos', k: 3.6 });
  // Kanten und allgemeine Angabe
  txt(s, 470, 236, 'ISO 13715', { 'font-size': FS }); kantenEcke(s, 520, 292, 'aussen', 15); kantenSymbol(s, 520, 292, { a1: '−0,2', lang: 34 });
  const xo = 90, yo = 436;
  oSym(s, xo, yo, { ra: 'Ra 6,3', verf: `ISO 4526-Cu//Ni${p.n}sf`, k: 5, fs: 20, w: 44 });
  txt(s, xo + 270, yo - 16, '(', { 'font-size': 46, 'font-weight': 300 }); oSym(s, xo + 304, yo - 12, { k: 3.6 }); txt(s, xo + 334, yo - 16, ')', { 'font-size': 46, 'font-weight': 300 });
  if (o.ring === 'plan') { ring(s, sx - 14, cy - 56, 26); ring(s, sx + 60, cy - 48, 28); }
  if (o.ring === 'schicht') s.append(el('rect', { x: xo + 28, y: yo - 84, width: 216, height: 28, rx: 6, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 }));
  if (o.ring === 'bohrung') ring(s, cx, cy, ri + 12);
  return gross(s, FS);
}
