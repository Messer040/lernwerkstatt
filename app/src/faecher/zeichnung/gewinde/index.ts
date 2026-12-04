import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_S121 } from './aufgaben-s121';

export const gewinde: Kapitel = {
  id: 'gewinde',
  title: 'Gewinde und Schrauben darstellen',
  kurz: 'Aussen- und Innengewinde, Seitenansicht, Freistiche, Baugruppen, Kernloch und Gewindetiefe, Schraubenverbindungen (S. 121)',
  formeln: [
    { name: 'Aussengewinde', f: 'Aussen-Ø breit · Kern-Ø schmal', g: 'Ende der nutzbaren Gewindelänge: breite Linie. Gilt für alle Gewindearten' },
    { name: 'Innengewinde im Schnitt', f: 'Kern-Ø breit · Aussen-Ø schmal', g: 'nutzbare Gewindetiefe breit; Schraffur bis zur breiten Linie' },
    { name: 'Seitenansicht', f: 'schmale Linie als ¾-Kreis', g: 'Fase wird nicht gezeichnet. Aussen: Kern = ¾-Kreis. Innen: Aussen-Ø = ¾-Kreis' },
    { name: 'Verdecktes Gewinde', f: 'alles schmale Strichlinie', g: '' },
    { name: 'Bemassen', f: 'M10 · b · t₁', g: 'Gewindeart mit Aussen-Ø, nutzbare Gewindelänge/-tiefe b, beim Grundloch die Bohrlochtiefe t₁' },
    { name: 'Kernloch', f: 'Kernloch-Ø ≈ d − P', g: 'P = Steigung, z. B. M10: P = 1,5 → 8,5 mm' },
    { name: 'Bohrlochtiefe', f: 't₁ = b + e', g: 'e = Gewindeauslauf (Tabelle); Bohrspitze nicht mitgemessen' },
    { name: 'Nutzbare Gewindetiefe (Richtwerte)', f: 'hochfester Stahl ≥ 0,8 · d · normaler Stahl ≥ 1,2 · d · Bunt- und Leichtmetalle ≥ 1,6 · d', g: 'hängt ab von Platz, Schraubenlänge und Festigkeit von Bauteil- und Schraubenwerkstoff; b wählt der Konstrukteur, gern etwas tiefer' },
    { name: 'Schraubenlänge', f: 'l ≥ s + Einschraubtiefe', g: 's = Dicke der aufgeschraubten Platte; Normlänge wählen, b ≥ l − s' },
    { name: 'Gewindeauslauf e (Grundloch)', f: 'M10: e₁ = 7,3 · e₂ = 4,6 · e₃ = 11,6 mm', g: 'e₁ Regel, e₂ kurz, e₃ lang; Werte aus der Tabelle, hängen von Steigung, Platz und Bearbeitungsverfahren ab' },
    { name: 'Freistich vereinfacht', f: '⌀d<sub>g</sub> Toleranz × Breite × R', g: 'aussen z. B. ⌀13 h13×4,5×R1 (M16), innen z. B. ⌀16,5 H13×8×R1 (M16); ausführlich als Einzelheit X (2:1)' },
    { name: 'Schraube vereinfacht (S. 121)', f: 'h₁ ≈ 0,7 · d · h₂ ≈ 0,8 · d · h₃ ≈ 0,2 · d · e ≈ 2 · d · s ≈ 0,87 · e', g: 'h₁ Schraubenkopfhöhe, h₂ Mutternhöhe, h₃ Scheibenhöhe, e Eckenmass, s Schlüsselweite, d Gewinde-Nenn-ø. Nur Zeichenwerte' },
    { name: 'Gewindefreistich (S. 121)', f: 'DIN 76-A aussen · DIN 76-D innen', g: 'bildlich (Einstich gezeichnet) oder sinnbildlich (nur Hinweis). Gewindeauslauf e₁ nach DIN 76-1, im Regelfall nicht gezeichnet' },
    { name: 'Gewinde in der Baugruppe', f: 'Aussengewinde verdeckt Innengewinde', g: 'Schrauben, Muttern, Scheiben längs nicht schneiden; Trennfuge als Kante bis zur Schraube; Gewindeanfasung weglassen' },
  ],
  karten: [
    { id: 'aussen', title: 'Aussengewinde', ziel: 'Du zeichnest Aussen- und Kerndurchmesser und die nutzbare Länge mit der richtigen Linie.' },
    { id: 'innen', title: 'Innengewinde', ziel: 'Du zeichnest das Grundloch im Schnitt und verdeckt richtig und kennst die Herstellung.', hilfreich: ['aussen'] },
    { id: 'ansicht', title: 'Seitenansicht', ziel: 'Du erkennst die richtige Seitenansicht mit dem ¾-Kreis.', hilfreich: ['aussen', 'innen'] },
    { id: 'freistich', title: 'Gewindefreistiche', ziel: 'Du liest die Bemassung von Freistichen an Aussen- und Innengewinden.', hilfreich: ['aussen', 'innen'] },
    { id: 'baugruppe', title: 'Gewinde in Baugruppen', ziel: 'Du zeichnest eine eingeschraubte Schraube richtig und findest Fehler.', hilfreich: ['innen'] },
    { id: 'schrauben', title: 'Schraubenverbindungen (S. 121)', ziel: 'Du zeichnest Schraube und Mutter vereinfacht mit den Formeln aus dem Tabellenbuch und erkennst die Verbindungsarten.', hilfreich: ['baugruppe'] },
    { id: 'bemassen', title: 'Bemassen und berechnen', ziel: 'Du bemasst Gewinde und rechnest Kernloch, Gewindetiefe und Bohrlochtiefe.', hilfreich: ['innen'] },
  ],
  begriffe: [
    { wort: 'Nenndurchmesser d', erkl: 'Gewinde-Aussendurchmesser, steht in der Bezeichnung: M10 = 10 mm.' },
    { wort: 'Kerndurchmesser', erkl: 'Durchmesser am Grund der Gewindegänge (aussen) bzw. Kernloch (innen).' },
    { wort: 'Steigung P', erkl: 'Weg, den sich die Schraube bei einer Umdrehung bewegt. Regelgewinde M10: 1,5 mm.' },
    { wort: 'Nutzbare Gewindelänge', erkl: 'Teil des Gewindes, der voll trägt. Endet mit einer breiten Linie.' },
    { wort: 'Gewindeauslauf', erkl: 'Unvollständige Gänge am Ende, wo das Werkzeug ausläuft (e1, e2, e3 in der Tabelle).' },
    { wort: 'Grundloch', erkl: 'Bohrung, die nicht durchgeht. Hat am Ende die Bohrspitze (118°, gezeichnet 120°).' },
    { wort: 'Eckenmass e', erkl: 'Mass über die Ecken des Sechskants. Zeichenwert e ≈ 2 · d.' },
    { wort: 'Schlüsselweite s', erkl: 'Mass über die Flächen des Sechskants. Zeichenwert s ≈ 0,87 · e.' },
    { wort: 'Befestigungs- und Bewegungsgewinde', erkl: 'Befestigung: Schrauben, Muttern. Bewegung: z. B. Spindeln an Maschinen.' },
  ],
  erkl: ERKL['gewinde'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_S121],
};
