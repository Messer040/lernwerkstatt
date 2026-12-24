// Bild-Erklärung Pressverband, «Abwechslung» (pv47–pv51): H8/u8 aus dem Tabellenbuch, Messprotokoll, warme Buchse, Kennlinie, Doppellasche.
import { C, el, line } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { linien, type P } from '../../mathe/diagramme/bilder';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { H8U8, hu, RINGE } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as B from './bilder';
import * as H from './erklaerung-bilder';

const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const g0 = (x: number) => fmt(x, 0), g1 = (x: number) => fmt(x, 1), g3 = (x: number) => fmt(x, 3);
const gl = (x: number, st: number) => (Math.abs(x - Number(x.toFixed(st))) < 1e-9 ? '=' : '≈');
const mm3 = (N: number, um: number) => (N + um / 1000).toFixed(3).replace('.', ',');

// ---------- pv48 ----------
/** Übermass der fünf Paare als Balken, grünes Band = erlaubt 20 bis 60 µm. zeig = so viele Paare sind schon gerechnet. */
const paare = (u: number[], o: { zeig?: number; schlecht?: number; gelb?: number[] } = {}): Bild => H.bild(286, 'Übermass der fünf Paare', (s) => {
  const X = (x: number) => 110 + x * 6, n = o.zeig ?? 5;
  s.append(el('rect', { x: X(20), y: 34, width: X(60) - X(20), height: 214, fill: '#d3ecd9' }));
  for (const g of [20, 60]) { line(s, X(g), 34, X(g), 254, { stroke: C.M, 'stroke-width': 2.4, 'stroke-dasharray': '8 5' }); H.wort(s, X(g), 278, `${g} µm`, { 'font-size': 20, fill: C.M, 'font-weight': 600 }); }
  H.wort(s, X(40), 24, 'erlaubt', { 'font-size': 20, fill: C.M });
  u.forEach((x, i) => {
    const y = 42 + i * 41; H.wort(s, 12, y + 23, `Paar ${i + 1}`, { 'font-size': 20, 'text-anchor': 'start', 'font-weight': 600 });
    if (i >= n) { H.wort(s, X(3), y + 23, '?', { 'font-size': 20, 'text-anchor': 'start', fill: C.GRAU }); return; }
    const bad = o.schlecht === i;
    s.append(el('rect', { x: X(0), y, width: x * 6, height: 30, fill: bad ? '#f6c9c4' : o.gelb?.includes(i) ? '#ffe27a' : '#bcd7f2', stroke: C.INK, 'stroke-width': 1.6 }));
    H.wort(s, 634, y + 23, `${x}`, { 'font-size': 20, 'text-anchor': 'end', 'font-weight': 700, fill: bad ? H.ROT : C.L });
  });
  line(s, X(0), 34, X(0), 254, { 'stroke-width': 2.4 });
});

// ---------- pv50 ----------
const kenn = (r: { d: number; dt: number }, punkt?: { x: number; y: number; tx: string; ty: string }): Bild => () => linien({
  titel: 'Durchmesseränderung beim Erwärmen', x: { max: 250, schritt: 50, zeichen: 'Δt', einheit: 'K' }, y: { max: 0.6, schritt: 0.1, zeichen: 'Δd', einheit: 'mm', d: 1, teil: 2 },
  kurven: [{ pts: [[0, 0], [r.dt, 0.5]] as P[] }], punkte: punkt ? [{ ...punkt, ablesen: true, farbe: C.R }] : [],
});
const alphas = (gelb: number): Bild => H.bild(236, 'Längenausdehnung im Vergleich', (s) => RINGE.forEach((r, i) => {
  const y = 14 + i * 54, an = i === gelb;
  H.wort(s, 12, y + 26, r.w, { 'font-size': 20, 'text-anchor': 'start', 'font-weight': an ? 700 : 400 });
  s.append(el('rect', { x: 200, y, width: r.a * 14, height: 38, fill: an ? '#ffe27a' : '#fde2cc', stroke: C.INK, 'stroke-width': 1.6 }));
  H.wort(s, 210 + r.a * 14, y + 26, g1(r.a), { 'font-size': 20, 'text-anchor': 'start', fill: C.V, 'font-weight': 600 });
}));

export const ABWECHSLUNG_S: SchrittMap = {
  pv47: (p: { N: number }) => {
    const z = hu(p.N), k = z.ei - z.ES, at = H8U8.indexOf(z), von = Math.min(Math.max(at - 1, 0), H8U8.length - 3), tw = z.es - z.ei;
    const tab: Bild = () => tabelle('Abmasse in µm', [['⌀ in mm', 'H8', 'u8'], ...H8U8.slice(von, von + 3).map((q) => [`über ${q.von} bis ${q.bis}`, `+${q.ES} / 0`, `+${q.es} / +${q.ei}`])], [230, 160, 190], at - von + 1);
    const b = (o: { g?: string; k?: string } = {}): Bild => () => B.uebermassFelder({ B: [0, z.ES], W: [z.ei, z.es], n: p.N, nameB: 'Bohrung H8', nameW: 'Welle u8', ...o });
    const g = `Ü_g = ${z.es}`;
    return E([
      [gegGes(`Passung ⌀${p.N} H8/u8, Bohrung im Zahnkranz, «Welle» ist der Radkörper`, `ES, es, ei, ${l('Ü<sub>g</sub>')}, ${l('Ü<sub>k</sub>')}`), H.gefuegt({ namen: ['Radkörper', 'Zahnkranz'] })],
      [`Suche im Tabellenbuch die Zeile zu ⌀${p.N}. Das ist «über ${z.von} bis ${z.bis}». Die obere Zahl gehört noch zum Bereich. Bei jedem Feld steht oben das obere Abmass, unten das untere.`, tab],
      [`a) H8 sitzt direkt auf der Nulllinie. Das untere Abmass EI ist 0, das obere ist <b>ES = +${z.ES} µm</b>.`, hebe(b(), `+${z.ES}`)],
      [`b) und c) u8 liegt weit über der Nulllinie: <b>es = +${z.es} µm</b> und <b>ei = +${z.ei} µm</b>. Die beiden Felder berühren sich nicht. Die Welle ist also immer dicker als die Bohrung.`, hebe(b(), `+${z.es}`, `+${z.ei}`)],
      [`d) Am engsten wird es mit der dicksten Welle und der kleinsten Bohrung: ${eq(`${l('Ü<sub>g</sub>')} = ${z.es} − 0 = ${l(`${z.es} µm`)}`)}.`, res(b({ g }), `Ü_g = ${z.es} − 0 = ${z.es} µm`)],
      [`e) Am lockersten wird es mit der dünnsten Welle und der grössten Bohrung: ${eq(`${l('Ü<sub>k</sub>')} = ${z.ei} − ${z.ES} = ${l(`${k} µm`)}`)}. Auch dann hält der Zahnkranz noch.`, res(b({ g, k: `Ü_k = ${k}` }), `Ü_k = ${z.ei} − ${z.ES} = ${k} µm`)],
      [`Kontrolle: Zwischen Ü<sub>g</sub> und Ü<sub>k</sub> liegen genau beide Toleranzen. ${eq(`${z.es} − ${k} = ${z.es - k} µm`)}. Bohrung und Welle zusammen: ${eq(`${z.ES} + ${tw} = ${z.ES + tw} µm`)}. Das ist gleich viel.`, b({ g, k: `Ü_k = ${k}` })],
    ]);
  },

  pv48: (p: { N: number; b: number[]; u: number[] }) => {
    const s = p.u.findIndex((x) => x < 20 || x > 60), mi = Math.min(...p.u), ma = Math.max(...p.u), gm = Math.max(...p.u.filter((_, i) => i !== s)), dd = gm + 40, dt = dd / 1000 / (0.0000119 * p.N), im = p.u.indexOf(gm), t = Math.round(dt);
    const tab: Bild = () => tabelle('Messprotokoll', [['Paar', 'Bohrung', 'Welle'], ...p.b.map((b, i) => [`${i + 1}`, mm3(p.N, b), mm3(p.N, b + p.u[i])])], [100, 200, 200]);
    const bal = (n: number) => H.balken([{ v: gm, t: `Übermass ${gm} µm` }, { v: 40, t: 'Spiel 40 µm' }], `Δd = ${dd} µm`, n);
    return E([
      [gegGes(`fünf Paare mit Messwerten, erlaubt ${l('20 bis 60 µm')} Übermass, ${l('40 µm')} Spiel beim Aufschieben, ⌀${p.N} mm`, `kleinstes und grösstes ${l('Ü')}, das falsche Paar, ${v('Δt')}`), tab],
      [`Rechne für jedes Paar Welle minus Bohrung. Paar 1: ${eq(`${mm3(p.N, p.b[0] + p.u[0])} − ${mm3(p.N, p.b[0])} = ${(p.u[0] / 1000).toFixed(3).replace('.', ',')} mm`)}. Das sind ${l(`${p.u[0]} µm`)}, denn 1 mm ist 1000 µm.`, paare(p.u, { zeig: 1, gelb: [0] })],
      [`a) und b) So bekommst du alle fünf: ${p.u.join(', ')} µm. Das kleinste ist <b>${mi} µm</b>, das grösste ist <b>${ma} µm</b>.`, paare(p.u, { gelb: [p.u.indexOf(mi), p.u.indexOf(ma)] })],
      [`c) Erlaubt ist nur das grüne Feld. <b>Paar ${s + 1}</b> liegt mit ${p.u[s]} µm draussen. ${p.u[s] < 20 ? 'Es ist zu wenig, das Rad könnte rutschen.' : 'Es ist zu viel, die Nabe könnte reissen.'} Schau nicht nur auf die Bohrung, sondern auf den Unterschied.`, paare(p.u, { schlecht: s })],
      [`d) Alle guten Räder werden gleich warm. Das engste bestimmt: Paar ${im + 1} mit ${gm} µm. Dazu kommt das Spiel: ${eq(`${l('Δd')} = ${gm} + 40 = ${l(`${dd} µm`)}`)}. Das sind ${eq(`${g3(dd / 1000)} mm`)}.`, bal(2)],
      [`d) Stell nach Δt um und setz alles in mm ein: ${eq(`${v('Δt')} = ${g3(dd / 1000)} : (0,0000119 · ${p.N}) ≈ ${v(`${g0(dt)} K`)}`)}. Das ist der Unterschied, nicht die Temperatur im Ofen.`, res(H.skala({ von: 20, bis: 20 + t, tv: '20 °C', tb: `${20 + t} °C`, dt: `Δt ≈ ${g0(dt)} K` }), `Δt = ${g3(dd / 1000)} : (0,0000119 · ${p.N}) ≈ ${g0(dt)} K`)],
      [`Kontrolle: So viel wächst die Bohrung: ${eq(`0,0000119 · ${p.N} mm · ${t} K ≈ ${g3(0.0000119 * p.N * t)} mm`)}. Das reicht für Übermass und Spiel. Warnung: Heisse Teile nur mit Schutzhandschuhen und Zange anfassen.`, H.kreisWachs({ d: `⌀${p.N}`, dd: `+ ${g3(dd / 1000)} mm`, teil: 'Bohrung im Rad', loch: true })],
    ]);
  },

  pv49: (p: { d: number; t: number; u: number }) => {
    const dt = p.t - 20, al = 0.0238 * p.d * dt, st = 0.0119 * p.d * dt, rest = p.u - al + st, D0 = p.u / (0.0119 * p.d), a4 = fmt(al / 1000, 5), s4 = fmt(st / 1000, 5), z2 = (x: number) => fmt(x, 2), m2 = (x: number) => z2(x).replace('-', '−'), pk = 0.0119 * p.d;
    const Al = Number(al.toFixed(2)), St = Number(st.toFixed(2)), zeig = p.u - Al + St;
    const b = (o: { a?: string; i?: string; r?: string } = {}): Bild => () => A.buchseWarm({ d: `⌀${p.d}`, aussen: o.a ?? 'wächst', innen: o.i ?? 'wächst', rest: o.r ?? '' });
    const voll = { a: `+${z2(al)} µm`, i: `+${z2(st)} µm` };
    return E([
      [gegGes(`⌀${p.d} mm, Übermass ${l(`${p.u} µm`)} bei 20 °C, Betrieb bei ${v(`${p.t} °C`)}`, `α_l von Aluminium, ${l('Δd')} beider Teile, Übermass warm, Temperatur bei Übermass 0`), nurBis(b(), 'mass')],
      ['a) Suche im Tabellenbuch die Spalte α_l. Aluminium hat <b>23,8 · 10⁻⁶ 1/K</b>, das ist 0,0000238 1/K. Unlegierter Stahl hat 0,0000119 1/K. Aluminium wächst also doppelt so viel.', b({ a: 'α_l = 0,0000238 1/K', i: 'α_l = 0,0000119 1/K' })],
      [`Es zählt nur der Unterschied zur Montage: ${eq(`${v('Δt')} = ${p.t} − 20 = ${v(`${dt} K`)}`)}.`, H.skala({ von: 20, bis: p.t, tv: '20 °C', tb: `${p.t} °C`, dt: `Δt = ${dt} K` })],
      [`b) Auch ein Loch wird beim Erwärmen grösser, wie ein voller Zylinder: ${eq(`${l('Δd')} = 0,0000238 · ${p.d} · ${dt} ${gl(al / 1000, 5)} ${a4} mm`)}. Das sind ${l(`${z2(al)} µm`)}.`, hebe(b({ a: voll.a }), voll.a)],
      [`c) Die Buchse wächst mit: ${eq(`${l('Δd')} = 0,0000119 · ${p.d} · ${dt} ${gl(st / 1000, 5)} ${s4} mm`)}. Das sind ${l(`${z2(st)} µm`)}.`, hebe(b(voll), voll.i)],
      [`d) Das Loch läuft der Buchse davon. Das nimmt Übermass weg, die Buchse gibt etwas zurück: ${eq(`${p.u} − ${z2(al)} + ${z2(st)} ${Math.abs(zeig - Number(rest.toFixed(2))) < 1e-9 ? '=' : '≈'} ${l(`${m2(rest)} µm`)}`)}. ${rest > 0 ? 'Die Buchse hält noch, aber schwächer als kalt.' : 'Minus heisst Spiel. Die Buchse sitzt lose.'}`, b({ ...voll, r: `Übermass: ${p.u} µm kalt, ${m2(rest)} µm bei ${p.t} °C` })],
      [`e) Übermass 0 heisst: Der Unterschied der beiden Δd ist genau ${p.u} µm. Es zählt der Unterschied der α_l: ${eq(`0,0000238 − 0,0000119 = 0,0000119 1/K`)}. Also ${eq(`${v('Δt')} = ${g3(p.u / 1000)} : (0,0000119 · ${p.d}) ≈ ${g1(D0)} K`)}.`, mitZeilen(b(), [`Δt = ${g3(p.u / 1000)} : (0,0000119 · ${p.d}) ≈ ${g1(D0)} K`])],
      [`e) Die Temperatur beginnt bei 20 °C: ${eq(`${v('t')} = 20 + ${g1(D0)} ≈ ${v(`${g0(20 + D0)} °C`)}`)}. ${rest > 0 ? 'Der Betrieb liegt darunter, darum hält die Buchse.' : 'Der Betrieb liegt darüber, darum ist die Buchse lose.'}`, res(H.skala({ von: 20, bis: Math.round(20 + D0), tv: '20 °C', tb: `${g0(20 + D0)} °C`, dt: `Δt ≈ ${g1(D0)} K` }), `t = 20 + ${g1(D0)} ≈ ${g0(20 + D0)} °C`)],
      [`Kontrolle: Pro Kelvin gehen ${eq(`0,0119 · ${p.d} = ${g3(pk)} µm`)} Übermass verloren. Bei ${dt} K sind das ${eq(`${dt} · ${g3(pk)} = ${z2(dt * pk)} µm`)}. ${eq(`${p.u} − ${z2(dt * pk)} = ${m2(rest)} µm`)}, wie in d).`, b({ ...voll, r: `${p.u} − ${z2(dt * pk)} = ${m2(rest)} µm` })],
    ]);
  },

  pv50: (p: { i: number; u: number; s: number }) => {
    const r = RINGE[p.i], a = (0.5 / (r.d * r.dt)) * 1e6, dd = (p.u + p.s) / 1000, dt = (dd / 0.5) * r.dt, D2 = fmt(dd, 2), T = g0(dt);
    const p1 = { x: r.dt, y: 0.5, tx: `${r.dt}`, ty: '0,5' }, p2 = { x: dt, y: dd, tx: T, ty: D2 }, nah = RINGE.filter((q) => q !== r).sort((x, y) => Math.abs(x.a - a) - Math.abs(y.a - a))[0];
    return E([
      [gegGes(`Bohrung ${l(`d_1 = ${r.d} mm`)} bei 20 °C, Kennlinie, Übermass ${l(`${p.u} µm`)}, Spiel ${l(`${p.s} µm`)}`, `${l('Δd')} bei ${r.dt} K, α_l, Werkstoff, Temperatur des Rings`), kenn(r)],
      [`a) Geh unten zu ${r.dt} K, dann senkrecht hinauf zur Linie. Von dort waagrecht nach links: ${l('Δd = 0,5 mm')}.`, kenn(r, p1)],
      [`b) Ein grosser Ring wächst mehr als ein kleiner. Darum teilst du auch durch den Durchmesser: ${eq(`α_l = ${l('Δd')} : (${l('d_1')} · ${v('Δt')})`)}.`, H.kreisWachs({ d: `⌀${r.d}`, dd: '+ 0,5 mm', teil: `bei Δt = ${r.dt} K`, loch: true })],
      [`b) Setz ein: ${eq(`α_l = 0,5 : (${r.d} · ${r.dt}) ≈ ${g1(a)} · 10⁻⁶ 1/K`)}. Der Rechner zeigt ${(a / 1e6).toFixed(7).replace('.', ',')}. Rück das Komma sechs Stellen nach rechts.`, res(kenn(r, p1), `α_l = 0,5 : (${r.d} · ${r.dt}) ≈ ${g1(a)} · 10⁻⁶ 1/K`)],
      [`c) Such diesen Wert im Tabellenbuch, Spalte α_l. ${g1(r.a)} gehört zu <b>${r.w}</b>. Am nächsten liegt sonst ${nah.w} mit ${g1(nah.a)}. Das passt schlechter.`, alphas(p.i)],
      [`d) Der Ring muss das Übermass und das Spiel überwinden: ${eq(`${l('Δd')} = ${p.u} + ${p.s} = ${l(`${p.u + p.s} µm`)}`)}. Das sind ${D2} mm.`, H.balken([{ v: p.u, t: `Übermass ${p.u} µm` }, { v: p.s, t: `Spiel ${p.s} µm` }], `Δd = ${D2} mm`)],
      [`d) Lies jetzt umgekehrt: von ${D2} mm nach rechts zur Linie, dann hinunter. Oder rechne im Verhältnis: ${eq(`${v('Δt')} = ${D2} : 0,5 · ${r.dt} = ${v(`${T} K`)}`)}.`, res(kenn(r, p2), `Δt = ${D2} : 0,5 · ${r.dt} = ${T} K`)],
      [`d) Der Ring startet bei 20 °C: ${eq(`${v('t')} = 20 + ${T} = ${v(`${g0(20 + dt)} °C`)}`)}. So warm muss er mindestens sein.`, res(H.skala({ von: 20, bis: 20 + dt, tv: '20 °C', tb: `${g0(20 + dt)} °C`, dt: `Δt = ${T} K` }), `t = 20 + ${T} = ${g0(20 + dt)} °C`)],
      [`Kontrolle mit dem Tabellenwert: ${eq(`${fmt(r.a / 1e6, 7)} · ${r.d} · ${T} ≈ ${fmt((r.a / 1e6) * r.d * dt, 2)} mm`)}. Das ist wieder das nötige Δd. Warnung: Den heissen Ring nur mit Schutzhandschuhen und Zange anfassen.`, H.kreisWachs({ d: `⌀${r.d}`, dd: `+ ${D2} mm`, teil: `bei ${g0(20 + dt)} °C`, loch: true })],
    ]);
  },

  pv51: (p: { z: number; d: number; F: number }) => {
    const n = 2 * p.z, A1 = (Math.PI * p.d * p.d) / 4, FN = p.F * 1000, tau = FN / (n * A1), a2 = fmt(A1, 3), t1 = g1(tau);
    const b = (unten = ''): Bild => () => A.doppellasche({ z: p.z, F: 'F', unten }), roh = nurBis(b(), 'kraft'), kreise = tausche(H.scherKreise(n, `⌀${p.d}`, `ein Kreis = ${a2} mm²`), [`${n} Niete, jeder ⌀${p.d}`, `${n} Scherflächen, jede ⌀${p.d}`]);
    return E([
      [gegGes(`${p.z} Niete je Seite, ${l(`d = ${p.d} mm`)}, ${f(`F = ${p.F} kN`)}, Lasche oben und unten`, 'Anzahl Niete, Schnitte pro Niet, tragende Scherflächen, τ_a'), roh],
      [`a) Vergleiche mit deiner Skizze. In der Mitte stossen die Bleche aneinander. Links und rechts davon sitzen je ${p.z} Niete: ${eq(`2 · ${p.z} = ${n}`)}. Es sind <b>${n} Niete</b>.`, roh],
      ['b) Das Blech will nach aussen, die Laschen halten zurück. Der Niet wird in beiden Fugen abgeschert, oben und unten. Das sind <b>2 Schnitte</b>. Man sagt zweischnittig.', H.ring(H.ring(b(), 356, 144, 24, 13), 356, 176, 24, 13)],
      [`c) Verfolge die Kraft: vom Blech in die Laschen, dann von den Laschen ins andere Blech. Jede Seite trägt also die <b>ganze</b> Kraft. Zähl nur eine Seite: ${eq(`${p.z} · 2 = ${n}`)} Scherflächen.`, H.ring(b(`Eine Seite trägt: ${p.z} · 2 = ${n} Scherflächen`), 356 + 29 * (p.z - 1), 160, 32 + 29 * (p.z - 1), 64)],
      [`d) Jede Scherfläche ist ein Kreis: ${eq(`π · ${p.d}² : 4 ≈ ${a2} mm²`)}. Die Kraft brauchst du in Newton: ${eq(`${p.F} kN = ${f(`${g0(FN)} N`)}`)}.`, kreise],
      [`d) Verteil die Kraft auf alle ${n} Flächen: ${eq(`τ_a = ${f(`${g0(FN)} N`)} : (${n} · ${a2} mm²) ≈ ${t1} N/mm²`)}.`, res(kreise, `τ_a = ${g0(FN)} : (${n} · ${a2}) ≈ ${t1} N/mm²`)],
      [`Kontrolle rückwärts: ${eq(`${t1} N/mm² · ${n} · ${a2} mm² ≈ ${g1((Number(tau.toFixed(1)) * n * Number(A1.toFixed(3))) / 1000)} kN`)}. Das ist die Kraft F. Mit nur einem Schnitt pro Niet wäre die Spannung doppelt so gross.`, b(`Eine Seite trägt: ${p.z} · 2 = ${n} Scherflächen`)],
    ]);
  },
};
