// Lücke aus dem Abgleich mit dem Arbeitsbuch Physik (P64, 22.12.2026): Verlustleistung am Vorwiderstand.
// Nachgerechnet in tests/elektro-ap-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { reihe } from './bilder';

/** Vorwiderstand für ein Gerät mit UG und I an U: Wert, Verlustleistung, genutzter Anteil. */
export const vorwid = (U: number, UG: number, I: number) => ({ Uv: U - UG, R: (U - UG) / I, P: (U - UG) * I, PG: UG * I, eta: UG / U });
const REIHE_P = [1, 2, 5, 10, 25, 50, 100, 200, 300, 500, 1000];
/** Stelle des kleinsten Nennwerts, der P aushält. */
const stelle = (P: number) => REIHE_P.findIndex((x) => x >= P);
type R28 = { U: number; UG: number; I: number; g: string; o: number[][] };
const R28: Task = task({
  id: 'r28', karte: 'vorwid', stufe: 3, familie: 'kette', title: 'Vorwiderstand: Wie viel Energie geht verloren?', src: 'nach Arbeitsbuch Physik 135/7–8 (eigene Werte)',
  gen: erst<R28>({ U: 24, UG: 12, I: 1.5, g: 'Eine Pumpe', o: ord(4) }, () => ({ ...pick([{ U: 24, UG: 6, I: 0.5, g: 'Ein Lüfter' }, { U: 230, UG: 60, I: 2, g: 'Eine alte Bogenlampe' }, { U: 48, UG: 24, I: 3, g: 'Ein Heizkissen' }, { U: 24, UG: 9, I: 0.4, g: 'Ein Messgerät' }]), o: ord(4) })),
  text: (p) => `${p.g} braucht ${f(fmt(p.UG) + ' V')} und ${m(fmt(p.I) + ' A')}. Vorhanden sind ${l(p.U + ' V')}. Ein Vorwiderstand R_V soll die restliche Spannung aufnehmen. Zeichne den Schaltplan. Berechne a) R_V, b) die Verlustleistung an R_V und c) wie viel Prozent der gesamten Leistung im Gerät ankommen. d) Welche Belastbarkeit muss R_V mindestens haben?`,
  asks: (p) => {
    const v = vorwid(p.U, p.UG, p.I), k = stelle(v.P), w = (i: number) => `${REIHE_P[i]} W`;
    return [
      { k: 'a) R_V', unit: 'Ω', v: v.R }, { k: 'b) P_V', unit: 'W', v: v.P }, { k: 'c) Anteil', unit: '%', v: 100 * v.eta, d: 1 },
      W('d) kleinster Nennwert, der reicht', p.o[0], w(k), [
        [w(k - 1), `R_V nimmt ${fmt(v.P)} W auf. Das ist mehr, als dieser Widerstand aushält.`], [w(k - 2), `R_V nimmt ${fmt(v.P)} W auf. Dieser Widerstand verbrennt.`],
        [w(k + 1), 'Das hält, ist aber nicht der kleinste Nennwert, der reicht.'],
      ]),
    ];
  },
  fehler: (p) => {
    const v = vorwid(p.U, p.UG, p.I);
    return [
      { ask: 0, v: p.U / p.I, msg: 'An R_V liegt nicht die ganze Spannung. Zieh zuerst die Gerätespannung ab.' }, { ask: 0, v: p.UG / p.I, msg: 'Das ist der Widerstand des Geräts.' },
      { ask: 1, v: p.U * p.I, msg: 'Das ist die gesamte Leistung.' }, { ask: 1, v: v.PG, msg: 'Das ist die Leistung im Gerät.' },
      { ask: 2, v: 100 * (1 - v.eta), msg: 'Das ist der Verlust. Gefragt ist der Teil, der im Gerät ankommt.' },
    ];
  },
  tipps: () => ['Reihenschaltung: Durch R_V fliesst derselbe Strom wie durch das Gerät.', 'U_V = U − U_Gerät, dann R_V = U_V : I und P_V = U_V · I.', 'Anteil = P_Gerät : P_gesamt · 100 %.'],
  loesung: (p) => {
    const v = vorwid(p.U, p.UG, p.I);
    return [
      `${eq(`${f('U_V')} = ${l('U')} − ${f('U_G')} = ${p.U} V − ${p.UG} V = ${f(fmt(v.Uv) + ' V')}`)}`,
      `a) ${eq(`R_V = ${f('U_V')} : ${m('I')} = ${fmt(v.Uv)} V : ${fmt(p.I)} A = ${fmt(v.R)} Ω`)}`,
      `b) ${eq(`P_V = ${f('U_V')} · ${m('I')} = ${fmt(v.Uv)} V · ${fmt(p.I)} A = ${fmt(v.P)} W`)}`,
      `c) ${eq(`P_G : P_gesamt · 100 % = ${fmt(v.PG)} W : ${fmt(p.U * p.I)} W · 100 % = ${fmt(100 * v.eta, 1)} %`)}. Der Rest wird Wärme.`,
      `d) Der nächste Nennwert über ${fmt(v.P)} W ist ${REIHE_P[stelle(v.P)]} W.`,
    ];
  },
  loesungsbild: (p) => { const v = vorwid(p.U, p.UG, p.I); return reihe([{ name: 'R_V', wert: `${fmt(v.R)} Ω`, u: `${fmt(v.Uv)} V` }, { name: 'Gerät', u: `${p.UG} V` }], { U: `U = ${p.U} V`, I: `${fmt(p.I)} A`, gross: true }); },
});

export const AUFGABEN_ABWECHSLUNG: Task[] = sauber([R28]);
