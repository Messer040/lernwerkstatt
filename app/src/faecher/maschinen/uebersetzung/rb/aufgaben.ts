// P40 Abgleich mit Rechenbuch Metall S. 176–180, 271, 276 und Tabellenbuch S. 269.
// Buch-Schreibweise: Antriebsformel n_1 · z_1 = n_2 · z_2, Gesamtübersetzung i = n_a : n_e = i_1 · i_2 (im Tool auch i_ges),
// Zahnstangenweg s = z · p · α : 360°, Vorschubgeschwindigkeit v_f = π · d · n.
import { task, type Begriff, type ChoiceAsk, type Task } from '../../../../core/types';
import { eq, l, v } from '../../../../core/text';
import { fmt, mischen as gemischt, pick, rng } from '../../../../core/zahl';
import { buch } from '../../../werkstoff/daten';
import * as U from '../bilder';
import { bloecke } from '../../zahnrad/rb/bilder';
import * as B from './bilder';
import { ohneTreffer } from '../../zahnrad/aufgaben';

const PI = Math.PI;
const RB = (s: string) => 'Rechenbuch Metall S. ' + s;
const rpm = (x: number, d?: number) => fmt(x, d) + ' /min';
const mm = (x: number, d = 2) => fmt(x, d) + ' mm';

/** Zahnstangentrieb (RB S. 177): Weg für den Drehwinkel α und Vorschubgeschwindigkeit. */
export const zsWeg = (z: number, m: number, al: number) => (z * PI * m * al) / 360;
export const zsVf = (z: number, m: number, n: number) => PI * m * z * n;
/** Wechselräder Tischantrieb RB S. 180 Nr. 1 */
export const PAARE: [number, number][] = [[26, 130], [40, 120], [44, 110], [52, 104]];

function auswahl(k: string, opts: string[], why: (string | undefined)[]): ChoiceAsk {
  const idx = gemischt(opts.map((_, i) => i));
  return { kind: 'choice', k, opts: idx.map((i) => opts[i]), a: idx.indexOf(0), why: idx.map((i) => why[i]) };
}

const LISTE: Task[] = [
  task({
    id: 'u42', karte: 'einstufig', stufe: 2, familie: 'umgekehrt', src: 'Tabellenbuch Metall S. 269, Beispiel',
    title: 'Antriebsformel: ins Schnelle übersetzt',
    gen: buch({ i: 0.4, n1: 180, z2: 24 }, () => {
      const [z1, z2] = pick([[60, 24], [50, 20], [45, 18], [80, 32], [64, 16], [75, 30], [36, 48], [40, 50]] as [number, number][]);
      return { i: z2 / z1, n1: pick([120, 180, 240, 300, 450]), z2 };
    }),
    draw: (p) => U.reihe({ zs: [Math.round(p.z2 / p.i), p.z2], cw: true, oben: ['z_1 = ?', `z_2 = ${p.z2}`], unten: [`n_1 = ${p.n1}/min`, 'n_2 = ?'] }),
    text: (p) => `Ein Zahnradtrieb hat das Übersetzungsverhältnis i = ${fmt(p.i, 3)}. Das treibende Rad dreht mit ${v('n_1 = ' + rpm(p.n1))}, das getriebene Rad hat z_2 = ${p.z2} Zähne. Berechne a) die Drehzahl n_2, b) die Zähnezahl z_1.`,
    asks: (p) => [
      { k: 'a) n_2', unit: '1/min', v: p.n1 / p.i },
      { k: 'b) z_1', unit: '', v: Math.round(p.z2 / p.i), exakt: true },
    ],
    fehler: (p) => [
      { ask: 0, v: p.n1 * p.i, msg: 'i = n_1 : n_2, also n_2 = n_1 : i. Bei i < 1 dreht das getriebene Rad schneller.' },
      { ask: 1, v: Math.round(p.z2 * p.i), msg: 'i = z_2 : z_1, also z_1 = z_2 : i.' },
    ],
    tipps: () => ['i < 1 heisst: Übersetzung ins Schnelle.', 'i = n_1 : n_2 = z_2 : z_1', 'n_2 = n_1 : i, z_1 = z_2 : i. Kontrolle mit n_1 · z_1 = n_2 · z_2.'],
    loesung: (p) => {
      const n2 = p.n1 / p.i, z1 = Math.round(p.z2 / p.i);
      return [
        `Gegeben: i = ${fmt(p.i, 3)}, n_1 = ${rpm(p.n1)}, z_2 = ${p.z2}. Gesucht: n_2, z_1.`,
        `Formel: ${eq('i = ' + v('n_1 : n_2') + ' = z_2 : z_1')}`,
        `a) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + fmt(p.n1) + ' : ' + fmt(p.i, 3) + ' = ' + v(rpm(n2)))}`,
        `b) ${eq('z_1 = z_2 : i = ' + p.z2 + ' : ' + fmt(p.i, 3) + ' = ' + z1)}`,
        `Kontrolle mit der Antriebsformel: ${eq(v('n_1') + ' · z_1 = ' + fmt(p.n1) + ' · ' + z1 + ' = ' + fmt(p.n1 * z1) + ' = ' + fmt(n2) + ' · ' + p.z2 + ' = ' + v('n_2') + ' · z_2')}`,
      ];
    },
  }),

  task({
    id: 'u43', karte: 'andere', stufe: 2, familie: 'rechnen', src: RB('177, Beispiel Zahnstangentrieb'),
    title: 'Zahnstange: Hub bei einem Drehwinkel',
    gen: buch({ z: 48, m: 4, n: 15, al: 35 }, () => ({ z: rng(16, 50, 1), m: pick([1.5, 2, 2.5, 3, 4]), n: pick([10, 15, 20, 25, 30, 40]), al: pick([30, 35, 45, 60, 90, 120, 180]) })),
    draw: (p) => B.zahnstange({ z: p.z, al: p.al, m: `m = ${fmt(p.m)} mm`, n: `n = ${p.n}/min`, s: 's = ?', al_t: `α = ${p.al}°`, vf: 'v_f = ?' }),
    text: (p) => `Ein Zahnrad mit z = ${p.z} Zähnen und ${l('m = ' + mm(p.m, 1))} treibt mit ${v('n = ' + rpm(p.n))} eine Zahnstange an. Berechne a) den Teilkreisdurchmesser d, b) die Teilung p, c) den Hub s der Zahnstange, wenn sich das Rad um α = ${p.al}° dreht, d) die Vorschubgeschwindigkeit v_f in mm/min.`,
    asks: (p) => [
      { k: 'a) d', unit: 'mm', v: p.m * p.z },
      { k: 'b) p', unit: 'mm', v: PI * p.m },
      { k: 'c) s', unit: 'mm', v: zsWeg(p.z, p.m, p.al) },
      { k: 'd) v_f', unit: 'mm/min', v: zsVf(p.z, p.m, p.n) },
    ],
    fehler: (p) => [
      { ask: 2, v: p.z * PI * p.m, msg: 'Das ist der Weg für eine ganze Umdrehung. Für α nur den Anteil α : 360° nehmen.' },
      { ask: 2, v: (p.m * p.z * p.al) / 360, msg: 'Der Weg ist ein Stück Umfang: π · d · α : 360°. Das π fehlt.' },
      { ask: 3, v: p.m * p.z * p.n, msg: 'v_f = π · d · n. Das π fehlt.' },
    ],
    tipps: () => ['Eine volle Umdrehung schiebt die Zahnstange um den Umfang des Teilkreises: s = z · p = π · d.', 'Für einen Teil der Umdrehung: s = z · p · α : 360°.', 'v_f = π · d · n = z · p · n'],
    loesung: (p) => {
      const d = p.m * p.z, pp = PI * p.m;
      return [
        `Formel: ${eq(l('s') + ' = z · ' + l('p') + ' · α : 360°')}, ${eq(v('v_f') + ' = π · ' + l('d') + ' · ' + v('n'))}`,
        `a) ${eq(l('d') + ' = m · z = ' + fmt(p.m) + ' mm · ' + p.z + ' = ' + mm(d))}`,
        `b) ${eq(l('p') + ' = π · m = π · ' + fmt(p.m) + ' mm = ' + mm(pp))}`,
        `c) ${eq(l('s') + ' = ' + p.z + ' · ' + fmt(pp, 2) + ' mm · ' + p.al + '° : 360° = ' + mm(zsWeg(p.z, p.m, p.al)))}`,
        `d) ${eq(v('v_f') + ' = π · ' + fmt(d) + ' mm · ' + p.n + ' /min = ' + v(fmt(zsVf(p.z, p.m, p.n), 1) + ' mm/min'))} ≈ ${fmt(zsVf(p.z, p.m, p.n) / 1000, 2)} m/min`,
      ];
    },
  }),

  task({
    id: 'u44', karte: 'andere', stufe: 3, familie: 'umgekehrt', src: RB('178, Aufgabe 4'),
    title: 'Bohrspindel: vom Vorschub zum Drehwinkel',
    gen: buch({ vf: 162, z: 18, m: 4, t: 0.6 }, () => ({ vf: pick([90, 120, 150, 162, 180, 240]), z: pick([14, 16, 18, 20, 24]), m: pick([2, 2.5, 3, 4]), t: pick([0.4, 0.5, 0.6, 0.8]) })),
    draw: (p) => B.zahnstange({ z: p.z, al: Math.min(300, ((p.vf * p.t) / (PI * p.m * p.z)) * 360), m: `m = ${fmt(p.m)} mm`, s: 's = ?', al_t: 'α = ?', vf: `v_f = ${p.vf} mm/min` }),
    text: (p) => `Die Pinole einer Bohrspindel (Zahnstange) soll mit ${v('v_f = ' + p.vf + ' mm/min')} vorschieben. Das Antriebsritzel hat z = ${p.z} Zähne und ${l('m = ' + mm(p.m, 1))}. Berechne a) den Teilkreisdurchmesser d, b) die Drehzahl n des Ritzels, c) den Vorschubweg s in ${fmt(p.t)} min, d) den Drehwinkel α des Ritzels für diesen Weg.`,
    asks: (p) => {
      const d = p.m * p.z, s = p.vf * p.t;
      return [
        { k: 'a) d', unit: 'mm', v: d },
        { k: 'b) n', unit: '1/min', v: p.vf / (PI * d), d: 3 },
        { k: 'c) s', unit: 'mm', v: s },
        { k: 'd) α', unit: '°', v: (s / (PI * d)) * 360, d: 1 },
      ];
    },
    fehler: (p) => {
      const d = p.m * p.z;
      return [
        { ask: 1, v: p.vf / d, msg: 'v_f = π · d · n. Beim Umstellen durch π · d teilen, nicht nur durch d.' },
        { ask: 3, v: ((p.vf * p.t) / (PI * d)), msg: 'Das ist die Anzahl Umdrehungen. Mal 360° gibt den Winkel.' },
      ];
    },
    tipps: () => ['Vorschub der Zahnstange = Umfangsgeschwindigkeit am Teilkreis.', 'n = v_f : (π · d), s = v_f · t', 'α = s : (π · d) · 360°'],
    loesung: (p) => {
      const d = p.m * p.z, n = p.vf / (PI * d), s = p.vf * p.t;
      return [
        `Formel: ${eq(v('v_f') + ' = π · ' + l('d') + ' · ' + v('n'))}, umgestellt ${eq(v('n') + ' = ' + v('v_f') + ' : (π · ' + l('d') + ')')}`,
        `a) ${eq(l('d') + ' = ' + fmt(p.m) + ' mm · ' + p.z + ' = ' + mm(d))}`,
        `b) ${eq(v('n') + ' = ' + p.vf + ' mm/min : (π · ' + fmt(d) + ' mm) = ' + v(rpm(n, 3)))}`,
        `c) ${eq(l('s') + ' = ' + v('v_f') + ' · t = ' + p.vf + ' mm/min · ' + fmt(p.t) + ' min = ' + mm(s, 1))}`,
        `d) ${eq('α = ' + l('s') + ' : (π · ' + l('d') + ') · 360° = ' + fmt(s, 1) + ' : ' + fmt(PI * d, 2) + ' · 360° = ' + fmt((s / (PI * d)) * 360, 1) + '°')}`,
      ];
    },
  }),

  task({
    id: 'u45', karte: 'mehrstufig', stufe: 2, familie: 'rechnen', src: RB('179, 1. Beispiel'),
    title: 'Doppelte Übersetzung: n_a und n_e',
    gen: buch({ na: 630, z1: 50, z2: 75, z3: 35, z4: 105 }, () => {
      const [z1, z2] = pick([[40, 60], [50, 75], [20, 50], [24, 60], [30, 45]] as [number, number][]);
      const z3 = pick([18, 20, 24, 25, 30, 35]), i2 = pick([2, 2.5, 3, 4]);
      return { na: pick([630, 900, 1400, 2800]), z1, z2, z3, z4: z3 * i2 };
    }),
    draw: (p) => U.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_a = ' + rpm(p.na), ab: 'n_e = ?' }),
    text: (p) => `Zahnradtrieb mit doppelter Übersetzung: ${v('n_a = ' + rpm(p.na))}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}. Berechne a) i_1, b) i_2, c) das Gesamtübersetzungsverhältnis i, d) die Enddrehzahl n_e.`,
    asks: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3;
      return [
        { k: 'a) i_1', unit: '', v: i1 },
        { k: 'b) i_2', unit: '', v: i2 },
        { k: 'c) i', unit: '', v: i1 * i2 },
        { k: 'd) n_e', unit: '1/min', v: p.na / (i1 * i2) },
      ];
    },
    fehler: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3;
      return [
        { ask: 2, v: i1 + i2, msg: 'Einzelübersetzungen werden multipliziert: i = i_1 · i_2.' },
        { ask: 3, v: p.na * i1 * i2, msg: 'i = n_a : n_e, also n_e = n_a : i.' },
      ].filter((f) => f.ask !== 2 || Math.abs(f.v - i1 * i2) > 0.05 * i1 * i2); // 1,5 + 3 = 1,5 · 3 (Buchbeispiel)
    },
    tipps: () => ['Buch: n_a = Anfangsdrehzahl, n_e = Enddrehzahl, i = Gesamtübersetzungsverhältnis (im Tool auch i_ges).', 'i_1 = z_2 : z_1, i_2 = z_4 : z_3, i = i_1 · i_2', 'n_e = n_a : i oder direkt n_e = n_a · z_1 · z_3 : (z_2 · z_4)'],
    loesung: (p) => {
      const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3, i = i1 * i2;
      return [
        `Formel: ${eq('i = i_1 · i_2 = ' + v('n_a : n_e'))}`,
        `a) ${eq('i_1 = z_2 : z_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(i1, 3))}`,
        `b) ${eq('i_2 = z_4 : z_3 = ' + p.z4 + ' : ' + p.z3 + ' = ' + fmt(i2, 3))}`,
        `c) ${eq('i = ' + fmt(i1, 3) + ' · ' + fmt(i2, 3) + ' = ' + fmt(i, 3))}`,
        `d) ${eq(v('n_e') + ' = ' + v('n_a') + ' : i = ' + fmt(p.na) + ' : ' + fmt(i, 3) + ' = ' + v(rpm(p.na / i)))}`,
        `Oder in einem Schritt: ${eq(v('n_e') + ' = ' + v('n_a') + ' · z_1 · z_3 : (z_2 · z_4)')}.`,
      ];
    },
  }),

  task({
    id: 'u46', karte: 'mehrstufig', stufe: 2, familie: 'kette', src: RB('180, Aufgabe 1'),
    title: 'Tischantrieb mit Wechselrädern',
    gen: buch({ n1: 6000, k: 0 }, () => ({ n1: pick([3000, 4500, 6000]), k: rng(0, 3, 1) })),
    draw: (p) => U.schema({ stufen: [PAARE[p.k], [34, 136]], an: 'n_1 = ' + rpm(p.n1), ab: 'n_e = ?' }),
    text: (p) => `Ein Motor mit ${v('n_1 = ' + rpm(p.n1))} treibt über zwei Stufen einen Maschinentisch. Das erste Paar z_1/z_2 ist austauschbar: 26/130, 40/120, 44/110 oder 52/104. Die zweite Stufe z_3 = 34, z_4 = 136 bleibt gleich. Eingebaut ist das Paar ${PAARE[p.k][0]}/${PAARE[p.k][1]}. Berechne a) i_1, b) i_2, c) i, d) die Tischdrehzahl n_e. e) Welches Paar gibt die grösste Tischdrehzahl?`,
    asks: (p) => {
      const [a, b] = PAARE[p.k], i1 = b / a, i = i1 * 4;
      return [
        { k: 'a) i_1', unit: '', v: i1 },
        { k: 'b) i_2', unit: '', v: 4 },
        { k: 'c) i', unit: '', v: i },
        { k: 'd) n_e', unit: '1/min', v: p.n1 / i },
        auswahl('e) Grösste Drehzahl mit', ['52/104', '26/130', '40/120', '44/110'], [undefined,
          '26/130 hat i_1 = 5, die grösste Übersetzung ins Langsame: kleinste Drehzahl.',
          '40/120 hat i_1 = 3. 52/104 hat nur i_1 = 2.',
          '44/110 hat i_1 = 2,5. 52/104 hat nur i_1 = 2.']),
      ];
    },
    fehler: (p) => {
      const [a, b] = PAARE[p.k], i1 = b / a;
      return [
        { ask: 2, v: i1 + 4, msg: 'Stufen hintereinander: i = i_1 · i_2.' },
        { ask: 3, v: p.n1 / i1, msg: 'Das ist erst die Zwischenwelle. Teile noch durch i_2 = 4.' },
      ];
    },
    tipps: () => ['Jede Stufe hat ihre eigene Übersetzung.', 'i_1 = z_2 : z_1, i_2 = 136 : 34 = 4, i = i_1 · i_2', 'n_e = n_1 : i. Kleinstes i gibt die grösste Drehzahl.'],
    loesung: (p) => {
      const [a, b] = PAARE[p.k], i1 = b / a, i = i1 * 4;
      return [
        `Formel: ${eq('i = i_1 · i_2')}, ${eq(v('n_e') + ' = ' + v('n_1') + ' : i')}`,
        `a) ${eq('i_1 = ' + b + ' : ' + a + ' = ' + fmt(i1))}`,
        `b) ${eq('i_2 = 136 : 34 = 4')}`,
        `c) ${eq('i = ' + fmt(i1) + ' · 4 = ' + fmt(i))}`,
        `d) ${eq(v('n_e') + ' = ' + fmt(p.n1) + ' : ' + fmt(i) + ' = ' + v(rpm(p.n1 / i)))}`,
        `e) Alle vier: i = 20, 12, 10, 8 → n_e = ${PAARE.map(([x, y]) => fmt(p.n1 / ((y / x) * 4))).join(', ')} /min. Am schnellsten mit 52/104.`,
      ];
    },
  }),

  task({
    id: 'u47', karte: 'mehrstufig', stufe: 3, familie: 'rechnen', src: RB('180, Aufgabe 3'),
    title: 'Stufenloser Riemen und Schaltgetriebe',
    gen: buch({ n1: 1400, ig: 7, ik: 0.7, i1: 1.6, i2: 0.32 }, () => ({ n1: pick([1400, 1450, 2800]), ig: pick([5, 6, 7, 8]), ik: pick([0.5, 0.6, 0.7, 0.8]), i1: pick([1.5, 1.6, 2, 2.5]), i2: pick([0.32, 0.4, 0.5]) })),
    draw: (p) => bloecke({ teile: ['Motor', 'Riemen\nstufenlos', 'Schalt-\ngetriebe', 'Spindel'], unter: ['', `i = ${fmt(p.ik)} … ${fmt(p.ig)}`, `i_1 = ${fmt(p.i1)} / i_2 = ${fmt(p.i2)}`, ''], an: `n_1 = ${p.n1}/min`, ab: 'n = ?' }),
    text: (p) => `Die Spindel einer Ständerbohrmaschine wird über einen stufenlosen Riementrieb und ein Schaltgetriebe angetrieben. Motor ${v('n_1 = ' + rpm(p.n1))}. Riementrieb ins Langsame i_g = ${fmt(p.ig)}, ins Schnelle i_k = ${fmt(p.ik)}. Schaltgetriebe Stufe 1: i_1 = ${fmt(p.i1)}, Stufe 2: i_2 = ${fmt(p.i2)}. Berechne die kleinste und die grösste Spindeldrehzahl a), b) in Stufe 1 und c), d) in Stufe 2.`,
    asks: (p) => [
      { k: 'a) n_min Stufe 1', unit: '1/min', v: p.n1 / (p.ig * p.i1) },
      { k: 'b) n_max Stufe 1', unit: '1/min', v: p.n1 / (p.ik * p.i1) },
      { k: 'c) n_min Stufe 2', unit: '1/min', v: p.n1 / (p.ig * p.i2) },
      { k: 'd) n_max Stufe 2', unit: '1/min', v: p.n1 / (p.ik * p.i2) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.n1 / (p.ik * p.i1), msg: 'Die kleinste Drehzahl kommt mit der grössten Übersetzung ins Langsame: i_g.' },
      { ask: 0, v: (p.n1 * p.i1) / p.ig, msg: 'Beide Übersetzungen teilen die Drehzahl: n = n_1 : (i_g · i_1).' },
      { ask: 1, v: p.n1 / (p.ik + p.i1), msg: 'Stufen werden multipliziert: i = i_k · i_1.' },
    ],
    tipps: () => ['Riemen und Schaltgetriebe sind hintereinander: i = i_Riemen · i_Stufe.', 'n_min mit dem grössten i (i_g), n_max mit dem kleinsten i (i_k).', 'n = n_1 : (i_Riemen · i_Stufe)'],
    loesung: (p) => [
      `Formel: ${eq(v('n') + ' = ' + v('n_1') + ' : (i_Riemen · i_Stufe)')}`,
      `a) ${eq(v('n_min') + ' = ' + p.n1 + ' : (' + fmt(p.ig) + ' · ' + fmt(p.i1) + ') = ' + v(rpm(p.n1 / (p.ig * p.i1))))}`,
      `b) ${eq(v('n_max') + ' = ' + p.n1 + ' : (' + fmt(p.ik) + ' · ' + fmt(p.i1) + ') = ' + v(rpm(p.n1 / (p.ik * p.i1))))}`,
      `c) ${eq(v('n_min') + ' = ' + p.n1 + ' : (' + fmt(p.ig) + ' · ' + fmt(p.i2) + ') = ' + v(rpm(p.n1 / (p.ig * p.i2))))}`,
      `d) ${eq(v('n_max') + ' = ' + p.n1 + ' : (' + fmt(p.ik) + ' · ' + fmt(p.i2) + ') = ' + v(rpm(p.n1 / (p.ik * p.i2))))}`,
      'Stufe 2 hat i < 1 (ins Schnelle): Sie gibt die hohen Drehzahlen.',
    ],
  }),

  task({
    id: 'u48', karte: 'mehrstufig', stufe: 3, familie: 'umgekehrt', src: RB('276, Aufgabe 6'),
    title: 'Kranantrieb: fehlende Zähnezahl z_3',
    gen: buch({ n1: 1420, z1: 17, z2: 71, z3: 16, z4: 72, D: 630, v: 150 }, () => {
      for (;;) {
        const n1 = pick([940, 1420, 1440]), z1 = rng(15, 20, 1), z2 = rng(60, 80, 1), z3 = rng(15, 22, 1), z4 = rng(60, 80, 1), D = pick([400, 500, 630]);
        const vv = Math.round((PI * (D / 1000) * n1) / ((z2 / z1) * (z4 / z3)));
        if (vv >= 40) return { n1, z1, z2, z3, z4, D, v: vv };
      }
    }),
    draw: (p) => U.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], namen: [`z_1 = ${p.z1}`, `z_2 = ${p.z2}`, 'z_3 = ?', `z_4 = ${p.z4}`], an: 'n_1 = ' + rpm(p.n1), trommel: 'ø' + p.D + ' mm' }),
    text: (p) => `Die Laufkatze eines Krans wird von einem Motor mit ${v('n_1 = ' + rpm(p.n1))} über ein zweistufiges Stirnradgetriebe angetrieben (z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ?, z_4 = ${p.z4}). Sie soll mit ${v('v = ' + p.v + ' m/min')} fahren. Laufrad ${l('ø' + p.D + ' mm')}. Berechne a) die Drehzahl n_L des Laufrades, b) die Zähnezahl z_3 (ganze Zahl), c) das Gesamtübersetzungsverhältnis i mit diesem z_3.`,
    asks: (p) => {
      const nL = p.v / (PI * (p.D / 1000));
      return [
        { k: 'a) n_L', unit: '1/min', v: nL },
        { k: 'b) z_3', unit: '', v: p.z3, exakt: true },
        { k: 'c) i', unit: '', v: (p.z2 / p.z1) * (p.z4 / p.z3) },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.v / (PI * p.D), msg: 'Durchmesser in m einsetzen: 630 mm = 0,63 m.' },
      { ask: 0, v: p.v / (p.D / 1000), msg: 'v = π · d · n. Das π fehlt.' },
    ],
    tipps: () => ['Rückwärts rechnen: zuerst die Drehzahl am Laufrad aus v = π · d · n.', 'i = n_1 : n_L, i_1 = z_2 : z_1, i_2 = i : i_1', 'z_3 = z_4 : i_2, auf eine ganze Zahl runden.'],
    loesung: (p) => {
      const nL = p.v / (PI * (p.D / 1000)), i = p.n1 / nL, i1 = p.z2 / p.z1, i2 = i / i1;
      return [
        `Formel: ${eq(v('v') + ' = π · ' + l('d') + ' · ' + v('n_L'))}, ${eq('i = ' + v('n_1 : n_L') + ' = i_1 · i_2')}`,
        `a) ${eq(v('n_L') + ' = ' + p.v + ' m/min : (π · ' + fmt(p.D / 1000, 2) + ' m) = ' + v(rpm(nL, 2)))}`,
        `b) ${eq('i = ' + p.n1 + ' : ' + fmt(nL, 2) + ' = ' + fmt(i, 2))}, ${eq('i_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(i1, 3))}, ${eq('i_2 = ' + fmt(i, 2) + ' : ' + fmt(i1, 3) + ' = ' + fmt(i2, 3))}`,
        `${eq('z_3 = z_4 : i_2 = ' + p.z4 + ' : ' + fmt(i2, 3) + ' = ' + fmt(p.z4 / i2, 2))} → z_3 = ${p.z3}`,
        `c) ${eq('i = (' + p.z2 + ' : ' + p.z1 + ') · (' + p.z4 + ' : ' + p.z3 + ') = ' + fmt((p.z2 / p.z1) * (p.z4 / p.z3), 2))}`,
      ];
    },
  }),

  task({
    id: 'u49', karte: 'andere', stufe: 3, familie: 'kette', src: RB('180, Aufgabe 4'),
    title: 'Spindelhubgetriebe: Zahnriemen und Schnecke',
    gen: buch({ na: 750, z1: 32, z2: 50, iS: 8, P: 4 }, () => ({ na: pick([710, 750, 940, 1440]), z1: pick([20, 24, 32]), z2: pick([40, 48, 50, 60]), iS: pick([5, 8, 10, 20]), P: pick([4, 5, 6]) })),
    draw: (p) => bloecke({ teile: ['Motor', 'Zahn-\nriemen', 'Schnecken-\ntrieb', 'Trapez-\nspindel'], unter: ['', `${p.z1} / ${p.z2}`, `i_2 = ${p.iS} : 1`, `Tr 20 × ${p.P}`], an: `n_a = ${p.na}/min`, ab: 'v_f = ?' }),
    text: (p) => `Eine Hubspindel (Tr 20 × ${p.P}, eingängig) wird von einem Motor mit ${v('n_a = ' + rpm(p.na))} über einen Zahnriementrieb (z_1 = ${p.z1}, z_2 = ${p.z2}) und einen Schneckentrieb mit i_2 = ${p.iS} : 1 angetrieben. Die Spindel dreht, die Mutter hebt. Berechne a) das Gesamtübersetzungsverhältnis i, b) die Drehzahl der Trapezspindel, c) die Hubgeschwindigkeit v_f in mm/min.`,
    asks: (p) => {
      const i = (p.z2 / p.z1) * p.iS, n = p.na / i;
      return [
        { k: 'a) i', unit: '', v: i },
        { k: 'b) n_e', unit: '1/min', v: n },
        { k: 'c) v_f', unit: 'mm/min', v: n * p.P },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.z2 / p.z1 + p.iS, msg: 'Zahnriemen und Schnecke hintereinander: i = i_1 · i_2.' },
      { ask: 2, v: (p.na / ((p.z2 / p.z1) * p.iS)) * 20, msg: 'Pro Umdrehung hebt die Mutter um die Steigung P, nicht um den Durchmesser 20 mm.' },
    ],
    tipps: () => ['Beim Zahnriemen zählen die Zähnezahlen der Scheiben, wie beim Zahnrad.', 'i = (z_2 : z_1) · i_2, n_e = n_a : i', 'v_f = n_e · P (Steigung pro Umdrehung).'],
    loesung: (p) => {
      const i1 = p.z2 / p.z1, i = i1 * p.iS, n = p.na / i;
      return [
        `Formel: ${eq('i = i_1 · i_2')}, ${eq(v('n_e') + ' = ' + v('n_a') + ' : i')}, ${eq(v('v_f') + ' = ' + v('n_e') + ' · ' + l('P'))}`,
        `a) ${eq('i_1 = ' + p.z2 + ' : ' + p.z1 + ' = ' + fmt(i1, 4))}, ${eq('i = ' + fmt(i1, 4) + ' · ' + p.iS + ' = ' + fmt(i, 3))}`,
        `b) ${eq(v('n_e') + ' = ' + p.na + ' : ' + fmt(i, 3) + ' = ' + v(rpm(n, 2)))}`,
        `c) ${eq(v('v_f') + ' = ' + fmt(n, 2) + ' /min · ' + p.P + ' mm = ' + v(fmt(n * p.P, 1) + ' mm/min'))}`,
      ];
    },
  }),
];

/** Fehlwerte, die zufällig gleich wie die Lösung sind (z. B. 1,5 + 3 = 1,5 · 3), fallen weg. */
export const AUFGABEN_RB: Task[] = ohneTreffer(LISTE);

/** Karteikarten nach RB S. 176–179 und TB S. 269. */
export const BEGRIFFE_RB: Begriff[] = [
  { frage: 'Wie heisst im Tabellenbuch die Gleichung n_1 · z_1 = n_2 · z_2?', wort: 'Antriebsformel', erkl: 'Drehzahl mal Zähnezahl ist an beiden Rädern gleich. Beim Riemen: n_1 · d_1 = n_2 · d_2.', merk: 'Grosses Rad, kleine Drehzahl.' },
  { frage: 'Wie heisst die Drehzahl am Ende eines mehrstufigen Getriebes im Rechenbuch?', wort: 'Enddrehzahl n_e', erkl: 'i = n_a : n_e. n_a ist die Anfangsdrehzahl am Antrieb.', falle: 'n_e = n_a : i, nicht n_a · i.' },
];
