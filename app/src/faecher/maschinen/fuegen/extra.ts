// Formeln ohne Zahlen, «Nachschlagen», Bild-Erklärung und Karteikarten zum Kapitel «Fügen: Schweissen, Löten, Kleben».
// Quellen: Fachkunde Metall S. 235–260, Tabellenbuch Metall S. 397–412, Rechenbuch Metall S. 257–259, 289,
// Normen-Auszug S. 192–197. Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';

// Rechenaufgaben: Formel ohne Zahlen. Auswahlaufgaben: leere Liste.
export const FORMELN: Record<string, string[]> = {
  fg1: [], fg2: ['F_R = μ · F_N · n'], fg3: ['F_N = F_R : (μ · n)'], fg4: [], fg5: [],
  fg6: [], fg7: [], fg8: [], fg9: [], fg10: ['R_e = 10 · Kennziffer'], fg11: [], fg12: [], fg13: [],
  fg14: ['A = a² · tan(α/2)', 'V_S = A · L'], fg15: ['A = t² · tan(α/2) + t · b', 'V_S = A · L'],
  fg16: ['ℓ_E = ℓ − 30 mm', 'V_E = π · d² : 4 · ℓ_E', 'Z = V_S : V_E'], fg17: ['Z = L · z_s'],
  fg18: ['V_S = b · t · L', 'm = V · ρ'], fg19: ['L = π · (D + d)', 'Z = L · z_s'], fg20: ['L = n · 2 · (b + h)'],
  fg21: ['A_X = 2 · (t/2)² · tan(α/2) + t · b'], fg22: [], fg23: ['m = A · L · ρ'],
  fg24: [], fg25: [], fg26: ['V_Gas = V · p', 't = V_Gas : Q'], fg27: ['Δp = Q · t : V', 'p = p_0 − Δp'], fg28: [], fg29: [],
  fg30: [], fg31: ['s = (D − d) : 2'], fg32: ['τ = F : (b · l_ü)'], fg33: ['l_ü = F : (b · τ_zul)'], fg34: [], fg35: [],
  fg36: ['F_B = τ_B · b · l_ü', 'F_zul = F_B : ν'], fg37: ['l_ü = F · ν : (τ_B · b)'], fg38: [], fg39: [], fg40: [], fg41: [],
};

const w = (id: string, buch: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `fg-${id}`, thema: 'Fügen: Schweissen, Löten, Kleben', art, titel, text, kapitel: 'fuegen', quelle: `${buch}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const FK = 'Fachkunde Metall S. ';
const TB = 'Tabellenbuch Metall S. ';
const RB = 'Rechenbuch Metall S. ';

export const WISSEN: Wissen[] = [
  w('schluss', FK + '235–237', 'begriff', 'Fügeverfahren nach der Wirkungsweise',
    'Formschlüssig: Formen greifen ineinander (Passfeder, Stift, Keilwelle, Niet). Kraftschlüssig: Reibung durch Aufeinanderpressen (Schraube, Klemme, Kegel). Vorgespannt formschlüssig: zuerst Reibung, dann Form (Keil). Stoffschlüssig: Kohäsion und Adhäsion (Schweissen, Löten, Kleben). Dazu: fest oder beweglich, lösbar oder unlösbar.',
    { formel: 'F_R = μ · F_N · n', bild: 'fg-schluss' }),
  w('naht', RB + '257–258', 'formel', 'Nahtquerschnitt und Elektrodenbedarf',
    'Kehlnaht 90°: A = a². V-Naht: A = t² · tan(α/2) + t · b (Tabellenbuch S. 402: Dicke t, Spalt b). Volumen V_S = A · L. Nutzbare Elektrodenlänge ℓ_E = ℓ − 30 mm, V_E = π · d² : 4 · ℓ_E, Z = V_S : V_E (aufrunden). Aus Tabelle: Z = L · z_s pro Lagenart (alle Lagen dieser Art zusammen). Das Rechenbuch S. 257 schreibt für die V-Naht a und s.',
    { formel: 'A = t² · tan(α/2) + t · b', bild: 'fg-vnaht' }),
  w('verfahren', FK + '248, 260, ' + TB + '397–398', 'merksatz', 'Schweissverfahren und Prozessnummern',
    '111 Lichtbogenhand, 131 MIG, 135 MAG, 141 WIG, 15 Plasma, 21 Punkt, 22 Rollennaht, 23 Buckel, 311 Gas (Sauerstoff-Acetylen), 42 Reib, 52 Laserstrahl. Schmelzschweissen: über den Schmelzpunkt erwärmen. Pressschweissen: teigig erwärmen und zusammenpressen.'),
  w('schutzgas', FK + '253–255, ' + TB + '397–400', 'merksatz', 'MIG, MAG, WIG',
    'MAG: abschmelzende Drahtelektrode, aktives Gas (CO₂, M21 = Argon + CO₂) für unlegierte und legierte Stähle. MIG: gleiches Gerät, inertes Gas (Argon, Helium) für Aluminium und NE-Metalle. WIG: nicht abschmelzende Wolframelektrode, Zusatzstab von Hand, Argon; für Dünnblech und hochwertige Nähte. Aluminium WIG mit Wechselstrom.',
    { bild: 'fg-mag' }),
  w('position', TB + '398, ' + FK + '249', 'begriff', 'Schweisspositionen ISO 6947',
    'PA Wanne, PB Horizontal (Kehlnaht von oben), PC Quer, PD Horizontal-Überkopf, PE Überkopf, PF Steigen, PG Fallen. Am einfachsten ist PA.'),
  w('gasflaschen', TB + '400, 406–407, ' + FK + '256', 'bild', 'Gasflaschen: Kennfarbe der Schulter',
    'Sauerstoff weiss (früher blau), Acetylen kastanienbraun, Wasserstoff rot, Argon dunkelgrün, Helium braun, Argon-CO₂-Gemisch leuchtend grün, Kohlendioxid grau, Stickstoff schwarz. Verbindlich ist der Gefahrgutaufkleber; die Schulterfarbe hilft im Notfall. Mantel nicht genormt (meist grau). Regel für andere Gase: gelb giftig, rot entzündbar, hellblau oxidierend, leuchtend grün inert.',
    { bild: 'fg-flaschen' }),
  w('gasvorrat', TB + '40, 400, ' + FK + '256', 'formel', 'Gasvorrat und Arbeitsdruck',
    'Gasvorrat vereinfacht V_Gas = V · p (50 l · 200 bar = 10 m³). Brenndauer t = V_Gas : Q. Acetylen ist gelöst: Inhalt in kg, nicht aus dem Druck. Arbeitsdruck beim Gasschweissen: Sauerstoff 2,5 bar, Acetylen 0,25 bis 0,5 bar. Sauerstoff-Armaturen öl- und fettfrei.',
    { formel: 'V_Gas = V · p' }),
  w('loeten', FK + '242–246, ' + TB + '408–410, Normen-Auszug S. 192–194', 'merksatz', 'Löten: weich, hart, Lötspalt',
    'Nur das Lot schmilzt, der Grundwerkstoff wird benetzt. Weichlöten unter 450 °C (S-…), Hartlöten über 450 °C (B-…), Hochtemperaturlöten über 900 °C unter Schutzgas oder Vakuum. Lötspalt 0,05 bis 0,2 mm (Kapillarwirkung), breiter = Lötfuge. Flussmittel lösen Oxide; Reste entfernen. Überlappung höchstens etwa 5 · s.',
    { formel: 'τ = F : (b · l_ü)', bild: 'fg-kapillar' }),
  w('kleben', FK + '240–241, ' + TB + '411–412', 'merksatz', 'Kleben: Regeln und Rechnung',
    'Flächen trocken, sauber, fettfrei, leicht aufgeraut. Schicht 0,1 bis 0,3 mm. Überlappung 5 bis 20 · s. Auf Abscherung oder Druck beanspruchen, Schälen vermeiden. Bruchkraft F = τ_B · b · l_ü; breiter kleben bringt mehr als länger. Klebstoffe nach Aushärtung, Betriebstemperatur und Zugscherfestigkeit wählen (TB S. 411).',
    { formel: 'F_B = τ_B · b · l_ü', bild: 'fg-kleben' }),
  w('symbole', TB + '127–130 (gedruckte Ausgabe), Normen-Auszug S. 196–197', 'merksatz', 'Schweiss-, Löt- und Klebesymbole',
    'Wie man Nähte und Klebungen auf der Zeichnung angibt (Pfeillinie, Bezugslinie, Symbole, a und z): Kapitel «Schweissnähte» in Zeichnungstechnik.', { kapitel: 'fuegen' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'fg-schluss': () => B.schluss({ art: 'form', namen: true }),
  'fg-vnaht': () => B.nahtQuer({ art: 'V', t: 10, s: 2, alpha: 60, lab: { t: 't', s: 'b', alpha: 'α' } }),
  'fg-mag': () => B.brenner({ art: 'MAG', namen: true }),
  'fg-flaschen': () => B.flaschen({ gase: ['sauerstoff', 'acetylen', 'argon', 'arco2', 'co2'] }),
  'fg-kapillar': () => B.kapillar({ namen: true }),
  'fg-kleben': () => B.ueberlapp({ art: 'kleben' }),
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Schraffierte Flächen: Bleche im Schnitt. Beige mit Punkten: Schweissgut. Blau: Masse (a, s, α, l_ü, b). Magenta: Kräfte.', 'Gasflaschen: Farbe der Schulter wie im Tabellenbuch, Mantel meist grau.', 'Dunkelblaue Blueprint-Bilder zeigen Brenner und den Lötspalt von innen.'],
  alltag: 'Löten ist wie Honig zwischen zwei Glasplatten: In einem engen Spalt kriecht er von selbst hinein. Kleben ist wie ein Pflaster: Es hält, solange man nicht vom Rand her abzieht.',
  falle: 'Bei der Kehlnaht ist a die Höhe des Dreiecks, nicht der Schenkel: A = a², nicht a² : 2. Bei der V-Naht nimmt jede Flanke nur α/2. Elektroden immer aufrunden.',
  test: 'Schweissen: Werkstoff schmilzt. Löten: nur das Lot schmilzt (weich < 450 °C < hart). Kleben: Adhäsion und Kohäsion, auf Abscherung beanspruchen.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst das Fügen, bei dem Kohäsions- und Adhäsionskräfte die Teile zusammenhalten?', 'Stoffschluss', 'Schweissen, Löten und Kleben sind stoffschlüssig und meist unlösbar.', { bild: () => B.schluss({ art: 'stoff', namen: true }) }),
  q('Wie heisst das Fügen, bei dem ineinander passende Formen die Kraft übertragen?', 'Formschluss', 'Beispiele: Passfeder, Stift, Keilwelle, Niet, Schnappverbindung.', { bild: () => B.schluss({ art: 'form', namen: true }) }),
  q('Wie heisst das Schutzgasschweissen mit abschmelzender Drahtelektrode und aktivem Gas für Stahl?', 'MAG-Schweissen', 'Metall-Aktivgas, Prozess 135. Gas z. B. M21 (Argon + CO₂).', { bild: () => B.brenner({ art: 'MAG', namen: true }), falle: 'MIG nimmt inertes Gas und ist für Aluminium.' }),
  q('Wie heisst das Schweissen mit nicht abschmelzender Wolframelektrode und Argon?', 'WIG-Schweissen', 'Prozess 141. Zusatzstab von Hand. Hochwertige Nähte, Dünnblech.', { bild: () => B.brenner({ art: 'WIG', namen: true }) }),
  q('Wie heisst der Querschnitt der Schweissnaht, aus dem man mit der Nahtlänge das Volumen rechnet?', 'Nahtquerschnitt A', 'Kehlnaht 90°: A = a². V-Naht: A = t² · tan(α/2) + t · b (Tabellenbuch: Dicke t, Spalt b).', { bild: () => B.nahtQuer({ art: 'V', t: 10, s: 2, alpha: 60, lab: { t: 't', s: 'b', alpha: 'α' } }) }),
  q('Welche Länge einer Stabelektrode kann man verschweissen, wenn 30 mm in der Zange bleiben?', 'Nutzbare Elektrodenlänge ℓ_E', 'ℓ_E = ℓ − 30 mm (Stummelverlust).', { bild: () => B.elektrode({}) }),
  q('Wie heisst der Zwischenraum unter 0,25 mm zwischen zwei Lötflächen, in den das Lot von selbst hineingezogen wird?', 'Lötspalt', 'Richtwert 0,05 bis 0,2 mm. Breiter: Lötfuge.', { bild: () => B.kapillar({ namen: true }) }),
  q('Wie heisst die niedrigste Werkstücktemperatur, bei der das Lot benetzt, fliesst und legiert?', 'Arbeitstemperatur', 'Darunter gibt es eine kalte Lötstelle. Über der maximalen Löttemperatur verzundert das Werkstück.'),
  q('Wie heisst das Mittel, das beim Löten die Oxidschicht löst und neue Oxidation verhindert?', 'Flussmittel', 'Reste nach dem Löten entfernen, sonst Korrosion.'),
  q('Welches Lötverfahren hat eine Arbeitstemperatur unter 450 °C?', 'Weichlöten', 'Lote S-…, z. B. S-Sn63Pb37 (183 °C). Über 450 °C: Hartlöten.'),
  q('Wie heisst die Beanspruchung, bei der eine Klebung vom Rand her aufgerissen wird?', 'Schälen', 'Nicht zulässig. Durch Bördeln, Falzen oder Nieten verhindern.', { bild: () => B.ueberlapp({ art: 'kleben', schaelen: true }) }),
  q('Wie heisst die Kraft, mit der ein Klebstoff an der Oberfläche des Fügeteils haftet?', 'Adhäsion', 'Gegenstück: Kohäsion = Zusammenhalt im Inneren der Klebschicht.'),
  q('Welcher Teil der Gasflasche zeigt mit seiner Farbe das Gas an (z. B. weiss für Sauerstoff)?', 'Flaschenschulter', 'Nach DIN EN 1089-3. Der Mantel ist nicht genormt.', { bild: () => B.flaschen({ gase: ['sauerstoff', 'acetylen', 'argon'] }) }),
  q('Welches Schweissverfahren erzeugt die Wärme durch ein drehendes Teil, das gegen ein ruhendes gedrückt wird?', 'Reibschweissen', 'Pressschweissverfahren, Prozess 42, für runde Teile wie Gelenkwellen.'),
];
