// Bilder zum Abgleich mit dem Normen-Auszug S. 82–84 (Darstellung von Gewinden) und TB S. 90/121. Eigene Motive.
// Linien: Kanten breit, Gewindegrund schmal, verdeckt schmale Strichlinie, Mittellinien Strichpunkt. Masse blau.
import { C, blatt, el, massH, massV, txt, strichpunkt } from '../../../core/draw/svg';
import { freistichText } from './daten';

type S = SVGSVGElement;
const B = 2.2, N = 0.9, STRICH = '8 4';
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, dash?: string) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.8, strichpunkt(Math.hypot(x2 - x1, y2 - y1)));
const pfad = (s: S, d: string, fill = 'none', w = B) => s.append(el('path', { d, fill, stroke: fill === 'none' || w > 0 ? C.INK : 'none', 'stroke-width': w }));
const kreis = (s: S, cx: number, cy: number, r: number, w: number, o: { fill?: string; dash?: string } = {}) =>
  s.append(el('circle', { cx, cy, r, fill: o.fill ?? 'none', stroke: C.INK, 'stroke-width': w, ...(o.dash ? { 'stroke-dasharray': o.dash } : {}) }));

/** Masszahl etwas grösser, damit sie am Handy (390 px) mindestens 9 px hat. */
const gross = (s: S) => (s.lastElementChild as SVGElement).setAttribute('font-size', '17');

function schraffur(s: S, id = 'na', winkel = 45): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${winkel})` },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.8 })));
  return `url(#${full})`;
}

/** ¾-Kreis, offen oben rechts wie im Tabellenbuch S. 121 (Bogen von 10° im Uhrzeigersinn bis 280°). */
function dreiviertel(s: S, cx: number, cy: number, r: number, w: number, dash?: string) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(10), [x1, y1] = p(280);
  s.append(el('path', { d: `M${x0},${y0} A${r},${r} 0 1 1 ${x1},${y1}`, fill: 'none', stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
}

export type StutzenFehler = 'schraffur' | 'fase' | 'ende';

/**
 * Gewindestutzen mit Aussengewinde im Halbschnitt (oben geschnitten) und Seitenansicht.
 * NA S. 82: Beim Aussengewinde begrenzt der Gewindeaussendurchmesser die Schraffur.
 * fehler: Schraffur nur bis Kern, Fasenkante in der Seitenansicht, Gewindeende schmal.
 */
export function stutzen(o: { fehler?: StutzenFehler; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Gewindestutzen im Halbschnitt');
  const hat = schraffur(s);
  const cy = 150, x0 = 60, f = 7, xb = 240, xs = 280, xe = 380, ra = 50, rk = 42, rf = ra - f, ri = 26, rb = 80;
  const oben = `M${x0},${cy - ri} L${x0},${cy - rf} L${x0 + f},${cy - ra} L${xs},${cy - ra} L${xs},${cy - rb} L${xe},${cy - rb} L${xe},${cy - ri} Z`;
  pfad(s, oben, hat, 0);
  if (o.fehler === 'schraffur') s.append(el('rect', { x: x0, y: cy - ra, width: xb - x0, height: ra - rk, fill: '#fff' }));
  pfad(s, oben);
  // Ansicht unten
  pfad(s, `M${x0},${cy} L${x0},${cy + rf} L${x0 + f},${cy + ra} L${xs},${cy + ra} L${xs},${cy + rb} L${xe},${cy + rb} L${xe},${cy}`);
  L(s, x0 + f, cy, x0 + f, cy + ra);
  L(s, xs, cy, xs, cy + ra); // Absatzkante am Bund (Ansicht) bis zur Mittellinie
  // Halbschnitt: Kanten der offenen Bohrung an beiden Stirnseiten bis zur Mittellinie (TB S. 74)
  L(s, x0, cy - ri, x0, cy); L(s, xe, cy - ri, xe, cy);
  // Gewindegrund schmal
  L(s, x0 + 2, cy - rk, xb, cy - rk, N); L(s, x0 + 2, cy + rk, xb, cy + rk, N);
  // Gewindeende (nutzbare Gewindelänge) bis zum Aussendurchmesser
  const we = o.fehler === 'ende' ? N : B;
  L(s, xb, cy - ra, xb, cy - rk, we); L(s, xb, cy, xb, cy + ra, we);
  mitte(s, x0 - 16, cy, xe + 16, cy);
  // Seitenansicht von links (rechts gezeichnet)
  const cx = 520;
  kreis(s, cx, cy, rb, B); kreis(s, cx, cy, ra, B); dreiviertel(s, cx, cy, rk, N); kreis(s, cx, cy, ri, B);
  if (o.fehler === 'fase') kreis(s, cx, cy, rf, B);
  mitte(s, cx - rb - 14, cy, cx + rb + 14, cy); mitte(s, cx, cy - rb - 14, cx, cy + rb + 14);
  return s;
}

export type VerdecktArt = 'innen' | 'aussen' | 'beideVoll' | 'gemischt';
/** Verdecktes Gewinde in der Stirnansicht (NA S. 82, 2.6.1.2): vier Varianten A–D. */
export function verdecktKreise(reihe: VerdecktArt[]): S {
  const s = blatt(200, 'Verdeckte Gewinde in der Stirnansicht');
  const ra = 42, rk = 34;
  reihe.forEach((a, i) => {
    const cx = 90 + i * 153, cy = 100;
    if (a === 'innen') { kreis(s, cx, cy, rk, N, { dash: STRICH }); dreiviertel(s, cx, cy, ra, N, STRICH); }
    if (a === 'aussen') { kreis(s, cx, cy, ra, N, { dash: STRICH }); dreiviertel(s, cx, cy, rk, N, STRICH); }
    if (a === 'beideVoll') { kreis(s, cx, cy, ra, N, { dash: STRICH }); kreis(s, cx, cy, rk, N, { dash: STRICH }); }
    if (a === 'gemischt') { kreis(s, cx, cy, rk, N, { dash: STRICH }); dreiviertel(s, cx, cy, ra, N); }
    mitte(s, cx - 56, cy, cx + 56, cy); mitte(s, cx, cy - 56, cx, cy + 56);
    txt(s, cx, 186, 'ABCD'[i], { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
  });
  return s;
}

/** Durchgangsgewinde im Längsschnitt mit Schnittverlauf A-A und dem Schnitt A-A quer (eigenes Motiv: Klemmstück). */
export function durchgang(o: { m?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Klemmstück mit Durchgangsgewinde');
  const hat = schraffur(s);
  const cy = 150, x0 = 70, x1 = 250, h = 90, rk = 30, ra = 36, xa = 160;
  s.append(el('rect', { x: x0, y: cy - h, width: x1 - x0, height: 2 * h, fill: hat, stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: x0 + 1, y: cy - rk, width: x1 - x0 - 2, height: 2 * rk, fill: '#fff' }));
  L(s, x0, cy - rk, x1, cy - rk); L(s, x0, cy + rk, x1, cy + rk);
  L(s, x0, cy - ra, x1, cy - ra, N); L(s, x0, cy + ra, x1, cy + ra, N);
  mitte(s, x0 - 14, cy, x1 + 14, cy);
  // Schnittverlauf A-A (NA S. 50): breite Enden, kurz davor die Bezugspfeile als breite Volllinie
  // (Länge ≈ Buchstabenhöhe), der Buchstabe in der Verlängerung der Schnittlinie.
  for (const [ya, yb, yp, yt] of [[cy - h - 24, cy - h - 4, cy - h - 16, cy - h - 30], [cy + h + 4, cy + h + 24, cy + h + 16, cy + h + 44]]) {
    L(s, xa, ya, xa, yb, 2.6);
    // Pfeil: Spitze berührt die Schnittlinie, Schaft auf der Seite des Betrachters (NA Fig. 50/1, wie kennPfeil)
    L(s, xa - 24, yp, xa - 11, yp, B); // Blick nach rechts, der Schnitt steht rechts
    s.append(el('polygon', { points: `${xa - 1.3},${yp} ${xa - 12},${yp - 3.5} ${xa - 12},${yp + 3.5}`, fill: C.INK }));
    txt(s, xa, yt, 'A', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
  }
  if (o.m) { massV(s, cy - ra, cy + ra, 40, o.m, x0); gross(s); }
  // Schnitt A-A
  const cx = 470;
  txt(s, cx, cy - h - 14, 'A-A', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
  s.append(el('rect', { x: cx - h, y: cy - h, width: 2 * h, height: 2 * h, fill: hat, stroke: C.INK, 'stroke-width': B }));
  kreis(s, cx, cy, rk, B, { fill: '#fff' });
  dreiviertel(s, cx, cy, ra, N);
  mitte(s, cx - h - 14, cy, cx + h + 14, cy); mitte(s, cx, cy - h - 4, cx, cy + h + 14);
  return s;
}

/**
 * Drehteil mit Aussengewinde und Gewindefreistich (Prüfungsstil, wie Klausur Bemassung).
 * d: Nenndurchmesser, l: Länge bis zum Bund. Die Gewindelänge ist mit «?» markiert.
 * freistichFrage: Werte des Freistichs als «?» (sonst verrät das Bild die Lösung), dafür ohne «?» an der Gewindelänge.
 */
export function drehteil(o: { d: number; l: number; titel?: string; freistichFrage?: boolean }): S {
  const s = blatt(300, o.titel ?? 'Drehteil mit Gewindefreistich');
  const cy = 150, x0 = 110, f = 5, xf = 270, xb = 300, xr = 370, xe = 520;
  const ra = 36, rk = 30, rfr = 26, rb = 70, rw = 44;
  const halb = (sg: number) => {
    const y = (r: number) => cy + sg * r;
    pfad(s, `M${x0},${cy} L${x0},${y(ra - f)} L${x0 + f},${y(ra)} L${xf},${y(ra)} L${xf + 6},${y(rfr)} L${xb - 4},${y(rfr)} Q${xb},${y(rfr)} ${xb},${y(rfr + 4)} L${xb},${y(rb)} L${xr},${y(rb)} L${xr},${y(rw)} L${xe - f},${y(rw)} L${xe},${y(rw - f)} L${xe},${cy}`);
    L(s, x0 + 2, y(rk), xf, y(rk), N);
  };
  halb(-1); halb(1);
  L(s, x0 + f, cy - ra, x0 + f, cy + ra); L(s, xf, cy - ra, xf, cy + ra);
  L(s, xr, cy - rw, xr, cy + rw); L(s, xe - f, cy - rw, xe - f, cy + rw);
  mitte(s, x0 - 16, cy, xe + 16, cy);
  massV(s, cy - ra, cy + ra, 70, `M${o.d}`, x0 + f); gross(s);
  massH(s, x0, xb, cy + rb + 34, String(o.l), cy + ra + 2, cy + rb + 2); gross(s);
  if (!o.freistichFrage) { massH(s, x0, xf, cy - ra - 30, '?', cy - ra - 2); gross(s); }
  // Hinweislinie zum Freistich
  const px = xf + 16, py = cy - rfr;
  L(s, px, py, 330, 44, 1); L(s, 330, 44, 600, 44, 1);
  s.append(el('circle', { cx: px, cy: py, r: 3, fill: C.INK }));
  txt(s, 336, 38, o.freistichFrage ? '⌀? h13×?×R?' : freistichText(o.d, 'aussen'), { 'font-size': 16, fill: C.L });
  return s;
}
