// Karte «Nach Zahlen»: Teile aus Massangaben in Ansichten zeichnen.
import type { Task } from '../../../core/types';
import { K, L, sx, sy, type Strecke } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

/** Platte b × h × t, Schräge sx × sy oben rechts, Nut ab nx (nb × nt), Bohrung ⌀d bei (bx, by von unten) */
interface Platte { b: number; h: number; t: number; sx: number; sy: number; nx: number; nb: number; nt: number; d: number; bx: number; by: number }
/** Blech b × h, Schräge oben rechts ab x = s bis sy von unten, Nut n1 bis n2 (nt tief), zwei Bohrungen ⌀10. sf und nf: falsch gezeichnet. */
interface Blech { b: number; h: number; s: number; sf: number; sy: number; n1: number; n2: number; nf: number; nt: number; ax: number; ay: number; bx: number; by: number }
/** Blech symmetrisch: oben bo breit bis y1, unten bu breit ab y2 (y1 = y2: Absatz, sonst Schräge), Langloch und zwei Bohrungen */
interface Sym { bo: number; bu: number; h: number; y1: number; y2: number; nb: number; nt: number; lc: number; ly: number; a: number; ay: number }
/** Welle: Zapfen d1 × l1 mit Fase f, Bund D × lb, Schaft d3, Vierkant a × la */
interface Welle { ges: number; d1: number; l1: number; f: number; D: number; lb: number; d3: number; a: number; la: number }
/** Stufen eines Drehteils: [von x, bis x, Radius] */
type Stufen = [number, number, number][];
/** Flansch R × t, Nabe rn bis l, Bohrung innen in Stufen, vier Bohrungen ⌀10 auf dem Lochkreis mit Radius lk */
interface Flansch { R: number; t: number; rn: number; l: number; innen: Stufen; lk: number }
/** Winkel: Boden b × T × h1, Wand rechts w dick bis h. Nut in der Wand von z1 bis z2 (Tiefe ab hinten) bis Höhe hs. Ecke vorne links cx × cy, Bohrung ⌀10 bei (bx, bz). */
interface Winkel { b: number; h: number; T: number; h1: number; w: number; z1: number; z2: number; hs: number; cx: number; cy: number; bx: number; bz: number }

/** Mittelkreuz: steht 5 mm über den Kreis hinaus */
const kreuz = (x: number, y: number, r: number, f?: number): Strecke[] => [L('m', x - r - 5, y, x + r + 5, y, { f }), L('m', x, y - r - 5, x, y + r + 5, { f })];
/** Übergänge zwischen den Stufen: [x, kleiner Radius, grosser Radius] */
const absaetze = (s: Stufen): Stufen => s.slice(1).map(([x, , r], i) => [x, Math.min(r, s[i][2]), Math.max(r, s[i][2])]);
const durch = (s: Stufen) => s.map(([v, b, r]) => `⌀${2 * r}: ${v} bis ${b}`).join(', ');

export const ZAHLEN: Task[] = [
  zeichenAufgabe<Platte>({
    id: 'ztz1', karte: 'zahlen', stufe: 2, familie: 'umgekehrt',
    title: 'Platte in zwei Ansichten nach Massen',
    varianten: [
      { b: 60, h: 40, t: 20, sx: 20, sy: 10, nx: 25, nb: 20, nt: 10, d: 10, bx: 15, by: 20 },
      { b: 65, h: 45, t: 15, sx: 15, sy: 15, nx: 20, nb: 15, nt: 10, d: 10, bx: 45, by: 20 },
      { b: 55, h: 45, t: 25, sx: 25, sy: 10, nx: 30, nb: 10, nt: 15, d: 10, bx: 15, by: 25 },
    ],
    text: () => 'Zeichne die Vorderansicht. Zeichne rechts daneben die Seitenansicht von links. Verdeckte Kanten und Mittellinien gehören dazu. Mittellinien stehen 5 mm über. Die rote Ecke ist unten links in der Vorderansicht. Die Seitenansicht beginnt 15 mm rechts vom Teil.',
    tipps: () => ['Das Raster ist 5 mm. Alles liegt auf dem Raster.', 'Zeichne zuerst den Umriss und ziehe dann die Höhen waagrecht nach rechts.', 'Frage bei jeder Höhe: Sehe ich diese Kante von links? Wenn nein: gestrichelt.'],
    blatt({ b, h, t, sx, sy, nx, nb, nt, d, bx, by }) {
      const s0 = b + 15, s1 = s0 + t, y = h - by, r = d / 2;
      return {
        daten: [['Platte', `${b} × ${h}, ${t} dick`], ['Schräge oben rechts', `${sx} waagrecht, ${sy} senkrecht`], ['Nut unten', `${nb} breit, ${nt} tief, beginnt ${nx} von links`], ['Durchgangsbohrung', `⌀${d}, ${bx} von links, ${by} von unten`]],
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
  // Lehrerlösung Bemassung (Kap. 7): S. 8 Bezugsflächen, S. 9 bis 11 Blechteile
  zeichenAufgabe<Blech>({
    id: 'ztz2', karte: 'zahlen', stufe: 3, familie: 'fehler',
    title: 'Blech mit der Massliste vergleichen',
    varianten: [
      { b: 90, h: 60, s: 60, sf: 50, sy: 35, n1: 20, n2: 50, nf: 40, nt: 10, ax: 20, ay: 40, bx: 60, by: 20 },
      { b: 80, h: 60, s: 45, sf: 55, sy: 35, n1: 25, n2: 55, nf: 45, nt: 10, ax: 15, ay: 40, bx: 65, by: 25 },
      { b: 100, h: 60, s: 70, sf: 60, sy: 30, n1: 30, n2: 50, nf: 60, nt: 10, ax: 20, ay: 35, bx: 65, by: 20 },
    ],
    text: () => 'Die Massliste ist richtig. In der Zeichnung stecken <b>vier Fehler</b>. Alle Masse gelten ab der linken und der unteren Kante. Vergleiche Mass für Mass. Radiere falsche Linien weg und zeichne sie richtig.',
    tipps: () => ['Das Raster ist 5 mm. Zähle immer ab der roten Ecke.', 'Gehe die Massliste von oben nach unten durch. Hake jede Zeile ab.', 'Bei den Bohrungen gibt es zwei verschiedene Fehler: einmal die Grösse, einmal die Lage.', 'Ist eine Kante zu lang, radierst du nur das falsche Stück weg.'],
    blatt({ b, h, s, sf, sy: hr, n1, n2, nf, nt, ax, ay, bx, by }) {
      const sm = Math.min(s, sf), nm = Math.min(n2, nf);
      const obenZu = sf > s, nutZu = nf > n2;
      return {
        daten: [['Blech', `${b} × ${h}, t = 3`], ['Schräge oben rechts', `ab ${s} von links, endet ${hr} von unten`], ['Nut unten', `von ${n1} bis ${n2}, ${nt} tief`], ['Bohrung 1', `⌀10, ${ax} von links, ${ay} von unten`], ['Bohrung 2', `⌀10, ${bx} von links, ${by} von unten`]],
        box: [-10, -10, b + 20, h + 20], snap: 5, radier: true, start: [0, h],
        info: (x, v) => `von links ${mm(x)} · von unten ${mm(h - v)}`,
        geg: [
          L('b', 0, 0, 0, h), L('b', 0, 0, sm, 0), L('b', b, h - hr, b, h), L('b', sf, 0, b, h - hr, { f: 0 }), ...(obenZu ? [L('b', sm, 0, sf, 0, { f: 0 })] : []),
          L('b', 0, h, n1, h), L('b', n1, h, n1, h - nt), L('b', n1, h - nt, nm, h - nt), L('b', Math.max(n2, nf), h, b, h), L('b', nf, h - nt, nf, h, { f: 1 }),
          nutZu ? L('b', nm, h - nt, nf, h - nt, { f: 1 }) : L('b', nf, h, n2, h, { f: 1 }),
          K(ax, h - ay, 10, { f: 2 }), L('m', ax - 12, h - ay, ax + 12, h - ay), L('m', ax, h - ay - 12, ax, h - ay + 12),
          K(bx, by, 5, { f: 3 }), ...kreuz(bx, by, 5, 3),
        ],
        text: [[ax + 11, h - ay - 9, '1'], [bx - 9, h / 2 + 1.5, '2']],
        sol: [
          { n: `Schräge beginnt bei ${s}`, w: `Gezeichnet war der Beginn bei ${sf} mm von links. Das Ende rechts stimmte.`, s: [L('b', s, 0, b, h - hr), ...(obenZu ? [] : [L('b', sf, 0, s, 0)])] },
          { n: `Nut geht bis ${n2}`, w: `Gezeichnet war das Ende bei ${nf} mm. Das Mass ${n2} gilt ab der linken Kante, die Nut ist also ${n2 - n1} breit.`, s: [L('b', n2, h - nt, n2, h), nutZu ? L('b', n2, h, nf, h) : L('b', nf, h - nt, n2, h - nt)] },
          { n: 'Bohrung 1 hat ⌀10', w: 'Gezeichnet war der Radius 10. ⌀10 heisst Durchmesser 10, also Radius 5.', s: [K(ax, h - ay, 5)] },
          { n: `Bohrung 2 liegt ${by} von unten`, w: `Gezeichnet war sie ${by} mm von oben. Bezugskante ist aber die untere Kante. Das Mittelkreuz wandert mit.`, s: [K(bx, h - by, 5), ...kreuz(bx, h - by, 5)] },
        ],
        leerT: 'Das ist eine Ansicht, kein Schnitt. Also keine Schraffur.',
        beleg: { art: 'lehrer', text: 'Kap. 7 Bemassung: Blechteile, bemasst ab zwei Bezugsflächen. Dort sind die Masse gesucht, hier das Teil. Das Blech ist ein eigenes.' },
      };
    },
  }),
  // Lehrerlösung Bemassung (Kap. 7): S. 12 bis 14 symmetrische Bleche, S. 32 Rundung und Langloch
  zeichenAufgabe<Sym>({
    id: 'ztz3', karte: 'zahlen', stufe: 2, familie: 'umgekehrt',
    title: 'Symmetrisches Blech mit Langloch',
    varianten: [
      { bo: 50, bu: 80, h: 60, y1: 25, y2: 25, nb: 30, nt: 10, lc: 20, ly: 45, a: 60, ay: 20 },
      { bo: 40, bu: 90, h: 60, y1: 15, y2: 40, nb: 50, nt: 10, lc: 30, ly: 30, a: 70, ay: 10 },
      { bo: 60, bu: 100, h: 55, y1: 30, y2: 30, nb: 40, nt: 15, lc: 30, ly: 40, a: 80, ay: 10 },
    ],
    text: () => 'Zeichne die Vorderansicht des Blechs. Das Teil ist links und rechts gleich, alle Breiten liegen mittig. Die rote Marke ist die Mitte der Unterkante. Die zwei Ecken ganz oben sind gerundet. Das Langloch zeichnest du als Rechteck und rundest die Ecken. Zeichne auch die Mittellinien.',
    tipps: ({ bu, lc }) => ['Schalte «Spiegeln» ein. Dann zeichnest du nur eine Seite.', `Halbiere jede Breite: ${bu} breit heisst ${bu / 2} nach links und ${bu / 2} nach rechts.`, `Das Langloch ist ${lc} + 10 = ${lc + 10} mm lang. Seine Enden sind halbe Kreise. Welcher Radius passt?`, 'Zum Schluss die Ecken: Werkzeug «Runden», Radius wählen, Ecke antippen.'],
    blatt({ bo, bu, h, y1, y2, nb, nt, lc, ly, a, ay }) {
      const o = bo / 2, u = bu / 2, n = nb / 2, le = lc / 2 + 5, y = h - ly, ya = h - ay, absatz = y1 === y2;
      return {
        daten: [
          ['Höhe', `${h}, t = 2`], ['Oben', `${bo} breit, Ecken R10`], ['Unten', `${bu} breit`],
          absatz ? ['Absatz', `${h - y1} von unten`] : ['Schräge', `von ${h - y1} auf ${h - y2} von unten`],
          ['Ausschnitt unten', `${nb} breit, ${nt} tief`], ['Langloch', `10 breit, Mitten ${lc} auseinander, ${ly} von unten`], ['2 Bohrungen', `⌀10, ${a} auseinander, ${ay} von unten`],
        ],
        box: [-u - 10, -10, bu + 20, h + 20], snap: 5, sym: 'x', radien: [5, 10], start: [0, h],
        info: (x, v) => `von Mitte ${mm(Math.abs(x))} · von unten ${mm(h - v)}`,
        geg: [],
        sol: [
          { n: 'Symmetrielinie', w: 'Sie zeigt: links und rechts sind gleich. Sie steht oben und unten etwas über die Kante hinaus. Unten darf sie im Ausschnitt enden oder durchlaufen.', s: [L('m', 0, -5, 0, h - nt + 5)] },
          { n: 'Umriss oben', w: `Breite ${bo}, also ${o} mm auf jede Seite. ${absatz ? 'Danach springt der Umriss waagrecht nach aussen.' : 'Danach läuft der Umriss schräg nach aussen.'}`, s: [L('b', -o, 0, o, 0), ...sx(L('b', o, 0, o, y1)), ...sx(L('b', o, y1, u, y2))] },
          { n: 'Umriss unten', w: `Breite ${bu}, also ${u} mm auf jede Seite.`, s: [...sx(L('b', u, y2, u, h)), ...sx(L('b', u, h, n, h))] },
          { n: 'Ausschnitt unten', w: 'Der Ausschnitt ist unten offen. Dort ist keine Linie.', s: [...sx(L('b', n, h, n, h - nt)), L('b', -n, h - nt, n, h - nt)] },
          { n: 'Ecken oben R10', w: 'Die gerade Kante geht ohne Knick in den Bogen über.', e: [[o, 0, 10], [-o, 0, 10]] },
          { n: 'Langloch: gerade Kanten und Enden', w: `Länge über alles: ${lc} + 2 × 5 = ${lc + 10} mm.`, s: [L('b', -le, y - 5, le, y - 5), L('b', -le, y + 5, le, y + 5), ...sx(L('b', le, y - 5, le, y + 5))] },
          { n: 'Langloch: Enden R5', w: 'Der Radius ist die halbe Breite. So werden die Enden ganz rund.', e: [[le, y - 5, 5], [le, y + 5, 5], [-le, y - 5, 5], [-le, y + 5, 5]] },
          { n: 'Mittellinien am Langloch', w: `Eine liegt längs. Zwei stehen quer durch die Mitten der Bögen, ${lc} mm auseinander.`, s: [L('m', -le - 5, y, le + 5, y), ...sx(L('m', lc / 2, y - 10, lc / 2, y + 10))] },
          { n: 'Zwei Bohrungen ⌀10', w: `Die Mitten liegen ${a / 2} mm links und rechts der Symmetrielinie.`, s: [K(a / 2, ya, 5), K(-a / 2, ya, 5)] },
          { n: 'Mittelkreuze der Bohrungen', w: 'Jedes runde Loch bekommt ein Mittelkreuz.', s: [...sx(L('m', a / 2 - 10, ya, a / 2 + 10, ya)), ...sx(L('m', a / 2, ya - 10, a / 2, ya + 10))] },
        ],
        auch: [L('m', -a / 2 - 10, ya, a / 2 + 10, ya), L('m', 0, -5, 0, h + 5)],
        leerT: 'Das ist eine Ansicht, kein Schnitt. Also keine Schraffur.',
        beleg: { art: 'lehrer', text: 'Kap. 7 Bemassung: symmetrische Bleche, Rundung und Langloch auf dem Raster. Dort sind die Masse gesucht, hier das Teil. Das Blech ist ein eigenes.' },
      };
    },
  }),
  // Lehrerlösung Bemassung (Kap. 7): S. 28 abgesetzte Welle, S. 20 Fase, S. 30 Vierkant mit Diagonalkreuz
  zeichenAufgabe<Welle>({
    id: 'ztz4', karte: 'zahlen', stufe: 2, familie: 'umgekehrt',
    title: 'Abgesetzte Welle mit Fase und Vierkant',
    varianten: [
      { ges: 95, d1: 20, l1: 20, f: 3, D: 40, lb: 12, d3: 28, a: 18, la: 16 },
      { ges: 100, d1: 24, l1: 18, f: 4, D: 46, lb: 10, d3: 36, a: 22, la: 20 },
      { ges: 90, d1: 16, l1: 22, f: 3, D: 36, lb: 8, d3: 24, a: 16, la: 14 },
    ],
    text: ({ d1, D, d3, a }) => `Zeichne die Welle von der Seite, Achse waagrecht. Von links nach rechts: Zapfen ⌀${d1}, Bund ⌀${D}, Schaft ⌀${d3}, Vierkant □${a}. Eine Fläche des Vierkants zeigt genau zu dir. Kennzeichne sie als ebene Fläche. Die Mittellinie gehört dazu. Die rote Marke ist das linke Ende auf der Achse. Freistiche und Rundungen weglassen.`,
    tipps: ({ ges, l1, lb, la }) => ['Schalte «Spiegeln» ein. Beginne mit der Mittellinie.', `Eine Länge fehlt in der Liste. Rechne sie aus: ${ges} − ${l1} − ${lb} − ${la}.`, 'An jedem Absatz und an jeder Fase siehst du eine Kante. Wie weit geht sie?', 'Ebene Flächen an runden Teilen bekommen ein Diagonalkreuz. Welche Linienart?'],
    blatt({ ges, d1, l1, f, D, lb, d3, a, la }) {
      const r1 = d1 / 2, R = D / 2, r3 = d3 / 2, k = a / 2, x2 = l1 + lb, x3 = ges - la;
      return {
        daten: [['Gesamtlänge', `${ges}`], ['Zapfen', `⌀${d1} × ${l1}, Fase ${f} × 45° links`], ['Bund', `⌀${D} × ${lb}`], ['Schaft', `⌀${d3}, bis zum Vierkant`], ['Vierkant rechts', `□${a}, ${la} lang`]],
        box: [-10, -R - 6, ges + 20, D + 12], snap: 1, sym: 'y', start: [0, 0],
        info: (x, y) => `von links ${mm(x)} · von Achse ${mm(Math.abs(y))} (⌀${mm(2 * Math.abs(y))})`,
        geg: [],
        sol: [
          { n: 'Mittellinie', w: 'Ein Drehteil hat immer eine Mittellinie. Sie steht an beiden Enden über.', s: [L('m', -4, 0, ges + 4, 0)] },
          { n: `Zapfen ⌀${d1} mit Stirnkante`, w: `Durch die Fase ist die Stirnfläche kleiner: ${d1} − 2 × ${f} = ${d1 - 2 * f}.`, s: [...sy(L('b', f, r1, l1, r1)), L('b', 0, f - r1, 0, r1 - f)] },
          { n: 'Fase mit Kante', w: 'Wo die Fase aufhört, ist rundum eine Kante. Sie geht über den ganzen Durchmesser.', s: [...sy(L('b', 0, r1 - f, f, r1)), L('b', f, -r1, f, r1)] },
          { n: `Bund ⌀${D}`, w: `Der Bund liegt zwischen ${l1} und ${x2} mm von links.`, s: sy(L('b', l1, R, x2, R)) },
          { n: `Schaft ⌀${d3}`, w: `Die fehlende Länge: ${ges} − ${l1} − ${lb} − ${la} = ${x3 - x2} mm.`, s: sy(L('b', x2, r3, x3, r3)) },
          { n: 'Absatzkanten über den ganzen Durchmesser', w: 'An jedem Absatz sieht man die Ringfläche von der Seite. Das ist eine Linie über den ganzen grösseren Durchmesser.', s: [L('b', l1, -R, l1, R), L('b', x2, -R, x2, R), L('b', x3, -r3, x3, r3)] },
          { n: `Vierkant □${a}`, w: `Von vorne siehst du eine Fläche, ${a} mm hoch und ${la} mm lang.`, s: [...sy(L('b', x3, k, ges, k)), L('b', ges, -k, ges, k)] },
          { n: 'Diagonalkreuz, schmal', w: 'Das Kreuz sagt: Diese Fläche ist eben. Es ist keine Kante, darum schmale Volllinien.', s: sy(L('s', x3, -k, ges, k)) },
        ],
        leerT: 'Das ist eine Ansicht, kein Schnitt. Also keine Schraffur.',
        beleg: { art: 'lehrer', text: 'Kap. 7 Bemassung: abgesetzte Welle (S. 28), Fase (S. 20) und Vierkant (S. 30). Linienarten nach Normen-Auszug. Die Welle ist eine eigene, vereinfacht ohne Freistiche.' },
      };
    },
  }),
  // TopDesign S. 50 Aufgabe 2 (gleiche Aufgabenart), S. 49 (Kanten bis zur Mittellinie). NA S. 51: keine verdeckten Kanten. TB: Schnitthälfte unten.
  zeichenAufgabe<{ aussen: Stufen; innen: Stufen }>({
    id: 'ztz5', karte: 'zahlen', stufe: 3, familie: 'bild',
    title: 'Aus der Ansicht einen Halbschnitt machen',
    varianten: [
      { aussen: [[0, 20, 35], [20, 90, 25]], innen: [[0, 50, 15], [50, 90, 10]] },
      { aussen: [[0, 15, 20], [15, 35, 35], [35, 95, 25]], innen: [[0, 30, 10], [30, 65, 15], [65, 95, 10]] },
      { aussen: [[0, 55, 25], [55, 80, 40]], innen: [[0, 65, 10], [65, 80, 25]] },
    ],
    text: () => 'Die obere Hälfte der Buchse ist als Ansicht gezeichnet. Zeichne unten die andere Hälfte im Schnitt dazu. Es soll ein normgerechter <b>Halbschnitt</b> werden. Eine Linienart gehört dann nicht mehr in die obere Hälfte. Radiere sie weg.',
    tipps: () => ['Übertrage zuerst den Umriss nach unten. Zähle die Abstände zur Mittellinie.', 'Die gestrichelten Linien oben zeigen die Bohrung. Unten im Schnitt siehst du sie wirklich.', 'Schau in die Bohrung hinein: An jedem Ende und an jedem Absatz siehst du dahinter eine Kante.', 'Zwischen Ansicht und Schnitt liegt die Mittellinie. Dort kommt keine Volllinie hin.'],
    blatt({ aussen, innen }) {
      const l = aussen[aussen.length - 1][1], R = Math.max(...aussen.map((q) => q[2])), ra = aussen[0][2], re = aussen[aussen.length - 1][2], ia = innen[0][2], ie = innen[innen.length - 1][2];
      return {
        daten: [['Aussen (mm von links)', durch(aussen)], ['Bohrung (mm von links)', durch(innen)]],
        box: [-10, -R - 6, l + 20, 2 * R + 12], snap: 5, radier: true,
        info: (x, y) => `von links ${mm(x)} · von Achse ${mm(Math.abs(y))} (⌀${mm(2 * Math.abs(y))})`,
        geg: [
          L('m', -5, 0, l + 5, 0), ...aussen.map(([v, b, r]) => L('b', v, -r, b, -r)), L('b', 0, -ra, 0, 0), L('b', l, -re, l, 0), ...absaetze(aussen).map(([x, , g]) => L('b', x, -g, x, 0)),
          ...innen.map(([v, b, r]) => L('v', v, -r, b, -r, { f: 5 })), ...absaetze(innen).map(([x, , g]) => L('v', x, -g, x, 0, { f: 5 })),
        ],
        sol: [
          { n: 'Umriss der unteren Hälfte', w: 'Gleiche Abstände zur Mittellinie wie oben. Im geschnittenen Material gibt es keine Absatzkante.', s: [...aussen.map(([v, b, r]) => L('b', v, r, b, r)), ...absaetze(aussen).map(([x, k, g]) => L('b', x, k, x, g)), L('b', 0, ia, 0, ra), L('b', l, ie, l, re)] },
          { n: 'Bohrung als breite Volllinie', w: 'Im Schnitt ist die Bohrung sichtbar. Aus gestrichelt wird breit.', s: [...innen.map(([v, b, r]) => L('b', v, r, b, r)), ...absaetze(innen).map(([x, k, g]) => L('b', x, k, x, g))] },
          { n: 'Stirnkanten bis zur Mittellinie', w: 'Hinter der Schnittebene sieht man den Rand der Bohrung. Die Kante läuft an beiden Enden bis zur Mittellinie.', s: [L('b', 0, 0, 0, ia), L('b', l, 0, l, ie)] },
          { n: 'Kante am Absatz in der Bohrung', w: 'Auch der Absatz innen läuft rundum. Man sieht ihn bis zur Mittellinie.', s: absaetze(innen).map(([x, k]) => L('b', x, 0, x, k)) },
          { n: 'Schraffur nur unten', w: 'Schraffiert wird nur geschnittenes Material. Die obere Hälfte ist eine Ansicht.', h: [[innen[0][1] - 2, (Math.max(ia, innen[1][2]) + Math.min(...aussen.map((q) => q[2]))) / 2]], hg: 'A' },
          { n: 'Oben keine verdeckten Kanten mehr', w: 'Die untere Hälfte zeigt die Bohrung schon. Darum lässt man verdeckte Kanten im Halbschnitt weg.', s: [] },
        ],
        leer: [[5, 5], [l - 5, 5], [5, -5], [l - 5, -5]], leerT: 'Bohrung oder Ansicht schraffiert. Schraffiert wird nur das geschnittene Material unten.',
        beleg: { art: 'buch', text: 'TopDesign, Schnittarten (S. 49 und 50), dazu Halbschnitt im Normen-Auszug (Ausgabe 2018, S. 51) und im Tabellenbuch. Die Buchse ist eine eigene.' },
      };
    },
  }),
  // TopDesign S. 49: Schnitt und Halbschnitt mit Flanschbohrung (Kanten über die offenen Bohrungen)
  zeichenAufgabe<Flansch>({
    id: 'ztz6', karte: 'zahlen', stufe: 3, familie: 'umgekehrt',
    title: 'Flansch im Schnitt nur nach Zahlen',
    varianten: [
      { R: 45, t: 15, rn: 25, l: 45, innen: [[0, 10, 20], [10, 45, 10]], lk: 35 },
      { R: 50, t: 20, rn: 30, l: 50, innen: [[0, 30, 15], [30, 50, 20]], lk: 40 },
      { R: 40, t: 15, rn: 20, l: 55, innen: [[0, 10, 15], [10, 55, 10]], lk: 30 },
    ],
    text: () => 'Zeichne den Flansch im Schnitt durch die Achse. Der Flansch liegt links, die Nabe rechts. Der Schnitt geht durch zwei der vier Bohrungen, eine oben und eine unten. Zeichne auch ihre Mittellinien. Die rote Marke ist die linke Stirnfläche auf der Achse. Das Teil hat keine Fasen und keine Rundungen.',
    tipps: ({ lk }) => ['Schalte «Spiegeln» ein. Zuerst der Umriss, dann die Bohrung in der Mitte.', `Lochkreis ⌀${2 * lk} heisst: Die Mitte der Bohrung liegt ${lk} mm über der Achse.`, 'Eine offene Bohrung ist kein leeres Loch in der Zeichnung. Welche Kanten siehst du dahinter?', 'Schraffiere erst am Schluss. Es sind vier Flächen, aber nur ein Teil.'],
    blatt({ R, t, rn, l, innen, lk }) {
      const ia = innen[0][2], ie = innen[innen.length - 1][2], [xs, kl, gr] = absaetze(innen)[0];
      return {
        daten: [['Flansch', `⌀${2 * R} × ${t}`], ['Nabe', `⌀${2 * rn}, von ${t} bis ${l}`], ['Bohrung in der Mitte', durch(innen)], ['4 Bohrungen', `⌀10 durch den Flansch, Lochkreis ⌀${2 * lk}`]],
        box: [Math.round((l - 100) / 10) * 5, -R - 6, 100, 2 * R + 12], snap: 5, sym: 'y', start: [0, 0],
        info: (x, y) => `von links ${mm(x)} · von Achse ${mm(Math.abs(y))} (⌀${mm(2 * Math.abs(y))})`,
        geg: [L('m', -5, 0, l + 5, 0)],
        sol: [
          { n: `Umriss Flansch ⌀${2 * R}`, w: `Der Flansch ist ${t} mm breit. Zwischen Flansch und Nabe gibt es im Material keine Linie.`, s: [...sy(L('b', 0, R, t, R)), ...sy(L('b', 0, lk + 5, 0, R)), ...sy(L('b', 0, ia, 0, lk - 5)), ...sy(L('b', t, lk + 5, t, R)), ...sy(L('b', t, rn, t, lk - 5))] },
          { n: `Umriss Nabe ⌀${2 * rn}`, w: `Die Nabe geht bis ${l} mm von links.`, s: [...sy(L('b', t, rn, l, rn)), ...sy(L('b', l, ie, l, rn))] },
          { n: 'Bohrung in der Mitte mit Absatz', w: `Der Absatz liegt ${xs} mm von links.`, s: [...innen.flatMap(([v, b, r]) => sy(L('b', v, r, b, r))), ...sy(L('b', xs, kl, xs, gr))] },
          { n: 'Kanten quer über die mittlere Bohrung', w: 'Hinter der Schnittebene sieht man die Ränder der Bohrung: an beiden Enden und am Absatz.', s: [L('b', 0, -ia, 0, ia), L('b', l, -ie, l, ie), L('b', xs, -kl, xs, kl)] },
          { n: 'Zwei Flanschbohrungen ⌀10', w: `Mitte ${lk} mm von der Achse, also Kanten bei ${lk - 5} und ${lk + 5} mm.`, s: [...sy(L('b', 0, lk - 5, t, lk - 5)), ...sy(L('b', 0, lk + 5, t, lk + 5))] },
          { n: 'Kanten quer über die Flanschbohrungen', w: 'Auch hier sieht man den Lochrand dahinter. Die Stirnkante des Flansches läuft darum durch.', s: [...sy(L('b', 0, lk - 5, 0, lk + 5)), ...sy(L('b', t, lk - 5, t, lk + 5))] },
          { n: 'Mittellinien der Flanschbohrungen', w: `Sie liegen auf dem Lochkreis ⌀${2 * lk}.`, s: sy(L('m', -5, lk, t + 5, lk)) },
          { n: 'Schraffur überall gleich', w: 'Alle vier Flächen gehören zum selben Teil. Also gleiche Richtung.', h: [[t / 2, (lk + 5 + R) / 2], [t / 2, -(lk + 5 + R) / 2], [t + 3, (Math.max(ia, ie) + rn) / 2], [t + 3, -(Math.max(ia, ie) + rn) / 2]], hg: 'A' },
        ],
        leer: [[3, 3], [l - 3, 3], [t / 2, lk + 2], [t / 2, -lk - 2]], leerT: 'Hohlraum schraffiert. Schraffiert wird nur geschnittenes Material.',
        beleg: { art: 'buch', text: 'TopDesign, Schnittarten (S. 49). Der Flansch ist ein eigener, ohne Fasen und Rundungen.' },
      };
    },
  }),
  // NA S. 45, Fig. 45/2: Projektionsmethode 1, Seitenansicht von links liegt rechts, Draufsicht unten
  zeichenAufgabe<Winkel>({
    id: 'ztz7', karte: 'zahlen', stufe: 3, familie: 'bild',
    title: 'Seitenansicht aus zwei Ansichten ableiten',
    varianten: [
      { b: 50, h: 40, T: 40, h1: 15, w: 15, z1: 10, z2: 25, hs: 25, cx: 10, cy: 10, bx: 20, bz: 15 },
      { b: 50, h: 45, T: 35, h1: 20, w: 20, z1: 15, z2: 25, hs: 30, cx: 10, cy: 15, bx: 20, bz: 10 },
      { b: 45, h: 45, T: 45, h1: 15, w: 10, z1: 20, z2: 35, hs: 25, cx: 10, cy: 20, bx: 20, bz: 15 },
    ],
    text: () => 'Gegeben sind Vorderansicht und Draufsicht (Projektionsmethode 1). Zeichne rechts die <b>Seitenansicht von links</b>. Verdeckte Kanten und Mittellinien gehören dazu. Die rote Ecke ist unten links in der Seitenansicht.',
    tipps: () => ['Höhen: Ziehe sie aus der Vorderansicht waagrecht nach rechts.', 'Tiefen: Miss sie in der Draufsicht von der oberen Kante aus. Oben in der Draufsicht ist hinten.', 'Schaust du von links, ist hinten in der Seitenansicht links.', 'Frage bei jeder Kante: Liegt von links gesehen Material davor? Nur dann ist sie gestrichelt.'],
    blatt({ b, h, T, h1, w, z1, z2, hs, cx, cy, bx, bz }) {
      const s = b + 15, d = h + 15, x = b - w, y1 = h - h1, yn = h - hs;
      return {
        daten: [['Teil', `${b} × ${T} × ${h}`], ['Bohrung', '⌀10 durch den Boden'], ['Abstand der Ansichten', '15'], ['Raster', '5']],
        box: [-10, -12, 125, h + T + 37], snap: 5, start: [s, h],
        info: (u, v) => `von links ${mm(u - s)} · von unten ${mm(h - v)}`,
        geg: [
          L('b', 0, y1, x, y1), L('b', x, y1, x, 0), L('b', x, 0, b, 0), L('b', b, 0, b, h), L('b', b, h, 0, h), L('b', 0, h, 0, y1), L('b', cx, y1, cx, h),
          L('v', x, yn, b, yn), L('v', bx - 5, y1, bx - 5, h), L('v', bx + 5, y1, bx + 5, h), L('m', bx, y1 - 5, bx, h + 5),
          L('b', 0, d, b, d), L('b', b, d, b, d + T), L('b', b, d + T, cx, d + T), L('b', cx, d + T, 0, d + T - cy), L('b', 0, d + T - cy, 0, d),
          L('b', x, d, x, d + T), L('b', x, d + z1, b, d + z1), L('b', x, d + z2, b, d + z2), K(bx, d + bz, 5), ...kreuz(bx, d + bz, 5),
        ],
        text: [[0, -5, 'Vorderansicht'], [0, d + T + 7, 'Draufsicht']],
        sol: [
          { n: 'Umriss links, rechts und unten', w: `Die Höhe ${h} kommt aus der Vorderansicht, die Tiefe ${T} aus der Draufsicht.`, s: [L('b', s, 0, s, h), L('b', s + T, 0, s + T, h), L('b', s, h, s + T, h)] },
          { n: 'Oberkante mit Nut', w: `Die Nut liegt ${z1} bis ${z2} mm von hinten. Oben ist sie offen, unten endet sie auf Höhe ${hs}.`, s: [L('b', s, 0, s + z1, 0), L('b', s + z1, 0, s + z1, yn), L('b', s + z1, yn, s + z2, yn), L('b', s + z2, yn, s + z2, 0), L('b', s + z2, 0, s + T, 0)] },
          { n: 'Oberkante des Bodens', w: `Der Boden ist ${h1} mm hoch. Von links siehst du seine Kante vor der Wand, über die ganze Tiefe.`, s: [L('b', s, y1, s + T, y1)] },
          { n: 'Kante der abgeschrägten Ecke', w: `Vorne links ist die Ecke weg. Dort knickt die Fläche, ${T - cy} mm von hinten. Vorne heisst hier rechts.`, s: [L('b', s + T - cy, y1, s + T - cy, h)] },
          { n: 'Bohrung verdeckt', w: `Von links liegt Material davor. Die Bohrung geht nur durch den Boden, ${bz - 5} bis ${bz + 5} mm von hinten.`, s: [L('v', s + bz - 5, y1, s + bz - 5, h), L('v', s + bz + 5, y1, s + bz + 5, h)] },
          { n: 'Mittellinie der Bohrung', w: `Sie liegt ${bz} mm von hinten und steht oben und unten über.`, s: [L('m', s + bz, y1 - 5, s + bz, h + 5)] },
        ],
        leerT: 'Das ist eine Ansicht, kein Schnitt. Also keine Schraffur.',
        beleg: { art: 'norm', text: 'Normen-Auszug, Projektionsmethode 1: Die Seitenansicht von links liegt rechts, die Draufsicht unten. Verdeckte Kanten als schmale Strichlinie. Zu diesem Teil gibt es keine Lehrerlösung.' },
      };
    },
  }),
];
