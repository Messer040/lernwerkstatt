// Karteikarten Zeichnungstechnik als Prüfungsfragen (18.12.2026, Wunsch Elias: «muss immer vorzeigbar sein»).
// Für die alten Zeichnungskapitel, die nur «Wort → ein Satz» aus faecher/begriffe.ts hatten.
// Vorderseite = Frage (verrät das Wort nicht), Antwort = Fachwort. Rückseite: Erklärung, Beispiel, Merksatz, Falle, Bild.
// Begriffe nach dem Normen-Auszug (NA, SNV/Swissmem 2018), Seiten = gedruckte Seite. Eigene Worte, keine Buchtexte.
// Gleicher Aufbau wie faecher/maschinen/karteikarten.ts. Schlüssel = Kapitel-ID. Kapitel mit guten Fragen im index.ts haben dort ihre Begriffe.
import type { Begriff } from '../../core/types';
import { begrenzungen, bemassungsart, besondereMasse, hilfsmass } from './bemassung/bilder';
import { esEi, felder, isoAngabe, passungssysteme } from './passungen/bilder';
import { winkelgetriebe, welle } from './zusammenstellung/bilder';
import { rwdrSymbol, sicherungsring } from './zusammenstellung/normteile';

type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });

// Toleranzintervalle in µm für ⌀ über 18 bis 30 mm (wie im Kapitel Passungen)
const H7 = { n: 'H7', lo: 0, hi: 21, art: 'B' as const };

export const BEGRIFFE_ZEICHNUNG: Record<string, Begriff[]> = {
  bemassung: [
    q('Welche Masse bestimmen die Teile, die für die Funktion in der Baugruppe wichtig sind? Sie müssen immer eingetragen und direkt toleriert werden.', 'Funktionsmass (F)',
      'Es legt Form, Grösse oder Lage einer Partie fest, die für die Funktion wesentlich ist, z. B. Lagersitz, Passlänge, Lochabstand zum Gegenstück. Die übrigen Masse heissen Nichtfunktionsmasse (NF), sie gelten mit Allgemeintoleranz (NA S. 56).',
      { merk: 'Reihenfolge beim Bemassen: Funktion – Herstellung – Prüfung.', falle: 'Ein Funktionsmass nie aus anderen Massen ausrechnen lassen. Sonst addieren sich deren Toleranzen.', bsp: 'Breite eines Lagersitzes 16 +0,1/0 direkt ab der Schulter bemassen.' }),
    q('Ein Mass dient nur zur Information und erspart Rechenarbeit. Es steht in runden Klammern. Wie heisst es?', 'Hilfsmass',
      'Es ergänzt Funktions- und Nichtfunktionsmasse, z. B. als Gesamtlänge einer Kette. Es unterliegt keinen Toleranzvorschriften (NA S. 56).',
      { merk: 'Runde Klammern ( ) = Hilfsmass, nie toleriert.', falle: 'Ein Hilfsmass bekommt nie eine Toleranz. Gemessen und geprüft wird an den anderen Massen.', bild: () => hilfsmass(30, 50) }),
    q('Bei welcher Bemassungsart stehen die Masse einzeln hintereinander in einer Reihe, sodass sich die Abmasse summieren?', 'Kettenbemassung',
      'Jedes Mass beginnt dort, wo das vorige aufhört. Im Normen-Auszug heisst sie auch «Reihenmasse» (NA S. 65).',
      { merk: 'Nur nehmen, wenn das Summieren der Abmasse die Funktion nicht stört.', falle: 'Geschlossene Masskette: Sind alle Einzelmasse und das Gesamtmass eingetragen, ist ein Mass doppelt bestimmt. Eines weglassen oder als Hilfsmass in Klammern setzen.', bild: () => bemassungsart('reihe', [20, 55, 90]) }),
    q('Alle Masse einer Richtung gehen von derselben Kante aus, jedes mit eigener Masslinie. Wie heisst diese Bemassungsart?', 'Parallelbemassung',
      'Die Masslinien liegen parallel übereinander. Sie passt, wenn die Masse eine gemeinsame Ausgangsbasis haben, z. B. eine Bezugskante, von der aus gefertigt und geprüft wird (NA S. 65).',
      { merk: 'Fehler summieren sich nicht: Jedes Mass hängt nur an der Bezugskante.', bsp: 'Klausur Bemassung: Platte mit Parallelbemassung, Massbezugskanten einfärben.', bild: () => bemassungsart('parallel', [20, 55, 90]) }),
    q('Welche vereinfachte Parallelbemassung hat nur eine Masslinie mit Ursprungskreis, die Masszahlen stehen bei den Masspfeilen?', 'Laufende Bemassung',
      'Der gemeinsame Ursprung ist ein kleiner Kreis (⌀ 0,8 · h). Die Masszahlen stehen in Linie mit den Masshilfslinien. Gut bei wenig Platz (NA S. 65).',
      { merk: 'Normen-Auszug: «laufende Bemassung (Stufenbemassung)».', falle: 'Das Tabellenbuch nennt sie «steigende Bemassung». Gemeint ist dasselbe.', bild: () => bemassungsart('steigend', [20, 55, 90]) }),
    q('Bei welcher Bemassung stehen die Lagen der Punkte als X- und Y-Werte ab einem Ursprung, oft in einer Tabelle, ganz ohne Masslinien?', 'Koordinatenbemassung',
      'Die Werte stehen neben jedem Punkt oder in einer Tabelle mit Positionsnummern. Der Ursprung kann an einer Ecke oder ausserhalb des Teils liegen (NA S. 66–67).',
      { merk: 'Typisch für CNC-Bohrbilder: Tabelle mit Pos., X, Y (und ⌀).', falle: 'Hier gibt es weder Masslinien noch Masshilfslinien.', bild: () => bemassungsart('koord', [20, 55, 90]) }),
    q('Wie heissen Masspfeil, Schrägstrich und Punkt zusammen, also die Enden einer Masslinie?', 'Masslinienbegrenzung',
      'Normal ist der Masspfeil: Länge = Schrifthöhe h, Winkel 30°. Bei Platzmangel ein Schrägstrich (Länge h) oder ein Punkt (⌀ 0,5 · h) (NA S. 59).',
      { merk: 'Masshilfslinien gehen etwa 8 × Linienbreite über die Masslinie hinaus (NA S. 58).', falle: 'Mittel- und Umrisslinien dürfen Masshilfslinien sein, aber nie Masslinien.', bild: () => begrenzungen() }),
    q('Ein Element ist nach einer Änderung nicht mehr massstäblich gezeichnet. Wie kennzeichnet man sein Mass?', 'Unterstrichene Masszahl',
      'Die Masszahl wird unterstrichen, wenn das Element nicht unterbrochen dargestellt ist (NA S. 62). So weiss der Leser: Nicht am Bild abmessen.',
      { merk: '( ) Hilfsmass · [ ] Rohmass · Rechteck theoretisch genaues Mass · Strich darunter nicht massstäblich.', bild: () => besondereMasse(['roh', 'hilf', 'ted', 'pruef', 'unter']) }),
  ],

  passungen: [
    q('Wie heisst die Differenz zwischen Höchstmass und Nennmass? Bei der Bohrung schreibt man ES, bei der Welle es.', 'Oberes Grenzabmass',
      'Das untere Grenzabmass (EI, ei) ist die Differenz zwischen Mindestmass und Nennmass. Grossbuchstaben = Bohrung, Kleinbuchstaben = Welle (NA S. 97).',
      { merk: 'Das obere Abmass steht in der Zeichnung immer oben, das untere unten. Auch 0 wird angeschrieben.', bsp: '⌀30 +0,021/0: ES = +0,021 mm, EI = 0.', bild: () => esEi(['ES', 'EI', 'es', 'ei']) }),
    q('Welches Abmass legt die Lage des Toleranzintervalls zur Nulllinie fest? Es ist das Abmass, das dem Nennmass am nächsten liegt.', 'Grundabmass',
      'Im ISO-System steht dafür der Buchstabe: H = Grundabmass 0 unten, h = Grundabmass 0 oben (NA S. 97).',
      { merk: 'Buchstabe = Lage, Zahl = Grösse des Intervalls.', bsp: 'g6: Grundabmass es = −7 µm (⌀ über 18 bis 30 mm).', bild: () => felder([H7, { n: 'g6', lo: -20, hi: -7, art: 'W' }], { titel: 'Lage zur Nulllinie' }) }),
    q('Wie heisst die Differenz zwischen Höchstmass und Mindestmass? Sie hat nie ein Vorzeichen.', 'Toleranz',
      'Sie ist auch die Differenz zwischen oberem und unterem Grenzabmass: T = ES − EI bzw. es − ei. Ein Absolutwert ohne Vorzeichen (NA S. 97).',
      { bsp: '⌀30 −0,007/−0,020 → T = −0,007 − (−0,020) = 0,013 mm.', falle: 'Nicht ES + EI rechnen und nie eine negative Toleranz angeben.' }),
    q('Wie heisst die Angabe aus Buchstabe (Grundabmass) und Zahl (Grundtoleranzgrad), z. B. H7 oder g6?', 'Toleranzklasse',
      'Der Buchstabe sagt, wo das Toleranzintervall liegt. Die Zahl ist der Grundtoleranzgrad IT: Je grösser die Zahl, desto grösser die Toleranz (NA S. 97).',
      { merk: 'Im Bild: 1 Nennmass, 2 Grundabmass (Lage), 3 Grundtoleranzgrad. Grossbuchstabe = Bohrung, Kleinbuchstabe = Welle.', falle: 'Die Zahl ist kein Mass in µm. Die Abmasse stehen in der Tabelle und hängen vom Nennmass ab.', bild: () => isoAngabe(30, 'H', 7) }),
    q('Bei welcher Passung ist das Mindestmass der Bohrung immer grösser oder gleich dem Höchstmass der Welle?', 'Spielpassung',
      'Das Toleranzintervall der Bohrung liegt ganz über dem der Welle. Beim Fügen entsteht immer Spiel (NA S. 98).',
      { bsp: 'H7/g6: Gleitlager, Zahnrad, das auf der Welle verschoben wird.', merk: 'Mindestspiel = Mindestmass Bohrung − Höchstmass Welle.', bild: () => felder([H7, { n: 'g6', lo: -20, hi: -7, art: 'W' }], { titel: 'H7/g6 bei ⌀30' }) }),
    q('Bei welcher Passung überdecken sich die Toleranzintervalle von Bohrung und Welle, sodass je nach Istmass Spiel oder Übermass entsteht?', 'Übergangspassung',
      'Erst die Istmasse der beiden Teile entscheiden. Es gibt ein Höchstspiel und ein Höchstübermass (NA S. 98).',
      { bsp: 'H7/k6: Wälzlager auf der Welle, Zahnrad mit Passfeder.', bild: () => felder([H7, { n: 'k6', lo: 2, hi: 15, art: 'W' }], { titel: 'H7/k6 bei ⌀30' }) }),
    q('Bei welcher Passung ist das Höchstmass der Bohrung kleiner oder gleich dem Mindestmass der Welle?', 'Übermasspassung',
      'Die Welle ist immer grösser als die Bohrung. Fügen mit Presse, durch Erwärmen der Nabe oder Kühlen der Welle (NA S. 99).',
      { merk: 'Der Normen-Auszug nennt sie in Klammern auch «Presspassung».', bsp: 'H7/r6: Zahnkranz auf Radkörper, Lagerbüchse im Gehäuse.', bild: () => felder([H7, { n: 'r6', lo: 28, hi: 41, art: 'W' }], { titel: 'H7/r6 bei ⌀30' }) }),
    q('In welchem Passungssystem haben alle Bohrungen das Grundabmass H, und die verschiedenen Passungen entstehen nur über die Wellen?', 'Einheitsbohrung',
      'Das Mindestmass der Bohrung ist gleich dem Nennmass. Die Wellen a … zc geben Spiel oder Übermass (NA S. 102). Gegenstück: Einheitswelle mit h.',
      { merk: 'Einheitsbohrung H, Einheitswelle h.', falle: 'Nicht verwechseln: Bei der Einheitswelle ist das Höchstmass der Welle gleich dem Nennmass.', bild: () => passungssysteme(['bohrung', 'welle'], true) }),
  ],

  zusammen: [
    q('Welche Nummer an einer Hinweislinie verweist von einem Teil der Zusammenstellung auf seine Zeile in der Stückliste?', 'Positionsnummer',
      'Sie steht gross und gut lesbar am Ende einer Hinweislinie. Die Hinweislinie endet im Teil mit einem Punkt.',
      { merk: 'Gleiche Teile bekommen dieselbe Nummer. In der Stückliste steht die Menge.', bild: () => winkelgetriebe() }),
    q('Wie nennt man Wellen, Schrauben, Stifte und Passfedern, die man auch in einem Längsschnitt ohne Schnittfläche zeichnet?', 'Ungeschnittene Teile',
      'Wellen, Bolzen, Schrauben, Stifte, Passfedern, Rippen, Kugeln und Rollen bleiben im Längsschnitt ungeschnitten. Ein Schnitt zeigt dort nichts Neues (NA S. 51).',
      { falle: 'Nicht die Welle schraffieren, nur weil die Schnittebene durch sie geht.', bild: () => winkelgetriebe(['welle', 'passfeder', 'schraube']) }),
    q('Welche schmalen Volllinien, meist unter 45°, zeigen im Schnitt die Schnittfläche? Bei zwei aneinanderliegenden Teilen ändern sie Richtung oder Abstand.', 'Schraffur',
      'Einzelne Schnittflächen desselben Teils werden gleich schraffiert. Angrenzende Teile bekommen eine andere Richtung oder einen anderen Abstand (NA S. 53).',
      { merk: 'Ein Teil = eine Schraffur. Nachbarteil = andere Richtung oder anderer Abstand.', bild: () => winkelgetriebe(['gehaeuse', 'kegelrad']) }),
    q('Welches Element führt die Welle drehbar im Gehäuse und nimmt die radialen und axialen Kräfte auf?', 'Wälzlager',
      'Kugeln oder Rollen laufen zwischen Innenring und Aussenring. Kegelrollenlager nehmen auch grosse Axialkräfte auf, z. B. am Kegelrad.',
      { falle: 'Ein Zylinderrollenlager nimmt keine Axialkraft auf.', bild: () => winkelgetriebe(['lager']) }),
    q('Welches Normteil im Deckel hält das Öl im Gehäuse und den Schmutz draussen, mit einer Dichtlippe auf der Welle?', 'Radial-Wellendichtring',
      'Abkürzung RWDR. Bezeichnung z. B. DIN 3760-A 30×47×7-NBR: Wellen-⌀ × Aussen-⌀ × Breite, Werkstoff.',
      { merk: 'Vereinfacht: Rechteck mit Diagonalkreuz, der Pfeil zeigt die Dichtrichtung.', bild: () => rwdrSymbol(true) }),
    q('Welcher dünne Ring in einer Nut hält ein Lager oder ein Rad axial fest?', 'Sicherungsring',
      'Für Wellen DIN 471, für Bohrungen DIN 472. Bezeichnung: Durchmesser × Dicke, z. B. DIN 471-25×1,2.',
      { falle: 'Er hält nur axial. Das Drehmoment überträgt er nicht, das macht z. B. die Passfeder.', bild: () => sicherungsring('welle') }),
    q('Wie heisst die Rille am Wellenabsatz, in der das Werkzeug ausläuft, damit das Lager plan an der Schulter anliegt?', 'Freistich',
      'Er ist genormt und wird vereinfacht dargestellt und bemasst. Beim Gewinde heisst er Gewindefreistich (NA S. 148).',
      { bsp: 'Klausur Bemassung: Drehteil mit Gewinde und Gewindefreistich nach Norm.', bild: () => welle(['freistich', 'absatz']) }),
  ],
};
