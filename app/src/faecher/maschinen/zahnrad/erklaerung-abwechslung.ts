// Bild-Erklärung «Abwechslung» (z53–z56): Zahnradpumpe, Räderkiste, alte Zahnstange, Diagramm Kopfkreis über Zähnezahl.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, gross, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ABWECHSLUNG } from './abwechslung';
import * as Z from './bilder';
import * as A from './bilder-abwechslung';
import { GELB, X, antwort, liste, mm2, mmr, mmx, radK, rz, teilkreise, zl } from './erklaerung-bilder';

const PI = Math.PI;
const R53 = antwort(ABWECHSLUNG, 'z53'), R54 = antwort(ABWECHSLUNG, 'z54'), R56 = antwort(ABWECHSLUNG, 'z56');

// ---------- z53 ----------
type Kammer = { raeder?: boolean; hi?: 'kopf' | 'teil' | 'L'; B?: string; a?: string; L?: string };
/** Pumpenkammer von vorne als Schema: Langloch, Kopfkreise (voll) und Teilkreise (strichpunktiert). */
const kammer = (z: number, o: Kammer = {}): Bild => () => {
  const s = blatt(400, 'Kammer der Zahnradpumpe von vorne'), ra = 104, m = ra / (z / 2 + 1), r = ra - m, cx = 335, cy = 190, x = [cx - r, cx + r], w = 26;
  const lang = (q: number) => `M${x[0]},${cy - q} L${x[1]},${cy - q} A${q},${q} 0 0 1 ${x[1]},${cy + q} L${x[0]},${cy + q} A${q},${q} 0 0 1 ${x[0]},${cy - q}z`;
  s.append(el('path', { d: `${lang(ra + w)} ${lang(ra)}`, 'fill-rule': 'evenodd', fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  if (o.raeder) x.forEach((c, i) => {
    s.append(el('circle', { cx: c, cy, r: ra, fill: i ? C.STAHL : '#cfe0f3', opacity: 0.55 }));
    s.append(el('circle', { cx: c, cy, r: ra - 1, fill: 'none', stroke: o.hi === 'kopf' ? '#e0a800' : C.STAHLRAND, 'stroke-width': o.hi === 'kopf' ? 5 : 1.8 }));
    s.append(el('circle', { cx: c, cy, r, fill: 'none', stroke: o.hi === 'teil' ? '#e0a800' : C.L, 'stroke-width': o.hi === 'teil' ? 5 : 1.6, ...(o.hi === 'teil' ? {} : { 'stroke-dasharray': strichpunkt(2 * PI * r, { zu: true }) }) }));
    mittellinie(s, c, cy - ra - 10, c, cy + ra + 10);
  });
  if (o.raeder) mittellinie(s, x[0] - ra - 10, cy, x[1] + ra + 10, cy);
  if (o.hi === 'L') for (const [u, v, f] of [[x[0] - ra, x[0], GELB], [x[0], x[1], '#e0a800'], [x[1], x[1] + ra, GELB]] as [number, number, string][]) line(s, u, cy, v, cy, { stroke: f, 'stroke-width': 7 });
  if (o.hi === 'L') ['r_a', 'a', 'r_a'].forEach((t, i) => txt(s, [x[0] - ra / 2, cx, x[1] + ra / 2][i], cy - 14, t, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }));
  if (o.B) massV(s, cy - ra, cy + ra, x[0] - ra - w - 24, o.B, x[0]);
  if (o.a) massH(s, x[0], x[1], cy - ra - w - 20, o.a, cy);
  if (o.L) massH(s, x[0] - ra, x[1] + ra, cy + ra + w + 40, o.L, cy);
  return gross(s, 21);
};

// ---------- z54: gleiche Kiste wie in abwechslung.ts (Index 0 passt, Index 1 hat den gleichen Teilkreis) ----------
const KISTE: { m: number; z1: number; r: [number, number][] }[] = [
  { m: 2.5, z1: 24, r: [[2.5, 40], [2, 50], [2.5, 36], [3, 32]] },
  { m: 2, z1: 20, r: [[2, 60], [3, 40], [2, 54], [2.5, 46]] },
  { m: 3, z1: 18, r: [[3, 36], [2, 54], [3, 40], [4, 25]] },
];
const daMess = (m: number, z: number) => m * (z + 2) - 0.1;

// ---------- z55 ----------
/** Vier Zähne als Skizze: Zähne nummeriert, Abstände dazwischen gezählt. */
const zaehlen = (mit: boolean): Bild => () => {
  const s = blatt(220, 'Vier Zähne und die Teilungen dazwischen'), t = 140, x0 = 40, q = t / 4, yK = 80, yF = 150, sch = 20;
  const pt: number[][] = [[x0, yF]];
  for (let i = 0; i < 4; i++) { const x = x0 + t * (i + 0.5); pt.push([x - q - sch / 2, yF], [x - q + sch / 2, yK], [x + q - sch / 2, yK], [x + q + sch / 2, yF]); }
  pt.push([x0 + 4 * t, yF], [x0 + 4 * t, 206], [x0, 206]);
  s.append(el('polygon', { points: pt.map((a) => a.join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  line(s, x0, 115, x0 + 4 * t, 115, { stroke: C.L, 'stroke-dasharray': strichpunkt(4 * t) });
  for (let i = 0; i < 4; i++) txt(s, x0 + t * (i + 0.5), 188, `${i + 1}`, { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600 });
  if (mit) for (let i = 0; i < 3; i++) massH(s, x0 + t * (i + 0.5) - q, x0 + t * (i + 1.5) - q, 42, 'p', 115);
  return gross(s, 21);
};
/** Ausschnitt der Modulreihe I: Modul und Teilung π · m, dreistellig wie im Tabellenbuch. */
const reihe = (m: number, hi: boolean): Bild => liste('Modul m und Teilung p in mm', [1.5, 2, 2.5, 3, 4].map((x) => [`m = ${fmt(x)}`, `p = ${fmt(PI * x, 3)}`] as [string, string]), hi ? [[1.5, 2, 2.5, 3, 4].indexOf(m)] : []);

// ---------- z56: Diagramm A.kopfkreisDiagramm (400 hoch) ----------
const px = (z: number) => 96 + (z / 50) * 494, py = (d: number) => 338 - (d / 160) * 280;

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  z53: (p: { m: number; z: number }) => {
    const da = p.m * (p.z + 2), a = p.m * p.z, K = (o: Kammer) => kammer(p.z, o);
    return E([
      [gegGes(`zwei gleiche Räder mit ${eq(`z = ${p.z}`)} Zähnen, kurze Seite der Kammer ${l(`B = ${mmx(da)}`)}`, 'a) Kreis an der Wand, b) Modul m, c) Achsabstand a, d) lange Seite L'), K({ B: 'B' })],
      ['Zeichne in das Langloch zwei gleiche Räder. Jedes Rad bekommt zwei Kreise: den Teilkreis strichpunktiert und den Kopfkreis als Volllinie.', K({ raeder: true, B: 'B' })],
      [`a) Ganz aussen an jedem Zahn liegt die Zahnspitze. Sie läuft auf dem ${R53(p)} der Wand entlang. Die Teilkreise berühren nur einander, nie die Wand.`, K({ raeder: true, hi: 'kopf' })],
      [`b) B ist also ein Kopfkreisdurchmesser: ${eq('B = d_a = m · (z + 2)')}. Umgestellt: ${eq('m = d_a : (z + 2)')}. Die 2 kommt von zwei Zahnköpfen, oben und unten je 1 · m.`, K({ raeder: true, hi: 'kopf', B: 'B = d_a' })],
      [`${eq(`m = ${mmx(da)} : (${p.z} + 2) = ${mmx(p.m)}`)}. Das ist ein genormter Modul.`, rz(K({ raeder: true, B: `${X(da)}` }), `m = ${X(da)} : ${p.z + 2} = ${mmx(p.m)}`)],
      [`c) Zwischen den Wellen zählen die Teilkreise, denn dort greifen die Zähne ineinander: ${eq(`a = ${X(p.m)} mm · (${p.z} + ${p.z}) : 2 = ${l(mmx(a))}`)}.`, rz(K({ raeder: true, hi: 'teil', a: 'a' }), `a = ${X(p.m)} · (${p.z} + ${p.z}) : 2 = ${mmx(a)}`)],
      ['d) Geh der langen Seite nach: vom Rand bis zur ersten Welle r_a, dann a, dann nochmals r_a. Zweimal r_a ist d_a.', K({ raeder: true, hi: 'L', L: 'L' })],
      [`${eq(`L = a + d_a = ${mmx(a)} + ${mmx(da)} = ${l(mmx(a + da))}`)}. Zwei ganze Kopfkreise wären zu lang, weil die Zähne ineinandergreifen.`, rz(() => A.zahnradpumpe(p, { B: `${X(da)}`, a: `${X(a)}`, L: `${X(a + da)}` }), `L = ${X(a)} + ${X(da)} = ${mmx(a + da)}`)],
      [`Kontrolle: Zwei Kopfkreise nebeneinander wären ${mmx(2 * da)}. Bei der Kammer fehlen davon ${mmx(da - a)}. Das sind genau zwei Moduln: So weit greifen die Räder ineinander.`, K({ raeder: true, hi: 'kopf', L: `${X(a + da)}` })],
    ]);
  },

  z54: (p: { i: number; r: number[] }) => {
    const k = KISTE[p.i], [, z2] = k.r[0], a = (k.m * (k.z1 + z2)) / 2, q = (j: number) => 'ABCD'[p.r.indexOf(j)], g = daMess(k.m, k.z1);
    const mod = (j: number) => daMess(...k.r[j]) / (k.r[j][1] + 2), falsch = [0, 1, 2, 3].filter((j) => k.r[j][0] !== k.m), aj = (j: number) => (k.r[j][0] * (k.z1 + k.r[j][1])) / 2;
    const zeilen = (f: (j: number) => string): [string, string][] => p.r.map((j, n) => [`Rad ${'ABCD'[n]}, z = ${k.r[j][1]}`, f(j)]);
    return E([
      [gegGes(`${l(`a = ${mmx(a)}`)}, Ritzel mit ${eq(`z_1 = ${k.z1}`)} und gemessen ${l(`d_a = ${fmt(g, 1)} mm`)}, vier Räder mit z und d_a`, 'a) Modul des Ritzels, b) passendes Rad, c) i'), () => Z.paar({ z1: k.z1, z2: z2 }, { a: `a = ${X(a)}`, z2: 'z_2 = ?' })],
      ['Gemessen wird aussen, über die Zahnspitzen. Das ist der Kopfkreis. Darin stecken z Moduln für den Teilkreis und noch 2 Moduln für die zwei Zahnköpfe.', radK(k.z1, { da: 'd_a gemessen' }, 'kopf')],
      [`a) ${eq(`m = ${fmt(g, 1)} mm : (${k.z1} + 2) ≈ ${fmt(g / (k.z1 + 2), 3)} mm`)}. Genormt ist ${eq(`m = ${mmx(k.m)}`)}. Die kleine Abweichung kommt von der Abnutzung.`, zl(radK(k.z1, { da: `${fmt(g, 1)} mm` }, 'kopf'), `m = ${fmt(g, 1)} : ${k.z1 + 2} ≈ ${fmt(g / (k.z1 + 2), 3)} mm`, `genormt: m = ${mmx(k.m)}`)],
      [`b) Rechne für jedes Rad gleich und runde auf einen genormten Modul. Rad ${falsch.map(q).sort().join(' und Rad ')} haben einen anderen Modul. Beide fallen weg, denn die Zähne passen nicht in die Lücken.`, liste('Modul aus d_a : (z + 2)', zeilen((j) => `${fmt(mod(j), 2)}, also m = ${fmt(k.r[j][0])}`), p.r.flatMap((j, n) => (falsch.includes(j) ? [n] : [])), 270)],
      [`Zwei Räder bleiben. Jetzt entscheidet der Achsabstand ${eq('a = m · (z_1 + z_2) : 2')}. Rad ${q(0)} gibt ${mmx(aj(0))}, Rad ${q(2)} gibt ${mmx(aj(2))}. Im Gehäuse sind es ${mmx(a)}.`, liste('Achsabstand mit dem Ritzel', zeilen((j) => (falsch.includes(j) ? 'falscher Modul' : `a = ${mmx(aj(j))}`)), [p.r.indexOf(0)], 270)],
      [`Also passt ${R54(p, 1).replace('«', '«Rad ')}. Am verlockendsten ist Rad ${q(1)}: Sein Teilkreis hat auch ${mmx(k.m * z2)}. Aber seine Zähne sind ${k.r[1][0] < k.m ? 'kleiner' : 'grösser'}.`, liste('Teilkreis d = m · z', zeilen((j) => `${fmt(k.r[j][0])} · ${k.r[j][1]} = ${mmx(k.r[j][0] * k.r[j][1])}`), [p.r.indexOf(0)], 270)],
      [`c) ${eq(`i = z_2 : z_1 = ${z2} : ${k.z1} ${X(z2 / k.z1) === fmt(z2 / k.z1) ? '=' : '≈'} ${fmt(z2 / k.z1)}`)}. Das Ritzel treibt, also steht seine Zähnezahl unten.`, rz(() => Z.paar({ z1: k.z1, z2 }, { a: `a = ${X(a)}` }), `i = ${z2} : ${k.z1} ${X(z2 / k.z1) === fmt(z2 / k.z1) ? '=' : '≈'} ${fmt(z2 / k.z1)}`)],
      [`Kontrolle über die Teilkreise: ${eq(`d_1 = ${mmx(k.m * k.z1)}`)} und ${eq(`d_2 = ${mmx(k.m * z2)}`)}. Die halbe Summe ist ${mmx(a)}, wie im Gehäuse.`, teilkreise(k.z1, z2, { r1: `${X((k.m * k.z1) / 2)}`, r2: `${X((k.m * z2) / 2)}`, a: `a = ${mmx(a)}`, hi: true })],
    ], { falle: 'Nur den Teilkreis vergleichen. Zuerst muss der Modul gleich sein, dann der Achsabstand stimmen.' });
  },

  z55: (p: { m: number; n: number; z: number }) => {
    const Lm = +(p.n * PI * p.m).toFixed(1), t = Lm / p.n, tt = mmx(t), da = p.m * (p.z + 2);
    return E([
      [gegGes(`${l(`${p.n} Teilungen = ${fmt(Lm, 1)} mm`)}, neues Ritzel mit ${eq(`z = ${p.z}`)}`, 'a) Nummer des letzten Zahns, b) Teilung p, c) Modul m, d) Rohling d_a'), zaehlen(false)],
      ['Fang klein an und zähle: Bei 4 Zähnen liegen nur 3 Teilungen dazwischen. Es ist immer ein Zahn mehr als Teilungen.', zaehlen(true)],
      [`a) Du misst über ${p.n} Teilungen. Dazu gehört ein Zahn mehr: ${eq(`${p.n} + 1 = ${p.n + 1}`)}. Die Strecke endet am ${p.n + 1}. Zahn. Gemessen wird immer von linker Flanke zu linker Flanke.`, () => A.zahnstange(p, { L: `${p.n} Teilungen`, p: 'p' })],
      [`b) Teile durch die Teilungen, nicht durch die Zähne: ${eq(`p = ${fmt(Lm, 1)} mm : ${p.n} = ${l(mmr(t))}`)}.`, rz(() => A.zahnstange(p, { L: `${fmt(Lm, 1)} mm`, p: 'p' }), `p = ${fmt(Lm, 1)} : ${p.n} = ${mmr(t)}`)],
      [`c) Zur Teilung gehört ein Modul: ${eq('p = π · m')}. In der Modulreihe steht beides untereinander. Such in der Zeile «Teilung» die Zahl, die am nächsten bei ${mm2(t)} liegt.`, reihe(p.m, false)],
      [`Am nächsten liegt ${fmt(PI * p.m, 3)} mm. Darüber steht ${eq(`m = ${mmx(p.m)}`)}. Der kleine Unterschied kommt vom Ablesen.`, reihe(p.m, true)],
      [`d) Aus dem Rohling entstehen die Zähne. Er muss also bis zu den Zahnspitzen reichen: ${eq(`d_a = ${X(p.m)} mm · (${p.z} + 2) = ${l(mmx(da))}`)}.`, rz(radK(p.z, { da: 'Rohling d_a' }, 'kopf'), `d_a = ${X(p.m)} · (${p.z} + 2) = ${mmx(da)}`)],
      [`Kontrolle zu c) mit dem Taschenrechner: ${eq(`m = p : π = ${mm2(t)} : π ≈ ${fmt(t / PI, 2)} mm`)}. Das liegt beim genormten Modul ${mmx(p.m)}.`, zl(() => A.zahnstange(p, { L: `${fmt(Lm, 1)} mm`, p: `p = ${mm2(t)}` }), `m = ${tt === mm2(t) ? tt : mm2(t)} : π ≈ ${fmt(t / PI, 2)} mm`)],
    ]);
  },

  z56: (p: { mA: number; mB: number; D: number }) => {
    const roh = p.D / p.mB - 2, z = Math.floor(p.D / p.mB + 1e-9) - 2, da = p.mB * (z + 2), D: Bild = () => A.kopfkreisDiagramm(p), L: Bild = () => A.kopfkreisDiagramm(p, true);
    const dreieck = (m: number, farbe: string) => dazu(L, (s) => { const o = { stroke: farbe, 'stroke-width': 4 }; line(s, px(18), py(20 * m), px(38), py(20 * m), o); line(s, px(38), py(20 * m), px(38), py(40 * m), o); });
    const punkte = (m: number, b: Bild) => dazu(b, (s) => [18, 38].forEach((q) => s.append(el('circle', { cx: px(q), cy: py(m * (q + 2)), r: 13, fill: 'none', stroke: '#e0a800', 'stroke-width': 4 }))));
    return E([
      [gegGes(`zwei Geraden A und B, Punkte bei ${eq('z = 18')} und ${eq('z = 38')}, Platz im Gehäuse ${l(`${p.D} mm`)}`, 'a), b) Modul von A und B, c) grösstes z der Sorte B, d) der Rest bei z = 0'), D],
      ['Kommt ein Zahn dazu, wird der Durchmesser um einen Modul grösser. Die Steigung der Geraden ist also der Modul. Dafür brauchst du zwei Punkte derselben Geraden.', dreieck(p.mA, C.L)],
      [`a) Lies bei A ab: ${l(`${fmt(20 * p.mA)} mm`)} und ${l(`${fmt(40 * p.mA)} mm`)}. ${eq(`m = (${fmt(40 * p.mA)} − ${fmt(20 * p.mA)}) mm : (38 − 18) = ${mmx(p.mA)}`)}.`, rz(punkte(p.mA, L), `m_A = ${fmt(20 * p.mA)} : 20 = ${mmx(p.mA)}`)],
      [`b) Gleich bei B: ${l(`${fmt(20 * p.mB)} mm`)} und ${l(`${fmt(40 * p.mB)} mm`)}. ${eq(`m = (${fmt(40 * p.mB)} − ${fmt(20 * p.mB)}) mm : 20 = ${mmx(p.mB)}`)}.`, rz(punkte(p.mB, dreieck(p.mB, C.V)), `m_B = ${fmt(20 * p.mB)} : 20 = ${mmx(p.mB)}`)],
      [`c) Zieh bei ${p.D} mm eine waagrechte Linie. Wo sie die Gerade B trifft, findest du unten die Grenze für z. Genauer geht es mit ${eq('z = d_a : m − 2')}.`, dazu(D, (s) => { line(s, 96, py(p.D), px(50), py(p.D), { stroke: C.L, 'stroke-width': 3 }); line(s, px(roh), py(p.D), px(roh), 338, { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '7 5' }); })],
      [`${eq(`z = ${p.D} mm : ${X(p.mB)} mm − 2 ${X(roh) === fmt(roh, 1) ? '=' : '≈'} ${fmt(roh, 1)}`)}. ${Math.abs(roh - z) < 1e-6 ? `Die Rechnung geht auf: höchstens ${z} Zähne.` : `Immer abrunden, sonst streift das Rad: höchstens ${z} Zähne.`}`, rz(D, `z = ${p.D} : ${X(p.mB)} − 2 ${X(roh) === fmt(roh, 1) ? '=' : '≈'} ${fmt(roh, 1)}, also ${z} Zähne`)],
      [`Kontrolle: ${z} Zähne geben ${eq(`d_a = ${X(p.mB)} · ${z + 2} = ${mmx(da)}`)}. Mit ${z + 1} Zähnen wären es ${mmx(da + p.mB)}. Das ist mehr als ${p.D} mm.`, radK(z, { da: `${mmx(da)}` }, 'kopf')],
      [`d) Bei ${eq('z = 0')} bleibt von ${eq('d_a = m · z + 2 · m')} nur ${eq('2 · m')} übrig. Der Rest kommt also von ${R56(p, 3)}. Fusshöhen zählen nur beim Fusskreis.`, dazu(L, (s) => [p.mA, p.mB].forEach((m) => s.append(el('circle', { cx: 96, cy: py(2 * m), r: 9, fill: 'none', stroke: '#e0a800', 'stroke-width': 4 }))))],
    ]);
  },
};
