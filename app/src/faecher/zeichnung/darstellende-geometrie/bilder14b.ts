// Durchdringung und Abwicklung am Zylinder: eigene Motive zu TopDesign 14.3–14.4 (S. 235–239, Seitenbilder angesehen).
// Projektionsmethode 1. Alle Kurven sind punktweise gerechnet, die Ansichten fluchten.
// Im Bildkatalog gibt es zu Durchdringung und Rohrabwicklung keine Referenz (gesucht 22.12.).
import { C, LB, blatt, el, line, massH, massV, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';

type S = SVGSVGElement;
type P = [number, number];
const BL = C.L, HILF = '#9aa3ad', SCHRIFT = 19;
const rad = (g: number) => (g * Math.PI) / 180;

// ================================================================= Rechnen
/** Durchdringung zweier Zylinder mit gekreuzten Achsen: Abstand der Kante von der Achse des grossen Zylinders (R) auf der Höhe z des kleinen (r). */
export const kante = (R: number, r: number, z: number) => Math.sqrt(R * R - (r * r - z * z));
/** So weit reicht die Kante höchstens hinter die Mantellinie des grossen Zylinders. */
export const einzug = (R: number, r: number) => R - Math.sqrt(R * R - r * r);

/** Schnittform: 'schraeg' = Ebene über den ganzen Durchmesser, 'knick' = schräg bis zur Achse, dann waagrecht. alpha = Winkel zur Achse. */
export type Form = 'schraeg' | 'knick';
/** Länge der Mantellinie n (von 12). Linie 0 = Naht an der kürzesten Stelle. */
export const mantel = (d: number, h0: number, alpha: number, n: number, form: Form = 'schraeg') => {
  const weg = (d / 2) * (1 - Math.cos(rad(30 * n))); // waagrechter Abstand von der Naht in der Vorderansicht
  return h0 + (form === 'knick' ? Math.min(weg, d / 2) : weg) / Math.tan(rad(alpha));
};

// ================================================================= Bausteine
const zug = (s: S, pts: P[], o: Record<string, string | number> = {}) =>
  s.append(el('path', { d: 'M' + pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' L'), fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round', ...o }));
const kreis = (s: S, cx: number, cy: number, r: number, o: Record<string, string | number> = {}) =>
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, ...o }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => linie(s, '04.1', x1, y1, x2, y2, { punktMin: 2 });
const t = (s: S, x: number, y: number, w: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, w, { 'font-size': SCHRIFT, 'text-anchor': 'middle', ...o });
const zahlGross = (s: S) => s.lastElementChild!.setAttribute('font-size', String(SCHRIFT));
const mH = (...a: Parameters<typeof massH>) => { massH(...a); zahlGross(a[0]); };
const mV = (...a: Parameters<typeof massV>) => { massV(...a); zahlGross(a[0]); };

// ================================================================= Durchdringung
/** Formen der Kante: richtig ist 'kurve' (d < D) oder 'spitz' (d = D). */
export const KANTEN = ['kurve', 'gegen', 'gerade', 'spitz'] as const;
export type Kante = (typeof KANTEN)[number];

/** Punkte der Kante in der Vorderansicht, relativ zum Achsenschnittpunkt (x nach rechts, y nach unten). */
export function kantenPunkte(R: number, r: number, art: Kante): P[] {
  if (art === 'gerade') return [[-R, -r], [-R, r]];
  if (art === 'spitz') return [[-R, -r], [0, 0], [-R, r]];
  // Bei gleichen Durchmessern zeigt die falsche «Kurve» einen Bogen, wie er zu einem dünneren Zapfen gehört.
  const rr = Math.min(r, 0.86 * R), pts: P[] = [];
  for (let i = -24; i <= 24; i++) {
    const x = kante(R, rr, (rr * i) / 24);
    pts.push([art === 'kurve' ? -x : -2 * R + x, (r * i) / 24]);
  }
  return pts;
}

/** Vorderansicht: stehender Zylinder (R, Höhe 2·H) mit Zapfen nach links bis x = −L. Mitte bei (cx, cy). */
function vorne(s: S, cx: number, cy: number, R: number, r: number, H: number, L: number, k?: Kante, farbe: string = C.INK) {
  zug(s, [[cx - R, cy - r], [cx - R, cy - H], [cx + R, cy - H], [cx + R, cy + H], [cx - R, cy + H], [cx - R, cy + r]]);
  zug(s, [[cx - R, cy - r], [cx - L, cy - r], [cx - L, cy + r], [cx - R, cy + r]]);
  if (k) zug(s, kantenPunkte(R, r, k).map(([x, y]) => [cx + x, cy + y]), { stroke: farbe, 'stroke-width': farbe === C.INK ? LB.breit : 2.6 });
}

const RPX = 72;
/**
 * Bolzen (⌀D) mit Querzapfen (⌀d) in V, SL und D. auswahl: vier Vorschläge A–D darunter.
 * loesung: richtige Kante mit den Hilfslinien für einen Punkt (1 → 2 → 3) und dem Mass e.
 */
export function zapfen(D: number, d: number, o: { auswahl?: Kante[]; loesung?: boolean; e?: string } = {}): S {
  const R = RPX, r = (R * d) / D, H = 98, L = 140;
  const cx = 226, cy = 30 + H, sx = 470, dy = cy + H + 62 + R;
  const s = blatt(dy + R + 60 + (o.auswahl ? 176 : 0), 'Bolzen mit Querzapfen in drei Ansichten');
  const richtig: Kante = d === D ? 'spitz' : 'kurve';
  // Seitenansicht von links: Zapfen kommt auf den Betrachter zu
  zug(s, [[sx - R, cy - H], [sx + R, cy - H], [sx + R, cy + H], [sx - R, cy + H], [sx - R, cy - H]]);
  kreis(s, sx, cy, r);
  // Draufsicht: Deckfläche ganz sichtbar, Zapfen liegt tiefer und endet am Kreis
  kreis(s, cx, dy, R);
  const xk = Math.sqrt(R * R - r * r);
  zug(s, [[cx - xk, dy - r], [cx - L, dy - r], [cx - L, dy + r], [cx - xk, dy + r]]);
  vorne(s, cx, cy, R, r, H, L, o.loesung ? richtig : undefined, BL);
  // Mittellinien
  achse(s, cx, cy - H - 12, cx, cy + H + 12); achse(s, cx - L - 12, cy, cx + R + 12, cy);
  achse(s, sx, cy - H - 12, sx, cy + H + 12); achse(s, sx - R - 12, cy, sx + R + 12, cy);
  achse(s, cx, dy - R - 12, cx, dy + R + 12); achse(s, cx - L - 12, dy, cx + R + 12, dy);
  mV(s, cy - r, cy + r, cx - L - 32, `⌀${d}`, cx - L);
  mH(s, cx - R, cx + R, dy + R + 44, `⌀${D}`, dy);
  if (!o.loesung) t(s, cx - R - 14, cy - 8, '?', { fill: BL, 'font-size': 28, 'font-weight': 700, 'text-anchor': 'end' });
  if (o.loesung) {
    // zwölf Punkte des Zapfens
    for (let i = 0; i < 12; i++) {
      const y = r * Math.cos(rad(30 * i)), z = r * Math.sin(rad(30 * i));
      const x = kante(R, r, z);
      for (const [px, py] of [[sx + y, cy - z], [cx - x, cy - z], [cx - x, dy + y]] as P[]) kreis(s, px, py, 2.6, { fill: BL, stroke: 'none' });
    }
    // ein Punkt ausführlich: Hilfsebene auf der Höhe z
    const y = r * Math.cos(rad(60)), z = r * Math.sin(rad(60)), x = kante(R, r, z);
    const h = { stroke: BL, 'stroke-width': 1.3 };
    line(s, cx - x, cy - z, sx + y, cy - z, h);
    line(s, sx + y, cy - z, sx + y, dy + y, h);
    line(s, sx + y, dy + y, cx - x, dy + y, h);
    line(s, cx - x, dy + y, cx - x, cy - z, h);
    line(s, sx - 34, dy - 34, sx + r + 14, dy + r + 14); // 45°-Linie
    t(s, sx + r + 20, dy + r + 6, '45°', { 'text-anchor': 'start' });
    const nr = (px: number, py: number, n: string) => {
      kreis(s, px, py, 12, { fill: '#fff', stroke: BL, 'stroke-width': 1.4 });
      t(s, px, py + 6.5, n, { fill: BL, 'font-size': 18, 'font-weight': 700 });
    };
    nr(sx + y + 22, cy - z - 17, '1'); nr(cx - x - 22, dy + y - 19, '2'); nr(cx - x + 22, cy - z - 17, '3');
    // Mass e zwischen Mantellinie und Scheitel
    const xe = cx - xk, ye = cy + H + 22;
    line(s, cx - R, cy + H, cx - R, ye + 6); line(s, xe, cy, xe, ye + 6);
    const klein = xe - (cx - R) < 34;
    // Zahl links daneben: Rechts läuft die Hilfslinie von Punkt 3 nach 2 durch.
    if (klein) massPfeilAussen(s, cx - R, xe, ye);
    else { mH(s, cx - R, xe, ye, '', ye); line(s, cx - R - 24, ye, cx - R, ye); }
    t(s, cx - R - 28, ye + 6, o.e ?? 'e', { fill: BL, 'text-anchor': 'end' });
  }
  if (o.auswahl) {
    const f = 0.62, y0 = dy + R + 90;
    o.auswahl.forEach((k, i) => {
      const x = 100 + i * 156;
      t(s, x - 60, y0 + 22, 'ABCD'[i], { fill: BL, 'font-size': 24, 'font-weight': 700 });
      vorne(s, x, y0 + 72, R * f, r * f, H * f, L * f - 6, k);
    });
  }
  return s;
}

/** Platzmangel: Masspfeile von aussen. */
function massPfeilAussen(s: S, x1: number, x2: number, y: number) {
  const m = `url(#${s.getAttribute('data-mid')}D)`;
  line(s, x1 - 24, y, x1, y, { 'marker-end': m });
  line(s, x2 + 24, y, x2, y, { 'marker-end': m });
  line(s, x1, y, x2, y);
}

// ================================================================= Abwicklung
interface Rohr { d: number; h0: number; alpha: number; form?: Form }

/** Umriss der Abwicklung ab (x0, y0) links unten, Massstab m. Kurve punktweise, 5 Punkte pro Teilung. */
function mantelflaeche(s: S, q: Rohr, x0: number, y0: number, m: number) {
  const L = Math.PI * q.d * m, pts: P[] = [[x0, y0]];
  for (let i = 0; i <= 120; i++) pts.push([x0 + (L * i) / 120, y0 - mantel(q.d, q.h0, q.alpha, i / 10, q.form) * m]);
  pts.push([x0 + L, y0], [x0, y0]);
  zug(s, pts, { fill: '#eef4fb' });
  return L;
}

/** Nur die Abwicklung mit L, h_min und h_max, Mantellinie n blau (gesucht). */
export function blech(q: Rohr, masse: { L: string; min: string; max: string }, n: number): S {
  const hMax = mantel(q.d, q.h0, q.alpha, 6, q.form);
  const m = Math.min(490 / (Math.PI * q.d), 290 / hMax), L = Math.PI * q.d * m;
  const x0 = 70 + (490 - L) / 2, y0 = 26 + hMax * m;
  const s = blatt(y0 + 86, 'Abwicklung eines Rohrstücks mit 12 Mantellinien');
  mantelflaeche(s, q, x0, y0, m);
  for (let i = 0; i <= 12; i++) {
    const x = x0 + (L * i) / 12, y = y0 - mantel(q.d, q.h0, q.alpha, i, q.form) * m;
    if (i > 0 && i < 12) line(s, x, y0, x, y, i === n ? { stroke: BL, 'stroke-width': 3 } : {});
    t(s, x, y0 + 21, String(i), i === n ? { fill: BL, 'font-weight': 700 } : {});
  }
  mV(s, y0 - q.h0 * m, y0, x0 - 30, masse.min, x0);
  mV(s, y0 - hMax * m, y0, x0 + L + 46, masse.max, x0 + L / 2);
  mH(s, x0, x0 + L, y0 + 68, masse.L, y0 + 28);
  return s;
}

/**
 * Rohrstück in V und D, daneben die Abwicklung auf gleicher Höhe (gleicher Massstab).
 * leer: nur die Grundlinie der Abwicklung (Aufgabe). n: Mantellinie, die blau übertragen wird.
 */
export function stutzen(q: Rohr, o: { leer?: boolean; n?: number; h0?: string; hn?: string; b?: string } = {}): S {
  const B = 124, m = B / q.d, r = B / 2, cx = 126, x0 = 226;
  const h = (i: number) => mantel(q.d, q.h0, q.alpha, i, q.form) * m;
  const yb = 34 + h(6), cy = yb + 62 + r + 14;
  const s = blatt(cy + r + 38, 'Rohrstück mit Mantellinien und Abwicklung');
  const xV = (i: number) => cx - r * Math.cos(rad(30 * i));
  const L = Math.PI * B;
  // Abwicklung
  if (o.leer) line(s, x0, yb, x0 + L, yb, { 'stroke-width': LB.breit });
  else mantelflaeche(s, q, x0, yb, m);
  for (let i = 0; i <= 12; i++) {
    const x = x0 + (L * i) / 12, an = o.n === i || (o.n !== undefined && o.n === 12 - i);
    if (o.leer) line(s, x, yb - 6, x, yb + 6);
    else if (i > 0 && i < 12) line(s, x, yb, x, yb - h(i), an ? { stroke: BL, 'stroke-width': 3 } : {});
    t(s, x, yb + 24, String(i), an ? { fill: BL, 'font-weight': 700 } : {});
  }
  if (o.leer) t(s, x0 + L / 2, yb - 70, 'Abwicklung: selbst skizzieren', { fill: BL });
  // Höhen waagrecht übertragen
  if (!o.leer) for (let i = 0; i <= 6; i++) {
    const an = o.n === i;
    line(s, xV(i), yb - h(i), x0 + (L * i) / 12, yb - h(i), { stroke: an ? BL : HILF, 'stroke-width': an ? 1.6 : 1, 'stroke-dasharray': '5 4' });
  }
  // Vorderansicht
  const oben: P[] = q.form === 'knick' ? [[cx - r, yb - h(0)], [cx, yb - h(3)], [cx + r, yb - h(3)]] : [[cx - r, yb - h(0)], [cx + r, yb - h(6)]];
  zug(s, [[cx - r, yb], ...oben, [cx + r, yb], [cx - r, yb]]);
  for (let i = 1; i < 6; i++) if (i !== 3) line(s, xV(i), yb - h(i), xV(i), yb, o.n === i ? { stroke: BL, 'stroke-width': 3 } : {});
  achse(s, cx, yb - h(3) - 14, cx, yb + 14);
  // Winkel alpha zwischen Schnitt und Achsrichtung
  const [ax, ay] = oben[1];
  const a = rad(q.alpha), ra = q.form === 'knick' ? 40 : 52;
  s.append(el('path', { d: `M${ax},${ay + ra} A${ra},${ra} 0 0 1 ${(ax - ra * Math.sin(a)).toFixed(2)},${(ay + ra * Math.cos(a)).toFixed(2)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }));
  const rt = ra + 13;
  s.append(el('circle', { cx: ax - rt * Math.sin(a / 2), cy: ay + rt * Math.cos(a / 2), r: 9.5, fill: '#fff' }));
  t(s, ax - rt * Math.sin(a / 2), ay + rt * Math.cos(a / 2) + 5.5, 'α', { fill: BL });
  if (o.h0) mV(s, yb - h(0), yb, cx - r - 28, o.h0, cx - r);
  if (o.hn && o.n !== undefined) t(s, x0 + (L * o.n) / 12 + 7, yb - 14, o.hn, { fill: BL, 'text-anchor': 'start', 'font-weight': 700, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  // Draufsicht mit 12 Teilen, 0 = Naht links
  kreis(s, cx, cy, r);
  if (q.form === 'knick') line(s, cx, cy - r, cx, cy + r, { 'stroke-width': LB.breit });
  for (let i = 0; i < 12; i++) {
    const w = rad(180 - 30 * i), ex = Math.cos(w), ey = -Math.sin(w);
    if (i % 6) line(s, cx, cy, cx + ex * (r + 4), cy + ey * (r + 4));
    t(s, cx + ex * (r + 17), cy + ey * (r + 17) + 6.5, String(i), o.n === i || (o.n !== undefined && o.n === 12 - i) ? { fill: BL, 'font-weight': 700 } : { 'font-size': 17 });
  }
  achse(s, cx - r - 6, cy, cx + r + 6, cy);
  if (o.b) {
    // Bogen b zwischen 0 und 1
    s.append(el('path', { d: `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx - r * Math.cos(rad(30))},${cy - r / 2}`, fill: 'none', stroke: BL, 'stroke-width': 4 }));
    line(s, x0, yb, x0 + L / 12, yb, { stroke: BL, 'stroke-width': 4 });
    t(s, x0, cy - 14, 'Bogen b in D = Abstand in der Abwicklung', { fill: BL, 'text-anchor': 'start' });
    t(s, x0, cy + 16, o.b, { fill: BL, 'text-anchor': 'start' });
  }
  return s;
}
