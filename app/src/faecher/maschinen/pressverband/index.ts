// Kapitel «Pressverband und Nieten» (Buchpaket P6).
// Quellen: TB S. 51, RB S. 123 und 130–132, NA S. 98–112, Klausur 1 MT «Niet- und Pressverbindung».
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';

export const pressverband: Kapitel = {
  id: 'pressverband',
  title: 'Pressverband und Nieten',
  kurz: 'Längenänderung, Übermass, Fügetemperatur, Schrumpfen und Dehnen, Einpressen, Nietarten',
  formeln: [
    { name: 'Längenänderung', f: 'Δl = α_l · l_1 · Δt', g: 'Δl in mm, α_l Längenausdehnungskoeffizient in 1/K, l_1 Anfangslänge in mm, Δt Temperaturänderung in K. Endlänge l_2 = l_1 + Δl' },
    { name: 'Durchmesseränderung', f: 'Δd = α_l · d_1 · Δt', g: 'd_1 Anfangsdurchmesser in mm. Gilt für Wellen und für Bohrungen: Eine erwärmte Bohrung wird grösser' },
    { name: 'Temperaturänderung', f: 'Δt = t_2 − t_1', g: 't_1 Anfangstemperatur, t_2 Endtemperatur in °C. Eine Differenz von 1 °C ist 1 K' },
    { name: 'α_l (Rechenbuch Metall)', f: 'Stahl unlegiert 0,0000119 1/K', g: 'Gusseisen 0,0000105 · Aluminium 0,0000238 · CuZn-Legierung 0,0000185. Stahl legiert (Klausur) 0,0000161. Faustregel Stahl: 1,2 mm pro m und 100 K' },
    { name: 'Höchstübermass', f: 'Ü<sub>g</sub> = es − EI', g: 'Grösste Welle in kleinste Bohrung. Bücher (NA, RB, TB): P<sub>ÜH</sub> = EI − es, negativ geschrieben (Bohrung − Welle). Ü<sub>g</sub> positiv wie in der Klausur' },
    { name: 'Mindestübermass', f: 'Ü<sub>k</sub> = ei − ES', g: 'Kleinste Welle in grösste Bohrung. Bücher: P<sub>ÜM</sub> = ES − ei (negativ). Ü<sub>k</sub> positiv wie in der Klausur' },
    { name: 'Passtoleranz', f: 'Passtoleranz = Ü<sub>g</sub> − Ü<sub>k</sub>', g: 'Gleich Toleranz der Bohrung plus Toleranz der Welle' },
    { name: 'Fügetemperatur', f: 'Δd = Ü<sub>g</sub> + Fügespiel · Δt = Δd : (α_l · d_1)', g: 'Welle kühlen (Dehnen): t_2 = t_1 − Δt, d_1 = Höchstmass der Welle. Nabe erwärmen (Schrumpfen): t_2 = t_1 + Δt, d_1 = Mindestmass der Bohrung' },
    { name: 'Einpressen', f: 'Fase ≈ 5°, 2 … 3 mm · v ≤ 2 mm/s', g: 'Passflächen säubern und einfetten, Teile genau ausrichten' },
    { name: 'Flächenpressung am Niet', f: 'p = F : (n · d · s)', g: 'n Anzahl Niete, d Nietdurchmesser, s Blechdicke. A = d · s ist die gedrückte Fläche (Projektion)' },
  ],
  karten: [
    { id: 'laenge', title: 'Längen- und Durchmesseränderung', ziel: 'Du rechnest, wie viel ein Teil bei Erwärmung länger oder dicker wird, und schätzt es im Kopf.' },
    { id: 'uebermass', title: 'Übermass', ziel: 'Du berechnest Höchst- und Mindestübermass aus den Abmassen und wählst eine Übermasspassung.', hilfreich: ['laenge'] },
    { id: 'fuegen', title: 'Fügetemperatur', ziel: 'Du berechnest, wie warm die Nabe oder wie kalt die Welle für das Fügen sein muss.', hilfreich: ['laenge', 'uebermass'] },
    { id: 'pressen', title: 'Pressverbindung herstellen', ziel: 'Du weisst, wie man einpresst, schrumpft und dehnt, und wählst das passende Verfahren.', hilfreich: ['fuegen'] },
    { id: 'nieten', title: 'Nietverbindungen', ziel: 'Du nennst Vor- und Nachteile, erkennst Nietarten und rechnest die Flächenpressung am Niet.' },
  ],
  erkl: {
    lesen: [
      'Blaue Masse sind Längen und Durchmesser. Orange Zahlen sind Temperaturen.',
      'Hellblau gefüllt: gekühltes Teil. Hellorange gefüllt: erwärmtes Teil.',
      'Welle und Niet sind in der Ansicht gezeichnet, Nabe und Bleche im Schnitt (schraffiert).',
      'Toleranzfelder: Welle hellblau, Bohrung hellviolett, dazu die Nulllinie (Abmass 0). Die Pfeile zwischen den Feldern zeigen das Übermass.',
      'Die Masse sind stark überzeichnet. Sonst sähe man die µm nicht.',
    ],
    alltag: 'Ein Konfitürenglas mit klemmendem Deckel: Hältst du den Deckel unter heisses Wasser, wird er grösser und lässt sich drehen. So funktioniert auch das Schrumpfen einer Nabe.',
    falle: 'Das Fügespiel vergessen oder bei 0 °C statt bei Raumtemperatur starten. Und: Für die Fügetemperatur immer das Höchstübermass nehmen.',
    test: 'Δl = α_l · l_1 · Δt. Für die Fügetemperatur: Δd = Ü<sub>g</sub> + Fügespiel, Δt = Δd : (α_l · d_1), dann t_2 = t_1 ± Δt.',
  },
  begriffe: [
    { wort: 'Übermass', erkl: 'Die Welle ist vor dem Fügen grösser als die Bohrung. Der Unterschied heisst Übermass.', frage: 'Wie heisst der Unterschied, wenn die Welle vor dem Fügen grösser ist als die Bohrung?', bild: () => B.welleNabe({ zustand: 'raum', welle: 'Welle', nabe: 'Nabe (Schnitt)' }) },
    { wort: 'Höchstübermass', erkl: 'Grösste Welle in kleinste Bohrung: Ü<sub>g</sub> = es − EI.', frage: 'Welches Übermass entsteht, wenn die grösste Welle in die kleinste Bohrung kommt?', merk: 'Mit dem Höchstübermass rechnet man die Fügetemperatur.' },
    { wort: 'Mindestübermass', erkl: 'Kleinste Welle in grösste Bohrung: Ü<sub>k</sub> = ei − ES.', frage: 'Welches Übermass entsteht, wenn die kleinste Welle in die grösste Bohrung kommt?', merk: 'Das Mindestübermass bestimmt, ob der Sitz sicher hält.' },
    { wort: 'Fügespiel', erkl: 'Spiel, das beim Fügen zusätzlich bleiben soll. So klemmt das Teil nicht zu früh.', frage: 'Wie heisst das Spiel, das man beim Erwärmen oder Kühlen zusätzlich zum Übermass einrechnet?' },
    { wort: 'Schrumpfverbindung', erkl: 'Das Aussenteil wird erwärmt, aufgeschoben und schrumpft beim Abkühlen fest.', frage: 'Wie heisst die Pressverbindung, bei der man das Aussenteil erwärmt?', falle: 'Nicht verwechseln mit dem Dehnen: Dort wird das Innenteil gekühlt.' },
    { wort: 'Dehnverbindung', erkl: 'Das Innenteil wird gekühlt, eingeschoben und dehnt sich beim Erwärmen auf Raumtemperatur fest.', frage: 'Wie heisst die Pressverbindung, bei der man das Innenteil kühlt?', bsp: 'Nabe mit Kunststoffteilen oder Nabe, die zu gross für den Ofen ist.' },
    { wort: 'Längenausdehnungskoeffizient', erkl: 'α_l sagt, um wie viel ein Stück von 1 mm pro 1 K länger wird. Stahl unlegiert: 0,0000119 1/K.', frage: 'Wie heisst die Werkstoffzahl α_l in der Formel Δl = α_l · l_1 · Δt?' },
    { wort: 'Blindniet', erkl: 'Niet, den man von einer Seite setzt. Die Nietzange zieht einen Dorn heraus und formt so den Schliesskopf.', frage: 'Welchen Niet nimmt man, wenn die Rückseite nicht zugänglich ist?', bsp: 'Typenschilder, Karosseriebau, Flugzeugbau.', bild: () => B.nietArten(['blind', 'halbrund', 'senk', 'hohl'], { namen: true }) },
    { wort: 'Schliesskopf', erkl: 'Der Kopf, der erst beim Nieten entsteht. Der andere, schon vorhandene Kopf heisst Setzkopf.', frage: 'Wie heisst der Nietkopf, der erst beim Nieten geformt wird?', bild: () => B.nietTeile() },
    { wort: 'Klemmlänge', erkl: 'Dicke aller Bauteile, die der Niet zusammenhält.', frage: 'Wie heisst die Dicke aller Bleche, die ein Niet zusammenhält?' },
  ],
  aufgaben: AUFGABEN,
};
