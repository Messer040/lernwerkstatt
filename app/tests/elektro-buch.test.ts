// Elektro Grundgrössen, Reihe, Parallel: Buchbeispiele nachgerechnet (P30).
// Rechenbuch Metall S. 136–140, 266–267, 293; Fachkunde Metall S. 498–499. Erster Aufruf der Aufgaben = Buchwerte.
import { describe, expect, it } from 'vitest';
import { AUFGABEN as GG } from '../src/faecher/elektro/grundgroessen/aufgaben';
import { AUFGABEN as RE } from '../src/faecher/elektro/reihenschaltung/aufgaben';
import { AUFGABEN as PA } from '../src/faecher/elektro/parallelschaltung/aufgaben';
import type { Task } from '../src/core/types';

const zahlen = (liste: Task[], id: string) => {
  const t = liste.find((x) => x.id === id)!;
  return (t.asks(t.gen()) as { v?: number }[]).map((x) => x.v);
};
const par = (a: number, b: number) => (a * b) / (a + b);

describe('Rechenbuch Metall S. 136–138 (Ohm, Leiterwiderstand, Temperatur)', () => {
  it('S. 136 Beispiel: 24 V : 9,6 Ω = 2,5 A; Aufgaben 1 und 2', () => {
    expect(24 / 9.6).toBeCloseTo(2.5, 10);
    expect(12 * 4.2).toBeCloseTo(50.4, 10);
    expect(12 / 4).toBe(3);
  });
  it('S. 137 Beispiel: γ = 56,18, l = 154 m für 3,5 Ω mit d = 1 mm', () => {
    expect(1 / 0.0178).toBeCloseTo(56.18, 2);
    const A = (Math.PI * 1 * 1) / 4;
    expect((3.5 * A) / 0.0178).toBeCloseTo(154.4, 1); // Buch rechnet mit A = 0,785 mm²: 154,35 m
    expect((3.5 * 0.785) / 0.0178).toBeCloseTo(154.35, 1);
  });
  it('S. 137 Nr. 3 (Bild 2: 3 Ω bei 5 m): g37 startet mit k = 0,6 Ω/m und l = 4,5 m', () => {
    const [R, A] = zahlen(GG, 'g37');
    expect(R).toBeCloseTo(2.7, 10);
    expect(A).toBeCloseTo(1.37 / 0.6, 10); // 2,28 mm²
  });
  it('S. 138 Beispiel: Kupferspule 80 Ω von 20 auf 42 °C: ΔR = 6,86 Ω, R_t = 86,86 Ω', () => {
    const dR = 80 * 0.0039 * 22;
    expect(dR).toBeCloseTo(6.864, 3);
    expect(80 + dR).toBeCloseTo(86.86, 1);
  });
});

describe('Rechenbuch Metall S. 139–140 und Fachkunde Metall S. 498–499 (Reihe, parallel)', () => {
  it('RB S. 139 Beispiel: 40 Ω + 60 Ω an 230 V → 100 Ω, 2,3 A, U1 = 92 V', () => {
    const I = 230 / (40 + 60);
    expect(I).toBeCloseTo(2.3, 10);
    expect(I * 40).toBeCloseTo(92, 10);
    expect(I * 60).toBeCloseTo(138, 10);
  });
  it('RB S. 139 Nr. 2: R3 = 1300 − 1000 − 200 = 100 Ω; Nr. 3: 50/150/250 Ω, U2 = 75 V', () => {
    expect(1300 - 1000 - 200).toBe(100);
    const I = 75 / 150;
    expect(I).toBe(0.5);
    expect(I * 450).toBe(225);
  });
  it('RB S. 140 Beispiele: 4 Ω ‖ 6 Ω an 12 V → G = 0,4167 S, R = 2,4 Ω, I = 5 A, I1 = 3 A, I2 = 2 A', () => {
    expect(1 / 4 + 1 / 6).toBeCloseTo(0.4167, 4);
    expect(par(4, 6)).toBeCloseTo(2.4, 10);
    expect(12 / par(4, 6)).toBeCloseTo(5, 10);
    expect(12 / 4 + 12 / 6).toBeCloseTo(5, 10);
  });
  it('FK S. 498: 30 Ω + 80 Ω an 230 V → 2,091 A, U1 = 62,7 V, U2 = 167,3 V', () => {
    const I = 230 / 110;
    expect(I).toBeCloseTo(2.091, 3);
    expect(I * 30).toBeCloseTo(62.7, 1);
    expect(I * 80).toBeCloseTo(167.3, 1);
  });
  it('FK S. 499: 48 Ω ‖ 72 Ω an 24 V → 0,50 A, 0,33 A, 0,83 A, 28,8 Ω', () => {
    expect(24 / 48).toBe(0.5);
    expect(24 / 72).toBeCloseTo(0.333, 3);
    expect(24 / 48 + 24 / 72).toBeCloseTo(0.833, 3);
    expect(par(48, 72)).toBeCloseTo(28.8, 10);
  });
});

describe('Rechenbuch Metall S. 266–267 (Simulationsaufgaben)', () => {
  it('S. 266 Nr. 1 f: LED 210 Ω bei 0,01 A → 2,1 V; Nr. 4: 24 V an 80 Ω → 0,3 A, 325 mA → 26 V; Nr. 5: R = 4 Ω', () => {
    expect(210 * 0.01).toBeCloseTo(2.1, 10);
    expect(24 / 80).toBeCloseTo(0.3, 10);
    expect(0.325 * 80).toBeCloseTo(26, 10);
    for (const [u, i] of [[1, 250], [2, 500], [4, 1000], [5, 1250]]) expect(u / (i / 1000)).toBeCloseTo(4, 10);
  });
  it('S. 266 Nr. 3 (Tabelle 1): g36 startet mit Buchzeilen 30 V/0,3 A, 48 V/50 Ω, 1,5 V/30 mA, 200 mA/120 Ω', () => {
    const z = zahlen(GG, 'g36');
    expect(z[0]).toBeCloseTo(100, 10);
    expect(z[1]).toBeCloseTo(0.96, 10);
    expect(z[2]).toBeCloseTo(50, 10);
    expect(z[3]).toBeCloseTo(24, 10);
  });
  it('S. 267 Nr. 2 (Tabelle 1): r23 startet mit Buchzeilen → 0,8 A, 120 Ω, 500 Ω, 230 V', () => {
    const z = zahlen(RE, 'r23');
    expect(z[0]).toBeCloseTo(24 / 30, 10);
    expect(z[1]).toBeCloseTo(120, 10);
    expect(z[2]).toBeCloseTo(500, 10);
    expect(z[3]).toBeCloseTo(230, 10);
  });
  it('S. 267 Nr. 3: LED 3,2 V / 20 mA an 12 V → Rv = 440 Ω; Nr. 4: 40 Ω ‖ 60 Ω an 230 V → 5,75 A, 3,83 A, 24 Ω', () => {
    expect((12 - 3.2) / 0.02).toBeCloseTo(440, 10);
    expect(230 / 40).toBeCloseTo(5.75, 10);
    expect(230 / 60).toBeCloseTo(3.833, 3);
    expect(par(40, 60)).toBeCloseTo(24, 10);
  });
  it('S. 267 Nr. 5 (Tabelle 2, U = 24 V, R1 = 20 Ω): Buchwerte R und Ströme stimmen, p27 startet damit', () => {
    expect(par(20, 60)).toBeCloseTo(15, 10);
    expect(par(20, 20)).toBeCloseTo(10, 10);
    expect(par(20, 500)).toBeCloseTo(19.23, 2);
    expect(24 / 500).toBeCloseTo(0.048, 10); // Buch: 0,05 A (gerundet)
    expect(par(20, 10)).toBeCloseTo(6.67, 2);
    const z = zahlen(PA, 'p27');
    expect(z[0]).toBeCloseTo(1.6, 10);
    expect(z[1]).toBeCloseTo(1.2, 10);
    expect(z[2]).toBeCloseTo(1.2, 10);
    expect(z[3]).toBeCloseTo(18.18, 2);
    expect(z[4]).toBeCloseTo(10, 10);
  });
});

describe('Rechenbuch Metall S. 293 (Vertiefung Grundlagen der Elektrotechnik)', () => {
  it('Nr. 1: Heizlüfter 230 V / 50 Ω → 4,6 A', () => expect(230 / 50).toBeCloseTo(4.6, 10));
  it('Nr. 2: Relais 6 V / 50 mA → 120 Ω, an 24 V → 200 mA; g38 startet damit', () => {
    const z = zahlen(GG, 'g38');
    expect(z[0]).toBeCloseTo(120, 10);
    expect(z[1]).toBeCloseTo(200, 10);
  });
  it('Nr. 3: Kontrolllampe 4 V / 20 mA an 12 V → Rv = 400 Ω; r24 startet damit', () => {
    expect(zahlen(RE, 'r24')[2]).toBeCloseTo(400, 10);
  });
});
