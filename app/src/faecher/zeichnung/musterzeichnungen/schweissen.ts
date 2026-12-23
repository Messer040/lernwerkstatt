// Paket «Schweissgruppe: Rohrbogen und Hebel» (ids mzs1 …). Vorlage: Normen-Auszug 2022, Kap. 8. Eigene Motive, nichts 1:1.
// Referenz: K1121 (S. 544, Musterblatt für Schweissgruppen), K1100 (S. 563). Symbole und Regeln: NA 3.1.2–3.1.3 (ISO 2553, System A).
// Schweisstoleranzen: NA Tab. 117/1 und 118/1, TB S. 398 (ISO 13920). Prozessnummern: NA Tab. 171/1 (ISO 4063).
import { task, type Begriff, type Formel, type Karte, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  KANTE, KR, NR, ab13920, flansch, flanschKanten, flanschOrte, fuge, halter, kruemmer, liste, muffe, rippe, rohrbogen, tabelle13920,
  type Fuge, type Klasse, type TeilId,
} from './schweissen-bilder';

const os = (n: number) => [...Array(n)].map(() => mische(5));
const src = (s: string) => `nach NA 2022 S. ${s} (eigene Zeichnung)`;

// ---------- Rechnen (auch für Erklärung und Test) ----------
/** Umfang in mm (Nahtlänge ringsum). */
export const umfang = (d: number) => Math.PI * d;
/** Bogenlänge auf der Rohrachse in mm. */
export const bogen = (R: number, a: number) => (2 * Math.PI * R * a) / 360;
/** Anzahl Rohrbogen aus einer Stange 6 m bei Zuschlag 10 mm pro Stück. */
export const stueckAus6m = (L: number) => Math.floor(6000 / (L + 10));
/** Nahtlänge einer Rippe: zwei Schenkel beidseitig, dazu zwei Stirnnähte. */
export const rippeNaht = (l: number, t = 10) => 2 * 2 * l + 2 * t;
/** Einbaumass Dichtfläche – Rohrachse. */
export const einbau = (R: number) => KR.e + KR.l + R;
/** Rippe im Haltewinkel: Länge zwischen den Schenkeln (Blech 3 mm, Spalt je 0,5 mm). */
export const rippeInnen = (A: number) => A - 2 * 3 - 2 * 0.5;
export const nahtEnde = (h: { v: number; n: number; l: number; e: number }) => h.v + h.n * h.l + (h.n - 1) * h.e;

export const PROZ: Record<string, string> = { 11: 'Metall-Lichtbogenschweissen ohne Gasschutz', 12: 'Unterpulverschweissen', 13: 'Metall-Schutzgasschweissen', 14: 'Wolfram-Schutzgasschweissen' };
export const angaben = (proz: string, druck: number) => ['Schweisssymbole ISO 2553', `Schweissverfahren ISO 4063-${proz}`, 'Schweiss-Allgemeintoleranzen ISO 13920-BF', 'Tolerierung ISO 8015', `Betriebsdruck ${druck} bar`];
export const TEILNAME: Record<TeilId, string> = { rohr: 'Rohrbogen', flansch: 'Flansch', rippe: 'Rippe', muffe: 'Muffe', stuetze: 'Stütze', fuss: 'Fussplatte' };
const HINWEIS: Record<TeilId, string> = {
  rohr: 'Der Rohrbogen ist das gebogene Teil mit zwei dünnen Wänden.', flansch: 'Der Flansch ist der Ring mit den Schraubenlöchern.', rippe: 'Rippen sind die Bleche mit den Schrägen zwischen Rohr und Flansch.',
  muffe: 'Die Muffe sitzt links in der Rohrwand und hat ein Gewinde.', stuetze: 'Die Stütze ist das senkrechte Blech unter dem Rohr.', fuss: 'Die Fussplatte liegt ganz unten.',
};
const NAHTNAME: Record<Fuge, string> = { V: 'V-Naht', HV: 'HV-Naht', Y: 'Y-Naht', HY: 'HY-Naht' };
export const nahtS = (p: { art: Fuge; t: number; c: number }) => (p.art.endsWith('Y') ? p.t - p.c : p.t);
export const REIHENFOLGE = 'heften, Rohrnähte, Rippen, Dichtflächen';

export const SCHWEISSEN_KARTE: Karte = { id: 'schweissen', title: 'Schweissgruppe: Rohrbogen und Hebel', ziel: 'Du liest Schweissangaben, rechnest Nahtlängen und ordnest Einzelteile der Gruppe zu.' };

export const SCHWEISSEN_FORMELN: Formel[] = [
  { name: 'Nahtlänge ringsum', f: 'l = π · d', g: 'd = Durchmesser, an dem die Naht liegt (Bohrung im Flansch, Muffe), in mm' },
  { name: 'Rohrbogen, gestreckte Länge', f: 'L = l_1 + 2 · π · R · α : 360° + l_2', g: 'R = Radius der Rohrachse, l_1, l_2 = gerade Stücke, in mm' },
  { name: 'Schweissangabe rechts und links', f: 'links Nahtdicke (a, s) · Symbol · rechts Nahtlänge', g: 'ohne Länge: ganze Länge des Stosses. Stumpfnaht ohne Dicke: durchgeschweisst' },
];

export const SCHWEISSEN_BEGRIFFE: Begriff[] = [
  { wort: 'Schweissbaugruppe', erkl: 'Gruppe aus Einzelteilen, die durch Schweissen untrennbar verbunden sind. Sie wird danach wie ein Einzelteil verwendet.', frage: 'Wie heisst eine Gruppe, deren Teile untrennbar mit Nähten verbunden sind?', bsp: 'Rohrkrümmer mit Flanschen, Rippen und Muffe.', bild: () => kruemmer({ R: 150, nr: NR }) },
  { wort: 'Muffe', erkl: 'Kurzes rundes Anschlussstück mit Innengewinde. Es wird in die Rohrwand eingeschweisst.', frage: 'Wie heisst das runde Anschlussstück mit Innengewinde in der Rohrwand?', bild: () => kruemmer({ R: 150, hell: 'muffe' }) },
  { wort: 'Heften', erkl: 'Teile mit kurzen Nahtpunkten in der richtigen Lage festhalten, bevor richtig geschweisst wird.', frage: 'Wie nennt man das Festhalten der Teile mit kurzen Nahtpunkten vor dem Schweissen?' },
];

export const SCHWEISSEN_TASKS: Task[] = [
  task({
    id: 'mzs1', karte: 'schweissen', stufe: 1, familie: 'bild', title: 'Angaben auf dem Blatt lesen', src: src('544'),
    gen: () => ({ proz: pick(Object.keys(PROZ)), druck: pick([10, 16, 20]), o: os(4) }),
    draw: (p) => liste({ angaben: angaben(p.proz, p.druck) }),
    text: () => 'Das ist die rechte untere Ecke einer Zeichnung. Lies zuerst die Angaben und die Stückliste. Dann weisst du, was auf dem Blatt kommt.',
    asks: (p) => [
      wahl('a) Was für eine Zeichnung ist das?', p.o[0], 'Zeichnung einer Schweissbaugruppe', [
        ['Zeichnung eines Einzelteils', 'Die Stückliste zählt sechs Positionen auf. Ein Einzelteil hat keine Stückliste.'],
        ['Zeichnung eines Gussrohteils', 'Bei Guss stünden Gusstoleranzen und Formschrägen. Hier stehen Schweissangaben.'],
        ['Zeichnung einer Montagegruppe', 'Bei der Montage wird geschraubt und gefügt. Hier stehen nur Schweissangaben und keine Schrauben.'],
      ]),
      wahl('b) Wie verwendet man die fertige Gruppe?', p.o[1], 'wie ein Einzelteil, sie ist untrennbar', [
        ['wie einen Bausatz, sie ist zerlegbar', 'Geschweisste Teile lassen sich nicht zerstörungsfrei trennen.'],
        ['wie ein Rohteil, sie wird vergossen', 'Es wird nichts gegossen. Die Teile sind verschweisst.'],
      ]),
      wahl(`c) Was bedeutet ISO 4063-${p.proz}?`, p.o[2], PROZ[p.proz], Object.keys(PROZ).filter((x) => x !== p.proz).map((x) => [PROZ[x], `Das ist die Nummer ${x}.`] as [string, string])),
      wahl('d) Was sagt der Betriebsdruck dem Schweisser?', p.o[3], 'Die Nähte müssen dicht und fest sein.', [
        ['Die Nähte brauchen so viel Gasdruck.', 'Der Betriebsdruck herrscht später im Rohr. Mit dem Schutzgas hat er nichts zu tun.'],
        ['Die Teile werden so stark gespannt.', 'Die Spannkraft steht nicht auf der Zeichnung. bar ist der Druck im Rohr.'],
      ]),
    ],
    tipps: () => ['Lies zuerst die Angaben oben, dann die Stückliste.', 'Eine Stückliste direkt auf dem Blatt ist bei Schweissgruppen üblich.', 'ISO 4063: 11 bis 15 sind Lichtbogenverfahren. 13 und 14 arbeiten mit Schutzgas.'],
    loesung: (p) => ['a) Schweissangaben und Stückliste mit mehreren Positionen: Schweissbaugruppe.', 'b) Die Teile sind untrennbar. Die Gruppe wird wie ein Einzelteil verwendet.', `c) ${p.proz} = ${PROZ[p.proz]}.`, `d) Im Betrieb steht das Rohr unter ${p.druck} bar. Die Nähte müssen dicht sein und halten.`],
  }),

  task({
    id: 'mzs2', karte: 'schweissen', stufe: 2, familie: 'bild', title: 'Einzelteile der Stückliste zuordnen', src: src('544'),
    gen: () => {
      const r = mischen([4, 5, 6]);
      const nr: Record<TeilId, number> = { rohr: 1, flansch: 2, rippe: 3, muffe: r[0], stuetze: r[1], fuss: r[2] };
      return { nr, n2: pick([2, 4] as const), R: pick([140, 150, 160]), ziel: pick(['muffe', 'stuetze', 'fuss'] as TeilId[]), o: os(2) };
    },
    draw: (p) => kruemmer({ R: p.R, n2: p.n2, nr: p.nr }),
    loesungsbild: (p) => liste({ nr: p.nr, n2: p.n2 }),
    text: () => 'Rohrkrümmer im Schnitt. Neben der Positionsnummer steht in Klammern, wie oft das Teil an dieser Stelle vorkommt. Schreibe die Stückliste.',
    asks: (p) => {
      const id = p.ziel;
      return [
        wahl(`a) Was ist Position ${p.nr[id]}?`, p.o[0], TEILNAME[id], (Object.keys(TEILNAME) as TeilId[]).filter((x) => x !== id).slice(1, 4).map((x) => [TEILNAME[x], `${HINWEIS[x]} Das ist Position ${p.nr[x]}.`] as [string, string])),
        { k: 'b) Menge der Position 3', unit: 'Stück', v: 3 + p.n2, exakt: true },
        { k: 'c) Menge der Position 2', unit: 'Stück', v: 2, exakt: true },
        { k: 'd) Alle Einzelteile zusammen', unit: 'Stück', v: 9 + p.n2, exakt: true },
        wahl('e) Warum haben alle Rippen dieselbe Nummer?', p.o[1], 'Form, Masse und Werkstoff sind gleich.', [
          ['Alle sitzen am gleichen Flansch.', 'Sie sitzen an zwei Flanschen. Der Einbauort spielt für die Positionsnummer keine Rolle.'],
          ['Alle haben die gleiche Nahtlänge.', 'Die Naht gehört nicht zum Einzelteil. Entscheidend ist das Teil selbst.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 1, v: p.n2, msg: 'Das sind nur die Rippen am rechten Flansch. Oben gibt es nochmals 3.' },
      ...(p.n2 === 4 ? [{ ask: 1, v: 3, msg: 'Das sind nur die Rippen oben. Rechts gibt es nochmals 4.' }] : []),
      { ask: 2, v: 1, msg: 'Der Krümmer hat oben und rechts je einen Flansch.' },
      { ask: 3, v: 6, msg: 'Das ist die Anzahl Positionen. Gefragt sind die Stück.' },
    ],
    tipps: () => ['Gleiche Teile bekommen nur eine Positionsnummer.', 'Zähle die Angaben in den Klammern zusammen.', 'Der zweite Flansch hat keine eigene Nummer. Er ist gleich wie der erste.'],
    loesung: (p) => ['Formel: n = n_oben + n_rechts', `a) ${HINWEIS[p.ziel]}`, `b) n = 3 + ${p.n2} = <b>${3 + p.n2}</b> Rippen`, 'c) Oben und rechts je ein Flansch: <b>2</b>', `d) 1 Rohrbogen + 2 Flansche + ${3 + p.n2} Rippen + Muffe + Stütze + Fussplatte = <b>${9 + p.n2}</b> Teile`, 'e) Gleiche Form, gleiche Masse, gleicher Werkstoff: gleiche Position.'],
  }),

  task({
    id: 'mzs3', karte: 'schweissen', stufe: 1, familie: 'bild', title: 'Naht im Flansch: Angabe lesen', src: src('544'),
    gen: () => ({ D: pick([80, 100, 120]), a: pick([3, 4]), o: os(4) }),
    draw: (p) => flansch({ D: p.D, innen: { mass: `a${p.a}`, l: fmt(umfang(p.D + 1), 0) }, nummern: true }),
    text: () => 'Oberer Flansch im Schnitt. Lies die Schweissangabe oben links von links nach rechts.',
    asks: (p) => {
      const L = fmt(umfang(p.D + 1), 0);
      return [
        wahl('a) Welche Naht ist verlangt?', p.o[0], `Kehlnaht mit ${p.a} mm Nahtdicke`, [
          [`Kehlnaht mit ${p.a} mm Schenkellänge`, 'Die Schenkellänge hätte den Buchstaben z. Hier steht a.'],
          [`HV-Naht mit ${p.a} mm Nahtdicke`, 'Das HV-Symbol hat zwei Striche und ist oben offen. Hier steht ein Dreieck.'],
          [`Kehlnaht mit ${p.a} mm Blechdicke`, 'Die Blechdicke steht nicht am Schweisssymbol.'],
        ]),
        wahl('b) Was bedeutet der Kreis am Knick?', p.o[1], 'Die Naht läuft ringsum.', [
          ['Die Naht ist rund gewölbt.', 'Gewölbt wäre ein Bogen über dem Symbol.'],
          ['Die Naht kommt auf der Baustelle.', 'Für die Baustelle steht eine Fahne am Knick.'],
          ['Die Naht ist eine Punktnaht.', 'Bei der Punktnaht steht der Kreis auf der Bezugslinie.'],
        ]),
        wahl(`c) Was bedeutet die Zahl ${L}?`, p.o[2], 'die Länge der Naht in mm', [
          ['der Durchmesser der Naht in mm', `Der Durchmesser ist ${p.D + 1} mm. Rechts vom Symbol steht die Länge.`],
          ['der Abstand zweier Nähte in mm', 'Ein Abstand stünde in Klammern nach der Länge.'],
          ['die Nummer der Naht im Plan', 'Eine Nahtnummer steht nicht an dieser Stelle. Rechts vom Symbol steht die Länge.'],
        ]),
        wahl('d) Wo liegt diese Naht?', p.o[3], 'in der Bohrung, am Rohrende', [
          ['unter dem Flansch, aussen am Rohr', 'Dort liegt eine andere Naht. Folge der Pfeilspitze.'],
          ['oben auf der Dichtfläche', 'Die Dichtfläche bleibt frei. Das Rohr endet tiefer in der Bohrung.'],
        ]),
      ];
    },
    tipps: () => ['Links vom Symbol: Nahtdicke. Rechts vom Symbol: Nahtlänge.', 'a = Höhe des Dreiecks, z = Schenkellänge.', 'Der Pfeil zeigt auf den Stoss. Das Symbol auf der Volllinie gilt für diese Seite.'],
    loesung: (p) => [`a${p.a} und Dreieck: Kehlnaht, Nahtdicke ${p.a} mm.`, 'Kreis am Knick: ringsum.', `${fmt(umfang(p.D + 1), 0)}: Nahtlänge in mm, also der Umfang der Bohrung.`, 'Der Pfeil zeigt in die Bohrung auf das Rohrende. Die Naht ist dort schwarz gezeichnet.'],
  }),

  task({
    id: 'mzs4', karte: 'schweissen', stufe: 2, familie: 'kette', title: 'Nahtlängen aus dem Umfang nachrechnen (Prüfungsstil)', src: src('544'),
    gen: () => ({ D: pick([80, 100, 120]), dm: pick([40, 50, 60]), v: pick([25, 30, 40]) }),
    draw: (p) => flansch({ D: p.D, innen: { mass: 'a3', l: '?' }, aussen: { l: '?' }, dBohrung: `⌀${p.D + 1}` }),
    text: (p) => `Flansch und Rohr sind innen mit einer Kehlnaht und aussen mit einer HV-Naht verbunden. Beide laufen ringsum. Man rechnet beide mit der Bohrung <b>⌀${p.D + 1}</b>. Der Krümmer hat <b>zwei</b> gleiche Flansche.<br>An der runden Muffe steht die Nahtlänge <b>${fmt(umfang(p.dm), 0)}</b>.<br>Schweissgeschwindigkeit: v = ${p.v} cm/min.`,
    asks: (p) => [
      { k: 'a) Nahtlänge l neben dem Symbol', unit: 'mm', v: umfang(p.D + 1), d: 0 },
      { k: 'b) Nahtlänge für beide Flansche zusammen', unit: 'mm', v: 4 * umfang(p.D + 1), d: 0 },
      { k: 'c) Durchmesser d der Muffe', unit: 'mm', v: p.dm, d: 0 },
      { k: 'd) reine Schweisszeit t für b)', unit: 'min', v: (4 * umfang(p.D + 1)) / (p.v * 10), d: 2 },
    ],
    fehler: (p) => {
      const U = umfang(p.D + 1);
      return [
        { ask: 0, v: U * 2, msg: 'Du hast den Durchmesser als Radius genommen. Umfang = π · d.' },
        { ask: 1, v: 2 * U, msg: 'Pro Flansch gibt es zwei Nähte, innen und aussen. Bei zwei Flanschen sind es vier.' },
        { ask: 3, v: (4 * U) / p.v, msg: 'Einheiten: v in cm/min ergibt mal 10 mm/min.' },
      ];
    },
    tipps: () => ['Eine Naht ringsum ist so lang wie der Umfang: l = π · d.', 'Zähle die Nähte: innen und aussen, an zwei Flanschen.', 'Rückwärts: d = l : π. Zeit: t = L : v, beides in mm.'],
    loesung: (p) => {
      const U = umfang(p.D + 1), L = 4 * U;
      return ['l = π · d', `a) l = π · ${p.D + 1} mm = <b>${fmt(U, 0)} mm</b>`, `b) L = 2 · 2 · ${fmt(U, 1)} mm = <b>${fmt(L, 0)} mm</b>`, `c) d = l : π = ${fmt(umfang(p.dm), 0)} mm : π = <b>${p.dm} mm</b>`, `d) t = L : v = ${fmt(L, 0)} mm : ${p.v * 10} mm/min = <b>${fmt(L / (p.v * 10), 2)} min</b>`];
    },
  }),

  task({
    id: 'mzs5', karte: 'schweissen', stufe: 2, familie: 'bild', title: 'Muffe: Schweissangabe und Toleranzrahmen', src: src('544'),
    gen: () => ({ d: pick([40, 44]), tol: pick(['0,3', '0,5', '0,8']), o: os(5) }),
    draw: (p) => muffe({ d: p.d, l: fmt(umfang(p.d), 0), tol: p.tol }),
    text: () => 'Die Muffe sitzt in einer Öffnung der Rohrwand. Lies die Schweissangabe unten und den Toleranzrahmen links.',
    asks: (p) => [
      wahl('a) Welche Naht ist es?', p.o[0], 'HV-Naht: nur ein Teil ist angeschrägt', [
        ['V-Naht: beide Teile sind angeschrägt', 'Beim V-Symbol sind beide Striche schräg. Hier ist einer senkrecht.'],
        ['HY-Naht: ein Teil, unten mit Steg', 'Beim HY-Symbol beginnt der schräge Strich erst weiter oben.'],
        ['Kehlnaht: kein Teil ist angeschrägt', 'Die Kehlnaht hat ein geschlossenes Dreieck als Symbol.'],
      ]),
      wahl('b) Was bedeutet der Bogen über dem Symbol?', p.o[1], 'Nahtoberfläche gewölbt (konvex)', [
        ['Nahtoberfläche hohl (konkav)', 'Bei hohl ist der Bogen nach unten gewölbt, wie eine Schale.'],
        ['Nahtoberfläche flach bearbeitet', 'Bei flach steht ein gerader Strich über dem Symbol.'],
      ]),
      wahl('c) Was bedeutet der Halbkreis unter der Linie?', p.o[2], 'Gegenlage auf der Innenseite', [
        ['Naht läuft ringsum um die Muffe', 'Ringsum ist der ganze Kreis am Knick.'],
        ['Kehlnaht auf der Innenseite', 'Eine Kehlnaht innen hätte ein Dreieck an der Strichlinie.'],
        ['Hohle Naht auf der Aussenseite', 'Die Oberfläche der Aussenseite steht über dem Symbol.'],
      ]),
      wahl('d) Welches Teil ist angeschrägt?', p.o[3], 'die Rohrwand rund um die Öffnung', [
        ['die Muffe an ihrem Aussenmantel', 'Der Mantel der Muffe läuft gerade durch. Die Pfeillinie zeigt auf die Rohrwand.'],
        ['der Flansch an seiner Bohrung', 'Der Flansch ist an dieser Naht nicht beteiligt.'],
      ]),
      wahl(`e) Was verlangt der Toleranzrahmen?`, p.o[4], `Stirnfläche der Muffe auf ${p.tol} mm rechtwinklig zu A`, [
        [`Achse der Muffe auf ${p.tol} mm rechtwinklig zu A`, 'Der Pfeil zeigt auf die Fläche, nicht auf die Masslinie eines Durchmessers. Es geht um die Fläche.'],
        [`Stirnfläche der Muffe auf ${p.tol} mm parallel zu A`, 'Parallel wären zwei schräge Striche. Das Symbol zeigt einen rechten Winkel.'],
        [`Fläche A auf ${p.tol} mm rechtwinklig zur Muffe`, 'A ist der Bezug. Toleriert ist die Fläche, auf die der Pfeil zeigt.'],
      ]),
    ],
    tipps: () => ['Schau die beiden Striche des Symbols einzeln an.', 'Über dem Symbol steht die Form der Oberfläche. Unter der Linie steht die Rückseite.', 'A ist die Dichtfläche des oberen Flansches.'],
    loesung: (p) => ['a) Ein Strich senkrecht, einer schräg: HV-Naht.', 'b) Bogen nach oben: gewölbt (konvex).', 'c) Halbkreis auf der Gegenseite: Gegenlage. Von innen wird eine Lage geschweisst.', 'd) Die Pfeillinie zeigt auf das angeschrägte Teil, hier die Rohrwand.', `e) Die Stirnfläche liegt zwischen zwei parallelen Ebenen mit ${p.tol} mm Abstand. Beide stehen rechtwinklig zu A.`],
    loesungsbild: (p) => muffe({ d: p.d, l: fmt(umfang(p.d), 0), tol: p.tol, zone: true }),
  }),

  task({
    id: 'mzs6', karte: 'schweissen', stufe: 2, familie: 'umgekehrt', title: 'Nahtquerschnitt: welches Symbol gehört dazu?', src: src('544'),
    gen: () => ({ art: pick(['V', 'HV', 'Y', 'HY'] as Fuge[]), t: pick([8, 10, 12]), c: pick([2, 3]), reihe: mischen(['V', 'HV', 'Y', 'HY'] as Fuge[]), o: os(2) }),
    draw: (p) => fuge({ art: p.art, t: p.t, c: p.c, reihe: p.reihe }),
    loesungsbild: (p) => fuge({ art: p.art, t: p.t, c: p.c, reihe: p.reihe, richtig: p.art, zeigeS: `s = ${nahtS(p)}` }),
    text: () => 'Oben liegt der Stoss im Schnitt. Die Naht ist wie auf der Zeichnung schwarz gefüllt.',
    asks: (p) => [
      { kind: 'choice' as const, k: 'a) Symbol', opts: ['A', 'B', 'C', 'D'], a: p.reihe.indexOf(p.art), why: p.reihe.map((x, i) => (x === p.art ? undefined : `${'ABCD'[i]} ist die ${NAHTNAME[x]}. ${x.startsWith('H') !== p.art.startsWith('H') ? 'Zähle die schrägen Kanten.' : 'Prüfe, ob unten ein Steg bleibt.'}`)) },
      { k: 'b) Nahtdicke s', unit: 'mm', v: nahtS(p), exakt: true },
      wahl('c) Links von einem V-Symbol steht keine Zahl. Was gilt?', p.o[0], 'Die Naht ist durchzuschweissen.', [
        ['Die Nahtdicke ist frei wählbar.', 'Ohne Zahl gilt bei Stumpfnähten: ganz durchschweissen.'],
        ['Die Naht ist nur zu heften.', 'Heftnähte haben ein eigenes Symbol ohne Nahtart.'],
        ['Die Nahtdicke ist immer 5 mm.', 'Einen solchen festen Wert gibt es nicht.'],
      ]),
    ],
    fehler: (p) => (p.art.endsWith('Y') ? [{ ask: 1, v: p.t, msg: 'Unten bleibt ein Steg ungeschweisst. Zieh ihn von der Blechdicke ab.' }, { ask: 1, v: p.c, msg: 'Das ist der Steg. Gefragt ist die Dicke der schwarzen Naht.' }] : []),
    tipps: () => ['Wie viele Kanten sind schräg: eine oder zwei?', 'Bleibt unten ein gerades Stück ohne Naht? Dann hat das Symbol einen Steg.', 's = Nahtdicke von der Oberfläche bis zum Nahtgrund.'],
    loesung: (p) => [p.art.endsWith('Y') ? 's = t − c' : 's = t', `a) ${p.art.startsWith('H') ? 'Eine Kante' : 'Beide Kanten'} schräg, ${p.art.endsWith('Y') ? 'unten bleibt ein Steg' : 'ohne Steg'}: <b>${NAHTNAME[p.art]}</b>, Bild ${'ABCD'[p.reihe.indexOf(p.art)]}.`, p.art.endsWith('Y') ? `b) s = ${p.t} mm − ${p.c} mm = <b>${p.t - p.c} mm</b>` : `b) Die Naht geht durch: s = t = <b>${p.t} mm</b>`, 'c) Stumpfnaht ohne Zahl links: durchschweissen.'],
  }),

  task({
    id: 'mzs7', karte: 'schweissen', stufe: 3, familie: 'kette', title: 'Schweisslänge aller Rippen (Prüfungsstil)', src: src('544'), knobel: true,
    gen: () => ({ b: pick([50, 60, 70]), c: pick([10, 12, 15]), n: pick([6, 7, 8]), o: os(2) }),
    draw: (p) => rippe({ b: p.b, c: p.c }),
    loesungsbild: (p) => rippe({ b: p.b, c: p.c, l: String(p.b - p.c), hervor: 'schenkel' }),
    text: (p) => `Die Rippe (Blech 10 mm dick) sitzt in der Ecke zwischen Flansch und Rohr. An beiden Schenkeln liegt eine Kehlnaht <b>auf beiden Seiten</b>. An den zwei Enden liegt je eine Stirnnaht mit 10 mm. Der Krümmer hat <b>${p.n} gleiche Rippen</b>.`,
    asks: (p) => {
      const l = p.b - p.c;
      return [
        { k: 'a) Nahtlänge l an einem Schenkel (Zahl beim «?»)', unit: 'mm', v: l, exakt: true },
        { k: 'b) Nahtlänge einer Rippe', unit: 'mm', v: rippeNaht(l), exakt: true },
        { k: 'c) Nahtlänge aller Rippen', unit: 'm', v: (p.n * rippeNaht(l)) / 1000, d: 2 },
        wahl('d) Wozu dient die Schräge in der inneren Ecke?', p.o[0], 'Sie macht Platz für die Rohrnaht.', [
          ['Sie macht die Rippe steifer.', 'Weniger Material macht nicht steifer. Schau, was in der Ecke schon liegt.'],
          ['Sie dient als Bezug beim Messen.', 'Eine Schräge ist kein Bezug. Schau, was in der Ecke schon liegt.'],
          ['Sie zeigt die Einbaulage an.', 'Die Rippe ist symmetrisch. Schau, was in der Ecke schon liegt.'],
        ]),
      ];
    },
    fehler: (p) => {
      const l = p.b - p.c;
      return [
        { ask: 0, v: p.b, msg: 'An der Schräge berührt die Rippe den Flansch nicht. Zieh sie ab.' },
        { ask: 1, v: 2 * l + 20, msg: 'Das Dreieck steht oben und unten: Die Naht liegt auf beiden Seiten der Rippe. Also 2 Schenkel mal 2 Seiten.' },
        { ask: 1, v: 4 * l, msg: 'Die zwei Stirnnähte mit je 10 mm fehlen.' },
      ];
    },
    tipps: () => ['Geschweisst wird nur, wo die Rippe anliegt.', 'Zwei Schenkel, je zwei Seiten, dazu zwei Stirnnähte.', '1000 mm = 1 m.'],
    loesung: (p) => {
      const l = p.b - p.c, L = rippeNaht(l);
      return ['l = b − c', `a) l = ${p.b} mm − ${p.c} mm = <b>${l} mm</b>`, `b) L = 2 · 2 · ${l} mm + 2 · 10 mm = <b>${L} mm</b>`, `c) ${p.n} · ${L} mm = ${p.n * L} mm = <b>${fmt((p.n * L) / 1000, 2)} m</b>`, 'd) In der Ecke liegt schon die HV-Naht zwischen Rohr und Flansch. Die Rippe darf nicht darauf aufsitzen.'];
    },
  }),

  task({
    id: 'mzs8', karte: 'schweissen', stufe: 2, familie: 'rechnen', title: 'Rohrbogen: gestreckte Länge', src: src('544'),
    gen: () => ({ R: pick([150, 200, 250]), alpha: pick([30, 45, 60, 90]), l1: pick([80, 100, 120]), l2: pick([60, 70, 90]), o: os(1) }),
    draw: (p) => rohrbogen({ ...p, D: 100, bogen: '(?)' }),
    loesungsbild: (p) => rohrbogen({ ...p, D: 100, bogen: `(${fmt(bogen(p.R, p.alpha), 1)})`, hervor: 'bogen' }),
    text: () => 'Position 1 ist als Einzelteil auf dem Gruppenblatt gezeichnet. Das Rohr wird gerade abgelängt und dann gebogen. Die Länge der Rohrachse bleibt dabei gleich (Annahme). Für den Sägeschnitt rechnet man 10 mm pro Stück.',
    asks: (p) => {
      const B = bogen(p.R, p.alpha), L = B + p.l1 + p.l2;
      return [
        { k: 'a) Bogenlänge auf der Achse', unit: 'mm', v: B, d: 1 },
        { k: 'b) Gestreckte Länge L', unit: 'mm', v: L, d: 1 },
        { k: 'c) Rohrbogen aus einer Stange von 6 m', unit: 'Stück', v: stueckAus6m(L), exakt: true },
        wahl('d) Warum steht die Bogenlänge in Klammern?', p.o[0], 'Sie folgt aus R und Winkel: Hilfsmass.', [
          ['Sie ist nur ungefähr: Schätzmass.', 'Der Wert ist gerechnet. Klammern heissen nicht «ungefähr».'],
          ['Sie wird genau geprüft: Prüfmass.', 'Ein Prüfmass hat einen Rahmen mit runden Enden.'],
          ['Sie ist theoretisch genau: TED.', 'Ein theoretisch genaues Mass steht in einem rechteckigen Rahmen.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: bogen(p.R + 50, p.alpha), msg: 'Du hast mit dem äusseren Radius gerechnet. R gilt für die Rohrachse.' },
      { ask: 0, v: bogen(p.R, p.alpha) / 2, msg: 'Der Umfang ist 2 · π · R, nicht π · R.' },
      { ask: 1, v: bogen(p.R, p.alpha) + p.l1, msg: 'Es gibt zwei gerade Stücke, vor und nach dem Bogen.' },
    ],
    tipps: () => ['Welcher Teil eines ganzen Kreises ist der Bogen? α : 360°.', 'R geht bis zur Strichpunktlinie, also zur Rohrachse.', 'Stückzahl immer abrunden.'],
    loesung: (p) => {
      const B = bogen(p.R, p.alpha), L = B + p.l1 + p.l2;
      return ['L_B = 2 · π · R · α : 360°', `a) L_B = 2 · π · ${p.R} mm · ${p.alpha}° : 360° = <b>${fmt(B, 1)} mm</b>`, `b) L = ${p.l1} mm + ${fmt(B, 1)} mm + ${p.l2} mm = <b>${fmt(L, 1)} mm</b>`, `c) 6000 mm : ${fmt(L + 10, 1)} mm = ${fmt(6000 / (L + 10), 2)}, also <b>${stueckAus6m(L)} Stück</b>`, 'd) R und α legen den Bogen schon fest. Die Länge ist nur eine Hilfe zum Ablängen.'];
    },
  }),

  task({
    id: 'mzs9', karte: 'schweissen', stufe: 2, familie: 'kette', title: 'Hilfsmass in Klammern nachrechnen', src: src('544'),
    gen: () => { const R = pick([140, 150, 160]); return { R, neu: einbau(R) + pick([10, 15, 20, 30]), o: os(2) }; },
    draw: (p) => kruemmer({ R: p.R, masse: { senkrecht: '(?)', gerade: String(KR.l), e: String(KR.e), r: `R${p.R}` } }),
    loesungsbild: (p) => kruemmer({ R: p.R, masse: { senkrecht: `(${einbau(p.R)})`, gerade: String(KR.l), e: String(KR.e), r: `R${p.R}` } }),
    text: (p) => `Gesucht ist das Mass von der oberen Dichtfläche bis zur waagrechten Rohrachse. Es steht als Hilfsmass in Klammern.<br>Ein Kunde braucht stattdessen <b>${p.neu} mm</b>. Rücksprung und gerades Stück bleiben gleich.`,
    asks: (p) => [
      { k: 'a) Mass beim «?»', unit: 'mm', v: einbau(p.R), exakt: true },
      wahl('b) Was gilt für ein Mass in Klammern?', p.o[0], 'Es informiert nur und wird nicht geprüft.', [
        ['Es ist besonders wichtig und wird geprüft.', 'Wichtige Masse bekommen eine Toleranz, keine Klammern.'],
        ['Es gilt nur für das Rohteil vor dem Schweissen.', 'Klammern sagen nichts über Rohteil oder Fertigteil.'],
        ['Es ist nicht massstäblich gezeichnet.', 'Nicht massstäbliche Masse sind unterstrichen.'],
      ]),
      wahl('c) Warum trägt man es nicht ohne Klammern ein?', p.o[1], 'Die Masskette wäre überbestimmt.', [
        ['Die Zahl wäre dann nicht lesbar.', 'Mit Lesbarkeit haben die Klammern nichts zu tun.'],
        ['Die Naht wäre dann nicht messbar.', 'Das Mass betrifft die Lage der Achse, nicht die Naht.'],
      ]),
      { k: 'd) Radius R für den Kunden', unit: 'mm', v: p.neu - KR.e - KR.l, exakt: true },
    ],
    fehler: (p) => [
      { ask: 0, v: KR.l + p.R, msg: 'Der Rücksprung des Rohrs von 8 mm fehlt. Gemessen wird ab der Dichtfläche.' },
      { ask: 0, v: einbau(p.R) + 50, msg: 'Gesucht ist das Mass bis zur Rohrachse, nicht bis zur Aussenwand.' },
      { ask: 3, v: p.neu - KR.l, msg: 'Zieh auch den Rücksprung von 8 mm ab.' },
    ],
    tipps: () => ['Geh von der Dichtfläche nach unten: Rücksprung, gerades Stück, Bogen.', 'Der 90°-Bogen führt die Achse um genau R nach unten.', 'Für d) stellst du die Summe nach R um.'],
    loesung: (p) => ['H = e + l + R', `a) H = ${KR.e} + ${KR.l} + ${p.R} = <b>${einbau(p.R)} mm</b>`, 'b) Hilfsmass: nur Information, ohne Toleranz.', 'c) e, l und R legen die Achse schon fest. Ein weiteres Mass würde widersprechen können.', `d) R = H − e − l = ${p.neu} − ${KR.e} − ${KR.l} = <b>${p.neu - KR.e - KR.l} mm</b>`],
  }),

  task({
    id: 'mzs10', karte: 'schweissen', stufe: 2, familie: 'rechnen', title: 'Schweiss-Allgemeintoleranz am Krümmer prüfen', src: `${src('544')}, TB S. 398`,
    gen: () => {
      const kl = pick(['B', 'C'] as Klasse[]), g = ab13920(50, kl), art = pick(['ok', 'gross', 'klein'] as const);
      return { R: pick([140, 150, 160]), kl, art, ist: 50 + (art === 'ok' ? pick([-1, 1]) * (g - 0.5) : art === 'gross' ? g + 0.5 : -g - 0.5), o: os(3) };
    },
    draw: (p) => kruemmer({ R: p.R, masse: { senkrecht: String(einbau(p.R)), muffe: '50' }, bezugA: false }),
    loesungsbild: (p) => tabelle13920({ hervor: [p.kl, einbau(p.R)] }),
    text: (p) => `Über dem Schriftfeld steht <b>Schweiss-Allgemeintoleranzen ISO 13920-${p.kl}F</b>. Nimm die Werte aus dem Tabellenbuch.<br>Die Muffe sitzt gemessen bei <b>${fmt(p.ist, 1)} mm</b> (Nennmass 50).`,
    asks: (p) => {
      const g = ab13920(50, p.kl), T: Record<string, string> = { ok: 'in Ordnung, in der Toleranz', gross: 'nicht in Ordnung, zu gross', klein: 'nicht in Ordnung, zu klein' };
      const E = einbau(p.R), G = ab13920(E, p.kl);
      return [
        { k: `a) Grenzabmass ± für das Mass ${E}`, unit: 'mm', v: G, exakt: true },
        { k: `b) Höchstmass zum Mass ${E}`, unit: 'mm', v: E + G, exakt: true },
        wahl('c) Lage der Muffe', p.o[0], T[p.art], (['ok', 'gross', 'klein'] as const).filter((x) => x !== p.art).map((x) => [T[x], `Erlaubt sind ${50 - g} bis ${50 + g} mm. Gemessen sind ${fmt(p.ist, 1)} mm.`] as [string, string])),
        wahl('d) Wofür steht der Buchstabe F?', p.o[1], 'Geradheit, Ebenheit und Parallelität', [
          ['Längenmasse und Winkelmasse', `Dafür steht der erste Buchstabe, hier ${p.kl}.`],
          ['Nahtdicke und Nahtlänge der Nähte', 'Die Nahtmasse stehen am Schweisssymbol.'],
          ['Rauheit und Welligkeit der Nähte', 'Oberflächen regelt ISO 13920 nicht.'],
        ]),
        wahl('e) Für welche Masse gilt diese Angabe nicht?', p.o[2], 'nach dem Schweissen bearbeitete Masse', [
          ['alle Masse über 200 mm Länge', 'Die Tabelle geht viel weiter als 200 mm.'],
          ['Masse zwischen zwei geschweissten Teilen', 'Genau dafür ist die Norm gemacht.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: einbau(p.R) - ab13920(einbau(p.R), p.kl), msg: 'Das ist das Mindestmass. Für das Höchstmass zählst du das Grenzabmass dazu.' }],
    tipps: () => ['Erster Buchstabe (A bis D): Längen und Winkel. Zweiter Buchstabe (E bis H): Form und Lage.', 'Suche zuerst die Spalte mit dem Nennmassbereich, dann die Zeile mit der Klasse.', 'Höchstmass = Nennmass + Grenzabmass.'],
    loesung: (p) => {
      const E = einbau(p.R), G = ab13920(E, p.kl), g = ab13920(50, p.kl);
      return ['G_o = N + Grenzabmass', `a) Klasse ${p.kl}, über 120 bis 400 mm: <b>±${G} mm</b>`, `b) G_o = ${E} mm + ${G} mm = <b>${E + G} mm</b>`, `c) Klasse ${p.kl}, über 30 bis 120 mm: ±${g} mm, also ${50 - g} bis ${50 + g} mm. Gemessen ${fmt(p.ist, 1)} mm: ${p.art === 'ok' ? '<b>in Ordnung</b>' : `<b>zu ${p.art}</b>`}.`, 'd) F (aus E bis H) gilt für Geradheit, Ebenheit und Parallelität.', 'e) Bearbeitete Masse brauchen eine eigene Toleranz oder eine andere Allgemeintoleranz.'];
    },
  }),

  task({
    id: 'mzs11', karte: 'schweissen', stufe: 2, familie: 'fehler', title: 'Schweissteil im Schnitt: drei Fehler', src: src('544'),
    gen: () => ({ D: pick([90, 100, 110]) }),
    text: () => 'Im Schnitt durch Flansch, Rohr und Rippen sind <b>3 Fehler</b>. Tippe sie an und wähle den Grund.',
    asks: (p) => {
      const { yt, yu, x, r } = flanschOrte(p.D), L = fmt(umfang(p.D + 1), 0);
      return [{
        kind: 'fehlerbild' as const, k: 'Fehler antippen',
        basis: () => flansch({ D: p.D, rippen: true, innen: { mass: 'a3', l: L }, falsch: { schraffur: true, leer: true, tausch: true } }),
        korrigiert: () => flansch({ D: p.D, rippen: true, innen: { mass: 'a3', l: L } }),
        gruende: ['Rippen längs nicht schraffieren', 'Nähte im Schnitt schwarz füllen', 'Nahtdicke steht links vom Symbol', 'Strichlinie fehlt an der Angabe', 'Mittellinie fehlt am Rohr'],
        stellen: [
          { id: 'rl', name: 'Rippe links', x: x(-r - 22), y: yu + 44, fehler: true, grund: 0, msg: 'Die Schnittebene liegt längs in der Rippe. Rippen werden dann nicht schraffiert.' },
          { id: 'rr', name: 'Rippe rechts', x: x(r + 22), y: yu + 48, msg: 'Die Rippe ist längs getroffen und bleibt weiss: richtig.' },
          { id: 'nr', name: 'Naht aussen rechts', x: x(r + 3), y: yu - 5, r: 20, fehler: true, grund: 1, msg: 'Der Nahtquerschnitt ist nur umrandet. Im Schnitt ist er schwarz gefüllt.' },
          { id: 'nl', name: 'Naht aussen links', x: x(-r - 3), y: yu - 5, r: 20, msg: 'Der Nahtquerschnitt ist schwarz: richtig.' },
          { id: 'an', name: 'Schweissangabe', x: 60, y: 50, x2: 160, y2: 50, fehler: true, grund: 2, msg: `Links vom Symbol steht die Dicke a3, rechts die Länge ${L}.` },
          { id: 'ri', name: 'Kreis am Knick', x: 190, y: 66, r: 20, msg: 'Der Kreis heisst ringsum: richtig bei Rohr und Flansch.' },
          { id: 'ml', name: 'Mittellinie Rohr', x: 320, y: yu + 60, x2: 320, y2: yu + 130, msg: 'Schmale Strichpunktlinie in der Rohrachse: richtig.' },
          { id: 'fr', name: 'Schraffur Flansch rechts', x: x(r + 55), y: yt + 20, r: 20, msg: 'Der Flansch ist geschnitten und unter 45° schraffiert: richtig.' },
          { id: 'fl', name: 'Schraffur Flansch links', x: x(-r - 55), y: yt + 20, r: 20, msg: 'Der Flansch ist geschnitten und unter 45° schraffiert: richtig.' },
        ],
      }];
    },
    tipps: () => ['Vergleiche links und rechts. Der Schnitt müsste symmetrisch sein.', 'Rippen, Wellen und Normteile werden längs nicht geschnitten gezeichnet.', 'Lies die Schweissangabe laut: Dicke, Symbol, Länge.'],
    loesung: () => ['Die linke Rippe ist längs geschnitten und darf nicht schraffiert sein.', 'Die Naht aussen rechts muss schwarz gefüllt sein.', 'In der Schweissangabe sind Nahtdicke und Nahtlänge vertauscht.'],
  }),

  task({
    id: 'mzs12', karte: 'schweissen', stufe: 2, familie: 'bild', title: 'Flansch und Rohr: Kanten ergänzen', src: src('544'),
    gen: () => ({}),
    text: () => 'Flansch und Rohr im Schnitt, noch ohne Nähte. Die Schweissfuge ist weggelassen. Über der offenen Bohrung <b>fehlen zwei Kanten</b>. Tippe je zwei Punkte an.',
    asks: () => {
      const { xb, xi, xa, yt, y0, yu, yb } = KANTE, L = (d: number) => 320 - d, R = (d: number) => 320 + d;
      return [{
        kind: 'kanten' as const, k: 'Fehlende Kanten zeichnen', basis: () => flanschKanten(false),
        punkte: [[L(xb), yt], [R(xb), yt], [L(xi), y0], [R(xi), y0], [L(xi), yu], [R(xi), yu], [L(xa), yt], [R(xa), yt], [L(xi), yb], [R(xi), yb]] as [number, number][],
        soll: [
          { name: 'Kante der Dichtfläche', von: [L(xb), yt] as [number, number], bis: [R(xb), yt] as [number, number], warum: 'Hinter der Schnittebene siehst du den hinteren Rand der Flanschbohrung.' },
          { name: 'Kante am Rohrende', von: [L(xi), y0] as [number, number], bis: [R(xi), y0] as [number, number], warum: 'Hinter der Schnittebene siehst du den hinteren Rand des Rohrendes.' },
        ],
        vorhanden: [[L(xa), yt, L(xb), yt], [R(xb), yt, R(xa), yt], [L(xi), y0, L(xi), yu], [R(xi), y0, R(xi), yu], [L(xi), yu, L(xi), yb], [R(xi), yu, R(xi), yb], [L(xi), yb, R(xi), yb]] as [number, number, number, number][],
      }];
    },
    tipps: () => ['Stell dir vor, die vordere Hälfte ist weg. Was siehst du in der Bohrung?', 'An jeder Stirnfläche läuft eine Kante über die offene Bohrung.', 'Die Unterseite des Flansches liegt ausserhalb des Rohrs. Innen siehst du sie nicht.'],
    loesung: () => ['Oben: Rand der Flanschbohrung in der Dichtfläche, quer über die Bohrung.', 'Darunter: Rand des Rohrendes, quer über den Innendurchmesser.', 'Die Unterseite des Flansches ist vom Rohr verdeckt. Dort gibt es innen keine Kante.'],
  }),

  task({
    id: 'mzs13', karte: 'schweissen', stufe: 3, familie: 'kette', title: 'Haltewinkel: Hat die Naht Platz? (Prüfungsstil)', src: src('563'),
    gen: () => {
      const n = pick([2, 3]);
      return { A: pick([180, 200]), hl: 26, hr: 52, n, l: pick([10, 15]), e: n === 2 ? pick([80, 90, 100]) : pick([40, 45, 50]), v: pick([15, 20]), o: os(2) };
    },
    draw: (p) => halter(p),
    loesungsbild: (p) => halter({ ...p, zeigeEnde: String(nahtEnde(p)) }),
    text: () => 'Das gebogene Blech (1) und die Rippe (2) sind beide <b>3 mm</b> dick. Auf jeder Seite bleibt ein Spalt von 0,5 mm. Unten ist die Rippe mit einer unterbrochenen Kehlnaht angeschweisst.',
    asks: (p) => {
      const L = rippeInnen(p.A), E = nahtEnde(p);
      return [
        { k: 'a) Länge der Rippe', unit: 'mm', v: L, exakt: true },
        { k: 'b) Vom linken Rippenende bis zum Ende der letzten Naht', unit: 'mm', v: E, exakt: true },
        { k: 'c) Freies Stück bis zum rechten Rippenende', unit: 'mm', v: L - E, exakt: true },
        { k: 'd) Geschweisste Länge unten', unit: 'mm', v: p.n * p.l, exakt: true },
        wahl('e) Warum schweisst man hier nicht durchgehend?', p.o[0], 'Weniger Wärme: Das Blech verzieht sich weniger.', [
          ['Weniger Wärme: Das Blech wird dadurch härter.', 'Die Härte ist hier nicht der Grund. Dünnes Blech wirft sich durch die Wärme.'],
          ['Weniger Naht: Die Verbindung wird dadurch dichter.', 'Eine unterbrochene Naht ist nicht dicht.'],
        ]),
        wahl('f) Was bedeutet (0,5)?', p.o[1], 'Hilfsmass: Es ergibt sich aus den Einzelteilen.', [
          ['Toleranz: Der Spalt darf 0,5 mm schwanken.', 'Eine Toleranz stünde mit ± oder als Abmass am Mass.'],
          ['Nahtabstand: Zwischen zwei Nähten sind 0,5 mm.', 'Der Nahtabstand steht in der Schweissangabe unten.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.A - 6, msg: 'Die beiden Spalte von je 0,5 mm fehlen.' },
      { ask: 0, v: p.A - 1, msg: 'Zieh auch die beiden Blechdicken von je 3 mm ab.' },
      { ask: 1, v: nahtEnde(p) + p.e, msg: `Zwischen ${p.n} Nähten liegt der Abstand nur ${p.n - 1}-mal.` },
      { ask: 3, v: p.n * p.l + (p.n - 1) * p.e, msg: 'Der Abstand in Klammern ist nicht geschweisst.' },
    ],
    tipps: () => ['Rippe = Aussenmass minus zwei Bleche minus zwei Spalte.', 'n × l (e): Anzahl, Länge einer Naht, Abstand dazwischen.', 'Zwischen n Nähten liegen n − 1 Abstände.'],
    loesung: (p) => {
      const L = rippeInnen(p.A), E = nahtEnde(p);
      return ['Formel ohne Zahlen: E = v + n · l + (n − 1) · e', `a) ${p.A} − 2 · 3 − 2 · 0,5 = <b>${L} mm</b>`, `b) E = ${p.v} + ${p.n} · ${p.l} + ${p.n - 1} · ${p.e} = <b>${E} mm</b>`, `c) ${L} − ${E} = <b>${L - E} mm</b>. Die Naht hat Platz.`, `d) ${p.n} · ${p.l} = <b>${p.n * p.l} mm</b>`, 'e) Dünnes Blech verzieht sich beim Schweissen stark. Kurze Nähte bringen weniger Wärme ein.', 'f) Der Spalt folgt aus Biegeteil und Rippe. Er ist kein eigenes Prüfmass.'];
    },
  }),

  task({
    id: 'mzs14', karte: 'schweissen', stufe: 3, familie: 'begruenden', title: 'In welcher Reihenfolge wird geschweisst?', src: `${src('544')}, eigene Überlegung zur Fertigung`,
    gen: () => ({ D: pick([90, 100, 110]), o: os(4) }),
    draw: (p) => flansch({ D: p.D, rippen: true, nummern: true }),
    text: () => 'Die Rohrnähte zwischen Rohr (1) und Flansch (2) laufen ringsum. Die Rippen (3) sitzen in der Ecke darunter. <b>Annahme:</b> Die Dichtflächen haben eine Zugabe und werden noch gefräst oder gedreht.',
    asks: (p) => [
      wahl('a) Was machst du zuerst?', p.o[0], 'Teile ausrichten und heften', [
        ['Rippen fertig anschweissen', 'Dann ist die Rohrnaht verdeckt, und die Lage ist noch nicht gesichert.'],
        ['Eine Naht ganz durchziehen', 'Ohne Heftpunkte zieht die erste Naht den Flansch schief.'],
      ]),
      wahl('b) Welche Reihenfolge ist sinnvoll?', p.o[1], REIHENFOLGE, [
        ['heften, Rippen, Rohrnähte, Dichtflächen', 'Mit Rippen kommt man an die Rohrnaht aussen nicht mehr ringsum heran.'],
        ['heften, Dichtflächen, Rohrnähte, Rippen', 'Beim Schweissen verzieht sich der Flansch. Die fertige Dichtfläche wäre wieder krumm.'],
        ['Dichtflächen, heften, Rippen, Rohrnähte', 'Die Dichtfläche verzieht sich, und die Rippen verdecken die Rohrnaht.'],
      ]),
      wahl('c) Welches Merkmal der Zeichnung zeigt dir einen Teil der Reihenfolge?', p.o[2], 'die Schräge in der inneren Ecke der Rippe', [
        ['die Nummer der Rippe in der Stückliste', 'Die Positionsnummer sagt nichts über die Reihenfolge.'],
        ['die fehlende Schraffur in der Rippe', 'Die Schraffur fehlt, weil die Rippe längs getroffen ist.'],
        ['die schwarze Füllung der Nähte', 'Alle Nähte sind im Schnitt schwarz, egal wann sie entstehen.'],
      ]),
      wahl('d) Wie schweisst du die Rippen, damit wenig Verzug entsteht?', p.o[3], 'abwechselnd auf gegenüberliegenden Seiten', [
        ['der Reihe nach rund um das Rohr herum', 'So zieht die Wärme immer auf die gleiche Seite. Der Flansch wird schief.'],
        ['zuerst alle Nähte auf der gleichen Seite', 'Einseitige Wärme zieht das Teil auf diese Seite.'],
      ]),
    ],
    tipps: () => ['Welche Naht ist am Schluss nicht mehr zugänglich?', 'Schweissen bringt Wärme, Wärme gibt Verzug.', 'Genaue Flächen kommen darum nach dem Schweissen.'],
    loesung: () => ['a) Ausrichten und heften: Die Lage stimmt und bleibt.', `b) ${REIHENFOLGE}.`, 'c) Die Schräge an der Rippe lässt Platz für die fertige Rohrnaht.', 'd) Abwechselnd gegenüber: Die Spannungen gleichen sich zum Teil aus.', 'In Betrieben steht die Schweissfolge in einem Schweissplan.'],
  }),
];
