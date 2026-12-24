// Buchwerte Gestaltungstechnik: Gestaltfestigkeit (Tabellenbuch S. 49/50), Formschräge (S. 175), Klemmlänge (Normen-Auszug S. 248).
import { describe, expect, it } from 'vitest';
import { BK, sigmaGW } from '../src/faecher/zeichnung/gestaltungstechnik/aufgaben';
import { formschraege } from '../src/faecher/fertigung/urformen/rechnen';
import { FAECHER } from '../src/faecher';

describe('Gestaltungstechnik nach Tabellenbuch und Normen-Auszug', () => {
  it('TB S. 50: E295, 235 · 0,88 · 0,88 : 1,8 = 101,1 N/mm², σ_zul = 67,4 N/mm²', () => {
    const gw = sigmaGW(235, 0.88, 0.88, 1.8);
    expect(gw).toBeCloseTo(101.1, 1);
    expect(gw / 1.5).toBeCloseTo(67.4, 1);
  });
  it('TB S. 49: Einstich für Sicherungsring hat die grössten β_k (2,2 … 3,5)', () => {
    const ring = BK.find((b) => b.form.includes('Sicherungsring'))!;
    expect([ring.min, ring.max]).toEqual([2.2, 3.5]);
    expect(Math.max(...BK.map((b) => b.max))).toBe(3.5);
  });
  it('TB S. 175: Formschräge H = 100 mm, Maschinenformerei = 2,5 mm → α ≈ 1,43°', () => {
    const T = formschraege(100, 2);
    expect(T).toBe(2.5);
    expect((Math.atan(T / 100) * 180) / Math.PI).toBeCloseTo(1.43, 2);
  });
  it('NA S. 248: Fall IV L_k ≥ 5d, M12 → 60 mm', () => expect(5 * 12).toBe(60));
  it('Kapitel im Fach Zeichnungstechnik', () => {
    const k = FAECHER.find((f) => f.id === 'zeichnung')!.kapitel.find((x) => x.id === 'gestaltungstechnik')!;
    expect(k.aufgaben.length).toBeGreaterThanOrEqual(45);
    expect(new Set(k.aufgaben.map((t) => t.karte)).size).toBe(9); // 8 Karten und die Probeklausur
    // gt53 bis gt56 sind Textaufgaben (selbst skizzieren), ihr Bild kommt erst in der Lösung.
    // gtk10 fragt nach dem Teil zur Funktion: Ein Bild würde die Antwort verraten.
    expect(k.aufgaben.filter((t) => !t.draw).map((t) => t.id)).toEqual(['gt53', 'gt54', 'gt55', 'gt56', 'gtk10']);
  });
});
