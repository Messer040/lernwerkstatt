// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5 und 9, Grundfunktionen nach MW 1.1. Eigene Baugruppen, eigene Werte, eigene Bilder.
// Spannstift: Mindest-Abscherkraft NA S. 273. Spannsatz: erfundener Musterkatalog, in sich gerechnet (T = F_ax · d : 2).
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { C, blatt, boden, el, line, mittellinie, moment, txt } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';
import { bolzen, stiftKraft } from './rechnen';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';
type S = SVGSVGElement;
const FS = 20;
const teil = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2 }));
const pos = (s: S, n: number, x: number, y: number, zx: number, zy: number) => {
  line(s, x, y, zx, zy); s.append(el('circle', { cx: zx, cy: zy, r: 3.5, fill: C.INK }));
  s.append(el('circle', { cx: x, cy: y, r: 17, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, x, y + 7, String(n), { 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 600 });
};
/** Tabelle mit Kopfzeile. X = Spaltengrenzen. */
export function tabelle(s: S, X: number[], Y0: number, kopf: string[], zeilen: string[][], zh = 36) {
  const n = X.length - 1, N = zeilen.length + 1;
  [kopf, ...zeilen].forEach((z, r) => z.forEach((w, i) => txt(s, (X[i] + X[i + 1]) / 2, Y0 + r * zh + zh / 2 + 7, w, { 'font-size': FS, 'text-anchor': 'middle', ...(r ? {} : { 'font-weight': 600 }) })));
  for (let r = 0; r <= N; r++) line(s, X[0], Y0 + r * zh, X[n], Y0 + r * zh, { 'stroke-width': r < 2 ? 2 : 1 });
  X.forEach((x) => line(s, x, Y0, x, Y0 + N * zh));
}

/** Seilwinde mit Positionsnummern: 1 Lager, 2 Schraube, 3 Riemen, 4 Spannstift, 5 Seil. */
export function winde(): S {
  const s = blatt(400, 'Seilwinde mit fünf Positionsnummern'), y = 170;
  boden(s, 40, 318, 560, 16);
  for (const x of [110, 400]) { // Lagerböcke mit Lager im Schnitt
    s.append(el('path', { d: `M${x - 40},318 V296 H${x - 26} V${y - 54} H${x + 26} V296 H${x + 40} V318 Z`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
    for (const v of [-1, 1]) {
      teil(s, x - 20, v < 0 ? y - 46 : y + 20, 40, 26, '#fff');
      s.append(el('circle', { cx: x, cy: y + v * 33, r: 9, fill: '#d5dbe3', stroke: C.INK, 'stroke-width': 1.5 }));
    }
    for (const dx of [-33, 33]) teil(s, x + dx - 5, 286, 10, 32, '#e3e8ee');
  }
  teil(s, 70, y - 20, 480, 40); // Welle
  teil(s, 170, y - 62, 170, 124, '#bcd3ee'); teil(s, 160, y - 78, 12, 156, '#bcd3ee'); teil(s, 338, y - 78, 12, 156, '#bcd3ee'); // Trommel
  for (let i = 0; i < 7; i++) teil(s, 176 + i * 12, y - 68, 10, 136, '#b58a52');
  line(s, 265, y - 50, 265, 382, { stroke: '#8a6431', 'stroke-width': 8 });
  teil(s, 470, y - 70, 50, 140, '#bcd3ee'); // Scheibe
  teil(s, 476, 20, 38, y - 20 + 62, '#3b3f46'); // Riemen
  teil(s, 452, y - 34, 18, 68, '#bcd3ee'); teil(s, 457, y - 34, 8, 68, '#f3d98b'); // Nabe mit Stift
  mittellinie(s, 56, y, 570, y);
  pos(s, 1, 40, 60, 104, y - 34); pos(s, 2, 40, 240, 77, 294); pos(s, 3, 580, 60, 506, 70);
  pos(s, 4, 560, 262, 461, y + 28); pos(s, 5, 320, 362, 266, 350);
  return s;
}
type Grund = 0 | 1 | 2;
const GRUND = ['Verbinden', 'Tragen', 'Übertragen'];
const TEILE: [string, Grund, string][] = [
  ['Rillenkugellager', 1, 'Das Lager trägt und stützt die Welle.'],
  ['Sechskantschraube', 0, 'Die Schraube hält den Lagerbock lösbar am Gestell fest.'],
  ['Riemen', 2, 'Der Riemen leitet Bewegung und Drehmoment vom Motor zur Welle.'],
  ['Spannstift', 0, 'Der Stift hält die Scheibe auf der Welle fest.'],
  ['Seil', 2, 'Das Seil leitet Zugkraft und Bewegung zur Last.'],
];

/** Musterkatalog Spannsatz (erfunden): d × D, axiale Haltekraft in kN, Anziehdrehmoment in Nm. */
export const SPANNSATZ = [
  { d: 30, D: 55, Fax: 34, TA: 17 },
  { d: 40, D: 65, Fax: 52, TA: 17 },
  { d: 50, D: 80, Fax: 78, TA: 41 },
  { d: 70, D: 110, Fax: 124, TA: 41 },
];
/** Übertragbares Drehmoment in Nm aus Haltekraft in kN und Wellendurchmesser in mm. */
export const spannMoment = (Fax: number, d: number) => (Fax * d) / 2;

export function spannsatz(): S {
  const s = blatt(430, 'Spannsatz zwischen Welle und Riemenscheibe im Schnitt, mit Tabelle'), y = 190;
  // obere Hälfte im Schnitt
  teil(s, 60, y - 46, 300, 46); // Welle
  s.append(el('polygon', { points: `120,${y - 160} 320,${y - 160} 320,${y - 96} 250,${y - 96} 250,${y - 46} 120,${y - 46}`, fill: '#bcd3ee', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('polygon', { points: `250,${y - 46} 320,${y - 46} 320,${y - 58} 250,${y - 70}`, fill: '#f3d98b', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('polygon', { points: `250,${y - 96} 320,${y - 96} 320,${y - 58} 250,${y - 70}`, fill: '#e5bd5b', stroke: C.INK, 'stroke-width': 2 }));
  teil(s, 320, y - 100, 12, 56, '#e5bd5b'); teil(s, 332, y - 88, 16, 26, '#d5dbe3'); teil(s, 276, y - 80, 44, 10, '#d5dbe3');
  mittellinie(s, 40, y, 390, y);
  txt(s, 150, y - 118, 'Scheibe', { 'font-size': FS }); txt(s, 80, y - 14, 'Welle ⌀d', { 'font-size': FS });
  line(s, 342, y - 76, 420, y - 130); txt(s, 426, y - 126, 'Spannschraube', { 'font-size': FS });
  line(s, 300, y - 52, 420, y - 62); txt(s, 426, y - 56, 'Innenring', { 'font-size': FS });
  line(s, 300, y - 90, 420, y - 96); txt(s, 426, y - 91, 'Aussenring', { 'font-size': FS });
  tabelle(s, [40, 200, 360, 480, 610], 226, ['d × D mm', 'F_ax kN', 'T Nm', 'T_A Nm'], SPANNSATZ.map((z) => [`${z.d} × ${z.D}`, fmt(z.Fax), '?', fmt(z.TA)]));
  return s;
}

/** Zweischnittige Mindest-Abscherkraft von Spannstiften ISO 8752 in kN (NA S. 273). */
export const SPANNSTIFT_F: Record<number, number> = { 4: 11.24, 5: 17.54, 6: 26.04, 8: 42.76, 10: 70.16 };

export function querstift(d: number, dW: number, zeilen: number[]): S {
  const s = blatt(380, 'Hebelnabe mit quer eingesetztem Spannstift und Tabelle'), y = 170, r = 46;
  for (const v of [-1, 1]) { s.append(el('rect', { x: 90, y: v < 0 ? y - r - 40 : y + r, width: 130, height: 40, fill: '#bcd3ee', stroke: C.INK, 'stroke-width': 2 })); }
  teil(s, 40, y - r, 250, 2 * r);
  teil(s, 147, y - r - 40, 16, 2 * r + 80, '#f3d98b');
  mittellinie(s, 24, y, 306, y); mittellinie(s, 155, y - r - 58, 155, y + r + 58);
  for (const v of [-1, 1]) line(s, 143, y + v * r, 167, y + v * r, { stroke: C.V, 'stroke-width': 6 });
  txt(s, 186, y - r - 52, `Stift d = ${d}`, { 'font-size': FS });
  txt(s, 180, y + 30, `⌀${dW}`, { 'font-size': FS, fill: C.L });
  txt(s, 30, y + r + 76, 'orange: Scherflächen', { 'font-size': FS, fill: C.V });
  moment(s, 262, y - 6, 30, true);
  txt(s, 270, y - 60, 'M', { 'font-size': FS, fill: C.M, 'font-weight': 600 });
  txt(s, 350, 36, 'Spannstift ISO 8752', { 'font-size': FS, 'font-weight': 600 });
  tabelle(s, [350, 430, 620], 52, ['d mm', 'F_min kN'], zeilen.map((z) => [String(z), fmt(SPANNSTIFT_F[z], 2)]));
  txt(s, 350, 52 + 36 * (zeilen.length + 1) + 28, 'F_min: Abscherkraft,', { 'font-size': FS, fill: C.GRAU });
  txt(s, 350, 52 + 36 * (zeilen.length + 1) + 54, 'zweischnittig', { 'font-size': FS, fill: C.GRAU });
  return s;
}

type Normteil = 'splint' | 'bolzen' | 'spann';
/** Drei Normteile A bis C, gezeichnet wie in einer Stückliste. */
export function normteile(r: Normteil[]): S {
  const s = blatt(440, 'Drei Normteile A, B und C');
  r.forEach((t, i) => {
    const y = 80 + i * 140;
    txt(s, 24, y + 10, 'ABC'[i], { 'font-size': 28, 'font-weight': 700 });
    if (t === 'splint') {
      s.append(el('circle', { cx: 170, cy: y, r: 24, fill: 'none', stroke: C.INK, 'stroke-width': 13 }), el('circle', { cx: 170, cy: y, r: 24, fill: 'none', stroke: '#c9d2dc', 'stroke-width': 9 }));
      teil(s, 192, y - 10, 300, 10, '#c9d2dc'); teil(s, 192, y, 262, 10, '#c9d2dc');
    } else if (t === 'bolzen') {
      teil(s, 130, y - 46, 22, 92); teil(s, 152, y - 30, 330, 60);
      s.append(el('circle', { cx: 452, cy: y, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      mittellinie(s, 112, y, 504, y); mittellinie(s, 452, y - 40, 452, y + 40);
    } else {
      teil(s, 150, y - 22, 330, 44, '#f3d98b'); line(s, 150, y - 5, 480, y - 5, { 'stroke-width': 2 }); line(s, 150, y + 3, 480, y + 3, { 'stroke-width': 2 });
      line(s, 164, y - 22, 164, y + 22); line(s, 466, y - 22, 466, y + 22);
      // Ansicht von vorne: geschlitzter Ring
      s.append(el('path', { d: `M${560 + 21},${y - 6} A22,22 0 1 0 ${560 + 21},${y + 6}`, fill: 'none', stroke: C.INK, 'stroke-width': 10 }), el('path', { d: `M${560 + 21},${y - 6} A22,22 0 1 0 ${560 + 21},${y + 6}`, fill: 'none', stroke: '#f3d98b', 'stroke-width': 6 }));
    }
  });
  return s;
}

export const PROBETEST: Task[] = sauber([
  task({
    id: 'wn47', karte: 'probetest', stufe: 1, familie: 'bild', src: `${SRC}; Grundfunktionen: MW 1.1`,
    title: 'Seilwinde: Verbinden, Tragen oder Übertragen?',
    gen: () => ({ t: mischen([0, 1, 2, 3, 4]).slice(0, 3), o: ord(4, 4) }),
    draw: () => winde(),
    text: (p) => `Das Bild zeigt eine Seilwinde. Welche Grundfunktion erfüllen a) Pos. ${p.t[0] + 1}, b) Pos. ${p.t[1] + 1} und c) Pos. ${p.t[2] + 1}? d) Ordnen Sie die Betrachtungsebenen von klein nach gross. e) Wann gilt ein Teil als Maschinenelement?`,
    asks: (p) => [
      ...p.t.map((i, n): ChoiceAsk => ({
        kind: 'choice', k: `${'abc'[n]}) Pos. ${i + 1} (${TEILE[i][0]})`, opts: GRUND, a: TEILE[i][1],
        why: GRUND.map((_, g) => (g === TEILE[i][1] ? undefined : TEILE[i][2])),
      })),
      W('d) Von klein nach gross', p.o[0], 'Element, Gruppe, Einrichtung, System', [
        ['Element, Einrichtung, Gruppe, System', 'Mehrere Gruppen ergeben erst eine Einrichtung.'],
        ['Gruppe, Element, Einrichtung, System', 'Eine Gruppe besteht aus Elementen. Das Element ist das Kleinste.'],
        ['Element, Gruppe, System, Einrichtung', 'Ein System besteht aus mehreren Einrichtungen.'],
      ]),
      W('e) Maschinenelement', p.o[1], 'Wenn es eine bestimmte Funktion erfüllt und man es nicht weiter zerlegt.', [
        ['Wenn es eine bestimmte Funktion erfüllt und aus einem Werkstoff besteht.', 'Ein Wälzlager hat Teile aus mehreren Werkstoffen und gilt doch als ein Element.'],
        ['Wenn es genormt ist und man es mit einer Schraube befestigt.', 'Genormt oder geschraubt ist nicht entscheidend. Es zählt die Funktion.'],
        ['Wenn es sich dreht und ein Drehmoment überträgt.', 'Eine Schraube dreht im Betrieb nicht und ist auch ein Maschinenelement.'],
      ]),
    ],
    tipps: () => ['Frage bei jedem Teil: Was würde ohne dieses Teil passieren?', 'Fällt etwas auseinander: Verbinden. Fehlt die Stütze: Tragen. Kommt keine Bewegung an: Übertragen.', 'Ein Kugellager kauft und ersetzt man als ein Teil.'],
    loesung: (p) => [
      ...p.t.map((i, n) => `${'abc'[n]}) Pos. ${i + 1}, ${TEILE[i][0]}: ${GRUND[TEILE[i][1]]}. ${TEILE[i][2]}`),
      'd) Element (Lager) → Gruppe (Lagerbock mit Lager und Schrauben) → Einrichtung (Winde) → System (Krananlage).',
      'e) Elemente sind die kleinsten Einheiten, die man bei der Betrachtung nicht weiter zerlegt.',
    ],
  }),
  task({
    id: 'wn48', karte: 'probetest', stufe: 3, familie: 'kette', src: SRC,
    title: 'Spannsatz statt Passfeder',
    gen: () => { const z = pick(SPANNSATZ), nu = pick([1.4, 1.6, 2, 2.5]); return { z, M: Math.round(spannMoment(z.Fax, z.d) / nu / 10) * 10, o: ord(4, 4) }; },
    draw: () => spannsatz(),
    text: (p) => `Ein Spannsatz ${p.z.d} × ${p.z.D} verbindet eine Riemenscheibe mit der Welle. Die Tabelle ist ein Musterkatalog, die Spalte T fehlt. Im Betrieb wirkt ${m(`M = ${fmt(p.M)} Nm`)}. a) Welches Drehmoment T kann er übertragen? b) Welche Sicherheit gegen Rutschen hat er? c) Wie stark zieht man die Spannschrauben an? d) Welchen Vorteil hat er gegenüber der Passfeder? e) Wie zieht man die Schrauben richtig an?`,
    asks: (p) => {
      const T = spannMoment(p.z.Fax, p.z.d);
      return [
        { k: 'a) T', unit: 'Nm', v: T }, { k: 'b) Sicherheit ν', unit: '', v: T / p.M, tol: 0.03 }, { k: 'c) T_A', unit: 'Nm', v: p.z.TA, exakt: true },
        W('d) Vorteil', p.o[0], 'Er braucht keine Nut, sitzt ohne Spiel und lässt sich in jeder Lage klemmen.', [
          ['Er braucht keine Schrauben, ist billiger und überträgt das Moment durch Form.', 'Er braucht Schrauben und kostet mehr. Er wirkt durch Reibung, nicht durch Form.'],
          ['Er braucht weniger Platz, hat Spiel und lässt sich im Betrieb verschieben.', 'Er braucht mehr Platz in der Nabe und sitzt ohne Spiel fest.'],
          ['Er braucht eine kürzere Nut, sitzt ohne Spiel und lässt sich nicht lösen.', 'Er braucht gar keine Nut. Und man kann ihn wieder lösen.'],
        ]),
        W('e) Anziehen', p.o[1], 'Über Kreuz, in mehreren Stufen, mit dem Drehmomentschlüssel.', [
          ['Der Reihe nach, jede Schraube sofort ganz, mit dem Drehmomentschlüssel.', 'So stellen sich die Ringe schief. Über Kreuz und in Stufen anziehen.'],
          ['Über Kreuz, in mehreren Stufen, von Hand nach Gefühl.', 'Dann kennt man die Klemmkraft nicht. Der Katalog gibt T_A vor.'],
          ['Über Kreuz, in einer Stufe, mit dem Schlagschrauber.', 'Der Schlagschrauber streut stark. Und eine Stufe verkantet die Ringe.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.z.Fax * p.z.d, msg: 'Der Hebelarm ist der Radius d : 2, nicht der Durchmesser.' },
      { ask: 0, v: (p.z.Fax * p.z.D) / 2, msg: 'Er rutscht zuerst innen an der Welle. Dort ist der Radius am kleinsten: d : 2.' },
      { ask: 1, v: p.M / spannMoment(p.z.Fax, p.z.d), msg: 'Umgekehrt: Sicherheit = übertragbares Moment durch vorhandenes Moment.' },
    ],
    tipps: () => ['Der Spannsatz hält durch Reibung auf dem Umfang der Welle.', 'T = F_ax · d : 2. kN mal mm gibt Nm.', 'ν = T : M.'],
    loesung: (p) => {
      const T = spannMoment(p.z.Fax, p.z.d);
      return [
        `a) ${eq(`${m('T')} = ${f('F_ax')} · ${l('d')} : 2 = ${fmt(p.z.Fax)} kN · ${p.z.d} mm : 2 = ${fmt(T)} Nm`)}`,
        `b) ${eq(`ν = ${m('T')} : ${m('M')} = ${fmt(T)} Nm : ${fmt(p.M)} Nm = ${fmt(T / p.M, 2)}`)}`,
        `c) Tabelle, Zeile ${p.z.d} × ${p.z.D}: ${m(`T_A = ${p.z.TA} Nm`)}`,
        'd) Keine Nut: kleinere Kerbwirkung und dünnere Welle. Ohne Spiel: gut bei Stössen und wechselnder Drehrichtung. Stufenlos einstellbar und lösbar.',
        'e) Über Kreuz und in Stufen, damit die Kegelringe gerade bleiben. Flächen vorher nach Katalog reinigen und ölen.',
        'Die gleiche Reibungskraft hält entweder eine Axialkraft oder ein Drehmoment. Darum gehört zu F_ax genau ein T.',
      ];
    },
  }),
  task({
    id: 'wn49', karte: 'probetest', stufe: 3, familie: 'kette', src: `${SRC}; Abscherkraft: NA S. 273`,
    title: 'Schalthebel: Hält der Spannstift?',
    gen: () => {
      const k = pick([0, 1]), zeilen = [4, 5, 6, 8, 10].slice(k, k + 4), d = pick(zeilen), dW = d * pick([3.5, 4, 5]), ziel = pick([1.8, 2.2, 3, 4]);
      return { zeilen, d, dW, M: Math.max(5, Math.round((SPANNSTIFT_F[d] * dW) / 2 / ziel / 5) * 5), o: ord(4, 4) };
    },
    draw: (p) => querstift(p.d, p.dW, p.zeilen),
    text: (p) => `Ein Schalthebel sitzt mit einem Spannstift ${l(`d = ${p.d} mm`)} quer auf einer Welle ${l(`⌀${fmt(p.dW)} mm`)}. Das grösste Drehmoment ist ${m(`M = ${p.M} Nm`)}. a) Der Stift ist ${Math.ceil((p.dW + 10) / 5) * 5} mm lang und aus Stahl, schwere Ausführung. Wie lautet die Bezeichnung? b) In der Norm steht «vergütet auf 420 bis 560 HV». Was bedeutet das? c) Welche Kraft schert den Stift ab (beide Scherflächen zusammen)? d) Welche Sicherheit gegen Abscheren hat er?`,
    asks: (p) => {
      const L = Math.ceil((p.dW + 10) / 5) * 5, F = stiftKraft(p.M, p.dW);
      return [
        W('a) Bezeichnung', p.o[0], `Spannstift ISO 8752-${p.d}×${L}-St`, [
          [`Zylinderstift ISO 8734-${p.d}×${L}-St`, 'Der Zylinderstift ist voll und braucht eine geriebene Bohrung.'],
          [`Spannstift ISO 8752-${L}×${p.d}-St`, 'Zuerst kommt der Durchmesser, dann die Länge.'],
          [`Splint ISO 1234-${p.d}×${L}-St`, 'Ein Splint sichert eine Mutter oder einen Bolzen. Er überträgt kein Drehmoment.'],
        ]),
        W('b) Vergütet auf 420 bis 560 HV', p.o[1], 'Gehärtet und angelassen. Die Vickershärte liegt zwischen 420 und 560.', [
          ['Gehärtet und angelassen. Die Zugfestigkeit liegt zwischen 420 und 560 N/mm².', 'HV ist eine Härte nach Vickers, keine Zugfestigkeit.'],
          ['Weich geglüht. Die Vickershärte liegt zwischen 420 und 560.', 'Vergüten heisst Härten und danach Anlassen, nicht Weichglühen.'],
          ['Nur am Rand gehärtet. Die Rockwellhärte liegt zwischen 420 und 560.', 'Vergüten wirkt im ganzen Querschnitt. Und HV heisst Vickers.'],
        ]),
        { k: 'c) F', unit: 'kN', v: F / 1000 }, { k: 'd) Sicherheit ν', unit: '', v: (SPANNSTIFT_F[p.d] * 1000) / F, tol: 0.03 },
      ];
    },
    fehler: (p) => {
      const F = stiftKraft(p.M, p.dW) / 1000;
      return [
        { ask: 2, v: F / 2, msg: 'Der Hebelarm ist der Radius d_W : 2, nicht der Durchmesser.' },
        { ask: 2, v: (2 * p.M) / p.d, msg: 'Der Hebelarm kommt vom Wellendurchmesser, nicht vom Stift.' },
        { ask: 3, v: (2 * SPANNSTIFT_F[p.d]) / F, msg: 'F_min gilt schon für zwei Schnittflächen. Nicht verdoppeln.' },
      ];
    },
    tipps: () => ['Name, Norm, Durchmesser × Länge, Werkstoff.', 'Das Moment wirkt am Wellenumfang: F = 2 · M : d_W. Nm in Nmm umrechnen.', 'Die Tabelle gibt die Abscherkraft für zwei Schnitte zusammen an. ν = F_min : F.'],
    loesung: (p) => {
      const F = stiftKraft(p.M, p.dW), L = Math.ceil((p.dW + 10) / 5) * 5;
      return [
        `a) Spannstift ISO 8752-${p.d}×${L}-St. Die Bohrung wird nur gebohrt (H12).`,
        'b) Vergüten = Härten + Anlassen: hart und zugleich zäh und federnd. HV = Härte nach Vickers.',
        `c) ${eq(`${f('F')} = 2 · ${m('M')} : ${l('d_W')} = 2 · ${fmt(p.M * 1000)} Nmm : ${fmt(p.dW)} mm = ${fmt(F, 0)} N = ${fmt(F / 1000, 2)} kN`)}`,
        `d) ${eq(`ν = ${f('F_min')} : ${f('F')} = ${fmt(SPANNSTIFT_F[p.d], 2)} kN : ${fmt(F / 1000, 2)} kN = ${fmt((SPANNSTIFT_F[p.d] * 1000) / F, 1)}`)}`,
      ];
    },
  }),
  task({
    id: 'wn50', karte: 'probetest', stufe: 2, familie: 'bild', src: `${SRC}; Normteile: TB S. 248–250`,
    title: 'Gabelgelenk: drei Normteile bestellen',
    gen: () => ({ r: mischen<Normteil>(['splint', 'bolzen', 'spann']), d: pick([12, 16, 20] as const), L: pick([40, 50, 60]), ds: pick([4, 5, 6]), ls: pick([24, 30]), o: ord(3, 3, 3, 4) }),
    draw: (p) => normteile(p.r),
    text: () => 'Für ein Gabelgelenk liegen drei Normteile bereit. Welche Bestellbezeichnung gehört zu a) Teil A, b) Teil B und c) Teil C? d) Zwei der Teile gehören zusammen. Welche und wozu?',
    asks: (p) => {
      const bez: Record<Normteil, string> = { splint: `Splint ISO 1234-${fmt(bolzen(p.d).d1)}×${{ 12: 25, 16: 32, 20: 36 }[p.d]}-St`, bolzen: `Bolzen ISO 2341-B-${p.d}×${p.L}-St`, spann: `Spannstift ISO 8752-${p.ds}×${p.ls}-St` };
      const why: Record<Normteil, string> = { splint: 'Der Splint hat eine Öse und zwei Schenkel zum Umbiegen.', bolzen: 'Dieser Bolzen hat einen Kopf und ein Loch für den Splint (Form B).', spann: 'Der Spannstift ist eine federnde Hülse mit einem Längsschlitz.' };
      const A = (t: Normteil) => `Teil ${'ABC'[p.r.indexOf(t)]}`;
      return [
        ...p.r.map((t, i) => W(`${'abc'[i]}) Teil ${'ABC'[i]}`, p.o[i], bez[t], p.r.filter((x) => x !== t).map((x) => [bez[x], why[x]] as [string, string]))),
        W('d) Zusammen', p.o[3], `${A('splint')} steckt im Loch von ${A('bolzen')} und hält ihn im Gelenk.`, [
          [`${A('spann')} steckt im Loch von ${A('bolzen')} und hält ihn im Gelenk.`, 'Ins Splintloch gehört der Splint. Der Spannstift sitzt in einer eigenen Bohrung.'],
          [`${A('splint')} steckt im Schlitz von ${A('spann')} und spreizt ihn auf.`, 'Der Spannstift federt von selbst. Er braucht keinen Splint.'],
          [`${A('bolzen')} steckt in ${A('spann')} und zentriert ihn im Gelenk.`, 'Der Bolzen ist das Gelenk selbst. Er steckt in der Gabel.'],
        ]),
      ];
    },
    tipps: () => ['Suche das Merkmal: Öse, Kopf mit Loch oder Längsschlitz.', 'Form B beim Bolzen heisst: mit Splintloch.', 'Der Bolzen darf nicht aus der Gabel wandern. Auf einer Seite hält der Kopf. Und auf der anderen?'],
    loesung: (p) => {
      const A = (t: Normteil) => `Teil ${'ABC'[p.r.indexOf(t)]}`;
      return [
        `${A('splint')}: Splint ISO 1234-${fmt(bolzen(p.d).d1)}×${{ 12: 25, 16: 32, 20: 36 }[p.d]}-St. Öse und zwei Schenkel.`,
        `${A('bolzen')}: Bolzen ISO 2341-B-${p.d}×${p.L}-St. Mit Kopf, Form B mit Splintloch.`,
        `${A('spann')}: Spannstift ISO 8752-${p.ds}×${p.ls}-St. Längs geschlitzte Hülse.`,
        'd) Der Kopf hält den Bolzen auf der einen Seite, Scheibe und Splint auf der anderen. So bleibt das Gelenk drehbar und fällt nicht auseinander.',
      ];
    },
  }),
]);
