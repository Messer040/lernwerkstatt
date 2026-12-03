import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const normteile: Kapitel = {
  id: 'normteile',
  title: 'Normteile und Formelemente',
  kurz: 'Schraubenarten, Muttern, Sicherungen, Maschinenelemente nach Funktion, Formelemente',
  formeln: [
    { name: 'Kernloch', f: 'Kernloch-Ø ≈ d − P', g: 'M8: 8 − 1,25 = 6,75 → Bohrer 6,8 mm' },
    { name: 'Durchgangsbohrung M8', f: 'fein 8,4 · mittel 9 · grob 10 mm', g: '' },
    { name: 'Sicherungen', f: 'Kunststoffring bis ≈ 80 °C · anaerober Klebstoff bis ≈ 200 °C', g: 'darüber Ganzmetall-Sicherungsmuttern' },
    { name: 'Dichtungen', f: 'drehend: Radial-Wellendichtring · ruhend: O-Ring in Nut', g: '' },
  ],
  karten: [
    { id: 'schrauben', title: 'Schraubenarten', ziel: 'Du erkennst acht Schraubenarten und weisst, wofür man sie nimmt.' },
    { id: 'muttern', title: 'Muttern und Sicherungen', ziel: 'Du wählst Mutter, Scheibe und Schraubensicherung passend zur Aufgabe und Temperatur.' },
    { id: 'elemente', title: 'Maschinenelemente nach Funktion', ziel: 'Du wählst Kupplung, Gelenk, Dichtung, Führung oder Spannelement nach der Funktion.' },
    { id: 'formelemente', title: 'Formelemente', ziel: 'Du kennst Zentrierbohrung, Freistich, Kernloch, Durchgangsbohrung, Anfräsung und T-Nut.' },
  ],
  begriffe: [
    { wort: 'Pass-Schulterschraube', erkl: 'Schraube mit geschliffenem Bund. Der Bund dient als Achse für Hebel oder Rollen.', frage: 'Welche Schraube dient mit ihrem glatten Bund als Drehachse für einen Hebel?' },
    { wort: 'Nutmutter', erkl: 'Flache Mutter mit Nuten am Umfang. Hält Wälzlager axial auf der Welle, mit Hakenschlüssel und Sicherungsblech.', frage: 'Welche Mutter setzt ein Wälzlager axial auf der Welle fest?' },
    { wort: 'Anaerober Klebstoff', erkl: 'Schraubensicherung, die im Gewindespalt ohne Luft aushärtet. Hält bis etwa 200 °C.', frage: 'Wie heisst ein Klebstoff, der unter Luftabschluss im Gewinde aushärtet?' },
    { wort: 'Zentrierbohrung', erkl: 'Kegelige Bohrung an der Stirnseite einer Welle für die Körnerspitze beim Drehen und Schleifen.', frage: 'Welches Formelement nimmt die Körnerspitze beim Drehen zwischen Spitzen auf?' },
  ],
  erkl: ERKL['normteile'],
  aufgaben: AUFGABEN,
};
