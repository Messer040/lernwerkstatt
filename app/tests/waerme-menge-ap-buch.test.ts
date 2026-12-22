// Wärme, Aufgaben wa60–wa71: Buchwerte aus dem Arbeitsbuch Physik 2018 (S. 111–112, 115–116) gegen das Lösungsbuch.
// Die App rechnet mit Stoffwerten aus dem Tabellenbuch Metall, das Lösungsbuch mit eigenen (Stahl c = 0,46, Wasser 4,187, Eis q = 335, r = 2250).
// Darum zuerst der App-Wert, dann die Kontrolle mit den Stoffwerten des Lösungsbuchs.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { ChoiceAsk, Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'waerme')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const asks = (id: string) => t(id).asks(probeWerte(t(id)));
const wert = (id: string, i: number) => (asks(id)[i] as { v: number }).v;
const wahl = (id: string, i: number) => { const a = asks(id)[i] as ChoiceAsk; return a.opts[a.a]; };
/** Abweichung höchstens x Prozent */
const nah = (ist: number, soll: number, pz: number) => expect(Math.abs(ist / soll - 1) * 100, `${ist} gegen ${soll}`).toBeLessThan(pz);

describe('Arbeitsbuch Physik: Wärmemenge, Heizwert, Umwandlung', () => {
  it('wa60 116/25 und 26 (Lösungsbuch): 0,335 MJ, 2,25 MJ = 0,625 kWh', () => {
    nah(wert('wa60', 0), 0.335, 1); nah(wert('wa60', 1), 2.25, 0.5); nah(wert('wa60', 2), 0.625, 0.5);
  });
  it('wa61 115/10: 5 MJ mit q = 125 (TB); Lösungsbuch 3,85 MJ mit q = 96,3', () => {
    expect(wert('wa61', 0)).toBeCloseTo(5, 6);
    expect((40 * 96.3) / 1000).toBeCloseTo(3.85, 2);
    expect(wert('wa61', 1)).toBeCloseTo(22, 6);
    expect(wert('wa61', 2)).toBeCloseTo(7.5, 6);
  });
  it('wa62 116/19 und 20 (Lösungsbuch): 300 kJ, 133,3 g, 1 h', () => {
    expect(wert('wa62', 0)).toBeCloseTo(300, 6); nah(wert('wa62', 1), 133.3, 0.5); nah(wert('wa62', 2), 60, 0.5);
  });
  it('wa63 116/23: 193,7 kJ und 0,713 kg; Lösungsbuch 194,6 kJ und 0,715 kg', () => {
    expect(wert('wa63', 2)).toBeCloseTo(193.65, 2); expect(wert('wa63', 3)).toBeCloseTo(0.7127, 4);
    const Q = 0.3 * (20.5 + 335 + 4.187 * 70); // Lösungsbuch: c Eis = 2,05, in der Aufgabe steht 2,5
    expect(Q).toBeCloseTo(194.577, 3); expect(Q / (4.187 * 65)).toBeCloseTo(0.715, 3);
  });
  it('wa64 111/6 (Lösungsbuch): 6,7 · 10¹⁰ J', () => { nah(wert('wa64', 1), 67, 0.3); expect(wert('wa64', 3)).toBeCloseTo(46.44, 2); });
  it('wa66 111/12 und 17 (Lösungsbuch): 21,47 kg; mit 10 % Verlust 25,7 und 54,3 kg', () => {
    expect(wert('wa66', 0)).toBeCloseTo(21.47, 2);
    const a = t('wa66').asks({ V: 80, th: 89, tk: 12, tm: 35, ver: 10 }) as { v: number }[];
    expect(a[2].v).toBeCloseTo(25.7, 1); expect(80 - a[2].v).toBeCloseTo(54.3, 1);
  });
  it('wa67 111/7, 111/8, 112/p2 (Lösungsbuch): 3,7 K, 160 J', () => {
    expect(wert('wa67', 0)).toBeCloseTo(3.7, 1); expect(wert('wa67', 1)).toBe(160); expect(wahl('wa67', 3)).toBe('J/(kg · K)');
  });
  it('wa68 112/27: 428,8 kW mit ρ = 1,293 (TB); Lösungsbuch 425 kW mit 1,28', () => {
    expect(wert('wa68', 1)).toBeCloseTo(428.8, 1); expect(1.005 * 1.28 * 15 * 22).toBeCloseTo(424.5, 1);
  });
  it('wa69 112/32: 37,35 kW mit TB-Werten; Lösungsbuch 38 kW mit ρ = 0,84 und 40,2 MJ/kg', () => {
    expect(wert('wa69', 2)).toBeCloseTo(37.35, 2); expect((0.81 * 0.84 * 5 * 40200) / 3600).toBeCloseTo(37.99, 2);
  });
  it('wa71 112/22: 662,7 kg mit c = 0,49 (TB); Lösungsbuch 622,1 kg mit 0,46', () => {
    expect(wert('wa71', 0)).toBeCloseTo(34.5, 6); expect(wert('wa71', 1)).toBeCloseTo(662.7, 1); expect(wert('wa71', 3)).toBe(800);
    expect((wert('wa71', 1) * 0.46) / 0.49).toBeCloseTo(622.1, 1);
  });
});

it('wa65: Der geschätzte Wert passt zur Rechnung', () => {
  for (let i = 0; i < 4; i++) {
    const a = t('wa65').asks({ i, lage: 1 }), c = a[0] as ChoiceAsk;
    const s = Number(c.opts[c.a].replace(' kWh', '').replace(',', '.'));
    nah((a[1] as { v: number }).v, s, 20);
  }
});
