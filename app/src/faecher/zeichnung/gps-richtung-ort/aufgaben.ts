// Kapitel «GPS: Richtung und Ort mit Bezugssystem» (A16, GPS-Paket G6, 22.12.2026).
// Quellen privat: ISO-GPS-Guide s074-2, s076-1, s082-2, s085-1, s086-1…2, s091-2, s095-1, s099-1;
// Normen-Auszug S. 127 (Namen, TED), 137 (Bezug A-B), 138 (TED), 139–142 (Zonen); Fachkunde S. 66–68 (Lauf, Versatz).
// Eigene Teile, eigene Werte. Alle Resultate werden hier gerechnet.
import { task, type Ask, type ChoiceAsk } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { z, type GtZeile } from '../../../core/gps';
import { el } from '../../../core/draw/svg';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';
import { aufLaenge, einfacherLauf, gesamtLauf, neigungsAbweichung, spann, versatz, zulWinkelfehler } from './rechnen';

const GUIDE = 'nach ISO-GPS-Guide';
/** Tausendstel → Text mit 3 Stellen */
const um = (n: number) => (n / 1000).toFixed(3).replace('.', ',').replace('-', '−');
/** Hundertstel → Text mit 2 Stellen und Vorzeichen */
const hs = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + (Math.abs(n) / 100).toFixed(2).replace('.', ',');
const h2 = (n: number) => fmt(n / 100, 2);
const reihen = (n: number) => Array.from({ length: n }, () => mische(5));
const urteil = (k: string, gut: boolean, warum: string): ChoiceAsk => ({
  kind: 'choice', k, opts: ['Gut', 'Ausschuss'], a: gut ? 0 : 1, why: gut ? [undefined, warum] : [warum, undefined],
});

// ---------- Karte «richtung» ----------
interface P1 { t1: number; t2: number; LM: number; dh: number; o: number[][] }
const L1 = 80;
const ro1 = task<P1>({
  id: 'ro1', karte: 'richtung', stufe: 2, familie: 'bild', title: 'Gelenkbock: Achse parallel zu Achse und zu Ebene', src: 'NA S. 140',
  gen() {
    for (;;) {
      const p = { t1: pick([30, 40, 50]), t2: pick([10, 15, 20]), LM: pick([120, 160, 200]), dh: pick([15, 18, 24, 30, 36, 45]), o: reihen(1) };
      const f = aufLaenge(p.dh, L1, p.LM);
      if (Math.abs(f - p.t2) > 1.5 && Math.abs(p.dh - p.t2) > 1) return p;
    }
  },
  draw: () => B.gelenkbock(),
  text: (p) =>
    `Gelenkbock im Schnitt, ${L1} mm breit. Toleriert ist die <span class="cV">orange</span> Achse der oberen Bohrung ⌀12. Sie hat zwei Anforderungen:<br>1. Sie liegt in einem <b>Zylinder</b> ⌀${um(p.t1).slice(0, 4)}, der parallel zur Achse A der unteren Bohrung ist.<br>2. Sie liegt zwischen <b>zwei Ebenen</b> im Abstand ${fmt(p.t2 / 1000, 3)}, die parallel zur Unterseite B sind.<br>Zum Prüfen steckt ein Messdorn in der oberen Bohrung. Das Teil steht mit B auf dem Messtisch. Auf der Messlänge ${p.LM} mm steigt der Dorn um ${um(p.dh)} mm.`,
  asks: (p) => [
    { kind: 'rahmen', k: 'a) Toleranzindikator für Anforderung 1', soll: [z('parallelitaet', fmt(p.t1 / 1000, 3), ['A'], { zone: '⌀' })] },
    { kind: 'rahmen', k: 'b) Toleranzindikator für Anforderung 2', soll: [z('parallelitaet', fmt(p.t2 / 1000, 3), ['B'])], hilfe: { zone: 'Hier begrenzen zwei Ebenen die Achse, kein Zylinder. Also kein ⌀.' } },
    { k: `c) Parallelitätsabweichung zu B auf die Bohrungslänge ${L1} mm`, unit: 'mm', v: aufLaenge(p.dh, L1, p.LM) / 1000, d: 4 },
    urteil('d) Ist Anforderung 2 erfüllt?', aufLaenge(p.dh, L1, p.LM) <= p.t2, 'Vergleiche das Resultat von c) mit der Zone von Anforderung 2.'),
    wahl('e) Was begrenzt Anforderung 2 nicht?', p.o[0], 'das Schwenken nach vorne oder hinten', [
      ['das Steigen von links nach rechts', 'Steigt die Achse, ändert sich ihr Abstand zu B. Genau das begrenzen die zwei Ebenen.'],
      ['das Durchbiegen nach oben oder unten', 'Eine krumme Achse muss auch ganz zwischen den zwei Ebenen liegen. Das ist begrenzt.'],
      ['das Fallen von links nach rechts', 'Auch beim Fallen ändert sich der Abstand zu B. Die Ebenen begrenzen das.'],
    ]),
  ],
  fehler: (p) => [{ ask: 2, v: p.dh / 1000, msg: `Das ist der Wert auf ${p.LM} mm Messlänge. Die Bohrung ist nur ${L1} mm lang: umrechnen.` }],
  tipps: (p) => [
    'Zylinder als Zone → ⌀ vor dem Wert. Zwei Ebenen als Zone → kein ⌀.',
    `Der Dorn verlängert die Achse. Strahlensatz: f : ${L1} = Δh : ${p.LM}.`,
    'Zwei Ebenen parallel zu B begrenzen nur die Höhe. Seitlich ist die Achse frei. Darum braucht es dafür Anforderung 1.',
  ],
  loesung: (p) => [
    `a) Parallelität | ⌀${fmt(p.t1 / 1000, 3)} | A. Achse zu Achse, Zone ist ein Zylinder.`,
    `b) Parallelität | ${fmt(p.t2 / 1000, 3)} | B. Achse zu Ebene, Zone sind zwei Ebenen. Beide Zeilen stehen am gleichen Pfeil, die grössere Toleranz oben.`,
    'f = Δh · L : L_M',
    `c) f = ${um(p.dh)} · ${L1} : ${p.LM} = ${fmt(aufLaenge(p.dh, L1, p.LM) / 1000, 4)} mm.`,
    `d) ${fmt(aufLaenge(p.dh, L1, p.LM) / 1000, 4)} mm ${aufLaenge(p.dh, L1, p.LM) <= p.t2 ? '≤' : '>'} ${fmt(p.t2 / 1000, 3)} mm: ${aufLaenge(p.dh, L1, p.LM) <= p.t2 ? 'gut' : 'Ausschuss'}.`,
    'e) Schwenkt die Achse nach vorne oder hinten, bleibt sie gleich hoch über B. Das merkt nur Anforderung 1 (Zylinder zu A).',
  ],
  loesungsbild: (p) => B.gelenkbock([z('parallelitaet', fmt(p.t1 / 1000, 3), ['A'], { zone: '⌀' }), z('parallelitaet', fmt(p.t2 / 1000, 3), ['B'])]),
});

interface P2 { b: number; w: number; t: number; o: number[][] }
const f2 = (p: P2) => neigungsAbweichung(p.b, p.w / 100);
const ro2 = task<P2>({
  id: 'ro2', karte: 'richtung', stufe: 3, familie: 'waswaere', title: 'Rechtwinklig zu A oder zu A und B?', src: `${GUIDE} S. 82; NA S. 137, 140`,
  gen() {
    for (;;) {
      const p = { b: pick([60, 80, 100, 120]), w: pick([2, 3, 4, 5, 8, 10]), t: pick([5, 8, 10]), o: reihen(2) };
      if (Math.abs(f2(p) - p.t / 100) > 0.008) return p;
    }
  },
  draw: (p) => B.platteDraufsicht({ b: p.b }),
  text: (p) =>
    `Eine Platte in der Draufsicht. A ist die Unterseite, B die rechte Seitenfläche. Die <span class="cV">orange</span> Stirnfläche ist eben und steht genau senkrecht auf A. Von oben gesehen ist sie aber um ${fmt(p.w / 100, 2)}° verdreht: Zu B hat sie nicht genau 90°. Die Fläche ist ${p.b} mm breit. Die Zone hat den Abstand ${h2(p.t)} mm.`,
  asks: (p) => [
    { kind: 'rahmen', k: 'a) Die Zone soll rechtwinklig zu A und zusätzlich zu B stehen. Fülle den Indikator aus.', soll: [z('rechtwinkligkeit', h2(p.t), ['A', 'B'])] },
    { k: 'b) Abweichung auf die Breite («?» im Bild)', unit: 'mm', v: f2(p), d: 3 },
    urteil('c) Urteil mit Bezug A und B', f2(p) <= p.t / 100, 'Mit B steht die Richtung der Zone auch von oben gesehen fest. Vergleiche b) mit der Zone.'),
    urteil('d) Urteil, wenn nur der Bezug A im Indikator steht', true, 'Nur mit A darf sich die Zone um die Senkrechte zu A drehen. Sie dreht sich mit der Fläche mit.'),
    wahl(`e) Die Bohrung hat Rechtwinkligkeit ⌀${h2(p.t)} zu A. Bringt B dort etwas?`, p.o[0], 'Nein, der Zylinder steht schon mit A fest.', [
      ['Ja, B legt den Abstand der Bohrung fest.', 'Rechtwinkligkeit ist eine Richtungstoleranz. Den Abstand legt erst eine Positionstoleranz fest.'],
      ['Ja, ohne B darf der Zylinder schräg stehen.', 'Senkrecht auf A ist nur eine Richtung möglich. Der Zylinder kann nicht schräg stehen.'],
      ['Nein, Achsen haben nie zwei Bezüge.', 'Achsen können zwei Bezüge haben, z. B. eine schräge Bohrung. Hier genügt aber A.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: f2(p) / 2, msg: 'Nicht halbieren. Gesucht ist die ganze Abweichung vom einen zum anderen Ende der Fläche.' }],
  tipps: (p) => [
    'Stell dir die Zone als zwei Glasscheiben vor, die senkrecht auf dem Tisch A stehen. Kannst du sie noch drehen?',
    `Rechtwinkliges Dreieck: Ankathete ${p.b} mm, Winkel ${fmt(p.w / 100, 2)}°, Gegenkathete gesucht.`,
    'Mit A allein ist nur «senkrecht» fest. Erst B legt fest, wohin die Scheiben zeigen. Ein Zylinder sieht nach dem Drehen gleich aus.',
  ],
  loesung: (p) => [
    `a) Rechtwinkligkeit | ${h2(p.t)} | A | B. Kein ⌀, denn toleriert ist eine Fläche.`,
    'f = b · tan α',
    `b) f = ${p.b} · tan ${fmt(p.w / 100, 2)}° = ${fmt(f2(p), 3)} mm.`,
    `c) ${fmt(f2(p), 3)} mm ${f2(p) <= p.t / 100 ? '≤' : '>'} ${h2(p.t)} mm: ${f2(p) <= p.t / 100 ? 'gut' : 'Ausschuss'}.`,
    'd) Nur mit A dreht sich die Zone mit. Die Fläche ist eben und senkrecht auf A, also gut.',
    'e) Ein Zylinder senkrecht auf A sieht nach jedem Drehen gleich aus. B ändert nichts.',
  ],
  loesungsbild: (p) => B.zonenDrehung(h2(p.t), f2(p) <= p.t / 100),
});

interface P3 { w: number; L: number; m: number; t: number; o: number[][] }
const f3 = (p: P3) => neigungsAbweichung(p.L, p.m / 60);
const ro3 = task<P3>({
  id: 'ro3', karte: 'neigung', stufe: 2, familie: 'rechnen', title: 'Keilstück: Winkelfehler in mm umrechnen', src: 'NA S. 127, 138',
  gen() {
    for (;;) {
      const p = { w: pick([15, 20, 25]), L: pick([50, 60, 80, 100]), m: pick([2, 3, 4, 5, 6]), t: pick([4, 5, 6, 8, 10]), o: reihen(1) };
      if (Math.abs(f3(p) - p.t / 100) > 0.006) return p;
    }
  },
  draw: (p) => B.keilstueck({ w: p.w, L: p.L, t: h2(p.t) }),
  text: (p) =>
    `Die schräge Fläche des Keilstücks hat einen Neigungswinkel mit Toleranz ${h2(p.t)} mm zu A. Der Winkelmesser zeigt ${p.w}° ${p.m}′. Die Fläche ist eben und L = ${p.L} mm lang.`,
  asks: (p) => [
    { k: 'a) Winkelfehler in Grad (dezimal)', unit: '°', v: p.m / 60, d: 4 },
    { k: 'b) Neigungsabweichung f auf die Länge L', unit: 'mm', v: f3(p), d: 3 },
    urteil('c) Ist die Fläche gut?', f3(p) <= p.t / 100, 'Vergleiche f mit dem Wert im Toleranzindikator.'),
    { k: 'd) Grösster erlaubter Winkelfehler (Winkelminuten)', unit: '′', v: zulWinkelfehler(p.t / 100, p.L) * 60, d: 2 },
    wahl('e) Gleicher Toleranzwert, aber die Fläche ist doppelt so lang. Wie gross darf der Winkelfehler sein?', p.o[0], 'etwa halb so gross', [
      ['etwa doppelt so gross', 'Auf der längeren Fläche macht derselbe Winkel mehr mm aus. Er muss also kleiner sein.'],
      ['genau gleich gross', 'Das gälte bei einer Winkeltoleranz in Grad. Hier ist die Zone in mm festgelegt.'],
      ['etwa ein Viertel so gross', 'Abweichung und Länge sind proportional: doppelte Länge, halber Winkel.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.m / 100, msg: '1° hat 60 Winkelminuten, nicht 100.' },
    { ask: 1, v: neigungsAbweichung(p.L, p.m / 100), msg: '1° hat 60 Winkelminuten, nicht 100. Rechne a) nochmals.' },
  ],
  tipps: (p) => [
    `${p.w}° im Rechteck ist theoretisch genau. Der Winkelfehler ist nur der Rest: ${p.m}′. 60′ = 1°.`,
    'Rechtwinkliges Dreieck: L ist die Ankathete, f die Gegenkathete, Δα der Winkel.',
    'Umgekehrt: tan Δα = t : L. Danach Grad mal 60 = Winkelminuten.',
  ],
  loesung: (p) => [
    `a) Δα = ${p.m} : 60 = ${fmt(p.m / 60, 4)}°.`,
    'f = L · tan Δα',
    `b) f = ${p.L} · tan ${fmt(p.m / 60, 4)}° = ${fmt(f3(p), 3)} mm.`,
    `c) ${fmt(f3(p), 3)} mm ${f3(p) <= p.t / 100 ? '≤' : '>'} ${h2(p.t)} mm: ${f3(p) <= p.t / 100 ? 'gut' : 'Ausschuss'}.`,
    'tan Δα = t : L',
    `d) tan Δα = ${h2(p.t)} : ${p.L} → Δα = ${fmt(zulWinkelfehler(p.t / 100, p.L), 4)}° = ${fmt(zulWinkelfehler(p.t / 100, p.L) * 60, 2)}′.`,
    'e) Doppelte Länge, gleiche Zone in mm: nur noch halber Winkelfehler. Der Toleranzwert ist immer in mm, nie in Grad.',
  ],
  loesungsbild: (p) => B.keilstueck({ w: p.w, L: p.L, t: h2(p.t), zone: h2(p.t) }),
});

type F4 = 'ohneD' | 'symbol' | 'tausch' | 'nurA';
const FALSCH4: Record<F4, { zeile: (t: string) => GtZeile; warum: string }> = {
  ohneD: { zeile: (t) => z('neigung', t, ['A', 'B']), warum: '⌀ fehlt. Toleriert ist eine Achse, die Zone ist ein Zylinder.' },
  symbol: { zeile: (t) => z('rechtwinkligkeit', t, ['A', 'B'], { zone: '⌀' }), warum: 'Falsches Symbol. ⊥ gilt nur für 90°. Hier steht ein anderer Winkel im Rechteck: Neigungswinkel ∠.' },
  tausch: { zeile: (t) => z('neigung', t, ['B', 'A'], { zone: '⌀' }), warum: 'Die Bezüge sind vertauscht. Das Teil liegt zuerst auf A auf, also ist A der Primärbezug.' },
  nurA: { zeile: (t) => z('neigung', t, ['A'], { zone: '⌀' }), warum: 'Der Bezug B fehlt. Nur mit A darf die schräge Zone in jede Himmelsrichtung zeigen.' },
};
interface P4 { f: F4; w: number; d: number; t: string; o: number[][] }
const soll4 = (p: P4) => [z('neigung', p.t, ['A', 'B'], { zone: '⌀' })];
const ro4 = task<P4>({
  id: 'ro4', karte: 'neigung', stufe: 3, familie: 'fehler', title: 'Schräge Bohrung: Indikator korrigieren und setzen', src: `${GUIDE} S. 85; NA S. 127, 138`,
  gen: () => ({ f: pick(Object.keys(FALSCH4) as F4[]), w: pick([55, 60, 65]), d: pick([8, 10, 12]), t: pick(['0,05', '0,1', '0,08']), o: reihen(1) }),
  draw(p) {
    const s = B.schraegBohrung(p.w, p.d);
    B.sbRahmen(s, [FALSCH4[p.f].zeile(p.t)], '#c4242a');
    return s;
  },
  text: (p) =>
    `Block mit schräger Ölbohrung im Schnitt. Ein Kollege hat den roten Indikator ausgefüllt. Darin steckt <b>ein Fehler</b>.<br>Gemeint ist: Die <span class="cV">orange</span> Achse liegt in einem Zylinder ⌀${p.t} mm. Er ist um den theoretisch genauen Winkel ${p.w}° zur Unterseite A geneigt (Primärbezug). Die Richtung von oben gesehen gibt die rechte Seitenfläche B vor (Sekundärbezug).`,
  asks(p) {
    const orte = B.sbOrte(p.w);
    return [
      { kind: 'rahmen', k: 'a) Korrigiere den Toleranzindikator', start: [FALSCH4[p.f].zeile(p.t)], soll: soll4(p) },
      {
        kind: 'setzen', k: 'b) Setze den Hinweispfeil und die Bezugsdreiecke A und B',
        basis: () => { const s = B.schraegBohrung(p.w, p.d); B.sbRahmenLeer(s, soll4(p)); return s; }, // verrät a) nicht
        fertig: (g) => B.sbRahmen(g, soll4(p)),
        vorschau: (g, pf, bs) => B.sbSetzen(g, p.w, soll4(p), pf, bs),
        pfeilOrte: orte.pfeil, pfeil: 'mass',
        bezuege: [{ name: 'A', orte: orte.a, richtig: 'unten' }, { name: 'B', orte: orte.b, richtig: 'rechts' }],
      },
      wahl(`c) Warum steht ${p.w}° im Rechteck?`, p.o[0], 'Der Winkel ist theoretisch genau, ohne Toleranz.', [
        ['Der Winkel ist nur ein Hilfsmass zur Information.', 'Ein Hilfsmass steht in runden Klammern. Das Rechteck heisst: theoretisch genau.'],
        ['Für den Winkel gilt die Allgemeintoleranz.', 'Theoretisch genaue Masse haben keine Toleranz, auch keine Allgemeintoleranz.'],
        ['Der Winkel wird bei jedem Teil einzeln geprüft.', 'Ein Prüfmass hat einen Rahmen mit runden Enden. Das Rechteck heisst: theoretisch genau.'],
      ]),
    ] as Ask[];
  },
  tipps: () => [
    'Prüfe Feld für Feld: Symbol, ⌀, Wert, Primärbezug, Sekundärbezug.',
    'Achse → Pfeil in Verlängerung der Masslinie der Bohrung. Fläche als Bezug → Dreieck direkt auf die Fläche.',
    'Der Neigungswinkel ∠ steht für alle Winkel ausser 0° und 90°. Der Winkel selbst steht im Rechteck in der Zeichnung, nie im Indikator.',
  ],
  loesung: (p) => [
    `a) ${FALSCH4[p.f].warum} Richtig: Neigungswinkel | ⌀${p.t} | A | B.`,
    'b) Der Pfeil steht in Verlängerung der Masslinie ⌀, so ist die Achse gemeint. A sitzt auf der Unterseite, B auf der rechten Seitenfläche.',
    `c) ${p.w}° ist ein theoretisch genaues Mass (TED). Wie schief die Achse sein darf, sagt nur die Zone ⌀${p.t}.`,
    'Merke (GPS-Guide): Neigungswinkel nur, wenn das Element zu mindestens einem Bezug weder parallel (0°) noch rechtwinklig (90°) ist.',
  ],
  loesungsbild(p) {
    const s = B.schraegBohrung(p.w, p.d), g = el('g', {}), orte = B.sbOrte(p.w);
    B.sbRahmen(s, soll4(p));
    B.sbSetzen(g, p.w, soll4(p), orte.pfeil.find((x) => x.id === 'mass')!, [orte.a.find((x) => x.id === 'unten')!, orte.b.find((x) => x.id === 'rechts')!]);
    s.append(g);
    return s;
  },
});

interface Z5 { el: string; form: string; zeile: (t: string) => GtZeile; grund: string }
const ZONEN: Record<B.ZonenArt, Z5> = {
  achseEbene: { el: 'eine Achse', form: 'zwei Ebenen, parallel zu A', zeile: (t) => z('parallelitaet', t, ['A']), grund: 'Eine Achse zwischen zwei Ebenen, parallel zur Bezugsebene. Kein ⌀.' },
  achseAchse: { el: 'eine Achse', form: 'ein Zylinder, parallel zu A', zeile: (t) => z('parallelitaet', t, ['A'], { zone: '⌀' }), grund: 'Eine Achse in einem Zylinder, parallel zur Bezugsachse. Darum ⌀.' },
  achseSenkrecht: { el: 'eine Achse', form: 'ein Zylinder, senkrecht zu A', zeile: (t) => z('rechtwinkligkeit', t, ['A'], { zone: '⌀' }), grund: 'Eine Achse in einem Zylinder, senkrecht auf der Bezugsebene. Darum ⌀.' },
  flaecheSchraeg: { el: 'eine Fläche', form: 'zwei Ebenen, geneigt zu A', zeile: (t) => z('neigung', t, ['A']), grund: 'Eine Fläche zwischen zwei geneigten Ebenen. Der Winkel steht als theoretisch genaues Mass im Rechteck.' },
  flaecheAchse: { el: 'eine Fläche', form: 'zwei Ebenen, senkrecht zu A', zeile: (t) => z('rechtwinkligkeit', t, ['A']), grund: 'Eine Fläche zwischen zwei Ebenen, senkrecht zur Bezugsachse. Kein ⌀.' },
};
const ARTEN5 = Object.keys(ZONEN) as B.ZonenArt[];
interface P5 { art: B.ZonenArt; t: string; w: number; o: number[][]; r: number[] }
const ro5 = task<P5>({
  id: 'ro5', karte: 'richtung', stufe: 2, familie: 'umgekehrt', title: 'Umgekehrt: Von der Zone zum Indikator', src: 'NA S. 140',
  gen: () => ({ art: pick(ARTEN5), t: pick(['0,01', '0,02', '0,03', '0,08']), w: pick([25, 30, 35]), o: reihen(1), r: mische(5) }),
  draw: (p) => B.zone3d(p),
  text: () => 'Das Bild zeigt eine Toleranzzone räumlich (<span class="cV">orange</span>). Schwarz ist das wirkliche Element mit seinen Abweichungen. Violett ist der Bezug. Welche <b>Richtungstoleranz</b> steht auf der Zeichnung?',
  asks: (p) => [
    wahl('a) Was ist toleriert?', p.o[0], ZONEN[p.art].el, [
      [ZONEN[p.art].el === 'eine Achse' ? 'eine Fläche' : 'eine Achse', ZONEN[p.art].el === 'eine Achse' ? 'Schwarz ist eine einzelne Linie, keine Fläche.' : 'Schwarz ist eine ganze Fläche mit Umriss, keine einzelne Linie.'],
      ['ein Bezug', 'Der Bezug ist violett. Toleriert ist das schwarze Element in der Zone.'],
    ]),
    { kind: 'choice', k: 'b) Wie sieht die Zone aus?', opts: p.r.map((i) => ZONEN[ARTEN5[i]].form), a: p.r.indexOf(ARTEN5.indexOf(p.art)), why: p.r.map((i) => (ARTEN5[i] === p.art ? undefined : 'Schau nochmals: Zylinder oder zwei Ebenen? Und wie liegt die Zone zum Bezug A?')) },
    { kind: 'rahmen', k: 'c) Fülle den Toleranzindikator aus', soll: [ZONEN[p.art].zeile(p.t)] },
  ],
  tipps: () => [
    'Schwarz: Ist es eine Linie (Achse) oder eine Fläche?',
    'Zone rund wie ein Rohr → Zylinder → ⌀ vor dem Wert. Zone zwischen zwei Platten → kein ⌀.',
    'Lage zum Bezug: gleiche Richtung = Parallelität, 90° = Rechtwinkligkeit, anderer Winkel im Rechteck = Neigungswinkel.',
  ],
  loesung: (p) => {
    const q = ZONEN[p.art], r = q.zeile(p.t);
    const n = { parallelitaet: 'Parallelität', rechtwinkligkeit: 'Rechtwinkligkeit', neigung: 'Neigungswinkel' }[r.sym as 'neigung'];
    return [`a) Toleriert ist ${q.el}.`, `b) Zone: ${q.form}, ${r.zone ? 'Durchmesser' : 'Abstand'} ${p.t} mm.`, `c) ${n} | ${r.zone}${p.t} | A. ${q.grund}`];
  },
});

// ---------- Karte «profil»: Geradheit und Profil ----------
interface P6 { t: number; du: number; f: number; o: number[][] }
const ro6 = task<P6>({
  id: 'ro6', karte: 'profil', stufe: 2, familie: 'begruenden', title: 'Geradheit: Mantellinie oder Achse?', src: `${GUIDE} S. 74; NA S. 139`,
  gen() {
    for (;;) {
      const p = { t: pick([2, 3, 4, 5]), du: pick([4, 6, 8, 12]), f: pick([1, 2, 3, 6, 7]), o: reihen(3) };
      if (p.du / 2 !== p.t && p.f !== p.t) return p;
    }
  },
  draw: (p) => B.zweiBolzen(h2(p.t)),
  text: (p) =>
    `Zwei Zeichnungen vom gleichen Bolzen. Der Wert ist gleich, aber die Angabe nicht. In der Werkstatt liegen zwei Teile:<br><b>Teil T</b> ist eine Tonne: in der Mitte ⌀${(11.9 + p.du / 100).toFixed(2).replace('.', ',')}, an beiden Enden ⌀11,90. Seine Achse ist gerade.<br><b>Teil K</b> ist überall gleich dick, aber krumm wie eine Banane. Die Achse und die Mantellinien weichen je ${h2(p.f)} mm von der Geraden ab.`,
  asks: (p) => [
    wahl('a) Was toleriert Zeichnung 1?', p.o[0], 'jede Mantellinie für sich', [
      ['die Achse des Bolzens', 'Für die Achse steht der Pfeil in Verlängerung der Masslinie. Hier zeigt er neben der Masslinie auf den Mantel.'],
      ['die ganze Mantelfläche', 'Für die ganze Fläche nimmt man Zylindrizität. Geradheit gilt für einzelne Linien.'],
      ['die Kreislinie im Querschnitt', 'Für die Kreislinie nimmt man Rundheit.'],
    ]),
    wahl('b) Welche Zone hat Zeichnung 2?', p.o[1], `ein Zylinder ⌀${h2(p.t)} um die gerade Achse`, [
      [`zwei Geraden im Abstand ${h2(p.t)} am Mantel`, 'Das ist die Zone von Zeichnung 1.'],
      [`zwei Zylinder im Abstand ${h2(p.t)} am Mantel`, 'Das wäre Zylindrizität.'],
      [`zwei Ebenen im Abstand ${h2(p.t)} um die Achse`, 'Vor dem Wert steht ⌀. Die Zone ist rund.'],
    ]),
    { k: 'c) Teil T: Geradheitsabweichung der Mantellinie', unit: 'mm', v: p.du / 200, d: 3 },
    urteil('d) Teil T nach Zeichnung 1', p.du / 2 <= p.t, 'Vergleiche c) mit dem Wert im Indikator.'),
    urteil('e) Teil T nach Zeichnung 2', true, 'Die Achse der Tonne ist gerade. Zeichnung 2 schaut nur auf die Achse.'),
    urteil('f) Teil K nach Zeichnung 2', p.f <= p.t, `Die Achse weicht ${h2(p.f)} mm ab. Vergleiche mit dem ⌀ der Zone.`),
  ],
  fehler: (p) => [{ ask: 2, v: p.du / 100, msg: 'Das ist der Unterschied der Durchmesser. Er verteilt sich auf beide Seiten: durch 2.' }],
  tipps: () => [
    'Wohin zeigt der Pfeil? In Verlängerung der Masslinie = Achse. Deutlich daneben = Mantellinie.',
    'Die Tonne ist oben und unten je um die Hälfte des Durchmesser-Unterschieds dicker.',
    'Tonne: Mantel krumm, Achse gerade. Banane: beides krumm.',
  ],
  loesung: (p) => [
    'a) Pfeil neben der Masslinie: jede Mantellinie liegt zwischen zwei Geraden.',
    `b) Pfeil an der Masslinie und ⌀ vor dem Wert: Die Achse liegt in einem Zylinder ⌀${h2(p.t)}.`,
    'f = (d_Mitte − d_Ende) : 2',
    `c) f = (${(11.9 + p.du / 100).toFixed(2).replace('.', ',')} − 11,90) : 2 = ${fmt(p.du / 200, 3)} mm.`,
    `d) ${fmt(p.du / 200, 3)} ${p.du / 2 <= p.t ? '≤' : '>'} ${h2(p.t)}: ${p.du / 2 <= p.t ? 'gut' : 'Ausschuss'}. e) Achse gerade, Abweichung 0: gut.`,
    `f) ${h2(p.f)} ${p.f <= p.t ? '≤' : '>'} ${h2(p.t)}: ${p.f <= p.t ? 'gut' : 'Ausschuss'}. Beim krummen Teil K sieht man die Krümmung an der Achse und an der Mantellinie.`,
  ],
  loesungsbild: () => B.tonneKrumm(),
});

interface P7 { R: number; H: number; t: number; dh: number; o: number[][] }
const ro7 = task<P7>({
  id: 'ro7', karte: 'profil', stufe: 3, familie: 'waswaere', title: 'Flächenprofil mit und ohne Bezug', src: `${GUIDE} S. 76, 86; NA S. 127, 138`,
  gen() {
    for (;;) {
      const p = { R: pick([45, 50, 60]), H: pick([30, 32, 35]), t: pick([4, 6, 8, 10]), dh: pick([2, 3, 4, 5, 6, 7, 8]), o: reihen(2) };
      if (p.dh * 2 !== p.t) return p;
    }
  },
  draw: (p) => B.druckstueck({ R: p.R, H: p.H }),
  text: (p) =>
    `Ein Druckstück hat oben eine gewölbte Fläche (<span class="cV">orange</span>). Radius, Höhe und Mitte stehen im Rechteck. Die Zone für das Flächenprofil hat die Weite ${h2(p.t)} mm. Sie liegt gleichmässig um die theoretisch genaue Fläche.<br>Ein Teil wird gemessen: Der Radius stimmt genau, aber die ganze Wölbung sitzt ${h2(p.dh)} mm zu hoch über A.`,
  asks: (p) => [
    { kind: 'rahmen', k: 'a) Die Wölbung soll auch richtig zu A (Primär) und B (Sekundär) liegen. Fülle den Indikator aus.', soll: [z('flaechenprofil', h2(p.t), ['A', 'B'])], hilfe: { sym: 'Gesucht ist das Profil der ganzen Fläche, nicht nur einzelner Linien: der geschlossene Halbkreis.' } },
    { k: 'b) Wie weit darf ein Punkt höchstens über der theoretisch genauen Fläche liegen?', unit: 'mm', v: p.t / 200, d: 3 },
    urteil('c) Urteil mit Bezug A und B', p.dh * 2 <= p.t, 'Mit A und B steht die Zone fest. Die Wölbung darf nur um die halbe Weite höher liegen.'),
    urteil('d) Urteil, wenn der Indikator keinen Bezug hat', true, 'Ohne Bezug zählt nur die Form. Der Radius stimmt, die Höhe spielt keine Rolle.'),
    wahl('e) Was ändert sich mit ⌒ (Linienprofil) statt ⌓ (Flächenprofil)?', p.o[0], 'Jede Schnittlinie wird einzeln geprüft.', [
      ['Die Toleranzzone wird doppelt so breit.', 'Die Weite bleibt der Wert im Indikator. Nur das tolerierte Element ändert.'],
      ['Der Radius braucht kein Rechteck mehr.', 'Auch das Linienprofil braucht theoretisch genaue Masse.'],
      ['Ein Bezug ist dann nicht mehr erlaubt.', 'Linien- und Flächenprofil gibt es beide mit oder ohne Bezug.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: p.t / 100, msg: 'Das ist die ganze Weite. Die Zone liegt je zur Hälfte auf beiden Seiten der theoretisch genauen Fläche.' }],
  tipps: () => [
    'Profil mit Bezug: Form und Lage zählen. Profil ohne Bezug: nur die Form zählt.',
    'Die Zone liegt symmetrisch zur idealen Fläche: halbe Weite nach aussen, halbe Weite nach innen.',
    '⌒ = Linie im Schnitt, ⌓ = ganze Fläche auf einmal.',
  ],
  loesung: (p) => [
    `a) Flächenprofil | ${h2(p.t)} | A | B. Kein ⌀.`,
    'e = t : 2',
    `b) e = ${h2(p.t)} : 2 = ${fmt(p.t / 200, 3)} mm.`,
    `c) ${h2(p.dh)} mm ${p.dh * 2 <= p.t ? '≤' : '>'} ${fmt(p.t / 200, 3)} mm: ${p.dh * 2 <= p.t ? 'gut' : 'Ausschuss'}.`,
    'd) Ohne Bezug wandert die Zone mit der Wölbung mit. Die Form stimmt: gut. Für die Höhe braucht es dann eine eigene Angabe.',
    'e) Das Linienprofil prüft jede Linie in einer Schnittebene für sich. Das Flächenprofil prüft alles zusammen und ist strenger.',
  ],
  loesungsbild: (p) => B.druckstueck({ R: p.R, H: p.H, zeilen: [z('flaechenprofil', h2(p.t), ['A', 'B'])], zone: { ist: p.dh * 2 <= p.t ? 5 : 20, fest: true } }),
});

// ---------- Karte «lauf» ----------
interface L8 { sym: 'lauf' | 'gesamtlauf'; axial: boolean; name: string; uhr: string; zone: (t: string) => string; warum: string }
const LAUF: L8[] = [
  { sym: 'lauf', axial: false, name: 'Einfacher Lauf radial', uhr: 'Die Messuhr steht von oben auf dem Mantel. Jede Stelle wird einzeln gemessen, die Uhr fährt beim Drehen nicht mit. Der Ausschlag darf an keiner Stelle grösser sein als',
    zone: (t) => `zwei Kreise in jedem Querschnitt, Abstand ${t}`, warum: 'Zwei Kreise in jedem Querschnitt: Das ist der Einfache Lauf radial.' },
  { sym: 'gesamtlauf', axial: false, name: 'Gesamtlauf radial', uhr: 'Die Messuhr steht von oben auf dem Mantel und fährt beim Drehen die ganze Breite des Bunds ab. Der gesamte Ausschlag darf nicht grösser sein als',
    zone: (t) => `zwei Zylinder um die Achse, Abstand ${t}`, warum: 'Zwei Zylinder um die Achse: Das ist der Gesamtlauf radial.' },
  { sym: 'lauf', axial: true, name: 'Einfacher Lauf axial', uhr: 'Die Messuhr steht längs zur Achse auf der Planfläche. Jeder Radius wird einzeln gemessen, die Uhr fährt beim Drehen nicht mit. Der Ausschlag darf auf keinem Radius grösser sein als',
    zone: (t) => `zwei Kreise auf jedem Radius, axialer Abstand ${t}`, warum: 'Zwei Kreise auf jedem Radius: Das ist der Einfache Lauf axial.' },
  { sym: 'gesamtlauf', axial: true, name: 'Gesamtlauf axial', uhr: 'Die Messuhr steht längs zur Achse auf der Planfläche und fährt beim Drehen von aussen nach innen. Der gesamte Ausschlag darf nicht grösser sein als',
    zone: (t) => `zwei Ebenen senkrecht zur Achse, Abstand ${t}`, warum: 'Zwei Ebenen senkrecht zur Achse: Das ist der Gesamtlauf axial.' },
];
interface P8 { v: number; t: string; r: number[]; o: number[][] }
const ro8 = task<P8>({
  id: 'ro8', karte: 'lauf', stufe: 2, familie: 'bild', title: 'Welle mit Bund: Welcher Lauf ist gemeint?', src: `${GUIDE} S. 95–99; NA S. 127, 137, 142`,
  gen: () => ({ v: pick([0, 1, 2, 3]), t: pick(['0,01', '0,02', '0,03', '0,05']), r: mische(4), o: reihen(1) }),
  draw: (p) => B.bundwelle({ axial: LAUF[p.v].axial }),
  text: (p) => `Die Welle liegt mit den Lagersitzen A und B in zwei Prismen und dreht um die <b>gemeinsame Achse</b> von A und B. ${LAUF[p.v].uhr} ${p.t} mm. <span class="cV">Orange</span> = tolerierte Fläche.`,
  asks: (p) => {
    const L = LAUF[p.v];
    return [
      { kind: 'rahmen', k: 'a) Fülle den Toleranzindikator aus', soll: [z(L.sym, p.t, ['A-B'])], hilfe: { sym: L.sym === 'lauf' ? 'Jede Stelle wird einzeln gemessen. Das ist der Einfache Lauf mit einem Pfeil.' : 'Die Uhr fährt die ganze Fläche ab. Das ist der Gesamtlauf mit dem Doppelpfeil.', zone: 'Lauftoleranzen haben kein ⌀ vor dem Wert. Toleriert ist eine Fläche, keine Achse.' } },
      { kind: 'choice', k: 'b) Wie heisst diese Toleranz genau?', opts: p.r.map((i) => LAUF[i].name), a: p.r.indexOf(p.v), why: p.r.map((i) => (i === p.v ? undefined : LAUF[i].axial !== L.axial ? `Radial = Uhr quer zur Achse auf dem Mantel. Axial = Uhr längs zur Achse auf der Planfläche.` : 'Einfach = jede Stelle einzeln. Gesamt = Uhr fährt die ganze Fläche ab.')) },
      { kind: 'choice', k: 'c) Welche Toleranzzone gehört dazu?', opts: [...p.r].reverse().map((i) => LAUF[i].zone(p.t)), a: [...p.r].reverse().indexOf(p.v), why: [...p.r].reverse().map((i) => (i === p.v ? undefined : LAUF[i].warum)) },
      wahl('d) Was würde «A | B» in zwei Feldern statt «A-B» bedeuten?', p.o[0], 'A ist Primärbezug, B richtet nur noch den Rest aus.', [
        ['Dasselbe, nur anders geschrieben.', 'Der Strich macht aus zwei Sitzen eine Achse. Zwei Felder sind eine Rangordnung.'],
        ['Die Messung wird einmal zu A und einmal zu B gemacht.', 'Dafür bräuchte es zwei Indikatoren. Zwei Felder sind eine Rangordnung.'],
        ['Es zählt der bessere der beiden Lagersitze.', 'Eine Auswahl gibt es nicht. Links steht immer der wichtigste Bezug.'],
      ]),
    ] as Ask[];
  },
  tipps: () => [
    'Ein Pfeil ↗ = Einfacher Lauf (Stelle für Stelle). Doppelpfeil ⌰ = Gesamtlauf (ganze Fläche).',
    'Zwei Lagersitze zusammen = gemeinsamer Bezug, mit Bindestrich in einem Feld: A-B.',
    'Radial: Zone rund um die Achse. Axial: Zone in Richtung der Achse.',
  ],
  loesung: (p) => {
    const L = LAUF[p.v];
    return [
      `a) ${L.sym === 'lauf' ? 'Einfacher Lauf' : 'Gesamtlauf'} | ${p.t} | A-B. Radial oder axial steht nicht im Indikator. Das sagt die Richtung des Pfeils.`,
      `b) ${L.name}. Tabellenbuch und GPS-Guide sagen teilweise auch ${L.sym === 'lauf' ? '«Rundlauf» und «Planlauf»' : '«Gesamtrundlauf»'}.`,
      `c) Zone: ${L.zone(p.t)}.`,
      'd) A-B: beide Lagersitze bilden zusammen eine Achse, so wie die Welle später läuft. A | B: zuerst A, dann B.',
    ];
  },
  loesungsbild: (p) => B.bundwelle({ axial: LAUF[p.v].axial, zeilen: [z(LAUF[p.v].sym, p.t, ['A-B'])] }),
});

interface P9 { w: number[][]; te: number; tg: number; o: number[][] }
const ro9 = task<P9>({
  id: 'ro9', karte: 'lauf', stufe: 3, familie: 'rechnen', title: 'Messprotokoll: Planfläche mit Einfachem Lauf und Gesamtlauf', src: `${GUIDE} S. 95, 99; NA S. 127, 142`,
  gen() {
    for (;;) {
      const s = pick([-2, -1, 1, 2]);
      const w = [0, 1, 2].map((i) => [0, 1, 2, 3].map(() => i * s + pick([-1, 0, 0, 1])));
      w[0][0] = 0;
      const p = { w, te: pick([2, 3]), tg: pick([3, 4]), o: reihen(1) };
      if (gesamtLauf(w) >= einfacherLauf(w) + 2 && w.every((x) => spann(x) > 0) && p.tg > p.te) return p;
    }
  },
  draw: (p) => B.planPruefen(p.w[0][0] / 100),
  text: (p) =>
    `Die Welle dreht mit der Bezugsachse A in zwei Prismen. Die Messuhr tastet die <span class="cV">orange</span> Planfläche längs zur Achse ab, auf drei Radien. Die Uhr wird nur einmal auf 0 gestellt. Gefordert sind Einfacher Lauf ${h2(p.te)} mm und Gesamtlauf ${h2(p.tg)} mm zu A.` +
    tabelle(['Stelle', '0°', '90°', '180°', '270°'], p.w.map((x, i) => [`${i + 1} (r = ${[27, 20, 13][i]})`, ...x.map(hs)])) + '<small>Anzeigen in mm.</small>',
  asks: (p) => [
    { k: 'a) Ausschlag auf Stelle 1', unit: 'mm', v: spann(p.w[0]) / 100, d: 2 },
    { k: 'b) Einfacher Lauf axial der Planfläche', unit: 'mm', v: einfacherLauf(p.w) / 100, d: 2 },
    { k: 'c) Gesamtlauf axial der Planfläche', unit: 'mm', v: gesamtLauf(p.w) / 100, d: 2 },
    urteil('d) Einfacher Lauf: Urteil', einfacherLauf(p.w) <= p.te, 'Vergleiche b) mit der Toleranz für den Einfachen Lauf.'),
    urteil('e) Gesamtlauf: Urteil', gesamtLauf(p.w) <= p.tg, 'Vergleiche c) mit der Toleranz für den Gesamtlauf.'),
    wahl('f) Der Gesamtlauf ist deutlich grösser als der Einfache Lauf. Welche Form hat die Planfläche?', p.o[0], 'Sie ist leicht kegelig.', [
      ['Sie steht schief zur Achse.', 'Eine schiefe Fläche schlägt auf jedem Radius aus. Dann wäre auch der Einfache Lauf gross.'],
      ['Sie ist eben und rechtwinklig.', 'Dann wären alle Anzeigen fast gleich, auch von Stelle zu Stelle.'],
      ['Sie sitzt neben der Drehachse.', 'Ein seitlicher Versatz ändert an einer ebenen Planfläche nichts an der Anzeige.'],
    ]),
  ],
  fehler: (p) => {
    const a = spann(p.w[0]), e = einfacherLauf(p.w), g = gesamtLauf(p.w), f = [];
    if (a !== e) f.push({ ask: 1, v: a / 100, msg: 'Es zählt die schlechteste Stelle. Rechne den Ausschlag für alle drei Stellen.' });
    f.push({ ask: 2, v: e / 100, msg: 'Das ist der Einfache Lauf. Beim Gesamtlauf zählen alle zwölf Werte zusammen.' });
    f.push({ ask: 1, v: g / 100, msg: 'Das ist der Gesamtlauf. Beim Einfachen Lauf zählt jede Stelle für sich.' });
    return f;
  },
  tipps: () => [
    'Ausschlag = grösster Wert − kleinster Wert. Minuswerte zählen mit.',
    'Einfacher Lauf: jede Zeile für sich, dann die grösste Spannweite. Gesamtlauf: grösster und kleinster Wert der ganzen Tabelle.',
    'Vergleiche die Mittelwerte der Zeilen. Ändern sie sich von aussen nach innen gleichmässig?',
  ],
  loesung: (p) => {
    const alle = p.w.flat();
    return [
      'Ausschlag = grösster Wert − kleinster Wert',
      ...p.w.map((x, i) => `Stelle ${i + 1}: ${hs(Math.max(...x)) || '0'} − (${hs(Math.min(...x))}) = ${h2(spann(x))} mm`),
      `b) Einfacher Lauf = grösster dieser Werte = ${h2(einfacherLauf(p.w))} mm ${einfacherLauf(p.w) <= p.te ? '≤' : '>'} ${h2(p.te)}: ${einfacherLauf(p.w) <= p.te ? 'gut' : 'Ausschuss'}.`,
      `c) Gesamtlauf = ${hs(Math.max(...alle))} − (${hs(Math.min(...alle))}) = ${h2(gesamtLauf(p.w))} mm ${gesamtLauf(p.w) <= p.tg ? '≤' : '>'} ${h2(p.tg)}: ${gesamtLauf(p.w) <= p.tg ? 'gut' : 'Ausschuss'}.`,
      'f) Jeder Kreis läuft gut, aber die Kreise liegen verschieden tief: Die Fläche ist kegelig. Das findet nur der Gesamtlauf.',
    ];
  },
});

interface P10 { ex: number; ey: number; c: number; t: number; o: number[][] }
const werte10 = (p: P10) => [p.c + p.ex, p.c + p.ey, p.c - p.ex, p.c - p.ey];
const e10 = (p: P10) => versatz(werte10(p)).e;
const ro10 = task<P10>({
  id: 'ro10', karte: 'lauf', stufe: 3, familie: 'kette', knobel: true, title: 'Koaxialität aus vier Messuhr-Werten', src: 'nach Fachkunde Metall S. 66–67; NA S. 141',
  gen() {
    const k = pick([2, 3, 4, 5]);
    const [a, b] = Math.random() < 0.5 ? [3, 4] : [4, 3];
    const vz = () => (Math.random() < 0.5 ? -1 : 1);
    return { ex: vz() * a * k, ey: vz() * b * k, c: pick([-10, 0, 5, 12]), t: pick([25, 35, 45, 60]), o: reihen(2) };
  },
  text: (p) =>
    `Eine Welle dreht um die gemeinsame Achse A-B der Lagersitze. Die Messuhr steht radial auf dem Kupplungssitz. Der Sitz ist genau rund, aber seine Achse ist versetzt. Gefordert: Koaxialität ⌀${um(p.t)} zu A-B.` +
    tabelle(['Drehwinkel', 'Anzeige'], werte10(p).map((x, i) => [['0°', '90°', '180°', '270°'][i], (x > 0 ? '+' : '') + um(x)])) +
    '<small>Anzeigen in mm.</small> Kein Bild: <b>Skizziere</b> den Querschnitt mit den Achsen 0°–180° und 90°–270° und trage den Versatz ein.',
  asks: (p) => [
    { k: 'a) Versatz in Richtung 0°–180° (Betrag)', unit: 'mm', v: Math.abs(p.ex) / 1000, d: 3 },
    { k: 'b) Versatz in Richtung 90°–270° (Betrag)', unit: 'mm', v: Math.abs(p.ey) / 1000, d: 3 },
    { k: 'c) Achsversatz e', unit: 'mm', v: e10(p) / 1000, d: 3 },
    { k: 'd) Koaxialitätsabweichung', unit: 'mm', v: (2 * e10(p)) / 1000, d: 3 },
    urteil('e) Urteil für die Koaxialität', 2 * e10(p) <= p.t, 'Vergleiche d) mit dem ⌀ der Zone, nicht den Versatz c).'),
    { k: 'f) Ausschlag der Uhr bei einer ganzen Umdrehung (Einfacher Lauf)', unit: 'mm', v: (2 * e10(p)) / 1000, d: 3 },
    wahl('g) Warum ist der Ausschlag grösser als die Spannweite der vier Werte?', p.o[0], 'Der höchste Punkt liegt zwischen zwei Messwinkeln.', [
      ['Die Messuhr hat bei 90° falsch gemessen.', 'Die vier Werte passen zusammen: Gegenüberliegende Werte haben die gleiche Mitte.'],
      ['Die Rundheitsabweichung kommt noch dazu.', 'Der Sitz ist genau rund. Es zählt nur der Versatz.'],
      ['Der Einfache Lauf zählt immer doppelt.', 'Der Ausschlag wird nicht verdoppelt. Die vier Werte treffen nur den höchsten Punkt nicht.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: (2 * Math.abs(p.ex)) / 1000, msg: 'Das ist die Differenz der zwei Anzeigen. Der Versatz ist die Hälfte.' },
    { ask: 1, v: (2 * Math.abs(p.ey)) / 1000, msg: 'Das ist die Differenz der zwei Anzeigen. Der Versatz ist die Hälfte.' },
    { ask: 2, v: (Math.abs(p.ex) + Math.abs(p.ey)) / 1000, msg: 'Die zwei Richtungen stehen rechtwinklig: Pythagoras, nicht addieren.' },
    { ask: 3, v: e10(p) / 1000, msg: 'Das ist der Versatz (Radius). Die Zone ist ein Durchmesser: 2 · e.' },
    { ask: 5, v: spann(werte10(p)) / 1000, msg: 'Das ist nur die Spannweite der vier Werte. Der höchste Punkt liegt dazwischen.' },
  ],
  tipps: () => [
    'Gegenüberliegende Werte vergleichen: 0° mit 180° und 90° mit 270°. Der halbe Unterschied ist der Versatz in dieser Richtung.',
    'e = √(e_x² + e_y²), wie bei der Position einer Bohrung.',
    'Die Zone der Koaxialität ist ein Zylinder um A-B. Die Achse muss innen liegen: 2 · e ≤ ⌀t.',
  ],
  loesung: (p) => {
    const w = werte10(p), v = versatz(w), a = (x: number) => um(Math.abs(x));
    return [
      'e_x = (Wert 0° − Wert 180°) : 2',
      `a) e_x = (${um(w[0])} − (${um(w[2])})) : 2 = ${um(v.ex)} mm, Betrag ${a(v.ex)} mm.`,
      `b) e_y = (${um(w[1])} − (${um(w[3])})) : 2 = ${um(v.ey)} mm, Betrag ${a(v.ey)} mm.`,
      'e = √(e_x² + e_y²)',
      `c) e = √(${a(v.ex)}² + ${a(v.ey)}²) = ${um(v.e)} mm.`,
      'f = 2 · e',
      `d) f = 2 · ${um(v.e)} = ${um(2 * v.e)} mm.`,
      `e) ${um(2 * v.e)} mm ${2 * v.e <= p.t ? '≤' : '>'} ${um(p.t)} mm: ${2 * v.e <= p.t ? 'gut' : 'Ausschuss'}.`,
      `f) Bei einem runden Sitz ist der Ausschlag auch 2 · e = ${um(2 * v.e)} mm. Ist der Sitz unrund, zeigt die Uhr Versatz und Rundheit zusammen.`,
      `g) Die vier Werte haben nur ${um(spann(w))} mm Spannweite. Der höchste Punkt liegt schräg dazwischen. Darum beim Lauf immer eine ganze Umdrehung ablesen.`,
    ];
  },
  loesungsbild: (p) => B.versatzBild({ ex: p.ex, ey: p.ey, e: um(e10(p)), exT: um(Math.abs(p.ex)), eyT: um(Math.abs(p.ey)) }),
});

export const AUFGABEN = [ro5, ro1, ro2, ro3, ro4, ro6, ro7, ro8, ro9, ro10];
