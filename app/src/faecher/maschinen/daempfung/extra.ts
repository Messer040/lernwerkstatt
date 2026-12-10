// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Dämpfungselemente.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Schlüssel = Aufgaben-ID, Wert = Formeln ohne Zahlen. */
export const FORMELN: Record<string, string[]> = {
  dm4: ['A_n = A_0 · qⁿ'],
  dm6: ['V = a² · h', 'a_1 = √(V : h_1)'],
  dm10: ['V = π · d² : 4 · s'],
  dm12: ['F = p · A', 'A = π · d² : 4', 'p_1 = p · F_1 : F'],
  dm17: ['W = m · v² : 2', 'F = W : s'],
  dm18: ['W = m · v² : 2', 'Q = W · n', 'P = Q : t'],
  dm19: ['W = m · v² : 2', 'F = W : s'],
  dm20: ['v = v_0 · √(1 − s : s_H)'],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id: 'mw-daempf-' + id, thema: 'Dämpfungselemente', art, titel, text, quelle: 'Machine World Kap. 4.9, Seiten von Elias, 10.12.2026', datum: '2026-12-10', kapitel: 'daempfung', ...extra,
});

export const WISSEN: Wissen[] = [
  w('arten', 'merksatz', 'Drei Dämpfungsarten',
    'Gummielastisch: Der Werkstoff reibt innen. Pneumatisch: Gas wird verdichtet. Hydraulisch: Öl strömt durch Bohrungen. Man darf sie kombinieren. Aufgaben: Schwingungen dämpfen, Teile elastisch verbinden, Anschläge federn.'),
  w('schwingung', 'bild', 'Schwingung an Stahl und Gummi',
    'Oben (A) Stahlfeder: Die Ausschläge werden nur langsam kleiner. Unten (B) Gummi: Die innere Reibung ist gross, die Schwingung ist schnell vorbei.', { bild: 'daempf-schwingung' }),
  w('abkling', 'formel', 'Ausschlag nach n Schwingungen',
    'q ist das Verhältnis von einem Ausschlag zum nächsten. Beispiel: A_0 = 10 mm, q = 0,6. Nach 3 Schwingungen bleiben 2,16 mm.', { formel: 'A_n = A_0 · qⁿ' }),
  w('einbau', 'merksatz', 'Einbauregeln für Gummi',
    '1. Auf Druck oder Schub beanspruchen, nicht auf Zug. 2. Platz zum Ausweichen lassen: Das Volumen bleibt gleich, eingeschlossener Gummi wird hart. 3. Keine Schraube darf die beiden Metallteile direkt verbinden. Das Bild zeigt eine gute Lösung: Gummi auf beiden Seiten des bewegten Blechs, eine Hülse begrenzt die Vorspannung.', { bild: 'daempf-einbau' }),
  w('kennlinien', 'bild', 'Kennlinien im Vergleich',
    'Luft: Die Kraft steigt gegen das Ende stark an, das Teil federt zurück. Hydraulischer Zylinder: grosse Kraft am Anfang. Industrie-Stossdämpfer: fast gleiche Kraft über den Hub. Die Fläche unter der Kurve ist die Energie.', { bild: 'daempf-kennlinien' }),
  w('luftfeder', 'formel', 'Luftfeder',
    '1 bar = 10 N/cm². Im Lkw und Bus speichert ein Rollbalg oder Faltenbalg die Luft. Mehr Last braucht mehr Druck, dann bleibt die Höhe gleich (Niveauregelung). Nachteil: Es braucht eine Anlage, die Druckluft erzeugt.', { formel: 'F = p · A', bild: 'daempf-luftfeder' }),
  w('hydropneu', 'bild', 'Hydropneumatischer Stossdämpfer',
    '1 Kolbenstange, 2 Kolben mit Bohrungen, 3 Trennkolben, 4 Gas mit 20 bis 30 bar. Das Öl dämpft. Der Trennkolben schwimmt zwischen Öl und Gas und gleicht Druck und Volumen aus, wenn die Stange ein- und ausfährt.', { bild: 'daempf-hydropneu' }),
  w('industrie', 'bild', 'Industrie-Stossdämpfer',
    B.IND_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '. Der Kolben drückt Öl durch die Drosselbohrungen. Mit dem Hub werden es immer weniger, der Druck bleibt fast gleich. Zurück geht es mit der Feder, die Kugel öffnet. An der Schraube stellt man die Dämpfung ein.', { bild: 'daempf-industrie' }),
  w('zweirohr', 'bild', 'Zweirohr-Schwingungsdämpfer',
    B.ZWEI_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '. Die Kolbenventile bremsen das Öl. Das Öl, das die Kolbenstange verdrängt, geht durch das Bodenventil in den Ausgleichsraum und kommt beim Ausfedern zurück.', { bild: 'daempf-zweirohr' }),
  w('bremsen', 'formel', 'Bremskraft und Geschwindigkeit',
    'Gilt bei gleichbleibender Kraft und ohne Antrieb. Beispiel: 200 kg, 1,5 m/s, 50 mm Hub gibt 225 J und 4500 N. Bei einem festen Anschlag mit 1 mm Weg wären es 225 kN.', { formel: 'F = m · v_0² : (2 · s_H);  v = v_0 · √(1 − s : s_H)', bild: 'daempf-verlauf' }),
];
/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'daempf-schwingung': () => B.schwingungen(0.89, 0.48),
  'daempf-einbau': () => B.einbau('schraubegut'),
  'daempf-kennlinien': () => B.kennlinien(['ind', 'pneu', 'hyd'], true),
  'daempf-luftfeder': () => B.luftfeder(),
  'daempf-hydropneu': () => B.hydropneu(),
  'daempf-industrie': () => B.industrie('nummern'),
  'daempf-zweirohr': () => B.zweirohr(),
  'daempf-verlauf': () => B.vVerlauf(0.5),
};
