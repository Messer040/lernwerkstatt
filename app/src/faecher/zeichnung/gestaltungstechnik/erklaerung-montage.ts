// Bild-Erklärung Karte «Montage- und prüfgerecht»: gt33–gt38.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, type Bild } from '../../../core/schritte';
import { FARBE, M, R, WERKZEUG, ab, achse, bild, dopp, gelb, linie, oval, pf, pfBogen, ring, riss, schraffur, solo, strich, ton, weg, wort, type S } from './erklaerung-bilder';
import { VG } from './erklaerung-vorgang';

const teilH = (g: S, d: string) => weg(g, d, { fill: schraffur(g) });
// ---------- gt34 ----------
const platte = (g: S, drehen = 0, art: 'ink' | 'weg' = 'ink') => g.append(el('rect', { x: 180, y: 50, width: 300, height: 120, fill: art === 'ink' ? '#fff' : 'none', stroke: FARBE[art], 'stroke-width': 2.4, ...(drehen ? { transform: `rotate(${drehen} 250 80)`, 'stroke-dasharray': '7 5' } : {}) }));
const stift = (g: S, x: number, y: number, r = 11) => oval(g, x, y, r, r, C.INK);
// ---------- gt38: Bolzen etwas versetzt ----------
const einfuehren = (gut: boolean, x: number, tiefer: number, z: (g: S) => void): Bild => bild(220, 'Bolzen vor der Bohrung, vergrössert', (s) => {
  const o = 104 + tiefer;
  teilH(s, gut ? 'M330,24 H590 V100 H352 L330,78 Z' : 'M330,24 H590 V100 H330 Z'); linie(s, 330, gut ? 78 : 100, 330, 204, 2.4); if (gut) linie(s, 352, 100, 352, 204, 2.4); linie(s, 590, 100, 590, 204, 2.4);
  weg(s, gut ? `M60,204 V${o} H${x - 22} L${x},${o + 22} V204` : `M60,204 V${o} H${x} V204`, { fill: '#fff' }); if (gut) linie(s, x - 22, o, x - 22, 204, 2.4);
  wort(s, 110, 172, 'Bolzen'); wort(s, 560, 164, 'Bohrung', 'grau', R); achse(s, 40, 204, 610, 204); z(s);
});

export const MONTAGE: SchrittMap = {
  gt33: (p) => {
    const v = ab('lagerMontage', p);
    return E([
      ['Das Lager sitzt links mit Übermass auf der Welle. Es ist also etwas enger als sein Sitz. Man schiebt es von rechts auf. Ab wo klemmt es?', v.frage((g) => { ring(g, 215, 60, 34, 'gelb', 24); })],
      [`In ${v.S} ist die Welle bis zum Ende gleich dick. Das Lager klemmt schon am Anfang. Du musst es über die ganze Länge pressen.`, v.schlecht(VG.lagerMontage!.s)],
      ['Das braucht Zeit und viel Kraft. Der Sitz wird dabei verkratzt. Und die ganze Länge muss genau geschliffen sein. Beim Ausbauen beginnt das Gleiche von vorn.', v.schlecht((g) => { strich(g, 'M260,75 H580', 'weg', 6); for (let x = 280; x < 570; x += 38) riss(g, `M${x},86 l16,4`); wort(g, 415, 124, 'Kratzer', 'weg', M); wort(g, 600, 192, 'alles fein bearbeitet', 'weg', R); })],
      [`In ${v.G} ist die Welle rechts vom Sitz dünner. Das Lager gleitet lose bis zum Sitz. Pressen musst du nur das letzte kurze Stück.`, v.gut(VG.lagerMontage!.g)],
      [`Besser ist <b>${v.G}, weil das Lager nur auf seinem Sitz klemmt</b>. Überall gleicher Durchmesser wäre einfacher zu drehen, aber viel mühsamer zu montieren.`, v.ende],
    ]);
  },
  gt34: () => E([
    ['Schrauben klemmen die Platte fest. Passstifte (schwarz) legen ihre genaue Lage fest. Überlege: Was hält jeder einzelne Stift auf?', solo('passstifte', false, { z: (g) => { for (const [x, y] of [[260, 62], [440, 154], [440, 62]]) ring(g, x, y, 17); } })],
    ['Ein Stift allein: Die Platte kann sich nicht mehr verschieben. Drehen kann sie sich aber noch um den Stift. Die Lage ist noch unbestimmt.', bild(230, 'Platte mit einem Stift', (g) => { platte(g); platte(g, 12, 'weg'); stift(g, 250, 80); pfBogen(g, 'M508,120 A262,262 0 0 1 494,176', 'weg'); wort(g, 522, 112, 'dreht', 'weg'); })],
    ['Ein zweiter Stift, möglichst weit weg, stoppt das Drehen. Jetzt gibt es genau eine Lage. Mehr braucht es nicht.', bild(210, 'Platte mit zwei Stiften', (g) => { platte(g); stift(g, 250, 80); stift(g, 430, 142); dopp(g, 262, 84, 419, 138); wort(g, 330, 196, 'Lage eindeutig', 'gut', M); })],
    ['Das dritte Loch müsste in beiden Teilen exakt gleich liegen. Schon ein Hundertstel daneben, und der Stift passt nicht. Schlägt man ihn ein, verspannt sich die Platte.', bild(230, 'Dritter Stift trifft das Loch nicht', (g) => {
      platte(g); stift(g, 250, 80); stift(g, 250 + 180, 142); g.append(el('circle', { cx: 430, cy: 80, r: 12, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); g.append(el('circle', { cx: 437, cy: 76, r: 12, fill: 'none', stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '5 4' })); pf(g, 506, 52, 454, 72, 'weg', 2); wort(g, 514, 46, 'Loch im', 'weg'); wort(g, 514, 68, 'Grundteil', 'weg'); wort(g, 330, 204, 'stark übertrieben gezeichnet', 'grau', M);
    })],
    ['Verletzt ist: <b>eindeutig: Die Lage ist überbestimmt</b>. Unbestimmt wäre sie mit nur einem Stift. Hier legen drei Stifte fest, was zwei schon festlegen.', solo('passstifte', false, { u: true, zeigen: true })],
  ]),
  gt35: (p) => {
    const v = ab('verwechslung', p);
    return E([
      ['Der Deckel wird mit vier Schrauben befestigt. Die Ölbohrung muss oben sein, über dem Ölkanal. Dreh den Deckel in Gedanken um 180°. Passt er dann auch?', v.frage((g) => ring(g, 350, 55, 12))],
      [`In ${v.S} liegen die Löcher überall gleich weit vom Rand. Auch um 180° gedreht treffen alle vier Schrauben. Die Ölbohrung ist dann aber unten.`, v.schlecht(VG.verwechslung!.s)],
      ['Beim Montieren fällt das nicht auf. Alles lässt sich festschrauben. Der Ölkanal ist aber zugedeckt. Es kommt kein Öl durch, und die Maschine läuft trocken.', bild(200, 'Schnitt durch Gehäuse und falsch montierten Deckel', (g) => {
        teilH(g, 'M120,96 H296 V184 H120 Z M344,96 H540 V184 H344 Z'); teilH(g, 'M120,60 H540 V92 H120 Z'); ton(g, 'M298,98 H342 V184 H298 Z', FARBE.blau, 0.35); pf(g, 320, 178, 320, 112, 'blau'); ring(g, 320, 92, 28, 'weg', 14); wort(g, 320, 44, 'Deckel verschliesst den Kanal', 'weg', M); wort(g, 556, 146, 'Gehäuse', 'grau', { 'font-size': 18 });
      })],
      [`In ${v.G} ist ein Loch versetzt. Drehst du den Deckel, liegen zwei Löcher daneben. Er lässt sich gar nicht falsch festschrauben.`, v.gut(VG.verwechslung!.g)],
      [`Besser ist <b>${v.G}, weil der Deckel nur in einer Lage passt</b>. Mehrere mögliche Lagen klingen praktisch. Sie erlauben aber genau diesen Fehler.`, v.ende],
    ]);
  },
  gt36: (p) => {
    const v = ab('schluessel', p);
    return E([
      ['Du siehst die Schraube von oben, links steht eine Wand. Der gestrichelte Kreis zeigt den Platz, den der Schlüsselkopf beim Ansetzen und Drehen braucht.', v.frage((g) => gelb(g, 'M170,30 V180', 7))],
      [`In ${v.S} ragt der Kreis in die Wand. Dort ist kein Platz. Der Schlüssel lässt sich nicht richtig ansetzen und stösst an.`, v.schlecht(VG.schluessel!.s)],
      ['Die Schraube lässt sich so kaum anziehen, und auch nicht lösen. Bei der Wartung müsste man zuerst andere Teile abbauen. Oder der Schlüssel rutscht ab und verletzt dich.', v.schlecht((g) => { riss(g, 'M168,82 l-16,-9 M168,105 l-20,0 M168,128 l-16,9'); pfBogen(g, 'M404,126 A192,192 0 0 1 376,186', 'weg'); wort(g, 440, 168, 'geht nicht', 'weg'); })],
      [`In ${v.G} sitzt die Schraube weiter weg. Der ganze Kreis ist frei. Du kannst ansetzen, drehen und neu ansetzen.`, v.gut(VG.schluessel!.g)],
      [`Besser ist <b>${v.G}, weil der Schlüssel genug Platz zum Drehen hat</b>. Ein kürzerer Schlüssel löst das nicht. Das Problem ist der Kopf, nicht der Griff.`, v.ende],
    ]);
  },
  gt37: (p) => {
    const v = ab('pruefmass', p);
    return E([
      ['Beide Zeichnungen nennen die Länge 420. Stell dir vor, du musst sie am fertigen Teil messen. Wo berührt der Messschieber rechts das Teil?', v.frage((g) => ring(g, 560, 58, 22), (g) => ring(g, 560, 160, 22))],
      [`In ${v.S} geht das Mass zur Ecke oben rechts. Diese Ecke gibt es am Teil nicht mehr. Die Fase hat sie weggeschnitten. Es bleibt ein gedachter Punkt.`, v.schlecht((g) => { ton(g, 'M520,55 H560 V95 Z', FARBE.weg, 0.35); ring(g, 560, 55, 13, 'weg'); wort(g, 350, 112, 'Punkt liegt in der Luft', 'weg', M); })],
      ['Einen Punkt in der Luft kannst du nicht antasten. An der Fase rutscht der Messschenkel ab. Man müsste das Mass umrechnen. Das gibt Fehler.', bild(210, 'Messschenkel an der Fase', (g) => {
        weg(g, 'M60,80 H440 L520,160 V204 H60 Z', { fill: '#fff' }); g.append(el('path', { d: 'M440,80 H520 V160', fill: 'none', stroke: C.INK, 'stroke-width': 1.2, 'stroke-dasharray': '6 4' })); weg(g, 'M482,14 H520 V60 L486,122 L482,122 Z', { fill: WERKZEUG, stroke: C.GRAU }); pfBogen(g, 'M536,70 Q560,110 548,150', 'weg'); wort(g, 566, 66, 'rutscht', 'weg'); ring(g, 520, 80, 11, 'weg'); wort(g, 90, 150, 'Teil', 'grau');
      })],
      [`In ${v.G} geht das Mass zu den zwei Seitenflächen. Der Messschieber liegt links und rechts flach an. Du liest direkt ab.`, bild(230, 'Messschieber an den Seitenflächen', (g) => {
        weg(g, 'M120,40 H480 L520,80 V146 H120 Z', { fill: '#fff' }); const st = { fill: WERKZEUG, stroke: C.GRAU, 'stroke-width': 2 }; weg(g, 'M120,100 L96,150 V208 H544 V150 L520,100 V178 H120 Z', st); strich(g, 'M120,102 V146 M520,102 V146', 'gut', 6); wort(g, 320, 120, 'liegt an beiden Flächen an', 'gut', M); wort(g, 320, 200, 'Messschieber', 'grau', { ...M, 'stroke-width': 0 });
      })],
      [`Besser ist <b>${v.G}, weil das Mass an echten Flächen messbar ist</b>. Lesen kann man beide Masse gleich gut. Nur messen lässt sich bloss eines direkt.`, v.ende],
    ]);
  },
  gt38: (p) => {
    const v = ab('fase', p);
    return E([
      ['Der Bolzen soll in die Bohrung. Das Spiel ist klein. Von Hand triffst du die Mitte nie ganz genau. Schau, was am Rand aufeinandertrifft.', v.frage((g) => ring(g, 316, 82, 26))],
      [`In ${v.S} sind beide Kanten scharf. Sitzt der Bolzen nur wenig zu hoch, stösst er mit der Kante gegen die Stirnfläche. Er geht nicht hinein.`, einfuehren(false, 329, -10, (g) => { ring(g, 330, 98, 18, 'weg'); pf(g, 150, 136, 270, 136, 'blau'); })],
      ['Drückst du trotzdem, verkantet der Bolzen. Die scharfen Kanten schaben Späne ab und bilden Grat. Passung und Oberfläche sind beschädigt.', einfuehren(false, 329, -10, (g) => { riss(g, 'M328,94 L338,86 L334,78 L344,72'); wort(g, 356, 84, 'Grat', 'weg'); pf(g, 150, 136, 316, 136); wort(g, 220, 126, 'F', 'kraft', M); })],
      [`In ${v.G} haben beide Teile eine Fase. Schräge trifft auf Schräge. Der Bolzen rutscht daran in die Mitte und gleitet hinein.`, einfuehren(true, 344, -10, (g) => { strich(g, 'M322,94 L344,116 M330,78 L352,100', 'gut', 5); pfBogen(g, 'M372,122 Q400,124 420,140 H470', 'gut'); wort(g, 366, 190, 'rutscht in die Mitte', 'gut', { 'font-size': 18 }); })],
      [`Besser ist <b>${v.G}, weil die Fasen den Bolzen einführen</b>. Die Passung wird nicht lockerer. Hinter der Fase sind beide Durchmesser unverändert.`, v.ende],
    ]);
  },
};
