// Bild-Erklärung, Karte «Projektionsmethoden» (av1–av7). Bilder: -bilder.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { feld } from '../bemassung/erklaerung-bilder';
import { anordnung, anordnungBild, richtungen, sinnbilder } from './bilder';
import { ANSICHT, LAGE, LAGE_TEXT, type AnsichtId } from './daten';
import { blattMitSinnbild, blick, marke, raum, sinnMass, sinnWeg } from './erklaerung-bilder';
import { KOERPER, aussenmasse } from './koerper';

type Neben = 'D' | 'SL' | 'SR' | 'U';
const N = (id: AnsichtId) => ANSICHT[id].name, von = (id: AnsichtId) => ANSICHT[id].von;
/** Gegenüberliegende Ansicht: die nächste falsche Antwort. */
const GEGEN: Record<Neben, Neben> = { D: 'U', U: 'D', SL: 'SR', SR: 'SL' };
const SEITE: Record<Neben, string> = { D: 'oben', U: 'unten', SL: 'links', SR: 'rechts' };
const ALLE: AnsichtId[] = ['V', 'D', 'SL', 'SR', 'U'];

/** Ansichten im Bild anordnungBild() gelb tönen. */
const gelb = (b: Bild, k: (typeof KOERPER)[number], meth: 1 | 3, ids: AnsichtId[], alle: AnsichtId[] = ALLE): Bild => {
  const m = 2.1, L = anordnung(k, meth, alle, m, 34), [B, T, H] = aussenmasse(k), x0 = 320 - L.breite / 2;
  return feld(b, ...ids.map((id): [number, number, number, number] => {
    const p = L.pos[id]!;
    return [x0 + p.x - 7, 30 + p.y - 7, (id === 'SL' || id === 'SR' ? T : B) * m + 14, (id === 'D' || id === 'U' ? T : H) * m + 14];
  }));
};

export const PROJEKTION: SchrittMap = {
  av1: (p: { k: number; id: Neben }) => {
    const k = KOERPER[p.k], b: Bild = () => anordnungBild(k, 1, { frage: p.id }), g = GEGEN[p.id];
    return E([
      ['V ist die Vorderansicht. Von dort gehst du aus. Achte darauf, auf welcher Seite von V das «?» steht.', gelb(b, k, 1, ['V'])],
      [`Das «?» liegt ${LAGE_TEXT[LAGE[1][p.id]]}. Bei Methode 1 liegt die Ansicht <b>gegenüber</b> vom Betrachter. Also schaust du von der anderen Seite auf V: <b>${von(p.id)}</b>.`, blick(k, 1, p.id, 1, '?')],
      [`Stell dir das so vor: Du schaust durch das Teil hindurch. Was du ${von(p.id)} siehst, kommt auf ein Blatt <b>hinter</b> dem Teil. Dieses Blatt klappst du neben V.`, blick(k, 1, p.id, 2, p.id)],
      [`Der Blick ${von(p.id)} ergibt die <b>${N(p.id)}</b>. Sie steht beim «?».`, blick(k, 1, p.id, 3)],
      [`Nicht verwechseln: Die ${N(g)} liegt bei Methode 1 ${LAGE_TEXT[LAGE[1][g]]}. Beim «?» stünde sie nur nach Methode 3.`, gelb(b, k, 1, [g])],
    ]);
  },
  av2: (p: { k: number; id: Neben; m: 1 | 3 }) => {
    const k = KOERPER[p.k], a = p.m === 1 ? 3 : 1;
    return E([
      [`Der Pfeil ${p.id} zeigt, von wo du schaust: <b>${von(p.id)}</b>. Gesucht ist der Platz dieser Ansicht auf dem Blatt.`, () => richtungen(k, { V: 'V', [p.id]: p.id })],
      [`Zeichne zuerst V. Der Blick kommt jetzt von ${SEITE[p.id]} auf V.`, blick(k, p.m, p.id, 1)],
      [p.m === 1
        ? 'Regel Methode 1: Die Ansicht liegt <b>gegenüber</b> vom Betrachter. Der Blick geht durch das Teil hindurch auf die andere Seite.'
        : 'Regel Methode 3: Die Ansicht liegt auf <b>der Seite, von der du schaust</b>. Sie steht zwischen dir und dem Teil.', blick(k, p.m, p.id, 2)],
      [`Also liegt die ${N(p.id)} <b>${LAGE_TEXT[LAGE[p.m][p.id]]}</b>. Sie fluchtet mit V: Die gestrichelten Linien verbinden gleiche Kanten.`, blick(k, p.m, p.id, 3)],
      [`Kontrolle: Nach Methode ${a} läge sie genau auf der anderen Seite, ${LAGE_TEXT[LAGE[a][p.id]]}. Das ist hier die Falle.`, blick(k, a, p.id, 3)],
    ]);
  },
  av3: (p: { k: number; id: Neben }) => {
    const k = KOERPER[p.k], b: Bild = () => anordnungBild(k, 3, { frage: p.id }), g = GEGEN[p.id];
    return E([
      ['Lies zuerst die Methode: Hier gilt <b>Methode 3</b>. Suche V und die Seite, auf der das «?» steht.', gelb(b, k, 3, ['V'])],
      ['Regel Methode 3: Die Ansicht steht auf der Seite, <b>von der du schaust</b>. Du musst nichts umdrehen.', blick(k, 3, p.id, 2, '?')],
      [`a) Das «?» liegt ${LAGE_TEXT[LAGE[3][p.id]]}. Also schaust du ${von(p.id)}. Das ist die <b>${N(p.id)}</b>.`, blick(k, 3, p.id, 3)],
      [`Die ${N(g)} wäre es bei Methode 1. Bei Methode 3 liegt sie ${LAGE_TEXT[LAGE[3][g]]}.`, gelb(b, k, 3, [g])],
      ['b) Methode 3 braucht man vor allem <b>in englischsprachigen Ländern, z. B. USA</b>. In Deutschland und fast ganz Europa gilt Methode 1. Welche gilt, zeigt das Sinnbild im Schriftfeld.', blattMitSinnbild(3)],
    ]);
  },
  av4: (p: { r: [1 | 3, 1 | 3] }) => {
    const m = p.r[0], b: Bild = () => sinnbilder(p.r);
    return E([
      ['Das Sinnbild ist selbst eine kleine Zeichnung: ein Kegelstumpf und seine Ansicht mit zwei Kreisen. Schau auf Sinnbild A.', feld(b, [34, 40, 210, 118])],
      ['Beide Kreise sind sichtbar. Also schaut man vom <b>schmalen Ende</b> her. Dort steht der Betrachter.', sinnWeg(m, 1)],
      [m === 1
        ? 'Wo stehen die Kreise? Beim breiten Ende, also <b>gegenüber</b> vom Betrachter. Das ist die Regel von Methode 1.'
        : 'Wo stehen die Kreise? Beim schmalen Ende, also auf <b>der Seite des Betrachters</b>. Das ist die Regel von Methode 3.', sinnWeg(m, 2)],
      [`a) Sinnbild A zeigt die <b>Projektionsmethode ${m}</b>. Sinnbild B zeigt Methode ${p.r[1]}. Eine Methode 2 gibt es nicht.`, marke(b, 'A', true)],
      ['b) Das Sinnbild steht <b>im Schriftfeld oder in dessen Nähe</b>. Es steht nur einmal, denn es gilt für alle Ansichten auf dem Blatt.', blattMitSinnbild(m)],
    ]);
  },
  av5: (p: { h: number }) => {
    const h = fmt(p.h), H = fmt(2 * p.h, 1), d = fmt(0.1 * p.h, 2), b = (Hs = 'H = ?', ds = 'd = ?', g: ('h' | 'H' | 'd')[] = []) => sinnMass({ h: `h = ${h} mm`, H: Hs, d: ds }, g);
    return E([
      [gegGes(`Schrifthöhe ${l(`h = ${h} mm`)}`, `Höhe ${l('H')} und Linienbreite ${l('d')} des Sinnbilds`), b()],
      ['Alles richtet sich nach der Schrift: Das Sinnbild soll neben der Schrift gut lesbar sein. Beide Masse rechnest du aus <b>h</b>.', b('H = ?', 'd = ?', ['h'])],
      [`a) Das Sinnbild ist doppelt so hoch wie die Schrift. ${eq(`H = 2 · h = 2 · ${h} mm`)}`, mitZeilen(b('H = ?', 'd = ?', ['H']), [`H = 2 · ${h} mm`])],
      [`a) ${eq(`H = <b>${H} mm</b>`)}`, mitZeilen(b(`H = ${H} mm`, 'd = ?', ['H']), [`H = ${H} mm`], { resultat: true })],
      [`b) Die Linie ist ein Zehntel der Schrifthöhe breit. Nimm <b>h</b>, nicht H. ${eq(`d = 0,1 · ${h} mm = <b>${d} mm</b>`)}`, mitZeilen(hebe(b(`H = ${H} mm`, `d = ${d} mm`), `d = ${d} mm`), [`d = 0,1 · ${h} mm = ${d} mm`], { resultat: true })],
      [`Kontrolle: H geteilt durch d muss 20 geben, denn 2 : 0,1 = 20. ${eq(`${H} : ${d} = 20`)}. Das stimmt.`, mitZeilen(b(`H = ${H} mm`, `d = ${d} mm`), [`${H} : ${d} = 20`])],
    ]);
  },
  av6: (p: { H: number }) => {
    const h = fmt(p.H / 2, 2), d = fmt(p.H / 20, 2), b = (hs = 'h = ?', ds = 'd = ?', g: ('h' | 'H')[] = []) => sinnMass({ h: hs, H: `H = ${p.H} mm`, d: ds }, g);
    return E([
      [gegGes(`Höhe des Sinnbilds ${l(`H = ${p.H} mm`)}`, `Schrifthöhe ${l('h')} und Linienbreite ${l('d')}`), b()],
      ['Diesmal rechnest du rückwärts. Das Sinnbild ist doppelt so hoch wie die Schrift. Also ist die Schrift <b>halb</b> so hoch wie das Sinnbild.', b('h = ?', 'd = ?', ['H', 'h'])],
      [`a) Umstellen: H = 2 · h, auf beiden Seiten durch 2. ${eq('h = H : 2')}`, mitZeilen(b(), ['H = 2 · h   | : 2', 'h = H : 2'])],
      [`a) ${eq(`h = ${p.H} mm : 2 = <b>${h} mm</b>`)}`, mitZeilen(b(`h = ${h} mm`, 'd = ?', ['h']), [`h = ${p.H} mm : 2 = ${h} mm`], { resultat: true })],
      [`b) Die Linienbreite kommt aus <b>h</b>, nicht aus H. ${eq(`d = 0,1 · ${h} mm = <b>${d} mm</b>`)}`, mitZeilen(hebe(b(`h = ${h} mm`, `d = ${d} mm`), `d = ${d} mm`), [`d = 0,1 · ${h} mm = ${d} mm`], { resultat: true })],
      [`Kontrolle vorwärts: ${eq(`2 · ${h} mm = ${p.H} mm`)}. Das ist die gegebene Höhe. Und ${h} mm ist kleiner als ${p.H} mm. Das passt.`, mitZeilen(b(`h = ${h} mm`, `d = ${d} mm`), [`2 · ${h} mm = ${p.H} mm`])],
    ]);
  },
  av7: (p: { k: number }) => {
    const k = KOERPER[p.k], b: Bild = () => anordnungBild(k, 3, { ids: ['V', 'D', 'SR'], frage: 'SR', titel: 'Zeichnung nach Projektionsmethode 3' });
    return E([
      ['Suche zuerst das Sinnbild im Schriftfeld. Hier steht es für <b>Methode 3</b>. Erst danach liest du die Ansichten.', blattMitSinnbild(3)],
      ['Methode 3 heisst: Die Ansicht steht auf der Seite, von der du schaust. Kontrolle im Bild: Die Draufsicht liegt hier über V.', gelb(b, k, 3, ['D'], ['V', 'D', 'SR'])],
      ['a) Die Ansicht steht rechts. Also schaust du von rechts auf V.', blick(k, 3, 'SR', 2, '?')],
      ['a) Rechts steht die <b>Seitenansicht von rechts</b>. Die Seitenansicht von links stünde nur bei Methode 1 rechts.', blick(k, 3, 'SR', 3)],
      ['b) Die Untersicht siehst du von unten. Bei Methode 3 kommt sie darum <b>unterhalb von V</b>. Oberhalb läge sie bei Methode 1.', blick(k, 3, 'U', 3)],
      ['Liest du die Zeichnung nach der falschen Methode, vertauschst du links und rechts. Das Teil wird spiegelverkehrt gefertigt.', raum(k, { V: 'V', SR: 'SR' })],
    ]);
  },
};
