// Probeklausur «Stifte, Bolzen, Welle-Nabe» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Fragen entlang MW 2.3 und 2.4 (S. 33–52). Eigene Worte, eigene Werte.
// Normwerte: Passfeder und Nutbreiten TB S. 253, Flächenpressung TB S. 233, Stiftpassungen TB S. 105–107.
// Punkte im Aufgabentitel, total 30 P.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { bolzen as scherBild } from '../../werkstoff/festigkeit/bilder';
import { ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';
import { feder, fu, kreis, pvorh } from './rechnen';

const SRC = 'Probeklausur Stifte und Welle-Nabe (Stil Klausur, nach Machine World 2.3 und 2.4)';
type A3 = [string, boolean, string][];

/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
const vierAus = (a: A3) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, 4), w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < 4) return idx;
  }
};
const rfListe = (a: A3, idx: number[]) => idx.map((i, n) => RF(`${'abcd'[n]}) ${a[i][0]}`, a[i][1], a[i][2]));
const rfLoesung = (a: A3, idx: number[]) => idx.map((i) => `${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);

/** Einteilung nach MW S. 44 und Aufgabe 2.4.9: 0 formschlüssig, 1 vorgespannt formschlüssig, 2 kraftschlüssig. */
const GRUPPE = ['formschlüssig', 'vorgespannt formschlüssig', 'kraftschlüssig'];
const ART: [string, number, string][] = [
  ['Passfeder', 0, 'Die Seitenflächen der Feder nehmen die Nabe mit. Nichts ist verspannt.'],
  ['Keilwelle', 0, 'Die Keile der Welle greifen in die Nuten der Nabe.'],
  ['Zahnwelle', 0, 'Viele kleine Zähne greifen ineinander.'],
  ['Polygonwelle', 0, 'Das unrunde Profil nimmt die Nabe mit.'],
  ['Nasenkeil', 1, 'Der Keil verspannt Welle und Nabe und sitzt zugleich in einer Nut.'],
  ['Einlegekeil', 1, 'Er hat die Neigung 1 : 100. Beim Auftreiben verspannt er die Nabe.'],
  ['Druckhülse', 2, 'Sie wird beim Anziehen verformt und presst sich an Welle und Nabe.'],
  ['Sternscheibe', 2, 'Sie wird flach gedrückt und klemmt zwischen Welle und Nabe.'],
  ['Klemmverbindung', 2, 'Schrauben pressen die Nabe auf die Welle. Nur die Reibung hält.'],
  ['Ringfeder-Spannverbindung', 2, 'Kegelige Ringe pressen sich auf die Welle und in die Nabe.'],
];

/** MW S. 46–50. */
const NABE: A3 = [
  ['Eine Keilwelle überträgt ein grösseres Drehmoment als eine Passfeder.', true, 'Mehrere Keile teilen sich die Kraft gleichmässig am Umfang.'],
  ['Für genauen Rundlauf wählt man bei der Keilwelle die Innenzentrierung.', true, 'Das braucht man zum Beispiel bei Werkzeugmaschinen.'],
  ['Für stossartige Drehmomente wählt man bei der Keilwelle die Innenzentrierung.', false, 'Für Stösse nimmt man die Flankenzentrierung. Innenzentrierung gibt genauen Rundlauf.'],
  ['Eine Polygonwelle zentriert sich selbst und hat fast keine Kerbwirkung.', true, 'Sie hat keine Nut und keine scharfen Ecken.'],
  ['Mehr Sternscheiben hintereinander übertragen ein grösseres Drehmoment.', true, 'Jede Scheibe gibt zusätzliche Reibung.'],
  ['Eine Kegelverbindung lässt sich nachträglich axial verschieben.', false, 'Der Kegel gibt die Lage fest vor. Dafür sitzt er genau zentrisch.'],
  ['Eine geteilte Klemmnabe kann man nachträglich einbauen.', true, 'Man legt die zwei Hälften um die Welle. Die Welle bleibt eingebaut.'],
  ['Für ein Spannelement braucht die Welle eine Nut.', false, 'Die Welle bleibt glatt. Darum wird sie nicht geschwächt.'],
  ['Ein Spannelement zieht man erst an, wenn die Nabe ausgerichtet ist.', true, 'Danach sitzt die Nabe fest, axial und radial.'],
];

/** MW S. 33–39. */
const STIFT: A3 = [
  ['Für einen Zylinderstift muss man die Bohrung ausreiben.', true, 'Er braucht eine genaue Bohrung. Das kostet Zeit.'],
  ['Für einen Spannstift muss man die Bohrung ausreiben.', false, 'Er federt. Eine gebohrte Bohrung H12 genügt.'],
  ['Ein Zylinderstift hält auch bei starkem Rütteln sicher.', false, 'Er ist nicht rüttelfest. Rüttelfest sind Kerbstift und Spannstift.'],
  ['Ein Kegelstift gleicht die Lochaufweitung beim häufigen Lösen aus.', true, 'Man treibt ihn einfach etwas tiefer ein.'],
  ['Ein Kerbstift hat drei Kerbwulstpaare und hält durch Verformung.', true, 'Sie sind um 120° versetzt und verformen sich beim Eintreiben.'],
  ['Ein Abscherstift soll bei Überlast brechen.', true, 'Er ist die Sollbruchstelle und schützt teure Teile.'],
  ['Passstifte ordnet man symmetrisch an, damit die Montage einfacher wird.', false, 'Man ordnet sie asymmetrisch an. So passen die Teile nur in der richtigen Lage.'],
  ['Einen Stift im Sackloch kann man einfach von hinten ausschlagen.', false, 'Dafür braucht es ein Durchgangsloch. Sonst nimmt man einen Stift mit Innengewinde.'],
];

/** Sitz der Passfeder, Nutbreite Welle und Nabe (TB S. 253, MW S. 45). */
const SITZ = [
  { t: 'Eine Kupplungsnabe sitzt fest auf dem Wellenende.', n: 'fester Sitz', tol: 'Welle P9, Nabe P9' },
  { t: 'Eine Riemenscheibe muss man über eine lange Welle schieben. Sie soll sich leicht montieren lassen.', n: 'leichter Sitz', tol: 'Welle N9, Nabe JS9' },
];

export const KLAUSUR: Task[] = sauber([
  // 1) Einteilung (4 P), MW S. 44, Aufgabe 2.4.9
  task({
    id: 'wnk1', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Verbindungen einteilen (4 P)',
    gen: () => {
      const von = (g: number) => mischen([...ART.keys()].filter((i) => ART[i][1] === g));
      const [a, b] = von(0), [c] = von(1), [d] = von(2);
      return { i: mischen([a, b, c, d]) };
    },
    draw: () => B.profil('keilwelle', { name: true, titel: 'Beispiel: Keilwelle' }),
    text: () => 'Wie übertragen diese Welle-Nabe-Verbindungen das Drehmoment? Ordnen Sie jede der richtigen Gruppe zu.',
    asks: (p) => p.i.map((i, n): ChoiceAsk => ({ kind: 'choice', k: `${'abcd'[n]}) ${ART[i][0]}`, opts: GRUPPE, a: ART[i][1], why: GRUPPE.map((_, g) => (g === ART[i][1] ? undefined : ART[i][2])) })),
    tipps: () => ['Greift etwas ineinander oder hält nur die Reibung?', 'Vorgespannt heisst: Ein Keil mit Neigung verspannt die Teile zusätzlich.'],
    loesung: (p) => p.i.map((i, n) => `${'abcd'[n]}) ${ART[i][0]}: ${GRUPPE[ART[i][1]]}. ${ART[i][2]}`),
  }),
  // 2) Passfeder: Masse (3 P), MW S. 45, Aufgabe 2.4.6
  task({
    id: 'wnk2', karte: 'klausur', stufe: 1, familie: 'bild', src: `${SRC}; Tabelle: TB S. 253`,
    title: 'Klausur 2: Passfeder auswählen (3 P)',
    gen: () => ({ d: pick([20, 24, 28, 30, 35, 40, 42, 48, 55]), o: ord(3) }),
    draw: (p) => B.verbindung({ b: 'b', h: 'h', t1: 't_1', t2: 't_2', d1: `d_1 = ${p.d}` }),
    text: (p) => `Eine Welle hat den Durchmesser ${l(`d_1 = ${p.d} mm`)}. Suchen Sie die Passfeder nach DIN 6885-1 im Tabellenbuch. a) Wie breit ist sie? b) Wie hoch ist sie? c) Mit welchen Flächen überträgt sie das Drehmoment?`,
    asks: (p) => {
      const z = feder(p.d);
      return [
        { k: 'a) b', unit: 'mm', v: z.b, exakt: true }, { k: 'b) h', unit: 'mm', v: z.h, exakt: true },
        W('c) Tragende Flächen', p.o[0], 'mit den Seitenflächen, oben hat sie Spiel', [
          ['mit der Ober- und Unterseite, seitlich hat sie Spiel', 'So trägt ein Keil. Die Passfeder ist oben nicht in Kontakt.'],
          ['mit allen Flächen, sie sitzt überall ohne Spiel', 'Über dem Rücken ist immer Spiel. Sonst würde sie die Nabe verspannen.'],
        ]),
      ];
    },
    tipps: () => ['In der Tabelle steht «d_1 über … bis». Der obere Wert gehört noch dazu.', 'Zuerst kommt die Breite b, dann die Höhe h.'],
    loesung: (p) => {
      const z = feder(p.d);
      return [
        `a) und b) Zeile über ${z.von} bis ${z.bis} mm: ${l(`b = ${z.b} mm`)}, ${l(`h = ${z.h} mm`)}. Nuttiefe in der Welle t_1 = ${fmt(z.t1)} mm, in der Nabe t_2 = ${fmt(z.t2)} mm.`,
        `c) Die Seitenflächen tragen. Spiel am Rücken: t_1 + t_2 − h = ${fmt(z.t1 + z.t2 - z.h)} mm.`,
      ];
    },
  }),
  // 3) Passfeder: Sitz (3 P), MW S. 45, Aufgabe 2.4.10
  task({
    id: 'wnk3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC}; Toleranzen: TB S. 253`,
    title: 'Klausur 3: Sitz der Passfeder (3 P)',
    gen: () => ({ i: pick([0, 1]), o: ord(3, 3, 3) }),
    draw: () => B.verbindung({ b: 'b', titel: 'Nutbreite b in Welle und Nabe' }),
    text: (p) => `${SITZ[p.i].t} a) Welchen Sitz wählen Sie? b) Welche Toleranzen bekommen die Nutbreiten? c) Wofür ist eine Passfeder nicht geeignet?`,
    asks: (p) => {
      const z = SITZ[p.i], a = SITZ[1 - p.i];
      return [
        W('a) Sitz', p.o[0], z.n, [
          [a.n, p.i ? 'Der feste Sitz lässt sich auf einer langen Welle schlecht aufschieben.' : 'Der leichte Sitz ist für die einfache Montage auf langen Wellen gedacht.'],
          ['Gleitsitz', 'Den braucht man, wenn sich die Nabe im Betrieb verschiebt, zum Beispiel ein Schieberad.'],
        ]),
        W('b) Nutbreite', p.o[1], z.tol, [
          [a.tol, `Das gehört zum ${a.n.replace('er ', 'en ')}.`],
          ['Welle H7, Nabe m6', 'H7 ist eine Bohrung und m6 ein Stift. Nutbreiten haben den Grad 9.'],
        ]),
        W('c) Nicht geeignet', p.o[2], 'für stossartige Last und häufigen Wechsel der Drehrichtung', [
          ['für ruhige Last und eine gleich bleibende Drehrichtung', 'Genau dort passt die Passfeder gut.'],
          ['für Wellenenden und Naben, die man wieder lösen will', 'Die Passfeder ist lösbar und sitzt oft am Wellenende.'],
        ]),
      ];
    },
    tipps: () => ['Fest auf dem Wellenende oder leicht über eine lange Welle?', 'P liegt enger als N und JS.', 'Was passiert an den Seitenflächen, wenn das Moment dauernd hin und her schlägt?'],
    loesung: (p) => [
      `a) ${SITZ[p.i].n}.`, `b) ${SITZ[p.i].tol}. Zum Vergleich: ${SITZ[1 - p.i].n} mit ${SITZ[1 - p.i].tol}.`,
      'c) Bei Stössen und Wechseln schlägt die Feder in der Nut. Besser sind Keil, Zahnwelle oder ein Spannelement.',
    ],
  }),
  // 4) Passfeder rechnen (4 P)
  task({
    id: 'wnk4', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC}; Formeln: TB S. 233`,
    title: 'Klausur 4: Passfeder nachrechnen (4 P)',
    gen: () => { const [d, L] = pick([[25, 40], [28, 45], [35, 50], [40, 63], [48, 70], [55, 80]]), z = feder(d); return { d, L, M: Math.round((pick([40, 55, 70]) * (z.h - z.t1) * (L - z.b) * d) / 2000 / 10) * 10, pz: 90 }; },
    draw: (p) => { const z = feder(p.d); return B.verbindung({ form: 'A', l: `l = ${p.L}`, ltr: 'l_tr = ?', h: `h = ${z.h}`, t1: `t_1 = ${fmt(z.t1)}`, Mt: `M_t = ${p.M} N·m`, Fu: 'F_u' }); },
    text: (p) => { const z = feder(p.d); return `Ein Zahnrad sitzt mit der Passfeder DIN 6885-A ${z.b}×${z.h}×${p.L} auf einer Welle ${l(`d_1 = ${p.d} mm`)}. Es überträgt ${m(`M_t = ${fmt(p.M)} N·m`)}. Berechnen Sie a) die Umfangskraft F_u, b) die tragende Länge l_tr, c) die Flächenpressung an der Nabe, d) die Sicherheit, wenn höchstens ${p.pz} N/mm² erlaubt sind.`; },
    asks: (p) => { const z = feder(p.d), F = fu(p.M, p.d), q = pvorh(F, z.h - z.t1, p.L - z.b); return [{ k: 'a) F_u', unit: 'N', v: F }, { k: 'b) l_tr', unit: 'mm', v: p.L - z.b, exakt: true }, { k: 'c) p', unit: 'N/mm²', v: q }, { k: 'd) ν', unit: '', v: p.pz / q, tol: 0.03 }]; },
    fehler: (p) => {
      const z = feder(p.d), F = fu(p.M, p.d);
      return [
        { ask: 0, v: F / 2, msg: 'Der Hebelarm ist der Radius d_1 : 2.' },
        { ask: 1, v: p.L, msg: 'Bei Form A tragen die runden Enden nicht: l_tr = l − b.' },
        { ask: 2, v: F / (z.h * (p.L - z.b)), msg: 'In der Nabe trägt nur h − t_1, nicht die ganze Höhe.' },
        { ask: 2, v: F / ((z.h - z.t1) * p.L), msg: 'Nimm die tragende Länge l_tr, nicht l.' },
      ];
    },
    tipps: () => ['F_u = 2 · M_t : d_1 mit M_t in N·mm.', 'Form A hat runde Enden. Zieh einmal die Breite b ab.', 'p = F_u : ((h − t_1) · l_tr).'],
    loesung: (p) => {
      const z = feder(p.d), F = fu(p.M, p.d), lt = p.L - z.b, h = z.h - z.t1, q = pvorh(F, h, lt);
      return [
        `a) ${eq(`${f('F_u')} = 2 · ${m('M_t')} : ${l('d_1')} = 2 · ${fmt(p.M * 1000)} N·mm : ${p.d} mm = ${f(`${fmt(F, 0)} N`)}`)}`,
        `b) ${eq(`${l('l_tr')} = ${l('l')} − ${l('b')} = ${p.L} mm − ${z.b} mm = ${l(`${lt} mm`)}`)}`,
        `c) ${eq(`p = ${f('F_u')} : ((${l('h')} − ${l('t_1')}) · ${l('l_tr')}) = ${fmt(F, 0)} N : (${fmt(h)} mm · ${lt} mm) = ${fmt(q, 1)} N/mm²`)}`,
        `d) ${eq(`ν = p_zul : p = ${p.pz} N/mm² : ${fmt(q, 1)} N/mm² = ${fmt(p.pz / q, 2)}`)}`,
      ];
    },
  }),
  // 5) Keil (3 P), MW S. 47, Aufgabe 2.4.11
  task({
    id: 'wnk5', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 5: Keil oder Passfeder? (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.profil('keil', { titel: 'Keilverbindung' }),
    text: () => 'Eine schwere Scheibe an einem Brecher wird mit einem Keil befestigt. a) Welchen Vorteil hat der Keil hier gegenüber einer Passfeder? b) Welchen Nachteil hat er? c) Wozu dient die Nase am Nasenkeil?',
    asks: (p) => [
      W('a) Vorteil', p.o[0], 'Er verträgt Stösse und hält die Nabe auch axial fest.', [
        ['Er läuft ruhiger und hält die Nabe genau in der Mitte.', 'Umgekehrt: Der Keil drückt die Nabe aus der Mitte.'],
        ['Er lässt die Nabe gleiten und ist für Schieberäder gedacht.', 'Verspannt gleitet nichts. Für Schieberäder nimmt man eine Keilwelle oder eine Passfeder mit Gleitsitz.'],
      ]),
      W('b) Nachteil', p.o[1], 'Die Nabe sitzt nicht genau zentrisch. Das gibt eine Unwucht.', [
        ['Die Nabe hat seitlich Spiel. Sie braucht darum einen Sicherungsring.', 'Der Keil verspannt die Nabe. Sie wandert nicht.'],
        ['Die Nabe hält nur durch Formschluss. Sie wackelt darum bei Stössen.', 'Der Keil hält vor allem durch Reibung und erst danach durch Formschluss.'],
      ]),
      W('c) Nase', p.o[2], 'zum Austreiben, wenn man nur von einer Seite herankommt', [
        ['zum Begrenzen, damit der Keil bei Überlast abschert', 'Das ist die Aufgabe eines Abscherstifts.'],
        ['zum Auswuchten, damit die Nabe schneller drehen darf', 'Die Nase macht die Unwucht eher grösser.'],
      ]),
    ],
    tipps: () => ['Der Keil drückt von oben auf die Welle. Wohin rückt die Nabe?', 'Rauer Betrieb, schwere Scheiben: Was braucht man dort?'],
    loesung: () => [
      'a) Der Keil verspannt Welle und Nabe. Er verträgt stossartige, wechselnde Drehmomente und braucht keine axiale Sicherung.',
      'b) Er drückt die Nabe einseitig weg. Darum gibt es Unwucht, und die Drehzahl soll höchstens 1200 min⁻¹ sein.',
      'c) An der Nase setzt man das Werkzeug an und treibt den Keil wieder heraus.',
    ],
  }),
  // 6) Aussagen Verbindungen (4 P), MW S. 46–50
  task({
    id: 'wnk6', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 6: Profilwellen und Spannelemente (4 P)',
    gen: () => ({ i: vierAus(NABE), a: pick(['keilwelle', 'polygon', 'klemm'] as const) }),
    draw: (p) => B.profil(p.a, { name: true }),
    text: () => 'Beurteilen Sie die Aussagen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(NABE, p.i),
    tipps: () => ['Innen zentriert = genau. Über die Flanken zentriert = robust.', 'Spannelemente brauchen keine Nut.'],
    loesung: (p) => rfLoesung(NABE, p.i),
  }),
  // 7) Aussagen Stifte (4 P), MW S. 33–38, Aufgabe 2.3.5
  task({
    id: 'wnk7', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 7: Stifte, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(STIFT) }),
    draw: () => B.stifte(['zylinder', 'kegel', 'kerb', 'spann'], { namen: true }),
    text: () => 'Beurteilen Sie die Aussagen zu Stiften mit «richtig» oder «falsch».',
    asks: (p) => rfListe(STIFT, p.i),
    tipps: () => ['Volle, glatte Stifte brauchen eine genaue Bohrung.', 'Was sich beim Eintreiben verformt, hält auch beim Rütteln.'],
    loesung: (p) => rfLoesung(STIFT, p.i),
  }),
  // 8) Zylinderstift: Passung (2 P), MW S. 35
  task({
    id: 'wnk8', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC}; Abmasse: TB S. 105–107`,
    title: 'Klausur 8: Zylinderstift mit zwei Passungen (2 P)',
    gen: () => ({ d: pick([5, 6, 8, 10, 12]), o: ord(3, 3) }),
    draw: (p) => B.stiftLoch({ bohrung: `⌀${p.d} H7`, stift: `⌀${p.d} m6` }),
    text: (p) => `Ein gehärteter Zylinderstift ⌀${p.d} m6 sitzt in einer geriebenen Bohrung ⌀${p.d} H7. a) Welche Passungsart ist H7/m6? b) Oft bekommt ein Bauteil eine enge und das andere eine weite Bohrung. Warum?`,
    asks: (p) => [
      W('a) H7/m6', p.o[0], 'Übergangspassung', [
        ['Spielpassung', 'Das Feld von m6 liegt über null. Ein grosser Stift ist grösser als eine kleine Bohrung.'],
        ['Übermasspassung', 'Eine grosse Bohrung H7 ist grösser als ein kleiner Stift m6. Dann gibt es Spiel.'],
      ]),
      W('b) Grund', p.o[1], 'Der Stift bleibt beim Zerlegen in einem Teil stecken und geht nicht verloren.', [
        ['Der Stift dreht sich im Betrieb in einem Teil und wird dort weniger abgenützt.', 'Der Stift soll sich nicht drehen. Er sichert die Lage.'],
        ['Der Stift schert bei Überlast in einem Teil ab und schützt so das andere.', 'Das macht ein Abscherstift mit Sollbruchstelle.'],
      ]),
    ],
    tipps: () => ['H7 beginnt bei null und geht nach oben. m6 liegt ganz über null.', 'Denke an die Wartung: Deckel ab, Deckel drauf.'],
    loesung: () => [
      'a) Übergangspassung: Je nach Istmass gibt es Spiel oder Übermass.',
      'b) Auf der engen Seite ist der Stift eingepresst. Auf der anderen Seite hat er Spiel. So lassen sich die Teile leicht trennen.',
    ],
  }),
  // 9) Abscherung (2 P), MW S. 36, Aufgabe 2.3.9
  task({
    id: 'wnk9', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 9: Stift auf Abscherung (2 P)',
    gen: () => ({ n: pick([1, 2] as const), d: pick([5, 6, 8, 10]), t: pick([25, 35, 45]) }),
    draw: (p) => scherBild({ schnitte: p.n, d: `d = ${p.d}`, F: 'F', titel: p.n === 2 ? 'Stift in einer Gabel' : 'Stift in zwei Platten' }),
    loesungsbild: (p) => scherBild({ schnitte: p.n, d: `d = ${p.d}`, F: 'F', zeigeSchnitte: true, titel: p.n === 2 ? 'zweischnittig' : 'einschnittig' }),
    text: (p) => { const F = Math.round((p.t * p.n * kreis(p.d)) / 50) * 50; return `Ein Zylinderstift ${l(`d = ${p.d} mm`)} verbindet die Teile im Bild. Es wirkt ${f(`F = ${fmt(F)} N`)}. a) Wie gross ist die ganze Querschnittsfläche S, welche die Kraft überträgt? b) Wie gross ist die Scherspannung?`; },
    asks: (p) => { const S = p.n * kreis(p.d), F = Math.round((p.t * S) / 50) * 50; return [{ k: 'a) S', unit: 'mm²', v: S, d: 1 }, { k: 'b) τ_a', unit: 'N/mm²', v: F / S }]; },
    fehler: (p) => {
      const S = p.n * kreis(p.d), F = Math.round((p.t * S) / 50) * 50, T = p.n === 2 ? S / 2 : S * 2;
      const msg = p.n === 2 ? 'Der Stift würde an zwei Stellen abscheren. Beide Flächen zählen.' : 'Der Stift schert nur an einer Stelle ab. Es zählt eine Fläche.';
      return [{ ask: 0, v: T, msg }, { ask: 0, v: 4 * S, msg: 'Fläche aus dem Durchmesser: π · d² : 4. Das «: 4» fehlt.' }, { ask: 1, v: F / T, msg }];
    },
    tipps: () => ['Zähle im Bild, an wie vielen Stellen der Stift durchgeschnitten würde.', 'S = n · π · d² : 4, dann τ_a = F : S.'],
    loesung: (p) => {
      const S = p.n * kreis(p.d), F = Math.round((p.t * S) / 50) * 50;
      return [
        `${p.n === 2 ? 'Zweischnittig, n = 2.' : 'Einschnittig, n = 1.'}`,
        `a) ${eq(`S = n · π · ${l('d')}² : 4 = ${p.n} · π · (${p.d} mm)² : 4 = ${fmt(S, 1)} mm²`)}`,
        `b) ${eq(`τ_a = ${f('F')} : S = ${fmt(F)} N : ${fmt(S, 1)} mm² = ${fmt(F / S, 1)} N/mm²`)}`,
      ];
    },
  }),
  // 10) Bolzen (1 P), MW S. 39
  task({
    id: 'wnk10', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Was unterscheidet den Bolzen vom Stift? (1 P)',
    gen: () => ({ o: ord(3) }),
    draw: () => B.bolzenVerbindung({ namen: true }),
    text: () => 'Ein Bolzen und ein Stift sehen ähnlich aus. Was ist beim Bolzen anders?',
    asks: (p) => [W('Bolzen', p.o[0], 'Er verbindet Teile beweglich und muss axial gesichert werden.', [
      ['Er verbindet Teile starr und hält durch Übermass von selbst.', 'So sitzt ein Stift. Der Bolzen hat Spiel und kann herauswandern.'],
      ['Er verbindet Welle und Nabe und überträgt das Drehmoment.', 'Ein Bolzen ist eine kurze Achse. Er überträgt kein Drehmoment.'],
    ])],
    tipps: () => ['Denke an ein Gelenk: Gabel, Lasche und der Bolzen dazwischen.', 'Wozu dienen Scheibe und Splint?'],
    loesung: () => ['Ein Bolzen ist eine kurze Achse in einem Gelenk. Er hat Spiel, damit sich die Teile drehen. Darum braucht er eine Sicherung, zum Beispiel Scheibe und Splint.'],
  }),
]);
