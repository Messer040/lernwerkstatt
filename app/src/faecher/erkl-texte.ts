// Standardtexte der Bild-Erklärung pro Kapitel («So liest du das Bild», Alltag, Falle, Für den Test).
// Gelten für jede Aufgabe ohne eigene Erklärung. Aufbau wie im alten Trainer (EK/ERKL).
import type { ErklTexte } from '../core/types';
import { f, l, m, r, v } from '../core/text';

const KRAFT = `${f('Magenta Pfeil')}: eine Kraft. Die Länge zeigt den Betrag, die Spitze die Richtung.`;
const RES = `${r('Violetter Pfeil')}: die Resultierende. Sie ersetzt alle Kräfte zusammen.`;
const LAENGE = `${l('Blau')}: Längen, Abstände und Hebelarme.`;
const MOMENT = `${m('Grün')}: Drehmomente und Drehsinn.`;
const ENERGIE = `${v('Orange')}: Geschwindigkeit, Arbeit, Energie, Leistung.`;
const GESTELL = 'Grau schraffiert: festes Gestell, Wand oder Boden.';
const MASS = `${l('Blaue Zahlen')}: Masse und Abmasse. Schmale Linien: Mass- und Masshilfslinien.`;
const KANTE = 'Breite schwarze Linien: sichtbare Körperkanten. Strichpunktlinie: Mittellinie.';
const GPS = 'Rahmen mit Feldern: Toleranzindikator (Symbol, Toleranzwert, Bezüge von links nach rechts).';

export const ERKL: Record<string, ErklTexte> = {
  // ---------------- Physik ----------------
  addieren: {
    lesen: [KRAFT, RES, 'Lageplan: So greifen die Kräfte am Bauteil an.', 'Kräfteplan: Dort hängt man die Pfeile massstäblich aneinander.'],
    alltag: 'Zwei Personen schieben ein Auto an. Schieben beide in dieselbe Richtung, helfen sich ihre Kräfte.',
    falle: 'Beträge einfach addieren, obwohl die Kräfte nicht auf derselben Linie liegen.',
    test: 'Gleiche Linie: addieren oder abziehen. Rechter Winkel: F_R = √(F_1² + F_2²). Sonst: Kräfteplan oder Komponenten.',
  },
  zerlegen: {
    lesen: [`${f('Kräftiger Pfeil')}: die gegebene Kraft. Sie ist die Hypotenuse.`, `${f('Helle Pfeile')}: die Teilkräfte. Zusammen ersetzen sie die gegebene Kraft.`, 'Gestrichelte Linien: Wirkungslinien und Hilfslinien.', LAENGE],
    alltag: 'Du ziehst einen Schlitten an einer schrägen Schnur. Ein Teil der Kraft zieht vorwärts, der andere hebt ihn leicht an.',
    falle: 'sin und cos vertauschen. Die Teilkraft am Winkel ist die Ankathete: F · cos α.',
    test: 'Ankathete = F · cos α, Gegenkathete = F · sin α. Bei zwei Streben: Krafteck mit den Wirkungslinien der Streben schliessen.',
  },
  dreh: {
    lesen: [KRAFT, LAENGE, MOMENT, 'Grüner Ring: Drehpunkt D.'],
    alltag: 'Eine Wippe: Ein leichtes Kind weit aussen hält ein schweres Kind nahe am Drehpunkt im Gleichgewicht.',
    falle: 'Den Hebelarm schräg messen. Er steht immer senkrecht zur Wirkungslinie der Kraft.',
    test: 'M = F · l, l senkrecht zur Wirkungslinie. Gleichgewicht: ΣM↻ = ΣM↺.',
  },
  wand: {
    lesen: [KRAFT, RES, LAENGE, GESTELL],
    alltag: 'Ein Regal an der Wand: Oben ziehen die Schrauben aus der Wand, unten drückt die Konsole dagegen.',
    falle: 'Vergessen, dass oben Zug und unten Druck wirkt. Das Moment der Last muss die Wand aufnehmen.',
    test: 'Drehpunkt an der unteren Auflage wählen. ΣM = 0 ergibt die Zugkraft oben, ΣF = 0 die übrigen Kräfte.',
  },
  lager: {
    lesen: [KRAFT, LAENGE, MOMENT, 'Grüner Ring: gewählter Drehpunkt. Dreieck: Festlager A, Dreieck mit Rollen: Loslager B.'],
    alltag: 'Zwei Personen tragen ein Brett mit einer Kiste. Wer näher an der Kiste ist, trägt mehr.',
    falle: 'Kraft mal Hebelarm (ein Moment) für die Lagerkraft halten. Man teilt noch durch den Hebelarm der gesuchten Kraft.',
    test: 'Drehpunkt in ein Lager. Gesuchte Kraft im anderen Lager. ΣM↻ = ΣM↺. Dann ↑F = ↓F: F_A + F_B = F_1 + F_2 + … .',
  },
  kette: {
    lesen: [KRAFT, RES, LAENGE, MOMENT],
    alltag: 'Wie eine Dominokette: Das Resultat des ersten Schritts stösst den nächsten an.',
    falle: 'Ein Zwischenresultat runden und dann weiterrechnen. Mit dem genauen Wert weiterrechnen.',
    test: 'Zuerst die Kette der Schritte aufschreiben. Jedes Zwischenresultat benennen und mit Einheit notieren.',
  },
  umfang: {
    lesen: [`${f('Magenta')}: Kräfte, z. B. Umfangskraft F_u.`, MOMENT, `${l('Blau')}: Durchmesser und Längen.`],
    alltag: 'Am Velo: Kleiner Gang vorne und grosser hinten gibt viel Kraft am Rad, aber wenig Tempo.',
    falle: 'Mit i multiplizieren statt dividieren. Die langsame Welle hat immer das grössere Drehmoment.',
    test: 'M = F_u · d : 2, d = m · z, M_2 = i · M_1, n_2 = n_1 : i, i = z_2 : z_1.',
  },
  reibung: {
    lesen: [`${f('Magenta')}: Kräfte, z. B. F_N und F_R.`, MOMENT, `${l('Blau')}: Längen und Durchmesser.`, GESTELL],
    alltag: 'Eine schwere Kiste losreissen ist schwerer, als sie weiterzuschieben.',
    falle: 'F_G statt F_N einsetzen, obwohl die Fläche schräg ist.',
    test: 'F_R = μ · F_N. Reibmoment M_R = F_R · r. Rollreibung F_R = f · F_N : r.',
  },
  arbeit: {
    lesen: [ENERGIE, KRAFT, `${l('Blau')}: Wege und Höhen.`],
    alltag: 'Ein Velo, das bergab rollt, wandelt Höhe in Tempo um.',
    falle: 'v in km/h statt m/s einsetzen oder mm statt m.',
    test: 'W = F · s, W_p = F_G · h, W_k = m · v² : 2, Feder W = R · s² : 2. Einheit: 1 J = 1 N · m.',
  },
  leistung: {
    lesen: [ENERGIE, 'Breite Pfeile: zugeführte Leistung. Schmale Pfeile: abgegebene Leistung und Verluste.'],
    alltag: 'Ein Velofahrer, der schneller den Berg hinauffährt, leistet mehr, auch wenn die Arbeit gleich bleibt.',
    falle: 'Wirkungsgrade addieren. Mehrere Wirkungsgrade multipliziert man.',
    test: 'P = W : t, P = F · v, P = M · 2 · π · n, η = P_2 : P_1. Gesamtwirkungsgrad η = η_1 · η_2 · … .',
  },
  maschinen: {
    lesen: [KRAFT, LAENGE, 'Gelb: die Last.', GESTELL],
    alltag: 'Eine Rampe statt einer Treppe: Der Weg wird länger, die Kraft kleiner.',
    falle: 'Die Kraft sparen und den Weg vergessen. Die Arbeit bleibt gleich (goldene Regel).',
    test: 'Goldene Regel: F_1 · s_1 = F_2 · s_2. Flaschenzug: F = F_G : n (n tragende Seile).',
  },
  beschleunigung: {
    lesen: [KRAFT, ENERGIE, 'Im v-t-Diagramm: Die Steigung ist die Beschleunigung, die Fläche der Weg.'],
    alltag: 'Im Lift spürst du dich beim Anfahren nach oben schwerer, beim Bremsen leichter.',
    falle: 'g vergessen oder die Masse in g statt kg einsetzen.',
    test: 'F = m · a, F_G = m · g mit g = 9,81 m/s². Einheit: 1 N = 1 kg · m/s².',
  },
  bewegungen: {
    lesen: [ENERGIE, `${l('Blau')}: Wege, Durchmesser, Längen.`, MOMENT],
    alltag: 'Am Karussell fahren die äusseren Pferde viel schneller als die inneren, obwohl alle gleich oft herumkommen.',
    falle: 'Den Durchmesser in mm einsetzen. Dann wird v 1000-mal zu gross.',
    test: 'v = s : t. Umfangsgeschwindigkeit v = π · d · n. Vorschub v_f = f · n.',
  },
  biegen: {
    lesen: [`${l('Blau')}: Schenkellängen, Radius, Dicke.`, 'Strichpunktlinie: neutrale Faser. Dort bleibt die Länge beim Biegen gleich.'],
    alltag: 'Ein Buch biegen: Aussen werden die Seiten gestreckt, innen gestaucht. In der Mitte bleibt die Länge.',
    falle: 'Mit dem Innenradius statt mit dem Radius der neutralen Faser rechnen.',
    test: 'Gestreckte Länge = Summe der geraden Teile + Bogenlänge der neutralen Faser (grosser Radius). Kleiner Radius: Summe der Aussenmasse − n · v.',
  },
  knobel: {
    lesen: [KRAFT, LAENGE, MOMENT, ENERGIE],
    alltag: 'Wie ein Rätsel: Zuerst überlegen, welche Grösse gleich bleibt. Dann rechnen.',
    falle: 'Gleich losrechnen. Zuerst entscheiden: Gleichgewicht der Momente, der Kräfte oder Energie-Erhaltung?',
    test: 'Gleichgewicht: ΣF = 0 und ΣM = 0. Ohne Verluste: Energie am Anfang = Energie am Ende.',
  },
  // ---------------- Englisch ----------------
  fertigung: {
    lesen: ['Grau: Werkstück. Schwarz: Futter. Dunkelgrau: Drehmeissel.', `${v('Orange')}: Vorschub und Drehsinn.`, 'Strichpunktlinie: Drehachse.'],
    alltag: 'Wie ein Kochrezept auf Englisch: Du kennst das Kochen schon, du musst nur die Wörter verstehen.',
    falle: 'Nur übersetzen und das Fachwissen vergessen. Die Frage verlangt immer auch eine fachliche Antwort.',
    test: 'Zuerst das Verb verstehen (Match, Determine, Calculate, Project), dann fachlich antworten.',
  },
  // ---------------- Elektrotechnik ----------------
  grundgroessen: {
    lesen: ['Grüner Pfeil: Strom. Blau: Längen und Masse.', 'Kreis rechts neben dem Draht: Querschnitt, vergrössert.', 'Oranger Rahmen: Darauf kommt es in diesem Schritt an. Violetter Kasten: Resultat.'],
    alltag: 'Wie Wasser in einem Schlauch: Ein dünner, langer Schlauch bremst mehr als ein kurzer, dicker. Genauso hat ein dünner, langer Draht mehr Widerstand.',
    falle: 'Den Durchmesser statt der Fläche einsetzen. In J = I : A und R = ρ · l : A steht immer die Fläche A = π · d² : 4.',
    test: 'Immer geg / ges / Formel / Einsetzen mit Einheit / Resultat. Merkwert: 100 m Kupfer mit 1 mm² ≈ 1,8 Ω.',
  },
  reihe: {
    lesen: ['Rechtecke: Widerstände. Kreis mit Strich: Spannungsquelle.', 'Pfeile neben den Bauteilen: Teilspannungen. Pfeil auf der Leitung: Strom.'],
    alltag: 'Wie eine Wasserleitung mit mehreren Engstellen hintereinander: Überall fliesst gleich viel Wasser, der Druck fällt Stück für Stück.',
    falle: 'Teilspannungen gleich gross annehmen. Am grösseren Widerstand fällt die grössere Spannung ab.',
    test: 'Reihe: I überall gleich, R = R_1 + R_2 + …, U = U_1 + U_2 + … . U_1 : U_2 = R_1 : R_2.',
  },
  parallel: {
    lesen: ['Rechtecke: Widerstände. Kreis mit Strich: Spannungsquelle.', 'Punkte: Knoten. Dort teilt sich der Strom.'],
    alltag: 'Mehrere Wasserhähne an einer Leitung: Jeder Hahn hat den gleichen Druck, die Ströme addieren sich.',
    falle: 'Widerstände addieren. Parallel wird der Ersatzwiderstand kleiner als der kleinste Einzelwiderstand.',
    test: 'Parallel: U überall gleich, I = I_1 + I_2 + …, 1 : R = 1 : R_1 + 1 : R_2 + … .',
  },
  relais: {
    lesen: ['Grüne, dicke Linie: Hier fliesst Strom. Schwarz: kein Strom.', 'Blauer Pfeil: Gesamtspannung U. Magenta: Teilspannung an Spule oder Rv.', 'Oranger Rahmen: Darauf kommt es in diesem Schritt an. Violetter Kasten: Resultat.'],
    alltag: 'Wie eine schwere Tür mit Magnethalter: Zum Heranziehen braucht der Magnet viel Kraft. Liegt die Tür einmal an, hält sie schon ein schwacher Magnet.',
    falle: 'Rv = U : I_h rechnen und die Spule vergessen. U : I_h ist der ganze Kreis. Rv = U : I_h − U : I_an.',
    test: 'Anziehen: R_Sp = U : I_an (Rv überbrückt). Halten: Rv = U : I_h − R_Sp. S1 (Aus) ist ein Öffner in Reihe und hat Vorrang.',
  },
  masche: {
    lesen: ['Rechtecke: Widerstände. Kreise: Spannungsquellen mit Pfeil für die Richtung.', 'Umlaufpfeil: die gewählte Umlaufrichtung der Masche.'],
    alltag: 'Eine Wanderung im Kreis: Bergauf und bergab heben sich auf, wenn du wieder am Start bist.',
    falle: 'Vorzeichen der Quellen vergessen. Quellen gegen die Umlaufrichtung zählen negativ.',
    test: 'Maschenregel: Die Summe aller Spannungen in einer Masche ist null. Erst Umlaufrichtung festlegen.',
  },
  // ---------------- Maschinentechnik ----------------
  getriebe: {
    lesen: ['Kreise und Rechtecke: Zahnräder in Ansicht und Schnitt.', 'Strichpunktlinien: Wellenachsen. Daran erkennt man ihre Lage zueinander.'],
    alltag: 'Am Velo liegen die Achsen von Tretlager und Hinterrad parallel. Bei einem Handbohrer stehen sie rechtwinklig.',
    falle: 'Kegelrad und Schneckengetriebe verwechseln. Beide lenken die Drehung meist um 90° um. Beim Kegelrad schneiden sich die Achsen, bei der Schnecke kreuzen sie sich.',
    test: 'Parallele Achsen: Stirnräder. Sich schneidende Achsen: Kegelräder. Gekreuzte Achsen: Schnecke, Schraubenräder.',
  },
  zahnrad: {
    lesen: [`${l('Blau')}: Durchmesser d, d_a, d_f und Teilung p.`, 'Strichpunktkreis: Teilkreis.'],
    alltag: 'Zahnräder sind wie zwei Kämme, die ineinandergreifen. Gleich grosse Zähne passen nur bei gleichem Modul.',
    falle: 'Kopfkreis und Teilkreis verwechseln. d = m · z, der Kopfkreis ist um 2 · m grösser.',
    test: 'd = m · z, d_a = d + 2 · m, d_f = d − 2,5 · m, p = π · m, a = (d_1 + d_2) : 2.',
  },
  uebersetzung: {
    lesen: ['Kreise: Zahnräder, die Zahl gibt die Zähnezahl z.', `${m('Grün')}: Drehzahl und Drehmoment.`],
    alltag: 'Am Velo dreht das kleine Ritzel hinten schneller als das grosse Kettenblatt vorne.',
    falle: 'i = z_1 : z_2 statt z_2 : z_1. Das grosse Rad dreht langsamer.',
    test: 'i = z_2 : z_1 = n_1 : n_2. Mehrstufig: i = i_1 · i_2. Das Zwischenrad ändert nur den Drehsinn.',
  },
  wellen: {
    lesen: ['Blau-grau: Welle oder Achse aus Stahl.', 'Kästchen mit Kreuz: Lager.', `${m('Grün')}: Drehmoment.`, 'Magenta: Kräfte und Kraftverlauf.', 'Strichpunktlinie: Mittellinie.'],
    alltag: 'Velo: Die Tretkurbel-Welle leitet dein Drehmoment weiter. Das Vorderrad dreht nur auf seiner Achse.',
    falle: 'Achse = steht still. Falsch: Es gibt auch umlaufende Achsen, z. B. am Eisenbahnwagen.',
    test: 'Welle: Drehmoment, Torsion und Biegung. Achse: kein Drehmoment, vor allem Biegung. Kerben mit grossem Radius ausführen. Ein Festlager, ein Loslager.',
  },
  lagerarten: {
    lesen: ['Schraffiert: Lagerringe und Gehäuse im Schnitt.', 'Hell: Wälzkörper (Kugel, Rolle).', 'Strichpunktlinie: Wellenachse.', 'Magenta: Kräfte (F_r radial, F_a axial), gestrichelt: Drucklinie.'],
    alltag: 'Velo: In der Nabe laufen Kugellager. Sie tragen dein Gewicht (radial) und halten das Rad seitlich (axial).',
    falle: 'Kegelrollenlager und Axial-Pendelrollenlager verwechseln. Stehen die Ringe als Scheiben quer zur Achse, ist es ein Axiallager.',
    test: 'Radial = quer, axial = längs. Zylinderrollen- und Nadellager: nur radial. Festlager: beide Ringe axial gesichert, Loslager: ein Ring verschiebbar.',
  },
  fuehrungen: {
    lesen: ['Schraffiert: Bett (steht).', 'Stahlblau: Schlitten (fährt).', 'Blau dick: Berührflächen.', 'Magenta: Kräfte, Orange: Bewegung.', 'Gelb: Keilleiste oder Ölfilm.'],
    alltag: 'Eine Schublade mit Kugelauszug läuft leicht. Eine alte Holzschublade klemmt und springt: Stick-Slip.',
    falle: 'Hydrodynamisch und hydrostatisch verwechseln. Dynamisch: Bewegung macht den Druck. Statisch: Pumpe macht den Druck.',
    test: 'Stick-Slip: Haftreibung > Gleitreibung. Schwalbenschwanz: kann nicht abheben, Keilleiste zum Nachstellen. Kugelgewindetrieb: v_f = n · P.',
  },
  // ---------------- Werkstofftechnik ----------------
  haerten: {
    lesen: ['Kurve: Temperatur über der Zeit.', 'Waagrechte Linien: wichtige Temperaturen (z. B. Härtetemperatur).'],
    alltag: 'Wie beim Schmied: Glühend heiss machen, dann im Wasser abschrecken. Das Teil wird hart, aber spröde.',
    falle: 'Glühen und Härten verwechseln. Glühen macht weich und spannungsarm, Härten macht hart.',
    test: 'Härten = erwärmen auf Härtetemperatur, halten, abschrecken. Glühen = erwärmen, halten, langsam abkühlen.',
  },
  vergueten: {
    lesen: ['Kurven im Vergütungsschaubild: Festigkeit und Dehnung über der Anlasstemperatur.', 'Senkrechte Linie: gewählte Anlasstemperatur.'],
    alltag: 'Wie ein Bogen aus Holz: nicht zu hart (bricht) und nicht zu weich (biegt sich). Vergüten sucht die Mitte.',
    falle: 'Anlassen mit Glühen verwechseln. Anlassen folgt direkt nach dem Härten.',
    test: 'Vergüten = Härten + Anlassen bei hoher Temperatur. Höhere Anlasstemperatur: weniger Festigkeit, mehr Zähigkeit.',
  },
  korrosion: {
    lesen: ['Zwei Metalle: das unedlere oben in der Spannungsreihe korrodiert.', 'Tropfen: Elektrolyt (Wasser, Salzwasser).'],
    alltag: 'Ein Velo im Winter: Salzwasser lässt Stahl viel schneller rosten.',
    falle: 'Glauben, das edlere Metall rostet. Es ist immer das unedlere.',
    test: 'Korrosion braucht Metall, Elektrolyt und Sauerstoff. Bei zwei Metallen löst sich das unedlere auf.',
  },
  festigkeit: {
    lesen: ['Magenta Pfeile: Kräfte. Blau: Masse. Grün: Momente (Biegemoment, Torsionsmoment).', 'Orange: die tragende Fläche (Querschnitt, Auflagefläche oder Scherfläche).', 'Violetter Kasten: Resultat des Schritts.'],
    alltag: 'Wie Menschen, die eine schwere Kiste tragen: Je mehr Hände (Fläche), desto weniger muss jede Hand (Spannung) halten.',
    falle: 'Kreisfläche ohne Quadrat (π · d : 4) oder kN statt N. Prüfe jede Fläche kurz mit S ≈ 0,8 · d². Biegung: W = π · d³ : 32, Torsion: W_p = π · d³ : 16.',
    test: 'Immer geg / ges / Formel / Einsetzen mit Einheit / Resultat. Alles in N und mm², dann kommt N/mm² heraus.',
  },
  beanspruchung: {
    lesen: [KRAFT, 'Schraffierte Fläche: der belastete Querschnitt.'],
    alltag: 'Ein Seil hält eine Last ruhig gut. Ruckt man ständig daran, reisst es früher.',
    falle: 'σ_lim direkt als zulässige Spannung nehmen. Man teilt noch durch die Sicherheit ν.',
    test: 'σ_zul = σ_lim : ν. Ruhend, schwellend, wechselnd: Die Grenzspannung sinkt in dieser Reihenfolge.',
  },
  teiler: {
    lesen: ['Blau: Gesamtspannung U der Quelle.', 'Magenta: abgegriffene Teilspannung U2 (zwischen Abgriff und unten).', 'Grün: Ströme (Querstrom durch R2, Laststrom zur Last).', 'Senkrechte Kästchen: Widerstände, RL = Last.'],
    alltag: 'Wie ein Wasserfall in zwei Stufen: Die Höhe teilt sich auf beide Stufen auf. Die grössere Stufe hat den grösseren Anteil.',
    falle: 'U1 und U2 verwechseln oder die Last parallel zu R2 vergessen.',
    test: 'Unbelastet: U2 = U · R2 : (R1 + R2). Belastet: zuerst R2 ‖ RL, dann gleich rechnen. U2L ist immer kleiner als U2.',
  },
  einheiten: {
    lesen: ['Zuerst alles in Grundeinheiten umrechnen, dann einsetzen.'],
    alltag: 'Wie beim Geld: Franken und Rappen. Wer 250 Rappen als 250 Franken liest, liegt um den Faktor 100 daneben.',
    falle: 'mm statt m beim Drehmoment, bar nicht in N/mm², Flächenfaktor nicht quadriert.',
    test: 'Vor jeder Rechnung die Einheiten angleichen. Am Schluss prüfen: Ist die Grössenordnung realistisch?',
  },
  // ---------------- Zeichnungstechnik ----------------
  normteile: {
    lesen: ['Kleine Zeichnungen mit Nummern: die Teile, nach denen gefragt wird.', 'Schraffur: geschnittenes Material.'],
    alltag: 'Wie im Baumarkt: Für jede Aufgabe gibt es die passende Schraube. Im Katalog findest du sie über die Normnummer.',
    falle: 'Kunststoff-Sicherungsmuttern bei hoher Temperatur oder Holz- und Blechschrauben verwechseln.',
    test: 'Normnummer und Funktion zusammen lernen. Drehende Welle: Wellendichtring, ruhende Fuge: O-Ring.',
  },
  flzeichnung: {
    lesen: ['Ganze Teilzeichnung auf A4 mit Schriftfeld (Normschrift).', 'Toleranzrahmen mit Pfeil auf das tolerierte Element.', 'Schwarzes Dreieck mit Buchstabe: Bezug.', 'Blaue Nummern: Rahmen, die du prüfen sollst. Antippen vergrössert das Bild.'],
    alltag: 'Wie eine Bauanleitung mit Prüfstempeln: Jeder Rahmen sagt, was der Prüfer messen muss und woran.',
    falle: 'Formtoleranz mit Bezug, Lauftoleranz ohne Bezug, ⌀ vor dem Wert bei einer Fläche.',
    test: 'Form nie Bezug, Lauf/Richtung immer. Pfeil an Kontur = Fläche, in Masslinie = Achse. ⌀ nur bei Zylinderzone.',
  },
  stueckliste: {
    lesen: ['Tabelle: Stückliste, Kopfzeile zuunterst über dem Schriftfeld.', 'Blaue Kreise mit Zahl: Positionsnummern.', 'Blau: Masse. Gelb: Werkstück oder Haltestück.'],
    alltag: 'Wie ein Kochrezept: Die Zutatenliste (Stückliste) nennt jede Zutat mit Menge, die Anleitung (Zeichnung) zeigt, wie alles zusammengehört.',
    falle: 'Benennung in der Mehrzahl schreiben oder die Normnummer weglassen. Bei Festigkeitsklassen Rm und Re verwechseln.',
    test: 'Einzahl, Normnummer, Pos. 1 unten. Rm = a · 100, Re = a · b · 10. Höchstspiel = ES − ei.',
  },
  oberflaeche: {
    lesen: ['Haken-Symbol: Spitze zeigt von aussen auf die Fläche.', 'Querstrich = spanend, Kreis = spanlos, offen = frei.', 'Unter der langen Linie: Kennwert (Ra), darüber: Verfahren.', 'Blaue Nummern: Stellen, die du prüfen sollst.'],
    alltag: 'Wie Schleifpapier: Grobes Papier hinterlässt tiefe Kratzer (grosser Ra), feines Papier eine glatte Fläche (kleiner Ra).',
    falle: 'Ra in mm statt µm schreiben oder Gewinde und gebohrte Löcher mit einem Symbol versehen.',
    test: 'Querstrich spanend, Kreis spanlos, offen frei. Ra in µm. Kein Symbol bei Gewinde, Fase, Senkung, gebohrtem Loch.',
  },
  messen: {
    lesen: ['Silberne Teile: Messflächen, Hülse und Trommel. Messing: Ratsche und Rändel.', 'Hülse oben: ganze mm, unten: halbe mm. Trommel: 50 Striche = 0,01 mm.', 'Messuhr: Zeiger rechts von 0 = Plus, links von 0 = Minus.', 'Messschieber: Nullstrich des Nonius = Komma, gelbe Marke = Striche decken sich.', 'Blau: gemessene Längen und Messwerte. Schraffiert: unsicherer Bereich ± U.'],
    alltag: 'Wie beim Wägen mit einer Küchenwaage auf «Tara»: Du stellst auf den Stapel auf 0 und siehst nur noch, wie viel mehr oder weniger das Werkstück ist.',
    falle: 'Den halben mm unten auf der Hülse vergessen, die Trommel als 0,1 mm lesen, das Vorzeichen der Messuhr verdrehen oder beim Nonius die Striche statt der Zehntel zählen.',
    test: 'Messschraube: Hülse (mit halbem mm) + Trommelstrich · 0,01 mm. Messuhr: Istmass = Stapel + Anzeige mit Vorzeichen. Fähig: U ≤ 0,1 · T.',
  },
  federnKeilwellen: {
    lesen: ['Blau gefüllt: Federdraht (wie im Tabellenbuch). Zickzack = Sinnbild der Schraubenfeder.', 'Breite Volllinie: Aussen-Ø und Kanten. Schmale Volllinie: Fusskreis.', 'Schmale Strichpunktlinie: Mittellinie und Teilkreis (nur bei Evolventen- und Kerbverzahnung).', 'Blau: Hinweislinie mit Profilsymbol und Masse.'],
    alltag: 'Wie Kugelschreiberfeder (Druckfeder), Trampolinfeder (Zugfeder mit Ösen) und Wäscheklammer (Drehfeder).',
    falle: 'Gleichsinnig und wechselsinnig verwechseln. Bei der Keilwelle einen Teilkreis zeichnen: den gibt es nur bei der Zahnwelle.',
    test: 'Ösen = Zugfeder, Schenkel = Drehfeder. ⌀ runder, □ quadratischer Draht. Rechteck-Symbol = gerade Flanken, Trapez = Evolvente/Kerb.',
  },
  schweissen: {
    lesen: ['Schwarz: Schweissnaht (Schweissgut). Schraffiert: geschnittene Bleche.', 'Pfeillinie mit Spitze auf den Stoss, daran die Bezugs-Volllinie, darunter die Bezugs-Strichlinie.', 'Symbol auf der Volllinie = Pfeilseite, an der Strichlinie = Gegenseite.', 'Blau: Masse a, z, l, e und Nummern.'],
    alltag: 'Wie eine Wegbeschreibung mit Pfeil: «Hier, auf dieser Seite der Strasse» (Volllinie) oder «gegenüber» (Strichlinie).',
    falle: 'Pfeilseite und Gegenseite verwechseln. a und z vertauschen: a ist die Höhe und kleiner als z.',
    test: 'Volllinie = Pfeilseite, Strichlinie = Gegenseite. z = a · √2. Unterbrochen: a ◺ n × l (e).',
  },
  zahnraeder: {
    lesen: ['Breite Volllinie: Kopfkreis und sichtbare Kanten; im Schnitt auch die Fusslinie.', 'Schmale Strichpunktlinie: Teilkreis (und Kette). Er ragt über den Umriss hinaus.', 'Schmale Strichlinie: verdeckter Kopf im Eingriff.', 'Schraffur: Radkörper im Schnitt. Die Zähne bleiben weiss.', 'Blaue Kreise mit Zahl: Angaben 1–7 wie im Tabellenbuch.'],
    alltag: 'Wie zwei Velopneus, die aneinander abrollen: Sie berühren sich an einer Stelle. Beim Zahnrad sind das die Teilkreise.',
    falle: 'Fusskreis in der Ansicht zeichnen oder die Zähne im Schnitt schraffieren.',
    test: 'Kopfkreis breit, Teilkreis Strichpunkt, Fusskreis in der Ansicht weg. Im Eingriff berühren sich die Teilkreise.',
  },
  gewinde: {
    lesen: [KANTE, 'Schmale Volllinie: Gewindegrund (aussen der Kern, innen der Aussendurchmesser).', 'Schmaler ¾-Kreis in der Seitenansicht: Gewindegrund. Die Fase fehlt dort.', 'Schraffur: geschnittenes Material, beim Innengewinde bis zur breiten Linie.'],
    alltag: 'Wie bei einem Glas mit Schraubdeckel: Was du anfassen kannst (die Spitzen der Gänge), ist breit. Was tiefer liegt (der Grund), ist schmal.',
    falle: 'Innen und aussen verwechseln. Aussen ist der Kern schmal, innen der Aussendurchmesser.',
    test: 'Breit ist immer die Kante, die man sieht (Spitzen der Gänge). Schmal der Gewindegrund, in der Seitenansicht als ¾-Kreis.',
  },
  zusammen: {
    lesen: [KANTE, 'Schraffierte Flächen: geschnittene Teile. Andere Richtung oder anderer Abstand = anderes Teil.', 'Weisse Flächen: Teile, die man längs nicht schneidet (Welle, Schraube, Passfeder, Kugeln).', 'Blaue Kreise mit Zahl: Positionsnummern.'],
    alltag: 'Wie ein Brot, das du aufschneidest: Die Schnittfläche zeigt, was innen ist. Eine Wurst im Brot schneidest du mit, ein Stück Draht würdest du einfach ganz zeigen.',
    falle: 'Sicherungsring und Dichtungsring verwechseln. Der Dichtungsring sitzt im Deckel und hat eine Lippe, der Sicherungsring sitzt in einer Nut auf der Welle.',
    test: 'Teil am Ort erkennen: Lager = Wälzkörper zwischen Ringen, Dichtung = Lippe im Deckel, Passfeder = längs zwischen Welle und Nabe, Sicherungsring = quer in einer Nut.',
  },
  bemassung: {
    lesen: [MASS, KANTE, 'Masspfeile berühren die Masshilfslinien. Die Masszahl steht über der Masslinie.'],
    alltag: 'Eine Wegbeschreibung: Jede Angabe nur einmal, sonst widersprechen sich zwei Angaben.',
    falle: 'Ein Mass doppelt angeben (geschlossene Masskette). Ein Mass der Kette bleibt offen.',
    test: 'Jedes Mass genau einmal, in der Ansicht, in der die Form am deutlichsten ist. Funktionsmasse direkt bemassen.',
  },
  passungen: {
    lesen: [MASS, 'Hellviolettes Feld: Toleranzfeld der Bohrung. Hellblaues Feld: Toleranzfeld der Welle.', 'Dicke Linie: Nulllinie = Nennmass. Abmasse zählen nach oben positiv, nach unten negativ.'],
    alltag: 'Ein Deckel auf einer Dose: Mit etwas Spiel geht er leicht drauf, mit Übermass muss man drücken.',
    falle: 'Grenzmasse falsch paaren. Höchstspiel = grösste Bohrung − kleinste Welle.',
    test: 'Grenzmass = Nennmass + Abmass. Spiel = Bohrung − Welle: S_max = ES − ei, S_min = EI − es.',
  },
  gps: {
    lesen: [MASS, KANTE, 'Kürzel neben dem Mass (z. B. LP, GG, Ⓔ): Spezifikationsmodifikatoren.'],
    alltag: 'Ein Kochrezept ohne Mengenangabe ist mehrdeutig. ISO GPS sagt genau, wie ein Mass gemeint und geprüft ist.',
    falle: 'Glauben, ein Mass legt auch die Form fest. Ohne Ⓔ gilt das Unabhängigkeitsprinzip.',
    test: 'Unabhängigkeitsprinzip (ISO 8015): Mass und Form sind unabhängig. Standard beim Grössenmass: Zweipunktmass LP.',
  },
  gps2: {
    lesen: [MASS, KANTE, GPS],
    alltag: 'Mit dem Messschieber an zwei Punkten messen ist etwas anderes als mit einem Lehrring über das ganze Teil prüfen.',
    falle: 'Modifikatoren übersehen. Sie ändern, wie gemessen und ausgewertet wird.',
    test: 'Zuerst lesen: Welches Merkmal? Welcher Modifikator? Welcher Bereich (ACS, ALS, /Länge)? Dann prüfen.',
  },
  geotol: {
    lesen: [GPS, 'Pfeil vom Indikator: zeigt auf das tolerierte Element.', 'Dreieck mit Buchstabe: Bezug.', KANTE],
    alltag: 'Ein Tisch kann genau 80 cm hoch sein und trotzdem wackeln. Die Form braucht eine eigene Toleranz.',
    falle: 'Fläche und Achse verwechseln. Pfeil in der Verlängerung der Masslinie: Achse. Pfeil auf der Fläche: Fläche.',
    test: 'Form ohne Bezug, Richtung, Ort und Lauf mit Bezug. ⌀ vor dem Wert: zylindrische Toleranzzone.',
  },
  bezuege: {
    lesen: ['Dreieck mit Buchstabe: Bezugselement.', GPS, KANTE],
    alltag: 'Ein Bild an der Wand ausrichten: zuerst an der Decke (Primär), dann an der Seitenwand (Sekundär).',
    falle: 'Die Reihenfolge der Bezüge vertauschen. Links steht der Primärbezug, er ist am wichtigsten.',
    test: 'Primärbezug: die Fläche, die die Lage am meisten bestimmt. Die Bezüge im Indikator sind nicht gleichberechtigt.',
  },
  werkstatt: {
    lesen: [GPS, 'Felder im Dialog: Symbol, Toleranz, Modifikatoren, Bezüge.'],
    alltag: 'Wie ein Formular: Jedes Feld hat seinen Platz. Erst die Reihenfolge, dann der Inhalt.',
    falle: 'Einen Bezug bei einer Formtoleranz setzen. Formtoleranzen haben nie einen Bezug.',
    test: 'Indikator von links nach rechts: Symbol | Toleranzwert mit Modifikatoren | Primär | Sekundär | Tertiär.',
  },
};
