// Bild-Erklärung zu Aufgabe 4.7.1 (acht nicht schaltbare Kupplungen, Kürzel S/D/E, F/K, V/T) und zu den Fachwörtern.
// Begründungen wie in den Lösungen aus dem Unterricht (l471.ts, 16.12.2026).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk, Task } from '../../../core/types';
import { E, mitZeilen, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { Art } from './bilder';
import { ACHT, POS, TEILE, code, type Z471 } from './l471';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { bogen, karte, marke, merk, pfeil, ring, tafel, weg, wort, type Ort } from './erklaerung-bilder';

const ALLE: Task[] = [...AUFGABEN, ...KLAUSUR];
/** Auswahlfrage i der Aufgabe. */
export const frage = (id: string, p: unknown, i: number) => ALLE.find((t) => t.id === id)!.asks(p)[i] as ChoiceAsk;
/** Richtige Antwort im Wortlaut, fett. */
export const R = (id: string, p: unknown, i = 0) => { const a = frage(id, p, i); return `<b>${a.opts[a.a]}</b>`; };

type A8 = 'scheibe' | 'huelse' | 'bogenzahn' | 'topfgelenk' | 'metallfeder' | 'kegelhuelse' | 'gelenkwelle' | 'balg';
const kb = (a: Art): Bild => () => B.kupplungsbild(a);

interface Grund {
  /** Schlüsselwörter der Beschreibung (ku27) */
  w: [string, string, string];
  bau: string; schluss: string; vt: string; falle: string; kurz: string;
  bauB: Bild; schlussB: Bild; vtB: Bild; falleB: Bild;
}
const FEDER: Ort = [386, 127, 42, 34];
export const GRUND: Record<A8, Grund> = {
  scheibe: {
    w: ['«verschraubt»: Schrauben halten die Scheiben fest zusammen. Nichts gibt nach.', '«Passfedern»: Sie stecken in Nuten. Die Teile greifen ineinander.', 'Von Gummi oder Federn steht nichts da. Alles ist aus Stahl.'],
    bau: 'Was hält die zwei Hälften zusammen? Schrauben ziehen beide Scheiben fest aufeinander. Nichts federt und nichts darf kippen.',
    schluss: 'Folge dem Drehmoment (grün). Es geht von der Welle über die Passfeder in die Scheibe. Die Passfeder steckt in der Nut. Sie greift ein, sie klemmt nicht.',
    vt: 'Suche Gummi oder Federn: Es gibt keine. Nichts dämpft, also kein V. Alles ist aus Stahl und erträgt Hitze, also T.',
    falle: 'Falle: Die Schrauben pressen die Scheiben zusammen. Das sieht nach Reibung aus, also nach K. In der Lösung zählt aber die Passfeder: Sie greift in die Nuten. Darum F.',
    kurz: 'Schrauben halten fest: S. Passfedern greifen ein: F. Nur Stahl, nichts federt: T.',
    bauB: wort(ring(kb('scheibe'), [322, 74, 90, 24]), 320, 28, 'fest verschraubt'),
    schlussB: ring(weg('scheibe'), [247, 145, 54, 18], [393, 145, 54, 18]),
    vtB: wort(kb('scheibe'), 320, 322, 'alles aus Stahl'),
    falleB: marke(ring(kb('scheibe'), [247, 145, 54, 18], [393, 145, 54, 18]), 170, 110, true),
  },
  huelse: {
    w: ['«Gummihülsen»: Gummi gibt beim Drehen nach.', '«Bolzen stecken in …»: Teile greifen ineinander.', '«Gummi» dämpft, erträgt aber keine Hitze.'],
    bau: 'Um jeden Bolzen sitzt eine Hülse aus Gummi (dunkel). Beim Drehen drückt der Bolzen den Gummi zusammen. Er gibt in Drehrichtung nach.',
    schluss: 'Folge dem Drehmoment (grün). Der Bolzen der blauen Hälfte steckt in einem Loch der grünen Hälfte. Er nimmt sie mit wie ein Finger in einem Ring.',
    vt: 'Gummi schluckt Vibrationen, also V. Bei Hitze wird Gummi hart und spröde, also kein T.',
    falle: 'Falle: V und T zusammen ankreuzen. Beides haben nur Kupplungen, die federn <b>und</b> ganz aus Metall sind. Hier sitzt Gummi. Darum fällt T weg.',
    kurz: 'Gummi gibt nach: E. Bolzen stecken im Loch: F. Gummi dämpft, erträgt aber keine Hitze: nur V.',
    bauB: wort(ring(kb('huelse'), [340, 80, 28, 26]), 320, 28, 'Gummi gibt nach'),
    schlussB: ring(weg('huelse'), [318, 80, 66, 26]),
    vtB: wort(ring(kb('huelse'), [340, 80, 28, 26]), 320, 322, 'Gummi: dämpft, keine Hitze'),
    falleB: wort(ring(kb('huelse'), [340, 80, 28, 26]), 470, 88, 'Gummi: kein T', '#d32f2f'),
  },
  bogenzahn: {
    w: ['«Ballige Zähne»: Die Nabe darf sich schräg stellen. In Drehrichtung ist sie fest.', '«greifen in die Innenverzahnung»: Teile greifen ineinander.', 'Von Gummi oder Federn steht nichts da. Alles ist aus Stahl.'],
    bau: 'Die Zähne sind aussen rund (ballig). Darum darf sich die Nabe im Gehäuse schräg stellen und verschieben. In Drehrichtung liegt Zahn an Zahn. Dort ist sie fest.',
    schluss: 'Folge dem Drehmoment (grün). Es geht von der Nabe über die Zähne ins Gehäuse und wieder zurück. Zähne greifen ineinander.',
    vt: 'Zähne aus Stahl federn nicht. Nichts dämpft, also kein V. Es gibt keinen Gummi, der bei Hitze leidet. Also T.',
    falle: 'Falle: starr statt drehstarr. Starr heisst: Nichts darf kippen, die Wellen müssen fluchten. Hier sind die Zähne extra ballig, damit die Welle schief stehen darf.',
    kurz: 'Kippt, ist aber in Drehrichtung fest: D. Zähne greifen ein: F. Nur Stahl, nichts federt: T.',
    bauB: wort(bogen(ring(kb('bogenzahn'), [280, 88, 34, 22], [360, 88, 34, 22]), 360, 165, 210, -10, 10, 'L', true), 545, 100, 'darf kippen', '#1d5a9e'),
    schlussB: ring(weg('bogenzahn'), [280, 88, 34, 22], [360, 88, 34, 22]),
    vtB: wort(kb('bogenzahn'), 320, 322, 'alles aus Stahl'),
    falleB: wort(bogen(kb('bogenzahn'), 360, 165, 210, -10, 10, 'L', true), 545, 100, 'nicht starr', '#d32f2f'),
  },
  topfgelenk: {
    w: ['«Kugeln laufen»: Das Gelenk darf abwinkeln. In Drehrichtung ist es fest.', '«zwischen Kugelstern und Kugelschale»: Die Kugeln sitzen in Laufbahnen und greifen ein.', 'Von Gummi oder Federn steht nichts da. Alles ist aus Stahl.'],
    bau: 'Die Kugeln rollen in ihren Bahnen. Darum darf die eine Welle abwinkeln. In Drehrichtung liegen die Kugeln an der Bahn an. Dort gibt nichts nach.',
    schluss: 'Folge dem Drehmoment (grün). Es geht vom Kugelstern über die Kugeln in die Kugelschale. Die Kugeln sitzen in Laufbahnen und nehmen die Schale mit.',
    vt: 'Kugeln und Schale aus Stahl federn nicht. Nichts dämpft, also kein V. Stahl erträgt Hitze, also T.',
    falle: 'Falle: Weil sich das Gelenk bewegt, wirkt es elastisch. Elastisch heisst aber: Es federt <b>in Drehrichtung</b>. Hier bewegt sich nur der Winkel. Darum D, nicht E.',
    kurz: 'Winkelt ab, ist in Drehrichtung fest: D. Kugeln sitzen in Bahnen: F. Nur Stahl, nichts federt: T.',
    bauB: wort(bogen(ring(kb('topfgelenk'), [316, 109, 24, 22]), 316, 165, 254, -10, 10, 'L', true), 540, 100, 'darf abwinkeln', '#1d5a9e'),
    schlussB: ring(weg('topfgelenk'), [316, 109, 24, 22]),
    vtB: wort(kb('topfgelenk'), 320, 322, 'alles aus Stahl'),
    falleB: wort(bogen(kb('topfgelenk'), 316, 165, 254, -10, 10, 'L', true), 530, 100, 'nur der Winkel', '#1d5a9e'),
  },
  metallfeder: {
    w: ['«Schraubenfedern»: Sie geben in Drehrichtung nach.', '«zwischen den Anschlägen»: Anschlag drückt auf Feder, Feder auf Anschlag. Teile greifen ineinander.', 'Federn dämpfen. Die Federn sind aus Metall und ertragen Hitze.'],
    bau: 'Zwischen den Nasen liegen Schraubenfedern. Dreht die blaue Nabe, drückt sie die Federn zusammen. Sie geben in Drehrichtung nach.',
    schluss: 'Folge dem Drehmoment (grün). Die blaue Nase drückt auf die Feder. Die Feder drückt auf die grüne Nase. Die Teile liegen an Anschlägen, nichts klemmt.',
    vt: 'Die Federn dämpfen Vibrationen, also V. Sie sind aus Metall und ertragen Hitze, also auch T. Diese Kupplung hat <b>beides</b>.',
    falle: 'Falle: T vergessen, weil die Gummihülsenkupplung nur V hat. Der Unterschied ist der Werkstoff. Gummi leidet bei Hitze, eine Metallfeder nicht.',
    kurz: 'Federn geben nach: E. Sie liegen zwischen Anschlägen: F. Sie dämpfen und sind aus Metall: V und T.',
    bauB: wort(ring(kb('metallfeder'), FEDER), 320, 322, 'Feder gibt nach'),
    schlussB: ring(weg('metallfeder'), [390, 165, 36, 20], [361, 236, 26, 28]),
    vtB: wort(ring(kb('metallfeder'), FEDER), 320, 322, 'dämpft und ist aus Metall'),
    falleB: wort(ring(kb('huelse'), [340, 80, 28, 26]), 320, 322, 'zum Vergleich: Gummi, kein T'),
  },
  kegelhuelse: {
    w: ['«klemmt beide Wellenenden fest»: Beide Wellen sind fest verbunden.', '«ziehen auf eine Kegelhülse», «klemmt»: Teile werden aufeinander gepresst. Reibung hält.', 'Von Gummi oder Federn steht nichts da. Alles ist aus Stahl.'],
    bau: 'Eine einzige Hülse liegt über beiden Wellenenden. Sie hält beide fest auf einer Geraden. Nichts federt und nichts darf kippen.',
    schluss: 'Die Schrauben ziehen beide Ringe zur Mitte auf den Kegel. Die geschlitzte Hülse wird enger und presst auf die Wellen (Pfeile). Es gibt keine Passfeder. Nur die <b>Reibung</b> hält.',
    vt: 'Kein Gummi, keine Federn. Nichts dämpft, also kein V. Alles ist aus Stahl, also T.',
    falle: 'Falle: F schreiben wie bei den anderen. Von den acht Kupplungen ist das die einzige mit K. Merkwort: geschlitzte Hülse, sie <b>klemmt</b>.',
    kurz: 'Eine Hülse hält beide Wellen fest: S. Sie klemmt mit Reibung: K. Nur Stahl, nichts federt: T.',
    bauB: wort(ring(kb('kegelhuelse'), [320, 165, 184, 62]), 320, 322, 'eine Hülse über beide Wellen'),
    schlussB: pfeil(kb('kegelhuelse'), 'F', ...[180, 240, 400, 460].flatMap((x) => [[x, 100, x, 138], [x, 230, x, 192]] as [number, number, number, number][])),
    vtB: wort(kb('kegelhuelse'), 320, 322, 'alles aus Stahl'),
    falleB: wort(ring(kb('scheibe'), [247, 145, 54, 18], [393, 145, 54, 18]), 320, 322, 'zum Vergleich: Passfedern, also F'),
  },
  gelenkwelle: {
    w: ['«Gelenkgabeln» und «Schiebestück»: Sie darf abknicken und länger werden. In Drehrichtung ist sie fest.', '«über ein Zapfenkreuz verbunden»: Zapfen stecken in den Gabeln. Teile greifen ineinander.', 'Von Gummi oder Federn steht nichts da. Alles ist aus Stahl.'],
    bau: 'Die Gelenke knicken ab. Das Schiebestück macht die Welle länger oder kürzer. In Drehrichtung nimmt eine Gabel die andere sofort mit. Dort ist sie fest.',
    schluss: 'Folge dem Drehmoment (grün). Es geht von Gabel zu Gabel über das Zapfenkreuz. Die Zapfen stecken in den Bohrungen der Gabeln.',
    vt: 'Kein Gummi, keine Federn. Nichts dämpft, also kein V. Alles ist aus Stahl, also T.',
    falle: 'Falle: E, weil sie so beweglich ist. Elastisch heisst aber: Sie federt <b>in Drehrichtung</b>. Hier bewegen sich nur Winkel und Länge. Darum D.',
    kurz: 'Knickt ab, ist in Drehrichtung fest: D. Zapfen stecken in Gabeln: F. Nur Stahl, nichts federt: T.',
    bauB: wort(pfeil(bogen(kb('gelenkwelle'), 491, 189, 122, -14, 14, 'L', true), 'L', [251, 90, 205, 81], [251, 90, 297, 99]), 390, 70, 'Winkel und Länge', '#1d5a9e'),
    schlussB: ring(weg('gelenkwelle'), [150, 120, 24, 62], [491, 189, 24, 62]),
    vtB: wort(kb('gelenkwelle'), 320, 300, 'alles aus Stahl'),
    falleB: wort(bogen(kb('gelenkwelle'), 491, 189, 122, -14, 14, 'L', true), 440, 80, 'nur der Winkel', '#1d5a9e'),
  },
  balg: {
    w: ['«gewellter Metallbalg»: Die Falten im Blech federn.', '«Geschlitzte Spannringe»: Im Unterricht gilt sie als formschlüssig (Notiz: «hat Schlitze»).', '«Metallbalg»: Er federt und ist aus Metall.'],
    bau: 'Zwischen den Naben sitzt ein gewellter Balg aus dünnem Blech. Die Falten wirken wie eine Feder. Der Balg gibt nach.',
    schluss: 'Hier gilt die Lösung aus dem Unterricht. Die Notiz dazu heisst «hat Schlitze»: Gemeint sind die geschlitzten Spannringe auf beiden Wellen.',
    vt: 'Der Balg federt und dämpft Vibrationen, also V. Er ist aus Metall und erträgt Hitze, also auch T. Diese Kupplung hat <b>beides</b>.',
    falle: 'Falle: Die Spannringe klemmen auf den Wellen. Das sieht nach K aus. In der Lösung aus dem Unterricht hat aber nur die Schalenkupplung mit Kegelhülse ein K. Schreib hier F.',
    kurz: 'Balg federt: E. Nach dem Unterricht («hat Schlitze»): F. Er dämpft und ist aus Metall: V und T.',
    bauB: wort(ring(kb('balg'), [325, 100, 68, 36]), 320, 40, 'Balg federt'),
    schlussB: ring(weg('balg'), [217, 215, 52, 50], [423, 215, 52, 50]),
    vtB: wort(ring(kb('balg'), [325, 100, 68, 36]), 320, 322, 'dämpft und ist aus Metall'),
    falleB: wort(kb('kegelhuelse'), 320, 322, 'zum Vergleich: nur sie hat K'),
  },
};
const g = (z: Z471) => GRUND[z.a as A8];
const BAU = { S: 'starr', D: 'drehstarr', E: 'elastisch' }, SCHL = { F: 'formschlüssig', K: 'kraftschlüssig' };
/** Fragen a) bis c) mit der verlangten Schreibweise der Antwort. */
const drei = (z: Z471, r: [string, string, string]): [string, Bild][] => [
  [`a) ${g(z).bau} Also ${r[0]}.`, mitZeilen(g(z).bauB, [`${z.bau} = ${BAU[z.bau]}`])],
  [`b) ${g(z).schluss} Also ${r[1]}.`, mitZeilen(g(z).schlussB, [`${z.bau}, ${z.schluss} (${SCHL[z.schluss]})`])],
  [`c) ${g(z).vt} Antwort: ${r[2]}.`, mitZeilen(g(z).vtB, [code(z)], { resultat: true })],
];

// ---------- Fachwörter: Stelle im Bild und woran man das Teil erkennt (Reihenfolge wie POS in l471.ts) ----------
const TEIL: Record<A8, [Ort, string][]> = {
  scheibe: [
    [[320, 69, 22, 40], 'Der schmale gelbe Ring sitzt zwischen den zwei Scheiben, auf dem Absatz von beiden. So haben sie die gleiche Mitte.'],
    [[247, 145, 54, 18], 'Das rosa Teil liegt halb in der Welle und halb in der Nabe. Dreht die Welle, muss die Nabe mit.'],
    [[322, 74, 90, 24], 'Links der Kopf, rechts die Mutter. Das Teil geht durch beide Scheiben und zieht sie zusammen.'],
    [[284, 262, 32, 42], 'Das blaue Teil sitzt mit der Nabe auf dem Wellenende. Aussen trägt es die Schrauben.'],
  ],
  huelse: [
    [[340, 80, 28, 26], 'Dunkel heisst Gummi. Das Teil umschliesst den Bolzen wie ein Rohr. Beim Drehen wird es gedrückt und federt.'],
    [[318, 80, 66, 20], 'Der lange Zapfen ist links festgeschraubt. Rechts steckt er im Gummi und nimmt die grüne Hälfte mit.'],
    [[258, 236, 68, 58], 'Das grosse blaue Teil sitzt auf der Welle. In seinem Rand stecken die Bolzen.'],
  ],
  bogenzahn: [
    [[320, 70, 112, 24], 'Das gelbe Teil liegt wie ein Rohr über beiden Naben. Innen hat es Zähne.'],
    [[280, 88, 36, 20], 'Die Oberkante der Nabe ist rund, nicht gerade. Dank dieser Rundung darf die Nabe schief stehen.'],
    [[212, 199, 46, 20], 'Das blaue Teil sitzt direkt auf der Welle. Aussen trägt es die balligen Zähne.'],
  ],
  topfgelenk: [
    [[316, 109, 22, 22], 'Der kleine Kreis liegt zwischen Blau und Grün. Nur über ihn kommt das Drehmoment nach aussen.'],
    [[316, 109, 42, 14], 'Der schmale gelbe Ring hat Fenster. In jedem Fenster sitzt eine Kugel. So bleiben alle in einer Ebene.'],
    [[316, 200, 46, 22], 'Das blaue Teil sitzt innen auf der Antriebswelle. Von vorne sieht es aus wie ein Stern mit Rillen.'],
    [[330, 90, 100, 22], 'Das grüne Teil umschliesst alles wie ein Topf. Daher hat das Gelenk seinen Namen.'],
    [[340, 229, 76, 13], 'Das ist kein eigenes Teil, sondern die gerade Innenfläche der Schale. Weil sie gerade ist, können die Kugeln längs laufen.'],
  ],
  metallfeder: [
    [FEDER, 'Der Zickzack ist eine Schraubenfeder. Sie liegt zwischen einer blauen und einer grünen Nase.'],
    [[320, 165, 54, 54], 'Blau ist die treibende Seite. Das Teil sitzt innen auf der Welle und drückt mit seinen Nasen auf die Federn.'],
    [[418, 222, 30, 30], 'Grün ist die getriebene Seite. Der Ring liegt aussen und wird von den Federn geschoben.'],
  ],
  kegelhuelse: [
    [[320, 134, 182, 26], 'Das gelbe Teil reicht über beide Wellenenden. Aussen ist es kegelig, zur Mitte hin wird es dicker.'],
    [[212, 207, 68, 15], 'Hier berühren sich Ring und Hülse. Die Fläche ist schräg. Je weiter der Ring rutscht, desto stärker presst er.'],
    [[222, 87, 90, 18], 'Kopf links, Gewinde in der Mitte. Sie zieht den Ring zur Mitte.'],
    [[454, 80, 64, 52], 'Das äussere Teil hat innen einen Kegel. Es wird längs verschoben und drückt dabei die Hülse zusammen.'],
  ],
  gelenkwelle: [
    [[150, 120, 20, 60], 'Das gelbe Teil steckt in beiden Gabeln. Es hat vier Zapfen: zwei für jede Gabel.'],
    [[125, 160, 52, 18], 'Das Teil hat zwei Arme wie eine Gabel. Jeder Arm hält einen Zapfen des Kreuzes.'],
    [[75, 120, 18, 68], 'Die flache Scheibe steht ganz aussen. Damit schraubt man die Gelenkwelle an die Maschine.'],
    [[251, 140, 52, 38], 'Das rosa Teil gleitet auf der gerillten Profilwelle. So wird die Gelenkwelle länger oder kürzer.'],
    [[385, 168, 58, 34], 'Das lange Rohr verbindet die zwei Gelenke.'],
  ],
  balg: [
    [[325, 100, 68, 36], 'Die Zickzackform ist gewelltes Blech. Es federt wie ein Akkordeon.'],
    [[247, 220, 20, 44], 'Der Ring sitzt direkt auf der Welle und ist längs geschlitzt. Darum lässt er sich zusammendrücken.'],
    [[207, 95, 56, 18], 'Kopf links, Schaft durch den Ring. Sie zieht den Aussenring auf den Kegel.'],
  ],
};
/** Teil t der Kupplung gelb zeigen. */
const teilB = (a: A8, t: number, nummern = true): Bild => ring(nummern ? () => B.nummeriert(a) : kb(a), TEIL[a][t][0]);
/** Tipp zum Einstieg, ohne ein Teil zu nennen. */
const START: Record<A8, string> = {
  scheibe: 'Fange aussen an den Wellen an und gehe zur Mitte. Welches Teil verbindet Welle und Nabe? Was liegt zwischen den Scheiben?',
  huelse: 'Achte auf die Farben: Blau treibt, Grün wird getrieben, Dunkel ist Gummi. Was reicht von Blau nach Grün?',
  bogenzahn: 'Das Bild ist links und rechts gleich gebaut. Suche: Was sitzt auf der Welle? Was liegt aussen über allem?',
  topfgelenk: 'Gehe von innen nach aussen: Welle, blaues Teil, Kreis, grünes Teil. Wo berühren sie sich?',
  metallfeder: 'Du schaust hier in Richtung der Achse. Innen Blau, aussen Grün. Was liegt dazwischen?',
  kegelhuelse: 'Suche die schrägen Linien. Dort klemmt es. Welches Teil liegt innen, welches aussen? Was zieht sie zusammen?',
  gelenkwelle: 'Gehe von links nach rechts: Anschluss, Gelenk, Welle, Gelenk, Anschluss. Links und rechts ist es gleich gebaut.',
  balg: 'Suche die Mitte: Was verbindet die zwei Hälften? Dann schau, wie die Teile auf den Wellen festgehalten werden.',
};

const fachwoerter = (i: number) => (p: { t: number }) => {
  const z = ACHT[i], a = z.a as A8, T = POS[z.a]!, id = `ku${38 + i}`, n = T.length;
  const and = T.map((_, j) => j).filter((j) => j !== p.t)[0], s = frage(id, p, n);
  return E([
    [START[a], () => B.nummeriert(a)],
    ...T.map(([name], j): [string, Bild] => [`<b>Nummer ${j + 1}.</b> ${TEIL[a][j][1]} Name: <b>${name}</b>.`, teilB(a, j)]),
    [`<b>Was stimmt für Nummer ${p.t + 1}?</b> Nummer ${p.t + 1} ist: ${T[p.t][0]}. Also: <b>${s.opts[s.a]}</b> «Es ${T[and][1]}» gehört zu Nummer ${and + 1}: ${T[and][0]}.`, teilB(a, p.t)],
    [`Prüfungsfrage 4.7.1 gleich mitlernen: ${g(z).kurz} Kürzel: <b>${code(z)}</b>.`, mitZeilen(g(z).schlussB, [code(z)], { resultat: true })],
  ]);
};

// ---------- ku32: Teil und Kupplung ----------
/** Zu TEILE (l471.ts): Bild, Stelle und Grund je Teil. Zahl = gleiches Teil wie in TEIL. */
const ORTE: Record<string, { a: Art; b?: Bild; t: (number | [Ort[], string])[]; verw: [string, Bild] }> = {
  Scheibenkupplung: { a: 'scheibe', t: [0, 1], verw: ['Nicht verwechseln mit der Schalenkupplung mit Kegelhülse. Dort gibt es keine Passfeder und keinen Zentrierring. Dort klemmt eine Hülse.', merk('kegelhuelse')] },
  Gummihülsenkupplung: { a: 'huelse', t: [0], verw: ['Nicht verwechseln mit den gehärteten Buchsen der Brechbolzenkupplung. Die sitzen auch um einen Bolzen, sind aber hart. Dort soll der Bolzen brechen.', ring(() => B.brechbolzen(), [307, 80, 16, 24], [333, 80, 16, 24])] },
  Bogenzahnkupplung: { a: 'bogenzahn', t: [0, 1, 2], verw: ['Nicht verwechseln mit der Topfgelenkkupplung. Sie erlaubt auch einen Winkel, überträgt aber mit Kugeln statt mit Zähnen.', merk('topfgelenk')] },
  Topfgelenkkupplung: { a: 'topfgelenk', t: [0, 1, 2, 3, 4], verw: ['Nicht verwechseln mit dem Kreuzgelenk. Es knickt auch ab, hat aber ein Zapfenkreuz und keine Kugeln.', merk('gelenkwelle')] },
  Metallfederkupplung: { a: 'metallfeder', t: [0], verw: ['Nicht verwechseln mit der Anpressfeder der Rutschkupplung. Sie drückt längs auf den Reibbelag. Die Metallfeder federt in Drehrichtung.', ring(() => B.rutsch(true), [338, 112, 38, 32])] },
  Metallbalgkupplung: { a: 'balg', t: [1], verw: ['Nicht verwechseln mit der Kegelhülse. Auch sie ist geschlitzt, aber sie reicht über <b>beide</b> Wellen. Hier hat jede Welle ihren eigenen Spannring.', merk('kegelhuelse')] },
  'Schalenkupplung mit Kegelhülse': { a: 'kegelhuelse', t: [0, 1], verw: ['Nicht verwechseln mit den Spannringen der Metallbalgkupplung. Dort hat jede Welle ihren eigenen Ring, und ein Balg verbindet die Hälften.', ring(kb('balg'), [247, 220, 20, 44], [393, 220, 20, 44])] },
  'Kreuzgelenk an Gelenkwelle': { a: 'gelenkwelle', t: [0, 1, 2, 3], verw: ['Nicht verwechseln mit der Topfgelenkkupplung. Dort nehmen Kugeln die Schale mit. Ein Zapfenkreuz gibt es nur beim Kreuzgelenk.', merk('topfgelenk')] },
  Rutschkupplung: { a: 'rutsch', b: () => B.rutsch(true), t: [
    [[[338, 112, 38, 32]], 'Die Feder presst die Beläge an. Mehr Vorspannung heisst mehr Reibung, also ein grösseres erlaubtes Drehmoment.'],
    [[[249, 100, 12, 34], [283, 100, 12, 34]], 'Braun ist der Reibbelag. Er liegt links und rechts am grünen Rad. Wird das Moment zu gross, rutscht das Rad hier durch.'],
    [[[266, 62, 20, 30]], 'Das grüne Rad ragt oben heraus. Dort liegt die Kette auf und nimmt das Moment ab.'],
  ], verw: ['Nicht verwechseln mit der Brechbolzenkupplung. Beide schützen vor Überlast. Dort bricht aber ein Bolzen, hier rutscht nur der Belag.', ring(() => B.brechbolzen(), [320, 80, 50, 16])] },
  Brechbolzenkupplung: { a: 'brechbolzen', b: () => B.brechbolzen(), t: [
    [[[320, 80, 52, 16]], 'Der Bolzen hat in der Mitte eine Kerbe. Das ist die schwächste Stelle. Dort bricht er bei Überlast.'],
    [[[307, 80, 16, 24], [333, 80, 16, 24]], 'Die zwei harten Ringe sitzen links und rechts der Trennstelle. Ihre Kanten schneiden den Bolzen wie eine Schere.'],
  ], verw: ['Nicht verwechseln mit der Gummihülsenkupplung. Auch dort steckt ein Bolzen in einem Ring. Der Ring ist aber aus Gummi, und der Bolzen bleibt ganz.', merk('huelse')] },
  Lamellenkupplung: { a: 'lamellen', b: () => B.lamellen({ text: true }), t: [
    [[[298, 66, 48, 15]], 'Die blauen Scheiben stehen aussen im Gehäuse an. Das Gehäuse nimmt sie mit. Daher «aussen».'],
    [[[294, 134, 44, 15]], 'Die grünen Scheiben sitzen innen auf der Nabe. Sie drehen mit der getriebenen Welle. Daher «innen».'],
  ], verw: ['Nicht verwechseln mit der Einscheibenkupplung. Sie hat nur <b>eine</b> Scheibe mit Belägen. Die Lamellenkupplung hat viele Scheiben abwechselnd.', merk('einscheiben')] },
};

/** Farbe und Zeichen: Kürzel der Reihe nach prüfen (ku33). */
const lea = (p: unknown) => { const t = ALLE.find((x) => x.id === 'ku33')!.text(p); const m = /<b>(.+) = (.+)<\/b>/.exec(t)!; return { z: ACHT.find((x) => x.name === m[1])!, c: m[2].split(', ') }; };

export const S471: SchrittMap = {
  // Bild → Kürzel
  ku4: (p) => { const z = ACHT[p.i]; return E([
    ['Drei Fragen der Reihe nach. a) Gibt etwas nach? b) Greifen Teile ineinander oder klemmen sie? c) Gibt es Gummi, Federn oder nur festes Metall?', kb(z.a)],
    ...drei(z, [R('ku4', p, 0), R('ku4', p, 1), R('ku4', p, 2)]),
    [g(z).falle, g(z).falleB],
  ]); },
  // Beschreibung → Kürzel
  ku27: (p) => { const z = ACHT[p.i], w = g(z).w; return E([
    ['Hier fehlt das Bild. Unterstreiche im Text die Wörter, die etwas über die Bauart, die Verbindung und den Werkstoff sagen.', tafel()],
    [`a) Bauart: ${w[0]} Also ${R('ku27', p, 0)}.`, tafel([z.bau], { spalte: 0 })],
    [`b) Kraftübertragung: ${w[1]} Also ${R('ku27', p, 1)}.`, tafel([z.bau, z.schluss], { spalte: 1 })],
    [`c) Besonderes: ${w[2]} Antwort: ${R('ku27', p, 2)}.`, tafel(code(z).split(', '), { spalte: 2 })],
    [`Kontrolle am Bild: ${g(z).kurz} Das ergibt <b>${code(z)}</b>.`, mitZeilen(g(z).schlussB, [code(z)], { resultat: true })],
    [g(z).falle, g(z).falleB],
  ]); },
  kk4: (p) => { const z = ACHT[p.i]; return E([
    ['Schreib zuerst auf, was die Buchstaben heissen. Dann entscheide in jeder Spalte einzeln. Aus der ersten und zweiten Spalte passt genau einer.', tafel()],
    ...drei(z, [R('kk4', p, 0), R('kk4', p, 1), R('kk4', p, 2)]),
    [`${g(z).falle} Ganze Lösung für das Prüfungsblatt: <b>${code(z)}</b>.`, g(z).falleB],
  ]); },
  // vier Kupplungen auf einmal
  ku31: (p) => E([
    ['Gehe bei jeder Kupplung gleich vor. 1. Gibt sie nach? 2. Greift sie ein oder klemmt sie? 3. Was ist mit Gummi, Federn, Metall?', tafel()],
    ...(p.x as number[]).map((i, n): [string, Bild] => {
      const z = ACHT[i], a = frage('ku31', p, n), f = a.opts.find((o, j) => j !== a.a && o.split(', ').length === code(z).split(', ').length) ?? a.opts[a.a ? 0 : 1];
      const x = code(z).split(', '), y = f.split(', '), ab = y.find((c) => !x.includes(c)), fehlt = x.find((c) => !y.includes(c));
      const warum: Record<string, string> = { S: z.bau === 'E' ? 'Zwischen den Wellen federt etwas.' : 'Die Wellen dürfen schief stehen.', D: z.bau === 'E' ? 'In Drehrichtung federt sie.' : 'Nichts darf kippen.', E: 'In Drehrichtung federt nichts.', F: 'Hier hält nur Reibung.', K: z.a === 'balg' ? 'Im Unterricht gilt hier F.' : 'Hier greifen Teile ineinander.', V: 'Hier dämpft nichts.', T: 'Gummi erträgt keine Hitze.' };
      return [`${'abcd'[n]}) <b>${z.name}:</b> ${g(z).kurz} Also ${R('ku31', p, n)}. Nicht ${f}${ab ? `, denn ${ab} stimmt nicht: ${warum[ab]}` : `, denn ${fehlt} fehlt: ${fehlt === 'T' ? 'Metall erträgt Hitze.' : 'Sie dämpft auch.'}`}`, mitZeilen(merk(z.a), [code(z)], { resultat: true })];
    }),
    ['Merkhilfe für alle acht: Nur die Kegelhülse hat K. Nur Metallfeder und Metallbalg haben V und T. Gummi hat nur V. Alle anderen haben nur T.', tafel(['K', 'V', 'T'])],
  ]),
  ku33: (p) => { const { z, c } = lea(p), a = frage('ku33', p, 0), j = a.a === 0 ? 1 : 0;
    const bau = c[0] === z.bau, sch = c[1] === z.schluss, L = c.slice(2).join(', '), Z = code(z).split(', ').slice(2).join(', ');
    const urteil = (gut: boolean, l: string, r: string) => (gut ? `Lea schreibt ${l}. Das stimmt.` : `Lea schreibt ${l}. Richtig ist ${r}. <b>Hier steckt der Fehler.</b>`);
    return E([
      [`Lea schreibt ${c.join(', ')}. Prüfe jeden Buchstaben einzeln. Rate nicht aus dem Gefühl.`, tafel(c)],
      [`Bauart: ${g(z).bau} ${urteil(bau, c[0], z.bau)}`, marke(g(z).bauB, 604, 36, bau)],
      [`Kraftübertragung: ${g(z).schluss} ${urteil(sch, c[1], z.schluss)}`, marke(g(z).schlussB, 604, 36, sch)],
      [`Besonderes: ${g(z).vt} ${urteil(L === Z, L, Z)}`, marke(g(z).vtB, 604, 36, L === Z)],
      [`Der Fehler heisst: <b>${a.opts[a.a]}</b>. Richtig ist ${code(z)}.`, tafel(code(z).split(', '), { rot: c.filter((x) => !code(z).split(', ').includes(x)) })],
      [`Naheliegend, aber nicht richtig: «${a.opts[j]}». ${a.why![j]}`, merk(z.a)],
    ]); },
  // Fachwort → Kupplung und Aufgabe
  ku32: (p) => { const G = TEILE[p.k], [name, fkt] = G.teile[p.t], o = ORTE[G.k], x = o.t[p.t];
    const [ort, grund] = typeof x === 'number' ? [[TEIL[o.a as A8][x][0]], TEIL[o.a as A8][x][1]] as [Ort[], string] : x;
    const b = o.b ?? kb(o.a);
    return E([
      ['Zerlege das Wort: Woraus ist das Teil? Welche Form hat es? Stell dir vor, wo so ein Teil sitzen könnte.', karte(name, ['a) In welcher Kupplung?', 'b) Was macht es?'])],
      [`a) «${name}» gehört zu: <b>${G.k}</b>. Im Bild ist die Stelle gelb.`, ring(b, ...ort)],
      [grund, mitZeilen(ring(b, ...ort), [name])],
      [`b) Aufgabe des Teils: <b>${fkt}</b>.`, mitZeilen(o.a in GRUND && o.a !== 'balg' ? ring(weg(o.a), ...ort) : ring(b, ...ort), [name], { resultat: true })],
      o.verw,
    ]); },
  // Kupplung erkennen, Teile finden, Kürzel
  ku46: (p) => { const z = ACHT[p.i], a = z.a as A8, T = POS[a]!, n = ACHT[p.f[0]];
    return E([
      [`Lass dich von den Nummern nicht ablenken. ${START[a]}`, () => B.nummeriert(a)],
      [`a) Merkmal: ${z.text} Name: ${R('ku46', p, 0)}.`, merk(a)],
      ...(p.t as number[]).map((t, k): [string, Bild] => [`${'bc'[k]}) Welches Teil «${T[t][1]}»? ${TEIL[a][t][1]} Das ist <b>Nummer ${t + 1}</b>: ${T[t][0]}.`, teilB(a, t)]),
      [`d) ${g(z).kurz} Antwort: ${R('ku46', p, 3)}.`, mitZeilen(g(z).schlussB, [code(z)], { resultat: true })],
      [`So sieht dagegen diese Bauart aus: <b>${n.name}</b>. ${n.text} Das zeigt das Aufgabenbild nicht.`, merk(n.a)],
    ]); },
  ...Object.fromEntries(ACHT.map((_, i) => [`ku${38 + i}`, fachwoerter(i)])),
};
