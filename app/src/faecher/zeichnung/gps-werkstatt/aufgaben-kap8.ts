// Lücken aus dem Kapitel «Form- und Lagetoleranzen»: Flächenprofil mit theoretisch exaktem Mass, kombinierte Zone CZ, Modifikatoren am Mass.
// Regeln: NA S. 132–133 (CZ, UF, Profil); TB S. 116 (E, CT, UF), S. 118 (CZ), S. 121 (Flächenprofil). Eigene Teile und Werte.
import { task, type Task } from '../../../core/types';
import { z } from '../../../core/gps';
import { C, el } from '../../../core/draw/svg';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { rahmenAufgabe, type RahmenDef } from './aufgaben';
import { MARK, Zeichnung } from './bilder';

const profil: RahmenDef = {
  id: 'w16', karte: 'mehr', stufe: 3, familie: 'bild', title: 'Gewölbte Fläche: Profil', src: 'NA S. 133; TB S. 121',
  text: 'Die ganze gewölbte Fläche oben muss zwischen zwei Flächen liegen. Ihr Abstand ist 0,1 mm, gemessen mit Kugeln ⌀0,1. Die Kugelmitten liegen auf der idealen Fläche mit R60 (Mass im Kästchen). Die Lage zu anderen Flächen ist hier nicht verlangt.',
  element: 'gewölbte Fläche', soll: [z('flaechenprofil', '0,1')], hoehe: 88,
  hilfe: {
    sym: 'Die ganze Fläche ist toleriert, nicht nur einzelne Linien. Und die Fläche ist gewölbt, also nicht eben.',
    zone: 'Kein ⌀: Die Zone liegt zwischen zwei Flächen. Die Kugeln beschreiben nur den Abstand.',
    bezug: 'Die Lage zu anderen Flächen ist nicht verlangt. Dann braucht es keinen Bezug.',
  },
  warum: 'Das Flächenprofil toleriert eine beliebig geformte Fläche. Die ideale Form steht als theoretisch exaktes Mass im Kästchen (R60). Die Zone liegt je zur Hälfte auf beiden Seiten: 0,05 mm aussen und 0,05 mm innen. Ohne Bezug wird nur die Form begrenzt, mit Bezug auch die Lage.',
  bild(d, l) {
    const E = 4, p = `M${36 * E},${46 * E} A${60 * E},${60 * E} 0 0 1 ${108 * E},${46 * E}`;
    d.s.append(el('path', { d: `${p} L${108 * E},${72 * E} L${36 * E},${72 * E} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    if (!d.ohneMarke) d.s.append(el('path', { d: p, fill: 'none', stroke: MARK, 'stroke-width': 6, 'stroke-opacity': 0.75 }));
    // Radius 60: Mitte (72|94), der Pfeil zeigt von innen auf den Bogen
    const a = (112 * Math.PI) / 180, px = 72 + 60 * Math.cos(a), py = 94 - 60 * Math.sin(a);
    d.pfeilLinie([[px, py], [72 + 28 * Math.cos(a), 94 - 28 * Math.sin(a)]]);
    d.ted(72 + 42 * Math.cos(a), 94 - 42 * Math.sin(a), 'R60');
    const b = (68 * Math.PI) / 180, qx = 72 + 60 * Math.cos(b), qy = 94 - 60 * Math.sin(b);
    if (l) d.rahmen(110, 10, this.soll, [[[qx + 10 * Math.cos(b), 0], [qx + 10 * Math.cos(b), qy - 10 * Math.sin(b)], [qx, qy]]]);
  },
};

/** Zwei Auflageflächen, ein Rahmen. cz: Zusatz hinter dem Wert. */
function zweiFlaechen(t: string, cz: boolean, zone = false): SVGSVGElement {
  const d = new Zeichnung(zone ? 84 : 78, cz ? 'Zwei Flächen mit kombinierter Toleranzzone' : 'Zwei Flächen mit einzelnen Toleranzzonen');
  d.teil([[30, 40], [54, 40], [54, 46], [100, 46], [100, 40], [124, 40], [124, 68], [30, 68]]);
  if (zone) {
    const band = (x: number, w: number) => d.s.append(el('rect', { x: x * 4, y: 37.75 * 4, width: w * 4, height: 18, fill: C.V, 'fill-opacity': 0.3, stroke: C.V, 'stroke-width': 1.2 }));
    if (cz) band(20, 114); else { band(27, 30); band(97, 30); }
    d.notiz(38, 78, cz ? 'Orange: eine Zone für beide Flächen' : 'Orange: zwei einzelne Zonen');
  }
  d.stelle(36, 54, 1); d.stelle(118, 54, 2);
  const zeile = z('ebenheit', cz ? `${t} CZ` : t);
  d.rahmen(58, 8, [zeile], [[[46, 0], [46, 40]], [[108, 0], [108, 40]]]);
  return d.s;
}

const kombi = task({
  id: 'w17', karte: 'mehr', stufe: 3, familie: 'rechnen', title: 'Zwei Flächen, eine Zone: CZ', src: 'NA S. 132; TB S. 118',
  gen: () => {
    const t = pick([5, 6, 8]), a0 = 0, a1 = rng(2, 3, 1), b0 = pick([2, 3, 4, 5].filter((x) => x !== a1)), b1 = b0 + rng(2, 3, 1);
    return { t, a0, a1, b0, b1, o: [mische(6), mische(6), mische(6)] };
  },
  draw: (p) => zweiFlaechen(`0,0${p.t}`, true),
  loesungsbild: (p) => zweiFlaechen(`0,0${p.t}`, true, true),
  text: (p) => `Die zwei Auflageflächen haben einen gemeinsamen Rahmen. Das Teil ist auf dem Messtisch ausgerichtet. Die Messuhr fährt beide Flächen ab, ohne neu auf null zu stellen. Fläche 1 zeigt 0 bis +${fmt(p.a1 / 100, 2)} mm. Fläche 2 zeigt +${fmt(p.b0 / 100, 2)} bis +${fmt(p.b1 / 100, 2)} mm. Rechne jeweils grösste minus kleinste Anzeige.`,
  asks: (p) => {
    const gut = p.b1 <= p.t;
    return [
      { k: 'a) Abweichung von Fläche 1 allein', unit: 'mm', v: p.a1 / 100, d: 2, exakt: true },
      { k: 'b) Abweichung von Fläche 2 allein', unit: 'mm', v: (p.b1 - p.b0) / 100, d: 2, exakt: true },
      { k: 'c) Abweichung beider Flächen zusammen', unit: 'mm', v: p.b1 / 100, d: 2, exakt: true },
      wahl('d) Urteil für die Angabe mit CZ', p.o[0], gut ? 'gut, beide passen in eine Zone' : 'Ausschuss, beide passen nicht in eine Zone', [
        [gut ? 'Ausschuss, beide passen nicht in eine Zone' : 'gut, beide passen in eine Zone', `Zusammen sind es ${fmt(p.b1 / 100, 2)} mm. Erlaubt sind ${fmt(p.t / 100, 2)} mm.`],
        ['gut, weil jede Fläche allein eben genug ist', 'CZ verlangt eine Zone für beide Flächen zusammen. Jede Fläche allein reicht nicht.'],
        ['nicht prüfbar, weil der Bezug fehlt', 'Ebenheit hat nie einen Bezug. Die Flächen werden gegenseitig verglichen.'],
      ]),
      wahl('e) Was gilt, wenn CZ im Rahmen fehlt?', p.o[1], 'Jede Fläche hat ihre eigene Zone.', [
        ['Nur die erste Fläche ist toleriert.', 'Zwei Pfeile zeigen auf zwei Flächen. Beide sind toleriert, aber einzeln.'],
        ['Beide Flächen haben eine Zone zusammen.', 'Das gilt nur mit CZ. Ohne Zusatz gilt jede Zone einzeln.'],
        ['Die Angabe ist ungültig.', 'Ein Rahmen darf auf mehrere Flächen zeigen. Dann gilt er für jede einzeln.'],
      ]),
      wahl('f) Wann brauchst du CZ?', p.o[2], 'Ein Teil liegt auf beiden Flächen auf.', [
        ['Zwei Teile liegen auf je einer Fläche auf.', 'Dann müssen die Flächen nicht gleich hoch sein. Einzelne Zonen genügen.'],
        ['Beide Flächen haben verschiedene Höhen.', 'Eine gemeinsame Ebenheitszone geht nur für Flächen auf gleicher Höhe.'],
        ['Eine Fläche braucht eine engere Toleranz.', 'Dann bekommt sie einen eigenen Rahmen. CZ gibt allen die gleiche Zone.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 1, v: p.b1 / 100, msg: 'Das ist nur die grösste Anzeige. Ziehe die kleinste Anzeige dieser Fläche ab.' },
    { ask: 2, v: (p.a1 + p.b1 - p.b0) / 100, msg: 'Nicht die zwei Abweichungen zusammenzählen. Nimm die grösste und die kleinste Anzeige von beiden Flächen.' },
  ],
  tipps: () => ['Abweichung = grösste − kleinste Anzeige.', 'CZ = kombinierte Zone: Beide Flächen liegen in der gleichen Zone.', 'Vergleiche bei CZ die ganze Spanne über beide Flächen mit der Toleranz.'],
  loesung: (p) => [
    'Abweichung = grösste Anzeige − kleinste Anzeige',
    `a) ${fmt(p.a1 / 100, 2)} − 0 = ${fmt(p.a1 / 100, 2)} mm. b) ${fmt(p.b1 / 100, 2)} − ${fmt(p.b0 / 100, 2)} = ${fmt((p.b1 - p.b0) / 100, 2)} mm.`,
    `c) Über beide Flächen: ${fmt(p.b1 / 100, 2)} − 0 = ${fmt(p.b1 / 100, 2)} mm.`,
    `d) ${fmt(p.b1 / 100, 2)} mm ${p.b1 <= p.t ? '≤' : '>'} ${fmt(p.t / 100, 2)} mm: ${p.b1 <= p.t ? 'gut' : 'Ausschuss'}.`,
    'e) Ohne CZ gilt der Wert für jede Fläche einzeln. Die Flächen dürfen dann verschieden hoch sein.',
    'f) CZ braucht es, wenn ein Teil auf beiden Flächen zugleich aufliegt. Sonst wackelt es.',
  ],
});

type M = 'E' | 'CT' | 'CZ' | 'UF';
const MODI: Record<M, { name: string; was: string; faelle: string[] }> = {
  E: { name: 'Ⓔ beim Mass', was: 'Ⓔ ist die Hüllbedingung: Das Teil darf die ideale Hülle nirgends durchstossen.', faelle: ['Ein Bolzen muss auf seiner ganzen Länge in eine ideale Bohrung passen.', 'Eine krumme Welle darf nicht in der Passung klemmen, auch wenn jeder Durchmesser stimmt.'] },
  CT: { name: 'CT beim Mass', was: 'CT macht aus mehreren Zylindern mit gleichem Mass ein einziges Grössenmass.', faelle: ['Zwei Lagersitze mit gleichem ⌀ gelten zusammen als ein einziger Zylinder.', 'Drei getrennte Absätze mit gleichem ⌀ werden wie ein langer Zylinder geprüft.'] },
  CZ: { name: 'CZ im Toleranzrahmen', was: 'CZ gibt mehreren Flächen eine gemeinsame Toleranzzone.', faelle: ['Vier Füsse müssen zusammen in einer einzigen Ebenheitszone liegen.', 'Zwei getrennte Auflageflächen müssen in der gleichen Zone von 0,05 mm liegen.'] },
  UF: { name: 'UF beim Mass oder Rahmen', was: 'UF vereinigt Teilflächen zu einem einzigen Geometrieelement.', faelle: ['Drei Ringstücke bilden zusammen einen unterbrochenen Zylinder.', 'Bogen und Gerade zwischen zwei Buchstaben gelten zusammen als eine Profilfläche.'] },
};
const modi = task({
  id: 'w18', karte: 'mehr', stufe: 3, familie: 'begruenden', title: 'E, CT, CZ oder UF?', src: 'TB S. 116, 118; NA S. 132–133',
  gen: () => ({ f: mische(4).slice(0, 3).map((i) => ({ i, j: pick([0, 1]) })), o: [mische(6), mische(6), mische(6)] }),
  text: () => 'Kurzzeichen am Mass oder im Toleranzrahmen ändern, was eine Angabe bedeutet. Welches Zeichen passt zu welcher Anforderung?',
  asks: (p) => p.f.map(({ i, j }, n) => {
    const k = Object.keys(MODI) as M[], r = MODI[k[i]];
    return wahl(`${'abc'[n]}) ${r.faelle[j]}`, p.o[n], r.name, k.filter((_, x) => x !== i).map((x) => [MODI[x].name, MODI[x].was] as [string, string]));
  }),
  tipps: () => ['E: Hülle um ein einzelnes Grössenmass.', 'CT und CZ beginnen mit «gemeinsam»: T gehört zum Mass (Grössenmass), Z zur Zone im Rahmen.', 'UF = vereinigtes Element: Teilstücke werden zu einer Fläche.'],
  loesung: (p) => p.f.map(({ i }, n) => { const r = MODI[(Object.keys(MODI) as M[])[i]]; return `${'abc'[n]}) <b>${r.name}</b>: ${r.was}`; }),
});

export const AUFGABEN_KAP8 = [rahmenAufgabe(profil), kombi, modi] as Task[];
