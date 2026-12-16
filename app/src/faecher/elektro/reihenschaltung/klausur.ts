// Probetest «Reihenschaltung» im Stil der Arbeitsblätter ABE 1/14 (Parallelschaltung), Inhalt nach Elektro-Rechenbuch 3.7.1
// und Fachkunde Elektrotechnik S. 46–47. Eigene Worte, eigene Werte.
// Punkte im Aufgabentitel, total 30 P (4 + 3 + 2 + 4 + 3 + 2 + 3 + 3 + 4 + 2). Pro Teilfrage 1 Punkt.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../../maschinen/hilfe';
import { richtung } from '../parallelschaltung/aufgaben-blatt';
import { bezugReihe } from '../parallelschaltung/bilder-abe';
import { reihe } from './bilder';

const SRC = 'Probetest Reihenschaltung (Stil Arbeitsblatt ABE 1/14, Inhalt Buch 3.7.1)';
type A3 = [string, boolean, string];

const EIGENSCHAFTEN: A3[] = [
  ['Durch alle Widerstände fliesst derselbe Strom.', true, 'Es gibt nur einen Stromweg: I = I1 = I2 = I3.'],
  ['Die Gesamtspannung ist die Summe der Teilspannungen.', true, 'Maschenregel: U = U1 + U2 + U3.'],
  ['Der Ersatzwiderstand ist grösser als der grösste Teilwiderstand.', true, 'In Reihe wird addiert: R = R1 + R2 + R3.'],
  ['Am grössten Widerstand liegt die grösste Spannung.', true, 'Bei gleichem Strom ist die Spannung proportional zum Widerstand: U1 = R1 · I.'],
  ['Wird der Stromkreis an einer Stelle unterbrochen, sind alle Verbraucher ohne Strom.', true, 'Es gibt nur einen Stromweg. Ist er offen, fliesst nirgends mehr Strom.'],
  ['An allen Widerständen liegt dieselbe Spannung.', false, 'Das gilt parallel. In Reihe teilt sich die Spannung auf, ausser die Widerstände sind gleich.'],
  ['Der Gesamtstrom ist die Summe der Teilströme.', false, 'Das gilt parallel. In Reihe ist der Strom überall gleich gross.'],
  ['Der Ersatzwiderstand ist kleiner als der kleinste Teilwiderstand.', false, 'Das gilt parallel. In Reihe ist er grösser als jeder Teilwiderstand.'],
  ['Durch den kleinsten Widerstand fliesst der grösste Strom.', false, 'Das gilt parallel. In Reihe fliesst durch jeden Widerstand derselbe Strom.'],
  ['Hinter jedem Widerstand wird der Strom etwas kleiner.', false, 'Strom wird nicht verbraucht. Vor und nach dem Widerstand ist er gleich gross.'],
];
/** Vier Aussagen, mindestens eine richtige und eine falsche. */
const vier = () => {
  const a = pick([0, 1, 2, 3, 4]), b = pick([5, 6, 7, 8, 9]);
  return mischen([a, b, ...mischen([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== a && x !== b)).slice(0, 2)]);
};

export const KLAUSUR: Task[] = sauber([
  task({
    id: 'ptr1', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Probetest 1: Bezugspfeile eintragen (4 P)',
    gen: () => ({ oben: pick([true, false]) }),
    draw: (p) => bezugReihe(p.oben, { I: '?', U: '?', U1: '?', U2: '?' }, 'Zwei Widerstände in Reihe, Pfeilspitzen fehlen'),
    loesungsbild: (p) => bezugReihe(p.oben),
    text: () => `Zwei Widerstände liegen in Reihe an einer Spannungsquelle. Bei den Bezugspfeilen fehlen die Spitzen. Wohin zeigen a) ${m('I')}, b) ${l('U')}, c) ${l('U1')} und d) ${l('U2')}?`,
    asks: (p) => [
      richtung('a) Strom I', ['nach rechts', 'nach links'], p.oben, 'Ausserhalb der Quelle fliesst der Strom vom Pluspol zum Minuspol.'),
      richtung('b) Spannung U', ['nach unten', 'nach oben'], p.oben, 'Der Spannungspfeil zeigt vom Pluspol zum Minuspol.'),
      richtung('c) Spannung U1', ['nach rechts', 'nach links'], p.oben, 'Am Widerstand zeigt der Spannungspfeil in Stromrichtung.'),
      richtung('d) Spannung U2', ['nach rechts', 'nach links'], p.oben, 'Derselbe Strom fliesst durch R1 und R2. Darum zeigen U1 und U2 gleich.'),
    ],
    tipps: () => ['Suche zuerst den Pluspol: der lange Strich der Quelle.', 'Fahre aussen herum von plus nach minus. Alle Pfeile zeigen in diese Richtung.'],
    loesung: (p) => [
      `Der Pluspol liegt ${p.oben ? 'oben' : 'unten'}. Der Strom fliesst aussen herum von plus nach minus.`,
      `a) In der oberen Leitung zeigt I nach ${p.oben ? 'rechts' : 'links'}.`,
      `b) U zeigt von plus nach minus, also nach ${p.oben ? 'unten' : 'oben'}.`,
      `c) und d) U1 und U2 zeigen wie der Strom nach ${p.oben ? 'rechts' : 'links'}.`,
    ],
  }),

  task({
    id: 'ptr2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 2: Formeln angeben (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => reihe([{ name: 'R1', u: 'U1' }, { name: 'R2', u: 'U2' }], { U: 'U', I: 'I', gross: true }),
    text: () => 'Zwei Widerstände liegen in Reihe an U. Wähle die Formel a) für den Ersatzwiderstand, b) für den Strom und c) für das Verhältnis der Teilspannungen.',
    asks: (p) => [
      W('a) Ersatzwiderstand', p.o[0], 'R = R1 + R2', [
        ['R = R1 · R2 : (R1 + R2)', 'Produkt durch Summe gilt für zwei Widerstände parallel.'],
        ['R = (R1 + R2) : 2', 'Das wäre der Mittelwert. In Reihe zählst du nur zusammen.'],
      ]),
      W('b) Strom', p.o[1], 'I = U : (R1 + R2)', [
        ['I = U : R1 + U : R2', 'So rechnest du parallel. In Reihe liegt die volle Spannung an R1 und R2 zusammen.'],
        ['I = (R1 + R2) : U', 'Verkehrt herum: Strom ist Spannung durch Widerstand.'],
      ]),
      W('c) Teilspannungen', p.o[2], 'U1 : U2 = R1 : R2', [
        ['U1 : U2 = R2 : R1', 'So bekäme der kleine Widerstand die grosse Spannung. Es ist umgekehrt.'],
        ['U1 · R1 = U2 · R2', 'Gleich ist der Strom: U1 : R1 = U2 : R2.'],
      ]),
    ],
    tipps: () => ['In Reihe ist der Strom überall gleich gross.', 'Setze bei c) für beide Seiten U = R · I ein.'],
    loesung: () => [`a) ${eq('R = R1 + R2')}`, `b) ${eq('I = U : R = U : (R1 + R2)')}`, `c) ${eq('U1 : U2 = R1 : R2')}, weil der Strom in beiden gleich ist.`],
  }),

  task({
    id: 'ptr3', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 3: Messgeräte anschliessen (2 P)',
    gen: () => ({ o: ord(3, 3), k: pick([1, 2]) }),
    draw: () => reihe([{ name: 'R1' }, { name: 'R2' }], { U: 'U', I: 'I', gross: true, punkte: true }),
    text: (p) => `Die Schaltung hat die Messpunkte A, B und C. Du willst a) den Strom und b) die Teilspannung U${p.k} an R${p.k} messen. Wie schliesst du die Messgeräte an?`,
    asks: (p) => {
      const ok = p.k === 1 ? 'zwischen A und B' : 'zwischen B und C', andere = p.k === 1 ? 'zwischen B und C' : 'zwischen A und B';
      return [
        W('a) Strommesser', p.o[0], 'Leitung auftrennen, in Reihe einbauen', [
          ['parallel zu R1 anschliessen, ohne Auftrennen', 'Der Strommesser hat fast keinen Widerstand. Parallel würde er R1 überbrücken.'],
          ['parallel zur Quelle, ohne Auftrennen', 'Das ist ein Kurzschluss über das Messgerät. Der Strom wird gefährlich gross.'],
        ]),
        W(`b) Spannungsmesser für U${p.k}`, p.o[1], ok, [
          [andere, `Dort misst du U${3 - p.k} am anderen Widerstand.`],
          ['zwischen A und C', 'Dort misst du beide Teilspannungen zusammen, also U.'],
        ]),
      ];
    },
    tipps: () => ['Durch den Strommesser muss derselbe Strom fliessen wie durch die Widerstände.', 'Der Spannungsmesser liegt parallel zum Bauteil: ein Anschluss davor, einer dahinter.'],
    loesung: (p) => [
      'a) Stromkreis auftrennen und den Strommesser in Reihe einbauen. Wo, ist egal: Der Strom ist überall gleich.',
      `b) R${p.k} liegt ${p.k === 1 ? 'zwischen A und B' : 'zwischen B und C'}. Dort kommt der Spannungsmesser parallel dazu.`,
    ],
  }),

  task({
    id: 'ptr4', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 4: Eigenschaften, richtig oder falsch (4 P)',
    gen: () => ({ idx: vier() }),
    draw: () => reihe([{ name: 'R1' }, { name: 'R2' }, { name: 'R3' }], { U: 'U', I: 'I', gross: true }),
    text: () => 'Drei verschieden grosse Widerstände liegen in Reihe an U. Welche Aussagen sind richtig?',
    asks: (p) => p.idx.map((i, n) => RF(`${'abcd'[n]}) ${EIGENSCHAFTEN[i][0]}`, EIGENSCHAFTEN[i][1], EIGENSCHAFTEN[i][2])),
    tipps: () => ['In Reihe: gleicher Strom, geteilte Spannung.', 'Prüfe jede Aussage mit drei Zahlen, zum Beispiel 10 Ω, 20 Ω und 30 Ω an 60 V.'],
    loesung: (p) => p.idx.map((i, n) => `${'abcd'[n]}) ${EIGENSCHAFTEN[i][1] ? 'Richtig' : 'Falsch'}. ${EIGENSCHAFTEN[i][2]}`),
  }),

  task({
    id: 'ptr5', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Probetest 5: Ein Widerstand wird grösser oder kleiner (3 P)',
    gen: () => ({ mehr: pick([true, false]), o: ord(3, 3, 3) }),
    draw: (p) => reihe([{ name: 'R1', u: 'U1' }, { name: 'R2', wert: p.mehr ? 'wird grösser' : 'wird kleiner', u: 'U2' }], { U: 'U = fest', I: 'I', gross: true }),
    text: (p) => `R1 und R2 liegen in Reihe an einer festen Spannung U. R2 wird ${p.mehr ? 'grösser' : 'kleiner'} gestellt, R1 bleibt. Wie verhalten sich a) der Strom I, b) die Teilspannung U1 und c) die Teilspannung U2?`,
    asks: (p) => {
      const [auf, ab] = ['nimmt zu', 'nimmt ab'];
      const gl = 'bleibt gleich';
      return [
        W('a) Strom I', p.o[0], p.mehr ? ab : auf, [
          [p.mehr ? auf : ab, `Der Gesamtwiderstand wird ${p.mehr ? 'grösser' : 'kleiner'}. Bei fester Spannung wird I = U : R ${p.mehr ? 'kleiner' : 'grösser'}.`],
          [gl, 'Nur die Spannung U ist fest. Der Gesamtwiderstand ändert sich, also auch der Strom.'],
        ]),
        W('b) U1', p.o[1], p.mehr ? ab : auf, [
          [p.mehr ? auf : ab, `U1 = R1 · I. R1 bleibt, und I wird ${p.mehr ? 'kleiner' : 'grösser'}.`],
          [gl, 'R1 bleibt zwar gleich, aber der Strom ändert sich. Damit ändert sich U1 = R1 · I.'],
        ]),
        W('c) U2', p.o[2], p.mehr ? auf : ab, [
          [p.mehr ? ab : auf, `U2 = U − U1. U bleibt fest und U1 wird ${p.mehr ? 'kleiner' : 'grösser'}.`],
          [gl, 'U1 ändert sich. Weil U fest ist, muss sich U2 auch ändern.'],
        ]),
      ];
    },
    tipps: () => ['Reihenfolge: zuerst R, dann I, dann U1, dann U2.', 'U1 + U2 ergibt immer U.'],
    loesung: (p) => [
      `a) R = R1 + R2 wird ${p.mehr ? 'grösser' : 'kleiner'}, also nimmt I = U : R ${p.mehr ? 'ab' : 'zu'}.`,
      `b) U1 = R1 · I nimmt ${p.mehr ? 'ab' : 'zu'}.`,
      `c) U2 = U − U1 nimmt ${p.mehr ? 'zu' : 'ab'}.`,
    ],
  }),

  task({
    id: 'ptr6', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Probetest 6: Maschenregel (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => reihe([{ name: 'R1', u: 'U1' }, { name: 'R2', u: 'U2' }, { name: 'R3', u: 'U3' }], { U: 'U', gross: true, titel: 'Masche' }),
    text: () => 'a) Was sagt die Maschenregel (2. Kirchhoffsche Regel)? b) Welche Formel passt zum Bild?',
    asks: (p) => [
      W('a) Regel', p.o[0], 'In jeder Masche ist die Summe aller Spannungen null', [
        ['In jeder Masche ist die Summe aller Ströme null', 'Ströme gehören zur Knotenpunktregel. In der Masche zählen die Spannungen.'],
        ['In jeder Masche sind alle Teilspannungen gleich gross', 'Gleich gross sind sie nur bei gleichen Widerständen.'],
      ]),
      W('b) Formel', p.o[1], 'U = U1 + U2 + U3', [
        ['U = U1 = U2 = U3', 'Überall dieselbe Spannung: Das gilt in der Parallelschaltung.'],
        ['U = U1 · U2 · U3', 'Die Teilspannungen werden addiert, nicht multipliziert.'],
      ]),
    ],
    tipps: () => ['Eine Masche ist ein geschlossener Weg im Stromkreis.', 'Gehe einmal rundherum: Was die Quelle liefert, teilen sich die Widerstände.'],
    loesung: () => [
      'a) Einmal rundherum gezählt ist die Summe der Spannungen null. Pfeile in Umlaufrichtung zählen plus, die anderen minus.',
      `b) ${eq('U − U1 − U2 − U3 = 0')}, also ${eq('U = U1 + U2 + U3')}.`,
    ],
  }),

  task({
    id: 'ptr7', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Probetest 7: Messwerte auswerten (3 P)',
    gen: () => { const [u1, u2, u3] = mischen(pick([[3, 5, 16], [4, 6, 14], [2.5, 6.5, 15], [8, 12, 28], [9, 15, 24]])); return { u1, u2, u3, i: pick([20, 40, 50, 200]), o: ord(3) }; },
    draw: (p) => reihe([{ name: 'R1', u: `${fmt(p.u1)} V` }, { name: 'R2', u: 'U2 = ?' }, { name: 'R3', u: `${fmt(p.u3)} V` }], { U: `U = ${fmt(p.u1 + p.u2 + p.u3)} V`, I: `I = ${p.i} mA`, gross: true }),
    text: (p) => `An drei Widerständen in Reihe wurde gemessen: ${l(`U = ${fmt(p.u1 + p.u2 + p.u3)} V`)}, ${f(`U1 = ${fmt(p.u1)} V`)}, ${f(`U3 = ${fmt(p.u3)} V`)}, ${m(`I = ${p.i} mA`)}. a) Wie gross ist U2? b) Welcher Widerstand ist der grösste? c) Wie gross ist R2?`,
    asks: (p) => {
      const u = [p.u1, p.u2, p.u3], g = u.indexOf(Math.max(...u)), kl = u.indexOf(Math.min(...u)), mi = 3 - g - kl;
      return [
        { k: 'a) U2', unit: 'V', v: p.u2 },
        W('b) grösster Widerstand', p.o[0], `R${g + 1}`, [
          [`R${kl + 1}`, 'An ihm liegt die kleinste Spannung. Bei gleichem Strom ist er der kleinste.'],
          [`R${mi + 1}`, 'An ihm liegt nur die mittlere Spannung. Vergleiche alle drei Teilspannungen.'],
        ]),
        { k: 'c) R2', unit: 'Ω', v: (p.u2 / p.i) * 1000 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.u1 + p.u3, msg: 'Das ist die Summe von U1 und U3. Ziehe sie von U ab.' },
      { ask: 2, v: p.u2 / p.i, msg: 'V durch mA ergibt kΩ. Für Ω noch mal 1000.' },
      { ask: 2, v: ((p.u1 + p.u2 + p.u3) / p.i) * 1000, msg: 'Das ist der Gesamtwiderstand. An R2 liegt nur U2.' },
    ],
    tipps: () => ['U2 = U − U1 − U3.', 'Durch alle fliesst derselbe Strom. Grosse Spannung heisst also grosser Widerstand.', 'Rechne mA in A um: durch 1000.'],
    loesung: (p) => {
      const u = [p.u1, p.u2, p.u3], g = u.indexOf(Math.max(...u));
      return [
        `Formel ohne Zahlen: ${eq('U2 = U − U1 − U3')}, ${eq('R2 = U2 : I')}`,
        `a) ${eq(`${f('U2')} = ${fmt(p.u1 + p.u2 + p.u3)} V − ${fmt(p.u1)} V − ${fmt(p.u3)} V = ${f(fmt(p.u2) + ' V')}`)}`,
        `b) R${g + 1}: An ihm liegt mit ${fmt(u[g])} V die grösste Spannung, und der Strom ist überall gleich.`,
        `c) ${eq(`R2 = ${fmt(p.u2)} V : ${fmt(p.i / 1000, 3)} A = ${fmt((p.u2 / p.i) * 1000)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'ptr8', karte: 'klausur', stufe: 2, familie: 'kette', src: SRC,
    title: 'Probetest 8: Ventilspule an zu hoher Spannung (3 P)',
    gen: () => { const [u, un] = pick([[24, 12], [48, 24], [36, 24], [24, 6], [60, 24]]); return { u, un, i: pick([80, 120, 150, 250]) }; },
    draw: (p) => reihe([{ name: 'Rv', wert: 'Rv = ?', u: 'U_v = ?' }, { name: 'Spule', typ: 'spule', u: `${p.un} V` }], { U: `U = ${p.u} V`, I: `I = ${p.i} mA`, gross: true }),
    text: (p) => `Die Spule eines Magnetventils ist für ${f(p.un + ' V')} und ${m(p.i + ' mA')} gebaut. An der Maschine gibt es nur ${l(p.u + ' V')} Gleichspannung. Berechne a) die Spannung am Vorwiderstand, b) den Vorwiderstand Rv und c) den Widerstand der Spule.`,
    asks: (p) => [
      { k: 'a) U_v', unit: 'V', v: p.u - p.un },
      { k: 'b) Rv', unit: 'Ω', v: ((p.u - p.un) / p.i) * 1000 },
      { k: 'c) R Spule', unit: 'Ω', v: (p.un / p.i) * 1000 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.u + p.un, msg: 'Nicht addieren. Der Vorwiderstand übernimmt, was zu viel ist: U − U_Spule.' },
      { ask: 1, v: (p.u / p.i) * 1000, msg: 'Das ist der Widerstand der ganzen Reihe. Am Vorwiderstand liegt nur U_v.' },
      { ask: 1, v: (p.u - p.un) / p.i, msg: 'V durch mA ergibt kΩ. Für Ω noch mal 1000.' },
      { ask: 2, v: (p.u / p.i) * 1000, msg: 'An der Spule liegt nur ihre Nennspannung, nicht die ganze Spannung.' },
    ],
    tipps: () => ['Der Vorwiderstand übernimmt die Spannung, die zu viel ist.', 'Durch Vorwiderstand und Spule fliesst derselbe Strom.', 'Strom in A einsetzen: mA durch 1000.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('U_v = U − U_Spule')}, ${eq('Rv = U_v : I')}, ${eq('R_Spule = U_Spule : I')}`,
      `a) ${eq(`${f('U_v')} = ${p.u} V − ${p.un} V = ${f(p.u - p.un + ' V')}`)}`,
      `b) ${eq(`Rv = ${p.u - p.un} V : ${fmt(p.i / 1000, 3)} A = ${fmt(((p.u - p.un) / p.i) * 1000)} Ω`)}`,
      `c) ${eq(`R_Spule = ${p.un} V : ${fmt(p.i / 1000, 3)} A = ${fmt((p.un / p.i) * 1000)} Ω`)}`,
    ],
  }),

  task({
    id: 'ptr9', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Probetest 9: Ersatzwiderstand, Strom, Teilspannungen (4 P)',
    gen: () => ({ r1: pick([390, 470, 560, 680, 820]), r2: pick([1.2, 1.5, 1.8, 2.2, 2.7]), u: pick([12, 24, 36, 48]) }),
    draw: (p) => reihe([{ name: 'R1', wert: `${p.r1} Ω`, u: 'U1 = ?' }, { name: 'R2', wert: `${fmt(p.r2)} kΩ`, u: 'U2 = ?' }], { U: `U = ${p.u} V`, I: 'I = ?', gross: true }),
    text: (p) => `R1 = ${p.r1} Ω und R2 = ${fmt(p.r2)} kΩ liegen in Reihe an ${l(p.u + ' V')}. Achte auf die Einheiten. Berechne a) den Ersatzwiderstand in Ω, b) den Strom in mA und c) die beiden Teilspannungen.`,
    asks: (p) => {
      const R = p.r1 + p.r2 * 1000, i = p.u / R;
      return [{ k: 'a) R', unit: 'Ω', v: R }, { k: 'b) I', unit: 'mA', v: i * 1000 }, { k: 'c) U1', unit: 'V', v: p.r1 * i }, { k: 'c) U2', unit: 'V', v: p.r2 * 1000 * i }];
    },
    fehler: (p) => {
      const R2 = p.r2 * 1000, R = p.r1 + R2;
      return [
        { ask: 0, v: p.r1 + p.r2, msg: 'Ω und kΩ darfst du nicht direkt addieren. Rechne zuerst R2 in Ω um.' },
        { ask: 0, v: (p.r1 * R2) / R, msg: 'Produkt durch Summe gilt parallel. In Reihe addierst du.' },
        { ask: 1, v: p.u / R, msg: 'Das ist der Strom in A. Gefragt sind mA: mal 1000.' },
        { ask: 2, v: (R2 * p.u) / R, msg: 'Das ist U2. Am kleineren Widerstand liegt die kleinere Spannung.' },
      ];
    },
    tipps: () => ['1 kΩ = 1000 Ω.', 'I = U : R, danach U1 = R1 · I und U2 = R2 · I.', 'Probe: U1 + U2 muss U ergeben.'],
    loesung: (p) => {
      const R2 = p.r2 * 1000, R = p.r1 + R2, i = p.u / R;
      return [
        `Formel ohne Zahlen: ${eq('R = R1 + R2')}, ${eq('I = U : R')}, ${eq('U1 = R1 · I')}, ${eq('U2 = R2 · I')}`,
        `a) ${eq(`R = ${p.r1} Ω + ${fmt(R2)} Ω = ${fmt(R)} Ω`)}`,
        `b) ${eq(`${m('I')} = ${p.u} V : ${fmt(R)} Ω = ${fmt(i, 5)} A = ${m(fmt(i * 1000) + ' mA')}`)}`,
        `c) ${eq(`${f('U1')} = ${p.r1} Ω · ${fmt(i, 5)} A = ${f(fmt(p.r1 * i) + ' V')}`)}, ${eq(`${f('U2')} = ${fmt(R2)} Ω · ${fmt(i, 5)} A = ${f(fmt(R2 * i) + ' V')}`)}`,
        `Probe: ${eq(`${fmt(p.r1 * i)} V + ${fmt(R2 * i)} V = ${p.u} V`)}`,
      ];
    },
  }),

  task({
    id: 'ptr10', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: SRC,
    title: 'Probetest 10: Strom verkleinern (2 P)',
    gen: () => { const [u, r1, i] = pick([[24, 40, 0.2], [12, 20, 0.15], [48, 60, 0.5], [36, 50, 0.4], [60, 80, 0.25], [24, 30, 0.5]]); return { u, r1, i }; },
    draw: (p) => reihe([{ name: 'R1', wert: `${p.r1} Ω` }, { name: 'R2', wert: '? Ω', u: 'U2 = ?' }], { U: `U = ${p.u} V`, I: `I = ${fmt(p.i)} A`, gross: true }),
    text: (p) => `R1 = ${p.r1} Ω liegt allein an ${l(p.u + ' V')}. Dabei fliessen ${m(fmt(p.u / p.r1) + ' A')}. Der Strom soll auf ${m(fmt(p.i) + ' A')} sinken. Dazu schaltest du R2 in Reihe. a) Wie gross muss R2 sein? b) Welche Spannung liegt dann an R2?`,
    asks: (p) => [{ k: 'a) R2', unit: 'Ω', v: p.u / p.i - p.r1 }, { k: 'b) U2', unit: 'V', v: p.u - p.r1 * p.i }],
    fehler: (p) => [
      { ask: 0, v: p.u / p.i, msg: 'Das ist der ganze Widerstand der Reihe. Ziehe R1 noch ab.' },
      { ask: 0, v: p.u / (p.u / p.r1 - p.i), msg: 'Du hast die Ströme abgezogen. In Reihe fliesst überall derselbe Strom, abziehen musst du Widerstände.' },
      { ask: 1, v: p.r1 * p.i, msg: 'Das ist U1 an R1. U2 ist der Rest bis U.' },
    ],
    tipps: () => ['Welchen Gesamtwiderstand braucht es für den neuen Strom? R = U : I.', 'R2 = R − R1.', 'U2 = R2 · I oder U2 = U − U1.'],
    loesung: (p) => {
      const R = p.u / p.i, r2 = R - p.r1;
      return [
        `Formel ohne Zahlen: ${eq('R = U : I')}, ${eq('R2 = R − R1')}, ${eq('U2 = R2 · I')}`,
        `a) ${eq(`R = ${p.u} V : ${fmt(p.i)} A = ${fmt(R)} Ω`)}, ${eq(`R2 = ${fmt(R)} Ω − ${p.r1} Ω = ${fmt(r2)} Ω`)}`,
        `b) ${eq(`${f('U2')} = ${fmt(r2)} Ω · ${fmt(p.i)} A = ${f(fmt(r2 * p.i) + ' V')}`)}`,
        `Probe: ${eq(`U1 = ${p.r1} Ω · ${fmt(p.i)} A = ${fmt(p.r1 * p.i)} V`)}, zusammen ${p.u} V.`,
      ];
    },
  }),
]);
