import { describe, expect, it } from 'vitest';
import { erst, ohneErst, probeWerte } from '../src/core/erst';
import { findeKapitel } from '../src/faecher';

describe('erst: Buchwerte beim ersten Aufruf', () => {
  it('Vorschau verbraucht die Buchwerte nicht', () => {
    const g = erst({ u: 48 }, () => ({ u: 1 }));
    expect(probeWerte({ gen: g })).toEqual({ u: 48 });
    expect(probeWerte({ gen: g })).toEqual({ u: 48 });
    expect(g()).toEqual({ u: 48 });
    expect(g()).toEqual({ u: 1 });
  });
  it('ohneErst liefert Zufallswerte und verbraucht die Buchwerte nicht', () => {
    const g = erst({ u: 48 }, () => ({ u: 1 }));
    expect(ohneErst(() => g())).toEqual({ u: 1 });
    expect(ohneErst(() => probeWerte({ gen: g }))).toEqual({ u: 1 });
    expect(() => ohneErst(() => { throw new Error('x'); })).toThrow('x');
    expect(g()).toEqual({ u: 48 });
  });
  it('Relais re8 zeigt nach der Vorschau noch die Buchwerte', () => {
    const t = findeKapitel('elektro', 'relais')?.aufgaben.find((a) => a.id === 're8');
    expect(t).toBeDefined();
    const vorher = JSON.stringify(probeWerte(t!));
    expect(JSON.stringify(t!.gen())).toBe(vorher);
  });
});
