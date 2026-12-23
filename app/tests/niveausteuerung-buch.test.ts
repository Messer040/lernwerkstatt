// Schaltschrank-Projekt: Werte aus dem Automatiker-Lehrgang nachrechnen und das eigene Schema gegen die Simulation prüfen.
import { describe, expect, it } from 'vitest';
import { DRAEHTE, EIN, LEER, SINKT, TB_B2_3, LG_QUER, TEILE, VERWEISE, VOLL, XG1, achsabstand, adern, an, laufen, laufzeit, liter, ref, schein, verweis } from '../src/faecher/steuerung/niveausteuerung/anlage';
import { STOERFAELLE } from '../src/faecher/steuerung/niveausteuerung/verdrahten';
import { EREIGNIS } from '../src/faecher/steuerung/niveausteuerung/lesen';
import { kleinster, spannungen, tiefe } from '../src/faecher/steuerung/niveausteuerung/bau';

describe('Lehrgang S. 98–113', () => {
  it('S. 100: Arbeitsplan ergibt 230 min', () => expect([10, 10, 20, 30, 10, 30, 70, 10, 20, 10, 10].reduce((a, b) => a + b)).toBe(230));
  it('S. 104/105: Klemmen und Zubehör stimmen mit der Stückliste', () => expect([3 + 3 + 4 + 11 + 8 + 5, 1, 2 + 1 + 1]).toEqual([34, 1, 4]));
  it('S. 108: 525 W bei 0,75 A ist unmöglich', () => { expect(schein(400, 0.75)).toBeCloseTo(519.6, 1); expect(schein(400, 0.75)).toBeLessThan(525); });
  it('S. 101: Achsmasse 405 und 315 (Kanal 40, Luft 25, Gerät 90 aus dem Bild gemessen)', () => expect(405 - 315).toBe(achsabstand(40, 25, 90)));
  it('S. 111 gegen Tabellenbuch S. 465 (B2, 3 Adern): Schrankwerte sind kleiner oder gleich', () => { for (const i of [10, 16, 20]) expect(LG_QUER[i]).toBeLessThanOrEqual(TB_B2_3[i]); });
});

describe('Eigene Anlage', () => {
  const s = (x: Parameters<typeof laufen>[0], d = {}) => { const a = laufen(x, d); return ['–KF1', '–KF2', '–QA1', '–PF1', '–PF2'].map((n) => (an(a, n) ? 1 : 0)).join(''); };
  it('Zweipunktsteuerung: füllen, leeren, warten', () => {
    expect(s([])).toBe('00001'); // –FC1 aus: Störungsleuchte
    expect(s(EIN)).toBe('10000');
    expect(s([...EIN, { druecke: ['–BL1'] }])).toBe('10000');
    expect(s(VOLL)).toBe('11110');
    expect(s(SINKT)).toBe('11110');
    expect(s(LEER)).toBe('10000');
  });
  it('Ereignisse nv4: Pumpe steht immer, Neustart nur nach Leerlauf von selbst', () => {
    for (const e of EREIGNIS) {
      const a = laufen([...VOLL, ...e.schritte]), b = laufen([...VOLL, ...e.schritte, ...e.nachher]);
      expect(an(a, '–QA1')).toBe(false); expect(an(a, '–PF2')).toBe(e.stoerung); expect(an(b, '–QA1')).toBe(e.selbst);
    }
  });
  it('Störfälle nv12 zeigen das Symptom, ohne Defekt nicht', () => {
    for (const f of STOERFAELLE) {
      expect(an(laufen(f.test.schritte, f.def), '–QA1') ? 1 : 0, f.ursache).toBe(f.test.pumpe);
      expect(an(laufen(f.test.schritte), '–QA1') ? 1 : 0, f.ursache).toBe(1 - f.test.pumpe);
      const t = TEILE.find((x) => 'id' in x.teil && x.teil.id === f.teil)!;
      expect(Math.floor(((t.teil as { x: number }).x - 8) / 156) + 1).toBe(f.spalte);
    }
  });
  it('Querverweise und Rückverweise passen', () => {
    expect(ref(verweis('–KF2', '23–24'))).toBe('/3.1');
    expect(VERWEISE.map(ref)).toEqual(['/2.1', '/2.2', '/2.3', '/2.4', '/3.1', '/3.2', '/3.3']);
    for (const t of TEILE.filter((x) => x.ref && x.ref !== '/1.2')) {
      const c = TEILE.find((x) => x.teil.t === 'last' && x.teil.n === (t.teil as { n: string }).n)!;
      expect(t.ref).toBe(`/${c.blatt}.${Math.floor(((c.teil as { x: number }).x - 8) / 156) + 1}`);
    }
  });
  it('Jede Klemme liegt auf einer Leitung', () => {
    for (const k of XG1.filter((x) => x.blatt)) expect(DRAEHTE.some((d) => d.blatt === k.blatt && d.weg.some((p, i) => { const q = d.weg[i - 1]; const zw = (a: number, b: number, z: number) => Math.min(a, b) <= z && z <= Math.max(a, b); return q && zw(p[0], q[0], k.x!) && zw(p[1], q[1], k.y!); })), String(k.nr)).toBe(true);
    expect([adern('+B1'), adern('+T1')]).toEqual([6, 3]);
  });
  it('Rechnungen', () => {
    expect(laufzeit(liter(800, 500, 300), 40, 10)).toBe(4);
    const p = { g: [['–TB1', 117]] as [string, number][], schiene: 7.5, luft: 20, tuer: 45 };
    expect(tiefe(p)).toBe(189.5); expect(kleinster(189.5)).toBe(210);
    expect(spannungen(1)).toEqual([24, 24, 0, 0]);
  });
});
