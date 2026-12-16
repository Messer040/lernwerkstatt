// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5 und 9. Eigene Baugruppen und Bilder. Vorbehandlung: TB S. 411. Schweisseignung: TB S. 138.
import { task, type Task } from '../../../core/types';
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';
import { tabelle } from '../welle-nabe/probetest';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';
type S = SVGSVGElement;
const FS = 20;

/** Kennziffern der Behandlungsart, TB S. 411 (nach VDI 2229, zurückgezogen). */
export const SCHRITT: Record<number, string> = { 1: 'reinigen', 2: 'entfetten', 3: 'spülen', 4: 'trocknen', 6: 'schleifen, bürsten', 7: 'strahlen' };
/** Behandlungsfolge je Beanspruchung: niedrig, mittel, hoch. Nur Zeilen, in denen alle drei Folgen stehen. */
export const FOLGE: [string, string, string, string][] = [
  ['Stahl, blank', '1-2-3-4', '1-6-2-3-4', '1-7-2-3-4'],
  ['Cu-Legierungen', '1-2-3-4', '1-6-2-3-4', '1-7-2-3-4'],
];
const FALL: [number, string][] = [
  [0, 'Ein Typenschild im trockenen Schaltschrank, Zugscherfestigkeit bis 5 N/mm²'],
  [1, 'Ein Halter an einer Werkzeugmaschine in feuchter Luft mit Ölnebel, Zugscherfestigkeit bis 10 N/mm²'],
  [2, 'Ein Flansch an einem Behälter mit direktem Kontakt zur Flüssigkeit'],
];

export function kennziffern(): S {
  const s = blatt(400, 'Tabellen zur Vorbehandlung: Kennziffern und Behandlungsfolge');
  txt(s, 24, 30, 'Kennziffern', { 'font-size': FS, 'font-weight': 600 });
  Object.entries(SCHRITT).forEach(([k, t], i) => txt(s, 24 + (i % 3) * 190, 64 + Math.floor(i / 3) * 34, `${k}  ${t}`, { 'font-size': FS }));
  txt(s, 24, 146, 'Beanspruchung', { 'font-size': FS, 'font-weight': 600 });
  ['niedrig: trocken, Feinmechanik, Elektrotechnik', 'mittel: feuchte Luft, Öl, Maschinenbau', 'hoch: direkt in Flüssigkeit, Behälterbau'].forEach((t, i) => txt(s, 24, 178 + i * 30, t, { 'font-size': FS }));
  tabelle(s, [24, 190, 320, 465, 616], 268, ['Werkstoff', 'niedrig', 'mittel', 'hoch'], FOLGE.map((z) => [...z]), 38);
  return s;
}

export function rahmen(): S {
  const s = blatt(340, 'Geschweisster Lagerbock mit Kehlnähten und einer Passfläche');
  const teil = (p: string, fill: string = C.STAHL) => s.append(el('polygon', { points: p, fill, stroke: C.INK, 'stroke-width': 2 }));
  teil('60,270 440,270 440,300 60,300'); // Grundplatte
  teil('170,90 200,90 200,270 170,270'); teil('300,90 330,90 330,270 300,270'); // Wände
  teil('140,60 360,60 360,90 140,90'); // Kopfplatte
  teil('200,200 300,200 300,224 200,224', '#bcd3ee'); // Steg
  for (const [x, y, dx, dy] of [[170, 270, -16, -16], [200, 270, 16, -16], [300, 270, -16, -16], [330, 270, 16, -16], [170, 90, -16, 16], [330, 90, 16, 16], [200, 90, 16, 16], [300, 90, -16, 16]]) teil(`${x},${y} ${x + dx},${y} ${x},${y + dy}`, '#3b3f46');
  line(s, 140, 60, 360, 60, { stroke: C.V, 'stroke-width': 6 });
  line(s, 340, 58, 420, 40); txt(s, 426, 46, 'Passfläche', { 'font-size': FS, fill: C.V }); txt(s, 426, 72, '(wird gefräst)', { 'font-size': FS, fill: C.V });
  line(s, 338, 262, 420, 190); txt(s, 426, 194, 'Kehlnähte', { 'font-size': FS }); txt(s, 426, 220, '(schwarz)', { 'font-size': FS });
  return s;
}

/** Konsole für einen Motor: Rückwand, Platte und zwei Rippen. Schräg von vorne. */
export function konsole(): S {
  const s = blatt(330, 'Motorkonsole aus Rückwand, Grundplatte und zwei Rippen');
  const p = (q: string, fill: string = C.STAHL) => s.append(el('polygon', { points: q, fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  p('180,40 430,40 430,240 180,240'); p('430,40 450,28 450,228 430,240', '#8fb6de'); p('180,40 200,28 450,28 430,40', '#c9dff5');
  p('180,240 430,240 360,296 110,296', '#c9dff5'); p('110,296 360,296 360,312 110,312'); p('360,296 430,240 430,256 360,312', '#8fb6de');
  for (const x of [225, 355]) { p(`${x},90 ${x},240 ${x - 56},285 ${x - 56},270`, '#8fb6de'); p(`${x},90 ${x + 12},90 ${x + 12},240 ${x},240`, '#c9dff5'); }
  txt(s, 470, 120, 'Rückwand', { 'font-size': FS }); line(s, 464, 114, 410, 130);
  txt(s, 470, 190, 'Rippe', { 'font-size': FS }); line(s, 464, 184, 362, 190);
  txt(s, 470, 290, 'Grundplatte', { 'font-size': FS }); line(s, 464, 284, 350, 280);
  return s;
}

export const PROBETEST: Task[] = sauber([
  task({
    id: 'fg53', karte: 'schweissen', stufe: 2, familie: 'begruenden', src: `${SRC}; Stähle: TB S. 138`,
    title: 'Schweissrahmen: Stahl, Spannungen, Reihenfolge',
    gen: () => ({ o: ord(4, 4, 4, 4) }),
    draw: () => rahmen(),
    text: () => 'Ein Lagerbock wird aus Stahlplatten geschweisst. Die Passfläche oben muss am Schluss eben und masshaltig sein. a) Welcher Stahl eignet sich zum Schweissen? b) Warum stehen die Platten nach dem Schweissen unter Spannung? c) Welche Wärmebehandlung baut die Spannungen ab? d) Wann fräst man die Passfläche?',
    asks: (p) => [
      W('a) Stahl', p.o[0], 'S355J2, weil seine Schweisseignung gewährleistet ist.', [
        ['E335, weil er eine höhere Zugfestigkeit hat.', 'Die Zusammensetzung von E335 ist nicht vorgeschrieben. Er gilt als nicht schweissbar.'],
        ['C60E, weil er sich gut härten lässt.', 'Viel Kohlenstoff: Neben der Naht entsteht hartes, sprödes Gefüge. Es kann reissen.'],
        ['S185, weil er der günstigste Baustahl ist.', 'Bei S185 ist die Schweisseignung nicht gewährleistet.'],
      ]),
      W('b) Grund', p.o[1], 'Die heisse Naht schrumpft beim Abkühlen, die kalten Platten halten dagegen.', [
        ['Die heisse Naht dehnt sich beim Abkühlen, die kalten Platten halten dagegen.', 'Beim Abkühlen zieht sich Stahl zusammen. Er dehnt sich beim Erwärmen.'],
        ['Das Schutzgas löst sich im Stahl und drückt die Platten auseinander.', 'Das Schutzgas hält die Luft fern. Die Spannung kommt vom Schrumpfen.'],
        ['Die Platten kühlen schneller ab als die Naht und werden dadurch härter.', 'Härte ist nicht der Grund. Entscheidend ist das behinderte Schrumpfen.'],
      ]),
      W('c) Wärmebehandlung', p.o[2], 'Spannungsarmglühen bei 550 bis 650 °C, langsam abkühlen', [
        ['Weichglühen bei 680 bis 750 °C, langsam abkühlen', 'Weichglühen macht den Stahl besser zerspanbar. Gegen Eigenspannungen reicht weniger Wärme.'],
        ['Härten bei über 800 °C, in Wasser abschrecken', 'Abschrecken bringt neue Spannungen hinein.'],
        ['Anlassen bei 150 bis 250 °C, an der Luft abkühlen', 'Anlassen folgt nach dem Härten. Für den Abbau der Schweissspannungen ist das zu wenig Wärme.'],
      ]),
      W('d) Passfläche fräsen', p.o[3], 'Nach dem Glühen, weil sich der Rahmen beim Glühen noch verzieht.', [
        ['Vor dem Schweissen, weil die Platte dann noch gerade ist.', 'Beim Schweissen verzieht sie sich. Das Mass wäre weg.'],
        ['Zwischen Schweissen und Glühen, weil der Stahl dann noch warm ist.', 'Beim Glühen lösen sich die Spannungen und der Rahmen verzieht sich nochmals.'],
        ['Egal wann, weil Glühen die Form nicht ändert.', 'Lösen sich Spannungen, bewegt sich der Rahmen ein wenig.'],
      ]),
    ],
    tipps: () => ['E-Stähle (E295, E335, E360) sind Maschinenbaustähle. Was ist bei ihnen nicht vorgeschrieben?', 'Warm: dehnen. Kalt: schrumpfen. Wer verhindert das Schrumpfen?', 'Reihenfolge: zuerst alles, was den Rahmen verzieht. Dann das genaue Mass.'],
    loesung: () => [
      'a) S355J2: unlegierter Baustahl mit gewährleisteter Schweisseignung. S185, E295, E335 und E360 sind nach Tabellenbuch nicht schweissbar.',
      'b) Die Naht schrumpft, die kalten Platten behindern das. Es bleiben Eigenspannungen.',
      'c) Spannungsarmglühen: 550 bis 650 °C halten, dann langsam abkühlen. Das Gefüge bleibt gleich.',
      'd) Schweissen → glühen → fräsen. Darum plant man an der Passfläche eine Bearbeitungszugabe ein.',
    ],
  }),
  task({
    id: 'fg54', karte: 'kleben', stufe: 2, familie: 'bild', src: `${SRC}; Vorbehandlung: TB S. 411`,
    title: 'Klebeflächen vorbehandeln: Kennziffern lesen',
    gen: () => ({ w: pick([0, 1]), i: pick([0, 1, 2]), o: ord(3, 3, 4) }),
    draw: () => kennziffern(),
    text: (p) => `Im Tabellenbuch steht die Vorbehandlung als Reihe von Kennziffern. Der Fall: ${FALL[p.i][1]}. Werkstoff: ${FOLGE[p.w][0]}. a) Welche Beanspruchung liegt vor? b) Welche Behandlungsfolge gilt? c) Warum wird nach dem Schleifen oder Strahlen entfettet und nicht nur vorher?`,
    asks: (p) => {
      const N = ['niedrig', 'mittel', 'hoch'], andere = [0, 1, 2].filter((x) => x !== p.i), z = FOLGE[p.w];
      const grund = ['niedrig: trockene Umgebung, Feinmechanik und Elektrotechnik.', 'mittel: feuchte Luft und Kontakt mit Öl, Maschinen- und Fahrzeugbau.', 'hoch: direkte Berührung mit Flüssigkeiten, Behälterbau.'];
      return [
        W('a) Beanspruchung', p.o[0], N[p.i], andere.map((x) => [N[x], grund[x]] as [string, string])),
        W('b) Behandlungsfolge', p.o[1], z[p.i + 1], andere.map((x) => [z[x + 1], `Das ist die Folge für die Beanspruchung «${N[x]}».`] as [string, string])),
        W('c) Grund', p.o[2], 'Staub und Fettreste vom Aufrauen würden die Haftung stören.', [
          ['Das Entfetten macht die Fläche rauer und vergrössert sie.', 'Rau wird die Fläche durch Schleifen oder Strahlen. Entfetten reinigt nur.'],
          ['Das Entfetten kühlt die Fläche, damit der Klebstoff nicht zu schnell härtet.', 'Die Temperatur ist nicht der Grund. Es geht um die saubere Fläche.'],
          ['Das Entfetten schützt die Fläche bis zum Kleben vor Rost.', 'Im Gegenteil: Ohne Fett rostet blanker Stahl schneller. Darum bald kleben.'],
        ]),
      ];
    },
    tipps: () => ['Zuerst die Umgebung im Text suchen: trocken, feucht mit Öl oder in Flüssigkeit?', 'Dann Zeile (Werkstoff) und Spalte (Beanspruchung) in der Tabelle.', 'Klebstoff haftet nur auf einer sauberen Fläche (Adhäsion).'],
    loesung: (p) => {
      const folge = FOLGE[p.w][p.i + 1];
      return [
        `a) Beanspruchung ${['niedrig', 'mittel', 'hoch'][p.i]}.`,
        `b) ${FOLGE[p.w][0]}: ${folge}. In Worten: ${folge.split('-').map((x) => SCHRITT[Number(x)]).join(' → ')}.`,
        'c) Beim Aufrauen entstehen Staub und neue Fettspuren. Erst auf der sauberen, trockenen Fläche haftet der Klebstoff gut.',
        'Je höher die Beanspruchung, desto stärker wird aufgeraut. Die Richtlinie VDI 2229 ist zurückgezogen. Im Betrieb gilt das Datenblatt des Klebstoffs.',
      ];
    },
  }),
  task({
    id: 'fg55', karte: 'verfahren', stufe: 2, familie: 'waswaere', src: `${SRC}; nach MW S. 105 (Aufgaben 3.5.6–3.5.8)`,
    title: 'Motorkonsole: schweissen, giessen oder fräsen?',
    gen: () => ({ klein: pick([1, 2, 3, 5]), gross: pick([2000, 5000, 10000]), o: ord(4, 4, 4, 4) }),
    draw: () => konsole(),
    text: (p) => `Die Konsole für einen Motor besteht aus Rückwand, Grundplatte und zwei Rippen. a) Mit welchen anderen Verfahren als Schweissen kann man sie herstellen? b) Man braucht ${p.klein} Stück: Was spricht für das Schweissen? c) Man braucht ${fmt(p.gross)} Stück: Welches Verfahren lohnt sich? d) Was spricht gegen das Fräsen aus einem vollen Block?`,
    asks: (p) => [
      W('a) Andere Verfahren', p.o[0], 'Giessen, aus Platten verschrauben oder aus dem Vollen fräsen', [
        ['Drehen, aus Platten verschrauben oder aus dem Vollen fräsen', 'Drehen macht runde Teile. Die Konsole ist nicht rund.'],
        ['Giessen, Sägen oder Schleifen', 'Sägen und Schleifen allein geben diese Form nicht.'],
        ['Giessen, Drahtziehen oder aus dem Vollen fräsen', 'Drahtziehen gibt lange, gleichmässige Drähte und keine Konsole.'],
      ]),
      W('b) Wenige Stück', p.o[1], 'Man braucht kein Modell und keine Form, nur zugeschnittene Platten.', [
        ['Man braucht kein Modell, und die Teile verziehen sich nicht.', 'Beim Schweissen verziehen sich die Teile durch die Wärme.'],
        ['Man braucht keine Vorbereitung der Platten und keine Nacharbeit.', 'Platten zuschneiden, entgraten und oft nachrichten gehört dazu.'],
        ['Man braucht kein Modell, und die Verbindung ist wieder lösbar.', 'Eine Schweissverbindung ist nicht lösbar.'],
      ]),
      W('c) Grosse Serie', p.o[2], 'Giessen: Die Kosten für Modell oder Form verteilen sich auf viele Teile.', [
        ['Schweissen von Hand: Die Kosten pro Stück sinken mit jeder Naht.', 'Jede Konsole braucht gleich viele Nähte. Die Arbeitszeit pro Stück bleibt fast gleich.'],
        ['Fräsen aus dem Vollen: Der Abfall wird bei vielen Teilen kleiner.', 'Der Abfall ist bei jedem Teil gleich gross.'],
        ['Verschrauben: Bei vielen Teilen braucht es keine Bohrungen mehr.', 'Jede Schraube braucht ihre Bohrung, auch in der Serie.'],
      ]),
      W('d) Gegen das Fräsen', p.o[3], 'Der grösste Teil des Blocks wird zu Spänen, und die Laufzeit ist lang.', [
        ['Der Block verzieht sich durch die Wärme, und die Nähte werden sichtbar.', 'Beim Fräsen gibt es keine Nähte.'],
        ['Die Konsole wird weniger genau als beim Schweissen und Giessen.', 'Im Gegenteil: Fräsen ist genauer.'],
        ['Die Rippen lassen sich mit einem Fräser nicht stehen lassen.', 'Doch, das geht. Es dauert nur lange und gibt viel Abfall.'],
      ]),
    ],
    tipps: () => ['Frage: Was muss man vor dem ersten Stück schon bezahlen?', 'Modell oder Giessform sind teuer, aber nur einmal nötig.', 'Vergleiche den vollen Block mit der fertigen Konsole: Wie viel Werkstoff fällt weg?'],
    loesung: (p) => [
      'a) Giessen, verschrauben aus einzelnen Platten oder Winkeln, fräsen aus dem Vollen.',
      `b) Bei ${p.klein} Stück ist Schweissen günstig: Platten zuschneiden, heften, schweissen, richten. Kein Modell, wenig Abfall.`,
      `c) Bei ${fmt(p.gross)} Stück lohnt sich das Giessen. Danach bearbeitet man nur noch die Anschraubflächen und Bohrungen.`,
      'd) Viel Abfall und lange Laufzeit. Fräsen lohnt sich für ein genaues Einzelstück oder für kleine Teile.',
    ],
  }),
]);
