// Aufgaben bo45–bo58: Gewinde bohren und formen (Ausbau), Gewindefräsen, Tieflochbohren, Aufbohren (Fertigung vertiefen, 22.12.2026).
// Quellen: Fachkunde Metall S. 149–152; Tabellenbuch Metall S. 90, 214, 343, 344, 346, 348. Verwandt: Zeichnungstechnik › Gewinde (Kernloch, Bemassung, Freistich).
import { task, type Task } from '../../../core/types';
import { eq, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { fehlerOhneGleiche, fz, num } from './aufgaben';
import * as B from './bilder';
import * as G from './gewinde-bilder';
import {
  aufMax, bMax, e2, E1, FEIN, FORM_STOFFE, formbar, FRAES_D, FRAES_GEWINDE, GEW_FRAESEN, H1, lochtiefe, pilotTiefe, spitze, TIEF, TIEF_D, vorMin, zeitHinRueck,
} from './gewinde-rechnen';
import { ANSCHNITT_FORM, GEWINDE, VC_GEWINDE, drehzahl, vorschubgeschw } from './rechnen';

const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const n0 = (x: number) => fmt(Math.round(x));
const m = (dmm: number) => fmt(dmm / 1000, 4);
const rund = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
const asksVon = (id: string, p: unknown) => GEWINDE_AUFGABEN.find((t) => t.id === id)!.asks(p);
const tabelle = (kopf: string[], zeilen: (string | number)[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

const SATZ: G.Schneider[] = ['vor', 'mittel', 'fertig'];
const PHASEN: G.Phase[] = ['ein', 'schleife', 'helix', 'aus'];

/** Störungen beim Gewindebohren nach FK S. 151, eigene Worte. */
const STOERUNG: { p: string; a: string; w: string; f: [string, string][] }[] = [
  { p: 'Das Kernloch für M8 wurde mit ⌀6,5 mm gebohrt. Der Gewindebohrer geht schwer hinein und bricht', a: 'Kernloch auf d − P aufbohren', w: 'Ist das Kernloch kleiner als d − P, muss der Gewindebohrer zu viel Werkstoff wegnehmen.', f: [['Kernloch auf d − 2 · P verkleinern', 'Noch kleiner heisst noch mehr Werkstoff für den Gewindebohrer.'], ['Kernloch auf den Nenn-⌀ aufbohren', 'Dann bleibt kein Werkstoff für die Gewindegänge.'], ['Kernloch lassen, Vorschub erhöhen', 'Der Vorschub je Umdrehung ist durch die Steigung fest.']] },
  { p: 'Du bohrst von Hand M12 in zähen Stahl. Lange Späne füllen die Nuten, das Windeisen geht immer schwerer', a: 'Immer wieder kurz zurückdrehen', w: 'Beim Zurückdrehen brechen die Späne ab. Frischer Schmierstoff kommt an die Schneiden.', f: [['Ohne Halt bis zum Grund weiterdrehen', 'Die Späne stauen sich noch mehr. Der Gewindebohrer kann brechen.'], ['Fester drücken und schneller drehen', 'Der Vorschub kommt aus der Steigung, nicht aus dem Druck.'], ['Trocken arbeiten, damit nichts klebt', 'Stahl braucht Schneidöl. Trocken wird die Reibung grösser.']] },
  { p: 'Der Gewindebohrer ist starr eingespannt. Die Gewindegänge sind ausgerissen', a: 'Drehung und Vorschub synchronisieren', w: 'Starr eingespannt kann nichts ausgleichen. Pro Umdrehung muss die Achse genau P vorfahren.', f: [['Vorschub kleiner als die Steigung wählen', 'Dann passen Weg und Drehung nicht zusammen. Genau das reisst die Gänge aus.'], ['Vorschub wie beim Spiralbohrer wählen', 'Der Bohrervorschub passt nicht zur Steigung.'], ['Drehzahl ändern, Vorschub fest lassen', 'Dann ändert sich der Vorschub je Umdrehung. Er muss aber P bleiben.']] },
  { p: 'Am Rand der Bohrung sind die ersten Gänge nach aussen gedrückt. Der Gewindebohrer schneidet schlecht an', a: 'Kernloch vorher mit 90° ansenken', w: 'In der Senkung schneidet der Gewindebohrer besser an. Die äusseren Gänge werden nicht herausgedrückt.', f: [['Kernloch vorher mit H7 ausreiben', 'Eine Passbohrung ändert am scharfen Rand nichts.'], ['Kernloch nach dem Gewinde ansenken', 'Dann ist der Rand beim Anschneiden noch scharf.'], ['Kernloch ohne Senkung tiefer bohren', 'Die Tiefe hilft unten, nicht am Rand.']] },
  { p: 'Nach dem Gewindebohren in zähem Werkstoff ist die Bohrung enger als vorher', a: '«Aufschneiden»: Werkstoff wird gedrückt', w: 'Zähe Werkstoffe werden vom Gewindebohrer etwas nach innen gedrückt. Darum darf das Kernloch nicht zu klein sein.', f: [['«Aufbauschneide»: Der Bohrer wächst an', 'Eine Aufbauschneide klebt am Werkzeug. Sie macht das Loch nicht enger.'], ['«Rattern»: Der Gewindebohrer schwingt', 'Rattern gibt Wellen, aber keine engere Bohrung.'], ['«Verlaufen»: Die Bohrung wird schief', 'Verlaufen ändert die Lage, nicht die Enge.']] },
];

/** Verfahrenswahl nach TB S. 344 und FK S. 152, eigene Worte. */
const VERFAHREN: { p: string; a: number; w: string }[] = [
  { p: 'Ein teures, fast fertiges Gussgehäuse bekommt das letzte Gewinde. Bricht das Werkzeug, darf das Teil nicht Ausschuss sein.', a: 2, w: 'Der Fräser ist kleiner als das Loch. Bricht er, steckt er nicht fest. Das Teil ist nicht gleich Ausschuss.' },
  { p: 'Ein Teil hat gleich grosse Rechts- und Linksgewinde mit gleicher Steigung. Du willst nur ein Werkzeug dafür.', a: 2, w: 'Beim Gewindefräsen entscheidet der Weg der Achsen über Rechts oder Links, nicht das Werkzeug.' },
  { p: 'Viele Grundlöcher in weichem, zähem Aluminium. Das Gewinde soll besonders fest sein, und Späne dürfen keine im Loch bleiben.', a: 1, w: 'Beim Formen gibt es keine Späne. Die Fasern bleiben ganz, das Gewinde ist fester.' },
  { p: 'Ein grosses Gewinde M36 auf einer schwachen Maschine. Die Antriebsleistung ist knapp.', a: 2, w: 'Gewindefräsen braucht weniger Leistung als Bohren oder Formen, weil immer nur wenige Zähne im Eingriff sind.' },
  { p: 'Auf der Baustelle fehlt ein einzelnes Gewinde M8 in einer Stahlplatte. Du hast nur Handwerkzeug.', a: 0, w: 'Mit dem Handgewindebohrer und dem Windeisen geht es ohne Maschine. Formen und Fräsen brauchen eine Maschine.' },
];
const VERF_NAME = ['Gewindebohren', 'Gewindeformen', 'Gewindefräsen'];
/** Rückmeldung für das falsche Verfahren k bei Fall q. */
const verfWarum = (q: number, k: number): string => {
  if (q === 0) return k === 0 ? 'Der Gewindebohrer steckt fest im Loch. Bricht er, ist das Teil meistens verloren.' : 'Auch der Gewindeformer steckt fest im Loch. Und Gusseisen lässt sich schlecht umformen.';
  if (q === 1) return 'Hier braucht es für Rechts- und Linksgewinde je ein eigenes Werkzeug.';
  if (q === 2) return k === 0 ? 'Beim Gewindebohren entstehen Späne, und die Fasern werden zerschnitten.' : 'Auch der Fräser zerschneidet die Fasern und macht kurze Späne.';
  if (q === 3) return k === 0 ? 'Gewindebohren braucht mehr Leistung als Gewindefräsen.' : 'Gewindeformen braucht am meisten Leistung: 1,5- bis 2-mal so viel wie Gewindebohren.';
  return 'Dieses Verfahren braucht eine Maschine.';
};

const TIEFBOHR: Record<G.Tief, { name: string; weg: string; w: string }> = {
  einlippen: { name: 'Einlippen-Tiefbohren', weg: 'aussen, in der Nut am Schaft', w: 'Der Kühlschmierstoff kommt innen durch den Schaft. Er spült die Späne aussen in der Nut (Sicke) des Schafts zurück. Der Kopf hat nur eine Schneide.' },
  bta: { name: 'BTA-Tiefbohren', weg: 'innen, durch das eine Bohrrohr', w: 'Der Kühlschmierstoff fliesst aussen am Rohr entlang nach vorne. Mit den Spänen geht er im Rohr zurück.' },
  zweirohr: { name: 'Tiefbohren mit Zweirohrsystem', weg: 'innen, durch das innere Rohr', w: 'Der Kühlschmierstoff fliesst zwischen den zwei Rohren nach vorne. Mit den Spänen geht er im inneren Rohr zurück.' },
};
const TIEF_ARTEN: G.Tief[] = ['einlippen', 'bta', 'zweirohr'];

/** Ein Arbeitsplan mit einem Fehler (bo47). Zeile, richtiger Wert, Einheit, Folge. */
function plan(p: { i: number; q: number; b: number }) {
  const g = GEWINDE[p.i], t = rund(lochtiefe(p.b, E1[g.d]));
  const falschKern = rund(g.d - 1.6 * g.P), falschF = 0.2;
  return {
    g, t, falschKern, falschF,
    zeilen: [
      ['1', 'Kernloch-⌀', `⌀${fmt(p.q === 0 ? falschKern : g.kern, 1)} mm`],
      ['2', 'Bohrtiefe', `${fmt(p.q === 1 ? p.b : t, 1)} mm`],
      ['3', 'Senkung', 'Kegel 90°'],
      ['4', 'Vorschub f', `${fmt(p.q === 2 ? falschF : g.P)} mm`],
      ['5', 'Schmierung', 'Schneidöl'],
    ],
    soll: [g.kern, t, g.P][p.q],
  };
}
const PLAN_ZEILE = ['Zeile 1: Durchmesser', 'Zeile 2: Bohrtiefe', 'Zeile 4: Vorschub', 'Zeile 3: Senkung'];
const PLAN_FOLGE = ['Der Gewindebohrer klemmt im engen Loch.', 'Der Gewindebohrer stösst am Grund an.', 'Die Gewindegänge reissen beim Bohren aus.'];
const PLAN_GUT = ['Der Kernlochbohrer passt: Er steht so in der Tabelle.', 'Die Bohrtiefe passt: Gewindelänge plus Auslauf.', 'Der Vorschub ist gleich der Steigung. Das passt.', 'Der 90°-Kegelsenker ist richtig.'];

export const GEWINDE_AUFGABEN: Task[] = [
  // ================= Karte gewinde =================
  task({
    id: 'bo45', karte: 'gewinde', stufe: 1, familie: 'bild', src: FK('152'),
    title: 'Handgewindebohrer-Satz ordnen',
    gen: () => ({ reihe: mische(3).map((i) => SATZ[i]), o: mische(4), q: mische(3), z: mische(3) }),
    draw: (p) => G.satz(p.reihe),
    text: () => `Zum Satz für ein Regelgewinde gehören drei Handgewindebohrer. Die ${l('blauen Strichlinien')} zeigen den Nenn-⌀. a) In welcher Reihenfolge nimmst du sie? b) Welcher Bohrer schneidet das Gewinde ganz fertig? c) Für welche Gewinde reicht ein Satz aus zwei Bohrern?`,
    asks: (p) => {
      const b = (a: G.Schneider) => 'ABC'[p.reihe.indexOf(a)], [V, M, F] = SATZ.map(b);
      return [
        wahl('a) Reihenfolge', p.o, `${V} → ${M} → ${F}`, [
          [`${F} → ${M} → ${V}`, 'Umgekehrt. Zuerst kommt der Bohrer mit dem langen Anschnitt. Er nimmt nur einen Teil weg.'],
          [`${V} → ${F} → ${M}`, 'Der Anfang stimmt. Der Fertigschneider kommt aber zuletzt.'],
          [`${M} → ${V} → ${F}`, 'Der Vorschneider mit dem längsten Anschnitt kommt zuerst.'],
        ]),
        wahl('b) Schneidet fertig', p.q, `Bohrer ${F}`, [[`Bohrer ${M}`, 'Seine Zähne reichen noch nicht bis zum Nenn-⌀.'], [`Bohrer ${V}`, 'Der Vorschneider hat den kleinsten Zahn-⌀. Sein Gewinde ist noch nicht tief genug.']]),
        wahl('c) Satz aus zwei Bohrern', p.z, 'Feingewinde', [['Regelgewinde', 'Regelgewinde sind tiefer. Von Hand verteilt man die Arbeit auf drei Bohrer.'], ['Trapezgewinde', 'Trapezgewinde sind noch tiefer. Zwei Bohrer sind für kleine Gewindetiefen.']]),
      ];
    },
    tipps: () => ['Vergleiche unten den kegeligen Anschnitt.', 'Der Vorschneider hat den längsten Anschnitt und den kleinsten Zahn-⌀.', 'Zwei Bohrer reichen, wenn das Gewinde wenig tief ist.'],
    loesung: (p) => {
      const [V, M, F] = SATZ.map((a) => 'ABC'[p.reihe.indexOf(a)]);
      return [`a) Vorschneider ${V} → Mittelschneider ${M} → Fertigschneider ${F}`, `b) Erst der Fertigschneider ${r(F)} erreicht den vollen Nenn-⌀.`, 'c) Feingewinde und Whitworth-Rohrgewinde haben eine kleinere Gewindetiefe. Dort reichen Vor- und Fertigschneider.', 'Auf der Maschine schneidet ein einziger Maschinengewindebohrer alles in einem Schnitt.'];
    },
    loesungsbild: (p) => G.satz(p.reihe, true),
  }),

  task({
    id: 'bo46', karte: 'gewinde', stufe: 3, familie: 'umgekehrt', src: `${TB('90, 214, 350')}; Normen-Auszug S. 239`,
    title: 'Grundloch: Reicht die Plattendicke?',
    gen: () => {
      const i = rng(0, GEWINDE.length - 1, 1), g = GEWINDE[i], rest = pick([3, 4, 5]), fall = rng(0, 2, 1);
      const sum = g.d + rest + spitze(g.kern);
      const s = fall === 0 ? Math.ceil(sum + E1[g.d]) + rng(0, 2, 1) : fall === 1 ? Math.ceil(sum + e2(E1[g.d])) : Math.floor(sum + e2(E1[g.d])) - rng(1, 2, 1);
      return { i, rest, s, fall, o: mische(3) };
    },
    draw: (p) => G.grundloch({ m: `M${GEWINDE[p.i].d}`, b: 'b = ?', e: 'e₁', sp: '0,3 · d_k', rest: `${p.rest} mm`, s: `s = ${p.s}` }),
    text: (p) => {
      const g = GEWINDE[p.i];
      return `In eine Stahlplatte mit ${l(`s = ${p.s} mm`)} kommt ein Grundloch mit ${l(`M${g.d}`)} (Kernloch ${l(`d_k = ${fmt(g.kern, 1)} mm`)}). Unter der Bohrspitze müssen ${l(`${p.rest} mm`)} stehen bleiben. Die Bohrspitze ist 0,3 · d_k lang. Gewindeauslauf e₁ im Regelfall in mm:${tabelle(['', ...GEWINDE.map((x) => `M${x.d}`)], [['e₁', ...GEWINDE.map((x) => fmt(E1[x.d]))]])}a) Wie lang darf das nutzbare Gewinde b höchstens sein? b) Wie lang bei kurzem Auslauf (e₂ ≈ 0,625 · e₁)? c) In normalem Stahl soll b mindestens 1 · d sein. Geht das?`;
    },
    asks: (p) => {
      const g = GEWINDE[p.i], e = E1[g.d];
      const opt = ['Ja, schon mit dem Auslauf e₁', 'Ja, aber nur mit Auslauf e₂', 'Nein, die Platte ist zu dünn'];
      const warum = ['Vergleiche b aus a) mit 1 · d.', 'Vergleiche beide Werte für b mit 1 · d.', 'Mindestens ein Wert für b ist grösser als 1 · d.'];
      return [
        num('a) b mit e₁', 'mm', bMax(p.s, p.rest, g.kern, e), 2), num('b) b mit e₂', 'mm', bMax(p.s, p.rest, g.kern, e2(e)), 2),
        wahl('c) b ≥ 1 · d?', p.o, opt[p.fall], [0, 1, 2].filter((x) => x !== p.fall).map((x) => [opt[x], warum[x]] as [string, string])),
      ];
    },
    fehler: (p) => {
      const g = GEWINDE[p.i], e = E1[g.d];
      return fehlerOhneGleiche(asksVon('bo46', p), [
        { ask: 0, v: p.s - p.rest - e, msg: 'Die Bohrspitze fehlt. Auch sie braucht Platz: 0,3 · d_k abziehen.' },
        { ask: 0, v: p.s - p.rest - spitze(g.kern), msg: 'Das ist die Tiefe der Kernlochbohrung. Zieh noch den Gewindeauslauf e₁ ab.' },
        { ask: 0, v: p.s - spitze(g.kern) - e, msg: 'Der Restboden fehlt noch.' },
        { ask: 1, v: p.s - p.rest - e2(e), msg: 'Die Bohrspitze fehlt. Auch sie braucht Platz: 0,3 · d_k abziehen.' },
      ]);
    },
    tipps: () => ['Die vier Strecken rechts im Bild geben zusammen die Plattendicke s.', 'b = s − Restboden − 0,3 · d_k − e', 'Bei b) nur e austauschen: e₂ = 0,625 · e₁.'],
    loesung: (p) => {
      const g = GEWINDE[p.i], e = E1[g.d], sp = spitze(g.kern), b1 = bMax(p.s, p.rest, g.kern, e), b2 = bMax(p.s, p.rest, g.kern, e2(e));
      return [eq('b = s − Rest − Spitze − e'), eq('e_2 = 0,625 · e_1'),
        `Bohrspitze: ${eq(`0,3 · ${fmt(g.kern, 1)} mm = ${fmt(sp, 2)} mm`)}`,
        `a) ${eq(`b = s − Rest − Spitze − e₁ = ${p.s} − ${p.rest} − ${fmt(sp, 2)} − ${fmt(e)} = ${fmt(b1, 2)} mm`)}`,
        `b) ${eq(`e₂ = 0,625 · ${fmt(e)} mm = ${fmt(e2(e), 2)} mm`)}, also ${eq(`b = ${fmt(b2, 2)} mm`)}`,
        `c) Verlangt ist ${eq(`1 · d = ${g.d} mm`)}. ${r(['Der Regelfall e₁ reicht schon.', 'Erst mit dem kurzen Auslauf e₂ reicht es.', 'Beide Werte sind zu klein. Die Platte ist zu dünn.'][p.fall])}`,
        'Für den kurzen Auslauf nimmst du einen Gewindebohrer mit kurzem Anschnitt (Form E).',
      ];
    },
  }),

  task({
    id: 'bo47', karte: 'gewinde', stufe: 2, familie: 'fehler', src: `${FK('151')}, ${TB('90, 214, 344')}`,
    title: 'Fehler im Arbeitsplan',
    gen: () => ({ i: rng(1, GEWINDE.length - 1, 1), q: rng(0, 2, 1), b: 2 * rng(8, 14, 1), o: mische(4), f: mische(3) }),
    text: (p) => {
      const P = plan(p), g = P.g;
      return `Grundloch mit Gewinde ${l(`M${g.d}`)} (${l(`P = ${fmt(g.P)} mm`)}) in S235JR, nutzbare Gewindelänge ${l(`b = ${p.b} mm`)}, Gewindeauslauf ${l(`e₁ = ${fmt(E1[g.d])} mm`)}. Im Arbeitsplan steckt ein Fehler (Bohrtiefe ohne Spitze, f je Umdrehung des Gewindebohrers).${tabelle(['Nr.', 'Arbeit', 'Angabe'], P.zeilen)}a) In welcher Zeile? b) Welcher Wert ist richtig? c) Was passiert, wenn es niemand merkt?`;
    },
    asks: (p) => [
      wahl('a) Fehler in', p.o, PLAN_ZEILE[p.q], [0, 1, 2, 3].filter((x) => x !== p.q).map((x) => [PLAN_ZEILE[x], PLAN_GUT[x]] as [string, string])),
      num('b) Richtiger Wert', 'mm', plan(p).soll, p.q === 2 ? 2 : 1, 0.006),
      wahl('c) Folge', p.f, PLAN_FOLGE[p.q], [0, 1, 2].filter((x) => x !== p.q).map((x) => [PLAN_FOLGE[x], `Das passiert bei einem Fehler in ${PLAN_ZEILE[x]}.`] as [string, string])),
    ],
    fehler: (p) => {
      const P = plan(p), g = P.g;
      return fehlerOhneGleiche(asksVon('bo47', p), p.q === 0 ? [{ ask: 1, v: g.d, msg: 'Das ist der Nenn-⌀. Rechne d − P.' }] : p.q === 1 ? [{ ask: 1, v: p.b - E1[g.d], msg: 'Das Loch muss tiefer sein als das Gewinde: b plus e₁.' }] : [{ ask: 1, v: g.kern, msg: 'Das ist das Kernloch. Gesucht ist der Vorschub je Umdrehung.' }]);
    },
    tipps: () => ['Prüfe jede Zeile: d − P, b + e₁, Kegelsenker 90°, f = P.', 'Kernloch: d − P, auf den nächsten Bohrer der Tabelle.', 'Pro Umdrehung geht der Gewindebohrer genau eine Steigung vor.'],
    loesung: (p) => {
      const P = plan(p), g = P.g;
      return [[eq('d_k = d − P'), eq('t = b + e_1'), eq('f = P')][p.q],
        `a) ${r(PLAN_ZEILE[p.q])}`,
        `b) ${[eq(`d − P = ${g.d} − ${fmt(g.P)} = ${fmt(g.d - g.P, 2)} mm`) + `, Bohrer ⌀${fmt(g.kern, 1)} mm`, eq(`t = b + e₁ = ${p.b} + ${fmt(E1[g.d])} = ${fmt(P.t, 1)} mm`), eq(`f = P = ${fmt(g.P)} mm`)][p.q]}`,
        `c) ${PLAN_FOLGE[p.q]} ${['Darum das Kernloch nie kleiner als d − P bohren.', 'Er kann dabei brechen. Bis auf den Grund kann man kein Gewinde schneiden.', 'Vorschub und Drehung müssen zusammenpassen.'][p.q]}`,
      ];
    },
  }),

  task({
    id: 'bo48', karte: 'gewinde', stufe: 2, familie: 'begruenden', src: FK('151'),
    title: 'Störung beim Gewindebohren',
    gen: () => ({ q: rng(0, STOERUNG.length - 1, 1), o: mische(4) }),
    text: (p) => `${STOERUNG[p.q].p}. ${p.q === 4 ? 'Wie heisst das, und was ist der Grund?' : 'Was ist die richtige Abhilfe?'}`,
    asks: (p) => [wahl(p.q === 4 ? 'Grund' : 'Abhilfe', p.o, STOERUNG[p.q].a, STOERUNG[p.q].f)],
    tipps: () => ['Überlege: Was macht der Werkstoff, was macht der Gewindebohrer?', 'Drei Dinge müssen stimmen: Kernloch, Senkung und Vorschub.', 'Kernloch = d − P, Senkung 90°, Vorschub je Umdrehung = P.'],
    loesung: (p) => [`Richtig: ${r(STOERUNG[p.q].a)}.`, STOERUNG[p.q].w],
  }),

  task({
    id: 'bo49', karte: 'gewinde', stufe: 3, familie: 'kette', src: `${TB('344, 348')}, Zeit nach eigener Annahme`,
    title: 'Zeit für viele Gewinde',
    gen: () => ({ i: rng(0, GEWINDE.length - 1, 1), w: rng(0, VC_GEWINDE.length - 1, 1), s: rng(12, 30, 2), z: rng(20, 60, 4), la: pick([2, 3]) }),
    draw: (p) => B.gewindebohrer({ D: `M${GEWINDE[p.i].d}`, la: '4,5 · P' }),
    text: (p) => {
      const g = GEWINDE[p.i], W = VC_GEWINDE[p.w];
      return `In Platten (${W.name}) mit ${l(`${p.s} mm`)} Dicke kommen ${p.z} durchgehende Gewinde ${l(`M${g.d}`)} (${l(`P = ${fmt(g.P)} mm`)}). ${v(`v_c = ${W.vc} m/min`)}. Annahmen: Der Anschnitt (${fmt(ANSCHNITT_FORM.B)} · P) fährt unten ganz hinaus, der Anlauf ist ${l(`${p.la} mm`)}. Der Rücklauf hat die gleiche Drehzahl. Die Zeit zum Umsetzen zählt nicht. Berechne a) n, b) den Weg L in eine Richtung und c) die Zeit für alle Gewinde.`;
    },
    asks: (p) => {
      const g = GEWINDE[p.i], n = drehzahl(VC_GEWINDE[p.w].vc, g.d), L = p.s + ANSCHNITT_FORM.B * g.P + p.la;
      return [num('a) n', '1/min', n, 0), num('b) L', 'mm', L, 2), num('c) t', 'min', zeitHinRueck(L, p.z, n, g.P), 2, 0.02)];
    },
    fehler: (p) => {
      const g = GEWINDE[p.i], n = drehzahl(VC_GEWINDE[p.w].vc, g.d), L = p.s + ANSCHNITT_FORM.B * g.P + p.la;
      return fehlerOhneGleiche(asksVon('bo49', p), [
        { ask: 0, v: drehzahl(VC_GEWINDE[p.w].vc, g.kern), msg: 'Rechne mit dem Nenn-⌀ d, nicht mit dem Kernloch.' },
        { ask: 1, v: p.s + p.la, msg: 'Der Anschnitt fehlt. Erst wenn er unten draussen ist, ist das Gewinde fertig.' },
        { ask: 2, v: zeitHinRueck(L, p.z, n, g.P) / 2, msg: 'Der Rücklauf fehlt. Der Gewindebohrer muss den Weg auch zurück.' },
        { ask: 2, v: zeitHinRueck(L, 1, n, g.P), msg: 'Das ist die Zeit für ein Gewinde. Noch mal Anzahl.' },
        { ask: 2, v: zeitHinRueck(L, p.z, n, 1), msg: 'Der Vorschub je Umdrehung ist P, nicht 1 mm.' },
      ]);
    },
    tipps: () => ['Der Vorschub je Umdrehung ist die Steigung: v_f = n · P.', 'L = Plattendicke + Anschnitt + Anlauf', 'Hin und zurück: t = 2 · L · i : (n · P)'],
    loesung: (p) => {
      const g = GEWINDE[p.i], vc = VC_GEWINDE[p.w].vc, n = drehzahl(vc, g.d), L = p.s + ANSCHNITT_FORM.B * g.P + p.la, t = zeitHinRueck(L, p.z, n, g.P);
      return [eq('n = v_c : (π · d)'), eq('t = 2 · L · i : (n · P)'),
        `a) ${eq(`n = v_c : (π · d) = ${vc} m/min : (π · ${m(g.d)} m) = ${n0(n)} 1/min`)}`,
        `b) ${eq(`L = ${p.s} mm + 4,5 · ${fmt(g.P)} mm + ${p.la} mm = ${fmt(L, 2)} mm`)}`,
        `c) ${eq(`t = 2 · L · i : (n · P) = 2 · ${fmt(L, 2)} mm · ${p.z} : (${n0(n)} 1/min · ${fmt(g.P)} mm) = ${fz(t)} min`)}`,
      ];
    },
  }),

  task({
    id: 'bo50', karte: 'gewinde', stufe: 2, familie: 'waswaere', src: `${FK('151')}, ${TB('214')}`,
    title: 'Falsches Gewinde im Programm',
    gen: () => ({ i: rng(0, 3, 1), n: pick([200, 300, 400, 500, 600]), u: pick([8, 10, 12]), o: mische(3) }),
    text: (p) => {
      const g = FEIN[p.i];
      return `Ein CNC-Programm für ${l(`M${g.d}`)} (${l(`P = ${fmt(g.regel)} mm`)}) läuft mit ${v(`n = ${p.n} 1/min`)}. Neu wird ein Gewindebohrer ${l(`M${g.d}×${fmt(g.P)}`)} starr eingespannt. Den Vorschub im Programm ändert niemand. a) Welche Vorschubgeschwindigkeit steht im Programm? b) Welche wäre richtig? c) Um wie viel ist die Achse nach ${p.u} Umdrehungen zu weit gefahren? d) Was passiert?`;
    },
    asks: (p) => {
      const g = FEIN[p.i];
      return [
        num('a) v_f im Programm', 'mm/min', vorschubgeschw(p.n, g.regel), 0), num('b) v_f richtig', 'mm/min', vorschubgeschw(p.n, g.P), 0), num('c) Achse zu weit', 'mm', p.u * (g.regel - g.P), 2),
        wahl('d) Folge', p.o, 'Die Gänge werden ausgerissen', [['Es entsteht ein Regelgewinde', 'Die Zähne des Bohrers haben die feine Steigung. Ein sauberes Regelgewinde gibt das nie.'], ['Das Gewinde wird nur länger', 'Drehung und Vorschub passen nicht zusammen. Das Gewinde ist kaputt, nicht nur länger.']]),
      ];
    },
    fehler: (p) => {
      const g = FEIN[p.i];
      return fehlerOhneGleiche(asksVon('bo50', p), [
        { ask: 0, v: p.n / g.regel, msg: 'Mal P, nicht durch P: v_f = n · P.' }, { ask: 1, v: p.n / g.P, msg: 'Mal P, nicht durch P: v_f = n · P.' },
        { ask: 1, v: vorschubgeschw(p.n, g.regel), msg: 'Das ist der alte Wert. Nimm die Steigung des Feingewindes (Zahl nach dem ×).' },
        { ask: 2, v: p.u * g.regel, msg: 'Das ist der ganze Weg. Zieh den richtigen Weg ab.' }, { ask: 2, v: g.regel - g.P, msg: 'Das ist der Fehler pro Umdrehung. Noch mal Anzahl Umdrehungen.' },
      ]);
    },
    tipps: () => ['v_f = n · P', 'Die Zahl nach dem × ist die Steigung des Feingewindes.', 'Fehler pro Umdrehung = P_alt − P_neu. Dann mal Anzahl Umdrehungen.'],
    loesung: (p) => {
      const g = FEIN[p.i];
      return [eq('v_f = n · P'),
        `a) ${eq(`v_f = n · P = ${p.n} · ${fmt(g.regel)} = ${n0(p.n * g.regel)} mm/min`)}`, `b) ${eq(`v_f = ${p.n} · ${fmt(g.P)} = ${n0(p.n * g.P)} mm/min`)}`,
        `c) ${eq(`${p.u} · (${fmt(g.regel)} − ${fmt(g.P)}) mm = ${fmt(p.u * (g.regel - g.P), 2)} mm`)}`, 'd) Die Achse drückt den Gewindebohrer zu schnell vor. Die Gänge reissen aus, oder der Bohrer bricht.',
        'Warnung: Beim starr eingespannten Gewindebohrer müssen Drehung und Vorschub genau zusammenpassen (synchronisiert).',
      ];
    },
  }),

  task({
    id: 'bo51', karte: 'gewinde', stufe: 2, familie: 'bild', src: `${FK('152')}, ${TB('139, 173, 179–180, 344')}`,
    title: 'Geformt oder geschnitten?',
    gen: () => {
      const gut = FORM_STOFFE.filter((x) => formbar(x.rm, x.A)), schlecht = FORM_STOFFE.filter((x) => !formbar(x.rm, x.A));
      const g = pick(gut), sch = mische(schlecht.length).slice(0, 2).map((i) => schlecht[i]);
      const alle = [g, ...sch];
      return { links: pick([true, false]), g, sch, zeilen: mische(3).map((i) => alle[i]), o: mische(2), q: mische(3), P: pick([0.4, 0.6, 0.8, 1, 1.2]) };
    },
    draw: (p) => G.fasern(p.links),
    text: (p) => `Zwei Innengewinde im Schnitt, die Fasern sind sichtbar gemacht. a) Welches Gewinde ist geformt? b) Nur einer dieser Werkstoffe eignet sich zum Gewindeformen (R_m in N/mm²). Welcher?${tabelle(['Werkstoff', 'R_m', 'A in %'], p.zeilen.map((x: (typeof FORM_STOFFE)[number]) => [x.name, x.Rm, x.A]))}c) Das Gewindebohren braucht ${v(`${fmt(p.P)} kW`)} Antriebsleistung. Mit wie viel musst du beim Formen höchstens rechnen?`,
    asks: (p) => [
      wahl('a) Geformt', p.o, `Bild ${p.links ? 'A' : 'B'}`, [[`Bild ${p.links ? 'B' : 'A'}`, 'Hier enden die Fasern an der Flanke. Sie sind zerschnitten, also ist das Gewinde geschnitten.']]),
      wahl('b) Werkstoff', p.q, p.g.name, p.sch.map((x: (typeof FORM_STOFFE)[number]) => [x.name, `Bruchdehnung nur ${x.A} %. Zum Formen braucht es mindestens 8 %.`] as [string, string])),
      num('c) P höchstens', 'kW', 2 * p.P, 1),
    ],
    fehler: (p) => fehlerOhneGleiche(asksVon('bo51', p), [{ ask: 2, v: 1.5 * p.P, msg: 'Das ist der kleinste Wert. Höchstens ist es das 2-Fache.' }, { ask: 2, v: p.P / 2, msg: 'Formen braucht mehr Leistung als Bohren, nicht weniger.' }]),
    tipps: () => ['Folge einer Faser bis zur Flanke. Hört sie auf, oder biegt sie mit?', 'Zum Formen muss der Werkstoff dehnbar sein: Bruchdehnung mindestens 8 %, R_m höchstens 1200 N/mm².', 'Formen braucht die 1,5- bis 2-fache Antriebsleistung.'],
    loesung: (p) => [eq('P_Formen = 2 · P_Bohren'), `a) ${r(`Bild ${p.links ? 'A' : 'B'}`)}: Die Fasern biegen um die Gänge herum und bleiben ganz. Darum ist das Gewinde fester. Die kleine Kerbe an den Spitzen ist typisch (Zipfelbildung).`, `b) ${r(p.g.name)}: A = ${p.g.A} % ist mindestens 8 %, und R_m liegt unter 1200 N/mm².`, `c) ${eq(`P = 2 · ${fmt(p.P)} kW = ${fmt(2 * p.P)} kW`)}`],
    loesungsbild: (p) => G.fasern(p.links, true),
  }),

  task({
    id: 'bo52', karte: 'gewinde', stufe: 2, familie: 'umgekehrt', src: `${TB('214')}, ${FK('152')}`,
    title: 'Feingewinde gegen Regelgewinde',
    gen: () => ({ i: rng(0, FEIN.length - 1, 1), k: rng(1, 3, 1), o: mische(3) }),
    draw: (p) => G.feinRegel(FEIN[p.i].regel, FEIN[p.i].P, 'P = ?', Math.max(10, FEIN[p.i].regel * 4.6)),
    text: (p) => {
      const g = FEIN[p.i], b = [0, 12, 18, 24][p.k];
      return `Für ein Feingewinde ${l(`M${g.d}`)} liegt ein Kernlochbohrer ${l(`⌀${fmt(g.d - g.P, 1)} mm`)} bereit. Das Regelgewinde M${g.d} hat ${l(`P = ${fmt(g.regel)} mm`)}. a) Welche Steigung hat das Feingewinde? b) Wie viele Gänge hat es auf ${l(`${b} mm`)} Länge? c) Wie viele hat das Regelgewinde? d) Warum braucht das Feingewinde von Hand nur zwei Gewindebohrer?`;
    },
    asks: (p) => {
      const g = FEIN[p.i], b = [0, 12, 18, 24][p.k];
      return [num('a) P', 'mm', g.P, 2, 0.005), num('b) Gänge Feingewinde', '', b / g.P, 1), num('c) Gänge Regelgewinde', '', b / g.regel, 1),
        wahl('d) Grund', p.o, 'Die Gewindetiefe ist kleiner', [['Der Nenndurchmesser ist kleiner', 'Der Nenn-⌀ ist gleich gross.'], ['Der Flankenwinkel ist kleiner', 'Beide haben 60° Flankenwinkel.']])];
    },
    fehler: (p) => {
      const g = FEIN[p.i], b = [0, 12, 18, 24][p.k];
      return fehlerOhneGleiche(asksVon('bo52', p), [
        { ask: 0, v: g.regel, msg: 'Das ist die Steigung des Regelgewindes. Rechne d − Kernloch.' }, { ask: 0, v: g.d - g.P, msg: 'Das ist der Bohrer. P = d − Kernloch.' },
        { ask: 1, v: b * g.P, msg: 'Länge durch Steigung, nicht mal.' }, { ask: 2, v: b * g.regel, msg: 'Länge durch Steigung, nicht mal.' },
      ]);
    },
    tipps: () => ['Kernloch = d − P. Stelle nach P um.', 'Gänge = Länge : Steigung', 'Gewindetiefe innen: H₁ = 0,5413 · P. Kleines P heisst wenig tief.'],
    loesung: (p) => {
      const g = FEIN[p.i], b = [0, 12, 18, 24][p.k];
      return [eq('P = d − d_k'), eq('Gänge = b : P'), `a) ${eq(`P = d − d_k = ${g.d} − ${fmt(g.d - g.P, 1)} = ${fmt(g.P)} mm`)}, also M${g.d}×${fmt(g.P)}`, `b) ${eq(`${b} mm : ${fmt(g.P)} mm = ${fmt(b / g.P, 1)}`)} Gänge`, `c) ${eq(`${b} mm : ${fmt(g.regel)} mm = ${fmt(b / g.regel, 1)}`)} Gänge`,
        `d) Gewindetiefe ${eq(`H₁ = 0,5413 · P`)}: fein ${fmt(H1(g.P), 2)} mm, Regel ${fmt(H1(g.regel), 2)} mm. Es ist weniger Werkstoff wegzunehmen.`];
    },
  }),

  // ================= Karte tief =================
  task({
    id: 'bo53', karte: 'tief', stufe: 2, familie: 'bild', src: TB('344'),
    title: 'Gewindefräsen: Schritte ordnen',
    gen: () => ({ reihe: mische(4).map((i) => PHASEN[i]), g: rng(1, GEWINDE.length - 1, 1), o: mische(4), q: mische(3) }),
    draw: (p) => G.fraesweg(p.reihe),
    text: (p) => `Ein Gewinde ${l(`M${GEWINDE[p.g].d}`)} (${l(`P = ${fmt(GEWINDE[p.g].P)} mm`)}) wird gefräst. Die Bilder zeigen vier Schritte von oben, ${v('orange')} ist der Weg des Fräsers. Das Kreuz im Kreis heisst: Der Fräser fährt von dir weg, in die Bohrung hinein. a) Bringe die Bilder in die richtige Reihenfolge. b) Welche Bewegung macht der Fräser beim vollen Umlauf? c) Um wie viele mm verschiebt er sich dabei in Achsrichtung?`,
    asks: (p) => {
      const b = PHASEN.map((x) => 'ABCD'[p.reihe.indexOf(x)]), f = (r4: number[]) => r4.map((i) => b[i]).join(' → ');
      return [
        wahl('a) Reihenfolge', p.o, f([0, 1, 2, 3]), [[f([0, 2, 1, 3]), 'Vor dem vollen Umlauf fährt der Fräser in einem Halbkreis an die Wand. So setzt er weich an.'], [f([1, 0, 2, 3]), 'Zuerst taucht der Fräser in der Mitte auf Gewindetiefe ein.'], [f([0, 3, 2, 1]), 'Ein- und Ausfahrschleife sind vertauscht. Schau auf den Pfeil: zur Wand oder zur Mitte?']]),
        wahl('b) Bewegung', p.q, 'Schraubenlinie (Helix)', [['Kreis auf einer Höhe', 'Dann entstehen Rillen ohne Steigung, kein Gewinde.'], ['Gerade in Achsrichtung', 'Ohne Kreisbewegung entsteht nur eine Nut.']]),
        num('c) Weg in Achsrichtung', 'mm', GEWINDE[p.g].P, 2, 0.005),
      ];
    },
    fehler: (p) => fehlerOhneGleiche(asksVon('bo53', p), [{ ask: 2, v: GEWINDE[p.g].d, msg: 'Das ist der Nenn-⌀. Ein Umlauf gibt einen Gang, also eine Steigung.' }, { ask: 2, v: GEWINDE[p.g].P / 2, msg: 'Ein ganzer Umlauf gibt eine ganze Steigung.' }]),
    tipps: () => ['Zuerst ist der Fräser in der Mitte. Dann muss er an die Wand.', 'Ein- und Ausfahren gehen im Halbkreis (180°), dazwischen liegt der volle Umlauf.', 'Ein Umlauf auf der Helix gibt einen Gang.'],
    loesung: (p) => {
      const b = PHASEN.map((x) => 'ABCD'[p.reihe.indexOf(x)]);
      return [`a) ${r(b.join(' → '))}: eintauchen, 180°-Einfahrschleife, Helix, 180°-Ausfahrschleife. Danach fährt der Fräser auf Sicherheitsabstand.`, eq('Weg je Umlauf = P'), 'b) Helix: Kreis in X und Y, gleichzeitig Vorschub in Z.', `c) Ein Umlauf = eine Steigung = ${eq(`P = ${fmt(GEWINDE[p.g].P)} mm`)}`, 'Vorher muss das Kernloch gebohrt und mit 90° angesenkt sein.'];
    },
  }),

  task({
    id: 'bo54', karte: 'tief', stufe: 2, familie: 'rechnen', src: TB('214, 348'),
    title: 'Schnittdaten beim Gewindefräsen',
    gen: () => ({ i: rng(0, 3, 1), w: rng(0, GEW_FRAESEN.length - 1, 1), z: pick([3, 4]) }),
    text: (p) => {
      const D = FRAES_D[p.i], g = FRAES_GEWINDE[p.i], W = GEW_FRAESEN[p.w];
      return `Ein Gewinde ${l(`M${g.d}`)} wird gefräst. Werkstoff: ${W.name}. Hartmetall-Gewindefräser, beschichtet, ${l(`⌀${D} mm`)}, z = ${p.z} Schneiden, Startwert ${v(`v_c = ${W.vc} m/min`)}. Vorschub je Schneide aus der Tabelle:${tabelle(['Fräser-⌀ in mm', ...FRAES_D.map(String)], [['f_z in mm', ...W.fz.map((x) => fmt(x, 3))]])}Kernloch: ⌀${fmt(g.kern, 1)} mm. Berechne a) n, b) v_f an den Schneiden und c) wie viel Platz im Durchmesser der Fräser im Kernloch hat.`;
    },
    asks: (p) => {
      const D = FRAES_D[p.i], n = drehzahl(GEW_FRAESEN[p.w].vc, D);
      return [num('a) n', '1/min', n, 0), num('b) v_f', 'mm/min', n * GEW_FRAESEN[p.w].fz[p.i] * p.z, 0), num('c) Platz', 'mm', FRAES_GEWINDE[p.i].kern - D, 1)];
    },
    fehler: (p) => {
      const D = FRAES_D[p.i], g = FRAES_GEWINDE[p.i], W = GEW_FRAESEN[p.w], n = drehzahl(W.vc, D);
      return fehlerOhneGleiche(asksVon('bo54', p), [
        { ask: 0, v: drehzahl(W.vc, g.d), msg: 'Beim Fräsen zählt der Fräser-⌀, nicht der Gewinde-⌀.' }, { ask: 1, v: n * W.fz[p.i], msg: 'Die Anzahl Schneiden z fehlt: v_f = n · f_z · z.' },
        { ask: 1, v: n * g.P, msg: 'n · P gilt beim Gewindebohren. Der Fräser dreht frei, sein Vorschub kommt aus f_z.' }, { ask: 2, v: g.d - D, msg: 'Der Fräser taucht ins Kernloch ein, nicht in den Nenn-⌀.' },
      ]);
    },
    tipps: () => ['n = v_c : (π · d) mit dem Fräser-⌀ in m.', 'v_f = n · f_z · z', 'Platz = Kernloch-⌀ − Fräser-⌀'],
    loesung: (p) => {
      const D = FRAES_D[p.i], g = FRAES_GEWINDE[p.i], W = GEW_FRAESEN[p.w], n = drehzahl(W.vc, D), f = W.fz[p.i];
      return [eq('n = v_c : (π · d)'), eq('v_f = n · f_z · z'), `a) ${eq(`n = ${W.vc} m/min : (π · ${m(D)} m) = ${n0(n)} 1/min`)}`, `b) ${eq(`v_f = n · f_z · z = ${n0(n)} · ${fmt(f, 3)} · ${p.z} = ${n0(n * f * p.z)} mm/min`)}`, `c) ${eq(`${fmt(g.kern, 1)} − ${D} = ${fmt(g.kern - D, 1)} mm`)}. Der Fräser ist kleiner als das Loch. Darum lässt sich das Gewindemass über den Weg einstellen.`];
    },
  }),

  task({
    id: 'bo55', karte: 'tief', stufe: 2, familie: 'begruenden', src: `${TB('344')}, ${FK('152')}`,
    title: 'Bohren, formen oder fräsen?',
    gen: () => ({ q: rng(0, VERFAHREN.length - 1, 1), o: mische(3) }),
    text: (p) => `${VERFAHREN[p.q].p} Welches Verfahren wählst du für das Gewinde?`,
    asks: (p) => { const a = VERFAHREN[p.q].a; return [wahl('Verfahren', p.o, VERF_NAME[a], [0, 1, 2].filter((k) => k !== a).map((k) => [VERF_NAME[k], verfWarum(p.q, k)] as [string, string]))]; },
    tipps: () => ['Was ist hier am wichtigsten: Sicherheit, Festigkeit, Leistung oder einfaches Werkzeug?', 'Bohren und Formen: Das Werkzeug füllt das ganze Loch. Fräsen: Das Werkzeug ist kleiner als das Loch.', 'Formen: keine Späne, festes Gewinde, viel Leistung. Fräsen: wenig Leistung, Mass einstellbar.'],
    loesung: (p) => [`Richtig: ${r(VERF_NAME[VERFAHREN[p.q].a])}.`, VERFAHREN[p.q].w],
  }),

  task({
    id: 'bo56', karte: 'tief', stufe: 1, familie: 'bild', src: `${FK('150')}, ${TB('343')}`,
    title: 'Tiefbohrverfahren erkennen',
    gen: () => ({ q: rng(0, 2, 1), o: mische(3), a: mische(3), b: mische(3) }),
    draw: (p) => G.tiefbohren(TIEF_ARTEN[p.q]),
    text: () => 'Im Bild siehst du ein Tiefbohrverfahren im Schnitt. a) Wie heisst es? b) Wo kommen die Späne heraus? c) Wozu dient die Bohrbuchse?',
    asks: (p) => {
      const k = TIEF_ARTEN[p.q], rest = TIEF_ARTEN.filter((x) => x !== k);
      return [
        wahl('a) Verfahren', p.o, TIEFBOHR[k].name, rest.map((x) => [TIEFBOHR[x].name, TIEFBOHR[x].w] as [string, string])),
        wahl('b) Weg der Späne', p.a, TIEFBOHR[k].weg, rest.map((x) => [TIEFBOHR[x].weg, `So ist es beim Verfahren «${TIEFBOHR[x].name}». Folge dem braunen Pfeil.`] as [string, string])),
        wahl('c) Bohrbuchse', p.b, 'Sie zentriert den Bohrkopf am Anfang', [['Sie kühlt den Bohrkopf am Anfang', 'Kühlen ist die Aufgabe des Kühlschmierstoffs.'], ['Sie spannt das Werkstück am Anfang', 'Das Werkstück wird separat gespannt. Die Buchse führt nur den Bohrer.']]),
      ];
    },
    tipps: () => ['Folge zuerst dem türkisen Pfeil (hin), dann dem braunen (zurück).', 'Zähle die Rohre: keines mit Nut aussen, eines oder zwei ineinander?', 'Am Anfang gibt es noch keine Bohrung, die den Kopf führt.'],
    loesung: (p) => { const k = TIEFBOHR[TIEF_ARTEN[p.q]]; return [`a) ${r(k.name)}`, `b) ${k.w}`, 'c) Die Bohrbuchse zentriert den Kopf beim Anbohren. Danach führt er sich mit seinen Führungsleisten selbst. Statt der Buchse geht auch eine Pilotbohrung.']; },
  }),

  task({
    id: 'bo57', karte: 'tief', stufe: 3, familie: 'kette', src: TB('343, 346'),
    title: 'Tiefloch mit Pilotbohrung',
    gen: () => ({ i: rng(0, 3, 1), w: rng(0, TIEF.length - 1, 1), x: rng(16, 40, 2) }),
    draw: (p) => G.pilot({ D: `⌀${TIEF_D[p.i]}`, tp: 't_P', L: `L = ${TIEF_D[p.i] * p.x} mm` }),
    text: (p) => {
      const D = TIEF_D[p.i], W = TIEF[p.w];
      return `In ${W.name} wird ein ${l(`${D * p.x} mm`)} tiefes Loch ${l(`⌀${D} mm`)} gebohrt. Werkzeug: Einlippenbohrer aus Hartmetall, ${v(`v_c = ${W.vc} m/min`)}, ${v(`f = ${fmt(W.f[p.i], 3)} mm`)}. Tiefe der Pilotbohrung:${tabelle(['Bohrtiefe', '⌀4 … 6,99', '⌀7 … 12', '> ⌀12'], [['bis 20 · D', '2 · D', '2,5 · D', '30 mm'], ['bis 30 · D', '3 · D', '3,5 · D', '35 mm'], ['bis 40 · D', '4 · D', '4 · D', '40 mm']])}a) Wie viel mal D ist das Loch tief? b) Wie tief wird die Pilotbohrung t_P? c) Wie gross ist v_f? d) Wie lange bohrt der Einlippenbohrer vom Grund der Pilotbohrung bis L?`;
    },
    asks: (p) => {
      const D = TIEF_D[p.i], W = TIEF[p.w], vf = vorschubgeschw(drehzahl(W.vc, D), W.f[p.i]), tp = pilotTiefe(D, p.x);
      return [num('a) L : D', '', p.x, 0, 0.005), num('b) t_P', 'mm', tp, 0, 0.005), num('c) v_f', 'mm/min', vf, 1), num('d) Zeit', 'min', (D * p.x - tp) / vf, 2, 0.02)];
    },
    fehler: (p) => {
      const D = TIEF_D[p.i], W = TIEF[p.w], n = drehzahl(W.vc, D), vf = n * W.f[p.i], tp = pilotTiefe(D, p.x);
      return fehlerOhneGleiche(asksVon('bo57', p), [
        ...[20, 30, 40].map((x) => ({ ask: 1, v: pilotTiefe(D, x), msg: 'Falsche Zeile. Suche die Zeile, in die dein L : D gerade noch passt.' })),
        ...(D < 12 ? [{ ask: 1, v: tp / D, msg: 'Das ist nur die Zahl vor dem D. Noch mal D rechnen.' }] : []),
        { ask: 2, v: n, msg: 'Das ist die Drehzahl n. Noch mal f rechnen.' }, { ask: 3, v: (D * p.x) / vf, msg: 'Die Pilotbohrung ist schon gebohrt. Zieh t_P von L ab.' },
      ]);
    },
    tipps: () => ['Zuerst L : D rechnen. Dann die Zeile und die Spalte suchen.', 'n = v_c : (π · D), v_f = n · f', 'Weg des Einlippenbohrers = L − t_P, Zeit = Weg : v_f'],
    loesung: (p) => {
      const D = TIEF_D[p.i], W = TIEF[p.w], n = drehzahl(W.vc, D), vf = n * W.f[p.i], tp = pilotTiefe(D, p.x), L = D * p.x;
      return [eq('v_f = n · f'), eq('t = (L − t_P) : v_f'), `a) ${eq(`L : D = ${L} : ${D} = ${p.x}`)}`, `b) Zeile «bis ${p.x <= 20 ? 20 : p.x <= 30 ? 30 : 40} · D»: ${eq(`t_P = ${fmt(tp)} mm`)}`, `c) ${eq(`n = ${W.vc} m/min : (π · ${m(D)} m) = ${n0(n)} 1/min`)}, ${eq(`v_f = n · f = ${fmt(vf, 1)} mm/min`)}`, `d) ${eq(`t = (${L} − ${fmt(tp)}) mm : ${fmt(vf, 1)} mm/min = ${fz((L - tp) / vf)} min`)}`, 'Die Pilotbohrung ist 1 bis 4 Hundertstel grösser als der Tieflochbohrer. Sie führt ihn am Anfang.'];
    },
  }),

  task({
    id: 'bo58', karte: 'tief', stufe: 1, familie: 'schaetzen', src: FK('149'),
    title: 'Aufbohren: passt das vorhandene Loch?',
    gen: () => ({ D: pick([20, 30, 40, 50]), v2: pick([14, 21, 28, 35, 42]), o: mische(3) }),
    draw: (p) => G.aufbohren({ D: `⌀${p.D}`, vor: '≥ 0,7 · D' }),
    text: (p) => `Ein Aufbohrer (Spiralsenker) schneidet nicht bis in die Mitte. Das vorhandene Loch muss mindestens 70 % seines Durchmessers haben. Rechne im Kopf. a) Wie gross muss das Loch vor dem Aufbohren auf ${l(`⌀${p.D} mm`)} mindestens sein? b) Ein anderes Loch ist mit ${l(`⌀${p.v2} mm`)} vorgegossen. Wie gross darf der Aufbohrer höchstens sein? c) Wozu bohrt man ein gegossenes Loch auf?`,
    asks: (p) => [num('a) Loch mindestens', 'mm', vorMin(p.D), 0, 0.005), num('b) Aufbohrer höchstens', 'mm', aufMax(p.v2), 0, 0.005),
      wahl('c) Zweck', p.o, 'Mass, Form und Lage verbessern', [['Härte der Bohrungswand erhöhen', 'Aufbohren ist Spanen. Die Härte ändert es nicht gezielt.'], ['Späne im Loch weniger werden lassen', 'Auch beim Aufbohren entstehen Späne.']])],
    fehler: (p) => fehlerOhneGleiche(asksVon('bo58', p), [
      { ask: 0, v: 0.3 * p.D, msg: 'Das sind 30 %. Das Loch braucht 70 % vom Aufbohrer-⌀.' }, { ask: 0, v: p.D / 0.7, msg: 'Das Loch ist kleiner als der Aufbohrer: mal 0,7.' },
      { ask: 1, v: 0.7 * p.v2, msg: 'Der Aufbohrer ist grösser als das Loch: durch 0,7.' }, { ask: 1, v: 1.3 * p.v2, msg: '70 % beziehen sich auf den Aufbohrer, nicht auf das Loch. Rechne durch 0,7.' },
    ]),
    tipps: () => ['10 % ist ein Zehntel. 70 % sind sieben davon.', 'a) 0,7 · D', 'b) Umgekehrt: Loch : 7 · 10'],
    loesung: (p) => [`Formel ohne Zahlen: ${eq('d_vor = 0,7 · D')}, umgestellt ${eq('D = d_vor : 0,7')}`, `a) ${eq(`0,7 · ${p.D} mm = ${fmt(vorMin(p.D))} mm`)}`, `b) ${eq(`${p.v2} mm : 7 · 10 = ${fmt(aufMax(p.v2))} mm`)}`, 'c) Aufbohren verbessert Mass, Form, Lage und Oberfläche der Bohrung. Den Vorschub und v_c wählst du wie beim Bohren mit HSS.'],
  }),
];
