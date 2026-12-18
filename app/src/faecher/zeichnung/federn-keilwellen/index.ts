import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

// Kapitel «Federn und Keilwellen darstellen» nach Tabellenbuch S. 126 (Heilige Bibliothek, Buchtreue). Neu 04.12.2026.
// Karteikarten (Prüfungsfragen) in zeichnung/karteikarten.ts.
export const federnKeilwellen: Kapitel = {
  id: 'federn-keilwellen',
  title: 'Federn und Keilwellen darstellen',
  kurz: 'Federn in Ansicht, Schnitt und Sinnbild, Tellerfederpakete, Keilwellen und Kerbverzahnungen mit Symbol (S. 126)',
  formeln: [
    { name: 'Federn darstellen', f: 'Ansicht · Schnitt · Sinnbild', g: 'Sinnbild der Schraubenfeder: Zickzack. Druckfeder: Hinweis ⌀ = runder Draht, □ = quadratischer Draht' },
    { name: 'Federarten (S. 126)', f: 'Druckfeder · Zugfeder (Ösen) · Drehfeder (Schenkel) · Tellerfeder', g: 'alle «Zylindrische Schrauben-…feder», ausser Tellerfeder' },
    { name: 'Tellerfederpaket', f: 'gleichsinnig: Kraft × n · wechselsinnig: Weg × i', g: 'gleichsinnig = ineinander (parallel), wechselsinnig = > < > < (in Reihe)' },
    { name: 'Profilsymbol', f: '⎍ gerade Flanken · Trapez: Evolventenflanken oder Kerbverzahnung', g: 'Symbol an einer Hinweislinie, dahinter die Bezeichnung' },
    { name: 'Linien Keil-/Zahnwelle', f: 'Aussen-Ø breit · Fusskreis schmal · Teilkreis Strichpunkt (nur Zahnwelle)', g: 'Teilschnitt: Schraffur bis zum Fusskreis' },
    { name: 'Keilwelle ISO 14', f: 'N × d Toleranz × D', g: 'z. B. 6 × 26 f7 × 30: 6 Keile, Innen-Ø 26 f7, Aussen-Ø 30. Keilhöhe (D − d) : 2' },
  ],
  karten: [
    { id: 'federn', title: 'Federn darstellen', ziel: 'Du liest und zeichnest Federn in Ansicht, Schnitt und Sinnbild wie im Tabellenbuch.' },
    { id: 'keilwellen', title: 'Keilwellen und Kerbverzahnungen', ziel: 'Du erkennst das Profil am Symbol und an den Linien und liest die Bezeichnung.' },
  ],
  erkl: ERKL['federnKeilwellen'],
  aufgaben: AUFGABEN,
};
