// Bild-Erklärung, Karten «Ansichten lesen» und «Ansichten wählen und kennzeichnen» (av8–av17). Bilder: -bilder.
import { C, el, line, ref } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bild, bogen, feld, ring, wort, zahl } from '../bemassung/erklaerung-bilder';
import { ansichtKandidaten, slKandidaten } from './aufgaben';
import { axoTafel, blickWahl, dreiAnsichten, ergaenzen, pfeilmethode, quaderMasse, waehleAnsicht, welcherKoerper } from './bilder';
import { ANSICHT, AXO, KENN_FAKTOR, naechsteStufe, type AnsichtId, type AxoId } from './daten';
import { ABC, SEH, dreiGelb, ersteAbweichung, konstruktion, marke, punktIn, raum, raumUndAnsicht, vergleich, type Drei } from './erklaerung-bilder';
import { KOERPER, ansicht, aussenmasse } from './koerper';

type K = (typeof KOERPER)[number];
const N = (id: AnsichtId) => ANSICHT[id].name;

// ---------- av10: Fluchtlinie zur Nachbaransicht ----------
/** Nachbaransicht mit der gleichen Lage wie die Linie idx in id, dazu die Punkte der Fluchtlinie. */
function flucht(k: K, id: Drei, idx: number) {
  const a = ansicht(k, id), q = a.linien[idx], senk = Math.abs(q.u1 - q.u2) < 1e-6;
  const nach: Drei = id === 'V' ? (senk ? 'D' : 'SL') : id === 'D' ? (senk ? 'V' : 'SL') : senk ? 'D' : 'V';
  const w = senk ? q.u1 : q.v1, b = ansicht(k, nach), bs = b.box;
  // Koordinate in der Nachbaransicht: Tiefe wechselt zwischen D (oben = hinten) und SL (rechts = vorn)
  const tiefe = (id === 'D' && nach === 'SL') || (id === 'SL' && nach === 'D');
  const y = id === 'D' ? w - a.box.v0 : a.box.u1 - w;
  const w2 = tiefe ? (nach === 'SL' ? bs.u1 - y : bs.v0 + y) : w;
  const senk2 = nach === 'SL' ? tiefe : nach === 'D' ? !tiefe : senk;
  return { nach, senk, w, w2, senk2, tiefe, mass: tiefe ? 'Tiefe' : senk ? 'Breite' : 'Höhe' };
}
const fluchtBild = (k: K, id: Drei, idx: number, mit: boolean): Bild => dazu(() => dreiAnsichten(k, mit ? { hervor: { id, idx } } : { ohne: { id, idx } }), (s) => {
  const F = flucht(k, id, idx), o = { stroke: '#e0b400', 'stroke-width': 4, opacity: 0.85, 'stroke-dasharray': '9 5' };
  const rand = (v: Drei, w: number, senk: boolean): [[number, number], [number, number]] => {
    const b = ansicht(k, v).box;
    return senk ? [punktIn(k, v, w, b.v1), punktIn(k, v, w, b.v0)] : [punktIn(k, v, b.u0, w), punktIn(k, v, b.u1, w)];
  };
  const [a1, a2] = rand(id, F.w, F.senk), [b1, b2] = rand(F.nach, F.w2, F.senk2);
  if (!F.tiefe) {
    if (F.senk) line(s, a1[0], Math.min(a1[1], b1[1]) - 6, a1[0], Math.max(a2[1], b2[1]) + 6, o);
    else line(s, Math.min(a1[0], b1[0]) - 6, a1[1], Math.max(a2[0], b2[0]) + 6, a1[1], o);
    return;
  }
  // Tiefe: von D waagrecht zur 45°-Linie, dann senkrecht nach SL
  const [dl] = id === 'D' ? [a1] : [b1], sl = id === 'D' ? b1 : a1;
  line(s, dl[0] - 6, dl[1], sl[0], dl[1], o); line(s, sl[0], dl[1], sl[0], sl[1] - 6, o);
  line(s, sl[0] - 24, dl[1] - 24, sl[0] + 24, dl[1] + 24, { stroke: C.GRAU, 'stroke-width': 1.8 }); wort(s, sl[0] + 28, dl[1] + 30, '45°');
});

// ---------- av13: Achsen gross ----------
const RAD = Math.PI / 180;
/** Würfel mit Winkeln und Längen der Achsen. */
const axoGross = (art: AxoId): Bild => bild(300, `${AXO[art].name}: Winkel und Längen`, (s) => {
  const A = AXO[art], links = art === 'iso' || art === 'di', c = 122, q = c * A.k;
  const ex = [Math.cos(A.w1 * RAD), -Math.sin(A.w1 * RAD)], ey = [(links ? -1 : 1) * Math.cos(A.w2 * RAD), -Math.sin(A.w2 * RAD)];
  const P = (x: number, y: number, z: number) => [x * c * ex[0] + y * q * ey[0], x * c * ex[1] + y * q * ey[1] - z * c];
  const ec = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map((e) => P(e[0], e[1], e[2]));
  const x0 = 320 - (Math.min(...ec.map((e) => e[0])) + Math.max(...ec.map((e) => e[0]))) / 2, y0 = 268;
  const fl = (i: number[], fill: string) => s.append(el('path', { d: 'M' + i.map((j) => `${(x0 + ec[j][0]).toFixed(1)},${(y0 + ec[j][1]).toFixed(1)}`).join(' L') + ' Z', fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  fl(links ? [0, 3, 7, 4] : [1, 2, 6, 5], '#8eb2d9'); fl([4, 5, 6, 7], '#e4edf7'); fl([0, 1, 5, 4], '#b7d0ea');
  const e = links ? 0 : 1, xe = x0 + ec[e][0], ye = y0 + ec[e][1];
  line(s, xe - (links ? 170 : 0), ye, xe + 190, ye, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  const winkel = (w: number, r: boolean) => {
    const R = 92; bogen(s, xe, ye, R, r ? 0 : 180, r ? w : 180 - w, { stroke: C.L, 'stroke-width': 1.8 });
    zahl(s, xe + (r ? 1 : -1) * (R + 24), ye - Math.max(10, (R + 24) * Math.tan((w / 2) * RAD)) + 6, `${w}°`, { 'font-size': 20 });
  };
  if (links) { winkel(A.w1, true); winkel(A.w2, false); } else winkel(A.w2, true);
  const p1 = x0 + (ec[4][0] + ec[7][0]) / 2, p2 = y0 + (ec[4][1] + ec[7][1]) / 2;
  zahl(s, links ? x0 + ec[7][0] - 14 : p1 - 18, links ? p2 + 6 : p2 - 12, A.k === 1 ? 'Tiefe ganz' : 'Tiefe halb', { 'text-anchor': 'end', 'font-size': 19 });
});
const AXO_SATZ: Record<AxoId, string> = {
  iso: 'Beide Achsen sind gleich steil, je 30°. Breite, Tiefe und Höhe sind gleich lang gezeichnet. Darum sieht der Würfel nach beiden Seiten gleich aus.',
  di: 'Die Breite ist fast waagrecht (7°). Die Tiefe geht steil weg (42°) und ist nur halb so lang gezeichnet.',
  kav: 'Die Vorderfläche ist ein echtes Quadrat, die Bohrung ein echter Kreis. Die Tiefe geht unter 45° weg, in <b>voller</b> Länge. Der Würfel wirkt zu tief.',
  kab: 'Die Vorderfläche ist ein echtes Quadrat, die Bohrung ein echter Kreis. Die Tiefe geht unter 45° weg, aber nur <b>halb</b> so lang.',
};
const AXO_NAH: Record<AxoId, AxoId> = { iso: 'di', di: 'iso', kav: 'kab', kab: 'kav' };

// ---------- av15, av16: Orte im Bild pfeilmethode() ----------
const pfeilOrt = (k: K, von: 'SL' | 'SR' | 'D') => {
  const m = 2.3, [B, T, H] = aussenmasse(k), w = B * m, h = H * m, wa = (von === 'D' ? B : T) * m, ha = (von === 'D' ? T : H) * m, xA = 590 - wa, cy = 110 + h / 2;
  const bu = von === 'SL' ? [50, cy - 22] : von === 'SR' ? [132 + w, cy - 22] : [90 + w / 2 + 22, 52];
  return { bu: bu as [number, number], oben: [xA + wa / 2, 144] as [number, number], A: [xA - 8, 162, wa + 16, ha + 16] as [number, number, number, number], V: [82, 102, w + 16, h + 16] as [number, number, number, number] };
};

export const LESEN: SchrittMap = {
  av8: (p: { k: number; g: Drei; w: number[] }) => {
    const k = KOERPER[p.k], c = ansichtKandidaten(k, p.g), t = ABC[p.w.indexOf(0)], b: Bild = () => waehleAnsicht(k, p.g, p.w.map((i) => c[i].a));
    // Spiegelbild zuerst: die nächste falsche Antwort
    const nah = p.w.find((i) => i > 0 && c[i].why.startsWith('Gespiegelt')) ?? p.w.find((i) => i > 0)!;
    return E([
      [`Der Pfeil ${p.g} zeigt, wie du schaust: ${ANSICHT[p.g].von}. Stell dir das Teil auf dem Tisch vor und schau in Pfeilrichtung.`, raum(k, { [p.g]: p.g })],
      [p.g === 'V' ? 'Von vorn siehst du <b>Breite und Höhe</b>. Die Tiefe siehst du nicht.' : p.g === 'D' ? 'Von oben siehst du <b>Breite und Tiefe</b>. Vorn am Teil liegt in der Draufsicht unten.' : 'Von links siehst du <b>Tiefe und Höhe</b>. Vorn am Teil liegt in dieser Ansicht rechts.', raum(k, { [p.g]: p.g }, p.g === 'V' ? ['B', 'H'] : p.g === 'D' ? ['B', 'T'] : ['T', 'H'])],
      [SEH[k.id][p.g], raumUndAnsicht(k, p.g, p.g, { gelb: true })],
      [`Genau so sieht <b>Bild ${t}</b> aus. Das ist die ${N(p.g)}.`, marke(b, t, true)],
      [`Bild ${ABC[p.w.indexOf(nah)]} passt nicht. ${c[nah].why}`, marke(b, ABC[p.w.indexOf(nah)], false)],
    ]);
  },
  av9: (p: { k: number; w: number[] }) => {
    const k = KOERPER[p.k], c = slKandidaten(k), t = ABC[p.w.indexOf(0)], b: Bild = () => ergaenzen(k, p.w.map((i) => c[i].a));
    const nah = p.w.find((i) => i > 0 && /Gespiegelt/.test(c[i].why)) ?? p.w.find((i) => i > 0)!, u = ABC[p.w.indexOf(nah)];
    return E([
      ['V zeigt Breite und Höhe. D zeigt Breite und Tiefe. Die Seitenansicht zeigt <b>Tiefe und Höhe</b>. Beides ist also schon da, du musst es nur übertragen.', konstruktion(k, 0)],
      ['Höhen aus V: Ziehe von jeder Kante in V eine waagrechte Linie nach rechts. Auf diesen Höhen liegen die Kanten der Seitenansicht.', konstruktion(k, 1)],
      ['Tiefen aus D: Ziehe jede Kante waagrecht bis zur 45°-Linie, dann senkrecht nach oben. So wird <b>unten in D</b> (vorn) zu <b>rechts in SL</b>.', konstruktion(k, 2)],
      ['Verbinde die Schnittpunkte. Prüfe jede Kante: Von links sichtbar wird eine breite Volllinie. Verdeckt wird eine schmale Strichlinie.', konstruktion(k, 3)],
      [SEH[k.id].SL, raumUndAnsicht(k, 'SL', 'SL', { gelb: true })],
      [`Das ist <b>Bild ${t}</b>. Bild ${u} ist falsch. ${c[nah].why}`, marke(marke(b, t, true, 24), u, false, 24)],
    ]);
  },
  av10: (p: { k: number; id: Drei; idx: number }) => {
    const k = KOERPER[p.k], F = flucht(k, p.id, p.idx), q = ansicht(k, p.id).linien[p.idx], sicht = q.art === 'sicht', b: Bild = () => dreiAnsichten(k, { ohne: { id: p.id, idx: p.idx } });
    const zeigt: Record<string, string> = { Breite: 'V und D haben die gleiche Breite', Höhe: 'V und SL haben die gleiche Höhe', Tiefe: 'D und SL haben die gleiche Tiefe' };
    return E([
      ['Jede Kante am Teil kommt in mehreren Ansichten vor. Vergleiche immer zwei Ansichten: V und D (Breite), V und SL (Höhe), D und SL (Tiefe).', b],
      [`Schau auf die Fluchtlinie. ${zeigt[F.mass]}. In der ${N(F.nach)} liegt an dieser Stelle etwas: eine Kante oder das Ende einer Kante.`, fluchtBild(k, p.id, p.idx, false)],
      [`a) Folge der Fluchtlinie in die <b>${N(p.id)}</b>. Dort ist an dieser Stelle nichts gezeichnet. Hier fehlt die Linie.`, dreiGelb(fluchtBild(k, p.id, p.idx, false), k, p.id)],
      [`b) Welche Linie? Schau ${ANSICHT[p.id].von} auf das Teil. ${sicht ? 'Vor dieser Kante liegt kein Material. Du siehst sie.' : 'Vor dieser Kante liegt Material. Du siehst sie nicht.'}`, raum(k, { [p.id]: p.id })],
      [`b) Also ist es eine <b>${sicht ? 'sichtbare Kante, breite Volllinie' : 'verdeckte Kante, schmale Strichlinie'}</b>. ${sicht ? 'Eine Strichlinie wäre nur richtig, wenn Material davor läge.' : 'Eine Volllinie wäre nur richtig, wenn die Kante vorn läge.'}`, () => dreiAnsichten(k, { hervor: { id: p.id, idx: p.idx } })],
    ]);
  },
  av11: (p: { b: number; h: number; t: number }) => {
    const m = Math.min(2.2, 150 / Math.max(p.b, p.h + p.t)), g = 64, x0 = 320 - (p.b * m + g + p.t * m) / 2 + 10, y0 = 64, xS = x0 + p.b * m + g, yD = y0 + p.h * m + g;
    const b: Bild = () => quaderMasse(p.b, p.h, p.t), fl = { stroke: C.L, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' };
    const oben: Bild = (): SVGSVGElement => { const s = b(), q = Array.from(s.querySelectorAll('text')).filter((e) => e.textContent === '?'); q[0].textContent = `${p.t}`; return s; };
    const beide: Bild = () => { const s = oben(), q = Array.from(s.querySelectorAll('text')).filter((e) => e.textContent === '?'); q[0].textContent = `${p.h}`; return s; };
    const hoeh = (q: Bild): Bild => dazu(q, (s) => [y0, y0 + p.h * m].forEach((y) => line(s, x0 + p.b * m + 3, y, xS - 3, y, fl)));
    const tief = (q: Bild): Bild => dazu(q, (s) => {
      line(s, xS - 10, yD - 10, xS + p.t * m + 12, yD + p.t * m + 12, { stroke: C.GRAU, 'stroke-width': 1.6 });
      for (const t of [0, p.t * m]) { line(s, x0 + p.b * m + 3, yD + t, xS + t, yD + t, fl); line(s, xS + t, yD + t, xS + t, y0 + p.h * m + 3, fl); }
    });
    return E([
      [gegGes(`Breite ${l(`${p.b} mm`)}, Höhe ${l(`${p.h} mm`)}, Tiefe ${l(`${p.t} mm`)}`, 'Breite und Höhe der Seitenansicht von links'), b],
      ['Von links siehst du die Seitenfläche. Sie hat zwei Masse: die <b>Tiefe</b> und die <b>Höhe</b> des Quaders. Die Breite siehst du von links nicht.', raum({ id: 'q', name: 'Quader', plus: [[0, p.b, 0, p.t, 0, p.h]] }, { SL: 'SL' }, ['T', 'H'])],
      ['a) Die Tiefe steht in der Draufsicht. Übertrage sie über die 45°-Linie nach oben in die Seitenansicht.', hebe(tief(b), String(p.t))],
      [`a) Breite der Seitenansicht = Tiefe aus D. Also ${eq(`<b>${p.t} mm</b>`)}`, mitZeilen(tief(oben), [`Breite SL = Tiefe = ${p.t} mm`], { resultat: true })],
      [`b) Die Höhe steht in V. V und Seitenansicht fluchten waagrecht. ${eq(`Höhe = <b>${p.h} mm</b>`)}`, mitZeilen(hoeh(beide), [`Höhe SL = Höhe V = ${p.h} mm`], { resultat: true })],
      [`Kontrolle: Die ${p.b} mm kommen in der Seitenansicht nicht vor. Die Breite des Quaders zeigen nur V und D. Das passt.`, hebe(beide, String(p.b))],
    ]);
  },
  av12: (p: { k: number; ord: number[] }) => {
    const k = KOERPER[p.k], c = [k, ...k.varianten], t = ABC[p.ord.indexOf(0)], b: Bild = () => welcherKoerper(k, p.ord.map((i) => c[i]));
    const falsch = p.ord.map((i, n) => ({ i, n })).filter((x) => x.i > 0), erste = falsch[0], id = ersteAbweichung(k, c[erste.i]);
    const drei: Bild = () => dreiAnsichten(k), alle = falsch.reduce((q, x) => marke(q, ABC[x.n], false, 26), b);
    return E([
      ['Bau das Teil im Kopf zusammen. Beginne mit der Vorderansicht. Nimm danach die Draufsicht und zuletzt die Seitenansicht dazu.', drei],
      [`V: ${SEH[k.id].V}`, dreiGelb(drei, k, 'V')],
      [`D: ${SEH[k.id].D}`, dreiGelb(drei, k, 'D')],
      [`SL: ${SEH[k.id].SL}`, dreiGelb(drei, k, 'SL')],
      [`Alle drei Ansichten passen nur zu <b>Körper ${t}</b>.`, marke(b, t, true, 26)],
      [`Vergleich mit Körper ${ABC[erste.n]}: Seine ${N(id)} sieht anders aus als die gezeichnete.`, vergleich(k, c[erste.i], id, ['gezeichnet', `Körper ${ABC[erste.n]}`])],
      [`So fallen alle drei falschen durch: ${falsch.map((x) => `${ABC[x.n]} in der ${N(ersteAbweichung(k, c[x.i]))}`).join(', ')}. Eine falsche Ansicht genügt.`, alle],
    ]);
  },
  av13: (p: { ord: number[]; z: number }) => {
    const ids = Object.keys(AXO) as AxoId[], art = ids[p.z], n = AXO_NAH[art], b: Bild = () => axoTafel(p.ord.map((i) => ids[i])), t = ABC[p.ord.indexOf(p.z)], u = ABC[p.ord.indexOf(ids.indexOf(n))];
    return E([
      ['Alle vier Bilder zeigen den gleichen Würfel. Achte auf zwei Dinge: Wie steil laufen die Kanten? Wie lang ist die Tiefe gezeichnet?', b],
      ['Erste Frage: Ist die Vorderfläche ein echtes Quadrat und die Bohrung ein echter Kreis? Wenn ja, ist es Kavalier oder Kabinett. Wenn nein, isometrisch oder dimetrisch.', b],
      [`a) ${AXO[art].name}: ${AXO_SATZ[art]}`, axoGross(art)],
      [`a) Das ist <b>Bild ${t}</b>. Ähnlich ist Bild ${u}, aber dort gilt: ${n === 'iso' || n === 'di' ? 'die Winkel sind anders' : `die Tiefe ist ${AXO[n].k === 1 ? 'ganz' : 'halb'} gezeichnet`}. Der Name dort ist «${AXO[n].name}».`, marke(marke(b, t, true, 26), u, false, 26)],
      ['b) Isometrisch: Breite und Tiefe laufen beide unter 30° zur Waagrechten, also <b>30° und 30°</b>. 7° und 42° gehören zur dimetrischen Projektion.', axoGross('iso')],
    ]);
  },
  av14: (p: { k: number; nr: number[] }) => {
    const k = KOERPER[p.k], nr = p.nr.map(String) as [string, string, string], b: Bild = () => blickWahl(k, nr);
    const lager = k.id === 'lagerbock';
    return E([
      ['Schau das Teil aus jeder Pfeilrichtung an. Frage dich: Wo erkenne ich sofort, was es für ein Teil ist?', b],
      [`Pfeil ${nr[0]}: Von vorn siehst du ${lager ? 'das umgekehrte T und die Bohrung als Kreis' : 'das L, also die typische Form vom Winkel'}.`, raumUndAnsicht(k, 'V', nr[0])],
      [`Pfeil ${nr[1]}: Von links siehst du nur ${lager ? 'zwei Rechtecke. Die Bohrung ist verdeckt' : 'ein Rechteck. Platte und Bohrung sind verdeckt'}.`, raumUndAnsicht(k, 'SL', nr[1])],
      [`Pfeil ${nr[2]}: Von oben siehst du ein Rechteck mit ${lager ? 'zwei Kanten' : 'einer Kante und einem Kreis'}. Wie hoch das Teil ist, siehst du nicht.`, raumUndAnsicht(k, 'D', nr[2])],
      [`a) Nimm <b>Pfeil ${nr[0]}</b> für die Vorderansicht. b) <b>Sie zeigt die meisten Informationen.</b> Man nennt sie die aussagefähigste Ansicht.`, raumUndAnsicht(k, 'V', 'V', { gelb: true })],
      ['Die grösste Fläche ist kein Grund. Es zählt nur, wie viel du über die Form erfährst. Verdeckte Kanten sollst du möglichst vermeiden.', () => dreiAnsichten(k)],
    ]);
  },
  av15: (p: { k: number; von: 'SL' | 'SR' | 'D'; b: string }) => {
    const k = KOERPER[p.k], b: Bild = () => pfeilmethode(k, p.von, p.b), o = pfeilOrt(k, p.von);
    return E([
      ['Hier gibt es keine feste Lage wie bei Methode 1. Darum braucht es zwei Hinweise: einen Pfeil und einen Buchstaben. Suche beide im Bild.', b],
      [`Der Bezugspfeil zeigt die Blickrichtung: Du schaust ${ANSICHT[p.von].von} auf die Hauptansicht.`, ring(b, ...o.bu, 44, 40)],
      [`a) Der gleiche Buchstabe ${p.b} steht <b>unmittelbar oberhalb der Ansicht</b>. So findest du die Ansicht zum Pfeil.`, ring(b, ...o.oben, 26, 26)],
      ['b) Beim Pfeil steht der Buchstabe <b>senkrecht, oberhalb oder rechts vom Pfeil</b>. Er dreht sich nie mit dem Pfeil. So liest du ihn ohne Drehen vom Blatt.', ring(b, ...o.bu, 26, 26)],
      ['c) Die Ansicht darf <b>beliebig zur Hauptansicht</b> liegen. Pfeil und Buchstabe sagen schon alles. «Nur so wie bei Methode 1» wäre falsch, denn dafür bräuchte es keinen Pfeil.', feld(b, o.A)],
    ]);
  },
  av16: (p: { h: number }) => {
    const h = fmt(p.h), r = fmt(KENN_FAKTOR * p.h, 2), n = fmt(naechsteStufe(p.h)), k = KOERPER[4], b: Bild = () => pfeilmethode(k, 'SL', 'A'), o = pfeilOrt(k, 'SL');
    const mitH = (t: string): Bild => dazu(b, (s) => {
      const [x, y] = o.oben; line(s, x + 20, y - 13, x + 46, y - 13); line(s, x + 20, y + 12, x + 46, y + 12);
      line(s, x + 38, y - 40, x + 38, y - 13, { 'marker-end': ref(s, 'D') }); line(s, x + 38, y + 40, x + 38, y + 12, { 'marker-end': ref(s, 'D') });
      zahl(s, x + 34, y - 46, t, { 'text-anchor': 'middle' });
    });
    return E([
      [gegGes(`normale Schrift ${l(`h = ${h} mm`)}`, 'kleinste Höhe der Kennbuchstaben, passende Schrifthöhe, Länge der Bezugspfeile'), mitH('h_K = ?')],
      ['Der Kennbuchstabe muss auffallen. Darum ist er grösser als die übrige Schrift, mindestens um den Faktor √2. Das ist rund 1,41.', ring(ring(b, ...o.oben, 26, 26), ...o.bu, 26, 26)],
      [`a) ${eq(`h<sub>K</sub> = √2 · ${h} mm = <b>${r} mm</b>`)}`, mitZeilen(mitH(`${r} mm`), [`h_K = √2 · ${h} mm = ${r} mm`], { resultat: true })],
      [`b) Diese Höhe gibt es nicht als Schrift. Nimm die nächste Stufe der Reihe: 2,5 · 3,5 · 5 · 7 · 10 mm. Also ${eq(`<b>${n} mm</b>`)}`, mitZeilen(mitH(`${n} mm`), ['2,5 · 3,5 · 5 · 7 · 10', `nach ${h} kommt ${n} mm`], { resultat: true })],
      [`c) Der Bezugspfeil ist so lang wie der Kennbuchstabe hoch ist: <b>${n} mm</b>. Der Pfeilwinkel ist 30°.`, mitZeilen(ring(b, 66, 110 + 45 * 2.3 / 2, 30, 20), [`Pfeillänge = ${n} mm`], { resultat: true })],
      [`Kontrolle: ${n} mm ist nicht kleiner als ${r} mm. Die Stufe ${h} mm wäre zu klein, sie ist nur so hoch wie die normale Schrift.`, mitZeilen(mitH(`${n} mm`), [`${n} mm ≥ ${r} mm`])],
    ]);
  },
  av17: (p: { k: number }) => {
    const k = KOERPER[p.k], b: Bild = () => dreiAnsichten(k), w = k.id === 'winkel';
    const [cx, cy] = punktIn(k, 'D', ...(w ? [40, 20] : [30, 10]) as [number, number]);
    return E([
      ['Stell zu jeder Ansicht die gleiche Frage: Was erfahre ich nur hier? Was weiss ich schon aus einer anderen Ansicht?', b],
      [`V zeigt die Form: ${w ? 'das L mit Breite, Höhe und Wanddicke' : 'Breite und Höhe und die Höhe der Stufe'}. V brauchst du als Hauptansicht.`, dreiGelb(b, k, 'V')],
      ['D zeigt als Einzige, dass die Bohrung rund ist. Und du siehst, wie weit hinten sie liegt. Auch D brauchst du.', ring(b, cx, cy, 28)],
      [w ? 'SL zeigt nur ein Rechteck mit Strichlinien. Höhe und Bohrung kennst du aus V, die Tiefe aus D.' : 'SL zeigt die Stufe von der Seite. Ihre Höhe kennst du aus V, ihre Tiefe aus D. Neu ist nichts.', dreiGelb(b, k, 'SL')],
      ['a) Regel: <b>Nur so viele Ansichten wie nötig.</b> Drei Ansichten sind keine Pflicht. b) Hier kannst du die <b>Seitenansicht von links</b> weglassen.', () => dreiAnsichten(k, { ids: ['V', 'D'] })],
    ]);
  },
};
