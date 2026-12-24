// Bild-Erklärung: Probetest «Angewandte Fachkenntnisse» (la74 bis la77) und Probeklausur (lak1 bis lak10).
import type { SchrittMap } from '../../../core/erklaerung';
import { blatt, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import * as M from '../mw-lager/bilder';
import { AXIAL } from './erklaerung-abgleich';
import {
  amLager, B, C, drucklinie, koerper, lastBild, marke, mitPfeilen, N, ring, ringeFarbig, schmier, SCHMIER, stuetze, tafel, vergleich, zerlegt,
} from './erklaerung-bilder';
import { KOERPERSATZ, NICHTSATZ, RINGSATZ } from './erklaerung-grund';
import * as P from './probetest';

const z2 = (k: number) => String(k).padStart(2, '0');
const um3 = (a: number) => (Math.abs(a) / 1000).toFixed(3).replace('.', ',');
const vz = (a: number) => (a === 0 ? '0' : `${a > 0 ? '+' : '−'}${um3(a)}`);

// ---------- eigene Bilder ----------
/** Toleranzfelder Bohrung und Welle in µm, Spiel als Mass. */
const spielBild = (o: { ES: number; EI: number; es: number; ei: number; b: string; w: string }, zeig?: 'max' | 'min'): Bild => () => {
  const s = blatt(300, 'Spiel zwischen Bohrung und Welle'), k = 200 / (o.ES - o.ei), y = (v: number) => 48 + (o.ES - v) * k, L = { 'font-size': 21 };
  const r = (x: number, a: number, c: number, f: string) => s.append(el('rect', { x, y: y(a), width: 90, height: (a - c) * k, fill: f, stroke: C.INK, 'stroke-width': 1.7 }));
  line(s, 20, y(0), 620, y(0), { 'stroke-width': 2 }); txt(s, 20, y(0) + 26, 'Nennmass', { ...L, fill: C.GRAU });
  r(170, o.ES, o.EI, '#ffd9b8'); r(420, o.es, o.ei, '#a9cbee');
  txt(s, 215, 30, `Bohrung ${o.b}`, { ...L, 'text-anchor': 'middle', 'font-weight': 600 }); txt(s, 465, 30, `Welle ${o.w}`, { ...L, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, 162, y(o.ES) + 18, 'ES', { ...L, 'text-anchor': 'end' }); if (o.EI) txt(s, 162, y(o.EI) + 4, 'EI', { ...L, 'text-anchor': 'end' }); else txt(s, 162, y(0) - 6, 'EI = 0', { ...L, 'text-anchor': 'end' });
  txt(s, 518, y(o.es) + 20, 'es', L); txt(s, 518, y(o.ei) + 4, 'ei', L);
  if (zeig) {
    const [a, c] = zeig === 'max' ? [o.ES, o.ei] : [o.EI, o.es];
    line(s, 260, y(a), 350, y(a), { stroke: C.L, 'stroke-dasharray': '5 4' }); line(s, 330, y(c), 420, y(c), { stroke: C.L, 'stroke-dasharray': '5 4' });
    line(s, 340, y(a), 340, y(c), { stroke: C.L, 'stroke-width': 3, ...((a - c) * k > 28 ? { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') } : {}) });
    txt(s, 340, 284, zeig === 'max' ? 'P_SH: grösster Abstand' : 'P_SM: kleinster Abstand', { ...L, 'text-anchor': 'middle', fill: C.L, 'font-weight': 700 });
  }
  return s;
};
/** Welle mit Lagern und Lagerkraft. */
const richtung = (r: boolean, a: boolean, steht: boolean): Bild => () => {
  const s = blatt(steht ? 330 : 240, 'Kraft auf eine Welle');
  const re = (x: number, y: number, w: number, h: number, f: string) => s.append(el('rect', { x, y, width: w, height: h, fill: f, stroke: C.INK, 'stroke-width': 1.7 }));
  if (steht) {
    re(288, 90, 64, 200, C.STAHL);
    for (const y of [130, 220]) { re(248, y, 40, 34, ref(s, 'hat')); re(352, y, 40, 34, ref(s, 'hat')); }
    mittellinie(s, 320, 76, 320, 312);
    if (a) { kraft(s, 320, 14, 320, 86); txt(s, 336, 46, 'F längs', { 'font-size': 21, fill: C.F, 'font-weight': 600 }); }
    if (r) kraft(s, 190, 196, 284, 196);
  } else {
    re(130, 96, 380, 64, C.STAHL);
    for (const x of [190, 410]) { re(x, 56, 34, 40, ref(s, 'hat')); re(x, 160, 34, 40, ref(s, 'hat')); }
    mittellinie(s, 112, 128, 528, 128);
    if (r) { kraft(s, 317, 18, 317, 92); txt(s, 330, 44, 'F quer', { 'font-size': 21, fill: C.F, 'font-weight': 600 }); }
    if (a) { kraft(s, 44, 128, 126, 128); txt(s, 20, 108, 'F längs', { 'font-size': 21, fill: C.F, 'font-weight': 600 }); }
  }
  return s;
};

// ---------- Klausur 1: wie TEIL in klausur.ts, mit Lage der Achse und Gedankengang ----------
const RI = ['nur radial', 'nur axial', 'radial und axial'];
const TEIL: [string, number, boolean, string][] = [
  ['Seilrolle', 0, false, 'Die Achse liegt waagrecht. Das Seil läuft oben herum und zieht nach unten, also quer.'],
  ['Keilriemenscheibe', 0, false, 'Der Riemen liegt um die Scheibe. Seine Spannung zieht die Welle zur Seite, also quer.'],
  ['Transportrolle', 0, false, 'Die Rolle liegt quer unter dem Band. Band und Ware drücken von oben auf die Achse, also quer.'],
  ['Kranhaken', 1, true, 'Der Haken dreht um seinen senkrechten Schaft. Die Last zieht genau in Richtung des Schafts, also längs.'],
  ['Drehteller', 1, true, 'Die Achse steht senkrecht. Das Gewicht drückt von oben auf die Achse, also längs.'],
  ['Druckspindel', 1, true, 'Die Spindel dreht um ihre Längsachse und drückt nach vorne. Der Gegendruck kommt längs zurück.'],
  ['Schneckenwelle', 2, false, 'Die Schnecke schiebt wie eine Schraube. Das gibt eine Kraft längs. Der Zahndruck drückt sie auch zur Seite.'],
  ['Schräg verzahntes Rad', 2, false, 'Zahnräder drücken immer quer zur Welle. Schräge Zähne schieben das Rad dazu noch längs weg.'],
  ['Radlager in der Kurve', 2, false, 'Das Gewicht drückt quer auf die Achse. In der Kurve schiebt die Seitenkraft das Rad längs zur Achse.'],
];
// ---------- Klausur 2 (Reihenfolge wie SCHMIERUNG in klausur.ts) ----------
const AUSS: [boolean, string, number[]][] = [
  [true, '«Statisch» heisst: Es braucht keine Bewegung. Woher kommt dann der Druck? Von einer Pumpe.', [0]],
  [false, 'Die Pumpe läuft schon vor dem Start. Das Öl hebt die Welle an, bevor sie dreht. Darum berühren sich die Teile auch beim Anlaufen nicht.', [0]],
  [true, '«Dynamisch» heisst: Der Druck entsteht durch die Bewegung. Beim Anfahren fehlt sie noch, die Welle liegt auf (Bild A). Haften und Gleiten wechseln sich ab, es ruckt.', [0, 1]],
  [false, 'Vergleiche B und C: Bei grosser Drehzahl schwimmt die Welle höher. Sie zieht mehr Öl in den Spalt. Der Druck steigt also.', [1, 2]],
  [true, 'Der Druck kommt von aussen. Dafür braucht es eine ganze Anlage. Fällt der Druck aus, liegt die Welle auf. Darum wird er überwacht.', [0]],
  [false, 'Schau auf die drei Mittelpunkte im Bild. Sie liegen verschieden. Die Lage der Welle ändert sich mit der Drehzahl.', [0, 1, 2]],
  [true, 'Im einfachen Lager drückt nur ein Ölkeil, darum liegt die Welle schief. Mehrere Keile rundherum drücken von allen Seiten zur Mitte.', [2]],
  [false, 'Nimm das Wort genau: «wartungsfrei» heisst ohne Wartung. Einmal im Jahr Fett nachfüllen wäre Wartung.', []],
];
// ---------- Klausur 3 ----------
const KUNST: [string, string, string][] = [['PA', 'Polyamid', 'P steht für «Poly», A für «Amid».'], ['POM', 'Polyoxymethylen', 'P steht für «Poly», O für «Oxy», M für «Methylen».'], ['PTFE', 'Polytetrafluorethylen', 'P steht für «Poly», T für «Tetra», F für «Fluor», E für «Ethylen».']];
// ---------- Klausur 5 (wie LAGER in klausur.ts) ----------
const L5: { t: B.Typ; rad: string; ax: string; ein: string; warum: string }[] = [
  { t: 'rille', rad: 'ja', ax: 'in beide Richtungen', ein: 'Elektromotor: mittlere Last, hohe Drehzahl', warum: 'Kugeln laufen leicht und schnell, tragen aber nicht am meisten.' },
  { t: 'zylinder', rad: 'ja', ax: 'keine', ein: 'Loslager im Getriebe: grosse Last quer zur Welle', warum: 'Es trägt quer sehr viel und lässt die Welle längs wandern.' },
  { t: 'kegel', rad: 'ja', ax: 'nur in eine Richtung', ein: 'Radlager: grosse Last quer und längs, paarweise', warum: 'Es trägt quer und längs viel. Für beide Richtungen braucht es zwei.' },
  { t: 'schraeg', rad: 'ja', ax: 'nur in eine Richtung', ein: 'Hauptspindel: genau und schnell, paarweise verspannt', warum: 'Kugeln laufen schnell. Zwei gegeneinander verspannte Lager haben kein Spiel.' },
  { t: 'axialrille', rad: 'nein', ax: 'nur in eine Richtung', ein: 'Kranhaken: Last nur in Richtung der Achse', warum: 'Der Haken zieht nur längs, und immer nach unten.' },
];
// ---------- Klausur 8 (wie UMLAUF in klausur.ts) ----------
const UM: [0 | 1, string][] = [[0, 'Die Welle dreht im stehenden Gehäuse. Sie nimmt den Innenring mit. Die Kraft zeigt immer nach unten.'], [0, 'Die Welle dreht im festen Lagerbock. Sie nimmt den Innenring mit. Der Riemen zieht immer nach links.'], [1, 'Die Achse steht, die Spannrolle dreht. Sie nimmt den Aussenring mit. Der Riemen drückt immer von oben.'], [1, 'Die Achse steht, das Laufrad dreht. Es nimmt den Aussenring mit. Das Gewicht wirkt immer nach unten.']];
// ---------- Klausur 9 ----------
const S9: [string, string, string][] = [
  ['kleiner bis mittlerer Drehzahl, ab Werk gefüllt', 'Das Lager wird beim Hersteller gefüllt und verschlossen. Das geht nur mit etwas, das nicht ausläuft.', 'Öl würde ausfliessen.'],
  ['bis zu den untersten Wälzkörpern', 'Das Öl steht im Gehäuse wie Wasser in einer Wanne. Die Kugeln tauchen unten ein und nehmen es mit.', 'Eine Pumpe braucht es dafür nicht.'],
  ['eine Pumpe', 'Die Pumpe holt das Öl und schickt es zum Lager. Danach fliesst es zurück. Es läuft im Kreis.', 'Beim Ölbad bliebe das Öl im Gehäuse stehen.'],
  ['Druckluft', 'Luft zerreisst das Öl in feine Tröpfchen. Sie bläst durch das Lager und nimmt Wärme mit.', 'Bei der Umlaufschmierung käme flüssiges Öl von einer Pumpe.'],
];
// ---------- Klausur 10 ----------
const R10: [string, string, string, string][] = [
  ['62', '6', 'Rillenkugellager', 'Schrägkugellager beginnen mit 7, Kegelrollenlager mit 3.'], ['63', '6', 'Rillenkugellager', 'Axial-Rillenkugellager beginnen mit 5, Zylinderrollenlager mit N.'],
  ['72', '7', 'Schrägkugellager', 'Rillenkugellager beginnen mit 6, Kegelrollenlager mit 3.'], ['NU2', 'NU', 'Zylinderrollenlager', 'Nadellager beginnen mit NA, Rillenkugellager mit 6.'],
];

export const KLAUSURTEIL: SchrittMap = {
  la74: (p) => {
    const z = p.z, K = z.k.slice(2), n = Number(K), b: Bild = () => P.seilrolle();
    const Z = (mark?: number, zeig: number[] = []) => zerlegt([[z.k.slice(0, 2), ['Lagerreihe']], [K, ['Bohrungs-', 'kennzahl']], ['2Z', ['Scheiben']], ['P6', ['Genauigkeit']]], { mark, zeig });
    return E([
      [gegGes(`Lager ${z.k}-2Z-P6, Achse steht, Rolle dreht`, '<l>d</l> in mm, Bedeutung von 2Z, Ring mit Umfangslast, fester Sitz'), b],
      ['Zerlege das Kurzzeichen von links nach rechts. Jeder Teil beantwortet eine andere Frage.', Z(undefined, [0, 1, 2, 3])],
      [`a) Die Kennzahl ist ${K}. Ab 04 gilt mal 5: <l>d = ${n} · 5 mm = ${z.d} mm</l>.`, mitZeilen(Z(1, [1]), [`d = ${n} · 5 mm = ${z.d} mm`], { resultat: true })],
      [`Kontrolle: Die Bohrung muss kleiner sein als der Aussendurchmesser. In der Tabelle steht zum ${z.k}: d = ${z.d} mm, D = ${z.D} mm. Das passt.`, tafel(`Tabelle ${z.k}`, [['Bohrung d', `${z.d} mm`], ['Aussen D', `${z.D} mm`], ['Breite B', `${z.B} mm`]], { mark: 0 })],
      ['b) Z ist eine Scheibe aus Blech, die 2 heisst zweimal: <b>Deckscheiben aus Blech auf beiden Seiten</b>. Gummi hiesse 2RS.', ring(ring(b, 210, 127, 28, 26), 284, 127, 28, 26)],
      ['c) Welcher Ring dreht? Die Achse steht, also steht der Innenring. Die Rolle dreht und nimmt den Aussenring mit. Die Last <f>F</f> steht still.', lastBild('aussen')],
      ['c) Jede Stelle des Aussenrings kommt einmal unter die Last. Umfangslast hat: <b>Der Aussenring, weil er sich unter der stehenden Last dreht.</b>', lastBild('aussen', { treffer: 'aussen', text: ['Aussenring:', 'Umfangslast'] })],
      ['d) Ein lockerer Ring mit Umfangslast rollt auf seinem Sitz ab. Fest sitzen muss: <b>Der Aussenring, weil er sonst in der Rolle wandert.</b>', tafel('Last und Sitz', [['Aussenring', 'Umfangslast: fest'], ['Innenring', 'Punktlast: darf lose sein']], { mark: 0 })],
      ['Der Innenring darf leicht auf die Achse gleiten. «Beide fest» wäre schlecht: Das Lager liesse sich kaum einbauen und könnte klemmen.', lastBild('aussen', { treffer: 'innen', text: ['Innenring:', 'Punktlast'] })],
    ]);
  },
  la75: (p) => {
    const z = p.z, q = P.spiele(z.E6, z.g7), b: Bild = () => P.buchse(z, p.b), A = z.d1 * p.b, pr = p.F / A, pt = fmt(pr, 2);
    const o = { ES: z.E6[0], EI: z.E6[1], es: z.g7[0], ei: z.g7[1], b: 'E6', w: 'g7' }, probe = z.E6[0] - z.E6[1] + z.g7[0] - z.g7[1];
    return E([
      [gegGes(`Buchse innen ⌀${z.d1} E6, aussen ⌀${z.d2}, Breite ${p.b} mm, Bolzen g7, <f>F = ${fmt(p.F)} N</f>`, 'Bezeichnung, <l>P_SH</l>, <l>P_SM</l> in mm, p in N/mm², Bedeutung CuSn8'), b],
      [`a) Reihenfolge: Form, innen, aussen, Breite, Werkstoff. Die Buchse hat keinen Bund, also Form C (F hiesse mit Bund, Flansch): <b>Buchse ISO 4379-C${z.d1}×${z.d2}×${p.b}-CuSn8P</b>.`, zerlegt([['C', ['ohne Bund']], [String(z.d1), ['innen']], [String(z.d2), ['aussen']], [String(p.b), ['Breite']]], { zeig: [0, 1, 2, 3] })],
      ['Spiel heisst: Luft zwischen Bohrung und Bolzen. Am meisten Luft gibt es bei grösster Bohrung und kleinstem Bolzen. Darum <l>P_SH = ES − ei</l>.', spielBild(o, 'max')],
      [`b) Minus minus gibt plus: <l>P_SH = ${um3(z.E6[0])} mm − (−${um3(z.g7[1])} mm) = ${fmt(q.max, 3)} mm</l>.`, mitZeilen(spielBild(o, 'max'), ['P_SH = ES − ei', `P_SH = ${um3(z.E6[0])} mm + ${um3(z.g7[1])} mm`, `P_SH = ${fmt(q.max, 3)} mm`], { resultat: true })],
      [`c) Am wenigsten Luft gibt es bei kleinster Bohrung und grösstem Bolzen: <l>P_SM = EI − es = ${um3(z.E6[1])} mm + ${um3(z.g7[0])} mm = ${fmt(q.min, 3)} mm</l>.`, mitZeilen(spielBild(o, 'min'), ['P_SM = EI − es', `P_SM = ${um3(z.E6[1])} mm + ${um3(z.g7[0])} mm`, `P_SM = ${fmt(q.min, 3)} mm`], { resultat: true })],
      [`Kontrolle: Der Unterschied der zwei Spiele muss beide Toleranzen zusammen ergeben. ${fmt(q.max, 3)} − ${fmt(q.min, 3)} = ${fmt(q.max - q.min, 3)} mm. ${um3(z.E6[0] - z.E6[1])} + ${um3(z.g7[0] - z.g7[1])} = ${fmt(probe / 1000, 3)} mm.`, tafel('Probe', [['P_SH − P_SM', `${fmt(q.max - q.min, 3)} mm`], ['beide Toleranzen', `${fmt(probe / 1000, 3)} mm`]], { haken: [null, true], x2: 280 })],
      [`d) Der Bolzen drückt innen auf die Buchse. Es zählt die Fläche Innendurchmesser mal Breite: A = ${z.d1} mm · ${p.b} mm = ${fmt(A)} mm².`, ring(b, 200, 213, 84, 22)],
      [`d) Kraft durch Fläche: p = ${fmt(p.F)} N : ${fmt(A)} mm² = <b>${pt} N/mm²</b>. Der Aussendurchmesser oder π gehören nicht hinein.`, mitZeilen(b, ['p = F : (d_1 · b_1)', `p = ${fmt(p.F)} N : (${z.d1} mm · ${p.b} mm)`, `p = ${pt} N/mm²`], { resultat: true })],
      ['e) Das Grundmetall steht vorne: Cu ist Kupfer. Sn ist Zinn, 8 heisst 8 %: <b>Kupferlegierung mit 8 % Zinn (Bronze)</b>. Zink hätte das Zeichen Zn.', zerlegt([['Cu', ['Kupfer,', 'Grundmetall']], ['Sn', ['Zinn']], ['8', ['Gehalt', 'in Prozent']]], { zeig: [0, 1, 2] })],
    ]);
  },
  la76: (p) => {
    const z = p.z, A = fmt(P.RING_BOHRUNG[z.D], 2), Bs = fmt(P.RING_WELLE[z.d], 2), b: Bild = () => P.lagerstelle(p.zeilen);
    const li = (n: 'A' | 'B') => (n === 'A' ? ring(ring(b, 210, 81, 18, 20), 210, 219, 18, 20) : ring(ring(b, 210, 117, 18, 19), 210, 183, 18, 19));
    const tab = (m: number) => tafel(`Lager ${z.k}`, [['d (sitzt auf der Welle)', `${z.d} mm`], ['D (sitzt im Gehäuse)', `${z.D} mm`], ['B (Breite)', `${z.B} mm`]], { mark: m, x2: 330 });
    return E([
      [gegGes(`Lager ${z.k}, Tabellen im Bild`, 'Nenndurchmesser und Bezeichnung von Ring A und Ring B'), b],
      [`Suche in der linken Tabelle die Zeile ${z.k}. Sie gibt drei Masse. Überlege bei jedem Mass, wo es am Lager liegt.`, tafel(`Lager ${z.k}`, [['d (sitzt auf der Welle)', `${z.d} mm`], ['D (sitzt im Gehäuse)', `${z.D} mm`], ['B (Breite)', `${z.B} mm`]], { x2: 330 })],
      ['Ring A steckt in einer Nut der <b>Gehäusebohrung</b>. In dieser Bohrung sitzt das Lager mit seinem Aussendurchmesser D.', li('A')],
      [`a) Ring A hat darum den Nenndurchmesser <l>${z.D} mm</l>.`, tab(1)],
      ['Ring B steckt in einer Nut der <b>Welle</b>. Auf der Welle sitzt das Lager mit seiner Bohrung d.', li('B')],
      [`b) Ring B hat darum den Nenndurchmesser <l>${z.d} mm</l>.`, tab(0)],
      [`c) Bohrung heisst DIN 472. Rechte Tabelle: Zum Nenn-⌀ ${z.D} gehört die Dicke s = ${A} mm. Bezeichnung: <b>Sicherungsring DIN 472-${z.D}×${A}</b>.`, mitZeilen(li('A'), [`DIN 472-${z.D}×${A}`], { resultat: true })],
      [`d) Welle heisst DIN 471. Zum Nenn-⌀ ${z.d} gehört s = ${Bs} mm: <b>Sicherungsring DIN 471-${z.d}×${Bs}</b>.`, mitZeilen(li('B'), [`DIN 471-${z.d}×${Bs}`], { resultat: true })],
      [`Kontrolle: Der Ring im Gehäuse muss grösser sein als der auf der Welle: ${z.D} > ${z.d}. Und ${z.B} mm darf nirgends stehen, das ist die Breite des Lagers, nicht des Rings.`, tafel('Bezeichnung prüfen', [['Gehäuse', `DIN 472-${z.D}×${A}`], ['Welle', `DIN 471-${z.d}×${Bs}`]], { haken: [true, true] })],
    ]);
  },
  la77: (p) => {
    const q = P.schiebesitz(p.d), b: Bild = () => P.verstellung(p.d), o = { ES: q.H7[1], EI: 0, es: q.f7[1], ei: q.f7[0], b: 'H7', w: 'f7' };
    return E([
      [gegGes(`Scheibe ⌀${p.d} H7 (${vz(q.H7[1])} / 0), Welle ⌀${p.d} f7 (${vz(q.f7[1])} / ${vz(q.f7[0])})`, 'Aufgabe des Lagers, Passungsart mit Grund, <l>P_SH</l>, <l>P_SM</l> in mm'), b],
      ['a) Links steht die Gabel still. Rechts dreht die Stellscheibe. Ohne Lager würden sie aneinander reiben. Die Kraft <f>F</f> drückt längs der Welle.', ring(ring(b, 207, 81, 26, 40), 296, 88, 26, 44)],
      ['a) Das Lager dazwischen lässt die Kraft durch und trennt die Drehung: <b>Es überträgt die Axialkraft von einem stehenden auf ein drehendes Teil.</b> Ein Drehmoment gibt es nicht weiter.', ring(b, 250, 93, 34, 34)],
      ['b) Lies nochmals: Die Scheibe wird im Betrieb hin und her geschoben. Dafür braucht sie immer etwas Luft auf der Welle: <b>Spielpassung</b>. Übermass würde klemmen.', ring(b, 321, 130, 58, 16)],
      ['c) Grund: <b>Die Teile müssen beim Verstellen auf der Welle gleiten.</b> Zum genauen Zentrieren wäre weniger Spiel besser, aber darum geht es hier nicht.', tafel('Passungsart wählen', [['Teil gleitet', 'Spielpassung'], ['Teil sitzt genau, lösbar', 'Übergangspassung'], ['Teil sitzt fest', 'Übermasspassung']], { mark: 0, x2: 310 })],
      [`d) Grösste Bohrung, kleinste Welle: <l>P_SH = ES − ei = ${um3(q.H7[1])} mm + ${um3(q.f7[0])} mm = ${fmt(q.max, 3)} mm</l>. Minus minus gibt plus.`, mitZeilen(spielBild(o, 'max'), ['P_SH = ES − ei', `P_SH = ${um3(q.H7[1])} mm + ${um3(q.f7[0])} mm`, `P_SH = ${fmt(q.max, 3)} mm`], { resultat: true })],
      [`e) Kleinste Bohrung, grösste Welle: <l>P_SM = EI − es = 0 + ${um3(q.f7[1])} mm = ${fmt(q.min, 3)} mm</l>. Bei H ist EI immer 0.`, mitZeilen(spielBild(o, 'min'), ['P_SM = EI − es', `P_SM = 0 + ${um3(q.f7[1])} mm`, `P_SM = ${fmt(q.min, 3)} mm`], { resultat: true })],
      [`Kontrolle: Das Mindestspiel ${fmt(q.min, 3)} mm ist grösser als 0. Auch im engsten Fall bleibt Luft. Also ist es wirklich eine Spielpassung.`, tafel('Spielpassung?', [['P_SM', `${fmt(q.min, 3)} mm, grösser als 0`], ['P_SH', `${fmt(q.max, 3)} mm`]], { haken: [true, null], x2: 180 })],
    ]);
  },
  lak1: (p) => {
    const t = p.r.map((x: number) => TEIL[p.i[x]]) as (typeof TEIL)[number][];
    return E([
      ['Zwei Wörter zuerst: <b>Radial</b> heisst quer zur Achse. <b>Axial</b> heisst längs zur Achse. Suche bei jedem Teil die Drehachse und lege dann die Kraft daran.', richtung(true, true, false)],
      ...t.flatMap(([n, a, st, satz], i): [string, Bild][] => [[`${'abc'[i]}) ${n}: ${satz} Antwort: <b>${RI[a]}</b>.`, richtung(a !== 1, a !== 0, st)]]),
      ['Kontrolle: Stelle dir vor, das Lager fehlt. Wohin fliegt das Teil? Zur Seite heisst radial, der Achse entlang heisst axial.', tafel('Deine Antworten', t.map(([n, a]): [string, string] => [n, RI[a]]), { x2: 330 })],
    ]);
  },
  lak2: (p) => {
    const b: Bild = () => M.wellenLage([0, 1, 2]), um = (n: number[]) => n.reduce((q: Bild, k) => ring(q, 110 + k * 210, 120, 98), b);
    return E([
      ['Merke zuerst die zwei Wörter. <b>Hydrostatisch</b>: Eine Pumpe macht den Öldruck. <b>Hydrodynamisch</b>: Die drehende Welle macht ihn selbst.', tafel('Woher kommt der Druck?', [['hydrostatisch', 'Pumpe, auch im Stillstand'], ['hydrodynamisch', 'Bewegung der Welle']])],
      ...p.i.map((i: number, n: number): [string, Bild] => { const [r, satz, w] = AUSS[i]; return [`${'abcd'[n]}) ${satz} Die Aussage ist <b>${r ? 'richtig' : 'falsch'}</b>.`, i === 6 ? () => M.mehrflaechen() : i === 7 ? vergleich({ g: ['Vorrat reicht', 'fürs ganze Leben'], mark: 'g' }) : i === 0 || i === 1 || i === 4 ? marke(tafel('Hydrostatisch', [['Pumpe', 'macht den Druck'], ['Stillstand', 'Welle schwimmt schon'], ['Aufwand', 'Filter, Tank, Überwachung']], { mark: i === 0 ? 0 : i === 1 ? 1 : 2 }), 600, 30, r, 11) : um(w)]; }),
      ['Kontrolle an den drei Bildern: A liegt die Welle unten auf, B rollt sie zur Seite hoch, C schwimmt sie fast in der Mitte. Mehr Drehzahl heisst mehr Druck.', b],
    ]);
  },
  lak3: (p) => {
    const [k, n, satz] = KUNST[p.k], a = ['Bronze, Sintermetall, Gusseisen', 'Bronze, PTFE, Messing'][p.w];
    return E([
      ['Überlege zuerst, was passiert, wenn das Öl kurz fehlt: Die Welle reibt am Lager. Ein harter Lagerwerkstoff würde sie zerkratzen.', vergleich({ g: ['Welle berührt Lager'], mark: 'g' })],
      [`a) Streiche jede Reihe, in der etwas Hartes oder Sprödes steht: Hartmetall, Glas, Keramik, gehärteter Stahl. Es bleibt <b>${a}</b>.`, tafel('Als Lagerwerkstoff geeignet?', [['Bronze, Messing', 'weich genug'], ['Gusseisen, Sintermetall', 'weich genug'], ['PA, POM, PTFE', 'weich genug'], ['Hartmetall, Glas', 'hart und spröde'], ['Keramik, harter Stahl', 'härter als die Welle']], { haken: [true, true, true, false, false], x2: 300 })],
      ['b) Reiben zwei Teile, nützt sich das weichere ab. Welches Teil ist billig und schnell ersetzt? Die Buchse.', tafel('Was wird ersetzt?', [['Buchse', 'billig, schnell gewechselt'], ['Welle', 'teuer, viel Arbeit']], { mark: 0 })],
      ['b) Darum: <b>So nützt sich das Lager ab und nicht die teure Welle.</b> Umgekehrt müsste man bei jeder Reparatur die Welle ersetzen.', tafel('Wer nützt sich ab?', [['Buchse weicher', 'die Buchse'], ['Buchse härter', 'die Welle']], { haken: [true, false], x2: 260 })],
      [`c) Zerlege die Abkürzung ${k}. ${satz} Also: <b>${n}</b>.`, tafel('Kunststoffe für Gleitlager', KUNST.map(([x, y]): [string, string] => [x, y]), { mark: p.k, x2: 160 })],
    ]);
  },
  lak4: () => {
    const b: Bild = () => M.aufbau();
    return E([
      ['Gehe im Bild von aussen nach innen: Aussenring, Kugel, Innenring. Dazu kommen kleine Teile links und rechts neben der Kugel.', b],
      ['a) Ganz aussen sitzt je eine dunkle Scheibe (2). Sie schliesst das Lager ab. Das ist der Dichtring, nicht der Käfig.', ring(ring(b, 223, 165, 20, 40), 417, 165, 20, 40)],
      ['a) Direkt neben der Kugel sitzt Teil 5. Es hält die Kugeln auf Abstand: <b>Nummer 5: Er verteilt die Kugeln gleichmässig am Umfang.</b>', ring(ring(b, 248, 165, 18, 26), 392, 165, 18, 26)],
      ['a) So sieht es von der Seite aus: Ohne Käfig würden die Kugeln aneinanderstossen und reiben. Kraft überträgt er keine, das machen die Kugeln.', vergleich({ w: ['gleiche Abstände'], mark: 'w' })],
      ['b) Schau auf die Berührung. Im Gleitlager schleift die Welle beim Start über die Fläche. Im Wälzlager rollen die Kugeln ab.', vergleich({ g: ['gleitet'], w: ['rollt'] })],
      ['b) Eine Kiste auf Rollen schiebst du leichter als eine ohne. Darum: <b>Die Kugeln rollen. Rollreibung ist kleiner als Gleitreibung.</b>', vergleich({ g: ['grosse Reibung'], w: ['kleine Reibung'], mark: 'w' })],
    ]);
  },
  lak5: (p) => {
    const l = L5[p.i], t = l.t, b: Bild = () => B.lagerSchnitt(t);
    return E([
      [`Beginne in der Mitte des Bildes, beim Wälzkörper. ${KOERPERSATZ[t]}`, koerper(b, t)],
      [`${RINGSATZ[t]}`, ringeFarbig(b, t)],
      [`a) Das ist das <b>${B.NAME[t]}</b>. ${NICHTSATZ[t]}`, () => B.lagerSchnitt(t, { name: true })],
      [`b) Radialkräfte: <b>${l.rad}</b>. ${l.rad === 'ja' ? 'Die Ringe liegen übereinander. Drückst du die Welle quer, stützt der Aussenring über den Wälzkörper.' : 'Die Scheiben stehen nebeneinander. Drückst du die Welle quer, liegt nichts dahinter.'}`, l.rad === 'ja' ? mitPfeilen(t, 'r') : drucklinie(b, t)],
      [`c) ${AXIAL[t]} Axialkräfte: <b>${l.ax}</b>.`, stuetze(l.ax === 'keine' ? b : mitPfeilen(t, 'a'), t)],
      [`d) Suche den Einsatz, der genau diese Kräfte braucht: <b>${l.ein}</b>. ${l.warum}`, mitPfeilen(t, 'ra', true)],
    ]);
  },
  lak6: (p) => {
    const i = p.f === 'links' ? 0 : 1, l = 1 - i, X = 'AB', o = { fest: p.f, innen: 'mutter', aussen: 'deckel' } as const, b: Bild = () => N.lagerung({ ...o, marken: 'AB' }), sol: Bild = () => N.lagerung({ ...o, marken: 'namen', loesung: true });
    return E([
      ['Eine warme Welle wird länger. Suche im Bild den Ort, an dem dafür Platz ist. Schau neben die Ringe: Wo ist ein Spalt?', b],
      [`Bei ${X[i]} klemmen Schulter und Deckel den Aussenring. Kein Spalt. Das ist das Festlager.`, amLager(b, i, 'schulter', 'deckel')],
      [`a) Bei ${X[l]} ist neben dem Aussenring Luft. Der Innenring ist dagegen gehalten. Verschieben kann es sich <b>bei ${X[l]}, zwischen Aussenring und Gehäuse</b>.`, amLager(b, l, 'schulter', 'deckel')],
      ['b) Schiebt eine Kraft die Welle längs, gleitet das Loslager einfach mit. Es hilft nicht. Das Festlager trägt darum <b>Radialkräfte und die ganze Axialkraft</b>, nicht die halbe.', sol],
      ['b) Quer zur Achse tragen beide Lager. «Nur Axialkräfte» ist darum auch falsch.', tafel('Wer trägt was?', [['Festlager', 'radial und ganze Axialkraft'], ['Loslager', 'nur radial']], { mark: 0 })],
      ['c) Jetzt sind beide geklemmt. Die Welle will länger werden und stösst auf beiden Seiten an: <b>Die Welle verspannt sich, die Lager werden heiss.</b>', () => N.lagerung({ ...o, fehler: 'zweiFest', marken: 'AB' })],
      ['c) Spiel gibt es dabei nicht. Spiel gäbe es, wenn die Welle kürzer würde. Bei Wärme passiert das Gegenteil.', tafel('Warme Welle', [['mit Loslager', 'Aussenring gleitet mit'], ['zwei Festlager', 'Welle drückt, Lager heiss']], { haken: [true, false] })],
    ]);
  },
  lak7: (p) => {
    const O = p.a === 'O', b: Bild = () => B.anordnung(p.a, { frage: true }), l: Bild = () => B.anordnung(p.a), an: Bild = () => B.anordnung(O ? 'X' : 'O');
    return E([
      ['Folge jeder gestrichelten Linie von der Rolle bis zur Achse. Laufen die zwei Linien auseinander oder aufeinander zu?', b],
      [`a) Hier laufen sie ${O ? 'nach aussen auseinander' : 'nach innen aufeinander zu'}: <b>${p.a}-Anordnung</b>.`, l],
      [`Zum Vergleich die ${O ? 'X' : 'O'}-Anordnung: Dort laufen die Linien ${O ? 'nach innen, H ist kleiner' : 'nach aussen, H ist grösser'}.`, hebe(an, 'H')],
      ['b) <l>H</l> ist der Abstand der zwei Druckpunkte auf der Achse. Dort stützt sich die Welle ab, wie auf zwei Füssen. Breite Füsse stehen sicherer.', hebe(b, 'H')],
      ['b) Der Vorteil einer grossen Stützbasis: <b>Die Welle kippt weniger.</b> Drehzahl und Wärme hängen nicht von H ab.', tafel('Stützbasis H', [['H gross', 'kippt wenig'], ['H klein', 'kippt leichter']], { mark: 0 })],
      ['c) Schwimmend meint nicht Öl. Die Welle darf längs ein wenig hin und her: <b>Beide Lager sind Loslager und haben etwas Spiel.</b>', () => M.schwimmend()],
      ['c) Das ist nur bei kurzen Wellen gut, sie dehnen sich wenig. Zwei Festlager ohne Spiel würden bei Wärme klemmen.', tafel('Drei Lagerungen', [['fest und los', 'eines hält, eines gleitet'], ['angestellt', 'zwei schräge, Spiel einstellbar'], ['schwimmend', 'beide lose, wenig Spiel']], { mark: 2 })],
    ]);
  },
  lak8: (p) => {
    const [u, satz] = UM[p.i], b: Bild = () => M.umlauf(), cx = u ? 165 : 475, R = u ? 'Aussenring' : 'Innenring', S = u ? 'Innenring' : 'Aussenring';
    return E([
      ['Übersetze den Text zuerst: Was dreht, was steht? Und zeigt die Kraft immer in die gleiche Richtung?', b],
      [`${satz} Das ist <b>Fall ${u ? 'A' : 'B'}</b> im Bild.`, hebe(b, u ? /Rolle dreht/ : /Gehäuse steht/)],
      [`a) Der ${R} dreht unter der Kraft durch. Jede Stelle kommt einmal dran. Umfangslast hat der <b>${R}</b>.`, ring(b, cx, 160, u ? 78 : 41)],
      [`a) Der ${S} steht still. Die Kraft trifft ihn immer am gleichen Punkt: Punktlast.`, ring(b, cx, u ? 200 : 236, 26, 14)],
      ['b) Ein loser Ring mit Umfangslast rollt auf seinem Sitz ab und schleift ihn aus. Er muss fest sitzen: <b>Übergangs- oder Übermasspassung</b>.', tafel('Passung wählen', [['Umfangslast', 'Übergang oder Übermass'], ['Punktlast', 'Übergang oder Spiel']], { mark: 0 })],
      ['c) Wechselt die Richtung oft, trifft die Last einmal diesen, einmal jenen Ring rundherum. Keiner darf lose sein.', tafel('Passung wählen', [['Umfangslast', 'Übergang oder Übermass'], ['Punktlast', 'Übergang oder Spiel'], ['wechselt oft', 'beide Ringe: Übergang']], { mark: 2 })],
      ['c) Beide ganz fest pressen ginge auch nicht, das Lager verlöre sein Spiel. Der Mittelweg: <b>Beide Ringe bekommen eine Übergangspassung.</b>', lastBild(u ? 'aussen' : 'innen', { text: ['innen: Übergang', 'aussen: Übergang'] })],
    ]);
  },
  lak9: (p) => E([
    ['Suche in jeder Beschreibung das Wort, das nur zu einer Schmierart passt. Fett, stehendes Öl, Pumpe oder Druckluft?', tafel('Stichworte', [['Fett', 'gefüllt, abgedichtet'], ['Ölbad', 'Öl steht im Gehäuse'], ['Ölumlauf', 'Pumpe'], ['Ölnebel', 'Druckluft']])],
    ...[0, 1].flatMap((n): [string, Bild][] => { const i = p.i[n], [st, satz, nicht] = S9[i]; return [[`${'ab'[n]}) Das Stichwort ist «${st}». ${satz}`, schmier(null)], [`${'ab'[n]}) Das ist die <b>${SCHMIER[i]}</b>. ${nicht}`, schmier(SCHMIER[i])]]; }),
    ['c) Schmieren heisst Reibung mindern. Was schadet einem Lager sonst noch? Nässe und Staub. Ein Film aus Fett oder Öl deckt die blanken Flächen zu.', schmier('Fettschmierung')],
    ['c) Er soll darum auch <b>vor Rost und vor Schmutz schützen</b>. Spiel und fester Sitz kommen von Nutmutter, Passung und Schulter, nicht vom Öl.', tafel('Wer macht was?', [['Schmierstoff', 'schützt vor Rost, Schmutz'], ['Nutmutter', 'stellt das Spiel ein'], ['Passung', 'hält den Ring fest']], { mark: 0 })],
  ]),
  lak10: (p) => {
    const [r, z, name, nicht] = R10[p.r], k = p.k as number, K = z2(k), d = k <= 3 ? [10, 12, 15, 17][k] : 5 * k, kl = k <= 3;
    const Z = (mark?: number, zeig: number[] = []) => zerlegt([[z, ['Lagerart']], [r.slice(z.length), ['Massreihe']], [K, ['Bohrungs-', 'kennzahl']]], { mark, zeig });
    return E([
      [gegGes(`Kurzzeichen ${r}${K}`, 'Lagerart, Bohrung <l>d</l> in mm'), () => N.lagerKennung(`${r}${K}`)],
      ['Trenne zuerst die zwei letzten Ziffern ab. Sie gehören zur Bohrung. Alles davor sagt, was für ein Lager es ist.', Z(undefined, [0, 1, 2])],
      [`a) Vorne steht «${z}». Das heisst: <b>${name}</b>. ${nicht}`, Z(0, [0])],
      [kl ? `b) Die Kennzahl ${K} ist kleiner als 04. Hier gilt «mal 5» noch nicht. Die vier festen Werte musst du wissen.` : `b) Die Kennzahl ${K} ist 04 oder grösser. Dann gilt die Regel: mal 5.`, kl ? tafel('Feste Werte 00 bis 03', [['00', '10 mm'], ['01', '12 mm'], ['02', '15 mm'], ['03', '17 mm']], { mark: k }) : Z(2, [2])],
      [kl ? `b) Zur ${K} gehört <l>d = ${d} mm</l>.` : `b) <l>d = 5 · ${k} = ${d} mm</l>.`, mitZeilen(Z(2, [2]), [kl ? `${K} heisst d = ${d} mm` : `d = 5 · ${k} = ${d} mm`], { resultat: true })],
      [kl ? `Kontrolle: «Mal 5» gäbe ${5 * k} mm. Die Reihe der Bohrungen ist aber 10, 12, 15, 17, 20. ${d} mm liegt an der Stelle von ${K} und unter 20 mm (Kennzahl 04).` : `Kontrolle rückwärts: ${d} : 5 = ${k}. Das ist wieder die Kennzahl ${K}. Schreibst du nur ${k} mm auf, fehlt noch «mal 5».`, tafel('Kontrolle', kl ? [['04', '20 mm'], [K, `${d} mm, kleiner als 20 mm`]] : [[`${d} mm : 5`, `= ${k}`], ['Kennzahl', K]], { haken: [null, true] })],
    ]);
  },
};
