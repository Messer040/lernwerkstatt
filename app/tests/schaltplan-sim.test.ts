// Simulation der Schaltpläne: typische Fehler müssen auffallen, gleichwertige Lösungen müssen gelten.
import { describe, expect, it } from 'vitest';
import type { Leitung } from '../src/core/types';
import { pruefeSchaltplan } from '../src/core/schaltplan';
import { eingesetzt, leitung, schaltplan, type PlanDef } from '../src/faecher/steuerung/schaltung/plan';
import { probelauf } from '../src/faecher/steuerung/schaltung/sim';
import { direkt, zweiStellen } from '../src/faecher/steuerung/pneumatik-baukasten/einstieg';
import { selbsthaltung } from '../src/faecher/steuerung/elektropneumatik/einstieg';

const L = (...x: string[]): Leitung[] => x.map(leitung);
const lauf = (d: PlanDef, l: Leitung[], w: Record<string, string> = {}) => probelauf(eingesetzt(d, w), [...L(...(d.fest ?? [])), ...l], d.faelle);

describe('Schaltplan: Pneumatik', () => {
  it('Reihenfolge und Richtung der Leitungen sind egal', () => {
    expect(pruefeSchaltplan(L('–MM1.A > –SJ1.2', '–SJ1.1 > P'), {}, schaltplan(direkt)).ok).toBe(true);
  });
  it('2 und 4 vertauscht: Zylinder steht in Ruhe aussen', () => {
    const d = zweiStellen(false), l = L('–SJ1.2 > –KH1.l', '–SJ2.2 > –KH1.r', '–KH1.a > –QM1.L', '–QM1.2 > –MM1.A', '–QM1.4 > –MM1.B');
    const r = lauf(d, l, { '–KH1': 'oder' });
    expect(r.ok).toBe(false);
    expect(pruefeSchaltplan(l, { '–KH1': 'oder' }, schaltplan(d)).ok).toBe(false);
  });
  it('Eingänge der Verknüpfung getauscht gilt', () => {
    const u = pruefeSchaltplan(L('–SJ2.2 > –KH1.l', '–SJ1.2 > –KH1.r', '–KH1.a > –QM1.L', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'), { '–KH1': 'und' }, schaltplan(zweiStellen(true)));
    expect(u.ok).toBe(true);
    expect(u.msg).toContain('anders als die Musterlösung');
  });
  it('Zwei Ventile ohne Wechselventil zusammengeschlossen: Luft entweicht', () => {
    const r = lauf(zweiStellen(false), L('–SJ1.2 > –SJ2.2', '–SJ1.2 > –QM1.L', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'), { '–KH1': 'oder' });
    expect(r.ok).toBe(false);
    expect(r.zeilen.map((z) => z.text).join()).toContain('Luftverlust');
  });
  it('Stangenseite nicht angeschlossen: Zylinder kommt nicht zurück', () => {
    expect(lauf(zweiStellen(true), L('–SJ1.2 > –KH1.l', '–SJ2.2 > –KH1.r', '–KH1.a > –QM1.L', '–QM1.4 > –MM1.A'), { '–KH1': 'und' }).ok).toBe(false);
  });
});

describe('Schaltplan: Elektrik', () => {
  const soll = schaltplan(selbsthaltung).soll;
  it('Musterlösung fährt aus und zurück', () => expect(lauf(selbsthaltung, soll).ok).toBe(true));
  it('ohne Haltekontakt: fällt beim Loslassen ab', () => {
    const r = lauf(selbsthaltung, soll.filter((l) => !l.includes('KF1a.u')));
    expect(r.ok).toBe(false);
    expect(r.zeilen[0].text).toMatch(/–SF1 kurz gedrückt/);
  });
  it('Magnet direkt an 24 V: Kurzschluss gibt es nicht, aber der Zylinder bleibt aussen', () => expect(lauf(selbsthaltung, [...soll, leitung('–MB1.o > +')]).ok).toBe(false));
  it('24 V auf 0 V wird als Kurzschluss gemeldet', () => expect(lauf(selbsthaltung, [...soll, leitung('+ > -')]).zeilen[0].text).toContain('Kurzschluss'));
  it('Öffner überbrückt: Zylinder bleibt draussen', () => expect(lauf(selbsthaltung, [...soll, leitung('–BG2.o > –BG2.u')]).ok).toBe(false));
  it('Haltekontakt mit eigener Zuleitung über –SF1 oben gilt', () => {
    const l = L('–SF1.u > –BG2.o', '–BG2.u > –KF1.o', 'KF1a.o > –SF1.o', 'KF1a.u > –BG2.o', 'KF1b.o > KF1a.o', 'KF1b.u > –MB1.o');
    expect(pruefeSchaltplan(l, {}, schaltplan(selbsthaltung)).ok).toBe(true);
  });
});
