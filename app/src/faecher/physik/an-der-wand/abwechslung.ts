// Abwechslung Runde 2 (22.12.2026): Leiter zeichnerisch mit drei Wirkungslinien, Klappe ohne Bild, Dübeltabelle, Kennlinie der Wandkraft.
// Basis: Tabellenbuch Metall S. 32–33 (Kräfte), S. 38 (Reibungszahlen), S. 124 (Dichte).
// Test: tests/abwechslung2-a03-kraefte-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (a: number) => (a * 180) / Math.PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- w14: Holzleiter zeichnerisch lösen, drei Kräfte gehen durch einen Punkt ----------
type P14 = { al: number; s: number; FG: number };
const LL = 4, MUE = 0.5; // TB S. 38: Holz/Holz, Haftreibung trocken 0,50
const w14 = (p: P14) => { const t = (p.s * Math.cos(rad(p.al))) / (LL * Math.sin(rad(p.al))); return { t, de: deg(Math.atan(t)), FW: p.FG * t, FB: p.FG * Math.hypot(1, t) }; };
const W14: Task = task<P14>({
  id: 'w14', karte: 'leiter', stufe: 3, familie: 'kette', knobel: true, title: 'Holzleiter zeichnerisch: Rutscht sie weg?', src: 'Kreativ · zeichnerisch (Tabellenbuch S. 32), μ nach Tabellenbuch S. 38',
  gen: erst<P14>({ al: 65, s: 3, FG: 800 }, () => {
    for (;;) { const p = { al: pick([45, 50, 60, 65, 70]), s: pick([2.5, 3, 3.5]), FG: pick([600, 700, 800, 900]) }, { t } = w14(p); if (t < 0.44 || t > 0.57) return p; }
  }),
  text: (p) => `Eine ${LL} m lange Holzleiter lehnt unter ${p.al}° zum Boden an einer glatten Wand. Der Boden ist aus trockenem Holz. Eine Person mit ${f(`F_G = ${p.FG} N`)} steht auf der Leiter, ${fmt(p.s)} m vom Fuss entfernt (entlang der Leiter gemessen). Das Gewicht der Leiter vernachlässigen. An der Leiter wirken nur drei Kräfte: F_G, die waagrechte Wandkraft F_W und die schräge Bodenkraft F_B. Im Gleichgewicht gehen ihre Wirkungslinien durch einen Punkt. Zeichne den Lageplan im Massstab 1:50. Suche den Schnittpunkt P von F_G und F_W. F_B geht vom Fuss durch P. Zeichne dann das Krafteck mit M_k = 10 N/mm. a) Welchen Winkel δ hat F_B zur Senkrechten? b) Wie gross ist F_W? c) Wie gross ist F_B? d) Hol die Haftreibungszahl Holz/Holz, trocken, im Tabellenbuch. e) Was macht die Leiter?`,
  asks: (p) => {
    const w = w14(p), haelt = w.t < MUE;
    return [
      { k: 'a) δ', unit: '°', v: w.de, tol: 0.06, d: 0 },
      { k: 'b) F_W', unit: 'N', v: w.FW, tol: 0.05, d: 0 },
      { k: 'c) F_B', unit: 'N', v: w.FB, tol: 0.03, d: 0 },
      { k: 'd) μ', unit: '', v: MUE, exakt: true, d: 2 },
      { kind: 'choice', k: 'e) Die Leiter', opts: ['bleibt stehen', 'rutscht weg'], a: haelt ? 0 : 1, why: haelt ? [undefined, `Nötig ist μ = F_W : F_G = ${fmt(w.t, 2)}. Vorhanden ist 0,50. Das reicht.`] : [`Nötig ist μ = F_W : F_G = ${fmt(w.t, 2)}. Vorhanden ist nur 0,50. Das reicht nicht.`, undefined] },
    ];
  },
  fehler: (p) => {
    const w = w14(p);
    return [
      { ask: 0, v: 90 - w.de, msg: 'Das ist der Winkel zum Boden. Gefragt ist der Winkel zur Senkrechten.' },
      { ask: 0, v: 90 - p.al, msg: 'Das ist die Richtung der Leiter. F_B geht nicht durch die Leiter, sondern durch den Punkt P.' },
      { ask: 1, v: p.FG / Math.tan(rad(p.al)), msg: 'So wäre es, wenn die Person ganz oben stehen würde. Zeichne F_G an der richtigen Stelle ein.' },
      { ask: 2, v: p.FG + w.FW, msg: 'F_G und F_W stehen rechtwinklig. Miss den schrägen Pfeil oder nimm Pythagoras.' },
      { ask: 3, v: 0.3, msg: 'Das ist die Gleitreibungszahl. Die Leiter soll haften.' },
    ];
  },
  tipps: () => [
    'Wirkungslinie von F_W: waagrecht durch das obere Leiterende. Wirkungslinie von F_G: senkrecht durch die Person.',
    'P liegt senkrecht über der Person auf der Höhe des oberen Leiterendes. Verbinde den Fuss mit P: Das ist die Richtung von F_B.',
    'Krafteck: F_G senkrecht, daran F_W waagrecht. F_B schliesst das Dreieck. Nötige Reibungszahl: F_W : F_G.',
  ],
  loesung: (p) => {
    const w = w14(p), c = Math.cos(rad(p.al)), si = Math.sin(rad(p.al));
    return [
      `Formel ohne Zahlen: ${eq('tan δ = (s · cos α) : (' + l('L') + ' · sin α)')}, ${eq(f('F_W') + ' = ' + f('F_G') + ' · tan δ')}, ${eq(f('F_B') + ' = ' + f('F_G') + ' : cos δ')}`,
      `a) P liegt ${eq(`${fmt(p.s)} m · cos ${p.al}° = ${fmt(p.s * c, 2)} m`)} neben dem Fuss und ${eq(`${LL} m · sin ${p.al}° = ${fmt(LL * si, 2)} m`)} hoch. Gemessen: <b>δ ≈ ${fmt(w.de, 0)}°</b>`,
      `b) F_G wird ${p.FG / 10} mm lang. ${eq(f('F_W') + ` ≈ ${fmt(w.FW / 10, 0)} mm · 10 N/mm = ` + f(`<b>${fmt(w.FW, 0)} N</b>`))} (genau gerechnet)`,
      `c) ${eq(f('F_B') + ` ≈ ${fmt(w.FB / 10, 0)} mm · 10 N/mm = ` + f(`<b>${fmt(w.FB, 0)} N</b>`))}`,
      'd) Tabellenbuch, Holz/Holz, Haftreibung trocken: <b>μ = 0,50</b>',
      `e) Nötig ist ${eq(`μ = ${f('F_W')} : ${f('F_G')} = ${fmt(w.t, 2)}`)}. Das ist ${w.t < MUE ? 'kleiner' : 'grösser'} als 0,50: Die Leiter <b>${w.t < MUE ? 'bleibt stehen' : 'rutscht weg'}</b>.`,
      'Warnung: Reibungszahlen sind nur Richtwerte. In der Praxis die Leiter steil genug anstellen und immer sichern.',
    ];
  },
  loesungsbild: (p) => A.dreiKraefte({ al: p.al, t: p.s / LL }),
});

// ---------- w15: Klappe an zwei Bändern, Masse aus der Dichte, nur Text ----------
const KL = [{ n: 'Ofenklappe aus Gusseisen', k: 'Gusseisen', rho: 7.25 }, { n: 'Schutzklappe aus Aluminium', k: 'Aluminium', rho: 2.7 }]; // TB S. 124
type P15 = { i: number; b: number; h: number; t: number; hs: number };
const w15 = (p: P15) => { const m = (KL[p.i].rho * p.b * p.h * p.t) / 1e6, G = m * g, H = (G * p.b) / 2 / p.hs; return { m, G, H, R: Math.hypot(G, H) }; };
const W15: Task = task<P15>({
  id: 'w15', karte: 'kippen', stufe: 3, familie: 'kette', title: 'Klappe an zwei Bändern: Masse zuerst selbst bestimmen', src: 'Kreativ · Nur Text, Dichte nach Tabellenbuch S. 124',
  gen: erst<P15>({ i: 0, b: 500, h: 400, t: 20, hs: 300 }, () => pick([0, 1]) === 0
    ? { i: 0, b: pick([400, 450, 500, 600]), h: 400, t: pick([15, 20, 25]), hs: pick([250, 280, 300]) }
    : { i: 1, b: pick([600, 700, 800]), h: 600, t: pick([8, 10, 12]), hs: pick([400, 450, 500]) }),
  text: (p) => `Eine ${KL[p.i].n} ist eine volle, rechteckige Platte: ${p.b} mm breit, ${p.h} mm hoch und ${p.t} mm dick. Sie hängt links mit zwei Bändern an der Wand. Die Bänder sind ${p.hs} mm voneinander entfernt, in der Höhe mittig angeordnet. Nur das untere Band trägt das Gewicht. g = 9,81 m/s². Mach zuerst eine Skizze und zeichne alle Kräfte auf die Klappe ein. Die Dichte fehlt: Such sie im Tabellenbuch bei den Stoffwerten fester Stoffe. a) Dichte? b) Gewichtskraft? c) Wie stark zieht die Klappe waagrecht am oberen Band? d) Wie gross ist die gesamte Kraft im unteren Band?`,
  asks: (p) => {
    const w = w15(p), r = KL[p.i].rho;
    return [
      { k: 'a) ρ', unit: 'kg/dm³', v: r, exakt: true, d: r === 2.7 ? 1 : 2 },
      { k: 'b) F_G', unit: 'N', v: w.G },
      { k: 'c) F_O', unit: 'N', v: w.H },
      { k: 'd) Kraft unteres Band', unit: 'N', v: w.R },
    ];
  },
  fehler: (p) => {
    const w = w15(p);
    return [
      { ask: 1, v: w.m, msg: 'Das ist die Masse in kg. Für die Gewichtskraft noch mal g.' },
      { ask: 1, v: w.G * 1000, msg: 'Einheiten: Rechne Breite, Höhe und Dicke in dm um. 100 mm sind 1 dm.' },
      { ask: 2, v: 2 * w.H, msg: 'Der Hebelarm von F_G ist die halbe Breite. Der Schwerpunkt liegt in der Mitte.' },
      { ask: 2, v: (w.G * p.b) / 2 / p.h, msg: 'Der andere Hebelarm ist der Abstand der Bänder, nicht die Höhe der Klappe.' },
      { ask: 3, v: w.G, msg: 'Das ist nur der senkrechte Teil. Unten drückt die Klappe auch waagrecht gegen die Wand.' },
      { ask: 3, v: w.G + w.H, msg: 'Die zwei Teile stehen rechtwinklig. Nimm Pythagoras.' },
    ];
  },
  tipps: () => [
    'm = ρ · V. Rechne Breite, Höhe und Dicke in dm um, dann passt die Einheit kg/dm³.',
    'Drehpunkt ins untere Band legen: F_G dreht mit dem Hebelarm b : 2, F_O hält mit dem Abstand der Bänder dagegen.',
    'Waagrecht: Unten wirkt gleich viel wie oben, nur umgekehrt. Senkrecht: F_G. Beide mit Pythagoras zusammensetzen.',
  ],
  loesung: (p) => {
    const w = w15(p), k = KL[p.i];
    return [
      `Formel ohne Zahlen: ${eq(f('F_O') + ' · ' + l('h') + ' = ' + f('F_G') + ' · ' + l('b') + ' : 2')} und ${eq(f('F_U,ges') + ' = √(' + f('F_G') + '² + ' + f('F_O') + '²)')}`,
      `a) Tabellenbuch, ${k.k}: <b>ρ = ${fmt(k.rho)} kg/dm³</b>`,
      `b) ${eq(`m = ${fmt(k.rho)} kg/dm³ · ${fmt(p.b / 100)} dm · ${fmt(p.h / 100)} dm · ${fmt(p.t / 100)} dm = ${fmt(w.m, 2)} kg`)}, ${eq(f('F_G') + ' = m · g = ' + f(`<b>${fmt(w.G, 0)} N</b>`))}`,
      `c) ${eq(f('F_O') + ` = ${fmt(w.G, 0)} N · ${p.b / 2} mm : ${p.hs} mm = ` + f(`<b>${fmt(w.H, 0)} N</b>`))}`,
      `d) Waagrecht drückt die Klappe unten ebenfalls mit ${fmt(w.H, 0)} N. ${eq(f('F_U,ges') + ` = √(${fmt(w.G, 0)}² + ${fmt(w.H, 0)}²) N = ` + f(`<b>${fmt(w.R, 0)} N</b>`))}`,
      'Die Höhe der Klappe brauchst du nur für das Volumen. Für die Bänder zählt ihr Abstand.',
    ];
  },
  loesungsbild: (p) => A.klappe({ b: p.b, h: p.h, hs: p.hs }, { FG: 'F_G', FO: 'F_O', FU: 'F_U = F_O', FV: 'F_V = F_G' }),
});

// ---------- w16: Dübel aus einer Tabelle wählen ----------
const DU: [string, number, number][] = [['Ø6', 200, 350], ['Ø8', 350, 600], ['Ø10', 550, 900], ['Ø12', 850, 1300]]; // Musterwerte in N: Zug, Querkraft
type P16 = { F: number; a: number; h: number; i: number; o: number[][] };
const w16 = (p: { F: number; a: number; h: number }) => { const Z = (p.F * p.a) / p.h / 2, Q = p.F / 2; return { Z, Q, i: DU.findIndex((d) => d[1] >= Z && d[2] >= Q), iQ: DU.findIndex((d) => d[2] >= Q) }; };
const W16: Task = task<P16>({
  id: 'w16', karte: 'kippen', stufe: 2, familie: 'kette', title: 'Dübel wählen: Zug und Querkraft prüfen', src: 'Kreativ · Tabelle mit Musterwerten',
  gen: erst<P16>({ F: 600, a: 320, h: 200, i: 2, o: ord(4) }, () => {
    for (;;) {
      const q = { F: pick([400, 500, 600, 700, 800]), a: pick([240, 300, 320, 360]), h: pick([150, 200, 250]) }, w = w16(q);
      if (w.i > 0 && w.i > w.iQ && w.Z > DU[w.i - 1][1] * 1.04 && w.Z < DU[w.i][1] * 0.96) return { ...q, i: w.i, o: ord(4) };
    }
  }),
  draw: (p) => B.schraubK(p),
  loesungsbild: (p) => B.schraubK(p, { S: `${fmt((p.F * p.a) / p.h, 0)} N` }),
  text: (p) => `Ein Wandwinkel wird oben mit <b>zwei</b> Schrauben in Dübeln befestigt und liegt unten an der Wand an. Er trägt ${f(`F = ${p.F} N`)}. Jeder Dübel wird aus der Wand gezogen (Zug) und quer belastet (Querkraft). Beide Schrauben tragen gleich viel, die ganze Last F wirkt als Querkraft auf die Dübel.${tab(['Dübel', 'Zug zulässig', 'quer zulässig'], DU.map((d) => [d[0], `${d[1]} N`, `${d[2]} N`]))}(Musterwerte für diese Aufgabe, kein echtes Datenblatt. Prüfe Zug und Querkraft einzeln.) a) Zugkraft pro Dübel? b) Querkraft pro Dübel? c) Welcher Dübel ist der kleinste, der beides aushält? d) Wie gross darf F mit diesem Dübel höchstens werden?`,
  asks: (p) => {
    const w = w16(p), d = DU[p.i];
    return [
      { k: 'a) Zug pro Dübel', unit: 'N', v: w.Z },
      { k: 'b) Querkraft pro Dübel', unit: 'N', v: w.Q },
      W('c) kleinster Dübel', p.o[0], d[0], DU.filter((x) => x !== d).map((x) => [x[0], x[1] < w.Z ? `Zug: vorhanden ${fmt(w.Z, 0)} N, zulässig nur ${x[1]} N.${x[2] >= w.Q ? ' Die Querkraft allein würde reichen.' : ''}` : 'Er hält, ist aber grösser als nötig.'] as [string, string])),
      { k: 'd) F höchstens', unit: 'N', v: Math.min((2 * d[1] * p.h) / p.a, 2 * d[2]) },
    ];
  },
  fehler: (p) => {
    const w = w16(p), d = DU[p.i];
    return [
      { ask: 0, v: 2 * w.Z, msg: 'Das ist die Zugkraft beider Schrauben zusammen. Noch durch 2 teilen.' },
      { ask: 0, v: (p.F * p.h) / p.a / 2, msg: 'Hebelarme vertauscht: F_S · h = F · a.' },
      { ask: 1, v: p.F, msg: 'Zwei Dübel teilen sich die Last.' },
      { ask: 3, v: 2 * d[2], msg: 'Das ist die Grenze der Querkraft. Der Zug erreicht seine Grenze schon früher.' },
      { ask: 3, v: (d[1] * p.h) / p.a, msg: 'So viel dürfte ein einzelner Dübel. Es sind zwei.' },
    ];
  },
  tipps: () => [
    'Drehpunkt an der unteren Kante: F dreht mit a, die Schrauben halten mit h.',
    'Zug pro Dübel = F · a : h : 2. Querkraft pro Dübel = F : 2.',
    'c) Gehe die Tabelle von oben durch. Beide Spalten müssen reichen. d) Rechne für den Zug und für die Querkraft rückwärts. Die kleinere Last gilt.',
  ],
  loesung: (p) => {
    const w = w16(p), d = DU[p.i], F1 = (2 * d[1] * p.h) / p.a;
    return [
      `Formel ohne Zahlen: ${eq(f('F_S') + ' · ' + l('h') + ' = F · ' + l('a'))}, pro Dübel ${eq(f('F_S') + ' : 2')} und ${eq('F : 2')}`,
      `a) ${eq(f('F_S') + ` = ${p.F} N · ${p.a} mm : ${p.h} mm = ${fmt(2 * w.Z, 0)} N`)}, pro Dübel ${eq(f(`<b>${fmt(w.Z, 0)} N</b>`))}`,
      `b) ${eq(`${p.F} N : 2 = ` + f(`<b>${fmt(w.Q, 0)} N</b>`))}`,
      `c) ${DU[p.i - 1][0]} hält nur ${DU[p.i - 1][1]} N Zug. ${d[0]} hält ${d[1]} N Zug und ${d[2]} N quer: <b>${d[0]}</b>.`,
      `d) Zug: ${eq(`F = 2 · ${d[1]} N · ${p.h} mm : ${p.a} mm = ${fmt(F1, 0)} N`)}. Querkraft: ${eq(`F = 2 · ${d[2]} N = ${2 * d[2]} N`)}. Es gilt der kleinere Wert: <b>${fmt(Math.min(F1, 2 * d[2]), 0)} N</b>.`,
      'Merke: Bei langen Armen entscheidet fast immer der Zug, nicht das Gewicht selbst.',
    ];
  },
});

// ---------- w17: Kennlinie Wandkraft über der Stelle der Person ----------
type P17 = { al: number; F0: number; F5: number; max: number };
const w17 = (p: P17) => { const t = Math.tan(rad(p.al)); return { FL: 2 * p.F0 * t, FG: (p.F5 - p.F0) * t, F3: p.F0 + (p.F5 - p.F0) * 0.6, s: ((p.max - p.F0) / (p.F5 - p.F0)) * 5 }; };
const W17: Task = task<P17>({
  id: 'w17', karte: 'leiter', stufe: 3, familie: 'umgekehrt', title: 'Kennlinie der Leiter: Wie schwer ist die Person?', src: 'Kreativ · Kennlinie auswerten',
  gen: erst<P17>({ al: 70, F0: 50, F5: 350, max: 250 }, () => { const F0 = pick([40, 50]), F5 = F0 + pick([240, 250, 300]); return { al: pick([65, 68, 70, 72]), F0, F5, max: pick([200, 240, 250]) }; }),
  draw: (p) => A.wandkraft(p),
  loesungsbild: (p) => A.wandkraft(p, true),
  text: (p) => `Eine 5 m lange Leiter lehnt unter α = ${p.al}° zum Boden an einer glatten Wand. Ihr Schwerpunkt liegt in der Mitte. Ein Sensor misst die waagrechte Wandkraft F_W, während eine Person hinaufsteigt. s ist ihr Abstand vom Leiterfuss, entlang der Leiter. a) Wie gross ist F_W, bevor jemand auf der Leiter steht (s = 0)? b) Wie gross ist F_W bei s = 3 m? c) Wie schwer ist die Leiter (Gewichtskraft F_L)? d) Wie gross ist die Gewichtskraft F_G der Person? e) Der Fuss rutscht, sobald F_W grösser als ${p.max} N wird. Bis zu welchem s darf die Person steigen?`,
  asks: (p) => {
    const w = w17(p);
    return [
      { k: 'a) F_W bei s = 0', unit: 'N', v: p.F0, tol: 0.06 },
      { k: 'b) F_W bei s = 3 m', unit: 'N', v: w.F3, tol: 0.03 },
      { k: 'c) F_L', unit: 'N', v: w.FL, tol: 0.06, d: 0 },
      { k: 'd) F_G', unit: 'N', v: w.FG, tol: 0.04, d: 0 },
      { k: 'e) s höchstens', unit: 'm', v: w.s, tol: 0.03, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w17(p), t = Math.tan(rad(p.al));
    return [
      { ask: 2, v: w.FL / 2, msg: 'Der Schwerpunkt der Leiter liegt in der Mitte. Ihr Hebelarm ist nur halb so gross, F_L also doppelt so gross.' },
      { ask: 2, v: (2 * p.F0) / t, msg: 'tan verkehrt: F_W · L · sin α = F_L · (L : 2) · cos α.' },
      { ask: 3, v: p.F5 * t, msg: 'Bei s = 5 m drückt auch die Leiter selbst. Zieh zuerst den Wert bei s = 0 ab.' },
      { ask: 3, v: (p.F5 - p.F0) / t, msg: 'tan verkehrt: Aus F_W · sin α = F_G · cos α folgt F_G = F_W · tan α.' },
      { ask: 4, v: (p.max / p.F5) * 5, msg: 'Die Kennlinie beginnt nicht bei null. Lies den Wert ab oder zieh F_W bei s = 0 ab.' },
    ];
  },
  tipps: () => [
    'Bei s = 0 steht die Person am Fuss. Sie hat keinen Hebelarm. Was du dort abliest, kommt nur von der Leiter.',
    'Drehpunkt am Fuss: F_W · L · sin α = F_L · (L : 2) · cos α. Umstellen gibt F_L = 2 · F_W · tan α.',
    'd) Oben (s = 5 m) kommt von der Person der Wert bei 5 m minus der Wert bei 0. Dann F_G = ΔF_W · tan α.',
  ],
  loesung: (p) => {
    const w = w17(p), t = fmt(Math.tan(rad(p.al)), 3);
    return [
      `Formel ohne Zahlen: ${eq(f('F_L') + ' = 2 · ' + f('F_W(0)') + ' · tan α')} und ${eq(f('F_G') + ' = (' + f('F_W(5 m)') + ' − ' + f('F_W(0)') + ') · tan α')}`,
      `a) Abgelesen links an der Achse: <b>${p.F0} N</b>`,
      `b) Abgelesen bei 3 m: <b>${fmt(w.F3, 0)} N</b>`,
      `c) ${eq(f('F_L') + ` = 2 · ${p.F0} N · ${t} = ` + f(`<b>${fmt(w.FL, 0)} N</b>`))}`,
      `d) Bei 5 m: ${p.F5} N. ${eq(f('F_G') + ` = (${p.F5} − ${p.F0}) N · ${t} = ` + f(`<b>${fmt(w.FG, 0)} N</b>`))}`,
      `e) Bei ${p.max} N waagrecht zur Kennlinie, dann senkrecht nach unten: <b>s ≈ ${fmt(w.s, 1)} m</b>`,
      'Merke: Je höher du steigst, desto stärker drückt die Leiter gegen die Wand und desto eher rutscht der Fuss.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([W14, W15, W16, W17]);
