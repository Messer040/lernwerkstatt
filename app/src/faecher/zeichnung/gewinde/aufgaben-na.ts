// Abgleich Buchpaket P20 (11.12.2026): Normen-Auszug S. 82–84 «Darstellung und Bemassung von Gewinden»,
// NA S. 234 (Bezeichnung, Feingewinde), TB S. 90 (Gewindefreistiche DIN 76-1), TB S. 214 (Regelgewinde), TB S. 121.
// Heilige Bibliothek: Begriffe wie im Buch. Werte nur aus dem Buchtext (daten.ts).
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { aussengewinde, innengewinde } from './bilder';
import { durchgang, drehteil, stutzen, verdecktKreise, type StutzenFehler, type VerdecktArt } from './bilder-na';
import { FEIN_NA, FREISTICH_TB, REGEL_TB, freistichAussen, freistichText, linienAbstand } from './daten';

const NA = 'Normen-Auszug S. 82–83';
const reihen = (n = 3) => [...Array(n)].map(() => mische(5));

export const AUFGABEN_NA: Task[] = [
  task({
    id: 'gw24', karte: 'aussen', stufe: 2, familie: 'bild', src: NA,
    title: 'Aussengewinde im Schnitt: Wie weit geht die Schraffur?',
    gen: () => ({ o: reihen() }),
    draw: () => stutzen(),
    text: () => 'Der Gewindestutzen ist oben geschnitten (Halbschnitt). Er hat ein Aussengewinde und eine Bohrung.',
    asks: (p) => [
      wahl('a) Bis wohin geht die Schraffur beim Aussengewinde?', p.o[0], 'bis zum Gewindeaussendurchmesser', [
        ['bis zum Gewindekerndurchmesser', 'Das gilt beim Innengewinde. Beim Aussengewinde begrenzt der Aussendurchmesser die Schraffur.'],
        ['bis zur Mitte der beiden Linien', 'Eine solche Grenze gibt es nicht. Die Schraffur endet an der breiten Linie.'],
        ['bis zum Ende der nutzbaren Länge', 'Die Schraffur geht über das ganze geschnittene Material.'],
      ]),
      wahl('b) Und beim Innengewinde im Schnitt?', p.o[1], 'bis zum Gewindekerndurchmesser', [
        ['bis zum Gewindeaussendurchmesser', 'Beim Innengewinde liegt die schmale Linie im Material. Die Schraffur geht darüber hinweg.'],
        ['bis zur Mitte der beiden Linien', 'Eine solche Grenze gibt es nicht. Die Schraffur endet an der breiten Linie.'],
        ['bis zum Ende der nutzbaren Länge', 'Die Schraffur geht über das ganze geschnittene Material.'],
      ]),
    ],
    tipps: () => ['Die Schraffur endet immer an einer breiten Linie.', 'Aussengewinde: breit ist der Aussendurchmesser.', 'Innengewinde: breit ist der Kerndurchmesser.'],
    loesung: () => ['a) Aussengewinde: Die Schraffur wird durch den Gewindeaussendurchmesser begrenzt. Sie geht über die schmale Kernlinie hinweg.', 'b) Innengewinde: Die Schraffur wird durch den Gewindekerndurchmesser begrenzt.', 'Merke: Schraffur immer bis zur breiten Linie.'],
  }),

  task({
    id: 'gw25', karte: 'aussen', stufe: 2, familie: 'rechnen', src: 'Normen-Auszug S. 82 (2.6.1.1.3)',
    title: 'Wie weit liegen breite und schmale Linie auseinander?',
    gen: () => ({ d: pick([4, 5, 6, 8, 10, 12, 16, 20, 24]), b: pick([0.5, 0.7]) }),
    draw: (p) => aussengewinde({ m: 'M' + p.d }),
    text: (p) => `Du zeichnest ein Gewinde M${p.d} im Massstab 1:1. Die breite Linie ist ${fmt(p.b)} mm breit. Der Abstand zwischen breiter und schmaler Linie soll etwa der Gewindetiefe entsprechen (ca. 1/10 des Nenndurchmessers). Er darf aber nie kleiner sein als der grössere Wert von: zweifache Breite der breiten Linie oder 0,7 mm.`,
    asks: (p) => {
      const a = linienAbstand(p.d, p.b);
      return [
        { k: 'a) empfohlener Abstand d/10', unit: 'mm', v: a.empf, d: 2 },
        { k: 'b) kleinster erlaubter Abstand', unit: 'mm', v: a.min, d: 2 },
        { k: 'c) Abstand, den du zeichnest', unit: 'mm', v: a.zeichnen, d: 2 },
      ];
    },
    fehler: (p) => {
      const a = linienAbstand(p.d, p.b);
      const out = [];
      if (Math.abs(a.min - 0.7) > 0.02) out.push({ ask: 1, v: 0.7, msg: '0,7 mm ist nur der eine Wert. Die zweifache Linienbreite ist hier grösser, und der grössere Wert gilt.' });
      if (a.empf < a.min - 0.02) out.push({ ask: 2, v: a.empf, msg: 'd/10 ist hier kleiner als der Mindestabstand. Du zeichnest den Mindestabstand.' });
      return out;
    },
    tipps: () => ['Empfehlung: ca. d/10.', 'Minimum: grösserer Wert von 2 × Linienbreite und 0,7 mm.', 'Gezeichnet wird der grössere Wert von Empfehlung und Minimum.'],
    loesung: (p) => {
      const a = linienAbstand(p.d, p.b);
      return [
        `a) d/10 = ${p.d} : 10 = ${fmt(a.empf, 2)} mm`,
        `b) 2 × ${fmt(p.b)} = ${fmt(2 * p.b, 2)} mm und 0,7 mm → grösserer Wert ${fmt(a.min, 2)} mm`,
        `c) ${a.empf >= a.min ? `d/10 ist gross genug: ${fmt(a.zeichnen, 2)} mm` : `d/10 ist zu klein, also der Mindestabstand: ${fmt(a.zeichnen, 2)} mm`}`,
        'Bei kleinen Gewinden zeichnet man die Linien also weiter auseinander als in Wirklichkeit, damit man sie unterscheiden kann.',
      ];
    },
  }),

  task({
    id: 'gw26', karte: 'baugruppe', stufe: 2, familie: 'begruenden', src: NA,
    title: 'Was wird weggelassen?',
    gen: () => {
      const S = [
        { t: 'Gewindeausläufe zeichnet man nur, wenn es aus Funktionsgründen nötig ist.', w: true, g: 'NA 2.6.1.4: nur aus Funktionsgründen. Im Regelfall nicht gezeichnet (auch TB S. 121).' },
        { t: 'Die Kante der Gewindeanfasung zeichnet man in der Stirnansicht nicht.', w: true, g: 'NA 2.6.1.5: Die Kante der üblichen Anfasung fehlt in der Stirnansicht.' },
        { t: 'Verschraubt gezeichnet: Anfasung und Gewindeauslauf werden weggelassen.', w: true, g: 'NA 2.6.1.6: In verschraubten Teilen fallen beide weg.' },
        { t: 'Gewindeeinsätze aus Draht zeichnet man üblicherweise konventionell, nicht detailliert.', w: true, g: 'NA 2.6.2.1: Die detaillierte Darstellung ist zu vermeiden.' },
        { t: 'Gewindeausläufe zeichnet man immer, damit die Werkstatt sie sieht.', w: false, g: 'Falsch: Ausläufe nur aus Funktionsgründen zeichnen.' },
        { t: 'Die Kante der Gewindeanfasung zeichnet man in der Stirnansicht als breiten Kreis.', w: false, g: 'Falsch: Diese Kante wird in der Stirnansicht nicht gezeichnet.' },
        { t: 'Verschraubt gezeichnet: Das Innengewinde verdeckt das Aussengewinde.', w: false, g: 'Falsch: In jedem Fall verdeckt das Aussengewinde das Innengewinde.' },
        { t: 'Gewindeeinsätze aus Draht zeichnet man üblicherweise detailliert mit jeder Windung.', w: false, g: 'Falsch: Detailliert ist zu vermeiden. Üblich ist die konventionelle Darstellung.' },
      ];
      // jedes Thema genau einmal (sonst verrät das Gegenstück die Antwort), ein bis drei davon wahr
      const wahr = mische(4).slice(0, 1 + Math.floor(Math.random() * 3));
      return { s: mische(4).map((i) => S[wahr.includes(i) ? i : 4 + i]), o: reihen(4) };
    },
    draw: () => innengewinde({ m: 'M10' }),
    text: () => 'Stimmt die Aussage nach dem Normen-Auszug?',
    asks: (p) => p.s.map((x: { t: string; w: boolean; g: string }, i: number) =>
      wahl(`${'abcd'[i]}) ${x.t}`, p.o[i], x.w ? 'stimmt' : 'stimmt nicht', [[x.w ? 'stimmt nicht' : 'stimmt', x.g]])),
    tipps: () => ['Die Norm vereinfacht: Was nicht nötig ist, fällt weg.', 'Aussengewinde verdeckt Innengewinde, immer.', 'Fase und Auslauf: in der Stirnansicht und verschraubt weg.'],
    loesung: (p) => p.s.map((x: { t: string; w: boolean; g: string }, i: number) => `${'abcd'[i]}) ${x.w ? 'stimmt' : 'stimmt nicht'}: ${x.g}`),
  }),

  task({
    id: 'gw27', karte: 'bemassen', stufe: 2, familie: 'rechnen', src: 'Normen-Auszug S. 234 (Tab. 234/1, Bezeichnung)',
    title: 'Kernloch beim Feingewinde',
    gen: () => ({ g: pick(FEIN_NA) }),
    draw: (p) => innengewinde({ m: `M${p.g[0]}×${fmt(p.g[1])}` }),
    text: (p) => `Auf der Zeichnung steht <b>M${p.g[0]}×${fmt(p.g[1])}</b>. Welche Steigung hat das Gewinde, und welchen Bohrer brauchst du für das Kernloch? Regel: Kernloch-Bohrer = Gewinde-Nenndurchmesser minus Steigung.`,
    asks: (p) => [
      { k: 'a) Steigung P', unit: 'mm', v: p.g[1], d: 2 },
      { k: 'b) Kernloch-Bohrer', unit: 'mm', v: p.g[2], d: 2 },
    ],
    fehler: (p) => {
      const r = REGEL_TB[p.g[0]];
      return r && Math.abs(r.bohrer - p.g[2]) > 0.1 ? [{ ask: 1, v: r.bohrer, msg: `Das ist der Bohrer für das Regelgewinde M${p.g[0]}. Hier ist ein Feingewinde mit P = ${fmt(p.g[1])} mm verlangt.` }] : [];
    },
    tipps: () => ['Steht hinter dem Durchmesser «× Zahl», ist es ein Feingewinde. Die Zahl ist die Steigung.', 'Regelgewinde schreibt man ohne Steigung (M8), Feingewinde mit (M8×1).', 'Kernloch = d − P'],
    loesung: (p) => [`M${p.g[0]}×${fmt(p.g[1])}: Feingewinde, d = ${p.g[0]} mm, P = ${fmt(p.g[1])} mm.`, `Kernloch-Bohrer = ${p.g[0]} − ${fmt(p.g[1])} = ${fmt(p.g[2], 2)} mm (so auch in der Tabelle 234/1).`],
  }),

  task({
    id: 'gw28', karte: 'bemassen', stufe: 3, familie: 'umgekehrt', src: 'Tabellenbuch S. 214 (Regelgewinde)',
    title: 'Welcher Gewindebohrer passt zum Bohrer?',
    gen: () => {
      const ds = [6, 8, 10, 12, 16, 20, 24];
      const d = pick(ds);
      const i = ds.indexOf(d);
      const nahe = ds.filter((x) => x !== d).sort((a, b) => Math.abs(ds.indexOf(a) - i) - Math.abs(ds.indexOf(b) - i)).slice(0, 3);
      return { d, nahe, o: reihen(2) };
    },
    draw: () => innengewinde({ m: 'M?', b: 'b', t: 't₁' }),
    text: (p) => `In der Werkstatt liegt ein Bohrer ⌀${fmt(REGEL_TB[p.d].bohrer)} mm bereit. Er ist der Kernloch-Bohrer für ein Regelgewinde. Steigungen der Regelgewinde (TB S. 214): M6: 1 · M8: 1,25 · M10: 1,5 · M12: 1,75 · M16: 2 · M20: 2,5 · M24: 3 mm.`,
    asks: (p) => [
      wahl('a) Für welches Gewinde ist der Bohrer?', p.o[0], `M${p.d}`, p.nahe.map((x: number) => [`M${x}`, `M${x}: Kernloch-Bohrer ${fmt(REGEL_TB[x].bohrer)} mm (TB S. 214).`] as [string, string])),
      { k: 'b) d − P für dieses Gewinde', unit: 'mm', v: p.d - REGEL_TB[p.d].P, d: 2 },
    ],
    tipps: () => ['Rechne für jedes Gewinde d − P.', 'Welches Ergebnis liegt am nächsten beim Bohrer?', 'Die Tabelle rundet auf handelsübliche Bohrer (z. B. 6,75 → 6,8).'],
    loesung: (p) => {
      const r = REGEL_TB[p.d], dp = p.d - r.P;
      return [`M${p.d}: d − P = ${p.d} − ${fmt(r.P)} = ${fmt(dp, 2)} mm`, `Tabelle S. 214: Bohrer ⌀${fmt(r.bohrer)} mm${Math.abs(dp - r.bohrer) > 0.001 ? ' (auf einen handelsüblichen Bohrer gerundet)' : ''}.`, `Also Gewinde M${p.d}.`];
    },
  }),

  task({
    id: 'gw29', karte: 'bemassen', stufe: 1, familie: 'bild', src: 'Normen-Auszug S. 234 (Bezeichnung)',
    title: 'Gewindebezeichnung lesen',
    gen: () => {
      const g = pick([[8, 1], [10, 1.25], [12, 1.5], [16, 1.5], [20, 1.5]] as [number, number][]);
      return { g, art: pick(['regel', 'fein', 'links'] as const), o: reihen(2) };
    },
    draw: (p) => aussengewinde({ m: p.art === 'regel' ? `M${p.g[0]}` : p.art === 'fein' ? `M${p.g[0]}×${fmt(p.g[1])}` : `M${p.g[0]}-LH` }),
    text: (p) => `Was bedeutet die Bezeichnung <b>${p.art === 'regel' ? `M${p.g[0]}` : p.art === 'fein' ? `M${p.g[0]}×${fmt(p.g[1])}` : `M${p.g[0]}-LH`}</b>?`,
    asks: (p) => {
      const d = p.g[0];
      const T = {
        regel: `Regelgewinde, Nenndurchmesser ${d} mm, rechtsgängig`,
        fein: `Feingewinde, Nenndurchmesser ${d} mm, rechtsgängig`,
        links: `Regelgewinde, Nenndurchmesser ${d} mm, linksgängig`,
        kern: `Regelgewinde, Kerndurchmesser ${d} mm, rechtsgängig`,
        feinlinks: `Feingewinde, Nenndurchmesser ${d} mm, linksgängig`,
      };
      const W = {
        regel: 'Regelgewinde schreibt man nur mit M und Nenndurchmesser, ohne Steigung.',
        fein: 'Feingewinde haben die Steigung hinter dem «×», z. B. M8×1.',
        links: 'Linksgewinde tragen die Buchstaben LH (left hand), z. B. M10-LH.',
        kern: 'Die Zahl nach M ist der Nenndurchmesser (Aussendurchmesser), nicht der Kern.',
        feinlinks: 'Feingewinde haben die Steigung hinter dem «×», Linksgewinde zusätzlich LH.',
      };
      const r = p.art as 'regel' | 'fein' | 'links';
      const andere = (['regel', 'fein', 'links', 'kern', 'feinlinks'] as const).filter((x) => x !== r).slice(0, 3);
      const a = wahl('a) Bedeutung', p.o[0], T[r], andere.map((x) => [T[x], W[x]] as [string, string]));
      return p.art === 'fein' ? [a, { k: 'b) Steigung P', unit: 'mm', v: p.g[1], d: 2 }] : [a];
    },
    tipps: () => ['M = metrisches ISO-Gewinde, Zahl danach = Nenndurchmesser.', 'Steht «× P» dahinter: Feingewinde mit Steigung P.', 'LH = left hand = Linksgewinde.'],
    loesung: (p) => [`Beispiele im Normen-Auszug: Regelgewinde M8, Feingewinde M8×1, Linksgewinde M10-LH.`, p.art === 'fein' ? `M${p.g[0]}×${fmt(p.g[1])}: Feingewinde mit Steigung ${fmt(p.g[1])} mm.` : p.art === 'links' ? `M${p.g[0]}-LH: Linksgewinde.` : `M${p.g[0]}: Regelgewinde, rechtsgängig.`, 'Die Toleranzklasse muss man nicht angeben, wenn die normale Toleranzklasse genügt.'],
  }),

  task({
    id: 'gw30', karte: 'freistich', stufe: 2, familie: 'rechnen', src: 'Tabellenbuch S. 90 (Gewindefreistiche, DIN 76-1)',
    title: 'Freistich aus der Tabelle bestimmen',
    gen: () => ({ d: pick([8, 10, 12, 16, 20]) }),
    draw: (p) => drehteil({ d: p.d, l: Math.round(p.d * 1.8), freistichFrage: true }),
    loesungsbild: (p) => drehteil({ d: p.d, l: Math.round(p.d * 1.8) }),
    text: (p) => {
      const t = FREISTICH_TB[p.d], f = [t.P, t.r, t.xa, t.gA];
      return `Ein Bolzen bekommt ein Gewinde M${p.d} mit Gewindefreistich Form A (Regelfall). Auszug aus der Tabelle (TB S. 90) für M${p.d}: P = ${fmt(f[0])} mm, r = ${fmt(f[1])} mm, d<sub>g</sub> = d − ${fmt(f[2])} (h13), g₁ min = ${fmt(f[3])} mm. Bestimme die Werte für die vereinfachte Angabe «⌀d<sub>g</sub> h13×g₁×R».`;
    },
    asks: (p) => {
      const f = freistichAussen(p.d);
      return [{ k: 'a) d_g', unit: 'mm', v: f.dg, d: 2 }, { k: 'b) Breite g₁', unit: 'mm', v: f.g, d: 1 }, { k: 'c) Radius r', unit: 'mm', v: f.r, d: 1 }];
    },
    fehler: (p) => [{ ask: 0, v: p.d - REGEL_TB[p.d].P, msg: 'Das wäre d − P (Kernloch). Der Freistich-Durchmesser steht in der Tabelle: d_g = d − Tabellenwert.' }],
    tipps: () => ['d_g = Nenndurchmesser minus Wert aus der Tabelle.', 'g₁ min ist die Breite des Freistichs.', 'Der Radius steht in der Spalte r.'],
    loesung: (p) => {
      const f = freistichAussen(p.d);
      return [`d_g = ${p.d} − ${fmt(p.d - f.dg, 2)} = ${fmt(f.dg, 2)} mm (h13)`, `g₁ = ${fmt(f.g)} mm, r = ${fmt(f.r)} mm`, `Angabe auf der Zeichnung: ${freistichText(p.d, 'aussen')}`];
    },
  }),

  task({
    id: 'gw31', karte: 'freistich', stufe: 3, familie: 'fehler', src: 'Prüfungsstil Klausur Bemassung, TB S. 90',
    title: 'Prüfungsstil: Gewindelänge bemassen oder nicht?',
    gen: () => ({ d: pick([10, 12, 16, 20]), l: pick([22, 24, 26, 28, 30]), o: reihen(2) }),
    draw: (p) => drehteil({ d: p.d, l: p.l }),
    text: (p) => `Drehteil mit Gewinde M${p.d}. Bemasst sind die Länge ${p.l} mm bis zum Bund und der Freistich mit Hinweislinie. Ein Mitlernender will zusätzlich die Gewindelänge («?») eintragen.`,
    asks: (p) => {
      const f = freistichAussen(p.d);
      return [
        { k: 'a) Gewindelänge bis zum Freistich', unit: 'mm', v: p.l - f.g, d: 1 },
        wahl('b) Trägst du die Gewindelänge zusätzlich ein?', p.o[0], 'Nein, sie folgt aus der Länge und dem Freistich.', [
          ['Ja, die Werkstatt braucht jede Länge einzeln.', 'Dann wäre die Länge doppelt bestimmt (überbestimmt). In der Klausur Bemassung stand dazu: «Wird nicht bemasst».'],
          ['Ja, aber nur in Klammern als Hilfsmass dazu.', 'Ein Hilfsmass ist nicht nötig. Die Länge ergibt sich klar aus Länge und Freistich.'],
          ['Nein, Gewindelängen bemasst man grundsätzlich nie.', 'Ohne Freistich bemasst man die nutzbare Gewindelänge b. Hier legt der Freistich sie fest.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.l, msg: 'Der Freistich gehört nicht zum Gewinde. Ziehe seine Breite g₁ ab.' }],
    tipps: () => ['Die Freistichbreite steht in der Hinweislinie (zweite Zahl).', 'Gewindelänge = Länge bis Bund − Freistichbreite.', 'Jedes Mass nur einmal: Was sich ausrechnen lässt, bemasst man nicht.'],
    loesung: (p) => {
      const f = freistichAussen(p.d);
      return [`a) ${p.l} − ${fmt(f.g)} = ${fmt(p.l - f.g, 1)} mm`, 'b) Nicht eintragen. Die Gewindelänge folgt aus der Länge bis zum Bund und der Freistichbreite. Sonst ist das Teil überbestimmt.', `Freistich nach TB S. 90: ${freistichText(p.d, 'aussen')}.`];
    },
  }),

  task({
    id: 'gw32', karte: 'aussen', stufe: 3, familie: 'fehler', src: NA,
    title: 'Fehler im Gewindestutzen finden',
    gen: () => ({ f: pick(['schraffur', 'fase', 'ende'] as StutzenFehler[]), o: reihen(2) }),
    draw: (p) => stutzen({ fehler: p.f }),
    text: () => 'In dieser Zeichnung steckt genau ein Fehler. Welcher?',
    asks: (p) => {
      const F: Record<StutzenFehler, string> = {
        schraffur: 'Die Schraffur endet am Kerndurchmesser statt am Aussendurchmesser.',
        fase: 'Die Kante der Anfasung ist in der Seitenansicht als Kreis gezeichnet.',
        ende: 'Das Ende der nutzbaren Gewindelänge ist schmal statt breit gezeichnet.',
      };
      const andere = (Object.keys(F) as StutzenFehler[]).filter((x) => x !== p.f);
      return [wahl('Fehler', p.o[0], F[p.f as StutzenFehler], [
        ...andere.map((x) => [F[x], 'Schau noch einmal genau hin: Dieser Teil ist hier richtig gezeichnet.'] as [string, string]),
        ['Der Kerndurchmesser ist in der Seitenansicht nur ein ¾-Kreis.', 'Das ist richtig: Der Kern des Aussengewindes ist in der Stirnansicht ein schmaler ¾-Kreis.'],
      ])];
    },
    tipps: () => ['Prüfe die Schraffur: Bis zu welcher Linie geht sie?', 'Prüfe die Seitenansicht: Wie viele breite Kreise gehören dorthin?', 'Prüfe das Gewindeende: breit oder schmal?'],
    loesung: (p) => [({ schraffur: 'Beim Aussengewinde begrenzt der Gewindeaussendurchmesser die Schraffur (NA 2.6.1.1.1).', fase: 'Die Kante der Gewindeanfasung wird in der Stirnansicht nicht gezeichnet (NA 2.6.1.5).', ende: 'Die nutzbare Gewindelänge endet mit einer breiten Volllinie bis zum Aussendurchmesser (NA 2.6.1.3).' } as Record<StutzenFehler, string>)[p.f as StutzenFehler]],
    loesungsbild: () => stutzen(),
  }),

  task({
    id: 'gw33', karte: 'innen', stufe: 2, familie: 'bild', src: NA,
    title: 'Durchgangsgewinde und Schnitt A-A',
    gen: () => ({ d: pick([10, 12, 16]), o: reihen(3) }),
    draw: (p) => durchgang({ m: 'M' + p.d }),
    text: (p) => `Das Klemmstück hat ein Durchgangsgewinde M${p.d}. Rechts ist der Schnitt A-A quer durch das Gewinde gezeichnet.`,
    asks: (p) => [
  wahl('a) Wie zeichnest du im Schnitt A-A den Kerndurchmesser?', p.o[0], 'als breiten Vollkreis', [
    ['als schmalen ¾-Kreis', 'Der ¾-Kreis ist beim Innengewinde der Aussendurchmesser.'],
    ['als schmalen Vollkreis', 'Das Kernloch ist die sichtbare Kante, also breit.'],
    ['als breiten ¾-Kreis', 'Der ¾-Kreis ist immer schmal und gehört zum Aussendurchmesser.'],
  ]),
  wahl('b) Bis wohin geht im Schnitt A-A die Schraffur?', p.o[1], 'bis zum Kerndurchmesser', [
    ['bis zum Aussendurchmesser', 'Beim Innengewinde liegt der Aussendurchmesser im Material. Die Schraffur geht darüber.'],
    ['bis zur Mitte der Bohrung', 'Im Kernloch ist kein Material, also keine Schraffur.'],
  ]),
  wahl(`c) Wie bemasst du das Durchgangsgewinde?`, p.o[2], `nur M${p.d}, ohne Tiefe`, [
    [`M${p.d} mit Gewindetiefe`, 'Eine Tiefe braucht nur das Grundloch. Ohne Tiefe heisst: Das Gewinde geht ganz durch.'],
    [`M${p.d} mit Kernloch-⌀`, 'Den Kern-⌀ bemasst man nicht. Er folgt aus der Norm.'],
  ]),
],
    tipps: () => ['Im Schnitt A-A siehst du das Gewinde von vorne, wie in der Stirnansicht.', 'Innengewinde: Kern breit, Aussendurchmesser schmal als ¾-Kreis.', 'Ohne Tiefenangabe geht das Gewinde ganz durch.'],
    loesung: (p) => [
  'a) Im Schnitt A-A: Kerndurchmesser breiter Vollkreis, Gewindeaussendurchmesser schmaler ¾-Kreis (wie in der Stirnansicht).',
  'b) Die Schraffur wird durch den Gewindekerndurchmesser begrenzt (NA 2.6.1.1.2).',
  `c) Nur M${p.d}. Ohne Tiefenangabe geht das Gewinde durch.`,
],
  }),

  task({
    id: 'gw34', karte: 'ansicht', stufe: 2, familie: 'bild', src: 'Normen-Auszug S. 82 (2.6.1.2)',
    title: 'Verdecktes Gewinde von vorne',
    gen: () => {
      const alle: VerdecktArt[] = ['innen', 'aussen', 'beideVoll', 'gemischt'];
      return { ord: mische(4).map((i) => alle[i]), art: pick(['innen', 'aussen'] as VerdecktArt[]) };
    },
    draw: (p) => verdecktKreise(p.ord),
    text: (p) => `Das Gewinde ist verdeckt. Welche Stirnansicht zeigt ein verdecktes <b>${p.art === 'innen' ? 'Innengewinde' : 'Aussengewinde'}</b> richtig?`,
    asks: (p) => {
      const W: Record<VerdecktArt, string> = {
        innen: 'Das ist das verdeckte Innengewinde: Aussendurchmesser als ¾-Kreis.',
        aussen: 'Das ist das verdeckte Aussengewinde: Kerndurchmesser als ¾-Kreis.',
        beideVoll: 'Auch verdeckt bildet ein Durchmesser einen ¾-Kreis, nicht beide einen Vollkreis.',
        gemischt: 'Verdeckt: Beide Durchmesser sind gleiche Strichlinien. Hier ist eine Volllinie dabei.',
      };
      const a = p.ord.indexOf(p.art);
      return [{ kind: 'choice' as const, k: 'Richtig ist', opts: ['A', 'B', 'C', 'D'], a, why: p.ord.map((x: VerdecktArt, i: number) => (i === a ? undefined : W[x])) }];
    },
    tipps: () => ['Verdeckt: Aussen- und Kerndurchmesser als gleiche Strichlinien.', 'Innengewinde: der Aussendurchmesser ist der ¾-Kreis.', 'Aussengewinde: der Kerndurchmesser ist der ¾-Kreis.'],
    loesung: (p) => [p.art === 'innen' ? 'Verdecktes Innengewinde: Kerndurchmesser als Kreis, Gewindeaussendurchmesser als ¾-Kreis, beide als Strichlinie.' : 'Verdecktes Aussengewinde: Aussendurchmesser als Kreis, Gewindekerndurchmesser als ¾-Kreis, beide als Strichlinie.', 'Die nutzbare Gewindelänge zeichnet man verdeckt als schmale Strichlinie (NA 2.6.1.3).'],
  }),
];

