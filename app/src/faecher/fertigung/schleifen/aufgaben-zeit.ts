// Kapitel «Schleifen», Karte Hauptnutzungszeit (sf18–sf26).
// Quellen: Rechenbuch Metall S. 225–228 und S. 286 Nr. 7–8, Tabellenbuch Metall S. 355 und S. 110 (h6, P6). Buchwerte beim ersten Aufruf.
import { task, type Task } from '../../../core/types';
import { eq, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import { RB, TB, fz, ganz, m, mm, n0, num, ohneGleiche, tab } from './helfer';
import { auf, h6, hauptzeit, hubzahl, iPlan, iRund, nWerk, p6, qVon, wegPlan, wegScheibe, zeitPlan } from './rechnen';

const z3 = (x: number) => fz(x, 2);
type PS = { d: number; zu: number; l: number; vw: number; ap: number; bs: number; f: number };
const saeule = (p: PS) => {
  const d1 = p.d + p.zu, d = p.d - h6(p.d), n = nWerk(p.vw, d1), i = iRund(d1, d, p.ap), L = wegScheibe(p.l, p.bs, false);
  return { d1, d, n, i, L, th: hauptzeit(L, i, n, p.f) };
};
type PA = { d1: number; d2: number; l1: number; l2: number; t: number; ap: number; f: number; bs: number; vw: number };
const anker = (p: PA) => {
  const L1 = wegScheibe(p.l1 - p.l2, p.bs, true), L2 = wegScheibe(p.l2, p.bs, true), n = nWerk(p.vw, p.d1 + p.t), i = iRund(p.d1 + p.t, p.d1, p.ap);
  return { L1, L2, n, i, th: hauptzeit(L1 + L2, i, n, p.f) };
};
type PP = { l: number; b: number; t: number; bs: number; la: number; vw: number; ap: number; f: number; aus: number; ansatz: boolean };
const platte = (p: PP) => {
  const L = wegPlan(p.l, p.la), B0 = wegScheibe(p.b, p.bs, p.ansatz), nH = hubzahl(p.vw, L), i = iPlan(p.t, p.ap, p.aus);
  return { L, B: B0, nH, i, th: zeitPlan(i, nH, B0, p.f) };
};
type PN = { l: number; la: number; vw: number; b0: number; b: number; a: number };
const nutR = (p: PN) => {
  const [es, ei] = p6(p.b), bm = p.b + (es + ei) / 2, L = wegPlan(p.l, p.la), nH = hubzahl(p.vw, L), i = auf((bm - p.b0) / p.a) + 2;
  return { es, ei, bm, L, nH, i, th: i / nH };
};
const T_BUCH = [{ L: 180, B: 60, f: 20, vw: 13.2, i: 6 }, { L: 300, B: 175, f: 25, vw: 16, i: 13 }, { L: 280, B: 216, f: 36, vw: 35, i: 8 }];
const tZeit = (z: (typeof T_BUCH)[number]) => zeitPlan(z.i, hubzahl(z.vw, z.L), z.B, z.f);
const richtig = (x: number, s: number) => `${s > 0 ? '+' : ''}${fmt(x, 3).replace('-', '−')}`;

export const AUFGABEN_ZEIT: Task[] = [
  task({
    id: 'sf18', karte: 'zeit', stufe: 1, familie: 'bild', src: `${RB('225')}, Tabelle 1; ${TB('355')}`,
    title: 'Vorschubweg L beim Längs-Rundschleifen',
    gen: erst({ l: 460, bs: 120, ansatz: false }, () => ({ l: rng(120, 480, 10), bs: pick([30, 45, 60, 63, 80]), ansatz: pick([true, false]) })),
    draw: (p) => B.rund({ ansatz: p.ansatz, L: 'L = ?', l: `l = ${p.l}`, bs: `b_s = ${p.bs}`, lu: 'l_u' }),
    text: (p) => `Die Welle ${p.ansatz ? 'hat links einen Ansatz' : 'hat keinen Ansatz'}. Geschliffen wird die Länge ${l(`l = ${p.l} mm`)} mit einer ${l(`b_s = ${p.bs} mm`)} breiten Scheibe. Am freien Ende steht die Scheibe um ${l('l_u = b_s : 3')} über. Berechne a) den Überlauf l_u und b) den Vorschubweg L.`,
    asks: (p) => [num('a) l_u', 'mm', p.bs / 3, 1), num('b) L', 'mm', wegScheibe(p.l, p.bs, p.ansatz), 1)],
    fehler: (p) => ohneGleiche([num('', '', p.bs / 3), num('', '', wegScheibe(p.l, p.bs, p.ansatz), 1)], [
      { ask: 1, v: wegScheibe(p.l, p.bs, !p.ansatz), msg: p.ansatz ? 'Am Ansatz ist kein Überlauf möglich. Darum fehlt ein Drittel mehr: L = l − 2/3 · b_s.' : 'Ohne Ansatz läuft die Scheibe auf beiden Seiten über: L = l − 1/3 · b_s.' },
      { ask: 1, v: p.l + (2 * p.bs) / 3, msg: 'L misst man an der gleichen Kante der Scheibe, Anfang bis Ende. Die Scheibenbreite abziehen.' },
      { ask: 1, v: p.l, msg: 'L ist nicht gleich l. Überlauf und Scheibenbreite berücksichtigen.' }]),
    tipps: () => ['Verfolge im Bild die linke Kante der Scheibe von der ersten bis zur letzten Lage.', 'Jeder Überlauf gibt + b_s : 3. Die Scheibenbreite gibt − b_s.', 'Ohne Ansatz L = l − 1/3 · b_s, mit Ansatz L = l − 2/3 · b_s.'],
    loesung: (p) => [eq(p.ansatz ? 'L = l + l_u − b_s' : 'L = l + 2 · l_u − b_s'), `a) ${eq(`l_u = ${p.bs} mm : 3 = ${mm(p.bs / 3, 1)}`)}`, `b) ${eq(`L = ${p.l} mm − ${p.ansatz ? '2/3' : '1/3'} · ${p.bs} mm = ${mm(wegScheibe(p.l, p.bs, p.ansatz), 1)}`)}`, 'Ohne Überlauf bleibt das Wellenende etwas dicker.'],
  }),

  task({
    id: 'sf19', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('226')}, Beispiel Führungssäule`,
    title: 'Führungssäule auf h6 schleifen',
    gen: erst({ d: 80, zu: 0.4, l: 460, vw: 14.5, ap: 0.03, bs: 120, f: 60 }, () => { const bs = pick([60, 80, 100]); return { d: pick([25, 30, 40, 50, 60, 80, 100]), zu: pick([0.2, 0.3, 0.4, 0.5]), l: rng(200, 480, 20), vw: rng(12, 20, 0.5), ap: pick([0.02, 0.03, 0.04, 0.05]), bs, f: bs / 2 }; }),
    draw: (p) => B.rund({ L: 'L', l: `l = ${p.l}`, bs: `b_s = ${p.bs}`, d1: `⌀${fmt(p.d + p.zu, 1)}`, d: `⌀${p.d} h6` }),
    text: (p) => `Eine Säule ohne Ansatz ist auf ${l(`⌀${fmt(p.d + p.zu, 1)} mm`)} vorgedreht. Sie wird auf das <b>Mindestmass</b> von ${l(`⌀${p.d} h6`)} geschliffen (h6: 0 / −${n0(h6(p.d) * 1000)} µm). ${v(`v_w = ${fmt(p.vw, 1)} m/min`)}, ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`b_s = ${p.bs} mm`)}, ${l(`f = ${p.f} mm`)} je Umdrehung. Berechne a) n, b) die Schnitte i mit 2 Schnitten Ausfeuern, c) L und d) t_h.`,
    asks: (p) => { const e = saeule(p); return [num('a) n', '1/min', e.n, 1), ganz('b) i', e.i), num('c) L', 'mm', e.L, 1), num('d) t_h', 'min', e.th, 2, 0.03)]; },
    fehler: (p) => {
      const e = saeule(p);
      return ohneGleiche([num('', '', e.n), ganz('', e.i), num('', '', e.L), num('', '', e.th, 2, 0.03)], [
        { ask: 0, v: e.n * 60, msg: 'v_w ist schon in m/min. Nicht mal 60 rechnen. Nur v_c ist in m/s.' },
        { ask: 1, v: e.i - 2, msg: 'Die 2 Schnitte zum Ausfeuern fehlen.' },
        { ask: 1, v: auf((e.d1 - e.d) / p.ap) + 2, msg: 'Pro Schnitt wird der Durchmesser um 2 · a_p kleiner.' },
        { ask: 2, v: wegScheibe(p.l, p.bs, true), msg: 'Das gilt mit Ansatz. Hier ohne: L = l − 1/3 · b_s.' },
        { ask: 3, v: e.th / e.i, msg: 'Das ist ein Schnitt. Mal i rechnen.' }]);
    },
    tipps: (p) => ['Achtung Einheit: v_w ist in m/min, d_1 in m.', `Mindestmass: d = ${p.d} − ${fmt(h6(p.d), 3)} mm. i = (d_1 − d) : (2 · a_p), aufrunden, dann + 2`, 'L = l − 1/3 · b_s und t_h = L · i : (n · f)'],
    loesung: (p) => {
      const e = saeule(p);
      return [eq('n = v_w : (π · d_1)'), eq('i = (d_1 − d) : (2 · a_p) + 2'), eq('t_h = L · i : (n · f)'),
        `a) ${eq(`n = ${fmt(p.vw, 1)} m/min : (π · ${m(e.d1)} m) = ${fmt(e.n, 1)} 1/min`)}`,
        `b) ${eq(`i = (${fmt(e.d1, 3)} − ${fmt(e.d, 3)}) mm : (2 · ${fmt(p.ap)} mm) + 2 = ${fz((e.d1 - e.d) / (2 * p.ap))} + 2`)} → auf ganze Schnitte aufrunden: ${r(`i = ${e.i}`)}`,
        `c) ${eq(`L = ${p.l} mm − ${p.bs} mm : 3 = ${mm(e.L, 1)}`)}`,
        `d) ${eq(`t_h = ${fmt(e.L, 1)} mm · ${e.i} : (${fmt(e.n, 1)} 1/min · ${p.f} mm) = ${z3(e.th)} min`)}`];
    },
  }),

  task({
    id: 'sf20', karte: 'zeit', stufe: 3, familie: 'kette', src: `${RB('226')}, Nr. 2`,
    title: 'Ankerwelle: zwei Sitze schleifen',
    gen: erst({ d1: 63, d2: 55, l1: 315, l2: 120, t: 0.3, ap: 0.05, f: 20, bs: 63, vw: 12 }, () => {
      const [d1, d2] = pick([[40, 35], [50, 45], [63, 55], [80, 70]]), bs = pick([32, 40, 50, 63]), l2 = rng(80, 140, 5);
      return { d1, d2, l1: l2 + rng(100, 220, 5), l2, t: pick([0.2, 0.3, 0.4]), ap: pick([0.02, 0.025, 0.05]), f: Math.round(bs / 3), bs, vw: rng(12, 20, 1) };
    }),
    draw: (p) => B.ankerwelle({ l1: String(p.l1), l2: String(p.l2), d1: `⌀${p.d1}`, d2: `⌀${p.d2}` }),
    text: (p) => `Beide Sitze sind mit der Schleifzugabe ${l(`t = ${fmt(p.t)} mm`)} (am Durchmesser) vorgedreht. ${l(`b_s = ${p.bs} mm`)}, ${l(`f = ${p.f} mm`)} je Umdrehung, ${l(`a_p = ${fmt(p.ap, 3)} mm`)}, ${v(`v_w = ${p.vw} m/min`)}. Jeder Sitz endet links an einem Ansatz. Die Drehzahl gilt für beide Sitze und wird mit dem vorgedrehten ⌀${fmt(p.d1 + p.t, 1)} mm gerechnet. Berechne a) L_1 (Sitz ⌀${p.d1}), b) L_2 (Sitz ⌀${p.d2}), c) n, d) i mit 2 Schnitten Ausfeuern und e) t_h für beide Sitze.`,
    asks: (p) => { const e = anker(p); return [num('a) L_1', 'mm', e.L1, 1), num('b) L_2', 'mm', e.L2, 1), num('c) n', '1/min', e.n, 1), ganz('d) i', e.i), num('e) t_h', 'min', e.th, 2, 0.03)]; },
    fehler: (p) => {
      const e = anker(p);
      return ohneGleiche([num('', '', e.L1), num('', '', e.L2), num('', '', e.n), ganz('', e.i), num('', '', e.th, 2, 0.03)], [
        { ask: 0, v: wegScheibe(p.l1, p.bs, true), msg: `Das Mass ${p.l1} geht über beide Sitze. Zuerst ${p.l1} − ${p.l2} rechnen.` },
        { ask: 0, v: wegScheibe(p.l1 - p.l2, p.bs, false), msg: 'Mit Ansatz gilt L = l − 2/3 · b_s.' },
        { ask: 1, v: wegScheibe(p.l2, p.bs, false), msg: 'Mit Ansatz gilt L = l − 2/3 · b_s.' },
        { ask: 3, v: e.i - 2, msg: 'Die 2 Schnitte zum Ausfeuern fehlen.' },
        { ask: 3, v: auf(p.t / p.ap) + 2, msg: 't gilt für den Durchmesser. Pro Schnitt nimmt er um 2 · a_p ab.' },
        { ask: 4, v: hauptzeit(e.L1, e.i, e.n, p.f), msg: 'Das ist nur der Sitz links. Der zweite kommt dazu.' }]);
    },
    tipps: () => ['Länge des linken Sitzes = Gesamtmass minus Länge des rechten Sitzes.', 'Mit Ansatz: L = l − 2/3 · b_s. i = t : (2 · a_p) + 2', 't_h = (L_1 + L_2) · i : (n · f)'],
    loesung: (p) => {
      const e = anker(p);
      return [eq('L = l − 2/3 · b_s'), eq('i = t : (2 · a_p) + 2'), eq('t_h = (L_1 + L_2) · i : (n · f)'),
        `a) ${eq(`L_1 = (${p.l1} − ${p.l2}) mm − 2/3 · ${p.bs} mm = ${mm(e.L1, 1)}`)}`, `b) ${eq(`L_2 = ${p.l2} mm − 2/3 · ${p.bs} mm = ${mm(e.L2, 1)}`)}`,
        `c) ${eq(`n = ${p.vw} m/min : (π · ${m(p.d1 + p.t)} m) = ${fmt(e.n, 1)} 1/min`)}`, `d) ${eq(`i = ${fmt(p.t)} mm : (2 · ${fmt(p.ap, 3)} mm) + 2 = ${e.i}`)}`,
        `e) ${eq(`t_h = (${fmt(e.L1, 1)} + ${fmt(e.L2, 1)}) mm · ${e.i} : (${fmt(e.n, 1)} 1/min · ${p.f} mm) = ${z3(e.th)} min`)}`];
    },
  }),

  task({
    id: 'sf21', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('228')}, Nr. 2 und Beispiel`,
    title: 'Tuschierlineal planschleifen',
    gen: erst({ l: 1500, b: 140, t: 0.5, bs: 50, la: 12, vw: 12.6, ap: 0.08, f: 20.5, aus: 2, ansatz: false, vc: 30 }, () => {
      const bs = pick([30, 40, 50, 60]);
      return { l: rng(200, 1500, 50), b: rng(80, 200, 10), t: pick([0.2, 0.3, 0.4, 0.5]), bs, la: pick([12, 15, 20, 30, 40]), vw: rng(10, 30, 1), ap: pick([0.02, 0.04, 0.05, 0.08]), f: bs / 2, aus: 2, ansatz: false, vc: pick([20, 25, 30]) };
    }),
    draw: (p) => B.plan({ L: 'L', l: `l = ${p.l}`, la: `${p.la}`, B: 'B', b: `b = ${p.b}`, bs: 'b_s', bu: 'b_u' }),
    text: (p) => `Die Fläche ${l(`${p.l} mm × ${p.b} mm`)} wird ganz überschliffen. Schleifzugabe ${l(`t = ${fmt(p.t)} mm`)}, ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`b_s = ${p.bs} mm`)}, ${l(`l_a = ${p.la} mm`)}, Quervorschub ${l(`f = ${fmt(p.f, 1)} mm`)} je Hub, ${v(`v_w = ${fmt(p.vw, 1)} m/min`)}. Berechne a) B, b) L, c) die Hubzahl n_H, d) i mit 2 Schnitten Ausfeuern und e) t_h.`,
    asks: (p) => { const e = platte(p); return [num('a) B', 'mm', e.B, 1), num('b) L', 'mm', e.L, 0), num('c) n_H', '1/min', e.nH, 2), ganz('d) i', e.i), num('e) t_h', 'min', e.th, 2, 0.03)]; },
    fehler: (p) => {
      const e = platte(p);
      return ohneGleiche([num('', '', e.B), num('', '', e.L), num('', '', e.nH), ganz('', e.i), num('', '', e.th, 2, 0.03)], [
        { ask: 0, v: wegScheibe(p.b, p.bs, true), msg: 'Das gilt mit Ansatz. Ohne Ansatz: B = b − 1/3 · b_s.' },
        { ask: 1, v: p.l + p.la, msg: 'Anlauf und Überlauf: l_a zweimal dazuzählen.' },
        { ask: 2, v: p.vw / e.L, msg: 'L in Meter einsetzen, weil v_w in m/min ist.' },
        { ask: 3, v: e.i - 2, msg: 'Die 2 Schnitte zum Ausfeuern fehlen.' },
        { ask: 3, v: auf(p.t / (2 * p.ap)) + 2, msg: 'Durch 2 · a_p teilt man nur beim Rundschleifen. Hier ist es eine ebene Fläche.' },
        { ask: 4, v: (e.i / e.nH) * (e.B / p.f), msg: 'Der erste Hub fehlt: B : f + 1.' }]);
    },
    tipps: () => ['B = b − 1/3 · b_s und L = l + 2 · l_a', 'n_H = v_w : L (L in m), i = t : a_p aufrunden, dann + 2', 't_h = i : n_H · (B : f + 1)'],
    loesung: (p) => {
      const e = platte(p);
      return [eq('n_H = v_w : L'), eq('i = t : a_p + 2'), eq('t_h = i : n_H · (B : f + 1)'),
        `a) ${eq(`B = ${p.b} mm − ${p.bs} mm : 3 = ${mm(e.B, 1)}`)}`, `b) ${eq(`L = ${p.l} mm + 2 · ${p.la} mm = ${e.L} mm`)}`,
        `c) ${eq(`n_H = ${fmt(p.vw, 1)} m/min : ${m(e.L)} m = ${fmt(e.nH, 2)} 1/min`)}`, `d) ${eq(`i = ${fmt(p.t)} mm : ${fmt(p.ap)} mm + 2 = ${fz(p.t / p.ap)} + 2`)} → auf ganze Schnitte aufrunden: ${r(`i = ${e.i}`)}`,
        `e) ${eq(`t_h = ${e.i} : ${fmt(e.nH, 2)} 1/min · (${fmt(e.B, 1)} : ${fmt(p.f, 1)} + 1) = ${z3(e.th)} min`)}`,
        `Zusatz: Bei v_c = ${p.vc} m/s ist q = ${p.vc} · 60 : ${fmt(p.vw, 1)} = ${fmt(qVon(p.vc, p.vw), 0)}.`];
    },
  }),

  task({
    id: 'sf22', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${RB('228')}, Nr. 1`,
    title: 'Drei Aufträge aus der Tabelle',
    gen: erst({ z: T_BUCH, o: mische(3) }, () => {
      for (;;) {
        const z = [0, 1, 2].map(() => { const f = pick([16, 20, 25, 30]); return { L: rng(160, 400, 20), B: f * rng(3, 8, 1), f, vw: rng(10, 35, 1), i: rng(5, 14, 1) }; });
        const s = z.map(tZeit).sort((a, b) => b - a);
        if (s[1] / s[0] < 0.92) return { z, o: mische(3) };
      }
    }),
    text: (p) => `Beim Umfangs-Planschleifen liegen drei Aufträge vor.${tab(['', 'a', 'b', 'c'], [['L in mm', ...p.z.map((x) => x.L)], ['B in mm', ...p.z.map((x) => x.B)], ['f in mm', ...p.z.map((x) => x.f)], ['v_w in m/min', ...p.z.map((x) => fmt(x.vw, 1))], ['i', ...p.z.map((x) => x.i)]])}Berechne die Hauptnutzungszeit t_h für a, b und c. Welcher Auftrag dauert am längsten?`,
    asks: (p) => { const t = p.z.map(tZeit), k = t.indexOf(Math.max(...t)); return [...t.map((x, j) => num(`${'abc'[j]}) t_h`, 'min', x, 2, 0.03)), wahl('am längsten', p.o, `Auftrag ${'abc'[k]}`, [0, 1, 2].filter((j) => j !== k).map((j) => [`Auftrag ${'abc'[j]}`, `Er dauert nur ${z3(t[j])} min.`]))]; },
    fehler: (p) => ohneGleiche(p.z.map((x) => num('', '', tZeit(x), 2, 0.03)), p.z.flatMap((x, j) => [{ ask: j, v: (x.i / hubzahl(x.vw, x.L)) * (x.B / x.f), msg: 'Der erste Hub fehlt: B : f + 1.' }, { ask: j, v: tZeit(x) / x.i, msg: 'Das ist nur ein Schnitt. Mal i rechnen.' }])),
    tipps: () => ['Pro Auftrag zuerst die Hubzahl: n_H = v_w : L, L in m.', 'Anzahl Hübe pro Schnitt: B : f + 1', 't_h = i : n_H · (B : f + 1)'],
    loesung: (p) => [eq('n_H = v_w : L'), eq('t_h = i : n_H · (B : f + 1)'), ...p.z.map((x, j) => `${'abc'[j]}) ${eq(`n_H = ${fmt(x.vw, 1)} : ${m(x.L)} = ${fmt(hubzahl(x.vw, x.L), 1)} 1/min; t_h = ${x.i} : ${fmt(hubzahl(x.vw, x.L), 1)} · (${x.B} : ${x.f} + 1) = ${z3(tZeit(x))} min`)}`), 'Lange Zeiten entstehen durch viele Schnitte und viele Hübe quer.'],
  }),

  task({
    id: 'sf23', karte: 'zeit', stufe: 3, familie: 'kette', src: `${RB('286')}, Nr. 7`,
    title: 'Führungsleiste mit Ansatz planschleifen',
    gen: erst({ l: 160, la: 25, b: 40, bs: 32, t: 0.4, ap: 0.07, f: 6, vw: 16, aus: 0, ansatz: true }, () => { const bs = pick([20, 25, 32]); return { l: rng(120, 400, 10), la: pick([15, 20, 25]), b: bs + rng(8, 40, 2), bs, t: pick([0.2, 0.3, 0.4]), ap: pick([0.03, 0.05, 0.06, 0.07]), f: pick([5, 6, 8, 10]), vw: rng(10, 25, 1), aus: 0, ansatz: true }; }),
    draw: (p) => B.plan({ ansatz: true, L: 'L', l: `l = ${p.l}`, la: `${p.la}`, B: 'B', b: `b = ${p.b}`, bs: `b_s = ${p.bs}`, bu: 'b_u' }),
    text: (p) => `Die Gleitfläche einer Führungsleiste (${l(`l = ${p.l} mm`)}, ${l(`b = ${p.b} mm`)}) grenzt an einen Ansatz. Schleifzugabe ${l(`t = ${fmt(p.t)} mm`)}, ${l(`a_p = ${fmt(p.ap)} mm`)}, ${l(`f = ${p.f} mm`)} je Hub, ${l(`l_a = ${p.la} mm`)}, ${v(`v_w = ${p.vw} m/min`)}. Berechne a) L, b) B, c) n_H, d) i <b>ohne</b> Ausfeuern und e) t_h.`,
    asks: (p) => { const e = platte(p); return [num('a) L', 'mm', e.L, 0), num('b) B', 'mm', e.B, 1), num('c) n_H', '1/min', e.nH, 1), ganz('d) i', e.i), num('e) t_h', 'min', e.th, 2, 0.03)]; },
    fehler: (p) => {
      const e = platte(p);
      return ohneGleiche([num('', '', e.L), num('', '', e.B), num('', '', e.nH), ganz('', e.i), num('', '', e.th, 2, 0.03)], [
        { ask: 1, v: wegScheibe(p.b, p.bs, false), msg: 'Am Ansatz ist kein Überlauf möglich: B = b − 2/3 · b_s.' },
        { ask: 0, v: p.l + p.la, msg: 'Anlauf und Überlauf: l_a zweimal dazuzählen.' },
        { ask: 3, v: e.i + 2, msg: 'Hier ist ohne Ausfeuern gefragt.' },
        { ask: 3, v: e.i - 1, msg: 'Aufrunden: Sonst bleibt noch Zugabe stehen.' },
        { ask: 4, v: (e.i / e.nH) * (e.B / p.f), msg: 'Der erste Hub fehlt: B : f + 1.' }]);
    },
    tipps: () => ['L = l + 2 · l_a', 'Mit Ansatz: B = b − 2/3 · b_s. i = t : a_p, aufrunden.', 't_h = i : n_H · (B : f + 1)'],
    loesung: (p) => {
      const e = platte(p);
      return [eq('B = b − 2/3 · b_s'), eq('n_H = v_w : L'), eq('t_h = i : n_H · (B : f + 1)'), `a) ${eq(`L = ${p.l} mm + 2 · ${p.la} mm = ${e.L} mm`)}`, `b) ${eq(`B = ${p.b} mm − 2/3 · ${p.bs} mm = ${mm(e.B, 1)}`)}`, `c) ${eq(`n_H = ${p.vw} m/min : ${m(e.L)} m = ${fmt(e.nH, 1)} 1/min`)}`,
        `d) ${eq(`i = ${fmt(p.t)} mm : ${fmt(p.ap)} mm = ${fz(p.t / p.ap)}`)} → auf ganze Schnitte aufrunden: ${r(`i = ${e.i}`)}`, `e) ${eq(`t_h = ${e.i} : ${fmt(e.nH, 1)} 1/min · (${fmt(e.B, 1)} : ${p.f} + 1) = ${z3(e.th)} min`)}`];
    },
  }),

  task({
    id: 'sf24', karte: 'zeit', stufe: 3, familie: 'kette', knobel: true, src: `${RB('286')}, Nr. 8; ${TB('110')}`,
    title: 'Nut auf Toleranzmitte schleifen',
    gen: erst({ l: 680, la: 40, vw: 18, b0: 21.6, b: 22, a: 0.03 }, () => { const b = pick([20, 22, 25, 28, 32, 36, 40]); return { l: rng(200, 700, 20), la: pick([20, 30, 40]), vw: rng(10, 25, 1), b0: +(b - pick([0.3, 0.4, 0.5])).toFixed(1), b, a: pick([0.02, 0.03, 0.04, 0.05]) }; }),
    draw: (p) => B.nut({ b: `${p.b} P6`, a: 'a' }),
    text: (p) => { const e = nutR(p); return `Eine Nut ist auf ${l(`${fmt(p.b0, 1)} mm`)} vorgefräst. Sie wird auf ${l(`${p.b} P6`)} geschliffen (Abmasse ${n0(e.es * 1000).replace('-', '−')} / ${n0(e.ei * 1000).replace('-', '−')} µm), und zwar auf die <b>Mitte</b> zwischen Mindest- und Höchstmass. Zustellung ${l(`a = ${fmt(p.a)} mm`)} je Schnitt, 1 Hub je Schnitt. ${l(`l = ${p.l} mm`)}, ${l(`l_a = ${p.la} mm`)}, ${v(`v_w = ${p.vw} m/min`)}. Berechne a) L, b) n_H, c) das Zielmass der Nut, d) i mit 2 Schnitten Ausfeuern und e) t_h.`; },
    asks: (p) => { const e = nutR(p); return [num('a) L', 'mm', e.L, 0), num('b) n_H', '1/min', e.nH, 1), { ...num('c) Zielmass', 'mm', e.bm, 4), tol: 0.00003 }, ganz('d) i', e.i), num('e) t_h', 'min', e.th, 2, 0.03)]; },
    fehler: (p) => {
      const e = nutR(p);
      return [
        { ask: 2, v: p.b, msg: 'P6 liegt ganz unter dem Nennmass. Die Mitte der beiden Abmasse dazurechnen.' },
        { ask: 2, v: p.b - (e.es + e.ei) / 2, msg: 'Die Abmasse sind negativ: Das Zielmass ist kleiner als das Nennmass.' },
        { ask: 3, v: e.i - 2, msg: 'Die 2 Schnitte zum Ausfeuern fehlen.' },
        ...(auf((e.bm - p.b0) / (2 * p.a)) + 2 !== e.i ? [{ ask: 3, v: auf((e.bm - p.b0) / (2 * p.a)) + 2, msg: 'Die Scheibe schleift pro Schnitt nur eine Seite der Nut. Durch a teilen, nicht durch 2 · a.' }] : [])];
    },
    tipps: () => ['Zielmass = Nennmass + (oberes Abmass + unteres Abmass) : 2', 'i = (Zielmass − vorgefräste Breite) : a, aufrunden, dann + 2', '1 Hub je Schnitt: t_h = i : n_H'],
    loesung: (p) => {
      const e = nutR(p);
      return [eq('Zielmass = Nennmass + (ES + EI) : 2'), eq('t_h = i : n_H'), `a) ${eq(`L = ${p.l} mm + 2 · ${p.la} mm = ${e.L} mm`)}`, `b) ${eq(`n_H = ${p.vw} m/min : ${m(e.L)} m = ${fmt(e.nH, 1)} 1/min`)}`,
        `c) ${eq(`${p.b} mm + (${richtig(e.es, -1)} ${richtig(e.ei, -1)}) mm : 2 = ${mm(e.bm, 4)}`)}`, `d) ${eq(`i = (${fmt(e.bm, 4)} − ${fmt(p.b0, 1)}) mm : ${fmt(p.a)} mm + 2 = ${fz((e.bm - p.b0) / p.a)} + 2`)} → auf ganze Schnitte aufrunden: ${r(`i = ${e.i}`)}`, `e) ${eq(`t_h = ${e.i} : ${fmt(e.nH, 1)} 1/min = ${z3(e.th)} min`)}`];
    },
  }),

  task({
    id: 'sf25', karte: 'zeit', stufe: 2, familie: 'fehler', src: `${RB('225–226')}, ${TB('355')}`,
    title: 'Fehler finden: Schnitte und Vorschubweg',
    gen: () => ({ e: rng(0, 3, 1), d: pick([30, 40, 50, 60]), zu: pick([0.16, 0.24, 0.4]), ap: pick([0.02, 0.04]), l: rng(150, 400, 10), bs: pick([30, 60]), vw: rng(12, 20, 1), o: mische(4) }),
    draw: (p) => B.rund({ ansatz: true, L: 'L', l: `l = ${p.l}`, bs: `b_s = ${p.bs}`, d: `⌀${p.d}` }),
    text: (p) => {
      const d1 = p.d + p.zu, i = p.zu / p.ap;
      const I = p.e === 0 ? `i = (${fmt(d1, 2)} − ${p.d}) : ${fmt(p.ap)} + 2 = ${fmt(i + 2)}` : p.e === 1 ? `i = (${fmt(d1, 2)} − ${p.d}) : (2 · ${fmt(p.ap)}) = ${fmt(i / 2)}` : `i = (${fmt(d1, 2)} − ${p.d}) : (2 · ${fmt(p.ap)}) + 2 = ${fmt(i / 2 + 2)}`;
      const L = p.e === 2 ? `L = ${p.l} − 1/3 · ${p.bs} = ${p.l - p.bs / 3}` : `L = ${p.l} − 2/3 · ${p.bs} = ${p.l - (2 * p.bs) / 3}`;
      const N = p.e === 3 ? `n = ${p.vw} · 60 : (π · ${m(d1)}) = ${n0(nWerk(p.vw, d1) * 60)}` : `n = ${p.vw} : (π · ${m(d1)}) = ${n0(nWerk(p.vw, d1))}`;
      return `Eine Welle <b>mit Ansatz</b> wird von ${l(`⌀${fmt(d1, 2)} mm`)} auf ${l(`⌀${p.d} mm`)} geschliffen: ${l(`a_p = ${fmt(p.ap)} mm`)}, ${v(`v_w = ${p.vw} m/min`)}, mit Ausfeuern. Noah rechnet:<br>${eq(I)}<br>${eq(L)}<br>${eq(N)}<br>Eine Zeile hat einen Fehler. Welchen?`;
    },
    asks: (p) => {
      const F: [string, string][] = [['i: Es muss durch 2 · a_p geteilt werden', 'Diese Zeile teilt schon durch 2 · a_p.'], ['i: Die 2 Schnitte zum Ausfeuern fehlen', 'Die «+ 2» steht in der Zeile.'], ['L: Es muss 2/3 statt 1/3 · b_s heissen', 'Mit Ansatz gilt 2/3 · b_s. Das steht so da.'], ['n: v_w darf nicht mal 60 gerechnet werden', 'v_w ist in m/min und wurde nicht umgerechnet.']];
      return [wahl('Fehler', p.o, F[p.e][0], F.filter((_, i) => i !== p.e))];
    },
    tipps: () => ['Vergleiche Zeile für Zeile mit der Formelkarte.', 'Durchmesser: Pro Schnitt nimmt er um 2 · a_p ab. Ausfeuern: + 2.', 'Mit Ansatz 2/3 · b_s. v_w ist schon in m/min.'],
    loesung: (p) => [`Richtig: ${r(['Es muss durch 2 · a_p geteilt werden.', 'Die 2 Schnitte zum Ausfeuern fehlen.', 'Mit Ansatz gilt 2/3 · b_s.', 'v_w ist schon in m/min. Mal 60 rechnet man nur v_c in m/s.'][p.e])}`, eq('i = (d_1 − d) : (2 · a_p) + 2'), eq('L = l − 2/3 · b_s'), eq('n = v_w : (π · d_1)')],
  }),

  task({
    id: 'sf26', karte: 'zeit', stufe: 3, familie: 'umgekehrt', src: `${RB('227')}, ${TB('355')}`,
    title: 'Welcher Quervorschub passt zur Zeit?',
    gen: () => { const bs = pick([30, 40, 50, 60]), k = pick([0.35, 0.6, 0.75, 0.95]), f = bs * k, nH = rng(20, 60, 2), i = rng(5, 12, 1), B0 = rng(120, 260, 10); return { bs, k, nH, i, B: B0, t: +zeitPlan(i, nH, B0, f).toFixed(3), o: mische(4) }; },
    text: (p) => `Eine Platte wird umfangs-plangeschliffen: ${l(`B = ${p.B} mm`)}, ${l(`b_s = ${p.bs} mm`)}, i = ${p.i} Schnitte, ${v(`n_H = ${p.nH} 1/min`)}. Die Hauptnutzungszeit soll ${fmt(p.t, 3)} min sein. a) Welchen Quervorschub f braucht es? b) Wie beurteilst du diesen Wert? Schlichten: ½ bis ⅔ · b_s. Schruppen: ⅔ bis ⅘ · b_s.`,
    asks: (p) => {
      const f = p.B / ((p.t * p.nH) / p.i - 1), x = f / p.bs, k = x < 0.5 ? 0 : x < 0.66 ? 1 : x < 0.8 ? 2 : 3;
      const O = ['Zu klein für beide Bereiche', 'Passt gut zum Schlichten', 'Passt gut zum Schruppen', 'Zu gross für beide Bereiche'];
      return [num('a) f', 'mm', f, 1, 0.03), wahl('b) Urteil', p.o, O[k], O.filter((_, i) => i !== k).map((t) => [t, `f : b_s = ${fmt(x, 2)}. Mit ½ = 0,5, ⅔ = 0,67 und ⅘ = 0,8 vergleichen.`]))];
    },
    fehler: (p) => ohneGleiche([num('', '', p.B / ((p.t * p.nH) / p.i - 1), 1, 0.03)], [{ ask: 0, v: (p.B * p.i) / (p.t * p.nH), msg: 'Das «+ 1» für den ersten Hub zuerst abziehen.' }]),
    tipps: () => ['t_h = i : n_H · (B : f + 1). Zuerst die Klammer ausrechnen.', 'B : f + 1 = t_h · n_H : i', 'f = B : (t_h · n_H : i − 1), dann f : b_s'],
    loesung: (p) => { const kl = (p.t * p.nH) / p.i, f = p.B / (kl - 1); return [eq('f = B : (t_h · n_H : i − 1)'), `a) ${eq(`t_h · n_H : i = ${fmt(p.t, 3)} · ${p.nH} : ${p.i} = ${fmt(kl, 2)}`)} und ${eq(`f = ${p.B} mm : (${fmt(kl, 2)} − 1) = ${mm(f, 1)}`)}`, `b) ${eq(`f : b_s = ${fmt(f, 1)} : ${p.bs} = ${fmt(f / p.bs, 2)}`)}: ${r(f / p.bs < 0.5 ? 'zu klein, unnötig langsam' : f / p.bs < 0.66 ? 'gut zum Schlichten' : f / p.bs < 0.8 ? 'gut zum Schruppen' : 'zu gross, Streifen bleiben ungenau')}`]; },
  }),
];
