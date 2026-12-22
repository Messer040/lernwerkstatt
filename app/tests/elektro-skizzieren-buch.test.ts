// Aufgaben «Schaltplan selbst zeichnen» (r25–r27, p49–p51, st9–st11, Paket S4) unabhängig nachgerechnet.
// Buchbeispiele: Arbeitsbuch Physik S. 134–142. Kontrolle der Zufallswerte mit Maschen- und Knotenregel.
import { describe, expect, it } from 'vitest';
import type { Task } from '../src/core/types';
import { AUFGABEN_OHNE_BILD as REIHE } from '../src/faecher/elektro/reihenschaltung/ohne-bild';
import { AUFGABEN_OHNE_BILD as PARALLEL } from '../src/faecher/elektro/parallelschaltung/ohne-bild';
import { AUFGABEN_OHNE_BILD as TEILER } from '../src/faecher/elektro/spannungsteiler/ohne-bild';

const ALLE: Task[] = [...REIHE, ...PARALLEL, ...TEILER];
const T = (id: string) => ALLE.find((t) => t.id === id)!;
/** Zahlenwerte der Teilfragen, Auswahlfragen fallen weg. */
const w = (id: string, p: unknown) => (T(id).asks(p) as { v?: number }[]).filter((a) => a.v !== undefined).map((a) => a.v!);
/** Text der richtigen Auswahlantwort. */
const wahlText = (id: string, p: unknown) => {
  const a = (T(id).asks(p) as { opts?: string[]; a?: number }[]).find((x) => x.opts)!;
  return a.opts![a.a!];
};
const nah = (ist: number[], soll: number[], st = 6) => {
  expect(ist.length).toBe(soll.length);
  ist.forEach((x, i) => expect(x).toBeCloseTo(soll[i], st));
};
const o = [[0, 1, 2, 3]];
const lauf = (id: string, f: (p: any, a: number[]) => void) => { for (let n = 0; n < 200; n++) { const p = T(id).gen(); f(p, w(id, p)); } };

describe('Aufbau', () => {
  it('kein Bild in der Aufgabe, Schaltplan in der Lösung, Zeichenauftrag im Text', () => {
    expect(ALLE.map((t) => t.id)).toEqual(['r25', 'r26', 'r27', 'p49', 'p50', 'p51', 'st9', 'st10', 'st11']);
    for (const t of ALLE) {
      expect(t.draw, t.id).toBeUndefined();
      expect(t.loesungsbild, t.id).toBeDefined();
      expect(t.text(t.gen()), t.id).toContain('Zeichne den Schaltplan');
    }
  });
});

describe('Reihenschaltung', () => {
  it('r25: 24 Ω und 48 Ω an 24 V → 1/3 A, 8 V und 16 V, Lampe 2 zu hell', () => {
    const p = { i1: 0.5, i2: 0.25, o };
    nah(w('r25', p), [24, 48, 1 / 3, 8, 16]);
    expect(wahlText('r25', p)).toMatch(/^Lampe 2 ist zu hell/);
    expect(wahlText('r25', { i1: 0.25, i2: 0.5, o })).toMatch(/^Lampe 1 ist zu hell/);
  });
  it('r25: Maschenregel, und die Lampe mit dem kleineren Nennstrom ist zu hell', () => lauf('r25', (p, [r1, r2, I, u1, u2]) => {
    expect(u1 + u2).toBeCloseTo(24, 9);
    expect(I * (r1 + r2)).toBeCloseTo(24, 9);
    expect(wahlText('r25', p)).toContain(p.i1 < p.i2 ? 'Lampe 1 ist zu hell' : 'Lampe 2 ist zu hell');
  }));
  it('r26: U = 18 V, U12 = 9 V, U23 = 14 V, 20 mA → 5, 4, 9 V, 250 Ω, 900 Ω', () => nah(w('r26', { u: [4, 5, 9], i: 20 }), [5, 4, 9, 250, 900]));
  it('r26 mit Buchwerten 134/4 (22, 33, 39 kΩ an 230 V)', () => {
    const i = 230 / 94; // mA
    nah(w('r26', { u: [22 * i, 33 * i, 39 * i], i }), [80.744681, 53.829787, 95.425532, 33000, 94000], 5);
  });
  it('r27: 24 V, 3 × 2 V, 20 mA → 18 V, 900 Ω', () => nah(w('r27', { U: 24, uf: 2, farbe: 'rote', n: 3, i: 20, o }), [18, 900]));
  it('r27 mit Buchwerten 135/6: 9 V, Lampe 6 V / 0,4 A → 3 V, 7,5 Ω', () => nah(w('r27', { U: 9, uf: 6, farbe: 'rote', n: 1, i: 400, o }), [3, 7.5]));
  it('r27: am Vorwiderstand bleibt immer genug Spannung', () => lauf('r27', (_p, [uv]) => expect(uv).toBeGreaterThan(2)));
});

describe('Parallelschaltung', () => {
  it('p49: 60, 80, 120 Ω an 24 V → 0,9 A, 0,5 A, 0,2 A', () => nah(w('p49', { r: [60, 80, 120], o }), [0.9, 0.5, 0.2]));
  it('p49: Anzeige nimmt entlang der Leitung um den Teilstrom ab', () => lauf('p49', (p, [a1, a2, a3]) => {
    expect((a1 - a2) * p.r[0]).toBeCloseTo(24, 9);
    expect((a2 - a3) * p.r[1]).toBeCloseTo(24, 9);
    expect(a3 * p.r[2]).toBeCloseTo(24, 9);
  }));
  it('p50 = Buch 136/3: 11, 22, 33 Ω → 6 Ω, an 24 V 4 A', () => nah(w('p50', { r: [11, 22, 33], u: 24, o }), [6, 4]));
  it('p50: Knotenregel', () => lauf('p50', (p, [R, I]) => {
    expect(p.r.reduce((s: number, r: number) => s + p.u / r, 0)).toBeCloseTo(I, 9);
    expect(R).toBeLessThan(Math.min(...p.r));
  }));
  it('p51: 9 V, 450 + 300 + 180 = 930 mA, 9,677 Ω', () => nah(w('p51', { r: [20, 30, 50], u: [12, 9, 15] }), [9, 450, 300, 180, 930, 300 / 31]));
  it('p51 mit Buchwerten 138/24: 2,2 Ω/2 W, 3,3 Ω/1 W, 4,7 Ω/5 W → 1,8 V und 3,2 W', () => {
    const r = [2.2, 3.3, 4.7], P = [2, 1, 5];
    const [U, , , , I] = w('p51', { r, u: r.map((x, i) => Math.sqrt(P[i] * x)) });
    expect(U).toBeCloseTo(1.817, 3);
    expect((U * I) / 1000).toBeCloseTo(3.2, 1);
  });
  it('p51: kein Teilstrom über dem Höchststrom, genau einer am Limit', () => lauf('p51', (p, [, ...i]) => {
    const last = p.r.map((r: number, k: number) => i[k] / ((1000 * p.u[k]) / r));
    expect(Math.max(...last)).toBeCloseTo(1, 9);
    expect(last.filter((x: number) => x > 0.999).length).toBe(1);
  }));
});

describe('Spannungsteiler', () => {
  it('st9: 12,6 V, 30 kΩ, 10 kΩ → 0,315 mA, 3,15 V, erlaubt; mit 20 kΩ 4,2 V, nicht erlaubt', () => {
    nah(w('st9', { U: 12.6, r1: 30, r2: 10, o }), [0.315, 3.15]);
    expect(wahlText('st9', { U: 12.6, r1: 30, r2: 10, o })).toMatch(/^Ja/);
    nah(w('st9', { U: 12.6, r1: 20, r2: 10, o }), [0.42, 4.2]);
    expect(wahlText('st9', { U: 12.6, r1: 20, r2: 10, o })).toMatch(/^Nein/);
  });
  it('st9 mit Buchwerten 141/1 und 141/2 → 5,71 V und 7,38 V', () => {
    expect(w('st9', { U: 8, r1: 2, r2: 5, o })[1]).toBeCloseTo(5.71, 2);
    expect(w('st9', { U: 12, r1: 5, r2: 8, o })[1]).toBeCloseTo(7.38, 2);
  });
  it('st9: U2 liegt nie knapp an der Grenze 3,3 V', () => lauf('st9', (_p, [, u2]) => expect(Math.abs(u2 / 3.3 - 1)).toBeGreaterThan(0.03)));
  it('st10: 24 V, 12 V, 1,2 kΩ, 3 kΩ → 4, 10, 6 mA, 2 kΩ, ohne Sensor 15 V', () => nah(w('st10', { U: 24, UL: 12, r1: 1.2, rl: 3 }), [4, 10, 6, 2, 15]));
  it('st10 rückwärts mit Buchwerten 142/6: UL = 35,9 V → R2 = 18 Ω', () => {
    const r2l = 1 / (1 / 18 + 1 / 45), UL = (75 * r2l) / (14 + r2l);
    expect(UL).toBeCloseTo(36, 0);
    expect(w('st10', { U: 75, UL, r1: 14, rl: 45 })[3]).toBeCloseTo(18, 8);
  });
  it('st10: vorwärts gerechnet kommt wieder die Sensorspannung heraus', () => lauf('st10', (p, [, , , r2, u2]) => {
    const r2l = 1 / (1 / r2 + 1 / p.rl);
    expect((p.U * r2l) / (p.r1 + r2l)).toBeCloseTo(p.UL, 9);
    expect(u2).toBeGreaterThan(p.UL);
    expect(u2).toBeLessThan(p.U);
  }));
  it('st11: 20 V, 20 kΩ, 75 %, 30 kΩ → 15 kΩ, 15 V (Buch 141/4b), 10 kΩ, 13,33 V', () => nah(w('st11', { U: 20, R: 20, x: 0.75, rl: 30 }), [15, 15, 10, 40 / 3]));
  it('st11 mit Buchwerten 142/5: 100 kΩ und 55 kΩ, Last 60 kΩ an 24 V → 28,7 kΩ, 5,35 V', () => {
    const [r2, , r2l, ul] = w('st11', { U: 24, R: 155, x: 55 / 155, rl: 60 });
    expect(r2).toBeCloseTo(55, 9);
    expect(r2l).toBeCloseTo(28.7, 1);
    expect(ul).toBeCloseTo(5.35, 2);
  });
  it('st11: Knotenregel am Schleifer', () => lauf('st11', (p, [r2, u2, , ul]) => {
    expect((p.U - ul) / (p.R - r2)).toBeCloseTo(ul / r2 + ul / p.rl, 9);
    expect(ul).toBeLessThan(u2);
  }));
});
