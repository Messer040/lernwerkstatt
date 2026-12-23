// Bild-Erklärung, Karte «Probeklausur Ansichten und Schnitte» (ank1–ank10). Bilder: klausur-bilder.ts, Zusätze hier.
import { C, el, line, massV, ref } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import { bild, feld, nr, ring, strich, zahl } from '../bemassung/erklaerung-bilder';
import { linie } from '../grundlagen/bilder';
import { dreiAnsichten, waehleAnsicht } from './bilder';
import { geschwaerzt, oertlich, rippen, schnittverlauf, symmetrisch, unterbrochen } from './bilder-schnitt';
import { DREHTEILE } from './drehteil';
import { ABC, linien, marke, raum, raumUndAnsicht, teilGross, vergleich } from './erklaerung-bilder';
import { KLAUSUR } from './klausur';
import { zweiStoffe } from './erklaerung-schnitt';
import { STOFFE, angefraest, huelseBild, plattenBlock, schnittFehler, schnittPlatte, schnittWahl, stoffe, vierDraufsichten, zweipunkt, type SchnittBild } from './klausur-bilder';
import { KOERPER, ansicht, schraffurMuster, spiegelX, spiegelY, zeichne, type Koerper } from './koerper';

const L = (s: SVGSVGElement, id: Parameters<typeof linie>[1], x1: number, y1: number, x2: number, y2: number) => linie(s, id, x1, y1, x2, y2, { ds: 1.2, punktMin: 2.6 });
const fragen = (id: string, p: unknown) => KLAUSUR.find((t) => t.id === id)!.asks(p) as ChoiceAsk[];
const richtig = (a: ChoiceAsk) => a.opts[a.a];

// ank1: gleiche Körper wie in klausur.ts
const BLOCK: Koerper = { id: 'eop1', name: 'Block mit Nut', plus: [[0, 60, 0, 40, 0, 36]], minus: [[0, 60, 14, 26, 20, 36]] };
const FERTIG: Koerper = { ...BLOCK, id: 'eop2', minus: [...BLOCK.minus!, [38, 60, 0, 14, 20, 36]] };
const LAGEN: { t: string; ort: string; k: Koerper }[] = [
  { t: 'vorderen Schenkel rechts', ort: 'unten rechts', k: FERTIG }, { t: 'vorderen Schenkel links', ort: 'unten links', k: spiegelX(FERTIG) },
  { t: 'hinteren Schenkel rechts', ort: 'oben rechts', k: spiegelY(FERTIG) }, { t: 'hinteren Schenkel links', ort: 'oben links', k: spiegelX(spiegelY(FERTIG)) },
];

// ---------- ank3: Beispiele zu den Schnittarten ----------
const blockTeil: Bild = bild(220, 'Block mit Sackloch im Teilschnitt', (s) => {
  const hat = schraffurMuster(s, 'bt', { abstand: 9, ds: 1.2 });
  s.append(el('path', { d: 'M360,40 L480,40 L480,118 C455,128 440,112 420,122 C400,130 378,118 368,104 C356,86 368,66 360,40 Z', fill: hat, stroke: C.INK, 'stroke-width': 1.2 }));
  s.append(el('path', { d: 'M396,40 L444,40 L444,88 L396,88 Z', fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  L(s, '04.1', 420, 28, 420, 104);
  s.append(el('path', { d: 'M90,40 L540,40 L540,190 L90,190 Z', fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
});
const traeger: Bild = bild(200, 'Träger mit gedrehtem Profilschnitt', (s) => {
  const hat = schraffurMuster(s, 'tr', { abstand: 7, ds: 1.2 }), y = 100;
  for (const v of [-50, -36, 36, 50]) L(s, '01.2', 50, y + v, 590, y + v);
  L(s, '01.2', 50, y - 50, 50, y + 50); L(s, '01.2', 590, y - 50, 590, y + 50);
  s.append(el('path', { d: 'M284,50 L356,50 L356,64 L327,64 L327,136 L356,136 L356,150 L284,150 L284,136 L313,136 L313,64 L284,64 Z', fill: hat, stroke: C.INK, 'stroke-width': 1.2 }));
  L(s, '04.1', 320, 36, 320, 164);
});
const ART: { r: string; g: string; b: Bild }[] = [
  { r: 'Vollschnitt', g: 'Aussen gibt es nichts zu sehen, sie ist glatt. Innen sind viele Absätze. Also schneidest du alles auf.', b: teilGross({ name: 'Hülse', aussen: [[60, 46]], innen: [[14, 34], [20, 26], [26, 18]] }, 'voll') },
  { r: 'Halbschnitt', g: 'Du brauchst beides: aussen und innen. Weil das Teil symmetrisch ist, genügt je eine Hälfte.', b: teilGross(DREHTEILE[3], 'halb', { text: ['aussen', 'innen'] }) },
  { r: 'Teilschnitt', g: 'Innen ist nur eine kleine Stelle wichtig. Du brichst nur dort auf. Der Rest bleibt Ansicht.', b: blockTeil },
  { r: 'Gedrehter Schnitt', g: 'Du sägst quer durch, drehst die Scheibe um 90° und zeichnest sie in die Ansicht. So siehst du das Profil ohne zweite Ansicht.', b: traeger },
];

// ---------- ank4: Stellen im Bild schnittFehler() ----------
const STELLE: { b: (b: Bild) => Bild; g: string }[] = [
  { b: (b) => feld(b, [90, 160, 456, 80]), g: 'Die Welle ist schraffiert. Sie hat innen nichts zu zeigen. Wellen, Bolzen und Schrauben schneidet man längs nicht.' },
  { b: (b) => feld(b, [168, 85, 42, 67], [210, 50, 170, 90], [168, 248, 42, 67], [210, 260, 170, 90]), g: 'Deckel und Gehäuse berühren sich. Beide haben gleiche Richtung und gleichen Abstand. So sehen sie aus wie ein einziges Teil.' },
  { b: (b) => feld(b, [210, 140, 170, 20], [210, 240, 170, 20]), g: 'Die Buchse ist oben und unten verschieden schraffiert. Es ist aber ein Teil. Ein Teil hat nur eine Richtung.' },
  { b: (b) => ring(b, 314, 305, 34, 58), g: 'Hier stehen zwei Strichlinien, also verdeckte Kanten. Man schneidet ja gerade, damit man innen etwas sieht. Verdecktes lässt man weg.' },
];

// ---------- ank5: Schnittverlauf in schnittWahl() ----------
const X5 = (x: number) => 149.5 + x * 3.1, Y5 = (y: number) => 60 + (50 - y) * 3.1;
const EB: [number, number, number, number][] = [[X5(-11), Y5(13), X5(38), Y5(13)], [X5(38), Y5(37), X5(72), Y5(37)], [X5(72), Y5(25), X5(121), Y5(25)]];
/** Schnitt gross. masse: Dicke, Tiefe und Restmass. */
const schnittGross = (p: { t: number; tief: number }, rest: string): Bild => bild(210, 'Schnitt A-A mit Massen', (s) => {
  const m = 4, k = schnittPlatte(p), x = 90, y = 60, a = ansicht(k, 'V', { schnitt: { w: (u: number) => (u < 38 ? 13 : u < 72 ? 37 : 25) } });
  zeichne(s, a, x, y, m, { ds: 1.2, schraffur: schraffurMuster(s, 'sg', { abstand: 9, ds: 1.2 }) });
  const g = (q: SVGSVGElement) => q.lastElementChild!.setAttribute('font-size', '20');
  massV(s, y, y + p.t * m, 570, String(p.t), x + 110 * m); g(s);
  // Tiefe links neben der Bohrung als Hinweis, Restmass darunter gelb
  s.append(el('rect', { x: x + 47 * m, y: y + p.tief * m, width: 16 * m, height: (p.t - p.tief) * m, fill: '#ffd84d', opacity: 0.6 }));
  line(s, x + 55 * m, y + 2, x + 55 * m, y + p.tief * m - 1, { stroke: C.L, 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  zahl(s, x + 55 * m, 34, String(p.tief)); zahl(s, x + 55 * m, y + p.t * m + 32, rest);
});

// ---------- ank7: Seitenansicht gross mit Dreieck ----------
const dreieck = (p: { r: number; k: number }, n: 0 | 1 | 2, t: { a?: string; k?: string; b?: string } = {}): Bild => bild(310, 'Seitenansicht mit rechtwinkligem Dreieck', (s) => {
  const R = 120, q = R / p.r, k = p.k * q, b = Math.sqrt(R * R - k * k), cx = 260, cy = 160;
  s.append(el('path', { d: `M${cx - b},${cy - k} A${R},${R} 0 ${p.k > 0 ? 1 : 0} 0 ${cx + b},${cy - k} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }));
  s.append(el('path', { d: `M${cx - b},${cy - k} A${R},${R} 0 0 1 ${cx + b},${cy - k}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }));
  L(s, '04.1', cx - R - 16, cy, cx + R + 16, cy); L(s, '04.1', cx, cy - R - 14, cx, cy + R + 14);
  const mv = (y1: number, y2: number, x: number, txt: string, xa: number) => { massV(s, y1, y2, x, txt, xa); s.lastElementChild!.setAttribute('font-size', '20'); };
  mv(cy - k, cy + R, 440, String(p.r + p.k), cx + b);
  if (t.a) { line(s, cx - 60, cy - R, 100, cy - R); line(s, cx - b, cy - k, 100, cy - k); line(s, 110, cy - R - 30, 110, cy - R, { 'marker-end': ref(s, 'D') }); line(s, 110, cy - k + 30, 110, cy - k, { 'marker-end': ref(s, 'D') }); zahl(s, 98, (2 * cy - R - k) / 2 + 7, t.a, { 'text-anchor': 'end' }); }
  if (n >= 1) { line(s, cx, cy, cx, cy - k, { stroke: C.M, 'stroke-width': 4 }); zahl(s, cx - 10, cy - k / 2 + 7, t.k ?? 'k', { fill: C.M, 'text-anchor': 'end' }); }
  if (n >= 2) {
    line(s, cx, cy, cx + b, cy - k, { stroke: C.L, 'stroke-width': 4 }); line(s, cx, cy - k, cx + b, cy - k, { stroke: C.V, 'stroke-width': 4 });
    zahl(s, cx + 14, cy + 26, `r = ${p.r}`, { 'text-anchor': 'start', 'font-size': 19 });
    zahl(s, cx + b + 24, cy - R - 8, t.b ?? 'b : 2', { fill: C.V, 'text-anchor': 'start' });
    line(s, cx + b + 20, cy - R - 12, cx + b * 0.55, cy - k - 3, { stroke: C.V, 'stroke-width': 1.4 });
  }
});
/** Drei Frästiefen übereinander: je tiefer, desto breiter. */
const tiefer: Bild = bild(300, 'Je tiefer gefräst, desto breiter die Fläche', (s) => {
  const R = 120, cx = 320, cy = 150;
  s.append(el('circle', { cx, cy, r: R, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }));
  [100, 60, 0].forEach((k, i) => { const b = Math.sqrt(R * R - k * k); line(s, cx - b, cy - k, cx + b, cy - k, { stroke: i === 2 ? '#e0b400' : C.L, 'stroke-width': i === 2 ? 6 : 3 }); });
  L(s, '04.1', cx, cy - R - 14, cx, cy + R + 14); zahl(s, cx + R + 14, cy + 7, '⌀', { 'text-anchor': 'start' });
});

// ---------- ank8: Hülse ----------
const wandStelle = (d: number[]): [number, number, number, number] => { const M = Math.max(...d), x = 236.8 + (d[0] === M ? 12 : 26) * 3.2, w = (d[0] === M ? 14 : 26) * 3.2, y = 130.4 + (M / 2) * 3.2; return [x, y, w, ((46 - M) / 2) * 3.2]; };
/** Blick von links: Kreise nacheinander. */
const blickLinks = (d: number[], n: 1 | 2 | 3): Bild => bild(260, 'Blick von links auf die Hülse', (s) => {
  const m = 3.3, cx = 320, cy = 130, kr = (D: number, o: Record<string, string | number>) => s.append(el('circle', { cx, cy, r: (D / 2) * m, fill: 'none', stroke: C.INK, 'stroke-width': 2.6, ...o }));
  kr(64, { fill: '#eef2f7' });
  if (n === 1) kr(46, { stroke: C.GRAU, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 });
  if (n >= 2) kr(d[0], { fill: '#fff' });
  if (n === 3) kr(d[1], d[1] < d[0] ? {} : { stroke: C.GRAU, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 });
  L(s, '04.1', cx - 122, cy, cx + 122, cy); L(s, '04.1', cx, cy - 118, cx, cy + 118);
});

const STOFF: string[] = [
  'Schräge Volllinien unter 45°. Das ist die Grundschraffur. Du kannst sie für jeden Werkstoff nehmen.',
  'Die Linien laufen in zwei Richtungen und kreuzen sich. So kennzeichnet man Kunststoff.',
  'Waagrechte, unterbrochene Striche. Denk an eine ruhige Wasseroberfläche.',
  'Waagrechte, durchgezogene Linien. Nicht mit der Flüssigkeit verwechseln, dort sind die Striche unterbrochen.',
  'Kleine Kreise. Denk an Blasen in einem Getränk.',
];
const ZUSATZ = KOERPER[0], welle: Bild = teilGross({ name: 'Bolzen', aussen: [[14, 46], [46, 30]] }, 'ansicht');
/** Zu jeder Aussage von ank10: Stelle im Bild und Begründung. */
const RF: { g: string; b: Bild }[] = [
  { g: 'Dieser Winkel ist mit zwei Ansichten eindeutig. Eine dritte zeigt nichts Neues. Es zählt nur, ob das Teil eindeutig ist.', b: () => dreiAnsichten(ZUSATZ, { ids: ['V', 'D'] }) },
  { g: 'Das Zeichen ⌀ sagt schon, dass es rund ist. Die Ansicht von der Stirnseite wäre nur ein Kreis.', b: dazu(welle, (s) => { zahl(s, 540, 80, '⌀30', { 'text-anchor': 'middle' }); }) },
  { g: 'Du schaust so, wie die Pfeile zeigen. Darum siehst du im Schnitt, was hinter der Ebene liegt.', b: ring(ring(() => schnittverlauf(), 128, 282, 26, 24), 512, 218, 26, 24) },
  { g: 'Bei dünnen Blechen hat keine Schraffur Platz. Zwischen zwei schwarzen Flächen bleibt ein weisser Spalt.', b: tausche(geschwaerzt, ['?', '0,7 mm']) },
  { g: 'Schraffiert sähe die Rippe aus wie ein voller Block. Darum zeichnet man sie, aber ohne Schraffur.', b: feld(() => rippen(['richtig']), [80, 86, 70, 84]) },
  { g: 'Der weggelassene Teil zählt mit. Die Werkstatt braucht das wirkliche Mass.', b: hebe(() => unterbrochen(900, 35), '900') },
  { g: 'Die Striche sagen: Die andere Hälfte ist gleich. Sie sind ein Hinweis, darum schmal.', b: ring(ring(symmetrisch, 380, 127, 24, 20), 380, 333, 24, 20) },
  { g: 'Die Verbindung ist eine Mittellinie. Also schmale Strich-Punktlinie. Breit sind nur die Kanten der Teilansicht.', b: strich(oertlich, [168, 165, 326, 165]) },
];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  ank1: (p: { l: number; b: number[] }) => {
    const g = LAGEN[p.l], b: Bild = () => waehleAnsicht(g.k, 'D', p.b.map((i) => ansicht(i < 0 ? BLOCK : LAGEN[i].k, 'D'))), A = ABC[p.b.indexOf(p.l)], B = ABC[p.b.indexOf(-1)];
    const fn = p.b.findIndex((i) => i >= 0 && i !== p.l);
    return E([
      ['Gehe in der Reihenfolge der Fertigung vor. Erste Operation: Die Nut läuft von links nach rechts ganz durch. Es bleiben zwei Schenkel stehen.', raum(BLOCK, { D: 'D' })],
      ['Von oben siehst du die zwei Ränder der Nut. Das sind zwei Linien über die ganze Länge. Mehr gibt es noch nicht.', raumUndAnsicht(BLOCK, 'D', 'D', { gelb: true })],
      [`b) Nach der ersten Operation passt <b>Bild ${B}</b>.`, marke(b, B, true)],
      [`Zweite Operation: Den ${g.t} kürzen. Dort entsteht eine neue Kante quer zum Schenkel.`, raum(g.k, { D: 'D' })],
      [`Wo liegt das in der Draufsicht? Vorn am Teil ist unten im Bild. Also muss der gekürzte Schenkel <b>${g.ort}</b> liegen.`, raumUndAnsicht(g.k, 'D', 'D', { gelb: true })],
      [`a) Das Fertigteil zeigt <b>Bild ${A}</b>. In Bild ${ABC[fn]} liegt die Kürzung ${LAGEN[p.b[fn]].ort}. Das ist die falsche Ecke.`, marke(marke(b, A, true), ABC[fn], false)],
      ['c) Den Querschnitt siehst du nur, wenn du längs durch die Nut schaust. Das ist die <b>Seitenansicht</b>. Von vorn steht der Schenkel davor.', raumUndAnsicht(BLOCK, 'SL', 'SL', { gelb: true })],
    ]);
  },
  ank2: (p: { b: [number, number][] }) => {
    const f = p.b.findIndex((x) => x[0] === 0), gut = plattenBlock(10, 40), schlecht = plattenBlock(...p.b[f]), b: Bild = () => vierDraufsichten(p.b.map(([x, y]) => plattenBlock(x, y)), gut);
    return E([
      ['V zeigt nicht, wie weit hinten der Block steht. Aber V gibt einen Hinweis: die Volllinie zwischen Block und Platte.', strich(b, [281, 92, 359, 92])],
      ['Diese Linie siehst du, wenn der Block <b>weiter hinten</b> steht. Dann ragt die Platte vorn vor, und ihre Oberkante ist sichtbar.', raumUndAnsicht(gut, 'V')],
      ['Steht der Block vorn <b>bündig</b> mit der Platte, sind beide Flächen eine einzige Fläche. Dazwischen gibt es keine Kante.', raumUndAnsicht(schlecht, 'V')],
      [`a) Suche also die Draufsicht, in der der Block ganz unten anstösst, denn unten ist vorn. Das ist <b>Bild ${ABC[f]}</b>. Sie passt nicht.`, marke(b, ABC[f], false, 0, 32)],
      ['b) Wäre Bild ' + ABC[f] + ' richtig, dann gälte: <b>Unter dem Block fehlt die Volllinie.</b> Dort käme nur eine Strichlinie für die Kante hinten.', vergleich(gut, schlecht, 'V', ['V wie gezeichnet', `V zu Bild ${ABC[f]}`])],
      ['Die Breite und die Höhe ändern sich nicht. Darum sind das keine Unterschiede in V. Merke: Hier braucht es die Draufsicht, V allein ist nicht eindeutig.', b],
    ]);
  },
  ank3: (p: { i: number[] }) => E([
    ['So ist innen fast nichts klar: Alles liegt als Strichlinie übereinander. Frage bei jedem Teil: Muss ich innen, aussen oder beides sehen?', teilGross(DREHTEILE[0], 'ansicht', { verdeckt: true })],
    ...p.i.map((x, n): [string, Bild] => [`${'abc'[n]}) ${ART[x].g} Antwort: <b>${ART[x].r}</b>.`, ART[x].b]),
    ['Kontrolle: Ein Halbschnitt geht nur bei symmetrischen Teilen. Sonst wüsstest du nicht, wie die andere Hälfte aussieht.', teilGross(DREHTEILE[3], 'halb', { gelbHaelfte: 'unten' })],
  ]),
  ank4: (p: { nr: number[] }) => {
    const b: Bild = () => schnittFehler(p.nr), a = fragen('ank4', p);
    return E([
      ['Ordne zuerst die Teile: in der Mitte die Welle, darum herum die Buchse, aussen das Gehäuse. Links sitzt der Deckel.', hebe(b, 'Gehäuse')],
      ...[1, 2, 3, 4].map((q, i): [string, Bild] => { const y = p.nr.indexOf(q), t = richtig(a[i]); return [`Stelle ${q}: ${STELLE[y].g} Antwort: <b>«${t}»</b>`, nr(STELLE[y].b(b), q)]; }),
      ['So ist es richtig: Welle weiss, Buchse überall gleich, Deckel in Gegenrichtung zum Gehäuse, keine Strichlinien. Jetzt trennt dein Auge die Teile sofort.', () => schnittFehler(null)],
    ]);
  },
  ank5: (p: { t: number; tief: number; b: SchnittBild[] }) => {
    const b: Bild = () => schnittWahl(p, p.b), A = ABC[p.b.indexOf('richtig')], B = (x: SchnittBild) => ABC[p.b.indexOf(x)], ko: [number, number] = [0, 28];
    return E([
      [gegGes(`Platte ${l(`${p.t} mm`)} dick, mittlere Bohrung ${l(`${p.tief} mm`)} tief`, 'richtiger Schnitt, Anzahl Ebenen, Werkstoff unter der mittleren Bohrung'), b],
      ['Folge der Schnittlinie von links. Sie geht gerade durch die erste Bohrung.', strich(b, EB[0])],
      ['Dann springt sie nach hinten zur mittleren Bohrung und wieder ein Stück nach vorn zur dritten.', strich(b, EB[0], [X5(38), Y5(13), X5(38), Y5(37)], EB[1], [X5(72), Y5(37), X5(72), Y5(25)], EB[2])],
      [`a) Alle drei Bohrungen sind also getroffen. Die mittlere hat einen Grund. Und am Sprung gibt es keine Kante. Das zeigt nur <b>Bild ${A}</b>.`, marke(b, A, true, ...ko)],
      [`Bild ${B('linien')} täuscht: Dort sind Linien an den Umlenkstellen. Der Sprung ist aber nur gedacht. In Bild ${B('durch')} fehlt der Grund, in Bild ${B('gerade')} fehlen zwei Bohrungen.`, marke(marke(marke(b, B('linien'), false, ...ko), B('durch'), false, ...ko), B('gerade'), false, ...ko)],
      ['b) Zähle nur die langen Stücke, nicht die Sprünge. Jede Bohrung hat ihre eigene Ebene: <b>3</b> parallele Ebenen.', mitZeilen(strich(b, ...EB), ['3 Bohrungen, 3 Ebenen'], { resultat: true })],
      ['c) Die Bohrung beginnt oben. Was unten übrig bleibt, ist Dicke minus Tiefe.', schnittGross(p, '?')],
      [`c) ${eq(`${p.t} mm − ${p.tief} mm = <b>${p.t - p.tief} mm</b>`)}. Kontrolle: ${eq(`${p.tief} mm + ${p.t - p.tief} mm = ${p.t} mm`)}. Das ist die ganze Dicke.`, mitZeilen(schnittGross(p, String(p.t - p.tief)), [`${p.t} mm − ${p.tief} mm = ${p.t - p.tief} mm`], { resultat: true })],
    ]);
  },
  ank6: (p: { nr: number[] }) => {
    const b: Bild = () => zweipunkt(p.nr as [number, number]), a = fragen('ank6', p);
    const T: [string, Bild][] = [
      ['Die Kolbenstange fährt aus und ein. Voll gezeichnet ist sie eingefahren. Die schmale Linie zeigt, wo sie ausgefahren steht:', feld(b, [394, 62, 154, 56])],
      ['Das Blech war vor dem Biegen flach. Voll gezeichnet ist das fertige Teil. Die schmale Linie zeigt, wie lang das flache Blech war:', feld(b, [318, 318, 128, 30])],
    ];
    return E([
      ['Zähle die Punkte zwischen den Strichen: Es sind zwei. Die Strich-Zweipunktlinie zeigt etwas, das am fertigen Teil an dieser Stelle <b>nicht da</b> ist.', linien(['05.1', '04.1', '02.1'], '05.1')],
      ...[1, 2].map((q, i): [string, Bild] => { const x = p.nr.indexOf(q); return [`${'ab'[i]}) ${T[x][0]} <b>«${richtig(a[i])}»</b>.`, nr(T[x][1], q)]; }),
      ['Kein angrenzendes Teil: Beide Linien gehören zum gezeichneten Teil selbst. Ein angrenzendes Teil wäre ein anderes, zum Beispiel die Maschine dahinter.', nr(b, 1, 2)],
      ['c) Eine <b>Mittellinie einer Bohrung</b> hat nur <b>einen</b> Punkt. Dafür nimmst du die schmale Strich-Punktlinie. Die anderen drei Fälle passen zur Zweipunktlinie.', linien(['04.1', '05.1'], '04.1')],
    ]);
  },
  ank7: (p: { r: number; k: number }) => {
    const h = p.r + p.k, a = p.r - p.k, hb = fmt(Math.sqrt(p.r ** 2 - p.k ** 2), 0), br = fmt(2 * Math.sqrt(p.r ** 2 - p.k ** 2), 0), b: Bild = () => angefraest(p);
    return E([
      [gegGes(`Welle ${l(`⌀${2 * p.r}`)}, Rest bis zur Fläche ${l(`${h} mm`)}`, 'Frästiefe und Breite der ebenen Fläche'), b],
      ['Die Breite der Fläche siehst du in V nicht. Du siehst sie in der Seitenansicht: Dort ist die Fläche eine Linie quer über den Kreis.', ring(b, 470, 100 - (p.k * 60) / p.r, 66, 16)],
      [`a) Vom ganzen Durchmesser bleibt nur ein Teil. Der Rest ist weggefräst. ${eq(`${2 * p.r} mm − ${h} mm = <b>${a} mm</b>`)}`, mitZeilen(dreieck(p, 0, { a: String(a) }), [`${2 * p.r} mm − ${h} mm = ${a} mm`], { resultat: true })],
      [`b) Zuerst der Abstand von der Mitte bis zur Fläche. Die ${h} mm gehen über die Mitte hinaus. Der Radius muss weg. ${eq(`k = ${h} mm − ${p.r} mm = ${p.k} mm`)}`, mitZeilen(dreieck(p, 1, { k: `k = ${p.k}` }), [`k = ${h} mm − ${p.r} mm = ${p.k} mm`])],
      ['b) Ziehe den Radius von der Mitte zum Ende der Fläche. Es entsteht ein <b>rechtwinkliges Dreieck</b>: r ist die lange Seite, k und die halbe Breite sind die kurzen.', dreieck(p, 2, { k: `k = ${p.k}` })],
      [`b) Pythagoras gibt die halbe Breite. ${eq(`√(${p.r}² − ${p.k}²) = √${p.r ** 2 - p.k ** 2} = ${hb} mm`)}`, mitZeilen(dreieck(p, 2, { k: `k = ${p.k}`, b: `b : 2 = ${hb}` }), [`√(${p.r}² − ${p.k}²) = √${p.r ** 2 - p.k ** 2} = ${hb} mm`])],
      [`b) Die Fläche liegt symmetrisch zur Mitte. Also mal zwei. ${eq(`b = 2 · ${hb} mm = <b>${br} mm</b>`)}`, mitZeilen(() => angefraest(p, br), [`b = 2 · ${hb} mm = ${br} mm`], { resultat: true })],
      [`Kontrolle: ${eq(`${p.k}² + ${hb}² = ${p.k ** 2 + Number(hb) ** 2} = ${p.r}²`)}. Und ${br} mm ist kleiner als ⌀${2 * p.r}. Breiter als die Welle ginge nicht.`, mitZeilen(() => angefraest(p, br), [`${p.k}² + ${hb}² = ${p.k ** 2 + Number(hb) ** 2} = ${p.r}²`])],
      ['c) Je tiefer du fräst, desto breiter wird die Fläche. In der Mitte ist der Kreis am breitesten. Sie <b>wird grösser, bis zum Durchmesser</b>.', tiefer],
    ]);
  },
  ank8: (p: { d: number[] }) => {
    const b: Bild = () => huelseBild(p.d[0], p.d[1]), k = p.d[1] < p.d[0], n = k ? 3 : 2, M = Math.max(...p.d), w = (46 - M) / 2, W = wandStelle(p.d);
    const mitWand = (t: string): Bild => dazu(feld(b, W), (s) => { line(s, 470, 226, W[0] + W[2] - 8, W[1] + W[3] - 5, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'L') }); zahl(s, 478, 232, t, { 'text-anchor': 'start' }); });
    return E([
      [gegGes(`Bund ${l('⌀64')}, Hülse ${l('⌀46')}, Bohrung links ${l(`⌀${p.d[0]}`)}, rechts ${l(`⌀${p.d[1]}`)}`, 'Anzahl sichtbare Kreise von links, dünnste Wand'), b],
      ['a) Schau von links auf das Teil. Aussen steht der Bund ⌀64 vor dir. Die Hülse ⌀46 liegt dahinter. Du siehst sie nicht.', blickLinks(p.d, 1)],
      [`a) In der Mitte siehst du die Bohrung ⌀${p.d[0]}. Ihr Rand ist vorn, also sichtbar.`, blickLinks(p.d, 2)],
      [k ? `a) Schau durch die Bohrung. Hinten ist sie enger: ⌀${p.d[1]}. Diesen Absatz siehst du. Sichtbar sind also <b>3</b> Kreise.` : `a) Hinten ist die Bohrung weiter: ⌀${p.d[1]}. Der vordere Rand verdeckt sie. Sichtbar sind also nur <b>2</b> Kreise.`, mitZeilen(blickLinks(p.d, 3), [`${n} sichtbare Kreise`], { resultat: true })],
      [`b) Die Wand ist dort am dünnsten, wo die Bohrung am grössten ist: bei ⌀${M}.`, mitWand('Wand = ?')],
      [`b) 46 minus ${M} ist die Wand auf beiden Seiten zusammen. Darum durch zwei. ${eq(`(46 mm − ${M} mm) : 2 = <b>${w} mm</b>`)}`, mitZeilen(mitWand(`${w} mm`), [`(46 mm − ${M} mm) : 2 = ${w} mm`], { resultat: true })],
      [`Kontrolle quer durch das Teil: Wand, Bohrung, Wand. ${eq(`${w} + ${M} + ${w} = 46 mm`)}. Das ist der Aussendurchmesser der Hülse.`, mitZeilen(mitWand(`${w} mm`), [`${w} + ${M} + ${w} = 46 mm`])],
      ['c) Oben fehlen die Strichlinien, denn <b>die untere Hälfte zeigt die Bohrung schon</b>. Das Teil ist rundum gleich. Zweimal zeigen wäre überflüssig.', feld(b, [228, 24, 184, 106])],
    ]);
  },
  ank9: (p: { i: number[] }) => {
    const b: Bild = () => stoffe(p.i), F = (n: number): Bild => nr(feld(b, [26 + n * 200, 62, 188, 128]), n + 1);
    return E([
      ['Achte auf drei Merkmale: Laufen die Linien schräg oder waagrecht? Sind sie durchgezogen oder unterbrochen? Gibt es Kreuze oder Kreise?', b],
      ...p.i.map((x, n): [string, Bild] => [`${'abc'[n]}) ${STOFF[x]} Schnittfläche ${n + 1}: <b>${STOFFE[x]}</b>.`, F(n)]),
      ['Der genaue Werkstoff steht nie in der Schraffur. Er steht im Schriftfeld oder in der Stückliste. Darum genügt meistens die Grundschraffur.', zweiStoffe],
    ]);
  },
  ank10: (p: { i: number[] }) => {
    const a = fragen('ank10', p);
    return E([
      ['Lies jede Aussage Wort für Wort. Achte auf Wörter wie «jedes», «mindestens», «breit» und «schmal». Dann prüfe sie an einem Teil, das du kennst.', linien(['01.2', '01.1', '04.1'])],
      ...p.i.map((x, n): [string, Bild] => [`${'abc'[n]}) <b>${richtig(a[n]) === 'richtig' ? 'Richtig' : 'Falsch'}</b>: «${a[n].k.slice(3)}» ${RF[x].g}`, RF[x].b]),
    ]);
  },
};
