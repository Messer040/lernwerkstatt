import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_S121 } from './aufgaben-s121';
import { AUFGABEN_NA } from './aufgaben-na';
import { AUFGABEN_MW } from './aufgaben-mw';
import { AUFGABEN_SCHULE } from './aufgaben-schule';
import { AUFGABEN_REST } from './aufgaben-rest';
import { ABWECHSLUNG } from './abwechslung';

export const gewinde: Kapitel = {
  id: 'gewinde',
  title: 'Gewinde und Schrauben darstellen',
  kurz: 'Gewindearten und -masse (Machine World 2.1), Aussen- und Innengewinde, Seitenansicht, Freistiche, Baugruppen, Kernloch und Gewindetiefe, Schraubenverbindungen (TB S. 121), Normen-Auszug S. 82–84, Bezeichnung und Tabellen',
  formeln: [
    { name: 'Steigungswinkel (MW S. 11)', f: 'tan α = P : (π · d₂)', g: 'Abgewickelte Schraubenlinie = schiefe Ebene. MW und FK: α, TB S. 231: φ. M16: α = 2,48°' },
    { name: 'Gewindemasse (TB S. 214)', f: 'd₂ = d − 0,6495 · P · d₃ = d − 1,2269 · P · h₃ = 0,6134 · P', g: 'Innengewinde: D₁ = d − 1,0825 · P, H₁ = 0,5413 · P. Passgrössen: Flanken-⌀, Steigung, Flankenwinkel' },
    { name: 'Gangzahl (TB S. 212, NA S. 236)', f: 'n = Ph : P', g: 'Ph Steigung, P Teilung. NA: Tr48×16 (P8) = zweigängig. TB schreibt M 16 x Ph 3 P 1,5' },
    { name: 'Flankenwinkel', f: 'M 60° · G/R/Rp 55° · Tr 30° · S 3° + 30° = 33° · Rd 30°', g: 'Befestigung: M (Regel, Fein), Rohrgewinde. Bewegung: Tr, S (einseitig hohe Kraft), Rd (rauer Betrieb)' },
    { name: 'Aussengewinde', f: 'Aussen-Ø breit · Kern-Ø schmal', g: 'Ende der nutzbaren Gewindelänge: breite Linie. Gilt für alle Gewindearten' },
    { name: 'Innengewinde im Schnitt', f: 'Kern-Ø breit · Aussen-Ø schmal', g: 'nutzbare Gewindetiefe breit; Schraffur bis zur breiten Linie' },
    { name: 'Seitenansicht', f: 'schmale Linie als ¾-Kreis', g: 'Fase wird nicht gezeichnet. Aussen: Kern = ¾-Kreis. Innen: Aussen-Ø = ¾-Kreis' },
    { name: 'Schraffur (NA S. 82)', f: 'aussen bis Aussen-Ø · innen bis Kern-Ø', g: 'die Schraffur endet immer an der breiten Linie' },
    { name: 'Linienabstand (NA S. 82)', f: 'a ≈ d/10 · a ≥ 2 × breite Linie · a ≥ 0,7 mm', g: 'Abstand zwischen breiter und schmaler Linie ≈ Gewindetiefe; der grössere Mindestwert gilt' },
    { name: 'Verdecktes Gewinde', f: 'alles schmale Strichlinie', g: 'Aussen- und Kern-Ø gleiche Strichlinien; Stirnansicht: innen Aussen-Ø, aussen Kern-Ø als ¾-Kreis; nutzbare Länge schmale Strichlinie' },
    { name: 'Weglassen (NA S. 83)', f: 'Gewindeauslauf nur aus Funktionsgründen · Fasenkante (übliche Grösse) in der Stirnansicht nicht', g: 'verschraubt: Anfasung und Auslauf weg, Aussengewinde verdeckt Innengewinde; Gewindeeinsätze aus Draht konventionell, nicht detailliert' },
    { name: 'Bezeichnung (NA S. 234)', f: 'M8 · M8×1 · M10-LH', g: 'Regelgewinde ohne Steigung, Feingewinde mit Steigung P, Linksgewinde LH; Toleranzklasse nur, wenn die normale nicht genügt' },
    { name: 'Bemassen', f: 'M10 · b · t₁', g: 'Gewindeart mit Aussen-Ø, nutzbare Gewindelänge/-tiefe b, beim Grundloch die Bohrlochtiefe t₁' },
    { name: 'Kernloch', f: 'Kernlochbohrer-Ø = d − P', g: 'P = Steigung, z. B. M10: P = 1,5 → 8,5 mm. Tabelle TB S. 214 rundet auf handelsübliche Bohrer: M8 6,8 · M12 10,2. Feingewinde M10×1,25 → 8,75' },
    { name: 'Gewindefreistich (TB S. 90)', f: 'Form A: d_g = d − x (h13) · Form C: d_g = D + 0,5 (H13)', g: 'Breite g₁ und Radius r aus der Tabelle; Form A/C Regelfall, B/D kurz. M16: ⌀13 h13×4,5×R1 und ⌀16,5 H13×8×R1' },
    { name: 'Bohrlochtiefe', f: 't₁ = b + e', g: 'e = Gewindeauslauf (Tabelle); Bohrspitze nicht mitgemessen' },
    { name: 'Nutzbare Gewindetiefe (Richtwerte)', f: 'hochfester Stahl min. 0,8 · d · normaler Stahl min. 1 · d · Bunt- und Leichtmetalle min. 1 … 2 · d', g: 'hängt ab von Platz, Schraubenlänge und Festigkeit von Bauteil- und Schraubenwerkstoff; b wählt der Konstrukteur, gern etwas tiefer. Werte nach NA S. 239 (tragende Gewindegänge Le). Das Buch 9.2.3 nennt 1,2 · d (normaler Stahl) und 1,6 · d (Bunt- und Leichtmetalle)' },
    { name: 'Schraubenlänge', f: 'l ≥ s + Einschraubtiefe', g: 's = Dicke der aufgeschraubten Platte; Normlänge wählen, b ≥ l − s' },
    { name: 'Gewindeauslauf e (Grundloch)', f: 'e₁: M8 6,2 · M10 7,3 · M12 8,3 · M16 9,3 mm &nbsp; e₂ ≈ 0,625 · e₁ &nbsp; e₃ ≈ 1,6 · e₁', g: 'e₁ Regel, e₂ kurz, e₃ lang (TB S. 90); Werte hängen von Steigung, Platz und Bearbeitungsverfahren ab' },
    { name: 'Freistich vereinfacht', f: '⌀d<sub>g</sub> Toleranz × Breite × R', g: 'aussen z. B. ⌀13 h13×4,5×R1 (M16), innen z. B. ⌀16,5 H13×8×R1 (M16); ausführlich als Einzelheit X (2:1)' },
    { name: 'Schraube vereinfacht (S. 121)', f: 'h₁ ≈ 0,7 · d · h₂ ≈ 0,8 · d · h₃ ≈ 0,2 · d · e ≈ 2 · d · s ≈ 0,87 · e', g: 'h₁ Schraubenkopfhöhe, h₂ Mutternhöhe, h₃ Scheibenhöhe, e Eckenmass, s Schlüsselweite, d Gewinde-Nenn-ø. Nur Zeichenwerte' },
    { name: 'Gewindefreistich (S. 121)', f: 'DIN 76-A aussen · DIN 76-D innen', g: 'bildlich (Einstich gezeichnet) oder sinnbildlich (nur Hinweis). Gewindeauslauf e₁ nach DIN 76-1, im Regelfall nicht gezeichnet' },
    { name: 'Sechskant ausführlich (TB S. 121)', f: 'R₁ = 3/4 · e · R₂ = e : 2 · mittlere Fläche = e : 2', g: 'R₁ Bogen in der Ansicht über die Ecken, R₂ in der Ansicht über die Flächen; Fase 30°' },
    { name: 'Gewinde in der Baugruppe', f: 'Aussengewinde verdeckt Innengewinde', g: 'Schrauben, Muttern, Scheiben längs nicht schneiden; Trennfuge als Kante bis zur Schraube; Gewindeanfasung weglassen' },
  ],
  karten: [
    { id: 'grundlagen', title: 'Gewindearten und Gewindemasse (MW 2.1)', ziel: 'Du kennst Steigung, Flanken- und Kerndurchmesser, Gangzahl und Drehsinn, unterscheidest M, Tr, S, Rd und G und rechnest den Steigungswinkel.' },
    { id: 'aussen', title: 'Aussengewinde', ziel: 'Du zeichnest Aussen- und Kerndurchmesser und die nutzbare Länge mit der richtigen Linie.' },
    { id: 'innen', title: 'Innengewinde', ziel: 'Du zeichnest das Grundloch im Schnitt und verdeckt richtig und kennst die Herstellung.', hilfreich: ['aussen'] },
    { id: 'ansicht', title: 'Seitenansicht', ziel: 'Du erkennst die richtige Seitenansicht mit dem ¾-Kreis.', hilfreich: ['aussen', 'innen'] },
    { id: 'freistich', title: 'Gewindefreistiche', ziel: 'Du liest die Bemassung von Freistichen an Aussen- und Innengewinden.', hilfreich: ['aussen', 'innen'] },
    { id: 'baugruppe', title: 'Gewinde in Baugruppen', ziel: 'Du zeichnest eine eingeschraubte Schraube richtig und findest Fehler.', hilfreich: ['innen'] },
    { id: 'schrauben', title: 'Schraubenverbindungen (S. 121)', ziel: 'Du zeichnest Schraube und Mutter vereinfacht mit den Formeln aus dem Tabellenbuch und erkennst die Verbindungsarten.', hilfreich: ['baugruppe'] },
    { id: 'bemassen', title: 'Bemassen und berechnen', ziel: 'Du bemasst Gewinde und rechnest Kernloch, Gewindetiefe und Bohrlochtiefe.', hilfreich: ['innen'] },
  ],
  erkl: ERKL['gewinde'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_S121, ...AUFGABEN_NA, ...AUFGABEN_MW, ...AUFGABEN_SCHULE, ...AUFGABEN_REST, ...ABWECHSLUNG],
};
