// Bild-Erklärung, Karte «Besondere Darstellungen» (av18–av25). Bilder: bilder-schnitt.ts, Zusätze hier.
// Darstellung nach Normen-Auszug S. 46–49.
import { C, el, line, ref } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, hebe, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { bild, feld, kante, massAussen, nr, paar, ring, schraffur, strich, zahl } from '../bemassung/erklaerung-bilder';
import { linie } from '../grundlagen/bilder';
import { AUFGABEN } from './aufgaben';
import { angrenzend, einzelheit, kantenBild, oertlich, symmetrisch, unterbrochen, wiederkehrend } from './bilder-schnitt';
import { linien } from './erklaerung-bilder';
import { KOERPER } from './koerper';

const L = (s: SVGSVGElement, id: Parameters<typeof linie>[1], x1: number, y1: number, x2: number, y2: number) => linie(s, id, x1, y1, x2, y2, { ds: 1.2, punktMin: 2.6 });
/** Die fehlende Hälfte grau gestrichelt gespiegelt. */
const gespiegeltDazu = (b: Bild): Bild => dazu(b, (s) => {
  s.append(el('path', { d: 'M380,140 L435,140 L435,280 L510,280 L510,320 L380,320 M380,173 A32,32 0 0 1 380,237', fill: 'none', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
});
/** Ganze Welle, der gleichförmige Mittelteil gelb. */
const ganzeWelle = (Lw: number): Bild => bild(150, 'Lange Welle ganz gezeichnet', (s) => {
  s.append(el('rect', { x: 170, y: 50, width: 300, height: 26, fill: '#ffe98a' }));
  L(s, '01.2', 40, 50, 600, 50); L(s, '01.2', 40, 76, 600, 76); L(s, '01.2', 40, 50, 40, 76); L(s, '01.2', 600, 50, 600, 76); L(s, '04.1', 30, 63, 610, 63);
  zahl(s, 320, 36, 'überall gleich', { fill: C.INK });
  line(s, 40, 80, 40, 122); line(s, 600, 80, 600, 122); line(s, 40, 116, 600, 116, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  zahl(s, 320, 109, String(Lw));
});
/** Vierkant am Wellenende: Ansicht und Blick auf die Stirn. */
const vierkant = (rund: boolean): Bild => bild(200, 'Wellenende von vorn und von der Seite', (s) => {
  const h = 36, R = 52, y = 100;
  L(s, '01.2', 80, y - h, 170, y - h); L(s, '01.2', 80, y + h, 170, y + h); L(s, '01.2', 80, y - h, 80, y + h);
  L(s, '01.2', 170, y - R, 330, y - R); L(s, '01.2', 170, y + R, 330, y + R); L(s, '01.2', 170, y - R, 170, y + R); linie(s, 'freihand', 330, y - R, 330, y + R, { ds: 1.2 });
  L(s, '04.1', 64, y, 344, y);
  if (!rund) { L(s, '01.1', 80, y - h, 170, y + h); L(s, '01.1', 80, y + h, 170, y - h); }
  s.append(el('circle', { cx: 500, cy: y, r: R, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(rund ? el('circle', { cx: 500, cy: y, r: h, fill: '#fff6cf', stroke: C.INK, 'stroke-width': 2.4 }) : el('rect', { x: 500 - h, y: y - h, width: 2 * h, height: 2 * h, fill: '#fff6cf', stroke: C.INK, 'stroke-width': 2.4 }));
  L(s, '04.1', 436, y, 564, y); L(s, '04.1', 500, y - 64, 500, y + 64);
});
/** Schnitt: Hauptteil schraffiert, angrenzende Platte mit oder ohne Schraffur. */
const schnittNachbar = paar(...([['falsch', false], ['richtig', true]] as [string, boolean][]).map(([t, gut]) => ({
  t, gut, z: (s: SVGSVGElement) => {
    const h = schraffur(s);
    kante(s, 'M90,20 L214,20 L214,90 L90,90 Z', h);
    if (gut) { for (const [a, b, c, d] of [[30, 90, 90, 90], [214, 90, 274, 90], [30, 90, 30, 130], [274, 90, 274, 130], [30, 130, 274, 130]]) L(s, '05.1', a, b, c, d); return; }
    s.append(el('rect', { x: 30, y: 91, width: 244, height: 39, fill: h })); for (const [a, b, c, d] of [[30, 90, 90, 90], [214, 90, 274, 90], [30, 90, 30, 130], [274, 90, 274, 130], [30, 130, 274, 130]]) L(s, '05.1', a, b, c, d);
  },
})) as [{ t: string; gut: boolean; z: (s: SVGSVGElement) => void }, { t: string; gut: boolean; z: (s: SVGSVGElement) => void }], 150);
/** Blick von links auf die Nabe (örtliche Ansicht liegt auf der Seite des Betrachters). */
const oertlichBlick: Bild = dazu(oertlich, (s) => { line(s, 206, 134, 318, 134, { stroke: C.L, 'stroke-width': 4, 'marker-end': ref(s, 'L') }); zahl(s, 254, 120, 'Blick'); });
/** Einzelheit mit Mass: Masszahl bleibt das wirkliche Mass. */
const einzelheitMass: Bild = dazu(() => einzelheit(5), (s) => massAussen(s, 390, 420, 280, '3', 222));

const sy: Bild = symmetrisch, oe: Bild = oertlich, ez: Bild = () => einzelheit(5), an: Bild = () => angrenzend(KOERPER[4]);

/** Aussagen in der Reihenfolge der Aufgabe av25: Begründung und Stelle im Bild. */
const REGEL: { g: string; f: string; b: Bild }[] = [
  { g: 'Angrenzende Teile: Sie gehören nicht zum Teil. Darum schmale Strich-Zweipunktlinie. Eine Strichlinie hiesse «verdeckte Kante».', f: 'Angrenzende Teile haben eine schmale Strich-<b>Zweipunktlinie</b>. Eine Strichlinie hiesse «verdeckte Kante».', b: nr(an, 2) },
  { g: 'Örtliche Ansicht: Sie steht immer auf der Seite, von der du schaust. Das ist Methode 3.', f: 'Die Methode im Schriftfeld spielt hier keine Rolle. Örtliche Ansichten stehen <b>immer nach Methode 3</b>.', b: oertlichBlick },
  { g: 'Einzelheit: Der Kreis ist keine Kante am Teil, nur ein Hinweis. Darum ist er schmal.', f: 'Breite Volllinien sind sichtbare Kanten. Der Kreis ist nur ein Hinweis, also eine <b>schmale</b> Volllinie.', b: ring(ez, 153, 137, 23) },
  { g: 'Lichtkante: Am runden Übergang gibt es keine echte Kante. Darum endet die Linie kurz vor dem Umriss.', f: 'Am runden Übergang gibt es keine echte Kante. Darum <b>berührt die Linie den Umriss nicht</b>.', b: strich(() => kantenBild(['1', '2']), [150, 186, 150, 254]) },
  { g: 'Ebene Fläche: Das Kreuz ist ein Hinweis, keine Kante. Darum sind seine Linien schmal.', f: 'Das Kreuz ist nur ein Hinweis, keine Kante. Darum sind seine Linien <b>schmal</b>.', b: ring(() => kantenBild(['1', '2']), 403, 220, 52, 34) },
  { g: 'Unterbrochene Ansicht: Das Weglassen soll Platz sparen. Darum rücken die Teile eng zusammen.', f: 'Man unterbricht, um Platz zu sparen. Darum zeichnet man die Teile <b>eng aneinander</b>, ohne Lücke im Massstab.', b: ring(() => unterbrochen(800, 30), 320, 100, 26, 48) },
  { g: 'Gleiche Bohrungen: Nur eine ist gezeichnet. Die Anzahl steht vor dem ⌀.', f: 'Gezeichnet ist nur ein Kreis. Die Anzahl steht <b>in der Bemassung</b>.', b: hebe(() => wiederkehrend(10, 8), '10 × ⌀8') },
  { g: 'Halbe Ansicht: Die zwei kurzen Striche sagen, dass die andere Hälfte gleich ist.', f: 'An die Symmetrielinie gehören <b>zwei kurze, schmale Striche</b>. Breite Pfeile gehören zu Schnitten.', b: ring(ring(sy, 380, 127, 24, 20), 380, 333, 24, 20) },
];

export const BESONDERE: SchrittMap = {
  av18: () => E([
    ['Der Umriss hört an der Mittellinie einfach auf. Die Bohrung ist nur ein halber Kreis. Also fehlt etwas auf der rechten Seite.', sy],
    ['Schau auf die Enden der Mittellinie. Oben und unten stehen je zwei kurze Striche. Sie sind parallel und stehen rechtwinklig zur Mittellinie.', ring(ring(sy, 380, 127, 24, 20), 380, 333, 24, 20)],
    ['a) Die Striche heissen: <b>Das Teil ist symmetrisch, eine Hälfte fehlt.</b> Klappe die linke Hälfte in Gedanken um die Mittellinie. So bekommst du das ganze Teil.', gespiegeltDazu(sy)],
    ['Nicht verwechseln: Eine Unterbrechung hätte Freihandlinien. Eine Schnittebene hätte Pfeile und Buchstaben. Beides fehlt hier.', ring(() => unterbrochen(800, 30), 320, 100, 26, 48)],
    ['b) Die Striche sind ein Hinweis, keine Kante. Darum sind sie <b>schmale Volllinien</b>. Breite Volllinien sind sichtbare Kanten.', linien(['01.1', '01.2', '02.1', '04.2'], '01.1')],
  ]),
  av19: () => E([
    ['Rechts siehst du die ganze Nabe. Links siehst du davon nur ein einziges Element. Welches?', ring(oe, 130, 160, 52, 58)],
    ['a) Links steht nur die Bohrung mit der Nut. Die übrige Nabe fehlt. Das nennt man <b>örtliche Ansicht</b>. Sie spart eine ganze Seitenansicht.', nr(ring(oe, 130, 160, 52, 58), 1)],
    ['b) Die Nut siehst du, wenn du von links schaust. Und die Ansicht steht links, also auf deiner Seite. Das ist <b>immer Methode 3</b>.', oertlichBlick],
    ['Das gilt auch, wenn im Schriftfeld Methode 1 steht. Örtliche Ansichten sind eine Ausnahme.', oertlichBlick],
    ['c) Eine <b>schmale Strichpunktlinie</b> verbindet beide. Es ist die Mittellinie der Bohrung. So ist klar, welche Bohrung gemeint ist.', strich(oe, [168, 165, 326, 165])],
    ['Keine Einzelheit: Eine Einzelheit wäre eingekreist, vergrössert und hätte einen Buchstaben mit Massstab.', ring(ez, 153, 137, 23)],
  ]),
  av20: () => E([
    ['Der Einstich ist im ersten Bild winzig. Dort kannst du kein Mass eintragen. Darum zeichnet man diese Stelle nochmals grösser.', ring(ez, 153, 137, 23)],
    ['Der Buchstabe Z steht zweimal: beim Kreis und über der vergrösserten Stelle. So gehören die beiden zusammen.', hebe(ez, 'Z', 'Z (5 : 1)')],
    ['a) (5 : 1) ist der <b>Massstab der Einzelheit Z</b>. Sie ist fünfmal grösser gezeichnet. Der Massstab der ganzen Zeichnung steht im Schriftfeld.', hebe(ez, 'Z (5 : 1)')],
    ['Die Masszahl bleibt das wirkliche Mass. Der Einstich ist 3 mm breit. Bei 5 : 1 ist er 15 mm breit gezeichnet, angeschrieben wird 3.', hebe(einzelheitMass, '3')],
    ['b) Der Kreis ist keine Kante am Teil, nur ein Hinweis. Darum eine <b>schmale Volllinie</b>. Eine breite Volllinie wäre eine sichtbare Kante.', linien(['01.1', '01.2', '04.1', '02.1'], '01.1')],
  ]),
  av21: (p: { L: number; d: number }) => {
    const b: Bild = () => unterbrochen(p.L, p.d);
    return E([
      [`Die Welle ist ${p.L} mm lang. In der Mitte ist sie überall gleich. Dieses Stück zeigt nichts Neues.`, ganzeWelle(p.L)],
      ['Darum schneidest du das Mittelstück in Gedanken heraus. Anfang und Ende rückst du eng zusammen.', ring(b, 320, 100, 26, 48)],
      ['a) Die Bruchstelle ist keine Kante am Teil. Du zeichnest sie als <b>schmale Freihandlinie</b>. Auch eine schmale Zickzacklinie ist erlaubt.', linien(['freihand', 'zickzack', '01.2', '02.1'], 'freihand')],
      [`b) Die Masslinie geht über die ganze Welle. ${p.L} ist <b>die wirkliche Länge der Welle</b>. Das weggelassene Stück zählt mit.`, hebe(b, String(p.L))],
      ['Falsch wäre die gezeichnete Länge. Eine Masszahl nennt immer das wirkliche Mass am Teil. Du misst nie auf dem Blatt nach.', hebe(b, String(p.L), `⌀${p.d}`)],
    ]);
  },
  av22: (p: { n: number; d: number }) => {
    const b: Bild = () => wiederkehrend(p.n, p.d), t = `${p.n} × ⌀${p.d}`, h = p.n / 2, x0 = 320 - ((h - 1) * 60) / 2;
    const orte = [...Array(p.n).keys()].slice(1).map((i): [number, number] => [x0 + (i % h) * 60, i < h ? 110 : 170]);
    return E([
      ['Zähle die Kreise: Es ist nur einer. Alle anderen Bohrungen sind gleich gross. Man zeichnet sie nicht einzeln.', ring(b, x0, 110, p.d * 1.6 + 12)],
      [`a) Lies die Angabe bei der gezeichneten Bohrung: ${t}. Das heisst ${p.n}-mal Durchmesser ${p.d} mm. Die Anzahl kommt also <b>aus der Bemassung</b>.`, hebe(b, t)],
      ['b) Jedes Mittellinienkreuz ist der Ort einer Bohrung. Die Lage ist also <b>mit Mittellinien (Strichpunkt)</b> gezeigt.', dazu(b, (s) => orte.forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 7, fill: '#ffe98a', stroke: '#e0b400', 'stroke-width': 2, style: 'mix-blend-mode:multiply' }))))],
      [`Kontrolle: 2 Reihen mal ${h} Kreuze gibt ${p.n}. Das passt zu ${t}. Blau siehst du, wie das fertige Teil aussieht.`, dazu(b, (s) => orte.forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: p.d * 1.6, fill: 'none', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '5 4' }))))],
      ['Aus der Stückliste kommt die Anzahl nicht. Dort stehen Teile, nicht die Bohrungen in einem Teil.', hebe(b, t)],
    ]);
  },
  av23: () => E([
    ['Bestellt oder gefertigt wird nur der Lagerbock (1). Die Grundplatte (2) zeigt nur, wo er später sitzt.', nr(an, 1)],
    ['Darum hat Teil 2 eine eigene Linie: die schmale Strich-Zweipunktlinie. Zwei Punkte zwischen den Strichen.', nr(linienUndTeil(), 2)],
    ['a) Wo Teil 1 davor liegt, hört die Linie von Teil 2 auf. Teil 2 <b>darf von Teil 1 verdeckt werden</b>. Umgekehrt nie, sonst wird das Hauptteil unklar.', strich(an, [236, 166, 404, 166])],
    ['Eine Strichlinie wäre falsch. Sie würde eine verdeckte Kante am Lagerbock bedeuten.', linien(['05.1', '02.1'], '05.1')],
    ['b) Im Schnitt wird Teil 2 <b>nicht schraffiert</b>. So bleibt klar, welches Teil gemeint ist. Schraffiert wird nur das Hauptteil.', schnittNachbar],
  ]),
  av24: (p: { nr: number[] }) => {
    const [a, k] = p.nr, b: Bild = () => kantenBild(p.nr.map(String) as [string, string]);
    return E([
      ['Beide Linien sind schmal. Also sind es keine sichtbaren Kanten, denn die wären breit. Es sind Hinweise.', nr(b, a, k)],
      ['Links, oben in V: Der Übergang zur Schräge ist gerundet. Dort gibt es keine scharfe Kante.', ring(b, 150, 42, 34, 26)],
      [`a) Gehe von der Rundung senkrecht nach unten in D. Linie ${a} zeigt, wo die Kante ohne Rundung wäre. Das ist <b>eine gedachte Kante (Lichtkante)</b>.`, strich(b, [150, 48, 150, 252])],
      ['Erkennungszeichen: Die Lichtkante endet kurz vor dem Umriss. Eine echte Kante ginge bis zum Umriss und wäre breit.', ring(ring(b, 150, 183, 15), 150, 257, 15)],
      [`b) Rechts: Das Kreuz ${k} zeigt <b>eine ebene Fläche (Vierkant)</b>. Von der Stirnseite siehst du das Quadrat. Dank dem Kreuz brauchst du diese zweite Ansicht nicht.`, vierkant(false)],
      ['Ohne Kreuz könnte das Ende auch ein runder Zapfen sein. Von der Seite sehen beide gleich aus.', vierkant(true)],
    ]);
  },
  av25: (p: { f: number; wahr: number[]; b: number }) => {
    const a = AUFGABEN.find((t) => t.id === 'av25')!.asks(p)[0] as ChoiceAsk;
    return E([
      ['Frage dich bei jeder Aussage: Ist die Linie eine echte Kante? Dann ist sie breit. Ist sie nur ein Hinweis? Dann ist sie schmal.', linien(['01.2', '01.1', '05.1', '04.1'])],
      ...p.wahr.map((i): [string, Bild] => [`Stimmt. ${REGEL[i].g}`, REGEL[i].b]),
      [`Falsch ist: <b>«${a.opts[a.a]}»</b>. ${REGEL[p.f].f}`, REGEL[p.f].b],
    ]);
  },
};
/** Angrenzendes Teil, die Linien gelb unterlegt. */
function linienUndTeil(): Bild { return feld(an, [146, 160, 86, 46], [408, 160, 86, 46]); }
