// Karte «Bolzen und axiale Sicherungen»: Gelenke mit Bolzen, Sicherungsring, Splint, Stift und Passfeder.
// Referenzen: K1083 (Gelenk mit axialen Sicherungen), K0162 (Kopfbolzen mit Scheibe und Splint).
import type { Ask, Task } from '../../../core/types';
import { bruch, L, sx, sy, type Frei, type Punkt } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

const wahl = (k: string, a: number, opts: string[], why: (string | undefined)[]): Ask => ({ kind: 'choice', k, opts, a, why });
/** Koordinaten bei waagrechter Bolzenachse, Mitte des Gelenks bei x = 0 */
const infoAchse = (x: number, y: number) => `von Mitte ${mm(Math.abs(x))} · von Achse ${mm(Math.abs(y))} (⌀${mm(2 * Math.abs(y))})`;

/** Gelenk: Bolzen ⌀d, Lasche 2B breit, Gabel aussen bei A, Bolzenende bei E; o = Oberkante Gabel, u = Ende Lasche */
interface Gelenk { d: number; B: number; A: number; E: number; o: number; u: number }
/** Sicherungsring DIN 471: Nenndurchmesser d, Dicke s, Nut ⌀d2, m breit, Ring aussen ⌀da, Bund n (gerundet, dazu die Buchwerte) */
interface Ring { d: number; s: string; d2: number; m: number; da: number; n: number; B: number; A: number; echt: string }
/** Bolzen ISO 2341 mit Kopf dk × k, Länge l, Splintloch dl bei le vom Ende; Scheibe d2 × h; Gabel W breit, Lasche 2B breit */
interface Kopf { d: number; l: number; dk: number; k: number; le: number; dl: number; d2: number; h: number; W: number; B: number; o: number; u: number; sl: string }
/** Zylinderstift ⌀d × l, c unter der Oberkante; obere Platte t, Grundloch bis z (Tiefe ab Oberkante), Kegel bis z + kg */
interface Stift { d: number; l: number; c: number; t: number; z: number; kg: number; spiel: string; ueber: string }
/** Passfeder b × h auf Welle ⌀d mit Nuttiefen t1 und t2 */
interface Feder { d: number; b: number; h: number; t1: number; t2: number }

export const BOLZEN: Task[] = [
  zeichenAufgabe<Gelenk>({
    id: 'ztb1', karte: 'bolzen', stufe: 1, familie: 'bild',
    title: 'Bolzen in Gabel und Lasche einzeichnen',
    varianten: [
      { d: 20, B: 12, A: 24, E: 28, o: 24, u: 24 },
      { d: 16, B: 10, A: 20, E: 24, o: 20, u: 21 },
      { d: 24, B: 14, A: 28, E: 32, o: 28, u: 28 },
    ],
    text: ({ d, A, E }) => `Eine Lasche (oben) ist mit einem glatten Bolzen ⌀${d} × ${2 * E} drehbar in einer Gabel befestigt. Zeichne Bolzen und Schnittflächen fertig. Der Bolzen steht links und rechts je ${E - A} mm vor. Die Lasche endet 4 mm über dem Grund der Gabel. Die Mittellinie gehört dazu. Fasen und das kleine Spiel der Passungen weglassen.`,
    tipps: ({ d }) => [
      'Schalte «Spiegeln» ein. Dann zeichnest du nur eine Seite.',
      `Beginne mit der Achse. Der Bolzen liegt ${d / 2} mm darüber und ${d / 2} mm darunter.`,
      'Verlängere die Kanten von Gabel und Lasche bis zum Bolzen. Durch den Bolzen gehen sie nicht.',
      'Wie viele Teile sind geschnitten? Ein Bolzen gehört im Längsschnitt nicht dazu.',
    ],
    fragen: () => [
      wahl('Der Bolzen hat keinen Kopf und keinen Ring. In der linken Gabelwange hat er Spiel. Die Lasche dreht sich auf dem Bolzen. Wo braucht es eine Presspassung?', 1,
        ['in der Bohrung der Lasche', 'in der rechten Gabelwange', 'im Spalt am Gabelgrund', 'an keiner dieser Stellen'],
        ['Dann könnte sich die Lasche nicht mehr auf dem Bolzen drehen.', undefined, 'Dort berührt der Bolzen nichts. Der Spalt gibt der Lasche Platz zum Drehen.', 'Dann könnte der Bolzen seitlich herausrutschen. Bolzen muss man immer axial sichern.']),
    ],
    mehr: () => ['<b>Passungen:</b> Presspassung in einer Gabelwange, sie hält den Bolzen axial. Spielpassung in der Lasche und in der anderen Gabelwange.'],
    blatt({ d, B, A, E, o, u }) {
      const r = d / 2, g = r + 6, s = u + 4, f = s + 5, b = f + 12;
      return {
        daten: [['Bolzen', `⌀${d} × ${2 * E}, mittig`], ['Lasche', `${2 * B} breit, endet ${u} unter der Achse`], ['Gabel', `${2 * A} breit, Schlitz ${2 * B}`]],
        box: [-50, -o - 18, 100, o + b + 23], snap: 1, sym: 'x', info: infoAchse,
        geg: [
          ...sx(L('b', B, -o - 13, B, -g)), ...sx(L('b', B, g, B, s)), ...sx(L('b', B, -o, A, -o)), ...sx(L('b', A, -o, A, -g)), ...sx(L('b', A, g, A, f)), ...sx(L('b', A, f, A + 10, f)), ...sx(L('b', A + 10, f, A + 10, b)),
          L('b', -B, s, B, s), bruch(-o - 13, -B, B, 3, 1, true), bruch(b, -A - 10, A + 10, 5, 1.2, true),
        ],
        text: [[B + 3, -o - 7, 'Lasche'], [-A - 3, -o + 2, 'Gabel', 'end']],
        sol: [
          { n: 'Mittellinie', w: 'Jedes runde Teil bekommt eine Mittellinie. Sie steht auf beiden Seiten vor.', s: [L('m', -E - 3, 0, E + 3, 0)] },
          { n: `Bolzen ⌀${d} × ${2 * E}`, w: 'Den Bolzen schneidet man längs nicht. Man sieht ihn ganz. Darum ist sein Umriss durchgehend breit.', s: [...sy(L('b', -E, r, E, r)), ...sx(L('b', E, -r, E, r))] },
          { n: 'Kanten bis an den Bolzen', w: 'Die Kanten von Gabel und Lasche enden am Bolzen. Der Bolzen verdeckt den Rest.', s: [...sx(L('b', B, -g, B, -r)), ...sx(L('b', B, r, B, g)), ...sx(L('b', A, -g, A, -r)), ...sx(L('b', A, r, A, g))] },
          { n: 'Ende der Lasche', w: 'Die Lasche darf den Gabelgrund nicht berühren. Sonst klemmt sie beim Drehen.', s: [L('b', -B, u, B, u)] },
          { n: 'Lasche schraffiert', w: 'Über und unter dem Bolzen ist es dasselbe Teil. Also gleiche Richtung.', h: [[0, -g], [0, r + 5]], hg: 'A' },
          { n: 'Gabel gegengleich schraffiert', w: 'Gabel und Lasche berühren sich. Darum verschiedene Richtungen. Beide Wangen gehören zur Gabel, also gleich.', h: [[-(A + B) / 2, -g], [(A + B) / 2, -g], [0, f + 5]], hg: 'B', nicht: 'A' },
        ],
        leer: [[0, r / 2], [0, -r / 2], [0, u + 2]], leerT: 'Bolzen oder Spalt schraffiert. Einen Bolzen schneidet man längs nicht.',
        beleg: { art: 'buch', text: 'Bolzenverbindungen als Gelenk (KRBK 2, Kap. 5.1.4). Bauteil und Masse sind eigene. Vereinfacht: ohne Fasen.' },
      };
    },
  }),
  zeichenAufgabe<Ring>({
    id: 'ztb2', karte: 'bolzen', stufe: 2, familie: 'bild',
    title: 'Bolzen mit zwei Sicherungsringen sichern',
    varianten: [
      { d: 40, s: '1,75', d2: 38, m: 2, da: 46, n: 4, B: 12, A: 22, echt: 'Nut ⌀37,5 × 1,85, Ringbreite b 4,4, Bund mindestens 3,8' },
      { d: 50, s: '2', d2: 47, m: 2, da: 57, n: 5, B: 14, A: 26, echt: 'Nut ⌀47 × 2,15, Ringbreite b 5,1, Bund mindestens 4,5' },
    ],
    text: ({ d }) => `Der Bolzen ⌀${d} hat überall Spiel. So rutscht er heraus. Sichere ihn links und rechts mit einem Sicherungsring für Wellen. Zeichne die Nuten, die Ringe, die Bolzenenden und die Mittellinie fertig. Die Ringe liegen direkt an der Gabel an und füllen die Nut ganz aus. Fasen weglassen. Schraffieren musst du nichts. Du darfst die Ringe oben schraffieren oder schwärzen, unten nicht.`,
    tipps: ({ m, n, A }) => [
      'Schalte «Spiegeln» ein. Dann zeichnest du nur eine Seite.',
      'Die Nut beginnt genau an der Aussenseite der Gabel. Nur so hat der Bolzen kein grosses axiales Spiel.',
      `Zähle von der Mitte nach aussen: Gabel ${A}, Nut ${m}, Bund ${n}. Das Bolzenende liegt bei ${A + m + n} mm.`,
      'Die Nut läuft rund um den Bolzen. Welche zwei Kanten siehst du darum quer über den ganzen Bolzen?',
    ],
    fragen: ({ d, s, d2 }) => [
      wahl('Welche Bezeichnung hat der Ring in der Stückliste?', 2,
        [`Sicherungsring DIN 472-${d}×${s}`, `Sicherungsring DIN 471-${d2}×${s}`, `Sicherungsring DIN 471-${d}×${s}`, `Sicherungsring DIN 472-${d2}×${s}`],
        ['DIN 472 gilt für Bohrungen. Hier sitzt der Ring auf dem Bolzen.', `⌀${d2} ist die Nut. In der Bezeichnung steht der Durchmesser des Bolzens.`, undefined, `DIN 472 gilt für Bohrungen. Und ⌀${d2} ist die Nut, nicht der Bolzen.`]),
    ],
    mehr: ({ d, s }) => [`<b>Bezeichnung:</b> Sicherungsring DIN 471-${d}×${s}. DIN 471 gilt für Wellen und Bolzen, dann folgen Durchmesser und Ringdicke.`],
    blatt({ d, d2, m, da, n, B, A, echt }) {
      const r = d / 2, i = d2 / 2, a = da / 2, x = A + m, E = x + n, o = r + 14, s = o + 4, b = s + 14;
      return {
        daten: [['Nut (gerundet)', `⌀${d2}, ${m} breit`], ['Ring', `aussen ⌀${da}, ${m} breit gezeichnet`], ['Bund neben der Nut', `${n} breit`], ['Gabel', `${2 * A} breit`]],
        box: [-46, -o - 16, 92, o + b + 20], snap: Number.isInteger(i) && Number.isInteger(a) ? 1 : 0.5, sym: 'x', info: infoAchse,
        geg: [
          ...sx(L('b', B, -o - 11, B, -r)), ...sx(L('b', B, r, B, s)), ...sx(L('b', B, -o, A, -o)), ...sx(L('b', A, -o, A, -r)), ...sx(L('b', A, r, A, b)),
          L('b', -B, s, B, s), L('b', -B, o, B, o), ...sy(L('b', -A, r, A, r)), bruch(-o - 11, -B, B, 3, 1, true), bruch(b, -A, A, 4, 1.2, true),
        ],
        gh: [[0, -r - 5, 1], [0, r + 5, 1], [-(A + B) / 2, -r - 5, -1], [(A + B) / 2, -r - 5, -1], [0, s + 5, -1]],
        text: [[B + 3, -o - 6, 'Lasche'], [-A - 3, o + 8, 'Gabel', 'end'], [0, -8, 'Bolzen', 'middle']],
        sol: [
          { n: 'Kanten der Nuten', w: 'Die Nut läuft rundum. Beide Kanten gehen darum quer über den ganzen Bolzen.', s: [...sx(L('b', A, -r, A, r)), ...sx(L('b', x, -r, x, r))] },
          { n: `Nutgrund ⌀${d2}`, w: 'In der Nut ist der Bolzen dünner. Die Bolzenkante ist dort unterbrochen.', s: [...sx(L('b', A, -i, x, -i)), ...sx(L('b', A, i, x, i))] },
          { n: 'Sicherungsringe oben und unten', w: 'Der Ring sitzt in der Nut und steht über den Bolzen vor. Er liegt aussen an der Gabel an und hält den Bolzen.', s: [-1, 1].flatMap((v) => [...sx(L('b', x, v * r, x, v * a)), ...sx(L('b', A, v * a, x, v * a))]) },
          { n: 'Bolzenenden mit Bund', w: `Neben der Nut bleiben ${n} mm stehen. Dieser Bund stützt den Ring. Das Tabellenbuch gibt dafür ein Mindestmass an.`, s: [...sx(L('b', x, -r, E, -r)), ...sx(L('b', x, r, E, r)), ...sx(L('b', E, -r, E, r))] },
          { n: 'Mittellinie', w: 'Der Bolzen ist rund. Die Mittellinie steht auf beiden Seiten vor.', s: [L('m', -E - 3, 0, E + 3, 0)] },
        ],
        leer: [[0, r / 2], [0, -r / 2], [0, o + 2], [A + m / 2, (r + a) / 2], [-A - m / 2, (r + a) / 2]], leerT: 'Der Bolzen bleibt ohne Schraffur. Beim Sicherungsring schraffiert oder schwärzt man nur eine Seite, hier oben.',
        schwarz: [[A + m / 2, -(r + a) / 2], [-A - m / 2, -(r + a) / 2]],
        beleg: { art: 'buch', text: `Gelenk mit Sicherungsringen (KRBK 2, Kap. 5.1.4), Darstellung der Ringe nach TopDesign S. 156. Tabellenbuch S. 287 (PDF-Ausgabe S. 279): ${echt}. Hier auf ganze mm gerundet, Ring aussen = Nut-⌀ + 2 · b.` },
      };
    },
  }),
  zeichenAufgabe<Kopf>({
    id: 'ztb3', karte: 'bolzen', stufe: 3, familie: 'bild',
    title: 'Kopfbolzen mit Scheibe und Splint',
    varianten: [
      { d: 16, l: 60, dk: 25, k: 4.5, le: 6, dl: 4, d2: 24, h: 3, W: 48, B: 12, o: 22, u: 20, sl: '4×28' },
      { d: 20, l: 70, dk: 30, k: 5, le: 8, dl: 5, d2: 30, h: 4, W: 54, B: 13, o: 26, u: 24, sl: '5×32' },
      { d: 24, l: 75, dk: 36, k: 6, le: 9, dl: 6, d2: 37, h: 4, W: 58, B: 14, o: 30, u: 28, sl: '6,3×36' },
    ],
    text: ({ d, l, sl }) => `Zeichne die Bolzenverbindung im Schnitt fertig: Bolzen mit Kopf ISO 2341-B-${d}×${l}, Scheibe ISO 8738-${d}, Splint ISO 1234-${sl}. Der Kopf liegt links an der Gabel an, die Scheibe rechts. Dann folgt der Splint. Er steht oben und unten je 6 mm über den Bolzen vor. Zeichne vom Splint nur, was man sieht, vereinfacht ohne Rundungen. Die Mittellinie des Bolzens gehört dazu. Fasen, Passungsspiel und verdeckte Kanten weglassen.`,
    tipps: ({ d, l, le, W }) => [
      'Schalte «Spiegeln» ein. Dann zeichnest du nur die obere Hälfte.',
      'Reihenfolge von links nach rechts: Kopf, Gabel, Scheibe, Splint, Bolzenende.',
      `Die Bolzenlänge ${l} zählt ohne Kopf, also ab der linken Seite der Gabel. Das Ende liegt darum ${l} − ${W / 2} = ${l - W / 2} mm rechts der Mitte.`,
      `Die Mitte vom Splint liegt ${le} mm vor dem Bolzenende.`,
      `Die Scheibe schneidet man nicht. Sie verdeckt darum den Bolzen ⌀${d}. Die Bolzenkante ist dort unterbrochen.`,
    ],
    fragen: () => [
      wahl('Wohin gehört bei Bolzen mit Kopf die Scheibe?', 0,
        ['nur auf die Seite vom Splint', 'nur auf die Seite vom Kopf', 'auf beide Seiten der Gabel', 'zwischen Gabel und Lasche'],
        [undefined, 'Der Kopf liegt selbst breit an. Er braucht keine Scheibe.', 'Auf der Kopfseite ist sie überflüssig. Der Kopf liegt selbst breit an.', 'Dort würde sie den Splint nicht stützen. Der Splint könnte an der Gabel scheuern.']),
      wahl('Der Bolzen hat h11, die Bohrung H11. Was für eine Passung ist das?', 1,
        ['Übergangspassung', 'Spielpassung', 'Übermasspassung'],
        ['Bei H11/h11 ist der Bolzen nie grösser als die Bohrung.', undefined, 'Bei H11/h11 ist der Bolzen nie grösser als die Bohrung. Das Gelenk soll sich drehen.']),
    ],
    mehr: () => ['<b>Scheibe:</b> nur auf der Seite vom Splint. Sie gibt dem Splint eine glatte Anlage.', '<b>Passung H11/h11:</b> Spielpassung. Das Gelenk ist beweglich. Den Bolzen halten Kopf und Splint.'],
    blatt({ d, l, dk, k, le, dl, d2, h, W, B, o, u, sl }) {
      const r = d / 2, w = W / 2, E = l - w, p = E - le, q = dl / 2, g = r + 5, s = u + 4, b = s + 12;
      return {
        daten: [['Kopf', `⌀${dk} × ${mm(k)}`], ['Bolzen', `⌀${d}, ${l} lang ohne Kopf`], ['Scheibe', `⌀${d2} × ${h}`], ['Splint', `${dl} breit, Mitte ${le} vor dem Bolzenende`], ['Gabel', `${W} breit, Schlitz ${2 * B}`]],
        box: [-w - k - 10, -o - 18, W + k + 40, o + b + 22], snap: [k, dk / 2, d2 / 2, q].every(Number.isInteger) ? 1 : 0.5, sym: 'y', info: infoAchse,
        geg: [
          ...sx(L('b', B, -o - 13, B, -g)), ...sx(L('b', B, g, B, s)), ...sx(L('b', B, -o, w, -o)), ...sx(L('b', w, -o, w, b)),
          L('b', -B, s, B, s), L('b', -B, u, B, u), bruch(-o - 13, -B, B, 3, 1, true), bruch(b, -w, w, 4, 1.2, true),
        ],
        text: [[B + 3, -o - 7, 'Lasche'], [w + 3, b - 2, 'Gabel']],
        sol: [
          { n: 'Mittellinie', w: 'Sie geht vom Kopf bis über das Bolzenende hinaus.', s: [L('m', -w - k - 3, 0, E + 3, 0)] },
          { n: `Bolzenkopf ⌀${dk}`, w: 'Der Kopf liegt links an der Gabel an. So kann der Bolzen nicht nach rechts rutschen.', s: [...sy(L('b', -w - k, dk / 2, -w, dk / 2)), L('b', -w - k, -dk / 2, -w - k, dk / 2)] },
          { n: `Bolzenschaft ⌀${d} in Gabel und Lasche`, w: 'Der Schaft geht ungeschnitten durch alle drei Bohrungen.', s: sy(L('b', -w, r, w, r)) },
          { n: 'Innenkanten bis an den Bolzen', w: 'Die Kanten zwischen Gabel und Lasche enden am Bolzen.', s: [...sx(L('b', B, -g, B, -r)), ...sx(L('b', B, r, B, g))] },
          { n: `Scheibe ⌀${d2} × ${h}`, w: 'Die Scheibe liegt rechts an der Gabel an. Sie ist nicht geschnitten. Ihre Kante geht darum vor dem Bolzen durch.', s: [...sy(L('b', w, d2 / 2, w + h, d2 / 2)), L('b', w + h, -d2 / 2, w + h, d2 / 2)] },
          { n: 'Bolzenende', w: `Das Ende liegt ${l} mm von der Auflage des Kopfs entfernt.`, s: [...sy(L('b', w + h, r, E, r)), L('b', E, -r, E, r)] },
          { n: 'Splint oben und unten', w: 'Der Splint steckt quer im Bolzen. Im Bolzen sieht man ihn nicht. Er hält die Scheibe. So kann der Bolzen nicht nach links rutschen.', s: [...sy(L('b', p - q, r, p - q, r + 6)), ...sy(L('b', p + q, r, p + q, r + 6)), ...sy(L('b', p - q, r + 6, p + q, r + 6))] },
          { n: 'Lasche schraffiert', w: 'Über und unter dem Bolzen gleich, denn es ist dasselbe Teil.', h: [[0, -g], [0, r + 4]], hg: 'A' },
          { n: 'Gabel gegengleich schraffiert', w: 'Gabel und Lasche berühren sich. Darum verschiedene Richtungen.', h: [[-(w + B) / 2, -g], [(w + B) / 2, -g], [0, s + 5]], hg: 'B', nicht: 'A' },
        ],
        auch: [L('m', p, -r - 9, p, r + 9)],
        leer: [[0, r / 2], [0, -r / 2], [-w - k / 2, 3], [w + h / 2, 3], [E - 1.5, 3], [p, r + 3], [p, -r - 3], [0, u + 2]], leerT: 'Bolzen, Scheibe und Splint schneidet man nicht. Sie bleiben ohne Schraffur.',
        beleg: { art: 'buch', text: `Bolzenverbindung mit Scheibe und Splint (Machine World, Aufgabe 2.3.6; Roloff/Matek S. 80). Masse nach Tabellenbuch S. 244, 247 und 250. Vereinfacht: Splint ${sl} ohne Kopf und ohne gespreizte Enden${dl === 6 ? ', Splintloch 6 statt 6,3' : ''}.` },
      };
    },
  }),
  zeichenAufgabe<{ d: 40 }>({
    id: 'ztb4', karte: 'bolzen', stufe: 3, familie: 'fehler',
    title: 'Seilrolle auf Bolzen: vier Fehler',
    varianten: [{ d: 40 }],
    text: () => 'Eine Seilrolle dreht sich auf einem Bolzen mit Kopf. In der Zeichnung stecken <b>vier Fehler</b>: Einmal stimmt die Funktion nicht, dreimal die Darstellung. Radiere falsche Linien weg und ergänze, was fehlt. Schraffieren musst du nichts.',
    tipps: () => [
      'Funktion: Schiebe den Bolzen in Gedanken nach links und nach rechts. Was hält ihn auf?',
      'Schau dann nur den Bolzen an. Er ist ungeschnitten und liegt vor der Gabel und der Rolle. Welche Linie dürfte dort nicht sein?',
      'Am Übergang vom Kopf zum Schaft ändert der Durchmesser. Was gehört an jeden Absatz?',
      'Prüfe zuletzt die Linienarten.',
    ],
    fragen: () => [
      wahl('Was passiert im Betrieb, solange die Sicherung fehlt?', 3,
        ['Der Bolzen rutscht nach rechts heraus.', 'Die Rolle rutscht nach links heraus.', 'Die Rolle klemmt an der Gabel fest.', 'Der Bolzen rutscht nach links heraus.'],
        ['Nach rechts hält ihn der Kopf links an der Gabel.', 'Die Rolle ist zwischen den zwei Gabelwangen gefangen.', 'Zwischen Rolle und Gabel bleiben auf jeder Seite 2 mm Luft.', undefined]),
    ],
    mehr: () => ['<b>Ohne Ring:</b> Der Kopf hält nur gegen Rutschen nach rechts. Nach links ist der Bolzen frei und rutscht heraus.'],
    blatt: () => ({
      daten: [['Bolzen', '⌀40, Kopf ⌀52 × 6'], ['Nut', '⌀38, 2 breit'], ['Sicherungsring', 'aussen ⌀46, 2 breit gezeichnet'], ['Rolle', '⌀84 × 28'], ['Gabel', '52 breit, Schlitz 32']],
      box: [-46, -65, 92, 113], snap: 1, sym: 'y', radier: true, info: infoAchse,
      geg: [
        // Gabel mit Platte
        L('b', -38, -58, 38, -58), ...sx(L('b', 38, -58, 38, -50)), ...sx(L('b', 26, -50, 38, -50)), ...sx(L('b', 26, -50, 26, -20)), ...sx(L('b', 26, 20, 26, 28)), ...sx(L('b', 16, 28, 26, 28)), ...sx(L('b', 16, -46, 16, -20)), ...sx(L('b', 16, 20, 16, 28)), L('b', -16, -46, 16, -46),
        // Rolle mit Seilrille
        ...sx(L('b', 14, -42, 14, -20)), ...sx(L('b', 14, 20, 14, 42)), ...[-1, 1].flatMap((v) => [...sx(L('b', 8, 42 * v, 14, 42 * v)), ...sx(L('b', 5, 35 * v, 8, 42 * v)), L('b', -5, 35 * v, 5, 35 * v)]),
        // Bolzen mit Kopf und Nut
        ...sy(L('b', -26, 20, 26, 20)), ...sy(L('b', -32, 26, -26, 26)), L('b', -32, -26, -32, 26), L('b', 26, -20, 26, 20), L('b', 28, -20, 28, 20), ...sy(L('b', 26, 19, 28, 19)), ...sy(L('b', 28, 20, 32, 20)), L('b', 32, -20, 32, 20),
        // Fehler
        L('b', 16, -20, 16, 20, { f: 1 }), L('b', -35, 0, 35, 0, { f: 3 }),
      ],
      gh: [[0, -28, 1], [0, 28, 1], [-21, -35, -1], [-21, 24, -1], [21, 24, -1]],
      text: [[0, -60.5, 'Gabel', 'middle'], [18, 40, 'Rolle'], [-2, -8, 'Bolzen', 'middle']],
      sol: [
        { n: 'Sicherungsring fehlte', w: 'Funktionsfehler: Die Nut war leer. Der Bolzen konnte nach links herausrutschen. Der Ring sitzt in der Nut und liegt an der Gabel an.', s: [...sy(L('b', 28, 20, 28, 23)), ...sy(L('b', 26, 23, 28, 23))] },
        { n: 'Kante der Gabel lief durch den Bolzen', w: 'Der Bolzen liegt vor der Gabel und verdeckt diese Kante. Sie endet am Bolzen.', s: [] },
        { n: 'Kante am Kopf fehlte', w: 'Am Absatz wechselt der Durchmesser. Dort läuft eine breite Volllinie über den ganzen Kopf.', s: [L('b', -26, -20, -26, 20)] },
        { n: 'Mittellinie war eine Volllinie', w: 'Eine Achse ist keine Kante. Sie ist eine schmale Strichpunktlinie.', s: [L('m', -35, 0, 35, 0)] },
      ],
      leer: [[0, 8], [0, -8], [-29, 5], [27, 21.5], [15, -30]], leerT: 'Bolzen und Luftspalt bleiben ohne Schraffur. Den Sicherungsring schwärzt man nur auf einer Seite, hier oben.',
      schwarz: [[27, -21.5]],
      beleg: { art: 'buch', text: 'Bolzenverbindungen (KRBK 2, Kap. 5.1.4), Darstellung vom Ring nach TopDesign S. 156. Rolle und Bolzenkopf sind eigene Teile, nicht genormt. Nut und Ring nach Tabellenbuch S. 287 (PDF-Ausgabe S. 279), auf ganze mm gerundet.' },
    }),
  }),
  zeichenAufgabe<Stift>({
    id: 'ztb5', karte: 'bolzen', stufe: 2, familie: 'umgekehrt',
    title: 'Zylinderstift im Grundloch nach Massen',
    varianten: [
      { d: 20, l: 60, c: 5, t: 35, z: 70, kg: 6, spiel: '0,013', ueber: '0,021' },
      { d: 16, l: 50, c: 4, t: 30, z: 60, kg: 4.5, spiel: '0,011', ueber: '0,018' },
      { d: 12, l: 40, c: 4, t: 24, z: 49, kg: 3.5, spiel: '0,011', ueber: '0,018' },
    ],
    text: ({ d, l, c }) => `Ein Deckel (oben) wird auf der Grundplatte (unten) mit einem Zylinderstift ISO 2338-${d} m6×${l} genau positioniert. Die Bohrung geht durch den ganzen Deckel und endet als Grundloch in der Grundplatte. Der Stift sitzt oben ${c} mm tiefer als die Oberkante. Zeichne Bohrung, Stift, Mittellinie und Schnittflächen. Fasen weglassen.`,
    tipps: ({ l, c, z, kg }) => [
      'Schalte «Spiegeln» ein. Dann zeichnest du nur eine Seite.',
      'Stift und Bohrung haben denselben Nenndurchmesser. Dafür reicht eine Linie pro Seite.',
      `Rechne von der Oberkante: Der Stift endet bei ${c} + ${l} = ${c + l} mm, die volle Bohrung bei ${z} mm.`,
      `Der Bohrer hinterlässt eine Spitze von 120°. Sie ist hier ${mm(kg)} mm tief.`,
    ],
    fragen: ({ d, spiel, ueber }) => [
      wahl(`Die Bohrung hat ⌀${d} H7, der Stift m6. Was für eine Passung ist das?`, 2,
        ['Spielpassung', 'Übermasspassung', 'Übergangspassung'],
        [`Es kann auch Übermass geben, bis ${ueber} mm.`, `Es kann auch Spiel geben, bis ${spiel} mm.`, undefined]),
      wahl('Beim Einschlagen ist im Grundloch Luft eingeschlossen. Welcher Zylinderstift hilft?', 0,
        ['ein Stift mit Längsrille', 'ein Stift mit grosser Fase', 'ein Stift mit Härtung', 'ein Stift mit Rundkuppe'],
        [undefined, 'Die Fase hilft nur beim Ansetzen. Die Luft bleibt eingeschlossen.', 'Hart hält er mehr aus. Die Luft bleibt aber eingeschlossen.', 'Die Kuppe hilft nur beim Ansetzen. Die Luft bleibt eingeschlossen.']),
    ],
    mehr: ({ d, spiel, ueber }) => [`<b>⌀${d} H7/m6:</b> Übergangspassung. Höchstspiel ${spiel} mm, Höchstübermass ${ueber} mm.`, '<b>Luft im Grundloch:</b> Durch die Längsrille im Stift kann sie entweichen.'],
    blatt({ d, l, c, t, z, kg }) {
      const r = d / 2, e = c + l, u = z + kg + 11, g = r + 8;
      return {
        daten: [['Stift', `⌀${d} × ${l}, ${c} unter der Oberkante`], ['Bohrung', `⌀${d}, ${z} tief ab Oberkante`], ['Bohrspitze', `120°, ${mm(kg)} tief`], ['Deckel', `${t} dick`]],
        box: [-50, -9, 92, u + 16], snap: Number.isInteger(kg) ? 1 : 0.5, sym: 'x',
        info: (x, y) => `von Mitte ${mm(Math.abs(x))} · von oben ${mm(y)}`,
        geg: [L('b', -34, 0, 30, 0), L('b', -34, 0, -34, u), ...sx(L('b', g, t, 30, t)), L('b', -34, t, -30, t), bruch(30, 0, t), bruch(30, t, u), bruch(u, -34, 30, 4, 1.2, true)],
        text: [[-36, t / 2 + 2, 'Deckel', 'end'], [-34, u + 5.5, 'Grundplatte']],
        sol: [
          { n: 'Mittellinie', w: 'Bohrung und Stift sind rund. Die Mittellinie geht über beide hinaus.', s: [L('m', 0, -3, 0, z + kg + 3)] },
          { n: `Bohrung ⌀${d} durch beide Teile`, w: 'Deckel und Grundplatte haben denselben Durchmesser. Nur so sitzt der Stift in beiden Teilen genau.', s: sx(L('b', r, 0, r, z)) },
          { n: 'Oberes und unteres Stiftende', w: `Der Stift ist ${l} mm lang und beginnt ${c} mm unter der Oberkante.`, s: [L('b', -r, c, r, c), L('b', -r, e, r, e)] },
          { n: 'Kante am Ende der vollen Bohrung', w: 'Dort geht der Zylinder in den Kegel über. Diese Kante ist sichtbar.', s: [L('b', -r, z, r, z)] },
          { n: 'Bohrspitze 120°', w: 'Jedes gebohrte Grundloch endet mit dem Kegel vom Bohrer.', s: sx(L('b', r, z, 0, z + kg)) },
          { n: 'Trennfuge bis an den Stift', w: 'Die Teile berühren sich bis zur Bohrung. Durch den Stift geht die Fuge nicht.', s: sx(L('b', r, t, g, t)) },
          { n: 'Deckel schraffiert', w: 'Links und rechts vom Stift ist es dasselbe Teil. Also gleiche Richtung.', h: [[-r - 5, t / 2], [r + 5, t / 2]], hg: 'A' },
          { n: 'Grundplatte gegengleich schraffiert', w: 'Zwei Teile nebeneinander bekommen verschiedene Richtungen.', h: [[-r - 5, t + 8]], hg: 'B', nicht: 'A' },
        ],
        leer: [[3, t], [-3, t], [3, c / 2], [-3, c / 2], [3, (e + z) / 2], [-3, (e + z) / 2], [1, z + 1.5], [-1, z + 1.5]], leerT: 'Stift oder leere Bohrung schraffiert. Einen Stift schneidet man längs nicht.',
        beleg: { art: 'buch', text: `Passstift im Grundloch (Fachkunde Metall S. 438, TopDesign S. 159), Stiftmasse nach Tabellenbuch S. 249. Vereinfacht: ohne Fasen und ohne Absatz zwischen geriebener und vorgebohrter Bohrung${Number.isInteger(kg) ? ', Bohrspitze 6 statt 5,8 mm' : `, Bohrspitze auf ${mm(kg)} mm gerundet`}.` },
      };
    },
  }),
  zeichenAufgabe<Feder>({
    id: 'ztb6', karte: 'bolzen', stufe: 3, familie: 'umgekehrt',
    title: 'Passfeder im Querschnitt, fünffach vergrössert',
    varianten: [
      { d: 40, b: 12, h: 8, t1: 5, t2: 3.3 },
      { d: 30, b: 8, h: 7, t1: 4, t2: 3.3 },
      { d: 50, b: 14, h: 9, t1: 5.5, t2: 3.8 },
    ],
    text: ({ d, b, h }) => `Das Bild zeigt einen Ausschnitt quer durch Welle ⌀${d} und Nabe, im Massstab 5:1. Zeichne die Passfeder ${b}×${h} mit beiden Nuten ein und schraffiere die Schnittflächen. Die Anzeige unter dem Blatt nennt die <b>wirklichen</b> Masse. Du musst also nichts umrechnen. t<sub>1</sub> und t<sub>2</sub> zählen ab dem Scheitel der Welle (rotes Kreuz). Bei der Passfeder ist die Richtung der Schraffur frei.`,
    tipps: ({ b, h, t1 }) => [
      `Die Passfeder ist ${b} mm breit. Links und rechts der Mitte liegen je ${mm(b / 2)} mm.`,
      'Unten liegt die Passfeder in der Wellennut auf. Beginne darum mit dem Nutgrund der Welle.',
      `Oberkante der Passfeder: ${mm(h)} − ${mm(t1)} = ${mm(h - t1)} mm über dem Scheitel.`,
      'Die Nabennut ist etwas tiefer. Darum bleibt oben ein schmaler Spalt. Luft schraffiert man nicht.',
      'Quer geschnitten wird auch die Passfeder schraffiert.',
    ],
    fragen: ({ h, t1, t2 }) => [
      { k: 'Spalt über der Passfeder (wirkliches Mass)', unit: 'mm', v: t1 + t2 - h, tol: 0.02, d: 1 },
      wahl('Womit überträgt die Passfeder das Drehmoment?', 1,
        ['mit der Rückenfläche', 'mit den Seitenflächen', 'mit den Stirnflächen', 'mit der Bodenfläche'],
        ['Über dem Rücken ist ein Spalt. Dort berührt sie die Nabe nicht.', undefined, 'Die Stirnflächen liegen in Richtung der Achse. Sie nehmen kein Drehmoment auf.', 'Auf dem Boden liegt sie nur auf. Die Kraft wirkt in Umfangsrichtung.']),
    ],
    mehr: ({ h, t1, t2 }) => [`<b>Spalt:</b> t<sub>1</sub> + t<sub>2</sub> − h = ${mm(t1)} + ${mm(t2)} − ${mm(h)} = ${mm(t1 + t2 - h)} mm.`, '<b>Drehmoment:</b> Die Seitenflächen tragen. Der Rücken hat Spiel.'],
    blatt({ d, b, h, t1, t2 }) {
      const f = 5, R = (f * d) / 2, x = (f * b) / 2, g = f * t1, n = f * t2, o = f * (h - t1), X = 48, O = 34, U = 42;
      const tief = (q: number) => R - Math.sqrt(R * R - q * q);
      // Rand der Bruchlinie auf der Höhe der Wellenkante
      const rand = (q: number) => q + Math.sin((4 * Math.PI * (tief(X) + O)) / (O + U));
      const bogen = (von: number, bis: number): Frei => ({ a: 'b', p: Array.from({ length: 41 }, (_, i): Punkt => { const q = von + ((bis - von) * i) / 40; return [q, tief(q)]; }) });
      return {
        daten: [['Passfeder', `${b} breit, ${h} hoch`], ['Wellennut', `t₁ = ${mm(t1)}`], ['Nabennut', `t₂ = ${mm(t2)}`], ['Massstab', '5:1, Anzeige in wirklichen Massen']],
        box: [-54, -O - 6, 108, O + U + 12], snap: 0.5, sym: 'x', start: [0, 0],
        info: (p, y) => `von Mitte ${mm(Math.abs(p) / f)} · ${mm(Math.abs(y) / f)} ${y > 0 ? 'unter' : 'über'} dem Scheitel`,
        geg: [bogen(rand(-X), -x), bogen(x, rand(X)), bruch(-O, -X, X, 5, 1.2, true), bruch(U, -X, X, 5, 1.2, true), ...[-X, X].map((q) => bruch(q, -O, U, 4, 1)), L('m', 0, -O - 4, 0, U + 4)],
        text: [[-X + 4, -O + 8, 'Nabe'], [-X + 4, U - 5, 'Welle']],
        sol: [
          { n: 'Seiten von Passfeder und Nuten', w: 'Die Passfeder liegt seitlich an Welle und Nabe an. Pro Seite reicht darum eine Linie.', s: sx(L('b', x, -n, x, g)) },
          { n: `Grund der Wellennut, t₁ = ${mm(t1)}`, w: 'Hier liegt die Passfeder auf. Dafür reicht eine Linie.', s: [L('b', -x, g, x, g)] },
          { n: `Rücken der Passfeder, Höhe ${h}`, w: `Von unten gemessen ist die Passfeder ${h} mm hoch. Über den Scheitel ragt sie ${mm(h - t1)} mm hinaus.`, s: [L('b', -x, -o, x, -o)] },
          { n: `Grund der Nabennut, t₂ = ${mm(t2)}`, w: 'Die Nabennut ist tiefer, als die Passfeder vorsteht. Es bleibt ein Spalt.', s: [L('b', -x, -n, x, -n)] },
          { n: 'Welle schraffiert', w: 'Quer geschnitten wird auch die Welle schraffiert.', h: [[8, g + 8]], hg: 'A' },
          { n: 'Nabe gegengleich schraffiert', w: 'Welle und Nabe berühren sich. Darum verschiedene Richtungen.', h: [[8, -n - 6]], hg: 'B', nicht: 'A' },
          { n: 'Passfeder schraffiert', w: 'Im Querschnitt ist die Passfeder geschnitten. Nur im Längsschnitt bleibt sie ohne Schraffur. Sie berührt Welle und Nabe. Darum schraffierst du sie enger. Die App macht das von selbst.', h: [[4, 4]], eng: true },
        ],
        leer: [[4, -(o + n) / 2], [-4, -(o + n) / 2]], leerT: 'Der Spalt über der Passfeder ist Luft. Er bleibt leer.',
        beleg: { art: 'norm', text: 'Passfeder nach DIN 6885-1, Masse und Darstellung nach Tabellenbuch S. 253 und Normen-Auszug (Ausgabe 2018, S. 277).' },
      };
    },
  }),
];
