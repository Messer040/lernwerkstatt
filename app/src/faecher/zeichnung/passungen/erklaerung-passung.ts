// Bild-Erklärung Passungen, Karte «Passungen» (pa11–pa17, pa24, pa25, pa29, pa30, pa34).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import * as B from './bilder';
import { passung, plan, ring, vz, z0, zelle, type Paar, type Pas } from './erklaerung-bilder';
import { berIso, bildVon, fx, isoAb, minus, plus, einzel } from './erklaerung-begriffe';

// Weitere Abmasse in µm wie in aufgaben.ts (ISO2): [unteres, oberes]
const MEHR: [number, Record<string, Paar>][] = [
  [30, { m6: [8, 21] }],
  [50, { m6: [9, 25], K7: [-18, 7], M7: [-25, 0], N7: [-33, -8] }],
  [80, { K7: [-21, 9], M7: [-30, 0], N7: [-39, -9] }],
];
const abm = (n: number, k: string): Paar => isoAb(n, k) ?? MEHR.find((x) => n <= x[0])![1][k];

const art = (G: number, K: number) => (K >= 0 ? 'Spielpassung' : G <= 0 ? 'Übermasspassung' : 'Übergangspassung');
const ART_BILD: Record<string, string> = {
  Spielpassung: 'Das Wellenfeld liegt ganz unter dem Bohrungsfeld. Auch die dickste Welle passt in die kleinste Bohrung. Immer Spiel: Spielpassung.',
  Übergangspassung: 'Die Felder überdecken sich in der Höhe. Je nach Teil gibt es Spiel oder Übermass: Übergangspassung.',
  Übermasspassung: 'Das Wellenfeld liegt ganz über dem Bohrungsfeld. Auch die dünnste Welle ist grösser als die grösste Bohrung. Immer Übermass: Übermasspassung.',
};
/** Farbe im Text wie im Bild: Spiel grün, Übermass magenta. */
const wert = (x: number, ein = 'µm', d = 0) => (x >= 0 ? m : f)(`${z0(x, d)} ${ein}`);
/** Passung bei ⌀25 (Bereich 18–30) als Beispielbild. r6 usw. */
const bsp = (bn: string, wn: string) => passung({ N: 'z. B. ⌀25', bn, B: isoAb(25, bn), wn, W: isoAb(25, wn) });

// Lage der Felder in B.passungssysteme (Bild i, Feld j; j = −1 ist das feste Feld)
const SYS = { bohrung: [[0, 21], [-41, -20], [-13, 0], [15, 28], [28, 41]], welle: [[-13, 0], [20, 53], [7, 28], [0, 21]] };
const sysFeld = (b: Bild, reihe: ('bohrung' | 'welle')[], ...wo: ['bohrung' | 'welle', number][]): Bild => dazu(b, (s) => {
  for (const [a, j] of wo) {
    const i = reihe.indexOf(a), y0 = i * 235 + (a === 'bohrung' ? 118 : 158), [lo, hi] = SYS[a][j + 1], x = j < 0 ? 80 : 260 + j * 92, w = j < 0 ? 130 : 62;
    s.append(el('rect', { x: x - 4, y: y0 - hi * 1.75 - 4, width: w + 8, height: (hi - lo) * 1.75 + 8, rx: 4, fill: 'none', stroke: '#e0b400', 'stroke-width': 4.5 }));
  }
});

type Sp = { n: number; Bo: number; Wo: number; Wu: number };

export const PASSUNG: SchrittMap = {
  pa11: (p: Sp) => {
    const q = passung({ N: `N = ${p.n}`, bn: 'Bohrung', B: [0, p.Bo], wn: 'Welle', W: [p.Wu, p.Wo], ein: 'mm', dez: 2 });
    const Bg = fx(p.n + p.Bo, 2), Bk = fx(p.n, 2), Wg = fx(p.n + p.Wo, 2), Wk = fx(p.n + p.Wu, 2), H = p.Bo - p.Wu, K = -p.Wo;
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.n} ${vz(p.Bo, 2)}/0`)}, Welle ${l(`⌀${p.n} ${vz(p.Wo, 2)}/${vz(p.Wu, 2)}`)}`, 'Höchstspiel, Mindestspiel, Passungsart'), bildVon('pa11', p)],
      [`Zeichne beide Felder an die gleiche Nulllinie, zuerst die Bohrung. Ihre Grenzmasse sind ${l(Bk)} und ${l(Bg)} mm.`, q({ sicht: 1 })],
      [`Dann die Welle. Ihre Grenzmasse sind ${l(Wk)} und ${l(Wg)} mm. Sie liegt ganz unter der Bohrung.`, q()],
      [`a) Am meisten Luft: <b>grösste</b> Bohrung und <b>kleinste</b> Welle. ${eq(`${Bg} − ${Wk} = ${m(`${fx(H, 2)} mm`)}`)}`, mitZeilen(q({ g: 2 }), [`Höchstspiel = ${Bg} − ${Wk} = ${fx(H, 2)} mm`], { resultat: true })],
      [`b) Am wenigsten Luft: <b>kleinste</b> Bohrung und <b>grösste</b> Welle. ${eq(`${Bk} − ${Wg} = ${m(`${fx(K, 2)} mm`)}`)}`, mitZeilen(q({ g: 2, k: 2 }), [`Mindestspiel = ${Bk} − ${Wg} = ${fx(K, 2)} mm`], { resultat: true })],
      ['c) Auch im ungünstigsten Fall bleibt noch Luft. Das Spiel ist nie negativ. Also ist es eine Spielpassung.', q({ g: 1, k: 1 })],
      [`Kontrolle mit den Toleranzen: Bohrung ${fx(p.Bo, 2)} + Welle ${fx(p.Wo - p.Wu, 2)} = ${fx(p.Bo + p.Wo - p.Wu, 2)} mm. Höchstspiel − Mindestspiel = ${fx(H, 2)} − ${fx(K, 2)} = ${fx(H - K, 2)} mm. Gleich.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa12: (p: { n: number }) => {
    const h = isoAb(p.n, 'H7'), g = isoAb(p.n, 'g6'), n = isoAb(p.n, 'n6'), r = isoAb(p.n, 'r6');
    const q = (wn: string, W: Paar) => passung({ N: `N = ${p.n}`, bn: 'H7', B: h, wn, W });
    const qg = q('g6', g), qn = q('n6', n), qr = q('r6', r), H = h[1] - g[0], K = -g[1], UM = h[1] - r[0], UH = -r[1];
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.n} H7`)} und drei Wellen g6, n6, r6 mit ihren Abmassen in µm`, 'Spiele bei g6, Passungsart bei n6, Übermasse bei r6'), bildVon('pa12', p)],
      ['Die Bohrung bleibt immer gleich. Das ist die Idee der Einheitsbohrung. Nimm darum immer nur <b>ein</b> Paar und lass die anderen Wellen weg.', qg({ sicht: 1 })],
      [`a) H7/g6, grösste Bohrung − kleinste Welle: ${eq(`${minus(h[1], g[0])} = ${m(`${H} µm`)}`)}`, mitZeilen(qg({ g: 2 }), [`ES − ei = ${minus(h[1], g[0])} = ${H} µm`], { resultat: true })],
      [`b) H7/g6, kleinste Bohrung − grösste Welle: ${eq(`${minus(0, g[1])} = ${m(`${K} µm`)}`)}`, mitZeilen(qg({ g: 2, k: 2 }), [`EI − es = ${minus(0, g[1])} = ${K} µm`], { resultat: true })],
      [`c) H7/n6: Die Felder überdecken sich. ES − ei = ${wert(h[1] - n[0])} ist Spiel, EI − es = ${wert(-n[1])} ist Übermass. Beides kommt vor: Übergangspassung.`, qn({ g: 2, k: 2 })],
      [`d) H7/r6: Die Welle liegt ganz oben. Am wenigsten klemmt es bei grösster Bohrung und kleinster Welle: ${eq(`${minus(h[1], r[0])} = ${f(`${z0(UM)} µm`)}`)}`, mitZeilen(qr({ g: 2 }), [`ES − ei = ${minus(h[1], r[0])} = ${z0(UM)} µm`], { resultat: true })],
      [`e) Am stärksten klemmt es bei kleinster Bohrung und grösster Welle: ${eq(`${minus(0, r[1])} = ${f(`${z0(UH)} µm`)}`)} Beide Werte sind negativ, also immer Übermass.`, mitZeilen(qr({ g: 2, k: 2 }), [`EI − es = ${minus(0, r[1])} = ${z0(UH)} µm`], { resultat: true })],
      [`Kontrolle: Der Unterschied der zwei Grenzfälle ist immer T<sub>B</sub> + T<sub>W</sub> = ${h[1]} + ${g[1] - g[0]} = ${h[1] + g[1] - g[0]} µm. Bei g6: ${H} − ${K} = ${H - K}. Bei r6: ${-UH} − ${-UM} = ${UM - UH}. Stimmt.`, qr({ g: 2, k: 2 })],
    ]);
  },

  pa13: () => {
    const b: Bild = () => B.lagerstelle();
    return E([
      ['Lies zuerst die Funktion, dann wählst du. <b>Fest sitzen</b> braucht Übermass. <b>Drehen</b> braucht Spiel. <b>Genau, aber lösbar</b> braucht eine Übergangspassung.', b],
      ['Fügestelle 1 liegt zwischen Gehäuse und Buchse. Hier darf sich nichts bewegen. Die Buchse muss also immer grösser sein als die Bohrung im Gehäuse.', ring(b, 410, 90, 26, 18)],
      [`a) Bei H7/r6 liegt r6 ganz über H7. Es gibt immer Übermass. Die Buchse sitzt fest. Bei k6 oder h6 wäre auch Spiel möglich.`, bsp('H7', 'r6')({ g: 1, k: 1 })],
      ['Fügestelle 2 liegt zwischen Buchse und Welle. Hier dreht die Welle. Sie braucht Luft und Platz für den Schmierfilm.', ring(b, 380, 112, 26, 18)],
      ['b) Bei H8/f7 liegt f7 klar unter H8. Es bleibt immer Spiel. Die Welle dreht leicht. Mit n6, p6 oder r6 könnte sie klemmen.', bsp('H8', 'f7')({ g: 1, k: 1 })],
      ['c) Das Zahnrad soll genau sitzen. Leichte Hammerschläge genügen. H7/k6 gibt nur wenig Spiel oder wenig Übermass. Das Drehmoment überträgt die Passfeder.', bsp('H7', 'k6')({ g: 1, k: 1 })],
      ['d) Einheitswelle: Die Welle hat immer die Lage h. Die Bohrungen passt man an. Im Bild bleibt h6 gleich, die Bohrungen wechseln.', sysFeld(() => B.passungssysteme(['welle'], true), ['welle'], ['welle', -1])],
    ]);
  },

  pa34: (p: { r: ('bohrung' | 'welle')[]; w: number }) => {
    const A = p.r[0] === 'bohrung', b: Bild = () => B.passungssysteme(p.r), L: Bild = () => B.passungssysteme(p.r, true), P = ['F8/h6', 'G7/h6'][p.w];
    return E([
      ['Frage in jedem Bild: Welches Feld steht nur <b>einmal</b> da? Dieses breite Feld ist die «Einheit». Der Rest wird daran angepasst.', b],
      [`a) In Bild A steht ${A ? 'H7 allein. H ist gross geschrieben, also eine Bohrung. Bild A zeigt die Einheitsbohrung.' : 'h6 allein. h ist klein geschrieben, also eine Welle. Bild A zeigt die Einheitswelle.'}`, sysFeld(b, p.r, [p.r[0], -1])],
      [`b) In Bild B ist ${A ? 'die Welle h6 fest. Ihr Feld hängt unter der Nulllinie. Die Oberkante liegt genau auf 0: h, oberes Abmass 0.' : 'die Bohrung H7 fest. Ihr Feld steht auf der Nulllinie. Die Unterkante liegt genau auf 0: H, unteres Abmass 0.'}`, sysFeld(L, p.r, [p.r[1], -1])],
      [`c) Zur Einheitswelle gehört eine Paarung mit <b>h</b> hinten. Das ist ${l(P)}. Bei H7/f7, H7/n6 und H7/r6 ist die Bohrung H fest.`, sysFeld(L, p.r, ['welle', -1], ['welle', p.w])],
      ['d) Gesucht ist ein Wellenfeld, das H7 in der Höhe überdeckt. f7 und h6 liegen darunter, r6 liegt darüber. Nur n6 überdeckt H7 teilweise: Übergangspassung.', sysFeld(L, p.r, ['bohrung', -1], ['bohrung', 2])],
      ['Merke: Im Normalfall nimmt man die Einheitsbohrung. Bohrwerkzeuge und Lehren braucht man so nur für H. Wellen lassen sich leicht auf jedes Mass drehen oder schleifen.', L],
    ]);
  },

  pa29: (p: { w: number[] }) => {
    const K6 = ['f7', 'g6', 'h6', 'k6', 'n6', 'r6'], roh = bildVon('pa29', p), k = 230 / 82, y0 = 70 + 41 * k; // Lage wie in B.felder: Bereich −41 … +41 µm
    const mitH7: Bild = () => {
      const s = roh();
      const r = el('rect', { x: 112, y: y0 - 21 * k, width: 505, height: 21 * k, fill: B.FELD_B, 'fill-opacity': 0.75, stroke: C.R, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' });
      s.insertBefore(r, s.children[2]);
      txt(s, 20, y0 - 21 * k + 20, 'H7', { 'font-size': 21, fill: C.R, 'font-weight': 700 });
      return s;
    };
    const zeig = (kl: string): Bild => dazu(mitH7, (s) => s.append(el('rect', { x: 120 + K6.indexOf(kl) * 85 - 6, y: 58, width: 74, height: 254, rx: 6, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })));
    // Reihenfolge wie ANW in aufgaben.ts
    const G: [string, string, string][] = [
      ['h6', '«Gerade noch verschiebbar» heisst: fast kein Spiel, aber kein Übermass.', 'h6 berührt die Nulllinie von unten. Das kleinste Spiel ist 0.'],
      ['k6', '«Ohne grossen Kraftaufwand» heisst: kein sicheres Spiel, aber auch nur wenig Übermass.', 'k6 liegt gerade über der Nulllinie, meist noch im Bereich von H7.'],
      ['g6', '«Ohne merkliches Spiel» heisst: Die Welle dreht, soll aber genau geführt sein.', 'g6 liegt knapp unter der Nulllinie. Es bleibt ein kleines Spiel.'],
      ['n6', '«Unter Druck gefügt» heisst: eher Übermass. Die Verdrehsicherung zeigt: Das Übermass allein genügt nicht.', 'n6 liegt höher als k6, überdeckt H7 aber noch.'],
      ['f7', '«Gleitbahn, kleines Spiel» heisst: Es soll leicht gleiten. Es darf mehr Luft haben als bei g6.', 'f7 liegt klar unter der Nulllinie.'],
    ];
    return E([
      ['Lies in jedem Satz das Schlüsselwort: verschiebbar, drehend, gefügt oder gepresst. Es sagt dir, wie hoch das Wellenfeld liegen muss.', roh],
      ['Lege das Feld der Bohrung H7 darüber. Welle ganz darunter: Spiel. Teilweise darin: Übergang. Ganz darüber: Übermass. Von f nach r wird der Sitz immer fester.', mitH7],
      ...p.w.map((i, j): [string, Bild] => [`${'abc'[j]}) ${G[i][1]} ${G[i][2]} Also ${l(`H7/${G[i][0]}`)}.`, zeig(G[i][0])]),
      ['d) Eine gezogene Welle ist überall gleich dick. Man lässt sie, wie sie ist (h), und passt die Bohrungen an. Das ist die Einheitswelle.', () => B.passungssysteme(['welle'], true)],
      ['e) Eine Bohrung ist schwieriger genau zu fertigen und zu messen als eine Welle. Darum gibt man ihr oft einen Grad mehr: H7, aber g6. Ihr Feld ist höher.', bsp('H7', 'g6')()],
    ]);
  },

  pa14: (p: { n: number; TB: number; Smin: number; TW: number }) => {
    const Smax = p.Smin + p.TB + p.TW, gw = fx(p.n - p.Smin, 2), kw = fx(p.n - p.Smin - p.TW, 2), Bg = fx(p.n + p.TB, 2), ei = -p.Smin - p.TW;
    const Q: Pas = { N: `N = ${p.n}`, bn: 'Bohrung', B: [0, p.TB], wn: 'Welle ?', W: [ei, -p.Smin], ein: 'mm', dez: 2 };
    const q0 = passung({ ...Q, wl: ['es = ?', 'ei = ?'] }), q1 = passung({ ...Q, wl: [`es = ${vz(-p.Smin, 2)}`, 'ei = ?'] }), q = passung({ ...Q, wn: 'Welle' });
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.n} ${vz(p.TB, 2)}/0`)}, Mindestspiel ${m(`${fx(p.Smin, 2)} mm`)}, Höchstspiel ${m(`${fx(Smax, 2)} mm`)}`, 'Abmasse und Toleranz der Welle'), bildVon('pa14', p)],
      [`Zeichne, was du sicher kennst: das Feld der Bohrung von ${p.n},00 bis ${Bg} mm. Die Welle muss darunter liegen, denn es soll immer Spiel bleiben.`, q0({ sicht: 1 })],
      [`Vom Rand der Bohrung aus gehst du jetzt um das Spiel nach unten. Das <b>kleinste</b> Spiel misst man ab der <b>kleinsten</b> Bohrung. Dort endet die Oberkante der Welle.`, q0({ k: 2 })],
      [`a) Grösste Welle: ${eq(`${p.n},00 − ${fx(p.Smin, 2)} = ${l(`${gw} mm`)}`)} Abmass = ${gw} − ${p.n} = ${l(`${vz(-p.Smin, 2)} mm`)}`, mitZeilen(q1({ k: 2 }), [`${p.n},00 − ${fx(p.Smin, 2)} = ${gw} mm`, `es = ${vz(-p.Smin, 2)} mm`], { resultat: true })],
      [`b) Das <b>grösste</b> Spiel misst man ab der <b>grössten</b> Bohrung. Kleinste Welle: ${eq(`${Bg} − ${fx(Smax, 2)} = ${l(`${kw} mm`)}`)} Abmass = ${kw} − ${p.n} = ${l(`${vz(ei, 2)} mm`)}`, mitZeilen(q({ g: 2, k: 2 }), [`${Bg} − ${fx(Smax, 2)} = ${kw} mm`, `ei = ${vz(ei, 2)} mm`], { resultat: true })],
      [`c) Toleranz der Welle = Höhe des Felds: ${eq(`${gw} − ${kw} = ${m(`${fx(p.TW, 2)} mm`)}`)}`, mitZeilen(einzel({ N: p.n, n: 'Welle', welle: true, ab: [ei, -p.Smin], dez: 2, ein: 'mm' }, 4), [`T_W = ${gw} − ${kw} = ${fx(p.TW, 2)} mm`], { resultat: true })],
      [`Kontrolle: Beide Toleranzen zusammen ${fx(p.TB, 2)} + ${fx(p.TW, 2)} = ${fx(p.TB + p.TW, 2)} mm. Unterschied der Spiele ${fx(Smax, 2)} − ${fx(p.Smin, 2)} = ${fx(Smax - p.Smin, 2)} mm. Gleich, also richtig.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa15: (p: { T: number; w: { lo: number; hi: number; art: string }[] }) => {
    const roh = bildVon('pa15', p), q = (i: number) => passung({ N: 'N', bn: 'Bohrung', B: [0, p.T], wn: `Welle ${i + 1}`, W: [p.w[i].lo, p.w[i].hi], bl: ['', ''], wl: ['', ''] });
    const zwei = (i: number): [string, Bild][] => [
      [`${'ab'[i]}) Vergleiche nur die Bohrung mit Welle ${i + 1}. Wo liegt das blaue Feld: darunter, darüber oder auf gleicher Höhe?`, q(i)()],
      [ART_BILD[p.w[i].art], q(i)({ g: 1, k: 1 })],
    ];
    return E([
      ['Du brauchst keine Zahlen. Schau nur auf die Höhe der Felder. Hoch im Bild heisst grosses Mass, tief heisst kleines Mass.', roh],
      ...zwei(0), ...zwei(1),
      ['Prüfe dich selbst: Ziehe in Gedanken eine waagrechte Linie durch die Kanten der Bohrung. Schneidet sie das Wellenfeld, ist es eine Übergangspassung.', dazu(roh, (s) => {
        const max = Math.max(p.T, ...p.w.map((x) => x.hi)), min = Math.min(0, ...p.w.map((x) => x.lo)), k = 230 / (max - min);
        for (const v of [0, p.T]) s.append(el('line', { x1: 110, y1: 70 + (max - v) * k, x2: 625, y2: 70 + (max - v) * k, stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '8 5' }));
      })],
    ]);
  },

  pa16: (p: { n: number; bo: string; we: string }) => {
    const b = isoAb(p.n, p.bo), w = isoAb(p.n, p.we), H = b[1] - w[0], K = b[0] - w[1];
    const q = passung({ N: `N = ${p.n}`, bn: p.bo, B: b, wn: p.we, W: w });
    const kollege: Bild = () => plan({ N: `N = ${p.n}`, felder: [{ n: p.bo, lo: b[0], hi: b[1], art: 'B' }, { n: p.we, lo: w[0], hi: w[1], art: 'W' }], ab: [{ von: b[1], bis: w[1], t: ['Kollege:', `${b[1] - w[1]} µm`], farbe: '#d32f2f' }] });
    return E([
      [gegGes(`${l(`⌀${p.n} ${p.bo}/${p.we}`)} und die Rechnung des Kollegen: ES − es = ${b[1] - w[1]} µm, EI − ei = ${b[0] - w[0]} µm`, 'der Fehler, das richtige Höchst- und Mindestspiel'), q()],
      ['Prüfe nicht zuerst die Zahlen, sondern den Gedanken. Wann ist am meisten Luft? Wenn das Loch <b>gross</b> und die Welle <b>klein</b> ist.', q({ g: 1 })],
      [`a) Der Kollege misst von ES bis es. Das ist grösste Bohrung und <b>grösste</b> Welle. Er hat die Grenzmasse falsch gepaart. Vorzeichen und Einheit stimmen.`, kollege],
      [`b) Richtig ist der Weg von der obersten Kante bis zur untersten Kante: ${eq(`ES − ei = ${minus(b[1], w[0])} = ${m(`${H} µm`)}`)}`, mitZeilen(q({ g: 2 }), [`ES − ei = ${minus(b[1], w[0])} = ${H} µm`], { resultat: true })],
      [`c) Am wenigsten Luft: kleines Loch, grosse Welle. Das sind die beiden Kanten bei der Lücke: ${eq(`EI − es = ${minus(b[0], w[1])} = ${m(`${K} µm`)}`)}`, mitZeilen(q({ g: 2, k: 2 }), [`EI − es = ${minus(b[0], w[1])} = ${K} µm`], { resultat: true })],
      [`Kontrolle: ${H} − ${K} = ${H - K} µm. Toleranzen: ${b[1] - b[0]} + ${w[1] - w[0]} = ${H - K} µm. Beim Kollegen käme ${b[1] - w[1]} − ${-w[0]} = ${z0(b[1] - w[1] + w[0])} µm heraus. Das passt nicht.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa17: (p: { n: number; we: string }) => {
    const b = isoAb(p.n, 'H7'), w = isoAb(p.n, p.we), H = b[1] - w[0], K = b[0] - w[1], A = art(H, K), br = [140, 130, 130], t = bildVon('pa17', p);
    const rw = ['H7', 'f7', 'g6', 'h6', 'k6', 'n6'].indexOf(p.we) + 1, q = passung({ N: `N = ${p.n}`, bn: 'H7', B: b, wn: p.we, W: w });
    const Go = fx(p.n + b[1] / 1000), Gu = fx(p.n + w[0] / 1000);
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.we}`)}, Tabelle für den Bereich ${berIso(p.n)} mm`, 'Höchstmass Bohrung, Mindestmass Welle, Höchstspiel, Passungsart'), t],
      [`Zuerst nur ablesen. Bohrung H7: ${vz(b[1])} und ${vz(b[0])} µm. Welle ${p.we}: ${vz(w[1])} und ${vz(w[0])} µm.`, zelle(t, br, [1], [rw])],
      [`a) ${eq(`${plus(p.n, b[1] / 1000)} = ${l(`${Go} mm`)}`)} Das obere Abmass gehört zum Höchstmass.`, mitZeilen(hebe(q({ sicht: 1 }), `ES = ${vz(b[1])}`), [`${plus(p.n, b[1] / 1000)} = ${Go} mm`], { resultat: true })],
      [`b) ${eq(`${plus(p.n, w[0] / 1000)} = ${l(`${Gu} mm`)}`)} Das untere Abmass gehört zum Mindestmass.`, mitZeilen(hebe(q(), `ei = ${vz(w[0])}`), [`${plus(p.n, w[0] / 1000)} = ${Gu} mm`], { resultat: true })],
      [`c) Grösste Bohrung − kleinste Welle, direkt mit den Abmassen: ${eq(`${minus(b[1], w[0])} = ${m(`${H} µm`)}`)}`, mitZeilen(q({ g: 2 }), [`ES − ei = ${minus(b[1], w[0])} = ${H} µm`], { resultat: true })],
      [`d) Jetzt der andere Grenzfall: ${eq(`EI − es = ${minus(b[0], w[1])} = ${wert(K)}`)} ${K >= 0 ? 'Er ist auch positiv. Es gibt immer Spiel.' : 'Er ist negativ. Es kann also auch Übermass geben.'} Darum: ${A}.`, mitZeilen(q({ g: 2, k: 2 }), [`EI − es = ${minus(b[0], w[1])} = ${z0(K)} µm`], { resultat: true })],
      [`Kontrolle von c) mit den Grenzmassen: ${Go} − ${Gu} = ${fx(H / 1000)} mm = ${H} µm. Gleich. ${ART_BILD[A].split('. ')[0]}.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa24: (p: { n: number; we: string }) => {
    const b = abm(p.n, 'H7'), w = abm(p.n, p.we), H = b[1] - w[0], K = b[0] - w[1], q = passung({ N: `N = ${p.n}`, bn: 'H7', B: b, wn: p.we, W: w });
    const GoB = fx(p.n + b[1] / 1000), GoW = fx(p.n + w[1] / 1000), GuW = fx(p.n + w[0] / 1000);
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.we}`)}: ES = ${vz(b[1])} µm, EI = 0, es = ${vz(w[1])} µm, ei = ${vz(w[0])} µm`, 'Grenzmasse, Höchstspiel, Höchstübermass'), bildVon('pa24', p)],
      [`a) Bohrung, Oberkante: ${eq(`G<sub>oB</sub> = ${plus(p.n, b[1] / 1000)} = ${l(`${GoB} mm`)}`)} Die Unterkante liegt bei ${p.n},000 mm.`, mitZeilen(q({ sicht: 1 }), [`G_oB = ${plus(p.n, b[1] / 1000)} = ${GoB} mm`], { resultat: true })],
      [`b) Welle, Oberkante: ${eq(`G<sub>oW</sub> = ${plus(p.n, w[1] / 1000)} = ${l(`${GoW} mm`)}`)}`, mitZeilen(hebe(q(), `es = ${vz(w[1])}`), [`G_oW = ${plus(p.n, w[1] / 1000)} = ${GoW} mm`], { resultat: true })],
      [`c) Welle, Unterkante: ${eq(`G<sub>uW</sub> = ${plus(p.n, w[0] / 1000)} = ${l(`${GuW} mm`)}`)} Beide Felder überdecken sich. Darum gibt es zwei verschiedene Grenzfälle.`, mitZeilen(hebe(q(), `ei = ${vz(w[0])}`), [`G_uW = ${plus(p.n, w[0] / 1000)} = ${GuW} mm`], { resultat: true })],
      [`d) Grenzfall «locker»: grösste Bohrung, kleinste Welle. ${eq(`${GoB} − ${GuW} = ${fx(H / 1000)} mm = ${m(`${H} µm`)}`)} Positiv, also Spiel.`, mitZeilen(q({ g: 2 }), [`P_SH = ${GoB} − ${GuW}`, `P_SH = ${fx(H / 1000)} mm = ${H} µm`], { resultat: true })],
      [`e) Grenzfall «fest»: kleinste Bohrung, grösste Welle. ${eq(`${p.n},000 − ${GoW} = ${z0(K / 1000, 3)} mm = ${f(`${z0(K)} µm`)}`)} Negativ, also Übermass.`, mitZeilen(q({ g: 2, k: 2 }), [`${p.n},000 − ${GoW} = ${z0(K / 1000, 3)} mm`, `Höchstübermass = ${z0(K)} µm`], { resultat: true })],
      [`Kontrolle: Spiel und Übermass zusammen müssen T<sub>B</sub> + T<sub>W</sub> geben. ${H} + ${-K} = ${H - K} µm und ${b[1] - b[0]} + ${w[1] - w[0]} = ${H - K} µm. Stimmt. Es ist eine Übergangspassung.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa25: (p: { n: number; we: string }) => {
    const b = abm(p.n, 'H7'), w = abm(p.n, p.we), TB = b[1] - b[0], TW = w[1] - w[0], PT = TB + TW, H = b[1] - w[0], K = b[0] - w[1], A = art(H, K);
    const Q: Pas = { N: `N = ${p.n}`, bn: 'H7', B: b, wn: p.we, W: w }, q = passung(Q);
    const tol = (z: number): Bild => () => plan({ N: Q.N, felder: [{ n: 'H7', lo: b[0], hi: b[1], art: 'B' }, { n: p.we, lo: w[0], hi: w[1], art: 'W' }], ab: [{ von: b[0], bis: b[1], t: [`T_B = ${TB} µm`], farbe: C.M, zeig: z > 0 }, { von: w[0], bis: w[1], t: ['T_W =', `${TW} µm`], farbe: C.M, zeig: z > 1 }] });
    const probe = A === 'Spielpassung' ? `Höchstspiel − Mindestspiel = ${H} − ${K}` : A === 'Übergangspassung' ? `Höchstspiel + Höchstübermass (ohne Minus) = ${H} + ${-K}` : `Höchstübermass − Mindestübermass (ohne Minus) = ${-K} − ${-H}`;
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.we}`)}, Abmasse im Bild in µm`, 'T<sub>B</sub>, T<sub>W</sub>, Passtoleranz P<sub>T</sub>, Passungsart'), bildVon('pa25', p)],
      [`a) Die Toleranz ist die Höhe eines Felds. Bohrung: ${eq(`T<sub>B</sub> = ${minus(b[1], b[0])} = ${m(`${TB} µm`)}`)}`, mitZeilen(tol(1), [`T_B = ${minus(b[1], b[0])} = ${TB} µm`], { resultat: true })],
      [`b) Welle: ${eq(`T<sub>W</sub> = ${minus(w[1], w[0])} = ${m(`${TW} µm`)}`)}${w[1] < 0 ? ' Minus und Minus gibt Plus.' : ''}`, mitZeilen(tol(2), [`T_W = ${minus(w[1], w[0])} = ${TW} µm`], { resultat: true })],
      [`c) Die Bohrung kann um ${TB} µm schwanken, die Welle um ${TW} µm. Im schlimmsten Fall kommt beides zusammen: ${eq(`P<sub>T</sub> = ${TB} + ${TW} = ${m(`${PT} µm`)}`)}`, mitZeilen(tol(2), [`P_T = ${TB} + ${TW} = ${PT} µm`], { resultat: true })],
      [`d) ${ART_BILD[A]}`, q({ g: 1, k: 1 })],
      [`Kontrolle über die Grenzfälle: ${probe} = ${PT} µm. Das ist wieder P<sub>T</sub>.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa30: (p: { D: number; kl: string }) => {
    const b = abm(p.D, p.kl), r = p.D <= 50 ? 11 : 13, H = b[1] + r, K = b[0], q = passung({ N: `N = ${p.D}`, bn: p.kl, B: b, wn: 'Ring', W: [-r, 0] });
    const Go = fx(p.D + b[1] / 1000), Gu = fx(p.D + b[0] / 1000), Rk = fx(p.D - r / 1000);
    return E([
      [gegGes(`Gehäuse ${l(`⌀${p.D} ${p.kl}`)}: ES = ${vz(b[1])} µm, EI = ${vz(b[0])} µm. Aussenring ${l(`⌀${p.D} 0/−${fx(r / 1000)}`)}`, 'Grenzmasse der Bohrung, Höchstspiel, Höchstübermass, System'), bildVon('pa30', p)],
      ['Wer ist hier die Welle? Der Aussenring steckt <b>innen</b> im Gehäuse. Er hat ein Aussenmass und zählt als Welle. Das Gehäuse ist die Bohrung.', q({ sicht: 1 })],
      [`a) Oberkante der Bohrung: ${eq(`G<sub>oB</sub> = ${plus(p.D, b[1] / 1000)} = ${l(`${Go} mm`)}`)}`, mitZeilen(hebe(q({ sicht: 1 }), `ES = ${vz(b[1])}`), [`G_oB = ${plus(p.D, b[1] / 1000)} = ${Go} mm`], { resultat: true })],
      [`b) Unterkante der Bohrung: ${eq(`G<sub>uB</sub> = ${plus(p.D, b[0] / 1000)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(hebe(q({ sicht: 1 }), `EI = ${vz(b[0])}`), [`G_uB = ${plus(p.D, b[0] / 1000)} = ${Gu} mm`], { resultat: true })],
      [`c) Zeichne den Ring dazu: es = 0, ei = −${r}. Am meisten Luft gibt es bei grösster Bohrung und kleinstem Ring: ${eq(`${Go} − ${Rk} = ${m(`${H} µm`)}`)}`, mitZeilen(q({ g: 2 }), [`P_SH = ${Go} − ${Rk}`, `P_SH = ${fx(H / 1000)} mm = ${H} µm`], { resultat: true })],
      [`d) Am stärksten klemmt es bei kleinster Bohrung und grösstem Ring: ${eq(`${Gu} − ${p.D},000 = ${f(`${z0(K)} µm`)}`)} Negativ heisst Übermass.`, mitZeilen(q({ g: 2, k: 2 }), [`${Gu} − ${p.D},000 = ${z0(K / 1000, 3)} mm`, `Höchstübermass = ${z0(K)} µm`], { resultat: true })],
      [`e) Das Lager kaufst du fertig. Sein Ring liegt immer wie h an der Nulllinie. Angepasst wird nur die Bohrung (hier ${p.kl}). Also Einheitswelle.`, hebe(q({ g: 1, k: 1 }), 'es = 0')],
      [`Kontrolle: ${H} + ${-K} = ${H - K} µm. Toleranzen: Bohrung ${b[1] - b[0]} + Ring ${r} = ${b[1] - b[0] + r} µm. Stimmt. Spiel und Übermass sind möglich: Übergangspassung.`, q({ g: 2, k: 2 })],
    ]);
  },
};
