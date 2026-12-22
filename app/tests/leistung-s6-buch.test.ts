// S6 Teil b: Auswahlfragen p47–p52 nach Arbeitsbuch Physik 43/p1–p4 und 49/p1–p5, unabhängig nachgerechnet.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_AUSWAHL, FAELLE51, vgl51 } from '../src/faecher/physik/leistung-wirkungsgrad/auswahl';
import type { ChoiceAsk } from '../src/core/types';

const t = (id: string) => AUFGABEN_AUSWAHL.find((x) => x.id === id)!;
const O = [[0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]];
const wahl = (id: string, p: unknown) => t(id).asks(p) as ChoiceAsk[];
const richtig = (id: string, p: unknown) => wahl(id, p).map((a) => a.opts[a.a]);

// Einheit als Potenzen von [N, m, s]
const EINHEIT: Record<string, number[]> = { F: [1, 0, 0], s: [0, 1, 0], t: [0, 0, 1], v: [0, 1, -1] };
/** Term wie «F · s : t» von links nach rechts auswerten. */
const einheit = (term: string) => {
  const z = term.split(' '), e = [...EINHEIT[z[0]]];
  for (let i = 1; i < z.length; i += 2) EINHEIT[z[i + 1]].forEach((x, k) => { e[k] += z[i] === ':' ? -x : x; });
  return e.join();
};
const J = '1,1,0', WATT = '1,1,-1';

describe('Auswahlfragen p47–p52', () => {
  it('43/p1, p4: Arbeit in W·h, 1 W·s = 1 N·m', () => {
    expect(richtig('p47', { W: 90, P: 600, M: 50, n: 1800, o: O })).toEqual(['90 W·h', '1 N·m']);
    expect(t('p47').loesung({ W: 90, P: 600, M: 50, n: 1800, o: O }).join()).toContain('324 kJ'); // 90 · 3600 J
  });
  it('43/p2: gleiche Last und Höhe, x-mal schneller → gleiche Arbeit, x-fache Leistung', () => {
    for (const x of [2, 3, 4]) {
      const W = 1500 * 9.81 * 2;
      expect(W / (24 / x) / (W / 24)).toBeCloseTo(x, 10);
      expect(richtig('p48', { m: 1500, h: 2, tA: 24, x, o: O })).toEqual(['gleich gross wie bei A', `${x}-mal so gross wie bei A`]);
    }
  });
  it('43/p3: Einheitenprobe, genau eine Antwort hat die gefragte Einheit', () => {
    for (const geg of [0, 1]) for (const a of wahl('p49', { geg, o: O })) {
      const soll = a.k.includes('Arbeit') ? J : WATT;
      expect(a.opts.map((x) => einheit(x) === soll), a.k).toEqual(a.opts.map((_, i) => i === a.a));
    }
  });
  it('49/p1: P_zu = P_ab : η, Kette mit zwei Gliedern', () => {
    expect(richtig('p50', { x: 2, o: O })).toEqual(['A (vor dem Motor)', 'P_A = P_C : (η_1 · η_2)', '2-mal so gross']);
    expect(3.6 / 0.8 / 0.9).toBeCloseTo(5, 10);
    expect(t('p50').loesung({ x: 2, o: O }).join()).toContain('= 5 kW');
  });
  it('49/p2, p4: P_V = P_zu − P_ab und η = P_ab : P_zu, alle vier Kombinationen, nie Gleichstand', () => {
    const soll = ['AA', 'AA', 'BB', 'BB', 'AB', 'BA'];
    FAELLE51.forEach(([A, B], i) => {
      const r = vgl51(A, B);
      expect(r.verlust + r.eta).toBe(soll[i]);
      expect(Math.abs((A.P1 - A.P2) - (B.P1 - B.P2))).toBeGreaterThan(0.09);
      expect(Math.abs(A.P2 / A.P1 - B.P2 / B.P1)).toBeGreaterThan(0.04);
      expect(richtig('p51', { A, B, o: O })).toEqual([`P_V grösser bei ${r.verlust}, η besser bei ${r.eta}`, 'die Verlustleistung P_V']);
    });
  });
  it('49/p3: η = Nutzen : Aufwand, bezogen auf P_1', () => {
    expect(richtig('p52', { P1: 10, e: 0.8, o: O })[0]).toBe('Von 10 kW an der Welle kommen 8 kW im Öl an.');
    expect(t('p52').loesung({ P1: 10, e: 0.8, o: O }).join()).toMatch(/12,5 kW.*2,5 kW/); // 10 : 0,8 und Rest
  });
  it('Antwortregeln: jede falsche Antwort hat eine eigene Rückmeldung, Längen ähnlich, richtige Stelle wechselt', () => {
    for (const a of AUFGABEN_AUSWAHL) {
      const stellen = new Set<number>();
      for (let n = 0; n < 60; n++) {
        const asks = wahl(a.id, a.gen());
        stellen.add(asks[0].a);
        for (const q of asks) {
          const why = q.why!.filter(Boolean);
          expect(why.length).toBe(q.opts.length - 1);
          expect(new Set(why).size, `${a.id} ${q.k}`).toBe(why.length);
          const L = q.opts.map((x) => x.length), r = L[q.a], f = L.filter((_, i) => i !== q.a);
          expect(r - Math.max(...f), `${a.id} ${q.k}: richtige Antwort zu lang`).toBeLessThanOrEqual(3);
        }
      }
      expect(stellen.size, a.id).toBe(4);
    }
  });
});
