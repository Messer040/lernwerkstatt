// Karte «Schrauben und Gewinde»: Teile im Schnitt ergänzen, Gewindefehler korrigieren.
import type { Task } from '../../../core/types';
import { bruch, L, sx, sy, type ZeichnenDaten } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

/** Zylinderschraube: Kopf, Loch und Senkung nach Tabellenbuch (S. 224, 237), Kern gerundet */
interface Zyl { d: number; dk: number; k: number; dh: number; ds: number; kern: number; t1: number; t2: number; l: number }

const AUFGABEN_: Task[] = [
  zeichenAufgabe<Zyl>({
    id: 'zs1', karte: 'schrauben', stufe: 2, familie: 'bild',
    title: 'Schraubenverbindung im Schnitt ergänzen',
    varianten: [
      { d: 24, dk: 36, k: 24, dh: 26, ds: 40, kern: 20, t1: 45, t2: 40, l: 55 },
      { d: 20, dk: 30, k: 20, dh: 22, ds: 33, kern: 17, t1: 40, t2: 35, l: 45 },
    ],
    text: (p) => `Eine Führung (oben) ist mit einer Zylinderschraube ISO 4762 – M${p.d} × ${p.l} auf der Grundplatte (unten) befestigt. Zeichne Senkung, Bohrung, Schraube und Gewinde im Schnitt ein. Die Grundplatte hat ein durchgehendes Gewinde. Fasen, Rundungen und Innensechskant weglassen.`,
    tipps: (p) => [
      'Schalte «Spiegeln» ein. Dann zeichnest du nur eine Seite.',
      'Beginne von oben: Senkung, Kopf, Loch, dann Schraube.',
      `Die Schraube endet ${p.k} + ${p.l} = ${p.k + p.l} mm unter der Oberkante. Darunter bleiben ${p.t1 + p.t2 - p.k - p.l} mm freies Gewinde.`,
      'Prüfe bei jeder Gewindelinie: Was sieht oder fühlt man wirklich? Das ist breit.',
    ],
    blatt({ d, dk, k, dh, ds, kern, t1, t2, l }): ZeichnenDaten {
      const r = d / 2, e = k + l, u = t1 + t2, i = kern / 2;
      return {
        daten: [['Kopf', `⌀${dk} × ${k}, bündig`], ['Senkung', `⌀${ds} × ${k}`], ['Durchgangsloch', `⌀${dh}`], ['Gewinde', `M${d}, bis zum Kopf`], ['Gewindekern', `⌀${kern} (gerundet)`]],
        box: [-62, -8, 104, u + 19], snap: Number.isInteger(ds / 2) && Number.isInteger(i) ? 1 : 0.5, sym: 'x',
        info: (x, y) => `von Mitte ${mm(Math.abs(x))} · von oben ${mm(y)}`,
        geg: [L('b', -40, 0, 35, 0), L('b', -40, 0, -40, t1), L('b', -55, t1, -20, t1), L('b', 20, t1, 35, t1), L('b', -55, t1, -55, u), L('b', -55, u, 35, u), bruch(35, 0, t1), bruch(35, t1, u)],
        text: [[-60, 18, 'Führung'], [-55, u + 7, 'Grundplatte']],
        sol: [
          { n: 'Mittellinie', w: 'Jedes runde Teil bekommt eine Mittellinie. Sie steht über die Kanten hinaus.', s: [L('m', 0, -2, 0, u + 2)] },
          { n: `Senkung ⌀${ds}, ${k} tief`, w: 'Der Kopf ist versenkt. Seitlich bleibt ein Spalt zum Kopf.', s: [...sx(L('b', ds / 2, 0, ds / 2, k)), L('b', -ds / 2, k, ds / 2, k)] },
          { n: `Schraubenkopf ⌀${dk}`, w: 'Der Kopf liegt unten auf der Senkung auf und schliesst oben bündig ab.', s: sx(L('b', dk / 2, 0, dk / 2, k)) },
          { n: `Durchgangsloch ⌀${dh} nur in der Führung`, w: 'Das Loch ist grösser als die Schraube. Dieser Spalt muss sichtbar sein. In der Grundplatte gibt es keinen Spalt.', s: sx(L('b', dh / 2, k, dh / 2, t1)) },
          { n: `Schraube ⌀${d} mit Ende`, w: 'Aussengewinde: Der Aussendurchmesser ist breit. Das Aussengewinde verdeckt das Innengewinde.', s: [...sx(L('b', r, k, r, e)), L('b', -r, e, r, e)] },
          { n: 'Kernlinie der Schraube', w: 'Aussengewinde: Der Kern ist eine schmale Volllinie.', s: sx(L('s', i, k, i, e, { t: 1.1 })) },
          { n: 'Freies Innengewinde unter der Schraube', w: `Innengewinde: Der Kern (⌀${kern}) ist breit, der Nenndurchmesser (⌀${d}) ist schmal. Also umgekehrt wie bei der Schraube.`, s: [...sx(L('b', i, e, i, u, { t: 0.6 })), ...sx(L('s', r, e, r, u))] },
          { n: 'Trennfuge bis an die Schraube', w: 'Die Kante läuft rund um die Bohrung. Man sieht sie darum bis zur Schraube, auch im Spalt.', s: sx(L('b', 20, t1, r, t1)) },
          { n: 'Führung schraffiert', w: 'Links und rechts ist es dasselbe Teil. Also gleiche Richtung.', h: [[-30, t1 - 8], [28, t1 - 8]], hg: 'A' },
          { n: 'Grundplatte gegengleich schraffiert', w: 'Zwei Teile nebeneinander bekommen verschiedene Richtungen. Die Schraffur geht bis zur breiten Kernlinie.', h: [[-30, t1 + 10], [28, t1 + 10]], hg: 'B', nicht: 'A' },
        ],
        leer: [[5, 10], [5, t1 - 5], [5, u - 3], [-5, 10], [dh / 2 - 0.5, t1 - 3]],
        leerT: 'Schraube oder Hohlraum schraffiert. Schrauben schneidet man längs nicht.',
        beleg: { art: 'lehrer', text: `Schraubenverbindung im Schnitt, dazu Tabellenbuch S. 224 und 237. Vereinfacht: Senktiefe ${k} mm, Kern ⌀${kern} gerundet.` },
      };
    },
  }),
  zeichenAufgabe<{ kern: string }>({
    id: 'zs2', karte: 'schrauben', stufe: 3, familie: 'fehler',
    title: 'Vier Gewindefehler finden und korrigieren',
    varianten: [{ kern: '⌀20' }],
    text: () => 'Ein Bolzen hat links ein Aussengewinde M42. Rechts ist ein Gewindesackloch M24 im Teilschnitt. In der Zeichnung stecken <b>vier Fehler</b>. Radiere falsche Linien weg und zeichne sie richtig neu. Was fehlt, zeichnest du dazu.',
    tipps: () => ['Vergleiche zuerst links: Welche Linie ist beim Aussengewinde breit?', 'Schau die Bohrung von rechts an. Welche Kanten siehst du dahinter?', 'Verfolge jede breite Linie im schraffierten Bereich. Gehört sie zu einer echten Kante?'],
    blatt: ({ kern }) => ({
      daten: [['Aussengewinde', 'M42 × 30 lang'], ['Kern aussen', '⌀36'], ['Innengewinde', 'M24, 30 tief'], ['Kernloch', `${kern}, 38 tief`], ['Bund', '⌀70 × 20']],
      box: [-9, -42, 106, 84], snap: 1, sym: 'y', radier: true,
      info: (x, y) => `von links ${mm(x)} · von Achse ${mm(Math.abs(y))}`,
      geg: [
        L('m', -5, 0, 91, 0), L('b', 0, -18, 0, 18), ...sy(L('b', 0, 18, 3, 21)), L('b', 3, -21, 3, 21), L('b', 30, -21, 30, 21), ...sy(L('b', 30, 21, 65, 21)), ...sy(L('b', 65, 21, 65, 35)), ...sy(L('b', 65, 35, 85, 35)), ...sy(L('b', 85, 10, 85, 35)),
        ...sy(L('b', 47, 10, 85, 10)), ...sy(L('s', 55, 12, 85, 12)), L('b', 55, -12, 55, 12), ...sy(L('b', 47, 10, 41, 0)), bruch(36, -21, 21, 4, 1),
        ...sy(L('s', 3, 21, 30, 21, { f: 0 })), ...sy(L('b', 0, 18, 30, 18, { f: 0 })), L('b', 65, -21, 65, 21, { f: 1 }),
      ],
      gh: [[60, 17, 1], [75, 25, 1], [60, -17, 1], [75, -25, 1]],
      sol: [
        { n: 'Aussengewinde: Linien waren vertauscht', w: 'Aussen (⌀42) ist breit, der Kern (⌀36) ist schmal.', s: [...sy(L('b', 3, 21, 30, 21)), ...sy(L('s', 3, 18, 30, 18, { t: 0.6 }))] },
        { n: 'Kante Bund/Schaft lief durch den Schnitt', w: 'Im geschnittenen Material gibt es dort keine Kante. Die Linie endet am Umriss.', s: [] },
        { n: 'Kante an der Öffnung fehlte', w: 'Hinter der Schnittebene sieht man den Rand der Bohrung. Die Stirnkante geht darum durch.', s: [L('b', 85, -10, 85, 10)] },
        { n: 'Kante am Ende des Kernlochs fehlte', w: 'Der Zylinder geht in den Kegel (120°) über. Dieser Übergang ist eine sichtbare Kante.', s: [L('b', 47, -10, 47, 10)] },
      ],
      auch: sy(L('s', 0, 18, 3, 18)),
      leer: [[70, 5], [15, 8], [33, 8]], leerT: 'Diese Fläche ist nicht geschnitten. Also keine Schraffur.',
      beleg: { art: 'lehrer', text: 'Übung «Gewinde richtig oder falsch». Alle vier Fehler kommen dort vor. Das Bauteil ist ein eigenes, die Kernmasse sind gerundet.' },
    }),
  }),
];
export const SCHRAUBEN = AUFGABEN_;
