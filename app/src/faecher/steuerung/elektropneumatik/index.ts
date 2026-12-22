// Kapitel «Elektropneumatik» (22.12.2026). Quellen: Fachkunde Metall S. 579–592, Tabellenbuch Metall S. 446–450, Rechenbuch Metall S. 111–113.
// Verwandt (nicht doppelt): Selbsthaltung als Logik in Steuerung › Logik, Relais elektrisch gerechnet in Elektro › Relais.
import type { Kapitel, Karte, Task } from '../../../core/types';
import { EINSTIEG } from './einstieg';
import { AUFGABEN as KONTAKTE } from './kontakte';
import { AUFGABEN as VERDRAHTEN } from './verdrahten';
import { AUFGABEN as HALTUNG } from './haltung';
import { AUFGABEN as ZEIT } from './zeit';
import { AUFGABEN as FEHLER } from './fehler';

const aufgaben: Task[] = [...EINSTIEG, ...KONTAKTE, ...VERDRAHTEN, ...HALTUNG, ...ZEIT, ...FEHLER];
const karten: Karte[] = [
  { id: 'kontakte', title: 'Kontakte, Relais, Schaltzeichen', ziel: 'Du erkennst Schliesser, Öffner, Relais und Magnetventil und liest die Anschlusszahlen.' },
  { id: 'verdrahten', title: 'Stromlaufplan verdrahten', ziel: 'Du verdrahtest Taster, Relais und Magnetventile und setzt UND und ODER um.', hilfreich: ['kontakte'] },
  { id: 'haltung', title: 'Selbsthaltung verdrahten', ziel: 'Du speicherst ein kurzes Tastersignal mit einem Relais und löschst es wieder.', hilfreich: ['verdrahten'] },
  { id: 'zeit', title: 'Zeitrelais, Sensoren, NOT-AUS', ziel: 'Du verzögerst einen Hub, wählst den passenden Sensor und schaltest sicher ab.', hilfreich: ['haltung'] },
  { id: 'fehler', title: 'Fehler im Plan finden', ziel: 'Du liest einen fremden Stromlaufplan, findest den Fehler und reparierst ihn.', hilfreich: ['haltung'] },
];

export const elektropneumatik: Kapitel = {
  id: 'elektropneumatik',
  title: 'Elektropneumatik',
  kurz: 'Stromlaufplan lesen und selbst verdrahten: Taster, Schliesser und Öffner, Relais, Selbsthaltung, Magnetventile, Endlagen, Zeitrelais, NOT-AUS',
  formeln: [
    { name: 'Schliesser', f: 'Funktionsziffern 3–4', g: 'in Ruhe offen. Verzögert: 7–8' },
    { name: 'Öffner', f: 'Funktionsziffern 1–2', g: 'in Ruhe geschlossen. Verzögert: 5–6' },
    { name: 'Selbsthaltung löschdominant', f: 'A = (E1 ∨ A) ∧ <span style="text-decoration:overline">E2</span>', g: 'AUS liegt in Reihe zu EIN und Haltekontakt' },
    { name: 'Selbsthaltung setzdominant', f: 'A = E1 ∨ (A ∧ <span style="text-decoration:overline">E2</span>)', g: 'AUS liegt nur in Reihe zum Haltekontakt' },
  ],
  karten: karten.filter((k) => aufgaben.some((t) => t.karte === k.id)),
  erkl: {
    lesen: ['Oben liegt +24 V, unten 0 V. Jeder Strompfad geht senkrecht und hat eine Nummer.', 'Kontakte und Spule eines Relais haben den gleichen Namen, z. B. –KF1.', '<span class="cV">Orange</span> = an 24 V oder unter Druck.'],
    alltag: 'Das Licht im Treppenhaus: Du tippst kurz, und das Relais hält das Licht an. So merkt sich auch die Maschine dein Signal.',
    falle: 'Schliesser und Öffner verwechseln oder den Haltekontakt in Reihe statt parallel zum Taster legen.',
    test: 'Zuerst das Stellglied anschauen: Mit Feder braucht es eine Selbsthaltung, beim Impulsventil nicht.',
  },
  aufgaben,
};
