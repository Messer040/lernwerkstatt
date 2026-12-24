// Bilder für «Zeichnungen lesen», Teil Schwenkhebel und Blechhebel (Paket P37).
// Eigene Bauteile nach der Art von NA S. 502–505 (Schwenkhebel komplett, Gehäuse roh/bearbeitet) und S. 508 (Hebel, Blech).
import { C, LB, MASS, blatt, el, line, massH, massV, txt } from '../../../core/draw/svg';
import { symbol as oSym } from '../oberflaeche/bilder';
import { marke, mitte, schraffur, verdeckt } from './bilder';

type S = SVGSVGElement;
const K = LB.breit;
const R = (s: S, x: number, y: number, w: number, h: number, f = '#fff', sw: number = K, rx = 0) =>
  s.append(el('rect', { x, y, width: w, height: h, rx, fill: f, stroke: C.INK, 'stroke-width': sw }));

// ================================================================= Schwenkhebel: Explosionsdarstellung

export type HPos = 'hebel' | 'griff' | 'welle' | 'gehaeuse' | 'buchse' | 'feder' | 'scheibe' | 'ring';
/** Reihenfolge auf der Achse von links nach rechts = Montagereihenfolge von aussen nach innen. */
export const HPOS: HPos[] = ['griff', 'hebel', 'welle', 'gehaeuse', 'buchse', 'feder', 'scheibe', 'ring'];
export const HPOS_NAME: Record<HPos, string> = {
  griff: 'Ballengriff', hebel: 'Hebel', welle: 'Schwenkwelle', gehaeuse: 'Gehäuse', buchse: 'Gleitlagerbuchse', feder: 'Druckfeder', scheibe: 'Scheibe', ring: 'Sicherungsring',
};

/** Schwenkhebel in Explosionsdarstellung: alle Teile auseinandergezogen auf einer Montageachse. nummern = Positionsnummern. */
export function schwenkhebel(o: { nummern?: HPos[] } = {}): S {
  const s = blatt(330, 'Schwenkhebel, Explosionsdarstellung');
  const cy = 200;
  // Montageachse
  mitte(s, 20, cy, 625, cy);
  // Hebel (senkrecht) mit Nabe, Ballengriff oben
  R(s, 70, 84, 26, 140, '#fff', K, 6);
  R(s, 58, cy - 22, 50, 44, '#fff', K, 8);
  mitte(s, 83, 40, 83, 236);
  s.append(el('circle', { cx: 83, cy: 56, r: 22, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  R(s, 76, 76, 14, 12);
  // Schwenkwelle mit Absatz und Nut für den Sicherungsring rechts
  R(s, 130, cy - 12, 70, 24);
  R(s, 200, cy - 9, 150, 18);
  line(s, 336, cy - 9, 336, cy + 9, { 'stroke-width': 1.2 }); line(s, 340, cy - 9, 340, cy + 9, { 'stroke-width': 1.2 });
  // Gehäuse (Lagerbock) mit verdeckter Bohrung
  s.append(el('path', { d: `M378,${cy + 70} L378,${cy - 70} Q378,${cy - 84} 392,${cy - 84} L448,${cy - 84} Q462,${cy - 84} 462,${cy - 70} L462,${cy + 70} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  R(s, 362, cy + 70, 116, 18);
  verdeckt(s, 378, cy - 14, 462, cy - 14); verdeckt(s, 378, cy + 14, 462, cy + 14);
  // Gleitlagerbuchse (Bund links)
  R(s, 482, cy - 16, 6, 32); R(s, 488, cy - 12, 28, 24);
  // Druckfeder (Seitenansicht vereinfacht)
  const fx = 528, fw = 44;
  let d = `M${fx},${cy - 13}`;
  for (let i = 0; i < 6; i++) d += ` L${fx + (i + 0.5) * (fw / 6)},${cy + 13} L${fx + (i + 1) * (fw / 6)},${cy - 13}`;
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  // Scheibe, Sicherungsring
  R(s, 584, cy - 15, 6, 30);
  R(s, 604, cy - 16, 4, 32, '#222', 1);
  s.append(el('circle', { cx: 606, cy: cy - 20, r: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
  const ORT: Record<HPos, [number, number, number, number]> = {
    griff: [150, 50, 104, 56],
    hebel: [30, 130, 72, 130],
    welle: [250, 120, 260, cy - 9],
    gehaeuse: [420, 60, 430, cy - 84],
    buchse: [500, 120, 502, cy - 12],
    feder: [550, 270, 550, cy + 12],
    scheibe: [580, 120, 587, cy - 15],
    ring: [620, 270, 606, cy + 16],
  };
  (o.nummern ?? []).forEach((p, i) => marke(s, ORT[p][0], ORT[p][1], String(i + 1), { zu: [ORT[p][2], ORT[p][3]] }));
  return s;
}

/**
 * Gehäuse des Schwenkhebels in zwei Fabrikationszuständen (Vorderansicht, Teilschnitt durch die Bohrung).
 * roh: Gussteil mit Formschrägen, Gussradien und Bearbeitungszugabe. fertig: Bohrung ⌀20 H7 und Fussfläche bearbeitet.
 */
export function gehaeuse(zustand: 'roh' | 'fertig', o: { zugabe?: number; frage?: boolean } = {}): S {
  const s = blatt(330, zustand === 'roh' ? 'Gehäuse roh (Gussteil)' : 'Gehäuse bearbeitet');
  const hat = schraffur(s, 'g', 45, 8);
  const x0 = 200, y0 = 70, w = 240, h = 190, cx = x0 + w / 2;
  const sch = zustand === 'roh' ? 10 : 0; // Formschräge oben schmaler
  const rr = zustand === 'roh' ? 14 : 3;
  s.append(el('path', {
    d: `M${x0},${y0 + h} L${x0 + sch},${y0 + rr} Q${x0 + sch},${y0} ${x0 + sch + rr},${y0} L${x0 + w - sch - rr},${y0} Q${x0 + w - sch},${y0} ${x0 + w - sch},${y0 + rr} L${x0 + w},${y0 + h} Z`,
    fill: hat, stroke: C.INK, 'stroke-width': K,
  }));
  // Bohrung: roh vorgegossen kleiner, fertig ⌀20 H7
  const rb = zustand === 'roh' ? 22 : 30, yb = y0 + 80;
  s.append(el('rect', { x: x0 - 2, y: yb - rb, width: w + 4, height: 2 * rb, fill: '#fff', stroke: 'none' }));
  line(s, x0 + (sch * (h - (yb - rb - y0))) / h, yb - rb, x0 + w - (sch * (h - (yb - rb - y0))) / h, yb - rb, { 'stroke-width': K });
  line(s, x0 + (sch * (h - (yb + rb - y0))) / h, yb + rb, x0 + w - (sch * (h - (yb + rb - y0))) / h, yb + rb, { 'stroke-width': K });
  // Bohrungskante an beiden Seitenflächen, hinter der Schnittebene (TB S. 74)
  const ein = (y: number) => (sch * (h - (y - y0))) / h;
  line(s, x0 + ein(yb - rb), yb - rb, x0 + ein(yb + rb), yb + rb, { 'stroke-width': K });
  line(s, x0 + w - ein(yb - rb), yb - rb, x0 + w - ein(yb + rb), yb + rb, { 'stroke-width': K });
  mitte(s, x0 - 30, yb, x0 + w + 30, yb); mitte(s, cx, y0 - 20, cx, y0 + h + 20);
  if (zustand === 'roh') {
    // links oben: rechts steht das Höhenmass
    txt(s, x0 - 22, 92, 'Formschräge', { 'font-size': 17, fill: C.GRAU, 'text-anchor': 'end' });
    line(s, x0 - 18, 88, x0 + ein(112), 112, { stroke: C.GRAU });
    line(s, cx - 50, y0 + h, cx - 80, y0 + h + 34); line(s, cx - 80, y0 + h + 34, cx - 220, y0 + h + 34);
    oSym(s, cx - 150, y0 + h + 34, { art: 'spanend', zugabe: String(o.zugabe ?? 3) });
    txt(s, 20, 40, 'Rohteil: gegossen, Radien und Formschrägen', { 'font-size': 16 });
    massV(s, yb - rb, yb + rb, x0 - 46, '⌀14', x0);
  } else {
    line(s, cx - 50, y0 + h, cx - 80, y0 + h + 34); line(s, cx - 80, y0 + h + 34, cx - 220, y0 + h + 34);
    oSym(s, cx - 200, y0 + h + 34, { art: 'spanend', ra: 'Ra 3,2' });
    txt(s, 20, 40, 'Fertigteil: Bohrung und Fussfläche bearbeitet', { 'font-size': 16 });
    massV(s, yb - rb, yb + rb, x0 - 46, '⌀20 H7', x0);
  }
  const hoehe = zustand === 'roh' ? (o.frage ? '?' : String(60 + (o.zugabe ?? 3))) : '60';
  massV(s, y0, y0 + h, x0 + w + 50, hoehe, x0 + w);
  return s;
}

// ================================================================= Blechhebel

/**
 * Gebogener Blechhebel: Seitenansicht mit Biegung (oben) und Abwicklung (unten).
 * a, b = Aussenmasse der Schenkel, s = Blechdicke, r = Innenradius (mm). frage: 'L' = Länge der Abwicklung als «?».
 */
export function blechHebel(o: { a: number; b: number; s: number; r: number; frage?: boolean; mitSchnitt?: boolean }): S {
  const sv = blatt(400, 'Blechhebel: gebogen und Abwicklung');
  const k = 3, x0 = 90, yu = 170; // Unterkante waagrechter Schenkel aussen
  const A = o.a * k, Bv = o.b * k, s = o.s * k, r = o.r * k;
  // Seitenansicht: senkrechter Schenkel links (Höhe b), waagrechter Schenkel (Länge a) unten
  const ri = r, ra = r + s;
  const d = [
    `M${x0},${yu - Bv}`, `L${x0},${yu - ra}`, `A${ra},${ra} 0 0 0 ${x0 + ra},${yu}`, `L${x0 + A},${yu}`, `L${x0 + A},${yu - s}`,
    `L${x0 + s + ri},${yu - s}`, `A${ri},${ri} 0 0 1 ${x0 + s},${yu - s - ri}`, `L${x0 + s},${yu - Bv}`, 'Z',
  ].join(' ');
  sv.append(el('path', { d, fill: '#e9eef4', stroke: C.INK, 'stroke-width': K }));
  massH(sv, x0, x0 + A, yu + 34, String(o.a), yu, yu);
  massV(sv, yu - Bv, yu, x0 - 30, String(o.b), x0);
  txt(sv, x0 + A + 12, yu - 2, `s = ${String(o.s).replace('.', ',')}`, { 'font-size': MASS.schrift, fill: C.L });
  line(sv, x0 + s + ri * 0.3, yu - s - ri * 0.3, x0 + 70, yu - 70);
  txt(sv, x0 + 72, yu - 74, `R${String(o.r).replace('.', ',')}`, { 'font-size': MASS.schrift, fill: C.L });
  // Oberflächensymbol mit Verfahren
  oSym(sv, 380, 90, { art: 'spanlos', verf: 'laserstrahlgeschnitten', w: 46 });
  // Abwicklung unten (Rechteck mit Biegelinie), nicht bemasst ausser «?»
  const ya = 270, L = 470;
  const xa = 70;
  sv.append(el('rect', { x: xa, y: ya, width: L, height: 54, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  const xb = xa + L * (o.b / (o.a + o.b));
  line(sv, xb, ya, xb, ya + 54);
  sv.append(el('circle', { cx: xa + 40, cy: ya + 27, r: 10, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  sv.append(el('rect', { x: xa + L - 90, y: ya + 18, width: 50, height: 18, rx: 9, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  txt(sv, xa, ya - 14, 'Abwicklung', { 'font-size': 16, 'font-weight': 600 });
  if (o.frage) massH(sv, xa, xa + L, ya + 92, 'L = ?', ya + 54, ya + 54);
  return sv;
}
