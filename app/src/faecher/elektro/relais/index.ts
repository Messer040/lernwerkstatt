import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';

export const relais: Kapitel = {
  id: 'relais',
  title: 'Relais und Selbsthaltung',
  kurz: 'Aufbau, Schliesser/Öffner, Anzug- und Haltestrom, Sparwiderstand Rv, Selbsthaltung',
  formeln: [
    { name: 'Spule beim Anziehen', f: eq('R_Sp = ' + l('U') + ' : ' + m('I_an')), g: 'S2 gedrückt: Rv ist überbrückt, die Spule liegt allein an U' },
    { name: 'Kreis beim Halten', f: eq('R_ges = ' + l('U') + ' : ' + m('I_h')), g: 'Spule und Rv in Reihe' },
    { name: 'Sparwiderstand', f: eq('Rv = R_ges − R_Sp'), g: 'Grösster zulässiger Wert. In der Reihe E12 abrunden' },
    { name: 'Haltestrom', f: eq(m('I_h') + ' = ' + l('U') + ' : (R_Sp + Rv)'), g: 'Muss mindestens so gross sein wie der nötige Haltestrom' },
    { name: 'Spannung an der Spule', f: eq(f('U_Sp') + ' = R_Sp · ' + m('I_h')), g: 'U_Sp + U_v = U (Maschenregel)' },
    { name: 'Leistung', f: eq('P = ' + l('U') + ' · ' + m('I')), g: 'I in A einsetzen. P in W' },
  ],
  karten: [
    { id: 'aufbau', title: 'Aufbau, Schliesser und Öffner', ziel: 'Du kennst Spule, Kern, Anker, Feder und Kontakt und unterscheidest Schliesser (13–14) und Öffner (11–12).' },
    { id: 'strom', title: 'Anzugstrom und Haltestrom', ziel: 'Du rechnest den Spulenwiderstand und prüfst, ob ein Relais anzieht.', hilfreich: ['aufbau'] },
    { id: 'sparen', title: 'Sparwiderstand Rv', ziel: 'Du rechnest Rv aus Anzug- und Haltestrom, wählst ihn aus E12 und erklärst, was bei falschem Rv passiert.', hilfreich: ['strom'] },
    { id: 'selbst', title: 'Selbsthaltung', ziel: 'Du liest den Stromweg in jedem Schaltzustand ab und erklärst Ablauf und Sicherheit der Selbsthaltung.', hilfreich: ['sparen'] },
  ],
  erkl: ERKL['relais'],
  aufgaben: AUFGABEN,
};
