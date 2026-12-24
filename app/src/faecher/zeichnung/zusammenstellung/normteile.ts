// Normteile: Sechskantschraube und Sechskantmutter ausführlich und vereinfacht, Sicherungsringe. Eigene Zeichnungen.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = 2) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));

/** Sechskantschraube in der Ansicht. ausf = ausführlich (Fasen, Bögen, Gewindeende). */
function schraube(s: S, cx: number, top: number, ausf: boolean) {
  const kb = 90, kh = 36, d = 50, l = 200, dk = 42; // Kopfbreite, Kopfhöhe, Schaft, Länge, Kerndurchmesser (schmal)
  if (ausf) {
    // Kopf mit Fasenbögen auf den drei sichtbaren Flächen
    const xl = cx - kb / 2, xr = cx + kb / 2, t = top + 10, q = top - 4;
    s.append(el('path', { d: `M${xl},${top + kh} L${xl},${t} Q${(xl + cx - 15) / 2},${q} ${cx - 15},${t} Q${cx},${q} ${cx + 15},${t} Q${(xr + cx + 15) / 2},${q} ${xr},${t} L${xr},${top + kh} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    L(s, cx - 15, t, cx - 15, top + kh); L(s, cx + 15, t, cx + 15, top + kh);
  } else {
    s.append(el('rect', { x: cx - kb / 2, y: top, width: kb, height: kh, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    L(s, cx - 15, top, cx - 15, top + kh); L(s, cx + 15, top, cx + 15, top + kh);
  }
  const y0 = top + kh, y1 = y0 + l;
  if (ausf) {
    s.append(el('path', { d: `M${cx - d / 2},${y0} L${cx - d / 2},${y1 - 6} L${cx - d / 2 + 6},${y1} L${cx + d / 2 - 6},${y1} L${cx + d / 2},${y1 - 6} L${cx + d / 2},${y0}`, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    L(s, cx - d / 2, y0 + 24, cx + d / 2, y0 + 24, 2); // Gewindeende
  } else {
    s.append(el('rect', { x: cx - d / 2, y: y0, width: d, height: l, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  }
  // Gewinde: Kernlinien schmal
  L(s, cx - dk / 2, ausf ? y0 + 24 : y0, cx - dk / 2, y1, 1); L(s, cx + dk / 2, ausf ? y0 + 24 : y0, cx + dk / 2, y1, 1);
  mitte(s, cx, top - 12, cx, y1 + 14);
}

/** Ausführliche und vereinfachte Darstellung der Sechskantschraube nebeneinander. Buchstaben statt Titel, wenn raten = true. */
export function schraubenDarstellung(raten = false): S {
  const s = blatt(330, 'Sechskantschraube: ausführlich und vereinfacht');
  schraube(s, 180, 50, true);
  schraube(s, 460, 50, false);
  txt(s, 180, 26, raten ? 'A' : 'ausführlich', { 'font-size': raten ? 20 : 15, 'text-anchor': 'middle', 'font-weight': 600, fill: C.L });
  txt(s, 460, 26, raten ? 'B' : 'vereinfacht', { 'font-size': raten ? 20 : 15, 'text-anchor': 'middle', 'font-weight': 600, fill: C.L });
  return s;
}

/** Sechskantmutter im Halbschnitt (links Ansicht, rechts Schnitt): A ausführlich, B vereinfacht. marken = Linien 1 bis 3 in Bild A. */
export function mutterDarstellung(o: { raten?: boolean; marken?: boolean } = {}): S {
  const s = blatt(250, 'Sechskantmutter im Halbschnitt: ausführlich und vereinfacht');
  const id = `${s.getAttribute('data-mid')}mu`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  const yo = 80, yu = 164, E = 96, r1 = 40, r = 48;
  const weg = (d: string, w: number, fill = 'none') => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
  [165, 475].forEach((cx, i) => {
    const aus = i === 0, f = aus ? 9 : 0;
    // rechts Schnitt: Schraffur bis zur Kernlinie (breit), Gewinde-Nenn-⌀ schmal
    const sk = aus ? r - r1 : 0; // Ansenkung am Gewinde
    const schnitt = `M${cx + r1 + sk},${yo} L${cx + E - 2 * f},${yo} L${cx + E},${yo + f} L${cx + E},${yu - f} L${cx + E - 2 * f},${yu} L${cx + r1 + sk},${yu} L${cx + r1},${yu - sk} L${cx + r1},${yo + sk} Z`;
    weg(schnitt, 0, `url(#${id})`); weg(schnitt, 2.4);
    weg(`M${cx + r},${yo + (aus ? 0 : 1)} L${cx + r},${yu - (aus ? 0 : 1)}`, 1);
    weg(`M${cx},${yo} L${cx + r1 + sk},${yo} M${cx},${yu} L${cx + r1 + sk},${yu}`, 2.4);
    if (aus) weg(`M${cx},${yo + sk} L${cx + r1},${yo + sk} M${cx},${yu - sk} L${cx + r1},${yu - sk}`, 2.4);
    // links Ansicht mit Sechskantkanten
    if (aus) {
      weg(`M${cx},${yo} L${cx - E + 2 * f},${yo} L${cx - E},${yo + f} L${cx - E},${yu - f} L${cx - E + 2 * f},${yu} L${cx},${yu}`, 2.4, '#fff');
      weg(`M${cx - E / 2},${yo + f} L${cx - E / 2},${yu - f}`, 2.4);
      for (const [y, v] of [[yo, 1], [yu, -1]]) weg(`M${cx - E},${y + v * f} Q${cx - E * 0.75},${y - v * f * 0.8} ${cx - E / 2},${y + v * f} Q${cx - E / 4},${y} ${cx},${y}`, 1.8);
    } else {
      weg(`M${cx},${yo} L${cx - E},${yo} L${cx - E},${yu} L${cx},${yu}`, 2.4, '#fff');
      weg(`M${cx - E / 2},${yo} L${cx - E / 2},${yu}`, 2.4);
    }
    mitte(s, cx, yo - 24, cx, yu + 24);
    txt(s, cx, 34, o.raten ? 'AB'[i] : ['ausführlich', 'vereinfacht'][i], { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 600, fill: C.L });
  });
  if (o.marken) {
    const m: [number, number, number, number][] = [[30, 215, 117, 135], [222, 222, 205, 140], [300, 215, 213, 125]];
    m.forEach(([x, y, zx, zy], i) => {
      s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.3 }), el('circle', { cx: zx, cy: zy, r: 3, fill: C.L }), el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
      txt(s, x, y + 6, String(i + 1), { 'font-size': 17.5, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
    });
  }
  return s;
}

/** Sicherungsring für Wellen (Ösen aussen, Ring auf der Welle) oder für Bohrungen (Ösen innen, Ring in der Bohrung). */
export function sicherungsring(art: 'welle' | 'bohrung', titel?: string): S {
  const s = blatt(300, titel ?? (art === 'welle' ? 'Sicherungsring' : 'Sicherungsring'));
  const cx = 230, cy = 150;
  if (art === 'welle') {
    // Welle (Schnitt) mit Ring aussen herum
    s.append(el('circle', { cx, cy, r: 80, fill: '#e8edf3', stroke: C.INK, 'stroke-width': 1.5 }));
    s.append(el('path', { d: `M${cx - 18},${cy + 86} A88,88 0 1 1 ${cx + 18},${cy + 86}`, fill: 'none', stroke: C.INK, 'stroke-width': 12 }));
    [-1, 1].forEach((sg) => s.append(el('circle', { cx: cx + sg * 26, cy: cy + 94, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 3 })));
  } else {
    // Bohrung (Gehäuse) mit Ring innen
    s.append(el('circle', { cx, cy, r: 118, fill: '#e8edf3', stroke: C.INK, 'stroke-width': 1.5 }));
    s.append(el('circle', { cx, cy, r: 96, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    s.append(el('path', { d: `M${cx - 30},${cy + 82} A88,88 0 1 1 ${cx + 30},${cy + 82}`, fill: 'none', stroke: C.INK, 'stroke-width': 12 }));
    [-1, 1].forEach((sg) => s.append(el('circle', { cx: cx + sg * 32, cy: cy + 66, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 3 })));
    txt(s, cx + 128, cy - 96, 'Gehäuse', { 'font-size': 14, fill: C.GRAU });
  }
  mitte(s, cx - 135, cy, cx + 135, cy); mitte(s, cx, cy - 135, cx, cy + 135);
  // Wort nach der Mittellinie, mit Rand in der Farbe der Fläche: Linie dahinter unterbrochen
  txt(s, cx, cy + 36, art === 'welle' ? 'Welle' : 'Bohrung', { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU, 'paint-order': 'stroke', stroke: art === 'welle' ? '#e8edf3' : '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round' });
  // Seitenansicht: Dicke s
  s.append(el('rect', { x: 470, y: art === 'welle' ? 62 : 32, width: 12, height: art === 'welle' ? 176 : 236, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 476, 290, 's', { 'font-size': 15, 'text-anchor': 'middle', 'font-style': 'italic', fill: C.L });
  return s;
}

/** Passfeder (oder Keil mit Anzug) in zwei Ansichten mit b, h, L. */
export function passfederBild(keil = false, titel?: string): S {
  const s = blatt(260, titel ?? (keil ? 'Keil mit Anzug' : 'Passfeder'));
  const x = 120, w = 320;
  // Seitenansicht
  if (keil) s.append(el('polygon', { points: `${x},60 ${x + w},66 ${x + w},96 ${x},96`, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  else s.append(el('rect', { x, y: 60, width: w, height: 36, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  // Draufsicht (rundstirnig)
  s.append(el('rect', { x, y: 140, width: w, height: 60, rx: 30, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  const blau = { 'font-size': 18, fill: C.L, 'font-style': 'italic', 'text-anchor': 'middle' };
  L(s, x + w + 10, 60, x + w + 40, 60, 0.8); L(s, x + w + 10, 96, x + w + 40, 96, 0.8); L(s, x + w + 30, 60, x + w + 30, 96, 1.2);
  txt(s, x + w + 52, 84, 'h', blau);
  L(s, x + w + 10, 140, x + w + 40, 140, 0.8); L(s, x + w + 10, 200, x + w + 40, 200, 0.8); L(s, x + w + 30, 140, x + w + 30, 200, 1.2);
  txt(s, x + w + 52, 176, 'b', blau);
  L(s, x, 210, x, 240, 0.8); L(s, x + w, 210, x + w, 240, 0.8); L(s, x, 232, x + w, 232, 1.2);
  txt(s, x + w / 2, 226, 'L', blau);
  if (keil) txt(s, x + w / 2, 48, '◺ 1:100', { 'font-size': 16, 'text-anchor': 'middle' });
  return s;
}

/** Radial-Wellendichtring als Symbol: Rechteck mit Diagonalkreuz, optional Pfeil für die Dichtrichtung. */
export function rwdrSymbol(pfeil: boolean, titel = 'Wellendichtring, vereinfacht'): S {
  const s = blatt(260, titel);
  const x = 250, y = 40, a = 120;
  s.append(el('rect', { x, y, width: a, height: a, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x, y: y + a, width: a, height: 70, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  L(s, x + 14, y + 14, x + a - 14, y + a - 14, 1.4); L(s, x + a - 14, y + 14, x + 14, y + a - 14, 1.4);
  if (pfeil) s.append(el('polygon', { points: `${x + a - 14},${y + a - 14} ${x + a - 30},${y + a - 20} ${x + a - 20},${y + a - 30}`, fill: C.INK }));
  mitte(s, x - 40, y + a + 70, x + a + 40, y + a + 70);
  txt(s, x - 50, y + a + 76, 'Welle', { 'font-size': 14, 'text-anchor': 'end', fill: C.GRAU });
  return s;
}

/** O-Ring im Schnitt in einer Nut, Kunststoff-Schraffur (Kreuzschraffur). */
export function oringBild(titel = 'O-Ring im Schnitt'): S {
  const s = blatt(260, titel);
  const id = `${s.getAttribute('data-mid')}kr`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6 },
    el('rect', { width: 6, height: 6, fill: '#fff' }),
    el('path', { d: 'M0,0 L6,6 M6,0 L0,6', stroke: C.INK, 'stroke-width': 0.7 })));
  const hid = `${s.getAttribute('data-mid')}st`;
  s.querySelector('defs')!.append(el('pattern', { id: hid, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
    el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 0.9 })));
  const hid2 = `${s.getAttribute('data-mid')}st2`;
  s.querySelector('defs')!.append(el('pattern', { id: hid2, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(-45)' },
    el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 0.9 })));
  // Teil links (mit Nut) und Teil rechts
  s.append(el('path', { d: 'M200,20 L320,20 L320,106 L282,106 L282,154 L320,154 L320,240 L200,240 Z', fill: `url(#${hid})`, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 320, y: 20, width: 120, height: 220, fill: `url(#${hid2})`, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: 300, cy: 130, r: 21, fill: `url(#${id})`, stroke: C.INK, 'stroke-width': 2 }));
  return s;
}
