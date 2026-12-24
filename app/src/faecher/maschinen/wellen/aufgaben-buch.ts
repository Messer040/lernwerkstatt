// Abgleich P41 (11.12.2026): neue Aufgaben nach Fachkunde Metall S. 465–466 und Tabellenbuch Metall (Torsion, S. 43).
// Eigene Worte und Bilder.
import { task, type Task } from '../../../core/types';
import { C, blatt, el, gross, line, mittellinie, moment, ref, txt } from '../../../core/draw/svg';
import { eq, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, RF, W } from '../hilfe';

type S = SVGSVGElement;
type X = [string, string];
const PI = Math.PI;
const FS = 21;
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL, rx = 0) =>
  s.append(el('rect', { x, y, width: w, height: h, rx, fill, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
const nummer = (s: S, n: string, x: number, y: number, zx: number, zy: number) => {
  line(s, x, y, zx, zy, { stroke: C.INK, 'stroke-width': 1.2 });
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.INK }));
  s.append(el('circle', { cx: x, cy: y, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, x, y + 7, n, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
};

/** Welle mit Torsionsmoment, Durchmesser d. */
export function torsionsWelle(d: string): S {
  const s = blatt(250, 'Welle mit Drehmoment'), y = 120;
  rect(s, 30, y - 45, 100, 90, '#d5dbe3', 6);
  txt(s, 80, y - 55, 'Motor', { 'text-anchor': 'middle', 'font-size': FS });
  rect(s, 130, y - 16, 400, 32);
  rect(s, 530, y - 75, 34, 150, '#c8d3df', 4);
  mittellinie(s, 20, y, 620, y);
  moment(s, 250, y, 40, true);
  txt(s, 250, y - 52, 'M_t', { fill: C.M, 'font-weight': 600, 'text-anchor': 'middle', 'font-size': FS });
  // Durchmesser: Masspfeile von aussen (Platzmangel)
  line(s, 420, y - 70, 420, y - 16, { 'marker-end': ref(s, 'D') });
  line(s, 420, y + 70, 420, y + 16, { 'marker-end': ref(s, 'D') });
  txt(s, 432, y - 50, `⌀${d}`, { fill: C.L, 'font-weight': 600, 'font-size': FS });
  txt(s, 547, y + 104, 'Scheibe', { 'text-anchor': 'middle', 'font-size': FS });
  return gross(s);
}

/** Drehmaschine schematisch von vorne: 1 Hauptspindel, 2 Leitspindel, 3 Zugspindel. */
export function drehmaschine(o: { namen?: boolean } = {}): S {
  const s = blatt(345, 'Drehmaschine von vorne, vereinfacht');
  rect(s, 30, 40, 140, 150, '#d5dbe3', 6); // Spindelstock
  rect(s, 170, 70, 40, 70, '#9fb0c2', 3); // Futter
  rect(s, 120, 95, 50, 20); // Hauptspindel sichtbar
  mittellinie(s, 100, 105, 600, 105);
  rect(s, 520, 80, 90, 60, '#d5dbe3', 6); // Reitstock
  rect(s, 30, 190, 580, 34, '#b8c2cc'); // Bett
  rect(s, 300, 150, 90, 40, '#e6c79a', 3); // Schlitten
  rect(s, 290, 224, 110, 70, '#e6c79a', 3); // Schloss
  // Leitspindel mit Gewinde
  const yL = 248, yZ = 276;
  rect(s, 170, yL - 7, 440, 14, '#cfd6de');
  for (let x = 176; x < 606; x += 10) line(s, x, yL - 7, x + 6, yL + 7, { stroke: C.INK, 'stroke-width': 1 });
  // Zugspindel glatt mit Nut
  rect(s, 170, yZ - 7, 440, 14, '#cfd6de');
  line(s, 172, yZ, 608, yZ, { stroke: C.INK, 'stroke-width': 1.6 });
  rect(s, 30, 224, 140, 80, '#d5dbe3', 6); // Vorschubgetriebe
  nummer(s, '1', 150, 30, 140, 96);
  nummer(s, '2', 460, 318, 470, yL + 6);
  nummer(s, '3', 560, 318, 540, yZ + 6);
  if (o.namen) {
    txt(s, 200, 30, 'Hauptspindel', { 'font-size': FS });
    txt(s, 486, 214, 'Leitspindel', { 'font-size': FS });
    line(s, 482, 212, 430, yL - 7, { stroke: C.INK, 'stroke-width': 1.2 });
    txt(s, 290, 318, 'Zugspindel', { 'font-size': FS, 'text-anchor': 'end' });
  }
  return s;
}

/** Gelenk mit Gelenkbolzen und Lagerbuchse, Schnitt. 1 Lagerbock, 2 Bolzen, 3 Lagerbuchse, 4 Gelenkstück. */
export function gelenk(): S {
  const s = blatt(320, 'Gelenk im Schnitt'), y = 150, hat = `url(#${s.getAttribute('data-mid')}hat)`;
  // Lagerbock (Gabel) links und rechts, geschnitten
  for (const x of [150, 410]) rect(s, x, 60, 80, 200, hat);
  rect(s, 120, 260, 400, 30, '#b8c2cc');
  // Gelenkstück in der Mitte mit Buchse
  rect(s, 238, 70, 164, 160, '#d6e6c9');
  rect(s, 238, y - 34, 164, 68, '#e6c79a'); // Buchse
  // Bolzen durchgehend
  rect(s, 120, y - 22, 400, 44, C.STAHL, 4);
  rect(s, 104, y - 34, 18, 68, C.STAHL, 3); // Kopf
  mittellinie(s, 90, y, 550, y);
  nummer(s, '1', 190, 30, 190, 70);
  nummer(s, '2', 560, 110, 500, y - 10);
  nummer(s, '3', 320, 290, 320, y + 30);
  nummer(s, '4', 320, 30, 320, 76);
  return s;
}

const tauT = (M: number, d: number) => (M * 1000) / ((PI * d ** 3) / 16);
interface PT { P: number; n: number; d: number; zul: number; o: number[][] }
const mT = (p: PT) => (p.P * 1000) / (2 * PI * (p.n / 60));

const SP: { name: string; tut: string }[] = [
  { name: 'Hauptspindel', tut: 'trägt das Spannfutter und dreht das Werkstück (Schnittbewegung)' },
  { name: 'Leitspindel', tut: 'hat ein Gewinde und bewegt den Schlitten beim Gewindeschneiden' },
  { name: 'Zugspindel', tut: 'hat eine Nut und treibt den Längs- und Planvorschub an' },
];

const LISTE: Task[] = [
  task<PT>({
    id: 'w31', karte: 'arten', stufe: 2, familie: 'rechnen', title: 'Hält die Welle das Drehmoment aus?', src: 'nach Tabellenbuch Metall S. 43 (Beispiel Welle) und FK S. 465',
    gen: buch<PT>({ P: 42, n: 955, d: 32, zul: 80, o: ord(2) }, () => ({ P: pick([7.5, 11, 15, 22, 30]), n: pick([475, 710, 955, 1450]), d: pick([20, 25, 28, 32, 36]), zul: pick([60, 80]), o: ord(2) })),
    draw: (p) => torsionsWelle(`${p.d}`),
    text: (p) => `Ein Motor treibt eine Welle mit ${v(`P = ${fmt(p.P)} kW`)} bei ${v(`n = ${p.n} /min`)} an. Die Welle hat ${l(`d = ${p.d} mm`)}. Die zulässige Torsionsspannung ist ${eq(`τ_t zul = ${p.zul} N/mm²`)}. Die Biegung lässt du hier weg.`,
    asks: (p) => {
      const M = mT(p), t = tauT(M, p.d), ok = t <= p.zul;
      return [
        { k: 'a) M_t', unit: 'N·m', v: M },
        { k: 'b) W_p', unit: 'mm³', v: (PI * p.d ** 3) / 16, d: 0 },
        { k: 'c) τ_t', unit: 'N/mm²', v: t },
        W('d) Die Welle', p.o[0], ok ? 'hält, τ_t ist kleiner als τ_t zul' : 'hält nicht, τ_t ist zu gross', [ok ? ['hält nicht, τ_t ist zu gross', `${fmt(t)} N/mm² ist kleiner als ${p.zul} N/mm².`] : ['hält, τ_t ist kleiner als τ_t zul', `${fmt(t)} N/mm² ist grösser als ${p.zul} N/mm².`]]),
      ];
    },
    fehler: (p) => {
      const M = mT(p);
      return [
        { ask: 0, v: (p.P * 1000) / (2 * PI * p.n), msg: 'n in 1/s einsetzen: durch 60 teilen.' },
        { ask: 1, v: (PI * p.d ** 3) / 32, msg: 'Das ist das axiale Widerstandsmoment W (Biegung). Für Torsion gilt W_p = π · d³ : 16.' },
        { ask: 2, v: M / ((PI * p.d ** 3) / 16), msg: 'M_t in N·mm einsetzen: mal 1000.' },
        { ask: 2, v: tauT(M, p.d) / 2, msg: 'Für Torsion W_p = π · d³ : 16 nehmen, nicht : 32.' },
      ];
    },
    tipps: () => ['M_t = P : (2 · π · n), n in 1/s.', 'W_p = π · d³ : 16 (polares Widerstandsmoment).', 'τ_t = M_t : W_p, M_t in N·mm.'],
    loesung: (p) => {
      const M = mT(p), W = (PI * p.d ** 3) / 16, t = tauT(M, p.d);
      return [
        `a) ${eq(`${m('M_t')} = ${v('P')} : (2 · π · ${v('n')}) = ${fmt(p.P * 1000, 0)} W : (2 · π · ${fmt(p.n / 60, 2)} /s) = ${m(fmt(M) + ' N·m')}`)}`,
        `b) ${eq(`W_p = π · ${l('d')}³ : 16 = π · (${p.d} mm)³ : 16 = ${fmt(W, 0)} mm³`)}`,
        `c) ${eq(`τ_t = ${m('M_t')} : W_p = ${fmt(M * 1000, 0)} N·mm : ${fmt(W, 0)} mm³ = ${fmt(t)} N/mm²`)}`,
        `d) ${t <= p.zul ? `${fmt(t)} ≤ ${p.zul}: Die Welle hält.` : `${fmt(t)} > ${p.zul}: Die Welle hält nicht. Sie braucht einen grösseren Durchmesser.`}`,
        'TB-Beispiel: Welle d = 32 mm, M_t = 420 N·m gibt W_p = 6434 mm³ und τ_t = 65,3 N/mm². Das FK sagt: Der Durchmesser muss so gross sein, dass die zulässigen Spannungen für Biegung und Torsion nicht überschritten werden.',
      ];
    },
  }),
  task({
    id: 'w32', karte: 'arten', stufe: 1, familie: 'bild', title: 'Spindeln an der Drehmaschine', src: 'nach Fachkunde Metall S. 466',
    gen: () => ({ i: pick([0, 1, 2]), o: ord(3, 3), w: pick([0, 1]) }),
    draw: () => drehmaschine(),
    text: (p) => `Wellen in Werkzeugmaschinen, die die Schnitt- oder Vorschubbewegung machen, heissen Spindeln. Im Bild ist Teil ${p.i + 1} gesucht.`,
    asks: (p) => [
      W(`a) Teil ${p.i + 1} heisst`, p.o[0], SP[p.i].name, SP.filter((_, j) => j !== p.i).map((x) => [x.name, `${x.name}: ${x.tut}.`] as X)),
      W('b) Aufgabe', p.o[1], SP[p.i].tut, SP.filter((_, j) => j !== p.i).map((x) => [x.tut, `Das macht die ${x.name}.`] as X)),
      p.w ? RF('c) «Schnelllaufende Spindeln müssen besonders sorgfältig ausgewuchtet werden.»', true, 'Doch: Eine kleine Unwucht gibt bei hoher Drehzahl grosse Fliehkräfte und Schwingungen.')
        : RF('c) «Eine Spindel ist eine Achse, denn sie leitet kein Drehmoment weiter.»', false, 'Spindeln drehen und leiten ein Drehmoment weiter. Sie sind Wellen.'),
    ],
    tipps: () => ['Die Hauptspindel sitzt im Spindelstock und trägt das Futter.', 'Ein Gewinde braucht man zum Gewindeschneiden.', 'Die Zugspindel ist glatt mit einer Längsnut.'],
    loesung: (p) => [`a) Teil ${p.i + 1}: <b>${SP[p.i].name}</b>.`, `b) Sie ${SP[p.i].tut}.`, p.w ? 'c) Richtig.' : 'c) Falsch. Spindeln sind Wellen.', 'Übersicht: 1 Hauptspindel, 2 Leitspindel (Gewinde), 3 Zugspindel (Nut).'],
    loesungsbild: () => drehmaschine({ namen: true }),
  }),
  task({
    id: 'w33', karte: 'zapfen', stufe: 3, familie: 'fehler', title: 'Gelenk frisst: Fehler finden', src: 'Kreativ · nach Fachkunde Metall S. 465–466',
    gen: () => ({ o: ord(3, 3, 3), w: pick([0, 1]) }),
    draw: () => gelenk(),
    text: () => 'Ein Gelenkbolzen (2) verbindet den Lagerbock (1) mit dem Gelenkstück (4). Damit nichts frisst, ist eine Lagerbuchse (3) eingebaut. Trotzdem ist der Bolzen nach kurzer Zeit im Lagerbock festgefressen. Der Bolzen sitzt im Lagerbock mit Spiel.',
    asks: (p) => [
      W('a) Drehen soll sich das Gelenk nur', p.o[0], 'zwischen Bolzen und Buchse', [['zwischen Bolzen und Lagerbock', 'Genau dort ist es gefressen. Dort gibt es keine Gleitfläche aus Lagerwerkstoff.'], ['zwischen Buchse und Gelenkstück', 'Die Buchse ist fest im Gelenkstück eingepresst. Dort dreht nichts.']]),
      W('b) Abhilfe', p.o[1], 'Bolzen mit Übermass im Lagerbock', [['Bolzen mit mehr Spiel im Lagerbock', 'Dann dreht er noch leichter im Lagerbock und frisst dort weiter.'], ['Buchse mit Übermass auf dem Bolzen', 'Dann dreht die Buchse im Gelenkstück. Die Gleitstelle wäre wieder falsch.']]),
      W('c) Der Gelenkbolzen ist', p.o[2], 'eine kleine feststehende Achse', [['eine kleine umlaufende Achse', 'Er soll im Lagerbock stillstehen. Nur das Gelenkstück dreht um ihn.'], ['eine kurze Antriebswelle', 'Er leitet kein Drehmoment weiter. Er trägt nur.']]),
      p.w ? RF('d) «Statt des Übermasses kann man den Bolzen auch im Lagerbock klemmen.»', true, 'Doch: Auch so steht der Bolzen still, und es dreht nur in der Buchse.')
        : RF('d) «Lange, schlanke Wellen lagert man immer nur in zwei Lagern.»', false, 'Sehr lange Wellen, Kurbel- und Nockenwellen brauchen mehr als zwei Lager, sonst biegen und schwingen sie.'),
    ],
    tipps: () => ['Wo ist eine Gleitfläche aus Lagerwerkstoff?', 'Der Bolzen soll im Lagerbock stillstehen.', 'FK: Übermasspassung zwischen Bolzen und Lagerbock oder Bolzen klemmen.'],
    loesung: (p) => [
      'a) Die Buchse ist die Gleitstelle. Nur dort darf sich etwas drehen.',
      'b) Bolzen mit Übermass in den Lagerbock pressen (oder klemmen). Dann steht er still, und das Gelenkstück dreht mit der Buchse um ihn.',
      'c) Kleine feststehende Achsen nennt das FK Gelenkbolzen.',
      p.w ? 'd) Richtig.' : 'd) Falsch. Mehr als zwei Lager bei sehr langen Wellen und bei Kurbel- und Nockenwellen.',
    ],
  }),
];

export const AUFGABEN_BUCH: Task[] = LISTE;
