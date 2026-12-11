// Karteikarten Steuerungstechnik als Prüfungsfragen (Paket P51, 11.12.2026).
// Vorderseite = Frage (verrät das Wort nicht), Antwort = Fachwort. Eigene Worte, keine Buchtexte.
// Schlüssel = Kapitel-ID. Spätere Kapitel (pneumatik, grafcet) ergänzen hier ihren Schlüssel.
import type { Begriff } from '../../core/types';
import * as L from './logik/bilder';

type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_STEUERUNG: Record<string, Begriff[]> = {
  logik: [
    q('Wie heisst der Vorgang mit offenem Wirkungsweg, bei dem eine Abweichung nicht korrigiert wird?', 'Steuern',
      'Die Ausgangsgrösse wirkt nicht auf die Eingangsgrösse zurück. Darstellung als Steuerkette.', { bild: () => L.steuerkette() }),
    q('Wie heisst der Vorgang, bei dem der Istwert laufend gemessen, mit dem Sollwert verglichen und angeglichen wird?', 'Regeln',
      'Geschlossener Wirkungskreis: messen, vergleichen, nachstellen.', { bild: () => L.regelkreis() }),
    q('Wie heisst die vorgegebene Grösse w im Regelkreis (der Sollwert)?', 'Führungsgrösse',
      'Zeichen w. Beispiel: eingestellte Soll-Temperatur des Härteofens.'),
    q('Wie heisst die gemessene und zurückgeführte Grösse x im Regelkreis?', 'Regelgrösse',
      'Zeichen x, der Istwert. In der Steuerkette heisst x Steuergrösse.', { falle: 'Nicht mit der Stellgrösse y verwechseln.' }),
    q('Wie heisst die Grösse y, die der Regler über das Stellglied auf die Strecke gibt?', 'Stellgrösse',
      'Zeichen y. Beispiel: Strom in der Heizwicklung, Stellung eines Ventils.'),
    q('Wie heisst die Grösse z, die von aussen ungewollt auf die Strecke wirkt?', 'Störgrösse',
      'Zeichen z. Beispiel: Wärmeverluste, schwankende Schnittkraft, Gegenwind.'),
    q('Wie heisst e = w − x im Tabellenbuch?', 'Regeldifferenz',
      'Sollwert minus Istwert. Die Fachkunde nennt sie Regelabweichung.', { merk: 'e = w − x' }),
    q('Wie heisst ein Signal, das sich stetig ändert und jeden Wert annehmen kann?', 'analoges Signal',
      'Beispiel: Zeiger einer Messuhr. Bild der Fachkunde: Kugel.', { bild: () => L.signalBild('analog') }),
    q('Wie heisst ein Signal aus endlich vielen gestuften Werten, z. B. Impulse eines Glasmassstabs?', 'digitales Signal',
      'Alle Zählvorgänge ergeben gestufte (diskrete) Werte. Bild: Würfel.', { bild: () => L.signalBild('digital') }),
    q('Wie heisst ein Signal mit nur zwei Zuständen, 0 und 1?', 'binäres Signal',
      'Beispiel: Grenztaster betätigt oder nicht. Kleinste Information: 1 bit. Bild: Münze.', { bild: () => L.signalBild('binaer') }),
    q('Wie heisst die Verknüpfung, bei der A = 1 nur ist, wenn alle Eingänge 1 sind?', 'UND-Verknüpfung',
      'Symbol &. A = E1*E2 bzw. E1 ∧ E2 = A. Elektrisch: Schliesser in Reihe, pneumatisch: Zweidruckventil.', { bild: () => L.gatterBild('UND') }),
    q('Wie heisst die Verknüpfung, bei der schon ein Eingang mit 1 genügt?', 'ODER-Verknüpfung',
      'Symbol ≥1. A = E1 + E2 bzw. E1 ∨ E2 = A. Elektrisch: Schliesser parallel, pneumatisch: Wechselventil.', { bild: () => L.gatterBild('ODER') }),
    q('Wie heisst die Verknüpfung, die ein Signal umkehrt (Negation)?', 'NICHT-Verknüpfung',
      'Symbol 1 mit Kreis am Ausgang, Strich über dem Zeichen. Elektrisch: Öffner.', { bild: () => L.gatterBild('NICHT') }),
    q('Welches pneumatische Ventil gibt nur Druck weiter, wenn an beiden Eingängen Druck ansteht?', 'Zweidruckventil',
      'Pneumatische UND-Verknüpfung.', { falle: 'Das Wechselventil ist die ODER-Verknüpfung.' }),
    q('Welche Tabelle zeigt für alle Kombinationen der Eingänge den Wert des Ausgangs?', 'Funktionstabelle',
      'Auch Werte- oder Wahrheitstabelle. n Eingänge → 2^n Zeilen.', { merk: '3 Eingänge → 8 Zeilen, 4 → 16.' }),
    q('Wie heisst die Darstellung einer Verknüpfung mit genormten Symbolen, gelesen von links nach rechts?', 'Logikplan',
      'Auch Funktionsplan. In der SPS-Technik: Funktionsbaustein-Sprache FBS (FUP).', { bild: () => L.logikplan({ g1: 'ODER', a: { n: 'E1' }, b: { n: 'E2' }, g2: 'UND', c: { n: 'E3' } }) }),
    q('Wie heisst die Schaltung, bei der ein Relais sich nach einem kurzen EIN-Signal über einen eigenen Schliesser hält?', 'Selbsthaltung',
      'Speichert ein kurzes Signal. Gelöscht wird über einen Öffner (AUS).', { bild: () => L.selbsthaltung('loesch') }),
    q('Wie heisst eine Selbsthaltung, bei der AUS gewinnt, wenn EIN und AUS gleichzeitig gedrückt sind?', 'löschdominant',
      'Rücksetzen vorrangig. AUS liegt in Reihe zu allen Setzpfaden (UND mit negiertem E2).', { merk: 'Bei Maschinen üblich: Man kann immer anhalten.' }),
    q('Wie heisst eine Selbsthaltung, bei der EIN gewinnt, wenn EIN und AUS gleichzeitig gedrückt sind?', 'setzdominant',
      'Setzen vorrangig. EIN hat einen eigenen Pfad am AUS-Taster vorbei (ODER mit E1).'),
    q('Wie heisst ein Schalter, der nur während der Betätigung ein Signal gibt?', 'Tastschalter',
      'Gegenteil: Stellschalter rasten ein und geben ein Dauersignal.'),
    q('Wie heisst eine Ablaufsteuerung, bei der jeder Schritt erst nach der Rückmeldung des vorigen beginnt?', 'prozessabhängige Ablaufsteuerung',
      'Sicherer als zeitabhängig. Folgen die Schritte den Wegen eines Tisches: Wegplansteuerung.'),
    q('Wie heisst ein unstetiger Regler mit nur den Stellungen EIN und AUS?', 'Zweipunktregler',
      'Beispiel: Bimetall in der Ofenheizung. Unterschied der Schaltpunkte = Schaltdifferenz.', { bild: () => L.zweipunkt({ oben: 'oben', unten: 'unten' }) }),
  ],
};
