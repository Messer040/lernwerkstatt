// Kapitel «Steuern, Regeln, Logik» (Paket P51, 11.12.2026). Erstes Kapitel im Fach Steuerungstechnik (4. Semester).
// Quellen: Fachkunde Metall S. 547–558, Rechenbuch Metall S. 107–113, Tabellenbuch Metall S. 451–461.
// Unterlagen der Schule noch unbekannt (Elias 11.12.): vorerst nach Fachkunde Kap. 9, später mit dem Schulskript abgleichen.
// Verwandt (nicht doppelt): Relais, Anzug-/Haltestrom und Sparwiderstand in Elektrotechnik › Relais und Selbsthaltung.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { quer } from './logik';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';

const E2q = quer('E2');

export const logik: Kapitel = {
  id: 'logik',
  title: 'Steuern, Regeln, Logik',
  kurz: 'Steuern gegen Regeln, Signalarten, UND, ODER, NICHT, NAND, NOR, Funktionstabelle und Funktionsgleichung, Selbsthaltung setz- und löschdominant, Regelkreis w, x, y, z, e',
  formeln: [
    { name: 'UND (AND)', f: `${eq('A = E1*E2')} &nbsp; ${eq('E1 ∧ E2 = A')}`, g: 'Symbol &. A = 1 nur, wenn alle Eingänge 1 sind. Elektrisch: Schliesser in Reihe. Pneumatisch: Zweidruckventil' },
    { name: 'ODER (OR)', f: `${eq('A = E1 + E2')} &nbsp; ${eq('E1 ∨ E2 = A')}`, g: 'Symbol ≥1. A = 1, sobald ein Eingang 1 ist. Elektrisch: Schliesser parallel. Pneumatisch: Wechselventil' },
    { name: 'NICHT (NOT)', f: eq(`A = ${quer('E')}`), g: 'Symbol 1 mit Kreis am Ausgang. Kehrt um. Elektrisch: Öffner. Pneumatisch: 3/2-Wegeventil, in Ruhe offen' },
    { name: 'UND-NICHT (NAND), ODER-NICHT (NOR)', f: `${eq(`A = ${quer('E1*E2')}`)} &nbsp; ${eq(`A = ${quer('E1 + E2')}`)}`, g: 'Symbol & bzw. ≥1 mit Kreis am Ausgang (Tabellenbuch)' },
    { name: 'Exklusiv-ODER (XOR)', f: eq(`A = (E1*${E2q}) + (${quer('E1')}*E2)`), g: 'Symbol =1. A = 1, wenn die Eingänge verschieden sind' },
    { name: 'Anzahl Kombinationen', f: eq('Zeilen = 2^n'), g: 'n = Anzahl Eingänge. 2 Eingänge: 4, 3: 8, 4: 16 Zeilen' },
    { name: 'Selbsthaltung löschdominant', f: eq(`A<sub>n+1</sub> = (A<sub>n</sub> ∨ E1) ∧ ${E2q}`), g: 'E1 = EIN, E2 = AUS (Öffner). Beide gedrückt: A = 0. Rücksetzen vorrangig' },
    { name: 'Selbsthaltung setzdominant', f: eq(`A<sub>n+1</sub> = E1 ∨ (${E2q} ∧ A<sub>n</sub>)`), g: 'Beide gedrückt: A = 1. Setzen vorrangig. Tabellenbuch: Flipflop SR = R dominant, RS = S dominant' },
    { name: 'Regeldifferenz', f: eq('e = w − x'), g: 'w Führungsgrösse (Soll), x Regelgrösse (Ist), y Stellgrösse, z Störgrösse. Tabellenbuch: Regeldifferenz, Fachkunde: Regelabweichung' },
  ],
  karten: [
    { id: 'steuern', title: 'Steuern und Regeln, Steuerungsarten', ziel: 'Du unterscheidest Steuerkette und Regelkreis, kennst das EVA-Prinzip und die Steuerungsarten.' },
    { id: 'signale', title: 'Signalarten und Signalgeber', ziel: 'Du erkennst analoge, digitale und binäre Signale, Taster und Stellschalter und rechnest die Anzahl Kombinationen.' },
    { id: 'grund', title: 'Grundfunktionen UND, ODER, NICHT', ziel: 'Du erkennst die Logiksymbole, kennst ihre Funktionstabelle und Gleichung und weisst, wie man sie elektrisch und pneumatisch baut.', hilfreich: ['signale'] },
    { id: 'verkn', title: 'Verknüpfungen: Tabelle und Gleichung', ziel: 'Du liest Logikpläne, stellst Funktionstabelle und Funktionsgleichung auf und übersetzt Aufträge in Logik.', hilfreich: ['grund'] },
    { id: 'speicher', title: 'Selbsthaltung und Speicher', ziel: 'Du unterscheidest setz- und löschdominante Selbsthaltung im Stromlaufplan, Funktionsplan und in der Tabelle.', hilfreich: ['grund'] },
    { id: 'regeln', title: 'Regelkreis und Reglerarten', ziel: 'Du benennst w, x, y, z und e am Blockbild und am Beispiel, rechnest e = w − x und kennst die Reglerarten.', hilfreich: ['steuern'] },
  ],
  erkl: {
    lesen: [
      'Logikpläne liest man von links (Eingänge E) nach rechts (Ausgang A).',
      'Im Kasten steht die Funktion: & = UND, ≥1 = ODER, 1 = NICHT, =1 = XOR. Ein kleiner Kreis kehrt das Signal um.',
      '<span class="cV">Orange</span> sind Signalwerte und die gesuchte Stelle. Im Regelkreis stört die <span class="cF">Störgrösse z</span> von oben.',
    ],
    alltag: 'Eine Kaffeemaschine startet nur, wenn Wasser drin ist UND du die Taste drückst. Eine Hausglocke läutet, wenn vorne ODER hinten jemand drückt.',
    falle: 'UND und ODER verwechseln, den Kreis (Negation) übersehen, die Klammer vergessen (ODER vor UND), Zeilen der Tabelle nicht in der richtigen Reihenfolge.',
    test: 'Zuerst die Funktionstabelle mit 2^n Zeilen aufschreiben, dann Zeile für Zeile rechnen. Gleichung immer an einer Zeile kontrollieren.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
