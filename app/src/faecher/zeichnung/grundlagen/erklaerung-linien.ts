// Bild-Erklärung Karte «Linienarten und Linienbreiten»: zg22–zg33, zg47, zg48.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { BAU_REIHE, BAU_TEIL, bauteil, hinweisBild, linie, type BauFehler, type Ende } from './bilder';
import { BREITE, ELEMENT, LINIEN, LINIENGRUPPEN, LINIE_NAH, RANG, formatGruppe, type FormatId, type LinieId } from './daten';
import { LI, TON, bild, kante, kasten, linien, massS, massW, mitProbe, mitte, nr, paar, ring, schraffur, szene, tabelle, wort, zug, type S } from './erklaerung-bilder';

const N = (id: LinieId) => LINIEN[id].name;
const mm = (x: number) => `${fmt(x, 2)} mm`;

/** Warum gerade diese Linie: ein Satz pro Anwendung aus ANW. */
const GRUND: Record<string, string> = {
  'sichtbare Kanten': 'Diese Kanten siehst du direkt am Teil. Sie sind das Wichtigste, also dick und durchgezogen',
  'verdeckte Kanten': 'Die Bohrung liegt hinter Material. Man sieht sie nicht, darum dünne Striche',
  'verdeckte Umrisse': 'Die Tasche liegt auf der Rückseite. Du siehst sie von vorne nicht, darum dünne Striche',
  Mittellinien: 'Die Mitte ist keine Kante, sie ist nur gedacht. Dafür steht dünn: langer Strich, Punkt',
  Symmetrielinien: 'Links und rechts sind Spiegelbilder. Die Spiegelachse ist gedacht wie eine Mitte: dünn mit Strich und Punkt',
  Masslinien: 'Die Masslinie gehört nicht zum Teil, sie hilft nur beim Bemassen. Also dünn und durchgezogen',
  Schraffuren: 'Die Schraffur zeigt nur, dass Material geschnitten ist. Sie ist keine Kante, also dünn und durchgezogen',
  Lochkreise: 'Der Kreis geht durch die Mitten der Löcher. Am Teil gibt es ihn nicht. Er zählt zu den Mitten: dünn mit Strich und Punkt',
  'Teilkreise bei Verzahnungen': 'Der Teilkreis ist nur ein gedachter Kreis im Zahn. Man sieht ihn am Rad nicht: dünn mit Strich und Punkt',
  Gewindegrund: 'Der Grund liegt tief im Gewinde. Man deutet ihn nur an: dünn und durchgezogen. Dick ist aussen die Gewindespitze',
  Gewindespitzen: 'Die Spitzen bilden aussen den sichtbaren Umriss des Gewindes. Also dick. Dünn ist innen der Gewindegrund',
  'Umrisse benachbarter Teile': 'Der Tisch gehört nicht zum gezeichneten Teil. Er zeigt nur die Umgebung: dünn mit zwei Punkten',
  'Endstellungen beweglicher Teile': 'Der Hebel ist nur einmal da. Die zweite Lage ist bloss angedeutet: dünn mit zwei Punkten',
  'Kennzeichnung von Schnittebenen': 'Hier schneidet man das Teil in Gedanken durch. Das muss auffallen: dick mit Strich und Punkt',
  'Hinweis- und Bezugslinien': 'Die Linie führt nur vom Text zum Teil. Sie ist eine Hilfe, also dünn und durchgezogen',
  Schwerlinien: 'Die Linie geht durch die Schwerpunkte des Profils. Sie ist gedacht, liegt aber nicht in der Mitte: dünn mit zwei Punkten',
  'Lichtkanten bei Durchdringungen': 'Der Übergang ist gerundet. Es gibt keine scharfe Kante, nur einen Lichtwechsel: dünn und durchgezogen',
  'Bereiche, in denen Wärmebehandlung nicht zulässig ist': 'Hier gilt ein Verbot. Dafür gibt es eine eigene Linie: dicke Punkte neben der Kante',
};
/** Szene zu einer Linienart für zg47. */
const BEISPIEL: Partial<Record<LinieId, string>> = { '01.1': 'Masslinien', '01.2': 'sichtbare Kanten', '02.1': 'verdeckte Kanten', '04.1': 'Mittellinien', '04.2': 'Kennzeichnung von Schnittebenen', '05.1': 'Umrisse benachbarter Teile', punkt: 'Bereiche, in denen Wärmebehandlung nicht zulässig ist' };

/** Platte, rechts von Hand (Freihand) oder am CAD (Zickzack) abgebrochen, Schnitt mit Bohrung. */
const bruch = (cad: boolean, an = false) => (s: S) => {
  const h = schraffur(s); s.append(el('path', { d: 'M30,40 H90 V120 H30 Z M130,40 H190 V120 H130 Z', fill: h }));
  s.append(el('path', { d: 'M190,40 H280 V120 H190 Z', fill: '#eef2f7' }));
  kante(s, 'M30,40 H280 V120 H30 Z', 'none'); line(s, 90, 40, 90, 120, { 'stroke-width': 2.6 }); line(s, 130, 40, 130, 120, { 'stroke-width': 2.6 }); mittellinie(s, 110, 24, 110, 136);
  if (an) line(s, 190, 40, 190, 120, { stroke: '#ffe27a', 'stroke-width': 14 });
  linie(s, cad ? 'zickzack' : 'freihand', 190, 40, 190, 120, { ds: 1.3 });
};
/** Hülse im Halbschnitt: Grenze zwischen Schnitt und Ansicht ist die Mittellinie. */
const halbschnitt: Bild = bild(230, 'Halbschnitt einer Hülse', (s) => {
  const h = schraffur(s); s.append(el('path', { d: 'M170,105 H470 V175 H170 Z', fill: '#fff' }));
  s.append(el('path', { d: 'M170,35 H470 V105 H170 Z', fill: '#eef2f7' })); s.append(el('path', { d: 'M170,140 H470 V175 H170 Z', fill: h }));
  kante(s, 'M170,35 H470 V175 H170 Z', 'none'); line(s, 170, 140, 470, 140, { 'stroke-width': 2.6 });
  zug(s, '04.1', 'M150,105 H490', true); wort(s, 500, 76, 'Ansicht'); wort(s, 500, 146, 'Schnitt'); wort(s, 320, 214, 'Grenze = Mittellinie', { 'text-anchor': 'middle', fill: C.L });
});

// ---------- Linienbreiten ----------
/** Zwei Linien stark vergrössert mit Breitenmass. */
const breiten = (b: string, s2: string, vb = 40, an: 'b' | 's' | '' = ''): Bild => bild(210, 'Linienbreiten stark vergrössert', (s) => {
  for (const [y, h, t, n, k] of [[34, vb, b, 'breit', 'b'], [140, vb / 2, s2, 'schmal', 's']] as const) {
    if (an === k) kasten(s, 8, y - 24, 624, h + 48, TON, { stroke: 'none', rx: 6 });
    s.append(el('rect', { x: 130, y, width: 330, height: h, fill: C.INK })); txt(s, 20, y + h / 2 + 6, n, { 'font-size': 20, 'font-weight': 700 });
    for (const [a, z] of [[y - 22, y], [y + h + 22, y + h]]) line(s, 490, a, 490, z, { 'marker-end': ref(s, 'D') });
    line(s, 464, y, 498, y); line(s, 464, y + h, 498, y + h); line(s, 490, y, 490, y + h); txt(s, 508, y + h / 2 + 7, t, { 'font-size': 20, fill: C.L });
  }
});
const gruppen = (an?: 'klein' | 'gross', leer = false): Bild => tabelle('Linienbreiten nach Format', ['Format', 'breit', 'schmal'], [['A4, A3, A2', leer ? '?' : '0,5 mm', leer ? '?' : '0,25 mm'], ['A1, A0', leer ? '?' : '0,7 mm', leer ? '?' : '0,35 mm']], [24, 240, 420], an ? [an === 'klein' ? 0 : 1] : [], 50);
const GT = (an: number[]): Bild => tabelle('Liniengruppen', ['Gruppe', 'breit', 'schmal', 'Mass, Toleranz'], LINIENGRUPPEN.map((g) => [fmt(g.g, 2), fmt(g.breit, 2), fmt(g.schmal, 2), fmt(g.mass, 2)]), [24, 160, 300, 440], an, 34);
/** Strichlinie und Strichpunktlinie gross, mit Massen. */
const elemente = (a: string, b: string, c: string, an = ''): Bild => bild(250, 'Linienelemente vergrössert', (s) => {
  const d = 5, st = ELEMENT.strich * d, lu = ELEMENT.luecke * d, la = ELEMENT.langerStrich * d, y1 = 70, y2 = 186, P = { stroke: C.INK, 'stroke-width': d };
  for (let i = 0; i < 7; i++) line(s, 60 + i * (st + lu), y1, 60 + i * (st + lu) + st, y1, P);
  let x = 60; for (let i = 0; i < 3; i++) { line(s, x, y2, x + la, y2, P); x += la + lu; if (i < 2) { line(s, x, y2, x + 3, y2, P); x += 3 + lu; } }
  const G = (x1: number, x2: number, y: number) => s.prepend(el('rect', { x: x1 - 3, y: y - 14, width: x2 - x1 + 6, height: 28, fill: '#ffe27a' }));
  if (an.includes('a')) G(60, 60 + st, y1); if (an.includes('b')) G(60 + 2 * st + lu, 60 + 2 * (st + lu), y1); if (an.includes('c')) G(60, 60 + la, y2);
  s.querySelectorAll(':scope > rect[fill="#ffe27a"]').forEach((r) => s.insertBefore(r, s.querySelector(':scope > line')));
  massW(s, 60, 60 + st, 36, a, y1 - 3); massW(s, 60, 60 + la, 152, c, y2 - 3);
  const g1 = 60 + 2 * st + lu, g2 = g1 + lu; for (const q of [g1, g2]) line(s, q, y1 - 3, q, 30); line(s, g1 - 24, 36, g1, 36, { 'marker-end': ref(s, 'D') }); line(s, g2 + 64, 36, g2, 36, { 'marker-end': ref(s, 'D') }); line(s, g1, 36, g2, 36); txt(s, g2 + 14, 30, b, { 'font-size': 20, fill: C.L });
  wort(s, 60, 104, 'Strichlinie'); wort(s, 60, 222, 'Strichpunktlinie');
});
/** Zwei parallele Linien mit Breite d und Abstand a (mm), 1 mm = 80 Einheiten. */
const abstand = (d: number, a: number, td: string, ta: string, gut?: boolean): Bild => bild(250, 'Zwei parallele Linien stark vergrössert', (s) => {
  const k = 80, y = 34; for (const q of [y, y + (d + a) * k]) s.append(el('rect', { x: 150, y: q, width: 330, height: d * k, fill: C.INK }));
  massS(s, y + d * k, y + (d + a) * k, 116, ta, 150); line(s, 484, y, 520, y); line(s, 484, y + d * k, 520, y + d * k);
  line(s, 512, y - 24, 512, y, { 'marker-end': ref(s, 'D') }); line(s, 512, y + d * k + 24, 512, y + d * k, { 'marker-end': ref(s, 'D') }); txt(s, 528, y + (d * k) / 2 + 7, td, { 'font-size': 20, fill: C.L });
  if (gut !== undefined) mitte(s, 315, y + (d + a / 2) * k + 7, gut ? 'genug Abstand' : 'zu eng', { 'font-size': 20, 'font-weight': 700, fill: gut ? C.M : '#d32f2f' });
});

// ---------- Lagerbock (zg29, zg30) ----------
type L4 = [number, number, number, number];
/** Linien gelb hinterlegen, die Linienart bleibt sichtbar. */
const strich = (b: Bild, ...ls: L4[]): Bild => dazu(b, (s) => s.append(el('path', { d: ls.map(([x1, y1, x2, y2]) => `M${x1},${y1} L${x2},${y2}`).join(' '), fill: 'none', stroke: '#ffd84d', 'stroke-width': 11, 'stroke-linecap': 'round', style: 'mix-blend-mode:multiply' })));
const STELLE: Record<number, L4[]> = {
  1: [...[...Array(12)].map((_, i): L4 => { const P = (k: number) => [320 - 75 * Math.cos((k * Math.PI) / 12), 187 - 75 * Math.sin((k * Math.PI) / 12)]; return [...P(i), ...P(i + 1)] as L4; }), [140, 262, 245, 262], [245, 262, 245, 187], [395, 187, 395, 262], [395, 262, 500, 262], [500, 262, 500, 298], [140, 262, 140, 298]],
  2: [[450.5, 262, 450.5, 298], [477.5, 262, 477.5, 298]], 3: [[270, 187, 370, 187], [320, 137, 320, 237]], 4: [[245, 72, 395, 72]],
  5: [[100, 298, 100, 330], [100, 330, 540, 330], [540, 330, 540, 298]], 6: [[218, 262, 218, 298]], 7: [[150, 290, 154, 270], [196, 290, 208, 270]],
};
const zeig = (b: Bild, n: number): Bild => dazu(nr(strich(b, ...STELLE[n]), n), (s) => s.querySelectorAll('text').forEach((q) => { if (/^(50|[1-7])$/.test(q.textContent ?? '')) q.setAttribute('font-size', '18'); }));
const BAU: Record<number, { l: LinieId; satz: string; nicht: string }> = {
  1: { l: '01.2', satz: 'Den Umriss des Lagerbocks siehst du direkt. Sichtbare Kanten sind dick und durchgezogen', nicht: 'Die schmale Volllinie wäre für Masse und Schraffur' },
  2: { l: '02.1', satz: 'Die rechte Bohrung liegt in der Grundplatte hinter Material. Verdeckte Kanten sind dünn gestrichelt', nicht: 'Die breite Strichlinie steht für Oberflächenbehandlung' },
  3: { l: '04.1', satz: 'Die Mitte der Lagerbohrung ist nur gedacht. Mitten sind dünn, mit langem Strich und Punkt', nicht: 'Breit wäre sie eine Schnittebene' },
  4: { l: '01.1', satz: 'Die Masslinie hilft nur beim Bemassen. Sie ist dünn und durchgezogen', nicht: 'Breit wäre sie eine Körperkante' },
  5: { l: '05.1', satz: 'Der Tisch gehört nicht zum Lagerbock. Nachbarteile sind dünn, mit zwei Punkten', nicht: 'Mit nur einem Punkt wäre es eine Mittellinie' },
  6: { l: 'freihand', satz: 'Hier hört der Teilschnitt auf. Die dünne Welle zeigt: Es ist keine Kante, der Schnitt ist nur abgebrochen', nicht: 'Die Zickzacklinie hätte Zacken und gerade Stücke' },
  7: { l: '01.1', satz: 'Die Schraffur zeigt geschnittenes Material. Sie ist keine Kante, also dünn und durchgezogen', nicht: 'Breit würde sie die Kanten übertönen' },
};
const FNAME: Record<BauFehler, { sieht: string; folge: string }> = {
  umriss: { sieht: 'Der Umriss ist gleich dünn wie die Masslinie', folge: 'So hebt sich das Teil nicht von den Massen ab' },
  verdeckt: { sieht: 'Die Bohrung rechts ist durchgezogen', folge: 'So sieht sie aus wie eine Hilfslinie statt wie eine verdeckte Kante' },
  mitte: { sieht: 'Die Mitte der Lagerbohrung hat nur Striche, keine Punkte', folge: 'So liest man sie als verdeckte Kante' },
  mass: { sieht: 'Die Masslinie ist gleich dick wie die Körperkanten', folge: 'So liest man sie als Kante' },
  tisch: { sieht: 'Der Tisch hat nur Striche, keine zwei Punkte', folge: 'So liest man ihn als verdeckte Kante des Lagerbocks' },
};

// ---------- Rangordnung (zg31) ----------
const RK = ['die sichtbare Kante', 'die verdeckte Kante', 'die Schnittebene', 'die Mittellinie', 'die Schwerpunktlinie', 'die Hilfslinie'];
const rang = (an: number[] = [], sieger = -1): Bild => bild(28 + 6 * 44, 'Rangordnung der Linien', (s) => RANG.forEach((r, i) => {
  const y = 12 + i * 44, da = an.includes(i); kasten(s, 10, y, 620, 38, da ? TON : '#fff', { rx: 6, 'stroke-width': i === sieger ? 3.4 : 1.2, stroke: i === sieger ? C.M : C.GRAU });
  mitte(s, 32, y + 26, String(i + 1), { 'font-weight': 700, 'font-size': 20, fill: C.L }); linie(s, r.l, 56, y + 19, 230, y + 19, { ds: 1.6 }); txt(s, 246, y + 25, r.was, { 'font-size': 18, 'font-weight': da ? 700 : 400 });
}));
const zusammen = (a: number, b: number): Bild => bild(210, 'Zwei Linien fallen zusammen', (s) => {
  for (const [y, i, t] of [[40, a, 'Linie 1'], [90, b, 'Linie 2']] as const) { wort(s, 14, y + 6, t); linie(s, RANG[i].l, 110, y, 620, y, { ds: 2 }); }
  line(s, 14, 122, 626, 122, { stroke: C.GRAU }); s.append(el('rect', { x: 8, y: 140, width: 624, height: 50, rx: 6, fill: TON })); txt(s, 16, 171, 'gezeichnet', { 'font-size': 18, 'font-weight': 700 }); linie(s, RANG[a].l, 124, 165, 620, 165, { ds: 2 });
});

// ---------- Hinweislinien (zg32, zg33) ----------
const HIN: Record<1 | 2 | 3, { ort: string; ende: Ende; t: string; x: number; y: number }> = {
  1: { ort: 'mitten in der Fläche', ende: 'punkt', t: 'mit einem Punkt', x: 260, y: 180 }, 2: { ort: 'genau an der Umrisslinie', ende: 'pfeil', t: 'mit einem Pfeil', x: 430, y: 140 }, 3: { ort: 'an der Masslinie', ende: 'ohne', t: 'ohne Punkt und Pfeil', x: 360, y: 300 },
};
const HNR = [1, 2, 3] as const;
/** Leeres Hinweisbild, Enden 1 … n schon gezeichnet. */
const enden = (n: number): Bild => dazu(() => hinweisBild({ leer: true }), (s) => {
  if (n >= 1) s.append(el('circle', { cx: 260, cy: 180, r: 4.2, fill: C.INK })); if (n >= 2) line(s, 520, 70, 430, 140, { 'marker-end': ref(s, 'D') });
});
/** Ein Ende gross gezeichnet. */
const endeGross = (n: 1 | 2 | 3, e: Ende) => (s: S) => {
  if (n === 1) { s.append(el('rect', { x: 30, y: 20, width: 244, height: 120, fill: '#eef2f7' })); wort(s, 40, 132, 'Fläche'); } if (n === 2) { s.append(el('rect', { x: 30, y: 20, width: 122, height: 120, fill: '#eef2f7' })); line(s, 152, 20, 152, 140, { 'stroke-width': 4 }); } if (n === 3) line(s, 30, 80, 274, 80, { 'stroke-width': 2 });
  const [x, y] = [152, 80]; line(s, x + 110, y - 60, x, y, { 'stroke-width': 2 }); if (n === 3) wort(s, 34, 106, 'Masslinie'); if (n === 2) wort(s, 40, 132, 'Teil');
  if (e === 'punkt') s.append(el('circle', { cx: x, cy: y, r: 8, fill: C.INK }));
  if (e === 'pfeil') { const w = Math.atan2(-60, 110), P = (l: number, q: number) => `${(x + l * Math.cos(w) - q * Math.sin(w)).toFixed(1)},${(y + l * Math.sin(w) + q * Math.cos(w)).toFixed(1)}`; s.append(el('path', { d: `M${x},${y} L${P(30, 8)} L${P(30, -8)} Z`, fill: C.INK })); }
};

const regeltafel = (loes: boolean): Bild => tabelle('Welche Frage führt zu welcher Linie?', ['Was ist es am Teil?', 'Linie'], [['man sieht es', 'dick, durchgezogen'], ['es ist verdeckt', 'dünn, Striche'], ['gedachte Mitte', 'dünn, Strich und Punkt'], ['fremd oder zweite Lage', 'dünn, Strich und zwei Punkte'], ['Hilfe zum Lesen', 'dünn, durchgezogen']].map(([a, b]) => [a, loes ? b : '?']), [24, 300]);
const BU = (id: LinieId) => LINIEN[id].na!;
const ABC = (Object.keys(LINIEN) as LinieId[]).filter((x) => LINIEN[x].na).sort((a, b) => BU(a).localeCompare(BU(b)));
const buchstaben = (an: LinieId[]): Bild => bild(20 + ABC.length * 38, 'Linienbuchstaben im Normen-Auszug', (s) => ABC.forEach((id, i) => {
  const y = 10 + i * 38; if (an.includes(id)) kasten(s, 8, y + 1, 624, 36, TON, { rx: 5, stroke: '#e0b400', 'stroke-width': 1.5 });
  mitte(s, 32, y + 26, BU(id), { 'font-size': 21, 'font-weight': 700, fill: C.L }); linie(s, id, 62, y + 19, 270, y + 19, { ds: 1.7 }); txt(s, 290, y + 25, N(id), { 'font-size': 18, 'font-weight': an.includes(id) ? 700 : 400 });
}));

export const LINIEN_S: SchrittMap = {
  zg22: (p) => {
    const [i, j] = p.q as number[], a = p.ids[i] as LinieId, b = p.ids[j] as LinieId, T = p.ids as LinieId[];
    const s = (k: string, n: number, id: LinieId, vor: number[]): [string, Bild][] => [
      [`${k}) Linie ${n + 1} sieht so aus: ${LI[id].muster}. Vergleiche die Dicke mit den anderen Linien im Bild.`, linien(T, { an: [n], namen: vor })],
      [`${k}) Linie ${n + 1} heisst also <b>${N(id)}</b>. ${LI[id].gegen}.`, linien(T, { an: [n], namen: [...vor, n] })],
    ];
    return E([
      ['Der Name einer Linie hat zwei Teile. Erstens das Muster: voll, Strich, Punkt, Welle oder Zacken? Zweitens die Breite: dick oder dünn?', linien(T, { an: [i, j] })],
      ...s('a', i, a, []), ...s('b', j, b, [i]),
      ['Kontrolle: Halte die dünne und die dicke Volllinie nebeneinander. Die dicke ist doppelt so breit. So erkennst du auch bei den anderen Mustern, ob sie breit oder schmal sind.', linien(['01.2', '01.1', ...new Set([a, b].filter((x) => x !== '01.1' && x !== '01.2'))], { nummern: false, namen: [0, 1, 2, 3] })],
    ]);
  },
  zg23: (p) => {
    const w = p.w as { a: string; l: LinieId; nah?: LinieId[] }[], x = w[0], nah = (x.nah ?? LINIE_NAH[x.l])[0];
    return E([
      ['Überlege bei jeder Anwendung: Siehst du es am Teil, ist es verdeckt, ist es nur gedacht, gehört es zu etwas anderem oder hilft es nur beim Lesen?', regeltafel(false)],
      ...w.map((q, i): [string, Bild] => [`${'abc'[i]}) ${q.a}: ${GRUND[q.a]}. Antwort: <b>${N(q.l)}</b>.`, szene(q.a, q.l)]),
      [`Achtung bei a): Die «${N(nah)}» ist nahe verwandt. ${LI[x.l].gegen}.`, linien([x.l, nah], { nummern: false, namen: [0, 1], an: [0] })],
      ['Merke dir die fünf Fragen. Damit findest du fast jede Linie, auch ohne Tabelle.', regeltafel(true)],
    ]);
  },
  zg24: (p) => {
    const f = p.f[0] as { a: string; l: LinieId }, l = p.l as LinieId;
    return E([
      [`Stell dir die Linie zuerst vor: ${LI[l].muster}. Zum Vergleich steht eine ${l === '01.2' ? 'dünne' : 'dicke'} Volllinie darunter. Dick fällt auf, dünn hält sich zurück.`, linien([l, l === '01.2' ? '01.1' : '01.2'], { nummern: false, an: [0] })],
      [`Die Regel: ${LI[l].regel}.`, linien([l], { nummern: false, namen: [0], an: [0] })],
      [`Suche die Anwendung, die dazu passt: <b>${p.r.a}</b>. ${GRUND[p.r.a]}.`, szene(p.r.a, l)],
      [`«${f.a}» passt nicht. ${GRUND[f.a]}. Das ist die ${N(f.l)}.`, szene(f.a, f.l)],
      [`Kontrolle rückwärts: Welche Linie nimmst du für «${p.r.a}»? ${N(l)}. Und für «${f.a}»? ${N(f.l)}. Nur die erste ist die gefragte Linie.`, linien([l, f.l], { nummern: false, namen: [0, 1], an: [0] })],
    ]);
  },
  zg25: (p) => {
    const g = formatGruppe(`A${p.n}` as FormatId), b = BREITE.breit[g], s = BREITE.schmal[g], a = g === 'gross' ? 'klein' : 'gross';
    return E([
      [gegGes(`Blatt A${p.n}`, 'breite Linie und schmale Linie in mm'), gruppen(undefined, true)],
      ['Es gibt nur zwei Gruppen. A4, A3 und A2 sind die kleinen Blätter. A1 und A0 sind die grossen Blätter. Grosse Zeichnungen werden oft verkleinert, darum sind ihre Linien breiter.', gruppen()],
      [`a) A${p.n} gehört zur Gruppe ${g === 'gross' ? 'A1, A0' : 'A4, A3, A2'}. Die breite Linie ist <b>${mm(b)}</b>. ${mm(BREITE.breit[a])} gilt für die andere Gruppe.`, gruppen(g)],
      [`b) Die schmale Linie ist halb so breit: d_schmal = ${mm(b)} : 2 = <b>${mm(s)}</b>.`, breiten(mm(b), mm(s), b * 80, 's')],
      [`Kontrolle: Zwei schmale Linien nebeneinander sind so breit wie eine breite. 2 · ${mm(s)} = ${mm(b)}. Mehr als diese zwei Breiten braucht eine Zeichnung in der Regel nicht.`, breiten(mm(b), mm(s), b * 80)],
    ]);
  },
  zg26: (p) => {
    const G = LINIENGRUPPEN[p.i], h = G.breit / 2, ex = Math.abs(h - G.schmal) < 1e-9, w = G.breit / 1.4142, nx = LINIENGRUPPEN[p.i + 1];
    return E([
      [gegGes(`Liniengruppe ${fmt(G.g, 2)}, breite Linie ${mm(G.breit)}`, 'a) schmale Linien, b) Linien für Mass- und Toleranzangaben'), breiten(mm(G.breit), '?')],
      [`a) Die Gruppe heisst wie ihre breite Linie: ${fmt(G.g, 2)}. Die schmale Linie ist immer etwa halb so breit.`, breiten(mm(G.breit), 'halb', 40, 's')],
      [`a) ${mm(G.breit)} : 2 = ${fmt(h, 3)} mm. ${ex ? 'Das steht genau so in der Tabelle' : 'In der Tabelle steht der gerundete Wert'}: <b>${mm(G.schmal)}</b>.`, breiten(mm(G.breit), mm(G.schmal), 40, 's')],
      [`b) Masszahlen und Sinnbilder liegen dazwischen. Ihre Breite ist etwa d_breit : √2, also ${fmt(G.breit, 2)} : 1,4142 ≈ ${fmt(w, 3)} mm. Tabellenwert: <b>${mm(G.mass)}</b>.`, GT([p.i])],
      [nx ? `Kontrolle: Eine Gruppe weiter (${fmt(nx.g, 2)}) ist die schmale Linie ${mm(nx.schmal)}. Das ist genau der Wert aus b). Die Stufen passen ineinander.` : `Kontrolle: ${mm(G.mass)} liegt zwischen schmal (${mm(G.schmal)}) und breit (${mm(G.breit)}). Die Stufen sind beide etwa 1,4: 1 · 1,4 = 1,4 und 1,4 · 1,4 ≈ 2.`, GT(nx ? [p.i, p.i + 1] : [p.i])],
    ]);
  },
  zg27: (p) => {
    const d = p.d as number, a = 12 * d, b = 3 * d, c = 24 * d, D = fmt(d, 2);
    return E([
      [gegGes(`Linienbreite d = ${mm(d)}`, 'a) Strich, b) Lücke, c) langer Strich'), elemente('a) ?', 'b) ?', 'c) ?')],
      ['Alle Längen hängen an der Linienbreite d. Eine dickere Linie braucht längere Striche und grössere Lücken. Sonst verschwimmt das Muster.', elemente('12 · d', '3 · d', '24 · d')],
      [`a) Strich der Strichlinie: 12 · ${D} mm = <b>${mm(a)}</b>.`, elemente(fmt(a, 2), '3 · d', '24 · d', 'a')],
      [`b) Lücke: 3 · ${D} mm = <b>${mm(b)}</b>. Sie ist in beiden Linien gleich gross.`, elemente(fmt(a, 2), fmt(b, 2), '24 · d', 'b')],
      [`c) Langer Strich der Strichpunktlinie: 24 · ${D} mm = <b>${mm(c)}</b>.`, elemente(fmt(a, 2), fmt(b, 2), fmt(c, 2), 'c')],
      [`Kontrolle: Der lange Strich ist doppelt so lang wie der Strich: 2 · ${fmt(a, 2)} = ${fmt(c, 2)}. Vier Lücken geben einen Strich: 4 · ${fmt(b, 2)} = ${fmt(a, 2)}.`, elemente(fmt(a, 2), fmt(b, 2), fmt(c, 2), 'ac')],
    ]);
  },
  zg28: (p) => {
    const g = formatGruppe(`A${p.n}` as FormatId), d = p.breit ? BREITE.breit[g] : BREITE.schmal[g], z = +(2 * d).toFixed(2), a = Math.max(z, 0.7), kl = z < 0.7;
    return E([
      [gegGes(`Blatt A${p.n}, zwei parallele ${p.breit ? 'breite' : 'schmale'} Linien`, 'a) Linienbreite d, b) kleinster Abstand'), abstand(d, 1.4, 'd = ?', 'Abstand ?')],
      [`a) A${p.n} gehört zur Gruppe ${g === 'gross' ? 'A1, A0' : 'A4, A3, A2'}. ${p.breit ? 'Sichtbare Kanten sind breit' : 'Schraffurlinien sind schmal'}. Also d = <b>${mm(d)}</b>.`, gruppen(g)],
      [`b) Erste Bedingung: Der Abstand ist mindestens zwei Linienbreiten. 2 · ${mm(d)} = ${mm(z)}.`, abstand(d, z, fmt(d, 2), fmt(z, 2))],
      [`b) Zweite Bedingung: Er ist nie kleiner als 0,7 mm. ${kl ? `${mm(z)} ist weniger. Darum zählt jetzt die 0,7` : z === 0.7 ? `${mm(z)} erfüllt das gerade` : `${mm(z)} ist mehr. Darum zählt der Wert aus der ersten Bedingung`}. Kleinster Abstand: <b>${mm(a)}</b>.`, abstand(d, a, fmt(d, 2), fmt(a, 2), true)],
      [`Kontrolle: ${mm(a)} ist mindestens ${mm(z)} und mindestens 0,7 mm. Beide Bedingungen sind erfüllt. Wäre der Abstand nur ${mm(d)}, liefen die Linien auf Kopien zusammen.`, abstand(d, d, fmt(d, 2), fmt(d, 2), false)],
    ]);
  },
  zg29: (p) => {
    const b: Bild = () => bauteil({ nummern: true, mitFreihand: true }), q = p.q as number[];
    return E([
      [`Suche die Nummern ${q[0]}, ${q[1]} und ${q[2]} im Bild. Frag bei jeder: Gehört die Linie zum Lagerbock? Siehst du die Kante, oder ist sie verdeckt oder gedacht?`, nr(b, ...q)],
      ...q.map((n, i): [string, Bild] => [`${'abc'[i]}) Nummer ${n}: ${BAU[n].satz}. Antwort: <b>${N(BAU[n].l)}</b>. ${BAU[n].nicht}.`, mitProbe(zeig(b, n), BAU[n].l)]),
      [q[0] === 1 ? 'Kontrolle bei a): Vergleiche den Umriss mit der Masslinie (Nummer 4). Der Umriss ist doppelt so dick. Das passt zu «breit».' : `Kontrolle bei a): Vergleiche die Dicke mit dem Umriss des Lagerbocks. Nummer ${q[0]} ist halb so dick. Das passt zu «schmal».`, strich(b, ...STELLE[q[0] === 1 ? 4 : 1])],
    ]);
  },
  zg30: (p) => {
    const f = p.f as BauFehler, T = BAU_TEIL[f], n = BAU_REIHE.indexOf(f) + 1, b: Bild = () => bauteil({ nummern: true, fehler: f }), g: Bild = () => bauteil({ nummern: true });
    const soll = ['breite Volllinie', 'schmale Strichlinie', 'schmale Strichpunktlinie', 'schmale Volllinie', 'Strich-Zweipunktlinie'];
    const andere = [1, 2, 3, 4, 5].filter((x) => x !== n);
    return E([
      ['Geh die Nummern 1 bis 5 der Reihe nach durch. Überlege zuerst, welche Linie dort hingehört. Schau erst dann, was gezeichnet ist.', b],
      ['So müsste es sein. Vergleiche jede Zeile mit dem Bild.', tabelle('Soll', ['Nr.', 'Element', 'richtige Linie'], BAU_REIHE.map((x, i) => [String(i + 1), ['Umriss', 'verdeckte Bohrung', 'Mittellinie', 'Masslinie', 'Maschinentisch'][BAU_REIHE.indexOf(x)], soll[i]]), [24, 80, 330])],
      [`Die Nummern ${andere.slice(0, 3).join(', ')} und ${andere[3]} stimmen mit der Tabelle überein.`, nr(b, ...andere)],
      [`a) ${FNAME[f].sieht}. ${FNAME[f].folge}. Falsch gezeichnet ist <b>${n}: ${T.was}</b>.`, mitProbe(zeig(b, n), T.falsch)],
      [`b) Richtig ist die <b>${N(T.l)}</b>. ${LI[T.l].regel}.`, mitProbe(zeig(g, n), T.l)],
      [`Vorher und nachher: Oben die falsche Linie, unten die richtige. ${LI[T.l].gegen}.`, linien([T.falsch, T.l], { nummern: false, namen: [0, 1], an: [1] })],
    ]);
  },
  zg31: (p) => {
    const paare = [p.p1, p.p2] as [number, number][];
    return E([
      ['Zwei Linien liegen genau aufeinander. Beide zu zeichnen geht nicht. Man zeichnet die wichtigere. Die Reihenfolge ist genormt.', rang()],
      ...paare.flatMap(([a, b], j): [string, Bild][] => [
        [`${'ab'[j]}) Suche beide Linien in der Liste. Platz ${a + 1}: ${RANG[a].was}. Platz ${b + 1}: ${RANG[b].was}. Die kleinere Nummer gewinnt.`, rang([a, b], a)],
        [`${'ab'[j]}) Man zeichnet <b>${RK[a]}</b>. ${RK[b][0].toUpperCase() + RK[b].slice(1)} lässt man an dieser Stelle weg. Versetzen darf man sie nicht, sonst läge sie am falschen Ort.`, zusammen(a, b)],
      ]),
      ['Eselsbrücke: Zuerst kommt das Teil selbst (sichtbar, verdeckt). Dann kommt der Schnitt. Danach kommen gedachte Linien und zuletzt die Hilfslinien.', rang([0, 1])],
    ]);
  },
  zg32: () => E([
    ['Schau bei jeder Linie nur auf die Spitze am Teil. Wo hört sie auf: in der Fläche, am Rand oder an der Masslinie?', ring(ring(ring(enden(0), 260, 180), 430, 140), 360, 300)],
    ['a) Linie 1 hört mitten in der Fläche auf. Ein Pfeil hätte dort keine Kante, auf die er zeigt. Darum: <b>mit einem Punkt</b>.', ring(enden(1), 260, 180)],
    ['b) Linie 2 berührt den Umriss. Der Pfeil zeigt genau auf diese Kante. Darum: <b>mit einem Pfeil</b>.', ring(enden(2), 430, 140)],
    ['c) Linie 3 endet an der Masslinie. Dort sind schon Masspfeile. Ein weiteres Zeichen würde stören. Darum: <b>ohne Punkt und Pfeil</b>.', ring(enden(2), 360, 300)],
    ['Kontrolle: Verdecke die Nummern und lies nur die Enden. Punkt heisst «diese Fläche», Pfeil heisst «diese Kante», nichts heisst «dieses Mass».', tabelle('Enden der Hinweislinie', ['Ende', 'zeigt auf'], [['Punkt', 'die Fläche'], ['Pfeil', 'die Kante (Umriss)'], ['nichts', 'die Masslinie']], [24, 220], [0, 1, 2], 46)],
  ]),
  zg33: (p) => {
    const n = p.nr as 1 | 2 | 3, h = HIN[n], b: Bild = () => hinweisBild({ falsch: { nr: n, ende: p.ende } }), ist = { punkt: 'mit einem Punkt', pfeil: 'mit einem Pfeil', ohne: 'ohne Punkt und Pfeil' }[p.ende as Ende], gut = HNR.filter((x) => x !== n);
    const bedeutet = { punkt: 'Ein Punkt gehört in eine Fläche', pfeil: 'Ein Pfeil gehört an eine Umrisslinie', ohne: 'Nichts am Ende passt nur an einer Masslinie' }[p.ende as Ende];
    return E([
      ['Prüfe jede Linie mit zwei Fragen: Wo endet sie? Und welches Zeichen gehört an diese Stelle?', b],
      [`Linie ${gut[0]} endet ${HIN[gut[0]].ort}, ${HIN[gut[0]].t}. Linie ${gut[1]} endet ${HIN[gut[1]].ort}, ${HIN[gut[1]].t}. Beides stimmt.`, ring(ring(nr(b, ...gut), HIN[gut[0]].x, HIN[gut[0]].y), HIN[gut[1]].x, HIN[gut[1]].y)],
      [`a) Linie ${n} endet ${h.ort}. Gezeichnet ist sie aber ${ist}. ${bedeutet}. Falsch ist <b>Hinweislinie ${n}</b>.`, ring(nr(b, n), h.x, h.y)],
      [`b) An dieser Stelle endet die Linie <b>${h.t}</b>. Links siehst du den Fehler gross, rechts die richtige Lösung.`, paar({ t: 'gezeichnet', gut: false, z: endeGross(n, p.ende) }, { t: 'richtig', gut: true, z: endeGross(n, h.ende) }, 150)],
      ['Kontrolle: Jetzt passen alle drei Enden zu ihrem Ort. Fläche: Punkt. Umriss: Pfeil. Masslinie: nichts.', () => hinweisBild()],
    ]);
  },
  zg47: (p) => {
    const id = p.id as LinieId, nah = LINIE_NAH[id].find((x) => LINIEN[x].na)!, v = (['01.2', '01.1'] as LinieId[]).filter((x) => x !== id), a = BEISPIEL[id], T = [id, ...v];
    const reihe = ['01.1', '01.2'].includes(id) ? 'A und B sind die zwei Volllinien: A breit, B schmal' : ['freihand', 'zickzack'].includes(id) ? 'C und D sind die zwei Bruchlinien: C von Hand, D am CAD' : ['04.1', '04.2'].includes(id) ? 'G und H sind die zwei Strichpunktlinien: G schmal, H breit' : id === '02.1' ? 'Nach D kommt gleich F, ein E gibt es nicht. F ist die Strichlinie' : id === '05.1' ? 'J kommt nach den zwei Strichpunktlinien G und H. Sie hat einen Punkt mehr' : 'K steht ganz am Schluss. Sie besteht nur aus Punkten';
    return E([
      ['Bestimme zuerst bei Linie 1 Muster und Breite. Linie 2 hilft beim Vergleich der Breite. Damit hast du den Namen. Mit dem Namen findest du den Buchstaben.', linien([id, v[v.length - 1]])],
      [`a) Muster: ${LI[id].muster}. Die gelbe Linie ist ${id === '01.2' ? 'doppelt so dick wie die schmale' : id === '01.1' ? 'halb so dick wie die breite' : LINIEN[id].breit ? 'gleich dick wie eine breite' : 'gleich dünn wie eine schmale'} Volllinie. Sie heisst <b>${N(id)}</b>.`, linien(T, { nummern: false, an: [0], namen: [0, 1, 2] })],
      [`b) ${reihe}. Antwort: <b>Linie ${BU(id)}</b>.`, buchstaben([id])],
      [`Linie ${BU(nah)} ist nahe verwandt, aber es ist die «${N(nah)}». ${id === 'punkt' ? 'Sie hat lange Striche zwischen den Punkten und zeigt Schnittebenen' : id === '02.1' ? 'Sie läuft ohne Lücken durch und dient zum Bemassen und Schraffieren' : LI[id].gegen}.`, buchstaben([id, nah])],
      [`Einsatz: ${LI[id].regel}.`, a ? szene(a, id) : bild(180, 'Bruchlinie am Teilschnitt', (s) => { const g = el('g', { transform: 'translate(165,8)', 'data-mid': s.getAttribute('data-mid')! }) as unknown as S; s.append(g); bruch(id === 'zickzack', true)(g); })],
    ]);
  },
  zg48: (p) => {
    const c = p.cad as boolean, i = c ? 1 : 0, T: LinieId[] = ['freihand', 'zickzack'];
    return E([
      ['Beide Linien brechen einen Schnitt ab. Achte auf zwei Dinge: Wer zeichnet, und wie breit ist die Linie?', linien(T)],
      [`a) Die Zeichnung entsteht ${c ? 'am CAD. Der Computer zeichnet gerade Stücke mit Zacken. Diese Linie ist für maschinenerstellte Zeichnungen vorgesehen' : 'von Hand. Eine lockere Welle geht mit dem Stift am einfachsten. Zacken sind für das CAD vorgesehen'}.`, paar({ t: 'von Hand', ...(c ? {} : { gut: true }), z: bruch(false, !c) }, { t: 'am CAD', ...(c ? { gut: true } : {}), z: bruch(true, c) }, 150)],
      [`a) Eine Bruchlinie ist keine Kante des Teils. Darum darf sie nicht dick sein. Antwort: <b>Linie ${i + 1}, schmal</b>. Das ist die ${c ? 'Zickzacklinie (D)' : 'Freihandlinie (C)'}.`, linien(T, { an: [i], namen: [i] })],
      ['b) Manchmal gibt es an der Grenze schon eine Linie. Beim Halbschnitt trennt die Mittellinie Schnitt und Ansicht. Eine zweite Linie wäre überflüssig.', halbschnitt],
      ['b) Antwort: <b>Wenn die Begrenzung eine Mittellinie ist</b>. Grösse, Werkstoff und Massstab ändern daran nichts. Bei jeder anderen Grenze braucht es die Bruchlinie.', paar({ t: 'Bruchlinie', gut: true, z: bruch(c, true) }, { t: 'Mittellinie', gut: true, z: (s) => { const h = schraffur(s); s.append(el('path', { d: 'M40,40 H264 V80 H40 Z', fill: '#eef2f7' }), el('path', { d: 'M40,100 H264 V120 H40 Z', fill: h })); kante(s, 'M40,40 H264 V120 H40 Z', 'none'); line(s, 40, 100, 264, 100, { 'stroke-width': 2.6 }); zug(s, '04.1', 'M22,80 H282', true); } }, 150)],
    ]);
  },
};
