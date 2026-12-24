// Bild-Erklärung Fügen, «Abwechslung» (fg56–fg59): z und a verwechselt, MAG-Naht planen, Klebversuch, geklebte Kappe.
import { C, el, line, massH, massV } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { MAG, VERSUCH } from './abwechslung';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import * as H from './erklaerung-bilder';

const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const g1 = (x: number) => fmt(x, 1), g2 = (x: number) => fmt(x, 2), g0 = (x: number) => fmt(x, 0);

/** Masszahl gross genug fürs Handy: Masslinie ohne Zahl, Zahl selbst gesetzt. */
const mz = (s: H.S, x: number, y: number, t: string) => H.tm(s, x, y, t, { fill: C.L, 'font-size': 20 });

/** Waagrechte Balken: [Name, Wert, Text, Farbe]. */
const balken = (titel: string, z: [string, number, string, string?][]): Bild => H.bild(20 + z.length * 72, titel, (s) => {
  const k = 610 / Math.max(...z.map((q) => q[1]));
  z.forEach(([n, v, t, farbe], i) => { const y = 34 + i * 72; H.t(s, 14, y, `${n}: ${t}`, { 'font-size': 20, 'font-weight': 600 }); H.box(s, 14, y + 10, v * k, 28, farbe ?? '#f9d9b8'); });
});
/** Halbes Quadrat z × z: So gross ist das Nahtdreieck. */
const halb = (z: string): Bild => H.bild(260, 'Nahtdreieck ist das halbe Quadrat', (s) => {
  H.box(s, 230, 20, 180, 180, '#fff', { 'stroke-dasharray': '7 5', 'stroke-width': 1.4 });
  H.pfad(s, 'M230,20 V200 H410 Z', H.NAHT, { stroke: H.RAND });
  massH(s, 230, 410, 226, '', 200); mz(s, 320, 252, z); massV(s, 20, 200, 190, '', 230); mz(s, 144, 116, z);
  H.t(s, 424, 90, 'andere Hälfte:'); H.t(s, 424, 118, 'gehört nicht dazu');
});
/** Verzug nach dem Abkühlen, übertrieben: kleine und grosse Naht. */
const verzug: Bild = H.bild(250, 'Verzug bei kleiner und grosser Naht', (s) => {
  ([[150, 3, 34, 'bestellt'], [470, 9, 62, 'zu dick']] as const).forEach(([cx, w, z, n], i) => {
    const g = el('g', { transform: `rotate(${-w} ${cx} 190)` });
    g.append(el('rect', { x: cx - 13, y: 60, width: 26, height: 130, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    H.pfad(s, `M${cx},190 V${182 - z} L${cx - 13 - z},190 Z`, H.NAHT, { stroke: H.RAND });
    s.append(g); line(s, cx, 190, cx, 40, { 'stroke-dasharray': '6 5' }); H.box(s, cx - 120, 190, 240, 26, '#e3e7ec');
    H.tm(s, cx, 26, n, { 'font-weight': 700 }); H.tm(s, cx, 242, i ? 'starker Verzug' : 'wenig Verzug', i ? { fill: H.ROT } : {});
  });
});
/** Alle Nähte hintereinander gelegt. */
const reihe = (n: number, L: number): Bild => H.bild(130, 'Alle Nähte hintereinander', (s) => {
  const w = 612 / n; for (let i = 0; i < n; i++) H.box(s, 14 + i * w, 62, w - 4, 26, H.NAHT, { stroke: H.RAND });
  massH(s, 14, 622, 38, '', 62); mz(s, 320, 26, `${n} · ${L} mm`); H.tm(s, 320, 118, `${n} Nähte hintereinander`, { fill: C.GRAU });
});
/** Klebfläche abgewickelt: Umfang × Länge. */
const mantel = (u: string, h: string, t: string): Bild => H.bild(230, 'Klebfläche abgerollt', (s) => {
  H.box(s, 110, 60, 500, 110, H.KLEBER); massH(s, 110, 610, 38, '', 60); mz(s, 360, 26, u); massV(s, 60, 170, 70, '', 110); mz(s, 40, 122, h);
  H.tm(s, 360, 122, t, { 'font-weight': 600, 'font-size': 20 }); H.tm(s, 360, 212, 'Mantel vom Rohr abgerollt', { fill: C.GRAU });
});

export const ABWECHSLUNG_S: SchrittMap = {
  fg56: (p: { z: number; L: number }) => {
    const a = p.z / Math.SQRT2, Az = (p.z * p.z) / 2, Aa = p.z * p.z, dA = Aa - Az, V = dA * p.L, G = V * 7.85;
    const b = (o: { a?: string; z2?: string } = {}): Bild => () => A.zUndA({ z: `z = ${p.z}`, a: o.a ?? 'a = ?', a2: `a = ${p.z}`, z2: o.z2 ?? 'z = ?' });
    return E([
      [gegGes(`bestellt ${l(`z = ${p.z} mm`)}, geschweisst ${l(`a = ${p.z} mm`)}, Nahtlänge ${l(`${p.L} m`)}, ϱ = 7,85 g/cm³`, `${l('a')} bestellt, beide Querschnitte, Schweissgut zu viel, Folge`), b()],
      ['z ist der Schenkel am Blech entlang. a ist die Höhe von der Ecke senkrecht auf die lange Seite. Im gleichen Dreieck ist a immer kürzer als z.', hebe(b(), `z = ${p.z}`, 'a = ?')],
      [`a) Beim rechtwinkligen, gleichschenkligen Dreieck gilt: ${eq(`${l('a')} = ${p.z} : √2 ≈ ${l(`${g2(a)} mm`)}`)}.`, res(b({ a: `a ≈ ${g2(a)}` }), `a = ${p.z} : √2 ≈ ${g2(a)} mm`)],
      [`b) Die bestellte Naht ist das halbe Quadrat mit der Seite z: ${eq(`A = ${p.z}² : 2 = ${g1(Az)} mm²`)}.`, res(halb(`z = ${p.z}`), `A = ${p.z}² : 2 = ${g1(Az)} mm²`)],
      [`c) Jetzt ist die Höhe a = ${p.z} mm. Die lange Seite ist doppelt so lang wie die Höhe: ${eq(`A = ${2 * p.z} · ${p.z} : 2 = ${Aa} mm²`)}. Das ist doppelt so viel wie bestellt.`, res(H.dreieckA(`a = ${p.z}`, `2 · a = ${2 * p.z}`), `A = ${2 * p.z} · ${p.z} : 2 = ${Aa} mm²`)],
      [`d) Zu viel sind ${eq(`${Aa} − ${g1(Az)} = ${g1(dA)} mm²`)}. Auf ${p.L} m gibt das ${eq(`${g1(dA)} · ${fmt(p.L * 1000)} : 1000 = ${g1(V)} cm³`)}. Mal die Dichte: ${eq(`${g1(V)} · 7,85 ≈ ${g0(G)} g`)}.`, H.zettel([`zu viel: ${Aa} − ${g1(Az)} = ${g1(dA)} mm²`, `V = ${g1(dA)} · ${fmt(p.L * 1000)} : 1000 = ${g1(V)} cm³`, `m = ${g1(V)} · 7,85 ≈ ${g0(G)} g`], 2)],
      ['e) Mehr Schweissgut braucht mehr Energie. Beim Abkühlen schrumpft die grosse Naht stärker und zieht das Blech schief. Die Folge ist <b>mehr Wärme und mehr Verzug</b>. Dicker ist also nicht besser.', verzug],
      [`Kontrolle: Zu a = ${p.z} mm gehört ${eq(`z = ${p.z} · √2 ≈ ${g2(p.z * Math.SQRT2)} mm`)}. Nimm z² : 2 = ${eq(`${g2(p.z * Math.SQRT2)}² : 2 ≈ ${Aa} mm²`)}. Das ist gleich viel wie in c).`, hebe(b({ a: `a ≈ ${g2(a)}`, z2: `z ≈ ${g2(p.z * Math.SQRT2)}` }), `z ≈ ${g2(p.z * Math.SQRT2)}`)],
    ]);
  },

  fg57: (p: { a: number; n: number; L: number }) => {
    const z = MAG[p.a], Lg = (p.n * p.L) / 1000, G = z.g * Lg, th = z.t * Lg, V = th * z.q, i = Math.max(3, Math.min(p.a - 1, 6)), T = [i, i + 1, i + 2], r = T.indexOf(p.a);
    const tab = (sp?: number[]): Bild => H.tab([6, 130, 300, 470, 634], ['a in mm', 'Zusatz g/m', 'Zeit min/m', 'Gas l/min'], T.map((q) => [String(q), String(MAG[q].g), g1(MAG[q].t), String(MAG[q].q)]), sp ? [] : [r], sp ? sp.map((c): [number, number] => [r, c]) : []);
    return E([
      [gegGes(`${p.n} Kehlnähte, je ${l(`${p.L} mm`)}, ${l(`a = ${p.a} mm`)}, MAG, Position PB, 75 Franken pro Stunde`, 'Zusatz und Zeit pro Meter, Zusatz, Zeit und Schutzgas für alle Nähte'), () => B.nahtQuer({ art: 'kehl', a: p.a, lab: { a: `a = ${p.a}` } })],
      [`a) Suche im Tabellenbuch den Block MAG, unlegierte Stähle, Kehlnaht. Nimm die Zeile a = ${p.a} mm. Dort steht der Schweisszusatz: <b>${z.g} g/m</b>.`, tab([0, 1])],
      [`b) Bleib in der gleichen Zeile. Die Hauptnutzungszeit ist <b>${g1(z.t)} min/m</b>. Merk dir gleich das Schutzgas: ${z.q} l/min.`, tab([2, 3])],
      [`c) Die Richtwerte gelten pro Meter. Rechne darum zuerst alle Nähte in m: ${eq(`${l('L')} = ${p.n} · ${fmt(p.L / 1000)} = ${l(`${g2(Lg)} m`)}`)}.`, res(reihe(p.n, p.L), `L = ${p.n} · ${fmt(p.L / 1000)} = ${g2(Lg)} m`)],
      [`c) Zusatz mal Länge: ${eq(`m = ${z.g} · ${g2(Lg)} = ${g1(G)} g`)}.`, res(tab([1]), `m = ${z.g} · ${g2(Lg)} = ${g1(G)} g`)],
      [`d) Zeit mal Länge: ${eq(`t = ${g1(z.t)} · ${g2(Lg)} = ${g2(th)} min`)}. So lange brennt der Lichtbogen.`, res(tab([2]), `t = ${g1(z.t)} · ${g2(Lg)} = ${g2(th)} min`)],
      [`e) Das Gas zählt pro <b>Minute</b>, nicht pro Meter: ${eq(`V = ${z.q} · ${g2(th)} ≈ ${g1(V)} l`)}. Den Stundenlohn brauchst du nicht.`, H.zettel([`m = ${z.g} g/m · ${g2(Lg)} m = ${g1(G)} g`, `t = ${g1(z.t)} min/m · ${g2(Lg)} m = ${g2(th)} min`, `V = ${z.q} l/min · ${g2(th)} min ≈ ${g1(V)} l`], 2)],
      [`Kontrolle über die Einheiten: g/m · m = g, min/m · m = min, l/min · min = l. Alles kürzt sich richtig. Warnung: Nur mit Schweisserschutzschild und Absaugung schweissen.`, H.zettel(['g/m · m = g', 'min/m · m = min', 'l/min · min = l'], -1, [0, 1, 2])],
    ]);
  },

  fg58: (p: { i: number; k: number }) => {
    const q = VERSUCH[p.i], F0 = q.F.map((x) => x * 1000), t1 = F0[0] / (q.b * 10), t4 = F0[3] / (q.b * 40), Fz = +(p.k * q.F[1]).toFixed(4), bn = p.k * q.b, t2 = F0[1] / (q.b * 20);
    const tab = (sp?: number): Bild => H.tab([6, 210, 316, 422, 528, 634], ['Länge in mm', '10', '20', '30', '40'], [['F in kN', ...q.F.map(g1)]], [], sp ? [[0, sp]] : []);
    const blech = (lu: string): Bild => () => B.ueberlapp({ art: 'kleben', F: 'F', l: lu, b: `b = ${q.b}` });
    return E([
      [gegGes(`${l(`b = ${q.b} mm`)}, Bruchkraft bei vier Überlappungen, nötig ${f(`${g2(Fz)} kN`)} bei ${l('l_ü = 20 mm')}`, 'τ bei 10 mm und bei 40 mm, Vergleich, neue Breite'), tab()],
      ['Die Kraft verteilt sich auf die gelbe Klebfläche. Von der Seite siehst du nur l_ü. Die Breite b geht in die Tiefe. Die Fläche ist also b · l_ü.', blech('l_ü')],
      [`a) Spalte 10 mm: ${f(`${g1(q.F[0])} kN`)} sind ${g0(F0[0])} N. ${eq(`τ = ${g0(F0[0])} : (${q.b} · 10) = ${g2(t1)} N/mm²`)}.`, res(tab(1), `τ = ${g0(F0[0])} : (${q.b} · 10) = ${g2(t1)} N/mm²`)],
      [`b) Spalte 40 mm: Hier ist auch die Fläche grösser. ${eq(`τ = ${g0(F0[3])} : (${q.b} · 40) ≈ ${g2(t4)} N/mm²`)}.`, res(tab(4), `τ = ${g0(F0[3])} : (${q.b} · 40) ≈ ${g2(t4)} N/mm²`)],
      [`c) Vergleiche: ${g2(t1)} N/mm² gegen ${g2(t4)} N/mm². Eine lange Überlappung <b>trägt pro mm² schlechter</b>. Gleich gut wäre sie nur bei gleicher Spannung.`, balken('Spannung beim Bruch', [['Länge 10 mm', t1, `${g2(t1)} N/mm²`], ['Länge 40 mm', t4, `${g2(t4)} N/mm²`]])],
      ['c) Der Grund: Die Enden der Klebfläche tragen am meisten. Die Mitte hilft nur wenig mit. Mehr Länge gibt vor allem mehr Mitte.', H.spannungLaengs],
      [`d) Breiter kleben hilft voll. Bei 20 mm hält ${q.b} mm Breite ${f(`${g1(q.F[1])} kN`)}. Rechne im Verhältnis: ${eq(`${l('b')} = ${q.b} · ${g2(Fz)} : ${g1(q.F[1])} = ${l(`${g1(bn)} mm`)}`)}.`, res(H.bruchlast('b'), `b = ${q.b} · ${g2(Fz)} : ${g1(q.F[1])} = ${g1(bn)} mm`)],
      [`Kontrolle: Die Spannung bei 20 mm muss gleich bleiben. Versuch: ${eq(`${g0(F0[1])} : (${q.b} · 20) ≈ ${g1(t2)} N/mm²`)}. Neu: ${eq(`${g0(Fz * 1000)} : (${g1(bn)} · 20) ≈ ${g1(t2)} N/mm²`)}. Das stimmt.`, balken('Spannung bei 20 mm', [[`Versuch, b = ${q.b} mm`, t2, `${g1(t2)} N/mm²`], [`neu, b = ${g1(bn)} mm`, t2, `${g1(t2)} N/mm²`]])],
    ]);
  },

  fg59: (p: { d: number; lk: number; p: number }) => {
    const pn = p.p / 10, F = (pn * Math.PI * p.d * p.d) / 4, A1 = Math.PI * p.d * p.lk, t = F / A1, v = 10 / (Math.round(t * 100) / 100), grenz = 10 * A1;
    const b = (F0 = 'F', u = ''): Bild => () => A.kappe({ d: `⌀${p.d}`, l: `${p.lk}`, F: F0, p: `p = ${p.p} bar`, unten: u });
    const tab = (z?: [number, number][]): Bild => H.klebTab(['Methylmethacrylat', 'Epoxidharz', 'Phenolharz'], z ? [] : [1], z);
    return E([
      [gegGes(`${l(`⌀${p.d} mm`)}, Klebung ${l(`${p.lk} mm`)} lang, p = ${p.p} bar, Epoxidharz`, `${f('F')}, Klebfläche, τ, τ_B, Sicherheit ν`), b()],
      ['Hier gibt es zwei verschiedene Flächen. Das Öl drückt auf den Boden der Kappe, das ist ein Kreis. Der Klebstoff sitzt ringsum, das ist ein Mantel.', H.ring(b(), 370, 84, 104, 18)],
      [`a) Zuerst umrechnen: ${eq(`${p.p} bar = ${fmt(pn)} N/mm²`)}. Dann mal die Kreisfläche: ${eq(`${f('F')} = ${fmt(pn)} · π · ${p.d}² : 4 ≈ ${f(`${g0(F)} N`)}`)}.`, res(b(), `F = ${fmt(pn)} · π · ${p.d}² : 4 ≈ ${g0(F)} N`)],
      [`b) Roll die gelbe Schicht in Gedanken ab. Es gibt ein Rechteck, Umfang mal Länge: ${eq(`A = π · ${p.d} · ${p.lk} ≈ ${g0(A1)} mm²`)}.`, res(mantel(`π · ${p.d}`, `${p.lk}`, 'Klebfläche'), `A = π · ${p.d} · ${p.lk} ≈ ${g0(A1)} mm²`)],
      [`c) Die Kraft verteilt sich auf die Klebfläche: ${eq(`τ = ${g0(F)} : ${g0(A1)} ≈ ${g2(t)} N/mm²`)}.`, res(mantel(`π · ${p.d}`, `${p.lk}`, `${g0(F)} N auf ${g0(A1)} mm²`), `τ = ${g0(F)} : ${g0(A1)} ≈ ${g2(t)} N/mm²`)],
      ['d) Such im Tabellenbuch die Zeile Epoxidharz, Spalte τ_B. Dort steht 10…35. Nimm den kleinsten Wert: <b>10 N/mm²</b>. So bist du auf der sicheren Seite.', tab([[1, 0], [1, 3]])],
      [`e) Teile, was der Klebstoff aushält, durch das, was da ist: ${eq(`ν = 10 : ${g2(t)} ≈ ${g2(v)}`)}.`, res(balken('Scherspannung', [['vorhanden', t, `${g2(t)} N/mm²`], ['τ_B', 10, '10 N/mm²', '#cfe6d6']]), `ν = 10 : ${g2(t)} ≈ ${g2(v)}`)],
      [`Kontrolle mit Kräften: Die Klebung hält bis ${eq(`10 · ${g0(A1)} = ${g0(10 * Math.round(A1))} N`)}. Das Öl drückt mit ${g0(F)} N. ${eq(`${g0(10 * Math.round(A1))} : ${g0(F)} ≈ ${g1(grenz / F)}`)}, wie in e). Warnung: Druckteile nie ohne Druckprüfung benutzen.`, balken('Kräfte', [['Öl', F, `${g0(F)} N`, '#f7d3e1'], ['Klebung hält', grenz, `${g0(10 * Math.round(A1))} N`, '#cfe6d6']])],
    ]);
  },
};
