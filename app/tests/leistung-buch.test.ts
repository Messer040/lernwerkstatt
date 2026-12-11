// Elektrische Leistung und Arbeit: Buchbeispiele nachgerechnet (Rechenbuch Metall S. 143–150,
// Tabellenbuch Metall S. 55–56, Fachkunde Metall S. 501) und neue Aufgaben el32–el37 mit Buchwerten.
import { describe, expect, it } from 'vitest';
import { AUFGABEN } from '../src/faecher/elektro/leistung/aufgaben';

const t = (id: string) => AUFGABEN.find((x) => x.id === id)!;
const v = (id: string, p: unknown) => (t(id).asks(p) as { v?: number }[]).map((x) => x.v);
const W3 = Math.sqrt(3);

describe('Buchbeispiele (Formeln direkt)', () => {
  it('RB S. 143: Gleichstrommotor 230 V, 23 A → 5290 W; Starter 9,8 V · 700 A, η = 0,48 → 3292,8 W', () => {
    expect(230 * 23).toBe(5290);
    expect(0.48 * 9.8 * 700).toBeCloseTo(3292.8, 6);
  });
  it('RB S. 145: f = 50 Hz → T = 20 ms, ω = 314 1/s; u(2,5 ms) = 229,8 V', () => {
    expect(1 / 50).toBeCloseTo(0.02, 10);
    expect(2 * Math.PI * 50).toBeCloseTo(314.16, 2);
    expect(325 * Math.sin(2 * Math.PI * 50 * 0.0025)).toBeCloseTo(229.8, 1);
  });
  it('RB S. 146 und TB S. 55: U_max = √2 · 230 V = 325 V', () => {
    expect(Math.round(Math.SQRT2 * 230)).toBe(325);
  });
  it('RB S. 148: Wechselstrommotor 230 V · 7,25 A · 0,85 = 1417 W; Drehstrommotor 3 kW → 3,66 kW, 7,04 A', () => {
    expect(Math.round(230 * 7.25 * 0.85)).toBe(1417);
    expect(3 / 0.82).toBeCloseTo(3.66, 2);
    expect(3660 / (W3 * 400 * 0.75)).toBeCloseTo(7.04, 2);
  });
  it('TB S. 56: Kochplatte 1,8 kW · 3 h = 5,4 kW·h = 19,44 MJ; Drehstrommotor 400 V, 2 A, 0,85 → 1178 W', () => {
    expect(1.8 * 3).toBeCloseTo(5.4, 10);
    expect(5.4 * 3.6).toBeCloseTo(19.44, 10);
    expect(Math.round(W3 * 400 * 2 * 0.85)).toBe(1178);
  });
  it('FK S. 501: 400 V, 26,6 A, cos φ 0,87, η 93,5 % → P_1 = 16033 W, P_2 = 14990 W', () => {
    const P1 = W3 * 400 * 26.6 * 0.87;
    expect(Math.round(P1)).toBe(16033);
    expect(Math.round(P1 * 0.935)).toBe(14991); // Buch rundet P_1 zuerst: 16033 · 0,935 = 14990,9 → 14990
    expect(Math.floor(16033 * 0.935)).toBe(14990);
  });
  it('RB S. 150: Heizofen 1,5 kW · 4 h = 6 kW·h, Kosten 1,20 bei 0,20 pro kW·h', () => {
    expect(1.5 * 4 * 0.2).toBeCloseTo(1.2, 10);
  });
});

describe('Neue Aufgaben mit Buchwerten', () => {
  it('el32 = RB S. 144, Aufgabe 7: 10 V, 222 A, 1,12 kW → P_1 = 2,22 kW, η = 0,505', () => {
    const [P1, eta] = v('el32', { U: 10, I: 222, P2: 1.12 });
    expect(P1).toBeCloseTo(2.22, 6);
    expect(eta).toBeCloseTo(0.5045, 4);
  });
  it('el33: 60 W, η 0,05 → 3 W Licht; LED η 0,3 → 10 W; 50 kW·h gespart = 15 Fr.', () => {
    const [P2, PL, K] = v('el33', { P: 60, e: 0.3 });
    expect(P2).toBeCloseTo(3, 10);
    expect(PL).toBeCloseTo(10, 10);
    expect(K).toBeCloseTo(15, 10);
  });
  it('el34 = RB S. 147, Aufgabe 8: f = 60 Hz, U_max = 155,5 V, u = 110 V → t_1 = 2,08 ms, t_2 = 6,25 ms', () => {
    const [t1, t2] = v('el34', { f: 60, U: 155.5, u: 110 });
    expect(t1).toBeCloseTo(2.084, 3);
    expect(t2).toBeCloseTo(6.249, 3);
    // Kontrolle: Momentanwert an beiden Zeitpunkten
    expect(155.5 * Math.sin(2 * Math.PI * 60 * t1! / 1000)).toBeCloseTo(110, 6);
    expect(155.5 * Math.sin(2 * Math.PI * 60 * t2! / 1000)).toBeCloseTo(110, 6);
  });
  it('el35 = RB S. 147, Aufgabe 11: i = 20 A nach 2 ms → I_max = 34,03 A, I_eff = 24,06 A, i(3 ms) = 27,53 A, 10 A nach 0,95 ms', () => {
    const [Im, Ie, ic, td] = v('el35', { i: 20, t: 2, tc: 3 });
    expect(Im).toBeCloseTo(34.03, 2);
    expect(Ie).toBeCloseTo(24.06, 2);
    expect(ic).toBeCloseTo(27.53, 2);
    expect(td).toBeCloseTo(0.950, 3);
  });
  it('el36 = RB S. 149, Aufgabe 5: 7,5 kW, η_M 0,85, η_G 0,9, 350 A → U = 16,4 V (cos φ überflüssig)', () => {
    const [P3, U] = v('el36', { P: 7.5, m: 0.85, g: 0.9, I: 350 });
    expect(P3).toBeCloseTo(5.7375, 6);
    expect(U).toBeCloseTo(16.39, 2);
  });
  it('el37: 16 A → 3,68 kW und 11,09 kW, Verhältnis √3 · 400 : 230 ≈ 3', () => {
    const [a, b] = v('el37', { I: 16, o: [[0, 1, 2, 3]] });
    expect(a).toBeCloseTo(3.68, 6);
    expect(b).toBeCloseTo(11.085, 3);
    expect(b! / a!).toBeCloseTo(3.01, 2);
  });
});
