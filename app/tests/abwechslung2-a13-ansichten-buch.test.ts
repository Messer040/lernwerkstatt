// Zeichnung, Abwechslung Runde 2 (22.12.2026): Werte von Hand gerechnet bzw. im Seitenbild abgelesen (Tabellenbuch, Normen-Auszug).
// Dazu: Anzahl Kanten der Ansichten unabhängig aus dem 3D-Körper gezählt.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import { isChoice } from '../src/core/pruefen';
import type { ChoiceAsk, NumAsk, Task } from '../src/core/types';
import { ansicht } from '../src/faecher/zeichnung/ansichten/koerper';
import { gabel, klotz40, winkel39, type P37, type P39, type P40 } from '../src/faecher/zeichnung/ansichten/abwechslung';
import { R_MIN, S_BIS, sMax } from '../src/faecher/zeichnung/gestaltungstechnik/abwechslung';

const kapitel = FAECHER.find((f) => f.id === 'zeichnung')!.kapitel;
const T = (kap: string, id: string): Task => kapitel.find((k) => k.id === kap)!.aufgaben.find((t) => t.id === id)!;
/** Erste Werte: Zahlen als Zahl, Auswahl als Text der richtigen Antwort. */
const soll: [string, string, (number | string)[]][] = [
  ['ansichten', 'av37', ['in der Seitenansicht', 4, 2, 'als waagrechte Strichlinie']],
  ['ansichten', 'av38', [2, 3, 6, 'oben und unten gleich gerichtet', 'Eine Hälfte bleibt Ansicht, ohne Strichlinien']],
  ['ansichten', 'av39', [2, 'Vorderansicht und Draufsicht', 'Unnötige Wiederholungen soll man vermeiden']],
  ['ansichten', 'av40', ['Quader mit Sackloch von oben', 14, 'nichts, sie bleibt genau gleich', 'Vorderansicht als Vollschnitt']],
  ['gestaltungstechnik', 'gt53', [5, 4, 4, 'ein Werkzeug mit grösserem Radius']], // TB S. 386, r = 6
  ['gestaltungstechnik', 'gt54', ['im Fuss unter der Wand', 'Formschräge an den Wandflächen', 'runden, damit keine Risse entstehen', 85]], // 1 − 3600/24000
  ['gestaltungstechnik', 'gt55', [3.5, 117, 4, 85.5, 'den Übergangsradius vergrössern']], // TB S. 49; 114, 126, 117, 104
  ['gestaltungstechnik', 'gt56', [25, 2.8, 30.6, 'Schulter zu niedrig, Radius zu gross']], // TB S. 275
  ['konstruktionsmethodik', 'km45', [38 / 50, 35 / 50, 4]],
  ['konstruktionsmethodik', 'km46', [4, 72, 36, 30, 'Er ist eine Anforderung, keine Teilfunktion']],
  ['konstruktionsmethodik', 'km47', [0.7765, 0.75, 2, 'Lösung D', 60]],
  ['konstruktionsmethodik', 'km48', [3, 1.4715, 2, 'Entwurf C', 'in keine der beiden Listen']],
  ['werkstueckelemente', 'we45', ['Freistich ISO 18388-E 0,8 × 0,3', 2.5, 25.5, 34.4]], // NA 2022 S. 68 und 525 (Schreibweise), TB S. 93
  ['werkstueckelemente', 'we46', [0.5, 'Typ A, achsparallele Riefen', 3, 24.5]],
  ['werkstueckelemente', 'we47', [8.5, 6.5, 10.02, 'eine keilförmige Scheibe mit 8 %']], // TB S. 157
  ['werkstueckelemente', 'we48', [24, 27.713, 3, 'Die Ecken würden rund bleiben']], // TB S. 23: SW 24 → 27,71
  ['normbezeichnungen', 'nb28', [15, 27, 30, 'Zylinderschraube ISO 4762-M10×30-8.8']], // TB S. 220
  ['normbezeichnungen', 'nb29', [2, 16, 41.4, 'ISO 4017-M12×35-8.8']],
  ['normbezeichnungen', 'nb30', [10, 30, 30, 'Passfeder DIN 6885-A 10×8×40']], // TB S. 253
  ['zlesen', 'zl12', [47, 5, 30, 'Die Toleranzen addieren sich nicht']],
  ['zlesen', 'zl13', [30.015, 144.5, 1, 3]], // NA Tab. 106/1: k6 +15/+2; ISO 2768-m ± 0,5
  ['zlesen', 'zb6', [4, 122, 121, 'Die Schenkel werden zu lang']], // TB S. 387: 4,0 und 4,5
  ['stueckliste', 'sl17', [7, 4, 15, 'in der untersten Teilezeile']],
  ['stueckliste', 'sl18', [2.7, 2, 0.486, 11.135]], // 4,71 + 2 · 0,486 + 1,973 + 3,48
  ['stueckliste', 'sl19', [4, 12, 1, 'S235JR']],
];

describe('Abwechslung Runde 2, Zeichnung (a13)', () => {
  for (const [kap, id, werte] of soll) it(`${kap} ${id}: erste Werte`, () => {
    const t = T(kap, id), asks = t.asks(probeWerte(t));
    expect(asks.length).toBe(werte.length);
    asks.forEach((a, i) => {
      const w = werte[i];
      if (isChoice(a)) expect((a as ChoiceAsk).opts[(a as ChoiceAsk).a]).toBe(w);
      else expect(Math.abs((a as NumAsk).v / (w as number) - 1), `${id} ${i}`).toBeLessThan(0.0005);
    });
  });
  it('av37: Strichlinien vorn und Volllinien oben stimmen mit dem Körper', () => {
    const t = T('ansichten', 'av37');
    for (let n = 0; n < 40; n++) {
      const p = t.gen() as P37, k = gabel(p), a = t.asks(p) as NumAsk[];
      expect(ansicht(k, 'V').linien.filter((l) => l.art === 'verdeckt').length).toBe(a[1].v);
      const D = ansicht(k, 'D');
      expect(D.linien.filter((l) => l.art === 'sicht' && l.u1 === l.u2 && l.u1 > D.box.u0 && l.u1 < D.box.u1).length).toBe(a[2].v);
      expect(new Set(ansicht(k, 'SL').kreise.map((c) => `${c.u}|${c.v}|${c.r}`)).size).toBe(1); // beide Bohrungen decken sich
      expect(ansicht(k, 'SL').linien.some((l) => l.art === 'verdeckt' && l.v1 === l.v2 && l.v1 === p.h - p.t)).toBe(true);
    }
  });
  it('av39: Kreise nur in den Ansichten, die laut Tabelle die Form zeigen', () => {
    for (const [f, w] of [[1, 0], [0, 1], [1, 1]]) {
      const k = winkel39({ f, w, seed: [], o: [] } as P39);
      expect([ansicht(k, 'V').kreise.length, ansicht(k, 'D').kreise.length, ansicht(k, 'SL').kreise.length]).toEqual([0, 2 * f, w]);
    }
  });
  it('av40: Sackloch gibt vorn drei Strichlinien, die Draufsicht bleibt beim Durchbohren gleich', () => {
    const p = { b: 60, t: 50, h: 40, d: 22, tief: 26, o: [] } as P40;
    expect(ansicht(klotz40(p), 'V').linien.filter((l) => l.art === 'verdeckt').length).toBe(3);
    expect(JSON.stringify(ansicht(klotz40({ ...p, tief: 40 }), 'D'))).toBe(JSON.stringify(ansicht(klotz40(p), 'D')));
  });
  it('gt53: Tabelle S235/S355 (TB S. 386), Buchwerte rückwärts', () => {
    expect(S_BIS.length).toBe(R_MIN.S235.quer.length);
    expect([sMax(R_MIN.S235.quer, 10), sMax(R_MIN.S235.laengs, 10), sMax(R_MIN.S355.quer, 10)]).toEqual([7, 6, 6]);
  });
});
