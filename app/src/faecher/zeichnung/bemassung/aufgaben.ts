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
      ['Rohmass vor der Bearbeitung', 'Rohmasse stehen nicht in der Fertigungszeichnung. Die Klammer heisst: nur zur Information.'],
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
      ['Mass einfach weglassen', 'Jedes nötige Mass muss eingetragen sein.'],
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
  text: () => 'An zwei Aussenkanten steht eine Kantenangabe. Das Kantensymbol ist im Bild weggelassen. Plus heisst: Werkstoff darf über die Kante stehen. Minus heisst: Werkstoff wird abgetragen.',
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
      ['Lackieren, Pulverbeschichten', 'Beschichten trennt keinen Werkstoff. Es entsteht kein Grat.'],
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

const ARTNAME: Record<B.Art, string> = { reihe: 'Reihenbemassung', parallel: 'Parallelbemassung', steigend: 'steigende Bemassung', koord: 'Koordinatenbemassung' };
const ARTWHY: Record<B.Art, string> = {
  reihe: 'Bei der Reihenbemassung hängen die Masse aneinander, von Bohrung zu Bohrung.',
  parallel: 'Bei der Parallelbemassung starten alle Masslinien an derselben Kante, übereinander.',
  steigend: 'Die steigende Bemassung hat nur eine Masslinie mit Kreis am Nullpunkt.',
  koord: 'Bei der Koordinatenbemassung stehen die Werte in einer Tabelle.',
};

const b5 = task<O & { art: B.Art; xs: number[] }>({
  id: 'bm5', karte: 'arten', stufe: 1, familie: 'bild', title: 'Reihe, parallel, steigend, Koordinaten',
  gen: () => {
    const a = zufall(15, 25), b = a + zufall(25, 35), c = b + zufall(25, 35);
    return { o: reihen(), art: pick(['reihe', 'parallel', 'steigend', 'koord'] as B.Art[]), xs: [a, b, c] };
  },
  draw: (p) => B.bemassungsart(p.art, p.xs),
  text: () => 'Ein Flachstab hat drei Bohrungen. Erkenne die Bemassungsart und wann man sie wählt.',
  asks: (p) => [
    wahl('a) Welche Bemassungsart zeigt das Bild?', p.o[0], ARTNAME[p.art],
      (Object.keys(ARTNAME) as B.Art[]).filter((a) => a !== p.art).map((a) => [ARTNAME[a], ARTWHY[p.art]] as [string, string])),
    wahl('b) Was ist der Nachteil der Reihenbemassung?', p.o[1], 'Die Toleranzen summieren sich.', [
      ['Sie braucht sehr viel Platz.', 'Die Reihe braucht wenig Platz, alles liegt auf einer Linie.'],
      ['Sie ist nicht normgerecht.', 'Sie ist normgerecht. Man nimmt sie, wenn die Summe nicht stört.'],
      ['Man kann sie nicht messen.', 'Jedes einzelne Mass kann man messen.'],
    ]),
    wahl('c) Wann wählt man die Parallelbemassung?', p.o[2], 'wenn alle Masse eine Bezugskante haben', [
      ['wenn die Abstände gleich gross sind', 'Für gleiche Abstände gibt es das Teilungsmass.'],
      ['wenn sehr wenig Platz vorhanden ist', 'Bei wenig Platz ist die steigende Bemassung besser.'],
      ['wenn die Bohrungen kreisförmig liegen', 'Für Lochkreise nimmt man Teilkreis und Winkel.'],
    ]),
    wahl('d) Für welche Fertigung ist die Koordinatenbemassung besonders praktisch?', p.o[3], 'CNC-Bearbeitung von Lochbildern', [
      ['Handbohren nach Anriss', 'Beim Anreissen misst man meist von Kanten. Koordinaten helfen vor allem der Maschine.'],
      ['Schweissen von Rahmen', 'Schweissrahmen bemasst man nach Funktion. Koordinatentabellen sind für Lochbilder gedacht.'],
      ['Abkanten von Blechteilen', 'Beim Abkanten zählen Biegelinien, keine Lochkoordinaten.'],
    ]),
  ],
  tipps: () => [
    'Schau, wo jede Masslinie anfängt.',
    'Aneinander: Reihe. Alle ab einer Kante übereinander: parallel. Eine Linie mit Nullpunkt-Kreis: steigend. Tabelle: Koordinaten.',
    'Jede Reihe summiert Toleranzen. Mit einem Bezug (parallel, steigend, Koordinaten) passiert das nicht.',
  ],
  loesung: (p) => [
    `a) ${ARTNAME[p.art]}. ${ARTWHY[p.art]}`,
    'b) Reihe: Die Toleranzen der Einzelmasse addieren sich. c) Parallel: alle Masse ab einer Bezugskante.',
    'd) Koordinaten: Die Werte lassen sich direkt ins CNC-Programm übernehmen.',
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
  id: 'bm7', karte: 'arten', stufe: 2, familie: 'waswaere', title: 'Was wäre wenn: Reihe statt parallel',
  gen: () => ({ o: reihen(), n: pick([3, 4, 5, 6]), t: pick([0.05, 0.1, 0.2]), a: pick([20, 25, 30]) }),
  draw: (p) => B.bemassungsart('reihe', [p.a, 2 * p.a + 5, 3 * p.a + 10]),
  text: (p) => `Ein Flachstab hat ${p.n} Bohrungen hintereinander. Jedes Mass hat die Toleranz ±${fmt(p.t)} (Allgemeintoleranz). Das Bild zeigt nur den Anfang. Was passiert mit dem Abstand von der linken Kante zur letzten Bohrung?`,
  asks: (p) => [
    { k: 'a) Grösste Abweichung bei Reihenbemassung: ±', unit: 'mm', v: p.n * p.t, tol: 0.001 },
    { k: 'b) Grösste Abweichung bei Parallelbemassung: ±', unit: 'mm', v: p.t, tol: 0.001 },
    wahl('c) Was schliesst du daraus?', p.o[2], 'Ein wichtiges Mass ab der Kante direkt eintragen.', [
      ['Die Allgemeintoleranz einfach halbieren.', 'Das hilft nur wenig und verteuert jedes Mass.'],
      ['Die Bohrungen grösser machen.', 'Grössere Bohrungen verstecken den Fehler, beheben ihn aber nicht.'],
      ['Mehr Masse in die Reihe setzen.', 'Mehr Masse in der Reihe summieren noch mehr Toleranzen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.t, msg: 'Bei der Reihe addieren sich alle Toleranzen bis zur letzten Bohrung.' },
    { ask: 0, v: (p.n - 1) * p.t, msg: `Von der Kante bis zur letzten Bohrung sind es ${p.n} Masse, nicht ${p.n - 1}.` },
    { ask: 1, v: p.n * p.t, msg: 'Bei der Parallelbemassung gilt jedes Mass allein ab der Kante. Es addiert sich nichts.' },
  ],
  tipps: (p) => [
    'Bei der Reihe hängt jede Bohrung an der vorherigen.',
    `Von der Kante bis zur letzten Bohrung liegen ${p.n} Masse in der Reihe.`,
    `Reihe: ${p.n} · ${fmt(p.t)}. Parallel: Das Mass zur letzten Bohrung hat nur seine eigene Toleranz.`,
  ],
  loesung: (p) => [
    `a) Reihe: ${p.n} Masse × ±${fmt(p.t)} = ±${fmt(p.n * p.t)} mm im ungünstigsten Fall.`,
    `b) Parallel: Das Mass zur letzten Bohrung steht direkt ab der Kante: ±${fmt(p.t)} mm.`,
    'c) Funktionswichtige Masse direkt ab dem Bezug eintragen.',
  ],
});

const b8 = task<O & { xs: number[] }>({
  id: 'bm8', karte: 'arten', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: von steigend zu Einzelmassen',
  gen: () => {
    const a = zufall(12, 22), b = a + zufall(22, 34), c = b + zufall(22, 34);
    return { o: reihen(), xs: [a, b, c] };
  },
  draw: (p) => B.bemassungsart('steigend', p.xs),
  text: (p) => `Der Flachstab ist steigend bemasst: ${p.xs.join(', ')}. Die Werkstatt will die Abstände von Bohrung zu Bohrung wissen.`,
  asks: (p) => [
    { k: 'a) Abstand Bohrung 1 bis 2', unit: 'mm', v: p.xs[1] - p.xs[0], tol: 0.001 },
    { k: 'b) Abstand Bohrung 2 bis 3', unit: 'mm', v: p.xs[2] - p.xs[1], tol: 0.001 },
    wahl('c) Woran erkennst du die steigende Bemassung?', p.o[2], 'Kreis am Nullpunkt, eine Masslinie', [
      ['Klammer um jede Masszahl', 'Klammern bedeuten Hilfsmass. Damit hat die steigende Bemassung nichts zu tun.'],
      ['Tabelle mit X- und Y-Werten', 'Das ist die Koordinatenbemassung.'],
      ['Masslinien übereinander gestuft', 'Das ist die Parallelbemassung.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.xs[1], msg: `${p.xs[1]} ist der Abstand ab dem Nullpunkt. Zieh ${p.xs[0]} ab.` },
    { ask: 1, v: p.xs[2], msg: `${p.xs[2]} ist der Abstand ab dem Nullpunkt. Zieh ${p.xs[1]} ab.` },
  ],
  tipps: () => [
    'Bei der steigenden Bemassung gilt jede Zahl ab dem Nullpunkt (Kreis).',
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
      `Bogen = (${p.R} + ${fmt(p.t / 2)}) · π : 2 = ${fmt(r)} · 1,5708 = ${fmt(bog)} mm.`,
      `L = ${a1} + ${b1} + ${fmt(bog)} = ${fmt(a1 + b1 + bog)} mm.`,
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
      `b) L = ${a1} + ${b1} + ${fmt(bog)} = ${fmt(L)} mm.`,
      `c) ${p.a + p.b} − ${fmt(L)} = ${fmt(p.a + p.b - L)} mm zu lang.`,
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

export const AUFGABEN: Task[] = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b17, b18, b19, b21, b15, b16, b20] as Task[];
