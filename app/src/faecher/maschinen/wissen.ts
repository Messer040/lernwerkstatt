// Wissensspeicher Maschinentechnik. Eigene Worte, nie Buchtext wörtlich.
// Quelle Wellgetriebe: Schnittbild von Elias, 02.12.2026 (Original im privaten Repo, unterlagen/bilder/2026-12-02-wellgetriebe/).
import type { Wissen } from '../../core/types';

const D = '2026-12-02';
const BILD = 'Schnittbild Wellgetriebe von Elias, 02.12.2026';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: BILD, datum: D, kapitel: 'getriebe', ...extra,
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
    'Sehr grosse Übersetzung in einer Stufe (etwa 50 bis 160), praktisch spielfrei, kompakt und leicht. Antrieb und Abtrieb liegen auf einer Achse. Einsatz: Industrieroboter, Drehtische, Raumfahrt. Nachteil: teures Spezialteil, Wirkungsgrad tiefer als bei Stirnrädern.'),
];
