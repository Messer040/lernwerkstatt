// Kegelrad- und Schneckenradmasse nach Tabellenbuch Metall S. 268 (Formeln und beide Beispiele am Seitenbild nachgesehen, 16.12.2026).
// Kegelräder: nicht korrigiert, geradverzahnt, Achsenwinkel Σ = 90°.
import { task, type Task } from '../../../../core/types';
import { eq, l } from '../../../../core/text';
import { fmt, pick, rng } from '../../../../core/zahl';
import { buch } from '../../../werkstoff/daten';
import { FEIN, ohneTreffer } from '../aufgaben';
import { ord, W } from '../../hilfe';
import * as B from './bilder';

const PI = Math.PI, G = PI / 180;
const TB = 'Tabellenbuch Metall S. 268';
const mm = (x: number, d = 2) => fmt(x, d) + ' mm';
const gr = (x: number) => fmt(x, 2) + '°';

/** Kegelrad z im Eingriff mit Rad zg, Σ = 90° (TB S. 268). Winkel in Grad. */
export function kegelrad(m: number, z: number, zg: number) {
  const w = Math.atan(z / zg), d = m * z;
  const zaehler = z + 2 * Math.cos(w), nenner = zg - 2 * Math.sin(w);
  return { delta: w / G, d, da: d + 2 * m * Math.cos(w), zaehler, nenner, gamma: Math.atan(zaehler / nenner) / G };
}
/** Schneckentrieb (TB S. 268). d1 = Nennmass der Schnecke, z1 = Gangzahl. */
export function schneckentrieb(m: number, z1: number, d1: number, z2: number) {
  const d2 = m * z2, da2 = d2 + 2 * m;
  return { px: PI * m, pz: PI * m * z1, da1: d1 + 2 * m, d2, da2, dA: da2 + m, rk: d1 / 2 - m, a: (d1 + d2) / 2 };
}
/** [m, d_1]: erster Eintrag aus dem Beispiel im Buch, die anderen sind frei gewählte Nennmasse. */
const SCHNECKE: [number, number][] = [[2.5, 40], [2, 36], [3, 45], [4, 50], [5, 60]];
const info = (p: { m: number; z1: number; z2: number }) => `m = ${fmt(p.m)} mm,  z_1 = ${p.z1},  z_2 = ${p.z2}`;

export const AUFGABEN_TB: Task[] = ohneTreffer([
  task({
    id: 'z47', karte: 'kegelschnecke', stufe: 2, familie: 'rechnen', src: `${TB}, Beispiel`,
    title: 'Kegelrad: Teilkegelwinkel und Kopfkreis',
    gen: buch({ m: 2, z1: 30, z2: 120 }, () => { const z1 = rng(16, 32, 1); return { m: pick([1.5, 2, 2.5, 3, 4]), z1, z2: z1 + rng(6, 60, 2) }; }),
    draw: (p) => B.kegelrad({ info: info(p) }),
    text: (p) => `Ein Kegelrad mit z_1 = ${p.z1} Zähnen treibt ein Rad mit z_2 = ${p.z2} Zähnen. Modul ${l('m = ' + mm(p.m))}, die Achsen stehen im Winkel von 90°. Das Bild ist nicht massstäblich. Berechne für Rad 1 a) den Teilkreisdurchmesser d_1, b) den Teilkegelwinkel δ_1, c) den Kopfkreisdurchmesser d_a1.`,
    asks: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        { k: 'a) d_1', unit: 'mm', v: r.d, d: 2, tol: FEIN },
        { k: 'b) δ_1', unit: '°', v: r.delta, d: 2 },
        { k: 'c) d_a1', unit: 'mm', v: r.da, d: 2, tol: 0.001 },
      ];
    },
    fehler: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        { ask: 1, v: 90 - r.delta, msg: 'Das ist δ_2 vom Gegenrad. Für Rad 1 steht z_1 oben: tan δ_1 = z_1 : z_2.' },
        { ask: 2, v: r.d + 2 * p.m, msg: 'So rechnet man beim Stirnrad. Beim Kegelrad steht der Zahnkopf schräg: d_a = d + 2 · m · cos δ.' },
        { ask: 2, v: r.d + 2 * p.m * Math.sin(r.delta * G), msg: 'Hier gehört der Kosinus hin, nicht der Sinus: d_a = d + 2 · m · cos δ.' },
      ];
    },
    tipps: () => ['Der Teilkreis ist wie beim Stirnrad: d = m · z.', 'Der Winkel kommt aus dem Verhältnis der Zähnezahlen: tan δ_1 = z_1 : z_2.', 'd_a1 = d_1 + 2 · m · cos δ_1'],
    loesung: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        `Formeln: ${eq(l('d') + ' = m · z')}, ${eq('tan δ_1 = z_1 : z_2')}, ${eq(l('d_a') + ' = d + 2 · m · cos δ')}`,
        `a) ${eq(l('d_1') + ' = ' + fmt(p.m) + ' mm · ' + p.z1 + ' = ' + mm(r.d))}`,
        `b) ${eq('tan δ_1 = ' + p.z1 + ' : ' + p.z2 + ' = ' + fmt(p.z1 / p.z2, 4))}, also ${eq('δ_1 = ' + gr(r.delta))}`,
        `c) ${eq(l('d_a1') + ' = ' + mm(r.d) + ' + 2 · ' + fmt(p.m) + ' mm · cos ' + gr(r.delta) + ' = ' + mm(r.da))}`,
        `Kontrolle: d_a1 ist etwas kleiner als beim Stirnrad (${mm(r.d + 2 * p.m)}), weil der Zahnkopf schräg steht.`,
      ];
    },
  }),

  task({
    id: 'z48', karte: 'kegelschnecke', stufe: 3, familie: 'kette', src: `${TB}, Beispiel`,
    title: 'Kegelrad drehen: Kopfkegelwinkel',
    gen: buch({ m: 2, z1: 30, z2: 120 }, () => { const z1 = rng(16, 30, 1); return { m: pick([1.5, 2, 2.5, 3, 4]), z1, z2: z1 + rng(6, 50, 2) }; }),
    draw: (p) => B.kegelrad({ info: info(p) }),
    text: (p) => `Du drehst den Rohling für Kegelrad 1 (z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m = ' + mm(p.m))}, Achsenwinkel Σ = 90°). Die Zähne werden erst danach hergestellt. Darum brauchst du den Kopfkegelwinkel γ_1. Berechne a) δ_1, b) γ_1, c) den Teilkegelwinkel δ_2 vom Gegenrad.`,
    asks: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        { k: 'a) δ_1', unit: '°', v: r.delta, d: 2, tol: 0.005 },
        { k: 'b) γ_1', unit: '°', v: r.gamma, d: 2, tol: 0.005 },
        { k: 'c) δ_2', unit: '°', v: 90 - r.delta, d: 2, tol: 0.005 },
      ];
    },
    fehler: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        { ask: 1, v: r.delta, msg: 'Das ist der Teilkegelwinkel. Der Rohling geht aber bis zum Zahnkopf, γ_1 ist etwas grösser.' },
        { ask: 1, v: Math.atan(r.zaehler / p.z2) / G, msg: 'Auch unten fehlt ein Teil: z_2 − 2 · sin δ_1.' },
        { ask: 1, v: Math.atan(r.zaehler / (p.z2 + 2 * Math.sin(r.delta * G))) / G, msg: 'Unten steht ein Minus: z_2 − 2 · sin δ_1. Der Zahnkopf liegt näher bei der Kegelspitze.' },
        { ask: 2, v: r.delta, msg: 'Das ist δ_1. Beide Winkel zusammen geben Σ = 90°.' },
      ];
    },
    tipps: () => ['Zuerst δ_1: tan δ_1 = z_1 : z_2.', 'tan γ_1 = (z_1 + 2 · cos δ_1) : (z_2 − 2 · sin δ_1)', 'Rechne oben und unten getrennt aus. Den Modul brauchst du nicht, er kürzt sich weg.'],
    loesung: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        `Formeln: ${eq('tan δ_1 = z_1 : z_2')}, ${eq('tan γ_1 = (z_1 + 2 · cos δ_1) : (z_2 − 2 · sin δ_1)')}, ${eq('Σ = δ_1 + δ_2')}`,
        `a) ${eq('tan δ_1 = ' + p.z1 + ' : ' + p.z2 + ' = ' + fmt(p.z1 / p.z2, 4))}, also ${eq('δ_1 = ' + gr(r.delta))}`,
        `b) oben: ${eq(p.z1 + ' + 2 · cos ' + gr(r.delta) + ' = ' + fmt(r.zaehler, 3))}, unten: ${eq(p.z2 + ' − 2 · sin ' + gr(r.delta) + ' = ' + fmt(r.nenner, 3))}`,
        `${eq('tan γ_1 = ' + fmt(r.zaehler, 3) + ' : ' + fmt(r.nenner, 3) + ' = ' + fmt(r.zaehler / r.nenner, 4))}, also ${eq('γ_1 = ' + gr(r.gamma))}`,
        `c) ${eq('δ_2 = 90° − ' + gr(r.delta) + ' = ' + gr(90 - r.delta))}`,
        'Kontrolle: γ_1 ist immer etwas grösser als δ_1, weil der Zahnkopf über den Teilkegel hinausragt.',
      ];
    },
  }),

  task({
    id: 'z49', karte: 'kegelschnecke', stufe: 2, familie: 'rechnen', src: TB,
    title: 'Schnecke: Axialteilung und Steigungshöhe',
    gen: buch({ m: 2.5, d1: 40, z1: 2, z2: 40 }, () => { const [m, d1] = pick(SCHNECKE); return { m, d1, z1: rng(1, 4, 1), z2: rng(30, 60, 2) }; }),
    draw: (p) => B.schnecke({ z1: p.z1, info: `m = ${fmt(p.m)} mm,  z_1 = ${p.z1}` }),
    text: (p) => `Eine Schnecke hat die Gangzahl z_1 = ${p.z1}, den Modul ${l('m = ' + mm(p.m))} und den Teilkreisdurchmesser ${l('d_1 = ' + mm(p.d1))}. Berechne a) die Axialteilung p_x, b) die Steigungshöhe p_z, c) den Kopfkreisdurchmesser d_a1. d) Das Schneckenrad hat ${p.z2} Zähne. Um wie viele Zähne dreht es bei einer Umdrehung der Schnecke weiter?`,
    asks: (p) => {
      const r = schneckentrieb(p.m, p.z1, p.d1, p.z2);
      return [
        { k: 'a) p_x', unit: 'mm', v: r.px, d: 2, tol: FEIN },
        { k: 'b) p_z', unit: 'mm', v: r.pz, d: 2, tol: FEIN },
        { k: 'c) d_a1', unit: 'mm', v: r.da1, d: 2, tol: FEIN },
        { k: 'd) Zähne', unit: '', v: p.z1, exakt: true },
      ];
    },
    fehler: (p) => {
      const r = schneckentrieb(p.m, p.z1, p.d1, p.z2);
      return [
        { ask: 1, v: r.px, msg: 'Das ist die Teilung von Zahn zu Zahn. Bei einer Umdrehung rückt ein Gang um z_1 Teilungen vor: p_z = p_x · z_1.' },
        { ask: 2, v: p.d1 + p.m, msg: 'Der Zahnkopf steht auf beiden Seiten vor: d_a1 = d_1 + 2 · m.' },
        { ask: 2, v: p.m * (p.z1 + 2), msg: 'Bei der Schnecke gilt d = m · z nicht. d_1 ist ein gegebenes Nennmass.' },
      ];
    },
    tipps: () => ['z_1 ist bei der Schnecke die Anzahl Gänge.', 'p_x = π · m, p_z = p_x · z_1', 'd_a1 = d_1 + 2 · m. Das Nennmass d_1 ist gegeben.'],
    loesung: (p) => {
      const r = schneckentrieb(p.m, p.z1, p.d1, p.z2);
      return [
        `Formeln: ${eq(l('p_x') + ' = π · m')}, ${eq(l('p_z') + ' = p_x · z_1')}, ${eq(l('d_a1') + ' = d_1 + 2 · m')}`,
        `a) ${eq(l('p_x') + ' = π · ' + fmt(p.m) + ' mm = ' + mm(r.px))}`,
        `b) ${eq(l('p_z') + ' = π · ' + fmt(p.m) + ' mm · ' + p.z1 + ' = ' + mm(r.pz))}`,
        `c) ${eq(l('d_a1') + ' = ' + mm(p.d1) + ' + 2 · ' + fmt(p.m) + ' mm = ' + mm(r.da1))}`,
        `d) Bei einer Umdrehung schiebt die Schnecke das Rad um p_z weiter. Das sind z_1 = ${p.z1} ${p.z1 === 1 ? 'Zahn' : 'Zähne'}.`,
      ];
    },
  }),

  task({
    id: 'z50', karte: 'kegelschnecke', stufe: 2, familie: 'rechnen', src: `${TB}, Beispiel`,
    title: 'Schneckenrad: alle Durchmesser und Achsabstand',
    gen: buch({ m: 2.5, d1: 40, z1: 2, z2: 40 }, () => { const [m, d1] = pick(SCHNECKE); return { m, d1, z1: rng(1, 4, 1), z2: rng(28, 60, 1) }; }),
    draw: (p) => B.schneckenrad({ info: `m = ${fmt(p.m)} mm,  d_1 = ${p.d1} mm,  z_2 = ${p.z2}` }),
    text: (p) => `Ein Schneckentrieb hat den Modul ${l('m = ' + mm(p.m))}. Schnecke: ${l('d_1 = ' + mm(p.d1))}, z_1 = ${p.z1}. Schneckenrad: z_2 = ${p.z2}. Berechne a) d_2, b) d_a2, c) den Aussendurchmesser d_A (Richtwert), d) den Kopfkehlhalbmesser r_k, e) den Achsabstand a.`,
    asks: (p) => {
      const r = schneckentrieb(p.m, p.z1, p.d1, p.z2);
      return [
        { k: 'a) d_2', unit: 'mm', v: r.d2, d: 2, tol: FEIN },
        { k: 'b) d_a2', unit: 'mm', v: r.da2, d: 2, tol: FEIN },
        { k: 'c) d_A', unit: 'mm', v: r.dA, d: 2, tol: FEIN },
        { k: 'd) r_k', unit: 'mm', v: r.rk, d: 2, tol: FEIN },
        { k: 'e) a', unit: 'mm', v: r.a, d: 2, tol: FEIN },
      ];
    },
    fehler: (p) => {
      const r = schneckentrieb(p.m, p.z1, p.d1, p.z2);
      return [
        { ask: 0, v: p.m * p.z1, msg: 'z_1 ist die Gangzahl der Schnecke. Für das Rad brauchst du z_2.' },
        { ask: 2, v: r.da2 + 2 * p.m, msg: 'Beim Aussendurchmesser kommt nur einmal m dazu: d_A ≈ d_a2 + m.' },
        { ask: 2, v: r.da2, msg: 'd_a2 gilt in der Mitte der Kehle. Aussen ist das Rad etwas grösser: d_A ≈ d_a2 + m.' },
        { ask: 3, v: p.d1 - p.m, msg: 'r_k ist ein Halbmesser. Nimm die Hälfte von d_1: r_k = d_1 : 2 − m.' },
        { ask: 3, v: p.d1 / 2 + p.m, msg: 'Das ist der Kopfradius der Schnecke. Der Zahnkopf vom Rad reicht tiefer in die Schnecke: r_k = d_1 : 2 − m.' },
        { ask: 4, v: p.d1 + r.d2, msg: 'Der Achsabstand ist die Hälfte: a = (d_1 + d_2) : 2.' },
      ];
    },
    tipps: () => ['Das Rad rechnest du wie ein Stirnrad: d_2 = m · z_2, d_a2 = d_2 + 2 · m.', 'd_A ≈ d_a2 + m. Die Kehle: r_k = d_1 : 2 − m.', 'a = (d_1 + d_2) : 2'],
    loesung: (p) => {
      const r = schneckentrieb(p.m, p.z1, p.d1, p.z2);
      return [
        `Formeln: ${eq(l('d_2') + ' = m · z_2')}, ${eq(l('d_a2') + ' = d_2 + 2 · m')}, ${eq(l('d_A') + ' ≈ d_a2 + m')}, ${eq(l('r_k') + ' = d_1 : 2 − m')}, ${eq(l('a') + ' = (d_1 + d_2) : 2')}`,
        `a) ${eq(l('d_2') + ' = ' + fmt(p.m) + ' mm · ' + p.z2 + ' = ' + mm(r.d2))}`,
        `b) ${eq(l('d_a2') + ' = ' + mm(r.d2) + ' + 2 · ' + fmt(p.m) + ' mm = ' + mm(r.da2))}`,
        `c) ${eq(l('d_A') + ' ≈ ' + mm(r.da2) + ' + ' + fmt(p.m) + ' mm = ' + mm(r.dA))}`,
        `d) ${eq(l('r_k') + ' = ' + mm(p.d1) + ' : 2 − ' + fmt(p.m) + ' mm = ' + mm(r.rk))}`,
        `e) ${eq(l('a') + ' = (' + mm(p.d1) + ' + ' + mm(r.d2) + ') : 2 = ' + mm(r.a))}`,
        'Die Gangzahl z_1 brauchst du hier nicht. Sie bestimmt die Übersetzung i = z_2 : z_1.',
      ];
    },
  }),

  task({
    id: 'z51', karte: 'kegelschnecke', stufe: 3, familie: 'umgekehrt', src: `Kreativ · Umgekehrt, Formeln: ${TB}`,
    title: 'Schnecke passend zum Achsabstand',
    gen: () => { const [m, d1] = pick(SCHNECKE), z2 = rng(30, 60, 2); return { m, d1, z2, a: (d1 + m * z2) / 2 }; },
    draw: (p) => B.schneckenrad({ info: `m = ${fmt(p.m)} mm,  z_2 = ${p.z2}`, m: { a: `a = ${fmt(p.a)}`, d1: 'd_1 = ?', rk: 'r_k = ?' } }),
    text: (p) => `Ein Getriebegehäuse hat den festen Achsabstand ${l('a = ' + mm(p.a))}. Das Schneckenrad hat z_2 = ${p.z2} Zähne und den Modul ${l('m = ' + mm(p.m))}. Die Schnecke fehlt. Berechne a) d_2 vom Rad, b) d_1 der Schnecke, c) d_a1 der Schnecke, d) den Kopfkehlhalbmesser r_k am Rad.`,
    asks: (p) => {
      const r = schneckentrieb(p.m, 1, p.d1, p.z2);
      return [
        { k: 'a) d_2', unit: 'mm', v: r.d2, d: 2, tol: FEIN },
        { k: 'b) d_1', unit: 'mm', v: p.d1, d: 2, tol: FEIN },
        { k: 'c) d_a1', unit: 'mm', v: r.da1, d: 2, tol: FEIN },
        { k: 'd) r_k', unit: 'mm', v: r.rk, d: 2, tol: FEIN },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: p.a - (p.m * p.z2) / 2, msg: 'Das ist erst der Halbmesser der Schnecke. Verdopple ihn: d_1 = 2 · a − d_2.' },
      { ask: 2, v: p.d1 + p.m, msg: 'Der Zahnkopf steht auf beiden Seiten vor: d_a1 = d_1 + 2 · m.' },
      { ask: 3, v: p.d1 / 2 + p.m, msg: 'Der Zahnkopf vom Rad reicht in die Schnecke hinein: r_k = d_1 : 2 − m.' },
    ],
    tipps: () => ['Beginne beim Rad: d_2 = m · z_2.', 'a = (d_1 + d_2) : 2, umgestellt: d_1 = 2 · a − d_2.', 'd_a1 = d_1 + 2 · m, r_k = d_1 : 2 − m'],
    loesung: (p) => {
      const r = schneckentrieb(p.m, 1, p.d1, p.z2);
      return [
        `Formeln: ${eq(l('d_2') + ' = m · z_2')}, ${eq(l('d_1') + ' = 2 · a − d_2')}, ${eq(l('d_a1') + ' = d_1 + 2 · m')}, ${eq(l('r_k') + ' = d_1 : 2 − m')}`,
        `a) ${eq(l('d_2') + ' = ' + fmt(p.m) + ' mm · ' + p.z2 + ' = ' + mm(r.d2))}`,
        `b) ${eq(l('d_1') + ' = 2 · ' + mm(p.a) + ' − ' + mm(r.d2) + ' = ' + mm(p.d1))}`,
        `c) ${eq(l('d_a1') + ' = ' + mm(p.d1) + ' + 2 · ' + fmt(p.m) + ' mm = ' + mm(r.da1))}`,
        `d) ${eq(l('r_k') + ' = ' + mm(p.d1) + ' : 2 − ' + fmt(p.m) + ' mm = ' + mm(r.rk))}`,
        'Die Gangzahl der alten Schnecke folgt erst aus der Übersetzung: z_1 = z_2 : i.',
      ];
    },
  }),

  task({
    id: 'z52', karte: 'kegelschnecke', stufe: 2, familie: 'fehler', src: `Kreativ · Fehler finden, Formeln: ${TB}`,
    title: 'Fehler finden: Rechnung zum Kegelrad',
    gen: () => { const z1 = rng(18, 30, 1); return { m: pick([2, 2.5, 3, 4]), z1, z2: z1 + rng(2, 20, 2), o: ord(3) }; },
    draw: (p) => B.kegelrad({ info: info(p) }),
    text: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return `Ein Lernender rechnet das Kegelrad 1 (z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m = ' + mm(p.m))}, Σ = 90°):<br>Zeile 1: ${eq('d_1 = m · z_1 = ' + mm(r.d))}<br>Zeile 2: ${eq('tan δ_1 = z_1 : z_2, δ_1 = ' + gr(r.delta))}<br>Zeile 3: ${eq('d_a1 = d_1 + 2 · m = ' + mm(r.d + 2 * p.m))}<br>a) Was ist falsch? b) Wie gross ist d_a1 richtig? c) Um wie viel wäre der Durchmesser zu gross?`;
    },
    asks: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        W('a) Fehler', p.o[0], 'Zeile 3: Beim Zahnkopf fehlt der Faktor cos δ_1.', [
          ['Zeile 1: Beim Teilkreis fehlt der Faktor cos δ_1.', 'Der Teilkreis gilt an der Aussenkante. Dort ist d = m · z wie beim Stirnrad.'],
          ['Zeile 2: Es müsste z_2 : z_1 heissen, nicht z_1 : z_2.', 'z_2 : z_1 gibt den Teilkegelwinkel δ_2 vom Gegenrad.'],
        ]),
        { k: 'b) d_a1', unit: 'mm', v: r.da, d: 2, tol: 0.001 },
        { k: 'c) zu gross um', unit: 'mm', v: r.d + 2 * p.m - r.da, d: 2, tol: 0.03 },
      ];
    },
    fehler: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        { ask: 1, v: r.d + 2 * p.m, msg: 'Das ist der Wert aus Zeile 3. Der Zahnkopf steht schräg: d_a = d + 2 · m · cos δ.' },
        { ask: 1, v: r.d + p.m * Math.cos(r.delta * G), msg: 'Der Zahnkopf steht auf beiden Seiten vor. Darum 2 · m · cos δ.' },
      ];
    },
    tipps: () => ['Schau im Bild auf den Zahnkopf: Steht er senkrecht zur Achse oder schräg?', 'Nur ein Teil der Zahnkopfhöhe vergrössert den Durchmesser.', 'd_a = d + 2 · m · cos δ'],
    loesung: (p) => {
      const r = kegelrad(p.m, p.z1, p.z2);
      return [
        'a) Zeile 3 ist falsch. Der Zahnkopf steht senkrecht auf dem Teilkegel, also schräg zur Achse.',
        `Formel: ${eq(l('d_a1') + ' = d_1 + 2 · m · cos δ_1')}`,
        `b) ${eq(l('d_a1') + ' = ' + mm(r.d) + ' + 2 · ' + fmt(p.m) + ' mm · cos ' + gr(r.delta) + ' = ' + mm(r.da))}`,
        `c) ${eq(mm(r.d + 2 * p.m) + ' − ' + mm(r.da) + ' = ' + mm(r.d + 2 * p.m - r.da))}`,
      ];
    },
  }),
]);
