// Kapitel «Zeichen-Trainer» (23.12.2026): selbst zeichnen mit Finger, Stift oder Maus. Anleitung: docs/ZEICHNEN.md.
import type { Kapitel, Karte, Task } from '../../../core/types';
import { SCHRAUBEN } from './schrauben';
import { LAGER } from './lager';
import { BOLZEN } from './bolzen';
import { GUSS } from './guss';
import { ZAHLEN } from './zahlen';

const aufgaben: Task[] = [...SCHRAUBEN, ...LAGER, ...BOLZEN, ...GUSS, ...ZAHLEN];
const karten: Karte[] = [
  { id: 'schrauben', title: 'Schrauben und Gewinde zeichnen', ziel: 'Du ergänzt Schraubenverbindungen im Schnitt und zeichnest Gewinde mit der richtigen Linienart.' },
  { id: 'lager', title: 'Lager einzeichnen und sichern', ziel: 'Du zeichnest Wälzlager im Schnitt und sicherst sie als Festlager oder Loslager.' },
  { id: 'bolzen', title: 'Bolzen und axiale Sicherungen', ziel: 'Du zeichnest Gelenke mit Bolzen und sicherst sie gegen Verschieben.' },
  { id: 'guss', title: 'Gussgerecht gestalten', ziel: 'Du verbesserst ungünstige Gussformen mit Rundungen, Schrägen und gleichen Wandstärken.' },
  { id: 'zahlen', title: 'Teile nach Massen zeichnen', ziel: 'Du zeichnest ein Teil nur aus seinen Massen in den nötigen Ansichten.' },
];

export const zeichenTrainer: Kapitel = {
  id: 'zeichen-trainer',
  title: 'Zeichen-Trainer',
  kurz: 'Selbst zeichnen mit Finger, Stift oder Maus: Teile ergänzen, Fehler korrigieren, nach Massen zeichnen',
  formeln: [
    { name: 'Teilpunkte', f: '1 P pro richtiges Element, 0,5 P bei falscher Linienart, Richtung oder falschem Radius', g: '− 0,5 P pro Element zu viel. Nie weniger als 0 P.' },
    { name: 'Aussengewinde', f: 'Nenndurchmesser breit, Kern schmal', g: 'Innengewinde im Schnitt umgekehrt: Kern breit, Nenndurchmesser schmal' },
    { name: 'Nicht geschnitten', f: 'Wellen, Bolzen, Schrauben, Stifte, Passfedern, Kugeln, Rippen', g: 'im Längsschnitt ohne Schraffur' },
    { name: 'Schraffur', f: 'gleiches Teil gleich, benachbarte Teile verschieden', g: 'schmale Volllinien, meist unter 45°' },
  ],
  karten: karten.filter((k) => aufgaben.some((t) => t.karte === k.id)),
  erkl: {
    lesen: ['Schwarz ist vorgegeben, blau zeichnest du.', 'Rot ist die Lösung. Orange ist zu viel oder falsch.', 'Breite Volllinien sind sichtbare Kanten. Die Strichpunktlinie ist die Mittellinie.'],
    alltag: 'Velo fahren lernst du nicht vom Zuschauen. Zeichnen auch nicht: Erst wenn du die Linie selbst setzt, merkst du, was fehlt.',
    test: 'Reihenfolge: Mittellinie, grosse Teile, kleine Teile, Gewinde, zuletzt die Schraffur.',
  },
  begriffe: [
    { wort: 'Festlager', erkl: 'Lager, das die Welle in beiden Achsrichtungen festhält. Innenring und Aussenring sind beidseitig gesichert.', frage: 'Wie heisst das Lager, das die Welle in beiden Achsrichtungen festhält?', merk: 'Pro Welle genau eines.', falle: 'Eine Seite eines Rings nicht sichern. Dann wandert die Welle.' },
    { wort: 'Loslager', erkl: 'Lager, das eine Verschiebung in Achsrichtung zulässt. So kann sich die Welle bei Wärme ausdehnen.', frage: 'Welches Lager lässt zu, dass sich die Welle bei Wärme ausdehnt?', merk: 'Beim Rillenkugellager bekommt ein Ring Luft, der andere bleibt fest.', falle: 'Beide Ringe beidseitig sichern. Dann verspannen sich die Lager.' },
    { wort: 'Grundloch', erkl: 'Bohrung, die nicht durch das ganze Teil geht. Am Ende sieht man den Kegel der Bohrspitze.', frage: 'Wie heisst eine Bohrung, die nicht durch das ganze Teil geht?', merk: 'Bohrspitze mit 120° zeichnen.', falle: 'Den Kegel in die Bohrtiefe einrechnen. Die Tiefe zählt nur bis zum Beginn des Kegels.' },
    { wort: 'Formschräge', erkl: 'Leichte Neigung der Wände eines Gussteils. So lässt sich das Modell aus der Form ziehen, ohne sie zu beschädigen.', frage: 'Wie heisst die leichte Neigung, dank der sich das Modell aus der Form ziehen lässt?', merk: 'An der Teilungsebene ist das Teil aussen am breitesten.', falle: 'Verkehrt geneigt: Das gibt einen Hinterschnitt.' },
    { wort: 'Lunker', erkl: 'Hohlraum im Gussteil. Er entsteht beim Erstarren dort, wo zu viel Werkstoff beisammen ist.', frage: 'Wie heisst der Hohlraum, der beim Erstarren in dicken Stellen eines Gussteils entsteht?', merk: 'Gleichmässige Wandstärken helfen dagegen.', falle: 'Dicke Knoten an Ecken und Stössen stehen lassen.' },
  ],
  aufgaben,
};
