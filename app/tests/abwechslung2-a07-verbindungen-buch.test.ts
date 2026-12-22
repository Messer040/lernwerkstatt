// Buchtest zu «Abwechslung Runde 2», Kapitel Schrauben, Welle-Nabe, Pressverband, Kegel, Fügen.
// Zahlen von Hand bzw. unabhängig in Python gerechnet. Tabellenwerte: Tabellenbuch Metall, im Seitenbild geprüft.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import { AS, GEW, LE_88, MUTTER, nennlaenge } from '../src/faecher/maschinen/schrauben/abwechslung';
import { re, TB232 } from '../src/faecher/maschinen/schrauben/rechnen';
import { hu, H8U8, RINGE } from '../src/faecher/maschinen/pressverband/abwechslung';
import { MORSE_L1 } from '../src/faecher/maschinen/kegel/abwechslung';
import { MORSE_D1, morseX } from '../src/faecher/maschinen/kegel/rechnen';
import { MAG } from '../src/faecher/maschinen/fuegen/abwechslung';

const auf = (kap: string, id: string) => FAECHER.find((f) => f.id === 'maschinen')!.kapitel.find((k) => k.id === kap)!.aufgaben.find((t) => t.id === id)!;
const werte = (kap: string, id: string, p?: unknown) => { const t = auf(kap, id); return (t.asks((p ?? probeWerte(t)) as never) as { v?: number }[]).map((a) => a.v); };
const pruef = (kap: string, id: string, soll: (number | null)[]) => it(`${id} erste Werte`, () => {
  const w = werte(kap, id);
  expect(w.length).toBe(soll.length);
  soll.forEach((s, i) => (s === null ? expect(w[i]).toBeUndefined() : expect(Math.abs(w[i]! / s - 1), `${id} ${i}: ${w[i]}`).toBeLessThan(0.001)));
});

describe('Schrauben', () => {
  pruef('schrauben', 'sv50', [1.5, 18, 33, 35, 20]);
  pruef('schrauben', 'sv51', [56, 60, 2.5, null]);
  pruef('schrauben', 'sv52', [60.2667, 53.952, null, 33.5176]);
  pruef('schrauben', 'sv53', [1.25, null, 61.2, 55.08]);
  pruef('schrauben', 'sv54', [5, 2, null, null, null]);
  it('Tabellenwerte', () => {
    expect(LE_88.map((x) => x.k)).toEqual([1.5, 1.2, 1.6]);
    expect([nennlaenge(16), nennlaenge(33), nennlaenge(70.1)]).toEqual([16, 35, 80]);
    expect([8, 10, 12, 16].map((d) => MUTTER[d].m)).toEqual([7.5, 9.3, 12, 16.4]);
    expect(GEW.filter((g) => g.fein).map((g) => g.As)).toEqual([61.2, 39.2, 88.1, 167, 272]);
  });
  it('sv52: mit MoS₂ liegt die Kraft immer über R_e · A_s', () => {
    for (const d of [8, 10, 12, 16, 20, 24] as const) for (const kl of ['8.8', '10.9'] as const) {
      const z = TB232[d][kl];
      expect((z.MA[1] * z.FV[0]) / z.MA[0], `M${d} ${kl}`).toBeGreaterThan(1.02 * re(kl) * AS[d]);
    }
  });
});
describe('Welle-Nabe', () => {
  pruef('welle-nabe', 'wn51', [10, 5, 31, 39.3, 0.3]);
  pruef('welle-nabe', 'wn52', [140.056, 8003.2, 88.925, 2.6427]);
  pruef('welle-nabe', 'wn53', [8400, 1, 5.1709, 5, 392.70]);
  pruef('welle-nabe', 'wn54', [null, 50, 5.5, null]);
});
describe('Pressverband', () => {
  pruef('pressverband', 'pv47', [46, 133, 87, 133, 41]);
  pruef('pressverband', 'pv48', [14, 53, null, 195.378]);
  pruef('pressverband', 'pv49', [23.8, 71.4, 35.7, -5.7, 70.420]);
  pruef('pressverband', 'pv50', [0.5, 11.9048, null, 120]);
  pruef('pressverband', 'pv51', [6, 2, 6, 84.883]);
  it('H8/u8: Grenze gehört zur unteren Zeile, Übermass immer vorhanden', () => {
    expect([hu(40).es, hu(65).ei, hu(80).es, hu(100).ei]).toEqual([99, 87, 148, 124]);
    for (const z of H8U8) expect(z.ei).toBeGreaterThan(z.ES);
  });
  it('pv50: Netzpunkt 0,5 mm stimmt mit α_l auf 0,5 %', () => { for (const r of RINGE) expect(Math.abs((r.a * 1e-6 * r.d * r.dt) / 0.5 - 1)).toBeLessThan(0.005); });
});
describe('Kegel', () => {
  pruef('kegel', 'kg37', [43, 6.5, 165, 2.8624]);
  pruef('kegel', 'kg38', [null, 10, 29.2, 24.2]);
  pruef('kegel', 'kg39', [3, 19.922, 81, 19.7591]);
  pruef('kegel', 'kg40', [2.5, null, 0.25, 0.125, 1]);
  it('Morsekegel: gerechneter kleiner ⌀ liegt nahe bei d_3 (TB S. 254)', () => {
    [6.4, 9.4, 14.6, 19.8, 25.9, 37.6, 53.9].forEach((d3, n) => expect(Math.abs(MORSE_D1[n] - MORSE_L1[n] / morseX(n) - d3)).toBeLessThan(0.1));
  });
});
describe('Fügen', () => {
  pruef('fuegen', 'fg56', [4.2426, 18, 36, 565.2, null]);
  pruef('fuegen', 'fg57', [215, 2.6, 516, 6.24, 93.6]);
  pruef('fuegen', 'fg58', [20, 11.5, null, 50]);
  pruef('fuegen', 'fg59', [4241.15, 1884.956, 2.25, 10, 4.4444]);
  it('MAG-Richtwerte (TB S. 402)', () => expect(Object.values(MAG).map((z) => [z.g, z.t, z.q])).toEqual([[90, 1.4, 10], [140, 2.1, 10], [215, 2.6, 15], [300, 3.5, 15], [390, 4.6, 15], [545, 6.4, 15]]));
});
