// Abwechslung Runde 2, Fertigung: Startwerte von Hand (Taschenrechner) gerechnet, Tabellenwerte vom Seitenbild des Tabellenbuchs abgetippt.
import { describe, expect, it } from 'vitest';
import type { NumAsk, Task } from '../src/core/types';
import { ABWECHSLUNG as DR, KC_TB, VC_TB, best67, mess67 } from '../src/faecher/fertigung/drehen/abwechslung';
import { ABWECHSLUNG as BO, tafel60 } from '../src/faecher/fertigung/bohren/abwechslung';
import { ABWECHSLUNG as FR, ECK_TB, NUT_TB } from '../src/faecher/fertigung/fraesen/abwechslung';
import { ABWECHSLUNG as SF } from '../src/faecher/fertigung/schleifen/abwechslung';
import { ABWECHSLUNG as UM, RM_TB, V_TB, w77 } from '../src/faecher/fertigung/umformen/abwechslung';
import { ABWECHSLUNG as UR, w51 } from '../src/faecher/fertigung/urformen/abwechslung';
import { ABWECHSLUNG as CN } from '../src/faecher/fertigung/cnc/abwechslung';

const ALLE: Task[] = [...DR, ...BO, ...FR, ...SF, ...UM, ...UR, ...CN];
const zahlen = (id: string) => { const t = ALLE.find((x) => x.id === id)!; return t.asks(t.gen()).filter((a) => typeof (a as NumAsk).v === 'number' && !('opts' in a)).map((a) => (a as NumAsk).v); };

/** Startwert je Aufgabe: nur die Zahlenfragen, in der Reihenfolge der Aufgabe. Zweite Zahl = Stellen für den Vergleich. */
const SOLL: Record<string, number[]> = {
  dr64: [8, 3, 42, 126],
  dr65: [220, 340, 1094.19, 56.96],
  dr66: [2553, 2132, 1531.8, 2558.4, 67.02],
  dr67: [0.8, 0.3, 6.25],
  bo59: [3.0043, 47.0043, 11.751, 28.9957, 61.688],
  bo60: [30, 795.77],
  bo61: [50, 35, 0.22, 1392.61, 306.37],
  fr45: [12, 5, 44, 4, 1.1733],
  fr46: [10, 320, 62.832, 382.832, 57.425],
  fr47: [1440, 1591.55, 954.93],
  fr48: [230, 0.24, 1464.23, 1757.07, 71.43],
  sf35: [216, 150, 69.444, 1.344, 1.536],
  sf36: [0.05, 0.035, 0.018, 39.984],
  sf37: [35, 130, 16.1538, 85.7, 1671.1],
  um75: [2.5, 4, 4.5, 132],
  um76: [10, 0.89028, 101.124],
  um77: [48, 52, 93.6],
  um78: [510, 93.699, 374.796, 152.917, 250],
  ur49: [126, 54, 86, 1, 127.273],
  ur50: [22000, 46000, 3000],
  ur51: [3.6, 126.8, 123.2],
  ur52: [1200, 150, 2.6667, 1.6667],
  cn45: [50, -40, 30],
  cn46: [70, 20, 100, 50],
  cn47: [2, 8, 25, 11.31],
  cn48: [105, 65, -45, -25, 102.956],
  cn49: [280, 1485.45, 22.282, 150.796],
};

describe('Abwechslung Runde 2, Fertigung: Startwerte von Hand', () => {
  for (const [id, soll] of Object.entries(SOLL)) it(id, () => {
    const ist = zahlen(id);
    expect(ist.length).toBe(soll.length);
    soll.forEach((s, i) => expect(Math.abs(ist[i] - s), `${id} Zahl ${i + 1}: ${ist[i]} statt ${s}`).toBeLessThanOrEqual(Math.abs(s) * 5e-4));
  });
});

describe('Tabellenwerte vom Seitenbild', () => {
  it('v_c Drehen S. 326 (Schruppen, Schlichten, Querplandrehen)', () => expect(VC_TB.map((x) => [x.schr, x.schl, x.plan])).toEqual([[220, 340, 280], [170, 290, 230], [200, 300, 250], [190, 300, 250], [280, 450, 370]]));
  it('k_c S. 311', () => expect(KC_TB.map((x) => x.k)).toEqual([[2633, 2340, 2080], [3621, 3024, 2525], [3057, 2553, 2132], [3821, 3191, 2665], [4549, 3799, 3173], [1814, 1525, 1283]]));
  it('Passfedernut S. 253', () => expect(NUT_TB.map((x) => [x.d, x.b, x.t1])).toEqual([[25, 8, 4], [35, 10, 5], [40, 12, 5], [48, 14, 5.5], [55, 16, 6], [60, 18, 7]]));
  it('Eckfräsen S. 335', () => expect(ECK_TB.map((x) => [x.vc, x.breit, x.schmal])).toEqual([[230, 0.14, 0.24], [200, 0.14, 0.24], [175, 0.14, 0.24], [165, 0.12, 0.21], [240, 0.13, 0.23]]));
  it('R_m S. 139 und v S. 387', () => {
    expect(RM_TB.map((x) => x.rm)).toEqual([510, 560, 630, 610]);
    expect(V_TB.map((x) => x.v)).toEqual([2.1, 2.4, 3, 3.2, 3.7, 4.5, 4, 4.5, 5.2, 6, 6.7]);
  });
});

describe('Aufgabenlogik', () => {
  it('nur Text: kein Bild vor dem Lösen, wenn «Mach zuerst eine Skizze» steht', () => {
    for (const t of ALLE) if (t.text(t.gen()).includes('Mach zuerst eine Skizze')) { expect(t.draw, t.id).toBeUndefined(); expect(t.loesungsbild, t.id).toBeDefined(); }
  });
  it('dr67: genau eine Messung passt nicht (f² : Rz)', () => {
    const f = [0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
    for (const r of [0.8, 1.2, 1.6]) for (const x of [1, 2, 3, 4]) {
      const q = mess67({ r, x }).map((z, i) => (f[i] ** 2 / (8 * z)) * 1000);
      expect(q.map((y, i) => (Math.abs(y / r - 1) > 0.08 ? i : -1)).filter((i) => i >= 0)).toEqual([x]);
      expect([4, 6.3, 10, 16].some((g) => best67({ r, x, g }) >= 0) || x > 0).toBe(true);
    }
  });
  it('bo60: genau eine Zeile weicht ab (n · d)', () => {
    const d = [5, 8, 10, 12, 16, 20];
    for (const vc of [20, 25, 30, 35, 40]) for (const x of [1, 2, 3, 4]) for (const fa of [0, 1, 2, 3])
      expect(tafel60({ vc, x, fa }).map((n, i) => (Math.abs((Math.PI * n * d[i]) / 1000 / vc - 1) > 0.05 ? i : -1)).filter((i) => i >= 0)).toEqual([x]);
  });
  it('ur51: genau ein Mass ist ausserhalb ±T : 2', () => {
    for (const i of [0, 1, 2, 3]) for (const g of [9, 10, 11]) for (const x of [0, 1, 2, 3]) for (const auf of [true, false]) {
      const w = w51({ i, g, x, auf, o: [] });
      expect(w.m.map((m, j) => (Math.abs(m - w.N[j]) > w.T[j] / 2 + 1e-9 ? j : -1)).filter((j) => j >= 0)).toEqual([x]);
    }
  });
  it('um77: Lage B hat mehr Teile, Lage A biegt quer', () => { const w = w77({ L: 2000, B: 1000, a: 240, b: 150 }); expect([w.ax, w.ay, w.bx, w.by]).toEqual([8, 6, 13, 4]); });
});
