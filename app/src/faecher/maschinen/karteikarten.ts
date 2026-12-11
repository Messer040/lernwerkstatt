// Karteikarten Maschinentechnik (neu 03.12.2026, Wunsch Elias: echte Prüfungsfragen statt nur Wort → Satz).
// Vorderseite = Frage, Antwort = Fachwort. Rückseite: Erklärung, Beispiel, Merksatz, Falle, wo es hilft ein Bild.
// Begriffe nach Skill lehrmittel-formulierungen. Eigene Worte, keine Buchtexte.
import type { Begriff } from '../../core/types';
import { reihe, schema } from './uebersetzung/bilder';
import { getriebe } from './getriebearten/bilder';
import { kupplung } from './getriebearten/schaltgetriebe';
import { breitkeil, reibrad } from './getriebearten/stufenlos';
import { zahn } from './zahnrad/bilder';
import { BEGRIFFE_MW } from './getriebearten/mw/aufgaben';
import * as ML from './mw-lager/aufgaben';
import { BEGRIFFE_MW as BEGRIFFE_ZM } from './zahnrad/mw/aufgaben';
import { BEGRIFFE_RB as BEGRIFFE_ZR } from './zahnrad/rb/aufgaben';
import { BEGRIFFE_RB as BEGRIFFE_UR } from './uebersetzung/rb/aufgaben';
import { szene, lastfall, kerben, querschnitte } from './wellen/bilder';
import { lagerSchnitt, anordnung, festLosLagerung } from './lagerarten/bilder';
import { BEGRIFFE_ABGLEICH } from './lagerarten/aufgaben-abgleich';
import { fuehrungQuer, kugelgewinde, stickSlip } from './fuehrungen/bilder';

type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_MASCHINEN: Record<string, Begriff[]> = {
  uebersetzung: [
    q('Wie heisst das Rad, das direkt vom Motor angetrieben wird und die Kraft ans nächste Rad weitergibt?', 'Treibendes Rad',
      'Es sitzt auf der Antriebswelle und treibt das Gegenrad an. Seine Grössen bekommen den Index 1: z_1, n_1, d_1.',
      { merk: 'Treibend = Index 1 = da, wo die Kraft herkommt.', falle: 'Nicht das grössere Rad ist das treibende, sondern das am Antrieb.', bild: () => reihe({ zs: [18, 40], cw: true, oben: ['treibend z_1', 'getrieben z_2'], nurErster: true }) }),
    q('Wie heisst das Rad, das vom anderen Rad angetrieben wird und die Bewegung zur Abtriebswelle bringt?', 'Getriebenes Rad',
      'Es wird vom treibenden Rad mitgenommen und sitzt auf der Abtriebswelle. Index 2: z_2, n_2, d_2.',
      { merk: 'Getrieben = Index 2 = da, wo die Kraft hingeht.' }),
    q('Wie heisst das kleinere Rad eines Radpaars, meist direkt auf der Motorwelle?', 'Ritzel',
      'Das kleine Rad im Radpaar. Es dreht schneller als das grosse Rad und hat das kleinere Drehmoment.',
      { bsp: 'Ritzel am Elektromotor, grosses Rad am Förderband.', bild: () => reihe({ zs: [14, 42], cw: true, oben: ['Ritzel', 'Rad'], nurErster: true }) }),
    q('Welche Grösse sagt, wie viel mal langsamer (oder schneller) das getriebene Rad dreht?', 'Übersetzung i',
      'i = z_2 : z_1 = n_1 : n_2 = d_2 : d_1. Sie hat keine Einheit.',
      { bsp: 'z_1 = 20, z_2 = 60 → i = 3. Das Rad dreht dreimal langsamer.', merk: 'Bei Zähnen steht das getriebene Rad oben, bei Drehzahlen das treibende.', falle: 'Nicht z_1 : z_2 rechnen. Sonst wird i bei einer Untersetzung kleiner als 1.' }),
    q('Wie heisst eine Übersetzung mit i > 1, bei der die Abtriebswelle langsamer dreht als der Motor?', 'Übersetzung ins Langsame',
      'Das getriebene Rad ist grösser. Die Drehzahl sinkt, das Drehmoment steigt: M_2 = M_1 · i · η.',
      { bsp: 'Getriebemotor am Förderband, Seilwinde, Rührwerk.', merk: 'Langsamer = stärker (mehr Drehmoment).' }),
    q('Wie heisst eine Übersetzung mit i < 1, bei der das getriebene Rad schneller dreht?', 'Übersetzung ins Schnelle',
      'Das treibende Rad ist grösser. Die Drehzahl steigt, das Drehmoment sinkt.',
      { bsp: 'Velo: grosses Kettenblatt vorne, kleines Ritzel hinten.', falle: 'Die Leistung bleibt nicht gleich, sie wird durch Verluste sogar kleiner. Ein Getriebe gewinnt keine Leistung.' }),
    q('Ein drittes Rad sitzt zwischen zwei Rädern. Es ändert den Drehsinn, aber nicht die Übersetzung. Wie heisst es?', 'Zwischenrad',
      'Seine Zähnezahl kürzt sich weg: i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1.',
      { merk: 'Zwischenrad: Drehsinn ja, Übersetzung nein.', falle: 'z_Z nicht in i einrechnen. Es zählt nur für den Drehsinn und den Achsabstand.', bild: () => reihe({ zs: [18, 26, 36], cw: true, oben: ['z_1', 'Zwischenrad', 'z_3'] }) }),
    q('Wie rechnet man die Übersetzung eines Getriebes mit mehreren Radpaaren hintereinander?', 'Gesamtübersetzung i_ges',
      'Die Übersetzungen der Stufen werden multipliziert: i_ges = i_1 · i_2 · i_3 …',
      { bsp: 'i_1 = 3, i_2 = 4 → i_ges = 12.', falle: 'Nie addieren! 3 + 4 = 7 ist falsch.', bild: () => schema({ stufen: [[18, 54], [16, 64]], namen: ['', 'i_1 = 3', '', 'i_2 = 4'], fluss: true }) }),
    q('Zwei Zahnräder sitzen fest auf derselben Welle. Was haben sie sicher gemeinsam?', 'Gleiche Drehzahl',
      'Sie drehen mit derselben Drehzahl n. Die Umfangsgeschwindigkeit v = π · d · n ist aber verschieden, weil d verschieden ist.',
      { merk: 'Gleiche Welle = gleiches n, verschiedenes v.', falle: 'Nicht mit dem Radpaar verwechseln: Kämmende Räder haben gleiches v, aber verschiedenes n.' }),
    q('Welche Wellen bringen die Bewegung ins Getriebe und welche heraus?', 'Antriebswelle und Abtriebswelle',
      'Die Antriebswelle kommt vom Motor. Die Abtriebswelle geht zur Maschine. Dazwischen kann eine Zwischenwelle liegen.',
      { merk: 'An = rein, Ab = raus.' }),
  ],

  zahnrad: [
    q('Welche Grösse beschreibt die Grösse der Zähne und muss bei zwei kämmenden Rädern gleich sein?', 'Modul m',
      'm = d : z = p : π, in mm. Er ist genormt (z. B. 1; 1,5; 2; 2,5; 3; 4 mm).',
      { merk: 'Kämmende Räder: gleicher Modul, sonst passen die Zähne nicht.', falle: 'Der Modul ist nicht die Zahnhöhe. Die Zahnhöhe ist h = 2,25 · m.', bild: () => zahn({ m: 'm' }) }),
    q('Auf welchem Kreis wälzen sich zwei Zahnräder aufeinander ab?', 'Teilkreis d',
      'd = m · z. Auf ihm berühren sich die Räder, auf ihm haben beide Räder dieselbe Umfangsgeschwindigkeit.',
      { merk: 'In der Zeichnung: Teilkreis = Strichpunktlinie.', bsp: 'm = 2 mm, z = 30 → d = 60 mm.' }),
    q('Wie heisst der äusserste Kreis über alle Zahnspitzen? Mit ihm bestimmt man den Rohling.', 'Kopfkreis d_a',
      'd_a = d + 2 · m = m · (z + 2).',
      { bsp: 'm = 2 mm, z = 30 → d_a = 64 mm. Rohling ⌀64 drehen.', falle: 'Nur einmal m dazuzählen ist falsch. Der Kopf steht oben und unten über den Teilkreis.' }),
    q('Wie heisst der Kreis am Grund der Zahnlücken?', 'Fusskreis d_f',
      'd_f = d − 2 · 1,25 · m = m · (z − 2,5).',
      { merk: 'Kopf + m, Fuss − 1,25 · m (je Seite).' }),
    q('Wie heisst der Abstand von Zahnmitte zu Zahnmitte, gemessen auf dem Teilkreis?', 'Teilung p',
      'p = π · m. Zahndicke und Lückenweite sind je p : 2.',
      { bsp: 'm = 3 mm → p = 9,42 mm.', bild: () => zahn({ p: 'p' }) }),
    q('Wie heisst die Luft zwischen dem Zahnkopf und dem Fuss der Lücke im Gegenrad?', 'Kopfspiel c',
      'c = 0,25 · m. Darum ist die Fusshöhe 1,25 · m und die Kopfhöhe nur 1 · m.',
      { merk: 'Kopfspiel = Platz für Öl und Fertigungsfehler.', bild: () => zahn({ c: 'c', ha: 'h_a', hf: 'h_f' }) }),
    q('Wie heisst der Abstand der beiden Radmitten eines Radpaars?', 'Achsabstand a',
      'a = (d_1 + d_2) : 2 = m · (z_1 + z_2) : 2.',
      { bsp: 'm = 2 mm, z_1 = 20, z_2 = 60 → a = 80 mm.', falle: 'Durch 2 teilen nicht vergessen: Es sind zwei Radien, nicht zwei Durchmesser.' }),
    q('Wie hoch ist ein Zahn vom Fusskreis bis zum Kopfkreis?', 'Zahnhöhe h',
      'h = h_a + h_f = m + 1,25 · m = 2,25 · m.',
      { bsp: 'm = 4 mm → h = 9 mm Frästiefe.' }),
  ],

  getriebe: [
    q('Welches Getriebe verbindet zwei parallele Wellen?', 'Stirnradgetriebe',
      'Zwei Stirnräder mit Gerad- oder Schrägverzahnung. Einfach, guter Wirkungsgrad.',
      { bild: () => getriebe('stirn') }),
    q('Welches Getriebe verbindet zwei Wellen, die sich schneiden (meist unter 90°)?', 'Kegelradgetriebe',
      'Kegelförmige Räder lenken die Drehung um die Ecke.',
      { bsp: 'Winkelschleifer, Handbohrmaschine mit Winkelkopf, Differential.', bild: () => getriebe('kegel') }),
    q('Welches Getriebe schafft eine sehr grosse Übersetzung in einer Stufe und kann selbsthemmend sein?', 'Schneckengetriebe',
      'Eine Schnecke (wie ein Gewinde) treibt ein Schneckenrad. Die Wellen kreuzen sich.',
      { bsp: 'Hebebühne, Torantrieb, Stimmmechanik der Gitarre.', merk: 'Schnecke: gross i, oft selbsthemmend, schlechter Wirkungsgrad.', bild: () => getriebe('schnecke') }),
    q('Ein Getriebe lässt sich von der Abtriebsseite her nicht zurückdrehen. Wie heisst diese Eigenschaft?', 'Selbsthemmung',
      'Die Reibung ist so gross, dass die Last das Getriebe nicht zurückdreht. Typisch beim Schneckengetriebe mit kleinem Steigungswinkel.',
      { bsp: 'Die Last der Hebebühne bleibt ohne Bremse oben.', falle: 'Selbsthemmung kostet Wirkungsgrad (oft unter 50 %).' }),
    q('Welche Verzahnung ist leiser, erzeugt aber eine zusätzliche Axialkraft auf die Lager?', 'Schrägverzahnung',
      'Die Zähne liegen schräg zur Achse. Es sind immer mehrere Zähne im Eingriff, darum läuft sie ruhiger.',
      { merk: 'Schräg = leise, aber Axialkraft → Lager müssen das aufnehmen.', falle: 'Geradverzahnung hat keine Axialkraft, ist aber lauter.' }),
    q('Bei welchem schaltbaren Getriebe sind immer alle Zahnräder im Eingriff?', 'Kupplungs-Getriebe',
      'Die Räder auf einer Welle drehen lose. Eine Kupplung (K1, K2, K3) verbindet immer nur ein Rad mit der Welle.',
      { merk: 'Kupplungs-Getriebe: alles kämmt, die Kupplung wählt den Gang.', bild: () => kupplung(2, { titel: 'Kupplungs-Getriebe' }) }),
    q('Bei welchem schaltbaren Getriebe werden Räder axial verschoben, bis das gewünschte Radpaar im Eingriff ist?', 'Schieberad-Getriebe',
      'Ein verschiebbarer Räderblock gleitet auf einer Keilwelle. Schalten nur im Stillstand.',
      { falle: 'Schalten während der Drehung zerstört die Zähne.' }),
    q('Welches Getriebe hat einen elastischen Zahnring und erreicht spielfrei sehr grosse Übersetzungen?', 'Harmonic-Drive-Getriebe',
      'Ein Wave Generator verformt den elastischen Flexspline. Der Circular Spline hat 2 Zähne mehr.',
      { bsp: 'Roboterarme, Gelenke von Industrierobotern.' }),
    q('Welches stufenlose Getriebe verstellt den Abstand von zwei Kegelscheibenpaaren?', 'Breitkeilriemen-Getriebe',
      'Je enger die Scheiben, desto weiter aussen läuft der Riemen. So ändern sich die wirksamen Durchmesser.',
      { merk: 'Antrieb klein, Abtrieb gross = ins Langsame.', falle: 'Es zählt der wirksame Durchmesser, nicht der Aussendurchmesser der Scheibe.', bild: () => breitkeil(80, 190) }),
    q('Bei welchem stufenlosen Getriebe wird der Motor mit einer kegeligen Scheibe gegenüber einem Reibring verschoben?', 'Reibrad-Getriebe',
      'Der wirksame Durchmesser der Antriebsscheibe ändert sich, der Reibring bleibt gleich gross.',
      { merk: 'Kraftschluss: Bei Überlast rutscht es.', bild: () => reibrad(120, 180) }),
    q('Was sorgt im Autogetriebe dafür, dass Zahnrad und Schaltmuffe vor dem Schalten gleich schnell drehen?', 'Sperrsynchronisierung',
      'Sie gleicht die Drehzahlen an. Vorher lässt sich die Schaltmuffe nicht verschieben.',
      { falle: 'Nicht mit der Fahrzeugkupplung verwechseln. Diese trennt den Motor vom Getriebe.' }),
  ],

  wellen: [
    q('Welches Bauteil dreht sich und leitet ein Drehmoment weiter?', 'Welle',
      'Die Welle wird auf Torsion und meist auch auf Biegung beansprucht.',
      { merk: 'Welle = Drehmoment. Achse = kein Drehmoment.', bild: () => szene('welle') }),
    q('Welches Bauteil trägt Räder oder Rollen, leitet aber kein Drehmoment weiter?', 'Achse',
      'Die Achse wird vor allem auf Biegung beansprucht. Sie kann stillstehen oder umlaufen.',
      { bsp: 'Feststehende Achse: Velo-Vorderrad. Umlaufende Achse: Eisenbahnradsatz.', falle: 'Auch eine Achse kann sich drehen. Entscheidend ist nur: kein Drehmoment.', bild: () => szene('fest') }),
    q('Wie heisst der Belastungsfall, bei dem die Spannung immer zwischen + und − wechselt?', 'Belastungsfall III (wechselnd)',
      'Die Spannung wechselt zwischen Zug und Druck. Gefährlichster Fall, kleinste zulässige Spannung.',
      { bsp: 'Umlaufende Welle mit Biegung: Jede Faser ist einmal oben (Druck) und einmal unten (Zug).', merk: 'I ruhend, II schwellend, III wechselnd.', bild: () => lastfall(3) }),
    q('Wie heisst die Spannungsspitze an Absätzen, Nuten und Bohrungen?', 'Kerbwirkung',
      'Am Querschnittswechsel drängen sich die Kraftlinien zusammen. Dort beginnen die meisten Dauerbrüche.',
      { merk: 'Grosser Radius am Absatz = kleine Kerbwirkung.', falle: 'Scharfe Kanten und Gewindeausläufe an hoch belasteten Stellen vermeiden.', bild: () => kerben(['scharf', 'rund', 'rille', 'glatt']) }),
    q('Wie heisst ein Bruch, der nach vielen Lastwechseln langsam von einer Kerbe aus wächst?', 'Dauerbruch',
      'Bruchfläche mit glatter Rastlinienzone (Riss wächst) und rauer Restbruchfläche (Gewaltbruch am Schluss).',
      { merk: 'Dauerbruch: glatt mit Rastlinien + kleiner rauer Restbruch.' }),
    q('Welche Welle ist bei fast gleicher Festigkeit viel leichter als eine Vollwelle?', 'Hohlwelle',
      'Das Material innen trägt bei Torsion und Biegung kaum. Man spart Masse fast ohne Festigkeitsverlust.',
      { bsp: 'Antriebswellen im Fahrzeugbau, Spindeln.', bild: () => querschnitte({ D: 'D', d: 'd' }) }),
    q('Welches Lager hält die Welle axial fest und nimmt die ganze Axialkraft auf?', 'Festlager',
      'Es nimmt radiale Kräfte und die gesamte Axialkraft auf. Es gibt pro Welle nur ein Festlager.',
      { merk: 'Ein Festlager, ein Loslager.', bild: () => festLosLagerung({ nummern: false }) }),
    q('Welches Lager lässt die Längenänderung der Welle durch Erwärmung zu?', 'Loslager',
      'Es nimmt nur radiale Kräfte auf. Ein Ring kann sich axial verschieben.',
      { falle: 'Zwei Festlager: Die Welle klemmt beim Warmwerden, die Lager werden zerstört.' }),
    q('Welche Profilwelle überträgt grosse Drehmomente und lässt die Nabe axial verschieben?', 'Keilwelle',
      'Mehrere Mitnehmer am Umfang statt einer Passfeder.',
      { bsp: 'Schieberad-Getriebe: Der Räderblock gleitet auf der Keilwelle.' }),
  ],

  lagerarten: [
    q('Wie heisst die Kraft, die quer zur Wellenachse auf das Lager drückt?', 'Radialkraft F_r',
      'Sie wirkt senkrecht zur Achse, z. B. durch das Gewicht oder die Riemenkraft.',
      { merk: 'Radial = wie die Speiche eines Rades (zur Mitte).', bild: () => lagerSchnitt('rille', { pfeile: { r: true } }) }),
    q('Wie heisst die Kraft, die in Richtung der Wellenachse wirkt?', 'Axialkraft F_a',
      'Sie schiebt die Welle der Länge nach, z. B. durch Schrägverzahnung oder Schneckengetriebe.',
      { bild: () => lagerSchnitt('rille', { pfeile: { a: true } }) }),
    q('Welches Wälzlager nimmt radiale und kleine axiale Kräfte in beide Richtungen auf und ist das häufigste Lager?', 'Rillenkugellager',
      'Kugeln laufen in tiefen Rillen von Innen- und Aussenring. Günstig, schnell drehend, wartungsarm.',
      { bild: () => lagerSchnitt('rille', { kraefte: true }) }),
    q('Welches Lager nimmt grosse radiale und axiale Kräfte auf und wird paarweise eingebaut und eingestellt?', 'Kegelrollenlager',
      'Kegelförmige Rollen. Nimmt Axialkraft nur in eine Richtung auf, darum immer paarweise (O- oder X-Anordnung).',
      { bsp: 'Radlager im Auto.', falle: 'Ein einzelnes Kegelrollenlager hält Axialkraft nur in eine Richtung.', bild: () => lagerSchnitt('kegel', { kraefte: true }) }),
    q('Wie heisst die Anordnung zweier Kegelrollenlager mit grosser Stützbasis, die besonders kippsteif ist?', 'O-Anordnung',
      'Die Drucklinien laufen nach aussen auseinander und bilden ein O. Grosse Stützbasis H.',
      { merk: 'O = offen nach aussen = kippsteif. X = Drucklinien kreuzen innen.', bild: () => anordnung('O') }),
    q('Welche Eigenschaft hat ein Gleitlagerwerkstoff, wenn er bei kurzem Schmierstoffmangel nicht sofort frisst?', 'Notlaufeigenschaft',
      'Werkstoffe wie Bronze, Weissmetall oder Sinterbronze laufen kurz auch ohne vollen Ölfilm.',
      { bsp: 'Bronze-Gleitbuchse an einem Hebel.' }),
    q('Welcher Reibungszustand herrscht beim Anfahren eines Gleitlagers, wenn der Ölfilm noch nicht ganz trägt?', 'Mischreibung',
      'Die Flächen berühren sich teilweise. Hier entsteht der meiste Verschleiss.',
      { merk: 'Stillstand: Festkörperreibung → Anfahren: Mischreibung → Lauf: Flüssigkeitsreibung.' }),
    q('Wie findet man aus dem Lagerkurzzeichen 6208 den Bohrungsdurchmesser?', 'Bohrungskennzahl',
      'Die letzten zwei Ziffern (08) mal 5 ergeben d in mm (ab Kennzahl 04).',
      { bsp: '6208 → 08 · 5 = 40 mm.', falle: 'Ausnahmen: 00 = 10 mm, 01 = 12 mm, 02 = 15 mm, 03 = 17 mm.' }),
    q('Wie heisst die Belastung, bei der die Laststelle am Ring rundherum wandert? Dieser Ring braucht einen festen Sitz.', 'Umfangslast',
      'Der Ring dreht gegenüber der Last. Er muss fest sitzen, sonst wandert er und schleift den Sitz aus.',
      { merk: 'Umfangslast = fester Sitz. Punktlast = loser Sitz erlaubt.', bsp: 'Drehende Welle, stehende Last: Der Innenring hat Umfangslast.' }),
    q('Welches Teil sichert den Innenring axial auf der Welle und stellt bei Kegelrollenlagern das Spiel ein?', 'Nutmutter mit Sicherungsblech',
      'Die Nutmutter wird auf ein Wellengewinde geschraubt. Das Sicherungsblech wird in eine Nut gebogen und verhindert das Lösen.' ),
  ],

  fuehrungen: [
    q('Welches Maschinenelement lässt nur eine geradlinige Bewegung zu und verhindert alle anderen?', 'Führung',
      'Sie lenkt den Schlitten in eine Richtung. Die anderen Bewegungen und Drehungen sperrt sie.',
      { bsp: 'Schlitten an der Drehmaschine, Tisch an der Fräsmaschine.' }),
    q('Der Schlitten bleibt kurz hängen und springt dann los. Wie heisst dieses Ruckgleiten?', 'Stick-Slip-Effekt',
      'Die Haftreibung ist grösser als die Gleitreibung. Erst wenn die Kraft die Haftreibung überwindet, rutscht der Schlitten plötzlich.',
      { merk: 'Stick-Slip: μ_H > μ_G. Abhilfe: Wälzführung, hydrostatische Führung, Gleitbelag.', falle: 'Mehr Kraft hilft nicht. Das Ruckeln kommt vom Unterschied zwischen μ_H und μ_G.', bild: () => stickSlip() }),
    q('Welche Gleitführung mit schrägen Flächen kann nicht abheben und wird mit einer Keilleiste nachgestellt?', 'Schwalbenschwanzführung',
      'Oben breiter als unten. Geschlossene Führung, gegen Abheben gesichert.',
      { bsp: 'Querschlitten der Drehmaschine.', bild: () => fuehrungQuer('schwalbe', { leiste: true, name: true }) }),
    q('Welche V-förmige Gleitführung zentriert sich durch das Eigengewicht?', 'Prismenführung',
      'Die schrägen Flächen richten den Schlitten seitlich aus. Offene Führung: nur das Gewicht hält den Schlitten unten.',
      { falle: 'Offen = nicht gegen Abheben gesichert.', bild: () => fuehrungQuer('prisma', { name: true }) }),
    q('Mit welchem Teil stellt man das Spiel einer Gleitführung nach?', 'Keilleiste',
      'Ein Keil mit Stellschraube wird nachgeschoben und nimmt das Spiel aus der Führung.' ),
    q('Bei welcher Schmierung drückt eine Pumpe Öl zwischen die Flächen, sodass sie schon im Stillstand tragen?', 'Hydrostatische Schmierung',
      'Der Öldruck kommt von aussen (Pumpe). Kein Verschleiss, kein Stick-Slip, auch bei kleinster Geschwindigkeit.',
      { merk: 'Hydrostatisch = Pumpe. Hydrodynamisch = Bewegung baut den Druck auf.' }),
    q('Bei welcher Schmierung zieht erst die Bewegung das Öl in einen Keilspalt und baut so den Druck auf?', 'Hydrodynamische Schmierung',
      'Erst ab einer gewissen Geschwindigkeit schwimmt das Teil auf. Beim Anfahren herrscht Mischreibung.',
      { falle: 'Im Stillstand trägt der Ölfilm nicht.' }),
    q('Welches Element wandelt eine Drehung fast reibungsfrei in eine Längsbewegung um?', 'Kugelgewindetrieb',
      'Kugeln laufen zwischen Spindel und Mutter und werden zurückgeführt. Spielfrei vorgespannt.',
      { bsp: 'Vorschubachsen von CNC-Maschinen: v_f = n · P.', bild: () => kugelgewinde({ P: 'P' }) }),
    q('Welches Linearlager läuft mit umlaufenden Kugelreihen auf einer Rundwelle?', 'Kugelbüchse',
      'Linearkugellager: wenig Reibung, kein Stick-Slip. Die Welle muss gehärtet und geschliffen sein.' ),
  ],
};

BEGRIFFE_MASCHINEN.getriebe.push(...BEGRIFFE_MW);
BEGRIFFE_MASCHINEN.wellen.push(...ML.BEGRIFFE_MW_WELLEN);
BEGRIFFE_MASCHINEN.lagerarten.push(...ML.BEGRIFFE_MW_LAGER);
BEGRIFFE_MASCHINEN.lagerarten.push(...BEGRIFFE_ABGLEICH);
BEGRIFFE_MASCHINEN.fuehrungen.push(...ML.BEGRIFFE_MW_FUEHRUNGEN);
BEGRIFFE_MASCHINEN.zahnrad.push(...BEGRIFFE_ZM);
BEGRIFFE_MASCHINEN.zahnrad.push(...BEGRIFFE_ZR);
BEGRIFFE_MASCHINEN.uebersetzung.push(...BEGRIFFE_UR);
