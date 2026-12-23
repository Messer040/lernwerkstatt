// P40 Abgleich mit Rechenbuch Metall S. 172–175, Tabellenbuch S. 266–267, Fachkunde S. 476–478.
// Neu: Schrägverzahnung (m_n, m_t, p_n, p_t, β), Innenverzahnung, Kopfspiel nach Buch (c = 0,1 … 0,3 · m, häufig 0,167 · m),
// Modul-Scheibenfräser (TB S. 267), Herstellung und Unterschnitt (FK S. 477–478).
import { task, type Begriff, type ChoiceAsk, type Task } from '../../../../core/types';
import { eq, l } from '../../../../core/text';
import { fmt, mischen as gemischt, pick, rng } from '../../../../core/zahl';
import { buch } from '../../../werkstoff/daten';
import { FEIN, ohneTreffer } from '../aufgaben';
import * as Z from '../bilder';
import { hohlrad } from '../mw/bilder';
import { schema } from '../../uebersetzung/bilder';
import * as B from './bilder';

const PI = Math.PI, G = PI / 180;
const RB = (s: string) => 'Rechenbuch Metall S. ' + s;
const TB = (s: string) => 'Tabellenbuch Metall S. ' + s;
const mm = (x: number, d = 2) => fmt(x, d) + ' mm';

/** Stirnmodul m_t = m_n : cos β */
export const mt = (mn: number, beta: number) => mn / Math.cos(beta * G);
/** Masse eines schrägverzahnten Stirnrades (TB S. 267, RB S. 174). cf = Kopfspiel als Faktor von m_n. */
export function schraeg(mn: number, beta: number, z: number, cf: number) {
  const m_t = mt(mn, beta), d = m_t * z, c = cf * mn;
  return { mt: m_t, pt: PI * m_t, pn: PI * mn, d, da: d + 2 * mn, df: d - 2 * (mn + c), h: 2 * mn + c };
}
/** Achsabstand schrägverzahnt: a = m_t · (z_1 + z_2) : 2 */
export const aSchraeg = (mn: number, beta: number, z1: number, z2: number) => (mt(mn, beta) * (z1 + z2)) / 2;
/** Innenverzahnung (TB S. 266): d_a = d − 2 · m, d_f = d + 2 · (m + c) */
export function innen(m: number, z: number, cf: number) {
  const d = m * z;
  return { d, da: d - 2 * m, df: d + 2 * (m + cf * m), h: 2 * m + cf * m };
}
/** Modul-Scheibenfräser, Satz mit 8 Fräsern bis m = 9 mm (TB S. 267): untere Grenze der Zähnezahl je Nummer. */
export const FRAESER: [number, number, number][] = [[1, 12, 13], [2, 14, 16], [3, 17, 20], [4, 21, 25], [5, 26, 34], [6, 35, 54], [7, 55, 134], [8, 135, Infinity]];
export const fraeserNr = (z: number) => FRAESER.find(([, a, b]) => z >= a && z <= b)![0];

function auswahl(k: string, opts: string[], why: (string | undefined)[]): ChoiceAsk {
  const idx = gemischt(opts.map((_, i) => i));
  return { kind: 'choice', k, opts: idx.map((i) => opts[i]), a: idx.indexOf(0), why: idx.map((i) => why[i]) };
}

const MN = [1, 1.25, 1.5, 2, 2.5, 3, 4] as const;
const BETA = [8, 10, 12, 15, 18, 20, 22, 25] as const;
const CF = [0.167, 0.2, 0.25] as const;
const cTxt = (cf: number) => 'c = ' + fmt(cf, 3) + ' · m_n';

const F = {
  mt: eq(l('m_t') + ' = ' + l('m_n') + ' : cos β'),
  pt: eq(l('p_t') + ' = π · ' + l('m_t') + ' = π · ' + l('m_n') + ' : cos β'),
  d: eq(l('d') + ' = ' + l('m_t') + ' · z'),
  da: eq(l('d_a') + ' = d + 2 · ' + l('m_n')),
  df: eq(l('d_f') + ' = d − 2 · (' + l('m_n') + ' + c)'),
  a: eq(l('a') + ' = ' + l('m_t') + ' · (z_1 + z_2) : 2'),
};

const LISTE: Task[] = [
  // ---------- Schrägverzahnung ----------
  task({
    id: 'z35', karte: 'schraeg', stufe: 2, familie: 'rechnen', src: RB('174, Beispiel'),
    title: 'Schrägverzahntes Stirnrad: alle Masse',
    gen: buch({ z: 36, mn: 2, beta: 10, cf: 0.25 }, () => ({ z: rng(18, 60, 1), mn: pick(MN), beta: pick(BETA), cf: pick(CF) })),
    draw: (p) => B.abwicklung({ beta: p.beta, pt: 'p_t = ?', pn: 'p_n', info: [`m_n = ${fmt(p.mn)} mm,  β = ${p.beta}°,  z = ${p.z}`] }),
    text: (p) => `Ein schrägverzahntes Stirnrad hat z = ${p.z} Zähne, den Normalmodul ${l('m_n = ' + mm(p.mn, 2))}, den Schrägungswinkel β = ${p.beta}° und das Kopfspiel ${cTxt(p.cf)}. Berechne a) den Stirnmodul m_t, b) die Stirnteilung p_t, c) den Teilkreisdurchmesser d, d) den Kopfkreisdurchmesser d_a, e) den Fusskreisdurchmesser d_f.`,
    asks: (p) => {
      const r = schraeg(p.mn, p.beta, p.z, p.cf);
      return [
        { k: 'a) m_t', unit: 'mm', v: r.mt, d: 3 },
        { k: 'b) p_t', unit: 'mm', v: r.pt, d: 2 },
        { k: 'c) d', unit: 'mm', v: r.d, d: 2, tol: FEIN },
        { k: 'd) d_a', unit: 'mm', v: r.da, d: 2, tol: FEIN },
        { k: 'e) d_f', unit: 'mm', v: r.df, d: 2, tol: FEIN },
      ];
    },
    fehler: (p) => {
      const r = schraeg(p.mn, p.beta, p.z, p.cf);
      return [
        { ask: 0, v: p.mn * Math.cos(p.beta * G), msg: 'Der Stirnmodul ist grösser als der Normalmodul: m_t = m_n : cos β (teilen, nicht malnehmen).' },
        { ask: 1, v: r.pn, msg: 'Das ist die Normalteilung p_n = π · m_n. Die Stirnteilung rechnet mit m_t.' },
        { ask: 2, v: p.mn * p.z, msg: 'Der Teilkreis rechnet mit dem Stirnmodul: d = m_t · z.' },
        { ask: 3, v: r.d + 2 * r.mt, msg: 'Die Zahnkopfhöhe ist h_a = m_n (Werkzeugprofil), nicht m_t.' },
        { ask: 4, v: r.d - 2 * p.mn, msg: 'Kopfspiel vergessen: h_f = m_n + c.' },
      ];
    },
    tipps: () => ['Im Stirnschnitt (quer zur Achse) gilt m_t, senkrecht zum Zahn gilt m_n.', 'm_t = m_n : cos β, d = m_t · z', 'd_a = d + 2 · m_n, d_f = d − 2 · (m_n + c)'],
    loesung: (p) => {
      const r = schraeg(p.mn, p.beta, p.z, p.cf);
      return [
        `Gegeben: z = ${p.z}, ${l('m_n = ' + mm(p.mn))}, β = ${p.beta}°, ${cTxt(p.cf)}. Gesucht: m_t, p_t, d, d_a, d_f.`,
        `Formel: ${F.mt}`,
        `a) ${eq(l('m_t') + ' = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° = ' + mm(r.mt, 3))}`,
        `b) ${eq(l('p_t') + ' = π · m_t = π · ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° = ' + mm(r.pt))}`,
        `c) ${eq(l('d') + ' = m_t · z = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° · ' + p.z + ' = ' + mm(r.d, 3))} (m_t nicht runden)`,
        `d) ${eq(l('d_a') + ' = ' + mm(r.d, 3) + ' + 2 · ' + fmt(p.mn) + ' mm = ' + mm(r.da, 3))}`,
        `e) ${eq(l('d_f') + ' = ' + mm(r.d, 3) + ' − 2 · (' + fmt(p.mn) + ' + ' + fmt(p.cf * p.mn, 5) + ') mm = ' + mm(r.df, 3))}`,
        'Merke: Zahnhöhen (h_a, h_f, c) rechnen mit m_n, Durchmesser d und Achsabstand mit m_t.',
      ];
    },
  }),

  task({
    id: 'z36', karte: 'schraeg', stufe: 2, familie: 'rechnen', src: TB('267, Beispiel'),
    title: 'Rohling drehen und Frästiefe einstellen',
    gen: buch({ z: 32, mn: 1.5, beta: 19.5, cf: 0.167 }, () => ({ z: rng(20, 70, 1), mn: pick(MN), beta: pick([...BETA, 19.5]), cf: pick(CF) })),
    draw: (p) => B.abwicklung({ beta: p.beta, info: [`z = ${p.z},  m_n = ${fmt(p.mn)} mm,  β = ${fmt(p.beta)}°`, cTxt(p.cf)] }),
    text: (p) => `Ein schrägverzahntes Stirnrad (z = ${p.z}, ${l('m_n = ' + mm(p.mn))}, β = ${fmt(p.beta)}°, ${cTxt(p.cf)}) wird gefräst. Zuerst dreht man den Rohling auf den Kopfkreis, dann stellt man die Frästiefe = Zahnhöhe ein. Berechne a) m_t, b) d, c) d_a (Rohling), d) die Zahnhöhe h.`,
    asks: (p) => {
      const r = schraeg(p.mn, p.beta, p.z, p.cf);
      return [
        { k: 'a) m_t', unit: 'mm', v: r.mt, d: 3 },
        { k: 'b) d', unit: 'mm', v: r.d, d: 2, tol: FEIN },
        { k: 'c) d_a', unit: 'mm', v: r.da, d: 2, tol: FEIN },
        { k: 'd) h', unit: 'mm', v: r.h, d: 2 },
      ];
    },
    fehler: (p) => {
      const r = schraeg(p.mn, p.beta, p.z, p.cf);
      return [
        { ask: 2, v: r.d + 2 * r.mt, msg: 'Zahnkopfhöhe h_a = m_n, also d_a = d + 2 · m_n.' },
        { ask: 3, v: 2 * r.mt + p.cf * p.mn, msg: 'Die Zahnhöhe rechnet mit dem Normalmodul: h = 2 · m_n + c.' },
        { ask: 3, v: 2 * p.mn, msg: 'Kopfspiel vergessen: h = 2 · m_n + c.' },
      ];
    },
    tipps: () => ['Das Werkzeug richtet sich nach dem Normalmodul m_n.', 'm_t = m_n : cos β, d = m_t · z, d_a = d + 2 · m_n', 'h = 2 · m_n + c'],
    loesung: (p) => {
      const r = schraeg(p.mn, p.beta, p.z, p.cf);
      return [
        `Formel: ${F.mt}`,
        `a) ${eq(l('m_t') + ' = ' + fmt(p.mn) + ' mm : cos ' + fmt(p.beta) + '° = ' + mm(r.mt, 3))}`,
        `b) ${eq(l('d') + ' = m_t · z = ' + fmt(p.mn) + ' mm : cos ' + fmt(p.beta) + '° · ' + p.z + ' = ' + mm(r.d, 3))} (m_t nicht runden)`,
        `c) ${eq(l('d_a') + ' = ' + mm(r.d, 3) + ' + 2 · ' + fmt(p.mn) + ' mm = ' + mm(r.da, 3))}`,
        `d) ${eq(l('h') + ' = 2 · ' + fmt(p.mn) + ' mm + ' + fmt(p.cf, 3) + ' · ' + fmt(p.mn) + ' mm = ' + mm(r.h))}`,
        'Die Zahnhöhe ist gleich wie beim geradverzahnten Rad mit m = m_n. Nur der Durchmesser wird grösser.',
      ];
    },
  }),

  task({
    id: 'z37', karte: 'schraeg', stufe: 3, familie: 'kette', src: RB('175, Aufgabe 6'),
    title: 'Tischantrieb: zwei schräge Stufen, Achsabstände',
    gen: buch({ z1: 26, z2: 130, mn1: 1.75, z3: 34, z4: 136, mn2: 2.75, beta: 10 }, () => ({
      z1: rng(18, 30, 1), z2: rng(60, 130, 1), mn1: pick([1.5, 1.75, 2]), z3: rng(20, 34, 1), z4: rng(70, 136, 1), mn2: pick([2.5, 2.75, 3]), beta: pick([8, 10, 12, 15]),
    })),
    draw: (p) => schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], fluss: false }),
    text: (p) => `Ein Maschinentisch wird über zwei Stufen mit schrägverzahnten Stirnrädern angetrieben (β = ${p.beta}°). Stufe 1: z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m_n1 = ' + mm(p.mn1))}. Stufe 2: z_3 = ${p.z3}, z_4 = ${p.z4}, ${l('m_n2 = ' + mm(p.mn2))}. Berechne die Achsabstände a) a_1 und b) a_2.`,
    asks: (p) => [
      { k: 'a) a_1', unit: 'mm', v: aSchraeg(p.mn1, p.beta, p.z1, p.z2), d: 2, tol: FEIN },
      { k: 'b) a_2', unit: 'mm', v: aSchraeg(p.mn2, p.beta, p.z3, p.z4), d: 2, tol: FEIN },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.mn1 * (p.z1 + p.z2)) / 2, msg: 'Im Achsabstand steht der Stirnmodul: a = m_t · (z_1 + z_2) : 2 mit m_t = m_n : cos β.' },
      { ask: 1, v: (p.mn2 * (p.z3 + p.z4)) / 2, msg: 'Im Achsabstand steht der Stirnmodul: a = m_t · (z_3 + z_4) : 2 mit m_t = m_n : cos β.' },
      { ask: 0, v: mt(p.mn1, p.beta) * (p.z1 + p.z2), msg: 'Das ist die Summe der Durchmesser. Für den Achsabstand durch 2 teilen.' },
    ],
    tipps: () => ['Jede Stufe hat ihren eigenen Modul.', 'Zuerst m_t = m_n : cos β für jede Stufe.', 'a = m_t · (z_1 + z_2) : 2'],
    loesung: (p) => {
      const t1 = mt(p.mn1, p.beta), t2 = mt(p.mn2, p.beta);
      return [
        `Formel: ${F.a} mit ${F.mt}`,
        `Stufe 1: ${eq(l('m_t1') + ' = ' + fmt(p.mn1) + ' mm : cos ' + p.beta + '° = ' + mm(t1, 3))}`,
        `a) ${eq(l('a_1') + ' = ' + fmt(p.mn1) + ' mm : cos ' + p.beta + '° · (' + p.z1 + ' + ' + p.z2 + ') : 2 = ' + mm(aSchraeg(p.mn1, p.beta, p.z1, p.z2)))}`,
        `Stufe 2: ${eq(l('m_t2') + ' = ' + fmt(p.mn2) + ' mm : cos ' + p.beta + '° = ' + mm(t2, 3))}`,
        `b) ${eq(l('a_2') + ' = ' + fmt(p.mn2) + ' mm : cos ' + p.beta + '° · (' + p.z3 + ' + ' + p.z4 + ') : 2 = ' + mm(aSchraeg(p.mn2, p.beta, p.z3, p.z4)))}`,
      ];
    },
  }),

  task({
    id: 'z38', karte: 'schraeg', stufe: 3, familie: 'rechnen', src: RB('175, Aufgabe 5'),
    title: 'Schrägverzahntes Radpaar: Kopfkreise und Zahnhöhe',
    gen: buch({ z1: 17, z2: 81, mn: 4, cf: 0.2, beta: 25 }, () => ({ z1: rng(15, 25, 1), z2: rng(50, 90, 1), mn: pick([2, 2.5, 3, 4, 5]), cf: pick(CF), beta: pick(BETA) })),
    draw: (p) => Z.paar(p, { m: `m_n = ${fmt(p.mn)} mm, β = ${p.beta}°`, a: 'a' }),
    text: (p) => `Ein schrägverzahntes Radpaar hat z_1 = ${p.z1}, z_2 = ${p.z2}, den Normalmodul ${l('m_n = ' + mm(p.mn))}, das Kopfspiel ${cTxt(p.cf)} und den Schrägungswinkel β = ${p.beta}°. Berechne a) d_a1, b) d_a2, c) die Stirnteilung p_t, d) die Zahnhöhe h.`,
    asks: (p) => {
      const r1 = schraeg(p.mn, p.beta, p.z1, p.cf), r2 = schraeg(p.mn, p.beta, p.z2, p.cf);
      return [
        { k: 'a) d_a1', unit: 'mm', v: r1.da, d: 2, tol: FEIN },
        { k: 'b) d_a2', unit: 'mm', v: r2.da, d: 2, tol: FEIN },
        { k: 'c) p_t', unit: 'mm', v: r1.pt, d: 2 },
        { k: 'd) h', unit: 'mm', v: r1.h, d: 2 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.mn * (p.z1 + 2), msg: 'Das gilt nur für Geradverzahnung. Bei schrägen Zähnen: d = m_t · z, dann d_a = d + 2 · m_n.' },
      { ask: 1, v: p.mn * (p.z2 + 2), msg: 'Das gilt nur für Geradverzahnung. Bei schrägen Zähnen: d = m_t · z, dann d_a = d + 2 · m_n.' },
      { ask: 2, v: PI * p.mn, msg: 'Das ist die Normalteilung p_n. Die Stirnteilung ist p_t = π · m_n : cos β.' },
    ],
    tipps: () => ['β steht im Text. Zuerst m_t ausrechnen.', 'd_a = m_t · z + 2 · m_n', 'p_t = π · m_t, h = 2 · m_n + c'],
    loesung: (p) => {
      const r1 = schraeg(p.mn, p.beta, p.z1, p.cf), r2 = schraeg(p.mn, p.beta, p.z2, p.cf);
      return [
        `Formel: ${F.mt}, ${F.d}, ${F.da}`,
        `${eq(l('m_t') + ' = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° = ' + mm(r1.mt, 3))}`,
        `a) ${eq(l('d_1') + ' = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° · ' + p.z1 + ' = ' + mm(r1.d, 3))}, ${eq(l('d_a1') + ' = ' + mm(r1.d, 3) + ' + 2 · ' + fmt(p.mn) + ' mm = ' + mm(r1.da, 3))}`,
        `b) ${eq(l('d_2') + ' = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° · ' + p.z2 + ' = ' + mm(r2.d, 3))}, ${eq(l('d_a2') + ' = ' + mm(r2.d, 3) + ' + 2 · ' + fmt(p.mn) + ' mm = ' + mm(r2.da, 3))}`,
        `c) ${eq(l('p_t') + ' = π · m_t = π · ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° = ' + mm(r1.pt))}`,
        `d) ${eq(l('h') + ' = 2 · ' + fmt(p.mn) + ' mm + ' + fmt(p.cf * p.mn, 5) + ' mm = ' + mm(r1.h))}`,
      ];
    },
  }),

  task({
    id: 'z39', karte: 'schraeg', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: Rechnung zum Schrägstirnrad',
    gen: () => ({ z1: rng(18, 30, 1), z2: rng(40, 80, 1), mn: pick([1.5, 2, 2.5, 3]), beta: pick([12, 15, 18, 20]), f: rng(0, 3, 1) }),
    draw: (p) => Z.paar(p, { m: `m_n = ${fmt(p.mn)} mm, β = ${p.beta}°` }),
    text: (p) => {
      const t = mt(p.mn, p.beta), d1 = t * p.z1;
      const Zl = [
        p.f === 0 ? `m_t = m_n · cos β = ${fmt(p.mn * Math.cos(p.beta * G), 3)} mm` : `m_t = m_n : cos β = ${fmt(t, 3)} mm`,
        p.f === 1 ? `d_1 = m_n · z_1 = ${fmt(p.mn * p.z1, 2)} mm` : `d_1 = m_t · z_1 = ${fmt(d1, 2)} mm`,
        p.f === 2 ? `d_a1 = d_1 + 2 · m_t = ${fmt(d1 + 2 * t, 2)} mm` : `d_a1 = d_1 + 2 · m_n = ${fmt(d1 + 2 * p.mn, 2)} mm`,
        p.f === 3 ? `a = m_n · (z_1 + z_2) : 2 = ${fmt((p.mn * (p.z1 + p.z2)) / 2, 2)} mm` : `a = m_t · (z_1 + z_2) : 2 = ${fmt(aSchraeg(p.mn, p.beta, p.z1, p.z2), 2)} mm`,
      ];
      return `Ein Lernender rechnet ein schrägverzahntes Radpaar (z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m_n = ' + mm(p.mn))}, β = ${p.beta}°). Genau eine Zeile ist falsch.<br>` +
        Zl.map((z, i) => `Zeile ${i + 1}: ${eq(z)}`).join('<br>') + '<br>a) Welche Zeile ist falsch? b) Wie gross ist der richtige Wert dieser Zeile?';
    },
    asks: (p) => {
      const t = mt(p.mn, p.beta), d1 = t * p.z1;
      const rv = [t, d1, d1 + 2 * p.mn, aSchraeg(p.mn, p.beta, p.z1, p.z2)][p.f];
      const why = ['m_t = m_n : cos β ist richtig. Der Stirnmodul ist grösser als m_n.', 'd = m_t · z ist richtig.', 'd_a = d + 2 · m_n ist richtig: h_a = m_n.', 'a = m_t · (z_1 + z_2) : 2 ist richtig.'];
      return [
        { kind: 'choice', k: 'a) Falsche Zeile', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3', 'Zeile 4'], a: p.f, why: why.map((w, i) => (i === p.f ? undefined : w)) },
        { k: 'b) richtiger Wert', unit: 'mm', v: rv, d: p.f === 0 ? 3 : 2, tol: FEIN },
      ];
    },
    tipps: () => ['Prüfe bei jeder Zeile: Gehört hier m_n oder m_t hin?', 'Zahnhöhen mit m_n, Durchmesser und Achsabstand mit m_t.', 'm_t = m_n : cos β ist immer grösser als m_n.'],
    loesung: (p) => {
      const t = mt(p.mn, p.beta), d1 = t * p.z1;
      const r = [
        `Zeile 1: richtig ist ${eq(l('m_t') + ' = ' + l('m_n') + ' : cos β = ' + fmt(p.mn) + ' : cos ' + p.beta + '° = ' + mm(t, 3))}.`,
        `Zeile 2: richtig ist ${eq(l('d_1') + ' = ' + l('m_t') + ' · z_1 = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° · ' + p.z1 + ' = ' + mm(d1))}.`,
        `Zeile 3: richtig ist ${eq(l('d_a1') + ' = d_1 + 2 · ' + l('m_n') + ' = ' + mm(d1) + ' + ' + mm(2 * p.mn) + ' = ' + mm(d1 + 2 * p.mn))}.`,
        `Zeile 4: richtig ist ${eq(l('a') + ' = ' + l('m_t') + ' · (z_1 + z_2) : 2 = ' + fmt(p.mn) + ' mm : cos ' + p.beta + '° · ' + (p.z1 + p.z2) + ' : 2 = ' + mm(aSchraeg(p.mn, p.beta, p.z1, p.z2)))}.`,
      ];
      return [`a) Falsch ist Zeile ${p.f + 1}.`, `b) ${r[p.f]}`, 'Regel: Zahnhöhen mit m_n, Durchmesser und Achsabstand mit m_t.'];
    },
  }),

  task({
    id: 'z40', karte: 'schraeg', stufe: 3, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt',
    title: 'Schrägungswinkel für einen runden Achsabstand',
    gen: () => {
      for (;;) {
        const a = pick([80, 100, 112, 125, 140, 160, 200]), mn = pick([1.5, 2, 2.5, 3]), bt = rng(10, 22, 1);
        const S = Math.floor((2 * a * Math.cos(bt * G)) / mn);
        const beta = Math.acos((mn * S) / (2 * a)) / G;
        const z1 = Math.round(S * pick([0.25, 0.3, 0.35, 0.4]));
        if (beta >= 8 && beta <= 25 && z1 >= 14) return { a, mn, z1, z2: S - z1 };
      }
    },
    draw: (p) => Z.paar(p, { m: `m_n = ${fmt(p.mn)} mm, β = ?`, a: `a = ${p.a} mm` }),
    text: (p) => `Ein Getriebegehäuse ist fertig gebohrt: Der Achsabstand muss genau ${l('a = ' + p.a + ' mm')} sein. Die Räder haben z_1 = ${p.z1}, z_2 = ${p.z2} und ${l('m_n = ' + mm(p.mn))}. Gerade Zähne passen nicht. Darum wählt man schräge Zähne. Berechne a) den nötigen Stirnmodul m_t, b) den Schrägungswinkel β.`,
    asks: (p) => {
      const t = (2 * p.a) / (p.z1 + p.z2);
      return [
        { k: 'a) m_t', unit: 'mm', v: t, d: 3 },
        { k: 'b) β', unit: '°', v: Math.acos(p.mn / t) / G, d: 2 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.a / (p.z1 + p.z2), msg: 'a = m_t · (z_1 + z_2) : 2. Umgestellt: m_t = 2 · a : (z_1 + z_2). Die 2 fehlt.' },
      { ask: 1, v: Math.asin(p.mn / ((2 * p.a) / (p.z1 + p.z2))) / G, msg: 'Es gilt cos β = m_n : m_t. Du hast den Sinus genommen.' },
    ],
    tipps: () => ['Stelle a = m_t · (z_1 + z_2) : 2 nach m_t um.', 'm_t = 2 · a : (z_1 + z_2)', 'm_t = m_n : cos β, also cos β = m_n : m_t, dann cos⁻¹.'],
    loesung: (p) => {
      const t = (2 * p.a) / (p.z1 + p.z2), be = Math.acos(p.mn / t) / G;
      return [
        `Formel: ${F.a}, umgestellt ${eq(l('m_t') + ' = 2 · a : (z_1 + z_2)')}`,
        `a) ${eq(l('m_t') + ' = 2 · ' + p.a + ' mm : ' + (p.z1 + p.z2) + ' = ' + mm(t, 3))}`,
        `b) ${eq('cos β = ' + l('m_n') + ' : ' + l('m_t') + ' = ' + l('m_n') + ' · (z_1 + z_2) : (2 · a) = ' + fmt(p.mn) + ' · ' + (p.z1 + p.z2) + ' : ' + 2 * p.a)}, ${eq('β = ' + fmt(be, 2) + '°')} (mit dem Bruch rechnen, m_t nicht runden)`,
        `Kontrolle: Gerade Zähne gäben ${eq(l('a') + ' = ' + mm((p.mn * (p.z1 + p.z2)) / 2))}. Mit schrägen Zähnen wird der Abstand grösser.`,
      ];
    },
  }),

  task({
    id: 'z41', karte: 'schraeg', stufe: 2, familie: 'waswaere', src: 'Kreativ · Was wäre wenn',
    title: 'Was wäre, wenn β sich ändert?',
    gen: () => ({ gr: Math.random() < 0.5, beta: pick([10, 15, 20]) }),
    draw: (p) => B.abwicklung({ beta: p.beta, info: [p.gr ? `β wird grösser als ${p.beta}°` : `β wird kleiner als ${p.beta}°`] }),
    text: (p) => `Bei einem schrägverzahnten Stirnrad bleiben z und m_n gleich. Der Schrägungswinkel wird ${p.gr ? 'grösser' : 'kleiner'} als ${p.beta}°. Was stimmt?`,
    asks: (p) => [auswahl('Aussage', [
      `Der Teilkreis d wird ${p.gr ? 'grösser' : 'kleiner'}.`,
      `Die Zahnhöhe h wird ${p.gr ? 'grösser' : 'kleiner'}.`,
      `Die Teilung p_n wird ${p.gr ? 'grösser' : 'kleiner'}.`,
      `Der Teilkreis d bleibt gleich gross.`,
    ], [
      undefined,
      'h = 2 · m_n + c hängt nicht von β ab.',
      'p_n = π · m_n hängt nicht von β ab. Das Werkzeug bleibt gleich.',
      'd = m_t · z und m_t = m_n : cos β. cos β ändert sich, also auch d.',
    ])],
    tipps: () => ['Welche Grössen rechnen mit m_n, welche mit m_t?', 'm_t = m_n : cos β. Wird β grösser, wird cos β kleiner.', 'd = m_t · z'],
    loesung: (p) => [
      `${eq(l('m_t') + ' = ' + l('m_n') + ' : cos β')}: Wird β ${p.gr ? 'grösser' : 'kleiner'}, wird cos β ${p.gr ? 'kleiner' : 'grösser'} und m_t ${p.gr ? 'grösser' : 'kleiner'}.`,
      `Darum wird ${eq(l('d') + ' = ' + l('m_t') + ' · z')} ${p.gr ? 'grösser' : 'kleiner'}, ebenso d_a und der Achsabstand.`,
      'Gleich bleiben alles, was am Werkzeug hängt: m_n, p_n, h_a, h_f, h und c.',
    ],
  }),

  // ---------- Innenverzahnung und Kopfspiel nach Buch ----------
  task({
    id: 'z42', karte: 'kreise', stufe: 2, familie: 'rechnen', src: RB('173, 2. Beispiel') + ' · ' + TB('266'),
    title: 'Innenverzahnung: Kopf- und Fusskreis',
    gen: buch({ z: 40, m: 1.5, cf: 0.167 }, () => ({ z: rng(40, 90, 1), m: pick([1, 1.5, 2, 2.5, 3]), cf: pick([0.167, 0.25]) })),
    draw: (p) => hohlrad({ z1: Math.round(p.z / 3), z2: p.z }, { z2: `z = ${p.z}`, z1: 'Ritzel', a: 'a' }),
    text: (p) => `Ein Hohlrad (Innenverzahnung) soll z = ${p.z} Zähne erhalten. Modul ${l('m = ' + mm(p.m))}, Kopfspiel c = ${fmt(p.cf, 3)} · m. Berechne a) den Teilkreisdurchmesser d, b) den Kopfkreisdurchmesser d_a, c) den Fusskreisdurchmesser d_f.`,
    asks: (p) => {
      const r = innen(p.m, p.z, p.cf);
      return [
        { k: 'a) d', unit: 'mm', v: r.d, d: 2 },
        { k: 'b) d_a', unit: 'mm', v: r.da, d: 2, tol: FEIN },
        { k: 'c) d_f', unit: 'mm', v: r.df, d: 2, tol: FEIN },
      ];
    },
    fehler: (p) => {
      const r = innen(p.m, p.z, p.cf);
      return [
        { ask: 1, v: r.d + 2 * p.m, msg: 'Beim Hohlrad zeigen die Zähne nach innen. Der Kopfkreis ist kleiner als d: d_a = d − 2 · m.' },
        { ask: 2, v: r.d - 2 * (p.m + p.cf * p.m), msg: 'Beim Hohlrad liegt der Fusskreis aussen: d_f = d + 2 · (m + c).' },
      ];
    },
    tipps: () => ['Innen: Die Zähne zeigen zur Mitte. Die Vorzeichen kehren sich um.', 'd = m · z', 'd_a = d − 2 · m, d_f = d + 2 · (m + c)'],
    loesung: (p) => {
      const r = innen(p.m, p.z, p.cf);
      return [
        `Formel (Innenverzahnung): ${eq(l('d_a') + ' = d − 2 · m')}, ${eq(l('d_f') + ' = d + 2 · (m + c)')}`,
        `a) ${eq(l('d') + ' = ' + fmt(p.m) + ' mm · ' + p.z + ' = ' + mm(r.d))}`,
        `b) ${eq(l('d_a') + ' = ' + mm(r.d) + ' − 2 · ' + fmt(p.m) + ' mm = ' + mm(r.da))}`,
        `c) ${eq(l('d_f') + ' = ' + mm(r.d) + ' + 2 · (' + fmt(p.m) + ' + ' + fmt(p.cf * p.m, 5) + ') mm = ' + mm(r.df))}`,
        'Kontrolle: Beim Hohlrad ist d_a < d < d_f, beim Aussenrad umgekehrt.',
      ];
    },
  }),

  task({
    id: 'z43', karte: 'kreise', stufe: 2, familie: 'rechnen', src: RB('173, 1. Beispiel'),
    title: 'Kopfspiel nach Buch: c = 0,167 · m',
    gen: buch({ z: 15, m: 1.5, cf: 0.167 }, () => ({ z: rng(14, 60, 1), m: pick([1, 1.25, 1.5, 2, 2.5, 3]), cf: pick([0.1, 0.167, 0.2, 0.3]) })),
    draw: (p) => Z.zahn({ m: `c = ${fmt(p.cf, 3)} · m`, c: 'c', h: 'h = ?', hf: 'h_f = ?' }),
    text: (p) => `Ein aussenverzahntes Zahnrad hat z = ${p.z} Zähne und den Modul ${l('m = ' + mm(p.m))}. Das Kopfspiel ist hier c = ${fmt(p.cf, 3)} · m (nicht 0,25 · m). Berechne a) die Zahnfusshöhe h_f, b) die Zahnhöhe h, c) den Kopfkreisdurchmesser d_a, d) den Fusskreisdurchmesser d_f.`,
    asks: (p) => {
      const c = p.cf * p.m, d = p.m * p.z;
      return [
        { k: 'a) h_f', unit: 'mm', v: p.m + c, d: 3 },
        { k: 'b) h', unit: 'mm', v: 2 * p.m + c, d: 3 },
        { k: 'c) d_a', unit: 'mm', v: d + 2 * p.m, d: 2, tol: FEIN },
        { k: 'd) d_f', unit: 'mm', v: d - 2 * (p.m + c), d: 2, tol: FEIN },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: 1.25 * p.m, msg: 'Hier ist das Kopfspiel nicht 0,25 · m. Nimm den Faktor aus dem Text: h_f = m + c.' },
      { ask: 1, v: 2.25 * p.m, msg: 'Hier ist das Kopfspiel nicht 0,25 · m. h = 2 · m + c mit dem Faktor aus dem Text.' },
      { ask: 3, v: p.m * (p.z - 2.5), msg: 'd_f = m · (z − 2,5) gilt nur für c = 0,25 · m. Rechne d_f = d − 2 · (m + c).' },
    ],
    tipps: () => ['Das Kopfspiel ist nicht immer 0,25 · m. Das Tabellenbuch nennt 0,1 bis 0,3 · m, häufig 0,167 · m.', 'c = Faktor · m, h_f = m + c', 'h = 2 · m + c, d_f = d − 2 · (m + c)'],
    loesung: (p) => {
      const c = p.cf * p.m, d = p.m * p.z;
      return [
        `Formel: ${eq(l('h_f') + ' = m + c')}, ${eq(l('h') + ' = 2 · m + c')}, ${eq(l('d_f') + ' = d − 2 · (m + c)')}`,
        `${eq(l('c') + ' = ' + fmt(p.cf, 3) + ' · ' + fmt(p.m) + ' mm = ' + mm(c, 5))}`,
        `a) ${eq(l('h_f') + ' = ' + fmt(p.m) + ' mm + ' + mm(c, 5) + ' = ' + mm(p.m + c, 5))}`,
        `b) ${eq(l('h') + ' = 2 · ' + fmt(p.m) + ' mm + ' + mm(c, 5) + ' = ' + mm(2 * p.m + c, 5))}`,
        `c) ${eq(l('d_a') + ' = ' + mm(d) + ' + 2 · ' + fmt(p.m) + ' mm = ' + mm(d + 2 * p.m))}`,
        `d) ${eq(l('d_f') + ' = ' + mm(d) + ' − 2 · ' + mm(p.m + c, 5) + ' = ' + mm(d - 2 * (p.m + c)))}`,
        'Buch: c = 0,1 · m bis 0,3 · m, häufig 0,167 · m (Fachkunde: h = 13/6 · m). Im Unterricht rechnen wir meist mit 0,25 · m.',
      ];
    },
  }),

  // ---------- Werkzeug und Herstellung ----------
  task({
    id: 'z44', karte: 'grund', stufe: 2, familie: 'bild', src: TB('267, Modul-Scheibenfräser'),
    title: 'Tabelle: Welcher Modul-Scheibenfräser?',
    gen: () => {
      const z = rng(12, 60, 1), m = pick([1, 1.5, 2, 2.5, 3, 4]);
      const nr = fraeserNr(z), lo = Math.max(1, Math.min(nr - pick([0, 1, 2]), 5));
      return { z, m, nr, lo };
    },
    draw: (p) => Z.rad({ z: p.z }, { z: `z = ${p.z}`, m: `m = ${fmt(p.m)} mm` }),
    text: (p) => `Ein Stirnrad mit z = ${p.z} Zähnen und ${l('m = ' + mm(p.m, 1))} wird mit einem Modul-Scheibenfräser gefräst (Satz mit 8 Fräsern, Tabellenbuch). a) Welche Fräser-Nr. brauchst du? b) Wie gross ist die Teilung p?`,
    asks: (p) => {
      const o = [0, 1, 2, 3].map((i) => p.lo + i);
      return [
        { kind: 'choice', k: 'a) Fräser', opts: o.map((n) => 'Nr. ' + n), a: o.indexOf(p.nr), why: o.map((n) => (n === p.nr ? undefined : `Nr. ${n} gilt für z = ${FRAESER[n - 1][1]} … ${FRAESER[n - 1][2] === Infinity ? 'Zahnstange' : FRAESER[n - 1][2]}.`)) },
        { k: 'b) p', unit: 'mm', v: PI * p.m, d: 3 },
      ];
    },
    tipps: () => ['Im Tabellenbuch: Einteilung des Satzes von 8 Modul-Scheibenfräsern.', 'Nr. 1: 12–13, Nr. 2: 14–16, Nr. 3: 17–20, Nr. 4: 21–25, Nr. 5: 26–34, Nr. 6: 35–54, Nr. 7: 55–134, Nr. 8: ab 135.', 'p = π · m'],
    loesung: (p) => [
      `a) z = ${p.z} liegt im Bereich ${FRAESER[p.nr - 1][1]} … ${FRAESER[p.nr - 1][2]}: Fräser Nr. ${p.nr}.`,
      `b) Formel: ${eq(l('p') + ' = π · m = π · ' + fmt(p.m) + ' mm = ' + mm(PI * p.m, 3))}`,
      'Der Scheibenfräser ist ein Profilverfahren: Die Zahnflanke ist nur angenähert eine Evolvente. Darum braucht es für jeden Modul einen ganzen Satz, je für einen Bereich von Zähnezahlen.',
    ],
  }),

  task({
    id: 'z45', karte: 'flanken', stufe: 1, familie: 'begruenden', src: 'nach Fachkunde Metall S. 477–478',
    title: 'Herstellung und Eingriff: Was stimmt?',
    gen: () => ({ k: rng(0, 3, 1), z: pick([24, 30, 36]) }),
    draw: (p) => Z.rad({ z: p.z }, { z: `z = ${p.z}` }),
    text: () => 'Nur eine Aussage zu Herstellung und Eingriff von Zahnrädern stimmt. Welche?',
    asks: (p) => {
      const R = [
        'Wälzfräsen: ein Werkzeug pro Modul für alle Zähnezahlen.',
        'Nullräder mit weniger als 17 Zähnen werden unterschnitten.',
        'Der Eingriffswinkel der Evolventenverzahnung beträgt 20°.',
        'Profilfräsen: ein eigenes Werkzeug für jede Zähnezahl.',
      ];
      const W: [string, string][] = [
        ['Profilfräsen: ein Werkzeug pro Modul für alle Zähnezahlen.', 'Beim Profilfräsen hat das Werkzeug genau die Form der Zahnlücke. Die ändert sich mit der Zähnezahl.'],
        ['Nullräder mit mehr als 17 Zähnen werden unterschnitten.', 'Umgekehrt: Unter 17 Zähnen werden die Zähne am Fuss unterschnitten.'],
        ['Der Eingriffswinkel der Evolventenverzahnung beträgt 40°.', '40° ist der Flankenwinkel der Zahnstange. Der Eingriffswinkel ist die Hälfte: 20°.'],
        ['Wälzfräsen: ein eigenes Werkzeug für jede Zähnezahl.', 'Beim Wälzen reicht ein Werkzeug pro Modul für alle Zähnezahlen.'],
      ];
      const andere = [0, 1, 2, 3].filter((i) => i !== p.k);
      return [auswahl('Aussage', [R[p.k], ...andere.map((i) => W[i][0])], [undefined, ...andere.map((i) => W[i][1])])];
    },
    tipps: () => ['Wälzverfahren: Werkzeug und Rad wälzen wie zwei Räder aufeinander ab.', 'Die Zahnstange zum Herstellen hat 40° Flankenwinkel.', 'Kleine Räder mit wenig Zähnen haben ein Problem am Zahnfuss.'],
    loesung: (p) => [
      ['Richtig: Beim Wälzfräsen braucht es pro Modul nur ein Werkzeug, egal wie viele Zähne.', 'Richtig: Unter 17 Zähnen werden Nullräder unterschnitten. Abhilfe: Profilverschiebung nach aussen.', 'Richtig: Eingriffswinkel 20° = halber Flankenwinkel (40°) der Zahnstange.', 'Richtig: Profilfräsen braucht für jeden Modul und jede Zähnezahl ein eigenes Profilwerkzeug.'][p.k],
      'Fachkunde: Wälzfräsen, Wälzstossen, Wälzhobeln, Wälzschleifen und Schaben sind Wälzverfahren. Profilfräsen und Profilschleifen sind Profilverfahren.',
    ],
  }),
];

export const AUFGABEN_RB: Task[] = ohneTreffer(LISTE);

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
/** Karteikarten nach TB S. 267 und FK S. 477–478. */
export const BEGRIFFE_RB: Begriff[] = [
  q('Wie heisst der Modul, der senkrecht zum schrägen Zahn gemessen wird und nach dem man das Werkzeug wählt?', 'Normalmodul m_n',
    'Er ist genormt (Modulreihe). Zahnhöhen rechnen mit ihm: h_a = m_n, h_f = m_n + c.', { merk: 'Werkzeug = Normalschnitt = m_n.', bild: () => B.abwicklung({ beta: 20 }) }),
  q('Wie heisst der Modul im Schnitt quer zur Radachse eines schrägverzahnten Rades?', 'Stirnmodul m_t',
    'm_t = m_n : cos β. Er ist grösser als m_n. Teilkreis d = m_t · z und Achsabstand a = m_t · (z_1 + z_2) : 2.', { falle: 'Im Achsabstand nicht m_n einsetzen.' }),
  q('Wie heisst das Herstellverfahren, bei dem ein Werkzeug pro Modul für alle Zähnezahlen reicht?', 'Wälzverfahren',
    'Werkzeug und Werkrad wälzen aufeinander ab, z. B. Wälzfräsen, Wälzstossen, Wälzschleifen (Fachkunde S. 478).', { bsp: 'Wälzfräser mit hintereinander angeordneten «Zahnstangen».' }),
  q('Was passiert bei Nullrädern mit weniger als 17 Zähnen am Zahnfuss?', 'Unterschnitt',
    'Der Zahnfuss wird beim Herstellen ausgehöhlt. Der Zahn wird schwächer. Abhilfe: Profilverschiebung nach aussen.', { merk: 'Unter 17 Zähnen: Unterschnitt.' }),
];
