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
  aufgaben,
};
