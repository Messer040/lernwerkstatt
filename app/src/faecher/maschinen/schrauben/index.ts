// Kapitel «Schraubenverbindungen» (Buchpaket P35, 11.12.2026).
// Formelzeichen wie Rechenbuch Metall S. 183–186 (F_B, S, σ_v, ν, μ). Andere Schreibweisen stehen dabei:
// Tabellenbuch S. 230 F_A für die Betriebskraft, Fachkunde S. 433 A_s für den Spannungsquerschnitt, Fachkunde S. 436 M_A = F_1 · l.
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW } from './aufgaben-mw';
import { PROBETEST } from './probetest';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

export const schrauben: Kapitel = {
  id: 'schrauben',
  title: 'Schraubenverbindungen',
  kurz: 'Schraubenarten und Muttern, Festigkeitsklasse, Betriebskraft und Spannungsquerschnitt, Vorspannkraft und Anziehdrehmoment, Reibschluss und Flächenpressung, Sicherungen gegen Lösen, Gestaltung',
  formeln: [
    { name: 'Festigkeitsklasse', f: `${eq('R_m = Z_1 · 100')} · ${eq('R_e = Z_1 · Z_2 · 10')}`, g: '8.8: R_m = 800 N/mm², R_e = 640 N/mm². Nichtrostend A2-70: R_m = 70 · 10 = 700 N/mm² (RB S. 183, FK S. 433)' },
    { name: 'Betriebskraft je Schraube', f: eq(`${f('F_B')} = ${f('F')} : n`), g: 'Tabellenbuch S. 230 schreibt F_A. Die Kraft teilt sich auf n Schrauben auf' },
    { name: 'Zulässige Spannung', f: eq('σ_zul = R_e : ν'), g: 'Montage ohne Drehmomentkontrolle: ν = 2,5 (RB S. 184). FK S. 433: ν = 1,5 bis 3' },
    { name: 'Spannungsquerschnitt', f: eq(`S = ${f('F_B')} : σ_zul`), g: 'S in mm² (RB, TB). Fachkunde und TB S. 232 schreiben A_s. Dann das kleinste Gewinde mit grösserem S wählen: M6 20,1 · M8 36,6 · M10 58 · M12 84,3 · M16 157 mm²' },
    { name: 'Spannungsquerschnitt aus dem Gewinde', f: eq('S = π/4 · ((d_2 + d_3) : 2)²'), g: 'd_2 Flanken-⌀, d_3 Kern-⌀ (TB S. 214)' },
    { name: 'Mindest-Streckgrenze', f: eq('R_e min = 1,5 · σ_v'), g: 'Montage von Hand. σ_v: M4–M6 350, M8–M12 280, M16–M20 180 N/mm² (RB S. 183, TB S. 230: R_e erf ≥ 1,5 · σ_v)' },
    { name: 'Anziehdrehmoment von Hand', f: eq(`${m('M_A')} = ${f('F_H')} · ${l('ℓ')}`), g: 'F_H Handkraft, ℓ Schlüsselradius in m. Fachkunde S. 436: M_A = F_1 · l' },
    { name: 'Vorspannkraft mit Reibung', f: eq(`${f('F_V')} = ${m('M_A')} · 2 · π : P · η`), g: 'P Steigung, η Wirkungsgrad (oft nur 0,1 bis 0,15, Reibungsverluste bis 90 %). M_A in N·mm, wenn P in mm (FK S. 437)' },
    { name: 'Anziehdrehmoment für F_V', f: eq(`${m('M_A')} = ${f('F_V')} · P : (2 · π · η)`), g: 'Umgestellte Formel (FK S. 437)' },
    { name: 'Tabelle F_V und M_A (TB S. 232)', f: 'M8: 18,6 kN, 24,6 N·m · M10: 29,6 kN, 48 N·m · M12: 43 kN, 84 N·m · M16: 80,9 kN, 206 N·m', g: 'Schaftschrauben 8.8, leicht geölt μ = 0,12, nach VDI 2230. 10.9: M8 27,3 kN/36,1 N·m, M10 43,4/71, M12 63,2/123, M16 118,8/302. Gerechnet wird mit dem Tabellenbuch. RB S. 185 und FK S. 436 haben ältere Werte (M8 – 8.8: 17,2 kN, 23,1 N·m): nur bei deren Buchaufgaben' },
    { name: 'Zugspannung im Gewinde', f: eq(`σ_z = ${f('F_V')} : S`), g: 'Sicherheit gegen die Streckgrenze: ν = R_e : σ_z (FK S. 437 Nr. 8)' },
    { name: 'Erforderliche Vorspannkraft (Querkraft)', f: eq(`${f('F_V erf')} = ν · ${f('F_Q')} : μ`), g: 'Querkraft nur über Reibung. Bei der Kupplung F_B = M_K : (n · d/2) statt F_Q (TB S. 230)' },
    { name: 'Drehmoment Scheibenkupplung', f: eq(`${m('M')} = n · ${f('F_V')} · μ : ν · r`), g: 'r = Lochkreis : 2 in m, ν Sicherheit gegen Durchrutschen (RB S. 185)' },
    { name: 'Flächenpressung an der Kopfauflage (TB S. 233)', f: `${eq('A_P = π/4 · (d_k(w)² − d_h²)')} · ${eq(`p_vorh = ${f('F_V')} : A_P`)}`, g: 'd_w Sechskant (TB S. 221), d_k Zylinderkopf (TB S. 224), d_h Durchgangsbohrung «mittel» (TB S. 220). RB S. 185 schreibt A und p' },
    { name: 'Grenzflächenpressung (TB S. 233)', f: `${eq('p_max = F_V max : A_P min · 1,4')} · ${eq('S_P = p_G : p_max ≥ 1,0')}`, g: 'p_G nach VDI 2230: S235JR 490 · E295 710 · C45 770 · GJL-250 850 · GJS-400 600 · AlMgSi1 F31 360 N/mm². RB S. 185 rechnet einfacher p_zul = 1,2 · R_e (nur bei RB-Buchaufgaben)' },
    { name: 'Anziehdrehmoment nach VDI 2230', f: eq(`${m('M_A')} = ${f('F_V')} · ½ · [d_2 · tan(φ + ρ′) + μ_K · d_K]`), g: 'tan φ = P : (π · d_2), tan ρ′ = μ_G : cos 30°, d_K ≈ 1,3 · d bei Sechskantschrauben (TB S. 231)' },
    { name: 'Selbsthemmung', f: `${eq('F_H = F_S · sin α')} · ${eq('F_R = μ · F_S · cos α')}`, g: 'Selbsthemmend, wenn F_H < F_R. Befestigungsgewinde sind immer selbsthemmend (FK S. 428)' },
    { name: 'Kraftverteilung in der Mutter (MW S. 22)', f: '1. Gang 32 % · 2. Gang 25 %', g: 'Die ersten Gänge an der Auflage tragen am meisten (Buchwerte Machine World). Eine Scheibe verteilt die Last unter der Mutter' },
    { name: 'Teile zur Schraube (TB S. 220, 245, 240)', f: 'Mutter = 1. Zahl · Scheibe 200 HV bis 8.8, 300 HV bis 10.9', g: 'Durchgangsloch ISO 273 fein/mittel/grob, M10: 10,5/11/12. MW: ISO 4014-M10×45-8.8, ISO 7090-10-200 HV, ISO 4032-M10-8' },
    { name: 'Ringschraube DIN 580 (TB S. 228)', f: 'Tragfähigkeit senkrecht ≥ m', g: 'M20 1,2 t · M30 3,2 t · M36 4,6 t · M42 6,3 t. Bei Schrägzug (45°) deutlich weniger' },
    { name: 'Klemmlänge', f: eq('L_k ≥ 5 · d'), g: 'Mit wenigen Trennfugen und hoher Vorspannung ohne weitere Sicherung ausreichend (NA S. 246). Fall I: L_k < 2d' },
  ],
  karten: [
    { id: 'arten', title: 'Schraubenarten und Muttern', ziel: 'Du wählst Durchsteck-, Kopf-, Stift-, Dehn- oder Passschraube und die passende Mutter für einen Einsatz und begründest die Wahl.' },
    { id: 'festigkeit', title: 'Festigkeitsklasse und Betriebskraft', ziel: 'Du rechnest R_m und R_e aus der Festigkeitsklasse, dann σ_zul, den Spannungsquerschnitt S und wählst das Gewinde (Prüfungsstil geg/ges/lös).', hilfreich: ['arten'] },
    { id: 'vorspannung', title: 'Vorspannkraft und Anziehdrehmoment', ziel: 'Du liest F_V und M_A aus der Tabelle (TB S. 232), rechnest M_A = F_H · ℓ, F_V = M_A · 2π : P · η und die Zugspannung im Gewinde.', hilfreich: ['festigkeit'] },
    { id: 'reibschluss', title: 'Querkraft, Kupplung, Flächenpressung', ziel: 'Du rechnest die nötige Vorspannkraft für Reibschluss, das Drehmoment einer Scheibenkupplung und prüfst die Flächenpressung unter dem Kopf mit p_G (TB S. 233).', hilfreich: ['vorspannung'] },
    { id: 'sicherung', title: 'Sicherungen gegen Lösen und Gestaltung', ziel: 'Du unterscheidest Setz-, Losdreh- und Verliersicherungen, erkennst unwirksame Elemente und gestaltest die Schraubenstelle mit genügend Klemmlänge.', hilfreich: ['vorspannung'] },
    { id: 'probetest', title: 'Probetest: Angewandte Fachkenntnisse', ziel: 'Du löst mehrteilige Aufgaben an einer Baugruppe: Normbezeichnung, Klebstoff, Splint aus der Tabelle und Zugspannung in der Gewindestange.', hilfreich: ['festigkeit', 'sicherung'] },
    { id: 'klausur', title: 'Probeklausur Gewinde und Schrauben (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Gewindearten, Steigung und Gangzahl, Fein- und Regelgewinde, Schraubenarten, Muttern, Festigkeitsklasse und Setzen nach Machine World 2.1 und 2.2.' },
  ],
  begriffe: [
    { wort: 'Festigkeitsklasse', erkl: 'Zwei Zahlen auf dem Schraubenkopf, z. B. 8.8. Daraus: R_m = Z_1 · 100, R_e = Z_1 · Z_2 · 10.', frage: 'Wie heisst die Angabe «10.9» auf dem Kopf einer Schraube?', merk: '8.8 → R_m = 800 N/mm², R_e = 640 N/mm².', bild: () => B.kopfKlasse('8.8') },
    { wort: 'Spannungsquerschnitt', erkl: 'Der auf Zug gefährdete Querschnitt im Gewinde, S (RB, TB) oder A_s (FK). Aus Tabellen, z. B. M10: 58 mm².', frage: 'Mit welchem Querschnitt rechnet man die Zugspannung einer Schraube?', falle: 'Nicht mit π/4 · d² des Nenndurchmessers rechnen: S ist kleiner.' },
    { wort: 'Betriebskraft', erkl: 'Kraft, die im Betrieb zusätzlich auf die Schraube wirkt, z. B. Druck auf einen Deckel. RB F_B, TB F_A.', frage: 'Wie heisst die äussere Kraft, die nach der Montage auf eine Schraubenverbindung wirkt?', bild: () => B.verbindung({ art: 'kopf', FB: 'F_B' }) },
    { wort: 'Vorspannkraft', erkl: 'Zugkraft F_V in der Schraube nach dem Anziehen. Sie presst die Teile zusammen (Klemmkraft).', frage: 'Wie heisst die Zugkraft F_V, die beim Anziehen in der Schraube entsteht?', merk: 'Schrauben müssen mit der richtigen F_V angezogen werden.', bild: () => B.verbindung({ art: 'durchsteck', FV: 'F_V', MA: 'M_A' }) },
    { wort: 'Anziehdrehmoment', erkl: 'Moment M_A beim Anziehen. Von Hand M_A = F_H · ℓ. Tabellenwerte sind Höchstwerte.', frage: 'Wie heisst das Moment M_A, mit dem man eine Schraube anzieht?', falle: 'Ein Rohr auf dem Schlüssel vergrössert M_A über den Höchstwert.', bild: () => B.schluessel({ FH: 'F_H', l: 'ℓ', MA: 'M_A' }) },
    { wort: 'Dehnschraube', erkl: 'Schraube mit langem, dünnem Schaft (etwa 0,9 · d_3). Er dehnt sich elastisch, darum braucht es keine Sicherung.', frage: 'Welche Schraube hat einen dünnen Schaft, wirkt wie eine Feder und braucht keine Sicherung?', bsp: 'Pleuelschrauben, Zylinderkopfschrauben.', bild: () => B.verbindung({ art: 'dehn', FV: 'F_V' }) },
    { wort: 'Passschraube', erkl: 'Schraube mit geschliffenem Schaft in geriebener Bohrung. Sie nimmt Querkräfte auf und sichert die Lage.', frage: 'Welche Schraube darf als einzige auf Abscherung belastet werden?' },
    { wort: 'Stiftschraube', erkl: 'Gewindestift ohne Kopf, fest im Bauteil eingeschraubt, oben eine Mutter. Schont das Innengewinde bei häufigem Lösen.', frage: 'Welche Schraube ohne Kopf bleibt im Gehäuse, gelöst wird nur die Mutter?' },
    { wort: 'Setzen', erkl: 'Einebnen der Rauheiten unter dem Kopf und im Gewinde. Die Vorspannkraft nimmt ab (Lockern).', frage: 'Wie heisst das Einebnen der Rauheitsspitzen in einer Schraubenverbindung?' },
    { wort: 'Setzsicherung', erkl: 'Gleicht Setz- und Kriechbeträge aus, z. B. Spannscheibe, Tellerfeder.', frage: 'Welche Art Sicherung gleicht Setzbeträge aus, z. B. eine Spannscheibe?', bild: () => B.element('spannscheibe') },
    { wort: 'Losdrehsicherung', erkl: 'Verhindert jedes selbsttätige Losdrehen, die Vorspannkraft bleibt fast ganz: Klebstoff, Sperrzahnschraube.', frage: 'Welche Art Sicherung verhindert jedes selbsttätige Lösen, z. B. Klebstoff im Gewinde?', merk: 'Beste Sicherungsmöglichkeit (TB S. 234).', bild: () => B.element('sperrzahn') },
    { wort: 'Verliersicherung', erkl: 'Lässt teilweises Losdrehen zu, verhindert aber das Auseinanderfallen: Kronenmutter mit Splint, Drahtsicherung.', frage: 'Welche Art Sicherung lässt etwas Losdrehen zu, aber nichts fällt ab?', bild: () => B.element('kronenmutter') },
    { wort: 'Klemmlänge', erkl: 'Dicke der verspannten Teile L_k. Mit L_k ≥ 5 · d ist die Verbindung ohne weitere Massnahmen gesichert (NA S. 246).', frage: 'Wie heisst die Länge L_k der zusammengepressten Teile?', bild: () => B.gestaltung([0, 1, 2, 3], ['I', 'II', 'III', 'IV']) },
    { wort: 'Einziehschraube', erkl: 'Schraube ohne Mutter, sie zieht sich ins Innengewinde des Bauteils ein (MW, FK). Im Kapitel auch Kopfschraube.', frage: 'Wie heisst die Schraube, die ohne Mutter direkt ins Innengewinde des Gehäuses geschraubt wird (Machine World)?' },
    { wort: 'Innensechsrund', erkl: 'Antrieb innen mit sechs runden Nasen (Torx). Kopf wird nicht beschädigt, keine Axialkraft nötig, gut für Roboter.', frage: 'Welcher Innenantrieb ersetzt den Schlitz immer mehr, weil das Werkzeug nicht abrutscht?' },
    { wort: 'Selbsthemmung', erkl: 'Das Gewinde dreht sich unter Last nicht von selbst zurück: Hangabtriebskraft kleiner als Reibungskraft.', frage: 'Wie heisst es, wenn ein Gewinde unter Last nicht von selbst zurückdreht?', bild: () => B.ebene({ alpha: 'α', zeigeTeile: true }) },
  ],
  erkl: {
    lesen: [
      'Grau schraffiert: die verspannten Bauteile im Schnitt. Schraube und Mutter sind nicht geschnitten.',
      'Magenta: Kräfte, F_V Vorspannkraft, F_B Betriebskraft, F_Q Querkraft, F_N Normalkraft.',
      'Grün: Momente, M_A Anziehdrehmoment, M Drehmoment der Kupplung.',
      'Blau: Längen und Masse, ℓ Schlüsselradius, L_k Klemmlänge, d_w und d_h an der Kopfauflage.',
      'Strichpunktlinie: Mittellinie der Schraube oder Lochkreis.',
    ],
    alltag: 'Radmuttern am Auto werden mit dem Drehmomentschlüssel angezogen. Zu wenig: das Rad lockert sich. Zu viel (Rohr auf dem Schlüssel): der Bolzen wird bleibend gedehnt.',
    falle: 'σ_zul = R_e : ν, nicht R_m. Kräfte durch die Anzahl Schrauben teilen. Bei Reibschluss durch μ teilen: Die Vorspannkraft muss viel grösser sein als die Querkraft.',
    test: 'Ohne Drehmomentkontrolle: F_B → R_e → σ_zul = R_e : 2,5 → S = F_B : σ_zul → Gewinde. Mit Kontrolle: F_V und M_A aus TB S. 232, p_vorh = F_V : A_P, p_max = 1,4 · p_vorh, S_P = p_G : p_max ≥ 1.',
  },
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW, ...PROBETEST, ...KLAUSUR, ...ABWECHSLUNG],
};
