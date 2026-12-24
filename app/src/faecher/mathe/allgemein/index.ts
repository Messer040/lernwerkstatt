// Kapitel «Allgemeine Berechnungen» (Paket P9, 11.12.2026). Quellen: Rechenbuch Metall S. 19–23, QN Koordinaten, Zeit- und Winkelberechnungen (BBZ BL).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const fo = (s: string) => eq(alsHtml(s));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const allgemein: Kapitel = {
  id: 'allgemein',
  title: 'Schluss-, Prozent-, Zeit- und Winkelrechnung',
  kurz: 'Dreisatz direkt und indirekt, Prozente, Uhrzeit und Dauer, Grad Minuten Sekunden, Winkelarten, Koordinaten',
  formeln: [
    { name: 'Dreisatz direkt proportional', f: fo('E_w = [A_w|A_m] · E_m'), g: 'A_m = Ausgangsmenge, A_w = Ausgangswert, E_m = Endmenge, E_w = Endwert. Doppelt so viel → doppelt so viel' },
    { name: 'Dreisatz indirekt proportional', f: fo('E_w = [A_m · A_w|E_m]'), g: 'Doppelt so viel → halb so viel. Das Produkt bleibt gleich' },
    { name: 'Prozentwert', f: fo('P_w = [G_w|100 %] · P_s'), g: 'G_w = Grundwert (das Ganze = 100 %), P_s = Prozentsatz in %, P_w = Prozentwert (der Teil)' },
    { name: 'Prozentsatz und Grundwert', f: `${fo('P_s = [100 %|G_w] · P_w')} &nbsp; ${fo('G_w = [100 %|P_s] · P_w')}`, g: 'Aus der Formel für den Prozentwert umgestellt' },
    { name: 'Vermehrter und verminderter Grundwert', f: fo('G_w = [100 %|100 % ± P_s] · P_w'), g: 'P_w ist hier der neue Wert nach der Zunahme (+) oder Abnahme (−)' },
    { name: 'Zeit umrechnen', f: `${fo('1 h = 60 min = 3600 s')} &nbsp; ${fo('t = h + [min|60] + [s|3600]')}`, g: 'Dezimal → h min s: Rest nach dem Komma mal 60, zweimal. 1 d = 24 h' },
    { name: 'Dauer und Uhrzeit', f: `${fo('t = Ende − Beginn')} &nbsp; ${fo('Ende = Beginn + t')}`, g: 'Getrennt nach h, min, s rechnen. Borgen: 1 h = 60 min, 1 min = 60 s' },
    { name: 'Winkel umrechnen', f: `${fo('1° = 60′ = 3600″')} &nbsp; ${fo('α = ° + [′|60] + [″|3600]')}`, g: '′ = Minuten, ″ = Sekunden. Wie bei der Zeit, nicht dezimal' },
    { name: 'Winkelarten', f: `${fo('α + β + γ = 180°')} &nbsp; ${fo('Nebenwinkel: α + β = 180°')}`, g: 'Dreieck: Summe 180°. Scheitelwinkel und Stufenwinkel an Parallelen sind gleich gross' },
    { name: 'Regelmässiges Vieleck', f: `${fo('α = [360°|n]')} &nbsp; ${fo('β = 180° − α')}`, g: 'α = Mittelpunktswinkel (auch Teilung auf dem Lochkreis), β = Eckenwinkel, n = Anzahl Ecken' },
    { name: 'Drehmeissel', f: fo('α + β + γ = 90°'), g: 'α = Freiwinkel, β = Keilwinkel, γ = Spanwinkel' },
    { name: 'Koordinaten', f: `${fo('Δx = x_2 − x_1')} &nbsp; ${fo('x = x_M + r · cos φ')} &nbsp; ${fo('y = y_M + r · sin φ')}`, g: 'P(x|y): x nach rechts, y nach oben, vom Nullpunkt aus. Δ = Ziel − Start (inkremental)' },
  ],
  karten: [
    { id: 'schluss', title: 'Dreisatz', ziel: 'Du erkennst direkt und indirekt proportionale Grössen und rechnest den Endwert, auch wenn sich zwei Grössen ändern.' },
    { id: 'prozent', title: 'Prozente', ziel: 'Du findest Grundwert, Prozentsatz und Prozentwert, auch beim vermehrten und verminderten Grundwert und bei Legierungen.', hilfreich: ['schluss'] },
    { id: 'zeit', title: 'Zeit', ziel: 'Du rechnest h min s in dezimale Stunden und zurück, bestimmst Dauer und Uhrzeit mit Borgen und Pausen.' },
    { id: 'winkel', title: 'Winkel', ziel: 'Du rechnest Grad, Minuten und Sekunden um und findest Winkel im Dreieck, an Parallelen, im Vieleck und am Drehmeissel.', hilfreich: ['zeit'] },
    { id: 'koord', title: 'Koordinaten', ziel: 'Du gibst Eckpunkte und Bohrungen als Koordinaten an, absolut und inkremental, auch auf dem Lochkreis.', hilfreich: ['winkel'] },
  ],
  erkl: {
    lesen: [
      '<span class="cL">Blau</span> ist gegeben. <span class="cR">Violett</span> ist gesucht, im Lösungsbild steht dort das Resultat.',
      'Diagramm: Eine Gerade durch null heisst direkt proportional, eine Hyperbel indirekt proportional.',
      'Balken: Der ganze Balken ist der Grundwert = 100 %. Die Teile sind im richtigen Verhältnis gezeichnet.',
      'Lupe: Eine Stunde (oder ein Grad) ist in 60 Teile geteilt. Darunter ist eine Minute nochmals in 60 Teile geteilt.',
      'Koordinaten: Der Nullpunkt liegt links unten. x zählt nach rechts, y nach oben.',
    ],
    alltag: 'Auf der Uhr siehst du, dass Zeit nicht dezimal ist: Eine halbe Stunde sind 30 min, nicht 50 min. Mit Winkeln ist es gleich: Ein halbes Grad sind 30′.',
    falle: 'Zeit oder Winkel dezimal lesen (1,5 h = 1 h 50 min), beim Dreisatz direkt und indirekt verwechseln, beim Prozent den falschen Grundwert nehmen.',
    test: 'Zuerst fragen: Was ist das Ganze (100 %), was ist proportional? Zeit und Winkel immer mit 60 umrechnen. Am Schluss eine Probe rechnen.',
  },
  begriffe: [
    q('Wie heisst ein Zusammenhang, bei dem doppelt so viel Menge auch doppelt so viel Wert ergibt?', 'Direkt proportional', 'Der Quotient Wert : Menge bleibt gleich. Im Diagramm entsteht eine Gerade durch den Nullpunkt.', { bsp: '25 Platten wiegen 2800 g, 6 Platten 672 g.', bild: () => B.zweiKurven() }),
    q('Wie heisst ein Zusammenhang, bei dem doppelt so viel Menge nur halb so viel Wert ergibt?', 'Indirekt proportional', 'Das Produkt Menge · Wert bleibt gleich. Im Diagramm entsteht eine Hyperbel.', { bsp: '4 Mitarbeiter brauchen 3 h, 6 Mitarbeiter 2 h.' }),
    q('Wie heisst das Rechenverfahren mit Aussage, Schluss auf die Einheit und Schluss auf die Mehrheit?', 'Dreisatz', 'Auch Schlussrechnung. 1. Satz: Was ist bekannt? 2. Satz: Wie viel für 1? 3. Satz: Wie viel für die gesuchte Menge?', { falle: 'Beim indirekten Dreisatz teilt man im 3. Schritt, statt zu multiplizieren.' }),
    q('Wie heisst in der Prozentrechnung das Ganze, das 100 % entspricht?', 'Grundwert', 'Formelzeichen G_w. Auf ihn beziehen sich alle Prozentangaben.', { falle: 'Nach einer Zunahme ist der neue Wert nicht mehr 100 %, sondern 100 % + Zunahme.', bild: () => B.prozentBalken({ oben: 'Grundwert G_w = 100 %', teile: [{ v: 40, t: 'Prozentwert P_w', p: '40 %' }, { v: 60, t: 'Rest', p: '60 %' }] }) }),
    q('Wie heisst der Anteil in Prozent, zum Beispiel die 40 in «40 % Ausschuss»?', 'Prozentsatz', 'Formelzeichen P_s, Einheit %. Er sagt, wie viele Hundertstel des Grundwerts gemeint sind.'),
    q('Wie heisst der Teil des Grundwerts in der gleichen Einheit, zum Beispiel 200 CHF von 500 CHF?', 'Prozentwert', 'Formelzeichen P_w. Er hat die gleiche Einheit wie der Grundwert.', { merk: 'P_w = G_w : 100 % · P_s' }),
    q('Wie heisst der Grundwert nach einer Zunahme, zum Beispiel 142 % nach +42 %?', 'Vermehrter Grundwert', 'Er entspricht 100 % + Zunahme. Will man den alten Wert, rechnet man den neuen Wert durch 142 % und mal 100 %.', { falle: 'Vom neuen Wert einfach 42 % abziehen. Das gibt zu wenig.' }),
    q('Wie heisst der sechzigste Teil eines Grads?', 'Winkelminute', 'Zeichen ′. 1° = 60′. Der sechzigste Teil einer Winkelminute ist die Winkelsekunde ″.', { merk: '1° = 60′ = 3600″', bild: () => B.lupe({ art: 'winkel', f1: 45.6, l0: '6,76° = 6° + 0,76°', l1: '0,76° = 45,6′', l2: '0,6′ = 36″' }) }),
    q('Wie heissen zwei Winkel nebeneinander an einer Geraden, die zusammen 180° ergeben?', 'Nebenwinkel', 'Sie haben einen gemeinsamen Schenkel. Der andere Schenkel liegt auf einer Geraden.', { bild: () => B.parallelen({ w: 50, t: { α: 'α', β: 'β' } }) }),
    q('Wie heissen zwei gegenüberliegende Winkel am selben Schnittpunkt zweier Geraden?', 'Scheitelwinkel', 'Sie sind immer gleich gross.', { bild: () => B.parallelen({ w: 50, t: { α: 'α', γ: 'γ' } }) }),
    q('Wie heissen zwei gleich liegende Winkel an zwei Parallelen, die von einer Geraden geschnitten werden?', 'Stufenwinkel', 'Sie liegen an beiden Schnittpunkten an der gleichen Stelle (z. B. oben rechts) und sind gleich gross.', { bild: () => B.parallelen({ w: 50, t: { α: 'α', ε: 'ε' } }) }),
    q('Wie heisst im regelmässigen Vieleck der Winkel zwischen zwei Ecken, vom Mittelpunkt aus gesehen?', 'Mittelpunktswinkel', 'α = 360° : n. Er ist auch der Teilungswinkel zwischen zwei Bohrungen auf dem Lochkreis.', { bild: () => B.vieleck({ n: 6, art: 'vieleck', la: 'α', lb: 'β' }) }),
    q('Wie heisst am Drehmeissel der Winkel zwischen Freifläche und Spanfläche?', 'Keilwinkel', 'Formelzeichen β. Zusammen mit dem Freiwinkel α und dem Spanwinkel γ ergibt er 90°.', { falle: 'Freiwinkel und Spanwinkel verwechseln. Der Freiwinkel liegt am Werkstück.', bild: () => B.meissel({ a: 8, b: 67, g: 15, la: 'α', lb: 'β', lg: 'γ' }) }),
    q('Wie heisst die Bemassung, bei der alle Masse vom gleichen Nullpunkt aus gehen?', 'Absolutbemassung', 'Auch Bezugsbemassung. Jede Koordinate zählt vom Nullpunkt aus. Ein Fehler wirkt nur auf einen Punkt.'),
    q('Wie heisst die Bemassung, bei der jedes Mass von der letzten Position aus geht?', 'Inkrementalbemassung', 'Auch Kettenbemassung. Der Schritt ist Ziel − Start und kann negativ sein. Fehler summieren sich.', { bild: () => B.bohrplan({ W: 120, H: 80, pts: [[15, 20], [50, 60], [95, 35]], namen: ['B1', 'B2', 'B3'], weg: true }) }),
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
