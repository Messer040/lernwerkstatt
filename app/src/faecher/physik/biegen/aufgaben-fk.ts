// Gestreckte Länge bei kleinen und grossen Radien (b20 bis b26), nach Fachkunde Metall S. 112–113 und Tabellenbuch Metall S. 386–387.
// Eigene Worte und eigene Werte. Buchbeispiele nachgerechnet in tests/physik-biegen-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { haken, neutraleFaser, vTabelle, winkelRadius } from './bilder-fk';
import { auf, bogen, v90 } from './rechnen';

const FK = 'nach Fachkunde Metall S. ';
const TB = 'Tabellenbuch Metall S. ';
const BOGEN = 'l_2 = π · d_m · α : 360°';

export const AUFGABEN_FK: Task[] = sauber([
  task({
    id: 'b20', karte: 'gross', stufe: 1, familie: 'bild', src: FK + '112, Bild 2',
    title: 'Wo liegt die neutrale Faser?',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => neutraleFaser({ frage: true }),
    loesungsbild: () => neutraleFaser(),
    text: () => 'Zwei Bleche sind um 90° gebogen. Links ist der Biegeradius r gross, rechts klein (im Verhältnis zur Blechdicke). a) Was ist die neutrale Faser? b) Wo liegt sie beim grossen Radius? c) Wo liegt sie beim kleinen Radius?',
    asks: (p) => [
      W('a) neutrale Faser', p.o[0], 'die Schicht, die beim Biegen gleich lang bleibt', [
        ['die Schicht, die beim Biegen am stärksten gestreckt wird', 'Das ist die Aussenseite. Die neutrale Faser wird weder gestreckt noch gestaucht.'],
        ['die Schicht, die beim Biegen am stärksten gestaucht wird', 'Das ist die Innenseite. Die neutrale Faser wird weder gestreckt noch gestaucht.'],
      ]),
      W('b) grosser Radius', p.o[1], 'in der Mitte der Blechdicke', [
        ['an der Innenseite des Blechs', 'Dort wird das Blech gestaucht. Es bleibt nicht gleich lang.'],
        ['an der Aussenseite des Blechs', 'Dort wird das Blech gestreckt. Es bleibt nicht gleich lang.'],
      ]),
      W('c) kleiner Radius', p.o[2], 'aus der Mitte nach innen verschoben', [
        ['aus der Mitte nach aussen verschoben', 'Umgekehrt: Aussen wird mehr gestreckt als innen gestaucht. Darum wandert sie nach innen.'],
        ['genau in der Mitte der Blechdicke', 'Das gilt nur bei grossen Radien. Bei kleinen Radien wird aussen mehr gestreckt als innen gestaucht.'],
      ]),
    ],
    tipps: () => ['Aussen wird das Blech gestreckt, innen gestaucht. Dazwischen liegt eine Schicht ohne Änderung.', 'Beim kleinen Radius wird aussen mehr gestreckt als innen gestaucht.'],
    loesung: () => [
      'a) Die neutrale Faser behält beim Biegen ihre Länge. Darum ist die gestreckte Länge gleich der Länge der neutralen Faser.',
      'b) Grosser Radius: Sie liegt in der Mitte. Man rechnet mit dem mittleren Durchmesser d_m.',
      'c) Kleiner Radius: Sie ist nach innen verschoben. Das steckt im Ausgleichswert v aus der Tabelle.',
    ],
  }),

  task({
    id: 'b21', karte: 'gross', stufe: 1, familie: 'rechnen', src: FK + '112, Beispiel Haken (eigene Werte)',
    title: 'Haken: gestreckte Länge bei grossem Radius',
    gen: () => ({ l1: pick([40, 50, 60]), l3: pick([30, 45, 55]), al: pick([120, 135, 150]), r: pick([30, 40, 45]), s: pick([4, 5, 6]) }),
    draw: (p) => haken(p),
    text: (p) => `Ein Haken aus Flachstahl (${l(`s = ${p.s} mm`)}) hat einen grossen Biegeradius: innen ${l(`r = ${p.r} mm`)}, Biegewinkel ${l(`α = ${p.al}°`)}. Die geraden Stücke sind ${l(`l_1 = ${p.l1} mm`)} und ${l(`l_3 = ${p.l3} mm`)} lang. Die neutrale Faser liegt in der Mitte. a) Wie gross ist der mittlere Durchmesser d_m? b) Wie lang ist der Bogen l_2? c) Wie gross ist die gestreckte Länge L?`,
    asks: (p) => {
      const b = bogen(p.r, p.s, p.al);
      return [{ k: 'a) d_m', unit: 'mm', v: 2 * p.r + p.s }, { k: 'b) l_2', unit: 'mm', v: b }, { k: 'c) L', unit: 'mm', v: p.l1 + b + p.l3 }];
    },
    fehler: (p) => {
      const b = bogen(p.r, p.s, p.al);
      return [
        { ask: 0, v: 2 * p.r, msg: 'Das ist der Innendurchmesser. Die neutrale Faser liegt um s : 2 weiter aussen, auf beiden Seiten: d_m = 2 · r + s.' },
        { ask: 0, v: 2 * p.r + 2 * p.s, msg: 'Das ist der Aussendurchmesser. Bis zur Mitte kommt auf jeder Seite nur s : 2 dazu.' },
        { ask: 1, v: 2 * b, msg: 'Du hast durch 180° geteilt. Mit dem Durchmesser teilst du durch 360° (ganzer Kreis).' },
        { ask: 1, v: Math.PI * (2 * p.r + p.s), msg: 'Das ist der ganze Kreis. Du brauchst nur den Anteil α : 360°.' },
        { ask: 2, v: p.l1 + p.l3, msg: 'Der Bogen fehlt. L = l_1 + l_2 + l_3.' },
      ];
    },
    tipps: () => ['Die neutrale Faser liegt in der Blechmitte. Ihr Durchmesser ist d_m = 2 · r + s.', 'Der Bogen ist ein Teil vom Kreisumfang: Anteil α : 360°.', 'L = l_1 + l_2 + l_3.'],
    loesung: (p) => {
      const b = bogen(p.r, p.s, p.al), L = p.l1 + b + p.l3;
      return [
        `Formel ohne Zahlen: ${eq('d_m = 2 · r + s')}, ${eq(BOGEN)}, ${eq('L = l_1 + l_2 + l_3')}`,
        `a) ${eq(`d_m = 2 · ${p.r} mm + ${p.s} mm = ${l(`${2 * p.r + p.s} mm`)}`)}`,
        `b) ${eq(`l_2 = π · ${2 * p.r + p.s} mm · ${p.al}° : 360° = ${l(`${fmt(b, 1)} mm`)}`)}`,
        `c) ${eq(`L = ${p.l1} + ${fmt(b, 1)} + ${p.l3} = ${l(`${fmt(L, 1)} mm`)}`)}, aufgerundet ${auf(L)} mm`,
      ];
    },
  }),

  task({
    id: 'b22', karte: 'gross', stufe: 2, familie: 'begruenden', src: TB + '386–387, Fussnoten zu r : s',
    title: 'Tabelle oder Bogen: Welcher Rechenweg?',
    gen: () => {
      const [r, s] = pick([[40, 4], [30, 3], [60, 5], [4, 2], [6, 3], [2.5, 2], [10, 5]]);
      return { r, s, a: pick([80, 90]), b: pick([75, 85]), o: ord(3) };
    },
    draw: (p) => winkelRadius(p),
    text: (p) => `Ein Blech wird um 90° gebogen: ${l(`s = ${p.s} mm`)}, ${l(`r = ${fmt(p.r)} mm`)}. a) Wie gross ist das Verhältnis r : s? b) Darfst du mit der neutralen Faser in der Blechmitte rechnen?`,
    asks: (p) => {
      const gross = p.r / p.s > 5;
      const ja: [string, string] = ['Ja, r : s ist grösser als 5.', 'Rechne nach: r : s ist hier höchstens 5. Die neutrale Faser liegt nicht mehr in der Mitte.'];
      const nein: [string, string] = ['Nein, r : s ist höchstens 5.', 'Rechne nach: r : s ist hier grösser als 5. Dann ist der Bogen mit d_m genau genug.'];
      return [
        { k: 'a) r : s', unit: '', v: p.r / p.s },
        W('b) Mitte erlaubt?', p.o[0], gross ? ja[0] : nein[0], [gross ? nein : ja, ['Ja, das geht bei jedem r.', 'Bei kleinen Radien verschiebt sich die neutrale Faser nach innen. Dann brauchst du v.']]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.s / p.r, msg: 'Verkehrt herum geteilt. Gesucht ist Radius durch Blechdicke.' }],
    tipps: () => ['Teile den Biegeradius durch die Blechdicke.', 'Die Grenze im Tabellenbuch ist r : s = 5.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('Verhältnis = r : s')}`,
      `a) ${eq(`r : s = ${fmt(p.r)} mm : ${p.s} mm = ${l(fmt(p.r / p.s, 2))}`)}`,
      p.r / p.s > 5
        ? 'b) Grösser als 5: Die neutrale Faser liegt fast in der Mitte. Du darfst mit dem Bogen rechnen (d_m = 2 · r + s).'
        : 'b) Höchstens 5: Die neutrale Faser ist nach innen verschoben. Nimm den Ausgleichswert v aus der Tabelle.',
      'Diese Grenze steht im Tabellenbuch S. 386 und 387 in den Fussnoten.',
    ],
  }),

  task({
    id: 'b23', karte: 'grund', stufe: 2, familie: 'rechnen', src: `${FK}113, Beispiel Halter (eigene Werte), ${TB}387`,
    title: 'Halter: v aus der Tabelle, zwei Radien',
    gen: () => {
      const [r1, r2] = pick([[2.5, 4], [2.5, 6], [4, 6], [4, 10], [6, 10]]);
      return { a: pick([40, 45]), b: pick([60, 70]), c: pick([30, 35]), s: pick([1, 1.5, 2, 2.5]), r1, r2 };
    },
    draw: () => vTabelle([2.5, 4, 6, 10], [1, 1.5, 2, 2.5]),
    loesungsbild: (p) => vTabelle([2.5, 4, 6, 10], [1, 1.5, 2, 2.5], [[p.r1, p.s], [p.r2, p.s]]),
    text: (p) => `Ein Halter aus Blech (${l(`s = ${fmt(p.s)} mm`)}) hat zwei 90°-Biegungen mit verschiedenen Innenradien: ${l(`r_1 = ${fmt(p.r1)} mm`)} und ${l(`r_2 = ${p.r2} mm`)}. Aussenmasse: ${l(`a = ${p.a} mm, b = ${p.b} mm, c = ${p.c} mm`)}. Lies v in der Tabelle ab. a) v bei r_1, b) v bei r_2, c) gestreckte Länge L.`,
    asks: (p) => {
      const v1 = v90(p.r1, p.s), v2 = v90(p.r2, p.s);
      return [{ k: 'a) v_1', unit: 'mm', v: v1, tol: 0.005, d: 1 }, { k: 'b) v_2', unit: 'mm', v: v2, tol: 0.005, d: 1 }, { k: 'c) L', unit: 'mm', v: p.a + p.b + p.c - v1 - v2, tol: 0.008, d: 1 }];
    },
    fehler: (p) => {
      const v1 = v90(p.r1, p.s), v2 = v90(p.r2, p.s), S = p.a + p.b + p.c;
      return [
        { ask: 0, v: v2, msg: 'Das ist der Wert für r_2. Geh in die Zeile von r_1.' },
        { ask: 1, v: v1, msg: 'Das ist der Wert für r_1. Geh in die Zeile von r_2.' },
        { ask: 2, v: S, msg: 'Die Ausgleichswerte fehlen. Für jede Biegestelle ein v abziehen.' },
        { ask: 2, v: S + v1 + v2, msg: 'Du hast v addiert. Die Aussenmasse zählen die Ecken doppelt, darum abziehen.' },
        { ask: 2, v: S - v1, msg: 'Es sind zwei Biegestellen. Ziehe auch v_2 ab.' },
      ];
    },
    tipps: () => ['Zeile = Biegeradius r, Spalte = Blechdicke s.', 'Jede Biegestelle bekommt ihr eigenes v.', 'L = a + b + c − v_1 − v_2.'],
    loesung: (p) => {
      const v1 = v90(p.r1, p.s), v2 = v90(p.r2, p.s), L = p.a + p.b + p.c - v1 - v2;
      return [
        `Formel ohne Zahlen: ${eq('L = a + b + c − v_1 − v_2')}`,
        `a) Zeile r = ${fmt(p.r1)} mm, Spalte s = ${fmt(p.s)} mm: ${eq(`v_1 = ${l(`${fmt(v1, 1)} mm`)}`)}`,
        `b) Zeile r = ${p.r2} mm, Spalte s = ${fmt(p.s)} mm: ${eq(`v_2 = ${l(`${fmt(v2, 1)} mm`)}`)}`,
        `c) ${eq(`L = ${p.a} + ${p.b} + ${p.c} − ${fmt(v1, 1)} − ${fmt(v2, 1)} = ${l(`${fmt(L, 1)} mm`)}`)}, aufgerundet ${auf(L)} mm`,
      ];
    },
  }),

  task({
    id: 'b24', karte: 'gross', stufe: 3, familie: 'rechnen', src: `${FK}112, ${TB}387`,
    title: 'Zwei Rechenwege vergleichen: v und Bogen',
    gen: () => {
      const [r, s] = pick([[10, 1], [10, 1.5], [16, 2], [16, 2.5], [20, 2], [20, 3]]);
      return { a: pick([60, 70, 80]), b: pick([50, 55]), r, s };
    },
    draw: (p) => winkelRadius({ ...p, bogenZeigen: true }),
    text: (p) => `Ein 90°-Winkel hat die Aussenmasse ${l(`a = ${p.a} mm`)} und ${l(`b = ${p.b} mm`)}, ${l(`s = ${fmt(p.s)} mm`)}, ${l(`r = ${p.r} mm`)}. Hier ist r : s grösser als 5, beide Wege sind erlaubt. a) L mit dem Tabellenwert v = ${fmt(v90(p.r, p.s), 1)} mm. b) Summe der zwei geraden Stücke (ohne Bogen). c) Bogenlänge mit der neutralen Faser in der Mitte. d) L mit geraden Stücken und Bogen.`,
    asks: (p) => {
      const g = p.a + p.b - 2 * (p.r + p.s), b = bogen(p.r, p.s, 90);
      return [{ k: 'a) L mit v', unit: 'mm', v: p.a + p.b - v90(p.r, p.s), tol: 0.003, d: 1 }, { k: 'b) gerade Stücke', unit: 'mm', v: g, tol: 0.005, d: 1 }, { k: 'c) Bogen', unit: 'mm', v: b }, { k: 'd) L mit Bogen', unit: 'mm', v: g + b, tol: 0.005, d: 1 }];
    },
    fehler: (p) => {
      const g = p.a + p.b - 2 * (p.r + p.s);
      return [
        { ask: 0, v: p.a + p.b, msg: 'v fehlt. L = a + b − v.' },
        { ask: 1, v: p.a + p.b, msg: 'Das sind die Aussenmasse. Der Bogen beginnt schon um r + s vor der Ecke.' },
        { ask: 1, v: p.a + p.b - 2 * p.r, msg: 'Du hast nur r abgezogen. Vom Aussenmass gehen r und die Blechdicke s weg, an jedem Schenkel.' },
        { ask: 1, v: g + p.r + p.s, msg: 'Du hast r + s nur einmal abgezogen. Der Bogen fehlt an beiden Schenkeln.' },
        { ask: 2, v: (Math.PI / 2) * p.r, msg: 'Das ist der Bogen an der Innenseite. Nimm d_m = 2 · r + s.' },
        { ask: 3, v: g, msg: 'Der Bogen fehlt noch. L = gerade Stücke + Bogen.' },
      ];
    },
    tipps: () => ['Weg 1: L = a + b − v.', 'Weg 2: Jeder gerade Schenkel ist um r + s kürzer als das Aussenmass.', 'Bogen bei 90°: Viertelkreis mit d_m = 2 · r + s.'],
    loesung: (p) => {
      const g = p.a + p.b - 2 * (p.r + p.s), b = bogen(p.r, p.s, 90), L1 = p.a + p.b - v90(p.r, p.s);
      return [
        `Formel ohne Zahlen: ${eq('L = a + b − v')}; ${eq('Gerade = a + b − 2 · (r + s)')}, ${eq('Bogen = π · d_m · 90° : 360°')}, ${eq('L = Gerade + Bogen')}`,
        `a) ${eq(`L = ${p.a} + ${p.b} − ${fmt(v90(p.r, p.s), 1)} = ${l(`${fmt(L1, 1)} mm`)}`)}`,
        `b) ${eq(`Gerade = ${p.a} + ${p.b} − 2 · (${p.r} + ${fmt(p.s)}) = ${l(`${fmt(g, 1)} mm`)}`)}`,
        `c) ${eq(`Bogen = π · ${fmt(2 * p.r + p.s)} mm · 90° : 360° = ${l(`${fmt(b, 1)} mm`)}`)}`,
        `d) ${eq(`L = ${fmt(g, 1)} + ${fmt(b, 1)} = ${l(`${fmt(g + b, 1)} mm`)}`)}`,
        `Unterschied: nur ${fmt(Math.abs(g + b - L1), 2)} mm. Bei grossem r : s liegt die neutrale Faser fast in der Mitte.`,
      ];
    },
  }),

  task({
    id: 'b25', karte: 'gross', stufe: 3, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt gefragt, ' + FK + '112',
    title: 'U-Bügel: Wie lang werden die Schenkel?',
    gen: () => ({ L: pick([250, 300, 320]), r: pick([25, 30, 35]), s: pick([3, 4, 5]) }),
    draw: (p) => { const x = Math.round((p.L - bogen(p.r, p.s, 180)) / 2); return haken({ l1: x, l3: x, al: 180, r: p.r, s: p.s, t: { l1: 'x = ?', l3: 'x = ?' } }); },
    text: (p) => `Aus einem Flachstahl mit ${l(`L = ${p.L} mm`)} und ${l(`s = ${p.s} mm`)} biegst du einen U-Bügel: Halbkreis (${l('α = 180°')}) mit Innenradius ${l(`r = ${p.r} mm`)} und zwei gleich lange gerade Schenkel x. Die neutrale Faser liegt in der Mitte. a) Wie lang ist der Bogen? b) Wie lang wird ein Schenkel x?`,
    asks: (p) => { const b = bogen(p.r, p.s, 180); return [{ k: 'a) Bogen', unit: 'mm', v: b }, { k: 'b) x', unit: 'mm', v: (p.L - b) / 2 }]; },
    fehler: (p) => {
      const b = bogen(p.r, p.s, 180);
      return [
        { ask: 0, v: 2 * b, msg: 'Das ist der ganze Kreis. 180° sind die Hälfte.' },
        { ask: 0, v: Math.PI * p.r, msg: 'Du hast mit dem Innenradius gerechnet. Die neutrale Faser liegt um s : 2 weiter aussen.' },
        { ask: 1, v: p.L - b, msg: 'Das sind beide Schenkel zusammen. Teile noch durch 2.' },
        { ask: 1, v: p.L / 2 - b, msg: 'Zuerst den Bogen von L abziehen, dann alles durch 2 teilen.' },
      ];
    },
    tipps: () => ['Halbkreis: α : 360° = 1/2.', 'L = x + Bogen + x. Stelle nach x um.'],
    loesung: (p) => {
      const b = bogen(p.r, p.s, 180);
      return [
        `Formel ohne Zahlen: ${eq('d_m = 2 · r + s')}, ${eq('Bogen = π · d_m · α : 360°')}, ${eq('x = (L − Bogen) : 2')}`,
        `a) ${eq(`Bogen = π · ${2 * p.r + p.s} mm · 180° : 360° = ${l(`${fmt(b, 1)} mm`)}`)}`,
        `b) ${eq(`x = (${p.L} − ${fmt(b, 1)}) : 2 = ${l(`${fmt((p.L - b) / 2, 1)} mm`)}`)}`,
      ];
    },
  }),

  task({
    id: 'b26', karte: 'gross', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden, ' + FK + '112',
    title: 'Fehler finden: Bogen falsch gerechnet',
    gen: () => ({ l1: pick([50, 60]), l3: pick([40, 45]), r: pick([30, 35, 40]), s: pick([5, 6]), q: pick([0, 1, 2]), o: ord(3) }),
    draw: (p) => haken({ l1: p.l1, l3: p.l3, al: 90, r: p.r, s: p.s }),
    text: (p) => {
      const d = [2 * p.r, 2 * p.r + 2 * p.s, p.r + p.s / 2][p.q];
      const x = (Math.PI * d) / 4;
      return `Grosser Biegeradius, neutrale Faser in der Mitte. Nino rechnet: «Bogen = π · ${fmt(d)} mm · 90° : 360° = ${fmt(x, 1)} mm, also L = ${p.l1} + ${fmt(x, 1)} + ${p.l3} = ${fmt(p.l1 + x + p.l3, 1)} mm». a) Was hat er falsch eingesetzt? b) Wie gross ist L richtig?`;
    },
    asks: (p) => {
      const o: [string, string][] = [
        ['den Innendurchmesser statt d_m', 'Der Innendurchmesser wäre 2 · r. Vergleiche mit seiner Zahl.'],
        ['den Aussendurchmesser statt d_m', 'Der Aussendurchmesser wäre 2 · r + 2 · s. Vergleiche mit seiner Zahl.'],
        ['den mittleren Radius statt d_m', 'Der mittlere Radius wäre r + s : 2. Vergleiche mit seiner Zahl.'],
      ];
      return [W('a) Fehler', p.o[0], o[p.q][0], o.filter((_, i) => i !== p.q)), { k: 'b) L', unit: 'mm', v: p.l1 + bogen(p.r, p.s, 90) + p.l3, tol: 0.01 }];
    },
    tipps: (p) => [`Rechne d_m = 2 · r + s = ${2 * p.r + p.s} mm. Vergleiche mit seiner Zahl.`, 'Die Formel mit 360° braucht den Durchmesser der neutralen Faser.'],
    loesung: (p) => {
      const b = bogen(p.r, p.s, 90);
      return [
        `Formel ohne Zahlen: ${eq('d_m = 2 · r + s')}, ${eq('L = l_1 + π · d_m · α : 360° + l_3')}`,
        `a) Er nahm ${['den Innendurchmesser 2 · r', 'den Aussendurchmesser 2 · r + 2 · s', 'den mittleren Radius r + s : 2'][p.q]}. ${f('Richtig ist')} d_m = ${2 * p.r + p.s} mm.`,
        `b) ${eq(`L = ${p.l1} + ${fmt(b, 1)} + ${p.l3} = ${l(`${fmt(p.l1 + b + p.l3, 1)} mm`)}`)}`,
      ];
    },
  }),
]);
