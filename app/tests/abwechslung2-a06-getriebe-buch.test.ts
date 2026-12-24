// Abwechslung Runde 2, Agent a06: Zahnräder, Übersetzung, Riemen, Getriebearten, Kupplungen.
// Sollwerte von Hand gerechnet (erster Wertesatz jeder Aufgabe). Tabellenwerte aus dem Tabellenbuch Metall, am Seitenbild geprüft.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { isChoice } from '../src/core/pruefen';
import { probeWerte } from '../src/core/erst';

const alle = FAECHER.find((x) => x.id === 'maschinen')!.kapitel.flatMap((k) => k.aufgaben);
const t = (id: string) => alle.find((a) => a.id === id)!;
/** Zahlen der Teilfragen; bei Auswahlfragen der Text der richtigen Antwort. */
const soll = (id: string) => t(id).asks(probeWerte(t(id))).map((a) => {
  if (isChoice(a)) return a.opts[a.a];
  return (a as { v: number }).v;
});

const WERTE: Record<string, (number | string)[]> = {
  // m = 48 : 16 = 3; a = 3 · 14 = 42; L = 42 + 48 = 90
  z53: ['Kopfkreis', 3, 42, 90],
  // m = 64,9 : 26 ≈ 2,5; a = 2,5 · 64 : 2 = 80; Rad C (z = 40)
  z54: [2.5, 'C', 1.6667],
  // 78,5 : 10 = 7,85; TB S. 267: 7,854 → m = 2,5; d_a = 2,5 · 22 = 55
  z55: [11, 7.85, 2.5, 55],
  // (80 − 40) : 20 = 2; (120 − 60) : 20 = 3; 85 : 3 − 2 = 26,3 → 26
  z56: [2, 3, 26, 'zwei Zahnkopfhöhen, also 2 · m'],
  // 3 · 3 = 9; 1400 : 9 = 155,6
  u55: [4, 9, 155.56, 'gegen den Drehsinn des Motors'],
  // 1448 : 362 = 4; Messung 2: 42 Nm > 40 Nm; 114 : 120 = 0,95; P_1 = 30 · 146,61 = 4398 W · 0,05 = 219,9 W
  u56: [4, 'Messung 2', 0.95, 219.9],
  // TB S. 345: 50 m/min; 50 000 : (π · 16) = 994,7; 2800 : 994,7 = 2,815; 18 · 2,815 = 50,7 → 51
  u57: [50, 994.7, 2.815, 51],
  u58: [12, 4, 48, 'im gleichen Drehsinn'],
  // 2943 N · 0,06 m = 176,6 Nm; : 4,5 = 39,24 Nm; : 0,3 m = 130,8 N; 2000 : 377 = 5,305 · 5 = 26,5
  u59: [176.58, 130.8, 'reicht zum Heben', 26.53],
  // 300 + 100 = 400; TB S. 265: 420 mm (84 Zähne); (420 − 100) : 2 = 160
  rk39: [400, 420, 84, 160],
  // 725; 716: 9 : 725 = 1,24 %; Messung 3: 710; 30 Nm · 74,35 = 2230 W
  rk40: [725, 1.241, 3, 2.23],
  rk41: [500, 150, 350, 'Abschnitt B', 28],
  // 960 · 250 : 100 = 2400
  rk42: ['oben', 'auf das untere Trum', 'grösser', 2400, 'im Uhrzeigersinn'],
  // 5,5 · 1,3 = 7,15; TB S. 264: SPZ, 63 mm; π · 0,14 · 1450 : 60 = 10,63
  rk43: [7.15, 'SPZ', 63, 10.63],
  // 1440 : 4 = 360; 90 − 36 = 54; 1440 · 36 : 54 = 960; 36 : 54 = 0,667; 54
  g60: [360, 54, 960, 0.6667, 54],
  // 2 · 25 = 50; 1400 : 50 = 28
  g61: ['die Achsen schneiden sich', 'die Achsen kreuzen sich', 50, 28],
  // TB S. 37: 0,65 und 0,97; 0,97³ = 0,9127; 10,23 Nm · 26 = 266,0; 1500 · 0,35 = 525; 1500 · 0,2627 = 394
  g62: [0.65, 0.9127, 266.0, 525, 394],
  // Spitze 2. Gang: 60 km/h; 60 · 40 = 2400; 3600 : 2400 = 1,5
  g63: [60, 2400, 1.5, 'Es wird kleiner.'],
  // 21 000 : (π · 200) = 33,4; 1100 · 0,1 = 110; Schnecke 0,45 kW bei 33: 450 : 3,456 = 130,2
  g64: [33.42, 110, 'Angebot C', 130.2],
  // 146 − 14 = 132; 144,6 − 12 = 132,6
  ku47: [132, 132.6, 0.6, 'radialer Versatz', 'Blech unter den Motor legen'],
  // 5500 : 151,84 = 36,22; · 1,8 = 65,2; 80 : 1,8 = 44,44 · 151,84 = 6748 W
  ku48: [36.22, 65.2, 'Typ K3', 6.748],
  // 5 · (9 − 1) = 40; 40 : 15 = 2,67; Last ab 5 · (4 − 1) = 15 Nm bei 2000
  ku49: [1000, 2000, 40, 2.667, 'beginnt weiter rechts'],
  // TB S. 143: 570; 0,8 · 570 = 456; 400 000 : 60 = 6667; 14,62 mm² → 4,31 mm; 400 · 820 : 570 = 575
  ku50: [570, 456, 6667, 4.315, 575.4],
};

describe('Abwechslung Runde 2: Getriebe und Antriebe', () => {
  for (const [id, w] of Object.entries(WERTE)) {
    it(`${id} stimmt mit der Handrechnung`, () => {
      const s = soll(id);
      expect(s.length).toBe(w.length);
      w.forEach((x, i) => {
        if (typeof x === 'string') expect(s[i]).toBe(x);
        else expect(Math.abs((s[i] as number) - x), `${id} ${i}: ${s[i]} statt ${x}`).toBeLessThanOrEqual(Math.abs(x) * 0.002);
      });
    });
  }

  it('Textaufgaben zeigen kein Bild vor der Lösung', () => {
    for (const id of ['z53', 'z55', 'u55', 'u58', 'u59', 'rk39', 'rk42', 'g61', 'g62', 'ku47', 'ku50']) expect(t(id).draw, id).toBeUndefined();
  });
});
