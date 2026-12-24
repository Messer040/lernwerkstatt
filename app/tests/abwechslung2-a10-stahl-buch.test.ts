// Abwechslung Runde 2, Paket a10-stahl (22.12.2026): Resultate des ersten Wertesatzes von Hand nachgerechnet,
// Tabellenwerte wie im Tabellenbuch Metall (Seite im Titel).
import { describe, expect, it } from 'vitest';
import type { NumAsk, Task } from '../src/core/types';
import { ABWECHSLUNG as BZ, RE_QT } from '../src/faecher/werkstoff/bezeichnung/abwechslung';
import { ABWECHSLUNG as FC } from '../src/faecher/werkstoff/fe-c/abwechslung';
import { ABWECHSLUNG as HA, KALT_LEG, TIEFE5 } from '../src/faecher/werkstoff/gluehen-haerten/abwechslung';
import { ABWECHSLUNG as VG, ANLASSREIHE, V29D } from '../src/faecher/werkstoff/vergueten/abwechslung';
import { ABWECHSLUNG as KO } from '../src/faecher/werkstoff/korrosion/abwechslung';
import { ABWECHSLUNG as LO, LUECKEN } from '../src/faecher/steuerung/logik/abwechslung';
import { ABWECHSLUNG as PN, Q100 } from '../src/faecher/steuerung/pneumatik/abwechslung';
import { ABWECHSLUNG as GR } from '../src/faecher/steuerung/grafcet/abwechslung';
import { wert } from '../src/faecher/werkstoff/daten';

/** Zahlen- und Auswahlantworten mit festen Werten (Reihenfolge der Auswahl spielt keine Rolle). */
const T = Object.fromEntries([BZ, FC, HA, VG, KO, LO, PN, GR].flat().map((t: Task) => [t.id, t]));
const pruef = (id: string, soll: (number | string)[]) => {
  const ist = antw(id);
  expect(ist.length, id).toBe(soll.length);
  soll.forEach((s, i) => (typeof s === 'number' ? expect(Math.abs((ist[i] as number) - s), `${id} ask ${i}: ${ist[i]} statt ${s}`).toBeLessThan(Math.max(0.006 * Math.abs(s), 1e-9)) : expect(ist[i], id).toBe(s)));
};
const antw = (id: string) => { const p = T[id].gen(); return T[id].asks(p).map((a) => ('v' in a ? (a as NumAsk).v : (a as { opts: string[]; a: number }).opts[(a as { a: number }).a])); };

describe('Abwechslung Runde 2, a10-stahl: erster Wertesatz von Hand', () => {
  it.each<[string, (number | string)[]]>([
    ['bz43', [750, 650, 13.33, 'Der Kern kühlt beim Abschrecken langsamer ab.']], // TB S. 142; 100 : 750
    ['bz44', ['16MnCr5', '42CrMo4', 'C45E']],
    ['bz45', [397.18, 7, 30, 'mehr als die alte']], // 600 · 235 : 355
    ['bz46', [250, 'EN-GJL-250', 'Lamellen']],
    ['fc46', [817, 788, 'Austenit und Ferrit']], // 911 − 188 · 0,5
    ['fc47', [788, 0.4, 'Der restliche Austenit wird zu Perlit.']],
    ['fc48', [55, 0.44, 'C45']],
    ['fc49', [1150, 1500, 350, 'Punkt C mit 1147 °C']],
    ['h27', [790, 135, 'Öl', 62]], // 770 : 7 = 110, + 25
    ['h28', [830, 'war noch Ferrit da, er bleibt weich', 'wird das Korn grob und der Stahl spröde', 820]],
    ['h29', [28, 52, 24, 'nur 42CrMo4']],
    ['h30', ['Sägen → Schweissen → Glühen → Fräsen', 5.8, 13.8, 'Es bleibt gleich, die Temperatur liegt unter 723 °C.']], // 5,8 + 2 + 6
    ['v28', [2, 1, 'Einfachhärten', 780]],
    ['v29', [590, 14, 550, 'Der Bolzen ist zäher, aber zu wenig fest.']],
    ['v30', [40, 65, 25, 'bis 400 °C fast gleich, dann steigt sie']],
    ['v31', [25.3, 0.95, 0.65]],
    ['k32', [-1.67, 0.34, 8.04, 'Aluminium']], // 2,01 V · 4
    ['k33', [7.85, 11, 0.1401, 'Er wird jedes Jahr kleiner.']], // 11 : 785 cm
    ['k34', [3, 10, 15.6, 'das Aluminiumblech an der Schraube']],
    ['k35', [7.13, 399.3, 46.67, 90]], // 7,13 · 80 dm² · 0,0007 dm; 70 : 1,5; 60 · 1,5
    ['lo44', [4, '(E1*E2) + (E1*E3) + (E2*E3)', 3]],
    ['lo45', ['NAND', '0', 3]],
    ['lo46', [14, 24, 'löschdominant, denn AUS gewinnt']],
    ['lo47', [8, 6, 66.67, -4]],
    ['lo48', ['Temperatur', 'anzeigen und selbstständig regeln', 'Alarm beim oberen Grenzwert', 'LI und AL']], // TB S. 458
    ['pn46', [1410, 63, 1100]], // 940 N · 6 : 4; 1650 · 4 : 6
    ['pn47', [1178.1, 0.883, 4, 693.3]], // 60 · 19,635; 1040 : 1178
    ['pn48', [400, 150, 20.69, 14.71]], // 60 : 2,9; 0,5 : 3,4
    ['pn49', [0.707, 0.55, 94.2, 22.2]], // 2 · 0,157 · 20 · 15
    ['gr46', [7, 2, '–BG3', 'Gleiche Signale, aber verschiedene nächste Befehle.']],
    ['gr47', [2.4, 300, '–BG4']], // 6 s + 6 s = 12 s
    ['gr48', [4, 10, '–BG1*[C<4]']],
    ['gr49', ['3s/–BG5/6s', 7, 13, 'Sie startet gar nicht.']], // TB S. 442; 14 + 6 − 7
  ])('%s', (id, soll) => pruef(id, soll));

  it('Tabellenwerte wie im Seitenbild (TB S. 142, 168, 169, 436)', () => {
    expect(RE_QT).toEqual({ C45E: [430, 370], C60E: [520, 450], '34Cr4': [590, 460], '41Cr4': [660, 560], '42CrMo4': [750, 650], '30CrNiMo8': [850, 800] });
    expect(KALT_LEG.map((z) => [z.k, z.von, z.bis, z.m, z.h0, z.h200])).toEqual([['90MnCrV8', 780, 800, 'Öl', 65, 62], ['102Cr6', 830, 850, 'Öl', 65, 62], ['X210CrW12', 960, 980, 'Öl', 64, 62], ['X153CrMoV12', 1010, 1030, 'Luft', 63, 61]]);
    expect(TIEFE5).toEqual({ C35E: [22, 49], C45E: [28, 57], C60E: [35, 62], '34Cr4': [45, 56], '41Cr4': [50, 60], '42CrMo4': [52, 61], '50CrMo4': [57, 64] });
    expect(ANLASSREIHE).toEqual({ '90MnCrV8': [65, 62, 56, 50, 42, 40], '102Cr6': [65, 62, 57, 50, 43, 40], 'HS6-5-2C': [64, 62, 62, 62, 65, 65], 'HS2-9-1-8': [66, 62, 62, 61, 68, 69] });
    expect(Q100).toEqual({ 10: 0.864, 8: 0.707, 6: 0.55, 4: 0.39 });
  });
  it('v29: nur eine der vier Anlasstemperaturen erfüllt R_e und A', () => {
    for (const z of V29D) expect(z.T.filter((t) => wert(z.s, 're', t) >= z.re && wert(z.s, 'a', t) >= z.a)).toEqual([z.opt]);
  });
  it('lo45: mit Lücke bleibt immer genau eine Funktion', () => {
    expect(LUECKEN.length).toBeGreaterThanOrEqual(10);
    // ODER ohne Zeile 1 1 sähe aus wie XOR
    expect(LUECKEN.some(([g, i]) => g === 'ODER' && i === 3)).toBe(false);
  });
});
