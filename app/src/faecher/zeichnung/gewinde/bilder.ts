// Gewindedarstellung: eigene Zeichnungen (keine Buchbilder).
// Regeln: Aussengewinde: Aussen-Ø breit, Kern-Ø schmal. Innengewinde im Schnitt: Kern-Ø breit, Aussen-Ø schmal.
// Nutzbare Gewindelänge/-tiefe: breite Linie. Seitenansicht: Fase nicht gezeichnet, schmale Linie als ¾-Kreis.
import { C, blatt, el, line, ref, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.2, N = 0.9; // breite und schmale Linie
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = B, dash?: string) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => L(s, x1, y1, x2, y2, 0.8, strichpunkt(Math.hypot(x2 - x1, y2 - y1)));

function schraffur(s: S): string {
  const id = `${s.getAttribute('data-mid')}gw`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
    el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.8 })));
  return `url(#${id})`;
}

/** Masslinie mit Masspfeilen an beiden Enden (Normen-Auszug S. 59). */
const mass = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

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
  if (art === 'innen') { voll(rk, B); bogen(s, cx, cy, ra, 10, 280, N); }
  if (art === 'aussen') { voll(ra, B); bogen(s, cx, cy, rk, 10, 280, N); }
  if (art === 'beideVoll') { voll(ra, B); voll(rk, N); }
  if (art === 'vertauscht') { voll(ra, N); bogen(s, cx, cy, rk, 10, 280, B); }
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
  const blau = { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' };
  if (o.b) {
    L(s, xb, cy + ra + 6, xb, cy + ra + 44, 0.8); L(s, xe, cy + ra + 6, xe, cy + ra + 44, 0.8);
    mass(s, xb, cy + ra + 38, xe, cy + ra + 38);
    txt(s, (xb + xe) / 2, cy + ra + 32, o.b, blau);
  }
  if (o.m) {
    // Nenndurchmesser am Gewinde bemassen, Masspfeile am Aussendurchmesser (breite Linie)
    const xm = 380;
    mass(s, xm, cy - ra, xm, cy + ra);
    txt(s, xm - 7, cy, o.m, { ...blau, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round', transform: `rotate(-90 ${xm - 7} ${cy})` });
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
  // Sichtbare Kanten: Bohrungsöffnung und Ende des Kernlochs vor der Bohrspitze
  if (!o.verdeckt) L(s, x0, cy - ra - 6, x0, cy + ra + 6, B);
  L(s, xt, cy - rk, xt, cy + rk, wv || B, dash);
  mitte(s, x0 - 20, cy, xt + 40, cy);
  if (o.ansicht !== false) kreise(s, 540, cy, 'innen');
  const blau = { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' };
  if (o.m) {
    mass(s, 70, cy - ra, 70, cy + ra); L(s, 64, cy - ra, x0, cy - ra, 0.6); L(s, 64, cy + ra, x0, cy + ra, 0.6);
    txt(s, 60, cy + 6, o.m, { ...blau, transform: `rotate(-90 60 ${cy})` });
  }
  if (o.b) {
    L(s, x0, 230, x0, 262, 0.6); L(s, xb, cy + ra, xb, 262, 0.6); mass(s, x0, 256, xb, 256);
    txt(s, (x0 + xb) / 2, 252, o.b, blau);
  }
  if (o.t) {
    L(s, x0, 230, x0, 286, 0.6); L(s, xt, cy + rk, xt, 286, 0.6); mass(s, x0, 280, xt, 280);
    txt(s, (x0 + xt) / 2, 275, o.t, blau); // Masszahl über der Masslinie, links der Hilfslinie von b
  }
  return s;
}

/** Gewindefreistich vereinfacht bemasst. art: 'aussen' (Bolzen) oder 'innen' (Bohrung im Schnitt). */
export function freistich(art: 'aussen' | 'innen', o: { text?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? (art === 'aussen' ? 'Freistich am Aussengewinde' : 'Freistich am Innengewinde'));
  const cy = 140, blau = { 'font-size': 16, fill: C.L };
  if (art === 'aussen') {
    const ra = 50, rk = 42, rf = 38, x0 = 150, xf = 290, xs = 330;
    s.append(el('path', { d: `M${x0},${cy - ra + 8} L${x0 + 8},${cy - ra} L${xf},${cy - ra} L${xf + 12},${cy - rf} L${xs - 6},${cy - rf} Q${xs},${cy - rf} ${xs},${cy - rf - 6} L${xs},${cy - 90} L520,${cy - 90} L520,${cy + 90} L${xs},${cy + 90} L${xs},${cy + rf + 6} Q${xs},${cy + rf} ${xs - 6},${cy + rf} L${xf + 12},${cy + rf} L${xf},${cy + ra} L${x0 + 8},${cy + ra} L${x0},${cy + ra - 8} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    L(s, x0 + 8, cy - ra, x0 + 8, cy + ra, B); L(s, xf, cy - ra, xf, cy + ra, B);
    L(s, x0 + 8, cy - rk, xf, cy - rk, N); L(s, x0 + 8, cy + rk, xf, cy + rk, N);
    mitte(s, x0 - 20, cy, 540, cy);
    // Bemassung M16 und 20
    mass(s, 110, cy - ra, 110, cy + ra); L(s, 104, cy - ra, x0, cy - ra, 0.6); L(s, 104, cy + ra, x0, cy + ra, 0.6);
    txt(s, 100, cy + 18, 'M16', { ...blau, transform: `rotate(-90 100 ${cy + 18})` });
    L(s, x0, cy + ra + 4, x0, 278, 0.6); L(s, xs, cy + 90, xs, 278, 0.6); mass(s, x0, 272, xs, 272);
    txt(s, (x0 + xs) / 2, 266, '20', { ...blau, 'text-anchor': 'middle' });
    // Hinweislinie zum Freistich
    L(s, xf + 22, cy - rf, 270, 40, 1); L(s, 270, 40, 60, 40, 1);
    s.append(el('circle', { cx: xf + 22, cy: cy - rf, r: 3, fill: C.L }));
    txt(s, 64, 34, o.text ?? '⌀13 h13×4,5×R1', blau);
  } else {
    const hat = schraffur(s);
    const ra = 50, rk = 42, rf = 56, x0 = 140, xg = 270, xf = 320, xe = 470, rb = 36;
    // Werkstück: Rohr mit Gewinde links, Freistich, kleinere Bohrung rechts (obere Hälfte geschnitten)
    s.append(el('path', { d: `M${x0},${cy - 100} L${xe},${cy - 100} L${xe},${cy - rb} L${xf},${cy - rb} L${xf},${cy - rf + 6} Q${xf},${cy - rf} ${xf - 6},${cy - rf} L${xg + 10},${cy - rf} L${xg},${cy - rk} L${x0},${cy - rk} Z`, fill: hat, stroke: C.INK, 'stroke-width': B }));
    s.append(el('path', { d: `M${x0},${cy + 100} L${xe},${cy + 100} L${xe},${cy + rb} L${xf},${cy + rb} L${xf},${cy + rf - 6} Q${xf},${cy + rf} ${xf - 6},${cy + rf} L${xg + 10},${cy + rf} L${xg},${cy + rk} L${x0},${cy + rk} Z`, fill: hat, stroke: C.INK, 'stroke-width': B }));
    L(s, x0, cy - ra, xg, cy - ra, N); L(s, x0, cy + ra, xg, cy + ra, N);
    L(s, xg, cy - rk, xg, cy + rk, B); L(s, xf, cy - rb, xf, cy + rb, B);
    // Kanten der offenen Bohrung an beiden Stirnseiten (TB S. 74)
    L(s, x0, cy - rk, x0, cy + rk, B); L(s, xe, cy - rb, xe, cy + rb, B);
    mitte(s, x0 - 20, cy, xe + 20, cy);
    mass(s, xe + 30, cy - ra, xe + 30, cy + ra); L(s, xe, cy - ra, xe + 36, cy - ra, 0.6); L(s, xe, cy + ra, xe + 36, cy + ra, 0.6);
    txt(s, xe + 50, cy + 18, 'M16', { ...blau, transform: `rotate(-90 ${xe + 50} ${cy + 18})` });
    L(s, xf - 30, cy + rf, 380, 280, 1); L(s, 380, 280, 600, 280, 1);
    s.append(el('circle', { cx: xf - 30, cy: cy + rf, r: 3, fill: C.L }));
    txt(s, 386, 274, o.text ?? '⌀16,5 H13×8×R1', blau);
  }
  return s;
}

/** Schraube in einer Baugruppe: Zylinderschraube von unten durch Teil 4 in das Gewinde von Teil 5. fehler zeigt typische Fehler. */
export function baugruppe(o: { fehler?: 'geschnitten' | 'innen'; nummern?: boolean; titel?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Schraubenverbindung in der Baugruppe');
  const id5 = `${s.getAttribute('data-mid')}g5`, id4 = `${s.getAttribute('data-mid')}g4`, idS = `${s.getAttribute('data-mid')}gS`;
  const pat = (id: string, w: number, a: number) => s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: a, height: a, patternTransform: `rotate(${w})` },
    el('rect', { width: a, height: a, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: a, stroke: C.INK, 'stroke-width': 0.8 })));
  pat(id5, 45, 10); pat(id4, -45, 10); pat(idS, 45, 5);
  const X = 320, YK = 170; // Achse der Schraube, Trennfuge
  const ra = 16, rk = 12, rl = 19; // Gewinde aussen, Kern, Durchgangsloch
  const yEnde = 92, yGewS = 128, yNutz = 72, yLoch = 60; // Schraubenende, Gewindeende Schraube oben? (Schaft-Gewinde), nutzbare Tiefe, Bohrungsende
  // Teil 5 oben, Teil 4 unten
  s.append(el('rect', { x: 180, y: 30, width: 280, height: YK - 30, fill: `url(#${id5})`, stroke: C.INK, 'stroke-width': B }));
  s.append(el('rect', { x: 70, y: YK, width: 500, height: 120, fill: `url(#${id4})`, stroke: C.INK, 'stroke-width': B }));
  // Bohrungen freistellen: Kernloch in 5 (oberhalb der Schraube bis Spitze), Durchgangsloch und Senkung in 4
  s.append(el('path', { d: `M${X - rk},${YK} L${X - rk},${yLoch} L${X},${yLoch - 8} L${X + rk},${yLoch} L${X + rk},${YK} Z`, fill: '#fff' }));
  s.append(el('rect', { x: X - rl, y: YK, width: 2 * rl, height: 70, fill: '#fff' }));
  s.append(el('rect', { x: X - 32, y: 240, width: 64, height: 50, fill: '#fff' }));
  // Kanten der Bohrungen in 4
  L(s, X - rl, YK, X - rl, 240, B); L(s, X + rl, YK, X + rl, 240, B);
  L(s, X - 32, 240, X - 32, 290, B); L(s, X + 32, 240, X + 32, 290, B); L(s, X - 32, 240, X - rl, 240, B); L(s, X + rl, 240, X + 32, 240, B);
  // Trennfuge als umlaufende Kante bis zur Schraube
  L(s, X - rl, YK, X - ra, YK, B); L(s, X + ra, YK, X + rl, YK, B);
  // Innengewinde in 5: nur oberhalb des Schraubenendes sichtbar
  const yInnenBis = o.fehler === 'innen' ? YK : yEnde;
  L(s, X - rk, yLoch, X - rk, yInnenBis, B); L(s, X + rk, yLoch, X + rk, yInnenBis, B);
  L(s, X - ra, yNutz, X - ra, yInnenBis, N); L(s, X + ra, yNutz, X + ra, yInnenBis, N);
  L(s, X - ra, yNutz, X + ra, yNutz, B);
  s.append(el('path', { d: `M${X - rk},${yLoch} L${X},${yLoch - 8} L${X + rk},${yLoch}`, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  // Schraube: Kopf und Schaft (nicht geschnitten), Gewinde aussen breit, Kern schmal
  const fillS = o.fehler === 'geschnitten' ? `url(#${idS})` : '#fff';
  s.append(el('rect', { x: X - 28, y: 246, width: 56, height: 40, rx: 3, fill: fillS, stroke: C.INK, 'stroke-width': B }));
  s.append(el('path', { d: `M${X - ra},246 L${X - ra},${yEnde + 4} L${X - ra + 4},${yEnde} L${X + ra - 4},${yEnde} L${X + ra},${yEnde + 4} L${X + ra},246`, fill: fillS, stroke: C.INK, 'stroke-width': B }));
  if (o.fehler !== 'innen') { L(s, X - rk, yEnde + 4, X - rk, yGewS + 60, N); L(s, X + rk, yEnde + 4, X + rk, yGewS + 60, N); L(s, X - ra, yGewS + 60, X + ra, yGewS + 60, B); }
  // Innensechskant im Kopf (verdeckt)
  s.append(el('path', { d: `M${X - 10},286 L${X - 10},262 L${X + 10},262 L${X + 10},286`, fill: 'none', stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': '6 3' }));
  mitte(s, X, 20, X, 310);
  if (o.nummern !== false) {
    const nr = (n: string, x: number, y: number, zx: number, zy: number) => {
      L(s, x, y, zx, zy, 1); s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
      txt(s, x + (x < zx ? -8 : 8), y + 6, n, { 'font-size': 18, 'text-anchor': x < zx ? 'end' : 'start' });
    };
    nr('4', 40, 250, 140, 230); nr('5', 150, 60, 230, 80); nr('7', 600, 150, X + 4, 150);
  }
  return s;
}
