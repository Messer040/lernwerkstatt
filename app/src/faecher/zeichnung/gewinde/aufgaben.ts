// Kapitel «Gewinde darstellen» nach Buch 9.2.1 Aussengewinde und 9.2.2 Innengewinde (Elias, 02.12.2026).
// Eigene Bilder. Normnummern nur in Erklärungen.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { aussengewinde, innengewinde, vierKreise, type Kreisart } from './bilder';

const reihen = (n = 4) => [...Array(n)].map(() => mische(5));
/** Regelgewinde: Nenndurchmesser d und Steigung P in mm. */
const REGEL: [number, number][] = [[5, 0.8], [6, 1], [8, 1.25], [10, 1.5], [12, 1.75], [16, 2], [20, 2.5]];
const BREIT = 'breite Volllinie', SCHMAL = 'schmale Volllinie', STRICH = 'schmale Strichlinie', STRICHP = 'schmale Strichpunktlinie';
const linie = (k: string, o: number[], r: string, w: string) =>
  wahl(k, o, r, [BREIT, SCHMAL, STRICH, STRICHP].filter((x) => x !== r).map((x) => [x, w] as [string, string]));

export const AUFGABEN: Task[] = [
  task({
    id: 'gw1', karte: 'aussen', stufe: 1, familie: 'bild', src: 'nach Buch 9.2.1 Aussengewinde',
    title: 'Linien beim Aussengewinde',
    gen: () => ({ o: reihen() }),
    draw: () => aussengewinde({ m: 'M10', b: 'b' }),
    text: () => 'Mit welcher Linie zeichnest du beim Aussengewinde …',
    asks: (p) => [
      linie('a) den Gewinde-Aussendurchmesser?', p.o[0], BREIT, 'Der Aussendurchmesser ist die sichtbare Körperkante. Sie ist breit.'),
      linie('b) den Gewinde-Kerndurchmesser?', p.o[1], SCHMAL, 'Der Kern liegt «im Gewinde drin». Man zeichnet ihn schmal.'),
      linie('c) das Ende der nutzbaren Gewindelänge?', p.o[2], BREIT, 'Das Gewindeende ist eine wichtige Grenze. Sie wird breit gezeichnet.'),
    ],
    tipps: () => ['Was du von aussen anfassen kannst, ist breit.', 'Der Kern liegt tiefer, er ist schmal.', 'Die nutzbare Gewindelänge endet mit einer breiten Linie.'],
    loesung: () => ['a) Aussendurchmesser: breite Volllinie.', 'b) Kerndurchmesser: schmale Volllinie.', 'c) Ende der nutzbaren Länge: breite Volllinie. Gilt für alle Gewindearten gleich.'],
  }),

  task({
    id: 'gw2', karte: 'innen', stufe: 1, familie: 'bild', src: 'nach Buch 9.2.2 Innengewinde',
    title: 'Linien beim Innengewinde im Schnitt',
    gen: () => ({ o: reihen() }),
    draw: () => innengewinde({ m: 'M10' }),
    text: () => 'Das Grundloch mit Innengewinde ist geschnitten. Mit welcher Linie zeichnest du …',
    asks: (p) => [
      linie('a) den Gewinde-Aussendurchmesser?', p.o[0], SCHMAL, 'Beim Innengewinde ist es umgekehrt: Der Aussendurchmesser liegt im Material, er ist schmal.'),
      linie('b) den Kerndurchmesser (das Kernloch)?', p.o[1], BREIT, 'Das Kernloch ist die sichtbare Kante der Bohrung. Sie ist breit.'),
      wahl('c) Bis wohin geht die Schraffur?', p.o[2], 'bis zur breiten Linie (Kerndurchmesser)', [
        ['bis zur schmalen Linie (Aussendurchmesser)', 'Die Schraffur geht über die schmale Linie hinweg bis zum Kernloch.'],
        ['bis zur Mittellinie der Bohrung', 'In der Bohrung ist kein Material, also keine Schraffur.'],
        ['gar nicht, Gewinde wird nie geschnitten', 'Das Werkstück wird geschnitten, also auch das Gewinde darin.'],
      ]),
    ],
    tipps: () => ['Innen ist alles umgekehrt wie aussen.', 'Das Kernloch ist die Bohrung, die du siehst: breit.', 'Schraffiert wird das Material bis zur breiten Linie.'],
    loesung: () => ['a) Aussendurchmesser: schmale Volllinie.', 'b) Kerndurchmesser und nutzbare Gewindetiefe: breite Volllinie.', 'c) Die Schraffur geht bis zur breiten Linie, also über den schmalen Aussendurchmesser hinweg.'],
  }),

  task({
    id: 'gw3', karte: 'ansicht', stufe: 2, familie: 'bild', src: 'nach Buch 9.2.1 und 9.2.2',
    title: 'Welche Seitenansicht ist richtig?',
    gen: () => ({ art: pick(['innen', 'aussen'] as const), ord: mische(4), o: reihen() }),
    draw: (p) => vierKreise((['innen', 'aussen', 'beideVoll', 'vertauscht'] as Kreisart[]).map((_, i, a) => a[p.ord[i]])),
    text: (p) => `Welche Seitenansicht zeigt ein <b>${p.art === 'innen' ? 'Innengewinde (Gewindebohrung)' : 'Aussengewinde (Bolzen)'}</b> richtig?`,
    asks: (p) => {
      const arten: Kreisart[] = ['innen', 'aussen', 'beideVoll', 'vertauscht'].map((_, i, a) => a[p.ord[i]] as Kreisart);
      const richtig = arten.indexOf(p.art);
      const W: Record<Kreisart, string> = {
        innen: 'Das ist das Innengewinde: Kern breit voll, Aussen schmal als ¾-Kreis.',
        aussen: 'Das ist das Aussengewinde: Aussen breit voll, Kern schmal als ¾-Kreis.',
        beideVoll: 'Die schmale Linie zeichnet man nie als ganzen Kreis, sondern als ¾-Kreis.',
        vertauscht: 'Der ¾-Kreis ist immer schmal. Hier ist er breit.',
      };
      const opts = ['A', 'B', 'C', 'D'];
      return [{ kind: 'choice' as const, k: 'Richtig ist', opts, a: richtig, why: arten.map((a, i) => (i === richtig ? undefined : W[a])) }];
    },
    tipps: () => ['Die Fase wird in der Seitenansicht nicht gezeichnet.', 'Die schmale Linie ist immer ein ¾-Kreis.', 'Aussengewinde: der Kern ist schmal. Innengewinde: der Aussendurchmesser ist schmal.'],
    loesung: (p) => [p.art === 'innen' ? 'Innengewinde: Kerndurchmesser als breiter Vollkreis, Aussendurchmesser als schmaler ¾-Kreis (aussen).' : 'Aussengewinde: Aussendurchmesser als breiter Vollkreis, Kerndurchmesser als schmaler ¾-Kreis (innen).', 'Die Fase zeichnet man in der Seitenansicht nicht.'],
  }),

  task({
    id: 'gw4', karte: 'bemassen', stufe: 2, familie: 'rechnen',
    title: 'Kernlochbohrer bestimmen',
    gen: () => ({ g: pick(REGEL) }),
    draw: (p) => innengewinde({ m: 'M' + p.g[0] }),
    text: (p) => `Du willst ein Gewinde M${p.g[0]} bohren. Das Regelgewinde hat die Steigung P = ${fmt(p.g[1])} mm. Welchen Bohrer brauchst du für das Kernloch? Faustformel: Kernloch-Ø ≈ d − P.`,
    asks: (p) => [{ k: 'Kernloch-Ø', unit: 'mm', v: p.g[0] - p.g[1], d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.g[0], msg: 'Mit dem Nenndurchmesser bleibt kein Material für das Gewinde. Der Bohrer muss kleiner sein: d − P.' }],
    tipps: () => ['Zuerst bohrst du das Kernloch, dann schneidet der Gewindebohrer das Gewinde.', 'Der Bohrer muss kleiner sein als der Nenndurchmesser.', 'Kernloch-Ø ≈ d − P'],
    loesung: (p) => [`Kernloch-Ø ≈ ${p.g[0]} − ${fmt(p.g[1])} = ${fmt(p.g[0] - p.g[1], 2)} mm.`, 'Reihenfolge: Bohren → Ansenken → Gewindebohren.'],
  }),

  task({
    id: 'gw5', karte: 'bemassen', stufe: 2, familie: 'rechnen', src: 'nach Buch 9.2.2 und 9.2.3',
    title: 'Gewindetiefe und Bohrlochtiefe',
    gen: () => ({ g: pick(REGEL.filter((x) => x[0] >= 6)), plus: pick([2, 4, 5]), e: pick([4, 5, 6]) }),
    draw: (p) => innengewinde({ m: 'M' + p.g[0], b: 'b', t: 't₁' }),
    text: (p) => `Ein Gewinde M${p.g[0]} in hochfestem Stahl soll mindestens 0,8 · d tief tragen. Ihr nehmt etwas mehr: nutzbare Gewindetiefe b = 0,8 · d + ${p.plus} mm, auf ganze mm aufgerundet. Für die Übung nimm einen Gewindeauslauf von e = ${p.e} mm an. Berechne die Mindesttiefe, b und die Bohrlochtiefe t₁.`,
    asks: (p) => {
      const min = 0.8 * p.g[0], b = Math.ceil(min + p.plus);
      return [{ k: 'a) 0,8 · d', unit: 'mm', v: min, d: 1 }, { k: 'b) b', unit: 'mm', v: b }, { k: 'c) t₁', unit: 'mm', v: b + p.e }];
    },
    fehler: (p) => {
      const b = Math.ceil(0.8 * p.g[0] + p.plus);
      return [{ ask: 2, v: b, msg: 'Die Bohrung muss tiefer sein als das Gewinde. Der Gewindebohrer braucht Auslauf: t₁ = b + e.' }];
    },
    tipps: () => ['Mindestens 0,8 · d, damit das Gewinde hält.', 'b auf ganze mm aufrunden.', 't₁ = b + Auslauf e (die Bohrspitze kommt noch dazu, wird aber nicht mitgemessen).'],
    loesung: (p) => {
      const min = 0.8 * p.g[0], b = Math.ceil(min + p.plus);
      return [`a) 0,8 · ${p.g[0]} = ${fmt(min, 1)} mm (Minimum)`, `b) b = ${fmt(min, 1)} + ${p.plus} = ${fmt(min + p.plus, 1)} → ${b} mm`, `c) t₁ = b + e = ${b} + ${p.e} = ${b + p.e} mm`];
    },
  }),

  task({
    id: 'gw6', karte: 'bemassen', stufe: 1, familie: 'begruenden', src: 'nach Buch 9.2.2',
    title: 'Was wird beim Innengewinde bemasst?',
    gen: () => ({ o: reihen() }),
    draw: () => innengewinde({ m: 'M10', b: 'b', t: 't₁' }),
    text: () => 'Welche Angabe gehört <b>nicht</b> in die Bemassung eines Innengewindes (Grundloch)?',
    asks: (p) => [wahl('Nicht bemasst wird', p.o[0], 'der Kerndurchmesser', [
      ['der Gewinde-Aussendurchmesser', 'Der Aussendurchmesser wird mit der Gewindeart bemasst, z. B. M10.'],
      ['die nutzbare Gewindetiefe', 'Die nutzbare Gewindetiefe b wird bemasst.'],
      ['die Bohrlochtiefe', 'Die Bohrlochtiefe t₁ wird bemasst.'],
    ])],
    tipps: () => ['Bemasst wird, was die Werkstatt einstellen muss.', 'M10 sagt schon, welcher Bohrer und welcher Gewindebohrer.', 'Den Kern kennt man aus der Norm.'],
    loesung: () => ['Bemasst werden: Gewindeart und Aussendurchmesser (M10), nutzbare Gewindetiefe b, Bohrlochtiefe t₁. Der Kerndurchmesser folgt aus der Norm.'],
  }),

  task({
    id: 'gw7', karte: 'innen', stufe: 2, familie: 'bild',
    title: 'Verdecktes Gewinde',
    gen: () => ({ o: reihen() }),
    draw: () => innengewinde({ verdeckt: true }),
    text: () => 'Die Gewindebohrung ist nicht geschnitten. Sie liegt im Werkstück verdeckt.',
    asks: (p) => [linie('Wie zeichnest du alle Gewindelinien?', p.o[0], STRICH, 'Verdeckte Kanten zeichnet man immer als schmale Strichlinie, auch beim Gewinde.')],
    tipps: () => ['Was man nicht sieht, ist verdeckt.', 'Verdeckte Kanten haben eine eigene Linienart.', 'Bei verdeckten Gewinden gibt es keinen Unterschied zwischen breit und schmal.'],
    loesung: () => ['Alle Linien als schmale Strichlinien (Kernloch, Aussendurchmesser, Gewindeende, Bohrspitze).'],
  }),

  task({
    id: 'gw8', karte: 'innen', stufe: 1, familie: 'kette',
    title: 'Reihenfolge beim Gewindebohren',
    gen: () => ({ o: reihen() }),
    draw: () => innengewinde({ m: 'M10' }),
    text: () => 'In welcher Reihenfolge stellt die Werkstatt die Gewindebohrung her?',
    asks: (p) => [wahl('Reihenfolge', p.o[0], 'Bohren → Ansenken → Gewindebohren', [
      ['Ansenken → Bohren → Gewindebohren', 'Ohne Bohrung kann der Senker nicht zentriert ansetzen.'],
      ['Bohren → Gewindebohren → Ansenken', 'Die Fase kommt vor dem Gewinde. So setzt der Gewindebohrer sauber an und es gibt keinen Grat.'],
      ['Gewindebohren → Bohren → Ansenken', 'Der Gewindebohrer braucht ein Kernloch.'],
    ])],
    tipps: () => ['Zuerst braucht es ein Loch.', 'Die Fase hilft dem Gewindebohrer beim Anschneiden.', 'Gewinde zuletzt.'],
    loesung: () => ['1. Kernloch bohren, 2. ansenken (Fase, z. B. 1,5 × 45°), 3. Gewinde bohren.'],
  }),

  task({
    id: 'gw9', karte: 'innen', stufe: 3, familie: 'fehler',
    title: 'Fehler in der Gewindezeichnung',
    gen: () => ({ o: reihen() }),
    draw: () => innengewinde({ falsch: true, m: 'M10' }),
    text: () => 'Eine Mitlernende hat dieses Innengewinde im Schnitt gezeichnet. Was ist falsch?',
    asks: (p) => [wahl('Fehler', p.o[0], 'Kern- und Aussendurchmesser haben vertauschte Linienbreiten.', [
      ['Die Schraffur müsste bis zur Mittellinie gehen.', 'In der Bohrung ist kein Material. Die Schraffur endet am Kernloch.'],
      ['Die Bohrspitze dürfte man gar nicht zeichnen.', 'Die Bohrspitze gehört zum Grundloch und wird gezeichnet.'],
      ['Die Fase am Eingang dürfte man nicht zeichnen.', 'Im Schnitt zeichnet man die Fase. Nur in der Seitenansicht fällt sie weg.'],
    ])],
    tipps: () => ['Schau, welche Linie breit und welche schmal ist.', 'Innengewinde: Kern breit, Aussen schmal.', 'Hier ist der Aussendurchmesser breit gezeichnet.'],
    loesung: () => ['Beim Innengewinde ist der Kerndurchmesser breit und der Aussendurchmesser schmal. Hier ist es vertauscht, wie bei einem Aussengewinde.'],
    loesungsbild: () => innengewinde({ m: 'M10' }),
  }),

  task({
    id: 'gw10', karte: 'bemassen', stufe: 2, familie: 'kette', src: 'nach Buch 9.2.3 und Beispiel Lehrer',
    title: 'Einschraubtiefe und Schraubenlänge',
    gen: () => ({ w: pick([0, 1, 2]), d: 10, s: pick([8, 10, 12, 15, 20]), a: pick([0, 1, 2]), e: [7.3, 4.6, 11.6][0] }),
    draw: (p) => innengewinde({ m: 'M' + p.d, b: 'b', t: 't₁' }),
    text: (p) => {
      const W = ['hochfestem Stahl', 'normalem Stahl', 'Aluminium (Leichtmetall)'][p.w];
      return `Eine Platte (Dicke s = ${p.s} mm) wird mit einer Sechskantschraube M${p.d} auf ein Bauteil aus ${W} geschraubt. Richtwerte: hochfester Stahl 0,8 · d, normaler Stahl 1,2 · d, Bunt- und Leichtmetalle 1,6 · d. Normlängen: 16, 20, 25, 30, 35, 40, 45, 50, 55, 60 mm. Gewindeauslauf M10 (Tabelle): Regel e₁ = 7,3 mm, kurz e₂ = 4,6 mm, lang e₃ = 11,6 mm. Hier gilt: ${['Regel', 'kurz (wenig Platz)', 'lang'][p.a]}.`;
    },
    asks: (p) => {
      const f = [0.8, 1.2, 1.6][p.w], min = f * p.d;
      const l = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60].find((x) => x - p.s >= min)!;
      return [
        { k: 'a) Mindest-Einschraubtiefe', unit: 'mm', v: min, d: 1 },
        { k: 'b) kürzeste passende Schraubenlänge l', unit: 'mm', v: l },
        { k: 'c) nutzbare Gewindetiefe b mindestens', unit: 'mm', v: l - p.s },
        { k: 'd) Bohrlochtiefe t₁ (mit diesem b)', unit: 'mm', v: l - p.s + [7.3, 4.6, 11.6][p.a], d: 1 },
      ];
    },
    fehler: (p) => {
      const f = [0.8, 1.2, 1.6][p.w];
      const l = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60].find((x) => x - p.s >= f * p.d)!;
      const out = [{ ask: 3, v: l - p.s, msg: 'Zur Gewindetiefe kommt noch der Auslauf: t₁ = b + e.' }];
      if (p.a !== 0) out.push({ ask: 3, v: l - p.s + 7.3, msg: 'Das ist der Regelauslauf e₁. Hier ist ein anderer Auslauf verlangt.' });
      if (Math.abs(f * p.d - p.d) > 0.02 * p.d) out.push({ ask: 0, v: p.d, msg: `Der Faktor hängt vom Werkstoff ab. Hier gilt ${fmt(f)} · d.` });
      return out;
    },
    tipps: () => ['Faktor nach Werkstoff wählen und mal d rechnen.', 'Die Schraube muss durch die Platte und dann noch mindestens so tief ins Gewinde: l ≥ s + Einschraubtiefe.', 'Die Schraube darf nicht auf den Grund stossen: b ≥ l − s, dann t₁ = b + e.'],
    loesung: (p) => {
      const f = [0.8, 1.2, 1.6][p.w], min = f * p.d;
      const l = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60].find((x) => x - p.s >= min)!;
      return [
        `a) ${fmt(f)} · ${p.d} = ${fmt(min, 1)} mm`,
        `b) l ≥ ${p.s} + ${fmt(min, 1)} = ${fmt(p.s + min, 1)} mm → Normlänge ${l} mm`,
        `c) Die Schraube geht ${l} − ${p.s} = ${l - p.s} mm ins Gewinde. Also b ≥ ${l - p.s} mm. Der Konstrukteur darf etwas tiefer wählen.`,
        `d) t₁ = b + e = ${l - p.s} + ${fmt([7.3, 4.6, 11.6][p.a], 1)} = ${fmt(l - p.s + [7.3, 4.6, 11.6][p.a], 1)} mm`,
      ];
    },
  }),

  task({
    id: 'gw11', karte: 'bemassen', stufe: 1, familie: 'begruenden', src: 'nach Buch 9.2.3',
    title: 'Wovon hängen Gewindetiefe und Auslauf ab?',
    gen: () => ({ o: reihen() }),
    draw: () => innengewinde({ m: 'M10', b: 'b', t: 't₁' }),
    text: () => 'Die nutzbare Gewindetiefe b legt der Konstrukteur fest. Den Gewindeauslauf e nimmt man aus der Tabelle.',
    asks: (p) => [
      wahl('a) Was beeinflusst die nutzbare Gewindetiefe b nicht?', p.o[0], 'das Gewindebearbeitungsverfahren', [
        ['die Festigkeit von Bauteil und Schraube', 'Weicher Werkstoff braucht mehr tragende Gänge, also mehr Tiefe.'],
        ['die gewählte Schraubenlänge', 'Die Schraube darf nicht auf den Grund stossen.'],
        ['die Platzverhältnisse am Werkstück', 'Ist das Bauteil dünn, ist die Tiefe begrenzt.'],
      ]),
      wahl('b) Welcher Werkstoff braucht die grösste Einschraubtiefe?', p.o[1], 'Aluminium (Leichtmetall)', [
        ['hochfester Stahl', 'Hochfester Stahl trägt schon ab 0,8 · d.'],
        ['normaler Stahl', 'Normaler Stahl braucht 1,2 · d, Leichtmetall mehr.'],
      ]),
    ],
    tipps: () => ['Je weicher der Werkstoff, desto mehr Gänge müssen tragen.', 'Das Verfahren (Gewindebohren, Gewindeformen …) bestimmt den Auslauf, nicht die tragende Tiefe.', '0,8 · d, 1,2 · d, 1,6 · d'],
    loesung: () => ['a) Das Bearbeitungsverfahren bestimmt den Gewindeauslauf e, nicht die nutzbare Tiefe. b hängt ab von Platz, Schraubenlänge und Festigkeit.', 'b) Bunt- und Leichtmetalle: mindestens 1,6 · d. Normaler Stahl 1,2 · d, hochfester Stahl 0,8 · d.'],
  }),
];
