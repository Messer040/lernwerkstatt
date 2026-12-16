// Brückenschaltung, Widerstand messen, Spannungsquelle mit Innenwiderstand und galvanische Elemente (wsq1 bis wsq19).
// Nach Fachkunde Elektrotechnik S. 54–59 und S. 61, eigene Worte und eigene Werte. Buchbeispiele nachgerechnet in tests/elektro-messen-quelle-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { bruecke, ersatzquelle, kennlinie, messen, zelle, zellenReihe } from './bilder';

const FKE = 'nach Fachkunde Elektrotechnik S. ';

/** Unbelasteter Spannungsteiler: Spannung am unteren Widerstand. */
export const teiler = (U: number, oben: number, unten: number) => (U * unten) / (oben + unten);
/** Spannungsfehlerschaltung: R = U : I − R_iA. */
export const rSpannungsfehler = (U: number, I: number, RiA: number) => U / I - RiA;
/** Stromfehlerschaltung: R = U : (I − U : R_iV). */
export const rStromfehler = (U: number, I: number, RiV: number) => U / (I - U / RiV);

/** Abgeglichene Brücken: R1, R2, R3, R4 mit R1 : R2 = R3 : R4. */
const ABGL: [number, number, number, number][] = [[30, 60, 45, 90], [100, 150, 80, 120], [20, 50, 36, 90], [120, 80, 60, 40], [75, 25, 150, 50], [40, 100, 60, 150]];

export const AUFGABEN: Task[] = sauber([
  // ---------- Brückenschaltung (S. 54–55) ----------
  task({
    id: 'wsq1', karte: 'bruecke', stufe: 1, familie: 'bild', src: FKE + '54, Bild 1',
    title: 'Brückenschaltung: Aufbau',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => bruecke(),
    text: () => `Schau die Schaltung an. a) Woraus besteht eine Brückenschaltung? b) Wie heisst die Verbindung zwischen A und B? c) Wann ist die Brücke abgeglichen?`,
    asks: (p) => [
      W('a) Aufbau', p.o[0], 'aus zwei Spannungsteilern, die parallel liegen', [
        ['aus zwei Spannungsteilern, die in Reihe liegen', 'Beide Teiler hängen oben an plus und unten an minus. Sie liegen parallel.'],
        ['aus vier Widerständen, die alle parallel liegen', 'R_1 und R_2 liegen in Reihe, ebenso R_3 und R_4.'],
      ]),
      W('b) Verbindung A–B', p.o[1], 'Brückendiagonale', [
        ['Querstromzweig', 'Querstrom gibt es beim belasteten Spannungsteiler.'],
        ['Sammelleitung', 'Sammelleitungen sind die gemeinsamen Leitungen oben und unten.'],
      ]),
      W('c) abgeglichen', p.o[2], 'wenn zwischen A und B keine Spannung liegt', [
        ['wenn zwischen A und B die volle Spannung U liegt', 'Abgeglichen heisst: A und B haben gleiches Potenzial. Der Spannungsmesser zeigt null.'],
        ['wenn alle vier Widerstände genau gleich gross sind', 'Das ist nur ein Sonderfall. Es reicht, wenn das Verhältnis links und rechts gleich ist.'],
      ]),
    ],
    tipps: () => ['Fahre von plus nach minus: links durch R_1 und R_2, rechts durch R_3 und R_4.', 'Abgeglichen heisst Nullpunktmethode: U_AB = 0 V.'],
    loesung: () => [
      'a) Links teilen R_1 und R_2 die Spannung, rechts R_3 und R_4. Beide Spannungsteiler hängen parallel an U.',
      'b) Die Verbindung A–B heisst Brückendiagonale. Dort misst man die Brückenspannung U_AB.',
      `c) ${eq(`${l('U_AB')} = 0 V`)}, wenn ${eq('R_1 : R_2 = R_3 : R_4')}.`,
    ],
  }),

  task({
    id: 'wsq2', karte: 'bruecke', stufe: 1, familie: 'rechnen', src: FKE + '54, Beispiel (eigene Werte)',
    title: 'Abgeglichene Brücke: vierter Widerstand',
    gen: () => ({ r: pick(ABGL), x: pick([0, 1, 2, 3]) }),
    draw: (p) => bruecke({ r: p.r.map((v, k) => (k === p.x ? '? Ω' : `${v} Ω`)), uab: 'U_AB = 0 V', teil: false }),
    text: (p) => `Die Brücke ist abgeglichen, der Spannungsmesser zeigt 0 V. Bekannt sind ${p.r.map((v, k) => (k === p.x ? '' : `R_${k + 1} = ${v} Ω`)).filter(Boolean).join(', ')}. Wie gross ist R_${p.x + 1}?`,
    asks: (p) => [{ k: `R_${p.x + 1}`, unit: 'Ω', v: p.r[p.x] }],
    fehler: (p) => {
      const g = 3 - p.x, [a, b] = [0, 1, 2, 3].filter((k) => k !== p.x && k !== g); // g liegt diagonal gegenüber
      return [
        { ask: 0, v: (p.r[a] * p.r[g]) / p.r[b], msg: 'Verhältnis verkehrt. Schreib es wie im Bild auf: oben links zu unten links = oben rechts zu unten rechts.' },
        { ask: 0, v: (p.r[b] * p.r[g]) / p.r[a], msg: 'Verhältnis verkehrt. Schreib es wie im Bild auf: oben links zu unten links = oben rechts zu unten rechts.' },
      ];
    },
    tipps: () => ['Bei abgeglichener Brücke teilen beide Seiten gleich: R_1 : R_2 = R_3 : R_4.', 'Über Kreuz multiplizieren: R_1 · R_4 = R_2 · R_3.', 'Dann nach dem gesuchten Widerstand umstellen.'],
    loesung: (p) => {
      const g = 3 - p.x, [a, b] = [0, 1, 2, 3].filter((k) => k !== p.x && k !== g);
      return [
        `Formel ohne Zahlen: ${eq('R_1 : R_2 = R_3 : R_4')}, also ${eq(`R_${p.x + 1} = R_${a + 1} · R_${b + 1} : R_${g + 1}`)}`,
        `${eq(`R_${p.x + 1} = ${p.r[a]} Ω · ${p.r[b]} Ω : ${p.r[g]} Ω = ${p.r[p.x]} Ω`)}`,
        `Probe: ${eq(`${p.r[0]} : ${p.r[1]} = ${fmt(p.r[0] / p.r[1], 3)}`)} und ${eq(`${p.r[2]} : ${p.r[3]} = ${fmt(p.r[2] / p.r[3], 3)}`)}.`,
      ];
    },
  }),

  task({
    id: 'wsq3', karte: 'bruecke', stufe: 2, familie: 'rechnen', src: FKE + '54, Bild 2 (Messbrücke)',
    title: 'Messbrücke: unbekannten Widerstand bestimmen',
    gen: () => ({ r1: 100, r2: pick([50, 200, 250, 400, 1000]), r3: pick([34, 47.5, 62, 81.5, 118]), o: ord(3, 3) }),
    draw: (p) => bruecke({ r: [`${p.r1} Ω`, `${p.r2} Ω`, 'verstellbar', '? Ω'], namen: ['R_1', 'R_2', 'R_3', 'R_x'], uab: 'U_AB = 0 V', teil: false }),
    text: (p) => `Mit einer Messbrücke (wheatstonesche Brücke) bestimmst du R_x. R_1 = ${p.r1} Ω und R_2 = ${p.r2} Ω sind fest. Du verstellst R_3, bis der Spannungsmesser 0 V zeigt. Das ist bei R_3 = ${fmt(p.r3)} Ω der Fall. a) Wie gross ist R_x? b) Was passiert mit dem Ergebnis, wenn die Versorgungsspannung doppelt so gross ist?`,
    asks: (p) => [
      { k: 'a) R_x', unit: 'Ω', v: (p.r3 * p.r2) / p.r1 },
      W('b) Ergebnis R_x', p.o[0], 'bleibt gleich', [
        ['wird doppelt so gross', 'Beide Teilspannungen verdoppeln sich. Der Unterschied bleibt null, also ändert sich R_x nicht.'],
        ['wird halb so gross', 'In der Formel R_x = R_3 · R_2 : R_1 kommt die Spannung nicht vor.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: (p.r3 * p.r1) / p.r2, msg: 'Verhältnis verkehrt: R_x = R_3 · R_2 : R_1.' }],
    tipps: () => ['0 V heisst abgeglichen: R_1 : R_2 = R_3 : R_x.', 'Umstellen: R_x = R_3 · R_2 : R_1.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('R_x = R_3 · R_2 : R_1')}`,
      `a) ${eq(`R_x = ${fmt(p.r3)} Ω · ${p.r2} Ω : ${p.r1} Ω = ${fmt((p.r3 * p.r2) / p.r1)} Ω`)}`,
      'b) Das Ergebnis hängt nicht von der Versorgungsspannung ab. Darum sind Messbrücken so genau.',
    ],
  }),

  task({
    id: 'wsq4', karte: 'bruecke', stufe: 2, familie: 'kette', src: FKE + '55 (eigene Werte)',
    title: 'Nicht abgeglichene Brücke: Brückenspannung',
    gen: () => { const [r, U] = pick<[number[], number]>([[[100, 300, 150, 150], 12], [[40, 60, 70, 30], 10], [[80, 120, 90, 60], 24], [[50, 150, 120, 80], 20], [[200, 200, 300, 100], 12]]); return { r, U }; },
    draw: (p) => bruecke({ r: p.r.map((v: number) => `${v} Ω`), U: `${p.U} V` }),
    text: (p) => `Eine Brücke liegt an ${l('U = ' + p.U + ' V')}. R_1 = ${p.r[0]} Ω, R_2 = ${p.r[1]} Ω, R_3 = ${p.r[2]} Ω, R_4 = ${p.r[3]} Ω. Berechne a) ${l('U_2')}, b) ${l('U_4')} und c) die Brückenspannung ${l('U_AB')}.`,
    asks: (p) => {
      const u2 = teiler(p.U, p.r[0], p.r[1]), u4 = teiler(p.U, p.r[2], p.r[3]);
      return [{ k: 'a) U_2', unit: 'V', v: u2 }, { k: 'b) U_4', unit: 'V', v: u4 }, { k: 'c) U_AB', unit: 'V', v: u2 - u4 }];
    },
    fehler: (p) => {
      const u2 = teiler(p.U, p.r[0], p.r[1]), u4 = teiler(p.U, p.r[2], p.r[3]);
      return [
        { ask: 0, v: p.U - u2, msg: 'Das ist U_1. Für U_2 steht R_2 im Zähler.' },
        { ask: 1, v: p.U - u4, msg: 'Das ist U_3. Für U_4 steht R_4 im Zähler.' },
        { ask: 2, v: u2 + u4, msg: 'Die Spannungen werden voneinander abgezogen: U_AB = U_2 − U_4.' },
      ];
    },
    tipps: () => ['Jede Seite ist ein unbelasteter Spannungsteiler.', 'U_2 = U · R_2 : (R_1 + R_2) und U_4 = U · R_4 : (R_3 + R_4).', 'Maschenregel unten: U_AB = U_2 − U_4.'],
    loesung: (p) => {
      const u2 = teiler(p.U, p.r[0], p.r[1]), u4 = teiler(p.U, p.r[2], p.r[3]);
      return [
        `Formel ohne Zahlen: ${eq('U_2 = U · R_2 : (R_1 + R_2)')}, ${eq('U_4 = U · R_4 : (R_3 + R_4)')}, ${eq('U_AB = U_2 − U_4')}`,
        `a) ${eq(`${l('U_2')} = ${p.U} V · ${p.r[1]} Ω : (${p.r[0]} Ω + ${p.r[1]} Ω) = ${l(fmt(u2) + ' V')}`)}`,
        `b) ${eq(`${l('U_4')} = ${p.U} V · ${p.r[3]} Ω : (${p.r[2]} Ω + ${p.r[3]} Ω) = ${l(fmt(u4) + ' V')}`)}`,
        `c) ${eq(`${l('U_AB')} = ${fmt(u2)} V − ${fmt(u4)} V = ${l(fmt(u2 - u4) + ' V')}`)}. Die Brücke ist nicht abgeglichen.`,
      ];
    },
  }),

  task({
    id: 'wsq5', karte: 'bruecke', stufe: 3, familie: 'kette', src: FKE + '55, Beispiel Temperaturmessung (eigene Werte)',
    title: 'Temperatur messen mit Heissleiter in der Brücke',
    gen: () => { const [k, w, U] = pick([[2, 0.8, 12], [1.5, 0.5, 10], [2.5, 1, 12], [5, 2, 9]]); return { k, w, U, o: ord(3, 3) }; },
    draw: (p) => bruecke({ r: ['1 kΩ', '1 kΩ', '? kΩ', undefined], U: `${p.U} V`, ntc: true }),
    text: (p) => `Die Brücke misst eine Temperatur. R_1 = R_2 = 1 kΩ, ${l('U = ' + p.U + ' V')}. R_4 ist ein Heissleiter (NTC). Er hat hier ${fmt(p.k)} kΩ bei 20 °C und ${fmt(p.w)} kΩ bei 60 °C. a) Auf welchen Wert stellst du R_3, damit die Brücke bei 20 °C abgeglichen ist? b) Es wird wärmer. Was passiert mit R_4? c) Was passiert mit U_AB? d) Wie gross ist U_AB bei 60 °C?`,
    asks: (p) => [
      { k: 'a) R_3', unit: 'kΩ', v: p.k },
      W('b) R_4', p.o[0], 'wird kleiner', [['wird grösser', 'Grösser wird der Widerstand beim Kaltleiter (PTC). Ein Heissleiter leitet heiss besser.'], ['bleibt gleich', 'Dann könnte man mit ihm keine Temperatur messen.']]),
      W('c) U_AB', p.o[1], 'steigt über 0 V', [['bleibt bei 0 V', 'U_4 sinkt, U_2 bleibt. Damit ist die Brücke nicht mehr abgeglichen.'], ['sinkt unter 0 V', 'U_AB = U_2 − U_4. Wird U_4 kleiner, ist das Ergebnis positiv.']]),
      { k: 'd) U_AB', unit: 'V', v: p.U / 2 - teiler(p.U, p.k, p.w) },
    ],
    fehler: (p) => [{ ask: 3, v: teiler(p.U, p.k, p.w), msg: 'Das ist U_4. Zieh es noch von U_2 ab.' }],
    tipps: () => ['Abgeglichen: R_1 : R_2 = R_3 : R_4. Links ist das Verhältnis 1.', 'Heissleiter: heiss leitet er besser, also kleinerer Widerstand.', 'U_AB = U_2 − U_4, U_4 = U · R_4 : (R_3 + R_4).'],
    loesung: (p) => {
      const u4 = teiler(p.U, p.k, p.w);
      return [
        `Formel ohne Zahlen: ${eq('R_3 = R_1 · R_4 : R_2')}, ${eq('U_4 = U · R_4 : (R_3 + R_4)')}, ${eq('U_AB = U_2 − U_4')}`,
        `a) ${eq(`R_3 = 1 kΩ · ${fmt(p.k)} kΩ : 1 kΩ = ${fmt(p.k)} kΩ`)}`,
        'b) und c) R_4 wird kleiner, damit sinkt U_4. U_2 bleibt gleich, U_AB steigt.',
        `d) ${eq(`${l('U_2')} = ${p.U} V : 2 = ${l(fmt(p.U / 2) + ' V')}`)}, ${eq(`${l('U_4')} = ${p.U} V · ${fmt(p.w)} : (${fmt(p.k)} + ${fmt(p.w)}) = ${l(fmt(u4) + ' V')}`)}, ${eq(`${l('U_AB')} = ${l(fmt(p.U / 2 - u4) + ' V')}`)}`,
      ];
    },
  }),

  // ---------- Widerstand messen (S. 56) ----------
  task({
    id: 'wsq6', karte: 'messen', stufe: 1, familie: 'bild', src: FKE + '56, Bild 1 und 2',
    title: 'Welche Messschaltung ist das?',
    gen: () => ({ a: pick(['spannung', 'strom'] as const), o: ord(2, 3, 3) }),
    draw: (p) => messen(p.a, { ohneFehler: true }),
    text: () => 'Mit Strommesser A und Spannungsmesser V willst du R bestimmen: R = U : I. a) Wie heisst diese Schaltung? b) Was misst sie falsch? c) Wie ist das Ergebnis U : I ohne Korrektur?',
    asks: (p) => {
      const sp = p.a === 'spannung';
      return [
        W('a) Name', p.o[0], sp ? 'Spannungsfehlerschaltung' : 'Stromfehlerschaltung', [
          [sp ? 'Stromfehlerschaltung' : 'Spannungsfehlerschaltung', sp ? 'Hier fliesst durch A genau der Strom von R. Der Fehler steckt in der Spannung.' : 'Hier liegt V direkt an R, die Spannung stimmt. Der Fehler steckt im Strom.'],
        ]),
        W('b) Fehler', p.o[1], sp ? 'V misst die Spannung am Strommesser mit' : 'A misst den Strom durch den Spannungsmesser mit', [
          [sp ? 'A misst den Strom durch den Spannungsmesser mit' : 'V misst die Spannung am Strommesser mit', sp ? 'Der Spannungsmesser zweigt vor A ab. Sein Strom fliesst nicht durch A.' : 'V ist nach A angeschlossen, direkt an R.'],
          ['V und A zeigen beide genau die Werte von R', 'Jede der beiden Schaltungen hat einen kleinen Messfehler, weil die Messgeräte einen Innenwiderstand haben.'],
        ]),
        W('c) U : I', p.o[2], sp ? 'etwas zu gross' : 'etwas zu klein', [
          [sp ? 'etwas zu klein' : 'etwas zu gross', sp ? 'Die gemessene Spannung ist zu gross. Also wird U : I zu gross.' : 'Der gemessene Strom ist zu gross. Also wird U : I zu klein.'],
          ['genau richtig', 'Genau richtig wäre es nur mit idealen Messgeräten.'],
        ]),
      ];
    },
    tipps: () => ['Schau, wo der Spannungsmesser angeschlossen ist: vor oder nach dem Strommesser.', 'Der Name sagt, welche Grösse falsch gemessen wird.', 'Zu grosse Spannung macht U : I grösser, zu grosser Strom macht U : I kleiner.'],
    loesung: (p) => (p.a === 'spannung'
      ? ['a) V liegt vor A, also parallel zu A und R zusammen: Spannungsfehlerschaltung. Der Strom stimmt (stromrichtig).', 'b) V zeigt auch den Spannungsfall U_iA am Strommesser an.', `c) U ist zu gross, darum ist U : I zu gross. Korrektur: ${eq('R = U : I − R_iA')}.`]
      : ['a) V liegt nach A, direkt an R: Stromfehlerschaltung. Die Spannung stimmt (spannungsrichtig).', 'b) A zeigt auch den Strom I_iV durch den Spannungsmesser an.', `c) I ist zu gross, darum ist U : I zu klein. Korrektur: ${eq('R = U : (I − I_iV)')}.`]),
  }),

  task({
    id: 'wsq7', karte: 'messen', stufe: 2, familie: 'rechnen', src: FKE + '56, Korrekturformel',
    title: 'Spannungsfehlerschaltung: Wert korrigieren',
    gen: () => { const [R, RiA, I] = pick([[18, 2, 0.5], [45, 5, 0.2], [28, 2, 0.4], [9.5, 0.5, 1.2], [56, 4, 0.15]]); return { R, RiA, I, U: (R + RiA) * I }; },
    draw: (p) => messen('spannung', { U: `${fmt(p.U)} V`, I: `${fmt(p.I)} A`, RiA: `R_iA = ${fmt(p.RiA)} Ω`, R: '? Ω' }),
    text: (p) => `In der Spannungsfehlerschaltung zeigt der Spannungsmesser ${l(fmt(p.U) + ' V')} und der Strommesser ${f(fmt(p.I) + ' A')}. Der Strommesser hat R_iA = ${fmt(p.RiA)} Ω. a) Wie gross ist R ohne Korrektur? b) Welche Spannung fällt am Strommesser ab? c) Wie gross ist R wirklich?`,
    asks: (p) => [{ k: 'a) U : I', unit: 'Ω', v: p.U / p.I }, { k: 'b) U_iA', unit: 'V', v: p.I * p.RiA }, { k: 'c) R', unit: 'Ω', v: rSpannungsfehler(p.U, p.I, p.RiA), tol: 0.01 }],
    fehler: (p) => [{ ask: 2, v: p.U / p.I + p.RiA, msg: 'Du hast R_iA addiert. U : I ist schon zu gross, also abziehen.' }],
    tipps: () => ['Ohne Korrektur: U : I.', 'U_iA = I · R_iA.', 'R und R_iA liegen in Reihe. Zieh R_iA von U : I ab.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('U_iA = I · R_iA')}, ${eq('R = U : I − R_iA')}`,
      `a) ${eq(`U : I = ${fmt(p.U)} V : ${fmt(p.I)} A = ${fmt(p.U / p.I)} Ω`)}, etwas zu gross`,
      `b) ${eq(`${l('U_iA')} = ${fmt(p.I)} A · ${fmt(p.RiA)} Ω = ${l(fmt(p.I * p.RiA) + ' V')}`)}`,
      `c) ${eq(`R = ${fmt(p.U / p.I)} Ω − ${fmt(p.RiA)} Ω = ${fmt(p.R)} Ω`)}`,
    ],
  }),

  task({
    id: 'wsq8', karte: 'messen', stufe: 2, familie: 'rechnen', src: FKE + '56, Korrekturformel',
    title: 'Stromfehlerschaltung: Wert korrigieren',
    gen: () => { const [U, I, RiV] = pick([[6, 5, 10], [10, 4, 10], [12, 6, 20], [8, 2.4, 20], [5, 3, 5]]); return { U, I, RiV }; },
    draw: (p) => messen('strom', { U: `${p.U} V`, I: `${fmt(p.I)} mA`, RiV: `${p.RiV} kΩ`, R: '? Ω' }),
    text: (p) => `In der Stromfehlerschaltung zeigt der Spannungsmesser ${l(p.U + ' V')} und der Strommesser ${m(fmt(p.I) + ' mA')}. Der einfache Zeiger-Spannungsmesser hat R_iV = ${p.RiV} kΩ. a) Wie gross ist R ohne Korrektur? b) Welcher Strom fliesst durch den Spannungsmesser? c) Wie gross ist R wirklich?`,
    asks: (p) => [{ k: 'a) U : I', unit: 'Ω', v: (p.U / p.I) * 1000 }, { k: 'b) I_iV', unit: 'mA', v: p.U / p.RiV }, { k: 'c) R', unit: 'Ω', v: rStromfehler(p.U, p.I, p.RiV) * 1000 }],
    fehler: (p) => [{ ask: 2, v: (p.U / (p.I + p.U / p.RiV)) * 1000, msg: 'Der Strommesser zeigt schon zu viel. Zieh I_iV vom gemessenen Strom ab.' }],
    tipps: () => ['V : mA = kΩ. Für Ω noch mal 1000.', 'I_iV = U : R_iV.', 'Durch R fliesst nur der Rest: I − I_iV.'],
    loesung: (p) => {
      const iv = p.U / p.RiV;
      return [
        `Formel ohne Zahlen: ${eq('I_iV = U : R_iV')}, ${eq('R = U : (I − I_iV)')}`,
        `a) ${eq(`U : I = ${p.U} V : ${fmt(p.I)} mA = ${fmt(p.U / p.I, 3)} kΩ = ${fmt((p.U / p.I) * 1000)} Ω`)}, zu klein`,
        `b) ${eq(`${f('I_iV')} = ${p.U} V : ${p.RiV} kΩ = ${f(fmt(iv) + ' mA')}`)}`,
        `c) ${eq(`R = ${p.U} V : (${fmt(p.I)} mA − ${fmt(iv)} mA) = ${p.U} V : ${fmt(p.I - iv)} mA = ${fmt(rStromfehler(p.U, p.I, p.RiV) * 1000)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'wsq9', karte: 'messen', stufe: 3, familie: 'begruenden', src: FKE + '56, Wiederholungsfragen 2 bis 4',
    title: 'Welche Messschaltung passt?',
    gen: () => ({ R: pick([2, 5, 8, 100000, 220000, 470000]), RiA: 1, RiV: 1000000, o: ord(3) }),
    draw: (p) => messen(p.R < 1000 ? 'strom' : 'spannung', { ohneFehler: true, R: p.R < 1000 ? 'klein' : 'gross' }),
    text: (p) => `Du willst einen Widerstand von etwa ${p.R < 1000 ? `${p.R} Ω` : `${p.R / 1000} kΩ`} messen. Der Strommesser hat R_iA = 1 Ω, der Spannungsmesser R_iV = 1 MΩ. Das Bild zeigt die passende Schaltung. a) Um wie viel Prozent wäre U : I in der Spannungsfehlerschaltung zu gross? b) Um wie viel Prozent wäre U : I in der Stromfehlerschaltung zu klein? c) Welche Regel gilt?`,
    asks: (p) => [
      { k: 'a) Spannungsfehlerschaltung', unit: '%', v: (p.RiA / p.R) * 100, d: p.R < 1000 ? 1 : 5, tol: 0.05 },
      { k: 'b) Stromfehlerschaltung', unit: '%', v: (p.R / (p.R + p.RiV)) * 100, d: p.R < 1000 ? 5 : 1, tol: 0.05 },
      W('c) Regel', p.o[0], 'grosse R: Spannungsfehler-, kleine R: Stromfehlerschaltung', [
        ['grosse R: Stromfehler-, kleine R: Spannungsfehlerschaltung', 'Umgekehrt. Bei grossem R stört der kleine R_iA kaum, darum passt dort die Spannungsfehlerschaltung.'],
        ['für alle R: immer die Spannungsfehlerschaltung nehmen', 'Bei kleinem R macht R_iA einen grossen Anteil aus. Der Fehler wäre gross.'],
      ]),
    ],
    tipps: () => ['Spannungsfehlerschaltung: Gemessen wird R + R_iA. Der Fehler ist R_iA, bezogen auf R.', 'Stromfehlerschaltung: Gemessen wird R parallel R_iV. Der Fehler ist R : (R + R_iV).', 'Mal 100 gibt Prozent.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('Fehler a) = R_iA : R · 100 %')}, ${eq('Fehler b) = R : (R + R_iV) · 100 %')}`,
      `a) ${eq(`1 Ω : ${fmt(p.R)} Ω · 100 % = ${fmt((p.RiA / p.R) * 100, p.R < 1000 ? 1 : 5)} %`)}`,
      `b) ${eq(`${fmt(p.R)} Ω : (${fmt(p.R)} Ω + ${fmt(p.RiV)} Ω) · 100 % = ${fmt((p.R / (p.R + p.RiV)) * 100, p.R < 1000 ? 5 : 1)} %`)}`,
      `c) Hier ist R ${p.R < 1000 ? 'klein: Die Stromfehlerschaltung misst genauer' : 'gross: Die Spannungsfehlerschaltung misst genauer'}.`,
    ],
  }),

  // ---------- Spannungsquelle (S. 57–59) ----------
  task({
    id: 'wsq10', karte: 'quelle', stufe: 1, familie: 'bild', src: FKE + '57, Bild 2',
    title: 'Leerlauf, Belastung, Kurzschluss',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => kennlinie({ punkte: [{ t: 0.4, u: 'U', i: 'I', n: 'A' }], last: true }),
    text: () => 'Das Bild zeigt die Kennlinie einer Spannungsquelle. a) Was gilt im Leerlauf? b) Was gilt beim Kurzschluss? c) Der Lastwiderstand R_L wird kleiner. Wie ändert sich die Klemmenspannung U?',
    asks: (p) => [
      W('a) Leerlauf', p.o[0], 'I = 0, U = U_0', [
        ['I = 0, U = 0', 'Ohne Strom fällt am Innenwiderstand nichts ab. An den Klemmen liegt die ganze Quellenspannung.'],
        ['I = I_K, U = 0', 'Das ist der Kurzschluss.'],
      ]),
      W('b) Kurzschluss', p.o[1], 'I = I_K, U = 0', [
        ['I = 0, U = U_0', 'Das ist der Leerlauf.'],
        ['I = I_K, U = U_0', 'Beim Kurzschluss ist R_L = 0 Ω. An 0 Ω liegt keine Spannung.'],
      ]),
      W('c) Klemmenspannung U', p.o[2], 'sie sinkt', [
        ['sie steigt', 'Kleineres R_L heisst mehr Strom. Am Innenwiderstand fällt mehr Spannung ab.'],
        ['sie bleibt gleich', 'Das wäre nur bei einer idealen Quelle ohne Innenwiderstand so.'],
      ]),
    ],
    tipps: () => ['Links an der U-Achse ist der Strom null.', 'Kleinerer Lastwiderstand: Der Punkt A wandert auf der Kennlinie nach rechts unten.'],
    loesung: () => [
      'a) Leerlauf: Kein Verbraucher, kein Strom. Man misst die Quellenspannung U_0.',
      'b) Kurzschluss: R_L = 0 Ω, es fliesst der grösste Strom I_K, die Klemmenspannung ist null.',
      'c) Mehr Belastung (kleineres R_L) heisst mehr Strom, mehr Spannungsfall an R_i und weniger Klemmenspannung.',
    ],
  }),

  task({
    id: 'wsq11', karte: 'quelle', stufe: 1, familie: 'kette', src: FKE + '58, Bild 1',
    title: 'Klemmenspannung unter Last',
    gen: () => { const [U0, Ri, RL] = pick([[12, 0.5, 5.5], [9, 3, 15], [24, 1, 11], [6, 0.8, 4], [4.5, 1.5, 7.5]]); return { U0, Ri, RL }; },
    draw: (p) => ersatzquelle({ U0: `${fmt(p.U0)} V`, Ri: `R_i = ${fmt(p.Ri)} Ω`, RL: `${fmt(p.RL)} Ω`, U: 'U = ?', I: 'I = ?', Ui: 'U_i = ?' }),
    text: (p) => `Eine Spannungsquelle hat die Quellenspannung ${l('U_0 = ' + fmt(p.U0) + ' V')} und den Innenwiderstand R_i = ${fmt(p.Ri)} Ω. Sie speist einen Verbraucher mit R_L = ${fmt(p.RL)} Ω. Berechne a) den Laststrom, b) den Spannungsfall am Innenwiderstand und c) die Klemmenspannung.`,
    asks: (p) => { const I = p.U0 / (p.Ri + p.RL); return [{ k: 'a) I', unit: 'A', v: I }, { k: 'b) U_i', unit: 'V', v: I * p.Ri }, { k: 'c) U', unit: 'V', v: p.U0 - I * p.Ri }]; },
    fehler: (p) => {
      const I = p.U0 / (p.Ri + p.RL);
      return [
        { ask: 0, v: p.U0 / p.RL, msg: 'Der Innenwiderstand fehlt. R_i und R_L liegen in Reihe.' },
        { ask: 2, v: p.U0 + I * p.Ri, msg: 'Der Spannungsfall am Innenwiderstand wird abgezogen, nicht addiert.' },
      ];
    },
    tipps: () => ['R_i und R_L liegen in Reihe an U_0.', 'I = U_0 : (R_i + R_L).', 'U = U_0 − I · R_i.'],
    loesung: (p) => {
      const I = p.U0 / (p.Ri + p.RL);
      return [
        `Formel ohne Zahlen: ${eq('I = U_0 : (R_i + R_L)')}, ${eq('U_i = I · R_i')}, ${eq('U = U_0 − I · R_i')}`,
        `a) ${eq(`${f('I')} = ${fmt(p.U0)} V : (${fmt(p.Ri)} Ω + ${fmt(p.RL)} Ω) = ${f(fmt(I) + ' A')}`)}`,
        `b) ${eq(`${l('U_i')} = ${fmt(I)} A · ${fmt(p.Ri)} Ω = ${l(fmt(I * p.Ri) + ' V')}`)}`,
        `c) ${eq(`${l('U')} = ${fmt(p.U0)} V − ${fmt(I * p.Ri)} V = ${l(fmt(p.U0 - I * p.Ri) + ' V')}`)}`,
      ];
    },
  }),

  task({
    id: 'wsq12', karte: 'quelle', stufe: 2, familie: 'kette', src: FKE + '57, Formel Innenwiderstand',
    title: 'Innenwiderstand aus zwei Messungen',
    gen: () => { const [U0, Ri, i1, i2] = pick([[12, 2, 1, 3], [9, 1.5, 1, 2], [24, 3, 2, 5], [6, 0.5, 2, 5], [13.5, 2.5, 1, 2]]); return { U0, Ri, i1, i2, u1: U0 - Ri * i1, u2: U0 - Ri * i2 }; },
    draw: (p) => kennlinie({ U0: 'U_0 = ?', IK: 'I_K = ?', ohneNamen: true, punkte: [{ t: 0.22, u: `${fmt(p.u1)} V`, i: `${fmt(p.i1)} A`, n: '1' }, { t: 0.56, u: `${fmt(p.u2)} V`, i: `${fmt(p.i2)} A`, n: '2' }] }),
    text: (p) => `Du belastest eine Spannungsquelle zweimal und misst: 1) ${l(fmt(p.u1) + ' V')} bei ${f(fmt(p.i1) + ' A')}, 2) ${l(fmt(p.u2) + ' V')} bei ${f(fmt(p.i2) + ' A')}. Berechne a) den Innenwiderstand, b) die Leerlaufspannung und c) den Kurzschlussstrom. (Die Lage der Punkte im Bild ist nicht massstäblich.)`,
    asks: (p) => [{ k: 'a) R_i', unit: 'Ω', v: (p.u1 - p.u2) / (p.i2 - p.i1) }, { k: 'b) U_0', unit: 'V', v: p.U0 }, { k: 'c) I_K', unit: 'A', v: p.U0 / p.Ri }],
    fehler: (p) => [
      { ask: 0, v: p.u1 / p.i1, msg: 'U : I ist der Lastwiderstand. Für R_i brauchst du die Änderungen: ΔU : ΔI.' },
      { ask: 1, v: p.u1, msg: 'Bei Messung 1 fliesst schon Strom. Zähle den Spannungsfall I · R_i dazu.' },
    ],
    tipps: () => ['R_i ist die Steigung der Kennlinie: ΔU : ΔI.', 'U_0 = U_1 + I_1 · R_i.', 'I_K = U_0 : R_i.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('R_i = (U_1 − U_2) : (I_2 − I_1)')}, ${eq('U_0 = U_1 + I_1 · R_i')}, ${eq('I_K = U_0 : R_i')}`,
      `a) ${eq(`R_i = (${fmt(p.u1)} V − ${fmt(p.u2)} V) : (${fmt(p.i2)} A − ${fmt(p.i1)} A) = ${fmt(p.Ri)} Ω`)}`,
      `b) ${eq(`${l('U_0')} = ${fmt(p.u1)} V + ${fmt(p.i1)} A · ${fmt(p.Ri)} Ω = ${l(fmt(p.U0) + ' V')}`)}`,
      `c) ${eq(`${f('I_K')} = ${fmt(p.U0)} V : ${fmt(p.Ri)} Ω = ${f(fmt(p.U0 / p.Ri) + ' A')}`)}. Man rechnet ihn, weil ein echter Kurzschluss die Quelle zerstören kann.`,
    ],
  }),

  task({
    id: 'wsq13', karte: 'quelle', stufe: 2, familie: 'umgekehrt', src: FKE + '58, Beispiel 1 (eigene Werte)',
    title: 'Wie viel Strom darf ich der Batterie entnehmen?',
    gen: () => { const [U0, IK, dU] = pick([[9, 3, 0.6], [9.6, 4, 0.9], [6, 5, 0.3], [4.8, 6, 0.4], [12.5, 2.5, 1]]); return { U0, IK, dU }; },
    draw: (p) => kennlinie({ U0: `${fmt(p.U0)} V`, IK: `${fmt(p.IK)} A` }),
    text: (p) => `Eine Batterie hat im Leerlauf ${l(fmt(p.U0) + ' V')}. Ihr Kurzschlussstrom ist ${f(fmt(p.IK) + ' A')}. a) Wie gross ist ihr Innenwiderstand? b) Die Klemmenspannung darf unter Last höchstens um ${l(fmt(p.dU) + ' V')} sinken. Wie gross darf der Laststrom höchstens sein?`,
    asks: (p) => [{ k: 'a) R_i', unit: 'Ω', v: p.U0 / p.IK }, { k: 'b) I', unit: 'A', v: (p.dU * p.IK) / p.U0, d: 3 }],
    fehler: (p) => [{ ask: 1, v: (p.U0 - p.dU) / (p.U0 / p.IK), msg: 'Am Innenwiderstand liegt nur der Spannungsfall, nicht die Klemmenspannung. I = ΔU : R_i.' }],
    tipps: () => ['Beim Kurzschluss begrenzt nur R_i den Strom: R_i = U_0 : I_K.', 'Der Spannungsfall entsteht an R_i: U_0 − U = I · R_i.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('R_i = U_0 : I_K')}, ${eq('I = (U_0 − U) : R_i')}`,
      `a) ${eq(`R_i = ${fmt(p.U0)} V : ${fmt(p.IK)} A = ${fmt(p.U0 / p.IK)} Ω`)}`,
      `b) ${eq(`${f('I')} = ${fmt(p.dU)} V : ${fmt(p.U0 / p.IK)} Ω = ${f(fmt((p.dU * p.IK) / p.U0, 3) + ' A')}`)}`,
    ],
  }),

  task({
    id: 'wsq14', karte: 'quelle', stufe: 2, familie: 'waswaere', src: 'eigene Idee zu Fachkunde Elektrotechnik S. 58 · Praxis',
    title: 'Warum wird das Licht beim Anlassen dunkler?',
    gen: () => ({ Ri: pick([10, 15, 20]), I: pick([120, 150, 180]), o: ord(3) }),
    draw: (p) => ersatzquelle({ U0: '12,6 V', Ri: `R_i = ${p.Ri} mΩ`, U: 'U = ?', I: `${p.I} A` }),
    text: (p) => `Eine Autobatterie hat im Leerlauf ${l('U_0 = 12,6 V')} und R_i = ${p.Ri} mΩ. Beim Anlassen zieht der Anlasser ${f(p.I + ' A')}. a) Welche Spannung geht am Innenwiderstand verloren? b) Wie gross ist die Klemmenspannung? c) Warum wird das Licht kurz dunkler?`,
    asks: (p) => [
      { k: 'a) U_i', unit: 'V', v: (p.I * p.Ri) / 1000 },
      { k: 'b) U', unit: 'V', v: 12.6 - (p.I * p.Ri) / 1000 },
      W('c) Grund', p.o[0], 'Der grosse Strom senkt die Klemmenspannung', [
        ['Der grosse Strom senkt die Quellenspannung U_0', 'U_0 bleibt im Ersatzschaltbild gleich. Verloren geht die Spannung am Innenwiderstand.'],
        ['Der Anlasser nimmt den Lampen den Strom weg', 'Anlasser und Lampen liegen parallel. Der Lampenstrom sinkt nur, weil ihre Spannung sinkt.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: 12.6 + (p.I * p.Ri) / 1000, msg: 'Der Spannungsfall wird abgezogen.' }],
    tipps: () => ['1 mΩ = 0,001 Ω.', 'U_i = I · R_i, danach U = U_0 − U_i.'],
    loesung: (p) => {
      const u = (p.I * p.Ri) / 1000;
      return [
        `Formel ohne Zahlen: ${eq('U_i = I · R_i')}, ${eq('U = U_0 − U_i')}`,
        `a) ${eq(`${l('U_i')} = ${p.I} A · ${fmt(p.Ri / 1000, 3)} Ω = ${l(fmt(u) + ' V')}`)}`,
        `b) ${eq(`${l('U')} = 12,6 V − ${fmt(u)} V = ${l(fmt(12.6 - u) + ' V')}`)}`,
        'c) Die Lampen liegen parallel zum Anlasser an den Klemmen. Sinkt die Klemmenspannung, leuchten sie schwächer.',
      ];
    },
  }),

  task({
    id: 'wsq15', karte: 'quelle', stufe: 2, familie: 'rechnen', src: FKE + '59, Beispiel Leistungsanpassung (eigene Werte)',
    title: 'Leistungsanpassung: grösste Leistung',
    gen: () => { const [U0, Ri] = pick([[12, 8], [20, 50], [6, 3], [24, 16], [9, 4.5]]); return { U0, Ri, o: ord(3) }; },
    draw: (p) => ersatzquelle({ U0: `${p.U0} V`, Ri: `R_i = ${fmt(p.Ri)} Ω`, RL: '? Ω' }),
    text: (p) => `Eine Quelle hat ${l('U_0 = ' + p.U0 + ' V')} und R_i = ${fmt(p.Ri)} Ω. Sie soll möglichst viel Leistung an den Verbraucher abgeben. a) Wie gross muss R_L sein? b) Wie gross ist dann die Klemmenspannung? c) Wie gross ist die Leistung am Verbraucher? d) Warum nimmt man das nicht für die Stromversorgung im Haus?`,
    asks: (p) => [
      { k: 'a) R_L', unit: 'Ω', v: p.Ri },
      { k: 'b) U', unit: 'V', v: p.U0 / 2 },
      { k: 'c) P_max', unit: 'W', v: (p.U0 * p.U0) / (4 * p.Ri) },
      W('d) Grund', p.o[0], 'Die halbe Leistung wird in der Quelle zu Wärme', [
        ['Die ganze Leistung wird im Verbraucher zu Wärme', 'Im Verbraucher kommt die Hälfte an. Die andere Hälfte erwärmt die Quelle (η = 50 %).'],
        ['Die Quelle liefert dabei nur ganz wenig Leistung', 'Im Gegenteil: Der Verbraucher bekommt so viel Leistung wie möglich.'],
      ]),
    ],
    fehler: (p) => [{ ask: 2, v: (p.U0 * p.U0) / p.Ri, msg: 'Am Verbraucher liegt nur die halbe Spannung. Darum durch 4 teilen: P = U_0² : (4 · R_i).' }],
    tipps: () => ['Grösste Leistung: R_L = R_i.', 'R_i und R_L sind gleich. Also teilt sich U_0 genau in zwei Hälften.', 'P = U² : R_L mit der Klemmenspannung U.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('R_L = R_i')}, ${eq('U = U_0 : 2')}, ${eq('P_max = U_0² : (4 · R_i)')}`,
      `a) ${eq(`R_L = R_i = ${fmt(p.Ri)} Ω`)}`,
      `b) ${eq(`${l('U')} = ${p.U0} V : 2 = ${l(fmt(p.U0 / 2) + ' V')}`)}`,
      `c) ${eq(`P_max = (${p.U0} V)² : (4 · ${fmt(p.Ri)} Ω) = ${fmt((p.U0 * p.U0) / (4 * p.Ri))} W`)}`,
      'd) Der Wirkungsgrad ist nur 50 %. Im Netz wählt man R_L viel grösser als R_i (Spannungsanpassung).',
    ],
  }),

  task({
    id: 'wsq16', karte: 'quelle', stufe: 1, familie: 'begruenden', src: FKE + '59',
    title: 'Drei Anpassungen unterscheiden',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => ersatzquelle(),
    text: () => 'Je nach Grösse von R_L gegenüber R_i unterscheidet man drei Fälle. Welche Anpassung passt? a) R_L ist viel grösser als R_i, die Spannung bleibt stabil. b) R_L ist viel kleiner als R_i, der Strom bleibt fast gleich. c) R_L ist gleich gross wie R_i.',
    asks: (p) => {
      const n = ['Spannungsanpassung', 'Stromanpassung', 'Leistungsanpassung'];
      const warum = ['Spannungsanpassung braucht R_L viel grösser als R_i. Dann ist U fast gleich U_0.', 'Stromanpassung braucht R_L viel kleiner als R_i. Dann bestimmt fast nur R_i den Strom.', 'Leistungsanpassung heisst R_L = R_i.'];
      return [0, 1, 2].map((k) => W(`${'abc'[k]}) Anpassung`, p.o[k], n[k], [0, 1, 2].filter((x) => x !== k).map((x) => [n[x], warum[x]] as [string, string])));
    },
    tipps: () => ['Der Name sagt, was stabil oder am grössten ist.', 'Grosses R_L: wenig Strom, kaum Verlust an R_i, U fast U_0.'],
    loesung: () => [
      'a) Spannungsanpassung, zum Beispiel im Stromnetz. Der Wirkungsgrad ist hoch.',
      'b) Stromanpassung, zum Beispiel beim Laden von Akkus oder in der Messtechnik.',
      'c) Leistungsanpassung, zum Beispiel bei Antennen. Der Wirkungsgrad ist 50 %.',
    ],
  }),

  // ---------- Galvanische Elemente (S. 61) ----------
  // Potenziale: Cu +0,34 V und Zn −0,76 V aus Fachkunde Elektrotechnik S. 61, Al −1,67 V aus Tabellenbuch Metall S. 210.
  task({
    id: 'wsq17', karte: 'galvanisch', stufe: 1, familie: 'bild', src: FKE + '61',
    title: 'Zelle: Wo ist der Pluspol?',
    gen: () => ({ un: pick([{ n: 'Zn', e: -0.76 }, { n: 'Al', e: -1.67 }]), cuRechts: pick([true, false]), o: ord(2, 3, 3) }),
    draw: (p) => zelle({ links: p.cuRechts ? p.un.n : 'Cu', rechts: p.cuRechts ? 'Cu' : p.un.n, pole: false }),
    loesungsbild: (p) => zelle({ links: p.cuRechts ? p.un.n : 'Cu', rechts: p.cuRechts ? 'Cu' : p.un.n, plusRechts: p.cuRechts }),
    text: (p) => `Zwei Metalle stehen in einer leitenden Flüssigkeit. Kupfer (Cu) hat das Potenzial +0,34 V, ${p.un.n === 'Zn' ? 'Zink (Zn)' : 'Aluminium (Al)'} hat ${fmt(p.un.e)} V. a) Welches Metall ist der Pluspol? b) Welche Energie wird umgewandelt? c) Was passiert, wenn beide Elektroden aus Kupfer sind?`,
    asks: (p) => [
      W('a) Pluspol', p.o[0], 'Cu', [[p.un.n, `${p.un.n} ist unedler und hat das tiefere Potenzial. Es ist der Minuspol.`]]),
      W('b) Umwandlung', p.o[1], 'chemische in elektrische', [
        ['elektrische in chemische', 'Das passiert beim Laden eines Akkus, also umgekehrt.'],
        ['thermische in elektrische', 'Die Zelle braucht keine Wärmequelle. Die Reaktion an den Metallen liefert die Energie.'],
      ]),
      W('c) zweimal Kupfer', p.o[2], 'Es entsteht keine Spannung.', [
        ['Die Spannung wird doppelt.', 'Es zählt die Differenz der Potenziale: 0,34 V − 0,34 V = 0 V.'],
        ['Es bleiben 0,34 V übrig.', '0,34 V gilt nur gegen Wasserstoff. Zwei gleiche Metalle haben die Differenz 0 V.'],
      ]),
    ],
    tipps: () => ['Das edlere Metall hat das höhere Potenzial.', 'Die Spannung ist immer ein Unterschied zwischen zwei Potenzialen.'],
    loesung: (p) => [
      `a) Cu ist edler: +0,34 V ist höher als ${fmt(p.un.e)} V. Cu ist der Pluspol, ${p.un.n} der Minuspol.`,
      'b) Eine Zelle wandelt chemische Energie in elektrische um.',
      'c) Gleiche Metalle haben das gleiche Potenzial. Die Differenz ist 0 V. Es braucht zwei verschiedene Metalle.',
    ],
  }),

  task({
    id: 'wsq18', karte: 'galvanisch', stufe: 2, familie: 'kette', src: FKE + '61, Al: Tabellenbuch Metall S. 210',
    title: 'Batterie aus mehreren Zellen',
    gen: () => ({ un: pick([{ n: 'Zn', e: -0.76 }, { n: 'Al', e: -1.67 }]), n: pick([3, 4, 5, 6, 8]) }),
    draw: (p) => zellenReihe({ n: `${p.n} Zellen`, uz: 'U_Z = ?', U: 'U_0 = ?' }),
    text: (p) => `Eine Zelle besteht aus Kupfer (${l('+0,34 V')}) und ${p.un.n === 'Zn' ? 'Zink' : 'Aluminium'} (${l(fmt(p.un.e) + ' V')}). ${p.n} solche Zellen liegen in Reihe. Rechne mit den Tabellenwerten. a) Wie gross ist die Spannung ${l('U_Z')} einer Zelle? b) Wie gross ist die Quellenspannung ${l('U_0')} der ganzen Batterie?`,
    asks: (p) => [{ k: 'a) U_Z', unit: 'V', v: 0.34 - p.un.e }, { k: 'b) U_0', unit: 'V', v: p.n * (0.34 - p.un.e) }],
    fehler: (p) => [
      { ask: 0, v: Math.abs(0.34 + p.un.e), msg: 'Minus mal minus gibt plus: 0,34 V − (−…) V. Die Beträge addieren sich.' },
      { ask: 1, v: 0.34 - p.un.e, msg: 'Das ist nur eine Zelle. In Reihe addieren sich die Spannungen.' },
    ],
    tipps: () => ['Edles Potenzial minus unedles Potenzial.', 'Achte auf das Minuszeichen: minus (minus) gibt plus.', 'Zellen in Reihe: Spannungen addieren.'],
    loesung: (p) => {
      const u = 0.34 - p.un.e;
      return [
        `Formel ohne Zahlen: ${eq(`${l('U_Z')} = φ_edel − φ_unedel`)}, ${eq(`${l('U_0')} = n · ${l('U_Z')}`)}`,
        `a) ${eq(`${l('U_Z')} = 0,34 V − (${fmt(p.un.e)} V) = ${l(fmt(u) + ' V')}`)}`,
        `b) ${eq(`${l('U_0')} = ${p.n} · ${fmt(u)} V = ${l(fmt(p.n * u) + ' V')}`)}`,
        'In der Praxis ist die Spannung oft kleiner, zum Beispiel wegen einer Oxidschicht auf dem Metall.',
      ];
    },
  }),

  task({
    id: 'wsq19', karte: 'galvanisch', stufe: 2, familie: 'umgekehrt', src: FKE + '61',
    title: 'Brennstoffzellen stapeln',
    gen: () => ({ uz: pick([0.6, 0.7, 0.8, 0.9]), n: pick([30, 40, 60, 80, 120, 150]), o: ord(3, 3) }),
    draw: (p) => zellenReihe({ n: 'n = ?', uz: `${fmt(p.uz)} V`, U: `${fmt(p.uz * p.n)} V` }),
    text: (p) => `Eine Brennstoffzelle liefert unter Last ${l(fmt(p.uz) + ' V')}. Ein Stapel (Stack) soll ${l(fmt(p.uz * p.n) + ' V')} liefern. a) Wie viele Zellen braucht es in Reihe? b) Was entsteht in der Zelle als Abfall? c) Was unterscheidet die Brennstoffzelle von einer Batterie?`,
    asks: (p) => [
      { k: 'a) Anzahl Zellen', unit: '', v: p.n },
      W('b) Abfall', p.o[0], 'Wasser', [
        ['Sauerstoff', 'Sauerstoff wird zugeführt und verbraucht.'],
        ['Kohlendioxid', 'Dafür bräuchte es Kohlenstoff. Hier reagieren nur Wasserstoff und Sauerstoff.'],
      ]),
      W('c) Unterschied', p.o[1], 'Der Brennstoff wird ständig zugeführt.', [
        ['Die Elektroden werden ständig verbraucht.', 'Das passiert in einer Batterie. In der Brennstoffzelle verändern sich die Elektroden nicht.'],
        ['Der Brennstoff wird mit Flamme verbrannt.', 'Es gibt keine Flamme. Die Energie wird direkt elektrisch frei, dazu etwas Wärme.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.uz * p.n * p.uz, msg: 'Teilen, nicht malnehmen: n = U : U_Z.' }],
    tipps: () => ['In Reihe addieren sich die Spannungen der Zellen.', 'Wasserstoff und Sauerstoff verbinden sich. Was entsteht daraus?'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq(`n = ${l('U')} : ${l('U_Z')}`)}`,
      `a) ${eq(`n = ${fmt(p.uz * p.n)} V : ${fmt(p.uz)} V = ${p.n}`)}`,
      'b) Aus Wasserstoff und Sauerstoff entsteht Wasser.',
      'c) Wasserstoff und Sauerstoff strömen ständig nach. Solange das so ist, liefert die Zelle Strom.',
    ],
  }),
]);
