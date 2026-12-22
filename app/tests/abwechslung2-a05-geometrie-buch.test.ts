// Mathe Geometrie, Abwechslung Runde 2 (22.12.2026): erster Wertesatz jeder Aufgabe, unabhängig mit Python nachgerechnet.
// Tabellenwerte: am Seitenbild des Tabellenbuchs Metall gelesen (S. 124, 159, 163, 253, 254, 387).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { PLAN33, V387, r33 } from '../src/faecher/mathe/laengen/abwechslung';
import { L159, TAFEL } from '../src/faecher/mathe/flaechen/abwechslung';
import { BLECH163, RUND163, VIERKANT163 } from '../src/faecher/mathe/volumen/abwechslung';
import { PF253 } from '../src/faecher/mathe/pythagoras/abwechslung';
import { MK254 } from '../src/faecher/mathe/winkelfunktionen/abwechslung';

const KAP: Record<string, string> = { lg: 'laengen', fl: 'flaechen', vo: 'volumen', py: 'pythagoras', wf: 'winkelfunktionen' };
const kap = (id: string) => FAECHER.find((f) => f.id === 'mathe')!.kapitel.find((k) => k.id === KAP[id.slice(0, 2)])!;
const t = (id: string): Task => kap(id).aufgaben.find((x) => x.id === id)!;
/** Zahlen als Wert, Auswahlfragen als Text der richtigen Antwort. */
const SOLL: Record<string, (number | string)[]> = {
  lg30: [60, 188.4956, 418.4956],
  lg31: [45, 5, 210],
  lg32: [5.2, 154.6, 6],
  lg33: [12, 11.516, 2, 4.3333],
  lg34: [25, 316, 24.8186, 52.1504],
  fl32: [225, 171.6815, 143.4668],
  fl33: [180, 230, 'etwa ein Viertel der Löcher'],
  fl34: [4.8, 4.75, 1.0417, 'die innere Ecke ausgerundet ist'],
  fl35: [32, 140.2743, 29.8628],
  fl36: [40, 12.5664, '9-mal so gross'],
  vo36: [115, 114.7624, 2.7, 309.8584],
  vo37: [5.55, 4.91, 31.4, 41.5832],
  vo38: [2.7, 2.43, 175.1416, 19.6666],
  vo39: ['weiter, die Kurve steigt steiler', 10, 252.3133, 356.8248],
  py29: [85.44, 68.352, 109.4166, 'genau 90°'],
  py30: [70, 35.7071, 85.7071],
  py31: [12, 5, 0.9212, 4.0788],
  py32: [1000, 1077.033, 'passt nur schräg im Raum', 320.1562],
  wf29: [234, -47.0228, -64.7214, 5],
  wf30: [25, 28.2843, 23.2843],
  wf31: [23.825, 1.438, 1.2552, 19.8085],
  wf32: [1.8199, 36.3603, 5.3209, 12.5252],
  wf33: [864.402, 82.2842, 1050],
};

describe('Abwechslung 2 Geometrie', () => {
  for (const [id, soll] of Object.entries(SOLL)) {
    it(`${id}: erster Wertesatz`, () => {
      const asks = t(id).asks(probeWerte(t(id))) as { v?: number; opts?: string[]; a?: number }[];
      expect(asks.length).toBe(soll.length);
      soll.forEach((s, i) => {
        if (typeof s === 'string') expect(asks[i].opts![asks[i].a!]).toBe(s);
        else expect(asks[i].v!, `${id} ${i}`).toBeCloseTo(s, 3);
      });
    });
  }
  it('wf29: In Zeile 5 (φ = 18°) sind X und Y vertauscht gezeigt', () => {
    const p = probeWerte(t('wf29')), z = t('wf29').text(p);
    expect(z).toContain('<td>5</td><td>24,72</td><td>76,08</td>'); // richtig: X = 76,08, Y = 24,72
  });
  it('lg33: Jeder Schnittplan passt mit 3 mm Schnittbreite in 6 m, und eine Stange weniger reicht nicht', () => {
    PLAN33.forEach((q, i) => {
      const je = q.t.reduce((a, x) => a + x[2] * (x[1] + 3), 0);
      expect(je).toBeLessThanOrEqual(6000);
      for (const s of [2, 2.5, 3]) expect(r33({ i, s }).st).toBe(q.n);
    });
  });
  it('fl35: Alle Teile haben auf 2000 × 1000 Platz', () => {
    for (const q of TAFEL) {
      expect(q.n1 * q.l1).toBeLessThanOrEqual(2000);
      expect(q.np * q.c + q.nd * q.d).toBeLessThanOrEqual(2000);
      expect(q.h1 + Math.max(q.c, q.d)).toBeLessThanOrEqual(1000);
    }
  });
  it('Tabellenwerte sind in sich stimmig (Gegenrechnung)', () => {
    for (const [d, m] of RUND163) expect((Math.PI * d * d * 7.85) / 4000 / m).toBeCloseTo(1, 2);
    for (const [a, m] of VIERKANT163) expect((a * a * 7.85) / 1000 / m).toBeCloseTo(1, 2);
    for (const [s, m] of BLECH163) expect((s * 7.85) / m).toBeCloseTo(1, 2);
    // Ausrundung r_1 ≈ t und r_2 ≈ t/2 bringen nur wenig: Tabellenwert 0 bis 2 % grösser als zwei Rechtecke
    for (const [a, w, S] of L159) { const x = (S * 100) / (a * w + (a - w) * w); expect(x).toBeGreaterThan(1); expect(x).toBeLessThan(1.02); }
    // Kegel: Verjüngung laut Tabelle 1 : 20,047 / 20,020 / 19,922 / 19,254 / 19,002
    const V: Record<number, number> = { 1: 20.047, 2: 20.02, 3: 19.922, 4: 19.254, 5: 19.002 };
    for (const [mk, , w] of MK254) expect(1 / (2 * Math.tan((w * Math.PI) / 180))).toBeCloseTo(V[mk], 1);
    // Ausgleichswert: v = 2 (r + s) − π/2 · (r + s/2 · k), k = 0,65 + 0,5 · lg(r/s), TB S. 387
    for (const [r, s, v] of V387) { const k = Math.min(1, 0.65 + 0.5 * Math.log10(r / s)); expect(Math.abs(2 * (r + s) - (Math.PI / 2) * (r + (s / 2) * k) - v)).toBeLessThan(0.2); }
    expect(PF253.map((x) => x.join('/'))).toEqual(['40/12/5', '20/6/3.5', '25/8/4', '35/10/5', '48/14/5.5', '55/16/6', '60/18/7', '70/20/7.5', '80/22/9']);
  });
});
