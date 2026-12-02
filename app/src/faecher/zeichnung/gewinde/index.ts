import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const gewinde: Kapitel = {
  id: 'gewinde',
  title: 'Gewinde darstellen',
  kurz: 'Aussen- und Innengewinde zeichnen, Seitenansicht, bemassen, Kernloch und Bohrlochtiefe',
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
  ],
  karten: [
    { id: 'aussen', title: 'Aussengewinde', ziel: 'Du zeichnest Aussen- und Kerndurchmesser und die nutzbare Länge mit der richtigen Linie.' },
    { id: 'innen', title: 'Innengewinde', ziel: 'Du zeichnest das Grundloch im Schnitt und verdeckt richtig und kennst die Herstellung.', hilfreich: ['aussen'] },
    { id: 'ansicht', title: 'Seitenansicht', ziel: 'Du erkennst die richtige Seitenansicht mit dem ¾-Kreis.', hilfreich: ['aussen', 'innen'] },
    { id: 'bemassen', title: 'Bemassen und berechnen', ziel: 'Du bemasst Gewinde und rechnest Kernloch, Gewindetiefe und Bohrlochtiefe.', hilfreich: ['innen'] },
  ],
  begriffe: [
    { wort: 'Nenndurchmesser d', erkl: 'Gewinde-Aussendurchmesser, steht in der Bezeichnung: M10 = 10 mm.' },
    { wort: 'Kerndurchmesser', erkl: 'Durchmesser am Grund der Gewindegänge (aussen) bzw. Kernloch (innen).' },
    { wort: 'Steigung P', erkl: 'Weg, den sich die Schraube bei einer Umdrehung bewegt. Regelgewinde M10: 1,5 mm.' },
    { wort: 'Nutzbare Gewindelänge', erkl: 'Teil des Gewindes, der voll trägt. Endet mit einer breiten Linie.' },
    { wort: 'Gewindeauslauf', erkl: 'Unvollständige Gänge am Ende, wo das Werkzeug ausläuft (e1, e2, e3 in der Tabelle).' },
    { wort: 'Grundloch', erkl: 'Bohrung, die nicht durchgeht. Hat am Ende die Bohrspitze (118°, gezeichnet 120°).' },
    { wort: 'Befestigungs- und Bewegungsgewinde', erkl: 'Befestigung: Schrauben, Muttern. Bewegung: z. B. Spindeln an Maschinen.' },
  ],
  erkl: ERKL['gewinde'],
  aufgaben: AUFGABEN,
};
