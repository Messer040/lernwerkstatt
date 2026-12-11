// Einträge für «Nachschlagen» zum Kapitel «Steuern, Regeln, Logik» (Paket P51). Eigene Worte, keine Buchtexte.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `lo-${id}`, thema, art, titel, text, kapitel: 'logik', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'Steuern und Regeln', T2 = 'Logik: Verknüpfungen', T3 = 'Selbsthaltung und Speicher';
const UE = (s: string) => `<span style="text-decoration:overline">${s}</span>`;

export const WISSEN: Wissen[] = [
  w('steuern-regeln', T1, 'merksatz', 'Steuern gegen Regeln', 'Steuern: Die Eingangsgrösse beeinflusst die Ausgangsgrösse, ohne Rückmeldung. Offener Wirkungsweg (Steuerkette). Eine Abweichung wird nicht korrigiert. Regeln: Die Regelgrösse x wird laufend gemessen, mit der Führungsgrösse w verglichen und angeglichen. Geschlossener Wirkungskreis (Regelkreis). Drei Vorgänge: messen, vergleichen, nachstellen.', `${FK('547, 549')}, ${TB('458')}`, { bild: 'lo-regelkreis' }),
  w('groessen', T1, 'begriff', 'Grössen im Regelkreis', 'w Führungsgrösse (Sollwert), x Regelgrösse (Istwert), y Stellgrösse (Ausgang des Reglers, z. B. Strom), z Störgrösse (wirkt von aussen, z. B. Wärmeverluste), e = w − x. Tabellenbuch: Regeldifferenz, Fachkunde: Regelabweichung. In der Steuerkette heisst x Steuergrösse, die Anlage Steuerstrecke statt Regelstrecke.', `${TB('458, 460')}, ${FK('549–551')}`, { formel: 'e = w − x', bild: 'lo-steuerkette' }),
  w('eva', T1, 'merksatz', 'EVA-Prinzip und Steuerungsarten', 'Eingabe (Signalgeber: Taster, Sensoren) → Verarbeitung (Steuerelemente: Relais, Zweidruck- und Wechselventil, SPS) → Ausgabe (Antriebselemente: Zylinder, Motoren). Nach der Signalverarbeitung: Verknüpfungssteuerung, zeitabhängige und prozessabhängige Ablaufsteuerung (sicherer, wartet auf Rückmeldung). Nach der Programmierung: verbindungsprogrammiert (Leitungen) oder speicherprogrammiert (SPS).', `${FK('547–548, 553–554')}`, { bild: 'lo-eva' }),
  w('signale', T1, 'begriff', 'Signalarten', 'Analog: stetig, jeder Wert möglich (Zeiger der Messuhr). Digital: endlich viele Stufen, Zählwerte, Impulse (Glasmassstab). Binär: nur 0 und 1 (Grenztaster). Ein Binärsignal ist die kleinste Information: 1 bit. Tastschalter geben ein kurzes Signal, Stellschalter rasten ein und geben ein Dauersignal.', `${FK('554–555')}`, { bild: 'lo-signal' }),
  w('regler', T1, 'merksatz', 'Reglerarten', 'Unstetig: Zweipunktregler (EIN/AUS, Bimetall), Schaltdifferenz = Ausschalt- minus Einschaltwert. Stetig: P schnell, aber bleibende Regeldifferenz. I langsamer, ohne bleibende Differenz. PI = P und I parallel. D wirkt nur bei Änderung, nie allein. PID: sehr schnell und ohne bleibende Differenz.', `${FK('550–551')}, ${TB('460–461')}`, { bild: 'lo-zweipunkt' }),
  w('grundfunktionen', T2, 'formel', 'UND, ODER, NICHT', `UND: A = E1*E2 (Rechenbuch: E1 ∧ E2 = A), Symbol &, Spalte A 0 0 0 1. ODER: A = E1 + E2 (E1 ∨ E2 = A), Symbol ≥1, Spalte 0 1 1 1. NICHT: A = ${UE('E')}, Symbol 1 mit Kreis, Spalte 1 0. Tabellenbuch zusätzlich: NAND A = ${UE('E1*E2')} (1 1 1 0), NOR A = ${UE('E1 + E2')} (1 0 0 0), XOR (0 1 1 0).`, `${TB('455')}, ${RB('107–109')}, ${FK('556–558')}`, { bild: 'lo-und' }),
  w('tabelle', T2, 'merksatz', 'Funktionstabelle', 'Auch Wertetabelle oder Wahrheitstabelle. n Eingänge → 2^n Zeilen. Tabellenbuch: E1 links, E2 wechselt am schnellsten (E1 E2 = 00, 01, 10, 11). Rechenbuch und Fachkunde schreiben die Spalten umgekehrt (E2 E1 bzw. E3 E2 E1), dann wechselt E1 am schnellsten. Kurzform: nur die Zeilen mit A = 1.', `${RB('108')}, ${FK('557')}, ${TB('455')}`, { formel: 'Zeilen = 2^n' }),
  w('schreibweise', T2, 'merksatz', 'Schreibweisen der Gleichung', 'Tabellenbuch: A = E1*E2 und A = E1 + E2, Ausgang links. Rechenbuch und Fachkunde: E1 ∧ E2 = A und E1 ∨ E2 = A, Ausgang rechts; auch E1*E2 oder E1E2 für UND. NICHT immer als Strich über dem Zeichen. Klammern zeigen, was zuerst verknüpft wird: A = (E1 ∨ E2) ∧ E3 heisst ODER vor UND.', `${TB('455')}, ${RB('108–109')}, ${FK('556')}`),
  w('technik', T2, 'merksatz', 'Logik elektrisch und pneumatisch', 'UND: Schliesser in Reihe, Zweidruckventil. ODER: Schliesser parallel, Wechselventil. NICHT: Öffner (Relais mit Öffnerkontakt), 3/2-Wegeventil in Durchgangs-Nullstellung. Zwei Öffner parallel = NAND, zwei Öffner in Reihe = NOR.', `${TB('455')}, ${FK('556–558')}, ${RB('107–109')}`, { bild: 'lo-kontakte' }),
  w('selbsthaltung', T3, 'formel', 'Selbsthaltung', `Ein kurzes EIN-Signal (E1) wird gespeichert: Der Schliesser –KF1 parallel zum EIN-Taster hält das Relais. AUS (E2) immer als Öffner (drahtbruchsicher). Löschdominant: A<sub>n+1</sub> = (A<sub>n</sub> ∨ E1) ∧ ${UE('E2')}, beide gedrückt → aus. Setzdominant: A<sub>n+1</sub> = E1 ∨ (${UE('E2')} ∧ A<sub>n</sub>), beide gedrückt → ein. Unterschied nur in den Zeilen 4 und 8 der Tabelle.`, `${RB('111–112')}`, { bild: 'lo-selbsthaltung' }),
  w('flipflop', T3, 'merksatz', 'Speicherglied SR und RS', 'Kasten mit S (Setzen), R (Rücksetzen) und Q. S = R = 0: Zustand bleibt. Tabellenbuch: SR = R dominant (z. B. Schrittmerker), RS = S dominant. Merkhilfe: der hintere Buchstabe gewinnt.', `${TB('452, 455')}`, { bild: 'lo-flipflop' }),
  w('verweis', T3, 'merksatz', 'Mehr zu Relais', 'Aufbau des Relais, Schliesser und Öffner, Anzug- und Haltestrom, Sparwiderstand: Elektrotechnik › Relais und Selbsthaltung.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'lo-regelkreis': () => B.regelkreis(),
  'lo-steuerkette': () => B.steuerkette(),
  'lo-eva': () => B.eva(),
  'lo-signal': () => B.signalBild('binaer'),
  'lo-zweipunkt': () => B.zweipunkt({ oben: 'oben', unten: 'unten' }),
  'lo-und': () => B.gatterBild('UND'),
  'lo-kontakte': () => B.kontaktplan('reihe'),
  'lo-selbsthaltung': () => B.selbsthaltung('loesch'),
  'lo-flipflop': () => B.flipflopBild('SR'),
};
