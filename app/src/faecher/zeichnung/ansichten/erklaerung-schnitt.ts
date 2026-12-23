// Bild-Erklärung, Karten «Schnitte» und «Schraffuren» (av26–av36). Bilder: bilder-schnitt.ts, drehteil.ts, Zusätze hier.
import { C, blatt, el, line, ref } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, tausche, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { bild, bogen, feld, nr, ring, strich, wort, zahl } from '../bemassung/erklaerung-bilder';
import { linie } from '../grundlagen/bilder';
import { AUFGABEN } from './aufgaben';
import {
  PLATTE_AA, baugruppe, flansch, geschwaerzt, halbschnitte, profilschnitte, randzone, rippen, schnittArten, schnittverlauf, vollschnitt, type RippeArt, type SchraffurArt,
} from './bilder-schnitt';
import { DREHTEILE, WELLE_SACKLOCH, type DFehler } from './drehteil';
import { ABC, fehlerOrt, linien, marke, teilGross } from './erklaerung-bilder';
import { iso, isometrie, isoRahmen, schraffurMuster } from './koerper';

const L = (s: SVGSVGElement, id: Parameters<typeof linie>[1], x1: number, y1: number, x2: number, y2: number) => linie(s, id, x1, y1, x2, y2, { ds: 1.2, punktMin: 2.6 });
const GELBFLAECHE = { fill: '#ffd84d', opacity: 0.55, stroke: '#b98f00', 'stroke-width': 2 };
const poly = (s: SVGSVGElement, p: number[][], o: Record<string, string | number>) => s.append(el('path', { d: 'M' + p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z', ...o }));

/** Platte im Raum mit den gedachten Schnittebenen (n = 1: nur die erste, 2: beide mit Umlenkung). */
export const ebenenRaum = (n: 1 | 2): Bild => () => {
  const m = 2.6, r = isoRahmen(PLATTE_AA, m), s = blatt(r.y1 - r.y0 + 90, 'Platte mit gedachten Schnittebenen'), ox = 320 - (r.x0 + r.x1) / 2, oy = 45 - r.y0;
  isometrie(s, PLATTE_AA, ox, oy, m);
  const P = (x: number, y: number, z: number) => { const [a, b] = iso(x, y, z); return [ox + a * m, oy + b * m]; };
  const e = (x1: number, y1: number, x2: number, y2: number) => poly(s, [P(x1, y1, 20), P(x2, y2, 20), P(x2, y2, 34), P(x1, y1, 34)], GELBFLAECHE);
  if (n === 2) { e(50, 35, 108, 35); e(50, 15, 50, 35); }
  e(-8, 15, 50, 15);
  // Spur der Ebene auf der Vorder- und Oberseite
  const spur = (a: number[], b: number[]) => line(s, a[0], a[1], b[0], b[1], { stroke: '#b98f00', 'stroke-width': 3 });
  spur(P(0, 15, 20), P(50, 15, 20)); if (n === 2) { spur(P(50, 15, 20), P(50, 35, 20)); spur(P(50, 35, 20), P(100, 35, 20)); }
  return s;
};

/** Winkel mit Rippe im Raum, Blick von vorn rechts. ebene: gedachte Schnittebene durch die Rippenmitte. */
const rippeRaum = (ebene: boolean): Bild => bild(360, 'Winkel mit Rippe im Raum', (s) => {
  const m = 2.5, c = Math.cos(Math.PI / 6), P = (x: number, y: number, z: number) => [170 + (x + y) * c * m, 242 + ((x - y) * 0.5 - z) * m];
  const f = (p: number[][], fill: string) => poly(s, p, { fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  f([P(12, 0, 12), P(12, 40, 12), P(12, 40, 70), P(12, 0, 70)], '#8eb2d9'); f([P(0, 0, 70), P(12, 0, 70), P(12, 40, 70), P(0, 40, 70)], '#e4edf7');
  f([P(12, 0, 12), P(80, 0, 12), P(80, 40, 12), P(12, 40, 12)], '#e4edf7'); f([P(80, 0, 0), P(80, 40, 0), P(80, 40, 12), P(80, 0, 12)], '#8eb2d9');
  f([P(0, 0, 0), P(80, 0, 0), P(80, 0, 12), P(12, 0, 12), P(12, 0, 70), P(0, 0, 70)], '#b7d0ea');
  f([P(12, 16, 58), P(60, 16, 12), P(60, 24, 12), P(12, 24, 58)], '#ffe98a'); f([P(12, 16, 12), P(60, 16, 12), P(12, 16, 58)], '#ffd84d');
  if (ebene) poly(s, [P(-8, 20, -6), P(92, 20, -6), P(92, 20, 80), P(-8, 20, 80)], { fill: '#d0342c', opacity: 0.18, stroke: '#d0342c', 'stroke-width': 1.5 });
});

/** Gehäuse und Buchse gross, je Teil eine Farbe. */
const bauFarbe: Bild = bild(300, 'Gehäuse und Buchse in zwei Farben', (s) => {
  const m = 2.5, X = (x: number) => 190 + x * m, Y = (y: number) => 150 - y * m;
  for (const h of [1, -1]) {
    poly(s, [[X(0), Y(h * 25)], [X(60), Y(h * 25)], [X(60), Y(h * 50)], [X(0), Y(h * 50)]], { fill: '#b7d0ea', stroke: C.INK, 'stroke-width': 2.4 });
    poly(s, [[X(-8), Y(h * 18)], [X(60), Y(h * 18)], [X(60), Y(h * 25)], [X(0), Y(h * 25)], [X(0), Y(h * 35)], [X(-8), Y(h * 35)]], { fill: '#ffd84d', stroke: C.INK, 'stroke-width': 2.4 });
  }
  L(s, '04.1', X(-14), 150, X(66), 150);
  zahl(s, 370, Y(38), 'Gehäuse', { 'text-anchor': 'start', fill: C.INK }); zahl(s, 370, Y(18), 'Buchse', { 'text-anchor': 'start', fill: C.INK });
});
/** Schraffur unter 45° mit Winkelangabe. */
const winkel45: Bild = bild(230, 'Schraffur unter 45 Grad', (s) => {
  const h = schraffurMuster(s, 'w45', { abstand: 12, ds: 1.2 });
  s.append(el('rect', { x: 150, y: 40, width: 260, height: 120, fill: h, stroke: C.INK, 'stroke-width': 2.4 }));
  L(s, '04.1', 134, 100, 426, 100);
  line(s, 410, 160, 560, 160, { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); line(s, 410, 160, 516, 54, { stroke: C.L, 'stroke-width': 2.5 });
  bogen(s, 410, 160, 70, 0, 45, { stroke: C.L, 'stroke-width': 2 }); zahl(s, 512, 138, '45°');
  wort(s, 280, 196, 'Hauptumriss', { 'text-anchor': 'middle' });
});
/** Zwei Werkstoffe, gleiche Grundschraffur. */
export const zweiStoffe: Bild = bild(170, 'Zwei Werkstoffe mit gleicher Grundschraffur', (s) => ['Stahl', 'Aluminium'].forEach((t, i) => {
  s.append(el('rect', { x: 60 + i * 280, y: 50, width: 240, height: 100, fill: schraffurMuster(s, 'z' + i, { abstand: 11, ds: 1.2 }), stroke: C.INK, 'stroke-width': 2.4 }));
  zahl(s, 180 + i * 280, 36, t, { fill: C.INK });
}));

// ---------- Schnittlinie in schnittverlauf() ----------
const X = (u: number) => 160 + u * 3.2, Y = (v: number) => 154 + (50 - v) * 3.2;
const E1: [number, number, number, number] = [X(-10), Y(15), X(50), Y(15)], E2: [number, number, number, number] = [X(50), Y(35), X(110), Y(35)];
const FL = { stroke: C.L, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' };
/** Fluchtlinien von den Bohrungen in D hinauf in den Schnitt. */
const hoch = (b: Bild): Bild => dazu(b, (s) => { for (const [u, v] of [[19, 15], [31, 15], [59, 35], [85, 35]]) line(s, X(u), Y(v), X(u), 116, FL); });

const PRUEF: Record<DFehler, { zeigt: string; soll: string }> = {
  verdeckt: { zeigt: 'In der oberen Hälfte sind Strichlinien. Die Bohrung siehst du aber schon unten im Schnitt. Im Halbschnitt lässt man verdeckte Kanten weg.', soll: '' },
  umlaufFehlt: { zeigt: 'Hier wechselt der Durchmesser der Bohrung. Die Kante läuft rundum. Hinter der Schnittebene siehst du sie als breite Linie bis zur Mitte. Sie fehlt.', soll: 'Richtig: Am Absatz der Bohrung geht eine breite Volllinie durch, denn die hintere Hälfte der Kante ist sichtbar.' },
  stirnFehlt: { zeigt: 'Am Ende der Bohrung ist der Umriss offen. Hinter der Schnittebene siehst du aber den Rand der Bohrung. Die Stirnkante muss durchgehen.', soll: 'Richtig: Die Stirnkante geht als breite Volllinie auch über die Bohrung.' },
  bohrungSchraffiert: { zeigt: 'Die Schraffur läuft durch die Bohrung. Dort ist aber Luft. Schraffiert wird nur, wo die Säge Material trifft.', soll: 'Richtig: Die Bohrung bleibt weiss. Nur das Material ist schraffiert.' },
  richtung: { zeigt: 'Oben und unten laufen die Striche in verschiedene Richtungen. Es ist aber ein einziges Teil. Ein Teil hat überall die gleiche Schraffur.', soll: 'Richtig: Oben und unten gleiche Richtung und gleicher Abstand.' },
};
const FRAGE: [DFehler, string][] = [
  ['bohrungSchraffiert', 'Die Bohrung bleibt weiss'], ['richtung', 'oben und unten gleiche Schraffur'], ['umlaufFehlt', 'Kante am Absatz der Bohrung ist da'], ['stirnFehlt', 'Stirnkanten gehen durch'],
];

/** Aussagen in der Reihenfolge der Aufgabe av36. */
const SR: { g: string; f: string; b: (n: number[]) => Bild }[] = [
  { g: 'Schraffur: Sie ist keine Kante, nur eine Kennzeichnung. Darum schmale Volllinie.', f: 'Breit sind nur sichtbare Kanten. Die Schraffur ist eine <b>schmale</b> Volllinie.', b: () => linien(['01.1', '01.2'], '01.1') },
  { g: 'Grosse Flächen: Der Rand genügt. So bleibt Platz, und du siehst trotzdem, dass geschnitten ist.', f: 'Bei grossen Flächen genügt die <b>Randzone</b>. So wie im Bild links.', b: (n) => nr(() => randzone(n.map(String) as [string, string]), n[0]) },
  { g: 'Beschriftung: Rund um die Schrift ist die Schraffur weg. Sonst könntest du sie schlecht lesen.', f: 'Rund um die Schrift wird die Schraffur <b>unterbrochen</b>. So wie im Bild rechts.', b: (n) => ring(() => randzone(n.map(String) as [string, string]), 505, 145, 48, 26) },
  { g: 'Gleiches Teil: Oben und unten ist es dasselbe Teil. Darum gleiche Richtung und gleicher Abstand.', f: 'Alle Schnittflächen vom gleichen Teil haben <b>gleiche Richtung und gleichen Abstand</b>.', b: () => teilGross(DREHTEILE[0], 'voll', { ringe: fehlerOrt(DREHTEILE[0], 'richtung') }) },
  { g: 'Werkstoff: Die Grundschraffur sagt nur «hier ist geschnitten». Der Werkstoff steht im Schriftfeld oder in der Stückliste.', f: 'Die <b>Grundschraffur gilt für jeden Werkstoff</b>. Sie sagt nur «hier ist geschnitten».', b: () => zweiStoffe },
  { g: 'Schmale Flächen: Bei dünnen Blechen hat keine Schraffur Platz. Darum darf man sie schwärzen.', f: 'Weiss sähe aus wie nicht geschnitten. Schmale Schnittflächen darf man <b>schwärzen</b>.', b: () => tausche(geschwaerzt, ['?', '0,7 mm']) },
];

export const SCHNITT: SchrittMap = {
  av26: (p: { ord: number[]; t: number }) => {
    const n = (a: number) => p.ord.indexOf(a) + 1, b: Bild = () => schnittArten(p.ord, p.t), t = DREHTEILE[p.t];
    return E([
      ['Schraffiert ist, wo die gedachte Säge Material trifft. Frage bei jedem Bild: Wie viel vom Teil ist aufgeschnitten?', b],
      ['Oben und unten schraffiert: Das <b>ganze</b> Teil ist aufgeschnitten. Die vordere Hälfte ist weg. Das ist der Vollschnitt.', teilGross(t, 'voll')],
      [`a) Vollschnitt: <b>Bild ${n(0)}</b>. Daneben steht die Seitenansicht mit der Schnittlinie A-A.`, nr(b, n(0))],
      ['Nur eine Hälfte schraffiert: Ein <b>Viertel</b> vom Teil ist herausgeschnitten. Oben siehst du aussen, unten innen. Die Grenze ist die Mittellinie.', teilGross(t, 'halb', { gelbHaelfte: 'unten' })],
      [`b) Halbschnitt: <b>Bild ${n(1)}</b>.`, nr(b, n(1))],
      ['Nur eine Stelle schraffiert: Hier ist nur ein Stück <b>ausgebrochen</b>. Die Grenze ist eine schmale Freihandlinie, nicht die Mittellinie.', teilGross(WELLE_SACKLOCH, 'teil', { bis: 30, ringe: [[30, 0, 40]] })],
      [`c) Teilschnitt: <b>Bild ${n(2)}</b>. Der Rest der Welle bleibt ganz, denn Wellen schneidet man längs nicht.`, nr(b, n(2))],
    ]);
  },
  av27: (p: { t: number; f: (DFehler | null)[] }) => {
    const t = DREHTEILE[p.t], a = ABC[p.f.indexOf(null)], b: Bild = () => halbschnitte(t, p.f);
    return E([
      ['Ein Halbschnitt hat zwei Hälften mit eigenen Regeln. Prüfe sie einzeln. Die Grenze ist immer die Mittellinie.', b],
      ['Obere Hälfte = Ansicht. Du siehst nur aussen: Umriss und Absätze. Keine Strichlinien, keine Schraffur.', teilGross(t, 'halb', { gelbHaelfte: 'oben' })],
      ['Untere Hälfte = Schnitt. Material ist schraffiert, die Bohrung bleibt weiss. Alle Kanten hinter der Schnittebene sind gezeichnet.', teilGross(t, 'halb', { gelbHaelfte: 'unten' })],
      ...p.f.flatMap((f, i): [string, Bild][] => (f ? [[`Bild ${ABC[i]} ist falsch. ${PRUEF[f].zeigt}`, teilGross(t, 'halb', { fehler: f, ringe: fehlerOrt(t, f) })]] : [])),
      [`a) Richtig ist <b>Bild ${a}</b>: oben nur Ansicht, unten vollständiger Schnitt.`, marke(b, a, true)],
      ['b) Bei waagrechter Mittellinie liegt der Schnitt bevorzugt <b>unterhalb der Mittellinie</b>. Bei senkrechter Mittellinie liegt er rechts.', teilGross(t, 'halb', { text: ['Ansicht', 'Schnitt'] })],
    ]);
  },
  av28: (p: { t: number; f: DFehler }) => {
    const t = DREHTEILE[p.t], a = AUFGABEN.find((q) => q.id === 'av28')!.asks(p)[0] as ChoiceAsk, andere = FRAGE.filter(([f]) => f !== p.f).map(([, x]) => x);
    return E([
      ['Die Schnittlinie A-A geht senkrecht durch die Mitte. Die vordere Hälfte ist weg. Du schaust auf die Schnittfläche.', () => vollschnitt(t, p.f)],
      ['Prüfe vier Punkte: Ist nur Material schraffiert? Gleiche Schraffur oben und unten? Ist die Kante am Bohrungsabsatz da? Gehen die Stirnkanten durch?', teilGross(t, 'voll', { fehler: p.f })],
      [`Hier stimmt etwas nicht. ${PRUEF[p.f].zeigt}`, teilGross(t, 'voll', { fehler: p.f, ringe: p.f === 'umlaufFehlt' || p.f === 'stirnFehlt' ? fehlerOrt(t, p.f).map(([x]): [number, number, number] => [x, 0, 44]) : fehlerOrt(t, p.f) })],
      [`Der Fehler heisst: <b>${a.opts[a.a]}</b>. ${PRUEF[p.f].soll}`, teilGross(t, 'voll', { ringe: p.f === 'umlaufFehlt' || p.f === 'stirnFehlt' ? fehlerOrt(t, p.f).map(([x]): [number, number, number] => [x, 0, 44]) : fehlerOrt(t, p.f) })],
      [`Die anderen drei Punkte stimmen: ${andere.join(', ')}. So sieht der ganze Schnitt richtig aus.`, () => vollschnitt(t, null)],
    ]);
  },
  av29: () => {
    const b: Bild = () => schnittverlauf({ frage: true }), l: Bild = () => schnittverlauf();
    return E([
      ['Die Bohrungen liegen in der Draufsicht nicht auf einer Linie. Eine gerade Schnittebene trifft nur eine davon.', ring(ring(b, X(25), Y(15), 34), X(72), Y(35), 54)],
      ['Die erste Ebene geht durch die linke Bohrung. Folge der Schnittlinie von links.', strich(b, E1)],
      ['In der Mitte springt die Linie nach hinten. Die zweite Ebene geht durch die rechte Bohrung mit der Senkung.', strich(b, E1, [X(50), Y(15), X(50), Y(35)], E2)],
      ['a) Beide Ebenen laufen gleich, nur versetzt. Der Schnitt geht also <b>durch zwei parallele Ebenen</b>. Schneiden würden sie sich nur, wenn sie schräg zueinander stünden.', ebenenRaum(2)],
      ['b) An den Umlenkstellen stehen <b>kurze breite Volllinien</b>. Sie zeigen genau, wo die Linie abbiegt.', ring(ring(b, X(50), Y(15), 28), X(50), Y(35), 28)],
      ['Ziehe die Bohrungen nach oben in den Schnitt. Dort sind beide sichtbar. Beim Sprung gibt es keine Kante, denn die Ebenen sind nur gedacht.', hoch(b)],
      ['c) Über dem Schnitt stehen die Buchstaben der Schnittlinie: <b>A-A</b>. Zwei gleiche Buchstaben mit Bindestrich. Ein einzelnes A wäre eine Ansicht.', hebe(l, 'A-A', 'A')],
    ]);
  },
  av30: (p: { ord: number[] }) => {
    const A: RippeArt[] = ['richtig', 'schraffiert', 'ohne'], b: Bild = () => rippen(p.ord.map((i) => A[i])), B = (i: number) => ABC[p.ord.indexOf(i)], F = (i: number): Bild => feld(b, [52 + p.ord.indexOf(i) * 200, 76, 140, 122]);
    return E([
      ['Die Rippe (gelb) ist eine dünne Wand. Sie stützt den Winkel. Sie ist viel schmaler als das Teil.', rippeRaum(false)],
      ['Die Schnittebene geht der Länge nach mitten durch die Rippe. Streng genommen trifft die Säge also auch die Rippe.', rippeRaum(true)],
      [`Bild ${B(1)}: Hier ist die Rippe mitschraffiert. Das Teil sieht aus wie ein voller, dicker Keil. Das täuscht.`, F(1)],
      [`Bild ${B(2)}: Hier fehlt die Rippe. Sie ist aber da, also muss man sie sehen.`, F(2)],
      [`a) Richtig ist <b>Bild ${B(0)}</b>: Die Rippe ist gezeichnet, aber nicht schraffiert.`, marke(F(0), B(0), true, 26)],
      ['b) Der Grund: <b>Sie soll sich vom Grundkörper abheben.</b> Sie liegt nicht hinter der Schnittebene. Man zeichnet sie nur so, als wäre sie nicht geschnitten.', rippeRaum(true)],
    ]);
  },
  av31: (p: { nr: number[] }) => {
    const [g, h] = p.nr, b: Bild = () => profilschnitte(p.nr.map(String) as [string, string]);
    return E([
      ['Stell dir vor, du sägst quer durch und drehst die dünne Scheibe um 90° zu dir. So siehst du das Profil. Die Frage ist nur: Wo zeichnest du die Scheibe hin?', b],
      [`a) Bei ${g} liegt die Scheibe <b>in</b> der Ansicht vom Hebel. Das ist ein <b>in die Ansicht gedrehter Schnitt</b>.`, nr(ring(b, 304, 100, 28), g)],
      [`b) Bei ${h} liegt die Scheibe <b>neben</b> der Ansicht. Eine schmale Strich-Punktlinie verbindet sie mit der Stelle. Das ist ein <b>herausgezogener Schnitt</b>.`, nr(strich(ring(b, 270, 400, 52), [270, 292, 270, 362]), h)],
      ['Ein Teilschnitt wäre falsch. Dort bricht man ein Stück vom Teil auf, begrenzt durch eine Freihandlinie.', teilGross(WELLE_SACKLOCH, 'teil', { bis: 30, ringe: [[30, 0, 40]] })],
      ['c) Der gedrehte Schnitt liegt auf den Kanten vom Hebel. Damit er nicht stört, ist sein Umriss eine <b>schmale Volllinie</b>. Beim herausgezogenen Schnitt ist der Umriss breit.', linien(['01.1', '01.2', '02.1', '04.1'], '01.1')],
    ]);
  },
  av32: () => {
    const b: Bild = flansch, r = 60.8, q = r * Math.SQRT1_2;
    const dreh: Bild = dazu(b, (s) => {
      for (const y of [170 - r, 170 + r]) s.append(el('circle', { cx: 170, cy: y, r: 8, fill: '#ffe98a', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
      for (const h of [-1, 1]) s.append(el('path', { d: `M${170 + q},${170 + h * q} A${r},${r} 0 0 ${h < 0 ? 0 : 1} ${170 + 10},${170 + h * (r - 0.8)}`, fill: 'none', stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') }));
    });
    const flucht: Bild = dazu(dreh, (s) => { for (const y of [170 - r, 170 + r]) line(s, 182, y, 412, y, FL); });
    return E([
      ['Folge der Schnittlinie A-A von oben nach unten. Sie geht genau zwischen den Bohrungen durch.', strich(b, [170, 66, 170, 274])],
      ['Genau geschnitten wäre im Schnitt keine Bohrung zu sehen. Das wäre schlecht: Du sähest nicht, dass sie durchgehen.', ring(ring(b, 170 + q, 170 - q, 20), 170 + q, 170 + q, 20)],
      ['Die Bohrungen liegen gleichmässig auf dem Lochkreis. Darum drehst du je eine in Gedanken bis auf die Schnittlinie. Der Abstand zur Mitte bleibt gleich.', dreh],
      ['a) Von dort ziehst du sie waagrecht in den Schnitt. <b>Die Bohrungen sind in die Schnittebene gedreht.</b> Eine geknickte Schnittlinie wäre etwas anderes, die siehst du hier nicht.', flucht],
      ['b) <b>Nein, keine zusätzliche Kennzeichnung.</b> Bei gleichmässig verteilten Bohrungen kennt jeder diese Regel. Es braucht keinen gebogenen Pfeil.', ring(ring(b, 430, 170 - r, 26), 430, 170 + r, 26)],
      ['c) Die Pfeile zeigen <b>die Blickrichtung auf den Schnitt</b>. Hier schaust du nach rechts, also von links. Darum steht der Schnitt nach Methode 1 rechts.', ring(ring(b, 145, 68, 27, 14), 145, 272, 27, 14)],
    ]);
  },
  av33: () => {
    const b: Bild = () => schnittverlauf();
    return E([
      ['Alle drei Begriffe gehören zum gleichen Vorgang: Du denkst dir eine Säge. Du zeichnest, wo sie läuft. Du zeigst, was sie trifft.', b],
      ['a) Die gedachte Säge ist die <b>Schnittebene</b>. Es gibt sie nur im Kopf. Sie steht nirgends auf der Zeichnung.', ebenenRaum(2)],
      ['b) Wo die Ebene liegt, zeigt in der Draufsicht die <b>Schnittlinie</b>. Von oben siehst du die Ebene nur als Strich. Darum ist es eine Linie und keine Fläche.', strich(b, E1, [X(50), Y(15), X(50), Y(35)], E2)],
      ['c) Wo die Säge Material trifft, entsteht die <b>Schnittfläche</b>. Sie ist schraffiert. Die Bohrungen gehören nicht dazu, dort ist Luft.', feld(b, [160, 50, 58, 64], [260, 50, 89, 64], [349, 76, 16, 38], [416, 76, 16, 38], [432, 50, 48, 64])],
      ['Merkhilfe: Ebene = gedacht, Linie = gezeichnet, Fläche = schraffiert. Die Mittellinie ist etwas anderes: Sie zeigt Achsen, nicht den Schnitt.', hebe(b, 'A', 'A-A')],
    ]);
  },
  av34: (p: { ord: number[] }) => {
    const A: SchraffurArt[] = ['richtig', 'gleich', 'einzel'], b: Bild = () => baugruppe(p.ord.map((i) => A[i])), i = (a: number) => p.ord.indexOf(a), F = (a: number): Bild => feld(b, [60 + i(a) * 200, 58, 118, 164]);
    return E([
      ['Zuerst die Teile trennen. Das Gehäuse ist blau, die Buchse gelb. Jedes Teil siehst du zweimal: oben und unten.', bauFarbe],
      ['Zwei Fragen: Hat jedes Teil oben und unten die gleiche Schraffur? Und unterscheiden sich die beiden Teile?', b],
      [`Bild ${ABC[i(1)]}: Gehäuse und Buchse haben die gleiche Schraffur. Sie sehen aus wie ein einziges Teil. Falsch.`, F(1)],
      [`Bild ${ABC[i(2)]}: Die Richtung wechselt zwischen oben und unten. Das sieht aus wie vier Teile. Falsch.`, F(2)],
      [`a) Richtig ist <b>Bild ${ABC[i(0)]}</b>. Oben und unten gleich, und die Buchse läuft gegen das Gehäuse.`, marke(F(0), ABC[i(0)], true, 26)],
      ['b) Teile, die sich berühren, bekommen eine <b>andere Richtung oder einen anderen Abstand</b>. Weiss lassen darfst du keines, denn beide sind geschnitten.', F(0)],
    ]);
  },
  av35: () => {
    const b: Bild = geschwaerzt;
    return E([
      [gegGes('zwei dünne Bleche, Schnittflächen geschwärzt', 'kleinster Abstand der schwarzen Flächen, Winkel der Schraffur'), b],
      ['Die Bleche sind so dünn, dass keine Schraffur hineinpasst. Darum schwärzt man sie ganz. Nun gibt es ein Problem: Schwarz an Schwarz wird zu einem Fleck.', ring(b, 315, 92, 90, 26)],
      ['a) Darum lässt man einen weissen Spalt. Er ist mindestens <b>0,7 mm</b> breit. Enger verschwimmen zwei Linien beim Drucken.', tausche(b, ['?', '0,7 mm'])],
      ['Kontrolle: In Wirklichkeit liegen die Bleche direkt aufeinander, Abstand 0 mm. Der Spalt ist nur eine Lesehilfe. Du bemasst ihn nie.', tausche(b, ['?', 'echt: 0'])],
      ['b) Ist Platz für eine Schraffur, liegt sie vorzugsweise unter <b>45°</b> zum Hauptumriss oder zur Symmetrielinie.', winkel45],
      ['Kontrolle: Bei 45° läuft kein Strich gleich wie eine Kante, weder waagrecht noch senkrecht. 30° ist etwas anderes, nämlich der Pfeilwinkel am Bezugspfeil.', hebe(winkel45, '45°')],
    ]);
  },
  av36: (p: { f: number; wahr: number[]; nr: number[] }) => {
    const a = AUFGABEN.find((q) => q.id === 'av36')!.asks(p)[0] as ChoiceAsk;
    return E([
      [`Das Bild hilft dir schon bei zwei Regeln. Bei ${p.nr[0]} ist nur der Rand schraffiert. Bei ${p.nr[1]} hat die Schrift Platz.`, nr(() => randzone(p.nr.map(String) as [string, string]), ...p.nr)],
      ...p.wahr.map((i): [string, Bild] => [`Stimmt. ${SR[i].g}`, SR[i].b(p.nr)]),
      [`Falsch ist: <b>«${a.opts[a.a]}»</b>. ${SR[p.f].f}`, SR[p.f].b(p.nr)],
    ]);
  },
};
