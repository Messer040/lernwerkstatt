// Bilder zum Kapitel Kupplungen. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Blau = treibende Hälfte, grün = getriebene Hälfte, gelb = Zwischenteil, braun = Reibbelag, dunkel = Gummi.
import { C, blatt, drehsinn, el, kraft, line, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
const FS = 21, CY = 165;
const BELAG = '#b07a45', GUMMI = '#4a4f57', TEIL = '#cfd6de', OEL = '#f6c48a', OELRAND = '#b4600a';
const A_HELL = '#bcd7f2', B_HELL = '#cfe6c9', G_HELL = '#f7e0a3';

export type Art =
  | 'flansch' | 'schalen' | 'huelse' | 'wulst' | 'bogenzahn' | 'kreuzgelenk' | 'oldham' | 'balg' | 'kette' | 'stahlband'
  | 'topfgelenk' | 'metallfeder' | 'scheibe' | 'kegelhuelse' | 'gelenkwelle'
  | 'klauen' | 'kegel' | 'einscheiben' | 'doppel' | 'lamellen' | 'rutsch' | 'brechbolzen' | 'flieh' | 'freilauf' | 'stroemung';

const muster = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}${n})`;
function bild(titel: string, h = 330): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const m = (n: string, f: string, w: number) => el('pattern', { id: id + n, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${w})` },
    el('rect', { width: 9, height: 9, fill: f }), el('line', { x1: 4, y1: 0, x2: 4, y2: 9, stroke: '#3d4b5c', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(m('A', A_HELL, 45), m('B', B_HELL, -45), m('G', G_HELL, 45));
  return s;
}
const poly = (s: S | SVGGElement, p: P[], fill: string) =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill, stroke: C.INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
/** Drehteil im Schnitt: Punkte [x, Radius], oben und unten gezeichnet. */
const dreh = (s: S, p: P[], fill: string, cy = CY) => [-1, 1].forEach((q) => poly(s, p.map(([x, r]) => [x, cy + q * r] as P), fill));
const ring = (s: S, x1: number, x2: number, r1: number, r2: number, fill: string, cy = CY) => dreh(s, [[x1, r1], [x2, r1], [x2, r2], [x1, r2]], fill, cy);
/** Bohrungskante bei x mit Radius r quer über die Öffnung (TB S. 74). Vor Welle und Teilen zeichnen: Was in der Bohrung steckt, deckt sie ab. */
const bohrKante = (s: S, x: number, r: number, cy = CY) => line(s, x, cy - r, x, cy + r, { 'stroke-width': 1.5 });
const kasten = (s: S | SVGGElement, x1: number, x2: number, y1: number, y2: number, fill: string) => poly(s, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill);
const welle = (s: S, x1: number, x2: number, cy = CY, r = 22) => kasten(s, x1, x2, cy - r, cy + r, '#e6ebf1');
const achse = (s: S, x1 = 70, x2 = 570, cy = CY) => mittellinie(s, x1, cy, x2, cy);
const kreis = (s: S, x: number, y: number, r: number, fill: string) => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': 1.5 }));
const weg = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
/** Positionsnummer mit Hinweislinie. (x, y) Nummer, (tx, ty) Teil. */
function nr(s: S, n: number, x: number, y: number, tx: number, ty: number) {
  line(s, x, y, tx, ty);
  kreis(s, tx, ty, 2.5, C.INK);
  kreis(s, x, y, 15, '#fff');
  txt(s, x, y + 7, String(n), { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
}
/** Beschriftung mit Hinweislinie. */
function lab(s: S, x: number, y: number, t: string, x1: number, y1: number, tx: number, ty: number) {
  txt(s, x, y, t, { 'font-size': FS });
  line(s, x1, y1, tx, ty);
  kreis(s, tx, ty, 2.5, C.INK);
}
/** Feder als Zickzack zwischen x1 und x2. */
const feder = (s: S, x1: number, x2: number, y: number, h = 8, n = 6) => {
  const p: string[] = [];
  for (let i = 0; i <= 2 * n; i++) p.push(`${x1 + ((x2 - x1) * i) / (2 * n)},${y + (i % 2 ? h : -h)}`);
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
};
const wellen = (s: S) => { welle(s, 90, 314); welle(s, 326, 550); };

// ---------- Schemas der kraftschlüssigen Schaltkupplungen (Strichbild, eigene Darstellung) ----------
export type Reib = 'kegel' | 'backen' | 'scheibe';
export function reibschema(k: Reib): S {
  const s = bild('Schema einer kraftschlüssigen Schaltkupplung', 320);
  const cy = 160, W = { 'stroke-width': 2.5 };
  const L = (x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, W);
  const schwarz = (p: P[]) => s.append(el('polygon', { points: p.map(([x, y]) => `${x},${y}`).join(' '), fill: '#33404d', stroke: C.INK, 'stroke-width': 1.5 }));
  const muffe = (x: number) => { for (const q of [-1, 1]) { L(x, cy + q * 22, x + 110, cy + q * 22); L(x + 80, cy + q * 22, x + 80, cy + q * 42); L(x + 110, cy + q * 22, x + 110, cy + q * 42); } };
  const einAus = (x: number, y: number) => {
    txt(s, x, y, 'Ein', { 'font-size': FS }); txt(s, x + 110, y, 'Aus', { 'font-size': FS });
    for (const z of [x, x + 150]) line(s, x + 75, y + 22, z, y + 22, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  };
  L(70, cy, 200, cy); // Antriebswelle
  if (k === 'kegel') {
    L(200, 50, 200, 270); L(300, 60, 300, 260);
    for (const q of [-1, 1]) { schwarz([[200, cy + q * 110], [290, cy + q * 110], [200, cy + q * 94]]); schwarz([[240, cy + q * 98], [330, cy + q * 110], [330, cy + q * 98]]); }
    L(300, cy - 98, 330, cy - 98); L(300, cy + 98, 330, cy + 98);
    muffe(300); L(340, cy, 560, cy);
    einAus(400, 62);
  } else if (k === 'backen') {
    L(200, 40, 200, 280); L(200, 40, 330, 40); L(200, 280, 330, 280); // Trommel
    for (const q of [-1, 1]) {
      kasten(s, 230, 268, cy + q * 108, cy + q * 46, '#f3e6c8');
      kreis(s, 249, cy + q * 77, 7, '#fff');
      L(249, cy + q * 77, 315, cy + q * 32); kreis(s, 315, cy + q * 32, 8, '#fff');
      line(s, 290, cy + q * 70, 290, cy + q * 112, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    }
    L(220, 60, 220, 260);
    muffe(330); L(220, cy, 560, cy);
    einAus(400, 62);
  } else {
    L(200, 40, 200, 280); L(200, 40, 340, 40); L(200, 280, 340, 280); // Gehäuse
    for (const q of [-1, 1]) {
      kasten(s, 236, 256, cy + q * 120, cy + q * 46, '#33404d');
      feder(s, 262, 330, cy + q * 105, 7, 5);
      L(330, cy + q * 120, 330, cy + q * 70); L(330, cy + q * 70, 380, cy + q * 70);
    }
    L(256, cy - 30, 256, cy + 30); muffe(256); L(270, cy, 560, cy);
    einAus(400, 62);
  }
  return s;
}

// ---------- nicht schaltbar ----------
function flansch(bolzen: 'schraube' | 'huelse' | 'brech' | 'gebrochen'): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  const g = bolzen === 'schraube' ? 0 : 4; // starr verschraubt: Scheiben liegen aneinander
  dreh(s, [[200, 22], [320 - g, 22], [320 - g, 120], [284, 120], [284, 50], [200, 50]], muster(s, 'A'));
  dreh(s, [[440, 22], [320 + g, 22], [320 + g, 120], [356, 120], [356, 50], [440, 50]], muster(s, 'B'));
  if (bolzen === 'schraube') { ring(s, 262, 384, 79, 91, TEIL); ring(s, 264, 284, 73, 97, TEIL); ring(s, 356, 374, 73, 97, TEIL); }
  if (bolzen === 'huelse') { ring(s, 322, 358, 68, 102, GUMMI); ring(s, 262, 372, 79, 91, TEIL); ring(s, 264, 284, 73, 97, TEIL); ring(s, 358, 370, 70, 100, TEIL); }
  if (bolzen === 'brech') {
    kasten(s, 296, 318, CY - 98, CY - 72, TEIL); kasten(s, 322, 344, CY - 98, CY - 72, TEIL); // gehärtete Buchsen
    kasten(s, 276, 364, CY - 90, CY - 80, '#f2b8cd'); // nur ein Bolzen
    for (const k of [-1, 1]) poly(s, [[315, CY - 85 + k * 6], [320, CY - 85 + k * 2.5], [325, CY - 85 + k * 6]], '#fff');
  }
  if (bolzen === 'gebrochen') {
    poly(s, [[276, CY - 80], [316, CY - 80], [311, CY - 85], [316, CY - 90], [276, CY - 90]], '#f2b8cd');
    poly(s, [[364, CY - 80], [326, CY - 80], [330, CY - 85], [325, CY - 90], [364, CY - 90]], '#f2b8cd');
  }
  achse(s);
  return s;
}
function schalen(): S {
  const s = bild('Kupplung in der Ansicht');
  wellen(s);
  kasten(s, 190, 450, CY - 84, CY, A_HELL); kasten(s, 190, 450, CY, CY + 84, A_HELL); // zwei Halbschalen, Trennfuge auf der Achse
  for (const x of [225, 281, 359, 415]) {
    for (const q of [-1, 1]) {
      kasten(s, x - 20, x + 20, CY + q * 84, CY + q * 40, '#9dbfe0'); // Tasche für Kopf und Mutter
      kasten(s, x - 7, x + 7, CY + q * 40, CY + q * 60, TEIL);
      kasten(s, x - 14, x + 14, CY + q * 40, CY + q * 54, TEIL);
    }
    for (const k of [-7, 7]) line(s, x + k, CY - 40, x + k, CY + 40, { 'stroke-dasharray': '7 5' }); // Schraube verdeckt, vor der Welle
  }
  achse(s);
  return s;
}
function wulst(): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  dreh(s, [[200, 22], [308, 22], [308, 84], [288, 84], [276, 46], [200, 46]], muster(s, 'A'));
  dreh(s, [[440, 22], [332, 22], [332, 84], [352, 84], [364, 46], [440, 46]], muster(s, 'B'));
  for (const q of [-1, 1]) s.append(el('path', {
    d: `M274,${CY + q * 62} C248,${CY + q * 158} 392,${CY + q * 158} 366,${CY + q * 62} L352,${CY + q * 68} C368,${CY + q * 130} 272,${CY + q * 130} 288,${CY + q * 68}z`,
    fill: GUMMI, stroke: C.INK, 'stroke-width': 1.5,
  }));
  achse(s);
  return s;
}
function bogenzahn(): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  dreh(s, [[180, 22], [312, 22], [312, 70], [300, 78], [280, 81], [260, 78], [248, 70], [240, 46], [180, 46]], muster(s, 'A'));
  dreh(s, [[460, 22], [328, 22], [328, 70], [340, 78], [360, 81], [380, 78], [392, 70], [400, 46], [460, 46]], muster(s, 'B'));
  dreh(s, [[222, 52], [236, 52], [236, 82], [404, 82], [404, 52], [418, 52], [418, 108], [222, 108]], muster(s, 'G'));
  for (const x of [222, 236, 404, 418]) for (const q of [-1, 1]) line(s, x, CY + q * 52, x, CY + q * 46, { 'stroke-width': 1.5 }); // Kanten im Restspalt über der Nabe
  achse(s);
  return s;
}
function kreuzgelenk(): S {
  const s = bild('Kupplung in der Ansicht');
  welle(s, 90, 236, CY, 20);
  // linke Gabel: beide Schenkel sichtbar
  poly(s, [[210, CY - 30], [240, CY - 66], [342, CY - 66], [342, CY - 42], [268, CY - 42], [256, CY - 20], [256, CY + 20], [268, CY + 42], [342, CY + 42], [342, CY + 66], [240, CY + 66], [210, CY + 30]], A_HELL);
  kasten(s, 309, 331, CY - 74, CY + 74, G_HELL);
  // rechte Gabel steht um 90° gedreht: nur ein Schenkel von oben
  const b = el('g', { transform: `rotate(16 320 ${CY})` });
  kasten(b, 410, 550, CY - 20, CY + 20, '#e6ebf1');
  b.append(el('path', { d: `M430,${CY - 28} L398,${CY - 28} L384,${CY - 22} L320,${CY - 22} A22,22 0 0 0 320,${CY + 22} L384,${CY + 22} L398,${CY + 28} L430,${CY + 28}z`, fill: B_HELL, stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(b);
  kreis(s, 320, CY, 12, G_HELL);
  achse(s, 70, 340);
  const w = (16 * Math.PI) / 180;
  mittellinie(s, 320, CY, 320 + 250 * Math.cos(w), CY + 250 * Math.sin(w));
  return s;
}
function oldham(): S {
  const s = bild('Kupplung, Seitenansicht und Mittelteil von vorne');
  const y1 = CY - 14, y2 = CY + 14;
  welle(s, 30, 130, y1, 20); welle(s, 270, 370, y2, 20);
  kasten(s, 110, 172, y1 - 76, y1 + 76, A_HELL);
  kasten(s, 226, 246, CY - 76, CY + 76, G_HELL); // Leiste rechts: senkrecht, steckt in der Nut
  kasten(s, 230, 292, y2 - 76, y2 + 76, B_HELL);
  s.append(el('polyline', { points: `246,${y2 - 76} 246,${CY + 76} 230,${CY + 76}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': '7 5' }));
  kasten(s, 176, 226, CY - 76, CY + 76, G_HELL);
  kasten(s, 154, 176, CY - 14, CY + 14, G_HELL); // Leiste links: waagrecht, von der Seite als Ende sichtbar
  mittellinie(s, 16, y1, 190, y1); mittellinie(s, 212, y2, 386, y2);
  kreis(s, 510, CY, 90, G_HELL);
  kasten(s, 421, 599, CY - 14, CY + 14, '#e0bd62');
  for (const x of [496, 524]) line(s, x, CY - 88, x, CY + 88, { 'stroke-dasharray': '7 5' });
  txt(s, 510, 292, 'Mittelteil', { 'font-size': FS, 'text-anchor': 'middle' });
  return s;
}
/** Metallbalgkupplung: Schrauben ziehen den Aussenring auf den Kegel des geschlitzten Spannrings. */
function balg(): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  for (const [k, f] of [[1, 'A'], [-1, 'B']] as const) {
    const X = (x: number) => 320 + k * (x - 320);
    const D = (p: P[], fill: string) => dreh(s, p.map(([x, r]) => [X(x), r] as P), fill);
    D([[176, 22], [258, 22], [258, 92], [236, 92], [236, 49], [176, 37]], muster(s, f)); // Spannring mit Kegel und Bund
    D([[176, 37], [228, 47.4], [228, 92], [176, 92]], muster(s, 'G')); // Aussenring
    D([[160, 59], [176, 59], [176, 81], [160, 81]], TEIL); D([[176, 64], [256, 64], [256, 76], [176, 76]], TEIL);
  }
  for (const q of [-1, 1]) {
    // Balg: runde Falten, aussen und innen umgelegt
    let d = `M258,${CY + q * 50} L268,${CY + q * 50}`;
    for (let i = 0; i < 6; i++) {
      const x = 268 + i * 17;
      d += ` L${x},${CY + q * 84} Q${x},${CY + q * 92} ${x + 5},${CY + q * 92} Q${x + 10},${CY + q * 92} ${x + 10},${CY + q * 84} L${x + 10},${CY + q * (i < 5 ? 44 : 50)}`;
      if (i < 5) d += ` Q${x + 10},${CY + q * 38} ${x + 13.5},${CY + q * 38} Q${x + 17},${CY + q * 38} ${x + 17},${CY + q * 44}`;
    }
    s.append(el('path', { d: `${d} L382,${CY + q * 50}`, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
  }
  achse(s);
  return s;
}
/** Scheibenkupplung wie in Aufgabe 4.7.1: Zentrierring zwischen den Scheiben, Passfedern auf den Wellen. */
function scheibe(): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  for (const [k, f] of [[1, 'A'], [-1, 'B']] as const) {
    const X = (x: number) => 320 + k * (x - 320);
    dreh(s, ([[180, 22], [314, 22], [314, 62], [306, 62], [306, 126], [262, 126], [262, 54], [180, 54]] as P[]).map(([x, r]) => [X(x), r] as P), muster(s, f));
    kasten(s, X(180), X(314), CY - 33, CY - 22, '#fff'); // Nabennut
    kasten(s, X(204), X(290), CY - 30, CY - 10, '#f2b8cd'); // Passfeder
  }
  ring(s, 306, 334, 66, 126, muster(s, 'G'));
  ring(s, 244, 400, 84, 98, TEIL); ring(s, 244, 262, 77, 105, TEIL); ring(s, 378, 394, 77, 105, TEIL);
  achse(s);
  return s;
}
/** Schalenkupplung mit Kegelhülse: Schrauben ziehen beide Ringe zur Mitte auf die Kegel. */
function kegelhuelse(): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  dreh(s, [[150, 22], [490, 22], [490, 32], [378, 50], [378, 100], [262, 100], [262, 50], [150, 32]], muster(s, 'G'));
  const r = (x: number) => 32 + ((x - 150) * 18) / 112; // Kegel: zur Mitte dicker
  for (const [k, f] of [[1, 'A'], [-1, 'B']] as const) {
    const D = (p: P[], fill: string) => dreh(s, p.map(([x, y]) => [320 + k * (x - 320), y] as P), fill);
    D([[132, r(132)], [240, r(240)], [240, 130], [132, 130]], muster(s, f));
    D([[132, 60], [156, 60], [156, 96], [132, 96]], '#fff'); D([[156, 68], [240, 68], [240, 88], [156, 88]], '#fff'); // Senkung und Durchgangsloch
    D([[138, 64], [156, 64], [156, 92], [138, 92]], TEIL); D([[156, 71], [306, 71], [306, 85], [156, 85]], TEIL); // Zylinderschraube
    for (const q of [-1, 1]) for (const y of [73.5, 82.5]) line(s, 320 + k * (200 - 320), CY + q * y, 320 + k * (306 - 320), CY + q * y); // Gewinde
  }
  achse(s);
  return s;
}
const GW = { x: 150, y: 120, l: 348, w: 11.5 };
/** Punkt auf der schrägen Welle, gemessen ab dem linken Zapfenkreuz. */
const gwP = (x: number, y = 0): P => { const a = (GW.w * Math.PI) / 180; return [GW.x + x * Math.cos(a) - y * Math.sin(a), GW.y + x * Math.sin(a) + y * Math.cos(a)]; };
/** Gelenkwelle mit zwei Kreuzgelenken und Schiebestück. Die zwei Gabeln auf der Welle stehen in der gleichen Ebene. */
function gelenkwelle(): S {
  const s = bild('Gelenkwelle in der Ansicht', 310);
  const [x2, y2] = gwP(GW.l);
  const flanschGabel = (cx: number, cy: number, k: number, f: string) => {
    const X = (x: number) => cx + k * x;
    kasten(s, X(-84), X(-66), cy - 62, cy + 62, f);
    poly(s, ([[-66, -48], [20, -48], [20, -30], [-40, -30], [-50, -14], [-50, 14], [-40, 30], [20, 30], [20, 48], [-66, 48]] as P[]).map(([x, y]) => [X(x), cy + y] as P), f);
    kasten(s, cx - 10, cx + 10, cy - 54, cy + 54, G_HELL);
  };
  flanschGabel(GW.x, GW.y, 1, A_HELL); flanschGabel(x2, y2, -1, B_HELL);
  const g = el('g', { transform: `rotate(${GW.w} ${GW.x} ${GW.y})` }), Y = GW.y, X = (x: number) => GW.x + x;
  const stahl = '#e6ebf1', hell = '#b9c6d6';
  kasten(g, X(148), X(186), Y - 13, Y + 13, stahl); // Profilwelle
  for (const y of [-8, -3, 3, 8]) g.append(el('line', { x1: X(148), y1: Y + y, x2: X(186), y2: Y + y, stroke: C.INK, 'stroke-width': 1 }));
  kasten(g, X(58), X(148), Y - 25, Y + 25, '#f2b8cd'); // Schiebestück
  kasten(g, X(186), X(290), Y - 21, Y + 21, stahl); // Welle (Rohr)
  for (const [a, k, e] of [[0, 1, 58], [GW.l, -1, 58]] as const) {
    const sw = k > 0 ? 0 : 1;
    g.append(el('path', { d: `M${X(a + k * e)},${Y - 25} L${X(a + k * 34)},${Y - 20} L${X(a)},${Y - 20} A20,20 0 0 ${sw} ${X(a)},${Y + 20} L${X(a + k * 34)},${Y + 20} L${X(a + k * e)},${Y + 25}z`, fill: hell, stroke: C.INK, 'stroke-width': 1.5 }));
    g.append(el('circle', { cx: X(a), cy: Y, r: 11, fill: G_HELL, stroke: C.INK, 'stroke-width': 1.5 }));
  }
  s.append(g);
  mittellinie(s, 40, GW.y, GW.x, GW.y); mittellinie(s, x2, y2, x2 + 110, y2);
  mittellinie(s, ...gwP(-14), ...gwP(GW.l + 14));
  return s;
}
function topfgelenk(): S {
  const s = bild('Topfgelenk im Schnitt');
  bohrKante(s, 240, 64); bohrKante(s, 400, 64); // offene Kugelschale links, Bohrung im Zapfen vor der rechten Welle
  welle(s, 90, 352); welle(s, 440, 550);
  // Kugelschale (getrieben) mit Zapfen nach rechts
  dreh(s, [[240, 64], [240, 86], [420, 86], [420, 40], [460, 40], [460, 22], [400, 22], [400, 64]], muster(s, 'B'));
  // Kugelstern (treibend) auf der Welle
  ring(s, 280, 352, 22, 48, muster(s, 'A'));
  // Käfig und Kugeln
  ring(s, 292, 340, 52, 60, G_HELL);
  for (const q of [-1, 1]) kreis(s, 316, CY + q * 56, 11, TEIL);
  achse(s);
  return s;
}
function metallfeder(): S {
  const s = bild('Metallfederkupplung, Ansicht in Achsrichtung');
  const cx = 320, cy = CY, P = (w: number, r: number): P => [cx + r * Math.cos((w * Math.PI) / 180), cy + r * Math.sin((w * Math.PI) / 180)];
  // Aussenring (getrieben) mit Anschlägen nach innen
  s.append(el('circle', { cx, cy, r: 124, fill: muster(s, 'B'), stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx, cy, r: 104, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  // Nabe (treibend) mit Anschlägen nach aussen
  s.append(el('circle', { cx, cy, r: 46, fill: muster(s, 'A'), stroke: C.INK, 'stroke-width': 1.5 }));
  const nase = (w: number, r1: number, r2: number, fill: string) => poly(s, [P(w - 9, r1), P(w - 7, r2), P(w + 7, r2), P(w + 9, r1)], fill);
  for (let i = 0; i < 3; i++) { nase(i * 120, 44, 92, muster(s, 'A')); nase(i * 120 + 60, 106, 58, muster(s, 'B')); }
  s.append(el('circle', { cx, cy, r: 22, fill: '#e6ebf1', stroke: C.INK, 'stroke-width': 1.5 }));
  // Schraubenfedern zwischen den Anschlägen, als Zickzack auf dem Kreis r = 76
  for (let i = 0; i < 6; i++) {
    const w1 = i * 60 + 10, w2 = i * 60 + 50, n = 10, pt: string[] = [];
    for (let k = 0; k <= n; k++) { const [x, y] = P(w1 + ((w2 - w1) * k) / n, 76 + (k % 2 ? 9 : -9) * (k > 0 && k < n ? 1 : 0)); pt.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
    s.append(el('polyline', { points: pt.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  }
  drehsinn(s, cx, cy, 140, true, -45, 50);
  return s;
}
function ketteBand(band: boolean): S {
  const s = bild('Kupplung im Schnitt');
  wellen(s);
  dreh(s, [[200, 22], [314, 22], [314, 92], [296, 92], [296, 48], [200, 48]], muster(s, 'A'));
  dreh(s, [[440, 22], [326, 22], [326, 92], [344, 92], [344, 48], [440, 48]], muster(s, 'B'));
  if (band) {
    ring(s, 288, 352, 80, 92, '#e8a33d');
    dreh(s, [[262, 50], [272, 50], [272, 104], [368, 104], [368, 50], [378, 50], [378, 114], [262, 114]], '#eef1f5');
  } else {
    ring(s, 288, 352, 92, 108, TEIL);
    for (const x of [284, 316, 348]) ring(s, x, x + 8, 84, 116, '#8e99a5');
  }
  achse(s);
  return s;
}

// ---------- schaltbar ----------
/** Klauenkupplung in der Ansicht. zu = Klauen im Eingriff. */
export function klauen(zu: boolean): S {
  const s = bild('Kupplung in der Ansicht');
  const d = zu ? 0 : 44;
  welle(s, 90, 290); welle(s, 300, 560);
  kasten(s, 190, 290, CY - 84, CY + 84, A_HELL);
  for (const [a, b] of [[-84, -42], [0, 42]]) poly(s, [[290, CY + a], [324, CY + a + 4], [324, CY + b - 4], [290, CY + b]], A_HELL);
  poly(s, [[326 + d, CY - 84], [396 + d, CY - 84], [396 + d, CY - 60], [420 + d, CY - 60], [420 + d, CY - 84], [442 + d, CY - 84], [442 + d, CY + 84], [420 + d, CY + 84], [420 + d, CY + 60], [396 + d, CY + 60], [396 + d, CY + 84], [326 + d, CY + 84]], B_HELL);
  for (const [a, b] of [[-42, 0], [42, 84]]) poly(s, [[326 + d, CY + a], [292 + d, CY + a + 4], [292 + d, CY + b - 4], [326 + d, CY + b]], B_HELL);
  for (const k of [-1, 1]) weg(s, 408 + d, 292, 408 + d + k * 46, 292);
  achse(s, 70, 580);
  return s;
}
function kegel(): S {
  const s = bild('Kupplung im Schnitt');
  welle(s, 90, 290); welle(s, 302, 560);
  dreh(s, [[190, 22], [264, 22], [264, 100], [364, 128], [364, 144], [244, 112], [244, 48], [190, 48]], muster(s, 'A'));
  dreh(s, [[270, 80], [362, 106], [362, 127], [270, 101]], BELAG);
  dreh(s, [[304, 22], [470, 22], [470, 60], [452, 60], [452, 44], [432, 44], [432, 60], [414, 60], [414, 48], [362, 48], [362, 106], [276, 82], [276, 64], [340, 78], [340, 48], [304, 48]], muster(s, 'B'));
  for (const q of [-1, 1]) line(s, 276, CY + q * 64, 276, CY + q * 22, { 'stroke-width': 1.5 }); // Kante am Innenkegel bis zur Welle
  for (const k of [-1, 1]) weg(s, 442, 300, 442 + k * 46, 300);
  achse(s, 70, 580);
  return s;
}
/** Einscheiben-Reibungskupplung. offen = ausgerückt, nummern = Positionen 1 bis 8. */
export function einscheiben(o: { offen?: boolean; nummern?: boolean } = {}): S {
  const s = bild('Reibungskupplung im Schnitt', 370), cy = 185, d = o.offen ? 7 : 0;
  const R = (x1: number, x2: number, r1: number, r2: number, f: string) => ring(s, x1, x2, r1, r2, f, cy);
  welle(s, 60, 190, cy, 28);
  dreh(s, [[190, 0], [214, 0], [214, 50], [232, 60], [232, 142], [190, 142]], muster(s, 'A'), cy);
  welle(s, 222, 590, cy, 18);
  R(236 + d, 272 + d, 18, 34, muster(s, 'B')); R(240 + d, 246 + d, 34, 122, B_HELL);
  R(232 + d, 240 + d, 78, 126, BELAG); R(246 + d, 254 + d, 78, 126, BELAG);
  R(254 + 2 * d, 280 + 2 * d, 74, 128, muster(s, 'G'));
  dreh(s, [[232, 132], [320, 132], [320, 96], [330, 96], [330, 142], [232, 142]], '#eef1f5', cy);
  // Bohrungskanten bis zur Welle: Rand der Aussparung im Schwungrad, Deckelöffnung (Feder und Lager decken sie teilweise ab)
  for (const [x, r] of [[232, 60], [320, 96], [330, 96]]) for (const q of [-1, 1]) line(s, x, cy + q * r, x, cy + q * 18, { 'stroke-width': 1.5 });
  // Membranfeder: schräger Kegel, kippt am Deckel
  const xi = o.offen ? 330 : 360, xa = o.offen ? 295 : 282;
  dreh(s, [[xa, 122], [xa + 6, 122], [xi + 6, 34], [xi, 34]], '#e8a33d', cy);
  R(311, 320, 92, 100, TEIL); // Kippring am Deckel
  R(xi + 6, xi + 34, 20, 46, TEIL);
  poly(s, [[xi + 34, cy + 28], [xi + 47, cy + 28], [xi + 75, cy + 156], [xi + 62, cy + 156]], TEIL);
  achse(s, 44, 606, cy);
  if (o.nummern) {
    nr(s, 1, 70, 60, 120, cy - 14); nr(s, 2, 150, 24, 206, cy - 100); nr(s, 3, 226, 20, 236, cy - 116); nr(s, 4, 264, 20, 243 + d, cy - 60);
    nr(s, 5, 330, 22, 272, cy - 88); nr(s, 6, 452, 60, 334, cy - 68); nr(s, 7, 560, 90, 520, cy - 6); nr(s, 8, 510, 310, xi + 62, cy + 120);
  }
  return s;
}
/** Namen wie in der Lösung zu Aufgabe 4.7.3 aus dem Unterricht (16.12.2026). */
export const EINSCHEIBEN_TEILE = ['Kurbelwelle', 'Schwungrad', 'Kupplungsbeläge', 'Kupplungsscheibe', 'Kupplungsdruckplatte', 'Membranfeder', 'Getriebeantriebswelle', 'Ausrückgabel'];

export type Schalt = 'keine' | 'mechanisch' | 'hydraulisch' | 'elektrisch';
/** Lamellenkupplung. schalt = Antrieb der Anpresskraft, n = Anzahl Innenlamellen. */
export function lamellen(o: { schalt?: Schalt; n?: number; text?: boolean } = {}): S {
  const s = bild('Kupplung im Schnitt', 360), cy = 185, n = o.n ?? 3, a = o.schalt ?? 'keine';
  const R = (x1: number, x2: number, r1: number, r2: number, f: string) => ring(s, x1, x2, r1, r2, f, cy);
  bohrKante(s, 430, 124, cy); bohrKante(s, 230, 22, cy); // offenes Gehäuse rechts, Nabenbohrung zwischen den Wellen
  welle(s, 50, 206, cy); welle(s, 240, 590, cy);
  dreh(s, [[150, 22], [206, 22], [206, 124], [430, 124], [430, 140], [186, 140], [186, 48], [150, 48]], muster(s, 'A'), cy);
  R(230, 450, 22, 46, muster(s, 'B'));
  const x0 = 262, t = 9;
  for (let i = 0; i <= n; i++) {
    R(x0 + i * 2 * t, x0 + i * 2 * t + t, 58, 124, A_HELL);
    if (i < n) R(x0 + i * 2 * t + t, x0 + i * 2 * t + 2 * t, 46, 112, B_HELL);
  }
  const xe = x0 + (2 * n + 1) * t;
  if (a === 'hydraulisch') {
    R(206, 224, 58, 112, OEL); R(224, x0, 58, 112, TEIL); R(xe, xe + 14, 46, 122, '#8e99a5');
    for (const q of [-1, 1]) s.append(el('polyline', { points: `60,${cy + q * 7} 196,${cy + q * 7} 196,${cy + q * 80} 212,${cy + q * 80}`, fill: 'none', stroke: OELRAND, 'stroke-width': 5 }));
  } else if (a === 'elektrisch') {
    R(206, x0, 58, 122, '#8e99a5'); R(222, 250, 78, 106, '#c8702a'); R(xe, xe + 18, 50, 120, TEIL);
  } else {
    R(206, x0, 58, 122, '#8e99a5'); R(xe, xe + 14, 50, 120, TEIL);
    if (a === 'mechanisch') {
      for (const q of [-1, 1]) {
        poly(s, [[xe + 14, cy + q * 96], [xe + 26, cy + q * 96], [xe + 92, cy + q * 60], [xe + 86, cy + q * 50], [xe + 18, cy + q * 78]], '#e8a33d');
        kreis(s, xe + 28, cy + q * 82, 5, '#fff');
      }
      R(472, 524, 22, 52, TEIL);
      weg(s, 540, cy - 74, 470, cy - 74);
    } else for (const q of [-1, 1]) kraft(s, xe + 84, cy + q * 88, xe + 20, cy + q * 88);
  }
  achse(s, 36, 604, cy);
  if (o.text) {
    lab(s, 70, 30, 'Gehäuse', 156, 30, 200, 52);
    lab(s, 490, 280, 'Nabe', 488, 270, 440, cy + 36);
    if (a === 'keine') txt(s, xe + 92, cy - 80, 'F_N', { 'font-size': FS, fill: C.F, 'font-weight': 600 });
  }
  return s;
}
function doppel(): S {
  const s = bild('Kupplung im Schnitt');
  welle(s, 70, 400); welle(s, 410, 580);
  dreh(s, [[256, 130], [384, 130], [384, 22], [470, 22], [470, 46], [402, 46], [402, 148], [256, 148]], muster(s, 'A'));
  ring(s, 200, 360, 22, 42, muster(s, 'B'));
  dreh(s, [[262, 42], [284, 42], [284, 62], [306, 120], [262, 120]], muster(s, 'B'));
  dreh(s, [[364, 42], [348, 42], [348, 62], [326, 120], [364, 120]], muster(s, 'B'));
  dreh(s, [[290, 74], [308, 120], [308, 130], [324, 130], [324, 120], [342, 74]], BELAG);
  ring(s, 230, 262, 50, 106, '#d9ecfb');
  achse(s, 50, 590);
  return s;
}

// ---------- selbst schaltend ----------
/** Rutschkupplung: Scheibe zwischen zwei Reibbelägen, Tellerfedern pressen. */
export function rutsch(text = false): S {
  const s = bild('Kupplung im Schnitt', 350), cy = 175;
  const R = (x1: number, x2: number, r1: number, r2: number, f: string) => ring(s, x1, x2, r1, r2, f, cy);
  welle(s, 70, 560, cy);
  dreh(s, [[220, 22], [450, 22], [450, 38], [244, 38], [244, 100], [220, 100]], muster(s, 'A'), cy);
  R(244, 254, 50, 100, BELAG); R(278, 288, 50, 100, BELAG);
  R(254, 278, 40, 136, muster(s, 'B'));
  R(288, 306, 40, 100, muster(s, 'G'));
  for (const q of [-1, 1]) {
    const p: string[] = [];
    for (let i = 0; i < 5; i++) p.push(`${308 + i * 15},${cy + q * (i % 2 ? 43 : 84)}`);
    s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: '#c07a10', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
  }
  R(370, 400, 38, 78, TEIL);
  achse(s, 50, 580, cy);
  if (text) {
    lab(s, 320, 34, 'Kettenrad', 316, 30, 270, 52);
    lab(s, 440, 90, 'Einstellmutter', 436, 86, 390, 112);
    lab(s, 350, 320, 'Anpressfeder', 400, 300, 344, 240);
    lab(s, 50, 60, 'Reibbelag', 148, 56, 248, 88);
  }
  return s;
}
/** Fliehkraftkupplung von vorne. aussen = Fliehgewichte liegen an der Glocke an. */
export function flieh(aussen: boolean, text = false): S {
  const s = bild('Kupplung von vorne', 350), cx = 230, cy = 175, R = 140, d = aussen ? 0 : 16;
  kreis(s, cx, cy, R + 16, B_HELL); kreis(s, cx, cy, R, '#fff');
  for (const q of [-1, 1]) {
    const r2 = R - 10, r1 = 70, w = 0.95, sw = q > 0 ? 1 : 0;
    const pt = (r: number, a: number) => `${(cx + q * (r * Math.cos(a) - d)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    const sektor = (ra: number, ri: number, fill: string) =>
      s.append(el('path', { d: `M${pt(ra, -w)} A${ra},${ra} 0 0 ${sw} ${pt(ra, w)} L${pt(ri, w)} A${ri},${ri} 0 0 ${1 - sw} ${pt(ri, -w)}z`, fill, stroke: C.INK, 'stroke-width': 1.4 }));
    sektor(R, r2, BELAG); sektor(r2, r1, A_HELL);
  }
  const xf = 60 - d;
  feder(s, cx - xf, cx + xf, cy - 80); feder(s, cx - xf, cx + xf, cy + 80);
  kasten(s, cx - 84 + d, cx + 84 - d, cy - 14, cy + 14, '#8fb3da');
  kreis(s, cx, cy, 44, '#8fb3da'); kreis(s, cx, cy, 20, '#e6ebf1');
  drehsinn(s, cx, cy, 33, true, -90, 120);
  if (text) {
    lab(s, 450, 50, 'Glocke', 446, 46, cx + 112, 70);
    lab(s, 450, 115, 'Reibbelag', 446, 110, cx + 128 - d, 135);
    lab(s, 450, 180, 'Fliehgewicht', 446, 175, cx + 100 - d, 185);
    lab(s, 450, 245, 'Nabe', 446, 240, cx + 26, cy + 24);
    lab(s, 450, 310, 'Zugfeder', 446, 305, cx + 22, cy + 80);
  }
  return s;
}
/** Freilauf mit Klemmrollen. sperrt = Rollen klemmen. */
export function freilauf(sperrt: boolean, text = false): S {
  const s = bild('Kupplung von vorne', 350), cx = 230, cy = 175, R = 118;
  kreis(s, cx, cy, R + 34, A_HELL); kreis(s, cx, cy, R, '#fff');
  // Innenstern mit vier Taschen: hinten tief, vorne flach (Rampe)
  const p: P[] = [];
  const q = (r: number, a: number): P => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    for (let w = 0; w <= 0.61; w += 0.06) p.push(q(113, a + w));
    p.push(q(74, a + 0.64), q(80, a + 1.05), q(94, a + 1.5));
  }
  poly(s, p, B_HELL);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + (sperrt ? 1.2 : 0.92), m = sperrt ? R - 16 : R - 22;
    const [x, y] = q(m, a);
    kreis(s, x, y, 16, sperrt ? '#f2b8cd' : G_HELL);
  }
  kreis(s, cx, cy, 30, '#e6ebf1');
  if (sperrt) drehsinn(s, cx, cy, R + 17, true, -135, 60);
  else drehsinn(s, cx, cy, 50, true, -90, 200);
  if (text) {
    lab(s, 450, 70, 'Aussenring', 446, 66, cx + 112, 80);
    const [x, y] = q(sperrt ? R - 16 : R - 22, sperrt ? 1.2 : 0.92);
    lab(s, 450, 300, 'Klemmrolle', 446, 296, x, y);
    lab(s, 450, 185, 'Innenstern', 446, 180, cx + 60, cy + 8);
  }
  return s;
}
/** Strömungskupplung: Pumpenrad (links) und Turbinenrad (rechts). leitrad = Drehmomentwandler. */
export function stroemung(o: { nummern?: boolean; leitrad?: boolean } = {}): S {
  const s = bild('Kupplung mit Öl im Schnitt', 370), cy = 185, g = o.leitrad ? 30 : 8;
  welle(s, 60, 230, cy); welle(s, 330, 590, cy);
  dreh(s, [[206, 22], [220, 22], [220, 152], [432, 152], [432, 34], [446, 34], [446, 166], [206, 166]], '#eef1f5', cy);
  ring(s, 220, 250, 84, 100, A_HELL, cy); ring(s, 378, 390, 33, 66, B_HELL, cy); // Stege: Pumpenrad am Gehäuse, Turbinenrad an der Nabe
  for (const q of [-1, 1]) {
    const y = cy + q * 92, oben = y - 54, unten = y + 54;
    s.append(el('path', { d: `M${320 - g / 2},${oben} A70,54 0 0 0 ${320 - g / 2},${unten}z`, fill: A_HELL, stroke: C.INK, 'stroke-width': 1.5 }));
    s.append(el('path', { d: `M${320 + g / 2},${oben} A70,54 0 0 1 ${320 + g / 2},${unten}z`, fill: B_HELL, stroke: C.INK, 'stroke-width': 1.5 }));
    if (o.leitrad) kasten(s, 309, 331, y - q * 14, y - q * 52, G_HELL);
    // Ölkreislauf: aussen von der Pumpe zur Turbine, innen zurück
    const a = y + q * 26, i = y - q * 26, sw = q < 0 ? 1 : 0;
    s.append(el('path', { d: `M290,${a} L350,${a}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }));
    s.append(el('path', { d: `M352,${a} A26,26 0 0 ${sw} 352,${i} L294,${i}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') }));
    s.append(el('path', { d: `M288,${i} A26,26 0 0 ${sw} 288,${a}`, fill: 'none', stroke: C.V, 'stroke-width': 3.5 }));
  }
  ring(s, 220, 262, 22, 36, A_HELL, cy); ring(s, 378, 470, 22, 33, B_HELL, cy);
  bohrKante(s, 262, 22, cy); // Nabe des Pumpenrads: rechts ragt keine Welle hinein, die Bohrung ist offen
  achse(s, 44, 604, cy);
  if (o.nummern) {
    nr(s, 1, 120, 50, 276, cy - 110); nr(s, 2, 530, 50, 366, cy - 112); nr(s, 3, 100, 300, 228, cy + 142);
    if (o.leitrad) nr(s, 4, 540, 310, 322, cy + 62);
  }
  return s;
}

/** Bild einer Kupplungsart, ohne Namen im Bild. */
export function kupplungsbild(a: Art): S {
  switch (a) {
    case 'flansch': return flansch('schraube');
    case 'huelse': return flansch('huelse');
    case 'brechbolzen': return flansch('brech');
    case 'schalen': return schalen();
    case 'wulst': return wulst();
    case 'bogenzahn': return bogenzahn();
    case 'kreuzgelenk': return kreuzgelenk();
    case 'oldham': return oldham();
    case 'balg': return balg();
    case 'topfgelenk': return topfgelenk();
    case 'metallfeder': return metallfeder();
    case 'scheibe': return scheibe();
    case 'kegelhuelse': return kegelhuelse();
    case 'gelenkwelle': return gelenkwelle();
    case 'kette': return ketteBand(false);
    case 'stahlband': return ketteBand(true);
    case 'klauen': return klauen(true);
    case 'kegel': return kegel();
    case 'einscheiben': return einscheiben();
    case 'doppel': return doppel();
    case 'lamellen': return lamellen();
    case 'rutsch': return rutsch();
    case 'flieh': return flieh(true);
    case 'freilauf': return freilauf(true);
    case 'stroemung': return stroemung();
  }
}
/** Positionsnummern zu Aufgabe 4.7.1: je Teil (x, y) der Nummer und (tx, ty) am Teil. Reihenfolge wie `pos` in l471.ts. */
const POS471: Partial<Record<Art, [number, number, number, number][]>> = {
  scheibe: [[320, 20, 320, CY - 112], [130, 60, 240, CY - 24], [500, 60, 388, CY - 91], [190, 290, 284, CY + 112]],
  huelse: [[420, 22, 346, CY - 98], [190, 40, 290, CY - 85], [190, 300, 300, CY + 110]],
  bogenzahn: [[320, 24, 320, CY - 96], [150, 60, 280, CY - 76], [150, 290, 220, CY + 36]],
  topfgelenk: [[250, 24, 316, CY - 58], [410, 24, 336, CY - 56], [200, 290, 300, CY + 36], [470, 60, 412, CY - 60], [430, 300, 376, CY + 64]],
  metallfeder: [[530, 60, 385, CY - 41], [120, 290, 296, CY + 30], [530, 270, 418, CY + 60]],
  kegelhuelse: [[320, 20, 320, CY - 90], [320, 310, 220, CY + 43.2], [80, 50, 146, CY - 78], [520, 40, 450, CY - 118]],
  gelenkwelle: [[220, 40, GW.x + 4, GW.y - 8], [60, 220, 110, GW.y + 40], [40, 24, 74, GW.y - 50], [...off(gwP(100), 30, 110), ...gwP(100, 12)], [...off(gwP(240), 10, -100), ...gwP(240, -8)]],
  balg: [[320, 24, 325, CY - 89], [140, 300, 248, CY + 84], [110, 40, 166, CY - 70]],
};
function off([x, y]: P, dx: number, dy: number): P { return [x + dx, y + dy]; }
/** Kupplung aus Aufgabe 4.7.1 mit Positionsnummern. */
export function nummeriert(a: Art): S {
  const s = kupplungsbild(a);
  POS471[a]?.forEach(([x, y, tx, ty], i) => nr(s, i + 1, x, y, tx, ty));
  return s;
}
export const gebrochen = () => flansch('gebrochen');
/** Brechbolzenkupplung mit Fachwörtern wie im Buch. */
export function brechbolzen(): S {
  const s = flansch('brech');
  lab(s, 40, 30, 'gehärtete Buchsen', 230, 24, 306, CY - 96);
  lab(s, 420, 30, 'Brechbolzen', 416, 24, 356, CY - 85);
  lab(s, 20, 300, 'Antriebswelle', 150, 282, 180, CY + 10);
  lab(s, 470, 300, 'Abtriebswelle', 520, 282, 500, CY + 10);
  return s;
}

/** Einteilung der Kupplungen als Baum. leer = dieses Feld zeigt «?», die Nachbarn der Gruppe zeigen «…». */
export function baum(leer?: string): S {
  const s = bild('Einteilung der Kupplungen', 440);
  const gruppe = [['starr', 'drehstarr', 'elastisch'], ['fremdbetätigt', 'drehmomentbetätigt', 'drehzahlbetätigt', 'richtungsbetätigt']].find((g) => g.includes(leer ?? '')) ?? [];
  const feld = (x: number, y: number, w: number, t: string, t2 = '', f = '#eef1f5') => {
    s.append(el('rect', { x, y, width: w, height: t2 ? 62 : 42, rx: 6, fill: t === leer ? '#fff3c4' : f, stroke: C.INK, 'stroke-width': 1.4 }));
    txt(s, x + w / 2, y + (t2 ? 26 : 28), t === leer ? '?' : gruppe.includes(t) ? '…' : t, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
    if (t2) txt(s, x + w / 2, y + 51, t2, { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  };
  const ast = (x: number, y1: number, ys: number[], x2: number) => { line(s, x, y1, x, ys[ys.length - 1]); ys.forEach((y) => line(s, x, y, x2, y)); };
  line(s, 320, 50, 320, 66); line(s, 150, 66, 480, 66); line(s, 150, 66, 150, 82); line(s, 480, 66, 480, 82);
  ast(30, 124, [161, 237, 313], 50); ast(330, 124, [161, 237, 313, 389], 350);
  feld(220, 8, 200, 'Kupplungen');
  feld(16, 82, 270, 'nicht schaltbar', '', A_HELL); feld(316, 82, 310, 'schaltbar', '', B_HELL);
  feld(50, 130, 236, 'starr', 'Flansch, Schalen'); feld(50, 206, 236, 'drehstarr', 'Bogenzahn, Gelenk'); feld(50, 282, 236, 'elastisch', 'Gummi, Metallfeder');
  feld(350, 130, 276, 'fremdbetätigt', 'Schaltkupplung'); feld(350, 206, 276, 'drehmomentbetätigt', 'Sicherheitskupplung');
  feld(350, 282, 276, 'drehzahlbetätigt', 'Fliehkraftkupplung'); feld(350, 358, 276, 'richtungsbetätigt', 'Freilaufkupplung');
  return s;
}

export type Versatz = 'axial' | 'radial' | 'winklig' | 'fluchtend';
/** Lage zweier Wellenenden. */
export function versatz(a: Versatz): S {
  const s = bild('Lage der zwei Wellenenden', 250), y = 125, dy = a === 'radial' ? 30 : 0;
  const x2 = a === 'axial' ? 370 : 326;
  welle(s, 70, 310, y, 26);
  mittellinie(s, 50, y, a === 'radial' ? 420 : 330, y);
  const g = el('g', a === 'winklig' ? { transform: `rotate(10 320 ${y})` } : {});
  kasten(g, x2, x2 + 224, y + dy - 26, y + dy + 26, B_HELL);
  g.append(el('line', { x1: x2 - 24, y1: y + dy, x2: x2 + 250, y2: y + dy, stroke: C.GRAU, 'stroke-dasharray': strichpunkt(274) }));
  s.append(g);
  if (a === 'axial') for (const k of [-1, 1]) weg(s, 480, 200, 480 + k * 50, 200);
  if (a === 'radial') for (const k of [-1, 1]) weg(s, 480, 215 + (k < 0 ? 0 : 4), 480, 215 + k * 26);
  if (a === 'winklig') { mittellinie(s, 330, y, 600, y); drehsinn(s, 320, y, 256, true, 5, 9); }
  return s;
}
