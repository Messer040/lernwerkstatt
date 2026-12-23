// Bild-Erklärung Karten «Einzel, gemeinsam, System» und «Primär, sekundär, tertiär»: b5–b11, b19, b20.
import type { SchrittMap } from '../../../core/erklaerung';
import { z } from '../../../core/gps';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { ring, strich } from '../bemassung/erklaerung-bilder';
import { indikator } from '../../../core/draw/gps';
import * as B from './bilder';
import { C, aufgabe, band, bezug, bild, el, felder, gruen, linie, mitRahmen, nurRahmen, paar, quader, rahmenGelb, schief, setz, wo } from './erklaerung-bilder';

type Drei = [string, string, string];
const reiheGelb = (b: Bild, i: number, art: number): Bild => dazu(b, (s) => {
  const r = B.DREI_RAHMEN[art][0], n = r.bezug.filter(Boolean).length;
  rahmenGelb(s, 100, 30 + i * 62, r, ...Array.from({ length: n }, (_, k) => k + 2));
});
/** Welle in zwei Lagern: gemeinsame Achse grün. schief = nur an A ausgerichtet, die Achse läuft an B vorbei. */
const zweiLager = (nurA: boolean) => bild(230, nurA ? 'Nur Bezug A' : 'Gemeinsamer Bezug A-B', (s) => {
  const p = [[90, 90], [190, 90], [190, 60], [390, 60], [390, 90], [490, 90], [490, 140], [390, 140], [390, 170], [190, 170], [190, 140], [90, 140]];
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  linie(s, 190, 60, 190, 170, 2.4); linie(s, 390, 60, 390, 170, 2.4);
  bezug(s, 130, 140, 'A', 'down', 8); bezug(s, 450, 140, 'B', 'down', 8);
  if (nurA) { linie(s, 60, 120, 530, 88, 2.6, { stroke: C.M, 'stroke-dasharray': '24 4 3 4' }); wo(s, 536, 82, '?', C.M); } else linie(s, 60, 115, 530, 115, 2.6, { stroke: C.M, 'stroke-dasharray': '24 4 3 4' });
  gruen(s, 94, 140, 114, 140); gruen(s, 146, 140, 186, 140); if (!nurA) { gruen(s, 394, 140, 434, 140); gruen(s, 466, 140, 486, 140); }
});
const P4 = (w: string, b: string[]) => z('position', w, b, { zone: '⌀' });
/** Lage der Bohrung in der Platte: Zone als Kreis (Draufsicht), TED-Masse gelb. */
const mitZone = (b: Bild, w: string): Bild => dazu(b, (s) => { s.append(el('circle', { cx: 320, cy: 160, r: 11, fill: '#fbc9a8', 'fill-opacity': 0.8, stroke: C.V, 'stroke-width': 2 })); wo(s, 300, 118, `Zone ⌀${w}`, C.V, 'end'); });

/** Schritte zum Ausrichten der Platte (b7, b20): Unterseite, lange Kante, kurze Kante. */
const platte = (b: Bild, w: string, u: string, lang: string, kurz: string): [string, Bild][] => {
  const r = P4(w, [u, lang, kurz]), m = (bb: Bild, n: number) => mitRahmen(bb, 384, 108, r, n);
  return [
    ['Was ist toleriert? Die Achse der Bohrung. Was soll stimmen? Ihre <b>Lage</b>. Sie steht mit zwei Massen im Kästchen fest, 50 und 26. Lage mit solchen Massen heisst: Symbol <b>Position</b>.', m(ring(ring(b, 220, 312, 22, 17), 88, 212, 20, 17), 1)],
    [`Der Text nennt einen Zylinder. Ein Zylinder hat einen Durchmesser, darum gehört ⌀ vor den Wert: <b>⌀${w}</b>. Der Zylinder steht genau am idealen Ort.`, mitZone(m(b, 2), w)],
    [`Jetzt die Bezüge. Lies im Text nur das Wort <b>zuerst</b>. Zuerst liegt die Unterseite ${u} auf, mit 3 Punkten. Also steht ${u} im ersten Bezugsfeld.`, m(dazu(b, (s) => s.append(el('rect', { x: 122, y: 74, width: 396, height: 188, fill: C.M, 'fill-opacity': 0.16 }))), 3)],
    [`Dann schiebst du das Teil an die lange Kante ${lang}. Sie berührt mit 2 Punkten. ${lang} kommt ins zweite Feld.`, m(dazu(b, (s) => gruen(s, 124, 264, 516, 264)), 4)],
    [`Zuletzt kommt die kurze Kante ${kurz} mit 1 Punkt. Sie steht im dritten Feld. Fertig: Position | ⌀${w} | ${u} | ${lang} | ${kurz}.`, m(dazu(b, (s) => gruen(s, 120, 76, 120, 260)), 5)],
  ];
};

export const ARTEN: SchrittMap = {
  b5: (p) => {
    const reihe = p.reihe as number[], b: Bild = () => B.dreiRahmen(reihe), n = (a: number) => reihe.indexOf(a);
    return E([
      ['Vergiss Symbol und Wert. Schau nur auf die Felder ganz rechts. Zähle: Wie viele <b>Felder</b> und wie viele <b>Buchstaben pro Feld</b>?', dazu(b, (s) => reihe.forEach((r, i) => rahmenGelb(s, 100, 30 + i * 62, B.DREI_RAHMEN[r][0], ...B.DREI_RAHMEN[r][0].bezug.filter(Boolean).map((_, k) => k + 2))))],
      [`a) Ein Feld, aber zwei Buchstaben mit Bindestrich: A-B. Der Strich verbindet die zwei. Der gemeinsame Bezug steht in <b>Rahmen ${n(0) + 1}</b>.`, reiheGelb(b, n(0), 0)],
      [`b) Drei Felder, in jedem ein Buchstabe. Sie gelten der Reihe nach. Das Bezugssystem steht in <b>Rahmen ${n(1) + 1}</b>.`, reiheGelb(b, n(1), 1)],
      [`c) Ein Feld mit einem Buchstaben. Einfacher geht es nicht. Der Einzelbezug steht in <b>Rahmen ${n(2) + 1}</b>.`, reiheGelb(b, n(2), 2)],
      ['d) Beispiel zu A-B: Eine Welle liegt gleichzeitig in zwei Lagern. Beide Sitze geben zusammen eine Achse. Also: <b>Zwei Elemente bilden zusammen einen Bezug</b>.', zweiLager(false)],
      ['Primär und sekundär ist etwas anderes. Dafür braucht es zwei Felder: A | B. Mit Bindestrich sind A und B gleich wichtig, keiner kommt zuerst.', bild(150, 'A-B und A | B', (s) => {
        ([['A-B'], ['A', 'B']]).forEach((q, i) => { const r = z('koaxialitaet', '0,03', q, { zone: '⌀' }), y = 24 + i * 60; indikator(s, 120, y, [r]); rahmenGelb(s, 120, y, r, ...q.map((_, k) => k + 2)); });
        wo(s, 300, 45, 'gleich wichtig', C.INK); wo(s, 300, 105, 'A zuerst, dann B', C.INK);
      })],
    ]);
  },
  b6: () => {
    const b = aufgabe('b6'), r = z('koaxialitaet', '0,03', ['A-B'], { zone: '⌀' }), m = (bb: Bild, n: number) => mitRahmen(bb, 320, 24, r, n);
    const pf = (bb: Bild): Bild => dazu(bb, (s) => { linie(s, 320, 39, 296, 39, 1.2); linie(s, 296, 39, 296, 112, 1.2, { 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }); });
    return E([
      ['Füll den Rahmen von links nach rechts. Drei Fragen: Was ist toleriert? Wie sieht die Zone aus? Wozu muss es stimmen? Toleriert ist die orange Achse.', m(b, 0)],
      ['Die Achse vom Mittelteil soll auf einer anderen Achse liegen. Achse auf Achse heisst gleiche Mitte. Das Symbol dafür sind zwei Kreise mit gleicher Mitte: <b>Koaxialität</b>.', m(b, 1)],
      ['Die Zone ist ein Zylinder. Darum steht das Zeichen ⌀ vor dem Wert: <b>⌀0,03</b>. Ohne ⌀ wäre die Zone nicht rund.', m(dazu(b, (s) => band(s, 200, 168, 192, 16)), 2)],
      ['Die Mitte der Zone ist die <b>gemeinsame</b> Achse beider Lagersitze. A und B zählen gleich viel. Beide stehen mit Bindestrich in einem Feld: <b>A-B</b>.', m(dazu(b, (s) => { gruen(s, 104, 208, 124, 208); gruen(s, 148, 208, 196, 208); gruen(s, 396, 208, 444, 208); gruen(s, 468, 208, 486, 208); }), 3)],
      ['Warum nicht nur A? Der Sitz ist kurz. Seine Achse kann leicht schief stehen. Bis zu B wird der Fehler gross. Erst zwei Sitze führen die Welle sicher.', zweiLager(true)],
      ['Kontrolle: Der Hinweispfeil steht in Verlängerung der Masslinie ⌀32. Er meint also die Achse. Rahmen: Koaxialität | ⌀0,03 | A-B.', pf(m(b, 3))],
    ]);
  },
  b7: () => {
    const b = aufgabe('b7');
    return E([
      ['Füll den Rahmen von links nach rechts: Symbol, Wert, Bezüge. Achtung: Die Buchstaben sind hier absichtlich nicht nach dem Alphabet verteilt.', mitRahmen(b, 384, 108, P4('0,1', ['B', 'A', 'C']), 0)],
      ...platte(b, '0,1', 'B', 'A', 'C'),
      ['Warum nicht A | B | C? Dann läge das Teil zuerst an der schmalen langen Kante. Darauf steht es wacklig. Die grosse Unterseite B richtet es sicher aus. Das Alphabet zählt nicht.', quader(['B', 'A', 'C'], 'unten')],
    ]);
  },
  b8: () => {
    const q = (...g: Parameters<typeof quader>[1][]): Bild => quader(['A', 'B', 'C'], ...g), fg = (g: B.FG[], t: string[], res = false): Bild => mitZeilen(() => B.freiheitsgrade(g, 'Freiheitsgrade'), t, { resultat: res });
    return E([
      [gegGes('6 Freiheitsgrade, 3 Bezugsebenen A, B und C', 'gesperrte Freiheitsgrade je Bezug') + '<br>Blau ist Verschieben, grün ist Drehen.', () => B.freiheitsgrade([], 'Sechs Freiheitsgrade')],
      ['a) Der Quader liegt auf A. Nach unten geht nichts mehr: <b>1 Verschiebung</b>. Er kippt auch nicht nach vorn und nicht zur Seite: <b>2 Drehungen</b>.', q('unten')],
      ['Auf der Ebene kann er noch rutschen und sich drehen wie ein Glas auf dem Tisch. Gesperrt sind 1 + 2 = <b>3</b> Freiheitsgrade.', fg(['tz', 'rx', 'ry'], ['A: 1 + 2 = 3 gesperrt'], true)],
      ['b) Jetzt schiebst du ihn an B. Er berührt mit 2 Punkten. Er kann nicht weiter nach hinten: 1 Verschiebung. Er kann sich nicht mehr auf dem Tisch drehen: 1 Drehung.', q('hinten')],
      ['Kippen hat schon A verhindert, das zählst du nicht nochmals. B sperrt also 1 + 1 = <b>2</b> Freiheitsgrade.', fg(['tz', 'rx', 'ry', 'ty', 'rz'], ['B: 1 + 1 = 2 gesperrt'], true)],
      ['c) Übrig ist nur noch das Schieben entlang von B. Der Anschlag C stoppt es mit 1 Punkt. C sperrt <b>1</b> Freiheitsgrad.', q('links')],
      ['Kontrolle: Zähl alle gesperrten zusammen. 3 + 2 + 1 = 6. Der Quader hatte 6. Es bleibt keiner frei, er liegt eindeutig.', fg(['tz', 'rx', 'ry', 'ty', 'rz', 'tx'], ['3 + 2 + 1 = 6'])],
    ]);
  },
  b9: () => {
    const r = P4('0,1', ['A', 'B', 'C']);
    return E([
      ['Der Rahmen hat drei Bezugsfelder nebeneinander. Überleg dir: Liegt das Teil genau gleich, wenn du mit einer anderen Fläche anfängst?', nurRahmen(r, 2, 3, 4)],
      ['Kein Teil ist genau rechtwinklig. Hier ist die Seite B etwas schief, stark übertrieben. Links liegt zuerst A satt auf, rechts zuerst B. Das Kreuz ist der verlangte Ort.', paar({ t: 'zuerst A', gut: true, z: schief('A') }, { t: 'zuerst B', gut: false, z: schief('B') }, 176)],
      ['a) Es ist dasselbe Teil. Im rechten Bild sitzt die Bohrung aber neben dem Kreuz. Also: <b>Das Teil liegt anders, das Ergebnis kann ändern</b>. Der Wert 0,1 bleibt gleich.', dazu(paar({ t: 'zuerst A', gut: true, z: schief('A') }, { t: 'zuerst B', gut: false, z: schief('B') }, 176), (s) => { for (const x of [160, 480]) s.append(el('circle', { cx: x, cy: 144, r: 34, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })); })],
      ['b) Die Zeichnung sagt die Reihenfolge mit dem Platz, nicht mit dem Alphabet. Der primäre Bezug: <b>Er steht im ersten Bezugsfeld</b>. Im letzten steht der tertiäre.', nurRahmen(r, 2)],
      ['c) Vor dem ersten Anlegen hat das Teil alle 6 Freiheitsgrade. <b>Das Teil liegt zuerst ganz frei darauf.</b> Darum kann der erste Bezug 3 davon sperren.', () => B.freiheitsgrade(['tz', 'rx', 'ry'], 'Nach dem primären Bezug')],
      ['Ist er einfach die grösste Fläche? Meistens nimmt man eine grosse, damit das Teil gut liegt. Der Grund ist aber die Reihenfolge. Für B bleiben nur noch 2, für C nur 1.', quader(['A', 'B', 'C'], 'unten')],
    ]);
  },
  b10: () => {
    const b = aufgabe('b10'), falsch = z('position', '0,1', ['B', 'A', 'C']), gut = P4('0,1', ['A', 'B', 'C']);
    const f = felder(384, falsch), an = (...i: number[]): Bild => dazu(b, (s) => i.forEach((k) => s.append(el('rect', { x: f[k].x, y: 108, width: f[k].w, height: 30, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }))));
    const ort: Bild = dazu(b, (s) => s.querySelectorAll('[stroke="#c4242a"],text[fill="#c4242a"]').forEach((e) => e.remove()));
    return E([
      ['Prüfe den roten Rahmen Feld für Feld gegen den Text. Zuerst Symbol und Wert, dann die Bezüge der Reihe nach.', an(0, 1, 2, 3, 4)],
      ['Symbol: Es geht um die genaue Lage. Position stimmt. Wert: Der Text sagt Zylinder, im Rahmen steht nur 0,1. <b>Erster Fehler: Das ⌀ fehlt.</b>', an(1)],
      ['Ohne ⌀ liegt die Zone zwischen zwei Ebenen. Eine Bohrung kann aber in jede Richtung verrutschen. Darum braucht es den runden Zylinder.', mitZone(mitRahmen(ort, 384, 108, gut, 2), '0,1')],
      ['Bezüge: Das Teil liegt zuerst auf der Unterseite A. Im ersten Feld steht aber B. <b>Zweiter Fehler: A und B sind vertauscht.</b> C am Schluss stimmt.', an(2, 3)],
      ['Richtig ist die Reihenfolge beim Auflegen: A mit 3 Punkten, B mit 2 Punkten, C mit 1 Punkt.', quader(['A', 'B', 'C'], 'unten')],
      ['Kontrolle: Lies den neuen Rahmen laut. Die Achse liegt in einem Zylinder ⌀0,1, das Teil liegt auf A, dann an B, dann an C. Das passt zum Text.', mitRahmen(ort, 384, 108, gut, 5, [1, 2, 3])],
    ]);
  },
  b11: (p) => {
    const n = p.n as Drei, b: Bild = () => B.aufnahme321({ namen: n }), abc = n.join('') === 'ABC';
    return E([
      ['Achte nicht auf die Buchstaben, sondern auf die <b>grünen Punkte</b>. Zähle für jede Ebene, mit wie vielen Punkten sie das Teil berührt.', b],
      [`Die Auflage ${n[0]} hat <b>3 Punkte</b>. Mehr hat keine andere. Auf ihr liegt das Teil zuerst: ${n[0]} ist primär.`, quader(n, 'unten')],
      [`Der Anschlag hinten hat <b>2 Punkte</b>. ${n[1]} kommt als Zweites: sekundär.`, quader(n, 'hinten')],
      [`Der Anschlag links hat nur <b>1 Punkt</b>. ${n[2]} kommt zuletzt: tertiär.`, quader(n, 'links')],
      [`a) Schreib sie in dieser Reihenfolge in den Rahmen: <b>${n.join(' | ')}</b>. ${abc ? 'Dass es das Alphabet ist, ist hier Zufall.' : 'A | B | C wäre nur das Alphabet, so liegt das Teil nicht.'}`, nurRahmen(P4('0,1', n), 2, 3, 4)],
      [`b) Nach ${n[0]} und ${n[1]} ist nur noch das Schieben nach links und rechts frei. Diese eine Verschiebung sperrt <b>${n[2]}</b>. ${n[1]} sperrt 2, ${n[0]} sperrt 3.`, () => B.freiheitsgrade(['tz', 'rx', 'ry', 'ty', 'rz'], 'Nach zwei Bezügen')],
    ]);
  },
  b19: () => {
    const r = P4('0,1', ['A', 'B']), leer = setz('b19', '', [], false);
    return E([
      ['Zwei Arbeiten: zuerst den Rahmen füllen, dann zeigen, wo er gilt. Such im Text das tolerierte Element: die Achse der Bohrung (orange).', leer],
      ['Es geht um die genaue Lage ab einer Kante, mit dem Mass 50 im Kästchen. Das ist <b>Position</b>. Die Zone ist ein Zylinder, also <b>⌀0,1</b>.', mitRahmen(leer, 208, 16, r, 2, [0, 1])],
      ['Das Teil liegt zuerst auf A, dann an B. In dieser Reihenfolge stehen sie im Rahmen: <b>A | B</b>. C gibt es hier nicht, das Feld lässt du weg.', mitRahmen(leer, 208, 16, r, 4, [2, 3])],
      ['Jetzt der Pfeil. Gemeint ist die Achse. Er steht in <b>Verlängerung der Masslinie ⌀10</b>. An der Lochwand würde er nur diese Fläche meinen.', setz('b19', 'mass')],
      ['A und B sind Flächen. Die Dreiecke sitzen direkt darauf: A auf der <b>Unterseite</b>, B auf der <b>linken Seite</b>.', dazu(setz('b19', 'mass', ['unten', 'links']), (s) => { gruen(s, 124, 256, 516, 256); gruen(s, 120, 156, 120, 252); })],
      ['Warum links und nicht rechts? Das Mass 50 beginnt links. Von dort aus wird die ideale Lage gemessen. Also muss das Teil dort anliegen.', strich(setz('b19', 'mass', ['unten', 'links']), [120, 300, 320, 300])],
      ['Kontrolle mit der Zone: Der Zylinder ⌀0,1 steht rechtwinklig auf A, 50 von B entfernt. Beide Bezüge werden gebraucht, keiner fehlt.', dazu(setz('b19', 'mass', ['unten', 'links']), (s) => { band(s, 312, 146, 16, 116); wo(s, 334, 294, 'Zone ⌀0,1'); })],
    ]);
  },
  b20: (p) => {
    const b: Bild = () => B.platteDraufsicht(p.lang, p.kurz, p.u), { u, lang, kurz, w } = p as Record<string, string>;
    return E([
      ['Füll den Rahmen von links nach rechts: Symbol, Wert, Bezüge. Die Buchstaben sind zufällig. Such bei jedem zuerst die Fläche im Bild.', mitRahmen(b, 384, 108, P4(w, [u, lang, kurz]), 0)],
      ...platte(b, w, u, lang, kurz),
      [`Kontrolle mit den Punkten: ${u} hat 3, ${lang} hat 2, ${kurz} hat 1. Die Zahl muss im Rahmen von links nach rechts kleiner werden.`, quader([u, lang, kurz])],
    ]);
  },
};
