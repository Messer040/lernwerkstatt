import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { messschraube, messuhrVergleich, schaltTaster } from '../messtechnik';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_WINKEL } from './winkel';
import { AUFGABEN_PROZENT } from './prozent';
import { AUFGABEN_AP } from './arbeitsbuch';
import { ABWECHSLUNG } from './abwechslung';
import { endmassKombi, fuehlhebel, messschieber, unsicherBand } from './bilder';

// Formelzeichen und Begriffe wie Fachkunde Metall 58. Aufl. S. 13–42 (Abgleich P11, 05.12.2026).
export const messen: Kapitel = {
  id: 'messen',
  title: 'Messen und Prüfen',
  kurz: 'Grundbegriffe, Messabweichungen und Messunsicherheit, Abweichung in Prozent und Fehlerfortpflanzung, Endmasse und Lehren, Messschieber, Messschraube, Messuhr und Fühlhebel, pneumatisch und optisch messen, Koordinatenmessgerät',
  formeln: [
    { name: 'Messspanne', f: 'Messspanne = Endwert − Anfangswert', g: 'des Messbereichs. Kleinster Schritt: Skalenteilungswert Skw (Strichskale), Ziffernschrittwert Zw (digital), Noniuswert Now' },
    { name: 'Systematische Messabweichung', f: 'A_s = x_a − x_r', g: 'x_a = angezeigter Wert, x_r = richtiger Wert (z. B. Endmass)' },
    { name: 'Korrektionswert', f: 'K = −A_s', g: 'berichtigtes Messergebnis y = x + K (x = Messwert oder Mittelwert x̄)' },
    { name: 'Messunsicherheit', f: 'u_c = √(u_1² + u_2² + … + u_n²)', g: 'erweiterte Messunsicherheit U = 2 · u_c (Vertrauensniveau 95 %)' },
    { name: 'Vollständiges Messergebnis', f: 'Y = y ± U', g: 'der wahre Wert liegt mit 95 % zwischen y − U und y + U' },
    { name: 'Relative Messabweichung', f: 'A_rel = A : x_r · 100 %', g: 'A = x_a − x_r (absolut, mit Einheit). In % macht man Geräte mit verschiedenem Messbereich vergleichbar (Arbeitsbuch Physik 12.1).' },
    { name: 'Fehlergrenze G (TB S. 284)', f: 'x_a − G ≤ wahrer Wert ≤ x_a + G', g: 'Höchstwert der Messabweichung eines Geräts, symmetrisch, ohne Vorzeichen. Messschieber digital G = 20 µm, Bügelmessschraube G = 4 µm' },
    { name: 'Klasse (Zeigergerät)', f: 'G = Klasse % · Skalenendwert', g: 'z. B. Manometer Kl. 1,6, 0–16 bar: G = 0,256 bar überall auf der Skala. Darum im oberen Teil der Skala messen.' },
    { name: 'Fehlerfortpflanzung: + und −', f: 'G_Resultat = G_1 + G_2', g: 'bei Summe und Differenz die absoluten Fehlergrenzen addieren (ungünstigster Fall), auch bei der Differenz' },
    { name: 'Fehlerfortpflanzung: · und :', f: 'ΔM/M = ΔF/F + Δr/r', g: 'bei Produkt und Quotient die relativen Abweichungen (in %) addieren. Potenz a³: 3 · Δa/a' },
    { name: 'Messmittelfähigkeit', f: 'U ≤ U_zul = 0,1 · T', g: 'Werkstatt: U ≈ 1 Skw (mechanische), U ≈ 3 Zw (elektronische Handmessgeräte)' },
    { name: 'Noniuswert', f: 'Now = 1 mm : n', g: '1/20-Nonius: 39 mm in 20 Teile → 0,05 mm; 1/50-Nonius: 49 mm in 50 Teile → 0,02 mm' },
    { name: 'Skalenteilungswert Messschraube', f: 'Skw = P : n', g: 'P = Steigung der Messspindel (meist 0,5 mm), n = Teilstriche der Skalentrommel (meist 50) → 0,01 mm' },
    { name: 'Messschraube ablesen', f: 'Messwert = Hülse (ganze + halbe mm) + Trommelstrich · 0,01 mm', g: 'bei Messbereich 25–50 mm noch + 25 mm' },
    { name: 'Unterschiedsmessung', f: 'Istmass = Endmass-Stapel + Anzeige', g: 'Anzeige mit Vorzeichen: Zeiger rechts von 0 = Plus, links = Minus' },
    { name: 'Fühlhebel schräg', f: 'korrigierter Messwert = Anzeige · cos α', g: 'α = Anstellwinkel des Tasters zur Prüffläche (30° → Faktor 0,87)' },
    { name: 'Ovale Rundheitsabweichung', f: 'Rundheitsabweichung = (d_max − d_min) : 2', g: 'aus der Zweipunktmessung (z. B. Luftmessdorn)' },
    { name: 'Summenmessung', f: 'Anzeige = A + B', g: 'zwei Messtaster gegenüber: Dicke unabhängig von der Lage. Differenzmessung: A − B' },
    { name: 'KMG: Werkstückkoordinaten', f: 'x = X − X_0, y = Y − Y_0', g: 'Abstand zweier Punkte l = √(Δx² + Δy²)' },
    { name: 'Längenänderung', f: 'Δl = α_l · l_1 · Δt', g: 'Δt = Temperatur − 20 °C (Bezugstemperatur). Stahl α_l = 0,0000119 1/K, Aluminium 0,0000238 1/K' },
    { name: 'Winkelmesser mit Nonius (FK S. 62)', f: 'α = 180° − Anzeige', g: 'nur bei stumpfen Winkeln. Nonius: ein Strich = 5′, Grad und Minuten in der gleichen Richtung lesen' },
  ],
  karten: [
    { id: 'grund', title: 'Grundbegriffe', ziel: 'Du unterscheidest subjektives Prüfen, Messen und Lehren und kennst Messspanne, Skalenteilungswert, Kalibrieren und Justieren.' },
    { id: 'abweichung', title: 'Messabweichungen und Messunsicherheit', ziel: 'Du rechnest A_s, K, y und U und entscheidest, ob ein Messmittel fähig ist.', hilfreich: ['grund'] },
    { id: 'prozent', title: 'Abweichung in Prozent und Fehlerfortpflanzung', ziel: 'Du rechnest Abweichungen in Prozent, nutzt Fehlergrenze und Klasse und bestimmst, wie genau ein gerechnetes Resultat ist.', hilfreich: ['abweichung'] },
    { id: 'lehren', title: 'Endmasse und Lehren', ziel: 'Du stellst Endmasskombinationen zusammen und erklärst Grenzlehren nach Taylor.' },
    { id: 'schieber', title: 'Messschieber', ziel: 'Du liest den Nonius ab, rechnest den Noniuswert und misst richtig mit dem Messschieber.' },
    { id: 'schraube', title: 'Bügelmessschraube', ziel: 'Du liest die Messschraube auf 0,01 mm ab und erklärst Skalenteilungswert und Ratsche.' },
    { id: 'uhr', title: 'Messuhr, Fühlhebel und Feinzeiger', ziel: 'Du misst mit der Messuhr im Unterschied zu Endmassen, korrigierst den Fühlhebel und entscheidest gut oder Ausschuss.', hilfreich: ['lehren'] },
    { id: 'winkel', title: 'Winkelmesser', ziel: 'Du liest den Nonius des Universalwinkelmessers auf 5′ ab und rechnest stumpfe Winkel um.', hilfreich: ['schieber'] },
    { id: 'gewindepruefung', title: 'Gewinde prüfen', ziel: 'Du wählst das Messmittel für Steigung, Flanken-⌀ und Kern-⌀ und urteilst mit Gewindelehren.', hilfreich: ['lehren'] },
    { id: 'weitere', title: 'Pneumatisch, elektronisch, optisch', ziel: 'Du wertest Luftmessung und Summenmessung aus und wählst das passende optische Messgerät.' },
    { id: 'kmg', title: 'Koordinatenmessgerät', ziel: 'Du rechnest Werkstückkoordinaten und Abstände und kennst Tastsysteme und Koordinatensysteme.' },
    { id: 'regeln', title: 'Messregeln', ziel: 'Du wählst das passende Messmittel und beachtest 20 °C, Nullpunkt und Sauberkeit.', hilfreich: ['schraube', 'uhr', 'abweichung'] },
  ],
  begriffe: [
    { wort: 'Messen', erkl: 'Eine Länge oder einen Winkel mit einem Messgerät vergleichen. Ergebnis: ein Messwert (Zahl mit Einheit).', frage: 'Wie heisst die Prüfart, die einen Zahlenwert mit Einheit liefert?' },
    { wort: 'Lehren', erkl: 'Mit einer Lehre prüfen, ob ein Mass oder eine Form stimmt. Ergebnis: nur Gut oder Ausschuss, kein Zahlenwert.', frage: 'Wie heisst die Prüfart mit Grenzlehrdorn oder Rachenlehre, die nur Gut oder Ausschuss ergibt?' },
    { wort: 'Massverkörperung', erkl: 'Gegenstand, der ein Mass fest darstellt: Endmass, Massstab, Lehre, Winkel.', frage: 'Wie heisst ein Prüfmittel, das ein Mass durch feste Flächen oder Striche darstellt, z. B. ein Endmass?' },
    { wort: 'Skalenteilungswert', erkl: 'Kurz Skw. Wert eines Teilstrichs einer Strichskale. Bügelmessschraube: 0,5 mm : 50 = 0,01 mm.', frage: 'Wie heisst der Wert, den ein einzelner Teilstrich einer Skala anzeigt (Kurzzeichen Skw)?' },
    { wort: 'Ziffernschrittwert', erkl: 'Kurz Zw. Kleinster Schritt einer Ziffernanzeige, z. B. 0,001 mm bei der elektronischen Messschraube.', frage: 'Wie heisst der kleinste Schritt einer digitalen Anzeige (Kurzzeichen Zw)?' },
    { wort: 'Noniuswert', erkl: 'Kurz Now. Unterschied zwischen einem Teil der Hauptteilung und einem Teil des Nonius: 1/20-Nonius 0,05 mm.', frage: 'Wie heisst beim Messschieber der Wert, den ein Hilfsstrich der Zusatzskale anzeigt?', bild: () => messschieber({ wert: 23.35, teile: 20 }) },
    { wort: 'systematische Messabweichung', erkl: 'Gleichbleibende Abweichung mit bekannter Ursache, z. B. Temperatur. Macht den Messwert unrichtig, lässt sich mit dem Korrektionswert ausgleichen.', frage: 'Welche Art Messabweichung macht den Messwert unrichtig, lässt sich aber ausgleichen?' },
    { wort: 'zufällige Messabweichung', erkl: 'Unbekannt schwankende Abweichung, z. B. schwankende Messkraft. Macht den Messwert unsicher, lässt sich nicht ausgleichen.', frage: 'Welche Art Messabweichung macht den Messwert unsicher und lässt sich nicht ausgleichen?' },
    { wort: 'Korrektionswert', erkl: 'K = −A_s. Man zählt ihn zum Messwert, um die systematische Abweichung auszugleichen: y = x + K.', frage: 'Wie heisst der Wert K, den man zum Messwert addiert, um eine bekannte Abweichung auszugleichen?' },
    { wort: 'Messunsicherheit', erkl: 'Bereich um das Messergebnis, in dem der wahre Wert liegt. Erweitert: U = 2 · u_c (95 %).', frage: 'Wie heisst der Kennwert U, der angibt, wie weit der wahre Wert vom Messergebnis entfernt sein kann?', bild: () => unsicherBand({ gu: 20, go: 20.03, U: 0.003 }) },
    { wort: 'relative Messabweichung', erkl: 'Messabweichung geteilt durch den richtigen Wert, meist in Prozent: A_rel = A : x_r · 100 %. Gleiche Abweichung in mm ist bei kleinen Teilen relativ grösser.', frage: 'Wie heisst die Messabweichung, die man durch den richtigen Wert teilt und in Prozent angibt?' },
    { wort: 'Fehlergrenze', erkl: 'Kurz G. Höchstwert der Messabweichung eines Messgeräts, symmetrisch und ohne Vorzeichen (TB S. 284). Digitaler Messschieber: G = 20 µm.', frage: 'Wie heisst der Höchstwert der Messabweichung, den ein Messgerät an keiner Stelle überschreiten darf (Kurzzeichen G)?' },
    { wort: 'Klasse', erkl: 'Bei Zeigergeräten (Manometer, Messinstrumente) steht «Kl. 1,6» auf dem Zifferblatt: Die Fehlergrenze ist 1,6 % vom Skalenendwert, auf der ganzen Skala.', frage: 'Welche Angabe auf dem Zifferblatt eines Manometers nennt die Fehlergrenze in Prozent vom Skalenendwert?', falle: 'Nicht Prozent vom Messwert! Bei kleiner Anzeige ist der Anteil viel grösser.' },
    { wort: 'Fehlerfortpflanzung', erkl: 'Wie die Abweichungen gemessener Werte ein gerechnetes Resultat ungenau machen. Plus/minus: absolute Abweichungen addieren. Mal/geteilt: relative Abweichungen addieren.', frage: 'Wie heisst es, wenn sich die Messabweichungen auf ein daraus berechnetes Resultat übertragen?' },
    { wort: 'Messmittelfähigkeit', erkl: 'Ein Messmittel ist fähig, wenn seine Messunsicherheit höchstens 10 % der Toleranz ist: U ≤ 0,1 · T.', frage: 'Wie heisst die Eigenschaft eines Messmittels, wenn U höchstens 10 % der Toleranz ist?' },
    { wort: 'Kalibrieren', erkl: 'Die Abweichung eines Messgeräts vom richtigen Wert ermitteln und festhalten. Am Gerät wird nichts verändert.', frage: 'Wie heisst es, wenn man die Abweichungen eines Messgeräts nur feststellt und festhält, ohne es zu verändern?', falle: 'Nicht verwechseln mit Justieren: Dort wird das Gerät verstellt.' },
    { wort: 'Justieren', erkl: 'Ein Messgerät so verstellen, dass seine Abweichungen möglichst klein werden.', frage: 'Wie heisst es, wenn man ein Messgerät verstellt, damit seine Abweichungen möglichst klein werden?' },
    { wort: 'Parallelendmass', erkl: 'Genaueste Massverkörperung: Block aus Stahl, Hartmetall oder Keramik mit zwei parallelen Messflächen. Mehrere lassen sich ansprengen.', frage: 'Mit welchen genauen Blöcken baut man ein Sollmass für die Messuhr auf?', bild: () => endmassKombi({ ziel: '97,634 mm', werte: ['90', '4', '1,6', '1,03', '1,004'] }) },
    { wort: 'Taylorscher Grundsatz', erkl: 'Die Gutlehre prüft Mass und Form (paart sich mit dem ganzen Werkstück), die Ausschusslehre nur ein einzelnes Mass.', frage: 'Welcher Grundsatz verlangt, dass die Gutlehre Mass und Form prüft und die Ausschusslehre nur ein Mass?' },
    { wort: 'Skalentrommel', erkl: 'Drehbarer Teil der Messschraube mit 50 Teilstrichen. Eine Umdrehung = 0,5 mm.', frage: 'Welcher Teil der Bügelmessschraube zeigt die Hundertstel an?', bild: () => messschraube({ wert: 7.38, zeigeWert: true }) },
    { wort: 'Ratsche', erkl: 'Rutschkupplung am Ende der Messschraube. Sie begrenzt die Messkraft auf 5 N bis 10 N.', frage: 'Mit welchem Teil der Messschraube sorgt man für immer gleiche Messkraft?', falle: 'Fest zudrehen biegt den Bügel auf: Der Wert wird zu klein.' },
    { wort: 'Unterschiedsmessung', erkl: 'Messuhr auf einem Endmass-Stapel auf 0 stellen, dann nur den Unterschied zum Werkstück ablesen.', frage: 'Wie heisst eine Messung, bei der man nur die Abweichung zu einem Normal abliest?', bild: () => messuhrVergleich({ stapel: [40, 1.5], abw: 0.03 }) },
    { wort: 'Messwertumkehrspanne', erkl: 'Kurz f_u. Unterschied der Anzeige, wenn der Messbolzen hineingeht oder herausgeht. Grund: Reibung.', frage: 'Wie heisst der Unterschied der Anzeige bei hinein- und herausgehendem Messbolzen?' },
    { wort: 'Anstellwinkel', erkl: 'Winkel α zwischen Taster des Fühlhebels und Prüffläche. Messwert mit cos α korrigieren.', frage: 'Wie heisst der Winkel zwischen Fühlhebeltaster und Prüffläche, der eine Korrektur nötig macht?', bild: () => fuehlhebel({ alpha: 30, anzeige: '0,35 mm' }) },
    { wort: 'Werkstückkoordinatensystem', erkl: 'Koordinatensystem mit Nullpunkt am Werkstück. Darin vergleicht die KMG-Software Soll und Ist.', frage: 'In welches Koordinatensystem rechnet die KMG-Software die Punkte für den Soll-Ist-Vergleich um?' },
    { wort: 'Scannen', erkl: 'Ein messendes Tastsystem gleitet über die Fläche und nimmt viele Punkte auf (bis 200 pro Sekunde). Gut für Formprüfung.', frage: 'Wie heisst es, wenn der KMG-Taster über die Fläche gleitet und laufend viele Punkte aufnimmt?', bild: () => schaltTaster() },
    { wort: 'Bezugstemperatur', erkl: 'Alle Masse einer Zeichnung gelten bei 20 °C.', frage: 'Bei welcher Temperatur gelten die Masse auf einer technischen Zeichnung?', merk: '20 °C. Warme Teile erst abkühlen lassen.' },
  ],
  erkl: ERKL['messen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_WINKEL, ...AUFGABEN_PROZENT, ...AUFGABEN_AP, ...ABWECHSLUNG],
};
