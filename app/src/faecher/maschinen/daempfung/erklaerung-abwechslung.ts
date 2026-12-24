// Bild-Erklärung Dämpfungselemente, «Abwechslung» (dm22–dm26): Ausschwingkurve, Messwerte, Gummi-Aufhängungen, Fallgewicht, Elastomer.
import { C, blatt, el, kraft, line, ref, txt } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { TB_GUMMI } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as H from './erklaerung-bilder';

type S = SVGSVGElement;
const G = 9.81, HOF = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const wort = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 20, 'text-anchor': 'middle', ...o });
/** Gleich oder rund, je nachdem ob die Rechnung genau aufgeht. */
const gl = (genau: number, gerundet: number) => (Math.abs(genau - gerundet) < 1e-9 ? '=' : '≈');

// ---------- dm23 ----------
type Fuss = { A0: number; q: number };
const reihe = (a: Fuss[], hl?: number): Bild => () => tabelle('Ausschlag in mm', [['Schwingung', '0', '1', '2', '3'], ...a.map((x, i) => [`Fuss ${'ABC'[i]}`, ...[0, 1, 2, 3].map((n) => fmt(x.A0 * x.q ** n, 2))])], [150, 110, 110, 110, 110], hl);

// ---------- dm24 ----------
/** Vorschläge 1 bis n im Schnitt. wort = auch die Beanspruchung, urteil = richtig/falsch. */
const vorschlag = (r: A.Beanspr[], n: number, urteil = false): Bild => dazu(() => A.dreiGummi(r), (s) => {
  s.querySelectorAll('text').forEach((t) => { if (!urteil && /^(richtig|falsch)$/.test(t.textContent ?? '')) t.remove(); });
  for (let i = n; i < 3; i++) { s.append(el('rect', { x: i * 213 + 2, y: 4, width: 212, height: 334, fill: '#fff' })); wort(s, 107 + i * 213, 160, `Vorschlag ${i + 1}`, { fill: C.GRAU }); }
});
const aufgabe24 = (m: number): Bild => () => {
  const s = blatt(250, 'Festes Teil, Gummi, Gerät');
  s.append(el('rect', { x: 150, y: 20, width: 340, height: 34, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.8 }), el('rect', { x: 230, y: 78, width: 180, height: 56, rx: 6, fill: 'none', stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '8 6' }), el('rect', { x: 230, y: 158, width: 180, height: 46, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.8 }));
  txt(s, 504, 44, 'festes Teil', { 'font-size': 20 }); wort(s, 320, 113, 'Gummi: wo?', { 'font-weight': 600 }); wort(s, 288, 188, `${m} kg`);
  kraft(s, 370, 182, 370, 240, 'F_G', 384, 236, { 'font-size': 20 });
  return s;
};

// ---------- dm26 ----------
const FALL = [{ ok: 'CO', nicht: ['NR', 'NBR', 'EPDM'], oel: true, kalt: false }, { ok: 'NR', nicht: ['NBR', 'SBR', 'CO'], oel: false, kalt: true }, { ok: 'NBR', nicht: ['NR', 'SBR', 'EPDM'], oel: true, kalt: false }];
const grad = (x: number) => (x < 0 ? `−${-x}` : `+${x}`);
/** Temperaturbereiche als Balken, senkrechte Linie = Betriebstemperatur. weg: aus welchem Grund gestrichen. */
const bereiche = (namen: string[], T: number, o: { gelb?: string[]; weg?: Record<string, string>; ok?: string; zahlen?: boolean } = {}): Bild => () => {
  const X = (t: number) => 110 + ((t + 60) / 180) * 380, n = namen.length, s = blatt(74 + n * 50, 'Anwendungstemperatur');
  namen.forEach((k, i) => {
    const z = TB_GUMMI[k], y = 44 + i * 50, weg = o.weg?.[k], gelb = o.gelb?.includes(k) || o.ok === k;
    txt(s, 12, y + 23, k, { 'font-size': 20, 'font-weight': 700 });
    s.append(el('rect', { x: X(z.von), y, width: X(z.bis) - X(z.von), height: 32, rx: 4, fill: gelb ? '#ffe27a' : weg ? '#eef1f5' : '#bcd7f2', stroke: C.INK, 'stroke-width': 1.5 }));
    if (o.zahlen !== false) { const a = X(T) - X(z.von), b = X(z.bis) - X(T); const eng = a > -2 && a < 58; txt(s, X(z.von) + (eng ? -6 : 8), y + 23, grad(z.von), { 'font-size': 20, 'text-anchor': eng ? 'end' : 'start' }); txt(s, b > -2 && b < 60 ? X(T) - 6 : X(z.bis) - 8, y + 23, grad(z.bis), { 'font-size': 20, 'text-anchor': 'end' }); }
    if (weg || o.ok === k) txt(s, 634, y + 23, weg ?? 'passt', { 'font-size': 20, 'text-anchor': 'end', 'font-weight': 600, fill: weg ? '#b3261e' : C.M });
  });
  line(s, X(T), 34, X(T), 46 + n * 50, { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '9 5' });
  wort(s, Math.max(X(T), 60), 26, `${grad(T)} °C`, { fill: C.V, 'font-weight': 700 });
  txt(s, 12, 66 + n * 50, 'Bereich in °C', { 'font-size': 20, fill: C.GRAU });
  return s;
};

export const ABWECHSLUNG_S: SchrittMap = {
  dm22: (p: { A0: number; q: number; T: number }) => {
    const T = fmt(p.T, 1), n = 1 / p.T, q = fmt(p.q, 2), A1 = p.A0 * p.q, A2 = A1 * p.q, A6 = p.A0 * p.q ** 6, qx = Math.abs(p.q * 100 - Math.round(p.q * 100)) < 1e-9 ? q : `(${fmt(A1, 0)} : ${p.A0})`, g = (x: number) => fmt(x, 1);
    const roh: Bild = () => A.ausschwingen(p), voll: Bild = () => A.ausschwingen({ ...p, hilfe: true });
    const X = (i: number) => 84 + 130 * i, Y = (y: number) => 220 - 8.5 * y;
    const punkte = (k: number, mass: boolean): Bild => dazu(roh, (s) => {
      for (let i = 0; i <= k; i++) s.append(el('circle', { cx: X(i), cy: Y(p.A0 * p.q ** i), r: 7, fill: C.R, stroke: '#fff', 'stroke-width': 1.5 }));
      if (mass) { for (const i of [0, 1]) line(s, X(i), Y(0), X(i), 390, { stroke: C.INK, 'stroke-width': 1.2 }); line(s, X(0), 384, X(1), 384, { 'stroke-width': 1.8, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); txt(s, X(1) + 10, 384, `T = ${T} s`, { 'font-size': 20, fill: C.L, 'font-weight': 700, ...HOF }); }
    });
    return E([
      [gegGes('Diagramm: Ausschlag y über der Zeit t', `T, f, q = ${l('A_1')} : ${l('A_0')}, ${l('A_6')}`), roh],
      ['Lies zuerst die Teilung. Ein kleines Kästchen in y ist 2 mm. Die Zahlen unten sind Sekunden. Der erste Berg liegt bei t = 0.', H.feld(roh, 26, 40, 74, 366)],
      [`a) Eine volle Schwingung geht von Berg zu Berg. Der zweite Berg liegt bei ${T} s. Also <b>T = ${T} s</b>. Bis zum Tal wäre es nur die halbe Schwingung.`, punkte(1, true)],
      [`b) f zählt die Schwingungen in einer Sekunde. Wie oft passt T in 1 s? ${eq(`f = 1 : ${T} s = ${fmt(n, 2)} 1/s`)}.`, res(punkte(1, true), `f = 1 : ${T} s = ${fmt(n, 2)} 1/s`)],
      [`c) Geh von jedem Berg waagrecht nach links zur Skala. Du liest ${l(`A_0 = ${p.A0} mm`)} und ${l(`A_1 ≈ ${g(A1)} mm`)}.`, dazu(voll, (s) => { s.querySelectorAll('text').forEach((t) => { if (/^A2/.test(t.textContent!.replace(/\u200b/g, ''))) t.remove(); }); line(s, X(0), Y(A1), X(1), Y(A1), { stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '7 5' }); })],
      [`c) Welcher Anteil bleibt? Neuer Ausschlag durch alten: ${eq(`q = ${g(A1)} : ${p.A0} ${gl(A1 / p.A0, Number(p.q.toFixed(2)))} ${q}`)}.`, res(H.ausschlag([p.A0, A1], { zeig: [[0, `${p.A0} mm`], [1, `${g(A1)} mm`]], gelb: 1 }), `q = ${g(A1)} : ${p.A0} ${gl(A1 / p.A0, Number(p.q.toFixed(2)))} ${q}`)],
      [`d) Jede Schwingung lässt wieder den gleichen Anteil übrig. Sechs Schwingungen heisst sechsmal mal q: ${eq(`${l('A_6')} = ${p.A0} mm · ${qx}⁶ ≈ ${l(`${fmt(A6, 2)} mm`)}`)}.`, res(H.ausschlag(Array.from({ length: 7 }, (_, i) => p.A0 * p.q ** i), { zeig: [[0, `${p.A0} mm`], [6, `${fmt(A6, 2)} mm`]], gelb: 6 }), `A_6 = ${p.A0} mm · ${qx}⁶ ≈ ${fmt(A6, 2)} mm`)],
      [`Kontrolle am dritten Berg: Er müsste ${eq(`${g(A1)} mm · ${q} ${gl(A1 * Number(p.q.toFixed(2)), Number(A2.toFixed(1)))} ${g(A2)} mm`)} hoch sein. Im Diagramm stimmt das. Der Anteil bleibt also wirklich gleich.`, voll],
    ]);
  },

  dm23: (p: { f: Fuss[] }) => {
    const idx = (c: (a: number, b: number) => boolean) => p.f.reduce((b, x, i) => (c(x.q, p.f[b].q) ? i : b), 0), b = idx((a, c) => a < c), s = idx((a, c) => a > c), m = 3 - b - s;
    const F = p.f[m], w: number[] = [F.A0]; while (w[w.length - 1] >= 1) w.push(w[w.length - 1] * F.q);
    const n = w.length - 1, z = (x: number) => fmt(x, 2), N = (i: number) => `Fuss ${'ABC'[i]}`, kurve: Bild = () => A.abklingen(p.f.map((x, i) => ({ n: 'ABC'[i], ...x })));
    return E([
      [gegGes('grösster Ausschlag jeder Schwingung für drei Füsse', `q für A, B und C, der beste Fuss, Schwingungen bis unter 1 mm bei ${N(m)}`), reihe(p.f)],
      ['Vergleiche nicht die Ausschläge selbst. Die Stösse waren verschieden stark. Vergleiche, welcher <b>Anteil</b> nach einer Schwingung übrig bleibt.', H.feld(reihe(p.f), 158, 3, 224, 156)],
      ...p.f.map((x, i): [string, Bild] => [`${'abc'[i]}) ${N(i)}: Wert bei 1 durch Wert bei 0. ${eq(`q = ${z(x.A0 * x.q)} : ${x.A0} = ${z(x.q)}`)}. ${i === 0 ? 'Es bleiben' : 'Hier bleiben'} ${fmt(x.q * 100, 0)} %.`, res(reihe(p.f, i + 1), `q = ${z(x.A0 * x.q)} : ${x.A0} = ${z(x.q)}`)]),
      [`d) Kleines q heisst: Es bleibt wenig übrig, die Bewegung stirbt schnell ab. Das kleinste q hat <b>${N(b)}</b>. ${N(s)} täuscht. Er beginnt klein, schwingt aber am längsten nach.`, kurve],
      [`e) Rechne bei ${N(m)} mit q weiter: ${w.slice(3).map((x, i) => `nach ${i + 3} sind es ${z(x)} mm`).join(', ')}. Erst nach <b>${n} Schwingungen</b> ist er unter 1 mm.`, res(H.ausschlag(w, { zeig: w.map((x, i): [number, string] => [i, z(x)]), gelb: n }), `nach ${n}: ${z(w[n])} mm < 1 mm`)],
      [`Kontrolle für ${N(m)} mit anderen Spalten: ${eq(`q = ${z(w[2])} : ${z(w[1])} ${gl(Number(w[2].toFixed(2)) / Number(w[1].toFixed(2)), F.q)} ${z(F.q)}`)}. Der Anteil ist wieder gleich. Darum darfst du damit weiterrechnen.`, H.feld(reihe(p.f, m + 1), 268, 3, 224, 156)],
    ]);
  },

  dm24: (p: { r: A.Beanspr[]; m: number }) => {
    const z = p.r.indexOf('zug') + 1, T: Record<A.Beanspr, string> = {
      zug: 'Der Gummi klebt zwischen Decke und Gerät. Senkt sich das Gerät, gehen die Platten auseinander. Der Gummi wird länger: <b>Zug</b>.',
      druck: 'Der Gummi liegt <b>auf</b> dem Träger. Das Gerät zieht den Bolzenkopf nach unten. Kopf und Träger kommen sich näher, der Gummi wird kürzer: <b>Druck</b>. Das gilt, obwohl das Gerät hängt.',
      schub: 'Die äusseren Platten bleiben stehen. Die mittlere gleitet mit dem Gerät nach unten. Der Gummi dazwischen wird schief: <b>Schub</b>.',
    };
    return E([
      [gegGes(`Gerät mit ${p.m} kg, drei Vorschläge in Worten`, 'Skizze im Schnitt, Beanspruchung des Gummis, falscher Vorschlag'), aufgabe24(p.m)],
      ['Zeichne zuerst das feste Teil, dann den Gummi, dann das Gerät. Lass das Gerät in Gedanken 5 mm sinken. Wird der Gummi kürzer, schief oder länger?', H.last(undefined, false)],
      ...p.r.map((a, i): [string, Bild] => [`${'abc'[i]}) Vorschlag ${i + 1}: ${T[a]}`, vorschlag(p.r, i + 1)]),
      [`d) Falsch ist <b>Vorschlag ${z}</b>. Auf Zug öffnen sich kleine Risse im Gummi. Reisst er oder löst sich die Klebung, fällt das Gerät herunter. Druck und Schub verträgt Gummi gut.`, vorschlag(p.r, 3, true)],
    ]);
  },

  dm25: (p: { m: number; h: number; s: number; s2: number }) => {
    const H1 = p.h + p.s, H2 = p.h + p.s2, me = (x: number) => fmt(x / 1000, 3), W1 = (p.m * G * H1) / 1000, W2 = (p.m * G * H2) / 1000, F1 = (W1 / p.s) * 1000, F2 = (W2 / p.s2) * 1000;
    const g1 = (x: number) => fmt(x, 1), g0 = (x: number) => fmt(x, 0), b: Bild = () => A.fallgewicht({ h: `h = ${p.h}`, s: `s = ${p.s}`, m: `${p.m} kg` });
    const kw = (o: { F: string; W: string; s2?: string; F2?: string }) => H.kraftWeg({ s: `${p.s} mm`, ...o });
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`h = ${p.h} mm`)}, Hub ${l(`s = ${p.s} mm`)}, harter Anschlag ${l(`${p.s2} mm`)}, g = 9,81 m/s²`, `ganze Höhe, ${v('W')}, ${f('F')} am Dämpfer, ${f('F')} am harten Anschlag`), nurBis(b, 'mass')],
      [`a) Vergleiche mit deiner Skizze. Nach der Berührung sinkt das Gewicht noch um den Hub weiter. Beide Stücke zählen: ${eq(`${p.h} + ${p.s} = ${l(`${H1} mm`)}`)}.`, res(hebe(b, `h = ${p.h}`, `s = ${p.s}`), `${p.h} mm + ${p.s} mm = ${H1} mm`)],
      [`Für die Energie brauchst du Meter: ${eq(`${H1} mm = ${me(H1)} m`)}. Denn 1 N · 1 m ist 1 J.`, mitZeilen(b, [`${H1} mm = ${me(H1)} m`])],
      [`b) Das Gewicht gibt über die ganze Höhe Energie ab. Der Dämpfer nimmt alles auf: ${eq(`${v('W')} = ${p.m} · 9,81 · ${me(H1)} ≈ ${v(`${g1(W1)} J`)}`)}.`, res(b, `W = ${p.m} · 9,81 · ${me(H1)} ≈ ${g1(W1)} J`)],
      [`c) Gebremst wird nur auf dem Hub: ${eq(`${f('F')} = ${v('W')} : ${l('s')}`)}. Setz W als Produkt ein, dann rundest du nur einmal: ${eq(`${f('F')} = ${p.m} · 9,81 · ${H1} : ${p.s} ≈ ${f(`${g0(F1)} N`)}`)}. Beide Wege in mm, das kürzt sich.`, res(kw({ F: 'F', W: `W ≈ ${g1(W1)} J` }), `F = ${p.m} · 9,81 · ${H1} : ${p.s} ≈ ${g0(F1)} N`)],
      [`d) Der Anschlag gibt nur ${p.s2} mm nach. Die Höhe ist jetzt ${eq(`${p.h} + ${p.s2} = ${l(`${H2} mm`)}`)}. Gebremst wird nur auf ${p.s2} mm: ${eq(`${f('F')} = ${p.m} · 9,81 · ${H2} : ${p.s2} ≈ ${f(`${g0(F2)} N`)}`)}.`, res(kw({ F: `${g0(F1)} N`, W: 'mit Dämpfer', s2: `${p.s2} mm`, F2: `${g0(F2)} N` }), `F = ${p.m} · 9,81 · ${H2} : ${p.s2} ≈ ${g0(F2)} N`)],
      [`Kontrolle rückwärts: Kraft mal Bremsweg muss die Energie geben. ${eq(`${g0(F1)} N · ${me(p.s)} m ≈ ${g1((Math.round(F1) * p.s) / 1000)} J`)}. Das passt zu b). Der harte Anschlag bekommt rund ${g0(F2 / F1)}-mal so viel Kraft. Warnung: Nie unter ein angehobenes Gewicht greifen.`, kw({ F: `${g0(F1)} N`, W: `W ≈ ${g1(W1)} J`, s2: `${p.s2} mm`, F2: `${g0(F2)} N` })],
    ]);
  },

  dm26: (p: { i: number; T: number }) => {
    const Z = FALL[p.i], TB = TB_GUMMI, alle = Object.keys(TB).filter((k) => k === Z.ok || Z.nicht.includes(k)), w = (k: string) => (Z.kalt ? TB[k].von : TB[k].bis), wz = Z.kalt ? 'tiefste' : 'höchste';
    const zukurz = (k: string) => (Z.kalt ? p.T < TB[k].von : p.T > TB[k].bis), kurz = Z.nicht.filter(zukurz), rest = Z.nicht.filter((k) => !zukurz(k));
    const weg: Record<string, string> = Object.fromEntries(kurz.map((k) => [k, Z.kalt ? 'zu kalt' : 'zu heiss'])), wegOel = Object.fromEntries(rest.map((k) => [k, 'Öl schadet']));
    const liste = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} und ${a[a.length - 1]}` : a[0]);
    const O = rest.length ? [[`Übrig sind ${liste([Z.ok, ...rest])}. Jetzt zählt das Öl. ${rest.map((k) => `${k} ist ${TB[k].oel}`).join('. ')}. ${liste(rest)} ${rest.length > 1 ? 'fallen' : 'fällt'} auch weg, obwohl die Temperatur passt.`, bereiche(alle, p.T, { weg: { ...weg, ...wegOel } })] as [string, Bild]] : [];
    return E([
      [gegGes(`Betrieb bis ${grad(p.T)} °C, ${Z.oel ? 'mit Öl' : 'ohne Öl'}`, `${wz} Temperatur von NR und NBR, passender Werkstoff`), bereiche(['NR', 'NBR'], p.T, { zahlen: false })],
      [`a) Suche im Tabellenbuch die Zeile NR, Naturkautschuk. Der Bereich geht von ${grad(TB.NR.von)} bis ${grad(TB.NR.bis)} °C. Die ${wz} Temperatur ist <b>${grad(w('NR'))} °C</b>.`, bereiche(['NR', 'NBR'], p.T, { gelb: ['NR'] })],
      [`b) Die Zeile NBR geht von ${grad(TB.NBR.von)} bis ${grad(TB.NBR.bis)} °C. Die ${wz} Temperatur ist <b>${grad(w('NBR'))} °C</b>. Verwechsle die beiden Zeilen nicht.`, bereiche(['NR', 'NBR'], p.T, { gelb: ['NBR'] })],
      [`c) Prüfe zuerst die Temperatur. Der Balken muss über die Linie bei ${grad(p.T)} °C reichen. Bei ${liste(kurz)} reicht er nicht. ${kurz.length > 1 ? 'Sie fallen' : 'Er fällt'} weg.`, bereiche(alle, p.T, { weg })],
      ...O,
      [`c) Es bleibt <b>${Z.ok}</b>: Der Bereich ${grad(TB[Z.ok].von)} bis ${grad(TB[Z.ok].bis)} °C deckt ${grad(p.T)} °C ab. ${Z.oel ? `Und ${Z.ok} ist ${TB[Z.ok].oel}.` : `${Z.ok} ist zwar ${TB[Z.ok].oel}. Hier gibt es aber kein Öl, darum stört das nicht.`}`, bereiche(alle, p.T, { weg: { ...weg, ...wegOel }, ok: Z.ok })],
      [`Kontrolle: Wie viel Reserve bleibt? Zwischen ${grad(p.T)} °C und ${grad(w(Z.ok))} °C liegen noch ${Math.abs(w(Z.ok) - p.T)} °C. ${Z.oel ? 'Ein Gummi nur nach der Temperatur zu wählen, wäre falsch. Öl lässt ungeeigneten Gummi aufquellen.' : 'Unter der tiefsten Temperatur wird Gummi hart und dämpft nicht mehr.'}`, bereiche([Z.ok], p.T, { ok: Z.ok })],
    ]);
  },
};
