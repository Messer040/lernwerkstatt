// Kapitel «Oberflächenbeschaffenheit» (umgezogen aus zeichnung/ Kap. 11, k11a–k11k, 03.12.2026).
// Alle alten Fragen übernommen, Antworten gleich lang gemacht, Zahlenaufgaben mit Zufall und Fehlwerten.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { ergaenzung } from './vertieft';
import { bolzen, cutoff, grundsymbole, gussteil, halter, nKlassen, profil, raRechteck, rillen, ringsum, symbolLesen, vierSymbole, zpZv } from './bilder';

const o5 = (n = 8) => [...Array(n)].map(() => mische(5));
const NRA = [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.3, 12.5, 25, 50];
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Einzelmessstrecke Lr = Grenzwellenlänge λc in mm nach dem Ra-Wert (Auszug, wie Bild cutoff).
 *  Buchprobe NA Tab. 93/1: Ra 3,2 → Lr 2,5 mm, Ln 12,5 mm; Ra 50 → Lr 8 mm, Ln 40 mm. Regelwert NA 2.8.2.1.2: Ra 0,4 → Lr 0,8 mm, Ln 4 mm.
 *  FK S. 46: Ra 1,5 µm gehört zu λc 0,8 mm (Bereich 0,1 bis 2 µm). */
export const lrVonRa = (ra: number) => (ra <= 0.1 ? 0.25 : ra <= 2 ? 0.8 : ra <= 10 ? 2.5 : 8);
const LR_TXT = (lr: number) => fmt(lr, 2);

/** Hinweis zu Rmax (Abgleich Nr. 13): alter Name, im NA und TB nicht mehr enthalten. */
const RMAX_NEU = 'Rmax ist ein alter Name. Normen-Auszug und Tabellenbuch nennen ihn nicht mehr. Nicht verwechseln: «Rzmax 10» heisst Rz höchstens 10 µm nach der max-Regel. Neu nach ISO 21920 (GPS-Guide): Die Reihe ersetzt auch die alte Norm für Kenngrössen (ISO 4287).';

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
      wahl('d) Welches Verfahren passt zu Symbol 2?', p.o[3], 'Walzen', [['Fräsen', 'Fräsen ist spanend.'], ['Schleifen', 'Schleifen ist spanend.'], ['Drehen', 'Drehen ist spanend.']]),
      wahl('e) Ein Blechteil bleibt, wie das Blech geliefert wird. Welches Symbol?', p.o[4], 'das Symbol mit Kreis', [['das Symbol mit Querstrich', 'Der Querstrich verlangt Materialabtrag. Das Blech bleibt aber im Anlieferungszustand.'], ['das offene Grundsymbol', 'Offen heisst: Verfahren frei. Hier ist Materialabtrag aber unzulässig.']]),
    ],
    tipps: () => ['Querstrich = Material wird weggenommen.', 'Kreis = Fläche bleibt, wie sie geliefert wird (oder spanlos).', 'Offen = egal wie.'],
    loesung: () => ['1: spanend vorgeschrieben. 2: spanend verboten (spanlos, Anlieferungszustand). 3: Verfahren freigestellt.', 'Walzen, ziehen, pressen sind spanlos. Guss-, Walz-, Schmiede- und Blechteile im Anlieferungszustand bekommen den Kreis.'],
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
      wahl('c) Warum ist Rmax unsicher?', p.o[0], 'Ein einzelner Kratzer macht ihn gross', [['Er ist immer kleiner als Rz', 'Rmax ist immer gleich gross oder grösser als Rz.'], ['Er mittelt alle Spitzen weg', 'Das macht Ra. Rmax nimmt nur die grösste Einzelrautiefe.']]),
      wahl('d) Ra ist …', p.o[1], 'der Mittelwert der Abweichungen', [['die grösste Einzelrautiefe', 'Das ist Rmax.'], ['die Summe aller Einzelrautiefen', 'Rz ist der Mittelwert der Z, nicht die Summe.'], ['der Mittelwert der Einzelrautiefen', 'Das ist Rz. Ra mittelt die Abweichungen von der Mittellinie.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.z.reduce((a, b) => a + b, 0), msg: 'Das ist die Summe. Rz ist der Mittelwert: Summe : 5.' }],
    tipps: () => ['Rz = Mittelwert der fünf Einzelrautiefen.', 'Rmax = grösste Einzelrautiefe.', 'Ra = mittlere Abweichung von der Mittellinie, ruhiger als Rmax.'],
    loesung: (p) => {
      const s = p.z.reduce((a, b) => a + b, 0);
      return [`a) Rz = (${p.z.join(' + ')}) : 5 = ${s} : 5 = <b>${fmt(s / 5, 1)} µm</b>`, `b) Rmax = grösstes Z = <b>${Math.max(...p.z)} µm</b>`, 'c) Ein Ausreisser bestimmt Rmax. d) Ra ist der arithmetische Mittelwert der Profilabweichungen.', RMAX_NEU];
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
    loesung: (p) => [`a) N${p.n} = <b>${fmt(NRA[p.n - 1], 3)} µm</b>`, 'b) Ra 0,4 ist feiner. c) Nur Schleifen erreicht Ra 0,4 sicher (üblich Ra 0,2 bis 0,8 nach Tabellenbuch).'],
  }),

  task({
    id: 'ob4', karte: 'symbole', stufe: 2, familie: 'bild', title: 'Wo steht was am Symbol? (Positionen a–e)', src: 'alt k11d, NA 2.8.2',
    gen: () => ({ o: o5() }),
    draw: () => symbolLesen(),
    text: () => 'Lies das vollständige Oberflächensymbol. Die Buchstaben a–e zeigen die Positionen wie im Normen-Auszug.',
    asks: (p) => [
      { k: 'a) Zahlenwert der Kenngrösse an Position a', unit: 'µm', v: 3.2, tol: 0.001 },
      wahl('b) «Rz 16» an Position b ist …', p.o[0], 'eine zweite Oberflächenkenngrösse', [['der Mindestwert für den Ra-Wert', 'Ein Mindestwert hätte dieselbe Kenngrösse Ra. Hier steht Rz: eine zweite Kenngrösse.'], ['die Bearbeitungszugabe in µm', 'Die Zugabe steht links (Position e) und in mm.']]),
      wahl('c) «gefräst» an Position c ist …', p.o[1], 'das Fertigungsverfahren', [['der Werkstoff des Teils', 'Der Werkstoff steht im Schriftfeld.'], ['das Prüfverfahren', 'Position c: Fertigungsverfahren, Behandlung oder Beschichtung.'], ['die Rillenrichtung', 'Die Rillenrichtung steht an Position d, unten rechts.']]),
      wahl('d) Das Zeichen ⊥ an Position d ist …', p.o[2], 'die Richtung der Oberflächenrillen', [['eine Toleranz für Rechtwinkligkeit', 'Das wäre ein Toleranzrahmen. Am Oberflächensymbol ist es die Rillenrichtung.'], ['die Lage der Bezugsfläche', 'Bezüge stehen im Toleranzrahmen, nicht am Oberflächensymbol.']]),
      wahl('e) Die Zahl 0,25 an Position e ist …', p.o[3], 'die Bearbeitungszugabe in mm', [['der Ra-Wert in Mikrometer', 'Der Ra-Wert steht an Position a, unter der waagrechten Linie.'], ['die Rillentiefe in mm', 'Eine Rillentiefe gibt man nicht so an.'], ['die Bearbeitungszugabe in µm', 'Die Position stimmt. Die Zugabe ist aber ein Mass und steht in mm.']]),
    ],
    tipps: () => ['a: erste Kenngrösse mit Zahlenwert, b: zweite Kenngrösse (darunter).', 'c: über der Linie (Verfahren, Behandlung, Beschichtung). d: unten rechts (Rillen).', 'e: links (Bearbeitungszugabe in mm).'],
    loesung: () => ['a: Ra 3,2 µm. b: zweite Kenngrösse Rz 16 µm. c: Verfahren «gefräst». d: Rillenrichtung ⊥. e: Bearbeitungszugabe 0,25 mm.', 'Kurzzeichen und Zahl trennt man in der Zeichnung mit zwei Leerzeichen: Ra\u00a0\u00a03,2. So gibt es keine Verwechslung (z. B. mit Ra3 = drei Einzelmessstrecken).', 'Neu nach ISO 21920 (GPS-Guide): Die Rillenrichtung steht nicht mehr unten rechts, sondern über dem waagrechten Strich.'],
  }),

  task({
    id: 'ob5', karte: 'symbole', stufe: 2, familie: 'bild', title: 'Rillenrichtung: =, ⊥, X, M, C, R', src: 'alt k11e',
    gen: () => ({ o: o5() }),
    draw: () => rillen(),
    text: () => 'Das Zeichen sagt, wie die Rillen liegen. = und ⊥ beziehen sich auf die Projektionsebene der Ansicht, in der das Symbol steht.',
    asks: (p) => [
      wahl('a) = bedeutet', p.o[0], 'parallel zur Projektionsebene', [['rechtwinklig zur Projektionsebene', 'Das ist ⊥.'], ['gekreuzt in zwei schrägen Richtungen', 'Das ist X.'], ['annähernd zentrisch zur Mitte', 'Das ist C.']]),
      wahl('b) X bedeutet', p.o[1], 'gekreuzt in zwei schrägen Richtungen', [['annähernd radial zur Mitte', 'Das ist R.'], ['mehrfache Richtungen', 'Das ist M.'], ['rechtwinklig zur Projektionsebene', 'Das ist ⊥.']]),
      wahl('c) C bedeutet', p.o[2], 'annähernd zentrisch zur Mitte', [['annähernd radial zur Mitte', 'Das ist R: Rillen laufen wie Speichen zur Mitte.'], ['parallel zur Projektionsebene', 'Das ist =.'], ['mehrfache Richtungen', 'Das ist M.']]),
      wahl('d) M bedeutet', p.o[3], 'mehrfache Richtungen', [['Mitte der Fläche', 'M steht für mehrfache Richtungen (multidirektional).'], ['Messfläche', 'M steht für mehrfache Richtungen.'], ['annähernd radial zur Mitte', 'Das ist R.']]),
    ],
    tipps: () => ['= und ⊥ beziehen sich auf die Projektionsebene.', 'X sieht man beim Honen, C beim Plandrehen.', 'M: mehrfache Richtungen, also mehr als zwei.'],
    loesung: () => ['= parallel, ⊥ rechtwinklig zur Projektionsebene, X gekreuzt in zwei schrägen Richtungen (Honen), M mehrfache Richtungen, C annähernd zentrisch zur Mitte (Plandrehen, Dichtflächen), R annähernd radial zur Mitte.', 'Das Tabellenbuch zeigt noch ein siebtes Zeichen: P für Flächen ohne Rillen (ungerichtet oder muldig).', 'Neu nach ISO 21920 (GPS-Guide): Das Zeichen steht über dem waagrechten Strich. =, ⊥ und X gelten zur Richtung, die der Schnittebenen-Indikator angibt (z. B. ◁|//|A), nicht mehr zur Projektionsebene.'],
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
      wahl('a) Gewinde M8', p.o[0], 'nein, kein eigenes Symbol', [['ja, immer ein eigenes Symbol', 'Gewinde, nur gebohrte oder gestanzte Löcher und Senkungen für Schrauben bekommen kein Symbol.']]),
      wahl('b) Senkung für eine Zylinderschraube', p.o[1], 'nein, kein eigenes Symbol', [['ja, immer ein eigenes Symbol', 'Anfräsungen und Senkungen für Schrauben bekommen kein Symbol.']]),
      wahl('c) Lagersitz ⌀30 k6', p.o[2], 'ja, immer ein eigenes Symbol', [['nein, kein eigenes Symbol', 'Ein Lagersitz ist eine Funktionsfläche. Er braucht immer eine Angabe (z. B. Ra 0,8).']]),
      wahl('d) Wie müssen Symbole lesbar sein?', p.o[3], 'von unten oder von rechts', [['von oben oder von links', 'Wie Masszahlen: von unten oder von rechts.'], ['von unten oder von links', 'Von links nicht: wie Masszahlen von unten oder von rechts.'], ['von oben oder von rechts', 'Von oben nicht: wie Masszahlen von unten oder von rechts.']]),
    ],
    tipps: () => ['Was keine Funktion hat, fällt unter die Sammelangabe.', 'Funktionsflächen (Passungen, Lagersitze) brauchen eine eigene Angabe.', 'Lesbar wie Masszahlen.'],
    loesung: () => ['Kein Symbol (ohne besondere Anforderung): Gewinde, Löcher nur gebohrt oder gestanzt, Anfräsungen und Senkungen für Schrauben, Kantenbruch an Gussteilen, Kantenangaben mit Kantensymbol.', 'Eigenes Symbol: Funktionsflächen wie der Lagersitz.', 'Lesbar von unten oder von rechts. Die Spitze zeigt von aussen auf die Fläche oder Masshilfslinie.'],
  }),

  task({
    id: 'ob8', karte: 'regeln', stufe: 2, familie: 'bild', title: 'Bolzen: wahr oder falsch?', src: 'alt k11h',
    gen: () => ({ o: o5() }),
    draw: () => bolzen(),
    text: () => 'Ein Bolzen aus Rundstahl wird rundum auf ⌀16 gedreht und hat Gewinde M12 an beiden Enden. Die Sammelangabe ist Ra 12,5 (Ra 6,3). Die Stirnfläche hat Ra 6,3.',
    asks: (p) => {
      const WF = ['wahr', 'falsch'];
      const wf = (k: string, r: 0 | 1, why: string) => ({ kind: 'choice' as const, k, opts: WF, a: r, why: WF.map((_, i) => (i === r ? undefined : why)) });
      void p;
      return [
        wf('a) Bei den Gewinden muss Ra 12,5 eingetragen werden.', 1, 'Gewinde bekommen kein Symbol. Es gilt die Sammelangabe.'),
        wf('b) Die Fasen bekommen kein eigenes Symbol.', 0, 'Fasen bekommen ohne besondere Anforderung kein Symbol.'),
        wf('c) Alle Flächen ohne eigenes Symbol haben höchstens Ra 12,5.', 0, 'Die Sammelangabe gilt für alle Flächen ohne eigenes Symbol.'),
        wf('d) Die Stirnfläche darf auch Ra 3,2 haben.', 0, 'Ra 6,3 ist ein Höchstwert. Feiner ist erlaubt.'),
      ];
    },
    tipps: () => ['Die Sammelangabe steht beim Schriftfeld.', 'In der Klammer stehen die Abweichungen, die in der Zeichnung vorkommen.', 'Ein einzelner Ra-Wert ist ein Höchstwert.'],
    loesung: () => ['a) falsch: Gewinde ohne Symbol. b) wahr, solange die Fase keine besondere Anforderung hat (Schulunterlage). c) wahr. d) wahr: Ra 6,3 ist der Höchstwert, feiner geht immer.'],
  }),

  task({
    id: 'ob9', karte: 'regeln', stufe: 2, familie: 'umgekehrt', title: 'Welche Rauheit braucht die Funktion?', src: 'alt k11i',
    gen: () => ({ o: o5() }),
    text: () => 'Wähle eine sinnvolle Rauheit nach der Funktion. So fein wie nötig, nicht feiner.',
    asks: (p) => [
      wahl('a) Lagersitz einer Welle (k6)', p.o[0], 'Ra 0,4 bis 0,8', [['Ra 6,3 bis 12,5', 'Zu rau: Die Spitzen setzen sich, die Passung lockert sich.'], ['Ra 12,5 bis 25', 'Viel zu rau für eine Passung.']]),
      wahl('b) Sichtfläche eines gesägten Rahmens', p.o[1], 'Ra 12,5 bis 25', [['Ra 0,1 bis 0,2', 'Viel zu fein, das kostet unnötig Zeit.'], ['Ra 0,4 bis 0,8', 'Zu fein ohne Funktion.'], ['Ra 1,6 bis 3,2', 'Feiner als nötig. Ohne Funktion genügt die grobe Fläche.']]),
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
      wahl('a) Was ist falsch?', p.o[0], 'Ra steht in µm, nicht in mm', [['Ra so fein kann man nicht schleifen', 'Schleifen erreicht üblich Ra 0,2 bis 0,8 (Tabellenbuch).'], ['Es müsste Rz statt Ra heissen', 'Ra ist richtig. Falsch ist die Einheit.']]),
      { k: `b) Ra ${fmt(p.ra)} µm in mm`, unit: 'mm', v: p.ra / 1000, d: 4 },
    ],
    fehler: (p) => [{ ask: 1, v: p.ra / 100, msg: 'Zwischen µm und mm liegt der Faktor 1000, nicht 100.' }],
    tipps: () => ['Ra-Werte stehen immer in µm.', '1 mm = 1000 µm.', 'µm in mm: durch 1000.'],
    loesung: (p) => [`a) Ra wird in µm angegeben. ${fmt(p.ra)} mm wäre 1000-mal zu grob, viel rauer als gesägt.`, `b) ${fmt(p.ra)} µm : 1000 = <b>${fmt(p.ra / 1000, 4)} mm</b>`],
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
        q('5 (unten, auf dem Kopf)', 2, 'Die Schrift steht auf dem Kopf. An Unterseiten mit einer Hinweislinie eintragen.'),
        q('6 (spanend an der Unterseite)', 5, 'Die Unterseite bleibt im Anlieferungszustand. Ein Querstrich verlangt aber spanende Bearbeitung.'),
        q('7 (Sammelangabe)', 6, 'In der Klammer fehlt das Kreis-Symbol, das in der Zeichnung vorkommt.'),
      ];
    },
    tipps: () => ['Zuerst den Text lesen: Was bleibt roh, was wird gebohrt, was geschliffen?', 'Dann jede Nummer: Ort, Leserichtung, Art des Symbols.', 'Die Sammelangabe muss alle anderen Symbole der Zeichnung in Klammern nennen.'],
    loesung: () => ['1 richtig. 2 an der Mittellinie. 3 Bohrung ohne Symbol. 4 richtig. 5 auf dem Kopf. 6 spanend statt Anlieferungszustand (und Spitze von innen). 7 Kreis-Symbol fehlt in der Klammer.'],
  }),

  // ---- Abgleich P16 (10.12.2026): Normen-Auszug 2.8 (S. 87–94) und Fachkunde 1.4 (S. 43–46) ----

  task({
    id: 'ob12', karte: 'kenngroessen', stufe: 2, familie: 'rechnen', title: 'Rz aus Zp und Zv (fünf Einzelmessstrecken)', src: 'NA 2.8.2.1.1, FK 1.4.2',
    gen: () => {
      const zp = [...Array(5)].map(() => pick([3, 4, 5, 6, 7, 8]));
      const zv = [...Array(5)].map(() => pick([3, 4, 5, 6, 7, 8, 9]));
      return { zp, zv };
    },
    draw: (p) => zpZv(p.zp, p.zv),
    text: (p) => `Geg.: Fünf Einzelmessstrecken Lr. Höchste Profilspitze Zp und tiefstes Profiltal Zv, je ab der Mittellinie in µm: ${p.zp.map((v, i) => `Lr ${i + 1}: Zp = ${v}, Zv = ${p.zv[i]}`).join('; ')}.<br>Ges.: a) Rz1 der ersten Einzelmessstrecke, b) Rz für die Zeichnung, c) Rmax.`,
    asks: (p) => {
      const rz = p.zp.map((v, i) => v + p.zv[i]);
      return [
        { k: 'a) Rz1', unit: 'µm', v: rz[0], d: 0 },
        { k: 'b) Rz', unit: 'µm', v: sum(rz) / 5, d: 1 },
        { k: 'c) Rmax', unit: 'µm', v: Math.max(...rz), d: 0 },
      ];
    },
    fehler: (p) => {
      const rz = p.zp.map((v, i) => v + p.zv[i]);
      return [
        { ask: 0, v: p.zp[0], msg: 'Das ist nur die Spitze Zp. Rz1 = Zp + Zv: Spitze und Tal zusammen.' },
        { ask: 1, v: sum(rz), msg: 'Das ist die Summe. Rz ist der Mittelwert: Summe : 5.' },
        { ask: 1, v: sum(p.zp) / 5, msg: 'Nur die Spitzen gemittelt. Zu jeder Strecke gehört Zp + Zv.' },
        { ask: 2, v: Math.max(...p.zp), msg: 'Das ist die höchste Spitze. Rmax ist das grösste Rz einer Einzelmessstrecke.' },
      ];
    },
    tipps: () => ['Pro Einzelmessstrecke: Rzi = Zp + Zv (höchste Spitze plus tiefstes Tal).', 'Rz in der Zeichnung = Mittelwert der fünf Einzelwerte.', 'Rmax = grösstes der fünf Rzi.'],
    loesung: (p) => {
      const rz = p.zp.map((v, i) => v + p.zv[i]);
      return [
        `Rz1 = Zp + Zv = ${p.zp[0]} + ${p.zv[0]} = <b>${rz[0]} µm</b>`,
        `Rz2 … Rz5 = ${rz.slice(1).join(', ')} µm`,
        `Rz = (${rz.join(' + ')}) : 5 = ${sum(rz)} : 5 = <b>${fmt(sum(rz) / 5, 1)} µm</b>`,
        `Rmax = grösstes Rzi = <b>${Math.max(...rz)} µm</b>`,
        RMAX_NEU,
      ];
    },
  }),

  task({
    id: 'ob13', karte: 'kenngroessen', stufe: 1, familie: 'rechnen', title: 'Ra aus fünf Einzelmessstrecken', src: 'NA 2.8.2.1.1, FK 1.4.2',
    gen: () => {
      // Grösster Einzelwert deutlich über dem Mittelwert (mind. 3 %): sonst gilt der Fehlwert «Maximum» als richtig
      // (Test scheiterte selten, z. B. 2,0; 2,0; 2,0; 2,0; 1,9 → Mittel 1,98)
      let r: number[];
      do r = [...Array(5)].map(() => pick([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) / 10);
      while (Math.max(...r) <= 1.03 * (r.reduce((a, b) => a + b, 0) / 5));
      return { r, o: o5() };
    },
    draw: () => raRechteck(),
    text: (p) => `Geg.: Ein Tastschnittgerät liefert für fünf Einzelmessstrecken Ra1 bis Ra5 = ${p.r.map((v: number) => fmt(v, 1)).join('; ')} µm.<br>Ges.: a) Ra für die Zeichnung, b) Bedeutung von Ra.`,
    asks: (p) => [
      { k: 'a) Ra', unit: 'µm', v: sum(p.r) / 5, d: 2 },
      wahl('b) Ra ist die Höhe eines Rechtecks über Lr, das …', p.o[0], 'gleich viel Fläche hat wie das Profil', [['gleich hoch ist wie die höchste Spitze', 'Das wäre Zp. Ra mittelt alle Abweichungen.'], ['gleich lang ist wie die Gesamtmessstrecke', 'Das Rechteck ist so lang wie die Einzelmessstrecke Lr.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: sum(p.r), msg: 'Das ist die Summe. Ra = (Ra1 + … + Ra5) : 5.' },
      { ask: 0, v: Math.max(...p.r), msg: 'Das ist der grösste Einzelwert. In der Zeichnung gilt der Mittelwert.' },
    ],
    tipps: () => ['Die Zeichnungsangabe bezieht sich auf den Mittelwert aller Einzelmessstrecken.', 'Ra = (Ra1 + Ra2 + Ra3 + Ra4 + Ra5) : 5', 'Flächen über und unter der Mittellinie zusammen = Rechteck Ra × Lr.'],
    loesung: (p) => [
      'Formel ohne Zahlen: Ra = (Ra1 + Ra2 + Ra3 + Ra4 + Ra5) : 5',
      `a) Ra = (${p.r.map((v: number) => fmt(v, 1)).join(' + ')}) : 5 = ${fmt(sum(p.r), 1)} : 5 = <b>${fmt(sum(p.r) / 5, 2)} µm</b>`,
      'b) Ra ist der arithmetische Mittelwert der Abweichungen von der Mittellinie: ein Rechteck Ra × Lr hat gleich viel Fläche wie alle Profilflächen.',
    ],
  }),

  task({
    id: 'ob14', karte: 'messen', stufe: 2, familie: 'rechnen', title: 'Einzel- und Gesamtmessstrecke', src: 'NA 2.8.2.1.2, Tab. 93/1, FK 1.4.3',
    gen: () => ({ ra: pick([0.05, 0.4, 0.8, 1.6, 3.2, 6.3, 12.5, 25, 50]), n: pick([5, 5, 3, 1]) }),
    draw: () => cutoff(),
    text: (p) => `Geg.: Zeichnungsangabe <b>${p.n === 5 ? 'Ra' : `Ra${p.n}`} ${fmt(p.ra)}</b> (Regel-Übertragungscharakteristik). ${p.n === 5 ? 'Am Kurzzeichen steht keine Zahl.' : `Die Zahl ${p.n} am Kurzzeichen ist die Anzahl Einzelmessstrecken.`}<br>Ges.: a) Einzelmessstrecke Lr, b) Gesamtmessstrecke Ln.`,
    asks: (p) => [
      { k: 'a) Lr', unit: 'mm', v: lrVonRa(p.ra), d: 2 },
      { k: 'b) Ln', unit: 'mm', v: p.n * lrVonRa(p.ra), d: 2 },
    ],
    fehler: (p) => {
      const lr = lrVonRa(p.ra);
      const f: { ask: number; v: number; msg: string }[] = [];
      if (p.n !== 5) f.push({ ask: 1, v: 5 * lr, msg: `Fünf Strecken gelten nur ohne Zahl am Kurzzeichen. Hier steht Ra${p.n}: ${p.n} Strecken.` });
      if (p.n !== 1) f.push({ ask: 1, v: lr, msg: `Das ist eine Einzelmessstrecke. Ln = ${p.n} × Lr.` });
      return f;
    },
    tipps: () => ['Lr aus der Tabelle: Zeile mit dem Ra-Wert suchen.', 'Ohne Zahl am Kurzzeichen: 5 Einzelmessstrecken. «Ra3» heisst 3 Strecken.', 'Ln = Anzahl × Lr.'],
    loesung: (p) => {
      const lr = lrVonRa(p.ra);
      return [
        'Formel ohne Zahlen: Ln = n × Lr',
        `a) Ra ${fmt(p.ra)} µm liegt in der Zeile «${p.ra <= 0.1 ? 'über 0,02 bis 0,1' : p.ra <= 2 ? 'über 0,1 bis 2' : p.ra <= 10 ? 'über 2 bis 10' : 'über 10 bis 80'}» → Lr = λc = <b>${LR_TXT(lr)} mm</b>`,
        `b) Ln = ${p.n} × ${LR_TXT(lr)} mm = <b>${LR_TXT(p.n * lr)} mm</b>`,
        'Beispiel Normen-Auszug: Ra 3,2 → Lr = 2,5 mm, Ln = 5 × 2,5 = 12,5 mm.',
      ];
    },
  }),

  task({
    id: 'ob15', karte: 'messen', stufe: 2, familie: 'rechnen', title: '16%-Regel: Ist die Fläche gut?', src: 'NA 2.8.2.1.2, FK 1.4.3',
    gen: () => ({ n: pick([10, 12, 20, 25]), k: pick([1, 2, 3, 4]), ra: pick([0.8, 1.6, 3.2, 6.3]), o: o5() }),
    text: (p) => `Geg.: Zeichnung: Ra ${fmt(p.ra)}. Die Prüferin misst ${p.n} Werte. ${p.k} davon liegen über Ra ${fmt(p.ra)} µm.<br>Ges.: a) Anteil der Werte über dem Grenzwert, b) Urteil nach der 16%-Regel, c) Urteil mit max-Regel, d) Grenze für den ersten Messwert.`,
    asks: (p) => {
      const ant = (p.k / p.n) * 100, gut = ant <= 16 + 1e-9;
      return [
        { k: 'a) Anteil über dem Grenzwert', unit: '%', v: ant, d: 1 },
        wahl('b) Nach der 16%-Regel ist die Fläche …', p.o[0], gut ? 'gut, der Anteil ist höchstens 16 %' : 'Ausschuss, der Anteil ist über 16 %', [[gut ? 'Ausschuss, der Anteil ist über 16 %' : 'gut, der Anteil ist höchstens 16 %', gut ? `${fmt(ant, 1)} % ist nicht mehr als 16 %. Die Fläche ist gut.` : `${fmt(ant, 1)} % ist mehr als 16 %.`]]),
        wahl('c) Mit dem Zusatz «max» (max-Regel) ist die Fläche …', p.o[1], 'Ausschuss, kein Wert darf darüber', [['gut, wie bei der 16%-Regel', 'Bei «max» darf kein einziger Messwert über dem Grenzwert liegen.'], ['gut, wenn der Mittelwert passt', 'Bei «max» zählt jeder einzelne Messwert.']]),
        { k: 'd) Erster Messwert höchstens (70 %)', unit: 'µm', v: 0.7 * p.ra, d: 2 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.k / p.n, msg: 'Als Dezimalzahl. In Prozent: mal 100.' },
      { ask: 3, v: 0.3 * p.ra, msg: '70 % vom Grenzwert, nicht 30 %.' },
    ],
    tipps: () => ['Anteil = Anzahl über Grenzwert : Anzahl Messwerte × 100 %.', '16%-Regel (Regelfall): gut, wenn nicht mehr als 16 % der Werte über dem Grenzwert liegen. Genau 16 % ist noch gut.', 'max-Regel: kein Wert darf darüber. Fachkunde: Liegt der erste Messwert unter 70 % des Grenzwerts, gilt er als eingehalten.'],
    loesung: (p) => {
      const ant = (p.k / p.n) * 100;
      return [
        `a) ${p.k} : ${p.n} × 100 % = <b>${fmt(ant, 1)} %</b>`,
        `b) ${ant <= 16 + 1e-9 ? `${fmt(ant, 1)} % ≤ 16 % → <b>gut</b>` : `${fmt(ant, 1)} % > 16 % → <b>Ausschuss</b>`}`,
        'c) max-Regel: Schon ein Wert darüber ist zu viel → <b>Ausschuss</b>.',
        `d) 0,7 × ${fmt(p.ra)} µm = <b>${fmt(0.7 * p.ra, 2)} µm</b>`,
        'Neu nach ISO 21920 (GPS-Guide): Ohne Zusatz gilt die Höchstwert-Regel. Die 16%-Regel gilt nur noch, wenn «T16%» dabei steht.',
      ];
    },
  }),

  task({
    id: 'ob16', karte: 'symbole', stufe: 2, familie: 'bild', title: 'Kreis an der Ecke: rund um die Kontur', src: 'NA 2.8.1.4',
    gen: () => ({ o: o5() }),
    draw: () => ringsum(),
    text: () => 'Ein Profilstab (Ansicht von vorn). Das Symbol hat einen kleinen Kreis an der Ecke zwischen Schenkel und waagrechter Linie.',
    asks: (p) => [
      wahl('a) Der Kreis an der Ecke bedeutet …', p.o[0], 'gleiche Anforderung rund um die Kontur', [['Materialabtrag ist unzulässig', 'Das ist der Kreis im Dreieck des Symbols, nicht an der Ecke.'], ['die Fläche wird rund geschliffen', 'Der Kreis sagt nichts über eine Rundung.']]),
      { k: 'b) Für wie viele Flächen gilt Ra 3,2?', unit: 'Flächen', v: 6, d: 0 },
      wahl('c) Gilt die Angabe auch für Vorder- und Rückseite?', p.o[1], 'nein, nur für die Flächen der Kontur', [['ja, für alle Flächen des Teils', 'Vorder- und Rückseite liegen nicht auf der gezeichneten Kontur.'], ['nein, nur für die Fläche beim Pfeil', 'Ohne Kreis wäre es nur diese Fläche. Der Kreis gilt rundum.']]),
    ],
    fehler: () => [{ ask: 1, v: 1, msg: 'Ohne Kreis wäre es nur die Fläche beim Pfeil. Der Kreis gilt für alle Flächen der Kontur.' }, { ask: 1, v: 8, msg: 'Vorder- und Rückseite zählen nicht. Nur die 6 Flächen der Kontur.' }],
    tipps: () => ['Kreis im Dreieck = Materialabtrag unzulässig. Kreis an der Ecke = rundum.', 'Zähle die Linien der Kontur: jede Linie ist eine Fläche.', 'Die Fläche vorne (Zeichenebene) und hinten gehört nicht zur Kontur.'],
    loesung: () => ['Formel ohne Zahlen: Anzahl Flächen = Anzahl Linien der Kontur', 'a) Gleiche Oberfläche für alle Flächen rund um die gezeichnete Kontur.', 'b) Die Kontur hat 6 Linien → <b>6 Flächen</b> (1 bis 6).', 'c) Vorder- und Rückseite sind nicht betroffen.', 'Neu nach ISO 21920 (GPS-Guide): Das Rundum-Symbol gibt es dort nicht mehr, weil es mehrdeutig war. Jede Fläche bekommt ihr eigenes Symbol.'],
  }),

  task({
    id: 'ob17', karte: 'regeln', stufe: 2, familie: 'rechnen', title: 'Gussteil: Bearbeitungszugabe', src: 'NA 2.8.2.4',
    gen: () => ({ h: pick([40, 50, 60, 80]), z: pick([2, 3, 4]), o: o5() }),
    draw: (p) => gussteil(p.h, String(p.z)),
    text: (p) => `Geg.: Gussteil, Höhe fertig bearbeitet ${p.h} mm. Ober- und Unterseite haben das Symbol mit Bearbeitungszugabe ${p.z} (Position e).<br>Ges.: a) Höhe des Rohteils, b) Einheit der Zugabe, c) wann man die Zugabe angibt.`,
    asks: (p) => [
      { k: 'a) Höhe Rohteil', unit: 'mm', v: p.h + 2 * p.z, d: 0 },
      wahl('b) Die Zugabe steht …', p.o[0], 'in mm, wie die Masse', [['in µm, wie der Ra-Wert', 'Die Zugabe ist ein Mass: in mm wie die Bemassung.'], ['in Prozent des Masses', 'Die Zugabe ist ein Mass in mm.']]),
      wahl('c) Man gibt die Zugabe an, …', p.o[1], 'wenn mehrere Fertigungsstufen gezeigt sind', [['bei jeder spanend bearbeiteten Fläche', 'Nur nötig, wenn z. B. Roh- und Fertigteil in derselben Zeichnung stehen (Guss, Schmiedestück).'], ['nur bei Flächen feiner als Ra 1,6', 'Die Zugabe hängt nicht vom Ra-Wert ab.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.h + p.z, msg: 'Zugabe nur einmal gerechnet. Ober- und Unterseite haben je eine Zugabe.' },
      { ask: 0, v: p.h - 2 * p.z, msg: 'Die Zugabe kommt dazu: Das Rohteil ist grösser als das Fertigteil.' },
    ],
    tipps: () => ['Die Zugabe e wird weggespant. Das Rohteil ist also grösser.', 'Jede bearbeitete Fläche hat ihre eigene Zugabe.', `Rohmass = Fertigmass + 2 × Zugabe.`],
    loesung: (p) => ['Formel ohne Zahlen: Rohmass = Fertigmass + 2 × Zugabe', `a) ${p.h} + 2 × ${p.z} = <b>${p.h + 2 * p.z} mm</b>`, 'b) In mm, wie die Bemassung.', 'c) Nur wenn mehrere Fertigungsstufen in derselben Zeichnung stehen, z. B. bei Guss- oder Schmiedeteilen.'],
  }),

  task({
    id: 'ob18', karte: 'regeln', stufe: 2, familie: 'begruenden', title: 'Regeln zum Eintragen', src: 'NA 2.8.3',
    gen: () => ({ o: o5() }),
    text: () => 'Du zeichnest eine Welle mit mehreren bearbeiteten Flächen. Welche Regel gilt?',
    asks: (p) => [
      wahl('a) Wo darf das Symbol stehen, wenn keine Verwechslung möglich ist?', p.o[0], 'auf der Masslinie oder dem Toleranzrahmen', [['auf der Mittellinie der Welle', 'Nie an Mittellinien. Das Symbol zeigt auf eine Fläche.'], ['in der Schraffur der Schnittfläche', 'Das Symbol zeigt von aussen auf die Fläche oder ihre Verlängerung.']]),
      wahl('b) Wie oft trägt man das Symbol für eine Fläche ein?', p.o[1], 'einmal, wo die Fläche bemasst ist', [['in jeder Ansicht, wo sie sichtbar ist', 'Wie bei Massen: jede Fläche nur einmal.'], ['zweimal, in zwei verschiedenen Ansichten', 'Wie bei Massen: jede Fläche nur einmal.'], ['einmal, immer in der Seitenansicht', 'Nach Möglichkeit dort, wo die Fläche bemasst ist.']]),
      wahl('c) Die gleiche lange Angabe kommt an vier Flächen vor. Was ist erlaubt?', p.o[2], 'Symbol mit Kleinbuchstaben, Erklärung daneben', [['nur den Ra-Wert ohne Symbol schreiben', 'Ein Ra-Wert steht immer zusammen mit einem Symbol.'], ['gar nichts, die Sammelangabe genügt', 'Die Sammelangabe gilt nur für die übrigen Flächen.']]),
      wahl('d) Die Fläche wird verchromt. Wann gilt die Angabe Ra 0,8?', p.o[3], 'nach dem Beschichten', [['vor dem Beschichten', 'Wenn nicht anders festgelegt, gilt die Angabe nach Materialabtrag oder Beschichtung.'], ['vor und nach dem Beschichten', 'Beides geht nur mit einer besonderen Angabe für vorher und nachher.']]),
      wahl('e) Wo steht die Sammelangabe für die übrigen Flächen?', p.o[4], 'beim Schriftfeld oder bei der Positionsnummer', [['in der Stückliste bei der Benennung', 'Sie steht in der Zeichnung beim Schriftfeld oder neben der Positionsnummer.'], ['an der grössten Fläche des Teils', 'Sie steht beim Schriftfeld oder neben der Positionsnummer.']]),
    ],
    tipps: () => ['Symbole wie Masse: jede Fläche einmal, von unten oder rechts lesbar.', 'Erlaubt sind: Fläche, Verlängerung, Hinweislinie mit Pfeil, Masslinie, Toleranzrahmen.', 'Kenngrösse nie ohne Symbol. Angaben gelten nach der Bearbeitung oder Beschichtung.'],
    loesung: () => ['a) Masslinie oder Toleranzrahmen sind erlaubt, Mittellinien nie.', 'b) Einmal, möglichst in der Ansicht, in der die Fläche bemasst ist.', 'c) Abgekürzte Angabe mit Kleinbuchstaben, Bedeutung an anderer Stelle erklärt.', 'd) Nach der Beschichtung.', 'e) Beim Schriftfeld oder neben der Positionsnummer.'],
  }),

  task({
    id: 'ob19', karte: 'kenngroessen', stufe: 3, familie: 'begruenden', title: 'Kerbe an der Welle: Ra oder Rz?', src: 'NA 2.8.2.1.2, FK 1.4.2, Prüfung Wellen',
    gen: () => ({ o: o5() }),
    draw: () => profil([5, 6, 5, 16, 6]),
    text: () => 'Eine Welle hat am Absatz einen Radius. Sie läuft unter Wechselbiegung. Am Übergang ist ein Anriss entstanden. Das Profil zeigt einen tiefen Kratzer in Strecke 4.',
    asks: (p) => [
      wahl('a) Welche Kenngrösse empfiehlt der Normen-Auszug bei hoher Kerbanfälligkeit?', p.o[0], 'Rz', [['Ra', 'Ra mittelt alles. Ein einzelnes tiefes Tal fällt kaum auf.'], ['RSm', 'RSm ist die mittlere Rillenbreite, keine Tiefe.']]),
      wahl('b) Warum?', p.o[1], 'Rz erfasst tiefe Täler, Ra mittelt sie weg', [['Rz ist immer kleiner als der Ra-Wert', 'Rz ist meist mehrmals grösser als Ra.'], ['Rz zeigt zusätzlich die Rillenrichtung', 'Die Rillenrichtung steht an Position d.']]),
      wahl('c) Zwei Profile (spitz und rund) haben gleiche Ra und Rz. Was folgt?', p.o[2], 'Ra und Rz zeigen die Profilform nicht', [['beide Flächen tragen gleich gut', 'Gleiche Werte, aber andere Form: Die runde Fläche trägt besser.'], ['eines der Profile ist falsch gemessen', 'Das ist möglich: Ra und Rz sind reine Senkrechtgrössen.']]),
      wahl('d) Was hilft gegen den Anriss am Absatz?', p.o[3], 'feinere Oberfläche und grösserer Radius', [['rauere Oberfläche für besseren Halt', 'Riefen sind Kerben. Rau macht es schlimmer.'], ['kleinerer Radius am Übergang', 'Ein kleiner Radius erhöht die Kerbwirkung.']]),
    ],
    tipps: () => ['Kerbe = Spannungsspitze. Tiefe Riefen wirken wie Kerben.', 'Rz = Spitze + Tal pro Strecke, Ra = mittlere Abweichung.', 'Lehrer (Prüfung Wellen): Auch schlechte Oberflächenqualität fördert Anrisse.'],
    loesung: () => ['a) Rz (Normen-Auszug: empfohlen bei hoher Kerbanfälligkeit, sonst Ra).', 'b) Rz reagiert auf tiefe Täler und Spitzen, Ra mittelt sie aus.', 'c) Ra und Rz sind reine Senkrechtgrössen und sagen nichts über die Form.', 'd) Feine Oberfläche (wenig Riefen) und grosser Übergangsradius senken die Kerbwirkung.'],
  }),

  task({
    id: 'ob20', karte: 'messen', stufe: 2, familie: 'umgekehrt', title: 'Messen mit dem Tastschnittgerät', src: 'FK 1.4.3',
    gen: () => ({ ra: pick([0.05, 0.08, 0.5, 1.5, 4, 6, 15, 30]), o: o5() }),
    draw: () => cutoff(),
    text: (p) => {
      const lr = lrVonRa(p.ra), falsch = lr === 0.8 ? 2.5 : 0.8;
      return `Geg.: Ein gedrehter Zapfen wird mit der Grenzwellenlänge λc = ${LR_TXT(falsch)} mm gemessen. Ergebnis Ra = ${fmt(p.ra)} µm. Das passt nicht zur Tabelle.<br>Ges.: a) richtige Grenzwellenlänge, b)–d) Regeln zum Messen.`;
    },
    asks: (p) => [
      { k: 'a) richtige λc', unit: 'mm', v: lrVonRa(p.ra), d: 2 },
      wahl('b) Tastrichtung beim gedrehten Zapfen', p.o[0], 'rechtwinklig zu den Rillen', [['parallel zu den Rillen', 'Längs der Rille sieht der Taster fast keine Rauheit.'], ['beliebig, das spielt keine Rolle', 'Beliebig nur bei wechselnder Rillenrichtung (Schleifen, Läppen).']]),
      wahl('c) Wo misst man?', p.o[1], 'wo die schlechtesten Werte zu erwarten sind', [['wo die Fläche am glattesten aussieht', 'Gemessen wird dort, wo die höchste Rauheit erwartet wird.'], ['immer genau in der Mitte der Fläche', 'Gemessen wird dort, wo die höchste Rauheit erwartet wird.']]),
      wahl('d) Vergleichsmuster sind nur brauchbar bei …', p.o[2], 'gleichem Werkstoff und Verfahren', [['gleicher Grösse und Farbe', 'Wichtig sind Werkstoff und Herstellverfahren (z. B. Längsdrehen).'], ['gleicher Härte und Temperatur', 'Wichtig sind Werkstoff und Herstellverfahren.']]),
    ],
    fehler: (p) => {
      const lr = lrVonRa(p.ra), falsch = lr === 0.8 ? 2.5 : 0.8;
      return [{ ask: 0, v: falsch, msg: 'Das ist die falsche Einstellung aus der Aufgabe. Suche die Zeile mit dem gemessenen Ra.' }];
    },
    tipps: () => ['Zeile in der Tabelle mit dem gemessenen Ra-Wert suchen.', 'Passt der Wert nicht in den Bereich, mit der λc dieser Zeile neu messen.', 'Fachkunde-Beispiel: Ra 1,5 µm bei λc 2,5 mm → mit 0,8 mm wiederholen.'],
    loesung: (p) => ['Formel ohne Zahlen: λc = Lr aus der Zeile des gemessenen Ra', `a) Ra ${fmt(p.ra)} µm → <b>λc = ${LR_TXT(lrVonRa(p.ra))} mm</b>, Messung damit wiederholen.`, 'b) Rechtwinklig zu den Rillen (periodisches Profil). c) Dort, wo die schlechtesten Werte zu erwarten sind. d) Gleicher Werkstoff, gleiches Verfahren.'],
  }),

  task({
    id: 'ob21', karte: 'messen', stufe: 1, familie: 'begruenden', title: 'Profile und Gestaltabweichungen', src: 'FK 1.4.1, NA 2.8.2.1',
    gen: () => ({ o: o5() }),
    text: () => 'Die Diamantspitze tastet die Oberfläche ab. Aus dem ertasteten Profil berechnet das Gerät weitere Profile.',
    asks: (p) => [
      wahl('a) Ausgangsbasis für alle Kenngrössen ist …', p.o[0], 'das Primärprofil (P-Profil)', [['das Welligkeitsprofil (W-Profil)', 'Das W-Profil wird aus dem P-Profil gefiltert.'], ['das Rauheitsprofil (R-Profil)', 'Das R-Profil wird aus dem P-Profil gefiltert.']]),
      wahl('b) Beim Rauheitsprofil filtert man heraus …', p.o[1], 'die langwelligen Anteile', [['die kurzwelligen Anteile', 'Das macht man beim Welligkeitsprofil.'], ['die Ausreisser über 16 %', 'Die 16%-Regel betrifft die Auswertung, nicht den Filter.']]),
      wahl('c) Rillen beim Drehen entstehen durch …', p.o[2], 'den Vorschub', [['Schwingungen', 'Schwingungen erzeugen Wellen (Welligkeit).'], ['Führungsfehler', 'Führungsfehler erzeugen Unebenheit (Formabweichung).']]),
      wahl('d) Wellen auf der Fläche entstehen durch …', p.o[3], 'Schwingungen', [['den Vorschub', 'Der Vorschub erzeugt Rillen (Rauheit).'], ['die Spanbildung', 'Spanbildung erzeugt Riefen und Schuppen (Rauheit).']]),
    ],
    tipps: () => ['P-Profil = alles, was die Spitze ertastet.', 'R-Profil: Hochpass (langwellig weg). W-Profil: Tiefpass (kurzwellig weg).', 'Rauheit: Rillen, Riefen. Welligkeit: Wellen. Form: Unebenheit, Unrundheit.'],
    loesung: () => ['a) Primärprofil. b) Langwellige Anteile weg → Rauheitsprofil.', 'c) Vorschub → Rillen. d) Schwingungen → Wellen.'],
  }),

  ...ergaenzung,
];
