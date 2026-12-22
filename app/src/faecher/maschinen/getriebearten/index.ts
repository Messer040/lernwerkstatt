import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN, DARST, DIFF, KOMBI, PLANET, SCHALT } from './aufgaben';
import { HAUPT, SCHALT2, STUFENLOS, WAHL2 } from './aufgaben-stufenlos';
import { MW_GETRIEBE } from './mw/aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const getriebearten: Kapitel = {
  id: 'getriebe',
  title: 'Getriebearten',
  kurz: 'Zahnradgetriebe erkennen, schaltbare, stufenlose, Planeten- und Differentialgetriebe',
  formeln: [
    { name: 'Aufgaben der Getriebe', f: 'Drehzahl · Drehmoment · Drehrichtung · Bewegungsart · Achsrichtung · Achsabstand', g: 'Diese Grössen passt ein Getriebe an. Leistung gewinnt es nie' },
    { name: 'Energieübertragung', f: 'mechanisch · pneumatisch · hydraulisch', g: 'Mechanisch: feste Teile. Pneumatisch: schnell, keine Rückleitung. Hydraulisch: grosse Kräfte, Öl fliesst zurück' },
    { name: 'Gleichförmig, ungleichförmig', f: 'Antrieb konstant: Abtrieb konstant oder wechselnd', g: 'Gleichförmig: Zahnräder, Ritzel mit Zahnstange. Ungleichförmig: Kurbeltrieb, Nocken, Malteserkreuz' },
    { name: 'Malteserkreuz', f: 'β = 360° : z', g: 'β = Drehwinkel des Kreuzes pro Umdrehung des Treibers, z = Anzahl Schlitze. Der Treiber braucht dafür α = 180° − 360° : z' },
    { name: 'Kurbeltrieb', f: 's = 2 · r, v_m = 2 · s · n', g: 's = Hub in m, r = Kurbelradius, n in 1/min, v_m = mittlere Geschwindigkeit in m/min' },
    { name: 'Stirnradgetriebe', f: 'Wellen liegen parallel', g: 'Gerade oder schräg verzahnte Stirnräder' },
    { name: 'Kegelradgetriebe', f: 'Wellen schneiden sich', g: 'Achsen treffen sich im Punkt S, meist unter 90°' },
    { name: 'Schraubenradgetriebe', f: 'Wellen kreuzen sich', g: 'Zwei schrägverzahnte Räder, verschiedene Ebenen, kleine Kräfte' },
    { name: 'Schneckengetriebe', f: 'Wellen kreuzen sich', g: 'Schnecke und Schneckenrad, grosse Übersetzung in einer Stufe, kann selbsthemmend sein' },
    { name: 'Harmonic-Drive-Getriebe', f: 'i = z_FS : (z_CS − z_FS)', g: 'Wave Generator treibt, Circular Spline fest, Flexspline treibt ab (Gegenrichtung). Grosse Übersetzung in einer Stufe' },
    { name: 'Schaltbares Getriebe', f: 'mehrere Rädergetriebe in einem Gehäuse', g: 'Drehzahl, Drehmoment und Drehrichtung lassen sich in Stufen wählen' },
    { name: 'Schieberad-Getriebe', f: 'Räderblock axial verschieben', g: 'Geradverzahnt. Immer nur ein Paar im Eingriff. Schalten im Stillstand. Verschieben von Hand, hydraulisch, pneumatisch oder elektrisch' },
    { name: 'Kupplungs-Getriebe', f: 'alle Räder immer im Eingriff', g: 'Losräder auf der Welle. Eine Kupplung (elektrisch oder mechanisch) verbindet ein Rad mit der Welle. Lamellenkupplung (reibschlüssig): schalten unter Last. Zahnkupplung (formschlüssig): nur im Stillstand oder mit Synchronisierung' },
    { name: 'Gleicher Achsabstand', f: 'z_1 + z_2 = z_3 + z_4 = z_5 + z_6', g: 'gilt bei gleichem Modul; a = m · (z_1 + z_2) : 2' },
    { name: 'Kombiniertes Kupplungs-Getriebe', f: 'n_S = n_M : (i_R · i_Stufe · i_56)', g: 'Drehzahlgesteuerter Motor (stufenlos) + 2 Zahnradstufen = 2 Drehzahlbereiche, darin stufenlos. Scheibenbremse setzt die Spindel still' },
    { name: 'Hauptspindel-Antrieb', f: 'M = P : (2 · π · n)', g: 'P in W, n in 1/s. Unter der Eckdrehzahl: M konstant. Darüber: P konstant, doppeltes n heisst halbes M. Riemen: n_S = n_M : i, M_S = M_M · i' },
    { name: 'Stufenloses Getriebe', f: 'n_2 = n_1 · d_1 : d_2', g: 'd = wirksamer Durchmesser (dort, wo Riemen oder Reibring läuft). Er wird verstellt, darum ist jede Drehzahl im Bereich möglich' },
    { name: 'Reibrad-Getriebe', f: 'd_1 verstellbar, d_2 fest', g: 'Motor mit kegeliger Scheibe wird radial verschoben. Kraftschluss: rutscht bei Überlast' },
    { name: 'Breitkeilriemen-Getriebe', f: 'd_1 und d_2 gegenläufig verstellbar', g: 'Zwei Kegelscheibenpaare, Scheibenabstand verstellbar. Ins Langsame und ins Schnelle' },
    { name: 'Getriebemotor', f: 'i_ges = i_1 · i_2 · …', g: 'Pro Stirnradstufe höchstens etwa i = 6. Mehr Übersetzung: mehr Stufen' },
    { name: 'Getriebedarstellung', f: 'Getriebeplan · Drehzahlbild · Kraftflussbild', g: 'Plan = Bauteile. Drehzahlbild = wie schnell (rechts = schneller, Linie nach links = ins Langsame). Kraftflussbild = welcher Weg (Stufe = Wechsel auf die nächste Welle)' },
    { name: 'Anzahl Drehzahlen', f: 'Z = Z_1 · Z_2 · Z_3', g: 'Z_1, Z_2 … = schaltbare Radpaare zwischen zwei Wellen. Multiplizieren, nicht addieren' },
    { name: 'Planetengetriebe', f: 'z_H = z_S + 2 · z_P', g: 'Sonnenrad, Planetenräder, Steg (Planetenträger), Hohlrad. Ein Teil fest, eines treibt, eines treibt ab' },
    { name: 'Hohlrad fest (Sonne → Steg)', f: 'i = 1 + z_H : z_S', g: 'gleiche Drehrichtung, langsamer' },
    { name: 'Steg fest (Sonne → Hohlrad)', f: 'i = z_H : z_S', g: 'Gegenrichtung (Rückwärtsgang)' },
    { name: 'Sonnenrad fest (Hohlrad → Steg)', f: 'i = 1 + z_S : z_H', g: 'gleiche Drehrichtung, etwas langsamer' },
    { name: 'Zwei Teile verbunden', f: 'i = 1', g: 'Getriebe dreht als Block. Kein Teil fest: Leerlauf' },
    { name: 'Differentialgetriebe', f: 'n₂ + n₃ = 2 · n_K', g: 'Planetengetriebe mit Kegelrädern. Moment gleich auf beide Abtriebe, Drehzahlen dürfen verschieden sein (Kurve). n_K = n₁ · z_Kegelrad : z_Tellerrad' },
    { name: 'Merkhilfe', f: 'gleiche Ebene: parallel oder schneiden · verschiedene Ebenen: kreuzen', g: '' },
  ],
  karten: [
    { id: 'grund', title: 'Aufgaben der Getriebe', ziel: 'Du sagst, was ein Getriebe anpasst, und unterscheidest mechanische, pneumatische und hydraulische Energieübertragung.' },
    { id: 'ungleich', title: 'Gleichförmig und ungleichförmig', ziel: 'Du erkennst Malteserkreuz, Kurbeltrieb und Nocken und rechnest Schaltwinkel, Hub und mittlere Geschwindigkeit.', hilfreich: ['grund'] },
    { id: 'arten', title: 'Getriebe erkennen', ziel: 'Du benennst Stirnrad-, Kegelrad-, Schraubenrad- und Schneckengetriebe am Bild.' },
    { id: 'lage', title: 'Lage der Wellen', ziel: 'Du sagst, ob die Wellen parallel liegen, sich schneiden oder sich kreuzen.', hilfreich: ['arten'] },
    { id: 'well', title: 'Harmonic-Drive-Getriebe', ziel: 'Du benennst die Teile, erklärst, wie es funktioniert, und rechnest die Übersetzung.', hilfreich: ['arten'] },
    { id: 'schalt', title: 'Schaltbare Getriebe', ziel: 'Du unterscheidest Schieberad- und Kupplungs-Getriebe, findest den Kraftfluss und rechnest die Drehzahl einer Stufe.', hilfreich: ['lage'] },
    { id: 'kombi', title: 'Kombiniertes Kupplungs-Getriebe', ziel: 'Du verfolgst den Kraftfluss und rechnest die zwei Drehzahlbereiche der Arbeitsspindel.', hilfreich: ['schalt'] },
    { id: 'haupt', title: 'Hauptspindel-Antrieb', ziel: 'Du liest die Leistungskennlinie und rechnest Drehmoment und Drehzahl an Motor und Spindel.', hilfreich: ['schalt'] },
    { id: 'stufenlos', title: 'Stufenlose Getriebe', ziel: 'Du erklärst Reibrad- und Breitkeilriemen-Getriebe und rechnest den Drehzahlbereich.', hilfreich: ['schalt'] },
    { id: 'darst', title: 'Getriebe darstellen', ziel: 'Du liest Getriebeplan, Drehzahlbild und Kraftflussbild.', hilfreich: ['schalt'] },
    { id: 'planet', title: 'Planetengetriebe', ziel: 'Du benennst die Teile, sagst, wie der Abtrieb dreht, und rechnest die Übersetzung.', hilfreich: ['arten'] },
    { id: 'diff', title: 'Differentialgetriebe', ziel: 'Du erklärst, wozu das Differential dient, und rechnest die Drehzahlen in der Kurve.', hilfreich: ['planet'] },
    { id: 'wahl', title: 'Getriebe auswählen', ziel: 'Du wählst das passende Getriebe für eine Aufgabe und findest Fehler in einer Zuordnung.', hilfreich: ['lage'] },
    { id: 'klausur', title: 'Probeklausur Getriebe (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Aufgaben, Systematik und Einteilung der Getriebe, Getriebe mit und ohne Schaltung, Planeten und Rechnen nach Machine World 4.6.' },
  ],
  erkl: ERKL['getriebe'],
  aufgaben: [...AUFGABEN, ...SCHALT, ...SCHALT2, ...KOMBI, ...HAUPT, ...STUFENLOS, ...DARST, ...PLANET, ...DIFF, ...WAHL2, ...MW_GETRIEBE, ...KLAUSUR, ...ABWECHSLUNG],
};
