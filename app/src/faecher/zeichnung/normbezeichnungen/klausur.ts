// Probeklausur «Normbezeichnungen» (30 P). Stoff: TopDesign Kap. 9 (S. 145–174). Eigene Worte, Teile und Werte.
// Bezeichnungen: Normen-Auszug (NA) S. 250, 256–257, 272, 275, 277, 280. Zahlen: Tabellenbuch (TB) S. 221, 242, 253, 279 und tabellen.ts.
// Andere Fragen zum gleichen Buchkapitel stehen in normteile/klausur.ts (ntk1–ntk10). Punkte im Titel.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../passungen/bilder';
import { feder, flansch, fundSchraube, normteile, sicherungen, stiftBohrung, zapfen, type Teil } from './klausur-bilder';
import { BLIND, DURCH, MUTTER_M, SCHEIBE_N, SK, STEIGUNG, naechsteL, nietH, z, type Gew } from './tabellen';
import { blindniet } from './bilder';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 9';
const ord = (n: number) => [...Array(n)].map(() => mische(6));
/** Rundet Rechenreste weg: 18,8 − 12 = 6,8. */
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Normteile zum Zuordnen: Benennung, Kurzbezeichnung, Merkmal im Bild. */
const TEIL: Record<Teil, { b: string; n: string; m: string }> = {
  stift: { b: 'Stiftschraube', n: 'Sti-Schr DIN 939-M5×40-8.8', m: 'Gewinde an beiden Enden, kein Kopf.' },
  gew: { b: 'Gewindestift', n: 'Gew-Sti ISO 4026-M6×12-45H', m: 'Gewinde auf der ganzen Länge, Innensechskant, kein Kopf.' },
  scheibe: { b: 'Sicherungsscheibe', n: 'Si-Sch DIN 6799-9', m: 'Offener dünner Ring, der seitlich in eine Nut geschoben wird.' },
  spann: { b: 'Spannscheibe', n: 'Spann-Sch DIN 6796-12-FSt', m: 'Geschlossene, kegelige Scheibe.' },
  kerb: { b: 'Kerbstift', n: 'Kerb-Sti ISO 8744-6×40-St', m: 'Glatter Stift mit drei Kerben am Umfang.' },
};
const ALLE = Object.keys(TEIL) as Teil[];

/** Sechskantmutter mit Klemmteil ISO 7040: Höhe h max. (NA Tab. 256/1, TB S. 242). */
export const KLEMM_H: Partial<Record<Gew, number>> = { 8: 9.5, 10: 11.9, 12: 14.9, 16: 19.1, 20: 22.8 };
const MU: Gew[] = [8, 10, 12, 16, 20];
/** Überstand nach dem Mutternwechsel. */
const rest = (p: { d: Gew; u: number }) => r3(p.u - (KLEMM_H[p.d]! - MUTTER_M[p.d]));

/** Sicherungsscheibe DIN 6799: d2, d3 gespannt (TB S. 279), passende Wellen-⌀ d1 im erlaubten Bereich. */
export const SISCH: { d2: number; d3: number; von: number; bis: number; d1: number[] }[] = [
  { d2: 7, d3: 14.3, von: 8, bis: 11, d1: [9, 10] }, { d2: 8, d3: 16.3, von: 9, bis: 12, d1: [10, 11] }, { d2: 9, d3: 18.8, von: 10, bis: 14, d1: [11, 12, 13] },
  { d2: 10, d3: 20.4, von: 11, bis: 15, d1: [12, 14] }, { d2: 12, d3: 23.4, von: 13, bis: 18, d1: [15, 16] }, { d2: 15, d3: 29.4, von: 16, bis: 24, d1: [18, 20] },
];

/** Nennlängen für Stifte (NA S. 272), Ausschnitt. */
const STIFTL = [18, 20, 22, 24, 26, 28, 30, 32, 35, 40, 45, 50];
const stiftL = (x: number) => [...STIFTL].reverse().find((l) => l <= x)!;

/** Passfeder DIN 6885-1: Wellen-⌀ über … bis, b, h, t1 (TB S. 253). */
export const PF: { von: number; bis: number; b: number; h: number; t1: number }[] = [
  { von: 17, bis: 22, b: 6, h: 6, t1: 3.5 }, { von: 22, bis: 30, b: 8, h: 7, t1: 4 }, { von: 30, bis: 38, b: 10, h: 8, t1: 5 }, { von: 38, bis: 44, b: 12, h: 8, t1: 5 }, { von: 44, bis: 50, b: 14, h: 9, t1: 5.5 },
];

const flanschMass = (p: { d: Gew; t: number }) => ({ t: p.t, d: p.d, ...SK[p.d], m: MUTTER_M[p.d], h: SCHEIBE_N[p.d].h, d2: SCHEIBE_N[p.d].d2, dh: DURCH[p.d].mittel, l: flanschL(p) });
const klemm = (p: { d: Gew; t: number }) => r3(2 * p.t + 2 * SCHEIBE_N[p.d].h);
const flanschL = (p: { d: Gew; t: number }) => naechsteL(klemm(p) + MUTTER_M[p.d] + 3 * STEIGUNG[p.d]);

/** Aussagen zu TopDesign S. 151–170: Text, richtig?, Grund. */
const AUSSAGEN: [string, boolean, string][] = [
  ['Eine Welle ist kein Normteil. Sie kann aber genormte Nuten haben.', true, 'Wellen konstruiert man selbst. Nuten für Ringe und Passfedern sind genormt.'],
  ['Im verschraubten Bereich sieht man die Linien der Schraube, nicht die der Bohrung.', true, 'Das Aussengewinde verdeckt das Innengewinde.'],
  ['Für die Passfeder gibt es keine genormte Abkürzung.', true, 'Man schreibt immer «Passfeder» aus.'],
  ['Ein Fähnchen am Schweisssymbol heisst: Die Naht wird auf der Baustelle geschweisst.', true, 'Das ist das Zusatzsymbol für die Baustellennaht.'],
  ['Beim O-Ring 15,60×1,78 ist 1,78 der Innendurchmesser.', false, 'Zuerst steht der Innendurchmesser, dann die Schnurdicke: 1,78 mm.'],
  ['Ein Spannstift mit Nennmass 6 braucht eine Bohrung mit 6,5 mm.', false, 'Die Bohrung hat das Nennmass 6 (H12). Der Stift ist vor dem Einbau grösser und klemmt darum.'],
  ['Der Buchstabe z vor dem Nahtmass meint die Nahtdicke.', false, 'z ist die Schenkellänge. Die Nahtdicke hat den Buchstaben a.'],
  ['In der Baugruppe lässt man die Trennfuge zwischen Bohrungsrand und Schraube weg.', false, 'Die Trennfuge ist eine umlaufende Kante. Man zeichnet sie bis zur Schraube.'],
];

export const KLAUSUR: Task[] = [
  task({
    id: 'nbk1', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC} (S. 154); NA S. 250, 254`,
    title: 'Klausur 1: Fundstück bestimmen (3 P)',
    gen: () => ({ d: pick([8, 10, 12, 16]) as Gew, l: pick([30, 40, 45, 50, 60]), k: pick(['8.8', '10.9']), o: ord(1) }),
    draw: (p) => fundSchraube({ d: `⌀${fmt(p.d - 0.15, 2)}`, k: z(SK[p.d].k), ges: z(p.l + SK[p.d].k), klasse: p.k }),
    text: () => 'In der Werkstatt liegt eine Schraube ohne Packung. Du misst sie mit dem Messschieber (Masse in mm). Das Gewinde geht bis zum Kopf. Es ist ein Regelgewinde.',
    asks: (p) => {
      const g = p.l + SK[p.d].k, n = (x: string) => `6kt-Schr ISO 4017-${x}`;
      return [
        { k: 'a) Nenndurchmesser vom Gewinde', unit: 'mm', v: p.d, d: 0, exakt: true },
        { k: 'b) Nennlänge l', unit: 'mm', v: p.l, d: 0, exakt: true },
        wahl('c) Bezeichnung für die Stückliste', p.o[0], n(`M${p.d}×${p.l}-${p.k}`), [
          [n(`M${p.d}×${z(g)}-${p.k}`), 'Die Kopfhöhe zählt bei der Sechskantschraube nicht zur Nennlänge.'],
          [n(`M${p.d}-${p.l}×${p.k}`), 'Das × steht zwischen Gewinde und Länge. Vor der Festigkeitsklasse steht ein Strich.'],
          [n(`${p.k}-M${p.d}×${p.l}`), 'Die Festigkeitsklasse steht am Schluss.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.l + SK[p.d].k, msg: 'Das ist die Länge mit Kopf. Die Nennlänge misst man ohne Kopf.' }],
    tipps: () => ['Ein echtes Gewinde ist aussen immer etwas kleiner als sein Nennmass.', 'Von wo bis wo misst man die Länge einer Schraube mit Sechskantkopf?', 'Reihenfolge: Norm, Gewinde × Länge, Festigkeitsklasse.'],
    loesung: (p) => ['l = Gesamtlänge − k', `a) ${fmt(p.d - 0.15, 2)} mm gemessen, also M${p.d}.`, `b) ${z(p.l + SK[p.d].k)} − ${z(SK[p.d].k)} = ${p.l} mm`, `c) 6kt-Schr ISO 4017-M${p.d}×${p.l}-${p.k}. Die Zahl auf dem Kopf ist die Festigkeitsklasse.`],
  }),
  task<{ t: Teil[]; f: Teil[][]; o: number[][] }>({
    id: 'nbk2', karte: 'klausur', stufe: 1, familie: 'bild', src: `${SRC} (S. 156–159); NA S. 250, 257, 272, 280`,
    title: 'Klausur 2: Bild und Kurzbezeichnung (3 P)',
    gen: () => { const t = mischen(ALLE).slice(0, 3); return { t, f: t.map((x) => mischen(ALLE.filter((y) => y !== x)).slice(0, 3)), o: ord(3) }; },
    draw: (p) => normteile(p.t),
    text: () => 'Das Bild zeigt drei Normteile. Welche Kurzbezeichnung passt? (Die Bilder sind nicht massstäblich.)',
    asks: (p) => p.t.map((x, n) => wahl(`Teil ${'ABC'[n]}`, p.o[n], TEIL[x].n, p.f[n].map((y): [string, string] => [TEIL[y].n, `So kürzt man «${TEIL[y].b}» ab. Merkmal: ${TEIL[y].m}`]))),
    tipps: () => ['Lies die Abkürzung als zwei Wörter: Der zweite Teil sagt, was es ist.', 'Schmale Linien längs am Rand bedeuten Gewinde.', 'Schr = Schraube, Sch = Scheibe, Sti = Stift.'],
    loesung: (p) => p.t.map((x, n) => `${'ABC'[n]}) ${TEIL[x].b}: ${TEIL[x].n}. ${TEIL[x].m}`),
  }),
  task<{ d: Gew; u: number; o: number[][] }>({
    id: 'nbk3', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 155); NA S. 256, TB S. 242`,
    title: 'Klausur 3: Mutter mit Klemmteil einbauen (3 P)',
    gen: () => { const d = pick(MU), b = KLEMM_H[d]! - MUTTER_M[d] + 3 * STEIGUNG[d]; return { d, u: pick([Math.floor(b) - 1, Math.ceil(b) + 1]), o: ord(1) }; },
    draw: () => tabelle('Mutterhöhen und Steigung in mm', [['Gewinde', 'm (ISO 4032)', 'h (ISO 7040)', 'Steigung P'], ...MU.map((d) => [`M${d}`, z(MUTTER_M[d]), z(KLEMM_H[d]!), z(STEIGUNG[d])])], [110, 150, 150, 130]),
    loesungsbild: (p) => tabelle('Mutterhöhen und Steigung in mm', [['Gewinde', 'm (ISO 4032)', 'h (ISO 7040)', 'Steigung P'], ...MU.map((d) => [`M${d}`, z(MUTTER_M[d]), z(KLEMM_H[d]!), z(STEIGUNG[d])])], [110, 150, 150, 130], MU.indexOf(p.d) + 1),
    text: (p) => `Eine Verbindung rüttelt sich los. Die 6kt-Mu ISO 4032-M${p.d}-8 wird darum durch eine 6kt-Mu ISO 7040-M${p.d}-8 mit Kunststoffring ersetzt. Die Schraube bleibt. Bisher steht sie ${p.u} mm über die Mutter vor. Mit der neuen Mutter müssen mindestens 3 Gewindegänge vorstehen.`,
    asks: (p) => {
      const ok = rest(p) >= 3 * STEIGUNG[p.d];
      return [
        { k: 'a) Neue Mutter ist höher um', unit: 'mm', v: r3(KLEMM_H[p.d]! - MUTTER_M[p.d]), d: 1, tol: 0.001 },
        { k: 'b) Neuer Überstand', unit: 'mm', v: rest(p), d: 1, tol: 0.001 },
        wahl('c) Kann die Schraube bleiben?', p.o[0], ok ? 'Ja, es stehen mehr als 3 Gänge vor.' : 'Nein, es stehen weniger als 3 Gänge vor.', [
          ok ? ['Nein, es stehen weniger als 3 Gänge vor.', 'Rechne 3 · P und vergleiche mit dem neuen Überstand.'] : ['Ja, es stehen mehr als 3 Gänge vor.', 'Rechne 3 · P und vergleiche mit dem neuen Überstand.'],
          ['Ja, der Überstand spielt keine Rolle.', 'Der Kunststoffring sitzt ganz oben in der Mutter. Das Gewinde muss ihn ganz durchdringen.'],
          ['Nein, das Gewinde passt nicht mehr.', `Beide Muttern haben das Gewinde M${p.d}.`],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: r3(p.u + KLEMM_H[p.d]! - MUTTER_M[p.d]), msg: 'Die neue Mutter ist höher. Also steht weniger Gewinde vor.' }],
    tipps: () => ['Suche in der Tabelle die Zeile mit deinem Gewinde.', 'Die neue Mutter deckt mehr vom Gewinde zu.', 'Ein Gang ist so lang wie die Steigung P.'],
    loesung: (p) => ['Δ = h − m', `a) ${z(KLEMM_H[p.d]!)} − ${z(MUTTER_M[p.d])} = ${z(r3(KLEMM_H[p.d]! - MUTTER_M[p.d]))} mm`, `b) ${p.u} − ${z(r3(KLEMM_H[p.d]! - MUTTER_M[p.d]))} = ${z(rest(p))} mm`, `c) Nötig: 3 · ${z(STEIGUNG[p.d])} = ${z(3 * STEIGUNG[p.d])} mm. ${rest(p) >= 3 * STEIGUNG[p.d] ? 'Das reicht.' : 'Das reicht nicht. Es braucht eine längere Schraube.'}`],
  }),
  task<{ i: number; d1: number; o: number[][] }>({
    id: 'nbk4', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} (S. 156); NA S. 280, TB S. 279`,
    title: 'Klausur 4: Sicherungsscheibe auf dem Zapfen (3 P)',
    gen: () => { const i = pick([...SISCH.keys()]); return { i, d1: pick(SISCH[i].d1), o: ord(1) }; },
    draw: (p) => zapfen({ d1: p.d1, d2: SISCH[p.i].d2, d3: SISCH[p.i].d3, lab: ['d₁', 'd₂', 'd₃'] }),
    loesungsbild: (p) => zapfen({ d1: p.d1, d2: SISCH[p.i].d2, d3: SISCH[p.i].d3, lab: [`⌀${p.d1}`, `⌀${SISCH[p.i].d2}`, `⌀${z(SISCH[p.i].d3)}`] }),
    text: (p) => { const s = SISCH[p.i]; return `In der Stückliste steht: Si-Sch DIN 6799-${s.d2}. Der Zapfen hat d_1 = ${p.d1} mm. Die Tabelle nennt für diese Scheibe d_3 = ${z(s.d3)} mm (eingebaut) und Zapfen von ${s.von} bis ${s.bis} mm.`; },
    asks: (p) => { const s = SISCH[p.i]; return [
      wahl(`a) Was bedeutet die Zahl ${s.d2}?`, p.o[0], 'Durchmesser vom Nutgrund', [
        ['Durchmesser vom Zapfen', `Die gleiche Scheibe passt auf Zapfen von ${s.von} bis ${s.bis} mm. Darum steht der Nutdurchmesser in der Bezeichnung.`],
        ['Durchmesser der Scheibe aussen', `Aussen misst die eingebaute Scheibe ${z(s.d3)} mm.`],
        ['Dicke der Scheibe in Zehnteln', 'Die Dicke steht nicht in der Bezeichnung. Man liest sie in der Tabelle.'],
      ]),
      { k: 'b) Nuttiefe', unit: 'mm', v: r3((p.d1 - s.d2) / 2), d: 1, tol: 0.001 },
      { k: 'c) So weit steht die Scheibe über den Zapfen vor', unit: 'mm', v: r3((s.d3 - p.d1) / 2), d: 2, tol: 0.001 },
    ]; },
    fehler: (p) => { const s = SISCH[p.i]; return [
      { ask: 1, v: p.d1 - s.d2, msg: 'Die Nut geht rundherum. Teile die Differenz durch zwei.' },
      { ask: 2, v: r3(s.d3 - p.d1), msg: 'Das ist oben und unten zusammen. Teile durch zwei.' },
      { ask: 2, v: r3((s.d3 - s.d2) / 2), msg: 'Das ist die Höhe ab dem Nutgrund. Gefragt ist die Höhe ab der Oberfläche vom Zapfen.' },
    ]; },
    tipps: () => ['Vergleiche die Zahl in der Bezeichnung mit dem Durchmesser vom Zapfen. Ist sie gleich?', 'Tiefe und Höhe misst man auf einer Seite. Durchmesser gehen über beide Seiten.', 'c) Dieser Rand hält die Rolle.'],
    loesung: (p) => { const s = SISCH[p.i]; return ['t = (d_1 − d_2) : 2', `a) ${s.d2} mm ist der Durchmesser vom Nutgrund (d_2).`, `b) (${p.d1} − ${s.d2}) : 2 = ${z(r3((p.d1 - s.d2) / 2))} mm`, `c) (${z(s.d3)} − ${p.d1}) : 2 = ${z(r3((s.d3 - p.d1) / 2))} mm`]; },
  }),
  task({
    id: 'nbk5', karte: 'klausur', stufe: 1, familie: 'bild', src: `${SRC} (S. 157); NA S. 247, 257`,
    title: 'Klausur 5: Schraubensicherungen erkennen (2 P)',
    gen: () => ({ o: ord(2) }),
    draw: () => sicherungen(),
    text: () => 'Zwei Schrauben sind gesichert. Bei A liegt eine kegelige Scheibe aus Federstahl unter dem Kopf.',
    asks: (p) => [
      wahl('a) Wogegen sichert die Scheibe bei A?', p.o[0], 'Gegen Lockern', [['Gegen Losdrehen', 'Die Scheibe hält die Schraube nicht fest. Sie federt nach, wenn sich die Teile setzen.'], ['Gegen Rosten', 'Federstahl schützt nicht vor Rost.'], ['Gegen Abscheren', 'Quer zur Achse hält die Scheibe nichts. Dafür braucht es zum Beispiel Stifte.']]),
      wahl('b) Womit ist B gesichert?', p.o[1], 'Kronenmutter mit Splint', [['Mutter mit Sicherungsblech', 'Ein Sicherungsblech liegt unter der Mutter und ist hochgebogen. Hier hat die Mutter oben Schlitze.'], ['Mutter mit Kunststoffring', 'Der Kunststoffring sitzt innen in der Mutter. Hier geht ein Teil quer durch die Schraube.'], ['Mutter mit Kontermutter', 'Dann wären zwei Muttern übereinander zu sehen.']]),
    ],
    tipps: () => ['Lockern heisst: Die Spannkraft wird kleiner, ohne dass sich etwas dreht.', 'Schau bei B, was quer durch die Schraube geht.', 'Die Enden sind umgebogen, damit das Teil nicht herausfällt.'],
    loesung: () => ['a) Die Spannscheibe federt nach und hält die Spannkraft. Sie sichert gegen Lockern. FSt in Spann-Sch DIN 6796-12-FSt heisst Federstahl.', 'b) Der Splint geht durch die Schlitze der Kronenmutter und durch die Schraube. Die Mutter kann sich nicht ganz losdrehen. Das Tabellenbuch S. 234 nennt diese Sicherung «Verliersicherung».'],
  }),
  task<{ d: number; t1: number; t2: number; o: number[][] }>({
    id: 'nbk6', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC} (S. 159); NA S. 272, TB S. 249`,
    title: 'Klausur 6: Zylinderstift auswählen (3 P)',
    gen: () => { for (;;) { const t1 = pick([12, 14, 15, 18]), t2 = pick([15, 16, 18, 20, 22, 25]); if (stiftL(t1 + t2) < t1 + t2) return { d: pick([5, 6, 8, 10]), t1, t2, o: ord(1) }; } },
    draw: (p) => stiftBohrung({ ...p, l: stiftL(p.t1 + p.t2) }),
    loesungsbild: (p) => stiftBohrung({ ...p, l: stiftL(p.t1 + p.t2) }, String(stiftL(p.t1 + p.t2))),
    text: (p) => `Ein Zylinderstift ⌀${p.d} m6 hält zwei Platten in der Lage. Die Bohrung ist durchgehend. Der Stift soll so lang wie möglich sein, aber auf keiner Seite vorstehen. Nennlängen: 18, 20, 22 … 32, 35, 40, 45, 50 mm.`,
    asks: (p) => [
      { k: 'a) Nennlänge l', unit: 'mm', v: stiftL(p.t1 + p.t2), d: 0, exakt: true },
      { k: 'b) Leere Tiefe unten, wenn der Stift oben bündig ist', unit: 'mm', v: p.t1 + p.t2 - stiftL(p.t1 + p.t2), d: 0, exakt: true },
      wahl('c) Bezeichnung (l steht für die Länge)', p.o[0], `Zyl-Sti ISO 2338-${p.d} m6×l-St`, [
        [`Zyl-Sti ISO 2338-${p.d} H7×l-St`, 'H7 gehört zur Bohrung. Der Stift hat m6.'],
        [`Zyl-Sti ISO 2338-${p.d}×l m6-St`, 'Die Toleranzklasse gehört zum Durchmesser und steht direkt dahinter.'],
        [`Zyl-Sti ISO 2338-M${p.d} m6×l-St`, 'M steht für ein Gewinde. Der Stift ist glatt.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: STIFTL.find((l) => l > p.t1 + p.t2)!, msg: 'So steht der Stift vor. Hier muss man abrunden.' }],
    tipps: () => ['Wie tief ist die ganze Bohrung?', 'Bei Schrauben rundet man auf. Überlege, was hier passiert, wenn der Stift zu lang ist.', 'Grossbuchstabe: Bohrung. Kleinbuchstabe: Welle oder Stift.'],
    loesung: (p) => { const l = stiftL(p.t1 + p.t2); return ['l_max = t_1 + t_2', `a) ${p.t1} + ${p.t2} = ${p.t1 + p.t2} mm, abgerundet auf die Nennlänge ${l} mm`, `b) ${p.t1 + p.t2} − ${l} = ${p.t1 + p.t2 - l} mm`, `c) Zyl-Sti ISO 2338-${p.d} m6×${l}-St`]; },
  }),
  task<{ i: number; d: number; l: number; o: number[][] }>({
    id: 'nbk7', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC} (S. 158); NA S. 277, TB S. 253`,
    title: 'Klausur 7: Passfeder bezeichnen (3 P)',
    gen: () => { const i = pick([...PF.keys()]), f = PF[i]; return { i, d: f.bis - pick([0, 2]), l: pick([36, 40, 45, 50]), o: ord(1) }; },
    draw: (p) => feder({ ...PF[p.i], l: p.l }),
    text: (p) => `Das Bild zeigt eine Passfeder von vorne und von oben (Masse in mm). Sie sitzt in einer Welle ⌀${p.d}. Die Wellennut ist t_1 = ${z(PF[p.i].t1)} mm tief.`,
    asks: (p) => { const { b, h, t1 } = PF[p.i], n = (x: string) => `Passfeder DIN 6885-${x}`; return [
      wahl('a) Bezeichnung', p.o[0], n(`A ${b}×${h}×${p.l}`), [
        ...(b === h ? [] : [[n(`A ${h}×${b}×${p.l}`), 'Zuerst steht die Breite b (von oben), dann die Höhe h.'] as [string, string]]),
        [n(`A ${p.l}×${b}×${h}`), 'Die Länge steht am Schluss.'],
        [n(`${b}×${h}×${p.l}`), 'Der Buchstabe für die Form fehlt. Runde Enden sind die Form A.'],
      ]),
      { k: 'b) Gerade Länge zwischen den runden Enden', unit: 'mm', v: p.l - b, d: 0, exakt: true },
      { k: 'c) So weit steht die Feder aus der Nut vor', unit: 'mm', v: r3(h - t1), d: 1, tol: 0.001 },
    ]; },
    fehler: (p) => [{ ask: 1, v: p.l - PF[p.i].b / 2, msg: 'Es sind zwei runde Enden. Jedes ist eine halbe Breite lang.' }, { ask: 2, v: PF[p.i].t1, msg: 'So tief steckt die Feder in der Welle. Gefragt ist der Rest.' }].filter((e) => e.ask !== 2 || e.v !== r3(PF[p.i].h - PF[p.i].t1)),
    tipps: () => ['Welche zwei Masse bilden den Querschnitt? Sie stehen zuerst.', 'Jedes Ende ist ein Halbkreis über die ganze Breite.', 'Ein Teil der Höhe steckt in der Welle.'],
    loesung: (p) => { const { b, h, t1 } = PF[p.i]; return ['l_g = l − b', `a) Passfeder DIN 6885-A ${b}×${h}×${p.l}: Form A, dann Breite × Höhe × Länge.`, `b) ${p.l} − ${b} = ${p.l - b} mm. Nur dieser gerade Teil trägt.`, `c) h − t_1 = ${h} − ${z(t1)} = ${z(r3(h - t1))} mm`]; },
  }),
  task<{ n: number; L: number; s1: number; x: number; o: number[][] }>({
    id: 'nbk8', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: 'Probeklausur, Zusatz zum Kapitel (Niete stehen nicht im TopDesign); NA S. 274–275',
    title: 'Klausur 8: Blindniet aus dem Magazin (3 P)',
    gen: () => { const n = pick([0, 1, 2]), r = pick(BLIND[n].L.filter((y) => y.x[0] >= 3.5 && y.L <= 14.5)); return { n, L: r.L, s1: pick([1.5, 2, 2.5]), x: r.x[0] + pick([0.5, 1]), o: ord(1) }; },
    draw: (p) => blindniet({ s1: p.s1, s2: p.x - p.s1, L: p.L, lab: { s1: `s₁ = ${z(p.s1)}`, s2: 's₂', L: z(p.L), x: 'x' } }),
    text: (p) => { const r = BLIND[p.n].L.find((y) => y.L === p.L)!; return `Im Magazin gibt es nur noch: Blindniet ISO 15973-${z(BLIND[p.n].nenn)}×${z(p.L)}-AlA/St. Die Tabelle nennt dafür die Klemmlänge x = ${z(r.x[0])} … ${z(r.x[1])} mm. Das obere Blech ist s_1 = ${z(p.s1)} mm dick.`; },
    asks: (p) => { const r = BLIND[p.n].L.find((y) => y.L === p.L)!; return [
      { k: 'a) Grösste erlaubte Dicke vom unteren Blech', unit: 'mm', v: r.x[1] - p.s1, d: 1, tol: 0.001 },
      { k: `b) Überstand h vom gesetzten Niet bei x = ${z(p.x)} mm (h ≈ L − x − 1 mm)`, unit: 'mm', v: r3(nietH(p.L, p.x)), d: 1, tol: 0.001 },
      wahl('c) Was heisst AlA/St?', p.o[0], 'Niet aus Aluminium, Dorn aus Stahl', [['Niet aus Stahl, Dorn aus Aluminium', 'Zuerst steht der Werkstoff vom Niet, dann der vom Dorn.'], ['Blech aus Aluminium, Niet aus Stahl', 'Die Bezeichnung beschreibt nur den Niet, nicht die Bleche.'], ['Niet und Dorn aus einer Legierung', 'Der Schrägstrich trennt zwei Werkstoffe für zwei Teile.']]),
    ]; },
    fehler: (p) => { const r = BLIND[p.n].L.find((y) => y.L === p.L)!; return [{ ask: 0, v: r.x[1], msg: 'Die Klemmlänge ist die Dicke von beiden Blechen zusammen.' }, { ask: 0, v: r.x[0] - p.s1, msg: 'Das ist die kleinste Dicke. Gefragt ist die grösste.' }]; },
    tipps: () => ['Die Klemmlänge x geht durch beide Bleche.', 'Nimm für a) das obere Ende vom Bereich.', 'Der Dorn wird gezogen und reisst ab. Er muss fester sein als der Niet.'],
    loesung: (p) => { const r = BLIND[p.n].L.find((y) => y.L === p.L)!; return ['s_2 = x_max − s_1', `a) ${z(r.x[1])} − ${z(p.s1)} = ${z(r.x[1] - p.s1)} mm`, `b) ${z(p.L)} − ${z(p.x)} − 1 = ${z(r3(nietH(p.L, p.x)))} mm`, 'c) AlA ist eine Aluminiumlegierung (Niet), St ist Stahl (Dorn).']; },
  }),
  task<{ d: Gew; t: number; n: number; f: 'sch' | 'mu'; o: number[][] }>({
    id: 'nbk9', karte: 'klausur', stufe: 3, familie: 'fehler', src: `${SRC} (S. 151, 154–155, 166); NA S. 250, 256–257`,
    title: 'Klausur 9: Stückliste zum Flansch prüfen (4 P)',
    gen: () => ({ d: pick([10, 12, 16]) as Gew, t: pick([10, 12, 14, 15]), n: pick([4, 6, 8]), f: pick(['sch', 'mu'] as const), o: ord(1) }),
    draw: (p) => flansch(flanschMass(p)),
    text: (p) => `Ein Flansch hat auf dem Lochkreis ${p.n} Verschraubungen wie im Bild (Scheibendicke ${z(SCHEIBE_N[p.d].h)} mm). In der Stückliste steht:<br>Pos. 3 | ${p.n} Stk. | 6kt-Schr ISO 4017-M${p.d}×${flanschL(p)}-8.8<br>Pos. 4 | ${p.f === 'sch' ? p.n : 2 * p.n} Stk. | Sch ISO 7089-${p.d}-200 HV<br>Pos. 5 | ${p.f === 'mu' ? 2 * p.n : p.n} Stk. | 6kt-Mu …<br>Eine Stückzahl ist falsch.`,
    asks: (p) => [
      { kind: 'choice' as const, k: 'a) Falsche Position', opts: ['Pos. 3', 'Pos. 4', 'Pos. 5'], a: p.f === 'sch' ? 1 : 2, why: [`Pro Verschraubung braucht es eine Schraube, also ${p.n} Stück.`, p.f === 'sch' ? undefined : `Unter dem Kopf und unter der Mutter liegt je eine Scheibe. ${2 * p.n} Stück stimmen.`, p.f === 'mu' ? undefined : `Pro Verschraubung braucht es eine Mutter, also ${p.n} Stück.`] },
      { k: 'b) Richtige Stückzahl für diese Position', unit: 'Stück', v: p.f === 'sch' ? 2 * p.n : p.n, d: 0, exakt: true },
      { k: 'c) Klemmlänge (alles zwischen Kopf und Mutter)', unit: 'mm', v: klemm(p), d: 1, tol: 0.001 },
      wahl('d) Bezeichnung für Pos. 5', p.o[0], `6kt-Mu ISO 4032-M${p.d}-8`, [
        [`6kt-Mu ISO 4032-M${p.d}×${flanschL(p)}-8`, 'Eine Mutter hat keine Nennlänge. Ihre Höhe steht in der Norm.'],
        [`6kt-Mu ISO 4032-${p.d}-8`, 'Bei der Mutter gehört das M für das Gewinde dazu. Nur bei der Scheibe steht die Nenngrösse ohne M.'],
        [`6kt-Mu ISO 4032-8-M${p.d}`, 'Zuerst steht das Gewinde, dann die Festigkeitsklasse.'],
      ]),
    ],
    fehler: (p) => [{ ask: 2, v: 2 * p.t, msg: 'Die Scheiben werden auch geklemmt.' }, { ask: 2, v: r3(2 * p.t + SCHEIBE_N[p.d].h), msg: 'Zähle die Scheiben im Bild. Es sind zwei.' }],
    tipps: () => ['Gehe die Schraube im Bild von links nach rechts durch und zähle jedes Teil.', 'Dann mal die Anzahl der Verschraubungen.', 'Der Kopf und die Mutter gehören nicht zur Klemmlänge.'],
    loesung: (p) => ['l_K = 2 · t + 2 · h', p.f === 'sch' ? `a) Pos. 4 ist falsch. Eine Scheibe liegt unter dem Kopf, eine unter der Mutter.` : 'a) Pos. 5 ist falsch. Jede Schraube hat nur eine Mutter.', p.f === 'sch' ? `b) 2 · ${p.n} = ${2 * p.n} Stück` : `b) ${p.n} Stück`, `c) 2 · ${p.t} + 2 · ${z(SCHEIBE_N[p.d].h)} = ${z(klemm(p))} mm`, `d) 6kt-Mu ISO 4032-M${p.d}-8. Zur Schraube 8.8 passt die Mutter 8.`],
  }),
  task({
    id: 'nbk10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 151–170)`,
    title: 'Klausur 10: Regeln zu Sinnbildern und Normteilen (3 P)',
    gen: () => { for (;;) { const i = mischen([...AUSSAGEN.keys()]).slice(0, 4), w = i.filter((x) => AUSSAGEN[x][1]).length; if (w > 0 && w < 4) return { i }; } },
    text: () => 'Richtig oder falsch?',
    asks: (p) => p.i.map((x, n) => { const [t, w, g] = AUSSAGEN[x]; return { kind: 'choice' as const, k: `${'abcd'[n]}) ${t}`, opts: ['richtig', 'falsch'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] }; }),
    tipps: () => ['Normteile kauft man. Eigenteile konstruiert man.', 'Stell dir das eingebaute Teil im Schnitt vor: Was liegt vorne?', 'Lies jede Zahl und jeden Buchstaben einzeln.'],
    loesung: (p) => p.i.map((x, n) => `${'abcd'[n]}) ${AUSSAGEN[x][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[x][2]}`),
  }),
];
