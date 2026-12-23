// Paket Kunststoffteil/Blechteil/Kaufteil: Rechenwege an den Zeichnungen im Normen-Auszug 2022, S. 557, 564–567, prüfen.
import { describe, expect, it } from 'vitest';
import { buegelLaenge, kanten, LAGER, type RFehler } from '../src/faecher/zeichnung/musterzeichnungen/kunststoff-bilder';
import { buchsenLaenge, h13, KUNSTSTOFF_TASKS, rolleStellen, spiel, teilung } from '../src/faecher/zeichnung/musterzeichnungen/kunststoff';
import { SCHRITTE } from '../src/faecher/zeichnung/musterzeichnungen/erklaerung';

const T = (id: string) => KUNSTSTOFF_TASKS.find((t) => t.id === id)!;
const num = (id: string, p: unknown) => T(id).asks(p).filter((a) => !('kind' in a) || a.kind === 'num' || !a.kind).map((a) => (a as { v: number }).v);

describe('Musterzeichnungen: Kunststoff, Blech, Einkaufsteil', () => {
  it('Hebel S. 564: gestreckte Länge 222,5 mit k = 0,33 (21 / 162 / 51, s = 3, R = 3)', () => {
    const l = buegelLaenge({ a: 21, b: 162, c: 51, s: 3, R: 3, k: 0.33 });
    expect(l.g).toEqual([15, 150, 45]);
    expect(l.gerade).toBe(210);
    expect(l.L).toBeCloseTo(222.5, 1);
  });
  it('Rippe im Hebel S. 564/565: Zapfen 10,2 im Schlitz 10,6, je +0,1/0: Spiel 0,3 bis 0,5', () => {
    expect(spiel({ z: 10, dz: 0.2, ds: 0.6, tz: 0.1, ts: 0.1 })).toEqual({ min: 0.3, max: 0.5 });
  });
  it('Träger S. 557: Gesamthöhe 37 + 22,5 / 2 = 48,25', () => {
    expect(num('mzk5', { H: 37, D: 22.5, d: 17.5, o: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]] })[0]).toBe(48.25);
  });
  it('Ballengriff S. 566: 54,5 + 14,5 = 69, Gewinde 45 − 15 = 30', () => {
    expect(num('mzk13', { r: 14.5, lm: 54.5, lg: 45, ls: 15, o: [0, 1, 2].map(() => [0, 1, 2, 3, 4]) })).toEqual([69, 30]);
  });
  it('Scheibe S. 567: ⌀10,5 H13 höchstens 10,77; 10 µm Schicht machen die Bohrung 0,02 kleiner', () => {
    expect(h13(8.4)).toBe(0.22);
    expect(num('mzk14', { D: 90, d: 10.5, n: 10, o: [0, 1, 2].map(() => [0, 1, 2, 3, 4]) })).toEqual([10.77, 0.02]);
  });
  it('Formschräge TP (NA S. 156): D = d + 2 · tan α · L', () => {
    expect(teilung({ h: 40, B: 60, al: 1 })).toBeCloseTo(40 + 2 * 0.017455 * 30, 3);
  });
  it('Führungsrolle: Buchse geht vom Lager bis zum Halter, Lager 6201 = 12 × 32 × 10', () => {
    expect(LAGER).toEqual({ d: 12, D: 32, B: 10 });
    for (const b of [30, 36]) for (const t of [8, 10]) for (const a of [2, 4]) expect(t + LAGER.B + buchsenLaenge({ b, t, a })).toBe(b + a);
  });
  it('Profile unterscheiden sich in der Zahl der Kanten', () => {
    expect(['T', 'I', 'III', 'voll'].map((p) => kanten(p as 'T', 14).length)).toEqual([3, 4, 6, 2]);
  });
  it('Fehlerbild: genau 3 Fehler, mindestens doppelt so viele richtige Stellen', () => {
    const s = rolleStellen(['halter', 'kappe', 'kugel'] as RFehler[]);
    expect(s.filter((x) => x.fehler).length).toBe(3);
    expect(s.filter((x) => !x.fehler).length).toBeGreaterThanOrEqual(6);
  });
  it('jede Aufgabe hat eigene Schritte', () => {
    for (const t of KUNSTSTOFF_TASKS) expect(SCHRITTE[t.id], t.id).toBeTypeOf('function');
  });
});
