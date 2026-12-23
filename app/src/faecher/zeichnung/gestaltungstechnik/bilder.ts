// Bilder zum Kapitel «Gestaltungstechnik» (13.12.2026). Eigene Zeichnungen im weissen Normstil.
// Jedes Motiv hat eine ungünstige und eine bessere Variante. Am Handy stehen A und B untereinander.
// Breite Linie = Körperkante, Schnittflächen schraffiert, Masse blau, Kräfte magenta, Momente grün.
// Im Lösungsbild markiert Orange die Schwachstelle, Grün die gute Lösung.
import { C, blatt, el, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
/** Zeichenfläche eines Feldes: Blatt s und Gruppe g (Feld 640 × PH, Spalte x < 90 für Buchstabe und Urteil). */
export interface Z { s: S; g: SVGGElement }
export type Motiv = (z: Z, gut: boolean, zeigen: boolean) => void;

export const PH = 205;
const FS = 20;
const ROT = '#b3261e';
const mitte: A = { 'text-anchor': 'middle' };
const ende: A = { 'text-anchor': 'end' };

const add = <E extends Element>(z: Z, e: E): E => { z.g.append(e); return e; };
function schraffur(s: S): string {
  const id = `${s.getAttribute('data-mid')}gh`;
  if (!s.querySelector(`#${id}`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
      el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  }
  return `url(#${id})`;
}
/** Drehteil in der Ansicht: an jedem Absatz und jeder Nutwand eine breite Volllinie über den ganzen Durchmesser. [x, y oben, y unten] */
const kanten = (z: Z, ks: [number, number, number][]) => ks.forEach(([x, a, b]) => P(z, `M${x},${a} L${x},${b}`));
const mid = (s: S) => s.getAttribute('data-mid');
/** Körperkante (breit). */
const P = (z: Z, d: string, o: A = {}) => add(z, el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round', ...o }));
/** Ansicht: weiss gefüllt. */
const W = (z: Z, d: string, o: A = {}) => P(z, d, { fill: '#fff', ...o });
/** Schnittfläche: schraffiert. */
const H = (z: Z, d: string, o: A = {}) => P(z, d, { fill: schraffur(z.s), ...o });
/** Schmale Linie. */
const L = (z: Z, x1: number, y1: number, x2: number, y2: number, o: A = {}) => add(z, el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1.2, ...o }));
const ML = (z: Z, x1: number, y1: number, x2: number, y2: number) => L(z, x1, y1, x2, y2, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
function T(z: Z, x: number, y: number, t: string, o: A = {}) {
  if (t.includes('_')) return txt(z.g as unknown as S, x, y, t, { 'font-size': FS, fill: C.INK, ...o }); // Index, z. B. L_k
  const e = el('text', { x, y, 'font-size': FS, fill: C.INK, ...o });
  e.textContent = t;
  return add(z, e);
}
const grau = (o: A = {}): A => ({ fill: C.GRAU, 'font-size': 19, ...o });
/** Pfeil mit Spitze aus dem Blatt (F magenta, L blau, V orange, M grün). */
function pf(z: Z, x1: number, y1: number, x2: number, y2: number, art: 'F' | 'L' | 'V' | 'M' = 'F', w = 3) {
  const farbe = { F: C.F, L: C.L, V: C.V, M: C.M }[art];
  return L(z, x1, y1, x2, y2, { stroke: farbe, 'stroke-width': w, 'marker-end': `url(#${mid(z.s)}${art})` });
}
/** Masslinie mit Masspfeilen (blau beschriftet). */
function mass(z: Z, x1: number, y1: number, x2: number, y2: number, t: string, tx: number, ty: number, o: A = {}) {
  L(z, x1, y1, x2, y2, { 'marker-start': `url(#${mid(z.s)}D)`, 'marker-end': `url(#${mid(z.s)}D)` });
  T(z, tx, ty, t, { fill: C.L, 'font-weight': 600, ...o });
}
/** Schwachstelle (orange, gestrichelter Kreis) oder gute Stelle (grün). */
function kreis(z: Z, x: number, y: number, r: number, gut = false) {
  add(z, el('circle', { cx: x, cy: y, r, fill: 'none', stroke: gut ? C.M : C.V, 'stroke-width': 3, 'stroke-dasharray': gut ? '' : '7 4' }));
}
const hinweis = (z: Z, x: number, y: number, t: string, gut: boolean, o: A = {}) => T(z, x, y, t, { fill: gut ? C.M : C.V, 'font-weight': 700, ...o });
/** Riss als Zickzack (orange). */
const riss = (z: Z, d: string) => P(z, d, { stroke: C.V, 'stroke-width': 3 });

// ------------------------------------------------------------------ Felder
function feld(s: S, y0: number, m: Motiv, gut: boolean, zeigen: boolean, buchst?: string, urteil?: boolean) {
  const g = el('g', { transform: `translate(0,${y0})` });
  s.append(g);
  const z: Z = { s, g };
  if (buchst) {
    add(z, el('rect', { x: 14, y: 14, width: 48, height: 44, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    T(z, 38, 45, buchst, { ...mitte, 'font-size': 28, 'font-weight': 700 });
  }
  if (urteil) {
    T(z, 38, 108, gut ? '✓' : '✗', { ...mitte, 'font-size': 38, 'font-weight': 700, fill: gut ? C.M : ROT });
    T(z, 42, 136, gut ? 'gut' : 'schlecht', { ...mitte, 'font-size': 19, 'font-weight': 700, fill: gut ? C.M : ROT });
  }
  m(z, gut, zeigen);
}
/** Zwei Varianten untereinander: A oben, B unten. gutOben = die bessere Variante steht bei A. */
export function vergleich(m: Motiv, gutOben: boolean, loes = false, titel = 'Gestaltung vergleichen'): S {
  const s = blatt(2 * PH + 8, titel);
  feld(s, 0, m, gutOben, loes, 'A', loes);
  s.append(el('line', { x1: 10, y1: PH + 4, x2: 630, y2: PH + 4, stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '8 6' }));
  feld(s, PH + 8, m, !gutOben, loes, 'B', loes);
  return s;
}
/** Eine Variante allein (meist die ungünstige). */
export function einzeln(m: Motiv, gut = false, zeigen = false, titel = 'Bauteil beurteilen'): S {
  const s = blatt(PH, titel);
  feld(s, 0, m, gut, zeigen);
  return s;
}
/** Lösungsbild: ungünstig oben, besser unten, mit Markierungen. */
export const loesung = (m: Motiv) => vergleich(m, false, true, 'Lösung: ungünstig und besser');

// ================================================================== Gussgerecht
const wanddicke: Motiv = (z, gut, zeigen) => {
  if (!gut) {
    H(z, 'M150,40 L168,40 L168,118 L432,118 L432,40 L450,40 L450,178 L150,178 Z');
    if (zeigen) {
      add(z, el('ellipse', { cx: 300, cy: 150, rx: 14, ry: 8, fill: C.INK }));
      kreis(z, 300, 150, 26);
      hinweis(z, 300, 100, 'Lunker (dicke Stelle)', false, mitte);
    }
  } else {
    H(z, 'M150,40 L172,40 L172,128 Q172,150 194,150 L406,150 Q428,150 428,128 L428,40 L450,40 L450,150 Q450,172 428,172 L172,172 Q150,172 150,150 Z');
    if (zeigen) hinweis(z, 300, 105, 'überall gleich dick', true, mitte);
  }
};
const ecken: Motiv = (z, gut, zeigen) => {
  if (!gut) {
    H(z, 'M140,30 L180,30 L180,135 L560,135 L560,175 L140,175 Z');
    if (zeigen) { riss(z, 'M180,135 L190,143 L185,149 L196,158'); kreis(z, 182, 137, 24); hinweis(z, 225, 115, 'scharfe Ecke: Riss', false); }
  } else {
    H(z, 'M140,30 L180,30 L180,105 Q180,135 210,135 L560,135 L560,175 L172,175 Q140,175 140,143 Z');
    if (zeigen) hinweis(z, 230, 115, 'Rundungen', true);
  }
};
const formschraege: Motiv = (z, gut, zeigen) => {
  ML(z, 110, 160, 610, 160);
  T(z, 610, 190, 'Teilungsebene', grau(ende));
  pf(z, 520, 140, 520, 55, 'L');
  T(z, 532, 100, 'Form ab-', { fill: C.L, 'font-size': 19 }); T(z, 532, 122, 'heben', { fill: C.L, 'font-size': 19 });
  W(z, gut ? 'M200,160 L440,160 L422,60 L218,60 Z' : 'M200,160 L440,160 L440,60 L200,60 Z');
  if (zeigen) hinweis(z, 320, 118, gut ? 'Formschräge' : 'senkrechte Wand', gut, mitte);
  if (zeigen && !gut) { kreis(z, 200, 110, 20); kreis(z, 440, 110, 20); }
};
const knoten: Motiv = (z, gut, zeigen) => {
  const fill = { fill: '#e3e8ee' };
  if (!gut) {
    P(z, 'M120,92 L328,92 L328,25 L352,25 L352,92 L560,92 L560,116 L352,116 L352,185 L328,185 L328,116 L120,116 Z', fill);
    if (zeigen) { add(z, el('circle', { cx: 340, cy: 104, r: 6, fill: C.INK })); kreis(z, 340, 104, 30); hinweis(z, 372, 62, 'Werkstoffanhäufung', false); }
  } else {
    P(z, 'M120,92 L250,92 L250,25 L274,25 L274,92 L560,92 L560,116 L414,116 L414,185 L390,185 L390,116 L120,116 Z', fill);
    if (zeigen) { kreis(z, 262, 104, 20, true); kreis(z, 402, 104, 20, true); hinweis(z, 300, 165, 'Rippen versetzt', true, mitte); }
  }
  T(z, 600, 190, 'Draufsicht Rippen', grau(ende));
};
const arbeitsleisten: Motiv = (z, gut, zeigen) => {
  T(z, 600, 40, 'blau = bearbeitet', { ...ende, fill: C.L, 'font-size': 19 });
  if (!gut) {
    W(z, 'M140,60 L560,60 L560,172 L140,172 Z');
    L(z, 140, 172, 560, 172, { stroke: C.L, 'stroke-width': 6 });
    if (zeigen) hinweis(z, 350, 125, 'ganze Fläche bearbeiten', false, mitte);
  } else {
    W(z, 'M140,60 L560,60 L560,155 L520,155 L520,174 L460,174 L460,155 L240,155 L240,174 L180,174 L180,155 L140,155 Z');
    L(z, 180, 174, 240, 174, { stroke: C.L, 'stroke-width': 6 });
    L(z, 460, 174, 520, 174, { stroke: C.L, 'stroke-width': 6 });
    if (zeigen) hinweis(z, 350, 120, 'nur Leisten bearbeiten', true, mitte);
  }
};

// ================================================================== Umformgerecht
const biegeradius: Motiv = (z, gut, zeigen) => {
  if (!gut) {
    H(z, 'M150,40 L164,40 L164,150 L540,150 L540,164 L150,164 Z');
    if (zeigen) { riss(z, 'M150,164 L158,158 L153,152 L161,146'); kreis(z, 152, 160, 22); hinweis(z, 200, 128, 'zu kleiner Radius: Riss', false); }
  } else {
    H(z, 'M150,40 L164,40 L164,120 A30,30 0 0 0 194,150 L540,150 L540,164 L194,164 A44,44 0 0 1 150,120 Z');
    if (zeigen) hinweis(z, 220, 128, 'Radius ≥ Mindestbiegeradius', true);
  }
  T(z, 600, 190, 'Blechwinkel im Schnitt', grau(ende));
};
const bohrungBiege: Motiv = (z, gut, zeigen) => {
  add(z, el('rect', { x: 316, y: 40, width: 28, height: 130, fill: '#e8edf3' }));
  W(z, 'M130,40 L590,40 L590,170 L130,170 Z', { fill: 'none' });
  ML(z, 330, 32, 330, 180);
  T(z, 330, 26, 'Biegelinie', grau(mitte));
  const x = gut ? 460 : 356;
  if (!gut && zeigen) add(z, el('ellipse', { cx: x, cy: 105, rx: 18, ry: 13, fill: 'none', stroke: C.V, 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }));
  add(z, el('circle', { cx: x, cy: 105, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  ML(z, x - 24, 105, x + 24, 105); ML(z, x, 81, x, 129);
  T(z, 600, 196, 'Blech flach (Abwicklung)', grau(ende));
  if (zeigen) {
    if (gut) { mass(z, 344, 140, x - 14, 140, 'Abstand', (344 + x - 14) / 2, 132, { ...mitte, 'font-size': 19 }); }
    else hinweis(z, 400, 75, 'Loch verzieht sich', false);
  }
};
const walzrichtung: Motiv = (z, gut, zeigen) => {
  W(z, 'M140,50 L580,50 L580,170 L140,170 Z');
  for (const y of [66, 82, 98, 140, 156]) L(z, 150, y, 570, y, { stroke: '#b9c3ce' });
  T(z, 140, 36, 'Walzrichtung', { fill: C.L, 'font-size': 19 });
  pf(z, 270, 30, 340, 30, 'L', 2.5);
  if (!gut) { ML(z, 120, 118, 600, 118); T(z, 570, 112, 'Biegelinie', grau(ende)); }
  else { ML(z, 400, 44, 400, 182); T(z, 412, 128, 'Biegelinie', grau()); }
  if (zeigen) hinweis(z, 590, 195, gut ? 'quer zur Walzrichtung' : 'längs: Rissgefahr', gut, ende);
};
const faserverlauf: Motiv = (z, gut, zeigen) => {
  W(z, 'M160,40 L260,40 L260,85 L570,85 L570,135 L260,135 L260,180 L160,180 Z');
  const f = { stroke: C.GRAU, 'stroke-width': 1.3 };
  if (!gut) {
    for (const y of [52, 67, 82, 96, 110, 124, 138, 153, 168]) L(z, 162, y, y > 88 && y < 132 ? 568 : 258, y, f);
    if (zeigen) { kreis(z, 260, 85, 16); kreis(z, 260, 135, 16); hinweis(z, 300, 62, 'Fasern angeschnitten', false); }
  } else {
    [92, 101, 110, 119, 128].forEach((y, i) => {
      const yy = 50 + i * 30;
      P(z, `M568,${y} L275,${y} C235,${y} 215,${yy} 163,${yy}`, f);
    });
    if (zeigen) hinweis(z, 300, 62, 'Fasern folgen der Form', true);
  }
  T(z, 600, 196, gut ? 'Kopf angestaucht' : 'Kopf gedreht', grau(ende));
};

// ================================================================== Spanend
const freistich: Motiv = (z, gut, zeigen) => {
  ML(z, 110, 178, 600, 178);
  P(z, gut ? 'M120,178 L120,50 L300,50 L300,118 Q300,124 306,124 L318,124 Q322,124 325,117 L328,110 L580,110 L580,178'
    : 'M120,178 L120,50 L300,50 L300,110 L580,110 L580,178');
  kanten(z, gut ? [[300, 50, 178], [328, 110, 178]] : [[300, 50, 178]]);
  add(z, el('rect', { x: 304, y: 22, width: 88, height: 86, rx: 9, fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 }));
  T(z, 400, 40, 'Schleifscheibe', grau());
  T(z, 440, 104, 'geschliffen', { fill: C.L, 'font-size': 19 });
  L(z, 392, 110, 580, 110, { stroke: C.L, 'stroke-width': 5 });
  if (zeigen) {
    if (gut) { kreis(z, 313, 117, 16, true); hinweis(z, 340, 150, 'Scheibe läuft aus', true); }
    else { kreis(z, 302, 108, 16); hinweis(z, 340, 150, 'Ecke nicht schleifbar', false); }
  }
};
const gewindeauslauf: Motiv = (z, gut, zeigen) => {
  ML(z, 105, 105, 605, 105);
  if (!gut) {
    P(z, 'M120,45 L280,45 L280,70 L572,70 L580,78 L580,132 L572,140 L280,140 L280,165 L120,165 Z');
    L(z, 282, 78, 574, 78); L(z, 282, 132, 574, 132);
    kanten(z, [[280, 45, 165], [572, 70, 140]]);
    if (zeigen) { kreis(z, 284, 74, 15); hinweis(z, 320, 40, 'kein Gewindeauslauf', false); }
  } else {
    P(z, 'M120,45 L280,45 L280,82 L306,82 L312,70 L572,70 L580,78 L580,132 L572,140 L312,140 L306,128 L280,128 L280,165 L120,165 Z');
    L(z, 312, 78, 574, 78); L(z, 312, 132, 574, 132);
    kanten(z, [[280, 45, 165], [306, 82, 128], [312, 70, 140], [572, 70, 140]]);
    if (zeigen) { kreis(z, 296, 82, 15, true); hinweis(z, 320, 40, 'Gewindefreistich', true); }
  }
  T(z, 600, 196, 'Gewindezapfen', grau(ende));
};
/** Bohrung mit 120°-Spitze, von oben (yo) bis Grund yg, Breite 30 bei x. */
function bohrung(z: Z, x: number, yoL: number, yoR: number, yg: number, spitze = true) {
  const t = spitze ? 8.7 : 0;
  P(z, `M${x - 15},${yoL} L${x - 15},${yg} L${x},${yg + t} L${x + 15},${yg} L${x + 15},${yoR} Z`, { fill: '#fff', stroke: 'none' });
  P(z, `M${x - 15},${yoL} L${x - 15},${yg} L${x},${yg + t} L${x + 15},${yg} L${x + 15},${yoR}`);
  // Bohrungskante an der Öffnung (sonst deckt die weisse Fläche die halbe Umrisslinie: schmal) und am Übergang zur Spitze (TB S. 74)
  P(z, `M${x - 15},${yoL} L${x + 15},${yoR}`);
  if (spitze) P(z, `M${x - 15},${yg} L${x + 15},${yg}`);
}
const bohreransatz: Motiv = (z, gut, zeigen) => {
  const yS = (x: number) => 130 - ((x - 140) * 70) / 420;
  if (!gut) { H(z, 'M140,178 L560,178 L560,60 L140,130 Z'); bohrung(z, 330, yS(315), yS(345), 150); }
  else { H(z, `M140,178 L560,178 L560,60 L360,${yS(360)} L360,110 L300,110 L300,${yS(300)} L140,130 Z`); bohrung(z, 330, 110, 110, 150); }
  P(z, 'M315,10 L345,10 L345,62 L330,71 L315,62 Z', { fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 });
  T(z, 300, 34, 'Bohrer', grau(ende));
  ML(z, 330, 80, 330, 172);
  if (zeigen) hinweis(z, 372, 40, gut ? 'ebene Ansatzfläche' : 'schräg: Bohrer verläuft', gut);
};
const bohraustritt: Motiv = (z, gut, zeigen) => {
  const yU = (x: number) => 110 + ((x - 140) * 65) / 420;
  if (!gut) { H(z, 'M140,40 L560,40 L560,175 L140,110 Z'); P(z, `M315,40 L315,${yU(315)} L345,${yU(345)} L345,40 Z`, { fill: '#fff', stroke: 'none' }); P(z, `M315,40 L315,${yU(315)} M345,40 L345,${yU(345)} M315,40 L345,40 M315,${yU(315)} L345,${yU(345)}`); }
  else { H(z, `M140,40 L560,40 L560,175 L360,${yU(360)} L360,128 L300,128 L300,${yU(300)} L140,110 Z`); P(z, 'M315,40 L315,128 L345,128 L345,40 Z', { fill: '#fff', stroke: 'none' }); P(z, 'M315,40 L315,128 M345,40 L345,128 M315,40 L345,40 M315,128 L345,128'); }
  ML(z, 330, 18, 330, 190);
  T(z, 150, 30, 'Bohrung', grau());
  if (zeigen) hinweis(z, 600, 28, gut ? 'Austritt eben' : 'Austritt schräg', gut, ende);
  if (zeigen && !gut) kreis(z, 345, yU(345), 18);
};
const sackloch: Motiv = (z, gut, zeigen) => {
  H(z, 'M140,40 L560,40 L560,178 L140,178 Z');
  bohrung(z, 325, 40, 40, 130, gut);
  ML(z, 325, 25, 325, 170);
  if (zeigen) {
    hinweis(z, 625, 28, gut ? 'Spitze wie der Bohrer (118°)' : 'flacher Grund: Sonderwerkzeug', gut, ende);
    if (!gut) kreis(z, 325, 130, 22);
  }
};
const sackgewinde: Motiv = (z, gut, zeigen) => {
  H(z, 'M140,40 L560,40 L560,178 L140,178 Z');
  const yt = gut ? 108 : 140, yb = gut ? 148 : 140;
  P(z, `M305,40 L305,${yb} L325,${yb + 11.5} L345,${yb} L345,40 Z`, { fill: '#fff', stroke: 'none' });
  P(z, `M305,40 L305,${yb} L325,${yb + 11.5} L345,${yb} L345,40`);
  L(z, 298, 40, 298, yt); L(z, 352, 40, 352, yt);
  P(z, `M298,${yt} L352,${yt}`);
  P(z, `M305,40 L345,40 M305,${yb} L345,${yb}`); // Bohrungskante an der Öffnung und am Übergang zur Spitze (TB S. 74)
  ML(z, 325, 25, 325, 175);
  T(z, 150, 30, 'Innengewinde im Sackloch', grau());
  if (zeigen) { hinweis(z, 625, 30, gut ? 'Bohrung tiefer' : 'Gewinde bis Grund', gut, ende); if (!gut) kreis(z, 325, 140, 22); }
};
const innenecke: Motiv = (z, gut, zeigen) => {
  W(z, 'M130,20 L590,20 L590,188 L130,188 Z');
  add(z, el('rect', { x: 220, y: 48, width: 280, height: 100, rx: gut ? 30 : 0, fill: '#e8edf3', stroke: C.INK, 'stroke-width': 2.4 }));
  add(z, el('circle', { cx: 250, cy: 78, r: 30, fill: 'none', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
  T(z, 290, 84, 'Fräser', { fill: C.L, 'font-size': 19 });
  T(z, 360, 128, 'Tasche', grau(mitte));
  if (zeigen) { hinweis(z, 360, 176, gut ? 'Eckradius ≥ Fräserradius' : 'Ecke bleibt stehen', gut, mitte); if (!gut) kreis(z, 224, 52, 16); }
};
const zentrier: Motiv = (z, gut, zeigen) => {
  ML(z, 105, 105, 600, 105);
  W(z, 'M190,70 L450,70 L450,140 L190,140 Z');
  const sp = gut ? 14 : 0;
  P(z, `M120,88 L120,122 L${190 + sp},105 Z`, { fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 });
  P(z, `M520,88 L520,122 L${450 - sp},105 Z`, { fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 });
  if (gut) {
    for (const [a, b] of [[190, 206], [450, 434]]) P(z, `M${a},93 L${b},105 L${a},117`, { stroke: C.INK, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' });
  }
  T(z, 120, 70, 'Spitze', grau());
  T(z, 520, 70, 'Spitze', grau());
  if (zeigen) { hinweis(z, 320, 180, gut ? 'Zentrierbohrungen: sicher gespannt' : 'keine Zentrierbohrung: hält nicht', gut, mitte); if (!gut) { kreis(z, 190, 105, 16); kreis(z, 450, 105, 16); } }
};
const gleicheFreistiche: Motiv = (z, gut, zeigen) => {
  ML(z, 110, 172, 600, 172);
  P(z, 'M120,172 L120,40 L220,40 L220,76 L230,76 L236,70 L340,70 L340,106 L350,106 L356,100 L460,100 L460,136 L470,136 L476,130 L580,130 L580,172');
  kanten(z, [[220, 40, 172], [236, 70, 172], [340, 70, 172], [356, 100, 172], [460, 100, 172], [476, 130, 172]]);
  const r = gut ? ['R 1', 'R 1', 'R 1'] : ['R 0,4', 'R 1', 'R 1,6'];
  [[226, 60], [346, 90], [466, 120]].forEach(([x, y], i) => T(z, x, y, `Freistich ${r[i]}`, { fill: C.L, 'font-size': 19, 'font-weight': 600 }));
  if (zeigen) hinweis(z, 140, 198, gut ? 'ein Werkzeug für alle Freistiche' : 'drei verschiedene Werkzeuge', gut);
};
const gleicheHoehe: Motiv = (z, gut, zeigen) => {
  const yr = gut ? 50 : 74;
  W(z, `M140,178 L560,178 L560,110 L480,110 L480,${yr} L400,${yr} L400,110 L240,110 L240,50 L160,50 L160,110 L140,110 Z`);
  L(z, 160, 50, 240, 50, { stroke: C.L, 'stroke-width': 6 });
  L(z, 400, yr, 480, yr, { stroke: C.L, 'stroke-width': 6 });
  T(z, 320, 96, 'blau = bearbeitet', { ...mitte, fill: C.L, 'font-size': 19 });
  add(z, el('rect', { x: 150, y: 14, width: 340, height: 22, rx: 5, fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 }));
  T(z, 500, 32, 'Fräser', grau());
  if (zeigen) hinweis(z, 350, 152, gut ? 'gleiche Höhe: ein Durchgang' : 'zwei Höhen: zwei Durchgänge', gut, mitte);
};

// ================================================================== Kerbwirkung und Kraftfluss
const absatzRadius: Motiv = (z, gut, zeigen) => {
  W(z, gut ? 'M150,35 L330,35 L330,41 A24,24 0 0 0 354,65 L590,65 L590,135 L354,135 A24,24 0 0 0 330,159 L330,165 L150,165 Z'
    : 'M150,35 L330,35 L330,65 L590,65 L590,135 L330,135 L330,165 L150,165 Z');
  pf(z, 148, 100, 104, 100, 'F'); pf(z, 592, 100, 632, 100, 'F');
  T(z, 112, 88, 'F', { fill: C.F, 'font-weight': 700 }); T(z, 606, 88, 'F', { fill: C.F, 'font-weight': 700 });
  if (zeigen) {
    const ein = [50, 75, 100, 125, 150], aus = [78, 89, 100, 111, 122];
    ein.forEach((y, i) => {
      const d = gut ? `M160,${y} L285,${y} C345,${y} 345,${aus[i]} 410,${aus[i]} L580,${aus[i]}` : `M160,${y} L318,${y} C334,${y} 334,${aus[i]} 350,${aus[i]} L580,${aus[i]}`;
      P(z, d, { stroke: C.F, 'stroke-width': 1.4 });
    });
    if (gut) hinweis(z, 360, 52, 'Kraftlinien laufen weich um', true);
    else { kreis(z, 330, 65, 15); kreis(z, 330, 135, 15); hinweis(z, 360, 52, 'Spannungsspitze', false); }
  }
};
const entlastungskerbe: Motiv = (z, gut, zeigen) => {
  ML(z, 110, 178, 600, 178);
  P(z, gut ? 'M120,178 L120,55 L282,55 A16,16 0 0 0 314,55 L330,55 L330,115 L580,115 L580,178' : 'M120,178 L120,55 L330,55 L330,115 L580,115 L580,178');
  kanten(z, gut ? [[282, 55, 178], [314, 55, 178], [330, 55, 178]] : [[330, 55, 178]]);
  T(z, 600, 196, 'Wellenabsatz, obere Hälfte', grau(ende));
  if (zeigen) {
    if (gut) { kreis(z, 298, 60, 20, true); hinweis(z, 345, 50, 'Entlastungskerbe', true); }
    else { kreis(z, 330, 115, 16); hinweis(z, 360, 95, 'Kraftlinien gedrängt', false); }
  }
};
const ringOrt: Motiv = (z, gut, zeigen) => {
  ML(z, 115, 105, 590, 105);
  const x = gut ? 200 : 350, a = x - 4, b = x + 4;
  W(z, `M130,85 L${a},85 L${a},91 L${b},91 L${b},85 L570,85 L570,125 L${b},125 L${b},119 L${a},119 L${a},125 L130,125 Z`);
  kanten(z, [[a, 85, 125], [b, 85, 125]]);
  for (const x of [160, 540]) P(z, `M${x},125 L${x - 13},148 L${x + 13},148 Z`, { fill: '#d5dbe3' });
  pf(z, 350, 22, 350, 82, 'F');
  T(z, 362, 40, 'F', { fill: C.F, 'font-weight': 700 });
  T(z, x + 12, 78, 'Nut', { fill: C.L, 'font-size': 19, 'font-weight': 600 });
  if (zeigen) {
    P(z, 'M160,155 L350,192 L540,155 Z', { fill: '#e3f1e6', stroke: C.M, 'stroke-width': 2 });
    T(z, 560, 186, 'M', { fill: C.M, 'font-weight': 700 });
    kreis(z, x, 105, 22, gut);
    hinweis(z, 430, 40, gut ? 'Nut wo M klein ist' : 'Nut bei M max', gut);
  }
};
const rippe: Motiv = (z, gut, zeigen) => {
  H(z, 'M110,18 L130,18 L130,192 L110,192 Z');
  W(z, 'M130,60 L520,60 L520,80 L130,80 Z');
  if (gut) W(z, 'M130,80 L470,80 L130,175 Z');
  pf(z, 500, 14, 500, 57, 'F');
  T(z, 512, 32, 'F', { fill: C.F, 'font-weight': 700 });
  if (zeigen) {
    if (gut) { P(z, 'M500,70 L300,70 L140,160', { stroke: C.F, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }); hinweis(z, 330, 190, 'kurzer, direkter Kraftfluss', true); }
    else { P(z, 'M130,70 Q330,78 520,118', { stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '6 4' }); kreis(z, 132, 72, 18); hinweis(z, 260, 150, 'grosses Biegemoment an der Wand', false); }
  }
};

// ================================================================== Maschinenelemente
const lagerKehle: Motiv = (z, gut, zeigen) => {
  const r = gut ? 8 : 24, dx = gut ? 0 : 12; // dx = 12: Ringkante liegt auf der Rundung auf
  P(z, `M120,60 L300,60 L300,${120 - r} A${r},${r} 0 0 0 ${300 + r},120 L600,120`);
  H(z, `M${312 + dx},120 A12,12 0 0 1 ${300 + dx},108 L${300 + dx},70 L${420 + dx},70 L${420 + dx},120 Z`);
  T(z, 200, 110, 'Welle', grau(mitte));
  T(z, 430 + dx, 98, 'Innenring', grau());
  T(z, 600, 160, 'Einzelheit (vergrössert)', grau(ende));
  if (zeigen) {
    if (gut) hinweis(z, 130, 40, 'Rundung kleiner als die Ringkante', true);
    else { kreis(z, 306, 104, 24); hinweis(z, 130, 40, 'Ring liegt nicht an der Schulter', false); }
  }
};
const rwdr: Motiv = (z, gut, zeigen) => {
  H(z, 'M120,20 L600,20 L600,60 L120,60 Z');
  P(z, 'M360,60 L420,60 L420,100 L400,128 L388,128 L380,100 L360,100 Z', { fill: '#3c4650', 'stroke-width': 1.5 });
  T(z, 440, 92, 'Dichtlippe', grau());
  W(z, gut ? 'M110,200 L110,120 L310,120 L332,129 L332,200' : 'M110,200 L110,120 L332,120 L332,200', { fill: '#fff' });
  if (gut) kanten(z, [[310, 120, 200]]);
  T(z, 150, 165, 'Welle', grau());
  pf(z, 200, 140, 280, 140, 'L', 2.5);
  if (zeigen) { hinweis(z, 625, 172, gut ? 'Einführschräge 15° bis 30°' : 'scharfe Kante verletzt Lippe', gut, ende); kreis(z, 330, 122, 16, gut); }
};
/** Massstäblich mit d = 16 (NA Fig. 248/1, Fall I und IV): kurz L_k = 30 (1,9d), mit Hülse L_k = 80 (5d), zurückversetzt L_k = 104 (6,5d).
 * gewGut = Beginn des Gewindes bei der guten Lösung: 126 = zurückversetzt (Fall IV), 102 = an der Trennfuge. */
const klemm = (gewGut: number): Motiv => (z, gut, zeigen) => {
  const ku = gut ? 22 : 72, gew = gut ? gewGut : 102; // Kopfunterkante, erster tragender Gewindegang
  H(z, 'M150,102 L520,102 L520,180 L150,180 Z');
  H(z, 'M150,72 L520,72 L520,102 L150,102 Z');
  if (gut) H(z, 'M302,22 L358,22 L358,72 L302,72 Z');
  // Durchgangsloch mit Spiel bis zum Gewinde, darunter Gewindeloch mit Bohrspitze
  P(z, `M319,${ku} L341,${ku} L341,${gew} L319,${gew} Z`, { fill: '#fff' });
  P(z, 'M323.5,150 L323.5,168 L330,172 L336.5,168 L336.5,150 Z', { fill: '#fff', 'stroke-width': 1.8 });
  L(z, 322, gew, 322, 165); L(z, 338, gew, 338, 165);
  W(z, `M322,${ku} L338,${ku} L338,157 L335.5,160 L324.5,160 L322,157 Z`); // Schraube M mit d = 16
  P(z, `M322,${ku + 7} L338,${ku + 7} M322,157 L338,157`, { 'stroke-width': 1.8 });
  L(z, 324.6, ku + 7, 324.6, 159); L(z, 335.4, ku + 7, 335.4, 159);
  W(z, `M316,${ku - 16} L344,${ku - 16} L344,${ku} L316,${ku} Z`);
  if (gew > 102) P(z, 'M319,102 L322,102 M338,102 L341,102', { 'stroke-width': 1.6 });
  mass(z, 548, ku, 548, gew, 'L_k', 560, (ku + gew) / 2 + 7, { 'font-size': 20 });
  L(z, gut ? 362 : 524, ku, 556, ku, { stroke: C.L }); L(z, gew > 102 ? 343 : 524, gew, 556, gew, { stroke: C.L });
  if (gut) T(z, 290, 50, 'Hülse', grau(ende));
  if (zeigen) hinweis(z, 625, 197, gut ? 'L_k ≥ 5d: sitzt sicher' : 'L_k < 2d: lockert sich', gut, ende);
};
const klemmlaenge = klemm(126);
/** Klemmlänge = Hülse + Deckel, wie in Klausur gtk5 gerechnet. */
export const klemmHuelse = klemm(102);

// ================================================================== Fügen
const nahtUebergang: Motiv = (z, gut, zeigen) => {
  if (!gut) { H(z, 'M150,70 L330,70 L330,140 L150,140 Z'); H(z, 'M346,90 L560,90 L560,120 L346,120 Z'); P(z, 'M326,70 L350,90 L346,120 L330,140 Z', { fill: C.INK }); }
  else { H(z, 'M150,70 L250,70 L326,90 L326,120 L250,140 L150,140 Z'); H(z, 'M350,90 L560,90 L560,120 L350,120 Z'); P(z, 'M322,90 L354,90 L346,120 L330,120 Z', { fill: C.INK }); }
  pf(z, 148, 105, 104, 105, 'F'); pf(z, 562, 105, 606, 105, 'F');
  T(z, 112, 92, 'F', { fill: C.F, 'font-weight': 700 }); T(z, 590, 92, 'F', { fill: C.F, 'font-weight': 700 });
  T(z, 600, 190, 'Stumpfstoss, Naht schwarz', grau(ende));
  if (zeigen) { hinweis(z, 625, 50, gut ? 'Naht im gleichen Querschnitt' : 'Naht am Querschnittssprung', gut, ende); kreis(z, 338, 105, 30, gut); }
};
const nahtKreuzung: Motiv = (z, gut, zeigen) => {
  H(z, 'M140,150 L560,150 L560,168 L140,168 Z');
  H(z, 'M330,20 L348,20 L348,150 L330,150 Z');
  P(z, 'M318,150 L330,150 L330,138 Z', { fill: C.INK });
  if (!gut) { W(z, 'M348,40 L348,150 L470,150 Z'); L(z, 351, 40, 351, 147, { 'stroke-width': 5 }); L(z, 351, 147, 470, 147, { 'stroke-width': 5 }); }
  else {
    P(z, 'M348,138 L348,150 L360,150 Z', { fill: C.INK });
    W(z, 'M348,40 L348,122 L376,150 L470,150 Z');
    L(z, 351, 40, 351, 120, { 'stroke-width': 5 }); L(z, 378, 147, 470, 147, { 'stroke-width': 5 });
  }
  T(z, 600, 196, 'Steg, Gurt und Rippe', grau(ende));
  if (zeigen) { kreis(z, 352, 146, 22, gut); hinweis(z, 625, 30, gut ? 'Freischnitt: Nähte getrennt' : 'Nähte treffen sich', gut, ende); }
};
const zugaenglich: Motiv = (z, gut, zeigen) => {
  H(z, 'M140,150 L580,150 L580,168 L140,168 Z');
  if (!gut) {
    H(z, 'M300,150 L572,23 L580,40 L336,150 Z');
    L(z, 610, 132, 420, 132, { stroke: '#9aa5b1', 'stroke-width': 12, 'stroke-linecap': 'round' });
  } else {
    H(z, 'M300,30 L318,30 L318,150 L300,150 Z');
    L(z, 470, 30, 345, 128, { stroke: '#9aa5b1', 'stroke-width': 12, 'stroke-linecap': 'round' });
  }
  T(z, 600, 196, 'Elektrode grau', grau(ende));
  if (zeigen) { kreis(z, gut ? 322 : 312, 145, 18, gut); hinweis(z, gut ? 290 : 140, gut ? 110 : 40, gut ? 'Ecke gut erreichbar' : 'Elektrode kommt nicht in die Ecke', gut, gut ? ende : {}); }
};
const kleben: Motiv = (z, gut, zeigen) => {
  const kl = { fill: '#3c4650', stroke: 'none' };
  if (!gut) {
    H(z, 'M150,90 L328,90 L328,115 L150,115 Z'); H(z, 'M336,90 L540,90 L540,115 L336,115 Z');
    P(z, 'M328,90 L336,90 L336,115 L328,115 Z', kl);
    pf(z, 148, 102, 106, 102, 'F'); pf(z, 542, 102, 590, 102, 'F');
  } else {
    H(z, 'M150,78 L400,78 L400,98 L150,98 Z'); H(z, 'M300,102 L540,102 L540,122 L300,122 Z');
    P(z, 'M300,98 L400,98 L400,102 L300,102 Z', kl);
    pf(z, 148, 88, 106, 88, 'F'); pf(z, 542, 112, 590, 112, 'F');
  }
  T(z, 600, 190, 'Klebschicht dunkel', grau(ende));
  if (zeigen) hinweis(z, 345, 50, gut ? 'grosse Fläche auf Abscherung' : 'kleine Fläche auf Zug', gut, mitte);
};
const loeten: Motiv = (z, gut, zeigen) => {
  const lot = { fill: '#3c4650', stroke: 'none' };
  if (!gut) {
    for (const [y1, y2] of [[70, 80], [120, 130]]) { H(z, `M140,${y1} L326,${y1} L326,${y2} L140,${y2} Z`); H(z, `M334,${y1} L540,${y1} L540,${y2} L334,${y2} Z`); P(z, `M326,${y1} L334,${y1} L334,${y2} L326,${y2} Z`, lot); }
    // Leere Rohre: Bohrungskante an jeder Stirnseite, hinter der Schnittebene (TB S. 74)
    P(z, 'M140,80 L140,120 M326,80 L326,120 M334,80 L334,120 M540,80 L540,120');
  } else {
    for (const [y1, y2] of [[75, 85], [115, 125]]) H(z, `M140,${y1} L400,${y1} L400,${y2} L140,${y2} Z`);
    H(z, 'M340,61 L540,61 L540,71 L400,71 L400,73 L340,73 Z'); H(z, 'M340,127 L400,127 L400,129 L540,129 L540,139 L340,139 Z');
    P(z, 'M340,73 L400,73 L400,75 L340,75 Z', lot); P(z, 'M340,125 L400,125 L400,127 L340,127 Z', lot);
    P(z, 'M140,85 L140,115 M400,85 L400,115 M540,71 L540,129'); // Bohrungskanten an den Stirnseiten (TB S. 74)
  }
  ML(z, 120, 100, 560, 100);
  pf(z, 138, 100, 100, 100, 'F'); pf(z, 542, 100, 590, 100, 'F');
  T(z, 600, 190, 'Rohre im Schnitt, Lot dunkel', grau(ende));
  if (zeigen) hinweis(z, 340, 38, gut ? 'Muffe: grosse Fläche, dünner Spalt' : 'Stumpfstoss: kleine Fläche auf Zug', gut, mitte);
};
const spalt: Motiv = (z, gut, zeigen) => {
  H(z, 'M300,88 L560,88 L560,106 L300,106 Z');
  H(z, 'M140,110 L420,110 L420,128 L140,128 Z');
  P(z, 'M282,110 L300,110 L300,92 Z', { fill: C.INK });
  if (gut) P(z, 'M420,110 L438,106 L420,128 Z', { fill: C.INK });
  T(z, 600, 190, 'Überlappstoss, Naht schwarz', grau(ende));
  if (zeigen) {
    if (gut) hinweis(z, 140, 50, 'beidseitig geschweisst: kein Spalt', true);
    else { for (const [x, y] of [[452, 128], [470, 140]]) add(z, el('circle', { cx: x, cy: y, r: 5, fill: C.L })); kreis(z, 420, 108, 18); hinweis(z, 140, 50, 'offener Spalt: Korrosion', false); }
  }
};

// ================================================================== Montage und Prüfen
const lagerMontage: Motiv = (z, gut, zeigen) => {
  ML(z, 115, 105, 600, 105);
  W(z, gut ? 'M130,67 L180,67 L180,75 L250,75 L250,86 L580,86 L580,124 L250,124 L250,135 L180,135 L180,143 L130,143 Z'
    : 'M130,67 L180,67 L180,75 L580,75 L580,135 L180,135 L180,143 L130,143 Z');
  kanten(z, gut ? [[180, 67, 143], [250, 75, 135]] : [[180, 67, 143]]);
  for (const [y1, y2] of [[45, 75], [135, 165]]) H(z, `M190,${y1} L240,${y1} L240,${y2} L190,${y2} Z`);
  pf(z, 560, 32, 280, 32, 'L', 2.5);
  T(z, 420, 24, 'Lager von rechts aufschieben', { ...mitte, fill: C.L, 'font-size': 19 });
  if (zeigen) hinweis(z, 625, 194, gut ? 'abgesetzt: kurzer Passweg' : 'über die ganze Passung schieben', gut, ende);
};
const passstifte: Motiv = (z, gut, zeigen) => {
  W(z, 'M150,34 L550,34 L550,182 L150,182 Z');
  for (const [x, y] of [[190, 70], [510, 70], [190, 146], [510, 146]]) {
    add(z, el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    add(z, el('circle', { cx: x, cy: y, r: 6, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  }
  const st = gut ? [[260, 62], [440, 154]] : [[260, 62], [440, 154], [440, 62]];
  for (const [x, y] of st) add(z, el('circle', { cx: x, cy: y, r: 9, fill: C.INK }));
  T(z, 150, 24, '● Passstift', { 'font-size': 19 });
  T(z, 300, 24, '○ Schraube', { 'font-size': 19 });
  if (zeigen) hinweis(z, 350, 112, gut ? '2 Stifte: Lage eindeutig' : '3 Stifte: überbestimmt', gut, mitte);
};
const verwechslung: Motiv = (z, gut, zeigen) => {
  W(z, 'M170,25 L530,25 L530,175 L170,175 Z');
  const lo = gut ? [[210, 65], [490, 65], [210, 145], [450, 145]] : [[210, 65], [490, 65], [210, 145], [490, 145]];
  for (const [x, y] of lo) add(z, el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  add(z, el('circle', { cx: 350, cy: 55, r: 8, fill: C.L }));
  T(z, 366, 62, 'Ölbohrung', { fill: C.L, 'font-size': 19 });
  T(z, 600, 196, 'Deckel, Draufsicht', grau(ende));
  if (zeigen) { hinweis(z, 350, 115, gut ? 'passt nur in einer Lage' : 'kann verdreht montiert werden', gut, mitte); if (gut) kreis(z, 450, 145, 20, true); }
};
const schluessel: Motiv = (z, gut, zeigen) => {
  H(z, 'M130,18 L170,18 L170,192 L130,192 Z');
  const x = gut ? 330 : 214;
  add(z, el('circle', { cx: x, cy: 105, r: 74, fill: 'none', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
  add(z, el('rect', { x, y: 94, width: 210, height: 22, rx: 8, fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 }));
  add(z, el('circle', { cx: x, cy: 105, r: 36, fill: '#d5dbe3', stroke: C.GRAU, 'stroke-width': 1.5 }));
  const pts = [...Array(6)].map((_, i) => { const a = (Math.PI / 3) * i; return `${x + 24 * Math.cos(a)},${105 + 24 * Math.sin(a)}`; }).join(' ');
  add(z, el('polygon', { points: pts, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  T(z, 600, 40, 'Schlüsselraum gestrichelt', { ...ende, fill: C.L, 'font-size': 19 });
  if (zeigen) { hinweis(z, 600, 196, gut ? 'genug Platz zum Drehen' : 'Wand im Weg', gut, ende); if (!gut) kreis(z, 170, 105, 22); }
};
const pruefmass: Motiv = (z, gut, zeigen) => {
  W(z, 'M140,55 L520,55 L560,95 L560,150 L140,150 Z');
  if (!gut) {
    L(z, 520, 55, 568, 55, { 'stroke-dasharray': '6 4' }); L(z, 560, 95, 560, 22);
    L(z, 140, 55, 140, 22);
    mass(z, 140, 30, 560, 30, '420', 350, 24, mitte);
    if (zeigen) { kreis(z, 560, 55, 14); hinweis(z, 350, 112, 'Mass zu gedachtem Eckpunkt', false, mitte); }
  } else {
    L(z, 140, 150, 140, 190); L(z, 560, 150, 560, 190);
    mass(z, 140, 182, 560, 182, '420', 350, 176, mitte);
    if (zeigen) hinweis(z, 350, 112, 'Mass zwischen echten Flächen', true, mitte);
  }
};
const fase: Motiv = (z, gut, zeigen) => {
  ML(z, 105, 182, 605, 182);
  H(z, gut ? 'M330,20 L600,20 L600,80 L342,80 L330,68 Z' : 'M330,20 L600,20 L600,80 L330,80 Z');
  W(z, gut ? 'M110,182 L110,84 L290,84 L302,96 L302,182' : 'M110,182 L110,84 L302,84 L302,182');
  // Leere Bohrung: Kante an der Eintrittsseite (bei Fase an beiden Fasenkanten) und am Ende, bis zur Mittellinie (TB S. 74).
  // Bolzen in der Ansicht: Kante am Fasenbeginn.
  P(z, gut ? 'M330,68 L330,182 M342,80 L342,182 M600,80 L600,182 M290,84 L290,182' : 'M330,80 L330,182 M600,80 L600,182');
  pf(z, 160, 135, 250, 135, 'L', 2.5);
  T(z, 590, 110, 'Bohrung', grau(ende));
  T(z, 130, 160, 'Bolzen', grau());
  if (zeigen) { hinweis(z, 360, 150, gut ? 'Fasen führen ein' : 'Kanten: verkanten, Grat', gut); kreis(z, 316, 82, 22, gut); }
};

// ================================================================== Weitere Motive (16.12.2026)
/** Hinterschnitt am Gussteil: innen breiter als an der Öffnung. Besser: Hohlraum öffnet sich nach unten. */
const hinterschnitt: Motiv = (z, gut, zeigen) => {
  H(z, gut
    ? 'M170,40 L490,40 L500,165 L462,165 L452,78 L208,78 L198,165 L160,165 Z'
    : 'M170,40 L490,40 L500,165 L400,165 L400,130 L456,130 L452,78 L208,78 L204,130 L260,130 L260,165 L160,165 Z');
  pf(z, 290, 158, 290, 98, 'L');
  T(z, 301, 132, 'Ausheben', { fill: C.L, 'font-size': 19 });
  if (zeigen) {
    if (gut) hinweis(z, 330, 195, 'Form lässt sich ausheben: kein Kern', true, mitte);
    else { kreis(z, 232, 130, 26); kreis(z, 428, 130, 26); hinweis(z, 330, 195, 'Hinterschnitt: braucht einen Kern', false, mitte); }
  }
};
/** Sicherungsringnut am Wellenende: Bund n zu schmal oder breit genug (TB S. 279). */
const ringRand: Motiv = (z, gut, zeigen) => {
  const xe = 540, n = gut ? 62 : 14, x = xe - n - 14;
  ML(z, 105, 105, 605, 105);
  W(z, `M130,50 L${x},50 L${x},66 L${x + 14},66 L${x + 14},50 L${xe - 5},50 L${xe},55 L${xe},155 L${xe - 5},160 L${x + 14},160 L${x + 14},144 L${x},144 L${x},160 L130,160 Z`);
  kanten(z, [[x, 50, 160], [x + 14, 50, 160], [xe - 5, 50, 160]]);
  for (const y of [32, 144]) add(z, el('rect', { x: x + 1, y, width: 12, height: 34, fill: '#d5dbe3', stroke: C.INK, 'stroke-width': 1.6 }));
  H(z, `M${x - 150},14 L${x},14 L${x},50 L${x - 150},50 Z`);
  pf(z, x - 120, 33, x - 30, 33, 'F');
  T(z, x - 160, 36, 'Nabe', grau(ende));
  L(z, x + 14, 162, x + 14, 196); L(z, xe, 157, xe, 196);
  if (gut) mass(z, x + 14, 190, xe, 190, 'n', (x + 14 + xe) / 2, 184, mitte);
  else { L(z, x - 14, 190, x + 14, 190, { 'marker-end': `url(#${mid(z.s)}D)` }); L(z, xe + 28, 190, xe, 190, { 'marker-end': `url(#${mid(z.s)}D)` }); T(z, xe + 34, 196, 'n', { fill: C.L, 'font-weight': 600 }); }
  if (zeigen) { hinweis(z, 330, 190, gut ? 'n ≥ n min: Bund hält' : 'n zu klein: Bund bricht aus', gut, ende); kreis(z, xe - n / 2, 58, 22, gut); }
};
/** O-Ring in der Nut (Einzelheit): Nuttiefe h gleich gross wie d2 oder kleiner (TB S. 280). */
const oringNut: Motiv = (z, gut, zeigen) => {
  const yd = 60, h = gut ? 66 : 92, b = 132, x0 = 264; // Schnur ⌀ 88
  H(z, `M120,16 L600,16 L600,${yd} L120,${yd} Z`);
  H(z, `M120,${yd + 4} L${x0},${yd + 4} L${x0},${yd + h - 8} Q${x0},${yd + h} ${x0 + 8},${yd + h} L${x0 + b - 8},${yd + h} Q${x0 + b},${yd + h} ${x0 + b},${yd + h - 8} L${x0 + b},${yd + 4} L600,${yd + 4} L600,190 L120,190 Z`);
  if (gut) add(z, el('rect', { x: x0 + 8, y: yd, width: 112, height: h, rx: 30, fill: '#3c4650', stroke: C.INK, 'stroke-width': 1.5 }));
  else add(z, el('circle', { cx: x0 + 66, cy: yd + h - 44, r: 44, fill: '#3c4650', stroke: C.INK, 'stroke-width': 1.5 }));
  add(z, el('rect', { x: 408, y: 100, width: 190, height: 30, fill: '#fff' }));
  T(z, 592, 122, 'Einzelheit, Nut', grau(ende));
  if (zeigen) {
    add(z, el('rect', { x: 124, y: 158, width: 420, height: 30, fill: '#fff' }));
    hinweis(z, 132, 180, gut ? 'h kleiner als d₂: Ring wird gepresst' : 'h zu gross: Spalt, keine Pressung', gut);
    if (!gut) kreis(z, x0 + 66, yd + 3, 20);
  }
};
/** Stahlschraube in einem Aluminiumteil: direkter Kontakt oder mit Isolierung (FK S. 537–538). */
const kontakt: Motiv = (z, gut, zeigen) => {
  H(z, 'M130,86 L318,86 L318,180 L130,180 Z'); H(z, 'M382,86 L570,86 L570,180 L382,180 Z');
  const iso = { fill: C.M, stroke: C.INK, 'stroke-width': 1.2 };
  if (gut) { P(z, 'M286,76 L414,76 L414,86 L382,86 L382,178 L372,178 L372,86 L328,86 L328,178 L318,178 L318,86 L286,86 Z', iso); }
  const y = gut ? 76 : 86;
  P(z, 'M318,180 L328,180 M372,180 L382,180'); // Bohrungskante unten im Restspalt neben dem Schaft (TB S. 74)
  W(z, `M296,${y} L296,${y - 30} L404,${y - 30} L404,${y} Z`); W(z, `M328,${y} L328,192 L372,192 L372,${y} Z`);
  ML(z, 350, 24, 350, 202);
  T(z, 150, 70, 'Aluminium', grau()); T(z, 560, 70, 'Stahlschraube', grau(ende));
  if (zeigen) {
    if (gut) hinweis(z, 350, 30, 'Isolierhülse und Scheibe trennen', true, mitte);
    else { kreis(z, 300, 90, 20); kreis(z, 400, 90, 20); hinweis(z, 350, 36, 'Alu wird aufgelöst', false, mitte); }
  }
};

export const MOTIVE = {
  wanddicke, ecken, formschraege, knoten, arbeitsleisten,
  biegeradius, bohrungBiege, walzrichtung, faserverlauf,
  freistich, gewindeauslauf, bohreransatz, bohraustritt, sackloch, sackgewinde, innenecke, zentrier, gleicheFreistiche, gleicheHoehe,
  absatzRadius, entlastungskerbe, ringOrt, rippe,
  lagerKehle, rwdr, klemmlaenge,
  nahtUebergang, nahtKreuzung, zugaenglich, kleben, loeten, spalt,
  hinterschnitt, ringRand, oringNut, kontakt,
  lagerMontage, passstifte, verwechslung, schluessel, pruefmass, fase,
} satisfies Record<string, Motiv>;
export type MotivName = keyof typeof MOTIVE;

// ================================================================== Weitere Bilder
/** Freistich Form E oder F: blau = weiterbearbeitete Flächen (NA S. 226). */
export function freistichForm(form: 'E' | 'F', frage = true): S {
  const s = blatt(PH, 'Freistich wählen');
  const g = el('g'); s.append(g);
  const z: Z = { s, g };
  // Einzelheit im Schnitt, links und unten abgebrochen. E: Einstich nur in den Zylinder (Auslauf 15°).
  // F: zusätzlich in die Planfläche (Neigung 8°). Die Tiefen sind übertrieben gezeichnet (NA Fig. 226/1 und 226/2).
  const kontur = form === 'E' ? 'M230,20 L230,116 Q230,134 248,134 L282,134 L334,120 L590,120' : 'M230,20 L230,62 L222,117 Q220,134 238,134 L282,134 L334,120 L590,120';
  P(z, `${kontur} L590,158 Q540,164 480,158 T360,160 T240,158 T120,160 Q114,120 120,90 T120,20 Z`, { fill: schraffur(s), stroke: 'none' });
  L(z, 120, 20, 230, 20, { stroke: '#fff' });
  P(z, 'M590,158 Q540,164 480,158 T360,160 T240,158 T120,160 Q114,120 120,90 T120,20', { 'stroke-width': 1.2 });
  P(z, kontur);
  L(z, 340, 120, 590, 120, { stroke: C.L, 'stroke-width': 6 });
  if (form === 'F') L(z, 230, 22, 230, 60, { stroke: C.L, 'stroke-width': 6 });
  T(z, 600, 40, 'blau = weiterbearbeitet', { ...ende, fill: C.L, 'font-size': 19 });
  T(z, 600, 66, 'Einzelheit im Schnitt', grau(ende));
  T(z, 355, 192, frage ? 'Freistich DIN 509 – ?' : `Freistich DIN 509 – Form ${form}`, { ...mitte, 'font-weight': 600 });
  return s;
}

export type Fehler = 'fase' | 'freistich' | 'rundung' | 'auslauf';
export const FEHLER_NAME: Record<Fehler, string> = {
  fase: 'Fase am Wellenende', freistich: 'Freistich am geschliffenen Lagersitz', rundung: 'Rundung am Bund', auslauf: 'Gewindeauslauf',
};
/** Welle mit vier Stellen. ok[f] = Stelle gut gestaltet. zeigen = Fehler orange markieren. */
export function welle(ok: Record<Fehler, boolean>, zeigen = false): S {
  const s = blatt(250, 'Welle prüfen');
  const g = el('g'); s.append(g);
  const z: Z = { s, g };
  const ya = 130;
  // obere Hälfte als Pfad, untere gespiegelt
  const ru = ok.rundung ? 'L330,66 L330,70 Q330,84 344,84' : 'L330,66 L330,84';
  const oben = el('g');
  oben.append(el('path', { d: `${ok.fase ? 'M110,' + ya + ' L110,108 L122,96' : 'M110,' + ya + ' L110,96'} ${ok.freistich ? 'L190,96 L190,106 L206,106' : 'L206,96'} L206,66 ${ru} L470,84 ${ok.auslauf ? 'L470,108 L488,108 L492,96' : 'L470,96'} L578,96 L590,108 L590,${ya}`, fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  g.append(oben);
  const unten = oben.cloneNode(true) as SVGGElement;
  unten.setAttribute('transform', `translate(0,${2 * ya}) scale(1,-1)`);
  g.append(unten);
  // Kanten an jedem Absatz über den ganzen Durchmesser: [x, Radius]
  const k: [number, number][] = [[206, 64], [330, 64], [470, 46], [578, 34]];
  if (ok.fase) k.push([122, 34]);
  if (ok.freistich) k.push([190, 34]);
  if (ok.auslauf) k.push([488, 22], [492, 34]);
  kanten(z, k.map(([x, r]) => [x, ya - r, ya + r]));
  ML(z, 100, ya, 600, ya);
  // Gewinde: Kernlinien schmal
  const x0 = ok.auslauf ? 492 : 472;
  L(z, x0, 103, 580, 103); L(z, x0, 157, 580, 157);
  // geschliffener Lagersitz (blau)
  L(z, 122, 92, ok.freistich ? 188 : 204, 92, { stroke: C.L, 'stroke-width': 4 });
  T(z, 112, 50, 'Lagersitz geschliffen', { fill: C.L, 'font-size': 19 });
  T(z, 590, 232, 'Welle, Ansicht', grau(ende));
  if (zeigen) {
    const ort: Record<Fehler, [number, number]> = { fase: [114, 101], freistich: [198, 101], rundung: [334, 80], auslauf: [476, 98] };
    (Object.keys(ort) as Fehler[]).forEach((f) => kreis(z, ort[f][0], ort[f][1], 15, ok[f]));
  }
  return s;
}

/** Grundregeln: drei Säulen einfach, eindeutig, sicher. frage = Säule mit «?». */
export function grundregeln(frage?: number): S {
  const s = blatt(230, 'Grundregeln der Gestaltung');
  const g = el('g'); s.append(g);
  const z: Z = { s, g };
  const n = ['einfach', 'eindeutig', 'sicher'];
  const u = [['wenig Teile', 'leicht herstellbar'], ['klare Funktion', 'klarer Kraftfluss'], ['hält und schützt', 'Mensch und Umwelt']];
  P(z, 'M70,40 L570,40 L615,62 L25,62 Z', { fill: '#e8edf3' });
  T(z, 320, 57, 'Gestaltung', { ...mitte, 'font-weight': 700 });
  n.forEach((t, i) => {
    const x = 35 + i * 195;
    add(z, el('rect', { x, y: 70, width: 180, height: 120, fill: i === frage ? '#fdebd8' : '#fff', stroke: i === frage ? C.V : C.INK, 'stroke-width': 2 }));
    T(z, x + 90, 98, i === frage ? '?' : t, { ...mitte, 'font-weight': 700, fill: i === frage ? C.V : C.INK });
    u[i].forEach((w, j) => T(z, x + 90, 132 + j * 26, i === frage ? '…' : w, { ...mitte, 'font-size': 19 }));
  });
  P(z, 'M25,198 L615,198 L615,214 L25,214 Z', { fill: '#e8edf3' });
  return s;
}

// ================================================================== Bilder zur Probeklausur
/** Mehrere Motive untereinander (A, B, C …), jedes günstig oder ungünstig. */
export function serie(ms: [MotivName, boolean][], loes = false, titel = 'Drei Skizzen beurteilen'): S {
  const s = blatt(ms.length * (PH + 8), titel);
  ms.forEach(([m, gut], i) => {
    if (i) s.append(el('line', { x1: 10, y1: i * (PH + 8) - 4, x2: 630, y2: i * (PH + 8) - 4, stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '8 6' }));
    feld(s, i * (PH + 8), MOTIVE[m], gut, loes, 'ABCD'[i], loes);
  });
  return s;
}
/** Nummer im blauen Kreis mit Hinweislinie und Punkt. */
function stelle(z: Z, n: number, x: number, y: number, zx: number, zy: number) {
  L(z, x, y, zx, zy, { stroke: C.L });
  add(z, el('circle', { cx: zx, cy: zy, r: 4, fill: C.L }));
  add(z, el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: C.L, 'stroke-width': 2 }));
  T(z, x, y + 7, String(n), { ...mitte, fill: C.L, 'font-weight': 700 });
}
/** Gegossene Konsole im Schnitt. nr[i] = Nummer der Stelle: dicke Ecke, scharfe Innenecke, Wand ohne Schräge, volle Auflage. */
export function gussKonsole(nr: number[] | null, gut = false): S {
  const s = blatt(340, gut ? 'Gegossene Konsole, verbessert' : 'Gegossene Konsole im Schnitt, vier Stellen');
  const g = el('g'); s.append(g);
  const z: Z = { s, g };
  H(z, gut
    ? 'M120,272 L120,232 Q120,222 130,222 L262,222 Q282,222 283,202 L288,62 Q289,52 299,52 L315,52 Q325,52 326,62 L331,202 Q332,222 352,222 L510,222 Q520,222 520,232 L520,272 L440,272 L440,262 L200,262 L200,272 Z'
    : 'M120,272 L120,232 Q120,222 130,222 L284,222 L284,62 Q284,52 294,52 L320,52 Q330,52 330,62 L330,202 Q330,222 350,222 L404,222 Q420,222 422,206 L430,140 Q432,130 442,130 L502,130 Q512,130 514,140 L526,272 Z');
  if (gut) { L(z, 120, 275, 200, 275, { stroke: C.L, 'stroke-width': 5 }); L(z, 440, 275, 520, 275, { stroke: C.L, 'stroke-width': 5 }); }
  else L(z, 120, 275, 526, 275, { stroke: C.L, 'stroke-width': 5 });
  T(z, 320, 318, 'blau = gefräste Auflage', { ...mitte, fill: C.L, 'font-size': 19 });
  pf(z, 180, 170, 180, 92, 'V');
  T(z, 180, 80, 'Form abheben', { ...mitte, fill: C.V, 'font-size': 19 });
  if (nr) {
    stelle(z, nr[0], 590, 110, 474, 190); stelle(z, nr[1], 232, 180, 282, 220);
    stelle(z, nr[2], 400, 60, 331, 100); stelle(z, nr[3], 64, 310, 150, 274);
  }
  return s;
}
/** Welle mit vier Stellen: Wellenende, Lagersitz am Bund, Passfedernut am Bund, Gewinde am Absatz. */
export function wellenEntwurf(nr: number[] | null, gut = false): S {
  const s = blatt(300, gut ? 'Welle, verbessert' : 'Wellenentwurf mit vier Stellen');
  const g = el('g'); s.append(g);
  const z: Z = { s, g };
  const y = 150;
  // Absätze: Lagersitz r 36, Bund r 66, Nabensitz r 48, Gewinde r 30
  const oben = (v: number) => gut
    ? `M90,${y} L90,${y - v * 28} L98,${y - v * 36} L194,${y - v * 36} L197,${y - v * 31} L210,${y - v * 31} L210,${y - v * 66} L250,${y - v * 66} L250,${y - v * 54} Q250,${y - v * 48} 256,${y - v * 48} L430,${y - v * 48} L430,${y - v * 23} L446,${y - v * 23} L450,${y - v * 30} L553,${y - v * 30} L560,${y - v * 23} L560,${y}`
    : `M90,${y} L90,${y - v * 36} L210,${y - v * 36} L210,${y - v * 66} L250,${y - v * 66} L250,${y - v * 54} Q250,${y - v * 48} 256,${y - v * 48} L430,${y - v * 48} L430,${y - v * 30} L553,${y - v * 30} L560,${y - v * 23} L560,${y}`;
  P(z, oben(1)); P(z, oben(-1));
  const kante = (x: number, r: number) => P(z, `M${x},${y - r} L${x},${y + r}`);
  kante(210, 36); kante(250, 48); kante(430, 30); kante(553, 30);
  if (gut) { kante(98, 36); kante(194, 36); kante(446, 23); kante(450, 30); }
  // Gewinde: Kernlinie schmal
  const xg = gut ? 450 : 430;
  L(z, xg, y - 24, 559, y - 24); L(z, xg, y + 24, 559, y + 24);
  // Passfedernut
  P(z, gut ? `M300,${y - 13} L385,${y - 13} A13,13 0 0 1 385,${y + 13} L300,${y + 13} A13,13 0 0 1 300,${y - 13} Z` : `M263,${y - 13} L385,${y - 13} A13,13 0 0 1 385,${y + 13} L263,${y + 13} A13,13 0 0 1 263,${y - 13} Z`, { fill: '#e8edf3' });
  ML(z, 66, y, 584, y);
  L(z, gut ? 100 : 92, y - 41, gut ? 192 : 208, y - 41, { stroke: C.L, 'stroke-width': 4 });
  T(z, 150, 50, 'Lagersitz geschliffen', { ...mitte, fill: C.L, 'font-size': 19 });
  if (nr) {
    stelle(z, nr[0], 50, 250, 90, y + 35); stelle(z, nr[1], 170, 262, 209, y + 37);
    stelle(z, nr[2], 300, 262, 252, y + 4); stelle(z, nr[3], 470, 250, 431, y + 29);
  }
  return s;
}
/** Umlaufende Achse mit scharfem Absatz (oder Radius) unter Biegung. d = Beschriftung vom kleinen Durchmesser. */
export function achseBiegung(d: string, radius = false): S {
  const s = blatt(230, radius ? 'Achse mit grossem Radius am Absatz' : 'Achse mit Absatz unter Biegung');
  const g = el('g'); s.append(g);
  const z: Z = { s, g };
  const y = 115, r = radius ? 18 : 0;
  const halb = (v: number) => `M130,${y} L130,${y - v * 70} L300,${y - v * 70} L300,${y - v * (42 + r)}${r ? ` Q300,${y - v * 42} ${300 + r},${y - v * 42}` : ''} L500,${y - v * 42} L500,${y}`;
  P(z, halb(1)); P(z, halb(-1));
  P(z, `M300,${y - 42 - r} L300,${y + 42 + r}`); if (r) L(z, 300 + r, y - 42, 300 + r, y + 42);
  ML(z, 106, y, 524, y);
  // Biegemomente an beiden Enden: unten Zug, oben Druck
  add(z, el('path', { d: `M96,${y + 60} A72,72 0 0 1 96,${y - 60}`, fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': `url(#${mid(s)}M)` }));
  add(z, el('path', { d: `M534,${y + 60} A72,72 0 0 0 534,${y - 60}`, fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': `url(#${mid(s)}M)` }));
  T(z, 36, y - 62, 'M', { ...ende, fill: C.M, 'font-weight': 700 }); T(z, 37, y - 57, 'b', { fill: C.M, 'font-size': 18, 'font-weight': 700 });
  mass(z, 420, y - 42, 420, y + 42, d, 432, y + 26);
  return s;
}
