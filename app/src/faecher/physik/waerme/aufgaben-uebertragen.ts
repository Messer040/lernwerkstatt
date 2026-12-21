// Aufgaben zu den Karten «Wärme übertragen» (Leitung, Konvektion, Strahlung, Wärmeschutz) und «Temperatur messen»
// (Flüssigkeitsthermometer, Bimetall, Thermoelement, Widerstandsthermometer). Punkt N10 aus docs/NIVEAU_CHECK.md.
// Formel Wärmeleitung: Tabellenbuch Metall S. 52. Stoffwerte λ, α, α_V, Erstarrungstemperaturen: Tabellenbuch S. 124–125.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Abschnitte 5.1 und 5.3. Eigene Werte und Motive.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, sauber, W } from '../../maschinen/hilfe';
import { WERKSTOFF } from '../../maschinen/pressverband/daten';
import * as B from './bilder';
import * as U from './bilder-uebertragen';

const TB = 'Tabellenbuch Metall, S. ', AP = 'nach Arbeitsbuch Physik ';
const u = (x: number, e: string, d?: number) => `${fmt(x, d).replace('-', '−')} ${e}`;
const C = (x: number, d?: number) => u(x, '°C', d);
const LE = 'W/(m · K)';

/** Tabellenbuch S. 124–125: Wärmeleitfähigkeit λ bei 20 °C in W/(m · K) */
export const LAMBDA = { alu: 204, kupfer: 384, cuzn: 105, guss: 58, legiert: 14, kork: 0.05, luft: 0.026, wasser: 0.6 } as const;
const STOFFE = [
  { n: 'Aluminium', l: LAMBDA.alu }, { n: 'Kupfer', l: LAMBDA.kupfer }, { n: 'CuZn-Legierung', l: LAMBDA.cuzn }, { n: 'Gusseisen', l: LAMBDA.guss },
] as const;
/** Tabellenbuch S. 125, flüssige Stoffe: Volumenausdehnungskoeffizient Spiritus 95 % in 1/K */
const AV_SPIRITUS = 0.0011;
/** Annahme (eigene, vereinfacht linear): Thermoelement Eisen–Konstantan, etwa 0,05 mV pro K */
const K_TE = 0.05;
/** Wärmestrom bei Wärmeleitung, TB S. 52: Φ = λ · A · Δt : s (s in m) */
export const leitung = (la: number, A: number, dt: number, s: number) => (la * A * dt) / s;

const LISTE: Task[] = [
  // ---------- Wärme übertragen ----------
  task({
    id: 'wa29', karte: 'uebertragen', stufe: 1, familie: 'bild', title: 'Drei Wege der Wärme', src: 'Kreativ · Bild deuten (Lehrplan: Wärmeübertragung)',
    gen: () => ({ o: ord(3, 3, 3, 3) }),
    draw: () => U.wege({ nr: true }),
    text: () => 'Ein glühendes Schmiedestück liegt auf dem Amboss. Die Wärme verlässt es auf den Wegen 1, 2 und 3. Ordne jedem Weg die richtige Art zu.',
    asks: (p) => [
      W('a) Weg 1: Die Zange wird bis zum Griff warm.', p.o[0], 'Wärmeleitung', [['Konvektion', 'Die Zange ist fest. Die Teilchen geben die Wärme weiter, ohne sich zu bewegen.'], ['Wärmestrahlung', 'Die Wärme wandert im Metall von Teilchen zu Teilchen. Das ist Leitung.']]),
      W('b) Weg 2: Die warme Luft steigt auf.', p.o[1], 'Konvektion', [['Wärmeleitung', 'Hier bewegt sich die Luft selbst und nimmt die Wärme mit. Das ist Strömung.'], ['Wärmestrahlung', 'Strahlung braucht keine Luft. Hier steigt die warme Luft auf.']]),
      W('c) Weg 3: Das Schild wird warm, obwohl nichts es berührt.', p.o[2], 'Wärmestrahlung', [['Konvektion', 'Die warme Luft steigt nach oben, nicht zur Seite.'], ['Wärmeleitung', 'Leitung braucht einen Stoff, der beide Teile verbindet.']]),
      W('d) Welcher Weg geht auch durch den luftleeren Raum?', p.o[3], 'nur die Strahlung', [['nur die Konvektion', 'Konvektion braucht ein Gas oder eine Flüssigkeit, das strömt.'], ['nur die Leitung', 'Leitung braucht einen Stoff. Im Vakuum gibt es keinen.']]),
    ],
    tipps: () => ['Frag dich: Bewegt sich ein Stoff, oder wandert nur die Wärme?', 'Fester Stoff: Leitung. Luft oder Wasser strömt: Konvektion. Kein Stoff nötig: Strahlung.', 'So kommt die Wärme der Sonne zur Erde: durch den leeren Weltraum.'],
    loesung: () => [
      '<b>Wärmeleitung</b>: Die Wärme wandert in einem Stoff von Teilchen zu Teilchen. Der Stoff bleibt am Ort. Metalle leiten gut.',
      '<b>Konvektion</b> (Wärmeströmung): Luft oder Wasser wird warm, steigt auf und trägt die Wärme mit. Ein Lüfter macht sie stärker.',
      '<b>Wärmestrahlung</b>: Ein heisser Körper strahlt Wärme ab, auch ohne Stoff dazwischen. Glühende Teile strahlen sehr stark.',
      'a) Leitung, b) Konvektion, c) Strahlung, d) Strahlung.',
    ],
    loesungsbild: () => U.wege(),
  }),
  task({
    id: 'wa30', karte: 'uebertragen', stufe: 2, familie: 'rechnen', title: 'Wärme durch eine Gehäusewand', src: `${AP}113, Beispiel 1; Formel und λ: ${TB}52 und 124`,
    gen: buch({ w: 0, s: 3, A: 100, dt: 0.5 }, () => ({ w: pick([0, 1, 2, 3]), s: pick([2, 3, 4, 5]), A: pick([50, 80, 120, 150, 200]), dt: pick([0.4, 0.8, 1, 1.5, 2]) })),
    draw: (p) => B.wand({ th: 't_1', tn: 't_2', s: `s = ${u(p.s, 'mm')}`, phi: 'Φ = ?' }),
    text: (p) => `Die Wand eines Gehäuses aus <b>${STOFFE[p.w].n}</b> ist ${l(u(p.s, 'mm'))} dick. Die Fläche ist ${l(u(p.A, 'cm²'))}. Innen ist es um ${u(p.dt, 'K')} wärmer als aussen. a) Hol die Wärmeleitfähigkeit λ aus dem Tabellenbuch (Stoffwerte fester Stoffe). b) Welcher Wärmestrom fliesst durch die Wand? c) Wie viel Wärme ist das in einer Stunde?`,
    asks: (p) => {
      const la = STOFFE[p.w].l, f = leitung(la, p.A / 1e4, p.dt, p.s / 1000);
      return [{ k: 'a) λ', unit: LE, v: la }, { k: 'b) Φ', unit: 'W', v: f }, { k: 'c) Q in 1 h', unit: 'kJ', v: (f * 3600) / 1000 }];
    },
    fehler: (p) => {
      const la = STOFFE[p.w].l, f = leitung(la, p.A / 1e4, p.dt, p.s / 1000);
      return [
        { ask: 1, v: leitung(la, p.A / 1e4, p.dt, p.s), msg: `Die Dicke muss in m stehen: ${p.s} mm = ${fmt(p.s / 1000, 3)} m.` },
        { ask: 1, v: leitung(la, p.A / 100, p.dt, p.s / 1000), msg: '1 m² = 10 000 cm². Teile die cm² durch 10 000.' },
        { ask: 1, v: leitung(la, p.A, p.dt, p.s / 1000), msg: 'Die Fläche muss in m² stehen: durch 10 000.' },
        { ask: 2, v: f * 3600, msg: 'Das sind J. Für kJ durch 1000 teilen.' },
        { ask: 2, v: (f * 60) / 1000, msg: 'Eine Stunde hat 3600 s, nicht 60.' },
      ];
    },
    tipps: () => ['Tabellenbuch: Stoffwerte fester Stoffe, Spalte «Wärmeleitfähigkeit λ».', 'Φ = λ · A · Δt : s. Alles in m, m², K einsetzen.', 'Wärme = Wärmestrom · Zeit: Q = Φ · t, mit t in s. 1 W · s = 1 J.'],
    loesung: (p) => {
      const la = STOFFE[p.w].l, A = p.A / 1e4, s = p.s / 1000, f = leitung(la, A, p.dt, s);
      return [
        `a) Tabellenbuch: ${STOFFE[p.w].n} ${eq(`λ = <b>${la} ${LE}</b>`)}`,
        `Umrechnen: ${eq(`A = ${p.A} cm² = ${fmt(A, 4)} m²`)}, ${eq(`s = ${p.s} mm = ${fmt(s, 3)} m`)}`,
        `b) ${eq(`${v('Φ')} = λ · A · Δt : ${l('s')} = ${la} · ${fmt(A, 4)} · ${fmt(p.dt)} : ${fmt(s, 3)} = ${v(`<b>${u(f, 'W')}</b>`)}`)}`,
        `c) ${eq(`${v('Q')} = ${v('Φ')} · t = ${u(f, 'W')} · 3600 s = ${u(f * 3600, 'J', 0)} = ${v(`<b>${u((f * 3600) / 1000, 'kJ', 0)}</b>`)}`)}`,
        'Schon ein kleiner Temperaturunterschied gibt durch dünnes Metall viel Wärmestrom. Darum kühlt ein Gehäuse aus Aluminium gut.',
      ];
    },
  }),
  task({
    id: 'wa31', karte: 'uebertragen', stufe: 2, familie: 'umgekehrt', title: 'Welcher Stoff ist das?', src: `${AP}114/2; Werte: ${TB}124`,
    gen: () => {
      const w = pick([0, 1, 2, 3]), s = pick([5, 8, 10, 12]), A = pick([0.02, 0.03, 0.04, 0.05]), dt = pick([2, 3, 4, 5]);
      const f = Math.round(leitung(STOFFE[w].l, A, dt, s / 1000) / 10) * 10;
      return { w, s, A, dt, f, o: ord(4) };
    },
    draw: (p) => U.platte({ stoff: 'Stoff ?', s: `s = ${u(p.s, 'mm')}`, A: `A = ${u(p.A, 'm²')}`, t1: C(20 + p.dt), t2: C(20), phi: `Φ = ${u(p.f, 'W')}` }),
    text: (p) => `Eine Messung an einer Platte gibt: Wärmestrom ${v(u(p.f, 'W'))}, Dicke ${l(u(p.s, 'mm'))}, Fläche ${l(u(p.A, 'm²'))}, Temperaturen unten ${C(20 + p.dt)} und oben ${C(20)}. a) Rechne die Wärmeleitfähigkeit λ aus. b) Aus welchem Stoff ist die Platte? Vergleiche mit dem Tabellenbuch.`,
    asks: (p) => {
      const la = (p.f * (p.s / 1000)) / (p.A * p.dt), r = STOFFE[p.w], f = STOFFE.filter((x) => x.n !== r.n);
      return [
        { k: 'a) λ', unit: LE, v: la },
        W('b) Stoff', p.o[0], r.n, f.map((x) => [x.n, `${x.n} hat im Tabellenbuch λ = ${x.l} ${LE}. Das passt nicht zu deinem Wert.`] as [string, string])),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.f * p.s) / (p.A * p.dt), msg: 'Die Dicke muss in m stehen.' },
      { ask: 0, v: (p.f * p.A * p.dt) / (p.s / 1000), msg: 'Falsch umgestellt: λ = Φ · s : (A · Δt).' },
      { ask: 0, v: (p.f * (p.s / 1000)) / (p.A * (20 + p.dt)), msg: `Δt ist der Unterschied: ${20 + p.dt} − 20 = ${p.dt} K.` },
    ],
    tipps: () => ['Stelle Φ = λ · A · Δt : s nach λ um.', 'λ = Φ · s : (A · Δt), mit s in m.', 'Suche im Tabellenbuch den Stoff mit dem nächsten λ. Messwerte streuen etwas.'],
    loesung: (p) => {
      const la = (p.f * (p.s / 1000)) / (p.A * p.dt);
      return [
        `${eq(`${v('Φ')} = λ · A · Δt : ${l('s')}`)} umgestellt ${eq(`λ = ${v('Φ')} · ${l('s')} : (A · Δt)`)}`,
        `a) ${eq(`λ = ${p.f} W · ${fmt(p.s / 1000, 3)} m : (${fmt(p.A)} m² · ${p.dt} K) = <b>${u(la, LE, 1)}</b>`)}`,
        `b) Tabellenbuch: Kupfer 384, Aluminium 204, CuZn-Legierung 105, Gusseisen 58. Am nächsten liegt <b>${STOFFE[p.w].n}</b> (${STOFFE[p.w].l} ${LE}).`,
      ];
    },
  }),
  task({
    id: 'wa32', karte: 'uebertragen', stufe: 1, familie: 'bild', title: 'Welche Wachskugel fällt zuerst?', src: `Kreativ · Versuch deuten (Werte: ${TB}124–125)`,
    gen: () => ({ r: ord(3)[0], o: ord(3, 3) }),
    draw: (p) => U.staebe({ namen: p.r.map((i: number) => ['Kupfer', 'Aluminium', 'Stahl, legiert'][i]) }),
    text: () => 'Drei gleich dicke Stäbe stecken links in einem heissen Block. An jedem Stab klebt im gleichen Abstand eine Kugel aus Wachs. Wird es dort warm genug, schmilzt das Wachs, und die Kugel fällt.',
    asks: (p) => [
      W('a) Zuerst fällt die Kugel am Stab aus', p.o[0], 'Kupfer', [['Aluminium', 'Aluminium leitet gut, aber Kupfer leitet fast doppelt so gut (204 gegen 384).'], ['Stahl, legiert', 'Legierter Stahl leitet sehr schlecht. Seine Kugel hält am längsten.']]),
      W('b) Am längsten hält die Kugel am Stab aus', p.o[1], 'Stahl, legiert', [['Kupfer', 'Kupfer leitet am besten. Seine Kugel fällt zuerst.'], ['Aluminium', 'Aluminium leitet viel besser als legierter Stahl.']]),
      { k: 'c) Wievielmal besser leitet Kupfer als legierter Stahl? (λ aus dem TB)', unit: '-', v: LAMBDA.kupfer / LAMBDA.legiert },
    ],
    fehler: () => [{ ask: 2, v: LAMBDA.legiert / LAMBDA.kupfer, msg: 'Umgekehrt geteilt. Kupfer durch Stahl gibt eine Zahl grösser als 1.' }, { ask: 2, v: 384 / 50, msg: 'Gefragt ist legierter Stahl (λ = 14), nicht unlegierter.' }],
    tipps: () => ['Die Wärme muss durch den Stab bis zur Kugel wandern. Wer gut leitet, ist schneller.', 'Tabellenbuch: λ Kupfer 384, Aluminium 204, Stahl legiert 14 W/(m · K).', 'c) 384 : 14.'],
    loesung: () => [
      'Wärmeleitung: Je grösser λ, desto schneller kommt die Wärme zur Kugel.',
      `Tabellenbuch: Kupfer ${eq('λ = 384')}, Aluminium ${eq('λ = 204')}, Stahl legiert ${eq('λ = 14')} (in ${LE}).`,
      'a) <b>Kupfer</b> zuerst. b) <b>Stahl, legiert</b> zuletzt.',
      `c) ${eq(`384 : 14 = <b>${fmt(LAMBDA.kupfer / LAMBDA.legiert, 1)}</b>`)}. Darum sind Lötkolbenspitzen aus Kupfer und Pfannengriffe oft aus rostfreiem Stahl.`,
    ],
    loesungsbild: (p) => U.staebe({ namen: p.r.map((i: number) => ['Kupfer', 'Aluminium', 'Stahl, legiert'][i]), fallen: p.r.indexOf(0) }),
  }),
  task({
    id: 'wa33', karte: 'uebertragen', stufe: 2, familie: 'begruenden', title: 'Thermoskanne und Hitzeschild', src: 'Kreativ · Begründen (Wärmeschutz)',
    gen: () => ({ o: ord(3, 3, 3, 3) }),
    draw: () => U.thermoskanne(),
    text: () => 'Die Thermoskanne hat eine doppelte Wand. Zwischen den Wänden ist ein Vakuum (A). Die Wände sind innen verspiegelt (B). Oben sitzt ein Stopfen aus Kork (C). Begründe, welchen Weg der Wärme jedes Teil bremst.',
    asks: (p) => [
      W('a) Das Vakuum A bremst', p.o[0], 'Leitung und Konvektion', [['Leitung und Strahlung', 'Strahlung geht auch durch das Vakuum. Dagegen hilft der Spiegel.'], ['nur die Strahlung', 'Im Vakuum fehlt der Stoff. Ohne Stoff gibt es keine Leitung und keine Strömung.']]),
      W('b) Die Verspiegelung B', p.o[1], 'wirft die Strahlung zurück', [['bremst die Strömung', 'Strömung gibt es im Vakuum gar nicht. Der Spiegel wirkt auf die Strahlung.'], ['leitet die Wärme ab', 'Die Spiegelschicht ist sehr dünn. Sie soll die Wärme zurück zum Kaffee werfen.']]),
      W('c) Der Kork-Stopfen C', p.o[2], 'leitet die Wärme schlecht', [['wirft die Strahlung zurück', 'Kork ist nicht blank. Er dämmt, weil er sehr schlecht leitet: λ = 0,04 bis 0,06 (TB).'], ['leitet die Wärme gut', 'Kork hat im Tabellenbuch λ = 0,04 bis 0,06 W/(m · K). Das ist sehr wenig.']]),
      W('d) Ein Hitzeschild vor dem Härteofen ist am besten aus', p.o[3], 'blankem Blech', [['schwarzem Blech', 'Schwarze Flächen nehmen Strahlung gut auf und werden heiss. Blanke Flächen werfen sie zurück.'], ['dickem Kupfer', 'Kupfer leitet die Wärme sehr gut. Das Schild würde schnell heiss.']]),
    ],
    tipps: () => ['Leitung und Konvektion brauchen einen Stoff. Strahlung nicht.', 'Blanke Flächen werfen Strahlung zurück wie ein Spiegel das Licht.', 'Tabellenbuch: Kork und Schaumgummi λ = 0,04 bis 0,06, Luft 0,026 W/(m · K).'],
    loesung: () => [
      'a) Im Vakuum ist kein Stoff. Ohne Stoff gibt es <b>keine Leitung und keine Konvektion</b>.',
      'b) Die Strahlung geht durch das Vakuum. Die Spiegelschicht <b>wirft sie zurück</b> zum Kaffee.',
      'c) Kork <b>leitet sehr schlecht</b> (TB: λ = 0,04 … 0,06 W/(m · K)). Er schliesst auch die Luft ein, so gibt es oben keine Strömung.',
      'd) <b>Blankes Blech</b> wirft die Strahlung des Ofens zurück. Schwarz nimmt sie auf. Darum sind Kühlkörper oft schwarz: Sie sollen Wärme abstrahlen.',
      'Wärmeschutz heisst: alle drei Wege bremsen. Dämmstoffe schliessen viel ruhende Luft ein, denn Luft leitet schlecht.',
    ],
    loesungsbild: () => U.thermoskanne({ namen: true }),
  }),
  task({
    id: 'wa34', karte: 'uebertragen', stufe: 2, familie: 'fehler', title: 'Heizplatte: Finde den Fehler (ohne Bild)', src: `Kreativ · Fehler finden (Formel: ${TB}52, λ: ${TB}124)`,
    gen: () => ({ s: pick([8, 10, 12, 15]), A: pick([200, 300, 400, 500]), dt: pick([2, 3, 4]), w: pick([0, 1, 2]), o: ord(3) }),
    text: (p) => {
      const A = p.A / 1e4, s = p.s / 1000;
      const rechnung = [
        `${eq(`Φ = 58 · ${fmt(A, 2)} · ${p.dt} : ${p.s} = ${u(leitung(58, A, p.dt, p.s), 'W')}`)}`,
        `${eq(`Φ = 58 · ${p.A} · ${p.dt} : ${fmt(s, 3)} = ${u(leitung(58, p.A, p.dt, s), 'W')}`)}`,
        `${eq(`Φ = 58 · ${fmt(A, 2)} · ${p.dt} · ${fmt(s, 3)} = ${u(58 * A * p.dt * s, 'W', 3)}`)}`,
      ][p.w];
      return `Eine Heizplatte aus Gusseisen ist ${p.s} mm dick und hat ${p.A} cm² Fläche. Unten ist sie um ${p.dt} K wärmer als oben. Mach dir zuerst eine Skizze. Jemand rechnet den Wärmestrom so (λ = 58 ${LE} aus dem Tabellenbuch):<br>${rechnung}`;
    },
    asks: (p) => {
      const o = ['Dicke in mm eingesetzt', 'Fläche in cm² eingesetzt', 'mit der Dicke multipliziert'];
      const why = ['Die Dicke wurde in m eingesetzt.', 'Die Fläche wurde in m² eingesetzt.', 'Durch die Dicke wurde geteilt.'];
      const r = [p.w, ...[0, 1, 2].filter((i) => i !== p.w)];
      return [W('a) Was ist falsch?', p.o[0], o[r[0]], [[o[r[1]], why[r[1]]], [o[r[2]], why[r[2]]]]), { k: 'b) Richtiger Wärmestrom Φ', unit: 'W', v: leitung(58, p.A / 1e4, p.dt, p.s / 1000) }];
    },
    fehler: (p) => [
      { ask: 1, v: leitung(58, p.A / 1e4, p.dt, p.s), msg: 'Die Dicke muss in m stehen.' },
      { ask: 1, v: leitung(58, p.A, p.dt, p.s / 1000), msg: 'Die Fläche muss in m² stehen.' },
      { ask: 1, v: 58 * (p.A / 1e4) * p.dt * (p.s / 1000), msg: 'Die Dicke steht unter dem Bruchstrich.' },
    ],
    tipps: () => ['Skizze: Platte, Dicke s, Fläche A, warm unten, kalt oben, Pfeil Φ nach oben.', 'λ ist in W/(m · K). Darum müssen s in m und A in m² stehen.', 'Dicker heisst weniger Wärmestrom. Also steht s unter dem Bruchstrich.'],
    loesung: (p) => {
      const A = p.A / 1e4, s = p.s / 1000, f = leitung(58, A, p.dt, s);
      return [
        ['a) Die Dicke wurde in mm eingesetzt. Mit λ in W/(m · K) muss sie in m stehen.', 'a) Die Fläche wurde in cm² eingesetzt. Sie muss in m² stehen: durch 10 000.', 'a) Mit der Dicke multipliziert. Dicker heisst aber weniger Wärmestrom: s steht unter dem Bruchstrich.'][p.w],
        `${eq(`A = ${p.A} cm² = ${fmt(A, 2)} m²`)}, ${eq(`s = ${p.s} mm = ${fmt(s, 3)} m`)}`,
        `b) ${eq(`${v('Φ')} = λ · A · Δt : ${l('s')} = 58 · ${fmt(A, 2)} · ${p.dt} : ${fmt(s, 3)} = ${v(`<b>${u(f, 'W')}</b>`)}`)}`,
        'Kontrolle mit Gefühl: Eine Kochplatte hat etwa 1 bis 2 kW. Hunderte von Watt passen, 1 W oder Millionen Watt nicht.',
      ];
    },
  }),
  task({
    id: 'wa35', karte: 'uebertragen', stufe: 3, familie: 'kette', knobel: true, title: 'Heizplatte: Strom, Wärmestrom, Temperatur', src: `Kreativ · Kombi mit Elektro (Formel: ${TB}52, λ: ${TB}124)`,
    gen: () => ({ I: pick([4, 5, 6.5, 8]), s: pick([8, 10, 12]), A: pick([0.03, 0.04, 0.05]) }),
    draw: (p) => U.platte({ stoff: 'Gusseisen', s: `s = ${u(p.s, 'mm')}`, A: `A = ${u(p.A, 'm²')}`, t1: 't_1', t2: 't_2', phi: 'Φ', P: `230 V, ${u(p.I, 'A')}` }),
    text: (p) => `Die Heizwendel einer Heizplatte nimmt bei 230 V einen Strom von ${u(p.I, 'A')} auf. Die ganze Wärme fliesst nach oben durch die Platte aus Gusseisen (${l(`s = ${u(p.s, 'mm')}`)}, ${l(`A = ${u(p.A, 'm²')}`)}). λ steht im Tabellenbuch. a) Welche Leistung hat die Heizwendel? b) Um wie viel K ist die Platte unten wärmer als oben? c) Dieselbe Platte aus Aluminium: Wie gross ist Δt dann? d) Wie viel Wärme gibt die Platte in 10 min ab?`,
    asks: (p) => {
      const P = 230 * p.I, s = p.s / 1000;
      return [{ k: 'a) P', unit: 'W', v: P }, { k: 'b) Δt Gusseisen', unit: 'K', v: (P * s) / (LAMBDA.guss * p.A) }, { k: 'c) Δt Aluminium', unit: 'K', v: (P * s) / (LAMBDA.alu * p.A) }, { k: 'd) Q in 10 min', unit: 'kJ', v: (P * 600) / 1000 }];
    },
    fehler: (p) => {
      const P = 230 * p.I;
      return [
        { ask: 1, v: (P * p.s) / (LAMBDA.guss * p.A), msg: 'Die Dicke muss in m stehen.' },
        { ask: 1, v: (LAMBDA.guss * p.A) / (P * p.s / 1000), msg: 'Falsch umgestellt: Δt = Φ · s : (λ · A).' },
        { ask: 2, v: ((P * p.s) / 1000 / (LAMBDA.guss * p.A)) * (LAMBDA.alu / LAMBDA.guss), msg: 'Aluminium leitet besser. Δt muss kleiner werden, nicht grösser.' },
        { ask: 3, v: P * 600, msg: 'Das sind J. Für kJ durch 1000.' },
        { ask: 3, v: (P * 10) / 1000, msg: '10 min sind 600 s.' },
      ];
    },
    tipps: () => ['a) P = U · I. Im Dauerbetrieb ist der Wärmestrom gleich der Leistung: Φ = P.', 'b) Φ = λ · A · Δt : s nach Δt umstellen: Δt = Φ · s : (λ · A). Tabellenbuch: Gusseisen λ = 58, Aluminium 204.', 'd) Q = Φ · t mit t in s.'],
    loesung: (p) => {
      const P = 230 * p.I, s = p.s / 1000, a = (P * s) / (LAMBDA.guss * p.A), b = (P * s) / (LAMBDA.alu * p.A);
      return [
        `a) ${eq(`P = U · I = 230 V · ${u(p.I, 'A')} = <b>${u(P, 'W')}</b>`)}. Diese Leistung fliesst als Wärmestrom durch die Platte: ${eq(`${v('Φ')} = ${u(P, 'W')}`)}.`,
        `${eq(`${v('Φ')} = λ · A · Δt : ${l('s')}`)} umgestellt ${eq(`Δt = ${v('Φ')} · ${l('s')} : (λ · A)`)}`,
        `b) Gusseisen, TB λ = 58: ${eq(`Δt = ${fmt(P, 0)} · ${fmt(s, 3)} : (58 · ${fmt(p.A)}) = <b>${u(a, 'K', 1)}</b>`)}`,
        `c) Aluminium, TB λ = 204: ${eq(`Δt = ${fmt(P, 0)} · ${fmt(s, 3)} : (204 · ${fmt(p.A)}) = <b>${u(b, 'K', 1)}</b>`)}. Aluminium verteilt die Wärme besser.`,
        `d) ${eq(`${v('Q')} = ${v('Φ')} · t = ${u(P, 'W')} · 600 s = ${u(P * 600, 'J', 0)} = ${v(`<b>${u((P * 600) / 1000, 'kJ', 0)}</b>`)}`)}`,
      ];
    },
  }),

  // ---------- Temperatur messen ----------
  task({
    id: 'wa36', karte: 'messen', stufe: 1, familie: 'bild', title: 'Vier Temperatur-Messgeräte', src: 'Kreativ · Bild deuten (Fachkunde Metall S. 396 und 582)',
    gen: () => ({ x: pick([0, 1, 2, 3]), y: pick([0, 1, 2, 3]), o: ord(4, 4, 3) }),
    draw: () => U.messgeraete(),
    text: () => 'Das Bild zeigt vier Geräte A, B, C und D, die Temperaturen messen.',
    asks: (p) => {
      const N = ['Flüssigkeitsthermometer', 'Bimetallthermometer', 'Thermoelement', 'Widerstandsthermometer'];
      const Z = ['Eine Flüssigkeit dehnt sich aus', 'Zwei Metalle dehnen sich verschieden', 'Zwei Drähte erzeugen eine Spannung', 'Ein Draht ändert seinen Widerstand'];
      const L = 'ABCD';
      return [
        W(`a) Gerät ${L[p.x]} ist ein`, p.o[0], N[p.x], N.map((n, i) => [n, `Das ist Gerät ${L[i]}.`] as [string, string]).filter((_, i) => i !== p.x)),
        W(`b) Gerät ${L[p.y]} misst so:`, p.o[1], Z[p.y], Z.map((z, i) => [z, `So misst Gerät ${L[i]}.`] as [string, string]).filter((_, i) => i !== p.y)),
        W('c) Im Härteofen (850 °C) soll ein Messwert an die Steuerung gehen. Du nimmst', p.o[2], 'ein Thermoelement', [['ein Flüssigkeitsthermometer', 'Glas und Flüssigkeit halten das nicht aus. Quecksilber siedet schon bei 357 °C (TB). Es gibt auch kein elektrisches Signal.'], ['ein Bimetallthermometer', 'Ein Bimetall zeigt mit einem Zeiger an. Es liefert keinen Messwert an die Steuerung.']]),
      ];
    },
    tipps: () => ['A: rote Säule im Glas. B: Spirale mit Zeiger. C: zwei Drähte und mV. D: Fühler und Ω.', 'Das Thermoelement braucht keine Batterie: An der Verbindung von zwei verschiedenen Metallen entsteht eine kleine Spannung.', 'Elektrisch messen: Thermoelement (Spannung) und Widerstandsthermometer (Widerstand).'],
    loesung: () => [
      '<b>A Flüssigkeitsthermometer</b>: Die Flüssigkeit dehnt sich aus und steigt im dünnen Rohr.',
      '<b>B Bimetallthermometer</b>: Zwei verbundene Metalle dehnen sich verschieden. Die Spirale dreht den Zeiger.',
      '<b>C Thermoelement</b>: Zwei Drähte aus verschiedenen Metallen (z. B. Eisen und Konstantan) sind an der Messstelle verbunden. Wärme erzeugt dort eine kleine Spannung in mV.',
      '<b>D Widerstandsthermometer</b>: Ein feiner Draht im Fühler ändert mit der Temperatur seinen Widerstand. Das Gerät misst ihn in Ω.',
      'c) Für hohe Temperaturen und ein Signal an die Steuerung: <b>Thermoelement</b>.',
    ],
    loesungsbild: () => U.messgeraete({ namen: true }),
  }),
  task({
    id: 'wa37', karte: 'messen', stufe: 2, familie: 'rechnen', title: 'Bimetall-Streifen: Wohin biegt er sich?', src: `${AP}109/25 und 109/p1; Fachkunde Metall S. 396; α: ${TB}124–125`,
    gen: buch({ w: 'cuzn' as 'cuzn' | 'alu', l: 50, dt: 80, o: ord(3) }, () => ({ w: pick(['cuzn', 'alu'] as const), l: pick([30, 40, 50, 60]), dt: pick([40, 60, 80, 100]), o: ord(3) })),
    draw: (p) => U.bimetall({ oben: p.w === 'cuzn' ? 'CuZn' : 'Aluminium', unten: 'Stahl', zeige: 'kalt', l: `l = ${p.l} mm`, dt: `Δt = ${p.dt} K` }),
    text: (p) => {
      const n = p.w === 'cuzn' ? 'einer CuZn-Legierung' : 'Aluminium';
      return `Ein Bimetall-Streifen ist ${l(u(p.l, 'mm'))} lang. Oben ist eine Schicht aus ${n}, unten aus unlegiertem Stahl. Er wird um ${u(p.dt, 'K')} erwärmt. Die Werte α stehen im Tabellenbuch. a) Um wie viel µm würde die obere Schicht allein länger? b) Und die Stahlschicht? c) Wie gross ist der Unterschied? d) Wohin biegt sich der Streifen?`;
    },
    asks: (p) => {
      const ao = WERKSTOFF[p.w as 'cuzn' | 'alu'].a, as = WERKSTOFF.stahl.a, n = p.w === 'cuzn' ? 'CuZn' : 'Aluminium';
      return [
        { k: 'a) Δl oben', unit: 'µm', v: ao * p.l * p.dt * 1000 }, { k: 'b) Δl Stahl', unit: 'µm', v: as * p.l * p.dt * 1000 }, { k: 'c) Unterschied', unit: 'µm', v: (ao - as) * p.l * p.dt * 1000 },
        W('d) Der Streifen biegt sich', p.o[0], 'nach unten zum Stahl', [[`nach oben zum ${n}`, `${n} dehnt sich mehr. Die längere Schicht liegt aussen am Bogen, also oben.`], ['gar nicht, nur länger', 'Die zwei Schichten sind fest verbunden und dehnen sich verschieden. Darum muss der Streifen sich biegen.']]),
      ];
    },
    fehler: (p) => {
      const ao = WERKSTOFF[p.w as 'cuzn' | 'alu'].a;
      return [{ ask: 0, v: ao * p.l * p.dt, msg: 'Das sind mm. 1 mm = 1000 µm.' }, { ask: 1, v: WERKSTOFF.stahl.a * p.l * p.dt, msg: 'Das sind mm. 1 mm = 1000 µm.' }];
    },
    tipps: () => ['Δl = α_l · l_1 · Δt. Mit l in mm kommt Δl in mm heraus.', 'Tabellenbuch: Stahl unlegiert α = 0,000 0119, CuZn 0,000 0185, Aluminium 0,000 0238 1/K.', 'Die Schicht, die länger wird, liegt aussen am Bogen. Der Streifen biegt sich zur Seite mit der kleineren Ausdehnung.'],
    loesung: (p) => {
      const ao = WERKSTOFF[p.w as 'cuzn' | 'alu'].a, as = WERKSTOFF.stahl.a, a = ao * p.l * p.dt * 1000, b = as * p.l * p.dt * 1000;
      return [
        eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`),
        `a) ${eq(`${l('Δl')} = ${fmt(ao * 1e6, 1)} · 10⁻⁶ · ${p.l} mm · ${p.dt} K = ${fmt(a / 1000, 4)} mm = <b>${u(a, 'µm', 1)}</b>`)}`,
        `b) ${eq(`${l('Δl')} = 11,9 · 10⁻⁶ · ${p.l} mm · ${p.dt} K = ${fmt(b / 1000, 4)} mm = <b>${u(b, 'µm', 1)}</b>`)}`,
        `c) ${eq(`${fmt(a, 1)} − ${fmt(b, 1)} = <b>${u(a - b, 'µm', 1)}</b>`)}. Wenig, aber die Schichten sind fest verbunden.`,
        'd) Die obere Schicht will länger werden als die untere. Sie liegt darum aussen am Bogen: Der Streifen biegt sich <b>nach unten zum Stahl</b>, zur Seite mit der kleineren Ausdehnung.',
        'So arbeiten Thermometer mit Bimetall-Spirale, Temperaturregler (Bügeleisen, Ofen) und der Überlastschutz im Leitungsschutzschalter.',
      ];
    },
    loesungsbild: (p) => U.bimetall({ oben: p.w === 'cuzn' ? 'CuZn' : 'Aluminium', unten: 'Stahl', zeige: 'beide', dt: `Δt = ${p.dt} K` }),
  }),
  task({
    id: 'wa38', karte: 'messen', stufe: 2, familie: 'umgekehrt', title: 'Thermoelement: Kennlinie lesen', src: 'Kreativ · Kennlinie lesen (Fachkunde Metall S. 582: Thermoelement Eisen–Konstantan)',
    gen: () => ({ U: pick([12.5, 15, 17.5, 22.5, 27.5, 32.5]), tv: pick([20, 25, 30]), o: ord(2) }),
    draw: (p) => U.kennlinie({ k: K_TE, U: p.U }),
    text: (p) => `Ein Thermoelement misst die Temperatur in einem Glühofen. Das Messgerät zeigt ${v(u(p.U, 'mV'))}. Die Kennlinie gilt für den Unterschied Δt zwischen Messstelle und Vergleichsstelle (Anschluss am Gerät). Die Vergleichsstelle hat ${C(p.tv)}. a) Lies Δt ab. b) Wie heiss ist es im Ofen?`,
    asks: (p) => [
      { k: 'a) Δt', unit: 'K', v: p.U / K_TE }, { k: 'b) t im Ofen', unit: '°C', v: p.U / K_TE + p.tv },
      W('c) Das Thermoelement braucht', p.o[0], 'keine Hilfsenergie', [['eine Batterie', 'Das Thermoelement ist ein aktiver Sensor. Es erzeugt die Spannung selbst aus der Wärme.']]),
    ],
    fehler: (p) => [
      { ask: 1, v: p.U / K_TE, msg: `Das ist nur der Unterschied. Die Vergleichsstelle hat schon ${C(p.tv)}: Zähle sie dazu.` },
      { ask: 1, v: p.U / K_TE + 273, msg: 'Nicht 273 dazuzählen. Dazu kommt die Temperatur der Vergleichsstelle.' },
      { ask: 1, v: p.U / K_TE - p.tv, msg: 'Die Messstelle ist wärmer als die Vergleichsstelle. Also dazuzählen.' },
    ],
    tipps: () => ['Geh beim Messwert waagrecht bis zur roten Linie und dann senkrecht hinunter.', 'Die Kennlinie steigt um 5 mV pro 100 K.', 'Temperatur im Ofen = Temperatur der Vergleichsstelle + Δt.'],
    loesung: (p) => [
      `a) Ablesen: ${u(p.U, 'mV')} gehört zu ${eq(`Δt = <b>${u(p.U / K_TE, 'K', 0)}</b>`)}. Rechnen: ${eq(`${fmt(p.U)} mV : 0,05 mV/K = ${u(p.U / K_TE, 'K', 0)}`)}`,
      `b) ${eq(`t = ${C(p.tv)} + ${u(p.U / K_TE, 'K', 0)} = <b>${C(p.U / K_TE + p.tv, 0)}</b>`)}`,
      'Das Thermoelement misst nur den Unterschied. Darum muss man die Temperatur der Vergleichsstelle kennen. Moderne Geräte messen sie selbst und zählen sie dazu.',
      'c) Keine Hilfsenergie: Ein Thermoelement ist ein aktiver Sensor. Ein Widerstandsthermometer braucht dagegen einen Messstrom.',
    ],
    loesungsbild: (p) => U.kennlinie({ k: K_TE, U: p.U, zeige: true }),
  }),
  task({
    id: 'wa39', karte: 'messen', stufe: 3, familie: 'kette', knobel: true, title: 'Flüssigkeitsthermometer für die Kältekammer', src: `${AP}109/21 (Volumenausdehnung); Werte: ${TB}125`,
    gen: () => ({ V: pick([150, 200, 250, 300]), d: pick([0.3, 0.4, 0.5]), o: ord(3) }),
    draw: (p) => U.thermometer({ V: `V = ${p.V} mm³`, d: `d = ${fmt(p.d, 1)} mm`, dh: 'Δh = ?' }),
    text: (p) => `Ein Thermometer soll in einer Kältekammer bis −50 °C messen. a) Welche Füllung passt? Schau im Tabellenbuch bei den flüssigen Stoffen nach (Gefriertemperatur). b) Die Kugel enthält ${l(u(p.V, 'mm³'))} Spiritus. Um wie viel mm³ dehnt er sich bei 10 K Erwärmung aus? α_V steht im Tabellenbuch. c) Wie hoch steigt er in der Kapillare mit ${l(`d = ${fmt(p.d, 1)} mm`)}? Annahme: Das Glas dehnt sich nicht.`,
    asks: (p) => {
      const dV = AV_SPIRITUS * p.V * 10, A = (Math.PI * p.d ** 2) / 4;
      return [
        W('a) Füllung', p.o[0], 'Spiritus', [['Quecksilber', 'Quecksilber erstarrt schon bei −39 °C (TB). Bei −50 °C wäre es fest.'], ['Wasser', 'Wasser gefriert bei 0 °C.']]),
        { k: 'b) ΔV', unit: 'mm³', v: dV }, { k: 'c) Δh', unit: 'mm', v: dV / A },
      ];
    },
    fehler: (p) => {
      const dV = AV_SPIRITUS * p.V * 10;
      return [
        { ask: 1, v: 0.00018 * p.V * 10, msg: 'Das ist α_V von Quecksilber. Spiritus 95 %: 0,0011 1/K.' },
        { ask: 2, v: dV / (Math.PI * p.d ** 2), msg: 'Kreisfläche: A = π · d² : 4. Das «: 4» fehlt.' },
        { ask: 2, v: dV / (Math.PI * p.d), msg: 'Kreisfläche: A = π · d² : 4, d im Quadrat.' },
      ];
    },
    tipps: () => ['Tabellenbuch, flüssige Stoffe: Gefriertemperatur Quecksilber −39 °C, Spiritus −114 °C. α_V Spiritus 0,0011 1/K.', 'ΔV = α_V · V_1 · Δt.', 'Das Volumen ΔV steigt als dünne Säule auf: Δh = ΔV : A mit A = π · d² : 4.'],
    loesung: (p) => {
      const dV = AV_SPIRITUS * p.V * 10, A = (Math.PI * p.d ** 2) / 4;
      return [
        'a) <b>Spiritus</b>: Er gefriert erst bei −114 °C. Quecksilber erstarrt bei −39 °C, Wasser bei 0 °C (Tabellenbuch).',
        `b) ${eq(`ΔV = α_V · V_1 · Δt = 0,0011 1/K · ${p.V} mm³ · 10 K = <b>${u(dV, 'mm³')}</b>`)}`,
        `c) ${eq(`A = π · d² : 4 = π · (${fmt(p.d, 1)} mm)² : 4 = ${u(A, 'mm²', 4)}`)}`,
        `${eq(`Δh = ΔV : A = ${fmt(dV)} : ${fmt(A, 4)} = <b>${u(dV / A, 'mm', 1)}</b>`)}`,
        'Die dünne Kapillare macht aus einer kleinen Volumenänderung einen gut lesbaren Weg. Für hohe Temperaturen nimmt man Quecksilber (siedet erst bei 357 °C).',
      ];
    },
    loesungsbild: (p) => U.thermometer({ V: `V = ${p.V} mm³`, d: `d = ${fmt(p.d, 1)} mm`, dh: `Δh = ${u(AV_SPIRITUS * p.V * 10 / ((Math.PI * p.d ** 2) / 4), 'mm', 1)}` }),
  }),
];

export const UEBERTRAGEN: Task[] = sauber(LISTE);
