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
import { hierarchie, massmerkmale } from './gps-grundsaetze/bilder';
import { welleSpez } from './gps-grundsaetze/bilder14405';
import { nurRahmen } from './bezuege/bilder';
import { z } from '../../core/gps';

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

  gps: [
    q('Auf einer Zeichnung wird ein Teil des ISO-GPS-Systems verwendet, z. B. ein Toleranzindikator. Welcher Grundsatz sagt, dass damit das ganze GPS-System gilt?', 'Grundsatz des Aufrufens',
      'Sobald ein Teilbereich aufgerufen ist, gilt das gesamte ISO-GPS-System, wenn nichts anderes vermerkt ist (NA S. 33).',
      { merk: 'Der Hinweis «Tolerierung ISO 8015» beim Schriftfeld ist möglich, aber nicht zwingend.' }),
    q('In welche drei Stufen teilt man die GPS-Normen ein: Grundregeln, Regeln für die Zeichnungseintragung, Normen für bestimmte Verfahren und Maschinenelemente?', 'GPS-Normenhierarchie',
      'Fundamentale Normen (Grundregeln) → allgemeine Normen (Zeichnungseintragung, Prüfverfahren) → komplementäre Normen (Fertigungsverfahren, Maschinenelemente) (NA S. 34).',
      { bsp: 'Fundamental: ISO 8015. Allgemein: ISO 1101 (geometrische Tolerierung). Komplementär: ISO 8062-3 (Gussteile).', merk: 'Regeln von oben gelten unten mit, wenn unten nichts anderes steht.', bild: () => hierarchie() }),
    q('Welcher Grundsatz sagt: Verlangt ist nur, was auf der Zeichnung steht?', 'Grundsatz der bestimmenden Zeichnung',
      'Die Zeichnung ist bestimmend. «Zeichnung» meint dabei alle Dokumente, die das Werkstück festlegen (NA S. 33, 35).',
      { falle: 'Was nicht spezifiziert ist, darf der Prüfer nicht nachträglich verlangen.' }),
    q('Welcher Grundsatz sagt, dass Mass, Form, Richtung und Ort jedes für sich allein erfüllt werden müssen?', 'Grundsatz der Unabhängigkeit',
      'Standardmässig ist jede GPS-Anforderung unabhängig von den anderen zu erfüllen (NA S. 35). Eine Masstoleranz begrenzt also die Form nicht.',
      { falle: 'Eine Welle ⌀20 ±0,1 darf krumm sein, solange jedes Zweipunktmass stimmt. Abhängigkeit nur mit einer Angabe wie Ⓔ.', bild: () => welleSpez(['⌀20 ±0,1']) }),
    q('Welcher Grundsatz legt fest, dass alle GPS-Angaben bei 20 °C und an einem sauberen Werkstück gelten?', 'Grundsatz der Referenzbedingungen',
      'Die Referenztemperatur 20 °C steht in ISO 1. Andere Bedingungen, z. B. Feuchtigkeit, müssen auf der Zeichnung stehen (NA S. 35).',
      { bsp: 'Ein Stahlteil, das warm aus der Maschine kommt, misst man erst nach dem Abkühlen.' }),
    q('Welcher Grundsatz sagt: Das Werkstück gilt als unendlich steif, die Angaben gelten im freien Zustand, auch ohne Schwerkraft?', 'Grundsatz des starren Werkstücks',
      'Äussere Kräfte, auch das Eigengewicht, verformen das Teil nach dieser Annahme nicht (NA S. 35).',
      { falle: 'Dünne, biegsame Teile (Bleche, Kunststoff) brauchen eine Einspannbedingung auf der Zeichnung.' }),
    q('Welcher Grundsatz sagt, dass eine Spezifikation unabhängig vom Messverfahren und vom Messgerät festgelegt wird?', 'Grundsatz der Dualität',
      'Die Spezifikation sagt, was verlangt ist. Die Verifikation (Prüfung) sagt, wie man es misst. Beides wird getrennt betrachtet (NA S. 36).',
      { merk: 'Spezifikation = was. Verifikation = wie prüfen.' }),
    q('Welches örtliche Grössenmass zwischen zwei gegenüberliegenden Punkten gilt, wenn hinter dem Mass kein Modifikator steht?', 'Zweipunktgrössenmass (LP)',
      'Es ist die Standardfestlegung für lineare Grössenmasse (NA S. 69, 72). Gemessen z. B. mit Messschieber oder Bügelmessschraube.',
      { falle: 'Es kontrolliert die Form nicht: Eine gebogene oder unrunde Welle kann überall das richtige Zweipunktmass haben.', bild: () => massmerkmale() }),
  ],

  gps2: [
    q('Welche Angabe hinter dem Mass verlangt zweierlei: alle örtlichen Masse innerhalb der Grenzmasse, und das Teil passt in eine ideale Lehre mit dem Maximum-Material-Mass?', 'Hüllbedingung Ⓔ',
      'Die Form wird durch eine ideale Hülle begrenzt, die nicht durchbrochen werden darf. Gilt für Innen- und Aussenmasse (NA S. 72).',
      { merk: 'Früher galt sie automatisch (Taylor-Prinzip). Heute nur, wenn Ⓔ hinter dem Mass steht (NA S. 95).', falle: 'Bei Winkelgrössenmassen gibt es keine Hüllbedingung.', bild: () => welleSpez(['⌀20 h7', '(E)']) }),
    q('Wie heissen Grössenmasse wie SX, SN oder SA, die aus vielen örtlichen Messwerten einen einzigen Wert machen?', 'Rangordnungsgrössenmass',
      'SX grösster, SN kleinster, SA Mittelwert, SM Median, SD Mittel aus grösstem und kleinstem, SR Spanne. Sie ergänzen örtliche, globale oder berechnete Grössenmasse (NA S. 69).',
      { bsp: 'Messwerte 20,02 / 19,98 / 20,00 mm → SX = 20,02, SN = 19,98, SA = 20,00.', falle: 'Nie allein verwenden, nur als Ergänzung.' }),
    q('Welches Merkmal ist die Differenz zwischen dem grössten und dem kleinsten gemessenen Grössenmass?', 'Spanne SR',
      'SR = SX − SN. Damit begrenzt man z. B., wie stark ein Durchmesser über die Länge schwanken darf.',
      { bsp: 'SX = 20,02 mm, SN = 19,98 mm → SR = 0,04 mm.', falle: 'Nicht mit SD verwechseln: SD = (SX + SN) : 2 ist ein Mittelwert.' }),
    q('Welcher Zusatz sagt: Die Bedingung gilt in jedem beliebigen Querschnitt einzeln?', 'ACS',
      'ACS = any cross section, beliebiger Querschnitt. ALS = beliebiger Längsschnitt, SCS = bestimmter Querschnitt.',
      { merk: 'C = cross (quer), L = longitudinal (längs).', bild: () => welleSpez(['⌀20 ±0,05', '(GN)', 'ACS']) }),
    q('Welches globale Grössenmass ist der Durchmesser eines Ausgleichszylinders nach der Methode der kleinsten Abweichungsquadrate (Gauss)?', 'GG',
      'Es ergibt einen gemittelten Durchmesser über alle Messpunkte (NA S. 72). Typisch mit dem Koordinatenmessgerät.',
      { falle: 'GG kontrolliert die Form des Zylinders nicht.' }),
    q('Welches Kriterium nimmt bei einer Bohrung den grössten idealen Zylinder, der gerade noch hineinpasst (Pferchzylinder)?', 'GX',
      'GX = grösstes einbeschriebenes Geometrieelement. Gegenstück GN = kleinstes umschriebenes Element (Hüllzylinder), typisch für eine Welle (NA S. 69).',
      { merk: 'Bohrung: Was passt hinein? → GX. Welle: Worüber passt sie? → GN.' }),
    q('Welche Bedingung erlaubt eine grössere geometrische Toleranz, wenn das Teil weniger Material hat als beim Maximum-Material-Mass?', 'Maximum-Material-Bedingung Ⓜ',
      'Das Symbol Ⓜ steht direkt hinter dem Toleranzwert. Weicht das Istmass vom Maximum-Material-Mass ab, darf die Lage um diesen Betrag mehr abweichen. Die Paarung bleibt sicher (NA S. 130).',
      { merk: 'Bohrung: MMVS = MMS − t. Welle: MMVS = MMS + t.', bsp: 'Durchgangsbohrungen für Schrauben: Grössere Bohrung = mehr Lagefehler erlaubt.', bild: () => nurRahmen([z('position', '0,1', ['A'], { zone: '⌀', mod: ['M'] })], 'Position mit Ⓜ') }),
  ],
};
