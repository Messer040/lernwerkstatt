// Lernkarte «Wertetabelle und Optimum» (Abgleich mit dem Arbeitsbuch Physik 2018, 12.7/2, 22.12.2026).
// Aufgabenart wie dort (Werte in Schritten rechnen, Optimum einschachteln, Graph deuten), aber mit eigenen Themen aus dem
// Lehrplan statt Kugelstossen: Blechschale mit grösstem Inhalt, Kiste mit kleinster Zugkraft ziehen.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { linien } from '../../mathe/diagramme/bilder';
import { blechschale, kisteSeil } from './bilder-optimum';

const AP = 'nach Arbeitsbuch Physik ';
const rad = (g: number) => (g * Math.PI) / 180;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
/** Achsenteilung mit 4 bis 6 runden Schritten. */
const teilung = (y: number) => { const s = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].find((q) => y / q <= 6)!; return { max: Math.ceil(y / s + 0.05) * s, schritt: s }; };

// ---------- x19: Blechschale mit grösstem Inhalt ----------
export const vol = (L: number, B: number, x: number) => ((L - 2 * x) * (B - 2 * x) * x) / 1000; // cm³
const optX = (L: number, B: number) => (L + B - Math.sqrt(L * L - L * B + B * B)) / 6;
/** Zuschnitte, bei denen das Optimum nahe bei einem Zehnerwert liegt (Tabelle in 10-mm-Schritten passt). */
const BLECHE: [number, number, number][] = [];
for (let L = 260; L <= 600; L += 20) for (let B = 200; B <= 440; B += 20) {
  const o = optX(L, B), x = Math.round(o / 10) * 10;
  if (L / B >= 1.2 && L / B <= 1.8 && Math.abs(o - x) < 0.85 && x >= 40 && x <= 80) BLECHE.push([L, B, x]);
}
interface P19 { L: number; B: number; x: number; o: number[][] }
const X19 = task<P19>({
  id: 'x19', karte: 'optimum', stufe: 3, familie: 'schaetzen', knobel: true, title: 'Blechschale: Bei welcher Höhe passt am meisten hinein?', src: `${AP}12.7/2 (Art: Wertetabelle und Optimum), Thema eigen`,
  gen: erst<P19>({ L: 300, B: 200, x: 40, o: ord(5, 4) }, () => { const [L, B, x] = pick(BLECHE); return { L, B, x, o: ord(5, 4) }; }),
  draw: (p) => blechschale({ L: p.L, B: p.B, x: p.x }),
  text: (p) => `Aus einem Blech ${p.L} mm × ${p.B} mm entsteht eine Ölwanne. An den vier Ecken schneidest du Quadrate mit der Seite x weg und kantest die Ränder hoch. x ist dann die Höhe der Wanne (Blechdicke und Biegeradius vernachlässigt). Bei welchem x ist der Inhalt V am grössten? Fülle die Lücken:${
    tab(['x in mm', 'V in cm³'], [-20, -10, 0, 10, 20].map((d) => [String(p.x + d), Math.abs(d) === 20 ? fmt(vol(p.L, p.B, p.x + d), 0) : '?']))}a) bis c) V bei x = ${p.x - 10} mm, ${p.x} mm und ${p.x + 10} mm? d) Zweite Runde: Rechne noch x = ${p.x - 2} mm und ${p.x + 2} mm im Heft. Wo liegt das Optimum? e) Du baust die Wanne mit x = ${p.x - 10} mm statt ${p.x} mm. Wie viel Prozent Inhalt verlierst du? f) Warum gibt es überhaupt ein Optimum?`,
  asks: (p) => {
    const V = (x: number) => vol(p.L, p.B, x);
    return [
      { k: `a) V bei ${p.x - 10} mm`, unit: 'cm³', v: V(p.x - 10), d: 0, tol: 0.003 },
      { k: `b) V bei ${p.x} mm`, unit: 'cm³', v: V(p.x), d: 0, tol: 0.003 },
      { k: `c) V bei ${p.x + 10} mm`, unit: 'cm³', v: V(p.x + 10), d: 0, tol: 0.003 },
      W('d) Optimum', p.o[0], `zwischen ${p.x - 2} mm und ${p.x + 2} mm`, [
        [`zwischen ${p.x - 10} mm und ${p.x - 2} mm`, `Bei ${p.x} mm ist V grösser als bei ${p.x - 2} mm. Das Optimum liegt also rechts von ${p.x - 2} mm.`],
        [`zwischen ${p.x + 2} mm und ${p.x + 10} mm`, `Bei ${p.x} mm ist V grösser als bei ${p.x + 2} mm. Das Optimum liegt also links von ${p.x + 2} mm.`],
        [`zwischen ${p.x + 10} mm und ${p.x + 20} mm`, 'Dort wird V schon wieder kleiner.'],
        [`zwischen ${p.x - 20} mm und ${p.x - 10} mm`, 'Dort wird V noch grösser, wenn x wächst.'],
      ]),
      { k: 'e) Verlust', unit: '%', v: (1 - V(p.x - 10) / V(p.x)) * 100, d: 1, tol: 0.06 },
      W('f) Weil', p.o[1], 'mit x die Höhe wächst, aber der Boden kleiner wird', [
        ['mit x die Höhe wächst und auch der Boden grösser wird', 'Dann würde V immer grösser. Der Boden misst (L − 2 · x) · (B − 2 · x), er schrumpft.'],
        ['mit x die Höhe sinkt und der Boden kleiner wird', 'x ist die Höhe. Sie wächst mit x.'],
        ['die Blechfläche bei jedem x gleich gross bleibt', 'Der Abschnitt an den Ecken wird mit x grösser. Schau auf Höhe und Boden.'],
      ]),
    ];
  },
  fehler: (p) => {
    const ein = (x: number) => ((p.L - x) * (p.B - x) * x) / 1000;
    return [
      ...[-10, 0, 10].map((d, i) => ({ ask: i, v: ein(p.x + d), msg: 'An jeder Seite fehlt x zweimal: L − 2 · x und B − 2 · x.' })),
      ...[-10, 0, 10].map((d, i) => ({ ask: i, v: vol(p.L, p.B, p.x + d) * 1000, msg: 'Das sind mm³. 1 cm³ = 1000 mm³.' })),
      { ask: 4, v: (vol(p.L, p.B, p.x) / vol(p.L, p.B, p.x - 10) - 1) * 100, msg: 'Der grösste Inhalt ist 100 %. Teile durch V beim Optimum.' },
    ];
  },
  tipps: (p) => ['Die Wanne ist ein Quader: Länge mal Breite mal Höhe.', `V = (L − 2 · x) · (B − 2 · x) · x. Bei x = ${p.x} mm: Länge ${p.L - 2 * p.x} mm, Breite ${p.B - 2 * p.x} mm.`, 'Einschachteln: Such den grössten Wert in der Tabelle. Rechne dann links und rechts davon mit kleineren Schritten weiter.'],
  loesung: (p) => {
    const V = (x: number) => vol(p.L, p.B, x), z = (x: number) => `V = ${p.L - 2 * x} mm · ${p.B - 2 * x} mm · ${x} mm = <b>${fmt(V(x), 0)} cm³</b>`;
    return [
      eq(`V = (${l('L')} − 2 · ${l('x')}) · (${l('B')} − 2 · ${l('x')}) · ${l('x')}`),
      `a) ${z(p.x - 10)}`, `b) ${z(p.x)}`, `c) ${z(p.x + 10)}`,
      `d) V(${p.x - 2}) = ${fmt(V(p.x - 2), 1)} cm³, V(${p.x}) = ${fmt(V(p.x), 1)} cm³, V(${p.x + 2}) = ${fmt(V(p.x + 2), 1)} cm³. In der Mitte ist V am grössten, also liegt das Optimum <b>zwischen ${p.x - 2} mm und ${p.x + 2} mm</b>.`,
      `e) (${fmt(V(p.x), 0)} − ${fmt(V(p.x - 10), 0)}) : ${fmt(V(p.x), 0)} · 100 % = <b>${fmt((1 - V(p.x - 10) / V(p.x)) * 100, 1)} %</b>`,
      'f) <b>Mit x wächst die Höhe, aber der Boden wird kleiner.</b> Am Anfang gewinnt die Höhe, später verliert der Boden mehr.',
      'Am Optimum ist die Kurve flach: 2 mm daneben kostet fast nichts. Darum darfst du ein bequemes Mass wählen.',
    ];
  },
  loesungsbild: (p) => {
    const t = teilung(vol(p.L, p.B, p.x)), xm = Math.floor(p.B / 2 / 20) * 20;
    return linien({
      titel: 'Inhalt der Wanne über der Höhe', x: { max: xm, schritt: 20, zeichen: 'x', einheit: 'mm' }, y: { ...t, zeichen: 'V', einheit: 'cm³' },
      kurven: [{ f: (x) => vol(p.L, p.B, x) }], punkte: [{ x: p.x, y: vol(p.L, p.B, p.x), t: 'Optimum', lage: 'o', ablesen: 'x', farbe: '#6a3fb5' }],
    });
  },
});

// ---------- x20: Kiste schräg ziehen, kleinste Kraft ----------
interface P20 { m: number; mu: number; o: number[][] }
const G = 9.81;
export const zug = (m: number, mu: number, a: number) => (mu * m * G) / (Math.cos(rad(a)) + mu * Math.sin(rad(a)));
const WINKEL = [0, 10, 20, 30, 40, 50];
const best = (p: P20) => WINKEL.reduce((b, a) => (zug(p.m, p.mu, a) < zug(p.m, p.mu, b) ? a : b), 0);
const X20 = task<P20>({
  id: 'x20', karte: 'optimum', stufe: 3, familie: 'begruenden', knobel: true, title: 'Kiste am Seil: Welcher Winkel braucht am wenigsten Kraft?', src: `${AP}12.7/2 (Art: Wertetabelle und Optimum), Thema eigen`,
  gen: erst<P20>({ m: 60, mu: 0.4, o: ord(5, 4) }, () => ({ m: pick([40, 50, 80, 100, 120]), mu: pick([0.3, 0.35, 0.4, 0.5, 0.6]), o: ord(5, 4) })),
  draw: (p) => kisteSeil({ m: `m = ${p.m} kg`, mu: `μ = ${fmt(p.mu)}` }),
  text: (p) => `Du ziehst eine Kiste (m = ${p.m} kg, Gleitreibungszahl μ = ${fmt(p.mu)}, g = 9,81 m/s²) gleichmässig über den Boden. Das Seil hat den Winkel α zum Boden. Aus den Gleichgewichten F · cos α = μ · F_N und F_N = F_G − F · sin α folgt ${eq('F = μ · F_G : (cos α + μ · sin α)')}. a) F bei α = 0°? b) F bei α = 20°? c) F bei α = 50°? d) Rechne auch 10°, 30° und 40° im Heft. Bei welchem Winkel der Tabelle ist F am kleinsten? e) Das genaue Optimum liegt bei tan α = μ. Wie gross ist α? f) Warum hilft ein wenig Winkel?`,
  asks: (p) => {
    const b = best(p), mund = (a: number) => `bei ${a}°`;
    return [
      { k: 'a) F bei 0°', unit: 'N', v: zug(p.m, p.mu, 0), d: 1, tol: 0.006 },
      { k: 'b) F bei 20°', unit: 'N', v: zug(p.m, p.mu, 20), d: 1, tol: 0.006 },
      { k: 'c) F bei 50°', unit: 'N', v: zug(p.m, p.mu, 50), d: 1, tol: 0.006 },
      { kind: 'choice', k: 'd) F am kleinsten', opts: [0, 10, 20, 30, 40].map(mund), a: b / 10, why: [0, 10, 20, 30, 40].map((a) => (a === b ? undefined : `Bei ${a}° ist F = ${fmt(zug(p.m, p.mu, a), 1)} N. Es gibt einen kleineren Wert in deiner Tabelle.`)) },
      { k: 'e) α_opt', unit: '°', v: (Math.atan(p.mu) * 180) / Math.PI, d: 1, tol: 0.012 },
      W('f) Weil', p.o[1], 'das Seil die Kiste etwas anhebt und die Reibung sinkt', [
        ['das Seil die Kiste etwas anhebt und die Masse sinkt', 'Die Masse bleibt gleich. Kleiner wird die Normalkraft F_N.'],
        ['das Seil die Kiste nach unten drückt und sie besser haftet', 'Das Seil zieht nach oben, nicht nach unten.'],
        ['das Seil kürzer ist und die Reibungszahl sinkt', 'μ hängt nur von den Stoffen ab. Kleiner wird die Normalkraft F_N.'],
      ]),
    ];
  },
  fehler: (p) => {
    const Fg = p.m * G;
    return [
      { ask: 0, v: Fg, msg: 'Das ist F_G. Bei 0° ist F gleich der Reibungskraft μ · F_G.' },
      { ask: 0, v: p.mu * p.m, msg: 'Die Masse ist keine Kraft. Zuerst F_G = m · g.' },
      ...[20, 50].map((a, i) => ({ ask: 1 + i, v: (p.mu * Fg) / Math.cos(rad(a)), msg: 'So hättest du nur den waagrechten Anteil beachtet. Das Seil hebt die Kiste auch an: + μ · sin α im Nenner.' })),
      ...[20, 50].map((a, i) => ({ ask: 1 + i, v: p.mu * Fg * Math.cos(rad(a)), msg: 'Durch die Klammer teilen, nicht mit cos α malnehmen.' })),
      { ask: 4, v: Math.atan(p.mu), msg: 'Der Taschenrechner steht auf Bogenmass. Stelle ihn auf DEG.' },
    ];
  },
  tipps: () => ['Der waagrechte Anteil von F zieht, der senkrechte Anteil hebt.', 'Zuerst F_G = m · g und μ · F_G rechnen. Der Zähler bleibt bei jedem Winkel gleich, nur die Klammer ändert sich.', 'F ist am kleinsten, wenn die Klammer am grössten ist. Für e) tan⁻¹ nehmen.'],
  loesung: (p) => {
    const Fg = p.m * G, z = (a: number) => fmt(zug(p.m, p.mu, a), 1), n = (a: number) => `${fmt(Math.cos(rad(a)), 3)} + ${fmt(p.mu)} · ${fmt(Math.sin(rad(a)), 3)}`, b = best(p), ao = (Math.atan(p.mu) * 180) / Math.PI;
    return [
      eq(`${f('F')} = μ · ${f('F_G')} : (cos α + μ · sin α)`),
      `${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${fmt(Fg, 1)} N, μ · F_G = ${fmt(p.mu * Fg, 1)} N`,
      `a) α = 0°: F = μ · F_G = <b>${z(0)} N</b>`,
      `b) α = 20°: F = ${fmt(p.mu * Fg, 1)} N : (${n(20)}) = <b>${z(20)} N</b>`,
      `c) α = 50°: F = ${fmt(p.mu * Fg, 1)} N : (${n(50)}) = <b>${z(50)} N</b>`,
      tab(['α', ...WINKEL.map((a) => `${a}°`)], [['F in N', ...WINKEL.map((a) => fmt(zug(p.m, p.mu, a), 0))]]),
      `d) Am kleinsten <b>bei ${b}°</b>.`,
      `e) tan α = ${fmt(p.mu)} → α = <b>${fmt(ao, 1)}°</b>, F = ${z(ao)} N. Das sind ${fmt((1 - zug(p.m, p.mu, ao) / zug(p.m, p.mu, 0)) * 100, 1)} % weniger als bei 0°.`,
      'f) <b>Das Seil hebt die Kiste etwas an.</b> F_N und damit die Reibungskraft sinken. Wird der Winkel zu gross, zieht fast nichts mehr nach vorn.',
    ];
  },
  loesungsbild: (p) => {
    const y = zug(p.m, p.mu, 60), t = teilung(y), ao = (Math.atan(p.mu) * 180) / Math.PI;
    return linien({
      titel: 'Zugkraft über dem Seilwinkel', x: { max: 60, schritt: 10, zeichen: 'α', einheit: '°' }, y: { ...t, zeichen: 'F', einheit: 'N' },
      kurven: [{ f: (a) => zug(p.m, p.mu, a), farbe: '#c2185b' }], punkte: [{ x: ao, y: zug(p.m, p.mu, ao), t: 'kleinste Kraft', lage: 'o', ablesen: 'x', farbe: '#6a3fb5' }],
    });
  },
});

export const AUFGABEN_OPTIMUM: Task[] = sauber([X19, X20]);
