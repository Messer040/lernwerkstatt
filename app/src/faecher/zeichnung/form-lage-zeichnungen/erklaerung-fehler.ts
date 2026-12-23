// Bild-Erklärung Karte «Fehler finden»: fz5, fz6, fz13. Pro Rahmen ein Schritt, am Schluss die Verbesserung.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, type Bild } from '../../../core/schritte';
import { bild, blattBild, C, eben, gruen, kante, linie, lm, mantel, messuhr, rf, rm, senkrecht, urteil, wo, zoneForm } from './erklaerung-bilder';

const SCHLUSS = 'Kontrolle: Zwei Rahmen sind falsch, zwei richtig. So steht es auch im Auftrag.';

export const FEHLER: SchrittMap = {
  fz5: () => {
    const b = blattBild(5), k1 = [56, 22, '⌀0,02'] as const, k2 = [98, 22, '0,01'] as const, e1 = [149, 111.5, '0,02'] as const;
    return E([
      ['Stell jedem Rahmen zwei Fragen. Vergleicht das Symbol mit etwas anderem? Und steht ein Bezugsbuchstabe drin? Beides muss zusammenpassen.', b],
      ['Rahmen 1: Koaxialität vergleicht zwei Achsen. Dafür braucht es einen Bezug, und A steht da. ⌀ passt auch, denn die Zone ist ein Zylinder. <b>richtig</b>', rm(rf(b, ...k1, 0, 1, 2), 52, 61, 5, 6)],
      ['Rahmen 2: Zylindrizität prüft den Mantel nur mit sich selbst. Kein Bezug, kein ⌀. Der Wert ist der Abstand zwischen zwei Zylindern. <b>richtig</b>', rf(lm(b, C.V, [85, 60, 123, 60], [85, 84, 123, 84]), ...k2, 0, 1)],
      ['Rahmen 3: Beim Lauf dreht man das Teil. Aber um welche Achse? Das steht nirgends. Ohne Achse kann niemand messen. <b>falsch</b>', messuhr({ ohne: true, gross: true })],
      ['So wäre Rahmen 3 gut: <b>Einfacher Lauf 0,03 A</b>. Jetzt weiss man, um welche Achse sich das Teil dreht.', messuhr({ gross: true })],
      ['Rahmen 4: Ebenheit fragt nur, ob die Stirnfläche flach ist. Das A hat hier nichts zu suchen. <b>falsch</b>', rf(b, ...e1, 0, 2)],
      ['Ohne A wäre es richtig: <b>Ebenheit 0,02</b>. Soll die Fläche zur Achse passen, nimmt man ein anderes Symbol, zum Beispiel Rechtwinkligkeit 0,02 A.', eben('0,02')],
      [`${SCHLUSS} Merksatz: Form ohne Bezug, Lauf und Ort mit Bezug.`, urteil(b, [77, 18.5, true], [119, 25.5, true], [162, 25.5, false], [138, 116, false])],
    ]);
  },
  fz6: () => {
    const b = blattBild(6), k1 = [36, 12, '0,1'] as const, e1 = [152, 123, '0,2'] as const, e2 = [146, 100, '0,05'] as const;
    return E([
      ['Alle Rahmen sehen vollständig aus. Verfolge darum jeden Pfeil bis zum Teil. Frag: Passt die Zone zu diesem Element? Und wo steht das Dreieck A?', rm(b, 53, 102, 6, 9)],
      ['Rahmen 1: Die Pfeilspitze zeigt auf ein rundes Loch. Seine Achse soll am richtigen Ort sein, in jeder Richtung gleich genau. Vor 0,2 fehlt aber das ⌀. <b>falsch</b>', rm(rf(b, ...e1, 1), 126, 127, 7)],
      ['Ohne ⌀ ist die Zone nur in einer Richtung schmal. Quer dazu wäre alles erlaubt. Richtig wäre: <b>Position ⌀0,2 A</b>.', zoneForm('⌀0,2')],
      ['Rahmen 2: Der Pfeil zeigt auf die Unterseite. Dort sitzt auch das Dreieck A. Die Fläche soll also rechtwinklig zu sich selbst sein. Das geht nicht. <b>falsch</b>', rm(rm(rf(b, ...e2, 0, 2), 134, 97, 5), 53, 102, 6, 9)],
      ['An der Unterseite kann man nur die Form prüfen: Ist sie flach? Richtig wäre: <b>Ebenheit 0,05</b> ohne Bezug.', eben('0,05')],
      ['Rahmen 3: Die Oberseite soll überall gleich hoch über A liegen. Oberseite und Unterseite sind zwei verschiedene Flächen. Der Bezug ist da. <b>richtig</b>', lm(lm(rf(b, ...k1, 0, 1, 2), C.V, [73, 26, 113, 26]), C.M, [48, 96, 138, 96])],
      ['Rahmen 4: Rundheit prüft jeden Kreis der Bohrung für sich. Die Zone ist ein Ring, 0,02 breit. Darum kein Bezug und kein ⌀. <b>richtig</b>', mantel('0,02', true)],
      [`${SCHLUSS} Der Merksatz hier: Kein Element ist sein eigener Bezug.`, urteil(b, [173.5, 119, false], [175.5, 104, false], [61, 11, true], [173, 42, true])],
    ]);
  },
  fz13: () => {
    const b = blattBild(13), e1 = [86.25, 24, '⌀0,02'] as const, e2 = [51, 38, '0,05'] as const, k2 = [139.5, 75, '0,02'] as const;
    const teil: Bild = bild(210, 'Gleiche Toleranz auf jeden 100 mm', (s) => { kante(s, 'M70,110 H530 V170 H70 Z'); gruen(s, 74, 170, 526, 170); wo(s, 546, 176, 'A', C.M); for (const [x, y] of [[74, 98], [190, 66], [326, 34]]) { linie(s, x, y, x + 200, y, 6, { stroke: C.V }); wo(s, x + 100, y - 8, '100 mm', C.V, 'middle'); } });
    return E([
      ['Mach zwei Runden. Zuerst nur die Zonenform: Gehört ein ⌀ dazu? Dann nur die Buchstaben: Gibt es zu jedem ein Dreieck in der Zeichnung?', rm(b, 90, 73, 6, 9)],
      ['Rahmen 1: 0,01/100 heisst: 0,01 auf je 100 mm Länge, egal wo. Der Bezug A ist vorhanden, die zwei Flächen sind verschieden. <b>richtig</b>', teil],
      ['Rahmen 2: Der Pfeil zeigt auf eine ebene Fläche. Vor dem Wert steht aber ⌀, also ein Zylinder. Eine Fläche passt nicht in einen Zylinder. <b>falsch</b>', rm(lm(rf(b, ...e1, 1), C.V, [61, 58, 82, 58]), 78.75, 58, 4)],
      ['Die Zone der Ebenheit liegt zwischen zwei Ebenen. Richtig wäre: <b>Ebenheit 0,02</b>, ohne ⌀.', eben('0,02')],
      ['Rahmen 3: Hier steht der Bezug C. Such das Dreieck mit C. Es gibt nur eines mit A. Man weiss also nicht, wozu die Fläche rechtwinklig sein soll. <b>falsch</b>', rm(rf(b, ...e2, 2), 90, 73, 6, 9)],
      ['Gemeint ist die Unterseite. Richtig wäre: <b>Rechtwinkligkeit 0,05 A</b>. Dann stehen die zwei Ebenen der Zone senkrecht auf A.', senkrecht('flaeche', '0,05')],
      ['Rahmen 4: Die Unterseite ist selbst Bezug A. Darf sie eine Ebenheit haben? Ja, und das hilft sogar. Eine flache Auflage wackelt nicht. <b>richtig</b>', lm(rf(b, ...k2, 0, 1), C.M, [60, 67, 180, 67])],
      [`${SCHLUSS} ⌀ nur bei Achsen und Punkten, und jeder Buchstabe braucht sein Dreieck.`, urteil(b, [178, 27.5, true], [109.5, 27.5, false], [79, 42, false], [161, 79, true])],
    ]);
  },
};
