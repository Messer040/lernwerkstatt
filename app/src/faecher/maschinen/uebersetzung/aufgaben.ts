// Aufgaben zum Kapitel Zahnräder: Übersetzung (Stirnräder, ein- und mehrstufig).
// i = z_2 : z_1 = n_1 : n_2 = d_2 : d_1. Mehrstufig: i_ges = i_1 · i_2 · … Drehmoment: M_2 = M_1 · i · η.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, l, m, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import * as B from './bilder';
import { kupplung } from '../getriebearten/schaltgetriebe';
import { erst as buch } from '../../../core/erst';
import { getriebe } from '../getriebearten/bilder';
import { mischen as gemischt } from '../../../core/zahl';

const MOTOR = [710, 940, 1440, 1450, 2850, 2900] as const;
const MODUL = [1, 1.5, 2, 2.5, 3, 4] as const;
const PI = Math.PI;
const rpm = (x: number) => fmt(x) + ' /min';

/** Reihenfolge der Antworten mischen. Die richtige Antwort steht in der Eingabe an erster Stelle. */
function mischen(opts: string[], why: (string | undefined)[]): { opts: string[]; a: number; why: (string | undefined)[] } {
  const idx = gemischt(opts.map((_, i) => i));
  return { opts: idx.map((i) => opts[i]), a: idx.indexOf(0), why: idx.map((i) => why[i]) };
}
const auswahl = (k: string, x: { opts: string[]; a: number; why: (string | undefined)[] }): ChoiceAsk => ({ kind: 'choice', k, ...x });

const DREH = ['im Uhrzeigersinn', 'gegen den Uhrzeigersinn'];
const sinn = (cw: boolean) => (cw ? DREH[0] : DREH[1]);

const F = {
  i: eq('i = z_2 : z_1 = ' + v('n_1 : n_2')),
  n2: eq(v('n_2') + ' = ' + v('n_1') + ' : i'),
  ig: eq('i_ges = i_1 · i_2'),
  M: eq(m('M_2') + ' = ' + m('M_1') + ' · i · η'),
};

const LISTE: Task[] = [
  // ---------- Einstufig: i, Drehzahl, Zähnezahl ----------

  task({
    id: 'u1', karte: 'einstufig', stufe: 1, familie: 'rechnen',
    title: 'Übersetzung und Drehzahl',
    gen: () => { const z1 = rng(14, 30, 1); return { z1, z2: z1 + rng(10, 60, 1), n1: pick(MOTOR) }; },
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [rpm(p.n1), 'n_2 = ?'], frage: [1] }),
    text: (p) => `Das treibende Rad hat z_1 = ${p.z1} Zähne und dreht mit ${v('n_1 = ' + rpm(p.n1))}. Das getriebene Rad hat z_2 = ${p.z2} Zähne. Berechne a) die Übersetzung i und b) die Drehzahl n_2.`,
    asks: (p) => [
      { k: 'a) i', unit: '', v: p.z2 / p.z1 },
      { k: 'b) n_2', unit: '1/min', v: (p.n1 * p.z1) / p.z2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.z1 / p.z2, msg: 'Verkehrt herum. i = z_2 : z_1, das getriebene Rad steht oben.' },
      { ask: 1, v: (p.n1 * p.z2) / p.z1, msg: 'Das grosse Rad dreht langsamer. Teile durch i: n_2 = n_1 : i.' },
    ],
    tipps: (p) => [
      'Treibend = Index 1, getrieben = Index 2. Das grössere Rad dreht langsamer.',
      `i = z_2 : z_1 = ${p.z2} : ${p.z1}`,
      `n_2 = n_1 : i = ${fmt(p.n1)} /min : ${fmt(p.z2 / p.z1)}`,
    ],
    loesung: (p) => [
      `Formel: ${F.i}`,
      `a) ${eq('i = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.z2 / p.z1))}`,
      `b) ${eq(v('n_2') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(p.z2 / p.z1) + ' = ' + v(rpm((p.n1 * p.z1) / p.z2)))}`,
      'Kontrolle: i > 1, also ins Langsame. n_2 ist kleiner als n_1.',
    ],
  }),

  task({
    id: 'u23', karte: 'einstufig', stufe: 1, familie: 'rechnen', src: 'nach Buch Aufgabe 4.6.2',
    title: 'Einstufiges Zahnradgetriebe: i und n_2',
    gen: buch({ z1: 17, z2: 68, n1: 1400 }, () => { const z1 = rng(14, 25, 1); return { z1, z2: z1 * pick([2, 3, 4, 5]) + pick([0, 0, 3, 7]), n1: pick([1400, ...MOTOR]) }; }),
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [rpm(p.n1), 'n_2 = ?'], frage: [1] }),
    text: (p) => `Ein einstufiges Zahnrädergetriebe hat ${v('n_1 = ' + rpm(p.n1))}, z_1 = ${p.z1} und z_2 = ${p.z2}. Berechnen Sie die Übersetzung i und die Drehzahl n_2.`,
    asks: (p) => [
      { k: 'a) i', unit: '', v: p.z2 / p.z1 },
      { k: 'b) n_2', unit: '1/min', v: (p.n1 * p.z1) / p.z2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.z1 / p.z2, msg: 'Verkehrt herum. i = z_2 : z_1, das getriebene Rad steht oben.' },
      { ask: 1, v: (p.n1 * p.z2) / p.z1, msg: 'Das grosse Rad dreht langsamer. n_2 = n_1 : i, nicht n_1 · i.' },
    ],
    tipps: (p) => [
      'Rad 1 treibt, Rad 2 wird getrieben. Das grössere Rad dreht langsamer.',
      `i = z_2 : z_1 = ${p.z2} : ${p.z1}`,
      `n_2 = n_1 : i = ${fmt(p.n1)} /min : ${fmt(p.z2 / p.z1)}`,
    ],
    loesung: (p) => [
      `Formel: ${F.i}`,
      `a) ${eq('i = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.z2 / p.z1))}`,
      `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + v(rpm(p.n1)) + ' : ' + fmt(p.z2 / p.z1) + ' = ' + v(rpm((p.n1 * p.z1) / p.z2)))}`,
      `Kontrolle: n_2 · z_2 = n_1 · z_1 = ${fmt(p.n1 * p.z1)}. Beide Räder haben am Teilkreis die gleiche Geschwindigkeit.`,
    ],
  }),

  task({
    id: 'u2', karte: 'einstufig', stufe: 2, familie: 'umgekehrt',
    title: 'Zähnezahl für eine gewünschte Drehzahl',
    gen: () => { const z1 = rng(16, 30, 2), i = pick([1.5, 2, 2.5, 3, 4]), n1 = pick(MOTOR); return { z1, i, n1, n2: n1 / i }; },
    draw: (p) => B.reihe({ zs: [p.z1, p.z1 * p.i], cw: false, oben: [`z_1 = ${p.z1}`, 'z_2 = ?'], unten: [rpm(p.n1), rpm(p.n2)] }),
    text: (p) => `Ein Motor dreht mit ${v('n_1 = ' + rpm(p.n1))}. Sein Ritzel hat z_1 = ${p.z1} Zähne. Die Arbeitswelle soll mit ${v('n_2 = ' + rpm(p.n2))} drehen. Wie viele Zähne braucht das Rad auf der Arbeitswelle?`,
    asks: (p) => [{ k: 'z_2', unit: '', v: p.z1 * p.i }],
    fehler: (p) => [
      { ask: 0, v: p.z1 / p.i, msg: 'Zu klein. Die Arbeitswelle dreht langsamer, also braucht sie das grössere Rad: z_2 = z_1 · n_1 : n_2.' },
    ],
    tipps: (p) => [
      'Zähne und Drehzahlen stehen umgekehrt im Verhältnis: z_2 : z_1 = n_1 : n_2.',
      `Zuerst i = n_1 : n_2 = ${fmt(p.n1)} : ${fmt(p.n2)}`,
      'Dann z_2 = i · z_1. Das Resultat muss eine ganze Zahl sein.',
    ],
    loesung: (p) => [
      `${eq('i = ' + v('n_1 : n_2') + ' = ' + fmt(p.n1) + ' : ' + fmt(p.n2) + ' = ' + fmt(p.i))}`,
      `${eq('z_2 = i · z_1 = ' + fmt(p.i) + ' · ' + p.z1 + ' = ' + fmt(p.z1 * p.i))}`,
    ],
  }),

  task({
    id: 'u3', karte: 'einstufig', stufe: 2, familie: 'rechnen',
    title: 'Umfangsgeschwindigkeit am Teilkreis',
    gen: () => ({ m: pick(MODUL), z1: rng(15, 30, 1), z2: rng(40, 90, 1), n1: pick(MOTOR) }),
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [`z_1 = ${p.z1}`, `z_2 = ${p.z2}`], unten: [rpm(p.n1), ''] }),
    text: (p) => `Ein Radpaar hat den Modul ${l('m = ' + fmt(p.m) + ' mm')}. Das Ritzel (z_1 = ${p.z1}) dreht mit ${v('n_1 = ' + rpm(p.n1))}, das Rad hat z_2 = ${p.z2}. a) Wie gross ist die Umfangsgeschwindigkeit v am Teilkreis in m/s? b) Wie gross ist n_2?`,
    asks: (p) => [
      { k: 'a) v', unit: 'm/s', v: (PI * p.m * p.z1 * p.n1) / 60000 },
      { k: 'b) n_2', unit: '1/min', v: (p.n1 * p.z1) / p.z2 },
    ],
    fehler: (p) => {
      const vv = (PI * p.m * p.z1 * p.n1) / 60000;
      return [
        { ask: 0, v: vv * 60, msg: 'Das ist m/min. Für m/s noch durch 60 teilen.' },
        { ask: 0, v: vv * 1000, msg: 'd ist in mm. Zuerst in m umrechnen (durch 1000).' },
        { ask: 0, v: (PI * p.m * p.z2 * p.n1) / 60000, msg: 'Du hast d_2 mit n_1 kombiniert. Nimm d und n vom gleichen Rad.' },
      ];
    },
    tipps: (p) => [
      'Beide Teilkreise rollen aufeinander ab. Sie haben die gleiche Umfangsgeschwindigkeit.',
      `d_1 = m · z_1 = ${fmt(p.m * p.z1)} mm = ${fmt(p.m * p.z1 / 1000, 4)} m`,
      'v = π · d_1 · n_1, dann von m/min durch 60 in m/s.',
    ],
    loesung: (p) => {
      const d1 = (p.m * p.z1) / 1000;
      return [
        `${eq(l('d_1') + ' = m · z_1 = ' + fmt(p.m) + ' mm · ' + p.z1 + ' = ' + l(fmt(d1 * 1000) + ' mm'))}`,
        `a) ${eq(v('v') + ' = π · ' + l('d_1') + ' · ' + v('n_1') + ' = π · ' + fmt(d1, 4) + ' m · ' + fmt(p.n1) + ' /min = ' + fmt(PI * d1 * p.n1) + ' m/min = ' + v(fmt((PI * d1 * p.n1) / 60) + ' m/s'))}`,
        `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' · z_1 : z_2 = ' + v(rpm((p.n1 * p.z1) / p.z2)))}`,
        'Kontrolle: v = π · d_2 · n_2 gibt denselben Wert.',
      ];
    },
  }),

  task({
    id: 'u4', karte: 'einstufig', stufe: 1, familie: 'waswaere',
    title: 'Was wäre, wenn das Ritzel doppelt so viele Zähne hätte?',
    gen: () => {
      const z1 = rng(14, 24, 1);
      return {
        z1, z2: rng(50, 80, 1),
        w: mischen(
          ['n_2 wird doppelt so gross.', 'n_2 wird halb so gross.', 'n_2 bleibt gleich.', 'n_2 wird viermal so gross.'],
          [undefined, 'Mehr Zähne am Ritzel heisst: i = z_2 : z_1 wird kleiner. Dann dreht das Rad schneller.', 'Die Übersetzung ändert sich, also auch n_2.', 'n_2 ist proportional zu z_1. Doppelt z_1 gibt doppelt n_2, nicht viermal.'],
        ),
      };
    },
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [`z_1 = ${p.z1} → ${2 * p.z1}`, `z_2 = ${p.z2}`], nurErster: true }),
    text: (p) => `Ein Ritzel mit ${p.z1} Zähnen treibt ein Rad mit ${p.z2} Zähnen. Der Motor dreht gleich schnell weiter. Das Ritzel wird durch eines mit ${2 * p.z1} Zähnen ersetzt (das Rad bleibt, der Achsabstand wird angepasst). Was passiert mit der Drehzahl n_2?`,
    asks: (p) => [auswahl('Aussage', p.w)],
    tipps: () => ['n_2 = n_1 · z_1 : z_2', 'Was passiert mit dem Bruch, wenn z_1 doppelt so gross wird?', 'n_1 und z_2 bleiben gleich.'],
    loesung: (p) => [
      `Vorher: ${eq('i = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.z2 / p.z1))}. Nachher: ${eq('i = ' + p.z2 + ' : ' + 2 * p.z1 + ' = ' + fmt(p.z2 / (2 * p.z1)))}.`,
      'Die Übersetzung halbiert sich. Darum dreht das Rad doppelt so schnell.',
    ],
  }),

  task({
    id: 'u5', karte: 'einstufig', stufe: 2, familie: 'begruenden',
    title: 'Ins Langsame oder ins Schnelle?',
    gen: () => {
      const z2 = rng(15, 25, 1), z1 = z2 + rng(15, 40, 1);
      return {
        z1, z2,
        w: mischen(
          ['Ins Schnelle: n_2 grösser, M_2 kleiner als am Antrieb.', 'Ins Langsame: n_2 kleiner, M_2 grösser als am Antrieb.', 'Ins Schnelle: n_2 grösser, M_2 grösser als am Antrieb.', 'Weder noch: n_2 und M_2 bleiben gleich.'],
          [undefined, 'Hier treibt das grosse Rad das kleine. i = z_2 : z_1 ist kleiner als 1.', 'Mehr Drehzahl und mehr Drehmoment zugleich gibt es nicht. Die Leistung bleibt (fast) gleich.', 'Bei verschiedenen Zähnezahlen ändern sich n und M immer.'],
        ),
      };
    },
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: false, oben: [`z_1 = ${p.z1} (treibt)`, `z_2 = ${p.z2}`], nurErster: true }),
    text: (p) => `Das treibende Rad hat ${p.z1} Zähne, das getriebene Rad ${p.z2} Zähne. Die Übersetzung ist ${eq('i = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.z2 / p.z1))}. Was stimmt?`,
    asks: (p) => [auswahl('Aussage', p.w)],
    tipps: () => ['i > 1 heisst ins Langsame, i < 1 heisst ins Schnelle.', 'Die Leistung P = M · ω bleibt (ohne Verluste) gleich.', 'Steigt die Drehzahl, muss das Drehmoment sinken.'],
    loesung: (p) => [
      `${eq('i = ' + fmt(p.z2 / p.z1))} < 1: Übersetzung ins Schnelle.`,
      `${eq(v('n_2') + ' = ' + v('n_1') + ' : i')} wird grösser, ${eq(m('M_2') + ' = ' + m('M_1') + ' · i · η')} wird kleiner.`,
    ],
  }),

  task({
    id: 'u6', karte: 'einstufig', stufe: 1, familie: 'schaetzen',
    title: 'Kopfrechnen: Drehzahl am Rad',
    gen: () => {
      const n1 = pick([1500, 3000, 1200, 900]), k = pick([2, 3, 4, 5, 6]), z1 = pick([12, 15, 18, 20]);
      const r = n1 / k;
      return {
        n1, k, z1,
        w: mischen(
          [`etwa ${fmt(r)} /min`, `etwa ${fmt(n1 * k)} /min`, `etwa ${fmt(r / k)} /min`, `etwa ${fmt(n1 - k * 100)} /min`],
          [undefined, 'Das grosse Rad dreht langsamer, nicht schneller.', 'Du hast zweimal durch i geteilt.', 'Übersetzungen werden geteilt, nicht abgezogen.'],
        ),
      };
    },
    draw: (p) => B.reihe({ zs: [p.z1, p.z1 * p.k], cw: true, unten: [rpm(p.n1), 'n_2 ≈ ?'], frage: [1] }),
    text: (p) => `Ohne Rechner: Ein Ritzel mit ${p.z1} Zähnen dreht mit ${v(rpm(p.n1))}. Es treibt ein Rad mit ${p.z1 * p.k} Zähnen. Wie schnell dreht das Rad ungefähr?`,
    asks: (p) => [auswahl('Schätzung', p.w)],
    tipps: (p) => ['Wie oft passt z_1 in z_2?', `${p.z1 * p.k} : ${p.z1} = ${p.k}`, `Teile ${p.n1} durch ${p.k}.`],
    loesung: (p) => [`${eq('i = ' + p.z1 * p.k + ' : ' + p.z1 + ' = ' + p.k)}`, `${eq(v('n_2') + ' = ' + p.n1 + ' : ' + p.k + ' = ' + v(rpm(p.n1 / p.k)))}`],
  }),

  task({
    id: 'u7', karte: 'einstufig', stufe: 3, familie: 'kette',
    title: 'Radpaar aus Achsabstand und Übersetzung',
    gen: () => { const mm = pick(MODUL), z1 = rng(16, 30, 2), i = pick([1.5, 2, 2.5, 3]); return { mm, z1, i, z2: z1 * i, a: (mm * (z1 + z1 * i)) / 2 }; },
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: ['z_1 = ?', 'z_2 = ?'], nurErster: true }),
    text: (p) => `Zwei Wellen haben den Achsabstand ${l('a = ' + fmt(p.a, 3) + ' mm')}. Sie sollen mit Zahnrädern vom Modul ${l('m = ' + fmt(p.mm) + ' mm')} und der Übersetzung i = ${fmt(p.i)} verbunden werden. Wie viele Zähne haben a) das Ritzel z_1 und b) das Rad z_2?`,
    asks: (p) => [
      { k: 'a) z_1', unit: '', v: p.z1 },
      { k: 'b) z_2', unit: '', v: p.z2 },
    ],
    fehler: (p) => [
      { ask: 0, v: (2 * p.a) / p.mm, msg: 'Das ist z_1 + z_2 zusammen. Teile noch durch (1 + i).' },
      { ask: 0, v: (2 * p.a) / (p.mm * p.i), msg: 'Im Nenner steht 1 + i, nicht nur i. z_1 + z_2 = z_1 · (1 + i).' },
      { ask: 0, v: p.a / (p.mm * (1 + p.i)), msg: 'Der Faktor 2 fehlt: a = m · (z_1 + z_2) : 2.' },
    ],
    tipps: (p) => [
      'Achsabstand: a = m · (z_1 + z_2) : 2. Übersetzung: z_2 = i · z_1.',
      `Zuerst z_1 + z_2 = 2 · a : m = ${fmt((2 * p.a) / p.mm)}`,
      `z_1 + i · z_1 = z_1 · (1 + i), also z_1 = ${fmt((2 * p.a) / p.mm)} : ${fmt(1 + p.i)}`,
    ],
    loesung: (p) => [
      `${eq('z_1 + z_2 = 2 · ' + l('a') + ' : m = 2 · ' + fmt(p.a, 3) + ' : ' + fmt(p.mm) + ' = ' + fmt(p.z1 + p.z2))}`,
      `${eq('z_1 · (1 + i) = ' + fmt(p.z1 + p.z2))} → ${eq('z_1 = ' + fmt(p.z1 + p.z2) + ' : ' + fmt(1 + p.i) + ' = ' + p.z1)}`,
      `${eq('z_2 = i · z_1 = ' + fmt(p.i) + ' · ' + p.z1 + ' = ' + p.z2)}`,
      `Probe: ${eq(fmt(p.mm) + ' · (' + p.z1 + ' + ' + p.z2 + ') : 2 = ' + fmt(p.a, 3) + ' mm')}`,
    ],
  }),

  // ---------- Drehsinn und Zwischenrad ----------

  task({
    id: 'u8', karte: 'drehsinn', stufe: 1, familie: 'bild',
    title: 'In welche Richtung dreht das Rad?',
    gen: () => ({ z1: rng(14, 26, 1), z2: rng(28, 50, 1), cw: Math.random() < 0.5 }),
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: p.cw, frage: [1] }),
    text: (p) => `Rad 1 dreht ${sinn(p.cw)} (Pfeil). In welche Richtung dreht Rad 2?`,
    asks: (p) => [{
      kind: 'choice', k: 'Rad 2 dreht',
      opts: [DREH[0], DREH[1]],
      a: p.cw ? 1 : 0,
      why: p.cw ? ['Aussenverzahnte Räder drehen immer gegeneinander.', undefined] : [undefined, 'Aussenverzahnte Räder drehen immer gegeneinander.'],
    }],
    tipps: () => ['Schau auf die Stelle, wo die Zähne ineinandergreifen.', 'Dort bewegen sich beide Zähne in dieselbe Richtung.', 'Darum drehen zwei aussenverzahnte Räder gegensinnig.'],
    loesung: (p) => [`Rad 2 dreht ${sinn(!p.cw)}.`, 'Regel: Jedes weitere Rad in der Reihe kehrt den Drehsinn um.'],
  }),

  task({
    id: 'u9', karte: 'drehsinn', stufe: 2, familie: 'rechnen',
    title: 'Zwischenrad',
    gen: () => ({ z1: rng(15, 28, 1), zz: rng(18, 40, 1), z3: rng(35, 70, 1), n1: pick(MOTOR), cw: Math.random() < 0.5 }),
    draw: (p) => B.reihe({ zs: [p.z1, p.zz, p.z3], cw: p.cw, oben: [`z_1 = ${p.z1}`, `z_Z = ${p.zz}`, `z_3 = ${p.z3}`], unten: [rpm(p.n1), '', 'n_3 = ?'], frage: [1, 2] }),
    text: (p) => `Rad 1 (z_1 = ${p.z1}, ${v('n_1 = ' + rpm(p.n1))}) treibt über ein Zwischenrad (z_Z = ${p.zz}) das Rad 3 (z_3 = ${p.z3}). Berechne a) die Übersetzung i von Rad 1 zu Rad 3, b) die Drehzahl n_3. c) Rad 1 dreht ${sinn(p.cw)}. Wie dreht Rad 3?`,
    asks: (p) => [
      { k: 'a) i', unit: '', v: p.z3 / p.z1 },
      { k: 'b) n_3', unit: '1/min', v: (p.n1 * p.z1) / p.z3 },
      { kind: 'choice', k: 'c) Rad 3 dreht', opts: [DREH[0], DREH[1]], a: p.cw ? 0 : 1, why: p.cw ? [undefined, 'Zwei Wechsel (1→Z, Z→3) heben sich auf. Rad 3 dreht wie Rad 1.'] : ['Zwei Wechsel (1→Z, Z→3) heben sich auf. Rad 3 dreht wie Rad 1.', undefined] },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.zz / p.z1) * p.z3, msg: 'Die Zähnezahl des Zwischenrades kürzt sich weg: i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1.' },
      { ask: 0, v: p.zz / p.z1, msg: 'Das ist nur die Übersetzung bis zum Zwischenrad. Gefragt ist bis Rad 3.' },
      { ask: 1, v: (p.n1 * p.z1) / p.zz, msg: 'Das ist die Drehzahl des Zwischenrades. Rad 3 hat n_3 = n_1 · z_1 : z_3.' },
    ],
    tipps: (p) => [
      'Ein Zwischenrad ändert nur den Drehsinn, nicht die Übersetzung.',
      `i = (z_Z : z_1) · (z_3 : z_Z). z_Z kürzt sich weg: i = z_3 : z_1 = ${p.z3} : ${p.z1}`,
      'n_3 = n_1 : i. Drehsinn: Jedes Rad in der Reihe kehrt ihn um.',
    ],
    loesung: (p) => [
      `a) ${eq('i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1 = ' + p.z3 + ' : ' + p.z1 + ' = ' + fmt(p.z3 / p.z1))}`,
      `b) ${eq(v('n_3') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(p.z3 / p.z1) + ' = ' + v(rpm((p.n1 * p.z1) / p.z3)))}`,
      `c) Rad 1 ${sinn(p.cw)}, Zwischenrad ${sinn(!p.cw)}, Rad 3 ${sinn(p.cw)}.`,
    ],
  }),

  task({
    id: 'u10', karte: 'drehsinn', stufe: 1, familie: 'begruenden',
    title: 'Wozu ein Zwischenrad?',
    gen: () => ({
      z: [rng(15, 24, 1), rng(16, 30, 1), rng(30, 50, 1)],
      w: mischen(
        ['Es kehrt den Drehsinn um, die Übersetzung bleibt gleich.', 'Es vergrössert die Übersetzung um z_Z : z_1.', 'Es verkleinert die Übersetzung um z_1 : z_Z.', 'Es ändert weder Drehsinn noch Übersetzung.'],
        [undefined, 'z_Z steht einmal im Zähler und einmal im Nenner. Es kürzt sich weg.', 'z_Z kürzt sich weg. Die Übersetzung bleibt z_3 : z_1.', 'Der Drehsinn ändert sich: Mit Zwischenrad dreht Rad 3 wie Rad 1.'],
      ),
    }),
    draw: (p) => B.reihe({ zs: p.z, cw: true, oben: ['Rad 1', 'Rad Z', 'Rad 3'] }),
    text: () => 'Zwischen zwei Zahnrädern sitzt ein drittes Rad, ein Zwischenrad (im Bild Rad Z). Was bewirkt es?',
    asks: (p) => [auswahl('Aussage', p.w)],
    tipps: () => ['Schreibe die Gesamtübersetzung als Produkt der zwei Paare.', 'i = (z_Z : z_1) · (z_3 : z_Z)', 'Was passiert mit z_Z? Und wie oft wechselt der Drehsinn?'],
    loesung: () => [
      `${eq('i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1')}. Das Zwischenrad kürzt sich weg.`,
      'Der Drehsinn wechselt zweimal. Rad 3 dreht wie Rad 1. Ohne Zwischenrad würde es gegensinnig drehen.',
      'Nebenbei überbrückt ein Zwischenrad einen grösseren Achsabstand.',
    ],
  }),

  task({
    id: 'u11', karte: 'drehsinn', stufe: 2, familie: 'bild',
    title: 'Räderzug: Drehsinn und Drehzahl am letzten Rad',
    gen: () => {
      const anz = pick([3, 4]);
      const zs = Array.from({ length: anz }, (_, i) => (i === 0 ? rng(14, 22, 1) : rng(16, 34, 1)));
      return { zs, n1: pick(MOTOR), cw: Math.random() < 0.5 };
    },
    draw: (p) => B.reihe({ zs: p.zs, cw: p.cw, frage: [p.zs.length - 1], nurErster: true, unten: [rpm(p.n1)] }),
    text: (p) => `Im Bild greifen ${p.zs.length} Räder ineinander. Rad 1 dreht ${sinn(p.cw)} mit ${v('n_1 = ' + rpm(p.n1))}. a) Wie dreht das letzte Rad? b) Mit welcher Drehzahl dreht es?`,
    asks: (p) => {
      const gleich = p.zs.length % 2 === 1;
      const richtig = gleich ? p.cw : !p.cw;
      return [
        { kind: 'choice', k: 'a) Letztes Rad dreht', opts: [DREH[0], DREH[1]], a: richtig ? 0 : 1, why: richtig ? [undefined, 'Zähle die Wechsel: Jedes Paar kehrt den Drehsinn um.'] : ['Zähle die Wechsel: Jedes Paar kehrt den Drehsinn um.', undefined] },
        { k: `b) n_${p.zs.length}`, unit: '1/min', v: (p.n1 * p.zs[0]) / p.zs[p.zs.length - 1] },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: (p.n1 * p.zs[p.zs.length - 2]) / p.zs[p.zs.length - 1], msg: 'Nur das letzte Paar reicht nicht. Die Zwischenräder kürzen sich weg: n = n_1 · z_1 : z_letzt.' },
      { ask: 1, v: (p.n1 * p.zs[p.zs.length - 1]) / p.zs[0], msg: 'Verkehrt herum. n_letzt = n_1 · z_1 : z_letzt.' },
    ],
    tipps: (p) => [
      'Jedes Paar kehrt den Drehsinn um. Alle Räder dazwischen sind Zwischenräder.',
      `Es gibt ${p.zs.length - 1} Paare, also ${p.zs.length - 1} Wechsel.`,
      `Für die Drehzahl zählen nur z_1 = ${p.zs[0]} und z_${p.zs.length} = ${p.zs[p.zs.length - 1]}.`,
    ],
    loesung: (p) => {
      const L = p.zs.length, zl = p.zs[L - 1];
      return [
        `a) ${L - 1} Wechsel. ${L - 1 === 2 ? 'Gerade Zahl' : 'Ungerade Zahl'}: Das letzte Rad dreht ${sinn(L % 2 === 1 ? p.cw : !p.cw)}.`,
        `b) ${eq('i = z_' + L + ' : z_1 = ' + zl + ' : ' + p.zs[0] + ' = ' + fmt(zl / p.zs[0]))}, ${eq(v('n_' + L) + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(zl / p.zs[0]) + ' = ' + v(rpm((p.n1 * p.zs[0]) / zl)))}`,
      ];
    },
  }),

  // ---------- Mehrstufig ----------

  task({
    id: 'u12', karte: 'mehrstufig', stufe: 2, familie: 'rechnen',
    title: 'Zweistufiges Getriebe',
    gen: () => ({ z1: rng(14, 22, 1), z2: rng(40, 70, 1), z3: rng(15, 24, 1), z4: rng(45, 75, 1), n1: pick(MOTOR) }),
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab = ?' }),
    text: (p) => `Ein zweistufiges Stirnradgetriebe hat z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}. Der Motor dreht mit ${v('n_1 = ' + rpm(p.n1))}. Berechne a) i_1, b) i_2, c) die Gesamtübersetzung i_ges, d) die Abtriebsdrehzahl n_ab.`,
    asks: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3;
      return [
        { k: 'a) i_1', unit: '', v: i1 },
        { k: 'b) i_2', unit: '', v: i2 },
        { k: 'c) i_ges', unit: '', v: i1 * i2 },
        { k: 'd) n_ab', unit: '1/min', v: p.n1 / (i1 * i2) },
      ];
    },
    fehler: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3;
      return [
        { ask: 2, v: i1 + i2, msg: 'Stufen hintereinander werden multipliziert, nicht addiert: i_ges = i_1 · i_2.' },
        { ask: 3, v: p.n1 / (i1 + i2), msg: 'i_ges ist das Produkt i_1 · i_2, nicht die Summe.' },
        { ask: 3, v: p.n1 / i1, msg: 'Das ist erst die Zwischenwelle. Teile noch durch i_2.' },
      ];
    },
    tipps: () => [
      'Jede Stufe hat ihre eigene Übersetzung. Hintereinander werden sie multipliziert.',
      'i_1 = z_2 : z_1, i_2 = z_4 : z_3',
      'i_ges = i_1 · i_2, n_ab = n_1 : i_ges',
    ],
    loesung: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3;
      return [
        `a) ${eq('i_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(i1))}`,
        `b) ${eq('i_2 = ' + p.z4 + ' : ' + p.z3 + ' = ' + fmt(i2))}`,
        `c) ${eq('i_ges = ' + fmt(i1) + ' · ' + fmt(i2) + ' = ' + fmt(i1 * i2))}`,
        `d) ${eq(v('n_ab') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(i1 * i2) + ' = ' + v(rpm(p.n1 / (i1 * i2))))}`,
      ];
    },
  }),

  task({
    id: 'u13', karte: 'mehrstufig', stufe: 2, familie: 'umgekehrt',
    title: 'Zweite Stufe auslegen',
    gen: () => { const z1 = rng(14, 20, 1), z2 = z1 * pick([2, 3, 4]), z3 = rng(16, 24, 2), i2 = pick([2, 2.5, 3, 3.5, 4]); return { z1, z2, z3, i2, z4: z3 * i2, n1: pick(MOTOR) }; },
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, Math.round(p.z4)]], namen: [`z_1 = ${p.z1}`, `z_2 = ${p.z2}`, `z_3 = ${p.z3}`, 'z_4 = ?'], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab = ' + rpm(p.n1 / ((p.z2 / p.z1) * p.i2)) }),
    text: (p) => `Ein Motor mit ${v('n_1 = ' + rpm(p.n1))} treibt ein zweistufiges Getriebe. Die erste Stufe hat z_1 = ${p.z1} und z_2 = ${p.z2}. Am Abtrieb soll ${v('n_ab = ' + rpm(p.n1 / ((p.z2 / p.z1) * p.i2)))} herauskommen. Das Ritzel der zweiten Stufe hat z_3 = ${p.z3}. Berechne a) i_ges, b) i_2 und c) z_4.`,
    asks: (p) => {
      const i1 = p.z2 / p.z1;
      return [
        { k: 'a) i_ges', unit: '', v: i1 * p.i2 },
        { k: 'b) i_2', unit: '', v: p.i2 },
        { k: 'c) z_4', unit: '', v: p.z4 },
      ];
    },
    fehler: (p) => {
      const i1 = p.z2 / p.z1;
      return [
        { ask: 1, v: i1 * p.i2 - i1, msg: 'Übersetzungen werden multipliziert. Also teilen, nicht abziehen: i_2 = i_ges : i_1.' },
        { ask: 2, v: p.z3 / p.i2, msg: 'Die zweite Stufe geht ins Langsame. z_4 ist grösser als z_3: z_4 = i_2 · z_3.' },
      ];
    },
    tipps: (p) => [
      'Rechne vom Ziel rückwärts: zuerst die gesamte Übersetzung.',
      `i_ges = n_1 : n_ab, i_1 = ${p.z2} : ${p.z1}`,
      'i_2 = i_ges : i_1, dann z_4 = i_2 · z_3.',
    ],
    loesung: (p) => {
      const i1 = p.z2 / p.z1, ig = i1 * p.i2;
      return [
        `a) ${eq('i_ges = ' + v('n_1 : n_ab') + ' = ' + fmt(p.n1) + ' : ' + fmt(p.n1 / ig) + ' = ' + fmt(ig))}`,
        `b) ${eq('i_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(i1))}, ${eq('i_2 = i_ges : i_1 = ' + fmt(ig) + ' : ' + fmt(i1) + ' = ' + fmt(p.i2))}`,
        `c) ${eq('z_4 = i_2 · z_3 = ' + fmt(p.i2) + ' · ' + p.z3 + ' = ' + fmt(p.z4))}`,
      ];
    },
  }),

  task({
    id: 'u14', karte: 'mehrstufig', stufe: 3, familie: 'kette',
    title: 'Seilwinde: Hubgeschwindigkeit',
    gen: () => ({ z1: rng(14, 20, 1), z2: rng(50, 80, 1), z3: rng(15, 22, 1), z4: rng(55, 85, 1), n1: pick([940, 1440, 1450]), dT: pick([160, 200, 250, 315]) }),
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), trommel: 'ø' + p.dT + ' mm', ab: 'v = ?' }),
    text: (p) => `Eine Seilwinde wird über ein zweistufiges Getriebe angetrieben: z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}. Der Motor dreht mit ${v('n_1 = ' + rpm(p.n1))}. Die Seiltrommel hat den Durchmesser ${l(p.dT + ' mm')}. Berechne a) die Trommeldrehzahl n_T und b) die Hubgeschwindigkeit v in m/min.`,
    asks: (p) => {
      const i = (p.z2 / p.z1) * (p.z4 / p.z3), n = p.n1 / i;
      return [
        { k: 'a) n_T', unit: '1/min', v: n },
        { k: 'b) v', unit: 'm/min', v: (PI * p.dT * n) / 1000 },
      ];
    },
    fehler: (p) => {
      const i = (p.z2 / p.z1) * (p.z4 / p.z3), n = p.n1 / i;
      return [
        { ask: 0, v: p.n1 / ((p.z2 / p.z1) + (p.z4 / p.z3)), msg: 'Die Stufen werden multipliziert, nicht addiert.' },
        { ask: 1, v: (p.dT * n) / 1000, msg: 'Der Umfang ist π · d. Das π fehlt.' },
        { ask: 1, v: (PI * p.dT * n) / 2000, msg: 'Du hast mit dem Radius gerechnet. Umfang = π · d (Durchmesser).' },
        { ask: 1, v: (PI * p.dT * p.n1) / 1000, msg: 'Die Trommel dreht nicht mit der Motordrehzahl. Nimm n_T.' },
      ];
    },
    tipps: () => [
      'Pro Umdrehung wickelt die Trommel einen Umfang Seil auf.',
      'i_ges = (z_2 : z_1) · (z_4 : z_3), n_T = n_1 : i_ges',
      'v = π · d_T · n_T. d_T in m einsetzen.',
    ],
    loesung: (p) => {
      const i = (p.z2 / p.z1) * (p.z4 / p.z3), n = p.n1 / i;
      return [
        `${eq('i_ges = (' + p.z2 + ' : ' + p.z1 + ') · (' + p.z4 + ' : ' + p.z3 + ') = ' + fmt(i))}`,
        `a) ${eq(v('n_T') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(i) + ' = ' + v(rpm(n)))}`,
        `b) ${eq(v('v') + ' = π · ' + l('d_T') + ' · ' + v('n_T') + ' = π · ' + fmt(p.dT / 1000, 3) + ' m · ' + fmt(n) + ' /min = ' + v(fmt((PI * p.dT * n) / 1000) + ' m/min'))}`,
      ];
    },
  }),

  task({
    id: 'u15', karte: 'mehrstufig', stufe: 3, familie: 'rechnen',
    title: 'Dreistufiges Getriebe',
    gen: () => ({ zs: [rng(13, 18, 1), rng(40, 60, 1), rng(14, 20, 1), rng(42, 64, 1), rng(15, 22, 1), rng(45, 66, 1)], n1: pick([1440, 1450, 2850, 2900]) }),
    draw: (p) => B.schema({ stufen: [[p.zs[0], p.zs[1]], [p.zs[2], p.zs[3]], [p.zs[4], p.zs[5]]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab = ?' }),
    text: (p) => `Ein Getriebemotor hat drei Stufen: z_1 = ${p.zs[0]}, z_2 = ${p.zs[1]}, z_3 = ${p.zs[2]}, z_4 = ${p.zs[3]}, z_5 = ${p.zs[4]}, z_6 = ${p.zs[5]}. Der Motor dreht mit ${v('n_1 = ' + rpm(p.n1))}. Berechne a) i_ges und b) n_ab.`,
    asks: (p) => {
      const i = (p.zs[1] / p.zs[0]) * (p.zs[3] / p.zs[2]) * (p.zs[5] / p.zs[4]);
      return [
        { k: 'a) i_ges', unit: '', v: i },
        { k: 'b) n_ab', unit: '1/min', v: p.n1 / i },
      ];
    },
    fehler: (p) => {
      const s = p.zs[1] / p.zs[0] + p.zs[3] / p.zs[2] + p.zs[5] / p.zs[4];
      return [
        { ask: 0, v: s, msg: 'Stufen hintereinander werden multipliziert, nicht addiert.' },
        { ask: 0, v: (p.zs[1] + p.zs[3] + p.zs[5]) / (p.zs[0] + p.zs[2] + p.zs[4]), msg: 'Die Zähne aller Räder zusammenzählen geht nicht. Rechne jede Stufe für sich und multipliziere.' },
      ];
    },
    tipps: () => [
      'Drei Stufen, drei Übersetzungen. Alle multiplizieren.',
      'i_ges = (z_2 : z_1) · (z_4 : z_3) · (z_6 : z_5)',
      'n_ab = n_1 : i_ges',
    ],
    loesung: (p) => {
      const a = p.zs[1] / p.zs[0], b = p.zs[3] / p.zs[2], c = p.zs[5] / p.zs[4];
      return [
        `${eq('i_1 = ' + fmt(a) + ', i_2 = ' + fmt(b) + ', i_3 = ' + fmt(c))}`,
        `a) ${eq('i_ges = ' + fmt(a) + ' · ' + fmt(b) + ' · ' + fmt(c) + ' = ' + fmt(a * b * c))}`,
        `b) ${eq(v('n_ab') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(a * b * c) + ' = ' + v(rpm(p.n1 / (a * b * c))))}`,
      ];
    },
  }),

  task({
    id: 'u16', karte: 'mehrstufig', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Rechnung zum Getriebe',
    gen: () => {
      const z1 = rng(14, 20, 1), z2 = rng(45, 70, 1), z3 = rng(15, 22, 1), z4 = rng(40, 66, 1), n1 = pick(MOTOR);
      return { z1, z2, z3, z4, n1, f: rng(0, 3, 1) };
    },
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab' }),
    text: (p) => {
      const i1r = p.z2 / p.z1, i2r = p.z4 / p.z3;
      const s1 = p.f === 0 ? `i_1 = ${p.z1} : ${p.z2} = ${fmt(p.z1 / p.z2, 3)}` : `i_1 = ${p.z2} : ${p.z1} = ${fmt(i1r)}`;
      const i1 = p.f === 0 ? p.z1 / p.z2 : i1r;
      const i2 = p.f === 1 ? p.z3 / p.z4 : i2r;
      const s2 = p.f === 1 ? `i_2 = ${p.z3} : ${p.z4} = ${fmt(i2, 3)}` : `i_2 = ${p.z4} : ${p.z3} = ${fmt(i2r)}`;
      const ig = p.f === 2 ? i1 + i2 : i1 * i2;
      const s3 = `i_ges = ${fmt(i1, p.f === 0 ? 3 : undefined)} ${p.f === 2 ? '+' : '·'} ${fmt(i2, p.f === 1 ? 3 : undefined)} = ${fmt(ig)}`;
      const nab = p.f === 3 ? p.n1 * ig : p.n1 / ig;
      const s4 = `n_ab = ${fmt(p.n1)} /min ${p.f === 3 ? '·' : ':'} ${fmt(ig)} = ${fmt(nab)} /min`;
      return `Getriebe: z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}, ${v('n_1 = ' + rpm(p.n1))}. Ein Lernender rechnet:<br>1. ${eq(s1)}<br>2. ${eq(s2)}<br>3. ${eq(s3)}<br>4. ${eq(s4)}<br>In welchem Schritt steckt der Fehler?`;
    },
    asks: (p) => {
      const W = [
        'Schritt 1 stimmt. Das getriebene Rad z_2 steht im Zähler.',
        'Schritt 2 stimmt: i_2 = z_4 : z_3.',
        'Schritt 3 stimmt. Die Stufen werden multipliziert.',
        'Schritt 4 stimmt. Die Abtriebsdrehzahl ist n_1 : i_ges.',
      ];
      const why = [0, 1, 2, 3].map((i) => (i === p.f ? undefined : W[i]));
      return [{ kind: 'choice', k: 'Fehler in', opts: ['Schritt 1', 'Schritt 2', 'Schritt 3', 'Schritt 4'], a: p.f, why }];
    },
    tipps: () => ['Prüfe jeden Schritt einzeln mit den Formeln.', 'i = z_getrieben : z_treibend. i_ges = i_1 · i_2.', 'Ins Langsame heisst: n_ab ist kleiner als n_1.'],
    loesung: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3;
      const grund = [
        'Schritt 1: z_1 und z_2 sind vertauscht. Richtig: i_1 = z_2 : z_1.',
        'Schritt 2: z_3 und z_4 sind vertauscht. Richtig: i_2 = z_4 : z_3.',
        'Schritt 3: Die Stufen wurden addiert. Richtig: i_ges = i_1 · i_2.',
        'Schritt 4: Es wurde mit i_ges multipliziert. Die Abtriebswelle dreht aber langsamer: n_ab = n_1 : i_ges.',
      ][p.f];
      return [grund, `Richtig: ${eq('i_ges = ' + fmt(i1) + ' · ' + fmt(i2) + ' = ' + fmt(i1 * i2))}, ${eq(v('n_ab = ' + rpm(p.n1 / (i1 * i2))))}`];
    },
  }),

  // ---------- Drehmoment und Wirkungsgrad ----------

  task({
    id: 'u17', karte: 'moment', stufe: 2, familie: 'rechnen',
    title: 'Drehmoment am Abtrieb',
    gen: () => ({ z1: rng(14, 24, 1), z2: rng(40, 80, 1), n1: pick(MOTOR), M1: rng(10, 80, 2), eta: pick([0.95, 0.96, 0.97, 0.98]) }),
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: ['M_1 = ' + p.M1 + ' Nm', 'M_2 = ?'] }),
    text: (p) => `Ein Ritzel (z_1 = ${p.z1}) wird mit ${m('M_1 = ' + p.M1 + ' Nm')} bei ${v('n_1 = ' + rpm(p.n1))} angetrieben. Es treibt ein Rad mit z_2 = ${p.z2}. Der Wirkungsgrad der Stufe ist η = ${fmt(p.eta)}. Berechne a) n_2 und b) das Drehmoment M_2.`,
    asks: (p) => [
      { k: 'a) n_2', unit: '1/min', v: (p.n1 * p.z1) / p.z2 },
      { k: 'b) M_2', unit: 'Nm', v: (p.M1 * p.z2 * p.eta) / p.z1 },
    ],
    fehler: (p) => [
      { ask: 1, v: (p.M1 * p.z1) / p.z2, msg: 'Ins Langsame wird das Drehmoment grösser, nicht kleiner. M_2 = M_1 · i · η.' },
      { ask: 1, v: (p.M1 * p.z2) / p.z1, msg: 'Das gilt ohne Verluste. Multipliziere noch mit η.' },
      { ask: 1, v: (p.M1 * p.z2) / (p.z1 * p.eta), msg: 'η steht als Faktor, nicht als Teiler. Verluste machen M_2 kleiner.' },
    ],
    tipps: (p) => [
      'Drehzahl und Drehmoment verhalten sich umgekehrt. Die Verluste nehmen etwas weg.',
      `i = ${p.z2} : ${p.z1} = ${fmt(p.z2 / p.z1)}`,
      'n_2 = n_1 : i, M_2 = M_1 · i · η',
    ],
    loesung: (p) => {
      const i = p.z2 / p.z1;
      return [
        `${eq('i = ' + fmt(i))}`,
        `a) ${eq(v('n_2') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(i) + ' = ' + v(rpm(p.n1 / i)))}`,
        `b) ${eq(m('M_2') + ' = ' + m(p.M1 + ' Nm') + ' · ' + fmt(i) + ' · ' + fmt(p.eta) + ' = ' + m(fmt(p.M1 * i * p.eta) + ' Nm'))}`,
      ];
    },
  }),

  task({
    id: 'u18', karte: 'moment', stufe: 2, familie: 'kette',
    title: 'Vom Motor zum Drehmoment',
    gen: () => ({ P: pick([0.75, 1.1, 1.5, 2.2, 3, 4, 5.5]), n1: pick([1440, 1450, 2850, 2900]), z1: rng(15, 22, 1), z2: rng(45, 80, 1), eta: pick([0.95, 0.96, 0.97]) }),
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2]], an: `P = ${fmt(p.P)} kW`, ab: 'M_2 = ?' }),
    text: (p) => `Ein Motor mit ${v('P = ' + fmt(p.P) + ' kW')} dreht mit ${v('n_1 = ' + rpm(p.n1))}. Er treibt über ein Radpaar (z_1 = ${p.z1}, z_2 = ${p.z2}, η = ${fmt(p.eta)}) eine Welle. Berechne a) das Motordrehmoment M_1 und b) das Drehmoment M_2 an der Welle.`,
    asks: (p) => {
      const M1 = (p.P * 1000) / ((2 * PI * p.n1) / 60);
      return [
        { k: 'a) M_1', unit: 'Nm', v: M1 },
        { k: 'b) M_2', unit: 'Nm', v: M1 * (p.z2 / p.z1) * p.eta },
      ];
    },
    fehler: (p) => {
      const M1 = (p.P * 1000) / ((2 * PI * p.n1) / 60);
      return [
        { ask: 0, v: M1 / 60, msg: 'n ist in 1/min. Für 1/s noch durch 60 teilen: ω = 2 · π · n : 60.' },
        { ask: 0, v: M1 / 1000, msg: 'P in W einsetzen, nicht in kW.' },
        { ask: 0, v: M1 * 2 * PI, msg: 'Die Winkelgeschwindigkeit ist ω = 2 · π · n. Das 2 · π gehört in den Nenner.' },
      ];
    },
    tipps: () => [
      'Leistung = Drehmoment mal Winkelgeschwindigkeit: P = M · ω.',
      'ω = 2 · π · n : 60 (n in 1/min). Dann M_1 = P : ω.',
      'M_2 = M_1 · i · η',
    ],
    loesung: (p) => {
      const w = (2 * PI * p.n1) / 60, M1 = (p.P * 1000) / w, i = p.z2 / p.z1;
      return [
        `${eq('ω = 2 · π · ' + fmt(p.n1) + ' : 60 = ' + fmt(w) + ' 1/s')}`,
        `a) ${eq(m('M_1') + ' = P : ω = ' + fmt(p.P * 1000) + ' W : ' + fmt(w) + ' 1/s = ' + m(fmt(M1) + ' Nm'))}`,
        `b) ${eq('i = ' + fmt(i))}, ${eq(m('M_2') + ' = ' + fmt(M1) + ' Nm · ' + fmt(i) + ' · ' + fmt(p.eta) + ' = ' + m(fmt(M1 * i * p.eta) + ' Nm'))}`,
      ];
    },
  }),

  task({
    id: 'u19', karte: 'moment', stufe: 3, familie: 'umgekehrt',
    title: 'Welches Motordrehmoment braucht es?',
    gen: () => ({ M2: rng(200, 1200, 50), i1: pick([2.5, 3, 3.5, 4]), i2: pick([3, 4, 4.5, 5]), eta: pick([0.96, 0.97, 0.98]) }),
    draw: (p) => B.schema({ stufen: [[18, Math.round(18 * p.i1)], [16, Math.round(16 * p.i2)]], namen: ['', `i_1 = ${fmt(p.i1)}`, '', `i_2 = ${fmt(p.i2)}`], an: 'M_1 = ?', ab: 'M_ab = ' + p.M2 + ' Nm' }),
    text: (p) => `Eine Förderschnecke braucht ${m('M_ab = ' + p.M2 + ' Nm')}. Sie wird über ein zweistufiges Getriebe angetrieben: i_1 = ${fmt(p.i1)}, i_2 = ${fmt(p.i2)}. Jede Stufe hat η = ${fmt(p.eta)}. Welches Drehmoment M_1 muss der Motor mindestens abgeben?`,
    asks: (p) => [{ k: 'M_1', unit: 'Nm', v: p.M2 / (p.i1 * p.i2 * p.eta * p.eta) }],
    fehler: (p) => [
      { ask: 0, v: (p.M2 * p.eta * p.eta) / (p.i1 * p.i2), msg: 'Rückwärts gerechnet steht η im Nenner. Der Motor muss die Verluste zusätzlich liefern.' },
      { ask: 0, v: p.M2 / (p.i1 * p.i2 * p.eta), msg: 'Zwei Stufen, zwei Wirkungsgrade: η_ges = η · η.' },
      { ask: 0, v: p.M2 / (p.i1 * p.i2), msg: 'Die Verluste fehlen. Teile noch durch η_ges = η · η.' },
    ],
    tipps: () => [
      'Vorwärts: M_ab = M_1 · i_ges · η_ges. Jetzt nach M_1 umstellen.',
      'i_ges = i_1 · i_2, η_ges = η · η',
      'M_1 = M_ab : (i_ges · η_ges)',
    ],
    loesung: (p) => {
      const ig = p.i1 * p.i2, eg = p.eta * p.eta;
      return [
        `${eq('i_ges = ' + fmt(p.i1) + ' · ' + fmt(p.i2) + ' = ' + fmt(ig, 3))}, ${eq('η_ges = ' + fmt(p.eta) + ' · ' + fmt(p.eta) + ' = ' + fmt(eg, 4))}`,
        `${eq(m('M_1') + ' = ' + m(p.M2 + ' Nm') + ' : (' + fmt(ig, 3) + ' · ' + fmt(eg, 4) + ') = ' + m(fmt(p.M2 / (ig * eg)) + ' Nm'))}`,
        'Kontrolle: Ohne Verluste wären es etwas weniger. Der Motor muss die Verluste mitliefern.',
      ];
    },
  }),

  task({
    id: 'u20', karte: 'moment', stufe: 1, familie: 'schaetzen',
    title: 'Kopfrechnen: Drehmoment nach zwei Stufen',
    gen: () => {
      const M1 = pick([10, 20, 25, 50]), i1 = pick([2, 3, 4]), i2 = pick([5, 6]);
      const r = M1 * i1 * i2;
      return {
        M1, i1, i2,
        w: mischen(
          [`etwa ${r} Nm`, `etwa ${M1 * (i1 + i2)} Nm`, `etwa ${fmt(M1 / (i1 * i2))} Nm`, `etwa ${r * 10} Nm`],
          [undefined, 'Stufen werden multipliziert, nicht addiert.', 'Ins Langsame wird das Drehmoment grösser.', 'Eine Null zu viel. Rechne M_1 · i_1 · i_2.'],
        ),
      };
    },
    draw: (p) => B.schema({ stufen: [[18, 18 * p.i1], [16, 16 * p.i2]], namen: ['', `i_1 = ${p.i1}`, '', `i_2 = ${p.i2}`], an: `M_1 = ${p.M1} Nm`, ab: 'M_ab ≈ ?' }),
    text: (p) => `Ohne Rechner und ohne Verluste: Ein Motor gibt ${m('M_1 = ' + p.M1 + ' Nm')} ab. Das Getriebe hat zwei Stufen mit i_1 = ${p.i1} und i_2 = ${p.i2}. Wie gross ist das Drehmoment am Abtrieb ungefähr?`,
    asks: (p) => [auswahl('Schätzung', p.w)],
    tipps: (p) => ['M_ab = M_1 · i_ges', `i_ges = ${p.i1} · ${p.i2} = ${p.i1 * p.i2}`, `${p.M1} · ${p.i1 * p.i2}`],
    loesung: (p) => [`${eq('i_ges = ' + p.i1 + ' · ' + p.i2 + ' = ' + p.i1 * p.i2)}`, `${eq(m('M_ab') + ' = ' + p.M1 + ' Nm · ' + p.i1 * p.i2 + ' = ' + m(p.M1 * p.i1 * p.i2 + ' Nm'))}`, 'Mit Verlusten (η ≈ 0,95 pro Stufe) etwa 10 % weniger.'],
  }),

  task({
    id: 'u21', karte: 'moment', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Behauptung zum Getriebe',
    gen: () => ({
      i: pick([3, 4, 5, 6]),
      w: mischen(
        ['Falsch. Die Leistung bleibt (fast) gleich. Das Drehmoment steigt, die Drehzahl sinkt.', 'Richtig. Ein Getriebe ins Langsame vervielfacht die Leistung.', 'Richtig, aber nur ohne Verluste.', 'Falsch. Die Leistung sinkt um den Faktor i.'],
        [undefined, 'Ein Getriebe erzeugt keine Energie. P_2 = P_1 · η, also etwas weniger.', 'Auch ohne Verluste bleibt P gleich. Nur M und n tauschen.', 'Die Leistung sinkt nur um die Verluste (η), nicht um i.'],
      ),
    }),
    draw: (p) => B.reihe({ zs: [20, 20 * Math.min(p.i, 4)], cw: true, oben: ['Motor', `i = ${p.i}`], nurErster: true }),
    text: (p) => `Ein Kollege sagt: «Das Getriebe hat i = ${p.i}. Also kommt am Abtrieb ${p.i}-mal mehr Leistung heraus.» Was stimmt?`,
    asks: (p) => [auswahl('Aussage', p.w)],
    tipps: () => ['P = M · ω. Was macht das Getriebe mit M, was mit ω?', 'M wird i-mal grösser, ω wird i-mal kleiner.', 'Das Produkt bleibt gleich. Verluste machen es etwas kleiner.'],
    loesung: (p) => [
      `${eq(m('M_2') + ' = ' + m('M_1') + ' · ' + p.i + ' · η')}, ${eq(v('n_2') + ' = ' + v('n_1') + ' : ' + p.i)}`,
      `${eq('P_2 = ' + m('M_2') + ' · ω_2 = ' + m('M_1') + ' · ' + p.i + ' · η · ω_1 : ' + p.i + ' = P_1 · η')}`,
      'Ein Getriebe wandelt Drehzahl in Drehmoment um. Leistung gewinnt es nie.',
    ],
  }),
  // ---------- Aus dem Unterricht 02.12.2026 (Abschrift einer Aufnahme) ----------

  task({
    id: 'u22', karte: 'mehrstufig', stufe: 1, familie: 'begruenden',
    src: 'Unterricht 02.12.2026',
    title: 'Zwei Räder auf einer Welle: was ist gleich?',
    gen: () => ({
      z1: rng(14, 20, 1), z2: rng(45, 70, 1), z3: rng(16, 24, 1), z4: rng(40, 66, 1), n1: pick(MOTOR),
      w: mischen(
        [
          'Die Drehzahl ist gleich, die Umfangsgeschwindigkeit ist verschieden.',
          'Die Umfangsgeschwindigkeit ist gleich, die Drehzahl ist verschieden.',
          'Drehzahl und Umfangsgeschwindigkeit sind beide gleich.',
          'Drehzahl und Umfangsgeschwindigkeit sind beide verschieden.',
        ],
        [
          undefined,
          'Gleiches v am Teilkreis haben zwei Räder, die ineinander greifen. z_2 und z_3 greifen nicht ineinander.',
          'v = π · d · n. Die beiden Teilkreise sind verschieden gross, also ist auch v verschieden.',
          'Beide Räder sitzen fest auf derselben Welle. Eine Welle hat nur eine Drehzahl.',
        ],
      ),
    }),
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab' }),
    text: (p) => `In diesem zweistufigen Getriebe sitzen z_2 = ${p.z2} und z_3 = ${p.z3} zusammen auf der Zwischenwelle. Was haben die beiden Räder gemeinsam?`,
    asks: (p) => [auswahl('Aussage', p.w)],
    tipps: () => [
      'Trenne zwei Begriffe: Drehzahl n (Umdrehungen pro Minute) und Umfangsgeschwindigkeit v (Weg pro Zeit am Teilkreis).',
      'Die beiden Räder sind fest auf einer Welle. Was muss darum gleich sein?',
      'In v = π · d · n ist n gleich, d aber nicht.',
    ],
    loesung: (p) => [
      'Beide Räder sitzen fest auf derselben Welle. Darum haben sie dieselbe Drehzahl.',
      `Die Teilkreise sind aber verschieden gross (z_2 = ${p.z2}, z_3 = ${p.z3}). Darum ist ${eq(v('v') + ' = π · ' + l('d') + ' · ' + v('n'))} am grösseren Rad grösser.`,
      'Merke: Gleiche Welle heisst gleiche Drehzahl. Gleicher Eingriff heisst gleiche Umfangsgeschwindigkeit.',
    ],
  }),

  task({
    id: 'u24', karte: 'mehrstufig', stufe: 2, familie: 'rechnen',
    src: 'Unterricht 02.12.2026',
    title: 'Zwischenwelle: Drehzahl und Umfangsgeschwindigkeit',
    gen: () => ({ mm: pick(MODUL), z1: rng(14, 20, 1), z2: rng(45, 70, 1), z3: rng(16, 24, 1), z4: rng(40, 66, 1), n1: pick(MOTOR) }),
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab' }),
    text: (p) => `Ein zweistufiges Getriebe hat den Modul ${l('m = ' + fmt(p.mm) + ' mm')} in beiden Stufen: z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}. Der Motor dreht mit ${v('n_1 = ' + rpm(p.n1))}. Die Räder z_2 und z_3 sitzen auf der Zwischenwelle. Berechne a) die Drehzahl n_Z der Zwischenwelle, b) die Umfangsgeschwindigkeit am Teilkreis von z_2 und c) am Teilkreis von z_3, beides in m/min.`,
    asks: (p) => {
      const nz = (p.n1 * p.z1) / p.z2;
      const vz = (z: number) => PI * ((p.mm * z) / 1000) * nz;
      return [
        { k: 'a) n_Z', unit: '1/min', v: nz },
        { k: 'b) v an z_2', unit: 'm/min', v: vz(p.z2) },
        { k: 'c) v an z_3', unit: 'm/min', v: vz(p.z3) },
      ];
    },
    fehler: (p) => {
      const nz = (p.n1 * p.z1) / p.z2;
      const vz = (z: number, n: number) => PI * ((p.mm * z) / 1000) * n;
      return [
        { ask: 0, v: (p.n1 * p.z2) / p.z1, msg: 'Verkehrt herum. Die Zwischenwelle dreht langsamer: n_Z = n_1 · z_1 : z_2.' },
        { ask: 1, v: vz(p.z2, p.n1), msg: 'Hier gilt n_Z, nicht n_1. Die Zwischenwelle dreht schon langsamer.' },
        { ask: 1, v: vz(p.z2, nz) / 60, msg: 'Das sind m/s. Gefragt ist m/min, also nicht durch 60 teilen.' },
        { ask: 2, v: vz(p.z2, nz), msg: 'Die Drehzahl ist auf der Welle gleich, die Umfangsgeschwindigkeit nicht. Rechne mit d_3 = m · z_3.' },
      ];
    },
    tipps: (p) => [
      'Zuerst die Drehzahl der Zwischenwelle, dann für jedes Rad sein eigenes v.',
      `n_Z = n_1 · z_1 : z_2 = ${fmt(p.n1)} · ${p.z1} : ${p.z2}`,
      'd = m · z (in mm), in Meter umrechnen, dann v = π · d · n in m/min.',
    ],
    loesung: (p) => {
      const nz = (p.n1 * p.z1) / p.z2;
      const d2 = p.mm * p.z2, d3 = p.mm * p.z3;
      const vz = (d: number) => PI * (d / 1000) * nz;
      return [
        `a) ${eq(v('n_Z') + ' = ' + v(rpm(p.n1)) + ' · ' + p.z1 + ' : ' + p.z2 + ' = ' + v(rpm(nz)))}`,
        `b) ${eq(l('d_2') + ' = m · z_2 = ' + fmt(p.mm) + ' mm · ' + p.z2 + ' = ' + l(fmt(d2) + ' mm'))}, ${eq(v('v_2') + ' = π · ' + fmt(d2 / 1000, 4) + ' m · ' + fmt(nz) + ' /min = ' + v(fmt(vz(d2)) + ' m/min'))}`,
        `c) ${eq(l('d_3') + ' = m · z_3 = ' + fmt(p.mm) + ' mm · ' + p.z3 + ' = ' + l(fmt(d3) + ' mm'))}, ${eq(v('v_3') + ' = ' + v(fmt(vz(d3)) + ' m/min'))}`,
        `In m/s: ${eq(v('v_2') + ' = ' + v(fmt(vz(d2) / 60, 2) + ' m/s'))}, ${eq(v('v_3') + ' = ' + v(fmt(vz(d3) / 60, 2) + ' m/s'))}. Durch 60 teilen.`,
        'Gleiche Welle, gleiche Drehzahl. Verschiedene Durchmesser, verschiedene Umfangsgeschwindigkeit.',
      ];
    },
  }),

  task({
    id: 'u25', karte: 'mehrstufig', stufe: 1, familie: 'bild',
    src: 'Unterricht 02.12.2026',
    title: 'Stufen und Wellen zählen',
    gen: () => {
      const n = pick([1, 2, 3]);
      const stufen = Array.from({ length: n }, () => [rng(14, 22, 1), rng(40, 70, 1)] as [number, number]);
      return { stufen, n, n1: pick(MOTOR) };
    },
    draw: (p) => B.schema({ stufen: p.stufen, an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab' }),
    text: () => 'Schau das Getriebeschema an. a) Wie viele Stufen hat das Getriebe? b) Wie viele Wellen hat es?',
    asks: (p) => [
      { k: 'a) Stufen', unit: '', v: p.n },
      { k: 'b) Wellen', unit: '', v: p.n + 1 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.n + 1, msg: 'Das ist die Anzahl Wellen. Eine Stufe ist ein Radpaar, das ineinander greift.' },
      { ask: 0, v: p.n * 2, msg: 'Das ist die Anzahl Räder. Zwei Räder im Eingriff sind eine Stufe.' },
      { ask: 1, v: p.n, msg: 'Jede Stufe bringt eine Welle dazu. Zu n Stufen gehören n + 1 Wellen.' },
    ],
    tipps: () => [
      'Eine Stufe ist ein Radpaar, dessen Zähne ineinander greifen.',
      'Zwei Räder auf derselben Welle sind keine Stufe. Sie geben die Drehzahl nur weiter.',
      'Zähle die Radpaare. Die Wellen sind eine mehr.',
    ],
    loesung: (p) => [
      `a) ${p.n} ${p.n === 1 ? 'Stufe' : 'Stufen'}: ${p.stufen.map((_, i) => `z_${2 * i + 1} auf z_${2 * i + 2}`).join(', ')}.`,
      `b) ${p.n + 1} Wellen: Antriebswelle, ${p.n - 1 > 0 ? `${p.n - 1} Zwischenwelle${p.n - 1 > 1 ? 'n' : ''}, ` : ''}Abtriebswelle.`,
      p.n === 1 ? 'Ein Radpaar heisst einstufiges Getriebe: einmal übersetzt.' : 'Mehrere Stufen hintereinander: i_ges = i_1 · i_2 · …',
    ],
  }),

  task({
    id: 'u26', karte: 'einstufig', stufe: 2, familie: 'fehler',
    src: 'Unterricht 02.12.2026',
    title: 'Kontrolle: Passen Drehzahlen und Zähnezahlen zusammen?',
    gen: () => {
      const k = pick([2, 2.5, 3, 4]), z1 = pick([16, 18, 20, 24]), n1 = pick(MOTOR);
      return {
        k, z1, z2: z1 * k, n1,
        w: mischen(
          [
            `n_2 ist zu gross. Das grössere Rad muss langsamer drehen.`,
            `z_2 ist zu gross. Bei diesen Drehzahlen bräuchte es weniger Zähne.`,
            `n_1 ist zu klein. Der Motor müsste schneller drehen.`,
          ],
          [
            undefined,
            'Die Zähnezahlen von der Tafel sind richtig. Verdreht ist die Drehzahl am Rad.',
            'Die Motordrehzahl ist die Angabe. Falsch ist der daraus gerechnete Wert n_2.',
          ],
        ),
      };
    },
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [`z_1 = ${p.z1}`, `z_2 = ${fmt(p.z2)}`], unten: [rpm(p.n1), 'n_2 = ?'], frage: [1] }),
    text: (p) => `Von der Tafel abgeschrieben: z_1 = ${p.z1}, z_2 = ${fmt(p.z2)}, ${v('n_1 = ' + rpm(p.n1))}, ${v('n_2 = ' + rpm(p.n1 * p.k))}. Der Lehrer sagt: Die Kontrolle ${eq(v('n_1 : n_2') + ' = z_2 : z_1')} muss aufgehen. Hier geht sie nicht auf. a) Was ist falsch? b) Wie gross ist n_2 richtig?`,
    asks: (p) => [auswahl('a) Fehler', p.w), { k: 'b) n_2', unit: '1/min', v: p.n1 / p.k }],
    fehler: (p) => [
      { ask: 1, v: p.n1 * p.k, msg: 'Das ist der falsche Wert von der Tafel. Das grössere Rad dreht langsamer.' },
      { ask: 1, v: p.n1, msg: 'Bei verschiedenen Zähnezahlen ist n_2 nie gleich n_1.' },
    ],
    tipps: (p) => [
      'Rechne beide Verhältnisse getrennt aus und vergleiche sie.',
      `z_2 : z_1 = ${fmt(p.z2)} : ${p.z1} = ${fmt(p.k)}. Also muss auch n_1 : n_2 = ${fmt(p.k)} sein.`,
      `n_2 = n_1 : ${fmt(p.k)}`,
    ],
    loesung: (p) => [
      `${eq('i = z_2 : z_1 = ' + fmt(p.z2) + ' : ' + p.z1 + ' = ' + fmt(p.k))}. Das Rad hat mehr Zähne, also dreht es langsamer.`,
      `Von der Tafel: ${eq(v('n_1 : n_2') + ' = ' + fmt(p.n1) + ' : ' + fmt(p.n1 * p.k) + ' = ' + fmt(1 / p.k, 3))}. Das ist nicht ${fmt(p.k)}, die Kontrolle geht nicht auf.`,
      `b) ${eq(v('n_2') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(p.k) + ' = ' + v(rpm(p.n1 / p.k)))}`,
    ],
  }),

  task({
    id: 'u27', karte: 'drehsinn', stufe: 2, familie: 'waswaere',
    src: 'Unterricht 02.12.2026',
    title: 'Was wäre, wenn das Zwischenrad viel grösser wäre?',
    gen: () => ({
      z1: rng(15, 24, 1), zz: rng(20, 34, 1), z3: rng(40, 70, 1), zNeu: pick([120, 200, 300]), n1: pick(MOTOR),
      w: mischen(
        [
          'i, n_3 und der Drehsinn bleiben gleich. Nur der Achsabstand wird grösser.',
          'i wird grösser, n_3 wird kleiner. Der Drehsinn bleibt gleich.',
          'i und n_3 bleiben gleich, aber Rad 3 dreht jetzt umgekehrt.',
          'n_3 wird grösser, weil das Zwischenrad langsamer dreht.',
        ],
        [
          undefined,
          'z_Z steht einmal im Zähler und einmal im Nenner. Es kürzt sich weg: i = z_3 : z_1.',
          'Es bleiben zwei Räderpaare, also zwei Wechsel. Die Zähnezahl ändert den Drehsinn nicht.',
          'Das Zwischenrad dreht wirklich langsamer. Auf n_3 hat das keinen Einfluss, es kürzt sich weg.',
        ],
      ),
    }),
    draw: (p) => B.reihe({ zs: [p.z1, p.zz, p.z3], cw: true, oben: [`z_1 = ${p.z1}`, `z_Z = ${p.zz} → ${p.zNeu}`, `z_3 = ${p.z3}`], nurErster: true }),
    text: (p) => `Rad 1 (z_1 = ${p.z1}) treibt über ein Zwischenrad (z_Z = ${p.zz}) das Rad 3 (z_3 = ${p.z3}). Das Zwischenrad wird gegen eines mit ${p.zNeu} Zähnen getauscht. Der Modul bleibt gleich, die Lager werden versetzt. Was ändert sich?`,
    asks: (p) => [auswahl('Aussage', p.w)],
    tipps: () => [
      'Schreibe die Gesamtübersetzung als Produkt der zwei Radpaare.',
      'i = (z_Z : z_1) · (z_3 : z_Z). Kommt z_Z im Ergebnis noch vor?',
      'Zähle die Drehsinn-Wechsel: zwei Paare, also zwei Wechsel.',
    ],
    loesung: (p) => [
      `${eq('i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1 = ' + p.z3 + ' : ' + p.z1 + ' = ' + fmt(p.z3 / p.z1))}. Das Zwischenrad kürzt sich weg.`,
      `Mit z_Z = ${p.zz} und mit z_Z = ${p.zNeu} kommt dasselbe heraus. Auch ${eq(v('n_3') + ' = ' + v(rpm((p.n1 * p.z1) / p.z3)))} bleibt gleich.`,
      'Nur die Baugrösse ändert: Der Achsabstand von Rad 1 zu Rad 3 wird grösser. Für die Übersetzung zählt das Zwischenrad nicht, für den Drehsinn schon.',
    ],
  }),
  // ---------- Kettenaufgaben: jede Teilfrage baut auf der vorherigen auf (03.12.2026) ----------

  task({
    id: 'u28', karte: 'einstufig', stufe: 2, familie: 'kette',
    title: 'Kette: Stirnradpaar von i bis v',
    gen: () => { const z1 = 2 * rng(8, 12, 1), i = pick([2, 2.5, 3]); return { z1, i, z2: z1 * i, mm: pick([1.5, 2, 2.5, 3]), n1: pick(MOTOR) }; },
    draw: (p) => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [rpm(p.n1), 'n_2 = ?'], frage: [1] }),
    text: (p) => `Ein Elektromotor treibt mit ${v('n_1 = ' + rpm(p.n1))} das Ritzel z_1 = ${p.z1} an. Es kämmt mit dem Rad z_2 = ${p.z2}. Der Modul beträgt ${l('m = ' + fmt(p.mm) + ' mm')}. Berechne der Reihe nach a) die Übersetzung i, b) die Drehzahl n_2, c) d_1 und d) d_2, e) d_a1 und f) d_a2, g) den Achsabstand a und h) die Umfangsgeschwindigkeit v am Teilkreis in m/s.`,
    asks: (p) => {
      const d1 = p.mm * p.z1, d2 = p.mm * p.z2;
      return [
        { k: 'a) i', unit: '', v: p.i },
        { k: 'b) n_2', unit: '1/min', v: p.n1 / p.i },
        { k: 'c) d_1', unit: 'mm', v: d1 },
        { k: 'd) d_2', unit: 'mm', v: d2 },
        { k: 'e) d_a1', unit: 'mm', v: d1 + 2 * p.mm },
        { k: 'f) d_a2', unit: 'mm', v: d2 + 2 * p.mm },
        { k: 'g) a', unit: 'mm', v: (d1 + d2) / 2 },
        { k: 'h) v', unit: 'm/s', v: (PI * d1 * p.n1) / 60000 },
      ];
    },
    fehler: (p) => {
      const d1 = p.mm * p.z1, d2 = p.mm * p.z2;
      return [
        { ask: 1, v: p.n1 * p.i, msg: 'Das grosse Rad dreht langsamer. n_2 = n_1 : i.' },
        { ask: 4, v: d1 + p.mm, msg: 'Der Kopf steht oben und unten über den Teilkreis. d_a = d + 2 · m.' },
        { ask: 6, v: d1 + d2, msg: 'Der Achsabstand ist die Summe der Radien, nicht der Durchmesser. Teile durch 2.' },
        { ask: 7, v: (PI * d1 * p.n1) / 1000, msg: 'Das ist v in m/min. Für m/s noch durch 60 teilen.' },
      ];
    },
    tipps: (p) => [
      'Kette: Jedes Resultat brauchst du für den nächsten Schritt. i = z_2 : z_1, d = m · z, d_a = d + 2 · m.',
      `a = (d_1 + d_2) : 2 = (${fmt(p.mm * p.z1)} mm + ${fmt(p.mm * p.z2)} mm) : 2`,
      `v = π · d_1 · n_1 mit d_1 in m und n_1 in 1/s: ${fmt(p.n1)} /min : 60 = ${fmt(p.n1 / 60)} /s`,
    ],
    loesung: (p) => {
      const d1 = p.mm * p.z1, d2 = p.mm * p.z2;
      return [
        `a) ${eq('i = z_2 : z_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.i))}`,
        `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + v(rpm(p.n1)) + ' : ' + fmt(p.i) + ' = ' + v(rpm(p.n1 / p.i)))}`,
        `c) ${eq(l('d_1') + ' = m · z_1 = ' + fmt(p.mm) + ' mm · ' + p.z1 + ' = ' + l(fmt(d1) + ' mm'))}`,
        `d) ${eq(l('d_2') + ' = m · z_2 = ' + fmt(p.mm) + ' mm · ' + p.z2 + ' = ' + l(fmt(d2) + ' mm'))}`,
        `e) ${eq(l('d_a1') + ' = ' + l('d_1') + ' + 2 · m = ' + fmt(d1) + ' mm + ' + fmt(2 * p.mm) + ' mm = ' + l(fmt(d1 + 2 * p.mm) + ' mm'))}`,
        `f) ${eq(l('d_a2') + ' = ' + fmt(d2) + ' mm + ' + fmt(2 * p.mm) + ' mm = ' + l(fmt(d2 + 2 * p.mm) + ' mm'))}`,
        `g) ${eq(l('a') + ' = (' + l('d_1') + ' + ' + l('d_2') + ') : 2 = (' + fmt(d1) + ' + ' + fmt(d2) + ') mm : 2 = ' + l(fmt((d1 + d2) / 2) + ' mm'))}`,
        `h) ${eq(v('v') + ' = π · ' + l('d_1') + ' · ' + v('n_1') + ' = π · ' + fmt(d1 / 1000, 4) + ' m · ' + fmt(p.n1 / 60) + ' 1/s = ' + v(fmt((PI * d1 * p.n1) / 60000) + ' m/s'))}`,
        'Kontrolle: Das Rad z_2 hat dasselbe v: π · d_2 · n_2 gibt dieselbe Zahl.',
      ];
    },
  }),

  task({
    id: 'u29', karte: 'mehrstufig', stufe: 2, familie: 'kette',
    title: 'Kette: zweistufiges Getriebe bis zur Umfangskraft',
    gen: () => {
      const z1 = 2 * rng(8, 11, 1), i1 = pick([2, 2.5, 3]), z3 = 2 * rng(9, 12, 1), i2 = pick([2, 2.5, 3]);
      const ord = gemischt([0, 1]);
      return { z1, z2: z1 * i1, i1, z3, z4: z3 * i2, i2, m2: pick([2.5, 3, 4]), n1: pick(MOTOR), M1: pick([8, 10, 12, 15, 20]), ord };
    },
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab = ?' }),
    text: (p) => `Ein Motor dreht mit ${v('n_1 = ' + rpm(p.n1))} und gibt ${m('M_1 = ' + p.M1 + ' Nm')} ab. Stufe 1: z_1 = ${p.z1}, z_2 = ${p.z2}. Stufe 2: z_3 = ${p.z3}, z_4 = ${p.z4}, ${l('m = ' + fmt(p.m2) + ' mm')}. z_2 und z_3 sitzen fest auf der Zwischenwelle. Verluste vernachlässigen. Berechne a) i_ges, b) die Drehzahl n_Z der Zwischenwelle, c) n_ab, d) das Abtriebsmoment M_ab, e) die Umfangskraft F_u am Teilkreis von z_4. f) Wie dreht die Abtriebswelle?`,
    asks: (p) => {
      const i = p.i1 * p.i2, Mab = p.M1 * i;
      const opts = ['gleich wie die Antriebswelle', 'entgegengesetzt zur Antriebswelle'];
      const why = [undefined, 'Jedes aussenverzahnte Radpaar kehrt den Drehsinn um. Zwei Umkehrungen heben sich auf.'];
      return [
        { k: 'a) i_ges', unit: '', v: i },
        { k: 'b) n_Z', unit: '1/min', v: p.n1 / p.i1 },
        { k: 'c) n_ab', unit: '1/min', v: p.n1 / i },
        { k: 'd) M_ab', unit: 'Nm', v: Mab },
        { k: 'e) F_u', unit: 'N', v: (2 * Mab) / ((p.m2 * p.z4) / 1000) },
        { kind: 'choice', k: 'f) Drehsinn der Abtriebswelle', opts: p.ord.map((j: number) => opts[j]), a: p.ord.indexOf(0), why: p.ord.map((j: number) => why[j]) },
      ];
    },
    fehler: (p) => {
      const i = p.i1 * p.i2, Mab = p.M1 * i;
      return [
        { ask: 0, v: p.i1 + p.i2, msg: 'Stufen werden multipliziert, nie addiert: i_ges = i_1 · i_2.' },
        { ask: 2, v: p.n1 * i, msg: 'Ins Langsame: n_ab = n_1 : i_ges.' },
        { ask: 3, v: p.M1 / i, msg: 'Das Moment wird grösser, wenn die Drehzahl kleiner wird: M_ab = M_1 · i.' },
        { ask: 4, v: Mab / ((p.m2 * p.z4) / 1000), msg: 'Der Hebelarm ist der Radius d : 2. Darum F_u = 2 · M : d.' },
      ];
    },
    tipps: (p) => [
      'i_ges = i_1 · i_2. Die Zwischenwelle dreht mit n_1 : i_1. Ohne Verluste: M_ab = M_1 · i_ges.',
      `d_4 = m · z_4 = ${fmt(p.m2)} mm · ${p.z4} = ${fmt(p.m2 * p.z4)} mm`,
      'F_u = M : r = 2 · M : d, d in m. Jedes Radpaar kehrt den Drehsinn um.',
    ],
    loesung: (p) => {
      const i = p.i1 * p.i2, Mab = p.M1 * i, d4 = p.m2 * p.z4;
      return [
        `a) ${eq('i_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.i1) + ', i_2 = ' + p.z4 + ' : ' + p.z3 + ' = ' + fmt(p.i2))} → ${eq('i_ges = ' + fmt(p.i1) + ' · ' + fmt(p.i2) + ' = ' + fmt(i))}`,
        `b) ${eq(v('n_Z') + ' = ' + v('n_1') + ' : i_1 = ' + v(rpm(p.n1)) + ' : ' + fmt(p.i1) + ' = ' + v(rpm(p.n1 / p.i1)))}`,
        `c) ${eq(v('n_ab') + ' = ' + v('n_1') + ' : i_ges = ' + v(rpm(p.n1)) + ' : ' + fmt(i) + ' = ' + v(rpm(p.n1 / i)))}`,
        `d) ${eq(m('M_ab') + ' = ' + m('M_1') + ' · i_ges = ' + m(p.M1 + ' Nm') + ' · ' + fmt(i) + ' = ' + m(fmt(Mab) + ' Nm'))}`,
        `e) ${eq(l('d_4') + ' = ' + fmt(p.m2) + ' mm · ' + p.z4 + ' = ' + l(fmt(d4) + ' mm'))} → ${eq('F_u = 2 · ' + m('M_ab') + ' : ' + l('d_4') + ' = 2 · ' + fmt(Mab) + ' Nm : ' + fmt(d4 / 1000, 4) + ' m = ' + fmt((2 * Mab) / (d4 / 1000)) + ' N')}`,
        'f) Zwei Radpaare = zwei Umkehrungen. Die Abtriebswelle dreht gleich wie die Antriebswelle.',
      ];
    },
  }),

  task({
    id: 'u30', karte: 'moment', stufe: 3, familie: 'kette',
    title: 'Kette: Hubwerk von der Motorleistung bis zur Last',
    gen: () => {
      const z1 = rng(16, 20, 1), i1 = pick([3, 4]), z3 = 2 * rng(9, 11, 1), i2 = pick([2.5, 3]);
      return { P: pick([2.2, 3, 4, 5.5]), n1: pick([940, 1440, 1450]), z1, z2: z1 * i1, i1, z3, z4: z3 * i2, i2, eta: pick([0.96, 0.97, 0.98]), dT: pick([160, 200, 250]) };
    },
    draw: (p) => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), trommel: 'ø' + p.dT + ' mm', ab: 'v = ?' }),
    text: (p) => `Ein Motor leistet ${v('P_1 = ' + fmt(p.P) + ' kW')} bei ${v('n_1 = ' + rpm(p.n1))}. Stufe 1: z_1 = ${p.z1}, z_2 = ${p.z2}. Stufe 2: z_3 = ${p.z3}, z_4 = ${p.z4}. Jede Stufe hat η = ${fmt(p.eta)}. Die Seiltrommel hat ${l('d = ' + p.dT + ' mm')} (bis Seilmitte). Berechne a) M_1, b) i_ges, c) die Trommeldrehzahl n_T, d) die Leistung P_T an der Trommel, e) das Trommelmoment M_T, f) die Seilkraft F, g) die grösste Lastmasse m und h) die Hubgeschwindigkeit v in m/s.`,
    asks: (p) => {
      const i = p.i1 * p.i2, M1 = (p.P * 1000) / ((2 * PI * p.n1) / 60), eg = p.eta * p.eta, MT = M1 * i * eg, F = MT / (p.dT / 2000), nT = p.n1 / i;
      return [
        { k: 'a) M_1', unit: 'Nm', v: M1 },
        { k: 'b) i_ges', unit: '', v: i },
        { k: 'c) n_T', unit: '1/min', v: nT },
        { k: 'd) P_T', unit: 'kW', v: p.P * eg },
        { k: 'e) M_T', unit: 'Nm', v: MT },
        { k: 'f) F', unit: 'N', v: F },
        { k: 'g) m', unit: 'kg', v: F / 9.81 },
        { k: 'h) v', unit: 'm/s', v: (PI * p.dT * nT) / 60000 },
      ];
    },
    fehler: (p) => {
      const i = p.i1 * p.i2, M1 = (p.P * 1000) / ((2 * PI * p.n1) / 60), eg = p.eta * p.eta, MT = M1 * i * eg, nT = p.n1 / i;
      return [
        { ask: 0, v: (p.P * 1000) / p.n1, msg: 'P : n reicht nicht. M = P : (2 · π · n), n in 1/s.' },
        { ask: 3, v: p.P * p.eta, msg: 'Zwei Stufen: η_ges = η_1 · η_2. Beide Verluste zählen.' },
        { ask: 4, v: M1 * i, msg: 'Der Wirkungsgrad fehlt: M_T = M_1 · i_ges · η_ges.' },
        { ask: 5, v: MT / (p.dT / 1000), msg: 'Der Hebelarm ist der Radius. F = M_T : r mit r = d : 2.' },
        { ask: 7, v: (PI * p.dT * nT) / 1000, msg: 'Das ist v in m/min. Für m/s noch durch 60 teilen.' },
      ];
    },
    tipps: (p) => [
      'M = P : (2 · π · n), n in 1/s. Mehrstufig: i_ges = i_1 · i_2 und η_ges = η_1 · η_2.',
      `M_T = M_1 · i_ges · η_ges. Kontrolle: M_T = P_T : (2 · π · n_T).`,
      `F = M_T : r mit r = ${fmt(p.dT / 2000, 3)} m. m = F : g. v = π · d · n_T. Kontrolle: F · v = P_T.`,
    ],
    loesung: (p) => {
      const i = p.i1 * p.i2, w = (2 * PI * p.n1) / 60, M1 = (p.P * 1000) / w, eg = p.eta * p.eta, MT = M1 * i * eg, F = MT / (p.dT / 2000), nT = p.n1 / i, vh = (PI * p.dT * nT) / 60000;
      return [
        `a) ${eq(m('M_1') + ' = ' + v('P_1') + ' : (2 · π · ' + v('n_1') + ') = ' + fmt(p.P * 1000) + ' W : (2 · π · ' + fmt(p.n1 / 60) + ' 1/s) = ' + m(fmt(M1) + ' Nm'))}`,
        `b) ${eq('i_ges = (' + p.z2 + ' : ' + p.z1 + ') · (' + p.z4 + ' : ' + p.z3 + ') = ' + fmt(p.i1) + ' · ' + fmt(p.i2) + ' = ' + fmt(i))}`,
        `c) ${eq(v('n_T') + ' = ' + v('n_1') + ' : i_ges = ' + v(rpm(p.n1)) + ' : ' + fmt(i) + ' = ' + v(rpm(nT)))}`,
        `d) ${eq('η_ges = ' + fmt(p.eta) + ' · ' + fmt(p.eta) + ' = ' + fmt(eg, 4))} → ${eq(v('P_T') + ' = ' + fmt(p.P) + ' kW · ' + fmt(eg, 4) + ' = ' + v(fmt(p.P * eg) + ' kW'))}`,
        `e) ${eq(m('M_T') + ' = ' + m('M_1') + ' · i_ges · η_ges = ' + fmt(M1) + ' Nm · ' + fmt(i) + ' · ' + fmt(eg, 4) + ' = ' + m(fmt(MT) + ' Nm'))}`,
        `f) ${eq('F = ' + m('M_T') + ' : r = ' + fmt(MT) + ' Nm : ' + fmt(p.dT / 2000, 3) + ' m = ' + fmt(F) + ' N')}`,
        `g) ${eq('m = F : g = ' + fmt(F) + ' N : 9,81 m/s² = ' + fmt(F / 9.81) + ' kg')}`,
        `h) ${eq(v('v') + ' = π · ' + l('d') + ' · ' + v('n_T') + ' = π · ' + fmt(p.dT / 1000, 3) + ' m · ' + fmt(nT / 60, 3) + ' 1/s = ' + v(fmt(vh) + ' m/s'))}`,
        `Kontrolle: ${eq('F · v = ' + fmt(F) + ' N · ' + fmt(vh, 3) + ' m/s ≈ ' + fmt((F * vh) / 1000) + ' kW = P_T')} ✓`,
      ];
    },
  }),

  task({
    id: 'u31', karte: 'mehrstufig', stufe: 3, familie: 'kette',
    title: 'Kette: Kupplungs-Getriebe auslegen',
    gen: () => {
      const S = pick([60, 72, 80]), z1 = S / 4, z3 = Math.round(S * 0.4), z5 = S / 2;
      return { mm: pick([2, 2.5, 3]), S, z1, z3, z5, n1: pick(MOTOR), M1: pick([20, 25, 30]), ord: gemischt([0, 1, 2]) };
    },
    draw: (p) => kupplung(null, { zs: [[p.z1, p.S - p.z1], [p.z3, p.S - p.z3], [p.z5, p.S - p.z5]], fluss: false, titel: 'Kupplungs-Getriebe mit drei Gängen' }),
    text: (p) => `Im Kupplungs-Getriebe sind alle Räder stets im Eingriff. Auf der Antriebswelle drehen z_1 = ${p.z1}, z_3 = ${p.z3} und z_5 = ${p.z5} lose. Die Kupplungen K1, K2, K3 verbinden je ein Rad mit der Welle. z_2, z_4, z_6 sitzen fest auf der Abtriebswelle. Alle Räder: ${l('m = ' + fmt(p.mm) + ' mm')}, Achsabstand ${l('a = ' + fmt((p.mm * p.S) / 2) + ' mm')}. Der Motor dreht mit ${v('n_1 = ' + rpm(p.n1))} und gibt ${m('M_1 = ' + p.M1 + ' Nm')} ab. Verluste vernachlässigen. Berechne a) die Zähnezahlsumme z_1 + z_2, b) z_2, c) z_4, d) z_6, e)–g) n_ab mit K1, K2 und K3, h) M_ab im langsamsten Gang. i) Warum haben alle Radpaare dieselbe Zähnezahlsumme?`,
    asks: (p) => {
      const opts = ['Fester Achsabstand und gleicher Modul bei allen Paaren', 'Alle Räder sollen gleich schnell drehen', 'Damit alle Kupplungen gleich gross sind'];
      const why = [undefined, 'Die Räder drehen verschieden schnell, darum gibt es ja drei Gänge.', 'Die Kupplungsgrösse hängt vom Moment ab, nicht von den Zähnen.'];
      return [
        { k: 'a) z_1 + z_2', unit: '', v: p.S },
        { k: 'b) z_2', unit: '', v: p.S - p.z1 },
        { k: 'c) z_4', unit: '', v: p.S - p.z3 },
        { k: 'd) z_6', unit: '', v: p.S - p.z5 },
        { k: 'e) n_ab (K1)', unit: '1/min', v: (p.n1 * p.z1) / (p.S - p.z1) },
        { k: 'f) n_ab (K2)', unit: '1/min', v: (p.n1 * p.z3) / (p.S - p.z3) },
        { k: 'g) n_ab (K3)', unit: '1/min', v: (p.n1 * p.z5) / (p.S - p.z5) },
        { k: 'h) M_ab langsamster Gang', unit: 'Nm', v: (p.M1 * (p.S - p.z1)) / p.z1 },
        { kind: 'choice', k: 'i) Gleiche Summe, weil …', opts: p.ord.map((j: number) => opts[j]), a: p.ord.indexOf(0), why: p.ord.map((j: number) => why[j]) },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.S / 2, msg: 'Der Faktor 2 fehlt: a = m · (z_1 + z_2) : 2, also z_1 + z_2 = 2 · a : m.' },
      { ask: 4, v: (p.n1 * (p.S - p.z1)) / p.z1, msg: 'Verkehrt herum. Das kleine Rad treibt das grosse: ins Langsame, n_ab = n_1 · z_1 : z_2.' },
      { ask: 7, v: (p.M1 * p.z1) / (p.S - p.z1), msg: 'Im langsamsten Gang ist das Moment am grössten: M_ab = M_1 · i.' },
    ],
    tipps: (p) => [
      'a = m · (z_1 + z_2) : 2. Nach z_1 + z_2 umstellen. Die Summe gilt für alle drei Paare.',
      `z_1 + z_2 = 2 · ${fmt((p.mm * p.S) / 2)} mm : ${fmt(p.mm)} mm = ${p.S}. Dann z_2 = ${p.S} − ${p.z1}.`,
      'Pro Gang: i = z_getrieben : z_treibend, n_ab = n_1 : i. Langsamster Gang = grösstes i.',
    ],
    loesung: (p) => {
      const pr = [[p.z1, p.S - p.z1], [p.z3, p.S - p.z3], [p.z5, p.S - p.z5]];
      return [
        `a) ${eq('z_1 + z_2 = 2 · ' + l('a') + ' : m = 2 · ' + fmt((p.mm * p.S) / 2) + ' mm : ' + fmt(p.mm) + ' mm = ' + p.S)}`,
        `b)–d) ${eq('z_2 = ' + p.S + ' − ' + p.z1 + ' = ' + pr[0][1])}, ${eq('z_4 = ' + p.S + ' − ' + p.z3 + ' = ' + pr[1][1])}, ${eq('z_6 = ' + p.S + ' − ' + p.z5 + ' = ' + pr[2][1])}`,
        ...pr.map(([a, b], j) => `${'efg'[j]}) K${j + 1}: ${eq('i = ' + b + ' : ' + a + ' = ' + fmt(b / a))} → ${eq(v('n_ab') + ' = ' + v(rpm(p.n1)) + ' : ' + fmt(b / a) + ' = ' + v(rpm((p.n1 * a) / b)))}`),
        `h) Langsamster Gang = K1 (grösstes i): ${eq(m('M_ab') + ' = ' + m('M_1') + ' · i = ' + p.M1 + ' Nm · ' + fmt(pr[0][1] / pr[0][0]) + ' = ' + m(fmt((p.M1 * pr[0][1]) / pr[0][0]) + ' Nm'))}`,
        'i) Beide Wellen haben einen festen Achsabstand a. Alle Räder haben denselben Modul m. Aus a = m · (z_1 + z_2) : 2 folgt: Die Summe ist bei jedem Paar gleich.',
      ];
    },
  }),
  // ---------------- Kegelrad, Schnecke, Kette (03.12.2026) ----------------
  task({
    id: 'u32', karte: 'andere', stufe: 1, familie: 'rechnen', title: 'Schneckengetriebe: Übersetzung',
    gen: () => ({ g: pick([1, 1, 2, 3]), z2: pick([20, 30, 40, 50, 60]), n1: pick([...MOTOR]) }),
    draw: () => getriebe('schnecke'),
    text: (p) => `Eine ${p.g}-gängige Schnecke (z₁ = ${p.g}) treibt ein Schneckenrad mit z₂ = ${p.z2} Zähnen. Der Motor dreht mit ${v('n₁ = ' + rpm(p.n1))}. Berechne a) die Übersetzung i und b) die Drehzahl n₂ des Schneckenrads.`,
    asks: (p) => [{ k: 'a) i', unit: '', v: p.z2 / p.g }, { k: 'b) n₂', unit: '/min', v: (p.n1 * p.g) / p.z2 }],
    fehler: (p) => [{ ask: 1, v: (p.n1 * p.z2) / p.g, msg: 'Ins Langsame: Das Schneckenrad dreht viel langsamer. n₂ = n₁ : i.' }],
    tipps: () => ['Bei der Schnecke zählt die Gangzahl wie die Zähnezahl des treibenden Rades.', 'i = z₂ : Gangzahl', 'n₂ = n₁ : i'],
    loesung: (p) => [`a) ${eq('i = z_2 : z_1 = ' + p.z2 + ' : ' + p.g + ' = ' + fmt(p.z2 / p.g))}`, `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + p.n1 + ' : ' + fmt(p.z2 / p.g) + ' = ' + v(rpm((p.n1 * p.g) / p.z2)))}`, 'Mit einer Stufe erreicht man so sehr grosse Übersetzungen (bis etwa 100).'],
  }),

  task({
    id: 'u33', karte: 'andere', stufe: 2, familie: 'umgekehrt', title: 'Schnecke: Zähnezahl des Rades bestimmen',
    gen: () => {
      const g = pick([1, 2]), z2 = pick([30, 40, 50, 60]), n1 = pick([1440, 2880]);
      return { g, z2, n1, n2: (n1 * g) / z2 };
    },
    draw: () => getriebe('schnecke'),
    text: (p) => `Ein Förderband soll mit ${v('n₂ = ' + fmt(p.n2, 1) + ' /min')} laufen. Der Motor hat ${v('n₁ = ' + rpm(p.n1))}. Du nimmst eine ${p.g}-gängige Schnecke. Wie viele Zähne braucht das Schneckenrad?`,
    asks: (p) => [{ k: 'z₂', unit: '', v: p.z2, tol: 0.001 }],
    fehler: (p) => (p.g > 1 ? [{ ask: 0, v: p.n1 / p.n2, msg: `Das ist nur i. Bei einer ${p.g}-gängigen Schnecke ist z₂ = i · ${p.g}.` }] : []),
    tipps: () => ['Zuerst i = n₁ : n₂.', 'i = z₂ : Gangzahl', 'z₂ = i · Gangzahl'],
    loesung: (p) => [`${eq('i = ' + v('n_1 : n_2') + ' = ' + p.n1 + ' : ' + fmt(p.n2, 1) + ' = ' + fmt(p.n1 / p.n2))}`, `${eq('z_2 = i · z_1 = ' + fmt(p.n1 / p.n2) + ' · ' + p.g + ' = ' + p.z2)}`],
  }),

  task({
    id: 'u34', karte: 'andere', stufe: 1, familie: 'begruenden', title: 'Kegelrad und Schnecke: Besonderheiten',
    gen: () => ({ o: [0, 1, 2].map(() => gemischt([0, 1, 2, 3])) }),
    draw: () => getriebe('kegel'),
    text: () => 'Was stimmt?',
    asks: (p) => {
      const w = (k: string, o: number[], r: string, f: [string, string][]) => {
        const opts = [r, ...f.map((x) => x[0])], why = [undefined, ...f.map((x) => x[1])];
        return auswahl(k, { opts: o.map((i) => opts[i]), a: o.indexOf(0), why: o.map((i) => why[i]) });
      };
      return [
        w('a) Kegelradgetriebe', p.o[0], 'Die Wellen schneiden sich, meist unter 90°', [['Die Wellen sind parallel', 'Parallel sind sie beim Stirnradgetriebe.'], ['Die Wellen kreuzen sich mit Abstand', 'Das ist das Schneckengetriebe (oder Schraubradgetriebe).'], ['Die Übersetzung ist immer 1', 'Auch Kegelräder können verschieden viele Zähne haben: i = z₂ : z₁.']]),
        w('b) Schneckengetriebe', p.o[1], 'Grosse Übersetzung in einer Stufe, oft selbsthemmend', [['Sehr hoher Wirkungsgrad, über 98 %', 'Durch das Gleiten der Schnecke ist der Wirkungsgrad eher tief.'], ['Kann nur ins Schnelle übersetzen', 'Die Schnecke treibt, das Rad dreht langsam: ins Langsame.'], ['Wellen parallel', 'Die Wellen kreuzen sich unter 90°.']]),
        w('c) Selbsthemmend heisst', p.o[2], 'Das Rad kann die Schnecke nicht zurückdrehen', [['Das Getriebe bremst sich selbst bis zum Stillstand', 'Es läuft normal, solange die Schnecke treibt.'], ['Es braucht kein Öl', 'Gerade Schneckengetriebe brauchen gute Schmierung.'], ['Die Schnecke dreht in beide Richtungen gleich schnell', 'Das hat mit Selbsthemmung nichts zu tun.']]),
      ];
    },
    tipps: () => ['Stirnrad: parallel. Kegelrad: schneiden sich. Schnecke: kreuzen sich.', 'Die Schnecke gleitet am Rad. Das kostet Wirkungsgrad.', 'Selbsthemmung ist praktisch bei Hubwerken: Die Last dreht nicht zurück.'],
    loesung: () => ['a) Kegelrad: Wellen schneiden sich, meist 90°.', 'b) Schnecke: grosse Übersetzung, Wirkungsgrad tiefer, oft selbsthemmend.', 'c) Die Last kann die Schnecke nicht zurückdrehen. Gut für Hubtore und Hebebühnen.'],
  }),

  task({
    id: 'u35', karte: 'andere', stufe: 2, familie: 'rechnen', title: 'Kettentrieb am Velo',
    gen: () => ({ z1: pick([38, 42, 44, 48, 50]), z2: pick([12, 14, 16, 18, 21, 24]), n1: pick([60, 70, 80, 90]) }),
    text: (p) => `Am Velo hat das vordere Kettenrad z₁ = ${p.z1} Zähne, das hintere Ritzel z₂ = ${p.z2}. Du trittst mit ${v('n₁ = ' + p.n1 + ' /min')}. a) Wie gross ist die Übersetzung i? b) Wie schnell dreht das Hinterrad?`,
    asks: (p) => [{ k: 'a) i', unit: '', v: p.z2 / p.z1, d: 3 }, { k: 'b) n₂', unit: '/min', v: (p.n1 * p.z1) / p.z2 }],
    fehler: (p) => [{ ask: 1, v: (p.n1 * p.z2) / p.z1, msg: 'Vertauscht. Das kleine Ritzel hinten dreht schneller als die Kurbel.' }, { ask: 0, v: p.z1 / p.z2, msg: 'Die Formel ist i = z₂ : z₁ (getrieben : treibend). Ins Schnelle ist i kleiner als 1.' }],
    tipps: () => ['Kettentrieb rechnet man wie Zahnräder: i = z₂ : z₁.', 'Treibend ist vorne (Kurbel), getrieben hinten.', 'n₂ = n₁ : i. Ist i < 1, geht es ins Schnelle.'],
    loesung: (p) => [`a) ${eq('i = z_2 : z_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(p.z2 / p.z1, 3))} (ins Schnelle)`, `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + p.n1 + ' : ' + fmt(p.z2 / p.z1, 3) + ' = ' + v(rpm((p.n1 * p.z1) / p.z2)))}`, 'Beide Räder einer Kette drehen gleich herum (anders als zwei Zahnräder).'],
  }),
];

export const AUFGABEN: Task[] = LISTE.map((t) =>
  t.fehler
    ? {
        ...t,
        // Fehlwerte, die zufällig sehr nahe am richtigen Wert liegen, fallen weg.
        fehler: (p) =>
          t.fehler!(p).filter((e) => {
            const a = t.asks(p)[e.ask];
            return 'kind' in a && a.kind === 'choice' ? true : Math.abs(e.v - (a as { v: number }).v) > 0.05 * Math.abs((a as { v: number }).v);
          }),
      }
    : t,
);
