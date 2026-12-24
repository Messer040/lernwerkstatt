// Bilder zum Kapitel Dichtungen. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Meist halber Schnitt: oben das Gehäuse (schraffiert), unten die Welle bis zur Mittellinie.
// Kreuzschraffur = Gummi oder Kunststoff, gelb = Fett, hellorange = Öl oder Druckmittel.
import { C, blatt, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
const FS = 21;
const FETT = '#f9d949', OEL = '#f8d3a2', WELLE = '#e6ebf1', TEIL = '#cfd6de';
/** Wellenoberkante und Achse im halben Schnitt. */
const WY = 220, AX = 296;

const mu = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}m${n})`; // «m» trennt die Muster von den Pfeilspitzen D und L
function bild(titel: string, h = 330): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const ein = (n: string, f: string, w: number, d = 10) => el('pattern', { id: `${id}m${n}`, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: `rotate(${w})` },
    el('rect', { width: d, height: d, fill: f }), el('line', { x1: d / 2, y1: 0, x2: d / 2, y2: d, stroke: '#3d4b5c', 'stroke-width': 1 }));
  const kreuz = (n: string, f: string, d = 7) => el('pattern', { id: `${id}m${n}`, patternUnits: 'userSpaceOnUse', width: d, height: d, patternTransform: 'rotate(45)' },
    el('rect', { width: d, height: d, fill: f }), el('path', { d: `M${d / 2},0V${d}M0,${d / 2}H${d}`, stroke: '#2b3440', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(
    ein('A', '#bcd3ee', 45), ein('B', '#d3e6cd', -45), ein('D', '#dbe4f3', -45, 12), ein('L', '#dde2e8', 45, 7), ein('E', '#f3e3b4', -45, 6),
    kreuz('K', '#aab4bf'), kreuz('Q', '#d9b98f'));
  return s;
}
const pkt = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (s: S, p: P[], fill: string, w = 1.6) => s.append(el('polygon', { points: pkt(p), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const pfad = (s: S, d: string, fill: string, o: Record<string, string | number> = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round', ...o }));
const ka = (s: S, x1: number, x2: number, y1: number, y2: number, fill: string) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill);
/** Fläche ohne Rand (Öl, Fett). */
const fl = (s: S, x1: number, x2: number, y1: number, y2: number, fill: string) => s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill }));
/** Bohrungskante im Restspalt oder in offener Bohrung (TB S. 74): senkrechte Volllinie bei x von y1 bis y2 (bis zur Welle bzw. Achse). */
const kante = (s: S, x: number, y1: number, y2: number, w = 1.6) => line(s, x, y1, x, y2, { 'stroke-width': w });
const kr = (s: S, x: number, y: number, r: number, fill: string, w = 1.6) => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': w }));
const oval = (s: S, x: number, y: number, rx: number, ry: number) => s.append(el('rect', { x: x - rx, y: y - ry, width: 2 * rx, height: 2 * ry, rx: Math.min(rx, ry) * 0.8, fill: mu(s, 'K'), stroke: C.INK, 'stroke-width': 1.6 }));
const text = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const mitteText = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => text(s, x, y, t, { 'text-anchor': 'middle', ...o });

/** Welle im halben Schnitt (nicht geschnitten), links und rechts abgebrochen. */
function welle(s: S, x1 = 50, x2 = 590, yo = WY, ya = AX) {
  const h = (ya - yo) / 4;
  const ab = (x: number) => `L${x},${yo} q8,${h} 0,${2 * h} q-8,${h} 0,${2 * h}`;
  s.append(el('path', { d: `M${x1},${yo} ${ab(x2)} L${x1},${ya} q-8,${-h} 0,${-2 * h} q8,${-h} 0,${-2 * h}z`, fill: WELLE }));
  line(s, x1, yo, x2, yo, { 'stroke-width': 2 });
  for (const x of [x1, x2]) s.append(el('path', { d: `M${x},${yo} q8,${h} 0,${2 * h} q-8,${h} 0,${2 * h}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  mittellinie(s, x1 - 16, ya, x2 + 16, ya);
}
/** Positionsnummer mit Hinweislinie. (x, y) Nummer, (tx, ty) Teil. */
function nr(s: S, n: string | number, x: number, y: number, tx: number, ty: number) {
  line(s, x, y, tx, ty);
  kr(s, tx, ty, 2.8, C.INK);
  kr(s, x, y, 16, '#fff');
  mitteText(s, x, y + 7, String(n), { 'font-weight': 600 });
}
/** Mass waagrecht, Text darüber (oder darunter). */
function mH(s: S, x1: number, x2: number, y: number, t: string, ya: number, unten = false) {
  for (const x of [x1, x2]) line(s, x, ya, x, y + (y > ya ? 6 : -6));
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  mitteText(s, (x1 + x2) / 2, unten ? y + 24 : y - 8, t, { fill: C.L, 'font-weight': 600 });
}
/** Mass senkrecht, Text gedreht links der Masslinie. halb = Durchmesser im halben Schnitt (nur ein Pfeil). */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number, halb = false, ty?: number) {
  line(s, xa, y1, x + (x < xa ? -6 : 6), y1);
  if (!halb) line(s, xa, y2, x + (x < xa ? -6 : 6), y2);
  line(s, x, y1, x, y2, halb ? { 'marker-start': ref(s, 'D') } : { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = ty ?? (y1 + y2) / 2;
  mitteText(s, x - 8, my, t, { fill: C.L, 'font-weight': 600, transform: `rotate(-90 ${x - 8} ${my})` });
}
/** Bewegung längs: Doppelpfeil. */
const hub = (s: S, x: number, y: number, l = 50) => { for (const k of [-1, 1]) line(s, x, y, x + k * l, y, { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }); };
/** Drehbewegung: Bogenpfeil um die Welle. */
const dreh = (s: S, x: number, yo = WY, ya = AX) => s.append(el('path', { d: `M${x + 18},${yo - 14} C${x - 22},${yo - 18} ${x - 26},${ya - 14} ${x + 6},${ya - 8}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }));
/** Bruchlinie (Welle geht weiter). */
const bruch = (s: S, x: number, y1: number, y2: number) => { const h = (y2 - y1) / 4; s.append(el('path', { d: `M${x},${y1} q8,${h} 0,${2 * h} q-8,${h} 0,${2 * h}`, fill: WELLE, stroke: C.INK, 'stroke-width': 1 })); };
/** Bund der Welle: über die Wellenkante gezeichnet, ohne Trennlinie. */
function bund(s: S, x1: number, x2: number, y: number, w: number) {
  fl(s, x1, x2 + 4, y, w + 4, WELLE); fl(s, x2, x2 + 12, y, AX, '#fff');
  bruch(s, x2, y, AX); mittellinie(s, x2 - 20, AX, x2 + 16, AX);
  s.append(el('polyline', { points: pkt([[x1, AX], [x1, y], [x2, y]]), fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
}
/** Kugellager im Schnitt. */
function lager(s: S, x1: number, x2: number, yo: number, yu: number) {
  const h = yu - yo, r = h * 0.26, ym = (yo + yu) / 2, t = h * 0.3;
  fl(s, x1, x2, yo, yu, '#fff');
  ka(s, x1, x2, yo, yo + t, mu(s, 'L')); ka(s, x1, x2, yu - t, yu, mu(s, 'L'));
  kr(s, (x1 + x2) / 2, ym, r, '#f4f6f9');
}

// ---------- Radial-Wellendichtring ----------
/** Querschnitt: x links, yo oben, k Massstab (Breite 110 · k, Höhe 141 · k). links = Lippe und Feder zeigen nach links. */
function rwdrQ(s: S, x: number, yo: number, k: number, o: { links?: boolean; as?: boolean } = {}) {
  const M = (p: P[]): P[] => p.map(([u, v]) => [x + (o.links ? 110 - u : u) * k, yo + (v - 80) * k]);
  const lippe: P[] = [[102, 198], [80, 221], [58, 202]];
  const hinten: P[] = o.as ? [[40, 202], [28, 204], [5, 221], [0, 212]] : [[16, 198], [0, 194]];
  poly(s, M([[0, 86], [6, 80], [106, 80], [110, 84], [110, 106], [28, 106], [28, 168], [62, 178], [66, 187], [90, 187], [95, 172], [102, 176], ...lippe, ...hinten]), mu(s, 'K'));
  poly(s, M([[12, 88], [101, 88], [101, 98], [22, 98], [22, 182], [12, 182]]), mu(s, 'E'), 1.3);
  const [f] = M([[78, 177]]);
  kr(s, f[0], f[1], 10 * k, '#fff', 1.4); kr(s, f[0], f[1], 4.5 * k, '#fff', 1.2);
}
export const RWDR_TEILE = ['Versteifungsring', 'Zugfeder', 'Dichtlippe', 'Dichtkante', 'Schutzlippe'];
/** Ring im Gehäuse. Innen (Öl) ist immer rechts. links = falsch herum eingebaut. */
export function rwdr(o: { as?: boolean; links?: boolean; nummern?: boolean; spur?: 'alt' | 'distanz'; n?: boolean; text?: boolean; d?: string } = {}): S {
  const s = bild('Dichtring auf einer Welle im halben Schnitt');
  const d = o.spur === 'distanz' ? 24 : 0, x = 250 + d;
  fl(s, x + (o.links ? 4 : 24), 590, 80, WY, OEL);
  if (o.links) fl(s, 250, 336, 82, WY, '#fff');
  fl(s, 176, x + 80, 188, WY, '#fff');
  if (o.links) fl(s, 282, 590, 190, WY, OEL);
  welle(s);
  poly(s, [[180, 28], [590, 28], [590, 80], [250, 80], [250, 186], [180, 186]], mu(s, 'A'));
  if (d) ka(s, 250, 274, 80, 186, mu(s, 'E'));
  for (const xk of d ? [180, 250, 274] : [180, 250]) kante(s, xk, 186, WY); // Restspalt unter dem Gehäuse, der Ring deckt seinen Teil ab
  rwdrQ(s, x, 80, 1, { as: o.as, links: o.links });
  if (o.spur) line(s, 330, WY, 330, AX, { stroke: '#b3261e', 'stroke-width': 4 });
  if (o.n) dreh(s, 490);
  if (o.d) mV(s, WY, AX, 160, o.d, 160, true);
  if (o.text !== false) { mitteText(s, 480, 150, 'Öl', { 'font-weight': 600 }); mitteText(s, 112, 150, 'aussen', { 'font-weight': 600 }); }
  if (o.nummern) {
    nr(s, 1, 400, 120, 340, 93); nr(s, 2, 430, 160, 333, 176); nr(s, 3, 450, 205, 345, 193); nr(s, 4, 400, 262, 331, 220);
    if (o.as) nr(s, 5, 190, 262, 262, 214);
  }
  return s;
}
/** Montage: Ring vor dem Wellenende. huelse = mit Montagehülse. */
export function montage(huelse = false): S {
  const s = bild('Montage eines Dichtrings auf eine Welle');
  const yk = 198;
  // Welle mit scharfer Kante und Passfedernut am Ende
  s.append(el('rect', { x: 50, y: yk, width: 300, height: AX - yk, fill: WELLE }));
  bruch(s, 50, yk, AX);
  line(s, 50, yk, 350, yk, { 'stroke-width': 2 }); line(s, 350, yk, 350, AX, { 'stroke-width': 2 });
  ka(s, 236, 324, yk, yk + 26, '#fff');
  s.append(el('rect', { x: 230, y: yk + 26, width: 100, height: 30, fill: WELLE }));
  line(s, 236, yk + 26, 324, yk + 26, { 'stroke-width': 2 });
  mittellinie(s, 34, AX, 610, AX);
  if (huelse) poly(s, [[204, yk - 2], [356, yk - 2], [356, AX], [378, AX], [378, 230], [364, yk - 14], [204, yk - 14]], mu(s, 'B'));
  // Ring mit Deckel
  ka(s, 440, 570, 22, 62, mu(s, 'A'));
  // Ring und Deckel noch ohne Welle: offene Bohrung, Kanten bis zur Achse (Deckel aussen, Ring an Stirnseite, Dichtkante und Rücken)
  const RX = (u: number) => 450 + (110 - u) * 0.97, RY = (v: number) => 62 + (v - 80) * 0.97;
  for (const [xk, yk] of [[440, 62], [570, 62], [RX(110), RY(106)], [RX(80), RY(221)], [RX(0), RY(194)]]) kante(s, xk, yk, AX);
  rwdrQ(s, 450, 62, 0.97, { links: true });
  line(s, 420, 130, 380, 130, { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') });
  return s;
}

// ---------- ruhende Dichtungen ----------
export type Statisch = 'flach' | 'profil' | 'mittel' | 'balg' | 'schneid';
/** Rohrflansch mit Schraube. */
function flansch(art: 'flach' | 'profil' | 'mittel'): S {
  const s = bild('Verschraubter Flansch im halben Schnitt'), g = art === 'flach' ? 8 : art === 'mittel' ? 3 : 0, m = 165;
  fl(s, 430, 560, 24, 306, OEL);
  poly(s, [[130, 90], [362, 90], [384, 24], [430, 24], [430, m - g], [130, m - g]], mu(s, 'A'));
  poly(s, [[130, m + g], [430, m + g], [430, 306], [384, 306], [362, 240], [130, 240]], mu(s, 'B'));
  if (art === 'flach') ka(s, 130, 430, m - g, m + g, mu(s, 'Q'));
  if (art === 'mittel') pfad(s, `M132,${m - 3} H428 q10,-5 10,3 q0,8 -10,3 H132 q-12,5 -12,-3 q0,-8 12,-3z`, '#c8702a');
  if (art === 'profil') { ka(s, 310, 366, m, m + 34, '#fff'); oval(s, 338, m + 17, 24, 17); }
  // Schraube mit Mutter (nicht geschnitten)
  ka(s, 198, 242, 90, 240, '#fff');
  ka(s, 203, 237, 90, 280, TEIL);
  ka(s, 188, 252, 64, 90, TEIL); for (const x of [205, 235]) line(s, x, 64, x, 90);
  ka(s, 188, 252, 240, 266, TEIL); for (const x of [205, 235]) line(s, x, 240, x, 266);
  mittellinie(s, 220, 48, 220, 294); mittellinie(s, 560, 14, 560, 316);
  return s;
}
/** Faltenbalg zwischen Gehäuse und Stange. */
export function balg(): S {
  const s = bild('Schutz über einer beweglichen Stange im Schnitt'), cy = 165;
  ka(s, 70, 580, cy - 18, cy + 18, WELLE);
  for (const q of [-1, 1]) {
    poly(s, [[90, cy + q * 22], [180, cy + q * 22], [180, cy + q * 62], [140, cy + q * 62], [140, cy + q * 120], [90, cy + q * 120]], mu(s, 'A'));
    poly(s, [[440, cy + q * 18], [492, cy + q * 18], [492, cy + q * 52], [440, cy + q * 52]], mu(s, 'B'));
    const p: P[] = [[146, cy + q * 68], [184, cy + q * 68]];
    for (let i = 0; i < 6; i++) p.push([202 + i * 40, cy + q * 108], [222 + i * 40, cy + q * (i === 5 ? 58 : 62)]);
    p.push([446, cy + q * 58], [488, cy + q * 58]);
    for (const [c, w] of [[C.INK, 11], ['#8a95a1', 7.5]] as const) s.append(el('polyline', { points: pkt(p), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round' }));
    ka(s, 152, 170, cy + q * 73.5, cy + q * 83, TEIL); ka(s, 458, 478, cy + q * 63.5, cy + q * 73, TEIL);
  }
  mittellinie(s, 54, cy, 596, cy);
  hub(s, 534, cy + 44, 36);
  return s;
}
/** Rohrverschraubung. schneid = Ring mit Schneide, klemm = langer Klemmkegel mit Wulsten auf weichem Rohr. */
export function verschraubung(art: 'schneid' | 'klemm'): S {
  const s = bild('Rohrverschraubung im halben Schnitt'), ax = 290, Y = (p: P[]): P[] => p.map(([x, r]) => [x, ax - r]);
  fl(s, 50, 600, ax - 60, ax, OEL);
  // Stutzen mit Sechskant, Aussengewinde und Innenkegel
  poly(s, Y([[50, 60], [226, 60], [226, 82], [282, 82], [360, 108], [360, 132], [170, 132], [170, 168], [84, 168], [84, 132], [50, 132]]), mu(s, 'A'));
  line(s, 222, ax - 125, 360, ax - 125);
  // Rohr
  ka(s, 228, 600, ax - 80, ax - 60, mu(s, art === 'schneid' ? 'D' : 'Q'));
  for (const xk of [226, 228]) kante(s, xk, ax - 60, ax); // Bohrungsende im Stutzen und Rohrende: Kante bis zur Achse
  if (art === 'klemm') ka(s, 228, 420, ax - 60, ax - 52, TEIL);
  // Ring
  if (art === 'schneid') poly(s, Y([[296, 74], [302, 80], [404, 80], [404, 88], [378, 114], [366, 109], [300, 87.5]]), mu(s, 'E'));
  else pfad(s, `M288,${ax - 80} q8,9 16,0 h8 q8,9 16,0 h8 q8,9 16,0 H404 v-8 L378,${ax - 114} L366,${ax - 109} L288,${ax - 83.5}z`, mu(s, 'E'));
  // Überwurfmutter
  poly(s, Y([[236, 132], [366, 132], [366, 126], [380, 115], [412, 83], [446, 83], [446, 172], [236, 172]]), mu(s, 'B'));
  mittellinie(s, 30, ax, 620, ax);
  return s;
}
export const statisch = (a: Statisch): S => (a === 'balg' ? balg() : a === 'schneid' ? verschraubung('schneid') : flansch(a));

// ---------- bewegte Berührungsdichtungen ----------
export function stopfbuchse(pfeil = false): S {
  const s = bild('Dichtung an einer Stange im halben Schnitt');
  fl(s, 460, 590, 60, WY, OEL); fl(s, 400, 462, 213, WY, OEL);
  welle(s);
  poly(s, [[236, 150], [410, 150], [410, 212], [470, 212], [470, 30], [420, 30], [396, 96], [236, 104]], mu(s, 'A'));
  for (let i = 0; i < 5; i++) ka(s, 290 + i * 24, 314 + i * 24, 150, WY, mu(s, 'Q'));
  poly(s, [[150, 92], [182, 92], [182, 152], [290, 152], [290, 215], [150, 215]], mu(s, 'B'));
  kraft(s, 92, 130, 146, 130);
  if (pfeil) { hub(s, 520, 262, 46); }
  return s;
}
/** Kolben im Rohr mit verschiedenen Dichtungen in der Nut. */
export function kolben(art: 'ptfe' | 'oring' | 'x', bewegung = false): S {
  const s = bild('Kolben im Zylinderrohr im halben Schnitt');
  fl(s, 60, 230, 70, AX, OEL);
  ka(s, 60, 590, 34, 70, mu(s, 'A'));
  const y1 = art === 'ptfe' ? 150 : 128;
  poly(s, [[230, 76], [298, 76], [298, y1], [362, y1], [362, 76], [430, 76], [430, AX], [230, AX]], mu(s, 'B'));
  fl(s, 299, 361, 71, y1 - 1, '#fff');
  if (art === 'ptfe') { ka(s, 301, 359, 71, 96, mu(s, 'Q')); oval(s, 330, 123, 28, 27); }
  if (art === 'oring') oval(s, 330, 99.5, 29, 28.5);
  if (art === 'x') pfad(s, 'M306,71 Q318,71 322,78 Q330,87 338,78 Q342,71 354,71 Q360,72 358,82 Q345,99 358,118 Q360,127 354,128 Q342,128 338,121 Q330,112 322,121 Q318,128 306,128 Q300,127 302,118 Q315,99 302,82 Q300,72 306,71z', mu(s, 'K'));
  ka(s, 430, 590, 248, AX, WELLE);
  mittellinie(s, 44, AX, 606, AX);
  if (bewegung) hub(s, 510, 272, 46);
  return s;
}
export function manschette(bewegung = false): S {
  const s = bild('Kolben im Zylinderrohr im halben Schnitt');
  fl(s, 60, 340, 70, AX, OEL);
  ka(s, 60, 590, 34, 70, mu(s, 'A'));
  // Stange mit Bund, Zapfen und Schraubenkopf
  ka(s, 232, 270, 252, AX, TEIL); ka(s, 270, 412, 276, AX, WELLE); ka(s, 412, 590, 246, AX, WELLE);
  poly(s, [[342, 77], [412, 77], [412, 276], [342, 276]], mu(s, 'B'));
  poly(s, [[270, 124], [318, 124], [318, 204], [342, 204], [342, 276], [270, 276]], mu(s, 'D'));
  poly(s, [[238, 70], [342, 70], [342, 204], [318, 204], [318, 104], [304, 98], [250, 94], [238, 84]], mu(s, 'K'));
  kr(s, 288, 110, 12, '#fff'); kr(s, 288, 110, 5, '#fff', 1.2);
  mittellinie(s, 44, AX, 606, AX);
  if (bewegung) hub(s, 510, 271, 46);
  return s;
}
/** Nutring, mit oder ohne Abstreifer. Druck von links. */
export function nutring(abstreifer = false, nummern = false, pfeil = true): S {
  const s = bild('Dichtung an einer Stange im halben Schnitt');
  fl(s, 60, 182, 60, WY, OEL); fl(s, 180, 270, 136, WY, OEL);
  welle(s);
  const rechts: P[] = abstreifer ? [[490, 34], [490, 176], [458, 176], [458, 140], [416, 140], [416, 213]] : [[490, 34], [490, 213]];
  poly(s, [[180, 34], ...rechts, [314, 213], [314, 132], [230, 132], [230, 213], [180, 213]], mu(s, 'A'));
  fl(s, 231, 313, 133, WY - 1, OEL);
  poly(s, [[236, 132], [262, 136], [313, 133], [313, 213], [306, WY], [262, 216], [236, WY], [242, 202], [276, 186], [276, 166], [242, 150]], mu(s, 'K'));
  if (abstreifer) poly(s, [[418, 142], [456, 142], [456, 178], [484, 182], [516, WY], [500, WY], [474, 200], [436, 203], [426, 212], [418, 208]], mu(s, 'K'));
  if (nummern) { nr(s, 1, 372, 262, 296, 180); nr(s, 2, 560, 120, 470, 190); }
  if (pfeil) hub(s, 130, 264, 46);
  return s;
}
export const GLEIT_TEILE = ['Stellring', 'Feder', 'Gleitring', 'Gegenring', 'O-Ring'];
export function gleitring(nummern = false, pfeil = true): S {
  const s = bild('Dichtung an einer Welle im halben Schnitt');
  fl(s, 60, 356, 92, WY, OEL);
  welle(s);
  poly(s, [[60, 34], [570, 34], [570, 212], [430, 212], [430, 144], [356, 144], [356, 92], [60, 92]], mu(s, 'A'));
  fl(s, 357, 429, 145, WY - 1, '#fff');
  ka(s, 120, 158, 172, WY, mu(s, 'L')); ka(s, 133, 145, 166, WY, TEIL);
  for (let i = 0; i < 4; i++) kr(s, 171 + i * 25, 206, 11, TEIL);
  ka(s, 258, 270, 178, 217, TEIL);
  poly(s, [[272, 160], [306, 160], [352, 176], [352, 214], [308, 214], [308, 194], [272, 194]], mu(s, 'B'));
  fl(s, 273, 307, 195, WY - 1, OEL); kr(s, 290, 207, 12.5, mu(s, 'K'));
  poly(s, [[352, 172], [372, 168], [428, 168], [428, 214], [352, 214]], mu(s, 'E'));
  kr(s, 398, 156, 12, mu(s, 'K'));
  line(s, 352, 176, 352, 214, { 'stroke-width': 3.5 });
  if (pfeil) dreh(s, 536);
  if (nummern) { nr(s, 1, 96, 130, 128, 182); nr(s, 2, 186, 130, 196, 202); nr(s, 3, 290, 120, 314, 182); nr(s, 4, 470, 262, 410, 196); nr(s, 5, 470, 110, 402, 153); }
  return s;
}

// ---------- berührungslose Dichtungen ----------
/** Labyrinth: stehender Teil oben, drehender Teil auf der Welle. f bildet (u 0..110, v 0 = Welle nach oben) auf das Blatt ab. */
function laby(s: S, f: (u: number, v: number) => P, vTop: number, u0 = 0) {
  const M = (p: P[]) => p.map(([u, v]) => f(u, v));
  fl(s, Math.min(f(8, 0)[0], f(96, 0)[0]), Math.max(f(8, 0)[0], f(96, 0)[0]), f(0, 94)[1], f(0, 8)[1], FETT);
  poly(s, M([[8, vTop], [44, vTop], [44, 124], [110, 112], [110, 95], [28, 95], [28, 78], [84, 78], [84, 69], [28, 69], [28, 51], [84, 51], [84, 42], [28, 42], [28, 15], [8, 15]]), mu(s, 'D'));
  poly(s, M([[u0, 0], [u0, 11], [90, 11], [90, 29], [34, 29], [34, 37], [90, 37], [90, 56], [34, 56], [34, 64], [90, 64], [90, 83], [34, 83], [34, 90], [110, 90], [110, 0]]), mu(s, 'B'));
}
export type Los = 'spalt' | 'rille' | 'lamellen' | 'labyrinth';
export function los(art: Los): S {
  const s = bild('Lagerstelle mit Dichtung im halben Schnitt');
  welle(s);
  ka(s, art === 'lamellen' ? 150 : 340, 590, 30, 96, mu(s, 'A'));
  lager(s, 344, 440, 96, WY);
  bund(s, 440, 590, 192, WY);
  if (art === 'spalt' || art === 'rille') {
    fl(s, 318, 344, 120, WY - 1, FETT); fl(s, 170, 320, 206, WY - 1, FETT);
    const u = art === 'spalt' ? 'L170,213' : 'L302,213 a14,14 0 0 0 -28,0 h-14 a14,14 0 0 0 -28,0 h-14 a14,14 0 0 0 -28,0 L170,213';
    if (art === 'rille') for (const x of [288, 246, 204]) s.append(el('path', { d: `M${x - 14},214 a14,14 0 0 1 28,0z`, fill: FETT }));
    pfad(s, `M264,30 H340 V96 H343 V120 H318 V213 ${u} V180 Q172,164 200,158 Q262,150 264,120z`, mu(s, 'D'));
  }
  if (art === 'lamellen') {
    for (let i = 0; i < 4; i++) {
      const x = 300 - i * 40;
      if (i < 1) fl(s, x - 30, 344, 104, WY - 1, FETT);
      poly(s, [[x - 4, 96], [x + 40, 96], [x + 40, 104], [x + 6, 104], [x + 6, 206], [x - 4, 206]], mu(s, 'D'));
      poly(s, [[x + 16, 112], [x + 26, 112], [x + 26, 212], [x + 40, 212], [x + 40, WY], [x + 16, WY]], mu(s, 'B'));
    }
  }
  if (art === 'labyrinth') laby(s, (u, v) => [352.8 - u * 1.6, WY - v * 1.22], 156, 5.5);
  return s;
}
export const STROEMUNG_TEILE = ['Labyrinthkolben', 'Zylinderwand', 'Drosselstelle', 'Volumenkammer', 'Wirbel'];
/** Labyrinth als Strömungsdichtung, gross. h = Spalt, stufen = Anzahl Kammern. */
export function stroemung(o: { nummern?: boolean; masse?: boolean; stufen?: number; weit?: boolean } = {}): S {
  const s = bild('Kolben mit Kammern neben einer glatten Wand im Schnitt', 340);
  const n = o.stufen ?? 3, yw = 90, h = o.weit ? 34 : 18, yk = yw + h, yg = yk + 100, x0 = 60, x1 = 560, w = (x1 - x0 - 30) / n;
  fl(s, x0, x1, yw, yg, '#fbe6cb');
  ka(s, x0, x1, 34, yw, mu(s, 'A'));
  let d = `M${x0},300 V${yk}`;
  for (let i = 0; i < n; i++) {
    const a = x0 + 30 + i * w, b = a + w - 30;
    d += ` H${a} L${a + w * 0.16},${yg} H${b - w * 0.16} L${b},${yk}`;
  }
  pfad(s, `${d} H${x1} V300z`, mu(s, 'B'));
  // Strömung: eng im Spalt, weiter in der Kammer
  for (const [k, t] of [[0.3, 10], [0.62, 26]] as const) {
    let q = `M${x0 - 30},${yw + h * k} H${x0 + 24}`;
    for (let i = 0; i < n; i++) { const a = x0 + 30 + i * w, b = a + w - 30; q += ` Q${(a + b) / 2},${yw + h * k + t * 2} ${b},${yw + h * k}`; if (i < n - 1) q += ` H${b + 30}`; }
    s.append(el('path', { d: `${q} H${x1 + (t > 20 ? 14 : 34)}`, fill: 'none', stroke: C.V, 'stroke-width': 2.2, 'marker-end': ref(s, 'V') }));
  }
  for (let i = o.masse ? 1 : 0; i < n; i++) {
    const m = x0 + 30 + i * w + (w - 30) / 2;
    const r = Math.min(26, w * 0.17);
    s.append(el('path', { d: `M${m + r},${yk + 62} A${r},18 0 1 1 ${m},${yk + 44} q${r * 0.62},2 ${r * 0.5},18 q-2,12 -${r * 0.55},10`, fill: 'none', stroke: C.V, 'stroke-width': 2, 'marker-end': ref(s, 'V') }));
  }
  if (o.nummern) {
    const a = x0 + 30, b = a + w - 30;
    nr(s, 1, 190, 322, 250, 270); nr(s, 2, 320, 18, 320, 62); nr(s, 3, 500, 18, b + w + 15, yw + h / 2); nr(s, 4, 60 + 330, 322, a + w + 28, yk + 26); nr(s, 5, 580, 322, a + 2 * w + (w - 30) / 2 + 22, yk + 66);
  }
  if (o.masse) {
    line(s, x1 - 12, yw, 604, yw); line(s, x1, yk, 604, yk);
    line(s, 596, yw - 24, 596, yw, { 'marker-end': ref(s, 'D') }); line(s, 596, yk + 24, 596, yk, { 'marker-end': ref(s, 'D') });
    text(s, 606, yk + 24, 'h', { fill: C.L, 'font-weight': 600 });
    const a = x0 + 30 + (w - 30) / 2;
    line(s, a + 8, yk, a + 8, yg, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    text(s, a - 12, yk + 72, 's', { fill: C.L, 'font-weight': 600 });
  }
  return s;
}
/** Spitze zwischen zwei runden Rillen auf der Welle, darüber eine Kammer im Gehäuse. */
export function spritzkante(tropfen = false): S {
  const s = bild('Abdichtung an einer drehenden Welle im halben Schnitt');
  pfad(s, `M110,${WY + 22} H204 V${WY} H270 a28,24 0 0 0 56,0 a28,24 0 0 0 56,0 H560 V${AX} H110z`, WELLE, { stroke: 'none' });
  pfad(s, `M110,${WY + 22} H204 V${WY} H270 a28,24 0 0 0 56,0 a28,24 0 0 0 56,0 H560`, 'none', { 'stroke-width': 2 });
  bruch(s, 110, WY + 22, AX); bruch(s, 560, WY, AX);
  for (const x of [204, 270, 326, 382]) line(s, x, WY, x, AX, { 'stroke-width': 1.4 });
  mittellinie(s, 90, AX, 580, AX);
  pfad(s, `M340,30 H430 V212 H382 V166 Q382,140 356,140 H296 Q270,140 270,166 V212 H226 V130 Q228,108 262,100 Q338,92 340,60z`, mu(s, 'A'));
  for (const xk of [226, 270, 382, 430]) kante(s, xk, 212, WY); // Restspalt zwischen Gehäuse und Welle
  mitteText(s, 510, 150, 'innen', { 'font-weight': 600 }); mitteText(s, 130, 150, 'aussen', { 'font-weight': 600 });
  dreh(s, 490);
  if (tropfen) {
    for (const [x, y] of [[326, 198], [314, 182], [339, 184], [304, 166], [350, 168]]) s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.V }));
    for (const k of [-1, 1]) line(s, 326 + k * 8, 208, 326 + k * 34, 156, { stroke: C.V, 'stroke-width': 2, 'marker-end': ref(s, 'V') });
    fl(s, 384, 462, 213, 219, C.V);
  }
  return s;
}
/** Schraubenförmige Rille in der Gehäusebohrung, Welle ganz gezeichnet. */
export function gewinderille(foerdern = false): S {
  const s = bild('Abdichtung an einer drehenden Welle im Schnitt', 360), yo = 110, yu = 250, cy = 180, xs = [232, 278, 324];
  pfad(s, `M150,${yo} H540 q9,35 0,70 q-9,35 0,70 H150z`, WELLE, { 'stroke-width': 2 });
  const R = 13;
  pfad(s, `M330,20 H420 V${yo - 6} ` + [...xs].reverse().map((x) => `H${x + R} a${R},${R} 0 0 0 ${-2 * R},0`).join(' ') + ` H196 V72 Q200,52 250,50 Q328,48 330,20z`, mu(s, 'A'));
  pfad(s, `M330,340 H420 V${yu + 6} ` + [...xs].reverse().map((x) => `H${x + 23 + R} a${R},${R} 0 0 1 ${-2 * R},0`).join(' ') + ` H196 V288 Q200,308 250,310 Q328,312 330,340z`, mu(s, 'A'));
  for (const x of xs) for (const k of [-R, R]) line(s, x + k, yo, x + k + 23, yu, { 'stroke-dasharray': '12 6' });
  for (const xk of [196, 420]) { kante(s, xk, yo - 6, yo); kante(s, xk, yu, yu + 6); } // Restspalt an den Stirnseiten
  mittellinie(s, 130, cy, 570, cy);
  s.append(el('path', { d: `M500,${yu + 2} C478,${yu + 18} 452,${yu - 10} 456,${cy + 18}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }));
  mitteText(s, 510, 70, 'innen', { 'font-weight': 600 }); mitteText(s, 100, 70, 'aussen', { 'font-weight': 600 });
  if (foerdern) line(s, 222, cy - 24, 380, cy - 24, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  return s;
}

// ---------- weitere Dichtungen (Aufgabe 4.10.11) ----------
export function filzring(): S {
  const s = bild('Dichtring in einer Nut, vor und nach dem Einbau');
  ka(s, 100, 138, 140, WY + 16, mu(s, 'Q'));
  line(s, 100, WY + 16, 100, AX); line(s, 138, WY + 16, 138, AX); mittellinie(s, 80, AX, 160, AX);
  mitteText(s, 120, 118, 'vor dem Einbau');
  welle(s, 230, 590);
  poly(s, [[400, 30], [490, 30], [490, 212], [440, 212], [424, 130], [366, 130], [350, 212], [310, 212], [310, 120], [400, 100]], mu(s, 'A'));
  poly(s, [[424, 131], [366, 131], [349, WY], [441, WY]], mu(s, 'Q'));
  dreh(s, 540);
  return s;
}
export function membrane(): S {
  const s = bild('Dichtung zwischen zwei Räumen im Schnitt');
  const d = 'M60,150 H140 C180,150 186,186 220,186 H420 C454,186 460,150 500,150 H580';
  for (const [c, w] of [[C.INK, 13], ['#8a95a1', 9]] as const) s.append(el('path', { d, fill: 'none', stroke: c, 'stroke-width': w }));
  for (const x of [60, 500]) {
    ka(s, x, x + 80, 104, 143, mu(s, 'A')); ka(s, x, x + 80, 157, 196, mu(s, 'B'));
    ka(s, x + 32, x + 48, 94, 206, TEIL); ka(s, x + 24, x + 56, 86, 104, TEIL); ka(s, x + 24, x + 56, 196, 212, TEIL);
  }
  poly(s, [[216, 166], [424, 166], [414, 179], [226, 179]], mu(s, 'D')); poly(s, [[226, 193], [414, 193], [424, 206], [216, 206]], mu(s, 'D'));
  ka(s, 300, 340, 206, 310, WELLE); ka(s, 309, 331, 128, 206, WELLE); ka(s, 292, 348, 144, 166, TEIL); line(s, 308, 144, 308, 166); line(s, 332, 144, 332, 166);
  mittellinie(s, 320, 112, 320, 322);
  for (const k of [-1, 1]) line(s, 400, 262, 400, 262 + k * 34, { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') });
  return s;
}
export type Elf = 'filz' | 'membrane' | 'flach' | 'klemm' | 'x' | 'balg' | 'nutring';
export const elf = (a: Elf): S => ({ filz: filzring, membrane, flach: () => flansch('flach'), klemm: () => verschraubung('klemm'), x: () => kolben('x'), balg, nutring: () => nutring() })[a]();

// ---------- Lagerungen im Zusammenbau ----------
/** Deckel mit Dichtring, O-Ring und Lager. vring = zusätzlicher Ring aussen auf der Welle (Position 4). */
export function lagerstelle(o: { vring?: boolean; nummer?: boolean; text?: boolean } = {}): S {
  const s = bild('Lagerstelle mit Dichtungen im halben Schnitt'), w = 226;
  welle(s, 60, 590, w);
  fl(s, 330, 412, 142, w - 1, OEL);
  ka(s, 290, 590, 30, 112, mu(s, 'A'));
  ka(s, 318, 366, 88, 112, '#fff'); oval(s, 342, 100.5, 19, 12.5);
  poly(s, [[224, 30], [290, 30], [290, 112], [412, 112], [412, 142], [306, 142], [306, 219], [224, 219]], mu(s, 'D'));
  for (const xk of [224, 306]) kante(s, xk, 219, w); // Restspalt zwischen Deckel und Welle
  rwdrQ(s, 306, 142, 0.6);
  lager(s, 412, 488, 112, w);
  fl(s, 489, 590, 113, 201, OEL); bund(s, 488, 590, 202, w);
  // Schraube
  ka(s, 190, 224, 46, 84, TEIL); ka(s, 224, 330, 56, 74, TEIL); poly(s, [[330, 60], [344, 60], [351, 65], [344, 70], [330, 70]], '#fff', 1.2); line(s, 262, 59, 330, 59); line(s, 262, 71, 330, 71); mittellinie(s, 178, 65, 364, 65);
  if (o.vring) poly(s, [[128, w], [148, 184], [184, 184], [200, 214], [214, 172], [223, 170], [221, w]], mu(s, 'Q'));
  if (o.nummer) nr(s, 4, 110, 140, 164, 200);
  if (o.text) { mitteText(s, 540, 165, 'innen', { 'font-weight': 600 }); mitteText(s, 92, o.nummer ? 90 : 120, 'aussen', { 'font-weight': 600 }); }
  return s;
}
/** Spindellagerung mit drei Dichtungen (Positionen 1 bis 3) und zwei gleichen Lagern. */
export function spindel(): S {
  const s = bild('Wellenlagerung mit drei Dichtungen im halben Schnitt', 350), w = 250;
  welle(s, 50, 608, w, 318);
  fl(s, 180, 252, 168, w - 1, OEL); fl(s, 312, 404, 150, w, '#fff');
  ka(s, 160, 472, 40, 150, mu(s, 'A'));
  ka(s, 186, 238, 120, 150, '#fff'); oval(s, 212, 135, 21, 15.5);
  poly(s, [[100, 40], [160, 40], [160, 150], [252, 150], [252, 168], [170, 168], [170, 243], [100, 243]], mu(s, 'D'));
  rwdrQ(s, 170, 168, 0.583);
  lager(s, 252, 316, 150, w); lager(s, 400, 464, 150, w);
  ka(s, 316, 400, 150, 166, mu(s, 'E')); ka(s, 316, 400, 234, w, mu(s, 'E'));
  laby(s, (u, v) => [464 + u, w - v], 210);
  ka(s, 574, 594, 226, w, TEIL);
  ka(s, 66, 100, 64, 102, TEIL); ka(s, 100, 216, 74, 92, TEIL); poly(s, [[216, 78], [230, 78], [237, 83], [230, 88], [216, 88]], '#fff', 1.2); for (const y of [77, 89]) line(s, 150, y, 216, y); mittellinie(s, 54, 83, 250, 83);
  nr(s, 1, 60, 200, 176, 206); nr(s, 2, 60, 142, 202, 138); nr(s, 3, 610, 120, 564, 190);
  mV(s, w, 318, 130, '⌀30', 130, true);
  return s;
}

// ---------- vereinfachte Darstellung ----------
export type Sinn = 'kreuzL' | 'kreuzR' | 'linieL' | 'linieR' | 'laby' | 'pack';
function sinnbild(s: S, x: number, y: number, a: number, art: Sinn) {
  ka(s, x, x + a, y, y + a, '#fff'); ka(s, x, x + a, y + a, y + a + 34, '#fff');
  mittellinie(s, x - 14, y + a + 34, x + a + 14, y + a + 34);
  const L = (u1: number, v1: number, u2: number, v2: number, o: Record<string, string | number> = {}) => line(s, x + u1 * a, y + v1 * a, x + u2 * a, y + v2 * a, { 'stroke-width': 2, ...o });
  if (art === 'kreuzL' || art === 'kreuzR') {
    const q = art === 'kreuzL' ? [0.8, 0.2] : [0.2, 0.8];
    L(q[1], 0.2, q[0], 0.8); L(q[0], 0.2, q[1], 0.8, { 'marker-end': ref(s, 'D') });
  } else if (art === 'linieL' || art === 'linieR') {
    const q = art === 'linieL' ? [0.8, 0.2] : [0.2, 0.8];
    L(q[0], 0.2, q[1], 0.2); L(q[0], 0.2, q[1], 0.8);
  } else if (art === 'laby') { L(0.1, 0.14, 0.9, 0.14); L(0.5, 0.14, 0.5, 0.58); L(0.1, 0.42, 0.1, 0.88); L(0.1, 0.88, 0.9, 0.88); L(0.9, 0.42, 0.9, 0.88); } else {
    L(0.12, 0.3, 0.36, 0.5); L(0.12, 0.7, 0.36, 0.5); L(0.36, 0.5, 0.88, 0.5); L(0.62, 0.3, 0.88, 0.5); L(0.62, 0.7, 0.88, 0.5);
  }
}
/** Oben vier Dichtungen 1 bis 4, unten vier Sinnbilder a bis d in der Reihenfolge r. */
export function sinnTafel(r: Sinn[]): S {
  const s = bild('Vier Dichtungen und vier vereinfachte Darstellungen', 400);
  for (let i = 0; i < 4; i++) {
    const x = 8 + i * 157;
    s.append(el('rect', { x, y: 8, width: 151, height: 186, fill: 'none', stroke: '#c3cad3' }), el('rect', { x, y: 204, width: 151, height: 188, fill: 'none', stroke: '#c3cad3' }));
    text(s, x + 8, 32, String(i + 1), { 'font-weight': 600 }); text(s, x + 8, 230, 'abcd'[i], { 'font-weight': 600 });
    const wl = (y: number) => { ka(s, x + 26, x + 136, y, 180, WELLE); mittellinie(s, x + 12, 180, x + 146, 180); };
    if (i === 0 || i === 1) { wl(138); rwdrQ(s, x + 44, 46, 0.65, { links: i === 0 }); }
    if (i === 2) {
      wl(138);
      const y1 = 84, y2 = 138, ym = 111;
      for (let k = 0; k < 4; k++) { const a = x + 34 + k * 22; poly(s, [[a, y1], [a + 19, y1], [a + 29, ym], [a + 19, y2], [a, y2], k ? [a + 10, ym] : [a, ym]], mu(s, 'K')); }
      poly(s, [[x + 122, y1], [x + 134, y1], [x + 134, y2], [x + 122, y2], [x + 132, ym]], mu(s, 'E'));
    }
    if (i === 3) {
      wl(150);
      poly(s, [[x + 30, 62], [x + 130, 62], [x + 130, 92], [x + 114, 92], [x + 114, 128], [x + 98, 128], [x + 98, 92], [x + 66, 92], [x + 66, 128], [x + 50, 128], [x + 50, 92], [x + 30, 92]], mu(s, 'D'));
      poly(s, [[x + 26, 150], [x + 26, 98], [x + 44, 98], [x + 44, 134], [x + 72, 134], [x + 72, 98], [x + 92, 98], [x + 92, 134], [x + 120, 134], [x + 120, 98], [x + 136, 98], [x + 136, 150]], mu(s, 'B'));
    }
    sinnbild(s, x + 30, 244, 92, r[i]);
  }
  return s;
}

// ---------- O-Ring-Nuten mit Massen ----------
/** Nut im Gehäuse, Achse innen (Aufgabe 4.10.9). */
export function nutInnen(o: { d: string; D?: string; b?: string; r?: string; f?: string; ring?: boolean }): S {
  const s = bild('Nut im Gehäuse über einer Achse im halben Schnitt', 350);
  const y1 = 92, y2 = 196, xa = 250, xb = 400, ya = 318;
  // Ohne Achse ist die Bohrung offen: Kante an jeder Stirnseite und an jeder Nutflanke als breite Volllinie bis zur Mittellinie (TB S. 74)
  if (o.ring) { ka(s, 70, 590, y2 + 4, ya, WELLE); } else for (const x of [70, xa, xb, 590]) line(s, x, y2, x, ya, { 'stroke-width': 2 });
  pfad(s, `M70,24 H590 V${y2} H${xb + 5} L${xb},${y2 - 5} V${y1 + 18} q0,-18 -18,-18 H${xa + 18} q-18,0 -18,18 V${y2 - 5} L${xa - 5},${y2} H70z`, mu(s, 'A'), { 'stroke-width': 2 });
  if (o.ring) oval(s, (xa + xb) / 2, (y1 + y2 + 4) / 2, 62, (y2 + 4 - y1) / 2);
  mittellinie(s, 50, ya, 612, ya);
  mV(s, y2 + (o.ring ? 4 : 0), ya, 560, o.d, 560, true, 262);
  if (!o.ring) {
    mV(s, y1, ya, 212, o.D ?? 'D = ?', xa + 18, true, 262);
    mH(s, xa, xb, 250, o.b ?? 'b = ?', y2);
  } else mitteText(s, (xa + xb) / 2, 262, `D = ${o.D},  ${o.b}`, { fill: C.L, 'font-weight': 600 });
  const zeig = (x: number, y: number, tx: number, ty: number, t: string) => {
    line(s, x, y, tx, ty, { 'marker-end': ref(s, 'D') });
    s.append(el('rect', { x: x - 2, y: y - 24, width: t.replace('_', '').length * 9.6 + 8, height: 29, fill: '#fff' }));
    text(s, x + 3, y - 2, t, { fill: C.L, 'font-weight': 600 });
  };
  zeig(436, 66, xb - 5, y1 + 5, o.r ?? 'r_1 = ?');
  zeig(436, 164, xb + 3, y2 - 3, o.f ?? 'f = ?');
  return s;
}
/** Nut im Kolben, Ring dichtet aussen gegen die Bohrung. */
export function nutAussen(o: { D: string; d3: string; h: string }): S {
  const s = bild('O-Ring in einer Nut am Kolben im halben Schnitt', 350);
  const yb = 84, yn = 166, xa = 270, xb = 390, ax = 318;
  ka(s, 60, 590, 26, yb, mu(s, 'A'));
  pfad(s, `M200,${yb + 6} H${xa} V${yn - 8} q0,8 8,8 H${xb - 8} q8,0 8,-8 V${yb + 6} H460 V${ax} H200z`, mu(s, 'B'));
  fl(s, xa + 1, xb - 1, yb + 1, yb + 8, '#fff');
  oval(s, (xa + xb) / 2, (yb + yn) / 2, 50, (yn - yb) / 2);
  mittellinie(s, 40, ax, 610, ax);
  mV(s, yb, ax, 130, o.D, 198, true, 220);
  s.append(el('rect', { x: 219, y: 206, width: 25, height: 78, fill: '#fff' }));
  mV(s, yn, ax, 246, o.d3, xa + 12, true, 244);
  line(s, xb, yn, 534, yn); line(s, 520, yb, 520, yn, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  text(s, 530, 132, o.h, { fill: C.L, 'font-weight': 600 });
  return s;
}
/** Zwei Nuten: links neuer Ring, rechts gequollener Ring. */
export function quellen(): S {
  const s = bild('O-Ring in der Nut, neu und nach zwei Wochen');
  [20, 330].forEach((x, i) => {
    const a = x + 100, b = x + 190;
    pfad(s, `M${x},54 H${x + 290} V160 H${b} V88 H${a} V160 H${x}z`, mu(s, 'A')); ka(s, x, x + 290, 168, 240, mu(s, 'B'));
    fl(s, x + 1, x + 289, 161, 167, OEL);
    if (!i) oval(s, x + 145, 128, 36, 40);
    else pfad(s, `M${a},88 H${b} V160 q4,2 22,3 q4,3 0,4 H${a - 22} q-4,-2 0,-4 q18,-1 22,-3z`, mu(s, 'K'));
  });
  mitteText(s, 165, 284, 'neu'); mitteText(s, 475, 284, 'nach zwei Wochen');
  return s;
}
/** Vier Ringe mit Kurzzeichen. */
export function ringe(t: string[]): S {
  const s = bild('Dichtringe mit Kurzzeichen', 220);
  const F = ['#c9a14a', '#3c434c', '#5f6b78', '#8a5a44'];
  t.forEach((x, i) => {
    const cx = 85 + i * 157;
    for (const [c, w] of [[C.INK, 22], [F[i], 18], ['#ffffff55', 4]] as const) s.append(el('ellipse', { cx, cy: 88, rx: 50, ry: 46, fill: 'none', stroke: c, 'stroke-width': w }));
    mitteText(s, cx, 184, x, { 'font-weight': 600 });
  });
  return s;
}

// ---------- Übersicht ----------
export const GRUPPEN: Record<string, [string, string]> = {
  'ruhend (statisch)': ['Flachdichtung, Profildichtung,', 'Dichtungsmittel'],
  'bewegt, längs': ['Kolbenring, Stopfbuchse,', 'Faltenbalg'],
  'bewegt, drehend': ['Radial-Wellendichtring,', 'Stopfbuchse, V-Ring'],
  berührungslos: ['Labyrinthdichtung,', 'Spalt- und Rillendichtung'],
};
/** Mit frage: nur das Fragezeichen, alle Namen und Überschriften fehlen (sonst bleibt nur ein Name übrig). */
export function uebersicht(frage?: string): S {
  const s = bild('Einteilung der Dichtungen', 400);
  Object.entries(GRUPPEN).forEach(([g, z], i) => {
    const y = 40 + i * 78 + (i === 3 ? 38 : 0), q = g === frage;
    s.append(el('rect', { x: 14, y, width: 214, height: 60, rx: 6, fill: q ? '#fff3cd' : frage ? '#eef1f5' : i === 3 ? '#e3efdf' : '#dde9f6', stroke: C.INK, 'stroke-width': 1.5 }));
    if (q || !frage) mitteText(s, 121, y + 37, q ? '?' : g, { 'font-weight': 600 });
    line(s, 228, y + 30, 246, y + 30);
    z.forEach((t, k) => text(s, 256, y + 25 + k * 27, t));
  });
  if (!frage) { text(s, 14, 26, 'mit Berührung', { fill: C.GRAU }); text(s, 14, 299, 'ohne Berührung', { fill: C.GRAU }); }
  return s;
}

// ---------- Rechnen ----------
/** Druckbehälter mit Deckel. D = Durchmesser am O-Ring. */
export function deckel(D: string, kraftpfeil = false): S {
  const s = bild('Druckbehälter mit verschraubtem Deckel im Schnitt', 360);
  fl(s, 170, 470, 130, 330, OEL);
  for (const q of [-1, 1]) {
    const X = (x: number) => 320 + q * x;
    poly(s, [[X(150), 130], [X(166), 130], [X(166), 158], [X(196), 158], [X(196), 130], [X(266), 130], [X(266), 190], [X(190), 190], [X(190), 330], [X(150), 330]], mu(s, 'A'));
  }
  ka(s, 54, 586, 80, 130, mu(s, 'D'));
  for (const q of [-1, 1]) {
    const x = 320 + q * 232;
    oval(s, 320 + q * 181, 144, 12, 14.5);
    ka(s, x - 10, x + 10, 80, 206, TEIL); ka(s, x - 20, x + 20, 62, 80, TEIL); ka(s, x - 20, x + 20, 190, 208, TEIL); mittellinie(s, x, 50, x, 224);
  }
  for (let i = 0; i < 5; i++) line(s, 200 + i * 60, 182, 200 + i * 60, 138, { stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') });
  mitteText(s, 350, 212, 'p', { fill: C.V, 'font-weight': 600 });
  mittellinie(s, 320, 30, 320, 345);
  for (const x of [139, 501]) line(s, x, 160, x, 300);
  line(s, 139, 292, 501, 292, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  s.append(el('rect', { x: 226, y: 262, width: 84, height: 27, fill: OEL })); mitteText(s, 268, 282, D, { fill: C.L, 'font-weight': 600 });
  if (kraftpfeil) kraft(s, 320, 78, 320, 22, 'F', 334, 44, { 'font-size': FS });
  return s;
}
/** Gleiche Schraubenkraft, links breite Auflage, rechts schmale. */
export function pressung(b1: string, b2: string): S {
  const s = bild('Zwei Dichtungen mit gleicher Kraft, verschieden breit', 350);
  ([[20, 120, b1], [340, 30, b2]] as const).forEach(([x, b, t], i) => {
    const m = x + 140;
    kraft(s, m, 34, m, 84, 'F', m + 14, 60, { 'font-size': FS });
    ka(s, x, x + 280, 88, 140, mu(s, 'A')); ka(s, x, x + 280, 168, 220, mu(s, 'B'));
    if (i) oval(s, m, 154, b / 2 + 6, 14); else ka(s, m - b / 2, m + b / 2, 140, 168, mu(s, 'Q'));
    mH(s, m - b / 2, m + b / 2, 250, t, 170, true);
    mitteText(s, m, 318, i ? 'Profildichtung' : 'Flachdichtung');
  });
  return s;
}

// ---------- Schnellverschlusskupplung ----------
export const KUPPLUNG_TEILE = ['Druckfeder', 'Kugel', 'O-Ring'];
/** Zwei Hälften mit federbelasteten Ventilen. zu = gekuppelt. fluss = Ölweg einzeichnen. */
export function schnell(zu: boolean, o: { nummern?: boolean; fluss?: boolean } = {}): S {
  const s = bild('Schlauchkupplung mit zwei Ventilen im Schnitt', 350), cy = 175, dl = zu ? 78 : 20, dr = zu ? 78 : 164, v = zu ? 18 : 0;
  const both = (p: P[], dx: number, fill: string) => { for (const q of [-1, 1]) poly(s, p.map(([x, r]) => [x + dx, cy + q * r]), fill); };
  const oel = (p: P[], dx: number) => s.append(el('polygon', { points: pkt([...p.map(([x, r]) => [x + dx, cy - r] as P), ...[...p].reverse().map(([x, r]) => [x + dx, cy + r] as P)]), fill: OEL }));
  oel([[30, 24], [60, 24], [60, 44], [190, 44], [212, 26], [zu ? 242 : 212, 26]], dl);
  oel([[zu ? 242 : 272, 26], [272, 26], [294, 44], [424, 44], [424, 24], [454, 24]], dr);
  // linker Körper mit Aufnahme, Nut für den O-Ring und Bohrung für die Kugeln
  both([[30, 24], [60, 24], [60, 44], [190, 44], [212, 26], [240, 26], [240, 63], [284, 63], [284, 82], [308, 82], [308, 63], [324, 63], [324, 91], [80, 91], [80, 60], [30, 60]], dl, mu(s, 'A'));
  // rechter Körper mit Zapfen und Rille für die Kugeln
  both([[242, 26], [272, 26], [294, 44], [424, 44], [424, 24], [454, 24], [454, 60], [420, 60], [420, 91], [330, 91], [330, 62], [280, 62], [272, 55], [256, 55], [248, 62], [242, 62]], dr, mu(s, 'B'));
  // Kugeln, Schiebehülse, O-Ring
  for (const q of [-1, 1]) {
    fl(s, 251 + dl, 277 + dl, Math.min(cy + q * 64, cy + q * 90), Math.max(cy + q * 64, cy + q * 90), '#fff');
    for (const x of [250, 278]) line(s, x + dl, cy + q * 63, x + dl, cy + q * 91, { 'stroke-width': 1.6 });
    kr(s, 264 + dl, cy + q * (zu ? 75 : 79), 14, '#f4f6f9');
    if (zu) fl(s, 285 + dl, 307 + dl, Math.min(cy + q * 62.5, cy + q * 81), Math.max(cy + q * 62.5, cy + q * 81), '#fff');
    oval(s, 296 + dl, cy + q * (zu ? 72 : 70), 11.5, 10.5);
  }
  both([[zu ? 206 : 160, 92], [zu ? 322 : 276, 92], [zu ? 322 : 276, 112], [zu ? 206 : 160, 112]], dl, mu(s, 'E'));
  // Bohrungskanten (TB S. 74): An jeder Stirnseite und jedem Absatz der Bohrung eine Volllinie quer über die Öffnung.
  // Vor den Ventilen zeichnen: Ventilkegel und Zapfen decken sie ab, wo sie in der Bohrung stecken.
  const kanten = (k: P[], dx: number) => { for (const [x, r] of k) line(s, x + dx, cy - r, x + dx, cy + r, { 'stroke-width': 1.6 }); };
  kanten([[30, 24], [60, 44], [190, 44], [212, 26], [240, 26]], dl);
  kanten([[242, 26], [272, 26], [294, 44], [424, 44], [454, 24]], dr);
  // Ventile: Kegel mit Zapfen, dahinter die Feder
  const ventil = (dx: number, sp: number, ve: number) => {
    const X = (x: number) => (sp > 0 ? x : 484 - x) + dx - sp * ve;
    poly(s, [[X(176), cy - 36], [X(199), cy - 36], [X(211), cy - 26], [X(222), cy - 8], [X(260), cy - 8], [X(260), cy + 8], [X(222), cy + 8], [X(211), cy + 26], [X(199), cy + 36], [X(176), cy + 36]], TEIL);
    const a = (sp > 0 ? 62 : 422) + dx, b = X(176), p: P[] = [];
    for (let i = 0; i <= 10; i++) p.push([a + ((b - a) * i) / 10, cy + (i % 2 ? 26 : -26)]);
    s.append(el('polyline', { points: pkt(p), fill: 'none', stroke: C.INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  };
  ventil(dl, 1, v); ventil(dr, -1, v);
  mittellinie(s, 34, cy, 626, cy);
  if (o.fluss && zu) for (const q of [-1, 1]) {
    const y = (r: number) => cy + q * r;
    s.append(el('path', { d: `M${70},${y(10)} C120,${y(14)} 150,${y(40)} 200,${y(40)} H255 C276,${y(38)} 282,${y(18)} 304,${y(17)} H336 C358,${y(18)} 364,${y(38)} 385,${y(40)} H440 C490,${y(40)} 520,${y(14)} 582,${y(10)}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }));
  }
  if (o.nummern) {
    nr(s, 1, 60 + dl, 326, 118 + dl, cy + 22); nr(s, 2, 264 + dl, 26, 264 + dl, cy - 80); nr(s, 3, 345 + dl, 326, 298 + dl, cy + 72);
  }
  return s;
}
