// Kapitel «Kegel» (Buchpaket P3, 05.12.2026). Prüfung wie Fachkunde Metall S. 70.
// Begriffe nach Normen-Auszug S. 215 und Machine World S. 53–58 (Paket P58, 12.12.2026): Kegelverhältnis C (Konizität),
// Kegelerzeugungswinkel α/2 (Einstellwinkel). Das Rechenbuch (S. 212) sagt «Kegelverjüngung» für C.
import type { Kapitel } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { MORSE } from './rechnen';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const kegel: Kapitel = {
  id: 'kegel',
  title: 'Kegel',
  kurz: 'Kegelverhältnis C = 1 : x, Kegelneigung, Kegelerzeugungswinkel α/2 und Kegelwinkel α in ° ′ ″, Morse-, Steil- und Hohlschaftkegel, Kraftverhältnisse, Kegelprüfung, Angabe auf der Zeichnung',
  formeln: [
    { name: 'Kegelverhältnis', f: eq(`C = (${l('D')} − ${l('d')}) : ${l('L')}`), g: 'Schreibweise 1 : x. D grosser, d kleiner Durchmesser, L Kegellänge in mm. Auch Konizität (Normen-Auszug S. 215, Machine World S. 55). Rechenbuch: Kegelverjüngung' },
    { name: 'Bedeutung von 1 : x', f: eq(`Δd = ${l('L')} : x`), g: '1 : 10 heisst: auf 10 mm Länge ändert sich der Durchmesser um 1 mm' },
    { name: 'Kegelneigung', f: eq(`C/2 = (${l('D')} − ${l('d')}) : (2 · ${l('L')})`), g: 'halbe Verjüngung, gilt für den Radius. Verjüngung 1 : 5 ergibt Neigung 1 : 10' },
    { name: 'Kegelerzeugungswinkel (Einstellwinkel)', f: eq(`tan(α/2) = (${l('D')} − ${l('d')}) : (2 · ${l('L')}) = C : 2`), g: 'Winkel zwischen Mantellinie und Achse. Um diesen Winkel schwenkt man den Oberschlitten. Nenner nicht kürzen: 1 : 5 → tan(α/2) = 1 : 10' },
    { name: 'Kegelwinkel', f: eq('α = 2 · α/2'), g: 'ganzer Winkel an der Kegelspitze' },
    { name: 'Umstellen', f: `${eq(`${l('d')} = ${l('D')} − C · ${l('L')}`)} · ${eq(`${l('D')} = ${l('d')} + C · ${l('L')}`)} · ${eq(`${l('L')} = (${l('D')} − ${l('d')}) : C`)}`, g: 'C als Bruch einsetzen: 1 : 12 = 1/12' },
    { name: 'Grad, Minuten, Sekunden', f: eq('1° = 60′ · 1′ = 60″'), g: '2° 51′ 40″ = 2 + 51 : 60 + 40 : 3600 = 2,861°. Taschenrechner: Taste ° ′ ″. Zwischenwerte nicht runden' },
    { name: 'Morsekegel 0 bis 6', f: MORSE.map((x, i) => `${i}: 1 : ${x}`).join(' · '), g: 'flach, etwa 1 : 20. Bohrer und Pinolen. Klemmt von selbst. Werte aus dem Tabellenbuch (Klausur «Kegel»)' },
    { name: 'Steilkegel', f: eq('C = 7 : 24 · α/2 = 8,297°'), g: 'Fräsdorne. Klemmt nicht, wird mit einer Zugstange gehalten, löst sich leicht' },
    { name: 'Hohlschaftkegel HSK', f: 'C = 1 : 9,98 · α/2 = 2° 52′ 05″', g: 'HSK-A 32 bis 100 (ISO 12164-1, Normen-Auszug S. 218). Kegel und Plananlage: hohe Wiederholgenauigkeit beim Werkzeugwechsel' },
    { name: 'Kraftverhältnisse am Kegel', f: `${eq('F_N = F_a : sin(α/2)')} · ${eq('h = s · C : 2')}`, g: 'ohne Reibung. Flacher Kegel: grosse Normalkraft und Flächenpressung, selbsthemmend, feinfühlig. Steiler Kegel: löst sich leicht (Machine World S. 55, dort F_A für die Axialkraft)' },
    { name: 'Angabe auf der Zeichnung', f: 'Sinnbild ▷ und 1 : x auf einer Bezugslinie', g: 'Spitze zeigt in Richtung der Verjüngung. Hinweislinie zum Umriss (Tabellenbuch S. 79)' },
    { name: 'Kegelprüfung', f: 'Aussenkegel: Kegellehrhülse · Innenkegel: Kegellehrdorn', g: 'Kreidestrich längs, verdrehen: gleichmässig verwischt = Kegel trägt. Lehrdorn: Stirnfläche zwischen den Ringmarken = gut' },
  ],
  karten: [
    { id: 'verjuengung', title: 'Kegelverhältnis C', ziel: 'Du berechnest C und C/2 aus D, d und L, liest 1 : x richtig und stellst nach d, D oder L um.' },
    { id: 'winkel', title: 'Kegelerzeugungswinkel und Kegelwinkel', ziel: 'Du berechnest α/2 und α aus C, rechnest in Grad, Minuten und Sekunden um und stellst den Oberschlitten richtig ein.', hilfreich: ['verjuengung'] },
    { id: 'werkzeug', title: 'Werkzeugkegel und Kegelsitz', ziel: 'Du kennst das Kegelverhältnis von Morse-, Steil- und Hohlschaftkegel, rechnest damit und begründest mit den Kraftverhältnissen, warum ein flacher Kegel klemmt.', hilfreich: ['winkel'] },
    { id: 'pruefung', title: 'Kegelprüfung und Zeichnung', ziel: 'Du wählst die richtige Kegellehre, deutest Kreidestrich und Ringmarken und gibst die Verjüngung auf der Zeichnung richtig an.', hilfreich: ['verjuengung'] },
    { id: 'klausur', title: 'Probeklausur Kegel (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Konizität, Werkzeugkegel, Kegelwinkel, fehlende Masse, Kraftverhältnisse, Prüfung und Herstellung nach Machine World 2.5.' },
  ],
  begriffe: [
    { wort: 'Kegelverhältnis', erkl: 'C = (D − d) : L, geschrieben als 1 : x. Auch Konizität. Das Rechenbuch sagt Kegelverjüngung.', frage: 'Wie heisst das Verhältnis aus Durchmesserdifferenz und Kegellänge, z. B. 1 : 10?', merk: '1 : 10 heisst: auf 10 mm Länge ändert sich der Durchmesser um 1 mm.', bild: () => B.kegel({ D: 'D', d: 'd', L: 'L', C: '1 : x' }) },
    { wort: 'Kegelneigung', erkl: 'Halbe Verjüngung: C/2 = (D − d) : (2 · L). Sie gilt für den Radius.', frage: 'Wie heisst C/2, das Verhältnis aus Radiusänderung und Kegellänge?', falle: 'Mit der Verjüngung verwechseln. Neigung 1 : 10 gehört zur Verjüngung 1 : 5.' },
    { wort: 'Kegelerzeugungswinkel', erkl: 'α/2: Winkel zwischen Mantellinie und Achse. Auch Einstellwinkel. Um diesen Winkel schwenkt man den Oberschlitten.', frage: 'Wie heisst der halbe Winkel α/2, um den man den Oberschlitten schwenkt?', merk: 'tan(α/2) = C : 2', bild: () => B.kegel({ halb: 'α/2', dreieck: true, D: 'D', L: 'L' }) },
    { wort: 'Kegelwinkel', erkl: 'α: ganzer Winkel an der Kegelspitze, zwischen zwei gegenüberliegenden Mantellinien. α = 2 · α/2.', frage: 'Wie heisst der ganze Winkel α an der Spitze eines Kegels?', falle: 'Den Oberschlitten auf α statt auf α/2 stellen: Der Kegel wird etwa doppelt so steil.' },
    { wort: 'Morsekegel', erkl: 'Genormter Werkzeugkegel, Grössen 0 bis 6, Verjüngung etwa 1 : 20. Er klemmt von selbst.', frage: 'Wie heisst der flache Werkzeugkegel (etwa 1 : 20) an Bohrern und Pinolen?', bsp: 'Spiralbohrer mit Kegelschaft in der Pinole der Säulenbohrmaschine' },
    { wort: 'Steilkegel', erkl: 'Werkzeugkegel mit C = 7 : 24. Er klemmt nicht und wird mit einer Zugstange gehalten.', frage: 'Wie heisst der Werkzeugkegel 7 : 24 an Fräsdornen?', bsp: 'Fräsdorn in der Frässpindel' },
    { wort: 'Hohlschaftkegel', erkl: 'Werkzeugkegel HSK mit C = 1 : 9,98 und Plananlage. Hohe Wiederholgenauigkeit der Schneidenlage beim Werkzeugwechsel.', frage: 'Wie heisst der hohle Werkzeugkegel mit Plananlage, Grössen 32 bis 100?' },
    { wort: 'Selbsthemmung', erkl: 'Ein flacher Kegel klemmt durch die Reibung von selbst und löst sich nicht ohne Austreiber.', frage: 'Wie nennt man es, wenn ein flacher Kegel durch Reibung von selbst festsitzt?' },
    { wort: 'Kegellehrdorn', erkl: 'Lehre zum Prüfen von Innenkegeln. Zwei Ringmarken zeigen die Toleranz des grossen Durchmessers.', frage: 'Mit welcher Lehre prüfst du einen Innenkegel?' },
    { wort: 'Kegellehrhülse', erkl: 'Lehre zum Prüfen von Aussenkegeln, z. B. von Werkzeugkegeln.', frage: 'Mit welcher Lehre prüfst du einen Aussenkegel?' },
    { wort: 'Tragen', erkl: 'Innen- und Aussenkegel berühren sich auf der ganzen Mantelfläche. Man prüft es mit einem Kreidestrich.', frage: 'Wie nennt man es, wenn Innen- und Aussenkegel sich auf der ganzen Mantelfläche berühren?' },
    { wort: 'Oberschlittenverstellung', erkl: 'Kurze Kegel dreht man mit dem Oberschlitten. Er wird um α/2 zur Drehachse geschwenkt, Vorschub meist von Hand.', frage: 'Mit welcher Einstellung an der Drehmaschine dreht man kurze Kegel ohne CNC?' },
  ],
  erkl: {
    lesen: [
      'Hellblau: das Werkstück (Kegel). Grau schraffiert: Nabe oder Hülse im Schnitt.',
      'Blau: Längen und Winkel, also D, d, L, α/2 und α.',
      'Helle Fläche im Kegel (Dreieck): die halbe Durchmesserdifferenz (D − d)/2 und die Länge L. Daraus folgt tan(α/2).',
      'Magenta: Kräfte beim Kegelsitz, die Axialkraft F_a und die Normalkraft F_N.',
      'Sinnbild mit 1 : x über einer Bezugslinie: So steht das Kegelverhältnis auf der Zeichnung.',
    ],
    alltag: 'Ein Bohrer mit Morsekegel steckt in der Pinole der Bohrmaschine. Er hält ohne Schraube, nur durch Reibung im flachen Kegel.',
    falle: 'α/2 und α verwechseln. Der Oberschlitten wird um α/2 geschwenkt. Und: tan(α/2) = C : 2, nicht C.',
    test: 'C = (D − d) : L = 1 : x. tan(α/2) = C : 2, α = 2 · α/2. Zwischenwerte nicht runden, Winkel in ° ′ ″ angeben.',
  },
  aufgaben: [...AUFGABEN, ...KLAUSUR, ...ABWECHSLUNG],
};
