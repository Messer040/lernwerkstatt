// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder (Zahnräder nach Machine World 4.5).
import type { Wissen } from '../../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  z23: ['m = d_a : (z + 2)', 'd = m · z', 'p = π · m', 'd_f = d − 2 · (m + c)'],
  z27: ['F_a = F_u · tan β'],
  z30: ['d = m · z'],
  z31: ['d = m · z', 'h_f = (d − d_f) : 2', 'c = h_f − m'],
  z32: ['a = (d_2 − d_1) : 2 = m · (z_2 − z_1) : 2'],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Zahnräder', art, titel, text, kapitel: 'zahnrad', quelle: 'Machine World Kap. 4.5, Seiten von Elias, 10.12.2026', datum: '2026-12-10', ...o,
});
export const WISSEN: Wissen[] = [
  w('mw-zahnrad-eigenschaften', 'merksatz', 'Zahnräder: Vor- und Nachteile',
    '<b>Vorteile:</b> formschlüssig, darum kein Schlupf und genaue Übersetzung; grosse Drehmomente; wenig Platz; hoher Wirkungsgrad. <b>Nachteile:</b> laut, braucht Schmierung, gibt Stösse hart weiter, genaue und teure Fertigung. Bei Überlast rutscht nichts durch, Zähne können brechen.'),
  w('mw-zahnrad-masse', 'bild', 'Masse am Zahn',
    'Kopfhöhe h_a = m. Fusshöhe h_f = m + c. Das Kopfspiel c ist 0,1 bis 0,3 · m, meist 0,25 · m. Die Teilung p misst man auf dem Teilkreis. Im Eingriff berühren sich die beiden Teilkreise (Punkt im Bild).', { formel: 'h = 2 · m + c;  p = π · m', bild: 'mw-zahn-masse' }),
  w('mw-zahnrad-modulreihe', 'bild', 'Modulreihe: Sprünge',
    'Der Modul ist genormt. Von 1 bis 3 mm steigt er in Schritten von 0,25 mm, bis 6 mm um 0,5 mm, bis 12 mm um 1 mm, bis 22 mm um 2 mm, bis 28 mm um 3 mm. Verlangt die Rechnung einen Zwischenwert, nimmt man den nächsten nach oben.', { bild: 'mw-modulreihe' }),
  w('mw-verzahnungsarten', 'bild', 'Verzahnungsarten bei Stirnrädern',
    '<b>Gerade:</b> wenig Reibung, keine Axialkraft, aber laut und empfindlich gegen Formfehler. <b>Schräg:</b> mehrere Zähne zugleich im Eingriff, darum leise und gut für hohe Drehzahlen, aber mit Axialkraft. <b>Pfeil und doppelschräg:</b> leise, die Axialkräfte heben sich auf.', { bild: 'mw-verzahnungsarten' }),
  w('mw-zahnrad-axialkraft', 'formel', 'Axialkraft bei schrägen Zähnen',
    'Die Zahnkraft F steht senkrecht auf dem schrägen Zahn. Ein Anteil dreht das Rad (F_u), ein Anteil schiebt es längs der Achse (F_a). Das Festlager muss F_a aufnehmen. Kehrt die Umfangskraft um, kehrt auch F_a um.', { formel: 'F_a = F_u · tan β', bild: 'mw-zahnkraft' }),
  w('mw-kegelrad-arten', 'bild', 'Verzahnungsarten bei Kegelrädern',
    'Geradverzahnt: Die Zähne zeigen auf die Kegelspitze. Schrägverzahnt: Sie zielen daran vorbei. Bogenverzahnt: Sie sind gekrümmt. In dieser Reihenfolge wird der Lauf ruhiger und das Getriebe besser für hohe Drehzahlen. Bogenverzahnte Räder mit leicht versetzten Wellen heissen Hypoidräder.', { bild: 'mw-kegelraeder' }),
  w('mw-evolvente', 'begriff', 'Evolvente',
    'Sie entsteht, wenn eine Gerade auf einem Kreis abrollt, wie ein Faden, der gespannt von einer Rolle abgewickelt wird. Evolvente und Gegenevolvente sind die zwei Flanken eines Zahns. Übliche Form im Maschinenbau und Fahrzeugbau.', { bild: 'mw-evolvente' }),
  w('mw-zykloide', 'begriff', 'Zykloide',
    'Ein Punkt auf einem rollenden Kreis zeichnet sie. Auf einer Geraden: Orthozykloide. Aussen auf einem Kreis: Epizykloide. Innen in einem Kreis: Hypozykloide. Epi- und Hypozykloide bilden zusammen die Flanke. Einsatz: Feinwerktechnik, vor allem mechanische Uhren.', { bild: 'mw-zykloide' }),
  w('mw-hohlrad', 'formel', 'Innenverzahnung: Hohlrad und Ritzel',
    'Das Ritzel läuft innen im Hohlrad. Beide drehen gleich herum. Der Achsabstand ist die Differenz der Teilkreisradien. Das spart viel Platz.', { formel: 'a = (d_2 − d_1) : 2', bild: 'mw-hohlrad' }),
];
export const BILDER: Record<string, () => SVGSVGElement> = {
  'mw-zahn-masse': () => B.eingriff({ ha: 'h_a', hf: 'h_f', h: 'h', p: 'p', c: 'c', d: 'd', da: 'd_a', df: 'd_f' }),
  'mw-modulreihe': () => B.modulTabelle(),
  'mw-verzahnungsarten': () => B.vierArten(),
  'mw-zahnkraft': () => B.zahnkraft(20),
  'mw-kegelraeder': () => B.kegelraeder(['gerade', 'schraeg', 'bogen'], ['gerade', 'schräg', 'bogenförmig']),
  'mw-evolvente': () => B.kurve('evolvente'),
  'mw-zykloide': () => B.kurve('epi'),
  'mw-hohlrad': () => B.hohlrad({ z1: 20, z2: 60 }, { beide: true }),
};
