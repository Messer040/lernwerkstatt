// Kapitel «GPS: Ringsum und Ebenen-Indikatoren» (A16, GPS-Paket G7, 22.12.2026).
// Begriffe nach Normen-Auszug (NA S. 128–134, 138); «rundherum» nur im Tabellenbuch (S. 119) und im ISO-GPS-Guide.
import type { Begriff, Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { indikatorTafel, profilteil, type Ind } from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });
const eins = (i: Ind) => () => indikatorTafel([i]);

export const gpsEbenen: Kapitel = {
  id: 'ebenen',
  title: 'GPS: Ringsum und Ebenen-Indikatoren',
  kurz: 'Kreis am Knick, SZ/CZ/UF, vier Indikatoren, zwischen, Teillänge, Strichpunktlinie',
  formeln: [
    { name: 'Ringsum (rundum)', f: 'Kreis am Knick der Hinweislinie', g: 'gilt für die ganze Kontur der Ansicht, nicht für Vorderseite, Rückseite und Bohrungen (NA S. 133)' },
    { name: 'Rundherum (Zusatz)', f: 'Doppelkreis am Knick', g: 'gilt für alle Flächen des Teils (nur TB S. 119 und GPS-Guide)' },
    { name: 'SZ, CZ, UF', f: 'SZ getrennt · CZ verbunden · UF ein Element', g: 'SZ und CZ hinter dem Wert, UF über dem Toleranzindikator (NA S. 130–134)' },
    { name: 'Zone am Radius', f: 'R_max = R + t : 2, R_min = R − t : 2', g: 'Zone symmetrisch zur Sollkontur, t = Toleranzwert in mm' },
    { name: 'Schnittebene', f: 'links spitz: gilt für Linien', g: 'sagt, in welcher Richtung die tolerierten Linien auf der Fläche laufen (NA S. 128)' },
    { name: 'Orientierungsebene', f: 'beidseitig spitz: gilt für Achsen', g: 'sagt, wie die zwei Ebenen der Zone liegen (NA S. 129)' },
    { name: 'Richtungselement', f: 'Pfeil links: Richtung der Zonenweite', g: 'z. B. Rundheit am Kegel rechtwinklig zum Mantel (NA S. 129, TB S. 118)' },
    { name: 'Kollektionsebene', f: 'Kreis links: gehört zu «ringsum»', g: 'sagt, in welcher Ebene die Kontur liegt (NA S. 129, 133)' },
    { name: 'Reihenfolge rechts am Rahmen', f: '1. Schnittebene, 2. Orientierungsebene oder Richtungselement, 3. Kollektionsebene', g: 'TB S. 118' },
    { name: 'Ganze Länge und Teillänge', f: 'oben 0,1, darunter 0,05/200', g: '0,1 mm auf alles, 0,05 mm auf jede beliebige Länge von 200 mm (NA S. 138)' },
    { name: 'Gleichmässig schief', f: 'Anstieg = t_Teil · L : l_Teil ≤ t_ganz', g: 'L = ganze Länge, l_Teil = Teillänge in mm; die strengere Grenze entscheidet' },
    { name: 'Fester Bereich', f: 'breite Strichpunktlinie oder K ↔ L', g: 'Lage und Länge mit theoretisch genauen Massen (NA S. 133, 138)' },
  ],
  karten: [
    { id: 'ringsum', title: 'Ringsum: Welche Flächen gelten?', ziel: 'Du zählst die Flächen bei Kreis und Doppelkreis und unterscheidest SZ, CZ und UF.' },
    { id: 'indikator', title: 'Vier Indikatoren rechts am Rahmen', ziel: 'Du erkennst Schnitt-, Orientierungs- und Kollektionsebene und Richtungselement an der Form und wendest sie an.', hilfreich: ['ringsum'] },
    { id: 'bereich', title: 'Nur ein Teil der Fläche', ziel: 'Du liest «zwischen», Toleranz/Teillänge und die breite Strichpunktlinie und rechnest mit Messwerten.' },
  ],
  erkl: {
    lesen: ['Kreis am Knick: ringsum, die ganze Kontur.', 'Kästchen rechts am Rahmen: Indikator für eine Ebene oder eine Richtung.', 'Orange: tolerierter Bereich oder Toleranzzone.', 'Mass im Rechteck: theoretisch genau, ohne Toleranz.'],
    alltag: 'Ein Ausstecher für Guetsli: «Ringsum» ist der Rand vom Guetsli. Oben und unten gehören nicht dazu.',
    falle: 'Vorderseite und Rückseite bei «ringsum» mitzählen. Der Kreis meint nur die Kontur.',
    test: 'Kreis am Knick = ringsum (Kontur). Links spitz = Schnittebene, beidseitig spitz = Orientierungsebene, Kreis = Kollektionsebene, Pfeil = Richtungselement.',
  },
  begriffe: [
    q('Was bedeutet ein Kreis am Knick der Hinweislinie eines Toleranzindikators?', 'Ringsum (auch: rundum)',
      'Die Toleranz gilt für alle Flächen der Kontur in dieser Ansicht (NA S. 133). Vorderseite, Rückseite und Bohrungen gehören nicht dazu.',
      { falle: 'Doppelkreis = «rundherum»: alle Flächen des Teils (nur TB und GPS-Guide).', bild: () => profilteil({ art: 'stufe', loch: false, wert: '0,2', mod: 'CZ', rund: 'ringsum' }) }),
    q('Welches Kästchen (links spitz, rechts gerade) sagt, in welcher Richtung tolerierte Linien auf einer Fläche laufen?', 'Schnittebenen-Indikator',
      'Er hängt rechts am Toleranzindikator. Die Ebene schneidet die Fläche, die Schnittlinie ist toleriert (NA S. 128).',
      { bsp: 'Geradheit nur in Längsrichtung einer Schiene.', bild: eins({ art: 'schnitt', sym: 'parallelitaet', b: 'B' }) }),
    q('Welches Kästchen (beidseitig spitz) sagt bei einer Bohrungsachse, wie die zwei Ebenen der Toleranzzone liegen?', 'Orientierungsebenen-Indikator',
      'Es braucht ihn, wenn eine Achse in zwei Richtungen verschieden toleriert ist. Die Zone ist dann ein Quader (NA S. 129, 132).',
      { bild: eins({ art: 'orient', sym: 'rechtwinkligkeit', b: 'B' }) }),
    q('Welches Kästchen mit einem Kreis links gehört zu «ringsum» und sagt, um welche Kontur es geht?', 'Kollektionsebenen-Indikator',
      'Alle Flächen, die von Ebenen in dieser Lage geschnitten werden, gehören zur Angabe (NA S. 129, 133).',
      { merk: 'Kreis am Knick, Kreis am Kästchen: Die zwei gehören zusammen.', bild: eins({ art: 'kollektion', sym: 'parallelitaet', b: 'A' }) }),
    q('Eine Toleranz gilt nur für ein festes Stück einer Fläche. Mit welcher Linie zeigt man das an?', 'Breite Strichpunktlinie',
      'Sie liegt neben der Körperkante über dem Bereich. Anfang und Länge stehen als theoretisch genaue Masse (NA S. 138).',
      { falle: '«0,05/200» ist etwas anderes: Das gilt auf jeder beliebigen Länge von 200 mm.' }),
  ],
  aufgaben: AUFGABEN,
};
