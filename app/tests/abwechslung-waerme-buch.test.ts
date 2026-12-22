// Wärme «Abwechslung Runde 1» (22.12.2026): Buchwerte aus dem Arbeitsbuch Physik 2018 beim ersten Aufruf.
// Die App rechnet mit Stoffwerten aus dem Tabellenbuch Metall (S. 52, 124–125), das Lösungsbuch mit eigenen Werten.
// Darum steht bei jeder Aufgabe zusätzlich die Kontrolle mit den Stoffwerten des Lösungsbuchs.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { ChoiceAsk, Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'waerme')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const asks = (id: string) => t(id).asks(probeWerte(t(id)));
const wert = (id: string, i: number) => (asks(id)[i] as { v: number }).v;
const wahl = (id: string, i: number) => { const a = asks(id)[i] as ChoiceAsk; return a.opts[a.a]; };

describe('Arbeitsbuch Physik: Wärme', () => {
  it('wa40 108/3 (Lösungsbuch): 9, 12 und 16,7 · 10⁻⁶ 1/K', () => {
    expect(wert('wa40', 0)).toBeCloseTo(9, 1);
    expect(wert('wa40', 1)).toBeCloseTo(12, 1);
    expect(wert('wa40', 2)).toBeCloseTo(16.7, 1);
    expect([wahl('wa40', 3), wahl('wa40', 4)]).toEqual(['Titan', 'Kupfer']);
  });
  it('wa41 111/13: mit c = 0,49 und 4,18 (TB) 779,7 °C; Lösungsbuch 830 °C mit c = 0,46 und 4,187', () => {
    expect(wert('wa41', 1)).toBeCloseTo(367.84, 2);
    expect(wert('wa41', 2)).toBeCloseTo(779.7, 1);
    expect((4.187 * 8 * 11) / 0.46 + 29).toBeCloseTo(830, 0);
  });
  it('wa42 112/21: 55 Bolzen mit c = 0,49 (TB); Lösungsbuch 59 mit c = 0,46', () => {
    expect(wert('wa42', 0)).toBeCloseTo(0.848, 3); // Buch: 0,85 kg gegeben (Lösung setzt am Schluss 0,86 ein)
    expect(wert('wa42', 1)).toBeCloseTo(16.38, 2);
    expect(wert('wa42', 2)).toBe(55);
    expect(16380 / (0.89 * 0.46 * 793)).toBeCloseTo(50.5, 1); // Lösungsbuch: 50,5 kg Stahl
    expect(Math.floor(50.5 / 0.85)).toBe(59);
  });
  it('wa43 116/24: 107,0 kJ mit TB-Werten; Lösungsbuch 107,72 kJ mit c = 4,187 / 2,05 und q = 335', () => {
    expect(wert('wa43', 0) + wert('wa43', 1) + wert('wa43', 2)).toBeCloseTo(107.035, 3);
    expect(wert('wa43', 3)).toBeCloseTo(29.73, 2); // Zeit bei 60 W: eigene Zusatzfrage
    expect(0.25 * (4.187 * 18 + 335 + 20.5)).toBeCloseTo(107.72, 2);
  });
  it('wa44 112/31: 0,568 m³/h mit H_i = 36 MJ/m³ (TB); im Lösungsbuch H_u = 38 MJ/m³', () => {
    expect(wert('wa44', 1)).toBeCloseTo(18, 6); // Lösungsbuch: 18 000 kJ
    expect(wert('wa44', 2)).toBeCloseTo(0.568, 3);
    // Lösungsbuch: 18 000 : (0,88 · 38 000) = 0,583 m³. Nachgerechnet gibt das 0,538 m³ (Ziffern vertauscht).
    expect(18000 / (0.88 * 38000)).toBeCloseTo(0.538, 3);
  });
});

it('wa42: Runden der Zwischenwerte ändert die Anzahl nicht', () => {
  for (let i = 0; i < 200; i++) {
    const p = t('wa42').gen(), a = t('wa42').asks(p) as { v: number }[];
    const n = (Math.round(a[1].v * 100) * 10) / ((1 - p.ver / 100) * 0.49 * Math.round(a[0].v * 1000) / 1000 * (p.t2 - p.tm));
    expect(Math.floor(n)).toBe(a[2].v);
  }
});
