import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { messschraube, messuhrVergleich } from '../messtechnik';
import { AUFGABEN } from './aufgaben';

export const messen: Kapitel = {
  id: 'messen',
  title: 'Messen und Prüfen',
  kurz: 'Bügelmessschraube ablesen, Vergleichsmessung mit Messuhr und Endmassen, gut oder Ausschuss, Messregeln',
  formeln: [
    { name: 'Skalenwert Messschraube', f: 'Skalenwert = P : n', g: 'P = Steigung der Spindel (meist 0,5 mm), n = Teilstriche der Trommel (meist 50) → 0,01 mm' },
    { name: 'Messschraube ablesen', f: 'Messwert = Hülse (ganze + halbe mm) + Trommelstrich · 0,01 mm', g: 'bei Messbereich 25–50 mm noch + 25 mm' },
    { name: 'Vergleichsmessung', f: 'Istmass = Endmass-Stapel + Anzeige', g: 'Anzeige mit Vorzeichen: Zeiger rechts von 0 = Plus, links = Minus' },
    { name: 'Wärmedehnung', f: 'Δl = α · l · ΔT', g: 'Stahl α = 0,000012 1/K, ΔT = Temperatur − 20 °C' },
  ],
  karten: [
    { id: 'schraube', title: 'Bügelmessschraube', ziel: 'Du liest die Messschraube auf 0,01 mm ab und erklärst Skalenwert und Ratsche.' },
    { id: 'uhr', title: 'Messuhr und Endmasse', ziel: 'Du misst mit der Messuhr im Vergleich zu Endmassen und entscheidest gut oder Ausschuss.' },
    { id: 'regeln', title: 'Messregeln', ziel: 'Du wählst das passende Messmittel und beachtest 20 °C, Nullpunkt und Sauberkeit.', hilfreich: ['schraube', 'uhr'] },
  ],
  begriffe: [
    { wort: 'Skalenwert', erkl: 'Wert eines Teilstrichs. Bügelmessschraube: 0,5 mm : 50 = 0,01 mm.', frage: 'Wie heisst der Wert, den ein einzelner Teilstrich einer Skala anzeigt?' },
    { wort: 'Trommel', erkl: 'Drehbarer Teil der Messschraube mit 50 Teilstrichen. Eine Umdrehung = 0,5 mm.', frage: 'Welcher Teil der Bügelmessschraube zeigt die Hundertstel an?', bild: () => messschraube({ wert: 7.38, zeigeWert: true }) },
    { wort: 'Ratsche', erkl: 'Rutschkupplung am Ende der Messschraube. Sie begrenzt die Messkraft.', frage: 'Mit welchem Teil der Messschraube sorgt man für immer gleiche Messkraft?', falle: 'Fest zudrehen biegt den Bügel auf: Der Wert wird zu klein.' },
    { wort: 'Vergleichsmessung', erkl: 'Messuhr auf einem Endmass-Stapel auf 0 stellen, dann nur den Unterschied zum Werkstück ablesen.', frage: 'Wie heisst eine Messung, bei der man nur den Unterschied zu einem Normal abliest?', bild: () => messuhrVergleich({ stapel: [40, 1.5], abw: 0.03 }) },
    { wort: 'Endmass', erkl: 'Sehr genauer Stahl- oder Keramikblock. Mehrere lassen sich zu einem Stapel ansprengen.', frage: 'Mit welchen genauen Blöcken baut man ein Sollmass für die Messuhr auf?' },
    { wort: 'Referenztemperatur', erkl: 'Alle Masse einer Zeichnung gelten bei 20 °C.', frage: 'Bei welcher Temperatur gelten die Masse auf einer technischen Zeichnung?', merk: '20 °C. Warme Teile erst abkühlen lassen.' },
  ],
  erkl: ERKL['messen'],
  aufgaben: AUFGABEN,
};
