// Besondere Darstellungen, Schnitte und Schraffuren: eigene Zeichnungen nach NA S. 46–54 und TB S. 72–76 (keine Buchbilder).
// Linien wie TB S. 68 (grundlagen/bilder.ts: linie). Blau = Nummern, Buchstaben A–D, «?». Grau = Hilfen, die nicht zur Zeichnung gehören.
import { C, blatt, el, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { linie, strichmuster } from '../grundlagen/bilder';
import type { LinieId } from '../grundlagen/daten';
import { nummer } from '../zahnrad-darstellung/bilder';
import { anordnung, buchstabe } from './bilder';
import { DREHTEILE, WELLE_SACKLOCH, dMax, drehteil, laenge, type DArt, type DFehler, type Drehteil } from './drehteil';
import { ansicht, schraffurMuster, zeichne, type Koerper } from './koerper';

type S = SVGSVGElement;
type P = [number, number];
const DS = 1.2; // schmale Linie, breite = 2,4
const L = (s: S, id: LinieId, x1: number, y1: number, x2: number, y2: number, ds = DS) => linie(s, id, x1, y1, x2, y2, { ds, punktMin: 2.6 });
const breit = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, '01.2', x1, y1, x2, y2);
const schmal = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, '01.1', x1, y1, x2, y2);
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, '04.1', x1, y1, x2, y2);
const zug = (s: S, pts: P[], id: LinieId = '01.2') => { for (let i = 0; i < pts.length - 1; i++) L(s, id, ...pts[i], ...pts[i + 1]); };
const flaeche = (s: S, pts: P[], fill: string) => s.append(el('path', { d: 'M' + pts.map((p) => p.join(',')).join(' L') + ' Z', fill, stroke: 'none' }));
const kreis = (s: S, cx: number, cy: number, r: number, id: LinieId = '01.2', fill = 'none') => {
  const d = id === '01.2' ? 2 * DS : DS;
  const dash = id === '02.1' ? strichmuster('strich', d) : id === '04.1' ? strichmuster('strichpunkt', d, 2.6) : undefined;
  s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': d, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
};
/** Mittellinienkreuz einer Bohrung (Überstand ü). */
const kreuz = (s: S, cx: number, cy: number, r: number, ue = 8) => { mitte(s, cx - r - ue, cy, cx + r + ue, cy); mitte(s, cx, cy - r - ue, cx, cy + r + ue); };
/** Pfeil zur Kennzeichnung (breite Volllinie, Pfeilwinkel 30°), Spitze bei (x2, y2). */
/** Bezugspfeil am Schnitt: Die Spitze (x2, y2) berührt die Schnittlinie, der Schaft liegt auf der Seite des Betrachters (NA Fig. 50/1, TB S. 74). */
export function kennPfeil(s: S, x1: number, y1: number, x2: number, y2: number, spitze = 14) {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, b = spitze * Math.tan(Math.PI / 12);
  line(s, x1, y1, x2 - ux * spitze, y2 - uy * spitze, { 'stroke-width': 2 * DS });
  s.append(el('path', { d: `M${x2},${y2} L${x2 - ux * spitze - uy * b},${y2 - uy * spitze + ux * b} L${x2 - ux * spitze + uy * b},${y2 - uy * spitze - ux * b} Z`, fill: C.INK }));
}
const kennTxt = (s: S, x: number, y: number, t: string) => txt(s, x, y, t, { 'font-size': 22, 'font-weight': 600, 'text-anchor': 'middle' });

// ================================================================= Besondere Ansichten
/** Symmetrisches Teil halb gezeichnet: an jedem Ende der Symmetrielinie zwei kurze, schmale, parallele Striche (NA S. 47). */
export function symmetrisch(): S {
  const s = blatt(390, 'Symmetrische Ansicht: nur eine Hälfte gezeichnet');
  const ax = 380, yb = 320, yo = 140, cy = 205, r = 32;
  zug(s, [[ax, yb], [ax - 130, yb], [ax - 130, 280], [ax - 55, 280], [ax - 55, yo], [ax, yo]]);
  s.append(el('path', { d: `M${ax},${cy - r} A${r},${r} 0 0 0 ${ax},${cy + r}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 * DS }));
  mitte(s, ax - r - 12, cy, ax + 10, cy);
  mitte(s, ax, yo - 22, ax, yb + 22);
  for (const y of [yo - 16, yo - 10, yb + 10, yb + 16]) schmal(s, ax - 9, y, ax + 9, y);
  nummer(s, 1, ax + 70, 96, ax + 11, yo - 13);
  nummer(s, 1, ax + 70, yb + 46, ax + 11, yb + 13);
  return s;
}

/**
 * Nabe im Vollschnitt mit Nut, links die örtliche Ansicht der Bohrung mit Nut (Methode 3, breite Volllinien),
 * verbunden durch die schmale Strichpunktlinie (NA S. 47). Masse in mm: Bohrung Ø24, Nut 8 breit, Nutgrund 15,3 ab Mitte.
 */
export function oertlich(): S {
  const s = blatt(330, 'Örtliche Ansicht einer Bohrung mit Nut');
  const m = 2.2, x0 = 330, ya = 165;
  // Schnitt mit Nut: oben endet die Schnittfläche am Nutgrund (15,3), dahinter die Kante Nut/Bohrung bei √(12² − 4²)
  const r = 12, nut = 15.3, kante = Math.sqrt(r * r - 4 * 4);
  const X = (x: number) => x0 + x * m, Y = (y: number) => ya - y * m;
  const hat = schraffurMuster(s, 'n', { abstand: 8, ds: DS });
  const aussen: [number, number, number][] = [[0, 14, 25], [14, 30, 50], [30, 44, 25]];
  for (const h of [1, -1]) {
    const ri = h > 0 ? nut : r;
    const pts: P[] = [];
    for (const [a, b, R] of aussen) pts.push([X(a), Y(h * R)], [X(b), Y(h * R)]);
    pts.push([X(44), Y(h * ri)], [X(0), Y(h * ri)]);
    flaeche(s, pts, hat);
    zug(s, [[X(0), Y(h * ri)], [X(0), Y(h * 25)], [X(14), Y(h * 25)], [X(14), Y(h * 50)], [X(30), Y(h * 50)], [X(30), Y(h * 25)], [X(44), Y(h * 25)], [X(44), Y(h * ri)]]);
    breit(s, X(0), Y(h * ri), X(44), Y(h * ri));
  }
  breit(s, X(0), Y(kante), X(44), Y(kante));
  // örtliche Ansicht links (Methode 3: Blick von links, links angeordnet)
  const cx = 130, R = r * m, b = 4 * m, ny = ya - nut * m, ky = ya - kante * m;
  s.append(el('path', { d: `M${cx - b},${ky} A${R},${R} 0 1 0 ${cx + b},${ky}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 * DS }));
  zug(s, [[cx - b, ky], [cx - b, ny], [cx + b, ny], [cx + b, ky]]);
  mitte(s, cx, ny - 12, cx, ya + R + 12);
  // Verbindung zur Hauptansicht: Mittellinie durchgezogen
  mitte(s, cx - R - 12, ya, X(44) + 10, ya);
  nummer(s, 1, cx, ya + R + 52);
  return s;
}

/** Welle mit Einstich, Einzelheit Z eingekreist und vergrössert gezeichnet (NA S. 48). M = Massstab der Einzelheit. */
export function einzelheit(M = 5): S {
  const s = blatt(300, 'Einzelheit in grösserem Massstab');
  const m = 2, x0 = 50, ya = 170;
  const X = (x: number) => x0 + x * m, Y = (y: number) => ya - y * m;
  // Welle Ø40 (0–50), Einstich 3 breit, 1 tief bei 50–53 auf Ø30, dann Ø30 bis 110
  for (const h of [1, -1]) {
    zug(s, [[X(0), Y(0)], [X(0), Y(h * 20)], [X(50), Y(h * 20)], [X(50), Y(h * 14)], [X(53), Y(h * 14)], [X(53), Y(h * 15)], [X(110), Y(h * 15)], [X(110), Y(0)]]);
  }
  mitte(s, X(-4), ya, X(114), ya);
  // Kreis um die Einzelheit: schmale Volllinie, Kennbuchstabe
  const zx = X(51.5), zy = Y(16.5);
  s.append(el('circle', { cx: zx, cy: zy, r: 17, fill: 'none', stroke: C.INK, 'stroke-width': DS }));
  kennTxt(s, zx + 4, zy - 26, 'Z');
  // Einzelheit: Ausschnitt x 44–60, z 11–22 vergrössert
  const mz = m * M, ex = 330, ey = 250; // Einzelheit im Bild M-mal grösser als die Hauptansicht
  const EX = (x: number) => ex + (x - 44) * mz, EY = (y: number) => ey - (y - 11) * mz;
  zug(s, [[EX(44), EY(20)], [EX(50), EY(20)], [EX(50), EY(14)], [EX(53), EY(14)], [EX(53), EY(15)], [EX(60), EY(15)]]);
  L(s, 'freihand', EX(44), EY(20), EX(44), EY(11.5));
  L(s, 'freihand', EX(44), EY(11.5), EX(60), EY(11.5));
  L(s, 'freihand', EX(60), EY(11.5), EX(60), EY(15));
  kennTxt(s, EX(52), EY(20) - 24, `Z (${M} : 1)`);
  return s;
}

/** Lange Welle unterbrochen gezeichnet (NA S. 48): Freihandlinien, Teile eng aneinander, Masszahl = wirkliche Länge. */
export function unterbrochen(Lw: number, d: number): S {
  const s = blatt(220, 'Unterbrochene Ansicht einer langen Welle');
  // Teile eng aneinander: kleiner Abstand sp zwischen den Bruchlinien
  const m = 2, R = (d / 2) * m, ya = 100, lk = 190, sp = 14, x1 = 320 - lk - sp / 2, x2 = x1 + 2 * lk + sp;
  for (const [a, b] of [[x1, x1 + lk], [x2 - lk, x2]]) {
    breit(s, a, ya - R, b, ya - R);
    breit(s, a, ya + R, b, ya + R);
  }
  breit(s, x1, ya - R, x1, ya + R);
  breit(s, x2, ya - R, x2, ya + R);
  L(s, 'freihand', x1 + lk, ya - R, x1 + lk, ya + R);
  L(s, 'freihand', x2 - lk, ya - R, x2 - lk, ya + R);
  mitte(s, x1 - 10, ya, x1 + lk + sp / 2, ya);
  mitte(s, x2 - lk - sp / 2, ya, x2 + 10, ya);
  massH(s, x1, x2, ya + R + 40, String(Lw), ya + R);
  const t = s.lastElementChild as SVGTextElement; t.setAttribute('font-size', '17');
  massV(s, ya - R, ya + R, x1 - 34, `⌀${d}`, x1);
  (s.lastElementChild as SVGTextElement).setAttribute('font-size', '17');
  return s;
}

/** Platte mit Bohrungen in zwei Reihen: eine Bohrung gezeichnet, die anderen nur mit Mittellinien (NA S. 48). */
export function wiederkehrend(n: number, d: number): S {
  const s = blatt(250, 'Wiederkehrende Bohrungen');
  // Platte etwas tiefer, damit die Angabe darüber Platz hat
  const proReihe = n / 2, t = 60, x0 = 320 - ((proReihe - 1) * t) / 2 - 50, y0 = 70, w = (proReihe - 1) * t + 100, h = 140;
  zug(s, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0]]);
  const r = d * 1.6;
  for (const y of [y0 + 40, y0 + 100]) mitte(s, x0 + 50 - r - 8, y, x0 + w - 50 + r + 8, y);
  for (let i = 0; i < proReihe; i++) mitte(s, x0 + 50 + i * t, y0 + 40 - r - 8, x0 + 50 + i * t, y0 + 100 + r + 8);
  kreis(s, x0 + 50, y0 + 40, r);
  // Hinweislinie mit Pfeil am Umriss der Bohrung, Anzahl und Form durch die Bemassung
  const kx = x0 + 50 + 40, ky = y0 - 10;
  line(s, kx, ky, x0 + 50 + r * 0.71, y0 + 40 - r * 0.71, { 'marker-end': ref(s, 'D') });
  line(s, kx, ky, kx + 86, ky);
  txt(s, kx + 4, ky - 5, `${n} × ⌀${d}`, { fill: C.L, 'font-size': 17 });
  return s;
}

/** Lagerbock auf einer Grundplatte: Grundplatte als angrenzendes Teil (schmale Strich-Zweipunktlinie), von V verdeckt (NA S. 47). */
export function angrenzend(k: Koerper): S {
  const s = blatt(250, 'Angrenzendes Teil');
  const m = 2.8, a = ansicht(k, 'V'), x0 = 320 - 30 * m, y0 = 40;
  const g = zeichne(s, a, x0, y0, m, { ds: DS });
  const yb = y0 + g.h, xl = x0 - 30 * m, xr = x0 + g.w + 30 * m, yu = yb + 12 * m;
  // Oberkante der Grundplatte nur dort, wo der Lagerbock sie nicht verdeckt
  L(s, '05.1', xl, yb, x0, yb);
  L(s, '05.1', x0 + g.w, yb, xr, yb);
  L(s, '05.1', xl, yb, xl, yu);
  L(s, '05.1', xr, yb, xr, yu);
  L(s, '05.1', xl, yu, xr, yu);
  nummer(s, 1, x0 + g.w / 2 + 70, y0 + 12, x0 + g.w / 2 + 24, y0 + 40);
  nummer(s, 2, xr + 36, yu - 8, xr - 20, yu - 18);
  return s;
}

/**
 * Keilstück mit gerundetem Übergang (V oben, D unten): in D die gedachte Kante (Lichtkante) als schmale Volllinie,
 * die den Umriss nicht berührt (NA S. 48). Rechts Wellenende mit Vierkant: ebene Fläche mit gekreuzten schmalen Volllinien.
 */
export function kantenBild(nr: [string, string]): S {
  const s = blatt(330, 'Gedachte Kante und ebene Fläche');
  const m = 2, x0 = 50, yV = 120, yD = 180;
  const X = (x: number) => x0 + x * m;
  // Vorderansicht: Profil (0,0)–(80,0)–(80,20)–Schräge–Rundung R20 bei (50,40)–(0,40)
  const VY = (z: number) => yV - z * m;
  const t1: P = [43.93, 40], t2: P = [55.05, 36.63];
  zug(s, [[X(t1[0]), VY(40)], [X(0), VY(40)], [X(0), VY(0)], [X(80), VY(0)], [X(80), VY(20)], [X(t2[0]), VY(t2[1])]]);
  s.append(el('path', { d: `M${X(t1[0])},${VY(t1[1])} A${20 * m},${20 * m} 0 0 1 ${X(t2[0])},${VY(t2[1])}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 * DS }));
  // Draufsicht (Methode 1 unter V): Tiefe 40
  const DY = (y: number) => yD + (40 - y) * m;
  zug(s, [[X(0), DY(0)], [X(80), DY(0)], [X(80), DY(40)], [X(0), DY(40)], [X(0), DY(0)]]);
  schmal(s, X(50), DY(40) + 6, X(50), DY(0) - 6);
  nummer(s, nr[0], X(50) + 2, DY(0) + 44, X(50), DY(4));
  // Wellenende mit Vierkant (rechts)
  const wx = 370, wy = 220, mw = 2.2;
  const WX = (x: number) => wx + x * mw, WY = (z: number) => wy - z * mw;
  for (const h of [1, -1]) {
    breit(s, WX(0), WY(h * 10), WX(30), WY(h * 10));
    breit(s, WX(30), WY(h * 15), WX(100), WY(h * 15));
  }
  breit(s, WX(0), WY(10), WX(0), WY(-10));
  breit(s, WX(30), WY(15), WX(30), WY(-15));
  L(s, 'freihand', WX(100), WY(15), WX(100), WY(-15));
  schmal(s, WX(0), WY(10), WX(30), WY(-10));
  schmal(s, WX(0), WY(-10), WX(30), WY(10));
  mitte(s, WX(-4), wy, WX(100) + 6, wy);
  nummer(s, nr[1], WX(15), WY(-10) + 52, WX(15), WY(-5));
  return s;
}

// ================================================================= Schnitte
const SCHNITT_REIHE: DArt[] = ['voll', 'halb', 'teil'];
/**
 * Drei Drehteile in Vollschnitt, Halbschnitt und Teilschnitt, nummeriert 1–3 in der Reihenfolge ord.
 * Der Vollschnitt ist gekennzeichnet (NA S. 50: jeder Schnitt): «A-A», daneben die Seitenansicht mit Schnittverlauf.
 */
export function schnittArten(ord: number[], teilNr: number): S {
  const t = DREHTEILE[teilNr % DREHTEILE.length];
  const m = 1.75, D = dMax(t) * m, gap = 34, ya = 128 + D / 2;
  const s = blatt(Math.round(ya + D / 2 + 66), 'Drei Schnittarten');
  const teil = (art: number) => (SCHNITT_REIHE[art] === 'teil' ? WELLE_SACKLOCH : t);
  const breite = (art: number) => laenge(teil(art)) * m + (SCHNITT_REIHE[art] === 'voll' ? gap + D : 0);
  const luft = (640 - ord.reduce((a, b) => a + breite(b), 0)) / 4;
  let x = luft;
  ord.forEach((art, i) => {
    const l = laenge(teil(art)) * m;
    drehteil(s, teil(art), x, ya, m, SCHNITT_REIHE[art], { ds: 1.1, bis: 30 });
    nummer(s, i + 1, x + l / 2, 34);
    if (SCHNITT_REIHE[art] === 'voll') {
      kennTxt(s, x + l / 2, ya - D / 2 - 14, 'A-A');
      seitenansichtSchnitt(s, t, x + l + gap + D / 2, ya, m);
    }
    x += breite(art) + luft;
  });
  return s;
}

/** Vier Halbschnitte A–D desselben Drehteils, einer richtig. fehler[i] = null (richtig) oder ein Zeichenfehler. */
export function halbschnitte(t: Drehteil, fehler: (DFehler | null)[]): S {
  const m = 1.9, D = dMax(t) * m, l = laenge(t) * m;
  const s = blatt(2 * (D + 80) + 10, 'Vier Halbschnitte: welcher ist richtig?');
  fehler.forEach((f, i) => {
    const cx = 170 + (i % 2) * 300, yo = 10 + Math.floor(i / 2) * (D + 80);
    buchstabe(s, cx - l / 2 - 40, yo + 34, 'ABCD'[i]);
    drehteil(s, t, cx - l / 2, yo + 40 + D / 2, m, 'halb', { ds: 1.1, fehler: f });
  });
  return s;
}

/**
 * Seitenansicht von links eines Drehteils (Methode 1: rechts angeordnet), nur sichtbare Kanten.
 * Aussen sichtbar: jeder Absatz, der grösser ist als alle Absätze links davon. Innen (Bohrung von links): jeder Absatz, der kleiner ist.
 */
function seitenansichtLinks(s: S, t: Drehteil, cx: number, cy: number, m: number) {
  let max = 0;
  for (const [, d] of t.aussen) if (d > max) { kreis(s, cx, cy, (d / 2) * m); max = d; }
  let min = Infinity;
  for (const [, d] of t.innen ?? []) { if (d <= 0) break; if (d < min) { kreis(s, cx, cy, (d / 2) * m); min = d; } }
}

/** Seitenansicht von links mit Mittellinien und Schnittverlauf A-A (Schnittebene senkrecht durch die Achse). */
function seitenansichtSchnitt(s: S, t: Drehteil, xk: number, ya: number, m: number) {
  const D = dMax(t) * m;
  seitenansichtLinks(s, t, xk, ya, m);
  mitte(s, xk - D / 2 - 10, ya, xk + D / 2 + 10, ya);
  // Schnittlinie senkrecht durch die Achse: schmale Strichpunktlinie, Enden breit, Pfeile in Blickrichtung (nach hinten = nach links)
  const yo = ya - D / 2 - 26, yu = ya + D / 2 + 26;
  mitte(s, xk, yo + 10, xk, yu - 10);
  L(s, '04.2', xk, yo - 4, xk, yo + 12);
  L(s, '04.2', xk, yu - 12, xk, yu + 4);
  kennPfeil(s, xk + 27, yo, xk + 1, yo);
  kennPfeil(s, xk + 27, yu, xk + 1, yu);
  kennTxt(s, xk, yo - 12, 'A');
  kennTxt(s, xk, yu + 26, 'A');
}

/** Vollschnitt A-A mit einem Zeichenfehler (oder richtig). Rechts die Seitenansicht mit Schnittverlauf (NA 2.4.3.2: jeder Schnitt gekennzeichnet). */
export function vollschnitt(t: Drehteil, f: DFehler | null): S {
  const m = 2.6, D = dMax(t) * m, l = laenge(t) * m, gap = 80;
  const xs = 320 - (l + gap + D) / 2, ya = 70 + D / 2, xk = xs + l + gap + D / 2;
  const s = blatt(D + 150, 'Vollschnitt A-A eines Drehteils mit Seitenansicht');
  drehteil(s, t, xs, ya, m, 'voll', { ds: 1.2, fehler: f });
  kennTxt(s, xs + l / 2, ya - D / 2 - 18, 'A-A');
  seitenansichtSchnitt(s, t, xk, ya, m);
  return s;
}

/** Platte mit zwei Bohrungen (eine mit Senkung): Schnittverlauf A-A über zwei parallele Ebenen. */
export const PLATTE_AA: Koerper = {
  id: 'platte-aa', name: 'Platte',
  plus: [[0, 100, 0, 50, 0, 20]],
  loecher: [
    { achse: 'z', a: 25, b: 15, r: 6, von: 0, bis: 20 },
    { achse: 'z', a: 72, b: 35, r: 8, von: 0, bis: 20 },
    { achse: 'z', a: 72, b: 35, r: 13, von: 12, bis: 20 },
  ],
};
/** Lage der Schnittebene in der Tiefe y je nach x (Umlenkung bei x = 50). */
export const AA_EBENE = (x: number) => (x < 50 ? 15 : 35);

/**
 * Schnitt A-A (an der Stelle der Vorderansicht) und Draufsicht mit Schnittverlauf, Methode 1.
 * Schnittlinie: Enden breit, Umlenkstellen kurze breite Volllinien, dazwischen schmale Strichpunktlinie (NA S. 50).
 */
export function schnittverlauf(o: { frage?: boolean } = {}): S {
  const k = PLATTE_AA, m = 3.2, gap = 40;
  const lay = anordnung(k, 1, ['V', 'D'], m, gap);
  const x0 = 320 - lay.breite / 2, y0 = 50;
  const s = blatt(y0 + lay.hoehe + 50, 'Schnitt A-A über zwei parallele Schnittebenen');
  const hat = schraffurMuster(s, 'aa', { abstand: 8, ds: DS });
  const V = ansicht(k, 'V', { schnitt: { w: AA_EBENE } }), D = ansicht(k, 'D');
  const pV = lay.pos.V!, pD = lay.pos.D!;
  const g = zeichne(s, V, x0 + pV.x, y0 + pV.y, m, { ds: DS, schraffur: hat });
  zeichne(s, D, x0 + pD.x, y0 + pD.y, m, { ds: DS });
  if (o.frage) buchstabe(s, x0 + pV.x + g.w / 2, y0 + pV.y - 14, '?');
  else kennTxt(s, x0 + pV.x + g.w / 2, y0 + pV.y - 14, 'A-A');
  // Schnittlinie in D: u = x, v = y (oben = hinten)
  const X = (u: number) => x0 + pD.x + u * m, Y = (v: number) => y0 + pD.y + (50 - v) * m;
  mitte(s, X(-4), Y(15), X(50), Y(15));
  mitte(s, X(50), Y(15), X(50), Y(35));
  mitte(s, X(50), Y(35), X(104), Y(35));
  L(s, '04.2', X(-14), Y(15), X(4), Y(15));
  L(s, '04.2', X(96), Y(35), X(114), Y(35));
  zug(s, [[X(44), Y(15)], [X(50), Y(15)], [X(50), Y(21)]]);
  zug(s, [[X(50), Y(29)], [X(50), Y(35)], [X(56), Y(35)]]);
  // Pfeile in Blickrichtung (nach hinten = nach oben in D), Buchstaben in der Verlängerung der Schnittlinie
  kennPfeil(s, X(-10), Y(15) + 29, X(-10), Y(15) + 1);
  kennPfeil(s, X(110), Y(35) + 29, X(110), Y(35) + 1);
  kennTxt(s, X(-22), Y(15) + 8, 'A');
  kennTxt(s, X(122), Y(35) + 8, 'A');
  return s;
}

/** Winkel mit Rippe, Schnitt durch die Mitte der Rippe. art: richtig (Rippe nicht geschnitten), schraffiert, ohne Rippe. */
export type RippeArt = 'richtig' | 'schraffiert' | 'ohne';
export function rippen(ord: RippeArt[]): S {
  const s = blatt(220, 'Schnitt durch eine Rippe: drei Darstellungen');
  const m = 1.5, hat = schraffurMuster(s, 'r', { abstand: 8, ds: 1.1 });
  ord.forEach((art, i) => {
    const x0 = 60 + i * 200, y0 = 190;
    const X = (x: number) => x0 + x * m, Y = (z: number) => y0 - z * m;
    const umriss: P[] = [[X(0), Y(0)], [X(80), Y(0)], [X(80), Y(12)], [X(12), Y(12)], [X(12), Y(70)], [X(0), Y(70)]];
    flaeche(s, umriss, hat);
    if (art === 'schraffiert') flaeche(s, [[X(12), Y(12)], [X(60), Y(12)], [X(12), Y(58)]], hat);
    zug(s, [...umriss, umriss[0]].map((p) => p as P), '01.2');
    if (art !== 'ohne') L(s, '01.2', X(60), Y(12), X(12), Y(58), 1.1);
    buchstabe(s, X(40), 34, 'ABC'[i]);
  });
  return s;
}

/**
 * 1: Hebel mit in die Ansicht gedrehtem Profilschnitt (Umriss schmale Volllinie).
 * 2: Welle mit Querbohrung und herausgezogenem Schnitt, verbunden durch schmale Strichpunktlinie (NA S. 51–52).
 */
export function profilschnitte(nr: [string, string]): S {
  const s = blatt(470, 'Gedrehter und herausgezogener Schnitt');
  const hat = schraffurMuster(s, 'p', { abstand: 7, ds: DS });
  // Hebel
  const hy = 100, hx = 120, ex = 470, bh = 14;
  kreis(s, hx, hy, 40); kreis(s, hx, hy, 18); kreis(s, ex, hy, 24); kreis(s, ex, hy, 10);
  const xa = hx + Math.sqrt(40 * 40 - bh * bh), xb = ex - Math.sqrt(24 * 24 - bh * bh);
  breit(s, xa, hy - bh, xb, hy - bh); breit(s, xa, hy + bh, xb, hy + bh);
  kreuz(s, hx, hy, 40); kreuz(s, ex, hy, 24);
  mitte(s, hx + 40 + 8, hy, ex - 24 - 8, hy);
  const px = (xa + xb) / 2;
  s.append(el('ellipse', { cx: px, cy: hy, rx: 8, ry: bh, fill: hat, stroke: C.INK, 'stroke-width': DS }));
  nummer(s, nr[0], px + 60, hy - 52, px + 5, hy - 10);
  // Welle mit Querbohrung
  const wy = 260, R = 30, w0 = 100, w1 = 440, bx = 270, rb = 10;
  breit(s, w0, wy - R, w1, wy - R); breit(s, w0, wy + R, w1, wy + R);
  breit(s, w0, wy - R, w0, wy + R);
  L(s, 'freihand', w1, wy - R, w1, wy + R);
  mitte(s, w0 - 10, wy, w1 + 6, wy);
  kreis(s, bx, wy, rb); mitte(s, bx - rb - 8, wy, bx + rb + 8, wy);
  // herausgezogener Schnitt unterhalb, auf der Verlängerung der Schnittebene
  const sy = 400, xh = Math.sqrt(R * R - rb * rb);
  mitte(s, bx, wy - rb - 8, bx, sy + R + 10);
  for (const h of [1, -1]) {
    const y1 = sy - h * rb;
    s.append(el('path', { d: `M${bx - xh},${y1} A${R},${R} 0 0 ${h > 0 ? 1 : 0} ${bx + xh},${y1} Z`, fill: hat, stroke: 'none' }));
    s.append(el('path', { d: `M${bx - xh},${y1} A${R},${R} 0 0 ${h > 0 ? 1 : 0} ${bx + xh},${y1}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 * DS }));
    breit(s, bx - xh, y1, bx + xh, y1);
  }
  kreis(s, bx, sy, R); // Umriss hinter der Schnittebene schliesst die Öffnungen der Bohrung (NA Fig. 52/4)
  mitte(s, bx - R - 10, sy, bx + R + 10, sy);
  nummer(s, nr[1], bx + 90, sy + 30, bx + 16, sy + 20);
  return s;
}

/**
 * Flansch: links Ansicht mit vier Bohrungen auf dem Lochkreis (unter 45°), Schnittlinie senkrecht durch die Mitte.
 * Rechts Schnitt A-A: die Bohrungen sind in die Schnittebene gedreht (NA S. 52). Masse mm: Ø100, Nabe Ø50, Bohrung Ø30, 4 × Ø10 auf Ø76.
 */
export function flansch(): S {
  const s = blatt(330, 'Flansch mit Bohrungen auf dem Lochkreis');
  const m = 1.6, cx = 170, cy = 170, hat = schraffurMuster(s, 'f', { abstand: 8, ds: DS });
  kreis(s, cx, cy, 50 * m); kreis(s, cx, cy, 25 * m); kreis(s, cx, cy, 15 * m);
  kreis(s, cx, cy, 38 * m, '04.1');
  mitte(s, cx - 50 * m - 12, cy, cx + 50 * m + 12, cy);
  mitte(s, cx, cy - 50 * m - 12, cx, cy + 50 * m + 12);
  for (const w of [45, 135, 225, 315]) {
    const a = (w * Math.PI) / 180, hx = cx + 38 * m * Math.cos(a), hy = cy - 38 * m * Math.sin(a);
    kreis(s, hx, hy, 5 * m);
    mitte(s, hx - Math.cos(a) * (5 * m + 6), hy + Math.sin(a) * (5 * m + 6), hx + Math.cos(a) * (5 * m + 6), hy - Math.sin(a) * (5 * m + 6));
  }
  // Schnittlinie: Enden breit, Pfeile nach rechts (Blick von links), Buchstaben in der Verlängerung
  for (const h of [-1, 1]) {
    const ye = cy + h * (50 * m + 26), yi = cy + h * (50 * m - 8);
    L(s, '04.2', cx, ye, cx, yi);
    kennPfeil(s, cx - 31, ye - h * 4, cx - 1, ye - h * 4);
    kennTxt(s, cx, ye + (h > 0 ? 26 : -10), 'A');
  }
  // Schnitt A-A rechts (Methode 1: Blick von links, rechts angeordnet). Flansch links (0–12), Nabe rechts (12–42)
  const x0 = 420;
  const X = (x: number) => x0 + x * m, Y = (y: number) => cy - y * m;
  for (const h of [1, -1]) {
    flaeche(s, [[X(0), Y(h * 15)], [X(42), Y(h * 15)], [X(42), Y(h * 25)], [X(12), Y(h * 25)], [X(12), Y(h * 33)], [X(0), Y(h * 33)]], hat);
    flaeche(s, [[X(0), Y(h * 43)], [X(12), Y(h * 43)], [X(12), Y(h * 50)], [X(0), Y(h * 50)]], hat);
    zug(s, [[X(0), Y(h * 33)], [X(0), Y(h * 15)]]);
    zug(s, [[X(0), Y(h * 43)], [X(0), Y(h * 50)], [X(12), Y(h * 50)], [X(12), Y(h * 43)]]);
    zug(s, [[X(12), Y(h * 33)], [X(12), Y(h * 25)], [X(42), Y(h * 25)], [X(42), Y(h * 15)]]);
    breit(s, X(0), Y(h * 15), X(42), Y(h * 15));
    breit(s, X(0), Y(h * 33), X(12), Y(h * 33));
    breit(s, X(0), Y(h * 43), X(12), Y(h * 43));
    mitte(s, X(-5), Y(h * 38), X(17), Y(h * 38));
  }
  // Kanten hinter der Schnittebene: Stirnflächen gehen über Bohrung und Schraubenlöcher durch (NA Fig. 52/2)
  breit(s, X(0), Y(50), X(0), Y(-50)); breit(s, X(42), Y(25), X(42), Y(-25));
  for (const h of [1, -1]) breit(s, X(12), Y(h * 33), X(12), Y(h * 43));
  mitte(s, X(-6), cy, X(48), cy);
  kennTxt(s, X(21), Y(50) - 18, 'A-A');
  return s;
}

// ================================================================= Schraffur
/** Gehäuse mit Bundbuchse im Schnitt. art: richtig, gleich (Buchse wie Gehäuse), einzel (ein Teil mit zwei Richtungen). */
export type SchraffurArt = 'richtig' | 'gleich' | 'einzel';
export function baugruppe(ord: SchraffurArt[]): S {
  const s = blatt(250, 'Gehäuse und Buchse im Schnitt: drei Schraffuren');
  const m = 1.5;
  const g45 = schraffurMuster(s, 'g45', { abstand: 8, ds: 1.1 }), gm45 = schraffurMuster(s, 'gm45', { abstand: 8, ds: 1.1, winkel: -45 });
  const b45 = schraffurMuster(s, 'b45', { abstand: 5, ds: 1.1 }), bm45 = schraffurMuster(s, 'bm45', { abstand: 5, ds: 1.1, winkel: -45 });
  ord.forEach((art, i) => {
    const x0 = 80 + i * 200, ya = 140;
    const X = (x: number) => x0 + x * m, Y = (y: number) => ya - y * m;
    for (const h of [1, -1]) {
      const gh = art === 'einzel' && h < 0 ? gm45 : g45;
      const bh = art === 'gleich' ? g45 : art === 'einzel' ? (h > 0 ? bm45 : b45) : gm45;
      flaeche(s, [[X(0), Y(h * 25)], [X(60), Y(h * 25)], [X(60), Y(h * 50)], [X(0), Y(h * 50)]], gh);
      flaeche(s, [[X(-8), Y(h * 18)], [X(60), Y(h * 18)], [X(60), Y(h * 25)], [X(0), Y(h * 25)], [X(0), Y(h * 35)], [X(-8), Y(h * 35)]], bh);
      zug(s, [[X(0), Y(h * 35)], [X(0), Y(h * 50)], [X(60), Y(h * 50)], [X(60), Y(h * 18)], [X(-8), Y(h * 18)], [X(-8), Y(h * 35)], [X(0), Y(h * 35)], [X(0), Y(h * 25)], [X(60), Y(h * 25)]], '01.2');
    }
    mitte(s, X(-14), ya, X(66), ya);
    buchstabe(s, X(26), 28, 'ABC'[i]);
  });
  return s;
}

/** Zwei aufeinanderliegende Bleche geschwärzt, rechts vergrössert der Spalt mit «?» (NA S. 54). */
export function geschwaerzt(): S {
  const s = blatt(330, 'Schmale Schnittflächen geschwärzt');
  flaeche(s, [[60, 80], [380, 80], [380, 90], [60, 90]], C.INK);
  flaeche(s, [[250, 93], [580, 93], [580, 103], [250, 103]], C.INK);
  // Lupe: Hilfe, keine Normlinie
  const lx = 330, ly = 230, lr = 80;
  s.append(el('circle', { cx: 315, cy: 92, r: 20, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.5 }));
  line(s, 315, 112, lx - 10, ly - lr, { stroke: C.GRAU, 'stroke-width': 1.5 });
  s.append(el('circle', { cx: lx, cy: ly, r: lr, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.5 }));
  const cid = `${s.getAttribute('data-mid')}lupe`;
  s.querySelector('defs')!.append(el('clipPath', { id: cid }, el('circle', { cx: lx, cy: ly, r: lr - 1 })));
  const g = el('g', { 'clip-path': `url(#${cid})` });
  g.append(el('rect', { x: lx - lr, y: ly - 60, width: 2 * lr, height: 48, fill: C.INK }), el('rect', { x: lx - lr, y: ly + 10, width: 2 * lr, height: 48, fill: C.INK }));
  s.append(g);
  // Masspfeile von aussen auf den Spalt (blau = gesucht)
  line(s, lx - 20, ly - 44, lx - 20, ly - 12, { stroke: C.L, 'stroke-width': 1.8, 'marker-end': ref(s, 'L') });
  line(s, lx - 20, ly + 42, lx - 20, ly + 10, { stroke: C.L, 'stroke-width': 1.8, 'marker-end': ref(s, 'L') });
  txt(s, lx - 4, ly + 7, '?', { fill: C.L, 'font-size': 20, 'font-weight': 700 });
  return s;
}

/** Grosse Schnittfläche nur in der Randzone schraffiert (1), Beschriftung unterbricht die Schraffur (2) (NA S. 53). */
export function randzone(nr: [string, string]): S {
  const s = blatt(270, 'Randzone und Beschriftung in der Schraffur');
  const g = schraffurMuster(s, 'rz', { abstand: 8, ds: DS }), b = schraffurMuster(s, 'rb', { abstand: 8, ds: DS, winkel: -45 });
  const x0 = 50, y0 = 60, w = 320, h = 170, z = 18;
  s.append(el('path', { d: `M${x0},${y0} h${w} v${h} h${-w} Z M${x0 + z},${y0 + z} v${h - 2 * z} h${w - 2 * z} v${-(h - 2 * z)} Z`, fill: g, 'fill-rule': 'evenodd' }));
  zug(s, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0]]);
  const x1 = 420, y1 = 100, w1 = 170, h1 = 90;
  flaeche(s, [[x1, y1], [x1 + w1, y1], [x1 + w1, y1 + h1], [x1, y1 + h1]], b);
  zug(s, [[x1, y1], [x1 + w1, y1], [x1 + w1, y1 + h1], [x1, y1 + h1], [x1, y1]]);
  s.append(el('rect', { x: x1 + w1 / 2 - 32, y: y1 + h1 / 2 - 15, width: 64, height: 26, fill: '#fff' }));
  txt(s, x1 + w1 / 2, y1 + h1 / 2 + 5, 'S235', { 'font-size': 17, 'text-anchor': 'middle' });
  nummer(s, nr[0], x0 + w / 2, y0 - 32, x0 + w / 2, y0 + 9);
  nummer(s, nr[1], x1 + w1 / 2, y1 - 42, x1 + 30, y1 + 12);
  return s;
}
