// Messgeräte, Teil 2: Stromzange, Stromwandler, Leistungsmesser (mi13–mi17), Genauigkeit und Messfehler (mi18–mi22), Kurvenform und Effektivwert (mi23–mi25).
// Nach Automatiker-Lehrgang S. 13, 16–22 und 25, eigene Situationen und Werte.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as R from './rechnen';

const AL = 'nach Automatiker-Lehrgang S. ';
const W2 = Math.SQRT2;

// ---------- mi13 ----------
export type Fall = 'eins' | 'hinrueck' | 'zweimal' | 'dreiphasen';
export const FALL: Record<Fall, { adern: B.Ader[]; text: string; frage: string; grund: string; msg: string }> = {
  eins: { adern: [{ n: 'Leiter L', rein: true }], text: '', frage: 'Nur der Leiter L liegt in der Zange', grund: 'Nur ein Strom geht durch die Zange', msg: 'Ein Leiter, einmal durch die Zange: Es zählt genau sein Strom.' },
  hinrueck: { adern: [{ n: 'Leiter L', rein: true }, { n: 'Leiter N', rein: false }], text: '', frage: 'Das ganze Kabel mit L und N liegt in der Zange', grund: 'Hin- und Rückstrom heben sich auf', msg: 'In L fliesst der Strom hin, in N gleich viel zurück. Die Magnetfelder heben sich auf.' },
  zweimal: { adern: [{ n: 'Leiter L', rein: true }, { n: 'Leiter L', rein: true }], text: '2 × durchgeführt', frage: 'Der Leiter L ist zweimal durch die Zange geführt', grund: 'Der gleiche Strom zählt zweimal', msg: 'Der Strom geht zweimal in der gleichen Richtung durch. Er zählt doppelt.' },
  dreiphasen: { adern: ['L1', 'L2', 'L3'].map((n) => ({ n: `Leiter ${n}`, rein: true })), text: 'Drehstrom', frage: 'L1, L2 und L3 eines gesunden Drehstrommotors liegen zusammen in der Zange (× zeigt hier nur die Zählrichtung)', grund: 'Die drei Ströme sind zusammen null', msg: 'Bei gleicher Belastung ist die Summe der drei Leiterströme in jedem Moment 0 A.' },
};
const faktor: Record<Fall, number> = { eins: 1, hinrueck: 0, zweimal: 2, dreiphasen: 0 };

// ---------- mi22 ----------
type Art = 'Ablesefehler' | 'Anzeigefehler' | 'Einflussfehler' | 'Systemfehler';
const ARTEN: Art[] = ['Ablesefehler', 'Anzeigefehler', 'Einflussfehler', 'Systemfehler'];
export const LAGEN: Record<Art, string[]> = {
  Ablesefehler: ['Der Lernende schaut schräg auf die Skala.', 'Der Bereich ist 30 V, abgelesen wird auf der Skala 0 bis 100.'],
  Anzeigefehler: ['Der Zeiger klemmt ein wenig, weil das Lager reibt.', 'Die Skala wurde bei der Herstellung etwas verdreht aufgeklebt.'],
  Einflussfehler: ['Das Gerät liegt im Winter bei −10 °C im Servicewagen.', 'Neben dem Messgerät steht ein grosser Transformator mit starkem Magnetfeld.'],
  Systemfehler: ['Der Strommesser misst den Strom durch den Spannungsmesser mit.', 'Die Klemmen haben einen Übergangswiderstand, der zum Resultat dazukommt.'],
};
const GRUND: Record<Art, string> = {
  Ablesefehler: 'Das Gerät zeigt richtig, der Mensch liest falsch ab.', Anzeigefehler: 'Der Fehler steckt im Messgerät selbst (Reibung, Herstellung).',
  Einflussfehler: 'Etwas aus der Umgebung stört: Temperatur, Feuchtigkeit, Erschütterung, fremde Felder.', Systemfehler: 'Die Messschaltung selbst verfälscht den Wert (Eigenverbrauch, Übergangswiderstand).',
};

const NAME: Record<B.Form, string> = { sinus: 'Sinus', rechteck: 'Rechteck', saege: 'Sägezahn' };

export const AUFGABEN_GENAU: Task[] = sauber([
  task({
    id: 'mi13', karte: 'zange', stufe: 1, familie: 'bild', src: AL + '17 und 18, Aufgabe 8',
    title: 'Was zeigt die Stromzange an?',
    gen: () => ({ f: pick(['eins', 'hinrueck', 'hinrueck', 'zweimal', 'dreiphasen'] as const), I: pick([2.4, 3.6, 4.2, 5.8, 6.4]), o: ord(4, 4, 3) }),
    draw: (p) => B.zange(FALL[p.f as Fall].adern, { text: FALL[p.f as Fall].text }),
    text: (p) => `${FALL[p.f as Fall].frage}. In jedem Leiter fliessen ${m(fmt(p.I) + ' A')} Wechselstrom. a) Was zeigt die Zange an? b) Warum? c) Was ist der grosse Vorteil der Stromzange? Warnung: Nur an isolierten Leitern messen. Blanke Teile unter 230 V oder 400 V sind lebensgefährlich, dort misst nur eine Elektrofachkraft.`,
    asks: (p) => {
      const k = p.f as Fall, q = faktor[k];
      return [
        W('a) Anzeige', p.o[0], `${fmt(q * p.I)} A`, [0, 1, 2, 3].filter((x) => x !== q).map((x): [string, string] => [`${fmt(x * p.I)} A`, FALL[k].msg])),
        W('b) Grund', p.o[1], FALL[k].grund, (Object.keys(FALL) as Fall[]).filter((x) => x !== k).map((x): [string, string] => [FALL[x].grund, `Schau ins Bild: ${k === 'eins' ? 'Es geht nur ein Leiter hindurch.' : k === 'zweimal' ? 'Es ist zweimal derselbe Leiter, beide Male hinein.' : k === 'hinrueck' ? 'Ein Strom geht hinein, einer kommt heraus.' : 'Es sind drei verschiedene Aussenleiter.'}`]).slice(0, 3)),
        W('c) Vorteil', p.o[2], 'Die Leitung muss nicht aufgetrennt werden', [['Kleine Ströme werden besonders genau gemessen', 'Das ist die Schwäche der Zange. Kleine Ströme misst sie schlecht.'], ['Der Strom muss vorher nicht eingeschaltet sein', 'Ohne Strom gibt es kein Magnetfeld und nichts zu messen.']]),
      ];
    },
    tipps: () => ['Die Zange misst das Magnetfeld aller Leiter zusammen, wie ein Transformator.', '× heisst Strom hinein, • heisst Strom heraus. Zähle mit Vorzeichen zusammen.', 'Ein Leiter: 1 × I. Hin und zurück: I − I. Zweimal durch: 2 × I. Drehstrom: Die drei Ströme sind zeitlich verschoben, bei gleicher Belastung zusammen null.'],
    loesung: (p) => [
      `a) ${p.f === 'eins' ? eq(`${fmt(p.I)} A`) : p.f === 'zweimal' ? eq(`2 · ${fmt(p.I)} A = ${fmt(2 * p.I)} A`) : p.f === 'hinrueck' ? eq(`${fmt(p.I)} A − ${fmt(p.I)} A = 0 A`) : eq('I_1 + I_2 + I_3 = 0 A') + ' (Summe in jedem Moment)'}`,
      `b) ${FALL[p.f as Fall].msg}`,
      'c) Du musst die Leitung nicht auftrennen. Für den Strom eines Verbrauchers gehört genau ein Leiter in die Zange.',
    ],
    loesungsbild: (p) => B.zange(FALL[p.f as Fall].adern, { text: FALL[p.f as Fall].text, anzeige: `${fmt(faktor[p.f as Fall] * p.I)} A` }),
  }),

  task({
    id: 'mi14', karte: 'zange', stufe: 2, familie: 'rechnen', src: AL + '18, Tipp',
    title: 'Kleiner Strom: Leiter mehrmals durch die Zange',
    gen: () => { const [n, I, G] = pick([[3, 0.8, 0.1], [4, 0.6, 0.1], [5, 0.4, 0.05], [3, 1.2, 0.2], [4, 0.9, 0.15], [5, 0.5, 0.1]]); return { n, I, G, A: n * I }; },
    draw: (p) => B.zange(Array.from({ length: p.n }, () => ({ n: 'Leiter L', rein: true })), { text: `${p.n} × durchgeführt`, anzeige: `${fmt(p.A)} A` }),
    text: (p) => `Ein kleiner Lüfter braucht wenig Strom. Du führst seinen Leiter ${p.n}-mal durch die Zange. Sie zeigt ${m(fmt(p.A) + ' A')}. In diesem Bereich darf die Zange um ±${fmt(p.G)} A falsch anzeigen. a) Wie gross ist der Strom im Leiter? b) Wie gross ist der mögliche Fehler in Prozent, wenn der Leiter nur einmal durchgeht? c) Und wie gross ist er mit ${p.n} Windungen?`,
    asks: (p) => [{ k: 'a) I', unit: 'A', v: R.jeWindung(p.A, p.n) }, { k: 'b) einmal', unit: '%', v: (p.G / p.I) * 100 }, { k: `c) ${p.n}-mal`, unit: '%', v: (p.G / p.A) * 100 }],
    fehler: (p) => [{ ask: 0, v: p.A * p.n, msg: 'Umgekehrt. Die Anzeige ist schon die Summe aller Windungen. Du musst teilen.' }, { ask: 0, v: p.A, msg: `Das ist die Anzeige. Der Strom zählt ${p.n}-mal.` }, { ask: 2, v: (p.G / p.I) * 100, msg: 'Beziehe den Fehler auf die Anzeige mit allen Windungen.' }],
    tipps: () => ['Jede Windung zählt den gleichen Strom noch einmal.', 'I = Anzeige : n.', 'Fehler in Prozent = ±G : Anzeige · 100 %. Bei einer Windung ist die Anzeige gleich I.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('I = Anzeige : n')}, ${eq('Fehler = G : Anzeige · 100 %')}`,
      `a) ${eq(`${m('I')} = ${fmt(p.A)} A : ${p.n} = ${m(fmt(p.I) + ' A')}`)}`,
      `b) ${eq(`${fmt(p.G)} A : ${fmt(p.I)} A · 100 % = ${fmt((p.G / p.I) * 100)} %`)}`,
      `c) ${eq(`${fmt(p.G)} A : ${fmt(p.A)} A · 100 % = ${fmt((p.G / p.A) * 100)} %`)}. Der Fehler ist ${p.n}-mal kleiner.`,
    ],
  }),

  task({
    id: 'mi15', karte: 'zange', stufe: 3, familie: 'waswaere', src: 'eigene Idee zu Automatiker-Lehrgang S. 17 und 18',
    title: 'Fehlerstrom suchen mit der Stromzange',
    gen: () => { const [IL, d] = pick([[850, 8], [640, 12], [920, 46], [1250, 60], [480, 38], [760, 5]]); return { IL, d, o: ord(3, 2) }; },
    draw: () => B.zange([{ n: 'Leiter L', rein: true }, { n: 'Leiter N', rein: false }], { anzeige: '? mA' }),
    text: (p) => `Eine Elektrofachkraft sucht einen Fehler an einer Heizplatte (230 V). Sie legt L und N zusammen in eine empfindliche Leckstromzange. Durch L fliessen ${m(p.IL + ' mA')} hinein, durch N kommen ${m(p.IL - p.d + ' mA')} zurück. a) Was zeigt die Zange? b) Wohin fliesst der Rest? c) Ein FI-Schutzschalter löst spätestens bei 30 mA Fehlerstrom aus. Muss er hier auslösen?`,
    asks: (p) => [
      { k: 'a) Anzeige', unit: 'mA', v: p.d, exakt: true },
      W('b) Rest', p.o[0], 'über den Schutzleiter zur Erde', [['über den Neutralleiter zur Quelle', 'Was über N zurückfliesst, ist schon gezählt.'], ['über die Zange zum Messgerät', 'Die Zange berührt den Leiter nicht. Sie misst nur das Magnetfeld.']]),
      W('c) FI', p.o[1], p.d >= 30 ? 'ja, er muss auslösen' : 'nein, er muss noch nicht', [[p.d >= 30 ? 'nein, er muss noch nicht' : 'ja, er muss auslösen', `Vergleiche ${p.d} mA mit 30 mA.`]]),
    ],
    fehler: (p) => [{ ask: 0, v: 2 * p.IL - p.d, msg: 'Hin und zurück haben verschiedene Richtungen. Zieh ab, nicht zusammenzählen.' }, { ask: 0, v: p.IL, msg: 'Das wäre nur der Leiter L. N liegt auch in der Zange.' }],
    tipps: () => ['Bei einem gesunden Gerät kommt gleich viel zurück, wie hineinfliesst.', 'Anzeige = I_L − I_N.', 'Was fehlt, sucht sich einen anderen Weg: Metallgehäuse und Schutzleiter PE.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('ΔI = I_L − I_N')}`,
      `a) ${eq(`ΔI = ${p.IL} mA − ${p.IL - p.d} mA = ${p.d} mA`)}`,
      'b) Er fliesst über das Metallgehäuse und den Schutzleiter zur Erde. Das ist der Fehlerstrom.',
      `c) ${p.d} mA ist ${p.d >= 30 ? 'mehr als 30 mA: Der FI muss auslösen' : 'weniger als 30 mA: Er muss noch nicht auslösen, darf es aber ab 15 mA'}. Der FI vergleicht L und N genau wie diese Zange.`,
    ],
    loesungsbild: (p) => B.zange([{ n: 'Leiter L', rein: true }, { n: 'Leiter N', rein: false }], { anzeige: `${p.d} mA`, text: 'Differenz' }),
  }),

  task({
    id: 'mi16', karte: 'zange', stufe: 2, familie: 'umgekehrt', src: AL + '18, Messeinrichtungen mit Stromwandler',
    title: 'Stromwandler: vom kleinen auf den grossen Strom',
    gen: () => { const [P, a, z] = pick([[100, 3.4, 65], [200, 2.8, 150], [50, 4.2, 26], [400, 3.1, 180], [150, 3.6, 96]]); return { P, a, z, o: ord(3) }; },
    draw: (p) => B.wandler({ k: `${p.P} A / 5 A`, I2: `${fmt(p.a)} A`, I1: '? A' }),
    text: (p) => `In einem Schaltschrank sitzt auf der dicken Leitung ein Stromwandler mit der Aufschrift «${p.P} A / 5 A». Das heisst: Bei ${p.P} A in der Leitung fliessen 5 A im Strommesser. a) Der Strommesser zeigt ${m(fmt(p.a) + ' A')}. Wie gross ist der Strom in der Leitung? b) In der Leitung fliessen ${m(p.z + ' A')}. Was zeigt der Strommesser? c) Der Strommesser muss ersetzt werden. Was gilt, solange die Leitung Strom führt?`,
    asks: (p) => [
      { k: 'a) I_1', unit: 'A', v: (p.a * p.P) / 5 }, { k: 'b) I_2', unit: 'A', v: (p.z * 5) / p.P },
      W('c) Regel', p.o[0], 'Die Klemmen des Wandlers zuerst kurzschliessen', [['Die Klemmen des Wandlers zuerst offen lassen', 'Warnung: An offenen Klemmen entsteht eine lebensgefährliche Spannung. Der Wandler kann verbrennen.'], ['Die Klemmen des Wandlers zuerst vertauschen', 'Vertauschen schützt nicht. Beim Abhängen wären die Klemmen offen.']]),
    ],
    fehler: (p) => [{ ask: 0, v: (p.a * 5) / p.P, msg: 'Verkehrt. In der dicken Leitung fliesst der grosse Strom.' }, { ask: 1, v: (p.z * p.P) / 5, msg: 'Verkehrt. Der Strommesser bekommt den kleinen Strom, höchstens 5 A.' }],
    tipps: () => ['Übersetzung k = I_1 : I_2 von der Aufschrift.', 'Leitung: I_1 = k · I_2. Strommesser: I_2 = I_1 : k.', 'Ein Stromwandler ist ein Transformator. Seine Ausgangsseite darf nie offen sein.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('k = I_1N : I_2N')}, ${eq('I_1 = k · I_2')}, ${eq('I_2 = I_1 : k')}`,
      `a) ${eq(`k = ${p.P} A : 5 A = ${p.P / 5}`)}, ${eq(`${m('I_1')} = ${p.P / 5} · ${fmt(p.a)} A = ${m(fmt((p.a * p.P) / 5) + ' A')}`)}`,
      `b) ${eq(`${m('I_2')} = ${p.z} A : ${p.P / 5} = ${m(fmt((p.z * 5) / p.P) + ' A')}`)}`,
      'c) Warnung: Nie offen lassen. Zuerst die Klemmen kurzschliessen, dann den Strommesser abhängen. Das macht die Elektrofachkraft.',
    ],
    loesungsbild: (p) => B.wandler({ k: `${p.P} A / 5 A`, I2: `${fmt(p.a)} A`, I1: `${fmt((p.a * p.P) / 5)} A` }),
  }),

  task({
    id: 'mi17', karte: 'zange', stufe: 3, familie: 'kette', src: AL + '19',
    title: 'Leistungsmesser (Wattmeter) anschliessen und ablesen',
    gen: () => { const [UB, IB, S, U, I] = pick([[30, 5, 150, 24, 4], [30, 10, 150, 24, 6], [60, 5, 150, 48, 3.5], [60, 2.5, 150, 48, 2], [30, 2.5, 75, 24, 2]]); return { UB, IB, S, U, I, c: (UB * IB) / S, a: (U * I * S) / (UB * IB), o: ord(3) }; },
    draw: (p) => B.wattmeter({ U: `${p.U} V`, a: `${fmt(p.a)} Skt` }),
    text: (p) => `Ein Zeiger-Leistungsmesser misst eine Heizung an ${l(p.U + ' V')} Gleichspannung. Er hat vier Anschlüsse. Eingestellt sind ${p.UB} V und ${fmt(p.IB)} A, die Skala hat ${p.S} Skalenteile (Skt). Der Zeiger steht auf ${fmt(p.a)} Skt. a) Wie liegen die zwei Pfade? b) Wie viele Watt ist ein Skalenteil wert? c) Welche Leistung hat die Heizung? d) Welcher Strom fliesst?`,
    asks: (p) => [
      W('a) Pfade', p.o[0], 'Pfad 1 in Reihe (Strom), Pfad 2 parallel (Spannung)', [['Pfad 1 parallel (Spannung), Pfad 2 in Reihe (Strom)', 'Pfad 1 liegt in der Leitung zur Heizung. Dort fliesst der Strom hindurch.'], ['Pfad 1 in Reihe (Spannung), Pfad 2 parallel (Strom)', 'In Reihe misst man Strom, parallel misst man Spannung.']]),
      { k: 'b) c', unit: 'W/Skt', v: p.c }, { k: 'c) P', unit: 'W', v: p.c * p.a }, { k: 'd) I', unit: 'A', v: p.I },
    ],
    fehler: (p) => [{ ask: 1, v: p.S / (p.UB * p.IB), msg: 'Verkehrt geteilt. Watt pro Skalenteil: (U · I) : Skalenteile.' }, { ask: 2, v: p.UB * p.IB, msg: 'Das ist der Vollausschlag. Der Zeiger steht tiefer.' }],
    tipps: () => ['Leistung ist Spannung mal Strom. Der Leistungsmesser braucht darum beides gleichzeitig.', 'Vollausschlag: eingestellte Spannung mal eingestellter Strom. Teile das durch die Zahl der Skalenteile.', 'P = c · a. Danach I = P : U mit der wirklichen Spannung.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('c = U_B · I_B : S')}, ${eq('P = c · a')}, ${eq('I = P : U')} (U_B, I_B = Messbereiche, S = Skalenteile, a = Ausschlag)`,
      'a) Pfad 1 ist der Strompfad (in Reihe), Pfad 2 der Spannungspfad (parallel).',
      `b) ${eq(`c = ${p.UB} V · ${fmt(p.IB)} A : ${p.S} Skt = ${fmt(p.c)} W/Skt`)}`,
      `c) ${eq(`${v('P')} = ${fmt(p.c)} W/Skt · ${fmt(p.a)} Skt = ${v(fmt(p.c * p.a) + ' W')}`)}`,
      `d) ${eq(`${m('I')} = ${fmt(p.c * p.a)} W : ${p.U} V = ${m(fmt(p.I) + ' A')}`)}. Bei Wechselstrom zeigt er die Wirkleistung, also mit cos φ.`,
    ],
  }),

  // ---------- Genauigkeit ----------
  task({
    id: 'mi18', karte: 'genau', stufe: 2, familie: 'rechnen', src: AL + '21, Aufgabe 10 (Buchwerte beim ersten Aufruf)',
    title: 'Gleiche Spannung, zwei Messbereiche',
    gen: erst({ K: 0.5, M: 14, b: 15, B: 150, o: [[0, 1]] }, () => { const [K, M, b, Bg] = pick([[1, 8, 10, 100], [1.5, 24, 30, 300], [2.5, 4, 5, 50], [0.5, 48, 60, 600], [1.5, 2.6, 3, 30]]); return { K, M, b, B: Bg, o: ord(2) }; }),
    draw: (p) => B.baender([{ n: `Bereich ${p.B} V`, m: p.M, g: R.gZeiger(p.K, p.B), farbe: 'F' }, { n: `Bereich ${p.b} V`, m: p.M, g: R.gZeiger(p.K, p.b), farbe: 'M' }], { ...achse(p), einheit: 'V', band: false }),
    text: (p) => `Ein Zeigergerät hat die Genauigkeit ${fmt(p.K)} % (vom Endwert des Messbereichs). Es zeigt in beiden Bereichen ${l(fmt(p.M) + ' V')}. a) Um wie viel Volt darf es im Bereich ${p.B} V falsch zeigen? b) Welches ist dann der kleinste mögliche Wert? c) Um wie viel Volt darf es im Bereich ${p.b} V falsch zeigen? d) Welches ist dann der grösste mögliche Wert? e) In welchem Bereich misst du genauer?`,
    asks: (p) => {
      const G = R.gZeiger(p.K, p.B), g = R.gZeiger(p.K, p.b);
      return [{ k: `a) ± bei ${p.B} V`, unit: 'V', v: G, d: 3 }, { k: 'b) kleinster Wert', unit: 'V', v: p.M - G, d: 3, exakt: true }, { k: `c) ± bei ${p.b} V`, unit: 'V', v: g, d: 3 }, { k: 'd) grösster Wert', unit: 'V', v: p.M + g, d: 3, exakt: true },
        W('e) genauer', p.o[0], `im Bereich ${p.b} V`, [[`im Bereich ${p.B} V`, 'Der Fehler hängt am Endwert. Grosser Endwert heisst grosser Fehler.']])];
    },
    fehler: (p) => [{ ask: 0, v: (p.K / 100) * p.M, msg: 'Beim Zeigergerät gilt die Prozentzahl vom Endwert, nicht vom Messwert.' }, { ask: 1, v: p.M + R.gZeiger(p.K, p.B), msg: 'Das ist der grösste Wert. Gefragt ist der kleinste.' }, { ask: 2, v: (p.K / 100) * p.M, msg: 'Beim Zeigergerät gilt die Prozentzahl vom Endwert, nicht vom Messwert.' }, { ask: 3, v: p.M - R.gZeiger(p.K, p.b), msg: 'Das ist der kleinste Wert. Gefragt ist der grösste.' }],
    tipps: () => ['Zeigergerät: Prozent vom Endwert des eingestellten Bereichs.', 'G = Genauigkeit : 100 · Endwert.', 'Kleinster Wert = Anzeige − G, grösster Wert = Anzeige + G.'],
    loesung: (p) => {
      const G = R.gZeiger(p.K, p.B), g = R.gZeiger(p.K, p.b), z = (x: number) => fmt(x, 3);
      return [
        `Formel ohne Zahlen: ${eq('G = Genauigkeit : 100 · Endwert')}, ${eq('U = Anzeige ± G')}`,
        `a) ${eq(`G = ${fmt(p.K)} : 100 · ${p.B} V = ${z(G)} V`)}`, `b) ${eq(`${fmt(p.M)} V − ${z(G)} V = ${z(p.M - G)} V`)}. Der wirkliche Wert liegt zwischen ${z(p.M - G)} V und ${z(p.M + G)} V.`,
        `c) ${eq(`G = ${fmt(p.K)} : 100 · ${p.b} V = ${z(g)} V`)}`, `d) ${eq(`${fmt(p.M)} V + ${z(g)} V = ${z(p.M + g)} V`)}. Der wirkliche Wert liegt zwischen ${z(p.M - g)} V und ${z(p.M + g)} V.`,
        `e) Im Bereich ${p.b} V. Wähle den kleinsten Bereich, der noch reicht. Der Zeiger steht dann im letzten Drittel der Skala.`,
      ];
    },
    loesungsbild: (p) => B.baender([{ n: `Bereich ${p.B} V`, m: p.M, g: R.gZeiger(p.K, p.B), farbe: 'F' }, { n: `Bereich ${p.b} V`, m: p.M, g: R.gZeiger(p.K, p.b), farbe: 'M' }], { ...achse(p), einheit: 'V', grenzen: 3 }),
  }),

  task({
    id: 'mi19', karte: 'genau', stufe: 2, familie: 'rechnen', src: AL + '17 und 21',
    title: 'Digitalgerät: Prozent plus Digit',
    gen: erst({ t: '12,50', d: 2, pz: 0.5, n: 5, gr: 'V' }, () => ({ ...pick([{ t: '24,16', d: 2 }, { t: '230,4', d: 1 }, { t: '4,825', d: 3 }, { t: '48,30', d: 2 }, { t: '1,964', d: 3 }]), ...pick([{ pz: 0.5, n: 5 }, { pz: 0.5, n: 3 }, { pz: 1, n: 2 }, { pz: 0.2, n: 4 }]), gr: pick(['V', 'V', 'mA']) })),
    draw: (p) => B.anzeige({ t: p.t, einheit: p.gr, genau: genau(p) }),
    text: (p) => `Das Digitalgerät zeigt den Wert im Bild. Seine Genauigkeit ist ${genau(p)} (v. M. = vom Messwert). a) Welchen Wert hat 1 Digit? b) Wie gross ist der Prozentteil? c) Wie gross ist der Digit-Teil? d) Um wie viel kann die Anzeige insgesamt falsch sein?`,
    asks: (p) => { const M = zahl(p.t), q = R.digit(p.d); return [{ k: 'a) 1 Digit', unit: p.gr, v: q, d: 3, exakt: true }, { k: 'b) Prozentteil', unit: p.gr, v: (p.pz / 100) * M, d: 4 }, { k: 'c) Digit-Teil', unit: p.gr, v: p.n * q, d: 3, exakt: true }, { k: 'd) ± gesamt', unit: p.gr, v: R.gDigital(p.pz, M, p.n, q), d: 4 }]; },
    fehler: (p) => { const M = zahl(p.t); return [{ ask: 0, v: 1, msg: 'Zähle die Stellen nach dem Komma. 1 Digit ist ein Schritt der letzten Ziffer.' }, { ask: 2, v: p.n, msg: 'Digit sind keine ganzen Einheiten. Rechne mal den Wert der letzten Stelle.' }, { ask: 3, v: (p.pz / 100) * M, msg: 'Der Digit-Teil fehlt noch.' }, { ask: 3, v: (p.pz / 100) * M + p.n, msg: 'Du hast ganze Einheiten statt Digit dazugezählt.' }]; },
    tipps: () => ['1 Digit = 1 Schritt der letzten Ziffer.', 'Prozentteil = Prozent : 100 · Anzeige. Digit-Teil = Anzahl Digit · Wert der letzten Stelle.', 'Beide Teile zusammenzählen.'],
    loesung: (p) => {
      const M = zahl(p.t), q = R.digit(p.d), a = (p.pz / 100) * M;
      return [
        `Formel ohne Zahlen: ${eq('G = Prozent : 100 · Anzeige + n · Digit')}`,
        `a) Letzte Stelle: ${eq(`1 Digit = ${fmt(q, 3)} ${p.gr}`)}`, `b) ${eq(`${fmt(p.pz)} : 100 · ${p.t} ${p.gr} = ${fmt(a, 4)} ${p.gr}`)}`,
        `c) ${eq(`${p.n} · ${fmt(q, 3)} ${p.gr} = ${fmt(p.n * q, 3)} ${p.gr}`)}`, `d) ${eq(`G = ${fmt(a, 4)} ${p.gr} + ${fmt(p.n * q, 3)} ${p.gr} = ${fmt(a + p.n * q, 4)} ${p.gr}`)}. Viele Ziffern heissen also nicht, dass alle stimmen.`,
      ];
    },
    loesungsbild: (p) => B.anzeige({ t: p.t, einheit: p.gr, genau: genau(p), hervor: true, zeile: `± ${fmt(R.gDigital(p.pz, zahl(p.t), p.n, R.digit(p.d)), 4)} ${p.gr}` }),
  }),

  task({
    id: 'mi20', karte: 'genau', stufe: 3, familie: 'fehler', src: 'eigene Idee zu Automatiker-Lehrgang S. 21 (Vergleichsmessung)',
    title: 'Zwei Geräte, zwei Werte: Ist eines defekt?',
    gen: () => ({ z: pick([23.5, 23.6, 22.6, 22.8]), D: pick([23.9, 24]), K: 1.5, B: 30, pz: 0.5, n: 3, o: ord(3) }),
    draw: (p) => B.baender([{ n: `Zeigergerät: ${fmt(p.z)} V`, m: p.z, g: R.gZeiger(p.K, p.B), farbe: 'F' }, { n: `Digitalgerät: ${p.D.toFixed(2).replace('.', ',')} V`, m: p.D, g: R.gDigital(p.pz, p.D, p.n, 0.01), farbe: 'L' }], { von: 22, bis: 25, schritt: 0.5, einheit: 'V', band: false }),
    text: (p) => `Zwei Messgeräte messen dieselbe Spannung. Das Zeigergerät (${fmt(p.K)} % vom Endwert, Bereich ${p.B} V) zeigt ${fmt(p.z)} V. Das Digitalgerät (±(${fmt(p.pz)} % v. M. + ${p.n} Digit)) zeigt ${p.D.toFixed(2).replace('.', ',')} V. a) Fehlergrenze des Zeigergeräts? b) Fehlergrenze des Digitalgeräts? c) Wie weit liegen die Anzeigen auseinander? d) Passen beide Messungen zusammen?`,
    asks: (p) => {
      const a = R.gZeiger(p.K, p.B), b = R.gDigital(p.pz, p.D, p.n, 0.01), ok = p.D - p.z <= a + b;
      const j = 'ja, die zwei Bereiche überlappen sich', n = 'nein, die zwei Bereiche überlappen sich nicht';
      return [{ k: 'a) Zeigergerät ±', unit: 'V', v: a, d: 3 }, { k: 'b) Digitalgerät ±', unit: 'V', v: b, d: 3 }, { k: 'c) Unterschied', unit: 'V', v: p.D - p.z, d: 2 },
        W('d) passen sie?', p.o[0], ok ? j : n, [[ok ? n : j, `Unterschied ${fmt(p.D - p.z, 2)} V, beide Fehlergrenzen zusammen ${fmt(a + b, 2)} V. Vergleiche.`], ['nein, denn nur gleiche Anzeigen passen zusammen', 'Jedes Gerät darf in seinen Grenzen abweichen. Gleiche Anzeigen sind nicht nötig.']])];
    },
    fehler: (p) => [{ ask: 0, v: (p.K / 100) * p.z, msg: 'Zeigergerät: Prozent vom Endwert, nicht von der Anzeige.' }, { ask: 1, v: (p.pz / 100) * p.D, msg: 'Die 3 Digit fehlen. 1 Digit = 0,01 V.' }, { ask: 1, v: (p.pz / 100) * p.D + 3, msg: '3 Digit sind 0,03 V, nicht 3 V.' }],
    tipps: () => ['Zeigergerät: Prozent vom Endwert. Digitalgerät: Prozent von der Anzeige plus Digit.', 'Zeichne für jedes Gerät den Bereich von Anzeige − G bis Anzeige + G.', 'Überlappen sich die Bereiche, kann der wirkliche Wert dort liegen.'],
    loesung: (p) => {
      const a = R.gZeiger(p.K, p.B), b = R.gDigital(p.pz, p.D, p.n, 0.01), ok = p.D - p.z <= a + b;
      return [
        `Formel ohne Zahlen: ${eq('G_Z = Genauigkeit : 100 · Endwert')}, ${eq('G_D = Prozent : 100 · Anzeige + n · Digit')}`,
        `a) ${eq(`G_Z = ${fmt(p.K)} : 100 · ${p.B} V = ${fmt(a, 3)} V`)}`, `b) ${eq(`G_D = ${fmt(p.pz)} : 100 · ${fmt(p.D)} V + ${p.n} · 0,01 V = ${fmt(b, 3)} V`)}`,
        `c) ${eq(`${fmt(p.D)} V − ${fmt(p.z)} V = ${fmt(p.D - p.z, 2)} V`)}`,
        `d) Zusammen dürfen sie ${eq(`${fmt(a, 3)} V + ${fmt(b, 3)} V = ${fmt(a + b, 3)} V`)} auseinanderliegen. ${ok ? 'Der Unterschied ist kleiner: Beide Geräte können in Ordnung sein.' : 'Der Unterschied ist grösser: Mindestens ein Gerät stimmt nicht. Kontrollieren lassen (kalibrieren).'}`,
      ];
    },
    loesungsbild: (p) => B.baender([{ n: `Zeigergerät: ${fmt(p.z)} V`, m: p.z, g: R.gZeiger(p.K, p.B), farbe: 'F' }, { n: `Digitalgerät: ${p.D.toFixed(2).replace('.', ',')} V`, m: p.D, g: R.gDigital(p.pz, p.D, p.n, 0.01), farbe: 'L' }], { von: 22, bis: 25, schritt: 0.5, einheit: 'V', grenzen: 2, schnitt: true }),
  }),

  task({
    id: 'mi21', karte: 'genau', stufe: 3, familie: 'kette', src: AL + '22, Aufgabe 11 (gerechnet statt gemessen)',
    title: 'Parallaxe: schräg auf den Zeiger geschaut',
    gen: () => ({ seite: pick(['links', 'rechts'] as const), ...pick([{ h: 3, w: 20 }, { h: 2.5, w: 30 }, { h: 4, w: 15 }, { h: 2, w: 25 }]), ...pick([{ t: 1.2, u: 0.5 }, { t: 1, u: 0.2 }, { t: 1.5, u: 1 }]), o: ord(2, 3) }),
    draw: (p) => B.parallaxe({ seite: p.seite, h: `h = ${fmt(p.h)} mm`, w: `${p.w}°` }),
    text: (p) => `Der Zeiger schwebt h = ${fmt(p.h)} mm über der Skala. Du schaust von ${p.seite} mit ${p.w}° zur Senkrechten. Ein Skalenteil ist ${fmt(p.t)} mm breit und bedeutet ${fmt(p.u)} V. (Der Winkel im Bild ist nicht massstäblich.) a) Um wie viele mm liest du daneben? b) Wie viele Volt sind das? c) Liest du zu viel oder zu wenig ab? d) Wie vermeidest du den Fehler?`,
    asks: (p) => {
      const s = R.parallaxe(p.h, p.w), zv = p.seite === 'links';
      return [{ k: 'a) s', unit: 'mm', v: s, d: 2 }, { k: 'b) Fehler', unit: 'V', v: (s / p.t) * p.u, d: 3, tol: 0.03 },
        W('c) Ablesung', p.o[0], zv ? 'zu viel' : 'zu wenig', [[zv ? 'zu wenig' : 'zu viel', `Verlängere die Blicklinie von ${p.seite} über den Zeiger bis zur Skala. Sie trifft auf der anderen Seite.`]]),
        W('d) vermeiden', p.o[1], 'Zeiger und sein Spiegelbild zur Deckung bringen', [['Zeiger und Skalenende zur Deckung bringen', 'Damit änderst du nur den Messwert. Der Blickwinkel bleibt schief.'], ['Zeiger und Nullpunkt vor der Messung vertauschen', 'Das geht nicht. Es kommt nur auf den senkrechten Blick an.']])];
    },
    fehler: (p) => [{ ask: 0, v: p.h * Math.sin((p.w * Math.PI) / 180), msg: 'h ist die Ankathete, s die Gegenkathete. Das gibt den Tangens.' }, { ask: 0, v: p.h / Math.tan((p.w * Math.PI) / 180), msg: 'Der Winkel ist zur Senkrechten gemessen: s = h · tan φ.' }],
    tipps: () => ['h, s und die Blicklinie bilden ein rechtwinkliges Dreieck. Der Winkel sitzt oben am Zeiger.', 's = h · tan φ. Danach: Skalenteile = s : Breite eines Skalenteils.', 'Von links schaust du auf eine Stelle rechts vom Zeiger.'],
    loesung: (p) => {
      const s = R.parallaxe(p.h, p.w);
      return [
        `Formel ohne Zahlen: ${eq('s = h · tan φ')}, ${eq('Fehler = s : b · c')} (b = Breite eines Skalenteils, c = Wert eines Skalenteils)`,
        `a) ${eq(`s = ${fmt(p.h)} mm · tan ${p.w}° = ${fmt(s, 2)} mm`)}`, `b) ${eq(`${fmt(s, 2)} mm : ${fmt(p.t)} mm · ${fmt(p.u)} V = ${fmt((s / p.t) * p.u, 3)} V`)}`,
        `c) Von ${p.seite} liest du auf der ${p.seite === 'links' ? 'rechten Seite, also zu viel' : 'linken Seite, also zu wenig'}.`,
        'd) Senkrecht schauen. Bei einer Spiegelskala verdeckt der Zeiger dann genau sein Spiegelbild.',
      ];
    },
    loesungsbild: (p) => B.parallaxe({ seite: p.seite, h: `h = ${fmt(p.h)} mm`, w: `${p.w}°`, s: `s = ${fmt(R.parallaxe(p.h, p.w), 2)} mm`, spiegel: true }),
  }),

  task({
    id: 'mi22', karte: 'genau', stufe: 2, familie: 'begruenden', src: AL + '22',
    title: 'Welcher Messfehler ist das?',
    gen: () => ({ r: mischen(ARTEN), i: ARTEN.map(() => pick([0, 1])), o: ord(4, 4, 4, 4) }),
    text: (p) => `Ordne jede Situation einem Fehler zu.<br>${p.r.map((a: Art, k: number) => `${'abcd'[k]}) ${LAGEN[a][p.i[k]]}`).join('<br>')}`,
    asks: (p) => p.r.map((a: Art, k: number) => W(`${'abcd'[k]})`, p.o[k], a, ARTEN.filter((x) => x !== a).map((x): [string, string] => [x, GRUND[a]]))),
    tipps: () => ['Frage zuerst: Wo steckt die Ursache? Beim Menschen, im Gerät, in der Umgebung oder in der Schaltung?', 'Mensch: Ablesefehler. Gerät: Anzeigefehler. Umgebung: Einflussfehler. Schaltung: Systemfehler.', 'Jeder Fehler kommt genau einmal vor. Beginne mit der Situation, bei der du sicher bist.'],
    loesung: (p) => p.r.map((a: Art, k: number) => `${'abcd'[k]}) <b>${a}</b>: ${GRUND[a]}`),
  }),

  // ---------- Kurvenform ----------
  task({
    id: 'mi23', karte: 'kurve', stufe: 2, familie: 'bild', src: AL + '13, 16 und 25',
    title: 'Welche Kurve misst ein einfaches Gerät falsch?',
    gen: () => ({ r: mischen(['sinus', 'rechteck', 'saege'] as const), U: pick([10, 20, 12, 5]), o: ord(3, 3) }),
    draw: (p) => B.formen(p.r, { U: `${p.U} V` }),
    text: (p) => `Alle drei Wechselspannungen haben den Scheitelwert ${l(p.U + ' V')}. Ein einfaches Multimeter bildet den Mittelwert (ohne Vorzeichen) und nimmt ihn mal 1,11. Das ist nur für Sinus richtig. a) Welche Kurve zeigt es richtig an? b) Was zeigt es beim Rechteck an? c) Wie gross ist der wirkliche Effektivwert beim Rechteck? d) Welche Aufschrift braucht ein Gerät, das alle drei richtig misst?`,
    asks: (p) => {
      const k = p.r.indexOf('sinus');
      return [
        W('a) richtig', p.o[0], `Kurve ${'ABC'[k]}`, [0, 1, 2].filter((i) => i !== k).map((i): [string, string] => [`Kurve ${'ABC'[i]}`, `Das ist ein ${NAME[p.r[i] as B.Form]}. Der Faktor 1,11 passt nur für Sinus.`])),
        { k: 'b) Anzeige', unit: 'V', v: 1.11 * p.U }, { k: 'c) U_eff', unit: 'V', v: p.U, tol: 0.01 },
        W('d) Aufschrift', p.o[1], 'True RMS (TRMS)', [['CAT III 600 V', 'Das ist die Messkategorie. Sie sagt etwas über die Sicherheit, nicht über die Kurvenform.'], ['Auto Range', 'Das Gerät wählt damit nur den Messbereich selbst.']]),
      ];
    },
    fehler: (p) => [{ ask: 2, v: p.U / W2, msg: 'Durch √2 gilt nur bei Sinus. Das Rechteck hat immer den vollen Wert, einmal plus, einmal minus.' }, { ask: 1, v: p.U, msg: 'Der Mittelwert stimmt. Das Gerät nimmt ihn noch mal 1,11.' }],
    tipps: () => ['Der Effektivwert heizt gleich stark wie eine Gleichspannung mit diesem Wert.', 'Ohne Vorzeichen ist das Rechteck immer auf dem vollen Wert. Sein Mittelwert ist darum der Scheitelwert.', 'Anzeige = 1,11 · Mittelwert.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('Anzeige = 1,11 · Mittelwert')}`,
      `a) Kurve ${'ABC'[p.r.indexOf('sinus')]}, der Sinus.`,
      `b) Mittelwert ohne Vorzeichen: ${p.U} V. ${eq(`Anzeige = 1,11 · ${p.U} V = ${fmt(1.11 * p.U)} V`)}, also 11 % zu viel.`,
      `c) Das Rechteck heizt immer mit ${p.U} V, die Richtung ist egal: ${eq(`${l('U_eff')} = ${l(p.U + ' V')}`)}`,
      'd) True RMS: echter Effektivwert. RMS heisst Root Mean Square, der quadratische Mittelwert.',
    ],
    loesungsbild: (p) => B.formen(p.r, { U: `${p.U} V`, hervor: [p.r.indexOf('sinus')] }),
  }),

  task({
    id: 'mi24', karte: 'kurve', stufe: 2, familie: 'fehler', src: AL + '20 und 25 · eigene Idee',
    title: 'Fehler finden: Messlinien am Oszilloskop',
    gen: () => ({ dU: pick([68, 34, 80, 48, 20]), dt: pick([10, 5, 4, 2, 8]), o: ord(3) }),
    draw: (p) => B.cursor({ dU: `${p.dU} V`, dt: `${p.dt} ms` }),
    text: (p) => `Das Oszilloskop zeigt eine Sinusspannung. Ayla hat Messlinien gesetzt und schreibt auf:<br>Zeile 1: Scheitelwert Û = ${p.dU} V<br>Zeile 2: Effektivwert = Û : √2<br>Zeile 3: Periode T = ${p.dt} ms<br>Zeile 4: Frequenz f = 1 : T<br>a) Welche Zeilen sind falsch? Rechne richtig: b) Û, c) U_eff, d) T, e) f.`,
    asks: (p) => [
      W('a) falsch', p.o[0], 'Zeilen 1 und 3', [['Zeilen 1 und 2', 'Zeile 2 stimmt als Formel. Schau, von wo bis wo die senkrechten Linien reichen.'], ['Zeilen 3 und 4', 'Zeile 4 stimmt als Formel. Schau, von wo bis wo die waagrechten Linien reichen.']]),
      { k: 'b) Û', unit: 'V', v: p.dU / 2 }, { k: 'c) U_eff', unit: 'V', v: p.dU / 2 / W2 }, { k: 'd) T', unit: 'ms', v: 2 * p.dt }, { k: 'e) f', unit: 'Hz', v: 1000 / (2 * p.dt) },
    ],
    fehler: (p) => [{ ask: 1, v: p.dU, msg: 'Das ist Spitze-Spitze: von ganz unten bis ganz oben. Û zählt ab der Mittellinie.' }, { ask: 2, v: p.dU / W2, msg: 'Du hast Spitze-Spitze durch √2 geteilt. Nimm zuerst die Hälfte.' }, { ask: 3, v: p.dt, msg: 'Vom höchsten zum tiefsten Punkt ist es nur eine halbe Periode.' }, { ask: 4, v: 1000 / p.dt, msg: 'Du hast mit der halben Periode gerechnet.' }, { ask: 4, v: 1 / (2 * p.dt), msg: 'T steht in ms. Rechne zuerst in Sekunden um.' }],
    tipps: () => ['Die waagrechten Linien liegen am tiefsten und am höchsten Punkt. Das heisst Spitze-Spitze.', 'Û = ΔU : 2. U_eff = Û : √2.', 'Die senkrechten Linien liegen beim Maximum und beim nächsten Minimum. T = 2 · Δt, f = 1 : T.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('Û = ΔU : 2')}, ${eq('U_eff = Û : √2')}, ${eq('T = 2 · Δt')}, ${eq('f = 1 : T')}`,
      'a) Zeilen 1 und 3. ΔU ist Spitze-Spitze, Δt ist eine halbe Periode. Die Formeln in Zeile 2 und 4 stimmen.',
      `b) ${eq(`${l('Û')} = ${p.dU} V : 2 = ${l(fmt(p.dU / 2) + ' V')}`)}`, `c) ${eq(`${l('U_eff')} = ${fmt(p.dU / 2)} V : √2 = ${l(fmt(p.dU / 2 / W2) + ' V')}`)}`,
      `d) ${eq(`T = 2 · ${p.dt} ms = ${2 * p.dt} ms`)}`, `e) ${eq(`f = 1 : ${fmt((2 * p.dt) / 1000, 3)} s = ${fmt(1000 / (2 * p.dt))} Hz`)}`,
    ],
    loesungsbild: (p) => B.cursor({ dU: `${p.dU} V`, dt: `${p.dt} ms`, zeige: ['U', 'T', 'eff'], werte: { U: `Û = ${fmt(p.dU / 2)} V`, T: `T = ${2 * p.dt} ms`, eff: `U_eff = ${fmt(p.dU / 2 / W2)} V` } }),
  }),

  task({
    id: 'mi25', karte: 'kurve', stufe: 3, familie: 'kette', src: 'eigene Idee zu Automatiker-Lehrgang S. 25 (pulsweitenmodulierter Gleichstrom)',
    title: 'Gepulste Heizung: Mittelwert oder Effektivwert?',
    gen: () => ({ ...pick([{ U: 24, e: 5, T: 20 }, { U: 24, e: 9, T: 25 }, { U: 12, e: 4, T: 25 }, { U: 48, e: 5, T: 20 }, { U: 24, e: 16, T: 25 }]), R: pick([12, 8, 6]), o: ord(3) }),
    draw: (p) => B.pwm({ U: `${p.U} V`, d: p.e / p.T, ein: `${p.e} ms`, T: `${p.T} ms` }),
    text: (p) => `Eine Steuerung schaltet ${l(p.U + ' V')} Gleichspannung sehr schnell ein und aus (Pulsweitenmodulation, PWM). Das Bild zeigt die Zeiten. Die Heizung hat ${p.R} Ω. a) Wie gross ist der Anteil der Einschaltzeit in Prozent? b) Welchen Mittelwert zeigt ein Messgerät auf «V=»? c) Wie gross ist der Effektivwert? Formel: U_eff = U · √(t_ein : T). d) Welche Leistung hat die Heizung im Mittel? e) Mit welchem Wert musst du für die Wärme rechnen?`,
    asks: (p) => { const d = p.e / p.T, u = R.pwmEff(p.U, d); return [{ k: 'a) Anteil', unit: '%', v: d * 100, d: 1 }, { k: 'b) Mittelwert', unit: 'V', v: R.pwmMittel(p.U, d) }, { k: 'c) U_eff', unit: 'V', v: u }, { k: 'd) P', unit: 'W', v: (u * u) / p.R },
      W('e) Wärme', p.o[0], 'mit dem Effektivwert', [['mit dem Mittelwert', 'Damit kommst du auf eine zu kleine Leistung. Die Leistung hängt vom Quadrat der Spannung ab.'], ['mit dem Scheitelwert', 'Der gilt nur in der Einschaltzeit. Danach ist die Spannung null.']])]; },
    fehler: (p) => { const d = p.e / p.T; return [{ ask: 3, v: (p.U * d) ** 2 / p.R, msg: 'Du hast mit dem Mittelwert gerechnet. Für die Wärme zählt der Effektivwert.' }, { ask: 3, v: p.U ** 2 / p.R, msg: 'Das ist die Leistung nur in der Einschaltzeit.' }, { ask: 2, v: p.U * d, msg: 'Das ist der Mittelwert. Beim Effektivwert steht der Anteil unter der Wurzel.' }]; },
    tipps: () => ['Anteil = Einschaltzeit : Periode.', 'Mittelwert = U · Anteil. Effektivwert = U · √Anteil.', 'P = U_eff² : R. Kontrolle: Leistung beim Einschalten mal Anteil.'],
    loesung: (p) => {
      const d = p.e / p.T, u = R.pwmEff(p.U, d);
      return [
        `Formel ohne Zahlen: ${eq('U_m = U · t_ein : T')}, ${eq('U_eff = U · √(t_ein : T)')}, ${eq('P = U_eff² : R')}`,
        `a) ${eq(`${p.e} ms : ${p.T} ms · 100 % = ${fmt(d * 100, 1)} %`)}`, `b) ${eq(`${l('U_m')} = ${p.U} V · ${fmt(d, 2)} = ${l(fmt(p.U * d) + ' V')}`)}`,
        `c) ${eq(`${l('U_eff')} = ${p.U} V · √${fmt(d, 2)} = ${l(fmt(u) + ' V')}`)}`, `d) ${eq(`${v('P')} = (${fmt(u)} V)² : ${p.R} Ω = ${v(fmt((u * u) / p.R) + ' W')}`)}`,
        'e) Mit dem Effektivwert. Messen kann ihn nur ein True-RMS-Gerät, das auch den Gleichanteil mitnimmt (AC+DC).',
      ];
    },
    loesungsbild: (p) => { const d = p.e / p.T; return B.pwm({ U: `${p.U} V`, d, ein: `${p.e} ms`, T: `${p.T} ms`, mittel: `${fmt(p.U * d)} V`, eff: `${fmt(R.pwmEff(p.U, d))} V`, flaeche: true }); },
  }),
]);

/** Achse für mi18: passt um das grössere Band. */
export function achse(p: { K: number; M: number; B: number }) {
  const G = R.gZeiger(p.K, p.B), s = [0.1, 0.2, 0.5, 1, 2, 5].find((x) => (4 * G) / x <= 8)!;
  return { von: Math.floor((p.M - 1.9 * G) / s) * s, bis: Math.ceil((p.M + 1.9 * G) / s) * s, schritt: s };
}
export const zahl = (t: string) => Number(t.replace(',', '.'));
export const genau = (p: { pz: number; n: number }) => `±(${fmt(p.pz)} % v. M. + ${p.n} Digit)`;
