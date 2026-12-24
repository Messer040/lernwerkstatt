// Bild-Erklärung Ansichten, «Abwechslung» (av37–av40): Gabelstück, Flanschbuchse im Schnitt, nötige Ansichten, Körper vom Telefon.
// Alle Ansichten kommen aus denselben Körpern wie die Aufgaben.
import { C, LB, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ring, strich } from '../bemassung/erklaerung-bilder';
import { tabelle } from '../passungen/bilder';
import { buchse38, gabel, klotz40, kombi39, winkel39, type P37, type P38, type P39, type P40 } from './abwechslung';
import { dreiAnsichten } from './bilder';
import * as H from './erklaerung-bilder';
import { ansicht, type Koerper } from './koerper';

const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const drei = (k: Koerper): Bild => () => dreiAnsichten(k);
/** Linie (u1,v1)–(u2,v2) einer Ansicht im Bild der drei Ansichten. */
const strecke = (k: Koerper, id: H.Drei, u1: number, v1: number, u2: number, v2: number): [number, number, number, number] => [...H.punktIn(k, id, u1, v1), ...H.punktIn(k, id, u2, v2)];

/** Quader mit Sackloch als Vollschnitt, dazu die Draufsicht. */
const klotzSchnitt = (p: P40): Bild => () => {
  const m = 3.2, s = blatt(p.h * m + 60, 'Vorderansicht als Vollschnitt und Draufsicht'), x = 40, y = 44, w = p.b * m, h = p.h * m, r = (p.d / 2) * m, cx = x + w / 2, t = p.tief * m, R = { stroke: C.INK, 'stroke-width': LB.breit };
  s.append(el('path', { d: `M${x},${y} H${cx - r} V${y + t} H${cx + r} V${y} H${x + w} V${y + h} H${x} Z`, fill: ref(s, 'hat'), ...R }));
  line(s, cx - r, y, cx + r, y, R); mittellinie(s, cx, y - 14, cx, y + h + 10);
  const m2 = 2.6, x2 = 420, w2 = p.b * m2, h2 = p.t * m2, r2 = (p.d / 2) * m2;
  s.append(el('rect', { x: x2, y, width: w2, height: h2, fill: '#fff', ...R }), el('circle', { cx: x2 + w2 / 2, cy: y + h2 / 2, r: r2, fill: '#fff', ...R }));
  mittellinie(s, x2 + w2 / 2 - r2 - 10, y + h2 / 2, x2 + w2 / 2 + r2 + 10, y + h2 / 2); mittellinie(s, x2 + w2 / 2, y + h2 / 2 - r2 - 10, x2 + w2 / 2, y + h2 / 2 + r2 + 10);
  txt(s, cx, 22, 'Vollschnitt', { 'font-size': 20, 'text-anchor': 'middle' }); txt(s, x2 + w2 / 2, 22, 'Draufsicht', { 'font-size': 20, 'text-anchor': 'middle' });
  return s;
};

const NAMEN = { V: 'Vorderansicht', D: 'Draufsicht', SL: 'Seitenansicht' } as const;

export const ABWECHSLUNG_S: SchrittMap = {
  av37: (p: P37) => {
    const k = gabel(p), n = p.beide ? 4 : 2, sch = (p.b - p.n) / 2, rx = sch * 1.15 + 9, ry = p.d * 1.15 + 9, z = p.h - 15, bV = ansicht(k, 'D').box;
    const stelle = (x: number) => H.punktIn(k, 'V', x, z);
    const [x1, y1] = stelle(sch / 2), [x2, y2] = stelle(p.b - sch / 2);
    const bohr: Bild = p.beide ? ring(ring(drei(k), x1, y1, rx, ry), x2, y2, rx, ry) : ring(drei(k), x1, y1, rx, ry);
    return E([
      [gegGes(`Quader ${l(`${p.b} × 40 × ${p.h} mm`)}, Nut ${l(`${p.n} mm`)} breit und ${l(`${p.t} mm`)} tief, Bohrung ${l(`⌀${p.d} mm`)} ${p.beide ? 'durch beide Schenkel' : 'nur links'}`, 'Ansicht mit dem Kreis, Strichlinien in V, Volllinien in D, Nutgrund in SL'), H.raum(k, { V: 'V', D: 'D', SL: 'SL' })],
      // eigene Formelzeile: Die automatische würde die Lösung von b) nennen
      [`Formel ohne Zahlen: ${eq('Strichlinien = gebohrte Schenkel · Linien pro Bohrung')}`, H.raum(k, { V: 'V', D: 'D', SL: 'SL' })],
      ['Zeichne zuerst in jeder Ansicht den Umriss des Quaders. Von vorn wird daraus ein U, weil die Nut von vorn nach hinten läuft.', H.raumUndAnsicht(k, 'V', 'V')],
      ['a) Die Bohrung läuft von links nach rechts. Einen Kreis siehst du nur, wenn du in Richtung der Achse schaust. Das ist <b>in der Seitenansicht</b>. Von vorn schaust du quer auf die Achse.', H.raumUndAnsicht(k, 'SL', 'SL', { gelb: true })],
      [`b) Von vorn liegt die Bohrung im Schenkel versteckt. Du siehst oben und unten je eine Strichlinie. ${eq(`${p.beide ? '2 Schenkel' : '1 Schenkel'} · 2 = ${n}`)}. Es sind <b>${n} Strichlinien</b>. Die Nut selbst ist vorn offen, also sichtbar.`, bohr],
      ['c) Von oben schaust du in die Nut. Ihre zwei oberen Kanten sind sichtbar. Das gibt <b>2 breite Volllinien</b>. Der Umriss zählt nicht mit.', strich(drei(k), strecke(k, 'D', sch, bV.v0, sch, bV.v1), strecke(k, 'D', p.b - sch, bV.v0, p.b - sch, bV.v1))],
      [`d) Der Nutgrund liegt ${eq(`${p.h} − ${p.t} = ${l(`${p.h - p.t} mm`)}`)} über der Unterkante. Von links steht der Schenkel davor. Der Nutgrund erscheint also <b>als waagrechte Strichlinie</b>. Eine Volllinie wäre er nur, wenn nichts davor steht.`, strich(drei(k), strecke(k, 'SL', ansicht(k, 'SL').box.u0, p.h - p.t, ansicht(k, 'SL').box.u1, p.h - p.t))],
      ['Kontrolle: Zieh Hilfslinien von der Vorderansicht nach rechts. Nutgrund und Bohrung müssen in der Seitenansicht auf gleicher Höhe liegen.', H.konstruktion(k, 3)],
    ]);
  },

  av38: (p: P38) => {
    const t = buchse38(p), w = (p.d - p.B) / 2, xd = (p.lf + p.tb) / 2, yd = (p.d + p.B) / 4;
    const voll = (ringe?: [number, number, number?][], text?: [string, string]): Bild => H.teilGross(t, 'voll', { ringe, text });
    return E([
      [gegGes(`Flansch ${l(`⌀${p.D} × ${p.lf} mm`)}, Rohr ${l(`⌀${p.d} mm`)}, Länge ${l(`${p.L} mm`)}, Bohrung ${l(`⌀${p.b} mm`)}, von links ${l(`⌀${p.B} mm`)}, ${l(`${p.tb} mm`)} tief`, 'Schnittflächen, Volllinien quer zur Achse, kleinste Wand, Schraffur, Halbschnitt'), H.teilGross(t, 'ansicht')],
      ['a) Denk dir die Buchse der Länge nach halbiert. Die Bohrung geht ganz durch und trennt oben und unten. Es gibt <b>2 Flächen</b>. Flansch und Rohr sind ein Teil, darum liegt keine Linie dazwischen.', voll(undefined, ['Fläche 1', 'Fläche 2'])],
      ['b) Hinter dem Schnitt steht noch die halbe Buchse. Du siehst die Kanten der Bohrung: linke Stirnseite, Absatz, rechte Stirnseite. Das sind <b>3 breite Volllinien</b>.', voll([[0, 0], [p.tb, 0], [p.L, 0]])],
      [`c) Such die dünnste Stelle: aussen klein, innen gross. Der Flansch endet bei ${p.lf} mm, die Erweiterung erst bei ${p.tb} mm. Dazwischen gilt aussen ${l(`⌀${p.d}`)} und innen ${l(`⌀${p.B}`)}.`, voll([[xd, yd], [xd, -yd]])],
      [`c) Der Unterschied der Durchmesser verteilt sich auf oben und unten. Darum durch 2: ${eq(`(${p.d} − ${p.B}) : 2 = ${l(`${fmt(w)} mm`)}`)}.`, res(voll([[xd, yd], [xd, -yd]]), `Wand = (${p.d} − ${p.B}) : 2 = ${fmt(w)} mm`)],
      ['d) Es ist ein einziges Teil. Alle Schnittflächen haben dieselbe Schraffur: <b>oben und unten gleich gerichtet</b>. Gegengleich schraffierst du nur zwei Teile, die sich berühren.', voll([[p.L * 0.72, (p.d + p.b) / 4, 34], [p.L * 0.72, -(p.d + p.b) / 4, 34]])],
      ['e) Beim Halbschnitt ist nur eine Hälfte geschnitten. Die Mittellinie ist die Grenze. <b>Eine Hälfte bleibt Ansicht, ohne Strichlinien</b>, denn die Bohrung siehst du schon in der anderen Hälfte.', H.teilGross(t, 'halb', { gelbHaelfte: 'oben' })],
      [`Kontrolle zu c): Bohrung plus zweimal Wand gibt den Aussen-⌀: ${eq(`${p.B} + 2 · ${fmt(w)} = ${p.d} mm`)}. Hinten ist die Wand dicker: ${eq(`(${p.d} − ${p.b}) : 2 = ${fmt((p.d - p.b) / 2)} mm`)}.`, voll([[xd, yd], [(p.tb + p.L) / 2, (p.d + p.b) / 4]])],
    ]);
  },

  av39: (p: P39) => {
    const k = winkel39(p), r = kombi39(p), ids = ([['V', 'D'], ['V', 'SL'], ['D', 'SL'], ['V', 'D', 'SL']] as H.Drei[][])[r], N = ids.length;
    const Z: [string, string, string, string][] = [['L-Form', 'ja', '–', '–'], ['Bohrungen im Fuss', '–', 'ja', '–'], ['Fussecken', '–', 'ja', '–'], ['Bohrung in der Wand', '–', '–', 'ja'], ['Wandecken', '–', '–', 'ja']];
    const zeilen = Z.filter((_, i) => i === 0 || (i < 3 ? p.f : p.w)), kopf = ['Form sichtbar?', 'V', 'D', 'SL'];
    const tab: Bild = () => tabelle('Wo sieht man die wahre Form?', [kopf, ...zeilen], [270, 110, 110, 110]);
    const text = r === 3 ? 'alle drei Ansichten' : ids.map((i) => NAMEN[i]).join(' und ');
    return E([
      [gegGes('Winkel mit Fuss und Wand, Tabelle: welches Merkmal zeigt wo seine Form', 'kleinste Anzahl Ansichten, welche Ansichten, warum nicht alle sechs'), H.raum(k, { V: 'V', D: 'D', SL: 'SL' })],
      ['Lies die Tabelle Zeile für Zeile. Wichtig ist nur «Form sichtbar». «Nur Kante» und «gestrichelt» zählen nicht. Hier steht dafür kurz «ja».', tab],
      ['Die Dicke von Fuss und Wand siehst du nur von vorn. Dort erkennst du das L. Die Vorderansicht brauchst du also.', H.raumUndAnsicht(k, 'V', 'V', { gelb: true })],
      [p.f ? 'Schau von oben auf den Fuss: Die Bohrungen sind Kreise, die Ausklinkungen haben ihre wahre Form. Die Draufsicht brauchst du.' : 'Schau von oben auf den Fuss: Er hat weder Bohrung noch Ausklinkung. Die Draufsicht zeigt keine neue Form. Du lässt sie weg.', H.raumUndAnsicht(k, 'D', 'D', { gelb: !!p.f })],
      [p.w ? 'Schau von links auf die Wand: Die Bohrung ist ein Kreis, die Ausklinkungen haben ihre wahre Form. Die Seitenansicht brauchst du.' : 'Schau von links auf die Wand: Sie ist ein volles Rechteck. Die Seitenansicht zeigt keine neue Form. Du lässt sie weg.', H.raumUndAnsicht(k, 'SL', 'SL', { gelb: !!p.w })],
      [`a) und b) Du brauchst <b>${N} Ansichten</b>: <b>${text}</b>. ${r === 3 ? 'Lässt du eine weg, fehlt mindestens eine Form.' : 'Die dritte wiederholt nur, was schon klar ist.'}`, () => dreiAnsichten(k, { ids })],
      ['c) Der Normen-Auszug sagt: nur so viele Ansichten wie nötig. <b>Unnötige Wiederholungen soll man vermeiden.</b> Verboten sind mehr als drei Ansichten aber nicht. Manchmal braucht es sie.', H.dreiGelb(drei(k), k, ...ids)],
      [`Kontrolle: Geh nochmals durch die Tabelle. Jede Zeile hat ein «ja» bei ${ids.join(', ').replace(/, ([^,]*)$/, ' oder $1')}. Es fehlt also keine Form.`, tab],
    ]);
  },

  av40: (p: P40) => {
    const k = klotz40(p), durch: Koerper = { ...klotz40({ ...p, tief: p.h }), id: 'klotz-durch', name: 'Klotz mit Durchgangsloch' }, bo = p.h - p.tief, m = p.b / 2;
    const [gx, gy] = H.punktIn(k, 'V', m, bo), [dx, dy] = H.punktIn(k, 'D', m, (ansicht(k, 'D').box.v0 + ansicht(k, 'D').box.v1) / 2);
    const rand: [number, number, number, number] = strecke(k, 'V', m, 0, m, bo);
    return E([
      [gegGes(`V ${l(`${p.b} × ${p.h} mm`)}, D ${l(`${p.b} × ${p.t} mm`)} mit Kreis ${l(`⌀${p.d}`)}, Strichlinien ${l(`${p.tief} mm`)} lang ab der oberen Kante`, 'Körper, Dicke des Bodens, Draufsicht beim Durchbohren, Zeichnung ohne Strichlinien'), drei(k)],
      ['a) Beginn mit der Draufsicht. Der Kreis ist eine breite Volllinie, du siehst ihn von oben. Die Achse steht also senkrecht. Oben ist ein Loch oder ein Zapfen.', ring(drei(k), dx, dy, p.d * 1.15 + 12)],
      ['a) Jetzt die Vorderansicht. Strichlinien liegen im Innern, also ist es ein Loch und kein Zapfen. Es endet vor der unteren Kante. Ein Durchgangsloch ginge bis unten.', ring(drei(k), gx, gy, p.d * 1.15 + 16, 22)],
      ['a) Setz alles zusammen: Es ist ein <b>Quader mit Sackloch von oben</b>. Von unten gebohrt, wäre der Kreis in der Draufsicht gestrichelt.', H.raum(k, {})],
      [`b) Unter dem Loch bleibt der Boden stehen. Rechne mit der Höhe, nicht mit der Tiefe des Quaders: ${eq(`${p.h} − ${p.tief} = ${l(`${bo} mm`)}`)}.`, res(strich(drei(k), rand), `Boden = ${p.h} − ${p.tief} = ${bo} mm`)],
      ['c) Bohrst du ganz durch, liegt die untere Kante genau unter der oberen. Von oben ändert sich <b>nichts, sie bleibt genau gleich</b>. Ein zweiter Kreis käme nur bei einem anderen ⌀.', H.vergleich(k, durch, 'D', ['Sackloch', 'durchgebohrt'])],
      ['d) Verdeckte Kanten verschwinden, wenn du das Teil aufschneidest. Zeichne die <b>Vorderansicht als Vollschnitt</b>. Das Loch liegt dann offen, seine Kanten sind breite Volllinien. Eine halbe Ansicht nützt nichts.', klotzSchnitt(p)],
      [`Kontrolle: Loch und Boden geben zusammen die Höhe: ${eq(`${p.tief} + ${bo} = ${p.h} mm`)}. In der Vorderansicht siehst du beide Stücke übereinander.`, H.raumUndAnsicht(k, 'V', 'V')],
    ]);
  },
};
