import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { grundsymbole } from './bilder';

export const oberflaeche: Kapitel = {
  id: 'oberflaeche',
  title: 'Oberflächenbeschaffenheit',
  kurz: 'Symbole, Ra und Rz, Rillenrichtung, Regeln zum Eintragen, Sammelangabe',
  formeln: [
    { name: 'Grundsymbole', f: 'offen = frei · Querstrich = spanend · Kreis = spanlos', g: 'spanlos: Anlieferungszustand, walzen, ziehen, pressen' },
    { name: 'Rz', f: 'Rz = (Z1 + Z2 + Z3 + Z4 + Z5) : 5', g: 'Mittelwert der fünf Einzelrautiefen, in µm' },
    { name: 'Rmax', f: 'Rmax = grösste Einzelrautiefe', g: 'empfindlich auf einzelne Kratzer' },
    { name: 'Ra', f: 'Ra = mittlere Abweichung von der Mittellinie', g: 'in µm; N6 = 0,8 µm, jede Klasse etwa doppelt' },
    { name: 'Positionen am Symbol', f: 'links: Zugabe · unter der Linie: Ra · über der Linie: Verfahren · unten rechts: Rillenrichtung', g: 'zwei Werte: oben Höchstwert, unten Mindestwert' },
    { name: 'Kein Symbol', f: 'Gewinde, Fasen, Senkungen, Kantenbruch, gebohrte Löcher', g: 'fallen unter die Sammelangabe beim Schriftfeld' },
  ],
  karten: [
    { id: 'symbole', title: 'Symbole lesen', ziel: 'Du liest Art, Ra, Verfahren, Zugabe und Rillenrichtung am Symbol.' },
    { id: 'kenngroessen', title: 'Ra, Rz, Rmax', ziel: 'Du rechnest Rz und Rmax aus einem Profil und kennst die Grössenordnung von Ra.' },
    { id: 'regeln', title: 'Eintragen und Regeln', ziel: 'Du weisst, wo Symbole hingehören, welche Flächen keines bekommen, und findest Fehler.', hilfreich: ['symbole'] },
  ],
  begriffe: [
    { wort: 'Ra (Mittenrauwert)', erkl: 'Mittlere Abweichung des Profils von der Mittellinie, in µm.', frage: 'Welcher Kennwert gibt die mittlere Abweichung des Profils von der Mittellinie an?' },
    { wort: 'Rz (gemittelte Rautiefe)', erkl: 'Mittelwert der fünf Einzelrautiefen Z1 bis Z5.', frage: 'Wie heisst der Mittelwert der fünf Einzelrautiefen?' },
    { wort: 'Sammelangabe', erkl: 'Angabe beim Schriftfeld für alle Flächen ohne eigenes Symbol. In Klammern stehen die abweichenden Symbole.', frage: 'Wie heisst die Oberflächenangabe beim Schriftfeld, die für alle übrigen Flächen gilt?' },
    { wort: 'Rillenrichtung', erkl: 'Lage der Bearbeitungsspuren zur Projektionsebene: =, ⊥, X, M, C, R.', frage: 'Was gibt das Zeichen unten rechts am Oberflächensymbol an?' },
    { wort: 'Spanlos (Kreis-Symbol)', erkl: 'Spanende Bearbeitung verboten. Fläche bleibt im Anlieferungszustand oder wird gewalzt, gezogen, gepresst.', frage: 'Was bedeutet der Kreis im Oberflächensymbol?', bild: () => grundsymbole() },
  ],
  erkl: ERKL['oberflaeche'],
  aufgaben: AUFGABEN,
};
