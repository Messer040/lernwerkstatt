import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { WISSEN_BILDER } from '../src/faecher/wissen-bilder';

describe('Wissen: Bilder', () => {
  const alle = FAECHER.flatMap((f) => (f.wissen ?? []).filter((w) => w.bild).map((w) => ({ f: f.id, id: w.id, bild: w.bild! })));
  it('es gibt Einträge mit Bild', () => expect(alle.length).toBeGreaterThan(10));
  it.each(alle)('$f/$id: Bild «$bild» ist gezeichnet', ({ bild }) => {
    const fn = WISSEN_BILDER[bild];
    expect(fn, `Bild «${bild}» fehlt in faecher/wissen-bilder.ts`).toBeTypeOf('function');
    expect(fn().tagName.toLowerCase()).toBe('svg');
  });
});
