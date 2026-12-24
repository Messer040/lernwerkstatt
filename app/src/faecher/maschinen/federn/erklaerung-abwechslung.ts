// Bild-Erklärung Federn, «Abwechslung» (fe29–fe33): acht Federn, Messreihe, Tabellenbuch, Fehler finden, Windungszahl.
import { C, blatt, el, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as D from '../../mathe/diagramme/bilder';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { TB_FEDER, TB_WIND } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as B from './bilder';
import * as H from './erklaerung-bilder';
import { res } from './erklaerung-bilder';

type S = SVGSVGElement;
const G = 9.81, r1 = (x: number) => Number(x.toFixed(1));
/** Beschriftungen weglassen, die noch nicht dran sind. */
const ohne = (b: Bild, w: RegExp): Bild => dazu(b, (s) => s.querySelectorAll('text').forEach((t) => { if (w.test(t.textContent ?? '')) t.remove(); }));
/** Feder als Zickzack, senkrecht von y1 bis y2. */
const zick = (s: S, x: number, y1: number, y2: number, b: number, n: number, farbe: string = C.STAHLRAND) => {
  const p = [`${x},${y1}`];
  for (let i = 0; i < 2 * n; i++) p.push(`${x + (i % 2 ? -b : b)},${(y1 + ((y2 - y1) * (i + 0.5)) / (2 * n)).toFixed(1)}`);
  s.append(el('polyline', { points: [...p, `${x},${y2}`].join(' '), fill: 'none', stroke: farbe, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
};
const mitte = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 20, 'text-anchor': 'middle', ...o });
const platte = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.8 }));

// ---------- fe29 ----------
/** Alle acht Federn einzeln nebeneinander unter dem Rahmen. */
const achtNebeneinander = (R: string): Bild => () => {
  const s = blatt(270, 'Acht Federn nebeneinander');
  platte(s, 50, 226, 540, 14, ref(s, 'hat'));
  for (let i = 0; i < 8; i++) zick(s, 92 + i * 65, 128, 226, 18, 4);
  platte(s, 60, 90, 520, 38);
  mitte(s, 320, 116, 'Siebrahmen'); mitte(s, 320, 60, R, { 'font-weight': 600 });
  return s;
};

// ---------- fe30 ----------
const reihe = (p: { R: number; n: number; r2: number; r3: number }) => { const F = [0]; for (let i = 1; i <= 5; i++) F.push(F[i - 1] + 5 * (i <= p.n ? p.R : i === 5 ? p.r3 : p.r2)); return F; };
const protokoll = (F: number[], dF: boolean): Bild => () => tabelle('Protokoll der Federprüfung', [
  ['s in mm', ...F.map((_, i) => `${5 * i}`)], ['F in N', ...F.map((x) => fmt(x, 0))],
  ...(dF ? [['Zunahme', '', ...F.slice(1).map((x, i) => `+${fmt(x - F[i], 0)}`)]] : []),
], [110, ...F.map(() => 84)], dF ? 2 : undefined);
const netz = (m: number) => { const k = [10, 20, 25, 50, 100, 200].find((q) => m / q <= 6) ?? 500; return { schritt: k, max: Math.ceil(m / k) * k }; };

// ---------- fe31 ----------
/** Windung von vorne: aussen D_e, innen D_i, dazwischen der Draht d. */
const windung = (o: { De: string; Di?: string; d: string }): Bild => () => {
  const s = blatt(320, 'Druckfeder von vorne'), x = 320, y = 130, R = 100, r = 72;
  s.append(el('circle', { cx: x, cy: y, r: (R + r) / 2, fill: 'none', stroke: C.INK, 'stroke-width': R - r + 4 }), el('circle', { cx: x, cy: y, r: (R + r) / 2, fill: 'none', stroke: C.STAHL, 'stroke-width': R - r }));
  mittellinie(s, x - R - 14, y, x + R + 14, y); mittellinie(s, x, y - R - 14, x, y + R + 14);
  massH(s, x - R, x + R, 288, '', y, y); mitte(s, x, 312, o.De, { fill: C.L, 'font-weight': 600 });
  if (o.Di) { line(s, x - r, y - 24, x + r, y - 24, { stroke: C.L, 'stroke-width': 1.8, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); mitte(s, x, y - 34, o.Di, { fill: C.L, 'font-weight': 600, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }); }
  line(s, x + 86 * 0.76, y - 86 * 0.65, 470, 44, { stroke: C.INK }); txt(s, 476, 50, o.d, { 'font-size': 20, fill: C.L });
  for (const v of [-1, 1]) line(s, x + v * r, y, x + v * R, y, { stroke: '#e0b400', 'stroke-width': 7 });
  return s;
};

// ---------- fe33 ----------
/** Federrate über der Windungszahl: Punkte aus der Tabelle, dazu die Kurve R = K : i_f. */
const wieHart = (R: number[], K: number, o: { kurve?: boolean; punkt?: [number, string] } = {}): Bild => () => D.linien({
  titel: 'Federrate über der Windungszahl', x: { max: 18, schritt: 3, zeichen: 'i_f', einheit: '' }, y: { ...netz(R[0] * 1.12), zeichen: 'R', einheit: 'N/mm' },
  kurven: [...(o.kurve ? [{ f: (x: number) => K / x, von: K / netz(R[0] * 1.12).max + 0.05, bis: 17.5, farbe: C.GRAU, strich: true }] : []), ...R.map((r, i) => ({ pts: [[[3.5, 5.5, 8.5][i], r]] as [number, number][], marken: true, farbe: C.F }))],
  punkte: o.punkt ? [{ x: o.punkt[0], y: K / o.punkt[0], ablesen: true, tx: fmt(o.punkt[0], 2), ty: o.punkt[1], farbe: C.R }] : [],
});
/** Links die lange Feder mit Schnitt in der Mitte, rechts die zwei Hälften. */
const halbiert = (rechts?: 'reihe' | 'parallel'): Bild => () => {
  const s = blatt(300, 'Lange Feder und zwei Hälften');
  platte(s, 60, 256, 520, 14, ref(s, 'hat'));
  platte(s, 124, 28, 92, 12); zick(s, 170, 40, 256, 26, 8);
  line(s, 116, 148, 224, 148, { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '8 5' }); mitte(s, 170, 294, 'ganze Feder');
  if (!rechts) return s;
  mitte(s, 330, 152, '=', { 'font-size': 34, 'font-weight': 700 });
  if (rechts === 'reihe') {
    platte(s, 424, 28, 92, 12); zick(s, 470, 40, 142, 26, 4, C.L); platte(s, 430, 142, 80, 12, '#c8d3df'); zick(s, 470, 154, 256, 26, 4, C.L);
    mitte(s, 470, 294, 'zwei Hälften in Reihe');
  } else {
    s.querySelectorAll('text').forEach((t) => { if (t.textContent === '=') t.textContent = '≠'; });
    platte(s, 398, 142, 144, 12); zick(s, 432, 154, 256, 22, 4, C.L); zick(s, 508, 154, 256, 22, 4, C.L);
    mitte(s, 470, 294, 'parallel: anders');
  }
  return s;
};

export const ABWECHSLUNG_S: SchrittMap = {
  fe29: (p: { m: number; R: number }) => {
    const Fs = fmt(p.m * G, 2), RE = fmt(p.R / 2, 1), Rg = 2 * p.R, s = fmt((p.m * G) / Rg, 1), FE = fmt((p.m * G) / 4, 2), w = (p.m * G) / 4 / p.R;
    const voll: Bild = () => A.siebrahmen({ FG: 'F_G', FE: 'F_G : 4', R: `R = ${p.R}` });
    const nackt = ohne(voll, /Reihe|parallel/), b = ohne(nackt, /: 4/), ecke: [number, number, number, number] = [92, 136, 76, 190];
    return E([
      [gegGes(`m = ${p.m} kg, 4 Ecken mit je 2 Federn übereinander, R = ${p.R} N/mm`, `R einer Ecke, R_ges, ${l('s')}, ${f('F')} je Feder, Vergleich mit 8 Federn nebeneinander`), ohne(nurBis(nackt, 'bauteil'), /hinten/)],
      ['Vergleiche deine Skizze. Von vorne siehst du nur zwei Ecken. Dahinter stehen nochmals zwei gleiche. Es sind also vier Ecken mit je zwei Federn.', nurBis(nackt, 'bauteil')],
      [`Schau eine Ecke an. Die Federn stehen <b>übereinander</b>. Die Kraft geht zuerst durch die obere, dann durch die untere. Beide geben nach. Das ist <b>in Reihe</b>.`, H.feld(ohne(voll, /parallel/), ecke)],
      [`a) Zwei gleiche Federn geben zusammen doppelt so viel nach. Das Paar ist also halb so hart: ${eq(`R_Ecke = ${p.R} N/mm : 2 = ${RE} N/mm`)}.`, res(H.feld(b, ecke), `R_Ecke = ${RE} N/mm`)],
      [`b) Die vier Ecken stehen <b>nebeneinander</b>. Alle senken sich gleich viel und tragen gemeinsam. Das ist parallel, also zählst du zusammen: ${eq(`R_ges = 4 · ${RE} N/mm = ${Rg} N/mm`)}.`, res(voll, `R_ges = ${Rg} N/mm`)],
      [`c) Auf die Federn drückt das Gewicht. kg ist keine Kraft, darum mal g: ${eq(f(`F_G = ${p.m} kg · 9,81 m/s² = ${Fs} N`))}.`, res(hebe(b, 'F_G'), `F_G = ${Fs} N`)],
      [`c) Jeder Millimeter kostet ${Rg} N. Wie oft passt das in F_G? ${eq(`${l('s')} = ${Fs} N : ${Rg} N/mm ≈ ${l(`${s} mm`)}`)}.`, res(b, `s = ${Fs} N : ${Rg} N/mm ≈ ${s} mm`)],
      [`d) Jede Ecke trägt einen Viertel: ${eq(`${Fs} N : 4 ${Math.abs((p.m * G) / 4 - Number(((p.m * G) / 4).toFixed(2))) < 1e-9 ? '=' : '≈'} ${f(`${FE} N`)}`)}. In der Ecke geht diese Kraft durch beide Federn. Darum nicht durch 8 teilen.`, tausche(nackt, ['F_G : 4', `${FE} N`])],
      [`e) Acht Federn nebeneinander sind alle parallel: ${eq(`8 · ${p.R} = ${8 * p.R} N/mm`)}. Vorher waren es ${Rg} N/mm. ${eq(`${8 * p.R} : ${Rg} = 4`)}. Der Rahmen senkt sich <b>4-mal weniger</b>.`, res(achtNebeneinander(`8 · R = ${8 * p.R} N/mm`), `${8 * p.R} : ${Rg} = 4`)],
      [`Kontrolle an einer einzelnen Feder: Sie gibt ${eq(`${FE} N : ${p.R} N/mm ≈ ${fmt(w, 2)} mm`)} nach. Zwei übereinander geben ${eq(`2 · ${fmt(w, 2)} mm ≈ ${s} mm`)} nach. Das ist wieder die Senkung aus c).`, mitZeilen(H.feld(b, ecke), [`2 · ${fmt(w, 2)} mm ≈ ${s} mm`])],
    ]);
  },

  fe30: (p: { R: number; n: number; r2: number; r3: number }) => {
    const F = reihe(p), Z = F.slice(1).map((x, i) => x - F[i]), n0 = (x: number) => fmt(x, 0), k = 25 * p.R, d = F[5] - k, zuviel = Z.map((z) => z - 5 * p.R).filter((z) => z > 0);
    const pts = F.map((x, i): [number, number] => [5 * i, x]), ach = { x: { max: 25, schritt: 5, zeichen: 's', einheit: 'mm' }, y: { ...netz(F[5] * 1.05), zeichen: 'F', einheit: 'N' } };
    const dia = (o: Partial<D.Dia> = {}, strich = false): Bild => () => D.linien({ titel: 'Kennlinie aus Messwerten', ...ach, kurven: [...(strich ? [{ pts: [[0, 0], [25, k]] as D.P[], strich: true, farbe: C.R }] : []), { pts, marken: true, farbe: C.F }], ...o });
    return E([
      [gegGes('6 Messpunkte: Federweg s und Kraft F', `R am Anfang, Ende des geraden Teils, R am Schluss, Name der Kennlinie, Fehler des Kollegen`), protokoll(F, false)],
      ['Schreib unter die Tabelle, um wie viel die Kraft bei jedem Schritt zunimmt. Jeder Schritt ist gleich lang: 5 mm. So siehst du sofort, ob die Feder härter wird.', protokoll(F, true)],
      [`a) Federrate heisst: Newton pro Millimeter. Der erste Schritt kostet ${n0(Z[0])} N auf 5 mm: ${eq(`R = ${n0(Z[0])} N : 5 mm = ${p.R} N/mm`)}.`, res(dia({ punkte: [{ x: 5, y: F[1], ablesen: true, tx: '5', ty: n0(F[1]) }] }), `R = ${n0(Z[0])} N : 5 mm = ${p.R} N/mm`)],
      [`b) Die ersten ${p.n} Zunahmen sind gleich, je ${n0(Z[0])} N. Dann springt sie auf ${n0(Z[p.n])} N. Gerade ist die Kennlinie also bis <b>s = ${5 * p.n} mm</b>.`, dia({ punkte: [{ x: 5 * p.n, y: F[p.n], ablesen: 'x', tx: `${5 * p.n}` }] }, true)],
      [`c) Nimm jetzt nur den letzten Abschnitt. Die Kraft steigt von ${n0(F[4])} N auf ${n0(F[5])} N: ${eq(`R = ${n0(Z[4])} N : 5 mm = ${fmt(p.r3, 1)} N/mm`)}. Die ganze Kraft durch 25 mm wäre nur ein Durchschnitt.`, res(dia({ dreieck: { a: [20, F[4]], b: [25, F[5]], tx: '5 mm', ty: `${n0(Z[4])} N` } }), `R = ${n0(Z[4])} N : 5 mm = ${fmt(p.r3, 1)} N/mm`)],
      ['d) Die Linie wird immer steiler. Jeder Millimeter kostet am Schluss mehr Kraft als am Anfang. Das heisst <b>progressiv</b>. Degressiv wäre umgekehrt: immer flacher.', H.stufen('progressiv')],
      [`e) Der Kollege verlängert den geraden Teil (gestrichelt): ${eq(`${p.R} N/mm · 25 mm = ${k} N`)}. Gemessen sind ${n0(F[5])} N. Es fehlen ${eq(`${n0(F[5])} − ${k} = ${f(`${n0(d)} N`)}`)}.`, res(dia({}, true), `${n0(F[5])} N − ${k} N = ${n0(d)} N`)],
      [`Kontrolle mit den Zunahmen: Der Kollege rechnet pro Schritt ${5 * p.R} N. Die letzten ${zuviel.length} Schritte liegen darüber: ${eq(`${zuviel.map(n0).join(' + ')} = ${n0(d)} N`)}. Gleich viel wie in e).`, mitZeilen(protokoll(F, true), [`über ${5 * p.R} N: ${zuviel.map(n0).join(' + ')} = ${n0(d)} N`])],
    ]);
  },

  fe31: (p: { i: number }) => {
    const Z = TB_FEDER[p.i], [d, De, i, L0, sn, R, Fn, L1] = Z, s1 = r1(L0 - L1), F1 = R * s1, rest = r1(sn - s1), g = (x: number) => fmt(x, 1), Di = r1(De - 2 * d);
    const nah = TB_FEDER.filter((z) => z[2] === i).sort((a, b) => a[0] - b[0] || a[1] - b[1]), hl = nah.indexOf(Z) + 1;
    const tab: Bild = () => tabelle(`Druckfedern, i_f = ${g(i)}`, [['d', 'D_e', 'L_0', 's_n', 'R', 'F_n'], ...nah.map((z) => [g(z[0]), g(z[1]), g(z[3]), g(z[4]), g(z[5]), g(z[6])])], [90, 100, 100, 100, 100, 110], hl);
    const w = (n: number): Bild => H.wege(L0, ([['unbelastet', L0, `L_0 = ${g(L0)}`], ['eingebaut', L1, `L_1 = ${L1}`, `s_1 = ${g(s1)}`], ['grösster Weg', L0 - sn, '', `s_n = ${g(sn)}`]] as [string, number, string, string?][]).slice(0, n));
    return E([
      [gegGes(`${l(`d = ${g(d)} mm`)}, ${l(`D_e = ${g(De)} mm`)}, i_f = ${g(i)}, ${l(`L_1 = ${L1} mm`)}`, `${l('L_0')}, R, ${l('s_n')}, ${f('F_1')}, Restweg, ${l('D_i')}`), ohne(() => B.laengen(), /^F|^L_?[nc]/)],
      [`a) bis c) Suche im Tabellenbuch zuerst d = ${g(d)}, dann D_e = ${g(De)}, dann die Gruppe i_f = ${g(i)}. Lies in dieser Zeile: ${l(`L_0 = ${g(L0)} mm`)}, R = ${g(R)} N/mm, ${l(`s_n = ${g(sn)} mm`)}.`, tab],
      [`d) R gehört zum <b>Weg</b>, nicht zur Länge. Wie weit ist die Feder im Einbau schon gedrückt? ${eq(`${l('s_1')} = ${g(L0)} − ${L1} = ${l(`${g(s1)} mm`)}`)}.`, w(2)],
      [`d) Jetzt die Kraft: ${eq(`${f('F_1')} = ${g(R)} N/mm · ${g(s1)} mm ≈ ${f(`${g(F1)} N`)}`)}.`, res(w(2), `F_1 = ${g(R)} N/mm · ${g(s1)} mm ≈ ${g(F1)} N`)],
      [`e) Der ganze erlaubte Weg ist s_n. Davon sind ${g(s1)} mm schon verbraucht: ${eq(`${g(sn)} − ${g(s1)} = ${l(`${g(rest)} mm`)}`)}. So weit darf der Auswerfer noch drücken.`, res(w(3), `${g(sn)} mm − ${g(s1)} mm = ${g(rest)} mm`)],
      [`f) D_e misst aussen. Der Draht liegt links und rechts dazwischen. Darum zweimal abziehen: ${eq(`${l('D_i')} = ${g(De)} − 2 · ${g(d)} = ${l(`${g(Di)} mm`)}`)}. Der Bolzen muss dünner sein.`, res(windung({ De: `D_e = ${g(De)}`, Di: `D_i = ${g(Di)}`, d: `d = ${g(d)}` }), `D_i = ${g(Di)} mm`)],
      [`Kontrolle, ob du die richtige Zeile hast: R · s_n muss etwa F_n geben. ${eq(`${g(R)} · ${g(sn)} ≈ ${g(R * sn)} N`)}. In der Tabelle steht F_n = ${g(Fn)} N. Das passt. F_1 ist kleiner, die Feder ist nicht überlastet.`, () => A.arbeitslinie({ R, s1, sn })],
    ]);
  },

  fe32: (p: { L0: number; R: number; s: number; k: number }) => {
    const g = (x: number) => fmt(x, 2), F = p.R * p.s, L = p.L0 + p.s, falsch = Number((F / L).toFixed(2)), s2 = p.s * p.k, F2 = F * p.k, Ld = 2 * p.L0;
    const b = (LL: number, FF: string, o: { s?: string; L?: string } = {}): Bild => () => A.zugWeg({ L0: `L_0 = ${p.L0}`, L: o.L ?? `L = ${g(LL)}`, s: o.s ?? `s = ${g(LL - p.L0)}`, F: FF, v: LL >= Ld ? 2 : (p.L0 + 2.2 * (LL - p.L0)) / p.L0 });
    return E([
      [gegGes(`${l(`L_0 = ${p.L0} mm`)}, mit ${f(`F = ${g(F)} N`)} ist ${l(`L = ${L} mm`)}`, `richtiger Weg s, R, ${l('L')} bei ${f(`${g(F2)} N`)}, F für doppelte Länge`), b(L, `${g(F)} N`, { s: 's = ?' })],
      [`Suche den Fehler. Der Lernende teilt durch ${L} mm. Das ist die <b>ganze Länge</b>. ${p.L0} mm davon hat die Feder schon ohne Kraft. Diese Millimeter kosten nichts.`, hebe(b(L, `${g(F)} N`, { s: 's = ?' }), `L_0 = ${p.L0}`, `L = ${L}`)],
      [`a) Zur Kraft gehört nur das Stück, um das die Feder länger wurde: ${eq(`${l('s')} = ${L} − ${p.L0} = ${l(`${p.s} mm`)}`)}.`, hebe(b(L, `${g(F)} N`), `s = ${p.s}`)],
      [`b) Jetzt stimmt die Rechnung: ${eq(`R = ${g(F)} N : ${p.s} mm = ${g(p.R)} N/mm`)}.`, res(b(L, `${g(F)} N`), `R = ${g(F)} N : ${p.s} mm = ${g(p.R)} N/mm`)],
      [`c) Zuerst wieder nur der Weg: ${eq(`${l('s')} = ${g(F2)} N : ${g(p.R)} N/mm = ${l(`${g(s2)} mm`)}`)}. Die Kraft ist ${g(p.k)}-mal so gross, also auch der Weg.`, hebe(b(p.L0 + s2, `${g(F2)} N`, { L: 'L = ?' }), `s = ${g(s2)}`)],
      [`c) Gefragt ist die ganze Länge. L_0 kommt wieder dazu: ${eq(`${l('L')} = ${p.L0} + ${g(s2)} = ${l(`${g(p.L0 + s2)} mm`)}`)}.`, res(b(p.L0 + s2, `${g(F2)} N`), `L = ${p.L0} + ${g(s2)} = ${g(p.L0 + s2)} mm`)],
      [`d) Doppelt so lang heisst: Es kommt genau einmal L_0 dazu. Der Weg ist also ${p.L0} mm: ${eq(`${f('F')} = ${g(p.R)} N/mm · ${p.L0} mm = ${f(`${g(p.R * p.L0)} N`)}`)}.`, res(b(Ld, 'F'), `F = ${g(p.R)} N/mm · ${p.L0} mm = ${g(p.R * p.L0)} N`)],
      [`Kontrolle rückwärts: ${eq(`${g(p.R)} N/mm · ${p.s} mm = ${g(F)} N`)}. Das passt zur Messung. Mit dem falschen R des Lernenden kämen nur ${eq(`${g(falsch)} · ${p.s} = ${g(falsch * p.s)} N`)} heraus.`, mitZeilen(b(L, `${g(F)} N`), [`${g(p.R)} N/mm · ${p.s} mm = ${g(F)} N`])],
    ]);
  },

  fe33: (p: { i: number }) => {
    const [d, De, R] = TB_WIND[p.i], IF = [3.5, 5.5, 8.5], pr = R.map((r, i) => r * IF[i]), K = r1((pr[0] + pr[1] + pr[2]) / 3), g = (x: number) => fmt(x, 1), a = g(K / 17), c = g(K / 4.25);
    const tab = (mit: boolean): Bild => () => tabelle('Federrate und Windungszahl', [['i_f', ...IF.map(g)], ['R in N/mm', ...R.map(g)], ...(mit ? [['R · i_f', ...pr.map(g)]] : [])], [150, 130, 130, 130], mit ? 2 : undefined);
    return E([
      [gegGes(`d = ${g(d)} mm und D_e = ${g(De)} mm sind überall gleich, nur i_f ändert`, 'Produkt R · i_f, R bei i_f = 17, R bei i_f = 4,25, Grund'), tab(false)],
      ['Lies die Tabelle als Bild. Nach rechts hat die Feder mehr Windungen. Die Punkte sinken. Mehr Windungen machen die Feder also <b>weicher</b>.', wieHart(R, K)],
      [`a) Multipliziere jede Spalte: ${pr.map((x, i) => `${g(R[i])} · ${g(IF[i])} ≈ ${g(x)}`).join('; ')}. Das Produkt bleibt fast gleich. Mittelwert: rund <b>${g(K)} N/mm</b>.`, res(tab(true), `R · i_f ≈ ${g(K)} N/mm`)],
      ['Gleiches Produkt heisst: Wird i_f doppelt so gross, wird R halb so gross. Die Punkte liegen auf einer Kurve, nicht auf einer Geraden.', wieHart(R, K, { kurve: true })],
      [`b) Teile das Produkt durch die neue Windungszahl: ${eq(`R = ${g(K)} : 17 ≈ ${a} N/mm`)}.`, res(wieHart(R, K, { kurve: true, punkt: [17, a] }), `R = ${g(K)} : 17 ≈ ${a} N/mm`)],
      [`c) Mit 4,25 Windungen ist die Feder kurz und hart: ${eq(`R = ${g(K)} : 4,25 ≈ ${c} N/mm`)}.`, res(wieHart(R, K, { kurve: true, punkt: [4.25, c] }), `R = ${g(K)} : 4,25 ≈ ${c} N/mm`)],
      ['d) Denk dir die lange Feder in der Mitte geteilt. Die Hälften stehen übereinander. Beide tragen die gleiche Kraft, ihre Wege addieren sich. <b>Es ist wie zwei gleiche Federn in Reihe.</b>', halbiert('reihe')],
      ['Parallel stimmt nicht: Dann stünden die Hälften nebeneinander und teilten sich die Kraft. Zusammen wären sie härter als eine Hälfte, nicht weicher.', halbiert('parallel')],
      [`Kontrolle mit der Tabelle: Bei 8,5 Windungen steht ${g(R[2])} N/mm. Doppelt so viele Windungen: ${eq(`${g(R[2])} : 2 ≈ ${g(R[2] / 2)}`)}. Halb so viele: ${eq(`${g(R[2])} · 2 = ${g(R[2] * 2)}`)}. Beides liegt nahe bei b) und c).`, mitZeilen(tab(true), [`i_f = 17: ${a} N/mm`, `i_f = 4,25: ${c} N/mm`])],
    ]);
  },
};
