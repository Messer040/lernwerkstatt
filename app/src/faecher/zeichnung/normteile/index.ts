import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_BOLZEN } from './bolzen';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const normteile: Kapitel = {
  id: 'normteile',
  title: 'Normteile und Formelemente',
  kurz: 'Schraubenarten, Muttern, Sicherungen, Maschinenelemente nach Funktion, Formelemente',
  formeln: [
    { name: 'Kernloch', f: 'Kernloch-Ø ≈ d − P', g: 'M8: 8 − 1,25 = 6,75 → Bohrer 6,8 mm' },
    { name: 'Durchgangsbohrung M8', f: 'fein 8,4 · mittel 9 · grob 10 mm', g: '' },
    { name: 'Sicherungen', f: 'Kunststoffring bis 70 °C (NA; TB: 120 °C) · anaerober Klebstoff bis ≈ 200 °C', g: 'darüber Ganzmetall-Sicherungsmuttern' },
    { name: 'Dichtungen', f: 'drehend: Radial-Wellendichtring · ruhend: O-Ring in Nut', g: '' },
    { name: 'Sicherungsring', f: 'DIN 471 Welle · DIN 472 Bohrung · Bezeichnung d1×s', g: 'z. B. Sicherungsring DIN 471-40×1,75' },
    { name: 'Nutlage', f: 'a = Wälzlagerbreite + Sicherungsringbreite', g: 'a: oben positiv, unten 0 · d2 Welle: oben 0, unten negativ' },
    { name: 'RWDR', f: 'RWDR DIN 3760-A d1×d2×b-NBR', g: 'Bohrung H8, Tiefe b + 0,3 min · Welle h11, Ra 0,2…0,8 drallfrei' },
    { name: 'O-Ring', f: 'O-Ring ISO 3601-1-121B-26,64×2,62-N', g: 'Grösse, Toleranzklasse, d1 innen × d2 Schnur, Sortenmerkmal' },
    { name: 'O-Ring-Verpressung', f: 'Verpressung = (d2 − h) : d2 · 100 %', g: 'h = Nuttiefe aus der Tabelle' },
    { name: 'Bolzenlänge', f: 'l ≥ W + h + d<sub>l</sub> : 2 + l<sub>e</sub>', g: 'W = Breite der Teile, h = Scheibe, d<sub>l</sub> = Splintloch, l<sub>e</sub> = Lochmitte bis Bolzenende (TB S. 250); auf Nennlänge aufrunden' },
  ],
  karten: [
    { id: 'schrauben', title: 'Schraubenarten', ziel: 'Du erkennst acht Schraubenarten und weisst, wofür man sie nimmt.' },
    { id: 'muttern', title: 'Muttern und Sicherungen', ziel: 'Du wählst Mutter, Scheibe und Schraubensicherung passend zur Aufgabe und Temperatur.' },
    { id: 'elemente', title: 'Maschinenelemente nach Funktion', ziel: 'Du wählst Kupplung, Gelenk, Dichtung, Führung oder Spannelement nach der Funktion.' },
    { id: 'formelemente', title: 'Formelemente', ziel: 'Du kennst Zentrierbohrung, Freistich, Kernloch, Durchgangsbohrung, Anfräsung und T-Nut und ihre Normen.' },
    { id: 'bolzen', title: 'Bolzenverbindung zeichnen', ziel: 'Du zeichnest Bolzen, Scheibe und Splint im Schnitt richtig und bestimmst die Bolzenlänge.' },
    { id: 'ringe', title: 'Sicherungsringe nach Tabelle', ziel: 'Du liest s, d2, m und n aus DIN 471/472, bezeichnest den Ring und bemasst die Nut.' },
    { id: 'dichtungen', title: 'Wellendichtringe und O-Ringe nach Tabelle', ziel: 'Du wählst einen RWDR nach DIN 3760 und einen O-Ring nach ISO 3601 und legst die Nut aus.' },
    { id: 'klausur', title: 'Probeklausur Sinnbilder und Normbezeichnungen (30 P)', ziel: 'Du löst eine Klausur zu Gewinde, Stückliste, Kanten, Normteilen, Lager, Zahnrad und Schweissangabe.', hilfreich: ['muttern', 'ringe', 'dichtungen', 'bolzen'] },
  ],
  begriffe: [
    { wort: 'Pass-Schulterschraube', erkl: 'Schraube mit geschliffenem Bund. Der Bund dient als Achse für Hebel oder Rollen.', frage: 'Welche Schraube dient mit ihrem glatten Bund als Drehachse für einen Hebel?' },
    { wort: 'Nutmutter', erkl: 'Flache Mutter mit Nuten am Umfang. Hält Wälzlager axial auf der Welle, mit Hakenschlüssel und Sicherungsblech.', frage: 'Welche Mutter setzt ein Wälzlager axial auf der Welle fest?' },
    { wort: 'Anaerober Klebstoff', erkl: 'Schraubensicherung, die im Gewindespalt ohne Luft aushärtet. Hält bis etwa 200 °C.', frage: 'Wie heisst ein Klebstoff, der unter Luftabschluss im Gewinde aushärtet?' },
    { wort: 'Zentrierbohrung', erkl: 'Kegelige Bohrung an der Stirnseite einer Welle für die Körnerspitze beim Drehen und Schleifen.', frage: 'Welches Formelement nimmt die Körnerspitze beim Drehen zwischen Spitzen auf?' },
    { wort: 'Radial-Wellendichtring (RWDR)', erkl: 'Dichtring mit Dichtlippe und Feder für drehende Wellen, Norm DIN 3760.', frage: 'Welcher Dichtring dichtet eine drehende Welle mit einer Lippe und einer Feder ab?' },
    { wort: 'Schnurstärke', erkl: 'Dicke d2 eines O-Rings im Querschnitt.', frage: 'Wie heisst der Querschnittsdurchmesser d2 eines O-Rings?' },
  ],
  erkl: ERKL['normteile'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_BOLZEN, ...KLAUSUR, ...ABWECHSLUNG],
};
