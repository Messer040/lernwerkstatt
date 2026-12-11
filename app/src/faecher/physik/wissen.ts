// Wissensspeicher Physik. Eigene Worte, nie Buchtext wörtlich.
// Quelle: Tafelbilder des Lehrers (Originale im privaten Repo, unterlagen/bilder/2026-12-02-physik-tafel-lehrer/).
import type { Wissen } from '../../core/types';

const D = '2026-12-02';
const TAFEL = 'Tafel Lehrer, 02.12.2026';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: TAFEL, datum: D, ...extra,
});

export const WISSEN: Wissen[] = [
  w('ph-lager-tafel', 'Lagerkräfte', 'lehrer', 'Lagerkräfte (Auflagerkräfte) wie an der Tafel',
    '1. Ersatzbild zeichnen: Balken als Linie, Lasten und Eigengewicht F_G als Pfeile nach unten, F_A und F_B nach oben. 2. Drehpunkt in ein Lager legen (an der Tafel: B). 3. Alle Hebelarme ab diesem Drehpunkt messen, rechtwinklig zur Kraft (l_A, l_1, l_G). 4. ΣM↻ = ΣM↺, z. B. F_A · l_A = F_1 · l_1 + F_G · l_G. 5. ↑F = ↓F: F_A + F_B = F_1 + F_G. Beispiel: F_1 = 600 N, F_G = 180 N, l = 2 m ergibt F_A = 540 N und F_B = 240 N.',
    { kapitel: 'lager', formel: 'F_A · l_A = F_1 · l_1 + F_G · l_G ; F_A + F_B = F_1 + F_G' }),
  w('ph-dreh-tafel', 'Drehmoment', 'formel', 'Drehmoment M = F · r',
    'M: Drehmoment in N·m. F: Kraft in N. r: Abstand vom Drehpunkt in m, rechtwinklig zur Kraft.',
    { kapitel: 'dreh', formel: 'M = F · r' }),
  w('ph-dreh-schraeg', 'Drehmoment', 'lehrer', 'Schräge Kraft: zwei Wege',
    'Weg 1: Die Kraft zerlegen. Nur die Teilkraft senkrecht zum Hebel dreht: F_y = F · sin α, also M = F_y · r = F · sin α · r. Weg 2: Den wirksamen Hebelarm nehmen. Er steht senkrecht auf der Wirkungslinie: r\' = r · sin α, also M = F · r\'. Beide Wege geben dasselbe Moment.',
    { kapitel: 'dreh', formel: "M = F · r · sin α" }),
  w('ph-massstab-tafel', 'Kräfte zeichnerisch', 'lehrer', 'Längenmassstab und Kräftemassstab',
    'An der Tafel braucht es zwei Massstäbe. Längenmassstab M_z, z. B. 100 mm ≙ 1 cm (3200 mm werden 32 cm). Kräftemassstab M_F, z. B. 2000 N ≙ 40 cm, also 50 N ≙ 1 cm (50 N/cm). Pfeillänge = Kraft : M_F. Gemessene Länge · M_F = Kraft.',
    { kapitel: 'zerlegen', formel: 'Länge = F : M_F' }),
  w('ph-seil-tafel', 'Kräfte zerlegen', 'lehrer', 'Last an zwei gleich langen Seilen',
    'Zeichnerisch: F_G senkrecht im Kräfteplan, durch Anfang und Ende Parallelen zu den Seilen, Schnittpunkt ergibt F_1 und F_2, messen. Rechnerisch: Winkel aus den Massen (tan α = Höhe : halber Abstand), dann F_1 = F_2 = (F_G : 2) : sin α. Beispiel Tafel: 2000 N, 3200 mm Abstand, 1200 mm Höhe: α = 36,87°, F = 1666,7 N; zeichnerisch 33 cm ≙ 1650 N.',
    { kapitel: 'zerlegen', formel: 'F = (F_G : 2) : sin α' }),
  w('pr-ph-vf', 'Bewegungen', 'formel', 'Vorschub mit Gewindespindel', 'Eine Kugelgewindespindel schiebt den Tisch pro Umdrehung um die Steigung P weiter. Vorschubgeschwindigkeit v_f = n · P. Geprüft im QN Geradlinige gleichförmige Bewegung.', { quelle: 'Prüfungen 1.–3. Semester (Qualifikationsnachweise, Klausuren), 02.12.2026', kapitel: 'bewegungen', formel: 'v_f = n · P' }),
  w('pr-ph-seil120', 'Kräfte zerlegen', 'formel', 'Tragseil mit Winkel zwischen den Seilen', 'Hängt eine Last an zwei Seilen mit dem Winkel α zwischen den Seilen, trägt jedes Seil F₁ = F : (2 · cos(α : 2)). Bei 120° ist das F₁ = F. Geprüft im QN Kräfte, Drehmoment und Hebelgesetz.', { quelle: 'Prüfungen 1.–3. Semester (Qualifikationsnachweise, Klausuren), 02.12.2026', kapitel: 'zerlegen', formel: 'F₁ = F : (2 · cos(α/2))' }),
];
