// Bild-Erklärung, Karten «Konstruktionsprozess und IPERKA» und «Planen» (km1–km15).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C } from '../../../core/draw/svg';
import * as B from './bilder';
import { angabe, antwort, frage, karten, kette, kostenBalken, LEITFRAGE, quellen, ROT, um, rechenweg, roh, spanne, statt, tagEnde, ziel, zu } from './erklaerung-bilder';

const PH = B.PHASEN, C_V = C.V, C_L = C.L;
/** Nur die Schlüsselwörter in «…». */
const zitat = (t: string) => (t.match(/«[^»]+»/g) ?? [t]).join(' und ');
const um2 = (t: string) => um(t, 42);

/** Tätigkeit: Merkmal, richtige Phase, naheliegende falsche Phase, Grund dagegen. */
const TUN: Record<string, [string, number, number, string]> = {
  'Mit dem Kunden': ['Der Kunde sagt, was das Produkt können soll. Es gibt noch keine Idee und keinen Strich.', 0, 1, 'Du suchst hier noch keine Lösung. Du klärst erst, was sie können muss.'],
  'Ein Pflichtenheft': ['Ein Pflichtenheft sammelt Anforderungen: Kosten, Termine, Funktionen. Es beschreibt die Aufgabe, nicht die Lösung.', 0, 3, 'Beide sind Papier. Aber Fertigungsunterlagen beschreiben das fertige Teil, das Pflichtenheft den Wunsch.'],
  'Die Anforderungen in': ['Du sortierst Anforderungen, keine Ideen. Muss oder Wunsch: Das sagt, wie wichtig eine Forderung ist.', 0, 1, 'Beim Konzipieren ordnet man auch, aber Ideen. Hier sind es Forderungen.'],
  'Einen Zeitplan': ['Der Zeitplan legt fest, wann was fertig sein soll. Das braucht man, bevor die Arbeit losgeht.', 0, 3, 'Am Schluss wäre ein Zeitplan nutzlos. Die Zeit ist dann schon vorbei.'],
  'Im Team ein Brainstorming': ['Brainstorming heisst: viele Ideen sammeln. Die Anforderungen sind schon klar, eine Lösung fehlt noch.', 1, 0, 'Beim Planen klärst du das Ziel. Wege zum Ziel suchst du erst danach.'],
  'Einen morphologischen Kasten': ['Der Kasten sammelt zu jeder Teilfunktion mehrere Lösungen. Er ist ein Werkzeug zur Lösungssuche.', 1, 2, 'Im Kasten stehen nur Stichworte. Massstäblich gezeichnet und bewertet wird erst später.'],
  'Eine Black-Box-Analyse': ['Du untersuchst, was in das System hineingeht und was herauskommt. So findest du Ansätze für Lösungen.', 1, 0, 'Die Black-Box klingt nach Aufgabe klären. Sie gehört aber zu den systematischen Methoden der Lösungssuche.'],
  'Die gesammelten Ideen': ['Du hast Ideen und sortierst sie grob: sofort, später, nicht geeignet. Entwürfe gibt es noch keine.', 1, 2, 'Im Entwerfen vergleicht man gezeichnete Varianten mit Punkten. Hier sind es erst rohe Ideen.'],
  'Massstäbliche Entwürfe': ['«Massstäblich» und «Varianten» sind die Schlüsselwörter. Du zeichnest mehrere Lösungen, die Wahl steht noch aus.', 2, 3, 'Beim Ausarbeiten zeichnest du nur noch die gewählte Lösung, mit allen Fertigungsangaben.'],
  'Die Varianten im S-Diagramm': ['Du vergleichst gezeichnete Varianten und wählst die beste. Dafür ist das S-Diagramm da.', 2, 1, 'Beim Konzipieren ordnet man Ideen nur grob. Für das S-Diagramm brauchst du Punkte zu Entwürfen.'],
  'Die technische Wertigkeit': ['Die Wertigkeit ist eine Note für eine Variante. Du rechnest sie, damit du wählen kannst.', 2, 0, 'Beim Planen gibt es noch keine Varianten. Du könntest gar nichts bewerten.'],
  'Detailzeichnungen': ['«Alle Fertigungsangaben» heisst: Die Werkstatt kann danach arbeiten. Die Lösung ist also schon gewählt.', 3, 2, 'Ein Entwurf ist massstäblich, aber ohne alle Toleranzen und Oberflächen.'],
  'Zusammenstellungszeichnung': ['Zusammenstellung und Stückliste zeigen das fertige Produkt mit allen Teilen. Das geht erst mit der gewählten Lösung.', 3, 2, 'Für verworfene Varianten macht niemand eine Stückliste. Darum kommt sie nach der Auswahl.'],
  'Die Dokumentation': ['Ein Schlussbericht blickt auf die ganze Arbeit zurück. Er kommt also am Ende.', 3, 0, 'Das Pflichtenheft kommt auch in den Ordner. Zusammengestellt wird der Ordner aber erst am Schluss.'],
};

const FEHLT: [string, string, number, string][] = [
  ['Die gesuchte Phase steht ganz am Anfang. Vor ihr gibt es nur die Produktidee.', 'Bevor jemand Lösungen sucht, muss klar sein, was verlangt wird. Das ist die Arbeit mit dem Pflichtenheft.', 1, 'Konzipieren braucht ein Ziel. Ohne Pflichtenheft weiss man nicht, welche Idee passt.'],
  ['Davor liegt Planen, danach Entwerfen. Die Anforderungen sind also klar, gezeichnet ist noch nichts.', 'Dazwischen fehlt der Schritt von der Aufgabe zur Idee: die Lösungssuche.', 2, 'Entwerfen steht schon in der dritten Stufe. Dort zeichnet man Ideen, die es bereits gibt.'],
  ['Davor liegt Konzipieren, danach Ausarbeiten. Ideen gibt es schon, fertige Zeichnungen noch nicht.', 'Dazwischen werden aus Ideen massstäbliche Varianten. Mit dem S-Diagramm wählt man die beste.', 3, 'Ausarbeiten steht schon in der letzten Stufe. Dort gibt es nur noch eine Lösung.'],
  ['Die gesuchte Phase steht ganz am Schluss. Davor hat man die beste Variante gewählt.', 'Jetzt fehlt noch alles, was die Werkstatt braucht: Detailzeichnungen, Zusammenstellung und Dokumentation.', 2, 'Entwerfen steht schon in der dritten Stufe. Ein Entwurf hat noch nicht alle Fertigungsangaben.'],
];

/** Quelle: Schlüsselwort, Grund, naheliegende falsche Quelle, Grund dagegen. */
const QUELLE: [string, string, string, string][] = [
  ['«Jedes Jahr mehr» beschreibt eine Entwicklung über mehrere Jahre. Eine Studie hat sie untersucht.', 'Man schaut in die Zukunft und fragt: Wohin geht es?', 'Marktanalyse', 'Sie untersucht das Angebot und die Konkurrenz von heute, nicht die Entwicklung der nächsten Jahre.'],
  ['«Ein Kunde will» sagt direkt, von wem der Anstoss kommt.', 'Ein bestimmter Kunde äussert selbst, was er braucht.', 'interner Unternehmenswunsch', 'Auch das ist ein Wunsch. Er käme aber aus der eigenen Firma, nicht vom Kunden.'],
  ['«Verkaufszahlen der Konkurrenz» sind Zahlen über den Markt von heute.', 'Man untersucht Angebot, Nachfrage und Konkurrenz.', 'Analyse eines Produkts', 'Dafür müsste man eine Säge zerlegen und untersuchen. Hier schaut man nur Verkaufszahlen an.'],
  ['«Patent läuft aus» heisst: Ein Schutz endet. Die Technik wird für alle frei.', 'Man prüft, was geschützt ist und was man nutzen darf.', 'Marktanalyse', 'Die Konkurrenz kommt zwar vor. Entscheidend ist aber der Schutz, nicht der Verkauf.'],
  ['«Die Geschäftsleitung will» und «die eigene Montagezeit»: Beides ist im eigenen Haus.', 'Der Anstoss kommt aus der eigenen Firma.', 'Kundenwunsch', 'Kein Kunde hat das verlangt. Er merkt von der Montagezeit nichts.'],
  ['«Zerlegt und auf Schwachstellen geprüft»: Ein fertiges Produkt liegt auf dem Tisch.', 'Aus den Schwachstellen entsteht eine Umkonstruktion.', 'interner Unternehmenswunsch', 'Das Getriebe ist zwar ein eigenes. Der Anstoss kommt aber aus der Untersuchung, nicht aus einem Wunsch der Leitung.'],
];

const IP: { tut: string; vor: string; f: number; nicht: string }[] = [
  { tut: 'Am Anfang weisst du noch wenig. Du liest den Auftrag und sammelst Unterlagen.', vor: 'Stelle 1 ist der Start. Davor liegt nur der Auftrag.', f: 1, nicht: 'Planen kannst du erst, wenn du den Auftrag verstanden hast.' },
  { tut: 'Den Auftrag kennst du jetzt. Du legst fest, wer was bis wann macht.', vor: 'Davor steht Informieren, danach Entscheiden.', f: 2, nicht: 'Beim Entscheiden wählst du eine Variante. Beim Planen legst du das Vorgehen fest.' },
  { tut: 'Mehrere Wege stehen offen. Du vergleichst sie und wählst einen.', vor: 'Davor steht Planen, danach Realisieren.', f: 1, nicht: 'Planen heisst Möglichkeiten und Termine vorbereiten. Die Wahl kommt danach.' },
  { tut: 'Die Wahl ist getroffen. Jetzt führst du aus: zeichnen, bauen, montieren.', vor: 'Davor steht Entscheiden, danach Kontrollieren.', f: 4, nicht: 'Kontrollieren kannst du erst, wenn etwas gemacht ist.' },
  { tut: 'Das Ergebnis liegt vor. Du vergleichst es mit den Zielen: Soll gegen Ist.', vor: 'Davor steht Realisieren, danach Auswerten.', f: 5, nicht: 'Auswerten schaut auf den Weg und auf das nächste Mal. Kontrollieren schaut auf das Ergebnis.' },
  { tut: 'Der Auftrag ist fertig und geprüft. Du überlegst, was du nächstes Mal besser machst.', vor: 'Es ist der letzte Schritt. Davor steht Kontrollieren.', f: 4, nicht: 'Kontrollieren prüft, ob das Ergebnis stimmt. Auswerten zieht die Lehre daraus.' },
];
const IP_WORT = ['«Lesen» und «sammeln»: Du holst dir Wissen. Gemacht oder gewählt ist noch nichts.', '«Arbeitsschritte» und «Zeitplan»: Du legst das Vorgehen fest.', '«Aus drei Varianten die beste»: Du triffst eine Wahl.', '«Zeichnest» und «baust»: Du führst aus, es entsteht etwas.', '«Vergleichst mit dem Pflichtenheft»: Soll und Ist stehen nebeneinander.', '«Nächstes Mal besser»: Du lernst aus dem fertigen Auftrag.'];
/** Erst die Schritte bis zur Stelle zeigen, Rest als Buchstabe. */
const ipBis = (n: number): Bild => () => {
  const s = B.iperka();
  for (const t of Array.from(s.querySelectorAll('text'))) { const j = B.IPERKA.indexOf(t.textContent ?? ''); if (j >= n) t.textContent = B.IPERKA[j][0]; }
  return s;
};

const FALSCH7: Record<string, [string, string, number, string]> = {
  'Das Pflichtenheft': ['Das Pflichtenheft beantwortet: Was wird verlangt? Diese Frage kommt vor jeder Lösung.', 'Das Pflichtenheft entsteht in der Phase Planen.', 0, 'Pflichtenheft'],
  'Das S-Diagramm': ['Das S-Diagramm vergleicht fertige Entwürfe. Beim Planen gibt es noch keine Entwürfe.', 'Das S-Diagramm gehört zur Phase Entwerfen.', 2, 'S-Diagramm'],
  Brainstorming: ['Brainstorming sammelt Ideen. Beim Ausarbeiten ist die Lösung aber längst gewählt.', 'Brainstorming gehört zur Phase Konzipieren.', 1, 'Brainstorming'],
  'Der Prozess hat': ['Zähle die Stufen im Bild: Planen, Konzipieren, Entwerfen, Ausarbeiten. Das sind vier.', 'Der Prozess hat vier Hauptphasen.', 3, '4 Phasen'],
};

/** Pflichtenheft: Leitfrage, Beispiel, naheliegender falscher Punkt, Grund. */
const PUNKT: [string, string, number, string][] = [
  ['Wie viel darf es kosten?', 'höchstens CHF 5.– pro Stück', 4, 'Markt sagt, wer kauft und wie viel verkauft wird. Beim Geld für die Herstellung geht es um Kosten.'],
  ['Bis wann?', 'Prototyp in der 4. Woche', 5, 'Fertigung sagt, wie hergestellt wird. Wann es losgeht, ist ein Termin.'],
  ['Was muss es können?', 'um 360° drehen', 3, 'Qualität sagt, wie lange und wie gut es das kann. Die Tätigkeit selbst ist die Funktion.'],
  ['Wie lange und wie robust?', 'mindestens 5 Jahre', 2, 'Funktion sagt, was das Teil tut. Wie lange es hält, ist eine Frage der Qualität.'],
  ['Wer kauft es, wie viele?', 'etwa 10 000 Stück pro Jahr', 0, 'Kosten sind Franken. Käufer und Stückzahlen gehören zum Markt.'],
  ['Wie wird es hergestellt?', 'auf dem eigenen Drehautomaten', 0, 'Die Fertigung beeinflusst die Kosten. Hier steht aber kein Betrag, sondern ein Herstellweg.'],
  ['Was passiert mit der Natur?', 'Werkstoffe trennbar', 5, 'Fertigung fragt nach Maschinen und Teilen. Sobald es um Abfall oder Schadstoffe geht, ist es Umwelt.'],
];
/** Angabe: Schlüsselwort und Deutung, naheliegender falscher Punkt mit Grund. */
const ANG: Record<string, [number, string, number, string]> = {
  'Die Herstellkosten': [0, '«CHF pro Stück» ist ein Geldbetrag.', 5, 'Es geht um die Herstellung, aber gefragt ist der Betrag. Maschinen oder Verfahren kommen nicht vor.'],
  'Das Entwicklungsbudget': [0, '«Budget» und «CHF»: So viel Geld steht bereit.', 1, 'Entwicklung klingt nach Zeit. Die Angabe steht aber in Franken, nicht in Wochen.'],
  'Die Serienfertigung': [1, '«Ab der 5. Woche» ist ein Zeitpunkt.', 5, 'Das Wort Fertigung täuscht. Gesagt wird nur, wann sie beginnt, nicht wie.'],
  'Der Prototyp': [1, '«In der 4. Woche» ist ein Zeitpunkt.', 5, 'Gesagt wird nicht, wie der Prototyp entsteht. Es zählt nur das Datum.'],
  'Das Gelenk lässt sich': [2, '«Lässt sich drehen»: Das tut das Gelenk für dich.', 3, 'Die Angabe sagt nicht, wie lange oder wie gut es dreht. Nur dass es dreht.'],
  'Die Halterung trägt': [2, '«Trägt ein Velo»: Das ist die Aufgabe der Halterung.', 3, 'Tragen ist die Hauptaufgabe. Qualität wäre zum Beispiel, wie viele Jahre sie trägt.'],
  'Die Lebensdauer': [3, '«Lebensdauer» fragt: Wie lange hält es?', 1, 'Fünf Jahre sind zwar Zeit. Ein Termin ist aber ein Datum im Projekt.'],
  'Das Gelenk übersteht': [3, '«Übersteht einen Sturz»: Es ist robust.', 2, 'Stürzen ist nicht die Aufgabe des Gelenks. Es soll das nur aushalten.'],
  'Pro Jahr werden': [4, '«Verkauft» und «Stück pro Jahr»: So viel nimmt der Markt ab.', 5, 'Die Stückzahl beeinflusst die Fertigung. Gesagt wird hier aber, wie viel man verkauft.'],
  'Das Produkt ist für': [4, '«Für Velofahrer in Städten»: Das ist die Zielgruppe.', 2, 'Was das Produkt kann, steht hier nicht. Nur für wen es gedacht ist.'],
  'Alle Drehteile': [5, '«Auf dem eigenen Drehautomaten»: Das ist der Herstellweg.', 0, 'Eine eigene Maschine kann günstiger sein. Einen Betrag nennt die Angabe aber nicht.'],
  'Es werden möglichst': [5, '«Normteile verwendet»: Das bestimmt, was man selbst fertigt und was man kauft.', 0, 'Normteile sparen Geld. Die Angabe schreibt aber die Bauweise vor, keinen Betrag.'],
  'Die Werkstoffe': [6, '«Sortenrein trennen» braucht man für das Recycling.', 5, 'Es geht nicht um die Herstellung, sondern um die Entsorgung am Lebensende.'],
  'Die Oberfläche': [6, '«Ohne Lösungsmittel» heisst: weniger Schadstoffe in der Luft.', 5, 'Beschichten ist ein Fertigungsschritt. Der Grund für die Vorgabe ist aber der Schutz der Umwelt.'],
};
const punktFragen = (titel: string, o: { mark?: number; ohne?: number } = {}): Bild => () => karten(titel, PUNKT.map(([q], i) => ({ k: i === o.ohne ? '?' : B.PH_PUNKTE[i], t: q, mark: i === o.mark })));

/** Ziel: gut, schlecht, Signalwort, Probe. */
const ZIEL: Record<string, [string, string, string, string, string]> = {
  'Das Gelenk muss': ['360° drehbar', 'dreht unter 360°', 'muss 360° drehbar', '«muss»', 'Dreht das Gelenk nur 180°, kann der Kunde es nicht brauchen.'],
  'Die Herstellkosten': ['bis CHF 5.–', 'über CHF 5.–', 'Herstellkosten höchstens CHF 5.–', '«dürfen nicht übersteigen»', 'Kostet es CHF 5.50, ist die Grenze verletzt. Etwas darüber gibt es nicht.'],
  'Der Platzbedarf': ['30 × 30 × 50 passt', 'zu gross', 'Platzbedarf höchstens 30 × 30 × 50 mm', '«darf nicht übersteigen»', 'Ist es 55 mm hoch, passt es nicht an den Platz.'],
  'Die Serienfertigung': ['bis Woche 5', 'nach Woche 5', 'Start spätestens in Woche 5', '«spätestens»', 'Woche 6 wäre zu spät. «Spätestens» setzt eine harte Grenze, auch ohne das Wort «muss».'],
  'Die Lebensdauer': ['hält lange', 'hält kurz', 'Lebensdauer, wenn möglich 5 Jahre', '«sollte»', 'Hält es nur 4,5 Jahre, ist es weniger gut, aber immer noch brauchbar.'],
  'Das Gehäuse': ['leicht', 'schwer', 'möglichst leichtes Gehäuse', '«sollte möglichst»', 'Es steht keine Zahl da. Ein etwas schwereres Gehäuse geht auch.'],
  'Eine Farbe': ['Farbe nach Wahl', 'nur eine Farbe', 'Farbe nach Wahl des Kunden', '«wäre schön»', 'Auch ein graues Gelenk funktioniert. Die Farbe macht es nur attraktiver.'],
  'Es sollten': ['wenige Teile', 'viele Teile', 'möglichst wenige Teile', '«sollten möglichst»', 'Ein Teil mehr macht die Lösung nicht unbrauchbar. Weniger Teile sind einfach besser.'],
};

/** Kostenfaktor: Schlüsselwort, naheliegend falsch, Grund. */
const KOST: Record<string, [string, string, string]> = {
  Lohn: ['«Lohn» und «AHV-Beiträge»: Das Geld geht an einen Menschen und seine Sozialversicherung.', 'Verwaltungskosten', 'Dort zählt der Arbeitsplatz mit CAD, also die Einrichtung. Der Mensch davor ist Personal.'],
  Miete: ['«Miete und Strom» bezahlst du für den Raum. Er kostet auch, wenn niemand arbeitet.', 'Verwaltungskosten', 'Das Büro täuscht. Bezahlt werden hier Räume und Energie, nicht die Einrichtung des Arbeitsplatzes.'],
  'CAD-Lizenz': ['Lizenz und Rechner gehören zum Konstruktionsarbeitsplatz. Das Buch zählt ihn zur Verwaltung.', 'Einkaufsteile', 'Ein Rechner wird auch gekauft. Er steckt aber nicht im Produkt.'],
  Zeit: ['«Montage der Baugruppe»: Dabei entsteht das Produkt.', 'Personalaufwand', 'Auch Monteure bekommen Lohn. Das Buch führt die Montage aber eigens unter Herstellung auf.'],
  Kugellager: ['«Vom Händler»: Diese Teile kauft man fertig und baut sie ein.', 'Herstellung', 'Hergestellt hat sie jemand anderes. Die eigene Firma bezahlt nur den Einkauf.'],
};
const FAKTOR: [string, string][] = [['Personalaufwand', 'Menschen: Lohn, Sozialkosten'], ['Raumkosten', 'Gebäude: Miete, Energie'], ['Verwaltungskosten', 'Konstruktionsarbeitsplatz'], ['Herstellung', 'Produktion und Montage'], ['Einkaufsteile', 'gekauftes Material, Normteile']];

const TG = 15;
type P11 = { d: number[] };
const plan11 = (p: P11, bis: number): Bild => () => {
  let t = 1;
  const r = PH.map((name, i): B.Balken => { const b: B.Balken = { name, soll: i < bis ? [t, t + p.d[i] - 1] : [1, 0] }; t += p.d[i]; return b; });
  return B.zeitplan(r, TG, { titel: 'Entwicklung: 3 Wochen = 15 Arbeitstage' });
};
const chf = (x: number) => x.toFixed(2).replace('.', ',');
const tage = (n: number) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;

export const PLANEN: SchrittMap = {
  km1: (p) => {
    const t = angabe('km1', p), [merk, ph, fa, nicht] = zu(TUN, t);
    return E([
      ['Frage dich zwei Dinge: Was ist schon da? Was entsteht bei dieser Arbeit neu?', () => kette({ zettel: t, leit: false })],
      ['Jede Phase beantwortet eine eigene Frage. Halte die Tätigkeit neben diese vier Fragen.', () => kette({ zettel: t })],
      [merk, () => kette({ zettel: t, an: ph })],
      [`Die Arbeit beantwortet die Frage «${LEITFRAGE[ph]}» Also ist es die Phase <b>${PH[ph]}</b>.`, () => B.phasen({ mark: ph })],
      [`Warum nicht ${PH[fa]}? ${nicht}`, () => kette({ zettel: t, an: ph, mark: ph, nein: fa })],
    ]);
  },
  km2: (p: { i: number }) => {
    const [ort, grund, fa, nicht] = FEHLT[p.i];
    return E([
      ['Lies die drei bekannten Stufen von oben nach unten. Was ist vor der Lücke fertig? Was kommt danach?', roh('km2', p)],
      [ort, () => kette({ frage: p.i, leit: false })],
      [grund, () => kette({ frage: p.i, mark: p.i })],
      [`Die Phase mit dem Fragezeichen heisst <b>${PH[p.i]}</b>.`, () => B.phasen({ mark: p.i })],
      [`Warum nicht ${PH[fa]}? ${nicht}`, () => kette({ mark: p.i, nein: fa })],
    ]);
  },
  km3: () => E([
    ['Überlege bei jeder Phase: Was muss vorher fertig sein? So ergibt sich die Reihenfolge von selbst.', () => kette({ bis: 0 })],
    ['Ohne Anforderungen weiss niemand, was das Drehgelenk können muss. Zuerst kommt also <b>Planen</b>.', () => kette({ bis: 1, mark: 0 })],
    ['Jetzt ist das Ziel klar. Du suchst Ideen, wie man es erreicht: <b>Konzipieren</b>.', () => kette({ bis: 2, mark: 1 })],
    ['Aus Ideen werden massstäbliche Varianten. Die beste wählst du aus: <b>Entwerfen</b>.', () => kette({ bis: 3, mark: 2 })],
    ['Nur die gewählte Variante bekommt Detailzeichnungen: <b>Ausarbeiten</b>. Die Reihenfolge ist: Planen → Konzipieren → Entwerfen → Ausarbeiten.', () => kette({ bis: 4, mark: 3 })],
    ['Oft vertauscht: Entwerfen vor Konzipieren. Das geht nicht. Ohne Idee hast du nichts, was du massstäblich zeichnen kannst. Merkhilfe: zuerst denken (Planen, Konzipieren), dann zeichnen (Entwerfen, Ausarbeiten).', statt('Idee, dann Entwurf', 'Konzipieren liefert die Idee, Entwerfen zeichnet sie.', 'Entwurf ohne Idee', 'Es gibt noch nichts zu zeichnen.')],
  ]),
  km4: (p: { i: number }) => {
    const [wort, grund, fa, nicht] = QUELLE[p.i], a = antwort('km4', p), t = angabe('km4', p);
    return E([
      [`Suche im Satz, wer oder was den Anstoss gibt.`, () => karten('Woher kommt die Idee?', [{ k: t }], 1)],
      ['Es gibt sechs Quellen. Sie unterscheiden sich darin, wohin man schaut.', () => quellen()],
      [wort, () => karten('Schlüsselwort suchen', [{ k: t, t: zitat(wort), mark: true }], 1)],
      [`${grund} Die Quelle ist also: <b>${a}</b>.`, () => quellen(p.i)],
      [`Warum nicht «${fa}»? ${nicht}`, statt(a, grund, fa, nicht)],
    ]);
  },
  km5: (p: { i: number }) => {
    const x = IP[p.i], n = p.i + 1;
    return E([
      [`IPERKA läuft im Kreis, oben beginnt es. Suche Stelle ${n} und schau auf die Nachbarn.`, roh('km5', p)],
      [x.vor, hebe(roh('km5', p), `${B.IPERKA[p.i][0]} = ?`)],
      [`Überlege, was hier zu tun ist. ${x.tut}`, mitZeilen(ipBis(p.i), [`Stelle ${n}: ${B.IPERKA[p.i][0]} …`])],
      [`${B.IPERKA[p.i][0]} steht an Stelle ${n} für <b>${B.IPERKA[p.i]}</b>.`, hebe(() => B.iperka(), B.IPERKA[p.i])],
      [`Verwechsle es nicht mit ${B.IPERKA[x.f]}. ${x.nicht}`, statt(B.IPERKA[p.i], x.tut, B.IPERKA[x.f], x.nicht)],
    ]);
  },
  km6: (p) => {
    const a = antwort('km6', p), i = B.IPERKA.indexOf(a), x = IP[i], t = angabe('km6', p);
    return E([
      ['Achte auf das Verb im Satz. Es sagt, was du gerade tust.', () => karten('Diese Arbeit einordnen', [{ k: t }], 1)],
      ['Gehe den Kreis der Reihe nach durch: Wissen holen, Vorgehen festlegen, wählen, ausführen, prüfen, daraus lernen.', () => B.iperka()],
      [IP_WORT[i], () => karten('Verb und Gegenstand', [{ k: t, t: zitat(IP_WORT[i]), mark: true }], 1)],
      [`Das ist der Schritt <b>${a}</b>.`, hebe(() => B.iperka(), a)],
      [`Warum nicht ${B.IPERKA[x.f]}? ${x.nicht}`, statt(a, t, B.IPERKA[x.f], x.nicht)],
    ]);
  },
  km7: (p) => {
    const q = frage('km7', p), a = q.opts[q.a], [grund, richtig, ph, wort] = zu(FALSCH7, a), rest = q.opts.filter((_, i) => i !== q.a);
    return E([
      ['Jede Aussage verbindet etwas mit dem Prozess. Prüfe sie einzeln am Bild, nicht nach Gefühl.', () => B.phasen()],
      ['Vergleiche jede Aussage mit der Leitfrage der Phase. Passt die Arbeit zur Frage?', () => karten('Vier Aussagen prüfen', q.opts.map((k) => ({ k })), 1)],
      ['Diese drei Aussagen passen zum Phasenbild. Sie sind also nicht gesucht.', () => karten('Diese drei stimmen', rest.map((k) => ({ k, ok: true })), 1)],
      [`Falsch ist: <b>«${a}»</b> ${grund}`, () => (ph === 3 && wort === '4 Phasen' ? kette({ leit: false }) : kette({ zettel: wort, an: ph, mark: ph }))],
      [`Richtig heisst der Satz: «${richtig}»`, () => karten('Berichtigt', [{ k: a, ok: false }, { k: richtig, ok: true, mark: true }], 1)],
    ]);
  },

  km8: (p: { i: number }) => {
    const [q, bsp, fa, nicht] = PUNKT[p.i], a = B.PH_PUNKTE[p.i];
    return E([
      ['Lies die sechs bekannten Punkte rundherum. Welche wichtige Frage zum Produkt stellt noch niemand?', roh('km8', p)],
      ['Zu jedem Punkt gehört eine Frage. Hake ab, was im Bild schon steht.', punktFragen('Sieben Fragen an das Produkt', { ohne: p.i })],
      [`Übrig bleibt die Frage «${q}» Ein Beispiel vom Drehgelenk oder einem ähnlichen Produkt: ${bsp}.`, punktFragen('Diese Frage fehlt im Bild', { ohne: p.i, mark: p.i })],
      [`Beim Fragezeichen steht also <b>${a}</b>.`, hebe(() => B.pflichtenheft(), a)],
      [`${B.PH_PUNKTE[fa]} liegt nahe, steht aber schon im Bild. ${nicht}`, statt(a, q, B.PH_PUNKTE[fa], PUNKT[fa][0], 'Nicht verwechseln')],
    ]);
  },
  km9: (p) => {
    const t = angabe('km9', p), [i, wort, fa, nicht] = zu(ANG, t), a = B.PH_PUNKTE[i];
    return E([
      ['Suche das Wort oder die Einheit, die am meisten verrät: Franken, Wochen, Stück, Maschine?', () => karten('Diese Angabe einordnen', [{ k: t }], 1)],
      ['Halte die Angabe neben die sieben Fragen vom Pflichtenheft.', punktFragen('Sieben Fragen an das Produkt')],
      [`${wort} Das beantwortet die Frage «${PUNKT[i][0]}»`, punktFragen('Diese Frage passt', { mark: i })],
      [`Die Angabe gehört zum Punkt <b>${a}</b>.`, mitZeilen(hebe(() => B.pflichtenheft(), a), um2(t))],
      [`Warum nicht ${B.PH_PUNKTE[fa]}? ${nicht}`, statt(a, PUNKT[i][0], B.PH_PUNKTE[fa], PUNKT[fa][0])],
    ]);
  },
  km10: (p) => {
    const t = angabe('km10', p), [gut, schlecht, kurz, wort, probe] = zu(ZIEL, t), a = antwort('km10', p), muss = a.startsWith('Muss');
    return E([
      ['Mache die Probe: Was passiert, wenn die Lösung diese Forderung knapp verfehlt?', () => ziel(muss, kurz, gut, schlecht, { frage: true })],
      [`Achte auf die Wörter. Hier steht ${wort}. ${muss ? 'Das setzt eine harte Grenze.' : 'Das lässt Spielraum.'}`, () => karten('Signalwort', [{ k: t, t: wort, mark: true }], 1)],
      [probe, () => ziel(muss, kurz, gut, schlecht)],
      [`Darum ist es ein <b>${a}</b>. ${muss ? 'Wird es verletzt, scheidet die Lösung aus.' : 'Es hilft später beim Vergleichen, schliesst aber keine Lösung aus.'}`, () => karten('', [{ k: 'Mussziel (M)', t: 'Ohne geht es nicht.', mark: muss, ok: muss || undefined }, { k: 'Wunschziel (W)', t: 'Je besser, desto mehr Punkte.', mark: !muss, ok: !muss || undefined }])],
      [`«Rahmenbedingung (R)» ist keine dritte Klasse. TopDesign führt bei den Detailzielen nur die Spalten M und W. ${muss ? '«Spätestens», «höchstens» und «muss» gehören zu M.' : 'Auch «sollte mindestens 5 Jahre» ist im Buch W, trotz der Zahl.'}`, () => karten('Spalten im Buch', [{ k: 'M und W', ok: true, mark: true }, { k: 'R', ok: false }])],
    ]);
  },
  km11: (p: P11) => {
    const s = p.d.reduce((a, b) => a + b), r = TG - s, bild = plan11(p, 4), e = tagEnde(bild, TG, 4, s, C_V, `Tag ${s}`, true);
    const [a, b, c] = [p.d[0], p.d[0] + p.d[1], p.d[0] + p.d[1] + p.d[2]];
    return E([
      [gegGes(`Planen ${p.d[0]}, Konzipieren ${p.d[1]}, Entwerfen ${p.d[2]}, Ausarbeiten ${tage(p.d[3])}; Frist 3 Wochen zu 5 Arbeitstagen`, 'Ende vom Ausarbeiten, Reserve'), plan11(p, 0)],
      ['«Nacheinander» heisst: Ein Balken beginnt erst, wenn der vorige fertig ist. Darum darfst du die Tage zusammenzählen.', plan11(p, 2)],
      [`a) ${eq(`${p.d.join(' + ')} = ${v(String(s))}`)}. Das Ausarbeiten ist am Ende von Tag ${s} fertig.`, mitZeilen(e, [`${p.d.join(' + ')} = ${s}  →  Tag ${s}`], { resultat: true })],
      [`Die Frist in Arbeitstagen: ${eq(`3 · 5 = 15 Tage`)}. Samstag und Sonntag zählen nicht mit. Mit 7 Tagen pro Woche kämst du auf falsche 21 Tage.`, tagEnde(tagEnde(bild, TG, 4, s, C_V, '', true), TG, 4, TG, ROT, 'Frist', true)],
      [`b) Die Reserve ist die Lücke bis zur Frist: ${eq(`${TG} − ${s} = ${m(tage(r))}`)}`, mitZeilen(spanne(bild, TG, 3, s, TG, ''), [`Reserve = ${TG} − ${s} = ${tage(r)}`], { resultat: true })],
      [`Kontrolle: Zähle im Bild die Enden mit: ${a}, ${b}, ${c}, ${s}. Dazu ${tage(r)} Reserve gibt wieder ${s} + ${r} = ${TG}.`, mitZeilen(spanne(bild, TG, 3, s, TG, ''), [`${s} + ${r} = ${TG} Tage`])],
    ]);
  },
  km12: (p: { d: number[]; z: number; w: number }) => {
    const soll = p.d.slice(0, p.w + 1).reduce((a, b) => a + b), ist = soll + p.z, bild = roh('km12', p), name = PH[p.w], n = p.w + 1;
    const so = tagEnde(bild, 14, 3, soll, C_L, '', true), beide = tagEnde(so, 14, 3, ist, C_V);
    return E([
      [gegGes(`Zeitplan mit Sollzeit (blau) und Istzeit (orange), «${name}» ist eben fertig`, 'Verzug in Arbeitstagen, richtige Massnahme'), bild],
      [`Suche die Zeile «${name}». Der blaue Balken endet am Tag ${l(String(soll))}. Dann hätte die Phase fertig sein sollen.`, so],
      [`Der orange Balken endet am Tag ${v(String(ist))}. Dann war sie wirklich fertig.`, beide],
      [`a) Vergleiche die beiden Enden: ${eq(`${ist} − ${soll} = ${v(tage(p.z))}`)} Verzug.`, mitZeilen(beide, [`Ist-Ende − Soll-Ende = ${ist} − ${soll} = ${p.z}`], { resultat: true })],
      [`Kontrolle: Zähle die Länge. Geplant waren ${tage(p.d[p.w])}, gebraucht wurden ${p.d[p.w] + p.z}. Auch das gibt ${p.d[p.w] + p.z} − ${p.d[p.w]} = ${p.z}, denn der Start war pünktlich.`, mitZeilen(beide, [`${p.d[p.w] + p.z} − ${p.d[p.w]} = ${p.z}`])],
      [`b) Alles Folgende beginnt jetzt später. Der Plan stimmt nicht mehr. Darum: <b>Zeitplan anpassen</b>.`, () => { // neuer Plan ab hier
        let t = 1; return B.zeitplan(PH.map((q, i): B.Balken => { const D = p.d[i] + (i === p.w ? p.z : 0), r: B.Balken = { name: q, soll: [t, t + D - 1] }; t += D; return r; }), 16, { titel: 'angepasster Zeitplan' });
      }],
      [`Lässt du ihn unverändert, sind alle ${n === 2 ? 'folgenden' : 'späteren'} Termine falsch. Abbrechen wäre übertrieben: Für Verzögerungen plant man Reserve ein.`, statt('Zeitplan anpassen', 'Soll und Ist vergleichen, neue Termine setzen.', 'Zeitplan unverändert lassen', 'Alle späteren Termine wären falsch.')],
    ]);
  },
  km13: (p: { k: number[] }) => {
    const n = ['Material', 'Normteile', 'Fertigung', 'Montage'], t = n.map((q, i): [string, number] => [q, p.k[i]]), s = Math.round(p.k.reduce((a, b) => a + b) * 100) / 100, ok = s <= 5, d = Math.abs(5 - s), halb = p.k[0] + p.k[1];
    const z = chf, voll = `K = CHF ${z(s)}`;
    return E([
      [gegGes(t.map(([q, k]) => `${q} CHF ${z(k)}`).join(', ') + '. Grenze: höchstens CHF 5.–', 'Herstellkosten pro Stück, Urteil zum Mussziel'), () => kostenBalken(t, 5, { bis: 0 })],
      ['Alle vier Posten fallen bei jedem Stück an. Setze sie wie Balken hintereinander. So siehst du die Summe wachsen.', () => kostenBalken(t, 5, { bis: 2 })],
      [`Erst die zwei gekauften Posten: ${eq(`${z(p.k[0])} + ${z(p.k[1])} = ${z(halb)}`)}. Dann die eigene Arbeit: ${eq(`${z(p.k[2])} + ${z(p.k[3])} = ${z(p.k[2] + p.k[3])}`)}.`, mitZeilen(() => kostenBalken(t, 5), [`${z(halb)} + ${z(p.k[2] + p.k[3])} = ${z(s)}`])],
      [`a) Herstellkosten: ${eq(`${z(halb)} + ${z(p.k[2] + p.k[3])} = ${v(`CHF ${z(s)}`)}`)}`, () => kostenBalken(t, 5, { summe: voll })],
      [`b) «Darf nicht übersteigen» ist eine harte Grenze. ${z(s)} ist ${ok ? 'nicht grösser als' : 'grösser als'} 5,00. Das Mussziel ist also: <b>${antwort('km13', p, 1)}</b>.`, () => kostenBalken(t, 5, { summe: voll, zeigGrenze: true })],
      [`Kontrolle rückwärts ab der Grenze: ${ok ? `Bis CHF 5.– bleiben noch CHF ${chf(d)}.` : `Es sind CHF ${chf(d)} zu viel. So viel müsste man pro Stück einsparen.`} ${ok ? `${z(s)} + ${z(d)} = 5,00.` : `${z(s)} − ${z(d)} = 5,00.`}`, mitZeilen(() => kostenBalken(t, 5, { zeigGrenze: true }), [ok ? `5,00 − ${z(s)} = ${z(d)} Luft` : `${z(s)} − 5,00 = ${z(d)} zu viel`])],
      ['«Nur als Wunschziel erfüllt» gibt es nicht. Ein Mussziel ist erfüllt oder verletzt, dazwischen liegt nichts.', () => ziel(true, 'Herstellkosten höchstens CHF 5.–', 'bis CHF 5.–', 'über CHF 5.–')],
    ]);
  },
  km14: (p: { h: number; w: number; s: number; n: number }) => {
    const t = p.w * p.h, Kt = t * p.s, st = Kt / p.n, N = fmt(p.n, 0), k = [{ n: 'Stunden', w: `${t} h` }, { n: 'Entwicklung', w: `CHF ${fmt(Kt, 0)}` }, { n: 'pro Stück', w: `CHF ${chf(st)}` }], z = [`· ${p.s}`, `: n`];
    return E([
      [gegGes(`${p.w} Wochen zu ${p.h} h, Stundensatz CHF ${p.s}.–, ${N} Stück im ersten Jahr`, 'Entwicklungskosten, Anteil pro Stück'), () => rechenweg(k, z, 0)],
      ['Der Weg geht über drei Stationen: Stunden, dann Franken für alles, dann Franken pro Stück. Entwickelt wird nur einmal, egal wie viele Stücke entstehen.', () => karten('Einmal bezahlt, auf alle verteilt', [{ k: 'Entwicklung', t: 'fällt nur einmal an' }, { k: `${N} Stück`, t: 'tragen die Kosten gemeinsam' }])],
      [`Zuerst die Stunden: ${eq(`${p.w} · ${p.h} h = ${t} h`)}`, () => rechenweg(k, z, 1)],
      [`a) Jede Stunde kostet CHF ${p.s}.–: ${eq(`${t} h · ${p.s} CHF/h = ${v(`CHF ${fmt(Kt, 0)}`)}`)}. Die Stunden kürzen sich weg.`, () => rechenweg(k, z, 2)],
      [`b) Verteile den Betrag auf alle Stücke: ${eq(`${fmt(Kt, 0)} : ${N} = ${v(`CHF ${chf(st)}`)}`)} pro Stück.`, () => rechenweg(k, z, 3)],
      [`Kontrolle durch Schätzen: Bei 10'000 Stück rückt das Komma um vier Stellen: CHF ${chf(Kt / 10000)}. ${p.n < 10000 ? 'Hier sind es weniger Stücke, also muss jedes mehr tragen.' : p.n > 10000 ? 'Hier sind es mehr Stücke, also trägt jedes weniger.' : 'Genau diese Stückzahl ist gegeben, das passt.'}`, mitZeilen(() => rechenweg(k, z, 3), [`${fmt(Kt, 0)} : 10'000 = ${chf(Kt / 10000)}`])],
      ['Merke: Mehr Stücke bedeuten weniger Entwicklungskosten pro Stück. Darum steht die Stückzahl im Pflichtenheft beim Punkt Markt.', () => karten('Entwicklungskosten pro Stück', [5000, 8000, 10000, 12000].map((n) => ({ k: `${fmt(n, 0)} Stück`, t: `CHF ${chf(Kt / n)} pro Stück`, mark: n === p.n })))],
    ]);
  },
  km15: (p) => {
    const t = angabe('km15', p), [wort, fa, nicht] = zu(KOST, t), a = antwort('km15', p), i = FAKTOR.findIndex(([q]) => q === a);
    return E([
      ['Frage dich: Wofür geht das Geld weg? Für einen Menschen, einen Raum, eine Einrichtung oder ein Teil?', () => karten('Diesen Posten einordnen', [{ k: t }], 1)],
      ['Diese fünf Faktoren stehen zur Wahl. Jeder bezahlt etwas anderes.', () => karten('Faktoren im Kostenplan', FAKTOR.map(([k, q]) => ({ k, t: q })))],
      [wort, () => karten('Wofür geht das Geld weg?', [{ k: t, t: FAKTOR[i][1], mark: true }], 1)],
      [`Der Posten gehört zum Faktor <b>${a}</b>.`, () => karten('Faktoren im Kostenplan', FAKTOR.map(([k, q], j) => ({ k, t: q, mark: j === i })))],
      [`Warum nicht ${fa}? ${nicht}`, statt(a, FAKTOR[i][1], fa, FAKTOR.find(([q]) => q === fa)![1])],
    ]);
  },
};
