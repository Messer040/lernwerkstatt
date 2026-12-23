// Karte «Schrauben und Gewinde»: Teile im Schnitt ergänzen, Gewindefehler korrigieren.
import type { Task } from '../../../core/types';
import { bruch, K, L, sx, sy, type Linie, type ZeichnenDaten } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

/** Zylinderschraube: Kopf, Loch und Senkung nach Tabellenbuch (S. 224, 237), Kern gerundet */
interface Zyl { d: number; dk: number; k: number; dh: number; ds: number; kern: number; t1: number; t2: number; l: number }

/** Gewindesackloch: Kern Innengewinde, b = Gewindetiefe, t = Kernloch (b + Überhang TB S. 90), c = Bohrspitze */
interface Sack { d: number; kern: number; b: number; t: number; c: number; R: number; r2: number; x1: number; x2: number }
/** Loch oder Gewinde in der Draufsicht */
type Stelle = { art: 'innen' | 'stift'; d: number; kern: number } | { art: 'loch'; d: number };
/** Stiftschraube: e = Einschraubende (TB S. 219, 228), b = Gewindetiefe, t = Kernloch, c = Bohrspitze, u = Unterkante */
interface Stift { d: number; kern: number; e: number; b: number; t: number; c: number; u: number; norm: string; stoff: string; anders: [string, number] }
/** Sechskantschraube ISO 4014 mit Scheibe und Mutter: Kopf kh, Eckenmass e, Scheibe ds × h, Mutter m, Platten p1 und p2, Gewindelänge b */
interface Durch { d: number; kern: number; kh: number; e: number; dh: number; ds: number; h: number; m: number; p1: number; p2: number; l: number; b: number }
/** Sechskantschraube im Sackloch, liegend: Deckel p, Gewinde b tief, Kernloch t tief, Bohrspitze c, Gehäuse bis x2 */
interface Falsch { set: 'A' | 'B'; d: number; kern: number; kh: number; e: number; dh: number; ds: number; h: number; p: number; l: number; b: number; t: number; c: number; x2: number }
/** Senkschraube ISO 10642: Kopf dk mit Rand, Senkung d2 (TB S. 236), Platten p1 und p2 */
interface Senk { d: number; kern: number; dk: number; rand: number; d2: number; dh: number; p1: number; p2: number; l: number }

/** Gehört zu jeder Schnittzeichnung und zählt je 1 Punkt */
const DAZU = ' Mittellinie und Schraffur gehören auch dazu.';
/** Kernloch: Hinweis, wenn der gezeichnete Kern vom Bohrer-⌀ (Tabellenbuch S. 214) abweicht */
const bohrer: Record<number, number> = { 16: 14, 20: 17.5, 24: 21, 36: 32 };
const kernloch = (d: number, kern: number, t: number) => `⌀${kern}${bohrer[d] === kern ? '' : ' (gerundet)'}, ${t} tief`;
const bohrHinweis = (d: number) => `<b>Kernloch bohren:</b> Der Bohrer hat ⌀ = d − P. Bei M${d} sind das ${mm(bohrer[d])} mm (Tabellenbuch). In der Zeichnung ist der Kern gerundet.`;

const AUFGABEN_: Task[] = [
  zeichenAufgabe<Zyl>({
    id: 'zts1', karte: 'schrauben', stufe: 2, familie: 'bild',
    title: 'Schraubenverbindung im Schnitt ergänzen',
    varianten: [
      { d: 24, dk: 36, k: 24, dh: 26, ds: 40, kern: 20, t1: 45, t2: 40, l: 55 },
      { d: 20, dk: 30, k: 20, dh: 22, ds: 33, kern: 17, t1: 40, t2: 35, l: 45 },
    ],
    text: (p) => `Eine Führung (oben) ist mit einer Zylinderschraube ISO 4762 – M${p.d} × ${p.l} auf der Grundplatte (unten) befestigt. Zeichne Senkung, Bohrung, Schraube und Gewinde im Schnitt ein. Die Grundplatte hat ein durchgehendes Gewinde. Fasen, Rundungen und Innensechskant weglassen.${DAZU}`,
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
    id: 'zts2', karte: 'schrauben', stufe: 3, familie: 'fehler',
    title: 'Vier Gewindefehler finden und korrigieren',
    varianten: [{ kern: '⌀20' }],
    text: () => 'Ein Bolzen hat links ein Aussengewinde M42. Rechts ist ein Gewindesackloch M24 im Teilschnitt. In der Zeichnung stecken <b>vier Fehler</b>. Radiere falsche Linien weg und zeichne sie richtig neu. Was fehlt, zeichnest du dazu.',
    tipps: () => ['Vergleiche zuerst links: Welche Linie ist beim Aussengewinde breit?', 'Schau die Bohrung von rechts an. Welche Kanten siehst du dahinter?', 'Verfolge jede breite Linie im schraffierten Bereich. Gehört sie zu einer echten Kante?'],
    blatt: ({ kern }) => ({
      daten: [['Aussengewinde', 'M42 × 30 lang'], ['Kern aussen', '⌀36 (gerundet)'], ['Innengewinde', 'M24, 30 tief'], ['Kernloch', `${kern} (gerundet), 38 tief`], ['Bund', '⌀70 × 20']],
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
      beleg: { art: 'lehrer', text: 'Übung «Gewinde richtig oder falsch». Alle vier Fehler kommen dort vor. Das Bauteil ist ein eigenes, die Kernmasse sind gerundet. Das Kernloch hat den kurzen Überhang e₂ (Tabellenbuch S. 90).' },
    }),
  }),
  // Referenz: Normen-Auszug Fig. 82/3, Tabellenbuch «Darstellung von Gewinden», K1117
  zeichenAufgabe<Sack>({
    id: 'zts3', karte: 'schrauben', stufe: 1, familie: 'bild',
    title: 'Gewindesackloch im Schnitt zeichnen',
    varianten: [
      { d: 16, kern: 14, b: 24, t: 33, c: 4, R: 20, r2: 14, x1: 26, x2: 48 },
      { d: 20, kern: 17, b: 30, t: 41, c: 5, R: 25, r2: 17, x1: 32, x2: 57 },
      { d: 36, kern: 32, b: 45, t: 62, c: 9, R: 40, r2: 27, x1: 48, x2: 84 },
    ],
    text: (p) => `Ein Druckstück (Drehteil) ist im Vollschnitt angefangen. Von links kommt ein Gewindesackloch M${p.d}. Zeichne Mittellinie und Loch nach den Massen ein und schraffiere. Auch die <b>linke Stirnkante</b> fehlt noch. Ansenkung am Gewinde weglassen.`,
    tipps: (p) => [
      'Schalte «Spiegeln» ein. Dann zeichnest du nur die obere Hälfte.',
      'Denke in der Reihenfolge der Fertigung: Zuerst wird das Kernloch gebohrt, dann das Gewinde geschnitten.',
      `Innengewinde: Der Bohrer macht die Wand bei ⌀${p.kern}. Diese Kante ist wirklich da.`,
      'Schau von links in das Loch. Wie viele runde Kanten siehst du hinter der Schnittebene?',
    ],
    blatt({ d, kern, b, t, c, R, r2, x1, x2 }): ZeichnenDaten {
      const r = d / 2, i = kern / 2;
      return {
        daten: [['Gewinde', `M${d}, ${b} tief`], ['Kernloch', kernloch(d, kern, t)], ['Bohrspitze', `120° (${c} lang)`], ['Aussen', `⌀${2 * R} und ⌀${2 * r2}`]],
        box: [-8, -R - 6, x2 + 16, 2 * R + 12], snap: Number.isInteger(i) ? 1 : 0.5, sym: 'y',
        info: (x, y) => `von links ${mm(x)} · von Achse ${mm(Math.abs(y))}`,
        geg: [...sy(L('b', 0, R, x1, R)), ...sy(L('b', x1, R, x1, r2)), ...sy(L('b', x1, r2, x2, r2)), L('b', x2, -r2, x2, r2)],
        sol: [
          { n: 'Mittellinie', w: 'Das Druckstück ist rund. Die Mittellinie steht auf beiden Seiten über.', s: [L('m', -3, 0, x2 + 3, 0)] },
          { n: 'Linke Stirnkante geht durch', w: 'Hinter der Schnittebene sieht man den Rand des Lochs. Die Kante läuft darum auch über die Öffnung.', s: [L('b', 0, -R, 0, R)] },
          { n: `Kernloch ⌀${kern}`, w: 'Innengewinde: Der Kern ist die gebohrte Wand. Er ist breit, bis zum Ende des Kernlochs.', s: sy(L('b', 0, i, t, i)) },
          { n: `Nenndurchmesser ⌀${d}`, w: 'Innengewinde: Der Nenndurchmesser ist der Gewindegrund. Er ist schmal und so lang wie das Gewinde.', s: sy(L('s', 0, r, b, r)) },
          { n: 'Ende des Gewindes', w: 'Die nutzbare Gewindelänge endet mit einer breiten Linie. Sie geht bis zum Nenndurchmesser.', s: [L('b', b, -r, b, r)] },
          { n: 'Kante am Ende des Kernlochs', w: 'Hier geht der Zylinder in den Kegel über. Das ist eine sichtbare Kante.', s: [L('b', t, -i, t, i)] },
          { n: 'Bohrspitze 120°', w: `Die Spitze des Spiralbohrers macht am Lochende einen Kegel. Halber Kern : tan 60° gibt rund ${c} mm. Der Kegel zählt nicht zur Lochtiefe.`, s: sy(L('b', t, i, t + c, 0)) },
          { n: 'Schraffur bis zur breiten Kernlinie', w: 'Die Schraffur läuft über die schmale Linie und endet an der Kernlinie.', h: [[2, (r + R) / 2]] },
        ],
        leer: [[b / 2, i / 2], [(b + t) / 2, i / 2], [t + 1, 1]], leerT: 'Das Loch ist hohl. Dort gibt es keine Schraffur.',
        beleg: { art: 'norm', text: `Normen-Auszug «Gewindedarstellung» (SN EN ISO 6410-1). Kernloch nach Tabellenbuch S. 90 und 214, gerundet auf ⌀${kern} und ${t} mm.` },
      };
    },
    fragen: () => [{
      kind: 'choice', k: 'Warum ist das Kernloch tiefer als das Gewinde?',
      opts: ['Die Schraube dehnt sich beim Anziehen.', 'Der Gewindebohrer hat vorne einen Anschnitt.', 'Der Spiralbohrer verläuft am Lochende.', 'Das Kernloch wird so genauer rund.'], a: 1,
      why: ['Die Dehnung ist viel kleiner als 1 mm. Dafür braucht es keinen Überhang.', undefined, 'Verlaufen hat mit der Lage der Achse zu tun, nicht mit der Tiefe.', 'Die Tiefe ändert die Rundheit nicht.'],
    }],
    mehr: (p) => ['<b>Kernloch tiefer:</b> Vorne am Gewindebohrer schneiden die Zähne noch nicht voll. Darum braucht es den Grundlochüberhang (Tabellenbuch: e₁).', ...(bohrer[p.d] === p.kern ? [] : [bohrHinweis(p.d)])],
  }),
  // Referenz: Normen-Auszug Fig. 82/3 und 83/5, Tabellenbuch «Bolzen in Innengewinde»
  zeichenAufgabe<{ o: Stelle[] }>({
    id: 'zts4', karte: 'schrauben', stufe: 2, familie: 'bild',
    title: 'Vom Schnitt zur Draufsicht: Gewinde von oben',
    varianten: [
      { o: [{ art: 'innen', d: 24, kern: 21 }, { art: 'stift', d: 30, kern: 26 }, { art: 'loch', d: 22 }] },
      { o: [{ art: 'stift', d: 24, kern: 20 }, { art: 'innen', d: 30, kern: 26 }, { art: 'loch', d: 11 }] },
      { o: [{ art: 'loch', d: 26 }, { art: 'stift', d: 20, kern: 17 }, { art: 'innen', d: 20, kern: 17 }] },
    ],
    text: () => 'Oben siehst du eine Platte im Schnitt: ein leeres Gewindeloch, ein Durchgangsloch und einen eingeschraubten Gewindestift. Zeichne darunter die <b>Draufsicht</b> der drei Stellen mit Mittellinien. Die Mitten liegen genau zwischen der oberen und der unteren Plattenkante. Innensechskant am Gewindestift weglassen. Für Gewinde brauchst du auch den ¾-Kreis.',
    tipps: () => [
      'Übertrage zuerst die Mitten nach unten. Zeichne überall ein Mittellinienkreuz.',
      'Die Linienart bleibt gleich: Was im Schnitt breit ist, ist auch von oben breit.',
      'Der ¾-Kreis ist immer der Durchmesser mit der schmalen Linie.',
      'Beim Durchgangsloch gibt es kein Gewinde. Also nur ein Kreis.',
    ],
    blatt({ o }): ZeichnenDaten {
      const T = 22, Y = 62, W = 50, xs = [-33, 0, 33], geg: Linie[] = [], fuge: number[] = [-W];
      const lage = ['links', 'Mitte', 'rechts'], daten: [string, string][] = [], sol: ZeichnenDaten['sol'] = [];
      sol.push({ n: 'Mittellinienkreuze', w: 'Jedes Loch und jeder runde Körper bekommt von oben zwei gekreuzte Mittellinien.', s: o.flatMap((q, n) => { const a = Math.ceil(q.d / 2) + 3; return [L('m', xs[n] - a, Y, xs[n] + a, Y), L('m', xs[n], Y - a, xs[n], Y + a)]; }) });
      o.forEach((q, n) => {
        const x = xs[n], r = q.d / 2, paar = (a: 'b' | 's', v: number, y1: number, y2: number) => geg.push(L(a, x - v, y1, x - v, y2), L(a, x + v, y1, x + v, y2));
        geg.push(L('m', x, -12, x, T + 9));
        if (q.art === 'loch') {
          paar('b', r, 0, T);
          daten.push([`Durchgangsloch (${lage[n]})`, `⌀${q.d}`]);
          sol.push({ n: `Durchgangsloch ⌀${q.d}`, w: 'Ein glattes Loch hat nur eine Kante. Also ein breiter Vollkreis und kein ¾-Kreis.', s: [K(x, Y, r)] });
        } else if (q.art === 'innen') {
          paar('b', q.kern / 2, 0, T); paar('s', r, 0, T);
          daten.push([`Gewindeloch (${lage[n]})`, `M${q.d}, Kern ⌀${q.kern}`]);
          sol.push(
            { n: `Gewindeloch: Kern ⌀${q.kern}`, w: 'Innengewinde: Der Kern ist die Lochkante. Darum ein breiter Vollkreis.', s: [K(x, Y, q.kern / 2)] },
            { n: `Gewindeloch: Nenndurchmesser ⌀${q.d}`, w: 'Innengewinde: Der Nenndurchmesser liegt aussen als schmaler ¾-Kreis.', s: [K(x, Y, r, { a: 's', drei: true })] },
          );
        } else {
          paar('b', r, -9, T + 6); paar('s', q.kern / 2, -9, T + 6);
          geg.push(L('b', x - r, -9, x + r, -9), L('b', x - r, T + 6, x + r, T + 6));
          fuge.push(x - r, x + r);
          daten.push([`Gewindestift (${lage[n]})`, `M${q.d}, Kern ⌀${q.kern}`]);
          sol.push(
            { n: `Gewindestift: Nenndurchmesser ⌀${q.d}`, w: 'Das Aussengewinde verdeckt das Innengewinde. Der Nenndurchmesser ist der breite Vollkreis.', s: [K(x, Y, r)] },
            { n: `Gewindestift: Kern ⌀${q.kern}`, w: 'Aussengewinde: Der Kern liegt innen als schmaler ¾-Kreis.', s: [K(x, Y, q.kern / 2, { a: 's', drei: true })] },
          );
        }
      });
      fuge.push(W);
      for (let n = 0; n < fuge.length; n += 2) geg.push(L('b', fuge[n], 0, fuge[n + 1], 0), L('b', fuge[n], T, fuge[n + 1], T));
      return {
        daten, box: [-54, -14, 108, 102], snap: 1, drei: true,
        info: (x, y) => `von Plattenmitte ${mm(x)} · ${mm(Y - y)}`,
        geg: [...geg, L('b', -W, 0, -W, T), L('b', W, 0, W, T), L('b', -W, Y - 22, W, Y - 22), L('b', -W, Y + 22, W, Y + 22), L('b', -W, Y - 22, -W, Y + 22), L('b', W, Y - 22, W, Y + 22)],
        gh: [[-W + 1.5, 11, 1], [(xs[0] + o[0].d / 2 + xs[1] - o[1].d / 2) / 2, 11, 1], [(xs[1] + o[1].d / 2 + xs[2] - o[2].d / 2) / 2, 11, 1], [W - 1.5, 11, 1]],
        sol,
        auch: [L('m', -W - 2, Y, W + 2, Y)],
        leer: [[-W + 3, Y + 18]], leerT: 'Die Draufsicht ist nicht geschnitten. Also keine Schraffur.',
        beleg: { art: 'norm', text: 'Normen-Auszug «Gewindedarstellung», Stirnansicht und verschraubte Teile (SN EN ISO 6410-1). Kernmasse nach Tabellenbuch S. 214, gerundet.' },
      };
    },
  }),
  // Referenz: Normen-Auszug Fig. 83/1, Tabellenbuch «Bolzen in Innengewinde», K0138
  zeichenAufgabe<Stift>({
    id: 'zts5', karte: 'schrauben', stufe: 3, familie: 'bild',
    title: 'Stiftschraube im Sackloch zeichnen',
    varianten: [
      { d: 24, kern: 20, e: 30, b: 38, t: 51, c: 6, u: 68, norm: 'DIN 939', stoff: 'Gusseisen', anders: ['Stahl', 24] },
      { d: 20, kern: 17, e: 40, b: 48, t: 59, c: 5, u: 74, norm: 'DIN 835', stoff: 'einer Aluminiumlegierung', anders: ['Gusseisen', 25] },
      { d: 20, kern: 17, e: 20, b: 28, t: 39, c: 5, u: 54, norm: 'DIN 938', stoff: 'Stahl', anders: ['einer Aluminiumlegierung', 40] },
    ],
    text: (p) => `In ein Gehäuse aus ${p.stoff} ist eine Stiftschraube ${p.norm} – M${p.d} eingeschraubt. Der Deckel fehlt noch. Zeichne Schraube und Sackloch im Schnitt. Das Gewinde des Einschraubendes beginnt genau an der Gehäuseoberfläche. Darüber ist die Schraube glatt (⌀${p.d}, oben abgebrochen). Fase am Schraubenende weglassen.${DAZU}`,
    tipps: (p) => [
      `Zeichne zuerst die ganze Schraube bis ${p.e} mm unter die Oberfläche. Sie verdeckt alles dahinter.`,
      'Zeichne dann das Loch nur dort, wo es noch frei ist: unter der Schraube.',
      `Unter der Schraube kommen drei Abschnitte: freies Gewinde bis ${p.b}, glattes Kernloch bis ${p.t}, dann die Bohrspitze.`,
      'Am Schraubenende wechseln breit und schmal die Plätze.',
    ],
    blatt({ d, kern, e, b, t, c, u, norm }): ZeichnenDaten {
      const r = d / 2, i = kern / 2, o = -20;
      return {
        daten: [['Stiftschraube', `M${d}, Kern ⌀${kern}`], ['Einschraubende', `${e} lang`], ['Gewindeloch', `M${d}, ${b} tief`], ['Kernloch', kernloch(d, kern, t)], ['Bohrspitze', `120° (${c} hoch)`]],
        box: [-42, -28, 84, u + 40], snap: Number.isInteger(i) ? 1 : 0.5, sym: 'x',
        info: (x, y) => `von Mitte ${mm(Math.abs(x))} · unter Oberfläche ${mm(y)}`,
        geg: [bruch(o, -r, r, 2, 0.9, true), ...sx(L('b', 38, 0, 20, 0)), L('b', -38, u, 38, u), bruch(-38, 0, u), bruch(38, 0, u)],
        text: [[-38, u + 7, 'Gehäuse']],
        sol: [
          { n: 'Mittellinie', w: 'Sie geht durch die Schraube und durch das ganze Loch.', s: [L('m', 0, o - 3, 0, t + c + 3)] },
          { n: `Stiftschraube ⌀${d} mit Ende`, w: 'Aussengewinde: Der Nenndurchmesser ist breit. Die Schraube füllt das Gewindeloch, es gibt keinen Spalt.', s: [...sx(L('b', r, o, r, e)), L('b', -r, e, r, e)] },
          { n: 'Oberfläche bis an die Schraube', w: 'Die Kante des Gehäuses endet erst an der Schraube.', s: sx(L('b', 20, 0, r, 0)) },
          { n: 'Gewindegrenze an der Oberfläche', w: 'Hier wechselt die Schraube vom Gewinde zum glatten Schaft. Die Gewindegrenze ist eine breite Linie quer über die Schraube.', s: [L('b', -r, 0, r, 0)] },
          { n: 'Kernlinien der Schraube', w: 'Aussengewinde: Der Kern ist schmal. Er geht nur so weit wie das Gewinde.', s: sx(L('s', i, 0, i, e)) },
          { n: 'Freies Innengewinde', w: 'Erst unter der Schraube ist das Innengewinde sichtbar. Jetzt ist der Kern breit und der Nenndurchmesser schmal.', s: [...sx(L('b', i, e, i, b)), ...sx(L('s', r, e, r, b))] },
          { n: 'Ende des Innengewindes', w: 'Breite Linie bis zum Nenndurchmesser, wie bei jedem sichtbaren Gewindeende.', s: [L('b', -r, b, r, b)] },
          { n: 'Kernloch mit Endkante', w: 'Das glatte Kernloch geht tiefer als das Gewinde. Am Übergang zum Kegel ist eine sichtbare Kante.', s: [...sx(L('b', i, b, i, t)), L('b', -i, t, i, t)] },
          { n: 'Bohrspitze 120°', w: 'Der Kegel kommt vom Spiralbohrer.', s: sx(L('b', i, t, 0, t + c)) },
          { n: 'Gehäuse schraffiert', w: 'Links und rechts ist es dasselbe Teil und eine Fläche. Schraube und Loch bleiben leer.', h: [[-30, u / 2]] },
        ],
        leer: [[1, -10], [1, e / 2], [1, e + 2], [1, b + 2], [1, t + 1], [r - 0.5, e / 2]], leerT: 'Schraube oder Loch schraffiert. Schrauben schneidet man längs nicht.',
        beleg: { art: 'norm', text: `Normen-Auszug «Verschraubt gezeichnete Teile», Tabellenbuch S. 90, 219 und 228 (${norm}). Kern innen und aussen gleich auf ⌀${kern} gerundet.` },
      };
    },
    fragen: (p) => [{ k: `Das Gehäuse wäre aus ${p.anders[0]}. Wie lang wäre dann das Einschraubende bei M${p.d}? (Tabellenbuch, Stiftschrauben)`, unit: 'mm', v: p.anders[1], exakt: true }],
    mehr: (p) => [`<b>Einschraubende:</b> Stahl 1 · d (DIN 938), Gusseisen 1,25 · d (DIN 939), Aluminiumlegierung 2 · d (DIN 835). Gefragt: ${p.anders[1]} mm.`, bohrHinweis(p.d)],
  }),
  // Referenz: Tabellenbuch «Sechskantschraube und Mutter, vereinfacht», K0132, K1069
  zeichenAufgabe<Durch>({
    id: 'zts6', karte: 'schrauben', stufe: 2, familie: 'bild',
    title: 'Durchsteckverbindung mit Scheibe und Mutter',
    varianten: [
      { d: 24, kern: 20, kh: 15, e: 40, dh: 26, ds: 44, h: 4, m: 21.5, p1: 24, p2: 32, l: 90, b: 54 },
      { d: 20, kern: 17, kh: 12.5, e: 34, dh: 22, ds: 37, h: 3, m: 18, p1: 28, p2: 22, l: 80, b: 46 },
    ],
    text: (p) => `Lasche (oben) und Träger (unten) sind mit einer Sechskantschraube ISO 4014 – M${p.d} × ${p.l} verbunden. Der Kopf ist schon da. Zeichne den Rest im Schnitt: Löcher, Schraube, Scheibe und Mutter. Zeichne die Mutter vereinfacht wie den Kopf, ohne Fasen und Bögen.${DAZU}`,
    tipps: (p) => [
      'Beide Platten haben ein Durchgangsloch. Suche den Spalt auf beiden Seiten.',
      `Die Schraubenlänge ${p.l} zählt ab der Unterseite des Kopfs. Das Gewinde ist ${p.b} lang, vom Ende her gemessen.`,
      'Scheibe und Mutter sitzen vor der Schraube. Dort siehst du die Schraube nicht.',
      `Unter der Mutter schaut die Schraube noch ${mm(p.l - p.p1 - p.p2 - p.h - p.m)} mm heraus.`,
    ],
    blatt({ d, kern, kh, e, dh, ds, h, m, p1, p2, l, b }): ZeichnenDaten {
      const r = d / 2, i = kern / 2, P = p1 + p2, s = P + h, n = s + m, g = l - b;
      return {
        daten: [['Durchgangsloch', `⌀${dh}, beide Platten`], ['Schraube', `M${d} × ${l}, Kern ⌀${kern} (gerundet)`], ['Gewindelänge', `${b}`], ['Scheibe', `⌀${ds} × ${h}`], ['Mutter', `Eckenmass ${e} (gerundet), ${mm(m)} hoch`]],
        box: [-56, -kh - 6, 94, l + kh + 12], snap: 0.5, sym: 'x',
        info: (x, y) => `von Mitte ${mm(Math.abs(x))} · unter Kopf ${mm(y)}`,
        geg: [
          L('b', -34, 0, 34, 0), L('b', -34, P, 34, P), ...sx(L('b', 34, p1, 20, p1)), bruch(-34, 0, p1, 2), bruch(-34, p1, P, 2), bruch(34, 0, p1, 2), bruch(34, p1, P, 2),
          L('b', -e / 2, -kh, e / 2, -kh), ...sx(L('b', e / 2, -kh, e / 2, 0)), ...sx(L('b', e / 4, -kh, e / 4, 0)),
        ],
        text: [[-55, p1 / 2 + 2, 'Lasche'], [-55, p1 + p2 / 2 + 2, 'Träger']],
        sol: [
          { n: 'Mittellinie', w: 'Sie geht durch die ganze Verbindung und steht oben und unten über.', s: [L('m', 0, -kh - 3, 0, l + 3)] },
          { n: `Durchgangsloch ⌀${dh} in beiden Platten`, w: 'Keine Platte hat ein Gewinde. Der Spalt ist darum in der Lasche und im Träger sichtbar.', s: sx(L('b', dh / 2, 0, dh / 2, P)) },
          { n: `Schraube ⌀${d} mit Ende`, w: 'Sie ist zwischen Kopf und Scheibe sichtbar und nochmals unter der Mutter.', s: [...sx(L('b', r, 0, r, P)), ...sx(L('b', r, n, r, l)), L('b', -r, l, r, l)] },
          { n: 'Gewindegrenze', w: `Schraubenlänge minus Gewindelänge: ${l} − ${b} = ${g} mm unter dem Kopf. Breite Linie quer über die Schraube.`, s: [L('b', -r, g, r, g)] },
          { n: 'Kernlinien', w: 'Aussengewinde: Der Kern ist schmal. Er beginnt erst an der Gewindegrenze.', s: [...sx(L('s', i, g, i, P)), ...sx(L('s', i, n, i, l))] },
          { n: `Scheibe ⌀${ds} × ${h}`, w: 'Die Scheibe wird nicht geschnitten. Sie verdeckt die Schraube.', s: [...sx(L('b', ds / 2, P, ds / 2, s)), L('b', -ds / 2, s, ds / 2, s)] },
          { n: 'Sechskantmutter', w: `Über Eck sieht man drei Flächen. Die mittlere ist halb so breit wie das Eckenmass: ${e} : 2 = ${e / 2} mm.`, s: [...sx(L('b', e / 2, s, e / 2, n)), ...sx(L('b', e / 4, s, e / 4, n)), L('b', -e / 2, n, e / 2, n)] },
          { n: 'Trennfuge bis an die Schraube', w: 'Die Kante läuft rund um die Bohrung. Man sieht sie auch im Spalt.', s: sx(L('b', 20, p1, r, p1)) },
          { n: 'Lasche schraffiert', w: 'Links und rechts dasselbe Teil, also gleiche Richtung.', h: [[-28, p1 / 2], [28, p1 / 2]], hg: 'A' },
          { n: 'Träger gegengleich schraffiert', w: 'Zwei Teile nebeneinander bekommen verschiedene Richtungen.', h: [[-28, p1 + p2 / 2], [28, p1 + p2 / 2]], hg: 'B', nicht: 'A' },
        ],
        leer: [[1, 3], [1, P - 2], [dh / 2 - 0.4, 3], [dh / 2 - 0.4, P - 2], [1, P + 1.5], [1, s + 5], [e / 2 - 2, s + 5], [1, n + 3], [1, -4], [e / 2 - 2, -4]],
        leerT: 'Schrauben, Muttern und Scheiben schneidet man längs nicht. Im Spalt ist Luft.',
        beleg: { art: 'buch', text: `Tabellenbuch «Darstellung von Schraubenverbindungen», Masse S. 214, 220, 221, 240 und 245, gerundet (Eckenmass ${e}, Kern ⌀${kern}). Fasen weggelassen.` },
      };
    },
    fragen: () => [{
      kind: 'choice', k: 'Welche Verbindung hat im Kostenvergleich die tiefste Wertigkeit, ist also am günstigsten?',
      opts: ['Zylinderschraube versenkt, mit Mutter', 'Zylinderschraube versenkt, im Gewindeloch', 'Sechskantschraube mit Mutter', 'Sechskantschraube im Gewindeloch'], a: 2,
      why: ['Die Senkung macht sie teurer (Wertigkeit rund 1,4).', 'Senkung und Gewinde kosten beide (Wertigkeit rund 1,4).', undefined, 'Das Gewindeschneiden kostet etwas mehr (Wertigkeit rund 1,1).'],
    }],
    mehr: () => ['<b>Kosten:</b> Die Wertigkeit ist ein Faktor für die Kosten (Swissmem-Lehrmittel, Kap. 8.1). Die Sechskantschraube mit Mutter hat die Wertigkeit 1. Sie braucht nur Durchgangslöcher, keine Senkung und kein Gewinde im Bauteil.'],
  }),
  // Fehler wie in den Lehrerlösungen «Gewinde richtig/falsch» und «Schraubenverbindung im Schnitt», eigenes Teil. Referenz: K0136
  zeichenAufgabe<Falsch>({
    id: 'zts7', karte: 'schrauben', stufe: 3, familie: 'fehler',
    title: 'Vier Fehler in der Schraubenverbindung',
    varianten: [
      { set: 'A', d: 20, kern: 17, kh: 12.5, e: 34, dh: 22, ds: 37, h: 3, p: 22, l: 50, b: 32, t: 43, c: 5, x2: 82 },
      { set: 'B', d: 24, kern: 20, kh: 15, e: 40, dh: 26, ds: 44, h: 4, p: 16, l: 50, b: 38, t: 51, c: 6, x2: 86 },
    ],
    text: (p) => `Ein Deckel (links) ist mit einer Sechskantschraube ISO 4017 – M${p.d} × ${p.l} und einer Scheibe am Gehäuse aus Stahl (rechts) befestigt. In der Zeichnung stecken <b>vier Fehler</b>. Radiere falsche Linien weg und zeichne sie richtig neu. Was fehlt, zeichnest du dazu. Die Masse in der Liste stimmen. Die Schraffur passt sich von selbst an.`,
    tipps: (p) => [
      'Geh die Teile der Reihe nach durch: Deckel, Fuge, Schraube, freies Gewinde, Kernloch, Bohrspitze.',
      p.set === 'A' ? 'Vergleiche das Durchgangsloch im Deckel mit dem Mass in der Liste. Wo ist der Spalt?' : 'Schau in den Spalt zwischen Deckel und Schraube. Welche Kante müsste man dort sehen?',
      p.set === 'A' ? 'Prüfe die Linienarten vor und nach dem Schraubenende. Miss auch die Bohrspitze nach.' : 'Das Aussengewinde verdeckt das Innengewinde. Welche breiten Linien dürfen in der Schraube gar nicht sein?',
    ],
    blatt({ set, d, kern, kh, e, dh, ds, h, p, l, b, t, c, x2 }): ZeichnenDaten {
      const r = d / 2, i = kern / 2, j = h + p, B = j + b, T = j + t, a = set === 'A', H = 30;
      // richtige Linien, dann die Fehler je Satz
      const geg: Linie[] = [
        L('m', -kh - 3, 0, x2 + 3, 0), L('b', -kh, -e / 2, -kh, e / 2), L('b', 0, -ds / 2, 0, ds / 2), ...sy(L('b', -kh, e / 2, 0, e / 2)), ...sy(L('b', -kh, e / 4, 0, e / 4)),
        ...sy(L('b', 0, ds / 2, h, ds / 2)), L('b', h, -H, h, H), bruch(-H, h, j, 2, 1, true), bruch(H, h, j, 2, 1, true), bruch(-H, j, x2, 3, 1, true), bruch(H, j, x2, 3, 1, true), L('b', x2, -H, x2, H),
        ...sy(L('b', h, r, l, r)), L('b', l, -r, l, r), ...sy(L('b', B, i, T, i)), ...sy(L('b', j, H, j, a ? r : dh / 2)),
      ];
      if (a) geg.push(
        ...sy(L('v', h, i, l, i, { f: 1 })), ...sy(L('s', l, i, B, i, { f: 2 })), ...sy(L('b', l, r, B, r, { f: 2 })), L('b', B, -r, B, r), L('b', T, -i, T, i), ...sy(L('b', T, i, T + i, 0, { f: 3 })),
      ); else geg.push(
        ...sy(L('b', h, dh / 2, j, dh / 2)), ...sy(L('b', h, i, l, i, { f: 1 })), ...sy(L('b', l, i, B, i)), ...sy(L('s', l, r, B, r)), L('v', T, -i, T, i, { f: 3 }), ...sy(L('b', T, i, T + c, 0)),
      );
      return {
        daten: [['Durchgangsloch', `⌀${dh}`], ['Schraube', `M${d} × ${l}, Gewinde bis zum Kopf`], ['Kern', `⌀${kern} (gerundet)`], ['Gewindeloch', `M${d}, ${b} tief`], ['Kernloch', kernloch(d, kern, t)], ['Bohrspitze', `120° (${c} lang)`]],
        box: [-kh - 5, -34, x2 + kh + 10, 75], snap: 0.5, sym: 'y', radier: true,
        info: (x, y) => `Kopf ${mm(x)} · Fuge ${mm(x - j)} · Achse ${mm(Math.abs(y))}`,
        geg, text: [[h, 39, 'Deckel'], [x2, 39, 'Gehäuse', 'end']],
        gh: [[h + p / 2, 25, 1], [h + p / 2, -25, 1], [x2 - 3, 20, -1]],
        sol: a ? [
          { n: `Durchgangsloch ⌀${dh} fehlte`, w: 'Der Deckel hat kein Gewinde. Sein Loch ist grösser als die Schraube. Der Spalt muss sichtbar sein.', s: sy(L('b', h, dh / 2, j, dh / 2)) },
          { n: 'Kernlinie der Schraube war gestrichelt', w: 'Das Gewinde der Schraube ist sichtbar. Der Kern ist darum eine schmale Volllinie. Gestrichelt ist nur, was verdeckt ist.', s: sy(L('s', h, i, l, i)) },
          { n: 'Freies Innengewinde war vertauscht', w: 'Beim Innengewinde ist der Kern breit und der Nenndurchmesser schmal, also umgekehrt wie bei der Schraube.', s: [...sy(L('b', l, i, B, i)), ...sy(L('s', l, r, B, r))] },
          { n: 'Bohrspitze hatte 90° statt 120°', w: `Der Spiralbohrer macht einen Kegel von 120°. Er ist nur ${c} mm lang.`, s: sy(L('b', T, i, T + c, 0)) },
        ] : [
          { n: 'Trennfuge im Spalt fehlte', w: 'Die Kante läuft rund um die Bohrung. Man sieht sie bis an die Schraube.', s: sy(L('b', j, dh / 2, j, r)) },
          { n: 'Kernlinie in der Schraube war breit', w: 'Das Aussengewinde verdeckt das Innengewinde. In der Schraube gilt: Kern schmal.', s: sy(L('s', h, i, l, i)) },
          { n: 'Ende des Innengewindes fehlte', w: 'Die nutzbare Gewindelänge endet mit einer breiten Linie bis zum Nenndurchmesser.', s: [L('b', B, -r, B, r)] },
          { n: 'Kante am Kernloch-Ende war gestrichelt', w: 'Im Schnitt sieht man diese Kante. Sichtbare Kanten sind breite Volllinien.', s: [L('b', T, -i, T, i)] },
        ],
        leer: [[h + 5, 1], [l + 2, 1], [T - 2, 1], [T + 1, 1], [h + 5, r + 0.5], [-5, 1], [1.5, 1]], leerT: 'Schraube, Scheibe oder Hohlraum schraffiert.',
        beleg: { art: 'lehrer', text: 'Fehlerarten aus «Gewinde richtig oder falsch» und «Schraubenverbindung im Schnitt», Bohrspitze nach Tabellenbuch. Bauteil und Masse sind eigene.' },
      };
    },
  }),
  // Referenz: Tabellenbuch «Verbindung mit Senkschraube», S. 236 Form F
  zeichenAufgabe<Senk>({
    id: 'zts8', karte: 'schrauben', stufe: 2, familie: 'bild',
    title: 'Senkschraube: Senkung und Kopf ergänzen',
    varianten: [
      { d: 20, kern: 17, dk: 36, rand: 2, d2: 40, dh: 22, p1: 24, p2: 32, l: 50 },
      { d: 16, kern: 14, dk: 29, rand: 2.5, d2: 34, dh: 18, p1: 20, p2: 26, l: 40 },
    ],
    text: (p) => `Eine Führungsleiste (oben) ist mit einer Senkschraube ISO 10642 – M${p.d} × ${p.l} verschraubt. Unter der Fuge fehlt nur die Mittellinie. Ergänze die <b>obere Hälfte</b>: Senkung 90°, Durchgangsloch, Schraubenkopf und Schraube bis zur Fuge. Der Kopf schliesst oben bündig ab. Innensechskant weglassen.${DAZU}`,
    tipps: () => [
      '90° Senkung heisst: Die Schräge läuft auf jeder Seite unter 45°. Gleich viel nach innen wie nach unten.',
      'Der Kopf hat oben einen kurzen zylindrischen Rand. Darunter beginnt sein Kegel, auch unter 45°.',
      'Kopf und Senkung berühren sich am Kegel. Dort liegen beide auf derselben Linie.',
      'Vergiss die Kanten am Kopf nicht: am Rand und am Übergang zum Gewinde.',
    ],
    blatt({ d, kern, dk, rand, d2, dh, p1, p2, l }): ZeichnenDaten {
      const r = d / 2, i = kern / 2, k = dk / 2, t = (d2 - dh) / 2, kh = rand + k - r, u = p1 + p2;
      return {
        daten: [['Senkung', `90°, oben ⌀${d2}`], ['Durchgangsloch', `⌀${dh}${dh === 18 ? ' (gerundet)' : ''}`], ['Kopf', `⌀${dk}, Rand ${mm(rand)} hoch, dann Kegel 90°`], ['Gewinde', `M${d}, bis zum Kopf`], ['Gewindekern', `⌀${kern} (gerundet)`]],
        box: [-46, -7, 90, u + 18], snap: 0.5, sym: 'x',
        info: (x, y) => `von Mitte ${mm(Math.abs(x))} · von oben ${mm(y)}`,
        geg: [
          L('b', -32, 0, 38, 0), L('b', -32, 0, -32, p1), bruch(38, 0, p1, 2), L('b', -42, p1, -r, p1), L('b', r, p1, 38, p1), L('b', -42, p1, -42, u), L('b', -42, u, 38, u), bruch(38, p1, u, 2),
          ...sx(L('b', r, p1, r, l)), L('b', -r, l, r, l), ...sx(L('s', i, p1, i, l)), ...sx(L('b', i, l, i, u)), ...sx(L('s', r, l, r, u)),
        ],
        gh: [[-30, u - 6, -1], [30, u - 6, -1]],
        text: [[-42, u + 8, 'Grundplatte']],
        sol: [
          { n: 'Mittellinie', w: 'Sie geht durch die ganze Schraube und steht oben und unten über.', s: [L('m', 0, -3, 0, u + 3)] },
          { n: 'Senkung 90°', w: `Von ⌀${d2} schräg bis zum Durchgangsloch ⌀${dh}. Bei 45° pro Seite ist das ${mm(t)} mm tief.`, s: sx(L('b', d2 / 2, 0, dh / 2, t)) },
          { n: `Durchgangsloch ⌀${dh}`, w: 'Es beginnt am Ende der Senkung und geht bis zur Fuge. Der Spalt zur Schraube bleibt sichtbar.', s: sx(L('b', dh / 2, t, dh / 2, p1)) },
          { n: `Kopf ⌀${dk} mit Rand`, w: 'Der Kopf hat keinen scharfen Rand. Unter dem kurzen Zylinder ist eine sichtbare Kante.', s: [...sx(L('b', k, 0, k, rand)), L('b', -k, rand, k, rand)] },
          { n: 'Kopfkegel bis zum Gewinde', w: 'Der Kegel liegt an der Senkung an. Er geht unter ihr noch bis zur Schraube weiter. Am Übergang ist eine Kante.', s: [...sx(L('b', k, rand, r, kh)), L('b', -r, kh, r, kh)] },
          { n: `Schraube ⌀${d}`, w: 'Aussengewinde: Der Nenndurchmesser ist breit.', s: sx(L('b', r, kh, r, p1)) },
          { n: 'Kernlinien', w: 'Aussengewinde: Der Kern ist schmal, vom Kopf bis zum Schraubenende.', s: sx(L('s', i, kh, i, p1)) },
          { n: 'Führungsleiste gegengleich schraffiert', w: 'Links und rechts gleich, aber anders als die Grundplatte. Der Kopf bleibt leer.', h: [[-26, p1 - 4], [26, p1 - 4]], hg: 'A', nicht: -1 },
        ],
        leer: [[1, 1], [1, rand + 3], [1, p1 - 3], [k + 0.8, 0.6], [dh / 2 - 0.5, p1 - 2]], leerT: 'Schraube oder Spalt schraffiert. Schrauben schneidet man längs nicht.',
        beleg: { art: 'buch', text: `Tabellenbuch «Verbindung mit Senkschraube», Masse S. 225 und 236, gerundet (Senkung ⌀${d2}, Loch ⌀${dh}, Kopfhöhe ${mm(kh)} mm).` },
      };
    },
    fragen: (p) => [{ k: 'Wie tief ist die kegelige Senkung bis zum Durchgangsloch?', unit: 'mm', v: (p.d2 - p.dh) / 2, exakt: true }],
    mehr: (p) => [`<b>Senktiefe:</b> (⌀${p.d2} − ⌀${p.dh}) : 2 = ${mm((p.d2 - p.dh) / 2)} mm. Das gilt nur bei 90°, weil dann jede Seite unter 45° läuft.`],
  }),
];
export const SCHRAUBEN = AUFGABEN_;
