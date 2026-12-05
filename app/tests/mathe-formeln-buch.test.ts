// Mathe › Formeln umstellen, Grössen, Einheiten (Paket P1, 05.12.2026).
// 1. Die 10 Gleichungen aus dem QN «Gleichungen» und Buchbeispiele aus dem Rechenbuch Metall S. 24–34 nachrechnen.
// 2. Jede Formel und jede Umstellung mit Zufallswerten prüfen: Weg, Auswahltext (linear) und falsche Umstellungen.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import { ohneHtml } from '../src/core/formel';
import type { NumAsk, Task } from '../src/core/types';
import { linear } from '../src/faecher/mathe/formelsatz';
import { auswerten, einsetzen, zeichenIn } from '../src/faecher/mathe/term';
import { FORMELN_UM, formVon } from '../src/faecher/mathe/formeln/daten';
import { _test as G } from '../src/faecher/mathe/formeln/gleichungen';
import { LEA, gegeben, wert, type PU } from '../src/faecher/mathe/formeln/umstellen';

const kap = FAECHER.find((f) => f.id === 'mathe')!.kapitel.find((k) => k.id === 'formeln')!;
const aufgabe = (id: string): Task => kap.aufgaben.find((t) => t.id === id)!;
/** Lösungen beim ersten Aufruf (Buch- oder Prüfungswerte), ohne den ersten Aufruf zu verbrauchen. */
const erste = (id: string) => (aufgabe(id).asks(probeWerte(aufgabe(id))) as NumAsk[]).map((a) => a.v);
const nah = (a: number, b: number, rel = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + 1e-12;

describe('QN Gleichungen (alle 10 Aufgaben der Prüfung)', () => {
  it('Nr. 1 und 2: 34 + x = 69, 45 − x = 12', () => expect(erste('fu1')).toEqual([35, 33]));
  it('Nr. 3 und 5: 4x + (6 − x) = 21, 5x = 49 − (6x + 16)', () => expect(erste('fu2')).toEqual([5, 3]));
  it('Nr. 4 und 6: 26 − x = 36 − 3x, 85 − 5x = 6x + 79', () => {
    const [a, b] = erste('fu3');
    expect(a).toBe(5);
    expect(nah(b, 6 / 11)).toBe(true);
  });
  it('Nr. 7 und 9: 3x/4 = 9, (12x − 16)/5 = 4', () => expect(erste('fu4')).toEqual([12, 3]));
  it('Nr. 8: −9 = 1/x ergibt −1/9 (Vorzeichen)', () => expect(nah(erste('fu5')[0], -1 / 9)).toBe(true));
  it('Nr. 10: 3x/4 = −x/4 + 3', () => expect(erste('fu6')[0]).toBe(3));
});

describe('Buchbeispiele Rechenbuch Metall nachgerechnet', () => {
  const pu = (f: string, nach: string, w: Record<string, number>): PU => ({ f, nach, w, o: [0, 1, 2, 3] });
  it('S. 24: P = 220 N · 0,5 m : 12 s = 9,17 W (Buch 9,16: abgeschnitten), umgestellt t = F · s : P', () => {
    expect(auswerten('[F · s|t]', { F: 220, s: 0.5, t: 12 })).toBeCloseTo(9.1667, 4);
    expect(wert(pu('leistung', 't', { F: 220, s: 0.5, P: 9.17 }))).toBeCloseTo(12, 1);
  });
  it('S. 24: M = 9550 · 25 kW : 710/min = 336,27 N · m', () => expect(erste('fu28')[0]).toBeCloseTo(336.27, 2));
  it('S. 25: 12 kN = 12 000 N, 2355 g = 2,355 kg', () => expect(erste('fu17')).toEqual([12000, 2.355]));
  it('S. 26: Formplatte 415 mm² + 1,455 cm² − 78,5 mm² = 482 mm²', () => expect(erste('fu24')[0]).toBeCloseTo(482, 6));
  it('S. 26: Umlenkhebel F_2 = 215 N · 95 mm : 120 mm = 170,2 N', () => {
    expect(wert(pu('hebel', 'F_2', { F_1: 215, l_1: 95, l_2: 120 }))).toBeCloseTo(170.21, 2);
    expect(erste('fu25')[1]).toBeCloseTo(170.21, 2);
  });
  it('S. 27: Gabelstapler 15 kN, 480 mm, 0,3 min → 400 W', () => expect(erste('fu26')).toEqual([7200, 400]));
  it('S. 28 Nr. 2b: 137 000 mg = 137 g', () => {
    const t = aufgabe('fu19'), p = probeWerte(t);
    expect(ohneHtml(t.text(p))).toMatch(/137.000 mg/);
    expect(erste('fu19')[1]).toBe(137);
  });
  it('S. 28 Nr. 4 und 5a: 1356 mm = 53,39 inch, 1,557 inch = 39,55 mm', () => {
    const [a, b] = erste('fu21');
    expect(a).toBeCloseTo(53.39, 2);
    expect(b).toBeCloseTo(39.55, 2);
  });
  it('S. 28 Nr. 11: 6365 N bei 110 m/min → 11,67 kW', () => expect(erste('fu27')[1]).toBeCloseTo(11.67, 2));
  it('S. 31 Nr. 1: U = 125 mm → d = 39,79 mm', () => expect(erste('fu10')[1]).toBeCloseTo(39.79, 2));
  it('S. 31 Nr. 2: A = 56,74 cm² → d = 8,50 cm', () => expect(erste('fu13')[1]).toBeCloseTo(8.4996, 4));
  it('S. 31 Nr. 4: f_z = 72 mm/min : (45/min · 8) = 0,2 mm', () => expect(wert(pu('vorschub', 'f_z', { v_f: 72, n: 45, z: 8 }))).toBeCloseTo(0.2, 9));
  it('S. 31 Nr. 5: n_2 = 440/min · 32 : 80 = 176/min', () => expect(wert(pu('zahnrad', 'n_2', { n_1: 440, z_1: 32, z_2: 80 }))).toBeCloseTo(176, 9));
  it('S. 31 Nr. 6: d_2 = 20 mm · √(4000 N : 150 N) = 103,28 mm', () => expect(wert(pu('presse', 'd_2', { F_1: 150, F_2: 4000, d_1: 20 }))).toBeCloseTo(103.28, 2));
  it('S. 32: Riemenfallhammer W = 250 kg · (6 m/s)² : 2 = 4500 N · m, umgekehrt v = 6 m/s', () => {
    expect(auswerten('[m · v²|2]', { m: 250, v: 6 })).toBe(4500);
    expect(wert(pu('energie', 'v', { W: 4500, m: 250 }))).toBeCloseTo(6, 9);
  });
  it('S. 33: Trapez (200 + 150) : 2 · 120 = 21 000 mm² = 210 cm²', () => expect(erste('fu30')[1]).toBe(210));
  it('S. 34 Nr. 5: Sicherungsblech U = 188,81 mm, S = 188,8 mm²', () => {
    const [U, S] = erste('fu29');
    expect(U).toBeCloseTo(188.81, 2);
    expect(S).toBeCloseTo(188.81, 2);
  });
});

describe('Formeln umstellen: jede Umstellung stimmt', () => {
  for (const def of FORMELN_UM) {
    it(`${def.id}: Grundform, Weg, Auswahltext und falsche Umstellungen`, () => {
      for (let n = 0; n < 200; n++) {
        const w = def.werte();
        expect(Object.keys(w).sort(), `${def.id}: Werte`).toEqual(Object.keys(def.g).sort());
        for (const v of Object.values(w)) expect(Number.isFinite(v) && v > 0, `${def.id}: ${JSON.stringify(w)}`).toBe(true);
        expect(nah(auswerten(def.l, w), auswerten(def.r, w)), `${def.id}: Grundform`).toBe(true);
        for (const u of def.um) {
          const form = formVon(u);
          // umgestellte Form gibt den ursprünglichen Wert
          expect(nah(auswerten(form, w), w[u.nach], 1e-9), `${def.id} nach ${u.nach}`).toBe(true);
          expect(zeichenIn(form)).not.toContain(u.nach);
          // jede Zeile des Wegs stimmt
          u.weg.forEach((z, i) => expect(nah(auswerten(z.l, w), auswerten(z.r, w), 1e-9), `${def.id} nach ${u.nach}, Zeile ${i + 1}`).toBe(true));
          expect(u.weg[u.weg.length - 1].l).toBe(u.nach);
          // Auswahltext (eine Zeile) rechnet dasselbe wie die Form mit Bruchstrich
          expect(nah(auswerten(linear(form), w), auswerten(form, w), 1e-9), `${def.id}: linear «${linear(form)}»`).toBe(true);
          expect(u.falsch.length).toBe(3);
          for (const f of u.falsch) {
            expect(nah(auswerten(linear(f.form), w), auswerten(f.form, w), 1e-9), `${def.id}: linear falsch «${linear(f.form)}»`).toBe(true);
            expect(linear(f.form)).not.toBe(linear(form));
          }
          // gerundete Werte: Einsetzen ergibt einen gültigen Text
          const geg = gegeben(def, u.nach, w);
          expect(einsetzen(form, geg, {}, {})).not.toMatch(/[A-Za-z]_|NaN/);
        }
      }
    });
  }
  it('falsche Umstellungen geben meistens einen anderen Wert (sonst wären sie keine Falle)', () => {
    for (const def of FORMELN_UM) for (const u of def.um) for (const f of u.falsch) {
      let gleich = 0;
      for (let n = 0; n < 100; n++) {
        const w = def.werte();
        if (nah(auswerten(f.form, w), w[u.nach], 0.015)) gleich++;
      }
      expect(gleich, `${def.id} nach ${u.nach}: ${f.form}`).toBeLessThan(20);
    }
  });
});

describe('Fehler finden: Die markierte Zeile ist die erste falsche', () => {
  it('fu16 (Lea stellt um)', () => {
    for (const e of LEA) {
      const def = FORMELN_UM.find((d) => d.id === e.f)!;
      for (let n = 0; n < 50; n++) {
        const w = def.werte();
        e.weg.forEach((z, i) => {
          const ok = nah(auswerten(z.l, w), auswerten(z.r, w), 1e-9);
          expect(ok, `${e.f} Zeile ${i + 1}`).toBe(i + 1 < e.zeile);
          if (i + 1 >= e.zeile) return;
        });
      }
    }
  });
  it('fu7 (Lea löst eine Gleichung)', () => {
    const t = aufgabe('fu7');
    for (let n = 0; n < 200; n++) {
      const p = t.gen();
      const x = G.fu7Richtig(p);
      const zeilen = G.fu7Lea(p);
      const fz = G.fu7FehlerZeile(p);
      zeilen.forEach((z, i) => {
        if (i + 1 > fz) return;
        const r = z.r.split(' ≈ ')[0];
        const ok = nah(auswerten(z.l, { x }), auswerten(r, { x }), 1e-9);
        expect(ok, `fu7 ${p.art} Zeile ${i + 1}: ${z.l} = ${r}`).toBe(i + 1 < fz);
      });
    }
  });
});

describe('Gleichungen: jede Zeile im Lösungsweg stimmt mit dem Resultat', () => {
  const pruefe = (zeilen: { l: string; r: string }[], x: number, wo: string) => {
    for (const z of zeilen) {
      const r = z.r.split(' ≈ ')[0];
      expect(nah(auswerten(z.l, { x }), auswerten(r, { x }), 1e-9), `${wo}: ${z.l} = ${r} mit x = ${x}`).toBe(true);
    }
  };
  it('fu1 bis fu6 und fu8 mit Zufallswerten', () => {
    for (let n = 0; n < 200; n++) {
      const p1 = aufgabe('fu1').gen(), a1 = erstAsks(aufgabe('fu1'), p1);
      pruefe(G.wegFu1a(p1), a1[0], 'fu1a'); pruefe(G.wegFu1b(p1), a1[1], 'fu1b');
      const p2 = aufgabe('fu2').gen(), a2 = erstAsks(aufgabe('fu2'), p2);
      pruefe(G.wegFu2a(p2), a2[0], 'fu2a'); pruefe(G.wegFu2b(p2), a2[1], 'fu2b');
      const p3 = aufgabe('fu3').gen(), a3 = erstAsks(aufgabe('fu3'), p3);
      pruefe(G.wegFu3a(p3), a3[0], 'fu3a'); pruefe(G.wegFu3b(p3), a3[1], 'fu3b');
      const p4 = aufgabe('fu4').gen(), a4 = erstAsks(aufgabe('fu4'), p4);
      pruefe(G.wegFu4a(p4), a4[0], 'fu4a'); pruefe(G.wegFu4b(p4), a4[1], 'fu4b');
      const p5 = aufgabe('fu5').gen(), a5 = erstAsks(aufgabe('fu5'), p5);
      pruefe(G.wegFu5a(p5), a5[0], 'fu5a'); pruefe(G.wegFu5b(p5), a5[1], 'fu5b');
      const p6 = aufgabe('fu6').gen(), a6 = erstAsks(aufgabe('fu6'), p6);
      pruefe(G.wegFu6a(p6), a6[0], 'fu6a'); pruefe(G.wegFu6b(p6), a6[1], 'fu6b');
      const p8 = aufgabe('fu8').gen();
      pruefe(G.wegFu8(p8), p8.x, 'fu8');
    }
  });
});
function erstAsks(t: Task, p: unknown) {
  return (t.asks(p) as NumAsk[]).map((a) => a.v);
}

describe('Formel ohne Zahlen', () => {
  // Gleichungen (fu1–fu8) und reine Umrechnungen haben keine Formel. Alle anderen Rechenaufgaben zeigen sie selbst.
  const ohne = new Set(['fu1', 'fu2', 'fu3', 'fu4', 'fu5', 'fu6', 'fu7', 'fu8', 'fu17', 'fu18', 'fu19', 'fu20', 'fu21', 'fu22', 'fu23']);
  for (const t of kap.aufgaben) if (!ohne.has(t.id)) {
    it(t.id, () => {
      for (let n = 0; n < 20; n++) {
        const p = t.gen();
        if (!t.asks(p).some((a) => !a.kind || a.kind === 'num')) return;
        expect(t.loesung(p).some((z) => ohneHtml(z).startsWith('Formel ohne Zahlen:')), t.id).toBe(true);
      }
    });
  }
});
