// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Bohren, Senken, Reiben» (Paket P43). Eigene Worte, nur Zahlenwerte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import * as G from './gewinde-bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `bo-${id}`, thema, art, titel, text, kapitel: 'bohren', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'Bohren: Werkzeug', T2 = 'Bohren: Rechnen', T3 = 'Senken und Reiben', T4 = 'Gewinde und Tiefbohren';
const D22 = '2026-12-22';

export const WISSEN: Wissen[] = [
  w('teile', T1, 'begriff', 'Spiralbohrer: Teile', 'Schaft (wird gespannt), Spannuten (führen die Späne ab), Führungsfasen (führen in der Bohrung), zwei Hauptschneiden an der Spitze, Querschneide in der Mitte (quetscht nur). Der Bohrer wird zum Schaft hin leicht dünner (0,02 … 0,08 mm auf 100 mm), damit die Fasen weniger reiben.', FK('145'), { bild: 'bo-bohrer' }),
  w('typen', T1, 'merksatz', 'Bohrertypen N, H, W', 'N: Stahl bis R_m 1000 N/mm², Grauguss; Drall 19° … 40°, σ = 118°. H: spröde, kurzspanende Werkstoffe (Messing, Plexiglas); Drall 10° … 19°, σ = 118°. W: weiche, langspanende Werkstoffe (Aluminium, PA, PVC); Drall 27° … 47°, σ = 130°. Fachkunde nennt für H auch harte, hochfeste Werkstoffe.', `${TB('345')}, ${FK('145')}`, { bild: 'bo-typen' }),
  w('spitze', T1, 'merksatz', 'Spitzenwinkel', 'Normalfall 118°. Kleiner Winkel (90°): gute Zentrierung, mehr Verschleiss, für harte Kunststoffe. Grosser Winkel (130°, 140°): bessere Spanabfuhr bei weichen, zähen Werkstoffen, Bohrer verläuft eher. Richtiger Hinterschliff: Querschneide unter etwa 55° zu den Hauptschneiden.', FK('146')),
  w('wahl', T1, 'merksatz', 'Bohrer wählen', 'HSS-Spiralbohrer: ca. 0,2 … 20 mm, (2 … 10) · d tief, IT10, günstig. Vollhartmetall: ca. 1 … 20 mm, IT8 ins Volle, steif, auch gehärteter Stahl. Wendeschneidplatten-Vollbohrer: 12 … 60 mm, (2 … 4) · d tief, ±0,1 mm. Ab etwa 3 · d Tiefe innere Kühlschmierung.', `${TB('343')}, ${FK('147–148')}`),
  w('schnittdaten', T2, 'formel', 'Schnittdaten und Drehzahl', 'v_c und f aus der Tabelle (Startwert = mittlerer, fett gedruckter Wert). n = v_c : (π · d), v_f = n · f. Liegt d zwischen zwei Spalten, f anteilig einschalten. An der Stufenmaschine die nächstliegende Drehzahl wählen. Bei Bohrtiefen über 5 · d den Vorschub um etwa 25 % senken.', `${RB('220')}, ${TB('345, 349')}, ${FK('148')}`, { formel: 'n = v_c : (π · d)' }),
  w('kraft', T2, 'formel', 'Schnittkraft und Leistung beim Bohren', 'Je Schneide: h = f : 2 · sin (σ : 2), A = d · f : 4, F_c = A · k_c · C_1 · C_2 (k_c aus der Tabelle bei h oder k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>). P_c = z · F_c · v_c : 2, weil F_c in der Mitte der Schneide angreift. P_1 = P_c : η. Beispiel Tabellenbuch: 42CrMo4, d = 16 mm, f = 0,14 mm → F_c ≈ 4540 N, P_c ≈ 1,3 kW.', `${RB('221–222')}, ${TB('349')}`, { formel: 'F_c = A · k_c · C_1 · C_2', bild: 'bo-schneide' }),
  w('weg', T2, 'formel', 'Anschnitt und Vorschubweg', 'l_s = d : (2 · tan (σ : 2)), bei 118° etwa 0,3 · d. Durchgangsbohrung: L = l + l_s + l_a + l_u. Grundloch: L = l + l_s + l_a. Senken: L = l + l_a. Achtung: In der Schule heisst der Anschnitt auch l_a; im Rechenbuch ist l_a der Anlauf.', `${RB('223')}, ${TB('350')}`, { formel: 'L = l + l_s + l_a + l_u', bild: 'bo-bohrung' }),
  w('zeit', T2, 'formel', 'Hauptnutzungszeit', 't_h = L · i : (n · f). Beispiel Rechenbuch: 18 Bohrungen ⌀20 in 45 mm, v_c 25 m/min, f 0,25 mm → L = 52,8 mm, n = 398 1/min, t_h = 9,55 min. Mehrere Teile im Paket bohren spart Anschnitt, Anlauf und Überlauf.', RB('223–224'), { formel: 't_h = L · i : (n · f)' }),
  w('senken', T3, 'begriff', 'Senken', 'Planansenken: Auflagefläche (Sechskantschraube). Planeinsenken: zylindrische Vertiefung (Zylinderschraube). Profilsenken: kegelig (Senkschraube). Kegelsenker: 60° Entgraten, 75° Nietköpfe, 90° Senkschrauben, 120° Blechniete. Flach- und Kegelsenker mit Führungszapfen. v_c gleich oder kleiner als beim Bohren, Vorschub bis 50 % kleiner.', FK('153'), { bild: 'bo-senken' }),
  w('reiben', T3, 'begriff', 'Reiben', 'Aufbohren mit dünnem Span für Passbohrungen (bis IT6, Fachkunde bis IT5). Reibahle: Anschnitt (spant), Führung (Mass und Oberfläche), Hals, Schaft. Gerade Zähnezahl zum Messen, ungleiche Teilung gegen Rattern. Gerade Nuten für Grundlöcher und harte Werkstoffe, Linksdrall für Durchgangsbohrungen und unterbrochene Bohrungen. Handreibahle: langer Anschnitt. Maschinenreibahle: kurzer Anschnitt.', `${FK('154–155')}, ${TB('343')}`, { bild: 'bo-reibahle' }),
  w('reibzugabe', T3, 'merksatz', 'Reibzugabe und Schnittdaten', 'Reibzugabe am Durchmesser: Stahl 0,2 mm (bis 20 mm), 0,3 mm (darüber); NE-Metalle 0,3 bzw. 0,4 mm. v_c etwa halb so gross wie beim Bohren (Baustahl HSS 10 … 12 m/min). Arbeitsfolge: anbohren, vorbohren, Fase senken, reiben.', `${TB('347')}, ${FK('154')}`),
  w('verweis', T1, 'merksatz', 'Mehr zum Bohren in anderen Fächern', 'Gewindekernloch und Gewindefreistich: Zeichnungstechnik › Gewinde. Zentrierbohrungen: Zeichnungstechnik › Werkstückelemente. Lochkreis berechnen: Mathematik. Gemeinsame Formeln (n, v_c, k_c, t_h): Fertigungstechnik › Drehen.', 'Lernwerkstatt'),
  w('gewindebohren', T4, 'merksatz', 'Gewinde bohren: Ablauf', '1. Kernloch bohren (d − P, nie kleiner). 2. Mit 90° ansenken: Der Gewindebohrer schneidet besser an, die äusseren Gänge werden nicht herausgedrückt. 3. Gewinde bohren, Vorschub je Umdrehung = P. Von Hand bei langen Spänen immer wieder kurz zurückdrehen. Starr eingespannt auf der Maschine: Drehung und Vorschub synchronisieren.', `${FK('151')}, ${TB('344')}`, { formel: 'd_k = d − P', quelle: `${FK('151')}, ${TB('344')}, 22.12.2026`, datum: D22 }),
  w('gewindesatz', T4, 'begriff', 'Handgewindebohrer-Satz', 'Regelgewinde: Vorschneider, Mittelschneider, Fertigschneider. Erst der Fertigschneider schneidet das Gewinde ganz aus. Feingewinde und Whitworth-Rohrgewinde: nur Vor- und Fertigschneider, weil die Gewindetiefe kleiner ist. Maschinengewindebohrer: ein Schnitt.', FK('152'), { bild: 'bo-satz', quelle: `${FK('152')}, 22.12.2026`, datum: D22 }),
  w('grundloch', T4, 'formel', 'Grundloch mit Gewinde', 'Lochtiefe ohne Spitze t = b + e_1. Gewindeauslauf e_1: M5 4,2 · M6 5,1 · M8 6,2 · M10 7,3 · M12 8,3 · M16 9,3 mm. Kurzer Auslauf e_2 ≈ 0,625 · e_1, langer e_3 ≈ 1,6 · e_1. Die Bohrspitze (0,3 · d_k) kommt dazu.', TB('90'), { formel: 't = b + e_1', bild: 'bo-grundloch', quelle: `${TB('90')}, 22.12.2026`, datum: D22 }),
  w('gewindeformen', T4, 'merksatz', 'Gewindeformen', 'Spanlos: Der Werkstoff wird verdrängt und fliesst in die Zahnlücken. Die Fasern bleiben ganz, das Gewinde wird fester. Bedingungen: R_m bis 1200 N/mm², Bruchdehnung mindestens 8 %, Steigung bis 6 mm, grösser vorbohren, 1,5- bis 2-fache Antriebsleistung.', `${TB('344')}, ${FK('152')}`, { bild: 'bo-fasern', quelle: `${TB('344')}, ${FK('152')}, 22.12.2026`, datum: D22 }),
  w('gewindefraesen', T4, 'merksatz', 'Gewindefräsen', 'Kernloch bohren, 90° ansenken, eintauchen, 180°-Einfahrschleife, Helix (ein Umlauf = P), 180°-Ausfahrschleife, ausfahren. Vorteile: Mass einstellbar, Werkzeugbruch gibt nicht gleich Ausschuss, kleine Antriebsleistung, Rechts- und Linksgewinde mit einem Werkzeug, kurze Späne. Bild: A eintauchen, B Einfahrschleife, C Helix, D Ausfahrschleife.', TB('344'), { bild: 'bo-fraesweg', quelle: `${TB('344')}, 22.12.2026`, datum: D22 }),
  w('tiefbohren', T4, 'begriff', 'Tiefbohrverfahren', 'Einlippenbohrer: eine Schneide, Kühlschmierstoff innen hin, Späne aussen in der Nut zurück. BTA: Kühlschmierstoff aussen am Rohr hin, Späne im Rohr zurück (⌀6 … 1500 mm). Zweirohrsystem: hin zwischen den Rohren, zurück im inneren Rohr. Anbohren mit Bohrbuchse oder Pilotbohrung. Bohrtiefe bis 100 · D mit wenig Verlauf.', `${FK('150')}, ${TB('343')}`, { bild: 'bo-tiefbohren', quelle: `${FK('150')}, ${TB('343')}, 22.12.2026`, datum: D22 }),
  w('aufbohren', T4, 'begriff', 'Aufbohren', 'Vorgebohrte, gegossene oder gestanzte Löcher vergrössern. Verbessert Mass, Form, Lage und Oberfläche. Für den Aufbohrer (Spiralsenker) muss das Loch mindestens 70 % seines Durchmessers haben. v_c und f wie beim Bohren mit HSS.', FK('149'), { formel: 'd_vor ≥ 0,7 · D', bild: 'bo-aufbohren', quelle: `${FK('149')}, 22.12.2026`, datum: D22 }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'bo-bohrer': () => B.bohrer({ sigmaText: 'σ = 118°', f: 'f', n: 'n', d: 'd' }),
  'bo-typen': () => B.typen(),
  'bo-schneide': () => B.schneide({ h: 'h', fz: 'f_z', sigma: 'σ/2', fc: 'F_c', vc: 'v_c' }),
  'bo-bohrung': () => B.bohrung({ ls: 'l_s', la: 'l_a', l: 'l', lu: 'l_u', L: 'L', f: 'f', n: 'n' }),
  'bo-senken': () => B.senken('planeinsenken', { l: 'l', la: 'l_a' }),
  'bo-reibahle': () => B.reibahle({ hand: true }),
  'bo-satz': () => G.satz(['vor', 'mittel', 'fertig'], true),
  'bo-grundloch': () => G.grundloch({ m: 'M', b: 'b', e: 'e₁', sp: '0,3 · d_k' }),
  'bo-fasern': () => G.fasern(false, true),
  'bo-fraesweg': () => G.fraesweg(['ein', 'schleife', 'helix', 'aus']),
  'bo-tiefbohren': () => G.tiefbohren('einlippen'),
  'bo-aufbohren': () => G.aufbohren({ D: 'D', vor: 'd_vor' }),
};
