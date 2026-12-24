// Bild-Erklärung «Abwechslung» (rk39–rk43): Zahnriemen-Länge, Schlupf, Kraftverlauf, Trieb aus Worten, Profilwahl.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt, parseZahl } from '../../../core/zahl';
import { tafel as tabelle } from '../getriebearten/erklaerung-bilder';
import { balken } from '../uebersetzung/erklaerung-bilder';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import type { TriebO } from './bilder';
import * as A from './bilder-abwechslung';
import { SCHMAL, SP_LISTE, SYNCHRON, type SP, type T } from './buch';
import { auflage, feld, lauf, ring, trum } from './erklaerung-bilder';

const PI = Math.PI, res = { resultat: true };
const rpm = (n: number, d?: number) => `${fmt(n, d)} /min`;
const ge = (x: number, d?: number) => (Math.abs(x - parseZahl(fmt(x, d))) < 1e-9 ? '=' : '≈');
/** Richtige Antwort der k-ten Frage im Wortlaut. */
const R = (id: string, p: unknown, k: number) => { const a = ABWECHSLUNG.find((t) => t.id === id)!.asks(p)[k] as ChoiceAsk; return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`; };

// ---------- rk41: Diagramm A.umlauf (400 hoch) ----------
const X = (q: number) => 96 + q * 4.94, Y = (F: number) => 338 - F * 0.4;

// ---------- rk43: gleiche Fälle wie in abwechslung.ts ----------
const FAELLE: { was: string; P: number; cB: number; n: number; prof: SP; d: number }[] = [
  { was: 'Kreissäge', P: 5.5, cB: 1.3, n: 1450, prof: 'SPZ', d: 140 },
  { was: 'Ventilator', P: 30, cB: 1.1, n: 1450, prof: 'SPA', d: 200 },
  { was: 'Presse', P: 37, cB: 1.3, n: 500, prof: 'SPB', d: 250 },
  { was: 'Mahlwerk', P: 132, cB: 1.3, n: 500, prof: 'SPC', d: 400 },
];
/** Schema der Profilwahl: beide Achsen ungleichmässig geteilt, vier Felder. Vereinfacht, die Grenzen sind nur ungefähr. */
const felder = (o: { n?: number; P?: number; hell?: SP } = {}): Bild => () => {
  const s = blatt(380, 'Profilwahl vereinfacht'), x0 = 96, x1 = 600, y0 = 300, y1 = 30;
  const px = (P: number) => x0 + (Math.log(P / 2) / Math.log(125)) * (x1 - x0), py = (n: number) => y0 - (Math.log(n / 200) / Math.log(12.5)) * (y0 - y1);
  const g: [number, number][] = [[4, 0.86], [12.5, 0.75], [47, 0.8]], gr = (i: number, n: number) => (i < 0 ? 2 : i > 2 ? 250 : Math.min(250, g[i][0] * (n / 200) ** g[i][1]));
  const N = Array.from({ length: 41 }, (_, i) => 200 * 12.5 ** (i / 40));
  SP_LISTE.forEach((q, i) => {
    const pt = [...N.map((n) => [px(gr(i - 1, n)), py(n)]), ...[...N].reverse().map((n) => [px(gr(i, n)), py(n)])];
    s.append(el('polygon', { points: pt.map((a) => a.map((c) => c.toFixed(1)).join(',')).join(' '), fill: o.hell === q ? '#ffe27a' : i % 2 ? '#e6effa' : '#c9dcf2', stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  });
  for (const P of [4, 10, 25, 63, 160]) { line(s, px(P), y0, px(P), y0 + 7, { stroke: C.INK }); txt(s, px(P), y0 + 28, fmt(P), { 'font-size': 20, 'text-anchor': 'middle' }); }
  for (const n of [200, 500, 1000, 2000]) { line(s, x0 - 7, py(n), x0, py(n), { stroke: C.INK }); txt(s, x0 - 12, py(n) + 7, String(n), { 'font-size': 20, 'text-anchor': 'end' }); }
  txt(s, x1, y0 + 58, 'P · c_B in kW', { 'font-size': 20, 'text-anchor': 'end', fill: C.V, 'font-weight': 600 });
  txt(s, 8, 22, 'n_k in 1/min', { 'font-size': 20, fill: C.V, 'font-weight': 600 });
  txt(s, x0, y0 + 58, 'vereinfacht gezeichnet', { 'font-size': 20, fill: C.GRAU });
  const st = { stroke: C.F, 'stroke-width': 3, 'stroke-dasharray': '9 5' };
  if (o.n) line(s, x0, py(o.n), o.P ? px(o.P) : x1, py(o.n), st);
  if (o.P) { line(s, px(o.P), y0, px(o.P), py(o.n!), st); s.append(el('circle', { cx: px(o.P), cy: py(o.n!), r: 8, fill: C.F })); }
  SP_LISTE.forEach((q, i) => txt(s, (px(gr(i - 1, 235)) + px(gr(i, 235))) / 2 + (q === 'SPA' ? 14 : 0), py(222), q, { 'font-size': 21, 'text-anchor': 'middle', 'font-weight': 700, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 }));
  return s;
};

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  rk39: (p: { t: string; p: number; z: number; a0: number; vor: number; L: number }) => {
    const U = p.z * p.p, L0 = 2 * p.a0 + U, a = (p.L - U) / 2, LL = SYNCHRON[p.t as T].L, j = LL.indexOf(p.vor), zeigt = LL.slice(Math.max(0, j - 1), j + 3);
    const lg = (aa: number): TriebO => { const d = U / PI, k = 480 / (aa + d), r = (d / 2) * k; return { r1: r, r2: r, x1: 320 - (aa * k) / 2, x2: 320 + (aa * k) / 2, h: Math.max(260, 2 * r + 170) }; };
    const G = (aa: number, t: string): Bild => () => A.gleicheScheiben(U / PI, aa, t);
    const reihe = (...g: number[]): Bild => tabelle([[`Wirklängen ${p.t} in mm`, 'Zähne'], ...zeigt.map((q) => [String(q), fmt(q / p.p)])], [260, 160], g.map((q) => zeigt.indexOf(q) + 1));
    return E([
      [gegGes(`Riemen ${p.t}, zwei Scheiben mit je ${eq(`z = ${p.z}`)} Zähnen, ${l(`a ≈ ${p.a0} mm`)}`, 'a) gewünschte Wirklänge L, b) Länge aus der Tabelle, c) Zähne am Riemen, d) genauer Achsabstand'), G(p.a0, 'L = ?')],
      ['Geh dem Riemen nach. Zuerst die zwei geraden Stücke: Beide Scheiben sind gleich gross, also ist jedes Stück genau so lang wie der Achsabstand a.', trum(trum(G(p.a0, ''), lg(p.a0), 'oben'), lg(p.a0), 'unten')],
      [`Dazu liegt der Riemen auf jeder Scheibe auf einem halben Umfang. Zwei Hälften geben einen ganzen Umfang. ${p.t} heisst ${l(`p = ${p.p} mm`)}, also ${eq(`z · p = ${p.z} · ${p.p} mm = ${l(`${U} mm`)}`)}.`, auflage(G(p.a0, ''), lg(p.a0), 1, 2)],
      [`a) Zusammen: ${eq(`L = 2 · ${p.a0} mm + ${U} mm = ${l(`${L0} mm`)}`)}.`, mitZeilen(G(p.a0, `L = ${L0} mm`), [`L = 2 · ${p.a0} + ${U} = ${L0} mm`], res)],
      [`b) Tabellenbuch S. 265, Synchronriemen, Spalte ${p.t}: ${p.vor} mm ist zu kurz. Die nächste grössere Wirklänge ist ${l(`${p.L} mm`)}.`, reihe(p.L)],
      [`c) Auf jede Teilung kommt ein Zahn: ${eq(`${p.L} mm : ${p.p} mm = ${fmt(p.L / p.p)}`)} Zähne. Es muss eine ganze Zahl geben, sonst passt der Riemen nicht zusammen.`, mitZeilen(reihe(p.L), [`${p.L} : ${p.p} = ${fmt(p.L / p.p)} Zähne`], res)],
      [`d) Der Riemen ist etwas länger, also müssen die Scheiben weiter auseinander. Umfang weg, dann halbieren: ${eq(`a = (${p.L} mm − ${U} mm) : 2 = ${l(`${fmt(a)} mm`)}`)}.`, mitZeilen(G(a, `L = ${p.L} mm`), [`a = (${p.L} − ${U}) : 2 = ${fmt(a)} mm`], res)],
      [`Kontrolle: Der Riemen ist ${p.L - L0} mm länger als gewünscht. Das verteilt sich auf zwei gerade Stücke. a wächst also um ${eq(`${p.L - L0} mm : 2 = ${fmt((p.L - L0) / 2)} mm`)}, von ${p.a0} auf ${fmt(a)} mm.`, balken('Achsabstand in mm', [['gewünscht', p.a0, String(p.a0), C.V], ['genau', a, fmt(a), C.L]])],
    ], { falle: 'Für jede Scheibe einen ganzen Umfang rechnen. Der Riemen liegt nur auf der äusseren Hälfte.' });
  },

  rk40: (p: { n1: number; d1: number; d2: number; M: number[]; s: number[] }) => {
    const n0 = (p.n1 * p.d1) / p.d2, N = p.s.map((q) => Math.round(n0 * (1 - q / 100))), S = N.map((n) => ((n0 - n) / n0) * 100), j = S.filter((q) => q <= 3).length - 1, P = (p.M[j] * 2 * PI * N[j]) / 60;
    const k = Math.min(1, 200 / p.d2) * 0.45 , tr = (t1: string, t2: string): Bild => () => B.trieb({ r1: Math.max(34, p.d1 * k), r2: p.d2 * k, treiber: 1, beide: true, t1, t2 });
    const mess = (bis: number, g: number[] = []): Bild => tabelle([['Nr.', 'M_2 in Nm', 'n_2 (/min)', 'Schlupf'], ...N.map((n, i) => [String(i + 1), fmt(p.M[i]), fmt(n), i <= bis && (bis > 1 || i === 1) ? `${fmt(S[i], i === 1 ? 2 : 1)} %` : ''])], [70, 160, 170, 150], g);
    return E([
      [gegGes(`${v(`n_1 = ${rpm(p.n1)}`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, fünf Messungen mit M_2 und n_2`, 'a) n_2 ohne Schlupf, b) Schlupf bei Messung 2, c) letzte Messung bis 3 %, d) P_2 dort'), mess(-1)],
      ['Haftet der Riemen perfekt, sind beide Scheiben am Umfang gleich schnell. Die grosse Scheibe hat mehr Umfang. Darum dreht sie langsamer.', tr(rpm(p.n1), 'n_2 = ?')],
      [`a) ${eq(`n_2 = ${rpm(p.n1)} · ${p.d1} mm : ${p.d2} mm = ${v(rpm(n0))}`)}. Das sind die 100 %.`, mitZeilen(tr(rpm(p.n1), rpm(n0)), [`n_2 = ${fmt(p.n1)} · ${p.d1} : ${p.d2} = ${rpm(n0)}`], res)],
      [`b) Bei Messung 2 fehlen ${eq(`${fmt(n0)} − ${fmt(N[1])} = ${rpm(n0 - N[1])}`)}. Als Anteil von 100 %: ${eq(`${fmt(n0 - N[1])} : ${fmt(n0)} · 100 % ${ge(S[1], 2)} ${fmt(S[1], 2)} %`)}.`, mitZeilen(mess(1, [2]), [`${fmt(n0 - N[1])} : ${fmt(n0)} · 100 % ${ge(S[1], 2)} ${fmt(S[1], 2)} %`], res)],
      [`c) Rechne jede Zeile gleich. Messung ${j + 1} hat ${fmt(S[j], 1)} %, Messung ${j + 2} schon ${fmt(S[j + 1], 1)} %. Die letzte erlaubte ist also Nummer ${j + 1}.`, mess(4, [j + 1])],
      ['Zeichne es auf: Mehr Bremsmoment gibt zuerst nur wenig mehr Schlupf. Dann springt er nach oben. Ab dort haftet der Riemen nicht mehr, er rutscht.', balken('Schlupf in %', S.map((q, i) => [`Messung ${i + 1}`, q, `${fmt(q, 1)} %`, q <= 3 ? C.M : C.F] as [string, number, string, string]))],
      [`d) Abgegeben wird die Leistung mit dem gemessenen n_2: ${eq(`P_2 = ${fmt(p.M[j])} Nm · 2 · π · ${fmt(N[j])} : 60 s ≈ ${fmt(P, 0)} W ≈ ${v(`${fmt(P / 1000, 2)} kW`)}`)}.`, mitZeilen(mess(4, [j + 1]), [`P_2 = ${fmt(p.M[j])} · 2 · π · ${fmt(N[j])} : 60 ≈ ${fmt(P, 0)} W`], res)],
      [`Kontrolle zu c): 3 % von ${rpm(n0)} sind ${eq(rpm(n0 * 0.03))}. Erlaubt ist also alles ab ${rpm(n0 * 0.97)}. Messung ${j + 1} liegt mit ${fmt(N[j])} darüber, Messung ${j + 2} mit ${fmt(N[j + 1])} darunter.`, balken('Drehzahl n_2 in 1/min', [['Grenze 3 %', n0 * 0.97, fmt(n0 * 0.97), C.GRAU], [`Messung ${j + 1}`, N[j], fmt(N[j]), C.M], [`Messung ${j + 2}`, N[j + 1], fmt(N[j + 1]), C.F]])],
    ], { falle: 'Mit Messung 1 vergleichen. Auch dort gibt es schon Schlupf. Vergleiche immer mit a).' });
  },

  rk41: (p: { F1: number; F2: number; d1: number; zugZuerst: boolean }) => {
    const U: Bild = () => A.umlauf(p), Z = p.zugZuerst, Fu = p.F1 - p.F2, M1 = (Fu * p.d1) / 2000;
    const zug: [number, number, number, number] = [X(Z ? 0 : 50), Y(p.F1) - 12, 148, 24], leer: [number, number, number, number] = [X(Z ? 50 : 0), Y(p.F2) - 12, 148, 24], fall: [number, number, number, number] = [X(Z ? 30 : 80), Y(p.F1) - 8, 99, (p.F1 - p.F2) * 0.4 + 16];
    // Scheibe 1 (links) treibt im Uhrzeigersinn: Unten läuft das Zugtrum auf sie zu.
    const o: TriebO = { treiber: 1, cw: true }, T = (q: TriebO = {}): Bild => () => B.trieb({ ...o, ...q });
    const tZ = Z ? 'A' : 'C', tL = Z ? 'C' : 'A', sT = Z ? 'B' : 'D', sG = Z ? 'D' : 'B';
    return E([
      [gegGes(`das Diagramm Kraft im Riemen über einem Umlauf, ${l(`d_1 = ${p.d1} mm`)} an der treibenden Scheibe`, 'a) F_1 im Zugtrum, b) F_2 im Leertrum, c) Umfangskraft F_u, d) Abschnitt auf der treibenden Scheibe, e) M_1'), U],
      ['In einem freien Trum berührt nichts den Riemen. Dort bleibt die Kraft gleich, die Linie ist waagrecht. Nur auf einer Scheibe ändert sie sich, denn dort reibt der Riemen.', feld(U, zug, leer)],
      [`a) Das Zugtrum ist stärker gespannt. Das obere waagrechte Stück ist Abschnitt ${tZ}: ${f(`F_1 = ${p.F1} N`)}.`, feld(U, zug)],
      [`b) Das untere waagrechte Stück ist Abschnitt ${tL}, das Leertrum: ${f(`F_2 = ${p.F2} N`)}.`, feld(U, leer)],
      [`c) Beide Trume ziehen an der Scheibe, aber in entgegengesetzter Drehrichtung. Zum Drehen bleibt der Unterschied: ${eq(`F_u = ${p.F1} N − ${p.F2} N = ${f(`${Fu} N`)}`)}.`, mitZeilen(T({ oben: `F_2 = ${p.F2} N`, unten: `F_1 = ${p.F1} N`, pfeil: false }), [`F_u = ${p.F1} − ${p.F2} = ${Fu} N`], res)],
      ['d) Die treibende Scheibe holt den Riemen zu sich. Er kommt stark gespannt an und verlässt sie schwach gespannt. Auf ihr muss die Kraft also fallen.', auflage(lauf(T({ oben: 'Leertrum', unten: 'Zugtrum' }), { ...o }), o, 1)],
      [`Im Diagramm fällt die Linie in ${R('rk41', p, 3)}. In Abschnitt ${sG} steigt sie. Dort liegt der Punkt auf der getriebenen Scheibe.`, feld(U, fall)],
      [`e) Hebelarm ist der Radius, also ${eq(`${p.d1} mm : 2 = ${l(`${fmt(p.d1 / 2)} mm`)}`)}: ${eq(`M_1 = ${Fu} N · ${fmt(p.d1 / 2000, 3)} m ${ge(M1)} ${m(`${fmt(M1)} Nm`)}`)}.`, mitZeilen(dazu(T({ oben: 'F_2', unten: 'F_1', pfeil: false }), (s) => line(s, 180, 150, 180, 195, { stroke: '#e0a800', 'stroke-width': 6 })), [`M_1 = ${Fu} · ${fmt(p.d1 / 2000, 3)} ${ge(M1)} ${fmt(M1)} Nm`], res)],
      [`Kontrolle: Rechne jedes Trum einzeln. ${eq(`${p.F1} · ${fmt(p.d1 / 2000, 3)} − ${p.F2} · ${fmt(p.d1 / 2000, 3)} = ${fmt((p.F1 * p.d1) / 2000)} − ${fmt((p.F2 * p.d1) / 2000)} = ${fmt(M1)} Nm`)}. Es stimmt überein. Abschnitt ${sT} passt zum Bild: hoch hinein, tief hinaus.`, balken('Moment an der treibenden Scheibe', [['Zugtrum', (p.F1 * p.d1) / 2000, `${fmt((p.F1 * p.d1) / 2000)} Nm`, C.F], ['Leertrum dagegen', (p.F2 * p.d1) / 2000, `${fmt((p.F2 * p.d1) / 2000)} Nm`, C.GRAU], ['bleibt', M1, `${fmt(M1)} Nm`, C.M]], 2)],
    ]);
  },

  rk42: (p: { rechts: boolean; cw: boolean; d: [number, number]; n: number }) => {
    const oben = p.rechts === p.cw, zt = oben ? 'oben' : 'unten', lt = oben ? 'unten' : 'oben', [dt, dg] = p.rechts ? [p.d[1], p.d[0]] : p.d, n2 = (p.n * dt) / dg, seite = p.rechts ? 'rechte' : 'linke';
    const o: TriebO = { treiber: p.rechts ? 2 : 1, cw: p.cw }, T = (q: TriebO = {}): Bild => () => B.trieb({ ...o, ...q }), nam = { [zt]: 'Zugtrum', [lt]: 'Leertrum' }, ro = { rolle: lt } as TriebO;
    const tn = (a: string, b: string): TriebO => (p.rechts ? { t1: b, t2: a } : { t1: a, t2: b });
    const xk = 180 + 45 + 52, yR = 150 + (lt === 'oben' ? -1 : 1) * 40;
    return E([
      [gegGes(`links ${l(`${p.d[0]} mm`)}, rechts ${l(`${p.d[1]} mm`)}, die ${seite} Scheibe treibt ${p.cw ? 'im' : 'gegen den'} Uhrzeigersinn mit ${v(rpm(p.n))}`, 'a) Zugtrum, b) Platz der Spannrolle, c) Umschlingungswinkel, d) n getrieben, e) Drehsinn'), T({ pfeil: false })],
      [`Zeichne den Drehpfeil an der ${seite}n Scheibe. Der Riemen läuft mit: ${p.cw ? 'oben nach rechts und unten nach links' : 'oben nach links und unten nach rechts'}.`, lauf(T(), o)],
      [`a) Welches Trum läuft auf die treibende Scheibe zu? Das ${zt === 'oben' ? 'obere' : 'untere'}. Die Scheibe zieht daran. Das Zugtrum ist ${R('rk42', p, 0)}. Das andere Trum schiebt sie nur weg, es ist lose.`, trum(lauf(T(nam), o, [zt]), o, zt)],
      [`b) Die Spannrolle soll das lose Trum aufnehmen: ${R('rk42', p, 1)}. Im Zugtrum müsste sie gegen die volle Zugkraft drücken.`, ring(T({ ...ro, ...nam }), xk, yR, 34)],
      [`c) Von aussen drückt die Rolle das Trum nach innen. Der Riemen legt sich weiter um die kleine Scheibe. Der Winkel wird ${R('rk42', p, 2)}.`, auflage(T(ro), { ...o, ...ro }, 1)],
      ['Vergleiche mit dem Bild ohne Rolle: Dort liegt der Riemen auf der kleinen Scheibe auf einem kürzeren Bogen. Mehr Bogen heisst mehr Reibung, er rutscht später.', auflage(T(), o, 1)],
      [`d) Am Umfang sind beide gleich schnell: ${eq(`n_2 = ${rpm(p.n)} · ${dt} mm : ${dg} mm ${ge(n2)} ${v(rpm(n2))}`)}. Die ${p.rechts ? 'kleine Scheibe dreht schneller' : 'grosse Scheibe dreht langsamer'}.`, mitZeilen(T({ ...tn(rpm(p.n), rpm(n2)), pfeil: false }), [`n_2 = ${fmt(p.n)} · ${dt} : ${dg} ${ge(n2)} ${rpm(n2)}`], res)],
      [`e) Folge dem Riemen bis zur anderen Scheibe. Er nimmt sie im gleichen Drehsinn mit: ${R('rk42', p, 4)}. Umgekehrt wäre es nur beim gekreuzten Riemen.`, lauf(T({ beide: true }), o)],
      [`Kontrolle zu d): Riemen an der treibenden Scheibe ${eq(`π · ${fmt(dt / 1000, 3)} m · ${p.n} : 60 s ≈ ${fmt((PI * dt * p.n) / 60000, 2)} m/s`)}. An der getriebenen ${eq(`π · ${fmt(dg / 1000, 3)} m · ${fmt(n2)} : 60 s ≈ ${fmt((PI * dg * n2) / 60000, 2)} m/s`)}. Gleich schnell.`, T({ beide: true, ...nam, ...tn('treibt', 'getrieben') })],
    ]);
  },

  rk43: (p: { i: number }) => {
    const q = FAELLE[p.i], PB = q.P * q.cB, dw = SCHMAL[q.prof].dwMin, vR = (PI * q.d * q.n) / 60000, k = SP_LISTE.indexOf(q.prof), nb = SP_LISTE[k === 3 ? 2 : k + 1];
    const U = (PI * q.d) / 1000, tr = (t: string): Bild => () => B.trieb({ r1: 60, r2: 95, treiber: 1, t1: t }), dt = (g: number[]) => tabelle([['Profil', 'kleinster d_w in mm'], ...SP_LISTE.map((s) => [s, String(SCHMAL[s].dwMin)])], [150, 260], g);
    return E([
      [gegGes(`${q.was}, ${v(`P = ${fmt(q.P)} kW`)}, ${v(`n_k = ${rpm(q.n)}`)}, ${eq(`c_B = ${fmt(q.cB)}`)}, ${l(`d_wk = ${q.d} mm`)}`, 'a) Berechnungsleistung P · c_B, b) Profil, c) kleinster Wirkdurchmesser, d) v des Riemens'), tr(rpm(q.n))],
      [`a) Der Betriebsfaktor deckt Stösse und lange Laufzeit ab. Der Riemen wird für mehr ausgelegt: ${eq(`P · c_B = ${fmt(q.P)} kW · ${fmt(q.cB)} = ${v(`${fmt(PB)} kW`)}`)}.`, balken('Leistung in kW', [['P zum Übertragen', q.P, fmt(q.P), C.L], ['P · c_B zum Auslegen', PB, fmt(PB), C.V]], 1)],
      [`b) Tabellenbuch S. 264, Diagramm «Bestimmung des Profils». Such links die Drehzahl der kleinen Scheibe, ${rpm(q.n)}. Geh von dort waagrecht. Beide Achsen sind ungleichmässig geteilt.`, felder({ n: q.n })],
      [`Geh unten bei ${fmt(PB)} kW senkrecht hoch. Die Linien treffen sich im Feld ${R('rk43', p, 1)}. ${k === 3 ? `${nb} wäre bei dieser Leistung zu schwach.` : `${nb} ginge auch, wäre aber grösser als nötig.`}`, felder({ n: q.n, P: PB, hell: q.prof })],
      [`c) Ein dickes Profil lässt sich schlecht biegen. Darum hat jedes Profil einen kleinsten Wirkdurchmesser. Für ${q.prof} sind es ${l(`${dw} mm`)}. Gewählt sind ${q.d} mm, das ist erlaubt.`, dt([k + 1])],
      [`d) Pro Umdrehung läuft der Riemen einen Umfang weit: ${eq(`π · ${fmt(q.d / 1000, 3)} m ≈ ${l(`${fmt(U, 4)} m`)}`)}. Pro Sekunde sind es ${eq(`${q.n} : 60 ≈ ${fmt(q.n / 60, 2)}`)} Umdrehungen.`, tr(`${q.d} mm`)],
      [`${eq(`v = π · ${fmt(q.d / 1000, 3)} m · ${q.n} : 60 s ≈ ${v(`${fmt(vR, 2)} m/s`)}`)}.`, mitZeilen(tr(`${q.d} mm`), [`v = π · ${fmt(q.d / 1000, 3)} · ${q.n} : 60 ≈ ${fmt(vR, 2)} m/s`], res)],
      [`Kontrolle: Mit dem kleinsten Durchmesser ${dw} mm wären es nur ${fmt((PI * dw * q.n) / 60000, 2)} m/s. ${eq(`${q.d} : ${dw} ≈ ${fmt(q.d / dw, 2)}`)}, und ${eq(`${fmt((PI * dw * q.n) / 60000, 2)} · ${fmt(q.d / dw, 2)} ≈ ${fmt(vR, 1)}`)}. Das passt.`, balken('Riemengeschwindigkeit in m/s', [[`mit ${dw} mm`, (PI * dw * q.n) / 60000, fmt((PI * dw * q.n) / 60000, 2), C.GRAU], [`mit ${q.d} mm`, vR, fmt(vR, 2), C.V]], 1)],
    ], { falle: 'Im Diagramm mit P suchen statt mit P · c_B. Dann landest du leicht im falschen Feld.' });
  },
};
