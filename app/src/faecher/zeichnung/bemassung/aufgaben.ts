// Kapitel «Bemassung» (umgezogen aus dem alten Trainer, Kap. 7, Aufgaben k7a–k7k).
// Neu: eigene Bilder, Zufallswerte bei allen Rechnungen, Antworten gleich lang, richtige Antwort an wechselnder Stelle.
// Regeln nach ISO 129-1 (Bemassung) und ISO 13715 (Kanten). Normnummern stehen nur in den Erklärungen.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { zufall } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';

/** Neue Reihenfolgen für bis zu 6 Teilfragen (je 5 Plätze) */
const reihen = () => [0, 1, 2, 3, 4, 5].map(() => mische(5));
type O = { o: number[][] };
const rad = (g: number) => (g * Math.PI) / 180;

// =====================================================================
// Karte «grundregeln»: Masszahl, Masslinie, Formsymbole, Fasen, Kanten
// =====================================================================

const b1 = task<O & { a: number; b: number }>({
  id: 'bm1', karte: 'grundregeln', stufe: 1, familie: 'bild', title: 'Fertigmass und Hilfsmass',
  gen: () => ({ o: reihen(), a: pick([40, 45, 60, 65]), b: pick([55, 70, 75, 90]) }),
  draw: (p) => B.hilfsmass(p.a, p.b),
  text: (p) => `Die Stufenplatte ist mit ${p.a}, ${p.b} und (${p.a + p.b}) bemasst. Beantworte die Fragen zu den Grundregeln.`,
  asks: (p) => [
    wahl(`a) Was bedeutet die Klammer bei (${p.a + p.b})?`, p.o[0], 'Hilfsmass, nur zur Information', [
      ['Prüfmass, muss gemessen werden', 'Ein Prüfmass steht in einem Rahmen mit runden Enden, nicht in Klammern.'],
      ['Rohmass vor der Bearbeitung', 'Rohmasse stehen in eckigen Klammern [ ]. Runde Klammern heissen: nur zur Information.'],
      ['wichtiges Mass, eng toleriert', 'Ein Hilfsmass ist das Gegenteil: nicht toleriert und nicht verbindlich.'],
    ]),
    wahl('b) Welche Masse zeigt eine Fertigungszeichnung?', p.o[1], 'die Masse des fertigen Teils', [
      ['die Masse des Rohteils', 'Rohteilmasse stehen höchstens in einer eigenen Rohteilzeichnung.'],
      ['die Masse mit Zugabe', 'Zugaben plant die Werkstatt. Die Zeichnung zeigt das fertige Teil.'],
      ['die Mittelwerte der Masse', 'Es steht das Nennmass mit Toleranz, kein Mittelwert.'],
    ]),
    wahl('c) Was steht hinter der Masszahl, wenn sie in Millimetern gilt?', p.o[2], 'keine Einheit', [
      ['die Einheit mm', 'Millimeter sind der Standard. Man schreibt sie nicht hin.'],
      ['die Einheit cm', 'Zentimeter verwendet man in technischen Zeichnungen nicht.'],
      ['ein kleines m', 'Eine Einheit schreibt man nur, wenn sie nicht mm ist.'],
    ]),
    wahl('d) Wohin zeichnet man Masslinien in der Regel?', p.o[3], 'ausserhalb der Körperkanten', [
      ['mitten durch das Teil', 'Masslinien im Teil machen die Ansicht unruhig. Ausserhalb ist übersichtlicher.'],
      ['direkt auf die Körperkanten', 'Eine Masslinie darf nie auf einer Körperkante liegen.'],
      ['in die Verlängerung der Mittellinie', 'Eine Mittellinie darf als Masshilfslinie dienen, aber nie als Masslinie.'],
    ]),
    wahl('e) Zwischen zwei Masshilfslinien ist zu wenig Platz für die Pfeile. Was tust du?', p.o[4], 'Pfeile von aussen ansetzen', [
      ['Masshilfslinien weiter auseinander', 'Die Masshilfslinien liegen an den Kanten. Ihr Abstand ist das Mass selbst.'],
      ['Pfeile übereinander zeichnen', 'Übereinander liegende Pfeile kann niemand lesen.'],
      ['Masszahl kleiner schreiben', 'Die Schrift hat eine feste Grösse. Das Problem sind die Pfeile.'],
    ]),
  ],
  tipps: () => [
    'Eine Zeichnung beschreibt das fertige Teil. Masse sind in mm.',
    'Runde Klammern bedeuten «nur zur Information».',
    'Masslinien gehören nach aussen. Bei wenig Platz kommen die Pfeile von aussen, oder ein Punkt ersetzt sie.',
  ],
  loesung: (p) => [
    `a) (${p.a + p.b}) ist ein Hilfsmass. Es ist nicht toleriert und nur zur Information da (ISO 129-1).`,
    'b) Die Zeichnung zeigt Fertigmasse. c) Masse in mm stehen ohne Einheit.',
    'd) Masslinien ausserhalb der Körperkanten. e) Bei wenig Platz: Pfeile von aussen oder Punkt statt Pfeil.',
  ],
});

const b2 = task<O>({
  id: 'bm2', karte: 'grundregeln', stufe: 1, familie: 'bild', title: 'Formsymbole ⌀, R, □, S⌀, SW',
  gen: () => ({ o: reihen() }),
  draw: () => B.formsymbole(),
  text: () => 'Formsymbole stehen vor der Masszahl. Sie sagen, welche Form das Mass beschreibt.',
  asks: (p) => [
    wahl('a) Was bedeutet □17?', p.o[0], 'Vierkant mit 17 mm Seitenlänge', [
      ['Sechskant mit 17 mm Schlüsselweite', 'Für den Sechskant steht SW, nicht □.'],
      ['Rechteck mit 17 mm² Fläche', 'Das Symbol beschreibt eine Form, keine Fläche.'],
      ['Würfel mit 17 mm Kantenlänge', '□ beschreibt den quadratischen Querschnitt, nicht einen Würfel.'],
    ]),
    wahl('b) Was bedeutet S⌀30?', p.o[1], 'Kugel mit 30 mm Durchmesser', [
      ['Senkung mit 30 mm Durchmesser', 'Eine Senkung schreibt man ⌀30 × 90°. S steht für Kugel (Sphäre).'],
      ['Scheibe mit 30 mm Durchmesser', 'Eine Scheibe ist ein Zylinder: nur ⌀30.'],
      ['Kugel mit 30 mm Radius', 'Mit ⌀ ist der Durchmesser gemeint. Der Radius wäre SR.'],
    ]),
    wahl('c) Was bedeutet SW19?', p.o[2], 'Abstand zweier Flächen: 19 mm', [
      ['Schweissnaht mit 19 mm Länge', 'Schweissnähte haben eigene Sinnbilder.'],
      ['Seitenlänge eines Sechsecks: 19', 'Die Schlüsselweite misst man zwischen zwei parallelen Flächen, nicht entlang einer Seite.'],
      ['Eckenmass des Sechskants: 19', 'Das Eckenmass ist grösser. SW misst zwischen den Flächen.'],
    ]),
    wahl('d) Wie viele Masspfeile hat ein Radiusmass?', p.o[3], 'einen, am Kreisbogen', [
      ['zwei, an beiden Enden', 'Zwei Pfeile hat ein Durchmesser. Der Radius hat einen.'],
      ['einen, im Mittelpunkt', 'Der Pfeil zeigt auf den Bogen, nicht auf den Mittelpunkt.'],
      ['keinen, nur die Zahl', 'Ohne Pfeil weiss niemand, welcher Bogen gemeint ist.'],
    ]),
    wahl('e) Die Bohrung ist in der Ansicht als Kreis sichtbar. Wann schreibt man ⌀ vor die Zahl?', p.o[4], 'immer, auch in der Kreisansicht', [
      ['nur in der Seitenansicht', 'Das ⌀ steht bei jedem Durchmessermass.'],
      ['nur bei verdeckten Bohrungen', 'Das ⌀ hängt nicht von der Linienart ab.'],
      ['nie, der Kreis zeigt es schon', 'Ohne ⌀ ist das Mass nicht eindeutig.'],
    ]),
  ],
  tipps: () => [
    'Das Symbol steht immer vor der Zahl.',
    'S heisst Kugel (Sphäre). SW heisst Schlüsselweite.',
    'Durchmesser: Masslinie mit zwei Pfeilen. Radius: ein Pfeil am Bogen.',
  ],
  loesung: () => [
    'a) □17: Vierkant 17 × 17. b) S⌀30: Kugeldurchmesser 30. c) SW19: Schlüsselweite, Abstand von zwei parallelen Flächen.',
    'd) Radius: ein Pfeil am Bogen, die Masslinie zeigt zum Mittelpunkt. e) ⌀ steht immer vor einem Durchmesser (ISO 129-1).',
  ],
});

const b3 = task<O & { f: number; d: number }>({
  id: 'bm3', karte: 'grundregeln', stufe: 1, familie: 'bild', title: 'Fase und Senkung lesen',
  gen: () => ({ o: reihen(), f: pick([0.5, 1, 1.5, 2]), d: pick([11, 15, 18, 20]) }),
  draw: (p) => B.faseSenkung(fmt(p.f), p.d),
  text: (p) => `An der Welle steht ${fmt(p.f)} × 45°. In der Platte steht ⌀${p.d} × 90°.`,
  asks: (p) => [
    wahl(`a) Was bedeutet ${fmt(p.f)} × 45°?`, p.o[0], `Fasenbreite ${fmt(p.f)} mm unter 45°`, [
      [`Fasenlänge 45 mm unter ${fmt(p.f)}°`, 'Zuerst steht die Breite in mm, dann der Winkel.'],
      [`${fmt(p.f)} Fasen mit je 45°`, 'Die Zahl ist eine Länge, keine Anzahl.'],
      [`Fasenbreite ${fmt(p.f / 2)} mm unter 45°`, 'Die Zahl ist schon die ganze Breite der Fase.'],
    ]),
    wahl(`b) Was bedeutet ⌀${p.d} × 90°?`, p.o[1], `Senkung: aussen ⌀${p.d}, Winkel 90°`, [
      [`Bohrung: ⌀${p.d}, Tiefe 90 mm`, 'Eine Tiefe schreibt man anders. Der Grad zeigt einen Winkel.'],
      [`Senkung: Tiefe ${p.d}, Winkel 90°`, `${p.d} ist mit ⌀ ein Durchmesser, keine Tiefe.`],
      [`Senkung: innen ⌀${p.d}, Winkel 90°`, 'Bemasst ist der grosse, äussere Durchmesser der Senkung.'],
    ]),
    wahl('c) Die Fase hat 30° statt 45°. Wie bemasst du sie?', p.o[2], 'Breite und Winkel getrennt', [
      [`kurz als ${fmt(p.f)} × 30°`, 'Die Kurzform «Breite × Winkel» ist nur bei 45° erlaubt.'],
      ['nur mit dem Winkel 30°', 'Ohne Breite ist die Fase nicht bestimmt.'],
      ['gar nicht, sie ist zu klein', 'Jede Fase muss bemasst sein, sonst weiss die Werkstatt nicht, was sie machen soll.'],
    ]),
  ],
  tipps: () => [
    'Erst die Länge in mm, dann der Winkel.',
    'Die Kurzform «Breite × 45°» gibt es nur bei 45°-Fasen. Bei Senkungen steht der Aussendurchmesser × Senkwinkel.',
    'Andere Winkel: Breite und Winkel als zwei Masse.',
  ],
  loesung: (p) => [
    `a) ${fmt(p.f)} × 45°: Fase mit ${fmt(p.f)} mm Breite unter 45°.`,
    `b) ⌀${p.d} × 90°: Senkung mit Aussendurchmesser ${p.d} mm und Senkwinkel 90°, typisch für Senkschrauben.`,
    'c) Bei 30° gibt es keine Kurzform. Man bemasst Breite und Winkel einzeln (ISO 129-1).',
  ],
});

const b4 = task<O & { gp: number; m1: number; m2: number }>({
  id: 'bm4', karte: 'grundregeln', stufe: 2, familie: 'bild', title: 'Kantenzustand: Grat oder Abtrag?',
  gen: () => ({ o: reihen(), gp: pick([0.2, 0.3, 0.5]), m1: pick([0.1, 0.2]), m2: pick([0.4, 0.5]) }),
  draw: (p) => B.kanten(`+${fmt(p.gp)}`, [`−${fmt(p.m1)}`, `−${fmt(p.m2)}`]),
  text: () => 'An zwei Aussenkanten steht das Symbol für Werkstückkanten. Plus heisst: Werkstoff darf über die Kante stehen. Minus heisst: Werkstoff wird abgetragen.',
  asks: (p) => [
    wahl(`a) Was bedeutet +${fmt(p.gp)} an Kante 1?`, p.o[0], `Grat bis ${fmt(p.gp)} mm erlaubt`, [
      [`Fase von ${fmt(p.gp)} mm verlangt`, 'Eine Fase hätte eine eigene Bemassung. Plus heisst: Grat erlaubt.'],
      [`Abtrag bis ${fmt(p.gp)} mm verlangt`, 'Abtrag hat ein Minus.'],
      [`Toleranz +${fmt(p.gp)} am Mass`, 'Die Angabe gilt für die Kante, nicht für ein Längenmass.'],
    ]),
    wahl(`b) Was bedeutet −${fmt(p.m1)} / −${fmt(p.m2)} an Kante 2?`, p.o[1], `gratfrei, Abtrag ${fmt(p.m1)} bis ${fmt(p.m2)} mm`, [
      [`Grat zwischen ${fmt(p.m1)} und ${fmt(p.m2)} mm`, 'Minus heisst Abtrag. Ein Grat hätte ein Plus.'],
      [`Fase genau ${fmt(p.m2)} mm`, 'Es ist ein Bereich mit zwei Grenzen, keine feste Fase.'],
      [`Masstoleranz ${fmt(p.m1)} bis ${fmt(p.m2)}`, 'Die Angabe gilt für die Kante, nicht für ein Längenmass.'],
    ]),
    wahl('c) Bei welchen Verfahren entsteht oft ein Grat?', p.o[2], 'Fräsen, Bohren, Stanzen', [
      ['Gleitschleifen, Bürsten, Entgraten', 'Diese Verfahren entfernen Grate. Sie erzeugen keine.'],
      ['Glühen, Härten, Anlassen', 'Wärmebehandlung verformt höchstens. Grat entsteht beim Trennen.'],
      ['Läppen, Polieren, Honen', 'Diese Feinverfahren tragen Grate eher ab.'],
    ]),
  ],
  tipps: () => [
    'Kantenangaben gibt es nach ISO 13715.',
    'Plus: Werkstoff darf über die Kante hinaus (Grat). Minus: Werkstoff fehlt an der Kante (gebrochen, gratfrei).',
    'Zwei Zahlen geben einen Bereich: von … bis.',
  ],
  loesung: (p) => [
    `a) +${fmt(p.gp)}: Grat bis ${fmt(p.gp)} mm erlaubt.`,
    `b) −${fmt(p.m1)} / −${fmt(p.m2)}: Kante gratfrei. Abtrag zwischen ${fmt(p.m1)} und ${fmt(p.m2)} mm.`,
    'c) Grat entsteht bei spanenden und trennenden Verfahren: Fräsen, Bohren, Drehen, Stanzen.',
  ],
});

// =====================================================================
// Karte «arten»: Bemassungsarten und Bemassungssysteme
// =====================================================================

const ARTNAME: Record<B.Art, string> = { reihe: 'Kettenbemassung', parallel: 'Parallelbemassung', steigend: 'laufende Bemassung', koord: 'Koordinatenbemassung' };
const ARTWHY: Record<B.Art, string> = {
  reihe: 'Bei der Kettenbemassung (Reihenmasse) hängen die Masse aneinander, von Bohrung zu Bohrung.',
  parallel: 'Bei der Parallelbemassung starten alle Masslinien an derselben Kante, übereinander.',
  steigend: 'Die laufende Bemassung (Stufenbemassung, im Tabellenbuch «steigende Bemassung») hat nur eine Masslinie mit Kreis am Ursprung.',
  koord: 'Bei der Koordinatenbemassung stehen die Werte in einer Tabelle.',
};

const b5 = task<O & { art: B.Art; xs: number[] }>({
  id: 'bm5', karte: 'arten', stufe: 1, familie: 'bild', title: 'Kette, parallel, laufend, Koordinaten',
  gen: () => {
    const a = zufall(15, 25), b = a + zufall(25, 35), c = b + zufall(25, 35);
    return { o: reihen(), art: pick(['reihe', 'parallel', 'steigend', 'koord'] as B.Art[]), xs: [a, b, c] };
  },
  draw: (p) => B.bemassungsart(p.art, p.xs),
  text: () => 'Ein Flachstab hat drei Bohrungen. Erkenne die Bemassungsart und wann man sie wählt.',
  asks: (p) => [
    wahl('a) Welche Bemassungsart zeigt das Bild?', p.o[0], ARTNAME[p.art],
      (Object.keys(ARTNAME) as B.Art[]).filter((a) => a !== p.art).map((a) => [ARTNAME[a], ARTWHY[p.art]] as [string, string])),
    wahl('b) Was ist der Nachteil der Kettenbemassung?', p.o[1], 'Die Toleranzen summieren sich.', [
      ['Sie braucht sehr viel Platz.', 'Die Kette braucht wenig Platz, alles liegt auf einer Linie.'],
      ['Sie ist nicht normgerecht.', 'Sie ist normgerecht. Man nimmt sie, wenn die Summe nicht stört.'],
      ['Man kann sie nicht messen.', 'Jedes einzelne Mass kann man messen.'],
    ]),
    wahl('c) Wann wählt man die Parallelbemassung?', p.o[2], 'wenn alle Masse eine Bezugskante haben', [
      ['wenn die Abstände gleich gross sind', 'Für gleiche Abstände gibt es das Teilungsmass.'],
      ['wenn sehr wenig Platz vorhanden ist', 'Bei wenig Platz ist die laufende Bemassung besser.'],
      ['wenn die Bohrungen kreisförmig liegen', 'Für Lochkreise nimmt man Teilkreis und Winkel.'],
    ]),
    wahl('d) Für welche Fertigung ist die Koordinatenbemassung besonders praktisch?', p.o[3], 'CNC-Bearbeitung von Lochbildern', [
      ['Handbohren nach Anriss', 'Beim Anreissen misst man meist von Kanten. Koordinaten helfen vor allem der Maschine.'],
      ['Drehen von Wellenabsätzen', 'Drehteile bemasst man meist parallel ab einer Stirnfläche. Koordinatentabellen sind für Lochbilder gedacht.'],
      ['Abkanten von Blechteilen', 'Beim Abkanten zählen Biegelinien, keine Lochkoordinaten.'],
    ]),
    wahl('e) Welche Masseintragung ist in der Praxis am häufigsten?', p.o[4], 'kombinierte Masseintragung', [
      ['reine Kettenbemassung', 'Eine reine Kette summiert Toleranzen. Meist mischt man mehrere Arten.'],
      ['reine Parallelbemassung', 'Reine Parallelbemassung braucht viel Platz. Meist mischt man mehrere Arten.'],
      ['reine Koordinatenbemassung', 'Koordinaten nimmt man für Lochbilder. Meist mischt man mehrere Arten.'],
    ]),
  ],
  tipps: () => [
    'Schau, wo jede Masslinie anfängt.',
    'Aneinander: Kette. Alle ab einer Kante übereinander: parallel. Eine Linie mit Kreis am Ursprung: laufend. Tabelle: Koordinaten.',
    'Jede Kette summiert Toleranzen. Mit einem Bezug (parallel, laufend, Koordinaten) passiert das nicht.',
  ],
  loesung: (p) => [
    `a) ${ARTNAME[p.art]}. ${ARTWHY[p.art]}`,
    'b) Kette: Die Toleranzen der Einzelmasse addieren sich. c) Parallel: alle Masse ab einer Bezugskante.',
    'd) Koordinaten: Die Werte lassen sich direkt ins CNC-Programm übernehmen.',
    'e) Am häufigsten ist die kombinierte Masseintragung, z. B. parallel mit Kette oder laufend.',
  ],
});

const b6 = task<O & { t: number; L: number }>({
  id: 'bm6', karte: 'arten', stufe: 2, familie: 'begruenden', title: 'Funktions-, fertigungs- oder prüfgerecht?',
  gen: () => ({ o: reihen(), t: pick([0.02, 0.03, 0.05]), L: pick([50, 60, 80, 120]) }),
  draw: (p) => B.lochplatte(`${p.L} ±${fmt(p.t)}`),
  text: (p) => `Eine Lochplatte mit zwei Bohrungen passt auf ein Gegenstück mit zwei Zylinderstiften. Der Lochabstand ${p.L} ±${fmt(p.t)} ist direkt bemasst.`,
  asks: (p) => {
    const S = ['funktionsgerecht', 'fertigungsgerecht', 'prüfgerecht'];
    const w = (k: string, o: number[], i: number, why: [string, string, string]) =>
      wahl(k, o, S[i], S.map((s, j) => [s, why[j]] as [string, string]).filter((_, j) => j !== i));
    return [
      w(`a) Der Lochabstand ${p.L} ±${fmt(p.t)} steht direkt, weil die Stifte passen müssen. Das ist …`, p.o[0], 0,
        ['', 'Fertigungsgerecht wäre: alle Masse ab dem Nullpunkt der Maschine.', 'Prüfgerecht wäre: so, wie man mit dem Messmittel misst.']),
      w('b) Alle Masse stehen ab der linken Kante, weil die CNC-Maschine dort nullt. Das ist …', p.o[1], 1,
        ['Funktionsgerecht wäre: das wichtige Mass direkt zwischen den Bohrungen.', '', 'Prüfgerecht richtet sich nach dem Messmittel, nicht nach der Maschine.']),
      w('c) Die Masse sind so gewählt, dass man sie mit dem Messschieber direkt abnehmen kann. Das ist …', p.o[2], 2,
        ['Funktionsgerecht richtet sich nach dem Gegenstück, nicht nach dem Messmittel.', 'Fertigungsgerecht richtet sich nach der Maschine.', '']),
    ];
  },
  tipps: () => [
    'Frag: Wofür sind die Masse gedacht?',
    'Funktion: Was muss zusammenpassen? Fertigung: Wie arbeitet die Maschine? Prüfung: Wie misst man?',
    'Funktionswichtige Masse stehen immer direkt und toleriert in der Zeichnung.',
  ],
  loesung: (p) => [
    `a) Funktionsgerecht: Das Mass ${p.L} ±${fmt(p.t)} entscheidet, ob die Stifte passen. Darum steht es direkt.`,
    'b) Fertigungsgerecht: ausgerichtet auf das Herstellverfahren. c) Prüfgerecht: ausgerichtet auf das Messmittel.',
  ],
});

const b7 = task<O & { n: number; t: number; a: number }>({
  id: 'bm7', karte: 'arten', stufe: 2, familie: 'waswaere', title: 'Was wäre wenn: Kette statt parallel',
  gen: () => ({ o: reihen(), n: pick([3, 4, 5, 6]), t: pick([0.05, 0.1, 0.2]), a: pick([20, 25, 30]) }),
  draw: (p) => B.bemassungsart('reihe', [p.a, 2 * p.a + 5, 3 * p.a + 10]),
  text: (p) => `Ein Flachstab hat ${p.n} Bohrungen hintereinander. Jedes Mass hat die Toleranz ±${fmt(p.t)} (Allgemeintoleranz). Das Bild zeigt nur den Anfang. Was passiert mit dem Abstand von der linken Kante zur letzten Bohrung?`,
  asks: (p) => [
    { k: 'a) Grösste Abweichung bei Kettenbemassung: ±', unit: 'mm', v: p.n * p.t, tol: 0.001 },
    { k: 'b) Grösste Abweichung bei Parallelbemassung: ±', unit: 'mm', v: p.t, tol: 0.001 },
    wahl('c) Was schliesst du daraus?', p.o[2], 'Ein wichtiges Mass ab der Kante direkt eintragen.', [
      ['Die Allgemeintoleranz einfach halbieren.', 'Das hilft nur wenig und verteuert jedes Mass.'],
      ['Die Kette rechts beginnen lassen.', 'Dann summieren sich die Toleranzen von rechts her. Das wichtige Mass fehlt weiter.'],
      ['Mehr Masse in die Kette setzen.', 'Mehr Masse in der Kette summieren noch mehr Toleranzen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.t, msg: 'Bei der Kette addieren sich alle Toleranzen bis zur letzten Bohrung.' },
    { ask: 0, v: (p.n - 1) * p.t, msg: `Von der Kante bis zur letzten Bohrung sind es ${p.n} Masse, nicht ${p.n - 1}.` },
    { ask: 1, v: p.n * p.t, msg: 'Bei der Parallelbemassung gilt jedes Mass allein ab der Kante. Es addiert sich nichts.' },
  ],
  tipps: (p) => [
    'Bei der Kette hängt jede Bohrung an der vorherigen.',
    `Von der Kante bis zur letzten Bohrung liegen ${p.n} Masse in der Kette.`,
    `Kette: ${p.n} · ${fmt(p.t)}. Parallel: Das Mass zur letzten Bohrung hat nur seine eigene Toleranz.`,
  ],
  loesung: (p) => [
    `a) Kette: ${p.n} Masse × ±${fmt(p.t)} = ±${fmt(p.n * p.t)} mm im ungünstigsten Fall.`,
    `b) Parallel: Das Mass zur letzten Bohrung steht direkt ab der Kante: ±${fmt(p.t)} mm.`,
    'c) Funktionswichtige Masse direkt ab dem Bezug eintragen.',
  ],
});

const b8 = task<O & { xs: number[] }>({
  id: 'bm8', karte: 'arten', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: von laufend zu Einzelmassen',
  gen: () => {
    const a = zufall(12, 22), b = a + zufall(22, 34), c = b + zufall(22, 34);
    return { o: reihen(), xs: [a, b, c] };
  },
  draw: (p) => B.bemassungsart('steigend', p.xs),
  text: (p) => `Der Flachstab ist laufend bemasst (Tabellenbuch: steigende Bemassung): ${p.xs.join(', ')}. Die Werkstatt will die Abstände von Bohrung zu Bohrung wissen.`,
  asks: (p) => [
    { k: 'a) Abstand Bohrung 1 bis 2', unit: 'mm', v: p.xs[1] - p.xs[0], tol: 0.001 },
    { k: 'b) Abstand Bohrung 2 bis 3', unit: 'mm', v: p.xs[2] - p.xs[1], tol: 0.001 },
    wahl('c) Woran erkennst du die laufende Bemassung?', p.o[2], 'Kreis am Nullpunkt, eine Masslinie', [
      ['Klammer um jede Masszahl', 'Klammern bedeuten Hilfsmass. Damit hat die laufende Bemassung nichts zu tun.'],
      ['Tabelle mit X- und Y-Werten', 'Das ist die Koordinatenbemassung.'],
      ['Masslinien übereinander gestuft', 'Das ist die Parallelbemassung.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.xs[1], msg: `${p.xs[1]} ist der Abstand ab dem Nullpunkt. Zieh ${p.xs[0]} ab.` },
    { ask: 1, v: p.xs[2], msg: `${p.xs[2]} ist der Abstand ab dem Nullpunkt. Zieh ${p.xs[1]} ab.` },
  ],
  tipps: () => [
    'Bei der laufenden Bemassung gilt jede Zahl ab dem Ursprung (Kreis).',
    'Der Abstand zweier Bohrungen ist die Differenz ihrer Zahlen.',
    'Grössere Zahl minus kleinere Zahl.',
  ],
  loesung: (p) => [
    `a) ${p.xs[1]} − ${p.xs[0]} = ${p.xs[1] - p.xs[0]} mm. b) ${p.xs[2]} − ${p.xs[1]} = ${p.xs[2] - p.xs[1]} mm.`,
    'c) Steigende Bemassung: ein Kreis am Nullpunkt und nur eine Masslinie. Die Zahlen stehen an den Masshilfslinien.',
  ],
});

// =====================================================================
// Karte «rechnen»: Teilungen, Koordinaten, Blech
// =====================================================================

const b9 = task<O & { n: number; a: number }>({
  id: 'bm9', karte: 'rechnen', stufe: 1, familie: 'rechnen', title: 'Teilungsmass ausrechnen',
  gen: () => ({ o: reihen(), n: zufall(8, 17), a: pick([12, 15, 18, 20, 24, 25]) }),
  draw: (p) => B.teilung(p.n, `${p.n} × ${p.a} (= ?)`),
  text: (p) => `Ein Flacheisen hat Bohrungen im gleichen Abstand. Das Teilungsmass heisst ${p.n} × ${p.a} (= ?).`,
  asks: (p) => [
    { k: 'a) Gesamtlänge der Teilung', unit: 'mm', v: p.n * p.a, tol: 0.001 },
    { k: 'b) Anzahl Bohrungen', unit: 'Stück', v: p.n + 1, tol: 0.001 },
    wahl('c) Was steht in der Klammer (= …)?', p.o[2], 'die Gesamtlänge als Hilfsmass', [
      ['die Toleranz der Teilung', 'Toleranzen stehen nie in runden Klammern.'],
      ['die Anzahl der Bohrungen', 'Die Anzahl der Teilungen steht vor dem ×.'],
      ['der Abstand zur Werkstückkante', 'Die Klammer gehört zur Teilung, nicht zur Kante.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: (p.n + 1) * p.a, msg: `${p.n} ist die Anzahl Teilungen (Abstände), nicht die Anzahl Bohrungen.` },
    { ask: 1, v: p.n, msg: `${p.n} Abstände brauchen eine Bohrung mehr, wie beim Zaun: ${p.n} Felder, ${p.n + 1} Pfähle.` },
  ],
  tipps: (p) => [
    'Teilungsmass: Anzahl Teilungen × Abstand (= Gesamtlänge).',
    `Gesamtlänge = ${p.n} · ${p.a}.`,
    'Bohrungen = Teilungen + 1.',
  ],
  loesung: (p) => [
    `a) ${p.n} · ${p.a} = ${p.n * p.a} mm. b) ${p.n} Teilungen haben ${p.n + 1} Bohrungen.`,
    'c) In der Klammer steht die Gesamtlänge als Hilfsmass, nur zur Information.',
  ],
});

const b10 = task<{ n: number; d: number }>({
  id: 'bm10', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Lochkreis: Winkel und Sehne',
  gen: () => ({ n: pick([5, 6, 8, 10, 12]), d: pick([50, 60, 80, 100, 120]) }),
  draw: (p) => B.lochkreis(p.n, p.d),
  text: (p) => `Ein Flansch hat ${p.n} Bohrungen gleichmässig auf dem Teilkreis ⌀${p.d}. Für das Anreissen brauchst du den Teilungswinkel und den Abstand s zweier Nachbarbohrungen (Sehne).`,
  asks: (p) => [
    { k: 'a) Teilungswinkel', unit: '°', v: 360 / p.n },
    { k: 'b) Sehne s', unit: 'mm', v: p.d * Math.sin(rad(180 / p.n)), tol: 0.005 },
  ],
  fehler: (p) => [
    { ask: 1, v: (p.d / 2) * Math.sin(rad(180 / p.n)), msg: 'Mit dem Radius gerechnet? Die Formel braucht den Durchmesser d: s = d · sin(180° : n).' },
    { ask: 1, v: p.d * Math.sin(rad(360 / p.n)), msg: 'Mit dem ganzen Teilungswinkel gerechnet? In die Formel kommt der halbe: 180° : n.' },
    { ask: 1, v: (Math.PI * p.d) / p.n, msg: 'Das ist der Bogen, nicht die gerade Strecke. Die Sehne ist etwas kürzer.' },
  ],
  tipps: (p) => [
    'Der volle Kreis hat 360°.',
    `Teilungswinkel = 360° : ${p.n}. Die Sehne bildet mit den zwei Radien ein gleichschenkliges Dreieck.`,
    `s = d · sin(180° : n) = ${p.d} · sin(${fmt(180 / p.n)}°). Rechner auf DEG.`,
  ],
  loesung: (p) => [
    `a) 360° : ${p.n} = ${fmt(360 / p.n)}°.`,
    `b) s = d · sin(180° : n) = ${p.d} · sin(${fmt(180 / p.n)}°) = ${fmt(p.d * Math.sin(rad(180 / p.n)))} mm.`,
    p.n === 6 ? 'Bei 6 Bohrungen ist die Sehne gleich dem Radius. Das ist eine gute Kontrolle.' : `Kontrolle: Die Sehne ist etwas kürzer als der Bogen π · d : n = ${fmt((Math.PI * p.d) / p.n)} mm.`,
  ],
});

const b11 = task<{ n: number; a: number }>({
  id: 'bm11', karte: 'rechnen', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: von der Summe zur Teilung',
  gen: () => ({ n: zufall(5, 14), a: pick([15, 20, 25, 30, 35]) }),
  draw: (p) => B.teilung(p.n, `n × ${p.a} (= ${p.n * p.a})`),
  text: (p) => `Das Teilungsmass ist nur halb lesbar: n × ${p.a} (= ${p.n * p.a}). Wie viele Bohrungen musst du bohren?`,
  asks: (p) => [
    { k: 'a) Anzahl Teilungen n', unit: 'Stück', v: p.n, tol: 0.001 },
    { k: 'b) Anzahl Bohrungen', unit: 'Stück', v: p.n + 1, tol: 0.001 },
  ],
  fehler: (p) => [{ ask: 1, v: p.n, msg: `${p.n} Teilungen sind die Abstände. Es braucht eine Bohrung mehr.` }],
  tipps: (p) => [
    'Gesamtlänge = n × Abstand. Umgestellt: n = Gesamtlänge : Abstand.',
    `n = ${p.n * p.a} : ${p.a}.`,
    'Bohrungen = Teilungen + 1.',
  ],
  loesung: (p) => [`a) n = ${p.n * p.a} : ${p.a} = ${p.n}.`, `b) ${p.n} Teilungen haben ${p.n + 1} Bohrungen (wie Zaunfelder und Pfähle).`],
});

const b12 = task<{ p1: [number, number]; p2: [number, number] }>({
  id: 'bm12', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Koordinatentabelle: Abstand zweier Bohrungen',
  gen: () => {
    const x1 = zufall(10, 30), y1 = zufall(8, 20);
    return { p1: [x1, y1], p2: [x1 + zufall(30, 60), y1 + zufall(20, 38)] };
  },
  draw: (p) => B.koordinaten(p.p1, p.p2),
  text: (p) => `Die Koordinatentabelle gibt Bohrung 1 bei X ${p.p1[0]} / Y ${p.p1[1]} und Bohrung 2 bei X ${p.p2[0]} / Y ${p.p2[1]}. Wie weit liegen die Mitten auseinander?`,
  asks: (p) => {
    const dx = p.p2[0] - p.p1[0], dy = p.p2[1] - p.p1[1];
    return [
      { k: 'a) ΔX', unit: 'mm', v: dx, tol: 0.001 },
      { k: 'b) ΔY', unit: 'mm', v: dy, tol: 0.001 },
      { k: 'c) Abstand der Mitten', unit: 'mm', v: Math.hypot(dx, dy), tol: 0.002 },
    ];
  },
  fehler: (p) => {
    const dx = p.p2[0] - p.p1[0], dy = p.p2[1] - p.p1[1];
    return [
      { ask: 2, v: dx + dy, msg: 'ΔX und ΔY stehen rechtwinklig. Addieren gilt nicht, du brauchst den Pythagoras.' },
      { ask: 2, v: Math.hypot(p.p2[0], p.p2[1]), msg: 'Das ist der Abstand von Bohrung 2 zum Nullpunkt. Rechne mit den Differenzen.' },
    ];
  },
  tipps: () => [
    'Zuerst die Differenzen in X und in Y.',
    'ΔX und ΔY bilden ein rechtwinkliges Dreieck mit dem gesuchten Abstand.',
    'Abstand = √(ΔX² + ΔY²).',
  ],
  loesung: (p) => {
    const dx = p.p2[0] - p.p1[0], dy = p.p2[1] - p.p1[1];
    return [
      `ΔX = ${p.p2[0]} − ${p.p1[0]} = ${dx} mm. ΔY = ${p.p2[1]} − ${p.p1[1]} = ${dy} mm.`,
      `Abstand = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${fmt(Math.hypot(dx, dy))} mm.`,
    ];
  },
});

const b13 = task<{ a: number; b: number; t: number; R: number }>({
  id: 'bm13', karte: 'rechnen', stufe: 3, familie: 'rechnen', title: 'Blechwinkel: gestreckte Länge',
  gen: () => ({ a: pick([40, 50, 60, 70]), b: pick([30, 40, 45, 50]), t: pick([2, 3, 4]), R: pick([4, 5, 6, 8]) }),
  draw: (p) => B.blechwinkel(p.a, p.b, p.t, p.R),
  text: (p) =>
    `Ein Blechwinkel (90°) hat die Aussenmasse a = ${p.a} und b = ${p.b}. Blechdicke t = ${p.t} mm, Innenradius R = ${p.R} mm. Annahme: Die neutrale Faser liegt in der Blechmitte. Wie lang muss der Zuschnitt sein?`,
  asks: (p) => {
    const bog = ((p.R + p.t / 2) * Math.PI) / 2;
    return [
      { k: "a) gerade Länge a′ = a − t − R", unit: 'mm', v: p.a - p.t - p.R, tol: 0.001 },
      { k: "b) gerade Länge b′ = b − t − R", unit: 'mm', v: p.b - p.t - p.R, tol: 0.001 },
      { k: 'c) Bogen in der neutralen Faser', unit: 'mm', v: bog, tol: 0.003 },
      { k: 'd) gestreckte Länge L', unit: 'mm', v: p.a + p.b - 2 * (p.t + p.R) + bog, tol: 0.006 },
    ];
  },
  fehler: (p) => {
    const bog = ((p.R + p.t / 2) * Math.PI) / 2;
    return [
      { ask: 2, v: (p.R * Math.PI) / 2, msg: 'Das ist der Innenbogen. Die neutrale Faser liegt in der Blechmitte: Radius R + t : 2.' },
      { ask: 2, v: (p.R + p.t / 2) * Math.PI, msg: 'Ein 90°-Bogen ist ein Viertelkreis: Umfang : 4, also r · π : 2.' },
      { ask: 3, v: p.a + p.b, msg: 'a + b zählt die Ecke doppelt und vergisst, dass der Bogen kürzer ist.' },
      { ask: 3, v: p.a - p.t - p.R + p.b - p.t - p.R + (p.R * Math.PI) / 2, msg: 'Der Bogen gehört in die neutrale Faser (R + t : 2), nicht an den Innenradius.' },
      { ask: 3, v: p.a + p.b - 2 * (p.t + p.R) + bog * 2, msg: 'Der Bogen kommt nur einmal dazu.' },
    ];
  },
  tipps: (p) => [
    'Zerlege den Winkel: zwei gerade Stücke und ein Viertelkreis.',
    `Gerade Stücke: Aussenmass minus t minus R. Radius der neutralen Faser: R + t : 2 = ${fmt(p.R + p.t / 2)} mm.`,
    'L = a′ + b′ + (R + t : 2) · π : 2.',
  ],
  loesung: (p) => {
    const a1 = p.a - p.t - p.R, b1 = p.b - p.t - p.R, r = p.R + p.t / 2, bog = (r * Math.PI) / 2;
    return [
      `a′ = ${p.a} − ${p.t} − ${p.R} = ${a1} mm. b′ = ${p.b} − ${p.t} − ${p.R} = ${b1} mm.`,
      `Bogen = (${p.R} + ${fmt(p.t / 2)}) · π : 2 = ${fmt(r)} · 1,5708 = ${fmt(bog, 2)} mm.`,
      `L = ${a1} + ${b1} + ${fmt(bog, 2)} = ${fmt(a1 + b1 + bog, 2)} mm.`,
      'Bohrungen im Blech bemasst man nicht ab der Biegekante. Sie entstehen im flachen Zuschnitt, bevor es die Biegekante gibt.',
    ];
  },
});

const b14 = task<O & { dx: number; dy: number }>({
  id: 'bm14', karte: 'rechnen', stufe: 1, familie: 'schaetzen', title: 'Schätzen: Abstand ohne Rechner',
  gen: () => ({ o: reihen(), dx: pick([30, 40, 60, 80]), dy: pick([30, 40, 60, 80]) }),
  draw: (p) => B.koordinaten([10, 10], [10 + p.dx, 10 + p.dy]),
  text: (p) => `Zwei Bohrungen liegen ΔX = ${p.dx} mm und ΔY = ${p.dy} mm auseinander. Ohne Rechner: Welcher Abstand ist plausibel?`,
  asks: (p) => {
    const d = Math.hypot(p.dx, p.dy), gr = Math.max(p.dx, p.dy);
    return [wahl('Abstand der Mitten etwa', p.o[0], `${fmt(Math.round(d))} mm`, [
      [`${p.dx + p.dy} mm`, 'Das ist der Weg um die Ecke. Die Gerade ist kürzer.'],
      [`${fmt(Math.round(gr * 0.9))} mm`, 'Die Schräge ist immer länger als die längere Kathete.'],
      [`${fmt(Math.round(d * 1.6))} mm`, 'Länger als ΔX + ΔY geht nicht.'],
    ])];
  },
  tipps: () => [
    'Die Schräge ist länger als die längere Seite.',
    'Sie ist aber kürzer als beide Seiten zusammen.',
    'Gleich lange Seiten: Schräge ≈ 1,4 × Seite.',
  ],
  loesung: (p) => {
    const d = Math.hypot(p.dx, p.dy);
    return [
      `Grenzen: grösser als ${Math.max(p.dx, p.dy)} mm, kleiner als ${p.dx + p.dy} mm.`,
      `Genau: √(${p.dx}² + ${p.dy}²) = ${fmt(d)} mm.`,
    ];
  },
});

// =====================================================================
// Karte «pruefen»: Fehler in Zeichnungen und Rechnungen finden
// =====================================================================

const b15 = task<O & { r: number[] }>({
  id: 'bm15', karte: 'pruefen', stufe: 2, familie: 'fehler', title: 'Fehler finden: Was ist falsch bemasst?',
  gen: () => ({ o: reihen(), r: mische(4) }),
  draw: (p) => B.fehlerBild(p.r, new Set(['radius', 'durchm', 'abstand'])),
  text: () => 'Ein Lernender hat die Platte bemasst. Drei der vier nummerierten Masse sind falsch eingetragen. Finde sie.',
  asks: (p) => {
    // Reihenfolge im Bild: laenge, durchm, radius, abstand
    const nr = (i: number) => p.r[i] + 1;
    return [
      wahl('a) Welches Mass ist richtig eingetragen?', p.o[0], `Nr. ${nr(0)}`, [1, 2, 3].map((i) => [`Nr. ${nr(i)}`, 'Dieses Mass hat einen Fehler. Schau die Pfeile, das Symbol und den Abstand an.'] as [string, string])),
      wahl(`b) Was ist an Nr. ${nr(1)} falsch?`, p.o[1], 'Das ⌀ fehlt vor der Zahl.', [
        ['Die Zahl steht zu weit weg.', 'Die Zahl darf an einer Hinweislinie stehen. Das ist korrekt.'],
        ['Es müsste R26 heissen.', 'Bohrungen bemasst man mit dem Durchmesser.'],
        ['Die Bohrung braucht kein Mass.', 'Jede Bohrung braucht ein Mass.'],
      ]),
      wahl(`c) Was ist an Nr. ${nr(2)} falsch?`, p.o[2], 'Ein Radius hat nur einen Pfeil.', [
        ['Es müsste ⌀120 heissen.', 'Ein Viertelbogen bemasst man mit dem Radius.'],
        ['Das R muss hinter die Zahl.', 'Das Formsymbol steht immer vor der Zahl.'],
        ['Ein Radius hat keinen Pfeil.', 'Ohne Pfeil weiss niemand, welcher Bogen gemeint ist.'],
      ]),
      wahl(`d) Was ist an Nr. ${nr(3)} falsch?`, p.o[3], 'Masslinie zu nah an der Kante.', [
        ['Masslinie gehört ins Teil.', 'Masslinien gehören nach aussen. Nur der Abstand ist zu klein.'],
        ['Die Pfeile zeigen nach innen.', 'Pfeile innen sind richtig, wenn genug Platz ist.'],
        ['Die Länge ist doppelt bemasst.', 'Die Länge steht nur einmal. Das Problem ist der Abstand zur Kante.'],
      ]),
    ];
  },
  tipps: () => [
    'Prüfe jedes Mass: Formsymbol, Anzahl Pfeile, Abstand zur Kante.',
    'Bohrung: ⌀ vor der Zahl. Radius: ein Pfeil am Bogen.',
    'Die erste Masslinie braucht deutlich Abstand zur Körperkante (Richtwert etwa 10 mm).',
  ],
  loesung: (p) => [
    `a) Richtig ist Nr. ${p.r[0] + 1}: die Höhe 110 mit genug Abstand.`,
    `b) Nr. ${p.r[1] + 1}: Vor der 52 fehlt das ⌀. c) Nr. ${p.r[2] + 1}: R60 mit zwei Pfeilen. Ein Radius hat nur einen.`,
    `d) Nr. ${p.r[3] + 1}: Die Masslinie klebt an der Kante. Mehr Abstand macht die Zeichnung lesbar (ISO 129-1).`,
  ],
});

const b16 = task<O & { a: number; b: number; t: number; R: number }>({
  id: 'bm16', karte: 'pruefen', stufe: 3, familie: 'fehler', title: 'Fehler finden: Zuschnitt zu lang',
  gen: () => ({ o: reihen(), a: pick([50, 60, 80]), b: pick([40, 50, 60]), t: pick([2, 3]), R: pick([4, 5, 6]) }),
  draw: (p) => B.blechwinkel(p.a, p.b, p.t, p.R),
  text: (p) =>
    `Eine Lernende schneidet für den Blechwinkel einen Streifen von a + b = ${p.a + p.b} mm zu. Nach dem Abkanten sind beide Schenkel zu lang. (Neutrale Faser in der Blechmitte.)`,
  asks: (p) => {
    const L = p.a + p.b - 2 * (p.t + p.R) + ((p.R + p.t / 2) * Math.PI) / 2;
    return [
      wahl('a) Was hat sie falsch gemacht?', p.o[0], 'Ecke doppelt gezählt, Bogen vergessen', [
        ['Innenmasse statt Aussenmasse genommen', 'Sie hat die Aussenmasse a und b addiert. Gerade das ist zu viel.'],
        ['Blechdicke nicht mitgezählt', 'Die Dicke steckt schon in den Aussenmassen. Sie muss sogar abgezogen werden.'],
        ['Den Winkel falsch abgekantet', 'Auch bei genau 90° wäre der Streifen zu lang.'],
      ]),
      { k: 'b) richtige gestreckte Länge L', unit: 'mm', v: L, tol: 0.006 },
      { k: 'c) Der Streifen war zu lang um', unit: 'mm', v: p.a + p.b - L, tol: 0.01 },
    ];
  },
  fehler: (p) => [{ ask: 1, v: p.a + p.b, msg: 'Das ist genau der Fehler der Lernenden. Rechne mit den geraden Stücken und dem Bogen.' }],
  tipps: (p) => [
    'Aussenmasse überlappen sich in der Ecke.',
    `Gerade Stücke: a − t − R und b − t − R. Bogen: (R + t : 2) · π : 2 mit R + t : 2 = ${fmt(p.R + p.t / 2)}.`,
    'Differenz = a + b − L.',
  ],
  loesung: (p) => {
    const a1 = p.a - p.t - p.R, b1 = p.b - p.t - p.R, bog = ((p.R + p.t / 2) * Math.PI) / 2, L = a1 + b1 + bog;
    return [
      'a) Die Aussenmasse a und b messen beide bis zur äusseren Ecke. In a + b steckt die Ecke doppelt.',
      `b) L = ${a1} + ${b1} + ${fmt(bog, 2)} = ${fmt(L, 2)} mm.`,
      `c) ${p.a + p.b} − ${fmt(L, 2)} = ${fmt(p.a + p.b - L, 2)} mm zu lang.`,
    ];
  },
});

// =====================================================================
// Konturpunkte (Übergangspunkte für die Konturerstellung, z. B. CNC oder CAD)
// =====================================================================

const f2 = (v: number) => fmt(v, 2);

const b17 = task<{ B: number; H: number; c: number }>({
  id: 'bm17', karte: 'rechnen', stufe: 1, familie: 'rechnen', title: 'Konturpunkte an der Fase',
  gen: () => ({ B: pick([60, 70, 80, 90]), H: pick([40, 45, 50, 55]), c: pick([5, 6, 8, 10]) }),
  draw: (p) => B.konturEcke(p.B, p.H, { fase: p.c }, [
    { n: 'P1', x: p.B - p.c, y: p.H, tab: ['?', '?'] }, { n: 'P2', x: p.B, y: p.H - p.c, tab: ['?', '?'] }]),
  loesungsbild: (p) => B.konturEcke(p.B, p.H, { fase: p.c }, [
    { n: 'P1', x: p.B - p.c, y: p.H, tab: [String(p.B - p.c), String(p.H)] }, { n: 'P2', x: p.B, y: p.H - p.c, tab: [String(p.B), String(p.H - p.c)] }], { hilfe: true }),
  text: (p) => `Die Platte ${p.B} × ${p.H} hat oben rechts eine Fase ${p.c} × 45°. Der Nullpunkt liegt unten links. Für das CNC-Programm brauchst du die beiden Konturpunkte P1 (Anfang der Fase oben) und P2 (Ende der Fase rechts).`,
  asks: (p) => [
    { k: 'a) P1: X', unit: 'mm', v: p.B - p.c, tol: 0.001 },
    { k: 'b) P1: Y', unit: 'mm', v: p.H, tol: 0.001 },
    { k: 'c) P2: X', unit: 'mm', v: p.B, tol: 0.001 },
    { k: 'd) P2: Y', unit: 'mm', v: p.H - p.c, tol: 0.001 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.c, msg: 'Die Fase liegt rechts. X zählt vom Nullpunkt links: B − c.' },
    { ask: 0, v: p.B, msg: 'Das ist die Ecke ohne Fase. Die Fase nimmt c weg: B − c.' },
    { ask: 3, v: p.H, msg: 'Das ist die Ecke ohne Fase. Die Fase nimmt c weg: H − c.' },
  ],
  tipps: (p) => [
    'Bei 45° ist die Fase in X und in Y gleich lang: c.',
    `P1 liegt auf der Oberkante, also Y = ${p.H}. Von der rechten Kante geht man c nach links.`,
    'P1 = (B − c / H). P2 = (B / H − c).',
  ],
  loesung: (p) => [
    'X<sub>1</sub> = B − c',
    `P1: X = ${p.B} − ${p.c} = ${p.B - p.c} mm, Y = H = ${p.H} mm.`,
    `P2: X = B = ${p.B} mm, Y = ${p.H} − ${p.c} = ${p.H - p.c} mm.`,
    'Kontrolle: Von P1 nach P2 geht es c nach rechts und c nach unten. Das passt zu 45°.',
  ],
});

const b18 = task<{ B: number; H: number; R: number }>({
  id: 'bm18', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Übergangspunkte am Radius',
  gen: () => ({ B: pick([60, 70, 80, 90]), H: pick([40, 45, 50, 55]), R: pick([8, 10, 12, 15]) }),
  draw: (p) => B.konturEcke(p.B, p.H, { R: p.R }, [
    { n: 'P1', x: p.B - p.R, y: p.H, tab: ['?', '?'] }, { n: 'P2', x: p.B, y: p.H - p.R, tab: ['?', '?'] }]),
  loesungsbild: (p) => B.konturEcke(p.B, p.H, { R: p.R }, [
    { n: 'P1', x: p.B - p.R, y: p.H, tab: [String(p.B - p.R), String(p.H)] }, { n: 'P2', x: p.B, y: p.H - p.R, tab: [String(p.B), String(p.H - p.R)] },
    { n: 'M', x: p.B - p.R, y: p.H - p.R, tab: [String(p.B - p.R), String(p.H - p.R)] }], { mitte: true, hilfe: true }),
  text: (p) => `Die Platte ${p.B} × ${p.H} hat oben rechts eine Rundung R${p.R}. Nullpunkt unten links. Gesucht sind der Mittelpunkt M des Radius und die Übergangspunkte P1 (Gerade oben geht in den Bogen über) und P2 (Bogen geht in die Gerade rechts über).`,
  asks: (p) => [
    { k: 'a) M: X', unit: 'mm', v: p.B - p.R, tol: 0.001 },
    { k: 'b) M: Y', unit: 'mm', v: p.H - p.R, tol: 0.001 },
    { k: 'c) P1: X', unit: 'mm', v: p.B - p.R, tol: 0.001 },
    { k: 'd) P2: Y', unit: 'mm', v: p.H - p.R, tol: 0.001 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.B, msg: 'Der Mittelpunkt liegt nicht auf der Kante. Er liegt R von beiden Kanten entfernt.' },
    { ask: 2, v: p.B - p.R * Math.SQRT1_2, msg: 'Der Übergangspunkt liegt genau über dem Mittelpunkt, nicht auf der Schräge.' },
    { ask: 3, v: p.H, msg: 'Das wäre die scharfe Ecke. Der Bogen beginnt R tiefer.' },
  ],
  tipps: () => [
    'Der Bogen berührt beide Kanten. Der Mittelpunkt liegt darum R von jeder Kante entfernt.',
    'M = (B − R / H − R).',
    'Die Übergangspunkte liegen senkrecht über und waagrecht neben M: P1 hat das X von M, P2 das Y von M.',
  ],
  loesung: (p) => [
    'X<sub>M</sub> = B − R',
    `M: X = ${p.B} − ${p.R} = ${p.B - p.R} mm, Y = ${p.H} − ${p.R} = ${p.H - p.R} mm.`,
    `P1 = (${p.B - p.R} / ${p.H}): gleiches X wie M, auf der Oberkante.`,
    `P2 = (${p.B} / ${p.H - p.R}): gleiches Y wie M, auf der rechten Kante.`,
    'Merke: Am Übergangspunkt steht der Radius senkrecht auf der Geraden. So geht die Kontur ohne Knick weiter (tangential).',
  ],
});

const b19 = task<O & { B: number; H: number; R: number }>({
  id: 'bm19', karte: 'rechnen', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: Radius aus der Punktetabelle',
  gen: () => ({ o: reihen(), B: pick([64, 72, 85, 96]), H: pick([42, 48, 56]), R: pick([6, 9, 12, 14]) }),
  draw: (p) => B.konturEcke(p.B, p.H, { R: p.R }, [
    { n: 'P1', x: p.B - p.R, y: p.H, tab: [String(p.B - p.R), String(p.H)] }, { n: 'P2', x: p.B, y: p.H - p.R, tab: [String(p.B), String(p.H - p.R)] }], { ohneR: true }),
  loesungsbild: (p) => B.konturEcke(p.B, p.H, { R: p.R }, [
    { n: 'P1', x: p.B - p.R, y: p.H, tab: [String(p.B - p.R), String(p.H)] }, { n: 'P2', x: p.B, y: p.H - p.R, tab: [String(p.B), String(p.H - p.R)] },
    { n: 'M', x: p.B - p.R, y: p.H - p.R, tab: [String(p.B - p.R), String(p.H - p.R)] }], { mitte: true, hilfe: true }),
  text: (p) => `In der Zeichnung fehlt das Radiusmass. Die Punktetabelle gibt P1 = (${p.B - p.R} / ${p.H}) und P2 = (${p.B} / ${p.H - p.R}). P1 und P2 sind die Übergangspunkte des Bogens. Bestimme R und den Mittelpunkt M.`,
  asks: (p) => [
    { k: 'a) Radius R', unit: 'mm', v: p.R, tol: 0.001 },
    { k: 'b) M: X', unit: 'mm', v: p.B - p.R, tol: 0.001 },
    { k: 'c) M: Y', unit: 'mm', v: p.H - p.R, tol: 0.001 },
    wahl('d) Hätte die Ecke statt R eine Fase, wie sähe die Tabelle aus?', p.o[0], 'gleich: P1 und P2 bleiben', [
      ['P1 und P2 rücken zur Ecke', `Eine Fase ${p.R} × 45° beginnt und endet an denselben Stellen wie R${p.R}.`],
      ['P1 und P2 rücken zur Mitte', `Eine Fase ${p.R} × 45° beginnt und endet an denselben Stellen wie R${p.R}.`],
      ['nur P2 wäre verschoben', 'Beide Punkte liegen gleich weit von der Ecke weg, bei Fase und Radius.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: Math.hypot(p.R, p.R), msg: 'Das ist die Schräge von P1 nach P2. Der Radius ist der Abstand jedes Punkts zur Ecke.' },
    { ask: 0, v: p.B - p.R, msg: 'Das ist X von P1. R ist die Differenz X von P2 minus X von P1.' },
  ],
  tipps: () => [
    'P1 liegt R links von der rechten Kante. P2 liegt R unter der Oberkante.',
    'R = X<sub>2</sub> − X<sub>1</sub> (zur Kontrolle auch Y<sub>1</sub> − Y<sub>2</sub>).',
    'M hat das X von P1 und das Y von P2.',
  ],
  loesung: (p) => [
    'R = X<sub>2</sub> − X<sub>1</sub>',
    `R = ${p.B} − ${p.B - p.R} = ${p.R} mm. Kontrolle: ${p.H} − ${p.H - p.R} = ${p.R} mm.`,
    `M = (${p.B - p.R} / ${p.H - p.R}): X von P1, Y von P2.`,
    'd) Die Tabelle allein verrät nicht, ob Fase oder Radius. Das sagt erst die Wegart im Programm (Gerade oder Kreisbogen) oder die Zeichnung.',
  ],
});

const b20 = task<O & { B: number; H: number; R: number }>({
  id: 'bm20', karte: 'pruefen', stufe: 3, familie: 'fehler', title: 'Fehler finden: Punkt in der Bogenmitte',
  gen: () => ({ o: reihen(), B: pick([70, 80, 90]), H: pick([45, 50, 55]), R: pick([10, 12, 15, 20]) }),
  draw: (p) => B.konturEcke(p.B, p.H, { R: p.R }, [
    { n: 'P3', x: p.B - p.R + p.R * Math.SQRT1_2, y: p.H - p.R + p.R * Math.SQRT1_2, tab: [f2(p.B - p.R * Math.SQRT1_2), f2(p.H - p.R * Math.SQRT1_2)] }]),
  loesungsbild: (p) => B.konturEcke(p.B, p.H, { R: p.R }, [
    { n: 'M', x: p.B - p.R, y: p.H - p.R, tab: [String(p.B - p.R), String(p.H - p.R)] },
    { n: 'P3', x: p.B - p.R + p.R * Math.SQRT1_2, y: p.H - p.R + p.R * Math.SQRT1_2, tab: [f2(p.B - p.R + p.R * Math.SQRT1_2), f2(p.H - p.R + p.R * Math.SQRT1_2)] }], { mitte: true }),
  text: (p) => `Für die Prüfung will ein Lernender den Punkt P3 in der Mitte des Bogens R${p.R} messen (unter 45°). Er rechnet X = ${p.B} − ${p.R} · 0,707 und Y = ${p.H} − ${p.R} · 0,707 und trägt das in die Tabelle ein. Der Messtaster fährt ins Leere.`,
  asks: (p) => [
    wahl('a) Was hat er falsch gemacht?', p.o[0], 'von der Ecke statt von M gerechnet', [
      ['mit sin statt mit cos gerechnet', 'Bei 45° sind sin und cos gleich gross (0,707). Daran liegt es nicht.'],
      ['den Durchmesser statt R genommen', `Er hat mit ${p.R} gerechnet, das ist schon der Radius.`],
      ['X und Y vertauscht eingetragen', 'Die Werte gehören schon in die richtigen Spalten.'],
    ]),
    { k: 'b) richtig: P3 X', unit: 'mm', v: p.B - p.R + p.R * Math.SQRT1_2, tol: 0.002, d: 2 },
    { k: 'c) richtig: P3 Y', unit: 'mm', v: p.H - p.R + p.R * Math.SQRT1_2, tol: 0.002, d: 2 },
  ],
  fehler: (p) => [
    { ask: 1, v: p.B - p.R * Math.SQRT1_2, msg: 'Das ist genau der Fehler des Lernenden. Der Bogen dreht sich um M, nicht um die Ecke.' },
    { ask: 1, v: p.B - p.R, msg: 'Das ist X von M. Von M aus geht es noch R · cos 45° nach rechts.' },
  ],
  tipps: (p) => [
    'Jeder Punkt auf dem Bogen liegt genau R vom Mittelpunkt M entfernt, nicht von der Ecke.',
    `Zuerst M: (${p.B} − ${p.R} / ${p.H} − ${p.R}).`,
    'Von M aus unter 45°: X<sub>3</sub> = X<sub>M</sub> + R · cos 45°, Y<sub>3</sub> = Y<sub>M</sub> + R · sin 45°.',
  ],
  loesung: (p) => {
    const xm = p.B - p.R, ym = p.H - p.R, d = p.R * Math.SQRT1_2;
    return [
      'X<sub>3</sub> = X<sub>M</sub> + R · cos 45°',
      `M = (${xm} / ${ym}). R · cos 45° = ${p.R} · 0,7071 = ${f2(d)} mm.`,
      `X<sub>3</sub> = ${xm} + ${f2(d)} = ${f2(xm + d)} mm. Y<sub>3</sub> = ${ym} + ${f2(d)} = ${f2(ym + d)} mm.`,
      `Kontrolle: Der Bogen liegt innerhalb der scharfen Ecke. Abstand von der Ecke in X: R − R · 0,707 = ${f2(p.R - d)} mm (nicht ${f2(d)} mm).`,
    ];
  },
});

const b21 = task<{ R1: number; R2: number; L: number }>({
  id: 'bm21', karte: 'rechnen', stufe: 3, familie: 'kette', knobel: true, title: 'Hebel: Übergangspunkte der Tangente',
  gen: () => ({ R1: pick([24, 25, 30]), R2: pick([10, 12]), L: pick([60, 70, 80]) }),
  draw: (p) => B.hebelKontur(p.R1, p.R2, p.L),
  loesungsbild: (p) => B.hebelKontur(p.R1, p.R2, p.L, true),
  text: (p) => `Ein Hebel hat eine Nabe R${p.R1} (Mitte = Nullpunkt) und ein Auge R${p.R2} im Abstand ${p.L} mm. Oben verbindet eine Gerade die beiden Bogen tangential. Bestimme den Winkel β und die Übergangspunkte T1 und T2. β ist der Winkel zwischen der Senkrechten und dem Radius zu T1.`,
  asks: (p) => {
    const sb = (p.R1 - p.R2) / p.L, cb = Math.sqrt(1 - sb * sb);
    return [
      { k: 'a) Winkel β', unit: '°', v: (Math.asin(sb) * 180) / Math.PI, tol: 0.004, d: 2 },
      { k: 'b) T1: X', unit: 'mm', v: p.R1 * sb, tol: 0.01, d: 2 },
      { k: 'c) T1: Y', unit: 'mm', v: p.R1 * cb, tol: 0.003, d: 2 },
      { k: 'd) T2: X', unit: 'mm', v: p.L + p.R2 * sb, tol: 0.002, d: 2 },
      { k: 'e) T2: Y', unit: 'mm', v: p.R2 * cb, tol: 0.003, d: 2 },
    ];
  },
  fehler: (p) => {
    const sb = (p.R1 - p.R2) / p.L;
    return [
      { ask: 0, v: (Math.atan(sb) * 180) / Math.PI, msg: 'L ist die Hypotenuse (Abstand der Mitten), nicht die Ankathete. Nimm sin, nicht tan.' },
      { ask: 2, v: p.R1, msg: 'Das wäre richtig, wenn beide Bogen gleich gross wären. Die Gerade steigt ab, T1 liegt etwas rechts und tiefer.' },
      { ask: 3, v: p.L, msg: 'T2 liegt nicht genau über der Mitte des Auges, sondern R2 · sin β weiter rechts.' },
    ];
  },
  tipps: (p) => [
    'Am Übergangspunkt steht der Radius senkrecht auf der Geraden. Beide Radien zu T1 und T2 sind darum parallel.',
    `Verschiebe die Gerade um R2 nach unten. Es entsteht ein rechtwinkliges Dreieck mit Hypotenuse L = ${p.L} und Gegenkathete R1 − R2 = ${p.R1 - p.R2}.`,
    'L ist die Hypotenuse, darum sin (nicht tan): sin β = (R1 − R2) : L. Dann T1 = (R1 · sin β / R1 · cos β) und T2 = (L + R2 · sin β / R2 · cos β).',
  ],
  loesung: (p) => {
    const sb = (p.R1 - p.R2) / p.L, cb = Math.sqrt(1 - sb * sb), b = (Math.asin(sb) * 180) / Math.PI;
    return [
      'sin β = (R<sub>1</sub> − R<sub>2</sub>) : L',
      `sin β = (${p.R1} − ${p.R2}) : ${p.L} = ${fmt(sb, 4)}. β = ${f2(b)}°.`,
      `T1: X = ${p.R1} · sin β = ${f2(p.R1 * sb)} mm, Y = ${p.R1} · cos β = ${f2(p.R1 * cb)} mm.`,
      `T2: X = ${p.L} + ${p.R2} · sin β = ${f2(p.L + p.R2 * sb)} mm, Y = ${p.R2} · cos β = ${f2(p.R2 * cb)} mm.`,
      'Kontrolle: T1 liegt knapp unter R1, T2 knapp unter R2. Die Gerade fällt von der grossen Nabe zum kleinen Auge.',
    ];
  },
});

// =====================================================================
// P18 Abgleich mit Normen-Auszug (2.5 Masseintragung) und Tabellenbuch (3.5 Masseintragung), 11.12.2026
// =====================================================================

const ordn = (n: number) => [...Array(n)].map(() => mische(5));
/** Auswahl aus einer festen Liste: richtig = Index r, Falsche = die übrigen, jede mit derselben Begründung. */
const ausListe = (k: string, o: number[], liste: string[], r: number, why: string) =>
  wahl(k, o, liste[r], liste.filter((_, i) => i !== r).map((t) => [t, why] as [string, string]));

const b22 = task<O & { h: number }>({
  id: 'bm22', karte: 'grundregeln', stufe: 1, familie: 'rechnen', title: 'Masspfeil, Punkt und Ursprung: Grösse aus h',
  src: 'Normen-Auszug 2.5.2.3/2.5.2.4, Tabellenbuch S. 77',
  gen: () => ({ o: reihen(), h: pick([2.5, 3.5, 5]) }),
  draw: () => B.begrenzungen(),
  text: (p) => `Die Masszahlen haben die Schrifthöhe h = ${fmt(p.h)} mm. Mass- und Masshilfslinien sind schmale Linien mit d = ${fmt(p.h / 10)} mm. Wie gross zeichnest du die Masslinienbegrenzungen?`,
  asks: (p) => [
    { k: 'a) Länge des Masspfeils', unit: 'mm', v: p.h, tol: 0.001, d: 2 },
    { k: 'b) Durchmesser des Punkts', unit: 'mm', v: 0.5 * p.h, tol: 0.001, d: 2 },
    { k: 'c) Durchmesser des Ursprungskreises', unit: 'mm', v: 0.8 * p.h, tol: 0.001, d: 2 },
    { k: 'd) Überstand der Masshilfslinie (ca.)', unit: 'mm', v: 8 * (p.h / 10), tol: 0.001, d: 2 },
    wahl('e) Wie gross ist der Pfeilwinkel (Öffnung der ganzen Spitze)?', p.o[4], '30°', [
      ['15°', '15° ist der Schenkelwinkel im Tabellenbuch: jede Seite 15° zur Masslinie. Die ganze Spitze hat 30°.'],
      ['45°', 'So stumpfe Pfeile sind nicht normgerecht. Der Pfeilwinkel ist 30°.'],
      ['60°', 'So stumpfe Pfeile sind nicht normgerecht. Der Pfeilwinkel ist 30°.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.h, msg: 'Das ist die Länge von Pfeil und Schrägstrich. Der Punkt ist halb so gross: 0,5 · h.' },
    { ask: 2, v: 0.5 * p.h, msg: 'Das ist der Punkt. Der Ursprungskreis ist grösser: 0,8 · h.' },
    { ask: 3, v: 8 * p.h, msg: 'Der Überstand richtet sich nach der Linienbreite d, nicht nach der Schrifthöhe h.' },
  ],
  tipps: (p) => [
    'Alles richtet sich nach der Schrifthöhe h der Masszahl. Nur der Überstand richtet sich nach der Linienbreite.',
    'Pfeil und Schrägstrich: Länge h. Punkt: 0,5 · h. Ursprungskreis: 0,8 · h.',
    `Überstand der Masshilfslinie: etwa 8 · d = 8 · ${fmt(p.h / 10)} mm.`,
  ],
  loesung: (p) => [
    'l<sub>Pfeil</sub> = h',
    `a) Pfeil (und Schrägstrich): ${fmt(p.h)} mm. b) Punkt: 0,5 · ${fmt(p.h)} = ${fmt(0.5 * p.h, 2)} mm.`,
    `c) Ursprungskreis: 0,8 · ${fmt(p.h)} = ${fmt(0.8 * p.h, 2)} mm. d) Überstand: 8 · ${fmt(p.h / 10)} = ${fmt(0.8 * p.h, 2)} mm.`,
    'e) Pfeilwinkel 30° (Tabellenbuch: Schenkelwinkel 15° je Seite). Das Tabellenbuch nennt die Pfeillänge auch als 10 × Masslinienbreite: bei d = h : 10 ist das wieder h.',
  ],
});

const b23 = task<O>({
  id: 'bm23', karte: 'grundregeln', stufe: 1, familie: 'bild', title: 'Masszahlen richtig eintragen',
  src: 'Normen-Auszug 2.5.3.1, Tabellenbuch S. 77',
  gen: () => ({ o: reihen() }),
  draw: () => B.lesbarkeit(),
  text: () => 'Die Platte hat drei nummerierte Masse. Prüfe, wie die Masszahlen eingetragen sind.',
  asks: (p) => [
    wahl('a) Nr. 1 steht senkrecht. Von welcher Seite liest man sie?', p.o[0], 'von rechts', [
      ['von links', 'Masszahlen müssen von unten oder von rechts lesbar sein.'],
      ['von oben', 'Masszahlen müssen von unten oder von rechts lesbar sein.'],
      ['von unten', 'Von unten liest man waagrechte Masse. Senkrechte Masse liest man von rechts.'],
    ]),
    wahl('b) Warum steht hinter der 66 ein Punkt?', p.o[1], 'damit man sie nicht als 99 liest', [
      ['damit man sie als Hilfsmass liest', 'Ein Hilfsmass steht in runden Klammern.'],
      ['damit man sie als Prüfmass liest', 'Ein Prüfmass steht in einem Rahmen mit runden Enden.'],
      ['damit man sie als Rundung liest', 'Der Punkt sagt nichts über die Form. Er verhindert die Verwechslung 66/99.'],
    ]),
    wahl('c) Bei Nr. 2 ist wenig Platz. Wo steht die Masszahl?', p.o[2], 'über der verlängerten Masslinie', [
      ['unter der verlängerten Masslinie', 'Die Zahl steht immer über der Masslinie.'],
      ['klein zwischen den Masshilfslinien', 'Die Schrift wird nie kleiner. Die Zahl wandert nach aussen.'],
      ['im Werkstück neben dem Absatz', 'Im Werkstück stört die Zahl. Sie kommt über die Verlängerung oder an eine Hinweislinie.'],
    ]),
    wahl('d) Warum steht die 120 bei Nr. 3 nicht genau in der Mitte?', p.o[3], 'damit sie die Mittellinie nicht kreuzt', [
      ['damit sie näher beim Ursprung steht', 'Ein Ursprung gibt es hier nicht. Die Mittellinie soll ganz bleiben.'],
      ['weil das Mass nicht symmetrisch ist', 'Das Teil ist symmetrisch. Die Zahl weicht nur der Mittellinie aus.'],
      ['weil sie links mehr Platz braucht', 'Platz hat es genug. Die Zahl darf nur nicht von einer Linie gekreuzt werden.'],
    ]),
    wahl('e) Welche Mindesthöhe haben Masszahlen nach Tabellenbuch?', p.o[4], '3,5 mm', [
      ['2,5 mm', '2,5 mm ist zu klein für Masszahlen. Mindestens 3,5 mm.'],
      ['5 mm', '5 mm ist erlaubt, aber nicht das Minimum. Mindestens 3,5 mm.'],
      ['1,8 mm', '1,8 mm ist viel zu klein, nach dem Verkleinern nicht mehr lesbar.'],
    ]),
    wahl('f) Mehrere Masslinien liegen parallel. Wie setzt du die Zahlen?', p.o[5], 'versetzt untereinander', [
      ['genau übereinander', 'Genau übereinander verwechselt man die Zahlen leicht.'],
      ['alle an den linken Pfeil', 'Nicht alle an eine Stelle. Versetzt, damit man jede Zahl ihrer Linie zuordnet.'],
      ['alle an eine Hinweislinie', 'Eine Hinweislinie ist nur bei Platzmangel für ein einzelnes Mass gedacht.'],
    ]),
  ],
  tipps: () => [
    'Lesbar von unten oder von rechts.',
    'Zahlen werden nie von Linien gekreuzt. Bei 6, 9, 66, 68, 86, 89, 98, 99 hilft ein Punkt.',
    'Bei Platzmangel: Pfeile aussen, Zahl über der Verlängerung der Masslinie oder an einer Hinweislinie.',
  ],
  loesung: () => [
    'a) Senkrechte Masse liest man von rechts. b) «66.»: Der Punkt verhindert die Verwechslung mit 99.',
    'c) Bei Platzmangel steht die Zahl über der Verlängerung der Masslinie. d) Die Zahl steht neben der Mittellinie, damit keine Linie sie kreuzt.',
    'e) Masszahlen mindestens 3,5 mm hoch (Normschrift). f) Bei parallelen Masslinien versetzt untereinander.',
  ],
});

const b24 = task<O & { r: number; bo: number; t: number; q: number }>({
  id: 'bm24', karte: 'grundregeln', stufe: 1, familie: 'bild', title: 'Masssymbole SR, Bogen, t=, Quadrat',
  src: 'Normen-Auszug 2.5.4.1, Tabellenbuch S. 78–79',
  gen: () => ({ o: reihen(), r: pick([8, 10, 12]), bo: pick([40, 48, 56]), t: pick([1.5, 2, 3]), q: pick([10, 14, 17]) }),
  draw: (p) => B.symbole2(p.r, p.bo, fmt(p.t), p.q),
  text: () => 'Vier Teile, vier Masssymbole. Was bedeuten sie?',
  asks: (p) => [
    wahl(`a) Nr. 1: Was bedeutet SR${p.r}?`, p.o[0], `Kugelradius ${p.r} mm`, [
      [`Kugeldurchmesser ${p.r} mm`, 'Für den Kugeldurchmesser steht S⌀. SR ist der Kugelradius.'],
      [`Kantenradius ${p.r} mm`, 'Ein gewöhnlicher Radius hat nur R. Das S heisst Kugel (sphärisch).'],
      [`Kegelradius ${p.r} mm`, 'S steht für Kugel (Sphäre), nicht für Kegel.'],
    ]),
    wahl(`b) Nr. 2: Was bedeutet das Bogensymbol vor ${p.bo}?`, p.o[1], `Bogenlänge ${p.bo} mm`, [
      [`Sehnenlänge ${p.bo} mm`, 'Die Sehne ist gerade und hat kein Symbol. Das Bogensymbol misst entlang des Bogens.'],
      [`Bogenwinkel ${p.bo} Grad`, 'Ein Winkel hätte das Zeichen ° hinter der Zahl.'],
      [`Bogenradius ${p.bo} mm`, 'Ein Radius hätte ein R vor der Zahl.'],
    ]),
    wahl(`c) Nr. 3: Was bedeutet t=${fmt(p.t)}?`, p.o[2], `Dicke ${fmt(p.t)} mm`, [
      [`Tiefe ${fmt(p.t)} mm`, 'Eine Tiefe wird bemasst. t= kennzeichnet die Dicke von flachen Teilen.'],
      [`Teilung ${fmt(p.t)} mm`, 'Eine Teilung schreibt man n × Abstand.'],
      [`Toleranz ${fmt(p.t)} mm`, 'Toleranzen stehen hinter dem Nennmass, nicht mit t=.'],
    ]),
    wahl(`d) Nr. 4: Was bedeutet □${p.q}?`, p.o[3], 'Seitenlänge, gilt für beide Seiten', [
      ['Diagonale von Ecke zu Ecke', 'Die Diagonale ist grösser. □ gibt die Seitenlänge an.'],
      ['nur Breite, Höhe fehlt noch', 'Beim Quadrat genügt eine Seite. Das Symbol sagt: Die andere ist gleich.'],
      ['Schlüsselweite eines Sechskants', 'Für den Sechskant steht SW.'],
    ]),
    wahl('e) Wo steht ein Masssymbol wie SR, □ oder t=?', p.o[4], 'unmittelbar vor der Masszahl', [
      ['unmittelbar hinter der Masszahl', 'Das Symbol steht immer vor der Zahl.'],
      ['klein unter der Masslinie', 'Symbol und Zahl stehen zusammen über der Masslinie.'],
      ['in der Stückliste beim Teil', 'Das Symbol gehört direkt zur Masszahl in der Zeichnung.'],
    ]),
  ],
  tipps: () => [
    'S heisst sphärisch (Kugel): S⌀ Kugeldurchmesser, SR Kugelradius.',
    'Das Bogensymbol steht vor der Bogenlänge. t= steht für die Dicke flacher Teile, die nur in einer Ansicht gezeichnet sind.',
    'Beim Quadrat genügt eine Seite mit □.',
  ],
  loesung: (p) => [
    `a) SR${p.r}: Kugelradius. b) Bogen ${p.bo}: Länge entlang des Bogens.`,
    `c) t=${fmt(p.t)}: Dicke des Blechteils. d) □${p.q}: Quadrat, beide Seiten ${p.q} mm.`,
    'e) Masssymbole stehen unmittelbar vor der Masszahl.',
  ],
});

const b25 = task<O & { R: number; a: number }>({
  id: 'bm25', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Bogenmass und Sehne',
  src: 'Normen-Auszug 2.5.4.4',
  gen: () => ({ o: reihen(), R: pick([40, 50, 60, 80]), a: pick([60, 72, 90, 120, 135, 150]) }),
  draw: (p) => B.bogenSehne(p.R, p.a, '?', 's = ?'),
  loesungsbild: (p) => B.bogenSehne(p.R, p.a, fmt((Math.PI * p.R * p.a) / 180, 2), fmt(2 * p.R * Math.sin(rad(p.a / 2)), 2)),
  text: (p) => `Ein Kreisausschnitt hat R${p.R} und den Winkel ${p.a}°. Oben soll das Bogenmass stehen, unten die Sehne. Rechne beide Masse aus.`,
  asks: (p) => [
    { k: 'a) Bogenlänge', unit: 'mm', v: (Math.PI * p.R * p.a) / 180, tol: 0.002, d: 2 },
    { k: 'b) Sehne s', unit: 'mm', v: 2 * p.R * Math.sin(rad(p.a / 2)), tol: 0.002, d: 2 },
    ausListe('c) Wie verlaufen hier die Masshilfslinien des Bogenmasses?', p.o[2],
      ['parallel zur Winkelhalbierenden', 'zum Mittelpunkt des Bogens', 'senkrecht zur Sehne nach unten', 'waagrecht zum Blattrand'],
      p.a <= 90 ? 0 : 1, 'Bis 90° laufen sie parallel zur Winkelhalbierenden, über 90° zum Mittelpunkt.'),
    wahl('d) Wie zeichnet man die Masslinie eines Bogenmasses?', p.o[3], 'Kreisbogen um den Mittelpunkt', [
      ['Gerade parallel zur Sehne', 'Eine Gerade parallel zur Sehne bemasst die Sehne, nicht den Bogen.'],
      ['Gerade vom Mittelpunkt aus', 'Vom Mittelpunkt aus zeichnet man Radiusmasse.'],
      ['Kreisbogen um eine Ecke', 'Der Bogen um eine Ecke wäre ein Winkelmass. Der Bogen hat seinen Mittelpunkt.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: 2 * p.R * Math.sin(rad(p.a / 2)), msg: 'Das ist die Sehne. Der Bogen ist länger: b = π · R · α : 180°.' },
    { ask: 0, v: (Math.PI * 2 * p.R * p.a) / 180, msg: 'Du hast mit dem Durchmesser gerechnet. Nimm den Radius: b = π · R · α : 180°.' },
    { ask: 1, v: (Math.PI * p.R * p.a) / 180, msg: 'Das ist der Bogen. Die Sehne ist die gerade Verbindung: s = 2 · R · sin(α : 2).' },
    { ask: 1, v: p.R * Math.sin(rad(p.a / 2)), msg: 'Das ist nur die halbe Sehne. Mal 2.' },
  ],
  tipps: (p) => [
    'Der Bogen ist ein Teil vom Umfang: Anteil α : 360° vom ganzen Kreis.',
    `b = 2 · π · R · α : 360° = π · ${p.R} · ${p.a}° : 180°.`,
    `Die Sehne halbieren: rechtwinkliges Dreieck mit Hypotenuse R und Winkel α : 2. s = 2 · R · sin(${p.a / 2}°).`,
  ],
  loesung: (p) => {
    const b = (Math.PI * p.R * p.a) / 180, s = 2 * p.R * Math.sin(rad(p.a / 2));
    return [
      'b = 2 · π · R · α : 360°',
      `a) b = 2 · π · ${p.R} · ${p.a}° : 360° = ${f2(b)} mm.`,
      `b) s = 2 · R · sin(α : 2) = 2 · ${p.R} · sin ${p.a / 2}° = ${f2(s)} mm. Kontrolle: Die Sehne ist kürzer als der Bogen.`,
      `c) ${p.a}° ${p.a <= 90 ? '≤ 90°: Masshilfslinien parallel zur Winkelhalbierenden' : '> 90°: Masshilfslinien zeigen zum Mittelpunkt'}. d) Masslinie = Kreisbogen um den Mittelpunkt, Bogensymbol vor der Zahl.`,
    ];
  },
});

const FNH = ['Funktionsmass (F)', 'Nichtfunktionsmass (NF)', 'Hilfsmass (H)'];
const FNH_WHY = [
  'Funktionsmass: bestimmt, ob die Baugruppe funktioniert. Immer eintragen, direkt toleriert.',
  'Nichtfunktionsmass: für die Funktion nicht wichtig. Es gilt die Allgemeintoleranz.',
  'Hilfsmass: nur zur Information, in Klammern, nie toleriert.',
];
const b26 = task<O & { a: number; b: number; c: number; d: number }>({
  id: 'bm26', karte: 'arten', stufe: 1, familie: 'begruenden', title: 'Funktionsmass, Nichtfunktionsmass, Hilfsmass',
  src: 'Normen-Auszug 2.5.1.4',
  gen: () => ({ o: reihen(), a: pick([8, 10, 12]), b: pick([24, 28, 32]), c: pick([12, 14, 16]), d: pick([12, 16, 20]) }),
  draw: (p) => B.bolzenMasse(p.a, p.b, p.c, p.d, '±0,05', '( ? )'),
  loesungsbild: (p) => B.bolzenMasse(p.a, p.b, p.c, p.d, '±0,05', `(${p.a + p.b + p.c})`),
  text: (p) => `Ein Bolzen ⌀${p.d} f7 sitzt in zwei Laschen. Bund und Sicherungsring halten die Laschen. Ordne die nummerierten Masse ein und ergänze das Mass in der Klammer.`,
  asks: (p) => {
    const w = (k: string, o: number[], i: number) =>
      ausListe(k, o, FNH, i, FNH_WHY[i]);
    return [
      { k: 'a) Wert in der Klammer (Nr. 4)', unit: 'mm', v: p.a + p.b + p.c, tol: 0.001 },
      w(`b) Nr. 2 (${p.b} ±0,05, Bund bis Nut) entscheidet, ob die Laschen spielfrei sitzen. Das ist ein …`, p.o[1], 0),
      w(`c) Nr. 1 (Dicke des Bunds, ${p.a}) ist für die Funktion nicht wichtig. Das ist ein …`, p.o[2], 1),
      w(`d) Nr. 5 (⌀${p.d} f7) bestimmt die Passung in den Laschen. Das ist ein …`, p.o[3], 0),
      wahl('e) Darf man Nr. 4 eine Toleranz geben?', p.o[4], 'nein, Hilfsmasse nie', [
        ['ja, wie jedes Mass', 'Hilfsmasse unterliegen keinen Toleranzvorschriften.'],
        ['ja, aber nur einseitig', 'Hilfsmasse unterliegen keinen Toleranzvorschriften.'],
        ['ja, Allgemeintoleranz', 'Hilfsmasse unterliegen keinen Toleranzvorschriften, auch keiner Allgemeintoleranz.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.a + p.b, msg: `Bis zur Nut fehlt noch das Stück von der Nut bis zum Ende: ${p.c} mm.` },
  ],
  tipps: () => [
    'Funktion – Herstellung – Prüfung: Zuerst fragt man, was für die Funktion wichtig ist.',
    'Funktionsmasse stehen direkt und toleriert. Nichtfunktionsmasse wählt man so, wie man fertigt und prüft.',
    'Hilfsmasse ergänzen nur. Sie stehen in Klammern und sind nie toleriert.',
  ],
  loesung: (p) => [
    'L = a + b + c',
    `a) (${p.a} + ${p.b} + ${p.c}) = (${p.a + p.b + p.c}) mm, nur zur Information.`,
    'b) Bund bis Nut: Funktionsmass (F). c) Dicke des Bunds: Nichtfunktionsmass (NF). d) Passungsdurchmesser: Funktionsmass (F).',
    'e) Nein. Eingeklammerte Hilfsmasse werden nie toleriert.',
  ],
});

const SNAME: Record<B.Sonder, string> = {
  roh: 'Rohmass: Mass vor der Bearbeitung',
  hilf: 'Hilfsmass: nur zur Information',
  ted: 'Theoretisch genau: ideale Lage',
  pruef: 'Prüfmass: Besteller prüft es',
  unter: 'Nicht massstäblich gezeichnet',
};
const SKENN: Record<B.Sonder, string> = {
  roh: 'Eckige Klammern [ ] kennzeichnen ein Rohmass.',
  hilf: 'Runde Klammern ( ) kennzeichnen ein Hilfsmass.',
  ted: 'Ein eckiger Rahmen kennzeichnet ein theoretisch genaues Mass (ohne Toleranz).',
  pruef: 'Ein Rahmen mit runden Enden kennzeichnet ein Prüfmass.',
  unter: 'Eine unterstrichene Zahl ist nicht massstäblich gezeichnet.',
};
const SKEYS = Object.keys(SNAME) as B.Sonder[];
const b27 = task<{ o: number[][]; k: B.Sonder[] }>({
  id: 'bm27', karte: 'arten', stufe: 2, familie: 'bild', title: 'Besondere Masse: Klammern, Rahmen, Strich',
  src: 'Tabellenbuch S. 82, Normen-Auszug 2.5.5.2',
  gen: () => ({ o: ordn(7), k: mische(5).map((i) => SKEYS[i]) }),
  draw: (p) => B.besondereMasse(p.k),
  text: () => 'Die fünf Masse der Stufenplatte sind verschieden gekennzeichnet. Was bedeuten sie?',
  asks: (p) => [
    ...[0, 1, 2, 3, 4].map((i) => {
      const k = p.k[i], j = SKEYS.indexOf(k);
      const falsch = [1, 2, 3].map((d) => SKEYS[(j + d) % 5]);
      return wahl(`${'abcde'[i]}) Was bedeutet Nr. ${i + 1}?`, p.o[i], SNAME[k], falsch.map((f) => [SNAME[f], SKENN[k]] as [string, string]));
    }),
    wahl('f) Nr. 1 ist die Gesamtlänge. Wie heisst diese Massart?', p.o[5], 'Grundmass', [
      ['Formmass', 'Formmasse beschreiben Nuten oder Absätze. Gesamtlänge, -breite und -höhe sind Grundmasse.'],
      ['Lagemass', 'Lagemasse legen fest, wo eine Bohrung oder Nut liegt. Gesamtmasse sind Grundmasse.'],
      ['Prüfmass', 'Prüfmass ist eine Kennzeichnung (Rahmen), keine Massart nach Aufgabe.'],
    ]),
    wahl('g) Nr. 4 legt fest, wo die Bohrung liegt. Wie heisst diese Massart?', p.o[6], 'Lagemass', [
      ['Grundmass', 'Grundmasse sind Gesamtlänge, -breite und -höhe.'],
      ['Formmass', 'Formmasse beschreiben die Form, z. B. Breite einer Nut. Die Lage einer Bohrung ist ein Lagemass.'],
      ['Hilfsmass', 'Ein Hilfsmass ist eine Kennzeichnung (Klammer), keine Massart nach Aufgabe.'],
    ]),
  ],
  tipps: () => [
    'Achte auf die Zeichen um die Zahl: rund ( ), eckig [ ], Rahmen eckig, Rahmen rund, Strich unten.',
    '( ) Hilfsmass, [ ] Rohmass, eckiger Rahmen: theoretisch genaues Mass, runder Rahmen: Prüfmass, unterstrichen: nicht massstäblich.',
    'Nach der Aufgabe gibt es Grundmasse (Gesamtmasse), Formmasse (Nuten, Absätze) und Lagemasse (wo liegt etwas).',
  ],
  loesung: (p) => [
    ...p.k.map((k, i) => `Nr. ${i + 1}: ${SNAME[k]}. ${SKENN[k]}`),
    'Unterstreichen ist eine Ausnahme bei Änderungen. In CAD-Zeichnungen ist es unzulässig.',
    'f) Gesamtlänge: Grundmass. g) Lage der Bohrung: Lagemass.',
  ],
});

const b28 = task<O & { r: number; phi: number }>({
  id: 'bm28', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Polarkoordinaten umrechnen',
  src: 'Tabellenbuch S. 83',
  gen: () => ({ o: reihen(), r: pick([30, 35, 40, 45, 50, 55, 60]), phi: pick([30, 60, 120, 150, 210, 240, 300, 330]) }),
  draw: (p) => B.polar(p.r, p.phi),
  loesungsbild: (p) => B.polar(p.r, p.phi, [fmt(p.r * Math.cos(rad(p.phi)), 2), fmt(p.r * Math.sin(rad(p.phi)), 2)]),
  text: (p) => `Die Bohrung 1 im Flansch ist in Polarkoordinaten bemasst: r = ${p.r} mm, φ = ${p.phi}°. Für das CNC-Programm brauchst du X und Y ab dem Ursprung in der Mitte.`,
  asks: (p) => [
    { k: 'a) X', unit: 'mm', v: p.r * Math.cos(rad(p.phi)), tol: 0.002, d: 2, neg: true },
    { k: 'b) Y', unit: 'mm', v: p.r * Math.sin(rad(p.phi)), tol: 0.002, d: 2, neg: true },
    wahl('c) Was bedeutet ein Minuszeichen bei X oder Y?', p.o[2], 'Punkt liegt in der Gegenrichtung', [
      ['Wert ist ein unteres Abmass', 'Abmasse stehen hinter einem Nennmass, nicht in der Koordinatentabelle.'],
      ['Mass ist nur ein Hilfsmass', 'Hilfsmasse stehen in Klammern. Minus heisst: vom Ursprung aus in die Gegenrichtung.'],
      ['Bohrung ist in der Ansicht verdeckt', 'Ob eine Bohrung sichtbar ist, zeigt die Linienart, nicht das Vorzeichen.'],
    ]),
  ],
  fehler: (p) => {
    const X = p.r * Math.cos(rad(p.phi)), Y = p.r * Math.sin(rad(p.phi));
    const f = [
      { ask: 0, v: Y, msg: 'sin und cos vertauscht. X liegt am Winkel an: X = r · cos φ.' },
      { ask: 1, v: X, msg: 'sin und cos vertauscht. Y liegt dem Winkel gegenüber: Y = r · sin φ.' },
    ];
    if (X < 0) f.push({ ask: 0, v: -X, msg: 'Vorzeichen vergessen. Der Punkt liegt links vom Ursprung: X ist negativ.' });
    if (Y < 0) f.push({ ask: 1, v: -Y, msg: 'Vorzeichen vergessen. Der Punkt liegt unter dem Ursprung: Y ist negativ.' });
    return f;
  },
  tipps: (p) => [
    'φ zählt ab der X-Achse gegen den Uhrzeigersinn.',
    'X = r · cos φ, Y = r · sin φ. Der Rechner gibt das Vorzeichen selbst.',
    `Kontrolle mit dem Bild: Liegt der Punkt links (X < 0) oder unten (Y < 0)? φ = ${p.phi}°.`,
  ],
  loesung: (p) => {
    const X = p.r * Math.cos(rad(p.phi)), Y = p.r * Math.sin(rad(p.phi));
    return [
      'X = r · cos φ',
      `a) X = ${p.r} · cos ${p.phi}° = ${f2(X)} mm. b) Y = ${p.r} · sin ${p.phi}° = ${f2(Y)} mm.`,
      'c) Minus heisst: vom Ursprung aus in die Gegenrichtung. Kontrolle: √(X² + Y²) = r.',
    ];
  },
});

const b29 = task<{ o: number[][] }>({
  id: 'bm29', karte: 'grundregeln', stufe: 2, familie: 'bild', title: 'Vereinfachte Angabe von Löchern',
  src: 'Tabellenbuch S. 84',
  gen: () => ({ o: ordn(7) }),
  draw: () => B.lochVereinfacht(),
  text: () => 'Die Löcher sind vereinfacht dargestellt und bemasst. Lies die Angaben.',
  asks: (p) => [
    wahl('a) Nr. 1: Warum steht ⌀11 × 6 in der ersten Zeile?', p.o[0], 'grösster Durchmesser zuerst', [
      ['kleinster Durchmesser zuerst', 'Bei gestuften Löchern steht der grösste Durchmesser in der ersten Zeile.'],
      ['tiefste Stufe zuerst', 'Bei gestuften Löchern steht der grösste Durchmesser in der ersten Zeile.'],
      ['tolerierte Stufe zuerst', 'Bei gestuften Löchern steht der grösste Durchmesser in der ersten Zeile.'],
    ]),
    wahl('b) Was bedeutet «× 6» bei ⌀11 × 6?', p.o[1], 'Tiefe der Senkung 6 mm', [
      ['Anzahl: sechs Senkungen', 'Eine Anzahl stünde vorne: 6 × ⌀11.'],
      ['Senkwinkel von 6 Grad', 'Ein Winkel hätte das Zeichen °.'],
      ['Abstand zur Kante 6 mm', 'Der Abstand zur Kante ist ein eigenes Lagemass.'],
    ]),
    wahl('c) Nr. 2: ⌀10H7 hat keine Tiefenangabe. Was gilt?', p.o[2], 'durch das ganze Teil gebohrt', [
      ['10 mm tief, wie der ⌀', 'Ohne Tiefenangabe wird durchgebohrt.'],
      ['Tiefe nach Wahl der Werkstatt', 'Ohne Tiefenangabe wird durchgebohrt.'],
      ['Tiefe 1,5 × Durchmesser', 'Ohne Tiefenangabe wird durchgebohrt.'],
    ]),
    wahl('d) Wie ist das Loch in der Draufsicht vereinfacht gezeichnet?', p.o[3], 'Kreuz aus breiten Volllinien', [
      ['Kreuz aus schmalen Volllinien', 'Das Kreuz wird breit gezeichnet, damit man es als Loch erkennt.'],
      ['Kreis aus Strichpunktlinie', 'Ein Strichpunktkreis wäre ein Teilkreis. Das Loch ist ein breites Kreuz.'],
      ['Kreuz aus Strichlinien', 'Strichlinien wären verdeckte Kanten. Das Loch ist ein breites Kreuz.'],
    ]),
    wahl('e) Nr. 3: Wie ist das Loch im Schnitt (achsparallel) vereinfacht?', p.o[4], 'schmale Strichpunktlinie', [
      ['breite Strichpunktlinie', 'Breit ist die Strichpunktlinie für besondere Bereiche. Das Loch zeigt nur die Mittellinie.'],
      ['schmale Strichlinie', 'Strichlinien sind verdeckte Kanten. Das Loch zeigt nur die Mittellinie.'],
      ['breite Volllinie', 'Breite Volllinien sind sichtbare Kanten. Vereinfacht bleibt nur die Mittellinie.'],
    ]),
    wahl('f) Bei einem Gewindeloch stehen zwei Längen mit Schrägstrich. Was bedeuten sie?', p.o[5], 'Gewindelänge / Bohrlochtiefe', [
      ['Bohrlochtiefe / Gewindelänge', 'Zuerst kommt die Gewindelänge, nach dem Schrägstrich die Bohrlochtiefe.'],
      ['Steigung / Gewindelänge', 'Die Steigung gehört zur Gewindebezeichnung. Die zwei Längen sind Gewindelänge und Bohrlochtiefe.'],
      ['Kernloch-⌀ / Bohrlochtiefe', 'Der Kernlochdurchmesser folgt aus dem Gewinde. Zuerst steht die Gewindelänge.'],
    ]),
    wahl('g) Am Lochgrund steht das Sinnbild U. Was heisst das?', p.o[6], 'flacher Lochgrund', [
      ['spitzer Lochgrund', 'V heisst: werkstoffabhängige Bohrerspitze. U heisst: flacher Lochgrund (zylindrische Senkung).'],
      ['Lochgrund mit Auslauf', 'Der Gewindeauslauf hat kein Lochgrund-Sinnbild. U heisst: flacher Lochgrund (zylindrische Senkung).'],
      ['Lochgrund mit Freistich', 'Ein Freistich wird anders angegeben. U heisst: flacher Lochgrund (zylindrische Senkung).'],
    ]),
  ],
  tipps: () => [
    'Gestufte Löcher: untereinander, grösster Durchmesser zuerst. «× Zahl» hinter dem ⌀ ist die Tiefe.',
    'Draufsicht: Kreuz aus breiten Volllinien. Längs der Achse: nur die Mittellinie.',
    'Keine Tiefe heisst durchgebohrt. Gewinde: Gewindelänge / Bohrlochtiefe. Lochgrund: V Bohrerspitze, U flach.',
  ],
  loesung: () => [
    'a) Gestufte Löcher: grösster Durchmesser in der ersten Zeile. b) ⌀11 × 6: Senkung ⌀11, 6 mm tief.',
    'c) Ohne Tiefe: durchgebohrt. d) Draufsicht: Kreuz aus breiten Volllinien. e) Achsparallel: schmale Strichpunktlinie.',
    'f) Gewindelänge und Bohrlochtiefe, durch Schrägstrich getrennt. g) U: flacher Lochgrund (zylindrische Senkung), V: werkstoffabhängige Bohrerspitze.',
  ],
});

const ENDE = ['auf eine Körperkante zeigt', 'in eine Fläche zeigt', 'auf eine andere Linie zeigt', 'auf ein Gewinde zeigt'];
const ENDE_WHY = 'Pfeil: auf eine Körperkante. Punkt: in eine Fläche. Ohne Zeichen: auf eine andere Linie.';
const b30 = task<{ o: number[][]; a: number; l: number }>({
  id: 'bm30', karte: 'grundregeln', stufe: 2, familie: 'bild', title: 'Hinweislinien und begrenzter Bereich',
  src: 'Tabellenbuch S. 78, Normen-Auszug 2.5.2.2, 2.5.5.1, 2.5.5.4',
  gen: () => ({ o: ordn(7), a: pick([30, 40, 50]), l: pick([40, 50, 60]) }),
  draw: (p) => B.hinweisBereich(p.a, p.l),
  text: () => 'Die Welle hat drei Hinweislinien (1–3) und oben eine breite Strichpunktlinie (4). Warum sehen sie so aus?',
  asks: (p) => [
    ausListe('a) Hinweislinie 1 endet mit einem Pfeil, weil sie …', p.o[0], ENDE, 0, ENDE_WHY),
    ausListe('b) Hinweislinie 2 endet mit einem Punkt, weil sie …', p.o[1], ENDE, 1, ENDE_WHY),
    ausListe('c) Hinweislinie 3 endet ohne Zeichen, weil sie …', p.o[2], ENDE, 2, ENDE_WHY),
    wahl('d) Was zeigt die breite Strichpunktlinie 4?', p.o[3], 'Bereich mit besonderer Anforderung', [
      ['Verlauf der Schnittebene im Teil', 'Der Schnittverlauf liegt quer durchs Teil. Parallel zur Oberfläche heisst: begrenzter Bereich.'],
      ['verdeckte Kante unter der Fläche', 'Verdeckte Kanten sind Strichlinien.'],
      ['Teilkreis einer Verzahnung am Teil', 'Teilkreise sind schmale Strichpunktlinien.'],
    ]),
    wahl('e) Warum ist die Linie 4 nur oben gezeichnet?', p.o[4], 'Drehteil: eine Seite genügt', [
      ['unten gilt keine Anforderung', 'Bei einem Rotationskörper gilt die Anforderung rundum. Eine Seite genügt.'],
      ['unten wäre sie verdeckt', 'Sie wäre unten genauso sichtbar. Beim Rotationskörper zeichnet man sie nur einmal.'],
      ['oben ist die Bezugsseite', 'Mit einem Bezug hat das nichts zu tun. Beim Rotationskörper genügt eine Seite.'],
    ]),
    wahl('f) Wie kennzeichnet man eine Höhenangabe (Niveau) in der Draufsicht?', p.o[5], 'mit einem Kreuz ×', [
      ['mit offener 90°-Spitze', 'Die offene 90°-Pfeilspitze gilt in der Vorderansicht. In der Draufsicht steht ein ×.'],
      ['mit einem kleinen Kreis', 'Der kleine Kreis ist der Ursprung einer Bemassung.'],
      ['mit einem Dreieck', 'Das Dreieck kennzeichnet einen Bezug.'],
    ]),
    wahl('g) In einer schraffierten Fläche: Wie legst du die Hinweislinie?', p.o[6], 'schräg, anders als die Schraffur', [
      ['genau parallel zur Schraffur', 'Parallel zur Schraffur geht sie unter. Der Winkel muss sich deutlich unterscheiden.'],
      ['waagrecht, wie die Bezugslinie', 'Hinweislinien sollen schräg zum Element stehen.'],
      ['senkrecht auf die Fläche gestellt', 'Hinweislinien sollen schräg zum Element stehen.'],
    ]),
  ],
  tipps: () => [
    'Hinweislinie: Pfeil auf Körperkante, Punkt in Fläche, nichts auf Linie.',
    'Breite Strichpunktlinie parallel zur Oberfläche: begrenzter Bereich. Lage und Länge werden bemasst.',
    'Niveau: Vorderansicht offene 90°-Pfeilspitze, Draufsicht ×.',
  ],
  loesung: (p) => [
    'a) Pfeil: Körperkante. b) Punkt: Fläche. c) Ohne Zeichen: auf einer anderen Linie (hier Mittellinie).',
    `d) Breite Strichpunktlinie: Bereich mit besonderer Anforderung, ab ${p.a} mm, ${p.l} mm lang. e) Beim Rotationskörper nur auf einer Seite.`,
    'f) Niveau in der Draufsicht: ×. g) Hinweislinien schräg, deutlich anders als die Schraffur.',
  ],
});

const b31 = task<O & { a: number; b: number; c: number; T: number }>({
  id: 'bm31', karte: 'pruefen', stufe: 2, familie: 'fehler', title: 'Fehler finden: geschlossene Masskette',
  src: 'Tabellenbuch S. 78',
  gen: () => {
    const a = zufall(25, 50);
    let b = zufall(25, 50), c = zufall(25, 50);
    while (b === a) b = zufall(25, 50);
    while (c === a || c === b) c = zufall(25, 50);
    return { o: reihen(), a, b, c, T: pick([0.1, 0.2, 0.3]) };
  },
  draw: (p) => B.kette(p.a, p.b, String(p.c), String(p.a + p.b + p.c)),
  loesungsbild: (p) => B.kette(p.a, p.b, `(${p.c})`, String(p.a + p.b + p.c)),
  text: (p) => `Ein Lernender hat alle vier Masse eingetragen. Jedes Mass hat die Allgemeintoleranz ±${fmt(p.T)}. Funktionswichtig sind die Gesamtlänge und die Masse ${p.a} und ${p.b}.`,
  asks: (p) => [
    wahl('a) Was ist an der Bemassung falsch?', p.o[0], 'Die Masskette ist geschlossen.', [
      ['Das Gesamtmass fehlt hier.', 'Das Gesamtmass ist da. Zu viel ist eingetragen, nicht zu wenig.'],
      ['Die Kette ist zu kurz.', 'Die Kette geht über das ganze Teil. Sie ist zu, darum widerspricht sie sich.'],
      ['Die Masse sind verwechselt.', 'Die Zahlen stimmen. Das Problem: ein Mass zu viel.'],
    ]),
    { k: 'b) Grösste Abweichung von a + b + c gegenüber dem Gesamtmass: ±', unit: 'mm', v: 3 * p.T, tol: 0.001 },
    ausListe('c) Welches Mass setzt du in Klammern?', p.o[2], [String(p.c), String(p.a), String(p.b), String(p.a + p.b + p.c)], 0,
      `Das unwichtigste Mass kommt in Klammern. Wichtig sind die Gesamtlänge, ${p.a} und ${p.b}. Also (${p.c}).`),
    { k: `d) Bleibt ${p.c} offen, folgt es aus den anderen Massen. Grösstmass`, unit: 'mm', v: p.c + 3 * p.T, tol: 0.0005, d: 2 },
  ],
  fehler: (p) => [
    { ask: 1, v: p.T, msg: 'Jedes der drei Masse kann um ±T abweichen. Die Abweichungen summieren sich.' },
    { ask: 3, v: p.c + p.T, msg: 'c folgt aus drei Massen: Gesamtlänge gross, a und b klein. Das sind 3 · T.' },
  ],
  tipps: (p) => [
    'Eine Kette ist geschlossen, wenn alle Teilmasse und das Gesamtmass eingetragen sind. Ein Mass ist dann doppelt bestimmt.',
    `Kette: drei Masse mit je ±${fmt(p.T)}.`,
    'Grösstes c: Gesamtlänge möglichst gross, a und b möglichst klein. c_max = L_max − a_min − b_min.',
  ],
  loesung: (p) => {
    const L = p.a + p.b + p.c;
    return [
      'c<sub>max</sub> = L<sub>max</sub> − a<sub>min</sub> − b<sub>min</sub>',
      `a) Geschlossene Masskette: ${p.a} + ${p.b} + ${p.c} = ${L}. Ein Mass ist zu viel.`,
      `b) Die Kette summiert 3 · ±${fmt(p.T)} = ±${fmt(3 * p.T)} mm. Das widerspricht ±${fmt(p.T)} am Gesamtmass.`,
      `c) Das unwichtigste Mass ${p.c} kommt als Hilfsmass in Klammern: (${p.c}).`,
      `d) c<sub>max</sub> = ${fmt(L + p.T, 2)} − ${fmt(p.a - p.T, 2)} − ${fmt(p.b - p.T, 2)} = ${fmt(p.c + 3 * p.T, 2)} mm.`,
    ];
  },
});

const b32 = task<O & B.LochAngaben>({
  id: 'bm32', karte: 'grundregeln', stufe: 3, familie: 'bild', title: 'Lochangaben vollständig lesen',
  src: 'Tabellenbuch S. 84',
  gen: () => {
    const [m, l, t] = pick([[8, 16, 22], [10, 20, 28], [12, 24, 33], [10, 15, 23], [8, 12, 19]]);
    const [D, d] = pick([[12, 10], [14, 12], [10, 8], [16, 12], [12, 8]]);
    return { o: reihen(), m, l, t, D, d, ml: pick([8, 10, 12]), ll: pick([10, 12, 15, 18]) };
  },
  draw: (p) => B.lochAngaben(p),
  loesungsbild: (p) => B.lochAngaben(p, true),
  text: () => 'Eine Platte von 40 mm Dicke hat drei Löcher. Sie sind vereinfacht dargestellt und vereinfacht bemasst. Lies die Angaben.',
  asks: (p) => [
    { k: 'a) Nr. 1: Gewindelänge', unit: 'mm', v: p.l, d: 0, tol: 0.001 },
    { k: 'b) Nr. 1: Bohrlochtiefe', unit: 'mm', v: p.t, d: 0, tol: 0.001 },
    { k: 'c) Nr. 2: Wie tief ist die Fase (axial gemessen)?', unit: 'mm', v: (p.D - p.d) / 2, d: 1, tol: 0.001 },
    wahl('d) Nr. 3: Wie tief ist das Kernloch?', p.o[0], 'durch die ganze Platte', [
      [`${p.ll} mm, gleich tief wie das Gewinde`, `${p.ll} mm ist nur die Gewindelänge. Ohne zweite Zahl nach dem Schrägstrich wird durchgebohrt.`],
      [`${p.ll} mm plus Gewindeauslauf`, 'Eine Bohrlochtiefe stünde nach dem Schrägstrich. Ohne sie wird durchgebohrt.'],
      ['nicht angegeben, nach Wahl der Werkstatt', 'Die Regel ist klar: Löcher ohne Tiefenangabe werden durchgebohrt.'],
    ]),
    wahl('e) Nr. 3: Was heisst «LH»?', p.o[1], 'Linksgewinde', [
      ['Langloch', 'Ein Langloch ist kein Gewinde. LH kommt von «left hand».'],
      ['Feingewinde', 'Ein Feingewinde erkennt man an der Steigung, z. B. M10×1.'],
      ['Lochhöhe', 'LH kommt von «left hand»: Linksgewinde.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.t, msg: 'Zuerst steht die Gewindelänge, nach dem Schrägstrich die Bohrlochtiefe.' },
    { ask: 1, v: p.l, msg: 'Das ist die Gewindelänge. Die Bohrlochtiefe steht nach dem Schrägstrich.' },
    { ask: 2, v: p.D - p.d, msg: 'Das ist der Unterschied der Durchmesser. Je Seite ist es die Hälfte.' },
  ],
  tipps: () => [
    'Gewindeloch: Gewinde × Gewindelänge / Bohrlochtiefe.',
    'Senkung 90°: Jede Seite liegt unter 45°. Tiefe = halber Unterschied der Durchmesser.',
    'Fehlt die Tiefe des Lochs, dann wird durchgebohrt.',
  ],
  loesung: (p) => [
    `a) M${p.m} × ${p.l}/${p.t}: Gewindelänge ${p.l} mm. b) Bohrlochtiefe ${p.t} mm (ohne Bohrerspitze).`,
    `c) (${p.D} − ${p.d}) : 2 = ${fmt((p.D - p.d) / 2)} mm. Ausführlich bemasst: Fase ${fmt((p.D - p.d) / 2)} × 45°.`,
    `d) M${p.ml}-LH × ${p.ll}: Gewindelänge ${p.ll} mm, das Kernloch geht durch die ganze Platte.`,
    'e) LH = Linksgewinde (left hand).',
  ],
});

export const AUFGABEN: Task[] = [b1, b2, b22, b23, b24, b3, b4, b29, b32, b30, b5, b26, b6, b7, b8, b27, b9, b10, b25, b11, b12, b28, b13, b14, b17, b18, b19, b21, b15, b16, b31, b20] as Task[];
