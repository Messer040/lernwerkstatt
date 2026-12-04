// Bildstil «Blueprint» (gespeichert 03.12.2026 auf Wunsch von Elias).
// Vorbild: die Erklär-Animationen im Kanal New Mind (z. B. «The Art of the Seal»). Nur der Stil, keine Bilder kopiert.
// Regeln und Beispiele: docs/STIL_BLUEPRINT.md.
//
// Merkmale:
// - Hintergrund: dunkles Blau, in der Mitte heller (Scheinwerfer), feine Papier-Struktur, dünner Innenrahmen.
// - Metall: dunkle Stahl-Verläufe quer zur Längsachse (Zylinderwirkung), harte Kanten, keine schwarzen Umrisse.
// - Messing für Halter, Spiegel und Rändel, matt-silbern für Gehäuse und Skalen, warmes Gussgrau für Gestelle und Bügel.
// - Medien als Fläche mit Wolken-Struktur: Öl gelbbraun, Wasser hellblau, Luft hellgrau, Gas blauviolett.
// - Dichtungen (O-Ringe) grün glänzend, mit Glanzpunkt oben links.
// - Licht und Strahlen leuchten (weicher Schein um eine helle Linie).
// - Schrift weiss, fett, GROSS, gesperrt, technisch. Formelzeichen und Einheiten bleiben klein (titel(..., { roh: 1 })).
// - Masspfeile dünn und weiss (oder Längen-Blau BP.L), mit gestrichelten Hilfslinien.
// - Die festen Lernwerkstatt-Farben gelten weiter: Kräfte magenta, Längen blau, Momente grün, Geschwindigkeit orange
//   (auf Dunkel mit den hellen Varianten in BP.F, BP.L, BP.V).
import { NS } from './svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;

export const BP = {
  GRUND: '#1d3d66',
  GRUND_RAND: '#0b1830',
  RAHMEN: '#6f8fb8',
  TEXT: '#ffffff',
  TEXT2: '#b9cbe3',
  OEL: '#b8953f',
  WASSER: '#6fa6d6',
  LUFT: '#c9d3df',
  GAS: '#5a6aa8',
  ORING: '#4f9e6e',
  F: '#ff5fa2',
  L: '#7fb8ff',
  V: '#ffb05c',
  STRAHL_ROT: '#ff6b5b',
  STRAHL_GELB: '#ffe08a',
  STRAHL_GRUEN: '#7ef0a0',
  STRAHL_BLAU: '#7fb0ff',
} as const;

export const FONT = "'Eurostile', 'Microgramma', 'Bank Gothic', 'Arial Narrow', 'Roboto Condensed', sans-serif";

let n = 0;

export function e<K extends keyof SVGElementTagNameMap>(t: K, a: A = {}, ...k: Node[]): SVGElementTagNameMap[K] {
  const x = document.createElementNS(NS, t);
  for (const i in a) x.setAttribute(i, String(a[i]));
  k.forEach((c) => x.append(c));
  return x;
}

const stops = (farben: [number, string][]) => farben.map(([o, c]) => e('stop', { offset: `${o}%`, 'stop-color': c }));

/** Neues Blatt im Blueprint-Stil. Breite 640 wie `blatt()`. Mit `url(s,'name')` auf die Muster zugreifen. */
export function bpBlatt(h = 360, titel = 'Bild'): S {
  const id = `bp${++n}`;
  const s = e('svg', { viewBox: `0 0 640 ${h}`, role: 'img', 'aria-label': titel, 'data-mid': id, 'data-stil': 'blueprint' });
  const lin = (name: string, senkrecht: boolean, f: [number, string][]) =>
    e('linearGradient', { id: id + name, x1: 0, y1: 0, x2: senkrecht ? 0 : 1, y2: senkrecht ? 1 : 0 }, ...stops(f));
  // Metall: hell in der Mitte = rund (Stange, Rohr); «Kante» = Licht von unten wie bei Platten
  const metall: [number, string][] = [[0, '#15171b'], [35, '#3a3d44'], [50, '#70737b'], [65, '#3a3d44'], [100, '#15171b']];
  const platte: [number, string][] = [[0, '#121418'], [70, '#2c2f35'], [92, '#5f626a'], [100, '#3a3d44']];
  const messing: [number, string][] = [[0, '#8a6a26'], [45, '#d9b560'], [100, '#9c7a30']];
  const guss: [number, string][] = [[0, '#3a3530'], [50, '#8a847d'], [100, '#3a3530']];
  const silber: [number, string][] = [[0, '#7d8088'], [40, '#d4d6db'], [100, '#8a8d94']];
  const wolke = (name: string, farbe: string, seed: number) =>
    e('filter', { id: id + name, x: 0, y: 0, width: '100%', height: '100%' },
      e('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.012, numOctaves: 4, seed, result: 't' }),
      e('feColorMatrix', { in: 't', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0', result: 'm' }),
      e('feFlood', { 'flood-color': farbe, result: 'f' }),
      e('feComposite', { in: 'm', in2: 'f', operator: 'over', result: 'c' }),
      e('feComposite', { in: 'c', in2: 'SourceGraphic', operator: 'in' }));
  const defs = e('defs', {},
    e('radialGradient', { id: id + 'grund', cx: '50%', cy: '35%', r: '75%' }, ...stops([[0, '#3a6fa6'], [45, BP.GRUND], [100, BP.GRUND_RAND]])),
    e('filter', { id: id + 'papier', x: 0, y: 0, width: '100%', height: '100%' },
      e('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.9, numOctaves: 2, seed: 3 }),
      e('feColorMatrix', { type: 'matrix', values: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0' }),
      e('feComposite', { in2: 'SourceGraphic', operator: 'in' })),
    e('filter', { id: id + 'schein', filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: 640, height: h },
      e('feGaussianBlur', { stdDeviation: 5, result: 'b' }),
      e('feMerge', {}, e('feMergeNode', { in: 'b' }), e('feMergeNode', { in: 'b' }), e('feMergeNode', { in: 'SourceGraphic' }))),
    e('filter', { id: id + 'weich', filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: 640, height: h }, e('feGaussianBlur', { stdDeviation: 10 })),
    lin('metallH', true, metall), lin('metallV', false, metall), lin('platte', true, platte),
    lin('messingH', true, messing), lin('messingV', false, messing), lin('silberH', true, silber), lin('silberV', false, silber), lin('gussH', true, guss), lin('gussV', false, guss),
    e('radialGradient', { id: id + 'oring', cx: '35%', cy: '30%', r: '75%' }, ...stops([[0, '#c8f0d4'], [35, '#6fbf8a'], [100, '#2c6a45']])),
    wolke('oel', BP.OEL, 7), wolke('wasser', BP.WASSER, 11), wolke('luft', BP.LUFT, 5), wolke('gas', BP.GAS, 9),
  );
  s.append(defs,
    e('rect', { x: 0, y: 0, width: 640, height: h, fill: `url(#${id}grund)` }),
    e('rect', { x: 0, y: 0, width: 640, height: h, fill: '#fff', filter: `url(#${id}papier)` }),
    e('rect', { x: 6, y: 6, width: 628, height: h - 12, fill: 'none', stroke: BP.RAHMEN, 'stroke-width': 0.8, opacity: 0.6 }));
  return s;
}

/** Verweis auf ein Muster: metallH, metallV, platte, messingH, messingV, silberH, silberV, oring, grund; Filter: schein, weich, oel, wasser, luft, gas. */
export const url = (s: S, name: string) => `url(#${s.getAttribute('data-mid')}${name})`;

/** Rechteck aus Metall. `quer`: Verlauf senkrecht (für waagrechte Teile). */
export function metall(s: S, x: number, y: number, w: number, h: number, art: 'metall' | 'platte' | 'messing' | 'silber' | 'guss' = 'metall', o: A = {}) {
  const name = art === 'platte' ? 'platte' : `${art}${w >= h ? 'H' : 'V'}`;
  const r = e('rect', { x, y, width: w, height: h, fill: url(s, name), rx: art === 'silber' ? 6 : 0, ...o });
  s.append(r);
  return r;
}

/** Fläche mit Medium (Wolken-Struktur). */
export function medium(s: S, x: number, y: number, w: number, h: number, art: 'oel' | 'wasser' | 'luft' | 'gas') {
  const r = e('rect', { x, y, width: w, height: h, fill: BP[art === 'oel' ? 'OEL' : art === 'wasser' ? 'WASSER' : art === 'luft' ? 'LUFT' : 'GAS'], filter: url(s, art) });
  s.append(r);
  return r;
}

/** O-Ring im Schnitt (grün glänzend), optional in einer schwarzen Nut. */
export function oring(s: S, cx: number, cy: number, r: number, nut = false) {
  if (nut) s.append(e('rect', { x: cx - r - 3, y: cy - r - 3, width: 2 * r + 6, height: 2 * r + 6, fill: '#070809' }));
  s.append(e('circle', { cx, cy, r, fill: url(s, 'oring') }));
}

/** Leuchtender Strahl (Licht, Laser). */
export function strahl(s: S, pts: [number, number][], farbe: string = BP.STRAHL_GELB, breite = 3) {
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  s.append(e('path', { d, fill: 'none', stroke: farbe, 'stroke-width': breite + 4, opacity: 0.35, filter: url(s, 'weich') }));
  s.append(e('path', { d, fill: 'none', stroke: farbe, 'stroke-width': breite, 'stroke-linecap': 'round', filter: url(s, 'schein') }));
  s.append(e('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: 0.8 }));
}

/** Leuchtpunkt (Lichtquelle, Auftreffpunkt). */
export function glanz(s: S, cx: number, cy: number, r = 14, farbe: string = BP.STRAHL_GELB) {
  s.append(e('circle', { cx, cy, r, fill: farbe, opacity: 0.5, filter: url(s, 'weich') }));
  s.append(e('circle', { cx, cy, r: r / 3, fill: '#fff', opacity: 0.9 }));
}

/**
 * Schrift im Blueprint-Stil: weiss, fett, gross, gesperrt.
 * Formelzeichen und Einheiten (Δs, λ, mm, µm) nie in Grossbuchstaben: mit `{ roh: 1 }` aufrufen.
 */
export function titel(s: S, x: number, y: number, t: string, o: A = {}) {
  const { roh, ...rest } = o;
  const x0 = e('text', { x, y, fill: BP.TEXT, 'font-family': FONT, 'font-weight': 700, 'font-size': 18, 'letter-spacing': roh ? 0.5 : 1.5, 'text-anchor': 'middle', ...rest });
  x0.textContent = roh ? t : t.toUpperCase();
  s.append(x0);
  return x0;
}

/** Dünner weisser Masspfeil mit Hilfslinien (gestrichelt), waagrecht oder senkrecht. */
export function mass(s: S, x1: number, y1: number, x2: number, y2: number, text?: string, o: { tx?: number; ty?: number; farbe?: string } = {}) {
  const f = o.farbe ?? BP.TEXT;
  const ids = `${s.getAttribute('data-mid')}mp${Math.round(x1 + y1 + x2 + y2)}`;
  const def = s.querySelector('defs')!;
  if (!def.querySelector(`#${ids}`)) def.append(e('marker', { id: ids, viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, e('path', { d: 'M0,1 L10,5 L0,9 z', fill: f })));
  s.append(e('line', { x1, y1, x2, y2, stroke: f, 'stroke-width': 1.5, 'marker-start': `url(#${ids})`, 'marker-end': `url(#${ids})` }));
  if (text) titel(s, o.tx ?? (x1 + x2) / 2, o.ty ?? Math.min(y1, y2) - 10, text, { 'font-size': 17, fill: f, roh: 1, 'font-style': 'italic' });
}

/** Gestrichelte Hilfslinie. */
export function hilfslinie(s: S, x1: number, y1: number, x2: number, y2: number) {
  s.append(e('line', { x1, y1, x2, y2, stroke: BP.TEXT, 'stroke-width': 1, 'stroke-dasharray': '4 3', opacity: 0.8 }));
}
