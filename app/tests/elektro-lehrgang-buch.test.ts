// Buchwerte des Automatiker-Lehrgangs (S. 55–68) an den Rechenfunktionen der Aufgaben al1–al23 prüfen.
import { expect, test } from 'vitest';
import { al1, al3 } from '../src/faecher/elektro/reihenschaltung/lehrgang';
import { al5, al6, al7, al8, AUFGABEN_LEHRGANG as PAR, par, pruefe10, SOLL10, type Al8 } from '../src/faecher/elektro/parallelschaltung/lehrgang';
import { al11, al12, al13 } from '../src/faecher/elektro/gemischt/lehrgang';
import { al15, al16, al17, al18 } from '../src/faecher/elektro/spannungsteiler/lehrgang';
import { al23, AUFGABEN_LEHRGANG as QUELLE, innen, netz, type Al21, type Al23 } from '../src/faecher/elektro/messen-quelle/lehrgang';

const nah = (a: number, b: number, d = 2) => expect(a).toBeCloseTo(b, d);
test('S. 56: 24 V an 3,3 kΩ und 2,2 kΩ in Reihe', () => { const x = al1({ U: 24, R1: 3.3, R2: 2.2 }); nah(x.I, 4.36); nah(x.u[1], 14.4); nah(x.u[2], 9.6); });
test('S. 57: doppelte Spannung, doppelter Strom, vierfache Leistung', () => { const x = al3({ U: 12, R1: 4, R2: 2 }); nah(x.I2, 2 * x.I1); nah(x.P2, 4 * x.P1); });
test('S. 58: 24 V an 2,2 kΩ und 4,7 kΩ', () => { const x = al5({ U: 24, R: [2.2, 4.7, 10] }); nah(x.i[0], 10.9, 1); nah(x.i[1], 5.1, 1); nah(x.p1 - x.p2, x.i[0]); });
test('S. 60: fünf gleiche Widerstände 10 kΩ an 12 V', () => { const x = al6(10, 5); nah(x.R, 2); nah(x.I, 6); });
test('S. 63: 1,5/2,2/4,7 kΩ an 12 V', () => { const x = al7({ U: 12, R: [1.5, 2.2, 4.7], ab: 0 }); nah(x.I, 16, 1); nah(x.ist, 750, 0); expect(x.ok).toBe(true); nah(par(1, 1), 0.5); });
test('Zweig fehlt: Rest stimmt', () => { const x = al8({ U: 12, R: [1, 2, 4], k: 1 }); nah(x.ist, 15); });
test('Messgeräte anschliessen: Soll besteht, falsche Schaltungen nicht', () => {
  for (const z of ['ges', 'R2'] as const) expect(pruefe10(SOLL10[z], z).ok, z).toBe(true);
  expect(pruefe10(SOLL10.ges, 'R2').ok).toBe(false); expect(pruefe10(SOLL10.R2, 'ges').ok).toBe(false);
  expect(pruefe10([...SOLL10.ges, ['A2', '-']], 'ges').ok).toBe(false);
});
test('S. 64: 1/2,4/6,8 kΩ', () => { const x = al11([1, 2.4, 6.8]); nah(x.bc, 1.77); nah(x.ac, 2.77); nah(al12([1, 2.4, 6.8], 3), 3.4); });
test('Fehlersuche 24 V', () => { const x = al13({ Rs: 96, Rl: 480, Ru: 16, st: 2 }); nah(x.Rp, 80); nah(x.I, 0.25); nah(x.dU, 4); expect(x.u).toEqual([24, 24, 24, x.dU]); });
test('S. 65: Potentiometer 1 kΩ mit Last 1 kΩ', () => { const x = al16({ U: 12, R: 1, RL: 1 }).map((q) => q.U); nah(x[0], 2.53); nah(x[1], 4.8); nah(x[2], 7.58); });
test('S. 65: 5,6 V bei halber Stellung', () => nah(al15({ U: 12, R: 1, x: 0.5, Um: 5.6 }).Ri, 3.5));
test('PTC/NTC im Teiler', () => { expect(al17('ptc', true, true)).toBe(true); expect(al17('ntc', true, true)).toBe(false); expect(al17('ntc', false, true)).toBe(true); expect(al17('ptc', false, true)).toBe(false); });
test('NTC 4 kΩ mit 4 kΩ: halbe Spannung', () => { const x = al18(12, 4, 40); nah(x.U2, 6); });
test('S. 67: Innenwiderstand, S. 68: Netzgerät', () => { nah(innen(12, 10, 5).Ri, 1); expect(netz(12, 0.5, 10)).toEqual({ U: 5, I: 0.5, grenze: true }); nah(netz(12, 0.5, 40).I, 0.3); const x = al23({ U0: 16, UN: 12, IN: 0.5, teil: 0.5 }); nah(x.Ri, 8); nah(x.U, 14); nah(x.Pv, 2); });
test('Zufallswerte bleiben eindeutig (al8, al21, al23)', () => {
  const gen = <P>(ts: typeof PAR, id: string) => ts.find((t) => t.id === id)!.gen() as P;
  for (let i = 0; i < 200; i++) {
    const a = gen<Al8>(PAR, 'al8'), x = al8(a); expect(Math.abs(x.ist - x.i[a.k]) / x.i[a.k]).toBeGreaterThan(0.1); // fehlender Strom ≠ Anzeige
    const b = gen<Al21>(QUELLE, 'al21'); expect(b.Im).not.toBe(1); // sonst U · I = U : I
    const c = gen<Al23>(QUELLE, 'al23'); expect(al23(c).U).toBeGreaterThan(c.Uz + 0.4); // Antwort «zu hoch» stimmt
  }
});
