import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN, DARST, DIFF, KOMBI, PLANET, SCHALT } from './aufgaben';

export const getriebearten: Kapitel = {
  id: 'getriebe',
  title: 'Getriebearten',
  kurz: 'Zahnradgetriebe erkennen, schaltbare, Planeten- und Differentialgetriebe',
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
    { name: 'Planetengetriebe', f: 'z_H = z_S + 2 · z_P', g: 'Sonnenrad, Planetenräder, Steg (Planetenträger), Hohlrad. Ein Teil fest, eines treibt, eines treibt ab' },
    { name: 'Hohlrad fest (Sonne → Steg)', f: 'i = 1 + z_H : z_S', g: 'gleiche Drehrichtung, langsamer' },
    { name: 'Steg fest (Sonne → Hohlrad)', f: 'i = z_H : z_S', g: 'Gegenrichtung (Rückwärtsgang)' },
    { name: 'Sonnenrad fest (Hohlrad → Steg)', f: 'i = 1 + z_S : z_H', g: 'gleiche Drehrichtung, etwas langsamer' },
    { name: 'Zwei Teile verbunden', f: 'i = 1', g: 'Getriebe dreht als Block. Kein Teil fest: Leerlauf' },
    { name: 'Differentialgetriebe', f: 'n₂ + n₃ = 2 · n_K', g: 'Planetengetriebe mit Kegelrädern. Moment gleich auf beide Abtriebe, Drehzahlen dürfen verschieden sein (Kurve). n_K = n₁ · z_Kegelrad : z_Tellerrad' },
    { name: 'Merkhilfe', f: 'gleiche Ebene: parallel oder schneiden · verschiedene Ebenen: kreuzen', g: '' },
  ],
  karten: [
    { id: 'arten', title: 'Getriebe erkennen', ziel: 'Du benennst Stirnrad-, Kegelrad-, Schraubenrad- und Schneckengetriebe am Bild.' },
    { id: 'lage', title: 'Lage der Wellen', ziel: 'Du sagst, ob die Wellen parallel liegen, sich schneiden oder sich kreuzen.', hilfreich: ['arten'] },
    { id: 'well', title: 'Wellgetriebe (Harmonic Drive)', ziel: 'Du benennst die Teile, erklärst, wie es funktioniert, und rechnest die Übersetzung.', hilfreich: ['arten'] },
    { id: 'schalt', title: 'Schaltbare Getriebe', ziel: 'Du unterscheidest Schieberad- und Kupplungs-Getriebe, findest den Kraftfluss und rechnest die Drehzahl einer Stufe.', hilfreich: ['lage'] },
    { id: 'kombi', title: 'Kombiniertes Kupplungs-Getriebe', ziel: 'Du verfolgst den Kraftfluss und rechnest die zwei Drehzahlbereiche der Arbeitsspindel.', hilfreich: ['schalt'] },
    { id: 'darst', title: 'Getriebe darstellen', ziel: 'Du liest Getriebeplan, Drehzahlbild und Kraftflussbild.', hilfreich: ['schalt'] },
    { id: 'planet', title: 'Planetengetriebe', ziel: 'Du benennst die Teile, sagst, wie der Abtrieb dreht, und rechnest die Übersetzung.', hilfreich: ['arten'] },
    { id: 'diff', title: 'Differentialgetriebe', ziel: 'Du erklärst, wozu das Differential dient, und rechnest die Drehzahlen in der Kurve.', hilfreich: ['planet'] },
    { id: 'wahl', title: 'Getriebe auswählen', ziel: 'Du wählst das passende Getriebe für eine Aufgabe und findest Fehler in einer Zuordnung.', hilfreich: ['lage'] },
  ],
  erkl: ERKL['getriebe'],
  aufgaben: [...AUFGABEN, ...SCHALT, ...KOMBI, ...DARST, ...PLANET, ...DIFF],
};
