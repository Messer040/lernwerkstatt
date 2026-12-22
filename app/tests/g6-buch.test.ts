// GPS-Paket G6 «Richtung und Ort mit Bezugssystem»: Namen und Angaben gegen die Bücher, Rechnungen gegen Handwerte.
// Nur Seiten und Zahlen, kein Buchtext.
import { describe, expect, it } from 'vitest';
import { SYMBOLE, zeileText } from '../src/core/gps';
import { findeKapitel } from '../src/faecher';
import { aufLaenge, einfacherLauf, gesamtLauf, neigungsAbweichung, versatz, zulWinkelfehler } from '../src/faecher/zeichnung/gps-richtung-ort/rechnen';

const kap = findeKapitel('zeichnung', 'richtungort')!;
const aufgabe = (id: string) => kap.aufgaben.find((t) => t.id === id)!;

describe('G6: Namen nach Normen-Auszug S. 127', () => {
  it('Neigungswinkel, Einfacher Lauf, Gesamtlauf; Ausnahme Zylindrizität (Elias)', () => {
    expect(SYMBOLE.neigung.n).toBe('Neigungswinkel');
    expect(SYMBOLE.lauf.n).toBe('Einfacher Lauf');
    expect(SYMBOLE.gesamtlauf.n).toBe('Gesamtlauf');
    expect(SYMBOLE.zylinderform.n).toBe('Zylindrizität');
  });
});

describe('G6: Indikatoren wie im Buch', () => {
  const zeilen = (id: string, p: unknown) => aufgabe(id).asks(p).filter((a) => a.kind === 'rahmen').map((a) => zeileText((a as { soll: Parameters<typeof zeileText>[0][] }).soll[0]));
  const o = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];
  it('NA S. 140: Achse zu Achse mit ⌀, Achse zu Ebene ohne ⌀', () => {
    expect(zeilen('ro1', { t1: 30, t2: 10, LM: 160, dh: 18, o })).toEqual(['Parallelität | ⌀0,03 | A', 'Parallelität | 0,01 | B']);
  });
  it('Guide S. 82: Fläche rechtwinklig zu A und B', () => {
    expect(zeilen('ro2', { b: 80, w: 2, t: 5, o })).toEqual(['Rechtwinkligkeit | 0,05 | A | B']);
  });
  it('Guide S. 85: schräge Achse 60°, Zone ⌀0,05 zu A und B', () => {
    expect(zeilen('ro4', { f: 'ohneD', w: 60, d: 10, t: '0,05', o })).toEqual(['Neigungswinkel | ⌀0,05 | A | B']);
  });
  it('NA S. 137: gemeinsamer Bezug A-B in einem Feld', () => {
    expect(zeilen('ro8', { v: 2, t: '0,02', r: [0, 1, 2, 3], o })).toEqual(['Einfacher Lauf | 0,02 | A-B']);
  });
});

describe('G6: Rechnen', () => {
  it('Winkelfehler: 1° auf 100 mm = 1,746 mm, 1′ auf 100 mm = 0,029 mm', () => {
    expect(neigungsAbweichung(100, 1)).toBeCloseTo(1.7455, 4);
    expect(neigungsAbweichung(100, 1 / 60)).toBeCloseTo(0.0291, 4);
    expect(neigungsAbweichung(60, zulWinkelfehler(0.05, 60))).toBeCloseTo(0.05, 9);
  });
  it('Messlänge: 0,03 auf 160 mm → 0,015 auf 80 mm', () => expect(aufLaenge(0.03, 80, 160)).toBeCloseTo(0.015, 9));
  it('Fachkunde S. 66: Versatz = halber Ausschlag', () => {
    const v = versatz([0.015, 0.02, -0.015, -0.02]);
    expect(v.e).toBeCloseTo(0.025, 9);
    // Drehung in 0,1°-Schritten: Ausschlag = 2 · e
    const w = Array.from({ length: 3600 }, (_, i) => v.ex * Math.cos((i * Math.PI) / 1800) + v.ey * Math.sin((i * Math.PI) / 1800));
    expect(Math.max(...w) - Math.min(...w)).toBeCloseTo(2 * v.e, 6);
  });
  it('Einfacher Lauf: schlechteste Stelle, Gesamtlauf: alle Werte', () => {
    const w = [[0, 1, 0, -1], [2, 3, 2, 2], [4, 5, 4, 4]];
    expect(einfacherLauf(w)).toBe(2);
    expect(gesamtLauf(w)).toBe(6);
  });
});
