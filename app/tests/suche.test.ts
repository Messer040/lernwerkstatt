import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { norm, suche, sucheSeite } from '../src/core/ui/suche';

describe('Suche über alle Aufgaben', () => {
  it('findet Zahnrad-Aufgaben und Einträge', () => {
    const T = suche(FAECHER, 'Zahnrad');
    expect(T.length).toBeGreaterThan(5);
    expect(T.some((t) => t.href.startsWith('#/maschinen/'))).toBe(true);
  });
  it('alle Wörter müssen passen, Titel zuerst', () => {
    const T = suche(FAECHER, 'messschraube ablesen');
    expect(T[0].titel).toMatch(/Messschraube/i);
    expect(suche(FAECHER, 'messschraube xyzqq')).toEqual([]);
  });
  it('ß und ss gleich, Umlaute gefaltet, HTML weg', () => {
    expect(norm('Grösse <b>Maß</b>')).toBe('grosse mass');
    expect(suche(FAECHER, 'zahnrad übersetzung').length).toBeGreaterThan(10);
    expect(suche(FAECHER, 'Passung').length).toBeGreaterThan(3);
  });
  it('jeder Treffer zeigt auf eine echte Aufgabe', () => {
    for (const t of suche(FAECHER, 'kraft', 200)) {
      if (t.art !== 'aufgabe') continue;
      const [, fa, ka, , id] = t.href.split('/');
      const kap = FAECHER.find((f) => f.id === fa)?.kapitel.find((k) => k.id === ka);
      expect(kap?.aufgaben.some((a) => a.id === id), t.href).toBe(true);
    }
  });
  it('kurze Eingabe gibt nichts', () => {
    expect(suche(FAECHER, 'a')).toEqual([]);
  });
  it('Seite lässt sich bauen', () => {
    const s = sucheSeite(FAECHER, 'Lager');
    expect(s.querySelector('input')?.value).toBe('Lager');
  });
});
