// Bild-Erklärung: bewegte Berührungsdichtungen und Radial-Wellendichtring (di8–di17).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { DYN, type Dyn } from './aufgaben';
import * as B from './bilder';
import { ABSTREIFER, HUELSE, KANTE, LS, NUTRING, R, RT, abheben, anpressen, dyn, frage, gleit, gleitflaeche, marke, mitZeilen, nut, pfeil, presst, ring, rw, rwLinks, spreizt, stat, stelle } from './erklaerung-bilder';
import { stWirkt } from './erklaerung-ruhend';

const PI = Math.PI;
export const DY: Record<Dyn, { sieh: string; werk: string; wirk: string; nah: Dyn; nahT: string }> = {
  stopf: { sieh: 'Zähle die Dichtteile: Fünf Ringe liegen hintereinander an der Stange. Links drückt ein grünes Teil darauf, die Brille.', werk: 'Hier kann heisser Dampf anliegen. Die Ringe sind geflochten, nicht aus Gummi.', wirk: 'Grafit und PTFE ertragen Hitze.', nah: 'manschette', nahT: 'Dort drückt eine Ringfeder eine Lippe an.' },
  manschette: { sieh: 'Ein Gummiteil hat oben eine biegsame Lippe. Darunter liegt ein kleiner Kreis: eine Feder im Schnitt.', werk: 'Die Lippe muss biegsam sein, die Feder muss drücken.', wirk: 'Die Feder drückt die Lippe nach aussen an das Rohr.', nah: 'stopf', nahT: 'Dort liegen mehrere Packungsringe hintereinander.' },
  ptfe: { sieh: 'In der Nut liegen zwei Ringe übereinander: aussen ein flacher, darunter ein runder.', werk: 'Aussen wird geglitten, dort braucht es wenig Reibung: PTFE. Darunter muss es federn: NBR.', wirk: 'Der runde Ring ist zusammengedrückt und schiebt nach aussen.', nah: 'oring', nahT: 'Dort liegt nur ein runder Ring in der Nut.' },
  oring: { sieh: 'In der Nut liegt ein einziger runder Ring. Er berührt das Rohr selbst.', werk: 'Er wird zusammengedrückt und muss zurückfedern. Das kann nur ein Elastomer.', wirk: 'Er drückt breit auf die Wand und reibt stark. Bei schneller Bewegung würde er heiss.', nah: 'ptfe', nahT: 'Dort liegt aussen noch ein flacher Gleitring.' },
};
/** di9: Reihenfolge wie BEWEGT in aufgaben.ts. */
const BW: { sieh: string; an: Bild; mit: Bild; nein: string }[] = [
  { sieh: 'Du siehst ein Rohr und darin einen Kolben mit Stange.', an: dyn('manschette'), mit: () => B.manschette(true), nein: 'Nicht Drehung: Ein Kolben muss Druck in Weg umsetzen. Drehen bringt nichts.' },
  { sieh: 'Du siehst ein Rohr und darin einen Kolben mit zwei Ringen in der Nut.', an: dyn('ptfe'), mit: () => B.kolben('ptfe', true), nein: 'Nicht Drehung: Ein Kolben schiebt. Drehen bringt nichts.' },
  { sieh: 'Du siehst eine Stange mit Nutring und Abstreifer.', an: ring(() => B.nutring(true, false, false), NUTRING, ABSTREIFER), mit: () => B.nutring(true, false, true), nein: 'Nicht Drehung: Ein Abstreifer putzt die Stange beim Einfahren. Das gibt nur bei Hub Sinn.' },
  { sieh: 'Du siehst einen Ring mit kleiner Feder auf einer Welle.', an: rw({ text: false }, 2, 4), mit: () => B.rwdr({ n: true, text: false }), nein: 'Nicht Hub: Eine Stange würde die dünne Lippe mitziehen und umklappen.' },
  { sieh: 'Du siehst zwei Ringe, die an einer ebenen Fläche aufeinander liegen.', an: ring(() => B.gleitring(false, false), [352, 195, 14, 30]), mit: () => B.gleitring(false, true), nein: 'Nicht Hub: Fährt die Welle längs, gehen die zwei Ringe auseinander.' },
  { sieh: 'Du siehst eine Schraube durch beide Teile und eine Scheibe dazwischen.', an: stat('flach'), mit: stWirkt.flach, nein: 'Hub und Drehung sind unmöglich. Die Schrauben pressen beide Flansche fest zusammen (Pfeile).' },
];
/** Teile des Radial-Wellendichtrings, Reihenfolge wie RWDR_TEILE. */
export const TEIL5 = ['ist ein harter Ring aus Blech im Gummi. Er macht den Ring steif und hält ihn im Gehäuse', 'ist ein kleiner Kreis, also eine Feder im Schnitt. Sie zieht die Lippe rundherum an die Welle', 'ist das ganze biegsame Stück unter der Feder', 'ist nur die schmale Spitze, die auf der Welle läuft', 'zeigt nach aussen und hat keine Feder. Es hält Schmutz ab'];
const LAST5 = 'Kante oder Lippe? Die <b>Kante</b> ist die schmale Berührlinie. Die <b>Lippe</b> ist das ganze biegsame Stück darüber.';

export const BEWEGT_S: SchrittMap = {
  di8: (p) => { const a = p.a as Dyn, z = DY[a]; return E([
    ['Blau und Grün sind Metall. Suche die Teile, die den Spalt am bewegten Teil schliessen, und zähle sie.', DYN[a].bild],
    [z.sieh, dyn(a)],
    [`a) Name: ${R('di8', p, 0)}.`, mitZeilen(dyn(a), [frage('di8', p, 0).opts[frage('di8', p, 0).a]], { resultat: true })],
    [`Nicht verwechseln: ${DYN[z.nah].name}. ${z.nahT}`, dyn(z.nah)],
    [`b) ${z.werk} Geeignet: ${R('di8', p, 1)}.`, mitZeilen(dyn(a), [DYN[a].werk])],
    [`c) ${z.wirk} Merkmal: ${R('di8', p, 2)}.`, presst[a]],
  ]); },
  di9: (p) => { const z = BW[p.i]; return E([
    ['Der Pfeil fehlt. Frage dich: Ist es ein Kolben, eine Stange, eine Welle oder etwas Verschraubtes?', p.i === 5 ? () => B.statisch('flach') : [() => B.manschette(), () => B.kolben('ptfe'), () => B.nutring(true, false, false), () => B.rwdr({ text: false }), () => B.gleitring(false, false)][p.i]],
    [z.sieh, z.an],
    [`a) Bewegung: ${R('di9', p, 0)}. ${z.nein}`, z.mit],
    ['b) Der O-Ring liegt breit an. Bei einer schnellen Welle gibt das viel Reibung und Wärme.', presst.oring],
    [`Die Aussage ist ${R('di9', p, 1)}. Für schnelle Wellen nimmt man den Radial-Wellendichtring. Er berührt nur mit einer schmalen Kante.`, rw({ n: true, text: false }, 4)],
  ]); },
  di10: (p) => E([
    ['Links ist das Drucköl, rechts die Umgebung. Welcher Ring trifft zuerst auf das Öl, welcher auf den Staub?', nut(true)],
    [`a) Ring 1 ist dem Öl am nächsten. Er hat zwei Lippen und dazwischen eine Nut. Das ist der ${R('di10', p, 0)}.`, nut(true, NUTRING)],
    [`b) Ring 2 sitzt ganz aussen. Fährt die Stange ein, streift er den Staub ab: ${R('di10', p, 1)}.`, nut(true, ABSTREIFER)],
    [`c) Folge dem Öl (Pfeile). Es kriecht der Stange entlang, drückt in die Nut und spreizt die Lippen. Die Nut zeigt zum Öl, weil ${R('di10', p, 2)}.`, spreizt],
    ['Verkehrt herum würde das Öl die Lippen von aussen zusammendrücken. Dann läuft es vorbei. «Leichter gleiten» stimmt nicht: Mehr Druck gibt mehr Reibung.', nut(false, NUTRING)],
  ]),
  di11: (p) => E([
    ['Beginne bei der Feder. Was stützt sie links? Was schiebt sie rechts?', () => B.gleitring(true)],
    ['Teil 1 sitzt fest auf der Welle. Die Feder (2) stützt sich dort ab und drückt nach rechts.', gleit(true, 1, 2)],
    [`a) Teil 3 wird von der Feder geschoben und dreht mit der Welle. Er gleitet: ${R('di11', p, 0)}.`, gleit(true, 3)],
    [`b) Teil 4 steckt im Gehäuse (blau) und steht still. Er hält dagegen: ${R('di11', p, 1)}.`, gleit(true, 4)],
    [`c) Teil 3 dreht, Teil 4 steht. Sie berühren sich an der dicken senkrechten Linie. Gedichtet wird ${R('di11', p, 2)}.`, gleitflaeche],
    ['Nicht «an der Oberfläche der Welle»: Dort liegt nur ein O-Ring. Er dreht mit und ruht darum gegenüber der Welle.', gleit(true, 5)],
  ]),
  di12: (p) => E([
    ['Kreuzschraffur ist Gummi. Darin stecken zwei Teile aus Metall. Folge jeder Linie bis zum Punkt.', () => B.rwdr({ as: true, nummern: true })],
    ...(p.t as number[]).map((t, i): [string, Bild] => [`${'abc'[i]}) Teil ${t + 1} ${TEIL5[t]}: ${R('di12', p, i)}.`, rw({ as: true, nummern: true }, t + 1)]),
    [LAST5, rw({ as: true, nummern: true }, 3, 4)],
  ]),
  di13: (p) => { const k = p.links as boolean, as = p.as as boolean, z = (...t: number[]): Bild => (k ? rwLinks(as, ...t) : rw({ as }, ...t)); return E([
    ['Rechts ist das Öl. Suche den kleinen Kreis im Ring, die Feder. Auf welcher Seite liegt sie?', () => B.rwdr({ links: k, as })],
    [k ? 'Feder und offene Seite zeigen nach links, nach aussen. Das Öl trifft auf den Rücken.' : 'Feder und offene Seite zeigen nach rechts, zum Öl.', z(2)],
    [`a) Regel: Feder und Lippe zeigen zum Öl. Der Einbau ist ${R('di13', p, 0)}.`, marke(z(2), 612, 20, !k)],
    [`b) Schau auf die andere Seite des Rings. ${as ? 'Dort berührt eine zweite, kleine Lippe die Welle. Das S steht für Schutz' : 'Dort ist keine zweite Lippe'}: ${R('di13', p, 1)}.`, z(5)],
    [`c) Richtig herum presst das Öl die Lippe an. Verkehrt kommt es darunter (Pfeile). Das ist schlecht, weil ${R('di13', p, 2)}.`, abheben(as)],
    ['So gehört es: Das Öl hilft mit und drückt die Lippe auf die Welle.', anpressen(as)],
  ]); },
  di14: (p) => (p.m === 'kante' ? E([
    ['Stell dir den Weg der Lippe vor. Sie fährt von rechts nach links über die Welle. Was trifft sie zuerst?', () => B.montage()],
    ['Zuerst kommt die scharfe Kante, dann die Passfedernut. Beides schneidet in weichen Gummi.', KANTE],
    [`a) Gefahr: ${R('di14', p, 0)}. Schon ein kleiner Schnitt genügt, und der Ring leckt.`, marke(KANTE, 612, 20, false)],
    [`b) Man deckt Kante und Nut mit einem glatten Rohr zu. Abhilfe: ${R('di14', p, 1)}.`, HUELSE],
    ['«Zugfeder ausbauen» hilft nicht: Die Lippe läuft trotzdem über die Kante. Besser schon beim Konstruieren eine Fase von 15° bis 30° vorsehen.', () => B.montage(true)],
  ]) : E([
    ['Die rote Linie ist die Rille der alten Dichtkante. Wo läuft die neue Kante, wenn du nichts änderst?', () => B.rwdr({ spur: 'alt', text: false })],
    ['Genau auf der Rille. Ihre Ränder sind rau und schleifen wie Schmirgelpapier.', rw({ spur: 'alt', text: false }, 4)],
    [`a) Der neue Ring am gleichen Ort ${R('di14', p, 0)}. Er rastet nicht ein, er verschleisst.`, marke(rw({ spur: 'alt', text: false }, 4), 612, 20, false)],
    [`b) Die Kante braucht glatte Welle, ein paar Millimeter daneben. Der gelbe Ring schiebt sie dorthin: ${R('di14', p, 1)}.`, ring(() => B.rwdr({ spur: 'distanz', text: false }), [262, 133, 20, 60])],
    ['Kontrolle im Bild: Die neue Kante liegt rechts neben der roten Spur. Eine stärkere Feder würde die Rille nur tiefer machen.', marke(ring(() => B.rwdr({ spur: 'distanz', text: false }), [354, 221, 15, 11]), 612, 20, true)],
  ])),
  di15: (p) => E([
    ['Im Bild dreht die Welle. Stell dir jetzt vor, sie fährt nach links und rechts. Was macht die dünne Lippe?', () => B.rwdr({ n: true })],
    ['Beim Drehen bleibt die Kante immer am selben Ort. Dafür ist sie gebaut.', rw({ n: true }, 4)],
    ['Bei Hub zieht die Stange die Lippe mit (Pfeile). Sie kippt. Dabei nimmt die Stange auch einen Ölfilm nach aussen mit.', pfeil(rw({}, 3), 'V', [470, 256, 540, 256], [470, 256, 400, 256])],
    [`a) Es geht nicht, weil ${R('di15', p, 0)}. Die Feder ist nicht schuld. Sie spannt rundherum immer gleich.`, marke(rw({}, 3), 612, 20, false)],
    [`b) Für Kolbenstangen: ${R('di15', p, 1)}. Der Nutring hält den Druck, der Abstreifer den Schmutz.`, nut(false, NUTRING, ABSTREIFER)],
  ]),
  di16: (p) => E([
    ['Suche Position 4 ganz links. Ist dort Öl, oder ist dort die Umgebung?', () => B.lagerstelle({ vring: true, nummer: true })],
    ['Dort ist die Umgebung mit Staub und Spritzwasser. Hinter dem Deckel sitzt der Dichtring für das Öl. Er ist empfindlich.', stelle({ vring: true, nummer: true }, LS.vring, LS.rwdr)],
    [`a) Der V-Ring steht wie ein Türsteher davor. Aufgabe: ${R('di16', p, 0)}.`, pfeil(stelle({ vring: true }, LS.vring), 'V', [40, 130, 100, 172])],
    [`b) Schau, wohin die dünne Lippe zeigt: nach rechts, zum Deckel. Sie liegt an ${R('di16', p, 1)}. Der Ring dreht, der Deckel steht.`, stelle({ vring: true }, LS.stirn)],
    [`c) Ohne ihn kommt Sand unter den Dichtring. Sand schleift. Zuerst würde ${R('di16', p, 2)}.`, stelle({}, LS.rwdr)],
    ['Der O-Ring reisst nicht zuerst. Er ruht und liegt geschützt hinter dem Deckel.', stelle({ vring: true }, LS.oring)],
  ]),
  di17: (p) => { const u = (PI * p.d * p.n) / 60000, nm = (p.g * 60000) / (PI * p.d), gut = u <= p.g, d = fmt(p.d / 1000, 3), b0: Bild = () => B.rwdr({ n: true, d: `⌀${p.d}` }); return E([
    [gegGes(`${l(`d = ${p.d} mm`)}, ${v(`n = ${p.n} 1/min`)}, ${v(`v_max = ${p.g} m/s`)}`, `a) Geschwindigkeit ${v('v')} an der Kante, b) grösste Drehzahl ${v('n_max')}, c) geeignet?`), b0],
    [`Die Kante steht still, die Welle rutscht darunter durch. Pro Umdrehung sind das π · ${l('d')}, ein ganzer Umfang.`, ring(b0, RT[3])],
    [`Einheiten für m/s: ${eq(`${l('d')} = ${p.d} mm = ${l(`${d} m`)}`)}. Aus 1/min wird 1/s mit : 60.`, mitZeilen(b0, [`d = ${d} m`, `n = ${p.n} : 60 pro Sekunde`])],
    [`a) ${eq(`${v('v')} = π · ${d} m · ${p.n} : 60 s = ${v(`${fmt(u)} m/s`)}`)}`, mitZeilen(b0, [`v = π · ${d} · ${p.n} : 60`, `v = ${fmt(u)} m/s`], { resultat: true })],
    [`b) Jetzt ist ${v('v')} fest, gesucht ist ${v('n')}. Durch π · ${l('d')} teilen, dann mal 60: ${eq(`${v('n_max')} = ${p.g} m/s : (π · ${d} m) · 60 = ${v(`${fmt(nm, 0)} 1/min`)}`)}`, mitZeilen(b0, [`n_max = ${p.g} : (π · ${d}) · 60`, `n_max = ${fmt(nm, 0)} 1/min`], { resultat: true })],
    [`c) Vergleichen: ${fmt(u)} m/s ${gut ? 'liegt nicht über' : 'liegt über'} ${p.g} m/s. Der Ring ist ${R('di17', p, 2)}.${gut ? '' : ' Die Dichtkante würde zu heiss.'}`, marke(ring(b0, RT[3]), 612, 20, gut)],
    [`Kontrolle mit der Drehzahl: ${p.n} 1/min ist ${p.n <= nm ? 'kleiner' : 'grösser'} als ${fmt(nm, 0)} 1/min. Das führt zum gleichen Urteil.`, mitZeilen(b0, [`n = ${p.n},  n_max = ${fmt(nm, 0)}`])],
  ], { falle: 'd in mm lassen: Dann ist v 1000-mal zu gross. Oder : 60 vergessen: Dann hast du m/min.' }); },
};
