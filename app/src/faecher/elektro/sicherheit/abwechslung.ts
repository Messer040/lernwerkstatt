// Abwechslung Runde 2 (22.12.2026): Zonen im Tabellenbuch lesen, Fehlerstromkreis selbst skizzieren, Sicherung und Querschnitt, Prüfliste.
// Tabellenbuch Metall (Ausgabe 2022) S. 465 (Wirkung von Wechselstrom, Sicherungen, Querschnitte), Fachkunde Metall S. 503–506.
// Nachgerechnet in tests/abwechslung2-a02-leistung-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, v as le } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { sicherung } from './bilder';
import { fehlerkreis, zone, ZONEN, zonen } from './bilder-abwechslung';

const EIGEN = 'Eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- si31: Strom und Dauer, Zone aus dem Tabellenbuch ----------
const FOLGE: Record<string, string> = {
  'AC-1': 'normalerweise nichts zu spüren', 'AC-2': 'normalerweise keine schädliche Wirkung', 'AC-3': 'Muskelkrämpfe und Atemnot, meist kein bleibender Schaden',
  'AC-4.1': 'Herzkammerflimmern bei etwa 5 von 100', 'AC-4.2': 'Herzkammerflimmern bei bis zu 50 von 100', 'AC-4.3': 'Herzkammerflimmern bei mehr als 50 von 100', 'AC-4': 'Herzstillstand, Atemstillstand, Verbrennungen',
};
/** I in mA folgt aus U und R; t1 ohne FI, t2 mit FI in ms. */
type P31 = { U: number; R: number; t1: number; t2: number; o: number[][] };
const F31 = [{ U: 230, R: 2300, t1: 1000, t2: 200 }, { U: 230, R: 1150, t1: 1000, t2: 100 }, { U: 115, R: 1150, t1: 1000, t2: 200 }, { U: 230, R: 4600, t1: 500, t2: 50 }];
const strom31 = (p: { U: number; R: number }) => (p.U / p.R) * 1000;
const SI31: Task = task<P31>({
  id: 'si31', karte: 'mensch', stufe: 2, familie: 'waswaere', title: 'Der Strom ist gleich, die Zeit nicht', src: `${EIGEN}, Zonen nach Tabellenbuch Metall, S. 465`,
  gen: erst<P31>({ ...F31[0], o: ord(4, 4, 3) }, () => ({ ...pick(F31), o: ord(4, 4, 3) })),
  text: (p) => `Ein Gerät hat Körperschluss, der Schutzleiter fehlt. Jemand berührt das Gehäuse. Am ganzen Stromweg durch den Menschen und seine Schuhe liegen ${sp(p.U + ' V')} Wechselspannung (50 Hz), der Widerstand ist zusammen ${fmt(p.R)} Ω. Fall 1: Es gibt keinen FI-Schutzschalter, der Strom fliesst ${p.t1} ms. Fall 2: Ein FI-Schutzschalter schaltet nach ${fmt(p.t2 / 1000)} s ab. Nimm das Diagramm «Wirkung von Wechselstrom» im Tabellenbuch (Schutzmassnahmen). a) Wie gross ist der Körperstrom? b) In welcher Zone liegt Fall 1? c) In welcher Zone liegt Fall 2? d) Was macht der FI-Schutzschalter also?`,
  asks: (p) => {
    const I = strom31(p), z1 = zone(I, p.t1), z2 = zone(I, p.t2);
    const wz = (k: string, o: number[], r: number, t: number) => W(k, o, ZONEN[r], ZONEN.map((z, i) => ({ z, i })).filter((x) => x.i !== r).sort((a, b) => Math.abs(a.i - r) - Math.abs(b.i - r)).slice(0, 3)
      .map(({ z, i }) => [z, `Suche den Schnittpunkt von ${fmt(I)} mA und ${t} ms. ${z} liegt weiter ${i < r ? 'links (kleinerer Strom)' : 'rechts (grösserer Strom)'}.`] as [string, string]));
    return [
      { k: 'a) I_K', unit: 'mA', v: I },
      wz('b) Zone Fall 1', p.o[0], z1, p.t1),
      wz('c) Zone Fall 2', p.o[1], z2, p.t2),
      W('d) Der FI-Schutzschalter …', p.o[2], 'macht die Zeit kürzer, nicht den Strom kleiner', [
        ['macht den Strom kleiner, nicht die Zeit kürzer', 'Der Strom hängt nur von Spannung und Widerstand ab. Er ist in beiden Fällen gleich.'],
        ['macht die Spannung kleiner, nicht die Zeit kürzer', 'Bis zum Abschalten liegt die volle Spannung an. Der FI schaltet nur schnell ab.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.U / p.R, msg: 'Das ist der Strom in A. Mal 1000 gibt mA.' },
    { ask: 0, v: (p.R / p.U), msg: 'Umgekehrt: I = U : R.' },
  ],
  tipps: () => ['I = U : R, dann in mA umrechnen.', 'Im Diagramm: Strom unten suchen, Dauer links suchen. Achtung: Beide Achsen sind nicht gleichmässig geteilt.', 'Am Schnittpunkt schauen, zwischen welchen Linien er liegt. Dann die Bedeutung rechts in der Tabelle lesen.'],
  loesung: (p) => { const I = strom31(p), a = ZONEN[zone(I, p.t1)], b = ZONEN[zone(I, p.t2)]; return [
    `Formel ohne Zahlen: ${eq(`${st('I_K')} = ${sp('U')} : R`)}`,
    `a) ${eq(`I_K = ${p.U} V : ${fmt(p.R)} Ω = ${fmt(I / 1000, 3)} A = <b>${fmt(I)} mA</b>`)}`,
    `b) ${fmt(I)} mA und ${p.t1} ms: <b>Zone ${a}</b>, ${FOLGE[a]}.`,
    `c) ${fmt(I)} mA und ${p.t2} ms: <b>Zone ${b}</b>, ${FOLGE[b]}.`,
    'd) Der Strom ist beide Male gleich. Der FI-Schutzschalter <b>verkürzt nur die Zeit</b>. Genau das kann Leben retten.',
    '<b>Warnung:</b> Auch mit FI-Schutzschalter spürt man den Schlag. Man kann stürzen oder sich verletzen. Nie ausprobieren.',
  ]; },
  loesungsbild: (p) => { const I = strom31(p); return zonen([{ I, t: p.t1, n: 'Fall 1' }, { I, t: p.t2, n: 'Fall 2' }]); },
});

// ---------- si32: Fehlerstromkreis selbst skizzieren ----------
type P32 = { RS: number; schuh: string; o: number[][] };
const w32 = (p: P32) => { const R = 1000 + p.RS, I = 230 / R; return { R, I, UB: I * 1000 }; };
const S32 = [{ RS: 3600, schuh: 'Arbeitsschuhe auf feuchtem Beton' }, { RS: 1300, schuh: 'nasse Turnschuhe auf nassem Boden' }, { RS: 7400, schuh: 'trockene Arbeitsschuhe auf Beton' }, { RS: 2200, schuh: 'nasse Arbeitsschuhe auf Beton' }];
const SI32: Task = task<P32>({
  id: 'si32', karte: 'mensch', stufe: 3, familie: 'kette', title: 'Fehlerstromkreis selbst zeichnen', src: `${EIGEN}, Situation und Grenzwert nach Fachkunde Metall, S. 503`,
  gen: erst<P32>({ ...S32[1], o: ord(3) }, () => ({ ...pick(S32), o: ord(3) })),
  text: (p) => `<b>Warnung:</b> Nur auf dem Papier rechnen, nie ausprobieren. Eine alte Tischbohrmaschine hat Körperschluss: Der Aussenleiter (${sp('230 V')} gegen Erde) berührt das Metallgehäuse. Der Schutzleiter ist abgerissen, es gibt keinen FI-Schutzschalter. Eine Person berührt das Gehäuse und trägt ${p.schuh}. Annahmen: Körper R_K = 1000 Ω, Schuhe und Boden zusammen R_S = ${fmt(p.RS)} Ω, alle anderen Widerstände sind vernachlässigbar. Zeichne zuerst den Fehlerstromkreis: Quelle, Gehäuse, Körper, Schuhe, Erde und zurück. a) Wie gross ist der ganze Widerstand? b) Wie gross ist der Körperstrom? c) Welche Berührungsspannung liegt am Körper selbst? d) Wie beurteilst du das? e) Mit der anderen Hand hält die Person jetzt eine Wasserleitung (geerdet). Dieser Weg umgeht die Schuhe. Welcher Strom fliesst über diesen Weg durch den Körper (wieder R_K = 1000 Ω)?`,
  asks: (p) => { const w = w32(p), gef = w.I > 0.05; return [
    { k: 'a) R_ges', unit: 'Ω', v: w.R },
    { k: 'b) I_K', unit: 'mA', v: w.I * 1000, d: 1 },
    { k: 'c) U_B', unit: 'V', v: w.UB, d: 1 },
    gef ? W('d) Beurteilung', p.o[0], 'Lebensgefahr: Der Strom liegt über 50 mA', [
      ['Lebensgefahr: Der Strom liegt über 500 mA', 'Der Strom liegt nicht so hoch. Lebensgefährlich ist es schon ab 50 mA.'],
      ['Keine Gefahr: Der Strom liegt unter 50 mA', `Vergleiche genau: ${fmt(w.I * 1000, 1)} mA.`],
    ]) : W('d) Beurteilung', p.o[0], 'Unter 50 mA, aber Krämpfe sind möglich', [
      ['Unter 50 mA, der Strom ist nicht spürbar', 'Spürbar ist Strom schon ab etwa 0,5 mA. Ab 10 mA können die Muskeln verkrampfen.'],
      ['Über 50 mA, es besteht Lebensgefahr', `Vergleiche genau: ${fmt(w.I * 1000, 1)} mA.`],
    ]),
    { k: 'e) I mit Wasserleitung', unit: 'mA', v: 230 },
  ]; },
  fehler: (p) => { const w = w32(p); return [
    { ask: 0, v: (1000 * p.RS) / w.R, msg: 'Der Strom muss zuerst durch den Körper und dann durch die Schuhe. Das ist eine Reihenschaltung.' },
    { ask: 1, v: 230, msg: 'So viel wäre es ohne Schuhe. R_S liegt in Reihe dazu.' },
    { ask: 1, v: w.I, msg: 'Das ist der Strom in A. Gefragt sind mA.' },
    { ask: 2, v: 230 - w.UB, msg: 'Das ist die Spannung an den Schuhen. Am Körper liegt U_B = I_K · R_K.' },
    { ask: 4, v: w.I * 1000, msg: 'Die Wasserleitung ist geerdet. Auf diesem Weg spielen die Schuhe keine Rolle mehr.' },
  ]; },
  tipps: () => ['Körper und Schuhe liegen im gleichen Stromkreis hintereinander.', 'R_ges = R_K + R_S. I_K = U : R_ges. U_B = I_K · R_K.', 'Grenzwert nach Fachkunde: über 50 mA lebensgefährlich. Bei e) bleibt nur R_K.'],
  loesung: (p) => { const w = w32(p), gef = w.I > 0.05; return [
    `Formel ohne Zahlen: ${eq(`${st('I_K')} = ${sp('U')} : (R_K + R_S)`)} und ${eq(`${sp('U_B')} = ${st('I_K')} · R_K`)}`,
    `a) ${eq(`R_ges = 1000 Ω + ${fmt(p.RS)} Ω = <b>${fmt(w.R)} Ω</b>`)}`,
    `b) ${eq(`I_K = 230 V : ${fmt(w.R)} Ω = ${fmt(w.I, 4)} A = <b>${fmt(w.I * 1000, 1)} mA</b>`)}`,
    `c) ${eq(`U_B = ${fmt(w.I, 4)} A · 1000 Ω = <b>${fmt(w.UB, 1)} V</b>`)}. Der Rest liegt an Schuhen und Boden.`,
    `d) ${gef ? '<b>Lebensgefahr</b>, denn der Strom liegt über 50 mA.' : '<b>Unter 50 mA</b>, aber nicht harmlos: Muskelkrämpfe sind möglich. Vielleicht kann man nicht mehr loslassen.'}`,
    `e) ${eq('I = 230 V : 1000 Ω = 0,23 A = <b>230 mA</b>')}. Das ist weit über 50 mA. Darum sind Wasser-, Gas- und Heizungsleitungen in der Nähe so gefährlich.`,
    'Mit heilem Schutzleiter wäre das Gehäuse geerdet, und die Sicherung oder der FI-Schutzschalter würde abschalten.',
  ]; },
  loesungsbild: (p) => { const w = w32(p); return fehlerkreis({ U: '230 V', RK: '1000 Ω', RS: `${fmt(p.RS)} Ω`, I: `I_K = ${fmt(w.I * 1000, 1)} mA`, UB: `U_B = ${fmt(w.UB, 1)} V` }); },
});

// ---------- si33: Sicherung, Kennfarbe und Querschnitt aus dem Tabellenbuch ----------
/** Mindestquerschnitt in mm² nach Tabellenbuch S. 465: [2 belastete Adern, 3 belastete Adern] */
export const QUER: Record<number, { farbe: string; B1: [number, number]; B2: [number, number]; C: [number, number] }> = {
  16: { farbe: 'grau', B1: [1.5, 2.5], B2: [1.5, 2.5], C: [1.5, 1.5] },
  20: { farbe: 'blau', B1: [2.5, 2.5], B2: [2.5, 2.5], C: [2.5, 2.5] },
  25: { farbe: 'gelb', B1: [2.5, 4], B2: [4, 4], C: [2.5, 4] },
  35: { farbe: 'schwarz', B1: [6, 6], B2: [6, 10], C: [4, 6] },
  50: { farbe: 'weiss', B1: [10, 10], B2: [10, 16], C: [10, 10] },
};
const VERL = { B1: 'als Aderleitungen im Installationsrohr auf der Wand', B2: 'als mehradrige Leitung im Installationskanal', C: 'als mehradrige Leitung direkt auf der Wand' };
type P33 = { P: number; drei: boolean; v: keyof typeof VERL; L: number; g: string; o: number[][] };
const w33 = (p: P33) => { const I = (p.P * 1000) / (p.drei ? Math.sqrt(3) * 400 : 230), In = [16, 20, 25, 35, 50].find((x) => x >= I)!; return { I, In, A: QUER[In][p.v][p.drei ? 1 : 0] }; };
const SI33: Task = task<P33>({
  id: 'si33', karte: 'sicherung', stufe: 3, familie: 'kette', title: 'Vom Heizgerät zum Leitungsquerschnitt', src: `${EIGEN}, Tabelle nach Tabellenbuch Metall, S. 465`,
  gen: erst<P33>({ P: 15, drei: true, v: 'B1', L: 12, g: 'Härteofen', o: ord(4) }, () => { const drei = pick([true, false]); return { P: drei ? pick([10, 12, 15, 22, 30]) : pick([3.4, 4.2, 5, 7.2]), drei, v: pick(['B1', 'B2', 'C'] as const), L: pick([8, 12, 18]), g: drei ? pick(['Härteofen', 'Trockenofen']) : pick(['Wärmeschrank', 'Warmwasserbereiter']), o: ord(4) }; }),
  text: (p) => `Ein ${p.g} (nur Heizwiderstände) hat ${le('P = ' + fmt(p.P) + ' kW')} und kommt an ${p.drei ? `Drehstrom mit ${sp('400 V')}. Das sind 3 belastete Adern` : `Wechselstrom mit ${sp('230 V')}. Das sind 2 belastete Adern`}. Die Kupferleitung ist ${p.L} m lang und wird ${VERL[p.v]} verlegt. Nimm im Tabellenbuch die Tabellen «Leitungsschutzsicherungen und Leitungsquerschnitte» und «Verlegeart von Kabeln». a) Welcher Strom fliesst in jedem Leiter? b) Welche Sicherung ist die kleinste, die dauernd hält? Nimm die Nennströme ab 16 A. c) Welche Kennfarbe hat sie? d) Welchen Mindestquerschnitt verlangt die Tabelle?`,
  asks: (p) => { const w = w33(p); return [
    { k: 'a) I', unit: 'A', v: w.I },
    { k: 'b) I_n', unit: 'A', v: w.In, exakt: true, d: 0 },
    W('c) Kennfarbe', p.o[0], QUER[w.In].farbe, Object.entries(QUER).filter(([n]) => +n !== w.In).slice(0, 3).map(([n, q]) => [q.farbe, `${q.farbe} gehört zu ${n} A.`] as [string, string])),
    { k: 'd) A', unit: 'mm²', v: w.A, exakt: true, d: 1 },
  ]; },
  fehler: (p) => { const w = w33(p), q = QUER[w.In], and = q[p.v][p.drei ? 0 : 1], ns = [16, 20, 25, 35, 50], u = ns[ns.indexOf(w.In) - 1]; return [
    { ask: 0, v: p.drei ? (p.P * 1000) / 400 : (p.P * 1000) / 400, msg: p.drei ? 'Bei Drehstrom fehlt der Faktor √3: I = P : (√3 · U).' : 'Das Gerät liegt an 230 V, nicht an 400 V.' },
    ...(p.drei ? [{ ask: 0, v: (p.P * 1000) / 230, msg: 'Der Ofen liegt an Drehstrom 400 V: I = P : (√3 · U).' }] : []),
    ...(u ? [{ ask: 1, v: u, msg: 'Diese Sicherung ist kleiner als der Betriebsstrom. Sie löst nach einiger Zeit aus.' }] : []),
    ...(and !== w.A ? [{ ask: 3, v: and, msg: `Falsche Spalte: Hier sind es ${p.drei ? 3 : 2} belastete Adern.` }] : []),
  ]; },
  tipps: (p) => [p.drei ? 'Drehstrom mit Heizwiderständen: P = √3 · U · I. Umstellen nach I.' : 'Wechselstrom mit Heizwiderständen: P = U · I. Umstellen nach I.', 'Die Sicherung muss gleich gross oder grösser sein als der Strom. Nimm die nächste in der Tabelle.', 'Zuerst die Verlegeart (Buchstabe) suchen, dann die Zeile der Sicherung, dann die Spalte mit der Anzahl Adern.'],
  loesung: (p) => { const w = w33(p); return [
    `Formel ohne Zahlen: ${eq(p.drei ? `${st('I')} = P : (√3 · ${sp('U')})` : `${st('I')} = P : ${sp('U')}`)}`,
    `a) ${eq(`I = ${fmt(p.P * 1000, 0)} W : ${p.drei ? '(√3 · 400 V)' : '230 V'} = <b>${fmt(w.I)} A</b>`)}`,
    `b) Nächste Sicherung über ${fmt(w.I)} A: <b>${w.In} A</b>`,
    `c) Kennfarbe: <b>${QUER[w.In].farbe}</b>`,
    `d) Verlegeart ${p.v}, ${p.drei ? 3 : 2} belastete Adern, Zeile ${w.In} A: <b>${fmt(w.A)} mm²</b>`,
    `Die Länge von ${p.L} m braucht man hier nicht. Bei langen Leitungen prüft man zusätzlich den Spannungsabfall. Anschliessen darf nur die Elektrofachkraft.`,
  ]; },
  loesungsbild: (p) => sicherung({ In: w33(p).In, zeigeStrom: true, zeigeFarbe: true }),
});

// ---------- si34: Prüfliste der Werkstatt, Tabelle ----------
type P34 = { s: number[]; R: number; IF: number; o: number[][] };
/** Maschine, Schutzklasse, R_PE, Zustand, muss weg, Grund */
const ZEILE = (R: number): [string, string, string, string, boolean, string][] => [
  ['Ständerbohrm.', 'I', '0,12 Ω', 'gut', false, 'alles gut'],
  ['Handbohrm.', 'II', 'keiner', 'gut', false, 'SK II: zusätzlich isoliert'],
  ['Schleifbock', 'I', `${fmt(R)} Ω`, 'gut', true, 'R<sub>PE</sub> zu gross'],
  ['Kompressor', 'I', '0,15 Ω', 'Kabel geflickt', true, 'Flicken ist verboten'],
  ['Handlampe 24 V', 'III', 'keiner', 'gut', false, 'SK III: Kleinspannung'],
  ['Winkelschleifer', 'II', 'keiner', 'Gehäuseriss', true, 'Isolierung beschädigt'],
  ['Säulenpresse', 'I', '0,2 Ω', 'gut', false, 'alles gut'],
];
const SI34: Task = task<P34>({
  id: 'si34', karte: 'umgang', stufe: 2, familie: 'fehler', title: 'Prüfliste: Welche Maschinen müssen weg?', src: `${EIGEN}, Regeln nach Fachkunde Metall, S. 504–506`,
  gen: erst<P34>({ s: [0, 1, 2, 3, 4, 5], R: 2.4, IF: 25, o: ord(3, 3) }, () => ({ s: pick([[0, 1, 2, 3, 4, 5], [1, 2, 4, 6, 3], [5, 2, 1, 0, 6], [2, 1, 6, 0, 4], [3, 0, 1, 2, 5, 6]]), R: pick([1.8, 2.4, 2.8]), IF: pick([20, 25, 30]), o: ord(3, 3) })),
  text: (p) => `Du findest diese Prüfliste der Werkstatt. Vorgabe der Werkstatt: Der Schutzleiter darf höchstens 0,3 Ω haben. SK = Schutzklasse, R_PE = Widerstand des Schutzleiters.${tab(['Maschine', 'SK', 'R<sub>PE</sub>', 'Zustand'], p.s.map((i) => ZEILE(p.R)[i].slice(0, 4) as string[]))}a) Wie viele Maschinen müssen sofort ausser Betrieb? b) Die Handbohrmaschine hat keinen Schutzleiter. Warum ist das in Ordnung? c) Am Schleifbock entsteht ein Körperschluss. Über den Schutzleiter fliessen ${st(p.IF + ' A')}. Welche Berührungsspannung hat das Gehäuse gegen Erde? (Vereinfachtes Modell) d) Was machst du mit dem Schleifbock?`,
  asks: (p) => [
    { k: 'a) Anzahl ausser Betrieb', unit: '', v: p.s.filter((i) => ZEILE(p.R)[i][4]).length, exakt: true, d: 0 },
    W('b) Handbohrmaschine', p.o[0], 'Eine doppelte Isolierung schützt vor dem Berühren', [
      ['Eine kleine Spannung schützt vor zu grossem Strom', 'Das ist Schutzklasse III. Die Handbohrmaschine läuft mit 230 V.'],
      ['Eine eigene Sicherung schützt vor dem Berühren', 'Eine Sicherung schützt die Leitung, nicht den Menschen.'],
    ]),
    { k: 'c) U_B', unit: 'V', v: p.R * p.IF },
    W('d) Schleifbock', p.o[1], 'Ausschalten, sperren und der Elektrofachkraft melden', [
      ['Ausschalten und den Schutzleiter selbst neu anklemmen', 'Warnung: Reparieren darf nur eine Elektrofachkraft.'],
      ['Weiter benützen und beim nächsten Service melden', 'Ein Körperschluss kann jederzeit entstehen. Dann steht das Gehäuse unter Spannung.'],
    ]),
  ],
  fehler: (p) => { const n = p.s.filter((i) => ZEILE(p.R)[i][4]).length, ohne = p.s.filter((i) => ZEILE(p.R)[i][2] === 'keiner' || ZEILE(p.R)[i][4]).length; return [
    ...(ohne !== n ? [{ ask: 0, v: ohne, msg: 'Schutzklasse II und III brauchen keinen Schutzleiter. «Keiner» ist dort kein Fehler.' }] : []),
    ...(n > 1 ? [{ ask: 0, v: 1, msg: 'Prüfe jede Zeile doppelt: zuerst den Schutzleiter, dann Kabel und Gehäuse.' }] : []),
    { ask: 2, v: p.IF / p.R, msg: 'Malrechnen: U = R · I.' },
    { ask: 2, v: 0.3 * p.IF, msg: 'Das wäre der Wert mit 0,3 Ω. Der Schleifbock hat mehr.' },
  ]; },
  tipps: () => ['Lies zuerst die Schutzklasse. Nur Klasse I braucht einen Schutzleiter.', 'Drei Fragen pro Zeile: Schutzleiter gut (nur Klasse I)? Kabel heil? Gehäuse heil?', 'U_B = I_F · R_PE.'],
  loesung: (p) => { const zs = p.s.map((i) => ZEILE(p.R)[i]), U = p.R * p.IF; return [
    `Formel ohne Zahlen: ${eq(`${sp('U_B')} = ${st('I_F')} · R_PE`)}`,
    `a) <b>${zs.filter((z) => z[4]).length}</b> Maschine${zs.filter((z) => z[4]).length === 1 ? ' muss' : 'n müssen'} weg.${tab(['Maschine', 'Urteil', 'Grund'], zs.map((z) => [z[0], z[4] ? '<b>weg</b>' : 'gut', z[5]]))}`,
    'b) Schutzklasse II: Das Gehäuse und alle Metallteile sind <b>zusätzlich isoliert</b>. Bei einem Fehler kommt keine Spannung nach aussen.',
    `c) ${eq(`U_B = ${p.IF} A · ${fmt(p.R)} Ω = <b>${fmt(U)} V</b>`)}. ${U > 50 ? 'Das ist mehr als 50 V, also lebensgefährlich.' : 'Das ist unter 50 V, aber viel zu hoch für ein Gehäuse.'} Mit 0,12 Ω wären es nur ${fmt(p.IF * 0.12)} V.`,
    'd) <b>Ausschalten, gegen Einschalten sichern, melden.</b> Warnung: Reparieren darf nur die Elektrofachkraft.',
  ]; },
});

export const ABWECHSLUNG: Task[] = sauber([SI31, SI32, SI33, SI34]);
