import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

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
  ],
  karten: [
    { id: 'arten', title: 'Gruppen und Rahmen', ziel: 'Du ordnest die zwölf Symbole den vier Gruppen zu und liest einen Toleranzrahmen.' },
    { id: 'pruefen', title: 'Stichprobe mit der Messuhr', ziel: 'Du wertest Messuhr-Anzeigen aus und entscheidest für jedes Teil: gut oder Ausschuss.', hilfreich: ['arten'] },
    { id: 'rechnen', title: 'Abweichungen rechnen', ziel: 'Du rechnest den Versatz einer Nut und den Versatz einer schiefen Achse und schätzt kleine Winkel.', hilfreich: ['pruefen'] },
    { id: 'werkstatt', title: 'Prüfmittel und Anforderungen', ziel: 'Du wählst das passende Prüfmittel und übersetzt Anforderungen in Rahmen.', hilfreich: ['arten'] },
  ],
  erkl: ERKL['geotol'],
  aufgaben: AUFGABEN,
};
