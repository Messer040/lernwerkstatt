import { describe, expect, it } from 'vitest';
import { BEGRIFFE } from '../src/faecher/begriffe';
import { FAECHER } from '../src/faecher';

describe('Karteikarten-Bilder', () => {
  it('alle Bilder lassen sich zeichnen', () => {
    const alle = [...Object.values(BEGRIFFE).flat(), ...FAECHER.flatMap((f) => f.kapitel.flatMap((k) => k.begriffe ?? []))];
    for (const b of alle) if (b.bild) {
      const s = b.bild();
      expect(s.tagName, b.wort).toBe('svg');
      expect(s.outerHTML, b.wort).not.toMatch(/NaN|undefined/);
    }
  });
});
