// Kapitel «Winkelfunktionen» (Paket P5, 10.12.2026). Quellen: Rechenbuch Metall S. 38–43 und S. 274, Prüfung QN Winkelfunktionen (BBZ BL).
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';
import { BILDER } from './extra';

const fo = (s: string) => eq(alsHtml(s));

export const winkelfunktionen: Kapitel = {
  id: 'winkelfunktionen',
  title: 'Winkelfunktionen',
  kurz: 'Sinus, Kosinus, Tangens, Sinussatz und Kosinussatz',
  formeln: [
    { name: 'Sinus', f: fo('sin α = [Gegenkathete|Hypotenuse] = [a|c]'), g: 'Gegenkathete liegt dem Winkel gegenüber. Seiten in mm oder m, das Verhältnis hat keine Einheit' },
    { name: 'Kosinus', f: fo('cos α = [Ankathete|Hypotenuse] = [b|c]'), g: 'Ankathete liegt am Winkel' },
    { name: 'Tangens', f: fo('tan α = [Gegenkathete|Ankathete] = [a|b]'), g: 'Nur die beiden Katheten. Auch Steigung = Höhe : waagrechte Länge' },
    { name: 'Seite berechnen', f: `${fo('a = c · sin α')} · ${fo('b = c · cos α')} · ${fo('c = [a|sin α]')}`, g: 'Steht die gesuchte Seite unten im Bruch, am Schluss teilen' },
    { name: 'Winkel berechnen', f: `${fo('sin α = [a|c]')} → ${fo('α = sin⁻¹([a|c])')}`, g: 'SHIFT sin, SHIFT cos, SHIFT tan. Rechner auf DEG. 1° = 60′' },
    { name: 'Winkelsumme', f: eq('α + β + γ = 180°'), g: 'Im rechtwinkligen Dreieck: α + β = 90°' },
    { name: 'Sinussatz', f: fo('[a|sin α] = [b|sin β] = [c|sin γ]'), g: 'Jede Seite gehört zum Winkel gegenüber. Nötig ist ein bekanntes Paar. Falle: 180° − β hat denselben Sinus' },
    { name: 'Kosinussatz', f: fo('c² = a² + b² − 2 · a · b · cos γ'), g: 'γ liegt zwischen a und b. Für drei Seiten oder zwei Seiten mit dem Winkel dazwischen' },
    { name: 'Kosinussatz für Winkel', f: fo('cos γ = [a² + b² − c²|2 · a · b]'), g: 'Abgezogen wird die Seite, die dem Winkel gegenüberliegt' },
  ],
  karten: [
    { id: 'seiten', title: 'Seiten und Funktion wählen', ziel: 'Du benennst Gegenkathete, Ankathete und Hypotenuse vom Winkel aus und wählst sin, cos oder tan.' },
    { id: 'seite', title: 'Seite berechnen', ziel: 'Du stellst die Winkelfunktion um und berechnest eine Seite.', hilfreich: ['seiten'] },
    { id: 'winkel', title: 'Winkel berechnen', ziel: 'Du berechnest einen Winkel mit der Umkehrfunktion und bedienst den Taschenrechner richtig.', hilfreich: ['seiten'] },
    { id: 'pruefung', title: 'Wie an der Prüfung', ziel: 'Du löst die fünf Aufgabentypen der Schulprüfung mit geg, ges und lös.', hilfreich: ['seite', 'winkel'] },
    { id: 'technik', title: 'Winkel in der Technik', ziel: 'Du findest das rechtwinklige Dreieck im Bauteil: Lochkreis, Sinuslineal, Schwalbenschwanz, Kegel, Zahnrad.', hilfreich: ['seite', 'winkel'] },
    { id: 'schief', title: 'Sinussatz und Kosinussatz', ziel: 'Du wählst im schiefwinkligen Dreieck den richtigen Satz und kennst die Falle mit dem zweiten Winkel.', hilfreich: ['seite', 'winkel'] },
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
  erkl: {
    lesen: ['Viertelkreis mit Punkt: rechter Winkel (90°)', 'Bogen mit zwei Pfeilen: der Winkel, um den es geht', 'Blau: gegebene Längen', 'Violett: die gesuchte Grösse', 'Magenta: Kräfte'],
    alltag: 'Eine Leiter lehnt an der Wand. Die Leiter ist die Hypotenuse, die Höhe an der Wand die Gegenkathete des Winkels am Boden, der Abstand am Boden die Ankathete.',
    falle: 'Sinus und Kosinus vertauscht, oder der Rechner steht auf RAD. Schreibe zuerst G, A und H an die Seiten. Probe am Rechner: sin 30° = 0,5.',
    test: 'Winkel suchen, Seiten benennen, Funktion wählen, umstellen, einsetzen. Kontrolle: Die Hypotenuse ist immer die längste Seite.',
  },
  begriffe: [
    { wort: 'Hypotenuse', frage: 'Wie heisst die längste Seite im rechtwinkligen Dreieck?', erkl: 'Sie liegt dem rechten Winkel gegenüber.', merk: 'Sie ist für beide spitzen Winkel dieselbe.', bild: BILDER['wf-dreieck'] },
    { wort: 'Gegenkathete', frage: 'Welche Seite berührt den betrachteten spitzen Winkel nicht?', erkl: 'Sie liegt dem Winkel gegenüber und schliesst am rechten Winkel an.', falle: 'Vom anderen spitzen Winkel aus heisst dieselbe Seite Ankathete.', bild: BILDER['wf-dreieck'] },
    { wort: 'Ankathete', frage: 'Welche Seite bildet zusammen mit der längsten Seite den betrachteten Winkel?', erkl: 'Sie liegt am Winkel und am rechten Winkel.', merk: 'An-Kathete = am Winkel dran.', bild: BILDER['wf-dreieck'] },
    { wort: 'Sinus', frage: 'Welche Winkelfunktion teilt die Gegenkathete durch die Hypotenuse?', erkl: 'sin α = Gegenkathete : Hypotenuse.', bsp: 'sin 30° = 0,5: Die Gegenkathete ist halb so lang wie die Hypotenuse.' },
    { wort: 'Kosinus', frage: 'Welche Winkelfunktion teilt die Ankathete durch die Hypotenuse?', erkl: 'cos α = Ankathete : Hypotenuse.', bsp: 'cos 60° = 0,5.' },
    { wort: 'Tangens', frage: 'Welche Winkelfunktion braucht nur die beiden Katheten?', erkl: 'tan α = Gegenkathete : Ankathete.', bsp: 'Eine Steigung von 12 % bedeutet: Der Wert ist 0,12. Der Winkel beträgt 6,84°.' },
    { wort: 'Umkehrfunktion', frage: 'Was brauchst du am Rechner, um vom Seitenverhältnis zum Winkel zu kommen?', erkl: 'sin⁻¹, cos⁻¹ oder tan⁻¹, meist über die Taste SHIFT. Auf dem Papier auch arcsin, arccos, arctan.', falle: 'sin⁻¹ ist nicht 1 : sin.' },
    { wort: 'DEG', frage: 'Welcher Winkelmodus muss am Rechner eingestellt sein, wenn du mit Grad rechnest?', erkl: 'In der Anzeige steht oft nur D. RAD (R) ist das Bogenmass.', merk: 'Probe: sin 30° = 0,5.', bild: BILDER['wf-rechner'] },
    { wort: 'Winkelminute', frage: 'Wie heisst der sechzigste Teil eines Grades?', erkl: 'Zeichen ′. 1° = 60′.', falle: '20°30′ ist 20,5° und nicht 20,3°.' },
    { wort: 'Sinussatz', frage: 'Welcher Satz passt, wenn du eine Seite und den Winkel gegenüber kennst, dazu eine weitere Seite oder einen Winkel?', erkl: 'a : sin α = b : sin β = c : sin γ. Er gilt in jedem Dreieck.', falle: 'Ein stumpfer Winkel: 180° minus Rechnerwert.', bild: BILDER['wf-schief'] },
    { wort: 'Kosinussatz', frage: 'Welcher Satz passt, wenn du nur drei Seiten kennst?', erkl: 'c² = a² + b² − 2 · a · b · cos γ. Er passt auch bei zwei Seiten mit dem Winkel dazwischen.', merk: 'Bei 90° wird daraus der Lehrsatz des Pythagoras.', bild: BILDER['wf-schief'] },
    { wort: 'Sinuslineal', frage: 'Mit welchem Prüfmittel stellt man Winkel über zwei Zylinder und Endmasse genau ein?', erkl: 'Der Abstand L der Zylinder ist bekannt. Das Endmass E bestimmt den Winkel: E = L · sin α.', bild: BILDER['wf-sinuslineal'] },
  ],
};
