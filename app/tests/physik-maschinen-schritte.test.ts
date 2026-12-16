// Einfache Maschinen: eigene Bild-Erklärung mit Prinzipbildern für alle Aufgaben m1 bis m42.
import { describe, expect, it } from 'vitest';
import { AUFGABEN } from '../src/faecher/physik/einfache-maschinen/aufgaben';
import { MIT_PRINZIP, mitPrinzip } from '../src/faecher/physik/einfache-maschinen/schritte';

describe('Einfache Maschinen: Bild-Erklärung', () => {
  it('jede ID im Plan gibt es, und m1 bis m42 sind alle dabei', () => {
    const ids = AUFGABEN.map((t) => t.id);
    for (const id of MIT_PRINZIP) expect(ids).toContain(id);
    expect(MIT_PRINZIP.length).toBe(42);
  });
  it('mehr Schritte als der Lösungsweg allein, Strangzahl stimmt mit der Aufgabe', () => {
    for (const t of mitPrinzip(AUFGABEN)) {
      if (!MIT_PRINZIP.includes(t.id)) continue;
      const p = t.gen(), e = t.erklaerung!(p) as { schritte: { cap: string }[] };
      expect(e.schritte.length, t.id).toBeGreaterThan(t.loesung(p).length + 1);
      if (t.id === 'm3') expect(e.schritte[1].cap).toContain(`n = ${(p as { n: number }).n}`);
    }
  });
});
