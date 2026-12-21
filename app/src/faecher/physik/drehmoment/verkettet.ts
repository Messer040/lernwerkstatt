// Lernkarte «Hebel hintereinander» (Niveau-Check N12, 21.12.2026).
// Basis: Tabellenbuch Metall S. 35 (Hebelgesetz F₁ · l₁ = F₂ · l₂). Die Kraft am Ende von Hebel 1 ist die Kraft am Anfang von Hebel 2.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 2.2.2 (27/7 Bolzenschneider, 27/8 Vorschneider). Eigene Bilder und Motive.
// Lösungsbuch geprüft: 27/7 F₃ = 9,6 kN, F₄ = 28,8 kN; 27/8 F₃ = 680 N, F₂ = 1360 N (tests/hebel-kette.test.ts).
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { bolzenschneider } from './bilder-verkettet';

const AP = 'nach Arbeitsbuch Physik ';
const kN = (x: number) => `${fmt(x / 1000, 2)} kN`;

/** Zwei Hebel hintereinander: F₃ = F₁ · r₁ : r₂, F₄ = F₃ · r₃ : r₄. */
export function kette2(p: { F1: number; r1: number; r2: number; r3: number; r4: number }) {
  const F3 = (p.F1 * p.r1) / p.r2, F4 = (F3 * p.r3) / p.r4;
  return { F3, F4, i1: p.r1 / p.r2, i2: p.r3 / p.r4, i: F4 / p.F1 };
}

// ---------- d27: Bolzenschneider (rot, Buchwerte 27/7) ----------
interface P27 { F1: number; L: number; r2: number; r3: number; r4: number }
const D27: Task = task<P27>({
  id: 'd27', karte: 'verkettet', stufe: 3, familie: 'kette', knobel: true, title: 'Bolzenschneider: zwei Hebel hintereinander', src: `${AP}27/7`,
  gen: erst({ F1: 300, L: 660, r2: 20, r3: 150, r4: 50 }, () => ({
    F1: pick([200, 250, 300, 350]), L: pick([520, 580, 620, 660, 720]), r2: pick([20, 25, 30]), r3: pick([120, 150, 160]), r4: pick([40, 50, 60]),
  })),
  draw: (p) => bolzenschneider({ r1: `${p.L}`, r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F4: 'F₄ = ?', vonGelenk: true }),
  loesungsbild: (p) => {
    const k = kette2({ F1: p.F1, r1: p.L - p.r2, r2: p.r2, r3: p.r3, r4: p.r4 });
    return bolzenschneider({ r1: `${p.L}`, r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F3: `F₃ = ${kN(k.F3)}`, F4: `F₄ = ${kN(k.F4)}`, vonGelenk: true, momente: true });
  },
  text: (p) => `Mit einem Bolzenschneider soll ein Bolzen durchgetrennt werden. An jedem Griff drückt die Hand mit ${f(`F₁ = ${p.F1} N`)}. Jeder Griff dreht um das Mittelgelenk D₁ und drückt im Gelenk G auf die Backe. Die Backe dreht um D₂ und schneidet den Bolzen. Masse im Bild in mm. a) Wie lang ist der Hebelarm r₁ des Griffs? b) Welche Kraft F₃ wirkt im Gelenk G? c) Welche Schnittkraft F₄ entsteht am Bolzen? d) Wie viel Mal grösser ist F₄ als F₁?`,
  asks: (p) => {
    const k = kette2({ F1: p.F1, r1: p.L - p.r2, r2: p.r2, r3: p.r3, r4: p.r4 });
    return [
      { k: 'a) r₁', unit: 'mm', v: p.L - p.r2 },
      { k: 'b) F₃', unit: 'kN', v: k.F3 / 1000 },
      { k: 'c) F₄', unit: 'kN', v: k.F4 / 1000 },
      { k: 'd) F₄ : F₁', unit: '', v: k.i },
    ];
  },
  fehler: (p) => {
    const k = kette2({ F1: p.F1, r1: p.L - p.r2, r2: p.r2, r3: p.r3, r4: p.r4 });
    return [
      { ask: 0, v: p.L, msg: `Das Mass ${p.L} mm beginnt beim Gelenk G, nicht beim Drehpunkt D₁. r₁ = ${p.L} mm − ${p.r2} mm.` },
      { ask: 1, v: (p.F1 * p.L) / p.r2 / 1000, msg: `Hebelarm r₁ falsch: Das Mass ${p.L} mm geht bis G. Vom Drehpunkt D₁ aus sind es ${p.L - p.r2} mm.` },
      { ask: 2, v: (k.F3 * p.r4) / p.r3 / 1000, msg: 'An der Backe sind die Hebelarme vertauscht. Die Kraft wird grösser, weil der Bolzen nahe bei D₂ liegt: F₄ = F₃ · r₃ : r₄.' },
      { ask: 2, v: (p.F1 * (k.i1 + k.i2)) / 1000, msg: 'Die zwei Übersetzungen werden multipliziert, nicht addiert.' },
      { ask: 3, v: k.i1 + k.i2, msg: 'Hintereinander geschaltete Hebel: Die Verhältnisse multiplizieren sich.' },
    ];
  },
  tipps: () => [
    'Zwei Hebel hintereinander: Die Kraft, die Hebel 1 im Gelenk G abgibt, ist die Kraft, die Hebel 2 bekommt.',
    'Hebel 1 (Griff) um D₁: F₁ · r₁ = F₃ · r₂. Achtung: r₁ beginnt bei D₁, nicht bei G.',
    'Hebel 2 (Backe) um D₂: F₃ · r₃ = F₄ · r₄. Kontrolle: F₄ : F₁ = (r₁ : r₂) · (r₃ : r₄).',
  ],
  loesung: (p) => {
    const r1 = p.L - p.r2, k = kette2({ F1: p.F1, r1, r2: p.r2, r3: p.r3, r4: p.r4 });
    return [
      `Formel ohne Zahlen: ${eq(f('F₃') + ' = ' + f('F₁') + ' · ' + l('r₁') + ' : ' + l('r₂'))}, ${eq(f('F₄') + ' = ' + f('F₃') + ' · ' + l('r₃') + ' : ' + l('r₄'))}`,
      `a) Das Mass ${p.L} mm beginnt beim Gelenk G. Vom Drehpunkt D₁ aus: ${eq(l(`r₁ = ${p.L} mm − ${p.r2} mm = ${r1} mm`))}`,
      `b) Hebel 1 (Griff) um D₁: ${eq(`${f('F₃')} = ${f(`${p.F1} N`)} · ${l(`${r1} mm`)} : ${l(`${p.r2} mm`)} = ${f(`${fmt(k.F3)} N = ${kN(k.F3)}`)}`)}`,
      `c) Hebel 2 (Backe) um D₂: ${eq(`${f('F₄')} = ${f(`${fmt(k.F3)} N`)} · ${l(`${p.r3} mm`)} : ${l(`${p.r4} mm`)} = ${f(`${fmt(k.F4)} N = ${kN(k.F4)}`)}`)}`,
      `d) ${eq(`F₄ : F₁ = ${fmt(k.F4)} N : ${p.F1} N = ${fmt(k.i)}`)}. Kontrolle: ${eq(`(${r1} : ${p.r2}) · (${p.r3} : ${p.r4}) = ${fmt(k.i1)} · ${fmt(k.i2)} = ${fmt(k.i)}`)}`,
      'Vorstellung: Zwei Hebel hintereinander multiplizieren ihre Wirkung. So schafft die Hand einige Tonnen Schnittkraft.',
    ];
  },
});

// ---------- d28: Vorschneider ohne Bild (Skizze selbst, Buchwerte 27/8) ----------
interface P28 { F1: number; r1: number; r2: number; r3: number; r4: number }
const D28: Task = task<P28>({
  id: 'd28', karte: 'verkettet', stufe: 3, familie: 'kette', knobel: true, title: 'Vorschneider: Skizze selbst zeichnen', src: `${AP}27/8`,
  gen: erst({ F1: 80, r1: 85, r2: 10, r3: 30, r4: 15 }, () => ({
    F1: pick([60, 80, 100, 120]), r1: pick([75, 85, 90, 100]), r2: pick([8, 10, 12]), r3: pick([25, 30, 36]), r4: pick([10, 12, 15]),
  })),
  text: (p) => `Ein Hebel-Vorschneider (Zange zum Abzwicken von Draht) hat zwei Hebel hintereinander. Die Griffe drehen um das Griffgelenk D₁. Die Hand drückt ${l(`r₁ = ${p.r1} mm`)} von D₁ entfernt mit ${f(`F₁ = ${p.F1} N`)}. Auf der anderen Seite von D₁, im Abstand ${l(`r₂ = ${p.r2} mm`)}, drückt der Griff auf die Schneidbacke. Die Backe dreht um D₂. Ihr Druckpunkt liegt ${l(`r₃ = ${p.r3} mm`)} von D₂ entfernt, die Schneide ${l(`r₄ = ${p.r4} mm`)} auf der anderen Seite von D₂.<br>Zeichne zuerst eine Skizze: zwei Balken mit Drehpunkt, Kräfte als Pfeile, Hebelarme bemasst. a) Kraft F₃ auf die Backe? b) Schnittkraft F₂ an der Schneide?`,
  asks: (p) => {
    const k = kette2(p);
    return [{ k: 'a) F₃', unit: 'N', v: k.F3 }, { k: 'b) F₂', unit: 'N', v: k.F4 }];
  },
  fehler: (p) => {
    const k = kette2(p);
    return [
      { ask: 0, v: (p.F1 * p.r2) / p.r1, msg: 'Hebelarme vertauscht. Die grosse Kraft entsteht am kurzen Arm: F₃ = F₁ · r₁ : r₂.' },
      { ask: 1, v: (p.F1 * p.r3) / p.r4, msg: 'Du hast den ersten Hebel übersprungen. Auf die Backe wirkt F₃, nicht F₁.' },
      { ask: 1, v: (k.F3 * p.r4) / p.r3, msg: 'An der Backe sind die Arme vertauscht: F₂ = F₃ · r₃ : r₄.' },
    ];
  },
  tipps: () => [
    'Skizze: Hebel 1 mit D₁ in der Mitte, links r₂, rechts r₁. Hebel 2 mit D₂, links r₄, rechts r₃. F₃ verbindet die beiden.',
    'Hebel 1: F₁ · r₁ = F₃ · r₂.',
    'Hebel 2: F₃ · r₃ = F₂ · r₄.',
  ],
  loesung: (p) => {
    const k = kette2(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F₃') + ' = ' + f('F₁') + ' · ' + l('r₁') + ' : ' + l('r₂'))}, ${eq(f('F₂') + ' = ' + f('F₃') + ' · ' + l('r₃') + ' : ' + l('r₄'))}`,
      'Skizze: zwei zweiseitige Hebel. Was Hebel 1 bei r₂ abgibt, nimmt Hebel 2 bei r₃ auf.',
      `a) ${eq(`${f('F₃')} = ${f(`${p.F1} N`)} · ${l(`${p.r1} mm`)} : ${l(`${p.r2} mm`)} = ${f(`${fmt(k.F3)} N`)}`)}`,
      `b) ${eq(`${f('F₂')} = ${f(`${fmt(k.F3)} N`)} · ${l(`${p.r3} mm`)} : ${l(`${p.r4} mm`)} = ${f(`${fmt(k.F4)} N`)}`)}`,
      `Kontrolle: ${eq(`F₂ : F₁ = (${p.r1} : ${p.r2}) · (${p.r3} : ${p.r4}) = ${fmt(k.i)}`)}`,
    ];
  },
});

// ---------- d29: umgekehrt, wie lang müssen die Griffe sein? ----------
interface P29 { F1: number; F4: number; r2: number; r3: number; r4: number }
const D29: Task = task<P29>({
  id: 'd29', karte: 'verkettet', stufe: 2, familie: 'umgekehrt', title: 'Bolzenschneider: Wie lang müssen die Griffe sein?', src: `${AP}27/7 (umgekehrt)`,
  gen: () => ({ F1: pick([200, 250, 300]), F4: pick([20, 24, 30, 36]) * 1000, r2: pick([20, 25]), r3: pick([120, 150]), r4: pick([40, 50, 60]) }),
  draw: (p) => bolzenschneider({ r1: 'r₁ = ?', r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F4: `F₄ = ${kN(p.F4)}` }),
  text: (p) => `Ein Monteur entwirft einen Bolzenschneider. Am Bolzen braucht es die Schnittkraft ${f(`F₄ = ${kN(p.F4)}`)}. Die Hand soll an jedem Griff nicht mehr als ${f(`F₁ = ${p.F1} N`)} aufbringen. Die Masse der Backe und das kurze Mass r₂ stehen im Bild (mm). a) Welche Kraft F₃ muss der Griff im Gelenk G liefern? b) Wie lang muss der Hebelarm r₁ mindestens sein?`,
  asks: (p) => {
    const F3 = (p.F4 * p.r4) / p.r3;
    return [{ k: 'a) F₃', unit: 'N', v: F3 }, { k: 'b) r₁', unit: 'mm', v: (F3 * p.r2) / p.F1 }];
  },
  fehler: (p) => {
    const F3 = (p.F4 * p.r4) / p.r3;
    return [
      { ask: 0, v: (p.F4 * p.r3) / p.r4, msg: 'Rückwärts gerechnet wird F₃ kleiner als F₄: F₃ = F₄ · r₄ : r₃.' },
      { ask: 1, v: (p.F4 * p.r2) / p.F1, msg: 'Du hast die Backe übersprungen. Am Griff wirkt im Gelenk G nur F₃, nicht F₄.' },
      { ask: 1, v: (p.F1 * p.r2) / F3, msg: 'Umstellen prüfen: r₁ = F₃ · r₂ : F₁.' },
    ];
  },
  tipps: () => [
    'Rückwärts rechnen: zuerst die Backe (Hebel 2), dann den Griff (Hebel 1).',
    'Backe um D₂: F₃ · r₃ = F₄ · r₄ → F₃ = F₄ · r₄ : r₃.',
    'Griff um D₁: F₁ · r₁ = F₃ · r₂ → r₁ = F₃ · r₂ : F₁.',
  ],
  loesung: (p) => {
    const F3 = (p.F4 * p.r4) / p.r3, r1 = (F3 * p.r2) / p.F1;
    return [
      `Formel ohne Zahlen: ${eq(f('F₃') + ' = ' + f('F₄') + ' · ' + l('r₄') + ' : ' + l('r₃'))}, ${eq(l('r₁') + ' = ' + f('F₃') + ' · ' + l('r₂') + ' : ' + f('F₁'))}`,
      `a) ${eq(`${f('F₃')} = ${f(`${fmt(p.F4)} N`)} · ${l(`${p.r4} mm`)} : ${l(`${p.r3} mm`)} = ${f(`${fmt(F3)} N`)}`)}`,
      `b) ${eq(`${l('r₁')} = ${f(`${fmt(F3)} N`)} · ${l(`${p.r2} mm`)} : ${f(`${p.F1} N`)} = ${l(`${fmt(r1)} mm`)}`)}`,
      `Kontrolle: ${eq(`${p.F1} N · (${fmt(r1)} : ${p.r2}) · (${p.r3} : ${p.r4}) = ${fmt(p.F4)} N`)}`,
    ];
  },
});

// ---------- d30: Fehler finden und begründen ----------
interface P30 { F1: number; r1: number; r2: number; r3: number; r4: number; o: number[][] }
const D30: Task = task<P30>({
  id: 'd30', karte: 'verkettet', stufe: 2, familie: 'fehler', title: 'Fehler finden: Ninas Bolzenschneider', src: `${AP}27/7 (Fehler finden)`,
  gen: () => ({ F1: pick([200, 250, 300]), r1: pick([500, 560, 600, 640]), r2: pick([20, 25]), r3: pick([120, 150]), r4: pick([40, 50]), o: ord(4, 4) }),
  draw: (p) => bolzenschneider({ r1: `${p.r1}`, r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F4: 'F₄ = ?' }),
  text: (p) => {
    const k = kette2(p), falsch = (k.F3 * p.r4) / p.r3;
    return `Nina rechnet die Schnittkraft des Bolzenschneiders aus (Masse im Bild in mm, r₁ von D₁ aus):<br>Zeile 1: F₃ = ${p.F1} N · ${p.r1} mm : ${p.r2} mm = ${fmt(k.F3)} N<br>Zeile 2: F₄ = ${fmt(k.F3)} N · ${p.r4} mm : ${p.r3} mm = ${fmt(falsch)} N<br>a) Wo liegt der Fehler? b) Wie gross ist F₄ richtig? c) Warum baut man zwei Hebel hintereinander?`;
  },
  asks: (p) => [
    W('a) Fehler', p.o[0], 'Zeile 2: An der Backe sind r₃ und r₄ vertauscht', [
      ['Zeile 1: An der Griffseite sind r₁ und r₂ vertauscht', 'Zeile 1 stimmt: Langer Griff, kurzer Arm, also wird F₃ gross.'],
      ['Zeile 2: Man müsste F₁ statt F₃ einsetzen', 'Auf die Backe wirkt die Kraft aus dem Gelenk G, also F₃.'],
      ['Nichts, beide Zeilen stimmen', 'Die Schnittkraft kann nicht kleiner sein als F₃. Der Bolzen liegt nahe bei D₂.'],
    ]),
    { k: 'b) F₄', unit: 'N', v: kette2(p).F4 },
    W('c) Zwei Hebel hintereinander, weil', p.o[1], 'sich die beiden Übersetzungen multiplizieren', [
      ['sich die beiden Übersetzungen addieren', 'Hintereinander heisst: Die Kraft von Hebel 1 wird von Hebel 2 nochmals vervielfacht, also mal.'],
      ['der Weg an der Schneide grösser wird', 'Umgekehrt: Der Weg an der Schneide wird sehr klein. Was man an Kraft gewinnt, verliert man an Weg.'],
      ['die Reibung in den Gelenken kleiner wird', 'Mehr Gelenke haben eher mehr Reibung. Der Grund ist die grosse Übersetzung.'],
    ]),
  ],
  fehler: (p) => {
    const k = kette2(p);
    return [
      { ask: 1, v: (k.F3 * p.r4) / p.r3, msg: 'Das ist Ninas Wert. An der Backe gilt F₄ = F₃ · r₃ : r₄.' },
      { ask: 1, v: p.F1 * (k.i1 + k.i2), msg: 'Die Übersetzungen werden multipliziert, nicht addiert.' },
    ];
  },
  tipps: () => [
    'Prüfe jede Zeile mit dem Hebelgesetz: grosse Kraft am kurzen Arm.',
    'Der Bolzen liegt nahe bei D₂ (kurzer Arm r₄), das Gelenk G weiter weg (r₃).',
    'F₄ = F₃ · r₃ : r₄. Hintereinander: F₄ : F₁ = (r₁ : r₂) · (r₃ : r₄).',
  ],
  loesung: (p) => {
    const k = kette2(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F₄') + ' = ' + f('F₃') + ' · ' + l('r₃') + ' : ' + l('r₄'))}`,
      'a) <b>Zeile 2</b>: Nina hat r₃ und r₄ vertauscht. Ihre Schnittkraft wäre kleiner als F₃. Das kann nicht sein, weil der Bolzen nahe bei D₂ liegt.',
      `b) ${eq(`${f('F₄')} = ${f(`${fmt(k.F3)} N`)} · ${l(`${p.r3} mm`)} : ${l(`${p.r4} mm`)} = ${f(`${fmt(k.F4)} N`)}`)}`,
      `c) Die Übersetzungen <b>multiplizieren</b> sich: ${eq(`${fmt(k.i1)} · ${fmt(k.i2)} = ${fmt(k.i)}`)}. Ein einziger Hebel mit dieser Übersetzung wäre ${fmt(k.i * p.r4 / 1000, 1)} m lang.`,
    ];
  },
});

export const VERKETTET: Task[] = sauber([D27, D28, D29, D30]);
