// Kapitel «Riemen und Ketten» nach Machine World Kap. 4.3 und 4.4 (Seiten von Elias, 10.12.2026).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { PROBETEST } from './probetest';
import { DREISCHEIBEN } from './dreischeiben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const riemenKetten: Kapitel = {
  id: 'riemen',
  title: 'Riemen und Ketten',
  kurz: 'Riemenarten, Reibung und Umschlingungswinkel, Zugtrum und Leertrum, Schlupf, Rollenkette, Kettentrieb, Vergleich, PIV-Getriebe',
  formeln: [
    { name: 'Riementriebe', f: 'kraftschlüssig: Flach-, Rund-, Keilriemen · formschlüssig: Zahnriemen', g: 'Kraftschluss hat Schlupf. Zahnriemen und Kette haben keinen' },
    { name: 'Reibungskraft', f: eq(`${f('F_R')} = μ · ${f('F_N')}`), g: 'F_R, F_N in N. μ = Haftreibungszahl, ohne Einheit' },
    { name: 'Kräfte in den Trumen', f: eq(`${f('F_u')} = ${f('F_1')} − ${f('F_2')}`), g: 'F_1 im Zugtrum, F_2 im Leertrum. F_u = Umfangskraft' },
    { name: 'Umschlingungswinkel', f: eq(`${l('α_1')} = 180° − 2 · β`), g: 'sin β = (d_2 − d_1) : (2 · a). α_1 an der kleinen Scheibe, a = Achsabstand. Achtung: Im TB (S. 264) heisst der Umschlingungswinkel β' },
    { name: 'Keilriemen', f: eq(`${f('F_N')} = ${f('F')} : (2 · sin(β : 2))`), g: 'je Flanke, β = Rillenwinkel. Grosse Normalkraft, darum weniger Vorspannung' },
    { name: 'Übersetzung Riemen', f: eq(`i = ${l('d_2')} : ${l('d_1')} = ${v('n_1')} : ${v('n_2')}`), g: '1 = treibend, 2 = getrieben. Keilriemen: mit Wirkdurchmessern d_w rechnen. Synchronriemen: mit Zähnezahlen der Scheiben (TB S. 269)' },
    { name: 'Wirkdurchmesser (TB S. 264)', f: eq(`${l('d_w')} = ${l('d_a')} − 2 · ${l('c')}`), g: 'd_a = Aussendurchmesser der Scheibe, c aus der Tabelle (SPZ 2, SPA 2,8, SPB 3,5, SPC 4,8 mm)' },
    { name: 'Anzahl Keilriemen (TB S. 264)', f: eq(`z = ${v('P')} · c_B · c_W : ${v('P_N')}`), g: 'P_N = Nennleistung je Riemen (Tabelle), c_B = Betriebsfaktor, c_W = Winkelfaktor. Immer aufrunden' },
    { name: 'Riemenlänge (Geometrie)', f: eq(`${l('L')} ≈ 2 · ${l('a')} + π · (${l('d_1')} + ${l('d_2')}) : 2 + (${l('d_2')} − ${l('d_1')})² : (4 · ${l('a')})`), g: 'Näherung, nicht im FK/TB. Δa ≈ ΔL : 2' },
    { name: 'Riemengeschwindigkeit', f: eq(`${v('v')} = π · ${l('d_1')} · ${v('n_1')}`), g: 'd_1 in m, n_1 in 1/s' },
    { name: 'Schlupf', f: eq(`s = (${v('n_2th')} − ${v('n_2')}) : ${v('n_2th')}`), g: 'n_2th = Drehzahl ohne Schlupf. Dehnungsschlupf höchstens 2 % bis 3 %' },
    { name: 'Übersetzung Kette', f: eq(`i = z_2 : z_1 = ${v('n_1')} : ${v('n_2')}`), g: 'z = Zähnezahl. Kein Schlupf' },
    { name: 'Kettengeschwindigkeit', f: eq(`${v('v')} = z_1 · ${l('p')} · ${v('n_1')}`), g: 'p = Kettenteilung in m, n_1 in 1/s' },
    { name: 'Kettentrieb anordnen (FK S. 475)', f: 'Lasttrum oben · Durchhang Leertrum 1 % bis 2 % von a', g: 'Waagrecht ist am ruhigsten. Bis 60° Neigung ohne Spanner und Führung' },
  ],
  karten: [
    { id: 'grund', title: 'Riementriebe im Überblick', ziel: 'Du nennst Vor- und Nachteile von Riemen, erkennst die Riemenarten und erklärst den gekreuzten Riemen.' },
    { id: 'kraft', title: 'Reibung, Trume, Umschlingung', ziel: 'Du erklärst, wovon die übertragbare Kraft abhängt, und setzt den Spanner an die richtige Stelle.', hilfreich: ['grund'] },
    { id: 'arten', title: 'Flach-, Keil- und Zahnriemen', ziel: 'Du wählst den passenden Riemen und begründest, warum der Keilriemen weniger Vorspannung braucht.', hilfreich: ['kraft'] },
    { id: 'rechnen', title: 'Riementrieb rechnen', ziel: 'Du rechnest Übersetzung, Riemengeschwindigkeit und Schlupf.', hilfreich: ['grund'] },
    { id: 'kette', title: 'Rollenkette und Kettentrieb', ziel: 'Du benennst die Teile der Ketten mit Werkstoff und rechnest Übersetzung und Kettengeschwindigkeit.' },
    { id: 'vergleich', title: 'Riemen und Kette vergleichen', ziel: 'Du vergleichst die vier Hülltriebe und erklärst das PIV-Getriebe.', hilfreich: ['arten', 'kette'] },
    { id: 'probetest', title: 'Probetest: Angewandte Fachkenntnisse', ziel: 'Du löst mehrteilige Aufgaben an einem Antrieb: Drehsinn, Last- und Leertrum, Doppelkeilriemen und Lagerbelastung.', hilfreich: ['kraft'] },
    { id: 'klausur', title: 'Probeklausur Riemen und Ketten (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Riemenarten, Reibung und Trume, Zahnriemen, Rollenkette, Vergleich der Hülltriebe und Rechnen nach Machine World 4.3 und 4.4.' },
  ],
  erkl: {
    lesen: [
      'Den Trieb siehst du von vorne. <b>Braun</b> ist der Riemen, <b>grau</b> die Kette, <b>blau</b> sind die Scheiben und Räder. Gelb ist die Spannrolle.',
      'Der <span class="cV">orange Pfeil</span> zeigt den Drehsinn der treibenden Scheibe.',
      'Schräge Schraffur heisst geschnittenes Metall. Kreuzschraffur heisst Gummi oder Gewebe.',
      '<span class="cF">Magenta</span> sind Kräfte, <span class="cL">blau</span> sind Masse und Winkel.',
    ],
    alltag: 'Dein Velo: Die Kette rutscht nie, aber du musst sie ölen und hörst sie. Unten hängt sie lose, oben ist sie beim Treten straff. Ein Keilriemen unter der Haube der Bohrmaschine läuft dagegen leise und trocken. Klemmt der Bohrer, kann der Riemen rutschen.',
    falle: 'Zugtrum und Leertrum verwechseln. Das Zugtrum läuft immer zur treibenden Scheibe hin. Der Spanner gehört ins andere Trum.',
    test: 'Zuerst fragen: Reibung oder Zähne? Reibung heisst Schlupf und Vorspannung. Dann den Drehsinn der treibenden Scheibe suchen und das Zugtrum bestimmen. Beim Rechnen gilt immer getrieben durch treibend: i = d_2 : d_1 oder i = z_2 : z_1.',
  },
  begriffe: [
    q('Wie heisst der Winkel, auf dem der Riemen an der Scheibe anliegt?', 'Umschlingungswinkel', 'Formelzeichen α. Je grösser er ist, desto mehr Kraft kann der Riemen übertragen.', { merk: 'Kritisch ist die kleine Scheibe.', bild: () => B.trieb({ x1: 150, x2: 460, a1: 'α_1', a2: 'α_2', pfeil: false }) }),
    q('Wie heisst das Riemenstück, das zur treibenden Scheibe hin läuft und gespannt ist?', 'Zugtrum', 'Auch Arbeitstrum. Hier wirkt die grosse Kraft F_1.', { merk: 'Die treibende Scheibe zieht es zu sich.', bild: () => B.trieb({ t1: 'treibend', unten: 'F_1', oben: 'F_2', h: 330 }) }),
    q('Wie heisst das lose Riemenstück, in dem der Spanner sitzt?', 'Leertrum', 'Es läuft von der treibenden Scheibe weg. Hier wirkt nur die kleine Kraft F_2.', { falle: 'Den Spanner ins gezogene Trum setzen.', merk: 'Am besten oben: Es hängt durch und vergrössert den Umschlingungswinkel.', bild: () => B.trieb({ t1: 'treibend', rolle: 'oben', h: 330 }) }),
    q('Wie heisst der kleine Drehzahlverlust, weil der Riemen im Zugtrum stärker gedehnt ist?', 'Dehnungsschlupf', 'Die getriebene Scheibe dreht etwas langsamer als gerechnet. Höchstens 2 % bis 3 %.', { falle: 'Mehr als 3 % ist kein normaler Schlupf mehr. Dann rutscht der Riemen.' }),
    q('Welcher Riemen liegt nur an den schrägen Flanken der Rille an?', 'Keilriemen', 'Die Flanken geben grosse Normalkräfte. Er überträgt viel Kraft mit wenig Vorspannung.', { falle: 'Er darf nie auf dem Grund der Rille aufliegen.', bsp: 'Ständerbohrmaschine, Kompressor.', bild: () => B.keilkraft({ flach: false }) }),
    q('Welcher Riemen besteht aus einem dünnen Band und läuft auf einer leicht gewölbten Scheibe?', 'Flachriemen', 'Er ist sehr biegsam und leise. Er braucht viel Vorspannung.', { bsp: 'Transportband, Generatorantrieb.', bild: () => B.profil('flach') }),
    q('Welcher Riemen überträgt formschlüssig und hat darum keinen Schlupf?', 'Zahnriemen', 'Auch Synchronriemen. Seine Zähne greifen in die Scheibe. Die Winkellage bleibt genau.', { bsp: 'Nockenwelle, Hauptspindel, 3D-Drucker.', bild: () => B.zahnriemen() }),
    q('Welcher Riemen hat viele kleine Rippen in Laufrichtung unter einem flachen Rücken?', 'Poly-V-Riemen', 'Er verbindet die Keilwirkung mit der Biegsamkeit des Flachriemens. Im FK und TB: Keilrippenriemen (Rippenband).', { bsp: 'Lichtmaschine am Auto, Waschmaschine.', bild: () => B.profil('polyv') }),
    q('Wie heisst die Energie, die beim dauernden Biegen des Riemens als Wärme verloren geht?', 'Walkverlust', 'Der Riemen wird an jeder Scheibe gebogen und gestaucht. Dafür braucht es Kraft.', { merk: 'Dicker Riemen und kleine Scheibe: mehr Verlust.' }),
    q('Welche Kette hat auf jeder Büchse ein drehbares Teil, das an der Zahnflanke abrollt?', 'Rollenkette', 'Aufbau von innen nach aussen: Bolzen, Büchse, Rolle. Dazu Innen- und Aussenlaschen.', { merk: 'Rollen statt gleiten: wenig Reibung.', bsp: 'Velo, Motorrad, Nockenwelle.', bild: () => B.rollenkette() }),
    q('Wie heisst der Abstand von Gelenk zu Gelenk bei einer Kette?', 'Kettenteilung', 'Formelzeichen p, in mm oder Zoll. Zum Beispiel 12,7 mm = 1/2 Zoll.', { merk: 'Kette und Kettenrad müssen die gleiche Teilung haben.' }),
    q('Welche Kette besteht aus vielen dicht gepackten Laschen und hebt Lasten am Stapler?', 'Flyerkette', 'Eine Bolzenkette ohne Platz für Zähne. Sie läuft über glatte Rollen. Im FK geschrieben: Fleyerkette.', { falle: 'Sie kann kein Kettenrad antreiben.', bild: () => B.bolzenkette('flyer') }),
    q('Welches Teil hält die Kette leicht straff, damit sie nicht rasselt?', 'Kettenspanner', 'Er sitzt im Leertrum. Ohne ihn gibt es Spiel, Lärm und Verschleiss.', { bild: () => B.kettentrieb({ spanner: 'oben' }) }),
    q('Welches stufenlose Getriebe arbeitet mit einer Lamellenkette zwischen gerillten Kegelscheiben?', 'PIV-Getriebe', 'Die Lamellen schieben sich in die Rillen. So gibt es Formschluss bei stufenloser Drehzahl.', { merk: 'Scheiben eng: Kette aussen.', bild: () => B.piv(57) }),
  ],
  aufgaben: [...AUFGABEN, ...PROBETEST, ...DREISCHEIBEN, ...KLAUSUR, ...ABWECHSLUNG],
};
