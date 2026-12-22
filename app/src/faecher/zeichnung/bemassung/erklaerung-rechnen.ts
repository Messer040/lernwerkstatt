// Bild-Erklärung Karten «Masse ausrechnen» und «Fehler finden»: bm9–bm21, bm25, bm28, bm31.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { GRAD, bild, bogen, feld, gelbForm, kante, linie, nr, ring, strich, zahl, type S } from './erklaerung-bilder';

const f2 = (v: number) => fmt(v, 2);
const R1 = { resultat: true };
const blau = { stroke: C.L, 'stroke-width': 3 };
const pf = (s: S, d: string, o: Record<string, string | number> = {}) => s.append(el('path', { d, ...gelbForm, ...o }));

// ---------- Teilung ----------
const zaun = (a: number): Bild => dazu(() => B.teilung(3, `3 × ${a}`), (s) => {
  [0, 1, 2].forEach((i) => zahl(s, 60 + 173.3 * (i + 0.5), 110, `Abstand ${i + 1}`, { 'font-size': 18 }));
  [0, 1, 2, 3].forEach((i) => zahl(s, 60 + 173.3 * i, 200, `${i + 1}`, { fill: C.V, 'font-weight': 700 }));
});
const teilung = (id: 'bm9' | 'bm11') => (p: { n: number; a: number }) => {
  const L = p.n * p.a, st = 520 / p.n, t9 = `${p.n} × ${p.a} (= ?)`, t11 = `n × ${p.a} (= ${L})`, voll = `${p.n} × ${p.a} (= ${L})`;
  const v: Bild = () => B.teilung(p.n, voll);
  const b: Bild = () => B.teilung(p.n, id === 'bm9' ? t9 : t11);
  const loch: [string, Bild][] = [
    ['Achtung bei den Bohrungen. Mach es dir klein: 3 Abstände. Links steht schon ein Loch, und nach jedem Abstand kommt eines. Das sind 4 Löcher.', zaun(p.a)],
    [`b) Es gibt also immer eine Bohrung mehr als Abstände: ${eq(`${p.n} + 1 = ${l(`${p.n + 1} Bohrungen`)}`)}`, mitZeilen(v, [`Bohrungen = ${p.n} + 1 = ${p.n + 1}`], R1)],
  ];
  if (id === 'bm9') return E([
    [gegGes(`Teilungsmass ${t9}`, 'Gesamtlänge und Anzahl Bohrungen'), b],
    [`Lies das Mass von links: ${p.n}-mal kommt derselbe Abstand von ${p.a} mm. Ein Abstand geht von Lochmitte zu Lochmitte.`, strich(hebe(b, t9), [60, 70, 60 + st, 70])],
    [`a) Alle Abstände liegen aneinander. Also malnehmen: ${eq(`${p.n} · ${p.a} = ${l(`${L} mm`)}`)}`, mitZeilen(strich(b, [60, 70, 580, 70]), [`L = ${p.n} · ${p.a} = ${L} mm`], R1)],
    ...loch,
    [`c) ${L} folgt aus ${p.n} und ${p.a}. Darum steht es in runden Klammern. Es ist <b>die Gesamtlänge als Hilfsmass</b>.`, hebe(v, voll)],
    [`Kontrolle: Zähle die Löcher im Bild. Es sind ${p.n + 1}. Und ${L} : ${p.a} = ${p.n} Abstände. Stimmt.`, v],
  ]);
  return E([
    [gegGes(`Abstand ${p.a} mm, Gesamtlänge ${L} mm`, 'Anzahl Teilungen n und Anzahl Bohrungen'), b],
    [`Die Klammer ist hier der Schlüssel. ${L} mm ist die ganze Länge, ${p.a} mm ist ein Stück davon. Wie oft passt das Stück hinein?`, strich(hebe(b, t11), [60, 70, 60 + st, 70])],
    [`Vorwärts gilt: n mal Abstand gibt die Länge. Rückwärts wird aus mal geteilt: ${eq('n = L : p')}`, mitZeilen(b, [`n · ${p.a} = ${L}`, `n = ${L} : ${p.a}`])],
    [`a) ${eq(`${L} : ${p.a} = ${l(`${p.n} Teilungen`)}`)} Eine Teilung ist ein Abstand, noch kein Loch.`, mitZeilen(v, [`n = ${L} : ${p.a} = ${p.n}`], R1)],
    ...loch,
    [`Kontrolle: Rechne vorwärts. ${p.n} · ${p.a} = ${L} mm. Das steht in der Klammer. Stimmt.`, hebe(v, voll)],
  ]);
};

// ---------- Koordinaten ----------
type P2 = [number, number];
const kgeo = (p1: P2, p2: P2) => {
  const k = Math.min(4, 380 / (Math.max(p1[0], p2[0]) + 16), 250 / (Math.max(p1[1], p2[1]) + 14));
  return [p1, p2].map(([x, y]) => [70 + x * k, 290 - y * k]);
};
const dreieck = (p1: P2, p2: P2, was: ('x' | 'y' | 'e')[], tx = 'ΔX', ty = 'ΔY'): Bild => dazu(() => B.koordinaten(p1, p2), (s) => {
  const [[x1, y1], [x2, y2]] = kgeo(p1, p2);
  if (was.includes('e')) pf(s, `M${x1},${y1} L${x2},${y2}`);
  if (was.includes('x')) { linie(s, x1, y1, x2, y1, 3, blau); zahl(s, (x1 + x2) / 2 + 6, y1 + 22, tx); }
  if (was.includes('y')) { linie(s, x2, y1, x2, y2, 3, blau); zahl(s, x2 + 7, (y1 + y2) / 2 + 7, ty, { 'text-anchor': 'start' }); }
});

// ---------- Blechwinkel ----------
type Bl = { a: number; b: number; t: number; R: number };
const blech = (p: Bl, teile: ('a' | 'b' | 'bogen' | 'ecke')[]): Bild => dazu(() => B.blechwinkel(p.a, p.b, p.t, p.R), (s) => {
  const k = 3.2, x0 = 150, y0 = 270, T = Math.max(p.t * k, 10), Ra = p.R * k + T, r = p.R * k + T / 2, o = { 'stroke-width': 9, 'stroke-linecap': 'butt' };
  if (teile.includes('a')) pf(s, `M${x0 + Ra},${y0 - T / 2} H${x0 + p.a * k}`, o);
  if (teile.includes('b')) pf(s, `M${x0 + T / 2},${y0 - Ra} V${y0 - p.b * k}`, o);
  if (teile.includes('bogen')) pf(s, `M${x0 + T / 2},${y0 - Ra} A${r} ${r} 0 0 0 ${x0 + Ra},${y0 - T / 2}`, { ...o, stroke: C.M });
  if (teile.includes('ecke')) s.append(el('rect', { x: x0, y: y0 - Ra, width: Ra, height: Ra, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
});
const bl = (p: Bl) => { const a1 = p.a - p.t - p.R, b1 = p.b - p.t - p.R, r = p.R + p.t / 2, bog = (r * Math.PI) / 2; return { a1, b1, r, bog, L: a1 + b1 + bog }; };
const faser = (p: Bl): Bild => bild(250, 'Biegung vergrössert mit neutraler Faser', (s) => {
  const k = 150 / (p.R + p.t), Ri = p.R * k, Ra = 150, r = Ri + (p.t * k) / 2, x = 230, y = 60; // Mitte des Bogens oben rechts
  const X0 = x + 150, Y0 = y;
  kante(s, `M${X0 - Ra},${Y0} A${Ra} ${Ra} 0 0 0 ${X0},${Y0 + Ra} H${X0 + 120} V${Y0 + Ri} H${X0} A${Ri} ${Ri} 0 0 1 ${X0 - Ri},${Y0} V${Y0 - 40} H${X0 - Ra} Z`);
  pf(s, `M${X0 - r},${Y0} A${r} ${r} 0 0 0 ${X0},${Y0 + r}`, { stroke: C.M, 'stroke-width': 4, 'stroke-dasharray': '10 5' });
  const e = r * Math.SQRT1_2;
  linie(s, X0, Y0, X0 - e, Y0 + e, 1.3); zahl(s, X0 + 10, Y0 + 8, `r = ${p.R} + ${fmt(p.t / 2)} = ${fmt(p.R + p.t / 2)}`, { 'text-anchor': 'start' });
  s.append(el('circle', { cx: X0, cy: Y0, r: 4, fill: C.INK }));
});

// ---------- Konturpunkte ----------
const kg = (p: { B: number; H: number }) => { const k = Math.min(5, 340 / p.B, 210 / p.H); return { X: (x: number) => 80 + x * k, Y: (y: number) => 270 - y * k }; };
type Tab = [string, string];
const fase = (p: { B: number; H: number; c: number }, t1: Tab, t2: Tab, hilfe = false): Bild => () => B.konturEcke(p.B, p.H, { fase: p.c }, [{ n: 'P1', x: p.B - p.c, y: p.H, tab: t1 }, { n: 'P2', x: p.B, y: p.H - p.c, tab: t2 }], { hilfe });
type Rd = { B: number; H: number; R: number };
const rund = (p: Rd, t1: Tab, t2: Tab, tm?: Tab, o: Parameters<typeof B.konturEcke>[4] = {}): Bild => () => B.konturEcke(p.B, p.H, { R: p.R }, [
  { n: 'P1', x: p.B - p.R, y: p.H, tab: t1 }, { n: 'P2', x: p.B, y: p.H - p.R, tab: t2 }, ...(tm ? [{ n: 'M', x: p.B - p.R, y: p.H - p.R, tab: tm }] : [])], { mitte: !!tm, hilfe: !!tm, ...o });

export const RECHNEN: SchrittMap = {
  bm9: teilung('bm9'),
  bm11: teilung('bm11'),
  bm10: (p) => {
    const b: Bild = () => B.lochkreis(p.n, p.d), w = 360 / p.n, s0 = p.d * Math.sin((180 / p.n) * GRAD), cx = 250, cy = 165, r = 100;
    const P = (i: number) => [cx + r * Math.sin(i * w * GRAD), cy - r * Math.cos(i * w * GRAD)];
    const stueck: Bild = dazu(b, (s) => { for (const i of [0, 1]) { const [x, y] = P(i); linie(s, cx, cy, x, y, 2.4, { stroke: C.L }); } bogen(s, cx, cy, 34, 90 - w, 90, { stroke: '#e0b400', 'stroke-width': 5 }); });
    const halb: Bild = bild(260, 'Halbes Dreieck am Teilkreis', (s) => {
      const h = (w / 2) * GRAD, l0 = 190, x = l0 * Math.sin(h), y = l0 * Math.cos(h);
      kante(s, `M300,226 L${300 - x},${226 - y} H${300 + x} Z`, '#f4f6f9'); kante(s, `M300,226 V${226 - y} H${300 + x} Z`, '#fff3bf');
      zahl(s, 300 + x / 2 + 16, 232 - y / 2 + 4, `${fmt(p.d / 2)}`, { 'text-anchor': 'start' }); zahl(s, 300, 226 - y - 12, 's'); zahl(s, 330, 246, `Winkel oben ab der Mitte: ${fmt(w / 2)}°`, { 'text-anchor': 'start', 'font-size': 18, fill: C.INK });
    });
    return E([
      [gegGes(`n = ${p.n} Bohrungen, Teilkreis ⌀${p.d} mm`, 'Teilungswinkel und Sehne s'), b],
      ['Zieh von der Mitte zwei Linien zu zwei Nachbarn. Dazwischen liegt ein Stück vom Kreis. Alle Stücke sind gleich gross.', stueck],
      [`a) Der ganze Kreis hat 360°. Verteile sie auf ${p.n} Stücke: ${eq(`360° : ${p.n} = ${m(`${fmt(w)}°`)}`)}`, mitZeilen(stueck, [`α = 360° : ${p.n} = ${fmt(w)}°`], R1)],
      ['Die Sehne s ist die gerade Strecke zwischen den Nachbarn. Mit den zwei Radien bildet sie ein Dreieck. Es hat noch keinen rechten Winkel. Darum halbieren wir es.', dazu(stueck, (s) => { const [a, c] = P(0), [d, e] = P(1); pf(s, `M${a},${c} L${d},${e}`); })],
      [`Jetzt ist der Winkel nur noch halb so gross: 180° : ${p.n} = ${fmt(w / 2)}°. Die lange Seite ist der Radius ${fmt(p.d / 2)}. Gegenüber liegt die halbe Sehne. Das ist der Sinus.`, halb],
      [`Halbe Sehne = Radius · sin. Verdoppelt wird aus dem Radius der Durchmesser: ${eq('s = d · sin(180° : n)')}`, mitZeilen(halb, [`s : 2 = ${fmt(p.d / 2)} · sin ${fmt(w / 2)}°`, `s = ${p.d} · sin ${fmt(w / 2)}°`])],
      [`b) Rechner auf DEG. ${eq(`${p.d} · sin ${fmt(w / 2)}° = ${l(`${fmt(s0)} mm`)}`)}`, mitZeilen(tausche(b, ['s', '']), [`s = ${p.d} · sin ${fmt(w / 2)}° = ${fmt(s0)} mm`], R1)],
      [p.n === 6 ? `Kontrolle: Bei 6 Löchern sind alle drei Seiten vom Dreieck gleich lang. Die Sehne muss gleich dem Radius sein: ${fmt(p.d / 2)} mm. Stimmt.` : `Kontrolle: Der Bogen zwischen den Löchern ist π · ${p.d} : ${p.n} = ${fmt((Math.PI * p.d) / p.n)} mm. Die Sehne geht geradeaus. Sie ist etwas kürzer. Stimmt.`, dazu(b, (s) => bogen(s, cx, cy, r, 90 - w, 90, { ...gelbForm }))],
    ]);
  },
  bm12: (p) => {
    const [x1, y1] = p.p1 as P2, [x2, y2] = p.p2 as P2, dx = x2 - x1, dy = y2 - y1, e = Math.hypot(dx, dy);
    const d = (w: ('x' | 'y' | 'e')[]) => dreieck(p.p1, p.p2, w);
    return E([
      [gegGes(`Bohrung 1: ${x1} / ${y1}, Bohrung 2: ${x2} / ${y2}`, 'ΔX, ΔY und der Abstand der Mitten'), () => B.koordinaten(p.p1, p.p2)],
      ['Die gestrichelte Linie liegt schräg. Du kannst sie nicht aus der Tabelle lesen. Aber du kannst zuerst waagrecht und dann senkrecht gehen. Das gibt ein rechtwinkliges Dreieck.', d(['x', 'y'])],
      [`a) Waagrecht zählt nur X. Weiter Weg minus kurzer Weg: ${eq(`${x2} − ${x1} = ${l(`${dx} mm`)}`)}`, mitZeilen(feld(d(['x']), [536, 58, 46, 56]), [`ΔX = ${x2} − ${x1} = ${dx} mm`], R1)],
      [`b) Senkrecht zählt nur Y: ${eq(`${y2} − ${y1} = ${l(`${dy} mm`)}`)}`, mitZeilen(feld(d(['x', 'y']), [582, 58, 46, 56]), [`ΔY = ${y2} − ${y1} = ${dy} mm`], R1)],
      ['Die gesuchte Strecke liegt gegenüber vom rechten Winkel. Sie ist die Hypotenuse. Das ist ein Fall für den Pythagoras.', d(['x', 'y', 'e'])],
      [`c) Einsetzen: ${eq(`√(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${l(`${fmt(e)} mm`)}`)}`, mitZeilen(d(['x', 'y', 'e']), [`a = √(${dx}² + ${dy}²)`, `a = √${dx * dx + dy * dy} = ${fmt(e)} mm`], R1)],
      [`Kontrolle: Der schräge Weg ist länger als ${Math.max(dx, dy)} mm, aber kürzer als der Umweg ${dx} + ${dy} = ${dx + dy} mm. ${fmt(e)} liegt dazwischen. Stimmt.`, mitZeilen(d(['x', 'y', 'e']), [`${Math.max(dx, dy)} < ${fmt(e)} < ${dx + dy}`])],
    ]);
  },
  bm14: (p) => {
    const e = Math.hypot(p.dx, p.dy), gr = Math.max(p.dx, p.dy), q1: P2 = [10, 10], q2: P2 = [10 + p.dx, 10 + p.dy], r = fmt(Math.round(e));
    const d = (w: ('x' | 'y' | 'e')[]) => dreieck(q1, q2, w);
    return E([
      [`Du brauchst keinen Rechner, nur zwei Grenzen. Der Abstand ist die schräge Seite in einem Dreieck mit den Seiten ${p.dx} und ${p.dy}.`, d(['x', 'y'])],
      [`Untere Grenze: Die schräge Seite ist immer die längste. Sie ist also länger als ${gr} mm. Alles darunter fällt weg.`, mitZeilen(d(['x', 'y', 'e']), [`Abstand > ${gr} mm`])],
      [`Obere Grenze: Geradeaus ist kürzer als um die Ecke. Um die Ecke sind es ${p.dx} + ${p.dy} = ${p.dx + p.dy} mm. Auch dieser Wert und alles darüber fällt weg.`, mitZeilen(d(['x', 'y']), [`${gr} mm < Abstand < ${p.dx + p.dy} mm`])],
      [`Nur <b>${r} mm</b> liegt zwischen den Grenzen. ${p.dx === p.dy ? `Zwei gleiche Seiten geben etwa 1,4 · ${p.dx} = ${fmt(1.4 * p.dx)} mm. Das passt.` : ''}`, mitZeilen(d(['x', 'y', 'e']), [`Abstand ≈ ${r} mm`], R1)],
      [`Kontrolle mit dem Pythagoras: √(${p.dx}² + ${p.dy}²) = √${p.dx ** 2 + p.dy ** 2} = ${fmt(e)} mm. Die Schätzung stimmt.`, mitZeilen(d(['e']), [`√${p.dx ** 2 + p.dy ** 2} = ${fmt(e)} mm`])],
    ]);
  },
  bm13: (p) => {
    const { a1, b1, r, bog, L } = bl(p as Bl), q = p as Bl;
    return E([
      [gegGes(`a = ${p.a}, b = ${p.b}, t = ${p.t}, R = ${p.R} mm, neutrale Faser in der Mitte`, 'Länge vom flachen Zuschnitt'), blech(q, [])],
      ['Denk dir den Winkel flach gebogen. Er besteht aus drei Stücken: zwei geraden Schenkeln und einem Viertelkreis. Rechne jedes für sich.', blech(q, ['a', 'b', 'bogen'])],
      [`a) Das Mass a geht bis zur äusseren Ecke. Darin stecken noch Blechdicke und Radius. Zieh beides ab: ${eq(`${p.a} − ${p.t} − ${p.R} = ${l(`${a1} mm`)}`)}`, mitZeilen(blech(q, ['a']), [`a′ = ${p.a} − ${p.t} − ${p.R} = ${a1} mm`], R1)],
      [`b) Beim anderen Schenkel ist es gleich: ${eq(`${p.b} − ${p.t} − ${p.R} = ${l(`${b1} mm`)}`)}`, mitZeilen(blech(q, ['b']), [`b′ = ${p.b} − ${p.t} − ${p.R} = ${b1} mm`], R1)],
      [`Beim Biegen wird das Blech innen gestaucht und aussen gestreckt. Nur die Mitte bleibt gleich lang. Das ist die neutrale Faser. Ihr Radius: ${eq(`${p.R} + ${p.t} : 2 = ${l(`${fmt(r)} mm`)}`)}`, faser(q)],
      [`c) 90° sind ein Viertel vom Kreis: 2 · r · π : 4 = r · π : 2. ${eq(`${fmt(r)} · π : 2 = ${l(`${fmt(bog)} mm`)}`)}`, mitZeilen(blech(q, ['bogen']), [`Bogen = ${fmt(r)} · π : 2 = ${fmt(bog)} mm`], R1)],
      [`d) Jetzt alle drei Stücke zusammen: ${eq(`${a1} + ${b1} + ${fmt(bog)} = ${l(`${fmt(L)} mm`)}`)}`, mitZeilen(blech(q, ['a', 'b', 'bogen']), [`L = ${a1} + ${b1} + ${fmt(bog)} = ${fmt(L)} mm`], R1)],
      [`Kontrolle: a + b = ${p.a + p.b} mm geht aussen um die scharfe Ecke. Der Bogen kürzt ab. L muss also kleiner sein. ${fmt(L)} &lt; ${p.a + p.b}. Stimmt.`, blech(q, ['ecke'])],
    ]);
  },
  bm16: (p) => {
    const { a1, b1, r, bog, L } = bl(p as Bl), q = p as Bl, S0 = p.a + p.b;
    return E([
      [gegGes(`a = ${p.a}, b = ${p.b}, t = ${p.t}, R = ${p.R} mm, Streifen ${S0} mm lang`, 'der Fehler, die richtige Länge L und wie viel zu lang'), blech(q, [])],
      ['a) Fahr mit dem Finger das Mass a und dann das Mass b nach. Beide gehen bis zur äusseren Ecke. Das Eckstück ist in beiden drin: <b>Ecke doppelt gezählt, Bogen vergessen</b>.', blech(q, ['ecke'])],
      ['Richtig ist: zwei gerade Stücke und dazwischen der Bogen. Kein Stück kommt doppelt vor.', blech(q, ['a', 'b', 'bogen'])],
      [`Die geraden Stücke: Aussenmass minus t minus R. ${eq(`${p.a} − ${p.t} − ${p.R} = ${l(`${a1} mm`)}`)} und ${eq(`${p.b} − ${p.t} − ${p.R} = ${l(`${b1} mm`)}`)}`, mitZeilen(blech(q, ['a', 'b']), [`a′ = ${a1} mm`, `b′ = ${b1} mm`])],
      [`Der Bogen liegt in der Blechmitte: r = ${p.R} + ${fmt(p.t / 2)} = ${fmt(r)} mm. Ein Viertelkreis: ${eq(`${fmt(r)} · π : 2 = ${l(`${fmt(bog)} mm`)}`)}`, mitZeilen(faser(q), [`Bogen = ${fmt(r)} · π : 2 = ${fmt(bog)} mm`])],
      [`b) Zusammen: ${eq(`${a1} + ${b1} + ${fmt(bog)} = ${l(`${fmt(L)} mm`)}`)}`, mitZeilen(blech(q, ['a', 'b', 'bogen']), [`L = ${a1} + ${b1} + ${fmt(bog)} = ${fmt(L)} mm`], R1)],
      [`c) Falsche Länge minus richtige Länge: ${eq(`${S0} − ${fmt(L)} = ${l(`${fmt(S0 - L)} mm`)}`)}`, mitZeilen(blech(q, ['ecke']), [`${S0} − ${fmt(L)} = ${fmt(S0 - L)} mm zu lang`], R1)],
      [`Kontrolle: Das Eckstück hat die Seite t + R = ${p.t + p.R} mm. Zwei Seiten sind ${2 * (p.t + p.R)} mm, der Bogen nur ${fmt(bog)} mm. Unterschied: ${fmt(2 * (p.t + p.R) - bog)} mm. Stimmt.`, blech(q, ['bogen', 'ecke'])],
    ]);
  },
  bm17: (p) => {
    const q = p as { B: number; H: number; c: number }, { X, Y } = kg(q), F: Tab = ['?', '?'], x1 = p.B - p.c, y2 = p.H - p.c, B0 = String(p.B), H0 = String(p.H);
    const ecke = (b: Bild): Bild => dazu(b, (s) => { pf(s, `M${X(x1)},${Y(p.H)} H${X(p.B)} V${Y(y2)}`, { 'stroke-width': 5 }); });
    return E([
      [gegGes(`B = ${p.B}, H = ${p.H}, Fase ${p.c} × 45°`, 'X und Y von P1 und P2, ab dem Nullpunkt'), fase(q, F, F)],
      [`Denk dir die scharfe Ecke zurück. Bei 45° nimmt die Fase oben und rechts gleich viel weg: je ${p.c} mm. Von der Ecke aus findest du beide Punkte.`, ecke(fase(q, F, F))],
      [`a) P1 liegt oben, ${p.c} mm links von der Ecke. X zählt ab der linken Kante: ${eq(`${p.B} − ${p.c} = ${l(`${x1} mm`)}`)}`, strich(fase(q, [String(x1), '?'], F), [X(0), Y(p.H), X(x1), Y(p.H)])],
      [`b) P1 liegt noch auf der Oberkante. Die ist überall gleich hoch. Y = H = ${l(`${p.H} mm`)}.`, strich(fase(q, [String(x1), H0], F), [X(0), Y(0), X(0), Y(p.H)])],
      [`c) P2 liegt auf der rechten Kante. Sie ist überall gleich weit rechts. X = B = ${l(`${p.B} mm`)}.`, strich(fase(q, [String(x1), H0], [B0, '?']), [X(0), Y(0), X(p.B), Y(0)])],
      [`d) P2 liegt ${p.c} mm unter der Ecke: ${eq(`${p.H} − ${p.c} = ${l(`${y2} mm`)}`)}`, strich(fase(q, [String(x1), H0], [B0, String(y2)]), [X(p.B), Y(0), X(p.B), Y(y2)])],
      [`Kontrolle: Geh von P1 nach P2. In X sind es ${p.B} − ${x1} = ${p.c}, in Y ${p.H} − ${y2} = ${p.c}. Beide gleich. Das sind 45°. Stimmt.`, fase(q, [String(x1), H0], [B0, String(y2)], true)],
    ]);
  },
  bm18: (p) => {
    const q = p as Rd, { X, Y } = kg(q), F: Tab = ['?', '?'], x = p.B - p.R, y = p.H - p.R, xs = String(x), ys = String(y);
    const v = rund(q, [xs, String(p.H)], [String(p.B), ys], [xs, ys]);
    return E([
      [gegGes(`B = ${p.B}, H = ${p.H}, R${p.R}`, 'Mittelpunkt M und Übergangspunkte P1 und P2'), rund(q, F, F)],
      ['Fang mit M an. Der Bogen berührt die Oberkante und die rechte Kante. Darum ist M von beiden Kanten gleich weit weg, genau um R.', dazu(rund(q, F, F, F, { mitte: true, hilfe: false }), (s) => pf(s, `M${X(x)},${Y(p.H)} V${Y(y)} H${X(p.B)}`, { 'stroke-width': 5 }))],
      [`a) Von der rechten Kante um R nach links: ${eq(`${p.B} − ${p.R} = ${l(`${x} mm`)}`)}`, mitZeilen(rund(q, F, F, [xs, '?']), [`X_M = ${p.B} − ${p.R} = ${x} mm`], R1)],
      [`b) Von der Oberkante um R nach unten: ${eq(`${p.H} − ${p.R} = ${l(`${y} mm`)}`)}`, mitZeilen(rund(q, F, F, [xs, ys]), [`Y_M = ${p.H} − ${p.R} = ${y} mm`], R1)],
      [`c) Am Übergang steht der Radius senkrecht auf der Kante. P1 liegt also genau <b>über</b> M und hat dasselbe X: ${l(`${x} mm`)}. Sein Y ist ${p.H}.`, strich(rund(q, [xs, String(p.H)], F, [xs, ys]), [X(x), Y(y), X(x), Y(p.H)])],
      [`d) P2 liegt genau <b>rechts</b> von M und hat dasselbe Y: ${l(`${y} mm`)}. Sein X ist ${p.B}.`, strich(v, [X(x), Y(y), X(p.B), Y(y)])],
      [`Kontrolle: Von M bis P1 sind es ${p.H} − ${y} = ${p.R} mm. Von M bis P2 sind es ${p.B} − ${x} = ${p.R} mm. Beides ist der Radius. Stimmt.`, v],
    ]);
  },
  bm19: (p) => {
    const q = p as Rd, { X, Y } = kg(q), x = p.B - p.R, y = p.H - p.R, t1: Tab = [String(x), String(p.H)], t2: Tab = [String(p.B), String(y)], o = rund(q, t1, t2, undefined, { ohneR: true });
    return E([
      [gegGes(`P1 = ${x} / ${p.H}, P2 = ${p.B} / ${y}`, 'Radius R und Mittelpunkt M'), o],
      ['Denk dir die scharfe Ecke. P1 liegt um R links davon, P2 um R darunter. Der Radius steckt also im Unterschied der zwei Punkte.', dazu(o, (s) => pf(s, `M${X(x)},${Y(p.H)} H${X(p.B)} V${Y(y)}`, { 'stroke-width': 5 }))],
      [`a) Nimm die X-Werte: ${eq(`${p.B} − ${x} = ${l(`${p.R} mm`)}`)}`, mitZeilen(tausche(o, ['R?', `R${p.R}`]), [`R = ${p.B} − ${x} = ${p.R} mm`], R1)],
      [`Prüf gleich mit Y: ${p.H} − ${y} = ${p.R} mm. Gleich gross. Also ist es wirklich ein Viertelkreis, der beide Kanten berührt.`, mitZeilen(tausche(o, ['R?', `R${p.R}`]), [`R = ${p.H} − ${y} = ${p.R} mm`])],
      [`b) M liegt genau unter P1. Dann hat M dasselbe X wie P1: ${l(`${x} mm`)}.`, strich(rund(q, t1, t2, [String(x), '?']), [X(x), Y(p.H), X(x), Y(y)])],
      [`c) M liegt genau links von P2. Dann hat M dasselbe Y wie P2: ${l(`${y} mm`)}.`, strich(rund(q, t1, t2, [String(x), String(y)]), [X(p.B), Y(y), X(x), Y(y)])],
      [`d) Eine Fase ${p.R} × 45° nimmt an der Ecke gleich viel weg. Sie beginnt und endet am selben Ort. Die Tabelle ist <b>gleich: P1 und P2 bleiben</b>. Nur der Weg dazwischen ist gerade.`, fase({ B: p.B, H: p.H, c: p.R }, t1, t2)],
    ]);
  },
  bm20: (p) => {
    const q = p as Rd, { X, Y } = kg(q), xm = p.B - p.R, ym = p.H - p.R, d = p.R * Math.SQRT1_2, F: Tab = ['?', '?'];
    const c = (tm: Tab | undefined, t3: Tab): Bild => () => B.konturEcke(p.B, p.H, { R: p.R }, [...(tm ? [{ n: 'M', x: xm, y: ym, tab: tm }] : []), { n: 'P3', x: xm + d, y: ym + d, tab: t3 }], { mitte: !!tm });
    const fx: Tab = [f2(p.B - d), f2(p.H - d)], M: Tab = [String(xm), String(ym)], g: Tab = [f2(xm + d), f2(ym + d)];
    return E([
      [gegGes(`B = ${p.B}, H = ${p.H}, R${p.R}, P3 unter 45° auf dem Bogen`, 'der Fehler und die richtigen Koordinaten von P3'), c(undefined, fx)],
      ['a) Der Lernende startet bei der scharfen Ecke (rotes Kreuz). Die Zahl R · 0,707 gilt aber nur ab der Kreismitte. Fehler: <b>von der Ecke statt von M gerechnet</b>.', dazu(c(M, fx), (s) => {
        const e = (x: number, y: number) => pf(s, `M${X(x) - 7},${Y(y) - 7} l14,14 m0,-14 l-14,14`, { stroke: '#d32f2f', 'stroke-width': 3.5, opacity: 1 }); e(p.B - d, p.H - d);
        linie(s, X(p.B), Y(p.H), X(p.B - d), Y(p.H - d), 2, { stroke: '#d32f2f', 'stroke-dasharray': '6 4' });
      })],
      [`Such darum zuerst M. Er liegt R von beiden Kanten weg: ${p.B} − ${p.R} = ${l(String(xm))} und ${p.H} − ${p.R} = ${l(String(ym))}.`, dazu(c(M, F), (s) => pf(s, `M${X(xm)},${Y(p.H)} V${Y(ym)} H${X(p.B)}`, { 'stroke-width': 5 }))],
      [`Von M geht der Radius schräg zu P3. Unter 45° ist der Weg nach rechts gleich gross wie nach oben: ${eq(`${p.R} · cos 45° = ${l(`${f2(d)} mm`)}`)}`, mitZeilen(dazu(c(M, F), (s) => { linie(s, X(xm), Y(ym), X(xm + d), Y(ym), 3, blau); linie(s, X(xm + d), Y(ym), X(xm + d), Y(ym + d), 3, blau); pf(s, `M${X(xm)},${Y(ym)} L${X(xm + d)},${Y(ym + d)}`, { 'stroke-width': 5 }); }), [`${p.R} · 0,7071 = ${f2(d)} mm`])],
      [`b) Von M nach rechts: ${eq(`${xm} + ${f2(d)} = ${l(`${f2(xm + d)} mm`)}`)}`, mitZeilen(c(M, [g[0], '?']), [`X_3 = ${xm} + ${f2(d)} = ${g[0]} mm`], R1)],
      [`c) Von M nach oben: ${eq(`${ym} + ${f2(d)} = ${l(`${f2(ym + d)} mm`)}`)}`, mitZeilen(c(M, g), [`Y_3 = ${ym} + ${f2(d)} = ${g[1]} mm`], R1)],
      [`Kontrolle: P3 muss nahe bei der Ecke ${p.B} / ${p.H} liegen. Es fehlen nur je ${f2(p.R - d)} mm. Der falsche Punkt wäre ${f2(d)} mm weg, mitten im Teil. Stimmt.`, dazu(c(M, g), (s) => pf(s, `M${X(xm + d)},${Y(p.H)} H${X(p.B)} V${Y(ym + d)}`, { 'stroke-width': 4 }))],
    ]);
  },
  bm21: (p) => {
    const b = (l0 = false): Bild => () => B.hebelKontur(p.R1, p.R2, p.L, l0), sb = (p.R1 - p.R2) / p.L, cb = Math.sqrt(1 - sb * sb), be = Math.asin(sb) / GRAD;
    const k = Math.min(3, 440 / (p.L + p.R1 + p.R2)), cx = 90 + p.R1 * k, cx2 = cx + p.L * k, cy = 150, d = (p.R1 - p.R2) * k;
    const Q = [cx + d * sb, cy - d * cb], T1 = [cx + p.R1 * k * sb, cy - p.R1 * k * cb], T2 = [cx2 + p.R2 * k * sb, cy - p.R2 * k * cb];
    const drei: Bild = dazu(b(true), (s) => pf(s, `M${cx},${cy} L${Q} L${cx2},${cy} Z`, { 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 1 }));
    const w1: Bild = dazu(b(true), (s) => { linie(s, cx, cy, T1[0], cy, 4, blau); linie(s, T1[0], cy, T1[0], T1[1], 4, blau); });
    const w2: Bild = dazu(b(true), (s) => { linie(s, cx2, cy, T2[0], cy, 4, blau); linie(s, T2[0], cy, T2[0], T2[1], 4, blau); });
    const A = [p.R1 * sb, p.R1 * cb, p.L + p.R2 * sb, p.R2 * cb].map(f2);
    return E([
      [gegGes(`R₁ = ${p.R1}, R₂ = ${p.R2}, L = ${p.L} mm`, 'Winkel β, Übergangspunkte T1 und T2'), b()],
      ['Eine Tangente berührt den Kreis nur. Am Berührpunkt steht der Radius <b>senkrecht</b> auf ihr. Das gilt bei T1 und T2. Beide Radien liegen darum parallel.', b(true)],
      [`Schieb die Gerade um R₂ nach unten, bis sie durch die Mitte vom Auge geht. So entsteht ein rechtwinkliges Dreieck. Die kurze Seite ist ${p.R1} − ${p.R2} = ${p.R1 - p.R2} mm, die lange ist L.`, drei],
      [`Der rechte Winkel liegt oben, L liegt ihm gegenüber. L ist also die Hypotenuse. β steckt auch im spitzen Winkel rechts. Gegenüber liegt ${p.R1 - p.R2}. Das ist der Sinus: ${eq(`${p.R1 - p.R2} : ${p.L} = ${fmt(sb, 4)}`)}`, mitZeilen(drei, [`sin β = ${p.R1 - p.R2} : ${p.L} = ${fmt(sb, 4)}`])],
      [`a) Mit sin⁻¹ zurück zum Winkel (Rechner auf DEG): ${eq(`β = ${m(`${f2(be)}°`)}`)}`, mitZeilen(drei, [`β = ${f2(be)}°`], R1)],
      [`T1 liegt vom Nullpunkt aus R₁ schräg nach oben. b) Nach rechts: ${eq(`${p.R1} · sin β = ${l(`${A[0]} mm`)}`)} c) Nach oben: ${eq(`${p.R1} · cos β = ${l(`${A[1]} mm`)}`)}`, mitZeilen(w1, [`X = ${p.R1} · sin ${f2(be)}° = ${A[0]} mm`, `Y = ${p.R1} · cos ${f2(be)}° = ${A[1]} mm`], R1)],
      [`d) Bei T2 beginnst du in der Mitte vom Auge. Die liegt schon ${p.L} mm rechts: ${eq(`${p.L} + ${p.R2} · sin β = ${l(`${A[2]} mm`)}`)}`, mitZeilen(w2, [`X = ${p.L} + ${p.R2} · sin ${f2(be)}° = ${A[2]} mm`], R1)],
      [`e) Nach oben zählt nur der kleine Radius: ${eq(`${p.R2} · cos β = ${l(`${A[3]} mm`)}`)}`, mitZeilen(w2, [`Y = ${p.R2} · cos ${f2(be)}° = ${A[3]} mm`], R1)],
      [`Kontrolle: Beide Punkte liegen etwas rechts von ihrer Mitte und knapp unter dem höchsten Punkt. ${A[1]} &lt; ${p.R1} und ${A[3]} &lt; ${p.R2}. Stimmt.`, b(true)],
    ]);
  },
  bm25: (p) => {
    const bo = (Math.PI * p.R * p.a) / 180, s0 = 2 * p.R * Math.sin((p.a / 2) * GRAD), ob = f2(bo), os = f2(s0), h = p.a / 2, klein = p.a <= 90;
    const b = (x: string, y: string): Bild => () => B.bogenSehne(p.R, p.a, x, y), P = (r: number, w: number) => [320 + r * Math.sin(w * GRAD), 244 - r * Math.cos(w * GRAD)];
    const kante2 = (bl0: Bild): Bild => dazu(bl0, (s) => pf(s, `M${P(150, -h)} A150 150 0 0 1 ${P(150, h)}`));
    const halb = (bl0: Bild): Bild => dazu(bl0, (s) => { const [x, y] = P(150, h); pf(s, `M320,244 V${y} H${x} Z`, { 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 1 }); });
    const voll: Bild = bild(270, 'Anteil am ganzen Kreis', (s) => {
      s.append(el('circle', { cx: 320, cy: 138, r: 105, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6, 'stroke-dasharray': '8 5' }));
      const Q = (w: number) => [320 + 105 * Math.sin(w * GRAD), 138 - 105 * Math.cos(w * GRAD)];
      kante(s, `M320,138 L${Q(-h)} A105 105 0 0 1 ${Q(h)} Z`, '#fff3bf'); zahl(s, 320, 98, `${p.a}°`, { fill: C.INK }); zahl(s, 440, 226, 'ganz: 360°', { 'text-anchor': 'start', fill: C.INK });
    });
    const e1 = klein ? null : [P(156, -h), P(200, -h), P(156, h), P(200, h)];
    const x1 = P(150, h)[0], y1 = P(150, h)[1], yo = 244 - Math.sqrt(196 ** 2 - (x1 - 320) ** 2);
    return E([
      [gegGes(`R = ${p.R} mm, Winkel α = ${p.a}°`, 'Bogenlänge b und Sehne s'), b('?', 's = ?')],
      [`Der Bogen ist ein Stück vom Kreisumfang. Der ganze Kreis hat 360°, das Stück hat ${p.a}°. Der Anteil ist also ${p.a} : 360.`, voll],
      [`a) Umfang 2 · π · R mal Anteil: ${eq(`2 · π · ${p.R} · ${p.a}° : 360° = ${l(`${ob} mm`)}`)}`, mitZeilen(kante2(b(ob, 's = ?')), [`b = 2 · π · ${p.R} · ${p.a} : 360 = ${ob} mm`], R1)],
      [`Die Sehne ist die gerade Verbindung. Halbiere den Ausschnitt. Dann hast du ein rechtwinkliges Dreieck mit der langen Seite R und dem Winkel ${p.a}° : 2 = ${fmt(h)}°. Gegenüber liegt die halbe Sehne.`, halb(b(ob, 's = ?'))],
      [`b) Halbe Sehne = R · sin ${fmt(h)}°. Dann mal 2: ${eq(`2 · ${p.R} · sin ${fmt(h)}° = ${l(`${os} mm`)}`)}`, mitZeilen(halb(b(ob, os)), [`s = 2 · ${p.R} · sin ${fmt(h)}° = ${os} mm`], R1)],
      [`c) ${klein ? `${p.a}° ist höchstens 90°. Dann stehen die Hilfslinien gerade nach oben: <b>parallel zur Winkelhalbierenden</b>.` : `${p.a}° ist mehr als 90°. Parallele Linien würden den Bogen schräg schneiden. Darum zeigen sie <b>zum Mittelpunkt des Bogens</b>.`}`, klein ? strich(b(ob, os), [x1, y1 - 4, x1, yo], [640 - x1, y1 - 4, 640 - x1, yo], [320, 110, 320, 170]) : strich(b(ob, os), [e1![0][0], e1![0][1], e1![1][0], e1![1][1]], [e1![2][0], e1![2][1], e1![3][0], e1![3][1]])],
      ['d) Gemessen wird entlang der Rundung. Darum ist auch die Masslinie rund: ein <b>Kreisbogen um den Mittelpunkt</b>. Vor der Zahl steht das Bogensymbol.', dazu(b(ob, os), (s) => { const X1 = klein ? [640 - x1, yo] : P(196, -h), X2 = klein ? [x1, yo] : P(196, h); pf(s, `M${X1} A196 196 0 0 1 ${X2}`); })],
      [`Kontrolle: Gerade ist kürzer als rund herum. ${os} &lt; ${ob}. Stimmt.`, mitZeilen(b(ob, os), [`${os} mm < ${ob} mm`])],
    ]);
  },
  bm28: (p) => {
    const co = Math.cos(p.phi * GRAD), si = Math.sin(p.phi * GRAD), x = f2(p.r * co), y = f2(p.r * si), b: Bild = () => B.polar(p.r, p.phi), v: Bild = () => B.polar(p.r, p.phi, [x, y]);
    const px = 190 + p.r * 1.75 * co, py = 156 - p.r * 1.75 * si, re = co > 0, ob = si > 0;
    const weg = (y0: boolean, bb = b): Bild => dazu(bb, (s) => { linie(s, 190, 156, px, 156, 5, { stroke: C.L }); if (y0) linie(s, px, 156, px, py, 5, { stroke: C.L }); });
    return E([
      [gegGes(`r = ${p.r} mm, φ = ${p.phi}°`, 'X und Y ab der Mitte'), b],
      [`Starte rechts auf der X-Achse. Dreh ${p.phi}° gegen den Uhrzeigersinn. Du landest ${re ? 'rechts' : 'links'} ${ob ? 'oben' : 'unten'}. Also muss X ${re ? 'positiv' : 'negativ'} und Y ${ob ? 'positiv' : 'negativ'} werden. Merk dir das für die Kontrolle.`, dazu(b, (s) => bogen(s, 190, 156, 34, 0, p.phi, { ...gelbForm }))],
      ['Der Weg r liegt schräg. Zerlege ihn: zuerst waagrecht, dann senkrecht. Zusammen ist das ein rechtwinkliges Dreieck mit r als langer Seite.', weg(true)],
      [`a) Der waagrechte Weg liegt am Winkel an. Dazu gehört der Cosinus: ${eq(`${p.r} · cos ${p.phi}° = ${l(`${x} mm`)}`)}`, mitZeilen(weg(false), [`X = ${p.r} · cos ${p.phi}° = ${x} mm`], R1)],
      [`b) Der senkrechte Weg liegt gegenüber. Dazu gehört der Sinus: ${eq(`${p.r} · sin ${p.phi}° = ${l(`${y} mm`)}`)}`, mitZeilen(weg(true), [`Y = ${p.r} · sin ${p.phi}° = ${y} mm`], R1)],
      [`c) Plus heisst rechts oder oben. Minus heisst links oder unten. Ein Minus bedeutet also: Der <b>Punkt liegt in der Gegenrichtung</b>. ${re && ob ? 'Hier ist beides positiv.' : `Hier ist ${!re && !ob ? 'beides' : re ? 'Y' : 'X'} negativ.`}`, weg(true, v)],
      [`Kontrolle: Der Punkt liegt ${re ? 'rechts' : 'links'} ${ob ? 'oben' : 'unten'}, die Vorzeichen passen. Und √(X² + Y²) gibt wieder ${p.r} mm. Stimmt.`, feld(v, [522, 68, 108, 28])],
    ]);
  },
  bm15: (p) => {
    const N = (i: number) => p.r[i] + 1, F = (...x: ('radius' | 'durchm' | 'abstand')[]): Bild => () => B.fehlerBild(p.r, new Set(x)), b = F('radius', 'durchm', 'abstand');
    return E([
      ['Geh bei jedem Mass die gleiche Liste durch: Stimmt das <b>Symbol</b>? Stimmt die Anzahl <b>Pfeile</b>? Ist genug <b>Abstand</b> zur Kante?', b],
      [`a) Nr. ${N(0)}: 110 ist die Höhe. Eine gerade Länge braucht kein Symbol. Zwei Pfeile sind da, der Abstand ist gross genug. <b>Nr. ${N(0)}</b> ist richtig.`, strich(nr(b, N(0)), [74, 140, 74, 250])],
      [`b) Nr. ${N(1)} zeigt auf einen Kreis. Vor der Zahl steht aber nichts. 52 könnte auch eine Länge sein. <b>Das ⌀ fehlt vor der Zahl.</b>`, nr(hebe(b, '52'), N(1))],
      [`c) Nr. ${N(2)} ist ein Radius. Er geht von der Mitte zum Bogen. Hier hat er auch in der Mitte einen Pfeil, wie ein Durchmesser. <b>Ein Radius hat nur einen Pfeil.</b>`, ring(nr(b, N(2)), 410, 200, 16)],
      [`d) Nr. ${N(3)}: Zahl und Pfeile stimmen. Die Masslinie liegt aber viel näher als bei Nr. ${N(0)}. Man verwechselt sie mit der Kante. <b>Masslinie zu nah an der Kante.</b>`, strich(nr(b, N(3)), [120, 272, 470, 272])],
      ['So ist es richtig: ⌀52 mit Symbol, R60 mit einem Pfeil am Bogen, 350 mit etwa 10 mm Abstand zur Kante.', hebe(F(), '⌀52', 'R60', '350')],
    ]);
  },
  bm31: (p) => {
    const L = p.a + p.b + p.c, c0 = String(p.c), Ls = String(L), b = (c: string, g = Ls): Bild => () => B.kette(p.a, p.b, c, g), T = fmt(p.T), v = b(`(${c0})`), mx = fmt(p.c + 3 * p.T, 2);
    return E([
      [gegGes(`Masse ${p.a}, ${p.b}, ${p.c} und ${L}, alle ±${T} mm`, 'der Fehler, die Abweichung der Kette, das Grösstmass'), b(c0)],
      [`a) Zähle zusammen: ${p.a} + ${p.b} + ${p.c} = ${L}. Das Gesamtmass sagt also nichts Neues. Ein Mass ist zu viel: <b>Die Masskette ist geschlossen.</b>`, strich(b(c0), [80, 76, 560, 76], [80, 36, 560, 36])],
      [`b) Warum ist das schlimm? Jedes der drei Teilmasse darf um ±${T} abweichen. Im schlimmsten Fall alle gleich: ${eq(`3 · ${T} = ${m(`±${fmt(3 * p.T)} mm`)}`)}`, mitZeilen(hebe(b(c0), String(p.a), String(p.b), c0), [`3 · ${T} = ±${fmt(3 * p.T)} mm`], R1)],
      [`Oben steht aber ±${T} für dieselbe Länge. Zwei Vorschriften widersprechen sich. Die Werkstatt weiss nicht, welche gilt.`, mitZeilen(b(c0), [`unten: ±${fmt(3 * p.T)} mm`, `oben: ±${T} mm`])],
      [`c) Ein Mass muss offen bleiben. Wichtig sind ${L}, ${p.a} und ${p.b}. Übrig bleibt <b>${p.c}</b>. Es kommt in Klammern.`, hebe(v, `(${c0})`)],
      [`d) Jetzt ist ${p.c} einfach der Rest. Am grössten wird er, wenn das Teil lang ist und die anderen zwei Stücke kurz sind.`, tausche(b('?', fmt(L + p.T)), [String(p.a), fmt(p.a - p.T)], [String(p.b), fmt(p.b - p.T)])],
      [eq(`${fmt(L + p.T)} − ${fmt(p.a - p.T)} − ${fmt(p.b - p.T)} = ${l(`${mx} mm`)}`), mitZeilen(tausche(b(mx, fmt(L + p.T)), [String(p.a), fmt(p.a - p.T)], [String(p.b), fmt(p.b - p.T)]), [`${fmt(L + p.T)} − ${fmt(p.a - p.T)} − ${fmt(p.b - p.T)} = ${mx} mm`], R1)],
      [`Kontrolle: ${mx} − ${p.c} = ${fmt(3 * p.T)} mm. Das sind wieder 3 · ${T}. Das offene Mass sammelt alle Abweichungen. Darum lässt man das unwichtigste offen.`, v],
    ]);
  },
};
