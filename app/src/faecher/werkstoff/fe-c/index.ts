// Kapitel «Eisen-Kohlenstoff-Diagramm und Gefüge» (Buchpaket P38, 11.12.2026, alter Fe-C-Trainer umgezogen).
// Quellen: FK S. 340–344, 371–373, 376; TB S. 164–166. Eigene Worte, kein Buchtext.
import type { Begriff, Kapitel } from '../../../core/types';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';
import { abkuehlkurve, baufehler, fecGanz, gitterBild, legierung, schliff, stahlecke } from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE: Begriff[] = [
  q('Wie heisst die kleinste typische Einheit eines Kristallgitters?', 'Elementarzelle', 'Würfel (krz, kfz) oder sechseckiges Prisma (hex) mit Atomen an festen Plätzen.', { bild: () => gitterBild('krz') }),
  q('Wie heisst das Gitter mit Atomen in den Würfelecken und einem Atom in der Würfelmitte?', 'kubisch-raumzentriert (krz)', 'Ferrit (Eisen unter 911 °C), Chrom, Wolfram, Vanadium, Molybdän. Gut verformbar.', { bild: () => gitterBild('krz') }),
  q('Wie heisst das Gitter mit Atomen in den Würfelecken und in der Mitte jeder Seitenfläche?', 'kubisch-flächenzentriert (kfz)', 'Austenit (Eisen über 911 °C), Aluminium, Kupfer, Nickel. Sehr gut verformbar.', { bild: () => gitterBild('kfz') }),
  q('Wie heisst das Gitter in Form eines sechseckigen Prismas, z. B. bei Magnesium und Zink?', 'hexagonal (hex)', 'Auch Titan. Schlecht verformbar.', { bild: () => gitterBild('hex') }),
  q('Wie heisst die Temperatur, bei der eine Abkühlungskurve eine Zeit lang waagrecht bleibt?', 'Haltepunkt', 'Beim Erstarren wird Kristallisationswärme frei. Sie gleicht den Wärmeentzug aus. Reines Eisen: 1536 °C.', { bild: () => abkuehlkurve() }),
  q('Wie heisst die gestörte Grenzschicht zwischen zwei Körnern?', 'Korngrenze', 'Entsteht, wo wachsende Kristalle zusammenstossen. Dort sitzen Fremdatome und Einschlüsse. Schwächste Stelle im Metall.'),
  q('Wie nennt man Lücken, Versetzungen und Fremdatome im Kristall zusammen?', 'Baufehler', 'Sie verzerren das Gitter und erhöhen die Festigkeit (Legieren, Kaltverfestigung).', { bild: () => baufehler('versetzung') }),
  q('Wie heisst eine Legierung, bei der kleine Atome in den Lücken des Grundgitters sitzen, z. B. Kohlenstoff im Eisen?', 'Einlagerungsmischkristall', 'Begrenzt löslich. Beispiele Fe-C, Ti-C. Bei gleich grossen Atomen: Austauschmischkristall (Cu-Ni).', { bild: () => legierung('einlagerung') }),
  q('Wie heisst eine Legierung, deren Metalle sich beim Erstarren trennen und eigene Körner bilden?', 'Kristallgemisch', 'Im festen Zustand nicht löslich. Beispiele Pb-Sn, Cd-Bi.', { bild: () => legierung('gemisch') }),
  q('Wie heisst das vergrösserte Bild einer polierten und geätzten Metallprobe unter dem Mikroskop?', 'Schliffbild', 'Zeigt Körner und Korngrenzen. Körner sind 1 µm bis 100 µm gross.', { bild: () => schliff('ferritPerlit') }),
  q('Wie heisst das weiche, magnetisierbare Eisengefüge mit krz-Gitter?', 'Ferrit (α-Eisen)', 'Fast reines Eisen. Gut umformbar, schmiert beim Zerspanen.', { bild: () => schliff('ferrit') }),
  q('Wie heisst die harte, spröde Verbindung Fe₃C mit 6,67 % Kohlenstoff?', 'Zementit (Eisencarbid)', 'Im Perlit als Streifenzementit, über 0,8 % C auch an den Korngrenzen (Korngrenzenzementit, im TB Sekundärzementit).'),
  q('Wie heisst das Gefüge aus Ferrit mit Streifenzementit, das bei 0,8 % C allein vorliegt?', 'Perlit', 'Schimmert im Schliffbild wie Perlmutt. Fest, kaum umformbar.', { bild: () => schliff('perlit') }),
  q('Wie heisst das nicht magnetisierbare Eisengefüge mit kfz-Gitter über 723 °C?', 'Austenit (γ-Eisen)', 'Kohlenstoff ist in der Würfelmitte gelöst (Mischkristall). Zäh, gut warm umformbar (Schmieden).', { bild: () => schliff('austenit') }),
  q('Wie heisst das Gefüge, das bei 4,3 % C direkt aus der Schmelze entsteht?', 'Ledeburit', 'Gibt es nur im Gusseisen (über 2,06 % C). Punkt C, rund 1150 °C.', { bild: () => fecGanz() }),
  q('Wie heisst ein Stahl mit genau 0,8 % C (Punkt S)?', 'eutektoider Stahl', 'Gefüge bei Raumtemperatur: nur Perlit. Unter 0,8 %: untereutektoid (Ferrit + Perlit), über 0,8 %: übereutektoid (Perlit + Korngrenzenzementit).', { bild: () => stahlecke() }),
  q('Wie heisst die waagrechte Linie bei 723 °C im Fe-C-Diagramm?', 'Linie P–S–K', 'Darüber wird Perlit zu Austenit, darunter wieder Austenit zu Perlit (langsam abgekühlt).', { bild: () => stahlecke({ linie: 'PSK' }) }),
  q('Über welcher Linie ist ein Stahl mit weniger als 0,8 % C ganz Austenit?', 'Linie G–S', 'Von G (911 °C, 0 % C) hinunter zu S (723 °C, 0,8 % C). Mehr Kohlenstoff: tiefere Temperatur.', { bild: () => stahlecke({ linie: 'GS' }), falle: 'G–S trennt Austenit + Ferrit von Austenit, nicht Ferrit + Perlit.' }),
  q('Über welcher Linie ist ein Stahl mit mehr als 0,8 % C ganz Austenit?', 'Linie S–E', 'Von S (723 °C) hinauf zu E (2,06 % C, rund 1150 °C). Bis dahin löst sich der Korngrenzenzementit.', { bild: () => stahlecke({ linie: 'SE' }) }),
  q('Über welcher Linie ist ein Eisenwerkstoff ganz flüssig?', 'Liquiduslinie (A–C–D)', 'Darunter bis zur Soliduslinie (A–E–C–F): Schmelze + Kristalle. Unter der Soliduslinie ist alles fest.', { bild: () => fecGanz({ linie: 'AC' }) }),
];

export const feC: Kapitel = {
  id: 'fe-c',
  title: 'Eisen-Kohlenstoff-Diagramm und Gefüge',
  kurz: 'Kristallgitter, Gefügearten, Fe-C-Diagramm lesen, Erwärmen und Abkühlen, Härtetemperatur',
  formeln: [
    { name: 'Wichtige Punkte', f: 'G 911 °C · P, S, K 723 °C · E, C ≈ 1150 °C · A 1536 °C', g: 'S = 0,8 % C (Perlit) · E = 2,06 % C (Stahl / Gusseisen) · C = 4,3 % C (Ledeburit) · K = 6,67 % C (Zementit)' },
    { name: 'Gefüge bei Raumtemperatur (Stahl)', f: 'C &lt; 0,8 %: Ferrit + Perlit · 0,8 %: Perlit · C &gt; 0,8 %: Perlit + Korngrenzenzementit', g: 'untereutektoid · eutektoid · übereutektoid' },
    { name: 'Linien', f: 'G–S · S–E · P–S–K (723 °C) · A–C–D (Liquidus) · A–E–C–F (Solidus)', g: 'Beim Überschreiten einer Linie wandelt sich das Gefüge um.' },
    { name: 'Umwandlung bei 723 °C', f: 'Ferrit (krz) + Zementit ⇄ Austenit (kfz)', g: 'C-Atom lagert sich in die Würfelmitte ein: Mischkristall. Gilt für langsames Abkühlen.' },
    { name: 'Härtetemperatur unlegiert', f: 'ϑ<sub>H</sub> ≈ ϑ<sub>GSK</sub> + 40 °C', g: 'ϑ<sub>GSK</sub>: Linie G–S (unter 0,8 % C), Linie S–K = 723 °C (ab 0,8 % C) · FK S. 376' },
    { name: 'Stahl oder Gusseisen', f: 'Stahl bis 2,06 % C · Gusseisen darüber', g: 'FK: Stahl 0,1 bis rund 2 % C, Gusseisen 2,5 bis 3,7 % C' },
    { name: 'Kristallgitter', f: 'krz: Ferrit, Cr, W, V, Mo · kfz: Austenit, Al, Cu, Ni · hex: Mg, Zn, Ti', g: 'Verformbarkeit: kfz sehr gut, krz gut, hex schlecht (TB S. 164)' },
  ],
  karten: [
    { id: 'gitter', title: 'Kristallgitter und Gefügeentstehung', ziel: 'Du erkennst krz, kfz und hex, erklärst Haltepunkt, Körner, Baufehler und die Arten von Legierungen.' },
    { id: 'gefuege', title: 'Gefügearten der Eisenwerkstoffe', ziel: 'Du nennst Ferrit, Zementit, Perlit, Austenit und Ledeburit mit ihren Eigenschaften und erkennst sie im Schliffbild.', hilfreich: ['gitter'] },
    { id: 'diagramm', title: 'Fe-C-Diagramm lesen', ziel: 'Du liest Punkte, Linien und das Gefüge bei jedem C-Gehalt und jeder Temperatur ab.', hilfreich: ['gefuege'] },
    { id: 'umwandlung', title: 'Erwärmen und Abkühlen', ziel: 'Du beschreibst, wie sich Gefüge und Gitter beim langsamen Erwärmen und Abkühlen ändern.', hilfreich: ['diagramm'] },
    { id: 'haerte', title: 'Härtetemperatur aus dem Diagramm', ziel: 'Du bestimmst die Härtetemperatur unlegierter Stähle aus der Linie G–S–K und begründest sie.', hilfreich: ['diagramm'] },
  ],
  erkl: {
    lesen: ['Unten der Kohlenstoffgehalt in %, links die Temperatur in °C.', 'Schwarze Linien trennen die Gefügebereiche. Blauer Punkt: gefragter Zustand, oranger Pfeil: Erwärmen oder Abkühlen.', 'Violett: hervorgehobene Linie oder Härtetemperatur.'],
    alltag: 'Wie eine Landkarte: C-Gehalt und Temperatur sind die Koordinaten. Das Feld sagt, welches Gefüge dort «wohnt».',
    falle: 'G–S und P–S verwechseln. Zwischen beiden liegt Austenit + Ferrit. Erst über G–S ist alles Austenit.',
    test: 'Zuerst: über oder unter 723 °C? Dann: links oder rechts von 0,8 %? Über 723 °C noch prüfen: über G–S bzw. S–E = nur Austenit.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
