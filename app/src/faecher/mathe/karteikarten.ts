// Karteikarten Mathematik als Prüfungsfragen (05.12.2026, Paket P1).
// Vorderseite = Frage (verrät das Wort nicht), Antwort = Fachwort. Eigene Worte, keine Buchtexte.
// Schlüssel = Kapitel-ID. Spätere Mathe-Kapitel (Pythagoras, Winkelfunktionen …) ergänzen hier ihren Schlüssel.
import type { Begriff } from '../../core/types';
import { einheitenTreppe, groesse } from './formeln/bilder';
import { rechenweg, waage } from './formelsatz';

type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_MATHE: Record<string, Begriff[]> = {
  formeln: [
    q('Wie heisst ein Ausdruck mit Gleichheitszeichen, in dem eine Unbekannte x vorkommt?', 'Gleichung',
      'Links und rechts vom «=» steht gleich viel, wie bei einer Waage im Gleichgewicht. Lösen heisst: x allein auf eine Seite bringen.',
      { merk: 'Was du links rechnest, rechnest du auch rechts.', bsp: '34 + x = 69, also x = 35.', bild: () => waage('34 + x', '69') }),
    q('Wie nennt man die Rechenart, die eine andere wieder aufhebt?', 'Umkehroperation',
      'Plus hebt Minus auf, Mal hebt geteilt auf, Wurzel hebt Quadrat auf. Beim Umstellen rechnet man sie auf beiden Seiten.',
      { merk: 'Plus ↔ Minus, Mal ↔ geteilt, Quadrat ↔ Wurzel.', falle: 'Mal mit Minus aufheben wollen.' }),
    q('Wie heisst es, wenn man eine Formel so umformt, dass die gesuchte Grösse allein auf einer Seite steht?', 'Umstellen',
      'Man rechnet Schritt für Schritt auf beiden Seiten dasselbe, bis die gesuchte Grösse allein steht. Reihenfolge: Bruch weg, Klammer auflösen, Summanden weg, Faktoren weg, Wurzel ziehen.',
      { bsp: 'P = F · s : t, nach t: t = F · s : P.', bild: () => rechenweg([{ l: 'P', r: '[F · s|t]', op: '| · t' }, { l: 'P · t', r: 'F · s', op: '| : P' }, { l: 't', r: '[F · s|P]', ergebnis: true }]) }),
    q('Wie heisst die Kontrolle, bei der man das Resultat in die Ausgangsgleichung einsetzt?', 'Probe',
      'Man setzt das Resultat für x ein und rechnet beide Seiten aus. Sind sie gleich, stimmt das Resultat.',
      { bsp: '4 · 5 + (6 − 5) = 21. Stimmt.' }),
    q('Wie heisst der umgedrehte Bruch, bei dem Zähler und Nenner getauscht sind?', 'Kehrwert',
      'Der Kehrwert von 3/4 ist 4/3, der von 9 ist 1/9. Ein Kehrwert hat dasselbe Vorzeichen wie die Zahl.',
      { falle: 'Beim Umstellen versehentlich den Kehrwert hinschreiben (t = P : (F · s) statt F · s : P).', merk: 'Der Kehrwert von −9 ist −1/9.' }),
    q('Wie heisst ein Rechenausdruck ohne Gleichheitszeichen, z. B. 4x + 6?', 'Term',
      'Ein Term besteht aus Zahlen, Formelzeichen und Rechenzeichen. «| T» heisst: den Term vereinfachen, ohne seinen Wert zu ändern.'),
    q('Wie heisst die Zahl vor der Einheit, z. B. die 125 in 125 mm?', 'Zahlenwert',
      'Jede Grösse besteht aus Zahlenwert und Einheit. Ohne Einheit ist die Zahl wertlos.', { bild: () => groesse() }),
    q('Wie heisst das Zeichen vor der Einheit, das eine Zehnerpotenz bedeutet, z. B. k in kN?', 'Vorsatzzeichen',
      'k = 10³, M = 10⁶, m = 10⁻³, µ = 10⁻⁶. Man ersetzt das Vorsatzzeichen durch seine Zehnerpotenz: 12 kN = 12 · 10³ N.',
      { merk: 'Z = x · K: Zahlenwert = Umrechnungsfaktor mal Kennzahl (12 kN: K = 12, x = 10³, Z = 12 000).', falle: 'Grosses M (Mega) und kleines m (Milli) verwechseln.' }),
    q('Wie heissen die 7 Grundeinheiten des internationalen Systems (m, kg, s, A, K, mol, cd)?', 'SI-Basiseinheiten',
      'Alle anderen Einheiten setzt man aus ihnen zusammen. Bei der Masse ist das Kilogramm die Basiseinheit, nicht das Gramm.'),
    q('Wie heisst eine Einheit, die aus Grundeinheiten zusammengesetzt ist, z. B. N = kg · m/s²?', 'Abgeleitete Einheit',
      'Newton, Pascal, Joule, Watt und Volt sind abgeleitete Einheiten mit eigenem Namen.', { bsp: '1 W = 1 J/s = 1 N · m/s.' }),
    q('Wie heisst eine Formel, die nur mit genau vorgeschriebenen Einheiten stimmt, z. B. M = 9550 · P : n?', 'Zahlenwertgleichung',
      'Die feste Zahl enthält schon alle Umrechnungen. Man setzt nur die Zahlenwerte in den vorgeschriebenen Einheiten ein.',
      { falle: 'P in W statt kW einsetzen: Das Resultat wird 1000-mal zu gross.' }),
    q('Welche Volumeneinheit ist genau 1 dm³ gross?', 'Liter',
      '1 l = 1 dm³, 1 ml = 1 cm³. Volumen hat 3 Stellen pro Stufe: 1 dm³ = 1000 cm³.', { bild: () => einheitenTreppe() }),
    q('Wie heisst die Längeneinheit mit 25,4 mm (Zeichen ″)?', 'inch',
      'Deutsch: Zoll. Rohrgewinde und viele US-Masse stehen in inch. mm → inch: durch 25,4.'),
  ],
};
