// Physik Druck: Niveau-Check N9 (21.12.2026). Aufgaben nach Arbeitsbuch Physik 2018, S. 61 und 117, mit Buchwerten
// beim ersten Aufruf (erst). «Lösungsbuch» = Resultat steht so im Lösungsbuch (dort π = 3,14, darum kleine Abweichungen).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'druck')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const wert = (id: string, i: number) => (t(id).asks(probeWerte(t(id)))[i] as { v: number }).v;

describe('Arbeitsbuch Physik S. 61: Bremse und Kupplung', () => {
  it('dr29 61/11 Bremsanlage (Lösungsbuch): F_K = 756 N, p = 1,227 MPa, F_B = 1180 N', () => {
    expect(wert('dr29', 0)).toBeCloseTo(756, 6);
    expect(wert('dr29', 1)).toBeCloseTo(12.28, 1);
    expect(wert('dr29', 2) / 1180).toBeCloseTo(1, 2);
  });
  it('dr30 61/7 Bremszylinder (Lösungsbuch): F_2 = 361,6 N, F_1 = 88,2 N', () => {
    expect(wert('dr30', 0) / 361.6).toBeCloseTo(1, 2);
    expect(wert('dr30', 1) / 88.2).toBeCloseTo(1, 2);
  });
  it('dr31 61/9 Kupplung mit Druckwandler (Lösungsbuch): F_2 = 82 N, p_2 = 0,181 MPa, p_1 = 1,631 MPa', () => {
    expect(wert('dr31', 0)).toBeCloseTo(82, 6);
    expect(wert('dr31', 1)).toBeCloseTo(1.81, 2);
    expect(wert('dr31', 2) / 16.31).toBeCloseTo(1, 2);
  });
});

describe('Arbeitsbuch Physik S. 117: Allgemeine Gasgleichung', () => {
  it('dr32 117/1 (Lösungsbuch): 2,73 dm³ und 1,63 dm³', () => {
    expect(wert('dr32', 0)).toBeCloseTo(2.73, 2);
    expect(wert('dr32', 1)).toBeCloseTo(1.63, 2);
  });
  it('dr34 117/5 (Lösungsbuch): V_2 = 6,49 dm³', () => expect(wert('dr34', 1)).toBeCloseTo(6.49, 2));
  it('dr35 117/6 mit g = 9,81 (gerechnet): p_abs1 = 2,47 bar, V_2 = 5,12 cm³ (Buch mit g = 10: 2,5 bar)', () => {
    expect(wert('dr35', 1)).toBeCloseTo(2.4715, 3);
    expect(wert('dr35', 2)).toBeCloseTo(5.119, 2);
  });
  it('dr33 umgekehrt (gerechnet): 150 → 180 bar bei 15 °C gibt 345,2 K = 72,2 °C', () => {
    expect(wert('dr33', 0)).toBeCloseTo(345.24, 1);
    expect(wert('dr33', 1)).toBeCloseTo(72.24, 1);
  });
  it('dr36 Fehler finden (gerechnet): p_e2 = 2 · 10 : 4 · 353 : 293 − 1 = 5,02 bar, Fehler in Zeile 2 (°C)', () => {
    expect(wert('dr36', 1)).toBeCloseTo(5.0239, 3);
    expect((t('dr36').asks(probeWerte(t('dr36')))[0] as { a: number }).a).toBe(1);
  });
});
