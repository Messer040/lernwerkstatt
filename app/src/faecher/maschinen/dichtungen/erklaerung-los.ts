// Bild-Erklärung: Dichten ohne Berührung (di18–di21).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, type Bild } from '../../../core/schritte';
import { LOS } from './aufgaben';
import * as B from './bilder';
import type { Los } from './bilder';
import { ENG, KAMMER, R, ST, fettWeg, frage, los, marke, mitZeilen, pfeil, ring, strom } from './erklaerung-bilder';

/** Was man sieht, warum der Einsatz passt, nächste Verwechslung. */
export const LZ: Record<Los, { sieh: string; eins: string; nah: Los; nahT: string }> = {
  spalt: { sieh: 'Der Spalt über der Welle ist überall gleich eng und glatt. Darin liegt nur Fett.', eins: 'Ein glatter Spalt hält nur wenig Schmutz ab. Also braucht es einen sauberen Ort.', nah: 'rille', nahT: 'Dort sind runde Rillen im Gehäuse.' },
  rille: { sieh: 'Im Gehäuse sind drei runde Rillen. Darin sitzt ein Vorrat an Fett.', eins: 'Die Rillen halten das Fett fest. So bleibt es auch bei einer Spindel im Spalt.', nah: 'spalt', nahT: 'Dort ist der Spalt glatt, ohne Rillen.' },
  lamellen: { sieh: 'Du siehst viele dünne Bleche. Eines hängt am Gehäuse, das nächste sitzt auf der Welle. So wechseln sie ab.', eins: 'Die Bleche kauft man fertig und steckt sie neben das Lager. Das passt gut zu Rollen und Rädern.', nah: 'labyrinth', nahT: 'Dort sind es dicke Stege aus einem Stück.' },
  labyrinth: { sieh: 'Zwei dicke Teile greifen wie Kämme ineinander. Der Spalt geht im Zickzack.', eins: 'Durch so viele Ecken kommt auch viel Schmutz nicht durch. Und es darf schnell drehen.', nah: 'lamellen', nahT: 'Dort sind es einzelne dünne Bleche.' },
};
const DR: Record<number, [string, Bild]> = {
  0: ['Nummer 1 zeigt auf das grosse grüne Teil. Es hat Kammern und bewegt sich im Zylinder', strom({ nummern: true }, ...ST[0])],
  1: ['Nummer 2 zeigt auf das blaue Teil. Es ist glatt und steht still', strom({ nummern: true }, ...ST[1])],
  2: ['Nummer 3 zeigt auf den engsten Ort zwischen Grün und Blau. Drosseln heisst: den Durchfluss klein machen', strom({ nummern: true }, ...ST[2])],
  3: ['Nummer 4 zeigt auf den grossen freien Raum. Volumen heisst Rauminhalt', strom({ nummern: true }, ...ST[3])],
  4: ['Nummer 5 zeigt auf den runden Pfeil. Das Gas dreht sich im Kreis', strom({ nummern: true }, ...ST[4])],
};
/** Aussagen von di20, Reihenfolge wie in aufgaben.ts: Begründung und Bild. */
const Q20: Record<string, [string, Bild]> = {
  'Spaltbreite h kleiner': ['Durch ein enges Loch passt weniger Gas.', strom({ masse: true }, ...ENG)],
  'mehr Stufen': ['Jede Stufe nimmt dem Gas etwas Druck. Mehr Stufen, weniger Rest am Schluss.', () => B.stroemung({ stufen: 4 })],
  'zäheres Medium': ['Honig fliesst schlechter durch einen Spalt als Wasser.', strom({ masse: true }, ...ENG)],
  'doppelt so gross': ['Im Bild ist der Spalt weiter. Es strömt mehr durch.', () => B.stroemung({ weit: true })],
  'grösserer Druckunterschied': ['Der Druck links schiebt stärker (Pfeil). Es strömt mehr durch.', pfeil(() => B.stroemung({ masse: true }), 'F', [20, 150, 84, 150])],
  'einzige Kammer': ['Dann wird der Druck nur einmal abgebaut. Der Rest strömt weiter.', () => B.stroemung({ stufen: 1 })],
};
/** Strömung: enge Stelle, dann Kammer. */
export const engBild = strom({ nummern: true }, ...ENG), kammerBild = strom({ nummern: true }, ...KAMMER);

export const OHNE: SchrittMap = {
  di18: (p) => { const a = p.a as Los, z = LZ[a]; return E([
    ['Folge dem gelben Fett von der Welle nach aussen. Ist der Weg glatt, hat er Rillen, Bleche oder viele Ecken?', () => B.los(a)],
    [z.sieh, los(a)],
    [`a) Art: ${R('di18', p, 0)}. Nicht verwechseln: ${LOS[z.nah].name}. ${z.nahT}`, mitZeilen(los(a), [LOS[a].name], { resultat: true })],
    [`b) ${z.eins} Einsatz: ${R('di18', p, 1)}.`, mitZeilen(() => B.los(a), [LOS[a].eins])],
    p.w ? [`c) ${R('di18', p, 2)}. Zwischen den Teilen bleibt immer ein Spalt. Was sich nicht berührt, reibt sich nicht ab.`, los(a)]
      : [`c) ${R('di18', p, 2)}. Fett ist weich. Ist links oder rechts mehr Druck, schiebt er es aus dem Spalt (Pfeile).`, fettWeg(a)],
  ]); },
  di19: (p) => E([
    ['Reise mit dem Gas von links nach rechts. Wo hat es wenig Platz, wo viel?', () => B.stroemung({ nummern: true })],
    [`a) ${DR[p.t][0]}: ${R('di19', p, 0)}.`, DR[p.t][1]],
    [`b) Im engen Spalt muss sich das Gas durchzwängen. Es wird schneller. Dafür braucht es Druck. Also wird ${R('di19', p, 1)}.`, engBild],
    [`c) In der Kammer ist plötzlich viel Platz. Das schnelle Gas prallt an und dreht sich. Also wird ${R('di19', p, 2)}.`, kammerBild],
    ['Nicht «wieder voller Druck»: Sonst käme hinten gleich viel an wie vorne. Nach jeder Stufe ist der Druck etwas kleiner.', pfeil(() => B.stroemung(), 'V', [100, 262, 200, 262], [262, 262, 340, 262], [420, 262, 470, 262])],
  ]),
  di20: (p) => E([
    ['Denke an einen Gartenschlauch. Frage bei jeder Änderung: Kommt mehr oder weniger durch? Weniger heisst, es dichtet besser.', () => B.stroemung({ masse: true })],
    ...[0, 1, 2].map((i): [string, Bild] => { const k = frage('di20', p, i).k, x = Object.keys(Q20).find((q) => k.includes(q))!; return [`${k}: ${Q20[x][0]} Es ${R('di20', p, i)}.`, marke(Q20[x][1], 24, 26, frage('di20', p, i).a === 0)]; }),
    [`d) Ganz ohne Spalt wäre es am dichtesten. Aber der Kolben wird warm und dehnt sich. h muss grösser als 0 sein, weil ${R('di20', p, 3)}.`, strom({ masse: true }, ...ENG)],
  ]),
  di21: (p) => (p.a === 'spritz' ? E([
    ['Schau die Rillen auf der Welle an. Laufen sie gerade rundherum oder schräg wie ein Gewinde?', () => B.spritzkante()],
    ['Sie laufen gerade rundherum. Zwischen ihnen steht eine Spitze. Darüber ist im Gehäuse eine Kammer.', ring(() => B.spritzkante(), [326, 220, 26, 22], [326, 164, 66, 30])],
    [`a) Das Öl kriecht bis zur Spitze. Die Welle dreht, die Fliehkraft wirft es weg. ${R('di21', p, 0)}.`, () => B.spritzkante(true)],
    ['Eine Gummilippe gibt es hier nicht. Zwischen Welle und Gehäuse bleibt überall ein Spalt.', ring(() => B.spritzkante(), [248, 216, 26, 14], [406, 216, 28, 14])],
    [`b) Fliehkraft zeigt immer nach aussen, egal wie die Welle dreht. Rückwärts ${R('di21', p, 1)}.`, pfeil(() => B.spritzkante(), 'V', [316, 210, 290, 160], [336, 210, 362, 160])],
  ]) : E([
    ['Schau die gestrichelten Linien an. Läuft die Rille gerade rundherum oder schräg?', () => B.gewinderille()],
    ['Sie läuft schräg, wie ein Gewinde in einer Mutter. Das ist eine Förderschnecke.', ring(() => B.gewinderille(), [290, 180, 84, 88])],
    [`a) Die Welle schleppt das Öl mit. Die schräge Rille führt es nach innen. ${R('di21', p, 0)}.`, () => B.gewinderille(true)],
    ['Weggeschleudert wird es nicht: Es fehlen die Spitze auf der Welle und die Kammer darüber.', ring(() => B.gewinderille(), [290, 104, 84, 22])],
    [`b) Eine Schraube, die du andersherum drehst, kommt heraus. Rückwärts ${R('di21', p, 1)}. Sie taugt nur für eine Drehrichtung.`, pfeil(() => B.gewinderille(), 'V', [380, 156, 222, 156])],
  ])),
};
