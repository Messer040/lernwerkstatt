// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5 und 9. Eigene Baugruppen, eigene Werte, eigene Bilder.
// Wälzlager: TB S. 275. Sicherungsringe: TB S. 279 (DIN 471, DIN 472). Buchsen: TB S. 271. Abmasse: ISO 286.
import { task, type Task } from '../../../core/types';
import { C, blatt, drehsinn, el, kraft, line, mittellinie, txt } from '../../../core/draw/svg';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';
import { tabelle } from '../welle-nabe/probetest';
import { BOHRUNG, bereich, type Bereich } from '../pressverband/daten';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';
type S = SVGSVGElement;
const FS = 20;
const teil = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2 }));

/** Rillenkugellager: Kurzzeichen, d, D, B (TB S. 275). */
export const LAGER = [
  { k: '6204', d: 20, D: 47, B: 14 }, { k: '6205', d: 25, D: 52, B: 15 }, { k: '6206', d: 30, D: 62, B: 16 }, { k: '6207', d: 35, D: 72, B: 17 },
  { k: '6208', d: 40, D: 80, B: 18 }, { k: '6210', d: 50, D: 90, B: 20 }, { k: '6305', d: 25, D: 62, B: 17 }, { k: '6306', d: 30, D: 72, B: 19 },
  { k: '6307', d: 35, D: 80, B: 21 }, { k: '6308', d: 40, D: 90, B: 23 },
];
/** Dicke s der Sicherungsringe, TB S. 279. Nutbreite m = s + Zugabe (H13). */
export const RING_WELLE: Record<number, number> = { 20: 1.2, 25: 1.2, 30: 1.5, 35: 1.5, 40: 1.75, 50: 2 };
export const RING_BOHRUNG: Record<number, number> = { 47: 1.75, 52: 2, 62: 2, 72: 2.5, 80: 2.5, 90: 3 };
export const NUT_M: Record<string, number> = { '1.2': 1.3, '1.5': 1.6, '1.75': 1.85, '2': 2.15, '2.5': 2.65, '3': 3.15 };

/** Buchse Form C: d_1, d_2, b_1 aus TB S. 271, Abmasse in µm für Bohrung E6 und Welle g7 (TB S. 105–107, ISO 286).
 *  Nennmassbereiche «über … bis»: ⌀30 gehört noch zu «über 18 bis 30». */
export const BUCHSEN = [
  { d1: 15, d2: 21, b: [10, 15, 20], E6: [43, 32], g7: [-6, -24] },
  { d1: 20, d2: 26, b: [15, 20, 30], E6: [53, 40], g7: [-7, -28] },
  { d1: 30, d2: 38, b: [20, 30, 40], E6: [53, 40], g7: [-7, -28] },
  { d1: 40, d2: 50, b: [30, 40, 60], E6: [66, 50], g7: [-9, -34] },
];
export const spiele = (E: number[], w: number[]) => ({ max: (E[0] - w[1]) / 1000, min: (E[1] - w[0]) / 1000 });

/** Kugellager im Schnitt, obere und untere Hälfte. yi = halber Innen-⌀, ya = halber Aussen-⌀ in Bildeinheiten. */
function lager(s: S, x: number, y: number, b: number, yi: number, ya: number, scheiben = false) {
  const t = (ya - yi) * 0.32;
  for (const v of [-1, 1]) {
    teil(s, x, v < 0 ? y - ya : y + ya - t, b, t, '#e3e8ee'); teil(s, x, v < 0 ? y - yi - t : y + yi, b, t, '#e3e8ee');
    s.append(el('circle', { cx: x + b / 2, cy: y + (v * (ya + yi)) / 2, r: (ya - yi) * 0.27, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 2 }));
    if (scheiben) for (const dx of [4, b - 4]) line(s, x + dx, y + v * (ya - 4), x + dx, y + v * (yi + 6), { 'stroke-width': 3 });
  }
}

export function seilrolle(): S {
  const s = blatt(370, 'Seilrolle mit zwei Kugellagern auf einer stehenden Achse'), y = 170;
  for (const x of [130, 330]) { teil(s, x, 60, 34, 240, C.GESTELL); }
  teil(s, 100, y - 24, 294, 48); // Achse
  const prof = (v: number) => {
    const Y = (a: number) => y + v * a;
    s.append(el('polygon', { points: [[182, 62], [312, 62], [312, 128], [290, 128], [272, 104], [222, 104], [204, 128], [182, 128]].map(([a, b]) => `${a},${Y(b)}`).join(' '), fill: '#bcd3ee', stroke: C.INK, 'stroke-width': 2 }));
  };
  prof(-1); prof(1);
  lager(s, 190, y, 40, 24, 62, true); lager(s, 264, y, 40, 24, 62, true);
  s.append(el('circle', { cx: 247, cy: y - 118, r: 14, fill: '#b58a52', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, 80, y, 414, y);
  kraft(s, 247, y + 122, 247, y + 178, 'F', 216, y + 170, { 'font-size': FS });
  txt(s, 440, 60, 'Rolle dreht', { 'font-size': FS }); line(s, 434, 56, 314, 72);
  txt(s, 440, 130, 'Lager 2Z', { 'font-size': FS }); line(s, 434, 126, 300, 138);
  txt(s, 440, 215, 'Achse steht still', { 'font-size': FS }); line(s, 434, 208, 384, 184);
  txt(s, 300, 345, 'F zeigt immer nach unten.', { 'font-size': FS, fill: C.GRAU });
  return s;
}

export function buchse(z: (typeof BUCHSEN)[number], b: number): S {
  const s = blatt(380, 'Schwenkhebel mit Gleitlagerbuchse auf einem Bolzen'), y = 160;
  const u = (a: number) => `${a > 0 ? '+' : '−'}${(Math.abs(a) / 1000).toFixed(3).replace('.', ',')}`;
  for (const v of [-1, 1]) {
    teil(s, 130, v < 0 ? y - 110 : y + 62, 140, 48, '#bcd3ee');
    teil(s, 130, v < 0 ? y - 62 : y + 44, 140, 18, '#e0b26a');
  }
  teil(s, 70, y - 42, 260, 84); mittellinie(s, 50, y, 350, y);
  txt(s, 200, y - 80, 'Hebel', { 'font-size': FS, 'text-anchor': 'middle' }); txt(s, 200, y - 10, 'Bolzen', { 'font-size': FS, 'text-anchor': 'middle' });
  line(s, 262, y - 54, 350, y - 84); txt(s, 356, y - 80, 'Buchse Form C', { 'font-size': FS });
  txt(s, 356, y - 54, `innen ⌀${z.d1}, aussen ⌀${z.d2}`, { 'font-size': FS });
  txt(s, 356, y - 28, `Breite ${b} mm`, { 'font-size': FS });
  tabelle(s, [70, 250, 420, 570], 285, [`Buchse ⌀${z.d1} E6`, u(z.E6[0]), u(z.E6[1])], [[`Bolzen ⌀${z.d1} g7`, u(z.g7[0]), u(z.g7[1])]], 40);
  return s;
}

export function lagerstelle(zeilen: typeof LAGER): S {
  const s = blatt(540, 'Lagerstelle mit zwei Sicherungsringen und Tabellen'), y = 150;
  for (const v of [-1, 1]) s.append(el('polygon', { points: [[150, 70], [330, 70], [330, 112], [110, 112], [110, 46], [150, 46]].map(([a, b]) => `${a},${y + v * b}`).join(' '), fill: '#bcd3ee', stroke: C.INK, 'stroke-width': 2 }));
  teil(s, 60, y - 40, 90, 80); teil(s, 150, y - 30, 160, 60); // Welle mit Schulter
  lager(s, 150, y, 56, 30, 70);
  for (const v of [-1, 1]) { teil(s, 206, v < 0 ? y - 80 : y + 56, 9, 24, '#f3d98b'); teil(s, 206, v < 0 ? y - 44 : y + 22, 9, 22, '#f3d98b'); }
  mittellinie(s, 40, y, 340, y);
  line(s, 212, y - 70, 400, 60); txt(s, 406, 66, 'Ring A (Gehäuse)', { 'font-size': FS });
  line(s, 212, y - 36, 400, 124); txt(s, 406, 130, 'Ring B (Welle)', { 'font-size': FS });
  tabelle(s, [30, 130, 210, 290, 370], 290, ['Lager', 'd', 'D', 'B'], zeilen.map((z) => [z.k, String(z.d), String(z.D), String(z.B)]));
  const rs = [...new Set([...zeilen.map((z) => z.d), ...zeilen.map((z) => z.D)])].sort((a, b) => a - b);
  const halb = rs.filter((x) => RING_WELLE[x] || RING_BOHRUNG[x]).slice(0, 6);
  tabelle(s, [400, 510, 610], 290, ['Nenn-⌀', 's'], halb.map((x) => [String(x), fmt(RING_WELLE[x] ?? RING_BOHRUNG[x], 2)]), 34);
  txt(s, 30, 278, 'Wälzlager, mm', { 'font-size': FS, fill: C.GRAU }); txt(s, 400, 278, 'Ringe, mm', { 'font-size': FS, fill: C.GRAU });
  return s;
}

/** Grundabmass es von f7 in µm, Nennmassbereiche «über … bis» (TB S. 106). Grundtoleranz IT7 wie H7. */
const F7: Record<Bereich, number> = { '6-10': -13, '10-18': -16, '18-30': -20, '30-50': -25 };
/** Bohrung H7 und Welle f7 für das Nennmass d in µm: [unteres, oberes] Abmass. */
export const schiebesitz = (d: number) => {
  const H7 = BOHRUNG[bereich(d)].H7, es = F7[bereich(d)];
  return { H7, f7: [es - H7[1], es] as const, max: (H7[1] - (es - H7[1])) / 1000, min: -es / 1000 };
};

/** Schaufelverstellung: stehende Gabel drückt über ein Axiallager auf die drehende Stellscheibe. */
export function verstellung(d: number): S {
  const s = blatt(430, 'Schaufelverstellung eines Lüfters mit Axial-Rillenkugellager auf der Welle'), y = 160, q = schiebesitz(d);
  teil(s, 30, y - 30, 560, 60); mittellinie(s, 14, y, 610, y);
  for (const v of [-1, 1]) {
    const r = (x: number, w: number, i: number, a: number, fill: string) => teil(s, x, v < 0 ? y - a : y + i, w, a - i, fill);
    r(190, 34, 46, 112, C.GESTELL); // Gabel steht
    r(224, 12, 44, 92, '#e3e8ee'); r(264, 12, 34, 92, '#e3e8ee');
    s.append(el('circle', { cx: 250, cy: y + v * 67, r: 15, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 2 }));
    r(276, 40, 34, 112, '#bcd3ee'); r(316, 50, 34, 56, '#bcd3ee'); // Stellscheibe mit Nabe
    line(s, 316, y + v * 96, 452, y + v * 96, { 'stroke-width': 6 }); r(452, 30, 30, 118, '#e0b26a');
  }
  kraft(s, 112, y - 80, 186, y - 80, 'F', 120, y - 92, { 'font-size': FS });
  drehsinn(s, 560, y, 48, true, 0, 110);
  txt(s, 207, 34, 'Gabel steht', { 'font-size': FS, 'text-anchor': 'end' }); txt(s, 290, 34, 'Stellscheibe dreht', { 'font-size': FS });
  txt(s, 467, 34, 'Schaufeln', { 'font-size': FS }); txt(s, 44, y - 7, 'Welle dreht', { 'font-size': FS });
  line(s, 250, y + 82, 214, y + 142); txt(s, 208, y + 148, 'Axiallager', { 'font-size': FS, 'text-anchor': 'end' });
  const u = (a: number) => (a === 0 ? '0' : `${a > 0 ? '+' : '−'}${(Math.abs(a) / 1000).toFixed(3).replace('.', ',')}`);
  tabelle(s, [70, 320, 450, 580], 336, [`Scheibe ⌀${d} H7`, u(q.H7[1]), u(q.H7[0])], [[`Welle ⌀${d} f7`, u(q.f7[1]), u(q.f7[0])]], 40);
  return s;
}

export const PROBETEST: Task[] = sauber([
  task({
    id: 'la74', karte: 'probetest', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Seilrolle: Lager lesen und Sitz wählen',
    gen: () => ({ z: pick(LAGER), o: ord(4, 4, 4) }),
    draw: () => seilrolle(),
    text: (p) => `Eine Seilrolle läuft auf zwei Rillenkugellagern ${p.z.k}-2Z-P6. Die Achse steht still, die Last zieht immer nach unten. a) Welchen Bohrungsdurchmesser hat das Lager? b) Was bedeutet 2Z? c) Welcher Ring hat Umfangslast? d) Welcher Ring braucht den festen Sitz und warum?`,
    asks: (p) => [
      { k: 'a) Bohrung d', unit: 'mm', v: p.z.d, exakt: true },
      W('b) 2Z', p.o[0], 'Deckscheiben aus Blech auf beiden Seiten', [
        ['Dichtscheiben aus Gummi auf beiden Seiten', 'Das wäre 2RS. Deckscheiben berühren den Innenring nicht.'],
        ['Deckscheibe aus Blech nur auf einer Seite', 'Das wäre Z. Die 2 heisst beide Seiten.'],
        ['Zwei Reihen Kugeln nebeneinander', 'Die Anzahl Reihen steckt in der Lagerreihe, nicht im Nachsetzzeichen.'],
      ]),
      W('c) Umfangslast', p.o[1], 'Der Aussenring, weil er sich unter der stehenden Last dreht.', [
        ['Der Innenring, weil er auf der stehenden Achse sitzt.', 'Der Innenring steht still. Die Last trifft immer dieselbe Stelle: Punktlast.'],
        ['Beide Ringe, weil die Kugeln die Last auf beide übertragen.', 'Beide tragen die Last. Umfangslast hat aber nur der Ring, der sich zur Last dreht.'],
        ['Kein Ring, weil die Last immer nach unten zeigt.', 'Die Last steht still, aber der Aussenring dreht sich. Jede Stelle kommt einmal unter die Last.'],
      ]),
      W('d) Fester Sitz', p.o[2], 'Der Aussenring, weil er sonst in der Rolle wandert.', [
        ['Der Innenring, weil er sonst auf der Achse wandert.', 'Bei Punktlast wandert der Ring nicht. Er darf leichter sitzen.'],
        ['Der Aussenring, weil er sonst zu viel Spiel zur Kugel hat.', 'Das Lagerspiel zur Kugel ist nicht der Grund. Der Ring darf nicht im Sitz wandern.'],
        ['Beide Ringe, weil sie sonst zu viel Lärm machen.', 'Sitzen beide fest, ist der Einbau schwierig und das Lager kann verspannen.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: Number(p.z.k.slice(2)), msg: 'Die Bohrungskennzahl noch mal 5 rechnen (ab Kennzahl 04).' }, { ask: 0, v: p.z.D, msg: 'Das ist der Aussendurchmesser D.' }],
    tipps: () => ['Die letzten zwei Ziffern mal 5 geben die Bohrung.', 'Umfangslast: Der Ring dreht sich relativ zur Last.', 'Ring mit Umfangslast: fest. Ring mit Punktlast: darf lose sein.'],
    loesung: (p) => [
      `a) ${eq(`${l('d')} = ${p.z.k.slice(2)} · 5 mm = ${p.z.d} mm`)}. Tabelle dazu: ${l(`D = ${p.z.D} mm`)}, ${l(`B = ${p.z.B} mm`)}.`,
      'b) 2Z = zwei Deckscheiben. P6 = höhere Genauigkeit als normal, P2 wäre die höchste.',
      'c) Aussenring dreht, Last steht: Umfangslast am Aussenring, Punktlast am Innenring.',
      'd) Fester Sitz am Aussenring. Ein loser Ring wandert bei Umfangslast und reibt den Sitz aus. Der Innenring darf auf der Achse gleiten, das hilft beim Einbau.',
    ],
  }),
  task({
    id: 'la75', karte: 'probetest', stufe: 3, familie: 'kette', src: `${SRC}; Buchsen: TB S. 271`,
    title: 'Schwenkhebel: Buchse, Spiel und Pressung',
    gen: () => { const z = pick(BUCHSEN), b = pick(z.b); return { z, b, F: Math.round((z.d1 * b * pick([4, 6, 8, 10])) / 100) * 100, o: ord(4, 4) }; },
    draw: (p) => buchse(p.z, p.b),
    text: (p) => `Ein Schwenkhebel dreht auf einem Bolzen. Dazwischen sitzt eine Gleitlagerbuchse ohne Bund aus CuSn8P. Die Lagerkraft ist ${f(`F = ${fmt(p.F)} N`)}. a) Wie lautet die Bezeichnung? b) Wie gross ist das Höchstspiel, c) das Mindestspiel (Buchse vor dem Einpressen gemessen)? d) Wie gross ist die Flächenpressung im Lager? e) Was bedeutet CuSn8?`,
    asks: (p) => {
      const q = spiele(p.z.E6, p.z.g7);
      return [
        W('a) Bezeichnung', p.o[0], `Buchse ISO 4379-C${p.z.d1}×${p.z.d2}×${p.b}-CuSn8P`, [
          [`Buchse ISO 4379-F${p.z.d1}×${p.z.d2}×${p.b}-CuSn8P`, 'F steht für die Form mit Bund (Flansch). Hier ist sie ohne Bund.'],
          [`Buchse ISO 4379-C${p.z.d2}×${p.z.d1}×${p.b}-CuSn8P`, 'Zuerst kommt der Innendurchmesser, dann der Aussendurchmesser.'],
          [`Buchse ISO 4379-C${p.z.d1}×${p.b}×${p.z.d2}-CuSn8P`, 'Die Breite steht am Schluss.'],
        ]),
        { k: 'b) P_SH', unit: 'mm', v: q.max, d: 3 }, { k: 'c) P_SM', unit: 'mm', v: q.min, d: 3 },
        { k: 'd) p', unit: 'N/mm²', v: p.F / (p.z.d1 * p.b) },
        W('e) CuSn8', p.o[1], 'Kupferlegierung mit 8 % Zinn (Bronze)', [
          ['Kupferlegierung mit 8 % Zink (Messing)', 'Zink hat das Zeichen Zn. Sn ist Zinn.'],
          ['Zinnlegierung mit 8 % Kupfer (Weissmetall)', 'Das Grundmetall steht vorne: Kupfer.'],
          ['Kupferlegierung mit 0,8 % Zinn (Bronze)', 'Bei Nichteisenmetallen steht der Gehalt direkt in Prozent, ohne Faktor.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 1, v: (p.z.E6[0] - p.z.g7[0]) / 1000, msg: 'Höchstspiel: grösste Bohrung und kleinster Bolzen, also ES − ei.' },
      { ask: 2, v: (p.z.E6[1] - p.z.g7[1]) / 1000, msg: 'Mindestspiel: kleinste Bohrung und grösster Bolzen, also EI − es.' },
      { ask: 3, v: p.F / (p.z.d2 * p.b), msg: 'Der Bolzen drückt innen auf die Buchse. Es zählt d_1.' },
      { ask: 3, v: p.F / (Math.PI * p.z.d1 * p.b), msg: 'Mit der projizierten Fläche d_1 · b_1 rechnen, ohne π.' },
    ],
    tipps: () => ['Form C ohne Bund, Form F mit Bund. Reihenfolge: innen, aussen, Breite.', 'P_SH = ES − ei, P_SM = EI − es. Minus minus gibt plus.', 'p = F : (d_1 · b_1).'],
    loesung: (p) => {
      const q = spiele(p.z.E6, p.z.g7), z = p.z, g = (a: number) => (Math.abs(a) / 1000).toFixed(3).replace('.', ',');
      return [
        `a) Buchse ISO 4379-C${z.d1}×${z.d2}×${p.b}-CuSn8P`,
        `b) ${eq(`P_SH = ES − ei = ${g(z.E6[0])} mm + ${g(z.g7[1])} mm = ${fmt(q.max, 3)} mm`)}`,
        `c) ${eq(`P_SM = EI − es = ${g(z.E6[1])} mm + ${g(z.g7[0])} mm = ${fmt(q.min, 3)} mm`)}`,
        `d) ${eq(`p = ${f('F')} : (${l('d_1')} · ${l('b_1')}) = ${fmt(p.F)} N : (${z.d1} mm · ${p.b} mm) = ${fmt(p.F / (z.d1 * p.b), 2)} N/mm²`)}`,
        'e) Cu = Kupfer als Grundmetall, Sn8 = 8 % Zinn. Das P bei CuSn8P heisst: mit etwas Phosphor.',
        'Nach dem Einpressen wird die Bohrung der Buchse etwas kleiner. Darum ist sie vorher grösser toleriert.',
      ];
    },
  }),
  task({
    id: 'la76', karte: 'probetest', stufe: 2, familie: 'bild', src: `${SRC}; Tabellen: TB S. 275 und 279`,
    title: 'Lagerstelle: die zwei Sicherungsringe bestellen',
    gen: () => {
      const z = pick(LAGER), rest = LAGER.filter((x) => x.k !== z.k && x.d !== z.d && x.D !== z.D && RING_WELLE[x.d]);
      const a = pick(rest), b = pick(rest.filter((x) => x.d !== a.d && x.D !== a.D));
      return { z, zeilen: [z, a, b].sort((p, q) => Number(p.k) - Number(q.k)), o: ord(4, 4) };
    },
    draw: (p) => lagerstelle(p.zeilen),
    text: (p) => `Ein Rillenkugellager ${p.z.k} wird mit zwei Sicherungsringen gehalten. Lesen Sie die Tabellen. a) Welchen Nenndurchmesser hat Ring A im Gehäuse, b) welchen Ring B auf der Welle? c) Wie lautet die Bezeichnung von Ring A? d) Wie lautet die Bezeichnung von Ring B?`,
    asks: (p) => {
      const A = RING_BOHRUNG[p.z.D], B = RING_WELLE[p.z.d];
      return [
        { k: 'a) Ring A', unit: 'mm', v: p.z.D, exakt: true }, { k: 'b) Ring B', unit: 'mm', v: p.z.d, exakt: true },
        W('c) Bezeichnung Ring A', p.o[0], `Sicherungsring DIN 472-${p.z.D}×${fmt(A, 2)}`, [
          [`Sicherungsring DIN 471-${p.z.D}×${fmt(A, 2)}`, 'DIN 471 ist für Wellen. Ring A sitzt in der Bohrung.'],
          [`Sicherungsring DIN 472-${p.z.d}×${fmt(B, 2)}`, 'Im Gehäuse zählt der Aussendurchmesser D des Lagers.'],
          [`Sicherungsring DIN 472-${p.z.D}×${p.z.B}`, `${p.z.B} mm ist die Breite des Lagers, nicht die Dicke des Rings.`],
        ]),
        W('d) Bezeichnung Ring B', p.o[1], `Sicherungsring DIN 471-${p.z.d}×${fmt(B, 2)}`, [
          [`Sicherungsring DIN 472-${p.z.d}×${fmt(B, 2)}`, 'DIN 472 ist für Bohrungen. Ring B sitzt auf der Welle.'],
          [`Sicherungsring DIN 471-${p.z.D}×${fmt(A, 2)}`, 'Auf der Welle zählt der Innendurchmesser d des Lagers.'],
          [`Sicherungsring DIN 471-${p.z.d}×${p.z.B}`, `${p.z.B} mm ist die Breite des Lagers, nicht die Dicke des Rings.`],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.z.d, msg: 'Ring A sitzt im Gehäuse. Dort zählt der Aussendurchmesser D.' }, { ask: 1, v: p.z.D, msg: 'Ring B sitzt auf der Welle. Dort zählt der Innendurchmesser d.' }],
    tipps: () => ['Zuerst die Zeile des Lagers suchen: d, D, B.', 'Welle: DIN 471. Bohrung: DIN 472.', 'Bezeichnung: Nenndurchmesser × Dicke s.'],
    loesung: (p) => {
      const A = RING_BOHRUNG[p.z.D], B = RING_WELLE[p.z.d];
      return [
        `Lager ${p.z.k}: ${l(`d = ${p.z.d} mm`)}, ${l(`D = ${p.z.D} mm`)}, ${l(`B = ${p.z.B} mm`)}.`,
        `Ring A (Bohrung): Sicherungsring DIN 472-${p.z.D}×${fmt(A, 2)}. Nutbreite m = ${fmt(NUT_M[String(A)], 2)} mm (H13).`,
        `Ring B (Welle): Sicherungsring DIN 471-${p.z.d}×${fmt(B, 2)}. Nutbreite m = ${fmt(NUT_M[String(B)], 2)} mm (H13).`,
        'Beide Ringe und die zwei Schultern halten das Lager in beide Richtungen: Das ist ein Festlager.',
      ];
    },
  }),
  task({
    id: 'la77', karte: 'probetest', stufe: 2, familie: 'begruenden', src: 'Aufgabenart wie Machine World Aufgaben 5.1.7 und 5.1.8; Abmasse: TB S. 105–107',
    title: 'Schaufelverstellung: Welche Passung auf der Welle?',
    gen: () => ({ d: pick([12, 18, 20, 25, 30, 35, 40, 50]), o: ord(4, 3, 4) }),
    draw: (p) => verstellung(p.d),
    text: () => 'Ein Lüfter hat verstellbare Schaufeln. Die Gabel steht still und schiebt die drehende Stellscheibe im Betrieb auf der Welle hin und her. Dazwischen sitzt ein Axial-Rillenkugellager. a) Welche Aufgabe hat das Lager? b) Welche Passungsart brauchen die Lagerscheibe und die Stellscheibe auf der Welle? c) Warum? d) Wie gross ist das Höchstspiel, e) wie gross das Mindestspiel der Stellscheibe?',
    asks: (p) => {
      const q = schiebesitz(p.d);
      return [
        W('a) Aufgabe', p.o[0], 'Es überträgt die Axialkraft von einem stehenden auf ein drehendes Teil.', [
          ['Es überträgt das Drehmoment von der Welle auf die stehende Gabel.', 'Die Gabel soll stehen bleiben. Das Lager trennt die Drehung.'],
          ['Es überträgt die Radialkraft von der Welle auf das Gehäuse.', 'Die Scheiben stehen quer zur Achse. Sie stützen nur längs zur Achse.'],
          ['Es überträgt die Axialkraft von der Welle auf ein festes Gehäuse.', 'Hier gibt es kein festes Gehäuse. Die Kraft kommt von der Gabel und verschiebt die Stellscheibe.'],
        ]),
        W('b) Passungsart', p.o[1], 'Spielpassung', [
          ['Übergangspassung', 'Je nach Teil gäbe es Übermass. Dann klemmt die Scheibe auf der Welle.'],
          ['Übermasspassung', 'Damit sässe die Scheibe fest auf der Welle und liesse sich nicht verschieben.'],
        ]),
        W('c) Grund', p.o[2], 'Die Teile müssen beim Verstellen auf der Welle gleiten.', [
          ['Die Teile müssen sich beim Drehen gegenseitig zentrieren.', 'Zum Zentrieren wäre wenig oder kein Spiel besser. Hier zählt das Verschieben.'],
          ['Die Teile müssen das ganze Drehmoment durch Reibung übertragen.', 'Das wäre der Grund für eine Übermasspassung.'],
          ['Die Teile müssen sich bei Wärme gleich stark ausdehnen.', 'Das hängt vom Werkstoff ab, nicht von der Passungsart.'],
        ]),
        { k: 'd) P_SH', unit: 'mm', v: q.max, d: 3 }, { k: 'e) P_SM', unit: 'mm', v: q.min, d: 3 },
      ];
    },
    fehler: (p) => {
      const q = schiebesitz(p.d);
      return [
        { ask: 3, v: (q.H7[1] - q.f7[1]) / 1000, msg: 'Höchstspiel: grösste Bohrung und kleinste Welle, also ES − ei.' },
        { ask: 4, v: -q.f7[0] / 1000, msg: 'Mindestspiel: kleinste Bohrung und grösste Welle, also EI − es.' },
      ];
    },
    tipps: () => ['Schau, welche Teile drehen, welche stehen und welche sich verschieben.', 'Was im Betrieb auf der Welle gleitet, braucht immer Spiel.', 'P_SH = ES − ei, P_SM = EI − es. Gross: Bohrung, klein: Welle.'],
    loesung: (p) => {
      const q = schiebesitz(p.d), g = (a: number) => (Math.abs(a) / 1000).toFixed(3).replace('.', ',');
      return [
        'a) Die Gabel steht, die Stellscheibe dreht. Das Axiallager trennt die zwei und gibt die Kraft F längs der Welle weiter.',
        'b) Spielpassung: Die Bohrung ist immer grösser als die Welle.',
        'c) Die Scheibe verschiebt sich im Betrieb. Mit Übermass würde sie auf der Welle klemmen.',
        `d) ${eq(`P_SH = ES − ei = ${g(q.H7[1])} mm + ${g(q.f7[0])} mm = ${fmt(q.max, 3)} mm`)}`,
        `e) ${eq(`P_SM = EI − es = 0 + ${g(q.f7[1])} mm = ${fmt(q.min, 3)} mm`)}`,
        'Das Axiallager führt die Scheibe nicht seitlich. Diese Führung übernimmt die lange Nabe auf der Welle.',
      ];
    },
  }),
]);
