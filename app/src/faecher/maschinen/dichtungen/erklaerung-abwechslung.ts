// Bild-Erklärung Dichtungen, «Abwechslung» (di28–di31): Einbaumasse, Stirnnut, drei Dichtstellen, zwei Ringe zwischen Öl und Wasser.
import { C, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { RINGE29, TB_NUTAX, TB_RWDR } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as H from './erklaerung-bilder';

type S = SVGSVGElement;
const OEL = '#f8d3a2', WASSER = '#cfe6f7', ROT = '#b3261e';
const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const wort = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 20, 'text-anchor': 'middle', ...o });
const re = (s: S, x: number, y: number, w: number, h: number, fill: string, o: Record<string, string | number> = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.8, ...o }));

// ---------- di28 ----------
/** Fase am Wellenende als rechtwinkliges Dreieck, 20° zur Achse (gross gezeichnet). */
const fase = (o: { hoehe: string; laenge: string }): Bild => () => {
  const s = blatt(270, 'Fase gross gezeichnet'), x0 = 130, x1 = 460, yo = 70, yu = yo + (x1 - x0) * Math.tan((20 * Math.PI) / 180);
  s.append(el('polygon', { points: `${x0},${yu} ${x1},${yo} 600,${yo} 600,240 ${x0},240`, fill: '#e6ebf1', stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  line(s, x1, yo, x1, 240, { 'stroke-width': 1.8 });
  line(s, x0, yu, x1, yu, { stroke: C.GRAU, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' });
  s.append(el('path', { d: `M${x0 + 120},${yu} A120,120 0 0 0 ${(x0 + 120 * Math.cos(0.349)).toFixed(1)},${(yu - 120 * Math.sin(0.349)).toFixed(1)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
  txt(s, x0 + 132, yu - 12, '20°', { 'font-size': 20 });
  massH(s, x0, x1, 40, '', yu, yo); wort(s, (x0 + x1) / 2, 28, o.laenge, { fill: C.L, 'font-weight': 600 });
  massV(s, yo, yu, 96, '', x1); txt(s, 84, (yo + yu) / 2 + 7, o.hoehe, { 'font-size': 20, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 });
  wort(s, 530, 170, 'Welle');
  return s;
};

// ---------- di30 ----------
/** Eine Umdrehung: Die Lippe schleift einmal den Umfang ab. */
const umfang = (d: string): Bild => () => {
  const s = blatt(230, 'Umfang der Welle');
  s.append(el('circle', { cx: 120, cy: 105, r: 66, fill: '#e6ebf1', stroke: C.INK, 'stroke-width': 2 })); mittellinie(s, 40, 105, 200, 105); mittellinie(s, 120, 25, 120, 185);
  s.append(el('circle', { cx: 120, cy: 105, r: 66, fill: 'none', stroke: C.V, 'stroke-width': 4 }));
  wort(s, 120, 216, d, { fill: C.L, 'font-weight': 600 });
  wort(s, 228, 112, '→', { 'font-size': 28 }); line(s, 262, 171, 622, 171, { stroke: C.V, 'stroke-width': 5 }); line(s, 262, 160, 262, 182); line(s, 622, 160, 622, 182);
  wort(s, 442, 152, 'eine Umdrehung = π · d', { 'font-weight': 600 }); wort(s, 442, 204, 'so weit schleift die Lippe');
  return s;
};
const stellen = (r: { d: number; n: number }[], grenz: number, zeig: number, o: { urteil?: boolean } = {}): Bild => () => {
  const V = r.map((x) => (Math.PI * x.d * x.n) / 60000), mx = Math.max(...V, grenz) * 1.02, k = 270 / mx, X = 150, s = blatt(236, 'Geschwindigkeit an drei Dichtstellen');
  r.forEach((_, i) => {
    const y = 42 + i * 58, zu = V[i] > grenz; txt(s, 12, y + 26, `Stelle ${i + 1}`, { 'font-size': 20, 'font-weight': 600 });
    if (i >= zeig) { txt(s, X + 10, y + 26, '?', { 'font-size': 20, fill: C.GRAU }); return; }
    re(s, X, y, V[i] * k, 38, o.urteil && zu ? '#f6c9c4' : i === zeig - 1 && !o.urteil ? '#ffe27a' : '#fde2cc');
    txt(s, 632, y + 26, `${fmt(V[i], 2)} m/s`, { 'font-size': 20, 'text-anchor': 'end', fill: o.urteil && zu ? ROT : C.V, 'font-weight': 600 });
  });
  line(s, X, 34, X, 216, { 'stroke-width': 2 }); line(s, X + grenz * k, 34, X + grenz * k, 216, { stroke: ROT, 'stroke-width': 3, 'stroke-dasharray': '9 5' });
  wort(s, X + grenz * k, 24, `erlaubt ${grenz} m/s`, { fill: ROT, 'font-weight': 600 });
  return s;
};

// ---------- di31 ----------
/** Schema: zwei Ringe als Kästchen zwischen Öl und Wasser. feder: Richtung der Zugfeder je Ring (Ring links, Ring rechts). */
const schema = (oelRechts: boolean, o: { feder?: ['l' | 'r', 'l' | 'r']; durch?: boolean } = {}): Bild => () => {
  const s = blatt(250, 'Zwei Ringe zwischen Öl und Wasser');
  s.append(el('rect', { x: 20, y: 62, width: 300, height: 110, fill: oelRechts ? WASSER : OEL }), el('rect', { x: 320, y: 62, width: 300, height: 110, fill: oelRechts ? OEL : WASSER }));
  re(s, 170, 20, 300, 42, ref(s, 'hat')); s.append(el('rect', { x: 20, y: 172, width: 600, height: 60, fill: '#e6ebf1' })); line(s, 20, 172, 620, 172, { 'stroke-width': 2 }); mittellinie(s, 10, 232, 630, 232);
  wort(s, 85, 212, 'Welle');
  wort(s, 90, 122, oelRechts ? 'Wasser' : 'Öl', { 'font-weight': 700 }); wort(s, 552, 122, oelRechts ? 'Öl' : 'Wasser', { 'font-weight': 700 });
  [0, 1].forEach((i) => {
    const x = 182 + i * 150, nr = oelRechts === (i === 1) ? 1 : 2, d = o.feder?.[i];
    re(s, x, 63, 126, 108, '#fff'); wort(s, x + 63, 92, `Ring ${nr}`, { 'font-weight': 700 });
    if (d) { line(s, d === 'r' ? x + 30 : x + 96, 116, d === 'r' ? x + 96 : x + 30, 116, { stroke: C.INK, 'stroke-width': 3, 'marker-end': ref(s, 'D') }); wort(s, x + 63, 146, 'Feder'); } else wort(s, x + 63, 134, 'Feder: ?');
  });
  if (o.durch) line(s, oelRechts ? 60 : 580, 161, oelRechts ? 560 : 80, 161, { stroke: ROT, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  return s;
};

export const ABWECHSLUNG_S: SchrittMap = {
  di28: (p: { i: number }) => {
    const [d1, d2, b, d3] = TB_RWDR[p.i], D = d2[d2.length - 1], g = (x: number) => fmt(x, 1), h = (d1 - d3) / 2, L = h / Math.tan((20 * Math.PI) / 180), Lr = Number(L.toFixed(1)), hs = fmt(h, 2);
    const nah = [...TB_RWDR].sort((x, y) => x[0] - y[0]), at = nah.findIndex((z) => z[0] === d1), von = Math.min(Math.max(at - 1, 0), nah.length - 3), aus = nah.slice(von, von + 3);
    const tab: Bild = () => tabelle('Radial-Wellendichtringe', [['d_1', 'd_2', 'b', 'd_3'], ...aus.map((z) => [`${z[0]}`, z[1].join(', '), `${z[2]}`, g(z[3])])], [110, 240, 110, 130], at - von + 1);
    const bau = (t: string, x3 = '⌀ ?', e = ['', '']): Bild => () => A.rwdrEinbau({ d1: `⌀${d1}${e[1]}`, d2: `⌀${D}${e[0]}`, d3: x3, t });
    return E([
      [gegGes(`Welle ${l(`d_1 = ${d1} mm`)}, Bohrung ${l(`d_2 = ${D} mm`)}, Fase 20° zur Achse`, `${l('b')}, Tiefe der Bohrung, ${l('d_3')}, Länge der Fase, Toleranzklasse der Bohrung`), bau('Tiefe ?')],
      [`a) Suche im Tabellenbuch die Zeile d_1 = ${d1}. Zu mehreren Aussendurchmessern d_2 gehört das gleiche b: <b>b = ${b} mm</b>.`, tab],
      [`b) Der Ring soll ganz in die Bohrung passen und nicht vorstehen. Darum kommen 0,3 mm dazu: ${eq(`${b} + 0,3 = ${l(`${g(b + 0.3)} mm`)}`)}. So tief ist die Bohrung mindestens.`, hebe(bau(`≥ ${g(b + 0.3)}`), `≥ ${g(b + 0.3)}`)],
      [`c) In der gleichen Zeile steht ${l(`d_3 = ${g(d3)} mm`)}. Dort beginnt die Fase. Sie ist dünner als die Lippe. So gleitet der Ring auf die Welle, ohne zu reissen.`, hebe(bau(`≥ ${g(b + 0.3)}`, `⌀${g(d3)}`), `⌀${g(d3)}`)],
      [`d) Zeichne die Fase gross. Die Welle wird oben und unten dicker. Auf einer Seite ist es also nur die Hälfte: ${eq(`(${d1} − ${g(d3)}) mm : 2 = ${l(`${hs} mm`)}`)}.`, fase({ hoehe: hs, laenge: 'Länge ?' })],
      [`d) Die Höhe liegt dem Winkel gegenüber, die Länge liegt am Winkel an. Das ist tan. Nach der Länge umgestellt: ${eq(`${l('Länge')} = ${hs} mm : tan 20° ≈ ${l(`${g(Lr)} mm`)}`)}.`, res(fase({ hoehe: hs, laenge: g(Lr) }), `Länge = ${hs} mm : tan 20° ≈ ${g(Lr)} mm`)],
      ['e) Die Bohrung hat die Toleranzklasse <b>H8</b>. Grosser Buchstabe heisst Bohrung. h8 und h11 gelten für Wellen. H11 wäre zu grob, der Ring sässe aussen nicht dicht.', hebe(bau(`≥ ${g(b + 0.3)}`, `⌀${g(d3)}`, [' H8', ' h11']), `⌀${D} H8`)],
      [`Kontrolle: Rechne von der Länge zurück. ${eq(`${g(Lr)} mm · tan 20° ≈ ${fmt(Lr * Math.tan((20 * Math.PI) / 180), 1)} mm`)}. Das ist etwa die Höhe ${hs} mm. Die Fase ist länger als hoch, das passt zum flachen Winkel.`, fase({ hoehe: hs, laenge: g(Lr) })],
    ]);
  },

  di29: (p: { i: number }) => {
    const [d1, d2] = RINGE29[p.i], [h, b] = TB_NUTAX[String(d2)], z = (x: number) => fmt(x, 2), g = (x: number) => fmt(x, 1), da = d1 + 2 * d2, di = da - 2 * b, ue = d2 - h, pr = (ue / d2) * 100;
    const nut = (o: { h?: string; b?: string; da?: string; di?: string } = {}): Bild => dazu(() => A.stirnnut({ h: o.h ?? 'h', b: o.b ?? 'b', da: o.da ?? '⌀ aussen' }), (s) => {
      if (o.di) { line(s, 96, 330, 330, 330, { 'marker-end': ref(s, 'D') }); wort(s, 218, 320, o.di, { fill: C.L, 'font-weight': 600 }); }
    });
    const schnur = (gedrueckt: boolean): Bild => () => {
      const s = blatt(220, 'Schnur vorher und eingebaut'), k = 130 / d2, hh = h * k;
      s.append(el('circle', { cx: 160, cy: 95, r: 65, fill: '#8b9097', stroke: C.INK, 'stroke-width': 2 })); massV(s, 30, 160, 64, '', 160); txt(s, 52, 102, z(d2), { 'font-size': 20, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 }); wort(s, 160, 200, 'vorher');
      if (gedrueckt) { re(s, 400, 160 - hh, 150, hh, '#8b9097', { rx: 40 }); line(s, 370, 160 - hh, 580, 160 - hh, { 'stroke-width': 2.2 }); line(s, 370, 160, 580, 160, { 'stroke-width': 2.2 }); massV(s, 160 - hh, 160, 350, '', 372); txt(s, 338, 165 - hh / 2, g(h), { 'font-size': 20, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 }); line(s, 230, 30, 580, 30, { stroke: C.GRAU, 'stroke-dasharray': '6 5' }); wort(s, 475, 200, 'eingebaut'); }
      return s;
    };
    const FS = (Math.PI * d2 * d2) / 4, FN = h * b;
    return E([
      [gegGes(`O-Ring ${z(d1)} × ${z(d2)}: ${l(`d_1 = ${z(d1)} mm`)}, Schnur ${l(`d_2 = ${z(d2)} mm`)}, Öldruck von innen`, `${l('h')}, ${l('b')}, Nut aussen, Nut innen, Pressung in %`), schnur(false)],
      ['Vergleiche deine Skizze. Die Nut ist in den Deckel gestochen. Der Ring wird zwischen Nutgrund und Block flach gedrückt. Das Öl schiebt ihn nach aussen.', nut()],
      [`a) und b) Suche im Tabellenbuch die Schnur ${z(d2)} mm. Bei ruhender Belastung, axial, Flüssigkeit stehen ${l(`h = ${g(h)} mm`)} und ${l(`b = ${g(b)} mm`)}.`, hebe(nut({ h: g(h), b: g(b) }), g(h), g(b))],
      [`c) Der Ring soll aussen anliegen. Also ist die Nut aussen so gross wie der Ring aussen. Links und rechts kommt je eine Schnur dazu: ${eq(`${z(d1)} + 2 · ${z(d2)} = ${l(`${z(da)} mm`)}`)}.`, res(nut({ h: g(h), b: g(b), da: `⌀${z(da)}` }), `${z(d1)} + 2 · ${z(d2)} = ${z(da)} mm`)],
      [`d) Von aussen geht es um die Nutbreite nach innen, wieder auf beiden Seiten: ${eq(`${z(da)} − 2 · ${g(b)} = ${l(`${z(di)} mm`)}`)}.`, res(nut({ h: g(h), b: g(b), da: `⌀${z(da)}`, di: `⌀${z(di)}` }), `${z(da)} − 2 · ${g(b)} = ${z(di)} mm`)],
      [`e) Die Schnur ist ${z(d2)} mm dick, hat aber nur ${g(h)} mm Platz. Sie wird um ${eq(`${z(d2)} − ${g(h)} = ${l(`${z(ue)} mm`)}`)} gedrückt. Im Vergleich zur ganzen Schnur: ${eq(`${z(ue)} : ${z(d2)} · 100 % ≈ <b>${g(pr)} %</b>`)}.`, res(schnur(true), `${z(ue)} : ${z(d2)} · 100 % ≈ ${g(pr)} %`)],
      [`Kontrolle: Hat der Gummi genug Platz? Die Schnur hat ${eq(`π · ${z(d2)}² : 4 ≈ ${g(FS)} mm²`)}. Die Nut hat ${eq(`${g(h)} · ${g(b)} ≈ ${g(FN)} mm²`)}. Die Nut ist grösser. Gummi lässt sich nur verformen, nicht kleiner drücken.`, mitZeilen(nut({ h: g(h), b: g(b), da: `⌀${z(da)}` }), [`Schnur ${g(FS)} mm² < Nut ${g(FN)} mm²`])],
    ]);
  },

  di30: (p: { r: { d: number; n: number }[]; grenz: number }) => {
    const V = p.r.map((x) => (Math.PI * x.d * x.n) / 60000), u = V.findIndex((x) => x > p.grenz), z = (x: number) => fmt(x, 2), m = (x: number) => fmt(x / 1000, 3), U = p.r[u], nm = (p.grenz * 60000) / (Math.PI * U.d), nr = Math.round(nm);
    const dick = p.r.reduce((b, x, i) => (x.d > p.r[b].d ? i : b), 0);
    const tab: Bild = () => tabelle('Drei Dichtstellen', [['Stelle', 'd in mm', 'n in 1/min'], ...p.r.map((x, i) => [`${i + 1}`, `${x.d}`, `${x.n}`])], [140, 200, 220]);
    return E([
      [gegGes(`drei Wellen mit d und n, erlaubt sind ${v(`${p.grenz} m/s`)}`, `${v('v')} an jeder Stelle, die falsche Stelle, grösste Drehzahl dort`), tab],
      ['Die Dichtkante schleift auf der <b>Welle</b>. Nur der Wellendurchmesser zählt. Die Bohrung aus der Tabelle brauchst du nicht.', H.rw({}, 4)],
      [`Bei einer Umdrehung schleift die Lippe über den ganzen Umfang π · d. n ist pro Minute angegeben. Für m/s nimmst du d in Meter und teilst durch 60.`, umfang('d')],
      ...p.r.map((x, i): [string, Bild] => [`${'abc'[i]}) Stelle ${i + 1}: ${eq(`${v('v')} = π · ${m(x.d)} m · ${x.n} : 60 s ≈ ${v(`${z(V[i])} m/s`)}`)}. ${V[i] > p.grenz ? `Das ist mehr als ${p.grenz} m/s.` : 'Das ist erlaubt.'}`, stellen(p.r, p.grenz, i + 1)]),
      [`d) Nicht in Ordnung ist <b>Stelle ${u + 1}</b>. Die Lippe wird dort zu heiss und verhärtet. Stelle ${dick + 1} hat die dickste Welle, dreht aber langsam. Durchmesser und Drehzahl zählen zusammen.`, stellen(p.r, p.grenz, 3, { urteil: true })],
      [`e) Setz die Grenze ein und stell nach n um: ${eq(`n = ${v('v')} : (π · ${l('d')})`)}. Mal 60 gibt es pro Minute: ${eq(`n = ${p.grenz} · 60 : (π · ${m(U.d)}) ≈ ${fmt(nm, 0)} 1/min`)}.`, res(umfang(`d = ${m(U.d)} m`), `n = ${p.grenz} · 60 : (π · ${m(U.d)}) ≈ ${fmt(nm, 0)} 1/min`)],
      [`Kontrolle: Setz diese Drehzahl wieder ein. ${eq(`π · ${m(U.d)} m · ${fmt(nr, 0)} : 60 s ≈ ${v(`${fmt((Math.PI * U.d * nr) / 60000, 1)} m/s`)}`)}. Das ist genau die Grenze. Heute dreht die Welle mit ${U.n} 1/min, also zu schnell.`, stellen(p.r.map((x, i) => (i === u ? { d: x.d, n: nr } : x)), p.grenz, 3)],
    ]);
  },

  di31: (p: { re: boolean }) => {
    const o = p.re ? 'rechts' : 'links', w = p.re ? 'links' : 'rechts', zumOel = p.re ? 'r' : 'l';
    const ringe = (fett: boolean): Bild => dazu(() => A.zweiRinge(p.re), (s) => { if (fett) return; s.querySelectorAll('text').forEach((t) => { if (/Fett/.test(t.textContent ?? '')) t.remove(); }); s.querySelectorAll('rect').forEach((r) => { if (r.getAttribute('fill') === '#f9d949') r.setAttribute('fill', '#fff'); }); });
    return E([
      [gegGes(`${o} Öl, ${w} Wasser, zwei Ringe Form A nebeneinander`, 'Richtung der Zugfedern, Folge des Fehlers, Füllung dazwischen, Lösung gegen Staub'), schema(p.re)],
      ['Die Zugfeder drückt die Lippe an die Welle. Drückt der Stoff von dieser Seite, presst er die Lippe noch mehr an. Drückt er vom Rücken her, hebt er sie ab. Frag bei jedem Ring: Was muss er aufhalten?', H.rw({}, 2)],
      [`a) Ring 1 hält das Öl, Ring 2 das Wasser. Also: <b>Ring 1 nach ${o}, Ring 2 nach ${w}</b>. Die Ringe stehen Rücken an Rücken. Schauen beide Federn zueinander, drücken Öl und Wasser von hinten.`, ringe(false)],
      ['b) Zeigen beide Federn zum Öl, bleibt das Öl drin. Aber keine Lippe schaut zum Wasser. Es hebt die Lippen ab: <b>Wasser dringt ins Getriebe ein</b>. Zwei Ringe dichten also nicht einfach doppelt.', schema(p.re, { feder: [zumOel, zumOel], durch: true })],
      ['c) In den Raum dazwischen gehört <b>Fett</b>. Es schmiert die Lippen. Mit Luft liefen sie trocken und würden heiss. Wasser schmiert schlecht, und die Welle würde rosten.', ringe(true)],
      ['d) Gegen Staub reicht <b>ein Ring mit Schutzlippe (Form AS)</b>. Die Dichtlippe hält das Öl, die kleine Schutzlippe den Staub. Ohne Schutzlippe schleift der Staub die Dichtlippe kaputt.', H.rw({ as: true }, 5)],
    ]);
  },
};
