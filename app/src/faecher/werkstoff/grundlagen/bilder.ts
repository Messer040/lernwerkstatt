// Eigene Bilder zum Kapitel «Werkstoffe: Übersicht und Eigenschaften» (keine Buchbilder).
// Weisser Stil: Einteilung, Stoffwerte-Tabelle, Verformung, Zugprobe, Ablauf Stahl, Energie, Rangfolgen, GHS-Piktogramme, Etikett, Sicherheitszeichen.
// Blueprint-Stil: Hochofen und Konverter (Geräte und Abläufe, docs/STIL_BLUEPRINT.md).
// Wiederverwendet: Stab kalt/warm (physik/waerme), Beanspruchung (werkstoff/beanspruchung), Rohteil (werkstoff/ne-metalle).
import { blatt, C, el, gross, kraft, line, LB, massH, txt } from '../../../core/draw/svg';
import { BP, bpBlatt, e, glanz, strahl, titel, url } from '../../../core/draw/blueprint';
import { fmt } from '../../../core/zahl';
import {
  ENERGIE_MET, GHS, KONV, SW, ZEICHEN, type Ghs, type Gefstoff, type Gruppe, type StoffId, type Verf, type Zeichen,
} from './daten';

export { stab as dehnStab } from '../../physik/waerme/bilder';
export { beanspruchung } from '../beanspruchung/bilder';

type S = SVGSVGElement;
const ROT = '#d0021b';
const FS = 19;
const box = (s: S, x: number, y: number, w: number, h: number, o: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, rx: 8, fill: '#eef3f9', stroke: C.INK, 'stroke-width': LB.schmal, ...o }));
const mitte = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...o });

// ================================================================ Einteilung der Werkstoffe (FK S. 332)
/** Baum als Liste (handytauglich): Werkstoffe → Hauptgruppen → Untergruppen → Gruppen. frage = Gruppe mit «?». */
export function einteilung(o: { frage?: Gruppe } = {}) {
  const s = blatt(430, 'Einteilung der Werkstoffe');
  const Z = 40;
  // [Ebene, Text, Blätter]
  const zeilen: [number, string, [Gruppe, string][]][] = [
    [0, 'Werkstoffe', []],
    [1, 'Metalle', []],
    [2, 'Eisenwerkstoffe', [['stahl', 'Stähle'], ['guss', 'Gusseisen']]],
    [2, 'NE-Metalle', [['schwer', 'Schwermetalle'], ['leicht', 'Leichtmetalle']]],
    [1, 'Nichtmetalle', []],
    [2, 'natürlich', [['natur', 'Gestein, Holz']]],
    [2, 'künstlich', [['kuenstlich', 'Kunststoffe, Glas, Keramik']]],
    [1, 'Verbundwerkstoffe', [['verbund', 'GFK, Hartmetall']]],
  ];
  const X = [20, 50, 90];
  let yLetzt1 = 0, yLetzt0 = 0;
  zeilen.forEach(([e, t, bl], i) => {
    const y = 34 + i * Z * 1.2;
    if (e > 0) {
      const xv = X[e - 1] + 10;
      line(s, xv, (e === 1 ? yLetzt0 : yLetzt1) + 8, xv, y - 7, { stroke: C.GRAU, 'stroke-width': 1.5 });
      line(s, xv, y - 7, X[e] - 4, y - 7, { stroke: C.GRAU, 'stroke-width': 1.5 });
    }
    if (e === 0) yLetzt0 = y;
    if (e === 1) yLetzt1 = y;
    txt(s, X[e], y, t, { 'font-size': e === 2 ? 19 : 21, 'font-weight': e < 2 ? 700 : 400, fill: e === 2 ? C.GRAU : C.INK });
    const breit = bl.length === 1;
    bl.forEach(([g, n], j) => {
      const x = breit ? 290 : 290 + j * 175, w = breit ? 330 : 165;
      const fr = o.frage === g;
      box(s, x, y - 29, w, 38, { fill: fr ? '#fde7ef' : '#fff', stroke: fr ? C.F : C.INK });
      mitte(s, x + w / 2, y - 3, fr ? '?' : n, { 'font-size': fr ? 26 : 19, fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 400 });
    });
  });
  txt(s, 20, 418, 'Grenze Leicht/Schwer: ρ = 5 kg/dm³ (FK, TB)', { 'font-size': 19, fill: C.L });
  return gross(s, 20);
}

/** Vom Rohstoff zum Werkstück, mit Hilfsstoffen und Energie (FK S. 333). frage = Index der Stufe. */
export const KETTE = ['Rohstoff', 'Werkstoff', 'Halbzeug', 'Werkstück'] as const;
export function rohstoffKette(o: { frage?: number } = {}) {
  const s = blatt(300, 'Vom Rohstoff zum Werkstück');
  const bsp = ['Erz, Erdöl', 'Stahl, Kunststoff', 'Stange, Blech', 'Welle, Gehäuse'];
  KETTE.forEach((t, i) => {
    const x = 20 + i * 155;
    const fr = o.frage === i;
    box(s, x, 60, 130, 60, { fill: fr ? '#fde7ef' : '#eef3f9', stroke: fr ? C.F : C.INK });
    mitte(s, x + 65, 97, fr ? '?' : t, { 'font-weight': 700, fill: fr ? C.F : C.INK, 'font-size': fr ? 26 : FS });
    mitte(s, x + 65, 150, bsp[i], { 'font-size': 16, fill: C.GRAU });
    if (i < 3) line(s, x + 132, 90, x + 153, 90, { stroke: C.INK, 'stroke-width': 2.5, 'marker-end': `url(#${s.getAttribute('data-mid')}R)` });
  });
  // Hilfsstoffe und Energie
  box(s, 120, 200, 400, 76, { fill: '#fff4e6', stroke: C.V });
  mitte(s, 320, 228, 'Hilfsstoffe und Energie', { 'font-weight': 700, fill: C.V });
  mitte(s, 320, 256, 'Kühlschmierstoff · Schmieröl · Strom', { 'font-size': 17, fill: C.V });
  [175, 330, 485].forEach((x) => line(s, x, 198, x, 168, { stroke: C.V, 'stroke-width': 2.5, 'marker-end': `url(#${s.getAttribute('data-mid')}V)` }));
  return gross(s, 20);
}

// ================================================================ Stoffwerte-Tabelle (TB S. 124–125)
export type Spalte = 'rho' | 'schmelz' | 'q' | 'lambda' | 'c' | 'r20' | 'alpha';
export const SPALTE: Record<Spalte, { kopf: string; einheit: string }> = {
  rho: { kopf: 'ρ', einheit: 'kg/dm³' },
  schmelz: { kopf: 'ϑ', einheit: '°C' },
  q: { kopf: 'q', einheit: 'kJ/kg' },
  lambda: { kopf: 'λ', einheit: 'W/(m·K)' },
  c: { kopf: 'c', einheit: 'kJ/(kg·K)' },
  r20: { kopf: 'ρ₂₀', einheit: 'Ω·mm²/m' },
  alpha: { kopf: 'α', einheit: '1/°C' },
};
/** Wert einer Zelle wie im TB geschrieben. */
export function zelle(id: StoffId, sp: Spalte): string {
  const w = SW[id];
  switch (sp) {
    case 'rho': return w.rhoT ?? fmt(w.rho, 2);
    case 'schmelz': return w.schmelzT ?? (w.schmelz === undefined ? '–' : fmt(w.schmelz, 1));
    case 'q': return w.q === undefined ? '–' : fmt(w.q, 1);
    case 'lambda': return w.lambdaT ?? (w.lambda === undefined ? '–' : fmt(w.lambda, w.lambda < 1 ? 2 : 1));
    case 'c': return fmt(w.c, 2);
    case 'r20': return w.r20T ?? (w.r20 === undefined ? '–' : fmt(w.r20, 4));
    case 'alpha': return w.alpha === undefined ? '–' : `${fmt(w.alpha * 1e6, 2)}·10⁻⁶`;
  }
}
/** Kleiner Auszug aus der Stoffwerte-Tabelle. frage = Zelle, die als «?» erscheint (Stoff, Spalte). */
export function stoffTabelle(ids: StoffId[], spalten: Spalte[], o: { frage?: [StoffId, Spalte]; mark?: StoffId } = {}) {
  const zh = 40, y0 = 92;
  const s = blatt(y0 + ids.length * zh + 30, 'Stoffwerte');
  const x0 = 20, nameW = spalten.length > 4 ? 150 : 180, sw = (600 - nameW) / spalten.length;
  txt(s, x0, 30, 'Auszug Stoffwerte (nach TB)', { 'font-size': 18, fill: C.GRAU });
  box(s, x0, 42, 600, y0 - 42 + ids.length * zh, { fill: '#fff', rx: 0 });
  s.append(el('rect', { x: x0, y: 42, width: 600, height: y0 - 42, fill: '#e4e9f2', stroke: C.INK, 'stroke-width': LB.schmal }));
  txt(s, x0 + 10, 74, 'Stoff', { 'font-size': 18, 'font-weight': 700 });
  spalten.forEach((sp, j) => {
    const cx = x0 + nameW + sw * j + sw / 2;
    txt(s, cx, 64, SPALTE[sp].kopf, { 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle' });
    txt(s, cx, 87, SPALTE[sp].einheit, { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
    line(s, x0 + nameW + sw * j, 42, x0 + nameW + sw * j, y0 + ids.length * zh);
  });
  ids.forEach((id, i) => {
    const y = y0 + i * zh;
    if (o.mark === id) s.append(el('rect', { x: x0 + 1, y: y + 1, width: 598, height: zh - 2, fill: '#fff4d6' }));
    line(s, x0, y, x0 + 600, y);
    txt(s, x0 + 10, y + 27, SW[id].name, { 'font-size': 18 });
    spalten.forEach((sp, j) => {
      const cx = x0 + nameW + sw * j + sw / 2;
      const fr = o.frage && o.frage[0] === id && o.frage[1] === sp;
      txt(s, cx, y + 27, fr ? '?' : zelle(id, sp), { 'font-size': fr ? 22 : 17, 'text-anchor': 'middle', fill: fr ? C.F : C.L, 'font-weight': fr ? 700 : 400 });
    });
  });
  return gross(s, 20);
}

// ================================================================ Verformung (FK S. 336)
/** Eingespannter Stab: links unbelastet, Mitte mit Kraft gebogen, rechts nach dem Entlasten. */
export function verformung(art: Verf | '?', o: { werkstoff?: string } = {}) {
  const s = blatt(300, 'Verformungsverhalten');
  const fill = { elastisch: '#cfd8e3', plastisch: '#b9bec6', 'elastisch-plastisch': C.STAHL, '?': '#d3dae4' }[art];
  const rest = art === 'elastisch' ? 0 : art === 'plastisch' ? 1 : art === 'elastisch-plastisch' ? 0.45 : -1;
  const feld = (x: number, k: string, biege: number, F: boolean, geister = false) => {
    s.append(el('rect', { x: x, y: 70, width: 26, height: 150, fill: 'url(#' + s.getAttribute('data-mid') + 'hat)', stroke: C.INK }));
    const y = 120, L = 130;
    const ey = y + biege * 70;
    if (geister) s.append(el('path', { d: `M${x + 26},${y} Q${x + 26 + L * 0.6},${y} ${x + 26 + L},${y}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 10, 'stroke-dasharray': '6 5', opacity: 0.6 }));
    s.append(el('path', { d: `M${x + 26},${y} Q${x + 26 + L * 0.6},${y} ${x + 26 + L},${ey}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 14, 'stroke-linecap': 'butt' }));
    s.append(el('path', { d: `M${x + 26},${y} Q${x + 26 + L * 0.6},${y} ${x + 26 + L},${ey}`, fill: 'none', stroke: fill, 'stroke-width': 10 }));
    if (F) kraft(s, x + 26 + L, ey - 70, x + 26 + L, ey - 10, 'F', x + 26 + L + 10, ey - 48, { 'font-size': 20 });
    mitte(s, x + 90, 262, k, { 'font-size': 18 });
  };
  feld(20, 'unbelastet', 0, false);
  feld(225, 'mit Kraft F', 1, true, true);
  if (rest < 0) {
    s.append(el('rect', { x: 430, y: 70, width: 26, height: 150, fill: 'url(#' + s.getAttribute('data-mid') + 'hat)', stroke: C.INK }));
    mitte(s, 530, 140, '?', { 'font-size': 34, fill: C.F, 'font-weight': 700 });
    mitte(s, 520, 262, 'nach dem Entlasten', { 'font-size': 18 });
  } else feld(430, 'nach dem Entlasten', rest, false, rest > 0);
  if (o.werkstoff) txt(s, 20, 34, o.werkstoff, { 'font-size': 19, 'font-weight': 600 });
  return gross(s, 20);
}

// ================================================================ Zugprobe (FK S. 337)
/** Probestab unbelastet und gezogen: L_0, S_0, ΔL, F. frage: welches Mass als «?». */
export function zugprobe(o: { L0?: string; dL?: string; S0?: string; F?: string; bruch?: boolean } = {}) {
  const s = blatt(360, 'Probestab im Zugversuch');
  const kopf = (x: number, y: number) => s.append(el('rect', { x, y: y - 26, width: 60, height: 52, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  // unbelastet
  kopf(60, 90); kopf(400, 90);
  s.append(el('rect', { x: 120, y: 76, width: 280, height: 28, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  massH(s, 150, 370, 50, o.L0 ?? 'L_0', 76);
  txt(s, 620, 97, o.S0 ? `S_0: ${o.S0}` : 'S_0', { 'font-size': 19, fill: C.L, 'text-anchor': 'end' });
  // gezogen
  const y = 230, x1 = 120, x2 = 470;
  kopf(60, y); kopf(x2, y);
  if (o.bruch) {
    s.append(el('path', { d: `M${x1},${y - 14} L${(x1 + x2) / 2 - 18},${y - 14} L${(x1 + x2) / 2 - 4},${y - 4} L${(x1 + x2) / 2 - 10},${y + 14} L${x1},${y + 14} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
    s.append(el('path', { d: `M${x2},${y - 14} L${(x1 + x2) / 2 + 4},${y - 14} L${(x1 + x2) / 2 - 2},${y + 4} L${(x1 + x2) / 2 + 12},${y + 14} L${x2},${y + 14} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  } else {
    const m = (x1 + x2) / 2;
    s.append(el('path', { d: `M${x1},${y - 14} L${m - 40},${y - 14} Q${m},${y - 5} ${m + 40},${y - 14} L${x2},${y - 14} L${x2},${y + 14} L${m + 40},${y + 14} Q${m},${y + 5} ${m - 40},${y + 14} L${x1},${y + 14} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  }
  kraft(s, 60, y, 20, y, o.F ?? 'F', 24, y - 34, { 'font-size': 20 });
  kraft(s, x2 + 60, y, 620, y, o.F ?? 'F', 616, y - 34, { 'font-size': 20, 'text-anchor': 'end' });
  massH(s, 150, 370 + 35, y + 58, '', y + 14);
  txt(s, 280, y + 80, 'L_0 + ΔL', { 'font-size': 19, fill: C.L, 'text-anchor': 'middle' });
  line(s, 370, 118, 370, y - 16, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  txt(s, 420, y - 30, o.dL ?? 'ΔL', { 'font-size': 20, fill: C.L, 'text-anchor': 'middle', 'font-weight': 700 });
  txt(s, 320, 350, o.bruch ? 'oben unbelastet, unten nach dem Bruch' : 'oben unbelastet, unten unter Zug', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  return gross(s, 20);
}

// ================================================================ Weg vom Erz zum Halbzeug (FK S. 345–348)
/** Ablauf als Kette. frage = Index des Schritts mit «?». */
export const WEG_BILD: [string, string][] = [
  ['Eisenerz, Koks', 'Einsatz'], ['Hochofen', 'Reduktion'], ['Roheisen', 'ca. 4 % C'],
  ['Konverter / Elektroofen', 'Frischen'], ['Nachbehandeln', 'Desoxidation usw.'], ['Strangguss', 'Stränge'], ['Walzen', 'Halbzeug'],
];
export function stahlweg(o: { frage?: number } = {}) {
  const s = blatt(440, 'Vom Erz zum Stahl');
  WEG_BILD.forEach(([t, u], i) => {
    const r = Math.floor(i / 2), lks = i % 2 === 0;
    const x = r % 2 === 0 ? (lks ? 30 : 340) : (lks ? 340 : 30);
    const y = 20 + r * 105;
    const fr = o.frage === i;
    box(s, x, y, 270, 70, { fill: fr ? '#fde7ef' : i === 2 ? '#fff4e6' : '#eef3f9', stroke: fr ? C.F : C.INK });
    mitte(s, x + 135, y + 31, fr ? '?' : t, { 'font-weight': 700, 'font-size': fr ? 26 : t.length > 18 ? 17 : FS, fill: fr ? C.F : C.INK });
    if (!fr) mitte(s, x + 135, y + 56, u, { 'font-size': 16, fill: C.GRAU });
    // Pfeil zum nächsten
    if (i < WEG_BILD.length - 1) {
      const n = i + 1, rn = Math.floor(n / 2), ln = n % 2 === 0;
      const xn = rn % 2 === 0 ? (ln ? 30 : 340) : (ln ? 340 : 30);
      const yn = 20 + rn * 105;
      const mk = `url(#${s.getAttribute('data-mid')}R)`;
      if (rn === r) line(s, x < xn ? x + 272 : x - 2, y + 35, x < xn ? xn - 2 : xn + 272, y + 35, { stroke: C.R, 'stroke-width': 2.5, 'marker-end': mk });
      else line(s, x + 135, y + 72, xn + 135, yn - 2, { stroke: C.R, 'stroke-width': 2.5, 'marker-end': mk });
    }
  });
  return gross(s, 20);
}

// ================================================================ Hochofen (Blueprint, FK S. 345)
/** Hochofen im Schnitt: Beschickung oben, Heissluft unten, Abstich Roheisen und Schlacke. frage: Name eines Teils mit «?». */
export function hochofen(o: { frage?: 'Roheisen' | 'Schlacke' | 'Heissluft' | 'Gichtgas' | 'Beschickung' } = {}) {
  const s = bpBlatt(470, 'Hochofen');
  const q = (n: string, t: string) => (o.frage === n ? '?' : t);
  // Ofenmantel (Schacht breiter nach unten, Rast enger)
  const mantel = 'M250,70 L390,70 L430,250 L420,330 L410,380 L230,380 L220,330 L210,250 Z';
  s.append(e('path', { d: mantel, fill: url(s, 'gussV'), stroke: '#c8b8a0', 'stroke-width': 3 }));
  s.append(e('path', { d: 'M265,82 L375,82 L410,250 L400,325 L392,366 L248,366 L240,325 L230,250 Z', fill: '#1a1410' }));
  // Schichten Erz/Koks
  for (let i = 0; i < 7; i++) {
    const y = 92 + i * 22;
    const w = 112 + i * 9;
    s.append(e('rect', { x: 320 - w / 2, y, width: w, height: 11, fill: i % 2 ? '#2b2b2b' : '#8a4b2a' }));
  }
  // Glut
  s.append(e('ellipse', { cx: 320, cy: 290, rx: 78, ry: 30, fill: '#ff8a3a', opacity: 0.75, filter: url(s, 'weich') }));
  // Schmelze unten: Schlacke über Roheisen
  s.append(e('rect', { x: 248, y: 330, width: 144, height: 14, fill: '#d9c27a' }));
  s.append(e('rect', { x: 248, y: 344, width: 144, height: 22, fill: '#ff6b2b', filter: url(s, 'schein') }));
  // Beschickung oben
  strahl(s, [[380, 36], [330, 64]], BP.TEXT, 2);
  titel(s, 470, 40, q('Beschickung', 'Erz, Koks,'), { 'font-size': 20, fill: o.frage === 'Beschickung' ? BP.F : BP.TEXT });
  if (o.frage !== 'Beschickung') titel(s, 470, 64, 'Zuschläge', { 'font-size': 20 });
  // Gichtgas
  strahl(s, [[250, 76], [140, 60]], BP.STRAHL_BLAU, 3);
  titel(s, 110, 52, q('Gichtgas', 'Gichtgas'), { 'font-size': 17, fill: o.frage === 'Gichtgas' ? BP.F : BP.TEXT });
  // Heissluft-Düsen
  strahl(s, [[110, 300], [222, 300]], BP.STRAHL_ROT, 4);
  strahl(s, [[530, 300], [418, 300]], BP.STRAHL_ROT, 4);
  titel(s, 110, 285, q('Heissluft', 'Heissluft'), { 'font-size': 17, fill: o.frage === 'Heissluft' ? BP.F : BP.TEXT });
  titel(s, 530, 285, q('Heissluft', 'Heissluft'), { 'font-size': 17, fill: o.frage === 'Heissluft' ? BP.F : BP.TEXT });
  // Abstiche
  strahl(s, [[392, 337], [470, 337], [500, 360]], '#e6d28a', 3);
  titel(s, 540, 392, q('Schlacke', 'Schlacke'), { 'font-size': 17, fill: o.frage === 'Schlacke' ? BP.F : BP.TEXT });
  strahl(s, [[248, 358], [170, 358], [140, 400]], '#ff7a3a', 5);
  titel(s, 130, 430, q('Roheisen', 'Roheisen'), { 'font-size': 17, fill: o.frage === 'Roheisen' ? BP.F : BP.TEXT });
  glanz(s, 140, 402, 12, '#ff9a4a');
  titel(s, 360, 455, 'Reduktion: Erz → Eisen', { 'font-size': 20, fill: BP.TEXT2 });
  s.querySelectorAll('text').forEach((t) => { if (t.textContent === '?') t.setAttribute('font-size', '30'); });
  return gross(s, 20);
}

// ================================================================ Konverter (Blueprint, FK S. 346)
/** Sauerstoffaufblas-Verfahren: ein Schritt (0 bis 3). frage: Schrittname als «?». */
export function konverter(schritt: 0 | 1 | 2 | 3, o: { frage?: boolean } = {}) {
  const s = bpBlatt(380, 'Konverter');
  const winkel = [-55, 0, 75, -100][schritt];
  const g = e('g', { transform: `rotate(${winkel} 320 200)` });
  // Gefäss
  g.append(e('path', { d: 'M240,110 L270,80 L370,80 L400,110 L410,280 Q320,320 230,280 Z', fill: url(s, 'metallV'), stroke: '#9aa3ae', 'stroke-width': 3 }));
  g.append(e('path', { d: 'M256,116 L280,94 L360,94 L384,116 L392,272 Q320,302 248,272 Z', fill: '#140f0c' }));
  const voll = schritt < 3;
  if (voll) {
    g.append(e('path', { d: 'M250,205 L390,205 L392,272 Q320,302 248,272 Z', fill: '#ff6b2b', filter: url(s, 'schein') }));
    g.append(e('rect', { x: 250, y: 195, width: 140, height: 10, fill: '#d9c27a' }));
  } else {
    g.append(e('path', { d: 'M252,250 L388,250 L392,272 Q320,302 248,272 Z', fill: '#d9c27a' }));
  }
  // Ausgussloch seitlich
  g.append(e('rect', { x: 396, y: 120, width: 22, height: 14, fill: '#6a6f77' }));
  // Zapfen
  g.append(e('circle', { cx: 320, cy: 200, r: 10, fill: '#cfd3da' }));
  s.append(e('rect', { x: 150, y: 194, width: 70, height: 12, fill: url(s, 'gussH') }), e('rect', { x: 420, y: 194, width: 70, height: 12, fill: url(s, 'gussH') }));
  s.append(g);
  if (schritt === 0) {
    strahl(s, [[530, 60], [445, 120]], '#ff7a3a', 6);
    titel(s, 530, 50, 'Roheisen', { 'font-size': 16 });
    titel(s, 140, 120, '+ Schrott', { 'font-size': 16 });
  }
  if (schritt === 1) {
    s.append(e('rect', { x: 312, y: 20, width: 16, height: 150, fill: url(s, 'silberV') }));
    strahl(s, [[320, 170], [320, 192]], BP.STRAHL_BLAU, 5);
    titel(s, 420, 40, 'O₂ 8 … 12 bar', { 'font-size': 17, roh: 1 });
    titel(s, 170, 70, '+ Kalk', { 'font-size': 16 });
  }
  if (schritt === 2) {
    strahl(s, [[255, 245], [240, 320]], '#ff7a3a', 6);
    s.append(e('path', { d: 'M190,315 L290,315 L280,365 L200,365 Z', fill: url(s, 'gussV') }));
    titel(s, 470, 350, 'Giesspfanne', { 'font-size': 16 });
  }
  if (schritt === 3) {
    strahl(s, [[200, 190], [175, 300]], '#e6d28a', 6);
    titel(s, 470, 350, 'Schlackenkübel', { 'font-size': 16 });
  }
  titel(s, 320, 24 + (schritt === 1 ? 330 : 0), `${schritt + 1}. ${o.frage ? '?' : KONV[schritt].t}`, { 'font-size': 20, fill: o.frage ? BP.F : BP.TEXT });
  return gross(s, 20);
}

// ================================================================ Energie (FK S. 409)
export function energie(o: { frage?: string } = {}) {
  const s = blatt(370, 'Energie für 1 t Werkstoff');
  txt(s, 20, 30, 'Energie in kWh für 1 t Werkstoff', { 'font-size': 18, fill: C.GRAU });
  const sc = 360 / 16000;
  ENERGIE_MET.forEach((r, i) => {
    const y = 60 + i * 88;
    txt(s, 20, y + 40, r.w, { 'font-size': 18, 'font-weight': 600 });
    s.append(el('rect', { x: 170, y, width: r.primaer * sc, height: 30, fill: '#f0b48a', stroke: C.V }));
    s.append(el('rect', { x: 170, y: y + 36, width: r.rec * sc, height: 30, fill: '#a7d7b3', stroke: C.M }));
    const fr = o.frage === r.w;
    txt(s, 176 + r.primaer * sc, y + 22, fr ? '?' : fmt(r.primaer, 0), { 'font-size': 17, fill: fr ? C.F : C.V });
    txt(s, 176 + r.rec * sc, y + 58, fmt(r.rec, 0), { 'font-size': 17, fill: C.M });
  });
  s.append(el('rect', { x: 170, y: 336, width: 18, height: 14, fill: '#f0b48a', stroke: C.V }));
  txt(s, 194, 349, 'aus Erz', { 'font-size': 16, fill: C.V });
  s.append(el('rect', { x: 340, y: 336, width: 18, height: 14, fill: '#a7d7b3', stroke: C.M }));
  txt(s, 364, 349, 'aus Schrott', { 'font-size': 16, fill: C.M });
  return gross(s, 20);
}

// ================================================================ Rangfolge (Abfall, Schutzmassnahmen)
/** Treppe: oberste Stufe = erste Wahl. frage = Index mit «?». */
export function rangfolge(titelText: string, stufen: readonly string[], o: { frage?: number; oben?: string; unten?: string } = {}) {
  const n = stufen.length, h = 50;
  const s = blatt(70 + n * (h + 8) + 40, titelText);
  txt(s, 20, 30, titelText, { 'font-size': 19, 'font-weight': 700 });
  stufen.forEach((t, i) => {
    const y = 50 + i * (h + 8);
    const w = 600 - i * 40, x = 20 + i * 20;
    const fr = o.frage === i;
    box(s, x, y, w, h, { fill: fr ? '#fde7ef' : i === 0 ? '#e5f3e9' : '#eef3f9', stroke: fr ? C.F : C.INK });
    txt(s, x + 14, y + 32, `${i + 1}.`, { 'font-size': 19, 'font-weight': 700, fill: C.GRAU });
    txt(s, x + 48, y + 32, fr ? '?' : t, { 'font-size': fr ? 24 : 18, fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 400 });
  });
  const yE = 50 + n * (h + 8) + 22;
  txt(s, 20, yE, `↑ ${o.oben ?? 'zuerst'}   ↓ ${o.unten ?? 'zuletzt'}`, { 'font-size': 17, fill: C.GRAU });
  return gross(s, 20);
}

// ================================================================ GHS-Piktogramme (eigene Zeichnung, TB S. 415)
/** Ein Piktogramm (Raute) mit Mittelpunkt cx, cy und halber Diagonale r in ein Bild zeichnen. */
export function ghsRaute(s: S, cx: number, cy: number, r: number, code: Ghs | '?') {
  const g = el('g', { 'data-ghs': code });
  g.append(el('path', { d: `M${cx},${cy - r} L${cx + r},${cy} L${cx},${cy + r} L${cx - r},${cy} Z`, fill: '#fff', stroke: ROT, 'stroke-width': r * 0.11, 'stroke-linejoin': 'miter' }));
  const k = r / 60; // Symbol im Raster −30 … +30
  const sym = el('g', { transform: `translate(${cx},${cy}) scale(${k})`, fill: '#111', stroke: 'none' });
  const p = (d: string, o: Record<string, string | number> = {}) => sym.append(el('path', { d, ...o }));
  const flamme = (dx: number, dy: number, f = 1) => p(`M${dx},${dy + 14 * f} C${dx - 14 * f},${dy + 12 * f} ${dx - 13 * f},${dy - 4 * f} ${dx - 4 * f},${dy - 16 * f} C${dx - 4 * f},${dy - 8 * f} ${dx + 1 * f},${dy - 6 * f} ${dx + 2 * f},${dy - 20 * f} C${dx + 10 * f},${dy - 10 * f} ${dx + 15 * f},${dy - 2 * f} ${dx + 11 * f},${dy + 8 * f} C${dx + 9 * f},${dy + 13 * f} ${dx + 4 * f},${dy + 14 * f} ${dx},${dy + 14 * f} Z`);
  switch (code) {
    case 'GHS01':
      sym.append(el('circle', { cx: -8, cy: 10, r: 11 }));
      [[-30, -2], [-22, -22], [0, -30], [18, -22], [26, -4], [20, 14]].forEach(([x, y]) => sym.append(el('line', { x1: -6, y1: 6, x2: x, y2: y, stroke: '#111', 'stroke-width': 3 })));
      [[16, -10], [8, -24], [-24, -12], [24, 6]].forEach(([x, y]) => sym.append(el('rect', { x, y, width: 6, height: 4, transform: `rotate(30 ${x} ${y})` })));
      break;
    case 'GHS02':
      flamme(0, -4, 1.3);
      sym.append(el('rect', { x: -20, y: 18, width: 40, height: 5 }));
      break;
    case 'GHS03':
      flamme(0, -14, 1.05);
      sym.append(el('circle', { cx: 0, cy: 8, r: 11, fill: 'none', stroke: '#111', 'stroke-width': 6 }));
      sym.append(el('rect', { x: -20, y: 23, width: 40, height: 5 }));
      break;
    case 'GHS04':
      sym.append(el('g', { transform: 'rotate(-30)' }, el('rect', { x: -26, y: -8, width: 42, height: 16, rx: 7 }), el('rect', { x: 15, y: -4, width: 8, height: 8 }), el('rect', { x: 22, y: -6, width: 4, height: 12 })));
      break;
    case 'GHS05':
      // zwei Reagenzgläser mit Tropfen, darunter Fläche und Hand
      sym.append(el('rect', { x: -30, y: -26, width: 22, height: 7, transform: 'rotate(18 -30 -26)', fill: 'none', stroke: '#111', 'stroke-width': 2.5 }));
      sym.append(el('rect', { x: 6, y: -26, width: 22, height: 7, transform: 'rotate(-18 28 -26)', fill: 'none', stroke: '#111', 'stroke-width': 2.5 }));
      [[-12, -10], [-12, -2], [14, -10], [14, -2]].forEach(([x, y]) => sym.append(el('circle', { cx: x, cy: y, r: 2.2 })));
      p('M-30,10 L-4,10 L-4,14 L-10,14 L-12,18 L-16,14 L-30,14 Z');
      p('M4,12 L24,12 L28,6 L30,8 L28,14 L30,18 L4,18 Z');
      sym.append(el('rect', { x: -30, y: 22, width: 60, height: 5 }));
      break;
    case 'GHS06':
      sym.append(el('line', { x1: -24, y1: 4, x2: 24, y2: 26, stroke: '#111', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      sym.append(el('line', { x1: 24, y1: 4, x2: -24, y2: 26, stroke: '#111', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      sym.append(el('ellipse', { cx: 0, cy: -10, rx: 16, ry: 15 }));
      sym.append(el('rect', { x: -8, y: 0, width: 16, height: 12, rx: 3 }));
      sym.append(el('circle', { cx: -6, cy: -10, r: 4.5, fill: '#fff' }), el('circle', { cx: 6, cy: -10, r: 4.5, fill: '#fff' }));
      sym.append(el('path', { d: 'M0,-4 L-2.5,1 L2.5,1 Z', fill: '#fff' }));
      break;
    case 'GHS07':
      p('M-6,-28 L6,-28 L4,10 L-4,10 Z');
      sym.append(el('circle', { cx: 0, cy: 20, r: 5.5 }));
      break;
    case 'GHS08':
      sym.append(el('circle', { cx: 0, cy: -20, r: 9 }));
      p('M-26,28 L-24,0 Q-22,-8 -12,-9 L12,-9 Q22,-8 24,0 L26,28 Z');
      p('M0,-4 L3,4 L11,2 L5,8 L10,15 L2,12 L0,20 L-2,12 L-10,15 L-5,8 L-11,2 L-3,4 Z', { fill: '#fff' });
      break;
    case 'GHS09':
      p('M-24,26 L-20,-6 L-22,-6 L-26,-14 L-21,-10 L-20,-22 L-17,-10 L-12,-18 L-15,-6 L-17,26 Z');
      p('M-6,18 Q6,8 20,14 L26,8 L24,20 L26,26 L20,20 Q6,26 -6,18 Z');
      sym.append(el('rect', { x: -30, y: 26, width: 60, height: 3 }));
      break;
    case '?':
      sym.append(el('text', { x: 0, y: 16, 'font-size': 46, 'font-weight': 700, 'text-anchor': 'middle', fill: C.F }, document.createTextNode('?')));
      break;
  }
  g.append(sym);
  s.append(g);
  return g;
}

/** Einzelnes Piktogramm, gross. mitText: Code, Symbolname und Signalwort darunter. */
export function ghs(code: Ghs | '?', o: { mitText?: boolean } = {}) {
  const s = blatt(o.mitText ? 330 : 270, 'GHS-Piktogramm');
  ghsRaute(s, 320, 130, 110, code);
  if (o.mitText && code !== '?') {
    mitte(s, 320, 280, `${code} · ${GHS[code].symbol}`, { 'font-size': 19, 'font-weight': 600 });
    mitte(s, 320, 310, GHS[code].wort, { 'font-size': 19, fill: ROT, 'font-weight': 700 });
  }
  return gross(s, 20);
}

/** Mehrere Piktogramme nebeneinander (max. 4), mit Code darunter. frage = Index, der «?» zeigt. */
export function ghsReihe(codes: (Ghs | '?')[], o: { ohneCode?: boolean; nr?: boolean } = {}) {
  const n = codes.length;
  const r = n <= 2 ? 95 : n === 3 ? 82 : 66;
  const s = blatt(2 * r + (o.ohneCode && !o.nr ? 40 : 80), 'GHS-Piktogramme');
  const dx = 640 / n;
  codes.forEach((c, i) => {
    const cx = dx * i + dx / 2;
    ghsRaute(s, cx, r + 16, r, c);
    if (o.nr) mitte(s, cx, 2 * r + 56, String.fromCharCode(65 + i), { 'font-size': 22, 'font-weight': 700 });
    else if (!o.ohneCode) mitte(s, cx, 2 * r + 56, c, { 'font-size': 19, 'font-weight': 600 });
  });
  return gross(s, 20);
}

/** Alle neun Piktogramme (3 × 3) mit Code und Signalwort wie TB S. 415. */
export function ghsTafel() {
  const s = blatt(3 * 215 + 10, 'GHS-Piktogramme GHS01 bis GHS09');
  (Object.keys(GHS) as Ghs[]).forEach((c, i) => {
    const cx = 107 + (i % 3) * 213, cy = 85 + Math.floor(i / 3) * 215;
    ghsRaute(s, cx, cy, 72, c);
    mitte(s, cx, cy + 102, c, { 'font-size': 20, 'font-weight': 700 });
    mitte(s, cx, cy + 126, GHS[c].wort, { 'font-size': 20, fill: ROT });
  });
  return gross(s, 20);
}

/** Etikett eines Gefahrstoffs: Name, Piktogramme, Signalwort, H- und P-Sätze (Codes). ohne: was als «?» erscheint. */
export function etikett(st: Gefstoff, o: { ohne?: 'wort' | 'name' | 'h' } = {}) {
  const n = st.ghs.length;
  const r = n <= 2 ? 62 : 50;
  const s = blatt(380, `Etikett ${st.name}`);
  s.append(el('rect', { x: 20, y: 14, width: 600, height: 350, rx: 10, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 40, 52, o.ohne === 'name' ? 'Stoff: ?' : st.name, { 'font-size': 24, 'font-weight': 700, fill: o.ohne === 'name' ? C.F : C.INK });
  st.ghs.forEach((c, i) => ghsRaute(s, 40 + r + i * (2 * r + 12), 80 + r, r, c));
  const yW = 80 + 2 * r + 42;
  txt(s, 40, yW, o.ohne === 'wort' ? 'Signalwort: ?' : st.wort, { 'font-size': 24, 'font-weight': 700, fill: o.ohne === 'wort' ? C.F : ROT });
  const hs = st.h.join(' · '), ps = st.p.slice(0, 4).join(' · ');
  txt(s, 40, yW + 36, o.ohne === 'h' ? 'H-Sätze: ?' : hs, { 'font-size': hs.length > 34 ? 17 : 19, fill: o.ohne === 'h' ? C.F : C.INK });
  txt(s, 40, yW + 66, ps, { 'font-size': ps.length > 34 ? 17 : 19, fill: C.GRAU });
  return gross(s, 20);
}

// ================================================================ Sicherheitszeichen (TB S. 421)
const ZF: Record<Zeichen, string> = { E: '#1a8a3c', F: '#d0021b', M: '#1f5fae', P: '#d0021b', W: '#f6c400' };
/** Ein Sicherheitszeichen nach Form und Farbe (ohne genaues Symbol). */
export function zeichenForm(s: S, cx: number, cy: number, r: number, z: Zeichen | '?') {
  if (z === '?') { txt(s, cx, cy + 14, '?', { 'font-size': 40, 'text-anchor': 'middle', fill: C.F, 'font-weight': 700 }); return; }
  const f = ZF[z];
  if (z === 'W') {
    s.append(el('path', { d: `M${cx},${cy - r} L${cx + r * 1.1},${cy + r * 0.8} L${cx - r * 1.1},${cy + r * 0.8} Z`, fill: f, stroke: '#111', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    s.append(el('rect', { x: cx - 4, y: cy - r * 0.45, width: 8, height: r * 0.7, fill: '#111' }), el('circle', { cx, cy: cy + r * 0.48, r: 5, fill: '#111' }));
  } else if (z === 'P') {
    s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: f, 'stroke-width': r * 0.18 }));
    s.append(el('line', { x1: cx - r * 0.68, y1: cy - r * 0.68, x2: cx + r * 0.68, y2: cy + r * 0.68, stroke: f, 'stroke-width': r * 0.16 }));
  } else if (z === 'M') {
    s.append(el('circle', { cx, cy, r, fill: f }));
    s.append(el('rect', { x: cx - 4, y: cy - r * 0.55, width: 8, height: r * 0.75, fill: '#fff' }), el('circle', { cx, cy: cy + r * 0.45, r: 5, fill: '#fff' }));
  } else {
    s.append(el('rect', { x: cx - r, y: cy - r * 0.8, width: 2 * r, height: 1.6 * r, rx: 4, fill: f }));
    if (z === 'E') { s.append(el('rect', { x: cx - 6, y: cy - r * 0.5, width: 12, height: r, fill: '#fff' }), el('rect', { x: cx - r * 0.5, y: cy - 6, width: r, height: 12, fill: '#fff' })); }
    else s.append(el('rect', { x: cx - r * 0.25, y: cy - r * 0.55, width: r * 0.5, height: r * 1.1, rx: 6, fill: '#fff' }));
  }
}
export function sicherheitszeichen(zs: (Zeichen | '?')[], o: { namen?: boolean; nr?: boolean } = {}) {
  const n = zs.length, dx = 640 / n, r = n <= 3 ? 60 : 48;
  const s = blatt(2 * r + 90, 'Sicherheitszeichen');
  zs.forEach((z, i) => {
    const cx = dx * i + dx / 2;
    zeichenForm(s, cx, r + 24, r, z);
    if (o.nr) mitte(s, cx, 2 * r + 70, String.fromCharCode(65 + i), { 'font-size': 22, 'font-weight': 700 });
    else if (o.namen && z !== '?') mitte(s, cx, 2 * r + 70, ZEICHEN[z].name.replace('zeichen', '-'), { 'font-size': 17 });
  });
  return gross(s, 20);
}
