// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { messen } from '../messen-quelle/bilder';
import * as B from './bilder';
import * as R from './rechnen';
import { achse, FALL, genau, LAGEN, zahl, type Fall } from './aufgaben-genau';
import { kabelfehler, messbild } from './aufgaben-pruefen';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
const W2 = Math.SQRT2;

export const SCHRITTE: SchrittMap = {
  mi1: () => E([
    ['Im Gehäuse liegen zwei Teile in Reihe. Teil 1 macht den Ton: der Summer. Teil 2 hat einen langen und einen kurzen Strich: die Batterie.', () => B.pruefer({ nummern: true })],
    ['Der Taster –SF1 ist offen. Der Kreis hat eine Lücke. Es fliesst kein Strom, der Summer ist still.', () => B.pruefer({})],
    ['Du drückst –SF1. Der Prüfstrom fliesst von plus durch Summer, rote Spitze und Taster zurück zu minus. Es piept.', () => B.pruefer({ zu: true, weg: true })],
    ['Die Batterie ist die einzige Spannung in diesem Kreis. Kommt eine fremde dazu, geht das Gerät kaputt oder piept falsch. Darum zuerst ausschalten.', () => B.pruefer({ zu: true, weg: true, objekt: 'draht' })],
    ['Das Resultat heisst «leitet» oder «leitet nicht». Eine Zahl bekommst du nicht. Das ist Prüfen, nicht Messen.', () => B.pruefer({ objekt: 'draht' })],
  ]),
  mi2: (p: P) => {
    const r: [string, string] = [`${p.M} Ω`, `${p.P} Ω`], S = p.P + p.M, ja = S < p.S;
    return E([
      [gegGes(`R_P = ${p.P} Ω (Leuchte), R_M = ${p.M} Ω (Magnet), Grenze ${fmt(p.S)} Ω`, 'Umweg, R des Umwegs, piept er?'), () => B.umweg({ gedrueckt: true, R: r })],
      ['So sollte es sein: Der Prüfstrom geht nur durch –SF1. Ist der Öffner nicht gedrückt, piept es zu Recht.', () => B.umweg({ weg: 'direkt' })],
      ['a) Jetzt ist –SF1 offen. Fahre von der oberen Spitze nach rechts: durch –PF1 hinunter, über die 0-V-Leitung zurück und durch –MB1 hinauf.', () => B.umweg({ gedrueckt: true, weg: 'umweg', R: r })],
      [`b) Beide Teile liegen auf dem gleichen Weg hintereinander: ${eq(`R = ${p.P} Ω + ${p.M} Ω = ${S} Ω`)}`, res(() => B.umweg({ gedrueckt: true, weg: 'umweg', R: r }), `R = ${p.P} Ω + ${p.M} Ω = ${S} Ω`)],
      [`c) Vergleiche: ${S} Ω ist ${ja ? 'kleiner' : 'grösser'} als ${fmt(p.S)} Ω. Der Summer ${ja ? 'piept, obwohl der Öffner richtig öffnet' : 'bleibt still. Bei einem anderen Prüfer könnte er piepen'}.`, mitZeilen(() => B.umweg({ gedrueckt: true, weg: 'umweg', R: r }), [`${S} Ω ${ja ? '<' : '>'} ${fmt(p.S)} Ω`])],
      ['d) Nimm –PF1 heraus. Damit ist der Umweg unterbrochen. Jetzt sagt der Summer die Wahrheit über –SF1.', () => B.umweg({ gedrueckt: true, ohneLampe: true })],
    ]);
  },
  mi3: (p: P) => E([
    ['Du willst nur den Schliesser –SF1 zwischen A und C prüfen. Suche darum alle anderen Wege von A nach C.', () => B.diodenplan({ zu: ['–BG1'] })],
    ['Umweg 1: über den Öffner –KF1, die Leuchte –PF1, die 0-V-Leitung und die Spule –KF1. Darum kommt –PF1 heraus.', () => B.diodenplan({ zu: ['–BG1'], weg: 'lampe' })],
    ['Umweg 2: über –BG1, den Magneten –MB1, die 0-V-Leitung und die Spule –KF1. Darum ist auch der Stecker von –MB1 abgezogen.', () => B.diodenplan({ zu: ['–BG1'], weg: 'magnet' })],
    ['Umweg 3 bleibt: über –BG1 und die Diode –RA1. Die Diode leitet nur in Pfeilrichtung, also von C nach D.', () => B.diodenplan({ zu: ['–BG1'], ohneLampe: true })],
    ['Rote Spitze an C: Der Strom fliesst C → D → –BG1 → A. Die Diode leitet, es piept.', () => B.diodenplan({ zu: ['–BG1'], ohneLampe: true, plus: 'C', weg: 'diode' })],
    ['Rote Spitze an A: Der Strom müsste von D gegen den Pfeil nach C. Die Diode sperrt, es bleibt still.', () => B.diodenplan({ zu: ['–BG1'], ohneLampe: true, plus: 'A' })],
    [`Hier liegt Rot zuerst an ${p.plus}. Darum ${p.plus === 'C' ? 'piept es zuerst und nach dem Tauschen nicht mehr' : 'ist es zuerst still und piept nach dem Tauschen'}. Sicher ist nur: –BG1 loslassen.`, () => B.diodenplan({ ohneLampe: true, plus: p.plus })],
  ]),
  mi4: (p: P) => {
    const f = kabelfehler(p.art, p.a, p.b, p.c), gut = [[0], [1], [2], [3]], bruch = gut.map((x, i) => (i === p.c ? [] : x));
    return E([
      [gegGes('Prüftabelle mit vier Adern', 'unterbrochene Ader, zweiter Fehler, Punkte beim guten Kabel'), () => B.kabel(f)],
      ['c) Beim guten Kabel leitet 1 mit 1, 2 mit 2 und so weiter. Das gibt 4 Punkte auf der Diagonale.', () => B.kabel(gut, { offen: true })],
      [`a) Zeile ${p.c + 1} hat keinen Punkt. Ader ${p.c + 1} ist also gebrochen.`, () => B.kabel(bruch, { offen: true })],
      [p.art === 'tausch' ? `b) Links ${p.a + 1} piept mit rechts ${p.b + 1}, und umgekehrt. Pro Zeile ist es nur ein Punkt. Die zwei Adern sind vertauscht.` : `b) Die Zeilen ${p.a + 1} und ${p.b + 1} haben je zwei Punkte. Die Adern berühren sich.`, () => B.kabel(f, { offen: true })],
      ['Kontrolle: Vertauscht heisst ein Punkt am falschen Ort. Berühren heisst ein Punkt zu viel. Unterbrochen heisst kein Punkt.', res(() => B.kabel(f, { offen: true }), 'gutes Kabel: 4 Punkte')],
    ]);
  },
  mi5: (p: P) => E([
    ['Die LED leuchten von links nach rechts. Mehr Spannung heisst mehr LED. Es zählt die letzte, die leuchtet.', () => B.spannungspruefer(p.u)],
    [`Hier leuchtet zuletzt die Stufe ${p.u} V.`, () => B.spannungspruefer(p.u, { hervor: true })],
    ['Vorher: Teste das Gerät dort, wo sicher Spannung ist. Leuchtet es, ist es in Ordnung.', mitZeilen(() => B.spannungspruefer(p.u), ['1. Gerät testen'])],
    ['Dann prüfst du die ausgeschaltete Anlage mit beiden Spitzen. Keine LED darf leuchten.', mitZeilen(() => B.spannungspruefer(0), ['1. Gerät testen', '2. Anlage prüfen'])],
    ['Danach testest du das Gerät noch einmal. So weisst du: Es war nicht einfach defekt. Ein Prüfstift ohne Kontakt gibt dir diese Sicherheit nicht.', mitZeilen(() => B.spannungspruefer(p.u), ['1. Gerät testen', '2. Anlage prüfen', '3. Gerät nochmals testen'])],
  ]),
  mi6: (p: P) => {
    const n = Math.floor(p.x), u = fmt(p.x - n, 1);
    return E([
      [gegGes(`Messgrösse ${fmt(p.x)} V`, 'Anzeige des Digitalgeräts, Unterschied'), () => B.kennlinien(p.r)],
      [`a) Der Zeiger kann jeden Zwischenwert zeigen: Gerade. Ziffern springen: Treppe. Das Digitalgerät ist Diagramm ${p.r[0] === 'digital' ? 'A' : 'B'}.`, () => B.kennlinien(p.r, { namen: true })],
      [`b) Gehe bei ${fmt(p.x)} V senkrecht hinauf bis zur Treppe. Dann waagrecht nach links: ${l(n + ' V')}.`, () => B.kennlinien(p.r, { x: p.x, namen: true })],
      [`c) ${eq(`${fmt(p.x)} V − ${n} V = ${u} V`)}. Der Zeiger im anderen Diagramm zeigt den ganzen Wert.`, res(() => B.kennlinien(p.r, { x: p.x, namen: true }), `Unterschied = ${fmt(p.x)} V − ${n} V = ${u} V`)],
      ['d) Eine Stufe heisst 1 Digit. Ein echtes Gerät hat viel kleinere Stufen, zum Beispiel 0,01 V. Ganz genau ist es trotzdem nie.', mitZeilen(() => B.kennlinien(p.r, { x: p.x, namen: true }), ['1 Stufe = 1 Digit'])],
    ]);
  },
  mi7: (p: P) => {
    const g = { werk: p.w as B.Messwerk, stern: p.st as 'stern' }, h = (...n: number[]): Bild => () => B.symbolgeraet(g, { hervor: n });
    return E([
      [p.w === 'dreheisen' ? 'Symbol 1: Zickzack heisst feste Spule, der Strich ist das Eisen. Das ist ein Dreheisenmesswerk.' : `Symbol 1: Das Hufeisen ist der Dauermagnet, dazwischen sitzt die Spule. ${p.w === 'gleichrichter' ? 'Darunter steht eine Diode, der Gleichrichter.' : 'Eine Diode fehlt.'}`, h(1)],
      [`Symbol 2: ${p.w === 'drehspul' ? 'Nur ein Strich, also nur Gleichstrom. Ohne Diode würde der Zeiger bei Wechselstrom um die Nulllage zittern.' : 'Strich und Welle, also Gleich- und Wechselstrom.'}`, h(2)],
      ['Symbol 3: Der Winkel steht auf zwei Füssen wie ein Tisch. Lege das Gerät waagrecht hin.', h(3)],
      [`Symbol 4: Der Stern steht für die Prüfspannung der Isolation. ${p.st === 'stern2' ? 'Die 2 heisst 2 kV = 2000 V.' : 'Ohne Zahl sind es 500 V.'} Das ist nicht der Messbereich.`, h(4)],
    ]);
  },
  mi8: (p: P) => {
    const s = (['V⎓', 'V~', 'A⎓', 'Ω'] as B.Stellung[])[p.j], rot = p.j === 2 ? 'A' : 'V', t = s.replace('⎓', '=');
    return E([
      ['Lies zuerst die Aufgabe: Welche Grösse ist gesucht? Ist es Gleichstrom oder Wechselstrom?', () => B.multimeter({})],
      [`Gesucht ist ${['Gleichspannung', 'Wechselspannung (50 Hz)', 'Gleichstrom', 'ein Widerstand'][p.j]}. Der Schalter kommt auf ${t}.`, () => B.multimeter({ stellung: s, zeige: ['schalter'] })],
      [`Schwarz steckt in COM. Rot kommt in ${rot === 'A' ? '10 A, denn der Strom muss durch das Gerät' : 'V Ω. Dort ist der Innenwiderstand gross'}.`, () => B.multimeter({ stellung: s, rot, zeige: ['buchse'] })],
      [['Spannung misst du parallel, zwischen zwei Punkten. Die Leitung bleibt ganz.', 'Spannung misst du parallel, zwischen zwei Punkten. Die Leitung bleibt ganz.', 'Strom misst du in Reihe. Dafür trennst du die ausgeschaltete Leitung auf.', 'Beim Widerstand schickt das Gerät selbst Strom. Das Bauteil muss frei und ohne Spannung sein.'][p.j], p.j === 2 ? () => B.fehlschaltung('aParallel', { U: '24 V', richtig: true }) : p.j === 3 ? () => B.multimeter({ stellung: s, rot, anzeige: '182,4', einheit: 'Ω' }) : () => B.fehlschaltung('vReihe', { U: '24 V', richtig: true })],
    ]);
  },
  mi9: (p: P) => { const b = (n?: number, a = false): Bild => () => B.plaetze({ teil: p.teil, unten: p.unten, hervor: n, antwort: a }); return E([
    ['Frage bei jedem Platz: Liegt er in der Leitung oder neben einem Bauteil? In der Leitung heisst Strom, daneben heisst Spannung.', b()],
    [`Platz 1 liegt in der Leitung ${p.unten ? 'zurück zur Quelle, nach dem Zusammenfluss' : 'direkt nach der Quelle, vor der Verzweigung'}. Dort fliesst der ganze Strom.`, b(1)],
    [`Platz 2 verbindet die zwei Enden von R_${p.teil}. Das Gerät misst die Spannung an R_${p.teil}.`, b(2)],
    ['Platz 3 liegt in derselben Leitung wie R_3. Dort fliesst nur der Teilstrom durch R_3.', b(3)],
    ['Der Strommesser soll den Strom nicht bremsen: kleiner Innenwiderstand. Der Spannungsmesser soll keinen Strom abzweigen: grosser Innenwiderstand.', b(undefined, true)],
  ]); },
  mi10: (p: P) => E([
    ['Beginne mit dem Hauptweg des Stroms: 24 V, Taster, Strommesser, Verbraucher, 0 V. Die Messgeräte kommen danach.', () => messbild(p.art, 0)],
    ['Der Strommesser gehört in diese Leitung. Verbinde –SF1 unten mit A oben und A unten mit dem Verbraucher.', () => messbild(p.art, 2)],
    ['Der Spannungsmesser gehört neben den Verbraucher. Verbinde ihn oben mit dem Verbraucher.', () => messbild(p.art, 3)],
    ['Unten an die 0-V-Leitung. Jetzt liegt V genau an den zwei Enden des Verbrauchers.', () => messbild(p.art, 4)],
    ['Kontrolle: Der kleine Strom durch V fliesst auch durch A. Er stört wenig, weil V sehr hochohmig ist.', mitZeilen(() => messbild(p.art, 4), ['A: Strom Verbraucher + Strom durch V'])],
  ]),
  mi11: (p: P) => {
    const o = { U: `${p.U} V`, R: `${p.R} Ω`, Ri: '10 MΩ' }, b = (x = {}): Bild => () => B.fehlschaltung('vReihe', { ...o, ...x }), i = `${fmt(p.U / 10)} µA`;
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, R = ${p.R} Ω, R_iV = 10 MΩ`, `${m('I')} in µA und Anzeige`), b()],
      ['Es gibt nur einen Weg. Der Strom muss durch den Spannungsmesser und durch die Leuchte: Reihe.', b({ weg: true })],
      [`10 MΩ sind 10 Millionen Ohm. Die ${p.R} Ω der Leuchte fallen daneben nicht auf.`, mitZeilen(b(), [`R = 10 000 000 Ω + ${p.R} Ω ≈ 10 MΩ`])],
      [`b) ${eq(`${m('I')} = ${p.U} V : 10 MΩ = ${m(i)}`)}. V geteilt durch MΩ gibt µA.`, res(b({ I: i }), `I = ${p.U} V : 10 MΩ = ${i}`)],
      [`c) ${eq(`${i} · 10 MΩ = ${l(p.U + ' V')}`)}. Der grosse Widerstand bekommt fast die ganze Spannung. Die Leuchte bleibt dunkel.`, res(b({ I: i }), `Anzeige = ${p.U} V`)],
      ['So ist es richtig: V parallel zur Leuchte. Jetzt leuchtet sie, und die Anzeige gilt für die Leuchte.', b({ richtig: true, Ri: undefined })],
    ]);
  },
  mi12: (p: P) => {
    const b = (x = {}): Bild => () => B.fehlschaltung('aParallel', { U: `${p.U} V`, R: `${p.R} Ω`, Ri: `${fmt(p.r)} Ω`, ...x }), i = `${fmt(p.U / p.r)} A`;
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, R = ${p.R} Ω, R_Gerät = ${fmt(p.r)} Ω`, 'beide Ströme'), b()],
      ['Leuchte und Gerät liegen parallel. An beiden liegt die ganze Spannung. Jeder Strom lässt sich allein rechnen.', b({ I: 'I = ?' })],
      [`a) ${eq(`${m('I')} = ${p.U} V : ${p.R} Ω = ${m(fmt(p.U / p.R) + ' A')}`)}. So viel braucht die Leuchte.`, res(b(), `I = ${p.U} V : ${p.R} Ω = ${fmt(p.U / p.R)} A`)],
      [`b) ${eq(`${m('I')} = ${p.U} V : ${fmt(p.r)} Ω = ${m(i)}`)}. Das ist ein Kurzschluss.`, res(b({ I: i, weg: true }), `I = ${p.U} V : ${fmt(p.r)} Ω = ${i}`)],
      ['c) So viel Strom liefert kein Netzgerät. Vorher löst die Sicherung aus. Der Drehschalter hilft nicht, denn die Buchse bestimmt den Weg.', () => B.multimeter({ stellung: 'V⎓', rot: 'A', zeige: ['buchse'] })],
      ['d) Rot gehört für Spannung in V Ω. Stecke nach jeder Strommessung sofort zurück.', () => B.multimeter({ stellung: 'V⎓', rot: 'V', zeige: ['buchse'] })],
    ]);
  },
  mi13: (p: P) => {
    const F = FALL[p.f as Fall], n = { eins: 1, hinrueck: 0, zweimal: 2, dreiphasen: 0 }[p.f as Fall];
    return E([
      ['Jeder Strom macht um seinen Leiter ein Magnetfeld. Die Zange fängt alle Felder in ihrer Öffnung zusammen ein.', () => B.zange([{ n: 'Leiter L', rein: true }])],
      [`Schau, was hier in der Zange liegt: ${F.adern.length === 1 ? 'ein Leiter, Strom hinein' : p.f === 'hinrueck' ? 'zwei Leiter, einmal hinein, einmal heraus' : p.f === 'zweimal' ? 'zweimal derselbe Leiter, beide Male hinein' : 'drei Aussenleiter eines Drehstrommotors'}.`, () => B.zange(F.adern, { text: F.text })],
      [`${F.msg} Die Zange zeigt ${m(fmt(n * p.I) + ' A')}.`, () => B.zange(F.adern, { text: F.text, anzeige: `${fmt(n * p.I)} A` })],
      ['Merke: Für den Strom eines Verbrauchers genau einen Leiter umfassen, nie das ganze Kabel. Auftrennen musst du nichts.', () => B.zange([{ n: 'Leiter L', rein: true }], { anzeige: `${fmt(p.I)} A` })],
    ]);
  },
  mi14: (p: P) => {
    const z = (n: number, a?: string): Bild => () => B.zange(Array.from({ length: n }, () => ({ n: 'Leiter L', rein: true })), { text: `${n} × durchgeführt`, anzeige: a }), A = `${fmt(p.A)} A`;
    return E([
      [gegGes(`Anzeige ${A}, n = ${p.n}, G = ±${fmt(p.G)} A`, `${m('I')} und Fehler in %`), z(p.n, A)],
      [`Der gleiche Strom geht ${p.n}-mal durch die Öffnung. Die Zange zählt ihn jedes Mal.`, z(p.n)],
      [`a) ${eq(`${m('I')} = ${A} : ${p.n} = ${m(fmt(p.I) + ' A')}`)}`, res(z(p.n, A), `I = ${A} : ${p.n} = ${fmt(p.I)} A`)],
      [`b) Mit nur einem Durchgang zeigt sie ${fmt(p.I)} A: ${eq(`${fmt(p.G)} : ${fmt(p.I)} · 100 % = ${fmt((p.G / p.I) * 100)} %`)}`, res(z(1, `${fmt(p.I)} A`), `Fehler = ${fmt((p.G / p.I) * 100)} %`)],
      [`c) Mit ${p.n} Durchgängen: ${eq(`${fmt(p.G)} : ${fmt(p.A)} · 100 % = ${fmt((p.G / p.A) * 100)} %`)}`, res(z(p.n, A), `Fehler = ${fmt((p.G / p.A) * 100)} %`)],
      [`Kontrolle: ${fmt((p.G / p.I) * 100)} % geteilt durch ${p.n} gibt ${fmt((p.G / p.A) * 100)} %. Mehr Windungen helfen bei kleinen Strömen.`, z(p.n, A)],
    ]);
  },
  mi15: (p: P) => {
    const a = [{ n: 'Leiter L', rein: true }, { n: 'Leiter N', rein: false }], N = p.IL - p.d;
    return E([
      [gegGes(`I_L = ${p.IL} mA, I_N = ${N} mA`, 'Anzeige der Zange'), () => B.zange(a, { anzeige: '? mA' })],
      ['Gesundes Gerät: Was durch L hineinfliesst, kommt durch N zurück. Die Zange zeigt 0.', () => B.zange(a, { anzeige: '0 mA', text: 'gesund' })],
      [`a) Hier kommt weniger zurück: ${eq(`ΔI = ${p.IL} mA − ${N} mA = ${p.d} mA`)}`, res(() => B.zange(a, { anzeige: `${p.d} mA` }), `ΔI = ${p.IL} mA − ${N} mA = ${p.d} mA`)],
      ['b) Der Rest nimmt einen anderen Weg: vom defekten Heizdraht auf das Metallgehäuse und über den Schutzleiter zur Erde.', () => B.zange([...a, { n: 'Leiter PE', rein: false }], { anzeige: '0 mA', text: 'alle drei' })],
      [`c) Vergleiche mit 30 mA: ${p.d} mA ist ${p.d >= 30 ? 'mehr. Der FI muss auslösen' : 'weniger. Der FI muss noch nicht auslösen'}. Der Fehler gehört in jedem Fall repariert.`, mitZeilen(() => B.zange(a, { anzeige: `${p.d} mA` }), [`${p.d} mA ${p.d >= 30 ? '>' : '<'} 30 mA`])],
    ]);
  },
  mi16: (p: P) => {
    const K = `${p.P} A / 5 A`, k = p.P / 5, a = `${fmt(p.a)} A`, I1 = `${fmt(k * p.a)} A`, I2 = `${fmt(p.z / k)} A`;
    return E([
      [gegGes(`${K}, a) I_2 = ${a}, b) I_1 = ${p.z} A`, 'a) I_1, b) I_2'), () => B.wandler({ k: K, I1: 'I_1 = ?', I2: a })],
      [`Lies die Aufschrift als Verhältnis: ${eq(`k = ${p.P} A : 5 A = ${k}`)}. In der Leitung fliesst ${k}-mal mehr.`, res(() => B.wandler({ k: K }), `k = ${p.P} : 5 = ${k}`)],
      [`a) Vom Strommesser zur Leitung wird es grösser, also mal k: ${eq(`${k} · ${a} = ${I1}`)}`, res(() => B.wandler({ k: K, I1, I2: a }), `I_1 = ${k} · ${a} = ${I1}`)],
      [`b) Von der Leitung zum Strommesser wird es kleiner, also durch k: ${eq(`${p.z} A : ${k} = ${I2}`)}`, res(() => B.wandler({ k: K, I1: `${p.z} A`, I2 }), `I_2 = ${p.z} A : ${k} = ${I2}`)],
      ['Kontrolle: Der Strommesser bekommt nie mehr als 5 A. Beide Werte passen.', () => B.wandler({ k: K, I1: `${p.P} A`, I2: '5 A' })],
      ['c) Warnung: Offene Klemmen geben eine lebensgefährliche Spannung. Darum zuerst kurzschliessen, dann den Strommesser abhängen.', () => B.wandler({ k: K, offen: true })],
    ]);
  },
  mi17: (p: P) => {
    const o = { U: `${p.U} V`, a: `${fmt(p.a)} Skt` }, V = p.UB * p.IB, Pw = `${fmt(p.c * p.a)} W`;
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, Bereiche ${p.UB} V und ${fmt(p.IB)} A, S = ${p.S} Skt, a = ${fmt(p.a)} Skt`, 'c, P, I'), () => B.wattmeter(o)],
      ['a) Pfad 1: Der Heizstrom fliesst hindurch. Er liegt in Reihe und misst den Strom.', () => B.wattmeter({ ...o, hervor: 1 })],
      ['Pfad 2: Er liegt zwischen den zwei Leitungen. Er liegt parallel und misst die Spannung.', () => B.wattmeter({ ...o, hervor: 2 })],
      [`b) Voller Ausschlag heisst ${p.UB} V mal ${fmt(p.IB)} A = ${V} W. Verteilt auf ${p.S} Skalenteile: ${eq(`c = ${V} W : ${p.S} = ${fmt(p.c)} W/Skt`)}`, res(() => B.wattmeter(o), `c = ${V} W : ${p.S} Skt = ${fmt(p.c)} W/Skt`)],
      [`c) ${eq(`${v('P')} = ${fmt(p.c)} · ${fmt(p.a)} = ${v(Pw)}`)}`, res(() => B.wattmeter(o), `P = ${fmt(p.c)} W/Skt · ${fmt(p.a)} Skt = ${Pw}`)],
      [`d) ${eq(`${m('I')} = ${Pw} : ${p.U} V = ${m(fmt(p.I) + ' A')}`)}. Nimm die wirkliche Spannung, nicht den Bereich.`, res(() => B.wattmeter({ ...o, I: `${fmt(p.I)} A` }), `I = ${Pw} : ${p.U} V = ${fmt(p.I)} A`)],
      [`Kontrolle: ${fmt(p.I)} A ist kleiner als der Bereich ${fmt(p.IB)} A. Der Strompfad ist nicht überlastet.`, () => B.wattmeter({ ...o, I: `${fmt(p.I)} A` })],
    ]);
  },
  mi18: (p: P) => {
    const G = R.gZeiger(p.K, p.B), g = R.gZeiger(p.K, p.b), z = (x: number) => fmt(x, 3), A = { ...achse(p), einheit: 'V' };
    const gr: B.Band = { n: `Bereich ${p.B} V`, m: p.M, g: G, farbe: 'F' }, kl: B.Band = { n: `Bereich ${p.b} V`, m: p.M, g, farbe: 'M' };
    return E([
      [gegGes(`Genauigkeit ${fmt(p.K)} % vom Endwert, Anzeige ${fmt(p.M)} V, Bereiche ${p.b} V und ${p.B} V`, 'Fehlergrenzen und Grenzwerte'), () => B.baender([gr, kl], { ...A, band: false })],
      ['Vom Endwert heisst: Der Fehler hängt nur vom eingestellten Bereich ab. Die Anzeige spielt dafür keine Rolle.', mitZeilen(() => B.baender([gr, kl], { ...A, band: false }), ['G = Genauigkeit : 100 · Endwert'])],
      [`a) ${eq(`G = ${fmt(p.K)} : 100 · ${p.B} V = ${z(G)} V`)}`, res(() => B.baender([gr], A), `G = ±${z(G)} V`)],
      [`b) Nach unten: ${eq(`${fmt(p.M)} V − ${z(G)} V = ${z(p.M - G)} V`)}`, res(() => B.baender([gr], { ...A, grenzen: 3 }), `kleinster Wert = ${z(p.M - G)} V`)],
      [`c) Gleich rechnen mit dem kleinen Bereich: ${eq(`G = ${fmt(p.K)} : 100 · ${p.b} V = ${z(g)} V`)}`, res(() => B.baender([gr, kl], A), `G = ±${z(g)} V`)],
      [`d) Nach oben: ${eq(`${fmt(p.M)} V + ${z(g)} V = ${z(p.M + g)} V`)}`, res(() => B.baender([gr, kl], { ...A, grenzen: 3 }), `grösster Wert = ${z(p.M + g)} V`)],
      [`e) Das grüne Band ist zehnmal schmaler. Im Bereich ${p.b} V misst du genauer. Kontrolle: Auch der Endwert ist zehnmal kleiner.`, () => B.baender([gr, kl], { ...A, grenzen: 3 })],
    ]);
  },
  mi19: (p: P) => {
    const M = zahl(p.t), q = R.digit(p.d), a = (p.pz / 100) * M, G = a + p.n * q, o = { t: p.t, einheit: p.gr, genau: genau(p) }, b = (h = false): Bild => () => B.anzeige({ ...o, hervor: h });
    return E([
      [gegGes(`Anzeige ${p.t} ${p.gr}, ${genau(p)}`, 'Digit, beide Teile, Fehlergrenze'), b()],
      [`a) Schau auf die letzte Ziffer. Springt sie um 1, ändert sich der Wert um ${eq(`${fmt(q, 3)} ${p.gr}`)}. Das ist 1 Digit.`, b(true)],
      [`b) Prozent von der Anzeige: ${eq(`${fmt(p.pz)} : 100 · ${p.t} = ${fmt(a, 4)} ${p.gr}`)}`, res(b(), `Prozentteil = ${fmt(a, 4)} ${p.gr}`)],
      [`c) ${p.n} Digit: ${eq(`${p.n} · ${fmt(q, 3)} = ${fmt(p.n * q, 3)} ${p.gr}`)}`, res(b(true), `Digit-Teil = ${p.n} · ${fmt(q, 3)} = ${fmt(p.n * q, 3)} ${p.gr}`)],
      [`d) Zusammen: ${eq(`${fmt(a, 4)} + ${fmt(p.n * q, 3)} = ${fmt(G, 4)} ${p.gr}`)}`, res(b(), `G = ±${fmt(G, 4)} ${p.gr}`)],
      [`Kontrolle: ${fmt((G / M) * 100, 2)} % von der Anzeige sind etwas mehr als ${fmt(p.pz)} %. Das passt, denn die Digit kommen dazu.`, () => B.anzeige({ ...o, zeile: `± ${fmt(G, 3)} ${p.gr}` })],
    ]);
  },
  mi20: (p: P) => {
    const a = R.gZeiger(p.K, p.B), g = R.gDigital(p.pz, p.D, p.n, 0.01), ok = p.D - p.z <= a + g, D = p.D.toFixed(2).replace('.', ','), A = { von: 22, bis: 25, schritt: 0.5, einheit: 'V' };
    const Z: B.Band = { n: `Zeigergerät: ${fmt(p.z)} V`, m: p.z, g: a, farbe: 'F' }, I: B.Band = { n: `Digitalgerät: ${D} V`, m: p.D, g, farbe: 'L' };
    return E([
      [gegGes(`Zeiger ${fmt(p.z)} V (${fmt(p.K)} % von ${p.B} V), digital ${D} V (${genau(p)})`, 'Passen die Werte zusammen?'), () => B.baender([Z, I], { ...A, band: false })],
      [`a) Zeigergerät, vom Endwert: ${eq(`${fmt(p.K)} : 100 · ${p.B} V = ${fmt(a, 3)} V`)}`, res(() => B.baender([Z], { ...A, grenzen: 2 }), `G_Z = ±${fmt(a, 3)} V`)],
      [`b) Digitalgerät, von der Anzeige plus Digit: ${eq(`${fmt(p.pz)} : 100 · ${fmt(p.D)} V + ${p.n} · 0,01 V = ${fmt(g, 3)} V`)}`, res(() => B.baender([Z, I], { ...A, grenzen: 2 }), `G_D = ±${fmt(g, 3)} V`)],
      [`c) ${eq(`${fmt(p.D)} V − ${fmt(p.z)} V = ${fmt(p.D - p.z, 2)} V`)}`, res(() => B.baender([Z, I], A), `Unterschied = ${fmt(p.D - p.z, 2)} V`)],
      [`d) ${ok ? 'Die Bereiche überlappen sich (grün). Der wirkliche Wert kann dort liegen. Beide Geräte können gut sein.' : 'Die Bereiche berühren sich nicht. Mindestens ein Gerät ist ausserhalb seiner Grenzen. Lass beide kontrollieren.'}`, () => B.baender([Z, I], { ...A, grenzen: 2, schnitt: true })],
    ]);
  },
  mi21: (p: P) => {
    const s = R.parallaxe(p.h, p.w), S = `${fmt(s, 2)} mm`, o = { seite: p.seite, h: `h = ${fmt(p.h)} mm`, w: `${p.w}°` } as const, b = (x = {}): Bild => () => B.parallaxe({ ...o, ...x }), li = p.seite === 'links', u = (s / p.t) * p.u;
    return E([
      [gegGes(`${l(`h = ${fmt(p.h)} mm`)}, φ = ${p.w}°, 1 Skalenteil = ${fmt(p.t)} mm = ${fmt(p.u)} V`, `${l('s')} in mm, Fehler in V`), b()],
      [`Grün ist der richtige Blick, senkrecht. Die rote Blicklinie geht am Zeiger vorbei und trifft ${li ? 'rechts' : 'links'} davon auf die Skala.`, b({ s: 's' })],
      [`a) h liegt am Winkel an, s liegt ihm gegenüber: ${eq(`${l('s')} = ${fmt(p.h)} mm · tan ${p.w}° = ${l(S)}`)}`, res(b({ s: `s = ${S}` }), `s = ${fmt(p.h)} mm · tan ${p.w}° = ${S}`)],
      [`b) In Skalenteile umrechnen, dann in Volt: ${eq(`${fmt(s, 2)} : ${fmt(p.t)} · ${fmt(p.u)} V = ${fmt(u, 3)} V`)}`, res(b({ s: `s = ${S}` }), `Fehler = ${fmt(u, 3)} V`)],
      [`c) Die Skala wird nach rechts grösser. Von ${p.seite} liest du also ${li ? 'zu viel' : 'zu wenig'} ab.`, mitZeilen(b({ s: `s = ${S}` }), [li ? 'von links: zu viel' : 'von rechts: zu wenig'])],
      ['d) Spiegelskala: Bewege den Kopf, bis der Zeiger sein Spiegelbild verdeckt. Dann schaust du genau senkrecht.', b({ s: `s = ${S}`, spiegel: true })],
    ]);
  },
  mi22: (p: P) => {
    const w = (a: keyof typeof LAGEN) => 'abcd'[p.r.indexOf(a)];
    return E([
      [`${w('Ablesefehler')}) Das Gerät zeigt richtig, aber der Mensch liest falsch: Ablesefehler. Beispiel: schräger Blick.`, () => B.parallaxe({ seite: 'links', s: 's' })],
      [`${w('Anzeigefehler')}) Der Fehler steckt im Gerät selbst, zum Beispiel ein reibendes Lager: Anzeigefehler. Er steckt in der Genauigkeitsangabe.`, () => B.symbolgeraet({ werk: 'drehspul', stern: 'stern' })],
      [`${w('Einflussfehler')}) Etwas aus der Umgebung stört, zum Beispiel Kälte oder ein Magnetfeld: Einflussfehler.`, () => B.zange([{ n: 'Leiter L', rein: true }], { text: 'fremdes Feld' })],
      [`${w('Systemfehler')}) Die Messschaltung selbst verfälscht den Wert: Systemfehler. Hier misst A den Strom durch V mit.`, () => messen('strom')],
    ]);
  },
  mi23: (p: P) => {
    const k = p.r.indexOf('sinus'), q = p.r.indexOf('rechteck'), U = `${p.U} V`, a = fmt(1.11 * p.U);
    return E([
      [gegGes(`Scheitelwert ${U}, Anzeige = 1,11 · Mittelwert`, 'Anzeige und Effektivwert beim Rechteck'), () => B.formen(p.r, { U })],
      [`a) Der Faktor 1,11 ist für Sinus gemacht. Der Sinus ist Kurve ${'ABC'[k]}.`, () => B.formen(p.r, { U, hervor: [k] })],
      [`b) Das Rechteck (Kurve ${'ABC'[q]}) ist immer auf vollem Wert. Klappe die unteren Stücke nach oben: Der Mittelwert ist ${U}.`, () => B.formen(p.r, { U, hervor: [q] })],
      [`Das Gerät rechnet mal 1,11: ${eq(`1,11 · ${U} = ${a} V`)}`, res(() => B.formen(p.r, { U, hervor: [q] }), `Anzeige = 1,11 · ${U} = ${a} V`)],
      [`c) Für die Wärme ist die Richtung egal. Es heizt immer mit ${U}: ${eq(`${l('U_eff')} = ${l(U)}`)}`, res(() => B.formen(p.r, { U, hervor: [q] }), `U_eff = ${U}`)],
      ['d) Ein True-RMS-Gerät rechnet mit der wirklichen Kurve. Dann stimmen alle drei.', mitZeilen(() => B.formen(p.r, { U, hervor: [0, 1, 2] }), ['True RMS: alle drei richtig'])],
    ]);
  },
  mi24: (p: P) => {
    const o = { dU: `${p.dU} V`, dt: `${p.dt} ms` }, U = `${fmt(p.dU / 2)} V`, e = `${fmt(p.dU / 2 / W2)} V`, T = `${2 * p.dt} ms`, f = `${fmt(1000 / (2 * p.dt))} Hz`, wt = { U: `Û = ${U}`, eff: `U_eff = ${e}`, T: `T = ${T}` };
    const b = (...z: ('U' | 'T' | 'eff')[]): Bild => () => B.cursor({ ...o, zeige: z, werte: wt });
    return E([
      [gegGes(`${l(`ΔU = ${p.dU} V`)}, Δt = ${p.dt} ms`, 'falsche Zeilen, Û, U_eff, T, f'), b()],
      [`b) Die waagrechten Linien liegen ganz unten und ganz oben. Û zählt aber ab der Mitte: ${eq(`${l('Û')} = ${p.dU} V : 2 = ${l(U)}`)}. Zeile 1 ist falsch.`, b('U')],
      [`c) Die Formel in Zeile 2 stimmt. Mit dem richtigen Wert: ${eq(`${U} : √2 = ${l(e)}`)}`, res(b('U', 'eff'), `U_eff = ${U} : √2 = ${e}`)],
      [`d) Vom Maximum zum Minimum ist es erst eine halbe Periode: ${eq(`T = 2 · ${p.dt} ms = ${T}`)}. Zeile 3 ist falsch.`, b('T')],
      [`e) ${eq(`f = 1 : ${fmt((2 * p.dt) / 1000, 3)} s = ${f}`)}. Zuerst ms in s umrechnen.`, res(b('T'), `f = 1 : ${fmt((2 * p.dt) / 1000, 3)} s = ${f}`)],
      ['Kontrolle: U_eff muss kleiner als Û sein. Und in eine Periode gehören ein Bogen oben und ein Bogen unten.', b('U', 'eff', 'T')],
    ]);
  },
  mi25: (p: P) => {
    const d = p.e / p.T, u = R.pwmEff(p.U, d), Pm = (u * u) / p.R, o = { U: `${p.U} V`, d, ein: `${p.e} ms`, T: `${p.T} ms` }, b = (x = {}): Bild => () => B.pwm({ ...o, ...x }), M = `${fmt(p.U * d)} V`, e = `${fmt(u)} V`;
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, t_ein = ${p.e} ms, T = ${p.T} ms, R = ${p.R} Ω`, 'Anteil, U_m, U_eff, P'), b()],
      [`a) ${eq(`${p.e} ms : ${p.T} ms · 100 % = ${fmt(d * 100, 1)} %`)}. Nur so lange ist eingeschaltet.`, b({ flaeche: true })],
      [`b) Verteile die Rechtecke gleichmässig über die ganze Zeit: ${eq(`${p.U} V · ${fmt(d, 2)} = ${l(M)}`)}`, b({ flaeche: true, mittel: M })],
      [`c) Für die Wärme zählt U². Darum kommt die Wurzel dazu: ${eq(`${p.U} V · √${fmt(d, 2)} = ${l(e)}`)}`, b({ flaeche: true, mittel: M, eff: e })],
      [`d) ${eq(`${v('P')} = (${e})² : ${p.R} Ω = ${v(fmt(Pm) + ' W')}`)}`, res(b({ eff: e }), `P = (${e})² : ${p.R} Ω = ${fmt(Pm)} W`)],
      [`Kontrolle: Eingeschaltet sind es ${eq(`(${p.U} V)² : ${p.R} Ω = ${fmt(p.U ** 2 / p.R)} W`)}. Davon ${fmt(d * 100, 1)} % gibt wieder ${fmt(Pm)} W.`, res(b({ flaeche: true }), `${fmt(p.U ** 2 / p.R)} W · ${fmt(d, 2)} = ${fmt(Pm)} W`)],
    ]);
  },
};
