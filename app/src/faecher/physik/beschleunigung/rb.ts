// Aufgaben nach Rechenbuch Metall S. 70–71 (beschleunigte Bewegungen) und QN «Bewegungen», Nr. 5–6
// (Abgleich P27, 11.12.2026). Eigene Texte, Werte und Diagramme.
import { task, type Task } from '../../../core/types';
import { eq, v as w, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import * as B from './bilder';
import { diagramm } from '../bewegungen/rb-bilder';

/** Bremsversuche: Anfangsgeschwindigkeit in km/h und Bremszeit in s (gleiche Verzögerung). */
const VERSUCHE = [
  { v: [30, 50, 70], t: [1.5, 2.5, 3.5] },
  { v: [20, 40, 60], t: [1, 2, 3] },
  { v: [40, 60, 80], t: [2, 3, 4] },
];
/** Drei Beschleunigungen in m/s², im Diagramm an Rasterpunkten ablesbar. */
const DREI = [[4, 10, 40], [5, 8, 20], [2, 6, 25]]; // jede Linie trifft einen Rasterpunkt (v Vielfaches von 5, t von 0,5)

export const RB: Task[] = [
  task({
    id: 'b29', karte: 'vt', stufe: 2, familie: 'bild', src: 'nach Rechenbuch S. 71, Nr. 4',
    title: 'Bremsversuche: Bremswege aus dem v-t-Diagramm',
    gen: () => ({ i: pick([0, 1, 2]) }),
    draw: (p) => {
      const V = VERSUCHE[p.i];
      return diagramm({
        titel: 'Bremsversuche: v-t-Diagramm',
        linien: V.v.map((v, j) => ({ pts: [[0, v], [V.t[j], 0]] as [number, number][], lab: String(j + 1), lx: 0.05, ly: v })),
        tmax: 5, vmax: 90, dt: 1, dv: 10, yl: 'v in km/h',
      });
    },
    text: (p) => {
      const V = VERSUCHE[p.i];
      return `Ein Fahrzeug wird bei Versuchen aus ${V.v.join(', ')} km/h gleichmässig bis zum Stillstand gebremst. Lies im Diagramm die Bremszeiten ab und berechne die Bremswege der Versuche 1, 2 und 3 in m.`;
    },
    asks: (p) => VERSUCHE[p.i].v.map((v, j) => ({ k: `s_${j + 1}`, unit: 'm', v: ((v / 3.6) * VERSUCHE[p.i].t[j]) / 2 })),
    fehler: (p) => {
      const V = VERSUCHE[p.i];
      return [
        { ask: 0, v: (V.v[0] / 3.6) * V.t[0], msg: 'Beim Bremsen sinkt v gleichmässig auf null. Die mittlere Geschwindigkeit ist v : 2, also s = v · t : 2.' },
        { ask: 0, v: (V.v[0] * V.t[0]) / 2, msg: 'v steht in km/h, t in s. Rechne v zuerst in m/s um: durch 3,6.' },
      ];
    },
    tipps: () => [
      'Die Bremszeit liest du dort ab, wo die Linie die Zeitachse trifft.',
      'Der Bremsweg ist die Fläche unter der Linie: ein Dreieck, s = v · t : 2.',
      'v in m/s: km/h durch 3,6.',
    ],
    loesung: (p) => {
      const V = VERSUCHE[p.i];
      return [
        `Formel: ${eq(l('s') + ' = ' + w('v') + ' · t : 2')}`,
        ...V.v.map((v, j) => `Versuch ${j + 1}: ${v} km/h = ${fmt(v / 3.6, 2)} m/s, t = ${fmt(V.t[j])} s, ${eq(l('s') + ' = ' + fmt(v / 3.6, 2) + ' m/s · ' + fmt(V.t[j]) + ' s : 2 = ' + l(fmt(((v / 3.6) * V.t[j]) / 2, 2) + ' m'))}`),
        'Doppelte Geschwindigkeit gibt bei gleicher Verzögerung den vierfachen Bremsweg (s = v² : (2 · a)).',
      ];
    },
  }),

  task({
    id: 'b30', karte: 'vt', stufe: 2, familie: 'rechnen', src: 'Rechenbuch S. 71, Nr. 2',
    title: 'Rennwagen beschleunigt von 0 auf 100 km/h',
    gen: erst({ v: 100, t: 2.4, t1: 1 }, () => ({ v: pick([80, 100, 120]), t: pick([2.4, 3, 3.6, 4.5]), t1: pick([1, 1.5, 2]) })),
    draw: (p) => B.wagen({ v: `0 → ${p.v} km/h`, a: 'a = ?' }),
    text: (p) => `Ein Rennwagen beschleunigt gleichmässig in ${fmt(p.t)} s von 0 auf ${w(p.v + ' km/h')}. Berechne a) die Beschleunigung a, b) den Beschleunigungsweg s und c) die Geschwindigkeit nach ${fmt(p.t1)} s in km/h.`,
    asks: (p) => {
      const a = p.v / 3.6 / p.t;
      return [
        { k: 'a) a', unit: 'm/s²', v: a },
        { k: 'b) s', unit: 'm', v: ((p.v / 3.6) * p.t) / 2 },
        { k: 'c) v', unit: 'km/h', v: a * p.t1 * 3.6 },
      ];
    },
    fehler: (p) => {
      const a = p.v / 3.6 / p.t;
      return [
        { ask: 0, v: p.v / p.t, msg: 'v steht in km/h. Für m/s² brauchst du v in m/s: durch 3,6.' },
        { ask: 1, v: (p.v / 3.6) * p.t, msg: 'Aus dem Stand ist die mittlere Geschwindigkeit nur v : 2. Also s = v · t : 2.' },
        { ask: 2, v: a * p.t1, msg: 'Das ist die Geschwindigkeit in m/s. Für km/h mal 3,6.' },
      ];
    },
    tipps: () => ['Zuerst v in m/s umrechnen: km/h durch 3,6.', 'a = v : t und s = v · t : 2.', 'Nach t_1: v_1 = a · t_1. Für km/h mal 3,6.'],
    loesung: (p) => {
      const v = p.v / 3.6, a = v / p.t;
      return [
        `geg: ${w('v = ' + p.v + ' km/h = ' + fmt(v, 2) + ' m/s')}, t = ${fmt(p.t)} s, t_1 = ${fmt(p.t1)} s. ges: a, s, v_1`,
        `Formel: ${eq(w('a') + ' = ' + w('v') + ' : t')}, ${eq(l('s') + ' = ' + w('v') + ' · t : 2')}, ${eq(w('v_1') + ' = ' + w('a') + ' · t_1')}`,
        `a) ${eq(w('a') + ' = ' + fmt(v, 2) + ' m/s : ' + fmt(p.t) + ' s = ' + w(fmt(a, 2) + ' m/s²'))}`,
        `b) ${eq(l('s') + ' = ' + fmt(v, 2) + ' m/s · ' + fmt(p.t) + ' s : 2 = ' + l(fmt((v * p.t) / 2, 2) + ' m'))}`,
        `c) ${eq(w('v_1') + ' = ' + fmt(a, 2) + ' m/s² · ' + fmt(p.t1) + ' s = ' + fmt(a * p.t1, 2) + ' m/s = ' + w(fmt(a * p.t1 * 3.6, 1) + ' km/h'))}`,
      ];
    },
    loesungsbild: (p) => diagramm({
      titel: 'v-t-Diagramm des Rennwagens',
      linien: [{ pts: [[0, 0], [p.t, p.v]] }],
      tmax: 5, vmax: 140, dt: 1, dv: 20, yl: 'v in km/h',
      marken: [{ t: p.t1, v: (p.v * p.t1) / p.t, dx: 40, dy: 14, text: `nach ${fmt(p.t1)} s` }],
    }),
  }),

  task({
    id: 'b31', karte: 'vt', stufe: 1, familie: 'bild', src: 'nach QN «Bewegungen», Nr. 5 und 6',
    title: 'Beschleunigungen aus dem Schaubild ablesen',
    gen: () => ({ i: pick([0, 1, 2]), t: pick([8, 10, 12]), a: pick([0.2, 0.3, 0.4]) }),
    draw: (p) => diagramm({
      titel: 'v-t-Diagramm mit drei Beschleunigungen',
      linien: DREI[p.i].map((a, j) => {
        const te = Math.min(3.5, 25 / a);
        return { pts: [[0, 0], [te, a * te]] as [number, number][], lab: `a_${j + 1}` };
      }),
      tmax: 3.5, vmax: 25, dt: 0.5, dv: 5,
    }),
    text: (p) => `a) Ermittle die Beschleunigungen a_1, a_2 und a_3 aus dem Schaubild. b) Ein Transportband beschleunigt aus dem Stand ${fmt(p.t)} s lang mit ${w('a = ' + fmt(p.a, 1) + ' m/s²')}. Welche Endgeschwindigkeit erreicht es?`,
    asks: (p) => [
      ...DREI[p.i].map((a, j) => ({ k: `a) a_${j + 1}`, unit: 'm/s²', v: a })),
      { k: 'b) v', unit: 'm/s', v: p.a * p.t },
    ],
    fehler: (p) => [
      { ask: 0, v: 1 / DREI[p.i][0], msg: 'Du hast t : v gerechnet. Die Beschleunigung ist v : t.' },
      { ask: 3, v: p.t / p.a, msg: 'Du hast geteilt. Aus dem Stand gilt v = a · t.' },
    ],
    tipps: () => [
      'Suche auf jeder Linie einen Punkt, der genau auf einer Rasterlinie liegt.',
      'a = v : t. Lies v und t an diesem Punkt ab.',
      'Je steiler die Linie, desto grösser die Beschleunigung. b) v = a · t.',
    ],
    loesung: (p) => {
      const A = DREI[p.i];
      const punkt = (a: number) => { const t = [0.5, 1, 2, 2.5, 3].find((x) => Number.isInteger((a * x) / 5) && a * x <= 25) ?? 1; return [t, a * t]; };
      return [
        `Formel: ${eq(w('a') + ' = ' + w('v') + ' : t')}`,
        ...A.map((a, j) => { const [t, v] = punkt(a); return `a_${j + 1}: Punkt t = ${fmt(t)} s, v = ${fmt(v)} m/s → ${eq(w('a_' + (j + 1)) + ' = ' + fmt(v) + ' m/s : ' + fmt(t) + ' s = ' + w(fmt(a) + ' m/s²'))}`; }),
        `b) ${eq(w('v') + ' = ' + w('a') + ' · t = ' + fmt(p.a, 1) + ' m/s² · ' + fmt(p.t) + ' s = ' + w(fmt(p.a * p.t, 1) + ' m/s'))}`,
      ];
    },
  }),
];
