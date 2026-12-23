// Karte «Nach Zahlen»: Teile aus Massangaben in Ansichten zeichnen.
import type { Task } from '../../../core/types';
import { K, L } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

/** Platte b × h × t, Schräge sx × sy oben rechts, Nut ab nx (nb × nt), Bohrung ⌀d bei (bx, by von unten) */
interface Platte { b: number; h: number; t: number; sx: number; sy: number; nx: number; nb: number; nt: number; d: number; bx: number; by: number }
export const ZAHLEN: Task[] = [
  zeichenAufgabe<Platte>({
    id: 'zz1', karte: 'zahlen', stufe: 2, familie: 'umgekehrt',
    title: 'Platte in zwei Ansichten nach Massen',
    varianten: [
      { b: 60, h: 40, t: 20, sx: 20, sy: 10, nx: 25, nb: 20, nt: 10, d: 10, bx: 15, by: 20 },
      { b: 65, h: 45, t: 15, sx: 15, sy: 15, nx: 20, nb: 15, nt: 10, d: 10, bx: 45, by: 20 },
      { b: 55, h: 45, t: 25, sx: 25, sy: 10, nx: 30, nb: 10, nt: 15, d: 10, bx: 15, by: 25 },
    ],
    text: () => 'Zeichne die Vorderansicht. Zeichne rechts daneben die Seitenansicht von links. Verdeckte Kanten gehören dazu. Die rote Ecke ist unten links in der Vorderansicht. Die Seitenansicht beginnt 15 mm rechts vom Teil.',
    tipps: () => ['Das Raster ist 5 mm. Alles liegt auf dem Raster.', 'Zeichne zuerst den Umriss und ziehe dann die Höhen waagrecht nach rechts.', 'Frage bei jeder Höhe: Sehe ich diese Kante von links? Wenn nein: gestrichelt.'],
    blatt({ b, h, t, sx, sy, nx, nb, nt, d, bx, by }) {
      const s0 = b + 15, s1 = s0 + t, y = h - by, r = d / 2;
      return {
        daten: [['Platte', `${b} × ${h}, ${t} dick`], ['Schräge oben rechts', `${sx} waagrecht, ${sy} senkrecht`], ['Nut unten', `${nb} breit, ${nt} tief, ${nx} von links`], ['Durchgangsbohrung', `⌀${d}, ${bx} von links, ${by} von unten`]],
        box: [-10, -10, 120, h + 20], snap: 5, start: [0, h],
        info: (x, v) => `von links ${mm(x)} · von unten ${mm(h - v)}`,
        geg: [],
        sol: [
          { n: 'Umriss mit Schräge', w: `Schräge: ${sx} mm nach links und ${sy} mm nach unten. Rechts bleiben ${h - sy} mm Höhe.`, s: [L('b', 0, 0, b - sx, 0), L('b', b - sx, 0, b, sy), L('b', b, sy, b, h), L('b', 0, 0, 0, h)] },
          { n: 'Nut unten', w: `Die Nut beginnt ${nx} mm von links. Unten bleibt sie offen, dort ist keine Linie.`, s: [L('b', 0, h, nx, h), L('b', nx, h, nx, h - nt), L('b', nx, h - nt, nx + nb, h - nt), L('b', nx + nb, h - nt, nx + nb, h), L('b', nx + nb, h, b, h)] },
          { n: `Bohrung ⌀${d}`, w: `Mittelpunkt ${bx} mm von links und ${by} mm von unten. Radius ${mm(r)} mm.`, s: [K(bx, y, r)] },
          { n: 'Mittelkreuz', w: 'Die Mittellinien stehen über den Kreis hinaus.', s: [L('m', bx - r - 5, y, bx + r + 5, y), L('m', bx, y - r - 5, bx, y + r + 5)] },
          { n: 'Umriss der Seitenansicht', w: `Gleiche Höhe wie die Vorderansicht. Breite = Dicke ${t} mm.`, s: [L('b', s0, 0, s1, 0), L('b', s0, h, s1, h), L('b', s0, 0, s0, h), L('b', s1, 0, s1, h)] },
          { n: 'Schräge verdeckt', w: `Die Schräge ist rechts. Von links ist ihre untere Kante verdeckt, ${h - sy} mm über dem Boden.`, s: [L('v', s0, sy, s1, sy)] },
          { n: 'Nutgrund verdeckt', w: `Von links verdeckt das Material die Nut. Der Nutgrund liegt ${nt} mm über dem Boden.`, s: [L('v', s0, h - nt, s1, h - nt)] },
          { n: 'Bohrung verdeckt mit Mittellinie', w: `Zwei gestrichelte Linien bei ${mm(by - r)} und ${mm(by + r)} mm Höhe. Dazwischen die Mittellinie.`, s: [L('v', s0, y - r, s1, y - r), L('v', s0, y + r, s1, y + r), L('m', s0 - 5, y, s1 + 5, y)] },
        ],
        leerT: 'Das ist kein Schnitt. Also keine Schraffur.',
        beleg: { art: 'norm', text: 'Ansichten und Linienarten nach Normen-Auszug. Die Masse legen die Zeichnung eindeutig fest. Zu diesem Teil gibt es keine Lehrerlösung.' },
      };
    },
  }),
];
