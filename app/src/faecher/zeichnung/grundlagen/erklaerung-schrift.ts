// Bild-Erklärung Karte «Normschrift»: zg34–zg40.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, ref, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, tausche, type Bild } from '../../../core/schritte';
import { l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { schriftRaster } from './bilder';
import { GRIECHISCH, SCHRIFT_B, SCHRIFT_TEILER, roemisch } from './daten';
import { TON, TONRAND, bild, kasten, massS, mitte, paar, tabelle, type S } from './erklaerung-bilder';

const mm = (x: number) => `${fmt(x, 2)} mm`;

/** Grosses H mit Höhe 140 und Strichbreite 140/teiler. */
const grossH = (s: S, x: number, y: number, teiler: number, o: { h?: string; d?: string } = {}) => {
  const H = 140, d = H / teiler, w = 84, P = { fill: C.INK };
  s.append(el('rect', { x, y, width: d, height: H, ...P }), el('rect', { x: x + w - d, y, width: d, height: H, ...P }), el('rect', { x, y: y + H / 2 - d / 2, width: w, height: d, ...P }));
  if (o.h) massS(s, y, y + H, x - 34, o.h, x);
  if (o.d) { const a = x + w - d, b = x + w, q = y - 16; line(s, a, y - 2, a, q - 6); line(s, b, y - 2, b, q - 6); line(s, a - 26, q, a, q, { 'marker-end': ref(s, 'D') }); line(s, b + 26, q, b, q, { 'marker-end': ref(s, 'D') }); line(s, a, q, b, q); txt(s, b + 32, q + 6, o.d, { 'font-size': 20, fill: C.L }); }
};
const einH = (f: 'A' | 'B', h: string, d: string, gelb = false): Bild => bild(210, `Schriftform ${f}: Höhe und Linienbreite`, (s) => {
  if (gelb) s.append(el('rect', { x: 8, y: 8, width: 624, height: 194, rx: 8, fill: '#fffbea' }));
  grossH(s, 190, 48, SCHRIFT_TEILER[f], { h, d }); mitte(s, 490, 116, `Form ${f}`, { 'font-size': 26, 'font-weight': 700 }); mitte(s, 490, 148, `d = h/${SCHRIFT_TEILER[f]}`, { 'font-size': 22 });
});
const zweiH = (gut: boolean): Bild => paar({ t: 'Form B: h/10', ...(gut ? { gut: true } : {}), z: (s) => grossH(s, 104, 30, 10, { d: 'd', h: 'h' }) }, { t: 'Form A: h/14', z: (s) => grossH(s, 104, 30, 14, { d: 'd', h: 'h' }) }, 182);

/** Schrift schrumpft pro Formatsprung. hs = Höhen in mm, 1 mm = 16 Einheiten. */
const schrumpf = (fs: string[], hs: number[], z: string[], an = -1): Bild => bild(220, 'Schrift nach dem Verkleinern', (s) => hs.forEach((h, i) => {
  const x = 12 + i * (620 / hs.length), w = 620 / hs.length - 8, H = h * 16; kasten(s, x, 10, w, 200, i === an ? TON : '#fff', { rx: 8, 'stroke-width': i === an ? 2 : 1.2, stroke: i === an ? TONRAND : C.GRAU });
  mitte(s, x + w / 2, 38, fs[i], { 'font-size': 20, 'font-weight': 700 }); const b = H * 0.6, d = H / 10, X = x + w / 2 - b / 2, Y = 172 - H;
  for (const [a, c, e, f] of [[X, Y, d, H], [X + b - d, Y, d, H], [X, Y + H / 2 - d / 2, b, d]]) s.append(el('rect', { x: a, y: c, width: e, height: f, fill: C.INK }));
  mitte(s, x + w / 2, 200, z[i], { fill: C.L, 'font-weight': i === an ? 700 : 400 });
}));

const RZ = [['M', '1000'], ['D', '500'], ['C', '100'], ['L', '50'], ['X', '10'], ['V', '5'], ['I', '1']];
const zeichenTafel: Bild = bild(150, 'Römische Zeichen', (s) => RZ.forEach(([a, b], i) => { kasten(s, 12 + i * 88, 16, 82, 118, i % 2 ? '#eef4fa' : '#fff', { rx: 6, 'stroke-width': 1.4 }); mitte(s, 53 + i * 88, 76, a, { 'font-size': 40, 'font-weight': 700 }); mitte(s, 53 + i * 88, 116, b, { fill: C.L }); }));
/** Zahl in Tausender, Hunderter, Zehner, Einer zerlegt (Nullen fallen weg). */
const teile = (n: number) => String(n).split('').map((c, i, a) => Number(c) * 10 ** (a.length - 1 - i)).filter((x) => x > 0);
const zerlegt = (n: number, zahl: boolean, roem: boolean, summe = ''): Bild => bild(summe ? 178 : 132, 'Zahl zerlegt', (s) => {
  const T = teile(n), w = 616 / T.length; T.forEach((t, i) => { const x = 12 + i * w; kasten(s, x, 12, w - 8, 108, roem && zahl ? TON : '#fff', { rx: 6, 'stroke-width': 1.4 }); mitte(s, x + w / 2 - 4, 56, roem ? roemisch(t) : '?', { 'font-size': 28, 'font-weight': 700, ...(roem ? {} : { fill: C.L }) }); mitte(s, x + w / 2 - 4, 100, zahl ? String(t) : '?', { 'font-size': 22, fill: C.L }); });
  if (summe) mitte(s, 320, 160, summe, { 'font-size': 22, 'font-weight': 700 });
});
const abziehen: Bild = paar({ t: 'gross vor klein: +', z: (s) => { mitte(s, 152, 60, 'VI', { 'font-size': 44, 'font-weight': 700 }); mitte(s, 152, 104, '5 + 1 = 6', { fill: C.L, 'font-size': 22 }); } }, { t: 'klein vor gross: −', z: (s) => { mitte(s, 152, 60, 'IV', { 'font-size': 44, 'font-weight': 700 }); mitte(s, 152, 104, '5 − 1 = 4', { fill: C.L, 'font-size': 22 }); } }, 120);

/** Griechische Buchstaben: wofür in der Technik, wie sieht er aus, was ist der Doppelgänger. */
const GR: Record<string, { wo: string; form: string; nah: string; diff: string }> = {
  α: { wo: 'Winkel, zum Beispiel α = 30°', form: 'eine Schlaufe, rechts offen', nah: 'Lambda', diff: 'hat keine Schlaufe, nur zwei Beine' },
  β: { wo: 'der zweite Winkel nach α', form: 'wie ein B mit langem Strich nach unten', nah: 'Theta', diff: 'ist geschlossen und hat in der Mitte einen Querstrich' },
  γ: { wo: 'der dritte Winkel nach α und β', form: 'zwei Arme oben, unten ein Schwanz', nah: 'Ypsilon', diff: 'ist unten rund wie ein u' },
  δ: { wo: 'der vierte Winkel nach α, β, γ', form: 'unten rund, oben ein Bogen', nah: 'Sigma', diff: 'hat oben nur einen kurzen Strich nach rechts' },
  ε: { wo: 'die Dehnung in der Festigkeit', form: 'wie eine umgekehrte 3', nah: 'Zeta', diff: 'hat unten einen Haken' },
  η: { wo: 'der Wirkungsgrad', form: 'wie ein n mit langem rechtem Bein', nah: 'Nü', diff: 'ist unten spitz wie ein v' },
  λ: { wo: 'die Wärmeleitfähigkeit', form: 'ein langer Strich mit einem zweiten Bein', nah: 'Gamma', diff: 'steht umgekehrt: Dort sind die zwei Arme oben' },
  μ: { wo: 'die Reibungszahl', form: 'wie ein u mit langem linkem Strich', nah: 'Nü', diff: 'hat keinen langen Strich nach unten' },
  ρ: { wo: 'die Dichte', form: 'wie ein p ohne Ecke', nah: 'Phi', diff: 'hat einen Strich mitten durch den Kreis' },
  σ: { wo: 'die Zug- und Druckspannung', form: 'ein Kreis mit Strich oben rechts', nah: 'Omikron', diff: 'ist nur ein Kreis ohne Strich' },
  τ: { wo: 'die Schubspannung', form: 'wie ein kleines t ohne Spitze', nah: 'Gamma', diff: 'hat oben zwei schräge Arme statt eines Balkens' },
  φ: { wo: 'ein Drehwinkel', form: 'ein Kreis mit senkrechtem Strich', nah: 'Psi', diff: 'ist oben offen wie eine Gabel' },
  ω: { wo: 'die Winkelgeschwindigkeit', form: 'wie ein rundes w', nah: 'Psi', diff: 'hat in der Mitte einen langen Strich' },
  π: { wo: 'die Kreiszahl π ≈ 3,14', form: 'zwei Beine mit Dach', nah: 'Tau', diff: 'hat nur ein Bein' },
  Δ: { wo: 'eine Differenz, zum Beispiel Δl', form: 'ein geschlossenes Dreieck', nah: 'Lambda', diff: 'ist gross unten offen' },
  Σ: { wo: 'eine Summe, zum Beispiel ΣF', form: 'wie ein eckiges E', nah: 'Ksi', diff: 'besteht gross aus drei waagrechten Balken' },
};
const griech = (z: { g: string; n?: string; wo?: string }[]): Bild => bild(230, 'Griechische Buchstaben', (s) => z.forEach((q, i) => {
  const w = 616 / z.length, x = 12 + i * w; kasten(s, x, 10, w - 8, 210, q.n ? TON : '#fff', { rx: 8, 'stroke-width': 1.4, stroke: q.n ? TONRAND : C.GRAU });
  mitte(s, x + w / 2 - 4, 112, q.g, { 'font-size': 88 }); mitte(s, x + w / 2 - 4, 168, q.n ?? '?', { 'font-size': 28, 'font-weight': 700, ...(q.n ? {} : { fill: C.L }) }); if (q.wo) mitte(s, x + w / 2 - 4, 202, q.wo, { fill: C.GRAU, 'font-size': z.length > 1 ? 17 : 19 });
}));
const gross = (g: string) => g !== g.toLowerCase();

export const SCHRIFT_S: SchrittMap = {
  zg34: () => E([
    ['Drei Dinge legen die Normschrift fest: Wie dick ist der Strich, wie schräg steht sie, und wie hoch ist sie mindestens?', () => schriftRaster()],
    ['a) Die Form sagt, wie dick der Strich im Verhältnis zur Höhe ist. Bei h/10 ist er dicker als bei h/14. Empfohlen ist die normale, gut lesbare Schrift: <b>Schriftform B, d = h/10</b>.', zweiH(true)],
    ['a) Form A mit d = h/14 ist die schmale Schrift. Merke: Zur Form B gehört die 10, zur Form A die 14. Die gemischten Antworten sind darum falsch.', zweiH(false)],
    ['b) Die schräge Schrift neigt sich in Schreibrichtung, um <b>15° nach rechts</b>. Gemessen wird gegen die Senkrechte. 30° oder 45° wären viel zu schräg.', () => schriftRaster({ schraeg: true })],
    ['c) Zeichnungen verkleinert man oft um 1 bis 3 Formatsprünge. Damit man die Schrift danach noch lesen kann, gilt <b>h = 3,5 mm</b> als kleinste Höhe. Nur Indexangaben dürfen 2,5 mm haben.', schrumpf(['Original', '1 Sprung', '2 Sprünge'], [3.5, 3.5 / Math.SQRT2, 1.75], ['3,5 mm', '2,47 mm', '1,75 mm'], 0)],
    ['Kontrolle: Form B mit h = 3,5 mm hat d = 3,5 mm : 10 = 0,35 mm. Nach einem Formatsprung bleiben davon noch etwa 0,25 mm. Der Strich wird also mit der Schrift dünner.', einH('B', '3,5', '0,35')],
  ]),
  zg35: (p) => {
    const Q = SCHRIFT_B[p.i], b: Bild = () => schriftRaster({ masse: true }), h = tausche(b, ['h', fmt(Q.h, 2)]), ha = tausche(h, ['a', fmt(Q.a, 2)]), c = 0.7 * Q.h, ex = Math.abs(c - Q.c) < 1e-6;
    return E([
      [gegGes(`Schriftform B, Schrifthöhe ${l(`h = ${mm(Q.h)}`)}`, 'a) Linienbreite d, b) Buchstabenabstand a, c) Höhe c der Kleinbuchstaben'), hebe(h, fmt(Q.h, 2))],
      ['Alles hängt an der Schrifthöhe h. Teile h in Gedanken in 10 gleiche Teile. Ein Teil ist die Linienbreite d.', einH('B', fmt(Q.h, 2), 'd ?')],
      [`a) d = h : 10 = ${mm(Q.h)} : 10 = <b>${mm(Q.d)}</b>. Mit 14 teilst du nur bei Form A.`, einH('B', fmt(Q.h, 2), fmt(Q.d, 2))],
      [`b) Zwischen zwei Buchstaben passen zwei Linienbreiten: a = 2 · ${mm(Q.d)} = <b>${mm(Q.a)}</b>. Nur bei Paaren wie LA darf man auf d halbieren.`, hebe(ha, fmt(Q.a, 2))],
      [`c) Kleinbuchstaben sind 7 von 10 Teilen hoch: 0,7 · ${mm(Q.h)} = ${fmt(c, 3)} mm. ${ex ? 'In der Tabelle steht ebenfalls' : 'Gerundet in der Tabelle'}: <b>${mm(Q.c)}</b>.`, hebe(tausche(ha, ['c', fmt(Q.c, 2)]), fmt(Q.c, 2))],
      [`Kontrolle im Bild: Zehn Linienbreiten geben die Höhe, 10 · ${mm(Q.d)} = ${mm(Q.h)}. Die Kleinbuchstaben müssen höher sein als die Hälfte: ${fmt(Q.c, 2)} ist mehr als ${fmt(Q.h / 2, 2)}.`, tausche(ha, ['c', fmt(Q.c, 2)])],
    ]);
  },
  zg36: (p) => {
    const f = p.form as 'A' | 'B', t = SCHRIFT_TEILER[f], h = t * p.d, g = f === 'A' ? 'B' : 'A', D = fmt(p.d, 2);
    return E([
      [gegGes(`Schriftform ${f}, Linienbreite ${l(`d = ${mm(p.d)}`)}`, 'Schrifthöhe h'), einH(f, 'h ?', D)],
      [`Diesmal geht es rückwärts: Du kennst den Strich und suchst die Höhe. Bei Form ${f} ist der Strich ein ${t === 10 ? 'Zehntel' : 'Vierzehntel'} der Höhe.`, einH(f, 'h ?', D, true)],
      [`Umstellen: d = h : ${t}. Beide Seiten mal ${t} gibt h = ${t} · d. In die Höhe passen also ${t} Linienbreiten.`, bild(210, 'Höhe in Linienbreiten geteilt', (s) => { grossH(s, 190, 48, t, { h: 'h ?', d: D }); for (let i = 0; i <= t; i++) line(s, 300, 48 + (i * 140) / t, 350, 48 + (i * 140) / t, { stroke: C.L, 'stroke-width': 1.4 }); txt(s, 366, 124, `${t} Teile, jeder ${D}`, { 'font-size': 20, fill: C.L }); })],
      [`Einsetzen und Resultat: h = ${t} · ${mm(p.d)} = <b>${mm(h)}</b>.`, einH(f, fmt(h, 2), D, true)],
      [`Kontrolle: ${mm(h)} : ${t} = ${mm(p.d)}. Und ${mm(h)} ist eine genormte Schrifthöhe. Mit Form ${g} käme ${mm(SCHRIFT_TEILER[g] * p.d)} heraus. Das wäre die andere Schriftform.`, tabelle('Genormte Schrifthöhen in mm', ['Schrifthöhen h in mm'], [['1,8', '2,5', '3,5', '5', '7', '10', '14', '20']], [24, 100, 178, 256, 334, 412, 490, 568], [])],
    ]);
  },
  zg37: (p) => {
    const n = p.n as number, q = (k: number) => p.h / Math.SQRT2 ** k, T = +(Math.SQRT2 ** n).toFixed(4), fs = [...Array(n + 1)].map((_, i) => `A${p.von + i}`), hs = fs.map((_, i) => q(i)), er = q(n);
    return E([
      [gegGes(`Zeichnung A${p.von} wird zu A${p.von + n}, Schrift ${l(`h = ${mm(p.h)}`)}`, 'a) neue Schrifthöhe, b) Grund für 3,5 mm'), schrumpf(fs, hs, fs.map((_, i) => (i ? '?' : mm(p.h))))],
      ['Ein Formatsprung halbiert die Fläche. Die Fläche hat zwei Richtungen. Jede Länge wird darum nicht halbiert, sondern durch √2 ≈ 1,41 geteilt.', paar({ t: 'vorher', z: (s) => { kasten(s, 60, 10, 184, 130, TON); mitte(s, 152, 82, 'Fläche 1', { 'font-size': 20 }); } }, { t: 'ein Sprung', z: (s) => { kasten(s, 60, 10, 184, 130, '#fff', { 'stroke-dasharray': '6 5', 'stroke-width': 1.2 }); kasten(s, 60, 48, 130, 92, TON); mitte(s, 125, 100, 'Fläche ½', { 'font-size': 20 }); } }, 156)],
      [`Zähle die Sprünge: von A${p.von} bis A${p.von + n} ${n === 1 ? 'ist es 1 Sprung' : `sind es ${n} Sprünge`}. ${n === 1 ? 'Du teilst einmal durch √2.' : `Du teilst also ${n}-mal durch √2. ${n === 2 ? '√2 · √2 = 2.' : '√2 · √2 · √2 ≈ 2,8284.'}`}`, schrumpf(fs, hs, fs.map((_, i) => (i ? `: √2` : mm(p.h))), n)],
      [`a) h_neu = ${mm(p.h)} : ${fmt(T, 4)} ${n === 2 ? '=' : '≈'} <b>${mm(er)}</b>.`, schrumpf(fs, hs, fs.map((_, i) => (i === 0 || i === n ? mm(q(i)) : '')), n)],
      [`Kontrolle rückwärts: ${fmt(er, 2)} · ${fmt(T, 4)} ${Math.abs(+er.toFixed(2) * T - p.h) < 1e-9 ? '=' : '≈'} ${fmt(+er.toFixed(2) * T, 1)}. Das ist die alte Höhe. Und ${mm(er)} ist kleiner als ${mm(p.h)}, wie erwartet.`, schrumpf(fs, hs, fs.map((_, i) => mm(q(i))), 0)],
      ['b) Schrift mit 3,5 mm wird nach einem Sprung etwa 2,5 mm hoch. Startet man kleiner, liest man die Kopie kaum mehr. Der Grund: <b>Sie bleibt nach dem Verkleinern lesbar</b>. Mit Schablonen oder CAD hat das nichts zu tun.', schrumpf(['Original', '1 Sprung'], [3.5, 3.5 / Math.SQRT2], ['3,5 mm', '≈ 2,5 mm'], 1)],
    ]);
  },
  zg38: (p) => {
    const f = p.f as 'h' | 'c' | 'a', b: Bild = () => schriftRaster({ masse: true, frage: f }), z: Bild = () => schriftRaster({ masse: true });
    const T = { h: ['von der Grundlinie bis ganz oben am H', 'Schrifthöhe h', 'Die Kleinbuchstaben hören schon bei der unteren Strichlinie auf. Das wäre c'], c: ['von der Grundlinie nur bis zum runden Teil des b', 'Höhe c der Kleinbuchstaben', 'Bis ganz oben wäre es h. Der lange Strich des b zählt für c nicht'], a: ['waagrecht zwischen H und b', 'Buchstabenabstand a', 'Die Linienbreite d wäre die Dicke eines einzelnen Strichs. Sie ist nur halb so gross'] }[f];
    return E([
      ['Schau, wo die zwei Enden des Masses «?» liegen. Misst es eine Höhe oder einen Abstand?', b],
      [`a) Das Mass geht ${T[0]}.`, hebe(b, '?')],
      [`a) Es ist also ${f === 'a' ? 'der' : 'die'} <b>${T[1]}</b>. ${T[2]}.`, hebe(z, f)],
      ['b) Schau auf L und A. Oben klafft eine grosse Lücke, weil beide Buchstaben oben schmal sind. Mit dem normalen Abstand sähe das Paar auseinandergerissen aus.', dazu(z, (s) => s.append(el('path', { d: 'M356,70 L460,70 L430,176 L356,176 Z', fill: '#ffe98a', style: 'mix-blend-mode:multiply' })))],
      ['b) Darum gilt: <b>Bei LA, TV darf man a auf d halbieren</b>. Es liegt am Buchstabenpaar. Zwischen H und b bleibt es beim ganzen Abstand a, obwohl das H auch ein Grossbuchstabe ist.', hebe(z, 'halbiert', 'a')],
    ]);
  },
  zg39: (p) => {
    const a = teile(p.n), b = teile(p.m), R = roemisch(p.n), Q = roemisch(p.m), v = p.n + 1, minus = b.find((x) => /^(CM|CD|XC|XL|IX|IV)$/.test(roemisch(x)));
    return E([
      ['Sieben Zeichen genügen. Merke dir die Werte: M, D, C, L, X, V, I.', zeichenTafel],
      ['Grosses vor Kleinem zählt man zusammen. Steht ein kleineres Zeichen vor einem grösseren, zieht man es ab. So gibt es 4, 9, 40, 90, 400 und 900.', abziehen],
      [`a) Zerlege ${p.n} nach Stellen: ${a.join(' + ')}. Nullen lässt du weg. Schreibe jeden Teil für sich.`, zerlegt(p.n, true, false)],
      [`a) Hänge die Teile aneinander: ${p.n} = <b>${R}</b>. Zum Vergleich: ${roemisch(v)} wäre schon ${v}.`, zerlegt(p.n, true, true, `${p.n} = ${R}`)],
      [`b) Trenne ${Q} in Blöcke, zuerst Tausender, dann Hunderter, Zehner, Einer. ${minus ? `Achte auf ${roemisch(minus)}: Das kleinere Zeichen steht vorne, also ${minus}.` : 'Hier steht nirgends ein kleineres Zeichen vor einem grösseren. Du zählst nur zusammen.'}`, zerlegt(p.m, false, true)],
      [`b) ${b.length > 1 ? `${b.join(' + ')} = <b>${p.m}</b>` : `Es gibt nur einen Block: <b>${p.m}</b>`}. Kontrolle: Schreibe ${p.m} wieder römisch. Du musst auf ${Q} kommen.`, zerlegt(p.m, true, true, `${Q} = ${p.m}`)],
    ]);
  },
  zg40: (p) => {
    const G = (p.b as { g: string }[]).map((x) => x.g), n = (g: string) => GRIECHISCH.find((x) => x.g === g || x.k === g)!.name, zei = (nm: string, gr: boolean) => { const x = GRIECHISCH.find((y) => y.name === nm)!; return gr ? x.g : x.k; };
    const [a, b] = G;
    const st = (k: string, g: string, vor: { g: string; n?: string }[], i: number): [string, Bild][] => {
      const r = GR[g], alle = vor.map((x, j) => (j === i ? { g, n: n(g), wo: undefined } : x));
      return [[`${k}) ${g} sieht so aus: ${r.form}. In der Technik steht es für: ${r.wo}. Der Name ist <b>${n(g)}</b>.`, griech(alle)],
        [`${k}) Nicht verwechseln mit ${r.nah}: Dieses Zeichen ${r.diff}.`, griech([{ g, n: n(g) }, { g: zei(r.nah, gross(g)), n: undefined }].map((x, j) => (j ? { g: x.g, wo: r.nah, n: '≠' } : x)))]];
    };
    return E([
      ['Überlege zuerst: In welcher Formel hast du dieses Zeichen schon gesehen? Der Name fällt dir dann leichter ein.', griech([{ g: a }, { g: b }])],
      ...st('a', a, [{ g: a }, { g: b }], 0), ...st('b', b, [{ g: a, n: n(a) }, { g: b }], 1),
    ]);
  },
};
