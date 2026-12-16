// Aufgaben zum Kapitel Leistung, Wirkungsgrad: Leistung, Wirkungsgrad, Gesamtwirkungsgrad, Energiekosten.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m as mo, v as w } from '../../../core/text';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import * as B from './bilder';

const g = 9.81;
const d2 = (x: number) => fmt(x, 2);

export const AUFGABEN: Task[] = [
  // ---------- Leistung: Arbeit pro Zeit ----------

  task({
    id: 'p1', karte: 'leistung', stufe: 1, familie: 'rechnen',
    title: 'Leistung aus Arbeit und Zeit',
    gen: () => ({ W: rng(2000, 20000, 1000), t: rng(4, 40, 2) }),
    draw: (p) => B.heben({ h: 'h', lines: [`W = ${p.W} J`, `t = ${p.t} s`, 'P = ?'], c0: true }),
    text: (p) => `Ein Hubwerk verrichtet die Arbeit ${w('W = ' + p.W + ' J')} in der Zeit t = ${p.t} s. Wie gross ist die Leistung P?`,
    asks: (p) => [{ k: 'P', unit: 'W', v: p.W / p.t }],
    fehler: (p) => [{ ask: 0, v: p.W * p.t, msg: 'Du hast multipliziert. Leistung ist Arbeit pro Zeit: P = W : t.' }],
    tipps: () => ['Leistung ist Arbeit pro Zeit.', 'P = W : t. Die Einheit ist J/s = W (Watt).', 'Teile die Arbeit in J durch die Zeit in s.'],
    loesung: (p) => [
      `Formel: ${eq(w('P') + ' = ' + w('W') + ' : t')}`,
      `Einsetzen: ${eq(w('P') + ' = ' + p.W + ' J : ' + p.t + ' s')}`,
      `Resultat: ${eq(w('P = ' + fmt(p.W / p.t) + ' W'))}`,
      'Vorstellung: Dieselbe Arbeit in der halben Zeit braucht die doppelte Leistung.',
    ],
  }),

  task({
    id: 'p2', karte: 'leistung', stufe: 2, familie: 'rechnen',
    title: 'Kran: Hubleistung',
    gen: () => ({ m: rng(300, 1000, 100), h: rng(4, 12, 1), t: rng(5, 20, 5) }),
    draw: (p) => B.heben({ h: `h = ${p.h} m`, m: `m = ${p.m} kg`, lines: ['P = ?', `t = ${p.t} s`], c0: true }),
    text: (p) => `Ein Kran hebt m = ${p.m} kg in t = ${p.t} s um ${l('h = ' + p.h + ' m')}. Berechne a) die Hubarbeit W und b) die Hubleistung P in kW. (g = 9,81 m/s²)`,
    asks: (p) => [
      { k: 'a) W', unit: 'J', v: p.m * g * p.h },
      { k: 'b) P', unit: 'kW', v: (p.m * g * p.h) / p.t / 1000 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.m * p.h, msg: 'Du hast g vergessen. Die Kraft beim Heben ist F_G = m · g.' },
      { ask: 1, v: (p.m * g * p.h * p.t) / 1000, msg: 'Du hast mit der Zeit multipliziert. Leistung ist Arbeit : Zeit.' },
    ],
    tipps: () => ['Zuerst die Hubarbeit: W = m · g · h.', 'Dann die Leistung: P = W : t.', 'Rechne am Schluss in kW um: 1 kW = 1000 W.'],
    loesung: (p) => {
      const W = p.m * g * p.h;
      return [
        `Hubarbeit: ${eq(w('W') + ' = m · g · ' + l('h') + ' = ' + p.m + ' kg · 9,81 m/s² · ' + p.h + ' m = ' + w(fmt(W) + ' J'))}`,
        `Leistung: ${eq(w('P') + ' = ' + w('W') + ' : t = ' + fmt(W) + ' J : ' + p.t + ' s = ' + w(fmt(W / p.t) + ' W'))}`,
        `Resultat: ${eq(w('P = ' + d2(W / p.t / 1000) + ' kW'))}`,
      ];
    },
  }),

  task({
    id: 'p3', karte: 'leistung', stufe: 2, familie: 'rechnen',
    title: 'Förderband: Leistung aus Kraft und Geschwindigkeit',
    gen: () => ({ F: rng(200, 2000, 100), v: pick([0.5, 0.8, 1.2, 1.5, 2]) }),
    draw: (p) => B.band({ F: `F = ${p.F} N`, v: `v = ${fmt(p.v, 1)} m/s` }),
    text: (p) => `Ein Förderband zieht mit der Kraft ${f('F = ' + p.F + ' N')}. Es läuft mit ${w('v = ' + fmt(p.v, 1) + ' m/s')}. Welche Leistung P braucht das Band?`,
    asks: (p) => [{ k: 'P', unit: 'W', v: p.F * p.v }],
    fehler: (p) => [{ ask: 0, v: p.F / p.v, msg: 'Du hast geteilt. Bei gleichmässiger Bewegung gilt P = F · v.' }],
    tipps: () => ['Bei gleichmässiger Bewegung gilt: Leistung = Kraft mal Geschwindigkeit.', 'P = F · v', 'F in N mal v in m/s ergibt W.'],
    loesung: (p) => [
      `Formel: ${eq(w('P') + ' = ' + f('F') + ' · v')}`,
      `Einsetzen: ${eq(w('P') + ' = ' + f(p.F + ' N') + ' · ' + fmt(p.v, 1) + ' m/s')}`,
      `Resultat: ${eq(w('P = ' + fmt(p.F * p.v) + ' W'))}`,
      `Herleitung: ${eq('P = W : t = F · s : t = F · v')}, weil s : t die Geschwindigkeit ist.`,
    ],
  }),

  task({
    id: 'p7', karte: 'leistung', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: Leistung von Mia',
    gen: () => ({ W: rng(6000, 30000, 2000), t: rng(4, 12, 2) }),
    draw: (p) => B.heben({ h: 'h', lines: [`W = ${p.W} J`, `t = ${p.t} s`, 'P = ?'], c0: true }),
    text: (p) => `Ein Hubwerk verrichtet ${w('W = ' + p.W + ' J')} in t = ${p.t} s. Mia rechnet: «P = W · t = ${p.W} J · ${p.t} s = ${p.W * p.t}». a) Was ist falsch? b) Wie gross ist die Leistung richtig?`,
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Fehler',
        opts: [
          'Sie hat multipliziert. Leistung ist Arbeit durch Zeit.',
          'Sie hätte die Zeit in Minuten einsetzen müssen.',
          'Sie hätte W in kJ einsetzen müssen.',
          'Nichts, die Rechnung stimmt.',
        ],
        a: 0,
        why: [
          undefined,
          'Die Einheit W (Watt) ist J pro Sekunde. Die Zeit gehört in s.',
          'Das ändert nur die Zahl, nicht den Fehler. Der Fehler liegt in der Formel.',
          'J · s ist keine Leistung. Die Einheit der Leistung ist J/s = W.',
        ],
      },
      { k: 'b) P', unit: 'W', v: p.W / p.t },
    ],
    fehler: (p) => [{ ask: 1, v: p.W * p.t, msg: 'Das ist Mias Wert. Er hat die Einheit J·s. Leistung ist W : t.' }],
    tipps: () => ['Schau auf die Einheit von Mias Resultat. Ist das eine Leistung?', 'Leistung ist Arbeit pro Zeit. «Pro» heisst teilen.', 'P = W : t'],
    loesung: (p) => [
      `Mia hat multipliziert. Ihr Resultat hat die Einheit J·s. Eine Leistung hat die Einheit J/s = W.`,
      `Richtig: ${eq(w('P') + ' = ' + w('W') + ' : t = ' + p.W + ' J : ' + p.t + ' s = ' + w(fmt(p.W / p.t) + ' W'))}`,
      'Kontrolle: Dieselbe Arbeit in kürzerer Zeit muss eine grössere Leistung geben.',
    ],
  }),

  task({
    id: 'p8', karte: 'leistung', stufe: 1, familie: 'schaetzen', src: 'Kreativ · Abschätzen, ohne Taschenrechner',
    title: 'Wie viel leistet ein Mensch auf der Treppe?',
    gen: () => ({ m: pick([60, 70, 80, 90]), h: pick([3, 6]), t: pick([8, 10, 12, 15, 20]) }),
    draw: (p) => B.treppe({ m: `m = ${p.m} kg`, h: `h = ${p.h} m`, t: `t = ${p.t} s` }),
    text: (p) => `Ohne Taschenrechner: Eine Person mit m = ${p.m} kg steigt in t = ${p.t} s um ${l('h = ' + p.h + ' m')} die Treppe hoch. Schätze die Leistung. Rechne mit g ≈ 10 m/s². Eine Abweichung von 8 % ist erlaubt.`,
    asks: (p) => [{ k: 'P', unit: 'W', v: (p.m * g * p.h) / p.t, tol: 0.08 }],
    fehler: (p) => [{ ask: 0, v: (p.m * p.h) / p.t, msg: 'Du hast g vergessen. Die Person hebt ihr Gewicht F_G = m · g, nicht ihre Masse.' }],
    tipps: () => ['Die Person hebt ihr eigenes Gewicht. Das ist Hubarbeit.', 'W = m · g · h mit g ≈ 10. Dann P = W : t.', 'Beispiel: 70 kg · 10 · 3 m = 2100 J. Teile durch die Zeit.'],
    loesung: (p) => [
      `Hubarbeit gerundet: ${eq(w('W') + ' ≈ ' + p.m + ' kg · 10 m/s² · ' + p.h + ' m = ' + w(p.m * 10 * p.h + ' J'))}`,
      `Leistung gerundet: ${eq(w('P') + ' ≈ ' + p.m * 10 * p.h + ' J : ' + p.t + ' s ≈ ' + w(fmt((p.m * 10 * p.h) / p.t) + ' W'))}`,
      `Genau mit g = 9,81: ${eq(w('P = ' + fmt((p.m * g * p.h) / p.t) + ' W'))}`,
      'Ein Mensch leistet auf der Treppe einige hundert Watt. Das hält er nur kurz durch.',
    ],
  }),

  task({
    id: 'p10', karte: 'leistung', stufe: 2, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt',
    title: 'Auto: Zugkraft aus Leistung und Tempo',
    gen: () => ({ P: pick([15, 20, 30, 45, 60]), kmh: pick([36, 54, 72, 90, 108]) }),
    draw: (p) => B.auto({ v: `v = ${p.kmh} km/h`, m: `P = ${p.P} kW`, W: 'F = ?' }),
    text: (p) => `Ein Auto fährt gleichmässig mit ${w('v = ' + p.kmh + ' km/h')}. An den Rädern liegt die Leistung ${w('P = ' + p.P + ' kW')} an. Berechne a) die Geschwindigkeit v in m/s und b) die Antriebskraft F.`,
    asks: (p) => [
      { k: 'a) v', unit: 'm/s', v: p.kmh / 3.6 },
      { k: 'b) F', unit: 'N', v: (p.P * 1000) / (p.kmh / 3.6) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.kmh * 3.6, msg: 'Du hast mit 3,6 multipliziert. Von km/h nach m/s teilst du durch 3,6.' },
      { ask: 1, v: (p.P * 1000) / p.kmh, msg: 'Du hast v nicht in m/s umgerechnet. Teile erst durch 3,6.' },
      { ask: 1, v: p.P * 1000 * (p.kmh / 3.6), msg: 'Du hast multipliziert. Aus P = F · v folgt F = P : v.' },
    ],
    tipps: () => ['Aus P = F · v folgt F = P : v.', 'Rechne zuerst km/h in m/s um: durch 3,6. Dann kW in W: mal 1000.', 'F = P in W : v in m/s'],
    loesung: (p) => [
      `Geschwindigkeit: ${eq(w('v') + ' = ' + p.kmh + ' : 3,6 = ' + w(fmt(p.kmh / 3.6) + ' m/s'))}`,
      `Umstellen: ${eq(f('F') + ' = ' + w('P') + ' : v')}`,
      `Einsetzen: ${eq(f('F') + ' = ' + p.P * 1000 + ' W : ' + fmt(p.kmh / 3.6) + ' m/s = ' + f(fmt((p.P * 1000) / (p.kmh / 3.6)) + ' N'))}`,
      'Bei gleicher Leistung wird die Zugkraft kleiner, wenn das Auto schneller fährt.',
    ],
  }),

  // ---------- Wirkungsgrad ----------

  task({
    id: 'p4', karte: 'wirkungsgrad', stufe: 2, familie: 'rechnen',
    title: 'Wirkungsgrad eines Elektromotors',
    gen: () => ({ Pzu: pick([2.2, 3, 4, 5.5, 7.5]), eta: pick([0.75, 0.8, 0.85, 0.9]) }),
    draw: (p) => B.fluss([['Motor', `η = ${fmt(p.eta, 2)}`]], [`P_1 = ${fmt(p.Pzu, 1)} kW`, 'P_2 = ?']),
    text: (p) => `Ein Elektromotor nimmt die Leistung ${w('P_1 = ' + fmt(p.Pzu, 1) + ' kW')} auf (zugeführte Leistung). Sein Wirkungsgrad ist η = ${fmt(p.eta, 2)}. Berechne a) die abgegebene Leistung P_2 und b) die Verlustleistung.`,
    asks: (p) => [
      { k: 'a) P_2', unit: 'kW', v: p.Pzu * p.eta },
      { k: 'b) Verlust', unit: 'kW', v: p.Pzu * (1 - p.eta) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.Pzu / p.eta, msg: 'Du hast geteilt. Die abgegebene Leistung ist kleiner als die zugeführte: P_2 = η · P_1.' },
      { ask: 1, v: p.Pzu * p.eta, msg: 'Das ist die abgegebene Leistung. Der Verlust ist der Rest: P_1 − P_2.' },
    ],
    tipps: () => ['Wirkungsgrad = abgegebene Leistung : zugeführte Leistung.', 'P_2 = η · P_1', 'Verlust = P_1 − P_2'],
    loesung: (p) => [
      `Formel: ${eq('η = ' + w('P_2') + ' : ' + w('P_1'))}`,
      `Umstellen: ${eq(w('P_2') + ' = η · ' + w('P_1') + ' = ' + fmt(p.eta, 2) + ' · ' + fmt(p.Pzu, 1) + ' kW = ' + w(d2(p.Pzu * p.eta) + ' kW'))}`,
      `Verlust: ${eq(w('P_1') + ' − ' + w('P_2') + ' = ' + d2(p.Pzu * (1 - p.eta)) + ' kW')}`,
      `Der Wirkungsgrad ist immer kleiner als 1. Hier gehen ${fmt((1 - p.eta) * 100, 0)} % als Wärme verloren.`,
    ],
  }),

  task({
    id: 'p14', karte: 'wirkungsgrad', stufe: 1, familie: 'begruenden', src: 'Kreativ · Begründen',
    title: 'Kann ein Motor η = 1,05 haben?',
    gen: () => ({ Pzu: pick([2, 4, 5, 10]), eta: pick([0.6, 0.7, 0.8, 0.9]) }),
    draw: (p) => B.fluss([['Motor', 'η = ?']], [`P_1 = ${p.Pzu} kW`, `P_2 = ${fmt(p.Pzu * p.eta, 1)} kW`]),
    text: (p) => `Ein Prospekt behauptet: «Unser Motor hat den Wirkungsgrad η = 1,05.» a) Warum ist das nicht möglich? b) Ein anderer Motor nimmt ${w('P_1 = ' + p.Pzu + ' kW')} auf und gibt ${w('P_2 = ' + fmt(p.Pzu * p.eta, 1) + ' kW')} ab. Wie gross ist sein Wirkungsgrad η?`,
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Warum nicht?',
        opts: [
          'Er würde mehr Leistung abgeben, als er aufnimmt. Energie entsteht nie aus dem Nichts.',
          'Der Wirkungsgrad muss immer genau 1 sein.',
          'Wirkungsgrade gibt man nur in Prozent an.',
          'Das ist möglich, wenn der Motor gut gekühlt ist.',
        ],
        a: 0,
        why: [
          undefined,
          'Wegen der Verluste (Reibung, Wärme) ist η immer kleiner als 1.',
          'Man darf η auch als Dezimalzahl angeben. Das ändert nichts am Fehler.',
          'Kühlung senkt die Verluste. Sie macht aber nie mehr Leistung als zugeführt wird.',
        ],
      },
      { k: 'b) η', unit: '', v: p.eta },
    ],
    fehler: (p) => [{ ask: 1, v: 1 / p.eta, msg: 'Du hast P_1 durch P_2 geteilt. Es gilt η = P_2 : P_1. Das Resultat ist kleiner als 1.' }],
    tipps: () => ['Was kommt hinten aus dem Motor heraus? Kann es mehr sein als das, was hineingeht?', 'η = P_2 : P_1. Die abgegebene Leistung steht oben im Bruch.', 'Teile die abgegebene durch die zugeführte Leistung. Beide in kW.'],
    loesung: (p) => [
      'Ein Wirkungsgrad über 1 hiesse: Es kommt mehr Leistung heraus als hineingeht. Das gibt es nicht. Ein Teil geht immer als Wärme verloren.',
      `${eq('η = ' + w('P_2') + ' : ' + w('P_1') + ' = ' + fmt(p.Pzu * p.eta, 1) + ' kW : ' + p.Pzu + ' kW = ' + w(fmt(p.eta, 2)))}`,
      `Das sind ${fmt(p.eta * 100, 0)} %.`,
    ],
  }),

  task({
    id: 'p12', karte: 'wirkungsgrad', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: Motorleistung von Lisa',
    gen: () => ({ Pab: pick([1.5, 2, 2.4, 3, 4.5]), eta: pick([0.6, 0.7, 0.75, 0.8]) }),
    draw: (p) => B.fluss([['Hubwerk', `η = ${fmt(p.eta, 2)}`]], ['P_1 = ?', `P_2 = ${fmt(p.Pab, 1)} kW`]),
    text: (p) => `Ein Hubwerk muss ${w('P_2 = ' + fmt(p.Pab, 1) + ' kW')} abgeben. Sein Wirkungsgrad ist η = ${fmt(p.eta, 2)}. Lisa rechnet: «P_1 = η · P_2 = ${fmt(p.eta, 2)} · ${fmt(p.Pab, 1)} kW = ${d2(p.eta * p.Pab)} kW». a) Was stimmt nicht? b) Welche Motorleistung P_1 ist richtig?`,
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Fehler',
        opts: [
          'Lisa muss teilen: P_1 = P_2 : η. Der Motor muss mehr liefern, als am Ende ankommt.',
          'Lisa hätte P_2 und P_1 addieren müssen.',
          'Lisa hätte η in Prozent einsetzen müssen.',
          'Nichts, die Rechnung stimmt.',
        ],
        a: 0,
        why: [
          undefined,
          'Addieren gibt keinen Wirkungsgrad. Es gilt η = P_2 : P_1.',
          'Mit 80 statt 0,8 wäre das Ergebnis 100-mal zu gross.',
          'Lisas Motorleistung ist kleiner als die Leistung, die ankommen soll. Das geht nicht.',
        ],
      },
      { k: 'b) P_1', unit: 'kW', v: p.Pab / p.eta },
    ],
    fehler: (p) => [{ ask: 1, v: p.Pab * p.eta, msg: 'Das ist Lisas Wert. Sie hat multipliziert statt geteilt. P_1 muss grösser sein als P_2.' }],
    tipps: () => ['Vergleiche P_1 mit P_2. Welche Grösse muss grösser sein?', 'η = P_2 : P_1. Stelle nach P_1 um.', 'P_1 = P_2 : η'],
    loesung: (p) => [
      `Lisa hat mit η multipliziert. Dann wäre P_1 kleiner als P_2. Das ist unmöglich, denn die Verluste kommen dazu.`,
      `Richtig: ${eq(w('P_1') + ' = ' + w('P_2') + ' : η = ' + fmt(p.Pab, 1) + ' kW : ' + fmt(p.eta, 2) + ' = ' + w(d2(p.Pab / p.eta) + ' kW'))}`,
      'Merke: Zugeführt ist immer mehr als abgegeben.',
    ],
  }),

  task({
    id: 'p5', karte: 'wirkungsgrad', stufe: 3, familie: 'rechnen',
    title: 'Hubwerk: nötige Motorleistung',
    gen: () => ({ m: rng(300, 1000, 100), h: rng(4, 10, 1), t: rng(5, 20, 5), eta: pick([0.7, 0.75, 0.8, 0.85]) }),
    draw: (p) => B.heben({ h: `h = ${p.h} m`, m: `m = ${p.m} kg`, lines: ['P_1 = ?', `t = ${p.t} s`, `η = ${fmt(p.eta, 2)}`], c0: true }),
    text: (p) => `Ein Hubwerk soll m = ${p.m} kg in t = ${p.t} s um ${l('h = ' + p.h + ' m')} heben. Der Wirkungsgrad des Hubwerks ist η = ${fmt(p.eta, 2)}. Berechne a) die Hubleistung P_2 und b) die nötige Motorleistung P_1, beide in kW. (g = 9,81 m/s²)`,
    asks: (p) => {
      const Pab = (p.m * g * p.h) / p.t / 1000;
      return [
        { k: 'a) P_2', unit: 'kW', v: Pab },
        { k: 'b) P_1', unit: 'kW', v: Pab / p.eta },
      ];
    },
    fehler: (p) => {
      const Pab = (p.m * g * p.h) / p.t / 1000;
      return [
        { ask: 1, v: Pab * p.eta, msg: 'Du hast mit η multipliziert. Der Motor muss mehr liefern als die Last braucht: P_1 = P_2 : η.' },
        { ask: 1, v: Pab, msg: 'Das ist nur die Hubleistung. Die Verluste fehlen noch: P_1 = P_2 : η.' },
      ];
    },
    tipps: () => ['Die Hubleistung ist die abgegebene Leistung: P_2 = m · g · h : t.', 'Der Motor muss mehr liefern, weil Verluste entstehen.', 'P_1 = P_2 : η. Achtung: teilen, nicht multiplizieren.'],
    loesung: (p) => {
      const Pab = (p.m * g * p.h) / p.t;
      return [
        `Hubleistung: ${eq(w('P_2') + ' = m · g · h : t = ' + p.m + ' kg · 9,81 m/s² · ' + p.h + ' m : ' + p.t + ' s = ' + w(fmt(Pab) + ' W'))}`,
        `In kW: ${eq(w('P_2 = ' + d2(Pab / 1000) + ' kW'))}`,
        `Wirkungsgrad umstellen: ${eq(w('P_1') + ' = ' + w('P_2') + ' : η')}`,
        `Resultat: ${eq(w('P_1') + ' = ' + d2(Pab / 1000) + ' kW : ' + fmt(p.eta, 2) + ' = ' + w(d2(Pab / 1000 / p.eta) + ' kW'))}`,
        'Kontrolle: P_1 muss grösser sein als P_2. Wenn nicht, hast du multipliziert statt geteilt.',
      ];
    },
  }),

  task({
    id: 'p9', karte: 'wirkungsgrad', stufe: 3, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt, kombiniert',
    title: 'Wie lange braucht der Motor?',
    gen: () => ({ Pzu: pick([3, 4, 5.5, 7.5]), eta: pick([0.75, 0.8, 0.85]), m: pick([500, 800, 1000, 1200]), h: pick([4, 6, 8, 10]) }),
    draw: (p) => B.heben({ h: `h = ${p.h} m`, m: `m = ${p.m} kg`, lines: ['t = ?', `P_1 = ${fmt(p.Pzu, 1)} kW`, `η = ${fmt(p.eta, 2)}`], c0: true }),
    text: (p) => `Ein Motor nimmt ${w('P_1 = ' + fmt(p.Pzu, 1) + ' kW')} auf. Das Hubwerk hat den Wirkungsgrad η = ${fmt(p.eta, 2)}. Es hebt m = ${p.m} kg um ${l('h = ' + p.h + ' m')}. Berechne a) die abgegebene Leistung P_2, b) die Hubarbeit W und c) die Hubzeit t. (g = 9,81 m/s²)`,
    asks: (p) => {
      const W = p.m * g * p.h, Pab = p.Pzu * p.eta;
      return [
        { k: 'a) P_2', unit: 'kW', v: Pab },
        { k: 'b) W', unit: 'J', v: W },
        { k: 'c) t', unit: 's', v: W / (Pab * 1000) },
      ];
    },
    fehler: (p) => {
      const W = p.m * g * p.h, Pab = p.Pzu * p.eta;
      return [
        { ask: 0, v: p.Pzu / p.eta, msg: 'Du hast geteilt. Abgegeben wird weniger: P_2 = η · P_1.' },
        { ask: 2, v: W / (p.Pzu * 1000), msg: 'Du hast mit P_1 gerechnet. Fürs Heben zählt nur die abgegebene Leistung P_2 = η · P_1.' },
        { ask: 2, v: (Pab * 1000) / W, msg: 'Du hast den Bruch umgekehrt. Die Zeit ist t = W : P_2.' },
      ];
    },
    tipps: () => ['Fürs Heben zählt nur die abgegebene Leistung: P_2 = η · P_1.', 'Die Hubarbeit ist W = m · g · h. Aus P = W : t folgt t = W : P.', 't = W : P_2 mit P_2 in W (kW mal 1000).'],
    loesung: (p) => {
      const W = p.m * g * p.h, Pab = p.Pzu * p.eta;
      return [
        `Abgabe: ${eq(w('P_2') + ' = η · ' + w('P_1') + ' = ' + fmt(p.eta, 2) + ' · ' + fmt(p.Pzu, 1) + ' kW = ' + w(d2(Pab) + ' kW'))}`,
        `Hubarbeit: ${eq(w('W') + ' = m · g · h = ' + p.m + ' · 9,81 · ' + p.h + ' = ' + w(fmt(W) + ' J'))}`,
        `Zeit: ${eq('t = ' + w('W') + ' : ' + w('P_2') + ' = ' + fmt(W) + ' J : ' + fmt(Pab * 1000) + ' W = ' + fmt(W / (Pab * 1000)) + ' s')}`,
        'Ein stärkerer Motor oder ein besseres Getriebe verkürzt die Zeit.',
      ];
    },
  }),

  task({
    id: 'p11', karte: 'wirkungsgrad', stufe: 2, familie: 'waswaere', src: 'Kreativ · Was wäre wenn',
    title: 'Was wäre wenn: Getriebe läuft schlechter',
    gen: () => ({ Pab: pick([2, 3, 4]), e1: pick([0.9, 0.85]), e2: pick([0.7, 0.6]) }),
    draw: (p) => B.fluss([['Hubwerk', `η = ${fmt(p.e1, 2)} → ${fmt(p.e2, 2)}`]], ['P_1 = ?', `P_2 = ${p.Pab} kW`]),
    text: (p) => `Ein Hubwerk muss ${w('P_2 = ' + p.Pab + ' kW')} abgeben. Neu hat sein Wirkungsgrad η = ${fmt(p.e1, 2)}. Nach Jahren ohne Schmierung sinkt er auf η = ${fmt(p.e2, 2)}. Die Last bleibt gleich. Berechne a) die zugeführte Leistung P_1 mit dem abgenutzten Getriebe und b) die Mehrleistung gegenüber dem neuen Zustand, beide in kW. c) Wohin geht die Mehrleistung?`,
    asks: (p) => [
      { k: 'a) P_1 (abgenutzt)', unit: 'kW', v: p.Pab / p.e2 },
      { k: 'b) Mehrleistung', unit: 'kW', v: p.Pab / p.e2 - p.Pab / p.e1 },
      {
        kind: 'choice', k: 'c) Wohin geht sie?',
        opts: ['In die Last. Sie wird schneller gehoben.', 'Als Wärme in Getriebe und Umgebung.', 'Sie wird im Motor gespeichert.', 'Sie verschwindet, ohne etwas zu tun.'],
        a: 1,
        why: [
          'Die Last braucht gleich viel. Die Abgabe P_2 ist ja gleich geblieben.',
          undefined,
          'Ein Motor speichert keine Leistung. Das Mehr geht verloren.',
          'Energie verschwindet nie. Sie wird zu Wärme.',
        ],
      },
    ],
    fehler: (p) => [
      { ask: 0, v: p.Pab * p.e2, msg: 'Du hast mit η multipliziert. P_1 muss grösser sein als P_2: P_1 = P_2 : η.' },
      { ask: 1, v: p.Pab / p.e1, msg: 'Das ist P_1 bei gutem Wirkungsgrad. Gefragt ist der Unterschied zu P_1 bei schlechtem.' },
    ],
    tipps: () => ['Rechne beide Fälle einzeln: P_1 = P_2 : η.', 'Die Mehrleistung ist der Unterschied der beiden P_1.', 'Mehrleistung = P_1 (schlecht) − P_1 (gut)'],
    loesung: (p) => [
      `Mit η = ${fmt(p.e1, 2)}: ${eq(w('P_1') + ' = ' + p.Pab + ' : ' + fmt(p.e1, 2) + ' = ' + d2(p.Pab / p.e1) + ' kW')}`,
      `Mit η = ${fmt(p.e2, 2)}: ${eq(w('P_1') + ' = ' + p.Pab + ' : ' + fmt(p.e2, 2) + ' = ' + w(d2(p.Pab / p.e2) + ' kW'))}`,
      `Mehrleistung: ${eq(d2(p.Pab / p.e2) + ' − ' + d2(p.Pab / p.e1) + ' = ' + w(d2(p.Pab / p.e2 - p.Pab / p.e1) + ' kW'))}`,
      'Die Last merkt nichts davon. Der Mehrbedarf wird zu Wärme und Stromkosten.',
    ],
  }),

  // ---------- Gesamtwirkungsgrad: Verluste hintereinander ----------

  task({
    id: 'p6', karte: 'kette', stufe: 3, familie: 'kette',
    title: 'Gesamtwirkungsgrad: Motor und Getriebe',
    gen: () => ({ Pzu: pick([2.2, 3, 4, 5.5, 7.5, 11]), e1: pick([0.85, 0.88, 0.9]), e2: pick([0.9, 0.95, 0.97]) }),
    draw: (p) => B.fluss([['Motor', `η_1 = ${fmt(p.e1, 2)}`], ['Getriebe', `η_2 = ${fmt(p.e2, 2)}`]], [`P_1 = ${fmt(p.Pzu, 1)} kW`, '', 'P_2 = ?']),
    text: (p) => `Ein Motor mit η_1 = ${fmt(p.e1, 2)} treibt ein Getriebe mit η_2 = ${fmt(p.e2, 2)} an. Der Motor nimmt ${w('P_1 = ' + fmt(p.Pzu, 1) + ' kW')} auf. Berechne a) den Gesamtwirkungsgrad η und b) die Leistung P_2 am Getriebeausgang.`,
    asks: (p) => [
      { k: 'a) η', unit: '', v: p.e1 * p.e2 },
      { k: 'b) P_2', unit: 'kW', v: p.Pzu * p.e1 * p.e2 },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.e1 + p.e2) / 2, msg: 'Du hast den Mittelwert gerechnet. Die Wirkungsgrade werden multipliziert: η = η_1 · η_2.' },
      { ask: 1, v: p.Pzu * p.e1, msg: 'Du hast nur den Motor gerechnet. Das Getriebe verliert auch noch etwas.' },
    ],
    tipps: () => ['Die Leistung fliesst nacheinander durch Motor und Getriebe.', 'Einzelne Wirkungsgrade werden multipliziert: η = η_1 · η_2.', 'P_2 = η · P_1'],
    loesung: (p) => [
      `Gesamtwirkungsgrad: ${eq('η = η_1 · η_2 = ' + fmt(p.e1, 2) + ' · ' + fmt(p.e2, 2) + ' = ' + fmt(p.e1 * p.e2, 3))}`,
      `Abgegebene Leistung: ${eq(w('P_2') + ' = η · ' + w('P_1') + ' = ' + fmt(p.e1 * p.e2, 3) + ' · ' + fmt(p.Pzu, 1) + ' kW')}`,
      `Resultat: ${eq(w('P_2 = ' + d2(p.Pzu * p.e1 * p.e2) + ' kW'))}`,
      'Typischer Fehler: Wirkungsgrade addieren. Der Gesamtwirkungsgrad ist immer kleiner als der kleinste Einzelwert.',
    ],
  }),

  task({
    id: 'p15', karte: 'kette', stufe: 3, familie: 'kette', src: 'Kreativ · Kette mit drei Gliedern',
    title: 'Seilwinde: Motor, Getriebe, Trommel',
    gen: () => ({ e1: pick([0.9, 0.92]), e2: pick([0.95, 0.97]), e3: pick([0.9, 0.92, 0.95]), m: pick([500, 800, 1000]), v: pick([0.2, 0.25, 0.4, 0.5]) }),
    draw: (p) => B.fluss([['Motor', `η_1 = ${fmt(p.e1, 2)}`], ['Getriebe', `η_2 = ${fmt(p.e2, 2)}`], ['Trommel', `η_3 = ${fmt(p.e3, 2)}`]], ['P_1 = ?', '', '', `v = ${fmt(p.v, 2)} m/s`]),
    text: (p) => `Eine Seilwinde hebt eine Last mit m = ${p.m} kg gleichmässig mit ${w('v = ' + fmt(p.v, 2) + ' m/s')}. Die Kette hat drei Glieder: Motor η_1 = ${fmt(p.e1, 2)}, Getriebe η_2 = ${fmt(p.e2, 2)}, Trommel η_3 = ${fmt(p.e3, 2)}. Berechne a) η, b) die Hubleistung P_2 in kW und c) die Motorleistung P_1 in kW. (g = 9,81 m/s²)`,
    asks: (p) => {
      const eg = p.e1 * p.e2 * p.e3, Pab = (p.m * g * p.v) / 1000;
      return [
        { k: 'a) η', unit: '', v: eg },
        { k: 'b) P_2', unit: 'kW', v: Pab },
        { k: 'c) P_1', unit: 'kW', v: Pab / eg },
      ];
    },
    fehler: (p) => {
      const eg = p.e1 * p.e2 * p.e3, Pab = (p.m * g * p.v) / 1000;
      return [
        { ask: 0, v: (p.e1 + p.e2 + p.e3) / 3, msg: 'Du hast den Mittelwert gerechnet. Alle drei Wirkungsgrade werden multipliziert.' },
        { ask: 1, v: (p.m * p.v) / 1000, msg: 'Du hast g vergessen. Die Last hat die Kraft F_G = m · g, und P = F · v.' },
        { ask: 2, v: Pab * eg, msg: 'Du hast mit η multipliziert. P_1 muss grösser sein als P_2: P_1 = P_2 : η.' },
      ];
    },
    tipps: () => ['Rechne vom Ausgang her: Die Last braucht P_2 = F_G · v.', 'η = η_1 · η_2 · η_3. Dann P_1 = P_2 : η.', 'F_G = m · g in N. P_2 in W durch 1000 gibt kW.'],
    loesung: (p) => {
      const eg = p.e1 * p.e2 * p.e3, Pab = (p.m * g * p.v) / 1000;
      return [
        `Gesamtwirkungsgrad: ${eq('η = ' + fmt(p.e1, 2) + ' · ' + fmt(p.e2, 2) + ' · ' + fmt(p.e3, 2) + ' = ' + fmt(eg, 3))}`,
        `Hubleistung: ${eq(w('P_2') + ' = ' + f('F_G') + ' · v = ' + fmt(p.m * g) + ' N · ' + fmt(p.v, 2) + ' m/s = ' + w(d2(Pab) + ' kW'))}`,
        `Motorleistung: ${eq(w('P_1') + ' = ' + w('P_2') + ' : η = ' + d2(Pab) + ' kW : ' + fmt(eg, 3) + ' = ' + w(d2(Pab / eg) + ' kW'))}`,
        'Jedes Glied verliert etwas. Darum wählt man den Motor etwas stärker, als die Last allein braucht.',
      ];
    },
  }),

  task({
    id: 'p16', karte: 'kette', stufe: 3, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt',
    title: 'Welcher Motorwirkungsgrad fehlt?',
    gen: () => ({ e1: pick([0.8, 0.85, 0.9]), e2: pick([0.9, 0.95]), Pzu: pick([4, 6, 8]) }),
    draw: (p) => B.fluss([['Motor', 'η_1 = ?'], ['Getriebe', `η_2 = ${fmt(p.e2, 2)}`]], [`P_1 = ${p.Pzu} kW`, '', `gesamt η = ${fmt(p.e1 * p.e2, 3)}`]),
    text: (p) => `Eine Antriebskette aus Motor und Getriebe hat den Gesamtwirkungsgrad η = ${fmt(p.e1 * p.e2, 3)}. Das Getriebe hat η_2 = ${fmt(p.e2, 2)}. Der Motor nimmt ${w('P_1 = ' + p.Pzu + ' kW')} auf. Berechne a) den Wirkungsgrad η_1 des Motors und b) die gesamte Verlustleistung in kW.`,
    asks: (p) => [
      { k: 'a) η_1', unit: '', v: p.e1 },
      { k: 'b) Verlust', unit: 'kW', v: p.Pzu * (1 - p.e1 * p.e2) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.e1 * p.e2 * p.e2, msg: 'Du hast multipliziert. Um ein Glied herauszurechnen, teilst du: η_1 = η : η_2.' },
      { ask: 1, v: p.Pzu * p.e1 * p.e2, msg: 'Das ist die abgegebene Leistung. Der Verlust ist der Rest: P_1 − P_2.' },
    ],
    tipps: () => ['Es gilt η = η_1 · η_2. Stelle nach η_1 um.', 'η_1 = η : η_2', 'Verlust = P_1 · (1 − η)'],
    loesung: (p) => [
      `Umstellen: ${eq('η_1 = η : η_2 = ' + fmt(p.e1 * p.e2, 3) + ' : ' + fmt(p.e2, 2) + ' = ' + w(fmt(p.e1, 2)))}`,
      `Abgabe: ${eq(w('P_2') + ' = η · ' + w('P_1') + ' = ' + d2(p.Pzu * p.e1 * p.e2) + ' kW')}`,
      `Verlust: ${eq(w('P_1') + ' − ' + w('P_2') + ' = ' + p.Pzu + ' − ' + d2(p.Pzu * p.e1 * p.e2) + ' = ' + w(d2(p.Pzu * (1 - p.e1 * p.e2)) + ' kW'))}`,
    ],
  }),

  // ---------- Energie und Kosten ----------

  task({
    id: 'p17', karte: 'kosten', stufe: 1, familie: 'rechnen',
    title: 'Heizofen: Leistung mal Zeit',
    gen: () => ({ P: pick([1.5, 2, 2.5, 3]), t: pick([2, 3, 4, 5]) }),
    draw: (p) => B.fluss([['Heizofen', 'η = 1']], [`P = ${fmt(p.P, 1)} kW`, 'Wärme'], { loss: ['kein Verlust'] }),
    text: (p) => `Ein Heizofen hat die Leistung ${w('P = ' + fmt(p.P, 1) + ' kW')} und läuft t = ${p.t} h. Berechne a) die Energie W in kWh und b) die Energie in MJ. (1 kWh = 3,6 MJ)`,
    asks: (p) => [
      { k: 'a) W', unit: 'kWh', v: p.P * p.t },
      { k: 'b) W', unit: 'MJ', v: p.P * p.t * 3.6 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.P / p.t, msg: 'Du hast geteilt. Energie ist Leistung mal Zeit: W = P · t.' },
      { ask: 1, v: (p.P * p.t) / 3.6, msg: 'Du hast durch 3,6 geteilt. Von kWh nach MJ multiplizierst du mit 3,6.' },
    ],
    tipps: () => ['Energie ist Leistung mal Zeit.', 'W = P · t. Mit P in kW und t in h kommt kWh heraus.', '1 kWh = 3,6 MJ'],
    loesung: (p) => [
      `Energie: ${eq(w('W') + ' = P · t = ' + fmt(p.P, 1) + ' kW · ' + p.t + ' h = ' + w(fmt(p.P * p.t) + ' kWh'))}`,
      `In MJ: ${eq(fmt(p.P * p.t) + ' kWh · 3,6 = ' + w(fmt(p.P * p.t * 3.6) + ' MJ'))}`,
      'Das ist die Arbeit, die der Zähler misst. Darum rechnet man Stromkosten mit kWh.',
    ],
  }),

  task({
    id: 'p13', karte: 'kosten', stufe: 2, familie: 'rechnen',
    title: 'Was kostet der Motor pro Tag?',
    gen: () => ({ Pab: pick([2, 3, 4, 5.5]), eta: pick([0.8, 0.85, 0.9]), t: pick([4, 6, 8]), pr: pick([0.15, 0.2, 0.25]) }),
    draw: (p) => B.fluss([['Motor', `η = ${fmt(p.eta, 2)}`]], ['P_1 = ?', `P_2 = ${fmt(p.Pab, 1)} kW`]),
    text: (p) => `Ein Motor gibt ${w('P_2 = ' + fmt(p.Pab, 1) + ' kW')} ab. Sein Wirkungsgrad ist η = ${fmt(p.eta, 2)}. Er läuft t = ${p.t} h pro Tag. Eine kWh Strom kostet ${fmt(p.pr, 2)} Fr. Berechne a) die zugeführte Leistung P_1 in kW, b) die zugeführte Energie W_1 in kWh, c) die Stromkosten pro Tag in Fr.`,
    asks: (p) => {
      const Pzu = p.Pab / p.eta;
      return [
        { k: 'a) P_1', unit: 'kW', v: Pzu },
        { k: 'b) W_1', unit: 'kWh', v: Pzu * p.t },
        { k: 'c) Kosten', unit: 'Fr.', v: Pzu * p.t * p.pr },
      ];
    },
    fehler: (p) => {
      const Pzu = p.Pab / p.eta;
      return [
        { ask: 0, v: p.Pab * p.eta, msg: 'Du hast mit η multipliziert. Bezogen wird mehr, als abgegeben wird: P_1 = P_2 : η.' },
        { ask: 1, v: p.Pab * p.t, msg: 'Du hast die abgegebene Leistung genommen. Bezahlt wird die zugeführte Energie, also mit P_1.' },
        { ask: 2, v: Pzu * p.t / p.pr, msg: 'Du hast durch den Preis geteilt. Kosten = Energie in kWh mal Preis pro kWh.' },
      ];
    },
    tipps: () => ['Bezahlt wird, was der Motor aus dem Netz bezieht. Das ist P_1.', 'P_1 = P_2 : η. Dann W_1 = P_1 · t und Kosten = W_1 · Preis.', 'kW mal h gibt kWh. kWh mal Fr. pro kWh gibt Fr.'],
    loesung: (p) => {
      const Pzu = p.Pab / p.eta;
      return [
        `Zugeführt: ${eq(w('P_1') + ' = ' + w('P_2') + ' : η = ' + fmt(p.Pab, 1) + ' : ' + fmt(p.eta, 2) + ' = ' + w(d2(Pzu) + ' kW'))}`,
        `Energie: ${eq(w('W_1') + ' = ' + w('P_1') + ' · t = ' + d2(Pzu) + ' kW · ' + p.t + ' h = ' + w(fmt(Pzu * p.t) + ' kWh'))}`,
        `Kosten: ${eq(fmt(Pzu * p.t) + ' kWh · ' + fmt(p.pr, 2) + ' Fr./kWh = ' + w(d2(Pzu * p.t * p.pr) + ' Fr.'))}`,
        `Ohne Verluste wären es ${d2(p.Pab * p.t * p.pr)} Fr. Der Wirkungsgrad kostet täglich ${d2(Pzu * p.t * p.pr - p.Pab * p.t * p.pr)} Fr.`,
      ];
    },
  }),

  // ---------- Leistung bei kreisförmiger Bewegung (Tabellenbuch S. 37) ----------

  task({
    id: 'p18', karte: 'kreis', stufe: 2, familie: 'rechnen', src: 'Tabellenbuch S. 37, Beispiel Riementrieb',
    title: 'Riementrieb: Leistung aus Umfangskraft',
    // Buchwerte: F = 1,2 kN, d = 200 mm, n = 2800/min → P = 35,2 kW
    gen: erst({ F: 1.2, d: 200, n: 2800 }, () => ({ F: pick([0.5, 0.8, 1.2, 1.5, 2]), d: pick([100, 125, 160, 200, 250]), n: pick([1400, 1450, 2800, 2900]) })),
    draw: (p) => B.antrieb({ d: `d = ${p.d} mm`, F: `F = ${fmt(p.F, 1)} kN`, zeilen: [`n = ${p.n}/min`, 'v = ?', 'P = ?'] }),
    text: (p) => `Ein Riementrieb überträgt die Umfangskraft ${f('F = ' + fmt(p.F, 1) + ' kN')}. Die Riemenscheibe hat ${l('d = ' + p.d + ' mm')} und dreht mit n = ${p.n}/min. Berechne a) die Umfangsgeschwindigkeit v in m/s und b) die Leistung P in kW.`,
    asks: (p) => {
      const v = (Math.PI * (p.d / 1000) * p.n) / 60;
      return [
        { k: 'a) v', unit: 'm/s', v },
        { k: 'b) P', unit: 'kW', v: p.F * v },
      ];
    },
    fehler: (p) => {
      const v = (Math.PI * (p.d / 1000) * p.n) / 60;
      return [
        { ask: 0, v: v * 60, msg: 'Das ist v in m/min. Für m/s die Drehzahl in 1/s einsetzen: n : 60.' },
        { ask: 1, v: p.F * v * 60, msg: 'Die Drehzahl muss in 1/s stehen (n : 60). Sonst wird P 60-mal zu gross.' },
        { ask: 1, v: 2 * p.F * v, msg: 'Kein Faktor 2: Mit dem Durchmesser gilt P = F · π · d · n.' },
      ];
    },
    tipps: () => ['Leistung bei kreisförmiger Bewegung: P = F · v mit v = π · d · n.', 'd in m und n in 1/s einsetzen: n : 60.', 'P = F · π · d · n. F in N gibt W, durch 1000 gibt kW.'],
    loesung: (p) => {
      const v = (Math.PI * (p.d / 1000) * p.n) / 60;
      return [
        `Formel: ${eq(w('P') + ' = ' + f('F') + ' · π · ' + l('d') + ' · n')}`,
        `Umfangsgeschwindigkeit: ${eq(w('v') + ' = π · ' + l('d') + ' · n = π · ' + fmt(p.d / 1000, 3) + ' m · ' + p.n + '/60 s = ' + w(fmt(v, 2) + ' m/s'))}`,
        `Leistung: ${eq(w('P') + ' = ' + f('F') + ' · ' + w('v') + ' = ' + fmt(p.F * 1000) + ' N · ' + fmt(v, 2) + ' m/s = ' + fmt(p.F * 1000 * v) + ' W')}`,
        `Resultat: ${eq(w('P = ' + d2(p.F * v) + ' kW'))}`,
      ];
    },
  }),

  task({
    id: 'p19', karte: 'kreis', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 37, Leistung bei kreisförmiger Bewegung',
    title: 'Motorwelle: Leistung aus Drehmoment und Drehzahl',
    gen: () => ({ M: pick([20, 40, 50, 80, 120]), n: pick([720, 960, 1450, 2900]) }),
    draw: (p) => B.antrieb({ M: `M = ${p.M} N·m`, zeilen: [`n = ${p.n}/min`, 'ω = ?', 'P = ?'], titel: 'Motorwelle mit Riemenscheibe' }),
    text: (p) => `Eine Motorwelle gibt das Drehmoment ${mo('M = ' + p.M + ' N·m')} ab. Sie dreht mit n = ${p.n}/min. Berechne a) die Winkelgeschwindigkeit ω in 1/s und b) die Leistung P in kW.`,
    asks: (p) => {
      const om = (2 * Math.PI * p.n) / 60;
      return [
        { k: 'a) ω', unit: '1/s', v: om },
        { k: 'b) P', unit: 'kW', v: (p.M * om) / 1000 },
      ];
    },
    fehler: (p) => {
      const om = (2 * Math.PI * p.n) / 60;
      return [
        { ask: 0, v: om * 60, msg: 'Die Drehzahl gehört in 1/s: n : 60. Dann ω = 2 · π · n.' },
        { ask: 0, v: om / 2, msg: 'Der Faktor 2 fehlt: ω = 2 · π · n.' },
        { ask: 1, v: (p.M * om * 60) / 1000, msg: 'Mit n in 1/min wird P 60-mal zu gross. Zuerst n : 60.' },
      ];
    },
    tipps: () => ['Winkelgeschwindigkeit: ω = 2 · π · n mit n in 1/s.', 'Leistung: P = M · ω = M · 2 · π · n.', 'M in N·m mal ω in 1/s gibt W. Durch 1000 gibt kW.'],
    loesung: (p) => {
      const om = (2 * Math.PI * p.n) / 60;
      return [
        `Formel: ${eq(w('P') + ' = ' + mo('M') + ' · ω = ' + mo('M') + ' · 2 · π · n')}`,
        `Drehzahl in 1/s: ${eq('n = ' + p.n + ' : 60 = ' + fmt(p.n / 60, 2) + ' 1/s')}`,
        `Winkelgeschwindigkeit: ${eq('ω = 2 · π · n = 2 · π · ' + fmt(p.n / 60, 2) + ' 1/s = ' + w(fmt(om, 1) + ' 1/s'))}`,
        `Leistung: ${eq(w('P') + ' = ' + p.M + ' N·m · ' + fmt(om, 1) + ' 1/s = ' + fmt(p.M * om) + ' W = ' + w(d2((p.M * om) / 1000) + ' kW'))}`,
        `Kontrolle mit der Zahlenwertgleichung: ${eq('P = M · n : 9550 = ' + p.M + ' · ' + p.n + ' : 9550 = ' + d2((p.M * p.n) / 9550) + ' kW')}`,
      ];
    },
  }),

  task({
    id: 'p20', karte: 'kreis', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch S. 37, Zahlenwertgleichung',
    title: 'Typenschild: Drehmoment des Motors',
    gen: () => ({ P: pick([1.5, 2.2, 3, 4, 5.5, 7.5, 11]), n: pick([960, 1420, 1440, 2850, 2900]) }),
    draw: (p) => B.antrieb({ M: 'M = ?', zeilen: [`P = ${fmt(p.P, 1)} kW`, `n = ${p.n}/min`], titel: 'Elektromotor nach Typenschild' }),
    text: (p) => `Auf dem Typenschild eines Elektromotors steht ${w('P = ' + fmt(p.P, 1) + ' kW')} und n = ${p.n}/min. Wie gross ist das Drehmoment M an der Motorwelle? Nutze die Zahlenwertgleichung P = M · n : 9550.`,
    asks: (p) => [{ k: 'M', unit: 'N·m', v: (9550 * p.P) / p.n }],
    fehler: (p) => [
      { ask: 0, v: (p.P * p.n) / 9550, msg: 'Falsch umgestellt. Aus P = M · n : 9550 folgt M = 9550 · P : n.' },
      { ask: 0, v: (9550 * p.P) / (p.n / 60), msg: 'In die Zahlenwertgleichung kommt n in 1/min, nicht in 1/s.' },
    ],
    tipps: () => ['Zahlenwertgleichung: P = M · n : 9550 mit P in kW, M in N·m, n in 1/min.', 'Nach M umstellen: M = 9550 · P : n.', `Einsetzen ohne Umrechnen: P in kW, n in 1/min.`],
    loesung: (p) => [
      `Formel: ${eq(w('P') + ' = 2 · π · n · ' + mo('M'))} (als Zahlenwertgleichung P = M · n : 9550)`,
      `Umstellen: ${eq(mo('M') + ' = 9550 · ' + w('P') + ' : n')}`,
      `Einsetzen: ${eq(mo('M') + ' = 9550 · ' + fmt(p.P, 1) + ' : ' + p.n + ' = ' + mo(fmt((9550 * p.P) / p.n, 1) + ' N·m'))}`,
      `Kontrolle mit SI-Einheiten: ${eq('M = P : (2 · π · n) = ' + fmt(p.P * 1000) + ' W : (2 · π · ' + fmt(p.n / 60, 2) + ' 1/s) = ' + fmt((p.P * 1000) / ((2 * Math.PI * p.n) / 60), 1) + ' N·m')}`,
    ],
  }),

  task({
    id: 'p21', karte: 'kreis', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: Leistung der Welle',
    gen: () => ({ M: pick([40, 60, 80, 100]), n: pick([1200, 1500, 1800, 3000]) }),
    draw: (p) => B.antrieb({ M: `M = ${p.M} N·m`, zeilen: [`n = ${p.n}/min`, 'P = ?'], titel: 'Welle mit Riemenscheibe' }),
    text: (p) => `Eine Welle überträgt ${mo('M = ' + p.M + ' N·m')} bei n = ${p.n}/min. Jan rechnet: «P = M · 2 · π · n = ${p.M} · 2 · π · ${p.n} = ${fmt(p.M * 2 * Math.PI * p.n)} W = ${fmt((p.M * 2 * Math.PI * p.n) / 1000)} kW.» a) Was ist falsch? b) Wie gross ist die Leistung richtig?`,
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Fehler',
        opts: [
          'Die Drehzahl muss in 1/s stehen. Er hat 1/min eingesetzt.',
          'Das Drehmoment muss in N·mm stehen.',
          'Der Faktor 2 ist falsch. Es gilt P = M · π · n.',
          'Nichts, die Rechnung stimmt.',
        ],
        a: 0,
        why: [
          undefined,
          'Mit N·mm würde P noch 1000-mal grösser. M bleibt in N·m.',
          'Der Faktor 2 stimmt: ω = 2 · π · n.',
          `${fmt((p.M * 2 * Math.PI * p.n) / 1000)} kW für eine kleine Welle ist viel zu gross. Prüfe die Einheit von n.`,
        ],
      },
      { k: 'b) P', unit: 'kW', v: (p.M * 2 * Math.PI * p.n) / 60 / 1000 },
    ],
    fehler: (p) => [{ ask: 1, v: (p.M * 2 * Math.PI * p.n) / 1000, msg: 'Das ist Jans Wert. Er hat n in 1/min eingesetzt. Teile n zuerst durch 60.' }],
    tipps: () => ['Welche Einheit muss n in P = M · 2 · π · n haben, damit W herauskommt?', 'N·m mal 1/s gibt W. Also n in 1/s: n : 60.', 'Oder mit der Zahlenwertgleichung: P = M · n : 9550 in kW.'],
    loesung: (p) => [
      'Jan hat n in 1/min eingesetzt. In P = M · 2 · π · n muss n in 1/s stehen. Sein Resultat ist 60-mal zu gross.',
      `Formel: ${eq(w('P') + ' = ' + mo('M') + ' · 2 · π · n')}`,
      `Richtig: ${eq(w('P') + ' = ' + p.M + ' N·m · 2 · π · ' + fmt(p.n / 60, 2) + ' 1/s = ' + fmt((p.M * 2 * Math.PI * p.n) / 60) + ' W = ' + w(d2((p.M * 2 * Math.PI * p.n) / 60 / 1000) + ' kW'))}`,
      `Kontrolle: ${eq('P = M · n : 9550 = ' + p.M + ' · ' + p.n + ' : 9550 = ' + d2((p.M * p.n) / 9550) + ' kW')}`,
    ],
  }),

  task({
    id: 'p22', karte: 'kreis', stufe: 3, familie: 'kette', src: 'Kreativ · Themen kombiniert (Richtwert η aus Tabellenbuch S. 37)',
    title: 'Getriebemotor: Drehmoment am Abtrieb',
    // Richtwert Zahnradgetriebe η = 0,97: Tabellenbuch S. 37, Wirkungsgrade (Richtwerte)
    gen: () => ({ P1: pick([2.2, 3, 4, 5.5, 7.5]), n1: pick([1420, 1450, 2900]), i: pick([2, 2.5, 4, 5]) }),
    draw: (p) => B.fluss([['Getriebe', `i = ${fmt(p.i, 1)}, η = 0,97`]], [`P_1 = ${fmt(p.P1, 1)} kW`, 'M_2 = ?']),
    text: (p) => `Ein Motor gibt ${w('P_1 = ' + fmt(p.P1, 1) + ' kW')} bei n_1 = ${p.n1}/min an ein Zahnradgetriebe ab. Das Getriebe hat i = ${fmt(p.i, 1)} und den Wirkungsgrad η = 0,97 (Richtwert aus dem Tabellenbuch). Berechne a) die abgegebene Leistung P_2 in kW, b) die Abtriebsdrehzahl n_2 und c) das Drehmoment M_2 am Abtrieb.`,
    asks: (p) => {
      const P2 = p.P1 * 0.97, n2 = p.n1 / p.i;
      return [
        { k: 'a) P_2', unit: 'kW', v: P2 },
        { k: 'b) n_2', unit: '1/min', v: n2 },
        { k: 'c) M_2', unit: 'N·m', v: (9550 * P2) / n2 },
      ];
    },
    fehler: (p) => {
      const P2 = p.P1 * 0.97, n2 = p.n1 / p.i;
      return [
        { ask: 0, v: p.P1 / 0.97, msg: 'Abgegeben wird weniger als zugeführt: P_2 = η · P_1.' },
        { ask: 1, v: p.n1 * p.i, msg: 'Das Getriebe macht langsamer: n_2 = n_1 : i.' },
        { ask: 2, v: (9550 * P2) / p.n1, msg: 'Das ist das Drehmoment bei n_1. Am Abtrieb gilt n_2 = n_1 : i.' },
        { ask: 2, v: (9550 * p.P1) / n2, msg: 'Du hast P_1 genommen. Am Abtrieb kommt nur P_2 = η · P_1 an.' },
      ];
    },
    tipps: () => ['Erst die Leistung am Ausgang: P_2 = η · P_1.', 'Dann die Drehzahl am Ausgang: n_2 = n_1 : i.', 'M_2 = 9550 · P_2 : n_2 (P in kW, n in 1/min).'],
    loesung: (p) => {
      const P2 = p.P1 * 0.97, n2 = p.n1 / p.i;
      return [
        `Abgabe: ${eq(w('P_2') + ' = η · ' + w('P_1') + ' = 0,97 · ' + fmt(p.P1, 1) + ' kW = ' + w(fmt(P2, 3) + ' kW'))}`,
        `Drehzahl: ${eq('n_2 = n_1 : i = ' + p.n1 + ' : ' + fmt(p.i, 1) + ' = ' + fmt(n2, 1) + '/min')}`,
        `Drehmoment: ${eq(mo('M_2') + ' = 9550 · ' + w('P_2') + ' : n_2 = 9550 · ' + fmt(P2, 3) + ' : ' + fmt(n2, 1) + ' = ' + mo(fmt((9550 * P2) / n2, 1) + ' N·m'))}`,
        'Langsamer heisst mehr Drehmoment. Die Leistung bleibt fast gleich, nur 3 % gehen verloren.',
      ];
    },
  }),

  task({
    id: 'p23', karte: 'kette', stufe: 2, familie: 'umgekehrt', src: 'Tabellenbuch S. 37, Beispiel Antrieb',
    title: 'Antrieb: Teilwirkungsgrad gesucht',
    // Buchwerte: P_1 = 4 kW, P_2 = 3 kW, η_1 = 85 % → η = 0,75, η_2 = 0,88
    gen: erst({ P1: 4, eta: 0.75, e1: 0.85 }, () => ({ P1: pick([4, 5.5, 7.5, 11]), eta: pick([0.7, 0.72, 0.75, 0.78]), e1: pick([0.85, 0.88, 0.9]) })),
    draw: (p) => B.fluss([['Motor', `η_1 = ${fmt(p.e1 * 100, 0)} %`], ['Getriebe', 'η_2 = ?']], [`P_1 = ${fmt(p.P1, 1)} kW`, '', `P_2 = ${fmt(p.P1 * p.eta, 2)} kW`]),
    text: (p) => `Ein Antrieb aus Motor und Getriebe nimmt ${w('P_1 = ' + fmt(p.P1, 1) + ' kW')} auf und gibt ${w('P_2 = ' + fmt(p.P1 * p.eta, 2) + ' kW')} ab. Der Motor hat η_1 = ${fmt(p.e1 * 100, 0)} %. Berechne a) den Gesamtwirkungsgrad η und b) den Wirkungsgrad η_2 des Getriebes.`,
    asks: (p) => [
      { k: 'a) η', unit: '', v: p.eta },
      { k: 'b) η_2', unit: '', v: p.eta / p.e1 },
    ],
    fehler: (p) => [
      { ask: 0, v: 1 / p.eta, msg: 'Umgekehrt geteilt. η = P_2 : P_1, das Resultat ist kleiner als 1.' },
      { ask: 1, v: p.eta * p.e1, msg: 'Aus η = η_1 · η_2 folgt η_2 = η : η_1. Teilen, nicht multiplizieren.' },
    ],
    tipps: () => ['Gesamtwirkungsgrad: η = P_2 : P_1.', 'Teilwirkungsgrade: η = η_1 · η_2. Nach η_2 umstellen.', 'η_2 = η : η_1, mit η_1 als Dezimalzahl (85 % = 0,85).'],
    loesung: (p) => [
      `Gesamtwirkungsgrad: ${eq('η = ' + w('P_2') + ' : ' + w('P_1') + ' = ' + fmt(p.P1 * p.eta, 2) + ' kW : ' + fmt(p.P1, 1) + ' kW = ' + fmt(p.eta, 2))}`,
      `Umstellen: ${eq('η_2 = η : η_1 = ' + fmt(p.eta, 2) + ' : ' + fmt(p.e1, 2) + ' = ' + w(fmt(p.eta / p.e1, 3)))}`,
      `Das sind ${fmt((p.eta / p.e1) * 100, 1)} %. Kontrolle: ${eq(fmt(p.e1, 2) + ' · ' + fmt(p.eta / p.e1, 3) + ' = ' + fmt(p.eta, 2))}`,
    ],
  }),

  task({
    id: 'p24', karte: 'wirkungsgrad', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 37, Wirkungsgrade (Richtwerte)',
    title: 'Schneckengetriebe: Richtwert aus dem Tabellenbuch',
    // Richtwerte Tabellenbuch S. 37: Zahnradgetriebe 0,97, Kettentrieb 0,90, Reibradgetriebe 0,80, Schneckengetriebe i = 40 0,65
    gen: () => ({ P2: pick([0.8, 1.1, 1.3, 1.5, 2]), r: pick([0, 1, 2, 3]) }),
    draw: (p) => B.fluss([['Schnecken-', 'getriebe i = 40']], ['P_1 = ?', `P_2 = ${fmt(p.P2, 1)} kW`]),
    text: (p) => `a) Welcher Antrieb hat nach den Richtwerten im Tabellenbuch den besten Wirkungsgrad? b) Ein Schneckengetriebe (i = 40) mit dem Richtwert η = 0,65 gibt ${w('P_2 = ' + fmt(p.P2, 1) + ' kW')} ab. Welche Leistung P_1 muss der Motor zuführen?`,
    asks: (p) => {
      const opts = ['Zahnradgetriebe', 'Kettentrieb', 'Reibradgetriebe', 'Schneckengetriebe (i = 40)'];
      const rot = [...opts.slice(p.r), ...opts.slice(0, p.r)];
      const why: Record<string, string> = {
        Kettentrieb: 'Kettentrieb: Richtwert 0,90. Das Zahnradgetriebe ist mit 0,97 besser.',
        Reibradgetriebe: 'Reibradgetriebe: Richtwert 0,80. Es rutscht etwas, das kostet Leistung.',
        'Schneckengetriebe (i = 40)': 'Schneckengetriebe: Richtwert nur 0,65. Die Schnecke gleitet stark.',
      };
      return [
        { kind: 'choice', k: 'a) bester Wirkungsgrad', opts: rot, a: rot.indexOf('Zahnradgetriebe'), why: rot.map((o) => why[o]) },
        { k: 'b) P_1', unit: 'kW', v: p.P2 / 0.65 },
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.P2 * 0.65, msg: 'Zugeführt ist mehr als abgegeben: P_1 = P_2 : η.' }],
    tipps: () => ['Tabellenbuch: Wirkungsgrade η (Richtwerte) bei Leistung und Wirkungsgrad.', 'η = P_2 : P_1, nach P_1 umstellen.', 'P_1 = P_2 : η = P_2 : 0,65'],
    loesung: (p) => [
      'a) Zahnradgetriebe: Richtwert η = 0,97. Kettentrieb 0,90, Reibradgetriebe 0,80, Schneckengetriebe (i = 40) 0,65.',
      `b) ${eq(w('P_1') + ' = ' + w('P_2') + ' : η = ' + fmt(p.P2, 1) + ' kW : 0,65 = ' + w(d2(p.P2 / 0.65) + ' kW'))}`,
      `Mehr als ein Drittel der zugeführten Leistung wird im Schneckengetriebe zu Wärme.`,
    ],
  }),
  // ---------- Tabellenbuch S. 37: Leistung bei geradliniger Bewegung ----------

  task({
    id: 'p25', karte: 'leistung', stufe: 2, familie: 'rechnen', src: 'Tabellenbuch S. 37, Beispiel Kran',
    title: 'Kran hebt eine Werkzeugmaschine',
    // Buchwerte: m = 1,2 t, s = 2,5 m, t = 4,5 s → F_G = 11 772 N, P = 6540 W
    gen: erst({ m: 1.2, s: 2.5, t: 4.5 }, () => ({ m: pick([0.8, 1.2, 1.5, 2, 2.5]), s: pick([1.5, 2, 2.5, 3]), t: pick([3, 4, 4.5, 5, 6]) })),
    draw: (p) => B.heben({ h: `s = ${fmt(p.s)} m`, m: `m = ${fmt(p.m)} t`, lines: ['P = ?', `t = ${fmt(p.t)} s`], c0: true }),
    text: (p) => `Ein Kran hebt eine Werkzeugmaschine mit m = ${fmt(p.m)} t gleichmässig um ${l('s = ' + fmt(p.s) + ' m')} an. Er braucht dafür t = ${fmt(p.t)} s. Berechne a) die Gewichtskraft F_G, b) die Hubgeschwindigkeit v und c) die Leistung P. (g = 9,81 m/s²)`,
    asks: (p) => {
      const FG = p.m * 1000 * g, v = p.s / p.t;
      return [
        { k: 'a) F_G', unit: 'N', v: FG },
        { k: 'b) v', unit: 'm/s', v, d: 3 },
        { k: 'c) P', unit: 'W', v: FG * v },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.m * g, msg: 'Die Masse ist in t. 1 t = 1000 kg.' },
      { ask: 2, v: (p.m * 1000 * g * p.s) / p.t / 9.81, msg: 'Du hast mit der Masse statt mit der Kraft gerechnet. Zuerst F_G = m · g.' },
      { ask: 2, v: p.m * 1000 * g * p.s, msg: 'Das ist die Arbeit W = F · s. Für die Leistung noch durch t teilen.' },
    ],
    tipps: () => ['F_G = m · g, m in kg.', 'v = s : t', 'Leistung bei geradliniger Bewegung: P = F · v = F · s : t.'],
    loesung: (p) => {
      const FG = p.m * 1000 * g, v = p.s / p.t;
      return [
        `a) ${eq(f('F_G') + ' = m · g = ' + fmt(p.m * 1000) + ' kg · 9,81 m/s² = ' + f(fmt(FG) + ' N'))}`,
        `b) ${eq(w('v') + ' = ' + l('s') + ' : t = ' + fmt(p.s) + ' m : ' + fmt(p.t) + ' s = ' + w(fmt(v, 3) + ' m/s'))}`,
        `Formel: ${eq(w('P') + ' = ' + f('F') + ' · ' + w('v'))}`,
        `c) ${eq(w('P') + ' = ' + fmt(FG) + ' N · ' + fmt(v, 4) + ' m/s = ' + w(fmt(FG * v) + ' W'))} = ${fmt((FG * v) / 1000, 2)} kW`,
      ];
    },
  }),

  task({
    id: 'p26', karte: 'leistung', stufe: 1, familie: 'rechnen', src: 'Tabellenbuch S. 37, Beispiel Gabelstapler',
    title: 'Gabelstapler: Leistung mit v in m/min',
    // Buchwerte: F = 15 kN, v = 25 m/min → P = 6250 W. Im Buchbild hebt der Stapler die Last senkrecht (angesehen 16.12.2026).
    gen: erst({ F: 15, v: 25 }, () => ({ F: pick([8, 10, 12, 15, 20]), v: pick([15, 18, 20, 25, 30]) })),
    draw: (p) => B.stapler({ F: `F = ${p.F} kN`, v: `v = ${p.v} m/min`, zeilen: ['P = ?'] }),
    text: (p) => `Ein Gabelstapler hebt eine Last gleichmässig an. Die Hubkraft ist ${f('F = ' + p.F + ' kN')}, die Hubgeschwindigkeit ${w('v = ' + p.v + ' m/min')}. Wie gross ist die Leistung P in kW?`,
    asks: (p) => [{ k: 'P', unit: 'kW', v: (p.F * p.v) / 60 }],
    fehler: (p) => [{ ask: 0, v: p.F * p.v, msg: 'v ist in m/min. Für kW mit kN rechnest du v in m/s: durch 60.' }],
    tipps: () => ['P = F · v', 'v in m/s: m/min durch 60.', 'kN mal m/s ergibt kW.'],
    loesung: (p) => [
      `Formel: ${eq(w('P') + ' = ' + f('F') + ' · ' + w('v'))}`,
      `Umrechnen: ${eq(w('v') + ' = ' + p.v + ' m/min : 60 = ' + w(fmt(p.v / 60, 3) + ' m/s'))}`,
      `${eq(w('P') + ' = ' + p.F * 1000 + ' N · ' + fmt(p.v / 60, 4) + ' m/s = ' + w(fmt((p.F * 1000 * p.v) / 60) + ' W') + ' = ' + w(fmt((p.F * p.v) / 60, 2) + ' kW'))}`,
    ],
  }),

  // ---------- Abgleich Rechenbuch S. 87–90 (P28, 11.12.2026) ----------

  task({
    id: 'p27', karte: 'kreis', stufe: 2, familie: 'rechnen', src: 'Rechenbuch S. 87, Beispiel Motorenprüfstand',
    title: 'Motorenprüfstand: zwei Wege zur Leistung',
    // Buchwerte: n = 5300/min, M = 117 N·m → P = 64 936,7 W = 64,9 kW (beide Wege)
    gen: erst({ n: 5300, M: 117 }, () => ({ n: pick([2400, 3600, 4500, 5300, 6000]), M: pick([85, 117, 140, 180, 250]) })),
    draw: (p) => B.antrieb({ titel: 'Motor auf dem Prüfstand', M: `M = ${p.M} N·m`, zeilen: [`n = ${p.n} 1/min`, 'P = ?'] }),
    text: (p) => `Auf einem Motoren-Leistungsprüfstand wird bei der Drehzahl n = ${p.n} 1/min ein Drehmoment ${mo('M = ' + p.M + ' N·m')} gemessen. Berechne die Motorleistung a) mit der Grössengleichung P = 2 · π · n · M in W und b) mit der Zahlenwertgleichung P = M · n : 9550 in kW.`,
    asks: (p) => [
      { k: 'a) P', unit: 'W', v: 2 * Math.PI * (p.n / 60) * p.M },
      { k: 'b) P', unit: 'kW', v: (p.M * p.n) / 9550 },
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * Math.PI * p.n * p.M, msg: 'n ist in 1/min. In der Grössengleichung brauchst du 1/s: durch 60.' },
      { ask: 1, v: (p.M * p.n) / 9550 / 60, msg: 'In der Zahlenwertgleichung bleibt n in 1/min. Nicht durch 60 teilen.' },
    ],
    tipps: () => ['Grössengleichung: alle Einheiten mitnehmen, n in 1/s.', 'P = 2 · π · n · M mit n = Drehzahl : 60', 'Zahlenwertgleichung: nur M in N·m, n in 1/min, P kommt in kW.'],
    loesung: (p) => {
      const P = 2 * Math.PI * (p.n / 60) * p.M;
      return [
      `Formel: ${eq(w('P') + ' = 2 · π · n · ' + mo('M'))}`,
        `a) ${eq(w('P') + ' = 2 · π · ' + mo(p.M + ' N·m') + ' · ' + p.n + ' : 60 s = ' + w(fmt(P, 1) + ' W'))} = ${fmt(P / 1000, 1)} kW`,
        `b) ${eq(w('P') + ' = ' + p.M + ' · ' + p.n + ' : 9550 = ' + w(fmt((p.M * p.n) / 9550, 1) + ' kW'))}`,
        'Beide Wege geben dasselbe. Die 9550 kommen aus 60 · 1000 : (2 · π).',
      ];
    },
  }),

  task({
    id: 'p28', karte: 'kette', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 88, Beispiel Hydraulikanlage',
    title: 'Hydraulikanlage: vom Zylinder zurück zum Motor',
    // Buchwerte: η_1 = 0,8 (Motor), η_2 = 0,7 (Pumpe), η_3 = 0,9 (Zylinder), P_Z2 = 3 kW → P_Z1 = 3,33 kW, P_P1 = 4,76 kW, P_M1 = 5,95 kW
    gen: erst({ e1: 0.8, e2: 0.7, e3: 0.9, P: 3 }, () => ({ e1: pick([0.8, 0.85, 0.9]), e2: pick([0.7, 0.75, 0.8]), e3: pick([0.85, 0.9, 0.95]), P: pick([2, 3, 4, 5.5]) })),
    draw: (p) => B.fluss([['Motor', `η_1 = ${fmt(p.e1, 2)}`], ['Pumpe', `η_2 = ${fmt(p.e2, 2)}`], ['Zylinder', `η_3 = ${fmt(p.e3, 2)}`]], ['P_M1 = ?', '', '', `P_Z2 = ${fmt(p.P)} kW`]),
    text: (p) => `Ein Elektromotor (η_1 = ${fmt(p.e1, 2)}) treibt eine Hydraulikpumpe (η_2 = ${fmt(p.e2, 2)}) an. Diese versorgt einen Hydraulikzylinder (η_3 = ${fmt(p.e3, 2)}). Der Zylinder gibt ${w('P_Z2 = ' + fmt(p.P) + ' kW')} ab. a) Welche Leistung P_Z1 nimmt der Zylinder auf? b) Welche Leistung P_P1 nimmt die Pumpe auf? c) Welche Leistung P_M1 nimmt der Motor auf? d) Wie gross ist der Gesamtwirkungsgrad η?`,
    asks: (p) => [
      { k: 'a) P_Z1', unit: 'kW', v: p.P / p.e3 },
      { k: 'b) P_P1', unit: 'kW', v: p.P / p.e3 / p.e2 },
      { k: 'c) P_M1', unit: 'kW', v: p.P / p.e3 / p.e2 / p.e1 },
      { k: 'd) η', unit: '–', v: p.e1 * p.e2 * p.e3, d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.P * p.e3, msg: 'Rückwärts gerechnet wird die Leistung grösser: P_Z1 = P_Z2 : η_3.' },
      { ask: 2, v: p.P * p.e1 * p.e2 * p.e3, msg: 'Du hast multipliziert. Die Motorleistung muss grösser sein als 3 kW: durch η teilen.' },
      { ask: 3, v: p.e1 + p.e2 + p.e3, msg: 'Wirkungsgrade werden multipliziert, nie addiert.' },
    ],
    tipps: () => ['Was eine Stufe aufnimmt, gibt die Stufe davor ab: P_P2 = P_Z1, P_M2 = P_P1.', 'Rückwärts: aufgenommen = abgegeben : η', 'η = η_1 · η_2 · η_3. Kontrolle: P_M1 = P_Z2 : η'],
    loesung: (p) => {
      const a = p.P / p.e3, b = a / p.e2, c = b / p.e1, e = p.e1 * p.e2 * p.e3;
      return [
        `a) ${eq(w('P_Z1') + ' = ' + w('P_Z2') + ' : η_3 = ' + fmt(p.P) + ' kW : ' + fmt(p.e3, 2) + ' = ' + w(fmt(a, 3) + ' kW'))} = P_P2`,
        `b) ${eq(w('P_P1') + ' = ' + fmt(a, 3) + ' kW : ' + fmt(p.e2, 2) + ' = ' + w(fmt(b, 3) + ' kW'))} = P_M2`,
        `c) ${eq(w('P_M1') + ' = ' + fmt(b, 3) + ' kW : ' + fmt(p.e1, 2) + ' = ' + w(fmt(c, 2) + ' kW'))}`,
        `d) ${eq('η = ' + fmt(p.e1, 2) + ' · ' + fmt(p.e2, 2) + ' · ' + fmt(p.e3, 2) + ' = ' + fmt(e, 3))}. Kontrolle: ${fmt(p.P)} kW : ${fmt(e, 3)} = ${fmt(c, 2)} kW.`,
        'Der Gesamtwirkungsgrad ist immer kleiner als der kleinste Einzelwirkungsgrad.',
      ];
    },
  }),

  task({
    id: 'p29', karte: 'leistung', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 89, Nr. 1 und 2',
    title: 'Kran und Hebebühne',
    // Buchwerte: Kran 15 kN·m in 0,5 min → 0,5 kW; Hebebühne 11 500 N, 1,80 m, 5,5 s → 3763,6 W
    gen: erst({ W: 15, t: 0.5, FG: 11500, h: 1.8, t2: 5.5 }, () => ({ W: pick([12, 15, 18, 24]), t: pick([0.5, 1, 2]), FG: pick([9500, 11500, 14000]), h: pick([1.6, 1.8, 2]), t2: pick([5, 5.5, 8]) })),
    draw: (p) => B.heben({ h: `h = ${fmt(p.h)} m`, lines: ['P = ?', `F_G = ${p.FG} N`, `t = ${fmt(p.t2)} s`], c0: true }),
    text: (p) => `a) Ein Kran verrichtet in ${fmt(p.t)} min eine Hubarbeit von ${w(p.W + ' kN·m')}. Wie gross ist seine Leistung in kW? b) Eine Hebebühne hebt einen Pkw mit ${f('F_G = ' + p.FG + ' N')} in ${fmt(p.t2)} s auf ${l(fmt(p.h) + ' m')} Höhe. Wie gross ist ihre Leistung in W?`,
    asks: (p) => [
      { k: 'a) P', unit: 'kW', v: p.W / (p.t * 60), d: 3 },
      { k: 'b) P', unit: 'W', v: (p.FG * p.h) / p.t2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.W / p.t, msg: 'Die Zeit ist in min. Für kW (= kN·m/s) brauchst du Sekunden.' },
      { ask: 1, v: p.FG * p.h, msg: 'Das ist die Arbeit. Leistung = Arbeit : Zeit.' },
    ],
    tipps: () => ['P = W : t, Zeit in s.', '1 kN·m/s = 1 kW', 'b) W = F_G · h, dann P = W : t'],
    loesung: (p) => [
      `a) ${eq(w('P') + ' = ' + p.W + ' kN·m : ' + fmt(p.t * 60) + ' s = ' + w(fmt(p.W / (p.t * 60), 3) + ' kW'))}`,
      `b) ${eq(w('P') + ' = ' + f('F_G') + ' · ' + l('h') + ' : t = ' + p.FG + ' N · ' + fmt(p.h) + ' m : ' + fmt(p.t2) + ' s = ' + w(fmt((p.FG * p.h) / p.t2, 1) + ' W'))}`,
    ],
  }),

  task({
    id: 'p30', karte: 'leistung', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 89, Nr. 3',
    title: 'Hubstapler stellt eine Last ins Regal',
    // Buchwerte: F_G = 6550 N, h = 1,65 m, t = 2,5 s → P = 4323 W
    gen: erst({ FG: 6550, h: 1.65, t: 2.5 }, () => ({ FG: pick([4800, 6550, 8000]), h: pick([1.2, 1.65, 2.4, 3]), t: pick([2, 2.5, 3, 4]) })),
    draw: (p) => B.stapler({ F: `F_G = ${p.FG} N`, v: 'v', zeilen: ['P = ?', `h = ${fmt(p.h)} m`, `t = ${fmt(p.t)} s`] }),
    text: (p) => `Ein Hubstapler hebt eine Last ${f('F_G = ' + p.FG + ' N')} in ein ${l(fmt(p.h) + ' m')} hohes Regal. Die Hubzeit ist ${fmt(p.t)} s. a) Wie gross ist die Hubgeschwindigkeit v? b) Welche Leistung muss der Antriebsmotor abgeben?`,
    asks: (p) => [
      { k: 'a) v', unit: 'm/s', v: p.h / p.t, d: 3 },
      { k: 'b) P', unit: 'W', v: (p.FG * p.h) / p.t },
    ],
    fehler: (p) => [{ ask: 1, v: p.FG / p.t, msg: 'Du hast die Höhe vergessen. P = F · s : t.' }],
    tipps: () => ['v = s : t', 'P = F · v', 'Oder: P = F_G · h : t. Gleiches Resultat.'],
    loesung: (p) => [
      `a) ${eq('v = ' + l(fmt(p.h) + ' m') + ' : ' + fmt(p.t) + ' s = ' + w(fmt(p.h / p.t, 3) + ' m/s'))}`,
      `b) ${eq(w('P') + ' = ' + f('F') + ' · v = ' + p.FG + ' N · ' + fmt(p.h / p.t, 3) + ' m/s = ' + w(fmt((p.FG * p.h) / p.t) + ' W'))} = ${fmt((p.FG * p.h) / p.t / 1000, 2)} kW`,
    ],
  }),

  task({
    id: 'p31', karte: 'kreis', stufe: 2, familie: 'umgekehrt', src: 'Rechenbuch S. 89, Nr. 4',
    title: 'Riementrieb: Zugkraft im Riemen',
    // Buchwerte: P = 7,4 kW, n = 1450/min, d = 355 mm → v = 26,95 m/s, F = 274,6 N
    gen: erst({ P: 7.4, n: 1450, d: 355 }, () => ({ P: pick([4, 5.5, 7.4, 11]), n: pick([960, 1450, 2900]), d: pick([160, 250, 355]) })),
    draw: (p) => B.antrieb({ d: `d = ${p.d}`, F: 'F = ?', zeilen: [`P = ${fmt(p.P)} kW`, `n = ${p.n} 1/min`] }),
    text: (p) => `Ein Elektromotor treibt über einen Riemen eine Maschine an. Seine Leistung ist ${w('P = ' + fmt(p.P) + ' kW')}, seine Drehzahl n = ${p.n} 1/min. Die Riemenscheibe hat ${l('d = ' + p.d + ' mm')}. a) Wie gross ist die Riemengeschwindigkeit v? b) Wie gross ist die Zugkraft F im Riemen?`,
    asks: (p) => {
      const v = Math.PI * (p.d / 1000) * (p.n / 60);
      return [
        { k: 'a) v', unit: 'm/s', v },
        { k: 'b) F', unit: 'N', v: (p.P * 1000) / v },
      ];
    },
    fehler: (p) => {
      const v = Math.PI * (p.d / 1000) * (p.n / 60);
      return [
        { ask: 0, v: Math.PI * (p.d / 1000) * p.n, msg: 'Das ist m/min. Durch 60 für m/s.' },
        { ask: 1, v: p.P / v, msg: 'P ist in kW. Für N rechnest du mit W: mal 1000.' },
      ];
    },
    tipps: () => ['P = F · v, also F = P : v.', 'v = π · d · n mit d in m und n in 1/s.', 'P in W einsetzen.'],
    loesung: (p) => {
      const v = Math.PI * (p.d / 1000) * (p.n / 60);
      return [
        `a) ${eq('v = π · ' + l('d') + ' · n = π · ' + fmt(p.d / 1000, 3) + ' m · ' + p.n + ' : 60 s = ' + w(fmt(v, 2) + ' m/s'))}`,
        `b) ${eq(f('F') + ' = ' + w('P') + ' : v = ' + fmt(p.P * 1000) + ' W : ' + fmt(v, 3) + ' m/s = ' + f(fmt((p.P * 1000) / v, 1) + ' N'))}`,
      ];
    },
  }),

  task({
    id: 'p32', karte: 'kreis', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 89, Nr. 5',
    title: 'Hydraulikmotor',
    // Buchwerte: n = 720/min, M = 67,5 N·m → P = 5,09 kW
    gen: erst({ n: 720, M: 67.5 }, () => ({ n: pick([480, 720, 960, 1200]), M: pick([45, 67.5, 90, 120]) })),
    draw: (p) => B.antrieb({ titel: 'Hydraulikmotor', M: `M = ${fmt(p.M)} N·m`, zeilen: [`n = ${p.n} 1/min`, 'P = ?'] }),
    text: (p) => `Ein Hydraulikmotor gibt bei n = ${p.n} 1/min ein Drehmoment ${mo('M = ' + fmt(p.M) + ' N·m')} ab. Welche Leistung hat er in kW?`,
    asks: (p) => [{ k: 'P', unit: 'kW', v: (p.M * p.n) / 9550 }],
    fehler: (p) => [{ ask: 0, v: (p.M * p.n) / 9550 * 1000, msg: 'Die Zahlenwertgleichung gibt direkt kW.' }],
    tipps: () => ['P = M · n : 9550', 'M in N·m, n in 1/min, P in kW.', 'Kontrolle: P = 2 · π · n · M mit n in 1/s.'],
    loesung: (p) => [
      `Formel: ${eq(w('P') + ' = 2 · π · n · ' + mo('M'))} (als Zahlenwertgleichung P = M · n : 9550)`,
      `${eq(w('P') + ' = ' + mo('M') + ' · n : 9550 = ' + fmt(p.M) + ' · ' + p.n + ' : 9550 = ' + w(fmt((p.M * p.n) / 9550, 2) + ' kW'))}`,
      `Kontrolle: ${eq('2 · π · ' + p.n + ' : 60 s · ' + fmt(p.M) + ' N·m = ' + fmt(2 * Math.PI * (p.n / 60) * p.M) + ' W')}`,
    ],
  }),

  task({
    id: 'p33', karte: 'leistung', stufe: 2, familie: 'umgekehrt', src: 'Rechenbuch S. 89, Nr. 6',
    title: 'Pumpspeicherwerk: Wasser pro Sekunde',
    // Buchwerte: P = 34 MW, h = 283 m → m/t = 12 247 kg/s ≈ 12,25 m³/s
    gen: erst({ P: 34, h: 283 }, () => ({ P: pick([20, 34, 50, 80]), h: pick([150, 283, 400, 550]) })),
    draw: (p) => B.wasser({ titel: 'Pumpspeicherwerk', masch: 'Pumpe', h: `h = ${p.h} m`, hoch: true, zeilen: [`P = ${p.P} MW`, 'Wasser pro s = ?'] }),
    text: (p) => `Die Pumpe eines Pumpspeicherwerks fördert Wasser in das ${l(p.h + ' m')} höher liegende Oberbecken. Die Pumpenleistung beträgt ${w('P = ' + p.P + ' MW')}. Wie viel Wasser kann sie pro Sekunde fördern? a) in kg/s, b) in m³/s (1 m³ Wasser = 1000 kg; g = 9,81 m/s²)`,
    asks: (p) => {
      const mt = (p.P * 1e6) / (g * p.h);
      return [
        { k: 'a) m : t', unit: 'kg/s', v: mt },
        { k: 'b) V : t', unit: 'm³/s', v: mt / 1000 },
      ];
    },
    fehler: (p) => [{ ask: 0, v: (p.P * 1e6) / p.h, msg: 'Das ist die Gewichtskraft pro Sekunde in N/s. Teile noch durch g.' }],
    tipps: () => ['P = W : t = m · g · h : t', 'Umstellen: m : t = P : (g · h)', 'P in W einsetzen: 1 MW = 1 000 000 W.'],
    loesung: (p) => {
      const mt = (p.P * 1e6) / (g * p.h);
      return [
        `a) ${eq('m : t = ' + w('P') + ' : (g · ' + l('h') + ') = ' + fmt(p.P * 1e6) + ' W : (9,81 m/s² · ' + p.h + ' m) = ' + fmt(mt) + ' kg/s')}`,
        `b) ${eq('V : t = ' + fmt(mt) + ' kg/s : 1000 kg/m³ = ' + fmt(mt / 1000, 2) + ' m³/s')}`,
      ];
    },
  }),

  task({
    id: 'p34', karte: 'kreis', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 89, Nr. 7',
    title: 'Aufzug mit Gegengewicht',
    // Buchwerte: Höchstlast 50 kN, Gegengewicht 38 kN, v = 2,3 m/s, d = 450 mm → P = 27,6 kW, M = 2700 N·m
    gen: erst({ Fmax: 50, Fg: 38, v: 2.3, d: 450 }, () => ({ Fmax: pick([40, 50, 60]), Fg: pick([28, 32, 38]), v: pick([1.6, 2, 2.3]), d: pick([400, 450, 500]) })),
    draw: (p) => B.aufzug({ korb: `F_G,max = ${p.Fmax} kN`, gegen: `F_G = ${p.Fg} kN`, v: `v = ${fmt(p.v)} m/s`, d: `d = ${p.d} mm`, M: 'M = ?' }),
    text: (p) => `Das Seil eines Aufzugs trägt am Fahrkorb höchstens ${f(p.Fmax + ' kN')}. Auf der anderen Seite der Seilrolle hängt ein Gegengewicht mit ${f(p.Fg + ' kN')}. Die Hubgeschwindigkeit ist ${w('v = ' + fmt(p.v) + ' m/s')}. Annahme: Der Antrieb muss nur den Unterschied der beiden Kräfte heben, Reibung wird vernachlässigt. a) Wie gross ist die Antriebsleistung der Seilrolle? b) Wie gross ist das Drehmoment an der Seiltrommel mit ${l('d = ' + p.d + ' mm')}?`,
    asks: (p) => [
      { k: 'a) P', unit: 'kW', v: (p.Fmax - p.Fg) * p.v },
      { k: 'b) M', unit: 'N·m', v: (p.Fmax - p.Fg) * 1000 * (p.d / 2000) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.Fmax * p.v, msg: 'Das Gegengewicht zieht auf der anderen Seite mit. Nur der Unterschied muss gehoben werden.' },
      { ask: 1, v: (p.Fmax - p.Fg) * 1000 * (p.d / 1000), msg: 'Hebelarm ist der Radius, nicht der Durchmesser: d : 2.' },
    ],
    tipps: () => ['Am Seil zieht links der Fahrkorb, rechts das Gegengewicht.', 'F = F_G,max − F_Gegengewicht, dann P = F · v', 'M = F · d : 2 mit d in m'],
    loesung: (p) => {
      const F = p.Fmax - p.Fg;
      return [
        `${eq(f('F') + ' = ' + p.Fmax + ' kN − ' + p.Fg + ' kN = ' + f(F + ' kN'))}`,
        `a) ${eq(w('P') + ' = ' + f('F') + ' · v = ' + F + ' kN · ' + fmt(p.v) + ' m/s = ' + w(fmt(F * p.v, 1) + ' kW'))}`,
        `b) ${eq(mo('M') + ' = ' + f('F') + ' · ' + l('d') + ' : 2 = ' + F * 1000 + ' N · ' + fmt(p.d / 2000, 3) + ' m = ' + mo(fmt(F * 1000 * (p.d / 2000)) + ' N·m'))}`,
        'Das Gegengewicht spart viel Antriebsleistung.',
      ];
    },
  }),

  task({
    id: 'p35', karte: 'wirkungsgrad', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 89, Nr. 8 und 9',
    title: 'Elektromotor und Antriebseinheit',
    // Buchwerte: P_1 = 24,3 kW, P_2 = 22 kW → η = 0,905; η = 0,85 · 0,83 · 0,78 = 0,550
    gen: erst({ P1: 24.3, P2: 22, e1: 0.85, e2: 0.83, e3: 0.78 }, () => {
      const P1 = pick([12, 18.5, 24.3, 30]);
      return { P1, P2: Math.round(P1 * pick([0.84, 0.88, 0.92]) * 10) / 10, e1: pick([0.85, 0.9]), e2: pick([0.8, 0.83, 0.88]), e3: pick([0.75, 0.78, 0.82]) };
    }),
    draw: (p) => B.fluss([['Elektro', `η_1 = ${fmt(p.e1, 2)}`], ['Pumpe', `η_2 = ${fmt(p.e2, 2)}`], ['Hydromotor', `η_3 = ${fmt(p.e3, 2)}`]], ['', '', '', 'η = ?']),
    text: (p) => {
      const P2 = p.P2;
      return `a) Einem Elektromotor werden ${w('P_1 = ' + fmt(p.P1) + ' kW')} zugeführt. Er gibt ${w('P_2 = ' + fmt(P2) + ' kW')} ab. Wie gross ist sein Wirkungsgrad? b) Eine elektrohydraulische Antriebseinheit besteht aus Elektromotor (η_1 = ${fmt(p.e1, 2)}), Verstellpumpe (η_2 = ${fmt(p.e2, 2)}) und Hydraulikmotor (η_3 = ${fmt(p.e3, 2)}). Wie gross ist der Gesamtwirkungsgrad?`;
    },
    asks: (p) => {
      const P2 = p.P2;
      return [
        { k: 'a) η', unit: '–', v: P2 / p.P1, d: 3 },
        { k: 'b) η', unit: '–', v: p.e1 * p.e2 * p.e3, d: 3 },
      ];
    },
    fehler: (p) => {
      const P2 = p.P2;
      return [
        { ask: 0, v: p.P1 / P2, msg: 'Umgekehrt: abgegeben durch zugeführt. η ist kleiner als 1.' },
        { ask: 1, v: (p.e1 + p.e2 + p.e3) / 3, msg: 'Das ist der Mittelwert. Wirkungsgrade werden multipliziert.' },
      ];
    },
    tipps: () => ['η = P_2 : P_1', 'Gesamtwirkungsgrad: η = η_1 · η_2 · η_3', 'Kontrolle: η ist kleiner als der kleinste Einzelwirkungsgrad.'],
    loesung: (p) => {
      const P2 = p.P2;
      return [
        `a) ${eq('η = ' + w('P_2') + ' : ' + w('P_1') + ' = ' + fmt(P2) + ' kW : ' + fmt(p.P1) + ' kW = ' + fmt(P2 / p.P1, 3))} = ${fmt((P2 / p.P1) * 100, 1)} %`,
        `b) ${eq('η = ' + fmt(p.e1, 2) + ' · ' + fmt(p.e2, 2) + ' · ' + fmt(p.e3, 2) + ' = ' + fmt(p.e1 * p.e2 * p.e3, 3))}`,
        'Fast die Hälfte der Leistung geht in der Kette als Wärme verloren.',
      ];
    },
  }),

  task({
    id: 'p36', karte: 'wirkungsgrad', stufe: 2, familie: 'kette', src: 'Rechenbuch S. 89, Nr. 10',
    title: 'Dieselmotor: Wirkungsgrad aus dem Verbrauch',
    // Buchwerte: P_2 = 160 kW, 20,18 l in 0,5 h, 37 000 kJ/l → P_1 = 414,8 kW, η = 0,386
    gen: erst({ P2: 160, V: 20.18, t: 0.5 }, () => ({ P2: pick([120, 160, 200]), V: pick([16, 20.18, 24]), t: pick([0.5, 1]) })),
    draw: (p) => B.fluss([['Dieselmotor', 'η = ?']], [`${fmt(p.V)} l in ${fmt(p.t)} h`, `P_2 = ${p.P2} kW`], { loss: ['Abgas, Kühlung'] }),
    text: (p) => `Ein Dieselmotor für einen Schiffsantrieb gibt beim Probelauf ${w('P_2 = ' + p.P2 + ' kW')} ab. Er verbraucht dabei in ${fmt(p.t)} h ${fmt(p.V)} Liter Diesel. 1 Liter Diesel enthält rund 37 000 kJ Energie. a) Wie viel Energie W_1 wird zugeführt? b) Wie gross ist die zugeführte Leistung P_1? c) Wie gross ist der Wirkungsgrad?`,
    asks: (p) => {
      const W = p.V * 37000, P1 = W / (p.t * 3600);
      return [
        { k: 'a) W_1', unit: 'kJ', v: W },
        { k: 'b) P_1', unit: 'kW', v: P1 },
        { k: 'c) η', unit: '–', v: p.P2 / P1, d: 3 },
      ];
    },
    fehler: (p) => [{ ask: 1, v: (p.V * 37000) / p.t, msg: 'Die Zeit muss in s sein: kJ : s = kW.' }],
    tipps: () => ['W_1 = Liter · 37 000 kJ', 'P_1 = W_1 : t, t in s', 'η = P_2 : P_1'],
    loesung: (p) => {
      const W = p.V * 37000, P1 = W / (p.t * 3600);
      return [
      `Formel: ${eq('η = ' + w('P_2') + ' : ' + w('P_1'))}`,
        `a) ${eq(w('W_1') + ' = ' + fmt(p.V) + ' · 37 000 kJ = ' + w(fmt(W) + ' kJ'))}`,
        `b) ${eq(w('P_1') + ' = ' + fmt(W) + ' kJ : ' + fmt(p.t * 3600) + ' s = ' + w(fmt(P1, 1) + ' kW'))}`,
        `c) ${eq('η = ' + p.P2 + ' kW : ' + fmt(P1, 1) + ' kW = ' + fmt(p.P2 / P1, 3))}`,
        'Ein Dieselmotor setzt nur rund 40 % der Energie im Kraftstoff in Arbeit um.',
      ];
    },
  }),

  task({
    id: 'p37', karte: 'kreis', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 90, Nr. 11',
    title: 'Kaltkreissäge: Leistung, Moment, Schnittkraft',
    // Buchwerte: n = 18/min, d = 630 mm, P_1 = 4,3 kW, η = 0,65 → P_2 = 2,795 kW, M = 1482,8 N·m, F = 4707 N
    gen: erst({ n: 18, d: 630, P1: 4.3, eta: 0.65 }, () => ({ n: pick([15, 18, 24]), d: pick([400, 500, 630]), P1: pick([3, 4.3, 5.5]), eta: pick([0.6, 0.65, 0.7]) })),
    draw: (p) => B.antrieb({ titel: 'Sägeblatt der Kaltkreissäge', d: `⌀${p.d}`, F: 'F = ?', M: 'M = ?', zeilen: [`n = ${p.n} 1/min`, `P_1 = ${fmt(p.P1)} kW`, `η = ${fmt(p.eta, 2)}`] }),
    text: (p) => `Das Sägeblatt einer Kaltkreissäge läuft mit n = ${p.n} 1/min und hat ${l('d = ' + p.d + ' mm')}. Der Motor nimmt ${w('P_1 = ' + fmt(p.P1) + ' kW')} auf, der Gesamtwirkungsgrad ist ${fmt(p.eta, 2)}. a) Wie gross ist die Leistung am Sägeblatt? b) Wie gross ist das Drehmoment am Sägeblatt? c) Welche Schnittkraft F wirkt am Umfang?`,
    asks: (p) => {
      const P2 = p.P1 * 1000 * p.eta, M = P2 / (2 * Math.PI * (p.n / 60));
      return [
        { k: 'a) P_2', unit: 'kW', v: P2 / 1000, d: 3 },
        { k: 'b) M', unit: 'N·m', v: M },
        { k: 'c) F', unit: 'N', v: M / (p.d / 2000) },
      ];
    },
    fehler: (p) => {
      const P2 = p.P1 * 1000 * p.eta, M = P2 / (2 * Math.PI * (p.n / 60));
      return [
        { ask: 0, v: p.P1 / p.eta, msg: 'Am Sägeblatt kommt weniger an als zugeführt: P_2 = P_1 · η.' },
        { ask: 1, v: (p.P1 * 1000) / (2 * Math.PI * (p.n / 60)), msg: 'Du hast mit P_1 gerechnet. Am Sägeblatt wirkt P_2.' },
        { ask: 2, v: M / (p.d / 1000), msg: 'Hebelarm ist der Radius: d : 2.' },
      ];
    },
    tipps: () => ['P_2 = P_1 · η', 'M = P_2 : (2 · π · n), n in 1/s. Oder M = 9550 · P : n.', 'F = M : r = 2 · M : d'],
    loesung: (p) => {
      const P2 = p.P1 * 1000 * p.eta, M = P2 / (2 * Math.PI * (p.n / 60));
      return [
        `a) ${eq(w('P_2') + ' = ' + fmt(p.P1) + ' kW · ' + fmt(p.eta, 2) + ' = ' + w(fmt(P2 / 1000, 3) + ' kW'))}`,
        `b) ${eq(mo('M') + ' = ' + w('P_2') + ' : (2 · π · n) = ' + fmt(P2) + ' W : (2 · π · ' + p.n + ' : 60 s) = ' + mo(fmt(M, 1) + ' N·m'))}`,
        `c) ${eq(f('F') + ' = ' + mo('M') + ' : r = ' + fmt(M, 1) + ' N·m : ' + fmt(p.d / 2000, 3) + ' m = ' + f(fmt(M / (p.d / 2000)) + ' N'))}`,
        'Kleine Drehzahl, grosses Moment: Darum dreht die Kaltkreissäge so langsam.',
      ];
    },
  }),

  task({
    id: 'p38', karte: 'wirkungsgrad', stufe: 2, familie: 'rechnen', src: 'Rechenbuch S. 90, Nr. 12',
    title: 'Strangpresse: Hydraulikkolben',
    // Buchwerte: F = 120 kN, v = 12,5 m/min, η = 0,84 → P_2 = 25 kW, P_1 = 29,76 kW
    gen: erst({ F: 120, v: 12.5, eta: 0.84 }, () => ({ F: pick([80, 120, 160]), v: pick([6, 9, 12.5]), eta: pick([0.8, 0.84, 0.88]) })),
    draw: (p) => B.stapler({ F: `F = ${p.F} kN`, v: `v = ${fmt(p.v)} m/min`, zeilen: ['P_2 = ?', `η = ${fmt(p.eta, 2)}`] }),
    text: (p) => `Beim Strangpressen eines Profils muss der Hydraulikkolben eine Kraft ${f('F = ' + p.F + ' kN')} bei ${w('v = ' + fmt(p.v) + ' m/min')} aufbringen. a) Welche Leistung gibt der Zylinder ab? b) Welche Leistung muss man der Hydraulikpumpe zuführen, wenn Zylinder und Pumpe zusammen den Wirkungsgrad ${fmt(p.eta, 2)} haben?`,
    asks: (p) => [
      { k: 'a) P_2', unit: 'kW', v: (p.F * p.v) / 60 },
      { k: 'b) P_1', unit: 'kW', v: (p.F * p.v) / 60 / p.eta },
    ],
    fehler: (p) => [
      { ask: 0, v: p.F * p.v, msg: 'v in m/min. Für kW: m/s, also durch 60.' },
      { ask: 1, v: ((p.F * p.v) / 60) * p.eta, msg: 'Zugeführt wird mehr als abgegeben: P_1 = P_2 : η.' },
    ],
    tipps: () => ['P = F · v, v in m/s', 'kN · m/s = kW', 'P_1 = P_2 : η'],
    loesung: (p) => [
      `Formel: ${eq(w('P_1') + ' = ' + w('P_2') + ' : η')}`,
      `a) ${eq(w('P_2') + ' = ' + p.F + ' kN · ' + fmt(p.v) + ' : 60 m/s = ' + w(fmt((p.F * p.v) / 60, 2) + ' kW'))}`,
      `b) ${eq(w('P_1') + ' = ' + fmt((p.F * p.v) / 60, 2) + ' kW : ' + fmt(p.eta, 2) + ' = ' + w(fmt((p.F * p.v) / 60 / p.eta, 2) + ' kW'))}`,
    ],
  }),

  task({
    id: 'p39', karte: 'kette', stufe: 2, familie: 'kette', src: 'Rechenbuch S. 90, Nr. 13',
    title: 'Seilwinde mit Schneckentrieb',
    // Buchwerte: m = 5 t, v = 1,5 m/min, η_S = 0,8, η_M = 0,86 → P_2 = 1226 W, P_1 = 1782 W
    gen: erst({ m: 5, v: 1.5, eS: 0.8, eM: 0.86 }, () => ({ m: pick([2, 3, 5, 8]), v: pick([1.5, 2, 3]), eS: pick([0.6, 0.7, 0.8]), eM: pick([0.84, 0.86, 0.9]) })),
    draw: (p) => B.fluss([['Motor', `η = ${fmt(p.eM, 2)}`], ['Schnecke', `η = ${fmt(p.eS, 2)}`]], ['P_1 = ?', '', `${p.m} t, ${fmt(p.v)} m/min`]),
    text: (p) => `Eine Seilwinde hebt ${p.m} t Stahl mit der Hubgeschwindigkeit ${w('v = ' + fmt(p.v) + ' m/min')}. Der Schneckentrieb hat den Wirkungsgrad ${fmt(p.eS, 2)}, der Elektromotor ${fmt(p.eM, 2)}. a) Wie gross ist die Hubleistung? b) Welche Leistung nimmt der Motor auf? (g = 9,81 m/s²)`,
    asks: (p) => {
      const P2 = p.m * 1000 * g * (p.v / 60);
      return [
        { k: 'a) P_2', unit: 'W', v: P2 },
        { k: 'b) P_1', unit: 'W', v: P2 / (p.eS * p.eM) },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.m * 1000 * g * p.v, msg: 'v ist in m/min. Durch 60 für m/s.' },
      { ask: 1, v: (p.m * 1000 * g * (p.v / 60)) / p.eS, msg: 'Auch der Motor hat Verluste. Teile durch beide Wirkungsgrade.' },
    ],
    tipps: () => ['F_G = m · g, v in m/s', 'P_2 = F_G · v', 'P_1 = P_2 : (η_S · η_M)'],
    loesung: (p) => {
      const FG = p.m * 1000 * g, P2 = FG * (p.v / 60);
      return [
      `Formel: ${eq(w('P_1') + ' = ' + f('F_G') + ' · v : (η_S · η_M)')}`,
        `${eq(f('F_G') + ' = ' + p.m * 1000 + ' kg · 9,81 m/s² = ' + f(fmt(FG) + ' N'))}, ${eq('v = ' + fmt(p.v) + ' : 60 = ' + fmt(p.v / 60, 3) + ' m/s')}`,
        `a) ${eq(w('P_2') + ' = ' + fmt(FG) + ' N · ' + fmt(p.v / 60, 4) + ' m/s = ' + w(fmt(P2, 1) + ' W'))}`,
        `b) ${eq(w('P_1') + ' = ' + fmt(P2, 1) + ' W : (' + fmt(p.eS, 2) + ' · ' + fmt(p.eM, 2) + ') = ' + w(fmt(P2 / (p.eS * p.eM), 1) + ' W'))}`,
      ];
    },
  }),

  task({
    id: 'p40', karte: 'wirkungsgrad', stufe: 2, familie: 'kette', src: 'Rechenbuch S. 90, Nr. 14',
    title: 'Wasserturbine',
    // Buchwerte: 144 m³/min, h = 37 m, η = 0,85 → P_1 = 871,1 kW, P_2 = 740,5 kW
    gen: erst({ V: 144, h: 37, eta: 0.85 }, () => ({ V: pick([60, 90, 144, 200]), h: pick([20, 37, 50, 80]), eta: pick([0.8, 0.85, 0.9]) })),
    draw: (p) => B.wasser({ titel: 'Wasserturbine', masch: 'Turbine', h: `h = ${p.h} m`, hoch: false, zeilen: ['P_2 = ?', `${p.V} m³/min`, `η = ${fmt(p.eta, 2)}`] }),
    text: (p) => `Einer Wasserturbine werden pro Minute ${p.V} m³ Wasser aus ${l(p.h + ' m')} Höhe zugeführt. Welche Leistung gibt sie bei einem Wirkungsgrad von ${fmt(p.eta, 2)} ab? a) zugeführte Leistung P_1, b) abgegebene Leistung P_2 (1 m³ Wasser = 1000 kg; g = 9,81 m/s²)`,
    asks: (p) => {
      const P1 = ((p.V * 1000) / 60) * g * p.h;
      return [
        { k: 'a) P_1', unit: 'kW', v: P1 / 1000 },
        { k: 'b) P_2', unit: 'kW', v: (P1 * p.eta) / 1000 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.V * 1000 * g * p.h) / 1000, msg: 'Pro Minute, nicht pro Sekunde. Teile durch 60.' },
      { ask: 1, v: (((p.V * 1000) / 60) * g * p.h) / p.eta / 1000, msg: 'Die Turbine gibt weniger ab als sie bekommt: P_2 = P_1 · η.' },
    ],
    tipps: () => ['Masse pro Sekunde: m : t = V · 1000 kg/m³ : 60 s', 'P_1 = m · g · h : t', 'P_2 = P_1 · η'],
    loesung: (p) => {
      const mt = (p.V * 1000) / 60, P1 = mt * g * p.h;
      return [
      `Formel: ${eq(w('P_2') + ' = m · g · ' + l('h') + ' : t · η')}`,
        `${eq('m : t = ' + p.V + ' · 1000 kg : 60 s = ' + fmt(mt) + ' kg/s')}`,
        `a) ${eq(w('P_1') + ' = ' + fmt(mt) + ' kg/s · 9,81 m/s² · ' + p.h + ' m = ' + w(fmt(P1 / 1000, 1) + ' kW'))}`,
        `b) ${eq(w('P_2') + ' = ' + fmt(P1 / 1000, 1) + ' kW · ' + fmt(p.eta, 2) + ' = ' + w(fmt((P1 * p.eta) / 1000, 1) + ' kW'))}`,
      ];
    },
  }),

  task({
    id: 'p41', karte: 'kette', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 90, Nr. 15',
    title: 'Kreiselpumpe: vom Wasser zum Netz',
    // Buchwerte: 66 l/s, h = 51 m, η_P = 0,75, η_M = 0,85 → 33,02 kW, 44,03 kW, 51,80 kW, η = 0,6375
    gen: erst({ q: 66, h: 51, eP: 0.75, eM: 0.85 }, () => ({ q: pick([20, 40, 66, 80]), h: pick([25, 40, 51, 60]), eP: pick([0.7, 0.75, 0.8]), eM: pick([0.85, 0.9]) })),
    draw: (p) => B.wasser({ titel: 'Kreiselpumpe', masch: 'Motor + Pumpe', h: `h = ${p.h} m`, hoch: true, zeilen: [`${p.q} l/s`, `η_P = ${fmt(p.eP, 2)}`, `η_M = ${fmt(p.eM, 2)}`] }),
    text: (p) => `Eine Kreiselpumpe fördert ${p.q} Liter Wasser pro Sekunde auf ${l(p.h + ' m')} Höhe. Berechne a) die Förderleistung P_P2 der Pumpe, b) die Leistung P_M2, die der Motor an die Pumpe abgeben muss (Pumpenwirkungsgrad ${fmt(p.eP, 2)}), c) die Leistung P_M1, die der Motor aufnimmt (Motorwirkungsgrad ${fmt(p.eM, 2)}), d) den Gesamtwirkungsgrad. (1 l Wasser = 1 kg; g = 9,81 m/s²)`,
    asks: (p) => {
      const a = p.q * g * p.h;
      return [
        { k: 'a) P_P2', unit: 'kW', v: a / 1000 },
        { k: 'b) P_M2', unit: 'kW', v: a / p.eP / 1000 },
        { k: 'c) P_M1', unit: 'kW', v: a / p.eP / p.eM / 1000 },
        { k: 'd) η', unit: '–', v: p.eP * p.eM, d: 4 },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: (p.q * g * p.h * p.eP) / 1000, msg: 'Der Motor muss mehr liefern als die Pumpe ans Wasser abgibt: durch η_P teilen.' },
      { ask: 3, v: p.eP + p.eM - 1, msg: 'Wirkungsgrade multiplizieren: η = η_P · η_M.' },
    ],
    tipps: () => ['P_P2 = m · g · h : t mit m : t = 66 kg/s', 'P_M2 = P_P1 = P_P2 : η_P, dann P_M1 = P_M2 : η_M', 'η = η_P · η_M = P_P2 : P_M1'],
    loesung: (p) => {
      const a = p.q * g * p.h, b = a / p.eP, c = b / p.eM;
      return [
      `Formel: ${eq(w('P_M1') + ' = ' + w('P_P2') + ' : (η_P · η_M)')}`,
        `a) ${eq(w('P_P2') + ' = ' + p.q + ' kg/s · 9,81 m/s² · ' + p.h + ' m = ' + w(fmt(a / 1000, 2) + ' kW'))}`,
        `b) ${eq(w('P_M2') + ' = ' + fmt(a / 1000, 2) + ' kW : ' + fmt(p.eP, 2) + ' = ' + w(fmt(b / 1000, 2) + ' kW'))}`,
        `c) ${eq(w('P_M1') + ' = ' + fmt(b / 1000, 2) + ' kW : ' + fmt(p.eM, 2) + ' = ' + w(fmt(c / 1000, 2) + ' kW'))}`,
        `d) ${eq('η = ' + fmt(p.eP, 2) + ' · ' + fmt(p.eM, 2) + ' = ' + fmt(p.eP * p.eM, 4))}`,
      ];
    },
  }),

  task({
    id: 'p42', karte: 'kreis', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 90, Nr. 16',
    title: 'Windturbine: Blattspitze, Moment, Generator',
    // Buchwerte: d = 116 m, n = 14,8/min, P = 5 MW, i = 10 : 1 → v = 323,6 km/h, M = 3226 kN·m, n_Gen = 148/min
    gen: erst({ d: 116, n: 14.8, P: 5, i: 10 }, () => ({ d: pick([80, 100, 116, 126]), n: pick([12, 14.8, 16]), P: pick([2, 3.5, 5]), i: pick([8, 10, 12]) })),
    draw: (p) => B.windrad({ d: `d = ${p.d} m`, zeilen: [`P = ${fmt(p.P)} MW`, `n = ${fmt(p.n)} 1/min`, `i = ${p.i} : 1`] }),
    text: (p) => `Eine Offshore-Windturbine hat einen Rotor mit ${l('d = ' + p.d + ' m')}, die Nenndrehzahl n = ${fmt(p.n)} 1/min und die Nennleistung ${w('P = ' + fmt(p.P) + ' MW')}. Ein Planetengetriebe übersetzt ins Schnelle: i = ${p.i} : 1. Berechne a) die Umfangsgeschwindigkeit der Blattspitzen in km/h, b) das Nenn-Drehmoment des Rotors in kN·m, c) die Nenndrehzahl des Generators.`,
    asks: (p) => {
      const v = Math.PI * p.d * (p.n / 60);
      return [
        { k: 'a) v', unit: 'km/h', v: v * 3.6 },
        { k: 'b) M', unit: 'kN·m', v: (p.P * 1e6) / (2 * Math.PI * (p.n / 60)) / 1000 },
        { k: 'c) n_Gen', unit: '1/min', v: p.n * p.i },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: Math.PI * p.d * (p.n / 60), msg: 'Das ist m/s. Mal 3,6 für km/h.' },
      { ask: 2, v: p.n / p.i, msg: 'Das Getriebe übersetzt ins Schnelle: Der Generator dreht schneller als der Rotor.' },
    ],
    tipps: () => ['v = π · d · n mit n in 1/s, dann mal 3,6', 'M = P : (2 · π · n) oder M = 9550 · P : n (P in kW)', 'n_Gen = i · n_Rotor'],
    loesung: (p) => {
      const v = Math.PI * p.d * (p.n / 60), M = (p.P * 1e6) / (2 * Math.PI * (p.n / 60));
      return [
      `Formel: ${eq(mo('M') + ' = ' + w('P') + ' : (2 · π · n)')}`,
        `a) ${eq('v = π · ' + p.d + ' m · ' + fmt(p.n) + ' : 60 s = ' + w(fmt(v, 2) + ' m/s') + ' = ' + w(fmt(v * 3.6, 1) + ' km/h'))}`,
        `b) ${eq(mo('M') + ' = ' + fmt(p.P * 1e6) + ' W : (2 · π · ' + fmt(p.n) + ' : 60 s) = ' + mo(fmt(M / 1000) + ' kN·m'))}`,
        `c) ${eq('n_Gen = ' + p.i + ' · ' + fmt(p.n) + ' 1/min = ' + fmt(p.n * p.i) + ' 1/min')}`,
        'Riesiges Moment bei kleiner Drehzahl. Das Getriebe macht daraus kleines Moment bei hoher Drehzahl.',
      ];
    },
  }),

  task({
    id: 'p43', karte: 'kreis', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 90, Nr. 17',
    title: 'Pkw-Dieselmotor: Moment, Leistung, Antriebskraft',
    // Buchwerte: 105 kW bei 4200/min → 238,75 N·m; 315 N·m bei 2200/min → 72,57 kW; 300 N·m, i = 13,515, d = 616 mm, η = 0,9 → 11 848 N
    gen: erst({ P: 105, n1: 4200, M2: 315, n2: 2200, M: 300, i: 13.515, d: 616, eta: 0.9 }, () => ({ P: pick([85, 105, 125]), n1: pick([4000, 4200, 4500]), M2: pick([280, 315, 350]), n2: pick([1800, 2200]), M: pick([250, 300]), i: pick([12.5, 13.515, 14.2]), d: pick([600, 616, 640]), eta: pick([0.88, 0.9]) })),
    draw: (p) => B.antrieb({ titel: 'Kurbelwelle des Dieselmotors', M: 'M = ?', zeilen: [`P = ${p.P} kW`, `n = ${p.n1} 1/min`] }),
    text: (p) => `Ein Pkw-Dieselmotor hat bei n = ${p.n1} 1/min seine höchste Leistung ${w('P = ' + p.P + ' kW')}. a) Welches Drehmoment gibt er dabei an der Kurbelwelle ab? b) Das höchste Drehmoment ${mo('M = ' + p.M2 + ' N·m')} erreicht er bei n = ${p.n2} 1/min. Wie gross ist dort die Leistung? c) Im ersten Gang ist die Gesamtübersetzung zwischen Kurbelwelle und Hinterrad i = ${fmt(p.i, 3)}. Das Moment an der Kurbelwelle ist ${mo(p.M + ' N·m')}, der wirksame Reifendurchmesser ${l(p.d + ' mm')}, der Gesamtwirkungsgrad ${fmt(p.eta, 2)}. Wie gross ist die Antriebskraft am Hinterrad?`,
    asks: (p) => [
      { k: 'a) M', unit: 'N·m', v: (9550 * p.P) / p.n1 },
      { k: 'b) P', unit: 'kW', v: (p.M2 * p.n2) / 9550 },
      { k: 'c) F', unit: 'N', v: (p.M * p.i * p.eta) / (p.d / 2000) },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.P * p.n1) / 9550, msg: 'Falsch umgestellt. Aus P = M · n : 9550 folgt M = 9550 · P : n.' },
      { ask: 2, v: (p.M * p.i * p.eta) / (p.d / 1000), msg: 'Hebelarm ist der Radius des Reifens: d : 2.' },
      { ask: 2, v: (p.M * p.i) / (p.d / 2000), msg: 'Der Wirkungsgrad fehlt. Am Rad kommt nur 90 % des Moments an.' },
    ],
    tipps: () => ['P = M · n : 9550, nach M umstellen.', 'Moment am Rad: M_Rad = M · i · η', 'F = M_Rad : r, r = d : 2 in m'],
    loesung: (p) => {
      const MR = p.M * p.i * p.eta;
      return [
      `Formel: ${eq(mo('M') + ' = ' + w('P') + ' : (2 · π · n)')} (als Zahlenwertgleichung M = 9550 · P : n)`,
        `a) ${eq(mo('M') + ' = 9550 · ' + w('P') + ' : n = 9550 · ' + p.P + ' : ' + p.n1 + ' = ' + mo(fmt((9550 * p.P) / p.n1, 2) + ' N·m'))}`,
        `b) ${eq(w('P') + ' = ' + p.M2 + ' · ' + p.n2 + ' : 9550 = ' + w(fmt((p.M2 * p.n2) / 9550, 2) + ' kW'))}`,
        `c) ${eq(mo('M_Rad') + ' = ' + p.M + ' N·m · ' + fmt(p.i, 3) + ' · ' + fmt(p.eta, 2) + ' = ' + mo(fmt(MR, 1) + ' N·m'))}`,
        `${eq(f('F') + ' = ' + fmt(MR, 1) + ' N·m : ' + fmt(p.d / 2000, 3) + ' m = ' + f(fmt(MR / (p.d / 2000)) + ' N'))}`,
        'Höchstes Moment und höchste Leistung liegen bei verschiedenen Drehzahlen.',
      ];
    },
  }),

  task({
    id: 'p44', karte: 'kreis', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: Zahlenwertgleichung mit 1/s',
    gen: () => ({ M: pick([40, 60, 80, 120]), n: pick([960, 1440, 2880]) }),
    draw: (p) => B.antrieb({ titel: 'Motorwelle', M: `M = ${p.M} N·m`, zeilen: [`n = ${p.n} 1/min`, 'P = ?'] }),
    text: (p) => `Jan rechnet die Leistung einer Motorwelle mit ${mo('M = ' + p.M + ' N·m')} und n = ${p.n} 1/min.<br>Zeile 1: n = ${p.n} : 60 = ${fmt(p.n / 60, 1)} 1/s<br>Zeile 2: P = M · n : 9550 = ${p.M} · ${fmt(p.n / 60, 1)} : 9550<br>Zeile 3: P = ${fmt((p.M * p.n) / 60 / 9550, 3)} kW<br>a) Wo steckt der Fehler? b) Wie gross ist P richtig?`,
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Fehler',
        opts: ['Zeile 1: Hier muss n in 1/min bleiben.', 'Zeile 2: Statt 9550 gehört 1000 in den Nenner.', 'Zeile 3: Das Resultat ist in W, nicht in kW.', 'Zeile 2: M muss in N·mm eingesetzt werden.'],
        a: 0,
        why: [undefined, '9550 stimmt. Die Zahl enthält 60 · 1000 : (2 · π).', 'Die Zahlenwertgleichung liefert kW.', 'M wird in N·m eingesetzt.'],
      },
      { k: 'b) P', unit: 'kW', v: (p.M * p.n) / 9550 },
    ],
    fehler: (p) => [{ ask: 1, v: (p.M * p.n) / 60 / 9550, msg: 'Das ist Jans Wert. n bleibt in 1/min.' }],
    tipps: () => ['In der Zahlenwertgleichung stecken die Einheiten schon drin.', 'Vorgeschrieben: P in kW, M in N·m, n in 1/min.', 'Kontrolle: P = 2 · π · n · M mit n in 1/s gibt W.'],
    loesung: (p) => [
      `Formel: ${eq(w('P') + ' = 2 · π · n · ' + mo('M'))} (als Zahlenwertgleichung P = M · n : 9550)`,
      'a) Jan hat n in 1/s umgerechnet. Die Zahlenwertgleichung P = M · n : 9550 gilt nur mit n in 1/min.',
      `b) ${eq(w('P') + ' = ' + p.M + ' · ' + p.n + ' : 9550 = ' + w(fmt((p.M * p.n) / 9550, 2) + ' kW'))}`,
      `Kontrolle: ${eq('2 · π · ' + fmt(p.n / 60, 1) + ' 1/s · ' + p.M + ' N·m = ' + fmt(2 * Math.PI * (p.n / 60) * p.M) + ' W')}`,
    ],
  }),

  task({
    id: 'p45', karte: 'kette', stufe: 1, familie: 'schaetzen', src: 'Kreativ · Abschätzen, ohne Taschenrechner',
    title: 'Welcher Gesamtwirkungsgrad ist möglich?',
    gen: () => pick([
      { e1: 0.9, e2: 0.8, opts: ['0,72', '0,85', '0,80', '1,70'] },
      { e1: 0.9, e2: 0.9, opts: ['0,81', '0,90', '0,95', '1,80'] },
      { e1: 0.8, e2: 0.5, opts: ['0,40', '0,65', '0,50', '1,30'] },
      { e1: 0.5, e2: 0.6, opts: ['0,30', '0,55', '0,60', '1,10'] },
    ]),
    draw: (p) => B.fluss([['Motor', `η_1 = ${fmt(p.e1, 1)}`], ['Getriebe', `η_2 = ${fmt(p.e2, 1)}`]], ['P_1', '', 'P_2']),
    text: (p) => `Ein Motor (η_1 = ${fmt(p.e1, 1)}) treibt ein Getriebe (η_2 = ${fmt(p.e2, 1)}). Welcher Gesamtwirkungsgrad stimmt? Rechne im Kopf.`,
    asks: (p) => {
      const o = [p.opts[0], p.opts[1], p.opts[2], p.opts[3]];
      return [{
        kind: 'choice', k: 'η', opts: o, a: 0,
        why: [undefined, 'Das ist der Mittelwert. Wirkungsgrade werden multipliziert.', 'Der Gesamtwirkungsgrad ist kleiner als der kleinste Einzelwirkungsgrad.', 'Addiert und über 1: unmöglich.'],
      }];
    },
    tipps: () => ['Multiplizieren, nie addieren.', 'Das Produkt ist kleiner als der kleinste Faktor.', 'Zum Beispiel 0,9 · 0,8 = 0,72'],
    loesung: (p) => [`${eq('η = ' + fmt(p.e1, 1) + ' · ' + fmt(p.e2, 1) + ' = ' + p.opts[0])}`, 'Merke: Jede Stufe verliert etwas. Darum ist η immer kleiner als der kleinste Einzelwirkungsgrad.'],
  }),

  task({
    id: 'p46', karte: 'leistung', stufe: 3, familie: 'kette', src: 'Kreativ · Themen kombiniert (schiefe Ebene und Leistung)',
    title: 'Schräges Förderband: Motorleistung',
    gen: () => ({ m: pick([10, 15, 20, 25]), z: pick([4, 6, 8]), al: pick([15, 20, 25, 30]), v: pick([0.4, 0.5, 0.8]), eta: pick([0.7, 0.75, 0.8]) }),
    draw: (p) => B.ebene({ al: p.al }, { FG: `je ${p.m} kg`, F: 'F', comp: [60, 0], compN: false, FH: 'F_H', al: `α = ${p.al}°` }),
    text: (p) => `Auf einem schrägen Förderband (α = ${p.al}°) liegen gleichzeitig ${p.z} Pakete mit je ${p.m} kg. Das Band läuft mit ${w('v = ' + fmt(p.v, 1) + ' m/s')}. Reibung im Band wird nur über den Wirkungsgrad η = ${fmt(p.eta, 2)} von Motor und Getriebe berücksichtigt. a) Wie gross ist die Zugkraft F (= Summe der Hangabtriebskräfte)? b) Welche Leistung braucht das Band? c) Welche Leistung nimmt der Motor auf? (g = 9,81 m/s²)`,
    asks: (p) => {
      const F = p.z * p.m * g * Math.sin((p.al * Math.PI) / 180);
      return [
        { k: 'a) F', unit: 'N', v: F },
        { k: 'b) P_2', unit: 'W', v: F * p.v },
        { k: 'c) P_1', unit: 'W', v: (F * p.v) / p.eta },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.z * p.m * g, msg: 'Auf der Schräge zieht nur die Hangabtriebskraft F_H = F_G · sin α.' },
      { ask: 0, v: p.z * p.m * g * Math.cos((p.al * Math.PI) / 180), msg: 'Das ist die Normalkraft. Entlang des Bandes wirkt F_H = F_G · sin α.' },
      { ask: 2, v: ((p.z * p.m * g * Math.sin((p.al * Math.PI) / 180)) * p.v) * p.eta, msg: 'Der Motor braucht mehr als das Band: P_1 = P_2 : η.' },
    ],
    tipps: () => ['F_G aller Pakete = Anzahl · m · g', 'F = F_G · sin α, dann P_2 = F · v', 'P_1 = P_2 : η'],
    loesung: (p) => {
      const FG = p.z * p.m * g, F = FG * Math.sin((p.al * Math.PI) / 180);
      return [
        `${eq(f('F_G') + ' = ' + p.z + ' · ' + p.m + ' kg · 9,81 m/s² = ' + f(fmt(FG, 1) + ' N'))}`,
        `a) ${eq(f('F') + ' = ' + f('F_H') + ' = ' + fmt(FG, 1) + ' N · sin ' + p.al + '° = ' + f(fmt(F, 1) + ' N'))}`,
        `b) ${eq(w('P_2') + ' = ' + f('F') + ' · v = ' + fmt(F, 1) + ' N · ' + fmt(p.v, 1) + ' m/s = ' + w(fmt(F * p.v, 1) + ' W'))}`,
        `c) ${eq(w('P_1') + ' = ' + fmt(F * p.v, 1) + ' W : ' + fmt(p.eta, 2) + ' = ' + w(fmt((F * p.v) / p.eta, 1) + ' W'))}`,
      ];
    },
  }),
];
