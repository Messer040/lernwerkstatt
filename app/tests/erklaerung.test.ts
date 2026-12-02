// Jede Aufgabe hat eine Bild-Erklärung wie im alten Trainer: Schritte mit Bild, Lesehilfe, Alltag, Test-Merksatz.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { erklaerungBox } from '../src/core/ui/erklaerung';
import type { Erklaerung } from '../src/core/types';

for (const fach of FAECHER) {
  for (const kap of fach.kapitel) {
    describe(`Bild-Erklärung ${fach.title} › ${kap.title}`, () => {
      it('Kapiteltexte vollständig', () => {
        expect(kap.erkl, kap.id).toBeTruthy();
        expect(kap.erkl.lesen.length).toBeGreaterThan(0);
        expect(kap.erkl.alltag.length).toBeGreaterThan(10);
        expect(kap.erkl.test.length).toBeGreaterThan(10);
      });
      for (const t of kap.aufgaben) {
        it(`${t.id} hat eine Bild-Erklärung`, () => {
          expect(t.erklaerung, t.id).toBeTypeOf('function');
          for (let n = 0; n < 5; n++) {
            const p = t.gen();
            const e = t.erklaerung!(p) as Erklaerung;
            expect(e.schritte.length, `${t.id}: Schritte`).toBeGreaterThanOrEqual(2);
            for (const s of e.schritte) {
              expect(s.cap.trim().length, `${t.id}: Schritttext`).toBeGreaterThan(3);
              if (s.bild) expect(s.bild().tagName.toLowerCase()).toBe('svg');
            }
            if (t.draw) expect(e.schritte.some((s) => s.bild), `${t.id}: Bild im Stepper`).toBe(true);
            expect(e.lesen.length && e.alltag && e.test, `${t.id}: Kästchen`).toBeTruthy();
            const box = erklaerungBox(e as Erklaerung);
            expect(box.textContent).toContain('Für den Test');
          }
        });
      }
    });
  }
}
