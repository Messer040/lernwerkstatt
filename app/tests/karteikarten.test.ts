// Jedes Kapitel hat Karteikarten: alle Formeln und mindestens zwei Fachwörter. Die Seite baut sich ohne Fehler auf.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { karteikarten } from '../src/core/karteikarten';
import { karteikartenSeite } from '../src/core/ui/karteikarten';

for (const f of FAECHER) {
  describe(`Karteikarten ${f.title}`, () => {
    for (const k of f.kapitel) {
      it(`${k.id}: Formeln und Fachwörter`, () => {
        const c = karteikarten(f, k);
        expect(c.filter((x) => x.art === 'formel').length).toBeGreaterThanOrEqual(k.formeln.length);
        expect(k.begriffe?.length ?? 0, `${k.id}: Fachwörter`).toBeGreaterThanOrEqual(2);
        for (const x of c) expect(x.vorne.length && x.hinten.length, `${k.id}/${x.id}`).toBeTruthy();
        const s = karteikartenSeite(f, k);
        expect(s.querySelector('.kk-karte')).toBeTruthy();
        (s.querySelector('.kk-karte') as HTMLButtonElement).click();
        expect(s.querySelector('.kk-hinten')).toBeTruthy();
      });
    }
  });
}
