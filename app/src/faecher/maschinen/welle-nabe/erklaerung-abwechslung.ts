// Bild-Erklärung Welle-Nabe, «Abwechslung» (wn51–wn54): Nutmasse messen, Messreihe, Abscherstift, Passfeder rückwärts bestimmen.
import { C, LB, el, line, massH, massV, mittellinie, ref } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { D_STIFT, REIHE } from './abwechslung';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import * as H from './erklaerung-bilder';
import { feder, federB, fu, htrNabe, kreis, ltr, pvorh } from './rechnen';

const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const g1 = (x: number) => fmt(x, 1), g2 = (x: number) => fmt(x, 2);
const RAND = { stroke: C.INK, 'stroke-width': LB.breit }, TEIL = '#f3d98b';

/** Flansch von vorne: ein Stift neben der Achse. F = Kraft auf den Stift. */
const flansch = (r: string, M: string, F?: string): Bild => H.bild(300, 'Flansch von vorne', (s) => {
  const cx = 220, cy = 160, R = 88;
  s.append(el('circle', { cx, cy, r: 126, fill: C.STAHL, ...RAND }), el('circle', { cx, cy, r: 34, fill: '#dfe5ec', ...RAND }), el('circle', { cx, cy: cy - R, r: 14, fill: TEIL, ...RAND }));
  mittellinie(s, cx - 140, cy, cx + 140, cy); mittellinie(s, cx, cy - 138, cx, cy + 138);
  line(s, cx, cy, cx, cy - R + 15, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  H.wort(s, cx - 10, cy - 46, r, { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  if (F) { line(s, cx + 16, cy - R, cx + 160, cy - R, { stroke: C.F, 'stroke-width': 3.4, 'marker-end': ref(s, 'F') }); H.wort(s, cx + 172, cy - R + 7, F, { fill: C.F, 'font-weight': 600 }); }
  s.append(el('path', { d: `M${cx + 74},${cy + 14} A76,76 0 0 1 ${cx + 14},${cy + 74}`, fill: 'none', stroke: C.M, 'stroke-width': 3.4, 'marker-end': ref(s, 'M') }));
  H.wort(s, cx + 150, cy + 66, M, { fill: C.M, 'font-weight': 600 });
  H.wort(s, cx + 150, cy + 12, 'Achse', { fill: C.GRAU });
});
/** Die gefundene Passfeder: von oben und von der Seite, ohne Namen der Form. */
const fund = (b: number, h: number, L: number, loch: boolean): Bild => H.bild(300, 'Gefundene Passfeder', (s) => {
  const x = 130, w = 380;
  s.append(el('rect', { x, y: 60, width: w, height: 84, rx: 42, fill: TEIL, ...RAND }));
  if (loch) for (const r of [24, 13]) s.append(el('circle', { cx: x + w / 2, cy: 102, r, fill: r === 24 ? '#e8c765' : '#fff', ...RAND }));
  mittellinie(s, x - 16, 102, x + w + 16, 102);
  s.append(el('rect', { x, y: 200, width: w, height: 60, fill: TEIL, ...RAND }));
  for (const q of [x + 42, x + w - 42]) line(s, q, 200, q, 260, { 'stroke-width': 1 });
  massH(s, x, x + w, 34, String(L), 102); massV(s, 60, 144, 80, String(b), x + 42); massV(s, 200, 260, 80, String(h), x);
  H.wort(s, 530, 80, 'von oben', { fill: C.GRAU, 'font-size': 18 }); H.wort(s, 530, 236, 'Seite', { fill: C.GRAU, 'font-size': 18 });
});

export const ABWECHSLUNG_S: SchrittMap = {
  wn51: (p: { d1: number }) => {
    const z = feder(p.d1), W = p.d1 - z.t1, N = p.d1 + z.t2, sp = z.t1 + z.t2 - z.h;
    const b = (o: { b?: string; w?: string; n?: string } = {}): Bild => () => A.nutMasse({ b: o.b ?? 'b = ?', welle: o.w ?? '?', nabe: o.n ?? '?' });
    return E([
      [gegGes(`Welle ${l(`⌀${p.d1} mm`)}, Passfeder DIN 6885-1, hohe Form`, `${l('b')}, ${l('t_1')}, Prüfmass Welle, Prüfmass Nabe, Spiel am Rücken`), b()],
      ['Schau, wo die Masse beginnen. Beide zählen vom Nutgrund bis zur Seite gegenüber. An der Welle fehlt darum ein Stück. In der Nabe kommt eines dazu.', H.ring(b(), [190, 142, 38, 26], [450, 112, 38, 26])],
      [`a) und b) Suche ⌀${p.d1} bei d_1. Im Buch ist es die Spalte «über ${z.von} bis ${z.bis}», hier liegt sie als Zeile. Lies ab: ${l(`b = ${z.b} mm`)} und ${l(`t_1 = ${fmt(z.t1)} mm`)}. Merk dir auch h = ${z.h} mm und t_2 = ${fmt(z.t2)} mm.`, H.federTab(p.d1, [1, 3])],
      [`c) Die Nut nimmt der Welle oben ${fmt(z.t1)} mm weg: ${eq(`${p.d1} − ${fmt(z.t1)} = ${l(`${g1(W)} mm`)}`)}. Nur einmal abziehen, denn die Nut gibt es nur auf einer Seite.`, res(b({ b: `b = ${z.b}`, w: g1(W) }), `Welle: ${p.d1} − ${fmt(z.t1)} = ${g1(W)} mm`)],
      [`d) In der Nabe macht die Nut die Bohrung höher. Hier gilt t_2: ${eq(`${p.d1} + ${fmt(z.t2)} = ${l(`${g1(N)} mm`)}`)}.`, res(b({ b: `b = ${z.b}`, w: g1(W), n: g1(N) }), `Nabe: ${p.d1} + ${fmt(z.t2)} = ${g1(N)} mm`)],
      [`e) Beide Nuten zusammen sind höher als die Passfeder: ${eq(`${fmt(z.t1)} + ${fmt(z.t2)} − ${z.h} = ${l(`${g1(sp)} mm`)}`)}. Die Passfeder trägt nur an den Seiten, nie am Rücken.`, res(H.nut({ h: `h = ${z.h}`, t1: `t_1 = ${fmt(z.t1)}`, t2: `t_2 = ${fmt(z.t2)}`, spiel: true }), `Spiel = ${fmt(z.t1)} + ${fmt(z.t2)} − ${z.h} = ${g1(sp)} mm`)],
      [`Kontrolle: Zieh die beiden Prüfmasse voneinander ab. ${eq(`${g1(N)} − ${g1(W)} = ${g1(N - W)} mm`)}. Passfeder und Spiel geben gleich viel: ${eq(`${z.h} + ${g1(sp)} = ${g1(z.h + sp)} mm`)}.`, b({ b: `b = ${z.b}`, w: g1(W), n: g1(N) })],
    ]);
  },

  wn52: (p: { d1: number; L: number; i: number }) => {
    const r = REIHE[p.i], M = r.n.map((n, i) => (r.P[i] * 60000) / (2 * Math.PI * n)), Mm = Math.max(...M), k = M.indexOf(Mm), z = feder(p.d1), F = fu(Mm, p.d1), h = htrNabe(z.h, z.t1), lt = ltr('A', p.L, z.b), q = pvorh(F, h, lt), v = 235 / q, zul = 235 / 1.5, ok = v >= 1.5;
    const tab = (hell?: number): Bild => H.tab(['Messung', 'n in 1/min', 'P in kW'], r.n.map((n, i) => [`${i + 1}`, String(n), g1(r.P[i])]), hell === undefined ? [] : [[hell]]);
    return E([
      [gegGes(`Messreihe, ${l(`⌀${p.d1} mm`)}, Passfeder A ${z.b} × ${z.h} × ${p.L}, ${l(`t_1 = ${fmt(z.t1)} mm`)}, R_e = 235 N/mm²`, `${m('M_t')} am grössten, ${f('F_u')}, p, Sicherheit v`), tab()],
      [`a) Viel Leistung heisst nicht viel Moment, denn die Drehzahl zählt mit. Rechne jede Messung. So geht Messung ${k + 1}: ${eq(`${m('M_t')} = ${fmt(r.P[k] * 1000)} · 60 : (2 · π · ${r.n[k]}) ≈ ${m(`${g1(Mm)} N·m`)}`)}.`, res(tab(k + 1), `M_t = ${fmt(r.P[k] * 1000)} · 60 : (2 · π · ${r.n[k]}) ≈ ${g1(Mm)} N·m`)],
      [`a) Alle vier im Vergleich: Messung ${k + 1} hat mit ${m(`${g1(Mm)} N·m`)} das grösste Moment. Messung 4 hat am meisten Leistung, aber nur ${g1(M[3])} N·m.`, H.balken('Drehmoment', M.map((x, i) => ({ t: `Messung ${i + 1}`, v: x, w: `${g1(x)} N·m`, f: 'M' as const })))],
      [`b) Am Wellenumfang ist der Hebelarm der halbe Durchmesser. Das Moment muss in N·mm: ${eq(`${f('F_u')} = 2 · ${fmt(Mm * 1000, 0)} : ${p.d1} ≈ ${f(`${fmt(F, 0)} N`)}`)}.`, res(H.hebel({ M: 'M_t', r: `${p.d1} : 2`, F: 'F_u', feder: true }), `F_u = 2 · ${fmt(Mm * 1000, 0)} : ${p.d1} ≈ ${fmt(F, 0)} N`)],
      [`c) In der Nabe drückt nur der Teil, der über die Welle ragt: ${eq(`h_tr = ${z.h} − ${fmt(z.t1)} = ${l(`${fmt(h)} mm`)}`)}.`, H.nut({ h: `h = ${z.h}`, t1: `t_1 = ${fmt(z.t1)}`, htr: `h_tr = ${fmt(h)}`, nabe: true })],
      [`c) Bei Form A liegen die runden Enden nicht an. Zwei halbe Bögen sind zusammen eine Breite b: ${eq(`l_tr = ${p.L} − ${z.b} = ${l(`${lt} mm`)}`)}.`, H.oben({ form: 'A', l: `l = ${p.L}`, b: `${z.b}`, ltr: `l_tr = ${lt}`, enden: true })],
      [`c) Teile die Kraft durch diese Fläche: ${eq(`p = ${fmt(F, 0)} : (${fmt(h)} · ${lt}) ≈ ${g1(q)} N/mm²`)}.`, res(H.druck({ l: `l_tr = ${lt}`, h: fmt(h), F: 'F_u' }), `p = ${fmt(F, 0)} : (${fmt(h)} · ${lt}) ≈ ${g1(q)} N/mm²`)],
      [`d) Die Streckgrenze steht oben im Bruch: ${eq(`v = 235 : ${g1(q)} ≈ ${g2(v)}`)}. Verlangt ist 1,5. ${ok ? 'Das reicht.' : 'Das reicht nicht. Eine längere Passfeder hilft.'}`, res(H.balken('Druck an der Nabe', [{ t: 'vorhanden', v: q, w: `${g1(q)} N/mm²` }, { t: 'Streckgrenze', v: 235, w: '235 N/mm²', f: 'L' }]), `v = 235 : ${g1(q)} ≈ ${g2(v)}`)],
      [`Kontrolle: Mit der Sicherheit 1,5 darf der Druck ${eq(`235 : 1,5 ≈ ${g1(zul)} N/mm²`)} sein. Vorhanden sind ${g1(q)} N/mm². ${ok ? 'Das ist weniger, also passt es zu d).' : 'Das ist mehr, also passt es zu d).'}`, H.balken('Druck an der Nabe', [{ t: 'vorhanden', v: q, w: `${g1(q)} N/mm²` }, { t: 'erlaubt', v: zul, w: `${g1(zul)} N/mm²`, f: 'M' }], zul)],
    ]);
  },

  wn53: (p: { d: number; r: number; k: number; Rm: number }) => {
    const tB = 0.8 * p.Rm, M = Math.ceil((tB * kreis(p.d) * p.k * p.r) / 5000) * 5, F = (M * 1000) / p.r, S = F / tB, dr = Math.sqrt((4 * S) / Math.PI), br = (d: number) => (tB * kreis(d) * p.r) / 1000, gr = D_STIFT[D_STIFT.indexOf(p.d) + 1];
    const seite = (d: string, u: string): Bild => () => A.abscherstift({ r: `${p.r}`, F: `F = ${fmt(F, 1)} N`, d, unten: u });
    return E([
      [gegGes(`${l(`r = ${p.r} mm`)}, höchstens ${m(`M = ${M} N·m`)}, R_m = ${p.Rm} N/mm², τ_aB = 0,8 · R_m`, `${f('F')}, Anzahl Querschnitte, ${l('d')} gerechnet, Stift-⌀, ${m('M')} beim Bruch`), flansch(`r = ${p.r}`, 'M')],
      [`a) Der Stift sitzt ${p.r} mm neben der Achse. Das ist der ganze Hebelarm: ${eq(`${f('F')} = ${fmt(M * 1000)} : ${p.r} ≈ ${f(`${fmt(F, 1)} N`)}`)}.`, res(flansch(`r = ${p.r}`, 'M', 'F'), `F = ${fmt(M * 1000)} : ${p.r} ≈ ${fmt(F, 1)} N`)],
      ['b) Schau von der Seite. Zwischen den Flanschen gibt es nur eine Trennfuge. Der Stift wird dort einmal durchgeschnitten, also <b>1 Querschnitt</b>. Zwei wären es beim Querstift durch Nabe und Welle.', seite('⌀ ?', 'eine Trennfuge, ein Schnitt')],
      [`c) Zuerst die Bruchspannung: ${eq(`τ_aB = 0,8 · ${p.Rm} = ${fmt(tB)} N/mm²`)}. Dann die Fläche, die gerade bricht: ${eq(`S = ${fmt(F, 1)} : ${fmt(tB)} ≈ ${fmt(S, 3)} mm²`)}.`, H.flaeche({ d: 'd = ?', n: 1, t: `S ≈ ${fmt(S, 3)} mm²` })],
      [`c) Aus der Kreisfläche wird der Durchmesser: ${eq(`${l('d')} = √(4 · ${fmt(S, 3)} : π) ≈ ${l(`${g2(dr)} mm`)}`)}.`, res(H.flaeche({ d: `d ≈ ${g2(dr)}`, n: 1 }), `d = √(4 · ${fmt(S, 3)} : π) ≈ ${g2(dr)} mm`)],
      [`d) Der Stift soll brechen, bevor es zu viel wird. Runde darum <b>ab</b>: ${l(`<b>⌀${p.d} mm</b>`)}. Mit ⌀${gr} mm hält er zu lange, dann geht das Getriebe kaputt.`, H.tab(['Stift-⌀', 'verglichen mit d', 'bricht'], [[`${p.d} mm`, 'kleiner', 'rechtzeitig'], [`${gr} mm`, 'grösser', 'zu spät']], [[1]])],
      [`e) Rechne mit dem echten Stift zurück. Seine Fläche ist ${fmt(kreis(p.d), 4)} mm²: ${eq(`${m('M')} = ${fmt(tB)} · ${fmt(kreis(p.d), 4)} · ${p.r} : 1000 ≈ ${m(`${g1(br(p.d))} N·m`)}`)}. Durch 1000, weil r in mm steht.`, res(seite(`⌀${p.d}`, 'Moment beim Bruch'), `M ≈ ${g1(br(p.d))} N·m`)],
      [`Kontrolle: ${g1(br(p.d))} N·m liegt unter der Grenze von ${M} N·m. Der Stift ⌀${gr} mm bricht erst bei ${g1(br(gr))} N·m, also zu spät. Warnung: Nach dem Bruch nie einen dickeren Stift einsetzen.`, H.balken('Moment beim Bruch', [{ t: `Stift ⌀${p.d}`, v: br(p.d), w: `${g1(br(p.d))} N·m`, f: 'M' }, { t: `Stift ⌀${gr}`, v: br(gr), w: `${g1(br(gr))} N·m` }, { t: 'Grenze', v: M, w: `${M} N·m`, f: 'L' }])],
    ]);
  },

  wn54: (p: { b: number; L: number; form: 'A' | 'C' }) => {
    const z = federB(p.b), v = feder(z.von), c = p.form === 'C', i = c ? 2 : 0;
    const formen: Bild = () => B.formen(['A', 'B', 'C']);
    return E([
      [gegGes(`${l(`${p.b} mm`)} breit, ${l(`${z.h} mm`)} hoch, ${l(`${p.L} mm`)} lang, Enden rund, ${c ? 'eine Bohrung' : 'keine Bohrung'}`, `Form, ${l('d_1')} höchstens, ${l('t_1')}, Stimmt ⌀${z.von} mm?`), fund(p.b, z.h, p.L, c)],
      [`a) Achte auf Enden und Bohrung. Runde Enden ${c ? 'mit einer Bohrung' : 'ohne Bohrung'}: Das ist <b>Form ${p.form}</b>. ${c ? 'Form A hat auch runde Enden, aber kein Loch.' : 'Form C hat auch runde Enden, aber ein Loch für eine Schraube.'}`, H.ring(formen, [120 + i * 200, 115, 94, 44])],
      [`b) Lies die Tabelle rückwärts. Such zuerst b = ${p.b} mm, h = ${z.h} mm passt dazu. Im Buch ist das eine Spalte, hier liegt sie als Zeile. Die Länge brauchst du nicht.`, H.federTab(z.bis, [1, 2])],
      [`b) In der gleichen Spalte steht d_1 über ${z.von} bis ${z.bis} mm. «bis» gehört noch dazu. Die Welle hatte also höchstens ${l(`<b>${z.bis} mm</b>`)}.`, H.federTab(z.bis, [0])],
      [`c) Bleib in der Spalte: ${eq(`${l('t_1')} = ${l(`${fmt(z.t1)} mm`)}`)}. Das ist die Nut in der Welle. t_2 = ${fmt(z.t2)} mm gehört zur Nabe.`, H.nut({ h: `h = ${z.h}`, t1: `t_1 = ${fmt(z.t1)}`, welle: true })],
      [`d) «über ${z.von}» heisst: ${z.von} selbst gehört noch zur Spalte davor. Dort ist b nur ${v.b} mm. Also: <b>nein, dort ist die Passfeder schmaler</b>.`, H.federTab(z.von, [0, 1])],
      [`Kontrolle: Rechne die Höhe nach. ${eq(`${fmt(z.t1)} + ${fmt(z.t2)} = ${fmt(z.t1 + z.t2, 1)} mm`)}. Das ist etwas mehr als h = ${z.h} mm. Die Passfeder hat oben Luft, die Spalte stimmt.`, H.nut({ h: `h = ${z.h}`, t1: `t_1 = ${fmt(z.t1)}`, t2: `t_2 = ${fmt(z.t2)}`, spiel: true })],
    ]);
  },
};
