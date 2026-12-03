import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { PRUEFUNG_N, pruefungSeite, waehlePruefung } from '../src/core/ui/pruefung';
import { aufgabenKarte } from '../src/core/ui/aufgabe';

describe('Prüfungssimulation', () => {
  for (const f of FAECHER.filter((x) => x.kapitel.length > 1)) {
    it(`${f.title}: jedes Kapitel kommt vor, keine Doppel`, () => {
      const w = waehlePruefung(f.kapitel);
      expect(w.length).toBe(Math.min(PRUEFUNG_N, f.kapitel.reduce((s, k) => s + k.aufgaben.length, 0)));
      expect(new Set(w.map((o) => o.t)).size).toBe(w.length);
      if (f.kapitel.length <= PRUEFUNG_N) for (const k of f.kapitel) expect(w.some((o) => o.k === k), k.id).toBe(true);
    });
  }
  it('Auswahl einzelner Kapitel', () => {
    const f = FAECHER.find((x) => x.id === 'elektro')!;
    const s = pruefungSeite(f, ['reihe', 'parallel']);
    expect(s.querySelectorAll('.aufgabe, article').length).toBeGreaterThan(0);
    expect(s.querySelectorAll('.chip.aktiv').length).toBe(2);
  });
  it('ohne Tipps: Tipp-Knopf versteckt', () => {
    const t = FAECHER[0].kapitel[0].aufgaben[0];
    const k = aufgabenKarte(t, { test: true, ohneTipps: true });
    const tipp = [...k.querySelectorAll('button')].find((b) => b.textContent?.startsWith('Tipp'));
    expect(tipp?.hidden).toBe(true);
  });
});
