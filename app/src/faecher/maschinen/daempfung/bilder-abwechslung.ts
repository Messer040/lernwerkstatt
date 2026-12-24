// Bilder zu «Abwechslung Runde 2», Kapitel Dämpfungselemente (dm22–dm26). Eigene Motive.
// Gummi dunkel mit Kreuzschraffur wie in bilder.ts, Schwingung blau, Kräfte magenta.
import { C, blatt, el, kraft, line, massV, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
const T = { 'font-size': 20 } as const, M = { 'text-anchor': 'middle' } as const;
function gummi(s: S): string {
  const id = `${s.getAttribute('data-mid')}G`;
  if (!s.querySelector(`[id="${id}"]`)) s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
    el('rect', { width: 10, height: 10, fill: '#7b8087' }), el('path', { d: 'M5,0V10M0,5H10', stroke: '#23282f', 'stroke-width': 1 })));
  return `url(#${id})`;
}

/** Ausschwingkurve mit Teilung zum Ablesen: y in mm, t in s. A0 bei t = 0, pro Schwingung Faktor q. hilfe: Scheitel markieren. */
export function ausschwingen(o: { A0: number; q: number; T: number; hilfe?: boolean }): S {
  const s = blatt(430, 'Ausschwingkurve'), X0 = 84, W = 520, n = 4, Y0 = 220, k = 8.5, tm = n * o.T;
  const X = (t: number) => X0 + (t / tm) * W, Y = (y: number) => Y0 - y * k;
  for (let y = -20; y <= 20; y += 2) line(s, X0, Y(y), X0 + W, Y(y), { stroke: y % 10 ? '#e6eaf0' : '#b9c2cd' });
  for (let i = 0; i <= 4 * n; i++) line(s, X((i * o.T) / 4), Y(20), X((i * o.T) / 4), Y(-20), { stroke: i % 4 ? '#e6eaf0' : '#b9c2cd' });
  line(s, X0, Y(-20), X0, Y(20) - 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0 + W + 24, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  for (const y of [-20, -10, 10, 20]) txt(s, X0 - 10, Y(y) + 7, y < 0 ? `−${-y}` : String(y), { ...T, 'text-anchor': 'end' });
  txt(s, X0 - 10, Y0 + 7, '0', { ...T, 'text-anchor': 'end' });
  for (let i = 1; i <= n; i++) txt(s, X(i * o.T), 416, fmt(i * o.T, 1), { ...T, ...M });
  txt(s, 12, 28, 'y in mm', T); txt(s, 634, Y0 + 32, 't in s', { ...T, 'text-anchor': 'end', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  // Nur zwei Perioden Scheitel sauber ablesbar: Abklingen in der ersten Viertelschwingung flach, darum liegen die Scheitel genau bei t = i · T
  const huelle = (t: number) => { const i = Math.floor(t), r = t - i, e = r * r * (3 - 2 * r); return o.A0 * o.q ** i * (1 + (o.q - 1) * e); };
  const p: string[] = [];
  for (let i = 0; i <= 480; i++) { const t = (i / 480) * n; p.push(`${X(t * o.T).toFixed(1)},${Y(huelle(Math.min(t, n - 1e-9)) * Math.cos(2 * Math.PI * t)).toFixed(1)}`); }
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.L, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
  if (o.hilfe) [0, 1, 2].forEach((i) => {
    const x = X(i * o.T), y = Y(o.A0 * o.q ** i);
    s.append(el('circle', { cx: x, cy: y, r: 6.5, fill: C.R, stroke: '#fff', 'stroke-width': 1.5 }));
    txt(s, x + 10, y - 12, `A_${i} = ${fmt(o.A0 * o.q ** i, 1)}`, { ...T, fill: C.R, 'font-weight': 600, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  });
  return s;
}

/** Abklingen von drei Füssen: Ausschlag nach n Schwingungen als Punkte. */
export function abklingen(f: { n: string; A0: number; q: number }[]): S {
  const s = blatt(400, 'Ausschlag nach jeder Schwingung'), X0 = 70, X = (i: number) => X0 + i * 85, Y = (y: number) => 335 - y * 24;
  for (let y = 0; y <= 12; y += 2) { line(s, X0, Y(y), 590, Y(y), { stroke: '#dfe4ea' }); txt(s, X0 - 10, Y(y) + 7, String(y), { ...T, 'text-anchor': 'end' }); }
  line(s, X0, Y(0), X0, 24, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, X0, Y(0), 610, Y(0), { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  for (let i = 0; i <= 6; i++) txt(s, X(i), 362, String(i), { ...T, ...M });
  txt(s, X0 + 12, 28, 'A in mm', T); txt(s, 600, 390, 'Anzahl Schwingungen', { ...T, 'text-anchor': 'end' });
  line(s, X0, Y(1), 590, Y(1), { stroke: C.R, 'stroke-width': 2.5, 'stroke-dasharray': '10 6' });
  f.forEach((q, k) => {
    const farbe = [C.L, C.V, C.M][k], pts = Array.from({ length: 7 }, (_, i) => [X(i), Y(q.A0 * q.q ** i)]);
    s.append(el('polyline', { points: pts.map((p) => p.map((c) => c.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: farbe, 'stroke-width': 3 }));
    pts.forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: farbe })));
    txt(s, 440 + k * 62, 58, q.n, { ...T, fill: farbe, 'font-weight': 700 }); line(s, 440 + k * 62, 66, 462 + k * 62, 66, { stroke: farbe, 'stroke-width': 4 });
  });
  txt(s, 430, 58, 'Fuss', { ...T, 'text-anchor': 'end' });
  return s;
}

export type Beanspr = 'zug' | 'druck' | 'schub';
/** Drei Befestigungen im Schnitt, nummeriert 1–3. Falsche (Zug) mit rotem Kreuz. */
export function dreiGummi(r: Beanspr[]): S {
  const s = blatt(340, 'Gummi auf Zug, Druck und Schub'), G = gummi(s), H = ref(s, 'hat');
  const re = (x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.6 }));
  const pf = (d: string) => s.append(el('path', { d, fill: G, stroke: C.INK, 'stroke-width': 1.6 }));
  r.forEach((a, i) => {
    const c = 107 + i * 213;
    if (i) line(s, c - 106, 14, c - 106, 326, { stroke: '#c9ced6' });
    txt(s, c - 94, 34, String(i + 1), { ...T, 'font-weight': 700 });
    if (a === 'zug') {
      re(c - 70, 50, 140, 16, H); re(c - 46, 66, 92, 14, '#c8d3df'); pf(`M${c - 36},80 L${c + 36},80 Q${c + 24},118 ${c + 36},156 L${c - 36},156 Q${c - 24},118 ${c - 36},80 Z`);
      re(c - 46, 156, 92, 14, '#c8d3df'); re(c - 34, 170, 68, 46, C.STAHL); kraft(s, c, 192, c, 262, 'F', c + 12, 254, T);
    } else if (a === 'druck') {
      // Träger mit Bohrung, Gummiring oben drauf, Bolzen trägt das Gerät
      re(c - 78, 122, 62, 22, H); re(c + 16, 122, 62, 22, H); line(s, c - 16, 122, c + 16, 122, { 'stroke-width': 1.6 }); line(s, c - 16, 144, c + 16, 144, { 'stroke-width': 1.6 });
      pf(`M${c - 52},84 L${c - 16},84 L${c - 16},122 L${c - 52},122 Q${c - 62},103 ${c - 52},84 Z`); pf(`M${c + 52},84 L${c + 16},84 L${c + 16},122 L${c + 52},122 Q${c + 62},103 ${c + 52},84 Z`);
      re(c - 8, 84, 16, 88, C.STAHL); re(c - 56, 70, 112, 14, '#c8d3df'); re(c - 16, 56, 32, 14, C.STAHL); re(c - 34, 172, 68, 44, C.STAHL); kraft(s, c, 192, c, 262, 'F', c + 12, 254, T);
    } else {
      re(c - 62, 76, 14, 110, '#c8d3df'); re(c + 48, 76, 14, 110, '#c8d3df'); re(c - 76, 66, 14, 130, H); re(c + 62, 66, 14, 130, H);
      pf(`M${c - 48},92 L${c - 8},102 L${c - 8},172 L${c - 48},162 Z`); pf(`M${c + 48},92 L${c + 8},102 L${c + 8},172 L${c + 48},162 Z`);
      re(c - 8, 88, 16, 100, C.STAHL); re(c - 34, 188, 68, 34, C.STAHL); kraft(s, c, 204, c, 264, 'F', c + 12, 256, T);
    }
    txt(s, c, 296, { zug: 'Zug', druck: 'Druck', schub: 'Schub' }[a], { ...T, ...M, 'font-weight': 700 });
    txt(s, c, 322, a === 'zug' ? 'falsch' : 'richtig', { ...T, ...M, fill: a === 'zug' ? '#b3261e' : C.M });
  });
  return s;
}

/** Fallgewicht über einem Stossdämpfer: Fallhöhe h bis zur Berührung, dann Hub s. */
export function fallgewicht(o: { h: string; s: string; m: string }): S {
  const s = blatt(400, 'Fallgewicht und Stossdämpfer'), c = 270;
  s.append(el('rect', { x: 120, y: 366, width: 300, height: 16, fill: ref(s, 'hat'), stroke: '#555' }));
  s.append(el('rect', { x: c - 34, y: 276, width: 68, height: 90, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.8 }), el('rect', { x: c - 9, y: 206, width: 18, height: 70, fill: '#e6ebf1', stroke: C.INK, 'stroke-width': 1.6 }), el('rect', { x: c - 26, y: 194, width: 52, height: 12, fill: '#555', stroke: C.INK }));
  s.append(el('rect', { x: c - 60, y: 18, width: 120, height: 62, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 })); txt(s, c, 42, o.m, { ...T, ...M });
  s.append(el('rect', { x: c - 60, y: 190, width: 120, height: 62, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }));
  kraft(s, c, 52, c, 132, 'F_G', c + 12, 124, T);
  massV(s, 80, 194, 450, '', c + 62); massV(s, 194, 252, 450, '', c + 62);
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', '20'));
  txt(s, 474, 128, o.h, { ...T, fill: C.L }); txt(s, 474, 156, 'freier Fall', T); txt(s, 474, 218, o.s, { ...T, fill: C.L }); txt(s, 474, 246, 'Bremsen', T);
  return s;
}
