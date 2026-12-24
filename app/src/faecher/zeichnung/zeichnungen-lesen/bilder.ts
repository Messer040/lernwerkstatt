// Bilder für «Zeichnungen lesen» (Paket P37). Eigene Bauteile im weissen Normstil, nach der Art der
// Zeichnungsbeispiele im Normen-Auszug Kap. 8 (Welle, Bohrvorrichtung, Schwenkhebel, Hebel). Nichts abgezeichnet.
// Grosse Zeichnungen sind in Ausschnitte geteilt (Ansicht, Einzelheit, Schriftfeld), damit die Schrift am Handy lesbar bleibt.
import { C, LB, MASS, blatt, el, gross, line, massH, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { symbol as oSym } from '../oberflaeche/bilder';
import { sinnbild } from '../ansichten/bilder';
import { freistichPfad, kantenEcke, kantenSymbol, zentrierAngabe, type ZbArt } from '../../../core/draw/werkstueck';
import { NUT, WELLE_ABSCHNITTE } from './daten';

type S = SVGSVGElement;
const K = LB.breit;
export const ORANGE = '#e8890c';

/** Schraffurmuster (45°, schmale Linien). */
export function schraffur(s: S, id: string, winkel = 45, abstand = 7): string {
  const defs = s.querySelector('defs')!;
  const full = `${s.getAttribute('data-mid')}${id}`;
  defs.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }),
    el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
}

/** Strich-Punkt-Linie schmal (Mittellinie). */
export const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
/** Strichlinie schmal (verdeckte Kante). */
export const verdeckt = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { 'stroke-dasharray': '7 3' });
/** Umfang eines geschlossenen Polygons. */
const umfang = (pts: number[][]) => pts.reduce((u, p, i) => { const q = pts[(i + 1) % pts.length]; return u + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
/** Strich-Zweipunkt-Linie schmal (Nachbarteil, Werkstück in der Vorrichtung). */
export const zweipunkt = (s: S, pts: number[][], fill = 'none') =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': LB.schmal, 'stroke-dasharray': strichpunkt(umfang(pts), { punkte: 2, zu: true }) }));
const poly = (s: S, pts: number[][], fill = '#fff', sw: number = K) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));

/** Durchmessermass quer durch die Ansicht: Masslinie bei x von y1 bis y2, Masszahl links, von rechts lesbar. */
export function massD(s: S, x: number, y1: number, y2: number, t: string, farbe: string = C.L, fs: number = MASS.schrift, dy = 0) {
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const tx = x - MASS.zahlAbstand, my = (y1 + y2) / 2 + dy, b = t.length * fs * 0.5 + 2;
  // Mittellinie hinter der Masszahl unterbrechen
  s.append(el('rect', { x: tx - 13, y: my - b / 2, width: 12, height: b, fill: '#fff' }));
  txt(s, tx, my, t, { 'text-anchor': 'middle', fill: farbe, 'font-size': fs, transform: `rotate(-90 ${tx} ${my})` });
}

/** Kreis mit Buchstabe oder Zahl (Positionsnummer, Kennbuchstabe einer Einzelheit). */
export function marke(s: S, x: number, y: number, t: string, o: { zu?: [number, number]; r?: number; farbe?: string } = {}) {
  const f = o.farbe ?? C.L, r = o.r ?? 15;
  if (o.zu) {
    line(s, x, y, o.zu[0], o.zu[1], { stroke: f, 'stroke-width': 1.2 });
    s.append(el('circle', { cx: o.zu[0], cy: o.zu[1], r: 2.8, fill: f }));
  }
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: f, 'stroke-width': 1.6 }));
  txt(s, x, y + 6.5, t, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 700, fill: f });
}

/** Oranger Rahmen um ein gefragtes Element. */
export const hervor = (s: S, x: number, y: number, w: number, h: number) =>
  s.append(el('rect', { x, y, width: w, height: h, rx: 6, fill: 'none', stroke: ORANGE, 'stroke-width': 3 }));

// ================================================================= Welle

/** Breite Zeichnungen werden am Handy kleiner: alle Schriften auf mindestens 17 anheben. */
const masszahlenGross = (s: S): S => gross(s, 17);

export type WelleFehler = 'schraffur' | 'kette' | 'mitte' | 'klasse';
export const WELLE_FEHLER: Record<WelleFehler, string> = {
  schraffur: 'Die Welle ist längs geschnitten und schraffiert.',
  kette: 'Die Masskette ist geschlossen, ein Mass ist doppelt.',
  mitte: 'Die Mittellinie der Welle fehlt in der Ansicht.',
  klasse: 'Ein Wellensitz hat einen Grossbuchstaben als Klasse.',
};
export type WelleMarke = 'nut' | 'zentrier' | 'freistich' | 'lager' | 'rundlauf' | 'bezug' | 'fase' | 'ra';

const KW = 3; // Bildeinheiten pro mm
const X0 = 40, CY = 150;

/** Lage der Abschnitte im Bild. */
function abschnitte() {
  let x = X0;
  return WELLE_ABSCHNITTE.map((a) => {
    const r = { ...a, x1: x, x2: x + a.l * KW, r: (a.d / 2) * KW };
    x = r.x2;
    return r;
  });
}

/**
 * Antriebswelle als Einzelteilzeichnung (Ansicht, Ausschnitt ohne Schriftfeld).
 * fehler = ein eingebauter Zeichnungsfehler. marken = Nummern 1, 2, … an diesen Stellen. frage = Mass «?» statt Zahl.
 */
export function welleAnsicht(o: { fehler?: WelleFehler | null; marken?: WelleMarke[]; frage?: 'laenge' | null; ohneLaengen?: boolean } = {}): S {
  const s = blatt(340, 'Antriebswelle, Ansicht');
  const A = abschnitte();
  const f = 1 * KW; // Fase 1 × 45°
  const nx1 = A[0].x1 + 4 * KW, nx2 = nx1 + NUT.l * KW, nt = NUT.t1 * KW;
  // Umriss oben (mit Passfedernut auf dem Kupplungssitz) und unten
  const oben: number[][] = [];
  A.forEach((a, i) => {
    const y = CY - a.r;
    if (i === 0) { oben.push([a.x1, y + f], [a.x1 + f, y], [nx1, y], [nx1, y + nt], [nx2, y + nt], [nx2, y], [a.x2, y]); return; }
    if (i === A.length - 1) { oben.push([a.x1, y], [a.x2 - f, y], [a.x2, y + f]); return; }
    oben.push([a.x1, y], [a.x2, y]);
  });
  const unten = oben.map(([x, y]) => [x, 2 * CY - y]).reverse();
  // Nut nur oben: unten gerade
  const u = unten.filter(([x]) => !(x === nx1 || x === nx2));
  const hat = o.fehler === 'schraffur' ? schraffur(s, 'w') : '#fff';
  poly(s, [...oben, ...u], hat);
  // Kanten an den Absätzen und Fasen (sichtbare Körperkanten)
  A.forEach((a, i) => { if (i > 0) line(s, a.x1, CY - Math.min(a.r, A[i - 1].r), a.x1, CY + Math.min(a.r, A[i - 1].r), { 'stroke-width': K }); });
  line(s, A[0].x1 + f, CY - A[0].r, A[0].x1 + f, CY + A[0].r, { 'stroke-width': K });
  const E = A[A.length - 1];
  line(s, E.x2 - f, CY - E.r, E.x2 - f, CY + E.r, { 'stroke-width': K });
  // Freistiche vereinfacht: kleine Kerbe an den Lagersitzen, am Bund
  for (const [x, dir] of [[A[1].x2, -1], [A[3].x1, 1]] as const) {
    for (const sg of [-1, 1]) {
      const y = CY + sg * A[1].r;
      s.append(el('path', { d: `M${x + dir * 7},${y} q${-dir * 3.5},${-sg * 3} ${-dir * 7},${-sg * 1.5}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
    }
  }
  // Zentrierbohrung links (verdeckt)
  const zl = A[0].x1;
  verdeckt(s, zl, CY - 8, zl + 9, CY - 3); verdeckt(s, zl, CY + 8, zl + 9, CY + 3);
  verdeckt(s, zl + 9, CY - 3, zl + 20, CY - 3); verdeckt(s, zl + 9, CY + 3, zl + 20, CY + 3);
  // Mittellinie
  if (o.fehler !== 'mitte') mitte(s, X0 - 16, CY, E.x2 + 16, CY);
  // Durchmesser
  const kl = (i: number) => (o.fehler === 'klasse' && i === 3 ? 'K6' : A[i].kl);
  A.forEach((a, i) => {
    const x = i === 0 ? nx2 + 19 : // rechts neben der Nut, Zahl unter dem Nutrand
      (a.x1 + a.x2) / 2 + (i === 2 ? 0 : 4);
    massD(s, x, CY - a.r, CY + a.r, `⌀${a.d}${kl(i) ? ' ' + kl(i) : ''}`, C.L, 18, i === 0 ? 6 : 0);
  });
  // Längen: Kette ohne das letzte Mass, dazu die Gesamtlänge
  if (!o.ohneLaengen) {
    const yk = 278, yg = yk + MASS.abstandMasslinien + 4;
    A.forEach((a, i) => {
      if (i === A.length - 1 && o.fehler !== 'kette') return;
      const t = o.frage === 'laenge' && i === 2 ? '?' : String(a.l);
      massH(s, a.x1, a.x2, yk, t, CY + a.r, CY + (A[i + 1]?.r ?? a.r));
    });
    massH(s, A[0].x1, E.x2, yg, String(A.reduce((x, a) => x + a.l, 0)), CY + A[0].r, CY + E.r);
  }
  // Rauheit an den Lagersitzen
  for (const i of [1, 3]) oSym(s, A[i].x1 + 14, CY - A[i].r, { art: 'spanend', ra: 'Ra 0,8', w: 15, fs: 17 });
  // Bezüge A und B an den Lagersitzen (in Verlängerung der Masslinie: Achse)
  bezug(s, (A[1].x1 + A[1].x2) / 2 + 4, CY + A[1].r, 'A', 'down', 10);
  bezug(s, (A[3].x1 + A[3].x2) / 2 + 4, CY + A[3].r, 'B', 'down', 10);
  // Rundlauf des Kupplungssitzes zu A-B
  const ind = indikator(s, 64, 18, [z('lauf', '0,02', ['A-B'])]);
  hinweislinie(s, [[ind.x + ind.w - 12, ind.y + ind.h], [ind.x + ind.w - 12, CY - A[0].r - 22], [nx2 + 6, CY - A[0].r]]);
  // Fase am rechten Ende
  line(s, E.x2 - 2, CY - E.r + 2, E.x2 + 8, CY - E.r - 26);
  line(s, E.x2 + 8, CY - E.r - 26, E.x2 - 40, CY - E.r - 26);
  txt(s, E.x2 - 38, CY - E.r - 31, '1×45°', { fill: C.L, 'font-size': 17 });
  // Kennzeichnung Einzelheit X (Freistich am rechten Lagersitz)
  s.append(el('circle', { cx: A[3].x1, cy: CY + A[3].r, r: 13, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  txt(s, A[3].x1 - 32, CY + A[3].r + 30, 'X', { 'font-size': 18, 'font-weight': 700 });
  // Marken
  const ORT: Record<WelleMarke, [number, number, number, number]> = {
    nut: [(nx1 + nx2) / 2 - 20, 62, (nx1 + nx2) / 2 - 20, CY - A[0].r + nt],
    zentrier: [24, 214, zl + 6, CY + 4],
    freistich: [A[3].x1 - 62, 250, A[3].x1 + 2, CY + A[3].r - 2],
    lager: [A[1].x2 + 2, 256, A[1].x2 - 6, CY + A[1].r],
    rundlauf: [40, 34, ind.x, ind.y + 14],
    bezug: [A[1].x1 - 22, 252, A[1].x1 + 24, CY + A[1].r + 34],
    fase: [E.x2 - 4, 236, E.x2 - 2, CY + E.r - 2],
    ra: [A[3].x1 - 34, 50, A[3].x1 + 9, CY - A[3].r - 9],
  };
  (o.marken ?? []).forEach((m, i) => marke(s, ORT[m][0], ORT[m][1], String(i + 1), { zu: [ORT[m][2], ORT[m][3]] }));
  return masszahlenGross(s);
}

/** Wellenende in der Ansicht mit der vereinfachten Angabe der Zentrierbohrung (NA S. 224). */
export function wellenende(art: ZbArt): S {
  const s = blatt(230, 'Wellenende mit Angabe der Zentrierbohrung');
  const x0 = 50, xb = 150, xf = 330, y = 125, R = 78, r = 52, f = 7;
  poly(s, [[x0, y - R], [xb, y - R], [xb, y - r], [xf - f, y - r], [xf, y - r + f], [xf, y + r - f], [xf - f, y + r], [xb, y + r], [xb, y + R], [x0, y + R]], '#fff');
  s.append(el('path', { d: `M${x0},${y - R} L${x0},${y + R}`, stroke: '#fff', 'stroke-width': 5 }));
  s.append(el('path', { d: `M${x0},${y - R} C${x0 - 9},${y - R / 2} ${x0 + 9},${y - R / 3} ${x0},${y} S${x0 - 9},${y + R / 2} ${x0},${y + R}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  line(s, xb, y - r, xb, y + r, { 'stroke-width': K }); line(s, xf - f, y - r, xf - f, y + r, { 'stroke-width': K });
  mitte(s, x0 - 16, y, xf, y);
  zentrierAngabe(s, xf, y, art, 'ISO 6411-A2,5/5,3', { farbe: C.L });
  return s;
}

/** Einzelheit X (5 : 1): Freistich am Lagersitz, ausführlich bemasst. */
export function einzelheitX(o: { frage?: 'r' | 't' | null } = {}): S {
  const s = blatt(300, 'Einzelheit X (5 : 1), Freistich');
  const k = 5 * KW; // 5 : 1 → 15 Bildeinheiten pro mm
  const yW = 210, xS = 360; // Oberfläche Lagersitz (unten = Mantellinie) und Bundfläche
  const t = 0.2 * k;
  // Werkstück-Ausschnitt: links Lagersitz ⌀30 (Mantel bei yW), rechts Bund ⌀40 (höher). Form E nach TB S. 93: r 1,2, t₁ 0,2, f 2,5, Auslauf 15°
  const yB = yW - 5 * k, f = 2.5; // Bund 5 mm höher (Radius 20 statt 15)
  const g = el('g', { transform: `translate(${2 * xS} 0) scale(-1 1)` }); // Pfad ist für Bund links gebaut, hier gespiegelt
  g.append(el('path', { d: freistichPfad('E', xS, yW, k, { r: 1.2, t1: 0.2, f }, 5 * k, 2 * xS - 60), fill: 'none', stroke: C.INK, 'stroke-width': K }));
  s.append(g);
  line(s, xS, yB, 600, yB, { 'stroke-width': K });
  line(s, 60, yW, 60, yW + 70, { 'stroke-width': LB.schmal });
  // Bruchlinien (Freihand, schmal)
  s.append(el('path', { d: `M60,${yW + 70} q60,10 120,0 t140,0 t140,0 t140,0`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  s.append(el('path', { d: `M600,${yB} q8,40 0,${yW + 70 - yB}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  // Masse: Radius und Tiefe t1, Breite f
  line(s, xS - 50, yW - 18, xS - 0.35 * k, yW + t - 0.35 * k, { 'marker-end': ref(s, 'D') }); line(s, xS - 50, yW - 18, xS - 100, yW - 18);
  txt(s, xS - 98, yW - 23, o.frage === 'r' ? 'R?' : 'R1,2', { fill: C.L, 'font-size': 17 });
    line(s, xS - 1 * k, yW + t, 180, yW + t);
  const xm = 200;
  line(s, xm, yW - 30, xm, yW, { 'marker-end': ref(s, 'D') });
  line(s, xm, yW + t + 30, xm, yW + t, { 'marker-end': ref(s, 'D') });
  txt(s, xm - 12, yW + t + 34, o.frage === 't' ? '?' : '0,2', { fill: C.L, 'font-size': 17, 'text-anchor': 'end' });
  massH(s, xS - f * k, xS, yW + 52, '2,5', yW + 4, yW + t + 4);
  // Oberfläche im Freistich
  line(s, xS - 1.4 * k, yW + t, xS - 24, yW - 95); line(s, xS - 24, yW - 95, xS - 170, yW - 95);
  oSym(s, xS - 156, yW - 95, { art: 'spanend', ra: 'Rz1max 25', w: 22 });
  txt(s, 64, 36, 'Freistich ISO 18388-E 1,2 × 0,2', { 'font-size': 17, 'font-weight': 600 });
  txt(s, 64, 58, 'gemessen auf dem Papier: 5-mal grösser', { 'font-size': 15, fill: C.GRAU });
  return masszahlenGross(s);
}

/** Querschnitt durch die Passfedernut (Schnitt C-C). frage = Restmass als «?». */
export function nutSchnitt(o: { frage?: boolean } = {}): S {
  const s = blatt(300, 'Schnitt C-C, Passfedernut');
  const k = 6, cx = 230, cy = 160, R = 12.5 * k, b = NUT.b * k, t = NUT.t1 * k;
  const hat = schraffur(s, 'n', 45, 8);
  const yN = cy - R + t, a = Math.asin(b / 2 / R);
  const xl = cx - b / 2, xr = cx + b / 2, ye = cy - R * Math.cos(a);
  s.append(el('path', { d: `M${xr},${ye} L${xr},${yN} L${xl},${yN} L${xl},${ye} A${R},${R} 0 1 0 ${xr},${ye} Z`, fill: hat, stroke: C.INK, 'stroke-width': K }));
  mitte(s, cx - R - 20, cy, cx + R + 20, cy); mitte(s, cx, cy - R - 24, cx, cy + R + 20);
  // Masse: Nutbreite oben, Restmass rechts
  massH(s, xl, xr, cy - R - 34, `${NUT.b} P9`, yN, yN);
  const xm = cx + R + 50;
  line(s, cx, yN, xm + 4, yN); line(s, cx + 8, cy + R, xm + 4, cy + R);
  line(s, xm, yN, xm, cy + R, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const tx = xm - MASS.zahlAbstand, my = (yN + cy + R) / 2;
  txt(s, tx, my, o.frage ? '?' : String(25 - NUT.t1), { 'text-anchor': 'middle', fill: C.L, 'font-size': MASS.schrift, transform: `rotate(-90 ${tx} ${my})` });
  txt(s, 420, 120, 'Welle ⌀25 k6', { 'font-size': 16 });
  txt(s, 420, 144, 'Passfeder 8 × 7', { 'font-size': 16 });
  txt(s, 30, 40, 'C-C', { 'font-size': 20, 'font-weight': 700 });
  return s;
}

// ================================================================= Angaben über dem Schriftfeld und Schriftfeld

export type Feld = 'werkstoff' | 'massstab' | 'nummer' | 'aenderung' | 'benennung' | 'projektion' | 'allgemein' | 'kanten' | 'ra' | 'iso8015' | 'iso14405';

/** Allgemeine Angaben über dem Schriftfeld und vereinfachtes Schriftfeld der Antriebswelle. */
export function schriftfeld(o: { hervor?: Feld | null; leer?: Feld | null; massstab?: string; aend?: string[] } = {}): S {
  const s = blatt(390, 'Angaben und Schriftfeld der Antriebswelle');
  const L = (f: Feld, t: string) => (o.leer === f ? '?' : t);
  const bx: Record<Feld, [number, number, number, number]> = {} as Record<Feld, [number, number, number, number]>;
  // Allgemeine Oberfläche Ra 3,2 (✓)
  oSym(s, 34, 66, { art: 'spanend', ra: L('ra', 'Ra 3,2'), w: 17, fs: 18 });
  txt(s, 128, 52, '(', { 'font-size': 34, 'font-weight': 300 });
  oSym(s, 150, 58, { k: 2.4 });
  txt(s, 178, 52, ')', { 'font-size': 34, 'font-weight': 300 });
  bx.ra = [16, 18, 186, 56];
  // Kanten
  kantenEcke(s, 350, 82, 'aussen', 13); kantenSymbol(s, 350, 82, { a1: '−0,3', a3: '−0,1', lang: 30 });
  kantenEcke(s, 490, 82, 'innen', 13); kantenSymbol(s, 490, 82, { a1: '+0,3', lang: 30 });
  txt(s, 326, 124, 'Aussenkanten', { 'font-size': 15, fill: C.GRAU });
  txt(s, 476, 124, 'Innenkanten', { 'font-size': 15, fill: C.GRAU });
  bx.kanten = [318, 2, 290, 130];
  // Allgemeintoleranz und GPS
  const zeilen: [Feld, string][] = [['allgemein', 'Allgemeintoleranzen ISO 2768-mK'], ['iso8015', 'Tolerierung ISO 8015'], ['iso14405', 'Grössenmasse ISO 14405']];
  zeilen.forEach(([f, t], i) => { txt(s, 24, 124 + i * 22, L(f, t), { 'font-size': 16 }); bx[f] = [16, 108 + i * 22, 300, 22]; });
  // Schriftfeld (vereinfacht)
  const y0 = 196, x0 = 16, W = 608, zh = 52;
  const R = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': LB.schmal }));
  const F = (f: Feld | null, x: number, y: number, w: number, h: number, kopf: string, inhalt: string, gross = false) => {
    R(x, y, w, h);
    txt(s, x + 5, y + 16, kopf, { 'font-size': 15, fill: C.GRAU });
    const t = f ? L(f, inhalt) : inhalt;
    txt(s, x + 8, y + h - 9, t, { 'font-size': gross ? 21 : 17, 'font-weight': gross || t === '?' ? 700 : 400, fill: t === '?' ? C.L : C.INK });
    if (f) bx[f] = [x, y, w, h];
  };
  const aend = o.aend ?? ['A: Fase', 'B: Ra 0,8'];
  // Änderungen (oben links)
  R(x0, y0, 300, zh);
  txt(s, x0 + 5, y0 + 16, 'Änderungen', { 'font-size': 15, fill: C.GRAU });
  txt(s, x0 + 8, y0 + zh - 9, L('aenderung', aend.join(' · ')), { 'font-size': 17, fill: o.leer === 'aenderung' ? C.L : C.INK });
  bx.aenderung = [x0, y0, 300, zh];
  F(null, x0 + 300, y0, 160, zh, 'Gezeichnet', 'E. Muster');
  F('massstab', x0 + 460, y0, 148, zh, 'Massstab', o.massstab ?? '1:1');
  F('werkstoff', x0, y0 + zh, 300, zh, 'Werkstoff', 'C45E');
  F(null, x0 + 300, y0 + zh, 160, zh, 'Geprüft', 'P. Meier');
  R(x0 + 460, y0 + zh, 148, zh); sinnbild(s, 1, x0 + 500, y0 + zh + 22, 10); bx.projektion = [x0 + 460, y0 + zh, 148, zh];
  F(null, x0, y0 + 2 * zh, 150, zh * 1.4, 'Firma', 'Muster AG');
  F('benennung', x0 + 150, y0 + 2 * zh, 270, zh * 1.4, 'Benennung', 'Antriebswelle', true);
  F('nummer', x0 + 420, y0 + 2 * zh, 188, zh * 1.4, 'Zeichnungsnummer', '4 2026 0712-B', true);
  s.append(el('rect', { x: x0, y: y0, width: W, height: zh * 3.4, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
  if (o.hervor) { const [x, y, w, h] = bx[o.hervor]; hervor(s, x + 2, y + 2, w - 4, h - 4); }
  return gross(s, 17.5);
}

// ================================================================= Bohrvorrichtung (Gruppenzeichnung)

export type VPos = 'grundplatte' | 'bohrplatte' | 'buchse' | 'schraube' | 'stift' | 'spann';
export const VPOS: VPos[] = ['grundplatte', 'bohrplatte', 'buchse', 'schraube', 'stift', 'spann'];
export const VPOS_NAME: Record<VPos, string> = {
  grundplatte: 'Grundplatte', bohrplatte: 'Bohrplatte', buchse: 'Bohrbuchse', schraube: 'Zylinderschraube', stift: 'Zylinderstift', spann: 'Rändelschraube',
};

/**
 * Bohrvorrichtung im Schnitt A-A: Grundplatte (1), Bohrplatte (2), Bohrbuchse (3), Zylinderschraube (4), Zylinderstift (5),
 * Rändelschraube zum Spannen (6). Werkstück als Strich-Zweipunkt-Linie. nummern = Positionsnummern in dieser Reihenfolge.
 * fehler: 'schraube' = Schraube schraffiert, 'werkstueck' = Werkstück wie ein Teil der Vorrichtung schraffiert.
 */
export function bohrvorrichtung(o: { nummern?: VPos[]; fehler?: 'schraube' | 'werkstueck' | null; mitWerkstueck?: boolean } = {}): S {
  const s = blatt(380, 'Bohrvorrichtung, Schnitt A-A');
  const h1 = schraffur(s, 'g', 45, 9), h2 = schraffur(s, 'b', -45, 9), h3 = schraffur(s, 'u', 45, 4);
  const R = (x: number, y: number, w: number, h: number, f: string, sw: number = K) => s.append(el('rect', { x, y, width: w, height: h, fill: f, stroke: C.INK, 'stroke-width': sw }));
  const yB = 250; // Oberkante Grundplatte
  // 1 Grundplatte mit Anschlagleiste links, Senkung für Schraube und Stiftbohrung rechts
  poly(s, [[60, yB + 56], [60, yB - 40], [104, yB - 40], [104, yB], [540, yB], [540, yB + 56]], h1);
  // 2 Bohrplatte (Winkel): senkrechter Schenkel rechts, Arm nach links über dem Werkstück
  poly(s, [[440, yB], [440, 150], [220, 150], [220, 116], [500, 116], [500, yB]], h2);
  // 3 Bohrbuchse im Arm (Hülse, geschnitten, enge Schraffur), Bohrung frei
  const bx = 300, bi = 11, ba = 20;
  s.append(el('rect', { x: bx - bi, y: 114, width: 2 * bi, height: 38, fill: '#fff' }));
  R(bx - ba, 110, ba - bi, 46, h3, 1.6); R(bx + bi, 110, ba - bi, 46, h3, 1.6);
  line(s, bx - bi, 110, bx - bi, 156, { 'stroke-width': K }); line(s, bx + bi, 110, bx + bi, 156, { 'stroke-width': K });
  // Leere Bohrung der Buchse: Bohrungskante an beiden Stirnseiten (TB S. 74)
  line(s, bx - bi, 110, bx + bi, 110, { 'stroke-width': K }); line(s, bx - bi, 156, bx + bi, 156, { 'stroke-width': K });
  // 4 Zylinderschraube von unten (Kopf in der Senkung), ungeschnitten
  const sx = 462;
  R(sx - 14, yB + 56, 28, 0.1, '#fff', 0);
  const schrH = o.fehler === 'schraube' ? schraffur(s, 's', 45, 6) : '#fff';
  R(sx - 14, yB + 30, 28, 26, '#fff', K); // Senkung (Platz für Kopf)
  R(sx - 12, yB + 32, 24, 24, schrH, K);
  R(sx - 8, yB - 40, 16, 72, schrH, K);
  for (let y = yB - 36; y < yB - 4; y += 4) line(s, sx - 8, y, sx + 8, y, { 'stroke-width': 0.5 });
  // 5 Zylinderstift (ungeschnitten) durch Grundplatte und Schenkel
  R(483, yB - 30, 10, 58, '#fff', K);
  // 6 Rändelschraube: Gewinde im Arm, drückt auf das Werkstück
  const rx = 400;
  R(rx - 22, 70, 44, 26, '#fff', K);
  for (let x = rx - 18; x < rx + 22; x += 6) line(s, x, 70, x, 96, { 'stroke-width': 0.6 });
  R(rx - 8, 96, 16, 120, '#fff', K);
  // Werkstück (Lasche) als Nachbarteil: Strich-Zweipunkt-Linie
  if (o.mitWerkstueck !== false) {
    if (o.fehler === 'werkstueck') poly(s, [[104, yB - 34], [424, yB - 34], [424, yB], [104, yB]], schraffur(s, 'w', 45, 6), K);
    else zweipunkt(s, [[104, yB - 34], [424, yB - 34], [424, yB], [104, yB]]);
  }
  // Mittellinien (Bohrachse, Schrauben, Stift)
  mitte(s, bx, 60, bx, yB + 20);
  mitte(s, sx, yB - 50, sx, yB + 70); mitte(s, 488, yB - 40, 488, yB + 36); mitte(s, rx, 56, rx, 226);
  txt(s, 24, 40, 'A-A', { 'font-size': 20, 'font-weight': 700 });
  const ORT: Record<VPos, [number, number, number, number]> = {
    grundplatte: [80, 350, 160, yB + 30],
    bohrplatte: [590, 140, 470, 140],
    buchse: [230, 70, bx - 15, 124],
    schraube: [590, 330, sx + 4, yB + 44],
    stift: [590, 230, 488, yB - 14],
    spann: [490, 60, rx + 16, 82],
  };
  (o.nummern ?? []).forEach((p, i) => marke(s, ORT[p][0], ORT[p][1], String(i + 1), { zu: [ORT[p][2], ORT[p][3]] }));
  return s;
}

/** Stückliste der Bohrvorrichtung (Reihenfolge der Positionen wie gegeben). */
export const V_ZEILEN: Record<VPos, string[]> = {
  grundplatte: ['1', 'Grundplatte', '–', 'S235JR'],
  bohrplatte: ['1', 'Bohrplatte', '–', 'S235JR'],
  buchse: ['1', 'Bohrbuchse', 'Katalogteil', 'gehärtet'],
  schraube: ['2', 'Zylinderschraube', 'ISO 4762-M6×25-8.8', ''],
  stift: ['2', 'Zylinderstift', 'ISO 2338-6 m6×24-St', ''],
  spann: ['1', 'Rändelschraube', 'Katalogteil', 'M8'],
};

/** Stückliste der Bohrvorrichtung. */
export function stueck(rows: string[][], hervor?: number): S {
  const ws = [50, 50, 170, 236, 114], h = 36, kopf = ['Pos.', 'Stk.', 'Benennung', 'Norm-Kurzbezeichnung', 'Bemerkung'];
  const alle = [...rows, kopf];
  const s = blatt(alle.length * h + 24, 'Stückliste der Bohrvorrichtung');
  alle.forEach((r, i) => {
    let x = 10;
    const y = 10 + i * h, istKopf = i === alle.length - 1;
    r.forEach((c, j) => {
      s.append(el('rect', { x, y, width: ws[j], height: h, fill: istKopf ? '#e8edf4' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x + 6, y + 25, c, { 'font-size': 18, 'font-weight': istKopf ? 700 : 400 });
      x += ws[j];
    });
    if (hervor === i) s.append(el('rect', { x: 8, y: y - 2, width: 624, height: h + 4, fill: 'none', stroke: ORANGE, 'stroke-width': 3, rx: 4 }));
  });
  return s;
}
