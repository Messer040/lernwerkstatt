// Kapitel «GPS: Materialbedingungen» (A16, GPS-Paket G5, 22.12.2026).
// Ⓜ nach Normen-Auszug (NA S. 73, 101, 130). Ⓡ, Ⓛ, 0Ⓜ und Flächen um eine Achse sind Zusatz (TB S. 119, ISO-GPS-Guide S. 124, 142–144).
import type { Begriff, Kapitel } from '../../../core/types';
import { z } from '../../../core/gps';
import { nurRahmen } from '../bezuege/bilder';
import { AUFGABEN } from './aufgaben';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const gpsMaterial: Kapitel = {
  id: 'gpsmaterial',
  title: 'GPS: Materialbedingungen',
  kurz: 'Ⓜ rechnen und prüfen, Zusatztoleranz, Funktionslehre; Zusatz Ⓡ, Ⓛ, ⌀0 Ⓜ',
  formeln: [
    { name: 'Maximum-Material-Mass (MMS)', f: 'Bohrung: Mindestmass · Welle: Höchstmass', g: 'das Teil hat am meisten Material (NA S. 101)' },
    { name: 'Minimum-Material-Mass (LMS)', f: 'Bohrung: Höchstmass · Welle: Mindestmass', g: 'das Teil hat am wenigsten Material (NA S. 101)' },
    { name: 'Wirksames Mass (MMVS)', f: 'Bohrung: MMVS = MMS − t · Welle: MMVS = MMS + t', g: 't = geometrische Toleranz mit Ⓜ; MMVS = Grösse der idealen Gegenlehre (NA S. 73)' },
    { name: 'Erlaubte Abweichung mit Ⓜ', f: 't_zul = t + |Istmass − MMS|', g: 'grösster Wert bei LMS: t + Masstoleranz' },
    { name: 'Zwei Prüfungen', f: '1. Mass: Mindestmass ≤ Istmass ≤ Höchstmass · 2. Lage: f ≤ t_zul', g: 'beide müssen stimmen, Ⓜ ändert die Grenzmasse nicht' },
    { name: 'Fügen, ungünstigster Fall', f: 'S_min = MMVS_Bohrung − MMVS_Bolzen', g: 'grösser oder gleich 0: Jedes gute Paar geht zusammen' },
    { name: 'Zusatz ⌀0 Ⓜ', f: 'MMVS = MMS · t_zul = |Istmass − MMS|', g: 'gleiche Grenze wie die Hüllbedingung Ⓔ, dazu Lage und Richtung (GPS-Guide)' },
    { name: 'Zusatz Ⓡ (nur mit Ⓜ oder Ⓛ)', f: 'Aussenmass + Abweichung ≤ MMVS', g: 'mit Ⓜ darf das Mass über MMS wachsen; LMS bleibt fest (GPS-Guide)' },
    { name: 'Zusatz Ⓛ (Wanddicke)', f: 'Bohrung: LMVS = LMS + t · Welle: LMVS = LMS − t', g: 'Buchse: s_min = (D − LMVS) : 2 (GPS-Guide)' },
  ],
  karten: [
    { id: 'rechnen', title: 'Ⓜ rechnen: wirksames Mass und Fügen', ziel: 'Du bestimmst MMS, MMVS und die Zusatztoleranz und sagst, ob sich zwei Teile immer fügen lassen.' },
    { id: 'pruefen', title: 'Ⓜ prüfen: Lehre und Messprotokoll', ziel: 'Du legst die Prüfstifte einer Funktionslehre aus und beurteilst gemessene Teile richtig.', hilfreich: ['rechnen'] },
    { id: 'zusatz', title: 'Zusatz: ⌀0 Ⓜ, Ⓡ, Ⓛ und Flächen um eine Achse', ziel: 'Zusatzwissen aus Tabellenbuch und GPS-Guide: Du kennst die anderen Materialbedingungen und liest eine Position von Flächen.', hilfreich: ['rechnen'] },
  ],
  erkl: {
    lesen: ['Mass über dem Rahmen: Grenzmasse des Bolzens oder der Bohrung.', 'Ⓜ hinter dem Wert: Die Toleranz wächst, wenn Material fehlt.', 'Violett gestrichelt: Grenze mit dem wirksamen Mass.', 'Orange: Zusatztoleranz oder Toleranzzone.'],
    alltag: 'Du trägst ein Sofa durch die Tür. Ein schmales Sofa darfst du auch schräg halten. Ein breites geht nur ganz gerade durch.',
    falle: 'Ⓜ macht nur die geometrische Toleranz grösser. Ein zu dünner Bolzen oder eine zu grosse Bohrung bleibt Ausschuss.',
    test: 'Bohrung: MMVS = MMS − t. Welle: MMVS = MMS + t. Erlaubte Abweichung = t + Abstand des Istmasses vom MMS.',
  },
  begriffe: [
    q('Wie heisst das Grenzmass, bei dem ein Teil am meisten Material hat?', 'Maximum-Material-Mass (MMS)',
      'Bei der Welle ist es das Höchstmass, bei der Bohrung das Mindestmass (NA S. 101).',
      { falle: 'Bei der Bohrung ist es das kleinere Mass: Kleine Bohrung = viel Material.', bsp: 'Bohrung ⌀9 +0,2/0: MMS = 9,00 mm.' }),
    q('Wie heisst der Spielraum, der mit Ⓜ zur eingetragenen Toleranz dazukommt, wenn das Istmass vom Maximum-Material-Mass abweicht?', 'Zusatztoleranz',
      'Sie ist so gross wie der Abstand zwischen Istmass und MMS. Höchstens kommt die ganze Masstoleranz dazu.',
      { bsp: 'Bohrung ⌀9 +0,2/0, Position ⌀0,1 Ⓜ, Istmass 9,15: erlaubt sind 0,1 + 0,15 = 0,25 mm.' }),
    q('Wie heisst die Lehre mit festen Prüfstiften im wirksamen Mass, die prüft, ob das Gegenstück immer passt?', 'Funktionslehre',
      'Die Stifte stehen am theoretisch genauen Ort. Bei Bohrungen haben sie das Mass MMVS = MMS − t.',
      { falle: 'Sie prüft nur Lage und Fügen. Die Grenzmasse prüfst du zusätzlich, z. B. mit dem Grenzlehrdorn.' }),
    q('Welche Bedingung sichert eine Mindestwanddicke, weil die Toleranz erst bei mehr Material grösser wird?', 'Minimum-Material-Bedingung Ⓛ',
      'Die Zusatztoleranz zählt ab dem Minimum-Material-Mass. So bleibt immer genug Material stehen. Zusatzwissen (TB S. 119, GPS-Guide S. 143).',
      { merk: 'Ⓜ = Fügen. Ⓛ = genug Material.', bild: () => nurRahmen([z('koaxialitaet', '0,1', ['A'], { zone: '⌀', mod: ['L'] })], 'Koaxialität mit Minimum-Material-Bedingung') }),
  ],
  aufgaben: AUFGABEN,
};
