// Abwechslung Runde 2, Paket a09: erste Werte unabhängig nachgerechnet (Python), Tabellenwerte aus dem Seitenbild des Tabellenbuchs.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import { BAU, REIHE61, w61, w62, PROBEN } from '../src/faecher/werkstoff/pruefung/abwechslung';
import { w53, ZUGK } from '../src/faecher/werkstoff/kunststoffe/abwechslung';
import { D52, tau } from '../src/faecher/werkstoff/festigkeit/abwechslung';

// b25 usw. gibt es auch in anderen Fächern, darum nur diese Kapitel
const KAP = ['festigkeit', 'beanspruchung', 'werkstoffpruefung', 'grundlagen', 'ne-metalle', 'kunststoffe'];
const alle = FAECHER.find((f) => f.kapitel.some((k) => k.id === 'werkstoffpruefung'))!.kapitel.filter((k) => KAP.includes(k.id)).flatMap((k) => k.aufgaben);
/** Aufgabe → [Index der Teilfrage, Sollwert, erlaubte Abweichung] */
const SOLL: Record<string, [number, number, number][]> = {
  // Festigkeit
  f51: [[0, 235, 0], [1, 225, 0], [3, 153.107, 0.01], [4, 47.124, 0.01]], // TB S. 139, S235
  f52: [[0, 48.89, 0.01], [2, 212.06, 0.01]],
  f53: [[1, 93.6, 0.01], [2, 320.51, 0.01], [3, 8.006, 0.001]], // wirklich 30 × 8
  f54: [[0, 355, 0], [1, 106.103, 0.001], [2, 165.667, 0.001], [3, 187.367, 0.01]], // TB S. 42 (0,7 · R_e), S. 139
  // Beanspruchung
  b26: [[2, 37.5, 1e-6], [3, 7.5, 1e-6]],
  b27: [[1, 120, 0], [2, 60, 1e-6], [3, 1500, 1e-6], [4, 77.778, 0.001]],
  b28: [[0, 235, 0], [1, 78.333, 0.001], [2, 295, 0], [3, 208.235, 0.001], [4, 2.6583, 0.001]], // E295, TB S. 48 und 139
  b29: [[0, 3.5, 0], [1, 3.0, 0], [2, 2.6, 0], [4, 66.667, 0.001]], // TB S. 49
  // Werkstoffprüfung
  wp61: [[0, 244.46, 0.01], [1, 420.17, 0.01], [2, 28, 1e-6]],
  wp62: [[0, 1200, 0], [1, 83.333, 0.001], [2, 10.3006, 0.001], [3, 10, 0], [4, 50, 0]], // TB S. 142, 205
  wp63: [[0, 1839, 0], [2, 1.03, 1e-6], [3, 215.12, 0.01]], // TB S. 207
  wp64: [[0, 98.175, 0.001], [1, 269.93, 0.1], [2, 189.458, 0.001], [3, 180, 0]], // W = 98,17 mm³ wie TB S. 206
  wp65: [[0, 294.3, 0.01], [1, 136.24, 0.01], [2, 58.86, 0.01], [3, 8, 0], [4, 80, 0]],
  // Grundlagen
  wg55: [[1, 7.125, 0.001], [2, 4.5, 0]],
  wg56: [[0, 419.5, 0], [2, 10.1, 0.001], [3, 151.5, 0.001]],
  wg57: [[0, 23.8, 1e-9], [1, 11.9, 1e-9], [2, 1.7136, 1e-4], [3, 0.8568, 1e-4]],
  wg59: [[2, 3.789, 0.01], [3, 1.137, 0.01]],
  // NE-Metalle
  nm46: [[0, 255, 0], [1, 830, 0], [2, 17.3085, 0.001], [3, 508.235, 0.01]], // TB S. 180, 185
  nm47: [[0, 0.714286, 1e-5], [1, 2.142857, 1e-5], [2, 600, 0], [3, 2.43, 1e-6]],
  nm48: [[0, 240, 0], [1, 350, 0], [3, 50.265, 0.001]], // TB S. 188, ⌀20 nur R460
  nm49: [[0, 8, 0], [1, 51.163, 0.001], [2, 310, 0], [3, 2, 0]],
  // Kunststoffe
  ks52: [[1, 65, 0], [2, 780, 1e-6]],
  ks53: [[0, 30, 0.01], [1, 8, 0.01]], // PP, TB S. 197
  ks54: [[0, 1.2, 0], [2, 28.8, 1e-6], [3, 91, 0]],
  ks55: [[0, 55, 0], [1, 14.1, 1e-6], [2, 12.8182, 0.001], [3, 43.4536, 0.001], [4, 61.505, 0.01]],
};
describe('Abwechslung a09', () => {
  for (const [id, w] of Object.entries(SOLL)) it(id, () => {
    const t = alle.find((x) => x.id === id)!, a = t.asks(probeWerte(t)) as { v?: number }[];
    for (const [i, v, d] of w) expect(Math.abs(a[i].v! - v), `${id} Teilfrage ${i + 1}: ${a[i].v}`).toBeLessThanOrEqual(d);
  });
  it('wp61: bei jeder Messreihe passt genau eine Stahlsorte', () => {
    REIHE61.forEach((r, v) => { const w = w61(v); expect(BAU.filter((b) => w.Rm >= b[1] && w.Rm <= b[2] && w.Re >= b[3] && w.A >= b[4])).toEqual([BAU[r.i]]); });
  });
  it('wp62: grösste Probe, die sicher bricht', () => {
    for (const i of [0, 1, 2]) for (const F of [50, 100]) {
      const w = w62({ i, F }), kraft = (d: number) => (w.Rm * Math.PI * d * d) / 4000, naechste = PROBEN[PROBEN.indexOf(w.pr) + 1];
      expect(kraft(w.pr[0])).toBeLessThanOrEqual(F);
      if (naechste) expect(kraft(naechste[0])).toBeGreaterThan(F);
    }
  });
  it('ks53: Messwerte treffen die Tabellenwerte (Rundung auf 10 N und 0,01 mm)', () => {
    [0, 1, 2].forEach((v) => { const w = w53(v); expect(w.sS).toBeCloseTo(ZUGK[v][1], 0); expect(w.eS).toBeCloseTo(ZUGK[v][2], 1); });
  });
  it('f52: Kennlinie nach TB S. 44 (d = 32 mm, 420 N·m → 65,3 N/mm²)', () => { expect(tau(420, 32)).toBeCloseTo(65.3, 1); expect(D52).toHaveLength(4); });
});
