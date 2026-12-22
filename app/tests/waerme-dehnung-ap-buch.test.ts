// Wärme (wa46 bis wa57) gegen das Lösungsbuch zum Arbeitsbuch Physik 2018, Abschnitte 5.1, 5.3 und 12.5.
// Die App rechnet mit α_l, α_V, k und λ aus dem Tabellenbuch Metall. Darum steht bei jeder Aufgabe auch die Kontrolle mit den Buchwerten.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { BLECH, dehnung, dtSpiel, dtUeberlauf, durchhang, seilLaenge, spiel, verlust, waermeKWh } from '../src/faecher/physik/waerme/aufgaben-dehnung';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'waerme')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const wert = (id: string, i: number) => (t(id).asks(probeWerte(t(id)))[i] as { v: number }).v;
const AS = 11.5e-6; // Stahl im Arbeitsbuch

describe('Arbeitsbuch Physik: Dehnung', () => {
  it('wa46 109/17: 0,063 mm; Lösungsbuch 0,064 mm (Zwischenwerte gerundet)', () => {
    expect(wert('wa46', 0)).toBeCloseTo(0.315, 6);
    expect(wert('wa46', 1)).toBeCloseTo(0.2804, 4);
    expect(wert('wa46', 2)).toBeCloseTo(0.2213, 4);
    expect(wert('wa46', 3)).toBeCloseTo(0.06325, 5);
    expect(250.315 - 250.28 - (52.221 - 52) + 0.25).toBeCloseTo(0.064, 6); // so rechnet das Lösungsbuch
  });
  it('wa47 109/18: 0,222 mm', () => {
    expect(wert('wa47', 0)).toBeCloseTo(0.252, 3);
    expect(wert('wa47', 2)).toBeCloseTo(0.222, 3);
  });
  it('wa48 108/10: 28,5 K mit Buchwerten, 30,3 K mit α_l aus dem Tabellenbuch', () => {
    expect(dtSpiel(300, 0.09, 0.15, 18.5e-6, AS)).toBeCloseTo(28.5, 1);
    expect(wert('wa48', 1)).toBeCloseTo(30.3, 1);
  });
  it('108/9: Stahlring auf Gusszylinder, 0,130 mm', () => {
    expect(spiel(500, 0.08, AS, 10.5e-6, 100)).toBeCloseTo(0.13, 3);
  });
  it('wa49 108/11: 20,016 m, 20,026 m und 0,529 m mit Buchwerten', () => {
    const L = seilLaenge(20, 0.4);
    expect(L).toBeCloseTo(20.016, 3);
    expect(L + dehnung(AS, L, 42)).toBeCloseTo(20.026, 3);
    expect(durchhang(L + dehnung(AS, L, 52), 20)).toBeCloseTo(0.529, 3);
    expect(wert('wa49', 0)).toBeCloseTo(20.016, 3);
    expect(wert('wa49', 1)).toBeCloseTo(20.026, 3);
    expect(wert('wa49', 2)).toBeCloseTo(0.533, 3);
  });
  it('wa50 108/12: ungerundet 0,336 m; Lösungsbuch 0,346 m, weil b und l_2 auf mm gerundet sind', () => {
    const b = 2 * Math.sqrt(400 - 0.49), l2 = 40 - dehnung(AS, 40, 41);
    expect(b).toBeCloseTo(39.975, 2);
    expect(durchhang(l2, b)).toBeCloseTo(0.336, 3);
    expect(durchhang(39.981, 39.975)).toBeCloseTo(0.346, 3);
    expect(wert('wa50', 1)).toBeCloseTo(Math.sqrt(0.49 - (1600 - (40 * (1 - 11.9e-6 * 41)) ** 2) / 4), 9);
  });
  it('wa51 109/22: 38,6 °C mit Buchwerten; 36,1 °C mit α_V = 0,0011 (TB)', () => {
    expect(12 + dtUeberlauf(20, 19.5, 0.001, AS)).toBeCloseTo(38.6, 1);
    expect(wert('wa51', 2)).toBeCloseTo(36.1, 1);
  });
});

describe('Arbeitsbuch Physik: Wärmestrom und Wärmewiderstand', () => {
  it('wa53: 210 Beispiel 2 (1,714 kWh pro Tag) und 211/8 (24,24 h für 1 kWh)', () => {
    expect(waermeKWh(0.85, 2.8, 30, 24)).toBeCloseTo(1.714, 3);
    expect(1 / waermeKWh(0.88, 1.25 * 1.5, 25, 1)).toBeCloseTo(24.24, 2);
  });
  it('wa54 114/11: 77,8 W; 114/12: 1,49 W', () => {
    expect(wert('wa54', 0)).toBeCloseTo(2.25, 9);
    expect(wert('wa54', 1)).toBeCloseTo(77.8, 1);
    expect(verlust(155, 58, 46)).toBeCloseTo(1.49, 2);
  });
  it('wa55 114/14: Blech 1 mm, 14 cm, 5 K/W, 12 W; 114/13: 2 mm, 20 cm, 3 K/W, 38,89 W', () => {
    expect([wert('wa55', 0), wert('wa55', 1), wert('wa55', 2)]).toEqual([10, 5, 14]);
    const R = (k: number, L: number) => BLECH[k].p.find((x) => x[0] === L)![1];
    expect(verlust(120, 5, R(0, 14))).toBeCloseTo(12, 9);
    expect(verlust(175, 1.5, R(1, 20))).toBeCloseTo(38.89, 2);
  });
  it('wa55: das gewählte Blech reicht, das nächstkleinere nicht', () => {
    for (let n = 0; n < 200; n++) {
      const p = t('wa55').gen(), a = t('wa55').asks(p) as { v: number }[], q = BLECH[p.k].p, i = q.findIndex((x) => x[0] === a[2].v);
      expect(q[i][1]).toBeLessThanOrEqual(a[1].v + 1e-9);
      expect(q[i - 1][1]).toBeGreaterThan(a[1].v * 1.02);
    }
  });
  it('wa56 211/7: R = 0,10, Dämmplatte 28 mm, U = 1,11', () => {
    expect(wert('wa56', 0)).toBeCloseTo(0.1, 9);
    expect(wert('wa56', 1)).toBeCloseTo(28, 6);
    expect(wert('wa56', 2)).toBe(30);
    expect(wert('wa56', 3) / 10).toBeCloseTo(1.11, 2);
  });
  it('wa57: bis zur gewählten Dicke lohnt sich jede Platte, danach nicht mehr', () => {
    for (let n = 0; n < 100; n++) {
      const p = t('wa57').gen(), s = (t('wa57').asks(p)[3] as { v: number }).v, f = (x: number) => p.dt / (p.R + x / 35);
      expect(f(s - 20) - f(s)).toBeGreaterThan(p.g);
      expect(f(s) - f(s + 20)).toBeLessThan(p.g);
    }
  });
});
