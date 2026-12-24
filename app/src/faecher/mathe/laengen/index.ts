// Kapitel «Längen und Teilung» (Paket P17, 10.12.2026).
// Quellen: Rechenbuch Metall S. 44–47 (dazu S. 243, 275), Tabellenbuch Metall S. 20–21.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const fo = (s: string) => eq(alsHtml(s));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const laengen: Kapitel = {
  id: 'laengen',
  title: 'Längen und Teilung',
  kurz: 'Teilung mit und ohne Rand, Sägen mit Schnittbreite, Umfang, Bogen und Sehne, Lochkreis, gestreckte Länge, Federdraht',
  formeln: [
    { name: 'Teilung: Randabstand = Teilung', f: fo('p = [l|n + 1]'), g: 'l = Gesamtlänge, n = Anzahl Löcher oder Stäbe, p = Teilung, alles in mm' },
    { name: 'Teilung: Randabstand ≠ Teilung', f: fo('p = [l − (a + b)|n − 1]'), g: 'a, b = Randabstände bis zur Lochmitte' },
    { name: 'Anzahl Teile beim Trennen', f: fo('z = [l|l_s + s]'), g: 'l_s = Teillänge, s = Sägeschnittbreite. z abrunden (im Rechenbuch n)' },
    { name: 'Restlänge', f: eq('l_R = l − z · (l_s + s)'), g: 'Nach jedem Teil ein Schnitt' },
    { name: 'Kreisumfang', f: eq('U = π · d'), g: 'd = Durchmesser in mm' },
    { name: 'Bogenlänge', f: `${fo('l_B = [π · d · α|360°]')} = ${fo('[π · r · α|180°]')}`, g: 'α = Mittelpunktswinkel in °' },
    { name: 'Teilung auf dem Lochkreis', f: `${fo('p = [π · d|n]')} · ${fo('α = [360°|n]')}`, g: 'p = Bogen von Loch zu Loch. Auf dem Kreis gibt es genau n Teilungen' },
    { name: 'Sehnenlänge', f: fo('l = 2 · r · sin [α|2]'), g: 'Gerade Verbindung, immer kürzer als der Bogen' },
    { name: 'Mittlerer Durchmesser', f: `${fo('d_m = [D + d|2]')} = D − s = d + s`, g: 'D aussen, d innen, s = Dicke. Beim Radius: r_m = R − s : 2 = r + s : 2' },
    { name: 'Gestreckte Länge', f: `${fo('l = [π · d_m · α|360°]')} = ${fo('[π · r_m · α|180°]')}`, g: 'Länge der neutralen Faser. Ganzer Ring: l = π · d_m' },
    { name: 'Zusammengesetzte Länge', f: eq('L = l_1 + l_2 + l_3 + …'), g: 'Gerade Stücke und Bögen einzeln rechnen' },
    { name: 'Enge Biegung (r : s < 5)', f: eq('L = l_1 + l_2 + … − n · v'), g: 'l_1, l_2 = Aussenmasse, n = Anzahl Biegestellen, v = Ausgleichswert aus der Tabelle (90°)' },
    { name: 'Federdrahtlänge', f: eq('l = π · D_m · (i + 2)'), g: 'D_m = D − d (Drahtmitte), i = federnde Windungen, + 2 Endwindungen' },
  ],
  karten: [
    { id: 'einheiten', title: 'Längen in m, mm und Zoll', ziel: 'Du zählst Längen mit verschiedenen Einheiten richtig zusammen und rechnest Zollmasse in mm um. Massstäbe übst du in der Zeichnungstechnik.' },
    { id: 'teilung', title: 'Teilung gerader Längen', ziel: 'Du erkennst, ob n − 1 oder n + 1 gilt, und rechnest Teilung, Anzahl und Gesamtlänge.' },
    { id: 'trennen', title: 'Trennen mit Schnittbreite', ziel: 'Du rechnest Anzahl Teile und Reststück und vergisst keinen Sägeschnitt.' },
    { id: 'kreis', title: 'Umfang, Bogen und Sehne', ziel: 'Du rechnest Umfang, Bogenlänge und Lochkreisteilung und verwechselst Bogen und Sehne nicht.' },
    { id: 'gestreckt', title: 'Gestreckte Länge', ziel: 'Du rechnest den Zuschnitt für Ringe, Bügel, Haken und Federn mit der neutralen Faser.', hilfreich: ['kreis'] },
  ],
  erkl: {
    lesen: [
      'Alle Teile sind massstäblich aus den Werten der Aufgabe gezeichnet. Masse ohne Einheit sind in mm.',
      '<span class="cL">Blau</span>: gegebene Masse. <span class="cR">Violett mit «?»</span>: gesuchte Grösse.',
      'Violette Strichpunktlinie im Biegeteil: die neutrale Faser. Dort bleibt die Länge beim Biegen gleich.',
      'Dünne graue Strichpunktlinien: Mittellinien und Lochkreis. Dünne schwarze Linien: Masslinien.',
    ],
    alltag: 'Ein Gartenzaun: 5 Pfosten haben nur 4 Zwischenräume. Steht aber links und rechts eine Hauswand mit Abstand, sind es 6 Lücken. Und beim Veloreifen misst das Messband aussen mehr als innen.',
    falle: 'n statt n − 1 oder n + 1, die Schnittbreite vergessen, mit dem Aussendurchmesser statt d_m rechnen oder den Winkelanteil α : 360° weglassen.',
    test: 'Zuerst das Teil in gerade Stücke und Bögen zerlegen. Bei der Teilung die Lücken zählen, nicht die Löcher. Beim Biegen immer mit der neutralen Faser rechnen. Am Schluss rückwärts prüfen: Geht die Summe auf?',
  },
  begriffe: [
    q('Wie heisst der gleichbleibende Abstand von Lochmitte zu Lochmitte?', 'Teilung', 'Formelzeichen p, in mm. Er gilt auch für Gitterstäbe und Zähne.', { merk: 'n Löcher in einer Reihe haben n − 1 davon.', falle: 'Von Lochrand zu Lochrand messen.', bild: () => B.leiste({ l: 690, a: 50, p: 100, n: 7, tp: 'p' }) }),
    q('Wie heisst das Mass von der Werkstückkante bis zur Mitte des ersten Lochs?', 'Randabstand', 'Links a, rechts b. Sind beide gleich p, gilt n + 1, sonst n − 1.', { falle: 'Nur einen der beiden abziehen.', bild: () => B.leiste({ l: 690, a: 50, p: 100, n: 7, ta: 'a', tb: 'b' }) }),
    q('Wie heisst der freie Raum zwischen zwei Stäben, von Kante zu Kante?', 'Lichte Weite', 'Sie ist um einen Stabdurchmesser kleiner als die Teilung: x = p − d.', { bsp: 'Geländer: Kinder dürfen nicht durchschlüpfen.', bild: () => B.leiste({ l: 1200, a: 150, p: 150, n: 7, art: 'stab', d: 24, tp: 'p', tx: 'x' }, 'Gitter') }),
    q('Wie heisst das Material, das das Sägeblatt bei jedem Durchgang zu Spänen macht?', 'Sägeschnittbreite', 'Formelzeichen s, meist 1 bis 3 mm. Sie geht bei jedem Schnitt verloren.', { falle: 'Bei vielen Teilen vergessen. Dann fehlt am Schluss ein Teil.', bild: () => B.saegen({ l: 1000, ls: 180, s: 3, z: 5, tl: 'l', tls: 'l_s', tr: 'l_R', ts: 's' }) }),
    q('Wie heisst das, was vom Stab übrig bleibt, wenn kein ganzes Teil mehr geht?', 'Restlänge', 'Formelzeichen l_R. l_R = l − z · (l_s + s).', { merk: 'Sie ist immer kürzer als l_s + s.' }),
    q('Wie heisst der Winkel mit dem Scheitel in der Kreismitte?', 'Mittelpunktswinkel', 'Formelzeichen α. Er bestimmt, welcher Teil des Kreises zum Bogen gehört: α : 360°.', { bild: () => B.kreis({ w: 110, tw: 'α', tr: 'r' }) }),
    q('Wie heisst das Stück der Kreislinie zwischen zwei Punkten?', 'Kreisbogen', 'Formelzeichen l_B für die Länge. Er ist immer länger als die gerade Verbindung.', { falle: 'Mit dem Radius durch 360° teilen. Richtig ist 180°.', bild: () => B.kreis({ w: 110, tw: 'α', tb: 'l_B', tr: 'r' }) }),
    q('Wie heisst die gerade Verbindung von zwei Punkten auf dem Kreis?', 'Sehne', 'Formelzeichen l. Sie ist das, was Zirkel und Messschieber messen.', { merk: 'l = 2 · r · sin(α : 2)', bild: () => B.kreis({ w: 110, tw: 'α', ts: 'l', tr: 'r' }) }),
    q('Wie heisst der gedachte Kreis durch die Mitten aller Bohrungen am Flansch?', 'Lochkreis', 'Auf der Zeichnung ist er eine schmale Strichpunktlinie. Sein Durchmesser wird bemasst.', { merk: 'Geschlossen: n Löcher, n Abstände.', bild: () => B.lochkreis(8, { td: 'd' }) }),
    q('Welche Schicht im Werkstück wird beim Biegen weder länger noch kürzer?', 'Neutrale Faser', 'Aussen wird gestreckt, innen gestaucht. Dazwischen liegt sie, bei symmetrischen Teilen in der Mitte.', { falle: 'Bei engen Biegungen (r : s unter 5) liegt sie nicht mehr in der Mitte.', bild: () => B.haken({ r: 38, s: 12, w: 150, g1: 100, g2: 45, t1: 'l_1', t2: 'l_3', tr: 'R', ts: 's', tw: 'α' }) }),
    q('Welches Mass liegt genau zwischen Aussen- und Innendurchmesser eines Rings?', 'Mittlerer Durchmesser', 'Formelzeichen d_m. d_m = D − s oder d + s.', { falle: 'Nur s : 2 abziehen. Das gilt beim Radius.', bild: () => B.ring({ dm: 110, s: 14, w: 300, aussen: true, td: 'D', ts: 's', tw: 'α' }) }),
    q('Wie heissen die Windungen einer Druckfeder, die sich beim Belasten bewegen?', 'Federnde Windungen', 'Formelzeichen i. Für die Drahtlänge kommen zwei Endwindungen dazu: i + 2.', { bild: () => B.feder({ D: 24, d: 3, i: 6.5, tD: 'D', td: 'd' }) }),
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
