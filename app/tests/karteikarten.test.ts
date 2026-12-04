// Jedes Kapitel hat Karteikarten: alle Formeln und mindestens zwei Fachwörter. Die Seite baut sich ohne Fehler auf.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { karteikarten } from '../src/core/karteikarten';
import { karteikartenSeite } from '../src/core/ui/karteikarten';

// Neue Karten: jede Fachwort-Karte mit Frage; die Antwort steht nicht in der Frage
for (const f of FAECHER) for (const k of f.kapitel) for (const b of k.begriffe ?? []) if (b.frage) {
  it(`${k.id}: «${b.wort}» verrät sich nicht`, () => expect(b.frage!.toLowerCase().includes(b.wort.toLowerCase())).toBe(false));
}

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
        // Abfragen mit 4 Antworten: Antwort wählen zeigt Urteil und Rückseite
        const q = [...s.querySelectorAll('button.chip')].find((b) => b.textContent?.startsWith('Abfragen')) as HTMLButtonElement;
        q.click();
        const opt = s.querySelector('.kk-opt') as HTMLButtonElement;
        expect(opt, `${k.id}: Antworten`).toBeTruthy();
        expect(s.querySelectorAll('.kk-opt').length).toBeGreaterThanOrEqual(2);
        opt.click();
        expect(s.querySelector('.kk-urteil')).toBeTruthy();
        expect(s.querySelector('.kk-hinten')).toBeTruthy();
      });
    }
  });
}
