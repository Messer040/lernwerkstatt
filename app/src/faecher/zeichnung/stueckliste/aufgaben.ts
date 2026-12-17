// Kapitel «Gruppenzeichnung und Stückliste» (umgezogen aus zeichnung/ Kap. 12, k12a–k12n, 03.12.2026).
// Normnummern stehen bei allen Antworten einer Frage oder bei keiner (Regel Elias 24.11.).
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { felder } from '../passungen/bilder';
import { buegel, einstich, haltestueck, spannvorrichtung, stueckliste, zylinderschraube } from './bilder';

const o8 = () => [...Array(8)].map(() => mische(5));
const KLASSEN: [number, number][] = [[4, 6], [5, 6], [5, 8], [8, 8], [10, 9], [12, 9]];
const kl = (k: [number, number]) => `${k[0]}.${k[1]}`;

export const AUFGABEN: Task[] = [
  task({
    id: 'sl1', karte: 'regeln', stufe: 1, familie: 'bild', title: 'Regeln für Gruppenzeichnung und Stückliste', src: 'alt k12a',
    gen: () => ({ o: o8() }),
    draw: () => stueckliste([['3', '2', 'Zylinderstift', 'ISO 2338-6m6×25', 'Bohrung H7'], ['2', '4', 'Zylinderschraube', 'ISO 4762-M8×20-8.8', '–'], ['1', '1', 'Grundplatte', 'LF3 – 001', 'S235JR']]),
    text: () => 'Eine Gruppenzeichnung zeigt eine Baugruppe zusammengebaut. Die Stückliste nennt alle Teile.',
    asks: (p) => [
      wahl('a) Reihenfolge der Positionen über dem Schriftfeld', p.o[0], 'Pos. 1 unten, nach oben steigend', [['Pos. 1 oben, nach unten steigend', 'Die Stückliste steht auf dem Schriftfeld und wächst nach oben.'], ['alphabetisch nach Benennung', 'Die Reihenfolge folgt den Positionsnummern.'], ['Pos. 1 links, nach rechts steigend', 'Die Positionen stehen untereinander, nicht nebeneinander.']]),
      wahl('b) Pos. 2 besteht aus 4 Schrauben. Benennung?', p.o[1], 'Zylinderschraube', [['Zylinderschrauben', 'Die Benennung steht immer in der Einzahl. Die Menge steht in «Stk.».'], ['4 Zylinderschrauben', 'Die Anzahl gehört in die Spalte «Stk.».']]),
      wahl('c) Welche Teile bekommen eine Positionsnummer?', p.o[2], 'alle Teile der Baugruppe', [['nur die Normteile', 'Auch Eigenteile wie die Grundplatte bekommen eine Nummer.'], ['nur die wichtigen Teile', 'Jedes Teil bekommt eine Nummer, sonst fehlt es beim Bestellen.']]),
      wahl('d) In welcher Lage zeichnet man Gruppenzeichnungen?', p.o[3], 'in der Gebrauchslage', [['in der Fertigungslage', 'Fertigungslage gilt für Einzelteilzeichnungen.'], ['immer liegend', 'Man zeigt die Baugruppe so, wie sie eingebaut ist.']]),
      wahl('e) Strich-Zweipunkt-Linie bedeutet', p.o[4], 'angrenzendes Teil oder Endlage', [['verdeckte Kante', 'Verdeckte Kanten sind Strichlinien.'], ['Mittellinie', 'Mittellinien sind Strich-Punkt-Linien.'], ['Verlauf der Schnittebene', 'Der Schnittverlauf ist eine Strich-Punkt-Linie, an den Enden breit.']]),
    ],
    tipps: () => ['Die Stückliste wächst vom Schriftfeld nach oben.', 'Benennung immer Einzahl, Menge in eigener Spalte.', 'Gruppenzeichnung = eingebaut, wie im Betrieb.'],
    loesung: () => ['a) Pos. 1 unten. b) Einzahl. c) alle Teile. d) Gebrauchslage. e) angrenzende Teile, Endlagen beweglicher Teile.'],
  }),

  task({
    id: 'sl2', karte: 'norm', stufe: 1, familie: 'bild', title: 'Schraubenbezeichnung lesen', src: 'alt k12b',
    gen: () => ({ d: pick([6, 8, 10, 12]), l: pick([16, 20, 25, 30, 35, 40]), k: pick(KLASSEN), o: o8() }),
    draw: (p) => zylinderschraube({ d: `M${p.d}`, l: 'l = ?' }),
    text: (p) => `Lies die Bezeichnung: <b>Zylinderschraube ISO 4762-M${p.d}×${p.l}-${kl(p.k)}</b>`,
    asks: (p) => [
      wahl(`a) Was bedeutet ${p.l}?`, p.o[0], 'Länge ab Kopfauflage', [['Gesamtlänge mit Kopf', 'Bei Schrauben mit Kopf (nicht versenkt) misst man ab der Kopfauflage.'], ['nutzbare Gewindelänge', 'Die Gewindelänge steht nicht in der Bezeichnung.']]),
      wahl(`b) Was bedeutet ${kl(p.k)}?`, p.o[1], 'Festigkeitsklasse', [['Toleranzklasse', 'Gewindetoleranz stünde als 6g o. ä.'], ['Steigung in mm', 'Die Regelsteigung steht nicht in der Bezeichnung.'], ['Härte in HV', 'Eine Härte steht bei Scheiben, z. B. 200 HV. Bei Schrauben steht die Festigkeitsklasse.']]),
      { k: 'c) Rm', unit: 'N/mm²', v: p.k[0] * 100 },
      { k: 'd) Re', unit: 'N/mm²', v: p.k[0] * p.k[1] * 10 },
    ],
    fehler: (p) => [{ ask: 3, v: p.k[0] * p.k[1] * 100, msg: 'Re = erste Zahl · zweite Zahl · 10, nicht · 100.' }, { ask: 2, v: p.k[0] * 10, msg: 'Rm = erste Zahl · 100.' }],
    tipps: () => ['Bezeichnung: Norm – Gewinde × Länge – Festigkeitsklasse.', 'Klasse a.b: Rm = a · 100 N/mm².', 'Re = a · b · 10 N/mm².'],
    loesung: (p) => [`a) l = ${p.l} mm ab Kopfauflage. b) Festigkeitsklasse ${kl(p.k)}.`, `c) Rm = ${p.k[0]} · 100 = <b>${p.k[0] * 100} N/mm²</b>`, `d) Re = ${p.k[0]} · ${p.k[1]} · 10 = <b>${p.k[0] * p.k[1] * 10} N/mm²</b>`],
  }),

  task({
    id: 'sl3', karte: 'norm', stufe: 2, familie: 'begruenden', title: 'Stift und Sicherungsring lesen', src: 'alt k12b',
    gen: () => ({ o: o8() }),
    text: () => 'Zylinderstift ISO 2338-6m6×16 und Sicherungsring DIN 471-40×1,75.',
    asks: (p) => [
      wahl('a) Was bedeutet m6 beim Stift?', p.o[0], 'ISO-Toleranz des Durchmessers', [['Werkstoff des Stifts', 'Der Werkstoff stünde nach der Länge (z. B. St, A2).'], ['Länge in mm', 'Die Länge ist 16.'], ['Oberflächengüte des Stifts', 'Die Oberfläche steht nicht in der Bezeichnung. m6 ist eine Toleranzklasse.']]),
      wahl('b) Wofür steht 40 beim Sicherungsring?', p.o[1], 'Wellendurchmesser 40 mm', [['Bohrungsdurchmesser 40 mm', 'DIN 471 ist für Wellen, DIN 472 für Bohrungen.'], ['Ringbreite 40 mm', 'Die Dicke ist 1,75 mm.'], ['Nutdurchmesser 40 mm', 'Der Nutdurchmesser d2 ist kleiner als 40 mm. Er steht in der Tabelle.']]),
    ],
    tipps: () => ['Kleinbuchstabe + Zahl nach dem Durchmesser = ISO-Toleranz.', 'Sicherungsringe: DIN 471 aussen (Welle), DIN 472 innen (Bohrung).', 'm6 = +6/+15 µm: Der Stift sitzt fest in H7.'],
    loesung: () => ['a) m6 = Toleranz des Durchmessers 6. Der Stift sitzt fest in einer H7-Bohrung.', 'b) Wellendurchmesser 40, Dicke 1,75 mm.'],
  }),

  task({
    id: 'sl4', karte: 'norm', stufe: 2, familie: 'begruenden', title: 'Welche Norm gehört zu welchem Teil?', src: 'alt k12c',
    gen: () => ({ o: o8() }),
    text: () => 'Ordne die Normnummer dem Teil zu.',
    asks: (p) => [
      wahl('a) Kronenmutter', p.o[0], 'DIN 935', [['ISO 4032', 'ISO 4032 ist die normale Sechskantmutter.'], ['ISO 7040', 'ISO 7040 ist die selbstsichernde Mutter mit Klemmteil.'], ['DIN 929', 'DIN 929 ist die Schweissmutter.']]),
      wahl('b) Mutter mit Klemmteil', p.o[1], 'ISO 7040', [['ISO 4032', 'Ohne Klemmteil.'], ['DIN 935', 'Das ist die Kronenmutter mit Splint.'], ['DIN 1587', 'DIN 1587 ist die Hutmutter.']]),
      wahl('c) Splint', p.o[2], 'ISO 1234', [['ISO 2338', 'Zylinderstift.'], ['ISO 8752', 'Spannstift.'], ['ISO 8734', 'Zylinderstift, gehärtet.']]),
      wahl('d) Passfeder', p.o[3], 'DIN 6885', [['DIN 6888', 'Scheibenfeder.'], ['DIN 471', 'Sicherungsring für Wellen.'], ['DIN 6886', 'Keil.']]),
      wahl('e) Spannstift (geschlitzt)', p.o[4], 'ISO 8752', [['ISO 2338', 'Zylinderstift, ungehärtet.'], ['ISO 8734', 'Zylinderstift, gehärtet.'], ['ISO 1234', 'Splint.']]),
      wahl('f) Gewindestift mit Zapfen', p.o[5], 'ISO 7435', [['ISO 4762', 'Zylinderschraube mit Innensechskant.'], ['ISO 4014', 'Sechskantschraube mit Schaft.'], ['ISO 4017', 'Sechskantschraube mit Gewinde bis zum Kopf.']]),
    ],
    tipps: () => ['Muttern: 4032 normal, 7040 Klemmteil, DIN 935 Kronenmutter.', 'Stifte: 2338 Zylinderstift, 8734 gehärtet, 8752 Spannstift, 1234 Splint.', 'Federn: DIN 6885 Passfeder, DIN 6888 Scheibenfeder.'],
    loesung: () => ['a) DIN 935. b) ISO 7040. c) ISO 1234. d) DIN 6885. e) ISO 8752. f) ISO 7435.'],
  }),

  task({
    id: 'sl5', karte: 'norm', stufe: 1, familie: 'rechnen', title: 'Festigkeitsklasse in N/mm²', src: 'alt k12d',
    gen: () => {
      const a = pick(KLASSEN);
      let b = pick(KLASSEN);
      while (b === a) b = pick(KLASSEN);
      return { a, b };
    },
    text: (p) => `Festigkeitsklasse a.b: Rm = a · 100 N/mm², Re = a · b · 10 N/mm². a) Re der Klasse ${kl(p.a)}? b) Re der Klasse ${kl(p.b)}?`,
    asks: (p) => [{ k: `a) Re ${kl(p.a)}`, unit: 'N/mm²', v: p.a[0] * p.a[1] * 10 }, { k: `b) Re ${kl(p.b)}`, unit: 'N/mm²', v: p.b[0] * p.b[1] * 10 }],
    fehler: (p) => [{ ask: 0, v: p.a[0] * 100, msg: 'Das ist Rm (Zugfestigkeit). Re = a · b · 10.' }],
    tipps: () => ['Die zweite Zahl ist das Verhältnis Re : Rm mal 10.', 'Re = a · b · 10', 'Beispiel 8.8: 8 · 8 · 10 = 640 N/mm².'],
    loesung: (p) => [`a) ${p.a[0]} · ${p.a[1]} · 10 = <b>${p.a[0] * p.a[1] * 10} N/mm²</b>`, `b) ${p.b[0]} · ${p.b[1]} · 10 = <b>${p.b[0] * p.b[1] * 10} N/mm²</b>`],
  }),

  task({
    id: 'sl6', karte: 'norm', stufe: 2, familie: 'rechnen', title: 'Werkstoffbezeichnungen lesen', src: 'alt k12e',
    gen: () => ({ zn: pick([37, 39, 40]), pb: pick([2, 3]), o: o8() }),
    text: (p) => `Lies die Werkstoffangaben aus Stücklisten: CuZn${p.zn}Pb${p.pb}, X5CrNi18-10, 20MnCr5, S235JR.`,
    asks: (p) => [
      { k: `a) CuZn${p.zn}Pb${p.pb}: Kupfer`, unit: '%', v: 100 - p.zn - p.pb },
      { k: 'b) X5CrNi18-10: Kohlenstoff', unit: '%', v: 0.05, d: 2 },
      { k: 'c) 20MnCr5: Mangan', unit: '%', v: 1.25, d: 2 },
      wahl('d) S235JR: Was bedeutet 235?', p.o[0], 'Mindeststreckgrenze 235 N/mm²', [['Zugfestigkeit 235 N/mm²', 'Die Zahl ist die Streckgrenze Re.'], ['Kohlenstoff 2,35 %', 'Bei Baustählen S steht die Streckgrenze.'], ['Härte 235 HB', 'Eine Härte steht nicht im Kurznamen. Die Zahl ist die Streckgrenze.']]),
    ],
    fehler: (p) => [{ ask: 0, v: 100 - p.zn, msg: `Auch Blei gehört dazu: 100 − ${p.zn} − ${p.pb}.` }, { ask: 2, v: 5, msg: 'Bei niedriglegierten Stählen teilt man die Mn-Kennzahl durch 4.' }, { ask: 1, v: 5, msg: 'Kohlenstoff-Kennzahl immer durch 100: 5 : 100 = 0,05 %.' }],
    tipps: () => ['Kupferlegierung: Rest zu 100 % ist Kupfer.', 'C-Kennzahl immer : 100. Mn, Cr, Ni, Co, Si, W bei niedriglegiert : 4.', 'S = Baustahl, Zahl = Mindeststreckgrenze.'],
    loesung: (p) => [`a) 100 − ${p.zn} − ${p.pb} = <b>${100 - p.zn - p.pb} %</b> Kupfer`, 'b) 5 : 100 = <b>0,05 %</b> C', 'c) 5 : 4 = <b>1,25 %</b> Mn', 'd) Re ≥ 235 N/mm², JR = Kerbschlagarbeit bei Raumtemperatur.'],
  }),

  task({
    id: 'sl7', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Klemmstück in der Nut: 18 F8/h9', src: 'alt k12f',
    gen: () => ({ o: o8() }),
    draw: () => felder([{ n: 'F8', lo: 16, hi: 43, art: 'B' }, { n: 'h9', lo: -43, hi: 0, art: 'W' }]),
    text: () => 'Die Nut der Spannplatte ist 18 F8 (+16/+43 µm), das Klemmstück 18 h9 (0/−43 µm). Rechne in mm.',
    asks: (p) => [
      { k: 'a) Höchstspiel', unit: 'mm', v: 0.086, d: 3, tol: 0.01 },
      { k: 'b) Mindestspiel', unit: 'mm', v: 0.016, d: 3, tol: 0.01 },
      wahl('c) Welche Passung wäre ebenfalls leicht beweglich?', p.o[0], 'H8/f7', [['H7/r6', 'r6 ergibt Übermass: Presspassung.'], ['H7/n6', 'n6 ergibt eine Übergangspassung.'], ['H7/s6', 's6 ergibt Übermass: Presspassung.']]),
    ],
    fehler: () => [{ ask: 0, v: 0.043, msg: 'Höchstspiel = grösste Nut − kleinstes Klemmstück: 0,043 − (−0,043).' }, { ask: 1, v: 0.043, msg: 'Mindestspiel = kleinste Nut − grösstes Klemmstück: 0,016 − 0.' }],
    tipps: () => ['Höchstspiel = ES − ei', 'Mindestspiel = EI − es', 'µm in mm: durch 1000.'],
    loesung: () => ['a) Höchstspiel = 43 − (−43) = 86 µm = <b>0,086 mm</b>', 'b) Mindestspiel = 16 − 0 = 16 µm = <b>0,016 mm</b>', 'c) H8/f7 ist eine Spielpassung.'],
  }),

  task({
    id: 'sl8', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Gestreckte Länge eines Bügels', src: 'alt k12g',
    gen: () => ({ a: pick([40, 50, 60]), b: pick([35, 45, 55]), dm: pick([16, 20, 24, 30]) }),
    draw: (p) => buegel(p),
    text: (p) => `Ein Bügel aus Rundstahl hat zwei gerade Schenkel (${p.a} mm und ${p.b} mm) und einen Halbkreis mit mittlerem Biegedurchmesser d_m = ${p.dm} mm. a) Bogenlänge? b) Gestreckte Länge?`,
    asks: (p) => [{ k: 'a) Bogen', unit: 'mm', v: (Math.PI * p.dm) / 2 }, { k: 'b) gestreckte Länge', unit: 'mm', v: p.a + p.b + (Math.PI * p.dm) / 2 }],
    fehler: (p) => [{ ask: 0, v: Math.PI * p.dm, msg: 'Das ist ein ganzer Kreis. Der Bügel hat einen Halbkreis: π · d_m : 2.' }],
    tipps: () => ['Rechne in der neutralen Faser (Mitte des Stabs).', 'Halbkreis: l = π · d_m : 2', 'Gestreckte Länge = Schenkel + Bogen + Schenkel.'],
    loesung: (p) => [`a) π · ${p.dm} : 2 = <b>${fmt((Math.PI * p.dm) / 2)} mm</b>`, `b) ${p.a} + ${fmt((Math.PI * p.dm) / 2)} + ${p.b} = <b>${fmt(p.a + p.b + (Math.PI * p.dm) / 2)} mm</b>`, 'Die neutrale Faser wird beim Biegen weder gestreckt noch gestaucht.'],
  }),

  task({
    id: 'sl9', karte: 'lesen', stufe: 2, familie: 'rechnen', title: 'Teilzeichnung lesen: Massstab und Allgemeintoleranz', src: 'alt k12h',
    gen: () => ({ a: pick([150, 175, 200, 250]), m: pick([2, 5] as const), o: o8() }),
    text: (p) => `Im Schriftfeld steht «ISO 2768-m». Die Länge a ist ${p.a} mm, auf dem Blatt misst sie ${fmt(p.a / p.m)} mm. Ein Mass über 120 bis 400 hat nach ISO 2768-m ±0,5 mm.`,
    asks: (p) => [
      wahl('a) Massstab der Zeichnung?', p.o[0], `1 : ${p.m}`, [[`${p.m} : 1`, `${p.m} : 1 wäre eine Vergrösserung. Hier ist das Bild kleiner als das Teil.`], ['1 : 1', 'Dann wären Blatt und Teil gleich lang.']]),
      { k: 'b) Höchstmass von a', unit: 'mm', v: p.a + 0.5, d: 1, tol: 0.0005 },
      wahl('c) Rechte Ansicht nach Methode 1 (europäisch) ist …', p.o[1], 'die Ansicht von links', [['die Ansicht von rechts', 'Bei Methode 1 liegt die Ansicht von links rechts daneben.'], ['die Draufsicht', 'Die Draufsicht liegt unter der Vorderansicht.'], ['die Ansicht von unten', 'Die Ansicht von unten liegt über der Vorderansicht.']]),
      wahl('d) Wozu dient eine Tabelle mit Massreihen?', p.o[2], 'eine Zeichnung für ähnliche Teile', [['für die Stückliste', 'Die Stückliste nennt Teile, keine Massreihen.'], ['für die Toleranzen', 'Toleranzen stehen am Mass oder im Schriftfeld.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.a / p.m + 0.5, msg: 'Toleranzen gelten für das wirkliche Teil, nicht für die Länge auf dem Blatt.' }],
    tipps: () => ['Massstab = Bild : Teil.', 'Eingetragene Masse sind immer die wahren Masse.', 'Höchstmass = Nennmass + oberes Abmass.'],
    loesung: (p) => [`a) ${fmt(p.a / p.m)} : ${p.a} = 1 : ${p.m}`, `b) ${p.a} + 0,5 = <b>${fmt(p.a + 0.5, 1)} mm</b>`, 'c) Methode 1: Ansicht von links steht rechts. d) Tabellenzeichnung für formgleiche Teile.'],
  }),

  task({
    id: 'sl10', karte: 'lesen', stufe: 2, familie: 'bild', title: 'Spannvorrichtung: Funktion verstehen', src: 'alt k12i',
    gen: () => ({ o: o8() }),
    draw: () => spannvorrichtung(),
    text: () => 'Ein Spanneisen (2) drückt über einen Gewindebolzen (10) mit Kugelgriffmutter (5) auf das Werkstück. Darunter liegen eine Kugelscheibe (4) und eine Scheibe (3). Eine Druckfeder (6) hebt das Spanneisen. Ein Gewindestift mit Zapfen (7) stützt das hintere Ende.',
    asks: (p) => [
      wahl('a) Wozu dient die Kugelscheibe (4)?', p.o[0], 'gleicht Schräglage des Spanneisens aus', [['sichert die Mutter gegen Lösen', 'Dafür gäbe es Sicherungsmuttern oder Kontermuttern.'], ['dichtet die Bohrung ab', 'Abgedichtet wird hier nichts. Die Kugelfläche gleicht die Schräglage aus.']]),
      wahl('b) Wozu dient die Druckfeder (6)?', p.o[1], 'hebt das Spanneisen beim Lösen', [['erzeugt die Spannkraft', 'Die Spannkraft kommt von der Mutter auf dem Bolzen.'], ['dämpft Schwingungen', 'Dafür ist sie nicht da. Sie hält das Eisen oben.']]),
      wahl('c) Der Gewindestift (7) verstellt sich. Abhilfe?', p.o[2], 'Kontermutter', [['grössere Feder', 'Die Feder hat mit dem Gewindestift nichts zu tun.'], ['längeres Spanneisen', 'Das ändert die Hebel, nicht die Sicherung.'], ['Sicherungsring', 'Ein Sicherungsring hält Teile auf Wellen. Ein Gewinde sichert er nicht.']]),
    ],
    tipps: () => ['Was passiert, wenn das Spanneisen schräg steht?', 'Was passiert beim Lösen der Mutter?', 'Wie sichert man eine Gewindeeinstellung?'],
    loesung: () => ['a) Kugelige Fläche: Die Mutter liegt auch bei schrägem Spanneisen voll auf.', 'b) Die Feder hebt das Spanneisen, damit man das Werkstück wechseln kann.', 'c) Eine Kontermutter sichert die Einstellung.'],
  }),

  task({
    id: 'sl11', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Axialspiel in einem Einstich', src: 'alt k12j',
    gen: () => {
      const eo = pick([0.1, 0.15, 0.2]), eu = pick([0.05, 0.02]), hu = pick([-0.1, -0.05]);
      return { eo, eu, ho: 0, hu, o: o8() };
    },
    draw: (p) => einstich({ eo: `+${fmt(p.eo)}`, eu: `+${fmt(p.eu)}`, ho: '0', hu: `−${fmt(-p.hu)}` }),
    text: (p) => `Ein Haltestück (Breite 16 0/−${fmt(-p.hu)}) greift in einen Einstich (Länge 16 +${fmt(p.eo)}/+${fmt(p.eu)}).`,
    asks: (p) => [
      { k: 'a) grösstes Axialspiel', unit: 'mm', v: p.eo - p.hu, d: 2, tol: 0.01 },
      { k: 'b) kleinstes Axialspiel', unit: 'mm', v: p.eu - p.ho, d: 2, tol: 0.01 },
      wahl('c) Das Spiel soll kleiner werden. Was änderst du?', p.o[0], 'Einstich enger tolerieren', [['Haltestück breiter als der Einstich', 'Dann klemmt es.'], ['nichts, Spiel ist immer gut', 'Zu viel Spiel macht die Lage ungenau.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.eo, msg: 'Das kleinste Haltestück gehört dazu: grösster Einstich − kleinstes Haltestück.' }],
    tipps: () => ['Grösstes Spiel: grösster Einstich, kleinstes Haltestück.', 'Kleinstes Spiel: kleinster Einstich, grösstes Haltestück.', 'Wie bei Passungen: Höchstspiel = ES − ei.'],
    loesung: (p) => [`a) (16 + ${fmt(p.eo)}) − (16 − ${fmt(-p.hu)}) = <b>${fmt(p.eo - p.hu)} mm</b>`, `b) (16 + ${fmt(p.eu)}) − 16 = <b>${fmt(p.eu)} mm</b>`, 'c) Enger tolerieren senkt das grösste Spiel.'],
  }),

  task({
    id: 'sl12', karte: 'lesen', stufe: 1, familie: 'begruenden', title: 'Werkstatt: Gewindebohrer und Rändel', src: 'alt k12k',
    gen: () => ({ o: o8() }),
    text: () => 'Fragen aus der Fertigung zu einer Teilzeichnung.',
    asks: (p) => [
      wahl('a) Wie viele Ringe hat der Vorschneider?', p.o[0], '1 Ring', [['2 Ringe', '2 Ringe hat der Mittelschneider.'], ['3 Ringe', '3 Ringe (oder keine) hat der Fertigschneider.']]),
      wahl('b) «Rändel ISO 13444-B p0,8» bedeutet', p.o[1], 'Kreuzrändel, Teilung 0,8 mm', [['Gewinde mit Steigung 0,8', 'Rändel sind kein Gewinde.'], ['Rauheit Ra 0,8', 'Rauheit steht im Oberflächensymbol.']]),
      wahl('c) Zu welcher Hauptgruppe gehört Schrauben?', p.o[2], 'Fügen', [['Trennen', 'Trennen: sägen, drehen, fräsen.'], ['Umformen', 'Umformen: biegen, walzen, schmieden.'], ['Beschichten', 'Beschichten: lackieren, verzinken.']]),
    ],
    tipps: () => ['Satz-Gewindebohrer: Vor-, Mittel-, Fertigschneider.', 'Normen-Auszug (ISO 13444): Typ A achsparallel, Typ B gekreuzt, p = Teilung. Das TB (DIN 82) schreibt z. B. RGE 0,8.', 'Fügen = Teile verbinden.'],
    loesung: () => ['a) Vorschneider 1 Ring. b) Typ B = Kreuzrändel, p0,8 = Teilung 0,8 mm (TB-Schreibweise: DIN 82-RGE 0,8). c) Fügen.'],
  }),

  task({
    id: 'sl13', karte: 'regeln', stufe: 1, familie: 'fehler', title: 'Fehler finden: Stücklistenzeile', src: 'alt k12l',
    gen: () => ({ o: o8() }),
    draw: () => stueckliste([['5', '4', 'Zylinderschrauben', 'M8 × 20', '–']], { hervor: 0, titel: 'Stücklistenzeile mit Fehlern' }),
    text: () => 'Eine Lernende schreibt diese Zeile in die Stückliste.',
    asks: (p) => [
      wahl('a) Fehler 1', p.o[0], 'Benennung in der Mehrzahl', [['Positionsnummer zu hoch', 'Die Nummer kann stimmen.'], ['Menge fehlt', 'Die Menge 4 steht da.']]),
      wahl('b) Fehler 2', p.o[1], 'Norm und Festigkeitsklasse fehlen', [['Länge ist zu kurz', 'Die Länge können wir nicht prüfen.'], ['kein weiterer Fehler', 'Ohne Norm weiss niemand, welche Kopfform gemeint ist.']]),
    ],
    tipps: () => ['Benennung immer in der Einzahl.', 'Ein Normteil braucht die Normnummer.', 'Vollständig: ISO 4762-M8×20-8.8.'],
    loesung: () => ['Richtig: 5 | 4 | Zylinderschraube | ISO 4762-M8×20-8.8 | –'],
  }),

  task({
    id: 'sl14', karte: 'norm', stufe: 2, familie: 'umgekehrt', title: 'Normbezeichnung selbst bilden', src: 'alt k12m',
    gen: () => ({ o: o8() }),
    text: () => 'Bilde die vollständige Normbezeichnung aus der Beschreibung.',
    asks: (p) => [
      wahl('a) Innensechskant, M10, 35 mm lang, 8.8', p.o[0], 'ISO 4762-M10×35-8.8', [['ISO 4014-M10×35-8.8', 'ISO 4014 ist die Sechskantschraube mit Schaft.'], ['DIN 935-M10×35-8.8', 'DIN 935 ist die Kronenmutter.'], ['ISO 4017-M10×35-8.8', 'ISO 4017 ist die Sechskantschraube mit Gewinde bis zum Kopf.']]),
      wahl('b) Zylinderstift gehärtet, ⌀8, 30 lang, Form A', p.o[1], 'ISO 8734-8×30-A', [['ISO 2338-8×30-A', 'ISO 2338 ist der ungehärtete Zylinderstift.'], ['ISO 1234-8×30-A', 'ISO 1234 ist der Splint.'], ['ISO 8752-8×30-A', 'ISO 8752 ist der Spannstift.']]),
      wahl('c) Scheibe mit Fase für M16, 200 HV', p.o[2], 'ISO 7090-16-200 HV', [['ISO 7091-16-200 HV', 'ISO 7091 ist die Scheibe ohne Fase, Produktklasse C.'], ['ISO 7089-16-200 HV', 'ISO 7089 ist die flache Scheibe ohne Fase.']]),
    ],
    tipps: () => ['Innensechskant = ISO 4762.', 'Gehärteter Zylinderstift = ISO 8734.', 'Scheibe mit Fase = ISO 7090.'],
    loesung: () => ['a) ISO 4762-M10×35-8.8. b) ISO 8734-8×30-A. c) ISO 7090-16-200 HV.'],
  }),

  task({
    id: 'sl15', karte: 'lesen', stufe: 1, familie: 'begruenden', title: 'Montage: In welcher Reihenfolge demontieren?', src: 'alt k12n',
    gen: () => ({ o: o8() }),
    draw: () => haltestueck(),
    text: () => 'Ein Haltestück ist mit 4 Senkschrauben befestigt und mit einem Zylinderstift fixiert. Es soll ausgewechselt werden.',
    asks: (p) => [
      wahl('a) Was kommt zuerst?', p.o[0], 'Zylinderstift austreiben', [['Schrauben lösen', 'Ohne Schrauben hält der Stift das Teil schief fest. Zuerst den Stift.'], ['Haltestück abschlagen', 'Das beschädigt die Passbohrung.']]),
      wahl('b) Womit treibst du den Stift aus?', p.o[1], 'Durchtreiber und Hammer', [['Meissel und Hammer', 'Ein Meissel beschädigt Stift und Bohrung.'], ['Körner und Hammer', 'Der Körner ist spitz. Er verkeilt sich und beschädigt die Bohrung.']]),
    ],
    tipps: () => ['Der Stift fixiert die Lage, die Schrauben halten fest.', 'Beim Ausbau zuerst den Stift, beim Einbau zuletzt.', 'Ein weicher Durchtreiber schont die Bohrung.'],
    loesung: () => ['a) Zuerst den Stift austreiben, dann die Schrauben lösen. Beim Einbau umgekehrt: ausrichten, Stift setzen, Schrauben anziehen.', 'b) Durchtreiber (z. B. aus CuZn) und Hammer.'],
  }),

  task({
    id: 'sl16', karte: 'regeln', stufe: 2, familie: 'kette', title: 'Ganze Stücklistenzeile ausfüllen', src: 'TB S. 249–250, 275, 279',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: o8() }),
    draw: (p) => stueckliste([[String(ZEILEN[p.i].pos), '?', '?', '?', '?'], ['2', '1', 'Deckel', 'LF7 – 002', 'S235JR'], ['1', '1', 'Gehäuse', 'LF7 – 001', 'EN-GJL-200']], { hervor: 0 }),
    loesungsbild: (p) => { const r = ZEILEN[p.i]; return stueckliste([[String(r.pos), String(r.stk), r.ben[0], r.norm[0], r.bem[0]], ['2', '1', 'Deckel', 'LF7 – 002', 'S235JR'], ['1', '1', 'Gehäuse', 'LF7 – 001', 'EN-GJL-200']], { hervor: 0 }); },
    text: (p) => `In der Stückliste fehlt die oberste Zeile. Setze sie aus der Beschreibung zusammen:<br><b>${ZEILEN[p.i].text}</b>`,
    asks: (p) => {
      const r = ZEILEN[p.i];
      return [
        { k: 'a) Stk.', unit: 'Stück', v: r.stk, d: 0, exakt: true },
        wahl('b) Benennung', p.o[0], r.ben[0], r.ben[1]),
        wahl('c) Norm-Kurzbezeichnung', p.o[1], r.norm[0], r.norm[1]),
        wahl('d) Bemerkung', p.o[2], r.bem[0], r.bem[1]),
      ];
    },
    tipps: () => ['Stk. = alle gleichen Teile in der ganzen Baugruppe.', 'Benennung in der Einzahl, ohne Masse. Die Masse stehen in der Normbezeichnung.', 'Eigenteile haben eine Zeichnungsnummer statt einer Norm und einen Werkstoff in der Bemerkung.'],
    loesung: (p) => { const r = ZEILEN[p.i]; return ['Stk. = Anzahl gleicher Teile', `Ganze Zeile: <b>${r.pos} | ${r.stk} | ${r.ben[0]} | ${r.norm[0]} | ${r.bem[0]}</b>`, r.merk]; },
  }),
];

type Feld = [string, [string, string][]];
/** Eine ganze Zeile: Beschreibung und je Feld die richtige und die falschen Antworten. Normen stehen bei allen Antworten eines Felds. */
const ZEILEN: { pos: number; stk: number; text: string; ben: Feld; norm: Feld; bem: Feld; merk: string }[] = [
  {
    pos: 3, stk: 6, text: 'Auf dem Lochkreis des Deckels sitzt alle 60° eine Zylinderschraube mit Innensechskant M8, Länge 25 mm, Festigkeitsklasse 8.8. Die Schrauben sind verzinkt.',
    ben: ['Zylinderschraube', [['Zylinderschrauben', 'Die Benennung steht in der Einzahl. Die Menge steht in «Stk.».'], ['Zylinderschraube M8', 'Die Masse gehören in die Normbezeichnung.'], ['Sechskantschraube', 'Der Innensechskant sitzt im zylindrischen Kopf: Zylinderschraube.']]],
    norm: ['ISO 4762-M8×25-8.8', [['ISO 4762-M8-25×8.8', 'Das × steht zwischen Gewinde und Länge. Vor der Festigkeitsklasse steht ein Strich.'], ['ISO 4762-8.8-M8×25', 'Reihenfolge: Gewinde, Länge, dann die Festigkeitsklasse.'], ['ISO 4762-M25×8-8.8', 'M8 ist das Gewinde und 25 die Länge, nicht umgekehrt.']]],
    bem: ['verzinkt', [['M8×25', 'Die Masse stehen schon in der Normbezeichnung.'], ['6 Stück', 'Die Menge steht schon in «Stk.».'], ['S235JR', 'Schrauben haben eine Festigkeitsklasse. Der Werkstoff S235JR passt nicht zu 8.8.']]],
    merk: '360° : 60° = 6 Schrauben. Was die Norm nicht sagt, kommt in die Bemerkung.',
  },
  {
    pos: 3, stk: 2, text: 'Zwei gehärtete Zylinderstifte ⌀6 m6, 20 mm lang, aus nichtrostendem Stahl der Sorte C1 halten den Deckel in der Lage. Die Bohrungen im Gehäuse werden auf 6 H7 gerieben.',
    ben: ['Zylinderstift', [['Zylinderstifte', 'Die Benennung steht in der Einzahl.'], ['Kegelstift', 'Ein Stift mit m6 ist zylindrisch. Kegelstifte haben einen Kegel 1:50.'], ['Passstift 6 m6', 'Die Masse gehören in die Normbezeichnung.']]],
    norm: ['ISO 8734-6×20-C1', [['ISO 8734-20×6-C1', 'Zuerst der Durchmesser, dann die Länge.'], ['ISO 2338-6m6×20-C1', 'Das ist die Norm für ungehärtete Stifte. Verlangt sind gehärtete.'], ['ISO 4762-M6×20-C1', 'Das ist eine Zylinderschraube. Ein Stift hat kein Gewinde.']]],
    bem: ['Bohrung H7', [['Bohrung m6', 'm6 ist die Toleranz des Stifts. Die Bohrung hat H7.'], ['2 Stück', 'Die Menge steht schon in «Stk.».'], ['Gewinde M6', 'Ein Zylinderstift hat kein Gewinde.']]],
    merk: 'Der Hinweis «Bohrung H7» hilft bei der Montage: Der Stift m6 sitzt darin fest.',
  },
  {
    pos: 3, stk: 2, text: 'Auf der Welle ⌀40 sitzt links und rechts vom Lager je ein Sicherungsring, 1,75 mm dick. Er ist aus Federstahl.',
    ben: ['Sicherungsring', [['Sicherungsringe', 'Die Benennung steht in der Einzahl.'], ['Sprengring ⌀40', 'Die Masse gehören in die Normbezeichnung. Ein Sprengring ist ein anderes Teil.'], ['Distanzring', 'Ein Distanzring hält Abstand. Er sitzt nicht in einer Nut.']]],
    norm: ['DIN 471-40×1,75', [['DIN 472-40×1,75', 'DIN 472 gilt für Bohrungen. Hier sitzt der Ring auf einer Welle.'], ['DIN 471-1,75×40', 'Zuerst der Wellendurchmesser, dann die Dicke.'], ['DIN 471-M40×1,75', 'M steht für ein Gewinde. Der Ring hat keines.']]],
    bem: ['Federstahl', [['Welle ⌀40', 'Der Wellendurchmesser steht schon in der Normbezeichnung.'], ['1,75 mm dick', 'Die Dicke steht schon in der Normbezeichnung.'], ['EN-GJL-200', 'Das ist Gusseisen. Ein Sicherungsring muss federn.']]],
    merk: 'Links und rechts vom Lager je einer: 2 Stück. DIN 471 gilt für Wellen, DIN 472 für Bohrungen.',
  },
  {
    pos: 3, stk: 4, text: 'An jeder der vier Laschen steckt ein Bolzen mit Kopf ⌀16, 70 mm lang, mit Splintloch (Form B), aus Stahl. Die Bolzen werden beim Zusammenbau eingefettet.',
    ben: ['Bolzen', [['Bolzen mit Splint', 'Der Splint ist ein eigenes Teil mit eigener Zeile.'], ['Schraubenbolzen', 'Dieser Bolzen hat kein Gewinde.'], ['4 Bolzen', 'Die Menge steht in «Stk.».']]],
    norm: ['ISO 2341-B-16×70-St', [['ISO 2341-A-16×70-St', 'Form A hat kein Splintloch.'], ['ISO 2341-B-70×16-St', 'Zuerst der Durchmesser, dann die Länge.'], ['ISO 2341-B-M16×70-St', 'M steht für ein Gewinde. Der Bolzen hat keines.']]],
    bem: ['gefettet', [['Form B', 'Die Form steht schon in der Normbezeichnung.'], ['16×70', 'Die Masse stehen schon in der Normbezeichnung.'], ['4 Laschen', 'Wo das Teil sitzt, zeigt die Positionsnummer in der Zeichnung.']]],
    merk: 'Splint und Scheibe bekommen je eine eigene Zeile.',
  },
  {
    pos: 3, stk: 1, text: 'Zwischen Lager und Zahnrad sitzt ein selbst gedrehter Distanzring aus C45E. Er hat die Zeichnung LF7 – 005.',
    ben: ['Distanzring', [['Distanzring C45E', 'Der Werkstoff gehört in die Bemerkung.'], ['Distanzringe', 'Die Benennung steht in der Einzahl.'], ['Sicherungsring', 'Ein Sicherungsring sitzt in einer Nut und ist ein Normteil.']]],
    norm: ['LF7 – 005', [['DIN 471-005', 'Das ist die Norm für Sicherungsringe. Ein Eigenteil hat keine Norm.'], ['C45E – 005', 'C45E ist der Werkstoff. Hier steht die Zeichnungsnummer.'], ['LF7 – 001', 'Diese Nummer hat schon das Gehäuse.']]],
    bem: ['C45E', [['LF7 – 005', 'Die Zeichnungsnummer steht in der Spalte davor.'], ['selbst gedreht', 'Wichtig ist der Werkstoff. Das Verfahren wählt die Werkstatt.'], ['Normteil', 'Der Ring wird selbst hergestellt. Er ist ein Eigenteil.']]],
    merk: 'Eigenteile haben statt einer Norm ihre Zeichnungsnummer. Der Werkstoff steht in der Bemerkung.',
  },
  {
    pos: 3, stk: 2, text: 'Die Welle läuft links und rechts in je einem Rillenkugellager mit dem Kurzzeichen 6208. Beide Lager sind auf Lebensdauer gefettet.',
    ben: ['Rillenkugellager', [['Kugellager links', 'Beide Lager sind gleich. Sie haben eine gemeinsame Zeile.'], ['Rillenkugellager 6208', 'Das Kurzzeichen gehört in die Normbezeichnung.'], ['Zylinderrollenlager', 'Die Reihe 62 gehört zu den Rillenkugellagern.']]],
    norm: ['DIN 625-6208', [['DIN 625-40×80', 'In der Bezeichnung steht das Kurzzeichen, nicht die Masse.'], ['DIN 471-6208', 'Das ist die Norm für Sicherungsringe.'], ['DIN 625-8062', 'Zuerst die Lagerreihe 62, dann die Bohrungskennzahl 08.']]],
    bem: ['gefettet', [['Welle ⌀40', 'Die Bohrung folgt schon aus dem Kurzzeichen: 08 · 5 = 40.'], ['links, rechts', 'Wo die Lager sitzen, zeigt die Positionsnummer in der Zeichnung.'], ['S235JR', 'Baustahl ist zu weich für ein Wälzlager.']]],
    merk: 'Gleiche Teile stehen in einer Zeile. Die Zahl in «Stk.» zählt alle zusammen.',
  },
];
