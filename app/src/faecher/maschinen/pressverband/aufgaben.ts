// Aufgaben «Pressverband und Nieten»: Längenänderung, Übermass, Fügetemperatur, Pressverbindung herstellen, Nieten.
// Quellen: TB S. 51, RB S. 123 und 130–132, NA S. 98–112, Klausur 1 MT «Niet- und Pressverbindung» (Nr. 1–12).
// Alle Werte (α_l, ISO-Abmasse) kommen aus daten.ts, dort mit Seitenangabe. Jedes Resultat wird hier gerechnet.
// Prüfungsstil (Klausur): Gegeben / Gesucht / Lösung. Übermass als positive Zahl wie in der Klausur (Welle − Bohrung).
import { task, type ChoiceAsk, type ErklEigen, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, reihen, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { tabelle } from '../../zeichnung/passungen/bilder';
import * as B from './bilder';
import {
  ALPHA_WAELZLAGER, BEREICH_TEXT, BOHRUNG, WELLE, WERKSTOFF, aenderung, alphaText, bereich, fuegen, lochleibung,
  passtoleranz, su, uebermass, type Abmass, type Werkstoff, type WelleKl,
} from './daten';

type Bild = () => SVGSVGElement;
const E = (...s: [string, Bild?][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;

/** Zufall mit Bedingung. */
function bis<P>(z: () => P, ok: (p: P) => boolean): () => P {
  return () => {
    for (let i = 0; i < 300; i++) {
      const p = z();
      if (ok(p)) return p;
    }
    return z();
  };
}

/** Auswahl A, B, C … in fester Reihenfolge (Buchstaben im Bild). */
function buchstabe(k: string, n: number, richtig: number, why: (i: number) => string): ChoiceAsk {
  const opts = 'ABCD'.slice(0, n).split('');
  return { kind: 'choice', k, opts, a: richtig, why: opts.map((_, i) => (i === richtig ? undefined : why(i))) };
}

const UG = 'Ü<sub>g</sub>';
const UK = 'Ü<sub>k</sub>';
const A_ST = WERKSTOFF.stahl.a;
const aT = (a: number) => alphaText(a) + ' 1/K';
/** Grenzmass in mm mit drei Stellen, ohne Kürzen: 40,000 */
const gm = (x: number) => x.toFixed(3).replace('.', ',');
/** µm-Zahl als Summand: negative Werte in Klammern. */
const umK = (x: number) => (x < 0 ? `(−${-x} µm)` : `${x} µm`);
/** Temperatur mit echtem Minuszeichen. */
const grad = (x: number, d = 2) => fmt(x, d).replace('-', '−');
/** Toleranz für Temperaturen: relativ 1,5 %, mindestens 1 % von Δt (sonst wird es nahe 0 °C zu streng). */
const tolT = (t2: number, dt: number) => Math.max(0.015, (0.01 * dt) / Math.abs(t2));
const H7 = (n: number) => BOHRUNG[bereich(n)].H7;
const W6 = (n: number, kl: WelleKl) => WELLE[bereich(n)][kl];
const NENN = [20, 25, 30, 35, 40, 45, 50];
const NENN_ALLE = [8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50];

const RB = 'nach Rechenbuch Metall S. 132';
const KL = 'nach Klausur Niet- und Pressverbindung';
const NA = 'nach Normen-Auszug Tab. 106/1 und 107/1';
/** Werkstoff im Dativ für «aus …»: unlegiertem Stahl, Gusseisen. */
const AUS: Record<Werkstoff, string> = { stahl: 'unlegiertem Stahl', guss: 'Gusseisen', alu: 'Aluminium', cuzn: 'CuZn-Legierung', legiert: 'legiertem Stahl' };
/** Hinweis für negativ eingegebene Übermasse (Normen-Auszug: Bohrung − Welle). */
const NEG = 'Im Normen-Auszug steht das Übermass negativ (Bohrung − Welle). Hier rechnen wir wie in der Klausur: Welle − Bohrung, also positiv.';
const KREATIV = 'Kreativ';
const EIGEN = 'Eigene Variante';

type Pass = { n: number; kl: 'r6' | 's6' };
const PASS: () => Pass = () => ({ n: pick(NENN), kl: pick(['r6', 's6'] as const) });
const abm = (n: number, kl: WelleKl) => {
  const b = H7(n), w = W6(n, kl);
  return `H7 ${su(b[1])}/${su(b[0])} µm, ${kl} ${su(w[1])}/${su(w[0])} µm`;
};

export const AUFGABEN: Task[] = [
  // =====================================================================
  // Längen- und Durchmesseränderung
  // =====================================================================

  task({
    id: 'pv1', karte: 'laenge', stufe: 1, familie: 'rechnen', src: 'nach Rechenbuch Metall S. 131 (Beispiel)',
    title: 'Dampfleitung: Länge und Durchmesser',
    gen: erst({ l1: 30, d1: 40, t1: 15, t2: 215 }, () => ({ l1: pick([12, 20, 25, 30, 40, 50]), d1: pick([25, 40, 60, 80, 100]), t1: pick([10, 15, 20]), t2: pick([120, 150, 180, 215, 250]) })),
    draw: (p) => B.stabDehnung({ teil: 'Dampfleitung', rohr: true, l1: `l_1 = ${p.l1} m`, dl: 'Δl = ?', t1: `t_1 = ${p.t1} °C`, t2: `t_2 = ${p.t2} °C` }),
    text: (p) => `Eine Dampfleitung aus unlegiertem Stahl ist bei ${v('t_1 = ' + p.t1 + ' °C')} genau ${l('l_1 = ' + p.l1 + ' m')} lang. Ihr Aussendurchmesser ist ${l('d_1 = ' + p.d1 + ' mm')}. Im Betrieb wird sie ${v('t_2 = ' + p.t2 + ' °C')} warm. α_l = ${aT(A_ST)}. Berechne a) die Längenänderung Δl und b) die Durchmesseränderung Δd, beide in mm.`,
    asks: (p) => {
      const dt = p.t2 - p.t1;
      return [{ k: 'a) Δl', unit: 'mm', v: aenderung(A_ST, p.l1 * 1000, dt), d: 1 }, { k: 'b) Δd', unit: 'mm', v: aenderung(A_ST, p.d1, dt), d: 4 }];
    },
    fehler: (p) => [
      { ask: 0, v: aenderung(A_ST, p.l1, p.t2 - p.t1), msg: 'Setze l_1 in mm ein (1 m = 1000 mm), dann kommt Δl in mm heraus.' },
      { ask: 0, v: aenderung(A_ST, p.l1 * 1000, p.t2), msg: 'Du hast t_2 statt Δt genommen. Zuerst Δt = t_2 − t_1 rechnen.' },
      { ask: 1, v: aenderung(A_ST, p.d1, p.t2), msg: 'Du hast t_2 statt Δt genommen. Zuerst Δt = t_2 − t_1 rechnen.' },
    ],
    tipps: (p) => [
      'Formel: Δl = α_l · l_1 · Δt. Für den Durchmesser gleich: Δd = α_l · d_1 · Δt.',
      `Zuerst die Temperaturänderung: Δt = t_2 − t_1 = ${p.t2} °C − ${p.t1} °C = ${p.t2 - p.t1} K.`,
      `Länge in mm: ${p.l1} m = ${fmt(p.l1 * 1000)} mm.`,
    ],
    loesung: (p) => {
      const dt = p.t2 - p.t1, dl = aenderung(A_ST, p.l1 * 1000, dt), dd = aenderung(A_ST, p.d1, dt);
      return [
        eq(`Δt = t_2 − t_1 = ${p.t2} °C − ${p.t1} °C = ${dt} K`),
        `a) ${eq(`Δl = α_l · l_1 · Δt = ${aT(A_ST)} · ${fmt(p.l1 * 1000)} mm · ${dt} K = ${fmt(dl, 1)} mm`)}`,
        `b) ${eq(`Δd = α_l · d_1 · Δt = ${aT(A_ST)} · ${p.d1} mm · ${dt} K = ${fmt(dd, 4)} mm`)}`,
        `Kontrolle mit der Faustregel (1,2 mm pro m und 100 K): ${p.l1} · 1,2 mm · ${fmt(dt / 100)} ≈ ${fmt(1.2 * p.l1 * dt / 100, 0)} mm.`,
      ];
    },
    erklaerung: (p) => {
      const dt = p.t2 - p.t1, dl = aenderung(A_ST, p.l1 * 1000, dt), dd = aenderung(A_ST, p.d1, dt);
      const b = (dlT: string) => () => B.stabDehnung({ teil: 'Dampfleitung', rohr: true, l1: `l_1 = ${p.l1} m`, dl: dlT, t1: `t_1 = ${p.t1} °C`, t2: `t_2 = ${p.t2} °C` });
      return E(
        [gg(`l_1 = ${p.l1} m, d_1 = ${p.d1} mm, t_1 = ${p.t1} °C, t_2 = ${p.t2} °C, α_l = ${aT(A_ST)}`, 'Δl und Δd in mm'), b('Δl = ?')],
        [`Die Temperatur steigt um Δt = ${p.t2} − ${p.t1} = ${dt} K. Eine Differenz in °C ist gleich gross wie in K.`, b('Δl = ?')],
        [`Länge in mm umrechnen: ${p.l1} m = ${fmt(p.l1 * 1000)} mm. Dann Δl = α_l · l_1 · Δt = ${fmt(dl, 1)} mm.`, b(`Δl = ${fmt(dl, 1)} mm`)],
        [`Der Durchmesser wächst mit der gleichen Formel: Δd = α_l · d_1 · Δt = ${fmt(dd, 4)} mm. Das ist sehr wenig, weil d_1 klein ist.`, b(`Δl = ${fmt(dl, 1)} mm`)],
        [`Kontrolle: Stahl wird pro Meter und 100 K etwa 1,2 mm länger. ${p.l1} m und ${dt} K geben etwa ${fmt(1.2 * p.l1 * dt / 100, 0)} mm. Passt.`, b(`Δl = ${fmt(dl, 1)} mm`)],
      );
    },
  }),

  task({
    id: 'pv2', karte: 'laenge', stufe: 1, familie: 'schaetzen', src: KREATIV,
    title: 'Kopfrechnen: Faustregel für Stahl',
    gen: () => ({ teil: pick(['Brücke', 'Kranbahn', 'Rohrleitung', 'Schiene']), lm: pick([5, 10, 20, 25, 50]), dt: pick([20, 30, 40, 50, 60, 80]) }),
    draw: (p) => B.stabDehnung({ teil: p.teil, l1: `l_1 = ${p.lm} m`, dl: 'Δl ≈ ?', t1: 't_1', t2: `t_1 + ${p.dt} K` }),
    text: (p) => `Faustregel: Stahl wird pro Meter Länge und pro 100 K etwa ${l('1,2 mm')} länger. Eine ${p.teil} aus Stahl ist ${l(p.lm + ' m')} lang. Sie wird um ${v('Δt = ' + p.dt + ' K')} wärmer. Schätze Δl im Kopf.`,
    asks: (p) => [{ k: 'Δl ≈', unit: 'mm', v: (1.2 * p.lm * p.dt) / 100, tol: 0.05 }],
    fehler: (p) => [
      { ask: 0, v: 1.2 * p.lm * p.dt, msg: 'Die Faustregel gilt pro 100 K. Teile Δt durch 100.' },
      { ask: 0, v: (12 * p.lm * p.dt) / 100, msg: 'Es sind 1,2 mm pro Meter und 100 K, nicht 12 mm.' },
    ],
    tipps: (p) => ['1,2 mm pro Meter und pro 100 K.', `Für 100 K: ${p.lm} · 1,2 mm = ${fmt(1.2 * p.lm)} mm.`, `Für ${p.dt} K: mal ${fmt(p.dt / 100)}.`],
    loesung: (p) => [
      eq('Δl = α_l · l_1 · Δt'),
      `Woher die Faustregel kommt: 1 m = 1000 mm. ${aT(A_ST)} · 1000 mm · 100 K = ${fmt(aenderung(A_ST, 1000, 100), 2)} mm ≈ 1,2 mm.`,
      `Δl ≈ 1,2 mm · ${p.lm} · ${fmt(p.dt / 100)} = ${fmt((1.2 * p.lm * p.dt) / 100)} mm`,
      `Genau gerechnet mit α_l = ${aT(A_ST)}: ${fmt(aenderung(A_ST, p.lm * 1000, p.dt))} mm. Die Schätzung reicht.`,
    ],
  }),

  task({
    id: 'pv3', karte: 'laenge', stufe: 2, familie: 'rechnen', src: RB + ' Nr. 2',
    title: 'Schiene im Sommer und im Winter',
    gen: erst({ lm: 6, ta: 38, tb: -15 }, () => ({ lm: pick([6, 12, 15, 18]), ta: pick([35, 38, 40, 45, 50]), tb: pick([-20, -15, -10, -5]) })),
    draw: (p) => B.stabDehnung({ teil: 'Schiene', l1: `l_1 = ${p.lm} m`, dl: 'Δl = ?', t1: 't_1 = 20 °C', t2: `t_2 = ${p.ta} °C` }),
    text: (p) => `Eine Schiene aus unlegiertem Stahl ist bei ${v('t_1 = 20 °C')} genau ${l('l_1 = ' + p.lm + ' m')} lang. α_l = ${aT(A_ST)}. a) Um wie viel mm wird sie bei ${v(p.ta + ' °C')} länger? b) Um wie viel mm wird sie bei ${v(grad(p.tb, 0) + ' °C')} kürzer?`,
    asks: (p) => [
      { k: 'a) Verlängerung Δl', unit: 'mm', v: aenderung(A_ST, p.lm * 1000, p.ta - 20), d: 3 },
      { k: 'b) Verkürzung Δl', unit: 'mm', v: aenderung(A_ST, p.lm * 1000, 20 - p.tb), d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: aenderung(A_ST, p.lm * 1000, p.ta), msg: 'Du hast t_2 statt Δt genommen. Δt = t_2 − t_1.' },
      { ask: 1, v: aenderung(A_ST, p.lm * 1000, -p.tb), msg: `Δt = t_1 − t_2 = 20 °C − (${grad(p.tb, 0)} °C) = ${20 - p.tb} K. Minus minus gibt plus.` },
    ],
    tipps: (p) => ['Δl = α_l · l_1 · Δt mit l_1 in mm.', `a) Δt = ${p.ta} °C − 20 °C = ${p.ta - 20} K.`, `b) Von 20 °C bis ${grad(p.tb, 0)} °C sind es ${20 - p.tb} K.`],
    loesung: (p) => [
      `a) ${eq(`Δt = t_2 − t_1 = ${p.ta} °C − 20 °C = ${p.ta - 20} K`)}`,
      `a) ${eq(`Δl = α_l · l_1 · Δt = ${aT(A_ST)} · ${fmt(p.lm * 1000)} mm · ${p.ta - 20} K = ${fmt(aenderung(A_ST, p.lm * 1000, p.ta - 20), 3)} mm`)}`,
      `b) ${eq(`Δt = t_1 − t_2 = 20 °C − (${grad(p.tb, 0)} °C) = ${20 - p.tb} K`)}`,
      `b) ${eq(`Δl = ${aT(A_ST)} · ${fmt(p.lm * 1000)} mm · ${20 - p.tb} K = ${fmt(aenderung(A_ST, p.lm * 1000, 20 - p.tb), 3)} mm`)}`,
      'Darum lässt man zwischen Schienen eine Lücke (Stossfuge) oder schweisst sie unter Spannung zusammen.',
    ],
  }),

  task({
    id: 'pv4', karte: 'laenge', stufe: 2, familie: 'kette', src: RB + ' Nr. 5',
    title: 'Getriebewelle zwischen zwei Lagern',
    gen: erst({ L: 420, w: 45, k: 15, ...reihen() }, () => ({ L: pick([300, 420, 500, 650, 800]), w: pick([30, 40, 45, 50, 60]), k: pick([10, 15, 20]), ...reihen() })),
    draw: (p) => B.getriebewelle({ L: `l_1 = ${p.L} mm`, dl: 'Δl = ?' }),
    text: (p) => `Eine Getriebewelle aus unlegiertem Stahl hat den Lagerabstand ${l('l_1 = ' + p.L + ' mm')}. Im Betrieb wird sie um ${v(p.w + ' K')} wärmer. Im Winter steht sie still und ist ${v(p.k + ' K')} kälter als beim Einbau. α_l = ${aT(A_ST)}. a) Um wie viel wird sie im Betrieb länger? b) Um wie viel wird sie im Winter kürzer? c) Welches Lager muss das aufnehmen?`,
    asks: (p) => [
      { k: 'a) Δl warm', unit: 'mm', v: aenderung(A_ST, p.L, p.w), d: 4 },
      { k: 'b) Δl kalt', unit: 'mm', v: aenderung(A_ST, p.L, p.k), d: 4 },
      wahl('c) Lager', p.o[0], 'Das Loslager', [
        ['Das Festlager', 'Das Festlager hält die Welle in Längsrichtung fest. Es darf nicht nachgeben.'],
        ['Beide Lager gleich stark', 'Dann wäre die Welle in Längsrichtung nicht mehr geführt.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: aenderung(A_ST, p.L / 1000, p.w), msg: 'Setze l_1 in mm ein. Dann kommt Δl in mm heraus.' }],
    tipps: (p) => ['Δl = α_l · l_1 · Δt', `a) ${aT(A_ST)} · ${p.L} mm · ${p.w} K`, 'Ein Lager hält die Welle fest, das andere lässt sie wandern.'],
    loesung: (p) => [
      `a) ${eq(`Δl = α_l · l_1 · Δt = ${aT(A_ST)} · ${p.L} mm · ${p.w} K = ${fmt(aenderung(A_ST, p.L, p.w), 4)} mm`)}`,
      `b) ${eq(`Δl = ${aT(A_ST)} · ${p.L} mm · ${p.k} K = ${fmt(aenderung(A_ST, p.L, p.k), 4)} mm`)}`,
      'c) Das Loslager lässt die Welle in Längsrichtung wandern. Das Festlager hält sie fest.',
      'Ohne Loslager würde sich die Welle verspannen. Die Lager würden heiss und fallen früh aus.',
    ],
  }),

  task({
    id: 'pv5', karte: 'laenge', stufe: 3, familie: 'kette', src: RB + ' Nr. 9',
    title: 'Welle warm gemessen: im Mass?',
    gen: erst({ d: 35, dm: 35.001, t: 65, ...reihen() }, bis(() => {
      const d = pick(NENN), W = W6(d, 'h6'), t = pick([40, 45, 50, 55, 60, 65, 70]);
      const lage = pick([0, 1, 2]);
      const x = lage === 0 ? W[0] - rng(3, 8, 1) : lage === 2 ? W[1] + rng(3, 8, 1) : rng(W[0] + 3, W[1] - 3, 1);
      const dm = Math.round((d + x / 1000) * (1 + A_ST * (t - 20)) * 1000) / 1000;
      return { d, dm, t, ...reihen() };
    }, (p) => {
      const c = warm(p);
      return Math.min(Math.abs(c.d20 - c.lo), Math.abs(c.d20 - c.hi)) > 0.002;
    })),
    draw: (p) => B.welleMessen({ d: gm(p.dm), t: `${p.t} °C`, zeichnung: `Zeichnung: Ø${p.d} h6 (Masse gelten bei 20 °C)` }),
    text: (p) => {
      const W = W6(p.d, 'h6');
      return `Eine Welle aus unlegiertem Stahl ist mit Ø${p.d} h6 bemasst. Direkt nach dem Drehen ist sie noch ${v(p.t + ' °C')} warm. Die Messschraube zeigt ${l(gm(p.dm) + ' mm')}. Masse auf der Zeichnung gelten bei 20 °C. h6 (${BEREICH_TEXT[bereich(p.d)]}): es = 0, ei = ${su(W[0])} µm. α_l = ${aT(A_ST)}. a) Um wie viel wird der Durchmesser beim Abkühlen auf 20 °C kleiner? b) Welches Mass hat die Welle bei 20 °C? c) Ist die Welle in Ordnung?`;
    },
    asks: (p) => {
      const c = warm(p);
      return [
        { k: 'a) Δd', unit: 'mm', v: c.dd, d: 4 },
        { k: 'b) d bei 20 °C', unit: 'mm', v: c.d20, d: 3, tol: 0.0006 / c.d20 },
        wahl('c) Urteil', p.o[0], ['Zu klein: Ausschuss', 'Im Mass: in Ordnung', 'Zu gross: nacharbeiten'][c.lage], [0, 1, 2].filter((i) => i !== c.lage).map((i) => [
          ['Zu klein: Ausschuss', 'Im Mass: in Ordnung', 'Zu gross: nacharbeiten'][i],
          `Vergleiche ${fmt(c.d20, 3)} mm mit den Grenzmassen ${gm(c.lo)} mm und ${gm(c.hi)} mm.`,
        ] as [string, string])),
      ];
    },
    fehler: (p) => {
      const c = warm(p);
      return [
        { ask: 0, v: aenderung(A_ST, p.dm, p.t), msg: `Die Welle kühlt nur bis 20 °C ab. Δt = ${p.t} °C − 20 °C.` },
        { ask: 1, v: p.dm + c.dd, msg: 'Beim Abkühlen wird die Welle kleiner, nicht grösser.' },
      ];
    },
    tipps: (p) => ['Erst Δd mit Δd = α_l · d_1 · Δt rechnen, dann vom Messwert abziehen.', `Δt = ${p.t} °C − 20 °C = ${p.t - 20} K.`, 'Grenzmasse h6: Höchstmass = Nennmass, Mindestmass = Nennmass + ei.'],
    loesung: (p) => {
      const c = warm(p);
      const urteil = ['Die Welle ist zu klein. Sie ist Ausschuss, obwohl sie warm gut aussah.', 'Die Welle ist im Mass.', 'Die Welle ist zu gross. Sie kann nachgearbeitet werden.'][c.lage];
      return [
        `a) ${eq(`Δd = α_l · d_1 · Δt = ${aT(A_ST)} · ${gm(p.dm)} mm · ${p.t - 20} K = ${fmt(c.dd, 4)} mm`)}`,
        `b) ${eq(`d_20 = d_gemessen − Δd = ${gm(p.dm)} mm − ${fmt(c.dd, 4)} mm = ${fmt(c.d20, 3)} mm`)}`,
        `c) Grenzmasse Ø${p.d} h6: ${gm(c.lo)} mm bis ${gm(c.hi)} mm. ${urteil}`,
        'Merke: Warme Teile erst abkühlen lassen oder die Wärmedehnung herausrechnen.',
      ];
    },
  }),

  task({
    id: 'pv6', karte: 'laenge', stufe: 1, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre, wenn der Stab aus einem anderen Werkstoff ist?',
    gen: () => {
      const [w1, w2] = pick([['stahl', 'alu'], ['stahl', 'cuzn'], ['guss', 'alu'], ['stahl', 'guss'], ['alu', 'stahl']] as [Werkstoff, Werkstoff][]);
      const L = pick([200, 400, 500, 800]), dt = pick([40, 50, 60, 80]);
      return { w1, w2, dl1: Math.round(aenderung(WERKSTOFF[w1].a, L, dt) * 1000) / 1000, dt };
    },
    draw: (p) => B.zweiStaebe({ n1: WERKSTOFF[p.w1].name, n2: WERKSTOFF[p.w2].name, k: WERKSTOFF[p.w2].a / WERKSTOFF[p.w1].a, dl1: `Δl_1 = ${fmt(p.dl1, 3)}`, dl2: 'Δl_2 = ?', t: `beide um ${p.dt} K erwärmt` }),
    text: (p) => `Ein Stab aus ${AUS[p.w1]} wird um ${v(p.dt + ' K')} erwärmt und dabei ${l('Δl_1 = ' + fmt(p.dl1, 3) + ' mm')} länger. Ein gleich langer Stab aus ${AUS[p.w2]} wird gleich stark erwärmt. Wie viel wird er länger? α_l: ${WERKSTOFF[p.w1].name} ${aT(WERKSTOFF[p.w1].a)}, ${WERKSTOFF[p.w2].name} ${aT(WERKSTOFF[p.w2].a)}.`,
    asks: (p) => [{ k: 'Δl_2', unit: 'mm', v: (p.dl1 * WERKSTOFF[p.w2].a) / WERKSTOFF[p.w1].a, d: 3 }],
    fehler: (p) => [{ ask: 0, v: (p.dl1 * WERKSTOFF[p.w1].a) / WERKSTOFF[p.w2].a, msg: 'Umgekehrt: Der Werkstoff mit dem grösseren α_l dehnt sich mehr.' }],
    tipps: () => ['Gleiche Länge, gleiches Δt: Nur α_l ist anders.', 'Δl wächst im gleichen Verhältnis wie α_l.'],
    loesung: (p) => {
      const k = WERKSTOFF[p.w2].a / WERKSTOFF[p.w1].a;
      return [
        eq('Δl_2 = Δl_1 · α_2 : α_1'),
        eq(`Δl_2 = ${fmt(p.dl1, 3)} mm · ${alphaText(WERKSTOFF[p.w2].a)} : ${alphaText(WERKSTOFF[p.w1].a)} = ${fmt(p.dl1 * k, 3)} mm`),
        `Der Stab aus ${AUS[p.w2]} dehnt sich ${fmt(k)}-mal so stark. Aluminium dehnt sich etwa doppelt so stark wie Stahl.`,
      ];
    },
  }),

  // =====================================================================
  // Übermass
  // =====================================================================

  task({
    id: 'pv7', karte: 'uebermass', stufe: 1, familie: 'rechnen', src: KL + ' Nr. 8c',
    title: 'Zahnrad auf Achse: Höchst- und Mindestübermass',
    gen: erst({ n: 40, x: 38 }, () => {
      const n = pick(NENN);
      return { n, x: H7(n)[1] + rng(5, 25, 1) };
    }),
    draw: (p) => B.uebermassFelder({ B: H7(p.n), W: [p.x, p.x], n: p.n, mm: true, g: 'Ü_g = ?', k: 'Ü_k = ?', nameW: 'Achse', nameB: 'Bohrung H7' }),
    loesungsbild: (p) => B.uebermassFelder({ B: H7(p.n), W: [p.x, p.x], n: p.n, mm: true, g: `Ü_g = ${gm(p.x / 1000)}`, k: `Ü_k = ${gm((p.x - H7(p.n)[1]) / 1000)}`, nameW: 'Achse', nameB: 'Bohrung H7' }),
    text: (p) => `Ein Zahnrad mit der Bohrung ${l('Ø' + p.n + ' H7')} wird auf eine Achse gepresst. Die Achse ist gemessen ${l(gm(p.n + p.x / 1000) + ' mm')}. Abmasse H7: ES = ${su(H7(p.n)[1])} µm, EI = 0. Berechne in mm a) das Höchstübermass ${UG} und b) das Mindestübermass ${UK}.`,
    asks: (p) => [
      { k: `a) ${UG}`, unit: 'mm', v: p.x / 1000, d: 3 },
      { k: `b) ${UK}`, unit: 'mm', v: (p.x - H7(p.n)[1]) / 1000, d: 3 },
    ],
    fehler: (p) => [
      { ask: 0, v: -p.x / 1000, msg: NEG },
      { ask: 1, v: -(p.x - H7(p.n)[1]) / 1000, msg: NEG },
      { ask: 0, v: (p.x - H7(p.n)[1]) / 1000, msg: 'Das ist das Mindestübermass. Für das grösste Übermass nimmst du die kleinste Bohrung (Mindestmass).' },
      { ask: 1, v: p.x / 1000, msg: 'Das ist das Höchstübermass. Für das kleinste Übermass nimmst du die grösste Bohrung (Höchstmass).' },
    ],
    tipps: (p) => [
      'Übermass = Welle minus Bohrung (vor dem Fügen).',
      `Grenzmasse der Bohrung: ${gm(p.n)} mm und ${gm(p.n + H7(p.n)[1] / 1000)} mm.`,
      'Höchstübermass mit der kleinsten Bohrung, Mindestübermass mit der grössten Bohrung.',
    ],
    loesung: (p) => {
      const ES = H7(p.n)[1], w = p.n + p.x / 1000;
      return [
        `Bohrung: Mindestmass ${gm(p.n)} mm, Höchstmass ${gm(p.n + ES / 1000)} mm. Achse: ${gm(w)} mm.`,
        `a) ${eq(`${UG} = Wellenmass − Mindestmass Bohrung = ${gm(w)} mm − ${gm(p.n)} mm = ${gm(p.x / 1000)} mm`)}`,
        `b) ${eq(`${UK} = Wellenmass − Höchstmass Bohrung = ${gm(w)} mm − ${gm(p.n + ES / 1000)} mm = ${gm((p.x - ES) / 1000)} mm`)}`,
        'Beide Werte sind positiv: Die Achse ist immer grösser als die Bohrung. Es bleibt eine Übermasspassung.',
      ];
    },
    erklaerung: (p) => {
      const ES = H7(p.n)[1], w = p.n + p.x / 1000;
      const bild = (g: string, k: string) => () => B.uebermassFelder({ B: H7(p.n), W: [p.x, p.x], n: p.n, mm: true, g, k, nameW: 'Achse', nameB: 'Bohrung H7' });
      return E(
        [gg(`Bohrung Ø${p.n} H7 (ES = ${su(ES)} µm, EI = 0), Achse ${gm(w)} mm`, `${UG} und ${UK} in mm`), bild('', '')],
        ['Die Achse ist ein einziges Mass (schwarzer Strich). Die Bohrung hat ein Toleranzfeld (blau). Die Achse liegt ganz über der Bohrung.', bild('', '')],
        [`Höchstübermass: Achse gegen die kleinste Bohrung. ${UG} = ${gm(w)} − ${gm(p.n)} = ${gm(p.x / 1000)} mm.`, bild(`Ü_g = ${gm(p.x / 1000)}`, '')],
        [`Mindestübermass: Achse gegen die grösste Bohrung. ${UK} = ${gm(w)} − ${gm(p.n + ES / 1000)} = ${gm((p.x - ES) / 1000)} mm.`, bild(`Ü_g = ${gm(p.x / 1000)}`, `Ü_k = ${gm((p.x - ES) / 1000)}`)],
      );
    },
  }),

  task({
    id: 'pv8', karte: 'uebermass', stufe: 2, familie: 'rechnen', src: NA,
    title: 'Übermasspassung aus der Tabelle',
    gen: erst<Pass>({ n: 50, kl: 's6' }, () => ({ n: pick(NENN_ALLE), kl: pick(['r6', 's6'] as const) })),
    draw: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl);
      return tabelle(`Abmasse in µm, ${BEREICH_TEXT[bereich(p.n)]}`, [['Klasse', 'oberes Abmass', 'unteres Abmass'], ['H7', su(b[1]), su(b[0])], [p.kl, su(w[1]), su(w[0])]], [160, 200, 200]);
    },
    loesungsbild: (p) => {
      const u = uebermass(H7(p.n), W6(p.n, p.kl));
      return B.uebermassFelder({ B: H7(p.n), W: W6(p.n, p.kl), n: p.n, g: `Ü_g = ${u.g} µm`, k: `Ü_k = ${u.k} µm`, nameB: 'H7', nameW: p.kl });
    },
    text: (p) => `Passung ${l('Ø' + p.n + ' H7/' + p.kl)}. Die Abmasse aus dem Normen-Auszug stehen in der Tabelle. Berechne in mm a) das Höchstübermass ${UG}, b) das Mindestübermass ${UK} und c) die Passtoleranz.`,
    asks: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl), u = uebermass(b, w);
      return [
        { k: `a) ${UG}`, unit: 'mm', v: u.g / 1000, d: 3 },
        { k: `b) ${UK}`, unit: 'mm', v: u.k / 1000, d: 3 },
        { k: 'c) Passtoleranz', unit: 'mm', v: passtoleranz(b, w) / 1000, d: 3 },
      ];
    },
    fehler: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl), u = uebermass(b, w);
      return [
        { ask: 0, v: -u.g / 1000, msg: NEG },
        { ask: 1, v: -u.k / 1000, msg: NEG },
        { ask: 0, v: (w[0] - b[0]) / 1000, msg: 'Für das grösste Übermass nimmst du die grösste Welle: es, nicht ei.' },
        { ask: 1, v: (w[1] - b[1]) / 1000, msg: 'Für das kleinste Übermass nimmst du die kleinste Welle: ei, nicht es.' },
        { ask: 2, v: (u.g + u.k) / 1000, msg: 'Passtoleranz = Höchstübermass minus Mindestübermass.' },
      ];
    },
    tipps: () => ['Höchstübermass: grösste Welle in kleinste Bohrung. Mindestübermass: kleinste Welle in grösste Bohrung.', 'Ü<sub>g</sub> = es − EI und Ü<sub>k</sub> = ei − ES (in µm, dann durch 1000).', 'Passtoleranz = Ü<sub>g</sub> − Ü<sub>k</sub>. Kontrolle: Toleranz der Bohrung plus Toleranz der Welle.'],
    loesung: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl), u = uebermass(b, w), pt = passtoleranz(b, w);
      return [
        `a) Höchstübermass: ${eq(`${UG} = es − EI = ${umK(w[1])} − ${umK(b[0])} = ${u.g} µm = ${gm(u.g / 1000)} mm`)}`,
        `b) Mindestübermass: ${eq(`${UK} = ei − ES = ${umK(w[0])} − ${umK(b[1])} = ${u.k} µm = ${gm(u.k / 1000)} mm`)}`,
        `c) ${eq(`Passtoleranz = ${UG} − ${UK} = ${u.g} µm − ${u.k} µm = ${pt} µm = ${gm(pt / 1000)} mm`)}`,
        `Kontrolle: Toleranz H7 ${b[1] - b[0]} µm + Toleranz ${p.kl} ${w[1] - w[0]} µm = ${pt} µm.`,
        `Der Normen-Auszug rechnet Bohrung minus Welle und schreibt das Übermass darum negativ: −${gm(u.g / 1000)} mm und −${gm(u.k / 1000)} mm.`,
      ];
    },
    erklaerung: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl), u = uebermass(b, w), pt = passtoleranz(b, w);
      const tab = () => tabelle(`Abmasse in µm, ${BEREICH_TEXT[bereich(p.n)]}`, [['Klasse', 'oberes Abmass', 'unteres Abmass'], ['H7', su(b[1]), su(b[0])], [p.kl, su(w[1]), su(w[0])]], [160, 200, 200]);
      const fe = (g: string, k: string) => () => B.uebermassFelder({ B: b, W: w, n: p.n, g, k, nameB: 'H7', nameW: p.kl });
      return E(
        [gg(`Ø${p.n} H7/${p.kl}, Abmasse aus der Tabelle`, `${UG}, ${UK}, Passtoleranz`), tab],
        [`Zeichne die Felder über der Nulllinie. Das Feld der Welle ${p.kl} liegt ganz über dem Feld der Bohrung H7: Übermasspassung.`, fe('', '')],
        [`${UG} = es − EI = ${u.g} µm: vom unteren Rand der Bohrung bis zum oberen Rand der Welle.`, fe(`Ü_g = ${u.g} µm`, '')],
        [`${UK} = ei − ES = ${u.k} µm: vom oberen Rand der Bohrung bis zum unteren Rand der Welle.`, fe(`Ü_g = ${u.g} µm`, `Ü_k = ${u.k} µm`)],
        [`Passtoleranz = ${u.g} − ${u.k} = ${pt} µm = ${gm(pt / 1000)} mm. In mm: ${UG} = ${gm(u.g / 1000)} mm, ${UK} = ${gm(u.k / 1000)} mm.`, fe(`Ü_g = ${u.g} µm`, `Ü_k = ${u.k} µm`)],
      );
    },
  }),

  task({
    id: 'pv9', karte: 'uebermass', stufe: 1, familie: 'bild', src: EIGEN,
    title: 'Bild deuten: Pfeile zwischen den Toleranzfeldern',
    gen: () => ({ ...PASS(), tausch: pick([true, false]), ...reihen() }),
    draw: (p) => B.uebermassFelder({ B: H7(p.n), W: W6(p.n, p.kl), n: p.n, g: p.tausch ? 'B' : 'A', k: p.tausch ? 'A' : 'B', nameB: 'Bohrung', nameW: 'Welle' }),
    text: () => 'Das Bild zeigt die Toleranzfelder einer Welle und einer Bohrung. a) Was zeigt Pfeil A? b) Was zeigt Pfeil B? c) Welche Passungsart ist das?',
    asks: (p) => {
      const G: [string, string] = ['Höchstübermass', 'Das Höchstübermass reicht von der kleinsten Bohrung bis zur grössten Welle: der lange Pfeil links.'];
      const K: [string, string] = ['Mindestübermass', 'Das Mindestübermass liegt zwischen der grössten Bohrung und der kleinsten Welle: der kurze Pfeil zwischen den Feldern.'];
      const P: [string, string] = ['Passtoleranz', 'Die Passtoleranz ist die Differenz der beiden Übermasse. Sie ist kein Pfeil im Bild.'];
      const S: [string, string] = ['Grösstspiel', 'Spiel gibt es nur, wenn die Bohrung grösser sein kann als die Welle. Hier ist die Welle immer grösser.'];
      const [a, b] = p.tausch ? [K, G] : [G, K];
      return [
        wahl('a) Pfeil A', p.o[0], a[0], [b, P, S]),
        wahl('b) Pfeil B', p.o[1], b[0], [a, P, S]),
        wahl('c) Passungsart', p.o[2], 'Übermasspassung', [
          ['Übergangspassung', 'Bei einer Übergangspassung überlappen sich die Felder. Hier liegt das Wellenfeld ganz über dem Bohrungsfeld.'],
          ['Spielpassung', 'Bei einer Spielpassung liegt die Bohrung über der Welle. Hier ist es umgekehrt.'],
        ]),
      ];
    },
    tipps: () => ['Übermass = Welle minus Bohrung. Der Pfeil zeigt immer von der Bohrung zur Welle.', 'Höchstübermass: kleinste Bohrung bis grösste Welle. Mindestübermass: grösste Bohrung bis kleinste Welle.'],
    loesung: (p) => [
      `Pfeil ${p.tausch ? 'B' : 'A'} reicht von der Unterkante der Bohrung bis zur Oberkante der Welle: Höchstübermass.`,
      `Pfeil ${p.tausch ? 'A' : 'B'} liegt zwischen der Oberkante der Bohrung und der Unterkante der Welle: Mindestübermass.`,
      'Die Welle ist immer grösser als die Bohrung: Übermasspassung.',
    ],
  }),

  task({
    id: 'pv10', karte: 'uebermass', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: Mindestübermass',
    gen: () => ({ ...PASS(), ...reihen() }),
    draw: (p) => B.uebermassFelder({ B: H7(p.n), W: W6(p.n, p.kl), n: p.n, k: 'Ü_k = ?', nameB: 'H7', nameW: p.kl }),
    text: (p) => {
      const w = W6(p.n, p.kl);
      return `Lea berechnet für Ø${p.n} H7/${p.kl} das Mindestübermass: «${UK} = ei − EI = ${w[0]} µm − 0 µm = ${w[0]} µm». Abmasse: ${abm(p.n, p.kl)}. a) Was hat Lea falsch gemacht? b) Rechne ${UK} richtig in µm.`;
    },
    asks: (p) => [
      wahl('a) Fehler', p.o[0], 'Sie nimmt die kleinste statt die grösste Bohrung.', [
        ['Sie nimmt die kleinste statt die grösste Welle.', 'Die kleinste Welle (ei) ist richtig. Der Fehler liegt bei der Bohrung.'],
        ['Sie rechnet Welle minus Bohrung statt umgekehrt.', 'Welle minus Bohrung gibt das Übermass positiv. Das ist erlaubt.'],
        ['Sie müsste die beiden Abmasse zusammenzählen.', 'Ein Übermass ist immer eine Differenz: Welle minus Bohrung.'],
      ]),
      { k: `b) ${UK}`, unit: 'µm', v: uebermass(H7(p.n), W6(p.n, p.kl)).k },
    ],
    fehler: (p) => {
      const w = W6(p.n, p.kl);
      return [
        { ask: 1, v: H7(p.n)[1] - w[0], msg: NEG },
        { ask: 1, v: w[0], msg: 'Das ist Leas Resultat. Für das kleinste Übermass brauchst du die grösste Bohrung: ES.' },
        { ask: 1, v: w[1] - H7(p.n)[1], msg: 'Für das kleinste Übermass nimmst du die kleinste Welle: ei, nicht es.' },
      ];
    },
    tipps: () => ['Mindestübermass: Die Welle ist so klein wie möglich, die Bohrung so gross wie möglich.', 'Ü<sub>k</sub> = ei − ES'],
    loesung: (p) => {
      const b = H7(p.n), w = W6(p.n, p.kl);
      return [
        'a) Lea hat EI genommen. Das ist die kleinste Bohrung. Sie braucht die grösste Bohrung: ES.',
        `b) ${eq(`${UK} = ei − ES = ${w[0]} µm − ${b[1]} µm = ${w[0] - b[1]} µm`)}`,
        `Leas ${w[0]} µm ist kein Übermass der Passung. Es ist nur der Abstand der kleinsten Welle von der Nulllinie.`,
      ];
    },
  }),

  task({
    id: 'pv11', karte: 'uebermass', stufe: 2, familie: 'begruenden', src: 'nach Normen-Auszug Tab. 112/1',
    title: 'Passung nach dem Einsatz wählen',
    gen: () => ({ fall: pick([0, 1, 2]), ...reihen() }),
    text: (p) => [
      'Ein Zahnrad wird aufgepresst oder aufgeschrumpft. Es überträgt ein kleines Drehmoment ohne Passfeder.',
      'Eine Nabe wird mit der Presse unter Druck aufgesetzt. Eine Passfeder sichert sie zusätzlich gegen Verdrehen.',
      'Eine Riemenscheibe wird ohne grossen Kraftaufwand aufgesetzt. Eine Passfeder überträgt das Drehmoment.',
    ][p.fall] + ' Welche Passung (System Einheitsbohrung) passt nach der Passungsauswahl im Normen-Auszug?',
    asks: (p) => {
      const O: [string, string][] = [
        ['H7/p6', 'p6: aufpressen oder aufschrumpfen, kleines Drehmoment ohne zusätzliche Sicherung.'],
        ['H7/n6', 'n6: unter Druck fügen, Drehmoment nur mit zusätzlicher Verdrehsicherung.'],
        ['H7/k6', 'k6: ohne grossen Kraftaufwand fügen, z. B. Riemenscheibe, Kupplung, Handrad.'],
      ];
      return [wahl('Passung', p.o[0], O[p.fall][0], O.filter((_, i) => i !== p.fall))];
    },
    tipps: () => ['Je fester der Sitz, desto mehr Übermass: k6 < n6 < p6.', 'Hält der Sitz das Drehmoment allein? Dann braucht es viel Übermass.'],
    loesung: (p) => [
      `Richtig: ${['H7/p6', 'H7/n6', 'H7/k6'][p.fall]}.`,
      'H7/p6: aufpressen oder aufschrumpfen. Kleine Drehmomente ohne Passfeder.',
      'H7/n6: unter Druck fügen. Drehmoment mit zusätzlicher Verdrehsicherung (Passfeder).',
      'H7/k6: ohne grossen Kraftaufwand fügen. Riemenscheibe, Kupplung, Handrad.',
    ],
  }),

  task({
    id: 'pv12', karte: 'uebermass', stufe: 3, familie: 'umgekehrt', src: EIGEN,
    title: 'Welche Welle gibt genug Übermass?',
    gen: () => {
      const n = pick(NENN), ziel = pick(['r6', 's6'] as const), b = H7(n);
      const u = (kl: WelleKl) => uebermass(b, W6(n, kl));
      const kmin = ziel === 'r6' ? u('r6').k - Math.floor(Math.random() * Math.min(3, u('r6').k - u('p6').k)) : u('s6').k - Math.floor(Math.random() * Math.min(4, u('s6').k - u('r6').k));
      const gmax = ziel === 'r6' ? u('r6').g + Math.floor(Math.random() * Math.min(4, u('s6').g - u('r6').g)) : u('s6').g + rng(0, 6, 1);
      return { n, ziel, kmin, gmax, ...reihen() };
    },
    draw: (p) => {
      const b = H7(p.n);
      const z = (kl: WelleKl) => [kl, su(W6(p.n, kl)[1]), su(W6(p.n, kl)[0])];
      return tabelle(`Abmasse in µm, ${BEREICH_TEXT[bereich(p.n)]}`, [['Klasse', 'oberes Abmass', 'unteres Abmass'], ['H7', su(b[1]), su(b[0])], z('n6'), z('p6'), z('r6'), z('s6')], [160, 200, 200]);
    },
    text: (p) => `Ein Zahnrad hat die Bohrung Ø${p.n} H7. Es soll sicher halten: Das Mindestübermass muss mindestens ${p.kmin} µm sein. Die Nabe darf nicht überlastet werden: Das Höchstübermass darf höchstens ${p.gmax} µm sein. a) Welche Welle aus der Tabelle passt? b) Wie gross ist ${UK} mit dieser Welle?`,
    asks: (p) => {
      const b = H7(p.n);
      const grund = (kl: WelleKl) => {
        const u = uebermass(b, W6(p.n, kl));
        return u.k < p.kmin ? `${kl}: Mindestübermass nur ${u.k} µm. Das ist zu wenig.` : `${kl}: Höchstübermass ${u.g} µm. Das ist zu viel.`;
      };
      const andere = (['n6', 'p6', 'r6', 's6'] as WelleKl[]).filter((k) => k !== p.ziel);
      return [
        wahl('a) Welle', p.o[0], p.ziel, andere.map((k) => [k, grund(k)] as [string, string])),
        { k: `b) ${UK}`, unit: 'µm', v: uebermass(b, W6(p.n, p.ziel)).k },
      ];
    },
    fehler: (p) => [{ ask: 1, v: uebermass(H7(p.n), W6(p.n, p.ziel)).g, msg: 'Das ist das Höchstübermass. Mindestübermass: ei − ES.' }],
    tipps: () => ['Rechne für jede Welle Ü<sub>k</sub> = ei − ES und Ü<sub>g</sub> = es − EI.', 'Die Welle muss beide Bedingungen erfüllen.'],
    loesung: (p) => {
      const b = H7(p.n);
      const zeile = (kl: WelleKl) => {
        const u = uebermass(b, W6(p.n, kl));
        const ok = u.k >= p.kmin && u.g <= p.gmax;
        return `${kl}: Ü<sub>k</sub> = ${u.k} µm, Ü<sub>g</sub> = ${u.g} µm → ${ok ? 'passt' : u.k < p.kmin ? 'zu wenig' : 'zu viel'}`;
      };
      return [
        `${eq(`${UK} = ei − ES`)} und ${eq(`${UG} = es − EI`)}`,
        ...(['n6', 'p6', 'r6', 's6'] as WelleKl[]).map(zeile),
        `a) Nur ${p.ziel} erfüllt beide Bedingungen. b) ${UK} = ${uebermass(b, W6(p.n, p.ziel)).k} µm.`,
      ];
    },
  }),

  task({
    id: 'pv13', karte: 'uebermass', stufe: 3, familie: 'kette', src: 'nach Normen-Auszug S. 108',
    title: 'Einheitswelle R7/h6 statt H7/r6',
    gen: () => ({ n: pick(NENN_ALLE), ...reihen() }),
    draw: (p) => {
      const ber = bereich(p.n);
      return B.uebermassFelder({ B: BOHRUNG[ber].R7, W: WELLE[ber].h6, n: p.n, g: 'Ü_g = ?', k: 'Ü_k = ?', nameB: 'R7', nameW: 'h6' });
    },
    text: (p) => {
      const ber = bereich(p.n), R = BOHRUNG[ber].R7, h = WELLE[ber].h6, H = BOHRUNG[ber].H7, r = WELLE[ber].r6;
      return `Passung Ø${p.n} R7/h6 (System Einheitswelle). Abmasse: R7 ES = ${su(R[1])} µm, EI = ${su(R[0])} µm; h6 es = 0, ei = ${su(h[0])} µm. a) Berechne ${UG} in µm. b) Berechne ${UK} in µm. c) Vergleiche mit Ø${p.n} H7/r6 (H7 ${su(H[1])}/0 µm, r6 ${su(r[1])}/${su(r[0])} µm).`;
    },
    asks: (p) => {
      const ber = bereich(p.n), u = uebermass(BOHRUNG[ber].R7, WELLE[ber].h6);
      return [
        { k: `a) ${UG}`, unit: 'µm', v: u.g },
        { k: `b) ${UK}`, unit: 'µm', v: u.k },
        wahl('c) Vergleich mit H7/r6', p.o[0], 'Gleich viel Übermass', [
          ['Mehr Übermass als H7/r6', 'Rechne H7/r6 nach: Es kommen die gleichen Werte heraus.'],
          ['Weniger Übermass als H7/r6', 'Rechne H7/r6 nach: Es kommen die gleichen Werte heraus.'],
        ]),
      ];
    },
    fehler: (p) => {
      const ber = bereich(p.n), R = BOHRUNG[ber].R7, h = WELLE[ber].h6;
      return [{ ask: 1, v: -h[0] - R[1], msg: `Achte auf die Vorzeichen: ${UK} = ei − ES = −${-h[0]} µm − (−${-R[1]} µm) = −${-h[0]} µm + ${-R[1]} µm.` }];
    },
    tipps: () => ['Gleiche Formeln wie bei der Einheitsbohrung: Ü<sub>g</sub> = es − EI, Ü<sub>k</sub> = ei − ES.', 'Minus minus gibt plus: 0 − (−50) = +50.'],
    loesung: (p) => {
      const ber = bereich(p.n), R = BOHRUNG[ber].R7, h = WELLE[ber].h6, u = uebermass(R, h), u2 = uebermass(BOHRUNG[ber].H7, WELLE[ber].r6);
      return [
        `a) ${eq(`${UG} = es − EI = ${umK(h[1])} − ${umK(R[0])} = ${u.g} µm`)}`,
        `b) ${eq(`${UK} = ei − ES = ${umK(h[0])} − ${umK(R[1])} = ${u.k} µm`)}`,
        `c) H7/r6: ${UG} = ${u2.g} µm, ${UK} = ${u2.k} µm. Gleich viel Übermass.`,
        'Einheitswelle und Einheitsbohrung geben mit gleichwertigen Klassen den gleichen Sitz.',
      ];
    },
  }),

  // =====================================================================
  // Fügetemperatur
  // =====================================================================

  task({
    id: 'pv14', karte: 'fuegen', stufe: 2, familie: 'kette', src: KL + ' Nr. 12',
    title: 'Dehnverbindung: Welle kühlen',
    gen: erst({ n: 50, kl: 's6' as 'r6' | 's6', w: 'legiert' as Werkstoff, s: 20 }, bis(() => ({ ...PASS(), w: pick(['legiert', 'stahl'] as Werkstoff[]), s: pick([10, 15, 20, 25, 30]) }), (p) => {
      const r = kuehl(p);
      return r.t2 > -190 && r.t2 < -30;
    })),
    draw: (p) => B.welleNabe({ zustand: 'kuehlen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: 't_2 = ?', tB: 't_1 = 20 °C', welle: `Welle, ${WERKSTOFF[p.w].name}`, nabe: 'Zahnrad (Schnitt)' }),
    text: (p) => `Ein Zahnrad wird auf eine Welle gefügt. Passung ${l('Ø' + p.n + ' H7/' + p.kl)}. Die Welle aus ${AUS[p.w]} wird gekühlt (Dehnverbindung). Beim Fügen soll ein Spiel von ${l(p.s + ' µm')} bleiben. Raumtemperatur ${v('t_1 = 20 °C')}. α_l = ${aT(WERKSTOFF[p.w].a)}. Abmasse: ${abm(p.n, p.kl)}. Berechne a) die nötige Durchmesseränderung Δd in mm, b) die Temperaturänderung Δt und c) die Fügetemperatur t_2.`,
    asks: (p) => {
      const r = kuehl(p);
      return [
        { k: 'a) Δd', unit: 'mm', v: r.dd, d: 3 },
        { k: 'b) Δt', unit: 'K', v: r.dt, d: 2 },
        { k: 'c) t_2', unit: '°C', v: r.t2, d: 2, neg: true, tol: tolT(r.t2, r.dt) },
      ];
    },
    fehler: (p) => {
      const r = kuehl(p), ohne = fuegen({ d1: r.d1, ug: r.ug, spiel: 0, a: WERKSTOFF[p.w].a, t1: 20, art: 'kuehlen' });
      return [
        { ask: 0, v: r.ug, msg: 'Das Fügespiel fehlt: Δd = Ü<sub>g</sub> + Fügespiel.' },
        { ask: 0, v: r.uk + p.s / 1000, msg: 'Nimm das Höchstübermass. Auch die grösste Welle muss in die kleinste Bohrung passen.' },
        { ask: 1, v: ohne.dt, msg: 'Das Fügespiel fehlt: Δd = Ü<sub>g</sub> + Fügespiel.' },
        { ask: 2, v: -r.dt, msg: 'Die Welle startet bei Raumtemperatur: t_2 = t_1 − Δt.' },
        { ask: 2, v: 20 + r.dt, msg: 'Die Welle wird gekühlt: t_2 = t_1 − Δt, nicht plus.' },
      ];
    },
    tipps: () => [
      'Die grösste Welle muss in die kleinste Bohrung passen. Darum: Δd = Ü<sub>g</sub> + Fügespiel.',
      'Δt = Δd : (α_l · d_1). Für d_1 nimmst du das Höchstmass der Welle.',
      'Die Welle wird kälter: t_2 = t_1 − Δt.',
    ],
    loesung: (p) => {
      const r = kuehl(p), a = WERKSTOFF[p.w].a;
      return [
        `Höchstübermass: ${eq(`${UG} = es − EI = ${r.w[1]} µm − 0 µm = ${r.w[1]} µm = ${gm(r.ug)} mm`)}`,
        `a) ${eq(`Δd = ${UG} + Fügespiel = ${gm(r.ug)} mm + ${gm(p.s / 1000)} mm = ${gm(r.dd)} mm`)}`,
        `b) ${eq(`Δt = Δd : (α_l · d_1) = ${gm(r.dd)} mm : (${aT(a)} · ${gm(r.d1)} mm) = ${fmt(r.dt, 2)} K`)}`,
        `c) ${eq(`t_2 = t_1 − Δt = 20 °C − ${fmt(r.dt, 2)} K = ${grad(r.t2)} °C`)}`,
        `d_1 = Höchstmass der Welle (${gm(r.d1)} mm). Mit dem Nennmass ${p.n} mm kommt fast das Gleiche heraus.`,
      ];
    },
    erklaerung: (p) => {
      const r = kuehl(p);
      const raum = () => B.welleNabe({ zustand: 'raum', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: '20 °C', tB: '20 °C', welle: 'Welle', nabe: 'Zahnrad (Schnitt)', notiz: 'Die Welle ist grösser als die Bohrung.' });
      const fe = () => B.uebermassFelder({ B: r.b, W: r.w, n: p.n, g: `Ü_g = ${r.ug * 1000} µm`, nameB: 'H7', nameW: p.kl });
      const kalt = (t: string) => () => B.welleNabe({ zustand: 'kuehlen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: t, tB: '20 °C', welle: 'Welle, gekühlt', nabe: 'Zahnrad (Schnitt)', notiz: `Beim Fügen bleiben ${p.s} µm Spiel.` });
      return E(
        [gg(`Ø${p.n} H7/${p.kl}, ${WERKSTOFF[p.w].name} (α_l = ${aT(WERKSTOFF[p.w].a)}), Fügespiel ${p.s} µm, t_1 = 20 °C`, 'Δd, Δt, t_2'), raum],
        [`Bei Raumtemperatur ist die Welle grösser als die Bohrung. Im ungünstigsten Fall um ${UG} = es − EI = ${r.ug * 1000} µm.`, fe],
        [`Die Welle muss um das Übermass und das Fügespiel schrumpfen: Δd = ${gm(r.ug)} + ${gm(p.s / 1000)} = ${gm(r.dd)} mm.`, kalt('t_2 = ?')],
        [`Δt = Δd : (α_l · d_1) = ${fmt(r.dt, 2)} K. d_1 ist das Höchstmass der Welle: ${gm(r.d1)} mm.`, kalt('t_2 = ?')],
        [`Die Welle wird kälter: t_2 = 20 °C − ${fmt(r.dt, 2)} K = ${grad(r.t2)} °C.`, kalt(`t_2 = ${grad(r.t2, 0)} °C`)],
        ['Kontrolle: Stahl schrumpft pro 100 K um etwa 1,2 µm je mm Durchmesser. Das Resultat muss dazu passen.', kalt(`t_2 = ${grad(r.t2, 0)} °C`)],
      );
    },
  }),

  task({
    id: 'pv15', karte: 'fuegen', stufe: 2, familie: 'rechnen', src: EIGEN,
    title: 'Schrumpfverbindung: Zahnrad erwärmen',
    gen: bis<Pass & { w: Werkstoff; s: number }>(() => ({ ...PASS(), w: pick(['stahl', 'guss'] as Werkstoff[]), s: pick([10, 20, 30, 40, 50]) }), (p) => {
      const r = warmN(p);
      return r.t2 > 80 && r.t2 < 320;
    }),
    draw: (p) => B.welleNabe({ zustand: 'erwaermen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: '20 °C', tB: 't_2 = ?', welle: 'Welle', nabe: `Zahnrad, ${WERKSTOFF[p.w].name}` }),
    text: (p) => `Ein Zahnrad aus ${AUS[p.w]} wird auf eine Welle geschrumpft. Passung ${l('Ø' + p.n + ' H7/' + p.kl)}. Das Zahnrad wird erwärmt. Fügespiel ${l(p.s + ' µm')}, Raumtemperatur ${v('t_1 = 20 °C')}, α_l = ${aT(WERKSTOFF[p.w].a)}. Abmasse: ${abm(p.n, p.kl)}. Berechne a) Δd in mm, b) Δt und c) die Temperatur t_2 des Zahnrads. Rechne mit d_1 = Mindestmass der Bohrung.`,
    asks: (p) => {
      const r = warmN(p);
      return [{ k: 'a) Δd', unit: 'mm', v: r.dd, d: 3 }, { k: 'b) Δt', unit: 'K', v: r.dt, d: 1 }, { k: 'c) t_2', unit: '°C', v: r.t2, d: 1 }];
    },
    fehler: (p) => {
      const r = warmN(p);
      return [
        { ask: 0, v: r.ug, msg: 'Das Fügespiel fehlt: Δd = Ü<sub>g</sub> + Fügespiel.' },
        { ask: 2, v: 20 - r.dt, msg: 'Das Zahnrad wird erwärmt: t_2 = t_1 + Δt.' },
        { ask: 2, v: r.dt, msg: 'Das Zahnrad startet bei Raumtemperatur: t_2 = t_1 + Δt.' },
      ];
    },
    tipps: () => ['Die Bohrung muss um Ü<sub>g</sub> + Fügespiel wachsen.', 'Δt = Δd : (α_l · d_1) mit d_1 = Mindestmass der Bohrung.', 'Erwärmen: t_2 = t_1 + Δt.'],
    loesung: (p) => {
      const r = warmN(p), a = WERKSTOFF[p.w].a;
      return [
        `${eq(`${UG} = es − EI = ${r.w[1]} µm − 0 µm = ${gm(r.ug)} mm`)}`,
        `a) ${eq(`Δd = ${UG} + Fügespiel = ${gm(r.ug)} mm + ${gm(p.s / 1000)} mm = ${gm(r.dd)} mm`)}`,
        `b) ${eq(`Δt = Δd : (α_l · d_1) = ${gm(r.dd)} mm : (${aT(a)} · ${gm(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}`,
        `c) ${eq(`t_2 = t_1 + Δt = 20 °C + ${fmt(r.dt, 1)} K = ${fmt(r.t2, 1)} °C`)}`,
        'Schrumpfen heisst: Das Aussenteil wird erwärmt. Nach dem Abkühlen sitzt es fest.',
      ];
    },
    erklaerung: (p) => {
      const r = warmN(p);
      const warmB = (t: string) => () => B.welleNabe({ zustand: 'erwaermen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: '20 °C', tB: t, welle: 'Welle', nabe: `Zahnrad, ${WERKSTOFF[p.w].name}`, notiz: `Beim Fügen bleiben ${p.s} µm Spiel.` });
      return E(
        [gg(`Ø${p.n} H7/${p.kl}, ${WERKSTOFF[p.w].name}, Fügespiel ${p.s} µm, t_1 = 20 °C`, 'Δd, Δt, t_2'), warmB('t_2 = ?')],
        [`Höchstübermass: ${UG} = es − EI = ${r.ug * 1000} µm. Dazu kommt das Fügespiel: Δd = ${gm(r.dd)} mm.`, () => B.uebermassFelder({ B: r.b, W: r.w, n: p.n, g: `Ü_g = ${r.ug * 1000} µm`, nameB: 'H7', nameW: p.kl })],
        [`Δt = Δd : (α_l · d_1) = ${gm(r.dd)} : (${alphaText(WERKSTOFF[p.w].a)} · ${gm(r.d1)}) = ${fmt(r.dt, 1)} K.`, warmB('t_2 = ?')],
        [`Das Zahnrad wird wärmer: t_2 = 20 °C + ${fmt(r.dt, 1)} K = ${fmt(r.t2, 1)} °C.`, warmB(`t_2 = ${fmt(r.t2, 0)} °C`)],
      );
    },
  }),

  task({
    id: 'pv16', karte: 'fuegen', stufe: 2, familie: 'umgekehrt', src: RB + ' Nr. 3',
    title: 'Kolbenbolzen: auf welche Temperatur kühlen?',
    gen: erst({ d1: 18, dd: 0.02 }, bis(() => ({ d1: pick([12, 14, 16, 18, 20, 22, 25]), dd: pick([0.015, 0.02, 0.025, 0.03]) }), (p) => {
      const t2 = 20 - p.dd / (A_ST * p.d1);
      return t2 > -190 && t2 < -20;
    })),
    draw: (p) => B.welleNabe({ zustand: 'kuehlen', dW: 'd_2', tW: 't_2 = ?', tB: '20 °C', welle: 'Kolbenbolzen, gekühlt', nabe: 'Kolben (Schnitt)', notiz: `d_1 = ${gm(p.d1)} mm bei 20 °C → d_2 = ${gm(p.d1 - p.dd)} mm` }),
    text: (p) => `Ein Kolbenbolzen aus unlegiertem Stahl hat bei ${v('t_1 = 20 °C')} den Durchmesser ${l('d_1 = ' + gm(p.d1) + ' mm')}. Für den Einbau muss er auf ${l('d_2 = ' + gm(p.d1 - p.dd) + ' mm')} schrumpfen. α_l = ${aT(A_ST)}. a) Um wie viel K muss er abgekühlt werden? b) Auf welche Temperatur t_2?`,
    asks: (p) => {
      const dt = p.dd / (A_ST * p.d1);
      return [{ k: 'a) Δt', unit: 'K', v: dt, d: 2 }, { k: 'b) t_2', unit: '°C', v: 20 - dt, d: 2, neg: true, tol: tolT(20 - dt, dt) }];
    },
    fehler: (p) => {
      const dt = p.dd / (A_ST * p.d1);
      return [
        { ask: 1, v: 20 + dt, msg: 'Der Bolzen wird gekühlt: t_2 = t_1 − Δt.' },
        { ask: 1, v: -dt, msg: 'Der Bolzen startet bei 20 °C: t_2 = t_1 − Δt.' },
      ];
    },
    tipps: () => ['Zuerst Δd = d_1 − d_2.', 'Formel umstellen: Δt = Δd : (α_l · d_1).', 't_2 = t_1 − Δt'],
    loesung: (p) => {
      const dt = p.dd / (A_ST * p.d1);
      return [
        eq(`Δd = d_1 − d_2 = ${gm(p.d1)} mm − ${gm(p.d1 - p.dd)} mm = ${gm(p.dd)} mm`),
        `a) ${eq(`Δt = Δd : (α_l · d_1) = ${gm(p.dd)} mm : (${aT(A_ST)} · ${gm(p.d1)} mm) = ${fmt(dt, 2)} K`)}`,
        `b) ${eq(`t_2 = t_1 − Δt = 20 °C − ${fmt(dt, 2)} K = ${grad(20 - dt)} °C`)}`,
      ];
    },
    erklaerung: (p) => {
      const dt = p.dd / (A_ST * p.d1);
      const b = (t: string) => () => B.welleNabe({ zustand: 'kuehlen', dW: 'd_2', tW: t, tB: '20 °C', welle: 'Kolbenbolzen, gekühlt', nabe: 'Kolben (Schnitt)', notiz: `d_1 = ${gm(p.d1)} mm bei 20 °C → d_2 = ${gm(p.d1 - p.dd)} mm` });
      return E(
        [gg(`d_1 = ${gm(p.d1)} mm, d_2 = ${gm(p.d1 - p.dd)} mm, t_1 = 20 °C, α_l = ${aT(A_ST)}`, 'Δt und t_2'), b('t_2 = ?')],
        [`Der Bolzen muss um Δd = ${gm(p.d1)} − ${gm(p.d1 - p.dd)} = ${gm(p.dd)} mm kleiner werden.`, b('t_2 = ?')],
        [`Δd = α_l · d_1 · Δt nach Δt umstellen: Δt = Δd : (α_l · d_1) = ${fmt(dt, 2)} K.`, b('t_2 = ?')],
        [`Kälter werden heisst abziehen: t_2 = 20 °C − ${fmt(dt, 2)} K = ${grad(20 - dt)} °C.`, b(`t_2 = ${grad(20 - dt, 0)} °C`)],
      );
    },
  }),

  task({
    id: 'pv17', karte: 'fuegen', stufe: 1, familie: 'rechnen', src: RB + ' Nr. 4',
    title: 'Wälzlager vor dem Einbau erwärmen',
    gen: erst({ d1: 100, t2: 95 }, () => ({ d1: pick([40, 50, 60, 80, 100, 120]), t2: pick([80, 85, 90, 95, 100]) })),
    draw: (p) => B.welleNabe({ zustand: 'erwaermen', dB: 'd_2 = ?', tB: `t_2 = ${p.t2} °C`, tW: '20 °C', welle: 'Welle', nabe: 'Lager-Innenring (Schnitt)' }),
    text: (p) => `Ein Rillenkugellager wird vor dem Einbau erwärmt. Die Bohrung des Innenrings misst bei ${v('t_1 = 20 °C')} genau ${l('d_1 = ' + gm(p.d1) + ' mm')}. Das Lager wird auf ${v('t_2 = ' + p.t2 + ' °C')} erwärmt. α_l = ${aT(ALPHA_WAELZLAGER)}. Berechne a) die Durchmesseränderung Δd und b) den Durchmesser d_2.`,
    asks: (p) => {
      const dd = aenderung(ALPHA_WAELZLAGER, p.d1, p.t2 - 20);
      return [{ k: 'a) Δd', unit: 'mm', v: dd, d: 4 }, { k: 'b) d_2', unit: 'mm', v: p.d1 + dd, d: 3, tol: 0.0006 / (p.d1 + dd) }];
    },
    fehler: (p) => {
      const dd = aenderung(ALPHA_WAELZLAGER, p.d1, p.t2 - 20);
      return [
        { ask: 0, v: aenderung(ALPHA_WAELZLAGER, p.d1, p.t2), msg: 'Du hast t_2 statt Δt genommen. Δt = t_2 − t_1.' },
        { ask: 1, v: p.d1 - dd, msg: 'Beim Erwärmen wird die Bohrung grösser: d_2 = d_1 + Δd.' },
      ];
    },
    tipps: () => ['Δd = α_l · d_1 · Δt', 'Δt = t_2 − t_1', 'd_2 = d_1 + Δd'],
    loesung: (p) => {
      const dd = aenderung(ALPHA_WAELZLAGER, p.d1, p.t2 - 20);
      return [
        `a) ${eq(`Δd = α_l · d_1 · Δt = ${aT(ALPHA_WAELZLAGER)} · ${gm(p.d1)} mm · ${p.t2 - 20} K = ${fmt(dd, 4)} mm`)}`,
        `b) ${eq(`d_2 = d_1 + Δd = ${gm(p.d1)} mm + ${fmt(dd, 4)} mm = ${fmt(p.d1 + dd, 3)} mm`)}`,
        'So lässt sich das Lager ohne Kraft auf die Welle schieben. Kraft über die Kugeln würde die Laufbahnen beschädigen.',
      ];
    },
  }),

  task({
    id: 'pv18', karte: 'fuegen', stufe: 3, familie: 'umgekehrt', src: KREATIV,
    title: 'Wie viel Spiel bleibt beim Fügen?',
    gen: bis(() => ({ ...PASS(), t2: pick([150, 180, 200, 220, 250]) }), (p) => {
      const s = aenderung(A_ST, p.n, p.t2 - 20) * 1000 - uebermass(H7(p.n), W6(p.n, p.kl)).g;
      return s >= 8 && s <= 80;
    }),
    draw: (p) => B.welleNabe({ zustand: 'erwaermen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: '20 °C', tB: `${p.t2} °C`, welle: 'Welle', nabe: 'Zahnrad, Stahl', notiz: 'Spiel = ?' }),
    text: (p) => `Ein Zahnrad aus unlegiertem Stahl wird auf ${v('t_2 = ' + p.t2 + ' °C')} erwärmt und auf die Welle geschoben. Passung ${l('Ø' + p.n + ' H7/' + p.kl)}, Raumtemperatur 20 °C, α_l = ${aT(A_ST)}. Abmasse: ${abm(p.n, p.kl)}. a) Um wie viel mm wächst die Bohrung? Rechne mit d_1 = ${p.n} mm. b) Wie viel Spiel bleibt beim Fügen im ungünstigsten Fall, in µm?`,
    asks: (p) => {
      const dd = aenderung(A_ST, p.n, p.t2 - 20), s = dd * 1000 - uebermass(H7(p.n), W6(p.n, p.kl)).g;
      return [{ k: 'a) Δd', unit: 'mm', v: dd, d: 4 }, { k: 'b) Fügespiel', unit: 'µm', v: s, d: 1, tol: Math.max(0.015, 0.6 / s) }];
    },
    fehler: (p) => {
      const dd = aenderung(A_ST, p.n, p.t2 - 20), u = uebermass(H7(p.n), W6(p.n, p.kl));
      return [
        { ask: 0, v: aenderung(A_ST, p.n, p.t2), msg: 'Du hast t_2 statt Δt genommen. Δt = t_2 − 20 °C.' },
        { ask: 1, v: dd * 1000 - u.k, msg: 'Im ungünstigsten Fall ist das Übermass am grössten. Nimm Ü<sub>g</sub>, nicht Ü<sub>k</sub>.' },
        { ask: 1, v: dd * 1000, msg: 'Die Bohrung muss zuerst das Übermass schaffen. Fügespiel = Δd − Ü<sub>g</sub>.' },
      ];
    },
    tipps: () => ['Erst Δd = α_l · d_1 · Δt rechnen.', 'Ungünstigster Fall: grösste Welle in kleinste Bohrung, also Ü<sub>g</sub> = es − EI.', 'Fügespiel = Δd − Ü<sub>g</sub> (beides in µm).'],
    loesung: (p) => {
      const dd = aenderung(A_ST, p.n, p.t2 - 20), u = uebermass(H7(p.n), W6(p.n, p.kl)), s = dd * 1000 - u.g;
      return [
        `a) ${eq(`Δd = α_l · d_1 · Δt = ${aT(A_ST)} · ${p.n} mm · ${p.t2 - 20} K = ${fmt(dd, 4)} mm`)}`,
        `${eq(`${UG} = es − EI = ${u.g} µm`)}`,
        `b) ${eq(`Fügespiel = Δd − ${UG} = ${fmt(dd * 1000, 1)} µm − ${u.g} µm = ${fmt(s, 1)} µm`)}`,
        s < 20 ? 'Das ist knapp. Kühlt das Zahnrad beim Fügen ab, klemmt es zu früh.' : 'Das reicht, wenn man zügig fügt.',
      ];
    },
  }),

  task({
    id: 'pv19', karte: 'fuegen', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: Fügetemperatur',
    gen: bis(() => ({ ...PASS(), s: pick([10, 20, 30]), ...reihen() }), (p) => {
      const r = kuehl({ ...p, w: 'stahl' });
      // Tims zwei Fehler dürfen sich nicht aufheben (Fügespiel-Anteil ≈ 20 K)
      return r.t2 > -190 && r.t2 < -30 && Math.abs(p.s / 1000 / (A_ST * r.d1) - 20) > 5;
    }),
    draw: (p) => B.welleNabe({ zustand: 'kuehlen', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: 't_2 = ?', tB: '20 °C', welle: 'Welle, Stahl', nabe: 'Zahnrad (Schnitt)' }),
    text: (p) => {
      const r = kuehl({ ...p, w: 'stahl' }), dtF = r.ug / (A_ST * r.d1);
      return `Tim rechnet die Fügetemperatur für eine Dehnverbindung Ø${p.n} H7/${p.kl}. Welle aus unlegiertem Stahl (α_l = ${aT(A_ST)}), Fügespiel ${p.s} µm, Raumtemperatur 20 °C. Abmasse: ${abm(p.n, p.kl)}.<br>Tims Rechnung: Δt = ${UG} : (α_l · d_1) = ${gm(r.ug)} mm : (${aT(A_ST)} · ${gm(r.d1)} mm) = ${fmt(dtF, 1)} K, also t_2 = −${fmt(dtF, 1)} °C.<br>a) Was hat Tim falsch gemacht? b) Rechne t_2 richtig.`;
    },
    asks: (p) => {
      const r = kuehl({ ...p, w: 'stahl' });
      return [
        wahl('a) Fehler', p.o[0], 'Fügespiel und Raumtemperatur vergessen', [
          ['Nur das Fügespiel in Δd vergessen', 'Auch die Raumtemperatur fehlt: Tim rechnet t_2 = −Δt, als ob die Welle bei 0 °C startet.'],
          ['Nur die Raumtemperatur 20 °C vergessen', 'Auch das Fügespiel fehlt: Δd = Ü<sub>g</sub> + Fügespiel.'],
          ['Mindest- statt Höchstübermass genommen', 'Tim hat das Höchstübermass genommen. Das ist richtig.'],
        ]),
        { k: 'b) t_2', unit: '°C', v: r.t2, d: 1, neg: true, tol: tolT(r.t2, r.dt) },
      ];
    },
    fehler: (p) => {
      const r = kuehl({ ...p, w: 'stahl' }), dtF = r.ug / (A_ST * r.d1);
      return [
        { ask: 1, v: -dtF, msg: 'Das ist Tims Resultat. Es fehlen das Fügespiel und die Raumtemperatur.' },
        { ask: 1, v: 20 - dtF, msg: 'Die Raumtemperatur stimmt jetzt. Es fehlt noch das Fügespiel: Δd = Ü<sub>g</sub> + Fügespiel.' },
        { ask: 1, v: -r.dt, msg: 'Das Fügespiel stimmt jetzt. Die Welle startet aber bei 20 °C: t_2 = t_1 − Δt.' },
      ];
    },
    tipps: () => ['Prüfe Tims Δd: Ist das Fügespiel dabei?', 'Prüfe t_2: Von welcher Temperatur startet die Welle?'],
    loesung: (p) => {
      const r = kuehl({ ...p, w: 'stahl' });
      return [
        'a) Tim hat zwei Fehler: Das Fügespiel fehlt in Δd, und er startet bei 0 °C statt bei 20 °C.',
        eq(`Δd = ${UG} + Fügespiel = ${gm(r.ug)} mm + ${gm(p.s / 1000)} mm = ${gm(r.dd)} mm`),
        eq(`Δt = Δd : (α_l · d_1) = ${gm(r.dd)} mm : (${aT(A_ST)} · ${gm(r.d1)} mm) = ${fmt(r.dt, 1)} K`),
        `b) ${eq(`t_2 = t_1 − Δt = 20 °C − ${fmt(r.dt, 1)} K = ${grad(r.t2, 1)} °C`)}`,
      ];
    },
  }),

  task({
    id: 'pv20', karte: 'fuegen', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Zahnrad erwärmen und Welle kühlen',
    gen: bis(() => ({ n: pick([30, 35, 40, 45, 50]), kl: 's6' as const, tN: pick([80, 100, 120]), s: pick([20, 30]) }), (p) => {
      const c = beide(p);
      return c.ddN / c.dd > 0.25 && c.ddN / c.dd < 0.8 && c.tW < -10;
    }),
    draw: (p) => B.welleNabe({ zustand: 'beide', dW: `Ø${p.n} ${p.kl}`, dB: `Ø${p.n} H7`, tW: 't_W = ?', tB: `${p.tN} °C`, welle: 'Welle, gekühlt', nabe: 'Zahnrad, erwärmt' }),
    text: (p) => `Der Ofen der Werkstatt schafft nur ${v(p.tN + ' °C')}. Zahnrad und Welle sind aus unlegiertem Stahl (α_l = ${aT(A_ST)}). Passung ${l('Ø' + p.n + ' H7/' + p.kl)}, Fügespiel ${l(p.s + ' µm')}, Raumtemperatur 20 °C. Abmasse: ${abm(p.n, p.kl)}. Das Zahnrad wird auf ${p.tN} °C erwärmt. Den Rest soll das Kühlen der Welle bringen. a) Welches Δd braucht es insgesamt? b) Wie viel bringt das Zahnrad (d_1 = ${p.n} mm)? c) Auf welche Temperatur t_W muss die Welle (d_1 = Höchstmass der Welle)?`,
    asks: (p) => {
      const c = beide(p);
      return [
        { k: 'a) Δd gesamt', unit: 'mm', v: c.dd, d: 3 },
        { k: 'b) Δd Zahnrad', unit: 'mm', v: c.ddN, d: 4 },
        { k: 'c) t_W', unit: '°C', v: c.tW, d: 1, neg: true, tol: tolT(c.tW, c.dtW) },
      ];
    },
    fehler: (p) => {
      const c = beide(p);
      return [
        { ask: 2, v: 20 - c.dd / (A_ST * c.dW), msg: 'Das Zahnrad bringt schon einen Teil. Die Welle muss nur noch den Rest schaffen: Δd − Δd Zahnrad.' },
        { ask: 2, v: 20 + c.dtW, msg: 'Die Welle wird gekühlt: t_W = 20 °C − Δt.' },
      ];
    },
    tipps: () => ['a) Δd = Ü<sub>g</sub> + Fügespiel', 'b) Δd Zahnrad = α_l · d_1 · (t_N − 20 °C)', 'c) Rest = Δd − Δd Zahnrad. Daraus Δt der Welle und t_W = 20 °C − Δt.'],
    loesung: (p) => {
      const c = beide(p);
      return [
        `a) ${eq(`Δd = ${UG} + Fügespiel = ${gm(c.ug)} mm + ${gm(p.s / 1000)} mm = ${gm(c.dd)} mm`)}`,
        `b) ${eq(`Δd_N = α_l · d_1 · Δt = ${aT(A_ST)} · ${p.n} mm · ${p.tN - 20} K = ${fmt(c.ddN, 4)} mm`)}`,
        eq(`Δd_W = Δd − Δd_N = ${gm(c.dd)} mm − ${fmt(c.ddN, 4)} mm = ${fmt(c.dd - c.ddN, 4)} mm`),
        eq(`Δt = Δd_W : (α_l · d_1) = ${fmt(c.dd - c.ddN, 4)} mm : (${aT(A_ST)} · ${gm(c.dW)} mm) = ${fmt(c.dtW, 1)} K`),
        `c) ${eq(`t_W = 20 °C − Δt = ${grad(c.tW, 1)} °C`)}`,
      ];
    },
  }),

  task({
    id: 'pv21', karte: 'fuegen', stufe: 1, familie: 'schaetzen', src: EIGEN,
    title: 'Kopfrechnen: Wie warm muss die Nabe werden?',
    gen: () => ({ d: pick([25, 50, 100]), k: pick([50, 100, 150, 200]) }),
    draw: (p) => B.welleNabe({ zustand: 'erwaermen', dB: `Ø${p.d}`, tB: 'Δt ≈ ?', tW: '20 °C', welle: 'Welle', nabe: 'Nabe, Stahl' }),
    text: (p) => `Faustregel für Stahl: Der Durchmesser wächst pro 100 K um etwa ${l('1,2 µm je mm')}. Eine Stahlnabe mit Bohrung ${l('Ø' + p.d + ' mm')} muss um ${l(fmt((1.2 * p.d * p.k) / 100 / 1000, 3) + ' mm')} grösser werden. Um wie viel K muss man sie etwa erwärmen? Rechne im Kopf.`,
    asks: (p) => [{ k: 'Δt ≈', unit: 'K', v: p.k, tol: 0.05 }],
    fehler: (p) => [{ ask: 0, v: p.k / 10, msg: 'Pro 100 K sind es 1,2 µm je mm. Rechne mit µm: 1 mm = 1000 µm.' }],
    tipps: (p) => [`Pro 100 K wächst Ø${p.d} um 1,2 µm · ${p.d} = ${fmt(1.2 * p.d)} µm.`, `Gebraucht: ${fmt((1.2 * p.d * p.k) / 100)} µm. Wie oft passt ${fmt(1.2 * p.d)} µm hinein?`],
    loesung: (p) => [
      eq('Δt = Δd : (α_l · d_1)'),
      `Pro 100 K: 1,2 µm · ${p.d} = ${fmt(1.2 * p.d)} µm.`,
      `Gebraucht: ${fmt((1.2 * p.d * p.k) / 100)} µm. ${fmt((1.2 * p.d * p.k) / 100)} : ${fmt(1.2 * p.d)} = ${fmt(p.k / 100)}, also Δt ≈ ${p.k} K.`,
      `Die Nabe muss also auf etwa ${p.k + 20} °C (von 20 °C aus).`,
    ],
  }),

  // =====================================================================
  // Pressverbindung herstellen
  // =====================================================================

  task({
    id: 'pv22', karte: 'pressen', stufe: 1, familie: 'begruenden', src: KL + ' Nr. 8a und 8b',
    title: 'Zahnrad auf eine Achse pressen',
    gen: reihen,
    draw: () => B.einpressen({ frage: true }),
    loesungsbild: () => B.einpressen(),
    text: () => 'Ein Zahnrad wird kalt auf eine Achse gepresst (Längspressverbindung). a) Wie bereitest du das Achsenende vor? b) Was machst du mit den Passflächen? c) Wie presst du ein?',
    asks: (p) => [
      wahl('a) Achsenende', p.o[0], 'Fase ≈ 5°, 2 … 3 mm lang', [
        ['Fase 45°, 0,5 mm lang', 'So eine Fase bricht nur die Kante. Die Nabe findet so nicht sanft auf die Welle.'],
        ['Fase 30°, 8 … 10 mm lang', 'Zu steil und zu lang: Die Passfläche wird unnötig kürzer.'],
        ['Keine Fase, Kante scharf', 'Eine scharfe Kante schabt Material von der Bohrung ab.'],
      ]),
      wahl('b) Passflächen', p.o[1], 'Säubern und einfetten', [
        ['Entfetten und trocken lassen', 'Trocken frisst die Oberfläche beim Einpressen. Man fettet oder ölt ein.'],
        ['Aufrauen und einfetten', 'Aufrauen zerstört die Passfläche. Sie muss sauber und glatt sein.'],
        ['Säubern und lackieren', 'Lack wird beim Einpressen abgeschabt und stört den Sitz.'],
      ]),
      wahl('c) Einpressen', p.o[2], 'Langsam (≤ 2 mm/s) und ausgerichtet', [
        ['Schnell (≥ 20 mm/s) und ausgerichtet', 'Zu schnell: Die Flächen fressen. Höchstens etwa 2 mm/s.'],
        ['Langsam (≤ 2 mm/s) und leicht schräg', 'Schräg verkantet die Nabe. Teile genau ausrichten.'],
        ['Mit Hammerschlägen, ausgerichtet', 'Schläge verkanten die Nabe und beschädigen die Flächen. Mit der Presse gleichmässig drücken.'],
      ]),
    ],
    tipps: () => ['Die Nabe soll sanft auf die Welle finden.', 'Die Flächen dürfen beim Einpressen nicht fressen.'],
    loesung: () => [
      'a) Einführfase am Achsenende: etwa 5°, 2 bis 3 mm lang (Lehrer, Klausur). Machine World und Fachkunde: 2 … 5 mm, höchstens 5°.',
      'b) Passflächen säubern und einfetten (oder einölen).',
      'c) Langsam einpressen, höchstens etwa 2 mm/s. Achse und Nabe genau ausrichten.',
    ],
  }),

  task({
    id: 'pv23', karte: 'pressen', stufe: 1, familie: 'begruenden', src: KL + ' Nr. 9 und 10',
    title: 'Kühlen oder erwärmen?',
    gen: () => ({ fall: pick([0, 1, 2]), frage: pick([0, 1]), ...reihen() }),
    draw: () => B.dreiZustaende(['kalt', 'raum', 'warm'], { namen: true }),
    text: (p) => [
      'Die Nabe hat eingebaute Kunststoffteile.',
      'Das Aussenteil ist zu gross für den Ofen.',
      'Die Welle ist 3 m lang und passt in kein Kältebad. Das Zahnrad ist aus Stahl.',
    ][p.fall] + ` a) Wie bekommst du das Fügespiel? b) ${p.frage === 0 ? 'Das Aussenteil wird erwärmt. Wie heisst dieses Fügen?' : 'Das Innenteil wird gekühlt. Wie heisst diese Verbindung?'}`,
    asks: (p) => {
      const kuehlen = p.fall !== 2;
      const K: [string, string] = ['Innenteil kühlen', 'Das Innenteil zu kühlen geht hier nicht gut. ' + (p.fall === 2 ? 'Die lange Welle passt in kein Kältebad.' : '')];
      const W: [string, string] = ['Aussenteil erwärmen', p.fall === 0 ? 'Der Kunststoff würde beim Erwärmen schmelzen.' : 'Das grosse Aussenteil passt nicht in den Ofen.'];
      const both: [string, string] = ['Beide Teile erwärmen', 'Werden beide warm, wachsen beide. Dann entsteht kein Spiel.'];
      const B1: [string, string] = ['Schrumpfen', 'Schrumpfen: Das Aussenteil wird erwärmt und schrumpft nach dem Fügen auf.'];
      const B2: [string, string] = ['Dehnen', 'Dehnen: Das Innenteil wird gekühlt und dehnt sich nach dem Fügen aus.'];
      const B3: [string, string] = ['Längspressen', 'Beim Längspressen wird kalt mit der Presse eingepresst, ohne Temperatur.'];
      const [r, ...f] = kuehlen ? [K, W, both] : [W, K, both];
      const [r2, ...f2] = p.frage === 0 ? [B1, B2, B3] : [B2, B1, B3];
      return [wahl('a) Vorgehen', p.o[0], r[0], f), wahl('b) Name', p.o[1], r2[0], f2)];
    },
    tipps: () => ['Was hält das Teil nicht aus? Was passt nicht in den Ofen oder ins Kältebad?', 'Schrumpfen: Aussenteil erwärmen. Dehnen: Innenteil kühlen.'],
    loesung: (p) => [
      `a) ${p.fall === 0 ? 'Innenteil kühlen: Der Kunststoff würde beim Erwärmen schmelzen.' : p.fall === 1 ? 'Innenteil kühlen: Das grosse Aussenteil passt nicht in den Ofen.' : 'Aussenteil erwärmen: Die lange Welle passt in kein Kältebad.'}`,
      `b) ${p.frage === 0 ? 'Schrumpfen (Schrumpfverbindung): Aussenteil erwärmen.' : 'Dehnen (Dehnverbindung): Innenteil kühlen.'}`,
      'Gekühlt wird z. B. mit Trockeneis oder flüssigem Stickstoff.',
    ],
  }),

  task({
    id: 'pv24', karte: 'pressen', stufe: 1, familie: 'bild', src: EIGEN,
    title: 'Bild deuten: gekühlt, Raumtemperatur, erwärmt',
    gen: () => ({ r: mische(3) }),
    draw: (p) => B.dreiZustaende(p.r.map((i) => (['kalt', 'raum', 'warm'] as const)[i])),
    loesungsbild: (p) => B.dreiZustaende(p.r.map((i) => (['kalt', 'raum', 'warm'] as const)[i]), { namen: true }),
    text: () => 'Die Bilder zeigen Welle und Nabe in drei Zuständen. Die Welle ist links, die Nabe rechts (im Schnitt). a) In welchem Bild wurde die Welle gekühlt? b) In welchem Bild wurde die Nabe erwärmt? c) In welchem Bild lassen sich die Teile nicht fügen?',
    asks: (p) => {
      const pos = (z: number) => p.r.indexOf(z);
      const NAME = ['Hier ist die Welle gekühlt und kleiner (hellblau).', 'Hier haben beide Raumtemperatur. Die Welle ist grösser als die Bohrung.', 'Hier ist die Nabe erwärmt. Die Bohrung ist grösser.'];
      const why = (i: number) => NAME[p.r[i]];
      return [buchstabe('a) Welle gekühlt', 3, pos(0), why), buchstabe('b) Nabe erwärmt', 3, pos(2), why), buchstabe('c) Fügen geht nicht', 3, pos(1), why)];
    },
    tipps: () => ['Vergleiche die Welle mit den gestrichelten Linien.', 'Bei Raumtemperatur ist die Welle grösser als die Bohrung: Übermass.'],
    loesung: (p) => {
      const L = (z: number) => 'ABC'[p.r.indexOf(z)];
      return [`a) ${L(0)}: Die gekühlte Welle ist kleiner als vorher.`, `b) ${L(2)}: Die erwärmte Nabe hat eine grössere Bohrung.`, `c) ${L(1)}: Bei Raumtemperatur hat die Welle Übermass. Sie geht nicht hinein.`];
    },
  }),

  task({
    id: 'pv25', karte: 'pressen', stufe: 1, familie: 'begruenden', src: KL + ' Nr. 11',
    title: 'Schnappverbindungen',
    gen: () => ({ bsp: pick(['Kabelbinder', 'Abdeckkappe']), ...reihen() }),
    text: () => 'a) Welches Teil hält mit einer Schnappverbindung? b) Was ist typisch für eine Schnappverbindung?',
    asks: (p) => [
      wahl('a) Beispiel', p.o[0], p.bsp, [
        ['Passfeder', 'Eine Passfeder überträgt das Drehmoment formschlüssig in einer Nut. Sie schnappt nicht ein.'],
        ['Spannstift', 'Ein Spannstift wird mit Übermass eingepresst. Er federt, rastet aber nicht ein.'],
        ['Zylinderstift', 'Ein Zylinderstift sitzt mit Übermass in der Bohrung. Er rastet nicht ein.'],
      ]),
      wahl('b) Typisch', p.o[1], 'Ein federnder Haken rastet ein', [
        ['Ein erwärmtes Teil schrumpft auf', 'Das ist eine Schrumpfverbindung.'],
        ['Ein Stift wird mit Übermass gepresst', 'Das ist eine Pressverbindung.'],
        ['Ein Niet wird kalt umgeformt', 'Das ist eine Nietverbindung.'],
      ]),
    ],
    tipps: () => ['Denk an Teile aus Kunststoff, die man von Hand zusammensteckt.', 'Es klickt: Ein Haken federt aus und rastet hinter einer Kante ein.'],
    loesung: () => [
      'a) Kabelbinder oder Abdeckkappe für Bohrungen.',
      'b) Ein federnder Haken biegt sich beim Fügen aus und rastet hinter einer Kante ein.',
      'Schnappverbindungen gibt es lösbar (z. B. Abdeckkappe) und unlösbar (z. B. Kabelbinder ohne Lösehebel).',
    ],
  }),

  // =====================================================================
  // Nietverbindungen
  // =====================================================================

  task({
    id: 'pv26', karte: 'nieten', stufe: 1, familie: 'begruenden', src: KL + ' Nr. 1 und 2',
    title: 'Nieten: Vorteil und Nachteil',
    gen: () => ({ v: pick([0, 1]), n: pick([0, 1]), ...reihen() }),
    text: () => 'a) Welche Aussage ist ein Vorteil von Nietverbindungen? b) Welche Aussage ist ein Nachteil?',
    asks: (p) => [
      wahl('a) Vorteil', p.o[0], ['Verschiedene Werkstoffe lassen sich fügen', 'Das Gefüge der Teile bleibt unverändert'][p.v], [
        ['Die Teile lassen sich zerstörungsfrei lösen', 'Eine Nietverbindung ist unlösbar. Zum Lösen muss man den Niet zerstören.'],
        ['Die Bauteile werden nirgends geschwächt', 'Die Nietlöcher schwächen die Bauteile. Das ist ein Nachteil.'],
        ['Die Bauteile brauchen keine Bohrungen', 'Für jeden Niet braucht es eine Bohrung.'],
      ]),
      wahl('b) Nachteil', p.o[1], ['Die Nietlöcher schwächen die Bauteile', 'Korrosion an der Kontaktstelle ist möglich'][p.n], [
        ['Das Gefüge wird durch Wärme verändert', 'Das ist ein Nachteil beim Schweissen. Beim Nieten bleibt das Gefüge.'],
        ['Nur gleiche Werkstoffe lassen sich fügen', 'Nieten verbindet auch verschiedene Werkstoffe. Das ist ein Vorteil.'],
        ['Die Verbindung löst sich von selbst', 'Ein richtig geschlagener Niet sitzt fest. Er löst sich nicht.'],
      ]),
    ],
    tipps: () => ['Vergleiche mit dem Schweissen: Was passiert dort mit dem Gefüge?', 'Wofür braucht ein Niet Platz im Bauteil?'],
    loesung: () => [
      'Vorteile: Verschiedene Werkstoffe lassen sich fügen. Das Gefüge wird nicht verändert (keine Schweisswärme).',
      'Nachteile: Die Nietlöcher schwächen die Bauteile. An der Kontaktstelle kann Korrosion entstehen.',
    ],
  }),

  task({
    id: 'pv27', karte: 'nieten', stufe: 1, familie: 'begruenden', src: KL + ' Nr. 3 bis 5',
    title: 'Nietwerkstoff und Niettemperatur',
    gen: reihen,
    text: () => 'a) Aus welchem Werkstoff soll der Niet sein? b) Welche Eigenschaft braucht der Nietwerkstoff beim Nieten? c) Bei welcher Temperatur schlägt man Warmniete aus Stahl?',
    asks: (p) => [
      wahl('a) Werkstoff', p.o[0], 'Gleich wie die Bauteile', [
        ['Edler als die Bauteile', 'Zwei verschiedene Metalle bilden mit Feuchtigkeit ein Element. Dann korrodiert das unedlere Metall.'],
        ['Unedler als die Bauteile', 'Dann korrodiert der Niet selbst (Kontaktkorrosion).'],
        ['Härter als die Bauteile', 'Ein harter Niet lässt sich schlecht umformen.'],
      ]),
      wahl('b) Eigenschaft', p.o[1], 'Gut plastisch verformbar', [
        ['Hart und spröde', 'Ein spröder Niet bricht beim Schlagen.'],
        ['Stark elastisch federnd', 'Federt der Niet zurück, bleibt der Schliesskopf nicht in Form.'],
        ['Gut giessbar und flüssig', 'Der Niet wird umgeformt, nicht gegossen.'],
      ]),
      wahl('c) Warmnieten', p.o[2], 'etwa 1000 °C', [
        ['etwa 200 °C', 'So warm wird Stahl noch kaum weicher. Warmnieten braucht etwa 1000 °C.'],
        ['etwa 500 °C', 'Zu kalt: Der Stahl lässt sich so noch nicht gut umformen.'],
        ['etwa 1500 °C', 'So heiss schmilzt Stahl fast. Warmnieten braucht etwa 1000 °C.'],
      ]),
    ],
    tipps: () => ['Zwei verschiedene Metalle mit Feuchtigkeit: Was passiert?', 'Beim Nieten wird der Schliesskopf geformt. Kaltnieten geschieht bei etwa 20 °C.'],
    loesung: () => [
      'a) Gleicher Werkstoff wie die Bauteile. So entsteht keine elektrochemische Korrosion (Kontaktkorrosion).',
      'b) Beim Nieten gut plastisch verformbar. Im Betrieb trotzdem fest genug.',
      'c) Warmnieten bei etwa 1000 °C, Kaltnieten bei Raumtemperatur (etwa 20 °C).',
    ],
  }),

  task({
    id: 'pv28', karte: 'nieten', stufe: 1, familie: 'bild', src: EIGEN,
    title: 'Nietarten im Bild erkennen',
    gen: () => {
      const r = mische(4), f = mische(4);
      return { r, f1: f[0], f2: f[1] };
    },
    draw: (p) => B.nietArten(p.r.map((i) => ART[i])),
    loesungsbild: (p) => B.nietArten(p.r.map((i) => ART[i]), { namen: true }),
    text: (p) => `Das Bild zeigt vier Nietarten im Schnitt. a) Welcher Buchstabe zeigt den ${B.NIET_NAME[ART[p.f1]]}? b) Welcher Buchstabe zeigt den ${B.NIET_NAME[ART[p.f2]]}?`,
    asks: (p) => {
      const why = (i: number) => `${'ABCD'[i]} ist ein ${B.NIET_NAME[ART[p.r[i]]]}: ${NIET_MERK[ART[p.r[i]]]}`;
      return [buchstabe(`a) ${B.NIET_NAME[ART[p.f1]]}`, 4, p.r.indexOf(p.f1), why), buchstabe(`b) ${B.NIET_NAME[ART[p.f2]]}`, 4, p.r.indexOf(p.f2), why)];
    },
    tipps: () => ['Schau auf die Köpfe: gewölbt, kegelig versenkt oder mit Dorn?', 'Hohlniet: Der Schaft ist innen hohl. Blindniet: Ein Dorn steckt im Niet.'],
    loesung: (p) => p.r.map((i, j) => `${'ABCD'[j]}: ${B.NIET_NAME[ART[i]]}. ${NIET_MERK[ART[i]]}`),
  }),

  task({
    id: 'pv29', karte: 'nieten', stufe: 1, familie: 'begruenden', src: KL + ' Nr. 6 und 7',
    title: 'Nur von einer Seite zugänglich',
    gen: () => ({ fall: pick([0, 1, 2, 3]), ...reihen() }),
    draw: () => B.nietArten(['blind', 'halbrund', 'senk', 'hohl']),
    text: (p) => [
      'Ein Typenschild wird auf ein geschlossenes Gehäuse genietet.',
      'Ein Blech wird auf ein Vierkantrohr genietet. Ins Rohr kommt man nicht hinein.',
      'Im Karosseriebau wird ein Blech an einen geschlossenen Träger genietet.',
      'Im Flugzeugbau wird eine Verkleidung auf einen Hohlträger genietet.',
    ][p.fall] + ' a) Welche Nietart nimmst du? b) Warum?',
    asks: (p) => [
      wahl('a) Nietart', p.o[0], 'Blindniet', [
        ['Halbrundniet', 'Für den Halbrundniet braucht es auf der Rückseite einen Gegenhalter. Dort kommt man nicht hin.'],
        ['Senkniet', 'Auch der Senkniet wird von beiden Seiten geschlagen.'],
        ['Hohlniet', 'Der Hohlniet wird auf der Rückseite umgebördelt. Dazu braucht es dort ein Werkzeug.'],
      ]),
      wahl('b) Grund', p.o[1], 'Die Rückseite ist nicht zugänglich', [
        ['Der Blindniet hält am meisten aus', 'Blindniete halten nicht mehr aus als andere Niete. Es geht um den Zugang.'],
        ['Der Blindniet braucht keine Bohrung', 'Auch der Blindniet braucht eine Bohrung.'],
        ['Der Blindniet lässt sich wieder lösen', 'Auch eine Blindnietung ist unlösbar.'],
      ]),
    ],
    tipps: () => ['Kommst du mit dem Werkzeug auf die Rückseite?', 'Der Blindniet wird von einer Seite gesetzt: Ein Dorn zieht den Schaft hinten auf.'],
    loesung: () => [
      'a) Blindniet.',
      'b) Man kommt nur von einer Seite an die Nietstelle. Beim Blindniet zieht die Nietzange den Dorn heraus. Der Dornkopf staucht den Schaft auf der Rückseite zum Schliesskopf.',
      'Typische Einsätze: Flugzeugbau, Typenschilder, Karosseriebau.',
    ],
  }),

  task({
    id: 'pv30', karte: 'nieten', stufe: 1, familie: 'bild', src: EIGEN,
    title: 'Teile einer Nietverbindung',
    gen: () => ({ r: mische(3), ...reihen() }),
    draw: (p) => B.nietTeile(p.r.map((i) => String(i + 1)) as [string, string, string]),
    text: () => 'Der Niet wurde von oben in die Bohrung gesteckt und unten geschlagen. a) Was zeigt Nummer 1? b) Was zeigt Nummer 2? c) Was zeigt Nummer 3? d) Was ist die Klemmlänge?',
    asks: (p) => {
      const TEIL = ['Setzkopf', 'Nietschaft', 'Schliesskopf'];
      const WHY = ['Der Setzkopf ist schon vor dem Nieten da. Er liegt auf der Seite, wo der Niet eingesteckt wurde.', 'Der Nietschaft steckt in der Bohrung und hält die Bleche zusammen.', 'Der Schliesskopf entsteht erst beim Nieten. Er liegt auf der anderen Seite.'];
      const teil = (nr: number) => p.r.indexOf(nr - 1);
      const frage = (k: string, nr: number, o: number[]) => {
        const t = teil(nr);
        return wahl(k, o, TEIL[t], [0, 1, 2].filter((i) => i !== t).map((i) => [TEIL[i], `Nummer ${nr} ist nicht der ${TEIL[i]}. ${WHY[i]}`] as [string, string]));
      };
      return [
        frage('a) Nummer 1', 1, p.o[0]),
        frage('b) Nummer 2', 2, p.o[1]),
        frage('c) Nummer 3', 3, p.o[2]),
        wahl('d) Klemmlänge', p.o[0], 'Dicke aller Bleche zusammen', [
          ['Länge des ganzen Niets', 'Die Köpfe gehören nicht zur Klemmlänge.'],
          ['Länge des Schaftes vor dem Nieten', 'Der Schaft ist vor dem Nieten länger. Ein Teil davon wird zum Schliesskopf.'],
          ['Dicke des dünnsten Blechs', 'Der Niet klemmt alle Bleche, nicht nur eines.'],
        ]),
      ];
    },
    tipps: () => ['Von oben eingesteckt: Oben ist der Kopf, der schon vorher da war.', 'Unten geschlagen: Dort entsteht der neue Kopf.'],
    loesung: (p) => {
      const TEIL = ['Setzkopf', 'Nietschaft', 'Schliesskopf'];
      return [
        ...[1, 2, 3].map((nr) => `Nummer ${nr}: ${TEIL[p.r.indexOf(nr - 1)]}.`),
        'Setzkopf: oben, schon vorher da. Schliesskopf: unten, beim Nieten geformt.',
        'Klemmlänge: Dicke aller Bleche zusammen. Der Schaft muss um die Länge für den Schliesskopf länger sein.',
      ];
    },
  }),

  task({
    id: 'pv31', karte: 'nieten', stufe: 2, familie: 'rechnen', src: 'nach Rechenbuch Metall S. 123 Nr. 3',
    title: 'Flächenpressung in der Nietbohrung',
    gen: erst({ F: 1, n: 4, d: 11, s: 5 }, () => ({ F: pick([1, 2, 4, 5, 8, 10]), n: pick([2, 3, 4, 6]), d: pick([5, 6, 8, 11, 13]), s: pick([3, 4, 5, 6, 8]) })),
    draw: (p) => B.ueberlappung({ F: `F = ${p.F} kN`, angaben: `s = ${p.s} mm, d = ${p.d} mm, ${p.n} Niete` }),
    text: (p) => `Zwei Bleche (je ${l('s = ' + p.s + ' mm')}) sind überlappt genietet: ${p.n} Niete mit ${l('d = ' + p.d + ' mm')}. Die Zugkraft ist ${f('F = ' + p.F + ' kN')}. Alle Niete tragen gleich viel. a) Wie gross ist die gedrückte Fläche A an einem Niet (Projektionsfläche d · s)? b) Wie gross ist die Flächenpressung p an der Lochwand?`,
    asks: (p) => [{ k: 'a) A', unit: 'mm²', v: p.d * p.s }, { k: 'b) p', unit: 'N/mm²', v: lochleibung(p.F * 1000, p.n, p.d, p.s), d: 2 }],
    fehler: (p) => [
      { ask: 0, v: (Math.PI * p.d * p.d) / 4, msg: 'Das ist die Kreisfläche (für das Abscheren). Die Lochwand drückt auf die Projektionsfläche d · s.' },
      { ask: 1, v: (p.F * 1000) / (p.d * p.s), msg: `Die Kraft verteilt sich auf ${p.n} Niete. Teile auch durch n.` },
      { ask: 1, v: (p.F * 1000) / (p.n * (Math.PI * p.d * p.d) / 4), msg: 'Mit der Kreisfläche rechnest du die Scherspannung. Für die Flächenpressung: A = d · s.' },
    ],
    tipps: (p) => ['Der Niet drückt auf die Lochwand. Die Fläche ist ein Rechteck: Durchmesser mal Blechdicke.', `F in N: ${p.F} kN = ${fmt(p.F * 1000)} N.`, 'p = F : (n · A)'],
    loesung: (p) => [
      `a) ${eq(`A = d · s = ${p.d} mm · ${p.s} mm = ${p.d * p.s} mm²`)}`,
      `b) ${eq(`p = F : (n · A) = ${fmt(p.F * 1000)} N : (${p.n} · ${p.d * p.s} mm²) = ${fmt(lochleibung(p.F * 1000, p.n, p.d, p.s), 2)} N/mm²`)}`,
      'Die Lochwand wird gedrückt (Lochleibung). Der Niet selbst wird zusätzlich auf Abscheren beansprucht.',
    ],
    erklaerung: (p) => {
      const b = () => B.ueberlappung({ F: `F = ${p.F} kN`, angaben: `s = ${p.s} mm, d = ${p.d} mm, ${p.n} Niete` });
      const pp = lochleibung(p.F * 1000, p.n, p.d, p.s);
      return E(
        [gg(`F = ${p.F} kN, ${p.n} Niete, d = ${p.d} mm, s = ${p.s} mm`, 'A und p'), b],
        ['Die Bleche ziehen in entgegengesetzte Richtungen. Jeder Niet drückt dabei auf eine Seite seiner Lochwand (magenta).', b],
        [`Die gedrückte Fläche ist die Projektion: A = d · s = ${p.d} · ${p.s} = ${p.d * p.s} mm².`, b],
        [`Die Kraft verteilt sich auf ${p.n} Niete: p = ${fmt(p.F * 1000)} N : (${p.n} · ${p.d * p.s} mm²) = ${fmt(pp, 2)} N/mm².`, b],
      );
    },
  }),

  task({
    id: 'pv32', karte: 'nieten', stufe: 3, familie: 'kette', src: EIGEN,
    title: 'Warmniet: Was passiert beim Abkühlen?',
    gen: () => ({ lk: pick([10, 15, 20, 25, 30]), tn: pick([900, 1000, 1100]), ...reihen() }),
    draw: (p) => B.nietTeile(undefined, { temp: `${p.tn} °C → 20 °C` }),
    text: (p) => `Ein Stahlniet wird bei etwa ${v(p.tn + ' °C')} geschlagen. Die Klemmlänge (beide Bleche zusammen) ist ${l('l_1 = ' + p.lk + ' mm')}. Danach kühlt der Niet auf 20 °C ab. Rechne vereinfacht mit α_l = ${aT(A_ST)} (bei hoher Temperatur ist α_l in Wirklichkeit etwas grösser). a) Um wie viel mm möchte der Nietschaft kürzer werden? b) Was bewirkt das?`,
    asks: (p) => [
      { k: 'a) Δl', unit: 'mm', v: aenderung(A_ST, p.lk, p.tn - 20), d: 3 },
      wahl('b) Wirkung', p.o[0], 'Die Köpfe pressen die Bleche zusammen', [
        ['Die Köpfe heben von den Blechen ab', 'Der Schaft wird kürzer. Die Köpfe werden also gegen die Bleche gezogen, nicht weg.'],
        ['Die Bleche werden auseinandergedrückt', 'Der kürzere Schaft zieht die Köpfe zusammen. Die Bleche werden zusammengepresst.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: aenderung(A_ST, p.lk, p.tn), msg: 'Der Niet kühlt nur bis 20 °C ab. Δt = t_1 − 20 °C.' }],
    tipps: () => ['Δl = α_l · l_1 · Δt', 'Die Bleche sind im Weg: Der Schaft kann nicht kürzer werden. Er wird gespannt.'],
    loesung: (p) => [
      `a) ${eq(`Δl = α_l · l_1 · Δt = ${aT(A_ST)} · ${p.lk} mm · ${p.tn - 20} K = ${fmt(aenderung(A_ST, p.lk, p.tn - 20), 3)} mm`)}`,
      'b) Die Bleche verhindern, dass der Schaft kürzer wird. Er steht unter Zug. Die Köpfe pressen die Bleche fest zusammen.',
      'Darum halten warm geschlagene Niete die Bleche besonders fest zusammen (Reibschluss).',
    ],
  }),
];

// ---------- Rechenwege mit Daten ----------

/** pv5: warm gemessene Welle. */
function warm(p: { d: number; dm: number; t: number }) {
  const W = W6(p.d, 'h6');
  const dd = aenderung(A_ST, p.dm, p.t - 20);
  const d20 = p.dm - dd;
  const lo = p.d + W[0] / 1000, hi = p.d + W[1] / 1000;
  return { dd, d20, lo, hi, lage: d20 < lo ? 0 : d20 > hi ? 2 : 1 };
}

/** pv14, pv19: Welle kühlen. d_1 = Höchstmass der Welle (wie Klausur Nr. 12). Längen in mm. */
function kuehl(p: { n: number; kl: WelleKl; w: Werkstoff; s: number }) {
  const b: Abmass = H7(p.n), w: Abmass = W6(p.n, p.kl), u = uebermass(b, w);
  const d1 = p.n + w[1] / 1000;
  const r = fuegen({ d1, ug: u.g / 1000, spiel: p.s / 1000, a: WERKSTOFF[p.w].a, t1: 20, art: 'kuehlen' });
  return { b, w, ug: u.g / 1000, uk: u.k / 1000, d1, ...r };
}

/** pv15: Nabe erwärmen. d_1 = Mindestmass der Bohrung. */
function warmN(p: { n: number; kl: WelleKl; w: Werkstoff; s: number }) {
  const b: Abmass = H7(p.n), w: Abmass = W6(p.n, p.kl), u = uebermass(b, w);
  const d1 = p.n + b[0] / 1000;
  const r = fuegen({ d1, ug: u.g / 1000, spiel: p.s / 1000, a: WERKSTOFF[p.w].a, t1: 20, art: 'erwaermen' });
  return { b, w, ug: u.g / 1000, d1, ...r };
}

/** pv20: Zahnrad erwärmen und Welle kühlen. */
function beide(p: { n: number; kl: WelleKl; tN: number; s: number }) {
  const u = uebermass(H7(p.n), W6(p.n, p.kl));
  const ug = u.g / 1000, dd = ug + p.s / 1000;
  const ddN = aenderung(A_ST, p.n, p.tN - 20);
  const dW = p.n + W6(p.n, p.kl)[1] / 1000;
  const dtW = (dd - ddN) / (A_ST * dW);
  return { ug, dd, ddN, dW, dtW, tW: 20 - dtW };
}

const ART: B.NietArt[] = ['halbrund', 'senk', 'blind', 'hohl'];
const NIET_MERK: Record<B.NietArt, string> = {
  halbrund: 'gewölbte Köpfe auf beiden Seiten.',
  senk: 'die Köpfe liegen kegelig versenkt in den Blechen.',
  blind: 'ein Dorn steckt im Niet. Er wird von einer Seite gesetzt.',
  hohl: 'der Schaft ist innen hohl und an den Enden umgebördelt.',
};
