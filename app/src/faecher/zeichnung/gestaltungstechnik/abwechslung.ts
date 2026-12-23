// Abwechslung Runde 2 (22.12.2026): Tabelle rückwärts lesen, Gussteil aus dem Text verbessern, Kerbstellen vergleichen, Lagersitz auslegen.
// Tabellenwerte im Seitenbild geprüft: Tabellenbuch S. 386 (kleinster Biegeradius), S. 49 (β_k), S. 275 (Rillenkugellager).
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal">${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td style="white-space:normal">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const z1 = (x: number) => fmt(x, 1);

// ---------- gt53: grösste Blechdicke zum vorhandenen Werkzeug (Tabelle rückwärts) ----------
/** Obere Grenzen der Spalten «Blechdicke s über … bis» (TB S. 386). */
export const S_BIS = [1, 1.5, 2.5, 3, 4, 5, 6, 7, 8, 10];
/** Kleinster Biegeradius für Stahl, α ≤ 120° (TB S. 386): quer und längs zur Walzrichtung. */
export const R_MIN = {
  S235: { quer: [1, 1.6, 2.5, 3, 5, 6, 8, 10, 12, 16], laengs: [1, 1.6, 2.5, 3, 6, 8, 10, 12, 16, 20] },
  S355: { quer: [1.6, 2.5, 4, 5, 6, 8, 10, 12, 16, 20], laengs: [1.6, 2.5, 4, 5, 8, 10, 12, 16, 20, 25] },
};
/** Grösste Blechdicke, die mit dem Radius r noch erlaubt ist. */
export const sMax = (reihe: number[], r: number) => S_BIS[reihe.filter((x) => x <= r).length - 1];
type P53 = { r: number; o: number[][] };
const GT53: Task = task<P53>({
  id: 'gt53', karte: 'umform', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch S. 386 (kleinster Biegeradius)', title: 'Welches Blech passt zum Werkzeug?',
  gen: erst<P53>({ r: 6, o: ord(4) }, () => ({ r: pick([6, 8, 10, 12]), o: ord(4) })),
  text: (p) => `In der Werkstatt gibt es nur ein Biegewerkzeug. Es biegt mit dem Innenradius r = ${p.r} mm. Du willst Winkel mit 90° kalt biegen. Der Radius auf der Zeichnung muss mindestens so gross sein wie der kleinste zulässige Biegeradius. Nicht gegeben: die zulässigen Radien. Such im Tabellenbuch die Tabelle «Kleinster zulässiger Biegeradius für das Kaltbiegen von Stahl». Die Spalten gelten für Blechdicken «über … bis». Lies die Tabelle rückwärts: Bis zu welcher Blechdicke reicht das Werkzeug? Skizziere dazu ein Blech mit Walzrichtung und Biegelinie.`,
  asks: (p) => [
    { k: 'a) s max, S235JR, quer zur Walzrichtung', unit: 'mm', v: sMax(R_MIN.S235.quer, p.r), exakt: true, d: 1 },
    { k: 'b) s max, S235JR, längs zur Walzrichtung', unit: 'mm', v: sMax(R_MIN.S235.laengs, p.r), exakt: true, d: 1 },
    { k: 'c) s max, S355JR, quer zur Walzrichtung', unit: 'mm', v: sMax(R_MIN.S355.quer, p.r), exakt: true, d: 1 },
    W(`d) Ein Winkel aus S355JR ist ${sMax(R_MIN.S355.quer, p.r) + 1} mm dick. Die Biegelinie liegt schon quer. Was hilft?`, p.o[0], 'ein Werkzeug mit grösserem Radius', [
      ['die Biegelinie längs zur Walzrichtung', 'Längs braucht es einen noch grösseren Radius. Das macht es schlechter.'],
      ['ein Stahl mit höherer Festigkeit', 'Festere Stähle brauchen grössere Radien. Vergleiche S235 und S355.'],
      ['ein Werkzeug mit kleinerem Radius', 'Dann wird die Aussenseite noch stärker gestreckt und reisst eher.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: sMax(R_MIN.S235.laengs, p.r), msg: 'Das ist die Zeile längs zur Walzrichtung. Quer darf das Blech dicker sein.' },
    { ask: 0, v: p.r, msg: 'Das ist der Radius. Gesucht ist die Blechdicke im Tabellenkopf.' },
    { ask: 1, v: sMax(R_MIN.S235.quer, p.r), msg: 'Das ist die Zeile quer zur Walzrichtung. Längs muss der Radius grösser sein.' },
    { ask: 2, v: sMax(R_MIN.S355.laengs, p.r), msg: 'Das ist die Zeile längs. Hier wird quer gebogen.' },
    { ask: 2, v: sMax(R_MIN.S235.quer, p.r), msg: 'Das ist S235JR. S355JR ist fester und braucht grössere Radien.' },
  ].filter((e) => [sMax(R_MIN.S235.quer, p.r), sMax(R_MIN.S235.laengs, p.r), sMax(R_MIN.S355.quer, p.r)][e.ask] !== e.v),
  tipps: (p) => [
    'Die Tabelle steht beim Umformen. Such zuerst die Zeile: Stahlsorte und Lage zur Walzrichtung.',
    `Geh in dieser Zeile nach rechts, bis der Radius grösser als ${p.r} mm wird. Dann eine Spalte zurück.`,
    'Die gesuchte Dicke ist die obere Grenze («bis») im Kopf dieser Spalte.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('r Werkzeug ≥ r min (Werkstoff, Dicke, Walzrichtung)')}`,
    `a) S235JR quer: ${eq(`r min ≤ ${p.r} mm bis zur Spalte «bis ${z1(sMax(R_MIN.S235.quer, p.r))}» → ${l(`<b>s max = ${z1(sMax(R_MIN.S235.quer, p.r))} mm</b>`)}`)}`,
    `b) S235JR längs: ${eq(l(`<b>s max = ${z1(sMax(R_MIN.S235.laengs, p.r))} mm</b>`))} Längs reisst das Blech leichter.`,
    `c) S355JR quer: ${eq(l(`<b>s max = ${z1(sMax(R_MIN.S355.quer, p.r))} mm</b>`))} Fester Stahl lässt sich weniger strecken.`,
    'd) Quer ist schon die beste Lage. Es bleibt nur ein <b>grösserer Biegeradius</b> (oder ein dünneres Blech, wenn die Festigkeit reicht).',
  ],
  loesungsbild: () => B.loesung(B.MOTIVE.walzrichtung),
});

// ---------- gt54: Lagerbock aus Gusseisen verbessern ----------
type P54 = { L: number; B: number; f: number; w: number; a: number; o: number[][] };
const GT54: Task = task<P54>({
  id: 'gt54', karte: 'guss', stufe: 2, familie: 'fehler', src: 'eigene Aufgabe (Regeln: Fachkunde, gussgerecht gestalten)', title: 'Lagerbock aus Gusseisen umgestalten',
  gen: erst<P54>({ L: 200, B: 120, f: 45, w: 12, a: 30, o: ord(4, 4, 4) }, () => ({ L: pick([180, 200, 220, 240]), B: pick([100, 120, 140]), f: pick([40, 45, 50]), w: pick([10, 12]), a: pick([25, 30, 35]), o: ord(4, 4, 4) })),
  text: (p) => `Ein Lehrling hat einen Lagerbock aus Gusseisen entworfen. Der Fuss ist ein voller Block: ${p.L} mm × ${p.B} mm, ${p.f} mm dick. In der Mitte steht eine ${p.w} mm dünne Wand senkrecht nach oben. Ihre Seitenflächen sind genau parallel. Die Innenecken zwischen Fuss und Wand sind scharf. Die ganze Unterseite wird gefräst. Geformt wird kopfüber: Die Wand zeigt im Sand nach unten. Das Modell wird am Fuss nach oben aus dem Sand gehoben. Mach zuerst eine Skizze vom Entwurf im Schnitt. Zeichne daneben deine Verbesserung.`,
  asks: (p) => [
    W('a) Wo entsteht am ehesten ein Lunker?', p.o[0], 'im Fuss unter der Wand', [
      ['oben am Ende der Wand', 'Die Wand ist dünn. Sie erstarrt zuerst und bekommt dabei noch Schmelze aus dem dicken Fuss.'],
      ['aussen an den Ecken des Fusses', 'Aussenecken kühlen schnell ab. Der Hohlraum entsteht dort, wo es zuletzt flüssig ist.'],
      ['an der gefrästen Unterseite', 'Die Aussenhaut erstarrt früh. Der Lunker sitzt im Innern, wo am meisten Werkstoff ist.'],
    ]),
    W('b) Welche Änderung hilft beim Ausheben des Modells?', p.o[1], 'Formschräge an den Wandflächen', [
      ['Rundung an den Innenecken', 'Die Rundung hilft gegen Risse. Zum Ausheben braucht es eine Schräge.'],
      ['Aussparung an der Unterseite', 'Die Aussparung spart Fräsarbeit und Werkstoff. Die Wand klebt weiter im Sand.'],
      ['Zugabe an der Auflagefläche', 'Die Bearbeitungszugabe braucht es für das Fräsen, nicht für das Ausheben.'],
    ]),
    W('c) Was machst du mit den scharfen Innenecken?', p.o[2], 'runden, damit keine Risse entstehen', [
      ['runden, damit weniger gefräst wird', 'Die Innenecken werden gar nicht gefräst. Es geht um Spannungen beim Abkühlen.'],
      ['scharf lassen, damit Kraft fliesst', 'An scharfen Ecken staut sich der Kraftfluss. Dort beginnt der Riss.'],
      ['anfasen, damit die Wand kürzer wird', 'Die Höhe der Wand bleibt gleich. Es geht um den Übergang.'],
    ]),
    { k: `d) Neu liegt der Bock nur auf vier Arbeitsleisten von je ${p.a} mm × ${p.a} mm auf. Um wie viel Prozent sinkt die gefräste Fläche?`, unit: '%', v: 100 * (1 - (4 * p.a * p.a) / (p.L * p.B)) },
  ],
  fehler: (p) => [
    { ask: 3, v: (100 * 4 * p.a * p.a) / (p.L * p.B), msg: 'So viel wird noch gefräst. Gefragt ist, um wie viel die Fläche kleiner wird: 100 % minus diesen Wert.' },
    { ask: 3, v: 100 * (1 - (p.a * p.a) / (p.L * p.B)), msg: 'Du hast nur eine Arbeitsleiste gerechnet. Es sind vier.' },
  ],
  tipps: () => [
    'Dicke Stellen erstarren zuletzt. Beim Erstarren zieht sich das Metall zusammen, und es fehlt Schmelze.',
    'Suche für jeden Fehler eine Massnahme: dicker Block, parallele Wände, scharfe Ecken, volle Auflage.',
    'd) Alte Fläche = Länge · Breite. Neue Fläche = 4 · Seite². Dann den Unterschied durch die alte Fläche teilen.',
  ],
  loesung: (p) => {
    const a0 = p.L * p.B, a1 = 4 * p.a * p.a;
    return [
      `Formel ohne Zahlen: ${eq('Ersparnis = (A alt − A neu) : A alt · 100 %')}`,
      `a) Der Fuss ist ${p.f} mm dick, die Wand ${p.w} mm. Unter der Wand ist am meisten Werkstoff beisammen: <b>Lunker im Fuss unter der Wand</b>. Besser: überall ähnliche Wanddicken.`,
      'b) Parallele Flächen reissen den Sand mit. <b>Formschräge</b> in Aushebrichtung: Die Wand ist am Fuss dicker und wird zum Ende hin dünner.',
      'c) Innenecken <b>runden</b>: weniger Spannungen beim Abkühlen, keine Risse, besserer Kraftfluss.',
      `d) ${eq(`A alt = ${p.L} mm · ${p.B} mm = ${fmt(a0, 0)} mm²`)} ${eq(`A neu = 4 · (${p.a} mm)² = ${fmt(a1, 0)} mm²`)}`,
      eq(`(${fmt(a0, 0)} − ${fmt(a1, 0)}) mm² : ${fmt(a0, 0)} mm² · 100 % = <b>${z1(100 * (1 - a1 / a0))} %</b>`),
      'Die vier Leisten sind auch besser für den Stand: Der Bock wackelt weniger.',
    ];
  },
  loesungsbild: () => A.gussBock(),
});

// ---------- gt55: Welche Kerbstelle bricht zuerst? ----------
/** Grösste Kerbwirkungszahl β_k für Biegung aus dem Bereich im TB S. 49. */
export const BK = { absatz: 3.0, einstich: 3.5, schaft: 2.6, scheibe: 1.9, quer: 2.0 };
type P55 = { s: number[]; o: number[]; o2: number[][] };
const STELLE: [string, number][] = [['Absatz mit kleiner Rundung', BK.absatz], ['Einstich für Sicherungsring', BK.einstich], ['Passfedernut, Schaftfräser', BK.schaft], ['Querbohrung', BK.quer]];
const GT55: Task = task<P55>({
  id: 'gt55', karte: 'kerb', stufe: 3, familie: 'kette', src: 'nach Tabellenbuch S. 49 (Kerbwirkungszahl β_k)', title: 'Die grösste Spannung ist nicht immer die gefährlichste',
  gen: erst<P55>({ s: [38, 36, 45, 52], o: [2, 0, 3, 1], o2: ord(4) }, () => {
    for (;;) {
      const s = [pick([30, 34, 38, 42]), pick([28, 32, 36, 40]), pick([40, 45, 50]), pick([48, 52, 56])];
      const k = s.map((x, i) => x * STELLE[i][1]).sort((a, b) => b - a);
      if (k[0] - k[1] > 6 && s[3] === Math.max(...s) && s[3] * 2 < k[0]) return { s, o: mischen([0, 1, 2, 3]), o2: ord(4) };
    }
  }),
  text: (p) => `Eine Welle wird auf Biegung belastet. An vier Stellen ist eine Kerbe. Die Biegespannung σ_b ohne Kerbwirkung ist schon gerechnet:${tab(['Stelle', 'Kerbe', 'σ_b in N/mm²'], p.o.map((i, n) => [`${n + 1}`, STELLE[i][0], `${p.s[i]}`]))}Nicht gegeben: die Kerbwirkungszahlen. Such im Tabellenbuch β_k für Biegung (Stichwort Gestaltfestigkeit, Kerbwirkung). Dort steht ein Bereich. Nimm zur Sicherheit immer den grössten Wert. Annahme: Die Spannungsspitze ist σ_k = β_k · σ_b.`,
  asks: (p) => {
    const sk = p.o.map((i) => p.s[i] * STELLE[i][1]), n = sk.indexOf(Math.max(...sk));
    return [
      { k: 'a) β_k Einstich für Sicherungsring (grösster Wert)', unit: '', v: BK.einstich, exakt: true, d: 1 },
      { k: 'b) σ_k an der Passfedernut', unit: 'N/mm²', v: p.s[2] * BK.schaft },
      { k: 'c) Nummer der gefährlichsten Stelle', unit: '', v: n + 1, exakt: true },
      { k: 'd) σ_k der Passfedernut, wenn sie mit dem Scheibenfräser gefräst wird', unit: 'N/mm²', v: p.s[2] * BK.scheibe },
      W('e) Welche Änderung am Absatz senkt σ_k?', p.o2[0], 'den Übergangsradius vergrössern', [
        ['den Übergangsradius verkleinern', 'Je schärfer die Ecke, desto grösser β_k.'],
        ['den Absatz scharfkantig drehen', 'Scharf ist der schlimmste Fall: Die Kraftlinien werden hart umgelenkt.'],
        ['die Stufe im Durchmesser vergrössern', 'Ein grösserer Sprung lenkt den Kraftfluss stärker um. β_k steigt.'],
      ]),
    ];
  },
  fehler: (p) => {
    const sk = p.o.map((i) => p.s[i] * STELLE[i][1]), n = sk.indexOf(Math.max(...sk)), nb = p.o.indexOf(3);
    return [
      { ask: 0, v: 2.2, msg: 'Das ist der kleinste Wert im Bereich. Zur Sicherheit den grössten nehmen.' },
      { ask: 1, v: p.s[2] * 1.8, msg: 'Du hast den kleinsten Wert für den Schaftfräser genommen. Verlangt ist der grösste.' },
      { ask: 1, v: p.s[2] * BK.scheibe, msg: 'Das ist die Nut vom Scheibenfräser. In der Tabelle steht Schaftfräser.' },
      ...(nb !== n ? [{ ask: 2, v: nb + 1, msg: 'Dort ist σ_b am grössten, aber die Kerbe ist mild. Vergleiche β_k · σ_b.' }] : []),
      { ask: 3, v: p.s[2] * 1.5, msg: 'Das ist der kleinste Wert für den Scheibenfräser. Verlangt ist der grösste.' },
    ];
  },
  tipps: () => [
    'Schreib neben jede Stelle zuerst β_k aus dem Tabellenbuch (Spalte Biegung, grösster Wert).',
    'Rechne für jede Stelle σ_k = β_k · σ_b. Erst dann vergleichen.',
    'Beim Schaftfräser endet die Nut scharf. Der Scheibenfräser läuft weich aus. Darum ist β_k kleiner.',
  ],
  loesung: (p) => {
    const sk = p.o.map((i) => p.s[i] * STELLE[i][1]), n = sk.indexOf(Math.max(...sk));
    return [
      `Formel ohne Zahlen: ${eq('σ_k = β_k · σ_b')}`,
      `a) Tabellenbuch, Einstich für Sicherungsring: 2,2 … 3,5 → ${eq('<b>β_k = 3,5</b>')}`,
      ...p.o.map((i, j) => `Stelle ${j + 1} (${STELLE[i][0]}): ${eq(`${z1(STELLE[i][1])} · ${p.s[i]} N/mm² = ${v(`${z1(sk[j])} N/mm²`)}`)}`),
      `b) Passfedernut: <b>${z1(p.s[2] * BK.schaft)} N/mm²</b>`,
      `c) Am grössten ist σ_k an <b>Stelle ${n + 1}</b> (${STELLE[p.o[n]][0]}). Die grösste Biegespannung hat aber Stelle ${p.o.indexOf(3) + 1}.`,
      `d) Scheibenfräser β_k = 1,9: ${eq(`1,9 · ${p.s[2]} N/mm² = <b>${z1(p.s[2] * BK.scheibe)} N/mm²</b>`)}`,
      'e) Grösserer Radius = weiche Umlenkung = kleinere Spannungsspitze.',
    ];
  },
  loesungsbild: (p) => A.kerbBalken(p.o.map((i, n) => ({ name: `Stelle ${n + 1}`, sb: p.s[i], sk: p.s[i] * STELLE[i][1] }))),
});

// ---------- gt56: Wellenschulter für ein Rillenkugellager ----------
/** Rillenkugellager (TB S. 275): Bohrung d, Aussen-⌀ D, Breite B, Einbaumasse r max und h min. */
export const LAGER: Record<string, { d: number; D: number; B: number; r: number; h: number }> = {
  6205: { d: 25, D: 52, B: 15, r: 1, h: 2.8 }, 6206: { d: 30, D: 62, B: 16, r: 1, h: 2.8 }, 6208: { d: 40, D: 80, B: 18, r: 1, h: 3.5 },
  6305: { d: 25, D: 62, B: 17, r: 1, h: 3.5 }, 6307: { d: 35, D: 80, B: 21, r: 1.5, h: 4.5 }, 6006: { d: 30, D: 55, B: 13, r: 1, h: 2.3 },
};
type P56 = { nr: string; dx: number; rx: number; o: number[][] };
const GT56: Task = task<P56>({
  id: 'gt56', karte: 'elemente', stufe: 2, familie: 'kette', src: 'nach Tabellenbuch S. 275 (Rillenkugellager, Einbaumasse)', title: 'Wellenschulter für ein Kugellager auslegen',
  gen: erst<P56>({ nr: '6205', dx: 4, rx: 1.6, o: ord(4) }, () => ({ nr: pick(Object.keys(LAGER)), dx: pick([3, 4]), rx: pick([1.6, 2, 2.5]), o: ord(4) })),
  text: (p) => {
    const L = LAGER[p.nr];
    return `Auf einen Wellenzapfen kommt ein Rillenkugellager DIN 625-${p.nr}. Der Innenring soll seitlich an der Wellenschulter anliegen. Im Entwurf hat die Schulter ⌀${L.d + p.dx} mm, und der Übergang vom Zapfen zur Schulter hat den Radius R${fmt(p.rx, 1)}. Nicht gegeben: Bohrung d, kleinste Schulterhöhe h und grösster Radius r. Such im Tabellenbuch «Rillenkugellager» und lies die Zeile ab. Mach zuerst eine Skizze von Zapfen, Schulter und Lager.`;
  },
  asks: (p) => {
    const L = LAGER[p.nr];
    return [
      { k: 'a) d des Lagers', unit: 'mm', v: L.d, exakt: true },
      { k: 'b) h min', unit: 'mm', v: L.h, exakt: true, d: 1 },
      { k: 'c) Kleinster Durchmesser der Schulter', unit: 'mm', v: +(L.d + 2 * L.h).toFixed(1), exakt: true, d: 1 },
      W('d) Wie beurteilst du den Entwurf?', p.o[0], 'Schulter zu niedrig, Radius zu gross', [
        ['Schulter zu niedrig, Radius zulässig', 'Vergleiche den Radius mit r max in der Tabelle. Er ist grösser.'],
        ['Schulter zulässig, Radius zu gross', 'Vergleiche den Schulter-⌀ mit d + 2 · h. Er ist kleiner.'],
        ['Schulter zulässig, Radius zulässig', 'Beides passt nicht: Rechne d + 2 · h und lies r max.'],
      ]),
    ];
  },
  fehler: (p) => {
    const L = LAGER[p.nr];
    return [
      { ask: 0, v: L.D, msg: 'Das ist der Aussendurchmesser D. Der Zapfen passt in die Bohrung d.' },
      { ask: 1, v: L.r, msg: 'Das ist der grösste Radius r. Die Höhe h steht in der Spalte daneben.' },
      { ask: 2, v: L.d + L.h, msg: 'Die Schulter steht oben und unten vor. Die Höhe zählt im Durchmesser zweimal.' },
      { ask: 2, v: L.D - 2 * L.h, msg: 'So gross darf die Bohrung im Gehäuse höchstens sein. Gefragt ist die Welle: d + 2 · h.' },
    ];
  },
  tipps: () => [
    'Die letzten zwei Ziffern der Bezeichnung mal 5 geben die Bohrung in mm (ab 04).',
    'h ist die Höhe der Schulter auf einer Seite. Für den Durchmesser zählt sie doppelt.',
    'Ist der Radius an der Welle grösser als r max, steht der Ring auf der Rundung und liegt nicht an.',
  ],
  loesung: (p) => {
    const L = LAGER[p.nr];
    return [
      `Formel ohne Zahlen: ${eq('d Schulter ≥ d + 2 · h')} und ${eq('R Welle ≤ r max')}`,
      `a) Tabelle, Zeile ${p.nr}: ${eq(l(`<b>d = ${L.d} mm</b>`))} Kontrolle: ${p.nr.slice(-2)} · 5 = ${L.d}.`,
      `b) ${eq(l(`<b>h min = ${z1(L.h)} mm</b>`))}, r max = ${z1(L.r)} mm`,
      `c) ${eq(`${L.d} mm + 2 · ${z1(L.h)} mm = ${l(`<b>${z1(L.d + 2 * L.h)} mm</b>`)}`)}`,
      `d) Schulter: ⌀${L.d + p.dx} mm ist kleiner als ⌀${z1(L.d + 2 * L.h)} mm, also <b>zu niedrig</b>. Radius: ${fmt(p.rx, 1)} mm ist grösser als ${z1(L.r)} mm, also <b>zu gross</b>.`,
      'Folge: Der Innenring liegt auf der Rundung und steht schief. Besser: kleiner Radius oder Freistich.',
    ];
  },
  loesungsbild: (p) => { const L = LAGER[p.nr]; return A.lagerSchulter({ d: L.d, D: L.D, B: L.B, ds: +(L.d + 2 * L.h).toFixed(1) }); },
});

export const ABWECHSLUNG: Task[] = sauber([GT53, GT54, GT55, GT56]);
