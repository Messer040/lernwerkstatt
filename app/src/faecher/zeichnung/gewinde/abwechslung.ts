// Abwechslung Runde 2 (22.12.2026): Grundloch in dünner Platte, Bohrplan prüfen, Gewindezapfen aus dem Text zeichnen, Freistich am Feingewinde.
// Werte: Kernlochbohrer TB S. 214, Gewindeauslauf e₁ und Freistich TB S. 90 (Seitenbilder geprüft, bei Feingewinde nach der Steigung). Darstellung: NA S. 82–84.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm } from '../passungen/aufgaben';
import { AUSLAUF_TB, REGEL_MASSE, REGEL_TB } from './daten';
import { freistichFein, grundloch, zapfen } from './bilder-abwechslung';

const o5 = (n = 1) => [...Array(n)].map(() => mische(5));
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const rd = (x: number, d = 2) => +x.toFixed(d);
const wert = (k: string, v: number, d = 1) => ({ k, unit: 'mm', v, exakt: true, d });
const stk = (k: string, unit: string, v: number) => ({ k, unit, v, exakt: true, d: 0 });

// ---------- gw60: Wie tief geht das Gewinde? (nur Text, Tabellenbuch) ----------
type P60 = { i: number; o: number[][] };
const F60: [number, number][] = [[12, 40], [8, 30], [10, 35], [16, 50], [6, 25]];
const REST = 5;
export const w60 = (i: number) => {
  const [d, H] = F60[i], db = REGEL_TB[d].bohrer, e = AUSLAUF_TB[d], s = rd((db / 2) * Math.tan(Math.PI / 6)), t = rd(H - REST - s), bx = rd(t - e), b = Math.floor(bx + 1e-9);
  return { d, H, db, e, s, t, bx, b, ok: bx >= 2 * d };
};
const a60 = task<P60>({
  id: 'gw60', karte: 'bemassen', stufe: 3, familie: 'kette', title: 'Grundloch in der Platte: Wie tief geht das Gewinde?',
  gen: erst<P60>({ i: 0, o: [[1, 0, 2, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4]), o: o5() })),
  text: (p) => { const w = w60(p.i); return `Eine Platte aus Aluminium ist ${w.H} mm dick. Von oben kommt ein Gewindegrundloch M${w.d} hinein. Unten darf nichts durchbrechen: Zwischen der Bohrspitze und der Unterseite müssen mindestens ${REST} mm stehen bleiben. Die Bohrspitze hat 120°.<br><b>Mach zuerst eine Skizze im Schnitt</b> mit Gewindetiefe b, Bohrlochtiefe t₁, Bohrspitze und Restwand.<br>Zwei Werte fehlen hier. Hol sie im Tabellenbuch: den Bohrer für das Kernloch («Metrische Gewinde») und den Gewindeauslauf e₁ («Gewindeausläufe», Regelfall).`; },
  asks: (p) => { const w = w60(p.i); return [
    wert('a) Bohrer-⌀ für das Kernloch', w.db), wert('b) Gewindeauslauf e₁', w.e),
    { k: 'c) Höhe der Bohrspitze', unit: 'mm', v: w.s, d: 1, tol: 0.03 },
    { k: 'd) Grösste mögliche Bohrlochtiefe t₁ (ohne Spitze)', unit: 'mm', v: w.t, d: 1, tol: 0.004 },
    stk('e) Grösste Gewindetiefe b, auf ganze mm abgerundet', 'mm', w.b),
    wahl(`f) Der Chef möchte eine Einschraubtiefe von 2 · d. Reicht das Gewinde dafür?`, p.o[0], w.ok ? 'Ja, 2 · d hat knapp Platz' : 'Nein, es fehlt ein wenig', [
      [w.ok ? 'Nein, es fehlt ein wenig' : 'Ja, 2 · d hat knapp Platz', `2 · d = ${2 * w.d} mm. Möglich sind höchstens ${fmt(w.bx, 1)} mm.`],
      ['Das kann man so nicht sagen', `Doch: Vergleiche 2 · ${w.d} mm mit der grössten Gewindetiefe b.`],
    ]),
  ]; },
  fehler: (p) => { const w = w60(p.i); return [
    { ask: 0, v: w.d, msg: 'Das ist der Aussen-⌀. Gebohrt wird das kleinere Kernloch.' },
    { ask: 1, v: rd(REGEL_TB[w.d].P), msg: 'Das ist die Steigung P. Der Auslauf e₁ steht in der Tabelle «Gewindeausläufe».' },
    { ask: 3, v: w.H - REST, msg: 'Die Bohrspitze zählt nicht zu t₁, sie braucht aber Platz. Zieh ihre Höhe auch noch ab.' },
    { ask: 4, v: Math.floor(w.t), msg: 'Das ist t₁. Das Gewinde kann nicht bis auf den Grund gehen. Zieh e₁ ab.' },
    { ask: 4, v: Math.ceil(w.bx), msg: 'Aufgerundet wird die Restwand zu dünn. Hier muss man abrunden.' },
  ]; },
  tipps: () => ['Von oben nach unten: Gewindetiefe b, Auslauf e₁, Bohrspitze, Restwand. Zusammen gibt das die Plattendicke.', 'Bohrspitze: rechtwinkliges Dreieck. Halber Bohrer-⌀ waagrecht, Winkel an der Spitze 60° (halber Spitzenwinkel).', 'Höhe der Spitze = halber Bohrer-⌀ : tan 60°.'],
  loesung: (p) => { const w = w60(p.i); return [
    'Formel ohne Zahlen: t₁ = H − Restwand − s, b = t₁ − e₁, s = (D<sub>B</sub> : 2) : tan 60°',
    `a) M${w.d}: Bohrer <b>⌀${fmt(w.db)} mm</b> (TB S. 214). b) <b>e₁ = ${fmt(w.e)} mm</b> (TB S. 90).`,
    `c) ${eq(`s = ${fmt(w.db / 2)} mm : tan 60° = <b>${fmt(w.s, 2)} mm</b>`)}`,
    `d) ${eq(`t₁ = ${w.H} mm − ${REST} mm − ${fmt(w.s, 2)} mm = <b>${fmt(w.t, 1)} mm</b>`)}`,
    `e) ${eq(`b = ${fmt(w.t, 2)} mm − ${fmt(w.e)} mm = ${fmt(w.bx, 2)} mm`)}, abgerundet <b>${w.b} mm</b>.`,
    `f) 2 · d = ${2 * w.d} mm: <b>${w.ok ? 'Ja, das reicht knapp' : 'Nein, es fehlt ein wenig'}</b>. ${w.ok ? '' : 'Lösung: dickere Platte, kürzerer Auslauf oder Gewindeeinsatz.'}`,
  ]; },
  loesungsbild: (p) => { const w = w60(p.i); return grundloch({ H: w.H, d: w.d, db: w.db, b: w.b, t: rd(w.b + w.e, 1) }); },
});

// ---------- gw61: Bohrplan prüfen (Tabelle) ----------
type P61 = { fb: number; ft: number; o: number[][] };
/** [Gewinde, falscher Bohrer, b, richtige Tiefe im Plan, zu kleine Tiefe] */
const F61: [number, number, number, number, number][] = [[6, 5.5, 12, 18, 14], [8, 7.2, 16, 23, 19], [10, 9, 20, 28, 24], [12, 11, 24, 33, 30], [16, 15, 32, 42, 38]];
const a61 = task<P61>({
  id: 'gw61', karte: 'bemassen', stufe: 2, familie: 'fehler', title: 'Bohrplan prüfen: Zwei Zeilen sind falsch',
  gen: erst<P61>({ fb: 2, ft: 3, o: [[1, 2, 0, 3, 4], [2, 0, 1, 3, 4], [1, 0, 2, 3, 4]] }, () => { const fb = pick([0, 1, 2, 3, 4]); return { fb, ft: pick([0, 1, 2, 3, 4].filter((x) => x !== fb)), o: o5(3) }; }),
  text: (p) => `In einen Stahlblock kommen fünf verschiedene Gewindegrundlöcher. Der Bohrplan liegt schon bereit. b ist die nutzbare Gewindetiefe, t₁ die Bohrlochtiefe. Masse in mm.${tab(['Gewinde', 'Bohrer-⌀', 'b', 't₁'], F61.map(([d, x, b, t, tk], i) => [`M${d}`, fmt(i === p.fb ? x : REGEL_TB[d].bohrer), String(b), String(i === p.ft ? tk : t)]))}In einer Zeile ist der Bohrer falsch. In einer anderen Zeile ist das Loch nicht tief genug für Gewinde und Auslauf e₁. Prüfe mit dem Tabellenbuch («Metrische Gewinde» und «Gewindeausläufe», Regelfall).`,
  asks: (p) => {
    const [d] = F61[p.fb], [dt, , b] = F61[p.ft], rest = (x: number) => F61.map((q) => q[0]).filter((q) => q !== x);
    return [
      wahl('a) In welcher Zeile ist der Bohrer falsch?', p.o[0], `M${d}`, rest(d).slice(0, 4).map((x) => [`M${x}`, `M${x} braucht ⌀${fmt(REGEL_TB[x].bohrer)} mm. Das steht so im Plan.`] as [string, string])),
      wert('b) Richtiger Bohrer-⌀ für diese Zeile', REGEL_TB[d].bohrer),
      wahl('c) In welcher Zeile ist das Loch nicht tief genug?', p.o[1], `M${dt}`, rest(dt).slice(0, 4).map((x) => { const q = F61.find((z) => z[0] === x)!; return [`M${x}`, `Nötig sind ${q[2]} + ${fmt(AUSLAUF_TB[x])} = ${fmt(q[2] + AUSLAUF_TB[x])} mm. Geplant sind ${q[3]} mm. Das reicht.`] as [string, string]; })),
      wert('d) So tief müsste es dort mindestens sein (t₁)', rd(b + AUSLAUF_TB[dt], 1)),
      wahl('e) Was passiert mit dem zu grossen Kernloch?', p.o[2], 'Das Gewinde trägt weniger, die Gänge sind zu flach', [
        ['Das Gewinde trägt mehr, die Gänge sind viel tiefer', 'Umgekehrt: Der Gewindebohrer findet weniger Werkstoff. Die Gänge werden flacher.'],
        ['Der Gewindebohrer klemmt, die Gänge sind zu eng', 'Das passiert bei einem zu kleinen Kernloch.'],
      ]),
    ];
  },
  fehler: (p) => { const [d] = F61[p.fb], [dt, , b] = F61[p.ft]; return [
    { ask: 1, v: F61[p.fb][1], msg: 'Das ist der falsche Wert aus dem Plan.' },
    { ask: 1, v: REGEL_TB[d].P, msg: 'Das ist die Steigung P. Der Bohrer-⌀ steht in einer anderen Spalte.' },
    { ask: 3, v: b + REGEL_TB[dt].P, msg: 'Du hast die Steigung addiert. Gebraucht wird der Auslauf e₁.' },
  ]; },
  tipps: () => ['Kontrolle ohne Tabelle: Kernloch ≈ d − P. Damit findest du den Bohrer schnell.', 'Rechne in jeder Zeile b + e₁ und vergleiche mit t₁.', 'e₁ steht im Tabellenbuch in der Zeile der Steigung. Für Regelgewinde steht M… daneben.'],
  loesung: (p) => { const [d, x] = F61[p.fb], [dt, , b, , tk] = F61[p.ft], P = REGEL_TB[d].P; return [
    'Formel ohne Zahlen: D<sub>B</sub> ≈ d − P, t₁ ≥ b + e₁',
    `a) b) <b>M${d}</b>: ${eq(`${d} mm − ${fmt(P)} mm = ${fmt(d - P)} mm`)}. Tabelle: <b>⌀${fmt(REGEL_TB[d].bohrer)} mm</b>, nicht ${fmt(x)} mm.`,
    `c) d) <b>M${dt}</b>: ${eq(`${b} mm + ${fmt(AUSLAUF_TB[dt])} mm = <b>${fmt(b + AUSLAUF_TB[dt])} mm</b>`)}. Geplant sind nur ${tk} mm.`,
    'e) Zu grosses Kernloch: Die Gänge sind <b>zu flach</b>. Das Gewinde kann ausreissen.',
    'Zu wenig tief: Der Gewindebohrer stösst am Grund an und kann brechen.',
  ]; },
});

// ---------- gw62: Gewindezapfen aus dem Text zeichnen (nur Text) ----------
type P62 = { i: number; fl: number; o: number[][] };
/** [Schaft-⌀, Gewinde, Schaftlänge, Zapfenlänge, nutzbare Gewindelänge] */
const F62: [number, number, number, number, number][] = [[30, 20, 30, 35, 25], [25, 16, 25, 30, 22], [36, 24, 35, 40, 28], [40, 30, 30, 45, 30]];
const a62 = task<P62>({
  id: 'gw62', karte: 'ansicht', stufe: 2, familie: 'waswaere', title: 'Gewindezapfen zeichnen: Linien und Kreise zählen',
  gen: erst<P62>({ i: 0, fl: 0, o: [[2, 1, 0, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3]), fl: pick([0, 1]), o: o5() })),
  text: (p) => { const [D, m, l1, l2, b] = F62[p.i]; return `Ein Drehteil hat links einen Schaft ⌀${D}, ${l1} mm lang. Rechts sitzt ein Zapfen ⌀${m}, ${l2} mm lang. Die äusseren ${b} mm des Zapfens haben ein Gewinde M${m}. Dazwischen ist der Zapfen glatt. Am Gewindeende hat er eine Fase in üblicher Grösse. ${p.fl ? 'Auch am linken Ende des Schafts ist eine Fase.' : 'Der Schaft hat keine Fase.'}<br><b>Skizziere zwei Ansichten:</b> die Vorderansicht mit waagrechter Achse und die Ansicht von rechts auf das Gewindeende. Zeichne das Gewinde nach Norm. Dann zähle.`; },
  asks: (p) => [
    stk('a) Ansicht von rechts: Wie viele ganze Kreise mit breiter Linie?', 'Kreise', 2),
    stk('b) Ansicht von rechts: Wie viele ¾-Kreise mit schmaler Linie?', 'Kreise', 1),
    stk('c) Vorderansicht: Wie viele senkrechte breite Volllinien?', 'Linien', 5 + p.fl),
    stk('d) Du schaust neu von links. Wie viele ganze Kreise mit breiter Linie siehst du jetzt?', 'Kreise', 1 + p.fl),
    wahl('e) Wie endet die nutzbare Gewindelänge in der Vorderansicht?', p.o[0], 'Breite Volllinie bis zum Aussen-⌀', [
      ['Breite Volllinie bis zum Kern-⌀', 'Die Linie geht über das ganze Gewinde, also bis zum Aussen-⌀.'],
      ['Schmale Volllinie bis zum Aussen-⌀', 'Das Ende der nutzbaren Länge ist eine sichtbare Grenze. Sie wird breit gezeichnet.'],
      ['Schmale Strichlinie bis zum Kern-⌀', 'Strichlinien zeigen Verdecktes. Hier ist alles sichtbar.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: 3, msg: 'Die Fase am Gewinde wird in der Stirnansicht nicht gezeichnet, und der Kern-⌀ ist nur ein ¾-Kreis.' },
    { ask: 0, v: 1, msg: 'Hinter dem Gewinde sieht man noch den dickeren Schaft.' },
    { ask: 1, v: 2, msg: 'Nur der Kern-⌀ ist ein ¾-Kreis. Der Aussen-⌀ ist ein ganzer Kreis.' },
    { ask: 2, v: 4 + p.fl, msg: 'Zähle auch das Ende der nutzbaren Gewindelänge und die Kante der Fase.' },
    { ask: 3, v: 2 + p.fl, msg: 'Von links verdeckt der dicke Schaft das ganze Gewinde.' },
  ],
  tipps: () => ['Aussengewinde: Aussen-⌀ breit, Kern-⌀ schmal.', 'Stirnansicht: Kern-⌀ als ¾-Kreis. Die übliche Fase am Gewinde lässt man dort weg.', 'Vorderansicht von links nach rechts: Stirnseite, Absatz, Gewindeende, Fase, Stirnseite. Hat der Schaft eine Fase, kommt eine dazu.'],
  loesung: (p) => { const [D, m] = F62[p.i]; return [
    'Formel ohne Zahlen: Linien = Stirnseiten + Absatz + Gewindeende + Fasen',
    `a) Schaft ⌀${D} und Aussen-⌀ M${m}: <b>2 Kreise</b>.`,
    'b) Nur der Kern-⌀: <b>1 ¾-Kreis</b>. Die Fase am Gewinde wird hier nicht gezeichnet.',
    `c) ${eq(`2 + 1 + 1 + ${1 + p.fl} = <b>${5 + p.fl} Linien</b>`)}`,
    `d) Der Schaft verdeckt alles dahinter: ${p.fl ? 'Schaft und Kante der Fase, <b>2 Kreise</b>. Am Schaft ohne Gewinde wird die Fase gezeichnet.' : '<b>1 Kreis</b>.'}`,
    'e) <b>Breite Volllinie bis zum Aussen-⌀.</b>',
  ]; },
  loesungsbild: (p) => { const [D, m, l1, l2, b] = F62[p.i]; return zapfen({ D, m, kern: REGEL_MASSE[m].d3, l1, l2, b, fl: p.fl * 2 }); },
});

// ---------- gw63: Freistich am Feingewinde (nur Text, Tabellenbuch) ----------
type P63 = { i: number; o: number[][] };
/** [d, P fein, r, x (d_g = d − x), g₁ min Form A, P Regel, x Regel], TB S. 90. */
const F63: [number, number, number, number, number, number, number][] = [
  [20, 1.5, 0.8, 2.3, 3.2, 2.5, 3.6], [16, 1.5, 0.8, 2.3, 3.2, 2, 3], [24, 2, 1, 3, 4.5, 3, 4.4], [30, 2, 1, 3, 4.5, 3.5, 5], [12, 1.5, 0.8, 2.3, 3.2, 1.75, 2.6],
];
const a63 = task<P63>({
  id: 'gw63', karte: 'freistich', stufe: 3, familie: 'waswaere', title: 'Freistich am Feingewinde: Welche Zeile gilt?',
  gen: erst<P63>({ i: 0, o: [[2, 1, 0, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4]), o: o5() })),
  text: (p) => { const [d, P] = F63[p.i]; return `Eine Spindel hat einen Zapfen mit Aussengewinde M${d}×${fmt(P)}. Das Gewinde soll bis nahe an den Bund gehen. Darum kommt dort ein Gewindefreistich Form A hin (Regelfall).<br>Die Masse stehen im Tabellenbuch, Stichwort «Gewindefreistiche». Lies auch die Fussnote zur Steigung.`; },
  asks: (p) => { const [d, P, r, x, g, , xr] = F63[p.i]; return [
    wahl('a) Nach welcher Angabe wählst du die Zeile?', p.o[0], `Nach der Steigung ${fmt(P)} mm`, [
      [`Nach dem Nenn-⌀ ${d} mm`, `Der Nenn-⌀ in der Tabelle gilt nur für Regelgewinde. M${d}×${fmt(P)} ist ein Feingewinde.`],
      [`Nach dem Kern-⌀ von M${d}`, 'Der Kern-⌀ kommt in dieser Tabelle nicht vor.'],
      ['Nach der Länge des Zapfens', 'Die Länge hat keinen Einfluss auf den Freistich.'],
    ]),
    wert('b) ⌀ des Freistichs d_g', rd(d - x)), wert('c) Breite g₁ (mindestens)', g), wert('d) Radius r', r),
    wert(`e) Zum Vergleich: d_g beim Regelgewinde M${d}`, rd(d - xr)),
  ]; },
  fehler: (p) => { const [d, , , x, g, , xr] = F63[p.i]; return [
    { ask: 1, v: rd(d - xr), msg: `Das ist die Zeile des Regelgewindes M${d}. Beim Feingewinde zählt die Steigung.` },
    { ask: 1, v: x, msg: 'Das musst du noch vom Nenn-⌀ abziehen.' },
    { ask: 2, v: p.i === 2 || p.i === 3 ? 7 : 5.2, msg: 'Das ist g₂, die grösste Breite. Gefragt ist g₁.' },
    { ask: 4, v: rd(d - x), msg: 'Das ist der Wert für das Feingewinde. Nimm jetzt die Zeile des Regelgewindes.' },
  ].filter((e) => e.v !== g || e.ask !== 2); },
  tipps: () => ['Feingewinde schreibt man mit der Steigung: M d × P.', 'Suche links die Steigung P. Die Spalte mit M… gilt nur für Regelgewinde.', 'Aussengewinde: In der Tabelle steht «d − Zahl». Setze für d den Nenn-⌀ ein.'],
  loesung: (p) => { const [d, P, r, x, g, PR, xr] = F63[p.i]; return [
    'Formel ohne Zahlen: d<sub>g</sub> = d − x (x aus der Zeile der Steigung P)',
    `a) <b>Nach der Steigung ${fmt(P)} mm.</b>`,
    `b) ${eq(`d<sub>g</sub> = ${d} mm − ${fmt(x)} mm = <b>${fmt(d - x)} mm</b>`)} (h13)`,
    `c) <b>g₁ = ${fmt(g)} mm</b>, d) <b>r = ${fmt(r)} mm</b>`,
    `e) M${d} hat P = ${fmt(PR)} mm: ${eq(`${d} mm − ${fmt(xr)} mm = <b>${fmt(d - xr)} mm</b>`)}`,
    'Das Feingewinde braucht einen flacheren und schmaleren Freistich. Der Zapfen bleibt stärker.',
  ]; },
  loesungsbild: (p) => { const [d, P, r, x, g] = F63[p.i]; return freistichFein({ m: `M${d}×${fmt(P)}`, text: `⌀${fmt(d - x)} h13×${fmt(g)}×R${fmt(r)}` }); },
});

export const ABWECHSLUNG: Task[] = [a60, a61, a62, a63];
