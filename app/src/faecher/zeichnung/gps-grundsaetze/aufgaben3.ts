// GPS-System, Grundannahmen, Operatoren und Standardspezifikation (Abgleich P19 nach Normen-Auszug S. 31–38
// und Fachkunde Metall S. 55–57). Normnummern nur in Text und Erklärungen, nie in den Antworten.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from './aufgaben';
import * as B from './bilder';
import * as G from './bilderGrund';

const reihen = () => ({ o: [0, 1, 2, 3, 4].map(() => mische(5)) });
type P = ReturnType<typeof reihen>;
const NA = 'nach Normen-Auszug S. 31–32';

/** Begriffe, die keine der neun geometrischen Merkmale sind (nahe Verwandte). */
const KEINE = ['Härte', 'Werkstoff', 'Passung', 'Bezug', 'Gewicht'];

export const AUFGABEN3: Task[] = [
  task<{ l: number; o: number[][]; k: string; f: number[] }>({
    id: 'g25', karte: 'system', stufe: 1, familie: 'bild', src: NA, title: 'Die GPS-Matrix',
    gen: () => {
      const l = pick([1, 2, 3, 4, 5]);
      const k = pick(KEINE);
      return { l, o: reihen().o, k, f: mische(6).filter((i) => i !== l).slice(0, 3) };
    },
    draw: (p) => B.matrix(p.l),
    text: () => 'ISO GPS ordnet seine Normen in einer Matrix. Jede Zeile ist ein geometrisches Merkmal. In einer Zeile fehlt der Name.',
    asks: (p) => [
      wahl('a) Welches Merkmal fehlt?', p.o[0], B.MERKMALE9[p.l], p.f.map((i) => [B.MERKMALE9[i], `${B.MERKMALE9[i]} steht schon in einer anderen Zeile.`] as [string, string])),
      wahl('b) Welcher Begriff ist kein geometrisches Merkmal von ISO GPS?', p.o[1], p.k, [
        ['Abstand', 'Abstand ist eines der neun Merkmale.'],
        ['Lauf', 'Lauf ist eines der neun Merkmale.'],
        ['Richtung', 'Richtung ist eines der neun Merkmale.'],
      ]),
      wahl('c) Durch welche Merkmale werden Winkel abgedeckt?', p.o[2], 'Grössenmass und Abstand', [
        ['Abstand und Form', 'Abstand und Form decken die Radien ab.'],
        ['Grössenmass und Richtung', 'Richtung ist ein eigenes Merkmal. Winkel laufen über Grössenmass und Abstand.'],
        ['Richtung und Ort', 'Richtung und Ort sind eigene Merkmale. Winkel laufen über Grössenmass und Abstand.'],
      ]),
      wahl('d) Durch welche Merkmale werden Radien abgedeckt?', p.o[3], 'Abstand und Form', [
        ['Grössenmass und Abstand', 'Das gilt für Winkel. Radien laufen über Abstand und Form.'],
        ['Grössenmass und Form', 'Radien laufen über Abstand und Form.'],
        ['Form und Ort', 'Radien laufen über Abstand und Form.'],
      ]),
    ],
    tipps: () => ['Es gibt neun Merkmale: Grössenmass, Abstand, Form, Richtung, Ort, Lauf und drei für die Oberfläche.', 'Werkstoff, Härte und Passung beschreiben keine Geometrie im Sinne der Matrix.', 'Winkel: Grössenmass und Abstand. Radien: Abstand und Form.'],
    loesung: (p) => [
      `a) ${B.MERKMALE9[p.l]}. b) ${p.k} ist kein geometrisches Merkmal.`,
      'Die neun Merkmale: Grössenmass, Abstand, Form, Richtung, Ort, Lauf, Oberflächenbeschaffenheit Profil, Oberflächenbeschaffenheit Fläche, Oberflächenunvollkommenheit.',
      'c) Winkel: Grössenmass und Abstand. d) Radien: Abstand und Form.',
    ],
  }),
  task<P>({
    id: 'g26', karte: 'system', stufe: 2, familie: 'begruenden', src: NA, title: 'Normenkette und Kettenglieder',
    gen: reihen,
    draw: () => B.matrix(),
    text: () => 'Für jedes Merkmal gibt es eine Normenkette. Sie hat mehrere Kettenglieder (Spalten der Matrix).',
    asks: (p) => [
      { k: 'a) Wie viele geometrische Merkmale hat das ISO-GPS-System heute?', unit: '', v: 9, tol: 0.001 },
      { k: 'b) Wie viele Kettenglieder hat jede Normenkette?', unit: '', v: 7, tol: 0.001 },
      wahl('c) Was muss für jedes Merkmal möglich sein?', p.o[2], 'festlegen, messen und vergleichen', [
        ['festlegen, fertigen und verkaufen', 'Fertigung und Verkauf sind nicht Inhalt der Kette. Es geht um Spezifikation und Prüfung.'],
        ['zeichnen, bemassen und schraffieren', 'Das sind Zeichenregeln. Die Kette verlangt: festlegen, messen, vergleichen.'],
        ['messen, runden und archivieren', 'Runden und Archivieren gehören nicht dazu. Die Messung muss mit der Spezifikation verglichen werden.'],
      ]),
      wahl('d) Gewinde und Zahnräder haben eigene Anforderungen. Wie geht die Matrix damit um?', p.o[3], 'eigene, weitere Normenketten', [
        ['eine zusätzliche Spalte', 'Spalten sind die Kettenglieder. Maschinenelemente bekommen eigene Ketten.'],
        ['eine Ausnahme von GPS', 'Sie bleiben im GPS-System, mit eigenen Normenketten.'],
        ['ein eigenes Merkmal', 'Sie werden in weitere Normenketten eingeteilt, nicht als neues Merkmal.'],
      ]),
    ],
    fehler: () => [{ ask: 0, v: 7, msg: '7 ist die Zahl der Kettenglieder. Merkmale gibt es neun.' }, { ask: 1, v: 9, msg: '9 ist die Zahl der Merkmale. Jede Kette hat sieben Glieder.' }],
    tipps: () => ['Zeilen = Merkmale, Spalten = Kettenglieder.', 'Spezifikation festlegen, Merkmal messen, Messung mit Spezifikation vergleichen.', 'Für Verfahren (Giessen, Schweissen) und Maschinenelemente gibt es weitere Ketten.'],
    loesung: () => [
      'a) 9 Merkmale (weitere dürfen dazukommen). b) 7 Kettenglieder pro Normenkette.',
      'c) Eine Spezifikation muss festgelegt, das Merkmal gemessen und die Messung mit der Spezifikation verglichen werden können.',
      'd) Maschinenelemente wie Gewinde und Zahnräder sowie Verfahren wie Giessen und Schweissen bekommen weitere Normenketten.',
    ],
  }),
  task<P>({
    id: 'g27', karte: 'system', stufe: 2, familie: 'waswaere', src: 'nach Normen-Auszug S. 33', title: 'Grundannahmen beim Lesen',
    gen: reihen,
    draw: () => G.grenzeTeile('20,00', '20,001', '19,999'),
    text: () => 'Eine Welle hat das Höchstmass 20,00 mm. Ein Teil misst 20,001 mm, ein anderes 19,999 mm. Die Norm macht für das Lesen von Zeichnungen drei Grundannahmen.',
    asks: (p) => [
      wahl('a) Was nimmt die Norm für das Teil mit 20,001 mm an?', p.o[0], 'Es funktioniert zu 0 %.', [
        ['Es funktioniert zu 99 %.', 'Die Norm kennt keine Zwischenstufen: innerhalb 100 %, ausserhalb 0 %.'],
        ['Es funktioniert zu 50 %.', 'Die Norm kennt keine Zwischenstufen: innerhalb 100 %, ausserhalb 0 %.'],
        ['Es funktioniert zu 100 %.', 'Ausserhalb der Toleranzgrenzen nimmt die Norm 0 % an.'],
      ]),
      wahl('b) Was nimmt die Norm über Toleranzgrenzen und Funktionsgrenzen an?', p.o[1], 'Beide Grenzen stimmen überein.', [
        ['Die Funktionsgrenzen sind weiter.', 'Für das Lesen gilt: Beide Grenzen sind gleich.'],
        ['Die Toleranzgrenzen sind weiter.', 'Für das Lesen gilt: Beide Grenzen sind gleich.'],
        ['Beide Grenzen sind unabhängig.', 'Doch: Für das Lesen nimmt man an, dass sie übereinstimmen.'],
      ]),
      wahl('c) Wie gut sind die Funktionsgrenzen bekannt?', p.o[2], 'ohne Unsicherheit', [
        ['mit kleiner Unsicherheit', 'Die Norm nimmt an: vollständig untersucht, also ohne Unsicherheit.'],
        ['nur ungefähr geschätzt', 'Die Norm nimmt an: vollständig untersucht, also ohne Unsicherheit.'],
        ['nur aus Erfahrung', 'Die Norm nimmt eine vollständige Untersuchung an (Versuch, Theorie oder beides).'],
      ]),
    ],
    tipps: () => ['Es sind Annahmen fürs Lesen, keine Aussagen über die Wirklichkeit.', 'Funktionsniveau: innen 100 %, aussen 0 %.', 'Toleranzgrenze = Funktionsgrenze, ohne Unsicherheit bekannt.'],
    loesung: () => [
      'a) Funktionsniveau: Innerhalb der Toleranzgrenzen funktioniert das Teil zu 100 %, ausserhalb zu 0 %.',
      'b) Toleranzgrenzen stimmen mit den Funktionsgrenzen überein.',
      'c) Die Funktionsgrenzen beruhen auf einer vollständigen Untersuchung und sind ohne Unsicherheit bekannt.',
      'Darum ist das Teil mit 20,001 mm Ausschuss, auch wenn es in der Praxis wohl noch passen würde.',
    ],
  }),
  task<P>({
    id: 'g28', karte: 'system', stufe: 3, familie: 'begruenden', src: 'nach Normen-Auszug S. 36–37', title: 'Operatoren: Spezifikation, Funktion, Prüfung',
    gen: reihen,
    draw: () => G.welleAngabe({ spez: ['⌀20 ±0,1'], notiz: ['ohne Modifikator, ohne Messverfahren'] }),
    text: () => 'Die Norm beschreibt Spezifikationen mit Operatoren. Auf der Zeichnung steht nur ⌀20 ±0,1 an einem Zylinder, ohne weitere Angabe zum Messverfahren.',
    asks: (p) => [
      wahl('a) Was ist ein Spezifikationsoperator?', p.o[0], 'Operationen in vorgegebener Reihenfolge', [
        ['Messgeräte in vorgegebener Reihenfolge', 'Die Spezifikation schreibt kein Messgerät vor (Grundsatz der Dualität).'],
        ['Toleranzen in vorgegebener Reihenfolge', 'Ein Operator ist eine Menge von Operationen, nicht eine Liste von Toleranzen.'],
        ['Personen in vorgegebener Reihenfolge', 'Ein Operator beschreibt Operationen, nicht Personen.'],
      ]),
      wahl('b) Was bewirkt ein vollständiger Spezifikationsoperator?', p.o[1], 'Er beseitigt die Mehrdeutigkeit.', [
        ['Er beseitigt die Messunsicherheit.', 'Messunsicherheit gehört zur Prüfung. Der vollständige Operator beseitigt die Mehrdeutigkeit der Spezifikation.'],
        ['Er beseitigt die Formabweichung.', 'Formabweichungen entstehen bei der Fertigung. Der Operator legt nur fest, was gilt.'],
        ['Er beseitigt die Allgemeintoleranz.', 'Allgemeintoleranzen bleiben. Der Operator legt die Messgrösse eindeutig fest.'],
      ]),
      wahl('c) Wie wird die Funktion eines Werkstücks ausgedrückt (Funktionsbeherrschung)?', p.o[2], 'durch einen Funktionsoperator', [
        ['durch einen Messoperator', 'Gemessen wird mit dem Verifikationsoperator. Die Funktion beschreibt der Funktionsoperator.'],
        ['durch einen Fertigungsplan', 'Die Funktion wird durch einen Funktionsoperator ausgedrückt und durch Spezifikationsoperatoren nachgebildet.'],
        ['durch einen Prüfplan', 'Die Funktion wird durch einen Funktionsoperator ausgedrückt und durch Spezifikationsoperatoren nachgebildet.'],
      ]),
      wahl('d) Was ist bei ⌀20 ±0,1 ohne Modifikator der Standard?', p.o[3], 'das Zweipunktmass', [
        ['das Hüllmass', 'Die Hülle gilt nur mit Ⓔ oder einer Angabe beim Schriftfeld.'],
        ['das Pferchmass', 'Das Pferchmass braucht einen Modifikator.'],
        ['das Gaussmass', 'Das Gaussmass braucht einen Modifikator.'],
      ]),
    ],
    tipps: () => ['Operator = Rezept aus Operationen in fester Reihenfolge.', 'Vollständig = alle wesentlichen Einzelheiten festgelegt, nur eine Deutung möglich.', 'Funktion → Funktionsoperator → Spezifikationsoperatoren → Verifikationsoperator.'],
    loesung: () => [
      'a) Spezifikationsoperator: Menge vorgeschriebener Operationen in vorgegebener Reihenfolge.',
      'b) Ein vollständiger Spezifikationsoperator legt die Messgrösse in allen Einzelheiten fest und beseitigt die Mehrdeutigkeit.',
      'c) Funktionsbeherrschung: Jede Funktion wird durch einen Funktionsoperator ausgedrückt und durch Spezifikationsoperatoren nachgebildet.',
      'd) Standard für lineare Grössenmasse: Zweipunktgrössenmass (LP), auch wenn es nicht dasteht.',
    ],
  }),
  task<P>({
    id: 'g29', karte: 'system', stufe: 3, familie: 'begruenden', src: 'nach Normen-Auszug S. 37–38', title: 'Standard ändern: abgewandelte Spezifikation',
    gen: reihen,
    draw: () => G.zeichnungsblatt({ teil: 'teile', benennung: 'Benennung: Deckel', blase: ['Hülle für alle Zylinder', 'und Parallelebenen!'] }),
    text: () =>
      'Eine Firma will, dass auf ihren Zeichnungen für alle Kreiszylinder und gegenüberliegenden Parallelebenen das Hüllprinzip gilt. Sie legt das als abgewandelte standardmässige GPS-Spezifikation fest.',
    asks: (p) => [
      wahl('a) Wo wird die abgewandelte Spezifikation eingetragen?', p.o[0], 'in oder nahe dem Zeichnungskopf', [
        ['an jedem einzelnen Mass', 'Dann wäre es keine Standardfestlegung für die ganze Zeichnung.'],
        ['in der Stückliste beim Werkstoff', 'Sie gehört in oder in die Nähe des Zeichnungskopfes.'],
        ['auf einem separaten Prüfplan', 'Die Zeichnung ist bestimmend. Die Angabe gehört auf die Zeichnung, beim Zeichnungskopf.'],
      ]),
      wahl('b) Wofür steht das Kürzel AD?', p.o[1], 'abgewandelter Standard', [
        ['allgemeiner Standard', 'AD heisst «Altered Default»: abgewandelter Standard.'],
        ['amtlicher Standard', 'AD heisst «Altered Default»: abgewandelter Standard.'],
        ['angepasster Durchmesser', 'AD heisst «Altered Default»: abgewandelter Standard.'],
      ]),
      wahl('c) Was gehört mindestens zur Eintragung?', p.o[2], 'Hinweis, Symbol und massgebliches Dokument', [
        ['Hinweis, Unterschrift und Datum', 'Es braucht den Hinweis «Tolerierung ISO 8015», das Symbol und das massgebliche Dokument.'],
        ['Symbol, Werkstoff und Massstab', 'Werkstoff und Massstab gehören ins Schriftfeld, nicht zur abgewandelten Spezifikation.'],
        ['Hinweis, Toleranzklasse und Massstab', 'Es braucht den Hinweis «Tolerierung ISO 8015», das Symbol und das massgebliche Dokument.'],
      ]),
      wahl('d) Steht keine abgewandelte Spezifikation da: Welche Ausgabe der ISO-Norm gilt?', p.o[3], 'die letzte bei Erstellung der Zeichnung', [
        ['die erste je erschienene Ausgabe', 'Es gilt die zum Zeitpunkt der Zeichnungserstellung letzte verfügbare Ausgabe.'],
        ['die neueste am Tag der Prüfung', 'Massgebend ist der Zeitpunkt der Zeichnungserstellung, nicht der Prüfung.'],
        ['die neueste am Tag der Fertigung', 'Massgebend ist der Zeitpunkt der Zeichnungserstellung, nicht der Fertigung.'],
      ]),
    ],
    tipps: () => ['Standard der ISO gilt, solange nichts anderes beim Zeichnungskopf steht.', 'AD = Altered Default.', 'Ältere Ausgaben nur, wenn eindeutig angegeben.'],
    loesung: () => [
      'a) Abgewandelte Spezifikation in oder nahe dem Zeichnungskopf.',
      'b) AD = Altered Default (abgewandelter Standard).',
      'c) Mindestens: Angabe «Tolerierung ISO 8015», das Symbol und die vollständige Bezeichnung des massgeblichen Dokuments.',
      'd) Ohne Abwandlung gilt die ISO-Norm in der Ausgabe, die bei der Zeichnungserstellung die letzte war.',
    ],
  }),
  task<P>({
    id: 'g30', karte: 'system', stufe: 2, familie: 'begruenden', src: 'nach Fachkunde Metall S. 55–57 und Normen-Auszug S. 34', title: 'Fachkunde und Normen-Auszug vergleichen',
    gen: reihen,
    draw: () => B.hierarchie(),
    text: () =>
      'Die Fachkunde nennt die Normen für Allgemeintoleranzen «ergänzende» GPS-Normen. Auf einer Zeichnung steht beim Schriftfeld nur «ISO 2768-mK», kein Hinweis auf ISO 8015.',
    asks: (p) => [
      wahl('a) Wie heisst diese Stufe im Normen-Auszug?', p.o[0], 'Komplementäre GPS-Normen', [
        ['Fundamentale GPS-Normen', 'Fundamental sind die Grundregeln, z. B. ISO 8015 und ISO 1.'],
        ['Allgemeine GPS-Normen', 'Allgemein sind die Regeln für die Eintragung, z. B. ISO 1101.'],
        ['Globale GPS-Normen', 'Diese Stufe gibt es nicht. «Ergänzend» (Fachkunde) heisst im Normen-Auszug «komplementär».'],
      ]),
      wahl('b) Gilt das Unabhängigkeitsprinzip trotzdem?', p.o[1], 'Ja, automatisch für die ganze Zeichnung', [
        ['Nein, nur mit Hinweis beim Schriftfeld', 'Wird eine GPS-Norm genannt, gelten alle GPS-Normen. Der Hinweis ist möglich, aber nicht zwingend.'],
        ['Nein, dann gilt die Hüllbedingung', 'Die Hülle gilt nur mit Ⓔ oder einer Angabe dafür.'],
        ['Ja, aber nur für die Allgemeintoleranz', 'Das Unabhängigkeitsprinzip gilt für alle Anforderungen der Zeichnung.'],
      ]),
      wahl('c) Was nennt die Fachkunde «spezifizieren»?', p.o[2], 'zulässige Abweichungen eindeutig festlegen', [
        ['tatsächliche Abweichungen genau messen', 'Messen ist Prüfen (Verifikation). Spezifizieren heisst festlegen.'],
        ['zulässige Abweichungen klein halten', 'Klein oder gross ist nicht der Punkt. Spezifizieren heisst eindeutig festlegen.'],
        ['tatsächliche Abweichungen korrigieren', 'Korrigieren ist Nacharbeit. Spezifizieren heisst festlegen.'],
      ]),
    ],
    tipps: () => ['Fachkunde: Grundnorm – allgemeine – ergänzende Normen. Normen-Auszug: fundamental – allgemein – komplementär.', 'Grundsatz des Aufrufens: eine GPS-Norm genannt = alle gelten.', 'Spezifizieren = festlegen durch Toleranzen, Normen und Vorschriften für Messen und Auswerten.'],
    loesung: () => [
      'a) «Ergänzende» Norm (Fachkunde) = komplementäre GPS-Norm (Normen-Auszug).',
      'b) Ja. Wer eine GPS-Norm nennt, ruft alle auf. Damit gilt das Unabhängigkeitsprinzip, auch ohne Hinweis.',
      'c) Spezifizieren: zulässige Abweichungen durch Toleranzen, Normen und Vorschriften für Messen und Auswerten eindeutig festlegen.',
    ],
  }),
];
