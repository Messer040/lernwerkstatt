// Wissensspeicher Maschinentechnik. Eigene Worte, nie Buchtext wörtlich.
// Quelle Schaltgetriebe: Buchseite mit Bildern von Elias, 02.12.2026 (unterlagen/bilder/2026-12-02-schaltgetriebe/).
// Quelle Wellgetriebe: Schnittbild von Elias, 02.12.2026 (Original im privaten Repo, unterlagen/bilder/2026-12-02-wellgetriebe/).
import type { Wissen } from '../../core/types';
import { WISSEN_PRESSVERBAND } from './pressverband/wissen';
import { WISSEN as W_K } from './kupplungen/extra';
import { WISSEN as W_F } from './federn/extra';
import { WISSEN as W_DA } from './daempfung/extra';
import { WISSEN as W_DI } from './dichtungen/extra';
import { WISSEN as W_MW } from './getriebearten/mw/extra';
import { WISSEN as W_RK } from './riemen-ketten/extra';
import { WISSEN as W_ML } from './mw-lager/extra';
import { WISSEN as W_ZM } from './zahnrad/mw/extra';

const D = '2026-12-02';
const BILD = 'Schnittbild Wellgetriebe von Elias, 02.12.2026';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: BILD, datum: D, kapitel: 'getriebe', ...extra,
});

const SCHALT_Q = 'Buchseite Schieberad- und Kupplungs-Getriebe von Elias, 02.12.2026';
const s = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen =>
  w(id, thema, art, titel, text, { quelle: SCHALT_Q, ...extra });

const FK_Q = 'Fachkunde-Seiten zu Getrieben von Elias, 10.12.2026';
const f = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen =>
  w(id, thema, art, titel, text, { quelle: FK_Q, datum: '2026-12-10', ...extra });

const UNT_Q = 'Unterricht Maschinentechnik 02.12.2026 (Abschrift einer Aufnahme) via Elias';
const u = (id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Übersetzung und Getriebe', art, titel, text, quelle: UNT_Q, datum: D, kapitel: 'uebersetzung', ...extra,
});

export const WISSEN: Wissen[] = [
  w('mt-well-teile', 'Wellgetriebe (Harmonic Drive)', 'bild', 'Teile im Schnitt',
    '1 Antriebswelle, 2 Wellengenerator (elliptische Scheibe mit dünnem, verformbarem Kugellager), 3 Flexspline (dünnwandiger, elastischer Topf mit Aussenverzahnung), 4 Circular Spline (starrer Ring mit Innenverzahnung, fest im Gehäuse), 5 Abtriebswelle (am Boden des Flexspline), 6 Gehäuse.'),
  w('mt-well-prinzip', 'Wellgetriebe (Harmonic Drive)', 'merksatz', 'So funktioniert es',
    'Der Wellengenerator drückt den Flexspline zu einer Ellipse. Nur an den zwei Enden der langen Achse greifen die Zähne in den Circular Spline. Dreht der Wellengenerator, wandern die Eingriffe mit wie eine Welle. Der Flexspline hat 2 Zähne weniger als der Ring. Pro Umdrehung des Wellengenerators bleibt er darum um 2 Zähne zurück und dreht langsam in die Gegenrichtung.'),
  w('mt-well-formel', 'Wellgetriebe (Harmonic Drive)', 'formel', 'Übersetzung',
    'Circular Spline fest, Wellengenerator treibt, Flexspline treibt ab. Beispiel: z_FS = 100, z_CS = 102 ergibt i = 50.',
    { formel: 'i = z_FS : (z_CS − z_FS)' }),
  w('mt-well-einsatz', 'Wellgetriebe (Harmonic Drive)', 'merksatz', 'Vorteile und Einsatz',
    'Sehr grosse Übersetzung in einer Stufe (je nach Bauart etwa 30 bis 320), praktisch spielfrei, kompakt und leicht. Antrieb und Abtrieb liegen auf einer Achse. Einsatz: Industrieroboter, Drehtische, Raumfahrt. Nachteil: teures Spezialteil, Wirkungsgrad tiefer als bei Stirnrädern.'),
  s('mt-schalt-was', 'Schaltbare Getriebe', 'merksatz', 'Was ist ein schaltbares Getriebe?',
    'In einem Gehäuse sind mehrere Rädergetriebe zusammengebaut. Man wählt eine Stufe und bekommt so eine andere Drehzahl, ein anderes Drehmoment oder eine andere Drehrichtung.'),
  s('mt-schalt-schieberad', 'Schaltbare Getriebe', 'bild', 'Schieberad-Getriebe',
    'Ein Räderblock (z1, z3, z5) sitzt verschiebbar auf einer Keilwelle. Eine Schaltgabel schiebt ihn axial, bis das gewünschte Paar mit dem festen Gegenrad (z2, z4, z6) greift. Es greift immer nur ein Paar. Die Räder sind geradverzahnt, sonst würde die Axialkraft den Block verschieben. Verschieben von Hand, hydraulisch, pneumatisch oder elektrisch. Schalten nur im Stillstand oder bei sehr kleiner Drehzahl.'),
  s('mt-schalt-kupplung', 'Schaltbare Getriebe', 'bild', 'Kupplungs-Getriebe',
    'Alle Zahnräder sind immer im Eingriff. Die Räder z1, z3, z5 drehen lose auf der Antriebswelle (Losräder). Eine elektrisch oder mechanisch betätigte Kupplung (K1, K2, K3) verbindet genau ein Losrad mit der Welle. Nur dieses Paar überträgt das Drehmoment, die anderen laufen leer mit. Ob man im Lauf schalten kann, hängt von der Kupplung ab (siehe «Im Lauf schalten?»).'),
  f('mt-schalt-lauf', 'Schaltbare Getriebe', 'merksatz', 'Im Lauf schalten?',
    'Reibschlüssige Kupplungen (z. B. Lamellenkupplungen) rutschen beim Schalten kurz und gleichen die Drehzahlen an. Damit schaltet man auch unter Last. Zahnkupplungen sind formschlüssig: nur im Stillstand schalten, gleich wie Schieberäder. Autogetriebe haben Zahnkupplungen mit Sperrsynchronisierung. Sie bringt Rad und Schaltmuffe zuerst auf gleiche Drehzahl, vorher lässt sich der Gang nicht einlegen. Darum geht es dort auch während der Fahrt.'),
  f('mt-stufenlos-was', 'Stufenlose Getriebe', 'merksatz', 'So wird stufenlos verstellt',
    'Die Antriebsdrehzahl bleibt gleich. Verstellt wird der wirksame Durchmesser, also die Stelle, wo Riemen oder Reibring auf der kegeligen Scheibe laufen. So ist jede Drehzahl zwischen kleinster und grösster einstellbar. Beispiel: n_1 = 1450 /min, d_1 = 80 mm, d_2 = 200 mm gibt n_2 = 580 /min.',
    { formel: 'n_2 = n_1 · d_1 : d_2;  i = d_2 : d_1' }),
  f('mt-stufenlos-reibrad', 'Stufenlose Getriebe', 'bild', 'Reibrad-Getriebe',
    'Der Motor trägt eine kegelige Antriebsscheibe. Sie drückt gegen einen Reibring am Abtrieb. Wird der Motor radial verschoben, ändert sich d_1, d_2 bleibt fest. Die Kraft geht über Reibung (Kraftschluss). Bei Überlast rutscht der Ring durch.', { bild: 'reibrad' }),
  f('mt-stufenlos-breitkeil', 'Stufenlose Getriebe', 'bild', 'Breitkeilriemen-Getriebe',
    'Zwei Kegelscheibenpaare mit verstellbarem Scheibenabstand. Scheiben eng: Der Riemen läuft weit aussen. Scheiben weit: Er läuft innen. Antrieb und Abtrieb ändern sich gegenläufig, weil der Riemen gleich lang bleibt. Eine Feder spannt ihn. Übersetzt ins Langsame und ins Schnelle. Breite Riemen erlauben grosse Verstellwege, laufen ruhig und trocken.', { bild: 'breitkeil' }),
  f('mt-haupt-kennlinie', 'Hauptspindel-Antrieb', 'formel', 'Leistung und Drehmoment über der Drehzahl',
    'Bis zur Eckdrehzahl steigt die Leistung gleichmässig, das Drehmoment ist konstant. Darüber bleibt die Leistung gleich und das Drehmoment sinkt. Beispiel 25 kW: 500 /min → 477 N·m, 2000 /min → 119 N·m, 4000 /min → 59,7 N·m. Ein Zahnriemen mit i = 2,5 teilt die Drehzahl durch 2,5 und macht das Drehmoment 2,5-mal so gross.',
    { formel: 'M = P : (2 · π · n);  n_S = n_M : i;  M_S = M_M · i', bild: 'kennlinie-spindel' }),
  f('mt-getriebemotor', 'Übersetzung und Getriebe', 'merksatz', 'Getriebemotor: höchstens etwa i = 6 pro Stufe',
    'Motor und Getriebe sind zusammengebaut. Pro Stirnradstufe ist nur etwa i = 6 möglich, sonst hat das Ritzel zu wenig Zähne und eine ungünstige Zahnform. Für mehr Übersetzung nimmt man mehr Stufen: zwei Stufen mit je i = 4 geben i = 16. Einsatz: Förderbänder, Walzgerüste, Druckmaschinen.',
    { formel: 'i_ges = i_1 · i_2 · …' }),
  s('mt-schalt-achsabstand', 'Schaltbare Getriebe', 'formel', 'Gleicher Achsabstand in allen Stufen',
    'Die beiden Wellen haben einen festen Abstand. Bei gleichem Modul muss darum jedes Radpaar die gleiche Zähnesumme haben. Beispiel: 18 + 72 = 36 + 54 = 54 + 36 = 90.',
    { formel: 'z_1 + z_2 = z_3 + z_4 = z_5 + z_6;  a = m · (z_1 + z_2) : 2' }),
  s('mt-schalt-stufen', 'Schaltbare Getriebe', 'merksatz', 'Anzahl Drehzahlen',
    'Zwei Schiebeblöcke hintereinander: Anzahl Drehzahlen = Stellungen Block 1 · Stellungen Block 2. Beispiel: 3 · 2 = 6.'),
  s('mt-kombi', 'Schaltbare Getriebe', 'bild', 'Kombiniertes Kupplungs-Getriebe',
    'Ein drehzahlgesteuerter Motor treibt über einen Riemen die Antriebswelle. Zwei Zahnradstufen (z1/z2 mit K1, z3/z4 mit K2) führen auf eine Zwischenwelle, von dort z5/z6 auf die Arbeitsspindel. Jede Stufe gibt einen eigenen Drehzahlbereich, darin ist die Drehzahl stufenlos. Die langsame Stufe liefert ein grosses Drehmoment. Eine Scheibenbremse setzt die Spindel schnell still.',
    { formel: 'n_S = n_M : (i_R · i_Stufe · i_56)' }),
  s('mt-darst', 'Getriebedarstellung', 'merksatz', 'Getriebeplan, Drehzahlbild, Kraftflussbild',
    'Getriebeplan: Wellen als Striche, Räder als Rechtecke, zeigt die Bauteile. Drehzahlbild: jede waagrechte Linie ist eine Welle, jeder Punkt eine Drehzahl, rechts ist schneller. Eine Linie nach links unten heisst ins Langsame, nach rechts unten ins Schnelle, senkrecht i = 1. Kraftflussbild: jede Linie ist ein Weg der Kraft; die Stufe zeigt, über welches Radpaar die Kraft auf die nächste Welle wechselt.',
    { quelle: 'Buchseite Getriebedarstellung von Elias, 02.12.2026' }),
  s('mt-planet-teile', 'Planetengetriebe', 'begriff', 'Teile',
    'Sonnenrad (Mitte), Planetenräder (laufen um die Sonne), Steg oder Planetenträger (trägt die Achsen der Planeten), Hohlrad (Ring mit Innenzähnen). Damit es passt: z_H = z_S + 2 · z_P.',
    { quelle: 'Buchseite Planetengetriebe von Elias, 02.12.2026', formel: 'z_H = z_S + 2 · z_P' }),
  s('mt-planet-faelle', 'Planetengetriebe', 'formel', 'Schaltzustände',
    'Ein Teil fest, eines treibt, eines treibt ab. Hohlrad fest, Sonne → Steg: i = 1 + z_H : z_S, gleiche Richtung. Steg fest, Sonne → Hohlrad: i = z_H : z_S, Gegenrichtung. Sonne fest, Hohlrad → Steg: i = 1 + z_S : z_H. Zwei Teile verbunden: Block, i = 1. Kein Teil fest: Leerlauf. Einsatz: Automatikgetriebe, Teile werden mit Bremsen und Kupplungen gewählt.',
    { quelle: 'Buchseite Planetengetriebe von Elias, 02.12.2026' }),
  s('mt-diff', 'Differentialgetriebe', 'merksatz', 'Differentialgetriebe',
    'Ein Planetengetriebe mit Kegelrädern, bei dem alle Teile gleichzeitig drehen können. Das Antriebskegelrad dreht das Tellerrad mit dem Käfig. Die Ausgleichsräder im Käfig treiben die zwei Abtriebswellen. Das Moment geht gleich auf beide Seiten, die Drehzahlen dürfen verschieden sein. Anwendung: Antriebsachse im Auto, in der Kurve dreht das äussere Rad schneller.',
    { quelle: 'Buchseite Differentialgetriebe von Elias, 02.12.2026', formel: 'n₂ + n₃ = 2 · n_K' }),
  { id: 'pr-mt-kegel', thema: 'Aus den Prüfungen: Kegel', art: 'formel', titel: 'Kegelverhältnis und Kegelwinkel', text: 'Kegelverhältnis 1 : x heisst: Auf x mm Länge ändert sich der Durchmesser um 1 mm. Δd = L : x. Kegelerzeugungswinkel α/2 aus tan(α/2) = 1 : (2 · x), Kegelwinkel α = 2 · α/2. Steilkegel 7 : 24, Morsekegel etwa 1 : 19,2 bis 1 : 20 (je nach Nummer, Tabellenbuch). Auf der Zeichnung: Kegelsymbol mit 1 : 10 auf einer Hinweislinie. Beispiel 1 : 30: α/2 = 0°57′17″, α = 1°54′34″.', quelle: 'Prüfungen 1.–3. Semester (Qualifikationsnachweise, Klausuren), 02.12.2026', datum: '2026-12-02', formel: 'tan(α/2) = (D − d) : (2 · L) = 1 : (2 · x)' },
  { id: 'pr-mt-fuegen', thema: 'Aus den Prüfungen: Pressverbindung', art: 'formel', titel: 'Fügetemperatur beim Schrumpfen und Dehnen', text: 'Die Nabe wird erwärmt (Schrumpfen) oder die Welle gekühlt (Dehnen), bis sie mit etwas Fügespiel zusammenpassen. Nötige Durchmesseränderung: grösstes Übermass + Fügespiel. Dann ΔT = Δd : (α · d₀). Beispiel Prüfung: 50 H7/s6, Spiel 20 µm, Stahl legiert α = 16,1 · 10⁻⁶ 1/K. Vor dem Einpressen: Einführfase am Achsenende, Passflächen säubern und einölen.', quelle: 'Prüfungen 1.–3. Semester (Qualifikationsnachweise, Klausuren), 02.12.2026', datum: '2026-12-02', formel: 'Δd = α · d₀ · ΔT' },
  { id: 'pr-mt-wellen', thema: 'Aus den Prüfungen: Wellen und Achsen', art: 'merksatz', titel: 'Welle oder Achse?', text: 'Eine Welle dreht und überträgt ein Drehmoment: Torsion und Biegung, immer dynamisch wechselnd. Eine Achse trägt nur, sie überträgt kein Drehmoment: vor allem Biegung. Achsen können stillstehen (z. B. Fahrrad-Vorderachse, Achse einer Seilrolle) oder mitdrehen. Belastungsfälle: statisch, dynamisch schwellend, dynamisch wechselnd. Hohlwellen sparen Gewicht bei fast gleicher Festigkeit, weil bei Torsion vor allem die Randfasern tragen. Gelenkwellen gleichen Winkel aus, das Teleskopstück gleicht Längenänderungen beim Ein- und Ausfedern aus. Biegsame Wellen: z. B. Tachometerwelle, Bohrmaschinen-Verlängerung. Kerben ohne Radius erzeugen Spannungsspitzen (Kerbwirkung) und führen zum Ermüdungsbruch. Kurbelwellen wandeln Drehbewegung in Hubbewegung um (oder umgekehrt).', quelle: 'Klausur 1 Maschinentechnik Wellen/Achsen (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'wellen' },
  { id: 'pr-mt-wellen-lehrer', thema: 'Aus den Prüfungen: Wellen und Achsen', art: 'lehrer', titel: 'Anriss am Zapfenübergang: alle Ursachen nennen', text: 'Volle Punkte nur mit allen Ursachen: Kerbwirkung (Übergang ohne Radius), schlechte Oberflächenqualität, wechselnde Biegung → Ermüdungsriss. «Kerbwirkung» allein gab halbe Punkte Abzug.', quelle: 'Klausur 1 Maschinentechnik Wellen/Achsen (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'wellen' },
  { id: 'pr-mt-lager-einteilung', thema: 'Aus den Prüfungen: Lager', art: 'merksatz', titel: 'Einteilung und Werkstoffe', text: 'Nach der Kraftrichtung: Radiallager, Axiallager, Radial-Axiallager. Gleitlagerwerkstoffe: Bronze, Messing, Sintermetall, Gusseisen, Kunststoffe (PTFE, PA). Wälzkörper: Kugel, Zylinderrolle, Nadel, Kegelrolle, Tonnenrolle. Lagertypen: Rillenkugel-, Schrägkugel-, Zylinderrollen-, Kegelrollen-, Pendelrollen-, Nadellager. Schmierarten Wälzlager: Fett, Ölbad, Ölumlauf, Ölnebel. PTFE: gut bei Hitze (bis etwa 250 °C). Bronze bei hoher Gleitgeschwindigkeit: nur bedingt, hängt von der Schmierung ab.', quelle: 'Klausur 2 Maschinentechnik Lager (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'lagerarten' },
  { id: 'pr-mt-lager-werkstoff', thema: 'Aus den Prüfungen: Lager', art: 'lehrer', titel: 'Eigenschaften des Gleitlagerwerkstoffs (Lehrer ergänzt)', text: 'Nicht nur «weicher als die Welle». Der Lehrer will dazu: verschleissfest, gute Notlaufeigenschaften, korrosionsbeständig, schwingungsdämpfend.', quelle: 'Klausur 2 Maschinentechnik Lager (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'lagerarten' },
  { id: 'pr-mt-lager-tabelle', thema: 'Aus den Prüfungen: Lager', art: 'lehrer', titel: 'Tabelle Bronze-Gleitlager / Rillenkugellager', text: 'Bronze-Gleitlager: hoher Anlaufwiderstand (nicht drehzahlunempfindlich, nicht wartungsfrei). Rillenkugellager: reibungsarmes Anfahren, geringe Wärmeentwicklung, unempfindlich gegen Drehzahländerung, wartungsfrei.', quelle: 'Klausur 2 Maschinentechnik Lager (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'lagerarten' },
  { id: 'pr-mt-lager-schnitt', thema: 'Aus den Prüfungen: Lager', art: 'bild', titel: 'Lager im Schnitt erkennen', text: 'Zylinderrollenlager: Rolle als Rechteck, ein Ring ohne Borde, nur radiale Kraft (keine Axialkraft einzeichnen). Axialpendelrollenlager: Scheiben quer zur Achse, Rollen etwa 45° schräg, grosse Axialkraft und kleine Radialkraft. Nicht mit dem Kegelrollenlager verwechseln (Ringe um die Achse, Rollen nur leicht schräg).', quelle: 'Klausur 2 Maschinentechnik Lager (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'lagerarten' },
  { id: 'pr-mt-lager-festlos', thema: 'Aus den Prüfungen: Lager', art: 'lehrer', titel: 'Fest- und Loslager: axiale Sicherung', text: 'Festlager: radial und axial fest. Innenring mit Wellenabsatz und Nutmutter, Aussenring mit dem Deckel verspannt. Loslager: nur radial fest, Innenring mit Sicherungsring, der Aussenring kann verschieben (oder ist mit dem Dichtungsflansch verspannt, wenn die Verschiebung im Lager selbst passiert). Immer beide Ringe beschreiben. Kegelrollenlager: paarweise gegeneinander, Spiel mit Nutmutter und Sicherungsblech einstellen.', quelle: 'Klausur 2 Maschinentechnik Lager (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'lagerarten' },
  { id: 'pr-mt-fuehrungen', thema: 'Aus den Prüfungen: Führungen', art: 'merksatz', titel: 'Führungen kurz', text: 'Eigenschaften: hohe Führungsgenauigkeit, geringe Reibung, geringer Verschleiss, spielfrei. Kugelbüchse: geringe Reibung, praktisch spielfrei, wartungsarm. Stick-Slip: Haftreibung > Gleitreibung, Schlitten bleibt hängen und springt ruckartig los. Gleitführungen: Öl oder Fett über Schmiernuten oder -taschen. Kugelgewindetriebe: Werkzeugmaschinen, 3D-Drucker, Scanner, Laborgeräte. Wälzführungen: Werkzeugmaschinen, 3D-Drucker, mit Fett und Öl. Hydrodynamisch: Bewegung baut Ölfilm im Keilspalt auf. Hydrostatisch: Pumpe nötig, teuer. Wälz- vor Gleitführung: wenig Reibung, kein Ruckgleiten, spielfrei.', quelle: 'Klausur 3 Maschinentechnik Führungen (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'fuehrungen' },
  { id: 'pr-mt-schwalbe', thema: 'Aus den Prüfungen: Führungen', art: 'bild', titel: 'Schwalbenschwanzführung skizzieren', text: 'Skizze im Querschnitt: Bauteil 1 (Schlitten) und Bauteil 2 (Bett) mit Trapez. Merkmale: schräge Flächen, Nut für Schmutz und Späne, Keilleiste (Schieber) mit Sechskant- oder Innensechskantschraube zum Einstellen des Spiels. Berührflächen einfärben, Kräfte F senkrecht auf die tragenden Flächen. Volle Punkte für diese Skizze.', quelle: 'Klausur 3 Maschinentechnik Führungen (3. Sem.), korrigiert, 02.12.2026', datum: '2026-12-02', kapitel: 'fuehrungen' },
  u('mt-ue-merken', 'lehrer', 'Nur eine Formel merken',
    'Der Lehrer merkt sich von der ganzen Übersetzung nur i = n_1 : n_2. Alles andere leitet er daraus ab. Die Zähnezahlen stehen gerade umgekehrt: i = z_2 : z_1. Index 1 ist das treibende Rad, Index 2 das getriebene.',
    { formel: 'i = n_1 : n_2 = z_2 : z_1' }),
  u('mt-ue-kontrolle', 'formel', 'Kontrolle mit dem Gleichheitszeichen',
    'Das Verhältnis aus den Drehzahlen muss dasselbe sein wie das Verhältnis aus den Zähnezahlen. Geht das nicht auf, ist ein Wert falsch. Beispiel aus dem Unterricht: z_1 = 20, z_2 = 40 gibt i = 40 : 20 = 2, gekürzt 1 : 2. Begründung in Worten: Das kleine Rad ist halb so gross, also muss es doppelt so oft drehen.',
    { formel: 'n_1 : n_2 = z_2 : z_1' }),
  u('mt-ue-einstufig', 'begriff', 'Einstufig und Stufen zählen',
    'Einstufiges Getriebe heisst: einmal übersetzt, also ein Radpaar im Eingriff. Eine Stufe ist immer ein Radpaar, dessen Zähne ineinander greifen. Zwei Räder auf derselben Welle sind keine Stufe. Zu n Stufen gehören n + 1 Wellen. Der Lehrer: Wer zwei Stufen rechnen kann, kann auch 50 Stufen rechnen.',
    { formel: 'i_ges = i_1 · i_2 · …' }),
  u('mt-ue-zwischenrad', 'merksatz', 'Zwischenrad: nur die Drehrichtung',
    'Ein Rad zwischen zwei Rädern heisst Zwischenrad. Es ändert nur die Drehrichtung, nicht die Übersetzung. Seine Zähnezahl kürzt sich weg. Der Lehrer sagt ausdrücklich: Es könnte auch ein Rad mit 300 Zähnen sein oder ein sehr kleines, das ändert nichts. Zweck: damit die Abtriebswelle in der gewünschten Richtung dreht, zum Beispiel damit der Motor in seiner normalen Richtung laufen kann. Nebenbei überbrückt es einen grösseren Achsabstand.',
    { formel: 'i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1' }),
  u('mt-ue-welle', 'merksatz', 'Gleiche Welle: Drehzahl ja, Geschwindigkeit nein',
    'Im Unterricht hat ein Schüler «Geschwindigkeit» geantwortet, der Lehrer hat korrigiert. Zwei Räder, die fest auf derselben Welle sitzen, haben dieselbe Drehzahl, denn eine Welle hat nur eine Drehzahl. Die Umfangsgeschwindigkeit ist verschieden, weil die Teilkreisdurchmesser verschieden sind. Umgekehrt gilt: Zwei Räder, die ineinander greifen, haben dasselbe v am Teilkreis, aber verschiedene Drehzahlen.',
    { formel: 'v = π · d · n;  d = m · z' }),
  u('mt-ue-modul', 'merksatz', 'Gleicher Modul im Eingriff',
    'Räder, die ineinander greifen, müssen denselben Modul haben. Der Lehrer nennt das ein hartes Ineinander: Mit zwei verschiedenen Modulen passen die Zähne nicht in die Lücken. Solange der Modul gleich bleibt, darf man die Übersetzung über die Zähnezahlen rechnen.',
    { formel: 'p = π · m;  d = m · z', kapitel: 'zahnrad' }),
];

// Dichtungen am Zylinder: Bilder aus dem Video «The Art of the Seal» (YouTube, Kanal New Mind), von Elias geschickt am 03.12.2026 (Original im privaten Repo, unterlagen/bilder/2026-12-03-zylinder-dichtungen/).
const ZYL_Q = 'Video «The Art of the Seal» (New Mind), Bilder von Elias, 03.12.2026';
const z = (id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Dichtungen am Zylinder', art, titel, text, quelle: ZYL_Q, datum: '2026-12-03', ...extra,
});
WISSEN.push(
  z('mt-zyl-aufbau', 'bild', 'Doppeltwirkender Zylinder: Teile',
    '1 Zylinderrohr, 2 Kolben, 3 Kolbenstange, 4 Kolbendichtung (O-Ring), 5 Stangendichtung (O-Ring), 6 Zylinderdeckel. Der Kolben teilt den Zylinder in zwei Räume. Druck im linken Raum schiebt die Stange hinaus, Druck im rechten Raum (Ringfläche um die Stange) zieht sie zurück.',
    { bild: 'zylinder-luft' }),
  z('mt-zyl-kolbendichtung', 'begriff', 'Kolbendichtung',
    'Der O-Ring liegt in einer Nut im Kolben. Er dichtet gegen die Innenwand des Rohrs. So kann das Druckmittel nicht von einem Raum in den anderen strömen. Der Kolben bewegt sich gegen das Rohr: Das ist eine <b>dynamische</b> Dichtung (bewegte Teile).'),
  z('mt-zyl-stangendichtung', 'begriff', 'Stangendichtung',
    'Der O-Ring liegt in einer Nut im Deckel. Er dichtet gegen die Kolbenstange. So tritt kein Druckmittel nach aussen aus. Auch hier gleitet die Stange am Ring vorbei: dynamische Dichtung. Ruhende Teile (z. B. Deckel am Rohr) dichtet man <b>statisch</b>.'),
  z('mt-zyl-oring', 'merksatz', 'So dichtet ein O-Ring',
    'Der O-Ring ist beim Einbau etwas zusammengedrückt (Vorspannung). Damit dichtet er schon ohne Druck. Kommt Druck dazu, presst er den Ring gegen die Nutflanke. Je höher der Druck, desto stärker dichtet der Ring. Ist der Spalt zu gross oder der Druck zu hoch, drückt es den Ring in den Spalt hinein, und er wird abgeschert. Die Nut sitzt immer im Teil, das den Ring trägt: am Kolben aussen, im Deckel innen.',
    { bild: 'oring-druck' }),
  z('mt-dicht-radial-axial', 'bild', 'Radial oder axial dichten',
    'Ein O-Ring kann auf zwei Arten eingebaut sein. <b>Radial:</b> Der Ring liegt in einer Nut am Umfang (Welle, Kolben, Einsatz) und wird zwischen Nutgrund und Bohrung zusammengedrückt. <b>Axial:</b> Der Ring liegt in einer Nut in der Stirnfläche und wird vom Deckel flach gedrückt. Axiale Dichtungen braucht man an Flanschen und Deckeln, die man anschraubt. Zwei Ringe hintereinander geben Sicherheit: Fällt einer aus, dichtet der zweite noch.',
    { bild: 'dichtung-radial-axial', quelle: 'Video «The Art of the Seal» (New Mind), Bilder von Elias, 03.12.2026' }),
  z('mt-zyl-medium', 'merksatz', 'Pneumatik oder Hydraulik',
    '<b>Pneumatik</b> arbeitet mit Druckluft: schnell, sauber, Abluft geht ins Freie. Luft lässt sich zusammendrücken, darum federt der Kolben und hält nicht genau an einer Stelle. <b>Hydraulik</b> arbeitet mit Öl: Öl lässt sich fast nicht zusammendrücken, darum sind grosse Kräfte und genaues Anhalten möglich. Das Öl fliesst zurück in den Tank. Der Aufbau des Zylinders ist bei beiden gleich.<br><b>Warnung:</b> Hydrauliköl steht unter hohem Druck. Ein feiner Strahl aus einem Leck kann durch die Haut dringen und schwer verletzen. Leitungen nie unter Druck lösen und Lecks nie mit der Hand abtasten.',
    { bild: 'zylinder-oel' }),
);

// Pressverband und Nieten (Buchpaket P6)
WISSEN.push(...WISSEN_PRESSVERBAND);

// Machine World 4.6 bis 4.10 (Seiten von Elias, 10.12.2026)
WISSEN.push(...W_MW, ...W_K, ...W_F, ...W_DA, ...W_DI);
// Machine World 4.1 bis 4.5
WISSEN.push(...W_ML, ...W_RK, ...W_ZM);
