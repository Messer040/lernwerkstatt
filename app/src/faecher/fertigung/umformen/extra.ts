// Nachschlagen, Bilder und «Formel ohne Zahlen» zum Kapitel «Umformen und Schneiden» (Paket P47). Eigene Worte, nur Zahlenwerte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import * as VB from './vertiefen-bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `um-${id}`, thema, art, titel, text, kapitel: 'umformen', quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;
const T1 = 'Umformen', T2 = 'Tiefziehen', T3 = 'Scherschneiden', T4 = 'Strahlschneiden';

export const WISSEN: Wissen[] = [
  w('bereich', T1, 'merksatz', 'Umformbereich', 'Umgeformt wird im plastischen Bereich zwischen R_e (bzw. R_p0,2) und R_m. Nur zähe Werkstoffe mit grosser plastischer Dehnung sind gut umformbar, z. B. unlegierte Stähle und Al-Legierungen. Kaltumformen: Raumtemperatur, Kaltverfestigung, Zwischenglühen. Warmumformen: über der Rekristallisationstemperatur, kleinere Kräfte.', FK('111'), { bild: 'um-sd' }),
  w('gruppen', T1, 'begriff', 'Hauptgruppen der Umformverfahren', 'Biegeumformen (Abkanten, Schwenk-, Roll-, Walzbiegen). Zugdruckumformen (Tiefziehen, Durchziehen, Drücken). Druckumformen (Frei- und Gesenkformen, Eindrücken wie Rändeln, Durchdrücken wie Strang- und Fliesspressen). Zugumformen. Vorteile: ganzer Faserverlauf, höhere Festigkeit, kein Werkstoffverlust, günstig bei grossen Stückzahlen.', FK('111, 115, 119–120'), { bild: 'um-tiefziehen' }),
  w('schmieden', T1, 'merksatz', 'Schmieden und Fliesspressen', 'Schmiedetemperatur Baustahl ca. 1000 °C. Unter der Endschmiedetemperatur: Risse. Zu heiss: Stahl verbrennt. Mehr Kohlenstoff = schlechter schmiedbar. Gesenke halten 10 000 … 100 000 Teile. Fliesspressen: C10, Al, Cu, weiches CuZn; Wanddicken 0,1 … 1,5 mm.', FK('119–120')),
  w('maschinen', T1, 'merksatz', 'Umformmaschinen', 'Mechanische Pressen (Exzenter, Kurbel, Kniehebel): schnell, Kraft über den Hub nicht konstant, für Schneiden, Biegen, Prägen. Hydraulische Pressen: Kraft über den ganzen Hub konstant, für Tiefziehen, Fliess- und Strangpressen. Hämmer: Energie aus Gewicht und Fallhöhe, für Schmieden.', FK('121')),
  w('biegeverfahren', T1, 'begriff', 'Biegeverfahren', 'Freies Biegen (verschiedene Winkel ohne Werkzeugwechsel), V- und U-Gesenkbiegen (genauer, U oft mit Gegenhalter), Schwenkbiegen (kurze Schenkel, kratzfrei), Rollbiegen (Scharnier, Wulst), Walzbiegen (Kessel, grosse Radien).', TB('385'), { bild: 'um-schwenk' }),
  w('minradius', T1, 'merksatz', 'Mindestbiegeradius', 'Faustregel (Fachkunde): Stahl 1 × s, Kupfer 1,5 × s, Aluminium 2 × s, CuZn 2,5 × s; Rohre 1,5 … 2,5 × Rohr-⌀. Genau: Tabellenbuch DIN 6935-1 (S235JR, s bis 3 mm: quer 3, längs 3 mm; über 120° Biegewinkel den nächsthöheren Wert). Quer zur Walzrichtung darf man enger biegen.', `${FK('113')}, ${TB('386')}`),
  w('rueck', T1, 'formel', 'Rückfederung', 'Das Blech federt elastisch zurück. Darum überbiegen: α_1 = α_2 : k_R, r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s. k_R aus der Tabelle beim Verhältnis r_2 : s. Beispiel Rechenbuch: X12CrNi18-8, r_2 = 10, s = 2,5 → k_R = 0,95, α_1 = 94,7°, r_1 = 9,4 mm. Achtung: Für Al-Cu-Mg-Legierungen haben Fachkunde und Tabellenbuch sehr verschiedene k_R. Die Tabelle nehmen, die die Aufgabe nennt.', `${RB('245')}, ${TB('387')}, ${FK('113–114')}`, { formel: 'α_1 = α_2 : k_R', bild: 'um-rueck' }),
  w('zuschnitt', T2, 'formel', 'Zuschnittdurchmesser', 'Fläche des Zuschnitts = Fläche des Ziehteils (Blechdicke bleibt fast gleich). Zylinder ohne Rand: D = √(d² + 4 · d · h). Mit Rand: D = √(d_2² + 4 · d_1 · h). Halbkugel: D = √2 · d. Beispiel Tabellenbuch: d = 50, h = 30 → D = 92,2 mm.', `${TB('390')}, ${RB('247')}`, { formel: 'D = √(d² + 4 · d · h)', bild: 'um-napf' }),
  w('ziehverh', T2, 'formel', 'Ziehverhältnis und Ziehstufen', 'β_1 = D : d_1, β_2 = d_1 : d_2. Höchstwerte aus der Tabelle, z. B. DC04: β_1 = 2,0, β_2 = 1,3. Stufen rechnen: d_1 = D : β_1, d_2 = d_1 : β_2 … bis d_n ≤ d. Beispiel Rechenbuch: DC04, d = 50, h = 65 → D = 125, d_1 = 62,5, d_2 = 48 → 2 Züge.', `${RB('248')}, ${TB('391')}`, { formel: 'β_1 = D : d_1', bild: 'um-stufen' }),
  w('ziehspalt', T2, 'formel', 'Ziehspalt und Radien', 'w = s + k · √(10 · s), k: Stahl 0,07, Al 0,02, sonstige NE 0,04. Ziehring r_r = 0,035 · [50 + (D − d_st)] · √s, bei jedem Weiterzug 20 … 40 % kleiner. Stempel r_st = (4 … 5) · s. Zu enger Spalt: Risse. Zu weiter Spalt: Falten.', TB('390'), { formel: 'w = s + k · √(10 · s)', bild: 'um-werkzeug' }),
  w('ziehkraft', T2, 'formel', 'Tiefziehkraft und Niederhalterkraft', 'F_Z = π · (d_1 + s) · s · R_m · 1,2 · (β − 1) : (β_max − 1). F_N = π/4 · (D² − d_N²) · p mit d_N = d_1 + 2 · (r_r + w); p: Stahl 2,5, Cu-Leg. 2,0 … 2,4, Al-Leg. 1,2 … 1,5 N/mm². Beispiel Tabellenbuch: D = 210, d_1 = 140, s = 1, R_m = 380, β = 1,5, β_max = 1,9 → F_Z = 112 218 N.', TB('391'), { formel: 'F_Z = π · (d_1 + s) · s · R_m · 1,2 · (β − 1) : (β_max − 1)' }),
  w('ziehfehler', T2, 'merksatz', 'Fehler beim Tiefziehen', 'Risse am Boden: Werkstofffehler, Ziehspalt zu klein, Niederhalterkraft zu gross. Falten: Niederhalterkraft zu gering. Ziehriefen: Verschleiss am Ziehring, schlechte Schmierung, Ziehspalt zu klein. Hydromechanisch tiefziehen: ohne Matrize, grösseres Ziehverhältnis, auch kegelige Teile in einem Zug.', `${FK('116–117')}, ${TB('389')}`),
  w('schneidkraft', T3, 'formel', 'Schneidkraft und Schneidarbeit', 'F = S · τ_aB max mit S = l · s und τ_aB max ≈ 0,8 · R_m max. W = 2/3 · F · s (Kraft-Hub-Linie als Rechteck). Beispiel Fachkunde: Scheibe ⌀20, s = 5, R_m max = 560 → F ≈ 141 kN.', `${FK('123')}, ${TB('379')}`, { formel: 'F = S · τ_aB max', bild: 'um-krafthub' }),
  w('presse', T3, 'formel', 'Pressen: Arbeitsvermögen', 'W_D = F_n · H : 15 (Dauerhub, Nennkraft bei 30° Kurbelwinkel), W_E = 2 · W_D (Einzelhub). Einsatz nur, wenn F ≤ F_n und W ≤ W_D (bzw. W_E). Beispiel Rechenbuch: F_n = 250 kN, H = 30 mm → W_D = 500 N · m; W = 553 N · m → nicht im Dauerhub.', `${RB('250–251')}, ${TB('379')}`, { formel: 'W_D = F_n · H : 15', bild: 'um-presse' }),
  w('spalt', T3, 'formel', 'Schneidspalt', 'u aus der Tabelle nach Blechdicke und τ_aB, mit oder ohne Freiwinkel (2 … 5 % von s; Feinschneiden 0,5 %). Lochen: Stempel = Sollmass, Schneidplatte D = d + 2 · u. Ausschneiden: Schneidplatte = Sollmass, Stempel d = D − 2 · u. Zu grosser Spalt: rau, brüchig, starker Grat.', `${RB('239')}, ${TB('382')}, ${FK('123')}`, { formel: 'D = d + 2 · u', bild: 'um-spalt' }),
  w('werkzeuge', T3, 'begriff', 'Schneidwerkzeuge', 'Führung: ohne (grosse Teile, kleine Stückzahl), Plattenführung (mittlere bis hohe Stückzahl, Führungsplatte = Abstreifer), Säulenführung (am genauesten; Wälzführung für viele Hübe). Ablauf: Einverfahren-, Folge-, Gesamt- (Innen- und Aussenform in einem Hub, keine Lageabweichung), Fein- (gratfrei, doppelte Kraft) und Folgeverbundwerkzeug (Schneiden und Umformen).', FK('124–126')),
  w('streifen', T3, 'formel', 'Streifenausnutzung', 'B = b + 2 · a (Rechenbuch b + a_1 + a_2), V = ℓ + e, η = R · A : (V · B). Steg- und Randbreite aus der Tabelle nach Blechdicke und Steglänge; runde Teile: Zeile «bis 10 mm». Mehrreihig versetzt nutzt den Streifen besser, Seitenschneider kosten Abfall.', `${RB('241–243')}, ${TB('382–383')}`, { formel: 'η = R · A : (V · B)', bild: 'um-streifen' }),
  w('brenn', T4, 'begriff', 'Autogenes Brennschneiden', 'Heizflamme erwärmt auf Zündtemperatur (ca. 1200 °C, unter dem Schmelzpunkt), Schneidsauerstoff verbrennt den Stahl und bläst die Schlacke aus. Nur un- und niedriglegierte Stähle, 5 … 1000 mm. Markierungen senkrecht: richtig. Schräg: zu schnell. Schlackenbart unten: zu langsam.', `${FK('127')}, ${NA('200')}`, { bild: 'um-brenn' }),
  w('plasma-laser', T4, 'begriff', 'Plasma- und Laserschneiden', 'Plasma: Lichtbogen macht das Gas zu Plasma (Fachkunde bis ca. 30 000 °C, Normen-Auszug bis 50 000 °C), für legierte Stähle und NE-Metalle 1 … 100 mm, Fuge oben breiter. Laser: gebündeltes Licht, sehr glatter Schnitt; Schmelzschneiden mit N₂ oder Ar, Brennschneiden mit O₂; Stahl bis etwa 12 mm.', `${FK('128–129')}, ${NA('200–201')}`, { bild: 'um-laser' }),
  w('wasser', T4, 'begriff', 'Wasserstrahl und Vergleich', 'Wasser mit ca. 4000 bar, Strahl 0,1 … 0,5 mm, meist mit Quarzsand (AWJ). Alle Stoffe, keine Wärme, kein Verzug. Genauigkeit nach Normen-Auszug: Plasma ±0,3 … 3, Brennschneiden ±0,5 … 2, Wasser und Laser ±0,02 … 1, Drahterodieren ±0,001 … 0,1 mm.', `${FK('130')}, ${NA('200–203')}`, { bild: 'um-wasser' }),
  w('iso9013', T4, 'formel', 'Schnittqualität thermischer Schnitte (ISO 9013)', 'Gilt für Brenn-, Plasma- und Laserschneiden. Angabe an der Kontur oder über dem Schriftfeld, z. B. «ISO 9013-231»: 1. Ziffer = Bereich der Rechtwinkligkeits- oder Neigungstoleranz u, 2. Ziffer = Bereich der gemittelten Rautiefe Rz5, 3. Ziffer = Toleranzklasse der Grenzabmasse. u wird im Bereich A gemessen: Schnittdicke a ohne die angeschmolzenen Streifen Δa oben und unten. u = Grundwert + Faktor · a, Bereiche 1–3: 0,05 + 0,003 · a, 0,15 + 0,007 · a, 0,4 + 0,01 · a (mm). Rz5 nach Tabellenbuch: 10 + 0,6 · a, 40 + 0,8 · a, 70 + 1,2 · a, 110 + 1,8 · a (µm). Hinweis: Der Normen-Auszug hat für u 5 Bereiche (4: 0,8 + 0,02 · a, 5: 1,2 + 0,035 · a), das Tabellenbuch nur 4 (sein Bereich 4 = 1,2 + 0,035 · a). Für Rz5 druckt der Normen-Auszug 10 + 0,06 · a, 40 + 0,08 · a und 100 + 1,8 · a. Gerechnet wird nach Tabellenbuch. Grenzabmasse Toleranzklasse 1: Tabelle nach Dicke und Nennmass, z. B. s = 5 mm, Nennmass 35 … 125 mm: ± 0,4 mm.', `${NA('199–202')}, ${TB('405')}`, { bild: 'um-kante' }),
  w('wasser-q', T4, 'merksatz', 'Qualitätsstufen beim Wasserstrahlschneiden (SN 214001)', '5 Stufen, Q5 am feinsten, Q1 am gröbsten. Ra höchstens: Q5 3,2, Q4 6,3, Q3 12,5, Q2 25, Q1 50 µm. Winkelfehler u: Q5 < 0,05, Q4 < 0,10, Q3 < 0,20, Q2 < 0,30, Q1 > 0,30 mm. Je dicker das Werkstück, desto weniger feine Stufen sind erreichbar; die Schneidgeschwindigkeit bestimmt die Stufe stark. Angabe mit dem Oberflächensymbol (ISO 1302), z. B. «wasserstrahlgeschnitten Q3» und darunter «Ra 12,5». Drahterodieren: Toleranzen und Schnittqualität werden zwischen Hersteller und Anwender vereinbart.', `${NA('201')}, ${NA('203–204')}`, { bild: 'um-wasser-q' }),
  // Vertiefung um60 bis um74 (22.12.2026)
  w('biegeplan', T1, 'merksatz', 'Biegeteil planen: Reihenfolge', '1. Für jede Biegung r : s rechnen und v ablesen (Tabellenbuch S. 387). 2. L = Summe der Aussenmasse − alle v, auf ganze mm aufrunden. 3. Zuschnitt so auf die Tafel legen, dass die Biegelinien quer zur Walzrichtung liegen. Geht das nicht für alle, gilt für die anderen der Radius «längs». 4. Winkel und Radius am Werkzeug mit k_R rechnen. 5. Von aussen nach innen biegen: zuerst kurze Umschläge, sonst stösst der Stempel an der stehenden Seite an.', `${TB('386–387')}, ${FK('112–113')}, eigene Überlegung zur Reihenfolge`, { bild: 'um-cprofil' }),
  w('oeffnung', T1, 'merksatz', 'Öffnungswinkel und Biegewinkel', 'Der Öffnungswinkel β liegt zwischen den Schenkeln. Der Biegewinkel α sagt, wie weit das Blech aus der geraden Lage gebogen wird: α = 180° − β. Ein Haken mit β = 30° ist um 150° gebogen. Für Bogenlänge und Rückfederung zählt der Biegewinkel.', TB('387'), { bild: 'um-haken' }),
  w('faser', T1, 'begriff', 'Faserverlauf: umformen oder zerspanen', 'Gewalzter Stahl hat Fasern in Walzrichtung. Beim Schmieden folgen sie der Form und bleiben ganz. Beim Fräsen und Drehen werden sie an der Kontur durchgeschnitten. Darum hält ein Schmiedeteil wechselnde Lasten besser aus. Gleich beim Gewindewalzen: Fasern ganz, Gewinde kaltverfestigt, aber teurere Werkzeuge und längeres Rüsten als beim Gewindedrehen. Bild: A gefräst, B geschmiedet, C gegossen.', FK('111, 119, 171'), { bild: 'um-fasern' }),
  w('schmiedebereich', T1, 'merksatz', 'Schmiedebereich', 'Geschmiedet wird zwischen Anfangs- und Endschmiedetemperatur. Etwa abgelesen: 0,2 % C: 1200 … 830 °C, 0,6 % C: 1090 … 775 °C, 1,0 % C: 1010 … 750 °C. Mehr Kohlenstoff: tiefer und schmaler. Zu kalt: Risse. Zu heiss: Der Stahl verbrennt. Warnung: Verbindlich sind die Angaben des Stahlherstellers.', FK('119'), { bild: 'um-schmiede' }),
  w('fliesshoehe', T1, 'formel', 'Fliesspressen: Höhe und Grenzen', 'Volumen der Platine = Boden + Wand. h_i = D² · (h_0 − b) : (D² − d²). Grenzen: Wand 0,1 … 1,5 mm, Höhe bis 250 mm in einem Arbeitsgang, Länge bis 6 × Durchmesser (zylindrisch, sehr dehnbarer Werkstoff).', `${FK('120')}, ${RB('59–60')}`, { formel: 'h_i = D² · (h_0 − b) : (D² − d²)', bild: 'um-huelse' }),
  w('federn-nh', T2, 'formel', 'Gesamtziehverhältnis und Federn im Niederhalter', 'β_ges = β_1 · β_2 · β_3 = D : d_n. Jeden Zug einzeln mit seinem Höchstwert vergleichen. Drücken n Federn den Niederhalter: R = F_N : (n · s) je Feder. F_N aus dem Tabellenbuch: Stahl p = 2,5 N/mm². Warnung: Das Rechenbuch (S. 314) rechnet p_N mit einer eigenen Formel und kommt bei dünnem Blech auf viel kleinere Werte. Gerechnet wird nach Tabellenbuch, ausser die Aufgabe nennt die Formel.', `${TB('391')}, ${RB('313–314')}`, { formel: 'β_ges = D : d_n', bild: 'um-federn' }),
  w('verweis', T1, 'merksatz', 'Mehr dazu in anderen Kapiteln', 'Gestreckte Länge und Ausgleichswert beim Biegen: Physik › Biegen. Streckgrenze und Zugfestigkeit: Werkstofftechnik. Scherspannung τ_a = F : S: Werkstofftechnik › Festigkeit.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'um-sd': () => B.spannungDehnung(),
  'um-tiefziehen': () => B.verfahren('tiefziehen'),
  'um-schwenk': () => B.biegeverfahren('schwenk'),
  'um-rueck': () => B.biegeteil({ a2: 80, a1: 92, tA2: 'α_2', tA1: 'α_1', tR: 'r_2', tS: 's' }),
  'um-napf': () => B.napf(),
  'um-stufen': () => B.ziehstufen({ d: ['d_1', 'd_2'] }),
  'um-werkzeug': () => B.ziehwerkzeug({ w: 'w', rr: 'r_r' }),
  'um-krafthub': () => B.kraftHub(),
  'um-presse': () => B.presse(),
  'um-spalt': () => B.schneidwerkzeug({ u: 'u', zeigeSoll: true }),
  'um-streifen': () => B.streifen({ form: 'rund', reihen: 1, B: 'B', V: 'V', e: 'e', a: 'a' }),
  'um-brenn': () => B.strahlschneiden('brenn'),
  'um-laser': () => B.strahlschneiden('laser'),
  'um-wasser': () => B.strahlschneiden('wasser'),
  'um-kante': () => B.schnittkante(),
  'um-wasser-q': () => B.schnittAngabe({ oben: 'wasserstrahlgeschnitten Q3', unten: 'Ra 12,5' }),
  'um-cprofil': () => VB.cProfil({ B: 60, H: 40, c: 15, r: 2.5, s: 1.5 }),
  'um-haken': () => VB.garderobe({ s: 1.6, ro: 20, ru: 10, ao: 35, oeff: 30, l1: 30, l2: 55, l3: 20 }),
  'um-fasern': () => VB.fasern({ art: ['gefraest', 'geschmiedet', 'gegossen'] }),
  'um-schmiede': () => VB.schmiedeDiagramm(),
  'um-huelse': () => VB.fliessHuelse({ D: '⌀D', h0: 'h_0', w: 'w', b: 'b' }),
  'um-federn': () => VB.niederhalterFedern(),
};

/** Formel ohne Zahlen für Aufgaben, deren Lösungsweg mit Zahlen beginnt. Leere Liste = Tabellenwert, keine Formel. */
export const FORMELN: Record<string, string[]> = {
  um10: [],
  um11: ['r_min = Faktor · s'],
  um17: ['d_2 = d_1 + 2 · b', 'D = √(d_2² + 4 · d_1 · h)'],
  um21: ['w = s + k · √(10 · s)', 'r_r = 0,035 · [50 + (D − d_st)] · √s', 'd_r = 2 · w + d_st'],
  um22: ['β = D : d_1', 'F_Z = π · (d_1 + s) · s · R_m · 1,2 · (β − 1) : (β_max − 1)'],
  um23: ['d_N = d_1 + 2 · (r_r + w)', 'F_N = π/4 · (D² − d_N²) · p'],
  um27: ['l = π · d', 'S = l · s', 'τ_aB max = 0,8 · R_m max', 'F = S · τ_aB max'],
  um28: ['τ_aB max = 0,8 · R_m max', 'F = S · τ_aB max', 'W = 2/3 · F · s'],
  um29: ['W = 2/3 · F · s', 'W_D = F_n · H : 15'],
  um30: ['l = 4 · a + π · d', 'F = l · s · τ_aB max'],
  um31: ['W_D = F_n · H : 15', 'F = 3/2 · W_D : s', 'd = F : (π · s · τ_aB max)'],
  um34: ['D = d + 2 · u', 'a_1 = a − 2 · u'],
  um35: ['τ_aB = 0,8 · R_m'],
  um40: ['B = d + 2 · a', 'V = d + e', 'η = A : (V · B)'],
  um41: ['B = d + 2 · a', 'V = d + e'],
  um42: ['B = b + a_1 + a_2', 'V = ℓ + e', 'η = R · A : (V · B)'],
  um43: ['V = d + e', 'a_R = (d + e) · √3 : 2', 'B = d + a_R + 2 · a', 'η = R · A : (V · B)'],
  um47: ['L = 2 · (a + b) + n · π · d', 't = L : v'],
  um56: ['u = Grundwert + Faktor · a', 'Rz5 = Grundwert + Faktor · a'],
  um57: ['u = Grundwert + Faktor · a'],
  um59: [],
  um62: [],
  um68: [],
};
