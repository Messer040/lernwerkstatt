// Kapitel «Messgeräte und Genauigkeit» nach Automatiker-Lehrgang B3 (Swissmem) S. 7–26.
import type { Kapitel } from '../../../core/types';
import { eq, l, m, v } from '../../../core/text';
import { AUFGABEN_GENAU } from './aufgaben-genau';
import { AUFGABEN_PRUEFEN } from './aufgaben-pruefen';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const messgeraete: Kapitel = {
  id: 'messgeraete',
  title: 'Messgeräte und Genauigkeit',
  kurz: 'Durchgang und Spannung prüfen, Multimeter anschliessen, Stromzange, Leistungsmesser, Fehlergrenzen, Parallaxe, True RMS',
  formeln: [
    { name: 'Zeigergerät', f: eq('G = Genauigkeit : 100 · Endwert'), g: 'G = Fehlergrenze (±), Endwert = eingestellter Messbereich. Gilt auf der ganzen Skala' },
    { name: 'Digitalgerät', f: eq('G = Prozent : 100 · Anzeige + n · Digit'), g: '1 Digit = 1 Schritt der letzten Ziffer, z. B. 0,01 V bei 12,50 V' },
    { name: 'Wirklicher Wert', f: eq('U = Anzeige ± G'), g: 'kleinster Wert = Anzeige − G, grösster Wert = Anzeige + G' },
    { name: 'Stromzange', f: eq(`${m('I')} = Anzeige : n`), g: 'n = Zahl der Durchgänge durch die Zange. Hin- und Rückleiter zusammen: Anzeige 0' },
    { name: 'Stromwandler', f: eq('k = I_1N : I_2N') + ' · ' + eq(`${m('I_1')} = k · ${m('I_2')}`), g: 'Aufschrift z. B. 100 A / 5 A: k = 20. Nie offen betreiben' },
    { name: 'Leistungsmesser (Zeiger)', f: eq('c = U_B · I_B : S') + ' · ' + eq(`${v('P')} = c · a`), g: 'U_B, I_B = eingestellte Bereiche, S = Skalenteile, a = Ausschlag, c in W/Skt' },
    { name: 'Parallaxe', f: eq(`${l('s')} = ${l('h')} · tan φ`), g: 'h = Abstand Zeiger–Skala, φ = Blickwinkel zur Senkrechten' },
    { name: 'Sinus am Oszilloskop', f: eq(`${l('Û')} = ${l('ΔU')} : 2`) + ' · ' + eq(`${l('U_eff')} = ${l('Û')} : √2`) + ' · ' + eq('f = 1 : T'), g: 'ΔU = Spitze-Spitze. Û = Scheitelwert (im Tabellenbuch: U_max)' },
    { name: 'Gepulste Gleichspannung (PWM)', f: eq(`${l('U_m')} = U · t_ein : T`) + ' · ' + eq(`${l('U_eff')} = U · √(t_ein : T)`), g: 'U_m = Mittelwert, t_ein = Einschaltzeit, T = Periode' },
  ],
  karten: [
    { id: 'pruefen', title: 'Durchgang und Spannung prüfen', ziel: 'Du setzt Durchgangsprüfer und Spannungsprüfer sicher ein und findest im Schema jeden Umweg des Prüfstroms.' },
    { id: 'geraet', title: 'Messgeräte kennen und anschliessen', ziel: 'Du unterscheidest analog und digital, liest die Symbole, stellst das Multimeter ein und schliesst Spannungs- und Strommesser richtig an.' },
    { id: 'zange', title: 'Stromzange, Wandler, Leistungsmesser', ziel: 'Du sagst voraus, was eine Stromzange anzeigt, rechnest mit Windungen und Stromwandler und liest einen Leistungsmesser ab.', hilfreich: ['geraet'] },
    { id: 'genau', title: 'Genauigkeit und Messfehler', ziel: 'Du rechnest Fehlergrenzen für Zeiger- und Digitalgeräte, wählst den besten Bereich und erkennst die Ursache eines Messfehlers.', hilfreich: ['geraet'] },
    { id: 'kurve', title: 'Kurvenform und Effektivwert messen', ziel: 'Du liest Scheitelwert und Periode mit Messlinien ab und weisst, wann es ein True-RMS-Gerät braucht.', hilfreich: ['geraet'] },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN_PRUEFEN, ...AUFGABEN_GENAU],
};
