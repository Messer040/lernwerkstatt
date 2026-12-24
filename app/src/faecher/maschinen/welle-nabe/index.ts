// Kapitel «Welle-Nabe-Verbindungen und Stifte» (Buchpaket P36, 11.12.2026; Abgleich Machine World Kap. 2.3–2.4 im Paket P58, 12.12.2026).
// Formelzeichen wie Rechenbuch Metall S. 181 und Tabellenbuch S. 233 (Passfeder), Fachkunde S. 439 und Tabellenbuch S. 44 (Scherung).
// Darstellung von Keilwellen und Zahnwellen auf der Zeichnung: Kapitel «Federn und Keilwellen darstellen» (zeichnung/federn-keilwellen).
// Kegelpressverband: Kapitel «Kegel», Querpressverband: Kapitel «Pressverband», Stift-Bezeichnungen: Kapitel «Normbezeichnungen».
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { PROBETEST } from './probetest';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

export const welleNabe: Kapitel = {
  id: 'welle-nabe',
  title: 'Welle-Nabe-Verbindungen, Stifte und Bolzen',
  kurz: 'Passfeder (Tabelle, tragende Länge, Flächenpressung), Keil, Scheibenfeder, Keil-, Zahn- und Polygonwelle, Spannelemente, Stiftarten, Stiftpassung und Scherung, Bolzen',
  formeln: [
    { name: 'Umfangskraft am Fugendurchmesser', f: eq(`${f('F_u')} = ${m('M_t')} · 2 : ${l('d_1')}`), g: 'aus M_t = F_u · d_1 : 2. M_t in N·m, d_1 in m → F_u in N (Rechenbuch S. 181, Tabellenbuch S. 233)' },
    { name: 'Tragende Länge', f: `${eq(`${l('l_tr')} = ${l('l')} − ${l('b')}`)} (Form A, C) · ${eq(`${l('l_tr')} = ${l('l')}`)} (Form B)`, g: 'runde Stirnflächen tragen nicht' },
    { name: 'Tragende Höhe', f: `Nabe: ${eq(`${l('h_tr')} = ${l('h')} − ${l('t_1')}`)} · Welle: ${eq(`${l('h_tr')} = ${l('t_1')}`)}`, g: 'kritisch ist die Nabennut (kleinste Tragfläche)' },
    { name: 'Vorhandene Flächenpressung', f: eq(`p_vorh = ${f('F_u')} : (${l('h_tr')} · ${l('l_tr')})`), g: 'p in N/mm², F_u in N, h_tr und l_tr in mm' },
    { name: 'Spannungsnachweis', f: eq('p_zul = R_e : v ≥ p_vorh'), g: 'Teil (Welle, Nabe, Feder) mit dem kleinsten p_zul zählt. v Sicherheitszahl. Tabellenbuch: R_m (R_e) : v' },
    { name: 'Passfeder aus der Tabelle', f: 'd_1 über … bis → b, h, t_1, t_2, l von … bis', g: 'Tabellenbuch S. 253 (DIN 6885-1). Bezeichnung: Passfeder DIN 6885-A 12 × 8 × 56 (Form, b × h × l)' },
    { name: 'Nutpassung Passfeder', f: 'fester Sitz: Welle P9, Nabe P9 · leichter Sitz: Welle N9, Nabe JS9', g: 'fest bei wechselnder Belastung, leicht = leicht montierbar (Tabellenbuch S. 253). Normen-Auszug Tab. 277/3 und Machine World S. 45 nennen dazu die lose Verbindung H9/H9 (Gleitsitz, verschiebbare Nabe)' },
    { name: 'Keil', f: 'Neigung 1 : 100 (Normen-Auszug: Anzug 1 %)', g: 'DIN 6886 Form A Einlegekeil, Form B Treibkeil, DIN 6887 Nasenkeil. Trägt oben und unten, Seiten mit Spiel. Vorgespannter Formschluss, Unwucht, Drehzahl höchstens etwa 1200 min⁻¹ (Machine World S. 47)' },
    { name: 'Kraft am Querstift', f: eq(`${f('F')} = 2 · ${m('M')} : ${l('d_W')}`), g: 'Fachkunde S. 439. Je Querschnitt trägt F : n' },
    { name: 'Scherspannung', f: eq(`τ_a = ${f('F')} : (n · S)`), g: 'S = π · d² : 4 Stiftquerschnitt, n Anzahl Querschnitte (Querstift: 2)' },
    { name: 'Mindestdurchmesser Stift', f: `${eq(`S_erf = ${f('F')} : (τ_a zul · n)`)} · ${eq(`${l('d')} = √(4 · S_erf : π)`)}`, g: 'τ_a zul ungehärtet: ruhend 80, schwellend 60, wechselnd 40 N/mm²' },
    { name: 'Flächenpressung in der Bohrung', f: eq(`p = ${f('F')} : A`), g: 'A = d · s projizierte Fläche. p_zul z. B. S235 70, E295 75, EN-GJL-150 50 N/mm² (schwellend)' },
    { name: 'Kegelstift', f: eq(`D = ${l('d')} + ${l('l')} : 50`), g: 'Verjüngung 1 : 50, Nenndurchmesser d = kleiner Durchmesser' },
    { name: 'Wirksame Querschnittsfläche', f: eq(`S = n · π · ${l('d')}² : 4`), g: 'n = 1 einschnittig, n = 2 zweischnittig (Querstift, Gabel). Machine World S. 36' },
    { name: 'Spannstift: Wanddicke', f: `leicht ${eq(`s ≈ 0,1 · ${l('d')}`)} · schwer ${eq(`s ≈ 0,2 · ${l('d')}`)}`, g: 'Faustregel Machine World S. 38. Genaue Werte: Tabellenbuch S. 249 (ISO 13337 leicht, ISO 8752 schwer). Bohrung H12' },
    { name: 'Bolzen', f: 'Bolzen h11 · Bohrung H11, H8 oder D10', g: 'kurze Achse, kein Drehmoment, axial sichern (Scheibe und Splint). ISO 2340 ohne Kopf, ISO 2341 mit Kopf; Form A ohne, Form B mit Splintloch (Tabellenbuch S. 250)' },
  ],
  karten: [
    { id: 'arten', title: 'Arten von Welle-Nabe-Verbindungen', ziel: 'Du ordnest Passfeder, Keil, Keil-, Zahn- und Polygonwelle und Spannelemente nach Form- und Kraftschluss und wählst die passende Verbindung.' },
    { id: 'passfeder', title: 'Passfeder: Tabelle und Masse', ziel: 'Du liest b, h, t_1, t_2 aus dem Tabellenbuch, kennst die Formen A, B, C und berechnest l_tr und h_tr.', hilfreich: ['arten'] },
    { id: 'pressung', title: 'Passfeder: Flächenpressung', ziel: 'Du berechnest F_u und p_vorh, machst den Spannungsnachweis und bestimmst die nötige Länge.', hilfreich: ['passfeder'] },
    { id: 'stifte', title: 'Stifte und Scherung', ziel: 'Du unterscheidest die Stiftarten, liest ihre Bezeichnung, ordnest sie Passstift, Befestigungsstift, Sicherungselement und Bauelement zu und weist Querstifte auf Abscherung nach.' },
    { id: 'bolzen', title: 'Bolzen', ziel: 'Du kennst Eigenschaften und Toleranzen von Bolzen, liest ihre Bezeichnung und die Masse im Tabellenbuch und sicherst sie mit Scheibe und Splint.', hilfreich: ['stifte'] },
    { id: 'probetest', title: 'Probetest: Angewandte Fachkenntnisse', ziel: 'Du löst mehrteilige Aufgaben an einer Baugruppe: Grundfunktionen, Spannsatz aus dem Katalog und Abscherkraft am Spannstift.', hilfreich: ['arten', 'stifte'] },
    { id: 'klausur', title: 'Probeklausur Stifte und Welle-Nabe (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Verbindungen einteilen, Passfeder wählen und nachrechnen, Keil, Profilwellen, Stifte, Abscherung und Bolzen nach Machine World 2.3 und 2.4.' },
  ],
  begriffe: [
    { wort: 'Welle-Nabe-Verbindung', erkl: 'Verbindet eine Nabe (Zahnrad, Riemenscheibe, Kupplung) drehfest mit der Welle, damit das Drehmoment übertragen wird.', frage: 'Wie heisst jede Verbindung, die ein Zahnrad drehfest mit seiner Welle verbindet?' },
    { wort: 'Passfeder', erkl: 'Rechteckiger Mitnehmer in Wellen- und Nabennut. Trägt nur an den Seitenflächen, am Rücken ist Spiel.', frage: 'Wie heisst der Mitnehmer in zwei Nuten, der nur an den Seiten trägt und am Rücken Spiel hat?', falle: 'Nicht für Stösse: Die Seitenflächen verformen sich plastisch.', bild: () => B.profil('passfeder', { name: true }) },
    { wort: 'Tragende Länge', erkl: 'l_tr: Teil der Passfederlänge, der Kraft überträgt. Form A: l − b, Form B: l.', frage: 'Wie heisst l_tr, der Teil der Passfederlänge, der wirklich trägt?', falle: 'Bei Form A die runden Enden mitrechnen.' },
    { wort: 'Keil', erkl: 'Mitnehmer mit Neigung 1 : 100 am Rücken. Wird eingetrieben und verspannt Welle und Nabe. Gibt Unwucht.', frage: 'Wie heisst der Mitnehmer mit Neigung 1 : 100, der eingetrieben wird?', bild: () => B.profil('keil', { name: true }) },
    { wort: 'Scheibenfeder', erkl: 'Halbrunde Scheibe in einer tiefen Wellennut. Einfache Montage, schwächt die Welle stark.', frage: 'Wie heisst die halbrunde Feder, die oft auf kegeligen Wellenenden sitzt?', bild: () => B.profil('scheibenfeder', { name: true }) },
    { wort: 'Keilwelle', erkl: 'Welle mit mehreren Keilen mit geraden Flanken. Grosse Momente, Nabe axial verschiebbar. Darstellung: Kapitel «Federn und Keilwellen darstellen».', frage: 'Welches Profil mit geraden Flanken trägt Schieberäder im Getriebe?', bild: () => B.profil('keilwelle', { name: true }) },
    { wort: 'Zahnwelle', erkl: 'Viele feine Zähne (Evolventen- oder Kerbverzahnung). Gut für Stösse, Winkellage schrittweise verstellbar.', frage: 'Welche Profilwelle mit vielen feinen Zähnen eignet sich für stossartige Last?', bild: () => B.profil('zahnwelle', { name: true }) },
    { wort: 'Innenzentrierung', erkl: 'Keilwelle und Keilnabe zentrieren am Innendurchmesser. Für genauen Rundlauf, z. B. bei Werkzeugmaschinen. Für Stösse und wechselnde Momente: Flankenzentrierung.', frage: 'Welche Zentrierung einer Keilwelle wählt man für genauen Rundlauf an Werkzeugmaschinen?' },
    { wort: 'Treibkeil', erkl: 'Keil DIN 6886 Form B: wird zwischen Welle und Nabe eingetrieben. Form A (Einlegekeil) wird in die Wellennut gelegt, die Nabe aufgetrieben.', frage: 'Wie heisst der Keil DIN 6886 Form B, der zwischen Welle und Nabe eingeschlagen wird?' },
    { wort: 'Polygonwelle', erkl: 'Gerundetes, unrundes Profil ohne Nut. Selbstzentrierend und praktisch ohne Kerbwirkung.', frage: 'Welche Welle-Nabe-Verbindung ist kerbwirkungsfrei und selbstzentrierend?', bild: () => B.profil('polygon', { name: true }) },
    { wort: 'Kraftschluss', erkl: 'Druck in der Fuge und Reibung übertragen das Moment, z. B. Spannelemente, Klemmnabe, Pressverband.', frage: 'Wie heisst die Übertragung über Druck und Reibung, ohne Nut in der Welle?', bild: () => B.profil('klemm', { name: true }) },
    { wort: 'Passstift', erkl: 'Stift zur Lagesicherung: Teile passen nach dem Zerlegen wieder genau. Meist Zylinderstift m6 in H7.', frage: 'Wie heisst ein Stift, der die Lage von zwei Teilen sichert?' },
    { wort: 'Kegelstift', erkl: 'Stift mit Verjüngung 1 : 50. Nenndurchmesser = kleiner Durchmesser. Wird eingetrieben.', frage: 'Welcher Stift hat eine Verjüngung von 1 : 50?', bild: () => B.kegelstift({ d: 'd', l: 'l', D: 'd + l : 50' }) },
    { wort: 'Bolzen', erkl: 'Kurze Achse zum beweglichen Verbinden von Maschinenteilen. Überträgt kein Drehmoment, Toleranz meist h11, muss axial gesichert werden.', frage: 'Wie heisst die kurze Achse, die Gabel und Lasche eines Gelenks beweglich verbindet?', merk: 'ISO 2340 ohne Kopf, ISO 2341 mit Kopf. Form B = mit Splintloch.', bild: () => B.bolzenVerbindung({ namen: true }) },
    { wort: 'Kerbstift', erkl: 'Stift mit drei Kerbwulstpaaren am Umfang (120° versetzt). Sie verformen sich beim Eintreiben. Kein Ausreiben, rüttelfest.', frage: 'Welcher Stift hat drei Kerbwulstpaare und sitzt ohne Ausreiben rüttelfest in der Bohrung?' },
    { wort: 'Spannstift', erkl: 'Geschlitzte Hülse aus Federstahl. Bohrung H12, kein Ausreiben, rüttelfest, mehrfach verwendbar. Leichte (ISO 13337) und schwere Ausführung (ISO 8752).', frage: 'Welcher geschlitzte Stift aus Federstahl sitzt federnd in einer Bohrung H12?' },
    { wort: 'Abscherstift', erkl: 'Stift als Sollbruchstelle: Er schert bei Überlast ab und schützt teure Bauteile.', frage: 'Wie heisst ein Stift, der bei Überlast absichtlich bricht?' },
  ],
  erkl: {
    lesen: [
      'Blau: Welle. Grau schraffiert: Nabe im Schnitt. Gelb: Passfeder, Keil oder Stift.',
      'Blau beschriftet: Längen wie b, h, t_1, t_2, d_1, l und l_tr.',
      'Grün: das Drehmoment M_t. Magenta: die Umfangskraft F_u oder die Kraft am Stift.',
      'Orange: die tragende Fläche (h_tr) oder die Scherflächen des Stifts.',
    ],
    alltag: 'Das Kettenrad am Velo-Tretlager oder das Zahnrad im Getriebe: Eine Passfeder in einer Nut nimmt das Rad mit, wenn die Welle dreht.',
    falle: 'Bei Form A die runden Enden mittragen lassen (richtig: l_tr = l − b) und in der Nabe mit h statt mit h − t_1 rechnen.',
    test: 'F_u = M_t · 2 : d_1, p_vorh = F_u : (h_tr · l_tr), p_zul = R_e : v ≥ p_vorh. Querstift: F = 2 · M : d_W, τ_a = F : (2 · S).',
  },
  aufgaben: [...AUFGABEN, ...PROBETEST, ...KLAUSUR, ...ABWECHSLUNG],
};
