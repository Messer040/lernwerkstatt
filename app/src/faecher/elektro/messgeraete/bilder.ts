// Bilder zum Kapitel «Messgeräte und Genauigkeit». Eigene Zeichnungen und eigene Motive.
// Referenz im privaten Bildkatalog: Automatiker-Lehrgang s009-1, s009-2, s010-1, s012-2, s013-1, s014-1, s016-1, s017-1, s018-1, s019-1, s022-2, s024-1 bis s024-3, s025-1.
// Farben: Prüfstrom und 24 V orange, Strom grün, Spannung blau, Fehler magenta.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { zeichneTeil, type Teil } from '../../steuerung/schaltung/teile';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const F = 20;
const D: A = { stroke: C.INK, 'stroke-width': 2 };
const T = (s: S, x: number, y: number, t: string, a: A = {}) => txt(s, x, y, t, { 'font-size': F, ...a });
const M: A = { 'text-anchor': 'middle' }, E: A = { 'text-anchor': 'end' }, B: A = { 'font-weight': 600 };
const LI = (s: S, x1: number, y1: number, x2: number, y2: number, a: A = {}) => line(s, x1, y1, x2, y2, { ...D, ...a });
const PF = (s: S, d: string, a: A = {}) => s.append(el('path', { d, fill: 'none', ...D, ...a }));
const kreis = (s: S, x: number, y: number, r: number, a: A = {}) => s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', ...D, ...a }));
const kasten = (s: S, x: number, y: number, w: number, h: number, a: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', ...D, ...a }));
const punkt = (s: S, x: number, y: number, f: string = C.INK) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: f }));
const klemme = (s: S, x: number, y: number) => kreis(s, x, y, 5.5);
const mess = (s: S, x: number, y: number, t: string, a: A = {}) => { kreis(s, x, y, 24, a); T(s, x, y + 7, t, { ...M, ...B }); };
const pfeil = (s: S, f: 'F' | 'M' | 'L' | 'V', x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C[f], 'stroke-width': 3, 'marker-end': ref(s, f) });
const orange: A = { stroke: C.V, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const bauteil = (s: S, ...t: Teil[]) => t.forEach((x) => zeichneTeil(s, x));

// ---------- Durchgangsprüfer ----------

/** Prüfspitze: Spitze bei (x, y), Griff in Richtung w (Grad, 0 = nach rechts). rot = Plus. Gibt das Kabelende zurück. */
function spitze(s: S, x: number, y: number, w: number, rot: boolean): [number, number] {
  const r = (w * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r), p = (a: number, b: number): [number, number] => [x + a * c - b * n, y + a * n + b * c];
  const [a, b] = [p(0, 0), p(22, 0)];
  LI(s, a[0], a[1], b[0], b[1], { 'stroke-width': 3 });
  s.append(el('polygon', { points: [p(22, -4), p(30, -8), p(78, -8), p(78, 8), p(30, 8), p(22, 4)].map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: rot ? '#d9483b' : '#3b434c', ...D, 'stroke-width': 1.5 }));
  return p(78, 0);
}

/** Durchgangsprüfer (Batterie und Summer im Gehäuse) an einem Prüfobjekt. zu: Prüfobjekt leitet. weg: Prüfstrom orange. nummern: 1–3 statt Namen. fremd: Prüfobjekt hängt an einer Spannung. */
export function pruefer(o: { zu?: boolean; weg?: boolean; nummern?: boolean; objekt?: 'taster' | 'draht' } = {}) {
  const s = blatt(330, 'Durchgangsprüfer mit Batterie und Summer an einem Prüfobjekt');
  const YO = 80, YU = 260, XB = 90, XK = 260, XO = 500;
  kasten(s, 30, 36, 230, 268, { fill: '#f6f7f9', 'stroke-dasharray': '14 5 3 5', 'stroke-width': 1.5 });
  LI(s, XB, YO, XK, YO); LI(s, XB, YU, XK, YU); LI(s, XB, YO, XB, 158); LI(s, XB, 176, XB, YU);
  LI(s, XB - 24, 158, XB + 24, 158, { 'stroke-width': 2.5 }); LI(s, XB - 12, 176, XB + 12, 176, { 'stroke-width': 6 });
  T(s, XB - 30, 152, '+', { ...B, ...E });
  // Summer: Halbkreis mit zwei Anschlüssen
  kasten(s, 160, YO - 2, 32, 4, { fill: '#f6f7f9', stroke: 'none' });
  PF(s, `M150,${YO - 22} A26,26 0 0 0 202,${YO - 22} Z`, { fill: o.weg && o.zu ? '#ffd9b8' : '#fff' });
  LI(s, 164, YO, 164, YO - 1); LI(s, 188, YO, 188, YO - 1);
  LI(s, 164, YO, 164, YO - 0.5);
  if (o.nummern) { T(s, 176, YO + 28, '1', { ...M, ...B, fill: C.L }); T(s, XB + 34, 174, '2', { ...B, fill: C.L }); }
  else { T(s, 176, YO + 28, 'Summer', M); T(s, XB + 32, 174, 'Batterie'); }
  klemme(s, XK, YO); klemme(s, XK, YU);
  // Prüfobjekt
  if (o.objekt === 'draht') { LI(s, XO, YO + 30, XO, YU - 30, { 'stroke-width': 5, stroke: '#b06a2c' }); if (!o.zu) kasten(s, XO - 10, 162, 20, 16, { stroke: 'none' }); T(s, XO + 18, 176, 'Draht', B); }
  else { LI(s, XO, YO + 30, XO, 140); LI(s, XO, 200, XO, YU - 30); zeichneTeil(s, { t: 'kontakt', n: '–SF1', x: XO, y: 140, art: 's' }, { betaetigt: new Set(o.zu ? ['–SF1'] : []) }); }
  punkt(s, XO, YO + 30); punkt(s, XO, YU - 30);
  const a = spitze(s, XO, YO + 30, 200, true), b = spitze(s, XO, YU - 30, 160, false);
  PF(s, `M${XK + 6},${YO} C320,${YO - 30} 360,${a[1]} ${a[0]},${a[1]}`, { stroke: '#d9483b', 'stroke-width': 3 });
  PF(s, `M${XK + 6},${YU} C320,${YU + 30} 360,${b[1]} ${b[0]},${b[1]}`, { 'stroke-width': 3 });
  if (o.nummern) T(s, 400, 60, '3', { ...B, fill: C.L });
  if (o.weg && o.zu) { pfeil(s, 'V', 300, 48, 370, 52); T(s, 335, 34, 'I', { ...M, ...B, fill: C.V }); pfeil(s, 'V', 370, 288, 300, 294); }
  return s;
}

/**
 * Öffner –SF1 in der verdrahteten Schaltung prüfen. Eigenes Motiv: Spannvorrichtung mit Sensor –BG1, Magnet –MB1 und Leuchte –PF1.
 * gedrueckt: –SF1 betätigt. weg: direkter Weg oder Umweg des Prüfstroms. ohneLampe: Leuchte herausgenommen.
 */
export function umweg(o: { gedrueckt?: boolean; weg?: 'direkt' | 'umweg'; ohneLampe?: boolean; R?: [string, string] } = {}) {
  const s = blatt(440, 'Durchgangsprüfer am Öffner –SF1 in einer Steuerung');
  const X1 = 310, X2 = 480, YO = 40, YU = 410, YA = 145, YB = 255;
  bauteil(s, { t: 'netz', x: 200, x2: 550, yo: YO, yu: YU });
  LI(s, X1, YO, X1, 65); LI(s, X1, 125, X1, 165); LI(s, X1, 225, X1, 300); LI(s, X1, 360, X1, YU);
  LI(s, X1, YA, X2, YA); LI(s, X2, YA, X2, 300); LI(s, X2, 360, X2, YU);
  if (o.weg === 'direkt') PF(s, `M${X1},${YA} L${X1},${YB}`, orange);
  if (o.weg === 'umweg') PF(s, `M${X1},${YA} L${X2},${YA} L${X2},${YU} L${X1},${YU} L${X1},${YB}`, orange);
  bauteil(s, { t: 'kontakt', n: '–BG1', x: X1, y: 65, art: 's', bet: 'sensor' });
  zeichneTeil(s, { t: 'kontakt', n: '–SF1', x: X1, y: 165, art: 'o' }, { betaetigt: new Set(o.gedrueckt ? ['–SF1'] : []) });
  bauteil(s, { t: 'last', n: '–MB1', x: X1, y: 300, art: 'magnet' });
  if (o.ohneLampe) { kasten(s, X2 - 18, 296, 36, 68, { stroke: 'none' }); klemme(s, X2, 300); klemme(s, X2, 360); T(s, X2 - 16, 336, '–PF1 weg', { ...E, 'font-size': 18, fill: C.F, ...B }); }
  else bauteil(s, { t: 'last', n: '–PF1', x: X2, y: 300, art: 'leuchte' });
  for (const [x, y] of [[X1, YO], [X1, YA], [X1, YU], [X2, YU]]) punkt(s, x, y);
  if (o.R) { T(s, X1 - 26, 362, o.R[0], { ...E, 'font-size': 18, fill: C.L, ...B }); T(s, X2 + 20, 336, o.R[1], { 'font-size': 18, fill: C.L, ...B }); }
  // Prüfer links
  const a = spitze(s, X1, YA, 187, true), b = spitze(s, X1, YB, 170, false);
  kasten(s, 20, 170, 104, 62, { rx: 6, fill: '#f6f7f9' }); T(s, 72, 208, 'Summer', M);
  PF(s, `M124,186 C170,186 180,${a[1]} ${a[0]},${a[1]}`, { stroke: '#d9483b', 'stroke-width': 3 });
  PF(s, `M124,216 C170,216 180,${b[1]} ${b[0]},${b[1]}`, { 'stroke-width': 3 });
  return s;
}

/** Diode senkrecht zur Zeile, waagrecht von x1 nach x2 (Durchlassrichtung nach rechts). */
function diode(s: S, x: number, y: number, n: string) {
  s.append(el('polygon', { points: `${x - 12},${y - 12} ${x - 12},${y + 12} ${x + 12},${y}`, fill: '#fff', ...D }));
  LI(s, x + 12, y - 12, x + 12, y + 12); T(s, x, y + 34, n, { ...M, 'font-size': 18, ...B });
}

/** Kontakte, die einen Umweg bilden: Schliesser –SF1 prüfen (A–C). Diode von C nach D. zu = betätigte Kontakte, weg: Umweg 'lampe' oder 'diode'. ohneLampe wie oben. */
export function diodenplan(o: { zu?: string[]; weg?: 'lampe' | 'magnet' | 'diode'; plus?: 'A' | 'C'; ohneLampe?: boolean } = {}) {
  const s = blatt(430, 'Steuerung mit Diode, Prüfpunkte A, C und D');
  const X = [180, 350, 520], YO = 40, YA = 145, YC = 240, YU = 400;
  bauteil(s, { t: 'netz', x: 100, x2: 580, yo: YO, yu: YU });
  LI(s, X[0], YO, X[0], 65); LI(s, X[0], 125, X[0], 165); LI(s, X[0], YA, X[2], YA);
  LI(s, X[1], YA, X[1], 165);
  for (const x of [X[0], X[1]]) { LI(s, x, 225, x, 300); LI(s, x, 360, x, YU); }
  LI(s, X[2], YA, X[2], 165); LI(s, X[2], 225, X[2], 300); LI(s, X[2], 360, X[2], YU);
  LI(s, X[0], YC, X[1], YC);
  if (o.weg === 'lampe') PF(s, `M${X[0]},${YA} L${X[2]},${YA} L${X[2]},${YU} L${X[0]},${YU} L${X[0]},${YC}`, orange);
  if (o.weg === 'magnet') PF(s, `M${X[0]},${YA} L${X[1]},${YA} L${X[1]},${YU} L${X[0]},${YU} L${X[0]},${YC}`, orange);
  if (o.weg === 'diode') PF(s, `M${X[0]},${YC} L${X[1]},${YC} L${X[1]},${YA} L${X[0]},${YA}`, orange);
  const zu = new Set(o.zu ?? []), k = (t: Teil) => zeichneTeil(s, t, { betaetigt: zu });
  k({ t: 'kontakt', n: '–SF0', x: X[0], y: 65, art: 's', bet: 'schalter' });
  k({ t: 'kontakt', n: '–SF1', x: X[0], y: 165, art: 's' });
  k({ t: 'kontakt', n: '–BG1', x: X[1], y: 165, art: 's', bet: 'rolle' });
  k({ t: 'kontakt', n: '–KF1', x: X[2], y: 165, art: 'o', bet: 'relais' });
  bauteil(s, { t: 'last', n: '–KF1', x: X[0], y: 300, art: 'relais' });
  const weg = (x: number, n: string) => { kasten(s, x - 18, 296, 36, 68, { stroke: 'none' }); klemme(s, x, 300); klemme(s, x, 360); T(s, x - 14, 326, n, { ...E, 'font-size': 18, fill: C.F, ...B }); T(s, x - 14, 348, 'weg', { ...E, 'font-size': 18, fill: C.F }); };
  if (o.ohneLampe) weg(X[1], '–MB1'); else bauteil(s, { t: 'last', n: '–MB1', x: X[1], y: 300, art: 'magnet' });
  if (o.ohneLampe) weg(X[2], '–PF1');
  else bauteil(s, { t: 'last', n: '–PF1', x: X[2], y: 300, art: 'leuchte' });
  diode(s, 262, YC, '–RA1');
  for (const [x, y] of [[X[0], YO], [X[0], YA], [X[1], YA], [X[0], YC], [X[1], YC], [X[0], YU], [X[1], YU], [X[2], YU]]) punkt(s, x, y);
  T(s, X[0] - 14, YA + 6, 'A', { ...E, ...B, fill: C.L }); T(s, X[0] - 14, YC + 12, 'C', { ...E, ...B, fill: C.L }); T(s, X[1] + 12, YC + 8, 'D', { ...B, fill: C.L });
  if (o.plus) { const [p, n] = o.plus === 'A' ? [YA, YC + 6] : [YC + 6, YA]; T(s, X[0] - 40, p + 6, '+ rot', { ...E, fill: '#b8332a', ...B }); T(s, X[0] - 40, n + 6, '− schwarz', { ...E, ...B }); }
  return s;
}

/** Kabel mit vier Adern und Prüftabelle: links nach rechts, ● = Summer piept. verb[i] = Liste der rechten Klemmen, die mit links i verbunden sind. offen: Adern zeigen. */
export function kabel(verb: number[][], o: { offen?: boolean } = {}) {
  const s = blatt(430, 'Vieradriges Kabel mit Prüftabelle');
  const y = (i: number) => 40 + i * 32;
  for (let i = 0; i < 4; i++) {
    LI(s, 130, y(i), 190, y(i)); LI(s, 450, y(i), 510, y(i)); klemme(s, 130, y(i)); klemme(s, 510, y(i));
    T(s, 114, y(i) + 7, String(i + 1), { ...E, ...B }); T(s, 526, y(i) + 7, String(i + 1), B);
  }
  kasten(s, 190, 20, 260, 136, { rx: 10, fill: o.offen ? '#eef1f4' : '#c9d0d8' });
  if (!o.offen) T(s, 320, 95, 'Kabelmantel', M);
  else verb.forEach((v, i) => {
    if (!v.length) { LI(s, 190, y(i), 290, y(i), { stroke: C.F, 'stroke-width': 3 }); LI(s, 350, y(i), 450, y(i), { stroke: C.F, 'stroke-width': 3 }); return; }
    const kurz = v.length > 1, z = kurz ? i : v[0];
    LI(s, 190, y(i), 450, y(z), { 'stroke-width': 3, stroke: z !== i || kurz ? C.F : C.INK });
    if (kurz && i === Math.min(...v)) { const j = Math.max(...v); LI(s, 320, y(i), 320, y(j), { stroke: C.F, 'stroke-width': 3 }); punkt(s, 320, y(i), C.F); punkt(s, 320, y(j), C.F); }
  });
  const X0 = 190, Y0 = 226, w = 65, h = 38;
  T(s, X0 + 2 * w, Y0 - 32, 'rechte Seite', M); T(s, X0 - 24, Y0 + 2 * h + 6, 'linke Seite', E);
  for (let i = 0; i < 4; i++) { T(s, X0 + (i + 0.5) * w, Y0 - 8, String(i + 1), { ...M, ...B }); T(s, X0 - 8, Y0 + (i + 0.5) * h + 7, String(i + 1), { ...E, ...B }); }
  for (let i = 0; i <= 4; i++) { LI(s, X0, Y0 + i * h, X0 + 4 * w, Y0 + i * h, { 'stroke-width': 1 }); LI(s, X0 + i * w, Y0, X0 + i * w, Y0 + 4 * h, { 'stroke-width': 1 }); }
  verb.forEach((v, i) => v.forEach((j) => s.append(el('circle', { cx: X0 + (j + 0.5) * w, cy: Y0 + (i + 0.5) * h, r: 9, fill: C.V }))));
  s.append(el('circle', { cx: 480, cy: Y0 + 2 * h, r: 9, fill: C.V })); T(s, 496, Y0 + 2 * h + 7, 'piept');
  return s;
}

/** Zweipoliger Spannungsprüfer mit LED-Stufen. u = angelegte Spannung. */
export const STUFEN_U = [12, 24, 50, 120, 230, 400];
export function spannungspruefer(u: number, o: { hervor?: boolean } = {}) {
  const s = blatt(320, 'Zweipoliger Spannungsprüfer mit LED-Stufen');
  // Hauptgriff waagrecht mit Anzeige, zweiter Griff darunter
  LI(s, 40, 95, 90, 95, { 'stroke-width': 5, stroke: '#707a85' });
  PF(s, 'M90,83 L120,60 L540,60 Q556,60 556,76 L556,114 Q556,130 540,130 L120,130 L90,107 Z', { fill: '#d9483b' });
  kasten(s, 140, 70, 350, 50, { rx: 6, fill: '#232a31' });
  STUFEN_U.forEach((v, i) => {
    const x = 170 + i * 58, an = v <= u;
    s.append(el('circle', { cx: x, cy: 84, r: 8, fill: an ? '#ff9a3c' : '#4c5661', stroke: o.hervor && an && !(STUFEN_U[i + 1] <= u) ? '#fff' : 'none', 'stroke-width': 3 }));
    T(s, x, 113, String(v), { ...M, 'font-size': 18, fill: '#fff', ...B });
  });
  T(s, 512, 103, 'V', { fill: '#fff', ...B });
  LI(s, 40, 215, 90, 215, { 'stroke-width': 5, stroke: '#707a85' });
  PF(s, 'M90,203 L120,190 L400,190 Q416,190 416,200 L416,230 Q416,240 400,240 L120,240 L90,227 Z', { fill: '#d9483b' });
  PF(s, 'M556,95 C625,95 625,285 520,285 C450,285 480,215 416,215', { 'stroke-width': 5, stroke: '#3b434c' });
  T(s, 40, 78, '1', { ...M, ...B, fill: C.L }); T(s, 40, 198, '2', { ...M, ...B, fill: C.L });
  T(s, 250, 280, 'zwei Prüfspitzen 1 und 2', M);
  return s;
}

// ---------- Messgeräte kennen ----------

/** Anzeige über Messgrösse: Gerade (analog) und Treppe (digital, 1 V Stufen). reihe: welche links steht. x: Messwert eintragen. */
export function kennlinien(reihe: ('analog' | 'digital')[], o: { x?: number; namen?: boolean } = {}) {
  const s = blatt(340, 'Zwei Kennlinien: Anzeige über Messgrösse');
  reihe.forEach((art, k) => {
    const X0 = 60 + k * 305, Y0 = 250, W = 220, H = 180, X = (v: number) => X0 + (v / 8) * W, Y = (v: number) => Y0 - (v / 8) * H;
    LI(s, X0, Y0, X0 + W + 26, Y0, { 'marker-end': ref(s, 'D') }); LI(s, X0, Y0, X0, Y0 - H - 26, { 'marker-end': ref(s, 'D') });
    for (let i = 1; i <= 8; i++) { LI(s, X(i), Y0, X(i), Y0 + 6, { 'stroke-width': 1 }); LI(s, X0 - 6, Y(i), X0, Y(i), { 'stroke-width': 1 }); if (i % 2 === 0) { T(s, X(i), Y0 + 26, String(i), M); T(s, X0 - 11, Y(i) + 7, String(i), E); } }
    if (art === 'analog') LI(s, X0, Y0, X(8), Y(8), { stroke: C.L, 'stroke-width': 3.5 });
    else PF(s, `M${X0},${Y0}` + Array.from({ length: 7 }, (_, i) => `H${X(i + 1)}V${Y(i + 1)}`).join('') + `H${X(8)}`, { stroke: C.L, 'stroke-width': 3.5 });
    T(s, X0 + 16, 44, 'Anzeige in V', { 'font-size': 18 }); T(s, X0 + W + 26, Y0 + 52, 'Messgrösse in V', { ...E, 'font-size': 18 });
    T(s, X0 + W / 2, 330, o.namen ? art : k ? 'B' : 'A', { ...M, ...B });
    if (o.x !== undefined) { const y = art === 'analog' ? o.x : Math.floor(o.x), f = { stroke: C.F, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }; LI(s, X(o.x), Y0, X(o.x), Y(y), f); LI(s, X(o.x), Y(y), X0, Y(y), f); }
  });
  return s;
}

export type Messwerk = 'drehspul' | 'gleichrichter' | 'dreheisen';
/** Schaltzeichen auf Zeigergeräten, Mitte (x, y), etwa 60 hoch. */
export function symbol(s: S, art: Messwerk | 'dc' | 'ac' | 'acdc' | 'waagrecht' | 'stern' | 'stern2' | 'achtung', x: number, y: number) {
  switch (art) {
    case 'drehspul': case 'gleichrichter': {
      const o = art === 'gleichrichter' ? -10 : 0;
      PF(s, `M${x - 18},${y + 22 + o} V${y - 8 + o} A18,18 0 0 1 ${x + 18},${y - 8 + o} V${y + 22 + o} H${x + 8} V${y - 6 + o} A8,8 0 0 0 ${x - 8},${y - 6 + o} V${y + 22 + o} Z`);
      kasten(s, x - 4, y + o, 8, 16);
      if (art === 'gleichrichter') { LI(s, x - 24, y + 26, x + 24, y + 26); s.append(el('polygon', { points: `${x - 8},${y + 17} ${x - 8},${y + 35} ${x + 8},${y + 26}`, fill: '#fff', ...D })); LI(s, x + 8, y + 17, x + 8, y + 35); }
      break;
    }
    case 'dreheisen': LI(s, x, y - 30, x, y + 30); PF(s, `M${x},${y - 22} L${x + 13},${y - 15} L${x - 13},${y - 6} L${x + 13},${y + 3} L${x - 13},${y + 12} L${x},${y + 20}`); break;
    case 'dc': LI(s, x - 20, y, x + 20, y, { 'stroke-width': 3 }); break;
    case 'ac': PF(s, `M${x - 20},${y} q10,-20 20,0 t20,0`, { 'stroke-width': 3 }); break;
    case 'acdc': LI(s, x - 20, y - 10, x + 20, y - 10, { 'stroke-width': 3 }); PF(s, `M${x - 20},${y + 8} q10,-18 20,0 t20,0`, { 'stroke-width': 3 }); break;
    case 'waagrecht': PF(s, `M${x - 18},${y + 14} V${y - 12} H${x + 18} V${y + 14}`, { 'stroke-width': 2.5 }); break;
    case 'achtung': s.append(el('polygon', { points: `${x},${y - 22} ${x + 25},${y + 20} ${x - 25},${y + 20}`, fill: '#fff', ...D })); T(s, x, y + 14, '!', { ...M, ...B, 'font-size': 26 }); break;
    default: {
      const p = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 11.5 : 28, w = ((-90 + i * 36) * Math.PI) / 180; return `${(x + r * Math.cos(w)).toFixed(1)},${(y + r * Math.sin(w)).toFixed(1)}`; }).join(' ');
      s.append(el('polygon', { points: p, fill: '#fff', ...D })); if (art === 'stern2') T(s, x, y + 7, '2', { ...M, ...B, 'font-size': 18 });
    }
  }
}
export interface Geraet { werk: Messwerk; stern: 'stern' | 'stern2' }
export const stromart = (w: Messwerk) => (w === 'drehspul' ? 'dc' : 'acdc') as 'dc' | 'acdc';
/** Zeigergerät mit Skala und vier Symbolen 1–4. hervor: Nummern (1–4), die gelb hinterlegt sind. namen: Text statt Nummer. */
export function symbolgeraet(g: Geraet, o: { hervor?: number[]; namen?: string[] } = {}) {
  const s = blatt(370, 'Zeigermessgerät mit Symbolen auf der Skala');
  kasten(s, 40, 12, 560, 346, { rx: 14, fill: '#39424d' }); kasten(s, 56, 28, 528, 314, { rx: 6 });
  const cx = 320, cy = 330, w = (t: number) => ((-145 + 110 * t) * Math.PI) / 180, P = (r: number, t: number): [number, number] => [cx + r * Math.cos(w(t)), cy + r * Math.sin(w(t))];
  const a = P(230, 0), b = P(230, 1); PF(s, `M${a[0]},${a[1]} A230,230 0 0 1 ${b[0]},${b[1]}`);
  for (let i = 0; i <= 10; i++) { const p = P(230, i / 10), q = P(i % 2 ? 240 : 246, i / 10); LI(s, p[0], p[1], q[0], q[1]); if (i % 2 === 0) { const t = P(264, i / 10); T(s, t[0], t[1] + 7, String(i * 3), M); } }
  const z = P(110, 0.62), y = P(236, 0.62); LI(s, z[0], z[1], y[0], y[1], { stroke: C.F, 'stroke-width': 3 });
  T(s, 320, 165, 'V', { ...M, ...B, 'font-size': 26 });
  ([g.werk, stromart(g.werk), 'waagrecht', g.stern] as const).forEach((k, i) => {
    const x = 122 + i * 132;
    if (o.hervor?.includes(i + 1)) kasten(s, x - 44, 228, 88, 80, { fill: '#fff3bf', stroke: '#e0b400', rx: 6 });
    symbol(s, k, x, 268); T(s, x, 332, o.namen?.[i] ?? String(i + 1), { ...M, ...B, 'font-size': o.namen ? 18 : F, fill: C.L });
  });
  return s;
}

export type Stellung = 'V⎓' | 'V~' | 'Ω' | 'A⎓' | 'A~';
const WAHL: [Stellung, number][] = [['V~', -150], ['V⎓', -112], ['Ω', -68], ['A⎓', -30], ['A~', 8]];
const GL = (t: string) => t.replace('⎓', '=');
/** Digitales Multimeter von vorne: Anzeige, Drehschalter, Buchsen. rot = Buchse der roten Leitung. */
export function multimeter(o: { stellung?: Stellung; rot?: 'V' | 'A'; anzeige?: string; einheit?: string; zeige?: ('schalter' | 'buchse')[] } = {}) {
  const s = blatt(440, 'Digitales Multimeter mit Drehschalter und Buchsen');
  kasten(s, 170, 10, 300, 420, { rx: 22, fill: '#39424d' });
  kasten(s, 195, 32, 250, 74, { rx: 6, fill: '#dfe8d8' });
  T(s, 380, 84, o.anzeige ?? '– – –', { ...E, 'font-size': 40, ...B }); T(s, 392, 84, o.einheit ?? '', { 'font-size': 24, ...B });
  const cx = 320, cy = 245;
  if (o.zeige?.includes('schalter')) kreis(s, cx, cy, 64, { fill: 'none', stroke: '#ffd84d', 'stroke-width': 6 });
  kreis(s, cx, cy, 54, { fill: '#dfe3e8' });
  for (const [n, g] of WAHL) {
    const r = (g * Math.PI) / 180, an = n === o.stellung;
    T(s, cx + 94 * Math.cos(r), cy + 88 * Math.sin(r) + 8, GL(n), { ...M, ...B, 'font-size': 22, fill: an ? '#ffd84d' : '#fff' });
    if (an) { LI(s, cx - 34 * Math.cos(r), cy - 34 * Math.sin(r), cx + 50 * Math.cos(r), cy + 50 * Math.sin(r), { 'stroke-width': 9, stroke: '#39424d', 'stroke-linecap': 'round' }); LI(s, cx + 38 * Math.cos(r), cy + 38 * Math.sin(r), cx + 50 * Math.cos(r), cy + 50 * Math.sin(r), { 'stroke-width': 5, stroke: '#fff', 'stroke-linecap': 'round' }); }
  }
  ([['10 A', 225], ['COM', 320], ['V Ω', 415]] as const).forEach(([n, x]) => {
    if (o.zeige?.includes('buchse') && (n === 'COM' || (n === '10 A') === (o.rot === 'A'))) kreis(s, x, 380, 25, { fill: 'none', stroke: '#ffd84d', 'stroke-width': 6 });
    kreis(s, x, 380, 17, { fill: n === 'COM' ? '#1c2228' : '#d9483b' }); kreis(s, x, 380, 7, { fill: '#c9d0d8' }); T(s, x, 348, n, { ...M, ...B, fill: '#fff' });
  });
  if (o.rot) {
    const x = o.rot === 'A' ? 225 : 415;
    PF(s, `M320,380 C320,470 120,430 60,400`, { 'stroke-width': 6, stroke: '#1c2228' });
    PF(s, o.rot === 'A' ? `M${x},380 C200,430 120,360 60,330` : `M${x},380 C440,450 540,420 590,350`, { 'stroke-width': 6, stroke: '#d9483b' });
  }
  return s;
}

/** Drei leere Plätze für Messgeräte in einer Gleichstromschaltung. teil: Platz 2 liegt an R_1 oder R_2. unten: Platz 1 in der Rückleitung. antwort: Geräte eintragen. */
export function plaetze(o: { teil: 1 | 2; unten: boolean; antwort?: boolean; hervor?: number }) {
  const s = blatt(380, 'Schaltung mit drei leeren Plätzen für Messgeräte');
  const XQ = 70, XR = 330, X3 = 520, YO = 60, YU = 330, y2 = o.teil === 1 ? 125 : 255;
  LI(s, XQ, YO, X3, YO); LI(s, XQ, YU, X3, YU); LI(s, XQ, YO, XQ, YU); LI(s, XR, YO, XR, YU); LI(s, X3, YO, X3, YU);
  kasten(s, XQ - 14, 180, 28, 30, { stroke: 'none' }); LI(s, XQ - 24, 186, XQ + 24, 186, { 'stroke-width': 2.5 }); LI(s, XQ - 12, 204, XQ + 12, 204, { 'stroke-width': 6 });
  T(s, XQ + 30, 192, '+', B); T(s, XQ + 30, 218, '24 V', { ...B, fill: C.L });
  for (const [i, y] of [[1, 90], [2, 220]] as const) { kasten(s, XR - 14, y, 28, 70); T(s, XR + 22, y + 42, `R_${i}`, B); }
  kasten(s, X3 - 14, 220, 28, 70); T(s, X3 + 22, 262, 'R_3', B);
  punkt(s, XR, YO); punkt(s, XR, YU); punkt(s, XR, 190);
  // Platz 2 parallel, links neben dem Widerstand
  const xv = 225, [a, b] = o.teil === 1 ? [YO, 190] : [190, YU];
  LI(s, xv, a, xv, b); if (o.teil === 1) { LI(s, xv, 190, XR, 190); punkt(s, xv, YO); } else { LI(s, xv, 190, XR, 190); punkt(s, xv, YU); }
  const g = (i: number, x: number, y: number, t: string) => mess(s, x, y, o.antwort ? t : String(i), { stroke: C.V, 'stroke-width': 2.5, fill: o.hervor === i ? '#fff3bf' : '#fff' });
  g(1, 145, o.unten ? YU : YO, 'A'); g(2, xv, y2, 'V'); g(3, X3, 130, 'A');
  return s;
}

/** Falsch angeschlossen. 'vReihe': Spannungsmesser in Reihe zur Leuchte. 'aParallel': Strommesser parallel zur Leuchte. richtig: verbesserte Schaltung. */
export function fehlschaltung(art: 'vReihe' | 'aParallel', o: { U: string; R?: string; Ri?: string; I?: string; richtig?: boolean; weg?: boolean }) {
  const s = blatt(330, o.richtig ? 'Messgerät richtig angeschlossen' : 'Messgerät falsch angeschlossen');
  const XQ = 90, XL = 470, XM = 320, YO = 70, YU = 280;
  const reihe = (art === 'vReihe') !== !!o.richtig, t = art === 'vReihe' ? 'V' : 'A';
  LI(s, XQ, YO, XL, YO); LI(s, XQ, YU, XL, YU); LI(s, XQ, YO, XQ, YU); LI(s, XL, YO, XL, YU);
  if (!reihe) { LI(s, XM, YO, XM, YU); punkt(s, XM, YO); punkt(s, XM, YU); }
  if (o.weg) PF(s, reihe ? `M${XQ},160 V${YO} H${XL} V${YU} H${XQ} V190` : `M${XQ},160 V${YO} H${XM} V${YU} H${XQ} V190`, orange);
  kasten(s, XQ - 14, 160, 28, 30, { stroke: 'none' }); LI(s, XQ - 24, 166, XQ + 24, 166, { 'stroke-width': 2.5 }); LI(s, XQ - 12, 184, XQ + 12, 184, { 'stroke-width': 6 });
  T(s, XQ + 30, 170, '+', B); T(s, XQ + 30, 200, o.U, { ...B, fill: C.L });
  kreis(s, XL, 175, 20); LI(s, XL - 14, 161, XL + 14, 189); LI(s, XL + 14, 161, XL - 14, 189);
  T(s, XL + 30, 170, '–PF1', B); if (o.R) T(s, XL + 30, 198, o.R);
  mess(s, XM, reihe ? YO : 175, t, { stroke: o.richtig ? C.M : C.F, 'stroke-width': 3 });
  if (o.Ri) T(s, reihe ? XM : XM - 34, reihe ? YO + 54 : 182, o.Ri, reihe ? M : E);
  if (o.I) { if (reihe) { pfeil(s, 'M', 385, YO - 16, 445, YO - 16); T(s, 415, YO - 28, o.I, { ...M, ...B, fill: C.M }); } else { pfeil(s, 'M', XM + 36, 215, XM + 36, 262); T(s, XM + 46, 246, o.I, { ...B, fill: C.M }); } }
  return s;
}

// ---------- Zange, Stromwandler, Leistungsmesser ----------

export interface Ader { n: string; rein: boolean }
/** Stromzange von vorne, Leiter im Schnitt (⊗ in das Bild, ⊙ aus dem Bild). */
export function zange(adern: Ader[], o: { anzeige?: string; text?: string } = {}) {
  const s = blatt(400, 'Stromzange mit Leitern im Schnitt');
  const cx = 290, cy = 140;
  // Beim Messen ist die Zange geschlossen: ganzer Ring, oben nur die Trennfuge der zwei Backen
  kreis(s, cx, cy, 109, { fill: '#e9b44c' }); kreis(s, cx, cy, 78.6);
  LI(s, cx, cy - 109, cx, cy - 78.6);
  // Spule auf dem Kern, unten
  for (let i = -2; i <= 2; i++) PF(s, `M${cx + i * 13 - 4},${cy + 74} q-7,20 2,38`, { stroke: '#b06a2c', 'stroke-width': 4 });
  kasten(s, cx - 95, cy + 116, 190, 130, { rx: 14, fill: '#39424d' }); kasten(s, cx - 78, cy + 136, 156, 62, { rx: 5, fill: '#dfe8d8' });
  T(s, cx, cy + 180, o.anzeige ?? '? A', { ...M, ...B, 'font-size': 32 });
  const n = adern.length, R = n === 1 ? 0 : n === 2 ? 34 : 42;
  adern.forEach((a, i) => {
    const w = n === 2 ? (1 - i) * Math.PI : -Math.PI / 2 + (i * 2 * Math.PI) / n, x = cx + R * Math.cos(w), y = cy + R * Math.sin(w), r = 21;
    kreis(s, x, y, r, { fill: '#f3d2b4', stroke: '#8a4b1c', 'stroke-width': 3 });
    if (a.rein) { const d = 12; LI(s, x - d, y - d, x + d, y + d, { stroke: C.M, 'stroke-width': 3 }); LI(s, x + d, y - d, x - d, y + d, { stroke: C.M, 'stroke-width': 3 }); } else s.append(el('circle', { cx: x, cy: y, r: 6, fill: C.M }));
  });
  T(s, 430, 60, 'In der Zange:', B); [...new Set(adern.map((a) => a.n))].forEach((t, i) => T(s, 430, 92 + i * 28, t));
  if (o.text) T(s, 430, 92 + new Set(adern.map((a) => a.n)).size * 28, o.text, { fill: C.L, ...B });
  T(s, 430, 220, '× hinein', { fill: C.M, ...B }); T(s, 430, 248, '• heraus', { fill: C.M, ...B });
  return s;
}

/** Stromwandler auf einer dicken Leitung mit Strommesser. offen: Strommesser abgehängt. */
export function wandler(o: { I1?: string; I2?: string; k?: string; offen?: boolean }) {
  const s = blatt(330, 'Stromwandler mit Strommesser');
  const X = 200;
  LI(s, X, 20, X, 310, { 'stroke-width': 6 }); T(s, X - 26, 306, 'L1', { ...E, ...B });
  pfeil(s, 'M', X - 24, 150, X - 24, 70); T(s, X - 36, 116, o.I1 ?? 'I_1', { ...E, ...B, fill: C.M });
  PF(s, `M${X},${130} a20,20 0 0 1 0,40 a20,20 0 0 1 0,40`, { 'stroke-width': 3, stroke: '#b06a2c' });
  LI(s, X, 130, 310, 130); LI(s, X, 210, 310, 210); klemme(s, 310, 130); klemme(s, 310, 210);
  T(s, 240, 176, o.k ?? '', { ...B, fill: C.L });
  if (!o.offen) { LI(s, 316, 130, 470, 130); LI(s, 316, 210, 470, 210); LI(s, 470, 130, 470, 146); LI(s, 470, 194, 470, 210); mess(s, 470, 170, 'A'); pfeil(s, 'M', 360, 116, 430, 116); T(s, 395, 102, o.I2 ?? 'I_2', { ...M, ...B, fill: C.M }); }
  else { T(s, 380, 162, 'offen: hohe', { fill: C.F, ...B }); T(s, 380, 188, 'Spannung!', { fill: C.F, ...B }); }
  T(s, 240, 262, 'Stromwandler');
  return s;
}

/** Leistungsmesser (Wattmeter) an Quelle und Heizung. Pfad 1 = Strompfad (waagrecht, dick), Pfad 2 = Spannungspfad (senkrecht). */
export function wattmeter(o: { a?: string; U?: string; I?: string; hervor?: 1 | 2 } = {}) {
  const s = blatt(360, 'Leistungsmesser mit Strompfad und Spannungspfad');
  const XQ = 80, XW = 290, XL = 510, YO = 120, YU = 310;
  LI(s, XQ, YO, XW - 32, YO); LI(s, XW + 32, YO, XL, YO); LI(s, XQ, YU, XL, YU); LI(s, XQ, YO, XQ, YU); LI(s, XL, YO, XL, YU);
  LI(s, XW, YO + 32, XW, YU); punkt(s, XW, YU); PF(s, `M${XW},${YO - 32} V${YO - 58} H${XW + 70} V${YO}`); punkt(s, XW + 70, YO);
  if (o.hervor === 1) PF(s, `M${XQ},${YO} H${XL}`, orange);
  if (o.hervor === 2) PF(s, `M${XW + 70},${YO} V${YO - 58} H${XW} V${YU}`, { ...orange, stroke: C.L });
  kreis(s, XW, YO, 32); LI(s, XW - 32, YO, XW - 16, YO, { 'stroke-width': 4 }); LI(s, XW + 16, YO, XW + 32, YO, { 'stroke-width': 4 }); LI(s, XW, YO - 32, XW, YO - 18, { 'stroke-width': 1.5 }); LI(s, XW, YO + 18, XW, YO + 32, { 'stroke-width': 1.5 });
  T(s, XW, YO + 8, 'W', { ...M, ...B, 'font-size': 22 });
  T(s, XW - 52, YO - 12, '1', { ...M, ...B, fill: C.V }); T(s, XW + 18, YO + 62, '2', { ...B, fill: C.L });
  if (o.a) T(s, XW - 12, YO + 100, o.a, { ...E, ...B });
  kasten(s, XQ - 14, 200, 28, 30, { stroke: 'none' }); LI(s, XQ - 24, 206, XQ + 24, 206, { 'stroke-width': 2.5 }); LI(s, XQ - 12, 224, XQ + 12, 224, { 'stroke-width': 6 }); T(s, XQ + 30, 212, '+', B);
  if (o.U) T(s, XQ + 30, 240, o.U, { ...B, fill: C.L });
  kasten(s, XL - 14, 180, 28, 70); T(s, XL + 22, 212, 'Heizung'); 
  if (o.I) { pfeil(s, 'M', 420, YO - 16, 480, YO - 16); T(s, 450, YO - 28, o.I, { ...M, ...B, fill: C.M }); }
  return s;
}

// ---------- Genauigkeit ----------

export interface Band { n: string; m: number; g: number; farbe?: 'L' | 'F' | 'M' | 'V' }
/** Zahlengerade mit Messwert und Band ± G je Zeile. grenzen: Randwerte anschreiben. */
export function baender(b: Band[], o: { von: number; bis: number; schritt: number; einheit: string; grenzen?: number; band?: boolean; schnitt?: boolean }) {
  const s = blatt(100 + b.length * 92, 'Messwert mit Fehlergrenzen auf der Zahlengeraden');
  const X = (v: number) => 60 + ((v - o.von) / (o.bis - o.von)) * 510, YA = 40 + b.length * 92;
  LI(s, 40, YA, 600, YA, { 'marker-end': ref(s, 'D') });
  for (let v = o.von; v <= o.bis + 1e-9; v += o.schritt) { LI(s, X(v), YA - 6, X(v), YA + 6); T(s, X(v), YA + 30, fmt(v, 1), M); }
  T(s, 606, YA - 12, o.einheit, { ...E, ...B });
  if (o.schnitt && b.length === 2) { const a = Math.max(b[0].m - b[0].g, b[1].m - b[1].g), z = Math.min(b[0].m + b[0].g, b[1].m + b[1].g); if (z > a) kasten(s, X(a), 30, X(z) - X(a), YA - 30, { fill: '#e3f1e7', stroke: C.M, 'stroke-dasharray': '5 4' }); }
  b.forEach((q, i) => {
    const y = 76 + i * 92, f = C[q.farbe ?? 'L'], a = X(q.m - q.g), z = X(q.m + q.g);
    if (o.band !== false) { kasten(s, a, y - 12, Math.max(z - a, 2), 24, { fill: f, 'fill-opacity': 0.25, stroke: f }); }
    s.append(el('circle', { cx: X(q.m), cy: y, r: 6, fill: f }));
    T(s, 60, y - 30, q.n, { ...B, fill: f });
    if (o.grenzen !== undefined && o.band !== false) { T(s, a - 8, y + 7, fmt(q.m - q.g, o.grenzen), { ...E, 'font-size': 18 }); T(s, z + 8, y + 7, fmt(q.m + q.g, o.grenzen), { 'font-size': 18 }); }
  });
  return s;
}

/** Digitale Anzeige mit Zeile aus dem Datenblatt. hervor: letzte Stelle markieren. */
export function anzeige(o: { t: string; einheit: string; genau: string; hervor?: boolean; zeile?: string }) {
  const s = blatt(o.zeile ? 270 : 230, 'Digitale Anzeige und Angabe aus dem Datenblatt');
  kasten(s, 130, 16, 380, 112, { rx: 12, fill: '#39424d' }); kasten(s, 150, 32, 340, 80, { rx: 6, fill: '#dfe8d8' });
  const A = [...o.t], w = 38; let x = 400;
  for (let i = A.length - 1; i >= 0; i--) {
    const k = A[i] === ','; if (o.hervor && i === A.length - 1) kasten(s, x - w + 2, 40, w, 64, { fill: '#ffd84d', stroke: 'none', rx: 4 });
    T(s, x - (k ? 8 : w / 2), 92, A[i], { ...M, ...B, 'font-size': 58 }); x -= k ? 17 : w;
  }
  T(s, 416, 92, o.einheit, { ...B, 'font-size': 34 });
  T(s, 320, 168, 'Datenblatt, Genauigkeit:', M); T(s, 320, 200, o.genau, { ...M, ...B, fill: C.L });
  if (o.zeile) T(s, 320, 246, o.zeile, { ...M, ...B, fill: C.F });
  return s;
}

/** Parallaxe: Zeiger über der Skala, Blick senkrecht und schräg. seite = Seite des Auges, a = Winkel zur Senkrechten (gezeichnet). */
export function parallaxe(o: { seite: 'links' | 'rechts'; h?: string; w?: string; s?: string; spiegel?: boolean }) {
  const s = blatt(400, 'Zeiger über der Skala mit senkrechtem und schrägem Blick');
  const v = o.seite === 'links' ? 1 : -1, X = 320, YZ = 200, YS = 320, dx = v * (YS - YZ) * Math.tan((28 * Math.PI) / 180);
  LI(s, 90, YS, 560, YS, { 'stroke-width': 3 }); for (let i = -9; i <= 9; i++) LI(s, X + i * 24, YS, X + i * 24, YS + (i % 5 ? 9 : 16), { 'stroke-width': 1.5 });
  // «Skala» steht auf der Seite, auf der der Fehler s nicht steht (langer Wert: «s = 1,59 mm»)
  T(s, v > 0 ? 100 : 552, YS - 10, 'Skala', v > 0 ? {} : E); T(s, 100, YS + 38, 'klein'); T(s, 552, YS + 38, 'gross', E);
  kasten(s, X - 4, YZ - 14, 8, 28, { fill: C.INK });
  T(s, X - v * 14, YZ + 6, 'Zeiger', v > 0 ? E : {});
  LI(s, X, 60, X, YS, { stroke: C.M, 'stroke-width': 2, 'stroke-dasharray': '12 4 3 4' });
  const ax = X - dx * ((YZ - 62) / (YS - YZ)); LI(s, ax, 62, X + dx, YS, { stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '12 4 3 4' });
  const auge = (x: number, y: number, f: string) => { PF(s, `M${x - 22},${y} q22,-22 44,0 q-22,22 -44,0 Z`, { stroke: f, fill: '#fff', 'stroke-width': 2.5 }); s.append(el('circle', { cx: x, cy: y, r: 7, fill: f })); };
  auge(X, 46, C.M); auge(ax - v * 6, 50, C.F);
  // Abstand h zwischen Zeiger und Skala, Fehler s
  const xh = X - v * 78; LI(s, X - v * 8, YZ + 14, xh - v * 8, YZ + 14, { 'stroke-width': 1 }); LI(s, xh, YZ + 14, xh, YS - 2, { 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  T(s, xh - v * 10, 274, o.h ?? 'h', { ...(v > 0 ? E : {}), ...B, fill: C.L });
  s.append(el('circle', { cx: X + dx, cy: YS, r: 6, fill: C.F })); LI(s, X, YS - 8, X + dx, YS - 8, { stroke: C.F, 'stroke-width': 5 });
  T(s, X + dx + v * 14, YS - 18, o.s ?? 's = ?', { ...(v > 0 ? {} : E), ...B, fill: C.F });
  PF(s, `M${X},${YZ - 70} A70,70 0 0 ${v > 0 ? 0 : 1} ${X - v * 70 * Math.sin(0.4887)},${YZ - 70 * Math.cos(0.4887)}`, { 'stroke-width': 1.5 });
  T(s, X - v * 80, YZ - 34, o.w ?? 'φ', { ...(v > 0 ? E : {}), ...B, fill: C.L });
  if (o.spiegel) { LI(s, 200, YS + 58, 440, YS + 58, { stroke: C.STAHL, 'stroke-width': 9 }); T(s, X, YS + 52 - 8, 'Spiegel hinter dem Zeiger', { ...M, fill: C.L, ...B }); }
  return s;
}

// ---------- Kurven ----------

/** Oszilloskop mit Messlinien: waagrecht oben und unten (ΔU), senkrecht bei Maximum und Minimum (Δt). zeige: richtige Grössen eintragen. */
export function cursor(o: { dU: string; dt: string; zeige?: ('U' | 'T' | 'eff')[]; werte?: { U?: string; T?: string; eff?: string } }) {
  const s = blatt(400, 'Oszilloskop mit Messlinien');
  const X0 = 40, Y0 = 20, W = 560, H = 280, Ym = Y0 + H / 2, amp = 88, X = (t: number) => X0 + 40 + t * 290, Y = (t: number) => Ym - amp * Math.sin(2 * Math.PI * t);
  kasten(s, X0, Y0, W, H, { rx: 4, fill: '#eef6ee' });
  for (let i = 1; i < 14; i++) LI(s, X0 + i * 40, Y0, X0 + i * 40, Y0 + H, { stroke: '#c3d3c7', 'stroke-width': 1 });
  for (let i = 1; i < 7; i++) LI(s, X0, Y0 + i * 40, X0 + W, Y0 + i * 40, { stroke: '#c3d3c7', 'stroke-width': 1 });
  LI(s, X0, Ym, X0 + W, Ym, { stroke: '#6f8577' });
  PF(s, Array.from({ length: 171 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 100).toFixed(1)},${Y(i / 100).toFixed(1)}`).join(''), { stroke: C.V, 'stroke-width': 3.5 });
  const st = { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '8 5' };
  LI(s, X0, Ym - amp, X0 + W, Ym - amp, st); LI(s, X0, Ym + amp, X0 + W, Ym + amp, st); LI(s, X(0.25), Y0, X(0.25), Y0 + H, st); LI(s, X(0.75), Y0, X(0.75), Y0 + H, st);
  T(s, 160, 336, `ΔU = ${o.dU}`, { ...M, ...B, fill: C.L }); T(s, 440, 336, `Δt = ${o.dt}`, { ...M, ...B, fill: C.L });
  const zp = (x1: number, y1: number, x2: number, y2: number) => LI(s, x1, y1, x2, y2, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
  const hell = { stroke: '#eef6ee', 'stroke-width': 6, 'paint-order': 'stroke' };
  if (o.zeige?.includes('U')) { zp(X(1.25), Ym, X(1.25), Ym - amp + 2); T(s, X(1.25), Ym + 26, o.werte?.U ?? 'Û', { ...M, ...B, fill: C.F, ...hell }); }
  if (o.zeige?.includes('T')) { zp(X(0.25), Y0 + H - 14, X(1.25), Y0 + H - 14); T(s, X(1), Y0 + H - 24, o.werte?.T ?? 'T', { ...M, ...B, fill: C.F, ...hell }); }
  if (o.zeige?.includes('eff')) { LI(s, X0, Ym - amp * Math.SQRT1_2, X0 + W, Ym - amp * Math.SQRT1_2, { stroke: C.M, 'stroke-width': 2.5 }); T(s, X(0.52), Ym - amp * Math.SQRT1_2 + 24, o.werte?.eff ?? 'U_eff', { ...B, fill: C.M, ...hell }); }
  T(s, 320, 376, 'Messlinien blau', { ...M, fill: C.GRAU });
  return s;
}

export type Form = 'sinus' | 'rechteck' | 'saege';
/** Drei Kurvenformen A–C mit gleichem Scheitelwert. hervor = Index. */
export function formen(r: Form[], o: { hervor?: number[]; U?: string } = {}) {
  const s = blatt(250, 'Drei Kurvenformen A, B und C');
  r.forEach((f, i) => {
    const x = 28 + i * 204, w = 176, y = 110, h = 62;
    if (o.hervor?.includes(i)) kasten(s, x - 10, 14, w + 24, 226, { fill: '#fff3bf', stroke: 'none', rx: 8 });
    LI(s, x, y, x + w + 6, y, { 'marker-end': ref(s, 'D') }); LI(s, x, y + 78, x, 24, { 'marker-end': ref(s, 'D') });
    const q = w / 4.2; let d = '';
    if (f === 'sinus') for (let k = 0; k <= 80; k++) d += `${k ? 'L' : 'M'}${(x + (k / 80) * 4 * q).toFixed(1)},${(y - h * Math.sin((k / 80) * 4 * Math.PI)).toFixed(1)}`;
    if (f === 'rechteck') d = `M${x},${y - h} h${q} v${2 * h} h${q} v${-2 * h} h${q} v${2 * h} h${q}`;
    if (f === 'saege') d = `M${x},${y + h} l${2 * q},${-2 * h} v${2 * h} l${2 * q},${-2 * h} v${2 * h}`;
    PF(s, d, { stroke: C.V, 'stroke-width': 3.5 });
    if (o.U) { LI(s, x, y - h, x + 10, y - h, { stroke: C.L }); T(s, x + 8, 40, o.U, { 'font-size': 18, fill: C.L, ...B }); }
    T(s, x + w / 2, 228, 'ABC'[i], { ...M, ...B, 'font-size': 24 });
  });
  return s;
}

/** Gepulste Gleichspannung. d = Anteil Einschaltzeit. mittel, eff: Linien mit Wert. flaeche: Rechtecke füllen. */
export function pwm(o: { U: string; d: number; ein?: string; T?: string; mittel?: string; eff?: string; flaeche?: boolean }) {
  const s = blatt(350, 'Gepulste Gleichspannung mit Einschaltzeit und Periode');
  const X0 = 110, Y0 = 250, H = 170, P = 145;
  if (o.flaeche) for (let i = 0; i < 3; i++) kasten(s, X0 + i * P, Y0 - H, P * o.d, H, { fill: '#fde3d0', stroke: 'none' });
  LI(s, X0, Y0, X0 + 3 * P + 50, Y0, { 'marker-end': ref(s, 'D') }); LI(s, X0, Y0, X0, 40, { 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, 56, 'u', { ...E, ...B, fill: C.L }); T(s, X0 + 3 * P + 58, Y0 + 7, 't');
  let p = `M${X0},${Y0}`; for (let i = 0; i < 3; i++) p += `V${Y0 - H}h${P * o.d}V${Y0}h${P * (1 - o.d)}`;
  PF(s, p, { stroke: C.V, 'stroke-width': 3.5 });
  T(s, X0 - 12, Y0 - H + 7, o.U, { ...E, ...B, fill: C.L });
  const q = (v: number, t: string, f: string) => { LI(s, X0, Y0 - v * H, X0 + 3 * P, Y0 - v * H, { stroke: f, 'stroke-width': 2.5, 'stroke-dasharray': '8 5' }); T(s, X0 + 3 * P + 6, Y0 - v * H - 6, t, { ...B, fill: f, 'font-size': 18 }); };
  if (o.mittel) q(o.d, o.mittel, C.F);
  if (o.eff) q(Math.sqrt(o.d), o.eff, C.M);
  const y1 = Y0 + 30, y2 = Y0 + 72; LI(s, X0, Y0, X0, y2 + 6, { 'stroke-width': 1 }); LI(s, X0 + P * o.d, Y0, X0 + P * o.d, y1 + 6, { 'stroke-width': 1 }); LI(s, X0 + P, Y0, X0 + P, y2 + 6, { 'stroke-width': 1 });
  const mp = { 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  LI(s, X0, y1, X0 + P * o.d, y1, mp); T(s, X0 + (P * (1 - o.d) < 70 ? P : P * o.d) + 8, y1 + 7, o.ein ?? 't_ein'); LI(s, X0, y2, X0 + P, y2, mp); T(s, X0 + P + 10, y2 + 7, o.T ?? 'T');
  return s;
}

/** Bauteile der Messschaltung mi10: –SF1, Strommesser, Verbraucher untereinander, Spannungsmesser rechts. */
export function messkreis(s: S, art: 'leuchte' | 'magnet') {
  const x = 300, xv = 470;
  bauteil(s, { t: 'netz', x: 180, x2: 540, yo: 40, yu: 400 }, { t: 'kontakt', n: '–SF1', x, y: 60, art: 's' }, { t: 'last', n: art === 'leuchte' ? '–PF1' : '–MB1', x, y: 290, art });
  LI(s, x, 165, x, 235); mess(s, x, 200, 'A'); LI(s, xv, 285, xv, 355); mess(s, xv, 320, 'V');
}
