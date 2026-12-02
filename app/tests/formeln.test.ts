// Jede Rechenaufgabe zeigt im Lösungsweg (und damit in der Bild-Erklärung) eine Formel ohne Zahlen.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { FORMELN } from '../src/faecher/formeln';
import { istFormel, ohneHtml } from '../src/core/formel';

describe('Formel ohne Zahlen', () => {
  it('Schlüssel in formeln.ts gibt es', () => {
    for (const [key, map] of Object.entries(FORMELN)) {
      const [fa, ka] = key.split('/');
      const kap = FAECHER.find((f) => f.id === fa)?.kapitel.find((k) => k.id === ka);
      expect(kap, key).toBeTruthy();
      for (const id of Object.keys(map)) expect(kap!.aufgaben.some((t) => t.id === id), `${key}/${id}`).toBe(true);
    }
  });
  for (const fa of FAECHER) for (const k of fa.kapitel) for (const t of k.aufgaben) {
    const leer = FORMELN[`${fa.id}/${k.id}`]?.[t.id]?.length === 0;
    if (leer) continue;
    it(`${fa.id}/${k.id}/${t.id}`, () => {
      const p = t.gen();
      const asks = t.asks(p) as { kind?: string }[];
      if (!asks.some((a) => !a.kind || a.kind === 'num')) return;
      const L = t.loesung(p);
      const ok = L.some((z) => istFormel(z) || ohneHtml(z).startsWith('Formel ohne Zahlen:'));
      expect(ok, `${t.id}: ${ohneHtml(L[0] ?? '')}`).toBe(true);
      const e = t.erklaerung!(p);
      expect(e.schritte.some((s) => ohneHtml(s.cap).startsWith('Formel ohne Zahlen:') || istFormel(s.cap)), `${t.id} Erklärung`).toBe(true);
    });
  }
});
