// Bilder für «Lagerarten» (eigene Zeichnungen, vereinfacht, keine Buchbilder).
// Farben: Kräfte magenta, Längen blau, Geschwindigkeit orange. Ringe schraffiert, Wälzkörper hell.
import { C, blatt, el, kraft, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type G = SVGGElement;
const RAND = C.STAHLRAND;
const KOERPER = '#eef2f7';

export type Typ = 'rille' | 'zylinder' | 'nadel' | 'kegel' | 'schraeg' | 'pendelrolle' | 'axialrille' | 'axialpendel';
export const TYPEN: Typ[] = ['rille', 'zylinder', 'nadel', 'kegel', 'schraeg', 'pendelrolle', 'axialrille', 'axialpendel'];

export const NAME: Record<Typ, string> = {
  rille: 'Rillenkugellager',
  zylinder: 'Zylinderrollenlager',
  nadel: 'Nadellager',
  kegel: 'Kegelrollenlager',
  schraeg: 'Schrägkugellager',
  pendelrolle: 'Pendelrollenlager',
  axialrille: 'Axial-Rillenkugellager',
  axialpendel: 'Axial-Pendelrollenlager',
};

/** Grösse der Kraft, die das Lager aufnehmen kann: 0 keine, 1 klein, 2 mittel, 3 gross. r = radial, a = axial, beide = axial in beide Richtungen. */
export const KRAFT: Record<Typ, { r: 0 | 1 | 2 | 3; a: 0 | 1 | 2 | 3; beide: boolean }> = {
  rille: { r: 2, a: 1, beide: true },
  zylinder: { r: 3, a: 0, beide: false },
  nadel: { r: 3, a: 0, beide: false },
  kegel: { r: 3, a: 3, beide: false },
  schraeg: { r: 2, a: 2, beide: false }, // TB S. 280: radial gut, axial gut
  pendelrolle: { r: 3, a: 2, beide: true },
  axialrille: { r: 0, a: 2, beide: false },
  axialpendel: { r: 1, a: 3, beide: false },
};

/** Woran man das Lager im Schnitt erkennt (für Erklärungen). */
export const MERKMAL: Record<Typ, string> = {
  rille: 'eine Kugel, beide Ringe mit Rille, Ringe gleich hoch',
  zylinder: 'Rolle als Rechteck, Borde nur an einem Ring, der andere Ring ist glatt',
  nadel: 'lange, dünne Rolle, sehr kleine Bauhöhe',
  kegel: 'Rolle schräg zur Achse, Rolle wird zu einer Seite dünner',
  schraeg: 'eine Kugel, Schulter nur auf einer Seite, Druckrichtung schräg',
  pendelrolle: 'zwei Reihen tonnenförmige Rollen, Aussenring innen kugelig',
  axialrille: 'zwei Scheiben quer zur Achse, Kugeln dazwischen',
  axialpendel: 'Scheiben quer zur Achse, Rollen stark schräg (etwa 45°), Gehäusescheibe kugelig',
};

const CY = 150; // Mittellinie
const Y = (r: number) => CY - r;

const poly = (g: G, pts: number[][], fill: string, stroke: string = RAND) =>
  g.append(el('polygon', { points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill, stroke, 'stroke-width': 1.4 }));
const ring = (s: S, g: G, x1: number, x2: number, r1: number, r2: number) =>
  poly(g, [[x1, Y(r1)], [x2, Y(r1)], [x2, Y(r2)], [x1, Y(r2)]], ref(s, 'hat'));
const kugel = (g: G, x: number, r: number, rad = 20) =>
  g.append(el('circle', { cx: x, cy: Y(r), r: rad, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.6 }));
const rolle = (g: G, x1: number, x2: number, r1: number, r2: number) =>
  g.append(el('rect', { x: x1, y: Y(r2), width: x2 - x1, height: r2 - r1, rx: 2, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.6 }));
const tonne = (g: G, cx: number, r: number, rx: number, ry: number, deg: number) =>
  g.append(el('ellipse', { cx, cy: Y(r), rx, ry, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.6, transform: `rotate(${deg} ${cx} ${Y(r)})` }));

/** Kegelrolle mit Ringen. a = Neigung in Grad. Gibt die Rollenmitte und die Normale (Drucklinie) zurück. */
function kegelTeile(s: S, g: G, a = 18) {
  const w = (a * Math.PI) / 180;
  const u = [Math.cos(w), -Math.sin(w)], n = [Math.sin(w), Math.cos(w)];
  const c = [320, Y(80)];
  const P = (t: number, h: number) => [c[0] + u[0] * t + n[0] * h, c[1] + u[1] * t + n[1] * h];
  const lo1 = P(-34, 12), lo2 = P(34, 17), up1 = P(-34, -12), up2 = P(34, -17);
  const at = (p1: number[], p2: number[], x: number) => p1[1] + ((p2[1] - p1[1]) * (x - p1[0])) / (p2[0] - p1[0]);
  poly(g, [[270, Y(40)], [370, Y(40)], [370, at(lo1, lo2, 370) - 16], [358, at(lo1, lo2, 358) - 16], [358, at(lo1, lo2, 358)], [270, at(lo1, lo2, 270)]], ref(s, 'hat'));
  poly(g, [[270, at(up1, up2, 270)], [370, at(up1, up2, 370)], [370, Y(120)], [270, Y(120)]], ref(s, 'hat'));
  poly(g, [lo1, lo2, up2, up1], KOERPER, C.INK);
  return { c, n };
}

/** Obere Hälfte eines Lagers im Schnitt in die Gruppe g (Mitte x = 320). */
function haelfte(s: S, g: G, typ: Typ) {
  if (typ === 'rille') {
    ring(s, g, 270, 370, 40, 69); // Schultern neben der Kugel: Die Kugel liegt in der Rille
    ring(s, g, 270, 370, 91, 120);
    kugel(g, 320, 80);
  } else if (typ === 'zylinder') {
    ring(s, g, 270, 370, 40, 62);
    poly(g, [[270, Y(120)], [370, Y(120)], [370, Y(84)], [356, Y(84)], [356, Y(98)], [284, Y(98)], [284, Y(84)], [270, Y(84)]], ref(s, 'hat'));
    rolle(g, 286, 354, 62, 98);
  } else if (typ === 'nadel') {
    ring(s, g, 265, 375, 48, 62);
    poly(g, [[265, Y(98)], [375, Y(98)], [375, Y(72)], [366, Y(72)], [366, Y(80)], [274, Y(80)], [274, Y(72)], [265, Y(72)]], ref(s, 'hat'));
    rolle(g, 276, 364, 62, 80);
  } else if (typ === 'kegel') {
    kegelTeile(s, g);
  } else if (typ === 'schraeg') {
    poly(g, [[270, Y(40)], [370, Y(40)], [370, Y(74)], [338, Y(74)], [338, Y(62)], [270, Y(62)]], ref(s, 'hat'));
    poly(g, [[270, Y(120)], [370, Y(120)], [370, Y(98)], [302, Y(98)], [302, Y(86)], [270, Y(86)]], ref(s, 'hat'));
    kugel(g, 320, 80);
    const w = (30 * Math.PI) / 180, L = 46;
    g.append(el('line', { x1: 320 - L * Math.sin(w), y1: Y(80) - L * Math.cos(w), x2: 320 + L * Math.sin(w), y2: Y(80) + L * Math.cos(w), stroke: C.GRAU, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 }));
  } else if (typ === 'pendelrolle') {
    poly(g, [[270, Y(40)], [370, Y(40)], [370, Y(69)], [326, Y(73)], [326, Y(79)], [314, Y(79)], [314, Y(73)], [270, Y(69)]], ref(s, 'hat'));
    const h = Math.sqrt(100 * 100 - 50 * 50);
    g.append(el('path', { d: `M270,${Y(120)} L370,${Y(120)} L370,${Y(h)} A100,100 0 0 0 270,${Y(h)} Z`, fill: ref(s, 'hat'), stroke: RAND, 'stroke-width': 1.4 }));
    const k = (sg: number) => tonne(g, 320 + sg * 23, 85, 21, 12, sg * 15);
    k(-1); k(1);
  } else if (typ === 'axialrille') {
    ring(s, g, 280, 306, 40, 106);
    ring(s, g, 334, 360, 52, 120);
    kugel(g, 320, 82);
  } else {
    // Axialpendelrollenlager: Rollen um 45° geneigt
    const w = Math.PI / 4, u = [Math.cos(w), -Math.sin(w)], n = [Math.sin(w), Math.cos(w)], c = [320, Y(80)];
    const P = (t: number, h: number) => [c[0] + u[0] * t + n[0] * h, c[1] + u[1] * t + n[1] * h];
    const a1 = P(-30, -12), a2 = P(30, -12), b1 = P(-30, 12), b2 = P(30, 12);
    poly(g, [a1, a2, [a2[0], Y(122)], [268, Y(122)], [268, a1[1]]], ref(s, 'hat'));
    poly(g, [b1, b2, [372, b2[1]], [372, Y(40)], [b1[0], Y(40)]], ref(s, 'hat'));
    tonne(g, c[0], 80, 25, 12, -45);
  }
}

/** Zwei Teile im Schnitt stossen aneinander: Der Aussenring (zuletzt gezeichnetes Teil) wird gegengleich schraffiert. */
function gegengleich(s: S, g: G) {
  const id = `${s.getAttribute('data-mid')}hat2`;
  if (!s.querySelector(`[id="${id}"]`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
      el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  }
  const ringe = [...g.children].filter((e) => e.getAttribute('fill') === ref(s, 'hat'));
  ringe[ringe.length - 1]?.setAttribute('fill', `url(#${id})`);
}
/** Gespiegelte Gruppe: Muster tauschen, damit jedes Teil in beiden Hälften gleich gerichtet schraffiert ist. */
function musterTauschen(s: S, g: G) {
  const a = ref(s, 'hat'), b = ref(s, 'hat2');
  [...g.children].forEach((e) => { const f = e.getAttribute('fill'); if (f === a) e.setAttribute('fill', b); else if (f === b) e.setAttribute('fill', a); });
}

/** Richtung der Axialkraft auf die Welle, die das Lager aufnehmen kann: r = nach rechts (→), l = nach links (←), b = beide, null = keine. */
export const RICHTUNG: Record<Typ, 'r' | 'l' | 'b' | null> = {
  rille: 'b', zylinder: null, nadel: null, kegel: 'l', schraeg: 'l', pendelrolle: 'b', axialrille: 'r', axialpendel: 'l',
};
/** Pfeillänge für Grösse 0–3 (kein, klein, mittel, gross). */
export const PFEIL_LEN = [0, 28, 46, 66];

/** Kraftpfeil in eine Gruppe (für Vorschau beim Pfeile-Setzen). */
export function pfeilIn(s: S, g: Element, x1: number, y1: number, x2: number, y2: number, o: { label?: string; lx?: number; ly?: number; strich?: boolean } = {}) {
  g.append(el('line', { x1, y1, x2, y2, stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F'), ...(o.strich ? { 'stroke-dasharray': '6 4' } : {}) }));
  if (o.label) g.append(txt(s, o.lx ?? 0, o.ly ?? 0, o.label, { fill: C.F, 'font-weight': 600 }));
}

/**
 * Radial- und Axialpfeile an einem Lager mit Mitte cx (Bild von lagerSchnitt bzw. zweiLager).
 * r, a = Grösse 0–3, ri = Richtung der Axialkraft auf die Welle. Ohne Grösse (a = null) gestrichelt in mittlerer Länge.
 */
export function lagerPfeile(s: S, g: Element, cx: number, r: number, ri: 'r' | 'l' | 'b' | null, a: number | null, o: { labels?: boolean } = {}) {
  if (r) {
    const L = PFEIL_LEN[r];
    pfeilIn(s, g, cx, CY - 14 - L / 2, cx, CY - 14 + L / 2, o.labels ? { label: 'F_r', lx: cx + 10, ly: CY - 22 } : {});
  }
  if (!ri) return;
  const L = PFEIL_LEN[a ?? 2], strich = a === null;
  // Pfeil zeigt von aussen auf das Lager: von links = Kraft nach rechts
  if (ri === 'r' || ri === 'b') pfeilIn(s, g, cx - 65 - L, CY + 24, cx - 65, CY + 24, { strich, ...(o.labels ? { label: 'F_a', lx: cx - 65 - L, ly: CY + 48 } : {}) });
  if (ri === 'l' || ri === 'b') pfeilIn(s, g, cx + 65 + L, CY + 24, cx + 65, CY + 24, { strich, ...(o.labels ? { label: 'F_a', lx: cx + 45 + L, ly: CY + 48 } : {}) });
}

/** Kanten der offenen Bohrung (x, Radius) je Lagerart: An jeder Stirnseite der Ringbohrung eine breite Volllinie quer über die Öffnung (TB S. 74, NA Fig. 50/1). */
function bohrKanten(typ: Typ): [number, number][] {
  if (typ === 'nadel') return [[265, 48], [375, 48]];
  if (typ === 'axialrille') return [[280, 40], [306, 40], [334, 52], [360, 52]];
  if (typ === 'axialpendel') {
    const w = Math.PI / 4, c = [320, Y(80)];
    const a1 = [c[0] - 30 * Math.cos(w) - 12 * Math.sin(w), c[1] + 30 * Math.sin(w) - 12 * Math.cos(w)];
    const b1x = c[0] - 30 * Math.cos(w) + 12 * Math.sin(w), ra = CY - a1[1];
    return [[268, ra], [a1[0], ra], [b1x, 40], [372, 40]];
  }
  return [[270, 40], [370, 40]];
}

/** Ein Lager im Schnitt (beide Hälften) mit Mitte cx. */
function lagerBild(s: S, typ: Typ, cx: number) {
  const g = el('g', { transform: `translate(${cx - 320} 0)` });
  // Zuerst die Bohrungskanten: Die Ringe decken sie dort ab, wo sie im Schnitt liegen.
  for (const [x, r] of bohrKanten(typ)) g.append(el('line', { x1: x, y1: Y(r), x2: x, y2: Y(-r), stroke: RAND, 'stroke-width': 1.4 }));
  const oben = el('g', {});
  g.append(oben);
  s.append(g);
  haelfte(s, oben, typ);
  gegengleich(s, oben);
  const unten = oben.cloneNode(true) as G;
  musterTauschen(s, unten);
  unten.setAttribute('transform', `translate(0 ${2 * CY}) scale(1 -1)`);
  g.append(unten);
}

/** Lager im Schnitt (beide Hälften), optional mit den Kräften, die es aufnehmen kann. */
export function lagerSchnitt(typ: Typ, o: { kraefte?: boolean; name?: boolean; pfeile?: { r?: boolean; a?: boolean } } = {}): S {
  const s = blatt(300, o.name ? NAME[typ] : 'Wälzlager im Schnitt');
  lagerBild(s, typ, 320);
  mittellinie(s, 140, CY, 500, CY);
  const k = KRAFT[typ];
  if (o.kraefte) lagerPfeile(s, s, 320, k.r, RICHTUNG[typ], k.a, { labels: true });
  if (o.pfeile?.r) kraft(s, 320, CY - 36, 320, CY + 4, 'F_1', 330, CY - 14, { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  if (o.pfeile?.a) kraft(s, 190, CY + 24, 258, CY + 24, 'F_2', 196, CY + 48);
  if (o.name) txt(s, 320, 292, NAME[typ], { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600 });
  return s;
}

/** Mitten der zwei Lager in zweiLager. */
export const ZWEI_X = [160, 480];
/** Zwei Lager nebeneinander wie in der Prüfung (Klausur Lager Nr. 9), je mit eigener Achse. */
export function zweiLager(t1: Typ, t2: Typ, o: { kraefte?: boolean; name?: boolean } = {}): S {
  const s = blatt(310, 'Zwei Wälzlager im Schnitt');
  [t1, t2].forEach((t, i) => {
    const cx = ZWEI_X[i];
    lagerBild(s, t, cx);
    mittellinie(s, cx - 95, CY, cx + 95, CY);
    txt(s, cx, 300, o.name ? NAME[t] : i ? 'Lager B' : 'Lager A', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600 });
    if (o.kraefte) lagerPfeile(s, s, cx, KRAFT[t].r, RICHTUNG[t], KRAFT[t].a);
  });
  return s;
}

export type Koerper = 'kugel' | 'zylinder' | 'nadel' | 'kegel' | 'tonne';
export const KOERPER_NAME: Record<Koerper, string> = {
  kugel: 'Kugel', zylinder: 'Zylinderrolle', nadel: 'Nadel', kegel: 'Kegelrolle', tonne: 'Tonnenrolle',
};

/** Ein Wälzkörper, gross und leicht räumlich. */
export function waelzkoerper(art: Koerper): S {
  const s = blatt(220, 'Wälzkörper');
  const st = { fill: KOERPER, stroke: C.INK, 'stroke-width': 1.8 };
  const cx = 320, cy = 110;
  if (art === 'kugel') {
    s.append(el('circle', { cx, cy, r: 70, ...st }));
    s.append(el('ellipse', { cx: cx - 22, cy: cy - 26, rx: 18, ry: 11, fill: '#fff' }));
  } else if (art === 'zylinder' || art === 'nadel') {
    const L = art === 'zylinder' ? 150 : 300, R = art === 'zylinder' ? 60 : 18;
    s.append(el('path', { d: `M${cx - L / 2},${cy - R} L${cx + L / 2},${cy - R} A${R / 3},${R} 0 0 1 ${cx + L / 2},${cy + R} L${cx - L / 2},${cy + R} Z`, ...st }));
    s.append(el('ellipse', { cx: cx - L / 2, cy, rx: R / 3, ry: R, ...st }));
  } else if (art === 'kegel') {
    s.append(el('path', { d: `M${cx - 80},${cy - 40} L${cx + 80},${cy - 64} A20,64 0 0 1 ${cx + 80},${cy + 64} L${cx - 80},${cy + 40} Z`, ...st }));
    s.append(el('ellipse', { cx: cx - 80, cy, rx: 13, ry: 40, ...st }));
  } else {
    s.append(el('path', { d: `M${cx - 80},${cy - 48} Q${cx},${cy - 78} ${cx + 80},${cy - 48} A16,48 0 0 1 ${cx + 80},${cy + 48} Q${cx},${cy + 78} ${cx - 80},${cy + 48} Z`, ...st }));
    s.append(el('ellipse', { cx: cx - 80, cy, rx: 16, ry: 48, ...st }));
  }
  return s;
}

/** Welle mit zwei Rillenkugellagern: links Loslager, rechts Festlager (obere Hälfte gespiegelt). frage: Buchstaben A und B statt Namen. */
export function festLosLagerung(o: { frage?: boolean; nummern?: boolean } = {}): S {
  const s = blatt(340, 'Fest- und Loslager an einer Welle');
  // Welle kurz gehalten (D = Verschiebung der rechten Seite), damit das Bild am Handy gross genug ist
  const cy = 170, Yl = (r: number) => cy - r, D = 100;
  const g = el('g', {});
  s.append(g);
  const R = (x1: number, x2: number, r1: number, r2: number, fill: string) =>
    g.append(el('rect', { x: x1, y: Yl(r2), width: x2 - x1, height: r2 - r1, fill, stroke: RAND, 'stroke-width': 1.3 }));
  const H = ref(s, 'hat'), GEH = C.GESTELL;
  // Welle
  R(30, 150, 0, 30, C.STAHL); R(150, 430 - D, 0, 38, C.STAHL); R(430 - D, 600 - D, 0, 30, C.STAHL);
  // Lager links (Los) und rechts (Fest): Innenring, Aussenring, Kugel
  const lager = (x: number) => {
    R(x, x + 40, 30, 42, H); R(x, x + 40, 58, 70, H);
    g.append(el('circle', { cx: x + 20, cy: Yl(50), r: 8, fill: KOERPER, stroke: C.INK, 'stroke-width': 1.3 }));
  };
  lager(110); lager(430 - D);
  // Links: Sicherungsring am Innenring, Gehäuse mit Spiel neben dem Aussenring
  R(102, 110, 26, 36, '#666');
  R(70, 190, 70, 108, GEH);
  R(70, 94, 46, 70, GEH);
  R(166, 190, 46, 70, GEH);
  // Rechts: Gehäuseschulter + Deckel klemmen den Aussenring, Nutmutter am Innenring
  R(380 - D, 500 - D, 70, 108, GEH);
  R(400 - D, 430 - D, 46, 70, GEH);
  R(470 - D, 500 - D, 46, 70, GEH);
  R(500 - D, 512 - D, 46, 108, GEH);
  R(470 - D, 488 - D, 30, 44, '#7d8794');
  // Bohrungskanten im Restspalt zwischen Gehäuse/Deckel und Welle (TB S. 74): bis zur Welle, nicht über sie.
  // An den Lagerseiten fällt die Kante mit der Lagerstirnseite zusammen.
  for (const [x, rw] of [[70, 30], [94, 30], [166, 38], [190, 38], [400 - D, 38], [512 - D, 30]])
    g.append(el('line', { x1: x, y1: Yl(46), x2: x, y2: Yl(rw), stroke: RAND, 'stroke-width': 1.3 }));
  const unten = g.cloneNode(true) as G;
  unten.setAttribute('transform', `translate(0 ${2 * cy}) scale(1 -1)`);
  s.append(unten);
  mittellinie(s, 15, cy, 625 - D, cy);
  const t = (x: number, y: number, s1: string, o2: Record<string, string | number> = {}) => txt(s, x, y, s1, { 'text-anchor': 'middle', 'font-size': 20, ...o2 });
  if (o.frage) {
    t(130, 30, 'A', { 'font-size': 26, 'font-weight': 700 });
    t(450 - D, 30, 'B', { 'font-size': 26, 'font-weight': 700 });
  } else {
    t(130, 30, 'Loslager', { 'font-weight': 600 });
    t(450 - D, 30, 'Festlager', { 'font-weight': 600 });
  }
  if (!o.frage) txt(s, 130, 54, '↔', { 'text-anchor': 'middle', 'font-size': 26, fill: C.L });
  if (o.nummern) {
    const nr = (n: string, x: number, y: number, zx: number, zy: number) => {
      line(s, x, y, zx, zy, { stroke: C.INK, 'stroke-width': 1.1 });
      s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
      t(x, y + 6, n, { 'font-size': 19, 'font-weight': 600 });
    };
    nr('1', 36, 250, 106, Yl(-30));
    nr('2', 36, 300, 82, Yl(-60));
    nr('3', 600 - D, 250, 506 - D, Yl(-80));
    nr('4', 600 - D, 300, 481 - D, Yl(-37));
  }
  return s;
}

/** Zwei Kegelrollenlager in O- oder X-Anordnung mit Drucklinien und Stützbasis H. */
export function anordnung(art: 'O' | 'X', o: { frage?: boolean; nurLager?: boolean; drucklinien?: boolean } = {}): S {
  const s = blatt(250, o.nurLager ? 'Zwei Kegelrollenlager' : art === 'O' ? 'O-Anordnung' : 'X-Anordnung');
  // nurLager: Lager näher zusammen, damit das Bild am Handy gross wird (Pfeile setzen)
  const xs = o.nurLager ? ANORDNUNG_X : [190, 450];
  const treffer: number[] = [];
  xs.forEach((xc, i) => {
    const spiegel = art === 'O' ? i === 0 : i === 1;
    const g = el('g', { transform: spiegel ? `translate(${xc + 320} 0) scale(-1 1)` : `translate(${xc - 320} 0)` });
    s.append(g);
    const { c, n } = kegelTeile(s, g, 22);
    gegengleich(s, g);
    if (spiegel) musterTauschen(s, g);
    const sx = spiegel ? -1 : 1;
    const cx = spiegel ? xc + 320 - c[0] : c[0] + xc - 320;
    const t = (CY - c[1]) / n[1];
    const ex = cx + sx * n[0] * t;
    if (o.nurLager && !o.drucklinien) return;
    line(s, cx - sx * n[0] * 40, c[1] - n[1] * 40, ex, CY, { stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
    treffer.push(ex);
  });
  if (o.nurLager) mittellinie(s, xs[0] - 110, CY, xs[1] + 110, CY);
  else mittellinie(s, 20, CY, 620, CY);
  if (o.nurLager) {
    txt(s, xs[0], CY + 80, 'links', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600 });
    txt(s, xs[1], CY + 80, 'rechts', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600 });
    if (o.drucklinien) treffer.forEach((x) => s.append(el('circle', { cx: x, cy: CY, r: 4, fill: C.F })));
    return s;
  }
  treffer.forEach((x) => s.append(el('circle', { cx: x, cy: CY, r: 4, fill: C.F })));
  const [a, b] = [Math.min(...treffer), Math.max(...treffer)];
  massH(s, a, b, CY + 50, '', CY, CY);
  txt(s, (a + b) / 2, CY + 42, 'H', { 'text-anchor': 'middle', fill: C.L, 'font-size': 20 });
  if (!o.frage) txt(s, 320, 240, art === 'O' ? 'O-Anordnung: Drucklinien laufen nach aussen' : 'X-Anordnung: Drucklinien kreuzen sich innen', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 21 });
  return s;
}

/** Mitten der Lager in anordnung() und Richtung der Axialkraft auf die Welle, die jedes Lager aufnimmt. */
export const ANORDNUNG_X = [240, 400];
export const ANORDNUNG_RI: Record<'O' | 'X', ('r' | 'l')[]> = { O: ['r', 'l'], X: ['l', 'r'] };
/** Mitten der Lager in festLosLagerung() (Loslager A, Festlager B). */
export const FESTLOS_X = [130, 350];
export const FESTLOS_CY = 170;

/**
 * Pfeile für Bilder mit zwei Lagern auf einer Welle (Fest-/Loslager, angestellte Lagerung).
 * radial: Pfeil von oben auf das Lager. ri: Axialpfeil unter dem Bild, zeigt von aussen auf das Lager.
 */
export function wellenPfeile(s: S, g: Element, cx: number, radial: { y1: number; y2: number } | null, ri: 'r' | 'l' | 'b' | null, yAx: number) {
  if (radial) pfeilIn(s, g, cx, radial.y1, cx, radial.y2);
  if (ri === 'r' || ri === 'b') pfeilIn(s, g, cx - 62, yAx, cx - 10, yAx);
  if (ri === 'l' || ri === 'b') pfeilIn(s, g, cx + 62, yAx, cx + 10, yAx);
}
