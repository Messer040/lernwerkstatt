// Kapitel «GPS: Lochbilder und Position» (A15, GPS-Paket G3, 21.12.2026).
// Begriffe nach Normen-Auszug (NA S. 127, 132, 134, 138, 141); SIM und Orientierungsebenen-Indikator nur im ISO-GPS-Guide.
import type { Begriff, Kapitel } from '../../../core/types';
import { z } from '../../../core/gps';
import { nurRahmen } from '../bezuege/bilder';
import { AUFGABEN } from './aufgaben';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const gpsPosition: Kapitel = {
  id: 'position',
  title: 'GPS: Lochbilder und Position',
  kurz: 'n× mit theoretisch genauen Massen, ± gegen ⌀, Zone ohne ⌀, CZ, SZ, SIM',
  formeln: [
    { name: 'Theoretisch genaues Mass (TED)', f: 'Mass im Rechteck, ohne Toleranz', g: 'legt den Sollort fest; die Abweichung begrenzt nur der Toleranzindikator (NA S. 138)' },
    { name: 'n× über dem Indikator', f: '4× ⌀9 → gilt für 4 gleiche Bohrungen', g: 'jede Bohrung bekommt ihre eigene Zone' },
    { name: 'Positionsabweichung', f: 'f = 2 · √(Δx² + Δy²) ≤ t', g: 'Δx, Δy = Abweichung der Ist-Achse von der Sollage in mm, t = ⌀ der Zone in mm' },
    { name: '± in x und y → Quadrat', f: 'Seite s = 2 · a, Ecke e = a · √2', g: 'a = ± in mm; die grösste Abweichung liegt in der Ecke' },
    { name: 'Gleichwertige Position', f: 'D = 2 · a · √2 ≈ 2,83 · a', g: 'Kreis durch die vier Ecken, Fläche 57 % grösser als das Quadrat' },
    { name: 'Umgekehrt: sicheres ±', f: '± = t : (2 · √2) ≈ 0,35 · t', g: 'Quadrat im Kreis ⌀t: alle Ecken bleiben in der Zone' },
    { name: 'Ohne ⌀', f: 'Zone = zwei parallele Ebenen, Abstand t', g: 'zwei Indikatoren (waagrecht und senkrecht) ergeben eine rechteckige Zone' },
    { name: 'SZ (getrennte Zonen)', f: 'jede Zone nur zum Bezug', g: 'Standard; Abstände und Winkel zwischen den Zonen sind nicht gebunden (NA S. 134)' },
    { name: 'CZ (kombinierte Zone)', f: 'Zonen auch zueinander fest', g: 'TED-Abstände und Winkel zwischen den Bohrungen gelten (NA S. 132)' },
    { name: 'SIM (simultan)', f: 'zwei Indikatoren = eine Gruppe', g: 'z. B. Stiftlöcher und Schraubenlöcher zusammen geprüft (GPS-Guide, ISO 5458)' },
    { name: 'Ein Bezug (Achse A)', f: 'Drehlage um A bleibt frei', g: 'erst ein zweiter Bezug legt die Drehlage fest' },
  ],
  karten: [
    { id: 'lesen', title: 'Lochbild lesen: n× und TED', ziel: 'Du liest «n×», theoretisch genaue Masse und die Form der Zone und findest Fehler in einer Lochplatte.' },
    { id: 'zone', title: 'Zonen rechnen: ± gegen ⌀', ziel: 'Du vergleichst ± in x und y mit einer Positionszone, rechnest die Positionsabweichung aus Messwerten und liest Zonen ohne ⌀.', hilfreich: ['lesen'] },
    { id: 'gruppe', title: 'Lochbild als Gruppe: CZ, SZ, SIM', ziel: 'Du unterscheidest SZ, CZ und SIM, mit und ohne Bezug, und wählst den Indikator nach der Funktion.', hilfreich: ['lesen'] },
  ],
  erkl: {
    lesen: ['Mass im Rechteck: theoretisch genau (TED), ohne Toleranz.', '«n×» über dem Indikator: gilt für n gleiche Elemente.', 'Orange: Toleranzzone oder gefragtes Element.', 'Violett: Kreis (Positionszone ⌀).'],
    alltag: 'Ein Deckel mit vier Schrauben: Wichtig ist, dass die Löcher zueinander passen. Wo genau das Lochbild auf dem Deckel sitzt, ist oft egal.',
    falle: 'Δx und Δy einzeln mit t : 2 vergleichen. Bei ⌀t zählt der schräge Abstand √(Δx² + Δy²).',
    test: 'Position: Sollort mit TED, Zone mit ⌀ = Zylinder. f = 2 · √(Δx² + Δy²) ≤ t. CZ bindet die Zonen zueinander, SZ nicht.',
  },
  begriffe: [
    q('Wie heisst ein Mass im Rechteck ohne Toleranz, das bei einer Positionstoleranz den Sollort einer Bohrung festlegt?', 'Theoretisch genaues Mass (TED)',
      'Es steht in einem rechteckigen Rahmen und hat nie eine Toleranz. Wie weit die Ist-Lage abweichen darf, sagt nur der Toleranzindikator (NA S. 138).',
      { falle: 'Kein ± und keine Allgemeintoleranz für Masse im Rechteck.', bsp: 'Lochabstand 30 im Rechteck, dazu Position ⌀0,1.' }),
    q('Welcher Zusatz hinter dem Toleranzwert sagt, dass die Zonen mehrerer Bohrungen auch zueinander fest liegen?', 'CZ (kombinierte Toleranzzone)',
      'Die Zonen bilden eine Gruppe. Abstände und Winkel aus den theoretisch genauen Massen gelten zwischen den Zonen (NA S. 132).',
      { bild: () => nurRahmen([z('position', '0,2 CZ', ['A'], { zone: '⌀' })], 'Lochbild als Gruppe zu A') }),
    q('Welcher Zusatz sagt, dass jede Zone nur für sich zum Bezug liegt und nicht an die anderen gebunden ist?', 'SZ (getrennte Toleranzzonen)',
      'Jedes Element hat seine eigene Zone. Ohne Zusatz gilt das ebenfalls (Grundsatz der Unabhängigkeit, NA S. 134).',
      { merk: 'SZ = separate zones, CZ = combined zone.' }),
    q('Welcher Zusatz rechts neben zwei Toleranzindikatoren macht aus beiden eine gemeinsame Anforderung?', 'SIM (simultane Anforderung)',
      'Zwei oder mehr Angaben gelten gleichzeitig als ein Muster, z. B. Stiftlöcher und Schraubenlöcher eines Deckels (GPS-Guide, ISO 5458).',
      { falle: 'SIM nur an einem Indikator ergibt keinen Sinn. Es braucht mindestens zwei.' }),
  ],
  aufgaben: AUFGABEN,
};
