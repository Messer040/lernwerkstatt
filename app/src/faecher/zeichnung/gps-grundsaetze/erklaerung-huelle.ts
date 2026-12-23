// Bild-Erklärung Hüllbedingung prüfen (g31–g36): Hülle zeichnen, Prüfmittel zuordnen, rechnen, entscheiden.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { welleSpez } from './bilder14405';
import * as G from './bilderGrund';
import * as H from './bilderHuelle';
import { R, bild, bildVon, feld, hakenIn, kreuz, mass, merk, pfeil, ring, strich, wort } from './erklaerung-bilder';

interface Mass { d: number; t: number }
const f2 = (h: number) => (h / 100).toFixed(2).replace('.', ',');
const hoch = (p: Mass) => p.d * 100 + p.t, tief = (p: Mass) => p.d * 100 - p.t;
const angabe = (p: Mass) => `⌀${p.d} ±${(p.t / 100).toFixed(1).replace('.', ',')}`;

/** Welle in der Hülle: Bogen b, Dicke 2r. Zeigt, wie viel Platz in der Hülle bleibt. */
const inHuelle = (o: { r: number; b: number; oben?: string; lp?: string; unten?: string; frei?: boolean }): Bild => bild(250, 'Welle in der idealen Hülle', (s) => {
  const xa = 110, xb = 530, yo = 56, yu = 176, n = 40, ob: number[][] = [], un: number[][] = [], y0 = yu - o.b;
  for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n, x = (xa + xb) / 2 + (u * (xb - xa)) / 2, d = o.b * (1 - u * u); ob.push([x, y0 - 2 * o.r + d]); un.push([x, y0 + d]); }
  G.poly(s, [...ob, ...un.reverse()]);
  s.append(el('rect', { x: xa - 14, y: yo, width: xb - xa + 28, height: yu - yo, fill: 'none', stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '9 6' }));
  wort(s, 320, 40, o.oben ?? 'Hülle', { fill: C.L, 'font-weight': 600 });
  if (o.lp) { const u = -0.6, x = 320 + u * 210, d = o.b * (1 - u * u); mass(s, x, y0 - 2 * o.r + d, x, y0 + d); txt(s, x + 10, y0 - o.r + d + 6, o.lp, { 'font-size': 18, 'font-weight': 600 }); }
  if (o.frei) { mass(s, 320, y0 - 2 * o.r, 320, y0 - 2 * o.r + o.b, C.V); line(s, 320, y0 - 2 * o.r, 516, y0 - 2 * o.r, { stroke: C.V, 'stroke-dasharray': '5 4' }); txt(s, 332, y0 - 2 * o.r + o.b / 2 + 6, 'f', { 'font-size': 22, 'font-style': 'italic', 'font-weight': 700, fill: C.V }); }
  if (o.unten) wort(s, 320, 216, o.unten);
});
/** Bohrung im Schnitt: krumm oder gerade, Dorn (Gutseite) steckt oder klemmt. */
const bohrung = (o: { b: number; dorn?: 'davor' | 'geht' | 'klemmt'; d?: string; lp?: string; unten?: string; huelle?: string }): Bild => bild(270, 'Bohrung im Längsschnitt', (s) => {
  const xa = 210, xb = 520, cy = 128, r = 36, n = 30, K = (x: number) => { const u = (2 * (x - xa)) / (xb - xa) - 1; return o.b * (1 - u * u); };
  const X = Array.from({ length: n + 1 }, (_, i) => xa + ((xb - xa) * i) / n);
  for (const [pts] of [[[[xa, 40], [xb, 40], ...[...X].reverse().map((x) => [x, cy - r + K(x)])]], [[...X.map((x) => [x, cy + r + K(x)]), [xb, 226], [xa, 226]]]] as number[][][][]) {
    G.poly(s, pts); s.append(el('polygon', { points: pts.map((q) => q.join(',')).join(' '), fill: ref(s, 'hat'), opacity: 0.55, stroke: C.INK, 'stroke-width': 2 }));
  }
  line(s, xa, cy - r, xa, cy + r, { 'stroke-width': 2 }); line(s, xb, cy - r, xb, cy + r, { 'stroke-width': 2 });
  if (o.dorn) {
    const L = 290, x = o.dorn === 'geht' ? xa + 6 : o.dorn === 'davor' ? xa - L - 12 + 190 : xa - 150, x0 = o.dorn === 'davor' ? 36 : x, w = o.dorn === 'davor' ? 158 : L;
    G.rect(s, x0, cy - r + 3, w, 2 * r - 6, '#d8dde3'); if (o.dorn !== 'davor') G.rect(s, x0 - 30, cy - 15, 30, 30, '#d8dde3');
    if (o.d) wort(s, x0 + w / 2, cy + (o.dorn === 'davor' ? -6 : 24), o.d, { fill: C.L, 'font-weight': 700 });
    if (o.dorn === 'davor') pfeil(s, 60, cy + 48, 150, cy + 48, 'V');
  }
  mittellinie(s, 24, cy, xb + 16, cy);
  if (o.huelle) { for (const v of [-1, 1]) line(s, xa - 20, cy + v * (r - 3), xb + 20, cy + v * (r - 3), { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '9 6' }); txt(s, 538, cy + 7, o.huelle, { 'font-size': 18, fill: C.L, 'font-weight': 600 }); }
  if (o.lp) for (const x of [270, 460]) { mass(s, x, cy - r + K(x), x, cy + r + K(x)); wort(s, x + 24, cy + K(x) - 8, o.lp, { 'font-weight': 600 }); }
  if (o.unten) wort(s, 320, 256, o.unten);
});
/** Zahlenstrahl mit Toleranzbereich und Messwerten. */
const strahl = (p: Mass, w: number[], an: number[] = [], nr?: number): Bild => bild(212, 'Zweipunktmasse und Grenzmasse', (s) => {
  const X = (h: number) => 320 + ((h - p.d * 100) / p.t) * 170;
  s.append(el('rect', { x: X(tief(p)), y: 94, width: 340, height: 36, fill: C.M, opacity: 0.2 }));
  line(s, 40, 112, 600, 112, { 'stroke-width': 2 });
  for (const h of [tief(p), hoch(p)]) { line(s, X(h), 82, X(h), 138, { stroke: C.L, 'stroke-width': 3 }); wort(s, X(h), 162, f2(h), { fill: C.L, 'font-weight': 700 }); }
  wort(s, X(tief(p)), 188, 'Mindestmass', { fill: C.L }); wort(s, X(hoch(p)), 188, 'Höchstmass', { fill: C.L });
  const gesehen: number[] = [];
  w.forEach((h, i) => {
    const gut = h >= tief(p) && h <= hoch(p), nah = gesehen.filter((g) => Math.abs(X(g) - X(h)) < 26).length; gesehen.push(h);
    s.append(el('circle', { cx: X(h), cy: 112, r: an.includes(i) ? 10 : 7, fill: gut ? C.M : C.F, stroke: C.INK, 'stroke-width': an.includes(i) ? 2 : 0 }));
    wort(s, X(h), 72 - nah * 21, String(nr ?? i + 1), { 'font-weight': 700, fill: gut ? C.M : C.F });
  });
});

type Fall = 'gut' | 'form' | 'klein' | 'gross';
interface Prot extends Mass { e: boolean; fall: Fall; w: number[] }

export const HUELLE: SchrittMap = {
  g31: (p: Mass & { form: H.Form }) => {
    const b = bildVon('g31', p), H1 = f2(hoch(p)), T1 = f2(tief(p)), FORM = { krumm: 'krumm', tonne: 'in der Mitte dicker', sattel: 'in der Mitte dünner' }[p.form];
    const deut: Bild = () => H.huelleDeutung({ form: p.form, huelle: `Hülle ⌀${H1}`, lp: `jedes Zweipunktmass LP ≥ ${T1}` });
    const b2: Bild = () => welleSpez([angabe(p)]);
    return E([
      [gegGes(`Welle ${l(angabe(p))}, dahinter ein E im Kreis`, 'Bedeutung von E, Durchmesser der Hülle, gleichwertige Angabe'), b],
      [`Rechne zuerst die Grenzmasse. ${eq(`${p.d} + ${f2(p.t)} = ${l(`${H1} mm`)}`)} ist das Höchstmass, ${eq(`${p.d} − ${f2(p.t)} = ${l(`${T1} mm`)}`)} das Mindestmass.`, mitZeilen(b2, [`Höchstmass ${H1} mm`, `Mindestmass ${T1} mm`])],
      [`Jetzt kommt das E dazu. Die gezeichnete Welle ist ${FORM}, stark übertrieben. Mit zwei Punkten gemessen kann sie trotzdem gut sein.`, hebe(deut, 'LP')],
      [`a) E stellt zwei Bedingungen: ${R('g31', p, 0)}.`, deut],
      [`b) Die Hülle begrenzt die Welle nach aussen. Dort sitzt das meiste Material, also das Höchstmass: ${l(`${H1} mm`)}.`, merk(hebe(deut, `Hülle ⌀${H1}`), `Hülle = ${p.d} + ${f2(p.t)} = ${H1} mm`)],
      ['«… passt in eine Hülle mit dem Mindestmass» wäre unmöglich eng. Schon eine genau mittelgrosse Welle ginge nicht hinein.', kreuz(tausche(deut, [`Hülle ⌀${H1}`, `Hülle ⌀${T1}?`]), 320, 75, 86, 12)],
      [`c) Übersetze beide Bedingungen in Zeichen. Hülle aussen herum = GN, gehört zum Höchstmass. Zweipunktmass = LP, gehört zum Mindestmass. Also: ${R('g31', p, 2)}.`, mitZeilen(deut, [`${H1} mm: GN (Hülle)`, `${T1} mm: LP (Zweipunktmass)`])],
      ['Kontrolle: GX wäre der grösste Zylinder, der <b>innen</b> hineinpasst. Das passt zur Bohrung, nicht zur Welle. GN ist richtig.', bohrung({ b: 0, huelle: 'GX', unten: 'GX gehört zur Bohrung' })],
    ]);
  },
  g32: (p: Mass) => {
    const b = bildVon('g32', p), H1 = f2(hoch(p)), T1 = f2(tief(p));
    return E([
      [gegGes(`Welle ${l(`${angabe(p)} Ⓔ`)}, Messschieber (1), Lehrring (2)`, 'Aufgabe jedes Prüfmittels, Durchmesser des Lehrrings'), b],
      ['Das E verlangt zwei Dinge: jedes Zweipunktmass gross genug und die ganze Welle in der Hülle. Ordne jedem Prüfmittel eines davon zu.', () => H.huelleDeutung({ form: 'krumm', huelle: `Hülle ⌀${H1}`, lp: `jedes LP ≥ ${T1}` })],
      [`a) Der Messschieber berührt nur zwei Punkte. Er sieht die Dicke an einer Stelle: ${R('g32', p, 0)}, also ≥ ${T1} mm.`, ring(ring(hebe(b, 'berührt an 2 Punkten'), 190, 120, 16), 190, 230, 16)],
      [`b) Der Lehrring umfasst die Welle und muss über die ganze Länge gleiten. Eine Krümmung bremst ihn. Er prüft: ${R('g32', p, 1)}.`, strich(hebe(b, 'über die ganze Länge'), [350, 150, 620, 150], [350, 210, 620, 210])],
      [`c) Der Ring spielt die Hülle nach. Er muss auch über die dickste gute Welle gehen: ${eq(`${p.d} + ${f2(p.t)} = ${l(`${H1} mm`)}`)}.`, mitZeilen(b, [`Lehrring = ${p.d} + ${f2(p.t)} = ${H1} mm`], { resultat: true })],
      [`Kontrolle: Ein Ring mit ${T1} mm würde eine gute Welle von ${f2(p.d * 100)} mm abweisen. ${T1} mm kann also nicht stimmen.`, mitZeilen(kreuz(b, 490, 122, 40, 34), [`${T1} < ${f2(p.d * 100)}: Ring klemmt`])],
      [`d) Beide Geräte sind nur Werkzeuge. ${R('g32', p, 3)}. Das ist der Grundsatz der Dualität.`, () => welleSpez([angabe(p), '(E)'])],
      ['«Mit dem E muss man immer einen Lehrring nehmen» stimmt nicht. Auch eine Koordinatenmessmaschine kann die Hülle bestimmen: Sie tastet Punkte ab und rechnet den Zylinder.', (() => dazu(() => H.huelleDeutung({ form: 'krumm', huelle: 'Hülle, gerechnet aus Punkten', lp: 'angetastete Punkte' }), (s) => { for (let i = 0; i <= 8; i++) { const u = -1 + i / 4, d = 18 * (1 - u * u); for (const y of [95 + d, 195 + d]) s.append(el('circle', { cx: 320 + u * 186, cy: y, r: 5, fill: C.V })); } }))()],
    ]);
  },
  g33: (p: Prot) => {
    const b = bildVon('g33', p), H1 = f2(hoch(p)), T1 = f2(tief(p)), geht = p.fall === 'gut' || p.fall === 'klein';
    const aus = p.w.findIndex((x) => x < tief(p) || x > hoch(p)), zelle = (i: number): [number, number, number, number] => [16 + 196 + i * 104, 188, 104, 38];
    const lehre = `Lehrring (Gutlehre): ${geht ? 'geht über die ganze Länge' : 'geht nicht drüber'}`;
    return E([
      [gegGes(`Welle ${l(`${angabe(p)}${p.e ? ' Ⓔ' : ''}`)}, vier Zweipunktmasse, Ergebnis mit dem Lehrring`, 'Entscheid und Durchmesser des Lehrrings'), b],
      [`Grenzmasse: ${eq(`${p.d} − ${f2(p.t)} = ${l(`${T1} mm`)}`)} und ${eq(`${p.d} + ${f2(p.t)} = ${l(`${H1} mm`)}`)}. Der Bereich dazwischen ist grün.`, strahl(p, [])],
      [aus < 0 ? 'Trage die vier Messwerte ein. Alle liegen im grünen Bereich. Das Mass ist überall gut.' : `Trage die vier Messwerte ein. Stelle ${aus + 1} mit ${f2(p.w[aus])} mm liegt ${p.w[aus] < tief(p) ? 'unter dem Mindestmass' : 'über dem Höchstmass'}.`, aus < 0 ? strahl(p, p.w) : strahl(p, p.w, [aus])],
      [p.e ? `Ein E steht da. Also zählt auch der Lehrring. Er ${geht ? 'geht über die ganze Länge: Die Hülle ist eingehalten.' : aus < 0 ? 'geht nicht drüber, obwohl jedes Mass gut ist: Die Welle ist krumm oder unrund.' : 'geht nicht drüber. Das passt zur zu dicken Stelle.'}` : `Schau genau hin: Hier steht <b>kein</b> E. Damit ist keine Hülle verlangt. Dass der Ring ${geht ? 'drübergeht' : 'klemmt'}, zählt nicht.`, p.e ? hebe(b, 'E', lehre) : ring(hebe(b, lehre), 402, 30, 24, 20)],
      [`a) Der Entscheid lautet: ${R('g33', p, 0)}.`, merk(aus < 0 ? b : feld(b, zelle(aus)), aus >= 0 ? `${f2(p.w[aus])} ${p.w[aus] < tief(p) ? '<' : '>'} ${p.w[aus] < tief(p) ? T1 : H1}: Ausschuss` : p.e && !geht ? 'Masse gut, Hülle verletzt: Ausschuss' : p.e ? 'Masse gut, Hülle gut: Gut' : 'Masse gut, keine Hülle verlangt: Gut')],
      [aus >= 0 ? (p.w[aus] < tief(p) ? 'Dass der Lehrring drübergeht, rettet das Teil nicht. Ein Ring merkt nie, wenn eine Welle zu dünn ist.' : p.e ? '«Formfehler» wäre der falsche Grund. Der Ring klemmt zwar, aber die Ursache ist das zu grosse Mass.' : 'Ein einziger schlechter Wert genügt. Drei gute Stellen gleichen ihn nicht aus.')
        : p.e && !geht ? '«Gut» wäre die Antwort ohne E. Die Zweipunktmasse allein sehen die Krümmung nicht.' : p.e ? '«Formfehler, die Hülle ist verletzt» passt nicht: Dann müsste der Ring irgendwo klemmen.' : geht ? '«Formfehler, die Hülle ist verletzt» passt nicht: Ohne E ist gar keine Hülle verlangt. Der Ring geht hier sogar drüber.' : '«Formfehler, die Hülle ist verletzt» wäre mit E richtig. Ohne E gilt die Unabhängigkeit: Das Mass begrenzt die Form nicht.',
      aus >= 0 ? strahl(p, [p.w[aus]], [0], aus + 1) : geht ? inHuelle({ r: 54, b: 6, oben: p.e ? `Hülle ⌀${H1}` : `⌀${H1} (nicht verlangt)`, unten: 'Welle liegt ganz in der Hülle' }) : inHuelle({ r: 50, b: 40, oben: p.e ? `Hülle ⌀${H1}` : `⌀${H1} (nicht verlangt)`, lp: 'LP gut', unten: p.e ? 'ragt oben hinaus: verletzt' : 'Krümmung ist hier erlaubt' })],
      [`b) Der Lehrring hat das Höchstmass, damit jede gute, gerade Welle hineinpasst: ${l(`${H1} mm`)}.`, mitZeilen(b, [`Lehrring = ${p.d} + ${f2(p.t)} = ${H1} mm`], { resultat: true })],
    ]);
  },
  g34: (p: Mass) => {
    const b = bildVon('g34', p), H1 = f2(hoch(p)), T1 = f2(tief(p));
    return E([
      [gegGes(`Bohrung ${l(`${angabe(p)} Ⓔ`)}.`, 'Gutseite des Dorns, grösstes erlaubtes Zweipunktmass, Entscheid'), b],
      ['Bei der Bohrung ist alles umgekehrt als bei der Welle. Kleine Bohrung = viel Material. Die Hülle liegt innen: der dickste Zylinder, der noch hineinpasst.', bohrung({ b: 0, huelle: 'Hülle', unten: 'Bohrung im Schnitt' })],
      [`a) Der Dorn spielt den Bolzen nach. Er muss in jede gute Bohrung passen, auch in die engste: ${eq(`${p.d} − ${f2(p.t)} = ${l(`${T1} mm`)}`)}.`, mitZeilen(bohrung({ b: 0, dorn: 'davor', d: `⌀${T1}` }), [`Gutseite = ${p.d} − ${f2(p.t)} = ${T1} mm`], { resultat: true })],
      [`b) Nach oben begrenzt das Zweipunktmass. Keine Stelle darf weiter sein als das Höchstmass: ${eq(`${p.d} + ${f2(p.t)} = ${l(`${H1} mm`)}`)}.`, mitZeilen(bohrung({ b: 0, lp: 'LP' }), [`LP ≤ ${p.d} + ${f2(p.t)} = ${H1} mm`], { resultat: true })],
      ['c) Jetzt das Rätsel: Alle Zweipunktmasse stimmen, der Dorn geht aber nicht hinein. Zeichne eine krumme Bohrung. Sie ist überall gleich weit.', bohrung({ b: 24, lp: 'LP' })],
      [`Der gerade Dorn stösst an der Krümmung an. Darum: ${R('g34', p, 2)}.`, merk(bohrung({ b: 24, dorn: 'klemmt', unten: 'Der Dorn stösst oben an' }), 'Mass gut, Form schlecht: Ausschuss')],
      ['«Gut: Alle Zweipunktmasse liegen in der Toleranz» gälte ohne E. Mit E muss der gerade Bolzen garantiert hineinpassen.', bohrung({ b: 0, dorn: 'geht', unten: 'So muss es sein: Dorn geht ganz hinein' })],
      [`Kontrolle: Gutseite ${T1} mm ist kleiner als das Höchstmass ${H1} mm. Der Unterschied ${f2(2 * p.t)} mm ist genau die Masstoleranz.`, mitZeilen(b, [`${H1} − ${T1} = ${f2(2 * p.t)} mm`])],
    ]);
  },
  g35: (p: Mass) => {
    const b = bildVon('g35', p), H1 = f2(hoch(p));
    return E([
      ['Zwei Lehren haben dasselbe Mass, aber nicht dieselbe Meinung. Vergleiche ihre Form: Wo berühren sie die Welle?', b],
      ['Die Rachenlehre fasst nur oben und unten an einer schmalen Stelle. Dort ist die krumme Welle nicht dicker als eine gerade.', feld(b, [172, 78, 36, 160])],
      [`a) Darum geht sie drüber: ${R('g35', p, 0)}. Die Krümmung daneben merkt sie nicht.`, hebe(b, 'geht drüber')],
      [`«Sie hat ein grösseres Mass als der Lehrring» stimmt nicht. Beide haben ${H1} mm, das Höchstmass.`, mitZeilen(b, [`1: ${H1} mm    2: ${H1} mm`.replace('    ', ' · ')])],
      ['b) Der Lehrring umfasst die Welle ganz. Er ist das Gegenstück, wie das spätere Lager. Weil die Welle krumm ist, bleibt er stecken.', hebe(b, 'klemmt')],
      [`Taylor macht daraus eine Regel: ${R('g35', p, 1)}. Die Gutlehre prüft, ob die Teile zusammengehen. Dafür muss sie so lang sein wie die Paarung.`, bild(210, 'Gutlehre und Ausschusslehre', (s) => {
        G.kasten(s, 16, 20, 290, 150, [], {}); G.kasten(s, 334, 20, 290, 150, [], { fill: '#f2f4f7' });
        wort(s, 161, 48, 'Gutlehre', { 'font-weight': 700 }); wort(s, 479, 48, 'Ausschusslehre', { 'font-weight': 700 });
        G.rect(s, 61, 68, 200, 44); mittellinie(s, 51, 90, 271, 90); G.rect(s, 414, 68, 130, 44); mittellinie(s, 404, 90, 554, 90);
        for (const y of [56, 112]) G.rect(s, 61, y, 200, 12, '#d8dde3', 1.4);
        for (const y of [58, 112]) G.rect(s, 472, y, 14, 10, '#d8dde3', 1.4);
        wort(s, 161, 152, 'umfasst: Mass und Form'); wort(s, 479, 152, '2 Punkte: nur ein Mass'); wort(s, 320, 200, 'schematisch', { fill: C.GRAU });
      })],
      ['Die Ausschusslehre darf <b>nicht</b> drübergehen. Würde sie die ganze Welle umfassen, hielten die dicken Enden sie auf. Die zu dünne Stelle bliebe unentdeckt.', bild(230, 'Zu dünne Stelle in der Mitte', (s) => {
        G.rect(s, 90, 84, 150, 80); G.rect(s, 400, 84, 150, 80); G.rect(s, 240, 98, 160, 52);
        mittellinie(s, 76, 124, 564, 124); for (const [y, h] of [[66, 32], [150, 32]]) G.rect(s, 306, y, 28, h, '#d8dde3', 1.4);
        wort(s, 320, 48, '2 Punkte finden die dünne Stelle', { fill: C.M, 'font-weight': 600 }); hakenIn(s, 366, 78, 0.8); wort(s, 165, 200, 'hier dick genug'); wort(s, 475, 200, 'hier dick genug');
      })],
      [`c) In der Angabe steht ein E. Also muss die Hülle ⌀${H1} mm eingehalten sein. Der Ring klemmt: ${R('g35', p, 2)}. «Alle Zweipunktmasse stimmen» reicht mit E nicht.`, merk(hebe(b, 'klemmt'), 'mit E entscheidet der Lehrring')],
    ]);
  },
  g36: (p: Mass & { x: number }) => {
    const b = bildVon('g36', p), H1 = f2(hoch(p)), T1 = f2(tief(p)), F = f2(hoch(p) - p.x), X = f2(p.x);
    return E([
      [gegGes(`Welle ${l(`${angabe(p)} Ⓔ`)}, überall gleiches Zweipunktmass ${l(`${X} mm`)}.`, 'grösste Krümmung f'), b],
      ['Denke dir ein gerades Rohr, durch das die Welle muss. Je krummer sie ist, desto weiter muss das Rohr sein. Platzbedarf = Dicke + Krümmung f.', inHuelle({ r: 46, b: 28, oben: 'nötige Hülle = Dicke + f', lp: 'Dicke', frei: true })],
      [`Das Rohr darf höchstens das Höchstmass haben: ${eq(`${p.d} + ${f2(p.t)} = ${l(`${H1} mm`)}`)}.`, mitZeilen(hebe(b, 'Hülle = Höchstmass'), [`Hülle = ${p.d} + ${f2(p.t)} = ${H1} mm`])],
      [`a) Von der Hülle ziehst du die Dicke ab. Der Rest gehört der Krümmung: ${eq(`f = ${H1} − ${X} = ${l(`${F} mm`)}`)}.`, mitZeilen(hebe(b, 'f'), [`f = ${H1} − ${X} = ${F} mm`], { resultat: true })],
      [`Kontrolle: ${X} + ${F} = ${H1} mm. Die Welle füllt die Hülle genau aus. ${p.x === tief(p) ? 'Sie ist so dünn wie erlaubt, darum ist f so gross wie die ganze Masstoleranz.' : `Mehr als die Masstoleranz ${f2(2 * p.t)} mm kann f nie werden.`}`, mitZeilen(b, [`${X} + ${F} = ${H1} mm`])],
      [`b) Jetzt ist die Welle überall ${H1} mm dick. Dann gilt f = ${H1} − ${H1} = 0. Es bleibt kein Platz: ${R('g36', p, 1)}.`, inHuelle({ r: 60, b: 0, oben: `Hülle ⌀${H1}`, lp: H1, unten: 'kein Platz für eine Krümmung' })],
      [`«So krumm wie die ganze Masstoleranz» gilt am anderen Ende: wenn die Welle überall nur ${T1} mm hat.`, inHuelle({ r: 40, b: 40, oben: `Hülle ⌀${H1}`, lp: T1, frei: true, unten: `f = ${f2(2 * p.t)} mm` })],
      [`c) Ohne E verschwindet die Hülle. Mass und Form sind unabhängig: ${R('g36', p, 2)}. Wer die Krümmung begrenzen will, braucht eine Geradheitstoleranz.`, dazu(() => H.huelleDeutung({ form: 'krumm', huelle: 'ohne E: keine Hülle', lp: 'nur LP wird geprüft' }), (s) => { s.querySelectorAll('rect[stroke-dasharray]').forEach((r) => r.remove()); })],
    ]);
  },
};
