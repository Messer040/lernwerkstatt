// Bild-Erklärung «Rangordnung rechnen» (m1–m10, m50).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, m, r, v } from '../../../core/text';
import { ROT, grenzen, h2, haken, karten, kreuz, mal, mitte, roh, streu } from './erklaerung2-bilder';

type M = { v: number[] };
const sort = (a: number[]) => [...a].sort((x, y) => x - y);
const mx = (a: number[]) => Math.max(...a), mn = (a: number[]) => Math.min(...a);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const vz = (x: number) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
const wo = (a: number[], x: number) => a.map((q, i) => [q, i] as const).filter(([q]) => q === x).map(([, i]) => i);
const stelle = (a: number[], x: number) => wo(a, x).map((i) => i + 1).join(' und ');
const liste = (a: number[]) => a.map(h2).join(' · ');
const SX = (a: number[], w = true) => ({ v: mx(a), t: w ? `SX = ${h2(mx(a))}` : 'SX', farbe: C.V });
const SN = (a: number[], w = true) => ({ v: mn(a), t: w ? `SN = ${h2(mn(a))}` : 'SN', farbe: C.L });

/** Zwei Messreihen mit gleicher Spanne, aber verschiedener Streuung (Hundertstel mm). */
const ENG = [0, 10, 0, 1, -1, 0, -10, 1, -1], WEIT = [9, 10, -9, 8, -8, 9, -10, -9, 0];
const sq = (a: number[]) => { const q = sum(a) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - q) ** 2, 0) / (a.length - 1)); };
const zweiReihen = (mitSQ: boolean): Bild => () => {
  const s = blatt(300, 'Zwei Messreihen mit gleicher Spanne');
  [ENG, WEIT].forEach((a, k) => {
    const x0 = 30 + k * 310, Y = (x: number) => 140 - x * 8.5;
    mitte(s, x0 + 135, 28, `Reihe ${k + 1}`, { 'font-weight': 600 });
    for (const q of [10, 0, -10]) s.append(el('line', { x1: x0, x2: x0 + 270, y1: Y(q), y2: Y(q), stroke: q ? C.L : C.M, 'stroke-width': 2, 'stroke-dasharray': '8 5' }));
    a.forEach((q, i) => s.append(el('circle', { cx: x0 + 18 + i * 29, cy: Y(q), r: 7, fill: C.V })));
    mitte(s, x0 + 135, 256, 'SR = 0,20 mm', { fill: C.L, 'font-weight': 600 });
    if (mitSQ) mitte(s, x0 + 135, 284, `SQ = ${mal(sq(a) / 100, 3)} mm`, { fill: C.V, 'font-weight': 700 });
  });
  return s;
};

export const RANG: SchrittMap = {
  m1: (p: M) => {
    const w = p.v, X = mx(w), N = mn(w), R = X - N;
    return E([
      [gegGes(`${w.length} Zweipunktgrössenmasse, gemessen an ${w.length} Stellen der Welle`, 'grösster Wert SX, kleinster Wert SN, Spanne SR'), roh('m1', p)],
      ['Trage jeden Messwert als Punkt auf. Ein hoher Punkt heisst: Hier ist die Welle dicker. Die Welle ist nicht überall gleich dick.', streu(w)],
      [`Suche den höchsten Punkt. Er liegt bei Stelle ${stelle(w, X)}. Das ist das grösste Grössenmass: ${eq(`${v('SX')} = ${v(`${h2(X)} mm`)}`)}`, streu(w, { mark: wo(w, X), linien: [SX(w)] })],
      [`Suche den tiefsten Punkt. Er liegt bei Stelle ${stelle(w, N)}. Das ist das kleinste Grössenmass: ${eq(`${l('SN')} = ${l(`${h2(N)} mm`)}`)}`, streu(w, { mark: wo(w, N), linien: [SX(w), SN(w)] })],
      [`Die Spanne ist der Abstand zwischen den zwei Linien: ${eq(`${m('SR')} = SX − SN = ${h2(X)} − ${h2(N)} = ${m(`${h2(R)} mm`)}`)}`, mitZeilen(streu(w, { linien: [SX(w), SN(w)], klammer: { a: X, b: N, t: `SR = ${h2(R)}` } }), [`SR = ${h2(X)} − ${h2(N)} = ${h2(R)} mm`], { resultat: true })],
      [`Kontrolle rückwärts: SN + SR = ${h2(N)} + ${h2(R)} = ${h2(X)} mm. Das ist wieder SX. Und kein Punkt liegt ausserhalb der zwei Linien.`, mitZeilen(streu(w, { linien: [SX(w), SN(w)], mark: [...wo(w, X), ...wo(w, N)] }), [`${h2(N)} + ${h2(R)} = ${h2(X)} mm`])],
    ], { falle: 'SX ist ein Messwert. SR ist ein Unterschied und darum viel kleiner.' });
  },

  m2: (p: M) => {
    const w = p.v, n = w.length, S = sum(w), A = S / n, ab = w.map((x) => x - A), pos = sum(ab.filter((x) => x > 0));
    const D = { v: A, t: `SA = ${h2(A)}`, farbe: C.M };
    return E([
      [gegGes(`${n} Messwerte in mm`, 'mittleres Grössenmass SA'), roh('m2', p)],
      ['SA ist der Durchschnitt. Stell dir vor, du gleichst alle Punkte auf eine Höhe aus. Jeder Punkt zählt dabei gleich viel, nicht nur der höchste und der tiefste.', streu(w, { mark: w.map((_, i) => i), wert: () => '' })],
      [`Zähle alle ${n} Werte zusammen: ${eq(`${w.map(h2).join(' + ')} = ${h2(S)} mm`)}`, mitZeilen(roh('m2', p), [`Summe = ${h2(S)} mm`])],
      [`Teile durch die Anzahl der Werte: ${eq(`${m('SA')} = ${h2(S)} : ${n} = ${m(`${h2(A)} mm`)}`)}`, mitZeilen(streu(w, { linien: [D] }), [`SA = ${h2(S)} : ${n} = ${h2(A)} mm`], { resultat: true })],
      ['SA muss nicht als Messwert vorkommen. Die Linie liegt so, dass sich die Abweichungen nach oben und nach unten aufheben.', streu(w, { linien: [D], abw: A })],
      [`Kontrolle in Hundertstel mm: Über der Linie zusammen +${pos}, darunter zusammen −${pos}. Beide Seiten heben sich auf, also stimmt SA.`, mitZeilen(streu(w, { linien: [D], abw: A }), [`+${pos} − ${pos} = 0`])],
    ], { falle: 'SA, SM und SD verwechseln. SA nimmt alle Werte, SM die Mitte der sortierten Reihe, SD nur SX und SN.' });
  },

  m3: (p: M) => {
    const w = p.v, X = mx(w), N = mn(w), D = (X + N) / 2, L = { v: D, t: `SD = ${h2(D)}`, farbe: C.M };
    return E([
      [gegGes(`${w.length} Messwerte in mm`, 'SD, der Mittelwert aus grösstem und kleinstem Grössenmass'), roh('m3', p)],
      ['Für SD zählen nur zwei Werte: der höchste und der tiefste Punkt. Alle anderen Punkte darfst du ignorieren.', streu(w, { mark: [...wo(w, X), ...wo(w, N)] })],
      [`Lies die zwei Werte ab: ${v(`SX = ${h2(X)} mm`)} (Stelle ${stelle(w, X)}) und ${l(`SN = ${h2(N)} mm`)} (Stelle ${stelle(w, N)}).`, streu(w, { mark: [...wo(w, X), ...wo(w, N)], linien: [SX(w), SN(w)] })],
      [`SD liegt genau in der Mitte zwischen beiden Linien: ${eq(`${m('SD')} = (${h2(X)} + ${h2(N)}) : 2 = ${h2(X + N)} : 2 = ${m(`${h2(D)} mm`)}`)}`, mitZeilen(streu(w, { linien: [SX(w, false), L, SN(w, false)] }), [`SD = (${h2(X)} + ${h2(N)}) : 2 = ${h2(D)} mm`], { resultat: true })],
      [`Kontrolle: Der Weg von SD nach oben und nach unten muss gleich sein. ${h2(X)} − ${h2(D)} = ${h2(X - D)} mm und ${h2(D)} − ${h2(N)} = ${h2(D - N)} mm. Stimmt.`, mitZeilen(streu(w, { linien: [SX(w, false), L, SN(w, false)], abw: D, mark: [...wo(w, X), ...wo(w, N)] }), [`${h2(X)} − ${h2(D)} = ${h2(X - D)}`, `${h2(D)} − ${h2(N)} = ${h2(D - N)}`])],
      [`Der Mittelwert aller Werte wäre SA. Er liegt hier bei ${mal(sum(w) / w.length / 100, 3)} mm, also nicht am gleichen Ort. Ein einziger Ausreisser verschiebt SD viel stärker als SA.`, streu(w, { linien: [L, { v: sum(w) / w.length, t: 'SA (alle)', farbe: C.R }] })],
    ]);
  },

  m4: (p: M) => {
    const w = p.v, s = sort(w), n = s.length, k = (n - 1) / 2, W = s.map(h2);
    return E([
      [gegGes(`${n} Messwerte in mm, in der Reihenfolge der Messung`, 'Median-Grössenmass SM'), roh('m4', p)],
      ['Der Median ist die Mitte der Reihe, wenn sie der Grösse nach geordnet ist. Sortiere darum zuerst von klein nach gross.', karten(W, { orig: w.map(h2), leer: true })],
      [`Sortiert: ${liste(s)}. ${new Set(s).size < n ? 'Der doppelte Wert steht zweimal in der Reihe.' : `Zähle nach: Es müssen wieder ${n} Werte sein.`}`, karten(W, { orig: w.map(h2) })],
      [`${n} ist ungerade. Darum gibt es genau einen Wert in der Mitte. Streiche von aussen her immer ein Paar: links und rechts.`, karten(W, { weg: 1 })],
      [`Nach ${k} Paaren bleibt ein Wert übrig. Das ist der Median: ${eq(`${m('SM')} = ${m(`${W[k]} mm`)}`)}`, mitZeilen(karten(W, { weg: k, an: [k] }), [`SM = ${W[k]} mm`], { resultat: true })],
      [`Kontrolle mit der Stelle: (${n} + 1) : 2 = ${(n + 1) / 2}. Der ${(n + 1) / 2}. Wert hat ${k} Werte davor und ${k} danach.`, mitZeilen(karten(W, { an: [k], seiten: true }), [`Stelle (${n} + 1) : 2 = ${(n + 1) / 2}`])],
    ], { falle: `Ohne Sortieren wäre die mittlere Messstelle ${h2(w[k])} mm. Das ist nur Zufall und nicht der Median.` });
  },

  m5: (p: M) => {
    const w = p.v, s = sort(w), n = s.length, a = n / 2 - 1, b = n / 2, W = s.map(h2), M = (s[a] + s[b]) / 2;
    return E([
      [gegGes(`${n} Messwerte in mm`, 'Median-Grössenmass SM'), roh('m5', p)],
      [`Sortiere zuerst von klein nach gross: ${liste(s)}`, karten(W, { orig: w.map(h2) })],
      [`${n} ist gerade. Streiche von aussen immer ein Paar. Am Schluss bleiben zwei Werte übrig, nicht einer.`, karten(W, { weg: a })],
      [`Die zwei mittleren Werte sind ${l(W[a])} und ${l(W[b])}. Keiner von beiden ist allein die Mitte.`, karten(W, { weg: a, an: [a, b] })],
      [`Der Median liegt genau dazwischen. Nimm den Mittelwert: ${eq(`${m('SM')} = (${W[a]} + ${W[b]}) : 2 = ${m(`${h2(M)} mm`)}`)}`, mitZeilen(karten(W, { an: [a, b], seiten: true }), [`SM = (${W[a]} + ${W[b]}) : 2 = ${h2(M)} mm`], { resultat: true })],
      [`Kontrolle: ${n / 2} Werte sind kleiner als ${h2(M)} mm und ${n / 2} Werte sind grösser. Die Reihe ist in zwei gleiche Hälften geteilt.`, streu(w, { linien: [{ v: M, t: `SM = ${h2(M)}`, farbe: C.M }], mark: wo(w, s[a]).concat(wo(w, s[b])) })],
    ]);
  },

  m6: (p: M) => {
    const w = p.v, s = sort(w), W = s.map(h2), X = s[8], N = s[0], S = sum(w), A = S / 9, D = (X + N) / 2, ab = w.map((x) => x - A), pos = sum(ab.filter((x) => x > 0));
    return E([
      [gegGes('9 Messwerte in mm', 'SX, SN, SA, SM und SD'), roh('m6', p)],
      [`Sortiere einmal. Dann kannst du drei der fünf Merkmale direkt ablesen: ${liste(s)}`, karten(W, { orig: w.map(h2) })],
      [`Rechts aussen steht der grösste, links aussen der kleinste Wert: ${v(`SX = ${h2(X)} mm`)}, ${eq(l(`SN = ${h2(N)} mm`))}`, karten(W, { an: [0, 8] })],
      [`Bei 9 Werten ist der 5. die Mitte. Er hat 4 davor und 4 danach: ${eq(m(`SM = ${W[4]} mm`))}`, mitZeilen(karten(W, { an: [4], seiten: true }), [`SM = ${W[4]} mm`], { resultat: true })],
      [`Für SA brauchst du alle Werte. Die Summe ist ${h2(S)} mm: ${eq(`${r('SA')} = ${h2(S)} : 9 = ${r(`${h2(A)} mm`)}`)}`, mitZeilen(streu(w, { linien: [{ v: A, t: `SA = ${h2(A)}`, farbe: C.R }], abw: A }), [`SA = ${h2(S)} : 9 = ${h2(A)} mm`], { resultat: true })],
      [`Für SD brauchst du nur die zwei äusseren Werte: ${eq(`${m('SD')} = (${h2(X)} + ${h2(N)}) : 2 = ${m(`${h2(D)} mm`)}`)}`, mitZeilen(streu(w, { linien: [SX(w, false), { v: D, t: `SD = ${h2(D)}`, farbe: C.M }, SN(w, false)] }), [`SD = (${h2(X)} + ${h2(N)}) : 2 = ${h2(D)} mm`], { resultat: true })],
      [`Kontrolle: SA, SM und SD müssen zwischen SN und SX liegen. Und um SA heben sich die Abweichungen auf: +${pos} und −${pos} Hundertstel.`, streu(w, { linien: [SX(w, false), { v: A, t: 'SA', farbe: C.R }, { v: s[4], t: 'SM', farbe: C.M }, { v: D, t: 'SD', farbe: C.INK }, SN(w, false)] })],
    ], { falle: 'Drei verschiedene «Mittelwerte»: SA aus allen Werten, SM aus der Mitte der sortierten Reihe, SD aus SX und SN.' });
  },

  m7: (p: { sx: number; sr: number }) => {
    const b = roh('m7', p), N = p.sx - p.sr, fertig = tausche(b, ['SN = ?', `SN = ${h2(N)}`]);
    return E([
      [gegGes(`${l(`SX = ${h2(p.sx)} mm`)}, ${l(`SR = ${h2(p.sr)} mm`)}`, `kleinstes Grössenmass ${v('SN')}`), b],
      ['Auf der Zahlengerade liegt SX rechts aussen. Die Spanne SR ist der Abstand bis zum kleinsten Wert. SN muss also links von SX liegen.', hebe(b, `SR = ${h2(p.sr)}`)],
      [`Die Formel beginnt mit SR = SX − SN. Zähle auf beiden Seiten SN dazu und ziehe SR ab: ${eq(`${v('SN')} = SX − SR`)}`, mitZeilen(b, ['SR = SX − SN', 'SN = SX − SR'])],
      [`Setze ein. Vom grössten Wert gehst du die Spanne zurück: ${eq(`${v('SN')} = ${h2(p.sx)} − ${h2(p.sr)} = ${v(`${h2(N)} mm`)}`)}`, mitZeilen(fertig, [`SN = ${h2(p.sx)} − ${h2(p.sr)} = ${h2(N)} mm`], { resultat: true })],
      [`Kontrolle: ${h2(p.sx)} − ${h2(N)} = ${h2(p.sr)} mm, das ist die gegebene Spanne. Hättest du addiert, wäre SN grösser als SX. Das geht nicht.`, mitZeilen(hebe(fertig, `SN = ${h2(N)}`), [`${h2(p.sx)} − ${h2(N)} = ${h2(p.sr)} mm`])],
    ], { falle: 'SR dazuzählen. Dann läge der «kleinste» Wert über dem grössten.' });
  },

  m8: (p: { w: number[] }) => {
    const f = (x: number) => mal(x, 1), s = [...p.w].sort((a, b) => a - b), W = s.map(f), b = roh('m8', p);
    return E([
      ['Der Kollege nimmt die dritte Karte von fünf. Prüfe zuerst: In welcher Reihenfolge liegen die Karten?', b],
      ['Lies von links nach rechts. Die Werte springen hinauf und hinunter. Das ist nur die Reihenfolge der Messung.', dazu(b, (g) => {
        const xm = (i: number) => (640 - 5 * 96 - 4 * 18) / 2 + i * 114 + 105;
        for (let i = 0; i < 4; i++) mitte(g, xm(i), 100, p.w[i + 1] > p.w[i] ? '↗' : '↘', { fill: p.w[i + 1] > p.w[i] ? C.M : ROT, 'font-weight': 700, 'font-size': 24 });
      })],
      ['Regel: Der Median ist der mittlere Wert der <b>sortierten</b> Reihe. Sonst hängt das Resultat davon ab, wo du zuerst gemessen hast.', karten(W, { orig: p.w.map(f), leer: true })],
      [`Sortiert: ${W.join(' · ')}. Jetzt ist der dritte Wert die Mitte: ${eq(m(`SM = ${W[2]}`))}`, karten(W, { orig: p.w.map(f), an: [2] })],
      [`Der Fehler: <b>Er hat die Werte nicht sortiert.</b> Sein Wert ${f(p.w[2])} hat ${s.filter((x) => x < p.w[2]).length} kleinere und ${s.filter((x) => x > p.w[2]).length} grössere Werte. Beim Median sind es 2 und 2.`, karten(W, { an: [W.indexOf(f(p.w[2]))], seiten: true, kopf: `sein Wert ${f(p.w[2])} in der sortierten Reihe` })],
      ['Der Mittelwert aller Werte wäre auch keine Korrektur. Das ist ein anderes Merkmal, nämlich SA. Der dritte Wert zu nehmen war richtig, nur in der falschen Reihe.', karten(W, { an: [2], seiten: true })],
    ]);
  },

  m9: (p: { ok: boolean; d: number; sx: number }) => {
    const b = roh('m9', p), u = p.d - 0.1, o = p.d + 0.1, S = mal(p.sx), sicht: [number, number] = [u, Math.max(o, p.sx)];
    const G = (pu: boolean, feld = 'erlaubt') => grenzen({ u: { v: u, t: mal(u) }, o: { v: o, t: mal(o) }, feld, sicht, p: pu ? [{ v: p.sx, t: `SX = ${S}`, farbe: p.ok ? C.L : ROT }] : [] });
    return E([
      [`Lies die Angabe von links nach rechts: ⌀${p.d} mit ±0,1, dann LP und SX im Oval. Gemessen ist SX = ${S} mm.`, b],
      ['LP sagt: an vielen Stellen zwischen zwei Punkten messen. SX sagt: Nimm davon den <b>grössten</b> Wert. Nur dieser wird mit den Grenzen verglichen.', hebe(b, 'LP', 'SX')],
      [`Rechne die Grenzen aus. Unten: ${eq(`${p.d} − 0,1 = ${l(`${mal(u)} mm`)}`)}, oben: ${eq(`${p.d} + 0,1 = ${l(`${mal(o)} mm`)}`)}`, G(false)],
      [`Trage SX ein. ${S} mm ist ${p.ok ? `kleiner als ${mal(o)} mm und grösser als ${mal(u)} mm` : `um ${mal(p.sx - o)} mm grösser als ${mal(o)} mm`}.`, G(true)],
      [p.ok ? 'Die Antwort: <b>Ja, SX liegt innerhalb der Grenzen.</b> Ist schon der grösste Wert klein genug, dann überschreitet auch kein anderer die obere Grenze.' : 'Die Antwort: <b>Nein, SX liegt über der oberen Grenze.</b> Das Teil ist an mindestens einer Stelle zu dick.', dazu(G(true), (s) => (p.ok ? haken : kreuz)(s, 580, 40, 1.3))],
      [p.ok ? 'Streuung und Mittelwert spielen hier keine Rolle. Dafür stünde SQ, SR oder SA in der Angabe.' : 'Dass der Mittelwert vielleicht passt, hilft nicht. Dafür müsste SA in der Angabe stehen. Hier steht SX.', hebe(b, 'SX', `Prüfung: SX = ${S} mm`)],
    ]);
  },

  m10: () => {
    const w = [2002, 1994, 2008, 1999, 2011, 1990, 2003, 1997, 2005], A = sum(w) / 9, b = roh('m10', {});
    const L = { v: A, t: `SA = ${h2(A)}`, farbe: C.M }, q = mal(sq(w) / 100, 3);
    return E([
      ['Zum Mass gehört das Zeichen SQ. Überlege: Was willst du über die neun Werte wissen? Wo sie liegen, oder wie weit sie auseinander liegen?', hebe(b, 'SQ')],
      [`Trage die Werte als Punkte auf und zeichne den Mittelwert ein: ${m(`SA = ${h2(A)} mm`)}.`, streu(w, { linien: [L] })],
      [`Jetzt die ${v('Abweichungen')}: Wie weit liegt jeder Punkt vom Mittelwert weg? SQ fasst alle diese Strecken in einer Zahl zusammen. Hier: ${eq(v(`SQ ≈ ${q} mm`))}`, streu(w, { linien: [L], abw: A })],
      ['Also beschreibt SQ <b>die Streuung der Werte um ihren Mittelwert</b>. Kleines SQ: Die Fertigung ist gleichmässig. Grosses SQ: Sie schwankt stark.', mitZeilen(streu(w, { linien: [L], abw: A }), [`SQ ≈ ${q} mm`], { resultat: true })],
      ['Der Unterschied zwischen grösstem und kleinstem Wert ist nicht SQ, sondern die Spanne SR. SR kennt nur zwei Punkte. Beide Reihen hier haben die gleiche Spanne.', zweiReihen(false)],
      ['Trotzdem streut Reihe 2 viel stärker. SR merkt das nicht, SQ schon. Darum nimmst du SQ, wenn alle Werte zählen sollen.', zweiReihen(true)],
    ]);
  },

  m50: (p: { v: number[]; n: number }) => {
    const w = p.v, n = p.n, S = sum(w), A = S / n, d = w.map((x) => Math.round((x - A) * 10)), q = sum(d.map((x) => x * x)), Q = Math.sqrt(q / (n - 1));
    const b = roh('m50', p), L = { v: A, t: `SA = ${h2(A)}`, farbe: C.M }, e = q / (n - 1);
    const tabelle = (st: 1 | 2): Bild => () => {
      const s = blatt(52 + n * 32, 'Rechentabelle');
      ['Stelle', 'Wert', 'Abweichung', 'Quadrat'].forEach((k, j) => (j < 2 + st ? mitte(s, [70, 190, 350, 530][j], 26, k, { 'font-weight': 600, fill: C.GRAU }) : null));
      w.forEach((x, i) => {
        const y = 62 + i * 32;
        if (i % 2 === 0) s.append(el('rect', { x: 14, y: y - 23, width: 612, height: 32, fill: '#eef2f7' }));
        mitte(s, 70, y, String(i + 1)); mitte(s, 190, y, h2(x), { fill: C.L });
        mitte(s, 350, y, `${vz(d[i])} µm`, { fill: C.V, 'font-weight': 600 });
        if (st > 1) mitte(s, 530, y, String(d[i] * d[i]), { 'font-weight': 600 });
      });
      return s;
    };
    return E([
      [gegGes(`${n} Messwerte in mm`, 'a) mittleres Grössenmass SA, b) Standardabweichung SQ in µm'), b],
      [`a) Zähle alle Werte zusammen und teile durch ${n}: ${eq(`${m('SA')} = ${h2(S)} : ${n} = ${m(`${h2(A)} mm`)}`)}`, mitZeilen(streu(w, { linien: [L] }), [`SA = ${h2(S)} : ${n} = ${h2(A)} mm`], { resultat: true })],
      [`b) Miss jetzt für jeden Punkt den Weg bis zur Linie SA. Das ist die ${v('Abweichung')}. Oben ist sie positiv, unten negativ.`, streu(w, { linien: [L], abw: A })],
      [`Schreibe sie in µm auf (0,01 mm = 10 µm): ${d.map(vz).join(' · ')}. Kontrolle: Zusammen gibt es 0.`, tabelle(1)],
      [`Ohne Quadrat würden sich Plus und Minus aufheben. Darum quadrierst du jede Abweichung und zählst zusammen: ${eq(`${d.map((x) => x * x).join(' + ')} = ${q} µm²`)}`, mitZeilen(tabelle(2), [`Summe = ${q} µm²`])],
      [`Teile durch n − 1, also durch ${n - 1}. Danach die Wurzel, damit wieder µm herauskommen: ${eq(`${v('SQ')} = √(${q} : ${n - 1}) = √${mal(e, 1)} = ${v(`${mal(Q, 1)} µm`)}`)}`, mitZeilen(streu(w, { linien: [L], abw: A }), [`√(${q} : ${n - 1}) = √${mal(e, 1)}`, `SQ = ${mal(Q, 1)} µm`], { resultat: true })],
      [`Kontrolle rückwärts: ${mal(Q, 1)}² · ${n - 1} ≈ ${Math.round(Math.round(Q * 10) ** 2 / 100 * (n - 1))} µm². Das ist fast die Summe ${q}, der Rest kommt vom Runden. In mm: SQ = ${mal(Q / 1000, 4)} mm.`, mitZeilen(tabelle(2), [`${mal(Q, 1)}² · ${n - 1} ≈ ${Math.round(Math.round(Q * 10) ** 2 / 100 * (n - 1))} ≈ ${q}`])],
    ], { falle: `Durch n statt durch n − 1 teilen. Dann käme ${mal(Math.sqrt(q / n), 1)} µm heraus. Am Taschenrechner die Taste σn−1 nehmen.` });
  },
};
