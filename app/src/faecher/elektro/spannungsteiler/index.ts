import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_OHNE_BILD } from './ohne-bild';
import { AUFGABEN_ABWECHSLUNG } from './abwechslung';
import { AUFGABEN_LEHRGANG } from './lehrgang';
import { vdrSchutz } from './lehrgang-bilder';
import { ABWECHSLUNG2 } from './abwechslung2';

export const spannungsteiler: Kapitel = {
  id: 'teiler',
  title: 'Spannungsteiler',
  kurz: 'Unbelastet, belastet, Potentiometer, Querstrom',
  formeln: [
    { name: 'Unbelastet', f: eq(f('U2') + ' = ' + l('U') + ' · R2 : (R1 + R2)'), g: 'gleiche Einheit bei R1 und R2, dann kürzen sie sich' },
    { name: 'Verhältnis', f: eq(f('U1') + ' : ' + f('U2') + ' = R1 : R2'), g: 'grösserer Widerstand, grössere Spannung' },
    { name: 'Belastet', f: eq('R2L = R2 · RL : (R2 + RL)') + ' · ' + eq(f('U2L') + ' = ' + l('U') + ' · R2L : (R1 + R2L)'), g: 'Last liegt parallel zu R2, U2L < U2' },
    { name: 'Potentiometer', f: eq(f('U2') + ' = Anteil · ' + l('U')), g: 'Anteil = Stellung des Schleifers von unten (unbelastet)' },
    { name: 'Querstrom', f: eq(m('Iq') + ' ≈ 10 · ' + m('IL')) + ' · ' + eq('R2 = ' + f('U2') + ' : ' + m('Iq')) + ' · ' + eq('R1 = (' + l('U') + ' − ' + f('U2') + ') : (' + m('Iq') + ' + ' + m('IL') + ')'), g: 'Faustregel, damit U2 unter Last wenig sinkt' },
  ],
  karten: [
    { id: 'unbelastet', title: 'Unbelastet', ziel: 'Du rechnest U2 aus R1, R2 und U und umgekehrt R2 für eine gewünschte Spannung.' },
    { id: 'poti', title: 'Potentiometer', ziel: 'Du bestimmst die abgegriffene Spannung aus der Stellung des Schleifers.', hilfreich: ['unbelastet'] },
    { id: 'belastet', title: 'Belastet und Querstrom', ziel: 'Du rechnest mit Last parallel zu R2 und legst einen Teiler mit Querstrom aus.', hilfreich: ['unbelastet'] },
  ],
  begriffe: [
    { wort: 'Spannungsteiler', erkl: 'Zwei Widerstände in Reihe. Am Verbindungspunkt greift man eine kleinere Spannung ab.', frage: 'Wie heisst eine Schaltung aus zwei Widerständen in Reihe, an deren Mitte man eine kleinere Spannung abgreift?' },
    { wort: 'Belasteter Spannungsteiler', erkl: 'Am Abgriff hängt eine Last parallel zu R2. Die Spannung sinkt gegenüber unbelastet.', frage: 'Wie nennt man einen Spannungsteiler, an dessen Abgriff ein Verbraucher hängt?', falle: 'Mit der unbelasteten Formel rechnen und die Last vergessen.' },
    { wort: 'Potentiometer', erkl: 'Widerstand mit verschiebbarem Schleifer. Ein einstellbarer Spannungsteiler.', frage: 'Welches Bauteil ist ein Spannungsteiler mit verschiebbarem Abgriff?', bsp: 'Lautstärkeregler' },
    { wort: 'Querstrom', erkl: 'Strom durch R2 (am Abgriff vorbei nach unten). Faustregel: etwa 10-mal der Laststrom.', frage: 'Wie heisst der Strom, der beim belasteten Teiler durch R2 fliesst?' },
    { wort: 'Varistor (VDR)', erkl: 'Widerstand, der von der Spannung abhängt. Steigt die Spannung, sinkt sein Widerstand stark.', frage: 'Welches Bauteil sperrt bei normaler Spannung fast und leitet bei einer Spannungsspitze?', bsp: 'Überspannungsschutz parallel zu einer Magnetspule', bild: () => vdrSchutz() },
  ],
  erkl: ERKL['teiler'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_OHNE_BILD, ...AUFGABEN_ABWECHSLUNG, ...ABWECHSLUNG2, ...AUFGABEN_LEHRGANG],
};
