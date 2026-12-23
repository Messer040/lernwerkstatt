// Karte «Gussgerecht»: ungünstige Form erkennen und die bessere Form zeichnen.
// Quelle: KRBK 2 (5. Aufl. 2021), Kap. 2.1.2, S. 17–20, Referenz K1073–K1076. Eigene Motive und Masse.
import type { ChoiceAsk, Task } from '../../../core/types';
import { bruch, K, L, sx, zug, type Frei, type Linie, type Punkt, type Strecke } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

const wahl = (k: string, a: number, opts: [string, string?][]): ChoiceAsk => ({ kind: 'choice', k, a, opts: opts.map((o) => o[0]), why: opts.map((o) => o[1]) });
/** Vorgegebener Bogen (breit) um (mx, my), Winkel in Grad, y nach unten */
const bogen = (mx: number, my: number, r: number, von: number, bis: number): Frei => ({
  a: 'b', p: Array.from({ length: 17 }, (_, i): Punkt => { const w = ((von + ((bis - von) * i) / 16) * Math.PI) / 180; return [mx + r * Math.cos(w), my + r * Math.sin(w)]; }),
});
/** Gefüllte Pfeilspitze, 3,5 lang. (x, y) = Spitze, (dx, dy) = Richtung */
const spitze = (x: number, y: number, dx: number, dy: number): Frei => {
  const p = (l: number, q: number): Punkt => [x - dx * l - dy * q, y - dy * l + dx * q];
  return { a: 'w', p: [p(0, 0), p(3.5, 0.6), p(3.5, 0.3), p(0, 0), p(3.5, 0), p(3.5, -0.3), p(0, 0), p(3.5, -0.6), p(3.5, 0.6)] };
};
/** Zeichen der Teilungsebene: Raute auf der schmalen Volllinie (Normen-Auszug, Teilungsebene) */
const raute = (x: number, y: number): Strecke[] => zug('s', [x - 2.5, y], [x, y - 2.5], [x + 2.5, y], [x, y + 2.5], [x - 2.5, y]);
const BUCH = 'Swissmem KRBK 2, Kap. 2.1.2';

interface Wand { w: number; r: number; rb: number; h: number; tief: number }
interface Haube { b: number; h: number; w: number; rb: number; rl: number }
interface Stoss { w: number; tief: number; o: number; g: number; rk: number }
interface Schraeg { th: number; d: number; a: number; b: number; c: number; um: boolean }
interface Konsole { l: number; o: number; t: number; u: number }
interface Hebel { a: number; h: number; b: number; l: number }
/** Formschräge für kleine Aushebeflächen, Tabellenbuch S. 175 */
const schraege = (h: number) => (h <= 30 ? 1 : 2);

export const GUSS: Task[] = [
  // Referenz: K1073 (Rundungen), K1075 (Rippen tiefer als die bearbeitete Fläche)
  zeichenAufgabe<Wand>({
    id: 'zg1', karte: 'guss', stufe: 1, familie: 'bild',
    title: 'Gehäuse: Kanten runden und Rippe kürzen',
    varianten: [{ w: 8, r: 4, rb: 6, h: 44, tief: 10 }, { w: 10, r: 5, rb: 8, h: 48, tief: 12 }],
    text: ({ r, tief }) => `Ein Gehäuse aus Guss im Schnitt. Die Oberkante der Wand wird gefräst. Die Form ist ungünstig: Alle Ecken sind scharf, und die Rippe wird mitgefräst. Verbessere sie:<br>1. Kürze die Rippe. Sie endet neu ${tief} mm unter der gefrästen Fläche.<br>2. Runde die Innenecke und den Rippenfuss mit R${r}. Der Rippenkopf wird ganz rund.<br>3. Runde die Aussenecke so, dass die Wand auch in der Ecke gleich dick bleibt.<br>Die gefräste Kante der Wand bleibt scharf. Formschrägen weglassen.`,
    tipps: ({ w, rb }) => ['Radiere zuerst die zwei oberen Stücke der Rippe weg. Zeichne dann den neuen Kopf.', 'Runde Ecken: Werkzeug «Runden», Radius wählen, Ecke antippen.', `Ganz rund heisst: Radius = halbe Rippendicke, also ${rb} : 2.`, `Innen- und Aussenradius haben den gleichen Mittelpunkt. Dazwischen liegt die Wand mit ${w} mm.`],
    blatt({ w, r, rb, h, tief }) {
      const x0 = 42, x1 = x0 + rb, xe = 88, u = h - w;
      return {
        daten: [['Wand und Boden', `${w} dick`], ['Rippe', `${rb} dick, neu ${tief} unter der gefrästen Fläche`], ['Innenradien', `R${r}`], ['Rippenkopf', 'ganz rund'], ['Aussenecke', 'gleiche Wandstärke']],
        box: [-8, -16, 104, h + 23], snap: 1, radier: true, radien: [rb / 2, r, w, r + w].sort((a, b) => a - b),
        info: (x, y) => `von links ${mm(x)} · unter der gefrästen Fläche ${mm(y)}`,
        geg: [
          L('b', 0, 0, xe, 0), L('b', 0, 0, 0, h), L('b', 0, h, xe, h), L('b', w, 0, w, u), L('b', w, u, x0, u), L('b', x1, u, xe, u),
          L('b', x0, tief, x0, u), L('b', x1, tief, x1, u), L('b', x0, 0, x0, tief, { f: 0 }), L('b', x1, 0, x1, tief, { f: 0 }),
          bruch(xe, 0, u), bruch(xe, u, h, 1, 0.8),
          L('s', 22, 0, 19.1, -5), L('s', 19.1, -5, 24.9, -5), L('s', 22, 0, 28.4, -11),
        ],
        gh: [[25, h - w / 2, 1]], text: [[31, -4, 'gefräst']],
        sol: [
          { n: `Rippe ${tief} mm unter der gefrästen Fläche`, w: 'Die Rippe wird nicht mehr mitgefräst. Der Fräser braucht nur noch die Kante der Wand. Das spart Zeit.', s: [L('b', x0, tief, x1, tief)] },
          { n: `Rippenkopf ganz rund, R${mm(rb / 2)}`, w: `Radius = halbe Dicke = ${rb} : 2 = ${mm(rb / 2)} mm. Scharfe Kanten brechen in der Sandform leicht aus.`, e: [[x0, tief, rb / 2], [x1, tief, rb / 2]] },
          { n: `Rippenfuss R${r}`, w: 'Scharfe Übergänge wirken wie Kerben. Beim Abkühlen entstehen dort Spannungen und Risse.', e: [[x0, u, r], [x1, u, r]] },
          { n: `Innenecke R${r}`, w: 'Auch hier: Die Rundung verhindert Spannungen und Risse. Das Metall fliesst besser durch die Form.', e: [[w, u, r]] },
          { n: `Aussenecke R${r + w}`, w: `Aussenradius = Innenradius + Wandstärke = ${r} + ${w} = ${r + w} mm. So bleibt die Wand in der Ecke gleich dick.`, e: [[0, h, r + w]] },
        ],
        leer: [[25, 20], [70, 20]], leerT: 'Das ist der Hohlraum. Er wird nicht schraffiert.',
        beleg: { art: 'buch', text: `${BUCH}: scharfe Kanten runden (S. 17), Rippen tiefer als die bearbeitete Fläche (S. 19). Motiv und Masse sind eigene. Formschrägen weggelassen.` },
      };
    },
    fragen: () => [wahl('Was passiert, wenn du aussen nur den kleinen Innenradius nimmst?', 1, [
      ['Die Ecke wird dünner als die Wand', 'Dünner wird sie erst, wenn der Aussenradius grösser als Innenradius + Wandstärke ist.'],
      ['Die Ecke wird dicker als die Wand'],
      ['Die Ecke bleibt so dick wie die Wand', 'Gleich dick ist sie nur mit dem gleichen Mittelpunkt: Aussenradius = Innenradius + Wandstärke.'],
    ])],
    mehr: () => ['<b>Frage:</b> Mit kleinem Aussenradius bleibt in der Ecke zu viel Material. Diese Stelle erstarrt zuletzt. Dort kann ein Lunker entstehen.'],
  }),

  // Referenz: K1074 (Formschrägen), Tabellenbuch S. 175, Normen-Auszug «Teilungsebene»
  zeichenAufgabe<Haube>({
    id: 'zg2', karte: 'guss', stufe: 2, familie: 'fehler',
    title: 'Haube mit Formschrägen versehen',
    varianten: [{ b: 40, h: 40, w: 8, rb: 4, rl: 22 }, { b: 42, h: 50, w: 8, rb: 6, rl: 34 }, { b: 38, h: 46, w: 6, rb: 4, rl: 26 }],
    text: () => 'Diese Haube aus Guss lässt sich nicht aus der Form nehmen: Alle Wände sind senkrecht. Die Form wird an der Unterkante geteilt (M). Zeichne alle senkrechten Flächen neu mit Formschräge.<br>Oben bleiben alle Masse gleich. Unten verschiebt sich jede Fläche um das Mass T. Überlege bei jeder Fläche: nach links oder nach rechts? Die Unterkante hinten bleibt. Rundungen weglassen.',
    tipps: ({ h, w, rl }) => ['Schalte «Spiegeln» ein und radiere zuerst alle senkrechten Kanten.', 'Die obere Formhälfte geht nach oben weg. Der Sand im Hohlraum geht nach unten weg. Er muss unten breiter sein.', `Höhen der Flächen: aussen ${h}, innen ${h - w}, Rippe ${rl} mm. Lies T für jede Höhe einzeln ab.`, 'Auch die Unterkanten ändern sich: aussen etwas länger, an der Rippe kürzer.'],
    blatt({ b, h, w, rb, rl }) {
      const i = b - w, y = w + rl, ta = schraege(h), ti = schraege(h - w), tr = schraege(rl);
      return {
        daten: [['T bei Höhe bis 30', '1 mm'], ['T bei Höhe über 30 bis 80', '2 mm'], ['Höhe aussen', `${h}`], ['Höhe innen', `${h - w}`], ['Höhe Rippe', `${rl}`]],
        box: [-58, -7, 116, h + 15], snap: 1, sym: 'x', radier: true,
        info: (x, v) => `von Mitte ${mm(Math.abs(x))} · von oben ${mm(v)}`,
        geg: [
          L('b', -b, 0, b, 0), L('b', -b, h, b, h), ...sx(L('b', rb, w, i, w)),
          ...sx(L('b', b, 0, b, h, { f: 0 })), ...sx(L('b', i, w, i, h, { f: 1 })), ...sx(L('b', rb, w, rb, y, { f: 2 })), L('b', -rb, y, rb, y, { f: 3 }),
          ...sx(L('s', b + 4, h, 56, h)), ...raute(b + 8, h), ...raute(-b - 8, h),
        ],
        gh: [[0, w / 2, 1]], text: [[b + 8, h - 4, 'M', 'middle'], [-b - 8, h - 4, 'M', 'middle']],
        sol: [
          { n: `Aussenflächen schräg, unten ${ta} mm weiter aussen`, w: `Höhe ${h} mm, also T = ${ta} mm. Die obere Formhälfte wird nach oben abgehoben. Das Teil muss nach oben schmaler werden.`, s: [...sx(L('b', b, 0, b + ta, h)), ...sx(L('b', b, h, b + ta, h))] },
          { n: `Innenflächen schräg, unten ${ti} mm weiter aussen`, w: `Höhe ${h - w} mm, also T = ${ti} mm. Der Hohlraum öffnet sich nach unten. So bleibt der Sand beim Trennen ganz. Die Wand bleibt fast gleich dick.`, s: sx(L('b', i, w, i + ti, h)) },
          { n: `Rippe wird nach unten dünner, ${tr} mm pro Seite`, w: `Höhe ${rl} mm, also T = ${tr} mm. Die Rippe steckt im Sand des Hohlraums. Sie muss zur Spitze hin dünner werden.`, s: sx(L('b', rb, w, rb - tr, y)) },
          { n: `Rippenende noch ${2 * (rb - tr)} mm breit`, w: `Oben ${2 * rb} mm, minus zweimal ${tr} mm.`, s: [L('b', -(rb - tr), y, rb - tr, y)] },
        ],
        leer: [[(rb + i) / 2, h - 5], [-(rb + i) / 2, h - 5]], leerT: 'Das ist der Hohlraum. Er wird nicht schraffiert.',
        beleg: { art: 'buch', text: `${BUCH}, S. 18: Formschrägen vorsehen. T nach Tabellenbuch S. 175 (kleine Aushebeflächen, für alle drei Formverfahren gleich). Motiv und Masse sind eigene.` },
      };
    },
    fragen: () => [wahl('Was passiert, wenn die Rippe unten dicker ist als oben?', 2, [
      ['Die Rippe erstarrt zu schnell und wird spröde', 'Die Abkühlung ist hier nicht das Hauptproblem. Denk an das Trennen der Form.'],
      ['Das Metall fliesst nicht mehr bis zur Spitze', 'Eine dickere Spitze füllt sich eher besser. Denk an das Trennen der Form.'],
      ['Die Rippe reisst den Sand mit, die Form bricht'],
      ['Die Haube verzieht sich beim Spannen im Schraubstock', 'Das hat mit der Schräge nichts zu tun. Denk an das Trennen der Form.'],
    ])],
    mehr: () => ['<b>Frage:</b> Eine unten dickere Rippe ist ein Hinterschnitt. Das Modell reisst beim Herausziehen den Sand mit. Es bräuchte einen Kern, und Kerne sind teuer.'],
  }),

  // Referenz: K1074 (T-Stoss mit Kehle), K1076 (Kreismethode nach Heuvers)
  zeichenAufgabe<Stoss>({
    id: 'zg3', karte: 'guss', stufe: 2, familie: 'kette',
    title: 'T-Stoss mit der Kreismethode prüfen und verbessern',
    varianten: [{ w: 12, tief: 4, o: 8, g: 4, rk: 4 }, { w: 16, tief: 5, o: 11, g: 6, rk: 5 }],
    text: ({ w, tief, o, g, rk }) => `Links ist ein T-Stoss aus Guss im Schnitt. Wand und Steg sind gleich dick.<br>1. Zeichne links zwei Prüfkreise als schmale Volllinien. Kreis 1 liegt in der Wand, 24 mm über der Mittellinie. Er berührt beide Wandseiten. Kreis 2 liegt auf der Mittellinie. Er ist der grösste Kreis, der im Knoten Platz hat.<br>2. Rechts fehlt hinten ein Stück der Wand. Zeichne dort eine Kehle: ${tief} mm tief, aussen ${2 * o} mm hoch, am Grund ${2 * g} mm hoch, oben und unten gleich. Runde ihre vier Ecken mit R${rk}.`,
    tipps: ({ w }) => ['Schalte beim Kreis auf «schmal».', `Kreis 1: Der Durchmesser ist die Wandstärke ${w} mm.`, 'Kreis 2: Er berührt drei Stellen: die Rückseite der Wand und beide Rundungen. Verschiebe die Mitte auf der Mittellinie, bis alles passt.', 'Kehle: zuerst eckig zeichnen (schräg, senkrecht, schräg), dann runden.'],
    blatt({ w, tief, o, g, rk }) {
      const R = w / 2, r = (3 * w) / 4, xe = 40, H = 34, v = 60, m = w / 2 + R;
      const stoss = (d: number, hinten: Linie[]): Linie[] => [
        ...hinten, L('b', d + w, -H, d + w, -m), L('b', d + w, m, d + w, H), L('b', d + w + R, -w / 2, d + xe, -w / 2), L('b', d + w + R, w / 2, d + xe, w / 2),
        bogen(d + w + R, -m, R, 90, 180), bogen(d + w + R, m, R, 180, 270), bruch(-H, d, d + w, 2, 0.8, true), bruch(H, d, d + w, 2, 0.8, true), bruch(d + xe, -w / 2, w / 2, 2, 0.8),
        L('m', d - 4, 0, d + xe + 4, 0),
      ];
      // grösster Kreis im verbesserten Knoten: berührt den Grund der Kehle und beide Rundungen
      const a = w + R, c = (a * a + m * m - (R - tief) ** 2) / (2 * (a + R - tief)), neu = Math.round(2 * (c - tief));
      return {
        daten: [['Wand und Steg', `${w} dick`], ['Rundungen am Steg', `R${R}`], ['Kehle', `${tief} tief, aussen ${2 * o}, am Grund ${2 * g} hoch`], ['Ecken der Kehle', `R${rk}`]],
        box: [-8, -46, 116, 86], snap: 1, radien: [rk - 2, rk, rk + 2],
        info: (x, y) => `ab Rückseite ${mm(x > 48 ? x - v : x)} · von Mittellinie ${mm(Math.abs(y))}`,
        geg: [...stoss(0, [L('b', 0, -H, 0, H)]), ...stoss(v, [L('b', v, -H, v, -o), L('b', v, o, v, H)])],
        gh: [[w + R + 6, -w / 2 + 2, 1], [v + w + R + 6, -w / 2 + 2, 1]],
        text: [[0, -39, 'bisher'], [v, -39, 'besser']],
        sol: [
          { n: `Kreis 1 in der Wand, ⌀${w}`, w: `Er berührt beide Seiten. Sein Durchmesser zeigt die Wandstärke: ${w} mm.`, s: [K(w / 2, -24, w / 2, { a: 's' })] },
          { n: `Kreis 2 im Knoten, ⌀${mm(2 * r)}`, w: `Mitte ${mm(r)} mm ab Rückseite. Er ist deutlich grösser als ⌀${w}. Hier sammelt sich Material. Es erstarrt zuletzt: Gefahr von Lunkern.`, s: [K(r, 0, r, { a: 's' })] },
          { n: `Kehle ${tief} mm tief`, w: `Sie nimmt genau dort Material weg, wo zu viel ist. Der grösste Kreis im Knoten ist jetzt nur noch etwa ⌀${neu} statt ⌀${mm(2 * r)}.`, s: zug('b', [v, -o], [v + tief, -g], [v + tief, g], [v, o]) },
          { n: `Kehle gerundet, R${rk}`, w: 'Auch die Kehle hat keine scharfen Kanten. Sonst entstehen neue Kerben.', e: [[v, -o, rk], [v + tief, -g, rk], [v + tief, g, rk], [v, o, rk]] },
        ],
        beleg: { art: 'buch', text: `${BUCH}: gleiche Wandstärken am T-Stoss (S. 18), Kreismethode nach Heuvers (S. 20). Die Masse der Kehle sind eigene. Kreis 2 ist gerechnet.` },
      };
    },
    fragen: ({ w }) => [{ k: `Wievielmal so gross ist die Fläche von Kreis 2 wie die von Kreis 1 (⌀${w})?`, unit: '-', v: 2.25, d: 2 }, wahl('Wo setzt der Giesser bei einem guten Gussteil den Speiser an?', 0, [
      ['dort, wo die Prüfkreise am grössten sind'],
      ['dort, wo die Prüfkreise am kleinsten sind', 'Die dünne Stelle erstarrt zuerst. Dort kann nichts mehr nachfliessen.'],
      ['dort, wo alle Prüfkreise gleich gross sind', 'Der Speiser gehört an die Stelle, die zuletzt erstarrt. Das ist die dickste.'],
    ])],
    mehr: ({ w }) => [`<b>Fläche:</b> (${mm(1.5 * w)} : ${w})² = 1,5² = 2,25. Der Durchmesser zählt im Quadrat.`, '<b>Speiser:</b> Die Kreise werden zum Speiser hin immer grösser. So fliesst bis zuletzt flüssiges Metall nach.'],
  }),

  // Referenz: K1075 (Bohrung in schräger Wand)
  zeichenAufgabe<Schraeg>({
    id: 'zg4', karte: 'guss', stufe: 3, familie: 'fehler',
    title: 'Bohrung in einer schrägen Gusswand',
    varianten: [{ th: 12, d: 10, a: 8, b: 10, c: 22, um: false }, { th: 14, d: 12, a: 10, b: 12, c: 26, um: true }],
    text({ a, b, c, um }) {
      const [li, re, o, u] = um ? ['rechts', 'links', 'unter', 'über'] : ['links', 'rechts', 'über', 'unter'];
      return `Eine Gusswand steht schräg. Die Bohrung ist waagrecht. So ist die Form ungünstig. Gib dem Bohrer auf beiden Seiten eine ebene, senkrechte Fläche:<br>1. ${li === 'links' ? 'Links' : 'Rechts'} steht ein Auge vor. Seine Fläche beginnt auf der Wandkante, ${a} mm ${u} der Achse, und endet ${c} mm ${o} der Achse. Von dort geht es waagrecht zur Wand zurück.<br>2. ${re === 'rechts' ? 'Rechts' : 'Links'} ist eine Tasche in der Wand. Ihre Fläche beginnt auf der Wandkante, ${a} mm ${u} der Achse, und endet ${b} mm ${o} der Achse. Von dort geht es waagrecht nach aussen.<br>3. Passe die Bohrung an. Runde die zwei Ecken des Auges am waagrechten Stück und die Ecke in der Tasche mit R3.<br>Die schräge Kante bei der Tasche bleibt. Man sieht sie hinter der Tasche.`;
    },
    tipps: ({ a, um }) => [`Radiere die schräge Kante ${um ? 'rechts' : 'links'} im Bereich der Bohrung und die zwei Bohrungskanten.`, `Suche auf beiden schrägen Kanten den Punkt ${a} mm ${um ? 'über' : 'unter'} der Achse. Dort beginnen die zwei senkrechten Flächen.`, 'Die Bohrung geht neu von der einen senkrechten Fläche zur anderen.', 'Zum Schluss die drei Ecken runden.'],
    blatt({ th, d, a, b, c, um }) {
      const r = d / 2, x = (y: number) => -y / 2, Yo = -42, Yu = 32;
      const q = (p: Punkt): Punkt => (um ? [th - p[0], -p[1]] : p);
      const S = (art: 'b' | 'm', p: Punkt, n: Punkt, f?: number) => L(art, ...q(p), ...q(n), f === undefined ? {} : { f });
      const br = (y: number): Frei => { const l = bruch(y, x(y), x(y) + th, 2, 0.8, true); return { ...l, p: l.p.map(q) }; };
      const seite = (y: number) => (y === 0 ? '' : y < 0 ? ' über der Achse' : ' unter der Achse');
      const [o, u] = um ? ['unter', 'über'] : ['über', 'unter'];
      return {
        daten: [['Wand', `waagrecht ${th} breit`], ['Bohrung', `⌀${d}`], ['Auge', `von ${a} ${u} bis ${c} ${o} der Achse`], ['Tasche', `von ${a} ${u} bis ${b} ${o} der Achse`], ['Ecken', 'R3']],
        box: um ? [-32, -37, 92, 84] : [-34, -47, 92, 84], snap: 1, radier: true, radien: [2, 3, 5],
        info: (px, y) => `waagrecht ${mm(px)} · ${mm(Math.abs(y))}${seite(y) || ' von der Achse'}`,
        geg: [
          S('b', [x(Yo), Yo], [x(-c), -c]), S('b', [x(-c), -c], [x(a), a], 0), S('b', [x(a), a], [x(Yu), Yu]), S('b', [x(Yo) + th, Yo], [x(Yu) + th, Yu]),
          S('b', [x(-r), -r], [x(-r) + th, -r], 2), S('b', [x(r), r], [x(r) + th, r], 2), S('m', [x(a) - 8, 0], [x(-b) + th + 6, 0]), br(Yo), br(Yu),
        ],
        gh: [[...q([x(-32) + th / 2, -32]), 1], [...q([x(20) + th / 2, 20]), 1]],
        sol: [
          { n: 'Auge mit ebener Fläche', w: 'Der Bohrer trifft senkrecht auf. Er rutscht nicht ab und verläuft nicht.', s: [S('b', [x(a), a], [x(a), -c]), S('b', [x(a), -c], [x(-c), -c])] },
          { n: 'Tasche mit ebener Fläche', w: `Auch am Austritt ist die Fläche senkrecht zur Achse. Der Bohrer schneidet bis zum Schluss gleichmässig. Die Wand bleibt waagrecht gemessen ${th} mm dick.`, s: [S('b', [x(a) + th, a], [x(a) + th, -b]), S('b', [x(a) + th, -b], [x(-b) + th, -b])] },
          { n: `Bohrung ⌀${d} zwischen den ebenen Flächen`, w: `Die Bohrung beginnt und endet jetzt an den senkrechten Flächen. Sie ist ${th} mm lang.`, s: [S('b', [x(a), -r], [x(a) + th, -r]), S('b', [x(a), r], [x(a) + th, r])] },
          { n: 'Drei Ecken mit R3 gerundet', w: 'Gusskanten sind gerundet. Das gibt weniger Spannungen, und der Sand bricht nicht aus.', e: ([[x(a), -c], [x(-c), -c], [x(a) + th, -b]] as Punkt[]).map((p) => [...q(p), 3] as [number, number, number]) },
        ],
        leer: [q([x(a) + 3, 1]), q([x(a) + th + 3, 1]), q([x(a) + th + 3, -b + 2.5])], leerT: 'Bohrung und Tasche sind Hohlräume. Sie werden nicht schraffiert.',
        beleg: { art: 'buch', text: `${BUCH}, S. 19: Bearbeitung berücksichtigen, Bohrung in schräger Wand. Die Lösung hat dort wie hier ein Auge und eine Tasche. Masse sind eigene.` },
      };
    },
    fragen: () => [wahl('Was passiert beim Bohren in die schräge Wand ohne Auge?', 1, [
      ['Der Bohrer glüht aus, weil er zu viel Kühlmittel bekommt', 'Kühlmittel kühlt. Denk daran, welche Schneide zuerst greift.'],
      ['Der Bohrer verläuft, weil er nur auf einer Seite schneidet'],
      ['Der Bohrer klemmt, weil die Bohrung am Ende enger wird', 'Die Bohrung hat überall den gleichen Durchmesser. Denk daran, welche Schneide zuerst greift.'],
    ])],
    mehr: () => ['<b>Frage:</b> An der Schräge greift zuerst nur eine Schneide. Der Bohrer wird zur Seite gedrückt. Er verläuft oder bricht.'],
  }),

  // Referenz: K1075 (Rippen auf Druck beanspruchen)
  zeichenAufgabe<Konsole>({
    id: 'zg5', karte: 'guss', stufe: 3, familie: 'umgekehrt',
    title: 'Konsole: Rippe auf Druck statt auf Zug',
    varianten: [{ l: 48, o: 4, t: 10, u: 44 }, { l: 40, o: 6, t: 8, u: 42 }],
    text: ({ t, u, o }) => `Eine Konsole aus Grauguss trägt rechts die Kraft F. Oben im Blatt ist die bisherige Form: Der breite Gurt liegt unten, die Rippe steht oben. Die Rippe wird auf Zug beansprucht. Zeichne unten die bessere Form.<br>1. Ansicht: Der Umriss bleibt gleich. Die Oberkante läuft also schräg von ${o} mm unter der Plattenoberkante bis zum Auge wie bisher, die Unterkante liegt waagrecht bei ${u} mm. Der Gurt liegt neu oben und folgt der Schräge. Er ist senkrecht gemessen ${t} mm dick.<br>2. Schnitt A–A: Zeichne den neuen Querschnitt um die Mittellinie, auf gleicher Höhe wie in der Ansicht. Schraffiere ihn.<br>Rundungen weglassen.`,
    tipps: ({ l, o, t }) => ['Schneide in Gedanken bei A–A: Welche Höhen haben Oberkante, Gurtunterkante und Unterkante?', `Die Schnittlinie liegt in der Mitte zwischen Platte und Auge. Dort ist die Oberkante ${o} + ${l / 4} = ${o + l / 4} mm unter der Plattenoberkante.`, 'Ziehe diese drei Höhen waagrecht nach rechts zum Querschnitt.', `Der Querschnitt ist ein T: oben 28 mm breit, die Rippe darunter ${t} mm.`],
    blatt({ l, o, t, u }) {
      const p = 12, e = p + l, n = p + l / 2, a = o + l / 4, z = o + l / 2, X = e + 36, V = 68, k = t / 2;
      const fest = (v: number): Linie[] => [
        ...zug('b', [0, v], [p, v], [p, v + 48], [0, v + 48], [0, v]), ...zug('b', [e, v + z - 4], [e + 16, v + z - 4], [e + 16, v + 52], [e, v + 52], [e, v + z - 4]),
        L('s', e + 8, v + z - 22, e + 8, v + z - 4), spitze(e + 8, v + z - 4, 0, 1),
        L('m', n, v + a - 5, n, v + u + 5), L('b', n, v + a - 9, n, v + a - 5), L('b', n, v + u + 5, n, v + u + 9),
        L('s', n - 9, v + a - 7, n, v + a - 7), L('s', n - 9, v + u + 7, n, v + u + 7), spitze(n, v + a - 7, 1, 0), spitze(n, v + u + 7, 1, 0),
        L('m', X, v + a - 4, X, v + u + 4),
      ];
      const texte = (v: number): [number, number, string, 'middle'?][] => [[e + 10, v + z - 16, 'F'], [n + 2, v + a - 6, 'A'], [n + 2, v + u + 10, 'A'], [X, v + a - 7, 'A–A', 'middle']];
      return {
        daten: [['Gurt', `28 breit, ${t} dick (senkrecht gemessen)`], ['Rippe', `${t} dick`], ['Oberkante links', `${o} unter Plattenoberkante`], ['Oberkante rechts', `${z} unter Plattenoberkante`], ['Unterkante', `${u} unter Plattenoberkante`]],
        box: [-5, -6, X + 23, V + 66], snap: 1,
        info: (x, y) => `${x > X - 16 ? `von Mittellinie ${mm(Math.abs(x - X))}` : `von links ${mm(x)}`} · von oben ${mm(y > V - 8 ? y - V : y)}`,
        geg: [
          ...fest(0), ...fest(V), L('b', p, o, e, z), L('b', p, u - t, e, u - t), L('b', p, u, e, u),
          ...zug('b', [X - k, a], [X + k, a], [X + k, u - t], [X + 14, u - t], [X + 14, u], [X - 14, u], [X - 14, u - t], [X - k, u - t], [X - k, a]),
        ],
        gh: [[X + 1, a + 3, 1]], text: [...texte(0), ...texte(V), [-3, 55, 'bisher'], [-3, V + 55, 'besser']],
        sol: [
          { n: 'Gurt oben in der Ansicht', w: 'F biegt die Konsole nach unten. Oben wird das Material gezogen. Dorthin gehört der breite Gurt mit viel Querschnitt.', s: [L('b', p, V + o, e, V + z), L('b', p, V + o + t, e, V + z + t)] },
          { n: 'Rippe unten in der Ansicht', w: 'Unten wird das Material gedrückt. Druck hält Grauguss viel besser aus als Zug. Darum steht die Rippe jetzt hier.', s: [L('b', p, V + u, e, V + u)] },
          { n: 'Gurt im Schnitt A–A', w: `Er liegt oben, von ${a} bis ${a + t} mm unter der Plattenoberkante. Die Höhen kommen aus der Ansicht.`, s: [...zug('b', [X - k, V + a + t], [X - 14, V + a + t], [X - 14, V + a], [X + 14, V + a], [X + 14, V + a + t], [X + k, V + a + t])] },
          { n: 'Rippe im Schnitt A–A', w: `Sie reicht bis zur Unterkante bei ${u} mm. Zwischen Gurt und Rippe ist keine Linie: Es ist ein Gussstück.`, s: zug('b', [X - k, V + a + t], [X - k, V + u], [X + k, V + u], [X + k, V + a + t]) },
          { n: 'Querschnitt schraffiert', w: 'Der Schnitt A–A geht quer durch die Rippe. Darum wird sie hier schraffiert. Nur im Längsschnitt bleibt eine Rippe ohne Schraffur.', h: [[X + 1, V + a + 3]], hg: 'A' },
        ],
        leer: [[p + 6, V + u - 3], [6, V + 24], [e + 5, V + 48]], leerT: 'Das ist die Ansicht. Dort ist nichts geschnitten.',
        beleg: { art: 'buch', text: `${BUCH}, S. 19: Rippen auf Druck beanspruchen, speziell bei Gusseisen mit Lamellengrafit. Masse sind eigene. Rundungen weggelassen.` },
      };
    },
    fragen: () => [wahl('Die Kraft F käme neu von unten. Wohin gehört dann der Gurt?', 2, [
      ['nach oben, weil dort dann der Druck ist', 'Oben ist dann wirklich Druck. Aber der Gurt gehört auf die Zugseite.'],
      ['nach oben, weil dort dann der Zug ist', 'Bei F von unten wird die Unterseite gezogen, nicht die Oberseite.'],
      ['nach unten, weil dort dann der Zug ist'],
      ['nach unten, weil dort dann der Druck ist', 'Bei F von unten wird die Unterseite gezogen, nicht gedrückt.'],
    ])],
    mehr: () => ['<b>Frage:</b> F von unten biegt die Konsole nach oben. Dann ist unten Zug. Regel: Gurt auf die Zugseite, Rippe auf die Druckseite.'],
  }),

  // Referenz: K1073 (möglichst ebene Formtrennung), Normen-Auszug «Teilungsebene»
  zeichenAufgabe<Hebel>({
    id: 'zg6', karte: 'guss', stufe: 3, familie: 'umgekehrt',
    title: 'Hebel mit ebener Teilungsebene',
    varianten: [{ a: 8, h: 24, b: 28, l: 100 }, { a: 10, h: 26, b: 24, l: 96 }],
    text: ({ a, b }) => `Oben ist ein gegossener Hebel. Seine Teilungsebene M hat einen Knick. Das macht Modell und Form teuer. Zeichne unten die bessere Form. Die beiden Stirnflächen (schon gezeichnet) bleiben, wo sie sind.<br>1. Der Arm läuft ganz gerade durch und bleibt ${a} mm dick. Er geht über die ganze Länge. Oben ist er bündig mit dem linken Auge, unten bündig mit dem rechten.<br>2. Die Teilungsebene liegt in der Mitte des Arms. Zeichne sie als schmale Volllinie, auf jeder Seite 5 mm über das Teil hinaus.<br>3. Zeichne die schrägen Seiten der Augen. Am Arm sind die Augen ${b} mm breit, an der Stirnfläche ${b - 2} mm.<br>Arm und Augen sind gleich tief, darum gibt es dazwischen keine Kante. Bohrungen und Rundungen weglassen.`,
    tipps: ({ h, a }) => ['Suche die Höhe, auf der sich beide Augen überdecken. Dort liegt der Arm.', `Linkes Auge: Seine Oberseite liegt ${h} mm über der unteren Stirnfläche. Rechtes Auge: Seine Unterseite liegt ${h} mm unter der oberen Stirnfläche.`, `Die Teilungsebene liegt ${a / 2} mm unter der Oberkante des Arms.`, 'Das linke Auge geht nur nach unten, das rechte nur nach oben. An der Teilungsebene sind sie am breitesten.'],
    blatt({ a, h, b, l }) {
      const o = h - a, U = 2 * h - a, V = U + 16, m = (h - a / 2), M1 = o + h / 2, M2 = h / 2, k1 = b + 8, k2 = l - b - 8, c = l - b;
      return {
        daten: [['Arm', `${a} dick, gerade durch`], ['Augen', `${h} hoch`], ['Breite der Augen', `${b} am Arm, ${b - 2} an der Stirnfläche`], ['Länge', `${l}`], ['Teilungsebene', 'schmal, Mitte Arm']],
        box: [-11, -8, l + 22, V + U + 15], snap: 1,
        info: (x, y) => `von links ${mm(x)} · unter der oberen Stirnfläche ${mm(y > V - 7 ? y - V : y)}`,
        geg: [
          // bisher: gekröpfter Arm, Teilungsebene mit Knick
          ...zug('b', [b, M1 - a / 2], [b - 1, o], [1, o], [0, M1], [1, U], [b - 1, U], [b, M1 + a / 2]), ...zug('b', [c, M2 - a / 2], [c + 1, 0], [l - 1, 0], [l, M2], [l - 1, h], [c + 1, h], [c, M2 + a / 2]),
          ...zug('b', [b, M1 - a / 2], [k1, M1 - a / 2], [k2, M2 - a / 2], [c, M2 - a / 2]), ...zug('b', [b, M1 + a / 2], [k1, M1 + a / 2], [k2, M2 + a / 2], [c, M2 + a / 2]),
          ...zug('s', [-10, M1], [k1, M1], [k2, M2], [l + 10, M2]), ...raute(-5, M1), ...raute(l + 5, M2),
          L('m', b / 2, o - 4, b / 2, U + 4), L('m', l - b / 2, -4, l - b / 2, h + 4),
          // besser: nur Stirnflächen und Mittellinien
          L('b', 1, V + U, b - 1, V + U), L('b', c + 1, V, l - 1, V), L('m', b / 2, V + o - 4, b / 2, V + U + 4), L('m', l - b / 2, V - 4, l - b / 2, V + h + 4),
        ],
        text: [[-5, M1 - 4, 'M', 'middle'], [l + 5, M2 - 4, 'M', 'middle'], [b + 10, 4, 'bisher'], [b + 10, V + 4, 'besser']],
        sol: [
          { n: 'Arm gerade durch', w: `Oberkante bei ${o} mm, Unterkante bei ${h} mm. Nur auf dieser Höhe trifft der gerade Arm beide Augen ganz.`, s: [L('b', 0, V + o, c, V + o), L('b', b, V + h, l, V + h)] },
          { n: 'Teilungsebene ohne Knick', w: `Sie liegt bei ${m} mm, in der Mitte des Arms. Die Trennfläche der Form ist eben. Modell und Form werden einfacher und billiger.`, s: [L('s', -5, V + m, l + 5, V + m)] },
          { n: 'Linkes Auge nach unten', w: 'Es liegt ganz in der unteren Formhälfte. Nach unten wird es schmaler. So lässt es sich ausheben.', s: [L('b', 0, V + o, 0, V + m), L('b', 0, V + m, 1, V + U), L('b', b, V + h, b - 1, V + U)] },
          { n: 'Rechtes Auge nach oben', w: 'Es liegt in der oberen Formhälfte. Nach oben wird es schmaler.', s: [L('b', l, V + h, l, V + m), L('b', l, V + m, l - 1, V), L('b', c, V + o, c + 1, V)] },
        ],
        leerT: 'Das ist eine Ansicht. Also keine Schraffur.',
        beleg: { art: 'buch', text: `${BUCH}, S. 17: möglichst ebene Formtrennung. Zeichen und Linie der Teilungsebene nach Normen-Auszug. Masse sind eigene. Rundungen und Bohrungen weggelassen.` },
      };
    },
    fragen: () => [wahl('Warum ist die gerade Teilungsebene besser?', 1, [
      ['Der Hebel braucht keine Formschrägen mehr', 'Formschrägen braucht es weiterhin. Du hast sie an den Augen gezeichnet.'],
      ['Die Form ist einfacher, der Grat leichter zu putzen'],
      ['Der Hebel wird leichter und braucht keinen Speiser', 'Das Gewicht bleibt fast gleich. Der Vorteil liegt bei Modell, Form und Grat.'],
    ])],
    mehr: () => ['<b>Frage:</b> Beide Formhälften haben eine ebene Fläche. Sie passen genau aufeinander. Der Grat läuft gerade um das Teil und ist schnell weggeputzt.'],
  }),
];
