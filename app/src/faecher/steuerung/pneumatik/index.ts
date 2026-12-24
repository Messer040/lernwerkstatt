// Kapitel «Pneumatik» (Paket P52, 12.12.2026). Zweites Kapitel im Fach Steuerungstechnik (4. Semester).
// Quellen: Fachkunde Metall S. 559–578, Tabellenbuch Metall S. 428–439, Normen-Auszug S. 382–393, Rechenbuch Metall S. 95–100.
// Verwandt (nicht doppelt): Druck, Überdruck, Hydraulik, Gasgesetz in Physik › Druck und Hydraulik; Logik (UND, ODER, NICHT) in Steuerung › Logik;
// Zylinder im Schnitt mit Dichtungen in Maschinenelemente › Dichtungen. Grafcet folgt im Kapitel «Grafcet und Ablaufsteuerung» (P53).
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';

export const pneumatik: Kapitel = {
  id: 'pneumatik',
  title: 'Pneumatik',
  kurz: 'Drucklufterzeugung und Wartungseinheit, einfach- und doppeltwirkende Zylinder, Wegeventile 3/2 und 5/2, Anschlüsse und Betätigung, Wechsel- und Zweidruckventil, Schaltplan lesen, Kolbenkraft und Luftverbrauch',
  formeln: [
    { name: 'Wirksame Kolbenkraft', f: `${eq('F = p_e · A · η')}`, g: 'Rechenbuch und Tabellenbuch. p_e in N/cm² (1 bar = 10 N/cm²), A in cm², η Wirkungsgrad (TB S. 436: 0,88). Fachkunde: F = F_th · η mit F_th = p_e · A' },
    { name: 'Kolbenfläche Ausfahren', f: eq('A = π · D² : 4'), g: 'RB: D Kolbendurchmesser. TB S. 437: d_1 Kolbendurchmesser, A_1' },
    { name: 'Ringfläche Einfahren', f: eq('A = π · (D² − d²) : 4'), g: 'd Kolbenstange (TB: d_2, A_2). Rückzugkraft immer kleiner als die Druckkraft' },
    { name: 'Luftverbrauch einfachwirkend', f: eq('Q = A · s · n · (p_e + p_amb) : p_amb'), g: 'Q in l/min angesaugte Luft, A in cm², s Hub in cm, n Hubzahl in 1/min, p_amb ≈ 1 bar. cm³ : 1000 = l' },
    { name: 'Luftverbrauch doppeltwirkend', f: eq('Q ≈ 2 · A · s · n · (p_e + p_amb) : p_amb'), g: 'Fläche der Kolbenstange vernachlässigt. Toträume: bis 25 % mehr (TB S. 436)' },
    { name: 'Luftverbrauch mit q', f: `${eq('Q = q · s · n')} &nbsp; ${eq('Q ≈ 2 · q · s · n')}`, g: 'q spezifischer Luftverbrauch in l je cm Hub aus Tabelle (RB S. 99) oder Diagramm (TB S. 436)' },
    { name: 'Überdruck', f: eq('p_e = p_abs − p_amb'), g: 'Manometer zeigen p_e. Mehr dazu: Physik › Druck und Hydraulik' },
    { name: 'Ventilbezeichnung', f: eq('n/m-Wegeventil'), g: 'n Anschlüsse, m Schaltstellungen (Rechtecke). 1 Druck, 2/4 Arbeit, 3/5 Entlüftung, 12/14 Steuer; Hydraulik P, A/B, R/S/T, X/Y' },
    { name: 'Steueranschluss', f: `${eq('12: 1 → 2')} &nbsp; ${eq('14: 1 → 4')}`, g: 'Signal am Steueranschluss verbindet 1 mit der zweiten Ziffer (TB S. 429)' },
  ],
  karten: [
    { id: 'bau', title: 'Baugruppen und Druckluftaufbereitung', ziel: 'Du kennst die drei Baugruppen, die Teile der Wartungseinheit, die Regeln für das Druckluftnetz und die Vor- und Nachteile der Pneumatik.' },
    { id: 'zyl', title: 'Zylinder und Druckluftmotoren', ziel: 'Du unterscheidest einfach- und doppeltwirkende Zylinder, erkennst ihre Schaltzeichen und erklärst die Endlagendämpfung.', hilfreich: ['bau'] },
    { id: 'wege', title: 'Wegeventile: Bezeichnung, Anschlüsse, Betätigung', ziel: 'Du liest n/m, die Ruhestellung, die Anschlusszahlen 1 bis 14 und die Betätigungsart am Schaltzeichen.', hilfreich: ['zyl'] },
    { id: 'sperr', title: 'Sperr-, Strom-, Druck- und Zeitventile', ziel: 'Du erkennst Wechsel-, Zweidruck-, Rückschlag-, Drossel- und Druckventile und weisst, wozu man sie einsetzt.', hilfreich: ['wege'] },
    { id: 'plan', title: 'Schaltplan lesen', ziel: 'Du kennst die Kennzeichnung –MM1, –QM1, –SJ1 und die Funktionsebenen und sagst voraus, was der Zylinder macht.', hilfreich: ['wege', 'sperr'] },
    { id: 'kraft', title: 'Kolbenkraft und Luftverbrauch', ziel: 'Du rechnest F = p_e · A · η beim Aus- und Einfahren, wählst Normzylinder und berechnest den Luftverbrauch.', hilfreich: ['zyl'] },
  ],
  erkl: {
    lesen: [
      'Schaltpläne liest man von unten nach oben: Versorgung, Signalglieder, Steuerglied, Stellglied, Antrieb.',
      'Volllinie = Arbeitsleitung, gestrichelt = Steuerleitung. Jedes Rechteck eines Wegeventils ist eine Schaltstellung, die Anschlüsse sitzen an der Ruhestellung.',
      '<span class="cV">Orange</span> zeigt im Lösungsbild die Leitungen unter Druck. <span class="cF">Magenta</span> sind Kräfte, <span class="cL">blau</span> Längen.',
    ],
    alltag: 'Die Türen im Bus öffnen und schliessen mit Druckluftzylindern. Der Druckluftschrauber in der Garage hat ein 3/2-Ventil im Griff.',
    falle: 'Beim Einfahren die Ringfläche vergessen, bar nicht in N/cm² umrechnen, beim Luftverbrauch nur p_e statt p_e + p_amb nehmen, Wechsel- und Zweidruckventil verwechseln.',
    test: 'Zuerst die Ruhestellung lesen, dann Schritt für Schritt: Welches Ventil wird betätigt, wohin geht die Luft, welche Seite des Kolbens bekommt Druck?',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
