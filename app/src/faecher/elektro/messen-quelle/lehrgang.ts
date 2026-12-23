// Aufgaben al20–al23 nach dem Automatiker-Lehrgang (Swissmem) S. 66–68, 23.12.2026: Batterietest, Netzgerät mit
// Strombegrenzung, geregeltes Netzgerät als Blockschaltbild, einfaches Steckernetzteil. Eigene Situationen und Bilder.
// Nachgerechnet in tests/elektro-lehrgang-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { batterietest, begrenzung, ersatzquelleBild, netzgeraet } from './lehrgang-bilder';

const AL = 'nach Automatiker-Lehrgang S. ';
export const V = (x: number, d?: number) => `${fmt(x, d)} V`;
export const A = (x: number, d?: number) => `${fmt(x, d)} A`;
export const O = (x: number, d?: number) => `${fmt(x, d)} Ω`;

// ---------- al20: zwei Batterien mit dem Prüfwiderstand ----------
export type Al20 = { U0: number; R: number; Ua: number; Ub: number; tausch: boolean; o: number[][] };
/** Kleine Innenwiderstände mit 3 Stellen, sonst wird das Runden zu grob. */
export const Oi = (x: number) => O(x, x < 1 ? 3 : 2);
/** Innenwiderstand aus Leerlauf- und Klemmenspannung an einem bekannten Widerstand. */
export const innen = (U0: number, U: number, R: number) => { const I = U / R; return { I, Ri: (U0 - U) / I }; };
export const tab20 = (p: Al20, n = 0) => { const [u, v] = p.tausch ? [p.Ub, p.Ua] : [p.Ua, p.Ub], z = (x: number) => innen(p.U0, x, p.R); return versuchsTabelle(['Batterie', 'S offen', 'S zu', ...(n ? ['I', 'R_i'] : [])], [['A', V(p.U0), V(u), ...(n ? [A(z(u).I, 3), Oi(z(u).Ri)] : [])], ['B', V(p.U0), V(v), ...(n ? (n > 1 ? [A(z(v).I, 3), Oi(z(v).Ri)] : ['?', '?']) : [])]], 'Messwerte der zwei Batterien'); };
const AL20: Task = task({
  id: 'al20', karte: 'quelle', stufe: 2, familie: 'umgekehrt', title: 'Welche Batterie ist alt?', src: `${AL}67, Aufgabe 13 (Messablauf; Vergleich und Werte eigen)`,
  gen: () => { const [U0, R, Ua, Ub] = pick([[4.5, 10, 4.3, 3.6], [9, 50, 8.6, 6.5], [1.5, 5, 1.4, 1], [12, 6, 11.7, 9.6], [6, 12, 5.8, 4.8]]); return { U0, R, Ua, Ub, tausch: pick([true, false]), o: ord(3, 3) }; },
  draw: (p) => batterietest({ zu: false, R: O(p.R) }),
  text: (p) => { const [u, v] = p.tausch ? [p.Ub, p.Ua] : [p.Ua, p.Ub]; return `Du prüfst zwei gleiche Batterien. Du hast nur einen Spannungsmesser und einen Widerstand R = ${O(p.R)}. Bei offenem Schalter zeigen beide ${l(V(p.U0))}. Bei geschlossenem Schalter zeigt Batterie A ${l(V(u))} und Batterie B ${l(V(v))}. a) Welcher Strom fliesst bei Batterie A? b) Wie gross ist der Innenwiderstand von A? c) Und von B? d) Welche Batterie ist alt? e) Warum genügt die Messung bei offenem Schalter nicht?`; },
  asks: (p) => { const [u, v] = p.tausch ? [p.Ub, p.Ua] : [p.Ua, p.Ub], a = innen(p.U0, u, p.R), b = innen(p.U0, v, p.R); return [
    { k: 'a) I bei A', unit: 'A', v: a.I, d: 3 }, { k: 'b) R_i von A', unit: 'Ω', v: a.Ri, d: a.Ri < 1 ? 3 : 2, tol: 0.025 }, { k: 'c) R_i von B', unit: 'Ω', v: b.Ri, d: b.Ri < 1 ? 3 : 2, tol: 0.025 },
    W('d) alt ist', p.o[0], p.tausch ? 'Batterie A' : 'Batterie B', [[p.tausch ? 'Batterie B' : 'Batterie A', 'Diese Batterie hält ihre Spannung unter Last gut. Ihr Innenwiderstand ist klein.'], ['keine von beiden', 'Die Leerlaufspannung ist gleich, aber eine bricht unter Last stark ein.']]),
    W('e) Grund', p.o[1], 'Ohne Strom geht an R_i nichts verloren', [['Ohne Strom ist der Innenwiderstand null', 'R_i ist immer da. Ohne Strom merkt man ihn nur nicht: I · R_i = 0.'], ['Ohne Strom misst das Gerät immer falsch', 'Das Gerät misst richtig, nämlich die Leerlaufspannung U_0.']]),
  ]; },
  fehler: (p) => { const [u, v] = p.tausch ? [p.Ub, p.Ua] : [p.Ua, p.Ub], a = innen(p.U0, u, p.R), b = innen(p.U0, v, p.R); return [
    { ask: 0, v: p.U0 / p.R, msg: 'Am Widerstand liegt die Klemmenspannung bei geschlossenem Schalter, nicht U_0.' }, { ask: 0, v: (p.U0 - u) / p.R, msg: 'Das ist die verlorene Spannung. Sie liegt an R_i, nicht an R.' },
    { ask: 1, v: u / a.I, msg: 'Das ist wieder der Widerstand R. An R_i liegt U_0 − U.' }, { ask: 1, v: b.Ri, msg: 'Das ist Batterie B.' }, { ask: 2, v: a.Ri, msg: 'Das ist Batterie A.' }, { ask: 2, v: (p.U0 - v) / a.I, msg: 'Bei Batterie B fliesst ein anderer Strom. Rechne ihn neu.' },
  ]; },
  tipps: () => ['Schalter zu: Der Spannungsmesser liegt auch am Widerstand R. Daraus bekommst du den Strom.', 'I = U : R. Verlorene Spannung = U_0 − U.', 'R_i = (U_0 − U) : I. Alte Batterie: grosses R_i.'],
  loesung: (p) => { const [u, v] = p.tausch ? [p.Ub, p.Ua] : [p.Ua, p.Ub], a = innen(p.U0, u, p.R), b = innen(p.U0, v, p.R); return [
    `Formel ohne Zahlen: ${eq('I = U : R')}, ${eq('R_i = (U_0 − U) : I')}`,
    `a) ${eq(`${f('I')} = ${V(u)} : ${O(p.R)} = ${f(A(a.I, 3))}`)}`,
    `b) ${eq(`R_i = (${fmt(p.U0)} − ${fmt(u)}) V : ${A(a.I, 3)} = ${Oi(a.Ri)}`)}`,
    `c) ${eq(`${f('I')} = ${V(v)} : ${O(p.R)} = ${f(A(b.I, 3))}`)}, ${eq(`R_i = (${fmt(p.U0)} − ${fmt(v)}) V : ${A(b.I, 3)} = ${Oi(b.Ri)}`)}`,
    `d) Batterie ${p.tausch ? 'A' : 'B'} ist alt. Beim Altern wächst der Innenwiderstand.`,
    'e) Bei offenem Schalter ist I = 0. Dann ist auch I · R_i = 0, und beide zeigen die volle Leerlaufspannung.',
  ]; },
  loesungsbild: (p) => tab20(p, 2),
});

// ---------- al21: Netzgerät mit Strombegrenzung ----------
export type Al21 = { U: number; Im: number; Ra: number; Rb: number; o: number[][] };
/** Arbeitspunkt am Netzgerät mit Strombegrenzung. */
export const netz = (U: number, Im: number, R: number) => (U / R <= Im ? { U, I: U / R, grenze: false } : { U: Im * R, I: Im, grenze: true });
const AL21: Task = task({
  id: 'al21', karte: 'quelle', stufe: 2, familie: 'bild', title: 'Netzgerät mit Strombegrenzung', src: `${AL}68 (Kennlinie des geregelten Netzgeräts; Strombegrenzung und Werte eigen)`,
  gen: () => { const [U, Im, Ra, Rb] = pick([[12, 0.5, 40, 10], [24, 1, 40, 12], [12, 1, 20, 6], [5, 0.5, 20, 4], [24, 2, 16, 6], [10, 0.5, 25, 8]]); return { U, Im, Ra, Rb, o: ord(3) }; },
  draw: (p) => begrenzung(p.U, p.Im),
  text: (p) => `Am Labornetzgerät stellst du ${l('U = ' + V(p.U))} und eine Strombegrenzung von ${f(A(p.Im))} ein. Das Bild zeigt die Kennlinie. a) Welcher Strom fliesst durch R = ${O(p.Ra)}? b) Du nimmst R = ${O(p.Rb)}. Welche Spannung zeigt das Netzgerät jetzt an? c) Wie gross muss R mindestens sein, damit die eingestellte Spannung bleibt? d) Zwei Kabel berühren sich: Kurzschluss. Was zeigt das Netzgerät?`,
  asks: (p) => [
    { k: 'a) I', unit: 'A', v: netz(p.U, p.Im, p.Ra).I, d: 3 }, { k: 'b) U', unit: 'V', v: netz(p.U, p.Im, p.Rb).U, d: 2 }, { k: 'c) R mindestens', unit: 'Ω', v: p.U / p.Im, d: 2 },
    W('d) Kurzschluss', p.o[0], `fast 0 V und ${A(p.Im)}`, [[`${V(p.U)} und ${A(p.Im)}`, 'Ohne Widerstand kann keine Spannung liegen: U = I · R mit R fast null.'], ['fast 0 V und 0 A', 'Das Gerät schaltet nicht ab. Es hält den Strom auf dem eingestellten Grenzwert.']]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.Im, msg: 'Der Grenzwert fliesst nur, wenn die Last ihn auch verlangt. Rechne U : R.' },
    { ask: 1, v: p.U, msg: `${V(p.U)} an ${O(p.Rb)} bräuchte ${A(p.U / p.Rb, 2)}. So viel gibt das Gerät nicht her.` },
    { ask: 2, v: p.U * p.Im, msg: 'Das ist die Leistung in W. Gefragt ist R = U : I.' },
  ],
  tipps: () => ['Rechne zuerst, welchen Strom der Widerstand bei der eingestellten Spannung ziehen würde.', 'Liegt er unter der Grenze, bleibt U fest. Liegt er darüber, bleibt I auf dem Grenzwert.', 'In der Begrenzung gilt U = I_max · R. Die Ecke der Kennlinie gibt R = U : I_max.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('I = U : R')}, ${eq('U = I_max · R')}`,
    `a) ${eq(`${f('I')} = ${V(p.U)} : ${O(p.Ra)} = ${f(A(p.U / p.Ra, 3))}`)}. Das ist weniger als ${A(p.Im)}: Die Spannung bleibt.`,
    `b) Bei ${V(p.U)} würden ${A(p.U / p.Rb, 2)} fliessen. Zu viel, die Begrenzung greift: ${eq(`${l('U')} = ${A(p.Im)} · ${O(p.Rb)} = ${l(V(p.Im * p.Rb))}`)}`,
    `c) ${eq(`R = ${V(p.U)} : ${A(p.Im)} = ${O(p.U / p.Im)}`)}`,
    `d) Der Strom bleibt bei ${A(p.Im)}, die Spannung sinkt fast auf null. So schützt die Begrenzung deine Schaltung. Darum stellst du sie vor dem ersten Einschalten ein.`,
  ],
  loesungsbild: (p) => begrenzung(p.U, p.Im, [{ x: p.U / p.Ra, y: p.U, n: 'a', links: true }, { x: p.Im, y: p.Im * p.Rb, n: 'b' }], [{ R: p.Ra, n: O(p.Ra) }, { R: p.Rb, n: O(p.Rb) }]),
});

// ---------- al22: geregeltes Netzgerät ----------
export const BLOCK = ['Transformator', 'Gleichrichter', 'Umsetzer', 'Vergleicher'];
const TUT = ['macht aus 230 V eine kleinere Wechselspannung', 'macht aus Wechselspannung Gleichspannung', 'stellt die Ausgangsspannung grösser oder kleiner', 'vergleicht Istwert und Sollwert der Spannung'];
export type Al22 = { q: number; q2: number; bruch: boolean; o: number[][] };
const AL22: Task = task({
  id: 'al22', karte: 'quelle', stufe: 2, familie: 'bild', title: 'So regelt ein Netzgerät seine Spannung', src: `${AL}68 (Blockschaltbild; Fragen eigen)`,
  gen: () => { const q = pick([0, 1, 2, 3]); return { q, q2: pick([0, 1, 2, 3].filter((i) => i !== q)), bruch: pick([true, false]), o: ord(4, 4, 3, 3) } as Al22; },
  draw: () => netzgeraet(),
  text: (p) => `Das Blockschaltbild zeigt ein geregeltes Netzgerät. Die Blöcke haben Nummern. a) Was macht Block ${p.q + 1}? b) Was macht Block ${p.q2 + 1}? c) Eine zweite Last kommt dazu, der Strom I steigt. Die Spannung U sinkt kurz. Was macht die Regelung? d) ${p.bruch ? 'Die Leitung vom Ausgang zu Block 4 bricht. Block 4 bekommt dort 0 V.' : 'Du drehst den Sollwert höher.'} Was macht U?`,
  asks: (p) => {
    const frage = (k: string, i: number, o: number[]) => W(k, o, TUT[i], [0, 1, 2, 3].filter((j) => j !== i).map((j): [string, string] => [TUT[j], `Das macht Block ${j + 1} (${BLOCK[j]}).`]));
    return [
      frage(`a) Block ${p.q + 1}`, p.q, p.o[0]), frage(`b) Block ${p.q2 + 1}`, p.q2, p.o[1]),
      W('c) Regelung', p.o[2], 'Sie steuert Block 3 höher, bis U wieder stimmt', [['Sie steuert Block 3 tiefer, bis I wieder stimmt', 'Verglichen wird die Spannung, nicht der Strom. Sie ist zu klein, also muss sie höher.'], ['Sie steuert Block 1 höher, bis U wieder stimmt', 'Zum Transformator führt kein Pfeil. Block 4 wirkt auf Block 3.']]),
      p.bruch
        ? W('d) U', p.o[3], 'U steigt bis zum grössten Wert', [['U sinkt bis fast auf null', 'Block 4 sieht 0 V und meint, die Spannung sei viel zu klein. Er steuert immer höher.'], ['U bleibt auf dem Sollwert', 'Ohne Rückmeldung kennt die Regelung den Istwert nicht mehr.']])
        : W('d) U', p.o[3], 'U steigt bis zum neuen Sollwert', [['U steigt bis zum grössten Wert', 'Sobald Istwert und Sollwert gleich sind, hört Block 4 auf zu verstellen.'], ['U bleibt auf dem alten Wert', 'Der Vergleich ergibt jetzt: Istwert zu klein. Block 3 wird höher gesteuert.']]),
    ];
  },
  tipps: () => ['Folge dem Weg von links nach rechts: zuerst kleiner, dann gleichgerichtet, dann eingestellt.', '~ heisst Wechselspannung, − heisst Gleichspannung. Der Block mit beiden Zeichen wandelt um.', 'Block 4 hat zwei Eingänge: − für den gemessenen Wert, + für den gewünschten Wert. Er wirkt auf Block 3.'],
  loesung: (p) => [
    'Weg: 1 Transformator (kleinere Wechselspannung), 2 Gleichrichter (Gleichspannung), 3 Spannungsumsetzer (stellt U ein), 4 Vergleicher (Istwert gegen Sollwert).',
    'c) Block 4 merkt: Istwert kleiner als Sollwert. Er steuert Block 3 höher, bis beide gleich sind. Darum ist U fast unabhängig vom Strom.',
    p.bruch ? 'd) Block 4 sieht immer 0 V. Er steuert Block 3 bis zum Anschlag hoch. U ist viel zu gross. Eine Regelung ohne Rückmeldung ist gefährlich.' : 'd) Der Istwert ist jetzt zu klein. Block 3 wird höher gesteuert, bis der neue Sollwert erreicht ist.',
    '<b>Warnung:</b> Auf der linken Seite liegen 230 V. Ein Netzgerät öffnen nur Fachleute. Sonst droht ein tödlicher Stromschlag.',
  ],
  loesungsbild: () => netzgeraet({ namen: BLOCK }),
});

// ---------- al23: einfaches Steckernetzteil ----------
export type Al23 = { U0: number; UN: number; IN: number; teil: number; Uz: number; o: number[][] };
export const al23 = (p: Pick<Al23, 'U0' | 'UN' | 'IN' | 'teil'>) => { const Ri = (p.U0 - p.UN) / p.IN, I = p.teil * p.IN; return { Ri, I, U: p.U0 - I * Ri, Pv: (p.U0 - p.UN) * p.IN }; };
const AL23: Task = task({
  id: 'al23', karte: 'quelle', stufe: 2, familie: 'kette', title: 'Auf dem Netzteil steht 12 V, du misst mehr', src: `${AL}67 (Kleintransformator mit Innenwiderstand; Situation und Werte eigen)`,
  gen: () => { const [U0, UN, IN] = pick([[16, 12, 0.5], [17, 12, 1], [12, 9, 0.6], [15, 12, 0.3], [30, 24, 0.5], [8, 6, 0.4]]); return { U0, UN, IN, teil: pick([0.25, 0.5]), Uz: UN + 1, o: ord(3) }; },
  draw: (p) => ersatzquelleBild({ U0: V(p.U0), Ri: '?', U: 'U', I: 'I' }),
  text: (p) => `Auf einem einfachen Steckernetzteil steht «${fmt(p.UN)} V DC, ${fmt(p.IN)} A». Ohne Last misst du aber ${l(V(p.U0))}. Bei ${f(A(p.IN))} sind es genau ${l(V(p.UN))}. Das Netzteil hat keine Regelung. Rechne mit einem festen Innenwiderstand. a) Wie gross ist R_i? b) Welche Spannung liegt an, wenn ein Gerät nur ${f(A(p.teil * p.IN, 3))} braucht? c) Welche Leistung wird bei ${A(p.IN)} im Netzteil zu Wärme? d) Das Gerät verträgt höchstens ${V(p.Uz)}. Passt das Netzteil?`,
  asks: (p) => { const x = al23(p); return [
    { k: 'a) R_i', unit: 'Ω', v: x.Ri, d: 2 }, { k: 'b) U', unit: 'V', v: x.U, d: 2 }, { k: 'c) P im Netzteil', unit: 'W', v: x.Pv, d: 2 },
    W('d) Netzteil', p.o[0], 'nein, die Spannung ist zu hoch', [['ja, denn auf dem Netzteil steht der passende Wert', 'Die aufgedruckte Spannung gilt nur beim Nennstrom. Das Gerät braucht weniger Strom.'], ['ja, denn das Gerät braucht weniger Strom', 'Gerade darum ist die Spannung höher: Am Innenwiderstand geht weniger verloren.']]),
  ]; },
  fehler: (p) => { const x = al23(p); return [
    { ask: 0, v: p.UN / p.IN, msg: 'Das ist der Widerstand der Last. An R_i liegt der Unterschied der zwei Spannungen.' }, { ask: 0, v: p.U0 / p.IN, msg: 'An R_i liegt nicht die ganze Leerlaufspannung, nur der Unterschied.' },
    { ask: 1, v: p.UN, msg: 'Dieser Wert gilt nur beim Nennstrom.' }, { ask: 1, v: x.I * x.Ri, msg: 'Das ist die verlorene Spannung. Von U_0 abziehen.' },
    { ask: 2, v: p.UN * p.IN, msg: 'Diese Leistung bekommt das Gerät. Gefragt ist die Wärme im Netzteil.' }, { ask: 2, v: p.U0 * p.IN, msg: 'Das ist die ganze erzeugte Leistung.' },
  ]; },
  tipps: () => ['Zeichne das Ersatzschaltbild: ideale Quelle U_0 und R_i in Reihe.', 'R_i = (U_0 − U) : I bei der Nennlast.', 'b) U = U_0 − I · R_i mit dem kleineren Strom. c) P = I² · R_i.'],
  loesung: (p) => { const x = al23(p); return [
    `Formel ohne Zahlen: ${eq('R_i = (U_0 − U) : I')}, ${eq('U = U_0 − I · R_i')}, ${eq('P_i = I² · R_i')}`,
    `a) ${eq(`R_i = (${fmt(p.U0)} − ${fmt(p.UN)}) V : ${A(p.IN)} = ${O(x.Ri)}`)}`,
    `b) ${eq(`${l('U')} = ${V(p.U0)} − ${A(x.I, 3)} · ${O(x.Ri)} = ${l(V(x.U, 2))}`)}`,
    `c) ${eq(`P_i = (${A(p.IN)})² · ${O(x.Ri)} = ${fmt(x.Pv, 2)} W`)}. Darum wird das Netzteil warm.`,
    `d) ${V(x.U, 2)} sind mehr als ${V(p.Uz)}. Das Gerät kann kaputtgehen. Nimm ein geregeltes Netzteil: Dort bleibt die Spannung fast gleich.`,
  ]; },
  loesungsbild: (p) => { const x = al23(p); return ersatzquelleBild({ U0: V(p.U0), Ri: O(x.Ri), U: V(x.U, 2), I: A(x.I, 3), Ui: V(x.I * x.Ri, 2) }); },
});

export const AUFGABEN_LEHRGANG: Task[] = sauber([AL20, AL21, AL22, AL23]);
