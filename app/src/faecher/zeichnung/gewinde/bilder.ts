// Gewindedarstellung: eigene Zeichnungen (keine Buchbilder).
// Regeln: Aussengewinde: Aussen-Ø breit, Kern-Ø schmal. Innengewinde im Schnitt: Kern-Ø breit, Aussen-Ø schmal.
// Nutzbare Gewindelänge/-tiefe: breite Linie. Seitenansicht: Fase nicht gezeichnet, schmale Linie als ¾-Kreis.
import { C, blatt, el, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.2, N = 0.9; // breite und schmale Linie
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, dash?: string) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.8, '16 3 3 3');

function schraffur(s: S): string {
  const id = `${s.getAttribute('data-mid')}gw`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.8 })));
  return `url(#${id})`;
}

/** Bogen von a0 bis a1 (Grad, im Uhrzeigersinn am Bildschirm). */
function bogen(s: S, cx: number, cy: number, r: number, a0: number, a1: number, w: number, dash?: string) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  s.append(el('path', { d: `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`, fill: 'none', stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
}

/** Gewinde in der Seitenansicht. art: 'innen' | 'aussen'. fehler: falsche Varianten für «Fehler finden». */
export type Kreisart = 'innen' | 'aussen' | 'beideVoll' | 'vertauscht';
function kreise(s: S, cx: number, cy: number, art: Kreisart) {
  const ra = 42, rk = 34;
  const voll = (r: number, w: number) => s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.INK, 'stroke-width': w }));
  if (art === 'innen') { voll(rk, B); bogen(s, cx, cy, ra, -80, 190, N); }
  if (art === 'aussen') { voll(ra, B); bogen(s, cx, cy, rk, -80, 190, N); }
  if (art === 'beideVoll') { voll(ra, B); voll(rk, N); }
  if (art === 'vertauscht') { voll(ra, N); bogen(s, cx, cy, rk, -80, 190, B); }
  mitte(s, cx - 56, cy, cx + 56, cy); mitte(s, cx, cy - 56, cx, cy + 56);
}

/** Vier Seitenansichten A–D in gegebener Reihenfolge. */
export function vierKreise(reihe: Kreisart[], titel = 'Gewinde in der Seitenansicht'): S {
  const s = blatt(200, titel);
  reihe.forEach((a, i) => {
    const cx = 90 + i * 153;
    kreise(s, cx, 100, a);
    txt(s, cx, 186, 'ABCD'[i], { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
  });
  return s;
}

/** Aussengewinde (Bolzenende) mit Seitenansicht. mass: M, nutzbare Länge b bemassen. */
export function aussengewinde(o: { m?: string; b?: string; titel?: string } = {}): S {
  const s = blatt(260, o.titel ?? 'Aussengewinde');
  const cy = 120, ra = 42, rk = 34, x0 = 60, xb = 270, xe = 450;
  // Umriss mit Fase am Ende
  s.append(el('path', { d: `M${x0},${cy - ra} L${xe - 8},${cy - ra} L${xe},${cy - ra + 8} L${xe},${cy + ra - 8} L${xe - 8},${cy + ra} L${x0},${cy + ra}`, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  L(s, xe - 8, cy - ra, xe - 8, cy + ra, B);
  L(s, xb, cy - ra, xb, cy + ra, B); // Gewindeende (nutzbare Länge)
  L(s, xb, cy - rk, xe, cy - rk, N); L(s, xb, cy + rk, xe, cy + rk, N); // Kern schmal
  // Bruchkante links
  s.append(el('path', { d: `M${x0},${cy - ra} Q${x0 - 10},${cy - 20} ${x0},${cy} Q${x0 + 10},${cy + 20} ${x0},${cy + ra}`, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  mitte(s, x0 - 15, cy, xe + 15, cy);
  kreise(s, 560, cy, 'aussen');
  const blau = { 'font-size': 16, fill: C.L, 'text-anchor': 'middle' };
  if (o.b) {
    L(s, xb, cy + ra + 6, xb, cy + ra + 46, 0.8); L(s, xe, cy + ra + 6, xe, cy + ra + 46, 0.8);
    L(s, xb, cy + ra + 38, xe, cy + ra + 38, 1);
    txt(s, (xb + xe) / 2, cy + ra + 32, o.b, blau);
  }
  if (o.m) {
    L(s, 200, cy - ra, 200, cy + ra, 1);
    txt(s, 214, cy + 20, o.m, { ...blau, transform: `rotate(-90 214 ${cy + 20})` });
  }
  return s;
}

/** Innengewinde (Grundloch) im Schnitt. verdeckt = in der Ansicht (Strichlinien). falsch = Linienbreiten vertauscht. */
export function innengewinde(o: { m?: string; b?: string; t?: string; verdeckt?: boolean; falsch?: boolean; ansicht?: boolean; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Innengewinde (Grundloch)');
  const cy = 130, ra = 40, rk = 32, x0 = 100, xb = 280, xt = 340, tip = 18;
  const hat = schraffur(s);
  const dash = o.verdeckt ? '8 4' : undefined;
  if (o.verdeckt) {
    s.append(el('rect', { x: x0, y: 30, width: 320, height: 200, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  } else {
    s.append(el('rect', { x: x0, y: 30, width: 320, height: 200, fill: hat, stroke: C.INK, 'stroke-width': B }));
    // Kernloch frei (weiss), Schraffur reicht bis zur Kernlinie
    s.append(el('path', { d: `M${x0},${cy - rk} L${xt},${cy - rk} L${xt + tip},${cy} L${xt},${cy + rk} L${x0},${cy + rk} Z`, fill: '#fff', stroke: 'none' }));
  }
  const wk = o.falsch ? N : B, wa = o.falsch ? B : N, wv = o.verdeckt ? N : 0;
  // Kernloch mit Bohrspitze
  s.append(el('path', { d: `M${x0},${cy - rk} L${xt},${cy - rk} L${xt + tip},${cy} L${xt},${cy + rk} L${x0},${cy + rk}`, fill: 'none', stroke: C.INK, 'stroke-width': wv || wk, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
  // Gewinde-Aussendurchmesser schmal bis zur nutzbaren Tiefe
  L(s, x0 + 6, cy - ra, xb, cy - ra, wv || wa, dash); L(s, x0 + 6, cy + ra, xb, cy + ra, wv || wa, dash);
  // Fase am Eingang
  L(s, x0, cy - ra - 6, x0 + 6, cy - ra, wv || B, dash); L(s, x0, cy + ra + 6, x0 + 6, cy + ra, wv || B, dash);
  // Nutzbare Gewindetiefe: breite Linie bis zum Aussen-Ø
  L(s, xb, cy - ra, xb, cy + ra, wv || B, dash);
  mitte(s, x0 - 20, cy, xt + 40, cy);
  if (o.ansicht !== false) kreise(s, 540, cy, 'innen');
  const blau = { 'font-size': 16, fill: C.L, 'text-anchor': 'middle' };
  if (o.m) {
    L(s, 70, cy - ra, 70, cy + ra, 1); L(s, 64, cy - ra, x0, cy - ra, 0.6); L(s, 64, cy + ra, x0, cy + ra, 0.6);
    txt(s, 60, cy + 6, o.m, { ...blau, transform: `rotate(-90 60 ${cy})` });
  }
  if (o.b) {
    L(s, x0, 236, x0, 280, 0.6); L(s, xb, cy + ra, xb, 262, 0.6); L(s, x0, 256, xb, 256, 1);
    txt(s, (x0 + xb) / 2, 252, o.b, blau);
  }
  if (o.t) {
    L(s, xt, cy + rk, xt, 286, 0.6); L(s, x0, 280, xt, 280, 1);
    txt(s, (x0 + xt) / 2 + 60, 296, o.t, blau);
  }
  return s;
}
