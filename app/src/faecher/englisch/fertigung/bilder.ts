// Bilder zum Kapitel «Production engineering» (Englisch). Eigene Zeichnungen, keine Buchbilder.
// Drehverfahren in der Seitenansicht: Futter links, Werkstück, Drehmeissel, Vorschub orange.
import { blatt, C, el, ref, txt, strichpunkt } from '../../../core/draw/svg';

export type Dreh = 'facing' | 'longitudinal' | 'parting' | 'internal';
export const DREH: Record<Dreh, { en: string; de: string }> = {
  facing: { en: 'Facing', de: 'Plandrehen' },
  longitudinal: { en: 'Longitudinal turning', de: 'Längsdrehen' },
  parting: { en: 'Parting off', de: 'Abstechen' },
  internal: { en: 'Internal turning', de: 'Innendrehen' },
};

/** Ein Drehverfahren in ein Feld zeichnen (Feld 300 × 170, links oben bei x0, y0). */
function feld(s: SVGSVGElement, x0: number, y0: number, art: Dreh, buchstabe?: string) {
  const g = el('g', { transform: `translate(${x0},${y0})` });
  s.append(g);
  const r = (x: number, y: number, w: number, h: number, a: Record<string, string | number>) => g.append(el('rect', { x, y, width: w, height: h, ...a }));
  const pfad = (d: string, a: Record<string, string | number>) => g.append(el('path', { d, ...a }));
  // Rahmen
  r(0, 0, 300, 170, { fill: 'none', stroke: '#c9ced6', 'stroke-width': 1 });
  // Futter (zwei Backen)
  r(14, 40, 26, 30, { fill: C.INK });
  r(14, 110, 26, 30, { fill: C.INK });
  // Werkstück
  const wx = 40, wy = 55, ww = 190, wh = 70;
  if (art === 'internal') {
    r(wx, wy, ww, 20, { fill: `url(#${s.getAttribute('data-mid')}hat)`, stroke: C.INK });
    r(wx, wy + wh - 20, ww, 20, { fill: `url(#${s.getAttribute('data-mid')}hat)`, stroke: C.INK });
    r(wx + 60, wy + 20, ww - 60, wh - 40, { fill: 'white', stroke: C.INK });
  } else if (art === 'parting') {
    r(wx, wy, ww, wh, { fill: '#d9dde3', stroke: C.INK });
    r(wx + 120, wy, 8, 18, { fill: 'white', stroke: 'none' });
  } else {
    r(wx, wy, ww, wh, { fill: '#d9dde3', stroke: C.INK });
  }
  // Mittellinie
  g.append(el('line', { x1: 10, y1: 90, x2: 290, y2: 90, stroke: C.INK, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(280) }));
  // Drehsinn
  pfad('M 250 70 A 12 20 0 1 1 250 110', { fill: 'none', stroke: C.V, 'stroke-width': 1.6, 'marker-end': ref(s, 'V') });
  const vorschub = (x1: number, y1: number, x2: number, y2: number) =>
    g.append(el('line', { x1, y1, x2, y2, stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') }));
  const meissel = 'fill:#7d8794;stroke:#18212b';
  if (art === 'facing') {
    pfad('M 234 30 L 244 30 L 244 0 L 262 0 L 262 30 L 252 44 Z', { style: meissel });
    vorschub(272, 20, 272, 80);
  } else if (art === 'longitudinal') {
    pfad('M 196 54 L 206 40 L 206 8 L 224 8 L 224 40 Z', { style: meissel });
    vorschub(190, 22, 120, 22);
  } else if (art === 'parting') {
    pfad('M 160 72 L 168 72 L 168 0 L 160 0 Z', { style: meissel });
    vorschub(182, 10, 182, 60);
  } else {
    r(130, 82, 150, 10, { fill: '#7d8794', stroke: C.INK });
    pfad('M 130 82 L 122 76 L 130 92 Z', { style: meissel });
    vorschub(270, 108, 200, 108);
  }
  if (buchstabe) {
    // Schrift 18: die Tafel ist 640 breit, am Handy etwa halb so gross (mind. 9 px)
    g.append(el('circle', { cx: 22, cy: 20, r: 15, fill: 'white', stroke: C.INK }));
    g.append(Object.assign(el('text', { x: 22, y: 26, 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: C.INK }), { textContent: buchstabe }));
  }
}

/** Ein Drehverfahren gross. */
export function drehen(art: Dreh, beschriften = false) {
  const s = blatt(220, 'Drehverfahren');
  feld(s, 170, 15, art);
  if (beschriften) txt(s, 320, 210, DREH[art].en, { 'text-anchor': 'middle', 'font-size': 16 });
  return s;
}

/** Bildtafel mit vier Drehverfahren a–d in frei wählbarer Reihenfolge. */
export function tafel(reihe: Dreh[]) {
  const s = blatt(400, 'Turning techniques');
  const pos = [[10, 20], [330, 20], [10, 210], [330, 210]];
  reihe.forEach((a, i) => feld(s, pos[i][0], pos[i][1], a, 'abcd'[i]));
  return s;
}
