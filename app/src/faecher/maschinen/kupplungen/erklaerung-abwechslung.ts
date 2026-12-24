// Bild-Erklärung «Abwechslung» (ku47–ku50): Wellenlage messen, Kupplung aus dem Katalog, Fliehkraft-Kennlinie, Brechbolzen.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt, parseZahl } from '../../../core/zahl';
import { tafel } from '../getriebearten/erklaerung-bilder';
import { balken } from '../uebersetzung/erklaerung-bilder';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { merk, ring } from './erklaerung-bilder';

const PI = Math.PI, res = { resultat: true }, GELB = '#ffe27a', M20 = { 'font-size': 20, 'text-anchor': 'middle' };
const rpm = (n: number, d?: number) => `${fmt(n, d)} /min`;
const ge = (x: number, d?: number) => (Math.abs(x - parseZahl(fmt(x, d))) < 1e-9 ? '=' : '≈');
/** Richtige Antwort der k-ten Frage im Wortlaut. */
const R = (id: string, p: unknown, k: number) => { const a = ABWECHSLUNG.find((t) => t.id === id)!.asks(p)[k] as ChoiceAsk; return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`; };

// ---------- ku47 ----------
/** Eine Welle von vorne über der Platte: Oberkante, halber Durchmesser und Achshöhe. */
const stirn = (name: string, d: number, o: { ok: string; r: string; h?: string }): Bild => () => {
  const s = blatt(320, `${name}: Welle von vorne über der Platte`), x = 330, y0 = 276, r = 34 + d * 0.8, y = 44 + r;
  s.append(el('rect', { x: 60, y: y0, width: 520, height: 24, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: x, cy: y, r, fill: name === 'Motorwelle' ? '#bcd7f2' : '#cfe6c9', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, x - r - 14, y, x + r + 14, y); mittellinie(s, x, y - r - 14, x, y + r + 14);
  line(s, x, y, x, y - r, { stroke: '#e0a800', 'stroke-width': 6 });
  txt(s, x + 12, y - r / 2 + 6, o.r, { 'font-size': 20, fill: C.L, 'font-weight': 700, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 });
  massV(s, y - r, y0, 120, o.ok, x);
  if (o.h) massV(s, y, y0, 540, o.h, x + 6);
  txt(s, 330, 28, name, { ...M20, 'font-weight': 600 });
  return gross(s, 20);
};
/** Motor und Pumpe auf der Platte. blech: unter welcher Maschine ein Blech liegt. */
const maschinen = (tief: 1 | 2, blech: 0 | 1 | 2, t?: string): Bild => () => {
  const s = blatt(300, 'Motor und Pumpe auf der Grundplatte'), y0 = 250, v = 18;
  s.append(el('rect', { x: 30, y: y0, width: 580, height: 24, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  ([1, 2] as const).forEach((i) => {
    const hoch = tief !== i ? v : 0, b = blech === i ? v : 0, y = 140 - hoch - b, x = i === 1 ? 60 : 390, w = 190, f = i === 1 ? '#bcd7f2' : '#cfe6c9';
    s.append(el('rect', { x: i === 1 ? x + w : x - 62, y: y - 14, width: 62, height: 28, fill: f, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('path', { d: `M${x},${y - 60} h${w} v${120} h-20 V${y0 - b} h-${w - 40} V${y + 60} h-20z`, fill: f, stroke: C.INK, 'stroke-width': 2 }));
    if (b) s.append(el('rect', { x: x + 8, y: y0 - b, width: w - 16, height: b, fill: '#ffd21f', stroke: C.INK, 'stroke-width': 1.8 }));
    mittellinie(s, i === 1 ? x - 14 : x - 82, y, i === 1 ? x + w + 82 : x + w + 14, y);
    txt(s, x + w / 2, y - 22, i === 1 ? 'Motor' : 'Pumpe', { ...M20, 'font-weight': 600 });
  });
  if (t) txt(s, 320, 238, t, { ...M20, fill: C.L, 'font-weight': 700 });
  return s;
};

// ---------- ku48: gleicher Katalog wie in abwechslung.ts (Index 0 passt) ----------
type Kat = [string, number, number, number, string];
const KAT: { P: number; n: number; K: number; v: number; k: Kat[] }[] = [
  { P: 5.5, n: 1450, K: 1.8, v: 0.3, k: [['elastisch', 80, 5000, 0.5, 'ja'], ['elastisch', 50, 6000, 0.5, 'ja'], ['drehstarr', 120, 6000, 0.6, 'nein'], ['elastisch', 120, 4500, 0.2, 'ja']] },
  { P: 11, n: 960, K: 1.6, v: 0.4, k: [['elastisch', 200, 4000, 0.6, 'ja'], ['elastisch', 150, 4500, 0.5, 'ja'], ['drehstarr', 250, 5000, 0.5, 'nein'], ['elastisch', 250, 3500, 0.3, 'ja']] },
];

// ---------- ku49 ----------
const FK = [{ n0: 1000, k: 5, ML: 15, nB: 3000, nL: 2000 }, { n0: 1500, k: 5, ML: 20, nB: 3500, nL: 2500 }, { n0: 1000, k: 8, ML: 24, nB: 3000, nL: 2000 }];
const X = (n: number) => 96 + (n / 4000) * 494, Y = (M: number) => 338 - (M / 80) * 280;

// ---------- ku50 ----------
const RM: Record<string, [number, number]> = { '11SMn30': [380, 570], '10S20': [360, 530], '15SMn13': [430, 600], '44SMn28': [630, 820] };
/** Kupplungsscheibe von vorne: ein Bolzen im Abstand r, dazu Kraft und Drehmoment. */
const scheibe = (o: { r: string; F?: string; M?: string }): Bild => () => {
  const s = blatt(300, 'Kupplungsscheibe von vorne mit einem Bolzen'), x = 250, y = 158, r = 88;
  s.append(el('circle', { cx: x, cy: y, r: 126, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 30, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: x, cy: y - r, r: 13, fill: '#f2b8cd', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, x - 138, y, x + 138, y); mittellinie(s, x, y - 138, x, y + 138);
  massV(s, y - r, y, 80, o.r, x);
  if (o.F) kraft(s, x + 14, y - r, x + 190, y - r, o.F, x + 202, y - r + 7, { 'font-size': 20 });
  if (o.M) { s.append(el('path', { d: `M${x - 48},${y - 28} A56,56 0 0 1 ${x + 48},${y - 28}`, fill: 'none', stroke: C.M, 'stroke-width': 3.4, 'marker-end': ref(s, 'M') })); txt(s, 398, y + 60, o.M, { 'font-size': 20, fill: C.M, 'font-weight': 600 }); }
  return gross(s, 20);
};
/** Kerbquerschnitt: Diese Fläche wird abgeschert. */
const kerbe = (o: { S?: string; d?: string }): Bild => () => {
  const s = blatt(240, 'Bolzen mit Kerbe, daneben der Querschnitt an der Kerbe'), y = 104;
  s.append(el('path', { d: `M40,${y - 46} H160 L172,${y - 22} L184,${y - 46} H304 V${y + 46} H184 L172,${y + 22} L160,${y + 46} H40z`, fill: '#f2b8cd', stroke: C.INK, 'stroke-width': 2 }));
  for (const x of [160, 184]) line(s, x, y - 46, x, y + 46, { stroke: C.INK, 'stroke-width': 1.8 });
  mittellinie(s, 26, y, 318, y);
  line(s, 172, y - 70, 172, y + 70, { stroke: C.F, 'stroke-width': 3, 'stroke-dasharray': '9 5' });
  s.append(el('circle', { cx: 470, cy: y, r: 60, fill: GELB, stroke: C.INK, 'stroke-width': 2 })); mittellinie(s, 396, y, 544, y); mittellinie(s, 470, y - 74, 470, y + 74);
  if (o.S) txt(s, 470, y - 14, o.S, { ...M20, 'font-weight': 700, 'paint-order': 'stroke', stroke: GELB, 'stroke-width': 6 });
  massH(s, 410, 530, y + 104, o.d ?? 'd', y);
  txt(s, 172, y + 100, 'Bruchstelle', { ...M20, fill: C.F, 'font-weight': 600 });
  return gross(s, 20);
};

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  ku47: (p: { d1: number; d2: number; h: number; v: number; tief: 1 | 2 }) => {
    const h1 = p.tief === 1 ? p.h : p.h + p.v, h2 = p.tief === 2 ? p.h : p.h + p.v, k1 = h1 + p.d1 / 2, k2 = h2 + p.d2 / 2, z = (x: number) => `${fmt(x, 1)}`, T = p.tief === 1 ? 'Der Motor' : 'Die Pumpe';
    const AH = (o: Partial<{ h1: string; h2: string; v: string }> = {}): Bild => () => A.achshoehen(p, { h1: z(h1), h2: z(h2), v: '', ...o });
    return E([
      [gegGes(`Oberkante Motorwelle ${l(`${z(k1)} mm`)}, Durchmesser ${l(`${p.d1} mm`)}. Oberkante Pumpenwelle ${l(`${z(k2)} mm`)}, Durchmesser ${l(`${p.d2} mm`)}`, 'a), b) Achshöhen, c) Versatz, d) Art des Versatzes, e) was du zuerst machst'), tafel([['Welle', 'Oberkante', 'Durchmesser'], ['Motor', `${z(k1)} mm`, `${p.d1} mm`], ['Pumpe', `${z(k2)} mm`, `${p.d2} mm`]], [150, 190, 190])],
      ['Skizziere eine Welle von vorne. Der Höhenreisser misst bis zur Oberkante. Die Achse liegt in der Mitte der Welle, also um den halben Durchmesser tiefer.', stirn('Motorwelle', p.d1, { ok: 'Oberkante', r: 'd : 2' })],
      [`a) ${eq(`h = ${z(k1)} mm − ${p.d1} mm : 2 = ${l(`${z(h1)} mm`)}`)}.`, mitZeilen(stirn('Motorwelle', p.d1, { ok: z(k1), r: fmt(p.d1 / 2), h: z(h1) }), [`h_1 = ${z(k1)} − ${fmt(p.d1 / 2)} = ${z(h1)} mm`], res)],
      [`b) Gleich bei der Pumpe: ${eq(`h = ${z(k2)} mm − ${p.d2} mm : 2 = ${l(`${z(h2)} mm`)}`)}.`, mitZeilen(stirn('Pumpenwelle', p.d2, { ok: z(k2), r: fmt(p.d2 / 2), h: z(h2) }), [`h_2 = ${z(k2)} − ${fmt(p.d2 / 2)} = ${z(h2)} mm`], res)],
      [`c) Vergleiche die Achsen, nicht die Oberkanten: ${eq(`${z(Math.max(h1, h2))} mm − ${z(p.h)} mm = ${l(`${z(p.v)} mm`)}`)}. ${T} steht tiefer.`, mitZeilen(AH({ v: `${z(p.v)} mm` }), [`${z(Math.max(h1, h2))} − ${z(p.h)} = ${z(p.v)} mm`], res)],
      [`d) Jede Welle ist vorne und hinten gleich hoch, also nicht schräg. Beide Achsen sind parallel verschoben: ${R('ku47', p, 3)}. Axial wäre längs der Achse. Die 4 mm Luft sind gewollt.`, ring(AH({ v: `${z(p.v)} mm` }), [320, 134, 26, 40])],
      [`e) Eine starre Kupplung verträgt keinen Versatz. Hebe die tiefere Seite an: ${R('ku47', p, 4)}, ${z(p.v)} mm dick. Mit Gewalt zusammenziehen biegt die Wellen.`, maschinen(p.tief, p.tief, `Blech ${z(p.v)} mm`)],
      [`Kontrolle: Miss nach dem Unterlegen nochmals. Oberkante ${p.tief === 1 ? 'Motorwelle' : 'Pumpenwelle'}: ${eq(`${z(p.tief === 1 ? k1 : k2)} mm + ${z(p.v)} mm = ${z((p.tief === 1 ? k1 : k2) + p.v)} mm`)}. Minus halber Durchmesser sind das ${z(p.h + p.v)} mm, gleich wie die andere Achse.`, maschinen(p.tief, p.tief, `beide ${z(p.h + p.v)}`)],
    ], { falle: 'Die Oberkanten vergleichen. Das stimmt nur bei gleich dicken Wellen.' });
  },

  ku48: (p: { i: number; r: number[] }) => {
    const q = KAT[p.i], M = (q.P * 60000) / (2 * PI * q.n), MK = M * q.K, c = q.k[0], Mz = c[1] / q.K, P = (Mz * 2 * PI * q.n) / 60000, K = (j: number) => p.r.indexOf(j) + 1, W = `${fmt(q.P * 1000)}`;
    const kat = (weg: number[], g: number[] = []): Bild => tafel([['Typ', 'Bauart', 'M in Nm', 'radial in mm', 'Urteil'], ...p.r.map((j, k) => [`K${k + 1}`, q.k[j][0], fmt(q.k[j][1]), fmt(q.k[j][3]), weg.includes(j) ? 'fällt weg' : weg.includes(9) ? 'passt' : ''])], [70, 130, 120, 150, 130], g);
    return E([
      [gegGes(`${v(`P = ${fmt(q.P)} kW`)}, ${v(`n = ${rpm(q.n)}`)}, ${eq(`K = ${fmt(q.K)}`)}, Versatz ${l(`${fmt(q.v)} mm`)}, Stösse dämpfen, vier Typen`, 'a) M des Motors, b) nötiges Moment M_K, c) passender Typ, d) höchste Motorleistung für diesen Typ'), kat([])],
      ['Eine Kolbenpumpe braucht bei jedem Hub kurz viel mehr Moment als im Durchschnitt. Die Kupplung muss diese Spitzen aushalten. Dafür steht der Betriebsfaktor K.', balken('Drehmoment', [['Durchschnitt', 1, 'M', C.M], ['Spitze', q.K, 'K · M', C.F]], 1)],
      [`a) P in W und n in 1/s: ${eq(`M = ${W} W : (2 · π · ${q.n} : 60 s) ≈ ${m(`${fmt(M)} Nm`)}`)}.`, mitZeilen(balken('Drehmoment', [['Durchschnitt', 1, `${fmt(M)} Nm`, C.M], ['Spitze', q.K, '?', C.F]], 0), [`M = ${W} : (2 · π · ${q.n} : 60) ≈ ${fmt(M)} Nm`], res)],
      [`b) ${eq(`M_K = ${fmt(q.K)} · ${fmt(M)} Nm ≈ ${m(`${fmt(MK)} Nm`)}`)}. So viel muss im Katalog mindestens stehen.`, mitZeilen(balken('Drehmoment', [['Durchschnitt', 1, `${fmt(M)} Nm`, C.M], ['Spitze', q.K, `${fmt(MK)} Nm`, C.F]], 1), [`M_K = ${fmt(q.K)} · ${fmt(M)} ≈ ${fmt(MK)} Nm`], res)],
      [`c) Prüfe eine Bedingung nach der anderen. Moment: Typ K${K(1)} erträgt nur ${fmt(q.k[1][1])} Nm. Für den Motor allein würde das reichen, für die Stösse nicht.`, kat([1], [K(1)])],
      [`Stösse dämpfen: Dafür braucht es ein elastisches Teil, zum Beispiel aus Gummi. Typ K${K(2)} ist drehstarr und gibt jeden Stoss weiter. Er fällt weg, obwohl sein Moment gross genug wäre.`, merk('wulst')],
      [`Versatz: Typ K${K(3)} erträgt ${fmt(q.k[3][3])} mm, vorhanden sind ${fmt(q.v)} mm. Übrig bleibt ${R('ku48', p, 2)}. Seine Höchstdrehzahl liegt weit über ${rpm(q.n)}.`, kat([1, 2, 3, 9], [K(0)])],
      [`d) Jetzt rückwärts. Der Typ erträgt ${fmt(c[1])} Nm, die Stösse sind darin schon enthalten. Für den Motor bleiben ${eq(`M = ${fmt(c[1])} Nm : ${fmt(q.K)} ${ge(Mz)} ${m(`${fmt(Mz)} Nm`)}`)}.`, mitZeilen(balken('Drehmoment', [['für den Motor', 1, `${fmt(Mz)} Nm`, C.M], ['Kupplung erträgt', q.K, `${fmt(c[1])} Nm`, C.F]], 0), [`M = ${fmt(c[1])} : ${fmt(q.K)} ${ge(Mz)} ${fmt(Mz)} Nm`])],
      [`${eq(`P = ${fmt(Mz)} Nm · 2 · π · ${q.n} : 60 s ≈ ${v(`${fmt(P, 2)} kW`)}`)}.`, mitZeilen(balken('Motorleistung', [['heute', q.P, `${fmt(q.P)} kW`, C.L], ['höchstens', P, `${fmt(P, 2)} kW`, C.V]], 1), [`P = ${fmt(Mz)} · 2 · π · ${q.n} : 60 ≈ ${fmt(P, 2)} kW`], res)],
      [`Kontrolle: Bei gleicher Drehzahl wächst P wie M. ${eq(`${fmt(c[1])} : ${fmt(MK)} ≈ ${fmt(c[1] / MK, 2)}`)} und ${eq(`${fmt(P, 2)} : ${fmt(q.P)} ≈ ${fmt(P / q.P, 2)}`)}. Beide Male gleich viel Reserve.`, balken('Verhältnis höchstens : heute', [['Moment', c[1] / MK, fmt(c[1] / MK, 2), C.M], ['Leistung', P / q.P, fmt(P / q.P, 2), C.V]])],
    ]);
  },

  ku49: (p: { i: number }) => {
    const q = FK[p.i], M = q.k * ((q.nB / 1000) ** 2 - (q.n0 / 1000) ** 2), S = M / q.ML, D: Bild = () => A.fliehKennlinie(q), L: Bild = () => A.fliehKennlinie(q, true), n2 = q.n0 + 500, gz = Math.floor(S);
    return E([
      [gegGes('das Diagramm: grün das übertragbare Moment der Kupplung, gestrichelt das Moment der Last', `a) n, wenn die Beläge anliegen, b) n, wenn die Last sich bewegt, c) M_K bei ${v(rpm(q.nB))}, d) Verhältnis zum Lastmoment, e) stärkere Zugfedern`), D],
      ['So arbeitet die Kupplung: Die Federn halten die Gewichte innen. Dreht der Motor schneller, zieht die Fliehkraft sie nach aussen. Erst wenn die Beläge anliegen, gibt es Reibung und Moment.', merk('flieh')],
      [`a) Unterhalb überträgt die Kupplung nichts. Such, wo die grüne Linie die Achse verlässt: ${v(`n = ${rpm(q.n0)}`)}.`, ring(L, [X(q.n0), 338, 15, 15])],
      [`b) Die Last wartet, bis die Kupplung genug Moment hat. Das ist beim Schnittpunkt mit der gestrichelten Linie. Senkrecht nach unten: ${v(`n = ${rpm(q.nL)}`)}.`, ring(L, [X(q.nL), Y(q.ML), 15, 15], [X(q.nL), 338, 12, 12])],
      [`c) Geh bei ${rpm(q.nB)} senkrecht hoch bis zur grünen Linie. Dann waagrecht nach links: ${m(`M_K = ${fmt(M)} Nm`)}.`, ring(L, [X(q.nB), Y(M), 15, 15], [96, Y(M), 12, 12])],
      [`d) Vergleiche mit der Last: ${eq(`S = ${fmt(M)} Nm : ${q.ML} Nm ${ge(S, 2)} ${fmt(S, 2)}`)}.`, mitZeilen(dazu(L, (s) => { line(s, X(q.nB) + 18, 338, X(q.nB) + 18, Y(M), { stroke: C.M, 'stroke-width': 6 }); line(s, X(q.nB) + 30, 338, X(q.nB) + 30, Y(q.ML), { stroke: C.INK, 'stroke-width': 6 }); }), [`S = ${fmt(M)} : ${q.ML} ${ge(S, 2)} ${fmt(S, 2)}`], res)],
      [`e) Stärkere Federn halten die Gewichte länger innen. Es braucht mehr Drehzahl, bis die Beläge anliegen. Die grüne Linie ${R('ku49', p, 4)}. Weiter links wären schwächere Federn.`, dazu(D, (s) => {
        const pt: string[] = []; for (let n = n2; n <= 3700; n += 50) { const y = q.k * ((n / 1000) ** 2 - (n2 / 1000) ** 2); if (y <= 78) pt.push(`${X(n).toFixed(1)},${Y(y).toFixed(1)}`); }
        s.append(el('polyline', { points: pt.join(' '), fill: 'none', stroke: '#e0a800', 'stroke-width': 4, 'stroke-dasharray': '10 6' }));
        line(s, X(q.n0) + 4, 326, X(n2) - 4, 326, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
      })],
      [`Kontrolle zu d) von Auge: Das Lastmoment hat ${gz}-mal Platz unter dem Wert von c), denn ${eq(`${gz} · ${q.ML} = ${gz * q.ML} Nm`)}. ${gz + 1}-mal wären schon ${(gz + 1) * q.ML} Nm. Das Resultat muss also zwischen ${gz} und ${gz + 1} liegen.`, balken('Drehmoment in Nm', [[`${gz} · M_L`, gz * q.ML, String(gz * q.ML), C.GRAU], ['M_K', M, fmt(M), C.M], [`${gz + 1} · M_L`, (gz + 1) * q.ML, String((gz + 1) * q.ML), C.GRAU]], 1)],
    ], { falle: 'Bei a) den Schnittpunkt nehmen. Dort bewegt sich schon die Last, die Beläge liegen viel früher an.' });
  },

  ku50: (p: { w: string; M: number; r: number }) => {
    const Rm = RM[p.w], tau = 0.8 * Rm[1], F = (p.M * 1000) / p.r, S = F / tau, d = Math.sqrt((4 * S) / PI), R2 = RM['44SMn28'][1], M2 = (p.M * R2) / Rm[1], dr = Math.floor(d * 10 + 1e-9) / 10, Mk = ((PI * dr * dr) / 4) * tau * p.r / 1000;
    const tb = (...g: number[]) => tafel([['Stahl', 'R_m von', 'R_m bis'], [p.w, String(Rm[0]), String(Rm[1])]], [200, 170, 170], g);
    return E([
      [gegGes(`${m(`M = ${p.M} Nm`)}, ein Bolzen bei ${l(`r = ${p.r} mm`)}, Automatenstahl ${p.w}, warmgewalzt, unbehandelt`, 'a) R_m max, b) Scherfestigkeit τ_aB max, c) Kraft F, d) Durchmesser an der Kerbe, e) M mit 44SMn28'), scheibe({ r: `r = ${p.r}` })],
      ['Der Bolzen soll sicher brechen, bevor die Maschine kaputtgeht. Rechne darum mit dem stärksten Stahl, der geliefert werden kann. Bricht dieser rechtzeitig, bricht jeder schwächere auch.', () => B.kupplungsbild('brechbolzen')],
      [`a) Tabellenbuch S. 143, Automatenstähle, ${p.w}, Zustand +U: ${eq(`R_m = ${Rm[0]} … ${Rm[1]} N/mm²`)}. Der grösste Wert ist ${eq(`${Rm[1]} N/mm²`)}.`, tb(1)],
      [`b) Abscheren geht leichter als Zerreissen. Im Tabellenbuch S. 379 steht dafür der Faktor 0,8: ${eq(`τ_aB max = 0,8 · ${Rm[1]} ${ge(tau)} ${fmt(tau)} N/mm²`)}.`, balken('Festigkeit in N/mm²', [['Zug, R_m max', Rm[1], String(Rm[1]), C.L], ['Scheren, τ_aB max', tau, fmt(tau), C.F]], 1)],
      [`c) Die Kraft wirkt im Abstand r und schiebt den Bolzen quer: ${eq(`F = ${fmt(p.M * 1000)} Nmm : ${p.r} mm ${ge(F, 0)} ${f(`${fmt(F, 0)} N`)}`)}.`, mitZeilen(scheibe({ r: `r = ${p.r}`, F: 'F', M: `M = ${p.M} Nm` }), [`F = ${fmt(p.M * 1000)} : ${p.r} ${ge(F, 0)} ${fmt(F, 0)} N`], res)],
      [`d) Abgeschert wird nur eine Fläche, die dünnste Stelle an der Kerbe: ${eq(`S = ${fmt(F, 0)} N : ${fmt(tau)} N/mm² ≈ ${fmt(S, 2)} mm²`)}.`, mitZeilen(kerbe({ S: 'S' }), [`S = ${fmt(F, 0)} : ${fmt(tau)} ≈ ${fmt(S, 2)} mm²`])],
      [`Aus der Kreisfläche wird der Durchmesser: ${eq(`d = √(4 · ${fmt(S, 2)} mm² : π) ≈ ${l(`${fmt(d, 2)} mm`)}`)}. Dicker darf die Kerbe nicht sein, also beim Drehen abrunden.`, mitZeilen(kerbe({ d: `d ≈ ${fmt(d, 2)}` }), [`d = √(4 · ${fmt(S, 2)} : π) ≈ ${fmt(d, 2)} mm`], res)],
      [`e) Fläche und Radius bleiben. Nur R_m max ist anders: ${R2} statt ${Rm[1]} N/mm². Das Moment wächst im gleichen Verhältnis: ${eq(`M = ${p.M} Nm · ${R2} : ${Rm[1]} ≈ ${m(`${fmt(M2, 0)} Nm`)}`)}.`, balken('Bruchmoment in Nm', [[p.w, p.M, String(p.M), C.M], ['44SMn28', M2, fmt(M2, 0), C.F]], 1)],
      [`Kontrolle: Gedreht wird zum Beispiel ${fmt(dr, 1)} mm. Dann bricht der Bolzen spätestens bei ${eq(`π · ${fmt(dr, 1)}² : 4 · ${fmt(tau)} · ${p.r} ≈ ${fmt(Mk * 1000, 0)} Nmm ≈ ${fmt(Mk, 0)} Nm`)}. Das liegt nicht über ${p.M} Nm.`, () => B.gebrochen()],
    ], { alltag: 'Warnung: Ein stärkerer Ersatzbolzen schützt die Maschine nicht mehr. Bau nur den vorgeschriebenen Bolzen ein.' });
  },
};
