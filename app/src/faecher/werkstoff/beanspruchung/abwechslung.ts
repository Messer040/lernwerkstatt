// Abwechslung Runde 2 (22.12.2026): selbst skizzieren und Beanspruchung erkennen, Messreihe, Dauerfestigkeit und β_k aus dem Tabellenbuch.
// Basis: Tabellenbuch Metall S. 41 (Belastungsfälle), 42 (σ_bF, ν), 48 (dynamische Festigkeitswerte, ν_D), 49 (β_k), 139 (R_e). Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { belastungsfall } from './bilder';
import * as A from './bilder-abwechslung';

const FOZ = 'Formel ohne Zahlen: ';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- b25: Wandausleger selbst skizzieren ----------
const B25: Task = task<{ oben: boolean; o: number[][] }>({
  id: 'b25', karte: 'arten', stufe: 2, familie: 'kette', title: 'Wandausleger: Was zieht, was drückt?', src: 'eigene Aufgabe',
  gen: erst({ oben: true, o: ord(4, 4, 4, 4, 4) }, () => ({ oben: pick([true, false]), o: ord(4, 4, 4, 4, 4) })),
  text: (p) => `Mach zuerst eine Skizze. Ein waagrechter Träger ist links mit einem Bolzen gelenkig an der Wand befestigt. An seinem rechten Ende hängt eine Last F. Genau dort ist auch eine schräge Stange gelenkig angeschlossen. Sie geht schräg nach links ${p.oben ? 'oben' : 'unten'} zur Wand und ist dort auch gelenkig befestigt. Eigengewicht vernachlässigen. a) Wie wird die schräge Stange beansprucht? b) Wie wird der waagrechte Träger beansprucht? c) Wie wird der Bolzen in der Wandgabel hauptsächlich beansprucht? d) Welches Teil kann knicken? e) Die Last wandert in die Mitte des Trägers. Was kommt im Träger dazu?`,
  asks: (p) => {
    const zug = 'Zug', druck = 'Druck', stange = p.oben ? zug : druck, traeger = p.oben ? druck : zug;
    const nichtStange = p.oben ? 'Denk dir die Stange durch ein Seil ersetzt: Es würde halten. Also zieht die Last an der Stange.' : 'Denk dir die Stange durch ein Seil ersetzt: Es würde schlaff. Die Stange stützt von unten, sie wird gedrückt.';
    const nichtTraeger = p.oben ? 'Die schräge Stange zieht das rechte Ende zur Wand. Der Träger stemmt sich dagegen.' : 'Die Strebe schiebt das rechte Ende von der Wand weg. Der Träger hält es zurück.';
    return [
      W('a) schräge Stange', p.o[0], stange, [[p.oben ? druck : zug, nichtStange], ['Biegung', 'An der Stange greifen nur an den zwei Gelenken Kräfte an. Dazwischen drückt nichts quer.'], ['Torsion', 'Kein Moment dreht die Stange um ihre Längsachse.']]),
      W('b) waagrechter Träger', p.o[1], traeger, [[p.oben ? zug : druck, nichtTraeger], ['Biegung', 'Die Last hängt genau am Gelenk. Zwischen den Gelenken wirkt keine Kraft quer zum Träger.'], ['Torsion', 'Kein Moment dreht den Träger um seine Längsachse.']]),
      W('c) Bolzen', p.o[2], 'Abscherung', [['Zug', 'Die Kraft wirkt quer zum Bolzen, nicht in Längsrichtung.'], ['Knickung', 'Knicken gibt es bei schlanken Teilen unter Druck in Längsrichtung.'], ['Torsion', 'Der Bolzen steht still in der Gabel. Er überträgt kein Drehmoment.']]),
      W('d) knicken kann', p.o[3], p.oben ? 'nur der Träger' : 'nur die Stange', [[p.oben ? 'nur die Stange' : 'nur der Träger', 'Dieses Teil wird gezogen. Ein gezogenes Teil wird gerade gestreckt.'], ['beide Teile', 'Nur eines der Teile wird gedrückt. Das andere wird gezogen.'], ['keines der Teile', 'Ein Teil wird in Längsrichtung gedrückt. Ist es schlank, kann es seitlich ausweichen.']]),
      W('e) dazu kommt', p.o[4], 'Biegung', [['Zug', 'Die Last wirkt jetzt quer zum Träger, zwischen zwei Gelenken. Er hängt durch.'], ['Torsion', 'Die Last liegt auf der Trägerachse. Sie verdreht nichts.'], ['Knickung', 'Knicken kommt von einer Kraft in Längsrichtung. Hier wirkt die Last quer.']]),
    ];
  },
  tipps: () => ['Ersetze ein Teil in Gedanken durch ein Seil. Hält das Seil: Zug. Wird es schlaff: Druck.', 'Hat ein Stab nur an den zwei Gelenken Kräfte, gibt es nur Zug oder Druck.', 'Nur gedrückte, schlanke Teile knicken. Eine Kraft quer zwischen zwei Stützen biegt.'],
  loesung: (p) => [
    `a) ${p.oben ? 'Die Last zieht die Stange in die Länge: <b>Zug</b>. Ein Seil würde hier auch halten.' : 'Die Stange stützt von unten: <b>Druck</b>. Ein Seil würde hier schlaff.'}`,
    `b) ${p.oben ? 'Die Stange zieht das Ende auch zur Wand. Der Träger stemmt sich dagegen: <b>Druck</b>.' : 'Die Strebe schiebt das Ende von der Wand weg. Der Träger hält zurück: <b>Zug</b>.'}`,
    'c) Die Kraft wirkt quer zum Bolzen: <b>Abscherung</b> (in der Gabel zweischnittig). Dazu kommt Flächenpressung an den Laschen.',
    `d) Nur gedrückte, schlanke Teile knicken: <b>${p.oben ? 'nur der Träger' : 'nur die Stange'}</b>.`,
    'e) Die Last wirkt jetzt quer zwischen zwei Gelenken: Es kommt <b>Biegung</b> dazu.',
    'Merke: Wechselt die Stange von oben nach unten, tauschen Zug und Druck die Plätze.',
  ],
  loesungsbild: (p) => A.ausleger(p.oben),
});

// ---------- b26: Handkurbel selbst skizzieren, Momente ----------
type P26 = { F: number; R: number; g: number; o: number[][] };
const B26: Task = task<P26>({
  id: 'b26', karte: 'arten', stufe: 3, familie: 'kette', title: 'Handkurbel: Welle, Arm und Griff', src: 'eigene Aufgabe',
  gen: erst<P26>({ F: 150, R: 250, g: 100, o: ord(4, 4) }, () => ({ F: pick([100, 120, 150, 180, 200]), R: pick([180, 200, 250, 300]), g: pick([80, 90, 100, 120]), o: ord(4, 4) })),
  text: (p) => `Mach zuerst eine Skizze in zwei Ansichten: in Achsrichtung und von oben. Eine waagrechte Welle ragt aus ihrem Lager. Auf dem Wellenende sitzt ein Kurbelarm, rechtwinklig zur Welle. Er steht gerade waagrecht. Der Abstand von der Wellenachse zur Griffachse ist ${l(`${p.R} mm`)}. Am Armende steht ein ${l(`${p.g} mm`)} langer Griff ab, parallel zur Welle und vom Lager weg. Deine Hand drückt in der Mitte des Griffs mit ${f(`${p.F} N`)} senkrecht nach unten. a) Wie wird der Griff am Ansatz hauptsächlich beansprucht? b) Wie wird die Welle zwischen Lager und Arm hauptsächlich beansprucht? c) Wie gross ist das Torsionsmoment in der Welle? d) Wie gross ist das Biegemoment am Ansatz des Griffs?`,
  asks: (p) => [
    W('a) Griff', p.o[0], 'Biegung', [['Torsion', 'Die Kraft geht durch die Griffachse. Sie verdreht den Griff nicht.'], ['Zug', 'Zug würde in Längsrichtung des Griffs wirken. Deine Hand drückt quer.'], ['Druck', 'Druck würde in Längsrichtung des Griffs wirken. Deine Hand drückt quer.']]),
    W('b) Welle', p.o[1], 'Torsion und Biegung', [['Torsion und Zug', 'In Längsrichtung der Welle wirkt keine Kraft. Die Hand drückt nach unten.'], ['Druck und Biegung', 'In Längsrichtung der Welle wirkt keine Kraft. Und der Kurbelarm dreht die Welle.'], ['Zug und Abscherung', 'In Längsrichtung der Welle wirkt keine Kraft. Und der Kurbelarm dreht die Welle.']]),
    { k: 'c) M_t Welle', unit: 'N·m', v: (p.F * p.R) / 1000, d: 1 },
    { k: 'd) M_b Griff', unit: 'N·m', v: (p.F * p.g) / 2000, d: 1 },
  ],
  fehler: (p) => [
    { ask: 2, v: p.F * p.R, msg: 'Das sind N·mm. Für N·m den Abstand in m einsetzen.' },
    { ask: 2, v: (p.F * (p.R + p.g / 2)) / 1000, msg: 'Der Griff liegt parallel zur Welle. Seine Länge ändert den Hebelarm zur Wellenachse nicht.' },
    { ask: 3, v: (p.F * p.g) / 1000, msg: 'Die Hand drückt in der Mitte des Griffs. Der Hebelarm ist nur die halbe Grifflänge.' },
    { ask: 3, v: (p.F * p.R) / 1000, msg: 'Das ist das Torsionsmoment der Welle. Für den Griff zählt der Abstand Hand – Armende.' },
    { ask: 3, v: (p.F * p.g) / 2, msg: 'Das sind N·mm. Für N·m durch 1000 teilen.' },
  ],
  tipps: () => ['In der Ansicht von oben siehst du, wie weit die Hand vom Arm weg drückt. In Achsrichtung siehst du den Hebelarm zur Welle.', 'Torsion: Moment um die Längsachse des Teils. Biegung: Kraft quer mit Abstand zur Einspannung.', 'M_t = F · Abstand Wellenachse – Griffachse. M_b = F · halbe Grifflänge.'],
  loesung: (p) => [
    `${FOZ}${eq(m('M_t') + ' = ' + f('F') + ' · ' + l('R'))} und ${eq(m('M_b') + ' = ' + f('F') + ' · ' + l('e'))} (R = Achsabstand, e = halbe Grifflänge)`,
    'a) Die Hand drückt quer zum Griff, mit Abstand zum Arm: <b>Biegung</b>.',
    'b) Der Arm dreht die Welle (Torsion). Zugleich drückt F das freie Wellenende nach unten (Biegung): <b>Torsion und Biegung</b>.',
    `c) ${eq(m('M_t') + ` = ${p.F} N · ${fmt(p.R / 1000, 2)} m = <b>${fmt((p.F * p.R) / 1000, 1)} N·m</b>`)}`,
    `d) ${eq(l('e') + ` = ${p.g} mm : 2 = ${p.g / 2} mm`)}, ${eq(m('M_b') + ` = ${p.F} N · ${fmt(p.g / 2000, 3)} m = <b>${fmt((p.F * p.g) / 2000, 1)} N·m</b>`)}`,
    'Merke: Die gleiche Kraft macht in jedem Teil etwas anderes. Entscheidend ist, wie die Kraft zur Achse des Teils liegt.',
  ],
  loesungsbild: (p) => A.kurbel({ R: `R = ${p.R} mm`, e: `e = ${p.g / 2} mm`, F: `F = ${p.F} N` }),
});

// ---------- b27: Messreihe Spannung über Zeit ----------
type P27 = { art: 'schwellend' | 'wechselnd'; so: number; dt: number; o: number[][] };
const N_GRENZ = 7e6;
const w27 = (p: P27) => {
  const su = p.art === 'schwellend' ? 0 : -p.so, mi = (p.so + su) / 2, r = [su, mi, p.so, mi];
  const s = Array.from({ length: 9 }, (_, i) => r[i % 4]), t = s.map((_, i) => i * p.dt), T = 4 * p.dt;
  return { su, mi, s, t, T, sa: (p.so - su) / 2, n: 60000 / T };
};
const B27: Task = task<P27>({
  id: 'b27', karte: 'belastung', stufe: 2, familie: 'rechnen', title: 'Messreihe: Spannung im Millisekunden-Takt', src: 'eigene Aufgabe, Begriffe nach Tabellenbuch S. 41, Lastwechsel S. 206',
  gen: erst<P27>({ art: 'schwellend', so: 120, dt: 10, o: ord(4) }, () => ({ art: pick(['schwellend', 'wechselnd'] as const), so: pick([60, 80, 90, 120, 140]), dt: pick([5, 10, 15, 20]), o: ord(4) })),
  text: (p) => {
    const w = w27(p);
    return `Ein Messstreifen klebt an einem Stahlteil einer laufenden Maschine. Er misst die Spannung (+ Zug, − Druck).${tab(['t in ms', 'σ in N/mm²'], w.t.map((t, i) => [String(t), fmt(w.s[i], 0).replace('-', '−')]))}So geht es immer weiter. Skizziere den Verlauf (t nach rechts, σ nach oben). a) Welcher Belastungsfall ist das? b) Oberspannung σ_o? c) Ausschlagspannung σ_a? d) Wie viele Lastwechsel macht das Teil in 1 Minute? e) Nach wie vielen Betriebsstunden sind 7 Millionen Lastwechsel erreicht?`;
  },
  asks: (p) => {
    const w = w27(p), s = p.art === 'schwellend';
    return [
      W('a) Belastungsfall', p.o[0], s ? 'II, schwellend' : 'III, wechselnd', [
        [s ? 'III, wechselnd' : 'II, schwellend', s ? 'Wechselnd heisst: gleich viel Zug wie Druck. Hier gibt es keine Druckspannung.' : 'Schwellend heisst: zwischen null und einem Höchstwert. Hier gibt es auch negative Werte.'],
        ['I, statisch', 'Statisch heisst: Die Spannung bleibt gleich. Hier ändert sie sich dauernd.'],
        ['I, schwellend', 'Fall I ist die ruhende Belastung. Sie kann nicht gleichzeitig schwellen.'],
      ]),
      { k: 'b) σ_o', unit: 'N/mm²', v: p.so, exakt: true, d: 0 },
      { k: 'c) σ_a', unit: 'N/mm²', v: w.sa, d: 0 },
      { k: 'd) Lastwechsel je Minute', unit: '1/min', v: w.n, d: 0 },
      { k: 'e) Zeit', unit: 'h', v: N_GRENZ / w.n / 60, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w27(p);
    return [
      { ask: 2, v: p.so - w.su, msg: 'Das ist der ganze Abstand von σ_u bis σ_o. Der Ausschlag ist die Hälfte davon.' },
      { ask: 3, v: 2 * w.n, msg: 'Ein Lastwechsel geht vom tiefsten Wert bis wieder zum tiefsten Wert, nicht nur bis zum höchsten.' },
      { ask: 3, v: 4 * w.n, msg: 'Das ist die Anzahl Messwerte pro Minute. Ein Lastwechsel hat vier Messschritte.' },
      { ask: 3, v: 1000 / w.T, msg: 'Das sind Lastwechsel pro Sekunde. Eine Minute hat 60 Sekunden.' },
      { ask: 4, v: N_GRENZ / w.n, msg: 'Das sind Minuten. Noch durch 60 teilen.' },
    ];
  },
  tipps: () => ['Schau nur auf den tiefsten und den höchsten Wert. Ist der tiefste null oder negativ?', 'σ_a = (σ_o − σ_u) : 2. Achtung mit dem Vorzeichen von σ_u.', 'Miss die Zeit von einem Tiefpunkt zum nächsten. 1 Minute = 60 000 ms.'],
  loesung: (p) => {
    const w = w27(p), z = (v: number) => (v < 0 ? `(−${-v})` : String(v));
    return [
      `${FOZ}${eq('σ_a = (σ_o − σ_u) : 2')}, ${eq('Lastwechsel je Minute = 60 000 ms : T')} (T = Dauer eines Lastwechsels)`,
      `a) Die Spannung geht zwischen ${w.su < 0 ? `−${p.so} und +${p.so}` : `0 und ${p.so}`} N/mm² hin und her: Belastungsfall <b>${p.art === 'schwellend' ? 'II, schwellend' : 'III, wechselnd'}</b>.`,
      `b) Höchster Wert: <b>σ_o = ${p.so} N/mm²</b>`,
      `c) ${eq(`σ_a = (${p.so} − ${z(w.su)}) N/mm² : 2 = <b>${fmt(w.sa, 0)} N/mm²</b>`)}`,
      `d) Von Tiefpunkt zu Tiefpunkt: T = ${w.T} ms. ${eq(`60 000 ms : ${w.T} ms = <b>${fmt(w.n, 0)} Lastwechsel je Minute</b>`)}`,
      `e) ${eq(`7 000 000 : ${fmt(w.n, 0)} 1/min = ${fmt(N_GRENZ / w.n, 0)} min = <b>${fmt(N_GRENZ / w.n / 60, 1)} h</b>`)}`,
      'Das sind nur wenige Tage Betrieb. Darum rechnet man bei drehenden Teilen immer mit der Dauerfestigkeit und nicht mit R_e.',
    ];
  },
  loesungsbild: (p) => { const w = w27(p); return A.verlauf({ t: w.t, s: w.s, so: p.so, su: w.su }); },
});

// ---------- b28: Achse steht oder dreht (TB S. 48, S. 42, S. 139) ----------
/** [Stahl, R_e (≤ 16 mm), σ_bW, σ_bSch] nach TB S. 139 und S. 48 */
export const ACHSSTAHL: [string, number, number, number][] = [['S235', 235, 180, 280], ['S275', 275, 205, 330], ['E295', 295, 235, 355], ['E360', 360, 335, 430]];
const w28 = (i: number) => { const [w, Re, bW, bSch] = ACHSSTAHL[i], dreht = bW / 3, bF = 1.2 * Re, steht = bF / 1.7; return { w, Re, bW, bSch, dreht, bF, steht }; };
const B28: Task = task<{ i: number }>({
  id: 'b28', karte: 'zul', stufe: 3, familie: 'waswaere', title: 'Gleiche Achse: stehend oder drehend', src: 'eigene Aufgabe, Werte nach Tabellenbuch S. 42, 48 und 139',
  gen: erst({ i: 2 }, () => ({ i: pick([0, 1, 2, 3]) })),
  text: (p) => `Du planst eine glatte Achse aus ${ACHSSTAHL[p.i][0]} für einen Transportwagen. Die Last drückt immer senkrecht nach unten. <b>Variante D:</b> Die Achse dreht mit den Rädern mit. <b>Variante S:</b> Die Achse steht still, nur die Räder drehen. Die Last ist ruhend. Du machst zuerst eine Vordimensionierung auf Biegung. Die Werkstoffwerte fehlen, hol sie im Tabellenbuch. a) Variante D: Biegewechselfestigkeit σ_bW (Tabelle «Dynamische Festigkeitswerte»)? b) σ_b zul für Variante D mit ν_D = 3? c) Variante S: Nennstreckgrenze R_e (kleinste Erzeugnisdicke)? d) σ_b zul für Variante S mit σ_bF = 1,2 · R_e und ν = 1,7? e) Wie viel mal mehr Biegespannung ist bei Variante S erlaubt?`,
  asks: (p) => {
    const w = w28(p.i);
    return [
      { k: 'a) σ_bW', unit: 'N/mm²', v: w.bW, exakt: true, d: 0 },
      { k: 'b) σ_b zul, dreht', unit: 'N/mm²', v: w.dreht, d: 1 },
      { k: 'c) R_e', unit: 'N/mm²', v: w.Re, exakt: true, d: 0 },
      { k: 'd) σ_b zul, steht', unit: 'N/mm²', v: w.steht, d: 1 },
      { k: 'e) Verhältnis', unit: '', v: w.steht / w.dreht, tol: 0.02, d: 2 },
    ];
  },
  fehler: (p) => {
    const w = w28(p.i);
    return [
      { ask: 0, v: w.bSch, msg: 'Das ist die Schwellfestigkeit σ_bSch. Bei der drehenden Achse wechselt jede Faser zwischen Zug und Druck: Fall III.' },
      { ask: 1, v: w.bW / 1.7, msg: 'ν = 1,7 gilt für statische Belastung. Hier dreht die Achse: ν_D = 3.' },
      { ask: 3, v: w.Re / 1.7, msg: 'Bei Biegung ist die Grenzspannung σ_bF = 1,2 · R_e.' },
      { ask: 3, v: w.bF, msg: 'Das ist die Biegefliessgrenze. Noch durch ν teilen.' },
      { ask: 4, v: w.dreht / w.steht, msg: 'Kehrwert: Gefragt ist die stehende Achse geteilt durch die drehende.' },
    ];
  },
  tipps: () => ['Denk an eine Faser oben auf der Achse. Dreht die Achse, ist sie einmal oben (Druck) und einmal unten (Zug). Das ist Fall III.', 'σ_zul = σ_grenz : ν. Bei D ist σ_grenz = σ_bW, bei S ist es σ_bF = 1,2 · R_e.', 'Teile am Schluss den Wert S durch den Wert D.'],
  loesung: (p) => {
    const w = w28(p.i);
    return [
      `${FOZ}${eq('σ_b zul = σ_grenz : ν')} mit ${eq('σ_grenz = σ_bW')} (dreht) oder ${eq('σ_grenz = 1,2 · R_e')} (steht)`,
      `a) Tabellenbuch, ${w.w}, Spalte σ_bW: <b>${w.bW} N/mm²</b>`,
      `b) ${eq(`σ_b zul = ${w.bW} N/mm² : 3 = <b>${fmt(w.dreht, 1)} N/mm²</b>`)}`,
      `c) Tabellenbuch, unlegierte Baustähle, bis 16 mm: <b>R_e = ${w.Re} N/mm²</b>`,
      `d) ${eq(`σ_bF = 1,2 · ${w.Re} N/mm² = ${fmt(w.bF, 0)} N/mm²`)}, ${eq(`σ_b zul = ${fmt(w.bF, 0)} N/mm² : 1,7 = <b>${fmt(w.steht, 1)} N/mm²</b>`)}`,
      `e) ${eq(`${fmt(w.steht, 1)} : ${fmt(w.dreht, 1)} = <b>${fmt(w.steht / w.dreht, 2)}</b>`)}`,
      'Die Last ist gleich, der Werkstoff ist gleich. Nur weil sich die Achse dreht, muss man viel vorsichtiger rechnen. Eine stehende Achse darf darum dünner sein.',
    ];
  },
  loesungsbild: () => belastungsfall('wechselnd'),
});

// ---------- b29: Welle mit drei Kerbstellen, β_k aus TB S. 49 ----------
const KERBEN = [
  { n: 'Einstich für den Sicherungsring', kurz: 'am Einstich', von: 2.2, bis: 3.5 },
  { n: 'Wellenabsatz', kurz: 'am Absatz', von: 1.1, bis: 3.0 },
  { n: 'Passfedernut (Schaftfräser)', kurz: 'an der Passfedernut', von: 1.8, bis: 2.6 },
];
const ST29: [string, number][] = [['S275', 205], ['E295', 235], ['C45E', 350]];
type P29 = { i: number; hoch: boolean; o: number[][] };
const w29 = (p: P29) => { const b = KERBEN.map((k) => (p.hoch ? k.bis : k.von)), s = ST29[p.i][1]; return { b, s, zul: s / (b[0] * 1.5), ohne: s / 1.5 }; };
const B29: Task = task<P29>({
  id: 'b29', karte: 'kerb', stufe: 2, familie: 'kette', title: 'Drei Kerben auf einer Welle', src: 'eigene Aufgabe, β_k und ν_D nach Tabellenbuch S. 48–49',
  gen: erst<P29>({ i: 2, hoch: true, o: ord(3) }, () => ({ i: pick([0, 1, 2]), hoch: pick([true, false]), o: ord(3) })),
  text: (p) => `Mach zuerst eine Skizze. Eine Welle aus ${ST29[p.i][0]} hat links ${l('⌀30 mm')} und rechts ${l('⌀40 mm')}. Nahe am linken Ende ist ein Einstich für einen Sicherungsring. Auf dem rechten Teil ist eine Passfedernut, mit dem Schaftfräser gefräst. Die Welle wird wechselnd auf Biegung belastet. Die Wechselfestigkeit ist ${f(`σ_bW = ${ST29[p.i][1]} N/mm²`)}. Rechne mit ν_D = 1,5 und ohne weitere Beiwerte. Die Kerbwirkungszahlen β_k für Biegung fehlen. Hol sie im Tabellenbuch (Richtwerte für Kerbwirkungszahlen) und nimm beim Bereich immer den <b>${p.hoch ? 'grösseren' : 'kleineren'}</b> Wert. a) β_k Einstich? b) β_k Wellenabsatz? c) β_k Passfedernut? d) An allen drei Stellen ist die Nennspannung gleich gross. Wo bricht die Welle zuerst? e) Zulässige Biegespannung an dieser Stelle?`,
  asks: (p) => {
    const w = w29(p);
    return [
      { k: 'a) β_k Einstich', unit: '', v: w.b[0], exakt: true, d: 1 },
      { k: 'b) β_k Absatz', unit: '', v: w.b[1], exakt: true, d: 1 },
      { k: 'c) β_k Passfedernut', unit: '', v: w.b[2], exakt: true, d: 1 },
      W('d) Bruch zuerst', p.o[0], KERBEN[0].kurz, [1, 2].map((i) => [KERBEN[i].kurz, `Dort ist β_k = ${fmt(w.b[i], 1)}. Am Einstich ist die Kerbwirkung mit ${fmt(w.b[0], 1)} grösser.`] as [string, string])),
      { k: 'e) σ_b zul', unit: 'N/mm²', v: w.zul, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w29(p);
    return [
      ...KERBEN.map((k, i) => ({ ask: i, v: p.hoch ? k.von : k.bis, msg: `Der Bereich ist ${fmt(k.von, 1)} … ${fmt(k.bis, 1)}. Verlangt ist der andere Wert.` })),
      ...(p.hoch ? [{ ask: 0, v: 3.4, msg: 'Das ist die Spalte Verdrehung. Hier wird gebogen.' }, { ask: 1, v: 2.0, msg: 'Das ist die Spalte Verdrehung. Hier wird gebogen.' }, { ask: 2, v: 2.4, msg: 'Das ist die Spalte Verdrehung. Hier wird gebogen.' }] : [{ ask: 2, v: 1.5, msg: 'Das ist die Nut vom Scheibenfräser. Gefragt ist der Schaftfräser.' }]),
      { ask: 4, v: w.ohne, msg: 'So gross wäre σ_b zul ohne Kerbe. Teile noch durch β_k.' },
      { ask: 4, v: w.s / w.b[0], msg: 'Die Sicherheit ν_D = 1,5 fehlt noch.' },
      { ask: 4, v: (w.s * w.b[0]) / 1.5, msg: 'Eine Kerbe macht die Welle schwächer. Also durch β_k teilen, nicht mal.' },
    ];
  },
  tipps: () => ['Tabelle im Abschnitt «Gestaltfestigkeit». Links steht die Form der Kerbe, rechts gibt es zwei Spalten: Biegung und Verdrehung.', 'Je grösser β_k, desto stärker schwächt die Kerbe.', 'σ_b zul = σ_bW : (β_k · ν_D).'],
  loesung: (p) => {
    const w = w29(p);
    return [
      `${FOZ}${eq('σ_b zul = σ_bW : (β_k · ν_D)')}`,
      `a) bis c) Tabellenbuch, Spalte Biegung, ${p.hoch ? 'grösserer' : 'kleinerer'} Wert:`,
      tab(['Kerbe', 'Bereich', 'β_k'], KERBEN.map((k, i) => [k.n, `${fmt(k.von, 1)} … ${fmt(k.bis, 1)}`, `<b>${fmt(w.b[i], 1)}</b>`])),
      `d) Bei gleicher Nennspannung bricht die Stelle mit dem grössten β_k: <b>${KERBEN[0].kurz}</b>.`,
      `e) ${eq(`σ_b zul = ${w.s} N/mm² : (${fmt(w.b[0], 1)} · 1,5) = <b>${fmt(w.zul, 1)} N/mm²</b>`)}`,
      `Ohne Kerbe wären es ${fmt(w.ohne, 1)} N/mm². Darum setzt man Einstiche ans Wellenende, wo das Biegemoment klein ist.`,
    ];
  },
  loesungsbild: (p) => { const w = w29(p), t = (i: number) => `β_k = ${fmt(w.b[i], 1)}`; return A.kerbWelle({ einstich: t(0), absatz: t(1), nut: t(2) }); },
});

export const ABWECHSLUNG: Task[] = sauber([B25, B26, B27, B28, B29]);
