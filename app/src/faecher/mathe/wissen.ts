// Wissensspeicher Mathematik. Eigene Worte, nie Buchtext wörtlich (05.12.2026, Paket P1).
// Quellen: Rechenbuch Metall S. 24–34, QN Gleichungen (BBZ BL). Originale im privaten Repo.
import type { Wissen } from '../../core/types';

const D = '2026-12-05';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: `${quelle}, 05.12.2026`, datum: D, kapitel: 'formeln', ...extra,
});
const RB = (s: string) => `Rechenbuch Metall ${s}`;
const GL = 'Gleichungen';
const UM = 'Formeln umstellen';
const GR = 'Grössen und Einheiten';
const RE = 'Rechnen mit Grössen';

export const WISSEN: Wissen[] = [
  w('gl-waage', GL, 'merksatz', 'Gleichung = Waage', 'Links und rechts vom Gleichheitszeichen steht gleich viel. Rechnest du auf beiden Seiten dasselbe, bleibt die Gleichung richtig. Ziel: x steht allein auf einer Seite. Die Seiten darf man tauschen.', 'QN Gleichungen, BBZ BL'),
  w('gl-schreibweise', GL, 'lehrer', 'Schreibweise an der Prüfung', 'Jede Zeile ist eine Gleichung. Rechts steht der Schritt für beide Seiten: «| − 34», «| · 4», «| : 11». «| T» heisst: nur den Term vereinfachen (Klammer auflösen, zusammenfassen). Das Resultat wird doppelt unterstrichen. Geht die Division nicht auf, bleibt das Resultat als Bruch stehen (z. B. 6/11).', 'QN Gleichungen, BBZ BL'),
  w('gl-vorzeichen', GL, 'merksatz', 'Vorzeichen beim Teilen', 'Aus −9 = 1/x folgt −9x = 1 und x = −1/9. Teilen durch eine negative Zahl gibt ein negatives Resultat. Zum Schluss immer das Vorzeichen prüfen. Probe: 1 : (−1/9) = −9.', 'QN Gleichungen, BBZ BL', { formel: 'x = 1 : (−9) = −1/9' }),
  w('gl-klammer', GL, 'merksatz', 'Minus vor der Klammer', 'Steht ein Minus vor der Klammer, dreht jedes Vorzeichen in der Klammer: 49 − (6x + 16) = 49 − 6x − 16. Steht ein Plus davor, fällt die Klammer einfach weg.', 'QN Gleichungen, BBZ BL', { formel: '−(a + b) = −a − b' }),
  w('um-reihenfolge', UM, 'merksatz', 'Reihenfolge beim Umstellen', '1. Brüche wegschaffen (beide Seiten mal Nenner). 2. Klammern auflösen. 3. Summanden auf die andere Seite (Plus ↔ Minus). 4. Faktoren auf die andere Seite (Mal ↔ geteilt). 5. Bei Quadrat am Schluss die Wurzel ziehen. Kommt die gesuchte Grösse zweimal vor: auf eine Seite bringen und ausklammern.', 'Lernwerkstatt, nach Rechenbuch Metall S. 29–30'),
  w('um-beispiele', UM, 'formel', 'Formeln aus dem Rechenbuch', 'Summe: L = l1 + l2 → l2 = L − l1. Bruch: V = A · h : 3 → h = 3 · V : A. Klammer: dm = (d1 + d2) : 2 → d1 = 2 · dm − d2. Wurzel: P = U² : R → U = √(P · R). Gesuchte Grösse zweimal: R = R1 · R2 : (R1 + R2) → R2 = R · R1 : (R1 − R).', RB('S. 29–30')),
  w('um-probe', UM, 'merksatz', 'Probe nach dem Umstellen', 'Setze das Resultat zusammen mit den gegebenen Werten in die Ausgangsformel ein. Kommt links und rechts dasselbe heraus, stimmt die Umstellung.', RB('S. 29')),
  w('gr-aufbau', GR, 'begriff', 'Aufbau einer Grösse', 'Eine Grösse besteht aus Zahlenwert und Einheit, z. B. 125 mm. Das Vorsatzzeichen k steht für den Faktor x = 10³. Mit der Kennzahl K = 12 gilt: Z = x · K = 10³ · 12 = 12 000. Darum: 12 kN = 12 000 N.', RB('S. 25'), { bild: 'mathe-groesse', formel: 'Z = x · K' }),
  w('gr-vorsaetze', GR, 'formel', 'Vorsatzzeichen', 'p = 10⁻¹², n = 10⁻⁹, µ = 10⁻⁶, m = 10⁻³, c = 10⁻², d = 10⁻¹, da = 10¹, h = 10², k = 10³, M = 10⁶, G = 10⁹, T = 10¹². Das Vorsatzzeichen steht ohne Zwischenraum vor der Einheit: µm, kN.', RB('S. 25')),
  w('gr-basis', GR, 'begriff', 'Die 7 SI-Basiseinheiten', 'Länge: Meter (m). Masse: Kilogramm (kg). Zeit: Sekunde (s). Stromstärke: Ampere (A). Temperatur: Kelvin (K). Stoffmenge: Mol (mol). Lichtstärke: Candela (cd). Alle anderen Einheiten sind daraus abgeleitet, z. B. 1 N = 1 kg · m/s².', 'Tabellenbuch Metall S. 10'),
  w('gr-stufen', GR, 'merksatz', 'Stellen pro Stufe', 'Länge: pro Stufe 1 Stelle (1 cm = 10 mm). Fläche: 2 Stellen (1 cm² = 100 mm²). Volumen: 3 Stellen (1 cm³ = 1000 mm³). Masse t, kg, g, mg: je 3 Stellen.', RB('S. 27'), { bild: 'mathe-treppe' }),
  w('gr-liter', GR, 'formel', 'Liter und Milliliter', 'Hohlmasse für Flüssigkeiten. 1 Liter ist genau 1 dm³, 1 Milliliter ist 1 cm³.', RB('S. 27'), { formel: '1 l = 1 dm³ · 1 ml = 1 cm³' }),
  w('gr-inch', GR, 'formel', 'inch (Zoll)', 'Englische Längeneinheit, Zeichen ″. Rohrgewinde und Masse aus den USA stehen oft in inch.', RB('S. 26'), { formel: '1 inch = 25,4 mm' }),
  w('gr-zeit', GR, 'merksatz', 'Zeit und Winkel sind nicht dezimal', '1 h = 60 min = 3600 s. 1° = 60′ = 3600″. Darum ist 1,5 h = 90 min und nicht 150 min.', RB('S. 26')),
  w('gr-verweis', GR, 'merksatz', 'Mehr Umrechnungen', 'Länge, Fläche, Kraft, Drehmoment, Druck in bar, km/h und kWh übst du in Physik › Einheiten umrechnen.', 'Lernwerkstatt'),
  w('re-gleich', RE, 'merksatz', 'Nur gleiche Einheiten addieren', 'Addieren und subtrahieren darf man nur Grössen mit derselben Einheit. Beispiel Formplatte: 415 mm² + 1,455 cm² geht erst, wenn 1,455 cm² = 145,5 mm² umgerechnet ist. Beim Multiplizieren und Teilen rechnet man die Einheiten mit; gleiche Einheiten kürzen sich.', RB('S. 26')),
  w('re-basis', RE, 'merksatz', 'Vor dem Einsetzen umrechnen', 'Rechne alle Werte in Basiseinheiten um (N, m, s). Dann kommt das Resultat direkt in der Basiseinheit heraus (N · m, W). Beispiel Gabelstapler: 15 kN, 480 mm, 0,3 min ergeben 400 W.', RB('S. 27')),
  w('re-zwg', RE, 'formel', 'Zahlenwertgleichung', 'Eine Formel mit fester Zahl gilt nur mit den vorgeschriebenen Einheiten. Drehmoment eines Motors: M in N · m, P in kW, n in 1/min. Beispiel: 25 kW bei 710/min ergeben 336,27 N · m.', RB('S. 24'), { formel: 'M = 9550 · P : n' }),
  w('re-rechner', RE, 'merksatz', 'Bruchstrich = Klammer', 'Der Taschenrechner rechnet Punkt vor Strich. Was über oder unter einem Bruchstrich steht, gehört in Klammern: (200 + 150) ÷ 2 × 120 = 21 000. Ohne Klammer kommt 9200 heraus.', RB('S. 33')),
];
