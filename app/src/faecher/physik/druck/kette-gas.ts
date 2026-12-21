// Niveau-Check N9 (21.12.2026): Bremsanlage und Kupplung als Kette, Gasgesetz (isobar, isochor umgekehrt,
// kombiniert, Gasblase mit Schweredruck, Fehler finden «°C statt K»).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 61 (2.9.1 Stempeldruck) und S. 117 (6.1 Allgemeine Gasgleichung).
// Formelzeichen und Stoffwerte nach Tabellenbuch Metall S. 39–40 (p_e, p_abs, p_amb, T = t + 273, Wasser ρ = 1000 kg/m³).
// Bildreferenzen im Bildkatalog: K0523 (Flüssigkeitsbremsanlage), K0522 (Kupplung mit Druckwandler), K0542 (Gas).
// Buch rechnet mit g ≈ 10 N/kg, wir mit 9,81 m/s² wie in der QN.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const AP = 'nach Arbeitsbuch Physik ', PI = Math.PI, g = 9.81;
const u = (x: number, e: string, d?: number) => `${fmt(x, d)} ${e}`;
/** Kreisfläche in mm² aus d in mm */
const A = (d: number) => (PI * d * d) / 4;
const K = (t: number) => t + 273;

// ---------- Bremse und Kupplung ----------
const KETTE = (p: { F: number; l1: number; l2: number; dK: number; dB: number }) => {
  const FK = (p.F * p.l1) / p.l2, pm = FK / A(p.dK);
  return { FK, pm, pb: 10 * pm, FB: pm * A(p.dB) };
};

const DR29 = task({
  id: 'dr29', karte: 'bremse', stufe: 3, familie: 'kette', knobel: true, title: 'Bremsanlage: vom Pedal bis zum Rad', src: AP + '61/11',
  gen: erst({ F: 140, l1: 324, l2: 60, dK: 28, dB: 35 }, () => ({ F: pick([120, 150, 160, 180, 200]), l1: pick([300, 320, 340]), l2: pick([50, 60, 70]), dK: pick([19, 22, 25, 28]), dB: pick([32, 36, 38, 42, 48]) })),
  draw: (p) => B.bremse({ ...p, ml1: `l_1 = ${p.l1}`, ml2: `l_2 = ${p.l2}`, mdK: `⌀${p.dK}`, mdB: `⌀${p.dB}`, F: `F = ${p.F} N`, FK: 'F_K', FB: 'F_B = ?', p: 'p_e = ?' }),
  text: (p) => `Bremsanlage eines Autos (vereinfacht). Der Fuss drückt mit ${f('F = ' + u(p.F, 'N'))} auf das Pedal. Das Pedal ist ein zweiseitiger Hebel mit ${l('l_1 = ' + u(p.l1, 'mm'))} und ${l('l_2 = ' + u(p.l2, 'mm'))}. Die Druckstange schiebt den Kolben im Hauptzylinder (${l('d_K = ' + u(p.dK, 'mm'))}). Das Öl drückt auf den Kolben im Bremssattel (${l('d_B = ' + u(p.dB, 'mm'))}). Reibung weglassen. Berechne a) die Kolbenkraft F_K im Hauptzylinder, b) den Überdruck p_e im Öl, c) die Kolbenkraft F_B im Bremssattel.`,
  asks: (p) => { const k = KETTE(p); return [{ k: 'a) F_K', unit: 'N', v: k.FK }, { k: 'b) p_e', unit: 'bar', v: k.pb }, { k: 'c) F_B', unit: 'N', v: k.FB }]; },
  fehler: (p) => { const k = KETTE(p); return [
    { ask: 0, v: (p.F * p.l2) / p.l1, msg: 'Umgekehrt: Der lange Arm l_1 ist beim Fuss. Der Hebel macht die Kraft grösser.' },
    { ask: 0, v: p.F, msg: 'Der Hebel fehlt. F · l_1 = F_K · l_2.' },
    { ask: 1, v: k.pm, msg: 'Das sind N/mm². 1 N/mm² sind 10 bar.' },
    { ask: 1, v: (10 * p.F) / A(p.dK), msg: 'Du hast die Fusskraft genommen. Auf den Kolben drückt F_K.' },
    { ask: 1, v: k.pb / 4, msg: 'Die Kreisfläche ist π · d² : 4, nicht π · d².' },
    { ask: 2, v: k.FK, msg: 'Gleich ist der Druck, nicht die Kraft. Der grössere Kolben gibt mehr Kraft.' },
    { ask: 2, v: (k.FK * p.dB) / p.dK, msg: 'Flächen verhalten sich wie d², nicht wie d.' },
    { ask: 2, v: (p.F * p.dB ** 2) / p.dK ** 2, msg: 'Der Hebel fehlt. Rechne mit F_K, nicht mit der Fusskraft.' },
  ]; },
  tipps: () => [
    'Geh der Kraft nach: Fuss, Pedalhebel, Hauptzylinder, Öl, Kolben im Bremssattel.',
    'Hebel: F · l_1 = F_K · l_2. Dann p_e = F_K : A_K mit A = π · d² : 4.',
    'Der Druck ist im ganzen Öl gleich: F_B = p_e · A_B. 1 N/mm² = 10 bar.',
  ],
  loesung: (p) => { const k = KETTE(p); return [
    `Formeln: ${eq(`${f('F')} · ${l('l_1')} = ${f('F_K')} · ${l('l_2')}`)} &nbsp; ${eq(`${v('p_e')} = ${f('F_K')} : A_K`)} &nbsp; ${eq(`${f('F_B')} = ${v('p_e')} · A_B`)}`,
    `a) ${eq(`${f('F_K')} = ${u(p.F, 'N')} · ${u(p.l1, 'mm')} : ${u(p.l2, 'mm')} = ${f(u(k.FK, 'N'))}`)}`,
    `b) ${eq(`A_K = π · (${u(p.dK, 'mm')})² : 4 = ${u(A(p.dK), 'mm²', 1)}`)} &nbsp; ${eq(`${v('p_e')} = ${u(k.FK, 'N')} : ${u(A(p.dK), 'mm²', 1)} = ${u(k.pm, 'N/mm²', 3)} = ${v(u(k.pb, 'bar'))}`)}`,
    `c) ${eq(`A_B = π · (${u(p.dB, 'mm')})² : 4 = ${u(A(p.dB), 'mm²', 1)}`)} &nbsp; ${eq(`${f('F_B')} = ${u(k.pm, 'N/mm²', 3)} · ${u(A(p.dB), 'mm²', 1)} = ${f(u(k.FB, 'N'))}`)}`,
    `Aus ${p.F} N am Pedal werden ${fmt(k.FB)} N am Kolben: rund ${fmt(k.FB / p.F, 1)}-mal mehr. Erst durch den Hebel, dann durch die grössere Kolbenfläche.`,
  ]; },
});

const DR30 = task({
  id: 'dr30', karte: 'bremse', stufe: 2, familie: 'umgekehrt', title: 'Wie fest muss man treten?', src: AP + '61/7 und 61/8',
  gen: erst({ p: 0.8, dK: 24, l1: 164, l2: 40, o: [0, 1, 2] }, () => ({ p: pick([0.6, 0.9, 1, 1.2]), dK: pick([19, 22, 25]), l1: pick([150, 164, 180, 200]), l2: pick([36, 40, 45, 50]), o: ord(3)[0] })),
  draw: (p) => B.bremse({ l1: p.l1, l2: p.l2, dK: p.dK, rad: false, ml1: `l_1 = ${p.l1}`, ml2: `l_2 = ${p.l2}`, mdK: `⌀${p.dK}`, F: 'F = ?', FK: 'F_K', p: `p_e = ${fmt(p.p)} MPa` }),
  text: (p) => `Damit die Bremse greift, muss der Druck im Öl um ${v(u(p.p, 'MPa'))} über dem Luftdruck liegen. Alle Masse stehen im Bild (in mm). Reibung weglassen. a) Welche Kraft F_K muss die Druckstange auf den Kolben ausüben? b) Wie gross ist die Fusskraft F? c) Man baut einen Hauptzylinder mit grösserem Durchmesser ein. Der Druck soll gleich bleiben. Was passiert mit der Fusskraft?`,
  asks: (p) => { const FK = p.p * A(p.dK); return [
    { k: 'a) F_K', unit: 'N', v: FK },
    { k: 'b) F', unit: 'N', v: (FK * p.l2) / p.l1 },
    W('c) Die Fusskraft', p.o, 'wird grösser', [['wird kleiner', 'Mehr Fläche braucht für den gleichen Druck mehr Kraft: F_K = p_e · A.'], ['bleibt gleich gross', 'Der Druck bleibt gleich, aber er wirkt auf mehr Fläche. Das braucht mehr Kraft.']]),
  ]; },
  fehler: (p) => { const FK = p.p * A(p.dK); return [
    { ask: 0, v: 10 * FK, msg: '1 MPa = 1 N/mm² = 10 bar. Mit mm² rechnest du direkt in N/mm².' },
    { ask: 0, v: 4 * FK, msg: 'Die Kreisfläche ist π · d² : 4.' },
    { ask: 0, v: (p.p + 0.1) * A(p.dK), msg: 'Der Luftdruck wirkt auch hinter dem Kolben. Es zählt nur der Überdruck.' },
    { ask: 1, v: (FK * p.l1) / p.l2, msg: 'Umgekehrt: Der Fuss sitzt am langen Arm. Er braucht weniger Kraft als F_K.' },
    { ask: 1, v: FK, msg: 'Der Hebel fehlt: F · l_1 = F_K · l_2.' },
  ]; },
  tipps: () => [
    'Rückwärts rechnen: zuerst die Kolbenkraft aus dem Druck, dann die Fusskraft über den Hebel.',
    '1 MPa = 1 N/mm². F_K = p_e · A mit A = π · d² : 4 in mm².',
    'Hebel um den Drehpunkt: F · l_1 = F_K · l_2, also F = F_K · l_2 : l_1.',
  ],
  loesung: (p) => { const FK = p.p * A(p.dK); return [
    `Formeln: ${eq(`${f('F_K')} = ${v('p_e')} · A`)} &nbsp; ${eq(`${f('F')} = ${f('F_K')} · ${l('l_2')} : ${l('l_1')}`)}`,
    `a) ${eq(`A = π · (${u(p.dK, 'mm')})² : 4 = ${u(A(p.dK), 'mm²', 1)}`)} &nbsp; ${eq(`${f('F_K')} = ${u(p.p, 'N/mm²')} · ${u(A(p.dK), 'mm²', 1)} = ${f(u(FK, 'N'))}`)}`,
    `b) ${eq(`${f('F')} = ${u(FK, 'N')} · ${u(p.l2, 'mm')} : ${u(p.l1, 'mm')} = ${f(u((FK * p.l2) / p.l1, 'N'))}`)}`,
    'c) Grössere Fläche, gleicher Druck: F_K = p_e · A wird grösser, also auch die Fusskraft. Darum sind Hauptzylinder klein und die Kolben an den Rädern gross.',
  ]; },
});

const DR31 = task({
  id: 'dr31', karte: 'bremse', stufe: 3, familie: 'kette', knobel: true, title: 'Kupplung mit Druckwandler (ohne Bild)', src: AP + '61/9 und 61/10',
  gen: erst({ F: 20, l1: 164, l2: 40, d2: 24, D: 36, d1: 12 }, () => ({ F: pick([20, 25, 30, 40]), l1: pick([150, 164, 180]), l2: pick([36, 40, 45]), d2: pick([20, 24, 28]), D: pick([32, 36, 40]), d1: pick([10, 12, 14]) })),
  text: (p) => `Hydraulische Kupplung, ohne Bild. <b>Mach zuerst eine Skizze</b> der ganzen Kette. Der Fuss drückt mit ${f('F = ' + u(p.F, 'N'))} auf das Pedal (zweiseitiger Hebel, Fuss ${l('l_1 = ' + u(p.l1, 'mm'))} vom Drehpunkt, Druckstange ${l('l_2 = ' + u(p.l2, 'mm'))}). Die Druckstange schiebt einen Kolben mit ${l('⌀' + u(p.d2, 'mm'))} ins Öl: Druck p_2. Dieses Öl drückt im Druckwandler auf einen Kolben mit ${l('⌀' + u(p.D, 'mm'))}. Er sitzt fest auf einem kleinen Kolben mit ${l('⌀' + u(p.d1, 'mm'))}. Der kleine Kolben erzeugt den Druck p_1 für den Kupplungszylinder. Reibung weglassen. Berechne a) die Kraft F_2 der Druckstange, b) den Überdruck p_2, c) den Überdruck p_1.`,
  asks: (p) => { const F2 = (p.F * p.l1) / p.l2, p2 = F2 / A(p.d2); return [
    { k: 'a) F_2', unit: 'N', v: F2 },
    { k: 'b) p_2', unit: 'bar', v: 10 * p2 },
    { k: 'c) p_1', unit: 'bar', v: (10 * p2 * p.D ** 2) / p.d1 ** 2 },
  ]; },
  fehler: (p) => { const F2 = (p.F * p.l1) / p.l2, p2 = 10 * (F2 / A(p.d2)); return [
    { ask: 0, v: (p.F * p.l2) / p.l1, msg: 'Umgekehrt: Am langen Arm l_1 sitzt der Fuss. Die Kraft wird grösser.' },
    { ask: 1, v: p2 / 10, msg: 'Das sind N/mm². 1 N/mm² sind 10 bar.' },
    { ask: 1, v: (10 * p.F) / A(p.d2), msg: 'Du hast die Fusskraft genommen. Auf den Kolben drückt F_2.' },
    { ask: 2, v: p2, msg: 'Im Druckwandler ändert sich der Druck. Gleich ist dort die Kraft auf beide Kolben.' },
    { ask: 2, v: (p2 * p.D) / p.d1, msg: 'Flächen verhalten sich wie d², nicht wie d.' },
    { ask: 2, v: (p2 * p.d1 ** 2) / p.D ** 2, msg: 'Umgekehrt: Die gleiche Kraft auf die kleine Fläche gibt mehr Druck.' },
  ]; },
  tipps: () => [
    'Skizze: Pedal → Kolben ⌀d_2 (Druck p_2) → grosser Kolben ⌀D im Druckwandler → kleiner Kolben ⌀d_1 (Druck p_1) → Kupplung.',
    'Hebel: F · l_1 = F_2 · l_2. Dann p_2 = F_2 : A_2.',
    'Im Druckwandler: F_D = p_2 · A_D wirkt auch auf den kleinen Kolben. p_1 = F_D : A_1 = p_2 · D² : d_1².',
  ],
  loesung: (p) => { const F2 = (p.F * p.l1) / p.l2, pm = F2 / A(p.d2), FD = pm * A(p.D), p1 = FD / A(p.d1); return [
    `Formeln: ${eq(`${f('F')} · ${l('l_1')} = ${f('F_2')} · ${l('l_2')}`)} &nbsp; ${eq(`${v('p_2')} = ${f('F_2')} : A_2`)} &nbsp; ${eq(`${v('p_1')} = ${v('p_2')} · A_D : A_1`)}`,
    `a) ${eq(`${f('F_2')} = ${u(p.F, 'N')} · ${u(p.l1, 'mm')} : ${u(p.l2, 'mm')} = ${f(u(F2, 'N'))}`)}`,
    `b) ${eq(`A_2 = π · (${u(p.d2, 'mm')})² : 4 = ${u(A(p.d2), 'mm²', 1)}`)} &nbsp; ${eq(`${v('p_2')} = ${u(F2, 'N')} : ${u(A(p.d2), 'mm²', 1)} = ${u(pm, 'N/mm²', 4)} = ${v(u(10 * pm, 'bar'))}`)}`,
    `c) Kraft auf den grossen Kolben: ${eq(`${f('F_D')} = ${u(pm, 'N/mm²', 4)} · ${u(A(p.D), 'mm²', 1)} = ${f(u(FD, 'N'))}`)}`,
    eq(`${v('p_1')} = ${u(FD, 'N')} : ${u(A(p.d1), 'mm²', 1)} = ${u(p1, 'N/mm²', 3)} = ${v(u(10 * p1, 'bar'))}`),
    `Kurz: ${eq(`${v('p_1')} = ${v('p_2')} · (${p.D} : ${p.d1})² = ${fmt(10 * pm)} bar · ${fmt((p.D / p.d1) ** 2)}`)}. Der Druckwandler arbeitet wie ein Druckübersetzer: gleiche Kraft, kleinere Fläche, mehr Druck.`,
  ]; },
});

const DR37 = task({
  id: 'dr37', karte: 'bremse', stufe: 1, familie: 'begruenden', title: 'Wo ist der Druck am grössten?', src: AP + '61/p1 (Art), Bild nach K0523',
  gen: () => ({ o: ord(4, 3, 3) }),
  draw: () => B.bremse({ l1: 324, l2: 60, dK: 22, dB: 40, F: 'F', FK: 'F_K', FB: 'F_B', p: 'p_e' }),
  text: () => 'Im Bild drückt der Fuss auf das Pedal. Der Kolben im Hauptzylinder ist kleiner als der Kolben im Bremssattel. Beantworte die drei Fragen.',
  asks: (p) => [
    W('a) Wo ist der Überdruck im Öl am grössten?', p.o[0], 'überall gleich gross', [
      ['im Hauptzylinder', 'In einer ruhenden Flüssigkeit ist der Druck überall gleich gross.'],
      ['im Bremssattel', 'Grösser ist dort die Kraft, nicht der Druck.'],
      ['in der Bremsleitung', 'Die Leitung ist eng, aber der Druck im ruhenden Öl ist überall gleich.'],
    ]),
    W('b) Die Kraft F_B am Kolben im Bremssattel ist', p.o[1], 'grösser als F_K', [['kleiner als F_K', 'Gleicher Druck auf mehr Fläche gibt mehr Kraft.'], ['gleich gross wie F_K', 'Gleich ist der Druck. Die Kraft hängt von der Fläche ab.']]),
    W('c) Der Kolben im Bremssattel bewegt sich', p.o[2], 'weniger weit als der Hauptkolben', [['weiter als der Hauptkolben', 'Das Öl aus dem kleinen Zylinder verteilt sich auf die grössere Fläche.'], ['gleich weit wie der Hauptkolben', 'Gleich ist das Ölvolumen: A_K · s_K = A_B · s_B.']]),
  ],
  tipps: () => ['Der Druck in einer ruhenden Flüssigkeit ist überall gleich.', 'F = p_e · A: Mehr Fläche heisst mehr Kraft.', 'Das Öl bleibt gleich viel: A_K · s_K = A_B · s_B.'],
  loesung: () => [
    `a) ${eq(`${v('p_e')} = konstant`)}: Der Druck ist im ganzen Öl gleich (das Gewicht des Öls weggelassen).`,
    `b) ${eq(`${f('F_B')} = ${v('p_e')} · A_B`)}: Der Kolben im Bremssattel ist grösser, also ist F_B grösser als F_K.`,
    `c) ${eq(`A_K · ${l('s_K')} = A_B · ${l('s_B')}`)}: Grössere Fläche, kleinerer Weg. Was man an Kraft gewinnt, verliert man an Weg.`,
  ],
});

// ---------- Gasgesetz ----------
const DR32 = task({
  id: 'dr32', karte: 'gas', stufe: 1, familie: 'rechnen', title: 'Gleicher Druck: Gas wird warm (ohne Bild)', src: AP + '117/1',
  gen: erst({ V1: 2, t1: 0, t2: 100, dT: 50 }, () => ({ V1: pick([1.5, 2, 2.5, 4]), t1: pick([0, 10, 20]), t2: pick([80, 100, 120, 150]), dT: pick([30, 40, 50]) })),
  text: (p) => `Ohne Bild: Skizziere einen Zylinder mit einem leichten Kolben, der sich frei bewegen kann. So bleibt der Druck im Gas immer gleich (isobar). Im Zylinder sind ${'V_1 = ' + u(p.V1, 'l')} Gas bei ${p.t1} °C. a) Welches Volumen hat das Gas bei ${p.t2} °C? b) Welches Volumen hat es, wenn man die Temperatur von ${p.t1} °C aus um ${p.dT} K senkt?`,
  asks: (p) => [
    { k: 'a) V_2', unit: 'l', v: (p.V1 * K(p.t2)) / K(p.t1) },
    { k: 'b) V_3', unit: 'l', v: (p.V1 * (K(p.t1) - p.dT)) / K(p.t1) },
  ],
  fehler: (p) => [
    { ask: 0, v: (p.V1 * K(p.t1)) / K(p.t2), msg: 'Umgekehrt: Warmes Gas braucht mehr Platz. V_2 = V_1 · T_2 : T_1.' },
    ...(p.t1 > 0 ? [{ ask: 0, v: (p.V1 * p.t2) / p.t1, msg: 'Du hast mit °C gerechnet. Im Gasgesetz steht T in K: T = t + 273.' }] : []),
    { ask: 1, v: (p.V1 * p.dT) / K(p.t1), msg: `«Um ${p.dT} K senken» heisst T_3 = T_1 − ${p.dT} K, nicht T_3 = ${p.dT} K.` },
    { ask: 1, v: (p.V1 * (K(p.t1) + p.dT)) / K(p.t1), msg: 'Die Temperatur sinkt. T_3 = T_1 − ΔT.' },
  ],
  tipps: () => ['Gleicher Druck: V_1 : T_1 = V_2 : T_2. Die Drücke kürzen sich weg.', 'Temperaturen in Kelvin: T = t + 273. Eine Änderung um 1 K ist gleich gross wie um 1 °C.', 'V_2 = V_1 · T_2 : T_1.'],
  loesung: (p) => { const T1 = K(p.t1), T2 = K(p.t2), T3 = T1 - p.dT; return [
    `Formel: ${eq('V_1 : T_1 = V_2 : T_2')} (gleicher Druck)`,
    eq(`T_1 = (${p.t1} + 273) K = ${T1} K`),
    `a) ${eq(`T_2 = ${T2} K`)} &nbsp; ${eq(`V_2 = ${u(p.V1, 'l')} · ${T2} K : ${T1} K = ${u((p.V1 * T2) / T1, 'l')}`)}`,
    `b) ${eq(`T_3 = ${T1} K − ${p.dT} K = ${T3} K`)} &nbsp; ${eq(`V_3 = ${u(p.V1, 'l')} · ${T3} K : ${T1} K = ${u((p.V1 * T3) / T1, 'l')}`)}`,
    'Bei gleichem Druck wächst das Volumen im gleichen Verhältnis wie die Temperatur in Kelvin, nicht wie die Temperatur in °C.',
  ]; },
});

const DR33 = task({
  id: 'dr33', karte: 'gas', stufe: 2, familie: 'umgekehrt', title: 'Wie warm darf die Flasche werden?', src: AP + '117/4 (umgekehrt)',
  gen: erst({ p1: 150, t1: 15, p2: 180 }, () => { const p1 = pick([120, 150, 180, 200]); return { p1, t1: pick([10, 15, 20]), p2: p1 + pick([20, 30, 40]) }; }),
  draw: (p) => B.flaschen({ p1: p.p1, p2: p.p2, a: [`t_1 = ${p.t1} °C`, `p_e1 = ${p.p1} bar`], b: ['t_2 = ?', `p_e2 = ${p.p2} bar`] }),
  text: (p) => `Das Manometer einer Stickstoff-Flasche zeigt bei ${p.t1} °C ${v('p_e1 = ' + u(p.p1, 'bar'))}. Der Überdruck darf höchstens ${v(u(p.p2, 'bar'))} werden. Das Volumen bleibt gleich, der Luftdruck ist 1 bar. Bis zu welcher Temperatur darf die Flasche warm werden? Gib T_2 in K und t_2 in °C an.`,
  asks: (p) => { const T2 = (K(p.t1) * (p.p2 + 1)) / (p.p1 + 1); return [{ k: 'a) T_2', unit: 'K', v: T2, tol: 0.002 }, { k: 'b) t_2', unit: '°C', v: T2 - 273, tol: 0.02 }]; },
  fehler: (p) => { const T2 = (K(p.t1) * (p.p2 + 1)) / (p.p1 + 1); return [
    { ask: 0, v: (K(p.t1) * p.p2) / p.p1, msg: 'Du hast mit dem Überdruck gerechnet. Im Gasgesetz steht der absolute Druck: p_e + 1 bar.' },
    { ask: 0, v: (p.t1 * (p.p2 + 1)) / (p.p1 + 1), msg: 'Du hast mit °C gerechnet. Zuerst T_1 = t_1 + 273.' },
    { ask: 0, v: (K(p.t1) * (p.p1 + 1)) / (p.p2 + 1), msg: 'Umgekehrt: Mehr Druck braucht eine höhere Temperatur.' },
    { ask: 1, v: T2, msg: 'Das ist T_2 in K. Für °C noch 273 abziehen.' },
    { ask: 1, v: (p.t1 * (p.p2 + 1)) / (p.p1 + 1), msg: 'Mit °C darf man im Gasgesetz nicht rechnen. Zuerst in K umrechnen.' },
  ]; },
  tipps: () => ['Gleiches Volumen: p_abs1 : T_1 = p_abs2 : T_2.', 'Absolut rechnen: p_abs = p_e + 1 bar und T = t + 273.', 'Umgestellt: T_2 = T_1 · p_abs2 : p_abs1. Am Schluss t_2 = T_2 − 273.'],
  loesung: (p) => { const T1 = K(p.t1), T2 = (T1 * (p.p2 + 1)) / (p.p1 + 1); return [
    `Formel: ${eq(`${v('p_abs1')} : T_1 = ${v('p_abs2')} : T_2`)} &nbsp; umgestellt ${eq(`T_2 = T_1 · ${v('p_abs2')} : ${v('p_abs1')}`)}`,
    eq(`${v('p_abs1')} = ${p.p1} bar + 1 bar = ${u(p.p1 + 1, 'bar')}`) + ' &nbsp; ' + eq(`${v('p_abs2')} = ${p.p2} bar + 1 bar = ${u(p.p2 + 1, 'bar')}`),
    `a) ${eq(`T_1 = (${p.t1} + 273) K = ${T1} K`)} &nbsp; ${eq(`T_2 = ${T1} K · ${p.p2 + 1} bar : ${p.p1 + 1} bar = ${u(T2, 'K', 1)}`)}`,
    `b) ${eq(`t_2 = ${fmt(T2, 1)} K − 273 = ${u(T2 - 273, '°C', 1)}`)}`,
    'Warnung: Gasflaschen nie in die Sonne oder neben die Heizung stellen.',
  ]; },
});

const DR34 = task({
  id: 'dr34', karte: 'gas', stufe: 2, familie: 'rechnen', title: 'Ballon steigt: alles ändert sich', src: AP + '117/5',
  gen: erst({ V1: 5, t1: 25, p1: 1020, dp: 300, t2: 0 }, () => ({ V1: pick([4, 5, 6, 8]), t1: pick([15, 20, 25]), p1: pick([990, 1000, 1020]), dp: pick([200, 300, 400]), t2: pick([-10, -5, 0, 5]) })),
  draw: (p) => B.gastabelle([['Druck p (absolut)', `${p.p1} hPa`, `${p.dp} hPa weniger`], ['Volumen V', `${fmt(p.V1)} dm³`, '?'], ['Temperatur t', `${p.t1} °C`, `${String(p.t2).replace('-', '−')} °C`]], 'Ballon am Boden und in der Höhe'),
  text: (p) => `Ein Ballon aus dünner Folie ist mit Helium gefüllt. Der Druck im Ballon ist gleich wie der Luftdruck aussen. Am Boden hat er die Werte von Zustand 1 in der Tabelle. In der Höhe ist der Luftdruck um ${p.dp} hPa kleiner, und es ist kälter. a) Wie gross ist der Druck p_2? b) Welches Volumen hat der Ballon in der Höhe?`,
  asks: (p) => { const p2 = p.p1 - p.dp; return [{ k: 'a) p_2', unit: 'hPa', v: p2 }, { k: 'b) V_2', unit: 'dm³', v: (p.V1 * p.p1 * K(p.t2)) / (p2 * K(p.t1)) }]; },
  fehler: (p) => { const p2 = p.p1 - p.dp; return [
    { ask: 0, v: p.p1 + p.dp, msg: 'In der Höhe ist der Luftdruck kleiner, nicht grösser.' },
    { ask: 1, v: (p.V1 * p2 * K(p.t2)) / (p.p1 * K(p.t1)), msg: 'Umgekehrt: Weniger Druck heisst mehr Volumen. V_2 = V_1 · p_1 : p_2 · T_2 : T_1.' },
    { ask: 1, v: (p.V1 * p.p1) / p2, msg: 'Die Temperatur fehlt. Es ist kälter, das macht das Volumen etwas kleiner.' },
    ...(p.t2 > 0 ? [{ ask: 1, v: (p.V1 * p.p1 * p.t2) / (p2 * p.t1), msg: 'Du hast mit °C gerechnet. T = t + 273.' }] : []),
  ]; },
  tipps: () => ['Hier ändern sich Druck, Volumen und Temperatur. Nimm die allgemeine Gasgleichung.', 'Der Luftdruck in hPa ist schon ein absoluter Druck. Temperaturen in K.', 'V_2 = V_1 · p_1 : p_2 · T_2 : T_1.'],
  loesung: (p) => { const p2 = p.p1 - p.dp, T1 = K(p.t1), T2 = K(p.t2), V2 = (p.V1 * p.p1 * T2) / (p2 * T1); return [
    `Formel: ${eq(`${v('p_1')} · V_1 : T_1 = ${v('p_2')} · V_2 : T_2`)} &nbsp; umgestellt ${eq(`V_2 = V_1 · ${v('p_1')} : ${v('p_2')} · T_2 : T_1`)}`,
    `a) ${eq(`${v('p_2')} = ${p.p1} hPa − ${p.dp} hPa = ${v(u(p2, 'hPa'))}`)}`,
    eq(`T_1 = (${p.t1} + 273) K = ${T1} K`) + ' &nbsp; ' + eq(`T_2 = (${String(p.t2).replace('-', '−')} + 273) K = ${T2} K`),
    `b) ${eq(`V_2 = ${u(p.V1, 'dm³')} · ${p.p1} hPa : ${p2} hPa · ${T2} K : ${T1} K = ${u(V2, 'dm³')}`)}`,
    'Kontrolle: Weniger Druck macht den Ballon grösser, die Kälte etwas kleiner. Der Druck wirkt hier stärker.',
  ]; },
});

const DR35 = task({
  id: 'dr35', karte: 'gas', stufe: 3, familie: 'kette', knobel: true, title: 'Gasblase steigt im See auf', src: AP + '117/6',
  gen: erst({ h: 15, V1: 2, t1: 8, t2: 18 }, () => ({ h: pick([10, 12, 20, 25, 30]), V1: pick([1, 1.5, 2, 3]), t1: pick([4, 6, 8]), t2: pick([15, 18, 20, 22]) })),
  draw: (p) => { const pe = (g * 1000 * p.h) / 1e5; return B.blase({ V1: p.V1, V2: (p.V1 * (pe + 1) * K(p.t2)) / K(p.t1), h: `h = ${p.h} m`, a: [`V_1 = ${fmt(p.V1)} cm³`, `t_1 = ${p.t1} °C`], b: ['V_2 = ?', `t_2 = ${p.t2} °C`] }); },
  text: (p) => `Am Grund eines Sees, ${l('h = ' + u(p.h, 'm'))} unter der Oberfläche, entsteht eine Gasblase mit ${'V_1 = ' + u(p.V1, 'cm³')} bei ${p.t1} °C. Sie steigt auf und wird dabei ${p.t2} °C warm. Der Luftdruck ist 1 bar (Wasser ρ = 1000 kg/m³, g = 9,81 m/s²). Berechne a) den Überdruck p_e des Wassers am Grund, b) den absoluten Druck p_abs1 in der Blase am Grund, c) das Volumen V_2 der Blase an der Oberfläche.`,
  asks: (p) => { const pe = (g * 1000 * p.h) / 1e5, pa = pe + 1; return [
    { k: 'a) p_e', unit: 'bar', v: pe, d: 3 },
    { k: 'b) p_abs1', unit: 'bar', v: pa, d: 3 },
    { k: 'c) V_2', unit: 'cm³', v: (p.V1 * pa * K(p.t2)) / K(p.t1) },
  ]; },
  fehler: (p) => { const pe = (g * 1000 * p.h) / 1e5, pa = pe + 1, q = K(p.t2) / K(p.t1); return [
    { ask: 0, v: g * 1000 * p.h, msg: 'Das sind Pa. 1 bar = 100 000 Pa.' },
    { ask: 0, v: pe / 1000, msg: 'ρ in kg/m³ einsetzen: Wasser hat 1000 kg/m³.' },
    { ask: 1, v: pe, msg: 'Das ist nur der Druck des Wassers. In der Blase kommt der Luftdruck dazu: p_abs = p_e + p_amb.' },
    { ask: 2, v: p.V1 * pe * q, msg: 'Du hast mit dem Überdruck gerechnet. Im Gasgesetz steht der absolute Druck.' },
    { ask: 2, v: p.V1 * pa, msg: 'Die Erwärmung fehlt: mal T_2 : T_1.' },
    { ask: 2, v: (p.V1 * pa * p.t2) / p.t1, msg: 'Du hast mit °C gerechnet. T = t + 273.' },
    { ask: 2, v: (p.V1 * q) / pa, msg: 'Umgekehrt: Oben ist weniger Druck, die Blase wird grösser.' },
  ]; },
  tipps: () => [
    'Zwei Schritte: Zuerst der Druck am Grund (Schweredruck plus Luftdruck), dann das Gasgesetz.',
    'p_e = g · ρ · h gibt Pa. 1 bar = 100 000 Pa. p_abs1 = p_e + 1 bar, oben ist p_abs2 = 1 bar.',
    'V_2 = V_1 · p_abs1 : p_abs2 · T_2 : T_1 mit T in K.',
  ],
  loesung: (p) => { const x = g * 1000 * p.h, pe = x / 1e5, pa = pe + 1, T1 = K(p.t1), T2 = K(p.t2), V2 = (p.V1 * pa * T2) / T1; return [
    `Formeln: ${eq(`${v('p_e')} = g · ρ · ${l('h')}`)} &nbsp; ${eq(`${v('p_abs1')} · V_1 : T_1 = ${v('p_abs2')} · V_2 : T_2`)}`,
    `a) ${eq(`${v('p_e')} = 9,81 m/s² · 1000 kg/m³ · ${u(p.h, 'm')} = ${u(x, 'Pa', 0)} = ${v(u(pe, 'bar', 3))}`)}`,
    `b) ${eq(`${v('p_abs1')} = ${fmt(pe, 3)} bar + 1 bar = ${v(u(pa, 'bar', 3))}`)}. Oben: ${eq(`${v('p_abs2')} = 1 bar`)}.`,
    `c) ${eq(`T_1 = ${T1} K, T_2 = ${T2} K`)} &nbsp; ${eq(`V_2 = ${u(p.V1, 'cm³')} · ${fmt(pa, 3)} bar : 1 bar · ${T2} K : ${T1} K = ${u(V2, 'cm³')}`)}`,
    `Die Blase wird rund ${fmt(V2 / p.V1, 1)}-mal so gross. Den grössten Teil macht der Druck, die Wärme nur wenig.`,
  ]; },
});

const DR36 = task({
  id: 'dr36', karte: 'gas', stufe: 2, familie: 'fehler', title: 'Fehler finden: Gas verdichten', src: 'Kreativ · Fehler finden (°C statt K)',
  gen: erst({ V1: 10, V2: 4, pe: 1, t1: 20, t2: 80, w: 1 }, () => ({ V1: pick([8, 10, 12]), V2: pick([3, 4, 5]), pe: pick([0.5, 1, 2]), t1: pick([15, 20, 25]), t2: pick([60, 80, 100]), w: pick([0, 1, 2]) })),
  draw: (p) => B.verdichten({ V1: p.V1, V2: p.V2, a: [`V_1 = ${p.V1} dm³`, `p_e1 = ${fmt(p.pe)} bar, ${p.t1} °C`], b: [`V_2 = ${p.V2} dm³`, `p_e2 = ?, ${p.t2} °C`] }),
  text: (p) => {
    const a1 = p.w === 0 ? p.pe : p.pe + 1, T1 = p.w === 1 ? p.t1 : K(p.t1), T2 = p.w === 1 ? p.t2 : K(p.t2);
    const q = p.w === 2 ? T1 / T2 : T2 / T1, a2 = (a1 * p.V1 * q) / p.V2;
    return `Ein Kompressor drückt Luft von ${'V_1 = ' + u(p.V1, 'dm³')} auf ${'V_2 = ' + u(p.V2, 'dm³')} zusammen. Vorher: ${v('p_e1 = ' + u(p.pe, 'bar'))}, ${p.t1} °C. Nachher ist die Luft ${p.t2} °C warm. Luftdruck 1 bar. Jemand rechnet den neuen Überdruck aus. Genau eine Zeile hat einen Fehler. Die anderen rechnen mit dem Wert davor richtig weiter.<br>`
      + `Zeile 1: ${eq(`p_abs1 = ${p.w === 0 ? 'p_e1' : 'p_e1 + p_amb'} = ${u(a1, 'bar')}`)}<br>`
      + `Zeile 2: ${eq(p.w === 1 ? `T_1 = ${p.t1}, T_2 = ${p.t2}` : `T_1 = ${T1} K, T_2 = ${T2} K`)}<br>`
      + `Zeile 3: ${eq(`p_abs2 = p_abs1 · V_1 : V_2 · ${p.w === 2 ? 'T_1 : T_2' : 'T_2 : T_1'} = ${fmt(a1)} · ${p.V1} : ${p.V2} · ${p.w === 2 ? `${T1} : ${T2}` : `${T2} : ${T1}`} = ${u(a2, 'bar')}`)}<br>`
      + `Zeile 4: ${eq(`p_e2 = p_abs2 − p_amb = ${u(a2 - 1, 'bar')}`)}`;
  },
  asks: (p) => {
    const why = ['Zeile 1 stimmt: Im Gasgesetz steht der absolute Druck, p_abs = p_e + p_amb.', 'Zeile 2 stimmt: T = t + 273.', 'Zeile 3 stimmt: Wärmer und kleiner gibt mehr Druck, also T_2 : T_1 und V_1 : V_2.', 'Zeile 4 stimmt: Für den Überdruck zieht man 1 bar ab.'];
    return [
      { kind: 'choice', k: 'a) Der Fehler ist in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3', 'Zeile 4'], a: p.w, why: why.map((x, i) => (i === p.w ? undefined : x)) },
      { k: 'b) Richtiger Überdruck p_e2', unit: 'bar', v: ((p.pe + 1) * p.V1 * K(p.t2)) / (p.V2 * K(p.t1)) - 1 },
    ];
  },
  fehler: (p) => { const r = ((p.pe + 1) * p.V1 * K(p.t2)) / (p.V2 * K(p.t1)); return [
    { ask: 1, v: r, msg: 'Das ist der absolute Druck. Das Manometer zeigt p_e = p_abs − 1 bar.' },
    { ask: 1, v: ((p.pe + 1) * p.V1 * p.t2) / (p.V2 * p.t1) - 1, msg: 'Das ist das Resultat mit °C. Rechne mit Kelvin.' },
    { ask: 1, v: (p.pe * p.V1 * K(p.t2)) / (p.V2 * K(p.t1)) - 1, msg: 'Das ist das Resultat mit dem Überdruck. Rechne mit p_abs1 = p_e1 + 1 bar.' },
  ]; },
  tipps: () => ['Prüfe zwei Dinge: Steht überall der absolute Druck? Stehen die Temperaturen in Kelvin?', 'Prüfe die Richtung: Kleiner und wärmer heisst mehr Druck.', 'Richtig: p_abs2 = (p_e1 + 1 bar) · V_1 : V_2 · (t_2 + 273) : (t_1 + 273), dann − 1 bar.'],
  loesung: (p) => { const a1 = p.pe + 1, T1 = K(p.t1), T2 = K(p.t2), a2 = (a1 * p.V1 * T2) / (p.V2 * T1); return [
    ['Fehler in Zeile 1: Das ist der Überdruck. Im Gasgesetz steht der absolute Druck, also p_e1 + 1 bar.', 'Fehler in Zeile 2: Die Temperaturen stehen in °C. Im Gasgesetz braucht es Kelvin: T = t + 273. Mit °C wäre bei 0 °C alles null.', 'Fehler in Zeile 3: Das Verhältnis der Temperaturen steht auf dem Kopf. Wärmeres Gas hat mehr Druck: mal T_2 : T_1.'][p.w],
    `Formel: ${eq(`${v('p_abs1')} · V_1 : T_1 = ${v('p_abs2')} · V_2 : T_2`)}`,
    eq(`${v('p_abs1')} = ${fmt(p.pe)} bar + 1 bar = ${u(a1, 'bar')}`) + ' &nbsp; ' + eq(`T_1 = ${T1} K, T_2 = ${T2} K`),
    eq(`${v('p_abs2')} = ${fmt(a1)} bar · ${p.V1} : ${p.V2} · ${T2} : ${T1} = ${u(a2, 'bar')}`),
    `b) ${eq(`${v('p_e2')} = ${u(a2, 'bar')} − 1 bar = ${v(u(a2 - 1, 'bar'))}`)}`,
  ]; },
});

export const AUFGABEN_N9: Task[] = sauber([DR29, DR30, DR31, DR37, DR32, DR33, DR34, DR35, DR36]);
