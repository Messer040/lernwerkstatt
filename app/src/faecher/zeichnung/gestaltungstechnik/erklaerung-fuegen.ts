// Bild-Erklärung Karte «Schweissen, Kleben, Löten, Korrosion»: gt27–gt32, gt52.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, type Bild } from '../../../core/schritte';
import { FARBE, M, R, ab, bild, dopp, linie, linien, oval, paar, pf, ring, riss, schraffur, solo, strich, ton, weg, wort, type S } from './erklaerung-bilder';
import { VG } from './erklaerung-vorgang';

const teilH = (g: S, d: string) => weg(g, d, { fill: schraffur(g) });
const fluss = (g: S, gut: boolean) => linien(g, [0, 1, 2, 3, 4].map((i) => { const a = 78 + i * 13.5, b = 95 + i * 5; return gut ? `M156,${a} H240 L330,${b} H552` : `M156,${a} H318 C332,${a} 330,${b} 350,${b} H552`; }));
/** Wurzel gross: Steg steht im Winkel w (Grad) auf dem Gurt. */
const wurzel = (spitz: boolean, z: (g: S) => void): Bild => bild(230, 'Nahtwurzel, vergrössert', (s) => {
  teilH(s, 'M60,180 H600 V216 H60 Z');
  if (spitz) { weg(s, 'M330,180 V150 L394,118 Q416,154 404,180 Z', { fill: '#3c4650', stroke: C.INK }); teilH(s, 'M200,180 L560,16 L574,46 L280,180 Z'); } else { teilH(s, 'M240,16 H276 V180 H240 Z'); weg(s, 'M276,124 L332,180 H276 Z', { fill: '#3c4650', stroke: C.INK }); }
  z(s);
});
/** Lötspalt gross: Lot steigt in den engen Spalt. */
const spaltLot = (g: S, h: number, bis: number) => {
  teilH(g, 'M20,60 H284 V84 H20 Z'); teilH(g, `M20,${84 + h} H284 V${108 + h} H20 Z`);
  g.append(el('rect', { x: 22, y: 84, width: bis, height: h, fill: '#3c4650' }));
};
const edel = (hier: string[]): Bild => bild(170, 'Unedel und edel', (s) => {
  linie(s, 40, 90, 604, 90, 3, { 'marker-end': `url(#${s.getAttribute('data-mid')}L)` }); wort(s, 40, 150, 'unedel: löst sich auf', 'weg'); wort(s, 604, 150, 'edel', 'gut', R);
  for (const [x, t] of [[110, 'Aluminium'], [330, 'Stahl'], [520, 'Kupfer']] as const) { oval(s, x, 90, 11, 11, hier.includes(t) ? FARBE.weg : C.L); txt(s, x, 64, t, { ...M, 'font-size': 21, 'font-weight': hier.includes(t) ? 700 : 500 }); }
  if (hier.length === 2) dopp(s, 126, 108, hier[1] === 'Stahl' ? 314 : 504, 108);
});

export const FUEGEN: SchrittMap = {
  gt27: (p) => {
    const v = ab('nahtUebergang', p);
    return E([
      ['Ein dickes und ein dünnes Blech werden stumpf verschweisst. F zieht an beiden Enden. Schau, wo die Dicke wechselt und wo die Naht liegt.', v.frage((g) => ring(g, 338, 105, 34, 'gelb', 46), (g) => { ring(g, 338, 105, 24, 'gelb', 30); ring(g, 286, 105, 34, 'gelb', 46); })],
      [`In ${v.S} springt die Dicke genau an der Naht. Die äusseren Kraftlinien müssen dort scharf nach innen. Es gibt eine Spannungsspitze.`, v.schlecht((g) => { fluss(g, false); ring(g, 336, 78, 16, 'weg'); ring(g, 336, 132, 16, 'weg'); wort(g, 372, 66, 'Linien eng', 'weg'); })],
      ['Auch die Naht selbst ist eine kritische Stelle: neues Gefüge, Einbrandkerben, Eigenspannungen. Sprung und Naht am gleichen Ort, das ist doppelt ungünstig. Hier reisst es zuerst.', v.schlecht((g) => { riss(g, 'M348,86 L354,96 L347,106 L354,116 L348,126'); wort(g, 372, 66, 'Naht und Sprung', 'weg'); })],
      [`In ${v.G} ist das dicke Blech angeschrägt. Die Linien laufen in der Schräge langsam zusammen. An der Naht sind beide Bleche gleich dick. Dort laufen die Linien schon gerade.`, v.gut((g) => { fluss(g, true); wort(g, 250, 60, 'Schräge lenkt um', 'gut'); })],
      [`Besser ist <b>${v.G}, weil die Naht nicht im Querschnittssprung liegt</b>. Mehr Nahtmenge ist nicht das Ziel. Entscheidend ist der Ort der Naht.`, v.ende],
    ]);
  },
  gt28: () => E([
    ['Die Rippe stützt den Steg gegen den Gurt. Die schwarzen Streifen sind Nähte. Zähle, wie viele im Eck zusammenkommen.', solo('nahtKreuzung', false, { z: (g) => ring(g, 346, 146, 26) })],
    ['Drei Nähte treffen sich: Rippe am Steg (1), Rippe am Gurt (2) und Steg am Gurt (3). Diese Stelle wird dreimal stark erhitzt.', solo('nahtKreuzung', false, { z: VG.nahtKreuzung!.s })],
    ['Jede Naht zieht sich beim Abkühlen zusammen. Im Eck ziehen drei Nähte in drei Richtungen. Der Werkstoff kann nicht nachgeben. So entstehen hohe Eigenspannungen und Risse.', solo('nahtKreuzung', false, { z: (g) => { pf(g, 372, 128, 372, 78, 'weg'); pf(g, 384, 138, 440, 138, 'weg'); pf(g, 316, 134, 276, 134, 'weg'); riss(g, 'M342,136 L350,142 L345,149 L354,156'); wort(g, 600, 60, 'alle ziehen am Eck', 'weg', R); } })],
    ['Schneidet man die Ecke der Rippe weg, berührt sie die Halsnaht nicht mehr. Die Naht zwischen Steg und Gurt läuft ungestört durch.', solo('nahtKreuzung', true, { u: true, z: VG.nahtKreuzung!.g })],
    ['Verbesserung: <b>Rippe im Eck freischneiden</b>. Stärker schweissen wäre falsch. Noch mehr heisses Schweissgut im Eck gibt noch mehr Spannung.', solo('nahtKreuzung', true, { u: true, zeigen: true })],
  ]),
  gt29: () => E([
    ['Im spitzen Winkel zwischen den zwei Blechen soll eine Kehlnaht entstehen. Die Elektrode (grau) kommt von rechts. Wie weit kommt sie hinein?', solo('zugaenglich', false, { z: (g) => ring(g, 312, 144, 20) })],
    ['Die Bleche laufen immer enger zusammen. Die Elektrode ist zu dick und steckt fest. Der Lichtbogen brennt weit vor der Ecke.', solo('zugaenglich', false, { z: VG.zugaenglich!.s })],
    ['So wird nur vorn etwas aufgetragen. Ganz hinten bleibt ein Hohlraum. Dort sind die Bleche nicht verbunden. Das ist ein Bindefehler, und von aussen sieht man ihn nicht.', wurzel(true, (g) => { ring(g, 312, 172, 26, 'weg', 16); wort(g, 60, 110, 'Wurzel leer', 'weg'); pf(g, 158, 118, 288, 166, 'weg', 2); wort(g, 420, 170, 'Naht nur vorn', 'ink'); })],
    ['Also: <b>Die Elektrode erreicht die Nahtwurzel nicht</b>. Zu dick wird die Naht nicht. Ihr fehlt gerade der wichtigste Teil.', solo('zugaenglich', false, { u: true, zeigen: true })],
    ['Besser ist ein offener Winkel. Die Elektrode kommt schräg bis ganz in die Ecke. Die Wurzel wird aufgeschmolzen und verbunden.', wurzel(false, (g) => { linie(g, 500, 24, 330, 140, 16, { stroke: '#9aa5b1', 'stroke-linecap': 'round' }); ring(g, 282, 172, 22, 'gut'); wort(g, 350, 172, 'Wurzel verbunden', 'gut'); })],
  ]),
  gt30: (p) => {
    const v = ab('kleben', p), kl = (g: S, w: number, h: number, art: 'weg' | 'gut') => g.append(el('rect', { x: 152 - w / 2, y: 104 - h / 2, width: w, height: h, fill: FARBE[art], opacity: 0.75, stroke: C.INK, 'stroke-width': 1.5 }));
    return E([
      ['Zwei Bleche sind verklebt. F zieht an beiden Seiten. Der Klebstoff ist die dunkle Schicht. Wie gross ist sie, und wie wird sie belastet?', v.frage((g) => ring(g, 332, 102, 26), (g) => ring(g, 350, 100, 62, 'gelb', 24))],
      [`In ${v.S} stossen die Bleche stumpf zusammen. Die Klebefläche ist nur so hoch wie das Blech dick ist. F zieht senkrecht dazu. Die Schicht wird auseinandergerissen.`, v.schlecht(VG.kleben!.s)],
      [`In ${v.G} liegen die Bleche übereinander. F will sie gegeneinander verschieben. Das ist Abscherung. Die ganze Überlappung hält dagegen.`, v.gut(VG.kleben!.g)],
      ['Vergleiche die Flächen bei gleich breitem Blech. Klebstoff ist viel weniger fest als Stahl. Darum braucht er viel Fläche. Die gibt nur die Überlappung.', paar({ t: 'Stumpfstoss', gut: false, z: (g) => { kl(g, 200, 25, 'weg'); wort(g, 152, 150, 'Breite × Dicke', 'grau', M); } }, { t: 'Überlappung', gut: true, z: (g) => { kl(g, 200, 100, 'gut'); wort(g, 152, 178, 'Breite × Überlappung', 'grau', M); } }, 200)],
      [`Besser ist <b>${v.G}, weil die Klebefläche auf Abscherung belastet ist</b>. Eine dickere Schicht hilft nicht. Dünn hält besser. Zug und Schälen vermeidet man.`, v.ende],
    ]);
  },
  gt31: (p) => {
    const v = ab('loeten', p);
    return E([
      ['Zwei dünne Rohre werden verlötet und auf Zug belastet. Das Lot ist weicher als das Rohr. Suche die dunkle Lotfläche in beiden Bildern.', v.frage((g) => { ring(g, 330, 75, 17); ring(g, 330, 125, 17); }, (g) => { ring(g, 370, 74, 40, 'gelb', 13); ring(g, 370, 126, 40, 'gelb', 13); })],
      [`In ${v.S} stossen die Rohre stumpf aneinander. Das Lot haftet nur auf der dünnen Rohrwand. F reisst es direkt auseinander.`, v.schlecht((g) => { strich(g, 'M330,68 V82 M330,118 V132', 'weg', 9); wort(g, 330, 158, 'Fläche: nur die Wanddicke', 'weg', M); wort(g, 330, 54, 'Zug', 'kraft', M); })],
      [`In ${v.G} steckt ein Rohr in der Muffe des anderen. Das Lot haftet auf der ganzen Überdeckung, rundherum. F belastet es auf Abscherung.`, v.gut((g) => { strich(g, 'M340,74 H400 M340,126 H400', 'gut', 6); wort(g, 370, 164, 'Fläche: ganze Überdeckung', 'gut', M); wort(g, 370, 48, 'Abscherung', 'kraft', M); })],
      ['Der Spalt muss eng sein. Nur in einen engen Spalt zieht sich das flüssige Lot von selbst hinein. Das ist die Kapillarwirkung. Ein weiter Spalt bleibt teilweise leer.', paar({ t: 'enger Spalt', gut: true, z: (g) => { spaltLot(g, 7, 260); pf(g, 60, 146, 250, 146, 'gut'); wort(g, 152, 172, 'Lot zieht hinein', 'gut', M); } }, { t: 'weiter Spalt', gut: false, z: (g) => { spaltLot(g, 30, 70); wort(g, 190, 106, 'leer', 'weg', M); wort(g, 152, 172, 'Lot bleibt stehen', 'weg', M); } }, 190)],
      [`Besser ist <b>${v.G}, weil die Muffe eine grosse Lötfläche ergibt</b>. Wenig Lot beim Stumpfstoss ist kein Vorteil. Es heisst: wenig Fläche, die hält.`, v.ende],
    ]);
  },
  gt32: () => E([
    ['Zwei Bleche überlappen. Links ist eine Naht, rechts ist der Spalt offen. Das Teil steht im Regen. Verfolge einen Wassertropfen.', solo('spalt', false, { z: (g) => ring(g, 424, 108, 22) })],
    ['Der Spalt ist sehr eng. Er saugt das Wasser hinein bis zur Naht. Aussen trocknet das Blech bald wieder. Im Spalt kommt keine Luft durch, dort bleibt es nass.', solo('spalt', false, { z: (g) => { strich(g, 'M304,108 H440', 'blau', 5); for (const [x, y] of [[462, 70], [500, 60], [446, 64]]) { linie(g, x + 6, y - 16, x, y, 2.4, { stroke: C.L }); } pf(g, 476, 132, 426, 112, 'blau', 2.4); wort(g, 484, 144, 'Wasser', 'blau'); } })],
    ['Stahl, Wasser und Sauerstoff geben Rost. Im Spalt rostet es unbemerkt weiter. Rost braucht mehr Platz als Stahl. Er drückt die Bleche auseinander, und die Farbe hilft innen nicht.', solo('spalt', false, { z: (g) => { ton(g, 'M306,102 H420 V114 H306 Z', FARBE.weg, 0.8); pf(g, 380, 98, 380, 66, 'weg'); pf(g, 380, 118, 380, 150, 'weg'); wort(g, 396, 70, 'Rost drückt', 'weg'); } })],
    ['Es passiert also: <b>Im offenen Spalt beginnt Korrosion</b>. Kontaktkorrosion ist es nicht. Dafür bräuchte es zwei verschiedene Metalle. Hier sind zwei gleiche Bleche verschweisst.', solo('spalt', false, { u: true, zeigen: true })],
    ['Besser: Auch die zweite Seite dicht zuschweissen. Dann kommt kein Wasser hinein. Der Regen läuft aussen ab.', solo('spalt', true, { u: true, zeigen: true })],
  ]),
  gt52: () => E([
    ['Eine Stahlschraube klemmt ein Teil aus Aluminium. Beide berühren sich direkt, und es regnet. Was braucht es, damit hier etwas korrodiert?', solo('kontakt', false, { z: (g) => { ring(g, 300, 86, 20); ring(g, 400, 86, 20); } })],
    ['Zwei verschiedene Metalle und Wasser wirken wie eine kleine Batterie. Es fliesst ein Strom. Dabei löst sich das unedlere Metall auf. Das ist hier das Aluminium.', edel(['Aluminium', 'Stahl'])],
    ['Am Teil sieht das so aus: Wasser liegt um den Schraubenkopf. Rund um den Kopf wird das Aluminium weggefressen. Die Schraube sitzt immer lockerer.', solo('kontakt', false, { z: (g) => { ton(g, 'M236,86 Q250,66 294,70 V86 Z M464,86 Q450,66 406,70 V86 Z', C.L, 0.45); ton(g, 'M250,87 H316 V112 Q280,110 250,87 Z M450,87 H384 V112 Q420,110 450,87 Z', FARBE.weg, 0.85); wort(g, 350, 30, 'Alu wird weggefressen', 'weg', M); } })],
    ['Fehlt der direkte Kontakt, fliesst kein Strom. Eine Hülse und eine Scheibe aus Kunststoff trennen die Metalle. Das Wasser allein schadet dann viel weniger.', solo('kontakt', true, { u: true, zeigen: true })],
    ['Lösung: <b>Schraube und Aluminium mit Isolierung trennen</b>. Ein noch edleres Metall macht es schlimmer. Der Abstand zum Aluminium wird grösser, der Strom auch.', edel(['Aluminium', 'Kupfer'])],
  ]),
};
