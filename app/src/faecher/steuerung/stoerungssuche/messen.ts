// Karte «Spannung verfolgen» (sb11–sb16): Voltmeter, eine Messspitze an 0 V.
import { task, type FehlerbildAsk, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { erst } from '../../../core/erst';
import { pick } from '../../../core/zahl';
import * as B from './bilder';
import { AL, N, W, folgen, fmt, z3 } from './hilfe';

const reihe = (u: number[]) => u.map(String).join(' / ') + ' V';
const werte = (b: number | null) => B.spannungen(b).map((x) => `${x} V`);
/** Falsche Orte: Nachbarn der richtigen Stelle b. */
const orteFalsch = (b: number): [string, string][] => [b - 1, b + 1, b - 2, b + 2].filter((i) => i >= 0 && i <= 5).slice(0, 3).map((i) => [B.ORT[i], i < b ? `An Punkt ${B.BUCHST[i]} liegen noch 24 V. Der Weg ist bis dort in Ordnung.` : `Schon an Punkt ${B.BUCHST[Math.min(i, 5) - 1]} fehlt die Spannung. Der Fehler liegt davor.`]);
const Orte = (k: string, o: number[], b: number) => W(k, o, B.ORT[b], b === 5
  ? [[B.ORT[4], 'An der Spule fällt nichts ab: Vor und hinter ihr liegen 24 V. Es fliesst kein Strom, die Stelle ist erst danach offen.'], [B.ORT[3], 'An C und D liegen 24 V. Der Sensor leitet.'], [B.ORT[0], 'An A liegen 24 V. Die Sicherung ist in Ordnung.']]
  : b === 4 ? [[B.ORT[3], 'An C und D liegen 24 V. Der Sensor leitet.'], [B.ORT[5], 'Dann hätte auch Punkt E 24 V, weil ohne Strom an der Spule nichts abfällt.'], [B.ORT[2], 'An B und C liegen 24 V. Der Taster leitet.']] : orteFalsch(b));
const HEISS: Record<number, string> = {
  0: 'Schon A hat keine Spannung. Der Fehler liegt davor: Sicherung oder Speisung.', 1: 'A hat 24 V, B nicht mehr. Dazwischen liegt –SF0.', 2: 'B hat 24 V, C nicht mehr. Dazwischen liegt –SF1.', 3: 'C hat 24 V, D nicht mehr. Dazwischen liegt –BG1.',
  4: 'Die Werte sehen aus wie im heilen Pfad: 24 V vor der Spule, 0 V dahinter. Trotzdem zieht –KF1 nicht an. Die Wicklung ist unterbrochen.', 5: 'Auch E hat 24 V. Ohne Strom fällt an der Spule nichts ab. Die Leitung von E nach 0 V ist offen.',
};

export interface Sy { an: string[]; orte: number[]; text: string; gut: string; falsch: [string, string][]; warum: string }
export const SYMPTOM: Sy[] = [
  { an: [], orte: [0, 1, 2], text: '–KF1 zieht nicht an. –PF1 bleibt dunkel, –MB1 schaltet nicht.', gut: 'keines, zuerst den Pfad von –KF1 messen', falsch: [['die Spule –KF1, sie hat keinen Strom', 'Kein Strom beweist nichts. Die Spule könnte auch defekt sein.'], ['die Leuchte –PF1, sie ist nur ausgeschaltet', 'Ob die Leuchte gut ist, weisst du noch nicht. Sie hatte nie Spannung.'], ['der Kontakt –KF1, denn er ist offen', 'Er ist offen, weil das Relais nicht anzieht. Geprüft ist er damit nicht.']], warum: 'Schon das Relais bekommt keinen Strom. Der Fehler liegt im Pfad von –SF1 und –KF1. Leuchte und Magnet sind nur Folgen.' },
  { an: ['–KF1'], orte: [3, 4], text: '–KF1 klickt. –PF1 bleibt aber dunkel und –MB1 schaltet nicht.', gut: 'der Pfad von –SF1 und der Spule –KF1', falsch: [['die Leuchte –PF1 und der Magnet –MB1', 'Beide hatten noch keine Spannung. Du weisst es nicht.'], ['der Kontakt –KF1, denn das Relais klickt', 'Das Klicken zeigt nur, dass die Spule arbeitet. Der Kontakt kann trotzdem schlecht sein.'], ['keines, es ist noch nichts sicher', 'Das Relais zieht an. Damit ist sein ganzer Pfad geprüft.']], warum: 'Das Relais arbeitet. Leuchte und Magnet fallen beide aus. Der Fehler liegt im gemeinsamen Stück davor.' },
  { an: ['–KF1', '–MB1'], orte: [5], text: '–KF1 klickt und –MB1 schaltet. Nur –PF1 bleibt dunkel.', gut: 'das Relais, sein Kontakt und –MB1', falsch: [['nur das Relais, der Kontakt ist unsicher', '–MB1 bekommt seinen Strom über diesen Kontakt. Also leitet er.'], ['nur der Magnet, das Relais ist unsicher', 'Ohne Relais bekäme –MB1 keinen Strom.'], ['die Leuchte, denn –MB1 hat auch Strom', 'Die Leuchte hat ein eigenes Stück Leitung und kann selbst defekt sein.']], warum: 'Alles bis zur Verzweigung ist gut, sonst ginge –MB1 nicht. Der Fehler liegt im eigenen Stück von –PF1 (oder die Leuchte ist defekt).' },
  { an: ['–KF1', '–PF1'], orte: [6], text: '–KF1 klickt und –PF1 leuchtet. Nur –MB1 schaltet nicht.', gut: 'das Relais, sein Kontakt und –PF1', falsch: [['nur das Relais, der Kontakt ist unsicher', '–PF1 leuchtet über diesen Kontakt. Also leitet er.'], ['nur die Leuchte, das Relais ist unsicher', 'Ohne Relais bekäme –PF1 keinen Strom.'], ['der Magnet, denn –PF1 hat auch Strom', 'Der Magnet hat ein eigenes Stück Leitung und kann selbst defekt sein.']], warum: 'Alles bis zur Verzweigung ist gut, sonst bliebe –PF1 dunkel. Der Fehler liegt im eigenen Stück von –MB1 (oder die Magnetspule ist defekt).' },
];
/** Spannung über einem schlechten Kontakt (V, V, Ω): Spule, Strom in A, Kontaktwiderstand. */
export const schlecht = (U: number, UK: number, R: number) => ({ Us: U - UK, I: (U - UK) / R, RK: UK / ((U - UK) / R) });
type Ziel = { von: number; nach: number; teil: string; u: number; warum: [string, string] };
export const ZIEL: Ziel[] = [
  { von: 3, nach: 4, teil: 'der Spule –KF1', u: 24, warum: ['Rot kommt auf die Seite von +24 V: Punkt D direkt vor der Spule.', 'Schwarz kommt auf die Seite von 0 V: Punkt E direkt hinter der Spule.'] },
  { von: 2, nach: 3, teil: 'dem Sensor –BG1', u: 0, warum: ['Rot kommt auf die Seite von +24 V: Punkt C direkt vor –BG1.', 'Schwarz kommt auf die Seite von 0 V: Punkt D direkt hinter –BG1.'] },
  { von: 1, nach: 2, teil: 'dem Taster –SF1', u: 0, warum: ['Rot kommt auf die Seite von +24 V: Punkt B direkt vor –SF1.', 'Schwarz kommt auf die Seite von 0 V: Punkt C direkt hinter –SF1.'] },
];
const SITUATION = 'Eine zweite Person hält –SF1 gedrückt, ein Teil steht vor dem Sensor –BG1.';

export const MESSEN: Task[] = [
  task<{ b: number; o: number[][] }>({
    id: 'sb11', karte: 'spannung', stufe: 1, familie: 'bild', src: AL('122'), title: 'Voltmeter: Wo ist der Unterbruch?',
    gen: erst({ b: 2, o: [[1, 0, 2, 3, 4], [2, 0, 1, 3, 4]] }, () => ({ b: pick([0, 1, 2, 3, 4, 5]), o: folgen(2) })),
    draw: (p) => B.pfad({ b: p.b, meter: B.VOLT(0), werte: werte(p.b) }),
    text: () => `Das Relais –KF1 zieht nicht an. ${SITUATION} Die schwarze Messspitze bleibt an 0 V. Mit der roten gehst du von A bis E. Die Tabelle zeigt deine Messwerte.`,
    asks: (p) => [Orte('a) Wo liegt der Unterbruch?', p.o[0], p.b), W('b) Was prüfst du zuerst?', p.o[1], B.ORTTEIL[p.b], [p.b + 1, p.b + 2, p.b + 3].map((i) => i % 6).map((i): [string, string] => [B.ORTTEIL[i], `${B.ORTTEIL[i][0].toUpperCase() + B.ORTTEIL[i].slice(1)} liegt ${B.ORT[i]}. Dort passen die Messwerte.`]))],
    tipps: () => ['Geh von oben nach unten: Wo misst du zum letzten Mal 24 V?', 'Der Unterbruch liegt zwischen dem letzten Punkt mit 24 V und dem ersten Punkt mit 0 V.', 'Achtung bei der Spule: Heil sind 24 V davor und 0 V dahinter. Hat auch E 24 V, fehlt der Weg nach 0 V.'],
    loesung: (p) => [`a) ${B.ORT[p.b][0].toUpperCase() + B.ORT[p.b].slice(1)}. ${HEISS[p.b]}`, `b) Zuerst prüfst du ${B.ORTTEIL[p.b].replace(/^der /, 'den ')}, dazu die Leitung und die Klemmen im gleichen Abschnitt.`, 'Grundsatz: Bis zum Unterbruch liegt die volle Spannung an. Danach misst du 0 V.'],
    loesungsbild: (p) => B.pfad({ b: p.b, loesung: true, werte: werte(p.b) }),
  }),

  task<{ b: number; o: number[][] }>({
    id: 'sb12', karte: 'spannung', stufe: 2, familie: 'umgekehrt', src: AL('122'), title: 'Messwerte voraussagen',
    gen: () => ({ b: pick([1, 2, 3, 5]), o: folgen(3) }),
    draw: (p) => B.pfad({ b: p.b, zeigeBruch: true }),
    text: (p) => `Beim Üben hat der Ausbilder einen Fehler eingebaut: ${p.b === 5 ? 'Die Leitung zwischen E und 0 V ist offen.' : `Der Kontakt von ${['', '–SF0', '–SF1', '–BG1'][p.b]} ist mit einem Klebeband isoliert.`} (rotes Kreuz). ${SITUATION} Sag die Messwerte an A / B / C / D / E gegen 0 V voraus.`,
    asks: (p) => { const r = B.spannungen(p.b), rest = [1, 2, 3, 5].filter((b) => b !== p.b).map((b): [string, string] => [reihe(B.spannungen(b)), `So misst du bei einem Unterbruch ${B.ORT[b]}.`]); return [
      W('a) Messwerte mit dem Fehler', p.o[0], reihe(r), rest), W('b) Messwerte ohne Fehler', p.o[1], reihe(B.spannungen(null)), [[reihe([24, 24, 24, 24, 24]), 'An der Spule fällt die ganze Spannung ab. Hinter ihr (E) sind es 0 V.'], [reihe([24, 18, 12, 6, 0]), 'An geschlossenen Kontakten fällt praktisch keine Spannung ab.'], [reihe([0, 0, 0, 0, 0]), 'Der Pfad ist geschlossen und liegt an 24 V.']]),
      W('c) Voltmeter direkt über der offenen Stelle', p.o[2], '24 V', [['0 V', '0 V misst du über einem geschlossenen Kontakt.'], ['12 V', 'Es fliesst kein Strom. Die ganze Spannung liegt über der offenen Stelle.']])]; },
    tipps: () => ['Fliesst in einem offenen Kreis Strom?', 'Vor der offenen Stelle liegen 24 V, dahinter hängt der Pfad an 0 V.', 'Ohne Strom fällt an der Spule nichts ab. Beide Seiten der Spule haben dann die gleiche Spannung.'],
    loesung: (p) => [`a) ${reihe(B.spannungen(p.b))}. ${p.b === 5 ? 'Der ganze Pfad hängt noch an 24 V, auch Punkt E hinter der Spule.' : 'Bis zur offenen Stelle 24 V. Dahinter ist der Pfad über die Spule mit 0 V verbunden.'}`, `b) ${reihe(B.spannungen(null))}. Die Spule ist der einzige Verbraucher. An ihr fallen 24 V ab.`, 'c) 24 V: Eine Seite hat 24 V, die andere 0 V. Der Unterschied ist 24 V.'],
    loesungsbild: (p) => B.pfad({ b: p.b, loesung: true, werte: werte(p.b) }),
  }),

  task<{ i: number; o: number[][] }>({
    id: 'sb13', karte: 'spannung', stufe: 2, familie: 'bild', src: AL('122 und 125'), title: 'Voltmeter selbst anschliessen',
    gen: () => ({ i: pick([0, 1, 2]), o: folgen(1) }),
    text: (p) => `Du willst wissen, wie viel Spannung an <b>${ZIEL[p.i].teil}</b> abfällt. Verbinde die zwei Buchsen des Voltmeters direkt vor und hinter diesem Bauteil. Rot gehört auf die Seite von +24 V. Der Pfad ist in Ordnung, –SF1 ist gedrückt und der Sensor geschaltet.`,
    asks: (p) => { const q = ZIEL[p.i]; return [B.meterAnschliessen(`a) Spannung an ${q.teil} messen`, q.von, q.nach, q.warum),
      W('b) Was zeigt das Voltmeter?', p.o[0], q.u ? 'etwa 24 V' : 'etwa 0 V', [[q.u ? 'etwa 0 V' : 'etwa 24 V', q.u ? 'Die Spule ist der einzige Verbraucher. An ihr liegt die ganze Spannung.' : '24 V misst du nur, wenn der Kontakt offen ist.'], ['etwa 12 V', 'Es gibt nur einen Verbraucher im Pfad. Die Spannung teilt sich nicht auf.']])]; },
    tipps: () => ['Ein Voltmeter liegt immer parallel zum Bauteil, das du messen willst.', 'Suche den Messpunkt direkt davor und den direkt dahinter.', 'Geschlossener Kontakt: 0 V. Verbraucher: volle Spannung.'],
    loesung: (p) => { const q = ZIEL[p.i]; return [`a) Rot an ${B.BUCHST[q.von]}, Schwarz (COM) an ${B.BUCHST[q.nach]}. Das Voltmeter liegt parallel zum Bauteil.`, q.u ? 'b) Etwa 24 V. Die Spule ist der einzige Verbraucher im Pfad.' : 'b) Etwa 0 V. Ein guter, geschlossener Kontakt hat fast keinen Widerstand. Misst du dort 24 V, ist er offen.', 'Vertauschte Spitzen sind bei Gleichspannung kein Schaden: Die Anzeige hat dann nur ein Minus.']; },
    loesungsbild: (p) => B.pfad({ loesung: true, meter: B.VOLTUEBER(ZIEL[p.i].von, `${ZIEL[p.i].u} V`) }),
  }),

  task<{ v: 'taster' | 'bezug'; b: number; o: number[][] }>({
    id: 'sb14', karte: 'spannung', stufe: 3, familie: 'fehler', src: AL('122'), title: 'Falsch gemessen: Was lief schief?',
    gen: () => { const v = pick(['taster', 'bezug'] as const); return { v, b: v === 'taster' ? pick([3, 4]) : pick([1, 2, 3]), o: folgen(2) }; },
    draw: (p) => p.v === 'taster' ? B.pfad({ b: null, ruhe: true, meter: B.VOLT(2, '0 V'), werte: ['24 V', '24 V', '0 V', '0 V', '0 V'] })
      : B.pfad({ b: null, aus: true, zeile: 'Anzeige', meter: { art: 'V', x: 380, y: 220, rot: [190, B.PUNKTE[4].y], schwarz: [380, 50], wert: '−24 V' }, werte: B.spannungen(p.b).map((u) => (u ? '0 V' : '−24 V')) }),
    text: (p) => p.v === 'taster'
      ? `–KF1 zieht nicht an. Luca misst allein, ein Teil steht vor dem Sensor –BG1. Die Tabelle zeigt seine Werte. Er sagt: «Der Taster –SF1 ist defekt, bei C fehlt die Spannung.»<br>Du hilfst und hältst –SF1 gedrückt. Jetzt misst ihr <b>${reihe(B.spannungen(p.b))}</b>.`
      : `–KF1 zieht nicht an. ${SITUATION} Mia misst die Punkte A bis E. Die Anzeige überrascht sie: überall 0 V oder −24 V. Schau genau, wo die schwarze Messspitze steckt.`,
    asks: (p) => [
      p.v === 'taster' ? W('a) Was war an Lucas Messung falsch?', p.o[0], '–SF1 war beim Messen nicht gedrückt', [['Die schwarze Spitze gehört an +24 V', 'An 0 V ist sie richtig. So liest du die Spannung direkt ab.'], ['Das Voltmeter gehört in Reihe zur Spule', 'Ein Voltmeter liegt parallel. In Reihe gehört der Strommesser.'], ['Die Schaltung war beim Messen eingeschaltet', 'Für die Spannungsverfolgung muss Spannung da sein.']])
        : W('a) Was war an Mias Messung ungewohnt?', p.o[0], 'Die schwarze Spitze steckt an +24 V statt an 0 V', [['Das Voltmeter liegt parallel statt in Reihe', 'Parallel ist richtig. In Reihe gehört der Strommesser.'], ['Die Schaltung war beim Messen eingeschaltet', 'Für die Spannungsverfolgung muss Spannung da sein.'], ['Das Voltmeter steht auf Wechselspannung', 'Dann wäre die Anzeige nicht sauber −24 V. Der Bezugspunkt ist anders.']]),
      Orte('b) Wo ist der Unterbruch wirklich?', p.o[1], p.b)],
    tipps: (p) => p.v === 'taster' ? ['In welcher Stellung ist –SF1 im Bild gezeichnet?', 'Ein Schliesser, den niemand drückt, ist offen. Dahinter misst du 0 V, auch wenn er heil ist.', 'Nimm für b) nur die zweite Messreihe.'] : ['Ein Voltmeter zeigt den Unterschied zwischen seinen zwei Spitzen.', 'Bezug +24 V: Anzeige 0 V heisst, der Punkt hat 24 V. Anzeige −24 V heisst, der Punkt hat 0 V.', 'Rechne jeden Wert um: Anzeige + 24 V. Dann suchst du wie gewohnt.'],
    loesung: (p) => [p.v === 'taster' ? 'a) Niemand hat –SF1 gedrückt. Ein Schliesser in Ruhe ist offen. Das ist kein Fehler. Miss immer in dem Zustand, in dem der Verbraucher Strom haben müsste.' : `a) Der Bezug ist +24 V. Umgerechnet gegen 0 V: ${reihe(B.spannungen(p.b))}.`, `b) ${B.ORT[p.b][0].toUpperCase() + B.ORT[p.b].slice(1)}. ${HEISS[p.b]}`, 'Regel: Schwarz fest an 0 V, alle Kontakte im Pfad geschlossen halten, dann von oben nach unten messen.'],
    loesungsbild: (p) => B.pfad({ b: p.b, loesung: true, werte: werte(p.b) }),
  }),

  task<{ UK: number; R: number; g: number; o: number[][] }>({
    id: 'sb15', karte: 'spannung', stufe: 3, familie: 'kette', src: AL('118 und 122'), title: 'Zwischen gut und offen: der schlechte Kontakt',
    gen: () => ({ UK: pick([3, 4, 6, 8]), R: pick([300, 400, 480, 600]), g: 19, o: folgen(2) }),
    draw: (p) => B.pfad({ meter: B.VOLTUEBER(2, `${p.UK} V`) }),
    text: (p) => `–KF1 zieht manchmal nicht richtig an. –SF1 ist gedrückt, ein Teil steht vor –BG1. Das Voltmeter liegt direkt über dem geschlossenen Kontakt von –BG1 und zeigt ${f(`U_K = ${p.UK} V`)}. Speisung ${l('24 V')}, Spule ${p.R} Ω. Alle anderen Kontakte sind gut. Das Relais zieht laut Datenblatt ab ${p.g} V sicher an.`,
    asks: (p) => { const w = schlecht(24, p.UK, p.R), ok = w.Us >= p.g; return [N('a) Spannung an der Spule', 'V', w.Us), N('b) Strom I', 'mA', w.I * 1000), N('c) Kontaktwiderstand R_K', 'Ω', w.RK),
      W('d) Zieht das Relais sicher an?', p.o[0], ok ? 'ja, die Spannung reicht knapp' : 'nein, die Spannung reicht nicht', [[ok ? 'nein, die Spannung reicht nicht' : 'ja, die Spannung reicht knapp', `An der Spule liegen ${fmt(w.Us)} V, nötig sind ${p.g} V.`]]),
      W('e) Was sagt dir die Messung?', p.o[1], 'Der Kontakt ist verschmutzt oder abgebrannt', [['Der Kontakt ist ganz unterbrochen', 'Dann würdest du 24 V über ihm messen.'], ['Der Kontakt ist einwandfrei', 'Über einem guten Kontakt misst du fast 0 V.'], ['Die Spule hat einen Kurzschluss', 'Dann läge fast keine Spannung an der Spule.']])]; },
    fehler: (p) => [{ ask: 0, v: 24, msg: 'Ein Teil der 24 V geht schon am Kontakt verloren.' }, { ask: 1, v: 24000 / p.R, msg: 'An der Spule liegen nicht mehr die ganzen 24 V.' }, { ask: 2, v: (p.UK * p.R) / 24, msg: 'Rechne mit dem wirklichen Strom, nicht mit 24 V : R.' }].filter((x) => x.ask !== 2 || true),
    tipps: () => ['Kontakt und Spule liegen in Reihe: Ihre Spannungen ergeben zusammen 24 V.', 'Der Strom ist überall gleich: I = U_Sp : R_Sp.', 'R_K = U_K : I. Milliampere zuerst in Ampere umrechnen.'],
    loesung: (p) => { const w = schlecht(24, p.UK, p.R); return [`a) ${eq('U_Sp = U − U_K')} ${eq(`U_Sp = 24 V − ${p.UK} V = ${fmt(w.Us)} V`)}`, `b) ${eq('I = U_Sp : R_Sp')} ${eq(`${m('I')} = ${fmt(w.Us)} V : ${p.R} Ω = ${fmt(w.I, 4)} A = ${m(z3(w.I * 1000) + ' mA')}`)}`, `c) ${eq('R_K = U_K : I')} ${eq(`R_K = ${p.UK} V : ${fmt(w.I, 4)} A = ${z3(w.RK)} Ω`)}`, `d) ${fmt(w.Us)} V ${w.Us >= p.g ? 'sind mehr als' : 'sind weniger als'} ${p.g} V. ${w.Us >= p.g ? 'Es reicht noch, aber nur knapp.' : 'Das Relais zieht nicht sicher an.'}`, 'e) 0 V = guter Kontakt. 24 V = offen. Dazwischen = zu viel Widerstand: Kontakt ersetzen, Klemmen nachziehen.']; },
    loesungsbild: (p) => B.pfad({ meter: B.VOLTUEBER(3, `${24 - p.UK} V`), loesung: true }),
  }),

  task<{ s: number; o: number[][] }>({
    id: 'sb16', karte: 'spannung', stufe: 2, familie: 'fehler', src: AL('121–122'), title: 'Zuerst denken, dann messen',
    gen: () => ({ s: pick([0, 1, 2, 3]), o: folgen(1) }),
    draw: () => B.symptomBild(),
    text: (p) => `Du hältst –SF1 gedrückt und beobachtest: <b>${SYMPTOM[p.s].text}</b><br>Es gibt genau einen Unterbruch in einer Leitung. An welchen der Stellen 1 bis 7 kann er liegen? Du hast noch nichts gemessen.`,
    asks: (p) => { const q = SYMPTOM[p.s], f: FehlerbildAsk = { kind: 'fehlerbild', k: 'a) Tippe alle möglichen Stellen an', basis: () => B.symptomBild(), korrigiert: () => B.symptomBild({ an: q.an, bruch: q.orte }),
      stellen: B.SY_ORT.map((s, i) => ({ id: `s${i + 1}`, name: `Stelle ${i + 1}`, x: s.x + 34, y: s.y, auch: [[s.x, s.y]], r: 24, fehler: q.orte.includes(i), msg: q.orte.includes(i) ? `${s.name}: Ein Unterbruch hier passt genau zu diesem Bild.` : `${s.name}: Hier sähe das Fehlerbild anders aus.` })) };
      return [f, W('b) Welche Teile sind sicher in Ordnung?', p.o[0], q.gut, q.falsch)]; },
    tipps: () => ['Zieht das Relais an? Dann ist sein ganzer Strompfad gut.', 'Fallen zwei Verbraucher gleichzeitig aus, suche im gemeinsamen Stück davor.', 'Fällt nur einer aus, suche in seinem eigenen Stück.'],
    loesung: (p) => [`a) Möglich: Stelle ${SYMPTOM[p.s].orte.map((i) => i + 1).join(', ')}. ${SYMPTOM[p.s].warum}`, `b) ${SYMPTOM[p.s].gut[0].toUpperCase() + SYMPTOM[p.s].gut.slice(1)}.`, 'So sparst du Zeit: Das Fehlerbild sagt dir, in welchem Pfad du überhaupt messen musst.'],
    loesungsbild: (p) => B.symptomBild({ an: SYMPTOM[p.s].an, bruch: SYMPTOM[p.s].orte }),
  }),
];
