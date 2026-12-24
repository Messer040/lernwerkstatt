// Bilder für das Kapitel «Festigkeitslehre rechnen»: Zug, Druck, Flächenpressung, Abscherung, Biegung, Torsion.
// Farben: Kräfte magenta (C.F), Masse blau (C.L), Momente grün (C.M), tragende Fläche orange (C.V), Resultat violett (C.R).
// Jedes Bild kann die tragende Fläche hervorheben (hervor) und ein Resultat zeigen (ergebnis).
import { C, MASS, blatt, drehbock, el, kraft, line, massH, massV, mittellinie, moment, ref, txt, gross } from '../../../core/draw/svg';

const mitte = { 'text-anchor': 'middle' };
const fett = { 'font-weight': 600 };
const STAHL = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 };
const FLAECHE = { fill: '#fde3cf', stroke: C.V, 'stroke-width': 3 };

export interface Extra {
  hervor?: boolean;
  ergebnis?: string;
  titel?: string;
}

function ergebnis(s: SVGSVGElement, y: number, t: string) {
  const w = Math.min(620, 28 + t.length * 10.6);
  s.append(el('rect', { x: 320 - w / 2, y: y - 24, width: w, height: 36, rx: 6, fill: '#f1ecfa', stroke: C.R, 'stroke-width': 1.4 }));
  txt(s, 320, y + 1, t, { ...mitte, fill: C.R, ...fett, 'font-size': 19 });
}
const hoehe = (h: number, o: Extra) => (o.ergebnis ? h + 46 : h);
const fertig = (s: SVGSVGElement, h: number, o: Extra) => {
  if (o.ergebnis) ergebnis(s, h + 26, o.ergebnis);
  return s;
};
function boden(s: SVGSVGElement, x1: number, x2: number, y: number) {
  s.append(el('rect', { x: x1, y, width: x2 - x1, height: 18, fill: `url(#${s.getAttribute('data-mid')}hat)` }));
  line(s, x1, y, x2, y, { 'stroke-width': 2 });
}
/** Kreisquerschnitt (voll oder Ring) mit Beschriftung. */
function querschnitt(s: SVGSVGElement, cx: number, cy: number, R: number, o: { r?: number; label: string; hervor?: boolean; unter?: string }) {
  const st = o.hervor ? FLAECHE : STAHL;
  s.append(el('circle', { cx, cy, r: R, ...st }));
  if (o.r) s.append(el('circle', { cx, cy, r: o.r, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  line(s, cx - R, cy, cx + R, cy, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  // Beschriftung im Kreis nur, wenn sie hineinpasst (≈ 10 Einheiten pro Zeichen), sonst darüber
  const innen = !o.r && o.label.length * 10 < 2 * R - 10;
  txt(s, cx, innen ? cy - 10 : cy - R - 10, o.label, { ...mitte, fill: C.L, ...fett, 'font-size': 18 });
  txt(s, cx, cy + R + 22, o.unter ?? 'Querschnitt S', { ...mitte, 'font-size': 15, fill: o.hervor ? C.V : C.GRAU, ...(o.hervor ? fett : {}) });
}

// ---------------- Zug und Druck ----------------

/** Rundstab mit Kraft an beiden Enden (Zug: nach aussen, Druck: nach innen) und Querschnitt darunter. */
export function stab(o: Extra & { d: string; F: string; art: 'zug' | 'druck'; werk?: string; rohr?: { s: string; ri: number } }) {
  const h = hoehe(320, o);
  const s = blatt(h, o.titel ?? (o.art === 'zug' ? 'Stab auf Zug' : 'Stab auf Druck'));
  const Y = 90, X1 = 210, X2 = 430;
  if (o.werk) txt(s, 320, 36, o.werk, { ...mitte, 'font-size': 18 });
  s.append(el('rect', { x: X1, y: Y - 22, width: X2 - X1, height: 44, rx: 3, ...STAHL }));
  if (o.rohr) {
    line(s, X1, Y - 14, X2, Y - 14, { stroke: C.STAHLRAND, 'stroke-dasharray': '6 4' });
    line(s, X1, Y + 14, X2, Y + 14, { stroke: C.STAHLRAND, 'stroke-dasharray': '6 4' });
  }
  if (o.art === 'zug') {
    kraft(s, X1 - 4, Y, X1 - 80, Y, 'F', X1 - 70, Y - 14, { 'font-size': 19 });
    kraft(s, X2 + 4, Y, X2 + 80, Y, '', 0, 0);
  } else {
    kraft(s, X1 - 80, Y, X1 - 6, Y, 'F', X1 - 70, Y - 14, { 'font-size': 19 });
    kraft(s, X2 + 80, Y, X2 + 6, Y, '', 0, 0);
  }
  txt(s, X2 + 6, Y + 40, o.F, { fill: C.F, ...fett, 'font-size': 19 });
  // Schnitt
  const cx = 320;
  line(s, cx, Y - 34, cx, Y + 34, { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
  line(s, cx, Y + 36, cx, 136, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
  querschnitt(s, cx, 226, 60, { r: o.rohr ? o.rohr.ri * 60 : undefined, label: o.d, hervor: o.hervor, unter: o.rohr ? `Ring, Wand ${o.rohr.s}` : undefined });
  return fertig(s, 320, o);
}

/** Senkrechte Säule auf dem Boden, Druckkraft von oben. */
export function saeule(o: Extra & { S: string; F: string }) {
  const h = hoehe(300, o);
  const s = blatt(h, o.titel ?? 'Säule auf Druck');
  s.append(el('rect', { x: 250, y: 90, width: 90, height: 160, ...STAHL }));
  s.append(el('rect', { x: 236, y: 80, width: 118, height: 12, ...STAHL }));
  s.append(el('rect', { x: 236, y: 248, width: 118, height: 12, ...STAHL }));
  boden(s, 160, 430, 260);
  kraft(s, 295, 10, 295, 76, o.F, 312, 40, { 'font-size': 18 });
  // Querschnitt rechts
  line(s, 340, 170, 440, 170, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
  s.append(el('rect', { x: 450, y: 130, width: 120, height: 80, ...(o.hervor ? FLAECHE : STAHL) }));
  txt(s, 510, 176, o.S, { ...mitte, fill: C.L, ...fett, 'font-size': 17 });
  txt(s, 510, 232, 'Querschnitt S', { ...mitte, 'font-size': 15, fill: o.hervor ? C.V : C.GRAU });
  return fertig(s, 300, o);
}

/** Drahtseil: Last am Haken links, Querschnitt mit Litzen rechts. */
export function seil(o: Extra & { litzen: number; draehte: number; d: string; F: string }) {
  const h = hoehe(300, o);
  const s = blatt(h, o.titel ?? 'Drahtseil');
  // Seil mit Last
  line(s, 140, 20, 140, 170, { stroke: '#6b7280', 'stroke-width': 8 });
  s.append(el('rect', { x: 95, y: 170, width: 90, height: 60, rx: 4, fill: '#d7dbe2', stroke: C.INK, 'stroke-width': 1.4 }));
  txt(s, 140, 206, 'Last', { ...mitte, 'font-size': 15 });
  kraft(s, 140, 236, 140, 290, o.F, 154, 276, { 'font-size': 18 });
  // Querschnitt
  const cx = 420, cy = 140, Rl = 30, Ra = 66;
  s.append(el('circle', { cx, cy, r: Ra + Rl + 6, fill: 'none', stroke: '#9aa3ad', 'stroke-dasharray': '4 4' }));
  s.append(el('circle', { cx, cy, r: Ra - Rl - 2, fill: '#e9d6ac', stroke: '#8b7340' }));
  for (let i = 0; i < o.litzen; i++) {
    const w = (i / o.litzen) * 2 * Math.PI;
    const x = cx + Ra * Math.cos(w), y = cy + Ra * Math.sin(w);
    s.append(el('circle', { cx: x, cy: y, r: Rl, fill: o.hervor ? '#fde3cf' : '#eef1f4', stroke: o.hervor ? C.V : C.STAHLRAND, 'stroke-width': o.hervor ? 2 : 1.2 }));
    const n = Math.min(o.draehte, 19);
    for (let k = 0; k < n; k++) {
      const rr = (Rl - 6) * Math.sqrt((k + 0.5) / n), a = k * 2.39996;
      s.append(el('circle', { cx: x + rr * Math.cos(a), cy: y + rr * Math.sin(a), r: 3, fill: C.STAHLRAND }));
    }
  }
  txt(s, cx, cy + Ra + Rl + 30, `${o.litzen} Litzen × ${o.draehte} Drähte, ${o.d}`, { ...mitte, fill: C.L, ...fett, 'font-size': 16 });
  return fertig(s, 300, o);
}

/** Kettenglied: zwei tragende Querschnitte. */
export function kette(o: Extra & { F: string; d: string }) {
  const h = hoehe(360, o);
  const s = blatt(h, o.titel ?? 'Rundstahlkette');
  const glied = (cx: number, cy: number, w: number, hh: number, hervor: boolean) => {
    s.append(el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: w / 2, fill: 'none', stroke: hervor ? C.V : C.STAHLRAND, 'stroke-width': 14 }));
    s.append(el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: w / 2, fill: 'none', stroke: C.STAHL, 'stroke-width': 9 }));
  };
  // Haken oben
  s.append(el('path', { d: 'M232,20 L268,20 L268,34 L232,34 Z', fill: C.GESTELL, stroke: C.INK }));
  glied(250, 80, 40, 100, false);
  glied(250, 170, 60, 120, !!o.hervor);
  glied(250, 260, 40, 100, false);
  kraft(s, 250, 312, 250, 356, o.F, 266, 344, { 'font-size': 18 });
  line(s, 200, 170, 300, 170, { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
  line(s, 300, 170, 384, 170, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
  [425, 525].forEach((x) => {
    s.append(el('circle', { cx: x, cy: 170, r: 42, ...(o.hervor ? { fill: '#fde3cf', stroke: C.V, 'stroke-width': 3 } : STAHL) }));
    txt(s, x, 176, o.d, { ...mitte, fill: C.L, ...fett, 'font-size': 15 });
  });
  txt(s, 475, 232, '2 Querschnitte tragen', { ...mitte, 'font-size': 17, fill: o.hervor ? C.V : C.GRAU, ...fett });
  return fertig(s, 360, o);
}

/** Gewindespindel einer Presse: Presskraft von oben, Kernquerschnitt. */
export function spindel(o: Extra & { d: string; F: string }) {
  const h = hoehe(300, o);
  const s = blatt(h, o.titel ?? 'Gewindespindel');
  s.append(el('rect', { x: 150, y: 40, width: 220, height: 26, rx: 4, fill: C.GESTELL, stroke: C.INK }));
  s.append(el('rect', { x: 240, y: 66, width: 40, height: 170, ...STAHL }));
  for (let y = 74; y < 230; y += 12) line(s, 240, y, 280, y + 6, { stroke: C.STAHLRAND });
  s.append(el('rect', { x: 210, y: 236, width: 100, height: 18, rx: 3, ...STAHL }));
  s.append(el('rect', { x: 200, y: 254, width: 120, height: 24, fill: '#e9d6ac', stroke: '#8b7340' }));
  kraft(s, 330, 150, 330, 230, o.F, 340, 196, { 'font-size': 18 });
  txt(s, 340, 220, '(Druck)', { 'font-size': 14, fill: C.F });
  line(s, 280, 150, 420, 150, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
  querschnitt(s, 490, 150, 50, { label: o.d, hervor: o.hervor, unter: 'Kernquerschnitt' });
  return fertig(s, 300, o);
}

/** Maschine auf n Gummipuffern. */
export function puffer(o: Extra & { n: number; d: string; F: string }) {
  const h = hoehe(300, o);
  const s = blatt(h, o.titel ?? 'Presse auf Gummi-Metall-Puffern');
  s.append(el('rect', { x: 100, y: 60, width: 300, height: 120, rx: 6, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.4 }));
  txt(s, 250, 128, 'Presse', { ...mitte, ...fett, 'font-size': 18 });
  [130, 330].forEach((x) => {
    s.append(el('rect', { x, y: 180, width: 40, height: 30, rx: 4, fill: o.hervor ? '#fde3cf' : '#3b3f46', stroke: o.hervor ? C.V : C.INK, 'stroke-width': o.hervor ? 3 : 1 }));
  });
  boden(s, 80, 420, 210);
  kraft(s, 250, 6, 250, 54, o.F, 264, 34, { 'font-size': 18 });
  txt(s, 250, 256, `${o.n} Puffer (2 sichtbar)`, { ...mitte, 'font-size': 15, fill: C.GRAU });
  querschnitt(s, 530, 130, 50, { label: o.d, hervor: o.hervor, unter: 'ein Puffer' });
  return fertig(s, 300, o);
}

/** Sprödes Teil (Gusseisen) auf Druck: Lagerbock. */
export function guss(o: Extra & { S: string; F: string }) {
  const h = hoehe(280, o);
  const s = blatt(h, o.titel ?? 'Lagerbock aus Gusseisen');
  s.append(el('path', { d: 'M200,230 L230,90 L410,90 L440,230 Z', fill: '#b9bec7', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 180, y: 230, width: 280, height: 16, fill: '#b9bec7', stroke: C.INK }));
  boden(s, 150, 490, 246);
  kraft(s, 320, 16, 320, 84, o.F, 336, 50, { 'font-size': 18 });
  line(s, 215, 170, 425, 170, { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
  txt(s, 520, 160, o.S, { ...mitte, fill: o.hervor ? C.V : C.L, ...fett, 'font-size': 17 });
  txt(s, 520, 184, 'Querschnitt', { ...mitte, 'font-size': 15, fill: C.GRAU });
  return fertig(s, 280, o);
}

// ---------------- Flächenpressung ----------------

/** Fuss auf einer Unterlage: Vorderansicht und Draufsicht der Auflagefläche a × b. */
export function auflage(o: Extra & { a: string; b: string; F: string }) {
  const h = hoehe(300, o);
  const s = blatt(h, o.titel ?? 'Maschinenfuss auf Betonsockel');
  s.append(el('rect', { x: 110, y: 90, width: 150, height: 90, ...STAHL }));
  s.append(el('rect', { x: 70, y: 180, width: 230, height: 70, fill: '#d6d3cc', stroke: '#7a766d', 'stroke-width': 1.4 }));
  if (o.hervor) line(s, 110, 180, 260, 180, { stroke: C.V, 'stroke-width': 6 });
  kraft(s, 185, 14, 185, 84, o.F, 200, 48, { 'font-size': 18 });
  txt(s, 185, 276, 'Vorderansicht', { ...mitte, 'font-size': 15, fill: C.GRAU });
  // Draufsicht der Auflagefläche
  s.append(el('rect', { x: 390, y: 90, width: 170, height: 110, ...(o.hervor ? FLAECHE : { fill: '#eef1f4', stroke: C.STAHLRAND, 'stroke-width': 1.6 }) }));
  massH(s, 390, 560, 230, o.a, 202);
  massV(s, 90, 200, 590, o.b, 562);
  txt(s, 475, 150, 'A = a · b', { ...mitte, 'font-size': 17, fill: o.hervor ? C.V : C.GRAU, ...fett });
  txt(s, 475, 276, 'Auflagefläche (von oben)', { ...mitte, 'font-size': 15, fill: C.GRAU });
  return fertig(s, 300, o);
}

/** Stirnzapfen im Gleitlager: projizierte Fläche A = d · l. */
export function zapfen(o: Extra & { d: string; l: string; F: string }) {
  const h = hoehe(310, o);
  const s = blatt(h, o.titel ?? 'Stirnzapfen im Gleitlager');
  s.append(el('rect', { x: 60, y: 70, width: 200, height: 90, ...STAHL }));
  s.append(el('rect', { x: 260, y: 85, width: 140, height: 60, ...STAHL }));
  // Lagerschale unten
  s.append(el('rect', { x: 260, y: 145, width: 140, height: 16, fill: '#d9a65a', stroke: '#8a5a1c', 'stroke-width': 1.4 }));
  s.append(el('rect', { x: 250, y: 161, width: 160, height: 34, fill: C.GESTELL, stroke: C.INK }));
  kraft(s, 330, 10, 330, 80, o.F, 346, 44, { 'font-size': 18 });
  massH(s, 260, 400, 228, o.l, 196);
  massV(s, 85, 145, 430, '', 402);
  txt(s, 418, 174, o.d, { fill: C.L, 'font-size': 18 }); // länger als das Mass: waagrecht darunter
  // projizierte Fläche
  // rechts kompakt, damit die Masszahlen am Handy ≥ 9 px bleiben
  s.append(el('rect', { x: 508, y: 85, width: 104, height: 60, ...(o.hervor ? FLAECHE : { fill: '#eef1f4', stroke: C.STAHLRAND, 'stroke-width': 1.4 }) }));
  txt(s, 560, 121, 'A = d · l', { ...mitte, ...fett, 'font-size': 17, fill: o.hervor ? C.V : C.GRAU });
  txt(s, 560, 172, 'projizierte', { ...mitte, 'font-size': 17, fill: C.GRAU });
  txt(s, 560, 192, 'Fläche', { ...mitte, 'font-size': 17, fill: C.GRAU });
  return gross(fertig(s, 310, o), 17);
}

/** Prismenführung wie im QN Nr. 5: links Ansicht von vorne (Breite a, Nut b), rechts projizierte Fläche von oben.
 *  hervor: tragende Flanken und projizierte Fläche orange. Das Bild ist nicht massstäblich. */
export function prisma(o: Extra & { F: string; a: string; b: string; l: string }) {
  const h = hoehe(330, o);
  const s = blatt(h, o.titel ?? 'Prismenführung');
  const X = 175, A = 75, B = 10; // Mitte, halbe Öffnung a, halbe Nut b (Bildeinheiten)
  const yo = 150, yu = 210, yn = 230;
  // Bett mit V-Nut und Freistich (Nut b) unten
  s.append(el('path', { d: `M60,${yo} L${X - A},${yo} L${X - B},${yu} L${X - B},${yn} L${X + B},${yn} L${X + B},${yu} L${X + A},${yo} L290,${yo} L290,250 L60,250 Z`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.6 }));
  // Schlitten mit V-Leiste
  s.append(el('path', { d: `M75,86 L275,86 L275,${yo - 4} L${X + A},${yo - 4} L${X + B},${yu - 4} L${X - B},${yu - 4} L${X - A},${yo - 4} L75,${yo - 4} Z`, ...STAHL }));
  if (o.hervor) {
    line(s, X - A, yo, X - B, yu, { stroke: C.V, 'stroke-width': 6 });
    line(s, X + A, yo, X + B, yu, { stroke: C.V, 'stroke-width': 6 });
  }
  kraft(s, X, 26, X, 82, o.F, X + 12, 52, { 'font-size': 18 });
  txt(s, 60, 40, 'von vorne', { 'font-size': 16, fill: C.GRAU });
  massH(s, X - A, X + A, 302, o.a, yo, yo);
  massH(s, X - B, X + B, 262, o.b, yn, yn, { aussen: true });
  // Projizierte Fläche von oben: Rechteck a × l ohne den Streifen b
  const x0 = 345, x1 = 515, y0 = 70, y1 = 240, m = (x0 + x1) / 2, nb = 14;
  txt(s, m, 40, 'von oben', { ...mitte, 'font-size': 16, fill: C.GRAU });
  const st = o.hervor ? { ...FLAECHE, 'stroke-width': 2 } : { fill: '#eef1f4', stroke: C.STAHLRAND, 'stroke-width': 1.4 };
  s.append(el('rect', { x: x0, y: y0, width: m - nb - x0, height: y1 - y0, ...st }));
  s.append(el('rect', { x: m + nb, y: y0, width: x1 - m - nb, height: y1 - y0, ...st }));
  s.append(el('rect', { x: m - nb, y: y0, width: 2 * nb, height: y1 - y0, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }));
  massH(s, x0, x1, 270, o.a, y1, y1);
  massH(s, m - nb, m + nb, 58, o.b, y0, y0, { aussen: true });
  massV(s, y0, y1, 550, o.l, x1);
  txt(s, m, 318, 'A = a · l − b · l', { ...mitte, ...fett, 'font-size': 17, fill: o.hervor ? C.V : C.GRAU });
  return fertig(s, 330, o);
}

/** Schraubenkopf auf Holz, ohne und mit Unterlegscheibe. */
export function scheibe(o: Extra = {}) {
  const h = hoehe(250, o);
  const s = blatt(h, o.titel ?? 'Schraube auf Holz');
  const teil = (cx: number, mit: boolean, name: string) => {
    s.append(el('rect', { x: cx - 110, y: 130, width: 220, height: 70, fill: '#e8c98f', stroke: '#8b6a32', 'stroke-width': 1.4 }));
    s.append(el('rect', { x: cx - 8, y: 70, width: 16, height: 120, ...STAHL }));
    if (mit) s.append(el('rect', { x: cx - 54, y: 118, width: 108, height: 12, rx: 2, ...STAHL }));
    s.append(el('rect', { x: cx - 26, y: mit ? 94 : 106, width: 52, height: 24, rx: 3, ...STAHL }));
    const w = mit ? 54 : 26;
    if (o.hervor) line(s, cx - w, 130, cx + w, 130, { stroke: C.V, 'stroke-width': 6 });
    kraft(s, cx, 20, cx, mit ? 88 : 100, 'F', cx + 12, 50, { 'font-size': 18 });
    txt(s, cx, 226, name, { ...mitte, 'font-size': 16, ...fett });
  };
  teil(170, false, 'ohne Scheibe');
  teil(470, true, 'mit Scheibe');
  return fertig(s, 250, o);
}

// ---------------- Abscherung ----------------

/** Bolzenverbindung: einschnittig (2 Laschen) oder zweischnittig (Gabel). Scherflächen orange. */
export function bolzen(o: Extra & { schnitte: 1 | 2; d: string; F: string; zeigeSchnitte?: boolean }) {
  const h = hoehe(280, o);
  const s = blatt(h, o.titel ?? (o.schnitte === 1 ? 'Laschen mit Bolzen' : 'Gabelkopf mit Bolzen'));
  const PX = 300, PW = 40;
  const platte = (x: number, y: number, w: number, hh: number) => s.append(el('rect', { x, y, width: w, height: hh, fill: '#d7dbe2', stroke: C.INK, 'stroke-width': 1.4 }));
  let ebenen: number[];
  if (o.schnitte === 1) {
    platte(120, 90, 260, 34);
    platte(240, 124, 260, 34);
    ebenen = [124];
    kraft(s, 116, 107, 56, 107, 'F', 62, 96, { 'font-size': 18 });
    kraft(s, 504, 141, 566, 141, o.F, 566, 174, { 'font-size': 18, 'text-anchor': 'end' });
  } else {
    platte(120, 70, 280, 34);
    platte(120, 156, 280, 34);
    platte(96, 70, 24, 120);
    platte(240, 104, 300, 52);
    ebenen = [104, 156];
    kraft(s, 92, 130, 40, 130, 'F', 46, 118, { 'font-size': 18 });
    kraft(s, 544, 130, 600, 130, o.F, 600, 96, { 'font-size': 18, 'text-anchor': 'end' }); // über der Stange, damit der Text im Blatt bleibt
  }
  const y0 = o.schnitte === 1 ? 72 : 52, y1 = o.schnitte === 1 ? 176 : 208;
  s.append(el('rect', { x: PX, y: y0, width: PW, height: y1 - y0, rx: 4, ...STAHL }));
  if (o.zeigeSchnitte || o.hervor) {
    ebenen.forEach((y) => line(s, PX - 14, y, PX + PW + 14, y, { stroke: C.V, 'stroke-width': 4, 'stroke-dasharray': '8 4' }));
    txt(s, PX + PW / 2, y1 + 56, `${o.schnitte} Scherfläche${o.schnitte === 2 ? 'n' : ''}`, { ...mitte, ...fett, fill: C.V, 'font-size': 17 });
  }
  txt(s, PX + PW / 2, y1 + 30, o.d, { ...mitte, fill: C.L, ...fett, 'font-size': 17 });
  return fertig(s, 280, o);
}

/** Bolzen in zwei Laschen (Schnitt) und die projizierte Fläche A = s · d (Flächenpressung, Lochleibung).
 *  namen = Beschriftung der oberen und unteren Platte. */
export function lasche(o: Extra & { s: string; d: string; F: string; namen?: [string, string] }) {
  const h = hoehe(270, o);
  const s = blatt(h, o.titel ?? 'Bolzen in zwei Laschen');
  const platte = (x: number, y: number, w: number, hh: number) => s.append(el('rect', { x, y, width: w, height: hh, fill: '#d7dbe2', stroke: C.INK, 'stroke-width': 1.4 }));
  const [n1, n2] = o.namen ?? ['Lasche 1', 'Lasche 2'];
  // kompakt gezeichnet (Inhalt ≈ 500 breit), damit die Masszahlen am Handy ≥ 9 px bleiben
  platte(60, 100, 170, 36);
  platte(150, 136, 170, 36);
  txt(s, 116, 124, n1, { ...mitte, 'font-size': 16, fill: C.GRAU });
  txt(s, 264, 160, n2, { ...mitte, 'font-size': 16, fill: C.GRAU });
  s.append(el('rect', { x: 172, y: 80, width: 36, height: 106, rx: 4, ...STAHL }));
  if (o.hervor) {
    // Lasche 1 zieht nach links: drückt auf die rechte Bolzenseite. Lasche 2 umgekehrt.
    line(s, 210, 102, 210, 134, { stroke: C.V, 'stroke-width': 6 });
    line(s, 170, 138, 170, 170, { stroke: C.V, 'stroke-width': 6 });
  }
  kraft(s, 56, 118, 14, 118, 'F', 18, 106, { 'font-size': 18 });
  kraft(s, 324, 154, 372, 154, '', 0, 0);
  txt(s, 372, 198, o.F, { fill: C.F, ...fett, 'font-size': 18, 'text-anchor': 'end' });
  massH(s, 172, 208, 62, o.d, 80, undefined, { aussen: true });
  // projizierte Fläche
  s.append(el('rect', { x: 404, y: 100, width: 70, height: 48, ...(o.hervor ? FLAECHE : { fill: '#eef1f4', stroke: C.STAHLRAND, 'stroke-width': 1.4 }) }));
  massH(s, 404, 474, 80, 'd', 100);
  massV(s, 100, 148, 498, 's', 474);
  txt(s, 439, 174, 'A = s · d', { ...mitte, ...fett, 'font-size': 17, fill: o.hervor ? C.V : C.GRAU });
  txt(s, 439, 200, 'projizierte', { ...mitte, 'font-size': 16, fill: C.GRAU });
  txt(s, 439, 220, 'Fläche', { ...mitte, 'font-size': 16, fill: C.GRAU });
  txt(s, 190, 240, `Laschendicke ${o.s}`, { ...mitte, fill: C.L, ...fett, 'font-size': 17 });
  return fertig(s, 270, o);
}

// ---------------- Biegung ----------------

/** Rechteck-Querschnitt mit Biegeachse x – x. breite/hoehe = Beschriftung waagrecht/senkrecht (h liegt in Kraftrichtung). */
function rechteck(s: SVGSVGElement, cx: number, cy: number, w: number, hh: number, o: { breite: string; hoehe: string; hervor?: boolean; unter?: string }) {
  s.append(el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, ...(o.hervor ? FLAECHE : STAHL) }));
  mittellinie(s, cx - w / 2 - 10, cy, cx + w / 2 + 16, cy);
  txt(s, cx + w / 2 + 22, cy + 6, 'x', { 'font-size': 16, fill: C.GRAU });
  // schmale Seite: Masszahl neben die Masslinie, sonst läuft sie über die Pfeile
  massH(s, cx - w / 2, cx + w / 2, cy - hh / 2 - 22, o.breite, cy - hh / 2, undefined, { aussen: w < 60 });
  if (hh < 60) {
    massV(s, cy - hh / 2, cy + hh / 2, cx - w / 2 - 22, '', cx - w / 2);
    txt(s, cx - w / 2 - 30, cy + 5, o.hoehe, { 'text-anchor': 'end', fill: C.L, 'font-size': MASS.schrift });
  } else massV(s, cy - hh / 2, cy + hh / 2, cx - w / 2 - 22, o.hoehe, cx - w / 2);
  txt(s, cx, cy + hh / 2 + 30, o.unter ?? 'Querschnitt', { ...mitte, 'font-size': 17, fill: o.hervor ? C.V : C.GRAU, ...(o.hervor ? fett : {}) });
}

/** Kragträger aus Flachstahl: eingespannt, Kraft am freien Ende, Querschnitt flach oder hochkant.
 *  Kompakt (Inhalt ≈ 500 breit), damit die Masszahlen am Handy ≥ 9 px bleiben. */
export function kragtraeger(o: Extra & { F: string; l: string; breite: string; hoehe: string; lage: 'flach' | 'hochkant'; zeigeMb?: boolean }) {
  const h = hoehe(290, o);
  const s = blatt(h, o.titel ?? 'Kragträger aus Flachstahl');
  const Y = 130, th = o.lage === 'flach' ? 14 : 44, XE = 66, XF = 280;
  // Wand
  s.append(el('rect', { x: 40, y: 54, width: 26, height: 150, fill: `url(#${s.getAttribute('data-mid')}hat)` }));
  line(s, XE, 54, XE, 204, { 'stroke-width': 2 });
  s.append(el('rect', { x: XE, y: Y - th / 2, width: XF + 14 - XE, height: th, ...STAHL }));
  kraft(s, XF, 24, XF, Y - th / 2 - 4, o.F, XF + 12, 50, { 'font-size': 18 });
  massH(s, XE, XF, Y + th / 2 + 48, o.l, Y + th / 2);
  if (o.zeigeMb) {
    s.append(el('circle', { cx: XE + 3, cy: Y, r: 6, fill: C.M }));
    txt(s, XE + 12, Y - th / 2 - 12, 'grösstes M_b = F · l', { fill: C.M, ...fett, 'font-size': 17 });
  }
  // Querschnitt rechts
  const [w, hh] = o.lage === 'flach' ? [110, 26] : [26, 110];
  rechteck(s, 450, Y, w, hh, { breite: o.breite, hoehe: o.hoehe, hervor: o.hervor, unter: o.hervor ? 'W = b · h² : 6' : o.lage === 'flach' ? 'Querschnitt flach' : 'Querschnitt hochkant' });
  return fertig(s, 290, o);
}

/** Achse auf zwei Lagern (Festlager A, Loslager B), runder Querschnitt.
 *  Kraft F in der Mitte oder bei pos (0 … 1 von A aus) mit den Teillängen a und b. */
export function achse(o: Extra & { F: string; l: string; d?: string; zeigeMb?: boolean; pos?: number; a?: string; b?: string }) {
  const h = hoehe(280, o);
  const s = blatt(h, o.titel ?? 'Achse auf zwei Lagern');
  // kompakt (Inhalt ≈ 500 breit), damit die Masszahlen am Handy ≥ 9 px bleiben. Ohne d: kein Querschnitt, längere Achse.
  const y = 116, XA = 76, XB = o.d ? 356 : 480, XM = XA + (o.pos ?? 0.5) * (XB - XA);
  boden(s, XA - 30, XA + 30, y + 52);
  drehbock(s, XA, y + 14, 38);
  boden(s, XB - 30, XB + 30, y + 52);
  drehbock(s, XB, y + 14, 28);
  [-11, 0, 11].forEach((d) => s.append(el('circle', { cx: XB + d, cy: y + 47, r: 4.5, fill: '#fff', stroke: '#555' })));
  s.append(el('rect', { x: XA - 30, y: y - 12, width: XB - XA + 60, height: 24, rx: 4, ...STAHL }));
  mittellinie(s, XA - 40, y, XB + 40, y);
  txt(s, XA - 42, y + 46, 'A', { ...fett, 'font-size': 17 });
  txt(s, XB + 34, y + 46, 'B', { ...fett, 'font-size': 17 });
  kraft(s, XM, 20, XM, y - 16, o.F, XM + 12, 46, { 'font-size': 18 });
  if (o.zeigeMb) {
    s.append(el('circle', { cx: XM, cy: y, r: 6, fill: C.M }));
    txt(s, XM + 10, y - 20, 'grösstes M_b', { fill: C.M, ...fett, 'font-size': 17 });
  }
  massH(s, XA, XM, y + 104, o.a ?? 'l : 2', y + 74, y + 14);
  massH(s, XM, XB, y + 104, o.b ?? 'l : 2', y + 14, y + 74);
  massH(s, XA, XB, y + 136, o.l, y + 74);
  if (o.d) querschnitt(s, 462, y, 44, { label: o.d, hervor: o.hervor, unter: o.hervor ? 'W = π · d³ : 32' : 'Querschnitt' });
  return fertig(s, 280, o);
}

/**
 * Achse oder Welle auf zwei Lagern mit zwei Kräften (Zahnräder, Hände an der Reckstange, Radlasten).
 * pos1/pos2 = Lage der Kräfte als Anteil von l. Masskette a, b, c unten, l darunter. Eigenes Motiv (Niveau-Check N6).
 */
export function achse2(o: Extra & { F1: string; F2: string; pos1: number; pos2: number; a: string; b: string; c: string; l: string; zeigeMb?: 1 | 2 | 'zwischen' }) {
  const h = hoehe(300, o);
  const s = blatt(h, o.titel ?? 'Achse mit zwei Kräften');
  const y = 130, XA = 96, XB = 500, X1 = XA + o.pos1 * (XB - XA), X2 = XA + o.pos2 * (XB - XA);
  boden(s, XA - 30, XA + 30, y + 52);
  drehbock(s, XA, y + 14, 38);
  boden(s, XB - 30, XB + 30, y + 52);
  drehbock(s, XB, y + 14, 28);
  [-11, 0, 11].forEach((d) => s.append(el('circle', { cx: XB + d, cy: y + 47, r: 4.5, fill: '#fff', stroke: '#555' })));
  s.append(el('rect', { x: XA - 30, y: y - 12, width: XB - XA + 60, height: 24, rx: 4, ...STAHL }));
  mittellinie(s, XA - 40, y, XB + 40, y);
  txt(s, XA - 46, y + 46, 'A', { ...fett, 'font-size': 17 });
  txt(s, XB + 34, y + 46, 'B', { ...fett, 'font-size': 17 });
  const eng = X2 - X1 < 110; // wenig Platz: F_1 links vom Pfeil anschreiben
  kraft(s, X1, 30, X1, y - 16, o.F1, X1 + (eng ? -10 : 10), 52, { 'font-size': 18, 'text-anchor': eng ? 'end' : 'start' });
  kraft(s, X2, 30, X2, y - 16, o.F2, X2 + 10, 52, { 'font-size': 18 });
  if (o.zeigeMb) {
    const xs = o.zeigeMb === 'zwischen' ? [X1, (X1 + X2) / 2, X2] : [o.zeigeMb === 1 ? X1 : X2];
    xs.forEach((x) => s.append(el('circle', { cx: x, cy: y, r: 6, fill: C.M })));
  }
  massH(s, XA, X1, y + 104, o.a, y + 74, y + 14);
  massH(s, X1, X2, y + 104, o.b, y + 14);
  massH(s, X2, XB, y + 104, o.c, y + 14, y + 74);
  massH(s, XA, XB, y + 140, o.l, y + 74);
  return fertig(s, 300, o);
}

// ---------------- Torsion ----------------

/** Welle auf Torsion: Torsionsmoment an beiden Enden (grün), Querschnitt voll oder als Rohr. */
export function welle(o: Extra & { d: string; Mt: string; rohr?: { ri: number }; antrieb?: string }) {
  const h = hoehe(250, o);
  const s = blatt(h, o.titel ?? (o.rohr ? 'Hohlwelle auf Torsion' : 'Welle auf Torsion'));
  // kompakt (Inhalt ≈ 480 breit), damit die Schrift am Handy ≥ 9 px bleibt
  const y = 120, X1 = 130, X2 = 330;
  s.append(el('rect', { x: X1, y: y - 16, width: X2 - X1, height: 32, rx: 3, ...STAHL }));
  if (o.rohr) {
    line(s, X1, y - 9, X2, y - 9, { stroke: C.STAHLRAND, 'stroke-dasharray': '6 4' });
    line(s, X1, y + 9, X2, y + 9, { stroke: C.STAHLRAND, 'stroke-dasharray': '6 4' });
  }
  mittellinie(s, X1 - 16, y, X2 + 16, y);
  moment(s, X1, y, 34, true);
  moment(s, X2, y, 34, false);
  txt(s, X1, y - 50, o.Mt, { ...mitte, fill: C.M, ...fett, 'font-size': 18 });
  txt(s, X2, y - 50, 'M_t', { ...mitte, fill: C.M, ...fett, 'font-size': 18 });
  if (o.antrieb) txt(s, (X1 + X2) / 2, y + 60, o.antrieb, { ...mitte, 'font-size': 17, fill: C.GRAU });
  querschnitt(s, 446, y, 46, { r: o.rohr ? o.rohr.ri * 46 : undefined, label: o.d, hervor: o.hervor, unter: o.hervor ? (o.rohr ? 'W_p der Hohlwelle' : 'W_p = π · d³ : 16') : 'Querschnitt' });
  return fertig(s, 250, o);
}

/** Zwei Wellenquerschnitte im Vergleich (kleiner und grosser Durchmesser). */
export function zweiWellen(o: Extra & { links: string; rechts: string; unterL?: string; unterR?: string }) {
  const h = hoehe(240, o);
  const s = blatt(h, o.titel ?? 'Zwei Wellen im Vergleich');
  querschnitt(s, 190, 116, 40, { label: o.links, unter: o.unterL ?? 'Welle 1' });
  querschnitt(s, 430, 116, 80, { label: o.rechts, hervor: o.hervor, unter: o.unterR ?? 'Welle 2' });
  return fertig(s, 240, o);
}
