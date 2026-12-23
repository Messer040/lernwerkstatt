// Bild-Erklärung Karte «Bemassen und berechnen»: gw4–gw6, gw10, gw11, gw27–gw29, gw47, gw53, gw57, gw58.
// Werte: daten.ts (TB S. 90, 214, 215; NA S. 234, 239).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { aussengewinde, innengewinde } from './bilder';
import { gaenge } from './bilder-mw';
import { durchgang } from './bilder-na';
import { rohrblock, spindel } from './bilder-rest';
import { stehbolzen } from './bilder-schule';
import type { SPINDELN } from './aufgaben-rest';
import { AUSLAUF_TB, REGEL_TB, einschraub } from './daten';
import { bild, gelb, gelbFeld, gelbKreis, grundloch, kernloch, mitte, pfeil, ring, schraffur, tab, teile, weg, wort } from './erklaerung-bilder';
import { drehsinnBild, paarung } from './erklaerung-grundlagen';

const R1 = { resultat: true };
type Spindel = (typeof SPINDELN)[number];
const GANG = ['', 'eingängig', 'zweigängig', 'dreigängig', 'viergängig'];
const STOFF = ['hochfester Stahl', 'normaler Stahl', 'Leichtmetall'];
/** Verschiedene Einschraubtiefen je Werkstoff, massstäblich. */
const tiefen = (an?: number): Bild => bild(270, 'Einschraubtiefe je Werkstoff', (s) => {
  const h = schraffur(s), k = 80;
  ([[0.8, 'hochfester Stahl', '0,8 · d'], [1, 'normaler Stahl', '1 · d'], [2, 'Leichtmetall', 'bis 2 · d']] as const).forEach(([f, n, t], i) => {
    const x = 110 + i * 210;
    s.append(el('rect', { x: x - 88, y: 50, width: 176, height: 180, fill: h, stroke: C.INK, 'stroke-width': 2.4 }));
    s.append(el('rect', { x: x - k / 2, y: 50, width: k, height: f * k, fill: an === i ? '#ffd84d' : '#fff3bf', stroke: C.INK, 'stroke-width': 2 }));
    wort(s, x, 34, t, { ...mitte, 'font-weight': 700, fill: C.L }); wort(s, x, 258, n, { ...mitte, 'font-weight': an === i ? 700 : 400 });
  });
});
/** Grundloch: Gewindetiefe, Bohrtiefe, Bohrspitze im bestehenden Bild zeigen. */
const TIEF_B = [100, 256, 280, 256] as const, TIEF_T = [100, 280, 340, 280] as const;

export const BEMASSEN: SchrittMap = {
  gw4: (p) => {
    const [d, P] = p.g as [number, number], k = fmt(d - P, 2), Pt = fmt(P);
    return E([
      [gegGes(`M${d}, P = ${Pt} mm`, 'Kernloch-⌀'), () => innengewinde({ m: `M${d}` })],
      ['Schau von vorne ins Loch. Der Gewindebohrer schneidet Zähne ins Material. Also muss nach dem Bohren noch Material da sein.', kernloch(d, P, { m: `M${d}` })],
      ['Der gelbe Ring wird weggeschnitten. Alle Zähne zusammen, links und rechts, brauchen am Durchmesser etwa eine Steigung P.', kernloch(d, P, { m: `d = ${d}`, k: '?' })],
      ['Der Bohrer ist also um P kleiner als der Nenndurchmesser: Kernloch-⌀ ≈ d − P.', kernloch(d, P, { m: 'd', k: 'd − P' })],
      [`Einsetzen: ${eq(`${d} mm − ${Pt} mm = ${l(`${k} mm`)}`)}`, mitZeilen(kernloch(d, P, { m: `d = ${d}`, k }), ['Kernloch-⌀ ≈ d − P', `${d} − ${Pt} = ${k} mm`], R1)],
      [`Kontrolle: Bohrer plus Steigung gibt wieder den Nenndurchmesser. ${k} + ${Pt} = ${d} mm. Mit einem Bohrer ⌀${d} bliebe nichts für die Zähne übrig.`, kernloch(d, P, { m: `${k} + ${Pt} = ${d}`, k })],
    ]);
  },
  gw5: (p) => {
    const d = p.g[0] as number, min = 0.8 * d, sum = min + p.plus, b = Math.ceil(sum), t = b + p.e, m = fmt(min, 1);
    return E([
      [gegGes(`M${d}, Zuschlag ${p.plus} mm, Auslauf e = ${p.e} mm`, 'Mindesttiefe, b und t₁'), () => innengewinde({ m: `M${d}`, b: 'b', t: 't₁' })],
      ['Lies zuerst die zwei Tiefen. b geht bis zur breiten Linie, dort endet das Gewinde. t₁ geht bis zum Ende der Bohrung, ohne Spitze.', grundloch({ d, b, t }, { b: 'b', t: 't₁' })],
      [`a) Diese Tiefe muss mindestens tragen, sonst reissen die Gänge aus: ${eq(`0,8 · ${d} mm = ${l(`${m} mm`)}`)}`, mitZeilen(grundloch({ d, b, t, le: min }, { le: `${m}` }), [`0,8 · ${d} = ${m} mm`], R1)],
      [`b) Dazu kommt der Zuschlag. Dann rundest du auf ganze Millimeter auf: ${eq(`${m} + ${p.plus} = ${fmt(sum, 1)} → ${l(`${b} mm`)}`)}`, mitZeilen(grundloch({ d, b, t }, { b: `${b}` }), [`${m} + ${p.plus} = ${fmt(sum, 1)} → b = ${b} mm`], R1)],
      ['Warum tiefer bohren? Die ersten Zähne am Gewindebohrer sind angeschliffen. Sie schneiden noch kein volles Gewinde. Dieses Stück heisst Auslauf e.', grundloch({ d, b, t }, { b: `${b}` , t: 't₁' })],
      [`c) Bohrtiefe ist Gewindetiefe plus Auslauf: ${eq(`${b} mm + ${p.e} mm = ${l(`${t} mm`)}`)}`, mitZeilen(grundloch({ d, b, t }, { t: `${t}`, e: `e = ${p.e}` }), ['t₁ = b + e', `t₁ = ${b} + ${p.e} = ${t} mm`], R1)],
      [`Kontrolle: ${t} mm ist mehr als ${b} mm, und ${b} mm ist mehr als ${m} mm. Bohrung tiefer als Gewinde, Gewinde tiefer als das Minimum. Passt.`, grundloch({ d, b, t }, { b: `${b}`, t: `${t}` })],
    ]);
  },
  gw6: () => {
    const b: Bild = () => innengewinde({ m: 'M10', b: 'b', t: 't₁' });
    return E([
      ['Stell dir vor, du stehst an der Maschine. Welche Zahlen brauchst du von der Zeichnung? Und welche kennst du auch ohne sie?', b],
      ['M10 brauchst du. Es sagt, welches Gewinde es ist. Der Gewinde-Aussendurchmesser wird also bemasst.', hebe(gelb(b, [70, 90, 70, 170]), 'M10')],
      ['Zwei Tiefen musst du einstellen: die nutzbare Gewindetiefe b und die Bohrlochtiefe t₁. Beide werden bemasst.', hebe(gelb(b, [...TIEF_B], [...TIEF_T]), 'b', 't₁')],
      ['Und das Kernloch? Zu M10 gehört immer der gleiche Bohrer. Er steht in der Tabelle: ⌀8,5 mm.', tab('Bohrer für das Kernloch', [['Gewinde', 'Bohrer'], ...[8, 10, 12].map((d) => [`M${d}`, `⌀${fmt(REGEL_TB[d].bohrer)}`])], [150, 150], 2)],
      ['Nicht bemasst wird also <b>der Kerndurchmesser</b>. Stünde er auch da, wäre das Loch doppelt bestimmt. Bei einem Fehler wüsste niemand, was gilt.', gelb(b, [100, 98, 340, 98], [100, 162, 340, 162])],
    ]);
  },
  gw10: (p) => {
    const { f, min, l: L, e } = einschraub(p as { w: number; d: number; s: number; a: number }), d = p.d as number, s = p.s as number, b = L - s, t = b + e, m = fmt(min, 1), F = fmt(f), et = fmt(e, 1), tt = fmt(t, 1), e1 = fmt(AUSLAUF_TB[d], 1);
    return E([
      [gegGes(`M${d}, Platte s = ${s} mm, ${STOFF[p.w]}, Auslauf ${['Regel', 'kurz', 'lang'][p.a]}`, 'L_e, l, b, e und t₁'), () => innengewinde({ m: `M${d}`, b: 'b', t: 't₁' })],
      ['Mach dir ein Bild vom Schnitt. Die Schraube geht zuerst durch die Platte, dann ins Gewinde. Darunter muss noch Platz bleiben.', grundloch({ d, s, l: L, b, t }, { s: `s = ${s}` })],
      [`a) Wie viel muss tragen? ${p.w === 0 ? 'Hochfester Stahl hält viel aus. Es genügt 0,8 · d' : p.w === 1 ? 'Bei normalem Stahl gilt mindestens 1 · d' : 'Leichtmetall ist weich. Hier ist 1,6 · d gewählt'}: ${eq(`L_e = ${F} · ${d} mm = ${l(`${m} mm`)}`)}`, mitZeilen(grundloch({ d, s, b, t, le: min }, { le: `${m}` }), [`L_e = ${F} · ${d} = ${m} mm`], R1)],
      [`b) Die Schraube muss durch die Platte und so tief ins Gewinde: ${eq(`${s} + ${m} = ${fmt(s + min, 1)} mm`)} Nimm die nächste Normlänge, nie eine kürzere: l = ${l(`${L} mm`)}.`, mitZeilen(grundloch({ d, s, l: L, b, t }, { s: `${s}`, l: `${L}` }), [`l ≥ ${s} + ${m} = ${fmt(s + min, 1)} mm`, `Normlänge l = ${L} mm`], R1)],
      [`c) Die Platte braucht ${s} mm. Der Rest steckt im Gewinde: ${eq(`b = ${L} − ${s} = ${l(`${b} mm`)}`)} Weniger geht nicht, sonst steht die Schraube an, bevor die Platte fest ist.`, mitZeilen(grundloch({ d, s, l: L, b, t }, { s: `${s}`, ein: `${b}` }), [`b = l − s = ${L} − ${s} = ${b} mm`], R1)],
      [p.a === 0
        ? `d) Verlangt ist der Regelauslauf. Du liest ihn für M${d} direkt ab: e = ${l(`${et} mm`)}.`
        : `d) Verlangt ist der ${p.a === 1 ? 'kurze' : 'lange'} Auslauf. Du rechnest ihn aus e₁: ${eq(`${p.a === 1 ? '0,625' : '1,6'} · ${e1} mm = ${l(`${et} mm`)}`)}`,
      mitZeilen(tab('Auslauf e₁, Regelfall', [['Gewinde', 'e₁ in mm'], ...[8, 10, 12, 16].map((x) => [`M${x}`, fmt(AUSLAUF_TB[x], 1)])], [150, 150], [8, 10, 12, 16].indexOf(d) + 1), [p.a === 0 ? `e = e₁ = ${et} mm` : `e = ${p.a === 1 ? '0,625' : '1,6'} · ${e1} ≈ ${et} mm`], R1)],
      [`e) Die Bohrung reicht um den Auslauf tiefer als das Gewinde: ${eq(`t₁ = ${b} + ${et} = ${l(`${tt} mm`)}`)}`, mitZeilen(grundloch({ d, s, b, t }, { t: tt, e: et }), ['t₁ = b + e', `t₁ = ${b} + ${et} = ${tt} mm`], R1)],
      [`Kontrolle: In das Gewinde gehen ${b} mm, nötig sind ${m} mm. Bis zum Ende der Bohrung bleiben ${tt} − ${b} = ${et} mm frei. Die Schraube stösst nicht an.`, grundloch({ d, s, l: L, b, t }, { ein: `${b}`, e: et })],
    ]);
  },
  gw11: () => {
    const b: Bild = () => innengewinde({ m: 'M10', b: 'b', t: 't₁' });
    return E([
      ['Trenne zwei Dinge: Wie tief muss das Gewinde halten? Und wie viel Platz braucht das Werkzeug dahinter?', b],
      ['Das Halten ist die Tiefe b. Dafür zählen die Festigkeit, die Schraubenlänge und der Platz im Werkstück. Diese drei beeinflussen b also.', hebe(gelb(b, [...TIEF_B]), 'b')],
      ['Der Platz hinter dem Gewinde ist der Auslauf e. Er hängt vom Werkzeug ab. Ein Gewindebohrer braucht mehr Platz als ein Gewindewirbler.', gelbFeld(b, [280, 98, 340, 162])],
      ['a) Auf b hat <b>das Gewindebearbeitungsverfahren</b> keinen Einfluss. Es bestimmt nur e. Die Schraubenlänge dagegen zählt: Die Schraube darf nicht anstehen.', hebe(gelbFeld(b, [280, 98, 340, 162]), 'b')],
      ['b) Weicher Werkstoff reisst leichter aus. Dann müssen mehr Gänge tragen. Je weicher, desto tiefer: Am meisten braucht <b>Aluminium (Leichtmetall)</b>.', tiefen(2)],
      ['Verlockend ist «hochfester Stahl», weil er viel hält. Genau darum braucht er aber am wenigsten Tiefe: 0,8 · d.', tiefen(0)],
    ]);
  },
  gw27: (p) => {
    const [d, P, bo] = p.g as [number, number, number], Pt = fmt(P), k = fmt(bo, 2), r = REGEL_TB[d];
    return E([
      [gegGes(`Bezeichnung M${d}×${Pt}`, 'Steigung P und Bohrer für das Kernloch'), () => innengewinde({ m: `M${d}×${Pt}` })],
      ['Zerlege die Bezeichnung. Steht hinter dem × eine Zahl, ist es ein Feingewinde. Die Zahl sagt, wie weit zwei Spitzen auseinander sind.', teile([['M', 'metrisch'], [String(d), 'Nenn-⌀'], [`×${Pt}`, 'Steigung']], 2)],
      [`a) Die Steigung liest du direkt ab: P = ${l(`${Pt} mm`)}.`, teile([['M', 'metrisch'], [String(d), 'Nenn-⌀ in mm'], [Pt, 'P in mm']], 2)],
      ['b) Der Bohrer lässt so viel Material stehen, wie die Zähne brauchen. Am Durchmesser ist das eine Steigung.', kernloch(d, P, { m: `d = ${d}`, k: '?' })],
      [`Einsetzen: ${eq(`${d} mm − ${Pt} mm = ${l(`${k} mm`)}`)}`, mitZeilen(kernloch(d, P, { m: `d = ${d}`, k }), ['Kernloch-Bohrer = d − P', `${d} − ${Pt} = ${k} mm`], R1)],
      [`Kontrolle: Vergleiche mit dem Regelgewinde M${d}. Dort ist P = ${fmt(r.P)} mm und der Bohrer ⌀${fmt(r.bohrer)}. Das Feingewinde hat kleinere Zähne, also muss sein Bohrer grösser sein. ${k} > ${fmt(r.bohrer)}: stimmt.`, tab('Regel und fein', [['Gewinde', 'P', 'Bohrer'], [`M${d}`, fmt(r.P), fmt(r.bohrer)], [`M${d}×${Pt}`, Pt, k]], [160, 120, 140], 2)],
    ]);
  },
  gw28: (p) => {
    const ds = [...(p.nahe as number[]), p.d as number].sort((a, b) => a - b), r = REGEL_TB[p.d], dp = p.d - r.P, k = fmt(dp, 2), bo = fmt(r.bohrer), gleich = Math.abs(dp - r.bohrer) < 0.001, i = ds.indexOf(p.d);
    const zeile = (n: number) => ds.map((d) => [`M${d}`, fmt(REGEL_TB[d].P), n ? fmt(d - REGEL_TB[d].P, 2) : '?']);
    return E([
      [gegGes(`Bohrer ⌀${bo} mm für ein Kernloch, Steigungen der Regelgewinde`, 'Gewinde M? und d − P'), () => innengewinde({ m: 'M?', b: 'b', t: 't₁' })],
      [`Der Bohrer macht nur das Kernloch. Das Gewinde wird grösser als ⌀${bo}. Es fehlt noch eine Steigung.`, kernloch(p.d, r.P, { m: 'M?', k: bo })],
      ['Die Steigung kennst du noch nicht, sie hängt vom Gewinde ab. Rechne darum für jedes mögliche Gewinde d − P.', tab('Probieren', [['Gewinde', 'P', 'd − P'], ...zeile(0)], [150, 120, 150])],
      [`a) Vergleiche mit dem Bohrer ⌀${bo}. Am nächsten liegt <b>M${p.d}</b>.`, tab('Vergleichen', [['Gewinde', 'P', 'd − P'], ...zeile(1)], [150, 120, 150], i + 1)],
      [`b) Für dieses Gewinde: ${eq(`${p.d} − ${fmt(r.P)} = ${l(`${k} mm`)}`)}`, mitZeilen(kernloch(p.d, r.P, { m: `M${p.d}`, k }), [`d − P = ${p.d} − ${fmt(r.P)} = ${k} mm`], R1)],
      [gleich ? `Kontrolle: ${k} mm ist genau der Bohrer. Rückwärts: ${bo} + ${fmt(r.P)} = ${p.d}. Also M${p.d}.` : `Kontrolle: ${k} mm und ⌀${bo} mm sind fast gleich. Die Tabelle rundet auf einen Bohrer, den man kaufen kann. Der Unterschied ist kleiner als 0,1 mm.`, tab('Tabelle', [['Gewinde', 'd − P', 'Bohrer'], ...ds.map((d) => [`M${d}`, fmt(d - REGEL_TB[d].P, 2), fmt(REGEL_TB[d].bohrer)])], [150, 140, 140], i + 1)],
    ]);
  },
  gw29: (p) => {
    const [d, P] = p.g as [number, number], a = p.art as 'regel' | 'fein' | 'links', bz = a === 'regel' ? `M${d}` : a === 'fein' ? `M${d}×${fmt(P)}` : `M${d}-LH`;
    const T: [string, string][] = [['M', 'metrisch'], [String(d), 'Nenn-⌀ in mm'], ...(a === 'fein' ? [[`×${fmt(P)}`, 'Steigung in mm'] as [string, string]] : a === 'links' ? [['-LH', 'Linksgewinde'] as [string, string]] : [])];
    const leer = T.map(([x]): [string, string] => [x, '?']);
    return E([
      ['Lies von links nach rechts. Jedes Stück der Bezeichnung hat eine eigene Bedeutung. Auch was fehlt, sagt dir etwas.', teile(leer)],
      [`Das M steht für metrisch. Die Zahl danach ist der Nenndurchmesser: ${l(`${d} mm`)}.`, teile(T.map((x, i) => (i < 2 ? x : leer[i])), 0, 1)],
      ['Gemessen wird über die Spitzen, also am Aussendurchmesser. Mit dem Kern hat die Zahl nichts zu tun. Darum fällt die Antwort mit «Kerndurchmesser» weg.', gelb(() => aussengewinde({ m: bz }), [276, 78, 442, 78], [276, 162, 442, 162])],
      [a === 'fein' ? 'Danach steht × und eine Zahl. Das gibt es nur beim Feingewinde.' : 'Es steht kein × mit einer Zahl. Also ist es ein Regelgewinde. Seine Steigung holst du aus der Tabelle.', teile(T, ...(a === 'fein' ? [2] : [1]))],
      [a === 'links' ? 'LH heisst «left hand». Das Gewinde ist linksgängig. Seine Gänge steigen nach links.' : 'LH fehlt. Dann ist das Gewinde rechtsgängig, der Normalfall. Seine Gänge steigen nach rechts.', drehsinnBild()],
      [`Zusammen: <b>${a === 'fein' ? 'Feingewinde' : 'Regelgewinde'}, Nenndurchmesser ${d} mm, ${a === 'links' ? 'linksgängig' : 'rechtsgängig'}</b>.${a === 'fein' ? ` b) Die Steigung ist die Zahl nach dem ×: P = ${l(`${fmt(P)} mm`)}.` : ''}`, teile(T, ...T.map((_, i) => i))],
    ]);
  },
  gw47: (p) => {
    const r = REGEL_TB[p.d], bo = fmt(r.bohrer), Pt = fmt(r.P), dp = fmt(p.d - r.P, 2), b: Bild = () => innengewinde({ m: `M${p.d}`, b: String(p.b), t: String(p.t) });
    const T: [string, string][] = [[`M${p.d}`, 'Gewinde'], [`×${p.b}`, 'Gewindetiefe'], [`/${p.t}`, 'Bohrtiefe']];
    return E([
      [gegGes(`Gewindesackloch M${p.d}×${p.b}/${p.t}`, 'Bohrer, Gewindetiefe, Bohrtiefe'), b],
      ['Drei Angaben stecken in der Kurzform. Sackloch heisst: Das Loch hat einen Boden. Darum braucht es zwei Tiefen.', teile(T.map(([x]) => [x, '?']))],
      [`a) Zuerst der Bohrer. M${p.d} ist ein Regelgewinde mit P = ${Pt} mm. ${eq(`d − P = ${p.d} − ${Pt} = ${dp} mm`)} In der Tabelle steht der Bohrer ⌀${l(`${bo} mm`)}.`, mitZeilen(kernloch(p.d, r.P, { m: `M${p.d}`, k: bo }), [`d − P = ${p.d} − ${Pt} = ${dp} mm`, `Bohrer ⌀${bo} mm`], R1)],
      [`b) Die Zahl nach dem × ist die nutzbare Gewindetiefe: ${l(`${p.b} mm`)}. Sie endet an der breiten Linie. Warnung: Das ist hier keine Steigung.`, hebe(gelb(b, [...TIEF_B]), String(p.b))],
      [`c) Nach dem Schrägstrich steht die Bohrtiefe: ${l(`${p.t} mm`)}. Die Spitze zählt nicht mit.`, hebe(gelb(b, [...TIEF_T]), String(p.t))],
      [`d) Ein Durchgangsgewinde geht ganz durch. Beide Tiefen fallen weg. Auf der Zeichnung steht <b>nur M${p.d}</b>. M${p.d}×${p.b} würde man als Steigung lesen.`, () => durchgang({ m: `M${p.d}` })],
      [`Kontrolle: Die Bohrung muss tiefer sein als das Gewinde. ${p.t} − ${p.b} = ${p.t - p.b} mm. So viel Platz hat der Gewindebohrer zum Auslaufen.`, gelbFeld(b, [280, 98, 340, 162])],
    ]);
  },
  gw53: (p) => {
    const q = p as { d: number; l1: number; l2: number; L: number }, b: Bild = () => stehbolzen(q), k = 400 / q.L, g1 = 120 + q.l1 * k, g2 = 520 - q.l2 * k, sch = q.L - q.l1 - q.l2;
    const teil = (aus: boolean): Bild => bild(230, 'Zwei Teile auf dem Bolzen', (s) => {
      for (const x of [80, 430]) s.append(el('rect', { x, y: 50, width: 130, height: 110, fill: schraffur(s, x < 200 ? 45 : -45), stroke: C.INK, 'stroke-width': 2.4 }));
      s.append(el('rect', { x: 170, y: 82, width: 300, height: 46, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
      for (const [a, c] of [[170, 250], [390, 470]]) for (const y of [87, 123]) s.append(el('line', { x1: a, x2: c, y1: y, y2: y, stroke: C.INK, 'stroke-width': 1 }));
      for (const x of [250, 390]) s.append(el('line', { x1: x, x2: x, y1: 82, y2: 128, stroke: C.INK, 'stroke-width': 2.4 }));
      wort(s, 145, 186, 'Linksgewinde', mitte); wort(s, 495, 186, 'Rechtsgewinde', mitte);
      const pf = (x1: number, x2: number) => pfeil(s, x1, 30, x2, 30);
      if (aus) { pf(180, 110); pf(460, 530); } else { pf(110, 180); pf(530, 460); }
      wort(s, 320, 36, aus ? 'auseinander' : 'zueinander', { ...mitte, 'font-weight': 700 }); wort(s, 320, 214, aus ? 'Bolzen in die andere Richtung drehen' : 'Bolzen drehen', mitte);
    });
    return E([
      [gegGes(`Stehbolzen M${q.d}, links LH, ganze Länge ${q.L} mm`, 'Gewindelänge links, Länge vom Schaft, Bewegung'), b],
      ['Suche die breiten Querlinien. Dort endet jeweils das nutzbare Gewinde. Zwischen den zwei Linien ist der Schaft glatt.', gelb(b, [g1, 76, g1, 144], [g2, 76, g2, 144])],
      [`a) Das linke Mass geht vom Ende bis zur breiten Linie: ${l(`${q.l1} mm`)}.`, gelb(b, [120, 178, g1, 178])],
      [`b) Für den Schaft gibt es kein Mass. Du ziehst beide Gewinde von der ganzen Länge ab: ${eq(`${q.L} − ${q.l1} − ${q.l2} = ${l(`${sch} mm`)}`)}`, mitZeilen(gelbFeld(b, [g1, 76, g2, 144]), [`${q.L} − ${q.l1} − ${q.l2} = ${sch} mm`], R1)],
      ['c) Links ist ein Linksgewinde, rechts ein Rechtsgewinde. Gleiche Drehung, aber umgekehrter Drehsinn. Die Teile wandern gegeneinander, wie beim Spannschloss: <b>Beide Teile nähern oder entfernen sich.</b>', teil(false)],
      ['Drehst du den Bolzen andersherum, gehen die Teile auseinander. Bei zwei gleichen Gewinden würden beide in die gleiche Richtung wandern. Das LH links macht den Unterschied.', teil(true)],
      [`d) Die Pfeile stehen an den breiten Linien aussen. Das ist die Höhe der Spitzen: <b>auf den Aussendurchmesser ${q.d} mm</b>.`, gelb(b, [76, 76, 200, 76], [76, 144, 200, 144])],
      [`Kontrolle: Alle drei Stücke zusammen: ${q.l1} + ${sch} + ${q.l2} = ${q.L} mm. Das ist die ganze Länge.`, gelb(b, [120, 228, 520, 228])],
    ]);
  },
  gw57: (p) => {
    const q = p.q as Spindel, b: Bild = () => spindel(q), n = q.Ph / q.P, tr = q.L - q.z, Pz = fmt(q.Pz);
    return E([
      [gegGes(`Tr${q.d}×${q.Ph} (P${q.P}) und Zapfen ${q.m}`, 'Gangzahl, Weg, zwei Längen'), b],
      ['Zerlege zuerst die Bezeichnung vom Trapezgewinde. Zwei Zahlen verwechselt man leicht: Steigung und Teilung.', teile([['Tr', 'Trapez'], [String(q.d), 'Nenn-⌀'], [`×${q.Ph}`, 'Steigung'], [`P${q.P}`, 'Teilung']], 2, 3)],
      [`a) Teile die Steigung durch die Teilung: ${eq(`${q.Ph} : ${q.P} = <b>${n}</b>`)} So viele Gänge laufen nebeneinander. Also <b>${GANG[n]}, Teilung ${q.P} mm</b>.`, mitZeilen(() => gaenge(n, { P: `P = ${q.P}`, Ph: `Ph = ${q.Ph}` }), [`n = ${q.Ph} : ${q.P} = ${n}`], R1)],
      [`b) Bei einer Umdrehung folgt die Mutter ihrem Gang. Sie kommt eine ganze Steigung weit: ${l(`${q.Ph} mm`)}, nicht nur ${q.P} mm.`, weg(n, `P = ${q.P}`, `1 Umdrehung = ${q.Ph} mm`)],
      [`c) Das Mass ${q.L} beginnt ganz links. Dort sitzt aber zuerst der kleine Zapfen mit ${q.z} mm ohne Gewinde. Zieh ihn ab: ${eq(`${q.L} − ${q.z} = ${l(`${tr} mm`)}`)}`, mitZeilen(gelbFeld(b, [70, 84, 96, 176]), [`${q.L} − ${q.z} = ${tr} mm`], R1)],
      [`d) ${q.m} hat eine Zahl nach dem ×. Das ist beim M-Gewinde die Steigung, nie die Länge: <b>Feingewinde, Steigung ${Pz} mm</b>.`, hebe(gelbFeld(b, [516, 88, 560, 172]), q.m)],
      [`e) Das Mass ${q.b} geht von der breiten Linie bis zum Ende. So lang ist das Gewinde am Zapfen nutzbar: ${l(`${q.b} mm`)}.`, hebe(gelb(b, [516, 88, 516, 172]), String(q.b))],
      [`Kontrolle: Gangzahl mal Teilung muss die Steigung geben. ${n} · ${q.P} = ${q.Ph} mm. Und ${tr} + ${q.z} = ${q.L} mm. Beides stimmt.`, hebe(b, /^Tr/, String(q.L))],
    ]);
  },
  gw58: (p) => {
    const q = p.q as { z: string; b: number; t: number }, b: Bild = () => rohrblock(q), k = 170 / 44, xt = 290 - q.t * k, xg = 290 - q.b * k, d = q.t - q.b;
    return E([
      [gegGes(`Rp ${q.z}, Masse ${q.b} und ${q.t} mm`, 'Bedeutung, Gewindetiefe, Unterschied'), b],
      ['a) Rp ist das Gegenstück zu R. Das Aussengewinde R ist ein Kegel. Es klemmt sich im geraden Loch fest und dichtet dort.', paarung(true)],
      ['Im Bild sind beide Gewindelinien parallel, das Loch ist also nicht kegelig: <b>Innengewinde, zylindrisch, im Gewinde dichtend</b>. Einen Dichtring braucht nur G.', gelb(b, [xg, 120, 290, 120], [xg, 220, 290, 220])],
      [`b) Das kürzere Mass endet an der breiten Linie. Dort hört das nutzbare Gewinde auf: ${l(`${q.b} mm`)}.`, hebe(gelb(b, [xg, 294, 290, 294], [xg, 120, xg, 220]), String(q.b))],
      [`c) Die Bohrung geht weiter: ${q.t} mm. Der Unterschied ist Platz zum Auslaufen: ${eq(`${q.t} − ${q.b} = ${l(`${d} mm`)}`)} Kontrolle: ${q.b} + ${d} = ${q.t}.`, mitZeilen(gelbFeld(b, [xt, 128, xg, 212]), [`${q.t} − ${q.b} = ${d} mm`], R1)],
      ['d) In der Ansicht schaust du auf die Seite mit der kleinen Bohrung. Das Gewinde ist auf der Rückseite: <b>Es liegt hinten und ist verdeckt.</b> Darum Strichlinien.', gelbKreis(b, [510, 170, 24])],
      ['e) Der Gewindegrund bleibt auch verdeckt offen. Beim Innengewinde liegt er aussen: <b>der grössere, der Gewinde-Aussen-⌀</b>.', gelbKreis(b, [510, 170, 50, true])],
      ['f) Die Pfeile an der Schnittlinie zeigen nach links. So blickst du auch: <b>von rechts nach links, wie die Pfeile</b>.', ring(b, [506, 38, 46, 32], [506, 312, 46, 32])],
    ]);
  },
};
