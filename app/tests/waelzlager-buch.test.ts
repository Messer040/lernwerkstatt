import { describe, expect, it } from 'vitest';
import { PROFILE, passt } from '../src/faecher/maschinen/lagerarten/aufgaben-buch';
import { TABELLE } from '../src/faecher/maschinen/lagerarten/sinnbild';

describe('Wälzlager S. 280', () => {
  it('jedes Anforderungsprofil passt auf genau ein Lager', () => {
    for (const p of PROFILE) expect(passt(p.e).map((z) => z.id)).toEqual([p.id]);
  });
  it('Tabelle: 12 Zeilen, Stufen 0–4', () => {
    expect(TABELLE.length).toBe(12);
    for (const z of TABELLE) for (const v of z.e) expect(v >= 0 && v <= 4).toBe(true);
  });
});
