// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messprotokoll, Kennlinie, Werte aus dem Tabellenbuch.
// Tabellenwerte im Seitenbild geprüft: TB S. 109 (H8/u8), S. 124–125 (α_l). Übermass als positive Zahl wie im Kapitel.
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { linien } from '../../mathe/diagramme/bilder';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const EIG = 'Eigene Variante';
const ex = (k: string, unit: string, x: number, d?: number): NumAsk => ({ k, unit, v: x, exakt: true, ...(d === undefined ? {} : { d }) });
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const minus = (x: number) => fmt(x, 1).replace('-', '−');
const mm3 = (N: number, um: number) => fmt(N + um / 1000, 3);

// ---------- pv47: H8/u8, Abmasse aus dem TB, nur Text ----------
/** TB S. 109, Abmasse in µm: H8 (unteres 0) und u8. */
export const H8U8: { von: number; bis: number; ES: number; ei: number; es: number }[] = [
  { von: 30, bis: 40, ES: 39, ei: 60, es: 99 }, { von: 40, bis: 50, ES: 39, ei: 70, es: 109 }, { von: 50, bis: 65, ES: 46, ei: 87, es: 133 },
  { von: 65, bis: 80, ES: 46, ei: 102, es: 148 }, { von: 80, bis: 100, ES: 54, ei: 124, es: 178 }, { von: 100, bis: 120, ES: 54, ei: 144, es: 198 },
];
export const hu = (N: number) => H8U8.find((z) => N > z.von && N <= z.bis)!;
const P47: Task = task<{ N: number }>({
  id: 'pv47', karte: 'uebermass', stufe: 2, familie: 'kette', title: 'Zahnkranz auf Radkörper: Wie viel Übermass?', src: `${EIG}, Abmasse TB S. 109`,
  gen: erst({ N: 60 }, () => ({ N: pick([35, 40, 45, 60, 65, 75, 90, 100, 110]) })),
  text: (p) => `Ein Zahnkranz aus Bronze sitzt mit einer Presspassung auf einem Radkörper. Die Passung heisst ⌀${p.N} H8/u8. Der Zahnkranz hat die Bohrung, der Radkörper ist die «Welle». Mach zuerst eine Skizze: Nulllinie, darüber die beiden Toleranzfelder. Die Abmasse fehlen: Tabellenbuch, «ISO-Passungen, System Einheitsbohrung», Spalten H8 und u8. a) Oberes Abmass ES der Bohrung? b) Oberes Abmass es der Welle? c) Unteres Abmass ei der Welle? d) Höchstübermass Ü_g? e) Mindestübermass Ü_k? Gib das Übermass als positive Zahl an.`,
  asks: (p) => { const z = hu(p.N); return [ex('a) ES', 'µm', z.ES), ex('b) es', 'µm', z.es), ex('c) ei', 'µm', z.ei), ex('d) Ü_g', 'µm', z.es), ex('e) Ü_k', 'µm', z.ei - z.ES)]; },
  fehler: (p) => {
    const z = hu(p.N), i = H8U8.indexOf(z), n = H8U8[i + 1] ?? H8U8[i - 1];
    return [
      { ask: 1, v: z.ei, msg: 'Das ist das untere Abmass ei. Das obere steht in der Tabelle oben.' },
      { ask: 1, v: n.es, msg: `Falsche Zeile. ⌀${p.N} liegt im Bereich über ${z.von} bis ${z.bis} mm.` },
      { ask: 2, v: n.ei, msg: `Falsche Zeile. ⌀${p.N} liegt im Bereich über ${z.von} bis ${z.bis} mm.` },
      { ask: 3, v: z.es - z.ES, msg: 'Höchstübermass: grösste Welle und kleinste Bohrung. Das untere Abmass von H8 ist 0.' },
      { ask: 4, v: z.ei, msg: 'Mindestübermass: kleinste Welle und grösste Bohrung. ES noch abziehen.' },
      { ask: 4, v: z.es - z.ES, msg: 'Hier hast du die grösste Welle genommen. Für das kleinste Übermass zählt die kleinste Welle.' },
    ];
  },
  tipps: () => [
    'Zeichne zwei Felder: H8 sitzt direkt auf der Nulllinie, u8 schwebt weit darüber.',
    '«über … bis»: Der obere Wert gehört noch zum Bereich. Bei u8 ist die Tabelle feiner geteilt als bei H8.',
    'Ü_g = es − EI mit EI = 0. Ü_k = ei − ES.',
  ],
  loesung: (p) => {
    const z = hu(p.N);
    return [
      `Formel ohne Zahlen: ${eq(`${l('Ü_g')} = es − EI`)} und ${eq(`${l('Ü_k')} = ei − ES`)}`,
      `a) H8, ⌀${p.N}: EI = 0, <b>ES = +${z.ES} µm</b>`,
      `b) und c) u8, über ${z.von} bis ${z.bis} mm: <b>es = +${z.es} µm</b>, <b>ei = +${z.ei} µm</b>`,
      `d) ${eq(`${l('Ü_g')} = ${z.es} µm − 0 = <b>${z.es} µm</b>`)}`,
      `e) ${eq(`${l('Ü_k')} = ${z.ei} µm − ${z.ES} µm = <b>${z.ei - z.ES} µm</b>`)}. Auch im schlechtesten Fall hält der Zahnkranz.`,
      'Schreibweise im Normen-Auszug: Bohrung minus Welle, darum steht das Übermass dort mit Minus.',
    ];
  },
  loesungsbild: (p) => { const z = hu(p.N); return B.uebermassFelder({ B: [0, z.ES], W: [z.ei, z.es], n: p.N, g: `Ü_g = ${z.es}`, k: `Ü_k = ${z.ei - z.ES}`, nameB: 'Bohrung H8', nameW: 'Welle u8' }); },
});

// ---------- pv48: Messprotokoll ----------
type P48 = { N: number; b: number[]; u: number[]; o: number[][] };
const DEH = 0.0000119;
const g48 = (p: P48) => {
  const min = Math.min(...p.u), max = Math.max(...p.u), s = p.u.findIndex((x) => x < 20 || x > 60), gut = p.u.filter((_, i) => i !== s), gmax = Math.max(...gut);
  const dt = (gmax + 40) / 1000 / (DEH * p.N);
  return { min, max, s, gmax, dt };
};
const P48T: Task = task<P48>({
  id: 'pv48', karte: 'uebermass', stufe: 3, familie: 'fehler', title: 'Messprotokoll: Welches Paar ist Ausschuss?', src: EIG,
  gen: erst<P48>({ N: 40, b: [8, 15, 4, 21, 12], u: [43, 31, 53, 14, 38], o: [[3, 1, 0, 4, 2]] }, () => {
    const gut = mischen([24, 28, 31, 35, 38, 43, 47, 52, 56]).slice(0, 4), schlecht = pick([11, 14, 16, 65, 68, 72]);
    return { N: pick([30, 40, 50]), b: mischen([2, 5, 8, 11, 13, 16, 19, 21]).slice(0, 5), u: mischen([...gut, schlecht]), o: ord(5) };
  }),
  text: (p) => {
    return `Fünf Zahnräder aus Stahl sollen auf fünf Wellen aufgeschrumpft werden. Bei 20 °C wurde gemessen: ${tab(['Paar', 'Bohrung in mm', 'Welle in mm'], p.b.map((b, i) => [`${i + 1}`, mm3(p.N, b), mm3(p.N, b + p.u[i])]))}Verlangt ist ein Übermass von mindestens 20 µm und höchstens 60 µm. a) Wie gross ist das kleinste Übermass in der Tabelle? b) Wie gross ist das grösste? c) Welches Paar ist nicht zulässig? d) Alle zulässigen Zahnräder werden zusammen von 20 °C aus erwärmt. Beim Aufschieben soll jedes mindestens 40 µm Spiel haben. Um wie viele K erwärmst du mindestens? Rechne mit ⌀${p.N} mm und α_l = 0,0000119 1/K.`;
  },
  asks: (p) => {
    const w = g48(p);
    return [
      ex('a) kleinstes Übermass', 'µm', w.min), ex('b) grösstes Übermass', 'µm', w.max),
      W('c) nicht zulässig', p.o[0], `Paar ${w.s + 1}`, p.u.flatMap((u, i): [string, string][] => (i === w.s ? [] : [[`Paar ${i + 1}`, `Paar ${i + 1} hat ${u} µm Übermass. Das liegt zwischen 20 und 60 µm.`]]))),
      { k: 'd) Δt', unit: 'K', v: w.dt },
    ];
  },
  fehler: (p) => {
    const w = g48(p), alle = Math.max(...p.u), mw = p.u.filter((_, i) => i !== w.s).reduce((a, x) => a + x, 0) / 4;
    return [
      { ask: 0, v: w.min / 1000, msg: 'Das sind mm. 1 mm = 1000 µm.' },
      { ask: 3, v: w.gmax / 1000 / (DEH * p.N), msg: 'So geht die Bohrung nur bis auf das Wellenmass auf. Das Spiel von 40 µm fehlt.' },
      { ask: 3, v: (mw + 40) / 1000 / (DEH * p.N), msg: 'Nicht mit dem Mittelwert rechnen. Das Paar mit dem grössten zulässigen Übermass bestimmt.' },
      ...(alle !== w.gmax ? [{ ask: 3, v: (alle + 40) / 1000 / (DEH * p.N), msg: 'Dieses Paar ist nicht zulässig. Es wird nicht gefügt.' }] : []),
      { ask: 3, v: w.dt + 20, msg: 'Das ist die Temperatur. Gefragt ist der Unterschied Δt.' },
    ];
  },
  tipps: () => ['Schreibe eine vierte Spalte: Übermass = Welle − Bohrung, in µm.', 'Prüfe jedes Paar gegen 20 µm und 60 µm.', 'd) Nimm das grösste zulässige Übermass. Δd = Übermass + Spiel. Dann Δt = Δd : (α_l · d_1).'],
  loesung: (p) => {
    const w = g48(p);
    return [
      `Formel ohne Zahlen: ${eq(`${l('Ü')} = ${l('d_Welle')} − ${l('d_Bohrung')}`)} und ${eq(`${v('Δt')} = ${l('Δd')} : (α_l · ${l('d_1')})`)}`,
      tab(['Paar', 'Übermass'], p.u.map((u, i) => [`${i + 1}`, `${u} µm${i === w.s ? ' ← nicht zulässig' : ''}`])),
      `a) <b>${w.min} µm</b> b) <b>${w.max} µm</b>`,
      `c) <b>Paar ${w.s + 1}</b>: ${p.u[w.s]} µm ist ${p.u[w.s] < 20 ? 'weniger als 20 µm. Das Rad könnte rutschen.' : 'mehr als 60 µm. Die Nabe könnte reissen.'}`,
      `d) ${eq(`${l('Δd')} = ${w.gmax} µm + 40 µm = ${w.gmax + 40} µm = ${fmt((w.gmax + 40) / 1000, 3)} mm`)}, ${eq(`${v('Δt')} = ${fmt((w.gmax + 40) / 1000, 3)} mm : (0,0000119 1/K · ${p.N} mm) = ${v(`<b>${fmt(w.dt, 0)} K</b>`)}`)}`,
      'Warnung: Heisse Teile nur mit Schutzhandschuhen und Zange anfassen.',
    ];
  },
});

// ---------- pv49: Stahlbuchse im Alu-Gehäuse wird warm ----------
type P49 = { d: number; t: number; u: number };
const g49 = (p: P49) => {
  const dt = p.t - 20, al = 0.0238 * p.d * dt, st = 0.0119 * p.d * dt;
  return { dt, al, st, rest: p.u - al + st, t0: 20 + p.u / ((0.0238 - 0.0119) * p.d) };
};
const P49T: Task = task<P49>({
  id: 'pv49', karte: 'laenge', stufe: 3, familie: 'waswaere', title: 'Stahlbuchse im Alu-Gehäuse: Hält sie auch warm?', src: `${EIG}, α_l TB S. 124–125`,
  gen: erst<P49>({ d: 50, t: 80, u: 30 }, () => {
    for (;;) {
      const p = { d: pick([40, 50, 60, 80]), t: pick([60, 70, 80, 90, 100]), u: pick([20, 25, 30, 35, 40, 45]) }, w = g49(p);
      if (Math.abs(w.rest) >= 4 && Math.abs(w.t0 - p.t) > 4) return p;
    }
  }),
  text: (p) => `In ein Gehäuse aus Aluminium wird bei 20 °C eine Buchse aus unlegiertem Stahl eingepresst. Der Fugendurchmesser ist ${p.d} mm. Das Übermass beträgt bei 20 °C genau ${p.u} µm. Im Betrieb werden beide Teile ${p.t} °C warm. Mach zuerst eine Skizze: Welches Teil liegt aussen, welches wächst mehr? Die Längenausdehnungskoeffizienten fehlen: Tabellenbuch S. 124–125, «Stoffwerte von festen Stoffen», Spalte α_l. Annahme: Die Teile dehnen sich frei aus. a) Welchen Wert hat Aluminium (in 10⁻⁶ 1/K)? b) Um wie viele µm wird die Bohrung im Gehäuse grösser? c) Um wie viele µm wird die Buchse grösser? d) Wie gross ist das Übermass bei ${p.t} °C? Ist Spiel entstanden, schreibe ein Minus. e) Bei welcher Temperatur ist das Übermass gerade 0?`,
  asks: (p) => { const w = g49(p); return [ex('a) α_l Aluminium', '10⁻⁶ 1/K', 23.8, 1), { k: 'b) Δd Bohrung', unit: 'µm', v: w.al }, { k: 'c) Δd Buchse', unit: 'µm', v: w.st }, { k: 'd) Übermass warm', unit: 'µm', v: w.rest, neg: true, tol: 0.05 }, { k: 'e) t bei Übermass 0', unit: '°C', v: w.t0 }]; },
  fehler: (p) => {
    const w = g49(p);
    return [
      { ask: 0, v: 11.9, msg: 'Das ist der Wert von unlegiertem Stahl.' },
      { ask: 1, v: (w.al * p.t) / w.dt, msg: `Es zählt der Temperaturunterschied: ${p.t} °C − 20 °C = ${w.dt} K.` },
      { ask: 3, v: p.u + w.al - w.st, msg: 'Umgekehrt: Das Gehäuse liegt aussen und wächst mehr. Das Übermass wird kleiner.' },
      { ask: 3, v: p.u - w.al, msg: 'Auch die Buchse wächst. Ihr Δd kommt wieder dazu.' },
      { ask: 4, v: w.t0 - 20, msg: 'Das ist Δt. Die Temperatur ist 20 °C + Δt.' },
      { ask: 4, v: 20 + p.u / (0.0238 * p.d), msg: 'Es zählt der Unterschied der beiden α_l, weil beide Teile wachsen.' },
    ];
  },
  tipps: () => ['Auch eine Bohrung wird beim Erwärmen grösser, genau wie ein voller Zylinder.', 'Δd = α_l · d_1 · Δt für beide Teile. Übermass warm = Übermass kalt − Δd Bohrung + Δd Buchse.', 'e) Der Unterschied (Δd Bohrung − Δd Buchse) muss gleich dem Übermass sein. Danach Δt umstellen.'],
  loesung: (p) => {
    const w = g49(p);
    return [
      `Formel ohne Zahlen: ${eq(`${l('Δd')} = α_l · ${l('d_1')} · ${v('Δt')}`)}`,
      'a) Tabellenbuch S. 124: Aluminium 0,0000238 1/K = <b>23,8 · 10⁻⁶ 1/K</b>. S. 125: Stahl, unlegiert 0,0000119 1/K.',
      `b) ${eq(`${l('Δd')} = 0,0000238 1/K · ${p.d} mm · ${w.dt} K = ${fmt(w.al / 1000, 4)} mm = <b>${fmt(w.al, 1)} µm</b>`)}`,
      `c) ${eq(`${l('Δd')} = 0,0000119 1/K · ${p.d} mm · ${w.dt} K = ${fmt(w.st / 1000, 4)} mm = <b>${fmt(w.st, 1)} µm</b>`)}`,
      `d) ${eq(`${p.u} µm − ${fmt(w.al, 1)} µm + ${fmt(w.st, 1)} µm = <b>${minus(w.rest)} µm</b>`)}. ${w.rest > 0 ? 'Die Buchse hält noch, aber schwächer als kalt.' : 'Das ist Spiel. Die Buchse sitzt lose.'}`,
      `e) ${eq(`${v('Δt')} = ${fmt(p.u / 1000, 3)} mm : (0,0000119 1/K · ${p.d} mm) = ${fmt(w.t0 - 20, 1)} K`)}, also <b>${fmt(w.t0, 0)} °C</b>. Der Unterschied der beiden α_l ist hier zufällig wieder 0,0000119 1/K.`,
    ];
  },
  loesungsbild: (p) => {
    const w = g49(p);
    return A.buchseWarm({ d: `⌀${p.d}`, aussen: `+${fmt(w.al, 1)} µm`, innen: `+${fmt(w.st, 1)} µm`, rest: `Übermass: ${p.u} µm kalt, ${minus(w.rest)} µm bei ${p.t} °C` });
  },
});

// ---------- pv50: Kennlinie Δd über Δt, Werkstoff bestimmen ----------
/** Ring-⌀ so gewählt, dass die Kennlinie einen Netzpunkt mit Δd = 0,5 mm trifft (Abweichung unter 0,5 %). */
export const RINGE = [
  { w: 'Aluminium', a: 23.8, d: 210, dt: 100 }, { w: 'CuZn-Legierung', a: 18.5, d: 180, dt: 150 }, { w: 'Stahl, unlegiert', a: 11.9, d: 210, dt: 200 }, { w: 'Gusseisen', a: 10.5, d: 190, dt: 250 },
];
type P50 = { i: number; u: number; s: number; o: number[][] };
const g50 = (p: P50) => { const r = RINGE[p.i], dd = (p.u + p.s) / 1000; return { r, a: (0.5 / (r.d * r.dt)) * 1e6, dd, dt: (dd / 0.5) * r.dt }; };
const P50T: Task = task<P50>({
  id: 'pv50', karte: 'fuegen', stufe: 3, familie: 'umgekehrt', title: 'Kennlinie: Aus welchem Werkstoff ist der Ring?', src: `${EIG}, α_l TB S. 124–125`,
  gen: erst<P50>({ i: 2, u: 150, s: 100, o: [[1, 3, 0, 2]] }, () => ({ i: pick([0, 1, 2, 3]), u: pick([120, 150, 180, 200]), s: pick([80, 100]), o: ord(4) })),
  text: (p) => { const w = g50(p); return `Ein Ring mit unbekanntem Werkstoff wird im Ofen erwärmt. Seine Bohrung misst bei 20 °C ${w.r.d} mm. Das Diagramm zeigt, um wie viel sie beim Erwärmen grösser wird. a) Lies ab: Wie gross ist Δd bei Δt = ${w.r.dt} K? b) Berechne α_l. c) Suche im Tabellenbuch S. 124–125 («Stoffwerte von festen Stoffen», Spalte α_l): Aus welchem Werkstoff ist der Ring? d) Der Ring soll auf eine kalte Welle. Das Übermass ist ${p.u} µm, dazu braucht es ${p.s} µm Spiel beim Aufschieben. Auf welche Temperatur wird der Ring mindestens erwärmt?`; },
  draw: (p) => { const r = RINGE[p.i]; return linien({ titel: 'Durchmesseränderung beim Erwärmen', x: { max: 250, schritt: 50, zeichen: 'Δt', einheit: 'K' }, y: { max: 0.6, schritt: 0.1, zeichen: 'Δd', einheit: 'mm', d: 1, teil: 2 }, kurven: [{ pts: [[0, 0], [r.dt, 0.5]] }] }); },
  asks: (p) => {
    const w = g50(p), why = (x: { w: string; a: number }) => `${x.w} hat ${fmt(x.a, 1)} · 10⁻⁶ 1/K. Das passt nicht zu deinem Wert aus dem Diagramm.`;
    return [{ k: 'a) Δd', unit: 'mm', v: 0.5, tol: 0.04 }, { k: 'b) α_l', unit: '10⁻⁶ 1/K', v: w.a, tol: 0.04 }, W('c) Werkstoff', p.o[0], w.r.w, RINGE.filter((x) => x !== w.r).map((x): [string, string] => [x.w, why(x)])), { k: 'd) Temperatur des Rings', unit: '°C', v: 20 + w.dt, tol: 0.04 }];
  },
  fehler: (p) => {
    const w = g50(p);
    return [
      { ask: 1, v: (0.5 / w.r.dt) * 1000, msg: 'Das ist die Steigung der Kennlinie. Sie gilt für den ganzen Ring. Noch durch d_1 teilen.' },
      { ask: 1, v: w.a / 10, msg: 'Kommafehler um den Faktor 10. Prüfe die Zehnerpotenz.' },
      { ask: 3, v: w.dt, msg: 'Das ist Δt. Der Ring startet bei 20 °C.' },
      { ask: 3, v: 20 + (p.u / 500) * w.r.dt, msg: 'So passt der Ring nur gerade ohne Spiel. Das Spiel kommt zum Übermass dazu.' },
    ];
  },
  tipps: () => ['Von Δt senkrecht hinauf zur Kennlinie, dann waagrecht zur Δd-Achse.', 'α_l = Δd : (d_1 · Δt). Alles in mm und K.', 'd) Nötiges Δd = Übermass + Spiel. Δt im Diagramm ablesen oder rechnen, dann 20 °C dazu.'],
  loesung: (p) => {
    const w = g50(p);
    return [
      `Formel ohne Zahlen: ${eq(`${l('Δd')} = α_l · ${l('d_1')} · ${v('Δt')}`)} → ${eq(`α_l = ${l('Δd')} : (${l('d_1')} · ${v('Δt')})`)}`,
      `a) Bei ${w.r.dt} K: ${eq(`${l('Δd')} = <b>0,5 mm</b>`)}`,
      `b) ${eq(`α_l = 0,5 mm : (${w.r.d} mm · ${w.r.dt} K) = <b>${fmt(w.a, 1)} · 10⁻⁶ 1/K</b>`)}`,
      `c) Tabellenbuch: ${fmt(w.r.a, 1)} · 10⁻⁶ 1/K gehört zu <b>${w.r.w}</b>.`,
      `d) ${eq(`${l('Δd')} = ${p.u} µm + ${p.s} µm = ${fmt(w.dd, 2)} mm`)}. Im Diagramm: ${eq(`${v('Δt')} ≈ ${fmt(w.dt, 0)} K`)}. ${eq(`${v('t')} = 20 °C + ${fmt(w.dt, 0)} K = ${v(`<b>${fmt(20 + w.dt, 0)} °C</b>`)}`)}`,
    ];
  },
});

// ---------- pv51: Doppellaschennietung, nur Text ----------
type P51 = { z: number; d: number; F: number };
const g51 = (p: P51) => { const A1 = (Math.PI * p.d * p.d) / 4; return { A1, n: 2 * p.z, S: 2 * p.z * A1, tau: (p.F * 1000) / (2 * p.z * A1) }; };
const P51T: Task = task<P51>({
  id: 'pv51', karte: 'nieten', stufe: 2, familie: 'kette', title: 'Doppellasche skizzieren: Was tragen die Niete?', src: EIG,
  gen: erst<P51>({ z: 3, d: 10, F: 40 }, () => { for (;;) { const p = { z: pick([2, 3]), d: pick([8, 10, 12, 16]), F: rng(16, 90, 4) }; const t = g51(p).tau; if (t > 45 && t < 110) return p; } }),
  text: (p) => `Zwei gleich dicke Bleche liegen in einer Ebene und stossen mit den Stirnseiten aneinander. Oben und unten liegt je eine Lasche über dem Stoss. Auf jeder Seite des Stosses gehen ${p.z} Niete ⌀${p.d} mm durch Lasche, Blech und Lasche. Sie stehen hintereinander in Zugrichtung. An den Blechen zieht eine Kraft von ${p.F} kN. Mach zuerst eine Skizze im Längsschnitt. Annahme: Alle Niete einer Seite tragen gleich viel, Reibung wird nicht mitgerechnet. a) Wie viele Niete hat die Verbindung? b) An wie vielen Stellen wird ein Niet abgeschert? c) Wie viele Scherflächen tragen die Kraft von einem Blech in die Laschen? d) Wie gross ist die Scherspannung τ_a?`,
  asks: (p) => { const w = g51(p); return [ex('a) Anzahl Niete', '', 2 * p.z), ex('b) Schnitte pro Niet', '', 2), ex('c) tragende Scherflächen', '', w.n), { k: 'd) τ_a', unit: 'N/mm²', v: w.tau }]; },
  fehler: (p) => {
    const w = g51(p);
    return [
      { ask: 0, v: p.z, msg: 'Das sind die Niete einer Seite. Die andere Seite hat gleich viele.' },
      { ask: 1, v: 1, msg: 'Es gibt zwei Trennfugen: Lasche oben gegen Blech und Blech gegen Lasche unten.' },
      { ask: 2, v: 4 * p.z, msg: 'Die Kraft geht nacheinander durch beide Seiten. Jede Seite überträgt die ganze Kraft allein.' },
      { ask: 2, v: p.z, msg: 'Jeder Niet hat zwei Scherflächen.' },
      { ask: 3, v: 2 * w.tau, msg: 'Einschnittig gerechnet. Hier ist die Verbindung zweischnittig.' },
      { ask: 3, v: w.tau / 2, msg: 'Nicht die Niete beider Seiten zusammenzählen. Jede Seite trägt die ganze Kraft.' },
    ];
  },
  tipps: () => ['Zeichne drei Lagen: Lasche, Blech, Lasche. In der Mitte ist der Stoss.', 'Verfolge die Kraft: vom linken Blech in die Laschen, dann von den Laschen ins rechte Blech.', 'τ_a = F : (Anzahl Scherflächen einer Seite · π · d² : 4)'],
  loesung: (p) => {
    const w = g51(p);
    return [
      `Formel ohne Zahlen: ${eq(`τ_a = ${f('F')} : (z · m · π · ${l('d')}² : 4)`)}, z = Niete je Seite, m = Schnitte pro Niet`,
      `a) ${eq(`2 · ${p.z} = <b>${2 * p.z} Niete</b>`)}`,
      'b) Oben und unten eine Trennfuge: <b>2 Schnitte</b> (zweischnittig)',
      `c) ${eq(`${p.z} · 2 = <b>${w.n} Scherflächen</b>`)}. Die andere Seite überträgt die gleiche Kraft nochmals.`,
      `d) ${eq(`τ_a = ${fmt(p.F * 1000)} N : (${w.n} · ${fmt(w.A1, 2)} mm²) = <b>${fmt(w.tau, 1)} N/mm²</b>`)}`,
    ];
  },
  loesungsbild: (p) => A.doppellasche({ z: p.z, F: 'F', unten: `Eine Seite trägt: ${p.z} · 2 = ${2 * p.z} Scherflächen` }),
});

export const ABWECHSLUNG: Task[] = sauber([P47, P48T, P49T, P50T, P51T]);
