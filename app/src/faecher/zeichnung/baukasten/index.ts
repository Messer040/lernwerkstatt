// Kapitel «Zeichnungs-Baukasten» (22.12.2026): direkt in die Zeichnung tippen. Antwortarten: docs/BAUKASTEN.md.
import type { Kapitel, Karte, Task } from '../../../core/types';
import { EINSTIEG } from './beispiel';
import { AUFGABEN as MD } from './masse-drehteile';
import { AUFGABEN as MP } from './masse-platten';
import { AUFGABEN as FB } from './fehler-bemassung';
import { AUFGABEN as FD } from './fehler-darstellung';
import { AUFGABEN as KD } from './kanten-drehteile';
import { AUFGABEN as KK } from './kanten-koerper';
import { AUFGABEN as PR } from './pruefung';

const aufgaben: Task[] = [...EINSTIEG, ...MD, ...MP, ...FB, ...FD, ...KD, ...KK, ...PR];
const karten: Karte[] = [
  { id: 'einstieg', title: 'Einstieg: So funktioniert der Baukasten', ziel: 'Du setzt Masse, tippst Fehler an und ergänzt Kanten an einem einfachen Bolzen.' },
  { id: 'masse-dreh', title: 'Masse setzen: Drehteile', ziel: 'Du setzt an Wellen und Bolzen jedes Mass an den richtigen Ort und lässt überflüssige Masse weg.' },
  { id: 'masse-platte', title: 'Masse setzen: Platten und Frästeile', ziel: 'Du bemasst Platten von der Bezugskante aus, mit Bohrungen, Nuten und Lochkreis.' },
  { id: 'fehler-mass', title: 'Fehler antippen: Bemassung', ziel: 'Du findest Fehler in der Bemassung und nennst den Grund.' },
  { id: 'fehler-bild', title: 'Fehler antippen: Darstellung', ziel: 'Du findest Fehler in Schnitten, Linienarten, Gewinden und Normteilen.' },
  { id: 'kanten-dreh', title: 'Kanten ergänzen: Drehteile und Bohrungen', ziel: 'Du ergänzt Absatzkanten und die Kanten hinter dem Schnitt.' },
  { id: 'kanten-koerper', title: 'Kanten ergänzen: Körper in drei Ansichten', ziel: 'Du ergänzt sichtbare und verdeckte Kanten in Vorder-, Seiten- und Draufsicht.' },
  { id: 'klausur', title: 'Probeklausur (30 P): Zeichnen am Bildschirm', ziel: 'Du löst 8 Aufgaben mit Teilpunkten wie an der Prüfung.' },
];

export const zeichnungsBaukasten: Kapitel = {
  id: 'zeichnungs-baukasten',
  title: 'Zeichnungs-Baukasten',
  kurz: 'In die Zeichnung tippen: Masse setzen, Fehler finden, Kanten ergänzen, mit Teilpunkten',
  formeln: [
    { name: 'Teilpunkte', f: '1 P pro richtiges Element, − 0,5 P pro falsche Markierung oder Linie zu viel', g: 'Nie weniger als 0 P. Beim Fehler finden zählt der Grund als eigener Punkt.' },
    { name: 'Masslinie', f: 'erste Masslinie mind. 10 mm von der Kante, weitere mind. 7 mm', g: 'Tabellenbuch S. 77' },
    { name: 'Absatzkante', f: 'breite Volllinie über den ganzen grösseren ⌀', g: 'an jedem Absatz eines Drehteils in der Ansicht' },
  ],
  karten: karten.filter((k) => aufgaben.some((t) => t.karte === k.id)),
  erkl: {
    lesen: ['Breite Volllinien sind sichtbare Kanten.', 'Schmale Linien sind Masslinien, Masshilfslinien und Schraffur.', 'Die Strichpunktlinie ist die Mittellinie.'],
    alltag: 'Eine Zeichnung ist wie ein Bauplan für ein Regal: Fehlt ein Mass oder eine Kante, baut jemand das Falsche.',
    test: 'Zuerst die Form prüfen (alle Kanten da?), dann jedes Mass einmal, dann Linienarten und Zeichen.',
  },
  begriffe: [
    { wort: 'Umlaufkante', erkl: 'Kante an einem Absatz oder an der Stirnseite eines Drehteils. Sie läuft rund um das Teil und erscheint von der Seite als gerade Linie.', frage: 'Wie heisst die Kante, die an einem Absatz rund um ein Drehteil läuft?', merk: 'Ansicht: über den ganzen grösseren ⌀. Halbschnitt: im Schnitt nur bis zur Mittellinie.', falle: 'Nur den Umriss zeichnen. Dann fehlen die Kanten innen.' },
    { wort: 'Bezugskante', erkl: 'Kante, von der aus mehrere Masse gemessen werden.', frage: 'Wie heisst die Kante, von der aus man mehrere Masse eines Teils misst?', merk: 'Lochmitten und Absätze ab derselben Kante bemassen.', falle: 'Masse hintereinander reihen: Die Abweichungen zählen sich zusammen.' },
    { wort: 'Doppelbemassung', erkl: 'Ein Mass steht zweimal da oder ergibt sich schon aus anderen Massen.', frage: 'Welcher Fehler liegt vor, wenn sich ein Mass schon aus zwei anderen ergibt?', merk: 'Jedes Mass nur einmal. In der Kette bleibt ein Mass offen.', bsp: 'Gesamtlänge 65 und Bund 20 genügen. Der Schaft (45) wird nicht bemasst.' },
  ],
  aufgaben,
};
