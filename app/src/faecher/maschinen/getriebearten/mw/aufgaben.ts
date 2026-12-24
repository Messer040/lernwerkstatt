// Getriebe-Aufgaben nach Machine World Kap. 4.6 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
import { task, type Begriff, type Task } from '../../../../core/types';
import { eq, f, l, m, v } from '../../../../core/text';
import { fmt, pick } from '../../../../core/zahl';
import { buch, ord, RF, sauber, W } from '../../hilfe';
import { planet } from '../planeten';
import { getriebe } from '../bilder';
import { schema } from '../../uebersetzung/bilder';
import * as B from './bilder';
import type { Energie, Form, Funktion, Paare, Reib, Verlauf } from './bilder';

const MW = 'nach Machine World, Aufgabe ';
const PI = Math.PI;
type F2 = [string, string][];

// ---------- Texte zu den Bildern ----------
const FKT: Record<Funktion, { r: string; falsch: F2; bsp: string; bf: F2; grund: string }> = {
  drehzahl: {
    r: 'die Drehzahl', falsch: [['die Drehrichtung', 'Bei einem offenen Riemen drehen beide Scheiben gleich herum.'], ['die Achsrichtung', 'Beide Wellen liegen parallel. Die Richtung bleibt.'], ['die Bewegungsart', 'Links dreht es, rechts dreht es auch.']],
    bsp: 'Motor treibt langsame Maschine', bf: [['Motor treibt gleich schnelle Pumpe', 'Dafür brauchte es zwei gleich grosse Scheiben oder eine Kupplung.'], ['Motor treibt schnelle Spindel', 'Die grosse Scheibe ist am Abtrieb. Sie dreht langsamer.']],
    grund: 'Kleine Scheibe treibt grosse: Die Drehzahl sinkt, das Drehmoment steigt im gleichen Verhältnis.',
  },
  drehrichtung: {
    r: 'die Drehrichtung', falsch: [['die Drehzahl', 'Beide Räder sind gleich gross, also i = 1. Die Drehzahl bleibt.'], ['die Achsrichtung', 'Beide Achsen liegen parallel.'], ['das Drehmoment', 'Bei i = 1 bleibt auch das Drehmoment gleich (ohne Verluste).']],
    bsp: 'zwei Walzen ziehen Blech ein', bf: [['Steuerung hebt ein Ventil', 'Das macht ein Nocken.'], ['Kegelräder im Winkelschleifer', 'Dort ändert sich die Achsrichtung.']],
    grund: 'Zwei gleich grosse Aussenräder: n und M bleiben, aber Rad 2 dreht gegen Rad 1.',
  },
  bewegung: {
    r: 'die Bewegungsart', falsch: [['die Drehrichtung', 'Die Zahnstange dreht gar nicht. Sie schiebt geradeaus.'], ['den Achsabstand', 'Es gibt nur eine Achse. Die Zahnstange hat keine.'], ['die Achsrichtung', 'Eine Zahnstange hat keine Drehachse.']],
    bsp: 'Vorschub einer Bohrspindel', bf: [['Antrieb einer Seiltrommel', 'Eine Trommel dreht. Hier entsteht eine gerade Bewegung.'], ['Antrieb eines Ventilators', 'Ein Ventilator dreht. Hier entsteht eine gerade Bewegung.']],
    grund: 'Drehen wird zu Schieben. Umgekehrt geht es auch: Die Stange dreht das Ritzel.',
  },
  achse: {
    r: 'die Achsrichtung', falsch: [['die Drehzahl', 'Beide Räder sind gleich gross, also i = 1.'], ['das Drehmoment', 'Bei i = 1 bleibt es gleich (ohne Verluste).'], ['die Bewegungsart', 'Beide Räder drehen.']],
    bsp: 'Antrieb um die Ecke, 90°', bf: [['Antrieb über grossen Abstand', 'Das macht eine Kette oder ein Riemen.'], ['Antrieb mit Stillstandszeiten', 'Das macht ein Malteserkreuz.']],
    grund: 'Die Achsen schneiden sich unter 90°. Die Drehung wird umgelenkt.',
  },
  abstand: {
    r: 'den Achsabstand', falsch: [['die Drehzahl', 'Beide Kettenräder sind gleich gross, also i = 1.'], ['die Drehrichtung', 'Bei einer Kette drehen beide Räder gleich herum.'], ['die Bewegungsart', 'Beide Räder drehen.']],
    bsp: 'zwei weit entfernte Wellen', bf: [['zwei gekreuzte Wellen', 'Eine Kette braucht parallele Wellen.'], ['zwei fluchtende Wellen', 'Die verbindet man mit einer Kupplung.']],
    grund: 'Die Kette überbrückt den Abstand a. Drehzahl und Drehrichtung bleiben gleich.',
  },
};
const EN: Record<Energie, { merk: string; vor: string; eins: string }> = {
  mechanisch: { merk: 'Die Kraft läuft nur über feste Teile: Kurbel, Spindel, Mutter.', vor: 'arbeitet ohne Pumpe und ohne Leitungen', eins: 'Schraubstock an der Werkbank' },
  pneumatisch: { merk: 'Die Druckluft strömt nach der Arbeit ins Freie. Es gibt keine Rückleitung.', vor: 'macht schnelle Bewegungen ohne Rückleitung', eins: 'Spann- und Transporteinrichtung im Takt' },
  hydraulisch: { merk: 'Das Öl fliesst in den Behälter zurück. Die Pumpe saugt es wieder an.', vor: 'erzeugt sehr grosse Kräfte auf kleinem Raum', eins: 'Tischklemmung der Fräsmaschine' },
};
const ENA: Energie[] = ['mechanisch', 'pneumatisch', 'hydraulisch'];

const UG: Record<Form, { name: string; gl: boolean; eins: string; grund: string }> = {
  malteser: { name: 'Malteserkreuzgetriebe', gl: false, eins: 'Rundschalttisch mit Stationen', grund: 'Das Kreuz dreht nur, solange der Zapfen im Schlitz ist. Dann steht es still, obwohl der Treiber weiterdreht.' },
  kurbel: { name: 'Kurbeltrieb', gl: false, eins: 'Hubbewegung der Bügelsäge', grund: 'In den Endlagen steht der Kolben kurz still. Dazwischen ist er schnell.' },
  nocken: { name: 'Nockengetriebe', gl: false, eins: 'Ventilsteuerung im Motor', grund: 'Der Stössel hebt und senkt sich nach der Form des Nockens. Auf dem Grundkreis steht er still.' },
  stange: { name: 'Zahnstangengetriebe', gl: true, eins: 'Vorschub einer Bohrspindel', grund: 'Dreht das Ritzel gleichmässig, dann schiebt die Zahnstange mit konstanter Geschwindigkeit.' },
};
const UGA = Object.keys(UG) as Form[];

const VL: Record<Verlauf, { wer: string; grund: string }> = {
  konstant: { wer: 'Zahnstange', grund: 'Die Geschwindigkeit bleibt immer gleich: gleichförmig.' },
  kurbel: { wer: 'Bügelsäge', grund: 'Zweimal pro Umdrehung ist die Geschwindigkeit null: in den zwei Endlagen.' },
  malteser: { wer: 'Malteserkreuz', grund: 'Lange steht es still, dann folgt eine kurze Drehung.' },
};

const RB: Record<Reib, { name: string; was: string; wirk: string }> = {
  scheibe: { name: 'Zylinderrad auf Scheibe', was: 'das Rad entlang seiner Welle', wirk: 'Das Rad läuft weiter innen oder weiter aussen auf der Scheibe.' },
  kegel: { name: 'zwei Kegel mit Rolle', was: 'die Rolle zwischen den Kegeln', wirk: 'Die Rolle läuft an einer dickeren oder dünneren Stelle der Kegel.' },
  kugel: { name: 'zwei Scheiben mit Kugel', was: 'die Wellen quer zu ihrer Achse', wirk: 'Die Kugel berührt die Scheiben weiter innen oder weiter aussen.' },
  kegelrad: { name: 'Motor mit Kegelrad', was: 'den Motor samt seinem Kegel', wirk: 'Das Gegenrad läuft an einer dickeren oder dünneren Stelle des Kegels.' },
  fest: { name: 'zwei Zylinderräder', was: '', wirk: 'Beide Räder haben einen festen Durchmesser. Damit ist i fest.' },
};
const RBA: Reib[] = ['scheibe', 'kegel', 'kugel', 'kegelrad'];

// ---------- Getriebeplan 4.6.5 ----------
interface Plan { nA: number; s1: Paare; s2: Paare }
const ausgang = (p: Plan) => p.s1.flatMap(([a, b]) => p.s2.map(([c, d]) => (((p.nA * a) / b) * c) / d));
const PLAN_BUCH: Plan = { nA: 100, s1: [[45, 45], [60, 30]], s2: [[48, 48], [56, 40]] };
function planZufall(): Plan {
  for (;;) {
    const p: Plan = {
      nA: pick([100, 150, 200, 300, 400]),
      s1: pick<Paare>([[[45, 45], [60, 30]], [[30, 60], [45, 45]], [[36, 54], [60, 30]], [[30, 60], [54, 36]], [[40, 50], [60, 30]]]),
      s2: pick<Paare>([[[48, 48], [56, 40]], [[32, 64], [48, 48]], [[40, 56], [64, 32]], [[48, 48], [64, 32]], [[36, 60], [56, 40]]]),
    };
    const n = ausgang(p).sort((a, b) => a - b), max = Math.max(...n, ...p.s1.map(([a, b]) => (p.nA * a) / b));
    if (n.every((x, i) => !i || (x - n[i - 1]) / max > 0.14) && n[0] / max > 0.06) return p;
  }
}
const ZEIG: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
const paarName = (i: number, j: number) => `z_${1 + 2 * i}/z_${2 + 2 * i} und z_${5 + 2 * j}/z_${6 + 2 * j}`;

const LISTE_G: Task[] = [
  // ---------- Aufgaben und Einteilung ----------
  task({
    id: 'g48', karte: 'grund', stufe: 1, familie: 'bild', title: 'Was passt dieses Getriebe an?', src: 'nach Machine World, 4.6.1 Grundlagen',
    gen: () => ({ a: pick(Object.keys(FKT) as Funktion[]), o: ord(4, 3) }),
    draw: (p) => B.funktion(p.a),
    text: (p) => `Ein Getriebe passt eine Bewegung an die Maschine an. Schau das Bild genau an${p.a === 'achse' || p.a === 'abstand' ? ' (beide Räder sind gleich gross)' : ''}.`,
    asks: (p) => [W('a) Das Getriebe ändert oder überbrückt hauptsächlich', p.o[0], FKT[p.a].r, FKT[p.a].falsch), W('b) Passender Einsatz', p.o[1], FKT[p.a].bsp, FKT[p.a].bf)],
    tipps: () => ['Vergleiche Antrieb und Abtrieb: Grösse, Drehpfeile, Lage der Achsen.', 'Gleich grosse Räder: i = 1. Drehzahl und Drehmoment bleiben gleich.', 'Getriebe ändern Drehzahl, Drehmoment, Drehrichtung, Bewegungsart oder Achsrichtung. Oder sie überbrücken einen Achsabstand.'],
    loesung: (p) => [`a) ${FKT[p.a].r}. ${FKT[p.a].grund}`, `b) Beispiel: ${FKT[p.a].bsp}.`],
  }),
  task({
    id: 'g49', karte: 'grund', stufe: 2, familie: 'begruenden', title: 'Mechanisch, pneumatisch oder hydraulisch?', src: 'nach Machine World, 4.6.1 Systematik',
    gen: () => ({ a: pick(ENA), o: ord(3, 3, 3) }),
    draw: (p) => B.energie(p.a),
    text: () => 'Eine Vorrichtung drückt ein Werkstück gegen einen Anschlag. Das Bild ist vereinfacht.',
    asks: (p) => {
      const r = ENA.filter((x) => x !== p.a);
      return [
        W('a) Energieübertragung', p.o[0], p.a, r.map((x) => [x, EN[x].merk])),
        W('b) Vorteil dieser Art', p.o[1], EN[p.a].vor, r.map((x) => [EN[x].vor, `Das gilt für «${x}».`])),
        W('c) Typischer Einsatz', p.o[2], EN[p.a].eins, r.map((x) => [EN[x].eins, `Das ist ein Beispiel für «${x}».`])),
      ];
    },
    tipps: () => ['Was drückt auf das Werkstück: eine Spindel, Luft oder Öl?', 'Schau, wohin die gestrichelte Leitung führt.', 'Luft darf ins Freie. Öl muss zurück in den Behälter.'],
    loesung: (p) => [`a) ${p.a}: ${EN[p.a].merk}`, `b) Die Vorrichtung ${EN[p.a].vor}.`, `c) ${EN[p.a].eins}.`, 'Im Schaltplan: helles Dreieck im Kreis = Druckluft, schwarzes Dreieck = Öl.'],
  }),

  // ---------- gleichförmig, ungleichförmig ----------
  task({
    id: 'g50', karte: 'ungleich', stufe: 1, familie: 'bild', title: 'Getriebe am Bild erkennen', src: 'nach Machine World, 4.6.1 Systematik',
    gen: () => ({ a: pick(UGA), o: ord(4, 4) }),
    draw: (p) => B.UNGLEICH[p.a](),
    text: () => 'Der Antrieb dreht mit konstanter Drehzahl. Bestimme Name, Art und Einsatz des Getriebes.',
    asks: (p) => {
      const g = UG[p.a], r = UGA.filter((x) => x !== p.a);
      return [
        W('a) Name', p.o[0], g.name, r.map((x) => [UG[x].name, `${UG[x].name}: ${UG[x].grund}`])),
        { kind: 'choice', k: 'b) Der Abtrieb bewegt sich', opts: ['gleichförmig', 'ungleichförmig'], a: g.gl ? 0 : 1, why: [g.grund, g.grund] },
        W('c) Einsatz', p.o[1], g.eins, r.map((x) => [UG[x].eins, `Dafür nimmt man ein anderes Getriebe: ${UG[x].name}.`])),
      ];
    },
    tipps: () => ['Was bewegt den Abtrieb: ein Zapfen, eine Stange, eine Kurvenscheibe oder Zähne?', 'Gleichförmig: Antrieb konstant, Abtrieb auch konstant.', 'Ungleichförmig: Der Abtrieb wird schneller, langsamer oder steht kurz still.'],
    loesung: (p) => [`a) ${UG[p.a].name}`, `b) ${UG[p.a].gl ? 'gleichförmig' : 'ungleichförmig'}. ${UG[p.a].grund}`, `c) ${UG[p.a].eins}`],
  }),
  task({
    id: 'g51', karte: 'ungleich', stufe: 2, familie: 'rechnen', title: 'Malteserkreuz: Schaltwinkel', src: 'Kreativ · Rechnen',
    gen: () => ({ z: pick([4, 5, 6, 8]), n: pick([6, 10, 12, 15, 20, 30]) }),
    draw: (p) => B.malteser(p.z, { text: 'links der Treiber, rechts das Kreuz' }),
    text: (p) => `Ein Malteserkreuz mit z = ${p.z} Schlitzen dreht einen Rundtisch. Der Treiber hat einen Zapfen und dreht mit ${v('n_1 = ' + p.n + '/min')}. Pro Umdrehung des Treibers rückt das Kreuz um einen Schlitz weiter. Berechne a) den Schaltwinkel β des Kreuzes, b) die mittlere Drehzahl n_2 des Kreuzes und c) die Zeit t für eine ganze Umdrehung des Kreuzes.`,
    asks: (p) => [{ k: 'a) β', unit: '°', v: 360 / p.z }, { k: 'b) n_2', unit: '1/min', v: p.n / p.z, d: 3 }, { k: 'c) t', unit: 's', v: (60 * p.z) / p.n }],
    fehler: (p) => [
      { ask: 0, v: 180 / p.z, msg: 'Eine ganze Umdrehung hat 360°, nicht 180°.' },
      { ask: 1, v: p.n * p.z, msg: 'Verkehrt: Das Kreuz dreht langsamer. Teile durch z.' },
      { ask: 2, v: 60 / p.n, msg: 'Das ist die Zeit für eine Umdrehung des Treibers. Das Kreuz braucht z solche Umdrehungen.' },
    ],
    tipps: () => ['Zähle die Schlitze. Sie teilen den ganzen Kreis gleichmässig.', 'Für eine Umdrehung des Kreuzes muss der Treiber z Mal drehen.', 'Eine Umdrehung des Treibers dauert 60 s geteilt durch n_1 (in 1/min).'],
    loesung: (p) => [
      `a) ${eq('β = 360° : z')} = 360° : ${p.z} = ${fmt(360 / p.z)}°`,
      `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : z')} = ${p.n}/min : ${p.z} = ${v(fmt(p.n / p.z, 3) + '/min')}`,
      `c) ${eq('t = z : ' + v('n_1'))} = ${p.z} : ${p.n}/min = ${fmt(p.z / p.n, 3)} min = ${fmt((60 * p.z) / p.n)} s`,
    ],
  }),
  task({
    id: 'g52', karte: 'ungleich', stufe: 2, familie: 'rechnen', title: 'Kurbeltrieb: Hub und Geschwindigkeit', src: 'Kreativ · Bügelsäge',
    gen: () => ({ r: pick([40, 50, 60, 70, 75, 80]), n: pick([40, 50, 60, 80, 90, 100, 120]), o: ord(3) }),
    draw: (p) => B.kurbel({ r: `r = ${p.r} mm`, s: 'Hub s', n: `n = ${p.n}/min` }),
    text: (p) => `Eine Maschinenbügelsäge wird von einem Kurbeltrieb bewegt. Kurbelradius ${l('r = ' + p.r + ' mm')}, Drehzahl der Kurbel ${v('n = ' + p.n + '/min')}. Berechne a) den Hub s und b) die mittlere Geschwindigkeit v_m des Sägebügels. c) Wo ist der Bügel am langsamsten?`,
    asks: (p) => [
      { k: 'a) s', unit: 'mm', v: 2 * p.r }, { k: 'b) v_m', unit: 'm/min', v: (4 * p.r * p.n) / 1000 },
      W('c) Am langsamsten', p.o[0], 'in den Endlagen', [['in der Hubmitte', 'Etwa in der Hubmitte ist er am schnellsten.'], ['überall gleich', 'Ein Kurbeltrieb ist ungleichförmig.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.r, msg: 'Der Bügel geht um r nach links und um r nach rechts: s = 2 · r.' },
      { ask: 1, v: (2 * p.r * p.n) / 1000, msg: 'Pro Umdrehung fährt der Bügel hin und zurück, also zweimal den Hub.' },
      { ask: 1, v: (2 * PI * p.r * p.n) / 1000, msg: 'Das ist die Umfangsgeschwindigkeit am Kurbelzapfen, nicht die mittlere Geschwindigkeit des Bügels.' },
    ],
    tipps: () => ['Die Kurbel steht einmal ganz links und einmal ganz rechts. Wie weit liegen die Endlagen auseinander?', 'Pro Umdrehung: einmal hin und einmal zurück, Weg = 2 · s.', 'v_m = 2 · s · n. Setze s in m ein.'],
    loesung: (p) => [
      `a) ${eq(l('s') + ' = 2 · ' + l('r'))} = 2 · ${p.r} mm = ${l(2 * p.r + ' mm')}`,
      `b) ${eq(v('v_m') + ' = 2 · ' + l('s') + ' · ' + v('n'))} = 2 · ${fmt((2 * p.r) / 1000, 3)} m · ${p.n}/min = ${v(fmt((4 * p.r * p.n) / 1000) + ' m/min')}`,
      'c) In den Endlagen kehrt der Bügel um. Dort ist v kurz null.',
    ],
  }),
  task({
    id: 'g53', karte: 'ungleich', stufe: 2, familie: 'bild', title: 'Geschwindigkeit im Diagramm', src: 'nach Machine World, 4.6.1 Systematik',
    gen: () => { const r = pick(ord(3, 3, 3)); return { r: r.map((i) => (['konstant', 'kurbel', 'malteser'] as Verlauf[])[i]) }; },
    draw: (p) => B.verlauf(p.r),
    text: () => 'Der Antrieb dreht immer gleich schnell. A, B und C zeigen, wie schnell der Abtrieb während einer Umdrehung ist (ohne Vorzeichen). Welches Diagramm gehört wozu?',
    asks: (p) => (['konstant', 'kurbel', 'malteser'] as Verlauf[]).map((k, i) => ({
      kind: 'choice' as const, k: `${'abc'[i]}) ${VL[k].wer}`, opts: ['A', 'B', 'C'], a: p.r.indexOf(k), why: p.r.map((x) => (x === k ? undefined : `Dieses Diagramm gehört zu «${VL[x].wer}». ${VL[x].grund}`)),
    })),
    tipps: () => ['Suche zuerst das Diagramm ohne Änderung: gleichförmig.', 'Die Bügelsäge kehrt zweimal um. Dort ist v null.', 'Das Malteserkreuz steht den grössten Teil der Zeit still.'],
    loesung: (p) => (['konstant', 'kurbel', 'malteser'] as Verlauf[]).map((k, i) => `${'abc'[i]}) ${VL[k].wer}: Diagramm ${'ABC'[p.r.indexOf(k)]}. ${VL[k].grund}`),
    loesungsbild: (p) => B.verlauf(p.r, p.r.map((k) => VL[k].wer)),
  }),
  task({
    id: 'g54', karte: 'ungleich', stufe: 3, familie: 'kette', title: 'Malteserkreuz: schalten und stillstehen', src: 'Kreativ · Rundschalttisch',
    gen: () => ({ z: pick([4, 5, 6, 8]), n: pick([5, 6, 10, 12, 15, 20]) }),
    draw: (p) => B.malteser(p.z, { lage: 1, text: 'Der Zapfen tritt gerade in den Schlitz ein.' }),
    text: (p) => `Ein Rundtisch hat ${p.z} Stationen und wird von einem Malteserkreuz mit z = ${p.z} Schlitzen gedreht. Der Treiber dreht mit ${v('n_1 = ' + p.n + '/min')}. Bohren darf man nur, wenn der Tisch stillsteht. Solange der Zapfen im Schlitz ist, dreht der Treiber um den Winkel α = 180° − 360° : z. Berechne a) α, b) die Schaltzeit t_s und c) die Stillstandszeit t_r pro Takt.`,
    asks: (p) => { const a = 180 - 360 / p.z, T = 60 / p.n; return [{ k: 'a) α', unit: '°', v: a }, { k: 'b) t_s', unit: 's', v: (T * a) / 360 }, { k: 'c) t_r', unit: 's', v: T * (1 - a / 360) }]; },
    fehler: (p) => { const T = 60 / p.n; return [
      { ask: 0, v: 360 / p.z, msg: 'Das ist der Winkel des Kreuzes. Gefragt ist der Winkel des Treibers.' },
      { ask: 1, v: T, msg: 'Das ist die Zeit für eine ganze Umdrehung des Treibers. Der Zapfen ist nur einen Teil davon im Schlitz.' },
      { ask: 2, v: T, msg: 'Davon musst du noch die Schaltzeit abziehen.' },
    ]; },
    tipps: () => ['Ein Takt = eine Umdrehung des Treibers.', 'Die Schaltzeit verhält sich zur Taktzeit wie α zu 360°.', 't_s = T · α : 360°, t_r = T − t_s, T = 60 s geteilt durch n_1 in 1/min.'],
    loesung: (p) => { const a = 180 - 360 / p.z, T = 60 / p.n; return [
      `a) ${eq('α = 180° − 360° : z')} = 180° − ${fmt(360 / p.z)}° = ${fmt(a)}°`,
      `Taktzeit: ${eq('T = 1 : ' + v('n_1'))} = 1 : ${p.n}/min = ${fmt(T)} s`,
      `b) ${eq('t_s = T · α : 360°')} = ${fmt(T)} s · ${fmt(a)}° : 360° = ${fmt((T * a) / 360, 3)} s`,
      `c) ${eq('t_r = T − t_s')} = ${fmt(T)} s − ${fmt((T * a) / 360, 3)} s = ${fmt(T * (1 - a / 360), 3)} s`,
      'Beim Eintritt steht der Schlitz tangential zur Bahn des Zapfens. Darum beginnt die Drehung ohne Schlag.',
    ]; },
    loesungsbild: (p) => B.malteser(p.z, { lage: 'rast', text: 'Stillstand: Die runde Scheibe sperrt das Kreuz.' }),
  }),

  // ---------- Planetengetriebe ----------
  task({
    id: 'g55', karte: 'planet', stufe: 1, familie: 'begruenden', title: 'Planetengetriebe: Vor- und Nachteile', src: MW + '4.6.3',
    gen: () => ({ o: ord(4, 4, 3) }),
    draw: () => planet({ fest: null, legende: false }),
    text: () => 'Planetengetriebe sitzen in Automatikgetrieben, Akkuschraubern und Radnaben. Warum?',
    asks: (p) => [
      W('a) Vorteil', p.o[0], 'hohes Drehmoment bei kleinem Bauraum', [
        ['hohes Drehmoment bei wenigen Einzelteilen', 'Es hat sogar viele Teile: Sonne, mehrere Planeten, Steg, Hohlrad und Lager.'],
        ['grosser Achsabstand bei kleinem Gewicht', 'Es gibt keinen Achsabstand. An- und Abtrieb liegen auf einer Achse.'],
        ['hohe Drehzahl bei ungenauer Verzahnung', 'Die Verzahnung muss genau sein, sonst tragen nicht alle Planeten.'],
      ]),
      W('b) Grund dafür', p.o[1], 'Mehrere Räder teilen sich die Last', [
        ['Ein einziges Rad trägt die ganze Last', 'So ist es beim einfachen Stirnradpaar.'],
        ['Reibung überträgt die ganze Last', 'Die Zähne greifen ineinander: formschlüssig.'],
        ['Der Steg gibt zusätzliche Leistung ab', 'Kein Getriebeteil erzeugt Leistung.'],
      ]),
      W('c) Nachteil', p.o[2], 'genaue und teure Herstellung', [['lange und schwere Bauweise', 'Es ist kurz und leicht, gemessen am Drehmoment.'], ['versetzte An- und Abtriebswelle', 'Sie fluchten. Das ist ein Vorteil.']]),
    ],
    tipps: () => ['Zähle, wie viele Zahneingriffe das Sonnenrad gleichzeitig hat.', 'Drei Planeten: Jeder Eingriff trägt etwa einen Drittel der Last.', 'Damit alle gleich tragen, müssen alle Teile sehr genau sein.'],
    loesung: () => ['a) Hohes Drehmoment bei wenig Gewicht und Platz. An- und Abtrieb liegen auf einer Achse (koaxial).', 'b) Die Last verteilt sich auf mehrere Planetenräder.', 'c) Viele genaue Teile: aufwendig und teuer. Auch Schmierung und Wartung sind schwieriger.'],
  }),

  // ---------- Darstellung ----------
  task<Plan>({
    id: 'g56', karte: 'darst', stufe: 3, familie: 'rechnen', title: 'Drei Wellen: vier Ausgangsdrehzahlen', src: MW + '4.6.5',
    gen: buch(PLAN_BUCH, planZufall),
    draw: (p) => B.planDrei(p.nA, [p.s1, p.s2]),
    text: (p) => `Der Getriebeplan zeigt ein Schieberadgetriebe mit drei Wellen, beide Blöcke in Leerlaufstellung. Die Antriebswelle I dreht mit ${v('n_a = ' + p.nA + '/min')}. Berechne die vier Ausgangsdrehzahlen. Zeichne danach das Drehzahlbild auf Papier und vergleiche es mit der Lösung.`,
    asks: (p) => ausgang(p).map((n, i) => ({ k: `n_${i + 1} über ${paarName(...ZEIG[i])}`, unit: '1/min', v: n })),
    fehler: (p) => ZEIG.flatMap(([i, j], k) => {
      const [a, b] = p.s1[i], [c, d] = p.s2[j];
      return [{ ask: k, v: (((p.nA * b) / a) * d) / c, msg: 'Beide Stufen sind verkehrt herum gerechnet: n = n_a · z_treibend : z_getrieben.' }, { ask: k, v: (p.nA * a) / b, msg: 'Das ist erst die Drehzahl von Welle II. Die zweite Stufe fehlt noch.' }];
    }),
    tipps: (p) => ['Rechne zuerst die zwei möglichen Drehzahlen von Welle II.', `Welle II mit z_1/z_2: n_II = ${p.nA} · ${p.s1[0][0]} : ${p.s1[0][1]}. Treibend steht oben.`, 'Jede Drehzahl von Welle II kann über zwei Paare weitergehen: 2 · 2 = 4 Drehzahlen.'],
    loesung: (p) => {
      const n2 = p.s1.map(([a, b]) => (p.nA * a) / b);
      return [
        `${eq(v('n_II') + ' = ' + v('n_a') + ' · z_1 : z_2')} und ${eq(v('n_III') + ' = ' + v('n_II') + ' · z_5 : z_6')}`,
        ...p.s1.map(([a, b], i) => `Welle II mit z_${1 + 2 * i}/z_${2 + 2 * i}: ${p.nA}/min · ${a} : ${b} = ${v(fmt(n2[i], 1) + '/min')}`),
        ...ZEIG.map(([i, j], k) => `${v('n_' + (k + 1))} = ${fmt(n2[i], 1)}/min · ${p.s2[j][0]} : ${p.s2[j][1]} = ${v(fmt(ausgang(p)[k]) + '/min')}`),
        `Zähnezahlsummen: ${p.s1[0][0] + p.s1[0][1]} und ${p.s1[1][0] + p.s1[1][1]}, ${p.s2[0][0] + p.s2[0][1]} und ${p.s2[1][0] + p.s2[1][1]}. Gleiche Summe heisst gleicher Achsabstand (bei gleichem Modul).`,
      ];
    },
    loesungsbild: (p) => B.drehzahlbild(p.nA, [p.s1, p.s2]),
  }),
  task<{ st: number[]; o: number[][] }>({
    id: 'g57', karte: 'darst', stufe: 2, familie: 'umgekehrt', title: 'Wie viele Drehzahlen sind schaltbar?', src: MW + '4.6.6',
    gen: buch({ st: [3, 2, 1, 2], o: ord(3) }, () => ({ st: pick([[2, 3, 2], [3, 3], [2, 2, 1, 2], [2, 1, 3], [2, 3, 1, 2], [3, 2, 2]]), o: ord(3) })),
    draw: (p) => B.planBloecke(p.st),
    text: (p) => `Das Schieberadgetriebe hat ${p.st.length + 1} Wellen. Die Räderblöcke (blauer Pfeil) lassen sich verschieben. a) Wie viele Drehzahlen gibt es an der letzten Welle? b) Der erste Block bekommt ein Radpaar mehr. Wie viele Drehzahlen sind es dann?`,
    asks: (p) => {
      const g = p.st.reduce((a, b) => a * b, 1);
      return [
        { k: 'a) Drehzahlen', unit: '', v: g, tol: 0.001 }, { k: 'b) Drehzahlen neu', unit: '', v: (g / p.st[0]) * (p.st[0] + 1), tol: 0.001 },
        W('c) Ein Wellenpaar mit nur einem Radpaar', p.o[0], 'ändert die Anzahl nicht', [['gibt eine Drehzahl mehr', 'Mal 1, nicht plus 1.'], ['halbiert die Anzahl', 'Mal 1 heisst: gleich viele.']]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.st.reduce((a, b) => a + b, 0), msg: 'Nicht addieren: Jede Stellung des ersten Blocks geht mit jeder Stellung des nächsten.' }],
    tipps: () => ['Zähle zwischen zwei Wellen, wie viele Radpaare möglich sind.', 'Immer nur ein Paar pro Wellenpaar ist im Eingriff.', 'Anzahl = Paare der 1. Stufe · Paare der 2. Stufe · …'],
    loesung: (p) => {
      const g = p.st.reduce((a, b) => a * b, 1);
      return [`a) ${eq('Z = Z_1 · Z_2 · …')} = ${p.st.join(' · ')} = <b>${g}</b> Drehzahlen`, `b) ${[p.st[0] + 1, ...p.st.slice(1)].join(' · ')} = ${(g / p.st[0]) * (p.st[0] + 1)}`, 'c) Ein einzelnes Paar zählt als Faktor 1. Es übersetzt, aber es lässt sich nicht schalten.'];
    },
    loesungsbild: (p) => B.drehzahlStufen(p.st),
  }),

  // ---------- Reibradgetriebe ----------
  task({
    id: 'g58', karte: 'stufenlos', stufe: 2, familie: 'bild', title: 'Reibradgetriebe: Was ist verstellbar?', src: 'nach Machine World, 4.6.1 Reibradgetriebe',
    gen: () => {
      const weg = pick(RBA), r = RBA.filter((x) => x !== weg) as Reib[];
      const reihe = pick([0, 1, 2, 3]);
      r.splice(reihe, 0, 'fest');
      return { r, ziel: pick(RBA.filter((x) => x !== weg)), o: ord(4, 3) };
    },
    draw: (p) => B.reibArten(p.r),
    text: () => 'A bis D sind Reibradgetriebe. Bei drei davon lässt sich die Drehzahl stufenlos verstellen. Bei einem ist die Übersetzung fest.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Feste Übersetzung hat', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf('fest'), why: p.r.map((x) => (x === 'fest' ? undefined : RB[x].wirk)) },
      W(`b) Bei ${'ABCD'[p.r.indexOf(p.ziel)]} verschiebt man zum Verstellen`, p.o[0], RB[p.ziel].was, RBA.filter((x) => x !== p.ziel).map((x) => [RB[x].was, `Das geht bei «${RB[x].name}».`])),
      W('c) Alle vier übertragen', p.o[1], 'kraftschlüssig durch Reibung', [['formschlüssig durch Zähne', 'Im Bild gibt es keine Zähne.'], ['stoffschlüssig durch Kleben', 'Die Räder rollen aufeinander ab. Nichts ist verklebt.']]),
    ],
    tipps: () => ['Stufenlos verstellbar heisst: Ein wirksamer Durchmesser lässt sich ändern.', 'Auf einer Scheibe oder einem Kegel ist der wirksame Durchmesser an jeder Stelle anders.', 'Ein Zylinder hat überall denselben Durchmesser.'],
    loesung: (p) => [`a) ${'ABCD'[p.r.indexOf('fest')]}: ${RB.fest.wirk}`, `b) ${RB[p.ziel].name}: Man verschiebt ${RB[p.ziel].was}. ${RB[p.ziel].wirk}`, 'c) Reibung überträgt die Kraft. Bei Überlast rutscht das Getriebe.'],
    loesungsbild: (p) => B.reibArten(p.r, { pfeil: true }),
  }),
  task({
    id: 'g59', karte: 'stufenlos', stufe: 3, familie: 'waswaere', title: 'Reibrad auf der Scheibe', src: 'Kreativ · Was wäre wenn',
    gen: () => { const d1 = pick([60, 80, 100]), x = pick([60, 75, 90, 100]); return { d1, x, n1: pick([600, 900, 1200, 1450]), o: ord(3, 3) }; },
    draw: (p) => B.planscheibe(p.d1, 260, p.x, { x: `x = ${p.x} mm`, n1: `n_1 = ${p.n1}/min` }),
    text: (p) => `Ein Reibrad mit ${l('d_1 = ' + p.d1 + ' mm')} treibt eine Scheibe. Es läuft im Abstand ${l('x = ' + p.x + ' mm')} von der Scheibenachse und dreht mit ${v('n_1 = ' + p.n1 + '/min')}. Es rutscht nicht. Berechne a) den wirksamen Durchmesser d_2 der Scheibe und b) ihre Drehzahl n_2.`,
    asks: (p) => [
      { k: 'a) d_2', unit: 'mm', v: 2 * p.x }, { k: 'b) n_2', unit: '1/min', v: (p.n1 * p.d1) / (2 * p.x) },
      W('c) Rad näher zur Scheibenachse', p.o[0], 'Die Scheibe dreht schneller', [['Die Scheibe dreht langsamer', 'd_2 wird kleiner, also wird n_2 grösser.'], ['Die Scheibe dreht gleich schnell', 'Der wirksame Durchmesser d_2 ändert sich.']]),
      W('d) Rad auf der anderen Seite der Achse', p.o[1], 'Die Drehrichtung kehrt um', [['Die Drehrichtung bleibt gleich', 'Die Kraft greift nun auf der anderen Seite der Achse an. Das Drehmoment wirkt umgekehrt.'], ['Die Scheibe bleibt stehen', 'Das gilt nur genau in der Mitte, bei x = 0. Dort schleift das Rad.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.x, msg: 'x ist der Radius. Der Durchmesser ist doppelt so gross.' }, { ask: 1, v: (p.n1 * p.d1) / p.x, msg: 'Hier ist x als Durchmesser eingesetzt. d_2 = 2 · x.' }, { ask: 1, v: (p.n1 * 2 * p.x) / p.d1, msg: 'Verkehrt herum: n_2 = n_1 · d_1 : d_2.' }],
    tipps: () => ['Das Rad rollt auf einem Kreis mit dem Radius x.', 'Am Berührpunkt haben Rad und Scheibe die gleiche Umfangsgeschwindigkeit.', 'n_1 · d_1 = n_2 · d_2'],
    loesung: (p) => [
      `a) ${eq(l('d_2') + ' = 2 · ' + l('x'))} = 2 · ${p.x} mm = ${l(2 * p.x + ' mm')}`,
      `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' · ' + l('d_1') + ' : ' + l('d_2'))} = ${p.n1}/min · ${p.d1} mm : ${2 * p.x} mm = ${v(fmt((p.n1 * p.d1) / (2 * p.x)) + '/min')}`,
      'c) Näher zur Achse: d_2 kleiner, n_2 grösser.', 'd) Auf der anderen Seite dreht die Scheibe umgekehrt. So gibt es einen Rückwärtsgang ohne Zahnräder.',
    ],
    loesungsbild: (p) => B.planscheibe(p.d1, 260, -p.x, { x: 'andere Seite', n1: `n_1 = ${p.n1}/min` }),
  }),
];

const LISTE_U: Task[] = [
  task({
    id: 'u36', karte: 'moment', stufe: 2, familie: 'rechnen', title: 'Getriebe am Motor: i, M_2 und n_2', src: MW + '4.6.7',
    gen: buch({ z1: 24, z2: 18, M: 175, n: 3000, o: ord(3) }, () => { const [z1, z2] = pick([[15, 36], [24, 18], [20, 50], [30, 24], [18, 45], [40, 25], [16, 40]]); return { z1, z2, M: pick([80, 120, 150, 175, 210]), n: pick([1500, 2000, 2400, 3000]), o: ord(3) }; }),
    draw: (p) => schema({ stufen: [[p.z1, p.z2]], an: `M_1 = ${p.M} Nm`, fluss: false }),
    text: (p) => `Ein Motor gibt ${m('M_1 = ' + p.M + ' Nm')} bei ${v('n_1 = ' + p.n + '/min')} ab. Er treibt ein einstufiges Getriebe mit z_1 = ${p.z1} und z_2 = ${p.z2}. Verluste vernachlässigen. Berechne a) i, b) M_2 und c) n_2. d) Was gilt allgemein?`,
    asks: (p) => {
      const i = p.z2 / p.z1, ls = i > 1;
      const A: [string, string] = ['M_2 grösser, n_2 kleiner als am Motor', 'Das gilt bei z_1 < z_2, also i > 1.'], C2: [string, string] = ['M_2 kleiner, n_2 grösser als am Motor', 'Das gilt bei z_1 > z_2, also i < 1.'];
      return [{ k: 'a) i', unit: '', v: i, d: 3 }, { k: 'b) M_2', unit: 'Nm', v: p.M * i }, { k: 'c) n_2', unit: '1/min', v: p.n / i }, W(`d) Bei z_1 ${ls ? '<' : '>'} z_2 ist immer`, p.o[0], (ls ? A : C2)[0], [ls ? C2 : A, ['M_2 grösser, n_2 grösser als am Motor', 'Dann käme mehr Leistung heraus als hinein. Das geht nicht.']])];
    },
    fehler: (p) => [{ ask: 0, v: p.z1 / p.z2, msg: 'Verkehrt: i = z_2 : z_1 (getrieben durch treibend).' }, { ask: 1, v: (p.M * p.z1) / p.z2, msg: 'Das Moment wird mit i multipliziert, nicht geteilt.' }, { ask: 2, v: (p.n * p.z2) / p.z1, msg: 'Die Drehzahl wird durch i geteilt, nicht multipliziert.' }],
    tipps: () => ['i = z_2 : z_1. Getrieben durch treibend.', 'Das Drehmoment wächst mit i, die Drehzahl sinkt mit i.', 'Kontrolle: M · n muss vorher und nachher gleich sein.'],
    loesung: (p) => {
      const i = p.z2 / p.z1;
      return [`a) ${eq('i = z_2 : z_1')} = ${p.z2} : ${p.z1} = ${fmt(i, 3)}`, `b) ${eq(m('M_2') + ' = ' + m('M_1') + ' · i')} = ${p.M} Nm · ${fmt(i, 3)} = ${m(fmt(p.M * i, 2) + ' Nm')}`, `c) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i')} = ${p.n}/min : ${fmt(i, 3)} = ${v(fmt(p.n / i) + '/min')}`,
        `d) ${i > 1 ? 'Ins Langsame: Moment steigt, Drehzahl sinkt.' : 'Ins Schnelle: Moment sinkt, Drehzahl steigt.'}`, `Kontrolle: ${p.M} · ${p.n} = ${fmt(p.M * i, 2)} · ${fmt(p.n / i, 2)}`];
    },
  }),
  task({
    id: 'u37', karte: 'moment', stufe: 2, familie: 'begruenden', title: 'Gesetze am Zahnradpaar', src: MW + '4.6.8',
    gen: buch({ z1: 9, z2: 12 }, () => { const [z1, z2] = pick([[9, 12], [12, 9], [10, 16], [16, 10], [12, 18], [18, 12]]); return { z1, z2 }; }),
    draw: (p) => B.paarKraft(p.z1, p.z2),
    text: (p) => `Rad 1 (z_1 = ${p.z1}) treibt Rad 2 (z_2 = ${p.z2}). Reibung vernachlässigen. Richtig oder falsch?`,
    asks: (p) => {
      const k = p.z1 < p.z2, g = k ? 'Rad 1 ist kleiner' : 'Rad 1 ist grösser';
      return [
        RF('a) F_1 > F_2', false, 'Kraft und Gegenkraft am Zahn sind gleich gross und entgegengesetzt: F_1 = F_2.'),
        RF('b) M_1 < M_2', k, `Die Kraft ist gleich, der Hebelarm nicht. ${g}, also ist M_1 ${k ? 'kleiner' : 'grösser'}.`),
        RF('c) v_u1 > v_u2', false, 'Die Teilkreise rollen aufeinander ab. Beide haben die gleiche Umfangsgeschwindigkeit.'),
        RF('d) F_1 · r_1 = F_2 · r_2', false, 'F ist gleich, aber r_1 und r_2 sind verschieden. Darum sind die Drehmomente verschieden.'),
        RF('e) n_1 > n_2', k, `Das kleinere Rad dreht schneller. ${g}.`),
        RF('f) n_1 · z_1 = n_2 · z_2', true, 'Pro Minute laufen an beiden Rädern gleich viele Zähne durch den Eingriff.'),
      ];
    },
    tipps: () => ['Am Berührpunkt sind zwei Grössen gleich: die Kraft und die Umfangsgeschwindigkeit.', 'M = F · r. Das grössere Rad hat das grössere Moment.', 'Das kleinere Rad dreht schneller.'],
    loesung: (p) => {
      const k = p.z1 < p.z2, z = k ? '<' : '>', y = k ? '>' : '<';
      return [`Gleich sind: ${eq(f('F_1') + ' = ' + f('F_2'))} und ${eq(v('v_u1') + ' = ' + v('v_u2'))}. Also a) falsch, c) falsch.`, `b) ${eq(m('M') + ' = ' + f('F') + ' · ' + l('r'))}: r_1 ${z} r_2, also M_1 ${z} M_2. Aussage ${k ? 'richtig' : 'falsch'}.`, 'd) falsch: Das wäre M_1 = M_2.', `e) n_1 ${y} n_2. Aussage ${k ? 'richtig' : 'falsch'}.`, 'f) richtig: Das ist die Grundformel der Übersetzung.'];
    },
  }),
  task({
    id: 'u38', karte: 'moment', stufe: 2, familie: 'fehler', title: 'Aussagen zu einem Getriebe mit Verlust', src: MW + '4.6.9',
    gen: buch({ i: 2, eta: 0.96, la: false }, () => ({ i: pick([1.5, 2, 2.5, 3]), eta: pick([0.92, 0.94, 0.95, 0.96]), la: Math.random() < 0.5 })),
    draw: (p) => schema({ stufen: [[24, 24], [16, 16 * p.i]], namen: ['z_1', 'z_2', 'z_3', 'z_4'], an: 'M_1, n_1', ab: 'M_2, n_2' }),
    text: (p) => `Ein zweistufiges Getriebe hat i_1 = 1 : 1 und i_2 = ${fmt(p.i)} : 1 (ins Langsame). Der gesamte Wirkungsgrad ist η = ${fmt(p.eta)}. M_1 und n_1 gelten am Antrieb, M_2 und n_2 am Abtrieb. Richtig oder falsch?`,
    asks: (p) => {
      const pr = Math.round(p.eta * 100), ganz = Number.isInteger(p.i);
      return [
        RF(`a) Bei ${fmt(p.i)} : 1 passt zu jedem Ritzel ein Rad mit ganzer Zähnezahl`, ganz, ganz ? `Ganze Zahl mal ${p.i} gibt immer eine ganze Zahl.` : `Ein Ritzel mit 17 Zähnen brauchte ${fmt(17 * p.i)} Zähne. Das geht nicht.`),
        RF('b) M_2 ist grösser als M_1', true, `M_2 = M_1 · i · η = M_1 · ${fmt(p.i * p.eta)}. Ins Langsame steigt das Moment, trotz Verlust.`),
        RF(`c) n_1 beträgt ${pr} % von n_2`, false, `n hängt nur von den Zähnezahlen ab: n_1 = ${fmt(p.i)} · n_2. Der Wirkungsgrad ändert die Drehzahl nicht.`),
        RF(`d) Beim Drehmoment gehen ${100 - pr} % verloren`, true, `η = ${fmt(p.eta)} heisst: ${pr} % kommen an, ${100 - pr} % werden zu Wärme.`),
        RF(`e) z_2 grösser als z_1 gibt eine Übersetzung ins ${p.la ? 'Langsame' : 'Schnelle'}`, p.la, 'Grosses Rad am Abtrieb: i = z_2 : z_1 ist grösser als 1. Das Rad dreht langsamer.'),
      ];
    },
    tipps: () => ['Der Wirkungsgrad wirkt auf Drehmoment und Leistung, nie auf die Drehzahl.', 'M_2 = M_1 · i · η', 'i > 1 heisst ins Langsame.'],
    loesung: (p) => [
      `a) ${Number.isInteger(p.i) ? `richtig, z. B. 17 · ${p.i} = ${17 * p.i}` : `falsch, z. B. 17 · ${fmt(p.i)} = ${fmt(17 * p.i)}`}`,
      `b) richtig: ${eq(m('M_2') + ' = ' + m('M_1') + ' · i · η')} = ${fmt(p.i * p.eta)} · M_1`,
      `c) falsch: ${eq(v('n_1') + ' = ' + v('n_2') + ' · i')} = ${fmt(p.i)} · n_2`, `d) richtig: 1 − η = 1 − ${fmt(p.eta)} = ${fmt(1 - p.eta)}`, `e) ${p.la ? 'richtig' : 'falsch'}: z_2 > z_1 heisst ins Langsame.`,
    ],
  }),
  task({
    id: 'u39', karte: 'andere', stufe: 1, familie: 'begruenden', title: 'Wo setzt man Schneckengetriebe ein?', src: MW + '4.6.11',
    gen: () => ({ e: pick(['Hubwerk einer Seilwinde', 'Antrieb eines Förderbands', 'Teilapparat der Fräsmaschine', 'Vorschub einer Maschine']), o: ord(4, 3, 3) }),
    draw: () => getriebe('schnecke'),
    text: () => 'Beantworte die drei Fragen zum Schneckengetriebe.',
    asks: (p) => [
      W('a) Passender Einsatz', p.o[0], p.e, [['Antrieb einer Schleifspindel', 'Eine Schleifspindel dreht schnell. Die Schnecke übersetzt stark ins Langsame.'], ['Antrieb eines Rennvelos', 'Die Schnecke gleitet. Zu viel Muskelkraft ginge als Wärme verloren.'], ['Antrieb der Nockenwelle', 'Die Wellen liegen parallel und i ist nur 2. Dafür nimmt man Kette oder Zahnriemen.']]),
      W('b) Grund', p.o[1], 'grosse Übersetzung auf kleinem Raum', [['kleine Übersetzung auf grossem Raum', 'Es ist gerade umgekehrt: bis etwa 100 in einer Stufe.'], ['grosse Drehzahl am Schneckenrad', 'Das Schneckenrad dreht sehr langsam.']]),
      W('c) Vorteil beim Heben einer Last', p.o[2], 'Selbsthemmung hält die Last', [['Reibung hebt die Last schneller', 'Reibung hilft nie beim Heben. Sie kostet Leistung.'], ['Spiel gleicht die Last aus', 'Spiel ist ein Nachteil und trägt nichts.']]),
    ],
    tipps: () => ['Die Schnecke dreht schnell, das Rad langsam und kräftig.', 'Denke an Maschinen mit langsamer, kräftiger Bewegung.', 'Bei kleiner Steigung kann das Rad die Schnecke nicht drehen.'],
    loesung: () => ['a) Einsatz: Hubwerke, Aufzüge, Förderbänder, Teilapparate und Vorschubantriebe.', 'b) In einer Stufe sind Übersetzungen bis etwa 100 möglich. Die Wellen kreuzen sich unter 90°.', 'c) Bei kleinem Steigungswinkel ist das Getriebe selbsthemmend. Bei Hubwerken braucht es zur Sicherheit trotzdem eine Bremse.'],
  }),
  task({
    id: 'u40', karte: 'andere', stufe: 3, familie: 'kette', title: 'Vorschub der Bohrspindel', src: MW + '4.6.12',
    gen: buch({ z1: 1, n1: 40, z2: 80, z3: 20, m: 4 }, () => ({ z1: pick([1, 1, 2]), n1: pick([30, 40, 50, 60, 80]), z2: pick([40, 50, 60, 80]), z3: pick([16, 18, 20, 24]), m: pick([2, 2.5, 3, 4]) })),
    draw: (p) => B.vorschub(p),
    text: (p) => `Eine Schnecke mit z_1 = ${p.z1} dreht mit ${v('n_1 = ' + p.n1 + '/min')}. Sie treibt das Schneckenrad mit z_2 = ${p.z2}. Auf der gleichen Welle sitzt das Ritzel mit z_3 = ${p.z3} und ${l('m = ' + fmt(p.m) + ' mm')}. Es schiebt die Bohrspindel über eine Zahnstange. Berechne a) die Drehzahl n_2 des Schneckenrads, b) den Teilkreisdurchmesser d_3 des Ritzels und c) den Vorschub v_f pro Minute.`,
    asks: (p) => { const n2 = (p.n1 * p.z1) / p.z2; return [{ k: 'a) n_2', unit: '1/min', v: n2, d: 3 }, { k: 'b) d_3', unit: 'mm', v: p.m * p.z3 }, { k: 'c) v_f', unit: 'mm/min', v: PI * p.m * p.z3 * n2, d: 1 }]; },
    fehler: (p) => { const n2 = (p.n1 * p.z1) / p.z2; return [
      { ask: 0, v: (p.n1 * p.z2) / p.z1, msg: 'Verkehrt: Das Schneckenrad dreht viel langsamer als die Schnecke.' },
      { ask: 2, v: p.m * p.z3 * n2, msg: 'π fehlt. Pro Umdrehung rollt das Ritzel um seinen Umfang ab: π · d_3.' },
      { ask: 2, v: PI * p.m * p.z3 * p.n1, msg: 'Das Ritzel dreht mit n_2, nicht mit der Drehzahl der Schnecke.' },
    ]; },
    tipps: () => ['Schnecke: Die Gangzahl zählt wie die Zähnezahl. n_2 = n_1 · z_1 : z_2.', 'Ritzel und Schneckenrad sitzen auf derselben Welle: gleiche Drehzahl.', 'Pro Umdrehung schiebt das Ritzel die Zahnstange um π · d_3 weiter.'],
    loesung: (p) => { const n2 = (p.n1 * p.z1) / p.z2; return [
      `a) ${eq(v('n_2') + ' = ' + v('n_1') + ' · z_1 : z_2')} = ${p.n1}/min · ${p.z1} : ${p.z2} = ${v(fmt(n2, 3) + '/min')}`,
      `b) ${eq(l('d_3') + ' = m · z_3')} = ${fmt(p.m)} mm · ${p.z3} = ${l(fmt(p.m * p.z3) + ' mm')}`,
      `c) ${eq(v('v_f') + ' = π · ' + l('d_3') + ' · ' + v('n_2'))} = π · ${fmt(p.m * p.z3)} mm · ${fmt(n2, 3)}/min = ${v(fmt(PI * p.m * p.z3 * n2, 1) + ' mm/min')}`,
    ]; },
  }),
  task({
    id: 'u41', karte: 'andere', stufe: 3, familie: 'umgekehrt', title: 'Vorschub vorgegeben: Schnecke einstellen', src: 'Kreativ · Umgekehrt',
    gen: () => ({ z1: pick([1, 2]), z2: pick([40, 60, 80]), z3: pick([18, 20, 24]), m: pick([2, 3, 4]), h: pick([60, 80, 100, 120]), t: pick([0.5, 1, 1.5, 2]) }),
    draw: (p) => B.vorschub(p),
    text: (p) => `Eine Bohrspindel soll in ${fmt(p.t)} min um ${l('h = ' + p.h + ' mm')} nach unten fahren. Getriebe: Schnecke z_1 = ${p.z1}, Schneckenrad z_2 = ${p.z2}, Ritzel z_3 = ${p.z3} mit ${l('m = ' + p.m + ' mm')} auf der Zahnstange. Berechne a) den Vorschub v_f, b) die Drehzahl n_2 des Ritzels und c) die Drehzahl n_1 der Schnecke.`,
    asks: (p) => { const vf = p.h / p.t, n2 = vf / (PI * p.m * p.z3); return [{ k: 'a) v_f', unit: 'mm/min', v: vf }, { k: 'b) n_2', unit: '1/min', v: n2, d: 3 }, { k: 'c) n_1', unit: '1/min', v: (n2 * p.z2) / p.z1, tol: 0.02 }]; },
    fehler: (p) => { const vf = p.h / p.t, n2 = vf / (PI * p.m * p.z3); return [{ ask: 0, v: p.h * p.t, msg: 'Geschwindigkeit ist Weg durch Zeit.' }, { ask: 1, v: vf / (p.m * p.z3), msg: 'π fehlt: Umfang = π · d_3.' }, { ask: 2, v: (n2 * p.z1) / p.z2, msg: 'Die Schnecke dreht schneller als das Rad: mit z_2 multiplizieren.' }]; },
    tipps: () => ['Rechne vom Bohrer zurück zur Schnecke.', 'v_f = π · m · z_3 · n_2. Stelle nach n_2 um.', 'n_1 = n_2 · z_2 : z_1'],
    loesung: (p) => { const vf = p.h / p.t, n2 = vf / (PI * p.m * p.z3); return [
      `a) ${eq(v('v_f') + ' = ' + l('h') + ' : t')} = ${p.h} mm : ${fmt(p.t)} min = ${v(fmt(vf) + ' mm/min')}`,
      `b) ${eq(v('n_2') + ' = ' + v('v_f') + ' : (π · m · z_3)')} = ${fmt(vf)} mm/min : (π · ${p.m} mm · ${p.z3}) = ${v(fmt(n2, 3) + '/min')}`,
      `c) ${eq(v('n_1') + ' = ' + v('n_2') + ' · z_2 : z_1')} = ${fmt(n2, 3)}/min · ${p.z2} : ${p.z1} = ${v(fmt((n2 * p.z2) / p.z1) + '/min')}`,
    ]; },
  }),
];

/** Kapitel Getriebearten, ab g48 */
export const MW_GETRIEBE: Task[] = sauber(LISTE_G);
/** Kapitel Übersetzung, ab u36 */
export const MW_UEBERSETZUNG: Task[] = sauber(LISTE_U);

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE_MW: Begriff[] = [
  q('Welches Getriebe macht aus einer gleichmässigen Drehung eine schrittweise Drehung mit Stillstand dazwischen?', 'Malteserkreuz',
    'Ein Zapfen greift in einen Schlitz und dreht das Kreuz um einen Schritt weiter. Danach sperrt die runde Scheibe das Kreuz.',
    { merk: 'Schaltwinkel = 360° : Anzahl Schlitze.', bsp: 'Rundschalttisch, Filmprojektor.', falle: 'Pro Umdrehung des Treibers dreht das Kreuz nur einen Schritt, nicht eine ganze Umdrehung.', bild: () => B.malteser(4) }),
  q('Welches Getriebe verwandelt eine Drehung mit Zapfen und Pleuelstange in ein Hin und Her?', 'Kurbeltrieb',
    'Die Kurbel dreht, die Pleuelstange schiebt den Kolben oder den Sägebügel hin und her.',
    { merk: 'Hub s = 2 · r.', bsp: 'Bügelsäge, Kolbenverdichter, Motor.', falle: 'Der Hub ist doppelt so gross wie der Kurbelradius.', bild: () => B.kurbel({ r: 'r', s: 'Hub s' }) }),
  q('Welches Teil mit unrunder Form hebt einen Stössel oder ein Ventil bei jeder Umdrehung?', 'Nocken',
    'Auf dem runden Teil (Grundkreis) steht der Stössel still. An der Erhebung wird er angehoben. Eine Feder drückt ihn zurück.',
    { merk: 'Die Form des Nockens bestimmt die Bewegung.', bsp: 'Nockenwelle zur Ventilsteuerung.', bild: () => B.nocken() }),
  q('Der Antrieb dreht konstant, der Abtrieb wird aber schneller, langsamer oder steht kurz still. Wie heisst so eine Übersetzung?', 'Ungleichförmig',
    'Die Geschwindigkeit am Abtrieb ändert sich während einer Umdrehung.',
    { merk: 'Zahnräder und Zahnstange: gleichförmig. Kurbel, Nocken, Malteserkreuz: nicht.', bsp: 'Scheibenwischer, Bügelsäge.', bild: () => B.verlauf(['konstant', 'kurbel', 'malteser'], ['Zahnstange', 'Bügelsäge', 'Malteserkreuz']) }),
  q('In welchem Bild sind die Wellen waagrechte Linien und schräge Striche zeigen, wie schnell jede Welle dreht?', 'Drehzahlbild',
    'Nach rechts wird die Drehzahl grösser. Jeder Strich ist ein Radpaar. Senkrechter Strich: i = 1.',
    { merk: 'Strich nach rechts = ins Schnelle, nach links = ins Langsame.', bild: () => B.drehzahlbild(100, [PLAN_BUCH.s1, PLAN_BUCH.s2]) }),
  q('Welche Energieübertragung braucht keine Rückleitung und macht schnelle Bewegungen?', 'Pneumatisch',
    'Druckluft schiebt den Kolben. Danach strömt sie ins Freie.',
    { bsp: 'Spann- und Transporteinrichtungen an Werkzeugmaschinen.', falle: 'Für sehr grosse Kräfte nimmt man Öl (hydraulisch).', bild: () => B.energie('pneumatisch') }),
  q('Welche Energieübertragung arbeitet mit Drucköl und erzeugt sehr grosse Kräfte?', 'Hydraulisch',
    'Eine Pumpe drückt Öl in den Zylinder. Danach fliesst es in den Behälter zurück.',
    { bsp: 'Werkzeugspannung und Tischklemmung an der Fräsmaschine.', merk: 'Öl braucht immer eine Rückleitung.', bild: () => B.energie('hydraulisch') }),
];
