// Bild-Erklärung Schrauben, «Abwechslung» (sv50–sv54): Einschraubtiefe, Länge der Durchsteckschraube, falsche Schmierung, unbekannte Schraube, eigene Skizze.
import { C, blatt, el, line, massH, mittellinie, txt } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { AS, GEW, LE_88, MUTTER, nennlaenge } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as H from './erklaerung-bilder';
import { re, TB232 } from './rechnen';

type S = SVGSVGElement;
const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const g = (x: number) => fmt(x, 2), g1 = (x: number) => fmt(x, 1);
const T = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 20, 'text-anchor': 'middle', ...o });
const re1 = (s: S, x: number, y: number, w: number, h: number, fill: string, o: Record<string, string | number> = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.8, ...o }));
/** Alle Nennlängen (TB S. 221), aus nennlaenge() geholt. */
const REIHE = [...new Set(Array.from({ length: 85 }, (_, i) => nennlaenge(16 + i)))];
/** Stück der Nennlängen-Reihe: Strich bei der nötigen Länge, gewählte Länge gelb. */
const reihe = (noetig: number, wahl: number): Bild => () => {
  const k = REIHE.indexOf(wahl), a = Math.max(0, Math.min(k - 2, REIHE.length - 5)), L = REIHE.slice(a, a + 5), s = blatt(150, 'Reihe der Nennlängen');
  T(s, 320, 28, `nötig: mindestens ${g(noetig)} mm`, { fill: '#b3261e', 'font-weight': 600 });
  L.forEach((n, i) => { const zu = n < noetig - 1e-9; re1(s, 20 + i * 122, 52, 112, 46, n === wahl ? '#ffe27a' : '#fff'); T(s, 76 + i * 122, 83, String(n), { 'font-weight': n === wahl ? 700 : 400, fill: zu ? C.GRAU : C.INK }); T(s, 76 + i * 122, 128, zu ? 'zu kurz' : n === wahl ? 'passt' : 'länger', { fill: zu ? '#b3261e' : n === wahl ? C.M : C.GRAU }); });
  return s;
};

// ---------- sv51 ----------
/** Länge aus Teilen zusammengesetzt. nico = Länge von Nico, muEnde = Ende der Mutter. */
const streifen = (teile: [string, number][], o: { n?: number; nico?: number; muEnde?: number } = {}): Bild => () => {
  const sum = teile.reduce((a, q) => a + q[1], 0), k = 580 / sum, x0 = 30, s = blatt(o.nico ? 236 : 160, 'Schraubenlänge aus Teilen'), F = ['#c9ced6', '#dfe4ea', '#f3d98b', C.GESTELL, C.STAHL];
  let x = x0;
  teile.forEach(([n, w], i) => {
    if (i < (o.n ?? teile.length)) {
      re1(s, x, 66, w * k, 44, F[i]); const m0 = x + (w * k) / 2, hoch = i === 2;
      T(s, m0, hoch ? 26 : 56, g(w), { fill: C.L, 'font-weight': 600 }); if (hoch) line(s, m0, 32, m0, 64); T(s, m0, 134, n);
    } else re1(s, x, 66, w * k, 44, '#fff', { 'stroke-dasharray': '5 4', 'stroke-width': 1.2 });
    x += w * k;
  });
  if (o.nico) {
    const xn = x0 + o.nico * k; re1(s, x0, 156, xn - x0, 26, C.STAHL); line(s, xn, 60, xn, 190, { stroke: '#d32f2f', 'stroke-width': 3, 'stroke-dasharray': '7 5' });
    T(s, x0 + 120, 208, `Nico: ${o.nico} mm`, { 'font-weight': 600 });
    if (o.muEnde) { const xm = x0 + o.muEnde * k; line(s, xm, 142, xm, 190, { 'stroke-width': 1.6 }); re1(s, xn, 156, xm - xn, 26, '#f6c9c4', { stroke: '#d32f2f' }); T(s, Math.min(xm, 600), 208, 'fehlt', { fill: '#d32f2f', 'font-weight': 700, 'text-anchor': 'end' }); }
  }
  return s;
};

// ---------- sv53 ----------
/** Gewindeprofil über 10 Abstände. eins = ein Abstand markiert. */
const profil = (d: number, zehn: string, eins?: string): Bild => () => {
  const s = blatt(260, 'Gewinde messen'), x0 = 70, P = 46, y = 90;
  const o = [`${x0 - 30},230`, `${x0 - 30},${y + 34}`]; for (let i = 0; i <= 10; i++) o.push(`${x0 + i * P},${y}`, `${x0 + i * P + P / 2},${y + 34}`);
  s.append(el('polygon', { points: [...o, `${x0 + 10.5 * P},230`].join(' '), fill: C.STAHL, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' })); mittellinie(s, 24, 230, 616, 230);
  massH(s, x0, x0 + 10 * P, 42, '', y, y); T(s, x0 + 5 * P, 30, `10 Abstände = ${zehn} mm`, { fill: C.L, 'font-weight': 600 });
  if (eins) { massH(s, x0, x0 + P, 74, '', y, y); T(s, x0 + P + 12, 81, eins, { fill: C.L, 'font-weight': 700, 'text-anchor': 'start', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }); }
  T(s, 320, 178, `aussen gemessen: ${g1(d - 0.1)} mm`, { stroke: C.STAHL, 'stroke-width': 4, 'paint-order': 'stroke' });
  return s;
};

// ---------- sv54 ----------
/** Zwei Platten mit Durchgangsloch von aussen, das Loch ist verdeckt. */
const platten = (): S => {
  const s = blatt(220, 'Zwei Platten mit Durchgangsloch');
  re1(s, 170, 60, 260, 60, '#dfe4ea'); re1(s, 170, 120, 260, 60, '#eef1f5');
  for (const x of [270, 330]) line(s, x, 60, x, 180, { 'stroke-dasharray': '8 5', 'stroke-width': 1.4 });
  mittellinie(s, 300, 40, 300, 200); T(s, 450, 96, 'Platte 1', { 'text-anchor': 'start' }); T(s, 450, 156, 'Platte 2', { 'text-anchor': 'start' });
  return s;
};
const kringel = (b: Bild, ...o: [number, number, number, number][]): Bild => dazu(b, (s) => o.forEach(([cx, cy, rx, ry]) => s.append(el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: '#e0b400', 'stroke-width': 5 }))));
const NR: [number, number][] = [[210, 116], [210, 176], [300, 70], [336, 214], [320, 247]];

export const ABWECHSLUNG_S: SchrittMap = {
  sv50: (p: { d: number; t: number; i: number }) => {
    const Z = LE_88[p.i], le = Z.k * p.d, lm = p.t + le, n = nennlaenge(lm), ist = n - p.t;
    const b = (o: { le?: string; l?: string; unten?: string } = {}): Bild => () => A.grundloch({ t: `t = ${p.t}`, le: o.le ?? 'l_e', l: o.l ?? 'l', d: `M${p.d} – 8.8`, unten: o.unten ?? '' });
    return E([
      [gegGes(`Deckel ${l(`t = ${p.t} mm`)}, Schraube M${p.d} – 8.8, Gewinde ${Z.dat}`, `Faktor, ${l('l_e')}, ${l('l')} mindestens, Nennlänge, wirkliche Einschraubtiefe`), b()],
      ['Vergleiche mit deiner Skizze. Die Länge l zählt ab der Auflage unter dem Kopf. Ein Stück steckt im Deckel, der Rest greift ins Gewinde.', hebe(b(), 'l', 'l_e')],
      [`a) Suche im Tabellenbuch die Zeile zum Werkstoff mit dem <b>Gewinde</b>, nicht zum Deckel. In der Spalte 8.8 steht <b>${g1(Z.k)} · d</b>. Eine festere Schraube braucht mehr Tiefe als 4.6.`, () => tabelle('Mindesteinschraubtiefe', [['Gewinde in', '3.6, 4.6', '8.8'], ...LE_88.map((q) => [q.w, `${g1(q.k36)} · d`, `${g1(q.k)} · d`])], [220, 170, 170], p.i + 1)],
      [`b) Setz den Nenn-⌀ ein: ${eq(`${l('l_e')} = ${g1(Z.k)} · ${p.d} = ${l(`${g(le)} mm`)}`)}. So viel Gewinde muss mindestens greifen.`, hebe(b({ le: `≥ ${g(le)}` }), `≥ ${g(le)}`)],
      [`c) Dazu kommt der Deckel: ${eq(`${l('l')} = ${p.t} + ${g(le)} = ${l(`${g(lm)} mm`)}`)}.`, res(b({ le: `≥ ${g(le)}`, l: `≥ ${g(lm)}` }), `l = ${p.t} + ${g(le)} = ${g(lm)} mm`)],
      [`d) Schrauben gibt es nur in festen Längen. Nimm die nächste grössere: <b>${n} mm</b>. Eine kürzere greift zu wenig tief.`, reihe(lm, n)],
      [`e) Vom Bestellmass steckt wieder ein Teil im Deckel: ${eq(`${n} − ${p.t} = ${l(`${g(ist)} mm`)}`)}. So tief sitzt die Schraube wirklich.`, res(b({ le: g(ist), l: `l = ${n}` }), `${n} − ${p.t} = ${g(ist)} mm`)],
      [`Kontrolle: ${g(ist)} mm ist mehr als die nötigen ${g(le)} mm. Unter der Schraube muss noch Gewinde frei sein. Steht sie am Grund an, klemmt sie den Deckel nicht.`, kringel(b({ le: g(ist), l: `l = ${n}`, unten: `Einschraubtiefe ${g(ist)} mm, nötig sind ${g(le)} mm` }), [300, 282, 44, 26])],
    ]);
  },

  sv51: (p: { d: number; t1: number; t2: number }) => {
    const z = MUTTER[p.d], lk = p.t1 + p.t2, lm = lk + z.h + z.m + 2 * z.P, n = nennlaenge(lm), ni = nennlaenge(lk + z.m), me = lk + z.h + z.m, fehlt = me - ni;
    const TT: [string, number][] = [['t_1', p.t1], ['t_2', p.t2], ['h', z.h], ['m', z.m], ['2 · P', 2 * z.P]];
    const b = (L: string): Bild => () => A.durchsteck({ masse: { t1: `${p.t1}`, t2: `${p.t2}`, h: `h = ${g(z.h)}`, m: `m = ${g(z.m)}`, u: '2 · P', l: L } });
    return E([
      [gegGes(`Platten ${l(`${p.t1} mm`)} und ${l(`${p.t2} mm`)}, ${l(`h = ${g(z.h)} mm`)}, ${l(`m = ${g(z.m)} mm`)}, ${l(`P = ${g(z.P)} mm`)}, Nico nimmt ${ni} mm`, `${l('l')} mindestens, Nennlänge, fehlendes Gewinde bei Nico, Folge`), b('l = ?')],
      ['Geh in deiner Skizze vom Kopf nach unten: Platte 1, Platte 2, Scheibe, Mutter, Überstand. Nico hat die Scheibe und den Überstand vergessen.', kringel(b('l = ?'), [300, 214, 70, 14], [300, 290, 46, 20])],
      [`Zuerst der Überstand. Es sind zwei Gewindegänge: ${eq(`2 · ${g(z.P)} = ${l(`${g(2 * z.P)} mm`)}`)}.`, hebe(streifen(TT), g(2 * z.P))],
      [`a) Zähl alle fünf Stücke zusammen: ${eq(`${l('l')} = ${p.t1} + ${p.t2} + ${g(z.h)} + ${g(z.m)} + ${g(2 * z.P)} = ${l(`${g(lm)} mm`)}`)}.`, res(streifen(TT), `l = ${p.t1} + ${p.t2} + ${g(z.h)} + ${g(z.m)} + ${g(2 * z.P)} = ${g(lm)} mm`)],
      [`b) Nimm die nächste grössere Nennlänge: <b>${n} mm</b>.`, reihe(lm, n)],
      [`c) Hier geht es nur um die Mutter, ohne Überstand. Sie endet bei ${eq(`${p.t1} + ${p.t2} + ${g(z.h)} + ${g(z.m)} = ${g(me)} mm`)}. Nicos Schraube ist kürzer: ${eq(`${g(me)} − ${ni} = ${l(`${g(fehlt)} mm`)}`)} fehlen.`, res(streifen(TT, { nico: ni, muEnde: me }), `${g(me)} − ${ni} = ${g(fehlt)} mm`)],
      ['d) Das Ende der Mutter bleibt leer. <b>Es tragen weniger Gewindegänge.</b> Sie können ausreissen. Die Klemmlänge ändert sich nicht, denn die Platten bleiben gleich dick.', streifen(TT, { nico: ni, muEnde: me })],
      [`Kontrolle: Mit ${n} mm steht die Schraube ${eq(`${n} − ${g(me)} = ${l(`${g(n - me)} mm`)}`)} über die Mutter vor. Verlangt sind mindestens ${g(2 * z.P)} mm. Das passt.`, b(`l = ${n}`)],
    ]);
  },

  sv52: (p: { d: number; kl: '8.8' | '10.9' }) => {
    const z = TB232[p.d as 12][p.kl], R = re(p.kl), As = AS[p.d], MA = z.MA[1], F = (i: number) => z.FV[i] / 1000, F0 = (F(0) / z.MA[0]) * MA, F2 = (F(2) / z.MA[2]) * MA, Fe = (R * As) / 1000, Rm = Number(p.kl.split('.')[0]) * 100;
    const tab = (hl?: number): Bild => () => tabelle(`M${p.d} – ${p.kl}`, [['Schraube', 'μ', 'F_V in kN', 'M_A in N·m'], ...['MoS₂', 'leicht geölt', 'Klebstoff'].map((t, i) => [t, ['0,08', '0,12', '0,16'][i], g1(F(i)), g1(z.MA[i])])], [170, 90, 150, 160], hl);
    const q = '#f7d3e1';
    return E([
      [gegGes(`M${p.d} – ${p.kl}, A_s = ${g1(As)} mm², R_e = ${R} N/mm², ${m(`M_A = ${g1(MA)} N·m`)}, Tabelle`, `${f('F_V')} mit MoS₂, ${f('F')} bei R_e, Folge, ${f('F_V')} mit Klebstoff`), tab()],
      [`Jede Zeile gehört zu einer Reibungszahl μ. Kraft und Moment einer Zeile gehören zusammen. Die Monteurin nimmt das Moment der geölten Zeile, schmiert aber mit MoS₂. Das passt nicht zusammen.`, tab(2)],
      [`a) Bleib in der Zeile μ = 0,08. Zum Moment ${g1(z.MA[0])} N·m gehören ${g1(F(0))} kN. Rechne im Verhältnis auf ${g1(MA)} N·m um: ${eq(`${f('F_V')} = ${g1(F(0))} · ${g1(MA)} : ${g1(z.MA[0])} ≈ ${f(`${g1(F0)} kN`)}`)}.`, res(tab(1), `F_V = ${g1(F(0))} · ${g1(MA)} : ${g1(z.MA[0])} ≈ ${g1(F0)} kN`)],
      [`b) Bis R_e verträgt jeder mm² ${R} N. Rechne mit A_s, nicht mit dem Nenn-⌀: ${eq(`${f('F')} = ${R} · ${g1(As)} ≈ ${fmt(R * As, 0)} N`)}. Das sind ${f(`${g1(Fe)} kN`)}.`, res(H.zugstab('F', `A_s = ${g1(As)} mm²`), `F = ${R} · ${g1(As)} ≈ ${g1(Fe)} kN`)],
      [`c) Vergleiche: Die Rechnung gibt ${g1(F0)} kN, bei ${g1(Fe)} kN beginnt das Fliessen. Die Schraube <b>wird bleibend gedehnt</b>. Zu schwach gespannt ist sie nicht, denn weniger Reibung gibt mehr Kraft.`, H.balken('Vorspannkraft und Streckgrenze', [['Rechnung mit MoS₂', F0, `${g1(F0)} kN`, '#f6c9c4'], ['Kraft bei R_e', Fe, `${g1(Fe)} kN`, q]])],
      ['c) Rechts vom Knick geht die Schraube nicht mehr auf die alte Länge zurück. Die Kraft steigt dort kaum noch. Warnung: Diese Schraube nicht mehr verwenden.', H.zugkurve({ Re: R, Rm, tRe: 'R_e', zone: 'bleibend' })],
      [`d) Jetzt die Zeile μ = 0,16: ${eq(`${f('F_V')} = ${g1(F(2))} · ${g1(MA)} : ${g1(z.MA[2])} ≈ ${f(`${g1(F2)} kN`)}`)}. Mehr Reibung schluckt mehr vom Moment. Die Verbindung ist zu locker.`, res(tab(3), `F_V = ${g1(F(2))} · ${g1(MA)} : ${g1(z.MA[2])} ≈ ${g1(F2)} kN`)],
      [`Kontrolle: Alle drei Schrauben haben ${g1(MA)} N·m. Je grösser die Reibung, desto kleiner die Kraft: ${g1(F0)} kN, ${g1(F(1))} kN, ${g1(F2)} kN. Die Reihenfolge stimmt.`, H.balken('Gleiches Moment, andere Reibung', [['μ = 0,08', F0, `${g1(F0)} kN`, q], ['μ = 0,12', F(1), `${g1(F(1))} kN`, q], ['μ = 0,16', F2, `${g1(F2)} kN`, q]])],
    ]);
  },

  sv53: (p: { i: number; kl: string }) => {
    const Z = GEW[p.i], rp = GEW.find((q) => q.d === Z.d && !q.fein)!, fp = Z.fein ? Z.P : Z.andere[0], R = re(p.kl as '8.8'), [a, b] = p.kl.split('.'), F = (R * Z.As) / 1000, zehn = g1(10 * Z.P), name = Z.fein ? `M${Z.d} × ${g(Z.P)}` : `M${Z.d}`;
    const zeilen = GEW.filter((q) => q.d === Z.d).sort((x, y) => y.P - x.P), voll = (Math.PI * Z.d * Z.d) / 4;
    return E([
      [gegGes(`aussen ${l(`${g1(Z.d - 0.1)} mm`)}, 10 Abstände ${l(`${zehn} mm`)}, Kopf ${p.kl}, Länge ${Z.d * 5} mm`, `P, Gewinde, A_s, ${f('F')} an der Streckgrenze`), profil(Z.d, zehn)],
      [`a) Du hast über 10 Abstände gemessen, das ist genauer. Ein Abstand ist die Steigung: ${eq(`${l('P')} = ${zehn} : 10 = ${l(`${g(Z.P)} mm`)}`)}.`, res(profil(Z.d, zehn, 'P'), `P = ${zehn} : 10 = ${g(Z.P)} mm`)],
      [`b) Aussen ist ein Gewinde immer etwas kleiner als das Nennmass. ${g1(Z.d - 0.1)} mm heisst also M${Z.d}. Das Regelgewinde M${Z.d} hat P = ${g(rp.P)} mm. ${Z.fein ? `Gemessen ist weniger. Es ist das Feingewinde <b>${name}</b>` : `Das ist gleich viel. Es ist das Regelgewinde <b>${name}</b>`}.`, H.rampen(rp.P, fp, Z.fein ? 2 : 1)],
      [`c) Suche im Tabellenbuch genau dieses Gewinde, Spalte A_s: <b>${g1(Z.As)} mm²</b>. ${Z.fein ? 'Beim Feingewinde sind die Kerben weniger tief, darum trägt mehr Fläche als beim Regelgewinde.' : 'Beim Feingewinde wäre die Fläche grösser. Pass auf die richtige Zeile auf.'}`, () => tabelle('Spannungsquerschnitt', [['Gewinde', 'P in mm', 'A_s in mm²'], ...zeilen.map((q) => [q.fein ? `M${q.d} × ${g(q.P)}` : `M${q.d}`, g(q.P), g1(q.As)])], [200, 160, 200], zeilen.indexOf(Z) + 1)],
      [`d) Bleibend dehnt sich die Schraube ab der Streckgrenze. Die Zahlen auf dem Kopf geben sie: ${eq(`R_e = ${a} · ${b} · 10 = ${R} N/mm²`)}.`, H.zugkurve({ Re: R, Rm: Number(a) * 100, tRe: `R_e = ${R}`, zone: 'bleibend' })],
      [`d) Jeder mm² trägt ${R} N: ${eq(`${f('F')} = ${R} · ${g1(Z.As)} ≈ ${f(`${fmt(R * Z.As, 0)} N`)}`)}. Durch 1000 geteilt sind das ${f(`${g1(F)} kN`)}. Die Schraubenlänge brauchst du nicht.`, res(H.zugstab('F', `A_s = ${g1(Z.As)} mm²`), `F = ${R} · ${g1(Z.As)} ≈ ${g1(F)} kN`)],
      [`Kontrolle: A_s muss kleiner sein als der volle Kreis. ${eq(`π · ${Z.d}² : 4 ≈ ${g1(voll)} mm²`)}. Davon trägt das Gewinde ${g1(Z.As)} mm². Das passt.`, H.querschnitt(Z.d, Z.As)],
    ]);
  },

  sv54: () => {
    const b: Bild = () => A.durchsteck({});
    const zahl: Bild = dazu(b, (s) => NR.forEach(([x, y], i) => { s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff8dc', stroke: '#e0b400', 'stroke-width': 2.5 })); T(s, x, y + 7, String(i + 1), { 'font-weight': 700 }); }));
    return E([
      [gegGes('zwei Platten mit Durchgangsloch, Sechskantschraube von oben, unten Scheibe und Mutter', 'Anzahl Teile, schraffierte Teile, Richtung der Schraffur, Kern-⌀, Raum am Schaft'), platten],
      [`a) Zähl in deiner Skizze jedes einzelne Teil: zwei Platten, Schraube, Scheibe, Mutter. ${eq('2 + 1 + 1 + 1 = 5')}. Es sind <b>5 Teile</b>.`, zahl],
      ['b) Schraffiert wird, was die Schnittebene durchschneidet. Schraube, Scheibe und Mutter werden in Längsrichtung nicht geschnitten gezeichnet. Es bleiben die <b>2 Platten</b>.', H.gelbFeld(b, [170, 86, 270, 206], [330, 86, 430, 206])],
      ['c) Die Platten berühren sich. Damit man zwei Teile sieht, schraffierst du sie <b>in verschiedener Richtung</b>. Gleiche Richtung würde heissen: Es ist ein einziges Teil.', kringel(b, [215, 146, 40, 26], [385, 146, 40, 26])],
      ['d) Beim Bolzen ist der Nenn-⌀ breit, denn das ist die Aussenkante. Den Kern-⌀ zeichnest du innen <b>mit schmaler Volllinie</b>. Strichlinien wären für verdeckte Kanten.', kringel(b, [282, 286, 12, 18], [318, 286, 12, 18])],
      ['e) Ein Durchgangsloch ist grösser als die Schraube. Zwischen Schaft und Platte bleibt <b>ein kleiner Spalt</b>. Ein Gewinde sitzt nur in der Mutter, nicht in den Platten.', kringel(b, [273, 116, 11, 34], [327, 116, 11, 34])],
      ['Kontrolle: Vergleiche deine Skizze mit diesem Bild. Im Spalt siehst du die Kante der Trennfuge. Die Mittellinie geht oben und unten über die Schraube hinaus.', () => A.durchsteck({ namen: true })],
    ]);
  },
};
