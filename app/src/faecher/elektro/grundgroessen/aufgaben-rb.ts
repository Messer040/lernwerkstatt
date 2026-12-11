// Abgleich mit Rechenbuch Metall S. 136–138, 266, 293 und Fachkunde Metall S. 495–497 (P30, 11.12.2026): Aufgaben g35 bis g39.
// Die zwei Bücher schreiben verschieden: RB Δt und R_t, FK Δϑ und R_ϑ; ρ Kupfer RB 0,0178, FK 0,0179.
// Farben: Strom grün (m), Spannung und Länge blau (l), Ergebnis violett.
import { task, type Task } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { reihe } from '../reihenschaltung/bilder';
import * as B from './bilder';

const RB = 'nach Rechenbuch Metall, S. ';
const FK = 'nach Fachkunde Metall, S. ';

/** Eine Zeile der Versuchsreihe RB S. 266, Tabelle 1: zwei Werte gegeben, einer gesucht. */
interface Zeile { U: number; I: number; R: number; frage: 'U' | 'I' | 'R' }
/** Zahl mit Einheit wie im Buch: kleine Ströme in mA, grosse Widerstände in kΩ. */
const iTxt = (i: number) => (i < 0.1 ? `${fmt(i * 1000)} mA` : `${fmt(i)} A`);
const rTxt = (r: number) => (r >= 1000 ? `${fmt(r / 1000)} kΩ` : `${fmt(r)} Ω`);
const zelle = (z: Zeile): string[] => [z.frage === 'U' ? '?' : `${fmt(z.U)} V`, z.frage === 'I' ? '?' : iTxt(z.I), z.frage === 'R' ? '?' : rTxt(z.R)];
const wert = (z: Zeile) => (z.frage === 'U' ? z.U : z.frage === 'I' ? z.I : z.R);
const einheit = (z: Zeile) => (z.frage === 'U' ? 'V' : z.frage === 'I' ? 'A' : 'Ω');
/** Buchzeilen RB S. 266, Tabelle 1 (Zeilen 1, 3, 5 und 8). */
const BUCH_ZEILEN: Zeile[] = [
  { U: 30, I: 0.3, R: 100, frage: 'R' },
  { U: 48, I: 0.96, R: 50, frage: 'I' },
  { U: 1.5, I: 0.03, R: 50, frage: 'R' },
  { U: 24, I: 0.2, R: 120, frage: 'U' },
];
function zufallsZeilen(): Zeile[] {
  const z = (U: number, R: number, frage: Zeile['frage']): Zeile => ({ U, R, I: U / R, frage });
  return [
    z(...pick([[12, 40], [12, 60], [24, 80], [30, 40], [30, 60], [48, 120], [48, 80]] as [number, number][]), 'R'),
    z(...pick([[12, 20], [24, 40], [230, 46], [230, 100], [24, 120], [12, 48]] as [number, number][]), 'I'),
    z(pick([1.5, 3, 4.5, 9]), pick([50, 75, 150]), 'R'),
    z(pick([0.6, 1.2, 3.6, 4.8]), pick([1000, 2000, 4000]), 'U'),
  ];
}

/** Typische Ströme nach Fachkunde Metall S. 496, Tabelle 1. */
const VERBRAUCHER = [
  { name: 'ein elektronischer Messschieber', kurz: 'Messschieber', i: '0,1 A' },
  { name: 'eine Glühlampe', kurz: 'Glühlampe', i: '0,5 A' },
  { name: 'ein 10-kW-Motor an 400 V', kurz: 'Motor 10 kW', i: '18 A' },
  { name: 'ein Schweisstransformator', kurz: 'Schweisstrafo', i: '300 A' },
];
const STROEME = ['0,1 A', '0,5 A', '18 A', '300 A'];

/** Zahl mit 3 gültigen Ziffern, auch für kleine Ströme in A (0,016 statt 0,02). */
const g3 = (x: number) => (x === 0 ? '0' : fmt(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))))));

export const AUFGABEN_RB: Task[] = sauber([
  // ================= Stromkreis und Messgeräte (FK S. 495–496, Wiederholung 2) =================
  task({
    id: 'g35', karte: 'strom', stufe: 1, familie: 'bild', src: FK + '495–496, Wiederholung 2',
    title: 'Strommesser und Spannungsmesser einbauen',
    gen: () => ({ r: pick([1, 2] as const), o: ord(3, 3, 3) }),
    draw: (p) => B.messkreis({ reiheIst: p.r }),
    text: (p) => `Im Stromkreis sind zwei Messgeräte eingebaut. Gerät ${p.r} liegt in der Hinleitung, Gerät ${3 - p.r} liegt neben der Lampe. a) Welches Gerät ist Nr. ${p.r}? b) Wie muss ein Spannungsmesser geschaltet sein? c) Du schliesst aus Versehen einen Strommesser parallel zur Lampe an. Was passiert?`,
    asks: (p) => [
      W(`a) Gerät ${p.r}`, p.o[0], 'Strommesser (A)', [
        ['Spannungsmesser (V)', 'Ein Spannungsmesser misst zwischen zwei Punkten. Er liegt parallel, nicht in der Leitung.'],
        ['Widerstandsmesser (Ω)', 'Einen Widerstand misst man ohne Spannung, nicht im laufenden Stromkreis.'],
      ]),
      W('b) Spannungsmesser', p.o[1], 'parallel zum Verbraucher', [
        ['in Reihe zum Verbraucher', 'In Reihe misst man den Strom. Die Spannung ist der Unterschied zwischen zwei Punkten.'],
        ['in Reihe zur Spannungsquelle', 'Auch das ist eine Reihenschaltung. Der Spannungsmesser gehört parallel zur Quelle oder zum Verbraucher.'],
      ]),
      W('c) Folge', p.o[2], 'Kurzschluss: Der Strom fliesst durchs Messgerät', [
        ['Nichts: Das Messgerät zeigt die Spannung an', 'Ein Strommesser hat fast keinen Widerstand. Parallel zur Lampe überbrückt er sie.'],
        ['Unterbruch: Der Strom fliesst nirgends mehr', 'Unterbruch gibt es, wenn ein Spannungsmesser in der Leitung sitzt. Der Strommesser leitet sehr gut.'],
      ]),
    ],
    tipps: () => [
      'Der Strom muss durch den Strommesser hindurchfliessen.',
      'Ein Spannungsmesser misst den Unterschied zwischen zwei Punkten im Stromkreis.',
      'Ein Strommesser hat einen sehr kleinen Widerstand, ein Spannungsmesser einen sehr grossen.',
    ],
    loesung: (p) => [
      `a) Gerät ${p.r} liegt in der Leitung. Der ganze Strom fliesst durch: Strommesser (A). Gerät ${3 - p.r} ist der Spannungsmesser (V).`,
      'b) Strommessgeräte in Reihe zum Verbraucher, Spannungsmessgeräte parallel zum Verbraucher oder zur Spannungsquelle.',
      'c) Der Strommesser hat fast keinen Widerstand. Parallel zur Lampe gibt das einen Kurzschluss: Die Lampe geht aus, der Strom wird sehr gross, die Sicherung im Messgerät brennt durch.',
      'Merke: Ein Stromkreis hat mindestens Erzeuger, Verbraucher, Hin- und Rückleitung. Strom fliesst nur, wenn er geschlossen ist.',
    ],
    loesungsbild: (p) => B.messkreis({ reiheIst: p.r, zeige: true }),
  }),

  // ================= Versuchsreihe Ohmsches Gesetz (RB S. 266, Nr. 3) =================
  task({
    id: 'g36', karte: 'ohm', stufe: 2, familie: 'rechnen', src: RB + '266, Simulationsaufgabe 3',
    title: 'Versuchsreihe: fehlende Werte ergänzen',
    gen: erst({ z: BUCH_ZEILEN }, () => ({ z: zufallsZeilen() })),
    draw: (p) => B.versuchsTabelle(['Spannung U', 'Strom I', 'Widerstand R'], p.z.map(zelle)),
    text: () => 'Bei einer Versuchsreihe fehlt in jeder Zeile ein Wert. Berechne die fehlenden Werte. Achtung: 1 kΩ = 1000 Ω, 1 mA = 0,001 A. Gib Ströme in A ein.',
    asks: (p) => p.z.map((z, i) => ({ k: `Zeile ${i + 1}: ${z.frage}`, unit: einheit(z), v: wert(z) })),
    fehler: (p) => p.z.flatMap((z, i) => {
      if (z.frage === 'R') return [{ ask: i, v: z.I / z.U, msg: 'Umgekehrt geteilt. R = U : I.' }, ...(z.I < 0.1 ? [{ ask: i, v: z.U / (z.I * 1000), msg: 'Rechne mA zuerst in A um: 1 mA = 0,001 A.' }] : [])];
      if (z.frage === 'I') return [{ ask: i, v: z.U * z.R, msg: 'Geteilt, nicht mal: I = U : R.' }];
      return [{ ask: i, v: z.U / z.R / z.R, msg: 'Mal, nicht geteilt: U = R · I.' }, ...(z.R >= 1000 ? [{ ask: i, v: z.U / 1000, msg: 'Rechne kΩ in Ω um: 1 kΩ = 1000 Ω.' }] : [])];
    }),
    tipps: () => ['Pro Zeile: Welche zwei Werte sind bekannt?', 'Alles zuerst in V, A und Ω umrechnen.', 'I = U : R, U = R · I, R = U : I'],
    loesung: (p) => p.z.map((z, i) => {
      const n = `Zeile ${i + 1}: `;
      if (z.frage === 'R') return n + eq(`R = ${l('U')} : ${m('I')} = ${fmt(z.U)} V : ${g3(z.I)} A = ${fmt(z.R)} Ω`);
      if (z.frage === 'I') return n + eq(`${m('I')} = ${l('U')} : R = ${fmt(z.U)} V : ${fmt(z.R)} Ω = ${m(g3(z.I) + ' A')}`);
      return n + eq(`${l('U')} = R · ${m('I')} = ${fmt(z.R)} Ω · ${g3(z.I)} A = ${l(fmt(z.U) + ' V')}`);
    }),
  }),

  // ================= Heizleiter-Schaubild (RB S. 137, Nr. 3) =================
  task({
    id: 'g37', karte: 'widerstand', stufe: 2, familie: 'bild', src: RB + '137, Aufgabe 3',
    title: 'Heizleiter: Querschnitt aus dem Schaubild',
    gen: erst({ k: 0.6, L: 4.5 }, () => ({ k: pick([0.4, 0.5, 0.6]), L: pick([2, 3, 4, 5]) })),
    draw: (p) => B.rlSchaubild(p.k),
    text: (p) => `Das Schaubild zeigt den Widerstand eines Heizleiters aus CrAl20 5 über seiner Länge. ρ = 1,37 Ω · mm²/m. a) Lies den Widerstand R bei ${l('l = ' + fmt(p.L) + ' m')} ab. b) Wie gross ist die Querschnittsfläche A des Drahtes?`,
    asks: (p) => [{ k: 'a) R', unit: 'Ω', v: p.k * p.L, tol: 0.04 }, { k: 'b) A', unit: 'mm²', v: 1.37 / p.k, tol: 0.04 }],
    fehler: (p) => [
      { ask: 1, v: p.k / 1.37, msg: 'Falsch umgestellt. Aus R = ρ · l : A folgt A = ρ · l : R.' },
      { ask: 1, v: 1.37 * p.k * p.L * p.L, msg: 'A = ρ · l : R. Geteilt durch R, nicht mal R.' },
    ],
    tipps: () => ['Geh bei der gesuchten Länge senkrecht hoch bis zur Linie, dann waagrecht nach links.', 'R = ρ · l : A nach A umstellen.', 'A = ρ · l : R. Jeder Punkt der Geraden gibt das gleiche A.'],
    loesung: (p) => [
      `a) Bei ${fmt(p.L)} m liest du ${eq(`R = ${fmt(p.k * p.L)} Ω`)} ab.`,
      `b) ${eq(`A = ρ · ${l('l')} : R = 1,37 Ω · mm²/m · ${fmt(p.L)} m : ${fmt(p.k * p.L)} Ω = ${fmt(1.37 / p.k)} mm²`)}`,
      'Kontrolle: Die Gerade geht durch null. Doppelte Länge gibt doppelten Widerstand. Darum gibt jeder Punkt das gleiche A.',
    ],
    loesungsbild: (p) => B.rlSchaubild(p.k, { punkt: p.L }),
  }),

  // ================= Relais falsch angeschlossen (RB S. 293, Nr. 2) =================
  task({
    id: 'g38', karte: 'ohm', stufe: 2, familie: 'waswaere', src: RB + '293, Vertiefung 2',
    title: 'Relais an der falschen Spannung',
    gen: erst({ U: 6, I: 50, F: 24, o: ord(3) }, () => ({ ...pick([{ U: 6, I: 50 }, { U: 12, I: 40 }, { U: 5, I: 72 }, { U: 12, I: 25 }]), F: pick([24, 48]), o: ord(3) })),
    draw: (p) => reihe([{ name: 'K1', typ: 'spule', wert: `${p.U} V / ${p.I} mA` }], { U: `U = ${p.F} V`, I: 'I = ?', titel: 'Relaisspule am Netzgerät', gross: true }),
    text: (p) => `Auf einem Relais steht ${p.U} V / ${p.I} mA. a) Berechne den Widerstand R der Spule. b) Die Spule wird irrtümlich an ${l(p.F + ' V')} angeschlossen. Welcher Strom ${m('I')} fliesst jetzt? c) Was passiert mit der Spule?`,
    asks: (p) => {
      const R = p.U / (p.I / 1000);
      return [
        { k: 'a) R', unit: 'Ω', v: R },
        { k: 'b) I', unit: 'mA', v: (p.F / R) * 1000 },
        W('c) Folge', p.o[0], 'Sie wird zu heiss und kann durchbrennen', [
          ['Sie zieht schwächer an, weil sie überlastet ist', 'Mehr Strom heisst stärkeres Magnetfeld. Das Problem ist die Wärme.'],
          ['Nichts, der Widerstand begrenzt den Strom', 'Der Widerstand bleibt gleich. Bei mehr Spannung fliesst darum mehr Strom.'],
        ]),
      ];
    },
    fehler: (p) => {
      const R = p.U / (p.I / 1000);
      return [
        { ask: 0, v: p.U / p.I, msg: 'Rechne mA zuerst in A um: 1 mA = 0,001 A.' },
        { ask: 1, v: p.I, msg: 'Der Widerstand bleibt gleich, nicht der Strom. Rechne I = U : R mit der neuen Spannung.' },
        { ask: 1, v: p.F / R, msg: 'Das sind A. Gefragt sind mA: mal 1000.' },
      ];
    },
    tipps: () => ['Der Widerstand der Spule ändert sich nicht.', 'R = U : I mit den Nennwerten, Strom in A.', `Dann I = U : R mit der falschen Spannung. Wie oft grösser ist die Spannung?`],
    loesung: (p) => {
      const R = p.U / (p.I / 1000), I = (p.F / R) * 1000;
      return [
        `a) ${eq(`R = ${l('U')} : ${m('I')} = ${p.U} V : ${g3(p.I / 1000)} A = ${fmt(R)} Ω`)}`,
        `b) ${eq(`${m('I')} = ${l('U')} : R = ${p.F} V : ${fmt(R)} Ω = ${m(fmt(I) + ' mA')}`)}. Das ist ${fmt(p.F / p.U)}-mal so viel wie der Nennstrom.`,
        'c) Der Strom ist viel zu gross. Die Spule wird heiss, die Isolation des Drahts schmilzt, das Relais brennt durch.',
      ];
    },
  }),

  // ================= Schätzen: typische Stromstärken (FK S. 496, Tabelle 1) =================
  task({
    id: 'g39', karte: 'strom', stufe: 1, familie: 'schaetzen', src: FK + '496, Tabelle 1 · Kreativ · Schätzen',
    title: 'Schätzen: Welcher Strom passt?',
    gen: () => ({ v: pick([0, 1, 2, 3]) }),
    draw: (p) => B.kreis({ last: VERBRAUCHER[p.v].kurz, titel: 'Verbraucher im Stromkreis' }),
    text: (p) => `Welcher Strom fliesst ungefähr durch ${VERBRAUCHER[p.v].name}?`,
    asks: (p) => [{
      kind: 'choice', k: 'Strom', opts: STROEME, a: p.v,
      why: STROEME.map((_, i) => (i === p.v ? undefined : `${STROEME[i]} passt zu: ${VERBRAUCHER[i].kurz}.`)),
    }],
    tipps: () => ['Je mehr Leistung ein Gerät braucht, desto mehr Strom zieht es.', 'Batteriegeräte brauchen sehr wenig, Maschinen viel.', 'Beim Schweissen braucht der Lichtbogen sehr viel Strom.'],
    loesung: (p) => [
      `${VERBRAUCHER[p.v].kurz}: etwa ${m(VERBRAUCHER[p.v].i)}.`,
      'Reihe nach Fachkunde Metall: Messschieber 0,1 A, Glühlampe 0,5 A, 10-kW-Motor 18 A, Schweisstransformator 300 A, Lichtbogenofen 150 000 A.',
      'Merke: Schon ab 50 mA ist Strom durch den Körper lebensgefährlich.',
    ],
  }),
]);
