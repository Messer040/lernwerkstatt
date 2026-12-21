// Gemischte Schaltung nur mit Text: Elias zeichnet den Schaltplan selbst (Niveau-Check N13, 21.12.2026).
// Aufgabenlogik nach Arbeitsbuch Physik 140/7–8 («Entwerfen Sie einen Schaltplan …», eine Teilspannung gemessen).
// Buchwerte beim ersten Aufruf (140/8), danach eigene Werte. Die Lösung zeigt den Schaltplan.
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, r as ev } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import { schaltung } from './bilder';
import { P, R, S, par } from './netz';

const AP = 'nach Arbeitsbuch Physik ';
const om = (x: number) => `${fmt(x)} Ω`;

type G = { r1: number; r2: number; r3: number; I: number };
const PAARE: [number, number][] = [[10, 40], [20, 30], [30, 60], [12, 24], [40, 60], [15, 30], [20, 20], [60, 30]];

const GM30: Task = task({
  id: 'gm30', karte: 'zweig', stufe: 2, familie: 'kette', title: 'Schaltplan selbst zeichnen, dann rechnen', src: `${AP}140/7–8`,
  gen: erst<G>({ r1: 10, r2: 40, r3: 32, I: 1.5 }, () => {
    const [r1, r2] = pick(PAARE);
    return { r1, r2, r3: pick([10, 15, 20, 30, 32, 40, 50]), I: pick([0.5, 1, 1.5, 2, 2.5]) };
  }),
  text: (p) => {
    const U = p.I * (par(p.r1, p.r2) + p.r3);
    return `R_1 = ${om(p.r1)} und R_2 = ${om(p.r2)} sind parallel geschaltet. Zu dieser Gruppe liegt R_3 = ${om(p.r3)} in Reihe. Die ganze Schaltung liegt an ${sp('U = ' + fmt(U) + ' V')}. An R_3 misst man ${sp('U_3 = ' + fmt(p.I * p.r3) + ' V')}. Zeichne zuerst den Schaltplan mit allen Strom- und Spannungspfeilen. Berechne dann a) die Spannung ${sp('U_12')} an der Parallelgruppe, b) den Gesamtstrom ${st('I')}, c) den Strom ${st('I_1')} durch R_1, d) den Strom ${st('I_2')} durch R_2 und e) den Ersatzwiderstand ${ev('R')} aus den Einzelwiderständen.`;
  },
  asks: (p) => {
    const U12 = p.I * par(p.r1, p.r2);
    return [
      { k: 'a) U_12', unit: 'V', v: U12, d: 3 },
      { k: 'b) I', unit: 'A', v: p.I, d: 3 },
      { k: 'c) I_1', unit: 'A', v: U12 / p.r1, d: 3 },
      { k: 'd) I_2', unit: 'A', v: U12 / p.r2, d: 3 },
      { k: 'e) R', unit: 'Ω', v: par(p.r1, p.r2) + p.r3, d: 2 },
    ];
  },
  fehler: (p) => {
    const U = p.I * (par(p.r1, p.r2) + p.r3), U12 = p.I * par(p.r1, p.r2);
    return [
      { ask: 0, v: p.I * p.r3, msg: 'Das ist U_3. An der Parallelgruppe liegt der Rest: U_12 = U − U_3.' },
      { ask: 1, v: U / p.r3, msg: 'An R_3 liegt nur U_3, nicht die ganze Spannung: I = U_3 : R_3.' },
      { ask: 2, v: U / p.r1, msg: 'An R_1 liegt nur U_12, nicht U.' },
      { ask: 2, v: (p.I * p.r1) / (p.r1 + p.r2), msg: 'Stromteiler verkehrt: Der kleinere Widerstand bekommt den grösseren Strom. I_1 = U_12 : R_1.' },
      { ask: 4, v: p.r1 + p.r2 + p.r3, msg: 'R_1 und R_2 liegen parallel, nicht in Reihe: zuerst R_12 = R_1 · R_2 : (R_1 + R_2).' },
      { ask: 3, v: U12 / p.r1, msg: 'Das ist I_1. Für I_2 durch R_2 teilen.' },
    ];
  },
  tipps: () => [
    'Skizze: Quelle links, oben zuerst R_1 und R_2 übereinander (parallel), dann R_3 in Reihe, Rückleitung unten. Gesamtstrom I in der Zuleitung.',
    'Maschenregel: U = U_12 + U_3. Durch R_3 fliesst der Gesamtstrom: I = U_3 : R_3.',
    'I_1 = U_12 : R_1, I_2 = U_12 : R_2. Kontrolle: I_1 + I_2 = I. R = R_1 · R_2 : (R_1 + R_2) + R_3, Kontrolle R = U : I.',
  ],
  loesung: (p) => {
    const U = p.I * (par(p.r1, p.r2) + p.r3), U3 = p.I * p.r3, r12 = par(p.r1, p.r2), U12 = p.I * r12;
    return [
      `<b>Gegeben:</b> R_1 = ${om(p.r1)}, R_2 = ${om(p.r2)}, R_3 = ${om(p.r3)}, U = ${fmt(U)} V, U_3 = ${fmt(U3)} V. <b>Gesucht:</b> U_12, I, I_1, I_2, R. Schaltplan: siehe Bild.`,
      `a) ${eq(`${sp('U_12')} = ${sp('U')} − ${sp('U_3')} = ${fmt(U)} V − ${fmt(U3)} V = ${sp(fmt(U12) + ' V')}`)}`,
      `b) ${eq(`${st('I')} = ${sp('U_3')} : R_3 = ${fmt(U3)} V : ${om(p.r3)} = ${st(fmt(p.I, 3) + ' A')}`)}`,
      `c) ${eq(`${st('I_1')} = ${sp('U_12')} : R_1 = ${fmt(U12)} V : ${om(p.r1)} = ${st(fmt(U12 / p.r1, 3) + ' A')}`)}`,
      `d) ${eq(`${st('I_2')} = ${sp('U_12')} : R_2 = ${fmt(U12)} V : ${om(p.r2)} = ${st(fmt(U12 / p.r2, 3) + ' A')}`)}. Kontrolle: ${eq(`I_1 + I_2 = ${fmt(U12 / p.r1 + U12 / p.r2, 3)} A = I`)}`,
      `e) ${eq(`R_12 = R_1 · R_2 : (R_1 + R_2) = ${om(r12)}`)}, ${eq(`${ev('R')} = R_12 + R_3 = ${om(r12)} + ${om(p.r3)} = ${ev(om(r12 + p.r3))}`)}. Kontrolle: ${eq(`R = U : I = ${fmt(U)} V : ${fmt(p.I, 3)} A = ${om(U / p.I)}`)}`,
    ];
  },
  loesungsbild: (p) => schaltung(
    S(P(R('R_1', p.r1, { i: 'I_1' }), R('R_2', p.r2, { i: 'I_2' })), R('R_3', p.r3, { u: `U_3 = ${fmt(p.I * p.r3)} V` })),
    { U: `U = ${fmt(p.I * (par(p.r1, p.r2) + p.r3))} V`, I: 'I', titel: 'Schaltplan zur Aufgabe' },
  ),
});

export const AUFGABEN_OHNE_BILD: Task[] = sauber([GM30]);
