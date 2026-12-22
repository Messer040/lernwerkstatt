// Abwechslung Runde 2, Paket a10-stahl (22.12.2026): Resultate des ersten Wertesatzes von Hand nachgerechnet,
// Tabellenwerte wie im Tabellenbuch Metall (Seite im Titel).
import { describe, expect, it } from 'vitest';
import type { NumAsk, Task } from '../src/core/types';
import { ABWECHSLUNG as BZ } from '../src/faecher/werkstoff/bezeichnung/abwechslung';
import { ABWECHSLUNG as FC } from '../src/faecher/werkstoff/fe-c/abwechslung';
import { ABWECHSLUNG as HA } from '../src/faecher/werkstoff/gluehen-haerten/abwechslung';
import { ABWECHSLUNG as VG, V29D } from '../src/faecher/werkstoff/vergueten/abwechslung';
import { ABWECHSLUNG as KO } from '../src/faecher/werkstoff/korrosion/abwechslung';
import { ABWECHSLUNG as LO, LUECKEN } from '../src/faecher/steuerung/logik/abwechslung';
import { ABWECHSLUNG as PN } from '../src/faecher/steuerung/pneumatik/abwechslung';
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
    ['lo44', [4, '(E1*E2) + (E1*E3) + (E2*E3)', 3]],
    ['lo45', ['NAND', '0', 3]],
    ['lo46', [14, 24, 'löschdominant, denn AUS gewinnt']],
    ['lo47', [8, 6, 66.67, -4]],
    ['pn46', [1410, 63, 1100]], // 940 N · 6 : 4; 1650 · 4 : 6
    ['pn47', [1178.1, 0.883, 4, 693.3]], // 60 · 19,635; 1040 : 1178
    ['pn48', [3, 'Zweidruckventil', '14', 4]],
    ['pn49', [0.707, 0.55, 94.2, 22.2]], // 2 · 0,157 · 20 · 15
    ['gr46', [7, 2, '–BG3', 'Gleiche Signale, aber verschiedene nächste Befehle.']],
    ['gr47', [2.4, 300, '–BG4']], // 6 s + 6 s = 12 s
    ['gr48', [4, 10, '–BG1*[C<4]']],
  ])('%s', (id, soll) => pruef(id, soll));

  it('v29: nur eine der vier Anlasstemperaturen erfüllt R_e und A', () => {
    for (const z of V29D) expect(z.T.filter((t) => wert(z.s, 're', t) >= z.re && wert(z.s, 'a', t) >= z.a)).toEqual([z.opt]);
  });
  it('lo45: mit Lücke bleibt immer genau eine Funktion', () => {
    expect(LUECKEN.length).toBeGreaterThanOrEqual(10);
    // ODER ohne Zeile 1 1 sähe aus wie XOR
    expect(LUECKEN.some(([g, i]) => g === 'ODER' && i === 3)).toBe(false);
  });
});
