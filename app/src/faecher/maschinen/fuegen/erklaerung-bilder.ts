// Bausteine und Bilder für die Bild-Erklärungen «Fügen». Eigene Motive.
// Weisser Stil: Tabellen, Kennzahlen in Feldern, Skalen und einfache Schnittbilder. Stelle gelb = davon spricht der Satz.
import { C, blatt, el, line, gross, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import type { ChoiceAsk, Task } from '../../../core/types';
import { feld, gelbForm, paar, ring, strich, type Teil } from '../../zeichnung/bemassung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { MW_AUFGABEN } from './mw';
import { PROBETEST } from './probetest';
import { GASE, KLEBSTOFFE, type GasId } from './rechnen';

export { feld, paar, ring, strich };
export type S = SVGSVGElement;
type A = Record<string, string | number>;
export const NAHT = '#e7c99a', RAND = '#8a5a1e', LOT = '#d84a3a', KLEBER = '#f2d33a', GLUT = '#ff8a3d', ROT = '#d32f2f', TON = '#fff3bf', GOLD = '#e0b400';
export const R1 = { resultat: true };

/** Richtige Antwort einer Auswahlfrage im Wortlaut (n = Nummer der Teilfrage). */
export const richtig = (id: string, p: unknown, n = 0): string => {
  const t = [...AUFGABEN, ...MW_AUFGABEN, ...PROBETEST, ...KLAUSUR].find((x: Task) => x.id === id)!;
  const q = t.asks(p as never)[n] as ChoiceAsk;
  return q.opts[q.a];
};

// ---------- Grundformen ----------
export const bild = (h: number, titel: string, z: (s: S) => void): Bild => () => { const s = blatt(h, titel); z(s); return s; };
export const t = (s: S, x: number, y: number, w: string, o: A = {}) => txt(s, x, y, w, { 'font-size': 19, ...o });
export const tm = (s: S, x: number, y: number, w: string, o: A = {}) => t(s, x, y, w, { 'text-anchor': 'middle', ...o });
export const box = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
export const pfad = (s: S, d: string, fill: string = C.STAHL, o: A = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
export const punkt = (s: S, cx: number, cy: number, r: number, fill: string, o: A = {}) => s.append(el('circle', { cx, cy, r, fill, ...o }));
/** Pfeil. art F = Kraft (magenta), V = Bewegung/Wärme (orange), L = blau. */
export const pf = (s: S, x1: number, y1: number, x2: number, y2: number, art: 'F' | 'V' | 'L' = 'F') =>
  line(s, x1, y1, x2, y2, { stroke: C[art], 'stroke-width': 3.2, 'marker-end': ref(s, art) });
export const kraftDazu = (b: Bild, x1: number, y1: number, x2: number, y2: number, wort = '', tx = 0, ty = 0): Bild =>
  dazu(b, (s) => { pf(s, x1, y1, x2, y2); if (wort) t(s, tx, ty, wort, { fill: C.F, 'font-weight': 600 }); });

// ---------- Tabellen und Felder ----------
/** Tabelle: X = Spaltengrenzen, gelb = Zeilennummern (0 = erste Zeile unter dem Kopf). Text linksbündig. */
export const tab = (X: number[], kopf: string[], zeilen: string[][], gelb: number[] = [], zellen: [number, number][] = []): Bild =>
  bild(20 + (zeilen.length + 1) * 38, kopf.join(' / '), (s) => {
    const y = (r: number) => 8 + r * 38, n = zeilen.length + 1;
    gelb.forEach((g) => s.append(el('rect', { x: X[0], y: y(g + 1), width: X[X.length - 1] - X[0], height: 38, fill: '#ffe98a' })));
    zellen.forEach(([r, c]) => s.append(el('rect', { x: X[c], y: y(r + 1), width: X[c + 1] - X[c], height: 38, fill: '#ffe98a' })));
    [kopf, ...zeilen].forEach((z, r) => z.forEach((w, i) => t(s, X[i] + 9, y(r) + 26, w, r ? {} : { 'font-weight': 700 })));
    for (let r = 0; r <= n; r++) line(s, X[0], y(r), X[X.length - 1], y(r), { 'stroke-width': r < 2 ? 2 : 1 });
    X.forEach((x) => line(s, x, y(0), x, y(n)));
  });
/** Kurzzeichen in Felder zerlegt: [Zeichen, Bedeutung]. gelb = Felder, von denen der Satz spricht. */
export const zellen = (f: [string, string][], gelb: number[] = [], alle = true): Bild => bild(130, 'Kurzzeichen in Teilen', (s) => {
  const w = Math.min(150, 620 / f.length - 8), x0 = 320 - (f.length * (w + 8) - 8) / 2;
  f.forEach(([a, b], i) => {
    const x = x0 + i * (w + 8), g = gelb.includes(i);
    s.append(el('rect', { x, y: 12, width: w, height: 104, rx: 8, fill: g ? TON : '#fafbfc', stroke: g ? GOLD : '#c3c8ce', 'stroke-width': g ? 3 : 1.6 }));
    tm(s, x + w / 2, 58, a, { 'font-size': 26, 'font-weight': 700 });
    if (alle || g) tm(s, x + w / 2, 96, b, { 'font-size': 18, fill: C.L });
  });
});
/** Rechenzeilen als Liste, eine davon gelb (grün gehakt = geprüft). */
export const zettel = (zeilen: string[], gelb = -1, gut: number[] = []): Bild => bild(24 + zeilen.length * 42, 'Rechnung', (s) => zeilen.forEach((z, i) => {
  if (i === gelb) s.append(el('rect', { x: 6, y: 10 + i * 42, width: 628, height: 38, rx: 6, fill: '#ffe98a', stroke: GOLD, 'stroke-width': 2 }));
  if (gut.includes(i)) s.append(el('path', { d: `M14,${30 + i * 42} l6,8 l12,-16`, fill: 'none', stroke: C.M, 'stroke-width': 4, 'stroke-linecap': 'round' }));
  t(s, 42, 36 + i * 42, z);
}));
/** Ablauf in 3 oder 4 Kästchen mit Pfeilen. */
export const ablauf = (k: [string, string][], gelb: number[] = []): Bild => bild(120, k.map((x) => x[0]).join(', '), (s) => {
  const w = (628 - (k.length - 1) * 26) / k.length;
  k.forEach(([a, b], i) => {
    const x = 6 + i * (w + 26), g = gelb.includes(i);
    s.append(el('rect', { x, y: 12, width: w, height: 94, rx: 8, fill: g ? TON : '#fafbfc', stroke: g ? GOLD : '#c3c8ce', 'stroke-width': g ? 3 : 1.6 }));
    tm(s, x + w / 2, 52, a, { 'font-weight': 700 }); tm(s, x + w / 2, 84, b, { 'font-size': 18, fill: C.GRAU });
    if (i) line(s, x - 23, 59, x - 4, 59, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  });
});

// ---------- Skalen ----------
/** Temperaturskala 0 bis 1100 °C mit den drei Lötbereichen. T = Marke, gelb = Bereich 0, 1 oder 2. */
export const tempSkala = (T?: number, gelb?: number): Bild => bild(170, 'Temperaturskala Lötverfahren', (s) => {
  const x = (v: number) => 30 + (v / 1100) * 580;
  ([[0, 450, '#dbe8f6', 'weich', ''], [450, 900, '#fbdcc4', 'hart', ''], [900, 1100, '#f7b7a3', 'Hochtemp.', '']] as const).forEach(([a, b, c, n], i) => {
    s.append(el('rect', { x: x(a), y: 70, width: x(b) - x(a), height: 50, fill: i === gelb ? '#ffe98a' : c, stroke: C.INK, 'stroke-width': 1.6 }));
    tm(s, (x(a) + x(b)) / 2, 102, n, { 'font-weight': 600, 'font-size': 18 });
  });
  [0, 450, 900].forEach((v) => tm(s, x(v), 146, `${v} °C`, { 'font-size': 18, ...(v ? {} : { 'text-anchor': 'start', x: 24 }) }));
  if (T !== undefined) { pf(s, x(T), 34, x(T), 68, 'V'); tm(s, Math.min(Math.max(x(T), 60), 580), 26, `${T} °C`, { fill: C.V, 'font-weight': 700 }); }
});
/** Skala Lötspalt 0 bis 0,5 mm, grün = Richtwert 0,05 bis 0,2 mm. */
export const spaltSkala = (v?: number, wort = ''): Bild => bild(160, 'Skala Lötspalt', (s) => {
  const x = (q: number) => 40 + (q / 0.5) * 540;
  box(s, x(0), 66, x(0.05) - x(0), 44, '#f6d5d0', { 'stroke-width': 1.4 }); box(s, x(0.05), 66, x(0.2) - x(0.05), 44, '#cfe9d6', { 'stroke-width': 1.4 }); box(s, x(0.2), 66, x(0.5) - x(0.2), 44, '#f6d5d0', { 'stroke-width': 1.4 });
  tm(s, x(0.125), 95, 'gut'); tm(s, x(0.35), 95, 'zu breit');
  [[0.05, '0,05'], [0.2, '0,2'], [0.5, '0,5 mm']].forEach(([q, w]) => tm(s, x(Number(q)), 136, String(w), { 'font-size': 18 }));
  if (v !== undefined) { pf(s, x(v), 32, x(v), 64, 'V'); t(s, Math.max(x(v) - 30, 8), 24, wort, { fill: C.V, 'font-weight': 700 }); }
});

// ---------- Verfahren ----------
/** Haken wird eingesteckt: ungespannt (gestrichelt) und ausgefedert. */
export const hakenFedert: Bild = bild(230, 'Haken federt beim Einstecken', (s) => {
  pfad(s, 'M110,110 H262 V150 H110 Z', '#d7dade'); pfad(s, 'M306,110 H530 V150 H306 Z', '#d7dade');
  pfad(s, 'M284,20 H298 V142 L320,142 L298,178 V196 H284 Z', 'none', { 'stroke-dasharray': '7 5', stroke: C.GRAU });
  pfad(s, 'M284,20 H298 Q297,90 280,142 L302,142 L283,178 L282,196 H266 Q268,90 284,20 Z', '#9fd3a8');
  pf(s, 350, 128, 312, 128); t(s, 330, 180, 'Rand drückt den Haken zur Seite', { 'font-size': 18 });
  pf(s, 291, 6, 291, 46, 'V'); t(s, 312, 40, 'einstecken', { fill: C.V });
});
/** Gabel am Schweisssymbol mit Prozessnummer (Pfeillinie, Bezugslinie, Kehlnahtsymbol). */
export const gabel = (nr: number, gelb = false): Bild => bild(170, 'Schweisssymbol mit Gabel', (s) => {
  line(s, 80, 140, 180, 80, { 'stroke-width': 1.6, 'marker-start': ref(s, 'D') }); line(s, 180, 80, 430, 80, { 'stroke-width': 1.6 });
  line(s, 186, 92, 424, 92, { 'stroke-width': 1.2, 'stroke-dasharray': '10 5' });
  pfad(s, 'M290,80 V50 L320,80', 'none', { 'stroke-width': 2.4 });
  line(s, 430, 80, 462, 48, { 'stroke-width': 1.6 }); line(s, 430, 80, 462, 112, { 'stroke-width': 1.6 });
  if (gelb) s.append(el('rect', { x: 470, y: 56, width: 78, height: 48, rx: 6, fill: '#ffe98a' }));
  t(s, 478, 90, String(nr), { 'font-size': 30, 'font-weight': 700 }); t(s, 428, 146, 'Gabel', { fill: C.GRAU });
});
/** Gasschweissen: Flamme zeigt immer nach links. Schweissrichtung links (Flamme voraus) oder rechts (Flamme auf der Naht). */
export const gasRichtung = (links: boolean): Bild => bild(230, links ? 'Nach links schweissen' : 'Nach rechts schweissen', (s) => {
  box(s, 40, 150, 560, links ? 16 : 34, '#c9d0d8');
  s.append(el('rect', { x: links ? 330 : 60, y: 143, width: links ? 250 : 250, height: 10, rx: 4, fill: RAND }));
  s.append(el('ellipse', { cx: 320, cy: 152, rx: links ? 14 : 26, ry: 7, fill: GLUT }));
  s.append(el('path', { d: 'M352,112 Q330,118 296,146 Q330,146 360,122 Z', fill: '#7fb0ff', stroke: '#2f6fd0', 'stroke-width': 1.4 }));
  line(s, 356, 117, 440, 66, { 'stroke-width': 12, stroke: '#b07a2a', 'stroke-linecap': 'round' }); line(s, 440, 66, 540, 60, { 'stroke-width': 14, stroke: '#3b3f45', 'stroke-linecap': 'round' });
  t(s, 440, 40, 'Brenner'); tm(s, links ? 460 : 180, 134, 'fertige Naht', { fill: RAND });
  pf(s, links ? 280 : 360, 210, links ? 130 : 510, 210, 'V'); t(s, links ? 300 : 90, 216, 'Schweissrichtung', { fill: C.V });
});
export type Press = 'punkt' | 'buckel' | 'rolle' | 'reib' | 'ultra' | 'bolzen' | 'spiegel' | 'up';
/** Schweissverfahren als einfache Prinzipbilder. */
export const verfahren = (a: Press, gelb = false): Bild => bild(240, 'Prinzip des Schweissverfahrens', (s) => {
  const cu = '#d9925a', ring0 = (x: number, y: number, rx: number, ry: number) => gelb && s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: GOLD, 'stroke-width': 4 }));
  if (a === 'punkt' || a === 'buckel') {
    box(s, 120, 104, 400, 16); box(s, 120, a === 'buckel' ? 128 : 120, 400, 16, '#e3e7ec');
    if (a === 'punkt') { pfad(s, 'M296,60 H344 V88 L332,104 H308 L296,88 Z', cu); pfad(s, 'M296,180 H344 V152 L332,136 H308 L296,152 Z', cu); s.append(el('ellipse', { cx: 320, cy: 120, rx: 20, ry: 9, fill: GLUT, stroke: RAND, 'stroke-width': 1.4 })); ring0(320, 120, 34, 22); t(s, 360, 80, 'Elektrode aus Kupfer'); }
    else { box(s, 180, 72, 280, 32, cu); box(s, 180, 144, 280, 32, cu); [230, 320, 410].forEach((x) => { pfad(s, `M${x - 12},120 H${x + 12} L${x + 5},128 H${x - 5} Z`, GLUT); ring0(x, 123, 24, 16); }); t(s, 474, 94, 'breite Elektrode'); t(s, 474, 168, 'breite Elektrode'); }
    pf(s, 320, 14, 320, 54); pf(s, 320, 226, 320, 186); t(s, 334, 36, 'F', { fill: C.F, 'font-weight': 600 }); t(s, 334, 220, 'F', { fill: C.F, 'font-weight': 600 });
  } else if (a === 'rolle') {
    box(s, 100, 108, 440, 12); box(s, 100, 120, 440, 12, '#e3e7ec');
    for (const cy of [62, 178]) { punkt(s, 320, cy, 46, cu, { stroke: C.INK, 'stroke-width': 2 }); mittellinie(s, 262, cy, 378, cy); mittellinie(s, 320, cy - 56, 320, cy + 56); }
    for (let x = 130; x <= 320; x += 19) s.append(el('ellipse', { cx: x, cy: 120, rx: 14, ry: 7, fill: GLUT, stroke: RAND, 'stroke-width': 1.2 }));
    ring0(220, 120, 118, 20); t(s, 384, 60, 'Rolle aus Kupfer'); pf(s, 420, 164, 520, 164, 'V'); t(s, 420, 196, 'Blech läuft durch', { fill: C.V });
  } else if (a === 'reib') {
    box(s, 90, 90, 226, 56); box(s, 324, 90, 226, 56, '#e3e7ec'); pfad(s, 'M308,90 Q300,76 316,76 H324 Q340,76 332,90 V146 Q340,160 324,160 H316 Q300,160 308,146 Z', GLUT); mittellinie(s, 74, 118, 566, 118);
    ring0(320, 118, 30, 56); s.append(el('path', { d: 'M150,166 A22 48 0 0 1 150,70', fill: 'none', stroke: C.V, 'stroke-width': 3.2, 'marker-end': ref(s, 'V') }));
    tm(s, 170, 56, 'dreht sich', { fill: C.V }); tm(s, 460, 56, 'steht still'); pf(s, 628, 118, 572, 118); tm(s, 590, 160, 'F', { fill: C.F, 'font-weight': 600 }); tm(s, 320, 204, 'Reibfläche wird teigig');
  } else if (a === 'ultra') {
    box(s, 130, 130, 380, 14, '#9fd3a8'); box(s, 130, 144, 380, 14, '#cfe9d6'); pfad(s, 'M280,30 H360 L336,130 H304 Z', '#9aa1a9'); s.append(el('ellipse', { cx: 320, cy: 144, rx: 16, ry: 6, fill: GLUT })); ring0(320, 144, 34, 24);
    for (const d of [0, 14, 28]) s.append(el('path', { d: `M${372 + d},60 q14,24 0,48`, fill: 'none', stroke: C.V, 'stroke-width': 3 })); t(s, 424, 90, 'über 20 kHz', { fill: C.V }); t(s, 396, 188, 'zwei Teile aus Kunststoff'); box(s, 260, 158, 120, 40, '#c7cbd1');
  } else if (a === 'bolzen') {
    box(s, 110, 160, 420, 18); box(s, 300, 46, 40, 96, '#c7cbd1'); pfad(s, 'M300,142 H340 L320,156 Z', GLUT); for (let y = 54; y < 120; y += 9) line(s, 300, y, 340, y - 5);
    ring0(320, 150, 40, 24); pf(s, 380, 50, 380, 110); t(s, 394, 86, 'Bolzen eintauchen'); t(s, 380, 146, 'Lichtbogen', { fill: C.V }); t(s, 110, 206, 'Blech');
  } else if (a === 'spiegel') {
    box(s, 70, 80, 220, 70, '#4a4f57'); box(s, 350, 80, 220, 70, '#4a4f57'); box(s, 282, 80, 8, 70, GLUT, { 'stroke-width': 1 }); box(s, 350, 80, 8, 70, GLUT, { 'stroke-width': 1 }); box(s, 306, 46, 28, 138, '#c0392b'); mittellinie(s, 56, 115, 584, 115);
    ring0(320, 115, 48, 62); tm(s, 320, 30, 'heisser Spiegel', { fill: C.V }); t(s, 90, 184, 'Rohr aus PE'); t(s, 420, 184, 'Rohr aus PE');
  } else {
    box(s, 60, 170, 520, 22); s.append(el('path', { d: 'M150,170 L190,120 H450 L490,170 Z', fill: '#d9c9a0', stroke: RAND, 'stroke-width': 1.6 })); box(s, 312, 26, 16, 130, '#c7cbd1'); s.append(el('ellipse', { cx: 320, cy: 164, rx: 26, ry: 10, fill: GLUT }));
    ring0(320, 156, 60, 36); t(s, 342, 60, 'Drahtelektrode'); t(s, 470, 134, 'Pulver'); t(s, 60, 220, 'Der Lichtbogen brennt unter dem Pulver.');
  }
});
/** Naht im Querschnitt: Wärme breit (Lichtbogen) oder schmal (Laser). */
export const laser: Bild = paar(
  { t: 'Lichtbogen', z: (s) => { box(s, 20, 80, 264, 40, '#d7dade'); pfad(s, 'M112,80 H192 L160,120 H144 Z', NAHT); s.append(el('rect', { x: 84, y: 80, width: 136, height: 40, fill: GLUT, opacity: 0.35 })); tm(s, 152, 150, 'viel warmes Metall', { 'font-size': 18 }); } },
  { t: 'Laser', z: (s) => { box(s, 20, 80, 264, 40, '#d7dade'); box(s, 148, 80, 8, 40, NAHT, { 'stroke-width': 1 }); s.append(el('rect', { x: 140, y: 80, width: 24, height: 40, fill: GLUT, opacity: 0.35 })); line(s, 152, 16, 152, 78, { stroke: ROT, 'stroke-width': 4 }); tm(s, 152, 150, 'schmale Naht', { 'font-size': 18 }); } });

// ---------- Naht ----------
/** Kehlnaht als Dreieck auf die lange Seite gelegt: Grundlinie 2 · a, Höhe a. */
export const dreieckA = (a: string, zwei: string, gelb = false): Bild => bild(230, 'Nahtdreieck gedreht', (s) => {
  pfad(s, 'M160,170 H480 L320,10 Z', gelb ? '#ffe98a' : NAHT, { stroke: RAND });
  s.append(el('path', { d: 'M310,20 l10,10 l10,-10', fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  line(s, 320, 10, 320, 170, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); t(s, 330, 118, a, { fill: C.L, 'font-weight': 600 });
  massH(s, 160, 480, 212, zwei, 170, 170); t(s, 366, 30, 'rechter Winkel: 90°', { fill: C.GRAU, 'font-size': 18 });
});
/** V-Naht in Teile zerlegt: 0 = zwei Dreiecke, 1 = Rechteck. */
export const vTeile = (x: string, tt: string, b: string, gelb: number[] = []): Bild => bild(230, 'V-Naht in Dreiecke und Rechteck zerlegt', (s) => {
  const G = (i: number) => (gelb.includes(i) ? '#ffe98a' : NAHT);
  pfad(s, 'M120,50 H230 V180 Z', G(0), { stroke: RAND }); box(s, 296, 50, 40, 130, G(1), { stroke: RAND }); pfad(s, 'M402,50 H512 L402,180 Z', G(0), { stroke: RAND });
  massH(s, 120, 230, 26, x, 50, 50); massH(s, 402, 512, 26, x, 50, 50); massH(s, 296, 336, 212, b, 180, 180, { aussen: true }); massV(s, 50, 180, 560, tt, 512);
  tm(s, 263, 122, '+', { 'font-size': 26 }); tm(s, 369, 122, '+', { 'font-size': 26 });
});
/** Schweisslagen in der V-Naht: W Wurzel, F Füllage(n), D Decklage(n). gelb = Lage, um die es geht. */
export const lagen = (art: string[], gelb?: string): Bild => bild(230, 'Lagen in der V-Naht', (s) => {
  pfad(s, 'M60,50 H220 L308,190 H60 Z', '#d7dade'); pfad(s, 'M580,50 H420 L332,190 H580 Z', '#d7dade');
  const y: Record<string, [number, number]> = art.includes('F') ? { W: [150, 190], F: [102, 150], D: [44, 102] } : { W: [132, 190], D: [44, 132] };
  const N: Record<string, string> = { W: 'Wurzellage', F: 'Fülllage', D: 'Decklage' }, xl = (q: number) => 220 + ((q - 50) / 140) * 88;
  art.forEach((a) => { const [o, u] = y[a]; pfad(s, `M${xl(o)},${o} H${640 - xl(o)} L${640 - xl(u)},${u} H${xl(u)} Z`, a === gelb ? '#ffe98a' : NAHT, { stroke: RAND, 'stroke-width': a === gelb ? 3 : 1.6 }); if (a !== 'W') tm(s, 320, (o + u) / 2 + 7, N[a], { 'font-size': 18 }); });
  t(s, 350, 220, 'Wurzellage', { 'font-size': 18 }); line(s, 346, 212, 322, 184);
});
/** Verzug: Schrumpfpfeile in der V-Naht oben lang, unten kurz; bei X beidseitig gleich. */
export const schrumpf = (x = false, gelb = false): Bild => bild(210, x ? 'Schrumpfen der X-Naht' : 'Schrumpfen der V-Naht', (s) => {
  const F = gelb ? '#ffe98a' : NAHT;
  if (x) { pfad(s, 'M60,60 H240 L312,110 L240,160 H60 Z', '#d7dade'); pfad(s, 'M580,60 H400 L328,110 L400,160 H580 Z', '#d7dade'); pfad(s, 'M240,60 H400 L328,110 L400,160 H240 L312,110 Z', F, { stroke: RAND }); }
  else { pfad(s, 'M60,60 H230 L312,160 H60 Z', '#d7dade'); pfad(s, 'M580,60 H410 L328,160 H580 Z', '#d7dade'); pfad(s, 'M230,60 H410 L328,160 H312 Z', F, { stroke: RAND }); }
  for (const y of x ? [76, 146] : [78]) { pf(s, 190, y, 300, y, 'V'); pf(s, 450, y, 340, y, 'V'); }
  if (!x) { pf(s, 284, 148, 312, 148, 'V'); pf(s, 356, 148, 328, 148, 'V'); }
  tm(s, 320, 40, x ? 'oben gleich viel wie unten' : 'oben schrumpft viel', { fill: C.V }); if (!x) tm(s, 320, 194, 'unten schrumpft wenig', { fill: C.V });
});

// ---------- Gas ----------
/** Einzelne Flasche: gelber Ring um die Schulter, ohne das Wort daneben zu treffen. */
export const schulterRing = (b: Bild): Bild => ring(b, 320, 74, 58, 34);
/** Wort «Schulter» weglassen (neben dem Manometer ist zu wenig Platz). */
export const ohneSchulter = (b: Bild): Bild => dazu(b, (s) => s.querySelectorAll('text').forEach((e) => { if (e.textContent === 'Schulter') e.remove(); }));
export const GASREIHE: GasId[] = ['sauerstoff', 'acetylen', 'wasserstoff', 'argon', 'helium', 'arco2', 'co2', 'stickstoff'];
/** Farbtafel der Flaschenschultern. gelb = Gase, um die es geht. */
export const farbtafel = (...gelb: GasId[]): Bild => bild(4 * 42 + 16, 'Schulterfarben der Gasflaschen', (s) => GASREIHE.forEach((g, i) => {
  const x = 8 + (i % 2) * 312, y = 8 + Math.floor(i / 2) * 42;
  if (gelb.includes(g)) s.append(el('rect', { x: x - 2, y, width: 308, height: 38, rx: 6, fill: '#ffe98a' }));
  s.append(el('path', { d: `M${x + 6},${y + 34} V${y + 20} Q${x + 6},${y + 5} ${x + 24},${y + 5} Q${x + 42},${y + 5} ${x + 42},${y + 20} V${y + 34} Z`, fill: GASE[g].css, stroke: C.INK, 'stroke-width': 1.6 }));
  t(s, x + 54, y + 26, GASE[g].name);
}));
/** Gas entspannt sich: kleine volle Flasche → grosses Volumen bei 1 bar. */
export const entspannt = (V: string, p: string, VG: string): Bild => bild(210, 'Gas in der Flasche und entspannt', (s) => {
  box(s, 60, 70, 60, 110, C.GESTELL, { rx: 14 }); for (let i = 0; i < 40; i++) punkt(s, 68 + (i % 5) * 11, 82 + Math.floor(i / 5) * 12.5, 3, C.V);
  tm(s, 90, 56, `${V}, ${p}`, { fill: C.L }); pf(s, 140, 125, 220, 125, 'V');
  s.append(el('rect', { x: 240, y: 20, width: 370, height: 160, rx: 10, fill: '#eef4fb', stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '8 5' })); for (let i = 0; i < 40; i++) punkt(s, 262 + (i % 10) * 36, 78 + Math.floor(i / 10) * 27, 3, C.V);
  tm(s, 425, 48, VG, { fill: C.L, 'font-weight': 600 }); tm(s, 425, 204, 'gleiches Gas bei Umgebungsdruck', { 'font-size': 18 });
});
/** Druckbalken: Anfangsdruck, davon verbraucht, Rest. */
export const druckBalken = (p0: number, dp: number, wort: [string, string]): Bild => bild(150, 'Druck in der Flasche', (s) => {
  const W = 560, xr = 40 + W * (1 - dp / p0);
  box(s, 40, 50, W, 46, '#eef1f4', { 'stroke-dasharray': '7 4' }); box(s, 40, 50, xr - 40, 46, '#cfe4f7');
  tm(s, 320, 34, `Anfang: ${p0} bar`, { 'font-weight': 600 });
  t(s, 40, 128, wort[0], { fill: C.L }); t(s, 600, 128, wort[1], { fill: C.V, 'text-anchor': 'end' });
});

// ---------- Löten ----------
/** Rohr in Muffe im Längsschnitt: d aussen am Rohr, D innen in der Muffe, Spalt s oben und unten. */
export const rohrMuffe = (d: string, D: string, sp: string, gelb = false): Bild => bild(270, 'Rohr in der Muffe, Längsschnitt', (s) => {
  const h = ref(s, 'hat');
  box(s, 250, 40, 210, 30, h); box(s, 250, 190, 210, 30, h); // Muffe innen 70…190
  box(s, 90, 82, 290, 16, '#c9d8ea'); box(s, 90, 162, 290, 16, '#c9d8ea'); line(s, 90, 82, 90, 178, { 'stroke-width': 2 }); line(s, 380, 82, 380, 178, { 'stroke-width': 2 });
  line(s, 460, 70, 460, 190, { 'stroke-width': 2 });
  for (const y of [70, 178]) s.append(el('rect', { x: 250, y, width: 130, height: 12, fill: gelb ? '#ffd84d' : LOT, opacity: gelb ? 1 : 0.8 }));
  mittellinie(s, 70, 130, 480, 130);
  massV(s, 82, 178, 60, d, 90); massV(s, 70, 190, 520, D, 460);
  t(s, 200, 30, sp, { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' }); line(s, 204, 32, 262, 74); t(s, 200, 246, sp, { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' }); line(s, 204, 236, 262, 186);
  t(s, 470, 34, 'Muffe'); t(s, 112, 126, 'Rohr', { 'font-size': 18 });
});
/** Lötvorgang: 0 Benetzen, 1 Kapillarwirkung, 2 Diffusion. */
export const loetvorgang = (gelb = -1): Bild => bild(210, 'Drei Vorgänge beim Löten', (s) => ['1 Benetzen', '2 Kapillare', '3 Diffusion'].forEach((n, i) => {
  const x = 6 + i * 212;
  s.append(el('rect', { x, y: 6, width: 204, height: 196, rx: 8, fill: i === gelb ? TON : '#fafbfc', stroke: i === gelb ? GOLD : '#d6d9dd', 'stroke-width': i === gelb ? 3 : 1.4 }));
  tm(s, x + 102, 34, n, { 'font-weight': 700 });
  if (i === 0) { box(s, x + 22, 130, 160, 30); s.append(el('path', { d: `M${x + 42},130 Q${x + 102},96 ${x + 162},130 Z`, fill: LOT, stroke: C.INK, 'stroke-width': 1.4 })); tm(s, x + 102, 186, 'Lot haftet', { 'font-size': 18 }); }
  if (i === 1) { box(s, x + 22, 74, 160, 26); box(s, x + 22, 110, 160, 26, '#e3e7ec'); s.append(el('rect', { x: x + 22, y: 100, width: 110, height: 10, fill: LOT })); pf(s, x + 60, 154, x + 140, 154, 'V'); tm(s, x + 102, 186, 'Lot fliesst ein', { 'font-size': 18 }); }
  if (i === 2) { box(s, x + 22, 60, 160, 36); box(s, x + 22, 128, 160, 36, '#e3e7ec'); s.append(el('rect', { x: x + 22, y: 96, width: 160, height: 32, fill: LOT, opacity: 0.8 })); for (let k = 0; k < 9; k++) { punkt(s, x + 32 + k * 18, 88 - (k % 2) * 8, 3.4, LOT); punkt(s, x + 32 + k * 18, 104 + (k % 2) * 7, 3.4, '#5b8fc4'); punkt(s, x + 32 + k * 18, 136 + (k % 2) * 8, 3.4, LOT); } tm(s, x + 102, 186, 'Atome wandern', { 'font-size': 18 }); }
}));
export type Waerme = 'flamme' | 'kolben' | 'welle' | 'spule' | 'ofen';
/** Lötstelle mit Wärmequelle. */
export const loetWaerme = (w: Waerme, gelb = false): Bild => bild(230, 'Wärmequelle beim Löten', (s) => {
  const ring0 = (x: number, y: number, rx: number, ry: number) => gelb && s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: GOLD, 'stroke-width': 4 }));
  if (w === 'ofen') { box(s, 90, 30, 460, 170, '#f3ded0', { rx: 10 }); for (let x = 130; x < 520; x += 40) { punkt(s, x, 48, 6, GLUT); punkt(s, x, 184, 6, GLUT); } line(s, 60, 150, 580, 150, { 'stroke-width': 4 }); for (const x of [160, 290, 420]) { box(s, x, 118, 70, 14); box(s, x + 20, 132, 70, 14, '#e3e7ec'); } ring0(320, 48, 215, 18); pf(s, 556, 172, 624, 172, 'V'); tm(s, 320, 88, 'Durchlaufofen'); return; }
  if (w === 'welle') { box(s, 80, 90, 480, 12, '#3f8f5f'); for (const x of [180, 300, 430]) { box(s, x, 62, 50, 28, '#444'); line(s, x + 10, 90, x + 10, 112, { 'stroke-width': 3, stroke: '#999' }); line(s, x + 40, 90, x + 40, 112, { 'stroke-width': 3, stroke: '#999' }); } s.append(el('path', { d: 'M140,206 V170 Q320,60 500,170 V206 Z', fill: '#c3cad2', stroke: C.INK, 'stroke-width': 2 })); ring0(320, 122, 100, 24); tm(s, 320, 180, 'Welle aus flüssigem Lot'); pf(s, 470, 40, 560, 40, 'V'); t(s, 110, 46, 'Leiterplatte'); return; }
  box(s, 100, 140, 260, 18); box(s, 260, 122, 260, 18, '#e3e7ec'); s.append(el('rect', { x: 260, y: 138, width: 100, height: 5, fill: LOT }));
  if (w === 'flamme') { s.append(el('path', { d: 'M388,40 Q350,56 306,116 Q360,104 402,56 Z', fill: '#7fb0ff', stroke: '#2f6fd0', 'stroke-width': 1.6 })); line(s, 400, 44, 500, 20, { 'stroke-width': 14, stroke: '#b07a2a', 'stroke-linecap': 'round' }); ring0(352, 82, 66, 46); t(s, 430, 80, 'Flamme'); }
  if (w === 'kolben') { pfad(s, 'M300,120 L320,82 L346,64 L362,84 L340,102 Z', '#d9925a'); line(s, 358, 70, 430, 30, { 'stroke-width': 18, stroke: '#9aa1a9' }); line(s, 430, 30, 520, 6, { 'stroke-width': 24, stroke: '#333', 'stroke-linecap': 'round' }); ring0(328, 92, 44, 38); t(s, 400, 96, 'Spitze aus Kupfer'); }
  if (w === 'spule') { for (const x of [250, 290, 330, 370]) { punkt(s, x, 94, 10, '#d9925a', { stroke: C.INK, 'stroke-width': 1.6 }); punkt(s, x, 186, 10, '#d9925a', { stroke: C.INK, 'stroke-width': 1.6 }); } ring0(310, 94, 90, 22); ring0(310, 186, 90, 22); t(s, 414, 90, 'Spule mit Wechselstrom'); }
  t(s, 100, 190, 'Lot rot', { fill: LOT });
});
/** Schmelzbereich eines Lots zwischen Solidus und Liquidus. */
export const schmelz = (sol: string, liq: string, gelb: number[] = [], breite = ''): Bild => bild(170, 'Schmelzbereich zwischen Solidus und Liquidus', (s) => {
  [['fest', '#dbe8f6'], ['teigig', '#fbdcc4'], ['flüssig', '#f7a48c']].forEach(([n, c], i) => { box(s, 30 + i * 194, 60, 194, 54, gelb.includes(i) ? '#ffe98a' : c, { 'stroke-width': 1.4 }); tm(s, 127 + i * 194, 94, n, { 'font-weight': 600 }); });
  tm(s, 224, 142, sol); tm(s, 418, 142, liq); if (breite) { massH(s, 224, 418, 40, breite, 60, 60); gross(s, 18); }
});

// ---------- Kleben ----------
/** Klebschicht vergrössert: a = Adhäsion an der Grenzfläche, k = Kohäsion in der Schicht. */
export const haftung = (gelb?: 'a' | 'k', dick = false): Bild => bild(230, 'Adhäsion und Kohäsion', (s) => {
  const o = dick ? 60 : 86, u = dick ? 170 : 144, z = (y: number, r: number) => Array.from({ length: 15 }, (_, i) => `L${40 + i * 26 + 13},${y + r} L${40 + i * 26 + 26},${y}`).join(' ');
  pfad(s, `M40,${o - 40} V${o} ${z(o, 6)} V${o - 40} Z`); pfad(s, `M40,${o} ${z(o, 6)} V${u} L430,${u} ${Array.from({ length: 15 }, (_, i) => `L${430 - i * 26 - 13},${u - 6} L${430 - i * 26 - 26},${u}`).join(' ')} Z`, gelb === 'k' ? '#ffb000' : KLEBER, { 'stroke-width': 1.2 }); pfad(s, `M40,${u + 40} V${u} ${z(u, -6)} V${u + 40} Z`, '#e3e7ec');
  if (gelb === 'a') for (const y of [o, u]) s.append(el('line', { x1: 40, y1: y, x2: 430, y2: y, ...gelbForm, opacity: 0.9 }));
  t(s, 446, o + 6, 'Adhäsion', { fill: C.F, 'font-weight': gelb === 'a' ? 700 : 500 }); t(s, 446, (o + u) / 2 + 7, dick ? 'Kohäsion klein' : 'Kohäsion', { fill: C.R, 'font-weight': gelb === 'k' ? 700 : 500 }); t(s, 446, u + 8, 'Adhäsion', { fill: C.F, 'font-weight': gelb === 'a' ? 700 : 500 });
});
/** Was der Klebstoff beim Abbinden macht. art: verdunsten, erstarren, vernetzen; fertig = zweiter Zustand. */
export const abbinden = (art: 'verdunsten' | 'erstarren' | 'vernetzen', fertig = false): Bild => bild(210, 'Abbinden des Klebstoffs', (s) => {
  box(s, 60, 150, 420, 24); s.append(el('rect', { x: 60, y: 90, width: 420, height: 60, fill: art === 'erstarren' && !fertig ? GLUT : KLEBER, opacity: 0.55, stroke: C.INK, 'stroke-width': 1 }));
  for (let i = 0; i < 3; i++) s.append(el('path', { d: `M72,${104 + i * 16} ${'q12,-9 24,0 t24,0 '.repeat(8)}`, fill: 'none', stroke: '#7a5a00', 'stroke-width': 3 }));
  if (art === 'verdunsten') for (let i = 0; i < 9; i++) { const y = fertig ? 34 + (i % 3) * 14 : 112 + (i % 2) * 18; punkt(s, 84 + i * 46, y, 6, '#4f8fd0'); if (!fertig) pf(s, 84 + i * 46, 78, 84 + i * 46, 48, 'V'); }
  if (art === 'vernetzen') for (let i = 0; i < (fertig ? 12 : 0); i++) line(s, 90 + i * 32, 100, 90 + i * 32, 140, { stroke: C.R, 'stroke-width': 3.4 });
  if (art === 'vernetzen' && !fertig) for (let i = 0; i < 9; i++) punkt(s, 84 + i * 46, 112 + (i % 2) * 18, 6, C.R);
  if (art === 'erstarren' && !fertig) for (let i = 0; i < 5; i++) pf(s, 110 + i * 80, 82, 110 + i * 80, 46, 'V');
  const w = { verdunsten: ['blau: Lösungsmittel entweicht', 'Kunststoff bleibt zurück'], erstarren: ['geschmolzen, gibt Wärme ab', 'erkaltet und fest'], vernetzen: ['violett: Härter im Harz', 'Ketten sind vernetzt'] }[art][fertig ? 1 : 0];
  t(s, 60, 200, w); t(s, 494, 126, 'Klebstoff', { 'font-size': 18 }); t(s, 494, 168, 'Werkstück', { 'font-size': 18 });
});
/** Nietung und Klebung im Vergleich (Draufsicht): rot = hohe Spannung. */
export const nietKleb = (gelb?: 0 | 1): Bild => {
  const T = (n: string, i: number, z: (s: S) => void): Teil => ({ t: n, z: (s) => { if (gelb === i) s.append(el('rect', { x: 6, y: 4, width: 292, height: 160, fill: TON })); box(s, 14, 40, 180, 80); box(s, 110, 40, 180, 80, '#d5e4f4'); z(s); } });
  return paar(T('Nietung', 0, (s) => { for (const y of [60, 100]) for (const x of [130, 172]) { punkt(s, x, y, 14, ROT, { opacity: 0.45 }); punkt(s, x, y, 8, '#fff', { stroke: C.INK, 'stroke-width': 2 }); } tm(s, 152, 148, 'Spitzen an den Löchern', { 'font-size': 18 }); }),
    T('Klebung', 1, (s) => { s.append(el('rect', { x: 110, y: 40, width: 84, height: 80, fill: KLEBER, opacity: 0.6 })); tm(s, 152, 148, 'ganze Fläche trägt', { 'font-size': 18 }); }));
};
/** Bruchlast über Breite (Gerade) und Überlappung (Kurve), schematisch. */
export const bruchlast = (gelb?: 'b' | 'l'): Bild => bild(280, 'Bruchlast über Breite und Überlappung', (s) => {
  const x0 = 90, y0 = 230, X = 380;
  line(s, x0, y0, x0 + 440, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, 20, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  t(s, 300, 268, 'Mass verdoppelt: 1 → 2'); t(s, 100, 24, 'Bruchlast', { fill: C.F });
  const w = (k: string) => (gelb === k ? { stroke: GOLD, 'stroke-width': 6 } : { stroke: k === 'b' ? C.L : C.R, 'stroke-width': 3 });
  s.append(el('line', { x1: x0, y1: y0, x2: x0 + X, y2: 50, ...w('b') })); s.append(el('path', { d: `M${x0},${y0} Q${x0 + 150},120 ${x0 + X},112`, fill: 'none', ...w('l') }));
  t(s, x0 + X + 8, 56, 'Breite b', { fill: C.L }); t(s, x0 + X + 8, 118, 'Länge', { fill: C.R });
  for (const x of [X / 2, X]) line(s, x0 + x, y0, x0 + x, 40, { 'stroke-dasharray': '5 5', stroke: C.GRAU });
  tm(s, x0 + X / 2, 250, '1', { 'font-size': 18 }); tm(s, x0 + X, 250, '2', { 'font-size': 18 });
});
/** Spannung längs der Überlappung: Spitzen an den Enden. */
export const spannungLaengs: Bild = bild(230, 'Spannung längs der Überlappung', (s) => {
  box(s, 60, 160, 420, 18); box(s, 180, 136, 400, 18, '#e3e7ec'); s.append(el('rect', { x: 180, y: 154, width: 300, height: 6, fill: KLEBER }));
  s.append(el('path', { d: 'M180,126 V40 Q210,104 330,106 Q450,104 480,40 V126 Z', fill: '#f6c9c4', stroke: ROT, 'stroke-width': 2.4 }));
  tm(s, 330, 84, 'Mitte trägt wenig', { 'font-size': 18 }); t(s, 492, 56, 'Ende trägt viel', { fill: ROT, 'font-size': 18 }); t(s, 168, 56, 'Ende trägt viel', { fill: ROT, 'font-size': 18, 'text-anchor': 'end' });
  pf(s, 54, 169, 14, 169); pf(s, 586, 145, 626, 145);
});
/** Klebstofftabelle (Auszug, eigene Form). */
export const klebTab = (namen: string[], gelb: number[] = [], z: [number, number][] = []): Bild => tab([6, 200, 330, 440, 540, 634], ['Klebstoff', 'Zeit', 'bis °C', 'τ_B', 'elast.'],
  namen.map((n) => { const k = KLEBSTOFFE.find((q) => q.name === n)!; return [k.name, k.zeit.replace('…', ' … '), String(k.Tmax), k.tauB, k.elast === 'vorhanden' ? 'ja' : 'kaum']; }), gelb, z);
