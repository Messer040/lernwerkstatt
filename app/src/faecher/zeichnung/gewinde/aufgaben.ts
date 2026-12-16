// Kapitel «Gewinde darstellen» nach Buch 9.2.1 Aussengewinde und 9.2.2 Innengewinde (Elias, 02.12.2026).
// Eigene Bilder. Normnummern nur in Erklärungen.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { aussengewinde, baugruppe, freistich, innengewinde, vierKreise, type Kreisart } from './bilder';
import { AUSLAUF_ART, AUSLAUF_TB, einschraub } from './daten';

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
    id: 'gw10', karte: 'bemassen', stufe: 2, familie: 'kette', src: 'nach NA S. 239, TB S. 90, Buch 9.2.3 und Beispiel Lehrer',
    title: 'Einschraubtiefe und Schraubenlänge',
    gen: () => {
      const d = pick([8, 10, 10, 12, 16]);
      return { w: pick([0, 1, 2]), d, s: pick([8, 10, 12, 15, 20].filter((s) => s >= Math.min(d, 15))), a: pick([0, 1, 2]) };
    },
    draw: (p) => innengewinde({ m: 'M' + p.d, b: 'b', t: 't₁' }),
    text: (p) => {
      const W = ['hochfestem Stahl', 'normalem Stahl', 'Aluminium (Leichtmetall)'][p.w];
      return `Eine Platte (Dicke s = ${p.s} mm) wird mit einer Sechskantschraube M${p.d} auf ein Bauteil aus ${W} geschraubt. Tragende Gewindegänge L<sub>e</sub> nach Normen-Auszug: hochfester Stahl min. 0,8 · d, normaler Stahl min. 1 · d, Bunt- und Leichtmetalle min. 1 … 2 · d. ${p.w === 2 ? 'Wir wählen hier 1,6 · d wie im Unterricht. ' : ''}Normlängen: 16, 20, 25, 30, 35, 40, 45, 50, 55, 60 mm. Gewindeauslauf e₁ (Regel): M8 6,2 · M10 7,3 · M12 8,3 · M16 9,3 mm. Kurz: e₂ ≈ 0,625 · e₁. Lang: e₃ ≈ 1,6 · e₁. Hier gilt: <b>${AUSLAUF_ART[p.a]}</b>.`;
    },
    asks: (p) => {
      const { min, l, e } = einschraub(p);
      return [
        { k: 'a) Mindest-Einschraubtiefe L<sub>e</sub>', unit: 'mm', v: min, d: 1 },
        { k: 'b) kürzeste passende Schraubenlänge l', unit: 'mm', v: l },
        { k: 'c) nutzbare Gewindetiefe b mindestens', unit: 'mm', v: l - p.s },
        { k: 'd) Gewindeauslauf e', unit: 'mm', v: e, d: 1 },
        { k: 'e) Bohrlochtiefe t₁ (mit diesem b)', unit: 'mm', v: l - p.s + e, d: 1 },
      ];
    },
    fehler: (p) => {
      const { f, l, e } = einschraub(p);
      const out = [{ ask: 4, v: l - p.s, msg: 'Zur Gewindetiefe kommt noch der Auslauf: t₁ = b + e.' }];
      if (p.a !== 0) {
        out.push({ ask: 3, v: AUSLAUF_TB[p.d], msg: 'Das ist der Regelauslauf e₁. Hier ist ein anderer Auslauf verlangt.' });
        out.push({ ask: 4, v: l - p.s + AUSLAUF_TB[p.d], msg: `Hier ist der Auslauf ${fmt(e, 1)} mm, nicht der Regelauslauf e₁.` });
      }
      if (p.w === 1) out.push({ ask: 0, v: 1.2 * p.d, msg: '1,2 · d steht im Buch 9.2.3. Der Normen-Auszug verlangt für normalen Stahl mindestens 1 · d.' });
      if (f !== 1) out.push({ ask: 0, v: p.d, msg: `Der Faktor hängt vom Werkstoff ab. Hier gilt ${fmt(f)} · d.` });
      return out;
    },
    tipps: () => ['Faktor nach Werkstoff wählen und mal d rechnen.', 'Die Schraube muss durch die Platte und dann noch mindestens so tief ins Gewinde: l ≥ s + Einschraubtiefe.', 'Die Schraube darf nicht auf den Grund stossen: b ≥ l − s, dann t₁ = b + e.'],
    loesung: (p) => {
      const { f, min, l, e } = einschraub(p);
      return [
        `a) L<sub>e</sub> = ${fmt(f)} · ${p.d} = ${fmt(min, 1)} mm`,
        `b) l ≥ ${p.s} + ${fmt(min, 1)} = ${fmt(p.s + min, 1)} mm → Normlänge ${l} mm`,
        `c) Die Schraube geht ${l} − ${p.s} = ${l - p.s} mm ins Gewinde. Also b ≥ ${l - p.s} mm. Der Konstrukteur darf etwas tiefer wählen.`,
        p.a === 0 ? `d) Regelfall: e₁ = ${fmt(e, 1)} mm aus der Tabelle` : `d) ${p.a === 1 ? 'e₂ ≈ 0,625' : 'e₃ ≈ 1,6'} · ${fmt(AUSLAUF_TB[p.d], 1)} = ${fmt(e, 1)} mm`,
        `e) t₁ = b + e = ${l - p.s} + ${fmt(e, 1)} = ${fmt(l - p.s + e, 1)} mm`,
        'Hinweis: Das Buch 9.2.3 nennt 1,2 · d für normalen Stahl und 1,6 · d für Bunt- und Leichtmetalle. Damit bist du auf der sicheren Seite. Referenz ist der Normen-Auszug.',
      ];
    },
  }),

  task({
    id: 'gw11', karte: 'bemassen', stufe: 1, familie: 'begruenden', src: 'nach NA S. 239 und Buch 9.2.3',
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
        ['normaler Stahl', 'Normaler Stahl braucht mindestens 1 · d, Leichtmetall bis 2 · d.'],
      ]),
    ],
    tipps: () => ['Je weicher der Werkstoff, desto mehr Gänge müssen tragen.', 'Das Verfahren (Gewindebohren, Gewindeformen …) bestimmt den Auslauf, nicht die tragende Tiefe.', 'Normen-Auszug: 0,8 · d, 1 · d, 1 … 2 · d'],
    loesung: () => ['a) Das Bearbeitungsverfahren bestimmt den Gewindeauslauf e, nicht die nutzbare Tiefe. b hängt ab von Platz, Schraubenlänge und Festigkeit.', 'b) Bunt- und Leichtmetalle: mindestens 1 … 2 · d. Normaler Stahl 1 · d, hochfester Stahl 0,8 · d (Normen-Auszug). Das Buch 9.2.3 nennt 1,6 · d und 1,2 · d.'],
  }),

  task({
    id: 'gw12', karte: 'freistich', stufe: 1, familie: 'rechnen', src: 'nach Buchseite Bemassung von Freistichen',
    title: 'Freistich-Bezeichnung lesen',
    gen: () => ({ art: pick(['aussen', 'innen'] as const), o: reihen() }),
    draw: (p) => freistich(p.art),
    text: (p) => `Der Freistich am ${p.art === 'aussen' ? 'Aussengewinde' : 'Innengewinde'} M16 ist vereinfacht bemasst: <b>${p.art === 'aussen' ? '⌀13 h13×4,5×R1' : '⌀16,5 H13×8×R1'}</b>.`,
    asks: (p) => {
      const [d, b] = p.art === 'aussen' ? [13, 4.5] : [16.5, 8];
      return [
        { k: 'a) Freistich-Durchmesser', unit: 'mm', v: d, d: 1 },
        { k: 'b) Breite des Freistichs', unit: 'mm', v: b, d: 1 },
        { k: 'c) Radius', unit: 'mm', v: 1 },
        wahl(`d) Was bedeutet ${p.art === 'aussen' ? 'h13' : 'H13'}?`, p.o[0], `Toleranzklasse des Freistich-Durchmessers (${p.art === 'aussen' ? 'Welle' : 'Bohrung'})`, [
          [`Toleranzklasse der Breite des Freistichs (${p.art === 'aussen' ? 'Welle' : 'Bohrung'})`, 'Die Toleranzklasse steht direkt hinter dem Durchmesser und gehört zu ihm.'],
          [`Toleranzklasse des Gewindes M16 (${p.art === 'aussen' ? 'Welle' : 'Bohrung'})`, 'Das Gewinde hat eigene Toleranzen (z. B. 6g, 6H).'],
          [`Oberflächenrauheit im Freistich (${p.art === 'aussen' ? 'Welle' : 'Bohrung'})`, 'Die Rauheit wird mit Ra oder Rz angegeben, nicht mit h oder H.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: 16, msg: 'Der Freistich-Durchmesser steht nach ⌀, nicht der Gewinde-Nenndurchmesser.' }],
    tipps: () => ['Reihenfolge: Durchmesser mit Toleranz × Breite × Radius.', 'Kleiner Buchstabe (h) = Aussenmass (Welle), grosser (H) = Innenmass (Bohrung).', 'R1 = Radius 1 mm im Grund.'],
    loesung: (p) => [p.art === 'aussen' ? '⌀13 h13 = Freistich-Durchmesser 13 mm mit Toleranzklasse h13, Breite 4,5 mm, Radius 1 mm.' : '⌀16,5 H13 = Freistich-Durchmesser 16,5 mm mit Toleranzklasse H13, Breite 8 mm, Radius 1 mm.', 'Ausführlich würde man die Einzelheit vergrössert zeichnen und einzeln bemassen.'],
  }),

  task({
    id: 'gw13', karte: 'freistich', stufe: 2, familie: 'begruenden',
    title: 'Warum so gross, warum so klein?',
    gen: () => ({ o: reihen() }),
    draw: () => freistich('innen'),
    text: () => 'Am Aussengewinde M16 ist der Freistich ⌀13, am Innengewinde M16 ⌀16,5.',
    asks: (p) => [
      wahl('a) Warum ist der Freistich am Aussengewinde kleiner als der Kern des Gewindes?', p.o[0], 'Damit das Werkzeug bis zum Absatz frei auslaufen kann.', [
        ['Damit die Welle beim Freistich leichter wird und Material spart.', 'Der Freistich ist für die Fertigung da, nicht fürs Gewicht.'],
        ['Damit dort ein Sicherungsring einrasten kann.', 'Für Sicherungsringe gibt es eine eigene Nut.'],
        ['Damit die Mutter dort einen festen Anschlag bekommt.', 'Den Anschlag gibt der Absatz, nicht der Freistich.'],
      ]),
      wahl('b) Warum ist der Freistich am Innengewinde grösser als M16?', p.o[1], 'Das Werkzeug muss über den Gewinde-Aussendurchmesser hinaus auslaufen.', [
        ['Damit die Schraube dort einrastet und sich nicht löst.', 'Eine Schraube rastet nicht ein. Der Freistich ist ein Werkzeugauslauf.'],
        ['Damit das Öl aus dem Gewinde ablaufen kann.', 'Der Freistich dient dem Werkzeug, nicht dem Öl.'],
        ['Damit die Bohrung dort leichter zu messen ist.', 'Gemessen wird nicht im Freistich.'],
      ]),
    ],
    tipps: () => ['Der Gewindestahl oder -bohrer braucht Platz, um auszulaufen.', 'Aussen schneidet das Werkzeug bis in den Kern hinein.', 'Innen schneidet es bis zum Aussendurchmesser.'],
    loesung: () => ['a) Aussen: kleiner als der Kerndurchmesser (M16: ⌀13), so wird jeder Gang bis zum Absatz voll.', 'b) Innen: grösser als der Nenndurchmesser (M16: ⌀16,5), so läuft das Werkzeug frei aus.'],
  }),

  task({
    id: 'gw14', karte: 'freistich', stufe: 1, familie: 'begruenden',
    title: 'Ausführlich oder vereinfacht bemassen?',
    gen: () => ({ o: reihen() }),
    draw: () => freistich('aussen'),
    text: () => 'In der ausführlichen Darstellung steht beim Freistich ein Kreis mit «X» und daneben eine Ansicht «X (2:1)».',
    asks: (p) => [
      wahl('a) Was bedeutet X (2:1)?', p.o[0], 'Einzelheit X, doppelt so gross gezeichnet', [
        ['Einzelheit X, halb so gross gezeichnet', '2:1 heisst: 2 mm auf dem Papier für 1 mm am Teil. Also vergrössert.'],
        ['Schnitt X, doppelt so gross gezeichnet', 'Ein Schnitt hätte Schnittpfeile und die Bezeichnung X-X.'],
        ['Ansicht X, um 2 mal 1 mm versetzt', '2:1 ist ein Massstab, keine Verschiebung.'],
      ]),
      wahl('b) Was ersetzt die vereinfachte Darstellung?', p.o[1], 'die Einzelheit X mit ihren einzelnen Massen', [
        ['die Gewindebezeichnung, M16 fällt dann weg', 'M16 bleibt immer stehen.'],
        ['die Länge 20, sie steht dann im Freistich', 'Die Länge 20 bleibt.'],
        ['die Mittellinie, sie wird dann weggelassen', 'Die Mittellinie bleibt immer.'],
      ]),
    ],
    tipps: () => ['Kleine Formen zeichnet man oft vergrössert heraus.', 'Massstab 2:1 = vergrössert.', 'Vereinfacht: alles in eine Zeile an der Hinweislinie.'],
    loesung: () => ['a) Einzelheit X im Massstab 2:1, also doppelt so gross.', 'b) Vereinfacht braucht es keine Einzelheit. Die Hinweislinie mit ⌀13 h13×4,5×R1 sagt alles.'],
  }),

  task({
    id: 'gw15', karte: 'baugruppe', stufe: 2, familie: 'bild', src: 'nach Buch 9.2.5 Gewindedarstellung in Baugruppen',
    title: 'Gewinde in der Baugruppe',
    gen: () => ({ o: reihen() }),
    draw: () => baugruppe(),
    text: () => 'Die Zylinderschraube (7) hält Teil 4 und Teil 5 zusammen. Sie ist in das Innengewinde von Teil 5 eingeschraubt.',
    asks: (p) => [
      wahl('a) Warum ist die Schraube nicht schraffiert?', p.o[0], 'Schrauben, Muttern und Scheiben schneidet man längs nicht.', [
        ['Die Schraube ist aus einem anderen Werkstoff.', 'Auch eine Schraube aus Stahl bleibt ungeschnitten.'],
        ['Die Schraube liegt hinter der Schnittebene.', 'Die Schraube liegt genau in der Schnittebene. Sie wird trotzdem nicht geschnitten.'],
        ['Die Schraube ist ein Kaufteil ohne Zeichnung.', 'Ob Kaufteil oder nicht: Volle Teile schneidet man längs nicht.'],
      ]),
      wahl('b) Wo zeichnest du das Innengewinde von Teil 5?', p.o[1], 'nur dort, wo die Schraube es nicht verdeckt', [
        ['überall, auch durch die Schraube hindurch', 'Das Aussengewinde verdeckt das Innengewinde.'],
        ['gar nicht, es ist ja die Schraube drin', 'Über dem Schraubenende ist das Innengewinde sichtbar.'],
        ['nur als Strichlinie über die ganze Länge', 'Im Schnitt ist es sichtbar, also Volllinien.'],
      ]),
      wahl('c) Was gilt für die Trennfuge zwischen 4 und 5 in der Bohrung?', p.o[2], 'Sie wird als Kante bis zur Schraube gezeichnet.', [
        ['Sie wird in der Bohrung weggelassen.', 'Die Berührungsflächen ergeben eine umlaufende Kante. Sie ist bis zur Schraube sichtbar.'],
        ['Sie wird durch die Schraube hindurch gezeichnet.', 'Die Schraube verdeckt die Kante dahinter.'],
        ['Sie wird als Strichlinie gezeichnet.', 'Die Kante ist sichtbar, also Volllinie.'],
      ]),
    ],
    tipps: () => ['Längs nicht schneiden: Schrauben, Muttern, Scheiben.', 'Aussengewinde verdeckt Innengewinde.', 'Die Gewindeanfasung lässt man in der Baugruppe weg.'],
    loesung: () => ['a) Schrauben, Muttern und Scheiben werden längs nicht geschnitten.', 'b) Das Aussengewinde verdeckt das Innengewinde. Man zeichnet es nur über dem Schraubenende.', 'c) Die Trennfuge ergibt in der Bohrung eine umlaufende Kante. Sie geht bis zur Schraube. Die Gewindeanfasung wird weggelassen.'],
  }),

  task({
    id: 'gw16', karte: 'baugruppe', stufe: 3, familie: 'fehler',
    title: 'Fehler in der Baugruppe finden',
    gen: () => ({ f: pick(['geschnitten', 'innen'] as const), o: reihen() }),
    draw: (p) => baugruppe({ fehler: p.f }),
    text: () => 'In dieser Zeichnung ist ein Fehler. Welcher?',
    asks: (p) => {
      const F = { geschnitten: 'Die Schraube ist schraffiert, sie müsste ungeschnitten sein.', innen: 'Das Innengewinde ist durch die Schraube hindurch gezeichnet.' };
      const andere = p.f === 'geschnitten' ? F.innen : F.geschnitten;
      return [wahl('Fehler', p.o[0], F[p.f as 'geschnitten' | 'innen'], [
        [andere, 'Schau noch einmal genau hin: Dieser Fehler ist hier nicht drin.'],
        ['Die Trennfuge dürfte in der Bohrung nicht sichtbar sein.', 'Die Trennfuge ist richtig bis zur Schraube gezeichnet.'],
        ['Teil 4 und 5 müssten gleich schraffiert sein.', 'Verschiedene Teile brauchen verschiedene Schraffur. Das ist richtig so.'],
      ])];
    },
    tipps: () => ['Prüfe zuerst die Schraube: geschnitten oder nicht?', 'Prüfe dann das Innengewinde: Wo ist es sichtbar?', 'Prüfe die Schraffur der beiden Teile.'],
    loesung: (p) => [p.f === 'geschnitten' ? 'Die Schraube ist schraffiert. Richtig: Schrauben werden längs nicht geschnitten.' : 'Das Innengewinde ist durch die Schraube gezeichnet. Richtig: Das Aussengewinde verdeckt das Innengewinde.'],
    loesungsbild: () => baugruppe(),
  }),
];
