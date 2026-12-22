// Bilder zur Probeklausur Ansichten und Schnitte (Stoff TopDesign Kap. 2–4). Eigene Teile, keine Buchbilder.
// Linien und Schraffur nach Normen-Auszug S. 40–54. Blau = Nummern, Buchstaben A–D, «?».
import { C, blatt, el, massV, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';
import type { LinieId } from '../grundlagen/daten';
import { nummer } from '../zahnrad-darstellung/bilder';
import { buchstabe } from './bilder';
import { kennPfeil } from './bilder-schnitt';
import { dMax, drehteil, laenge, type Drehteil } from './drehteil';
import { ansicht, schraffurMuster, zeichne, type Koerper } from './koerper';

type S = SVGSVGElement;
type P = [number, number];
const DS = 1.2;
const L = (s: S, id: LinieId, x1: number, y1: number, x2: number, y2: number) => linie(s, id, x1, y1, x2, y2, { ds: DS, punktMin: 2.6 });
const zug = (s: S, pts: P[], id: LinieId = '01.2') => { for (let i = 0; i < pts.length - 1; i++) L(s, id, ...pts[i], ...pts[i + 1]); };
const pfad = (s: S, pts: P[], fill: string) => s.append(el('path', { d: 'M' + pts.map((p) => p.join(',')).join(' L') + ' Z', fill, stroke: C.INK, 'stroke-width': 2 * DS, 'stroke-linejoin': 'round' }));
const kreis = (s: S, x: number, y: number, r: number) => s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: C.INK, 'stroke-width': 2 * DS }));
const gross = (s: S) => { const t = s.lastElementChild; if (t?.tagName === 'text') t.setAttribute('font-size', '18'); };
const mV = (s: S, y1: number, y2: number, x: number, t: string, xa: number) => { massV(s, y1, y2, x, t, xa); gross(s); };

// ================================================================= Eine Vorderansicht, vier Draufsichten
/** Platte mit Block, Tiefe des Blocks von y0 bis y1. y0 > 0: V zeigt immer die gleiche Kante. */
export const plattenBlock = (y0: number, y1: number): Koerper => ({ id: `pb${y0}-${y1}`, name: 'Platte mit Block', plus: [[0, 60, 0, 40, 0, 15], [15, 45, y0, y1, 15, 35]] });
export function vierDraufsichten(ks: Koerper[], v: Koerper): S {
  const m = 2.6, s = blatt(462, 'Eine Vorderansicht und vier Draufsichten');
  zeichne(s, ansicht(v, 'V'), 320 - 30 * m, 40, m, { ds: DS });
  buchstabe(s, 320, 28, 'V');
  ks.forEach((k, i) => {
    const x = 170 + (i % 2) * 300, y = 184 + Math.floor(i / 2) * 145;
    zeichne(s, ansicht(k, 'D'), x - 30 * m, y, m, { ds: DS });
    buchstabe(s, x - 30 * m - 24, y + 24, 'ABCD'[i]);
  });
  return s;
}

// ================================================================= Baugruppe mit vier Schnittfehlern
/** Welle in Gehäuse mit Buchse und Deckel. nr = Nummern für [Welle, Deckel, Buchse, verdeckte Kante]; null: richtig gezeichnet. */
export function schnittFehler(nr: number[] | null): S {
  const s = blatt(400, nr ? 'Lagerung im Schnitt mit vier Fehlern' : 'Lagerung im Schnitt, richtig gezeichnet');
  const f = nr !== null, cy = 200, W = 40, B = 60, x1 = 210, x2 = 380, xd = 168;
  const ge = schraffurMuster(s, 'kge', { abstand: 11, ds: DS }), de = f ? ge : schraffurMuster(s, 'kde', { abstand: 11, ds: DS, winkel: -45 });
  const bu = schraffurMuster(s, 'kbu', { abstand: 6, ds: DS, winkel: -45 }), bu2 = schraffurMuster(s, 'kbu2', { abstand: 6, ds: DS });
  for (const h of [-1, 1]) {
    pfad(s, [[x1, cy + h * B], [x2, cy + h * B], [x2, cy + h * 150], [x1, cy + h * 150]], ge);
    pfad(s, [[xd, cy + h * 48], [x1, cy + h * 48], [x1, cy + h * 115], [xd, cy + h * 115]], de);
    pfad(s, [[x1, cy + h * W], [x2, cy + h * W], [x2, cy + h * B], [x1, cy + h * B]], f && h > 0 ? bu2 : bu);
    // Kanten der Deckelbohrung hinter der Schnittebene, sichtbar im Spalt neben der Welle
    L(s, '01.2', xd, cy + h * W, xd, cy + h * 48);
  }
  // Welle: Absatz als breite Volllinie über den ganzen grösseren Durchmesser
  const we = f ? schraffurMuster(s, 'kwe', { abstand: 9, ds: DS }) : '#fff';
  pfad(s, [[90, cy - W + 6], [96, cy - W], [430, cy - W], [430, cy - 28], [540, cy - 28], [546, cy - 22], [546, cy + 22], [540, cy + 28], [430, cy + 28], [430, cy + W], [96, cy + W], [90, cy + W - 6]], we);
  L(s, '01.2', 96, cy - W, 96, cy + W); L(s, '01.2', 430, cy - W, 430, cy + W); L(s, '01.2', 540, cy - 28, 540, cy + 28);
  L(s, '04.1', 74, cy, 562, cy);
  if (f) {
    // Querbohrung hinter der Schnittebene als Strichlinien
    s.append(el('rect', { x: 296, y: 262, width: 36, height: 84, fill: '#fff' }));
    s.append(el('rect', { x: 296, y: 262, width: 36, height: 84, fill: ge }));
    L(s, '02.1', 300, 260, 300, 350); L(s, '02.1', 328, 260, 328, 350);
    nummer(s, nr![0], 490, 110, 470, cy - 12); nummer(s, nr![1], 84, 70, 186, 108);
    nummer(s, nr![2], 460, 320, 366, 250); nummer(s, nr![3], 460, 372, 328, 330);
  }
  txt(s, 520, 50, 'Gehäuse', { 'font-size': 20 }); L(s, '01.1', 514, 44, 366, 66); s.append(el('circle', { cx: 366, cy: 66, r: 4 }));
  return s;
}

// ================================================================= Geknickter Schnittverlauf
export interface PlatteP { t: number; tief: number }
export const schnittPlatte = (p: PlatteP): Koerper => ({
  id: 'sp', name: 'Platte', plus: [[0, 110, 0, 50, 0, p.t]],
  loecher: [
    { achse: 'z', a: 20, b: 13, r: 6, von: 0, bis: p.t }, { achse: 'z', a: 55, b: 37, r: 8, von: p.t - p.tief, bis: p.t }, { achse: 'z', a: 90, b: 25, r: 5, von: 0, bis: p.t },
  ],
});
const KNICK = [38, 72], EBENE = [13, 37, 25];
export type SchnittBild = 'richtig' | 'gerade' | 'durch' | 'linien';
/** Draufsicht mit Schnittverlauf, darunter vier Schnitte A–D zur Wahl (ord). */
export function schnittWahl(p: PlatteP, ord: SchnittBild[]): S {
  const m = 3.1, k = schnittPlatte(p), x0 = 320 - 55 * m, y0 = 60, mo = 2.3, zh = p.t * mo + 58;
  const s = blatt(y0 + 50 * m + 66 + 2 * zh, 'Draufsicht mit Schnittverlauf und vier Schnitten');
  zeichne(s, ansicht(k, 'D'), x0, y0, m, { ds: DS });
  const X = (x: number) => x0 + x * m, Y = (y: number) => y0 + (50 - y) * m;
  // Schnittlinie: schmal, Enden breit, Umlenkstellen kurze breite Volllinien (Normen-Auszug S. 50)
  const e = 6;
  L(s, '04.1', X(-3), Y(13), X(38), Y(13)); L(s, '04.1', X(38), Y(37), X(72), Y(37)); L(s, '04.1', X(72), Y(25), X(113), Y(25));
  L(s, '04.1', X(38), Y(13), X(38), Y(37)); L(s, '04.1', X(72), Y(37), X(72), Y(25));
  zug(s, [[X(38 - e), Y(13)], [X(38), Y(13)], [X(38), Y(13 + e)]]); zug(s, [[X(38), Y(37 - e)], [X(38), Y(37)], [X(38 + e), Y(37)]]);
  zug(s, [[X(72 - e), Y(37)], [X(72), Y(37)], [X(72), Y(37 - 4)]]); zug(s, [[X(72), Y(25 + 4)], [X(72), Y(25)], [X(72 + e), Y(25)]]);
  L(s, '04.2', X(-14), Y(13), X(3), Y(13)); L(s, '04.2', X(107), Y(25), X(124), Y(25));
  for (const [x, y, xt] of [[-11, 13, -21], [121, 25, 131]]) { kennPfeil(s, X(x), Y(y) + 31, X(x), Y(y) + 1); txt(s, X(xt), Y(y) + 8, 'A', { 'font-size': 22, 'font-weight': 600, 'text-anchor': 'middle' }); }
  const hat = schraffurMuster(s, 'sw', { abstand: 8, ds: DS });
  ord.forEach((o, i) => {
    const kk = o === 'durch' ? schnittPlatte({ t: p.t, tief: p.t }) : k;
    const a = ansicht(kk, 'V', { schnitt: { w: o === 'gerade' ? 13 : (u: number) => EBENE[u < KNICK[0] ? 0 : u < KNICK[1] ? 1 : 2] } });
    // Bohrungen vor und hinter der Ebene haben im Schnitt keine Mittellinie
    if (o === 'gerade') a.mitten = a.mitten.slice(0, 1);
    const x = 170 + (i % 2) * 300 - 55 * mo + 12, y = y0 + 50 * m + 64 + Math.floor(i / 2) * zh;
    zeichne(s, a, x, y, mo, { ds: DS, schraffur: hat });
    if (o === 'linien') for (const kx of KNICK) L(s, '01.2', x + kx * mo, y, x + kx * mo, y + p.t * mo);
    buchstabe(s, x - 22, y + 24, 'ABCD'[i]);
  });
  return s;
}

// ================================================================= Strich-Zweipunktlinie
/** 1: Kolbenstange in zweiter Stellung. 2: Blechwinkel mit dem Umriss vor dem Biegen. */
export function zweipunkt(nr: [number, number]): S {
  const s = blatt(400, 'Pneumatikzylinder und Biegeteil');
  const y = 90;
  pfad(s, [[60, y - 40], [320, y - 40], [320, y + 40], [60, y + 40]], '#fff');
  L(s, '01.2', 84, y - 40, 84, y + 40); L(s, '01.2', 296, y - 40, 296, y + 40);
  pfad(s, [[320, y - 12], [370, y - 12], [370, y + 12], [320, y + 12]], '#fff');
  pfad(s, [[370, y - 22], [394, y - 22], [394, y + 22], [370, y + 22]], '#fff');
  for (const h of [-1, 1]) L(s, '05.1', 394, y + h * 12, 520, y + h * 12);
  zug(s, [[520, y - 22], [544, y - 22], [544, y + 22], [520, y + 22], [520, y - 22]], '05.1');
  L(s, '04.1', 44, y, 566, y);
  nummer(s, nr[0], 590, 40, 540, y - 20);
  // Blechwinkel, t = 14, Innenradius 10
  const yb = 340, xb = 330, t = 14, R = 10;
  s.append(el('path', { d: `M110,${yb} L${xb - R - t},${yb} A${R + t},${R + t} 0 0 0 ${xb},${yb - R - t} L${xb},214 L${xb - t},214 L${xb - t},${yb - R - t} A${R},${R} 0 0 1 ${xb - R - t},${yb - t} L110,${yb - t} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2 * DS }));
  L(s, '05.1', xb - 5, yb, 440, yb); L(s, '05.1', xb, yb - t, 440, yb - t); L(s, '05.1', 440, yb, 440, yb - t);
  nummer(s, nr[1], 510, 290, 436, yb - t + 2);
  return s;
}

// ================================================================= Ebene Fläche an einer Welle
export interface Flaeche { r: number; k: number }
/** Welle mit angefräster Fläche: V, SL und D nach Methode 1. h = Höhe bis zur Fläche. */
export function angefraest(p: Flaeche, loes?: string): S {
  const s = blatt(410, 'Welle mit angefräster ebener Fläche in drei Ansichten');
  const q = 60 / p.r, R = 60, k = p.k * q, b = Math.sqrt(R * R - k * k), x0 = 90, xf = 190, x1 = 330, cy = 100, cx = 470, yd = 300;
  // V
  zug(s, [[x0, cy - k], [xf, cy - k], [xf, cy - R], [x1, cy - R], [x1, cy + R], [x0, cy + R], [x0, cy - k]]);
  L(s, '04.1', x0 - 14, cy, x1 + 14, cy);
  // SL
  kreis(s, cx, cy, R); L(s, '01.2', cx - b, cy - k, cx + b, cy - k);
  L(s, '04.1', cx - R - 12, cy, cx + R + 12, cy); L(s, '04.1', cx, cy - R - 12, cx, cy + R + 12);
  L(s, '01.1', cx, cy + R, cx + b, cy + R);
  mV(s, cy - k, cy + R, 586, String(p.r + p.k), cx + b);
  // D: ebene Fläche mit schmalen Diagonalen
  zug(s, [[x0, yd - R], [x1, yd - R], [x1, yd + R], [x0, yd + R], [x0, yd - R]]);
  zug(s, [[x0, yd - b], [xf, yd - b], [xf, yd + b], [x0, yd + b]]);
  L(s, '01.1', x0, yd - b, xf, yd + b); L(s, '01.1', x0, yd + b, xf, yd - b);
  L(s, '04.1', x0 - 14, yd, x1 + 14, yd);
  mV(s, yd - b, yd + b, 46, loes ?? '?', x0);
  mV(s, yd - R, yd + R, 384, `⌀${2 * p.r}`, x1);
  return s;
}

// ================================================================= Hülse im Halbschnitt
export const huelse = (d1: number, d2: number): Drehteil => ({ name: 'Bundhülse', aussen: [[12, 64], [40, 46]], innen: [[26, d1], [26, d2]] });
/** Halbschnitt der Hülse; loes: dazu die Seitenansicht von links. */
export function huelseBild(d1: number, d2: number, loes = false): S {
  const t = huelse(d1, d2), m = 3.2, D = dMax(t) * m, l = laenge(t) * m, s = blatt(D + 56, 'Bundhülse im Halbschnitt');
  const ya = 28 + D / 2, x = loes ? 90 : 320 - l / 2;
  drehteil(s, t, x, ya, m, 'halb', { ds: DS });
  if (loes) {
    const cx = 450;
    for (const d of [64, d1, ...(d2 < d1 ? [d2] : [])]) kreis(s, cx, ya, (d / 2) * m);
    L(s, '04.1', cx - D / 2 - 12, ya, cx + D / 2 + 12, ya); L(s, '04.1', cx, ya - D / 2 - 12, cx, ya + D / 2 + 12);
  }
  return s;
}

// ================================================================= Schraffuren für Stoffe
export const STOFFE = ['beliebiger Werkstoff', 'Kunststoff', 'Flüssigkeit', 'Naturstoff', 'Gas'] as const;
/** Drei Schnittflächen mit den Schraffuren nach STOFFE (Darstellung: TopDesign S. 55). */
export function stoffe(ids: number[]): S {
  const s = blatt(210, 'Drei Schnittflächen mit verschiedenen Schraffuren');
  const mus = (id: string, w: number, h: number, ...k: SVGElement[]) => { s.querySelector('defs')!.append(el('pattern', { id: s.getAttribute('data-mid') + id, patternUnits: 'userSpaceOnUse', width: w, height: h }, el('rect', { width: w, height: h, fill: '#fff' }), ...k)); return `url(#${s.getAttribute('data-mid')}${id})`; };
  const li = (x1: number, y1: number, x2: number, y2: number) => el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': DS });
  const fuell = [
    () => schraffurMuster(s, 'st0', { abstand: 11, ds: DS }),
    () => mus('st1', 14, 14, li(0, 0, 14, 14), li(0, 14, 14, 0)),
    () => mus('st2', 28, 20, li(0, 5, 20, 5), li(0, 15, 6, 15), li(14, 15, 28, 15)),
    () => mus('st3', 20, 10, li(0, 5, 20, 5)),
    () => mus('st4', 16, 16, el('circle', { cx: 8, cy: 8, r: 4.5, fill: 'none', stroke: C.INK, 'stroke-width': DS })),
  ];
  ids.forEach((id, i) => { const x = 30 + i * 200; pfad(s, [[x, 66], [x + 180, 66], [x + 180, 186], [x, 186]], fuell[id]()); nummer(s, i + 1, x + 90, 32); });
  return s;
}

