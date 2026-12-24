// Bild-Erklärungen Probeklausur «Wellen und Achsen» (wk1–wk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as MW from '../mw-lager/bilder';
import * as B from './bilder';
import { ART, GELENK, GELENKE, TELESKOP, ZWEI, kreisGelb } from './erklaerung-arten';
import { LESEN } from './erklaerung-grund';
import { baum, biegung, faser, feld, fluss, formen, kabel, kerbKasten, kurbeltrieb, laschen, merkmal, nocken, nr, nutOrt, passfeder, R1, schlauch, tragStuetz, wicklung, type Szene } from './erklaerung-bilder';

type Paar = [string, Bild];
const SZ: Szene[] = ['welle', 'fest', 'umlauf'], ART3 = ['Welle', 'feststehende Achse', 'umlaufende Achse'];
/** Gleiche Reihenfolge wie TEIL in klausur.ts: [Name, Art, Hinweis im Bauteil]. */
const TEIL: [string, number, string][] = [
  ['Kreissäge', 0, 'Der Motor sitzt an einem Ende, das Sägeblatt am anderen. Ohne dieses Teil steht das Blatt still.'],
  ['Kardanantrieb', 0, 'Vorne kommt das Drehmoment aus dem Getriebe, hinten geht es zur Hinterachse.'],
  ['Bohrmaschine', 0, 'Oben treibt der Motor, unten braucht der Bohrer das Drehmoment zum Schneiden.'],
  ['Velo-Vorderrad', 1, 'Am Vorderrad treibt nichts. Die Gabel klemmt das Teil fest, das Rad dreht auf Kugellagern.'],
  ['Möbelrolle', 1, 'Du schiebst das Möbel, kein Motor treibt. Der Stift sitzt fest im Halter, die Rolle dreht lose.'],
  ['Umlenkrolle', 1, 'Das Seil dreht die Rolle. Der Bolzen steckt fest im Gestell und trägt nur.'],
  ['Güterwagen', 2, 'Der Wagen wird gezogen. Die Räder sind aufgepresst, also dreht das Teil mit.'],
  ['Rollwagen', 2, 'Kein Antrieb. Räder und Teil sind fest verbunden und drehen zusammen.'],
];
/** Gleiche Reihenfolge wie AUSSAGEN in klausur.ts: [kurzer Bezug, wahr, Begründung, Bild]. */
const AUS: [string, boolean, string, () => Bild][] = [
  ['Welle: Torsion und Biegung.', true, 'Das Drehmoment verdreht sie. Räder und Riemen drücken quer und biegen sie.', () => biegung({ zonen: true, moment: true })],
  ['Die Achse überträgt ein Drehmoment, die Welle nicht.', false, 'Die Namen sind vertauscht. Das Drehmoment geht durch die Welle.', () => merkmal('welle', 'moment')],
  ['Alle Achsen stehen still.', false, 'Ein Gegenbeispiel genügt: Beim Güterwagen dreht die Achse mit den aufgepressten Rädern.', () => merkmal('umlauf', 'dreht')],
  ['Die feststehende Achse trägt mehr.', true, 'Die umlaufende Achse dreht unter der Last. Jede Randstelle kommt auf Zug und Druck, das ermüdet.', () => faser(2, true)],
  ['Gelenkbolzen: kurze Achse, Biegung und Abscherung.', true, 'Die Kräfte wirken quer. Zwischen den Teilen wollen sie den Bolzen abschneiden.', () => laschen(2)],
  ['Biegsame Welle: beide Drehrichtungen gleich stark.', false, 'Die äusserste Lage zieht sich nur in einer Richtung zu. In der anderen geht sie auf.', wicklung],
  ['Biegsame Welle: für kleine Drehmomente.', true, 'Dünne Drähte lassen sich leicht biegen, aber auch leicht verdrehen.', schlauch],
  ['Der Teil im Lager heisst Zapfen.', true, 'Am Wellenende ist es ein Stirnzapfen, mitten in der Welle ein Halszapfen.', () => feld(() => B.zapfenWelle(), [24, 86, 98, 48], [376, 86, 118, 48])],
  ['Die Hohlwelle ist immer viel schwächer.', false, 'In der Mitte ist die Spannung klein. Fehlt dieser Teil, verliert die Welle nur wenig Festigkeit.', () => () => B.spannungsVerlauf()],
];
const FALL = ['Fall I: statisch', 'Fall II: dynamisch schwellend', 'Fall III: dynamisch wechselnd'];
const FTEXT = ['Die Kraft bleibt gleich gross.', 'Die Kraft schwankt zwischen 0 und einem Höchstwert.', 'Die Kraft wechselt zwischen Plus und Minus.'];
const FBSP: [string, string, () => Bild][] = [
  ['Säule unter einem Dach', 'Das Dach ist immer gleich schwer.', () => () => B.lastfall(1)],
  ['feststehende Achse am Velo-Vorderrad', 'Sie dreht nicht. Die Last kommt und geht, immer von der gleichen Seite.', () => merkmal('fest', 'dreht')],
  ['umlaufende Achse am Güterwagen', 'Sie dreht unter der Last. Jede Stelle wird abwechselnd gezogen und gedrückt.', () => faser(2, true)],
];
const ABCD = 'ABCD';
/** Gleiche Reihenfolge wie BEDARF in klausur.ts. */
const BED: [string, string, string, () => Bild][] = [
  ['Kurbelwelle', 'Aus Hub wird Drehung', 'Der Kolben schiebt das Pleuel, das Pleuel dreht den versetzten Zapfen.', () => kurbeltrieb({ hub: true, dreh: true, zapfen: true })],
  ['Nockenwelle', 'Ventile steuern', 'Zeigt die Spitze der Nocke zum Ventil, geht es auf.', () => nocken()],
  ['Gelenkwelle', 'Wellen fluchten nicht und verschieben sich', 'Gelenke gleichen den Winkel aus, das Schiebestück die Länge.', () => GELENKE()],
  ['Biegsame Welle', 'beweglicher Schlauch', 'Sie lässt sich biegen, während sie dreht.', schlauch],
  ['Hohlwelle', 'leicht und fast gleich fest', 'Der Rand trägt am meisten. Die Mitte kann man weglassen.', kabel],
];
const FORM: [string, string, string][] = [
  ['Zylindrischer Zapfen', 'Er soll dauernd drehen. Überall gleich dick liegt er gut im Gleitlager an.', 'Der Kegelzapfen würde klemmen.'],
  ['Kegelzapfen', 'Die Nabe soll festsitzen und genau in der Mitte. Der Kegel zentriert und klemmt.', 'Der zylindrische Zapfen zentriert nicht von selbst.'],
  ['Kugelzapfen', 'Es soll in alle Richtungen schwenken. Das kann nur eine Kugel.', 'Der zylindrische Zapfen dreht nur um eine Achse.'],
];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  wk1: (p) => E([
    ['Stelle bei jedem Beispiel dieselben zwei Fragen in dieser Reihenfolge.', baum()],
    ...(p.i as number[]).map((i, n): Paar => [`${'abc'[n]}) ${TEIL[i][0]}: ${TEIL[i][2]} Das ist eine <b>${ART3[TEIL[i][1]]}</b>.`, n % 2 ? merkmal(SZ[TEIL[i][1]], TEIL[i][1] ? 'dreht' : 'moment') : baum({ weg: SZ[TEIL[i][1]] })]),
    ['Häufiger Fehler: «Es dreht, also ist es eine Welle.» Drehen allein genügt nicht. Es muss ein Drehmoment weitergehen.', merkmal('umlauf', 'moment')],
  ]),
  wk2: (p) => E([
    ['Lies jede Aussage genau. Achte auf Wörter wie «alle», «immer» und auf vertauschte Begriffe.', baum()],
    ...(p.i as number[]).map((i, n): Paar => [`${'abcd'[n]}) «${AUS[i][0]}» <b>${AUS[i][1] ? 'Richtig' : 'Falsch'}.</b> ${AUS[i][2]}`, AUS[i][3]()]),
    ['Kontrolle: Suche zu jeder Antwort «falsch» ein Gegenbeispiel. Findest du keines, lies die Aussage nochmals.', baum()],
  ]),
  wk3: (p) => { const f = p.f as 0 | 1 | 2, g = (f + 1) as 1 | 2 | 3; return E([
    ['Verfolge die Kurve von links nach rechts. Achte darauf, was sie an der Nulllinie macht.', () => B.lastfall(g)],
    ...LESEN[g],
    [`a) <b>${FALL[f]}</b>. b) <b>${FTEXT[f]}</b>`, () => B.dreiLastfaelle([1, 2, 3], { namen: true })],
    [`c) Beispiel: <b>${FBSP[f][0]}</b>. ${FBSP[f][1]}`, FBSP[f][2]()],
    [`Nicht verwechseln: ${FBSP[f === 1 ? 2 : 1][0]} gehört zu ${FALL[f === 1 ? 2 : 1]}. ${FBSP[f === 1 ? 2 : 1][1]}`, FBSP[f === 1 ? 2 : 1][2]()],
  ]); },
  wk4: (p) => { const r = p.r as B.Kerbe[], b: Bild = () => B.kerben(r), i = (k: B.Kerbe) => r.indexOf(k); return E([
    [`Schau zuerst, welche Welle keine Kerbe hat. Das ist ${ABCD[i('glatt')]}. Sie dient als Vergleich.`, kerbKasten(b, i('glatt'))],
    ['In der glatten Welle laufen die Kraftlinien gerade und gleichmässig.', fluss('glatt', { wort: 'ohne Kerbe' })],
    [`a) Der feine Anriss hat die schärfste Spitze. Am ehesten bricht <b>${ABCD[i('riss')]}</b>.`, kerbKasten(b, i('riss'))],
    [`b) Von den gekerbten Wellen lenkt die Rundung am sanftesten um. Kleinste Kerbwirkung: <b>${ABCD[i('rund')]}</b>. ${ABCD[i('glatt')]} zählt hier nicht, weil sie gar keine Kerbe hat.`, kerbKasten(b, i('rund'))],
    ['c) An der Kerbe ist weniger Platz. <b>Sie drängen sich zusammen, die Spannung steigt.</b>', fluss('scharf', { spitze: true, wort: 'hier liegen die Linien eng' })],
    ['Auseinander laufen sie nicht. Durch die Luft in der Kerbe kann keine Kraft fliessen, also müssen alle Linien durch den Rest.', fluss('rund', { wort: 'sanft umgelenkt, aber auch enger' })],
  ]); },
  wk5: () => E([
    ['Axial heisst längs der Welle. Gesucht sind Teile, die quer im Weg stehen, damit nichts längs rutscht.', () => MW.axialFest()],
    ['Hier siehst du alle drei Mittel: 1 Wellenschulter, 2 Distanzhülse, 3 Nutmutter. Jedes Teil stützt sich am nächsten ab.', nr(() => MW.axialFest(), 1, 2, 3)],
    ['a) Richtig ist die Reihe <b>Wellenschulter, Distanzhülse, Nutmutter</b>.', nr(() => MW.axialFest(), 1, 2, 3)],
    ['Reihen mit Passfeder sind falsch. Die Passfeder nimmt die Nabe beim Drehen mit. Längs rutscht sie weiter.', passfeder()],
    ['b) Der Sicherungsring braucht eine schmale Nut mit scharfen Ecken. Sie wirkt als Kerbe.', fluss('scharf', { spitze: true, wort: 'Nut = Kerbe' })],
    ['Am Wellenende ist das Biegemoment fast 0. <b>Die Nut ist eine scharfe Kerbe. Dort ist die Welle kaum belastet.</b>', nutOrt({ verlauf: true, nut: ['ende'], urteil: true })],
    ['In der Mitte käme die Kerbe zur grössten Spannung dazu. Um Platz oder Öl geht es nicht.', nutOrt({ verlauf: true, nut: ['mitte'], urteil: true })],
  ]),
  wk6: (p) => { const n = p.n as 0 | 1, f = p.f as number, b: Bild = () => B.zapfenWelle(); return E([
    ['Drei Fragen zu drei Merkmalen: a) Lage auf der Welle, b) Richtung der Kraft, c) Form.', b],
    [n ? 'a) Zapfen 2 sitzt im Lager. Die Welle geht links und rechts weiter. Er liegt dazwischen wie ein Hals: <b>Halszapfen</b>.' : 'a) Zapfen 1 sitzt im Lager. Links davon hört die Welle auf. Das Ende heisst Stirn: <b>Stirnzapfen</b>.', feld(nr(b, n + 1), n ? [376, 86, 118, 48] : [24, 86, 98, 48])],
    ['b) Quer zur Welle heisst radial. Der Zapfen trägt die Last: <b>Tragzapfen</b>.', tragStuetz({ kraft: true, an: 0, namen: true })],
    ['Der Stützzapfen passt nicht zu b). Bei ihm wirkt die Kraft längs, zum Beispiel bei einer stehenden Welle.', tragStuetz({ kraft: true, an: 1, namen: true })],
    [`c) ${FORM[f][1]} Du wählst: <b>${FORM[f][0]}</b>. ${FORM[f][2]}`, formen({ an: f, namen: true })],
  ]); },
  wk7: (p) => { const L = p.i as number[]; return E([
    ['Unterstreiche in jeder Aufgabe das Tätigkeitswort. Es sagt, was die Welle besonders können muss.', () => B.szene('welle')],
    ...L.map((i, n): Paar => [`${'abc'[n]}) Stichwort: ${BED[i][1]}. Das ist die <b>${BED[i][0].replace('Biegsame', 'biegsame')}</b>. ${BED[i][2]}`, BED[i][3]()]),
    L.includes(0) || L.includes(1) ? ['Nicht verwechseln: Die Kurbelwelle bewegt sich mit den Kolben. Die Nockenwelle öffnet nur die Ventile.', L.includes(1) ? kurbeltrieb({ hub: true, dreh: true }) : nocken()]
      : ['Nicht verwechseln: Die Gelenkwelle knickt nur an ihren Gelenken und überträgt grosse Drehmomente. Die biegsame Welle biegt sich überall, aber nur für kleine.', ART.Gelenkwelle.b()],
  ]); },
  wk8: () => E([
    ['Die Hinterachse federt auf und ab, das Getriebe bleibt. Frage: Was ändert sich zwischen den beiden Gelenken?', GELENK],
    ['Zwei Stellungen übereinander zeigen es: Der Winkel ändert sich, und L₁ ist nicht gleich lang wie L₂.', ZWEI],
    ['a) Die Gelenke können knicken: <b>Sie gleichen den Winkel zwischen den Wellen aus.</b> Die Länge ändern sie nicht.', GELENKE()],
    ['Die Länge gleicht nur das Schiebestück aus. Es gleitet ineinander und auseinander.', TELESKOP()],
    ['b) Fehlt es, ist die Welle ein starrer Stab. <b>Die Länge passt nicht mehr. Grosse Axialkräfte drücken auf Lager und Gelenke.</b>', ZWEI],
    ['Leer drehen würde die Welle nicht. Das Drehmoment geht weiter durch. Das Problem ist nur die Länge.', GELENKE()],
  ]),
  wk9: (p) => { const m = (x: number) => (Math.PI / 4) * x ** 2 * p.L * 7.85e-6, dm = (x: number) => fmt(x / 100, 2), q: Bild = () => B.querschnitte({ D: `D = ${p.D}`, d: `d = ${p.d}` }), pr = fmt((p.d / p.D) ** 2 * 100, 0), a = fmt(m(p.D), 2), b = fmt(m(p.d), 2); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}, ρ = 7,85 kg/dm³`, 'Masse der Vollwelle, Ersparnis, Begründung'), q],
    ['Masse ist Volumen mal Dichte. Das Volumen ist Kreisfläche mal Länge. Die Bohrung nimmt einen Zylinder mit dem Durchmesser d weg.', kreisGelb(q, 450, 44)],
    [`Die Dichte steht in kg/dm³. Darum alles in dm: D = ${dm(p.D)} dm, d = ${dm(p.d)} dm, L = ${dm(p.L)} dm.`, mitZeilen(q, ['100 mm = 1 dm', `D = ${dm(p.D)} dm · d = ${dm(p.d)} dm · L = ${dm(p.L)} dm`])],
    [`a) ${eq(`m = π · (${dm(p.D)} dm)² : 4 · ${dm(p.L)} dm · 7,85 kg/dm³ = <b>${a} kg</b>`)}`, mitZeilen(kreisGelb(q, 170, 80), [`m = π · (${dm(p.D)} dm)² : 4 · ${dm(p.L)} dm · 7,85 kg/dm³`, `m = ${a} kg`], R1)],
    [`b) Gleich mit d: ${eq(`m = π · (${dm(p.d)} dm)² : 4 · ${dm(p.L)} dm · 7,85 kg/dm³ = <b>${b} kg</b>`)}`, mitZeilen(kreisGelb(q, 450, 44), [`m = π · (${dm(p.d)} dm)² : 4 · ${dm(p.L)} dm · 7,85 kg/dm³`, `m = ${b} kg`], R1)],
    [`Kontrolle: Die Ersparnis ist d² : D² = ${p.d}² : ${p.D}² = ${pr} %. ${pr} % von ${a} kg sind ${fmt((+pr / 100) * +m(p.D).toFixed(2), 2)} kg. Das passt zu b).`, mitZeilen(q, [`${pr} % von ${a} kg = ${fmt((+pr / 100) * +m(p.D).toFixed(2), 2)} kg`])],
    ['c) Schau das Spannungsbild an. <b>Die Spannung ist aussen am grössten. Innen trägt der Werkstoff wenig.</b> Der Rand ist bei der Hohlwelle noch da.', () => B.spannungsVerlauf()],
  ]); },
  wk10: () => { const b: Bild = () => B.kurbelwelle(); return E([
    ['Suche zuerst die Drehachse: die lange Strichpunktlinie unten. Teile darauf drehen am Ort. Teile daneben kreisen.', b],
    ['a) Das Pleuel braucht einen Zapfen, der kreist. Sonst bewegt sich der Kolben nicht. Das ist <b>Nummer 3</b>, der Kurbelzapfen.', nr(feld(b, [142, 54, 110, 40]), 3)],
    ['b) Im Gehäuselager darf nichts kreisen. Der Zapfen muss auf der Drehachse liegen: <b>Nummer 1</b>, der Kurbelwellenzapfen.', nr(feld(b, [18, 120, 112, 40]), 1)],
    ['Nummer 2 ist die Wange. Sie verbindet nur die beiden Zapfen.', nr(feld(b, [118, 54, 34, 122]), 2)],
    ['c) Im Motor drückt das Gas auf den Kolben. Der Kolben treibt die Welle: <b>Sie macht aus der Hubbewegung eine Drehbewegung.</b>', kurbeltrieb({ hub: true, dreh: true, zapfen: true })],
    ['Umgekehrt läuft es im Kolbenverdichter: Dort treibt ein Motor die Welle, und sie bewegt den Kolben.', kurbeltrieb({ hub: true, dreh: true })],
  ]); },
};
