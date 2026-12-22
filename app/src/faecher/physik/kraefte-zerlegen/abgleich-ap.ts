// z28–z31: Abgleich mit dem Arbeitsbuch Physik 2018 (18/1, 24/12, 75/1–2, 216/1–2), 22.12.2026. Eigene Texte und Bilder.
// Test: tests/kraefte-ap-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f } from '../../../core/text';
import { kraefteplan } from '../../../core/draw/svg';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { geschlossen } from '../kraefte-addieren/bilder-ap';
import * as B from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ', g = 9.81;
const rad = (a: number) => (a * Math.PI) / 180;
const sin = (a: number) => Math.sin(rad(a)), cos = (a: number) => Math.cos(rad(a)), tan = (a: number) => Math.tan(rad(a));

// ---------- z28: Messreihe ----------
const WINKEL = [60, 90, 120, 170];
export const seilkraft = (F: number, a: number) => F / (2 * cos(a / 2));
const Z28 = task<{ F: number; o: number[][] }>({
  id: 'z28', karte: 'symmetrisch', stufe: 2, familie: 'begruenden', title: 'Messreihe: zwei Kraftmesser, der Winkel wird grösser', src: `${AP}18/1, 19/3`,
  gen: erst({ F: 5, o: ord(5) }, () => ({ F: pick([4, 6, 8, 10, 20, 50]), o: ord(5) })),
  text: (p) => `Eine Last mit ${f(`F_G = ${p.F} N`)} hängt an zwei Schnüren. In jeder Schnur steckt ein Kraftmesser. Du ziehst die Aufhängepunkte Schritt für Schritt auseinander. α ist der Winkel zwischen den Schnüren. Fülle die Tabelle aus.<table class="tabelle"><tr><th>α</th><th>Anzeige je Kraftmesser</th></tr><tr><td>0°</td><td>${fmt(p.F / 2)} N</td></tr>${WINKEL.map((w) => `<tr><td>${w}°</td><td>?</td></tr>`).join('')}</table>Und: Was fällt dir auf?`,
  asks: (p) => [
    ...WINKEL.map((w) => ({ k: `F_S bei ${w}°`, unit: 'N', v: seilkraft(p.F, w), tol: 0.02 })),
    W('Was fällt auf?', p.o[0], 'Über 120° zeigt jeder mehr als die ganze Last', [
      ['Die Anzeige wächst gleichmässig mit dem Winkel', 'Vergleiche die Schritte: Zwischen 0° und 60° ändert sich wenig, gegen 180° sehr viel.'],
      ['Beide zusammen zeigen immer genau die Last', 'Das stimmt nur bei 0°. Sonst ziehen die Schnüre auch gegeneinander.'],
      ['Bei 90° zeigt jeder genau die halbe Last', 'Die halbe Last zeigt jeder nur bei 0°, wenn beide Schnüre senkrecht sind.'],
      ['Bei 180° zeigt jeder genau die ganze Last', 'Die ganze Last ist es bei 120°. Bei 180° wäre die Kraft unendlich gross.'],
    ]),
  ],
  fehler: (p) => [
    ...WINKEL.map((w, i) => ({ ask: i, v: p.F / 2, msg: 'Die halbe Last gilt nur bei senkrechten Schnüren (0°).' })),
    ...WINKEL.map((w, i) => ({ ask: i, v: p.F / (2 * Math.abs(cos(w)) || 1), msg: 'Nimm den halben Winkel: α : 2 ist der Winkel einer Schnur zur Senkrechten.' })),
  ],
  tipps: () => ['Jede Schnur ist um α : 2 gegen die Senkrechte geneigt.', 'Zwei senkrechte Teilkräfte tragen die Last: 2 · F_S · cos(α : 2) = F_G.', 'F_S = F_G : (2 · cos(α : 2)). Danach die Werte mit F_G vergleichen.'],
  loesung: (p) => [
    `${OHNE}${eq(`${f('F_S')} = ${f('F_G')} : (2 · cos(α : 2))`)}`,
    ...WINKEL.map((w) => `α = ${w}°: ${eq(`${f('F_S')} = ${p.F} N : (2 · cos ${w / 2}°) = ${f(`<b>${fmt(seilkraft(p.F, w), 2)} N</b>`)}`)}`),
    'Bei 120° zeigt jeder Kraftmesser genau die ganze Last. Darüber wächst die Kraft sehr schnell. Darum hängt man Lasten nie an flache Seile.',
  ],
  loesungsbild: (p) => B.kurve(p.F, [0, ...WINKEL]),
});

// ---------- z29: Fass, Kräfte nach Herkunft ----------
const Z29 = task<{ FG: number; al: number }>({
  id: 'z29', karte: 'rechtwinklig', stufe: 3, familie: 'bild', title: 'Fass auf der Rampe: Kräfte einzeichnen, Seilkraft rechnen', src: `${AP}216/1, 216/2`,
  gen: erst({ FG: 800, al: 25 }, () => ({ FG: rng(400, 1200, 50), al: pick([20, 24, 25, 28, 30]) })),
  text: (p) => `Ein Fass mit ${f(`F_G = ${p.FG} N`)} liegt auf einer glatten Rampe mit α = ${p.al}°. Ein <b>waagrechtes</b> Seil hält es fest. Reibung gibt es keine. a) Zeichne alle Kräfte auf das Fass ein. Frage dich bei jeder Stelle: Welcher Körper drückt oder zieht hier? b) Wie gross ist die Seilkraft F_S? c) Wie gross ist die Normalkraft F_N der Rampe? d) Wie gross wäre die Seilkraft, wenn das Seil parallel zur Rampe zieht?`,
  asks: (p) => {
    const q = B.fassLage(p.al);
    const RI = [[null, -90, 180 + p.al, p.al - 90], [null, 90, 90 + p.al, p.al], [null, 0, 180, p.al]] as (number | null)[][];
    return [
      {
        kind: 'pfeile' as const, k: 'a) Kräfte auf das Fass',
        basis: () => B.fassRampe(p.al),
        stellen: [
          { id: 'M', name: 'Erde', x: q.M[0], y: q.M[1], gruppen: [{ k: 'Gewichtskraft (längs und quer: zur Rampe)', opts: ['kein', '↓ unten', '↙ längs', '↘ quer'], richtig: 1, msg: ['Die Erde zieht immer am Fass. Hier gehört ein Pfeil hin.', undefined, 'Das wäre die Hangabtriebskraft. Sie ist nur ein Teil von F_G. Die Erde zieht senkrecht nach unten.', 'Das wäre nur der Anteil rechtwinklig zur Rampe. Die Erde zieht senkrecht nach unten.'] }] },
          { id: 'P', name: 'Rampe', x: q.P[0], y: q.P[1], gruppen: [{ k: 'Kraft der Rampe (längs und quer: zur Rampe)', opts: ['kein', '↑ oben', '↖ quer', '↗ längs'], richtig: 2, msg: ['Das Fass liegt auf. Die Rampe drückt zurück.', 'Eine glatte Fläche drückt immer rechtwinklig zur Fläche, nicht senkrecht nach oben.', undefined, 'Längs der Rampe wirkt nur Reibung. Die Rampe ist glatt.'] }] },
          { id: 'Q', name: 'Seil', x: q.Q[0], y: q.Q[1], gruppen: [{ k: 'Seilkraft (längs: zur Rampe)', opts: ['kein', '→ rechts', '← links', '↗ längs'], richtig: 1, msg: ['Ohne Seil rollt das Fass hinunter. Das Seil zieht.', undefined, 'Ein Seil kann nur ziehen, nie drücken. Es zieht das Fass zum Pfosten.', 'Das Seil ist waagrecht. Seine Kraft wirkt in Richtung Seil.'] }] },
        ],
        vorschau: (gr: SVGGElement, w: (number | null)[][]) => {
          [q.M, q.P, q.Q].forEach((o, i) => {
            const x = w[i][0], a = x === null ? null : RI[i][x];
            if (a === null || a === undefined) return;
            B.pfeil(gr, o[0], o[1], a, [110, 135, 75][i], ['F_G', 'F_N', 'F_S'][i], ...([[10, 0], [-40, -4], [-36, -12]] as [number, number][])[i]);
          });
        },
      },
      { k: 'b) F_S', unit: 'N', v: p.FG * tan(p.al) },
      { k: 'c) F_N', unit: 'N', v: p.FG / cos(p.al) },
      { k: 'd) F_S parallel', unit: 'N', v: p.FG * sin(p.al) },
    ];
  },
  fehler: (p) => [
    { ask: 1, v: p.FG * sin(p.al), msg: 'Das gilt für ein Seil parallel zur Rampe. Hier zieht es waagrecht: Krafteck aus F_G, F_N und F_S zeichnen.' },
    { ask: 1, v: p.FG * cos(p.al), msg: 'Im Krafteck liegt F_S gegenüber von α, F_G liegt an α. Das ist der Tangens.' },
    { ask: 2, v: p.FG * cos(p.al), msg: 'Das gilt nur, wenn das Seil parallel zur Rampe zieht. Das waagrechte Seil drückt das Fass zusätzlich auf die Rampe.' },
    { ask: 3, v: p.FG * tan(p.al), msg: 'Das ist die Kraft beim waagrechten Seil. Parallel gilt der Sinus.' },
  ],
  tipps: () => ['Drei Körper berühren oder ziehen das Fass: die Erde, die Rampe, das Seil. Jeder gibt genau eine Kraft.', 'Gleichgewicht: Die drei Pfeile geben ein geschlossenes Dreieck. F_G und F_S stehen rechtwinklig.', 'Der Winkel α liegt zwischen F_G und F_N. Also tan α = F_S : F_G und cos α = F_G : F_N.'],
  loesung: (p) => [
    `${OHNE}${eq(`${f('F_S')} = ${f('F_G')} · tan α`)}, ${eq(`${f('F_N')} = ${f('F_G')} : cos α`)}, parallel: ${eq(`${f('F_S')} = ${f('F_G')} · sin α`)}`,
    'a) Erde: F_G senkrecht nach unten. Glatte Rampe: F_N rechtwinklig zur Rampe. Seil: F_S waagrecht nach rechts (ein Seil zieht nur).',
    `b) ${eq(`${f('F_S')} = ${p.FG} N · tan ${p.al}° = ${f(`<b>${fmt(p.FG * tan(p.al))} N</b>`)}`)}`,
    `c) ${eq(`${f('F_N')} = ${p.FG} N : cos ${p.al}° = ${f(`<b>${fmt(p.FG / cos(p.al))} N</b>`)}`)}. Das ist mehr als F_G.`,
    `d) ${eq(`${f('F_S')} = ${p.FG} N · sin ${p.al}° = ${f(`<b>${fmt(p.FG * sin(p.al))} N</b>`)}`)}. Parallel ziehen braucht weniger Kraft.`,
  ],
  loesungsbild: (p) => geschlossen(kraefteplan([{ F: p.FG, a: -90, lab: 'F_G' }, { F: p.FG * tan(p.al), a: 0, lab: 'F_S' }, { F: p.FG / cos(p.al), a: 90 + p.al, lab: 'F_N' }], { R: false, titel: 'Krafteck: geschlossen, Winkel α bei A' })),
});

// ---------- z30: ein Knoten im Dachbinder ----------
interface P30 { FA: number; al: number; be: number; o: number[][] }
export const knotenA = (p: { FA: number; al: number; be: number }) => ({ I: (p.FA * cos(p.be)) / sin(p.al - p.be), II: (p.FA * cos(p.al)) / sin(p.al - p.be) });
const Z30 = task<P30>({
  id: 'z30', karte: 'streben', stufe: 3, familie: 'kette', knobel: true, title: 'Dachbinder: ein Knoten, zwei Stäbe', src: `${AP}75/1, 75/2`,
  gen: erst({ FA: 1, al: 45, be: 16.3, o: ord(4) }, () => ({ FA: rng(1.5, 8, 0.5), al: pick([35, 40, 45]), be: pick([8, 10, 12, 15]), o: ord(4) })),
  draw: (p) => B.dachbinder(p),
  text: (p) => `Ein Dachbinder ist aus Stäben gebaut. Alle Knoten sind Gelenke. Am Knoten A wirken nur drei Kräfte: die Auflagerkraft ${f(`F_A = ${fmt(p.FA)} kN`)} nach oben und die Kräfte der Stäbe I und II. Stab I steigt mit α = ${p.al}°, Stab II mit β = ${fmt(p.be)}°. Zeichne zuerst das Krafteck. a) Welcher Stab wird gezogen, welcher gedrückt? b) Wie gross ist F_I? c) Wie gross ist F_II?`,
  asks: (p) => {
    const q = knotenA(p);
    return [
      W('a) Beanspruchung', p.o[0], 'Stab I Druck, Stab II Zug', [
        ['Stab I Zug, Stab II Druck', 'F_A drückt den Knoten nach oben. Nur Stab I kann ihn nach unten drücken. Er drückt also auf den Knoten.'],
        ['Stab I Druck, Stab II Druck', 'Dann würden beide Stäbe den Knoten nach links schieben. Waagrecht gäbe es kein Gleichgewicht.'],
        ['Stab I Zug, Stab II Zug', 'Dann würden beide Stäbe den Knoten nach rechts oben ziehen. Nichts hielte dagegen.'],
      ]),
      { k: 'b) F_I', unit: 'kN', v: q.I, tol: 0.02 },
      { k: 'c) F_II', unit: 'kN', v: q.II, tol: 0.02 },
    ];
  },
  fehler: (p) => [
    { ask: 1, v: p.FA / sin(p.al), msg: 'Das gilt nur, wenn Stab II waagrecht liegt. Er steigt mit β und zieht den Knoten auch nach oben. Stab I muss darum mehr drücken.' },
    { ask: 1, v: p.FA * sin(p.al), msg: 'Die schräge Kraft ist grösser als ihr senkrechter Teil. Nicht mal, sondern geteilt durch den Sinus.' },
    { ask: 2, v: p.FA / tan(p.al), msg: 'Das gilt nur, wenn Stab II waagrecht liegt. β muss in die Rechnung.' },
    { ask: 2, v: (p.FA * cos(p.be)) / sin(p.al - p.be), msg: 'Das ist F_I. Im Krafteck ist F_II die kürzere Seite.' },
  ],
  tipps: () => ['Gleichgewicht am Knoten: F_A, F_II und F_I geben ein geschlossenes Dreieck.', 'F_A nach oben. Dann F_II in Richtung Stab II. F_I führt in Richtung Stab I zurück zum Anfang. Zeigt der Pfeil zum Knoten: Druck. Weg vom Knoten: Zug.', 'Winkel im Dreieck: α − β, 90° + β und 90° − α. Dann Sinussatz.'],
  loesung: (p) => {
    const q = knotenA(p), d = p.al - p.be;
    return [
      `${OHNE}${eq(`${f('F_I')} = ${f('F_A')} · sin(90° + β) : sin(α − β)`)}, ${eq(`${f('F_II')} = ${f('F_A')} · sin(90° − α) : sin(α − β)`)}`,
      'a) F_I zeigt zum Knoten hin: Stab I ist ein Druckstab. F_II zeigt vom Knoten weg: Stab II ist ein Zugstab.',
      `b) ${eq(`${f('F_I')} = ${fmt(p.FA)} kN · sin ${fmt(90 + p.be, 1)}° : sin ${fmt(d, 1)}° = ${f(`<b>${fmt(q.I, 2)} kN</b>`)}`)}`,
      `c) ${eq(`${f('F_II')} = ${fmt(p.FA)} kN · sin ${90 - p.al}° : sin ${fmt(d, 1)}° = ${f(`<b>${fmt(q.II, 2)} kN</b>`)}`)}`,
      `Kontrolle waagrecht: ${eq(`${fmt(q.I, 2)} · cos ${p.al}° = ${fmt(q.I * cos(p.al), 2)} kN`)} und ${eq(`${fmt(q.II, 2)} · cos ${fmt(p.be)}° = ${fmt(q.II * cos(p.be), 2)} kN`)}. Beide sind gleich.`,
    ];
  },
  loesungsbild: (p) => { const q = knotenA(p); return geschlossen(kraefteplan([{ F: p.FA, a: 90, lab: 'F_A' }, { F: q.II, a: p.be, lab: 'F_II' }, { F: q.I, a: 180 + p.al, lab: 'F_I' }], { R: false, titel: 'Krafteck am Knoten A' })); },
});

// ---------- z31: Handwagen umgekehrt, ohne Bild ----------
interface P31 { m: number; al: number; FN: number }
/** Zugkraft, wenn die Auflagekraft um F_G − F_N kleiner wird. */
export const deichsel = (FG: number, FN: number, al: number) => (FG - FN) / sin(al);
const Z31 = task<P31>({
  id: 'z31', karte: 'rechtwinklig', stufe: 2, familie: 'umgekehrt', title: 'Handwagen auf der Waage: Wie stark zieht die Deichsel?', src: `${AP}24/11, 24/12`,
  gen: erst({ m: 60, al: 30, FN: 480 }, () => { const m = pick([50, 60, 80, 90, 120]), al = pick([25, 30, 35, 40]); return { m, al, FN: Math.round(m * g - rng(150, 320, 10) * sin(al)) }; }),
  text: (p) => `Ein Handwagen mit m = ${p.m} kg steht mit allen Rädern auf einer Bodenwaage. Jemand zieht an der Deichsel schräg nach oben, ${p.al}° zur Waagrechten. Die Waage misst jetzt nur noch die Auflagekraft ${f(`F_N = ${p.FN} N`)}. Mach eine Skizze (g = 9,81 m/s²). a) Wie gross ist die senkrechte Teilkraft F_y der Zugkraft? b) Wie gross ist die Zugkraft F? c) Welche Teilkraft F_x zieht den Wagen vorwärts?`,
  asks: (p) => { const F = deichsel(p.m * g, p.FN, p.al); return [{ k: 'a) F_y', unit: 'N', v: p.m * g - p.FN }, { k: 'b) F', unit: 'N', v: F }, { k: 'c) F_x', unit: 'N', v: F * cos(p.al) }]; },
  fehler: (p) => {
    const y = p.m * g - p.FN;
    return [
      { ask: 0, v: p.m * 10 - p.FN, msg: 'Rechne hier mit g = 9,81 m/s². Bei einer Differenz gibt der gerundete Wert 10 einen grossen Fehler.' },
      { ask: 0, v: p.FN * sin(p.al), msg: 'F_N ist nicht die Zugkraft. Die Deichsel nimmt der Waage F_G − F_N ab.' },
      { ask: 1, v: y * sin(p.al), msg: 'Die schräge Kraft ist grösser als ihre Teilkraft. F_y durch den Sinus teilen.' },
      { ask: 1, v: y / cos(p.al), msg: 'Der Winkel ist zur Waagrechten gemessen. F_y liegt gegenüber: Sinus.' },
      { ask: 2, v: y, msg: 'Das ist die senkrechte Teilkraft. Vorwärts zieht F · cos α.' },
    ];
  },
  tipps: () => ['Senkrecht herrscht Gleichgewicht: F_N + F_y = F_G.', 'F_y = F_G − F_N. Das ist die Gegenkathete zu α.', 'F = F_y : sin α, F_x = F · cos α.'],
  loesung: (p) => {
    const G = p.m * g, y = G - p.FN, F = y / sin(p.al);
    return [
      `${OHNE}${eq(`${f('F_y')} = ${f('F_G')} − ${f('F_N')}`)}, ${eq(`${f('F')} = ${f('F_y')} : sin α`)}, ${eq(`${f('F_x')} = ${f('F')} · cos α`)}`,
      `a) ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${fmt(G, 1)} N`)}, ${eq(`${f('F_y')} = ${fmt(G, 1)} N − ${p.FN} N = ${f(`<b>${fmt(y, 1)} N</b>`)}`)}`,
      `b) ${eq(`${f('F')} = ${fmt(y, 1)} N : sin ${p.al}° = ${f(`<b>${fmt(F)} N</b>`)}`)}`,
      `c) ${eq(`${f('F_x')} = ${fmt(F)} N · cos ${p.al}° = ${f(`<b>${fmt(F * cos(p.al))} N</b>`)}`)}`,
    ];
  },
  loesungsbild: (p) => { const y = p.m * g - p.FN; return kraefteplan([{ F: y / tan(p.al), a: 0, lab: 'F_x' }, { F: y, a: 90, lab: 'F_y' }], { R: 'F', titel: 'Zugkraft F aus F_x und F_y' }); },
});

export const ABGLEICH_AP: Task[] = sauber([Z28, Z29, Z30, Z31]);
