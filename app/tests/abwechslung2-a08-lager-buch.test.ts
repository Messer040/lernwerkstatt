// Abwechslung Runde 2, Kapitel Lager bis Führungen: erste Werte von Hand gerechnet, Tabellenwerte aus dem Tabellenbuch abgelesen.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';

const wert = (kap: string, id: string): (number | undefined)[] => {
  const t = FAECHER.find((x) => x.id === 'maschinen')!.kapitel.find((k) => k.id === kap)!.aufgaben.find((a) => a.id === id)!;
  return t.asks(probeWerte(t)).map((a) => ('v' in a ? (a.v as number) : undefined));
};
/** Erwartete Zahlen, null = Auswahlfrage. Dritte Zahl: Stellen nach dem Komma. */
const SOLL: [string, string, (number | null)[], number?][] = [
  ['lagerarten', 'la94', [null, 6, null, null]],
  ['lagerarten', 'la95', [80, 18, 3.5, 47, 73]], // 6208: 40 + 7 und 80 − 7
  ['lagerarten', 'la96', [1910, 9481, null, null], 0], // (17:3,5)³·10⁶:60000 und (29:3,5)³·10⁶:60000
  ['lagerarten', 'la97', [null, 156, 84, null]],
  ['wellen', 'w39', [210, 4, 50, null]],
  ['wellen', 'w40', [null, 450, null, null]], // 3 kN · 150 mm
  ['wellen', 'w41', [null, null, null, 2, 14400]],
  ['wellen', 'w42', [37.5, 12.566, 10.354, 17.6, null], 1],
  ['wellen', 'w43', [8, 480, 4, 33.1]],
  ['federn', 'fe29', [10, 40, 9.81, 98.1, 4]],
  ['federn', 'fe30', [8, 15, 18, null, 70]], // 0, 40, 80, 120, 180, 270 N
  ['federn', 'fe31', [41, 4.7, 23.5, 56.4, 11.5, 16.5]],
  ['federn', 'fe32', [15, 3, 90, 180]],
  ['federn', 'fe33', [79.7, 4.69, 18.75, null], 1], // 79,45 / 79,75 / 79,9
  ['daempfung', 'dm22', [0.2, 5, 0.75, 2.85]],
  ['daempfung', 'dm23', [0.6, 0.4, 0.9, null, 5]], // 10 · 0,6⁵ = 0,78
  ['daempfung', 'dm25', [300, 117.72, 2354.4, 20012.4]],
  ['daempfung', 'dm26', [70, 110, null]],
  ['dichtungen', 'di28', [8, 8.3, 37, 4.12, null]],
  ['dichtungen', 'di29', [2.7, 5.3, 57.45, 46.85, 23.5], 1],
  ['dichtungen', 'di30', [4.398, 3.979, 10.472, null, 3055.8], 1],
  ['fuehrungen', 'fu34', [28, 35, 43, null, null]], // 5+4+10+9; 25+5+2+3; 20+2+6+15
  ['fuehrungen', 'fu35', [0.2, 0.1, 156.96, 78.48, 2.354], 2],
  ['fuehrungen', 'fu36', [400, 60, null, null]],
  ['fuehrungen', 'fu37', [42.68, null, null, 5]],
  ['fuehrungen', 'fu38', [10, 45, 0.9, 5]],
];

describe('Abwechslung Runde 2 (a08-lager): Handrechnung', () => {
  it.each(SOLL)('%s %s', (kap, id, soll, st = 2) => {
    const w = wert(kap, id);
    expect(w).toHaveLength(soll.length);
    soll.forEach((x, i) => (x === null ? expect(w[i]).toBeUndefined() : expect(w[i]).toBeCloseTo(x, st)));
  });
});
