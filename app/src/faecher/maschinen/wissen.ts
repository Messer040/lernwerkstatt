// Wissensspeicher Maschinentechnik. Eigene Worte, nie Buchtext wörtlich.
// Quelle Schaltgetriebe: Buchseite mit Bildern von Elias, 02.12.2026 (unterlagen/bilder/2026-12-02-schaltgetriebe/).
// Quelle Wellgetriebe: Schnittbild von Elias, 02.12.2026 (Original im privaten Repo, unterlagen/bilder/2026-12-02-wellgetriebe/).
import type { Wissen } from '../../core/types';

const D = '2026-12-02';
const BILD = 'Schnittbild Wellgetriebe von Elias, 02.12.2026';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: BILD, datum: D, kapitel: 'getriebe', ...extra,
});

const SCHALT_Q = 'Buchseite Schieberad- und Kupplungs-Getriebe von Elias, 02.12.2026';
const s = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen =>
  w(id, thema, art, titel, text, { quelle: SCHALT_Q, ...extra });

export const WISSEN: Wissen[] = [
  w('mt-well-teile', 'Wellgetriebe (Harmonic Drive)', 'bild', 'Teile im Schnitt',
    '1 Antriebswelle, 2 Wellengenerator (elliptische Scheibe mit dünnem, verformbarem Kugellager), 3 Flexspline (dünnwandiger, elastischer Topf mit Aussenverzahnung), 4 Circular Spline (starrer Ring mit Innenverzahnung, fest im Gehäuse), 5 Abtriebswelle (am Boden des Flexspline), 6 Gehäuse.'),
  w('mt-well-prinzip', 'Wellgetriebe (Harmonic Drive)', 'merksatz', 'So funktioniert es',
    'Der Wellengenerator drückt den Flexspline zu einer Ellipse. Nur an den zwei Enden der langen Achse greifen die Zähne in den Circular Spline. Dreht der Wellengenerator, wandern die Eingriffe mit wie eine Welle. Der Flexspline hat 2 Zähne weniger als der Ring. Pro Umdrehung des Wellengenerators bleibt er darum um 2 Zähne zurück und dreht langsam in die Gegenrichtung.'),
  w('mt-well-formel', 'Wellgetriebe (Harmonic Drive)', 'formel', 'Übersetzung',
    'Circular Spline fest, Wellengenerator treibt, Flexspline treibt ab. Beispiel: z_FS = 100, z_CS = 102 ergibt i = 50.',
    { formel: 'i = z_FS : (z_CS − z_FS)' }),
  w('mt-well-einsatz', 'Wellgetriebe (Harmonic Drive)', 'merksatz', 'Vorteile und Einsatz',
    'Sehr grosse Übersetzung in einer Stufe (etwa 50 bis 160), praktisch spielfrei, kompakt und leicht. Antrieb und Abtrieb liegen auf einer Achse. Einsatz: Industrieroboter, Drehtische, Raumfahrt. Nachteil: teures Spezialteil, Wirkungsgrad tiefer als bei Stirnrädern.'),
  s('mt-schalt-was', 'Schaltbare Getriebe', 'merksatz', 'Was ist ein schaltbares Getriebe?',
    'In einem Gehäuse sind mehrere Rädergetriebe zusammengebaut. Man wählt eine Stufe und bekommt so eine andere Drehzahl, ein anderes Drehmoment oder eine andere Drehrichtung.'),
  s('mt-schalt-schieberad', 'Schaltbare Getriebe', 'bild', 'Schieberad-Getriebe',
    'Ein Räderblock (z1, z3, z5) sitzt verschiebbar auf einer Keilwelle. Eine Schaltgabel schiebt ihn axial, bis das gewünschte Paar mit dem festen Gegenrad (z2, z4, z6) greift. Es greift immer nur ein Paar. Die Räder sind geradverzahnt, sonst würde die Axialkraft den Block verschieben. Verschieben von Hand, hydraulisch, pneumatisch oder elektrisch. Schalten nur im Stillstand oder bei sehr kleiner Drehzahl.'),
  s('mt-schalt-kupplung', 'Schaltbare Getriebe', 'bild', 'Kupplungs-Getriebe',
    'Alle Zahnräder sind immer im Eingriff. Die Räder z1, z3, z5 drehen lose auf der Antriebswelle (Losräder). Eine elektrisch oder mechanisch betätigte Kupplung (K1, K2, K3) verbindet genau ein Losrad mit der Welle. Nur dieses Paar überträgt das Drehmoment, die anderen laufen leer mit. Schalten ist auch während des Laufs möglich.'),
  s('mt-schalt-achsabstand', 'Schaltbare Getriebe', 'formel', 'Gleicher Achsabstand in allen Stufen',
    'Die beiden Wellen haben einen festen Abstand. Bei gleichem Modul muss darum jedes Radpaar die gleiche Zähnesumme haben. Beispiel: 18 + 72 = 36 + 54 = 54 + 36 = 90.',
    { formel: 'z_1 + z_2 = z_3 + z_4 = z_5 + z_6;  a = m · (z_1 + z_2) : 2' }),
  s('mt-schalt-stufen', 'Schaltbare Getriebe', 'merksatz', 'Anzahl Drehzahlen',
    'Zwei Schiebeblöcke hintereinander: Anzahl Drehzahlen = Stellungen Block 1 · Stellungen Block 2. Beispiel: 3 · 2 = 6.'),
];
