// Abwechslung Runde 2 (22.12.2026), Fach Elektro: Leistung, Messen/Quelle, Relais, Sicherheit, Grundgrössen.
// Sollwerte des ersten Aufrufs unabhängig (Python) gerechnet. Tabellenwerte im Seitenbild des Tabellenbuchs Metall 2022 abgelesen.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { zeile53, PRUEF } from '../src/faecher/elektro/leistung/abwechslung';
import { ABLAUF, spiele } from '../src/faecher/elektro/relais/abwechslung';
import { zone, ZONEN } from '../src/faecher/elektro/sicherheit/bilder-abwechslung';
import { QUER } from '../src/faecher/elektro/sicherheit/abwechslung';

const alle = FAECHER.find((f) => f.id === 'elektro')!.kapitel.flatMap((k) => k.aufgaben);
/** Zahlenwerte (ohne Auswahlfragen) des ersten Aufrufs */
const werte = (id: string) => { const t: Task = alle.find((x) => x.id === id)!; return t.asks(probeWerte(t)).filter((a) => 'v' in a).map((a) => (a as { v: number }).v); };
const SOLL: Record<string, number[]> = {
  el51: [0.85, 2.71493, 1.81928, 537.389],
  el52: [52.4, 31.2977, 4.4, 271.04],
  el53: [1.73371, 1.5445, 0.890864],
  el54: [0.94, 32.4, 4872.96, 64.4571],
  el55: [0.25, 920, 96, 2.5],
  wsq23: [300, 7, 10.8],
  wsq24: [8.18182, 0.0179, 228.542],
  wsq25: [1.1, 5],
  wsq26: [8, 100, 6, 25],
  re21: [5, 20],
  re23: [0.0039, 582.96, 41.1692, 25.6502],
  re24: [6.95652, 64.8649, 0.6],
  re25: [33.3333, 8, 16.6667, 960],
  si31: [100],
  si32: [2300, 100, 100, 230],
  si33: [21.6506, 25, 4],
  si34: [3, 60],
  g51: [1.93996, 0.19635, 0.0952275],
  g52: [2, 95, 3.15789, 15],
  g53: [0.028, 234.637, 8.064, 3.80112],
};

describe('Abwechslung Runde 2: Elektro', () => {
  for (const [id, soll] of Object.entries(SOLL)) {
    it(id, () => {
      const ist = werte(id);
      expect(ist).toHaveLength(soll.length);
      soll.forEach((s, i) => expect(ist[i] / s, `${id}[${i}] = ${ist[i]}`).toBeCloseTo(1, 4));
    });
  }
  it('Prüfstand: Nennbetrieb gibt die Leistung auf dem Schild, η bleibt unter 1 und steigt mit der Last', () => {
    for (const m of PRUEF) {
      const e = m.z.map((z) => zeile53(z));
      expect(e[3].P2 / m.P).toBeCloseTo(1, 1);
      e.forEach((x) => expect(x.eta).toBeLessThan(0.95));
      expect(e[0].eta).toBe(Math.min(...e.map((x) => x.eta)));
    }
  });
  it('Relais: Ablauf von Hand durchgespielt', () => {
    const an = ABLAUF.map((a) => spiele(a).map((x) => (x.weg === 'aus' ? '0' : x.weg === 'S2' ? 'S' : 'K')).join(''));
    expect(an).toEqual(['0SKS0SK', '0000SK0', 'S000SKK']);
  });
  it('Tabellenbuch S. 465: Zonen im Diagramm abgelesen', () => {
    const z = (I: number, t: number) => ZONEN[zone(I, t)];
    expect([z(0.2, 1000), z(5, 1000), z(20, 200), z(50, 500), z(50, 50), z(100, 200)]).toEqual(['AC-1', 'AC-2', 'AC-2', 'AC-3', 'AC-2', 'AC-3']);
    expect([z(200, 100), z(500, 200), z(100, 1000), z(200, 1000), z(5000, 100)]).toEqual(['AC-3', 'AC-4.1', 'AC-4.2', 'AC-4.3', 'AC-4']);
  });
  it('Tabellenbuch S. 465: Querschnitte, Stichproben', () => {
    expect(QUER[25].B2).toEqual([4, 4]);
    expect(QUER[35].C).toEqual([4, 6]);
    expect(QUER[50].B2).toEqual([10, 16]);
    expect(QUER[16].B1).toEqual([1.5, 2.5]);
  });
});
