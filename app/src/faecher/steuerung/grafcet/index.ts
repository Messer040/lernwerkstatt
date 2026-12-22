// Kapitel «Grafcet und Ablaufsteuerung» (Paket P53, 12.12.2026). Drittes Kapitel im Fach Steuerungstechnik (4./5. Semester).
// Quellen: Tabellenbuch Metall S. 435, 440–445; Fachkunde Metall S. 570–576.
// Verwandt (nicht doppelt): UND/ODER/NICHT und Funktionstabelle in Steuerung › Logik; Zylinder, Wegeventile, Schaltplan in Steuerung › Pneumatik.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';

export const grafcet: Kapitel = {
  id: 'grafcet',
  title: 'Grafcet und Ablaufsteuerung',
  kurz: 'Schritte und Anfangsschritt, Transitionen mit Übergangsbedingungen, Regeln der Schrittentwicklung, Aktionen (kontinuierlich, gespeichert, verzögert, zeitbegrenzt), alternative und parallele Verzweigung, Weg-Schritt-Diagramm, systematischer Schaltplanentwurf',
  formeln: [
    { name: 'Schritt, Anfangsschritt', f: eq('□ Schritt n, ⧈ Anfangsschritt'), g: 'Quadrat mit Nummer oben in der Mitte. Anfangsschritt (Initialschritt) mit doppeltem Rahmen: beim Start aktiv. TB: Anfangsschritt 1, FK: 0' },
    { name: 'Transition', f: eq('(n) ┼ Bedingung'), g: 'Querstrich zwischen zwei Schritten. Links in Klammern der Name, rechts die Übergangsbedingung als Text oder Boole’scher Ausdruck' },
    { name: 'Bedingung TB / FK / Boole', f: `${eq('–SJ1*–BG1')} &nbsp; ${eq('–SJ1 · –BG1')} &nbsp; ${eq('–SJ1 ∧ –BG1')}`, g: 'UND: * (Tabellenbuch, DIN EN 60848), · (Fachkunde), ∧ (Boole). ODER: + bzw. ∨. NICHT: Überstrich. «1» unterstrichen = immer erfüllt' },
    { name: 'Zeit an der Transition', f: `${eq('4s/X8')} &nbsp; ${eq('2s/–BG4')}`, g: '4 s nachdem Schritt 8 aktiv wurde bzw. 2 s nachdem –BG4 = 1 wurde' },
    { name: 'Schrittvariable', f: eq('Xn = 1 ⇔ Schritt n aktiv'), g: 'X2 = 1 (TRUE), wenn Schritt 2 aktiv ist, sonst 0 (FALSE)' },
    { name: 'Regeln der Schrittentwicklung', f: eq('freigegeben + Bedingung erfüllt → schaltet'), g: 'Freigegeben: alle Schritte direkt davor aktiv. Schalten: Schritte davor werden inaktiv, Schritte danach aktiv. Schritte und Transitionen wechseln sich immer ab' },
    { name: 'Kontinuierlich wirkend', f: `${eq('–MM1')} &nbsp; ${eq('|–BG5')} &nbsp; ${eq('|4s/X9')} &nbsp; ${eq('|4s/X11 (Überstrich)')}`, g: 'Variable = 1, solange der Schritt aktiv ist; mit Bedingung, Verzögerung oder Zeitbegrenzung. «2s/–BG7/5s» = Ein- und Ausschaltverzögerung' },
    { name: 'Gespeichert wirkend', f: `${eq('↑ –MB1:=1')} &nbsp; ${eq('↓ –MB1:=1')} &nbsp; ${eq('C:=C+1')}`, g: 'Pfeil nach oben: bei Aktivierung, nach unten: bei Deaktivierung (nur SPS), Fähnchen: bei Ereignis. Der Wert bleibt, bis eine andere Aktion ihn überschreibt' },
    { name: 'Verzweigung', f: `${eq('— alternativ')} &nbsp; ${eq('═ parallel')}`, g: 'Alternativ (einfache Linie): jeder Zweig mit eigener Transition, nur einer läuft, Bedingungen schliessen sich aus. Parallel (Doppellinie): gemeinsame Transition, alle Zweige gleichzeitig' },
    { name: 'Kurzschreibweise', f: eq('–MM1+ –MM2+ –MM2– –MM1–'), g: '+ = ausfahren, – = einfahren (TB S. 435, FK S. 573). Gleichzeitig: in Klammern' },
    { name: 'Weg-Schritt-Diagramm', f: eq('Linie k → k+1 = Grafcet-Schritt k+1'), g: 'TB S. 435 «Funktionsdiagramm» (wird durch Grafcet ersetzt): 1 = ausgefahren, 0 = eingefahren. Schritt 1 im Grafcet = Grundstellung' },
    { name: 'Schritte zählen', f: eq('Schritte = Gruppen + 1'), g: 'Jede Bewegungsgruppe ein Schritt, dazu der Anfangsschritt. Geschlossene Kette: gleich viele Transitionen' },
  ],
  karten: [
    { id: 'grund', title: 'Grundbegriffe und Aufbau', ziel: 'Du erkennst Schritt, Anfangsschritt, Transition, Aktion und Wirkverbindung, trennst Struktur- und Wirkungsteil und unterscheidest Verknüpfungs- und Ablaufsteuerung.' },
    { id: 'trans', title: 'Transitionen und Schrittentwicklung', ziel: 'Du liest Übergangsbedingungen (*, +, Überstrich, Zeit, 1) und sagst voraus, welcher Schritt nach einem Ereignis aktiv ist.', hilfreich: ['grund'] },
    { id: 'akt', title: 'Aktionen', ziel: 'Du erkennst kontinuierlich und gespeichert wirkende Aktionen mit Bedingung, Verzögerung, Zeitbegrenzung und Ereignis und rechnest ihre Zeiten.', hilfreich: ['trans'] },
    { id: 'verzw', title: 'Alternative und parallele Verzweigung', ziel: 'Du unterscheidest die beiden Verzweigungen und verfolgst, welche Schritte gleichzeitig aktiv sind.', hilfreich: ['trans'] },
    { id: 'weg', title: 'Weg-Schritt-Diagramm', ziel: 'Du liest Bewegungsabläufe in Kurzschreibweise und im Weg-Schritt-Diagramm und übersetzt sie in einen Grafcet und zurück.', hilfreich: ['trans'] },
    { id: 'entwurf', title: 'Systematischer Schaltplanentwurf', ziel: 'Du entwirfst einen Ablauf Schritt für Schritt, ergänzt Bedingungen und Aktionen, findest Fehler und kennst die Signalüberschneidung.', hilfreich: ['weg', 'akt'] },
  ],
  erkl: {
    lesen: [
      'Ein Grafcet liest man von oben nach unten: Schritt, Transition, Schritt … Am Schluss führt die Linie links mit Pfeil nach oben zurück zum Anfangsschritt.',
      'Links steht der Strukturteil (Schritte, Transitionen), rechts der Wirkungsteil (Aktionen in Rechtecken).',
      '<span class="cV">Orange</span> markiert aktive Schritte und Zeiten, <span class="cL">blau</span> die Wege der Zylinder im Weg-Schritt-Diagramm.',
    ],
    alltag: 'Eine Waschmaschine ist eine Ablaufsteuerung: Wasser einlassen, heizen, waschen, abpumpen, schleudern. Jeder Schritt wartet auf eine Bedingung (voll, warm, Zeit abgelaufen).',
    falle: 'Meldungen, deren Transition nicht freigegeben ist, bewirken nichts. Kontinuierliche und gespeicherte Aktionen verwechseln. Im Weg-Schritt-Diagramm ist das erste Feld der Grafcet-Schritt 2.',
    test: 'Immer zuerst den aktiven Schritt suchen, dann nur die Transition darunter prüfen: freigegeben UND Bedingung erfüllt → nächster Schritt.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
