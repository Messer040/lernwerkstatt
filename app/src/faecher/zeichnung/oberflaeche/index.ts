import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { grundsymbole } from './bilder';

export const oberflaeche: Kapitel = {
  id: 'oberflaeche',
  title: 'Oberflächenbeschaffenheit',
  kurz: 'Symbole a–e, Ra und Rz, Messstrecken, 16%-Regel, Rillenrichtung, Regeln zum Eintragen, Sammelangabe',
  formeln: [
    { name: 'Grundsymbole', f: 'offen = Verfahren frei · Querlinie = Materialabtrag gefordert · Kreis = Materialabtrag unzulässig', g: 'Kreis: Anlieferungszustand (Guss-, Walz-, Schmiede-, Blechteile)' },
    { name: 'Rz', f: 'Rz = (Rz1 + Rz2 + … + Rz5) : 5 · Rzi = Zp + Zv', g: 'Zp höchste Spitze, Zv tiefstes Tal je Einzelmessstrecke Lr, in µm' },
    { name: 'Ra', f: 'Ra = (Ra1 + Ra2 + … + Ra5) : 5', g: 'arithmetischer Mittelwert der Abweichungen von der Mittellinie (Rechteck Ra × Lr = Profilflächen)' },
    { name: 'Rmax', f: 'Rmax = grösstes Rzi der fünf Einzelmessstrecken', g: 'alte Kenngrösse, empfindlich auf einzelne Kratzer' },
    { name: 'Messstrecke', f: 'Ln = 5 × Lr (Lr = λc)', g: 'Ra 0,1–2 µm: Lr = 0,8 mm, Ln = 4 mm · andere Anzahl am Kurzzeichen: Ra3 = 3 Strecken' },
    { name: '16%-Regel', f: 'gut, wenn höchstens 16 % der Messwerte über dem Grenzwert liegen', g: 'Regelfall. Zusatz «max»: kein Wert darf darüber' },
    { name: 'Positionen a–e', f: 'a Kenngrösse mit Wert · b zweite Kenngrösse · c Verfahren, Behandlung, Beschichtung · d Rillenrichtung · e Bearbeitungszugabe (mm)', g: 'Kreis an der Ecke: gleiche Oberfläche rund um die Kontur' },
    { name: 'Kein Symbol', f: 'Gewinde · Löcher nur gebohrt oder gestanzt · Anfräsungen und Senkungen für Schrauben · Kantenbruch an Gussteilen', g: 'sofern keine besonderen Anforderungen; es gilt die Sammelangabe beim Schriftfeld' },
  ],
  karten: [
    { id: 'symbole', title: 'Symbole lesen', ziel: 'Du liest Art, Ra, Verfahren, Zugabe und Rillenrichtung am Symbol.' },
    { id: 'kenngroessen', title: 'Ra, Rz, Rmax', ziel: 'Du rechnest Rz und Rmax aus einem Profil und kennst die Grössenordnung von Ra.' },
    { id: 'regeln', title: 'Eintragen und Regeln', ziel: 'Du weisst, wo Symbole hingehören, welche Flächen keines bekommen, und findest Fehler.', hilfreich: ['symbole'] },
    { id: 'messen', title: 'Messen und prüfen', ziel: 'Du kennst Profile, Messstrecken und die 16%-Regel und beurteilst eine gemessene Fläche.', hilfreich: ['kenngroessen'] },
  ],
  begriffe: [
    { wort: 'Ra (Mittenrauwert)', erkl: 'Mittlere Abweichung des Profils von der Mittellinie, in µm.', frage: 'Welcher Kennwert gibt die mittlere Abweichung des Profils von der Mittellinie an?' },
    { wort: 'Rz (gemittelte Rautiefe)', erkl: 'Mittelwert der fünf Einzelwerte Rz1 bis Rz5. Jeder Einzelwert = höchste Spitze Zp + tiefstes Tal Zv.', frage: 'Wie heisst der Mittelwert der fünf Einzelrautiefen?' },
    { wort: '16%-Regel', erkl: 'Regelfall beim Prüfen: Die Fläche ist gut, wenn nicht mehr als 16 % der Messwerte über dem Grenzwert liegen.', frage: 'Welche Regel gilt beim Prüfen eines Ra-Werts, wenn kein Zusatz «max» steht?' },
    { wort: 'Einzelmessstrecke Lr', erkl: 'Teilstück der Messung. Im Regelfall 5 Stück hintereinander; Lr = Grenzwellenlänge λc.', frage: 'Wie heisst das Teilstück, aus dem je ein Ra- oder Rz-Einzelwert berechnet wird?' },
    { wort: 'Sammelangabe', erkl: 'Angabe beim Schriftfeld für alle Flächen ohne eigenes Symbol. In Klammern stehen die abweichenden Symbole.', frage: 'Wie heisst die Oberflächenangabe beim Schriftfeld, die für alle übrigen Flächen gilt?' },
    { wort: 'Rillenrichtung', erkl: 'Lage der Bearbeitungsspuren zur Projektionsebene: =, ⊥, X, M, C, R.', frage: 'Was gibt das Zeichen unten rechts am Oberflächensymbol an?' },
    { wort: 'Spanlos (Kreis-Symbol)', erkl: 'Spanende Bearbeitung verboten. Fläche bleibt im Anlieferungszustand oder wird gewalzt, gezogen, gepresst.', frage: 'Was bedeutet der Kreis im Oberflächensymbol?', bild: () => grundsymbole() },
  ],
  erkl: ERKL['oberflaeche'],
  aufgaben: AUFGABEN,
};
