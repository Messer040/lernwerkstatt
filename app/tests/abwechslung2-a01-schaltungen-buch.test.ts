// Abwechslung Runde 2, Elektro-Schaltungen (22.12.2026): erster Wertesatz jeder Rechenaufgabe, unabhängig nachgerechnet (Python/von Hand).
// ρ_20 nach Tabellenbuch Metall 2022, S. 124: Kupfer 0,0179, Konstantan 0,49 Ω · mm²/m.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Ask, ChoiceAsk, NumAsk } from '../src/core/types';

/** Zahl = Zahlenantwort, Text = richtige Auswahl. */
const SOLL: Record<string, Record<string, (number | string)[]>> = {
  reihe: {
    r29: ['R3', 30, 330, 36.923],
    r30: [1, 3, 4, 300, 20],
    r31: [0.0179, 4.296, 0.84818, 20.3562, 'Nein, die Spannung an der Spule ist zu klein'],
    r32: [2, 8, 50, 12, 50],
  },
  parallel: {
    p57: [5, 3.2, 2.5, 'Stab 2', 71.875],
    p58: ['Gerade C', 60, 30, 20, 'flacher als alle drei Geraden'],
    p59: [0.49, 9.9822, 14.9733, 5.9893, 4.0071, 'Draht 1, der kurze Draht'],
    p60: [1.5, 'nur Lampe L1', 0.5, '0 V, keine Spannung'],
  },
  gemischt: {
    gm33: [12, 'R_2 ist kurzgeschlossen', 'R_2 ist unterbrochen', 'R_1 ist unterbrochen'],
    gm34: [40, 80, 80, 200],
    gm35: ['R_3 und R_4 in Reihe', 48, 500, 10, 333.333],
    gm36: ['Lampe L_2', 0.2, 30, 1.2],
  },
  teiler: {
    st15: [2, '2 kΩ', 8],
    st16: ['Kurve A', 4, 0.33333, 1, '0 % und 100 %'],
    st17: [2.5, 0.65217, '50 °C', '5 V, die volle Spannung'],
    st18: [40, 0.49, 6.9321, 0.64915, 'Sie bleibt am gleichen Ort'],
  },
  masche: {
    e13: [2.4, 12, 132, 'Beide Quellen treiben in die gleiche Richtung'],
    e14: ['Messung 3', 'U2', 4, 300],
    e15: [12, 6, 'gleich gepolt', 30, 300],
    e16: [18, 6, 12, 6],
  },
};
const wahl = (a: Ask): a is ChoiceAsk => a.kind === 'choice';

describe('Abwechslung Runde 2: Schaltungen', () => {
  const el = FAECHER.find((f) => f.id === 'elektro')!;
  for (const [kid, aufg] of Object.entries(SOLL)) for (const [id, soll] of Object.entries(aufg)) {
    it(`${kid}/${id}`, () => {
      const t = el.kapitel.find((k) => k.id === kid)!.aufgaben.find((x) => x.id === id)!;
      const asks = t.asks(probeWerte(t));
      expect(asks.length).toBe(soll.length);
      asks.forEach((a, i) => {
        const s = soll[i];
        if (wahl(a)) expect(a.opts[a.a], a.k).toBe(s);
        else expect(Math.abs((a as NumAsk).v / (s as number) - 1), `${a.k}: ${(a as NumAsk).v}`).toBeLessThan(1e-4);
      });
    });
  }
});
