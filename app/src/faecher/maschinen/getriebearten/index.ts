import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN, DARST, KOMBI, SCHALT } from './aufgaben';

export const getriebearten: Kapitel = {
  id: 'getriebe',
  title: 'Getriebearten',
  kurz: 'Zahnradgetriebe erkennen, Lage der Wellen, schaltbare Getriebe',
  formeln: [
    { name: 'Stirnradgetriebe', f: 'Wellen liegen parallel', g: 'Gerade oder schräg verzahnte Stirnräder' },
    { name: 'Kegelradgetriebe', f: 'Wellen schneiden sich', g: 'Achsen treffen sich im Punkt S, meist unter 90°' },
    { name: 'Schraubenradgetriebe', f: 'Wellen kreuzen sich', g: 'Zwei schrägverzahnte Räder, verschiedene Ebenen, kleine Kräfte' },
    { name: 'Schneckengetriebe', f: 'Wellen kreuzen sich', g: 'Schnecke und Schneckenrad, grosse Übersetzung in einer Stufe, kann selbsthemmend sein' },
    { name: 'Wellgetriebe (Harmonic Drive)', f: 'i = z_FS : (z_CS − z_FS)', g: 'Wellengenerator treibt, Circular Spline fest, Flexspline treibt ab (Gegenrichtung). Grosse Übersetzung in einer Stufe' },
    { name: 'Schaltbares Getriebe', f: 'mehrere Rädergetriebe in einem Gehäuse', g: 'Drehzahl, Drehmoment und Drehrichtung lassen sich in Stufen wählen' },
    { name: 'Schieberad-Getriebe', f: 'Räderblock axial verschieben', g: 'Geradverzahnt. Immer nur ein Paar im Eingriff. Schalten im Stillstand. Verschieben von Hand, hydraulisch, pneumatisch oder elektrisch' },
    { name: 'Kupplungs-Getriebe', f: 'alle Räder immer im Eingriff', g: 'Losräder auf der Welle. Eine Kupplung (elektrisch oder mechanisch) verbindet ein Rad mit der Welle. Schalten auch im Lauf' },
    { name: 'Gleicher Achsabstand', f: 'z_1 + z_2 = z_3 + z_4 = z_5 + z_6', g: 'gilt bei gleichem Modul; a = m · (z_1 + z_2) : 2' },
    { name: 'Kombiniertes Kupplungs-Getriebe', f: 'n_S = n_M : (i_R · i_Stufe · i_56)', g: 'Drehzahlgesteuerter Motor (stufenlos) + 2 Zahnradstufen = 2 Drehzahlbereiche, darin stufenlos. Scheibenbremse setzt die Spindel still' },
    { name: 'Getriebedarstellung', f: 'Getriebeplan · Drehzahlbild · Kraftflussbild', g: 'Plan = Bauteile. Drehzahlbild = wie schnell (rechts = schneller, Linie nach links = ins Langsame). Kraftflussbild = welcher Weg (Stufe = Wechsel auf die nächste Welle)' },
    { name: 'Merkhilfe', f: 'gleiche Ebene: parallel oder schneiden · verschiedene Ebenen: kreuzen', g: '' },
  ],
  karten: [
    { id: 'arten', title: 'Getriebe erkennen', ziel: 'Du benennst Stirnrad-, Kegelrad-, Schraubenrad- und Schneckengetriebe am Bild.' },
    { id: 'lage', title: 'Lage der Wellen', ziel: 'Du sagst, ob die Wellen parallel liegen, sich schneiden oder sich kreuzen.', hilfreich: ['arten'] },
    { id: 'well', title: 'Wellgetriebe (Harmonic Drive)', ziel: 'Du benennst die Teile, erklärst, wie es funktioniert, und rechnest die Übersetzung.', hilfreich: ['arten'] },
    { id: 'schalt', title: 'Schaltbare Getriebe', ziel: 'Du unterscheidest Schieberad- und Kupplungs-Getriebe, findest den Kraftfluss und rechnest die Drehzahl einer Stufe.', hilfreich: ['lage'] },
    { id: 'kombi', title: 'Kombiniertes Kupplungs-Getriebe', ziel: 'Du verfolgst den Kraftfluss und rechnest die zwei Drehzahlbereiche der Arbeitsspindel.', hilfreich: ['schalt'] },
    { id: 'darst', title: 'Getriebe darstellen', ziel: 'Du liest Getriebeplan, Drehzahlbild und Kraftflussbild.', hilfreich: ['schalt'] },
    { id: 'wahl', title: 'Getriebe auswählen', ziel: 'Du wählst das passende Getriebe für eine Aufgabe und findest Fehler in einer Zuordnung.', hilfreich: ['lage'] },
  ],
  erkl: ERKL['getriebe'],
  aufgaben: [...AUFGABEN, ...SCHALT, ...KOMBI, ...DARST],
};
