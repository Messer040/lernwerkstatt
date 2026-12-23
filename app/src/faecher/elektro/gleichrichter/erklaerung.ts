// Bild-Erklärung zu «Dioden und Gleichrichter» im Prüfungsstil. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { kurvenText, leuchtText, PAAR, testText } from './aufgaben';
import { AUSSAGEN, blockText, innen, LAST, punkte, schutzText } from './aufgaben-2';
import { elko, mA, mittelB2, mittelE1, spitze, welle } from './rechnen';
import { fertig } from './verdrahten';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const R = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const AB = 'ABC';

export const SCHRITTE: SchrittMap = {
  gl1: (p) => {
    const b = (o: Parameters<typeof B.symbolBild>[0]): Bild => () => B.symbolBild({ kehr: p.kehr, ...o }), [k, a] = p.kehr ? ['1', '2'] : ['2', '1'];
    return E([
      ['Das Schaltzeichen ist ein Pfeil vor einer Wand. Der Pfeil zeigt die erlaubte Richtung.', b({ frage: true })],
      [`a) Die «Wand» ist die Kathode: Anschluss ${k}. Die flache Seite des Dreiecks ist die Anode: Anschluss ${a}.`, b({})],
      [`b) Der Strom fliesst in Richtung der Spitze, also von ${a} nach ${k}.`, b({ weg: true })],
      ['c) Der Ring sitzt auf der gleichen Seite wie der Strich. So findest du die Kathode am echten Bauteil.', hebe(b({ weg: true }), 'Kathode')],
      ['Achtung: Der Ring heisst nicht «plus». Damit die Diode leitet, muss plus an die Anode, also gegenüber vom Ring.', hebe(b({}), 'Anode')],
    ]);
  },
  gl2: (p) => E([
    ['Der Strom will von +24 V oben nach 0 V unten. Auf dem Weg liegen Dioden.', () => B.lampenBild(p.z)],
    ...p.z.map((z: B.Zweig, i: number): [string, Bild] => [`–PF${i + 1}: ${leuchtText[z]} Sie ${B.leitet(z) ? 'leuchtet' : 'bleibt dunkel'}.`, B.leitet(z) ? () => B.lampenBild(p.z, { an: true, nur: i }) : hebe(() => B.lampenBild(p.z), `–PF${i + 1}`)]),
    ['Merke: In Reihe genügt eine gesperrte Diode, dann ist alles dunkel. Parallel genügt eine leitende.', () => B.lampenBild(p.z, { an: true })],
  ]),
  gl3: () => E([
    ['Rechts vom Nullpunkt liegt die Spannung in Durchlassrichtung an, links in Sperrrichtung. Nach oben geht der Strom.', () => B.bereiche({ nr: true })],
    ['a) Bei 1 liegt die Kurve auf der Achse. Es fliesst fast kein Strom: Sperrbereich.', () => B.bereiche({ an: 1 })],
    ['b) und d) Bei 2 beginnt der Strom zu steigen. Das ist die Schleusenspannung, bei Silizium etwa 0,7 V.', () => B.bereiche({ an: 2 })],
    ['Bei 3 leitet die Diode gut. Die Spannung steigt nur noch wenig: Durchlassbereich.', () => B.bereiche({ an: 3 })],
    ['c) Bei 4 ist die Sperrspannung zu gross. Der Strom bricht durch: Durchbruch. Eine normale Diode geht dabei kaputt.', () => B.bereiche({ an: 4 })],
  ]),
  gl4: (p) => {
    const u = +B.uF(p.I).toFixed(2), k = (o: P): Bild => () => B.kennlinie({ I: p.I, ...o });
    return E([
      [gegGes(`Kennlinie, ${m(`I_F = ${p.I} A`)}`, `${l('U_F')} und ${v('P_V')}`), k({ zeig: 0 })],
      [`Suche ${m(`${p.I} A`)} auf der senkrechten Achse. Geh waagrecht bis zur Kurve.`, k({ zeig: 1 })],
      [`a) Vom Punkt senkrecht nach unten. Dort steht ${l(`U_F = ${fmt(u, 1)} V`)}. Ein kleines Kästchen ist 0,1 V breit.`, k({ zeig: 2 })],
      [`b) Leistung ist Spannung mal Strom. Im Bild ist das die orange Fläche: ${eq(`${v('P_V')} = ${fmt(u, 1)} V · ${p.I} A = ${v(fmt(u * p.I, 1) + ' W')}`)}`, R(k({ zeig: 2, pv: 'P_V' }), `P_V = ${fmt(u, 1)} V · ${p.I} A`, `P_V = ${fmt(u * p.I, 1)} W`)],
      ['c) Doppelter Strom: Die Fläche wird doppelt so hoch und auch etwas breiter. Also mehr als doppelt so viel Wärme.', k({ zeig: 2, pv: 'P_V' })],
      [`Kontrolle: Mit der Faustregel 0,7 V gibt es ${fmt(0.7 * p.I, 1)} W. Die gleiche Grössenordnung, das passt.`, k({ zeig: 2 })],
    ]);
  },
  gl5: (p) => {
    const b = (an?: number): Bild => () => B.testBild(p.r.map((x: string): [string, string] => (x === 'gut' ? [p.u, 'OL'] : x === 'kurz' ? ['0,00', '0,00'] : ['OL', 'OL'])), { an });
    return E([
      ['Du misst jede Diode zweimal, mit vertauschten Spitzen. Eine gute Diode zeigt zwei verschiedene Ergebnisse.', b()],
      ...p.r.map((x: 'gut', i: number): [string, Bild] => [`Diode ${AB[i]}: ${testText[x].why} Urteil: ${testText[x].opt}.`, b(i)]),
      ['Merke: Zwei gleiche Anzeigen heissen kaputt. Miss nur ohne Spannung und mit ausgebauter Diode, sonst misst du die Schaltung mit.', b()],
    ]);
  },
  gl6: (p) => {
    const [a, c] = PAAR[p.hw as 1 | 2], n = p.n as string[];
    return E([
      [`${p.hw === 1 ? 'Oben' : 'Unten'} ist gerade plus. Dort startet der Strom.`, () => B.b2Bild({ namen: n, pol: p.hw })],
      [`Am Eckpunkt gibt es zwei Dioden. Nur bei ${n[a]} zeigt die Spitze vom Eckpunkt weg. Dort geht es weiter zur Klemme +.`, hebe(() => B.b2Bild({ namen: n, pol: p.hw }), n[a])],
      [`Durch die Last und zurück zur Klemme −. Von dort führt ${n[c]} zum Transformator. a) Es leiten ${[n[a], n[c]].sort().join(' und ')}.`, () => B.b2Bild({ namen: n, weg: p.hw })],
      ['c) In der nächsten Halbwelle tauschen plus und minus. Jetzt leiten die anderen zwei Dioden.', () => B.b2Bild({ namen: n, weg: p.hw === 1 ? 2 : 1 })],
      ['b) Vergleiche die Last in beiden Bildern: Der Strom fliesst jedes Mal von oben nach unten. Genau das ist Gleichrichten.', () => B.b2Bild({ namen: n, weg: p.hw })],
    ]);
  },
  gl7: (p) => E([
    ['Frag dich bei jeder Kurve: Geht sie unter die Nulllinie? Gibt es Pausen? Fällt sie bis auf 0 V?', () => B.kurvenBild(p.k)],
    ...(['AC', 'E1', 'B2', 'C'] as B.Kurve[]).map((x): [string, Bild] => [`${kurvenText[x][1]} Also gehört Kurve ${'ABCD'[p.k.indexOf(x)]} zu «${kurvenText[x][0]}».`, () => B.kurvenBild(p.k, { an: p.k.indexOf(x) })]),
  ]),
  gl8: (p) => E([
    ['Regel für jede Brücke: Alle vier Spitzen zeigen zur Plus-Klemme. So sieht die richtige Brücke aus.', () => B.b2Bild()],
    [`Vergleiche mit der gelöteten Brücke: ${B.NAMEN[p.f]} zeigt in die Gegenrichtung.`, hebe(() => B.b2Bild({ falsch: p.f }), B.NAMEN[p.f])],
    [`${p.f === 0 || p.f === 2 ? 'Ist unten plus' : 'Ist oben plus'}, dann führen zwei Dioden hintereinander direkt zum anderen Anschluss. Der Strom trifft die Last nicht: Kurzschluss.`, () => B.b2Bild({ falsch: p.f, pol: p.f === 0 || p.f === 2 ? 2 : 1, kurz: true })],
    ['In der anderen Halbwelle sperrt die verkehrte Diode. Es fliesst nichts. Der Kurzschluss kommt also in jeder zweiten Halbwelle.', () => B.b2Bild({ falsch: p.f, pol: p.f === 0 || p.f === 2 ? 1 : 2 })],
  ]),
  gl9: (p) => {
    const d = mittelB2(p.us), i = mA(d, p.r), v1 = (o = {}): Bild => () => B.verlaufBild('E1', { dach: 'Û', ...o }), v2 = (o = {}): Bild => () => B.verlaufBild('B2', { dach: 'Û', ...o });
    return E([
      [gegGes(`${l(`U_S = ${p.us} V`)}, R_L = ${p.r} Ω`, `Mittelwert ${l('U_d')} bei E1 und B2, Strom ${m('I')}`), () => B.e1Bild({ us: `U_S = ${p.us} V`, ul: 'U_d', rl: 'R_L' })],
      ['Mittelwert heisst: Berge abtragen und Täler füllen, bis alles gleich hoch ist. Bei E1 fehlt jede zweite Halbwelle.', v1()],
      [`a) ${eq(`${l('U_d')} = 0,45 · ${p.us} V = ${l(fmt(mittelE1(p.us)) + ' V')}`)}`, R(v1({ mittel: 'U_d' }), `U_d = 0,45 · ${p.us} V`, `U_d = ${fmt(mittelE1(p.us))} V`)],
      [`b) B2 nutzt beide Halbwellen, also doppelt so viel: ${eq(`${l('U_d')} = 0,9 · ${p.us} V = ${l(fmt(d) + ' V')}`)}`, R(v2({ mittel: 'U_d' }), `U_d = 0,9 · ${p.us} V`, `U_d = ${fmt(d)} V`)],
      [`c) ${eq(`${m('I')} = ${fmt(d)} V : ${p.r} Ω = ${fmt(i / 1000, 4)} A = ${m(fmt(i) + ' mA')}`)}`, R(() => B.b2Bild({ us: `U_S = ${p.us} V`, ul: `${fmt(d)} V`, rl: 'R_L', il: 'I' }), `I = ${fmt(d)} V : ${p.r} Ω`, `I = ${fmt(i)} mA`)],
      [`Kontrolle: Der Mittelwert liegt immer unter dem Scheitelwert √2 · ${p.us} V = ${fmt(Math.SQRT2 * p.us)} V. Und b) ist genau das Doppelte von a).`, v2({ mittel: 'U_d' })],
    ]);
  },
  gl10: (p) => {
    const a = p.ud / 0.9, c = (p.ud + 1.4) / 0.9, b = (us: string, o = {}): Bild => () => B.b2Bild({ us, ul: `${p.ud} V`, ...o });
    return E([
      [gegGes(`Mittelwert ${l(`U_d = ${p.ud} V`)}, Brücke B2, je Diode 0,7 V`, l('U_S')), b('U_S = ?')],
      ['Der Mittelwert ist 90 % von U_S. U_S muss also etwas grösser sein. Darum teilst du durch 0,9.', () => B.verlaufBild('B2', { mittel: `${p.ud} V`, dach: 'Û' })],
      [`a) ${eq(`${l('U_S')} = ${p.ud} V : 0,9 = ${l(fmt(a) + ' V')}`)}`, R(b('U_S = ?'), `U_S = ${p.ud} V : 0,9`, `U_S = ${fmt(a)} V`)],
      ['b) Verfolge den Strom: Hinweg eine Diode, Rückweg eine Diode. Das macht 2 · 0,7 V = 1,4 V.', b('U_S = ?', { weg: 1 })],
      [`c) Der Transformator muss diesen Verlust auch noch liefern: ${eq(`${l('U_S')} = (${p.ud} V + 1,4 V) : 0,9 = ${l(fmt(c) + ' V')}`)}`, R(b('U_S = ?', { weg: 1 }), `U_S = (${p.ud} V + 1,4 V) : 0,9`, `U_S = ${fmt(c)} V`)],
      [`Kontrolle rückwärts: 0,9 · ${fmt(c)} V − 1,4 V = ${fmt(0.9 * c - 1.4)} V. Das ist der verlangte Mittelwert.`, b(`U_S = ${fmt(c)} V`, { weg: 1 })],
    ]);
  },
  gl11: (p) => {
    const us = `U_S = ${p.us} V`, ist = `${fmt(mittelE1(p.us))} V`, soll = `${fmt(mittelB2(p.us))} V`;
    return E([
      [gegGes(`${l(us)}, gemessen ${l(ist)}, 50 Hz`, 'Sollwert, Fehler, Halbwellen pro Sekunde'), () => B.b2Bild({ us, ul: ist })],
      [`a) Eine gesunde Brücke liefert ${eq(`${l('U_d')} = 0,9 · ${p.us} V = ${l(soll)}`)}`, R(() => B.b2Bild({ us, ul: soll }), `U_d = 0,9 · ${p.us} V`, `U_d = ${soll}`)],
      [`b) Gemessen ist genau die Hälfte. Das ist der Wert von E1: 0,45 · ${p.us} V = ${ist}. Es fehlt also jede zweite Halbwelle.`, () => B.verlaufBild('E1', { mittel: ist })],
      ['Fällt eine Diode aus, ist ihr ganzes Paar unterbrochen. In dieser Halbwelle fliesst nichts mehr.', () => B.b2Bild({ us, defekt: 0, pol: 1 })],
      ['Das andere Paar arbeitet weiter. Ein Kurzschluss passt nicht: Dann hätte die Sicherung ausgelöst.', () => B.b2Bild({ us, defekt: 0, weg: 2 })],
      ['c) 50 Perioden pro Sekunde mal zwei Halbwellen: 2 · 50 = 100 pro Sekunde.', () => B.verlaufBild('B2', { mittel: soll, zeit: '10 ms' })],
      ['d) Jede zweite fehlt: 100 : 2 = 50 pro Sekunde. Kontrolle: Halb so viele Halbwellen geben die halbe Spannung. Passt.', () => B.verlaufBild('E1', { mittel: ist, dach: 'Û' })],
    ]);
  },
  gl12: (p) => E([
    ['Schau zuerst nur die Dioden an. Wo sind freie Striche (Kathoden), wo freie Dreieckseiten (Anoden)?', () => fertig(p.kehr, 0)],
    ['Der Transformator kommt an die zwei Mittelpunkte. Jeder Mittelpunkt ist einmal plus und einmal minus.', () => fertig(p.kehr, 2)],
    [`Aus den Kathoden kommt immer Strom heraus. Verbinde –R1 oben mit –${p.kehr ? 'R4 unten' : 'R3 oben'} und führe sie zu plus an der Last.`, () => fertig(p.kehr, 4)],
    [`In die Anoden fliesst der Strom zurück. Verbinde –R2 unten mit –${p.kehr ? 'R3 oben' : 'R4 unten'} und führe sie zu minus an der Last.`, () => fertig(p.kehr, 6)],
    ['Vergleiche mit der Raute: Es ist die gleiche Schaltung, nur anders gezeichnet.', () => B.b2Bild({ weg: 1 })],
  ]),
  gl13: (p) => {
    const a = welle(p.I, 10, p.C1), b = welle(p.I, 10, p.C2), k = (o = {}): Bild => () => B.verlaufBild('C', { du: 'ΔU', ...o });
    return E([
      [gegGes(`${m(`I_L = ${p.I} mA`)}, t = 10 ms, C = ${p.C1} µF und ${fmt(p.C2)} µF`, v('ΔU')), k({ phasen: 'nr' })],
      ['Der Kondensator ist ein Tank. In Phase 1 füllt ihn der Gleichrichter ganz kurz.', k({ phasen: 'name', an: 1 })],
      ['a) In Phase 2 speist er die Last allein. Die Spannung sinkt: Er entlädt sich.', k({ phasen: 'name', an: 2 })],
      [`b) ${eq(`${v('ΔU')} = ${p.I} mA · 10 ms : ${p.C1} µF = ${v(fmt(a, a < 1 ? 3 : 2) + ' V')}`)}. Die Einheiten passen: mA · ms = µAs, durch µF gibt V.`, R(k({ zeit: '10 ms' }), `ΔU = ${p.I} mA · 10 ms : ${p.C1} µF`, `ΔU = ${fmt(a, a < 1 ? 3 : 2)} V`)],
      [`c) Grösserer Tank, kleinere Schwankung: ${eq(`${v('ΔU')} = ${p.I} mA · 10 ms : ${p.C2} µF = ${v(fmt(b, b < 1 ? 3 : 2) + ' V')}`)}`, R(k({ tief: 0.93 }), `ΔU = ${p.I} mA · 10 ms : ${p.C2} µF`, `ΔU = ${fmt(b, b < 1 ? 3 : 2)} V`)],
      [`d) Nach C umstellen: ${eq(`C = ${p.I} mA · 10 ms : ${fmt(p.z)} V = ${fmt((p.I * 10) / p.z)} µF`)}`, R(k({ du: `${fmt(p.z)} V` }), `C = ${p.I} mA · 10 ms : ${fmt(p.z)} V`, `C = ${fmt((p.I * 10) / p.z)} µF`)],
      [`e) Doppelter Strom leert den Tank doppelt so schnell: ΔU wird doppelt so gross. Kontrolle: ${fmt(p.C2)} µF ist ${fmt(p.C2 / p.C1)}-mal grösser, ΔU ist ${fmt(a / b)}-mal kleiner.`, k({ tief: 0.6 })],
    ]);
  },
  gl14: (p) => {
    const u = Math.SQRT2 * p.us, c = spitze(p.us), n = elko(c), us = `U_S = ${p.us} V`, b = (o = {}): Bild => () => B.b2Bild({ us, ul: 'U_C', c: '–C1', cplus: 'o', ...o });
    return E([
      [gegGes(`${l(us)}, 2 Dioden zu 0,7 V, 20 % Reserve`, `Û, ${l('U_C')} und Nennspannung`), b()],
      ['Der Kondensator lädt sich bis zur Spitze auf und hält sie. Darum zählt der Scheitelwert, nicht der Effektivwert.', () => B.verlaufBild('C', { dach: 'U_C', tief: 0.9 })],
      [`a) ${eq(`Û = √2 · ${p.us} V = ${l(fmt(u) + ' V')}`)}`, R(b(), `Û = √2 · ${p.us} V`, `Û = ${fmt(u)} V`)],
      [`b) Unterwegs liegen zwei Dioden: ${eq(`${l('U_C')} = ${fmt(u)} V − 1,4 V = ${l(fmt(c) + ' V')}`)}`, R(b({ weg: 1 }), `U_C = ${fmt(u)} V − 2 · 0,7 V`, `U_C = ${fmt(c)} V`)],
      [`c) Mit Reserve: ${eq(`1,2 · ${fmt(c)} V = ${fmt(1.2 * c)} V`)}. Nimm den nächsten grösseren Wert: ${n} V.`, R(b({ ul: `${fmt(c)} V` }), `1,2 · ${fmt(c)} V = ${fmt(1.2 * c)} V`, `gewählt: ${n} V`)],
      ['d) Plus des Kondensators gehört an die Klemme +. Warnung: Verpolt wird er heiss und kann platzen.', hebe(b({ ul: `${fmt(c)} V` }), '–C1')],
    ]);
  },
  gl15: (p) => {
    const q = punkte(p.u), a = q[0][0], b = q[2][0], ri = innen(p.u), pw = p.u[2] ** 2 / LAST[2], L = (n: number): Bild => () => B.lastlinie(q, { n });
    return E([
      [gegGes('drei Spannungen an drei Widerständen', 'Ströme, R_i, P und die Kennlinie'), () => B.b2Bild({ ul: 'U_L', c: '–C1', il: 'I_L' })],
      [`a) Erster Punkt: ${eq(`${m('I_L')} = ${fmt(p.u[0], 1)} V : 2000 Ω = ${m(fmt(a, 1) + ' mA')}`)}`, R(L(1), `I_L = ${fmt(p.u[0], 1)} V : 2000 Ω`, `I_L = ${fmt(a, 1)} mA`)],
      [`b) Letzter Punkt: ${eq(`${m('I_L')} = ${fmt(p.u[2], 1)} V : 680 Ω = ${m(fmt(b, 1) + ' mA')}`)}`, R(L(3), `I_L = ${fmt(p.u[2], 1)} V : 680 Ω`, `I_L = ${fmt(b, 1)} mA`)],
      ['e) Die Punkte geben fast eine Gerade, die leicht abfällt. Mehr Strom, weniger Spannung.', L(3)],
      [`c) Die Steigung ist der Innenwiderstand: ${eq(`R_i = ${fmt(p.u[0] - p.u[2], 1)} V : ${fmt((b - a) / 1000, 4)} A = ${fmt(ri)} Ω`)}`, R(L(3), `ΔU = ${fmt(p.u[0] - p.u[2], 1)} V, ΔI = ${fmt(b - a, 1)} mA`, `R_i = ${fmt(ri)} Ω`)],
      [`d) ${eq(`${v('P')} = (${fmt(p.u[2], 1)} V)² : 680 Ω = ${v(fmt(pw, 3) + ' W')}`)}`, R(() => B.b2Bild({ ul: `${fmt(p.u[2], 1)} V`, c: '–C1', il: `${fmt(b, 0)} mA` }), `P = (${fmt(p.u[2], 1)} V)² : 680 Ω`, `P = ${fmt(pw, 3)} W`)],
      [`Kontrolle: U · I gibt dasselbe: ${fmt(p.u[2], 1)} V · ${fmt(b / 1000, 4)} A = ${fmt((p.u[2] * b) / 1000, 3)} W.`, () => B.b2Bild({ ul: `${fmt(p.u[2], 1)} V`, c: '–C1', il: `${fmt(b, 0)} mA` })],
    ]);
  },
  gl16: () => {
    const b = (an: number | undefined, g: [string, string, string]): Bild => () => B.b2Bild({ stellen: true, an, geraete: g });
    return E([
      ['Zwei Fragen pro Stelle: Liegt sie in Reihe oder parallel? Liegt sie vor oder nach den Dioden?', b(undefined, ['1', '2', '3'])],
      ['a) Stelle 1: parallel zum Transformator, vor den Dioden. Also Spannungsmesser im Bereich V~.', b(0, ['V', '2', '3'])],
      ['b) Stelle 2: in der Leitung zur Last, also in Reihe. Nach den Dioden: Strommesser im Bereich A⎓.', b(1, ['V', 'A', '3'])],
      ['c) Stelle 3: parallel zur Last, nach den Dioden. Also Spannungsmesser im Bereich V⎓.', b(2, ['V', 'A', 'V'])],
      ['d) Warnung: Ein Strommesser an Stelle 3 wirkt wie ein Draht von plus nach minus. Das ist ein Kurzschluss.', b(2, ['V', 'A', 'A'])],
    ]);
  },
  gl17: (p) => {
    const g = p.a.indexOf('gut'), x = p.a.indexOf('verpolt'), r = p.a.indexOf('reihe');
    return E([
      ['Im Betrieb soll die Diode nichts tun. Erst nach dem Ausschalten soll sie leiten.', () => B.schutzReihe(p.a)],
      [`Schema ${AB[r]}: ${schutzText.reihe}`, () => B.schutzReihe(p.a, { an: r })],
      [`b) Schema ${AB[x]}: ${schutzText.verpolt}`, () => B.schutzBild('verpolt', { zustand: 'ein' })],
      [`a) Schema ${AB[g]} ist richtig. ${schutzText.gut}`, () => B.schutzReihe(p.a, { an: g })],
      ['c) Nach dem Ausschalten fliesst der Strom in der Spule gleich weiter nach unten. Durch die Diode kommt er wieder nach oben.', () => B.schutzBild('gut', { zustand: 'aus' })],
    ]);
  },
  gl18: (p) => {
    const I = 24 / p.rs, U = I * p.rl, t = { rs: `${p.rs} Ω`, rl: `${p.rl} Ω` }, i = `${fmt(I * 1000)} mA`;
    return E([
      [gegGes(`${l('U = 24 V')}, Spule ${p.rs} Ω, Leuchte ${p.rl} Ω`, 'Spannungen beim Ausschalten'), () => B.leuchteBild({ ...t, zustand: 'ein' })],
      [`a) Vorher liegen 24 V an der Spule: ${eq(`${m('I')} = 24 V : ${p.rs} Ω = ${fmt(I, 3)} A = ${m(i)}`)}`, R(() => B.leuchteBild({ ...t, zustand: 'ein', is: i }), `I = 24 V : ${p.rs} Ω`, `I = ${i}`)],
      ['–SF1 öffnet. Die Spule treibt ihren Strom weiter. Der einzige Weg führt durch die Leuchte, und zwar von unten nach oben.', () => B.leuchteBild({ ...t, zustand: 'aus', is: i })],
      [`b) ${eq(`${l('U_PF')} = ${fmt(I, 3)} A · ${p.rl} Ω = ${l(fmt(U) + ' V')}`)}. Das ist viel mehr als 24 V, darum blitzt sie auf.`, R(() => B.leuchteBild({ ...t, zustand: 'aus', ul: `${fmt(U)} V` }), `U_PF = ${fmt(I, 3)} A · ${p.rl} Ω`, `U_PF = ${fmt(U)} V`)],
      [`c) Unten an der Leuchte ist jetzt plus. Am Taster liegen beide Spannungen: ${eq(`${l('U_SF')} = 24 V + ${fmt(U)} V = ${l(fmt(24 + U) + ' V')}`)}`, R(() => B.leuchteBild({ ...t, zustand: 'aus', ul: `${fmt(U)} V`, uk: `${fmt(24 + U)} V` }), `U_SF = 24 V + ${fmt(U)} V`, `U_SF = ${fmt(24 + U)} V`)],
      [`d) und e) Mit Freilaufdiode bleiben an Spule und Leuchte 0,7 V. Die Leuchte geht sofort aus. ${eq(`${l('U_SF')} = 24 V + 0,7 V = ${l('24,7 V')}`)}`, R(() => B.leuchteBild({ zustand: 'aus', frei: true, uk: '24,7 V' }), 'U_SF = 24 V + 0,7 V', 'U_SF = 24,7 V')],
      [`Kontrolle: Der Leuchtenwiderstand ist ${fmt(p.rl / p.rs)}-mal so gross wie der Spulenwiderstand. Also ist auch die Spannung ${fmt(p.rl / p.rs)}-mal 24 V.`, () => B.leuchteBild({ ...t, zustand: 'aus', ul: `${fmt(U)} V` })],
    ]);
  },
  gl19: (p) => {
    const b = (zustand?: 'ein' | 'aus', an?: number): Bild => () => B.schutzReihe(['gut', 'varistor'], { zustand, an, titel: ['Diode', 'Varistor'] });
    return E([
      ['Im Betrieb fliesst der Strom nur durch die Spule. Diode und Varistor tun nichts.', b('ein')],
      ['Nach dem Ausschalten kreist der Strom durch Spule und Schutzbauteil, bis das Magnetfeld weg ist.', b('aus')],
      ...p.a.map((i: number, n: number): [string, Bild] => [`${'abcd'[n]}) ${AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[i][2]}`, b('aus', /Varistor/.test(AUSSAGEN[i][0]) ? 1 : 0)]),
    ]);
  },
  gl20: (p) => {
    const I = mA(p.UE - p.UZ, p.RV), L = mA(p.UZ, p.RL), uz = fmt(p.UZ, 1), g = { UE: `${p.UE} V`, RV: `${p.RV} Ω`, UZ: `${uz} V` }, b = (o = {}): Bild => () => B.zBild({ ...g, ...o });
    return E([
      [gegGes(`${l(`U_E = ${p.UE} V`)}, ${l(`U_Z = ${uz} V`)}, R_V = ${p.RV} Ω, R_L = ${p.RL} Ω`, 'I, P_Z, I_L, I_Z'), b({ last: true, RL: `${p.RL} Ω` })],
      [`Die Z-Diode hält unten ${uz} V fest. Am Vorwiderstand –R1 liegt der Rest: ${eq(`${p.UE} V − ${uz} V = ${fmt(p.UE - p.UZ, 1)} V`)}`, hebe(b(), '–R1')],
      [`a) ${eq(`${m('I')} = ${fmt(p.UE - p.UZ, 1)} V : ${p.RV} Ω = ${m(fmt(I) + ' mA')}`)}`, R(b({ I: 'I' }), `I = ${fmt(p.UE - p.UZ, 1)} V : ${p.RV} Ω`, `I = ${fmt(I)} mA`)],
      [`b) Ohne Last muss alles durch die Z-Diode: ${eq(`${v('P_Z')} = ${uz} V · ${fmt(I)} mA = ${v(fmt(I * p.UZ) + ' mW')}`)}`, R(b({ I: `${fmt(I)} mA`, IZ: `${fmt(I)} mA` }), `P_Z = ${uz} V · ${fmt(I)} mA`, `P_Z = ${fmt(I * p.UZ)} mW`)],
      [`c) Die Last liegt parallel, an ihr sind auch ${uz} V: ${eq(`${m('I_L')} = ${uz} V : ${p.RL} Ω = ${m(fmt(L) + ' mA')}`)}`, R(b({ last: true, RL: `${p.RL} Ω`, I: `${fmt(I)} mA`, IL: `${fmt(L)} mA` }), `I_L = ${uz} V : ${p.RL} Ω`, `I_L = ${fmt(L)} mA`)],
      [`d) Am Knoten teilt sich der Strom: ${eq(`${m('I_Z')} = ${fmt(I)} mA − ${fmt(L)} mA = ${m(fmt(I - L) + ' mA')}`)}`, R(b({ last: true, RL: `${p.RL} Ω`, I: `${fmt(I)} mA`, IL: `${fmt(L)} mA`, IZ: `${fmt(I - L)} mA` }), `I_Z = ${fmt(I)} mA − ${fmt(L)} mA`, `I_Z = ${fmt(I - L)} mA`)],
      [`Kontrolle: ${fmt(I - L)} mA + ${fmt(L)} mA = ${fmt(I)} mA. Es bleibt Strom übrig, also regelt die Z-Diode noch.`, b({ last: true, RL: `${p.RL} Ω`, I: `${fmt(I)} mA`, IL: `${fmt(L)} mA`, IZ: `${fmt(I - L)} mA` })],
    ]);
  },
  gl21: (p) => {
    const u = p.UE - p.UZ, i = p.IL + p.IZ, r = (u / i) * 1000, P = (u * u) / p.e, uz = fmt(p.UZ, 1), g = { UE: `${p.UE} V`, UZ: `${uz} V`, last: true }, b = (o = {}): Bild => () => B.zBild({ ...g, ...o });
    return E([
      [gegGes(`${l(`U_E = ${p.UE} V`)}, ${l(`U_Z = ${uz} V`)}, ${m(`I_L = ${p.IL} mA`)}, ${m(`I_Z = ${p.IZ} mA`)}`, 'R_V, Normwert, P'), b({ RV: '? Ω', IL: `${p.IL} mA`, IZ: `${p.IZ} mA` })],
      [`Durch den Vorwiderstand fliessen beide Ströme zusammen: ${eq(`${p.IL} mA + ${p.IZ} mA = ${i} mA`)}`, b({ RV: '? Ω', I: `${i} mA`, IL: `${p.IL} mA`, IZ: `${p.IZ} mA` })],
      [`An ihm liegt der Rest der Spannung: ${eq(`${p.UE} V − ${uz} V = ${fmt(u, 1)} V`)}`, hebe(b({ RV: '? Ω', I: `${i} mA` }), '–R1')],
      [`a) ${eq(`R_V = ${fmt(u, 1)} V : ${fmt(i / 1000, 3)} A = ${fmt(r)} Ω`)}`, R(b({ RV: '? Ω', I: `${i} mA` }), `R_V = ${fmt(u, 1)} V : ${fmt(i / 1000, 3)} A`, `R_V = ${fmt(r)} Ω`)],
      [`b) Ein grösserer Widerstand liesse zu wenig Strom durch. Darum nimmst du den nächsten kleineren Normwert: ${p.e} Ω.`, b({ RV: `${p.e} Ω` })],
      [`c) ${eq(`${v('P')} = (${fmt(u, 1)} V)² : ${p.e} Ω = ${v(fmt(P, 3) + ' W')}`)}. d) Der nächste grössere Wert ist ${p.p}.`, R(b({ RV: `${p.e} Ω` }), `P = (${fmt(u, 1)} V)² : ${p.e} Ω = ${fmt(P, 3)} W`, `gewählt: ${p.p}`)],
      [`Kontrolle: Mit ${p.e} Ω fliessen ${fmt((u / p.e) * 1000)} mA. Für die Z-Diode bleiben ${fmt((u / p.e) * 1000 - p.IL)} mA, das sind mindestens ${p.IZ} mA.`, b({ RV: `${p.e} Ω`, I: `${fmt((u / p.e) * 1000)} mA`, IL: `${p.IL} mA`, IZ: `${fmt((u / p.e) * 1000 - p.IL)} mA` })],
    ]);
  },
  gl22: (p) => {
    const a = mA(p.UE - p.UZ, p.RV), k = mA(p.UE, p.RV), b = (o = {}): Bild => () => B.zKennlinie(p, o);
    return E([
      [gegGes(`Kennlinie, ${l(`U_E = ${p.UE} V`)}`, 'U_Z, I_L max, I_K, R_V'), b()],
      [`a) Links ist die Kennlinie waagrecht. Dort hält die Z-Diode die Spannung: ${l(`U_Z = ${p.UZ} V`)}`, b({ an: 1 })],
      [`b) Am Knick bekommt die Last den ganzen Strom. Lies unten ab: ${m(`I_L max = ${fmt(a)} mA`)}`, b({ knick: true })],
      [`c) Kurzschluss heisst 0 V am Ausgang. Die Linie trifft die Achse bei ${m(`I_K = ${fmt(k)} mA`)}`, b({ knick: true, ik: true })],
      [`d) Dann liegt ${l('U_E')} ganz am Vorwiderstand: ${eq(`R_V = ${p.UE} V : ${fmt(k / 1000, 3)} A = ${p.RV} Ω`)}`, R(b({ ik: true }), `R_V = ${p.UE} V : ${fmt(k / 1000, 3)} A`, `R_V = ${p.RV} Ω`)],
      ['e) Rechts vom Knick reicht die Spannung nicht mehr für die Z-Diode. Sie sperrt, nur R_V bestimmt den Strom.', b({ an: 2 })],
      [`Kontrolle: Verlängere die schräge Linie nach links. Sie trifft die Spannungsachse bei ${p.UE} V, genau bei U_E.`, b({ gerade: true })],
    ]);
  },
  gl23: (p) => {
    const t = { typ: p.UA === 5 ? '7805' : '7812', UE: `${p.UE} V`, UA: `${p.UA} V`, IL: `${fmt(p.IL, 1)} A` }, d = p.UE - p.UA, P = d * p.IL, e = (p.UA / p.UE) * 100, b = (o = {}): Bild => () => B.reglerBild({ ...t, ...o });
    return E([
      [gegGes(`${l(`U_E = ${p.UE} V`)}, ${l(`U_A = ${p.UA} V`)}, ${m(`I_L = ${fmt(p.IL, 1)} A`)}`, `${v('P_V')}, η, beste Eingangsspannung`), b()],
      [`Der Regler liegt zwischen Ein- und Ausgang. An ihm bleibt der Unterschied: ${eq(`${p.UE} V − ${p.UA} V = ${d} V`)}`, hebe(b(), t.typ)],
      [`a) Durch ihn fliesst der Laststrom: ${eq(`${v('P_V')} = ${d} V · ${fmt(p.IL, 1)} A = ${v(fmt(P) + ' W')}`)}`, R(b({ PV: 'P_V' }), `P_V = ${d} V · ${fmt(p.IL, 1)} A`, `P_V = ${fmt(P)} W`)],
      [`b) Der Strom ist vorne und hinten gleich. Er kürzt sich weg: ${eq(`η = ${p.UA} V : ${p.UE} V = ${fmt(e, 1)} %`)}`, R(b({ PV: `${fmt(P)} W` }), `η = ${p.UA} V : ${p.UE} V`, `η = ${fmt(e, 1)} %`)],
      [`c) Mindestens ${p.UA + 2} V, aber möglichst wenig darüber: ${p.UA + 3} V. Dann sind es nur noch ${fmt(3 * p.IL)} W Wärme.`, b({ UE: `${p.UA + 3} V`, PV: `${fmt(3 * p.IL)} W` })],
      [`Kontrolle: Zugeführt ${fmt(p.UE * p.IL)} W, Nutzen ${fmt(p.UA * p.IL)} W. Der Unterschied ist ${fmt(P)} W.`, b({ PV: `${fmt(P)} W` })],
    ]);
  },
  gl24: (p) => E([
    ['Vergleiche bei jedem Block die Kurve vorher und nachher.', () => B.netzteilBild()],
    ...B.BLOECKE.map((n, i): [string, Bild] => [`${'abcd'[i]}) Block ${i + 1}: ${n}. ${blockText[i]}`, () => B.netzteilBild({ an: i })]),
    [p.f ? 'e) Hinter Block 3 ist die Kurve wieder wie hinter Block 2. Also füllt der Kondensator nicht mehr: Block 3 ist defekt.' : 'e) Fehlt jede zweite Halbwelle, ist im Gleichrichter eine Diode unterbrochen: Block 2 ist defekt.', () => B.netzteilBild({ namen: true, an: p.f ? 2 : 1, kurven: p.f ? ['AC', 'B2', 'B2', 'DC'] : ['AC', 'E1', 'C', 'DC'] })],
  ]),
};
