import { expect, it } from 'vitest';
import { Anlage } from '../src/faecher/steuerung/schaltung/sim';
import { leitung, type PlanDef } from '../src/faecher/steuerung/schaltung/plan';
import * as F from '../src/faecher/steuerung/elektropneumatik/fehler';
const A = (d: PlanDef) => { const a = new Anlage(d.teile, d.fest!.map(leitung)); return { a, l: a.laufe() }; };
const on = (a: Anlage) => [...a.z.last].join();
it('Verhalten', () => {
  let { a, l } = A(F.haltFalsch('reihe')); a.schritt({ druecke: ['–SF1'] }); expect(on(a)).toBe('');
  ({ a } = A(F.haltFalsch('aus'))); a.schritt({ druecke: ['–SF1'] }); expect(on(a)).toBe('–KF1,–MB1'); a.schritt({ los: ['–SF1'] }); expect(on(a)).toBe('');
  ({ a } = A(F.ausFalsch('draht'))); a.schritt({ druecke: ['–SF1'] }); a.schritt({ los: ['–SF1'] }); expect(on(a)).toBe('–KF1,–MB1'); a.schritt({ tippe: ['–SF2'] }); expect(on(a)).toBe('');
  ({ a } = A(F.drahtOffen())); a.schritt({ druecke: ['–SF1'] }); a.schritt({ los: ['–SF1'] }); a.schritt({ druecke: ['–SF2'] }); expect(on(a)).toBe('–KF1,–MB1');
  ({ a } = A(F.ausFalsch('setz'))); a.schritt({ druecke: ['–SF1'] }); a.schritt({ druecke: ['–SF2'] }); expect(on(a)).toBe('–KF1,–MB1'); a.schritt({ los: ['–SF1'] }); expect(on(a)).toBe('');
  ({ a } = A(F.magazinFalsch('bg'))); a.schritt({ druecke: ['–SF1'] }); expect(on(a)).toBe(''); expect(a.z.zyl.get('–MM1')).toBe(0);
  ({ a, l } = A(F.magazinFalsch('mb'))); expect(l.weg.get('–MM1')).toEqual([0, 1]); expect(on(a)).toBe('–MB1');
  ({ a } = A(F.impulsFalsch('tausch'))); a.schritt({ druecke: ['–SF1'] }); expect(on(a)).toBe('–MB2'); expect(a.z.zyl.get('–MM1')).toBe(0);
  ({ a } = A(F.impulsFalsch('beide'))); l = a.schritt({ druecke: ['–SF1'] }); expect(l.weg.get('–MM1')).toEqual([0, 1]); expect(on(a)).toBe('–MB1,–MB2');
  for (const v of ['null', 'bruecke'] as const) { ({ a, l } = A(F.kurzFalsch(v))); expect(l.stoerung).toBeUndefined(); expect(a.schritt({ druecke: ['–SF1'] }).stoerung).toContain('Kurzschluss'); }
});
import { AUFGABEN } from '../src/faecher/steuerung/elektropneumatik/fehler';
import { pruefeSchaltplan } from '../src/core/schaltplan';
it('gleicher Fehler nochmals gebaut faellt auf', () => {
  const t = (id: string, p: any, l: string[], w: Record<string, string> = {}) => { const a: any = AUFGABEN.find((x) => x.id === id)!.asks(p).find((x: any) => x.kind === 'schaltplan'); const u = pruefeSchaltplan(l.map(leitung), w, a); console.log(id, u.ok, u.msg); expect(u.ok).toBe(false); };
  t('ep39', { v: 'reihe' }, ['–SF1.u > KF1a.o', 'KF1a.u > –SF2.o', 'KF1b.o > +', 'KF1b.u > –MB1.o']);
  t('ep39', { v: 'aus' }, ['–SF1.u > –SF2.o', 'KF1a.o > –SF2.o', 'KF1a.u > –KF1.o', 'KF1b.o > +', 'KF1b.u > –MB1.o']);
  t('ep41', { v: 'setz' }, ['–SF1.u > –KF1.o', 'KF1a.o > +', 'KF1a.u > –SF2.o', '–SF2.u > –KF1.o'], { '–SF2': 'o' });
  t('ep42', { v: 'tausch' }, ['–SF1.u > –BG1.o', '–BG1.u > –MB2.o', '–BG2.o > +', '–BG2.u > –MB1.o']);
  t('ep42', { v: 'beide' }, ['–SF1.u > –MB1.o', '–BG2.o > +', '–BG2.u > –MB2.o']);
  t('ep43', { v: 'null', R: .2 }, ['KF1a.o > –SF1.u', 'KF1a.u > -', 'KF1b.o > +', 'KF1b.u > –MB1.o', '–PF1.o > –MB1.o', '–PF1.u > -']);
});
