// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Federn.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Schlüssel = Aufgaben-ID, Wert = Formeln ohne Zahlen. */
export const FORMELN: Record<string, string[]> = {
  fe6: ['F = R · s'],
  fe7: ['R = F : s'],
  fe9: ['W = F · s : 2'],
  fe10: ['c = F : s', 'F_1 = c · s_1', 'F_2 = c · s_2', 'W = (F_1 + F_2) : 2 · (s_2 − s_1)'],
  // Leere Liste: keine Formel nötig. Sonst würde eine aus der Lösung gezogen und die Antwort verraten.
  fe12: [],
  fe13: ['F_1 = R · (L_0 − L_1)', 'F_2 = R · (s_1 + h)', 'L_2 = L_1 − h'],
  fe14: ['L_c = n_t · d', 's_c = L_0 − L_c'],
  fe16: ['F_0 = R · s_0', 'F_1 = R · (s_0 + Δs)', 'W = (F_0 + F_1) : 2 · Δs'],
  fe17: [],
  fe18: ['R_ges = F : s', 'R_1 = R_ges − R_2', 'F_1 = R_1 · s'],
  fe19: ['s_1 = F : R_1', 's_2 = F : R_2', 's_ges = s_1 + s_2', 'R_ges = F : s_ges'],
  fe21: ['N = i · n'],
  fe22: ['s_ges = i · s', 'F_ges = F'],
  fe23: ['n = F : F_T', 'i = s : s_T', 'N = n · i', 'F_P = n · F_T'],
  fe27: ['L_0 = i · l_0', 's_S = i · s', 'S = π · d² : 4', 'σ_z = F_S : S'],
  fe28: ['F_Z = F_S · a : b', 'A = π · d² : 4', 'p = F_Z : (A · η)'],
  fdk5: ['F = c · s'],
  fdk8: [],
  fdk9: [],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Federn', art, titel, text, quelle: 'Machine World Kap. 4.8, Seiten von Elias, 10.12.2026', datum: '2026-12-10', kapitel: 'federn', ...extra,
});
export const WISSEN: Wissen[] = [
  w('mw-feder-arten', 'begriff', 'Elf Federarten und ihre Belastung',
    'Druck: Schraubendruckfeder, Gummifeder, Ringfeder. Zug: Schraubenzugfeder. Drehmoment: Drehstabfeder, Spiralfeder, Drehfeder (Torsionsfeder). Last in der Mitte, Gegenkräfte aussen: Blattfeder, Tellerfeder, Membranfeder. Gespreizt beim Einbau: Formfeder, zum Beispiel die Sicherungsscheibe. Im Bild: A Schraubenzugfeder, B Schraubendruckfeder, C Blattfeder, D Tellerfeder.', { bild: 'mw-feder-tafel' }),
  w('mw-feder-aufgaben', 'merksatz', 'Wozu man Federn braucht',
    'Arbeitsspeicher (Uhrwerk), Stoss- und Schwingungsdämpfer (Puffer, Federbein), Rückführelement (Ventilfeder, Taster), Kraftmesser (Federwaage). Eine Feder verformt sich elastisch, speichert die Arbeit und gibt sie beim Entlasten zurück.'),
  w('mw-feder-werkstoff', 'merksatz', 'Federwerkstoffe',
    'Gefordert: hohe Elastizitätsgrenze, hohe Zug- und Dauerfestigkeit, genügend Zähigkeit. Meist Federstahl (38Si7, 55Cr3, 61SiCr7, 51CrV4), gehärtet, vergütet oder kaltverformt. Für besondere Fälle: warmfester oder korrosionsbeständiger Stahl, CuZn37 oder CuSn6.'),
  w('mw-feder-rate', 'formel', 'Federrate R und Federkonstante c', 'Beides ist dasselbe. Einheit N/mm. Im Diagramm ist R die Steigung: steil = hart, flach = weich. Mehr Windungen machen die Feder weicher.', { formel: 'R = c = F : s' }),
  w('mw-feder-kennlinien', 'bild', 'Linear, progressiv, degressiv',
    'Linear: gerade Linie, zylindrische Schraubenfeder. Progressiv: wird steiler, Gummifeder. Degressiv: wird flacher, Tellerfeder. Die Fläche unter der Linie ist die Federarbeit W. Im Bild: A linear, B progressiv, C degressiv.', { bild: 'mw-feder-progressiv' }),
  w('mw-feder-laengen', 'bild', 'Längen L_0, L_1, L_n und L_c',
    'L_0 ungespannt, L_1 bei der Kraft F_1, L_n kleinste zulässige Länge bei F_n, L_c Blocklänge (Blockhöhe). Bei L_c liegen alle Windungen aufeinander, das ist die äusserste Grenze. Im Betrieb geht man nur bis L_n. Der Federweg zählt immer ab L_0: s = L_0 − L.', { bild: 'mw-feder-laengen', formel: 's = L_0 − L' }),
  w('mw-feder-vorspannung', 'merksatz', 'Vorspannen macht nicht härter',
    'Die Kennlinie wird nach oben verschoben und bleibt gleich steil. Erst über der Vorspannkraft bewegt sich die Feder. Bei gleichem Weg nimmt sie mehr Arbeit auf: Trapez statt Dreieck. Im Bild: A ohne, B mit Vorspannung.', { bild: 'mw-feder-vorspannung' }),
  w('mw-feder-reihe', 'formel', 'Federn in Reihe', 'Gleiche Kraft durch beide Federn, die Wege addieren sich. Das Paar ist weicher als jede einzelne Feder. Für die Federrate gilt 1 : R = 1 : R_1 + 1 : R_2. Im Bild: 3 ist das Federpaar.', { formel: 's = s_1 + s_2', bild: 'mw-feder-reihe' }),
  w('mw-feder-parallel', 'formel', 'Federn parallel', 'Gleicher Weg, die Kräfte addieren sich. Das Paar ist härter als jede einzelne Feder. Beispiel: Innen- und Aussenfeder. Im Bild: 3 ist das Federpaar.', { formel: 'R = R_1 + R_2', bild: 'mw-feder-parallel' }),
  w('mw-feder-teller', 'bild', 'Tellerfedern schichten',
    'Gleichsinnig (ineinander): n-fache Kraft, gleicher Weg. Wechselsinnig (gegeneinander): i-facher Weg, gleiche Kraft. Hat ein Paket verschieden dicke Schichten, wird die dünnste zuerst flach. Dann knickt die Kennlinie und wird steiler.', { bild: 'mw-feder-teller' }),
];
/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'mw-feder-tafel': () => B.tafel(['zug', 'druck', 'blatt', 'teller']),
  'mw-feder-progressiv': () => B.kennArten('gummi', ['linear', 'progressiv', 'degressiv'], 'progressiv'),
  'mw-feder-laengen': () => B.laengen(),
  'mw-feder-vorspannung': () => B.vorspannung(true),
  'mw-feder-reihe': () => B.kombi('reihe', ['parallel', 'mittel', 'reihe'], true),
  'mw-feder-parallel': () => B.kombi('parallel', ['parallel', 'mittel', 'reihe'], true),
  'mw-feder-teller': () => B.tellerReihe(4),
};
