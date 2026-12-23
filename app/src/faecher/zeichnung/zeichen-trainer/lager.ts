// Karte «Lager»: Lager einzeichnen, Fest- und Loslager sichern, Logikfehler korrigieren.
import type { Task } from '../../../core/types';
import { bruch, K, L, sy, type Linie } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

/**
 * Rillenkugellager mit Umgebung. Alle Masse als Radius ab Achse.
 * B, ri, ra: Tabellenbuch S. 275. Ringdicken (i, a) und Kugel (k auf m) sind vereinfachte Zeichnungsmasse.
 * s = Wellenschulter, g = Gehäuseschulter (Einbaumasse, Tabellenbuch S. 275), sr/nut = Sicherungsring aussen und Nutgrund (S. 287, gerundet).
 * bi/bn = Ring und Nut in der Bohrung (S. 287, gerundet).
 */
interface Kl { bez: string; B: number; ri: number; i: number; a: number; ra: number; k: number; m: number; s: number; g: number; sr: number; nut: number; bi: number; bn: number }
const L6206: Kl = { bez: '6206', B: 16, ri: 15, i: 20, a: 26, ra: 31, k: 5, m: 23, s: 18, g: 28, sr: 18, nut: 14, bi: 27, bn: 32.5 };
const L6208: Kl = { bez: '6208', B: 18, ri: 20, i: 26, a: 34, ra: 40, k: 5, m: 30, s: 24, g: 36, sr: 23, nut: 19, bi: 35, bn: 41.5 };
/** halbe Lücke der Ringkanten an der Kugel */
const luecke = (l: Kl) => Math.round(Math.sqrt(l.k ** 2 - (l.m - l.i) ** 2));
/** Lager im Schnitt ab x (obere Hälfte), mit Mittelkreuz der Kugel */
function kugellager(l: Kl, x: number): Linie[] {
  const e = x + l.B, c = x + l.B / 2, q = luecke(l);
  return [
    L('b', x, -l.ri, x, -l.ra), L('b', e, -l.ri, e, -l.ra), K(c, -l.m, l.k),
    ...[l.i, l.a].flatMap((r) => [L('b', x, -r, c - q, -r), L('b', c + q, -r, e, -r)]),
    L('m', c - l.k - 2, -l.m, c + l.k + 2, -l.m), L('m', c, -l.m - l.k - 2, c, -l.m + l.k + 2),
  ];
}
const ringe = (l: Kl, x: number): [number, number][] => [[x + 2, -(l.ri + 2.5)], [x + 2, -(l.ra - 2.5)]];
/** Regel in jeder Aufgabe mit Lagerringen: NA S. 53 (verschiedene Richtung oder Abstand), Bilder TB S. 275 und NA 2022 S. 526: beide Ringe gleich, gegengleich zum Gehäuse. */
const SCHRAFFUR = 'Teile, die sich berühren, bekommen verschiedene Richtungen.';
const FREI = 'Die schmalen Sicherungsringe darfst du schwärzen, musst aber nicht.';
const abAchse = (x: number, y: number) => `von links ${mm(x)} · von Achse ${mm(-y)} (⌀${mm(-2 * y)})`;
/** Sicherungsring nach Tabellenbuch S. 287, alle Werte in mm. innen = für Bohrungen */
interface Ring { innen: boolean; lager: string; d: number; s: number; d2: number; m: number; b: number; n: number }
/** Welle mit Lagern und Rädern in der Ansicht. r = Wellenradius, lager und rad = linke Kanten, b = Radbreite */
interface Schema { r: number; len: number; lager: number[]; rad: number[]; b: number }
interface Anordnung { alt: Schema; neu: Schema; auf: string; regel: string; tipp: string; fest?: boolean }
const lagerDaten = (l: Kl): [string, string] => [`Lager ${l.bez}`, `${2 * l.ri} / ${2 * l.ra} × ${l.B}`];

export const LAGER: Task[] = [
  zeichenAufgabe<{ x: 0 }>({
    id: 'zl1', karte: 'lager', stufe: 3, familie: 'fehler',
    title: 'Lager einzeichnen und als Festlager sichern',
    varianten: [{ x: 0 }],
    text: () => 'Zeichne das Rillenkugellager 6206 zwischen Welle und Gehäuse ein. Es muss ein <b>Festlager</b> sein. Ergänze darum den Sicherungsring in der Nut. Achtung: Am Deckel ist ein Logikfehler. Finde und korrigiere ihn. Schraffiere am Schluss die Lagerringe und den Deckel, beide gegengleich zum Gehäuse. Den schmalen Sicherungsring darfst du schwärzen, musst aber nicht. Gezeichnet ist nur die obere Hälfte.',
    tipps: () => ['Festlager heisst: Innenring und Aussenring sind auf beiden Seiten gehalten. Zähle die vier Stellen durch.', 'Rechts halten schon die Wellenschulter und die Gehäuseschulter.', 'Links aussen: Berührt der Deckel den Aussenring wirklich?', 'Radiere die Endkante des Deckels weg. Verlängere den Rand bis zum Lager.', 'Beide Lagerringe gehören zum selben Lager. Also gleiche Richtung.'],
    blatt: () => ({
      daten: [['Lager 6206', '30 / 62 × 16'], ['Innenring', '⌀30 bis ⌀40'], ['Aussenring', '⌀52 bis ⌀62'], ['Kugel', '⌀10 auf ⌀46'], ['Sicherungsring', '2 breit, aussen ⌀36']],
      box: [-2, -57, 90, 66], snap: 1, radier: true,
      info: (x, y) => `von links ${mm(x - 10)} · von Achse ${mm(-y)} (⌀${mm(-2 * y)})`,
      geg: [
        L('m', 3, 0, 82, 0), L('b', 10, 0, 10, -15), L('b', 10, -15, 28, -15), L('b', 28, 0, 28, -15), L('b', 28, -14, 30, -14), L('b', 30, 0, 30, -15), L('b', 30, -15, 46, -15), L('b', 46, 0, 46, -18), L('b', 46, -18, 75, -18), bruch(75, 0, -18, 2, 1),
        L('b', 22, -31, 46, -31), L('b', 46, -18, 46, -31), L('b', 46, -28, 65, -28), L('b', 65, -18, 65, -50), L('b', 22, -31, 22, -50), bruch(-50, 22, 65, 4, 1.2, true),
        L('b', 12, -15, 12, -44), L('b', 12, -44, 22, -44), L('b', 12, -21, 22, -21), L('b', 22, -15, 22, -27), L('b', 22, -27, 26, -27), L('b', 26, -15, 26, -31, { f: 0 }),
      ],
      gh: [[55, -40, 1]], text: [[67, -42, 'Gehäuse'], [2, -47, 'Deckel'], [60, -7, 'Welle', 'middle']],
      sol: [
        { n: 'Deckel drückt auf den Aussenring', w: 'Logikfehler: Zwischen Deckel und Lager war ein Spalt. Der Aussenring konnte nach links wandern. Beim Festlager ist er auf beiden Seiten fest.', s: [L('b', 26, -27, 30, -27)] },
        { n: 'Seitenkanten des Lagers', w: 'Das Lager ist 16 breit. Rechts liegt es an Wellenschulter und Gehäuseschulter an.', s: [L('b', 30, -15, 30, -31), L('b', 46, -15, 46, -31)] },
        { n: 'Innenring', w: 'Der Innenring geht bis ⌀40. An der Kugel ist die Linie unterbrochen.', s: [L('b', 30, -20, 34, -20), L('b', 42, -20, 46, -20)] },
        { n: 'Aussenring', w: 'Der Aussenring beginnt bei ⌀52. An der Kugel ist die Linie unterbrochen.', s: [L('b', 30, -26, 34, -26), L('b', 42, -26, 46, -26)] },
        { n: 'Kugel ⌀10', w: 'Die Kugelmitte liegt auf ⌀46, also 23 mm über der Achse.', s: [K(38, -23, 5)] },
        { n: 'Sicherungsring in der Nut', w: 'Er hält den Innenring links. Rechts hält die Wellenschulter. So ist auch der Innenring auf beiden Seiten fest.', s: [L('b', 28, -15, 28, -18), L('b', 28, -18, 30, -18)] },
        { n: 'Beide Ringe gleich schraffiert', w: 'Die Ringe gehören zum selben Lager. Das Gehäuse daneben ist anders gerichtet. Die Kugel schraffiert man nie.', h: [[32, -17.5], [32, -28.5]], hg: 'C', nicht: 1 },
        { n: 'Deckel gegengleich zum Gehäuse', w: 'Deckel und Gehäuse berühren sich. Darum verschiedene Richtungen. Deckel und Aussenring sind hier gleich gerichtet. Auf Papier zeichnest du die Ringe darum mit engeren Linien.', h: [[17, -35]], hg: 'B', nicht: 1 },
      ],
      auch: [L('m', 31, -23, 45, -23), L('m', 38, -16, 38, -30)],
      leer: [[38, -23], [20, -7], [60, -12], [38, -7]], leerT: 'Kugel oder Welle schraffiert. Beide zeichnet man nicht geschnitten.',
      schwarz: [[29, -16.5]],
      beleg: { art: 'buch', text: 'Fest- und Loslagerung (KRBK 2, S. 114), Lager und Einbaumasse nach Tabellenbuch S. 275. Schraffur nach Normen-Auszug S. 53 und 2022 S. 526. Vereinfacht: Ringdicken und Kugel, Sicherungsring 2 statt 1,5 mm breit, Schraffurabstand überall gleich, Deckelschrauben weggelassen.' },
    }),
  }),
  // Referenz: K1065, Fachkunde S. 453 Bild 2
  zeichenAufgabe<Kl>({
    id: 'zl2', karte: 'lager', stufe: 2, familie: 'fehler',
    title: 'Aus dem Festlager wird ein Loslager',
    varianten: [L6206, L6208],
    text: (l) => `Das Rillenkugellager ${l.bez} ist als Festlager eingebaut. Hier braucht es aber ein <b>Loslager</b>: Der Aussenring soll sich im Gehäuse nach links und nach rechts um 3 mm verschieben können. Das Lager selbst bleibt am gleichen Ort. Radiere, was den Aussenring hält. Zeichne Gehäuseschulter und Deckelansatz mit 3 mm Luft neu. Schraffiere am Schluss die Lagerringe. ${SCHRAFFUR} ${FREI} Gezeichnet ist die obere Hälfte, die Deckelschrauben fehlen.`,
    tipps: () => ['Beim Loslager bleibt der Innenring fest. Nur der Aussenring bekommt Luft.', 'Links hält die Gehäuseschulter, rechts der Ansatz vom Deckel. Beide müssen 3 mm vom Lager weg.', 'Die Kante läuft hinter der Schnittebene rund weiter. Zeichne sie bis zur Welle hinunter.', 'Links wird die grosse Bohrung länger. Dort fehlt sonst ein Stück Kante.'],
    fragen: () => [{
      kind: 'choice', k: 'Warum braucht eine Welle neben dem Festlager ein Loslager?',
      opts: ['Die Welle wird schwerer und biegt sich durch', 'Die Welle wird warm und dehnt sich aus', 'Die Welle wird schneller und läuft unrund'], a: 1,
      why: ['Gegen Durchbiegung hilft eine dickere Welle, nicht ein Loslager.', undefined, 'Gegen unrunden Lauf hilft Auswuchten, nicht ein Loslager.'],
    }],
    blatt(l) {
      const x = 20, e = x + l.B, T = l.ra + 17, t = l.a + 1, w = e + 16;
      return {
        daten: [lagerDaten(l), ['Luft links', '3 mm bis zur Gehäuseschulter'], ['Luft rechts', '3 mm bis zum Deckelansatz'], ['Gehäusebohrung', `⌀${2 * l.ra}`], ['Schulter / Deckel innen', `⌀${2 * l.g} / ⌀${2 * t}`]],
        box: [-3, -T - 4, e + 34, T + 13], snap: 1, radier: true, info: abAchse,
        geg: [
          L('m', -1, 0, w + 9, 0), bruch(6, 2, e + 8, 4, 0.8, true), bruch(6, w, w + 6, 1, 0.5, true),
          // Welle
          bruch(2, -l.s, 6, 2, 0.8), L('b', 2, -l.s, x, -l.s), L('b', x, 6, x, -l.s), L('b', x, -l.ri, e, -l.ri), L('b', e, 6, e, -l.ri), L('b', e, -l.nut, e + 2, -l.nut), L('b', e + 2, 6, e + 2, -l.sr), L('b', e, -l.sr, e + 2, -l.sr), L('b', e + 2, -l.ri, e + 8, -l.ri), L('b', e + 8, 6, e + 8, -l.ri),
          // Gehäuse
          L('b', 8, -l.s, 8, -T), L('b', 8, -l.g, x - 3, -l.g), L('b', x - 3, -l.g, x, -l.g, { f: 1 }), L('b', x, -l.ra, e + 12, -l.ra), L('b', e + 12, -l.ra, e + 12, -T), bruch(-T, 8, e + 12, 3, 1, true),
          // Deckel
          L('b', e, -t, e + 3, -t, { f: 3 }), L('b', e + 3, -t, w, -t), L('b', w, 6, w, -t), L('b', e + 12, -l.ra - 12, w + 6, -l.ra - 12), L('b', w + 6, 6, w + 6, -l.ra - 12),
          ...kugellager(l, x),
        ],
        gh: [[12, -(l.ra + 8), 1], [w + 3, -10, -1]],
        text: [[11, -T + 7, 'Gehäuse'], [e + 14, -l.ra - 14, 'Deckel'], [11, -5, 'Welle', 'middle']],
        sol: [
          { n: 'Neue Gehäuseschulter, 3 mm links', w: 'Der Aussenring hat jetzt links Luft. Die Kante geht rund um die Welle und ist darum bis zur Welle sichtbar.', s: [L('b', x - 3, -l.s, x - 3, -l.ra)] },
          { n: 'Gehäusebohrung verlängert', w: `Die grosse Bohrung ⌀${2 * l.ra} geht 3 mm weiter nach links. Das alte Stück der kleinen Bohrung fällt weg.`, s: [L('b', x - 3, -l.ra, x, -l.ra)] },
          { n: 'Neue Endkante vom Deckelansatz', w: 'Der Aussenring hat auch rechts Luft. Auch diese Kante sieht man bis zur Welle.', s: [L('b', e + 3, -l.ri, e + 3, -l.ra)] },
          { n: 'Altes Stück vom Deckelansatz weg', w: 'Der Ansatz ist 3 mm kürzer. Seine innere Kante endet darum früher.', s: [] },
          { n: 'Beide Lagerringe gleich schraffiert', w: 'Die Ringe gehören zum selben Lager. Das Gehäuse daneben ist anders gerichtet. Die Kugel schraffiert man nie.', h: ringe(l, x), hg: 'B', nicht: 1 },
        ],
        leer: [[x + l.B / 2 - 1, -l.m - 1], [x + 5, -8], [e + 10, -l.ri - 3], [x - 1.5, -(l.ra - 1.5)], [e + 1.5, -(l.ra - 1.5)]],
        leerT: 'Welle, Kugel und Luft schraffiert man nicht.',
        schwarz: [[e + 1, -l.ri - 1]],
        beleg: { art: 'buch', text: 'Fest- und Loslager (KRBK 2, S. 114; Fachkunde Metall, S. 453). Lager und Einbaumasse nach Tabellenbuch S. 275. Vereinfacht: Ringdicken und Kugel, Luft gross gezeichnet, Sicherungsring auf ganze mm gerundet.' },
      };
    },
  }),

  // Referenz: Tabellenbuch S. 126 und 287, K0052
  zeichenAufgabe<Ring>({
    id: 'zl3', karte: 'lager', stufe: 3, familie: 'bild',
    title: 'Nut und Sicherungsring gross gezeichnet',
    varianten: [
      { innen: false, lager: '6206', d: 30, s: 1.5, d2: 28.6, m: 1.6, b: 3.5, n: 2.1 },
      { innen: true, lager: '6202', d: 35, s: 1.5, d2: 37, m: 1.6, b: 3.4, n: 3 },
      { innen: false, lager: '6207', d: 35, s: 1.5, d2: 33, m: 1.6, b: 3.9, n: 3 },
    ],
    text: (p) => `Das Rillenkugellager ${p.lager} wird ${p.innen ? `im Gehäuse mit einem Sicherungsring für Bohrungen` : `auf der Welle mit einem Sicherungsring für Wellen`} gehalten. Die Einzelheit zeigt die Stelle im Massstab 10:1. Zeichne Nut und Sicherungsring ein. Der Ring liegt am Lager an. Die Nutwand, die den Ring hält, ist genau eine Ringdicke s vom Lager weg. Der Ring sitzt auf dem Nutgrund. Ergänze auch die ${p.innen ? 'Bohrung' : 'Welle'} bis zum Ende. Schraffiere am Schluss alles, was geschnitten ist. Nur das Lager bleibt vereinfacht, also ohne Schraffur. Fasen und Rundungen weglassen.`,
    tipps: (p) => [
      'Im Massstab 10:1 ist 0,1 mm genau ein Kästchen.',
      `Beginne mit der Nutwand rechts: ${mm(p.s)} mm neben dem Lager. Dort stützt sich der Ring ab.`,
      `Die Nut ist ${mm(p.m)} mm breit, der Ring nur ${mm(p.s)} mm. Wohin gehören die ${mm(p.m - p.s)} mm Unterschied? Unter das Lager.`,
      p.innen ? 'Die rechte Kante des Rings siehst du auch hinter dem Schnitt. Zeichne sie nach unten bis zur Freihandlinie.' : 'Die Nutwände sind Kanten rund um die Welle. Zeichne sie nach unten bis zur Freihandlinie.',
      `Nuttiefe: Rechne (${p.innen ? `${mm(p.d2)} − ${p.d}` : `${p.d} − ${mm(p.d2)}`}) / 2.`,
    ],
    mehr: (p) => [`<b>Nuttiefe:</b> t = (${p.innen ? `${mm(p.d2)} − ${p.d}` : `${p.d} − ${mm(p.d2)}`}) / 2 = ${mm(Math.abs(p.d - p.d2) / 2)} mm`],
    blatt(p) {
      const z = (v: number) => Math.round(v * 10), s = z(p.s), m = z(p.m), b = z(p.b), n = z(p.n), t = z(Math.abs(p.d - p.d2) / 2), e = s + n, i = s - m;
      const k = p.innen ? -1 : 1, V = (x: number, a: number, c: number) => L('b', x, k * a, x, k * c, { t: 0.45 }), W = (y: number, a: number, c: number) => L('b', a, k * y, c, k * y);
      const tief = 24, hoch = b - t + 9, teil = p.innen ? 'Gehäuse' : 'Welle', lies = p.innen ? 'Bohrung' : 'Welle';
      return {
        daten: [['Massstab', '10:1 (1 Kästchen = 0,1 mm)'], ['Sicherungsring', `s = ${mm(p.s)}, Breite b = ${mm(p.b)}`], ['Nut', `⌀d2 = ${mm(p.d2)}, m = ${mm(p.m)}`], [lies, `⌀d1 = ${p.d}`], ['Nutwand bis Ende', `n = ${mm(p.n)}`]],
        box: [-34, k > 0 ? -hoch - 5 : -tief - 5, e + 40, hoch + tief + 10], snap: 1,
        info: (x, y) => `vom Lager ${mm(x / 10)} mm · ⌀${mm(p.d - (2 * y) / 10)}`,
        geg: [
          W(0, -30, 0), V(0, 0, p.innen ? -hoch : -(hoch - 4)), V(e, p.innen ? -hoch : 0, tief), bruch(k * tief, -30, e, 4, 0.8, true),
          ...(p.innen ? [bruch(hoch, -30, e, 4, 0.8, true), bruch(-30, -tief, 0, 2, 0.8), bruch(-30, 0, hoch, 2, 0.8)] : [bruch(-(hoch - 4), -30, 0, 2, 0.8, true), bruch(-30, -(hoch - 4), 0, 2, 0.8), bruch(-30, 0, tief, 2, 0.8)]),
        ],
        text: [[-26, k * (-(hoch / 2)) + 1, `Lager ${p.lager}`], [-26, k * 15 + 1, teil]],
        sol: [
          { n: 'Nutwand rechts hält den Ring', w: `Sie liegt s = ${mm(p.s)} mm neben dem Lager. Drückt das Lager nach rechts, stützt sich der Ring hier ab.`, s: [p.innen ? V(s, t, 0) : V(s, 0, tief)] },
          { n: 'Nutwand links, 0,1 mm unter dem Lager', w: `Die Nut ist m = ${mm(p.m)} mm breit, also 0,1 mm breiter als der Ring. So liegt der Ring sicher am Lager an.`, s: [p.innen ? V(i, t, 0) : V(i, 0, tief)] },
          { n: `Nutgrund auf ⌀${mm(p.d2)}`, w: `Die Nut ist ${mm(t / 10)} mm tief. ${p.innen ? 'In der Bohrung ist der Nutgrund grösser als die Bohrung.' : 'Auf der Welle ist der Nutgrund kleiner als die Welle.'}`, s: [W(t, i, s)] },
          { n: `Sicherungsring ${mm(p.s)} × ${mm(p.b)}`, w: `Der Ring sitzt auf dem Nutgrund und ist b = ${mm(p.b)} mm breit. Er steht darum ${mm((b - t) / 10)} mm ${p.innen ? 'in die Bohrung hinein' : 'über die Welle hinaus'}.`, s: [V(0, t, 0), p.innen ? V(s, 0, -hoch) : V(s, 0, t - b), W(t - b, 0, s)].filter((_, j) => !(p.innen && j === 1)) },
          ...(p.innen ? [{ n: 'Kanten hinter dem Schnitt', w: 'Die Bohrung ist offen. Dahinter läuft der Ring rund weiter. Seine rechte Kante geht darum nach unten weiter.', s: [V(s, 0, -hoch)] }] : []),
          { n: `${lies} bis zum Ende`, w: `Zwischen Nut und Ende bleiben n = ${mm(p.n)} mm Material. Sonst bricht der Rand aus.`, s: [W(0, s, e)] },
          { n: 'Sicherungsring schraffiert', w: p.innen ? 'Ring und Gehäuse sind zwei Teile. Also verschiedene Richtungen.' : 'Der Ring ist geschnitten. Die Welle schneidet man längs nicht, sie bleibt leer.', h: [[s / 2, k * -5]], hg: 'A', ...(p.innen ? { nicht: 'B' } : {}) },
          ...(p.innen ? [{ n: 'Gehäuse schraffiert', w: 'Das Gehäuse ist geschnitten. Die Schraffur geht um die Nut herum.', h: [[-15, -18]] as [number, number][], hg: 'B', nicht: 'A' }] : []),
        ],
        leer: [[-15, k * -10], ...(p.innen ? [[e - 5, 10]] : [[s + 3, 10], [-10, 10]]) as [number, number][]],
        leerT: p.innen ? 'Das Lager ist hier nur vereinfacht dargestellt. Die offene Bohrung ist Luft.' : 'Die Welle schneidet man längs nicht. Das Lager ist hier nur vereinfacht dargestellt.',
        beleg: { art: 'norm', text: `Sicherungsring ${p.innen ? 'DIN 472' : 'DIN 471'} – ${p.d} × 1,5, Masse nach Tabellenbuch S. 287. Lage der Nut nach S. 126: Abstand von der Schulter bis zur äusseren Nutwand = Lagerbreite + Ringdicke. Alle Werte wie in der Tabelle (b ist dort ein ungefährer Wert, n ein Mindestmass). Vereinfacht: Lager ohne Einzelheiten, Fase am Ende weggelassen.` },
      };
    },
  }),
  // Referenz: K1093 (NU 206 im Kammgetriebe), Tabellenbuch S. 276
  zeichenAufgabe<{ bez: string; B: number; ri: number; ra: number; F: number; E: number; bo: number; lr: number; s: number; g: number; sr: number; nut: number; bi: number; bn: number }>({
    id: 'zl4', karte: 'lager', stufe: 2, familie: 'bild',
    title: 'Zylinderrollenlager NU im Schnitt',
    varianten: [
      { bez: 'NU 206', B: 16, ri: 15, ra: 31, F: 19, E: 27, bo: 25, lr: 10, s: 18, g: 28, sr: 18, nut: 14, bi: 27, bn: 32.5 },
      { bez: 'NU 208', B: 18, ri: 20, ra: 40, F: 25, E: 35, bo: 32, lr: 12, s: 24, g: 36, sr: 23, nut: 19, bi: 35, bn: 41.5 },
      { bez: 'NU 210', B: 20, ri: 25, ra: 45, F: 30, E: 40, bo: 37, lr: 12, s: 29, g: 41, sr: 29, nut: 23.5, bi: 39, bn: 46.5 },
    ],
    text: (l) => `Zeichne das Zylinderrollenlager ${l.bez} im Schnitt ein. Es sitzt zwischen den Schultern links und den zwei Sicherungsringen rechts. Bauform NU heisst: Der Aussenring hat links und rechts einen Bord. Der Innenring ist glatt, ohne Bord. Die Rolle liegt zwischen den Borden und berührt beide Ringe. Zeichne auch die Mittellinie der Rolle und schraffiere die Lagerringe. ${SCHRAFFUR} ${FREI} Fasen und Käfig weglassen.`,
    tipps: (l) => ['Beginne mit der rechten Seitenkante. Links gibt es sie schon.', `Der Innenring ist glatt: eine Kante auf ⌀${2 * l.F} über die ganze Breite.`, `Die Rolle sitzt in der Mitte. Links und rechts bleiben ${(l.B - l.lr) / 2} mm für die Borde.`, 'Die Borde gehören zum Aussenring. Sie reichen seitlich an der Rolle vorbei nach unten.'],
    fragen: () => [{
      kind: 'choice', k: 'Beide Ringe sind axial fest. Trotzdem ist es ein Loslager. Wo verschiebt sich die Welle?',
      opts: ['Der Innenring gleitet auf der Welle', 'Der Aussenring gleitet im Gehäuse', 'Der Innenring gleitet unter den Rollen'], a: 2,
      why: ['Den Innenring halten Wellenschulter und Sicherungsring.', 'Den Aussenring halten Gehäuseschulter und Sicherungsring.', undefined],
    }],
    blatt(l) {
      const x = 22, e = x + l.B, T = l.ra + 14, w = e + 12, u = (l.B - l.lr) / 2, p = x + u, q = e - u, M = (l.F + l.E) / 2, y = l.ri - 3;
      return {
        daten: [[l.bez, `${2 * l.ri} / ${2 * l.ra} × ${l.B}`], ['Innenring', `⌀${2 * l.ri} bis ⌀${2 * l.F}`], ['Rolle', `⌀${l.E - l.F} × ${l.lr}, von ⌀${2 * l.F} bis ⌀${2 * l.E}`], ['Borde', `${u} breit, innen ⌀${2 * l.bo}`]],
        box: [-2, -T - 3, w + 14, T + 9], snap: 1, info: abAchse,
        geg: [
          L('m', 0, 0, w + 11, 0),
          bruch(4, -l.s, 0, 2, 0.8), L('b', 4, -l.s, x, -l.s), L('b', x, 0, x, -l.ra), L('b', x, -l.ri, e, -l.ri), L('b', e, -l.nut, e + 2, -l.nut), L('b', e, 0, e, -l.sr), L('b', e, -l.sr, e + 2, -l.sr), L('b', e + 2, -l.ri, e + 6, -l.ri), L('b', e + 6, 0, e + 6, -l.ri), L('b', e + 6, -y, w + 8, -y), bruch(w + 8, -y, 0, 2, 0.8),
          L('b', 9, -l.s, 9, -T), L('b', 9, -l.g, x, -l.g), L('b', x, -l.ra, e, -l.ra), L('b', e + 2, -l.ra, w, -l.ra), L('b', w, -y, w, -T), bruch(-T, 9, w, 3, 1, true),
          L('b', e, -l.bi, e, -l.bn), L('b', e, -l.bn, e + 2, -l.bn), L('b', e, -l.bi, e + 2, -l.bi), L('b', e + 2, 0, e + 2, -l.bn),
        ],
        gh: [[12, -(l.ra + 6), 1]],
        text: [[12, -T + 6, 'Gehäuse'], [13, -6, 'Welle', 'middle']],
        sol: [
          { n: 'Seitenkante rechts', w: `Das Lager ist ${l.B} breit. Rechts liegen beide Sicherungsringe an.`, s: [L('b', e, -l.sr, e, -l.bi)] },
          { n: 'Innenring ohne Bord', w: `Die Laufbahn auf ⌀${2 * l.F} geht glatt über die ganze Breite.`, s: [L('b', x, -l.F, e, -l.F)] },
          { n: 'Rolle', w: `Von der Seite ist die Rolle ein Rechteck. Unten berührt sie den Innenring, oben den Aussenring.`, s: [L('b', p, -l.F, p, -l.E), L('b', q, -l.F, q, -l.E), L('b', p, -l.E, q, -l.E)] },
          { n: 'Zwei Borde am Aussenring', w: 'Die Borde führen die Rolle seitlich. Bei NU sitzen beide am Aussenring.', s: [L('b', x, -l.bo, p, -l.bo), L('b', q, -l.bo, e, -l.bo)] },
          { n: 'Mittellinie der Rolle', w: 'Die Rolle dreht um ihre eigene Achse. Diese liegt parallel zur Welle.', s: [L('m', p - 2, -M, q + 2, -M)] },
          { n: 'Beide Ringe gleich schraffiert', w: 'Die Ringe gehören zum selben Lager. Das Gehäuse daneben ist anders gerichtet. Die Rolle schraffiert man nicht.', h: [[x + 1.5, -(l.ri + 1.5)], [x + 1.5, -(l.ra - 2)]], hg: 'B', nicht: 1 },
        ],
        auch: [L('m', x + l.B / 2, -l.F, x + l.B / 2, -l.E)],
        leer: [[x + l.B / 2 - 1, -M - 1.5], [x + 1.5, -(l.F + 2)], [x + 6, -6], [e + 7, -(l.F + 2)], [14, -(l.s + 3)]],
        leerT: 'Rolle, Welle und Luft schraffiert man nicht.',
        schwarz: [[e + 1, -l.ri - 1.5], [e + 1, -(l.ra - 1.5)]],
        beleg: { art: 'norm', text: 'Bauform und Hauptmasse nach Tabellenbuch S. 276. Verschiebung im Lager: Fachkunde Metall, S. 453. Beispiel im Normen-Auszug 2022, S. 526. Vereinfacht: Ringdicken, Borde und Rolle sind gerundete Zeichnungsmasse, Sicherungsringe 2 breit.' },
      };
    },
  }),
  // Referenz: K1063, K1064 (Buchlösung = günstige Seite). Eigene Masse.
  zeichenAufgabe<Anordnung>({
    id: 'zl5', karte: 'lager', stufe: 2, familie: 'fehler',
    title: 'Ungünstige Lagerung günstig zeichnen',
    varianten: [
      { alt: { r: 8, len: 90, lager: [4, 40], rad: [70], b: 12 }, neu: { r: 8, len: 90, lager: [4, 74], rad: [39], b: 12 }, regel: 'Das Rad sitzt zwischen den Lagern. So tragen beide Lager gleich viel.', auf: 'Das Rad ist fliegend gelagert, also ausserhalb der Lager. Lagere es <b>beidseitig</b>. Die Welle bleibt gleich. Beide Lager kommen ganz nach aussen, mit 4 mm Abstand zum Wellenende. Das Rad sitzt genau in der Mitte.', tipp: 'Die Welle ist 90 lang. Die Radmitte liegt bei 45.' },
      { alt: { r: 8, len: 90, lager: [4, 74], rad: [39], b: 12 }, neu: { r: 8, len: 54, lager: [4, 38], rad: [21], b: 12 }, regel: 'Die Lager sitzen nahe am Rad. Die Welle ist kürzer und biegt sich weniger durch.', auf: 'Die Lager sind zu weit vom Rad weg. Rücke sie <b>so nah wie möglich</b> ans Rad. Zwischen Lager und Rad bleiben auf jeder Seite 5 mm. Die Welle wird kürzer: Sie steht aussen 4 mm über die Lager hinaus.', tipp: 'Zähle von links zusammen: 4 + 12 + 5 + 12 + 5 + 12 + 4 = 54.' },
      { alt: { r: 6, len: 90, lager: [4, 30], rad: [66], b: 18 }, neu: { r: 12, len: 90, lager: [4, 62], rad: [78], b: 8 }, regel: 'Fliegend gelagert heisst: Rad nah am Lager, Lager weit auseinander, Welle dick, Rad schmal.', auf: 'Das Rad muss hier <b>fliegend</b> bleiben, also am rechten Wellenende. Die Welle ist 90 lang und wird dicker. Das Rad wird schmaler und endet 4 mm vor dem rechten Wellenende. Das linke Lager sitzt 4 mm vom linken Wellenende. Das rechte Lager rückt nach rechts, bis 4 mm vor das Rad.', tipp: 'Rechne von rechts: 90 − 4 − 8 = 78. Dort beginnt das Rad. Noch 4 mm weiter links endet das Lager.' },
      { alt: { r: 6, len: 90, lager: [4, 39, 74], rad: [24, 58], b: 8 }, neu: { r: 12, len: 90, lager: [4, 74], rad: [24, 58], b: 8 }, regel: 'Zwei Lagerstellen sind statisch bestimmt. Eine dicke Welle ersetzt das dritte Lager.', auf: 'Diese Welle hat <b>drei Lagerstellen</b>. Zeichne sie mit nur zwei Lagern und einer dickeren Welle. Die Welle bleibt 90 lang. Die äusseren Lager bleiben 4 mm vom Wellenende. Die Räder beginnen wie bisher 24 mm und 58 mm vom linken Wellenende.', tipp: 'Welches Lager ist überflüssig? Das mittlere.' },
      { alt: { r: 6, len: 90, lager: [4, 74], rad: [54], b: 8 }, neu: { r: 12, len: 90, lager: [4, 74], rad: [62], b: 8 }, fest: true, regel: 'Bei grossem Lagerabstand gehört das Rad in die Mitte oder nahe an ein Lager. Die dicke Welle biegt sich weniger durch.', auf: 'Der Lagerabstand ist gross und muss so bleiben. Das Rad darf nicht in die Mitte. Rücke es <b>nahe ans rechte Lager</b>, mit 4 mm Abstand, und zeichne die Welle dicker. Die Welle bleibt 90 lang. Die Lager bleiben 4 mm vom Wellenende.', tipp: 'Das rechte Lager beginnt bei 90 − 4 − 12 = 74. Davor 4 mm Luft und dann das Rad.' },
    ],
    text: (p) => `Oben siehst du eine ungünstige Lagerung (kleiner gezeichnet). ${p.auf} Zeichne die günstige Lösung unten, gleich vereinfacht wie das Bild oben. Das linke Wellenende liegt beim roten Kreuz.`,
    tipps: (p) => ['Schalte «Spiegeln» ein. Dann zeichnest du nur die obere Hälfte.', 'Lager vereinfacht: ein Quadrat mit einem freistehenden Kreuz, oben und unten.', p.tipp, 'Die Kanten der Welle laufen durch, auch beim Rad und bei den Lagern. Es gibt keine Schraffur.'],
    fragen: (p) => (p.fest ? [{
      kind: 'choice', k: 'Der Antrieb ist rechts. Welche Lagerstelle wird das Festlager?',
      opts: ['Die rechte, nahe bei Rad und Antrieb', 'Die linke, weit weg von Rad und Antrieb', 'Beide, damit die Welle nicht wandern kann'], a: 0,
      why: [undefined, 'Links kommt das Loslager hin. Das Festlager gehört nahe zum Rad und auf die Antriebsseite.', 'Zwei Festlager verspannen sich, wenn die Welle warm und länger wird.'],
    }] : []),
    mehr: (p) => [`<b>Regel:</b> ${p.regel}`],
    blatt(p) {
      const { r, len, lager, rad, b } = p.neu, R = 32, f = 0.55, Y = -62;
      const alt = p.alt, U = (l: Linie[]) => l.map((q) => ('x1' in q ? { ...q, x1: q.x1 * f, x2: q.x2 * f, y1: Y + q.y1 * f, y2: Y + q.y2 * f } : q));
      const Q = (x: number, k: number) => [...sy(L('b', x, -k, x, -k - 12)), ...sy(L('b', x + 12, -k, x + 12, -k - 12)), ...sy(L('b', x, -k - 12, x + 12, -k - 12))];
      const X = (x: number, k: number) => [...sy(L('b', x + 3, -k - 6, x + 9, -k - 6)), ...sy(L('b', x + 6, -k - 3, x + 6, -k - 9))];
      const D = (x: number, k: number, br: number) => [...sy(L('b', x, -k, x, -R)), ...sy(L('b', x + br, -k, x + br, -R)), ...sy(L('b', x, -R, x + br, -R))];
      const Wl = (k: number, n: number) => [...sy(L('b', 0, -k, n, -k)), L('b', 0, -k, 0, k), L('b', n, -k, n, k)];
      const viele = rad.length > 1;
      return {
        daten: [['Welle', `⌀${2 * r} × ${len}`], ['Lager vereinfacht', 'Quadrat 12 × 12'], ['Kreuz im Lager', '6 × 6, breite Linien, in der Mitte'], [viele ? 'Zwei Räder' : 'Rad', `⌀${2 * R} × ${b}`]],
        box: [-8, -84, 106, 122], snap: 1, sym: 'y', start: [0, 0], info: (x, y) => (y < -40 ? 'ungünstige Lösung' : `von links ${mm(x)} · von Achse ${mm(Math.abs(y))}`),
        geg: U([L('m', -8, 0, alt.len + 8, 0), ...Wl(alt.r, alt.len), ...alt.lager.flatMap((x) => [...Q(x, alt.r), ...X(x, alt.r)]), ...alt.rad.flatMap((x) => D(x, alt.r, alt.b))]),
        text: [[58, -72, 'ungünstig'], [-6, -36, 'günstig']],
        sol: [
          { n: 'Mittellinie', w: 'Welle, Lager und Rad drehen um dieselbe Achse. Die Mittellinie steht auf beiden Seiten über.', s: [L('m', -4, 0, len + 4, 0)] },
          { n: `Welle ⌀${2 * r}`, w: alt.r === r ? (len < alt.len ? 'Die Welle ist kürzer. So biegt sie sich weniger durch.' : 'Die Welle bleibt gleich. Nur die Anordnung ändert sich.') : `Die Welle ist doppelt so dick. Sie biegt sich viel weniger durch.`, s: Wl(r, len) },
          { n: 'Lagerstelle links', w: 'Das Quadrat sitzt oben und unten direkt auf der Welle.', s: Q(lager[0], r) },
          { n: 'Lagerstelle rechts', w: p.regel, s: Q(lager[1], r) },
          { n: 'Kreuze in den Lagern', w: 'Das freistehende, aufrechte Kreuz ist das Zeichen für ein Wälzlager.', s: lager.flatMap((x) => X(x, r)) },
          { n: viele ? 'Beide Räder' : `Rad ⌀${2 * R}`, w: viele ? 'Die Räder bleiben an ihrem Platz. Sie sitzen jetzt zwischen den zwei Lagern.' : 'Das Rad steckt auf der Welle. In diesem Schema laufen die Kanten der Welle durch, wie in einem Schnitt.', s: rad.flatMap((x) => D(x, r, b)) },
        ],
        leerT: 'Das ist ein vereinfachtes Schema. Es hat keine Schraffur.',
        beleg: { art: 'buch', text: 'Gestaltungsbeispiele für Lager (KRBK 2, S. 112 und 113, günstige Seite). Kreuz im Lager nach Tabellenbuch S. 124. Vereinfachtes Schema wie im Buch: ohne Schraffur und ohne Sicherung der Teile. Alle Masse sind eigene Werte.' },
      };
    },
  }),

  // Referenz: K0052, K1093, docs/ZEICHENNORM.md (Drehteile, hohle Teile)
  zeichenAufgabe<Kl>({
    id: 'zl6', karte: 'lager', stufe: 3, familie: 'fehler',
    title: 'Fünf Zeichenfehler an der Laufrolle',
    varianten: [L6206, L6208],
    text: (l) => `Eine Laufrolle dreht mit einem Rillenkugellager ${l.bez} auf einer festen Achse. Der Einbau ist richtig, aber in der Zeichnung stecken <b>fünf Fehler</b>: Zwei Kanten fehlen. Eine Kante ist zu lang. An der Kugel sind zwei Linienstücke zu viel. Eine Linie hat die falsche Linienart. Korrigiere alles und schraffiere dann die beiden Lagerringe. ${SCHRAFFUR} Die leeren Sicherungsringe sind kein Fehler: Schmale Flächen darf man schwärzen, hier ist es freiwillig.`,
    tipps: () => ['Beginne bei der Achse: Welche Linie gehört in die Mitte jedes Drehteils?', 'An jedem Absatz einer Achse läuft eine Kante über den ganzen grösseren Durchmesser.', 'Schau von rechts in die Rolle hinein. Welche Kante liegt hinter der Schnittebene?', 'Im schraffierten Material gibt es keine Kanten. Und die Kugel ist nicht geschnitten, sie liegt vor den Ringkanten.'],
    blatt(l) {
      const x = 16, e = x + l.B, o = l.ra + 14, w = e + 12, c = x + l.B / 2, q = luecke(l);
      return {
        daten: [lagerDaten(l), ['Achse', `⌀${2 * l.s}, abgesetzt auf ⌀${2 * l.ri}`], ['Laufrolle', `⌀${2 * o}, Bohrung ⌀${2 * l.ra}`]],
        box: [-3, -o - 5, w + 9, o + 11], snap: 1, radier: true, info: abAchse,
        geg: [
          L('b', -1, 0, w + 4, 0, { f: 0 }),
          // Achse
          bruch(1, -l.s, 0, 2, 0.8), L('b', 1, -l.s, x, -l.s), L('b', x, -l.ri, e, -l.ri), L('b', e, 0, e, -l.ri), L('b', e, -l.nut, e + 2, -l.nut), L('b', e + 2, 0, e + 2, -l.bn), L('b', e, -l.sr, e + 2, -l.sr), L('b', e + 2, -l.ri, e + 7, -l.ri), L('b', e + 7, 0, e + 7, -l.ri),
          // Rolle
          L('b', 9, -l.s, 9, -o), L('b', 9, -o, w, -o), L('b', w, -l.ra, w, -o), L('b', 9, -l.g, x, -l.g), L('b', x, -l.ra, e, -l.ra), L('b', e + 2, -l.ra, w, -l.ra), L('b', x, -l.ra, x, -o, { f: 3 }),
          L('b', e, -l.bi, e + 2, -l.bi), L('b', e, -l.ra, e, -l.bn), L('b', e, -l.bn, e + 2, -l.bn),
          ...kugellager(l, x), L('b', c - q, -l.i, c + q, -l.i, { f: 4 }), L('b', c - q, -l.a, c + q, -l.a, { f: 4 }),
        ],
        gh: [[12, -(l.ra + 5), 1], [x + 6, -(l.ra + 5), 1]],
        text: [[w - 3, -o + 6, 'Laufrolle', 'end'], [9, -5, 'Achse', 'middle']],
        sol: [
          { n: 'Mittellinie statt breiter Volllinie', w: 'Drehteile bekommen eine Mittellinie. Sie ist schmal und strichpunktiert, keine sichtbare Kante.', s: [L('m', -1, 0, w + 4, 0)] },
          { n: 'Absatzkante der Achse fehlte', w: `Die Schulter ist eine ebene Ringfläche. Ihre Kante läuft über den ganzen grösseren Durchmesser, hier bis zur Mitte.`, s: [L('b', x, 0, x, -l.ri)] },
          { n: 'Kante an der offenen Bohrung fehlte', w: 'Die Rolle ist hohl. Hinter der Schnittebene sieht man den Rand der Bohrung. Rechts von der Achse liegt nichts davor.', s: [L('b', w, 0, w, -l.ra)] },
          { n: 'Kante lief durch das Material', w: 'Die Schulter endet an der Bohrung. Im geschnittenen Material darüber gibt es keine Kante.', s: [] },
          { n: 'Ringkanten liefen durch die Kugel', w: 'Kugeln schneidet man nicht. Man sieht die Kugel ganz, sie verdeckt die Ringkanten.', s: [] },
          { n: 'Beide Lagerringe gleich schraffiert', w: 'Die Ringe gehören zum selben Lager. Die Rolle daneben ist anders gerichtet.', h: ringe(l, x), hg: 'B', nicht: 1 },
        ],
        leer: [[c - 1, -l.m - 1], [x + 4, -7], [5, -7], [e + 9, -l.ra + 3], [12, -(l.s + 3)]],
        leerT: 'Achse und Kugel schneidet man längs nicht. Die offene Bohrung ist Luft.',
        schwarz: [[e + 1, -l.ri - 1], [e + 1, -(l.ra - 1)]],
        beleg: { art: 'norm', text: 'Darstellung nach Normen-Auszug und Tabellenbuch (S. 74, 124, 126, 275). Das Bauteil und die Fehler sind eigene. Vereinfacht: Ringdicken und Kugel, Sicherungsringe 2 breit und gerundet.' },
      };
    },
  }),
  // Referenz: Fachkunde S. 455 Bild 3 (Abzieher am Innenring), Tabellenbuch S. 275 (Einbaumasse), K1065
  zeichenAufgabe<Kl>({
    id: 'zl7', karte: 'lager', stufe: 3, familie: 'fehler',
    title: 'Vier Konstruktionsfehler am Festlager',
    varianten: [L6206, L6208],
    text: (l) => `Das Rillenkugellager ${l.bez} ist ein Festlager. Die Welle dreht, Gehäuse und Deckel stehen still. In der Konstruktion stecken <b>vier Fehler</b>: Das Lager lässt sich nicht abziehen. Der Deckel streift an zwei Stellen, am Innenring und an der Welle. Der Innenring ist auf einer Seite nicht gesichert. Korrigiere mit den richtigen Massen aus der Liste. Den schmalen Sicherungsring darfst du schwärzen, musst aber nicht. Gezeichnet ist die obere Hälfte. Dichtung und Deckelschrauben fehlen.`,
    tipps: (l) => ['Drehende Teile berühren nur den Innenring. Stehende Teile berühren nur den Aussenring.', `Der Abzieher greift hinter den Innenring. Der Bund muss darum kleiner sein als der Innenring aussen (⌀${2 * l.i}).`, 'Zwischen Deckel und drehender Welle muss Luft sein.', 'Die Nut für den Sicherungsring ist schon da.'],
    fragen: () => [{
      kind: 'choice', k: 'Warum muss die Abziehkraft am Innenring angreifen?',
      opts: ['Sonst geht sie durch die Kugeln und schädigt sie', 'Sonst geht sie in das Gehäuse und verbiegt es', 'Sonst geht sie in den Deckel und lockert ihn'], a: 0,
      why: [undefined, 'Der Abzieher stützt sich an der Welle ab, nicht am Gehäuse.', 'Der Deckel ist beim Abziehen schon weg.'],
    }],
    blatt(l) {
      const x = 22, e = x + l.B, T = l.ra + 17, t = l.a + 1, h = e + 12, v = h + 2, w = h + 10, r = l.ri - 3, z = l.i + 3, f = l.sr + 1;
      return {
        daten: [lagerDaten(l), ['Bund richtig', `⌀${2 * l.s}`], ['Deckel innen richtig', `⌀${2 * t}`], ['Deckelbohrung richtig', `⌀${2 * r + 4}`], ['Sicherungsring', `2 breit, aussen ⌀${2 * l.sr}`]],
        box: [-3, -T - 4, w + 14, T + 9], snap: 1, radier: true, info: abAchse,
        geg: [
          L('m', -1, 0, w + 9, 0),
          // Welle mit Bund
          bruch(1, -l.ri, 0, 2, 0.8), L('b', 1, -l.ri, 12, -l.ri), L('b', 12, 0, 12, -l.s), L('b', 12, -l.s, 12, -z, { f: 0 }), L('b', 12, -z, x, -z, { f: 0 }), L('b', x, 0, x, -l.ri),
          L('b', x, -l.ri, e, -l.ri), L('b', e, 0, e, -l.ri), L('b', e, -l.nut, e + 2, -l.nut), L('b', e + 2, 0, e + 2, -l.ri), L('b', e + 2, -l.ri, e + 7, -l.ri), L('b', e + 7, 0, e + 7, -l.ri), L('b', e + 7, -r, w + 6, -r), bruch(w + 6, -r, 0, 2, 0.8),
          // Gehäuse
          L('b', 7, -l.ri, 7, -T), L('b', 7, -l.g, x, -l.g), L('b', x, -l.ra, h, -l.ra), L('b', h, -l.ra, h, -T), bruch(-T, 7, h, 3, 1, true),
          // Deckel
          L('b', e, -f, v, -f, { f: 1 }), L('b', v, -r, v, -f), L('b', h, -l.ra - 12, w, -l.ra - 12), L('b', w, -r, w, -l.ra - 12),
          ...kugellager(l, x),
        ],
        gh: [[11, -(l.ra + 8), 1], [h + 5, -(l.ra + 3), -1], ...ringe(l, x).map(([a, b]): [number, number, 1 | -1] => [a, b, -1])],
        text: [[10, -T + 7, 'Gehäuse'], [h + 2, -l.ra - 14, 'Deckel'], [x + l.B / 2, -6, 'Welle', 'middle']],
        sol: [
          { n: `Bund nur noch ⌀${2 * l.s}`, w: `Der Bund war höher als der Innenring. Jetzt ragt der Innenring über den Bund hinaus. Der Abzieher kann dahinter greifen.`, s: [L('b', 12, -l.s, x, -l.s)] },
          { n: `Deckel innen ⌀${2 * t}`, w: 'Der Deckel steht still, der Innenring dreht. Der Ansatz darf darum nur den Aussenring berühren.', s: [L('b', e, -t, v, -t)] },
          { n: 'Innenkante vom Deckel verlängert', w: `Die Fläche innen im Deckel reicht jetzt bis ⌀${2 * t}.`, s: [L('b', v, -f, v, -t)] },
          { n: `Deckelbohrung ⌀${2 * r + 4} mit Luft zur Welle`, w: 'Die Welle dreht im Deckel. Ohne Spalt reibt sie. In den Spalt kommt keine Schraffur.', s: [L('b', v, -r - 2, w, -r - 2)] },
          { n: 'Sicherungsring in der Nut', w: 'Links hält der Bund den Innenring, rechts der Sicherungsring. So ist der Innenring auf beiden Seiten fest.', s: [L('b', e, -l.sr, e + 2, -l.sr), L('b', e + 2, -l.ri, e + 2, -l.sr)] },
        ],
        leer: [[x + l.B / 2 - 1, -l.m - 1], [x + 5, -11], [e + 9, -l.a], [v + 4, -r - 1]],
        leerT: 'Welle, Kugel und Luft schraffiert man nicht.',
        schwarz: [[e + 1, -l.ri - 1]],
        beleg: { art: 'buch', text: 'Schulterhöhe nach Tabellenbuch S. 275 (h mindestens 2,8 mm bei 6206 und 3,5 mm bei 6208). Ausbau mit Abzieher: Fachkunde Metall, S. 455. Berührung nur am richtigen Ring: KRBK 2, S. 114. Spalt zwischen Deckel und Welle: Normen-Auszug 2022, S. 526. Vereinfacht: Ringdicken und Kugel, Sicherungsring gerundet, Spalt gross gezeichnet, Schraffurabstand überall gleich.' },
      };
    },
  }),
];
