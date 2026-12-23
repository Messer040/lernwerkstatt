// Eigene Schritte zum Paket «Vorrichtung mit Spannhebel» (docs/BILD_ERKLAERUNG.md).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, txt } from '../../../core/draw/svg';
import { passung } from '../passungen/erklaerung-bilder';
import * as B from './vorrichtung-bilder';
import * as V from './vorrichtung';

const BST = ['A', 'B', 'C', 'D'];
const num = (v: B.VPos[], zu = false): Bild => () => B.vorrichtung({ zu, nummern: V.mitNummern(v) });
const schnitt = (o: Parameters<typeof B.schnittGelenk>[0] = {}): Bild => () => B.schnittGelenk(o);
const im = (t: string) => (t === 'Lasche' ? 'in der Lasche' : `im ${t}`);

export const VORRICHTUNG_SCHRITTE: SchrittMap = {
  mzb1: (p) => {
    const n = p.n as [B.VPos, B.VPos[]][], teil = (k: number): Bild => () => B.vorrichtung({ nummern: n.slice(0, k).map(([v], i) => [v, BST[i]]) });
    return E([
      ['Verschaffe dir zuerst einen Überblick. Rechts ist der Griff, links liegt das Werkstück unter der Bohrbuchse.', num([])],
      ...n.map(([v], i): [string, Bild] => [`${BST[i]}: ${V.WARUM[v]} Das ist Pos. ${V.POS[v]}.`, teil(i + 1)]),
      ['Zum Schluss alle Positionen im Zusammenhang, vom Griff bis zum Werkstück.', () => B.vorrichtung({ nummern: V.mitNummern(B.VPOS) })],
    ]);
  },

  mzb2: () => E([
    ['Offene Stellung: Winkelhebel (4) und Lasche (5) bilden ein Knie. Der Druckbolzen (6) steht rechts.', num(V.SPANNER)],
    [`Du schwenkst den Griff nach links. ${f('Die Handkraft')} dreht den Winkelhebel um den grossen Stift.`, () => B.vorrichtung({ zu: true, fluss: 1 })],
    ['Das Knie streckt sich. Der Winkelhebel drückt auf die Lasche.', () => B.vorrichtung({ zu: true, fluss: 2 })],
    ['a) Die Lasche schiebt den Druckbolzen nach links. Drehen kann er nicht, die Lasche steckt in seinem Schlitz.', () => B.vorrichtung({ zu: true, fluss: 3 })],
    ['b) Vorne sitzt die Einstellschraube und drückt auf das Werkstück. Der Weg der Kraft: 3 → 4 → 5 → 6 → 7.', () => B.vorrichtung({ zu: true, fluss: 4 })],
    ['c) und d) Die Einstellschraube (7) stellt den Abstand zum Werkstück ein. Die Rändelmutter (8) kontert sie.', num(['einstell', 'raendel'], true)],
  ], { falle: 'Die Rändelmutter spannt nicht. Sie sichert nur die Einstellung.' }),

  mzb3: (p) => E([
    ['Lies die Stückliste von unten nach oben. Pos. 1 steht direkt über dem Kopf.', () => V.stueckliste()],
    ['a) Zeilen ohne Normnummer sind Eigenteile: Pos. 1 bis 7. Es braucht 7 Einzelteilzeichnungen.', () => V.stueckliste([1, 2, 3, 4, 5, 6, 7])],
    p.z === 'stifte'
      ? ['b) Zylinderstifte sind Pos. 11 bis 15. Vier Zeilen haben Menge 1, eine hat Menge 2.', () => V.stueckliste([11, 12, 13, 14, 15])]
      : ['b) Normteile sind Pos. 8 bis 16. Sechs Zeilen haben Menge 1, drei haben Menge 2.', () => V.stueckliste([8, 9, 10, 11, 12, 13, 14, 15, 16])],
    p.z === 'stifte' ? ['Zusammen: 4 · 1 + 1 · 2 = 6 Zylinderstifte.', () => V.stueckliste([15])] : ['Zusammen: 6 · 1 + 3 · 2 = 12 Normteile.', () => V.stueckliste([9, 10, 15])],
    [`c) Die Normnummer macht das Teil eindeutig. d) ${p.d.q} bedeutet: ${p.d.r}.`, () => V.stueckliste([p.d.pos])],
  ], { falle: 'Positionen zählen ist nicht gleich Stück zählen. Die Spalte «Menge» entscheidet.' }),

  mzb4: (p) => {
    const v = p.v as keyof typeof V.STIFTE, s = V.STIFTE[v], bu = BST[p.m[V.SID.indexOf(v)]], b = schnitt({ nummern: [v], texte: [bu], hervor: v });
    return E([
      [gegGes(`${s.geg}; Stifte ⌀16 × 65, ⌀10 × 30, ⌀10 × 22`, `Stift ${bu} und sein Überstand`), schnitt({ nummern: V.SID, texte: (p.m as number[]).map((i) => BST[i]) })],
      [`Stift ${bu} sitzt ${s.wo}. Der Schnitt zeigt, durch welche Teile er geht.`, b],
      [`a) Alle Breiten zusammenzählen: ${s.rech} mm.`, mitZeilen(b, [`${s.rech} mm`])],
      [`b) Der Stift muss etwas länger sein. Passend ist ⌀${s.d} × ${s.L}, das ist Pos. ${V.POS[v]}.`, mitZeilen(b, [`${s.rech} mm`, `Pos. ${V.POS[v]}: L = ${s.L} mm`])],
      [`c) Der Rest verteilt sich auf zwei Seiten: (${s.L} − ${s.b}) : 2 = ${fmt((s.L - s.b) / 2, 1)} mm.`, mitZeilen(b, [`(${s.L} − ${s.b}) : 2 = ${fmt((s.L - s.b) / 2, 1)} mm`], { resultat: true })],
      [`Kontrolle: ${fmt((s.L - s.b) / 2, 1)} + ${s.b} + ${fmt((s.L - s.b) / 2, 1)} = ${s.L} mm. Die runden Kuppen stehen vor, die ganze Bohrung trägt.`, schnitt({ nummern: V.SID, texte: ['11', '12', '13'] })],
    ]);
  },

  mzb5: (p) => {
    const q = p.q as V.Fall, [a, b] = V.spiel(q.F, q.W), [c, d] = V.spiel(q.Lo, q.W), N = `⌀${q.d}`;
    const fest = passung({ N, bn: q.fk, B: q.F, wn: 'm6', W: q.W }), los = passung({ N, bn: q.lk, B: q.Lo, wn: 'm6', W: q.W });
    return E([
      [gegGes(`Stift ${N} m6, Bohrung ${im(q.ft)} ${q.fk}, Bohrung ${im(q.lt)} ${q.lk}`, 'Übermass und Spiel, dann die Funktion'), schnitt({ hervor: q.v })],
      [`Zuerst die feste Seite. ${q.fk} liegt ganz unter der Nulllinie, m6 ganz darüber.`, fest()],
      [`a) Grösste Bohrung, kleinster Stift: ES − ei = ${V.mi(q.F[1])} − ${q.W[0]} = ${V.mi(a)} µm.`, fest({ g: 2 })],
      [`b) Kleinste Bohrung, grösster Stift: EI − es = ${V.mi(q.F[0])} − ${q.W[1]} = ${V.mi(b)} µm. Beide Werte sind negativ: immer Übermass.`, fest({ g: 2, k: 2 })],
      [`c) Jetzt die bewegliche Seite: ES − ei = ${q.Lo[1]} − ${q.W[0]} = ${c} µm.`, los({ g: 2 })],
      [`d) EI − es = ${q.Lo[0]} − ${q.W[1]} = ${d} µm. Beide Werte sind positiv: immer Spiel.`, los({ g: 2, k: 2 })],
      [`e) Der Stift sitzt fest ${im(q.ft)} und dreht ${im(q.lt)}. So kann er nicht herausfallen, und das Gelenk bleibt beweglich.`, schnitt({ hervor: q.v })],
    ], { falle: 'Der Stift ist überall gleich (m6). Fest oder beweglich entscheidet nur die Bohrung.' });
  },

  mzb6: (p) => {
    const q = p.q as V.Fall, h: [number, number] = [0, q.d === 10 ? 15 : 18], [a, b] = V.spiel(h, q.W), pl = passung({ N: `⌀${q.d}`, bn: 'H7', B: h, wn: 'm6', W: q.W });
    const [fa] = V.spiel(q.F, q.W), [, lb] = V.spiel(q.Lo, q.W);
    return E([
      [gegGes(`⌀${q.d} H7 (0 bis +${h[1]} µm), Stift m6 (+${q.W[0]} bis +${q.W[1]} µm)`, 'Höchstspiel, Höchstübermass, Folge'), schnitt({ hervor: q.v })],
      ['Die Felder von H7 und m6 überdecken sich. Darum ist nicht sicher, was entsteht.', pl()],
      [`a) ES − ei = ${h[1]} − ${q.W[0]} = ${a} µm. Positiv, also Spiel.`, pl({ g: 2 })],
      [`b) EI − es = 0 − ${q.W[1]} = ${V.mi(b)} µm. Negativ, also Übermass.`, pl({ g: 2, k: 2 })],
      ['c) Beides ist möglich: Übergangspassung. Bei jedem Stück kann es anders sein.', pl({ g: 1, k: 1 })],
      [`d) Ein Gelenk braucht Sicherheit. ${q.fk} gibt mindestens ${-fa} µm Übermass ${im(q.ft)}, ${q.lk} mindestens ${lb} µm Spiel ${im(q.lt)}.`, passung({ N: `⌀${q.d}`, bn: q.lk, B: q.Lo, wn: 'm6', W: q.W })({ k: 2 })],
    ]);
  },

  mzb7: (p) => {
    const t = -V.H11[p.b], b: Bild = () => B.schlitzBild({ schlitz: `${p.b} +0,2/+0,1`, lasche: `${p.b} h11` });
    return E([
      [gegGes(`Schlitz ${p.b} +0,2/+0,1 mm, Lasche ${p.b} h11 (0 / −${fmt(t, 3)} mm)`, 'Mindestspiel und Höchstspiel'), b],
      [`Der Schlitz hat Grenzmasse ${fmt(p.b + 0.1, 1)} mm und ${fmt(p.b + 0.2, 1)} mm.`, hebe(b, `${p.b} +0,2/+0,1`)],
      [`Die Lasche hat Grenzmasse ${fmt(p.b - t, 3)} mm und ${p.b} mm.`, hebe(b, `${p.b} h11`)],
      ['a) Engster Schlitz, dickste Lasche: 0,1 − 0 = 0,10 mm.', mitZeilen(b, ['0,1 − 0 = 0,10 mm'])],
      [`b) Weitester Schlitz, dünnste Lasche: 0,2 + ${fmt(t, 3)} = ${fmt(0.2 + t, 3)} mm.`, mitZeilen(b, ['0,1 − 0 = 0,10 mm', `0,2 + ${fmt(t, 3)} = ${fmt(0.2 + t, 3)} mm`], { resultat: true })],
      ['c) Die Lasche schwenkt um die Stifte. Es bleibt immer mindestens 0,1 mm frei, sie klemmt nie. Im Schnitt A-A siehst du die Lasche in beiden Schlitzen.', schnitt({ nummern: ['lasche'], texte: ['5'] })],
    ]);
  },

  mzb8: (p) => {
    const a1 = V.wirksam(B.OFFEN), a2 = V.wirksam(p.w), M = p.F * 100, F1 = fmt(M / a1, 0), F2 = fmt(M / a2, 0);
    const o: Bild = () => B.spannhebel({ arm: `a = ${fmt(a1, 1)} mm`, kraft: ['F_L = ?'] }), zu: Bild = () => B.spannhebel({ a: p.w, arm: `a = ${fmt(a2, 1)} mm`, kraft: ['F_L = ?'] });
    return E([
      [gegGes(`${f(`F<sub>H</sub> = ${p.F} N`)}, ${l('L = 100 mm')}, ${l(`a = ${fmt(a1, 1)} mm und ${fmt(a2, 1)} mm`)}`, f('Kraft F<sub>L</sub> in der Lasche')), () => B.spannhebel({ a: p.w })],
      ['Die Lasche drückt nur in ihrer eigenen Richtung (gestrichelt). Der wirksame Hebelarm a ist das Lot vom Drehpunkt auf diese Linie.', hebe(o, `a = ${fmt(a1, 1)} mm`)],
      [`Das Moment am Griff ist immer gleich: ${p.F} N · 100 mm = ${fmt(M, 0)} N·mm. Umstellen: durch a teilen.`, mitZeilen(o, [`F_H · L = ${fmt(M, 0)} N·mm`])],
      [`a) Offen: ${fmt(M, 0)} : ${fmt(a1, 1)} = ${F1} N.`, tausche(o, ['F_L = ?', `F_L = ${F1} N`])],
      [`b) Kurz vor dem Totpunkt: ${fmt(M, 0)} : ${fmt(a2, 1)} = ${F2} N.`, tausche(zu, ['F_L = ?', `F_L = ${F2} N`])],
      [`Kontrolle: a ist ${fmt(a1 / a2, 1)}-mal kleiner, die Kraft ${fmt(a1 / a2, 1)}-mal grösser. c) Geht a gegen 0, wächst die Kraft immer weiter.`, hebe(tausche(zu, ['F_L = ?', `F_L = ${F2} N`]), `a = ${fmt(a2, 1)} mm`)],
    ], { falle: 'Der Hebelarm ist nicht der Achsabstand 25 mm. Es zählt das Lot auf die Kraftrichtung.' });
  },

  mzb9: (p) => {
    const h = V.hub(p.w), hh = 25 * Math.sin((p.w * Math.PI) / 180), o = { a: p.w, r: 'r = 25 mm', l: 'l = 30 mm', w: `α = ${p.w}°`, b: 'β', s: 's = ?' };
    const b = (schritt: 1 | 2 | 3): Bild => () => B.hubSchema({ ...o, schritt });
    return E([
      [gegGes(`${l('r = 25 mm, l = 30 mm')}, α = ${p.w}°`, 'β, Abstand offen, Weg s'), b(1)],
      [`Das mittlere Gelenk liegt für beide Teile gleich hoch: 25 · sin ${p.w}° = ${fmt(hh, 2)} mm.`, mitZeilen(b(1), [`h = 25 · sin ${p.w}° = ${fmt(hh, 2)} mm`])],
      [`a) Im linken Dreieck: sin β = ${fmt(hh, 2)} : 30, also β = ${fmt(h.b, 1)}°.`, tausche(b(1), ['β', `β = ${fmt(h.b, 1)}°`])],
      [`b) Beide waagrechten Stücke zusammen: 25 · cos ${p.w}° + 30 · cos ${fmt(h.b, 1)}° = ${fmt(h.x, 1)} mm.`, mitZeilen(b(1), [`x = ${fmt(h.x, 1)} mm`])],
      ['Gestreckt liegen beide Teile auf einer Linie: 25 + 30 = 55 mm.', b(2)],
      [`c) Der Weg ist die Differenz: 55 − ${fmt(h.x, 1)} = ${fmt(h.s, 1)} mm.`, tausche(b(3), ['s = ?', `s = ${fmt(h.s, 1)} mm`])],
      ['Kontrolle: Der Weg ist klein gegen 55 mm. Das passt: wenig Weg, dafür viel Kraft.', () => B.vorrichtung({ zu: true, fluss: 4 })],
    ]);
  },

  mzb10: (p) => {
    const s = Math.abs(p.n) * 1.5, b = num(['einstell', 'raendel', 'druck'], true);
    return E([
      [gegGes(`alte Breite 30 mm, neue Breite ${fmt(p.b, 1)} mm, P = 1,5 mm`, 'Umdrehungen und Richtung'), num([], true)],
      ['Der Weg des Druckbolzens ist fest. Eine andere Breite gleichst du nur mit der Einstellschraube (7) aus.', num(['einstell'], true)],
      [`a) Unterschied der Breiten: ${fmt(s, 1)} mm.`, mitZeilen(b, [`s = ${fmt(s, 1)} mm`])],
      [`b) Eine Umdrehung gibt 1,5 mm. ${fmt(s, 1)} : 1,5 = ${Math.abs(p.n)} Umdrehung${Math.abs(p.n) === 1 ? '' : 'en'}.`, mitZeilen(b, [`s = ${fmt(s, 1)} mm`, `n = ${fmt(s, 1)} : 1,5 = ${Math.abs(p.n)}`], { resultat: true })],
      [p.n > 0 ? 'c) Das Werkstück ist schmaler. Die Schraube muss weiter vorstehen, also herausdrehen.' : 'c) Das Werkstück ist breiter. Die Schraube muss weniger vorstehen, also hineindrehen.', num(['einstell', 'druck'], true)],
      ['d) Zuerst die Rändelmutter (8) lösen, dann drehen, dann wieder kontern.', num(['raendel'], true)],
    ]);
  },

  mzb11: (p) => {
    const q = p.q as (typeof V.ANSCHLAG)[number], e = q.A - q.h / 2 - q.s, t = V.anschlagText(q), an = (x: number) => fmt(x, Number.isInteger(x) ? 0 : 1);
    const b = (o: Parameters<typeof B.anschlagBild>[0] = {}): Bild => () => B.anschlagBild({ ...t, ...o });
    return E([
      [gegGes(`Achshöhe ${an(q.A)} mm, Lasche ${an(q.h)} mm hoch, Stift ${an(q.s)} ±0,1 mm`, 'Lage des Gelenks unter der Achse'), b()],
      ['Der Stift berührt die Unterkante der Lasche. Bis zur Mitte der Lasche fehlt noch die halbe Höhe.', b({ hervor: true })],
      [`a) Von der Achse nach unten: ${an(q.A)} − ${an(q.h / 2)} − ${an(q.s)} = ${fmt(e, 1)} mm.`, mitZeilen(b(), [`e = ${an(q.A)} − ${an(q.h / 2)} − ${an(q.s)} = ${fmt(e, 1)} mm`])],
      [`b) und c) Stift 0,1 mm höher: ${fmt(e - 0.1, 1)} mm. Stift 0,1 mm tiefer: ${fmt(e + 0.1, 1)} mm. Das Gelenk liegt immer unter der Achse.`, mitZeilen(b(), [`${fmt(e - 0.1, 1)} mm bis ${fmt(e + 0.1, 1)} mm`], { resultat: true })],
      ['d) Das Werkstück drückt zurück nach rechts. Weil das Gelenk unter der Achse liegt, wird es nach unten auf den Stift gedrückt. Der Hebel hält sich selbst.', b({ ue: 'Druck zurück: Gelenk geht nach unten', hervor: true })],
      [`e) Mit 2 mm mehr läge das Gelenk ${fmt(2 - e, 1)} mm über der Achse. Dann drückt die Kraft es nach oben, der Hebel springt auf.`, () => B.spannhebel({ a: 5, ringe: ['P'] })],
      [`Darum steht ${t.stift} in der Gruppenzeichnung: Den Stift presst man erst beim Zusammenbau ein und misst dann seine Höhe.`, hebe(b(), t.stift)],
    ]);
  },

  mzb12: () => E([
    ['Das Werkstück liegt unten auf A und seitlich an B. Beide Flächen gehören zum Support (d).', () => B.buchsenBild({ hervor: 'b' })],
    ['a) Rechteckiger Rahmen: theoretisch genaues Mass. Die Achse soll ideal 15 mm vor der Fläche B liegen.', () => B.buchsenBild({ hervor: 'ted' })],
    ['b) Toleranzrahmen: Position, Zone ⌀0,02, Bezüge A und B. Die wirkliche Achse darf in einem Zylinder mit ⌀0,02 mm liegen.', () => B.buchsenBild({ hervor: 'rahmen' })],
    ['c) Die Bohrung ist im Träger, die Bezüge sind am Support. Erst wenn beide verschraubt und verstiftet sind, kann man die Lage prüfen.', () => B.buchsenBild({ hervor: 'a' })],
    ['Darum steht die Angabe in der Gruppenzeichnung. Dort gehören Masse hin, die für die ganze Gruppe gelten.', () => B.vorrichtung({ nummern: V.mitNummern(['support', 'traeger', 'buchse']) })],
  ]),

  mzb13: () => {
    const D = V.DEMO, b = num(['druck', 'einstell', 'raendel']);
    return E([
      [gegGes(`Druckbolzen ${D.bolzen} mm lang, ⌀20; links ${D.frei} mm frei, zwischen den Lageraugen ${D.augen} mm`, 'Weg für den Ausbau'), num(['lasche', 'druck'])],
      ['a) Die Lasche (5) hängt an zwei Stiften: 12 am Winkelhebel, 13 am Druckbolzen. Beide müssen raus.', num(['lasche', 'gelenk1', 'gelenk2'])],
      ['b) Die Lasche hat Bohrungen P9. Dort haben die Stifte Übermass und sitzen fest. Man treibt sie aus.', schnitt({ nummern: ['gelenk1', 'gelenk2', 'lasche'], texte: ['12', '13', '5'] })],
      [`c) Links fehlt Platz: ${D.bolzen} − ${D.frei} = ${D.bolzen - D.frei} mm zu wenig.`, mitZeilen(b, [`${D.bolzen} − ${D.frei} = ${D.bolzen - D.frei} mm zu lang`], { resultat: true })],
      [`d) Rechts liegen die Lageraugen ${D.augen} mm auseinander. Der Bolzen mit ⌀20 passt dazwischen durch.`, schnitt({ nummern: ['support', 'druck'], texte: ['1', '6'] })],
      ['e) Zuerst 7 und 8 abschrauben, denn ⌀36 passt nicht durch das Führungsauge. Dann die Stifte 11 und 13 austreiben und den Winkelhebel mit der Lasche herausheben.', num(['einstell', 'raendel', 'lager', 'gelenk2', 'winkel'])],
    ]);
  },

  mzb14: () => {
    const hin = (o: Parameters<typeof B.schnittGelenk>[0], t: string): Bild => dazu(schnitt(o), (s) => { txt(s, 70, 34, t, { 'font-size': 19, fill: C.F, 'font-weight': 600 }); });
    return E([
      ['Prüfe Teil für Teil: Darf es geschnitten sein? Hat es überall dieselbe Schraffur? Unterscheidet es sich vom Nachbarn?', schnitt({ fehler: ['stift', 'schraffur', 'auge'] })],
      ['Fehler 1: Der mittlere Stift ist schraffiert. Volle Teile wie Stifte, Bolzen und Schrauben schneidet man nicht längs. Hier ist er korrigiert.', hin({ fehler: ['schraffur', 'auge'], hervor: 'gelenk1' }, 'Stift weiss')],
      ['Fehler 2: Lasche und Winkelhebel sahen aus wie ein Teil. Jetzt hat die Lasche eine andere Richtung und einen engeren Abstand.', hin({ fehler: ['auge'], nummern: ['winkel', 'lasche'], texte: ['4', '5'] }, 'Nachbarteile verschieden')],
      ['Fehler 3: Oberes und unteres Lagerauge gehören zum Support. Ein Teil hat überall die gleiche Schraffur.', hin({ nummern: ['support'], texte: ['1'] }, 'gleiches Teil, gleiche Schraffur')],
    ]);
  },
};
