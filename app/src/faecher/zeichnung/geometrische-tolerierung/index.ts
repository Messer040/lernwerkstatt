import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { PRUEFUNG } from './pruefung';
import { EINGESCHLOSSEN } from './eingeschlossen';

export const geometrischeTolerierung: Kapitel = {
  id: 'geotol',
  title: 'Geometrische Tolerierung',
  kurz: 'Form, Richtung, Ort, Lauf: lesen, prüfen, rechnen',
  formeln: [
    { name: 'Vier Gruppen', f: 'Form · Richtung · Ort · Lauf', g: 'Form ohne Bezug, Richtung und Lauf immer mit Bezug' },
    { name: 'Abweichung mit der Messuhr', f: 'f = grösster − kleinster Zeigerwert', g: 'f in mm; negative Werte zählen mit, die Uhr muss nicht auf 0 stehen' },
    { name: 'Urteil', f: 'f ≤ t → gut', g: 't = Toleranzwert im Rahmen in mm (ganze Breite der Zone); genau an der Grenze ist noch gut' },
    { name: 'Symmetrie einer Nut', f: 'e = |x − y| : 2 ≤ t : 2', g: 'x, y = Wandstärken links und rechts in mm, e = Versatz der Mittelebene in mm' },
    { name: 'Schiefe Achse', f: 'GK = t<sub>P</sub> · tan α', g: 'GK = seitlicher Versatz in mm, t<sub>P</sub> = Plattendicke in mm, α = Winkel in Grad (Rechner auf DEG)' },
    { name: 'Faustregel', f: '1° auf 100 mm ≈ 1,75 mm', g: 'gilt für kleine Winkel' },
    { name: 'Messtisch', f: 'Tisch = Bezug A', g: 'Teil mit der Bezugsfläche auf den Tisch legen' },
    { name: 'Kurzzeichen (Fachkunde)', f: 't = Toleranz · f = Abweichung', g: 'Index nennt die Art: K Rundheit (Kreisform), Z Zylindrizität, G Geradheit, E Ebenheit, P Parallelität, R Rechtwinkligkeit, N Neigung, PS Position, KO Koaxialität, S Symmetrie, L Lauf, LG Gesamtlauf' },
    { name: 'Minimumbedingung', f: 'f = kleinster Abstand zweier paralleler Geraden (Ebenen), die alles einschliessen', g: 'Die Geraden dürfen schräg liegen. Eine Schieflage des Teils zählt nicht zur Formabweichung.' },
    { name: 'Rundheit im Prisma', f: 'f<sub>K</sub> = (A<sub>max</sub> − A<sub>min</sub>) : k', g: 'k = Korrekturwert: Oval im 90°-Prisma k = 1, 3-Bogen-Gleichdick im 90°-Prisma k = 2, Oval auf der Messplatte (Zweipunkt) k = 2' },
    { name: 'Rundlauf', f: 'f<sub>L</sub> = A<sub>max</sub> − A<sub>min</sub>', g: 'während einer ganzen Umdrehung; bei mehreren Messebenen zählt die grösste' },
    { name: 'Koaxialität ersatzweise', f: 'Achsenversatz ≈ f<sub>L</sub> : 2 ≤ t<sub>KO</sub> : 2', g: 'gilt ohne grosse Rundheitsfehler; bei Überschreitung genauer messen (Formmessgerät)' },
    { name: 'Planglas', f: '1 Streifen ≈ 0,3 µm', g: 'Abstandsänderung zwischen Messfläche und Glas von einem Interferenzstreifen zum nächsten' },
    { name: 'Eingeschlossene Merkmale', f: 'Ort ⊃ Richtung ⊃ Form', g: 'Eine Toleranz begrenzt die eingeschlossenen Merkmale mit (Guide S. 100, NA 2.13.1). Eine zusätzliche Zeile dafür nur mit kleinerem Wert. Einfacher Lauf axial schliesst nichts ein, Gesamtlauf axial Ebenheit und Rechtwinkligkeit.' },
    { name: 'Richtwaage', f: 'h = Neigung · L', g: 'Neigung in mm/m (kleinste Anzeige 0,01 mm/m), L in m, h in mm' },
  ],
  karten: [
    { id: 'arten', title: 'Gruppen und Rahmen', ziel: 'Du ordnest die zwölf Symbole den vier Gruppen zu und liest einen Toleranzrahmen.' },
    { id: 'pruefen', title: 'Stichprobe mit der Messuhr', ziel: 'Du wertest Messuhr-Anzeigen aus und entscheidest für jedes Teil: gut oder Ausschuss.', hilfreich: ['arten'] },
    { id: 'rechnen', title: 'Abweichungen rechnen', ziel: 'Du rechnest den Versatz einer Nut und den Versatz einer schiefen Achse und schätzt kleine Winkel.', hilfreich: ['pruefen'] },
    { id: 'verfahren', title: 'Prüfverfahren: Kurzzeichen, Gerade, Ebene', ziel: 'Du kennst t und f mit Index, wertest Geradheit nach der Minimumbedingung aus und nutzt Planglas und Richtwaage.', hilfreich: ['pruefen'] },
    { id: 'rund', title: 'Rundheit, Rundlauf, Koaxialität prüfen', ziel: 'Du rechnest Rundheit im Prisma und Rundlauf, prüfst Koaxialität ersatzweise und spannst funktionsgerecht.', hilfreich: ['verfahren'] },
    { id: 'werkstatt', title: 'Prüfmittel und Anforderungen', ziel: 'Du wählst das passende Prüfmittel und übersetzt Anforderungen in Rahmen.', hilfreich: ['arten'] },
    { id: 'eingeschlossen', title: 'Eingeschlossene Merkmale', ziel: 'Du weisst, was Ebenheit, Parallelität, Position, Lauf und Ⓔ automatisch mit begrenzen, und erkennst überflüssige Zusatztoleranzen.', hilfreich: ['arten'] },
  ],
  erkl: ERKL['geotol'],
  aufgaben: [...AUFGABEN, ...PRUEFUNG, ...EINGESCHLOSSEN],
};
