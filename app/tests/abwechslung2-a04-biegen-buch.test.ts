// Abwechslung Runde 2 (22.12.2026): Biegen, Leistung, Einheiten und vier Mathe-Kapitel.
// Erster Wertesatz jeder Aufgabe, unabhängig nachgerechnet. Tabellenwerte im Tabellenbuch Metall (Seitenbild) geprüft.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

/** Erwartete Antworten in der Reihenfolge der Teilfragen. Text = richtige Auswahl. */
const SOLL: Record<string, Record<string, (number | string)[]>> = {
  'physik/biegen': {
    b27: [4, 5.2, 120, 86], // v: TB S. 387 (r = 6, s = 2); 140 − 20,8 = 119,2 → 120
    b28: [8, 10, 11.2, 129, 'Das Blech reisst an der Aussenseite'], // TB S. 386: S235JR längs, über 4 bis 5
    b29: [4.5, 'r = 6 mm', 55.2, 99], // TB S. 387; 105 − 6,7 = 98,3 → 99
    b30: ['parallel, in der Höhe versetzt', 65, 25.525, 202], // 150 + 51,05 = 201,05 → 202
    b31: [10, 0.97, 0.89, 101.1236, 8.3401], // TB S. 387
  },
  'physik/leistung': {
    p62: [0.85, 0.97, 0.3, 0.24735, 1.42777], // TB S. 37
    p63: [10.3923, 25.4871, 1.06196, 'gleich gross wie beim Aufzug'],
    p64: [1.36, 5.51471, 0.75, 4.13603, 4.86592], // TB S. 37
  },
  'physik/einheiten': {
    eh24: [4, 1130, 70],
    eh25: ['Kühlmittelpumpe', 4, 1600],
    eh26: [8.88, 8.88, 1689.19, 3.51914], // TB S. 163
  },
  'mathe/grundrechnen': {
    gr31: [48, 1.85, 137.9],
    gr32: [1.258925, 79.8105, 80], // TB S. 65
    gr33: ['1/5 der Stange', 600, 1200],
  },
  'mathe/allgemein': {
    ag31: [90, 55, 55, 35],
    ag32: [105, 6, 4.83333],
    ag33: [3.85, 3.48, 13.398, 46.3464], // TB S. 163
  },
  'mathe/formeln': {
    fu32: ['Δt = Δd : (α_l · d_1)', 23.8, 54.2153, 74.2153], // TB S. 51 und 124
    fu33: [100.531, 1527.887, 50.9296], // TB S. 31
    fu34: [415.752, 125, 48],
  },
  'mathe/diagramme': {
    dg28: [38.625, 6.88, 0.907, 2], // TB S. 255
    dg29: [2.47, 9.86, 3.9919, 'Parabel', 12.5], // TB S. 163
    dg30: [1.2, 1.6, 'gerade, sie fällt bis zur t-Achse', 24, 1.06667],
    dg31: [89.5, 8.32, 'zwischen 0 und 2 min', 19.25], // a), b) aus der glatten Kurve: 20 + 160 · e^(−t/6) gibt 89,5 °C und 8,32 min
  },
};

describe('Abwechslung Runde 2 (a04): erster Wertesatz', () => {
  for (const [weg, map] of Object.entries(SOLL)) {
    const [fa, ka] = weg.split('/');
    for (const [id, soll] of Object.entries(map)) {
      it(`${weg} ${id}`, () => {
        const t: Task = FAECHER.find((f) => f.id === fa)!.kapitel.find((k) => k.id === ka)!.aufgaben.find((x) => x.id === id)!;
        const a = t.asks(probeWerte(t)) as unknown as { v: number; a: number; opts?: string[]; kind?: string }[];
        expect(a).toHaveLength(soll.length);
        soll.forEach((s, i) => {
          if (typeof s === 'string') expect(a[i].opts![a[i].a]).toBe(s);
          else expect(Math.abs(a[i].v - s) / s, `${id} [${i}] ${a[i].v}`).toBeLessThan(id === 'dg31' ? 0.01 : 2e-5);
        });
      });
    }
  }
});
