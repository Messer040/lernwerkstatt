// Kapitel «Oberflächenbeschaffenheit» (umgezogen aus zeichnung/ Kap. 11, k11a–k11k, 03.12.2026).
// Alle alten Fragen übernommen, Antworten gleich lang gemacht, Zahlenaufgaben mit Zufall und Fehlwerten.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { bolzen, grundsymbole, halter, nKlassen, profil, rillen, symbolLesen, vierSymbole } from './bilder';

const o5 = (n = 8) => [...Array(n)].map(() => mische(5));
const NRA = [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.3, 12.5, 25, 50];

export const AUFGABEN: Task[] = [
  task({
    id: 'ob1', karte: 'symbole', stufe: 1, familie: 'bild', title: 'Drei Grundsymbole', src: 'alt k11a',
    gen: () => ({ o: o5() }),
    draw: () => grundsymbole(),
    text: () => 'Das Oberflächensymbol sagt, ob spanend bearbeitet werden muss.',
    asks: (p) => [
      wahl('a) Symbol 1 (mit Querstrich)', p.o[0], 'spanende Bearbeitung vorgeschrieben', [['spanende Bearbeitung verboten', 'Verboten ist es beim Kreis. Der Querstrich schliesst das Dreieck: Material wird abgetragen.'], ['Herstellverfahren freigestellt', 'Freigestellt ist das offene Grundsymbol ohne Zusatz.']]),
      wahl('b) Symbol 2 (mit Kreis)', p.o[1], 'spanende Bearbeitung verboten', [['spanende Bearbeitung vorgeschrieben', 'Das wäre der Querstrich. Der Kreis heisst: Anlieferungszustand oder spanlos (walzen, ziehen, pressen).'], ['Herstellverfahren freigestellt', 'Freigestellt ist das offene Grundsymbol.']]),
      wahl('c) Symbol 3 (offen)', p.o[2], 'Herstellverfahren freigestellt', [['spanende Bearbeitung vorgeschrieben', 'Dafür fehlt der Querstrich.'], ['Oberfläche muss poliert sein', 'Ein Verfahren stünde als Text über der Linie.']]),
      wahl('d) Welches Verfahren passt zu Symbol 2?', p.o[3], 'Walzen', [['Fräsen', 'Fräsen ist spanend.'], ['Schleifen', 'Schleifen ist spanend.']]),
      wahl('e) Ein Blechteil wird gestanzt. Welches Symbol?', p.o[4], 'keines oder das offene Grundsymbol', [['das Symbol mit Querstrich', 'Stanzen ist kein Spanen. Blechteile bekommen meist kein Symbol.'], ['das Symbol mit Kreis', 'Der Kreis verbietet spanende Bearbeitung, das ist hier nicht gemeint.']]),
    ],
    tipps: () => ['Querstrich = Material wird weggenommen.', 'Kreis = Fläche bleibt, wie sie geliefert wird (oder spanlos).', 'Offen = egal wie.'],
    loesung: () => ['1: spanend vorgeschrieben. 2: spanend verboten (spanlos, Anlieferungszustand). 3: Verfahren freigestellt.', 'Walzen, ziehen, pressen sind spanlos. Blechteile bekommen in der Regel kein Symbol.'],
  }),

  task({
    id: 'ob2', karte: 'kenngroessen', stufe: 2, familie: 'rechnen', title: 'Rz und Rmax aus einem Profil', src: 'alt k11b',
    gen: () => {
      const z = [...Array(5)].map(() => pick([4, 5, 6, 7, 8, 9, 10]));
      z[pick([0, 1, 2, 3, 4])] = pick([12, 14, 16]);
      return { z, o: o5() };
    },
    draw: (p) => profil(p.z),
    text: (p) => `Ein Taster misst 5 Einzelmessstrecken. Die Einzelrautiefen sind ${p.z.map((v, i) => `Z${i + 1} = ${v}`).join(', ')} µm. Berechne a) Rz und b) Rmax.`,
    asks: (p) => [
      { k: 'a) Rz', unit: 'µm', v: p.z.reduce((a, b) => a + b, 0) / 5, d: 1 },
      { k: 'b) Rmax', unit: 'µm', v: Math.max(...p.z), d: 0 },
      wahl('c) Warum ist Rmax unsicher?', p.o[0], 'Ein einzelner Kratzer macht ihn gross', [['Er ist immer kleiner als Rz', 'Rmax ist immer gleich gross oder grösser als Rz.'], ['Er hat keine feste Einheit', 'Rmax steht wie Rz in µm.']]),
      wahl('d) Ra ist …', p.o[1], 'der Mittelwert der Abweichungen', [['die grösste Einzelrautiefe', 'Das ist Rmax.'], ['die Summe aller Einzelrautiefen', 'Rz ist der Mittelwert der Z, nicht die Summe.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.z.reduce((a, b) => a + b, 0), msg: 'Das ist die Summe. Rz ist der Mittelwert: Summe : 5.' }],
    tipps: () => ['Rz = Mittelwert der fünf Einzelrautiefen.', 'Rmax = grösste Einzelrautiefe.', 'Ra = mittlere Abweichung von der Mittellinie, ruhiger als Rmax.'],
    loesung: (p) => {
      const s = p.z.reduce((a, b) => a + b, 0);
      return [`a) Rz = (${p.z.join(' + ')}) : 5 = ${s} : 5 = <b>${fmt(s / 5, 1)} µm</b>`, `b) Rmax = grösstes Z = <b>${Math.max(...p.z)} µm</b>`, 'c) Ein Ausreisser bestimmt Rmax. d) Ra ist der arithmetische Mittelwert der Profilabweichungen.'];
    },
  }),

  task({
    id: 'ob3', karte: 'kenngroessen', stufe: 1, familie: 'bild', title: 'Rauheitsklassen N und Ra', src: 'alt k11c',
    gen: () => ({ n: pick([4, 5, 6, 7, 8, 9, 10]), o: o5() }),
    draw: () => nKlassen(),
    text: (p) => `Alte Rauheitsklassen: Jede Klasse verdoppelt Ra etwa. a) Wie gross ist Ra bei N${p.n}?`,
    asks: (p) => [
      { k: `a) Ra von N${p.n}`, unit: 'µm', v: NRA[p.n - 1], d: 3, tol: 0.01 },
      wahl('b) Welche Fläche ist feiner?', p.o[0], 'Ra 0,4', [['Ra 6,3', 'Grösserer Ra-Wert = rauere Fläche.'], ['beide gleich', 'Ra 0,4 ist rund 16-mal feiner.']]),
      wahl('c) Ein Lagersitz braucht Ra 0,4. Welches Verfahren?', p.o[1], 'Längsschleifen', [['Bohren ins Volle', 'Bohren erreicht etwa Ra 6,3 bis 12,5.'], ['Wasserstrahlschneiden', 'Wasserstrahl erreicht etwa Ra 6,3 bis 25.']]),
    ],
    fehler: (p) => [{ ask: 0, v: NRA[p.n], msg: `Eine Klasse daneben. N${p.n} ist die ${p.n}. Spalte von links.` }],
    tipps: () => ['N1 = 0,025 µm, dann verdoppelt sich Ra etwa pro Klasse.', 'N6 = 0,8 µm ist eine gute Merkhilfe.', 'Kleiner Ra-Wert = glatte Fläche = teure Bearbeitung.'],
    loesung: (p) => [`a) N${p.n} = <b>${fmt(NRA[p.n - 1], 3)} µm</b>`, 'b) Ra 0,4 ist feiner. c) Nur Schleifen erreicht Ra 0,4 sicher (Ra 0,2 bis 0,8).'],
  }),

  task({
    id: 'ob4', karte: 'symbole', stufe: 2, familie: 'bild', title: 'Wo steht was am Symbol?', src: 'alt k11d',
    gen: () => ({ o: o5() }),
    draw: () => symbolLesen(),
    text: () => 'Lies das vollständige Oberflächensymbol. Die Buchstaben A–D zeigen die Positionen.',
    asks: (p) => [
      wahl('a) Die Zahl 0,25 links (A) ist …', p.o[0], 'die Bearbeitungszugabe in mm', [['der Ra-Wert in µm', 'Der Ra-Wert steht unter der langen Linie (C).'], ['die Rillentiefe in mm', 'Eine Rillentiefe gibt man nicht so an.']]),
      wahl('b) Das Zeichen ⊥ unten (B) ist …', p.o[1], 'die Rillenrichtung', [['eine Rechtwinkligkeit', 'Das wäre ein Toleranzrahmen. Am Oberflächensymbol ist es die Rillenrichtung.'], ['die geforderte Härte', 'Härte steht nicht im Oberflächensymbol.']]),
      { k: 'c) Ra-Wert (C)', unit: 'µm', v: 2.5, tol: 0.001 },
      wahl('d) «gefräst» über der Linie (D) ist …', p.o[2], 'das Fertigungsverfahren', [['der Werkstoff', 'Der Werkstoff steht im Schriftfeld.'], ['eine Wärmebehandlung', 'Möglich wäre auch eine Behandlung, hier steht aber ein Verfahren.']]),
    ],
    tipps: () => ['Links neben dem Symbol: Zugabe. Unten rechts: Rillenrichtung.', 'Unter der langen Linie: Kennwert wie Ra.', 'Über der langen Linie: Verfahren oder Behandlung.'],
    loesung: () => ['A: Bearbeitungszugabe 0,25 mm. B: Rillenrichtung ⊥. C: Ra 2,5 µm. D: Verfahren «gefräst».'],
  }),

  task({
    id: 'ob5', karte: 'symbole', stufe: 2, familie: 'bild', title: 'Rillenrichtung: =, ⊥, X, M, C, R', src: 'alt k11e',
    gen: () => ({ o: o5() }),
    draw: () => rillen(),
    text: () => 'Die Rillenrichtung sagt, wie die Bearbeitungsspuren zur Projektionsebene liegen.',
    asks: (p) => [
      wahl('a) = bedeutet', p.o[0], 'parallel zur Projektionsebene', [['senkrecht zur Projektionsebene', 'Das ist ⊥.'], ['gekreuzt in zwei Richtungen', 'Das ist X.']]),
      wahl('b) X bedeutet', p.o[1], 'gekreuzt in zwei Richtungen', [['radial zur Mitte', 'Das ist R.'], ['mehrere Richtungen', 'Das ist M.']]),
      wahl('c) C bedeutet', p.o[2], 'etwa kreisförmig um die Mitte', [['parallel zur Projektionsebene', 'Das ist =.'], ['gekreuzt in zwei Richtungen', 'Das ist X.']]),
      wahl('d) M bedeutet', p.o[3], 'mehrere Richtungen, ungeordnet', [['Mitte der Fläche', 'M steht für «multidirektional».'], ['Messfläche', 'M steht für mehrere Richtungen.']]),
    ],
    tipps: () => ['= und ⊥ beziehen sich auf die Projektionsebene.', 'X sieht man beim Honen, C beim Plandrehen.', 'M: Läppen, ohne Richtung.'],
    loesung: () => ['= parallel, ⊥ senkrecht, X gekreuzt (Honen), M mehrere Richtungen (Läppen), C kreisförmig (Plandrehen, Dichtflächen), R radial.'],
  }),

  task({
    id: 'ob6', karte: 'symbole', stufe: 2, familie: 'umgekehrt', title: 'Welches Symbol passt zur Beschreibung?', src: 'alt k11f',
    gen: () => ({ fall: pick([0, 1, 2, 3]) }),
    draw: () => vierSymbole(),
    text: (p) => `Welches Symbol passt? <b>${['Spanend, Ra höchstens 3,2 µm', 'Spanlos fertigen, Ra höchstens 3,2 µm', 'Verfahren beliebig, Ra höchstens 3,2 µm', 'Spanend, Ra zwischen 0,8 und 3,2 µm'][p.fall]}</b>`,
    asks: (p) => {
      const W = ['Querstrich = spanend, ein Höchstwert.', 'Kreis = spanlos.', 'Offenes Grundsymbol = Verfahren freigestellt.', 'Zwei Werte: oben der Höchstwert, unten der Mindestwert.'];
      return [{ kind: 'choice' as const, k: 'Symbol', opts: ['A', 'B', 'C', 'D'], a: p.fall, why: W.map((w, i) => (i === p.fall ? undefined : `${'ABCD'[i]}: ${w}`)) }];
    },
    tipps: () => ['Zuerst die Art: Querstrich, Kreis oder offen?', 'Dann die Werte: einer oder zwei?', 'Zwei Werte = Bereich zwischen Mindest- und Höchstwert.'],
    loesung: (p) => [`Richtig ist <b>${'ABCD'[p.fall]}</b>.`, 'A: spanend, Ra ≤ 3,2. B: spanlos, Ra ≤ 3,2. C: frei, Ra ≤ 3,2. D: spanend, Ra 0,8 bis 3,2.'],
  }),

  task({
    id: 'ob7', karte: 'regeln', stufe: 1, familie: 'begruenden', title: 'Wo kommt kein Symbol hin?', src: 'alt k11g',
    gen: () => ({ o: o5() }),
    text: () => 'Ohne besondere Anforderung erhalten einige Elemente kein Oberflächensymbol. Braucht das Element ein eigenes Symbol?',
    asks: (p) => [
      wahl('a) Gewinde M8', p.o[0], 'nein, kein eigenes Symbol', [['ja, immer ein eigenes Symbol', 'Gewinde, Fasen, Senkungen und gebohrte Löcher fallen unter die Sammelangabe.']]),
      wahl('b) Fase 1 × 45°', p.o[1], 'nein, kein eigenes Symbol', [['ja, immer ein eigenes Symbol', 'Fasen und Kantenbruch bekommen kein Symbol.']]),
      wahl('c) Lagersitz ⌀30 k6', p.o[2], 'ja, immer ein eigenes Symbol', [['nein, kein eigenes Symbol', 'Ein Lagersitz ist eine Funktionsfläche. Er braucht immer eine Angabe (z. B. Ra 0,8).']]),
      wahl('d) Wie müssen Symbole lesbar sein?', p.o[3], 'von unten oder von rechts', [['nur von oben', 'Wie Masszahlen: von unten oder von rechts.'], ['beliebig gedreht', 'Nein, die Regel gilt wie bei Masszahlen.']]),
    ],
    tipps: () => ['Was keine Funktion hat, fällt unter die Sammelangabe.', 'Funktionsflächen (Passungen, Lagersitze) brauchen eine eigene Angabe.', 'Lesbar wie Masszahlen.'],
    loesung: () => ['Kein Symbol: Gewinde, Fasen, Senkungen, Kantenbruch, gebohrte Löcher.', 'Eigenes Symbol: Funktionsflächen wie der Lagersitz.', 'Lesbar von unten oder von rechts. Die Spitze zeigt von aussen auf die Fläche oder Masshilfslinie.'],
  }),

  task({
    id: 'ob8', karte: 'regeln', stufe: 2, familie: 'bild', title: 'Bolzen: wahr oder falsch?', src: 'alt k11h',
    gen: () => ({ o: o5() }),
    draw: () => bolzen(),
    text: () => 'Ein Bolzen aus blankgezogenem Rundstahl ⌀16 hat Gewinde M12 an beiden Enden. Die Sammelangabe ist Ra 12,5 (Ra 6,3). Die Stirnfläche hat Ra 6,3.',
    asks: (p) => {
      const WF = ['wahr', 'falsch'];
      const wf = (k: string, r: 0 | 1, why: string) => ({ kind: 'choice' as const, k, opts: WF, a: r, why: WF.map((_, i) => (i === r ? undefined : why)) });
      void p;
      return [
        wf('a) Bei den Gewinden muss Ra 12,5 eingetragen werden.', 1, 'Gewinde bekommen kein Symbol. Es gilt die Sammelangabe.'),
        wf('b) Die Fasen bekommen kein eigenes Symbol.', 0, 'Fasen bekommen kein Symbol.'),
        wf('c) Alle Flächen ohne eigenes Symbol haben höchstens Ra 12,5.', 0, 'Die Sammelangabe gilt für alle Flächen ohne eigenes Symbol.'),
        wf('d) Die Stirnfläche darf auch Ra 3,2 haben.', 0, 'Ra 6,3 ist ein Höchstwert. Feiner ist erlaubt.'),
      ];
    },
    tipps: () => ['Die Sammelangabe steht beim Schriftfeld.', 'In der Klammer stehen die Abweichungen, die in der Zeichnung vorkommen.', 'Ein einzelner Ra-Wert ist ein Höchstwert.'],
    loesung: () => ['a) falsch: Gewinde ohne Symbol. b) wahr. c) wahr. d) wahr: Ra 6,3 ist der Höchstwert, feiner geht immer.'],
  }),

  task({
    id: 'ob9', karte: 'regeln', stufe: 2, familie: 'umgekehrt', title: 'Welche Rauheit braucht die Funktion?', src: 'alt k11i',
    gen: () => ({ o: o5() }),
    text: () => 'Wähle eine sinnvolle Rauheit nach der Funktion. So fein wie nötig, nicht feiner.',
    asks: (p) => [
      wahl('a) Lagersitz einer Welle (k6)', p.o[0], 'Ra 0,4 bis 0,8', [['Ra 6,3 bis 12,5', 'Zu rau: Die Spitzen setzen sich, die Passung lockert sich.'], ['Ra 12,5 bis 25', 'Viel zu rau für eine Passung.']]),
      wahl('b) Sichtfläche eines gesägten Rahmens', p.o[1], 'Ra 12,5 bis 25', [['Ra 0,1 bis 0,2', 'Viel zu fein, das kostet unnötig Zeit.'], ['Ra 0,4 bis 0,8', 'Zu fein ohne Funktion.']]),
      wahl('c) Dichtfläche eines Flansches', p.o[2], 'Ra 1,6 bis 3,2 mit Rillen C', [['Ra 1,6 bis 3,2 mit Rillen R', 'Radiale Riefen bilden Kanäle nach aussen. Kreisförmige (C) dichten besser.'], ['Ra 25 bis 50 mit Rillen C', 'Viel zu rau für eine Dichtfläche.']]),
    ],
    tipps: () => ['Passungen und Lager: fein.', 'Ohne Funktion: grob, das spart Zeit und Geld.', 'Dichtflächen: Riefen dürfen keine Kanäle nach aussen bilden.'],
    loesung: () => ['a) Lagersitz Ra 0,4–0,8. b) Sichtfläche ohne Funktion Ra 12,5–25. c) Dichtfläche Ra 1,6–3,2, Rillenrichtung C (kreisförmig).'],
  }),

  task({
    id: 'ob10', karte: 'kenngroessen', stufe: 1, familie: 'fehler', title: 'Fehler finden: µm oder mm?', src: 'alt k11j',
    gen: () => ({ ra: pick([0.4, 0.8, 1.6, 3.2]), o: o5() }),
    text: (p) => `Ein Lernender schreibt in den Arbeitsplan: «Zapfen ⌀20 schleifen auf Ra ${fmt(p.ra)} mm.»`,
    asks: (p) => [
      wahl('a) Was ist falsch?', p.o[0], 'Ra steht in µm, nicht in mm', [['Ra so fein kann man nicht schleifen', 'Schleifen erreicht Ra 0,2 bis 0,8 problemlos.'], ['Es müsste Rz statt Ra heissen', 'Ra ist richtig. Falsch ist die Einheit.']]),
      { k: `b) Ra ${fmt(p.ra)} µm in mm`, unit: 'mm', v: p.ra / 1000, d: 4 },
    ],
    fehler: (p) => [{ ask: 1, v: p.ra / 100, msg: 'Zwischen µm und mm liegt der Faktor 1000, nicht 100.' }],
    tipps: () => ['Ra-Werte stehen immer in µm.', '1 mm = 1000 µm.', 'µm in mm: durch 1000.'],
    loesung: (p) => [`a) Ra wird in µm angegeben. ${fmt(p.ra)} mm wäre 1000-mal zu grob, etwa wie gesägt.`, `b) ${fmt(p.ra)} µm : 1000 = <b>${fmt(p.ra / 1000, 4)} mm</b>`],
  }),

  task({
    id: 'ob11', karte: 'regeln', stufe: 3, familie: 'fehler', title: 'Halter: Welche Angaben sind falsch?', src: 'alt k11k (nach Top Design 7)',
    gen: () => ({}),
    draw: () => halter(),
    text: () => 'Ein Halter aus blankgezogenem Flachstahl. Ober- und Unterseite bleiben im Anlieferungszustand. Der Zapfen ⌀20 h6 wird gedreht und geschliffen. Die Bohrung ⌀12 wird nur gebohrt. Prüfe jede Nummer: Welche Regel ist verletzt, oder ist sie richtig?',
    asks: () => {
      const R = ['richtig eingetragen', 'nie an die Mittellinie', 'von unten oder rechts lesbar', 'Spitze von aussen auf die Fläche', 'gebohrte Löcher ohne Symbol', 'Anlieferungszustand: nicht spanend', 'Sammelangabe passt nicht'];
      const q = (k: string, r: number, why: string) => ({ kind: 'choice' as const, k, opts: R, a: r, why: R.map((_, i) => (i === r ? undefined : why)) });
      return [
        q('1 (Ra 0,8 am Zapfen)', 0, 'Nummer 1 ist richtig: Der Zapfen ist dort bemasst, die Spitze zeigt von aussen, lesbar von unten.'),
        q('2 (Spitze auf der Mittellinie)', 1, 'Symbole gehören an Flächen oder Masshilfslinien, nie an Mittellinien.'),
        q('3 (Ra 1,6 an der Bohrung)', 4, 'Die Bohrung wird nur gebohrt. Gebohrte Löcher bekommen kein Symbol.'),
        q('4 (Kreis auf der Oberseite)', 0, 'Nummer 4 ist richtig: Die Oberseite bleibt im Anlieferungszustand.'),
        q('5 (unten, auf dem Kopf)', 2, 'Die Schrift steht auf dem Kopf. An Unterseiten mit einer Bezugslinie eintragen.'),
        q('6 (spanend an der Unterseite)', 5, 'Die Unterseite bleibt im Anlieferungszustand. Ein Querstrich verlangt aber spanende Bearbeitung.'),
        q('7 (Sammelangabe)', 6, 'In der Klammer fehlt das Kreis-Symbol, das in der Zeichnung vorkommt.'),
      ];
    },
    tipps: () => ['Zuerst den Text lesen: Was bleibt roh, was wird gebohrt, was geschliffen?', 'Dann jede Nummer: Ort, Leserichtung, Art des Symbols.', 'Die Sammelangabe muss alle anderen Symbole der Zeichnung in Klammern nennen.'],
    loesung: () => ['1 richtig. 2 an der Mittellinie. 3 Bohrung ohne Symbol. 4 richtig. 5 auf dem Kopf. 6 spanend statt Anlieferungszustand (und Spitze von innen). 7 Kreis-Symbol fehlt in der Klammer.'],
  }),
];
