// Kapitel «Flächen und Verschnitt» (Paket P7, 10.12.2026). Quellen: Rechenbuch Metall S. 48–53 und 241, Tabellenbuch Metall S. 22–24,
// Prüfung QN Flächen (BBZ BL). Formelzeichen wie im Tabellenbuch (l, b, e, l_m, SW, D, d, t, l_B, α).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const fo = (s: string) => eq(alsHtml(s));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const flaechen: Kapitel = {
  id: 'flaechen',
  title: 'Flächen und Verschnitt',
  kurz: 'Eckige Flächen, Sechskant, Kreis, Kreisring, Ausschnitt, Abschnitt, zusammengesetzte Flächen, Verschnitt in %',
  formeln: [
    { name: 'Einheiten', f: eq('1 m² = 100 dm² · 1 dm² = 100 cm² · 1 cm² = 100 mm²'), g: 'Pro Stufe Faktor 100 (2 Stellen)' },
    { name: 'Quadrat', f: `${fo('A = l²')} &nbsp; ${fo('e = √[2] · l')}`, g: 'l = Seitenlänge, e = Eckenmass (Diagonale)' },
    { name: 'Rechteck, Rhombus, Parallelogramm', f: fo('A = l · b'), g: 'b steht rechtwinklig auf l' },
    { name: 'Trapez', f: `${fo('l_m = [l_1 + l_2|2]')} &nbsp; ${fo('A = l_m · b')}`, g: 'l_1, l_2 = parallele Seiten, l_m = mittlere Länge' },
    { name: 'Dreieck', f: `${fo('A = [l · b|2]')}`, g: 'Gleichseitig: h = 1/2 · √3 · l und A = 1/4 · √3 · l²' },
    { name: 'Sechskant', f: `${fo('D = [SW|cos 30°]')} &nbsp; ${fo('A ≈ 0,866 · SW²')} &nbsp; ${fo('t = [D − SW|2]')}`, g: 'SW = Schlüsselweite, D = Wellendurchmesser (über die Ecken), t = Frästiefe' },
    { name: 'Regelmässiges Vieleck', f: `${fo('l = D · sin [180°|n]')} &nbsp; ${fo('d = √[D² − l²]')} &nbsp; ${fo('A = [n · l · d|4]')}`, g: 'D = Umkreis-, d = Inkreisdurchmesser, n = Eckenzahl' },
    { name: 'Kreis', f: `${fo('A = [π · d²|4]')} &nbsp; ${fo('d = √[[4 · A|π]]')}`, g: 'Mit dem Radius: A = π · r²' },
    { name: 'Kreisring', f: `${fo('A = [π|4] · (D² − d²)')} &nbsp; ${fo('A = π · d_m · b')}`, g: 'd_m = (D + d) : 2, b = (D − d) : 2' },
    { name: 'Ellipse', f: fo('A = [π · D · d|4]'), g: 'D = Länge, d = Breite (ganze Achsen)' },
    { name: 'Kreisausschnitt', f: `${fo('l_B = [π · r · α|180°]')} &nbsp; ${fo('A = [π · d²|4] · [α|360°]')}`, g: 'Auch A = l_B · r : 2. l_B = Bogenlänge, α = Mittelpunktswinkel' },
    { name: 'Kreisabschnitt', f: `${fo('l = 2 · r · sin [α|2]')} &nbsp; ${fo('b = r · (1 − cos [α|2])')} &nbsp; ${fo('A = [l_B · r − l · (r − b)|2]')}`, g: 'l = Sehnenlänge, b = Breite' },
    { name: 'Zusammengesetzte Fläche', f: fo('A = A_1 + A_2 − A_3 …'), g: 'Material addieren, Löcher und Kerben abziehen' },
    { name: 'Verschnitt', f: `${fo('A_V = A_Ges − A_W')} &nbsp; ${fo('A_V% = [A_Ges − A_W|A_Ges] · 100 %')}`, g: 'A_Ges = Ausgangsfläche (100 %), A_W = Werkstückfläche' },
    { name: 'Ausnutzungsgrad', f: fo('η = [R · A|V · B]'), g: 'R = Reihen, V = Streifenvorschub, B = Streifenbreite' },
  ],
  karten: [
    { id: 'einheiten', title: 'Flächeneinheiten', ziel: 'Du rechnest mm², cm², dm² und m² sicher um.' },
    { id: 'eckig', title: 'Eckige Flächen', ziel: 'Du berechnest Quadrat, Rhombus, Parallelogramm, Trapez und Dreieck, auch rückwärts.', hilfreich: ['einheiten'] },
    { id: 'vieleck', title: 'Sechskant und Vieleck', ziel: 'Du rechnest Schlüsselweite, Wellendurchmesser, Frästiefe und Fläche.', hilfreich: ['eckig'] },
    { id: 'kreis', title: 'Kreis, Kreisring, Ellipse', ziel: 'Du berechnest runde Flächen und findest den Durchmesser aus der Fläche.', hilfreich: ['einheiten'] },
    { id: 'bogen', title: 'Ausschnitt und Abschnitt', ziel: 'Du unterscheidest Kreisausschnitt und Kreisabschnitt und rechnest Bogen, Sehne und Fläche.', hilfreich: ['kreis'] },
    { id: 'zusammen', title: 'Zusammengesetzte Flächen', ziel: 'Du teilst eine Fläche in bekannte Formen und addierst oder ziehst ab, wie an der Prüfung.', hilfreich: ['eckig', 'kreis'] },
    { id: 'verschnitt', title: 'Verschnitt und Ausnutzung', ziel: 'Du berechnest Verschnitt in % mit der richtigen Grundmenge, Blechbedarf und Ausnutzungsgrad.', hilfreich: ['zusammen'] },
  ],
  erkl: {
    lesen: [
      'Hellblau ist Blech oder Werkstück. Schräg schraffiert ist ein geschnittener Stab. Grau ist Verschnitt.',
      '<span class="cL">Blau</span> sind die Masse. Ohne Einheit gelten Millimeter, wie auf jeder Zeichnung.',
      '⌀ ist ein Durchmesser, R ein Radius. Das entscheidet, welche Kreisformel passt.',
      'Alle Teile sind im richtigen Verhältnis gezeichnet. So siehst du, ob dein Resultat etwa stimmen kann.',
    ],
    alltag: 'Guetzli ausstechen: Der Teig ist die Ausgangsfläche, die Guetzli sind die Werkstücke, der Rest ist Verschnitt. Legst du die Formen enger, bleibt weniger übrig.',
    falle: 'd statt r einsetzen (4-mal zu gross), mm² durch 10 statt durch 100 teilen und den Verschnitt auf das Werkstück statt auf die ganze Tafel beziehen.',
    test: 'geg / ges / lös schreiben. Teilflächen im Bild anschreiben (A_1, A_2 …), jede einzeln rechnen, erst am Schluss addieren oder abziehen. Bei Verschnitt ist die Ausgangsfläche 100 %.',
  },
  begriffe: [
    q('Wie heisst der Faktor, mit dem man von einer Einheit zur nächsten kommt (bei Flächen 100)?', 'Umrechnungszahl', 'Länge 10, Fläche 100, Volumen 1000 pro Stufe.', { merk: 'Fläche hat zwei Richtungen: 10 · 10 = 100.', falle: 'Bei mm² in cm² nur durch 10 teilen.', bild: () => B.raster() }),
    q('Wie heisst das Mass von Ecke zu Ecke quer durch ein Quadrat oder Rechteck?', 'Eckenmass', 'Formelzeichen e. Beim Quadrat gilt e = √2 · l, beim Rechteck hilft Pythagoras.', { bsp: 'Quadratstahl 14 mm: e = 19,8 mm.', bild: () => B.quadrat(14) }),
    q('Welches Viereck hat vier gleich lange Seiten, aber keine rechten Winkel?', 'Rhombus', 'Auch Raute. Fläche: A = l · b. b ist der Abstand zweier paralleler Seiten.', { falle: 'Die schräge Seite als Breite einsetzen.' }),
    q('Welches Viereck hat genau zwei parallele Seiten mit verschiedener Länge?', 'Trapez', 'Man rechnet mit der mittleren Länge l_m, danach wie beim Rechteck.', { merk: 'Mittelwert mal Breite.', bild: () => B.trapez(64, 40, 35) }),
    q('Wie heisst das Mass über zwei parallele Flächen eines Sechskants, passend zum Gabelschlüssel?', 'Schlüsselweite', 'Formelzeichen SW. Sie ist gleich gross wie der Inkreisdurchmesser.', { falle: 'Mit dem Mass über die Ecken (D) verwechseln. D ist grösser.', bild: () => B.sechskant(30, { SW: 'SW', D: 'D' }) }),
    q('Wie heisst der Abstand, um den man den Rundstahl pro Seite abfräst, damit ein Sechskant entsteht?', 'Frästiefe', 'Formelzeichen t. Halber Unterschied zwischen D und SW.', { merk: 't = (D − SW) : 2.' }),
    q('Wie heisst der Kreis, der durch alle Ecken eines regelmässigen Vielecks geht?', 'Umkreis', 'Sein Durchmesser ist D. Der Inkreis mit dem Durchmesser d berührt dagegen alle Seiten.', { bild: () => B.vieleck(6, 80, { l: 'l', d: 'd' }) }),
    q('Wie heisst die Fläche zwischen zwei Kreisen mit gleicher Mitte?', 'Kreisring', 'Grosser Kreis minus kleiner Kreis. Beispiel: Rohrquerschnitt.', { falle: '(D − d)² rechnen. Richtig ist D² − d².', bild: () => B.ring(90, 60) }),
    q('Wie heisst das Stück Kreisfläche zwischen zwei Radien und dem Bogen?', 'Kreisausschnitt', 'Wie ein Stück Torte. Auch Sektor. Anteil am ganzen Kreis: α : 360°.', { bild: () => B.bogen('ausschnitt', 40, 110) }),
    q('Wie heisst das Stück Kreisfläche zwischen einer geraden Sehne und dem Bogen?', 'Kreisabschnitt', 'Auch Segment. Fläche = Ausschnitt minus Dreieck.', { bsp: 'Seitenfläche einer Scheibenfeder.', bild: () => B.bogen('abschnitt', 16, 140) }),
    q('Wie heisst die gerade Strecke zwischen zwei Punkten auf einem Kreis?', 'Sehne', 'Ihre Länge ist l = 2 · r · sin(α : 2). Die längste ist der Durchmesser.'),
    q('Wie heisst die Fläche des Rohteils, zum Beispiel die ganze Blechtafel?', 'Ausgangsfläche', 'Formelzeichen A_Ges. Sie ist beim Verschnitt immer 100 %.', { falle: 'Die Werkstückfläche als 100 % nehmen.' }),
    q('Wie nennt man den Teil einer Blechtafel, den das Werkstück nicht braucht?', 'Verschnitt', 'A_V = A_Ges − A_W. In Prozent bezieht man ihn auf die Ausgangsfläche.', { merk: 'Ganze Tafel = 100 %.', bild: () => B.knotenblech({ L: 1500, B: 800, l1: 700, l2: 600, b2: 500 }) }),
    q('Wie heisst die Zahl η, die sagt, welcher Teil eines Blechstreifens zu Werkstücken wird?', 'Ausnutzungsgrad', 'Werkstückfläche pro Vorschub geteilt durch Streifenfläche pro Vorschub.', { merk: 'Werkstücke wenden oder versetzen macht η grösser.', bild: () => B.streifen({ d: 40, e: 3, a: 3 }) }),
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
