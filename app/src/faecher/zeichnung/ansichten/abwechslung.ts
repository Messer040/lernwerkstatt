// Abwechslung Runde 2 (22.12.2026): Körper aus dem Text selbst in Ansichten skizzieren, Ansichten auswählen, umgekehrt lesen.
// Referenz: Normen-Auszug S. 45–46 (Projektionsmethode 1, Auswahl der Ansichten), S. 50–51 (Schnitte); Tabellenbuch S. 70–75.
// Bilder nur in der Lösung, gerechnet aus dem 3D-Körper (koerper.ts, drehteil.ts). Referenz Darstellung: TB S. 74.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { mischen, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { dreiAnsichten } from './bilder';
import { vollschnitt } from './bilder-schnitt';
import type { Drehteil } from './drehteil';
import type { Koerper, Quader } from './koerper';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal;padding:5px 4px;font-size:14px">${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td style="white-space:normal;padding:5px 4px;font-size:14px">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const k1 = (x: number) => String(+x.toFixed(2)).replace('.', ',');

// ---------- av37: Gabelstück aus dem Text in drei Ansichten ----------
export type P37 = { b: number; n: number; h: number; t: number; d: number; beide: boolean; o: number[][] };
/** Gabelstück: Quader b × 40 × h, Nut n × t von oben (vorn nach hinten), Bohrung ⌀d waagrecht durch einen oder beide Schenkel. */
export const gabel = (p: P37): Koerper => ({
  id: 'gabel', name: 'Gabelstück',
  plus: [[0, p.b, 0, 40, 0, p.h]],
  minus: [[(p.b - p.n) / 2, (p.b + p.n) / 2, 0, 40, p.h - p.t, p.h]],
  loecher: [
    { achse: 'x', a: 20, b: p.h - 15, r: p.d / 2, von: 0, bis: (p.b - p.n) / 2 },
    ...(p.beide ? [{ achse: 'x' as const, a: 20, b: p.h - 15, r: p.d / 2, von: (p.b + p.n) / 2, bis: p.b }] : []),
  ],
});
const AV37: Task = task<P37>({
  id: 'av37', karte: 'lesen', stufe: 2, familie: 'kette', src: 'nach TB S. 70–71 und NA S. 45', title: 'Gabelstück: aus dem Text in drei Ansichten',
  gen: erst<P37>({ b: 60, n: 20, h: 50, t: 30, d: 12, beide: true, o: ord(3, 4) }, () => ({ b: pick([60, 64, 70]), n: pick([20, 24]), h: pick([50, 55]), t: pick([28, 30, 32]), d: pick([10, 12, 14]), beide: Math.random() < 0.5, o: ord(3, 4) })),
  text: (p) => `Ein Gabelstück ist aus einem Quader gefräst: ${p.b} mm breit, 40 mm tief, ${p.h} mm hoch. Von oben ist in der Mitte eine Nut gefräst: ${p.n} mm breit und ${p.t} mm tief. Sie läuft ganz durch, von vorn nach hinten. Links und rechts bleibt je ein Schenkel stehen. Eine Bohrung ⌀${p.d} geht waagrecht von links nach rechts ${p.beide ? 'durch beide Schenkel' : 'nur durch den linken Schenkel. Der rechte Schenkel hat keine Bohrung'}. Ihre Achse liegt 15 mm unter der Oberkante. Mach zuerst eine Skizze: Vorderansicht, Draufsicht und Seitenansicht von links (Projektionsmethode 1), mit verdeckten Kanten und Mittellinien.`,
  asks: (p) => [
    W('a) In welcher Ansicht ist die Bohrung ein Kreis?', p.o[0], 'in der Seitenansicht', [
      ['in der Vorderansicht', 'Von vorn schaust du quer auf die Bohrungsachse. Du siehst nur verdeckte Kanten.'],
      ['in der Draufsicht', 'Von oben schaust du quer auf die Bohrungsachse. Die Bohrung liegt verdeckt im Schenkel.'],
    ]),
    { k: 'b) Anzahl Strichlinien (verdeckte Kanten) in der Vorderansicht', unit: '', v: p.beide ? 4 : 2, exakt: true },
    { k: 'c) Anzahl breite Volllinien im Innern der Draufsicht (ohne Umriss)', unit: '', v: 2, exakt: true },
    W('d) Wie erscheint der Nutgrund in der Seitenansicht?', p.o[1], 'als waagrechte Strichlinie', [
      ['als waagrechte Volllinie', 'Der linke Schenkel steht davor. Die Kante ist verdeckt, also Strichlinie.'],
      ['als senkrechte Strichlinie', 'Der Nutgrund ist eine waagrechte Fläche. Von der Seite ist er eine waagrechte Linie.'],
      ['gar nicht, er ist verdeckt', 'Verdeckte Kanten sind hier verlangt. Der Nutgrund wird als Strichlinie gezeichnet.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.beide ? 2 : 1, msg: 'Jede Bohrung zeigt in dieser Ansicht zwei Mantellinien, oben und unten.' },
    { ask: 1, v: p.beide ? 6 : 4, msg: p.beide ? 'Die Nut ist von vorn sichtbar. Strichlinien gibt nur die Bohrung.' : 'Nur der linke Schenkel ist gebohrt. Im rechten gibt es keine verdeckten Kanten.' },
    { ask: 2, v: 4, msg: 'Der Umriss zählt nicht. Im Innern siehst du nur die zwei oberen Kanten der Nut.' },
  ],
  tipps: (p) => [
    'Zeichne in jeder Ansicht zuerst den Umriss des Quaders. In der Vorderansicht ist er danach ein U.',
    'Eine Bohrung ist nur dort ein Kreis, wo du in Richtung der Achse schaust.',
    `Quer zur Achse sieht man pro Bohrung zwei Mantellinien. Hier: ${p.beide ? 'zwei gebohrte Schenkel' : 'ein gebohrter Schenkel'}.`,
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Strichlinien = gebohrte Schenkel · Linien pro Bohrung')}`,
    'Regel: Blick in Achsrichtung = Kreis. Blick quer zur Achse = zwei Mantellinien (verdeckt: Strichlinien).',
    'a) Die Achse läuft von links nach rechts. Der Blick von links geht in Achsrichtung: <b>Seitenansicht</b>.',
    `b) ${eq(`${p.beide ? '2 Schenkel' : '1 Schenkel'} · 2 Mantellinien = <b>${p.beide ? 4 : 2} Strichlinien</b>`)} Die Nut ist von vorn offen, ihre Kanten sind sichtbar.`,
    'c) Von oben siehst du die zwei Kanten der Nut: <b>2 breite Volllinien</b> von vorn nach hinten.',
    `d) Der Nutgrund liegt ${l(`${p.h - p.t} mm`)} über der Unterkante. Der linke Schenkel verdeckt ihn: <b>waagrechte Strichlinie</b> über die ganze Tiefe.`,
  ],
  loesungsbild: (p) => dreiAnsichten(gabel(p)),
});

// ---------- av38: Flanschbuchse, Vollschnitt selbst skizzieren ----------
export type P38 = { D: number; lf: number; d: number; L: number; B: number; tb: number; b: number; o: number[][] };
export const buchse38 = (p: P38): Drehteil => ({ name: 'Flanschbuchse', aussen: [[p.lf, p.D], [p.L - p.lf, p.d]], innen: [[p.tb, p.B], [p.L - p.tb, p.b]] });
const AV38: Task = task<P38>({
  id: 'av38', karte: 'schnitt', stufe: 2, familie: 'kette', src: 'nach TB S. 74 und NA S. 50–51', title: 'Flanschbuchse: Vollschnitt selbst skizzieren',
  gen: erst<P38>({ D: 70, lf: 12, d: 46, L: 50, B: 34, tb: 18, b: 24, o: ord(3, 4) }, () => ({ D: pick([66, 70, 74]), lf: pick([10, 12]), d: pick([46, 48, 50]), L: pick([48, 50, 55]), B: pick([34, 36]), tb: pick([16, 18, 20]), b: pick([22, 24, 26]), o: ord(3, 4) })),
  text: (p) => `Eine Flanschbuchse ist ein Drehteil, ${p.L} mm lang. Links ist der Flansch: ⌀${p.D}, ${p.lf} mm breit. Der Rest hat aussen ⌀${p.d}. Die Bohrung ⌀${p.b} geht ganz durch. Von links ist sie auf ⌀${p.B} erweitert, ${p.tb} mm tief, mit ebenem Grund. Fasen und Rundungen weglassen. Mach zuerst eine Skizze: Vollschnitt mit waagrechter Achse.`,
  asks: (p) => [
    { k: 'a) Anzahl getrennte schraffierte Flächen', unit: '', v: 2, exakt: true },
    { k: 'b) Anzahl breite Volllinien quer über die Bohrung (senkrecht zur Achse)', unit: '', v: 3, exakt: true },
    { k: 'c) Kleinste Wanddicke der Buchse', unit: 'mm', v: (p.d - p.B) / 2, exakt: true, d: 1 },
    W('d) Welche Richtung hat die Schraffur?', p.o[0], 'oben und unten gleich gerichtet', [
      ['oben und unten gegengleich', 'Gegengleich schraffiert man zwei verschiedene Teile, die sich berühren. Hier ist es ein Teil.'],
      ['Flansch und Rohr verschieden', 'Flansch und Rohr sind ein einziges Teil. Ein Teil hat überall die gleiche Schraffur.'],
    ]),
    W('e) Was ändert sich, wenn du stattdessen einen Halbschnitt zeichnest?', p.o[1], 'Eine Hälfte bleibt Ansicht, ohne Strichlinien', [
      ['Eine Hälfte bleibt Ansicht, mit Strichlinien', 'Die Bohrung sieht man schon in der Schnitthälfte. Verdeckte Kanten lässt man weg.'],
      ['Nur die Bohrung wird gezeigt, ohne Umriss', 'Der Halbschnitt zeigt das ganze Teil: halb Ansicht, halb Schnitt.'],
      ['Eine Freihandlinie trennt die zwei Hälften', 'Die Freihandlinie begrenzt den Teilschnitt. Im Halbschnitt trennt die Mittellinie.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: 1, msg: 'Die Bohrung geht ganz durch. Sie trennt die Schnittfläche in oben und unten.' },
    { ask: 0, v: 4, msg: 'Flansch und Rohr sind ein Teil. Ihre Schnittfläche hängt zusammen, es gibt keine Linie dazwischen.' },
    { ask: 1, v: 1, msg: 'Nicht nur der Absatz: Auch an beiden Stirnseiten siehst du hinter der Schnittebene die halbe Bohrungskante.' },
    { ask: 1, v: 2, msg: 'Es fehlt eine Kante: linke Stirnseite, Absatz und rechte Stirnseite.' },
    { ask: 2, v: p.d - p.B, msg: 'Das ist der Unterschied der Durchmesser. Die Wand gibt es oben und unten: durch 2 teilen.' },
    { ask: 2, v: (p.d - p.b) / 2, msg: 'So dick ist die Wand hinten bei der kleinen Bohrung. Vorne ist die Bohrung grösser.' },
  ],
  tipps: () => [
    'Zeichne die Achse, dann den äusseren Umriss, dann die Bohrung mit beiden Durchmessern.',
    'Hinter der Schnittebene steht noch die halbe Buchse. Die Bohrungskanten sind dort Halbkreise. Von vorn sieht man sie als Linien quer über die Bohrung.',
    'Die Erweiterung ist länger als der Flansch. Also ist die Wand dort am dünnsten, wo ⌀ aussen klein und ⌀ innen gross ist.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Wanddicke = (⌀ aussen − ⌀ innen) : 2')}`,
    'a) Die Bohrung geht durch. Es gibt eine Fläche oben und eine unten: <b>2 Flächen</b>.',
    'b) Kanten der Bohrung: linke Stirnseite, Absatz, rechte Stirnseite: <b>3 breite Volllinien</b>. Fehlen sie, ist die Zeichnung falsch.',
    `c) Die Erweiterung ist ${p.tb} mm tief, der Flansch nur ${p.lf} mm breit. Dahinter gilt: ${eq(`(${p.d} mm − ${p.B} mm) : 2 = ${l(`<b>${k1((p.d - p.B) / 2)} mm</b>`)}`)}`,
    'd) Ein Teil = <b>gleiche Richtung und gleicher Abstand</b> in allen Schnittflächen.',
    'e) Halbschnitt: eine Hälfte Ansicht, eine Hälfte Schnitt. In der Ansichtshälfte zeichnet man <b>keine verdeckten Kanten</b>. Die Grenze ist die Mittellinie.',
  ],
  loesungsbild: (p) => vollschnitt(buchse38(p), null),
});

// ---------- av39: Nötige Ansichten aus einer Tabelle ----------
export type P39 = { w: number; f: number; seed: number[]; o: number[][] };
type Merkmal = [string, string, string, string];
const GRUND: Merkmal = ['Dicke von Fuss und Wand (L-Form)', 'Form sichtbar', 'nur Kante', 'ge­strichelt'];
const FUSS: Merkmal[] = [['zwei Bohrungen ⌀9 im Fuss', 'ge­strichelt', 'Form sichtbar', 'ge­strichelt'], ['Aus­klinkung an den zwei Fussecken', 'nur Kante', 'Form sichtbar', 'ge­strichelt']];
const WAND: Merkmal[] = [['Bohrung ⌀14 in der Wand', 'ge­strichelt', 'ge­strichelt', 'Form sichtbar'], ['Aus­klinkung an den zwei Wandecken', 'nur Kante', 'nur Kante', 'Form sichtbar']];
/** Winkel: Fuss 60 × 44 × 10, Wand links 10 dick, 50 hoch. */
export const winkel39 = (p: P39): Koerper => {
  const minus: Quader[] = [];
  if (p.f) minus.push([50, 60, 0, 10, 0, 10], [50, 60, 34, 44, 0, 10]);
  if (p.w) minus.push([0, 10, 0, 10, 40, 50], [0, 10, 34, 44, 40, 50]);
  return {
    id: 'w39', name: 'Winkel', plus: [[0, 60, 0, 44, 0, 10], [0, 10, 0, 44, 10, 50]], minus,
    loecher: [
      ...(p.f ? [{ achse: 'z' as const, a: 35, b: 12, r: 4.5, von: 0, bis: 10 }, { achse: 'z' as const, a: 35, b: 32, r: 4.5, von: 0, bis: 10 }] : []),
      ...(p.w ? [{ achse: 'x' as const, a: 22, b: 28, r: 7, von: 0, bis: 10 }] : []),
    ],
  };
};
const merkmale = (p: P39) => { const a = [GRUND, ...(p.f ? FUSS : []), ...(p.w ? WAND : [])]; return p.seed.filter((i) => i < a.length).map((i) => a[i]); };
const KOMBI = ['Vorderansicht und Draufsicht', 'Vorderansicht und Seitenansicht', 'Draufsicht und Seitenansicht', 'alle drei Ansichten'];
export const kombi39 = (p: P39) => (p.f && p.w ? 3 : p.f ? 0 : 1);
const AV39: Task = task<P39>({
  id: 'av39', karte: 'kennzeichnen', stufe: 2, familie: 'begruenden', src: 'nach NA S. 46 (Auswahl der Ansichten)', title: 'So wenig Ansichten wie nötig',
  gen: erst<P39>({ f: 1, w: 0, seed: [1, 0, 2, 3, 4], o: ord(4, 4) }, () => { const [f, w] = pick([[1, 0], [0, 1], [1, 1]]); return { f, w, seed: mischen([0, 1, 2, 3, 4]), o: ord(4, 4) }; }),
  text: (p) => `Ein Winkel aus Stahl hat einen waagrechten Fuss und links eine senkrechte Wand. Die Tabelle zeigt, was man in welcher Ansicht erkennt. «Form sichtbar» heisst: Man sieht die wahre Form, zum Beispiel den Kreis einer Bohrung. Annahme: Jedes Merkmal soll in mindestens einer Ansicht seine Form zeigen.${tab(['Merkmal', 'Vorder­ansicht', 'Drauf­sicht', 'Seiten­ansicht von links'], merkmale(p))}Wähle die Ansichten nach dem Normen-Auszug.`,
  asks: (p) => {
    const r = kombi39(p), why = ['Die Merkmale der Wand zeigen in diesen zwei Ansichten ihre Form nicht.', 'Die Merkmale im Fuss zeigen in diesen zwei Ansichten ihre Form nicht.', 'Die L-Form sieht man nur in der Vorderansicht.', 'Eine Ansicht bringt nichts Neues. Es sind nur so viele Ansichten nötig, dass alles eindeutig ist.'];
    return [
      { k: 'a) Kleinste Anzahl Ansichten', unit: '', v: r === 3 ? 3 : 2, exakt: true },
      W('b) Welche Ansichten zeichnest du?', p.o[0], KOMBI[r], KOMBI.map((t, i) => [t, why[i]] as [string, string]).filter((_, i) => i !== r)),
      W('c) Warum zeichnet man nicht einfach immer alle sechs Ansichten?', p.o[1], 'Unnötige Wiederholungen soll man vermeiden', [
        ['Mehr als drei Ansichten sind verboten', 'Mehr Ansichten sind erlaubt, wenn sie nötig sind. Es gibt sechs Hauptansichten.'],
        ['Verdeckte Kanten sind sonst nicht mehr möglich', 'Verdeckte Kanten sind in jeder Ansicht möglich. Man soll sie aber vermeiden.'],
        ['Die Projektionsmethode 1 hat nur drei Ansichten', 'Auch die Methode 1 hat sechs Ansichten. Man zeichnet nur die nötigen.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: 1, msg: 'Eine Ansicht zeigt nicht alles: Suche für jedes Merkmal die Spalte mit «Form sichtbar».' },
    ...(kombi39(p) === 3 ? [{ ask: 0, v: 2, msg: 'Fuss und Wand haben eigene Merkmale. Jede der drei Spalten hat eine Zeile, die nur dort die Form zeigt.' }] : [{ ask: 0, v: 3, msg: 'Eine Spalte hat nirgends «Form sichtbar». Diese Ansicht kannst du weglassen.' }]),
  ],
  tipps: () => [
    'Lies Zeile für Zeile. Wo steht «Form sichtbar»?',
    'Jede Zeile braucht mindestens eine gewählte Spalte mit «Form sichtbar».',
    'Hat eine Spalte kein einziges «Form sichtbar», ist diese Ansicht unnötig.',
  ],
  loesung: (p) => {
    const r = kombi39(p);
    return [
      'Formel ohne Zahlen: Anzahl Ansichten = so viele Spalten, bis jede Zeile einmal «Form sichtbar» hat.',
      'Regel (Normen-Auszug, Auswahl der Ansichten): nur so viele Ansichten wie nötig, verdeckte Kanten vermeiden, nichts unnötig wiederholen.',
      'Vorderansicht: nötig für die L-Form.',
      p.f ? 'Draufsicht: nötig für Bohrungen und Ausklinkung im Fuss.' : 'Draufsicht: zeigt keine neue Form, also weglassen.',
      p.w ? 'Seitenansicht: nötig für Bohrung und Ausklinkung in der Wand.' : 'Seitenansicht: zeigt keine neue Form, also weglassen.',
      `a) und b) <b>${r === 3 ? 3 : 2} Ansichten: ${KOMBI[r]}</b>`,
      'c) Jede unnötige Ansicht kostet Zeit und bringt mehr Stellen, die man bei einer Änderung vergisst.',
    ];
  },
  loesungsbild: (p) => dreiAnsichten(winkel39(p), { ids: [['V', 'D'], ['V', 'SL'], ['D', 'SL'], ['V', 'D', 'SL']][kombi39(p)] as ('V' | 'D' | 'SL')[] }),
});

// ---------- av40: Drei Ansichten in Worten, Körper erkennen ----------
export type P40 = { b: number; t: number; h: number; d: number; tief: number; o: number[][] };
export const klotz40 = (p: P40): Koerper => ({ id: 'klotz', name: 'Klotz mit Sackloch', plus: [[0, p.b, 0, p.t, 0, p.h]], loecher: [{ achse: 'z', a: p.b / 2, b: p.t / 2, r: p.d / 2, von: p.h - p.tief, bis: p.h }] });
const AV40: Task = task<P40>({
  id: 'av40', karte: 'lesen', stufe: 3, familie: 'umgekehrt', src: 'nach TB S. 70–74 und NA S. 45', title: 'Am Telefon: Welcher Körper ist das?',
  gen: erst<P40>({ b: 60, t: 50, h: 40, d: 22, tief: 26, o: ord(4, 4, 4) }, () => ({ b: pick([60, 64, 70]), t: pick([44, 50]), h: pick([40, 45, 50]), d: pick([20, 22, 26]), tief: rng(22, 30, 2), o: ord(4, 4, 4) })),
  text: (p) => `Ein Kollege beschreibt am Telefon eine Zeichnung (Projektionsmethode 1):<br>Vorderansicht: Rechteck ${p.b} mm × ${p.h} mm (Breite × Höhe). Darin zwei senkrechte Strichlinien im Abstand ${p.d} mm. Sie beginnen an der oberen Kante und sind ${p.tief} mm lang. Unten verbindet sie eine waagrechte Strichlinie.<br>Draufsicht: Rechteck ${p.b} mm × ${p.t} mm. In der Mitte ein Kreis ⌀${p.d}, breite Volllinie.<br>Seitenansicht: Rechteck ${p.t} mm × ${p.h} mm mit den gleichen Strichlinien wie in der Vorderansicht.<br>Skizziere die drei Ansichten. Stell dir dann den Körper vor.`,
  asks: (p) => [
    W('a) Welcher Körper ist es?', p.o[0], 'Quader mit Sackloch von oben', [
      ['Quader mit Durchgangsloch von oben', 'Dann gingen die Strichlinien bis zur unteren Kante. Hier enden sie vorher.'],
      ['Quader mit Zapfen auf der Oberseite', 'Ein Zapfen würde oben über das Rechteck hinausragen, mit sichtbaren Kanten.'],
      ['Quader mit Sackloch von unten', 'Die Strichlinien beginnen an der oberen Kante. Von unten wäre der Kreis in der Draufsicht gestrichelt.'],
    ]),
    { k: 'b) Dicke des Bodens unter der Bohrung', unit: 'mm', v: p.h - p.tief, exakt: true },
    W('c) Du bohrst das Loch mit gleichem ⌀ ganz durch. Was ändert sich in der Draufsicht?', p.o[1], 'nichts, sie bleibt genau gleich', [
      ['der Kreis wird zur Strichlinie', 'Die Kante oben bleibt sichtbar. Sichtbare Kanten sind breite Volllinien.'],
      ['ein zweiter Kreis kommt dazu', 'Die untere Kante hat den gleichen Durchmesser. Sie liegt genau unter der oberen.'],
      ['der Kreis fällt ganz weg', 'Die Bohrung ist weiterhin da. Von oben sieht man ihre Kante.'],
    ]),
    W('d) Du zeichnest nur Vorderansicht und Draufsicht. Wie vermeidest du alle Strichlinien?', p.o[2], 'Vorderansicht als Vollschnitt', [
      ['Vorderansicht als halbe Ansicht', 'Eine halbe Ansicht zeigt nur die Hälfte. Die Bohrung bleibt darin verdeckt.'],
      ['Vorderansicht von hinten gesehen', 'Die Bohrung liegt innen. Sie ist von jeder Seite verdeckt.'],
      ['Draufsicht als Einzelheit vergrössert', 'Grösser heisst nicht sichtbar. Die Tiefe der Bohrung sieht man von oben nie.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.tief, msg: 'Das ist die Tiefe der Bohrung. Gesucht ist, was darunter stehen bleibt.' },
    { ask: 1, v: p.t - p.tief, msg: 'Du hast mit der Tiefe des Quaders gerechnet. Die Bohrung geht nach unten: Höhe nehmen.' },
  ],
  tipps: () => [
    'Ein Kreis in der Draufsicht heisst: Die Achse steht senkrecht. Bohrung oder Zapfen?',
    'Strichlinie = verdeckt, also im Innern. Schau, wo die Strichlinien beginnen und wo sie enden.',
    'Boden = Höhe des Quaders minus Tiefe der Bohrung.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Boden = Höhe − Bohrungstiefe')}`,
    'a) Kreis von oben + verdeckte Kanten im Innern + Ende vor der Unterkante = <b>Quader mit Sackloch von oben</b>.',
    `b) ${eq(`${p.h} mm − ${p.tief} mm = ${l(`<b>${p.h - p.tief} mm</b>`)}`)}`,
    'c) Von oben sieht man nur die obere Kante. Die <b>Draufsicht bleibt gleich</b>. Darum reicht sie allein nie: Die Tiefe steht in einer anderen Ansicht.',
    'd) Im <b>Vollschnitt</b> liegt die Bohrung offen. Ihre Kanten sind dann breite Volllinien, die Schnittfläche wird schraffiert. Die Seitenansicht zeigt dann nichts Neues und fällt weg.',
    'Hinweis: Der ebene Grund entsteht mit dem Fräser. Ein Spiralbohrer lässt eine kegelige Spitze stehen.',
  ],
  loesungsbild: (p) => dreiAnsichten(klotz40(p)),
});

export const ABWECHSLUNG: Task[] = sauber([AV37, AV38, AV39, AV40]);
