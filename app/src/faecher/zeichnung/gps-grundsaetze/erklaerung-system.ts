// Bild-Erklärung GPS-System und Operatoren (g25–g30): jede Teilfrage mit eigenem Gedanken und Bild.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, mittellinie, txt } from '../../../core/draw/svg';
import { E, dazu, hebe, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import { spez } from './bilder14405';
import * as G from './bilderGrund';
import { R, RQ, bild, bildVon, feld, hakenIn, kette, merk, quer, regal, ring, strich, wort } from './erklaerung-bilder';

const mz = (...i: number[]) => i.map((n) => [8, 50 + n * 38, 300, 32] as [number, number, number, number]);
const matrix = (l = -1): Bild => () => B.matrix(l);
const KEIN: Record<string, string> = {
  Härte: 'Härte ist eine Eigenschaft des Werkstoffs. An der Gestalt des Teils ändert sie nichts.',
  Werkstoff: 'Der Werkstoff steht im Schriftfeld. Er sagt, woraus das Teil ist, nicht welche Gestalt es hat.',
  Passung: 'Eine Passung entsteht erst zwischen zwei Teilen. Jedes einzelne Teil hat dabei nur ein Grössenmass.',
  Bezug: 'Ein Bezug ist der Ausgangspunkt für Richtung, Ort und Lauf. Er sagt, wovon aus gemessen wird, und beschreibt selber keine Abweichung.',
  Gewicht: 'Das Gewicht folgt aus Volumen und Dichte. Es ist keine geometrische Eigenschaft.',
};
const winkelBild: Bild = bild(200, 'Winkel als Grössenmass und als Abstand', (s) => {
  G.poly(s, [[40, 100], [230, 45], [230, 155]]); s.append(el('path', { d: 'M148,69 A112,112 0 0 1 148,131', fill: 'none', stroke: C.L, 'stroke-width': 2 }));
  wort(s, 185, 107, '32°', { fill: C.L, 'font-weight': 700 }); wort(s, 140, 188, 'Keil: Grössenmass');
  const cx = 470, cy = 130; line(s, cx, cy, cx + 120, cy, { stroke: C.GRAU }); line(s, cx, cy, cx + 85, cy - 85, { stroke: C.GRAU });
  s.append(el('circle', { cx: cx + 100, cy, r: 13, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: cx + 71, cy: cy - 71, r: 13, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }), el('path', { d: `M${cx + 62},${cy} A62,62 0 0 0 ${cx + 44},${cy - 44}`, fill: 'none', stroke: C.L, 'stroke-width': 2 }));
  wort(s, cx + 24, cy - 48, '45°', { fill: C.L, 'font-weight': 700 }); wort(s, 500, 188, 'Bohrungen: Abstand');
});
const radiusBild = (messen: boolean): Bild => bild(210, 'Radius an einer Ecke', (s) => {
  s.append(el('path', { d: 'M120,180 V50 H300 A110,110 0 0 1 410,160 V180 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }), el('circle', { cx: 300, cy: 160, r: 4, fill: C.INK }));
  mittellinie(s, 280, 160, 330, 160); mittellinie(s, 300, 140, 300, 178);
  if (messen) { line(s, 300, 160, 377.8, 82.2, { stroke: C.L, 'stroke-width': 2.4, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }); txt(s, 392, 74, 'R: Abstand zur Mitte', { 'font-size': 18, fill: C.L }); txt(s, 424, 140, 'Bogen: Form', { 'font-size': 18, fill: C.V }); s.append(el('path', { d: 'M300,50 A110,110 0 0 1 410,160', fill: 'none', stroke: C.V, 'stroke-width': 5, opacity: 0.6 })); }
  else { txt(s, 392, 74, 'gegenüber ist nichts:', { 'font-size': 18, fill: C.V }); txt(s, 418, 100, 'kein Zweipunktmass', { 'font-size': 18, fill: C.V }); }
});
/** Grenze 20,00 mit Funktionsniveau 100 % links, 0 % rechts. */
const niveau = (b: Bild, n: 1 | 2): Bild => dazu(b, (s) => {
  s.append(el('rect', { x: 44, y: 78, width: 274, height: 38, fill: C.M, opacity: 0.2 })); wort(s, 130, 70, 'Funktion 100 %', { fill: C.M, 'font-weight': 700 });
  if (n > 1) { s.append(el('rect', { x: 322, y: 78, width: 262, height: 38, fill: C.F, opacity: 0.16 })); wort(s, 510, 70, 'Funktion 0 %', { fill: C.F, 'font-weight': 700 }); }
});
const verlauf = (art: 'echt' | 'norm'): Bild => bild(230, 'Funktion über dem Durchmesser', (s) => {
  line(s, 70, 180, 600, 180, { 'stroke-width': 2 }); line(s, 70, 180, 70, 24, { 'stroke-width': 2 });
  txt(s, 14, 48, '100', { 'font-size': 18 }); txt(s, 20, 72, '%', { 'font-size': 18 }); txt(s, 40, 186, '0', { 'font-size': 18 });
  if (art === 'echt') s.append(el('path', { d: 'M70,44 H270 C340,44 370,180 470,180 H590', fill: 'none', stroke: C.GRAU, 'stroke-width': 3, 'stroke-dasharray': '9 6' }));
  else s.append(el('path', { d: 'M70,44 H330 V180 H590', fill: 'none', stroke: C.M, 'stroke-width': 4 }));
  line(s, 330, 30, 330, 186, { stroke: C.L, 'stroke-dasharray': '5 4', 'stroke-width': 1.6 }); wort(s, 330, 212, '20,00', { fill: C.L, 'font-weight': 700 });
  txt(s, 372, 76, art === 'echt' ? 'Wirklichkeit: fliessend' : 'Annahme: scharf', { 'font-size': 18, fill: art === 'echt' ? C.GRAU : C.M, 'font-weight': 600 });
});
/** Drei Operationen für LP am Teil. */
const rezept = (n: number): Bild => kette('Operationen für das Zweipunktmass', [{ t: ['Mantel', 'abtrennen'], u: '1.' }, { t: ['Punktepaar', 'erfassen'], u: '2.' }, { t: ['Abstand', 'auswerten'], u: '3.' }], Array.from({ length: n }, (_, i) => i));
const opKette = (an: number[]): Bild => kette('Funktion, Spezifikation, Prüfung', [{ t: ['Funktions-', 'operator'], u: 'was es können muss' }, { t: ['Spezifikations-', 'operator'], u: 'was gezeichnet ist' }, { t: ['Verifikations-', 'operator'], u: 'was gemessen wird' }], an);
const kopfBlatt = (n: number): Bild => dazu(() => G.zeichnungsblatt({ teil: 'teile', benennung: 'Benennung: Deckel' }), (s) => {
  if (n > 0) spez(s, 472, 214, n > 1 ? ['Tolerierung ISO 8015', '(AD)'] : ['Tolerierung ISO 8015'], { fs: 19 });
  if (n > 2) spez(s, 480, 250, ['Werknorm 4711:2026'], { fs: 19 });
});
const zeit = (gut: boolean): Bild => bild(190, 'Zeitstrahl: Ausgaben einer Norm', (s) => {
  const P: [number, string, string][] = [[80, 'Ausgabe 1', '2010'], [210, 'Ausgabe 2', '2016'], [340, 'Zeichnung', '2018'], [470, 'Ausgabe 3', '2024'], [580, 'Prüfung', '2026']];
  line(s, 30, 90, 620, 90, { 'stroke-width': 2, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` });
  P.forEach(([x, t, j], i) => {
    const z = i === 2 || i === 4;
    s.append(el('circle', { cx: x, cy: 90, r: 9, fill: gut && i === 1 ? '#ffd84d' : z ? C.V : C.L, stroke: C.INK, 'stroke-width': 1.4 }));
    wort(s, x, z ? 66 : 122, t, { fill: z ? C.V : C.L, 'font-weight': 600 }); wort(s, x, z ? 122 : 66, j, { fill: C.GRAU });
  });
  if (gut) { s.append(el('path', { d: 'M336,140 C310,176 240,176 213,134', fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': `url(#${s.getAttribute('data-mid')}M)` })); txt(s, 330, 176, 'die letzte davor', { 'font-size': 18, fill: C.M, 'font-weight': 600 }); }
});

export const SYSTEM: SchrittMap = {
  g25: (p: { l: number; k: string }) => {
    const b = bildVon('g25', p), n = B.MERKMALE9[p.l], voll = matrix();
    const grup = p.l < 2 ? 'den Massen' : 'den vier geometrischen Toleranzarten';
    return E([
      ['Lerne die neun Merkmale in drei Gruppen: zuerst die Masse, dann Form und Lage, zuletzt die Oberfläche.', b],
      ['Oberfläche: drei Zeilen, alle da. Darüber müssen zwei Masse (Grössenmass, Abstand) und vier Toleranzarten stehen (Form, Richtung, Ort, Lauf).', feld(b, ...mz(6, 7, 8))],
      [`a) Hake ab, was dasteht. Bei ${grup} fehlt ein Name: <b>«${n}»</b>. Zähle nach: 2 + 4 + 3 = 9.`, feld(voll, ...mz(p.l))],
      [`b) Ein Merkmal muss die <b>Gestalt</b> beschreiben. ${KEIN[p.k]} Kein Merkmal ist also: <b>«${p.k}»</b>.`, merk(voll, `${p.k}: in keiner Zeile`)],
      [`c) Ein Winkel hat zwei Rollen. Am Keil ist er ein Grössenmass. Zwischen zwei Bohrungen gibt er einen Abstand an. Also: ${R('g25', p, 2)}.`, winkelBild],
      ['d) Beim Radius ist gegenüber kein zweiter Punkt. Ein Grössenmass ist er darum nicht.', radiusBild(false)],
      [`Der Radius ist der Abstand vom Mittelpunkt, und der Bogen hat eine Form. Also: ${R('g25', p, 3)}. «Grössenmass und Abstand» gilt nur für Winkel.`, radiusBild(true)],
    ]);
  },
  g26: (p) => {
    const b = bildVon('g26', p), spalten = dazu(b, (s) => { for (let j = 0; j < 7; j++) s.append(el('rect', { x: 314 + j * 44, y: 26, width: 38, height: 24, fill: '#ffd400', 'fill-opacity': 0.34, stroke: '#e0b400', 'stroke-width': 2 })); });
    return E([
      ['Lies die Matrix wie eine Tabelle: links stehen die Merkmale untereinander, oben sind die Kettenglieder nummeriert.', b],
      ['a) Zähle die Zeilen in Gruppen: 2 Masse, 4 Toleranzarten, 3 für die Oberfläche. Das gibt <b>9</b> Merkmale.', feld(b, ...mz(0, 1, 2, 3, 4, 5, 6, 7, 8))],
      ['b) Zähle die Spalten: 1 bis 7. Jede Normenkette hat <b>7</b> Kettenglieder. Verwechsle die Zahlen nicht: Zeilen 9, Spalten 7.', spalten],
      ['c) Wozu eine Kette? Nimm das Grössenmass ⌀20 ±0,1. Du gibst es an, misst es am Teil und schaust, ob es passt.', kette('Drei Dinge müssen möglich sein', [{ t: ['festlegen'], u: '⌀20 ±0,1' }, { t: ['messen'], u: '20,06 mm' }, { t: ['vergleichen'], u: '20,06 ≤ 20,10' }], [])],
      [`Fehlt eines der drei, ist die Angabe nutzlos. Die Antwort: ${R('g26', p, 2)}. Fertigen und Verkaufen gehören nicht in diese Kette.`, kette('Drei Dinge müssen möglich sein', [{ t: ['festlegen'], u: '⌀20 ±0,1' }, { t: ['messen'], u: '20,06 mm' }, { t: ['vergleichen'], u: '20,06 ≤ 20,10' }], [0, 1, 2])],
      ['d) Ein Gewinde braucht Angaben, die keine Zeile hat, etwa Steigung und Flanken. In die neun Zeilen passt das nicht.', merk(b, 'Gewinde? Zahnrad?')],
      [`Man hängt darum neue Zeilen mit eigenen Normen an: ${R('g26', p, 3)}. «Eine zusätzliche Spalte» wäre ein neues Kettenglied für alle Merkmale.`, bild(210, 'Weitere Normenketten', (s) => {
        ['Oberflächenunvollkommenheit', 'Gewinde', 'Zahnräder', 'Giessen, Schweissen'].forEach((t, i) => {
          const y = 14 + i * 46; s.append(el('rect', { x: 8, y, width: 300, height: 34, rx: 4, fill: i ? '#ffe98a' : '#dbe8f6', stroke: C.STAHLRAND, 'stroke-width': 1.4 })); txt(s, 18, y + 23, t, { 'font-size': 18 });
          for (let j = 0; j < 7; j++) s.append(el('rect', { x: 314 + j * 44, y, width: 38, height: 34, rx: 4, fill: i ? '#fff3bf' : '#f2f4f7', stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
        });
      })],
    ]);
  },
  g27: (p) => {
    const b = bildVon('g27', p);
    return E([
      ['Teil 1 liegt 0,001 mm über der Grenze, Teil 2 liegt 0,001 mm darunter. In der Hand merkst du keinen Unterschied. Beim Lesen der Zeichnung schon.', b],
      ['In Wirklichkeit wird ein Teil nicht schlagartig unbrauchbar. Mit einem fliessenden Übergang könnte man aber nie klar entscheiden.', verlauf('echt')],
      ['Darum nimmt die Norm eine scharfe Grenze an: innerhalb der Toleranz 100 %, ausserhalb 0 %. Etwas dazwischen gibt es nicht.', verlauf('norm')],
      [`a) 20,001 ist grösser als 20,00. Das Teil liegt ausserhalb: ${R('g27', p, 0)}. «99 %» wäre ein Zwischenwert, den die Norm nicht kennt.`, niveau(b, 2)],
      [`b) Die scharfe Kante liegt genau beim Höchstmass. Wo die Toleranz endet, endet auch die Funktion: ${R('g27', p, 1)}.`, merk(niveau(b, 2), 'Toleranzgrenze = Funktionsgrenze')],
      [`c) Wer eine so scharfe Grenze setzt, muss sie genau kennen. Die Norm nimmt an, dass alles vollständig untersucht ist: ${R('g27', p, 2)}.`, dazu(verlauf('norm'), (s) => hakenIn(s, 366, 140))],
      ['Kontrolle mit Teil 2: 19,999 mm ist kleiner als 20,00 mm, liegt also innerhalb des Höchstmasses. Für diese Grenze gilt 100 %. Das passt zu a).', hebe(niveau(b, 1), 'Teil 2: 19,999')],
    ]);
  },
  g28: (p) => {
    const b = bildVon('g28', p);
    return E([
      ['Hinter ⌀20 ±0,1 steckt mehr, als man sieht. Denke an ein Kochrezept: Was macht man, und in welcher Reihenfolge?', b],
      [`a) Für das Zweipunktmass braucht es drei Schritte nacheinander. Vertauschen geht nicht. Ein solches Rezept ist der Spezifikationsoperator: ${R('g28', p, 0)}.`, rezept(3)],
      ['b) Fehlt im Rezept ein Schritt, rechnet jeder anders. Am unrunden Teil gibt es dann mehrere richtige Durchmesser.', quer({ lp: true, kreise: [{ ...RQ.aussen, t: 'aussen gemessen?' }, { ...RQ.innen, t: 'innen gemessen?', farbe: C.V }] })],
      [`Ein vollständiges Rezept lässt nur eine Deutung zu: ${R('g28', p, 1)}. «Die Messunsicherheit» bleibt trotzdem, denn sie entsteht erst beim Prüfen.`, merk(rezept(3), 'alles festgelegt = nur 1 Deutung')],
      ['c) Vor der Zeichnung kommt die Funktion, zum Beispiel «Die Welle muss sich im Lager drehen». Auch sie braucht einen Operator.', opKette([0])],
      [`Der Name sagt es: ${R('g28', p, 2)}. Die Spezifikation bildet ihn nach, die Prüfung bildet wieder die Spezifikation nach.`, opKette([0, 1, 2])],
      [`d) Zurück zur Zeichnung: Hinter ±0,1 steht kein Zeichen. Dann gilt der Standard, ${R('g28', p, 3)}. «Das Hüllmass» bräuchte ein eigenes Zeichen.`, hebe(() => G.welleAngabe({ spez: ['⌀20 ±0,1'], lp: true }), 'LP')],
    ]);
  },
  g29: (p) => {
    const b = bildVon('g29', p);
    return E([
      ['Die Firma will den Standard ändern: Statt LP soll überall die Hülle gelten. Wo muss das stehen, damit es jeder sieht?', b],
      ['Betroffen sind alle Zylinder und alle Paare paralleler Flächen. An jedem Mass ein Zeichen zu setzen, wäre keine Standardfestlegung.', strich(b, [60, 110, 180, 110], [60, 160, 180, 160], [210, 80, 210, 190], [310, 80, 310, 190])],
      [`a) Was für die ganze Zeichnung gilt, steht beim Zeichnungskopf, wie der Massstab: ${R('g29', p, 0)}.`, feld(kopfBlatt(0), [320, 190, 306, 156])],
      [`b) Das Kürzel kommt aus dem Englischen: «Altered Default». Altered = abgewandelt, Default = Standard. Also ${R('g29', p, 1)}.`, hebe(kopfBlatt(2), 'AD')],
      ['c) Wer das liest, fragt dreimal: Welches System? Ist etwas geändert? Wo steht die Änderung?', kopfBlatt(3)],
      [`Drei Fragen, drei Angaben: Hinweis «Tolerierung ISO 8015», Symbol AD, dazu das Dokument (hier eine erfundene Werknorm). Also ${R('g29', p, 2)}.`, hebe(kopfBlatt(3), 'Tolerierung ISO 8015', 'AD', 'Werknorm 4711:2026')],
      ['d) Normen werden erneuert. Die Konstruktion konnte beim Zeichnen nur kennen, was es damals gab (Jahre als Beispiel).', zeit(false)],
      [`Darum gilt ${R('g29', p, 3)}. «Die neueste am Tag der Prüfung» würde alte Zeichnungen nachträglich verändern.`, zeit(true)],
    ]);
  },
  g30: (p) => {
    const b = bildVon('g30', p), blattb: Bild = () => G.zeichnungsblatt({ teil: 'platte', spez: ['⌀12 H7'], benennung: 'Benennung: Platte', zeilen: ['ISO 2768-mK'] });
    return E([
      ['Zwei Bücher benutzen verschiedene Wörter. Vergleiche nicht die Namen, sondern was auf jeder Stufe steht.', b],
      ['Die Fachkunde zählt auf: Grundnorm, allgemeine Normen, ergänzende Normen. Auch das sind drei Stufen in derselben Reihenfolge.', dazu(b, (s) => ['Grundnorm', 'allgemeine', 'ergänzende'].forEach((t, i) => txt(s, 520, 53 + i * 70, t, { 'font-size': 18, fill: C.V, 'font-weight': 600 })))],
      [`a) Allgemeintoleranzen gelten für ein Fertigungsverfahren. Das ist die dritte Stufe: ${R('g30', p, 0)}. Komplementär ist das Fremdwort für ergänzend.`, dazu(feld(b, [130, 160, 380, 54]), (s) => txt(s, 520, 193, 'ergänzende', { 'font-size': 18, fill: C.V, 'font-weight': 600 }))],
      ['b) Schau auf das Blatt: ISO 2768 ist selber eine GPS-Norm. Sie wird hier genannt. Was löst das aus?', hebe(blattb, 'ISO 2768-mK')],
      [`Eine Norm aufgerufen, alle aufgerufen. Auch ISO 8015 mit der Unabhängigkeit: ${R('g30', p, 1)}.`, regal([0, 1, 2, 3, 4, 5, 6], 'ISO 2768 genannt: alle gelten')],
      ['«Nein, nur mit Hinweis beim Schriftfeld» stimmt nicht. Nach Normen-Auszug ist «Tolerierung ISO 8015» möglich, aber nicht zwingend.', ring(blattb, 510, 244, 112, 20)],
      [`c) Spezifizieren machst du am Schreibtisch, bevor es ein Teil gibt. Es heisst: ${R('g30', p, 2)}.`, kette('Spezifizieren und Prüfen', [{ t: ['spezifizieren', '= festlegen'], u: 'Konstruktion' }, { t: ['fertigen'], u: 'Werkstatt' }, { t: ['verifizieren', '= prüfen'], u: 'Messraum' }], [0])],
      ['«Tatsächliche Abweichungen genau messen» kommt erst am Schluss. Das ist Prüfen, nicht Spezifizieren.', kette('Spezifizieren und Prüfen', [{ t: ['spezifizieren', '= festlegen'], u: 'Konstruktion' }, { t: ['fertigen'], u: 'Werkstatt' }, { t: ['verifizieren', '= prüfen'], u: 'Messraum' }], [2])],
    ]);
  },
};
