// Bild-Erklärung: Schaltkupplungen (Klauen, Einscheiben, Lamellen, Bauarten der kraftschlüssigen).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { E, mitZeilen, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { Schalt } from './bilder';
import { frage, R } from './erklaerung-471';
import { ROT, fluss, marke, merk, pfeil, ring, wort, type Ort } from './erklaerung-bilder';

type Paar = [string, Bild];
const falsch = (a: ChoiceAsk) => a.opts[a.a === 0 ? 1 : 0];

// ---------- Einscheibenkupplung: Stelle und Erkennungsgrund je Element ----------
export const ELEMENT: [Ort, string][] = [
  [[122, 185, 68, 38], 'Links ist der Motor. Aus dem Motor kommt die Welle, die von den Kolben gedreht wird.'],
  [[211, 100, 28, 66], 'Die grosse Scheibe ist fest an der Motorwelle. Sie ist schwer und hält den Motor in Schwung.'],
  [[243, 83, 19, 38], 'Braun ist das Reibmaterial. Es sitzt links und rechts auf der dünnen Scheibe.'],
  [[250, 126, 24, 52], 'Die dünne grüne Scheibe trägt die Beläge. Ihre Nabe sitzt auf der Getriebewelle.'],
  [[267, 84, 19, 40], 'Das gelbe Teil liegt rechts am Belag. Es <b>drückt</b> die Scheibe gegen das Schwungrad.'],
  [[328, 108, 52, 58], 'Das orange Teil steht schräg wie ein flacher Teller. Es federt und macht die Anpresskraft.'],
  [[490, 185, 106, 30], 'Rechts ist das Getriebe. Diese Welle bringt das Moment ins Getriebe hinein.'],
  [[432, 277, 50, 74], 'Der Hebel steht unten rechts am Lager. Er drückt auf die Mitte der Feder und <b>rückt aus</b>.'],
];
export const element = (i: number): Bild => ring(() => B.einscheiben({ nummern: true }), ELEMENT[i][0]);
const EIN_WEG = fluss(() => B.einscheiben(), [[80, 185], [200, 185], [211, 100], [243, 84], [252, 150], [262, 185], [560, 185]]);
const zu = pfeil(ring(() => B.einscheiben(), [243, 83, 19, 38]), 'F', [345, 82, 284, 82], [345, 288, 284, 288]);
const auf = ring(pfeil(() => B.einscheiben({ offen: true }), 'F', [520, 205, 378, 205]), [235, 82, 9, 46], [264, 82, 9, 46]);

// ---------- Lamellenkupplung ----------
const lt: Bild = () => B.lamellen({ text: true });
const GEH: Ort = [300, 53, 130, 16], AUS: Ort = [298, 66, 48, 15], INN: Ort = [294, 134, 44, 15];
export const LAM_WEG = fluss(lt, [[70, 185], [170, 185], [170, 150], [196, 130], [196, 53], [266, 53], [266, 100], [276, 100], [276, 150], [420, 150], [420, 185], [570, 185]]);
type SA = Exclude<Schalt, 'keine'>;
export const QUELLE: Record<SA, { ort: Ort[]; seh: string; merk: string; farbe: string; pf: [number, number, number, number][] }> = {
  mechanisch: { ort: [[378, 112, 48, 34], [498, 140, 34, 26]], farbe: 'orange Hebel und eine Muffe auf der Welle', seh: 'Die Muffe wird nach links geschoben. Sie kippt die Hebel. Die Hebel drücken auf die Lamellen.', merk: 'Man spürt am Hebel, wie stark man drückt. Aber: Hebel haben Spiel, und jemand muss dort stehen.', pf: [[402, 100, 345, 100]] },
  hydraulisch: { ort: [[215, 100, 14, 38]], farbe: 'eine orange Fläche mit Zuleitung durch die Welle', seh: 'Orange ist Drucköl. Es kommt durch die Welle und schiebt den grauen Ringkolben gegen die Lamellen.', merk: 'Öl unter Druck gibt auf kleiner Fläche viel Kraft. Darum baut sie klein und überträgt viel.', pf: [[212, 82, 262, 82]] },
  elektrisch: { ort: [[236, 93, 22, 22]], farbe: 'eine kupferfarbene Fläche', seh: 'Kupfer ist die Magnetspule. Fliesst Strom, zieht sie die Ankerscheibe rechts an. Die Lamellen liegen dazwischen.', merk: 'Strom schaltet schnell und genau. Ein Kabel reicht, darum geht es auch aus der Ferne.', pf: [[400, 82, 346, 82]] },
};
export const quelle = (a: SA): Bild => ring(() => B.lamellen({ schalt: a }), ...QUELLE[a].ort);
export const druck = (a: SA): Bild => pfeil(quelle(a), 'F', ...QUELLE[a].pf);

// ---------- Klauen ----------
const klauen = (z: boolean): Bild => () => B.klauen(z);
const bruch: Bild = wort(pfeil(klauen(false), 'V', [240, 60, 240, 118]), 320, 40, 'links dreht, rechts steht', ROT);

// ---------- Bauarten ----------
const REIB: { k: B.Reib; ort: Ort[]; seh: string; n: string }[] = [
  { k: 'kegel', ort: [[265, 58, 76, 20], [265, 262, 76, 20]], seh: 'Die schwarzen Reibflächen stehen schräg, wie zwei Trichter. Schiebt man die Muffe, stecken sie ineinander.', n: 'Die Scheibenkupplung hätte gerade, senkrechte Reibflächen und Federn.' },
  { k: 'backen', ort: [[249, 83, 34, 48], [249, 237, 34, 48]], seh: 'Zwei Backen sitzen an Hebeln. Die Hebel drücken sie nach <b>aussen</b> an die Trommel, wie bei einer Trommelbremse.', n: 'Die Kegelkupplung hätte schräge Reibflächen. Hier gibt es dafür Hebel und eine Trommel.' },
  { k: 'scheibe', ort: [[246, 77, 20, 46], [246, 243, 20, 46]], seh: 'Eine senkrechte Reibscheibe steht im Gehäuse. Federn (Zickzack) pressen sie an.', n: 'Die Kegelkupplung hätte schräge Reibflächen. Hier stehen sie senkrecht.' },
];

// ---------- Bericht ku28 ----------
const BER: [string, Bild][] = [
  ['woraus die ganze Kupplung besteht', lt], ['wie das Moment übertragen wird', LAM_WEG], ['welche Lamellen es gibt', ring(lt, AUS, INN)], ['wer die erste Sorte mitnimmt', ring(lt, GEH, AUS)],
  ['wer die zweite Sorte mitnimmt', ring(lt, INN)], ['was beim Einschalten passiert', druck('hydraulisch')], ['was der Druck bewirkt', ring(lt, [298, 100, 46, 30])], ['womit man den Druck erzeugt', quelle('elektrisch')],
];

const teileSchritt = (id: string, p: unknown, i: number, t: number, k: string): Paar => [`${k} ${ELEMENT[t][1]} Name: ${R(id, p, i)}.`, element(t)];

export const SCHALT: SchrittMap = {
  ku9: (p) => { const z = p.zu as boolean; return E([
    ['Die blauen und die grünen Klauen sind Zähne an den Stirnseiten. Schau, ob sie sich in der Mitte treffen.', klauen(z)],
    [z ? `a) Die grünen Klauen stecken in den Lücken der blauen. Dreht Blau, muss Grün mit. Zustand: ${R('ku9', p, 0)}.` : `a) Zwischen den Klauen ist Luft. Blau kann drehen, Grün bleibt stehen. Zustand: ${R('ku9', p, 0)}.`, ring(klauen(z), z ? [307, 165, 30, 96] : [330, 165, 24, 96])],
    [`b) Stell dir vor, links dreht es und rechts steht es. Die Klauen treffen dann nicht die Lücken, sie schlagen aufeinander. Darum schalten: ${R('ku9', p, 1)}.`, bruch],
    [`c) Die Klauen liegen fest aneinander an. Es gibt keine Reibfläche, die rutschen kann. Vorteil: ${R('ku9', p, 2)}.`, merk('klauen')],
    [`d) Im Getriebe kann man zuerst die Drehzahlen angleichen, dann einrücken. Einsatz: ${R('ku9', p, 3)}.`, wort(klauen(true), 320, 40, 'gleiche Drehzahl: passt', C.M)],
    ['Das Auto anfahren geht so nicht. Der Motor dreht, die Räder stehen. Dafür braucht es Reibbeläge, die kurz rutschen dürfen.', merk('einscheiben')],
  ]); },
  ku10: (p) => E([
    ['Lies den Schnitt von links nach rechts: Motor, dann die Teile, die mit dem Motor drehen, dann das Getriebe. Achte auf die Farben.', () => B.einscheiben({ nummern: true })],
    ...(p.a as number[]).map((t, i) => teileSchritt('ku10', p, i, t, `${'abc'[i]}) <b>Teil ${t + 1}.</b>`)),
    ['Kontrolle mit dem Weg des Moments: Kurbelwelle, Schwungrad, Beläge, Kupplungsscheibe, Getriebeantriebswelle. Die Feder und die Gabel liegen nicht auf dem Weg. Sie drücken nur.', EIN_WEG],
  ]),
  ku36: (p) => E([
    ['Acht Namen sind viel. Teile sie auf: links der Motor, in der Mitte das Reiben, rechts das Schalten und das Getriebe.', () => B.einscheiben({ nummern: true })],
    ...ELEMENT.map((_, t) => teileSchritt('ku36', p, t, t, `<b>Element ${t + 1}.</b>`)),
    ['Merkhilfe: 3, 4 und 5 beginnen alle mit «Kupplungs-»: Beläge, Scheibe, Druckplatte. 1 und 7 sind die zwei Wellen: Kurbelwelle vom Motor, Getriebeantriebswelle zum Getriebe.', EIN_WEG],
  ]),
  ku11: (p) => { const o = p.offen as boolean; return E([
    ['Schau ganz genau auf die braunen Beläge. Berühren sie links das Schwungrad und rechts die Druckplatte?', () => B.einscheiben({ offen: o })],
    o ? ['Links und rechts der Beläge ist ein Spalt. Die Scheibe berührt nichts mehr.', ring(() => B.einscheiben({ offen: true }), [235, 82, 9, 46], [264, 82, 9, 46])]
      : ['Links und rechts der Beläge ist kein Spalt. Die Scheibe ist eingeklemmt.', ring(() => B.einscheiben(), [243, 83, 19, 38])],
    o ? [`a) Die Gabel drückt auf die Mitte der Feder. Die Feder kippt am Deckel wie eine Wippe. Aussen geht sie nach rechts: ${R('ku11', p, 0)}.`, auf]
      : [`a) Niemand drückt auf die Mitte. Aussen drückt die gespannte Feder nach links: ${R('ku11', p, 0)}.`, zu],
    o ? [`b) Ohne Anpresskraft gibt es keine Reibung. Das Motormoment ${R('ku11', p, 1)}.`, wort(auf, 150, 340, 'keine Reibung', ROT)]
      : [`b) Anpresskraft macht Reibung. Die Reibung nimmt die Scheibe mit. Das Motormoment ${R('ku11', p, 1)}.`, EIN_WEG],
    [`Merke: Ohne Fuss ist die Kupplung <b>zu</b>. Das Pedal öffnet sie. ${o ? 'So sieht sie mit losgelassenem Pedal aus.' : 'So sieht sie mit getretenem Pedal aus.'}`, o ? zu : auf],
  ]); },
  ku12: (p) => E([
    ['Beginne links bei der Antriebswelle. Gehe nur über Teile, die sich berühren. Blau dreht mit dem Motor, Grün mit dem Abtrieb.', lt],
    [`(1) Auf der Antriebswelle sitzt fest das grosse blaue Teil. Es umschliesst alles: ${R('ku12', p, 0)}.`, ring(lt, GEH)],
    [`(2) In seinen Nuten stecken aussen die blauen Scheiben. Sie drehen mit: ${R('ku12', p, 1)}.`, ring(lt, AUS)],
    [`(3) Zwischen Blau und Grün wirkt die Reibung. Sie nimmt die grünen Scheiben mit: ${R('ku12', p, 2)}. Sie sitzen innen auf der Nabe.`, ring(lt, INN)],
    ['Der ganze Weg. Die Druckplatte gehört nicht dazu: Sie presst nur zusammen, durch sie geht kein Moment.', LAM_WEG],
    [`Einsatz: Reibung lässt sich im Betrieb schalten, und viele Scheiben brauchen wenig Platz. Das passt ${R('ku12', p, 3)}. Im Velo braucht es einen Freilauf.`, merk('lamellen')],
  ]),
  ku13: (p) => { const a = p.a as SA, q = QUELLE[a], n = (['mechanisch', 'hydraulisch', 'elektrisch'] as SA[]).find((x) => x !== a)!; return E([
    ['Ohne Druck gibt es keine Reibung. Suche das Teil, das die Lamellen zusammenpresst. Die Farben helfen.', () => B.lamellen({ schalt: a })],
    [`Im Bild siehst du ${q.farbe}. ${q.seh}`, quelle(a)],
    [`a) Funktionsweise: ${R('ku13', p, 0)} Die Kupplung ist <b>${a}</b> geschaltet.`, druck(a)],
    [`b) ${q.merk} Merkmal: ${R('ku13', p, 1)}.`, mitZeilen(druck(a), [`${a} geschaltet`], { resultat: true })],
    [`Zum Vergleich <b>${n}</b>: Dort siehst du ${QUELLE[n].farbe}. Das fehlt im Aufgabenbild.`, quelle(n)],
  ]); },
  ku15: (p) => E([
    ['Rutschen heisst: Die Reibung ist zu klein. Suche alles, was die Reibung oder ihren Hebelarm grösser macht.', () => B.lamellen({ n: 2 })],
    ['Die Formel sagt es: M = µ · F_N · r_m · z. Mehr Anpresskraft F_N presst stärker. Mehr Lamellen geben mehr Reibflächen z.', mitZeilen(ring(() => B.lamellen({ n: 2 }), [284, 100, 34, 48]), ['M = µ · F_N · r_m · z'])],
    [`a) Beides steht in der Formel: ${R('ku15', p, 0)}. Dieses Bild hat mehr Lamellen.`, mitZeilen(ring(() => B.lamellen({ n: 4 }), [312, 100, 60, 48]), ['mehr Lamellen: z grösser'])],
    [`b) Auch r_m steht in der Formel. Er ist der Hebelarm der Reibkraft. Darum hilft ${R('ku15', p, 1)}.`, wort(pfeil(() => B.lamellen({ n: 2 }), 'L', [284, 185, 284, 100]), 294, 181, 'r_m', C.L, 'start')],
    ['Breitere Reibflächen helfen nicht. Die gleiche Kraft verteilt sich nur auf mehr Fläche. Die Fläche steht nicht in der Formel. Öl hilft auch nicht: Es macht µ kleiner.', marke(() => B.lamellen({ n: 2 }), 612, 26, false)],
  ]),
  ku28: (p) => { const L = (i: number) => 'ABCDEFGH'[(p.x as number[]).indexOf(i)], reihe = (n: number) => BER.map((_, i) => (i < n ? L(i) : '_')).join(' '); return E([
    ['Ein Bericht geht vom Ganzen zum Einzelnen: erst der Aufbau, dann die Funktion. Suche zuerst den Satz, der allein stehen kann.', lt],
    [`a) Der erste Satz sagt, ${BER[0][0]}. Er braucht keinen Satz davor. Das ist ${R('ku28', p, 0)}. Danach folgt ${L(1)}: ${BER[1][0]}.`, mitZeilen(BER[1][1], [reihe(2)])],
    [`b) Satz ${L(2)} nennt zwei Sorten. «Die erste Sorte» muss gleich danach kommen. Das ist ${R('ku28', p, 1)}. Dann folgt ${L(4)} mit der zweiten Sorte.`, mitZeilen(BER[3][1], [reihe(5)])],
    [`c) Satz ${L(5)} spricht vom Zusammenpressen. «Durch diesen Druck» zeigt genau darauf zurück. Es folgt ${R('ku28', p, 2)}.`, mitZeilen(BER[5][1], [reihe(7)])],
    [`Am Schluss steht ${L(7)}: ${BER[7][0]}. «Anpresskraft» versteht man erst, wenn der Druck erklärt ist. Darum kommt dieser Satz nicht früher.`, mitZeilen(BER[7][1], [reihe(8)], { resultat: true })],
  ]); },
  ku34: (p) => { const r = REIB[p.k]; return E([
    [`${r.k === 'backen' ? 'Gefärbt' : 'Schwarz'} sind die Teile, die reiben. Blaue Pfeile zeigen Bewegung. Achte auf die Reibflächen: schräg, gerade oder an einer Trommel?`, () => B.reibschema(r.k)],
    [r.seh, ring(() => B.reibschema(r.k), ...r.ort)],
    [`a) Das ist die ${R('ku34', p, 0)}. ${r.n}`, mitZeilen(ring(() => B.reibschema(r.k), ...r.ort), [strip(R('ku34', p, 0))], { resultat: true })],
    [`b) Nichts greift ineinander. Glatte Flächen liegen aufeinander. Das Moment geht ${R('ku34', p, 1)}.`, mitZeilen(ring(() => B.reibschema(r.k), ...r.ort), ['Kraftschluss = Reibung'])],
    [`c) Reibflächen dürfen beim Einschalten kurz rutschen. Die Drehzahlen gleichen sich an. Darum schaltet man ${R('ku34', p, 2)}. «Nur im Stillstand» gilt für Klauen.`, merk('klauen')],
  ]); },
  ku35: (p) => E([
    ['Zwischen den Klauen ist Luft. Überlege: Was muss sich bewegen, damit sie ineinandergreifen?', klauen(false)],
    [`a) Die grüne Hälfte muss nach links rutschen, längs auf ihrer Welle. Also ${R('ku35', p, 0)}. Wären beide fest, blieben die Klauen für immer getrennt.`, wort(pfeil(ring(klauen(false), [432, 165, 66, 98]), 'L', [430, 50, 350, 50]), 500, 57, 'verschieben', C.L)],
    ['So sieht sie eingekuppelt aus. Klaue steckt in Lücke. Das ist Formschluss.', ring(klauen(true), [307, 165, 30, 96])],
    [`b) Die Klauen treffen die Lücken nur, wenn beide Hälften stehen oder gleich schnell drehen. Geschaltet wird ${R('ku35', p, 1)}. Unter Last schalten geht nur mit Reibung.`, bruch],
    [`c) Es passen Maschinen, die man im Stillstand zuschaltet. Im Unterricht: ${R('ku35', p, 2)}.`, wort(klauen(true), 320, 40, 'im Stillstand einrücken', C.M)],
    ['Das Auto unter Last anfahren passt nicht. Dort dreht nur eine Seite. Dafür nimmt man die Einscheibenkupplung mit Reibbelägen.', merk('einscheiben')],
  ]),
  // Klausur 5, 6, 9
  kk5: (p) => E([
    ['Zwei Wörter entscheiden: «formschlüssig» in a) und «kraftschlüssig» in b). Übersetze sie zuerst.', klauen(false)],
    ['Formschlüssig heisst: Teile greifen ineinander. Hier sind es die Klauen. Sie müssen genau in die Lücken der anderen Hälfte treffen.', ring(klauen(true), [307, 165, 30, 96])],
    [`a) Das klappt nur, wenn beide Hälften stehen oder gleich schnell drehen: ${R('kk5', p, 0)}. Unter Last würden die Klauen aufeinander schlagen.`, bruch],
    [`b) Kraftschlüssig heisst: Glatte Flächen haften aneinander. Das Moment geht ${strip(R('kk5', p, 1), true)} Ohne Anpressen gibt es keine Reibung.`, pfeil(ring(() => B.reibschema('scheibe'), ...REIB[2].ort), 'F', [330, 26, 262, 26])],
    ['Für volle Punkte ergänzen: Kraftschlüssige Kupplungen schaltet man auch im Betrieb. Bauarten: Kegel-, Backen- und Scheibenkupplung.', () => B.reibschema('kegel')],
  ]),
  kk6: (p) => { const t = p.t as number; return E([
    [`Suche zuerst Nummer ${t + 1} und folge der Linie bis zum Punkt. Links ist der Motor, rechts das Getriebe.`, () => B.einscheiben({ nummern: true })],
    [`a) ${ELEMENT[t][1]} Element ${t + 1} heisst ${R('kk6', p, 0)}.`, element(t)],
    ['b) Im eingekuppelten Zustand presst die Federkraft die Druckplatte gegen die Scheibe. Zum Trennen muss diese Kraft weg.', zu],
    [`Die Druckplatte muss also weg von der Scheibe: ${R('kk6', p, 1)} Jetzt ist links und rechts Luft.`, auf],
    [`c) Mehr Lamellen geben mehr Reibflächen. Mehr Anpresskraft gibt mehr Reibung pro Fläche. Das Moment hängt ab ${R('kk6', p, 2)}.`, mitZeilen(ring(() => B.lamellen({ n: 4 }), [312, 100, 60, 48]), ['M = µ · F_N · r_m · z'])],
    ['Die Drehzahl steht nicht in dieser Formel. Eine schnelle Kupplung rutscht beim gleichen Moment wie eine langsame.', () => B.lamellen({ n: 2 })],
  ]); },
  kk9: (p) => { const a = p.a as SA, q = QUELLE[a], n = (['elektrisch', 'mechanisch', 'hydraulisch'] as SA[]).find((x) => x !== a)!; return E([
    ['Die Lamellen sind in jedem Bild gleich. Der Unterschied liegt daneben: Was presst sie zusammen?', () => B.lamellen({ schalt: a })],
    [`Du siehst ${q.farbe}. ${q.seh}`, druck(a)],
    [`a) Funktionsweise: ${R('kk9', p, 0)}`, mitZeilen(quelle(a), [`${a} geschaltet`], { resultat: true })],
    [`b) ${q.merk} Merkmal: ${R('kk9', p, 1)}. «${falsch(frage('kk9', p, 1))}» gilt für eine andere Schaltung.`, druck(a)],
    [`c) Schreib die Formel hin und lies sie ab: ${R('kk9', p, 2)}. Jede dieser Grössen steht rechts.`, mitZeilen(() => B.lamellen({ n: 4 }), ['M = µ · F_N · r_m · z'])],
    [`Breitere Beläge helfen nicht, die Fläche fehlt in der Formel. Öl auf den Belägen schadet, es senkt µ. Zum Vergleich im Bild: ${n} geschaltet.`, quelle(n)],
  ]); },
};
/** Fett-Tags entfernen. klein: erster Buchstabe bleibt, nur für Satzbau. */
function strip(t: string, fett = false) { const x = t.replace(/<\/?b>/g, ''); return fett ? `<b>${x}</b>` : x; }
