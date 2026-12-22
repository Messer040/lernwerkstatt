// Abgleich mit dem Lösungsbuch zum Arbeitsbuch Physik: Leitungsverlust, Akku, Diagrammfläche, Quelle, Messgerät, Magnetfeld.
// Das Buch rechnet teils mit g ≈ 10 N/kg und γ = 56 m/(Ω · mm²). Diese Werte werden hier eingesetzt, die Aufgaben nehmen 9,81 und das TB.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_AP as EL, akku, amKabel, ladung, pulsbreite, pWasser, r43, rZwei, wVerlust } from '../src/faecher/elektro/leistung/arbeitsbuch';
import { AUFGABEN_AP as QU, AUFGABEN_AP_MESSEN as MB, grenze, mpp, prozent, quelle } from '../src/faecher/elektro/messen-quelle/arbeitsbuch';
import { solarKurve } from '../src/faecher/elektro/messen-quelle/bilder-ap';
import { kraftLeiter, kraftOben, nordLinks } from '../src/faecher/elektro/relais/magnet';
import type { Task } from '../src/core/types';

const RHO56 = 1 / 56;
/** Werte beim ersten Aufruf (Buchwerte). */
const erste = (ts: Task[], id: string) => { const t = ts.find((x) => x.id === id)!; return (t.asks(t.gen()) as { v?: number }[]).map((a) => a.v!); };
const werte = (ts: Task[], id: string, p: unknown) => (ts.find((x) => x.id === id)!.asks(p) as { v?: number }[]).map((a) => a.v!);

describe('Leitungsverlust', () => {
  it('132/19: 230 V, 2000 W, 0,1 Ω → 7,5 W und 0,87 V', () => { const k = amKabel(230, 2000, 0.1); expect(k.RG).toBeCloseTo(26.45, 2); expect(k.Pv).toBeCloseTo(7.5, 1); expect(k.Ua).toBeCloseTo(0.87, 2); });
  it('132/20: 2 m Draht (Buch: ganze Drahtlänge), 1 mm² → 0,036 Ω, 2,7 W', () => { const R = rZwei(1, 1, RHO56); expect(R).toBeCloseTo(0.0357, 4); expect(amKabel(230, 2000, R).Pv).toBeCloseTo(2.7, 1); });
  it('133/21: 440 V, 4,8 kW, 0,4 Ω → 4753 W, 10,8 A', () => { const k = amKabel(440, 4800, 0.4); expect(k.I * 440).toBeCloseTo(4753, 0); expect(k.I).toBeCloseTo(10.8, 1); });
  it('153/31: 12,8 A, 25 m, 10 mm², 6 h pro Tag → 32 kWh', () => { const R = rZwei(25, 10, RHO56), I = 4800 / 0.85 / 440; expect(R).toBeCloseTo(0.0892, 3); expect(I).toBeCloseTo(12.8, 1); expect(wVerlust(I, R, 365 * 6)).toBeCloseTo(32, 0); });
  it('153/32: 235 kWh bei 6 mm² (Buch 5,95 mm²)', () => expect(wVerlust(8000 / 0.86 / 440, rZwei(30, 5.95, RHO56), 8 * 365)).toBeCloseTo(235, -1));
  it('133/34: 4-fache Spannung → 1/16 Verlust', () => { const w = werte(EL, 'el47', { P: 200, U: 1, k: 4, R: 0.5, fall: 1, o: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]] }); expect(w[1] / w[2]).toBeCloseTo(16, 9); });
});

describe('Mechanisch → elektrisch', () => {
  it('153/29 (g = 10): 7,7 kW, 22 176 kWh, 35 A', () => { const P = pWasser(50, 22, 0.7, 10); expect(P).toBeCloseTo(7700, 6); expect((P / 1000) * 24 * 120).toBeCloseTo(22176, 6); expect(P / 220).toBeCloseTo(35, 9); });
  it('153/30 (g = 10): 4800 kW', () => expect(pWasser(120000, 5, 0.8, 10) / 1000).toBeCloseTo(4800, 6));
  it('153/27 rückwärts (g = 10): 21,39 A → 8000 W, 1,6 m/s; 16 m = 0,026 kWh', () => { const r = r43({ U: 440, I: 9412 / 440, eta: 0.85, m: 500, h: 16, n: 1 }, 10); expect(r.Pab).toBeCloseTo(8000, -1); expect(r.v).toBeCloseTo(1.6, 2); expect(r.W).toBeCloseTo(0.026, 3); });
});

describe('Fläche unter dem Diagramm, Akku', () => {
  it('150/8: 7000 As = 1,94 Ah', () => { const w = erste(EL, 'el44'); expect(w[0]).toBe(7000); expect(w[1]).toBeCloseTo(1.94, 2); });
  it('150/9: 23,6 A, 118 Ah', () => { const w = erste(EL, 'el50'); expect(w[1]).toBeCloseTo(23.6, 6); expect(w[2]).toBeCloseTo(118, 6); });
  it('150/10 für gleiche Batterien', () => expect(werte(EL, 'el49', { U: 12.4, Q: 52, o: [[0, 1, 2, 3], [0, 1, 2, 3]] }).slice(1, 5)).toEqual([12.4, 104, 24.8, 52]));
  it('153/33: 588 Wh, 432 Wh, 0,73', () => { const a = akku(14, 6, 7, 12, 4, 9); expect(a.zu).toBe(588); expect(a.ab).toBe(432); expect(a.eta).toBeCloseTo(0.73, 2); });
  it('154/34: 0,75 · 4200 Wh : (24 V · 8 A) = 16,4 h', () => expect((0.75 * akku(28, 10, 15, 24, 8, 1).zu) / (24 * 8)).toBeCloseTo(16.4, 1));
  it('154/37: 90 s ein, 94 185 Ws = 0,026 kWh (Lösungsbuch druckt 9419 Ws, die kWh stimmen); 154/38: 2277 Ws', () => { const w = erste(EL, 'el45'); expect(w[0]).toBe(90); expect(w[1]).toBeCloseTo(94.185, 6); expect(w[1] / 3600).toBeCloseTo(0.026, 3); expect(230 * 0.11 * 90).toBeCloseTo(2277, 6); });
  it('154/40: 0,14 s, 154/39: 1080 Ws', () => { expect(erste(EL, 'el46')[2]).toBeCloseTo(142.9, 1); expect(pulsbreite(1080, 24, 1.5, 5, 60)).toBeCloseTo(0.1, 9); });
  it('Pulse sind immer kürzer als die Periode', () => { const t = EL.find((x) => x.id === 'el46')!; for (let i = 0; i < 200; i++) expect((t.asks(t.gen())[3] as { v: number }).v).toBeLessThan(100); });
  it('ladung zählt jede Stufe einmal', () => expect(ladung([[2, 5], [6, 10]])).toBe(50));
});

describe('Spannungserzeuger', () => {
  it('143/3: 6 mV, 30 µA, 200 Ω', () => { const q = quelle(5, 5, 3, 15); expect(q.U0).toBeCloseTo(6, 9); expect(q.Ik).toBeCloseTo(30, 9); expect(q.Ri * 1000).toBeCloseTo(200, 9); });
  it('143/4: 10 mV, 1 µA, 10 kΩ', () => { const q = quelle(7, 0.3, 4, 0.6); expect(q.U0).toBeCloseTo(10, 9); expect(q.Ik).toBeCloseTo(1, 9); expect(q.Ri).toBeCloseTo(10, 9); });
  it('144/5: 8,4 V, 756 W, 324 W, 300 A', () => { const w = erste(QU, 'wsq21'); expect(w[0]).toBeCloseTo(8.4, 9); expect(w[1]).toBeCloseTo(756, 6); expect(w[2]).toBeCloseTo(324, 6); expect(w[4]).toBeCloseTo(300, 6); });
  it('144/6: 12 V bei 4,5 A', () => { const q = quelle(13.8, 0, 12.6, 3); expect(q.U0 - 4.5 * q.Ri).toBeCloseTo(12, 9); });
  it('144/9 und 11: 82,8 W, 3,91 Ω, 16,0 %; 144/12: 15,2 %', () => { const r = mpp({ S: 1000, U: 18, I: 4.6 }, 0.517); expect(r.P).toBeCloseTo(82.8, 6); expect(r.R).toBeCloseTo(3.91, 2); expect(r.eta * 100).toBeCloseTo(16, 1); expect(2260 / (800 * 18.6) * 100).toBeCloseTo(15.2, 1); });
  it('Solar-Kennlinie hat ihr Maximum im MPP', () => { const k = { S: 1000, U: 20, I: 8 }; const best = solarKurve(k).reduce((a, b) => (b[0] * b[1] > a[0] * a[1] ? b : a)); expect(best[0]).toBeCloseTo(20, 0); expect(best[0] * best[1]).toBeLessThanOrEqual(160.0001); expect(best[0] * best[1]).toBeGreaterThan(159); });
});

describe('Zeigermessgerät', () => {
  it('145 Beispiel: Bereich 3 V, 24 von 30 → 2,4 V', () => expect(werte(MB, 'mb8', { ME: 3, gr: 'V', a: 24, K: 1.5, o: [0, 1, 2] })[1]).toBeCloseTo(2.4, 9));
  it('146/1: 1,25 V; 146/2: 6 mA', () => { expect(grenze(0.5, 250)).toBe(1.25); expect(grenze(1.5, 400)).toBeCloseTo(6, 9); });
  it('146/3: 2 % und 5 %; 146/4: 1,2 % und 4,8 %', () => { expect(prozent(1.5, 1.2, 0.9)).toBeCloseTo(2, 9); expect(prozent(1.5, 3, 0.9)).toBeCloseTo(5, 9); expect(prozent(1, 30, 25)).toBeCloseTo(1.2, 9); expect(prozent(1, 120, 25)).toBeCloseTo(4.8, 9); });
  it('146/6: 4,167 % und 12,5 %', () => { expect(prozent(2.5, 250, 150)).toBeCloseTo(4.167, 3); expect(prozent(2.5, 250, 50)).toBeCloseTo(12.5, 9); });
});

describe('Magnetfeld', () => {
  it('161/1a: 94 mN; 161/2a: 8 N; 161/4a: 0,54 N', () => { expect(kraftLeiter(47e-6, 20, 100) * 1000).toBeCloseTo(94, 6); expect(kraftLeiter(20, 4, 0.1)).toBeCloseTo(8, 9); expect(kraftLeiter(0.09, 1.2, 0.05, 100)).toBeCloseTo(0.54, 9); });
  it('Richtung stimmt mit dem Kreuzprodukt I × B überein (x rechts, y oben, z zum Betrachter)', () => {
    const kreuz = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    expect(kreuz([1, 0, 0], [0, 0, -1])[1]).toBe(1); // 161/2b: Strom nach rechts, Feld vom Betrachter weg → nach oben
    for (const rein of [true, false]) for (const nl of [true, false]) expect(kraftOben(rein, nl)).toBe(kreuz([0, 0, rein ? -1 : 1], [nl ? 1 : -1, 0, 0])[1] > 0);
    for (const auf of [true, false]) expect(nordLinks(auf)).toBe(kreuz([0, 0, 1], [0, auf ? 1 : -1, 0])[0] < 0); // Feld in der Spule: Ort × Stromrichtung
  });
});
