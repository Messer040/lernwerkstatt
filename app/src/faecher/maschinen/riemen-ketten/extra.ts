// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Riemen und Ketten (Machine World 4.3 und 4.4).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  rk4: ['F_R = μ · F_N'],
  rk7: ['sin β = (d_2 − d_1) : (2 · a)', 'α_1 = 180° − 2 · β'],
  rk8: ['F_u = F_1 − F_2'],
  rk10: ['F_R = μ · F_N', 'F_u = 2 · M : d'],
  rk11: ['F_u = F_1 − F_2', 'M = F_u · d : 2', 'F_W = F_1 + F_2'],
  rk13: ['F_R = μ · F_N'],
  rk16: ['F_N = F : (2 · sin(β : 2))', 'F_R = 2 · μ · F_N'],
  rk19: ['i = d_2 : d_1', 'n_2 = n_1 : i', 'v = π · d_1 · n_1'],
  rk20: ['n_2th = n_1 · d_1 : d_2', 's = (n_2th − n_2) : n_2th'],
  rk25: ['i = z_2 : z_1', 'n_2 = n_1 : i', 'v = z_1 · p · n_1'],
  rk26: ['u = X : ggT(X; z_1)'],
  rk30: ['z = P · c_B · c_W : P_N'],
  rk31: ['d_w = d_a − 2 · c'],
  rk32: ['z = L : p', 'i = z_2 : z_1', 'n_2 = n_1 : i'],
  rk33: ['sin β = (d_2 − d_1) : (2 · a)', 'L = 2 · a · cos β + π · (d_1 + d_2) : 2 + β · (d_2 − d_1)', 'Δa ≈ ΔL : 2'],
  rk34: ['Durchhang = 0,01 · a bis 0,02 · a'],
  rk37: ['F_x = F_1 · sin α − F_2 · sin β', 'F_y = F_1 · cos α + F_2 · cos β', 'F_R = √(F_x² + F_y²)', 'tan δ = F_x : F_y'],
  rkk7: ['i = d_2 : d_1', 'n_2 = n_1 : i · (1 − s)', 'v = π · d_1 · n_1'],
};

const w = (id: string, k: '4.3' | '4.4', art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `mw-rk-${id}`, thema: 'Riemen und Ketten', art, titel, text, kapitel: 'riemen', quelle: `Machine World Kap. ${k}, Seiten von Elias, 10.12.2026`, datum: '2026-12-10', ...o,
});

export const WISSEN: Wissen[] = [
  w('arten', '4.3', 'bild', 'Riemenarten', '<b>Kraftschlüssig:</b> Flachriemen, Rundriemen, Keilriemen (auch Verbundkeilriemen und Keilrippenriemen, auch Poly-V genannt; im TB S. 263 dazu Schmal-, Breit- und Doppelkeilriemen). <b>Formschlüssig:</b> Zahnriemen, auch Synchronriemen genannt. Das Bild zeigt den Keilrippenriemen (Poly-V): viele kleine Keile unter einem flachen Rücken.', { bild: 'mw-rk-polyv' }),
  w('reibung', '4.3', 'formel', 'Reibungskraft am Riemen', 'F_N drückt den Riemen auf die Scheibe. μ hängt von den Werkstoffen und vom Zustand ab: Öl und Staub machen μ kleiner. Auch der Umschlingungswinkel α zählt: Je grösser α, desto mehr Kraft kann der Riemen übertragen.', { formel: 'F_R = μ · F_N', bild: 'mw-rk-reibung' }),
  w('umschlingung', '4.3', 'merksatz', 'Umschlingungswinkel vergrössern', 'Grosser Achsabstand, kleine Übersetzung, Leertrum oben, Spannrolle von aussen im Leertrum nahe der kleinen Scheibe. Kritisch ist immer die kleine Scheibe.', { formel: 'α_1 = 180° − 2 · β, sin β = (d_2 − d_1) : (2 · a)', bild: 'mw-rk-spannrolle' }),
  w('trum', '4.3', 'bild', 'Zugtrum und Leertrum', 'Das Trum, das zur treibenden Scheibe hin läuft, wird gezogen: Zugtrum, grosse Kraft F_1. Das andere ist das Leertrum mit der kleinen Kraft F_2. Der Spanner gehört ins Leertrum.', { formel: 'F_u = F_1 − F_2', bild: 'mw-rk-trum' }),
  w('schlupf', '4.3', 'formel', 'Dehnungsschlupf', 'Der Riemen ist im Zugtrum stärker gedehnt als im Leertrum. Darum dreht die getriebene Scheibe etwas langsamer als gerechnet. Normal sind höchstens 2 % bis 3 %. Mehr heisst: Der Riemen rutscht. n_2th ist die Drehzahl ohne Schlupf.', { formel: 's = (n_2th − n_2) : n_2th' }),
  w('keil', '4.3', 'bild', 'Keilriemen in der Rille', 'Er liegt nur an den Flanken an, unten bleibt Luft. Aus der Kraft F werden zwei grosse Normalkräfte F_N1 und F_N2. Darum braucht er weniger Vorspannung als ein Flachriemen. Beim Biegen geht etwas Energie als Wärme verloren (Walkverlust).', { formel: 'F_N = F : (2 · sin(β : 2))', bild: 'mw-rk-keil' }),
  w('flach', '4.3', 'merksatz', 'Flachriemen: Aufbau und gewölbte Scheibe', 'Drei Schichten: Lauffläche (Gummi, Chromleder oder Polyurethan), Zugschicht (Polyamid oder Polyestercord), Deckschicht (Gewebe oder Chromleder). Die Scheibe ist leicht gewölbt. So bleibt der Riemen in der Mitte.', { bild: 'mw-rk-flach' }),
  w('zahn', '4.3', 'merksatz', 'Zahnriemen', 'Die Zähne greifen in die Scheibe: kein Schlupf, feste Winkellage, kleine Vorspannung, kleine Lagerlast. Zähne trapezförmig oder halbrund, auf einer oder auf beiden Seiten. Beispiele: Nockenwelle, Hauptspindel, 3D-Drucker.', { bild: 'mw-rk-zahnriemen' }),
  w('rollenkette', '4.4', 'bild', 'Rollenkette: Teile', '1 Aussenlasche und 2 Innenlasche: Vergütungsstahl, z. B. 42CrMo4 oder C45E. 3 Kettenbolzen: legierter Einsatzstahl, z. B. 16MnCr5. 4 Büchse und 5 Rolle: Stahl oder Kunststoff. 6 Kettenteilung in mm oder Zoll. Die Rolle rollt an der Zahnflanke ab. Das gibt wenig Reibung.', { bild: 'mw-rk-rollenkette' }),
  w('kettentrieb', '4.4', 'bild', 'Kettentrieb: Räder, Spanner, Führung', '1 treibendes Rad, meist mit ungerader Zähnezahl: Der Verschleiss verteilt sich. 2 Kettenspanner im Leertrum: Eine lose Kette rasselt und verschleisst. 3 Kettenführung: Schiene gegen Schwingungen. Schlupffrei, Wirkungsgrad um 98 % (Machine World), Richtwert im TB 0,90. FK: Lasttrum oben, Leertrum 1 % bis 2 % Durchhang.', { formel: 'i = z_2 : z_1', bild: 'mw-rk-kettentrieb' }),
  w('bolzenkette', '4.4', 'begriff', 'Bolzenketten', 'Nur Laschen und Bolzen, keine Rollen. <b>Zahnkette:</b> Laschen mit Zähnen, leiser Antrieb. <b>Flyerkette</b> (Bild): viele Laschen nebeneinander, zum Heben, z. B. am Stapler. <b>Gallkette:</b> Der Zahn greift direkt am Bolzen an, nur für langsame Antriebe.', { bild: 'mw-rk-flyer' }),
  w('vergleich', '4.4', 'bild', 'Riemen und Kette im Vergleich', 'Schlupf gibt es nur mit Reibung. Riemen sind leise und dämpfen. Die Kette überträgt viel Kraft, braucht aber Öl und ist lauter. Grösste Übersetzung nach Machine World: Flachriemen 6 : 1, Keilriemen 10 : 1, Zahnriemen 15 : 1, Kette mehr als 15 : 1. Das FK nennt für Flachriemen aus Kunststoff bis 20 : 1.', { bild: 'mw-rk-tabelle' }),
  w('piv', '4.4', 'bild', 'PIV-Getriebe', 'Stufenloses Getriebe mit Lamellenkette. Die Kegelscheiben haben radiale Rillen. Die Lamellen schieben sich quer in die Rillen: Formschluss, kein Schlupf. Rücken die Scheiben zusammen, läuft die Kette weiter aussen. Das andere Scheibenpaar geht gleichzeitig auseinander.', { bild: 'mw-rk-piv' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'mw-rk-polyv': () => B.profil('polyv'),
  'mw-rk-reibung': () => B.reibung(),
  'mw-rk-spannrolle': () => B.trieb({ x1: 150, x2: 460, rolle: 'oben', a1: 'α_1', pfeil: false }),
  'mw-rk-trum': () => B.trieb({ beide: true, t1: 'treibend', oben: 'Leertrum F_2', unten: 'Zugtrum F_1', h: 330 }),
  'mw-rk-keil': () => B.keilkraft(),
  'mw-rk-flach': () => B.profil('flach'),
  'mw-rk-zahnriemen': () => B.zahnriemen(),
  'mw-rk-rollenkette': () => B.rollenkette({ nummern: true }),
  'mw-rk-kettentrieb': () => B.kettentrieb({ spanner: 'oben', schiene: true, nummern: true }),
  'mw-rk-flyer': () => B.bolzenkette('flyer'),
  'mw-rk-tabelle': () => B.tabelle(true),
  'mw-rk-piv': () => B.piv(57),
};
