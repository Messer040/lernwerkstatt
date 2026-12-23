// Kapitel «Normteile und Formelemente» (umgezogen aus zeichnung/ Kapitel ME, me1–me7, 03.12.2026).
// Normnummern: entweder bei allen Antworten einer Frage oder bei keiner (Regel Elias 24.11.).
import { task, type Task } from '../../../core/types';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { formelemente, schrauben } from './bilder';
import { fmt, pick } from '../../../core/zahl';
import { DIN3760, DIN471, DIN472, ISO3601, ONUT, onutTabelle, oringNut, oringTabelle, ringTabelle, rwdrEinbau, rwdrTabelle, tolD2, wellenNut } from './tabellen';

const kz = (x: number) => fmt(x, x % 1 ? (Math.round(x * 100) % 10 ? 2 : 1) : 0);

const o = () => [...Array(9)].map(() => mische(5));

export const AUFGABEN: Task[] = [
  task({
    id: 'nt1', karte: 'schrauben', stufe: 1, familie: 'bild', title: 'Welche Schraube ist das?', src: 'alt me1',
    gen: () => ({ o: o() }),
    draw: () => schrauben(),
    text: () => 'Ordne Norm und Einsatz zu. Lieferanten in der Schweiz sind zum Beispiel Bossard, Würth, SFS oder Hoffmann (Kataloge mit Normnummern).',
    asks: (p) => [
      wahl('1 Zylinderkopf mit Innensechskant', p.o[0], 'ISO 4762: Kopf kann versenkt werden', [['DIN 444: für gelenkige Verbindungen', 'Das ist die Augenschraube (4).'], ['DIN 97: für Holz, Kopf bündig', 'Das ist die Senkholzschraube (5).'], ['ISO 7379: Bund als Achse für Hebel', 'Das ist die Pass-Schulterschraube (3). Sie hat einen glatten Bund unter dem Kopf.']]),
      wahl('2 Gewindestift mit Zapfen', p.o[1], 'ISO 7435: Zapfen greift in Nut oder Bohrung', [['ISO 4762: Kopf kann versenkt werden', 'Ein Gewindestift hat keinen Kopf.'], ['DIN 7513: schneidet sein Gewinde selbst', 'Das ist die Schneidschraube (7).'], ['ISO 7379: Bund als Achse für Hebel', 'Der Gewindestift hat weder Kopf noch Bund.']]),
      wahl('3 Pass-Schulterschraube', p.o[2], 'ISO 7379: Bund als Achse für Hebel', [['ISO 7049: formt Gewinde in Blech', 'Das ist die Blechschraube (6).'], ['DIN 444: für gelenkige Verbindungen', 'Das ist die Augenschraube.'], ['ISO 4762: Kopf kann versenkt werden', 'Das ist die Zylinderschraube (1). Sie hat keinen glatten Bund.']]),
      wahl('4 Augenschraube', p.o[3], 'DIN 444: für gelenkige Verbindungen', [['DIN 97: für Holz, Kopf bündig', 'Holzschrauben haben eine Spitze, kein Auge.'], ['ISO 7379: Bund als Achse für Hebel', 'Das ist die Pass-Schulterschraube.'], ['ISO 7435: Zapfen greift in Nut oder Bohrung', 'Das ist der Gewindestift (2). Er hat kein Auge.']]),
      wahl('5 Senkholzschraube', p.o[4], 'DIN 97: für Holz, Kopf bündig', [['ISO 7049: formt Gewinde in Blech', 'Blechschrauben haben einen Zylinderkopf.'], ['DIN 7500: furcht Gewinde spanlos', 'Das ist die Dreikantschraube.'], ['DIN 7513: schneidet sein Gewinde selbst', 'Das ist die Schneidschraube (7) für Metall. Sie hat eine Schneidnut.']]),
      wahl('6 Zylinderblechschraube', p.o[5], 'ISO 7049: formt Gewinde in Blech', [['DIN 7513: schneidet sein Gewinde selbst', 'Schneidschrauben haben eine Schneidnut.'], ['ISO 4762: Kopf kann versenkt werden', 'Diese Schraube hat ein metrisches Gewinde.'], ['DIN 97: für Holz, Kopf bündig', 'Holzschrauben haben einen Senkkopf und ein Holzgewinde.']]),
      wahl('7 Schneidschraube mit Schneidnut', p.o[6], 'DIN 7513: schneidet sein Gewinde selbst', [['DIN 7500: furcht Gewinde spanlos', 'Furchen ist spanlos (Dreikant). Die Schneidnut spant.'], ['ISO 7049: formt Gewinde in Blech', 'Blechschrauben haben keine Schneidnut.'], ['ISO 4762: Kopf kann versenkt werden', 'Die Zylinderschraube braucht ein fertiges Gewinde im Teil.']]),
      wahl('8 Dreikantschraube', p.o[7], 'DIN 7500: furcht Gewinde spanlos', [['DIN 7513: schneidet sein Gewinde selbst', 'Die Dreikantschraube spant nicht, sie formt.'], ['DIN 97: für Holz, Kopf bündig', 'Das ist die Holzschraube.'], ['ISO 7435: Zapfen greift in Nut oder Bohrung', 'Das ist der Gewindestift (2). Er hat ein fertiges Gewinde.']]),
    ],
    tipps: () => ['Zuerst den Kopf ansehen: Innensechskant, Auge, Senkkopf, kein Kopf.', 'Dann die Spitze: Holz- und Blechschrauben haben eine Spitze.', 'Schneidnut = spanend. Dreikant = spanlos geformt.'],
    loesung: () => ['1 ISO 4762, 2 ISO 7435, 3 ISO 7379, 4 DIN 444, 5 DIN 97, 6 ISO 7049, 7 DIN 7513, 8 DIN 7500.'],
  }),

  task({
    id: 'nt2', karte: 'muttern', stufe: 1, familie: 'begruenden', title: 'Muttern und Scheiben', src: 'alt me2',
    gen: () => ({ o: o() }),
    text: () => 'Welche Mutter oder Scheibe passt zur Aufgabe?',
    asks: (p) => [
      wahl('a) Gewindeende abdecken, Verletzungen vermeiden', p.o[0], 'Hutmutter', [['Kronenmutter', 'Die Kronenmutter sichert mit Splint, deckt aber nicht ab.'], ['Nutmutter', 'Nutmuttern sitzen auf Wellen für Lager.'], ['Flanschmutter', 'Der Flansch verteilt die Kraft. Das Gewindeende bleibt offen.']]),
      wahl('b) Wälzlager auf der Welle axial festsetzen', p.o[1], 'Nutmutter mit Sicherungsblech', [['Hutmutter mit Scheibe', 'Die Hutmutter deckt nur ab.'], ['Rändelmutter mit Scheibe', 'Von Hand angezogen hält sie kein Lager.'], ['Flanschmutter mit Scheibe', 'Die Flanschmutter verteilt die Kraft auf Blech. Auf Wellen nimmt man Nutmuttern mit Feingewinde.']]),
      wahl('c) Von Hand ohne Werkzeug anziehen', p.o[2], 'Rändelmutter', [['Kronenmutter', 'Dafür braucht man einen Schlüssel.'], ['Schlitzmutter', 'Sie braucht einen Zweilochschlüssel.'], ['Nutmutter', 'Sie braucht einen Hakenschlüssel.']]),
      wahl('d) Gewinde an ein zu dünnes Blech bringen', p.o[3], 'Schweissmutter', [['Sicherungsmutter', 'Die braucht trotzdem ein Gegenstück.'], ['Kronenmutter', 'Die ist für Splintsicherung.'], ['Schlitzmutter', 'Sie wird geschraubt, nicht mit dem Blech verbunden.']]),
      wahl('e) Flach, mit Zweilochschlüssel, oft versenkt', p.o[4], 'Schlitzmutter', [['Hutmutter', 'Die ist hoch und geschlossen.'], ['Rändelmutter', 'Die dreht man von Hand.'], ['Nutmutter', 'Sie hat Nuten am Umfang für den Hakenschlüssel.']]),
      wahl('f) Die Spannscheibe dient …', p.o[5], 'zum Ausgleich von Setzverlusten', [['zur Sicherung mit einer Lasche', 'Das ist ein Sicherungsblech.'], ['zum Verteilen der Pressung', 'Das macht eine grosse flache Scheibe.'], ['zum Abdichten der Bohrung', 'Das macht eine Dichtscheibe, z. B. aus Kupfer. Die Spannscheibe federt.']]),
    ],
    tipps: () => ['Hut = deckt ab. Rändel = Finger. Nut = Hakenschlüssel auf der Welle.', 'Schweissmutter: Buckel werden aufgeschweisst.', 'Spannscheibe ist gewölbt und federt nach.'],
    loesung: () => ['a) Hutmutter. b) Nutmutter mit Sicherungsblech. c) Rändelmutter. d) Schweissmutter. e) Schlitzmutter. f) Spannscheibe: federt nach, Vorspannkraft bleibt.'],
  }),

  task({
    id: 'nt3', karte: 'muttern', stufe: 2, familie: 'rechnen', title: 'Schraubensicherungen', src: 'alt me3',
    gen: () => ({ o: o() }),
    text: () => 'Schraubensicherungen verhindern das selbständige Losdrehen. Bis etwa wie viel °C halten anaerobe Klebstoffe (chemische Sicherung)?',
    asks: (p) => [
      { k: 'a) Grenze Klebstoff', unit: '°C', v: 200, tol: 0.15 },
      wahl('b) Mutter mit Kunststoffring: Grenze?', p.o[0], 'etwa 70 °C', [['etwa 120 °C', 'Das Tabellenbuch (S. 238) nennt 120 °C. Massgebend ist der Normen-Auszug (4.1.5): Klemmteil aus PA 66, −20 … +70 °C.'], ['etwa 500 °C', 'Kunststoff wird viel früher weich.'], ['etwa 200 °C', '200 °C gilt für anaerobe Klebstoffe. Kunststoff wird früher weich.']]),
      wahl('c) «Anaerob» heisst', p.o[1], 'härtet ohne Luft im Spalt', [['härtet an der Luft', 'Gerade umgekehrt.'], ['härtet nur mit Wärme', 'Im engen Gewindespalt ohne Luft reicht.'], ['härtet mit Feuchtigkeit', 'So härten Silikon und Sekundenkleber. Anaerob heisst: ohne Luft.']]),
      wahl('d) Sperrzahnschraube: Bedingung?', p.o[2], 'Werkstück weicher als die Zähne', [['Werkstück gehärtet', 'Dann können sich die Zähne nicht eindrücken.'], ['Werkstück gleich hart', 'Die Zähne müssen sich eindrücken. Das Werkstück muss weicher sein.'], ['Scheibe unter dem Kopf', 'Die Zähne müssen direkt ins Werkstück greifen. Eine Scheibe stört.']]),
      wahl('e) Drahtsicherung wählt man …', p.o[3], 'für nahe Schraubenköpfe', [['für eine einzelne Schraube', 'Der Draht verbindet mehrere Köpfe gegeneinander.'], ['für Gewindestifte ohne Kopf', 'Der Draht läuft durch Löcher in den Köpfen.'], ['für versenkte Schraubenköpfe', 'Der Draht braucht frei zugängliche Köpfe.']]),
    ],
    fehler: () => [{ ask: 0, v: 70, msg: '70 °C gilt für Muttern mit Kunststoffring. Anaerobe Klebstoffe halten mehr.' }],
    tipps: () => ['Kunststoff hält wenig Wärme aus.', 'Klebstoff härtet im Gewindespalt, wo keine Luft ist.', 'Ein Draht verbindet mehrere Köpfe gegeneinander.'],
    loesung: () => ['a) etwa 200 °C. Achtung: Viele Lacke erweichen durch diese Klebstoffe.', 'b) etwa 70 °C (Normen-Auszug 4.1.5: Klemmteil PA 66, −20 … +70 °C; das Tabellenbuch S. 238 nennt 120 °C), darüber Ganzmetallmuttern. c) härtet unter Luftabschluss. d) Werkstück weicher als die Zähne. e) nahe Schrauben, z. B. Fahrzeugbau.'],
  }),

  task({
    id: 'nt4', karte: 'elemente', stufe: 1, familie: 'begruenden', title: 'Welches Element erfüllt die Funktion?', src: 'alt me4',
    gen: () => ({ o: o() }),
    text: () => 'Wähle das passende Maschinenelement.',
    asks: (p) => [
      wahl('a) Zwei fluchtende Wellen fest verbinden', p.o[0], 'feste Kupplung', [['Kreuzgelenk', 'Das ist für Wellen unter einem Winkel.'], ['elastische Kupplung', 'Sie verbindet nachgiebig, nicht fest. Sie dämpft Stösse.'], ['Spannelement (Spannsatz)', 'Der Spannsatz verbindet Nabe und Welle, nicht zwei Wellen.']]),
      wahl('b) Zwei Wellen unter einem Winkel verbinden', p.o[1], 'Kreuzgelenk', [['feste Kupplung', 'Die gleicht keinen Winkel aus.'], ['elastische Kupplung', 'Sie gleicht nur kleine Versätze aus, keinen grossen Winkel.'], ['Gelenkkopf', 'Er schliesst eine Stange gelenkig an. Ein Drehmoment überträgt er nicht.']]),
      wahl('c) Bohrer in einer Vorrichtung genau führen', p.o[2], 'Bohrbuchse', [['Gleitlager', 'Ein Gleitlager trägt eine Welle.'], ['Spannelement', 'Das klemmt eine Nabe.'], ['Linearkugellager', 'Es führt einen Wagen längs auf einer Welle, keinen Bohrer.']]),
      wahl('d) Drehende Welle gegen Öl abdichten', p.o[3], 'Radial-Wellendichtring', [['O-Ring statisch', 'Statisch heisst: ohne Bewegung.'], ['Flachdichtung', 'Sie dichtet ruhende Flächen, z. B. einen Deckel.']]),
      wahl('e) Ruhende Fuge Deckel/Gehäuse abdichten', p.o[4], 'O-Ring in einer Nut', [['Radial-Wellendichtring', 'Der ist für drehende Wellen.'], ['Gleitringdichtung', 'Sie dichtet drehende Wellen, z. B. bei Pumpen.']]),
      wahl('f) Nabe ohne Passfeder auf der Welle befestigen', p.o[5], 'Spannelement (Spannsatz)', [['Sicherungsring', 'Er sichert nur axial. Ein Drehmoment überträgt er nicht.'], ['feste Kupplung', 'Sie verbindet zwei Wellen, keine Nabe mit der Welle.']]),
      wahl('g) Wagen auf einer runden Welle längs verschieben', p.o[6], 'Linearkugellager', [['Stehlagergehäuse', 'Das trägt eine drehende Welle.'], ['Radial-Wälzlager', 'Das ist für Drehung, nicht für Längsbewegung.'], ['Bohrbuchse', 'Sie führt einen Bohrer, keinen Wagen.']]),
      wahl('h) Kolbenstange gelenkig anschliessen', p.o[7], 'Gelenkkopf', [['Stehlagergehäuse', 'Es trägt eine drehende Welle.'], ['Linearkugellager', 'Es führt längs, verbindet aber nicht gelenkig.']]),
    ],
    tipps: () => ['Kupplung = Wellen verbinden. Gelenk = mit Winkel.', 'Dichtung: drehend → Wellendichtring, ruhend → O-Ring.', 'Längs verschieben → Linearführung.'],
    loesung: () => ['a) feste Kupplung. b) Kreuzgelenk. c) Bohrbuchse. d) Radial-Wellendichtring. e) O-Ring in Nut. f) Spannsatz. g) Linearkugellager. h) Gelenkkopf.'],
  }),

  task({
    id: 'nt5', karte: 'muttern', stufe: 2, familie: 'fehler', title: 'Fehler finden: Ofentür', src: 'alt me5',
    gen: () => ({ o: o() }),
    text: () => 'Ein Kollege konstruiert eine Ofentür (Betriebstemperatur 150 °C). Er sichert die Scharnierschrauben mit Muttern mit Kunststoffring und lackiert sie danach.',
    asks: (p) => [
      wahl('a) Was ist das Problem?', p.o[0], 'Kunststoffring hält nur bis etwa 70 °C', [['Stahlmuttern dehnen sich bei 150 °C zu stark', 'Die Wärmedehnung bei 150 °C ist klein. Das Problem ist der Kunststoff.'], ['Lack auf Sicherungsmuttern ist nicht erlaubt', 'Lack ist erlaubt, aber nicht das Hauptproblem.']]),
      wahl('b) Bessere Lösung?', p.o[1], 'Ganzmetall-Sicherungsmutter', [['Sicherungsmutter mit Polyamidring', 'Polyamid ist auch ein Kunststoff. Er wird bei 150 °C weich.'], ['Hutmutter mit Kunststoffring', 'Auch dieser Ring wird bei 150 °C weich.']]),
    ],
    tipps: () => ['Wie warm wird es an der Tür?', 'Was passiert mit Kunststoff bei 150 °C?', 'Es gibt Sicherungsmuttern ganz aus Stahl.'],
    loesung: () => ['a) Die Mutter mit nichtmetallischem Einsatz ist bis 70 °C erlaubt (Normen-Auszug 4.1.5, PA 66; Tabellenbuch S. 238: 120 °C). Bei 150 °C verliert der Kunststoffring seine Klemmwirkung.', 'b) Ganzmetall-Sicherungsmutter (Klemmteil aus Stahl).'],
  }),

  task({
    id: 'nt6', karte: 'elemente', stufe: 2, familie: 'umgekehrt', title: 'Ich brauche … welches Teil?', src: 'alt me6',
    gen: () => ({ o: o() }),
    text: () => 'Lies die Anforderung und wähle die Lösung.',
    asks: (p) => [
      wahl('a) Ein Hebel soll sich um eine Schraube drehen, ohne das Gewinde abzunützen.', p.o[0], 'Pass-Schulterschraube', [['Gewindestift', 'Der hat keinen glatten Bund.'], ['Zylinderschraube', 'Der Hebel würde auf dem Gewinde drehen und es abnützen.'], ['Senkschraube', 'Der Senkkopf sitzt im Teil. Einen glatten Bund hat sie nicht.']]),
      wahl('b) In 1 mm Blech soll eine Schraube ohne Mutter halten.', p.o[1], 'Blechschraube', [['Zylinderschraube', 'Sie braucht ein Gewinde oder eine Mutter.'], ['Holzschraube', 'Das Holzgewinde ist für Holz. Blech braucht ein Blechgewinde.'], ['Gewindestift', 'Er braucht ein fertiges Gewinde im Teil.']]),
      wahl('c) Ein Lager soll auf einer Welle axial gesichert werden.', p.o[2], 'Nutmutter oder Sicherungsring', [['Hutmutter oder Rändelmutter', 'Beide halten kein Lager fest.'], ['Spannscheibe oder Zahnscheibe', 'Beide liegen unter Schraubenköpfen. Ein Lager halten sie nicht.']]),
    ],
    tipps: () => ['Gelenk um eine Schraube: ein glatter Bund trägt.', 'Dünnes Blech: Die Schraube formt das Gewinde selbst.', 'Lager axial: auf der Welle anschlagen.'],
    loesung: () => ['a) Pass-Schulterschraube: Der Hebel dreht auf dem Bund. b) Blechschraube. c) Nutmutter mit Sicherungsblech oder Sicherungsring für Wellen.'],
  }),

  task({
    id: 'nt7', karte: 'formelemente', stufe: 2, familie: 'rechnen', title: 'Formelemente an Werkstücken', src: 'alt me7',
    gen: () => ({ o: o() }),
    draw: () => formelemente(),
    text: () => 'Formelemente sind genormte Formen an Werkstücken: Zentrierbohrung, Freistich, Durchgangs- und Gewindebohrung, Anfräsung, Senkung, T-Nut.',
    asks: (p) => [
      wahl('a) Zentrierbohrung dient …', p.o[0], 'zum Spannen zwischen Spitzen', [['als Kernloch für ein Gewinde', 'Kernlöcher sind zylindrisch. Die Zentrierbohrung hat eine 60°-Senkung.'], ['als Schmierloch für die Welle', 'Sie nimmt die Körnerspitze auf.'], ['als Senkung für den Kopf', 'Senkungen nehmen Schraubenköpfe auf, die Zentrierbohrung die Körnerspitze.']]),
      wahl('b) Freistich am Wellenabsatz dient …', p.o[1], 'als Werkzeugauslauf und Anlage', [['als Nut für einen Sicherungsring', 'Die Ringnut ist schmal und rechteckig. Der Freistich sitzt in der Ecke am Absatz.'], ['als Schmiernut für das Lager', 'Er gibt dem Schleifscheibenrand Platz.'], ['als Nut für einen O-Ring', 'O-Ring-Nuten liegen nicht in der Ecke am Absatz.']]),
      { k: 'c) Kernlochbohrer für M8', unit: 'mm', v: 6.8, d: 1, tol: 0.005 },
      { k: 'd) Durchgangsbohrung M8, Reihe mittel', unit: 'mm', v: 9, d: 1, tol: 0.005 },
      wahl('e) Anfräsung an einem Gussteil dient …', p.o[2], 'als ebene Auflage für den Kopf', [['als Dichtnut', 'Dichtnuten sind schmal und tief.'], ['als Freistich', 'Freistiche gibt es an Absätzen.']]),
      wahl('f) T-Nuten findet man …', p.o[3], 'auf Maschinentischen zum Spannen', [['an Wellen für Passfedern', 'Das sind Passfedernuten.'], ['in Bohrungen für Sicherungsringe', 'Das sind Ringnuten.']]),
    ],
    fehler: () => [{ ask: 2, v: 8, msg: 'Das Kernloch ist kleiner als der Nenndurchmesser: d − P = 8 − 1,25 ≈ 6,8 mm.' }, { ask: 3, v: 8.4, msg: '8,4 mm ist die Reihe fein. Mittel ist 9 mm, grob 10 mm.' }],
    tipps: () => ['Kernloch ≈ d − P (Steigung).', 'Durchgangsbohrung M8: fein 8,4, mittel 9, grob 10.', 'Zentrierbohrung: 60°-Senkung für die Körnerspitze.'],
    loesung: () => ['a) Spannen zwischen Spitzen beim Drehen und Schleifen. b) Werkzeugauslauf, damit das Gegenstück plan anliegt.', 'c) 8 − 1,25 = 6,75 → Bohrer <b>6,8 mm</b>. d) Reihe mittel: <b>9 mm</b>.', 'e) Ebene Auflage auf der rauen Gussfläche. f) Maschinentische, für T-Nutenschrauben.'],
  }),

  // ---------------- Buchtabellen (Tabellenbuch S. 126, 287, 288; 04.12.2026) ----------------
  task({
    id: 'nt8', karte: 'ringe', stufe: 1, familie: 'bild', title: 'Sicherungsring für Wellen: Tabelle lesen', src: 'Buch S. 287',
    gen: () => ({ r: pick(DIN471), o: o() }),
    draw: (p) => ringTabelle('welle', p.r.d1),
    text: (p) => `Eine Welle ⌀${p.r.d1} mm wird mit einem Sicherungsring nach DIN 471 gesichert. Lies aus der Tabelle.`,
    asks: (p) => [
      { k: 'a) Ringdicke s', unit: 'mm', v: p.r.s, d: 2 },
      { k: 'b) Nutdurchmesser d2', unit: 'mm', v: p.r.d2, d: 1 },
      { k: 'c) Nutbreite m (H13)', unit: 'mm', v: p.r.m, d: 2 },
      { k: 'd) Bundlänge n (min)', unit: 'mm', v: p.r.n, d: 1 },
      wahl('e) Toleranzklasse für d2', p.o[0], tolD2('welle', p.r.d1), (['h10', 'h11', 'h12', 'h13'].filter((x) => x !== tolD2('welle', p.r.d1))).map((x) => [x, 'Unter der Tabelle: d1 3…10 h10, 12…22 h11, 24…80 h12, 85…300 h13.'] as [string, string])),
    ],
    fehler: (p) => [{ ask: 1, v: p.r.d3, msg: 'd3 ist der Innendurchmesser des Rings (entspannt). Die Nut ist d2 in der Spalte «Nut».' }],
    tipps: () => ['Zeile mit dem Nennmass d1 suchen.', 'Spalten «Ring»: s, d3, d4, b. Spalten «Nut»: d2, m, n.', 'Die Toleranzklasse für d2 steht unter der Tabelle.'],
    loesung: (p) => [`Zeile d1 = ${p.r.d1}: s = <b>${kz(p.r.s)} mm</b>, d2 = <b>${kz(p.r.d2)} mm</b>, m = <b>${kz(p.r.m)} mm</b> (H13), n = <b>${kz(p.r.n)} mm</b> min.`, `d2 = ${kz(p.r.d2)} ${tolD2('welle', p.r.d1)}. Bezeichnung: Sicherungsring DIN 471-${p.r.d1}×${kz(p.r.s)}.`],
    loesungsbild: (p) => ringTabelle('welle', p.r.d1, true),
  }),

  task({
    id: 'nt9', karte: 'ringe', stufe: 1, familie: 'bild', title: 'Sicherungsring für Bohrungen: Tabelle lesen', src: 'Buch S. 287',
    gen: () => ({ r: pick(DIN472), o: o() }),
    draw: (p) => ringTabelle('bohrung', p.r.d1),
    text: (p) => `Ein Lager sitzt in einer Gehäusebohrung ⌀${p.r.d1} mm. Es wird mit einem Sicherungsring für Bohrungen gesichert.`,
    asks: (p) => [
      { k: 'a) Ringdicke s', unit: 'mm', v: p.r.s, d: 2 },
      { k: 'b) Nutdurchmesser d2', unit: 'mm', v: p.r.d2, d: 1 },
      { k: 'c) Nutbreite m', unit: 'mm', v: p.r.m, d: 2 },
      wahl('d) Der Nutdurchmesser d2 ist …', p.o[0], 'grösser als die Bohrung d1', [['kleiner als die Bohrung d1', 'Kleiner ist d2 bei der Welle. In der Bohrung geht die Nut nach aussen.'], ['gleich gross wie die Bohrung d1', 'Dann gäbe es keine Nut.']]),
      wahl('e) Toleranzklasse für d2', p.o[1], tolD2('bohrung', p.r.d1), [...['H11', 'H12', 'H13'].filter((x) => x !== tolD2('bohrung', p.r.d1)).map((x): [string, string] => [x, 'Unter der Tabelle: d1 8…22 H11, 24…100 H12, 100…300 H13.']), [tolD2('bohrung', p.r.d1).replace('H', 'h'), 'Kleines h gilt für Wellen. Bohrungen haben grosse Buchstaben.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.r.d3, msg: 'd3 ist der Aussendurchmesser des Rings (entspannt). Die Nut ist d2.' }],
    tipps: () => ['Tabelle DIN 472 = für Bohrungen.', 'Bei der Bohrung liegt die Nut aussen: d2 > d1.', 'Bohrungen: Toleranzklasse mit grossem Buchstaben.'],
    loesung: (p) => [`DIN 472, d1 = ${p.r.d1}: s = <b>${kz(p.r.s)} mm</b>, d2 = <b>${kz(p.r.d2)} mm</b> ${tolD2('bohrung', p.r.d1)}, m = <b>${kz(p.r.m)} mm</b>.`, `Bezeichnung: Sicherungsring DIN 472-${p.r.d1}×${kz(p.r.s)}.`],
    loesungsbild: (p) => ringTabelle('bohrung', p.r.d1, true),
  }),

  task({
    id: 'nt10', karte: 'ringe', stufe: 2, familie: 'umgekehrt', title: 'Sicherungsring richtig bezeichnen', src: 'Buch S. 287',
    gen: () => { const art = pick(['welle', 'bohrung'] as const); return { art, r: pick(art === 'welle' ? DIN471.filter((x) => x.d1 >= 20) : DIN472), o: o() }; },
    draw: (p) => ringTabelle(p.art, p.r.d1),
    text: (p) => `Du brauchst einen Sicherungsring für ${p.art === 'welle' ? 'eine Welle' : 'eine Bohrung'} ⌀${p.r.d1} mm. Wie heisst er in der Stückliste?`,
    asks: (p) => {
      const din = p.art === 'welle' ? '471' : '472', anders = p.art === 'welle' ? '472' : '471';
      return [wahl('Bezeichnung', p.o[0], `Sicherungsring DIN ${din} – ${p.r.d1} x ${kz(p.r.s)}`, [
        [`Sicherungsring DIN ${anders} – ${p.r.d1} x ${kz(p.r.s)}`, `DIN ${anders} ist für ${p.art === 'welle' ? 'Bohrungen' : 'Wellen'}.`],
        [`Sicherungsring DIN ${din} – ${kz(p.r.s)} x ${p.r.d1}`, 'Zuerst kommt das Nennmass d1, dann die Dicke s.'],
        [`Sicherungsring DIN ${din} – ${kz(p.r.d2)} x ${kz(p.r.s)}`, 'Vorne steht das Nennmass d1, nicht der Nutdurchmesser d2.'],
      ])];
    },
    tipps: () => ['DIN 471 = Wellen, DIN 472 = Bohrungen.', 'Muster im Buch: Sicherungsring DIN 471-40×1,75.', 'd1 × s, beides in mm.'],
    loesung: (p) => [`<b>Sicherungsring DIN ${p.art === 'welle' ? 471 : 472} – ${p.r.d1} x ${kz(p.r.s)}</b>: d1 = ${p.r.d1} mm, s = ${kz(p.r.s)} mm.`],
  }),

  task({
    id: 'nt11', karte: 'ringe', stufe: 2, familie: 'rechnen', title: 'Nutlage für den Sicherungsring', src: 'Buch S. 126, 287',
    gen: () => ({ r: pick(DIN471.filter((x) => x.d1 >= 15 && x.d1 <= 60)), B: pick([12, 14, 15, 16, 18, 20]), o: o() }),
    draw: (p) => wellenNut({ a: 'a = ?', B: `B = ${p.B}`, d1: `⌀${p.r.d1}`, d2: 'd2' }),
    text: (p) => `Ein Wälzlager mit Breite B = ${p.B} mm liegt an der Wellenschulter an. Ein Sicherungsring DIN 471-${p.r.d1}×${kz(p.r.s)} hält es axial. Das Buch sagt: a = Wälzlagerbreite + Sicherungsringbreite. Die Bezugsfläche ist die Schulter.`,
    asks: (p) => [
      { k: 'a) Mass a', unit: 'mm', v: p.B + p.r.s, d: 2 },
      { k: 'b) Nutdurchmesser d2', unit: 'mm', v: p.r.d2, d: 1 },
      wahl('c) Abmasse für a', p.o[0], 'oben positiv, unten 0', [['oben 0, unten negativ', 'So sind die Abmasse für d2 an der Welle. Für a gilt: oben positiv, unten 0.'], ['oben und unten positiv', 'Das untere Abmass ist 0 (null).'], ['oben positiv, unten negativ', 'Dann könnte a zu kurz werden und der Ring passt nicht. Das untere Abmass ist 0.']]),
      wahl('d) Abmasse für d2 an der Welle', p.o[1], 'oben 0, unten negativ', [['oben positiv, unten 0', 'Das gilt bei der Bohrung. An der Welle darf die Nut nur tiefer werden.'], ['oben und unten negativ', 'Das obere Abmass ist 0 (null).'], ['oben positiv, unten negativ', 'Die Nut darf nicht flacher werden. Das obere Abmass ist 0.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.B, msg: 'Die Ringbreite fehlt. a = B + s.' }],
    tipps: () => ['Die Bemassung geht von der Anlagefläche (Schulter) aus.', 'a = Wälzlagerbreite + Sicherungsringbreite.', 'a: oben positiv, damit der Ring sicher in die Nut passt.'],
    loesung: (p) => ['a = B + s', `a = ${p.B} mm + ${kz(p.r.s)} mm = <b>${kz(p.B + p.r.s)} mm</b>`, `d2 = <b>${kz(p.r.d2)} mm</b> ${tolD2('welle', p.r.d1)} (Tabelle).`, 'Abmasse: a oben positiv, unten 0. d2 an der Welle oben 0, unten negativ.'],
  }),

  task({
    id: 'nt12', karte: 'dichtungen', stufe: 1, familie: 'bild', title: 'Radial-Wellendichtring wählen', src: 'Buch S. 288',
    gen: () => { const r = pick(DIN3760); return { r, d2: pick(r.d2), o: o() }; },
    draw: (p) => rwdrTabelle(p.r.d1),
    text: (p) => `Eine Welle ⌀${p.r.d1} mm wird gegen Öl abgedichtet. Die Gehäusebohrung hat ⌀${p.d2} mm. Gewählt: Form A, Elastomer NBR.`,
    asks: (p) => [
      { k: 'a) Breite b', unit: 'mm', v: p.r.b, d: 0 },
      { k: 'b) d3', unit: 'mm', v: p.r.d3, d: 1 },
      wahl('c) Bezeichnung', p.o[0], `RWDR DIN 3760-A ${p.r.d1}×${p.d2}×${p.r.b}-NBR`, [
        [`RWDR DIN 3760-A ${p.d2}×${p.r.d1}×${p.r.b}-NBR`, 'Zuerst kommt d1 (Welle), dann d2 (aussen).'],
        [`RWDR DIN 3760-A ${p.r.d1}×${p.r.b}×${p.d2}-NBR`, 'Reihenfolge: d1×d2×b.'],
        [`RWDR DIN 3760-A ${p.r.d1}×${p.d2}×${p.r.b}-FKM`, 'Gewählt ist NBR. FKM (Fluor-Kautschuk) ist ein anderes Elastomer.'],
      ]),
    ],
    tipps: () => ['Zeile d1 suchen, d2 muss dort vorkommen.', 'b und d3 gelten für die ganze Zeile.', 'Muster: RWDR DIN 3760-A 25×40×7-NBR.'],
    loesung: (p) => [`d1 = ${p.r.d1}: b = <b>${p.r.b} mm</b>, d3 = <b>${kz(p.r.d3)} mm</b>.`, `<b>RWDR DIN 3760-A ${p.r.d1}×${p.d2}×${p.r.b}-NBR</b>: Form A, d1 = ${p.r.d1} mm, d2 = ${p.d2} mm, b = ${p.r.b} mm, Nitril-Butadien-Kautschuk.`],
    loesungsbild: (p) => rwdrTabelle(p.r.d1, true),
  }),

  task({
    id: 'nt13', karte: 'dichtungen', stufe: 2, familie: 'rechnen', title: 'Einbaumasse für den Wellendichtring', src: 'Buch S. 288',
    gen: () => { const r = pick(DIN3760); return { r, d2: pick(r.d2), o: o() }; },
    draw: (p) => rwdrEinbau({ d1: `⌀${p.r.d1}`, d2: `⌀${p.d2}`, tiefe: 'Tiefe ?' }),
    text: (p) => `Der Ring RWDR DIN 3760-A ${p.r.d1}×${p.d2}×${p.r.b}-NBR kommt in die Gehäusebohrung. Das Buch gibt die Einbaumasse: Bohrungstiefe b + 0,3 (min), zylindrische Länge 0,85 · b (min).`,
    asks: (p) => [
      { k: 'a) Bohrungstiefe min', unit: 'mm', v: p.r.b + 0.3, d: 1 },
      { k: 'b) Zylindrische Länge min', unit: 'mm', v: 0.85 * p.r.b, d: 2 },
      wahl('c) Toleranzklassen', p.o[0], `Bohrung ⌀${p.d2} H8, Welle ⌀${p.r.d1} h11`, [[`Bohrung ⌀${p.d2} H11, Welle ⌀${p.r.d1} h8`, 'Vertauscht. Die Bohrung ist enger toleriert (H8), die Welle h11.'], [`Bohrung ⌀${p.d2} H7, Welle ⌀${p.r.d1} h6`, 'So eng muss es nicht sein. Das Buch nennt H8 und h11.'], [`Bohrung ⌀${p.d2} H7, Welle ⌀${p.r.d1} h11`, 'Die Welle stimmt. Für die Bohrung nennt das Buch H8.']]),
      wahl('d) Lauffläche der Welle', p.o[1], 'Ra 0,2 bis 0,8, drallfrei', [['Ra 1,6 bis 3,2, gedreht', 'Zu rau: Die Dichtlippe würde schnell verschleissen.'], ['Ra 0,2 bis 0,8, mit Drall', 'Der Rauwert stimmt. Aber Drall pumpt Öl hinaus, die Fläche muss drallfrei sein.'], ['Ra 0,8 bis 1,6, drallfrei', 'Zu rau. Das Buch nennt Ra 0,2 bis 0,8.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.r.b, msg: 'Die Bohrung muss 0,3 mm tiefer sein als der Ring breit ist: b + 0,3.' }],
    tipps: () => ['Tiefe = b + 0,3 mm (Mindestmass).', 'Zylindrische Länge = 0,85 · b (Mindestmass).', 'Bohrung H8, Welle h11, Lauffläche drallfrei geschliffen.'],
    loesung: (p) => ['Tiefe = b + 0,3', `Tiefe = ${p.r.b} + 0,3 = <b>${fmt(p.r.b + 0.3, 1)} mm</b> min`, `Zylindrische Länge = 0,85 · ${p.r.b} = <b>${fmt(0.85 * p.r.b, 2)} mm</b> min`, `Bohrung ⌀${p.d2} H8, Welle ⌀${p.r.d1} h11, Lauffläche Ra 0,2 bis 0,8 drallfrei.`],
  }),

  task({
    id: 'nt14', karte: 'dichtungen', stufe: 1, familie: 'bild', title: 'O-Ring-Bezeichnung lesen', src: 'Buch S. 288',
    gen: () => ({ r: pick(ISO3601), o: o() }),
    draw: (p) => oringTabelle(p.r.d2, p.r.g),
    text: (p) => `In der Stückliste steht: <b>O-Ring ISO 3601-1-${p.r.g}B-${kz(p.r.d1)}×${kz(p.r.d2)}-N</b>.`,
    asks: (p) => [
      { k: 'a) Innendurchmesser d1', unit: 'mm', v: p.r.d1, d: 2 },
      { k: 'b) Schnurstärke d2', unit: 'mm', v: p.r.d2, d: 2 },
      wahl(`c) «${p.r.g}» ist …`, p.o[0], 'die Grössenbezeichnung', [['die Shore-Härte', 'Die Härte steht nicht in dieser Bezeichnung.'], ['die Toleranzklasse', 'Die Toleranzklasse ist der Buchstabe B nach der Grösse.'], ['der Innendurchmesser', 'Der Innendurchmesser d1 steht weiter hinten: d1 × d2.']]),
      wahl('d) «B» ist …', p.o[1], 'die Toleranzklasse', [['die Sorte für Benzin', 'B ist die Toleranzklasse (A, B: industrielle Anwendung).'], ['die Grössenbezeichnung', `Die Grösse ist ${p.r.g}.`], ['das Sortenmerkmal', 'Das Sortenmerkmal steht am Ende (N oder S).']]),
      wahl('e) «N» am Ende ist …', p.o[2], 'das Sortenmerkmal: allgemein', [['das Sortenmerkmal: speziell', 'Speziell wäre «S».'], ['der Werkstoff: Naturkautschuk', 'N ist das Sortenmerkmal «allgemeine Anwendungen».'], ['die Toleranzklasse: normal', 'Die Toleranzklasse ist das B nach der Grösse.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.r.d1 + 2 * p.r.d2, msg: 'Das wäre der Aussendurchmesser. d1 ist der Innendurchmesser.' }],
    tipps: () => ['Muster im Buch: O-Ring ISO 3601-1-121B-26,64×2,62-N.', 'Zahl = Grösse, Buchstabe danach = Toleranzklasse.', 'd1 × d2 = Innendurchmesser × Schnurstärke, am Ende das Sortenmerkmal.'],
    loesung: (p) => [`Grösse ${p.r.g}, Toleranzklasse B, d1 = <b>${kz(p.r.d1)} mm</b> innen, d2 = <b>${kz(p.r.d2)} mm</b> Schnurstärke, Sortenmerkmal N (allgemein).`],
  }),

  task({
    id: 'nt15', karte: 'dichtungen', stufe: 2, familie: 'rechnen', title: 'O-Ring-Nut auslegen', src: 'Buch S. 288',
    gen: () => ({ n: pick(ONUT.slice(0, 4)), gas: pick([true, false]), o: o() }),
    draw: (p) => onutTabelle(),
    text: (p) => `Ein Deckel wird mit einem O-Ring axial abgedichtet, ruhende Belastung. Schnurstärke d2 = ${kz(p.n.d2)} mm. Abgedichtet wird ${p.gas ? 'Druckluft (Gas)' : 'Öl (Flüssigkeit)'}.`,
    asks: (p) => [
      { k: 'a) Nuttiefe h', unit: 'mm', v: p.n.h, d: 1 },
      { k: 'b) Nutbreite b', unit: 'mm', v: p.gas ? p.n.bGas : p.n.bFl, d: 1 },
      { k: 'c) Verpressung', unit: '%', v: ((p.n.d2 - p.n.h) / p.n.d2) * 100, d: 0, tol: 0.03 },
    ],
    fehler: (p) => [{ ask: 1, v: p.gas ? p.n.bFl : p.n.bGas, msg: `Falsche Spalte. Für ${p.gas ? 'Gase' : 'Flüssigkeiten'} gilt die andere Spalte bei «axial dichtend».` }, { ask: 1, v: p.n.bRad, msg: 'Das ist b für radial dichtend. Hier dichtet der Ring axial.' }],
    tipps: () => ['Zeile mit der Schnurstärke d2 suchen.', 'h gilt für radial und axial. b: Spalte «axial dichtend», Flüssigkeit oder Gas.', 'Verpressung = (d2 − h) : d2 · 100 %.'],
    loesung: (p) => [`d2 = ${kz(p.n.d2)}: h = <b>${kz(p.n.h)} mm</b>, b = <b>${kz(p.gas ? p.n.bGas : p.n.bFl)} mm</b> (axial, ${p.gas ? 'Gase' : 'Flüssigkeiten'}).`, 'Verpressung = (d2 − h) : d2 · 100 %', `Verpressung = (${kz(p.n.d2)} − ${kz(p.n.h)}) : ${kz(p.n.d2)} · 100 % = <b>${fmt(((p.n.d2 - p.n.h) / p.n.d2) * 100, 0)} %</b>`],
    loesungsbild: (p) => oringNut({ h: `h = ${kz(p.n.h)}`, b: `b = ${kz(p.gas ? p.n.bGas : p.n.bFl)}`, verpresst: true }),
  }),

  task({
    id: 'nt16', karte: 'dichtungen', stufe: 2, familie: 'umgekehrt', title: 'Passenden O-Ring aussuchen', src: 'Buch S. 288',
    gen: () => { const d2 = pick([2.62, 3.53, 5.33]); const r = pick(ISO3601.filter((x) => x.d2 === d2).slice(1, -1)); return { r, o: o() }; },
    draw: (p) => oringTabelle(p.r.d2, p.r.g, false),
    loesungsbild: (p) => oringTabelle(p.r.d2, p.r.g),
    text: (p) => `Ein O-Ring mit Schnurstärke ${kz(p.r.d2)} mm soll innen etwa ⌀${Math.round(p.r.d1)} mm haben. Welche Grösse wählst du?`,
    asks: (p) => {
      const L = ISO3601.filter((x) => x.d2 === p.r.d2), i = L.indexOf(p.r);
      return [wahl('Grösse', p.o[0], p.r.g, [[L[i - 1].g, `${L[i - 1].g} hat d1 = ${kz(L[i - 1].d1)} mm.`], [L[i + 1].g, `${L[i + 1].g} hat d1 = ${kz(L[i + 1].d1)} mm.`]])];
    },
    tipps: () => ['Nur die Zeilen mit der richtigen Schnurstärke d2 ansehen.', 'Den Innendurchmesser d1 suchen, der am nächsten liegt.', 'Die Grösse steht in der Spalte rechts.'],
    loesung: (p) => [`d2 = ${kz(p.r.d2)}, d1 = ${kz(p.r.d1)} mm ≈ ${Math.round(p.r.d1)} mm → Grösse <b>${p.r.g}</b>.`],
  }),

  // ---------------- Arbeitsbuch Maschinenelemente 8.1.13 «Richtlinien zur Formgestaltung» (Schule, 13.12.2026) ----------------
  task({
    id: 'nt17', karte: 'formelemente', stufe: 2, familie: 'umgekehrt', title: 'Formelemente: Welche Norm gilt?', src: 'Arbeitsbuch 8.1.13, NA S. 216–245, NA 2022 S. 68, TB S. 220–241',
    gen: () => ({ o: o() }),
    draw: () => formelemente(),
    text: () => 'Arbeitsbuch Maschinenelemente 8.1.13 «Richtlinien zur Formgestaltung»: Formelemente sind genormt. Welche Norm gilt jeweils? (Nach Normen-Auszug und Tabellenbuch.)',
    asks: (p) => [
      wahl('a) Zentrierbohrung (am Fertigteil, ohne Gewinde)', p.o[0], 'ISO 6411', [['ISO 18388', 'ISO 18388 ist der Freistich.'], ['DIN 76-1', 'DIN 76-1 sind Gewindeausläufe und -freistiche.'], ['ISO 15065', 'ISO 15065 sind Senkungen für Senkschrauben.']]),
      wahl('b) Zentrierbohrung 60° mit Gewinde', p.o[1], 'DIN 332-2', [['ISO 6411', 'ISO 6411 ist die Zentrierbohrung ohne Gewinde.'], ['DIN 76-1', 'DIN 76-1 sind Gewindeausläufe.'], ['ISO 273', 'ISO 273 sind Durchgangslöcher.']]),
      wahl('c) Freistich am Wellenabsatz', p.o[2], 'ISO 18388', [['DIN 76-1', 'DIN 76-1 ist der Gewindefreistich.'], ['ISO 6411', 'ISO 6411 ist die Zentrierbohrung.'], ['DIN 650', 'DIN 650 sind T-Nuten.']]),
      wahl('d) Gewindeauslauf und Gewindefreistich', p.o[3], 'DIN 76-1', [['ISO 18388', 'ISO 18388 ist der Freistich ohne Gewinde.'], ['DIN 332-2', 'DIN 332-2 ist die Zentrierbohrung mit Gewinde.'], ['ISO 15065', 'ISO 15065 sind Senkungen.']]),
      wahl('e) Durchgangsloch für Schrauben', p.o[4], 'ISO 273', [['ISO 15065', 'ISO 15065 sind Senkungen.'], ['ISO 18388', 'ISO 18388 ist der Freistich.'], ['DIN 650', 'DIN 650 sind T-Nuten.']]),
      wahl('f) Senkung für Senkschrauben', p.o[5], 'ISO 15065', [['ISO 273', 'ISO 273 sind Durchgangslöcher.'], ['ISO 6411', 'ISO 6411 ist die Zentrierbohrung.'], ['DIN 76-1', 'DIN 76-1 sind Gewindeausläufe.']]),
      wahl('g) T-Nut im Maschinentisch', p.o[6], 'DIN 650', [['ISO 18388', 'ISO 18388 ist der Freistich.'], ['ISO 273', 'ISO 273 sind Durchgangslöcher.'], ['DIN 332-2', 'DIN 332-2 ist die Zentrierbohrung mit Gewinde.']]),
    ],
    tipps: () => ['Zentrierbohrung: ISO 6411 (ohne Gewinde), DIN 332-2 (mit Gewinde).', 'Freistich ISO 18388, Gewindefreistich DIN 76-1.', 'Durchgangsloch ISO 273, Senkung ISO 15065, T-Nut DIN 650.'],
    loesung: () => [
      'a) <b>ISO 6411</b>, z. B. «Zentrierbohrung ISO 6411-A4/8,5» (NA 3.10.1). b) <b>DIN 332-2</b>, z. B. «Zentrierbohrung DIN 332-D M8» (NA 3.10.2, bleibt am Teil).',
      'c) <b>ISO 18388</b>, z. B. «Freistich ISO 18388-E 0,8 × 0,3» (NA 2022, Kap. 1.15; im Tabellenbuch noch die frühere Norm DIN 509). d) <b>DIN 76-1</b> (NA 3.14).',
      'e) <b>ISO 273</b> (NA; Tabellenbuch: DIN EN 20273, Reihen fein, mittel, grob). f) <b>ISO 15065</b>, z. B. «Senkung ISO 15065-8» (TB; ältere Senkungen: DIN 74, DIN 974). g) <b>DIN 650</b> (TB, T-Nuten; Muttern DIN 508).',
      'Wellenende zylindrisch und Anfräsung: Dafür nennen Normen-Auszug und Tabellenbuch keine Norm. Im Arbeitsbuch steht «Norm bzw. Betriebsnorm»: Hier gilt die Betriebsnorm oder die Angabe des Lieferanten.',
    ],
  }),
];
