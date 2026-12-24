// Abwechslung Runde 2, Kräfte-Kapitel (a36–a39, z32–z35, w14–w17, u26–u29, ke16–ke19).
// Erster Wertesatz jeder Aufgabe. Die Sollwerte sind unabhängig vom Code nachgerechnet, a36 steht so im Lösungsbuch.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';

const kapitel = FAECHER.find((f) => f.id === 'physik')!.kapitel;
/** Zahlen-Antworten einer Aufgabe in der Reihenfolge der Fragen (Auswahlfragen fehlen in der Liste). */
const zahlen = (kap: string, id: string) => {
  const t = kapitel.find((k) => k.id === kap)!.aufgaben.find((x) => x.id === id)!;
  return t.asks(probeWerte(t)).map((a) => (a as { v?: number }).v).filter((v): v is number => v !== undefined);
};

const SOLL: [string, string, string, number[]][] = [
  ['addieren', 'a36', 'Arbeitsbuch 16/19 (Lösungsbuch F_r = 2657 N)', [65, 132.88, 2657.6, 55.359]],
  ['addieren', 'a37', 'TB S. 160: IPE 200 mit 22,4 kg/m', [22.4, 1.75795, 4.6931, 6]],
  ['addieren', 'a38', 'Komponenten', [-306.418, 507.445, 70.1736]],
  ['addieren', 'a39', 'Kennlinie', [80, 20, 50, 30, 58.3095]],
  ['zerlegen', 'z32', 'Krafteck am Keil', [115.911, 11.5911, 11.1962]],
  ['zerlegen', 'z33', 'TB S. 228: M20 trägt 0,86 t unter 45°', [10.4051, 0.86, 41.4214]],
  ['zerlegen', 'z34', 'Arbeitsbuch 20/10', [4769.7, 7.2, 11.4473]],
  ['zerlegen', 'z35', 'Messreihe, Wagen etwa 50 N', [50.041, 32.166, 32.166]],
  ['wand', 'w14', 'TB S. 38: Holz auf Holz, Haftreibung trocken 0,50', [19.2763, 279.785, 847.514, 0.5]],
  ['wand', 'w15', 'TB S. 124: Gusseisen 7,25 kg/dm³', [7.25, 284.49, 237.075, 370.323]],
  ['wand', 'w16', 'Dübel', [480, 300, 687.5]],
  ['wand', 'w17', 'Kennlinie', [50, 230, 274.748, 824.243, 3.33333]],
  ['umfang', 'u26', 'TB S. 267: Modul 2,5', [2.48846, 2.5, 60, 1500, 112.5]],
  ['umfang', 'u27', 'Bremsscheibe', [63, 868.966, 233.379, 29.6552]],
  ['umfang', 'u28', 'Kennlinie', [30, 45, 900, 36]],
  ['umfang', 'u29', 'Stufenscheiben', [166.667, 12.5, 861.5]],
  ['kette', 'ke16', 'Keilspanner', [1178.1, 6681.32, 6784.39, 2.78388]],
  ['kette', 'ke17', 'TB S. 253: d_1 28 gibt b 8, h 7, t_1 4', [60, 4285.71, 7, 4, 44.6429]],
  ['kette', 'ke18', 'Handwinde', [156.96, 89.6914, 82]],
  ['kette', 'ke19', 'Bremspedal', [5, 20, 150, 1000]],
];

describe('Abwechslung Runde 2: Kräfte', () => {
  it.each(SOLL)('%s %s: %s', (kap, id, _quelle, soll) => {
    const ist = zahlen(kap, id);
    expect(ist).toHaveLength(soll.length);
    soll.forEach((v, i) => expect(Math.abs(ist[i] / v - 1), `${id} Antwort ${i + 1}: ${ist[i]} statt ${v}`).toBeLessThan(2e-4));
  });
});
