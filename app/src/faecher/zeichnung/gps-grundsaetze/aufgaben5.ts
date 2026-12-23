// GPS-Grundsätze, Teil 5: Hüllbedingung Ⓔ deuten und prüfen (Bildaufgaben g31–g36).
// Quellen: Normen-Auszug 2.5.10.3.2 (S. 72), Dualität 2.2.3.10 (S. 36), Taylor-Prinzip (S. 95);
// Fachkunde Metall S. 24 (Grenzlehren, Taylorscher Grundsatz) und S. 56 (Hüllbedingung prüfen).
// Eigene Teile und Werte. Normnummern nur in Text und Erklärung, nie in den Antworten.
import { task, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from './aufgaben';
import * as H from './bilderHuelle';
import { welleSpez } from './bilder14405';

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const o4 = () => [mische(5), mische(5), mische(5), mische(5)];
/** Masse in Hundertstel mm. */
const mm = (h: number) => (h / 100).toFixed(2).replace('.', ','); // Messwerte immer mit 2 Stellen
const ex = (k: string, h: number): NumAsk => ({ k, unit: 'mm', v: h / 100, exakt: true, d: 2 });
const QNA = 'nach Normen-Auszug 2.5.10.3.2 (S. 72)';

interface Mass { d: number; t: number; o: number[][] }
/** Nennmass in mm, Grenzabmass ± in Hundertstel mm. */
const mass = (): Mass => ({ d: pick([20, 25, 30, 40, 50]), t: pick([10, 20]), o: o4() });
const tolText = (p: Mass) => `⌀${p.d} ±${fmt(p.t / 100, 1)}`;
const hoch = (p: Mass) => p.d * 100 + p.t;
const tief = (p: Mass) => p.d * 100 - p.t;

// ---------- g33: Gut oder Ausschuss am Prüfprotokoll ----------
type Fall = 'gut' | 'form' | 'klein' | 'gross';
interface Prot extends Mass { e: boolean; fall: Fall; w: number[] }
const ENTSCHEID: Record<Fall, string> = {
  gut: 'Gut',
  form: 'Ausschuss: Formfehler, die Hülle ist verletzt',
  klein: 'Ausschuss: ein Zweipunktmass ist zu klein',
  gross: 'Ausschuss: ein Zweipunktmass ist zu gross',
};
/** Richtiger Entscheid: ohne Ⓔ zählt der Lehrring nicht (Unabhängigkeit). */
const entscheid = (p: Prot): Fall => (p.fall === 'form' && !p.e ? 'gut' : p.fall);
function prot(): Prot {
  const m = mass(), e = Math.random() < 0.7;
  const fall: Fall = pick(e ? ['gut', 'form', 'form', 'klein', 'gross'] : ['form', 'form', 'klein', 'gut']);
  const lo = tief(m), hi = hoch(m);
  // Messschieber 1/50: Werte auf dem 0,02-Raster, sicher innerhalb der Grenzen
  const innen = () => lo + 2 * rnd(1, (hi - lo) / 2 - 1);
  const w = [innen(), innen(), innen(), innen()];
  const i = rnd(0, 3);
  if (fall === 'klein') w[i] = lo - 2 * rnd(1, 3);
  if (fall === 'gross') w[i] = hi + 2 * rnd(1, 3);
  return { ...m, e, fall, w };
}
const ringGeht = (p: Prot) => p.fall === 'gut' || p.fall === 'klein';

export const AUFGABEN5: Task[] = [
  // ===== g31: Zeichnung mit Ⓔ deuten =====
  task<Mass & { form: H.Form }>({
    id: 'g31', karte: 'huelle', stufe: 1, familie: 'bild', title: 'Zeichnung mit Ⓔ deuten', src: `${QNA}; Fachkunde Metall S. 56`,
    gen: () => ({ ...mass(), form: pick(['krumm', 'tonne', 'sattel'] as H.Form[]) }),
    draw: (p) => welleSpez([tolText(p), '(E)']),
    text: (p) => `Auf der Zeichnung steht am Durchmesser der Welle <b>${tolText(p)}</b> mit einem eingekreisten E.`,
    asks: (p) => [
      wahl('a) Was verlangt das eingekreiste E?', p.o[0], 'Alle Zweipunktmasse ≥ Mindestmass, und die Welle passt in eine Hülle mit dem Höchstmass', [
        ['Alle Zweipunktmasse zwischen Mindest- und Höchstmass, die Form ist dabei frei', 'Das ist der Standard ohne E (Unabhängigkeit). E begrenzt zusätzlich die Form durch eine Hülle.'],
        ['Alle Zweipunktmasse ≥ Mindestmass, und die Welle passt in eine Hülle mit dem Mindestmass', 'Eine Hülle mit dem Mindestmass wäre zu eng: Keine gute Welle passt hinein. Die Hülle hat das Maximum-Material-Mass, bei der Welle das Höchstmass.'],
        ['Der Mittelwert aller Zweipunktmasse liegt zwischen Mindest- und Höchstmass', 'Das wäre ein Rangordnungsmass (SA). E heisst Hüllbedingung.'],
      ]),
      ex('b) Durchmesser der idealen Hülle', hoch(p)),
      wahl('c) Welche Angabe ohne E bedeutet dasselbe?', p.o[1], 'GN im Kreis beim Höchstmass, LP im Kreis beim Mindestmass', [
        ['LP im Kreis beim Höchstmass, GN im Kreis beim Mindestmass', 'Vertauscht. Die Hülle (GN, kleinster umschriebener Zylinder) begrenzt das Höchstmass, LP das Mindestmass.'],
        ['GX im Kreis beim Höchstmass, LP im Kreis beim Mindestmass', 'GX ist das grösste einbeschriebene Element. Das gehört zur Bohrung, nicht zur Welle.'],
        ['GG im Kreis bei beiden Grenzmassen', 'GG ist der Gauss-Zylinder. Er mittelt die Form und ist keine Hülle.'],
      ]),
    ],
    fehler: (p): Fehler[] => [{ ask: 1, v: tief(p) / 100, msg: 'Das ist das Mindestmass. Die Hülle hat bei der Welle das Höchstmass (Maximum-Material-Mass).' }],
    tipps: () => [
      'Das E steht für «envelope» (Hülle).',
      'E verlangt zwei Dinge: eine Grenze für jedes örtliche Mass und eine ideale Hülle, die nicht durchbrochen werden darf.',
      'Bei der Welle liegt das Maximum-Material-Mass oben. Dort sitzt die Hülle.',
    ],
    loesung: (p) => [
      'Formel ohne Zahlen: Hülle der Welle = Höchstmass = Nennmass + oberes Abmass',
      `a) Höchstmass ${mm(hoch(p))} mm, Mindestmass ${mm(tief(p))} mm. Jedes Zweipunktmass ≥ ${mm(tief(p))} mm, und die Welle muss in eine ideale Hülle ⌀${mm(hoch(p))} mm passen (Normen-Auszug 2.5.10.3.2).`,
      `b) Hülle = Höchstmass = ${p.d} + ${fmt(p.t / 100, 2)} = ${mm(hoch(p))} mm.`,
      'c) Die Fachkunde schreibt dasselbe ohne E: oberes Grenzmass mit GN (Hüllmass), unteres mit LP (Zweipunktmass).',
      'Das Lösungsbild zeigt eine Welle mit übertriebenem Formfehler in der Hülle.',
    ],
    loesungsbild: (p) => H.huelleDeutung({ form: p.form, huelle: `Hülle ⌀${mm(hoch(p))}`, lp: `jedes Zweipunktmass LP ≥ ${mm(tief(p))}` }),
  }),

  // ===== g32: Messschieber und Lehrring (Dualität) =====
  task<Mass>({
    id: 'g32', karte: 'huelle', stufe: 2, familie: 'bild', title: 'Messschieber und Lehrring', src: `${QNA}; Dualität 2.2.3.10 (S. 36); Fachkunde Metall S. 24, 56`,
    gen: mass,
    draw: () => H.pruefmittel('welle'),
    text: (p) => `Eine Welle <b>${tolText(p)} Ⓔ</b> wird mit zwei Prüfmitteln geprüft: 1 Messschieber, 2 Lehrring (Gutlehre).`,
    asks: (p) => [
      wahl('a) Was prüfst du mit dem Messschieber (1)?', p.o[0], 'Jedes Zweipunktmass gegen das Mindestmass', [
        ['Die Hülle gegen das Höchstmass', 'Die Hülle prüft man durch Paarung über die ganze Länge, also mit dem Lehrring.'],
        ['Die Form über die ganze Länge', 'Der Messschieber berührt nur zwei Punkte. Die Form über die Länge sieht er nicht.'],
        ['Den Mittelwert aller Durchmesser', 'Ein Mittelwert (SA) ist hier nicht verlangt. E verlangt Zweipunktmasse und Hülle.'],
      ]),
      wahl('b) Was prüfst du mit dem Lehrring (2)?', p.o[1], 'Die Hülle: Mass und Form gegen das Höchstmass', [
        ['Nur ein Zweipunktmass gegen das Höchstmass', 'Der Ring umfasst die Welle ganz und wird über die ganze Länge geschoben. Er prüft Mass und Form zusammen.'],
        ['Die Hülle: Mass und Form gegen das Mindestmass', 'Ein Ring mit dem Mindestmass ginge über keine gute Welle. Die Gutlehre hat das Höchstmass.'],
        ['Die Rauheit der Mantelfläche', 'Rauheit prüft man mit dem Tastschnittgerät, nicht mit einer Lehre.'],
      ]),
      ex('c) Durchmesser des Lehrrings', hoch(p)),
      wahl('d) Auf der Zeichnung steht kein Prüfmittel. Was gilt?', p.o[2], 'Die Zeichnung legt fest, was gilt. Das Prüfmittel wählt die prüfende Partei.', [
        ['Ohne Prüfmittel auf der Zeichnung ist das Mass nicht prüfbar und nicht gültig.', 'Doch, es gilt. Die Spezifikation ist unabhängig vom Messverfahren (Grundsatz der Dualität).'],
        ['Mit dem E muss man immer einen Lehrring nehmen, nichts anderes.', 'Nein. Auch eine Koordinatenmessmaschine kann die Hülle prüfen. Die Zeichnung schreibt das Gerät nicht vor.'],
        ['Das gewählte Prüfmittel bestimmt, welche Anforderung für das Teil gilt.', 'Umgekehrt: Die Spezifikation gilt. Das Prüfmittel soll sie möglichst gut nachbilden.'],
      ]),
    ],
    fehler: (p): Fehler[] => [{ ask: 2, v: tief(p) / 100, msg: 'Das ist das Mindestmass. Die Gutlehre muss über jede gute Welle gehen, auch über die dickste: Höchstmass.' }],
    tipps: () => [
      'Der Messschieber berührt die Welle an zwei gegenüberliegenden Punkten.',
      'Der Lehrring umfasst die Welle ganz. Das nennt man Paarung.',
      'Grundsatz der Dualität: Spezifikation (was gilt) und Verifikation (wie man prüft) sind getrennt.',
    ],
    loesung: (p) => [
      'Formel ohne Zahlen: Lehrring (Gutlehre der Welle) = Höchstmass',
      `a) Messschieber = Zweipunktmass. Jede Messstelle ≥ Mindestmass ${mm(tief(p))} mm.`,
      `b) Lehrring = Paarung über die ganze Länge. Er prüft die Hülle, also Mass und Form zusammen.`,
      `c) Lehrring ⌀ = Höchstmass = ${mm(hoch(p))} mm. Geht er über die ganze Welle, ist die Hülle eingehalten.`,
      'd) Grundsatz der Dualität (Normen-Auszug 2.2.3.10): Die Spezifikation gilt unabhängig vom Messverfahren. Der Unterschied zwischen Spezifikation und Prüfung ist die Methodenunsicherheit.',
    ],
  }),

  // ===== g33: Gut oder Ausschuss am Prüfprotokoll =====
  task<Prot>({
    id: 'g33', karte: 'huelle', stufe: 2, familie: 'begruenden', title: 'Gut oder Ausschuss?', src: `${QNA}; Grundsatz der Unabhängigkeit; Fachkunde Metall S. 56`,
    gen: prot,
    draw: (p) => H.protokoll(p.e ? [tolText(p), '(E)'] : [tolText(p)], p.w.map((x) => (x / 100).toFixed(2).replace('.', ',')), `Lehrring (Gutlehre): ${ringGeht(p) ? 'geht über die ganze Länge' : 'geht nicht drüber'}`),
    text: (p) => `Prüfprotokoll einer Welle <b>${tolText(p)}${p.e ? ' Ⓔ' : ''}</b>. Zweipunktmass mit dem Messschieber an 4 Stellen, dazu ein Lehrring. Auf der Zeichnung steht keine weitere Toleranz für die Form.`,
    asks: (p) => [
      wahl('a) Entscheid', p.o[0], ENTSCHEID[entscheid(p)], (Object.keys(ENTSCHEID) as Fall[]).filter((f) => f !== entscheid(p)).map((f) => [ENTSCHEID[f], {
        gut: 'Nein. Prüfe jede Messstelle und, falls E dasteht, den Lehrring.',
        form: p.e ? 'Der Lehrring geht drüber. Die Hülle ist eingehalten.' : 'Ohne E gibt es keine Hülle. Die Form ist durch das Mass nicht begrenzt (Unabhängigkeit).',
        klein: `Kein Wert liegt unter dem Mindestmass ${mm(tief(p))} mm.`,
        gross: `Kein Wert liegt über dem Höchstmass ${mm(hoch(p))} mm.`,
      }[f]] as [string, string])),
      ex('b) Durchmesser des Lehrrings', hoch(p)),
    ],
    fehler: (p): Fehler[] => [{ ask: 1, v: tief(p) / 100, msg: 'Das ist das Mindestmass. Die Gutlehre für die Welle hat das Höchstmass.' }],
    tipps: (p) => [
      `Grenzmasse: ${mm(tief(p))} mm und ${mm(hoch(p))} mm. Vergleiche jede Messstelle.`,
      p.e ? 'Mit E zählt auch der Lehrring: Geht er nicht drüber, ist die Hülle verletzt.' : 'Ohne E gilt die Unabhängigkeit: Nur die Zweipunktmasse zählen. Der Lehrring prüft etwas, das die Zeichnung nicht verlangt.',
      'Ein Zweipunktmass über dem Höchstmass verletzt mit E auch die Hülle. Der Grund ist aber das zu grosse Mass.',
    ],
    loesung: (p) => {
      const r = entscheid(p);
      const ausser = p.w.map((w, i) => ({ w, i })).filter((x) => x.w < tief(p) || x.w > hoch(p));
      return [
        'Formel ohne Zahlen: Mindestmass ≤ jedes Zweipunktmass ≤ Höchstmass; Lehrring = Höchstmass',
        `Zweipunktmasse: ${p.w.map(mm).join(' · ')} mm. Grenzen ${mm(tief(p))} … ${mm(hoch(p))} mm.`,
        ausser.length ? `Stelle ${ausser[0].i + 1}: ${mm(ausser[0].w)} mm liegt ${ausser[0].w < tief(p) ? 'unter dem Mindestmass' : 'über dem Höchstmass'}.` : 'Alle vier Zweipunktmasse liegen in der Toleranz.',
        p.e
          ? (ringGeht(p) ? 'Der Lehrring geht drüber: Die Hülle ist eingehalten.' : 'Der Lehrring geht nicht drüber: Die Hülle ist verletzt.')
          : 'Ohne E prüft die Zeichnung nur das Zweipunktmass (Standard LP, Unabhängigkeit). Der Lehrring zählt nicht.',
        `a) ${ENTSCHEID[r]}.`,
        `b) Lehrring ⌀ = Höchstmass = ${mm(hoch(p))} mm.`,
      ];
    },
  }),

  // ===== g34: Bohrung mit Ⓔ prüfen =====
  task<Mass>({
    id: 'g34', karte: 'huelle', stufe: 2, familie: 'rechnen', title: 'Bohrung mit Ⓔ prüfen', src: `${QNA}; Fachkunde Metall S. 24, 56`,
    gen: mass,
    draw: () => H.pruefmittel('bohrung'),
    text: (p) => `Eine Bohrung <b>${tolText(p)} Ⓔ</b> wird geprüft: 1 mit den Innenmessschnäbeln des Messschiebers, 2 mit der Gutseite eines Grenzlehrdorns.`,
    asks: (p) => [
      ex('a) Durchmesser der Gutseite des Dorns', tief(p)),
      ex('b) Grösstes erlaubtes Zweipunktmass', hoch(p)),
      wahl('c) Alle Zweipunktmasse stimmen, aber der Dorn geht nicht hinein. Entscheid?', p.o[0], 'Ausschuss: Die Hülle ist verletzt, die Form stimmt nicht', [
        ['Gut: Alle Zweipunktmasse liegen in der Toleranz', 'Mit E reicht das nicht. Die Bohrung muss auch den idealen Zylinder mit dem Mindestmass aufnehmen.'],
        ['Ausschuss: Die Bohrung ist an einer Stelle zu gross', 'Zu gross zeigt der Messschieber, und der hat nichts gefunden. Der Dorn klemmt, weil die Form nicht stimmt.'],
        ['Gut: Der Mittelwert der Zweipunktmasse stimmt', 'Ein Mittelwert ist hier nicht verlangt. Mit E muss die Hülle eingehalten sein.'],
      ]),
    ],
    fehler: (p): Fehler[] => [
      { ask: 0, v: hoch(p) / 100, msg: 'Das ist das Höchstmass. Die Gutseite muss in jede gute Bohrung passen, auch in die engste: Mindestmass.' },
      { ask: 1, v: tief(p) / 100, msg: 'Das ist das Mindestmass. Bei der Bohrung begrenzt das Zweipunktmass die obere Seite.' },
    ],
    tipps: () => [
      'Bei der Bohrung liegt das Maximum-Material-Mass unten (wenig ausgebohrt = viel Material).',
      'Die Hülle der Bohrung ist das grösste einbeschriebene Element (GX). Es muss mindestens das Mindestmass haben.',
      'Die Gutseite des Dorns ist ein voller, langer Zylinder: Sie prüft Mass und Form (Taylor).',
    ],
    loesung: (p) => [
      'Formel ohne Zahlen: Gutseite Dorn = Mindestmass; Zweipunktmass ≤ Höchstmass',
      `a) Gutseite = Mindestmass = ${p.d} − ${fmt(p.t / 100, 2)} = ${mm(tief(p))} mm.`,
      `b) Zweipunktmass ≤ Höchstmass = ${mm(hoch(p))} mm (Ausschussseite, nur ein Mass).`,
      'c) Ausschuss. Geht die Gutseite nicht hinein, obwohl jedes Zweipunktmass stimmt, ist die Bohrung krumm, oval oder verjüngt: Die Hülle ist verletzt.',
    ],
  }),

  // ===== g35: Taylorscher Grundsatz =====
  task<Mass>({
    id: 'g35', karte: 'huelle', stufe: 3, familie: 'waswaere', title: 'Taylorscher Grundsatz', src: 'nach Fachkunde Metall S. 24 (Taylorscher Grundsatz) und Normen-Auszug S. 95 (Taylor-Prinzip)',
    gen: mass,
    draw: () => H.taylor(),
    text: (p) => `Eine Welle <b>${tolText(p)} Ⓔ</b> ist krumm (übertrieben gezeichnet). Jedes Zweipunktmass liegt in der Toleranz. Sie wird mit 1 der Gutseite einer Grenzrachenlehre und 2 einem Lehrring geprüft. Beide haben das Höchstmass.`,
    asks: (p) => [
      wahl('a) Warum geht die Rachenlehre (1) drüber?', p.o[0], 'Sie prüft nur das Zweipunktmass an einer Stelle', [
        ['Sie hat ein grösseres Mass als der Lehrring', 'Nein. Beide haben das Höchstmass. Der Unterschied ist die Form der Lehre.'],
        ['Sie prüft Mass und Form über die ganze Länge', 'Das kann nur eine Lehre, die das Teil ganz umfasst, wie der Lehrring.'],
        ['Krumme Wellen erkennt man nur mit der Messuhr', 'Der Lehrring erkennt sie auch: Er klemmt.'],
      ]),
      wahl('b) Was sagt der Taylorsche Grundsatz?', p.o[1], 'Gutlehre prüft Mass und Form, Ausschusslehre nur ein Mass', [
        ['Gutlehre prüft nur ein Mass, Ausschusslehre Mass und Form', 'Vertauscht. Die Gutlehre verkörpert das Gegenstück, also Mass und Form.'],
        ['Gut- und Ausschusslehre prüfen beide Mass und Form', 'Nein. Die Ausschussseite soll nur ein einzelnes Mass prüfen, z. B. den Durchmesser.'],
        ['Gut- und Ausschusslehre prüfen beide nur ein Mass', 'Dann bliebe die Form ungeprüft. Die Gutlehre muss Mass und Form prüfen.'],
      ]),
      wahl('c) Entscheid nach Zeichnung', p.o[2], 'Ausschuss, die Hülle ist verletzt', [
        ['Gut, alle Zweipunktmasse stimmen', 'Das gälte ohne E. Mit E muss die Welle auch durch den Lehrring gehen.'],
        ['Gut, die Rachenlehre ist das genauere Prüfmittel', 'Nein. Die Rachenlehre-Gutseite verletzt den Taylorschen Grundsatz. Sie übersieht die Krümmung.'],
        ['Ausschuss, ein Zweipunktmass ist zu gross', 'Nein. Alle Zweipunktmasse stimmen. Die Krümmung verletzt die Hülle.'],
      ]),
    ],
    tipps: () => [
      'Die Rachenlehre berührt die Welle nur oben und unten an einer Stelle.',
      'Der Lehrring umfasst die Welle ganz und wird über die ganze Länge geschoben.',
      'Gutlehren verkörpern Mass und Form, Ausschusslehren sind reine Masslehren.',
    ],
    loesung: (p) => [
      `a) Die Rachenlehre prüft nur ein Zweipunktmass. An jeder Stelle ist der Durchmesser ≤ ${mm(hoch(p))} mm, also geht sie drüber.`,
      'b) Taylorscher Grundsatz (Fachkunde S. 24): Die Gutlehre prüft Mass und Form durch Paarung. Die Ausschusslehre prüft nur einzelne Masse. Eine Grenzrachenlehre entspricht ihm darum nicht ganz.',
      `c) Mit E gilt die Hülle ⌀${mm(hoch(p))} mm. Der Lehrring klemmt: Ausschuss. Das Taylor-Prinzip war früher der Standard bei ISO-Passungen; heute muss man dafür E angeben (Normen-Auszug S. 95).`,
    ],
  }),

  // ===== g36: Wie krumm darf die Welle sein? =====
  task<Mass & { x: number }>({
    id: 'g36', karte: 'huelle', stufe: 3, familie: 'rechnen', title: 'Wie krumm darf die Welle sein?', src: `${QNA}; Grundsatz der Unabhängigkeit`,
    gen: () => { const m = mass(); return { ...m, x: tief(m) + 2 * rnd(0, m.t - 1) }; },
    draw: () => H.huelleDeutung({ form: 'krumm', huelle: 'Hülle = Höchstmass', lp: 'überall gleiches Zweipunktmass LP', f: true }),
    text: (p) => `Welle <b>${tolText(p)} Ⓔ</b>. Die Achse ist leicht gebogen (übertrieben gezeichnet). Mit dem Messschieber misst du überall dasselbe Zweipunktmass: <b>${mm(p.x)} mm</b>.`,
    asks: (p) => [
      ex('a) Grösste erlaubte Krümmung f (Pfeilhöhe)', hoch(p) - p.x),
      wahl('b) Eine Welle hat überall genau das Höchstmass. Wie krumm darf sie sein?', p.o[0], 'Gar nicht, sie muss vollkommen gerade sein', [
        ['So krumm wie die ganze Masstoleranz', 'Das gilt nur, wenn die Welle überall das Mindestmass hat.'],
        ['Beliebig, weil alle Zweipunktmasse stimmen', 'Mit E nicht: Die Hülle mit dem Höchstmass begrenzt die Form.'],
        ['Halb so krumm wie die Masstoleranz', 'Nein. Beim Höchstmass bleibt in der Hülle kein Platz für eine Krümmung.'],
      ]),
      wahl('c) Gleiche Welle, aber ohne E. Wie krumm darf sie sein?', p.o[1], 'Das Mass begrenzt die Krümmung nicht', [
        ['Höchstens so viel wie mit E', 'Ohne E gilt die Unabhängigkeit: Mass und Form sind getrennt.'],
        ['Höchstens so viel wie die halbe Masstoleranz', 'Diese Regel gibt es nicht. Ohne E braucht es eine eigene Formtoleranz.'],
        ['Gar nicht, jede Welle muss gerade sein', 'Ohne Formtoleranz oder E ist die Geradheit durch das Mass nicht begrenzt.'],
      ]),
    ],
    fehler: (p): Fehler[] => [
      ...(p.x - tief(p) > 0 ? [{ ask: 0, v: (p.x - tief(p)) / 100, msg: 'Du hast vom Mindestmass aus gerechnet. Die Hülle hat das Höchstmass: f = Höchstmass − Zweipunktmass.' }] : []),
      { ask: 0, v: 2 * p.t / 100, msg: 'Das ist die ganze Masstoleranz. Sie steht nur zur Verfügung, wenn die Welle überall das Mindestmass hat.' },
    ].filter((f) => Math.abs(f.v - (hoch(p) - p.x) / 100) > 0.001),
    tipps: () => [
      'Eine gebogene Welle braucht eine Hülle von Zweipunktmass + Krümmung f.',
      'Die Hülle darf höchstens das Höchstmass haben.',
      'f = Höchstmass − Zweipunktmass.',
    ],
    loesung: (p) => [
      'Formel ohne Zahlen: f = Höchstmass − Zweipunktmass',
      `Höchstmass = ${mm(hoch(p))} mm. Benötigte Hülle = Zweipunktmass + f.`,
      `a) f ≤ ${mm(hoch(p))} − ${mm(p.x)} = ${mm(hoch(p) - p.x)} mm.`,
      'b) Hat die Welle überall das Höchstmass, füllt sie die Hülle ganz aus: Sie muss ideal gerade und rund sein.',
      'c) Ohne E gilt die Unabhängigkeit (ISO 8015): Das Zweipunktmass begrenzt die Krümmung nicht. Dafür braucht es eine Formtoleranz, z. B. Geradheit.',
    ],
  }),
];
