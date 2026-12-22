// Kapitel «Pneumatik-Baukasten» (22.12.2026): Schaltpläne selbst verbinden. Anleitung für neue Aufgaben: docs/SCHALTPLAN.md.
import type { Kapitel, Karte, Task } from '../../../core/types';
import { EINSTIEG } from './einstieg';
import { AUFGABEN as GRUND } from './grund';
import { AUFGABEN as VERKNUEPFUNG } from './verknuepfung';
import { AUFGABEN as ENDLAGEN } from './endlagen';
import { AUFGABEN as SPEICHERN } from './speichern';
import { AUFGABEN as FEHLER } from './fehler';

const aufgaben: Task[] = [...EINSTIEG, ...GRUND, ...VERKNUEPFUNG, ...ENDLAGEN, ...SPEICHERN, ...FEHLER];
const karten: Karte[] = [
  { id: 'einstieg', title: 'Einstieg: So verbindest du einen Plan', ziel: 'Du verbindest Druckluft, Ventil und Zylinder und wählst Wechsel- oder Zweidruckventil.' },
  { id: 'grund', title: 'Stellglied und Zylinder', ziel: 'Du verbindest einfach- und doppeltwirkende Zylinder mit Federventil oder Impulsventil.', hilfreich: ['einstieg'] },
  { id: 'verknuepfung', title: 'Signale verknüpfen', ziel: 'Du setzt UND, ODER und NICHT in einen Schaltplan um.', hilfreich: ['grund'] },
  { id: 'endlagen', title: 'Endlagen und Drossel', ziel: 'Du lässt den Zylinder selbständig zurückfahren und stellst die Geschwindigkeit ein.', hilfreich: ['grund'] },
  { id: 'speichern', title: 'Signale speichern', ziel: 'Du baust eine pneumatische Selbsthaltung und ersetzt ein Impulsventil.', hilfreich: ['verknuepfung', 'endlagen'] },
  { id: 'fehler', title: 'Fehler im Plan finden', ziel: 'Du liest einen fremden Plan, findest den Fehler und reparierst ihn.', hilfreich: ['endlagen'] },
];

export const pneumatikBaukasten: Kapitel = {
  id: 'pneumatik-baukasten',
  title: 'Pneumatik-Baukasten: Schaltpläne zeichnen',
  kurz: 'Schaltpläne selbst entwerfen: Bauteile wählen, Anschlüsse verbinden, der Probelauf zeigt, ob der Zylinder richtig fährt',
  formeln: [
    { name: 'Signal 14', f: '14: 1 → 4', g: 'Anschluss 4 auf die Kolbenseite: Der Zylinder fährt aus.' },
    { name: 'Signal 12 oder Feder', f: '12: 1 → 2', g: 'Anschluss 2 auf die Stangenseite: Der Zylinder fährt ein.' },
    { name: 'ODER', f: 'Wechselventil', g: 'Ein Signal genügt.' },
    { name: 'UND', f: 'Zweidruckventil oder Ventile in Reihe', g: 'Alle Signale müssen gleichzeitig da sein.' },
  ],
  karten: karten.filter((k) => aufgaben.some((t) => t.karte === k.id)),
  erkl: {
    lesen: ['Pläne liest man von unten nach oben: Versorgung, Signalglieder, Verknüpfung, Stellglied, Antrieb.', 'Volllinie = Arbeitsleitung oder Versorgung, gestrichelt = Steuerleitung.', '<span class="cV">Orange</span> = unter Druck.'],
    alltag: 'Es ist wie bei einem Wasserschlauch: Zuerst der Hahn, dann das Ventil, dann der Verbraucher. Fehlt ein Stück, kommt nichts an.',
    falle: 'Anschluss 2 und 4 vertauschen. Dann fährt der Zylinder schon in Ruhe aus.',
    test: 'Zuerst den Antrieb und das Stellglied zeichnen, dann die Signale, zuletzt die Versorgung. Danach den Ablauf mit dem Finger durchspielen.',
  },
  aufgaben,
};
