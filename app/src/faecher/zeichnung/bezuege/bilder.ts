// Bauteilbilder für «Bezüge und Bezugssysteme» (ISO 5459). Eigene Zeichnungen, keine Buchbilder.
// Farben: Bezüge und Auflagen grün, Längen/Nummern blau, toleriertes Element orange (wie in der Werkstatt).
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, stellenFlaeche, stellenKreuz, stellenLinie, stellenRahmen } from '../../../core/draw/gps';
import { z, type GtZeile } from '../../../core/gps';
import { Zeichnung } from '../gps-werkstatt/bilder';

const E = 4;

// ---------- 1. Bezugselement und Bezug ----------
/** Teil mit welliger Unterseite auf dem Messtisch. Nummern 1–3 (ohne Namen) oder mit Namen. */
export function bezugElement(namen: boolean): SVGSVGElement {
  const s = blatt(300, 'Bezugselement und Bezug');
  // Messtisch
  s.append(el('rect', { x: 130, y: 214, width: 380, height: 34, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, 320, 238, 'Messtisch', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  // Teil mit welliger Unterseite (übertrieben gezeichnet); tiefste Punkte berühren den Tisch
  const xs: number[] = [];
  // Teil schmaler (170–470), damit Nummern und Schrift am Handy gross sind
  for (let x = 170; x <= 470; x += 10) xs.push(x);
  const unten = xs.map((x) => [x, 214 - 9 * (1 - Math.cos(((x - 170) / 300) * 2 * Math.PI * 2.2)) / 2 - 3 * Math.sin((x - 170) / 20)]);
  const tief = Math.max(...unten.map((p) => p[1]));
  const pts = unten.map(([x, y]) => [x, y + (214 - tief)]);
  const d = `M170,110 L470,110 L470,${pts[pts.length - 1][1]} ` + pts.slice().reverse().map(([x, y]) => `L${x},${y.toFixed(1)}`).join(' ') + ' Z';
  s.append(el('path', { d, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  // reale Unterseite hervorheben (grün)
  s.append(el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.M, 'stroke-width': 4, 'stroke-opacity': 0.8 }));
  // assoziierte Ebene: berührt von aussen (Tischoberkante), gestrichelt
  s.append(el('line', { x1: 140, y1: 214, x2: 500, y2: 214, stroke: C.M, 'stroke-width': 1.6, 'stroke-dasharray': '10 5' }));
  // Nummern
  const nr = (x: number, y: number, n: string, zx: number, zy: number) => {
    s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1 }));
    s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.L, 'stroke-width': 1.4 }));
    txt(s, x, y + 6, n, { 'text-anchor': 'middle', 'font-size': 18, fill: C.L });
  };
  nr(110, 170, '1', 180, pts[1][1] - 2);
  nr(540, 196, '2', 490, 214);
  nr(110, 90, '3', 170, 130);
  if (namen) {
    txt(s, 14, 268, '1: reale Fläche', { 'font-size': 17, fill: C.M });
    txt(s, 14, 290, '(Bezugselement)', { 'font-size': 17, fill: C.M });
    txt(s, 510, 268, '2: Bezug A', { 'font-size': 17, fill: C.M });
    txt(s, 510, 290, '(ideale Ebene)', { 'font-size': 17, fill: C.M });
    txt(s, 132, 96, 'Werkstück', { 'font-size': 17, fill: C.GRAU });
  }
  txt(s, 320, 290, 'Unebenheit stark übertrieben gezeichnet', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  return s;
}

// ---------- 2. Bestandteile des Bezugselement-Indikators ----------
export function indikatorTeile(): SVGSVGElement {
  const d = new Zeichnung(66, 'Bezugselement-Indikator');
  d.teil([[30, 30], [130, 30], [130, 48], [30, 48]]);
  bezug(d.s, 80 * E, 48 * E, 'A', 'down', 26);
  // Nummern: 1 Rahmen, 2 Buchstabe, 3 Bezugslinie, 4 Dreieck, 5 Bezugselement
  const nr = (x: number, y: number, n: number, zx: number, zy: number) => {
    d.s.append(el('line', { x1: x * E, y1: y * E, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1 }));
    d.stelle(x, y, n);
  };
  const yRahmen = 48 * E + 12 + 26; // Oberkante Kästchen
  nr(112, 62, 1, 80 * E + 13, yRahmen + 20);
  nr(50, 62, 2, 80 * E - 4, yRahmen + 13);
  nr(110, 54, 3, 80 * E + 1, 48 * E + 26);
  nr(52, 54, 4, 80 * E - 5, 48 * E + 4);
  nr(22, 40, 5, 30 * E + 30, 48 * E - 1);
  return d.s;
}

// ---------- 3. Drei Rahmen: Einzelbezug, gemeinsamer Bezug, Bezugssystem ----------
export const DREI_RAHMEN: GtZeile[][] = [
  [z('koaxialitaet', '0,03', ['A-B'], { zone: '⌀' })],
  [z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' })],
  [z('rechtwinkligkeit', '0,05', ['A'])],
];
export function dreiRahmen(reihe: number[]): SVGSVGElement {
  const s = blatt(220, 'Drei Toleranzindikatoren');
  reihe.forEach((r, i) => {
    const y = 30 + i * 62;
    s.append(el('circle', { cx: 60, cy: y + 15, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.4 }));
    txt(s, 60, y + 20, String(i + 1), { 'text-anchor': 'middle', 'font-size': 17, fill: C.L });
    indikator(s, 100, y, DREI_RAHMEN[r]);
  });
  return s;
}

// ---------- 4. Ausrichten nach 3-2-1 (isometrisch) ----------
const COS = Math.cos(Math.PI / 6), SIN = 0.5;
/** Isometrisch: x nach rechts unten, y nach links unten, z nach oben. */
const iso = (x: number, y: number, zz: number, k = 3.1, ox = 330, oy = 118): [number, number] => [ox + (x - y) * COS * k, oy + (x + y) * SIN * k - zz * k];
const poly = (p: [number, number, number][]) => p.map((q) => iso(...q).map((v) => v.toFixed(1)).join(',')).join(' ');

/**
 * Quader auf drei Bezugsebenen. A = Auflage unten (3 Punkte), B = Anschlag hinten (2 Punkte), C = Anschlag links (1 Punkt).
 * namen: Buchstaben der drei Ebenen (Primär, Sekundär, Tertiär). punkte: Berührpunkte zeigen.
 */
export function aufnahme321(o: { namen?: [string, string, string]; punkte?: boolean; zahlen?: boolean } = {}): SVGSVGElement {
  const [nA, nB, nC] = o.namen ?? ['A', 'B', 'C'];
  const s = blatt(380, 'Bezugssystem: Ausrichten nach 3-2-1');
  const eb = (p: [number, number, number][]) =>
    s.append(el('polygon', { points: poly(p), fill: C.M, 'fill-opacity': 0.1, stroke: C.M, 'stroke-width': 1.4 }));
  // Bezugsebenen: A (z = 0), B (y = 0), C (x = 0)
  eb([[0, 0, 0], [80, 0, 0], [80, 60, 0], [0, 60, 0]]);
  eb([[0, 0, 0], [80, 0, 0], [80, 0, 38], [0, 0, 38]]);
  eb([[0, 0, 0], [0, 60, 0], [0, 60, 38], [0, 0, 38]]);
  // Quader 60 × 40 × 22 in der Ecke, halb durchsichtig, damit die Punkte unten sichtbar bleiben
  const W = 60, D = 40, H = 22;
  const f = (p: [number, number, number][]) => s.append(el('polygon', { points: poly(p), fill: '#eef2f7', 'fill-opacity': 0.72, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  f([[W, 0, 0], [W, D, 0], [W, D, H], [W, 0, H]]);
  f([[0, D, 0], [W, D, 0], [W, D, H], [0, D, H]]);
  f([[0, 0, H], [W, 0, H], [W, D, H], [0, D, H]]);
  if (o.punkte !== false) {
    const punkt = (q: [number, number, number], n: string, dx = 7, dy = -6) => {
      const [x, y] = iso(...q);
      s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.M, stroke: '#fff', 'stroke-width': 1.2 }));
      if (o.zahlen) txt(s, x + dx, y + dy, n, { 'font-size': 17, fill: C.M, 'font-weight': 600, 'text-anchor': dx < 0 ? 'end' : 'start', 'paint-order': 'stroke', stroke: '#eef2f7', 'stroke-width': 4 });
    };
    punkt([10, 8, 0], `${nA}1`); punkt([50, 8, 0], `${nA}2`); punkt([30, 34, 0], `${nA}3`);
    punkt([12, 0, 11], `${nB}1`, 8, 7); punkt([48, 0, 11], `${nB}2`, -8, 0); // Namen frei von den Körperkanten
    punkt([0, 20, 11], `${nC}1`);
  }
  // Buchstaben der Ebenen
  // Beschriftung zweizeilig unter dem Kästchen: so bleibt das Bild schmal und die Schrift am Handy gross
  const box = (q: [number, number, number], n: string, t: string[], dx: number) => {
    const [x, y] = iso(...q);
    s.append(el('rect', { x: x - 15, y: y - 15, width: 30, height: 30, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
    txt(s, x, y + 6.5, n, { 'text-anchor': 'middle', 'font-size': 19 });
    t.forEach((z, i) => txt(s, x + dx, y + 36 + i * 18, z, { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU }));
  };
  box([80, 60, 0], nA, ['Auflage'], 0);
  box([92, 0, 30], nB, ['Anschlag', 'hinten'], 14);
  box([0, 72, 30], nC, ['Anschlag', 'links'], -10);
  return s;
}

// ---------- 5. Freiheitsgrade ----------
export type FG = 'tx' | 'ty' | 'tz' | 'rx' | 'ry' | 'rz';
export const FG_NAME: Record<FG, string> = {
  tx: 'Verschieben in x', ty: 'Verschieben in y', tz: 'Verschieben in z',
  rx: 'Drehen um x', ry: 'Drehen um y', rz: 'Drehen um z',
};
/** Koordinatenkreuz mit 6 Freiheitsgraden. Gesperrte werden grau und durchgestrichen gezeichnet. */
export function freiheitsgrade(gesperrt: FG[] = [], titel = 'Sechs Freiheitsgrade'): SVGSVGElement {
  const s = blatt(300, titel);
  const o: [number, number] = [320, 170];
  const ax: Record<'x' | 'y' | 'z', [number, number]> = { x: [COS, SIN], y: [-COS, SIN], z: [0, -1] };
  (['x', 'y', 'z'] as const).forEach((a) => {
    const [dx, dy] = ax[a];
    const tr = `t${a}` as FG, rot = `r${a}` as FG;
    const zu = gesperrt.includes(tr), zuR = gesperrt.includes(rot);
    const L = 120;
    const ex = o[0] + dx * L, ey = o[1] + dy * L;
    // Verschiebung: Doppelpfeil (blau)
    const fb = zu ? '#b8bec6' : C.L;
    s.append(el('line', { x1: o[0] - dx * 40, y1: o[1] - dy * 40, x2: ex, y2: ey, stroke: fb, 'stroke-width': 3 }));
    const pf = (x: number, y: number, ddx: number, ddy: number) => {
      const a2 = Math.atan2(ddy, ddx);
      s.append(el('polygon', { points: `${x},${y} ${x - 14 * Math.cos(a2 - 0.35)},${y - 14 * Math.sin(a2 - 0.35)} ${x - 14 * Math.cos(a2 + 0.35)},${y - 14 * Math.sin(a2 + 0.35)}`, fill: fb }));
    };
    pf(ex, ey, dx, dy);
    pf(o[0] - dx * 40, o[1] - dy * 40, -dx, -dy);
    txt(s, ex + dx * 18 + (a === 'z' ? 12 : 0), ey + dy * 18 + 5, a, { 'text-anchor': 'middle', 'font-size': 16, fill: fb, 'font-weight': 600 });
    // Drehung: Ellipsenbogen um die Achse (grün)
    const fr = zuR ? '#b8bec6' : C.M;
    const cx = o[0] + dx * 78, cy = o[1] + dy * 78;
    const nx = -dy, ny = dx; // senkrecht zur Achse in der Bildebene
    const r1 = 22, r2 = 9;
    const pts: string[] = [];
    for (let t = -0.3; t <= Math.PI * 1.55; t += 0.15) {
      const px = cx + nx * r1 * Math.cos(t) + dx * r2 * Math.sin(t);
      const py = cy + ny * r1 * Math.cos(t) + dy * r2 * Math.sin(t);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: fr, 'stroke-width': 2.6 }));
    const last = pts[pts.length - 1].split(',').map(Number), prev = pts[pts.length - 2].split(',').map(Number);
    const a3 = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
    s.append(el('polygon', { points: `${last[0] + 8 * Math.cos(a3)},${last[1] + 8 * Math.sin(a3)} ${last[0] + 7 * Math.cos(a3 + 2.2)},${last[1] + 7 * Math.sin(a3 + 2.2)} ${last[0] + 7 * Math.cos(a3 - 2.2)},${last[1] + 7 * Math.sin(a3 - 2.2)}`, fill: fr }));
    if (zu) stellenKreuz(s, ex - dx * 14, ey - dy * 14, '#8a929c', 8);
    if (zuR) stellenKreuz(s, cx, cy, '#8a929c', 8);
  });
  // Legende
  s.append(el('line', { x1: 24, y1: 270, x2: 54, y2: 270, stroke: C.L, 'stroke-width': 3 }));
  txt(s, 62, 276, 'Verschieben', { 'font-size': 18, fill: C.L });
  s.append(el('line', { x1: 200, y1: 270, x2: 230, y2: 270, stroke: C.M, 'stroke-width': 3 }));
  txt(s, 238, 276, 'Drehen', { 'font-size': 18, fill: C.M });
  if (gesperrt.length) txt(s, 340, 276, 'grau mit × = gesperrt', { 'font-size': 18, fill: C.GRAU });
  return s;
}

// ---------- 6. Bezugsstellen ----------
/**
 * Ansicht auf die Unterseite eines Gussteils mit drei Bezugsstellen 1–3 (Punkt, Linie, Fläche).
 * fehler: 'kreuz' = Linie mit nur einem Kreuz, 'toleranz' = Lage mit Toleranz statt TED.
 */
export function bezugsstellen(o: { rahmen?: boolean; nummern?: boolean; fehler?: 'kreuz' | 'toleranz' } = {}): SVGSVGElement {
  const d = new Zeichnung(92, 'Bezugsstellen auf der Unterseite');
  d.teil([[24, 26], [124, 26], [124, 72], [24, 72]]);
  d.notiz(62, 22, 'Ansicht von unten');
  const s = d.s;
  // 1 Punkt
  stellenKreuz(s, 40 * E, 38 * E);
  // 2 Linie
  stellenLinie(s, 40 * E, 62 * E, 76 * E, 62 * E, C.INK, o.fehler === 'kreuz' ? 1 : 2);
  // 3 Fläche
  stellenFlaeche(s, 100 * E, 34 * E, 12 * E, 12 * E);
  if (o.nummern) {
    d.stelle(46, 34, 1);
    d.stelle(58, 58, 2);
    d.stelle(106, 50.5, 3);
  }
  if (o.rahmen) {
    stellenRahmen(s, 16 * E, 14 * E, '', 'A1', 40 * E - 5, 38 * E - 5);
    stellenRahmen(s, 92 * E, 85 * E, '', 'A2', 72 * E, 62 * E + 6);
    stellenRahmen(s, 140 * E, 16 * E, '12×12', 'A3', 112 * E, 34 * E);
  }
  // Lage der Punktstelle
  d.hilf(40, 39, 40, 84); d.hilf(24, 73, 24, 84);
  d.mass(24, 82, 40, 82, '');
  if (o.fehler === 'toleranz') d.notiz(27, 80.5, '16±0,1');
  else d.ted(32, 82, '16');
  return s;
}

/** Seitenansicht: Bezugsrahmen A mit dem Text «A1, 2, 3». */
export function stellenRahmenSeite(): SVGSVGElement {
  const d = new Zeichnung(56, 'Bezug aus Bezugsstellen');
  d.teil([[30, 20], [130, 20], [130, 34], [30, 34]]);
  bezug(d.s, 80 * E, 34 * E, 'A', 'down', 10);
  txt(d.s, 80 * E + 20, 34 * E + 12 + 10 + 18, 'A1, 2, 3', { 'font-size': 15 });
  stellenKreuz(d.s, 44 * E, 34 * E);
  stellenKreuz(d.s, 116 * E, 34 * E);
  stellenKreuz(d.s, 66 * E, 34 * E);
  return d.s;
}

// ---------- 7. Modifikator >< (nur Richtung) ----------
export function nurRichtung(): SVGSVGElement {
  const d = new Zeichnung(92, 'Modifikator nur Richtung');
  // Winkel mit Bohrung im stehenden Schenkel (Schnitt)
  d.schnitt([[36, 20], [50, 20], [50, 36], [36, 36]]);
  d.schnitt([[36, 46], [50, 46], [50, 64], [36, 64]]);
  d.schnitt([[50, 54], [118, 54], [118, 64], [50, 64]]);
  // Kanten der leeren Bohrung an beiden Stirnseiten (TB S. 74)
  d.linie(36, 36, 36, 46); d.linie(50, 36, 50, 46);
  d.mitte(30, 41, 60, 41);
  d.hilf(50, 36, 62, 36); d.hilf(50, 46, 62, 46);
  d.mass(60, 36, 60, 46, '⌀20');
  bezug(d.s, 84 * E, 64 * E, 'A', 'down', 8);
  bezug(d.s, 36 * E, 28 * E, 'B', 'left', 8);
  // TED: Achse 23 über A
  d.hilf(51, 41, 128, 41); d.hilf(119, 64, 128, 64);
  d.mass(126, 41, 126, 64, '');
  d.ted(126, 52.5, '23');
  d.markiere(36, 41, 50, 41, true);
  indikator(d.s, 64 * E, 14 * E, [z('position', '0,2', ['B ><', 'A'], { zone: '⌀' })]);
  hinweislinie(d.s, [[64 * E, 14 * E + 15], [60 * E, 14 * E + 15], [60 * E, 36 * E]]);
  return d.s;
}

// ---------- 8. Bezugssystem in der Draufsicht (Zufallsbuchstaben) ----------
/** Platte mit Bohrung in der Draufsicht. lang = Buchstabe der langen Kante (unten), kurz = linke Kante, unten = Unterseite. */
export function platteZeichnen(d: Zeichnung, lang: string, kurz: string, unterseite: string) {
  d.teil([[30, 18], [130, 18], [130, 66], [30, 66]]);
  d.kreis(80, 40, 6);
  d.mitte(70, 40, 90, 40); d.mitte(80, 30, 80, 50);
  d.hilf(80, 47, 80, 80); d.hilf(30, 67, 30, 80);
  d.mass(30, 78, 80, 78, '');
  d.ted(55, 78, '50');
  d.hilf(73, 40, 20, 40); d.hilf(20, 66, 29, 66);
  d.mass(22, 40, 22, 66, '');
  d.ted(22, 53, '26');
  const k = 6 * Math.SQRT1_2;
  d.pfeilLinie([[80 + k, 40 - k], [96, 26], [118, 26]]);
  d.notiz(98, 24.5, '⌀12');
  d.markiere(80, 34, 80, 46, true);
  d.bezug(30, 26, kurz, 'left', 8);
  d.bezug(110, 66, lang, 'down', 6);
  d.notiz(88, 63, `${unterseite} = Unterseite`);
}
export function platteDraufsicht(lang: string, kurz: string, unterseite: string, soll?: GtZeile[], farbe?: string): SVGSVGElement {
  const d = new Zeichnung(92, 'Platte mit Bohrung');
  platteZeichnen(d, lang, kurz, unterseite);
  if (soll) d.rahmen(96, 27, soll, [], farbe);
  return d.s;
}

/** Leeres Blatt mit einem Rahmen (für Lesefragen). */
export function nurRahmen(zeilen: GtZeile[], titel: string): SVGSVGElement {
  const s = blatt(90, titel);
  indikator(s, 200, 30, zeilen);
  return s;
}


// ---------- 9. Erlaubte Bezugsbuchstaben (NA S. 137, Fussnote) ----------
/**
 * Abgesetzte Welle mit vier Bezugsdreiecken: zwei Lagersitze (an der Masslinie), zwei Stirnflächen.
 * b = vier Buchstaben in der Reihenfolge linker Sitz, rechter Sitz, linke Stirn, rechte Stirn.
 * rot = Index des Buchstabens, der rot erscheint (Lösung).
 */
export function vierBezuege(b: string[], rot?: number): SVGSVGElement {
  const d = new Zeichnung(80, 'Welle mit vier Bezügen');
  d.welle([[26, 36], [50, 36], [50, 28], [98, 28], [98, 36], [122, 36], [122, 52], [98, 52], [98, 60], [50, 60], [50, 52], [26, 52]]);
  d.mitte(20, 44, 128, 44);
  d.mass(34, 36, 34, 52, '⌀20');
  d.mass(114, 36, 114, 52, '⌀20');
  d.mass(74, 28, 74, 60, '⌀32');
  const ort: [number, number, 'down' | 'left' | 'right'][] = [[34, 52, 'down'], [114, 52, 'down'], [26, 40, 'left'], [122, 40, 'right']];
  ort.forEach(([x, y, dir], i) => bezug(d.s, x * E, y * E, b[i], dir, 8, i === rot ? '#c4242a' : C.INK));
  return d.s;
}

// ---------- 10. Bezugsbuchstaben: Alphabet und Verwechslungen (Wunsch Elias 21.12.) ----------
const ROT = '#c4242a';
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const GESPERRT = ['I', 'O', 'Q', 'X'];

/**
 * Alphabet als Reihe von Bezugsrahmen. Buchstaben bis «bis» sind schon vergeben (grau gefüllt).
 * loesung: gesperrte Buchstaben rot durchgestrichen, «neu» grün umrandet.
 */
export function alphabet(bis: string, neu?: string, loesung = false): SVGSVGElement {
  const s = blatt(loesung && neu ? 222 : 196, loesung ? 'Alphabet: I, O, Q, X auslassen' : 'Schon vergebene Bezugsbuchstaben');
  const b = 40, g = 7, x0 = (640 - 13 * b - 12 * g) / 2;
  const iBis = ALPHA.indexOf(bis);
  ALPHA.forEach((c, i) => {
    const x = x0 + (i % 13) * (b + g), y = 24 + Math.floor(i / 13) * (b + 34);
    const vergeben = i <= iBis && !GESPERRT.includes(c), gesperrt = loesung && GESPERRT.includes(c), gut = loesung && c === neu;
    s.append(el('rect', { x, y, width: b, height: b, fill: vergeben ? '#dfe4ea' : '#fff', stroke: gut ? C.M : C.INK, 'stroke-width': gut ? 4 : 1.6 }));
    txt(s, x + b / 2, y + b / 2 + 8, c, { 'text-anchor': 'middle', 'font-size': 23, fill: gesperrt ? ROT : vergeben ? C.GRAU : C.INK, 'font-weight': gut ? 700 : 400 });
    if (gesperrt) s.append(el('line', { x1: x + 4, y1: y + b - 4, x2: x + b - 4, y2: y + 4, stroke: ROT, 'stroke-width': 3 }));
  });
  const L = { 'text-anchor': 'middle', 'font-size': 19, fill: C.GRAU };
  if (loesung) {
    txt(s, 320, 186, 'grau = schon vergeben · rot = nie verwenden', L);
    if (neu) txt(s, 320, 212, `grün = nächster Buchstabe ${neu}`, { ...L, fill: C.M, 'font-weight': 600 });
  } else txt(s, 320, 186, 'grau = schon vergeben', L);
  return s;
}

/** Womit man I, O, Q, X verwechseln kann. nur = nur diese Zeile mit «?» (Frage); hervor = diese Zeile betonen (Lösung). */
export const VERWECHSELT: Record<string, [string, string]> = {
  I: ['1', 'Ziffer 1'],
  O: ['0', 'Ziffer 0'],
  Q: ['O', 'Buchstabe O'],
  X: ['×', 'Malzeichen ×'],
};
export function verwechslung(o: { nur?: string; hervor?: string } = {}): SVGSVGElement {
  const zeilen = o.nur ? [o.nur] : GESPERRT;
  const zh = 62, h = 30 + zeilen.length * zh + (o.nur ? 6 : 28);
  const s = blatt(h, o.nur ? 'Gesperrter Bezugsbuchstabe' : 'Warum I, O, Q und X gesperrt sind');
  zeilen.forEach((c, i) => {
    const y = 22 + i * zh, farbe = o.hervor && o.hervor !== c ? C.GRAU : C.INK;
    // Bezugsrahmen mit Buchstabe
    s.append(el('rect', { x: 150, y, width: 46, height: 46, fill: '#fff', stroke: farbe, 'stroke-width': 2 }));
    txt(s, 173, y + 32, c, { 'text-anchor': 'middle', 'font-size': 28, fill: o.hervor === c ? ROT : farbe, 'font-weight': o.hervor === c ? 700 : 400 });
    txt(s, 266, y + 32, 'sieht aus wie', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
    if (o.nur) {
      txt(s, 366, y + 33, '?', { 'text-anchor': 'middle', 'font-size': 30, fill: C.L, 'font-weight': 700 });
      return;
    }
    const [zeichen, name] = VERWECHSELT[c];
    txt(s, 356, y + 33, zeichen, { 'text-anchor': 'middle', 'font-size': 30, fill: farbe });
    txt(s, 392, y + 30, name, { 'font-size': 18, fill: farbe });
  });
  if (!o.nur) txt(s, 320, h - 12, 'Darum: diese vier Buchstaben nie als Bezug verwenden.', { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  return s;
}
