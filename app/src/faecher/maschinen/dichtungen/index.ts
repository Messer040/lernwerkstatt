// Kapitel «Dichtungen» nach Machine World Kap. 4.10 (Seiten von Elias, 10.12.2026).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const dichtungen: Kapitel = {
  id: 'dichtungen',
  title: 'Dichtungen',
  kurz: 'Ruhende und bewegte Dichtungen, Radial-Wellendichtring, O-Ring-Nut, Labyrinth, Werkstoffe, Sinnbilder und Normbezeichnungen',
  formeln: [
    { name: 'Aufgaben', f: 'Schmierstoff drin halten · Schmutz draussen halten · Drücke trennen', g: 'Gute Dichtungen sind verformbar, verschleissfest und beständig gegen Medium und Temperatur' },
    { name: 'Einteilung', f: 'mit Berührung (ruhend, längs, drehend) · ohne Berührung', g: 'Ohne Berührung: kein Verschleiss, aber nie ganz dicht. Für hohe Drehzahl nimmt man das Labyrinth' },
    { name: 'Werkstoffe', f: 'NBR · EPDM · SBR · PUR · PTFE', g: 'NBR bei Mineralöl, EPDM bei Wasser und Dampf, PTFE für wenig Reibung. Auch Grafit, Kupfer, Filz' },
    { name: 'Radial-Wellendichtring', f: 'Feder und Dichtlippe zeigen zum Öl', g: 'Form A ohne, Form AS mit Schutzlippe. Wellenfase 15° bis 30°, sonst Montagehülse' },
    { name: 'Umfangsgeschwindigkeit', f: eq(`${v('v')} = π · ${l('d')} · ${v('n')}`), g: 'd in m, n in 1/s. Mit dem Grenzwert aus dem Katalog vergleichen' },
    { name: 'Kraft auf den Deckel', f: eq(`${f('F')} = ${v('p')} · π · ${l('D')}² : 4`), g: 'D = Durchmesser an der Dichtung. 1 bar = 10 N/cm²' },
    { name: 'Flächenpressung der Dichtung', f: eq(`p = ${f('F')} : (π · ${l('d_m')} · ${l('b')})`), g: 'Schmales Profil: höhere Pressung, bessere Dichtwirkung' },
    { name: 'O-Ring-Nut im Gehäuse', f: eq(`${l('D')} = ${l('d')} + 2 · ${l('h')}`), g: 'd = Achse, h = Nuttiefe aus der Tabelle. Am Kolben: d_3 = D − 2 · h' },
    { name: 'Verpressung des O-Rings', f: eq(`Verpressung = (${l('d_2')} − ${l('h')}) : ${l('d_2')}`), g: 'd_2 = Schnurstärke. Mal 100 gibt Prozent' },
    { name: 'Spalt- und Rillendichtung', f: 'enger Spalt, gefüllt mit Fett', g: 'Nur bei gleichem Druck auf beiden Seiten. Rillen halten das Fett besser als ein glatter Spalt' },
    { name: 'Labyrinth', f: 'enger Spalt → Kammer → enger Spalt …', g: 'Druck wird zu Geschwindigkeit, dann zu Wirbel und Wärme. Besser: kleiner Spalt h, viele Stufen' },
    { name: 'Normbezeichnung', f: 'RWDR DIN 3760-A 30×52×8-NBR', g: 'Form, Welle, aussen, Breite, Werkstoff. O-Ring ISO 3601-1-223B-40,87×3,53-N: Grösse, Klasse, innen × Schnur' },
  ],
  karten: [
    { id: 'grund', title: 'Aufgabe, Einteilung und Werkstoffe', ziel: 'Du erklärst, wozu Dichtungen dienen, ordnest sie in Gruppen und kennst die Kurzzeichen der Werkstoffe.' },
    { id: 'statisch', title: 'Ruhende Dichtungen', ziel: 'Du benennst Flachdichtung, Profildichtung, Dichtungsmittel, Faltenbalg und Schneidring und rechnest Pressung und Deckelkraft.', hilfreich: ['grund'] },
    { id: 'bewegt', title: 'Bewegte Dichtungen', ziel: 'Du erklärst Stopfbuchse, Manschette, Kolbendichtung, Nutring und Gleitringdichtung.', hilfreich: ['grund'] },
    { id: 'rwdr', title: 'Radial-Wellendichtring', ziel: 'Du benennst die Teile, baust den Ring richtig herum ein und prüfst die Umfangsgeschwindigkeit.', hilfreich: ['grund'] },
    { id: 'los', title: 'Dichten ohne Berührung', ziel: 'Du erklärst Spalt-, Rillen- und Labyrinthdichtung und was ihre Wirkung verbessert.', hilfreich: ['grund'] },
    { id: 'norm', title: 'Dichtungen in der Zeichnung', ziel: 'Du liest Sinnbilder, legst eine O-Ring-Nut aus und schreibst Normbezeichnungen.', hilfreich: ['statisch', 'rwdr'] },
    { id: 'klausur', title: 'Probeklausur Dichtungen (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Begriff, Einteilung, Werkstoffe, statische und dynamische Dichtungen, Radial-Wellendichtring, berührungsfreie Dichtungen und Buchaufgaben nach Machine World 4.10.' },
  ],
  erkl: {
    lesen: [
      'Meist siehst du einen <b>halben Schnitt</b>: oben das Gehäuse, unten die Welle bis zur Mittellinie.',
      'Schräge Schraffur heisst Metall. <b>Kreuzschraffur</b> heisst Gummi, Kunststoff oder Geflecht. Das ist meist die Dichtung.',
      'Hellorange ist Öl oder Druckmittel, gelb ist Fett.',
      '<span class="cV">Orange Pfeile</span> zeigen eine Bewegung oder Strömung, <span class="cF">magenta</span> eine Kraft, <span class="cL">blau</span> ein Mass.',
    ],
    alltag: 'Eine Bügelflasche: Der Gummiring am Deckel ist eine ruhende Dichtung. Der Bügel presst ihn zusammen, und es zischt erst beim Öffnen. Die Gummilippe an einer Velopumpe ist dagegen eine bewegte Dichtung: Sie gleitet im Rohr und braucht etwas Fett.',
    falle: 'Den Radial-Wellendichtring verkehrt herum einbauen. Feder und Dichtlippe gehören zum Öl. Sonst drückt das Öl die Lippe von der Welle weg.',
    test: 'Zuerst fragen: Bewegt sich etwas, und wie? Ruhend: Flachdichtung oder O-Ring. Längs: Nutring, Manschette, Stopfbuchse. Drehend: Radial-Wellendichtring oder Gleitring. Schnell und schmutzig: Labyrinth.',
  },
  begriffe: [
    q('Wie heissen Dichtungen zwischen Teilen, die sich nicht gegeneinander bewegen?', 'Statische Dichtung', 'Die Teile ruhen. Beispiele: Flachdichtung, O-Ring im Flansch, Dichtungsmittel.', { merk: 'Statisch = steht still. Dynamisch = bewegt.', bild: () => B.statisch('flach') }),
    q('Welcher runde Dichtring liegt in einer Nut und wird beim Zusammenbau etwas zusammengedrückt?', 'O-Ring', 'Ein Runddichtring aus Elastomer. Er dichtet ruhende Teile oder langsame Bewegungen.', { falle: 'Nicht für schnell drehende Wellen. Er reibt zu stark.', merk: 'Einbaukante mit Fase 20°.', bild: () => B.kolben('oring') }),
    q('Welcher Ring in einer Rohrverschraubung drückt seine harte Kante in das Stahlrohr?', 'Schneidring', 'Die Überwurfmutter schiebt ihn in einen Kegel. Er dichtet und hält das Rohr fest.', { bsp: 'Hydraulikleitungen aus Stahlrohr.', bild: () => B.verschraubung('schneid') }),
    q('Welche Dichtung besteht aus Packungsringen, die eine Brille zusammenpresst?', 'Stopfbuchse', 'Geflechtringe aus Grafit, PTFE oder Hanf liegen an der Stange an. Auch für Dampf.', { merk: 'Sie dichtet Stangen, die gleiten, und Wellen, die drehen.', bild: () => B.stopfbuchse() }),
    q('Welcher Dichtring mit Lippe und Zugfeder dichtet eine drehende Welle gegen Öl ab?', 'Radial-Wellendichtring', 'Er sitzt im Gehäuse. Seine Dichtkante läuft auf der Welle. Nur für kleine Druckunterschiede.', { falle: 'Nicht für Hubbewegungen. Die Lippe würde umklappen.', bild: () => B.rwdr({ n: true }) }),
    q('Was hat ein Wellendichtring der Form AS zusätzlich zur Form A?', 'Schutzlippe', 'Eine zweite, kleine Lippe ohne Feder auf der Aussenseite. Sie hält Staub und Schmutz ab.', { merk: 'S in AS = Schutz vor Schmutz.', bild: () => B.rwdr({ as: true }) }),
    q('Was schiebt man über ein Wellenende ohne Fase, damit die Dichtlippe heil bleibt?', 'Montagehülse', 'Eine glatte Hülse. Sie deckt scharfe Kanten, Nuten und Gewinde ab.', { bild: () => B.montage(true) }),
    q('Welches Teil legt man beim Ersetzen hinter den neuen Wellendichtring, damit er nicht auf der alten Laufspur läuft?', 'Distanzring', 'Er versetzt den neuen Ring um einige Millimeter. Die Dichtkante läuft auf einer glatten Stelle.', { bild: () => B.rwdr({ spur: 'distanz', text: false }) }),
    q('Welcher Gummiring dreht mit der Welle und läuft mit seiner Lippe an einer Stirnfläche?', 'V-Ring', 'Er hält Schmutz und Spritzwasser von aussen fern und schützt so den Radial-Wellendichtring.', { bild: () => B.lagerstelle({ vring: true }) }),
    q('Welcher Dichtring an der Kolbenstange hat zwei Lippen und öffnet sich zum Druck hin?', 'Nutring', 'Das Öl drückt in die Nut und presst die Lippen an. Mehr Druck heisst bessere Dichtung.', { falle: 'Die Nut muss zum Druck zeigen.', bild: () => B.nutring() }),
    q('Welcher Ring sitzt ganz aussen am Zylinder und putzt die Kolbenstange beim Einfahren?', 'Abstreifer', 'Er hält Staub und Späne vom Nutring fern. Er dichtet keinen Druck ab.', { bild: () => B.nutring(true) }),
    q('Welche Dichtung hat einen drehenden und einen stehenden Ring, die mit ihren Stirnflächen aufeinander laufen?', 'Gleitringdichtung', 'Eine Feder presst die Ringe zusammen. Für mittlere und hohe Drücke.', { bsp: 'Wasserpumpe.', bild: () => B.gleitring() }),
    q('Welche berührungslose Dichtung hat ineinander greifende Stege und einen langen, verwinkelten Spalt?', 'Labyrinthdichtung', 'Nichts schleift. Darum für hohe Drehzahlen und viel Schmutz, z. B. in Turbinen.', { merk: 'Am Lager ist der Spalt mit Fett gefüllt. Als Strömungsdichtung ohne Fett nimmt jede Stufe Druck weg.', bild: () => B.los('labyrinth') }),
    q('Welche berührungslose Dichtung hält das Fett mit umlaufenden Nuten im Spalt?', 'Rillendichtung', 'Sie dichtet besser als der glatte Spalt. Beide Seiten müssen gleichen Druck haben, sonst wird das Fett hinausgedrückt.', { bsp: 'Spindel einer Werkzeugmaschine, Elektromotor.', bild: () => B.los('rille') }),
    q('Um wie viel Prozent ist die Schnur eines eingebauten O-Rings zusammengedrückt? Wie heisst diese Grösse?', 'Verpressung', 'Verpressung = (d_2 − h) : d_2. Mit d_2 = 3,53 mm und h = 2,7 mm sind es rund 24 %.', { falle: 'Durch d_2 teilen, nicht durch h.', bild: () => B.nutAussen({ D: 'D', d3: 'd_3', h: 'h' }) }),
  ],
  aufgaben: [...AUFGABEN, ...KLAUSUR, ...ABWECHSLUNG],
};
