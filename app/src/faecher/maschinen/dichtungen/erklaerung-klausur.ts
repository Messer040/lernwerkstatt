// Bild-Erklärung: Probeklausur Dichtungen (dik1–dik10).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { E, type Bild } from '../../../core/schritte';
import { urteile } from '../kupplungen/erklaerung-grund';
import { DYN, LOS, STAT, type Dyn } from './aufgaben';
import * as B from './bilder';
import type { Los, Statisch } from './bilder';
import { ABSTREIFER, ENG, HUELSE, KAMMER, LS, NUTRING, R, beidseits, dyn, einbau, fettWeg, frage, gleitflaeche, gruppe, los, marke, mitZeilen, nut, pfeil, presst, rahmen, ring, rw, spreizt, stat, stelle, strom } from './erklaerung-bilder';
import { DY, TEIL5 } from './erklaerung-bewegt';
import { LZ, engBild, kammerBild } from './erklaerung-los';
import { GR, KZ, ST_SEH, beutel, stWirkt } from './erklaerung-ruhend';

const EIN: [string, string, Bild][] = [
  ['Der Faltenbalg zählt', 'Er sitzt über einer Stange, die hin und her fährt. Also bewegt, längs.', stat('balg')],
  ['Die Labyrinthdichtung ist eine', 'Zwischen den Stegen bleibt überall ein Spalt. Sie ist berührungslos.', los('labyrinth')],
  ['Die Stopfbuchse steht', 'Die Packung liegt an einer Stange oder an einer Welle an. Beides geht.', gruppe(['bewegt, längs', 'bewegt, drehend'])],
  ['Der V-Ring ist eine', 'Er sitzt auf der Welle und dreht mit. Statisch heisst aber: Nichts bewegt sich.', stelle({ vring: true }, LS.vring)],
  ['Dichtungsmittel zählen', 'Die Paste liegt zwischen zwei verschraubten Flächen. Dort bewegt sich nichts.', stat('mittel')],
  ['Der Kolbenring dichtet', 'Er sitzt am Kolben, der im Rohr hin und her fährt. Also längs, nicht drehend.', gruppe(['bewegt, längs'])],
  ['Statische und dynamische', 'In den oberen drei Gruppen liegt die Dichtung immer an. Nur die unterste lässt einen Spalt.', gruppe(['ruhend (statisch)', 'bewegt, längs', 'bewegt, drehend'])],
];
const DA: [string, string, Bild][] = [
  ['Dynamische Dichtungen sollen', 'Dichten heisst anpressen. Anpressen gibt Reibung und Wärme. Gut ist, wer mit wenig Reibung dichtet.', dyn('ptfe')],
  ['kann man auch bei erhöhten', 'Die Packung ist aus Grafit oder PTFE. Beide ertragen Hitze, Gummi nicht.', dyn('stopf')],
  ['darf man bei heissem Dampf nicht', 'Gerade dafür nimmt man sie. Grafit und PTFE ertragen Hitze.', dyn('stopf')],
  ['Manschetten setzt man', 'Dort fahren Kolben unter Druck. Die Lippe wird von der Feder und vom Druck angepresst.', dyn('manschette')],
  ['presst eine Brille', 'Unter der Lippe liegt eine Ringfeder (Kreis). Die Brille gehört zur Stopfbuchse.', presst.manschette],
  ['dient der O-Ring vor allem', 'Der runde Ring ist zusammengedrückt. Er federt und schiebt den äusseren Ring an die Wand.', presst.ptfe],
  ['ist der äussere Dichtring aus Gummi', 'Aussen wird geglitten. Gummi würde haften und reiben. Darum ist er aus Kunststoff, zum Beispiel PTFE.', dyn('ptfe')],
  ['eignet sich gut für schnelle', 'Er liegt breit an und reibt stark. Bei hoher Geschwindigkeit wird er heiss.', presst.oring],
  ['eine Fase von 20°', 'Über eine flache Schräge gleitet der Ring sanft auf die Welle. Fehlt sie, deckt eine Hülse die Kante zu.', einbau('welle')],
  ['eine Fase von 45°', '45° ist zu steil, der Ring bleibt hängen. Im Buch stehen 20° wie im Bild.', einbau('welle')],
];
/** Merkmal in dik4 b): warum es passt. */
const WAHL_D: Bild = pfeil(() => B.pressung('b_1', 'b_2'), 'F', ...[110, 143, 177, 210].map((x): [number, number, number, number] => [x, 118, x, 144]), ...[474, 486].map((x): [number, number, number, number] => [x, 104, x, 144]));
const LE: Record<Los, string> = {
  spalt: 'Ein glatter Spalt genügt nur bei wenig Schmutz.', rille: 'Die Rillen halten das Fett auch an einer Spindel fest.',
  lamellen: 'Die fertigen Bleche steckt man neben das Lager einer Rolle.', labyrinth: 'Viele Ecken halten viel Schmutz ab. Nichts schleift, darum darf es schnell drehen.',
};

export const KLAUSUR_S: SchrittMap = {
  dik1: (p) => E([
    ['Zwei Fragen: a) Was ist eine Dichtung? b) Was muss sie können? Schau, was sie im Bild trennt.', () => B.lagerstelle({ text: true })],
    ['Sie trennt zwei Räume: innen Öl, aussen Staub und Luft. Das Fachwort heisst <b>raumabgrenzend</b>.', beidseits],
    [`a) Dichtungen sind ${R('dik1', p, 0)}. Vergiss «fest» nicht: Staub und Späne sind feste Stoffe.`, stelle({ text: true }, LS.rwdr)],
    ['b) Denke an den Alltag der Dichtung: Öl, Hitze, viele Jahre, raue Flächen und Reibung.', rw({ n: true }, 3)],
    [`Aus jedem Punkt wird eine Eigenschaft: ${R('dik1', p, 1)}.`, anpress()],
    ['Falle: «starr» oder «hart» klingt gut, ist aber falsch. Nur ein verformbarer Ring schliesst jede Lücke.', stWirkt.profil],
  ]),
  dik2: (p) => E([
    ['Der Name fehlt. Lies die Beispiele rechts neben dem Fragezeichen.', () => B.uebersicht(p.x)],
    [GR[p.x][0], gruppe([p.x], p.x)],
    [`a) Die Gruppe heisst ${R('dik2', p, 0)}. ${GR[p.x][1]}`, gruppe([p.x])],
    ...urteile([frage('dik2', p, 1)], EIN),
    ['Merkhilfe: Zuerst «berührt oder nicht?», dann «ruht oder bewegt?», dann «längs oder drehend?».', () => B.uebersicht()],
  ]),
  dik3: (p) => { const n = Object.keys(KZ).map((k) => (k === 'EPD(M)' ? 'EPDM' : k)); return E([
    ['Formel ohne Zahlen: Kurzzeichen = Anfangsbuchstaben der Stoffe. Das hilft bei b) und c). Bei a) zähle auf: Was soll drin bleiben, was draussen?', () => B.ringe(['PUR', 'NBR', 'EPDM', 'SBR'])],
    [`a) Drei Punkte: ${R('dik3', p, 0)}. Führen, Kräfte aufnehmen und Kühlen gehören nicht dazu.`, beidseits],
    ...(p.k as string[]).map((k, i): [string, Bild] => { const j = n.indexOf(k); return [`${'bc'[i]}) ${k}: ${Object.values(KZ)[j]}${k === 'EPDM' ? ' Das M steht für die Art der Kette.' : ''} Also ${R('dik3', p, i + 1)}.`, beutel(j)]; }),
    ['Merkhilfe: Das R am Schluss von NBR und SBR heisst Rubber, also Kautschuk. N bei Nitril, S bei Styrol. NBR ist der Ring für Mineralöl.', rahmen(beutel(1), 483, 24, 146, 180)],
  ]); },
  dik4: (p) => { const a = p.a as Statisch, z = ST_SEH[a]; return E([
    ['Vier Teilfragen zu einem Bild. Suche zuerst das Teil zwischen den zwei Hauptteilen.', () => B.statisch(a)],
    [`a) ${z.sieh} Name: ${R('dik4', p, 0)}.`, mitZeilen(stat(a), [STAT[a].name], { resultat: true })],
    [`b) ${z.wirk} Schreib es so: ${R('dik4', p, 1)}.`, stWirkt[a]],
    [`c) ${z.werk} Geeignet: ${R('dik4', p, 2)}.`, mitZeilen(stat(a), [STAT[a].werk])],
    [`d) Die Schrauben drücken gleich stark, aber auf weniger Fläche. Das gibt eine ${R('dik4', p, 3)}.`, WAHL_D],
    ['Nicht «grössere Dichtfläche»: Pressung ist Kraft geteilt durch Fläche. Grosse Fläche heisst kleine Pressung.', mitZeilen(() => B.pressung('b_1', 'b_2'), ['p = F : A'])],
  ]); },
  dik5: (p) => { const a = p.a as Dyn, z = DY[a]; return E([
    ['Zähle bei a) die Dichtteile am bewegten Teil. Bei b) und c) prüfe jedes Wort der Aussage.', DYN[a].bild],
    [`a) ${z.sieh} Name: ${R('dik5', p, 0)}.`, mitZeilen(dyn(a), [frage('dik5', p, 0).opts[frage('dik5', p, 0).a]], { resultat: true })],
    [`Nicht verwechseln: ${DYN[z.nah].name}. ${z.nahT}`, dyn(z.nah)],
    ...urteile([frage('dik5', p, 1), frage('dik5', p, 2)] as ChoiceAsk[], DA),
  ]); },
  dik6: (p) => { const as = p.as as boolean, o = { as, nummern: true }; return E([
    ['Links ist aussen, rechts ist das Öl. Suche zuerst Feder und Lippe. Zähle dann die Lippen auf der Welle.', () => B.rwdr(o)],
    [`a) Nur eine schmale Kante liegt an. Das gibt wenig Reibung beim Drehen, hält aber keinen hohen Druck: ${R('dik6', p, 0)}.`, rw(o, 4)],
    [`b) Teil ${p.t + 1} ${TEIL5[p.t]}: ${R('dik6', p, 1)}.`, rw(o, p.t + 1)],
    [`c) ${as ? 'Links berührt eine zweite, kleine Lippe die Welle. S steht für Schutz' : 'Links ist keine zweite Lippe'}: ${R('dik6', p, 2)}.`, rw(o, 5)],
    ...(p.m === 'montage' ? [
      [`d) Ohne Fase schneidet die Wellenkante in die Lippe. Man deckt sie zu: ${R('dik6', p, 3)}.`, HUELSE],
      ['Der Distanzring gehört zum Austausch, nicht zur Montage. Er versetzt den Ring neben die alte Laufspur.', ring(() => B.rwdr({ spur: 'distanz', text: false }), [262, 133, 20, 60])],
    ] : [
      [`d) Die alte Kante hat eine Rille hinterlassen (rot). Dort verschleisst die neue sofort. ${R('dik6', p, 3)}`, marke(rw({ spur: 'alt', text: false }, 4), 612, 20, false)],
      ['Abhilfe ist ein Distanzring. Die neue Kante läuft dann neben der roten Spur auf glatter Welle.', ring(() => B.rwdr({ spur: 'distanz', text: false }), [262, 133, 20, 60], [354, 221, 15, 11])],
    ]) as [string, Bild][],
  ]); },
  dik7: (p) => E([
    ['Beide Dichtungen halten Druck. Der Unterschied: Dreht dort eine Welle, oder fährt eine Stange?', () => B.gleitring()],
    ['Eine Feder presst zwei harte Ringe an der Stirnfläche zusammen. Darum hält sie viel Druck aus.', gleitflaeche],
    [`a) Die ganze Fläche reibt, nicht nur eine Kante. Darum darf die Welle weniger schnell laufen. Einsatz: ${R('dik7', p, 0)}.`, ring(() => B.gleitring(), [352, 195, 14, 30])],
    ['Kleine Druckunterschiede und hohe Geschwindigkeit sind das Gebiet vom RWDR (Radial-Wellendichtring).', rw({ n: true, text: false }, 4)],
    [`b) Nutring und Abstreifer sitzen ${R('dik7', p, 1)}.`, nut(true, NUTRING, ABSTREIFER)],
    ['Wer macht was? 1 ist der Nutring: Das Öl spreizt seine Lippen, er hält den Druck. 2 ist der Abstreifer: Er putzt die Stange.', spreizt],
  ]),
  dik8: (p) => { const a = p.a as Los, z = LZ[a]; return E([
    ['Folge dem gelben Fett. Glatt, mit Rillen, zwischen Blechen oder im Zickzack?', () => B.los(a)],
    [`a) ${z.sieh} Name: ${R('dik8', p, 0)}.`, mitZeilen(los(a), [LOS[a].name], { resultat: true })],
    [`Nicht verwechseln: ${LOS[z.nah].name}. ${z.nahT}`, los(z.nah)],
    [`b) Fett ist weich, es hält sich nirgends fest. Kein Druckunterschied, weil ${R('dik8', p, 1)}.`, fettWeg(a)],
    [`c) ${LE[a]} Beispiele: ${R('dik8', p, 2)}.`, los(a)],
  ]); },
  dik9: (p) => E([
    ['Folge dem Gas von links nach rechts. Schreib zu jeder Stelle: eng oder weit? Schnell oder langsam?', () => B.stroemung({ nummern: true })],
    [`a) In der Drosselstelle (3) ist es eng. Das Gas wird schnell. Bewegungsenergie heisst kinetische Energie. ${R('dik9', p, 0)}.`, engBild],
    [`b) In der Kammer (4) hat das Gas Platz. Es wird gebremst und wirbelt (5): ${R('dik9', p, 1)}.`, kammerBild],
    ['Viele Stufen hintereinander: Jede nimmt dem Gas etwas Druck. Am Schluss strömt nur noch wenig durch.', strom({ nummern: true }, ...ENG, KAMMER[0], KAMMER[1], KAMMER[2])],
    [`c) Was ändert den Weg des Gases? ${R('dik9', p, 2)}. h und s stehen im Bild.`, () => B.stroemung({ masse: true })],
    ['Kolbengewicht und Wandstärke zählen nicht. Das Gas strömt nur durch den Spalt, nicht durch die Wand.', marke(strom({ masse: true }, [320, 62, 120, 24]), 24, 26, false)],
  ]),
  dik10: (p) => { const T = ['Wellendurchmesser', 'Aussendurchmesser', 'Breite des Rings'][p.w], M: Bild = () => B.lagerstelle({ vring: true, nummer: true, text: true }); return E([
    ['Vier kurze Fragen. Schau zuerst ins Bild: Wo ist das Öl, wo der Schmutz, was dreht?', M],
    [`a) Der Dichtring sperrt in beide Richtungen: ${R('dik10', p, 0)}.`, beidseits],
    [`b) Seine Kante ist für Drehung gebaut. Fährt die Welle längs, geht es nicht, weil ${R('dik10', p, 1)}.`, pfeil(rw({}, 3), 'V', [470, 256, 540, 256], [470, 256, 400, 256])],
    [`c) Der V-Ring dreht vor dem Deckel mit. Er ${R('dik10', p, 2)}.`, stelle({ vring: true, nummer: true, text: true }, LS.vring)],
    [`d) Die drei Zahlen lauten Welle × aussen × Breite. ${[p.d1, p.d2, p.b][p.w]} steht an ${p.w + 1}. Stelle: ${R('dik10', p, 3)}.`, mitZeilen(stelle({ vring: true, text: true }, LS.rwdr), [`${p.d1} × ${p.d2} × ${p.b}`, `${[p.d1, p.d2, p.b][p.w]} mm = ${T}`], { resultat: true })],
    [`Kontrolle: Der Ring sitzt aussen auf der Welle. Also muss ${p.d2} grösser sein als ${p.d1}. Die Breite ${p.b} ist die kleinste Zahl. A heisst ohne Schutzlippe, NBR ist der Gummi.`, rw({ text: false }, 1, 4)],
  ]); },
};
function anpress() { return pfeil(rw({ n: true }, 3), 'F', [330, 150, 330, 206]); }
