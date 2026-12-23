// Karte «Kurzschluss eingrenzen, Bauteil prüfen» (sb17–sb21): Ohmmeter, immer spannungsfrei.
import { task, type Task } from '../../../core/types';
import { eq, l, m, v } from '../../../core/text';
import { erst } from '../../../core/erst';
import { pick } from '../../../core/zahl';
import * as B from './bilder';
import { AL, N, W, folgen, fmt, z3 } from './hilfe';

const P = ['A', 'B', 'C'];
/** Ohmwerte an A, B, C gegen 0 V, wenn –SF2 und –BG1 offen sind und der Kurzschluss bei ort liegt. */
export const ohmwerte = (ort: number, R: number) => P.map((_, i) => (i === ort ? '0 Ω' : i === 2 ? `${R} Ω` : '∞'));
export const parallel = (a: number, b: number) => (a * b) / (a + b);
export type SpF = 'offen' | 'windung' | 'gut' | 'kurz';
export interface P19 { U: number; P: number; f: SpF; o: number[][] }
export const rSoll = (p: { U: number; P: number }) => p.U ** 2 / p.P;
export const anzeige = (p: P19) => (p.f === 'offen' ? 'O.L' : p.f === 'windung' ? `${Math.round(rSoll(p) * 0.45)} Ω` : p.f === 'kurz' ? '0,3 Ω' : `${Math.round(rSoll(p) * 0.98)} Ω`);
const SPN: Record<SpF, [string, string]> = { offen: ['Die Wicklung ist unterbrochen', 'Dann zeigt das Ohmmeter O.L (unendlich, Bereich überschritten).'], windung: ['Ein Teil der Windungen ist überbrückt', 'Dann ist der Widerstand deutlich kleiner als der Sollwert.'], gut: ['Die Spule ist in Ordnung', 'Dann liegt der Messwert nahe beim Sollwert.'], kurz: ['Die ganze Spule ist kurzgeschlossen', 'Dann misst du fast 0 Ω.'] };

const SEN: Record<B.SensorFall, { w: string[]; n: string; warum: string; tun: string }> = {
  speisung: { w: ['0 V', '0 V', 'nein'], n: 'Der Sensor hat keine Speisung', warum: 'Zwischen BN und BU fehlen die 24 V. Der Sensor kann gar nicht arbeiten.', tun: 'Leitung BN und BU bis zur Klemme verfolgen' },
  sensor: { w: ['24 V', '0 V', 'nein'], n: 'Der Sensor selbst schaltet nicht', warum: 'Die Speisung ist da, das Teil auch. Trotzdem kommt am Ausgang BK keine Spannung.', tun: 'Einen anderen Sensor zur Probe einstecken' },
  spule: { w: ['24 V', '24 V', 'nein'], n: 'Der Fehler liegt im Pfad der Relaisspule', warum: 'Der Sensor schaltet richtig, am Ausgang liegen 24 V. Das Relais bleibt aber still: Leitung oder Spule ist offen.', tun: 'Leitung BK und Spule –KF1 prüfen' },
  lampe: { w: ['24 V', '24 V', 'ja'], n: 'Der Fehler liegt im Pfad der Leuchte', warum: 'Sensor und Relais arbeiten. Nur die Leuchte bleibt dunkel.', tun: 'Kontakt –KF1 und Leuchte –PF1 prüfen' },
};
export const SENSOR = SEN;
export const TRAFO: Record<B.TrafoFall, { w: [string, string, string]; n: string; warum: string; zeigt: string }> = {
  bruch: { w: ['∞', '1,2 Ω', '∞'], n: 'Unterbruch in der Primärwicklung', warum: 'Klemmen 1–2 müssten verbunden sein. ∞ heisst: Die Wicklung ist offen.', zeigt: 'Er bleibt kalt und gibt keine Spannung ab' },
  windung: { w: ['46 Ω', '0,5 Ω', '∞'], n: 'Windungsschluss in der Sekundärwicklung', warum: 'Der Widerstand 3–4 ist kleiner als neu. Ein Teil der Windungen ist überbrückt.', zeigt: 'Er wird schon ohne Last sehr heiss' },
  wicklung: { w: ['46 Ω', '1,2 Ω', '8 Ω'], n: 'Wicklungsschluss zwischen primär und sekundär', warum: 'Klemmen 1–3 gehören zu verschiedenen Wicklungen. Sie müssen getrennt sein (∞).', zeigt: 'Netzspannung kann auf die 24-V-Seite gelangen' },
};
const TF = Object.keys(TRAFO) as B.TrafoFall[];

export const PRUEFEN: Task[] = [
  task<{ ort: number; R: number; o: number[][] }>({
    id: 'sb17', karte: 'pruefen', stufe: 2, familie: 'bild', src: AL('123–124'), title: 'Kurzschluss mit dem Ohmmeter eingrenzen',
    gen: erst({ ort: 1, R: 480, o: [[2, 0, 1, 3, 4], [1, 0, 2, 3, 4], [0, 1, 2, 3, 4]] }, () => ({ ort: pick([0, 1, 2]), R: pick([320, 400, 480, 600]), o: folgen(3) })),
    draw: (p) => B.kurzSuche({ offen: true, meterAn: 0, werte: ohmwerte(p.ort, p.R) }),
    text: (p) => `In Ruhe ist alles gut. Sobald jemand –SF1 drückt, löst –FC1 aus. Die Schaltung ist jetzt von der Spannung getrennt. Du hältst –SF2 gedrückt und die Rolle –BG1 betätigt. So sind beide Öffner offen und der Pfad ist in Stücke geteilt. Die Spule –KF1 hat ${p.R} Ω. Die Tabelle zeigt die Widerstände von A, B und C gegen 0 V.`,
    asks: (p) => [W('a) An welchem Leitungsstück liegt der Kurzschluss?', p.o[0], `am Stück mit Punkt ${P[p.ort]}`, P.filter((_, i) => i !== p.ort).map((x): [string, string] => [`am Stück mit Punkt ${x}`, x === 'C' ? `${p.R} Ω ist der normale Wert der Spule.` : '∞ heisst: keine Verbindung nach 0 V. Dieses Stück ist gut.'])),
      W('b) Warum misst du nicht mit Spannung?', p.o[1], 'Die Sicherung löst aus, und das Ohmmeter nimmt Schaden', [['Das Ohmmeter misst sonst zu genau', 'Mit Fremdspannung ist die Anzeige falsch und das Gerät kann kaputtgehen.'], ['Der Kurzschluss verschwindet unter Spannung', 'Er bleibt. Aber die Sicherung löst jedes Mal aus.'], ['Unter Spannung ist jeder Kontakt offen', 'Die Kontakte ändern sich nicht durch die Spannung.']]),
      W('c) Warum teilst du den Pfad mit –SF2 und –BG1?', p.o[2], 'Sonst zeigen alle drei Punkte 0 Ω', [['Sonst zeigen alle drei Punkte ∞', 'Der Kurzschluss verbindet den ganzen Pfad mit 0 V. Du würdest überall 0 Ω messen.'], [`Sonst zeigen alle drei Punkte ${p.R} Ω`, 'Parallel zur Spule liegt der Kurzschluss. Es bleiben etwa 0 Ω.']])],
    tipps: () => ['0 Ω gegen 0 V heisst: direkte Verbindung. ∞ heisst: keine Verbindung.', 'Welcher Wert ist normal? An C misst du die Spule.', 'Der Punkt mit 0 Ω liegt am Leitungsstück mit dem Kurzschluss.'],
    loesung: (p) => [`a) Punkt ${P[p.ort]} zeigt 0 Ω. Der Kurzschluss liegt an diesem Leitungsstück. ${p.ort === 2 ? 'Normal wären dort ' + p.R + ' Ω.' : `C zeigt ${p.R} Ω: Das ist nur die Spule.`}`, 'b) Unter Spannung löst –FC1 sofort wieder aus. Ein Ohmmeter hat eine eigene Batterie. Fremde Spannung verfälscht die Anzeige und kann das Gerät zerstören.', 'c) Die Leitungsstücke hängen zusammen. Erst die offenen Öffner trennen sie. Dann zeigt nur noch das kranke Stück 0 Ω.', 'Vorgehen: Spannung weg, Pfad in Stücke teilen, jedes Stück gegen 0 V messen.'],
    loesungsbild: (p) => B.kurzSuche({ offen: true, ort: p.ort, meterAn: p.ort, wert: '0 Ω', werte: ohmwerte(p.ort, p.R) }),
  }),

  task<{ a: number; b: number; o: number[][] }>({
    id: 'sb18', karte: 'pruefen', stufe: 3, familie: 'fehler', src: AL('122 und 124'), title: 'Ohmmeter täuscht: der parallele Verbraucher',
    gen: () => { const [a, b] = pick([[480, 120], [480, 160], [600, 150], [300, 100], [480, 240], [400, 100]]); return { a, b, o: folgen(2) }; },
    draw: (p) => B.parallelMess({ R1: `${p.a} Ω`, R2: `${p.b} Ω`, wert: `${p.b} Ω` }),
    text: (p) => `Das Relais zieht nicht an, die Leuchte brennt. Du trennst die Spannung und misst an der Spule –KF1. Laut Datenblatt hat sie ${p.a} Ω, die Leuchte –PF1 hat kalt ${p.b} Ω. Beide liegen parallel. Das Ohmmeter zeigt <b>${p.b} Ω</b>. Dein Kollege meint: «Es gibt Durchgang, die Spule ist gut.»`,
    asks: (p) => [N('a) Welchen Wert müsste das Ohmmeter zeigen, wenn beide heil sind?', 'Ω', parallel(p.a, p.b)),
      W('b) Was sagt der Messwert wirklich?', p.o[0], 'Die Spule ist unterbrochen, du misst nur die Leuchte', [['Die Spule ist gut, du misst ihren Durchgang', `Die Spule hätte ${p.a} Ω. ${p.b} Ω ist genau die Leuchte.`], ['Die Leuchte ist unterbrochen, du misst nur die Spule', `Dann stünden ${p.a} Ω in der Anzeige. Und die Leuchte brennt ja.`], ['Beide sind heil, du misst beide zusammen', `Dann stünden ${fmt(parallel(p.a, p.b))} Ω in der Anzeige.`]]),
      W('c) Wie misst du die Spule richtig?', p.o[1], 'Eine Ader der Spule abklemmen, dann messen', [['Die Messspitzen vertauschen, dann messen', 'Bei Widerständen ist die Richtung egal. Der parallele Weg bleibt.'], ['Den Taster gedrückt halten, dann messen', 'Der parallele Weg über die Leuchte bleibt trotzdem.'], ['Die Spannung einschalten, dann messen', '<b>Warnung:</b> Nie mit dem Ohmmeter unter Spannung messen.']])],
    fehler: (p) => [{ ask: 0, v: p.a + p.b, msg: 'Die zwei liegen parallel, nicht in Reihe.' }, { ask: 0, v: p.b, msg: 'Parallel ist der Gesamtwiderstand kleiner als der kleinste Einzelwert.' }],
    tipps: () => ['Das Ohmmeter misst alle Wege zwischen seinen Spitzen, nicht nur die Spule.', 'Parallel: R = R_1 · R_2 : (R_1 + R_2).', 'Vergleiche die Anzeige mit drei Werten: nur Spule, nur Leuchte, beide zusammen.'],
    loesung: (p) => [`a) ${eq('R = R_1 · R_2 : (R_1 + R_2)')} ${eq(`R = ${p.a} Ω · ${p.b} Ω : (${p.a} Ω + ${p.b} Ω) = ${fmt(parallel(p.a, p.b))} Ω`)}`, `b) Die Anzeige ${p.b} Ω ist grösser als ${fmt(parallel(p.a, p.b))} Ω und genau der Wert der Leuchte. Durch die Spule führt kein Weg mehr: Wicklung unterbrochen.`, 'c) Eine Ader der Spule abklemmen (vorher beschriften). Dann bleibt nur der Weg durch die Spule. Hier würde das Ohmmeter ∞ zeigen.'],
    loesungsbild: (p) => B.parallelMess({ R1: `${p.a} Ω`, R2: `${p.b} Ω`, wert: '∞', ab: true, bruch: true }),
  }),

  task<P19>({
    id: 'sb19', karte: 'pruefen', stufe: 2, familie: 'rechnen', src: AL('120 und 125'), title: 'Relaisspule prüfen: Soll und Ist',
    gen: () => { const [U, Pw] = pick([[24, 1.2], [24, 0.9], [24, 1.5], [24, 2], [12, 0.9], [48, 1.2]]); return { U, P: Pw, f: pick(['offen', 'windung', 'gut', 'kurz'] as SpF[]), o: folgen(2) }; },
    draw: (p) => B.spuleMessen({ schild: `${p.U} V DC  ${fmt(p.P)} W`, wert: anzeige(p) }),
    text: (p) => `Ein Relais zieht nicht mehr richtig an. Du baust es aus und misst die Spule mit dem Ohmmeter. Auf dem Gehäuse steht ${l(p.U + ' V DC')} und ${v(fmt(p.P) + ' W')}. Die Anzeige ist <b>${anzeige(p)}</b>${p.f === 'offen' ? ' (Bereich überschritten)' : ''}. Rechne zuerst den Sollwert aus, dann beurteile die Spule.`,
    asks: (p) => [N('a) Sollstrom I', 'mA', (p.P / p.U) * 1000), N('b) Sollwiderstand R', 'Ω', rSoll(p)), W('c) Diagnose', p.o[0], SPN[p.f][0], (Object.keys(SPN) as SpF[]).filter((x) => x !== p.f).map((x): [string, string] => SPN[x])),
      W('d) Nächster Schritt', p.o[1], p.f === 'gut' ? 'Kontakte und Speisung des Relais prüfen' : 'Relais ersetzen, Funktion nochmals prüfen', [[p.f === 'gut' ? 'Relais ersetzen, Funktion nochmals prüfen' : 'Kontakte und Speisung des Relais prüfen', p.f === 'gut' ? 'Die Spule ist heil. Der Fehler sitzt woanders.' : 'Die Spule ist als Fehler schon gefunden.'], ['Eine höhere Spannung an die Spule legen', '<b>Warnung:</b> Nie. Die Spule überhitzt und brennt durch.']])],
    fehler: (p) => [{ ask: 1, v: p.U / p.P, msg: 'R = U : I. Zuerst den Strom aus P = U · I rechnen.' }],
    tipps: () => ['Aus P = U · I folgt I = P : U.', 'Sollwiderstand: R = U : I, mit I in Ampere.', 'O.L = unterbrochen. Viel kleiner = Windungsschluss. Fast 0 Ω = Kurzschluss. Etwa gleich = gut.'],
    loesung: (p) => { const I = p.P / p.U; return [`a) ${eq('I = P : U')} ${eq(`${m('I')} = ${fmt(p.P)} W : ${p.U} V = ${fmt(I, 4)} A = ${m(z3(I * 1000) + ' mA')}`)}`, `b) ${eq('R = U : I')} ${eq(`R = ${p.U} V : ${fmt(I, 4)} A = ${fmt(rSoll(p), 0)} Ω`)}`, `c) Gemessen: ${anzeige(p)}. ${SPN[p.f][0]}. ${SPN[p.f][1]}`, p.f === 'gut' ? 'd) Die Spule ist gut (kleine Abweichungen sind normal). Miss jetzt Speisung und Kontakte.' : 'd) Spulen repariert man nicht. Relais tauschen, danach die Funktion nochmals prüfen.']; },
    loesungsbild: (p) => B.spuleMessen({ schild: `R_soll = ${fmt(rSoll(p), 0)} Ω`, wert: anzeige(p) }),
  }),

  task<{ f: B.SensorFall; o: number[][] }>({
    id: 'sb20', karte: 'pruefen', stufe: 2, familie: 'fehler', src: AL('125, Aufgabe 15'), title: 'Sensor, Relais oder Leuchte?',
    gen: () => ({ f: pick(Object.keys(SEN) as B.SensorFall[]), o: folgen(2) }),
    draw: (p) => B.sensorBild({ werte: SEN[p.f].w }),
    text: () => 'Ein Werkstück steht im Schaltabstand vor dem Sensor –BG1, die Leuchte –PF1 bleibt aber dunkel. Du misst unter Spannung direkt am Sensor (24 V). Adern: BN braun +24 V, BU blau 0 V, BK schwarz Ausgang (PNP, Schliesser). Werte die Tabelle aus.',
    asks: (p) => { const a = (Object.keys(SEN) as B.SensorFall[]).filter((x) => x !== p.f); return [W('a) Diagnose', p.o[0], SEN[p.f].n, a.map((x): [string, string] => [SEN[x].n, `Dann wären die Werte: ${SEN[x].w.join(', ')}.`])), W('b) Nächster Schritt', p.o[1], SEN[p.f].tun, a.map((x): [string, string] => [SEN[x].tun, 'Diese Stelle passt nicht zu deinen Messwerten.']))]; },
    tipps: () => ['Geh in der Reihenfolge Speisung → Ausgang → Relais → Leuchte vor.', 'Der erste Wert, der nicht stimmt, zeigt die Stelle.', 'Heil wäre: BN–BU 24 V, BK–BU 24 V, Relais klickt, Leuchte brennt.'],
    loesung: (p) => [`a) ${SEN[p.f].n}. ${SEN[p.f].warum}`, `b) ${SEN[p.f].tun}.`, 'Ein steckbares Bauteil tauschst du am schnellsten zur Probe. Geht es dann, war das Bauteil defekt.'],
    loesungsbild: (p) => B.sensorBild({ fall: p.f, loesung: true, werte: SEN[p.f].w }),
  }),

  task<{ f: B.TrafoFall; o: number[][] }>({
    id: 'sb21', karte: 'pruefen', stufe: 3, familie: 'umgekehrt', src: AL('117 und 120'), title: 'Kleintransformator: drei Messungen, ein Fehler',
    gen: () => ({ f: pick(TF), o: folgen(2) }),
    draw: (p) => B.trafoMessen({ werte: TRAFO[p.f].w }),
    text: () => 'Der Transformator 230 V / 24 V eines Steuerschranks ist ausgebaut und liegt auf dem Tisch. Du misst drei Widerstände und vergleichst sie mit einem neuen Transformator.<br><b>Warnung:</b> Im Schrank liegt er an 230 V: Lebensgefahr. Ausbauen darf ihn nur die Elektrofachperson, spannungsfrei nach den fünf Sicherheitsregeln (Elektro › Sicherheit).',
    asks: (p) => { const a = TF.filter((x) => x !== p.f); return [W('a) Diagnose', p.o[0], TRAFO[p.f].n, [...a.map((x): [string, string] => [TRAFO[x].n, TRAFO[x].warum]), ['Unterbruch in der Sekundärwicklung', 'Dann stünde bei 3–4 «∞».']]), W('b) Wie zeigt sich das im Betrieb?', p.o[1], TRAFO[p.f].zeigt, a.map((x): [string, string] => [TRAFO[x].zeigt, `Das passt zu: ${TRAFO[x].n}.`]))]; },
    tipps: () => ['Welcher der drei Werte weicht von «neu» ab?', 'Innerhalb einer Wicklung: ∞ = unterbrochen, zu klein = Windungen überbrückt.', 'Zwischen den Wicklungen (1–3) muss ∞ stehen. Jeder andere Wert heisst: Trennung verloren.'],
    loesung: (p) => [`a) ${TRAFO[p.f].n}. ${TRAFO[p.f].warum}`, `b) ${TRAFO[p.f].zeigt}.${p.f === 'windung' ? ' Die überbrückten Windungen wirken wie eine kurzgeschlossene Zusatzwicklung.' : p.f === 'wicklung' ? ' Warnung: Dann liegt an Teilen mit 24 V plötzlich eine lebensgefährliche Spannung.' : ' Ohne Strom in der Primärwicklung gibt es kein Magnetfeld.'}`, 'Merke: Windungsschluss = innerhalb einer Wicklung. Wicklungsschluss = zwischen zwei Wicklungen.'],
    loesungsbild: (p) => B.trafoMessen({ fall: p.f, loesung: true, werte: TRAFO[p.f].w }),
  }),
];
