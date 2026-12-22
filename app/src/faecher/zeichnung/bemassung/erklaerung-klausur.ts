// Bild-Erklärung Probeklausur Bemassung (bmk1–bmk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, ref } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bemassungsart, hilfsmass } from './bilder';
import { absatzBolzen, fehlerPlatte, schraege, symBlech, type Blech, type Bund } from './klausur-bilder';
import { kettenBild } from './erklaerung-arten';
import { kugel, sechskant, vierkant } from './erklaerung-regeln';
import { GRAD, achse, bild, kante, kreis, linie, massS, massW, nr, paar, pfeil, ring, schraffur, strich, wort, zahl, type S } from './erklaerung-bilder';

const R1 = { resultat: true };
const f2 = (v: number) => fmt(v, 2);

// ---------- bmk1: drei Messungen ----------
const messWelle = (d: number, T: number, w: number[]): Bild => bild(230, 'Welle mit drei Messstellen', (s) => {
  kante(s, 'M100,80 H540 V170 H100 Z'); achse(s, 84, 125, 556, 125);
  w.forEach((x, i) => { const px = 190 + i * 130; linie(s, px, 80, px, 170, 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); wort(s, px, 70, `Stelle ${i + 1}`, { 'text-anchor': 'middle' }); zahl(s, px, 200, f2(x)); });
  zahl(s, 320, 36, `verlangt: ⌀${d} ±${fmt(T, 1)}`, { fill: C.INK });
});
const messBand = (d: number, T: number, w: number[], n: number, gelb?: 'o' | 'u'): Bild => bild(250, 'Messwerte zwischen den Grenzen', (s) => {
  const y = (v: number) => 130 - ((v - d) / T) * 62;
  s.append(el('rect', { x: 250, y: y(d + T), width: 370, height: 124, fill: '#e6f3ea' }));
  linie(s, 250, y(d), 620, y(d), 1, { stroke: C.GRAU, 'stroke-dasharray': '7 5' });
  linie(s, 250, y(d + T), 620, y(d + T), gelb === 'o' ? 5 : 2, gelb === 'o' ? { stroke: '#e0b400' } : {}); linie(s, 250, y(d - T), 620, y(d - T), gelb === 'u' ? 5 : 2, gelb === 'u' ? { stroke: '#e0b400' } : {});
  const o = { 'text-anchor': 'end', 'font-size': 19 };
  zahl(s, 240, y(d + T) + 7, n || gelb === 'o' || gelb === 'u' ? `Höchstmass ${fmt(d + T, 1)}` : 'Höchstmass ?', o); zahl(s, 240, y(d) + 7, `Nennmass ${d}`, { ...o, fill: C.GRAU });
  zahl(s, 240, y(d - T) + 7, n || gelb === 'u' ? `Mindestmass ${fmt(d - T, 1)}` : 'Mindestmass ?', o);
  w.slice(0, n).forEach((v, i) => { const gut = Math.abs(v - d) <= T + 1e-9, x = 310 + i * 115, f = gut ? C.M : '#d32f2f'; s.append(el('circle', { cx: x, cy: y(v), r: 6, fill: f })); zahl(s, x + 11, y(v) + 7, f2(v), { 'text-anchor': 'start', fill: f, 'font-weight': 600 }); });
});

// ---------- bmk2 ----------
const SYM: { was: string; warum: string; mass: string; z: Bild }[] = [
  { was: 'Kugelradius', warum: 'Zwei Dinge stecken im Wort. Kugel gibt S, Radius gibt R.', mass: 'SR12', z: bild(170, 'Kugelradius', (s) => kugel(s, 'SR12', true)) },
  { was: 'Kugeldurchmesser', warum: 'Zwei Dinge stecken im Wort. Kugel gibt S, Durchmesser gibt ⌀.', mass: 'S⌀12', z: bild(170, 'Kugeldurchmesser', (s) => kugel(s, 'S⌀12')) },
  { was: 'Schlüsselweite', warum: 'Schlüssel und Weite: Die zwei Anfangsbuchstaben sind das Symbol. Gemessen wird zwischen zwei parallelen Flächen.', mass: 'SW12', z: bild(170, 'Schlüsselweite', (s) => sechskant(s, 'SW12')) },
  { was: 'Vierkant', warum: 'Der Querschnitt ist ein Quadrat. Darum ist auch das Symbol ein kleines Quadrat. Eine Seite reicht.', mass: '□12', z: bild(170, 'Vierkant', (s) => vierkant(s, '□12', 260, 40)) },
  { was: 'Blechdicke', warum: 'Die Dicke ist in dieser Ansicht nicht sichtbar. Darum schreibt man sie als Text ins Blech, mit t und Gleichheitszeichen.', mass: 't=12', z: bild(170, 'Blechdicke', (s) => { kante(s, 'M170,30 H470 V150 H170 Z'); kreis(s, 240, 90, 20); zahl(s, 380, 98, 't=12'); }) },
];
const bausteine = (gelb: string[]): Bild => bild(130, 'Symbole und ihre Bedeutung', (s) => {
  [['S', 'Kugel'], ['R', 'Radius'], ['⌀', 'Durchm.'], ['SW', 'Schlüssel'], ['□', 'Quadrat'], ['t=', 'Dicke']].forEach(([a, b], i) => {
    const x = 14 + i * 103;
    s.append(el('rect', { x, y: 14, width: 96, height: 98, rx: 8, fill: gelb.includes(a) ? '#fff3bf' : '#fafbfc', stroke: gelb.includes(a) ? '#e0b400' : '#d6d9dd', 'stroke-width': 1.6 }));
    zahl(s, x + 48, 60, a, { 'font-size': 30, 'font-weight': 700 }); zahl(s, x + 48, 96, b, { 'font-size': 18, fill: C.INK });
  });
});
const TEILE = [['S', 'R'], ['S', '⌀'], ['SW'], ['□'], ['t=']];

// ---------- bmk4 ----------
const FEHLER: { t: string; b: (b: Bild) => Bild }[] = [
  { t: 'Die Hinweislinie zeigt auf einen Kreis. Vor der 24 steht aber kein Symbol. Es könnte auch ein Radius sein: <b>Das Symbol ⌀ fehlt.</b> Richtig ist ⌀24.', b: (b) => hebe(b, '24') },
  { t: 'Das Mass 25 hängt an gestrichelten Linien. Gestrichelt heisst verdeckt. An unsichtbaren Kanten bemasst man nicht: <b>Das Mass steht an verdeckten Kanten.</b> Besser im Teilschnitt.', b: (b) => strich(hebe(b, '25'), [440, 240, 440, 204], [440, 204, 490, 204], [490, 204, 490, 240]) },
  { t: 'Rechne oben nach: 130 + 70 = 200. Das dritte Mass folgt aus den anderen. <b>Das Teil ist hier überbemasst.</b> Die 70 gehört in Klammern.', b: (b) => hebe(b, '130', '70', '200') },
  { t: 'Die Masslinie endet am linken Rand vom Loch. Der Bohrer setzt aber in der Mitte an. <b>Das Mass geht zum Lochrand.</b> Richtig ist 43 + 12 = 55 bis zur Mittellinie.', b: (b) => strich(hebe(b, '43'), [216, 180, 216, 292], [240, 142, 240, 218]) },
];

// ---------- bmk8: Leiste ----------
type Lei = { n: number; a: number; e: number; L: number };
const leiste = (p: Lei, o: { teil?: string; e?: string; gelb?: boolean } = {}): Bild => bild(250, 'Leiste mit Lochreihe', (s) => {
  const k = 560 / p.L, x = (i: number) => 40 + (p.e + i * p.a) * k;
  kante(s, 'M40,110 H600 V170 H40 Z');
  for (let i = 0; i < p.n; i++) kreis(s, x(i), 140, 4 * k);
  massW(s, 40, 600, 232, String(p.L), 170);
  if (o.teil) massW(s, x(0), x(p.n - 1), 50, o.teil, 128 - 4 * k);
  if (o.e) for (const [a, b] of [[40, x(0)], [x(p.n - 1), 600]]) { linie(s, a, a === 40 ? 110 : 128, a, 78); linie(s, b, b === 600 ? 110 : 128, b, 78); linie(s, a, 84, b, 84, 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); zahl(s, (a + b) / 2, 77, o.e, { 'font-size': 18 }); }
  if (o.gelb) for (let i = 0; i < p.n - 1; i++) { const r = (x(i + 1) - x(i)) / 2; s.append(el('path', { d: `M${x(i)},104 q${r},-30 ${2 * r},0`, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })); zahl(s, x(i) + r, 80, String(i + 1), { fill: C.V, 'font-weight': 700 }); }
});
const steg = (a: number, t?: string): Bild => bild(250, 'Steg zwischen zwei Bohrungen', (s) => {
  const k = 260 / a, x1 = 190, x2 = 450, r = 4 * k;
  kante(s, 'M60,80 H580 V190 H60 Z'); kreis(s, x1, 135, Math.min(r, 48)); kreis(s, x2, 135, Math.min(r, 48));
  const q = Math.min(r, 48); massW(s, x1, x2, 40, String(a), 123 - q);
  massW(s, x1 + q, x2 - q, 226, t ?? '?', 135);
  s.append(el('rect', { x: x1 + q, y: 81, width: x2 - x1 - 2 * q, height: 108, fill: '#ffe98a', style: 'mix-blend-mode:multiply' }));
});

// ---------- bmk9: Operationen ----------
const auge = (s: S, x: number, y: number, r: number, t: string) => { const c = r * Math.SQRT1_2; pfeil(s, x + c + 30, y - c - 30, x + c, y - c); linie(s, x + c + 30, y - c - 30, x + c + 78, y - c - 30); zahl(s, x + c + 56, y - c - 36, t); };
const op = (i: number, lage: boolean): Bild => bild(250, 'Masse für eine Operation', (s) => {
  if (i === 0) {
    kante(s, 'M170,70 H470 V200 H170 Z'); kreis(s, 280, 140, 26); auge(s, 280, 140, 26, '⌀');
    if (lage) { massW(s, 170, 280, 238, 'x', 200, 178); massS(s, 140, 200, 120, 'y', 242, 170); }
  } else if (i === 1) {
    kante(s, 'M170,70 H360 V130 H470 V210 H170 Z'); linie(s, 360, 70, 470, 70, 1.1, { 'stroke-dasharray': '6 4' }); linie(s, 470, 70, 470, 130, 1.1, { 'stroke-dasharray': '6 4' });
    massW(s, 360, 470, 36, 'l', 70); zahl(s, 520, 106, ''); massS(s, 70, 130, 530, 'h', 470);
  } else if (i === 2) {
    kante(s, 'M130,60 H370 V150 H130 Z'); kante(s, 'M440,60 H520 V150 H440 Z');
    massW(s, 130, 370, 196, 'l', 150); massS(s, 60, 150, 90, 'h', 130); massW(s, 440, 520, 196, 'b', 150);
    wort(s, 250, 40, 'von vorn', { 'text-anchor': 'middle' }); wort(s, 480, 40, 'von der Seite', { 'text-anchor': 'middle' });
  } else {
    kante(s, 'M100,80 H320 V200 H100 Z'); kreis(s, 190, 145, 22);
    const h = schraffur(s);
    kante(s, 'M390,80 H450 V144 L472,157 L494,144 V80 H570 V200 H390 Z', h); linie(s, 450, 80, 494, 80, 2.6); linie(s, 450, 144, 494, 144, 2.6); achse(s, 472, 62, 472, 172);
    wort(s, 210, 60, 'von oben', { 'text-anchor': 'middle' }); wort(s, 560, 60, 'Schnitt', { 'text-anchor': 'middle' });
    massW(s, 450, 494, 36, '⌀', 80); massS(s, 80, 144, 612, 't', 494);
    if (lage) { massW(s, 100, 190, 238, 'x', 200, 179); massS(s, 145, 200, 56, 'y', 156, 100); }
  }
});
const OP: { t: string; n: number; g: string; lg: string }[] = [
  { t: 'durchgehende Bohrung', n: 3, g: 'Wie gross? Ein Loch hat nur einen Durchmesser. Es geht ganz durch, also braucht es keine Tiefe. Das ist <b>1 Mass</b>.', lg: 'Wo liegt sie? Die Mitte braucht einen Abstand waagrecht und einen senkrecht. Das sind 2 Masse.' },
  { t: 'Eckausschnitt', n: 2, g: 'Wie gross? Der Ausschnitt hat eine Länge und eine Höhe. Er geht durch, also keine Tiefe. Das sind <b>2 Masse</b>.', lg: 'Wo liegt er? In der Ecke. Zwei Kanten halten ihn schon fest. Es braucht 0 Masse für die Lage.' },
  { t: 'Grundkörper Quader', n: 3, g: 'Wie gross? Ein Quader hat drei Richtungen: Länge, Höhe und Tiefe. Das sind <b>3 Masse</b>.', lg: 'Wo liegt er? Er ist das erste Stück. Alles andere richtet sich nach ihm. Es braucht 0 Masse für die Lage.' },
  { t: 'Sackloch', n: 4, g: 'Wie gross? Es hat einen Durchmesser. Es hört im Werkstoff auf, also braucht es auch eine Tiefe. Das sind <b>2 Masse</b>.', lg: 'Wo liegt es? Die Mitte braucht einen Abstand waagrecht und einen senkrecht. Das sind 2 Masse.' },
];
const ANZ = [[1, 2], [2, 0], [3, 0], [2, 2]];

// ---------- bmk10 ----------
const zapfen = (s: S, t: string, bisFase: boolean) => {
  kante(s, 'M40,60 H226 L244,78 V122 L226,140 H40 Z'); linie(s, 226, 60, 226, 140, 2.6); achse(s, 26, 100, 260, 100);
  if (bisFase) massW(s, 40, 226, 34, t, 60); else massW(s, 40, 244, 34, t, 60, 78);
};
const sym = (falsch: boolean) => (s: S) => {
  kante(s, 'M60,60 H244 V130 H60 Z'); achse(s, 152, 46, 152, 146);
  if (falsch) massW(s, 60, 152, 34, '40', 60, 46); else massW(s, 60, 244, 34, '80', 60);
};
const AUS: [boolean, string, Bild][] = [
  [true, 'Such die Strichpunktlinie. Sie ragt oben und unten über die Kante hinaus. So fällt sie auf und zeigt: Links ist wie rechts.', strich(bild(210, 'Symmetrisches Teil mit Mittellinie', (s) => { kante(s, 'M160,50 H480 V160 H160 Z'); kreis(s, 230, 105, 20); kreis(s, 410, 105, 20); achse(s, 320, 30, 320, 180); }), [320, 30, 320, 48], [320, 162, 320, 180])],
  [false, 'Die Mitte ist durch die Breite schon bestimmt. Ein Mass bis zur Mittellinie wäre doppelt.', paar({ t: 'Mitte bemasst', gut: false, z: sym(true) }, { t: 'nur Breite', gut: true, z: sym(false) }, 160)],
  [true, 'Der Dreher misst bis zur Stirnfläche. Die ist nach dem Anfasen noch da. Darum geht das Mass über die Fase hinweg.', paar({ t: 'ohne Fase', gut: false, z: (s) => zapfen(s, '46', true) }, { t: 'mit Fase', gut: true, z: (s) => zapfen(s, '50', false) }, 160)],
  [false, 'In der Reihe hängt jedes Mass am vorherigen. Drei Masse mit ±0,1 geben zusammen ±0,3. Die Abweichungen addieren sich also gerade hier.', kettenBild(3, 0.1, 'kette')],
  [true, '40 + 55 gibt 95. Die Zahl in Klammern hilft nur beim Lesen. Die Werkstatt muss sie nicht einhalten, also hat sie keine Toleranz.', hebe(() => hilfsmass(40, 55), '(95)')],
  [true, 'Ohne Symmetrie fehlt die Mitte als Bezug. Dann startet man an einer senkrechten und einer waagrechten Kante. Von dort findet man jedes Loch.', strich(bild(260, 'Unsymmetrisches Blech mit zwei Bezugskanten', (s) => { kante(s, 'M170,50 H400 L470,110 V200 H170 Z'); kreis(s, 260, 130, 20); massW(s, 170, 260, 240, '30', 200, 162); massS(s, 130, 200, 120, '25', 228, 170); }), [170, 50, 170, 200], [170, 200, 470, 200])],
  [false, 'Zähle die Masslinien. Hier ist es nur eine für alle Löcher. Parallel bräuchte es drei Linien übereinander. Laufend spart also Platz.', strich(() => bemassungsart('steigend', [20, 50, 80]), [98, 100, 410, 100])],
  [false, 'In der Drehmaschine liegt das Teil waagrecht. Zeichnet man es auch so, muss der Dreher nicht umdenken.', paar(
    { t: 'senkrecht', gut: false, z: (s) => { kante(s, 'M120,20 H184 V70 H172 V134 H132 V70 H120 Z'); linie(s, 120, 70, 184, 70, 2.6); achse(s, 152, 8, 152, 146); } },
    { t: 'waagrecht', gut: true, z: (s) => { kante(s, 'M70,45 H140 V57 H240 V97 H140 V109 H70 Z'); linie(s, 140, 45, 140, 109, 2.6); achse(s, 54, 77, 256, 77); } }, 156)],
];
const AUS_T = ['Die Mittellinie ragt über die Kanten', 'Lage der Mittellinie bemassen', 'Fase im Längenmass', 'Reihenmasse gegen Abweichungen', 'Hilfsmass ohne Toleranz', 'Blech ab zwei rechtwinkligen Kanten', 'Laufend braucht mehr Platz', 'Drehteil mit senkrechter Achse'];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  bmk1: (p) => {
    const w = p.m as number[], b = (n: number, g?: 'o' | 'u') => messBand(p.d, p.T, w, n, g), H = fmt(p.d + p.T, 1), M = fmt(p.d - p.T, 1), aus = w.find((x) => Math.abs(x - p.d) > p.T + 1e-9);
    return E([
      [gegGes(`⌀${p.d} ±${fmt(p.T, 1)} mm, gemessen ${w.map(f2).join(' / ')} mm`, 'Höchstmass, Mindestmass, Urteil'), messWelle(p.d, p.T, w)],
      ['Das ± gilt in beide Richtungen. Die Welle darf etwas dicker oder etwas dünner sein. Diese zwei Grenzen brauchst du zuerst.', b(0)],
      [`a) Nach oben: ${eq(`${p.d} + ${fmt(p.T, 1)} = ${l(`${H} mm`)}`)}`, mitZeilen(b(0, 'o'), [`Höchstmass = ${p.d} + ${fmt(p.T, 1)} = ${H} mm`], R1)],
      [`b) Nach unten: ${eq(`${p.d} − ${fmt(p.T, 1)} = ${l(`${M} mm`)}`)}`, mitZeilen(b(0, 'u'), [`Mindestmass = ${p.d} − ${fmt(p.T, 1)} = ${M} mm`], R1)],
      ['Das Zweipunktmass gilt an <b>jeder</b> Stelle. Trag darum jede Messung einzeln ein. Einen Durchschnitt darfst du nicht nehmen.', b(3)],
      [p.gut ? `c) Alle drei Punkte liegen im grünen Feld. Sie dürfen verschieden sein. Urteil: <b>Gut, weil jedes einzelne Mass passt.</b>` : `c) ${f2(aus!)} mm liegt ${aus! > p.d ? `über ${H}` : `unter ${M}`} mm. Eine Stelle genügt. Urteil: <b>Ausschuss, weil ein einzelnes Mass nicht passt.</b>`, mitZeilen(b(3), [p.gut ? 'alle drei im Feld: gut' : `${f2(aus!)} mm ausserhalb: Ausschuss`], R1)],
    ]);
  },
  bmk2: (p) => {
    const [x, y] = p.i as number[];
    return E([
      ['Zerlege die Beschreibung in <b>Form</b> und <b>Zahl</b>. Für jede Form gibt es ein festes Zeichen. Die Zahl ist hier beide Male 12.', bausteine([])],
      [`a) ${SYM[x].was}: ${SYM[x].warum}`, bausteine(TEILE[x])],
      [`Zuerst das Symbol, dann die Zahl: <b>${SYM[x].mass}</b>.`, SYM[x].z],
      [`b) ${SYM[y].was}: ${SYM[y].warum}`, bausteine(TEILE[y])],
      [`Zuerst das Symbol, dann die Zahl: <b>${SYM[y].mass}</b>. Kontrolle: Lies beide Masse laut zurück. Es muss wieder die Beschreibung herauskommen.`, SYM[y].z],
    ]);
  },
  bmk3: (p) => {
    const [a, b2, c] = p.x as number[], T = fmt(p.T), b: Bild = () => bemassungsart('steigend', p.x), X = (v: number) => 90 + 4 * v, d = c - a;
    const quer = (t: string): Bild => dazu(b, (s) => { s.setAttribute('viewBox', '0 0 640 290'); s.dataset.blatt = '640 290'; massW(s, X(a), X(c), 266, t, 228); });
    return E([
      [gegGes(`Masse ${a}, ${b2}, ${c} mm ab dem Ursprung, jedes ±${T} mm`, 'Abstand von Bohrung 1 bis 3 und seine Abweichung'), b],
      ['Jede Zahl zählt ab dem Kreis links. Der wichtige Abstand steht also nirgends direkt. Du musst ihn aus zwei Massen holen.', hebe(quer('?'), String(a), String(c))],
      [`a) Weiter Weg minus kurzer Weg: ${eq(`${c} − ${a} = ${l(`${d} mm`)}`)}`, mitZeilen(quer(String(d)), [`a = ${c} − ${a} = ${d} mm`], R1)],
      ['Jetzt der schlimmste Fall: Bohrung 1 rutscht nach links, Bohrung 3 nach rechts. Beide Abweichungen machen den Abstand grösser.', dazu(quer(String(d)), (s) => { for (const [x, v] of [[X(a), -1], [X(c), 1]]) s.append(el('line', { x1: x + v * 18, y1: 180, x2: x + v * 48, y2: 180, stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') })); })],
      [`b) Zwei Masse, zwei Abweichungen: ${eq(`${T} + ${T} = ${m(`±${fmt(2 * p.T)} mm`)}`)}`, mitZeilen(quer(`${d} ±${fmt(2 * p.T)}`), [`${T} + ${T} = ±${fmt(2 * p.T)} mm`], R1)],
      [`c) Steht ${d} selbst in der Zeichnung, gilt nur <b>eine</b> Toleranz: ±${T}. Also: <b>Abstand 1 bis 3 direkt bemassen.</b>`, dazu(nurBis(() => bemassungsart('reihe', p.x), 'bauteil'), (s) => { s.setAttribute('viewBox', '0 0 640 290'); s.dataset.blatt = '640 290'; massW(s, 90, X(a), 96, String(a), 140, 132); massW(s, X(a), X(c), 96, `${d} ±${T}`, 132); massW(s, X(a), X(b2), 266, String(b2 - a), 228); })],
      [`Kontrolle: Vorher ±${fmt(2 * p.T)} mm, jetzt ±${T} mm. Das wichtige Mass ist doppelt so genau, ohne teurere Fertigung.`, mitZeilen(quer(`${d} ±${T}`), [`±${fmt(2 * p.T)} → ±${T} mm`])],
    ]);
  },
  bmk4: (p) => {
    const nrn = p.nr as number[], b: Bild = () => fehlerPlatte(nrn);
    return E([
      ['Prüf jede Stelle mit denselben Fragen: Hat die Zahl das richtige <b>Symbol</b>? Beginnt das Mass an einer <b>sichtbaren</b> Kante oder an einer <b>Mitte</b>? Ist es <b>doppelt</b>?', b],
      ...[1, 2, 3, 4].map((q): [string, Bild] => { const x = FEHLER[nrn.indexOf(q)]; return [`Stelle ${q}: ${x.t}`, nr(x.b(b), q)]; }),
      ['So ist es richtig: ⌀24 mit Symbol, 55 bis zur Lochmitte, die Nut im Teilschnitt und (70) als Hilfsmass.', hebe(() => fehlerPlatte(null), '⌀24', '55', '(70)', '25')],
    ]);
  },
  bmk5: (p) => {
    const q = p.b as Blech, b: Bild = () => symBlech(q, p.f), v: Bild = () => symBlech(q, -1), k = 380 / q.B, x = (mm: number) => 340 + mm * k, y = (mm: number) => 290 - mm * k, e = (q.B - q.a) / 2;
    const F: Record<number, [string, string, Bild]> = {
      1: ['Höhe', `Unten steht ${q.B} für die Breite. Links steht nur die Höhe der Löcher. Wie hoch das ganze Blech ist, sagt niemand.`, strich(v, [56, y(q.H), 56, 290])],
      3: ['Lochhöhe', `Der Lochabstand ${q.a} steht oben. Er sagt, wie weit die Löcher auseinander liegen. Wie weit sie über der Unterkante sitzen, fehlt.`, strich(v, [108, y(q.h), 108, 290])],
      4: ['Lochdurchmesser', 'Die Lage der Löcher ist klar: Abstand und Höhe sind da. Aber welchen Bohrer nimmt die Werkstatt? Das steht nirgends.', hebe(v, `2× ⌀${q.d}`)],
      5: ['Blechdicke', 'Alle Masse in dieser Ansicht sind da. Ein Blech hat aber noch eine dritte Richtung. Die sieht man hier nicht, und t= fehlt.', hebe(v, `t=${q.t}`)],
    };
    return E([
      [gegGes('symmetrisches Blech mit zwei Löchern', 'fehlendes Mass, Abstand zur Seitenkante, Bezugslinie'), b],
      ['Suche mit einer Liste, nicht mit dem Auge. <b>Blech:</b> Breite, Höhe, Dicke. <b>Löcher:</b> Durchmesser, Abstand, Höhe. Hak jedes Mass ab, das du findest.', ring(ring(b, x(-q.a / 2), y(q.h), 34), x(q.a / 2), y(q.h), 34)],
      [`a) ${F[p.f][1]} Es fehlt: <b>${F[p.f][0]}</b>.`, F[p.f][2]],
      [`Jetzt der Rand. Von der Breite ${q.B} gehört ${q.a} zum Lochabstand. Der Rest verteilt sich links und rechts gleich, denn das Blech ist symmetrisch.`, strich(b, [x(-q.B / 2), y(q.h), x(-q.a / 2), y(q.h)], [x(q.a / 2), y(q.h), x(q.B / 2), y(q.h)])],
      [`b) Rest durch 2: ${eq(`(${q.B} − ${q.a}) : 2 = ${l(`${e} mm`)}`)}`, mitZeilen(strich(b, [x(-q.B / 2), y(q.h), x(-q.a / 2), y(q.h)]), [`e = (${q.B} − ${q.a}) : 2 = ${e} mm`], R1)],
      ['c) An welcher Linie kannst du das Blech falten, sodass beide Hälften passen? Genau dort liegt der Bezug für die Breiten: <b>die Mittellinie</b>.', strich(b, [340, y(q.H) - 14, 340, 304])],
      [`Kontrolle: Rand, Lochabstand, Rand: ${e} + ${q.a} + ${e} = ${q.B} mm. Das ist die ganze Breite. Stimmt.`, mitZeilen(v, [`${e} + ${q.a} + ${e} = ${q.B} mm`])],
    ]);
  },
  bmk6: (p) => {
    const q = p.b as Bund, b: Bild = () => absatzBolzen(q), k = 420 / q.L, x = (mm: number) => 560 - mm * k, T = fmt(p.T, 1), A = q.L2 - q.L1, D = q.L - q.L2, mi = fmt(D - 2 * p.T, 1), Lm = fmt(q.L - p.T, 1), L2x = fmt(q.L2 + p.T, 1);
    return E([
      [gegGes(`Längen ${q.L1}, ${q.L2} und ${q.L} mm ab rechts, jede ±${T} mm`, 'Absatzlänge, Bundlänge, kleinste Bundlänge'), b],
      ['Alle drei Masse beginnen an der rechten Stirnfläche. Sie liegen übereinander. Ein einzelner Absatz ist darum immer der <b>Unterschied</b> von zwei Massen.', strich(b, [560, 100, 560, 356])],
      [`a) Der mittlere Absatz ist das Stück, um das ${q.L2} länger ist als ${q.L1}: ${eq(`${q.L2} − ${q.L1} = ${l(`${A} mm`)}`)}`, mitZeilen(strich(b, [x(q.L2), 300, x(q.L1), 300], [x(q.L2), 120, x(q.L1), 120]), [`${q.L2} − ${q.L1} = ${A} mm`], R1)],
      [`b) Der Bund ist das letzte Stück links: ${eq(`${q.L} − ${q.L2} = ${l(`${D} mm`)}`)}`, mitZeilen(strich(b, [x(q.L), 350, x(q.L2), 350], [x(q.L), 120, x(q.L2), 120]), [`${q.L} − ${q.L2} = ${D} mm`], R1)],
      [`Wann ist der Bund am kürzesten? Wenn der ganze Bolzen kurz ist und das Stück rechts davon lang. Also ${q.L} klein und ${q.L2} gross.`, hebe(tausche(b, [String(q.L), Lm], [String(q.L2), L2x]), Lm, L2x)],
      [`c) ${eq(`${Lm} − ${L2x} = ${l(`${mi} mm`)}`)} Das sind zwei Toleranzen weniger als ${D} mm.`, mitZeilen(tausche(b, [String(q.L), Lm], [String(q.L2), L2x]), [`${Lm} − ${L2x} = ${mi} mm`], R1)],
      [`d) Die Masshilfslinie von ${q.L1} steht rechts ganz aussen. Die Fase ist also dabei. Gemessen wird <b>bis zur Stirnfläche, mit der Fase</b>.`, strich(b, [x(q.L1), 250, 560, 250])],
      [`Kontrolle: Alle Stücke zusammen: ${q.L1} + ${A} + ${D} = ${q.L} mm. Stimmt.`, mitZeilen(b, [`${q.L1} + ${A} + ${D} = ${q.L} mm`])],
    ]);
  },
  bmk7: (p) => {
    const q = p as { H: number; l: number; a: number }, h = p.l * Math.tan(p.a * GRAD), h1 = fmt(h, 1), r1 = fmt(p.H - h, 1), b: Bild = () => schraege(q), v: Bild = () => schraege(q, h1);
    const k = Math.min(250 / p.l, 150 / p.H), yo = 250 - p.H * k, xk = 450 - p.l * k, yk = yo + h * k;
    const drei = (bb: Bild): Bild => dazu(bb, (s) => s.append(el('path', { d: `M${xk},${yo} H450 V${yk} Z`, fill: '#ffe98a', stroke: '#e0b400', 'stroke-width': 3, style: 'mix-blend-mode:multiply' })));
    return E([
      [gegGes(`Länge ${p.l} mm, Winkel ${p.a}°, ganze Höhe ${p.H} mm`, 'Höhe der Anschrägung, Höhe der rechten Kante'), b],
      ['Oben rechts fehlt ein Stück. Dieses Stück ist ein rechtwinkliges Dreieck. Der rechte Winkel liegt dort, wo früher die scharfe Ecke war.', drei(b)],
      [`Du kennst den Winkel ${p.a}° und die Seite ${p.l}. Sie liegt am Winkel an. Gesucht ist die Seite gegenüber. Gegenkathete und Ankathete: Das ist der <b>Tangens</b>.`, hebe(drei(b), String(p.l), `${p.a}°`)],
      [`a) Umstellen und einsetzen (Rechner auf DEG): ${eq(`${p.l} · tan ${p.a}° = ${l(`${h1} mm`)}`)}`, mitZeilen(drei(v), [`h = ${p.l} · tan ${p.a}° = ${h1} mm`], R1)],
      [`b) Die rechte Kante ist, was von ${p.H} noch übrig bleibt: ${eq(`${p.H} − ${h1} = ${l(`${r1} mm`)}`)}`, mitZeilen(strich(v, [450, yk, 450, 250]), [`${p.H} − ${h1} = ${r1} mm`], R1)],
      ['c) Zwei Angaben legen die Schräge fest. Die dritte folgt daraus. Stehen alle drei da, können sie sich widersprechen: <b>Nein, das Teil wäre überbemasst.</b>', hebe(v, String(p.l), `${p.a}°`, h1)],
      [`Kontrolle: Bei 45° wäre h gleich lang wie ${p.l} mm. ${p.a}° ist viel flacher. ${h1} mm ist deutlich kleiner. Das passt.`, v],
    ]);
  },
  bmk8: (p) => {
    const q = p as Lei, n = p.n - 1, S0 = n * p.a, t = `${n}× ${p.a} = (${S0})`, R = p.L - S0;
    return E([
      [gegGes(`L = ${p.L} mm, ${p.n} Bohrungen ⌀8, Abstand ${p.a} mm, Reihe in der Mitte`, 'Angabe der Teilung, Rand, Steg'), leiste(q)],
      [`Mach dir zuerst eine Skizze. Zähle dann die Sprünge von Loch zu Loch, nicht die Löcher. Bei ${p.n} Löchern sind es ${n} Abstände.`, leiste(q, { gelb: true })],
      [`a) ${n} gleiche Abstände schreibt man kurz. Die Summe ${n} · ${p.a} = ${S0} folgt daraus. Sie ist ein Hilfsmass und kommt in Klammern: <b>${t}</b>.`, hebe(leiste(q, { teil: t }), t)],
      [`Von der Leiste bleiben ${p.L} − ${S0} = ${R} mm übrig. Die Reihe sitzt in der Mitte. Also bekommt jedes Ende gleich viel.`, leiste(q, { teil: t, e: '?' })],
      [`b) ${eq(`${R} : 2 = ${l(`${p.e} mm`)}`)}`, mitZeilen(leiste(q, { teil: t, e: String(p.e) }), [`e = (${p.L} − ${S0}) : 2 = ${p.e} mm`], R1)],
      ['Der Steg ist der Werkstoff zwischen zwei Löchern. Der Abstand geht von Mitte zu Mitte. Darin steckt links ein halbes Loch und rechts ein halbes Loch.', steg(p.a)],
      [`c) Zwei halbe Löcher sind ein ganzes, also 8 mm: ${eq(`${p.a} − 8 = ${l(`${p.a - 8} mm`)}`)}`, mitZeilen(steg(p.a, String(p.a - 8)), [`Steg = ${p.a} − 8 = ${p.a - 8} mm`], R1)],
      [`Kontrolle: Rand, Reihe, Rand: ${p.e} + ${S0} + ${p.e} = ${p.L} mm. Das ist die ganze Leiste. Stimmt.`, mitZeilen(leiste(q, { teil: t, e: String(p.e) }), [`${p.e} + ${S0} + ${p.e} = ${p.L} mm`])],
    ]);
  },
  bmk9: (p) => {
    const [x, y] = p.i as number[];
    const zwei = (i: number, c: string): [string, Bild][] => [
      [`${c}) ${OP[i].t}. ${OP[i].g}`, op(i, false)],
      [`${OP[i].lg} Zusammen: ${eq(`${ANZ[i][0]} + ${ANZ[i][1]} = ${l(`${OP[i].n} Masse`)}`)}`, mitZeilen(op(i, true), [`Grösse ${ANZ[i][0]} + Lage ${ANZ[i][1]} = ${OP[i].n}`], R1)],
    ];
    return E([
      [gegGes(`${OP[x].t} und ${OP[y].t}`, 'Anzahl nötige Masse'), op(x, false)],
      ['Du musst nichts auswendig wissen. Stell bei jeder Form zwei Fragen: <b>Wie gross ist sie?</b> und <b>Wo liegt sie?</b> Zähle dann die Antworten.', op(0, true)],
      ...zwei(x, 'a'), ...zwei(y, 'b'),
      [`Kontrolle: Stell dir vor, du stehst an der Maschine. Kannst du mit ${OP[y].n} Massen beginnen, ohne nachzufragen? Dann fehlt keines. Ist keines doppelt, stimmt die Anzahl.`, op(y, true)],
    ]);
  },
  bmk10: (p) => E((p.i as number[]).map((x, n): [string, Bild] => [`${'abcdef'[n]}) ${AUS_T[x]}: ${AUS[x][1]} Die Aussage ist <b>${AUS[x][0] ? 'richtig' : 'falsch'}</b>.`, AUS[x][2]])),
};
