// Aufgaben zum Kapitel Beanspruchung und zulässige Spannung
// (nach Buch S. 516–517, Wiederholungsfragen 1–4, Beispiel Zugseil, und eigene Aufgaben).
import { task, type Fehler, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import * as B from './bilder';
import { BART, BART_LISTE, FAELLE, FALL } from './bilder';
import { mischen } from '../../../core/zahl';

const SRC = 'nach Buch Wiederholung';
const weit = (richtig: number, fe: Fehler[], rel = 0.06) => fe.filter((x) => Math.abs(x.v - richtig) > Math.abs(richtig) * rel);
const RE = [235, 295, 355, 440, 540, 620];
const NU = [1.2, 1.5, 1.8, 2, 2.5];
const r1 = (x: number) => Math.round(x * 10) / 10;
const andere = <T>(a: readonly T[], x: T, n: number) => mischen([...a].filter((y) => y !== x)).slice(0, n);
const S = (d: number) => (Math.PI * d * d) / 4;

export const AUFGABEN: Task[] = [
  // ============================================================ Beanspruchungsarten
  task({
    id: 'b1', karte: 'arten', stufe: 1, familie: 'begruenden', src: `${SRC} 1`,
    title: 'Welche Beanspruchungsarten gibt es?',
    gen: () => ({ p: pos() }),
    text: () => 'Welche Liste nennt die fünf Grund-Beanspruchungsarten?',
    asks: (p) => [wahl('Liste', [
      'Zug, Druck, Abscherung, Biegung, Verdrehung',
      'Zug, Druck, Reibung, Biegung, Verdrehung',
      'Zug, Druck, Abscherung, Biegung, Korrosion',
      'Zug, Härte, Abscherung, Biegung, Verdrehung',
    ], [
      '', 'Reibung ist eine Kraft, keine Beanspruchungsart.', 'Korrosion ist ein chemischer Angriff, keine Beanspruchung durch Kräfte.', 'Härte ist eine Werkstoffeigenschaft.',
    ], p.p)],
    tipps: () => ['Beanspruchung entsteht durch Kräfte und Momente.', 'Knickung und Flächenpressung sind Sonderfälle von Druck.', 'Zug, Druck, Abscherung, Biegung, Torsion.'],
    loesung: () => ['Zug, Druck, Abscherung, Biegung, Verdrehung (Torsion).', 'Sonderfälle: Knickung (schlanke Teile unter Druck) und Flächenpressung (Berührflächen).'],
  }),

  task({
    id: 'b2', karte: 'arten', stufe: 1, familie: 'bild',
    title: 'Beanspruchung im Bild erkennen',
    gen: () => ({ a: pick(BART_LISTE), p: pos() }),
    draw: (p) => B.beanspruchung(p.a, { frage: true }),
    text: () => 'Welche Beanspruchung zeigt das Bild?',
    asks: (p) => {
      const rest = andere(BART_LISTE, p.a, 3);
      return [wahl('Art', [p.a, ...rest].map((a) => BART[a].name), ['', ...rest.map((a) => `${BART[a].name}: z. B. ${BART[a].beispiel}.`)], p.p)];
    },
    tipps: () => ['Schau, wie die Kräfte oder Momente angreifen.', 'Auseinander = Zug, zusammen = Druck, quer versetzt = Abscherung.', 'Moment um die Längsachse = Torsion.'],
    loesung: (p) => [`${BART[p.a].name}. Beispiel: ${BART[p.a].beispiel}.`],
    loesungsbild: (p) => B.beanspruchung(p.a),
  }),

  task({
    id: 'b3', karte: 'arten', stufe: 2, familie: 'umgekehrt',
    title: 'Bauteil → Beanspruchung',
    gen: () => ({ a: pick(BART_LISTE), p: pos() }),
    text: (p) => `Wie wird dieses Bauteil hauptsächlich beansprucht: ${BART[p.a].beispiel.split(',')[0]}?`,
    asks: (p) => {
      const rest = andere(BART_LISTE, p.a, 3);
      return [wahl('Art', [p.a, ...rest].map((a) => BART[a].name), ['', ...rest.map((a) => `Typisch dafür: ${BART[a].beispiel}.`)], p.p)];
    },
    tipps: () => ['Stell dir die Kraft am Bauteil vor.', 'Zieht, drückt, schert, biegt oder verdreht sie?', 'Schlank und auf Druck = Knickung.'],
    loesung: (p) => [`${BART[p.a].name}.`],
    loesungsbild: (p) => B.beanspruchung(p.a),
  }),

  task({
    id: 'b4', karte: 'arten', stufe: 2, familie: 'kette',
    title: 'Zusammengesetzte Beanspruchung',
    gen: () => ({ p: pos() }),
    draw: () => B.beanspruchung('torsion'),
    text: () => 'Eine Getriebewelle trägt ein Zahnrad. Am Zahnrad greifen die Radialkraft und die Umfangskraft an. Wie wird die Welle beansprucht?',
    asks: (p) => [wahl('Beanspruchung', ['Biegung und Verdrehung', 'nur Verdrehung', 'Zug und Druck', 'nur Abscherung'], [
      '', 'Die Zahnkraft biegt die Welle zwischen den Lagern zusätzlich.', 'Die Kräfte wirken quer zur Welle, nicht längs.', 'Abscherung tritt in der Passfeder auf, nicht in der ganzen Welle.',
    ], p.p)],
    tipps: () => ['Die Welle überträgt ein Drehmoment.', 'Die Zahnkräfte wirken quer zur Welle zwischen zwei Lagern.', 'Querkraft zwischen Lagern = Biegung.'],
    loesung: () => ['Drehmoment → Verdrehung (Torsion).', 'Radial- und Umfangskraft quer zur Welle → Biegung.', 'Zusammen: zusammengesetzte Beanspruchung.'],
  }),

  task({
    id: 'b5', karte: 'arten', stufe: 2, familie: 'waswaere',
    title: 'Was wäre wenn: Stempel wird dünner',
    gen: () => ({ p: pos() }),
    draw: () => B.beanspruchung('knick'),
    text: () => 'Ein kurzer, dicker Stempel wird auf Druck beansprucht. Man ersetzt ihn durch einen langen, dünnen Stempel. Was droht jetzt?',
    asks: (p) => [wahl('Gefahr', ['Knickung', 'Abscherung', 'Verdrehung', 'Flächenpressung'], [
      '', 'Abscherung braucht zwei versetzte Querkräfte.', 'Verdrehung braucht ein Moment um die Längsachse.', 'Flächenpressung betrifft die Berührfläche, nicht die Schlankheit.',
    ], p.p)],
    tipps: () => ['Was macht ein dünner Stab unter Druck?', 'Er weicht seitlich aus.', 'Das heisst Knickung.'],
    loesung: () => ['Schlanke Bauteile auf Druck knicken: Sie weichen seitlich aus.', 'Beispiel: dünne Stempel bei Schneidwerkzeugen.'],
  }),

  task({
    id: 'b6', karte: 'arten', stufe: 1, familie: 'begruenden', src: `${SRC} 2`,
    title: 'Was ist die Festigkeit?',
    gen: () => ({ p: pos() }),
    text: () => 'Was versteht man unter der Festigkeit eines Werkstoffs?',
    asks: (p) => [wahl('Festigkeit', [
      'die Spannung, bei der die Zerstörung des Werkstoffs beginnt',
      'die Kraft, die ein Bauteil im Betrieb dauernd trägt',
      'die Härte der Oberfläche nach dem Härten',
      'die Spannung, die ein Bauteil höchstens haben darf',
    ], [
      '', 'Festigkeit ist eine Spannung in N/mm², keine Kraft.', 'Härte ist der Widerstand gegen Eindringen, nicht die Festigkeit.', 'Das ist die zulässige Spannung. Sie liegt mit Sicherheit unter der Festigkeit.',
    ], p.p)],
    tipps: () => ['Festigkeit wird in N/mm² angegeben.', 'Es ist eine Grenze des Werkstoffs.', 'Ab dieser Spannung wird der Werkstoff zerstört.'],
    loesung: () => ['Festigkeit = Spannung, bei der die Zerstörung beginnt.', 'Jede Beanspruchungsart hat ihre Festigkeit: Zug → Zugfestigkeit, Druck → Druckfestigkeit.'],
  }),

  // ============================================================ Belastungsfälle
  task({
    id: 'b7', karte: 'belastung', stufe: 1, familie: 'bild',
    title: 'Belastungsfall im Diagramm',
    gen: () => ({ f: pick(FAELLE), p: pos() }),
    draw: (p) => B.belastungsfall(p.f, { frage: true }),
    text: () => 'Welcher Belastungsfall ist dargestellt?',
    asks: (p) => {
      const rest = andere(FAELLE, p.f, 3);
      return [wahl('Fall', [p.f, ...rest].map((x) => FALL[x].name), ['', ...rest.map((x) => `Dort ${FALL[x].kurz}.`)], p.p)];
    },
    tipps: () => ['Geht die Kurve unter die Nulllinie?', 'Wiederholt sie sich gleichmässig?', 'Konstant = I, 0 bis max = II, + und − = III.'],
    loesung: (p) => [`${FALL[p.f].name}: Die Spannung ${FALL[p.f].kurz}.`],
    loesungsbild: (p) => B.belastungsfall(p.f),
  }),

  task({
    id: 'b8', karte: 'belastung', stufe: 2, familie: 'umgekehrt',
    title: 'Beispiel → Belastungsfall',
    gen: () => ({ f: pick(FAELLE), p: pos() }),
    text: (p) => `Welcher Belastungsfall liegt vor? ${FALL[p.f].beispiel}.`,
    asks: (p) => {
      const rest = andere(FAELLE, p.f, 3);
      return [wahl('Fall', [p.f, ...rest].map((x) => FALL[x].name), ['', ...rest.map((x) => `Beispiel dafür: ${FALL[x].beispiel}.`)], p.p)];
    },
    tipps: () => ['Zeichne im Kopf die Spannung über der Zeit.', 'Wechselt die Spannung das Vorzeichen (Zug ↔ Druck)?', 'Drehende Achse: oben Druck, unten Zug, nach halber Umdrehung umgekehrt.'],
    loesung: (p) => [`${FALL[p.f].name}: Die Spannung ${FALL[p.f].kurz}.`],
    loesungsbild: (p) => B.belastungsfall(p.f),
  }),

  task({
    id: 'b9', karte: 'belastung', stufe: 2, familie: 'begruenden',
    title: 'Warum ist dynamisch gefährlicher?',
    gen: () => ({ p: pos() }),
    draw: () => B.belastungsfall('wechselnd'),
    text: () => 'Zwei gleiche Wellen haben die gleiche höchste Spannung. Welle A ist statisch belastet, Welle B wechselnd. Welche ist stärker gefährdet, und warum?',
    asks: (p) => [wahl('Aussage', [
      'Welle B: Werkstoffermüdung, die Dauerfestigkeit ist kleiner als die statische Festigkeit.',
      'Welle A: Die Spannung wirkt dauernd ohne Pause und schwächt den Werkstoff mehr.',
      'Beide gleich: Nur die höchste Spannung zählt, nicht ihr Verlauf.',
      'Welle B: Die Spannung ist im Mittel null, darum bricht sie sofort.',
    ], [
      '', 'Eine gleichbleibende Spannung ermüdet den Werkstoff nicht.', 'Der Verlauf zählt: Wiederholte Wechsel führen zu Dauerbruch.', 'Sie bricht nicht sofort, sondern nach vielen Wechseln durch Ermüdung.',
    ], p.p)],
    tipps: () => ['Was passiert bei vielen Lastwechseln?', 'Der Werkstoff ermüdet.', 'Dauerfestigkeit < statische Festigkeit.'],
    loesung: () => ['Dynamisch belastete Teile sind durch Ermüdung und Kerbwirkung stärker gefährdet.', 'Ihre Dauerfestigkeit liegt tiefer als die Festigkeit bei statischer Last.'],
  }),

  // ============================================================ Kerbwirkung
  task({
    id: 'b10', karte: 'kerb', stufe: 1, familie: 'begruenden', src: `${SRC} 3`,
    title: 'Kerbwirkung vermindern',
    gen: () => ({ p: pos() }),
    draw: () => B.kerbe('rund'),
    text: () => 'Welche Massnahmen vermindern die Kerbwirkung?',
    asks: (p) => [wahl('Massnahmen', [
      'Radien an Wellenabsätzen und Entlastungskerben',
      'scharfe Ecken an Wellenabsätzen und tiefe Nuten',
      'grössere Querschnittssprünge auf kurzer Länge',
      'raue Oberflächen mit vielen Riefen',
    ], [
      '', 'Scharfe Ecken und tiefe Nuten erhöhen die Kerbwirkung.', 'Grosse Sprünge verdichten die Kraftlinien noch stärker.', 'Riefen wirken selbst als Kerben.',
    ], p.p)],
    tipps: () => ['Wo verdichten sich die Kraftlinien?', 'Sanfte Übergänge lassen die Kraftlinien besser fliessen.', 'Radius statt Ecke, Entlastungskerbe vor dem Absatz.'],
    loesung: () => ['Radien an Wellenabsätzen statt scharfer Ecken.', 'Entlastungskerben lenken die Kraftlinien sanfter um.', 'Glatte Oberflächen, kleine Querschnittssprünge.'],
  }),

  task({
    id: 'b11', karte: 'kerb', stufe: 2, familie: 'bild',
    title: 'Bild deuten: Kraftlinien',
    gen: () => ({ form: pick(['eckig', 'rund'] as const), p: pos() }),
    draw: (p) => B.kerbe(p.form),
    text: (p) => `Das Bild zeigt einen Zugstab mit ${p.form === 'eckig' ? 'eckiger' : 'gerundeter'} Kerbe. Was zeigen die Kraftlinien?`,
    asks: (p) => [wahl('Aussage', [
      p.form === 'eckig' ? 'Die Linien drängen sich an den scharfen Ecken. Die Spannungsspitze ist hoch.' : 'Die Linien werden sanft umgelenkt. Die Spannungsspitze ist kleiner als bei eckiger Kerbe.',
      p.form === 'eckig' ? 'Die Linien werden sanft umgelenkt. Die Spannungsspitze ist klein.' : 'Die Linien drängen sich stark. Die Spannung ist höher als bei eckiger Kerbe.',
      'Die Linien verteilen sich im Kerbgrund. Die Spannung ist dort kleiner als im Stab.',
      'Die Linien zeigen nur die Form. Die Spannung ist überall gleich gross.',
    ], [
      '', p.form === 'eckig' ? 'Bei eckigen Kerben ist die Umlenkung schroff.' : 'Gerundete Kerben sind günstiger als eckige.', 'Im Kerbgrund ist weniger Querschnitt, dort ist die Spannung grösser.', 'Dichte Kraftlinien bedeuten höhere Spannung.',
    ], p.p)],
    tipps: () => ['Dichte Linien = hohe Spannung.', 'Wo ist der Querschnitt am kleinsten?', 'Schroffe Umlenkung = Spannungsspitze.'],
    loesung: (p) => ['Im gekerbten Bereich verdichten sich die Kraftlinien. Die Spannung ist dort höher.', p.form === 'eckig' ? 'Eckige Kerbe: sehr hohe Spitze.' : 'Gerundete Kerbe: kleinere Spitze.'],
    loesungsbild: (p) => B.kerbe(p.form === 'eckig' ? 'rund' : 'eckig'),
  }),

  task({
    id: 'b12', karte: 'kerb', stufe: 3, familie: 'kette',
    title: 'Zulässige Spannung mit Kerbe',
    gen: () => ({ lim: pick([200, 240, 280, 320]), bk: pick([1.4, 1.6, 2, 2.5]), nu: pick([1.5, 2]) }),
    draw: () => B.kerbe('eckig'),
    text: (p) => `Eine dynamisch belastete Welle hat eine Dauerfestigkeit von ${f(`σ_lim = ${p.lim} N/mm²`)}. Der Wellenabsatz hat die Kerbwirkungszahl ${f(`β_K = ${fmt(p.bk)}`)}. Sicherheitszahl ${f(`ν = ${fmt(p.nu)}`)}. Wie gross ist die zulässige Spannung?`,
    asks: (p) => [{ k: 'σ_zul', unit: 'N/mm²', v: r1(p.lim / (p.bk * p.nu)), tol: 0.02 }],
    fehler: (p) => weit(p.lim / (p.bk * p.nu), [
      { ask: 0, v: r1(p.lim / p.nu), msg: 'Die Kerbe fehlt: σ_lim zusätzlich durch β_K teilen.' },
      { ask: 0, v: r1(p.lim / p.bk), msg: 'Die Sicherheitszahl ν fehlt.' },
      { ask: 0, v: r1((p.lim * p.bk) / p.nu), msg: 'β_K nicht multiplizieren: Die Kerbe senkt die zulässige Spannung.' },
    ]),
    tipps: () => ['Zuerst die Kerbe: σ_lim : β_K.', 'Dann die Sicherheit: durch ν.', 'σ_zul = σ_lim : (β_K · ν).'],
    loesung: (p) => [eq(`σ_zul = σ_lim : (β_K · ν) = ${p.lim} N/mm² : (${fmt(p.bk)} · ${fmt(p.nu)}) = ${fmt(r1(p.lim / (p.bk * p.nu)), 1)} N/mm²`)],
  }),

  task({
    id: 'b13', karte: 'kerb', stufe: 2, familie: 'schaetzen',
    title: 'Kopfrechnen: Kerbe halbiert',
    gen: () => ({ lim: pick([300, 400, 600]), p: pos() }),
    text: (p) => `σ_lim = ${p.lim} N/mm², β_K = 2, ν = 1,5. Schätze ohne Taschenrechner: Wie gross ist σ_zul ungefähr?`,
    asks: (p) => [{ k: 'σ_zul', unit: 'N/mm²', v: p.lim / 3, tol: 0.05 }],
    fehler: (p) => weit(p.lim / 3, [{ ask: 0, v: p.lim / 1.5, msg: 'β_K = 2 vergessen.' }, { ask: 0, v: p.lim / 2, msg: 'ν = 1,5 vergessen.' }]),
    tipps: () => ['β_K · ν = 2 · 1,5 = 3.', 'Also durch 3 teilen.', `σ_zul = σ_lim : 3.`],
    loesung: (p) => [eq(`σ_zul = ${p.lim} : (2 · 1,5) = ${p.lim} : 3 = ${fmt(p.lim / 3, 0)} N/mm²`)],
  }),

  // ============================================================ Zulässige Spannung
  task({
    id: 'b14', karte: 'zul', stufe: 1, familie: 'rechnen', src: 'nach Buch Beispiel S. 517',
    title: 'Zulässige Spannung im Zugseil',
    gen: buch<{ re: number; nu: number }>({ re: 540, nu: 1.8 }, () => ({ re: pick(RE), nu: pick(NU) })),
    draw: (p) => B.zugstab('?', 'F'),
    text: (p) => `Der Werkstoff eines Zugseils hat die Streckgrenze ${f(`R_e = ${p.re} N/mm²`)}. Die Sicherheitszahl ist ${f(`ν = ${fmt(p.nu)}`)}. Wie gross ist die zulässige Spannung?`,
    asks: (p) => [{ k: 'σ_zul', unit: 'N/mm²', v: r1(p.re / p.nu), tol: 0.015 }],
    fehler: (p) => weit(p.re / p.nu, [{ ask: 0, v: r1(p.re * p.nu), msg: 'Nicht multiplizieren: Die Sicherheit macht die zulässige Spannung kleiner. σ_zul = R_e : ν.' }]),
    tipps: () => ['Statisch, zäher Werkstoff: σ_lim = R_e.', 'σ_zul = σ_lim : ν.', 'Teilen, nicht multiplizieren.'],
    loesung: (p) => [eq(`σ_zul = R_e : ν = ${p.re} N/mm² : ${fmt(p.nu)} = ${fmt(r1(p.re / p.nu), 1)} N/mm²`)],
  }),

  task({
    id: 'b15', karte: 'zul', stufe: 2, familie: 'umgekehrt',
    title: 'Sicherheitszahl gesucht',
    gen: () => {
      const re = pick(RE), nu = pick(NU);
      return { re, zul: Math.round(re / nu) };
    },
    text: (p) => `Ein Bolzen hat ${f(`R_e = ${p.re} N/mm²`)}. Er darf mit höchstens ${f(`σ_zul = ${p.zul} N/mm²`)} belastet werden. Mit welcher Sicherheitszahl ν wurde gerechnet?`,
    asks: (p) => [{ k: 'ν', unit: '', v: Math.round((p.re / p.zul) * 100) / 100, tol: 0.02 }],
    fehler: (p) => weit(p.re / p.zul, [{ ask: 0, v: Math.round((p.zul / p.re) * 100) / 100, msg: 'Umgekehrt geteilt. ν = R_e : σ_zul ist immer grösser als 1.' }]),
    tipps: () => ['σ_zul = R_e : ν.', 'Nach ν umstellen.', 'ν = R_e : σ_zul.'],
    loesung: (p) => [eq(`ν = R_e : σ_zul = ${p.re} : ${p.zul} = ${fmt(p.re / p.zul, 2)}`), 'ν muss grösser als 1 sein.'],
  }),

  task({
    id: 'b16', karte: 'zul', stufe: 2, familie: 'begruenden',
    title: 'Welche Grenzspannung ist massgebend?',
    gen: () => ({ fall: pick([0, 1, 2]), p: pos() }),
    text: (p) => `Welche Grenzspannung σ_lim nimmst du? ${['Ein Zugstab aus Baustahl (zäh) trägt eine ruhende Last.', 'Ein Gehäusedeckel aus Grauguss (spröde) trägt eine ruhende Last.', 'Eine drehende Achse wird dauernd wechselnd auf Biegung belastet.'][p.fall]}`,
    asks: (p) => {
      const o = ['Streckgrenze R_e (oder R_p0,2)', 'Zugfestigkeit R_m', 'Dauerfestigkeit'];
      const why = [
        'R_e gilt für zähe Werkstoffe bei statischer Last.',
        'R_m gilt für spröde Werkstoffe bei statischer Last.',
        'Die Dauerfestigkeit gilt bei dynamischer Last.',
      ];
      const i = p.fall;
      const order = [i, ...[0, 1, 2].filter((k) => k !== i)];
      return [wahl('σ_lim', order.map((k) => o[k]), order.map((k) => why[k]), p.p)];
    },
    tipps: () => ['Zuerst: statisch oder dynamisch?', 'Statisch: zäh → R_e, spröde → R_m.', 'Dynamisch → Dauerfestigkeit.'],
    loesung: (p) => [['Statisch, zäher Werkstoff → R_e (bleibende Verformung vermeiden).', 'Statisch, spröder Werkstoff → R_m (keine ausgeprägte Streckgrenze).', 'Dynamisch → Dauerfestigkeit (Ermüdung vermeiden).'][p.fall]],
  }),

  task({
    id: 'b17', karte: 'zul', stufe: 1, familie: 'begruenden', src: `${SRC} 4`,
    title: 'Warum σ_zul kleiner als σ_lim?',
    gen: () => ({ p: pos() }),
    text: () => 'Warum ist die zulässige Spannung kleiner als die massgebende Grenzspannung?',
    asks: (p) => [wahl('Grund', [
      'aus Sicherheitsgründen, weil Lasten und Werkstoffwerte streuen',
      'weil der Werkstoff beim Rechnen immer weicher wird',
      'weil die Grenzspannung nur für Druck gilt',
      'damit das Bauteil leichter wird',
    ], [
      '', 'Der Werkstoff ändert sich durch die Rechnung nicht.', 'Grenzspannungen gibt es für alle Beanspruchungsarten.', 'Im Gegenteil: Mit Sicherheit wird das Bauteil eher grösser.',
    ], p.p)],
    tipps: () => ['Was passiert, wenn die Last etwas grösser ist als geplant?', 'Man braucht Reserve.', 'σ_zul = σ_lim : ν mit ν > 1.'],
    loesung: () => ['Aus Sicherheitsgründen: Lasten, Werkstoffwerte und Fertigung streuen.', 'Darum teilt man σ_lim durch eine Sicherheitszahl ν > 1.'],
  }),

  task({
    id: 'b18', karte: 'zul', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Sicherheit multipliziert',
    gen: () => ({ re: pick(RE), nu: pick([1.5, 1.8, 2]), p: pos() }),
    text: (p) => `Tim rechnet: «σ_zul = ${p.re} N/mm² · ${fmt(p.nu)} = ${fmt(r1(p.re * p.nu))} N/mm²». Was ist falsch, und was ist richtig?`,
    asks: (p) => [wahl('Korrektur', [
      `Er muss teilen: σ_zul = ${p.re} : ${fmt(p.nu)} = ${fmt(r1(p.re / p.nu))} N/mm².`,
      `Er muss subtrahieren: σ_zul = ${p.re} − ${fmt(p.nu)} = ${fmt(r1(p.re - p.nu))} N/mm².`,
      `Er muss addieren: σ_zul = ${p.re} + ${fmt(p.nu)} = ${fmt(r1(p.re + p.nu))} N/mm².`,
      'Die Rechnung stimmt, die Sicherheit erhöht die Spannung.',
    ], [
      '', 'ν ist ein Faktor, keine Spannung. Man teilt durch ν.', 'ν ist ein Faktor, keine Spannung.', 'σ_zul muss kleiner als R_e sein, sonst gibt es keine Sicherheit.',
    ], p.p)],
    tipps: () => ['Muss σ_zul grösser oder kleiner als R_e sein?', 'Kleiner, sonst fehlt die Sicherheit.', 'σ_zul = R_e : ν.'],
    loesung: (p) => [eq(`σ_zul = R_e : ν = ${p.re} : ${fmt(p.nu)} = ${fmt(r1(p.re / p.nu), 1)} N/mm²`)],
  }),

  task({
    id: 'b19', karte: 'zul', stufe: 3, familie: 'kette',
    title: 'Zugstange: zulässige Kraft',
    gen: () => ({ d: pick([10, 12, 16, 20, 24]), re: pick(RE), nu: pick([1.5, 2]) }),
    draw: (p) => B.zugstab(p.d, 'F_zul'),
    text: (p) => `Eine Zugstange (${l(`d = ${p.d} mm`)}) hat ${f(`R_e = ${p.re} N/mm²`)}, Sicherheit ${f(`ν = ${fmt(p.nu)}`)}. Last statisch. a) σ_zul? b) Querschnitt S? c) Welche Kraft F_zul darf die Stange tragen?`,
    asks: (p) => {
      const zul = p.re / p.nu;
      return [{ k: 'a) σ_zul', unit: 'N/mm²', v: r1(zul), tol: 0.015 }, { k: 'b) S', unit: 'mm²', v: r1(S(p.d)), tol: 0.015 }, { k: 'c) F_zul', unit: 'kN', v: Math.round((zul * S(p.d)) / 100) / 10, tol: 0.02 }];
    },
    fehler: (p) => {
      const zul = p.re / p.nu, F = (zul * S(p.d)) / 1000;
      return [
        ...weit(S(p.d), [{ ask: 1, v: r1(Math.PI * p.d * p.d), msg: 'S = π · d² : 4. Das «: 4» fehlt.' }, { ask: 1, v: r1(Math.PI * p.d), msg: 'Das ist der Umfang, nicht die Fläche.' }]),
        ...weit(F, [{ ask: 2, v: Math.round((p.re * S(p.d)) / 100) / 10, msg: 'Mit R_e statt σ_zul gerechnet: Die Sicherheit fehlt.' }]),
      ];
    },
    tipps: () => ['σ_zul = R_e : ν.', 'S = π · d² : 4.', 'F_zul = σ_zul · S, dann : 1000 für kN.'],
    loesung: (p) => {
      const zul = p.re / p.nu;
      return [eq(`σ_zul = ${p.re} : ${fmt(p.nu)} = ${fmt(r1(zul), 1)} N/mm²`), eq(`S = π · (${p.d} mm)² : 4 = ${fmt(r1(S(p.d)), 1)} mm²`), eq(`F_zul = σ_zul · S = ${fmt(r1(zul), 1)} · ${fmt(r1(S(p.d)), 1)} = ${fmt(zul * S(p.d), 0)} N ≈ ${fmt((zul * S(p.d)) / 1000, 1)} kN`)];
    },
  }),

  task({
    id: 'b20', karte: 'zul', stufe: 3, familie: 'kette',
    title: 'Hält die Stange?',
    gen: () => {
      const d = pick([12, 16, 20]), re = pick(RE), nu = 1.5;
      const zul = re / nu;
      const faktor = pick([0.7, 0.85, 1.15, 1.3]);
      const F = Math.round((zul * S(d) * faktor) / 500) * 0.5; // kN, auf 0,5 kN
      return { d, re, nu, F };
    },
    draw: (p) => B.zugstab(p.d, `F = ${fmt(p.F)} kN`),
    text: (p) => `Eine Stange (${l(`d = ${p.d} mm`)}, ${f(`R_e = ${p.re} N/mm²`)}) trägt statisch ${f(`F = ${fmt(p.F)} kN`)}. Verlangt ist ${f('ν = 1,5')}. a) Wie gross ist die vorhandene Spannung σ? b) Ist die Stange genügend sicher?`,
    asks: (p) => {
      const sig = (p.F * 1000) / S(p.d), ok = sig <= p.re / p.nu;
      return [
        { k: 'a) σ', unit: 'N/mm²', v: r1(sig), tol: 0.015 },
        wahl('b) Urteil', ok ? ['ja, σ ist kleiner als σ_zul', 'nein, σ ist grösser als σ_zul'] : ['nein, σ ist grösser als σ_zul', 'ja, σ ist kleiner als σ_zul'], ['', `σ_zul = ${p.re} : 1,5 = ${fmt(r1(p.re / p.nu))} N/mm².`], Math.floor(Math.random() * 2)),
      ];
    },
    fehler: (p) => weit((p.F * 1000) / S(p.d), [{ ask: 0, v: r1(p.F / S(p.d)), msg: 'kN in N umrechnen: · 1000.' }]),
    tipps: () => ['σ = F : S, F in N, S in mm².', 'σ_zul = R_e : ν.', 'Vergleiche σ mit σ_zul.'],
    loesung: (p) => {
      const sig = (p.F * 1000) / S(p.d), zul = p.re / p.nu;
      return [eq(`S = π · ${p.d}² : 4 = ${fmt(r1(S(p.d)), 1)} mm²`), eq(`σ = F : S = ${fmt(p.F * 1000, 0)} N : ${fmt(r1(S(p.d)), 1)} mm² = ${fmt(r1(sig), 1)} N/mm²`), eq(`σ_zul = ${p.re} : 1,5 = ${fmt(r1(zul), 1)} N/mm²`), sig <= zul ? `σ < σ_zul: Die Stange ist sicher (ν vorhanden = ${fmt(p.re / sig, 2)}).` : `σ > σ_zul: zu wenig Sicherheit (ν vorhanden = ${fmt(p.re / sig, 2)}). Grösseren Durchmesser oder festeren Werkstoff wählen.`];
    },
  }),

  // ============================================================ Tabellenbuch S. 41–42
  // Im Tabellenbuch heisst die Grenzspannung σ_grenz (im Werkstoffbuch σ_lim).

  task({
    id: 'b21', karte: 'belastung', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 41',
    title: 'Spannungsverhältnis S und Belastungsfall',
    gen: () => ({ fall: pick([0, 1, 2]), so: pick([80, 120, 150, 200]), p: pos() }),
    text: (p) => {
      const su = [p.so, 0, -p.so][p.fall];
      return `Die Spannung in einem Bauteil schwankt zwischen der Oberspannung σ_o = ${p.so} N/mm² und der Unterspannung σ_u = ${(su < 0 ? '−' + Math.abs(su) : String(su))} N/mm². Wie gross ist das Spannungsverhältnis S = σ_u : σ_o, und welcher Belastungsfall liegt vor?`;
    },
    asks: (p) => {
      const o = ['S = 1: ruhend (Fall I)', 'S = 0: schwellend (Fall II)', 'S = −1: wechselnd (Fall III)'];
      const why = ['Ruhend heisst σ_u = σ_o, also S = 1.', 'Schwellend heisst σ_u = 0, also S = 0.', 'Wechselnd heisst σ_u = −σ_o, also S = −1.'];
      const order = [p.fall, ...[0, 1, 2].filter((k) => k !== p.fall)];
      return [wahl('S und Fall', order.map((k) => o[k]), order.map((k) => why[k]), p.p)];
    },
    tipps: () => ['S = σ_u : σ_o', 'Achte auf das Vorzeichen von σ_u.', 'Fall I: S = 1, Fall II: S = 0, Fall III: S = −1.'],
    loesung: (p) => {
      const su = [p.so, 0, -p.so][p.fall];
      return [
        eq(`S = σ_u : σ_o = ${(su < 0 ? '−' + Math.abs(su) : String(su))} : ${p.so} = ${['1', '0', '−1'][p.fall]}`),
        ['Fall I, ruhend: Grösse und Richtung bleiben gleich, z. B. eine Last an einer Aufhängung.', 'Fall II, schwellend: Die Spannung steigt auf den Höchstwert und geht auf null zurück, z. B. Kranseile und Federn.', 'Fall III, wechselnd: Die Spannung wechselt zwischen + und − gleich grossem Höchstwert, z. B. umlaufende Achsen.'][p.fall],
      ];
    },
    loesungsbild: (p) => B.belastungsfall((['statisch', 'schwellend', 'wechselnd'] as const)[p.fall]),
  }),

  task({
    id: 'b22', karte: 'zul', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 42, Beispiel Zugstab',
    title: 'Vordimensionierung und Spannungsnachweis',
    // Buchwerte TB S. 42: S275JR, Nennstreckgrenze 275 N/mm², für d = 25 mm R_e = 265 N/mm²; ν = 1,7 bzw. 1,5.
    gen: () => ({ nenn: 275, dick: 265 }),
    draw: () => B.zugstab(25, 'F'),
    text: (p) => `Ein statisch belasteter Zugstab ist aus S275JR. a) Für die Vordimensionierung nimmst du die Nennstreckgrenze ${f(`σ_grenz = R_e = ${p.nenn} N/mm²`)} und ${f('ν = 1,7')}. b) Für den Spannungsnachweis bei d = 25 mm gilt ${f(`R_e = ${p.dick} N/mm²`)} und ${f('ν = 1,5')}. Berechne jeweils die zulässige Spannung σ_zul.`,
    asks: (p) => [{ k: 'a) σ_zul Vordimensionierung', unit: 'N/mm²', v: p.nenn / 1.7, d: 1 }, { k: 'b) σ_zul Nachweis', unit: 'N/mm²', v: p.dick / 1.5, d: 1 }],
    fehler: (p) => [
      { ask: 0, v: p.nenn / 1.5, msg: 'ν = 1,5 gilt für den Spannungsnachweis. Für die Vordimensionierung ist ν = 1,7.' },
      { ask: 1, v: p.dick / 1.7, msg: 'Beim Spannungsnachweis ist ν = 1,5, nicht 1,7.' },
      { ask: 1, v: p.nenn / 1.5, msg: 'Für den Nachweis gilt R_e für die wirkliche Dicke: 265 N/mm², nicht die Nennstreckgrenze.' },
    ],
    tipps: () => ['σ_zul = σ_grenz : ν', 'Vordimensionierung: Nennstreckgrenze, ν = 1,7.', 'Spannungsnachweis: R_e für die Dicke des Bauteils, ν = 1,5.'],
    loesung: (p) => [
      `a) ${eq(`σ_zul = σ_grenz : ν = ${p.nenn} N/mm² : 1,7 = ${fmt(p.nenn / 1.7, 1)} N/mm²`)}`,
      `b) ${eq(`σ_zul = σ_grenz : ν = ${p.dick} N/mm² : 1,5 = ${fmt(p.dick / 1.5, 1)} N/mm²`)}`,
      'Das Tabellenbuch rundet ab: 161 und 176 N/mm². Abrunden ist auf der sicheren Seite.',
      'Dicke Teile haben eine etwas tiefere Streckgrenze. Darum braucht der Nachweis R_e für die wirkliche Dicke.',
    ],
  }),

  task({
    id: 'b23', karte: 'zul', stufe: 2, familie: 'begruenden', src: 'nach Tabellenbuch S. 42',
    title: 'Grenzspannung bei Stahl je Beanspruchungsart',
    gen: () => ({ art: pick([0, 1, 2, 3]), p: pos() }),
    draw: (p) => B.beanspruchung((['druck', 'biege', 'torsion', 'abscher'] as const)[p.art]),
    text: (p) => `Ein Bauteil aus Stahl (zäh) wird statisch auf ${['Druck', 'Biegung', 'Torsion', 'Abscherung'][p.art]} beansprucht. Welche Grenzspannung σ_grenz nimmst du nach dem Tabellenbuch?`,
    asks: (p) => {
      const o = ['σ_dF ≈ R_e', 'σ_bF ≈ 1,2 · R_e', 'τ_tF ≈ 0,7 · R_e', 'τ_aF ≈ 0,6 · R_e'];
      const why = ['Das ist die Quetschgrenze für Druck.', 'Das ist die Biegefliessgrenze für Biegung.', 'Das ist die Torsionsfliessgrenze für Torsion.', 'Das ist die Scherfliessgrenze für Abscherung.'];
      const order = [p.art, ...[0, 1, 2, 3].filter((k) => k !== p.art)];
      return [wahl('σ_grenz', order.map((k) => o[k]), order.map((k) => why[k]), p.p)];
    },
    tipps: () => ['Der Index sagt die Beanspruchung: d Druck, b Biegung, t Torsion, a Abscherung.', 'F heisst Fliessen: Grenze für bleibende Verformung.', 'Biegung hält etwas mehr als R_e, Torsion und Abscherung weniger.'],
    loesung: (p) => [
      `${['Druck: Quetschgrenze σ_dF ≈ R_e.', 'Biegung: Biegefliessgrenze σ_bF ≈ 1,2 · R_e.', 'Torsion: Torsionsfliessgrenze τ_tF ≈ 0,7 · R_e.', 'Abscherung: Scherfliessgrenze τ_aF ≈ 0,6 · R_e.'][p.art]}`,
      'Dann σ_zul = σ_grenz : ν (bzw. τ_zul = τ_grenz : ν).',
    ],
    loesungsbild: (p) => B.beanspruchung((['druck', 'biege', 'torsion', 'abscher'] as const)[p.art]),
  }),

  task({
    id: 'b24', karte: 'zul', stufe: 1, familie: 'begruenden', src: 'nach Tabellenbuch S. 42',
    title: 'Welche Sicherheitszahl?',
    gen: () => ({ fall: pick([0, 1, 2, 3]), p: pos() }),
    text: (p) => `Statische Belastung: Welche Sicherheitszahl ν ist der Richtwert für ${['einen zähen Werkstoff (Stahl) beim Spannungsnachweis', 'einen zähen Werkstoff (Stahl) bei der Vordimensionierung', 'einen spröden Werkstoff (Gusseisen) beim Spannungsnachweis', 'einen spröden Werkstoff (Gusseisen) bei der Vordimensionierung'][p.fall]}?`,
    asks: (p) => {
      const o = ['ν = 1,5', 'ν = 1,7', 'ν = 2,0', 'ν = 2,1'];
      const why = ['1,5 gilt für zähe Werkstoffe beim Spannungsnachweis.', '1,7 gilt für zähe Werkstoffe bei der Vordimensionierung.', '2,0 gilt für spröde Werkstoffe beim Spannungsnachweis.', '2,1 gilt für spröde Werkstoffe bei der Vordimensionierung.'];
      const order = [p.fall, ...[0, 1, 2, 3].filter((k) => k !== p.fall)];
      return [wahl('ν', order.map((k) => o[k]), order.map((k) => why[k]), p.p)];
    },
    tipps: () => ['Zäh: gegen Fliessen. Spröde: gegen Bruch, darum höher.', 'Vordimensionierung: Die Dicke ist noch offen, darum etwas mehr Sicherheit.', 'Zäh 1,5 / 1,7 · spröde 2,0 / 2,1.'],
    loesung: (p) => [
      `${['ν = 1,5', 'ν = 1,7', 'ν = 2,0', 'ν = 2,1'][p.fall]}.`,
      'Richtwerte (Tabellenbuch): zäh gegen Fliessen 1,5 (Nachweis), 1,7 (Vordimensionierung). Spröde gegen Bruch 2,0 (Nachweis), 2,1 (Vordimensionierung).',
    ],
  }),
];

