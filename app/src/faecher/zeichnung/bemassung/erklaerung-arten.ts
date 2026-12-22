// Bild-Erklärung Karte «Bemassungsarten»: bm5–bm8, bm26, bm27 und die Teile nach Machine World bm33–bm35.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { fsZu, zdZuWelle } from '../werkstueckelemente/tabellen';
import { h9, teil } from './aufgaben-mw';
import * as B from './bilder';
import { ansatz, deckel, nutlage, rolle, tiefe } from './bilder-mw';
import { bild, feld, kante, kreis, linie, massW, nr, ring, strich, tolFeld, wort, zahl, type S } from './erklaerung-bilder';

const X = (x: number) => 90 + 4 * x;
/** Flachstab mit n Löchern: Kette (jedes Mass ab dem vorherigen) oder ein Mass direkt ab der Kante. */
export const kettenBild = (n: number, t: number, art: 'kette' | 'direkt', zeigt = n): Bild => bild(200, art === 'kette' ? 'Kette mit Toleranzen' : 'Mass direkt ab der Kante', (s) => {
  const st = 560 / (n + 0.5), x = (i: number) => 30 + i * st;
  kante(s, 'M30,110 H590 V170 H30 Z');
  for (let i = 1; i <= n; i++) kreis(s, x(i), 140, 12);
  if (art === 'kette') for (let i = 0; i < zeigt; i++) massW(s, x(i), x(i + 1), 60, `±${fmt(t)}`, i ? 102 : 110, 102);
  else massW(s, x(0), x(n), 60, `±${fmt(t)}`, 110, 102);
});
/** Kleiner Messschieber: zwei Schenkel an den inneren Lochwänden. */
const schieber = (s: S, x1: number, x2: number, y: number) => {
  s.append(el('rect', { x: x1 - 40, y: y - 34, width: x2 - x1 + 80, height: 16, fill: '#dfe5ec', stroke: C.INK, 'stroke-width': 1.6 }));
  for (const [x, v] of [[x1, -1], [x2, 1]]) s.append(el('path', { d: `M${x},${y + 38} V${y - 18} H${x + v * 22} V${y + 6} Z`, fill: '#dfe5ec', stroke: C.INK, 'stroke-width': 1.6 }));
};
/** Lager und Sicherungsring an der Schulter, Längsschnitt vereinfacht. */
const einbau = (Bl: number, si: number, a?: string): Bild => bild(270, 'Lager und Sicherungsring an der Schulter', (s) => {
  const k = 260 / (Bl + si), xs = 470, xl = xs - Bl * k, xr = xl - si * k;
  kante(s, `M${xs},60 H560 V200 H${xs} Z`, '#dfe3e8'); wort(s, 515, 135, 'Rolle', { 'text-anchor': 'middle', fill: C.INK });
  kante(s, `M${xl},90 H${xs} V200 H${xl} Z`, '#cfe4f7'); txt2(s, (xl + xs) / 2, 150, 'Lager');
  kante(s, `M${xr},60 H${xl} V200 H${xr} Z`, '#ffe98a'); wort(s, xr - 12, 150, 'Ring', { 'text-anchor': 'end', fill: C.INK });
  wort(s, 482, 52, 'Schulter 3', { fill: C.INK });
  massW(s, xl, xs, 236, `B = ${Bl}`, 200); zahl(s, xr - 12, 230, `s = ${fmt(si)}`, { 'text-anchor': 'end' });
  linie(s, xr, 200, xr, 242); linie(s, xr - 40, 236, xr, 236); linie(s, xr, 236, xl, 236);
  if (a) massW(s, xr, xs, 34, a, 60);
});
const txt2 = (s: S, x: number, y: number, t: string) => zahl(s, x, y, t, { fill: C.INK });
const tab = (titel: string, zeilen: string[][], w: number[], gelb: number): Bild => bild(zeilen.length * 38 + 30, titel, (s) => {
  const x0 = (640 - w.reduce((a, b) => a + b, 0)) / 2;
  zeilen.forEach((z, r) => { let x = x0; z.forEach((t, c) => {
    s.append(el('rect', { x, y: 12 + r * 38, width: w[c], height: 38, fill: r === gelb ? '#fff3bf' : r ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': 1.2 }));
    zahl(s, x + w[c] / 2, 38 + r * 38, t, { fill: r ? C.L : C.INK, 'font-size': 19, 'font-weight': r === gelb || !r ? 600 : 400 }); x += w[c];
  }); });
});

const START: Record<B.Art, string> = {
  reihe: 'Hier beginnt jedes Mass dort, wo das vorherige aufhört.',
  parallel: 'Hier beginnen alle drei Masse an der linken Kante. Jedes hat eine eigene Linie.',
  steigend: 'Hier gibt es nur eine Masslinie. Sie beginnt links am kleinen Kreis bei 0.',
  koord: 'Hier gibt es keine Masslinien. Die Werte stehen in der Tabelle.',
};
const NAME: Record<B.Art, [string, string]> = {
  reihe: ['Glied an Glied, wie eine Kette. Das ist die <b>Kettenbemassung</b>.', 'Kette'],
  parallel: ['Die Masslinien liegen parallel übereinander. Das ist die <b>Parallelbemassung</b>.', 'parallel'],
  steigend: ['Die Zahlen werden laufend grösser: 0, dann immer weiter. Das ist die <b>laufende Bemassung</b>.', 'laufend'],
  koord: ['X und Y sind Koordinaten. Das ist die <b>Koordinatenbemassung</b>.', 'Koordinaten'],
};
/** Zeigt, wo die Masse beginnen. */
const start = (art: B.Art, xs: number[]): Bild => {
  const b: Bild = () => B.bemassungsart(art, xs), g = ([20, 60] as const);
  if (art === 'reihe') return strich(b, [90, 96, 90, 138], [X(xs[0]), 96, X(xs[0]), 130], [X(xs[1]), 96, X(xs[1]), 130]);
  if (art === 'parallel') return strich(b, [90, 180 - g[1] - 66, 90, 258]);
  if (art === 'steigend') return ring(b, 90, 100, 13);
  return feld(b, [380, 24, 210, 104]);
};

const SW: Record<B.Sonder, string> = {
  roh: 'Die Klammern sind eckig: [ ]. Eckig heisst: So gross ist das Teil noch <b>vor</b> der Bearbeitung. Es ist ein <b>Rohmass</b>.',
  hilf: 'Die Klammern sind rund: ( ). Rund heisst: Die Zahl hilft nur beim Lesen. Es ist ein <b>Hilfsmass</b>, nur zur Information.',
  ted: 'Der Rahmen hat scharfe Ecken. Das Mass hat keine eigene Toleranz. Es ist <b>theoretisch genau</b> und gibt die ideale Lage an.',
  pruef: 'Der Rahmen hat runde Enden. Dieses Mass kontrolliert der Besteller besonders. Es ist ein <b>Prüfmass</b>.',
  unter: 'Unter der Zahl ist ein Strich. Die Zahl stimmt, aber die Länge im Bild passt nicht dazu: <b>nicht massstäblich gezeichnet</b>.',
};

export const ARTEN: SchrittMap = {
  bm5: (p) => {
    const xs = p.xs as number[], art = p.art as B.Art, b = (a: B.Art): Bild => () => B.bemassungsart(a, xs);
    return E([
      [`Stell immer die gleiche Frage: <b>Wo beginnt jedes Mass?</b> ${START[art]}`, start(art, xs)],
      [`a) ${NAME[art][0]}`, b(art)],
      ['b) In der Kette hängt jedes Loch am vorherigen. Ist das erste Mass zu lang, rutschen alle weiteren mit. Drei Masse mit ±0,1 ergeben ±0,3: <b>Die Toleranzen summieren sich</b>.', mitZeilen(start('reihe', xs), ['±(0,1 + 0,1 + 0,1) = ±0,3 mm'], { resultat: true })],
      ['c) Parallel misst jedes Loch direkt ab derselben Kante. Nichts summiert sich. Man wählt sie, <b>wenn alle Masse eine Bezugskante haben</b>.', start('parallel', xs)],
      ['d) Eine CNC-Maschine fährt auf X und Y. Genau diese Werte stehen in der Tabelle. Praktisch ist das für die <b>CNC-Bearbeitung von Lochbildern</b>.', start('koord', xs)],
      ['e) Echte Teile haben wichtige und unwichtige Masse. Darum mischt man die Arten. Hier liegen zwei Masse in einer Kette, das dritte geht direkt ab der Kante: <b>kombinierte Masseintragung</b>.', dazu(nurBis(b('reihe'), 'bauteil'), (s) => {
        massW(s, 90, X(xs[0]), 100, String(xs[0]), 140, 132); massW(s, X(xs[0]), X(xs[1]), 100, String(xs[1] - xs[0]), 132); massW(s, 90, X(xs[2]), 58, String(xs[2]), 140, 132);
      })],
    ]);
  },
  bm6: (p) => {
    const t = `${p.L} ±${fmt(p.t)}`, b: Bild = () => B.lochplatte(t), leer = nurBis(b, 'bauteil');
    return E([
      ['Jedes Mass dient jemandem. Frag bei jeder Aussage: <b>Für wen ist das Mass gedacht?</b> Für das Gegenstück, für die Maschine oder für das Messmittel?', b],
      [`a) Die zwei Stifte sitzen fest im Abstand ${p.L}. Ob die Platte passt, entscheidet nur der Lochabstand. Er steht direkt da, für die Funktion: <b>funktionsgerecht</b>.`, strich(hebe(b, t), [200, 60, 440, 60])],
      ['b) Die Maschine hat ihren Nullpunkt an der linken Kante. Dann fährt sie jedes Loch von dort aus an. Die Masse passen zum Herstellen: <b>fertigungsgerecht</b>.', strich(dazu(leer, (s) => { massW(s, 90, 200, 74, 'ab Kante', 110, 92); massW(s, 90, 440, 34, 'ab Kante', 110, 92); }), [90, 30, 90, 198])],
      ['c) Eine Lochmitte kann man nicht antasten. Mit dem Messschieber misst man von Wand zu Wand. Ist das Mass so gewählt, ist es <b>prüfgerecht</b>.', dazu(leer, (s) => schieber(s, 216, 424, 118))],
      ['Kontrolle: Passen muss es zuerst. Darum bekommt das Funktionsmass seine Toleranz direkt. Fertigung und Prüfung richten sich danach.', hebe(b, t)],
    ]);
  },
  bm7: (p) => {
    const K = p.n * p.t;
    return E([
      [gegGes(`${p.n} Bohrungen, jedes Mass ±${fmt(p.t)} mm`, 'grösste Abweichung von der Kante bis zur letzten Bohrung'), () => B.bemassungsart('reihe', [p.a, 2 * p.a + 5, 3 * p.a + 10])],
      ['Geh die Kette von links nach rechts. Das erste Mass darf abweichen. Das zweite beginnt schon am verschobenen Loch. Seine Abweichung kommt <b>dazu</b>.', kettenBild(p.n, p.t, 'kette', 2)],
      [`Zähle die Masse bis zur letzten Bohrung. Auch das Stück ab der Kante zählt. Es sind ${p.n} Masse für ${p.n} Bohrungen.`, kettenBild(p.n, p.t, 'kette')],
      [`a) Schlimmster Fall: Alle weichen gleich weit in die gleiche Richtung ab. ${eq(`${p.n} · ${fmt(p.t)} = ${m(`±${fmt(K)} mm`)}`)}`, mitZeilen(kettenBild(p.n, p.t, 'kette'), [`T = ${p.n} · ${fmt(p.t)} = ±${fmt(K)} mm`], { resultat: true })],
      [`b) Parallel geht ein einziges Mass direkt bis zur letzten Bohrung. Die anderen Löcher spielen keine Rolle. Es bleibt bei ${m(`±${fmt(p.t)} mm`)}.`, mitZeilen(kettenBild(p.n, p.t, 'direkt'), [`T = ±${fmt(p.t)} mm`], { resultat: true })],
      [`c) Die Kette ist hier ${p.n}-mal ungenauer. Ist die Lage der letzten Bohrung wichtig, hilft nur eines: <b>Das wichtige Mass ab der Kante direkt eintragen.</b>`, strich(kettenBild(p.n, p.t, 'direkt'), [30, 60, 30 + (560 / (p.n + 0.5)) * p.n, 60])],
    ]);
  },
  bm8: (p) => {
    const [a, b2, c] = p.xs as number[], b: Bild = () => B.bemassungsart('steigend', p.xs), d1 = b2 - a, d2 = c - b2;
    const mit = (n: number): Bild => dazu(b, (s) => { s.setAttribute('viewBox', '0 0 640 290'); s.dataset.blatt = '640 290'; massW(s, X(a), X(b2), 266, n > 0 ? String(d1) : '?', 228); if (n > 1) massW(s, X(b2), X(c), 266, String(d2), 228); });
    return E([
      [gegGes(`laufende Masse ${a}, ${b2}, ${c} mm`, 'Abstände von Bohrung zu Bohrung'), b],
      ['Der Kreis links ist der Ursprung. <b>Jede</b> Zahl zählt ab dort. Keine Zahl ist schon ein Abstand zwischen zwei Löchern.', ring(b, 90, 100, 13)],
      [`Gesucht ist das Stück zwischen Bohrung 1 und 2. Bis Bohrung 2 sind es ${b2}. Davon gehören ${a} noch zum Weg bis Bohrung 1. Die müssen weg.`, hebe(mit(0), String(a), String(b2))],
      [`a) Weiter Weg minus kurzer Weg: ${eq(`${b2} − ${a} = ${l(`${d1} mm`)}`)}`, mitZeilen(mit(1), [`l = ${b2} − ${a} = ${d1} mm`], { resultat: true })],
      [`b) Gleich geht es bei Bohrung 2 und 3: ${eq(`${c} − ${b2} = ${l(`${d2} mm`)}`)}`, mitZeilen(mit(2), [`l = ${c} − ${b2} = ${d2} mm`], { resultat: true })],
      ['c) Zwei Zeichen verraten die laufende Bemassung: <b>Kreis am Nullpunkt, eine Masslinie</b>. Die Zahlen stehen quer an den Masshilfslinien.', strich(ring(b, 90, 100, 13), [98, 100, X(c), 100])],
      [`Kontrolle: Alle Stücke zusammen müssen wieder das letzte Mass geben. ${a} + ${d1} + ${d2} = ${c}. Stimmt.`, mitZeilen(mit(2), [`${a} + ${d1} + ${d2} = ${c} mm`])],
    ]);
  },
  bm26: (p) => {
    const L = p.a + p.b + p.c, b = (t: string): Bild => () => B.bolzenMasse(p.a, p.b, p.c, p.d, '±0,05', t), v = b(`(${L})`);
    return E([
      [gegGes(`Bund ${p.a} mm, Bund bis Nut ${p.b} mm, Rest ${p.c} mm`, 'Gesamtlänge in der Klammer und die Art der Masse'), b('( ? )')],
      ['Die Klammer steht über der ganzen Länge. Darunter liegen drei Masse lückenlos nebeneinander. Also darfst du sie zusammenzählen.', strich(b('( ? )'), [60, 84, 110, 84], [110, 84, 470, 84], [480, 84, 580, 84])],
      [`a) ${eq(`${p.a} + ${p.b} + ${p.c} = ${l(`${L} mm`)}`)}`, mitZeilen(hebe(v, `(${L})`), [`L = ${p.a} + ${p.b} + ${p.c} = ${L} mm`], { resultat: true })],
      [`b) Zwischen Bund und Ring liegen die zwei Laschen. Ist ${p.b} zu gross, wackeln sie. Ist es zu klein, geht der Ring nicht hinein. Das Mass entscheidet über die Funktion: <b>Funktionsmass (F)</b>.`, nr(hebe(v, `${p.b} ±0,05`), 2)],
      ['c) Der Bund muss nur breiter sein als das Loch. Ob er etwas dicker oder dünner ist, merkt niemand. Die Allgemeintoleranz genügt: <b>Nichtfunktionsmass (NF)</b>.', nr(hebe(v, String(p.a)), 1)],
      [`d) ⌀${p.d} f7 ist eine Passung. Sie bestimmt, wie leicht sich der Bolzen in den Laschen dreht. Auch das ist ein <b>Funktionsmass (F)</b>.`, nr(hebe(v, `⌀${p.d} f7`), 5)],
      [`e) ${L} folgt schon aus den anderen Massen. Mit eigener Toleranz gäbe es zwei Vorschriften für dieselbe Länge. Darum: <b>nein, Hilfsmasse nie</b>.`, nr(hebe(v, `(${L})`), 4)],
    ]);
  },
  bm27: (p) => {
    const k = p.k as B.Sonder[], b: Bild = () => B.besondereMasse(k), W = B.SONDER_W;
    const t = (i: number) => (k[i] === 'roh' ? `[${W[i]}]` : k[i] === 'hilf' ? `(${W[i]})` : String(W[i]));
    return E([
      ...[0, 1, 2, 3, 4].map((i): [string, Bild] => [`${'abcde'[i]}) Nr. ${i + 1}: ${i ? '' : 'Schau nicht auf die Zahl, sondern auf das Zeichen darum herum. '}${SW[k[i]]}`, nr(hebe(b, t(i)), i + 1)]),
      ['f) Jetzt zählt die Aufgabe vom Mass, nicht das Zeichen. Nr. 1 geht über das ganze Teil. Gesamtlänge, Breite und Höhe sind der Rahmen vom Teil: <b>Grundmass</b>.', strich(nr(b, 1), [110, 42, 530, 42])],
      ['g) Nr. 4 geht von der linken Kante bis zur Lochmitte. Es sagt, <b>wo</b> das Loch liegt, nicht wie gross es ist: <b>Lagemass</b>.', ring(strich(nr(b, 4), [110, 244, 220, 244]), 220, 150, 26)],
    ]);
  },
  bm33: (p) => {
    const b: Bild = () => rolle(p as never), v: Bild = () => rolle(p as never, true), a = nutlage(p as never), at = fmt(a);
    return E([
      [gegGes(`Lager ${p.lager} (⌀${p.D}, ${p.B} breit), Ring DIN 472-${p.D}×${fmt(p.s)}, Rolle dreht, normale Belastung`, 'Lagersitz, Nut und ihre Lage'), b],
      ['Beginne mit der Funktion. In 1 sitzt das Lager. An 3 liegt es an. In 2 sitzt der Ring und hält es fest. Jede dieser Stellen braucht ein genaues Mass.', nr(b, 1, 2, 3)],
      [`a) Die Rolle dreht, die Last drückt immer von derselben Seite. So läuft die Last rund um den Aussenring. Er würde wandern und braucht darum festen Sitz: <b>⌀${p.D} N7</b>.`, hebe(v, `⌀${p.D} N7`)],
      [`b) Der Ring sitzt in einer Bohrung. Nimm die Tabelle «für Bohrungen», Zeile d₁ = ${p.D}. Die Nut ist grösser als die Bohrung: d₂ = ${l(`${fmt(p.d2)} mm`)}, Klasse H12.`, tab('Sicherungsring für Bohrungen', [['d₁', 's', 'd₂ (H12)', 'm (H13)'], [String(p.D), fmt(p.s), fmt(p.d2), fmt(p.m)]], [110, 110, 150, 150], 1)],
      [`c) Der Ring ist ${fmt(p.s)} dick. Er muss in die Nut hineinrutschen. Darum ist die Nut etwas breiter: m = ${l(`${fmt(p.m)} mm`)}, Klasse H13.`, hebe(v, `⌀${fmt(p.d2)} H12`, `${fmt(p.m)} H13`)],
      [`d) Zwischen Schulter und äusserer Nutwand liegen das Lager und der Ring. ${eq(`a = B + s = ${p.B} + ${fmt(p.s)} = ${l(`${at} mm`)}`)}`, mitZeilen(einbau(p.B, p.s, `a = ${at}`), [`a = ${p.B} + ${fmt(p.s)} = ${at} mm`], { resultat: true })],
      ['e) An der Schulter 3 liegt das Lager an. Misst man von dort, stimmt der Platz direkt: <b>Dort liegt das Lager an.</b> Ab der Stirnfläche würden sich Toleranzen summieren.', nr(b, 3)],
      ['f) Ist a zu klein, passt der Ring nicht mehr in die Nut. Etwas grösser geht. Also oben positiv, unten 0. Verboten ist also nur <b>ein negatives</b> Grenzabmass.', hebe(v, at)],
      ['Kontrolle an der fertigen Zeichnung: Sitz, Nut und Lage der Nut sind da. Dazu kommen Aussen-⌀, Aussparungen, Längen, Fasen und Rauheit. Kein Mass steht doppelt.', v],
    ]);
  },
  bm34: (p) => {
    const q = teil(p as never), b: Bild = () => ansatz(q), v: Bild = () => ansatz(q, true), z = zdZuWelle(p.d), f = fsZu(p.d, false)[0], u = h9(p.d), Mi = fmt(p.d - u / 1000, 3);
    return E([
      [gegGes(`⌀${p.d} h9, ${p.l} mm lang, Ra 3,2, Freistich Form F Reihe 1, Zentrierbohrung Form D`, 'alle Angaben für die Zeichnung'), b],
      [`Lies das Kurzzeichen: h ist klein, also eine Welle. Das Feld h hängt an der Nulllinie. Oben ist das Abmass 0. Für ⌀${p.d} steht bei h9 in der Tabelle −${u} µm.`, tolFeld('h9', String(p.d), u, true)],
      [`a) Rechne µm in mm um: ${u} µm = ${fmt(u / 1000, 3)} mm. Dann abziehen: ${eq(`${p.d} − ${fmt(u / 1000, 3)} = ${l(`${Mi} mm`)}`)}`, mitZeilen(hebe(v, `⌀${p.d} h9`), [`${p.d} − ${fmt(u / 1000, 3)} = ${Mi} mm`], { resultat: true })],
      [`b) Der Spannsatz soll bis an die Schulter reichen. In der Ecke 2 darf keine Rundung stören. Form F macht Platz an <b>beiden</b> Flächen: Plan- und Zylinderfläche.`, nr(b, 2)],
      [`Such die Zeile für ⌀${p.d}: Reihe 1, übliche Beanspruchung. Dort steht r = ${fmt(f.r)} und t₁ = ${fmt(f.t1)}. Die Angabe heisst <b>${q.fs}</b>.`, hebe(v, q.fs)],
      [`c) Such den Wellendurchmesser im Bereich «über … bis». ⌀${p.d} liegt über ${z.welle[0]} bis ${z.welle[1]} mm. Dazu gehört M${z.d1}: <b>DIN 332-D M${z.d1}</b>.`, tab('Zentrierbohrung mit Gewinde', [['Wellen-⌀', 'Gewinde'], [`über ${z.welle[0]} bis ${z.welle[1]}`, `M${z.d1}`]], [240, 160], 1)],
      ['d) Das Gewinde braucht man auch später, zum Beispiel beim Ausbauen. Die Bohrung muss also bleiben. Das Zeichen dafür ist ein <b>Winkel mit Spitze auf der Stirnfläche</b>.', ring(hebe(v, q.zb), 190 + p.l * 2.9 + 8, 180, 20, 18)],
      ['e) Frag zum Schluss: Kann die Werkstatt so arbeiten? Es fehlen noch die Kante vorn und die Oberfläche: <b>Fase und Rauheit</b>, hier 2×45° und Ra 3,2.', hebe(v, '2×45°', /Ra\s+3,2/)],
    ]);
  },
  bm35: (p) => {
    const b: Bild = () => deckel(p as never), v: Bild = () => deckel(p as never, true), Ho = fmt(p.d2 + p.H8 / 1000, 3), c = fmt(0.85 * p.b);
    const t = p.b + 0.3;
    const quer = (gelb?: 'tiefe' | 'zyl'): Bild => bild(240, 'Aufnahmebohrung mit Dichtring', (s) => {
      const k = 260 / t, xg = 180, xo = xg + 260;
      kante(s, `M120,60 H${xo} V84 L${xg + 0.85 * p.b * k},100 H${xg} V190 H120 Z`, '#dfe3e8');
      s.append(el('rect', { x: xg + 3, y: 102, width: p.b * k - 3, height: 72, fill: '#cfe4f7', stroke: C.INK, 'stroke-width': 1.6 })); txt2(s, xg + 130, 144, `Ring, b = ${p.b}`);
      if (gelb === 'tiefe') massW(s, xg, xo, 222, `b + 0,3 = ${fmt(t)}`, 190, 84);
      if (gelb === 'zyl') { massW(s, xg, xg + 0.85 * p.b * k, 222, `0,85 · b = ${c}`, 190, 100); s.append(el('line', { x1: xg, y1: 100, x2: xg + 0.85 * p.b * k, y2: 100, stroke: '#e0b400', 'stroke-width': 7, opacity: 0.8 })); }
    });
    return E([
      [gegGes(`Dichtring ${p.d1}×${p.d2}×${p.b}, also d₁ = ${p.d1}, d₂ = ${p.d2}, b = ${p.b} mm`, 'Aufnahmebohrung: Durchmesser, Tiefe, Fase, Ecke'), b],
      [`a) Im Deckel sitzt der Ring mit seinem <b>Aussen</b>durchmesser, also d₂ = ${p.d2}. Es ist eine Bohrung, darum ein grosser Buchstabe. Das Tabellenbuch verlangt <b>⌀${p.d2} H8</b>.`, hebe(v, `⌀${p.d2} H8`)],
      [`H steht auf der Nulllinie: unten 0. Für ⌀${p.d2} ist H8 oben +${p.H8} µm. Das sind ${fmt(p.H8 / 1000, 3)} mm.`, tolFeld('H8', String(p.d2), p.H8, false)],
      [`b) ${eq(`${p.d2} + ${fmt(p.H8 / 1000, 3)} = ${l(`${Ho} mm`)}`)}`, mitZeilen(tolFeld('H8', String(p.d2), p.H8, false, `Höchstmass ${Ho}`), [`${p.d2} + ${fmt(p.H8 / 1000, 3)} = ${Ho} mm`], { resultat: true })],
      [`c) Der Ring darf nicht vorstehen. Die Bohrung ist darum etwas tiefer als der Ring breit: ${eq(`${p.b} + 0,3 = ${l(`${fmt(t)} mm`)}`)}`, quer('tiefe')],
      [`d) Aussen liegt die Fase. Dort hält der Ring nicht. Das zylindrische Stück muss mindestens 85 % der Breite haben: ${eq(`0,85 · ${p.b} = ${l(`${c} mm`)}`)}`, quer('zyl')],
      ['e) Der Rand vom Ring ist aus Gummi. Eine scharfe Kante würde ihn einschneiden. Die Fase 2 führt ihn hinein: <b>Der Ring lässt sich ohne Schaden einpressen.</b>', nr(b, 2)],
      ['f) Am Grund soll der Ring flach anliegen. Ein grosser Radius in der Ecke würde ihn wegdrücken. Darum: <b>Radius höchstens 0,5 mm</b>.', nr(b, 3)],
      [`Kontrolle: Im Lösungsbild ist die Bohrung ${fmt(tiefe(p as never))} tief. Mit ±0,2 bleiben mindestens ${fmt(tiefe(p as never) - 0.2)} mm. Das reicht für b + 0,3.`, v],
    ]);
  },
};
