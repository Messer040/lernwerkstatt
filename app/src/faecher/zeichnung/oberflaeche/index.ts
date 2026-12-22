import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { grundsymbole } from './bilder';
import { KLAUSUR } from './klausur';

export const oberflaeche: Kapitel = {
  id: 'oberflaeche',
  title: 'Oberflächenbeschaffenheit',
  kurz: 'Symbole a–e, Ra und Rz, Messstrecken, 16%-Regel, Rillenrichtung, Regeln zum Eintragen, Sammelangabe',
  formeln: [
    { name: 'Grundsymbole', f: 'offen = Verfahren frei · Querlinie = Materialabtrag gefordert · Kreis = Materialabtrag unzulässig', g: 'Kreis: Anlieferungszustand (Guss-, Walz-, Schmiede-, Blechteile)' },
    { name: 'Rz', f: 'Rz = (Rz1 + Rz2 + … + Rz5) : 5 · Rzi = Zp + Zv', g: 'Zp höchste Spitze, Zv tiefstes Tal je Einzelmessstrecke Lr, in µm' },
    { name: 'Ra', f: 'Ra = (Ra1 + Ra2 + … + Ra5) : 5', g: 'arithmetischer Mittelwert der Abweichungen von der Mittellinie (Rechteck Ra × Lr = Profilflächen)' },
    { name: 'Rmax', f: 'Rmax = grösstes Rzi der fünf Einzelmessstrecken', g: 'alter Name (nicht mehr im Normen-Auszug), empfindlich auf einzelne Kratzer' },
    { name: 'Messstrecke', f: 'Ln = 5 × Lr (Lr = λc)', g: 'Ra 0,1–2 µm: Lr = 0,8 mm, Ln = 4 mm · andere Anzahl am Kurzzeichen: Ra3 = 3 Strecken' },
    { name: '16%-Regel', f: 'gut, wenn höchstens 16 % der Messwerte über dem Grenzwert liegen', g: 'Regelfall. Zusatz «max»: kein Wert darf darüber' },
    { name: 'Positionen a–e', f: 'a Kenngrösse mit Wert · b zweite Kenngrösse · c Verfahren, Behandlung, Beschichtung · d Rillenrichtung · e Bearbeitungszugabe (mm)', g: 'Kreis an der Ecke: gleiche Oberfläche rund um die Kontur' },
    { name: 'Sammelangabe', f: 'Ra 6,3 (√) = alle Flächen ohne eigenes Symbol, Ausnahmen stehen am Teil', g: 'in der Klammer: leeres Grundsymbol oder alle Ausnahmen mit Symbol; steht beim Schriftfeld oder neben der Positionsnummer' },
    { name: 'Kein Symbol', f: 'Gewinde · Löcher nur gebohrt oder gestanzt · Anfräsungen und Senkungen für Schrauben · Kantenbruch an Gussteilen', g: 'sofern keine besonderen Anforderungen; es gilt die Sammelangabe beim Schriftfeld' },
    { name: 'Alt und neu (Zusatz)', f: 'ISO 1302: 16%-Regel, Rillenrichtung unten rechts, Rundum-Kreis · ISO 21920: Höchstwert-Regel (16% nur mit T16%), Rillenrichtung über dem Strich, kein Rundum-Kreis', g: 'In Schule und Normen-Auszug gilt ISO 1302. ISO 21920 steht im GPS-Guide.' },
  ],
  karten: [
    { id: 'symbole', title: 'Symbole lesen', ziel: 'Du liest Art, Ra, Verfahren, Zugabe und Rillenrichtung am Symbol.' },
    { id: 'kenngroessen', title: 'Ra, Rz, Rmax', ziel: 'Du rechnest Rz und Rmax aus einem Profil und kennst die Grössenordnung von Ra.' },
    { id: 'regeln', title: 'Eintragen und Regeln', ziel: 'Du weisst, wo Symbole hingehören, welche Flächen keines bekommen, und findest Fehler.', hilfreich: ['symbole'] },
    { id: 'messen', title: 'Messen und prüfen', ziel: 'Du kennst Profile, Messstrecken und die 16%-Regel und beurteilst eine gemessene Fläche.', hilfreich: ['kenngroessen'] },
    { id: 'altneu', title: 'Alt und neu: ISO 1302 und ISO 21920', ziel: 'Zusatz aus dem GPS-Guide: Du erkennst eine Angabe nach der neuen Norm und kennst die drei wichtigsten Unterschiede. Geprüft wird ISO 1302.', hilfreich: ['symbole', 'messen'] },
    { id: 'klausur', title: 'Probeklausur Oberflächenbeschaffenheit (30 P)', ziel: 'Du findest falsche Symbole, trägst Wortangaben ein, rechnest Ra und Rz und wählst Verfahren und Rauheit nach der Funktion.', hilfreich: ['symbole', 'kenngroessen', 'regeln'] },
  ],
  begriffe: [
    { wort: 'Ra (Mittenrauwert)', erkl: 'Mittlere Abweichung des Profils von der Mittellinie, in µm.', frage: 'Welcher Kennwert gibt die mittlere Abweichung des Profils von der Mittellinie an?' },
    { wort: 'Rz (gemittelte Rautiefe)', erkl: 'Mittelwert der fünf Einzelwerte Rz1 bis Rz5. Jeder Einzelwert = höchste Spitze Zp + tiefstes Tal Zv.', frage: 'Wie heisst der Mittelwert der fünf Einzelrautiefen?' },
    { wort: '16%-Regel', erkl: 'Regelfall beim Prüfen: Die Fläche ist gut, wenn nicht mehr als 16 % der Messwerte über dem Grenzwert liegen.', frage: 'Welche Regel gilt beim Prüfen eines Ra-Werts, wenn kein Zusatz «max» steht?' },
    { wort: 'Einzelmessstrecke Lr', erkl: 'Teilstück der Messung. Im Regelfall 5 Stück hintereinander; Lr = Grenzwellenlänge λc.', frage: 'Wie heisst das Teilstück, aus dem je ein Ra- oder Rz-Einzelwert berechnet wird?' },
    { wort: 'Sammelangabe', erkl: 'Angabe beim Schriftfeld für alle Flächen ohne eigenes Symbol. In Klammern stehen die abweichenden Symbole.', frage: 'Wie heisst die Oberflächenangabe beim Schriftfeld, die für alle übrigen Flächen gilt?' },
    { wort: 'Rillenrichtung', erkl: 'Lage der Bearbeitungsspuren zur Projektionsebene: =, ⊥, X, M, C, R.', frage: 'Was gibt das Zeichen unten rechts am Oberflächensymbol an?' },
    { wort: 'max-Regel', erkl: 'Zusatz «max» am Kurzzeichen, z. B. Ramax 0,8: Kein einziger Messwert darf über dem Grenzwert liegen.', frage: 'Welche Regel gilt, wenn am Kurzzeichen ein Zusatz steht und kein einziger Messwert über dem Grenzwert liegen darf?' },
    { wort: 'Abgekürzte Angabe', erkl: 'Symbol mit Kleinbuchstaben (x, y). Was der Buchstabe bedeutet, steht an anderer Stelle der Zeichnung.', frage: 'Wie heisst die Oberflächenangabe, bei der nur ein Kleinbuchstabe am Symbol steht?' },
    { wort: 'Rundum-Symbol', erkl: 'Kreis an der Ecke zwischen Schenkel und Strich (ISO 1302): gleiche Oberfläche für alle Flächen der gezeichneten Kontur. In ISO 21920 gibt es ihn nicht mehr.', frage: 'Wie heisst das Oberflächensymbol mit dem kleinen Kreis an der Ecke zwischen Schenkel und waagrechtem Strich?' },
    { wort: 'T16%', erkl: 'Zusatz nach ISO 21920 (GPS-Guide): Es gilt die 16%-Regel. Ohne diesen Zusatz gilt dort die Höchstwert-Regel.', frage: 'Mit welchem Zusatz verlangt man nach der neuen Norm die alte Prüfregel mit den Ausreissern?' },
    { wort: 'Spanlos (Kreis-Symbol)', erkl: 'Spanende Bearbeitung verboten. Fläche bleibt im Anlieferungszustand oder wird gewalzt, gezogen, gepresst.', frage: 'Was bedeutet der Kreis im Oberflächensymbol?', bild: () => grundsymbole() },
  ],
  erkl: ERKL['oberflaeche'],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG, ...KLAUSUR],
};
