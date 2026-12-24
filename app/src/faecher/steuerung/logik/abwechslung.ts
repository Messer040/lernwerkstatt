// Abwechslung Runde 2 (22.12.2026): Tabelle selbst aufstellen, Messprotokoll deuten, Zeitverlauf zeichnen, Regler auswerten, Kennbuchstaben nachschlagen.
// Schreibweise nach TB S. 455 (* = UND, + = ODER). Zeiten und Temperaturen sind Werte der Aufgabe. Zahlen zum Nachschlagen
// gibt es zu diesem Thema im Tabellenbuch nicht. lo48 lässt darum Kennbuchstaben nachschlagen (TB S. 458).
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm, type Pkt } from '../../werkstoff/fe-c/bilder-abwechslung';
import { zeitDiagramm } from '../grafcet/bilder';
import * as B from './bilder';
import { messstelle } from './bilder-abwechslung';
import { belegungen, gatter, quer, type Bit, type Gatter } from './logik';

// ---------- lo44: 2-aus-3-Auswahl ----------
type P44 = { fest: Bit; n: 1 | 2 | 3; o: number[][] };
const zwei = (a: number, b: number, c: number) => (a + b + c >= 2 ? 1 : 0);
const LO44: Task = task<P44>({
  id: 'lo44', karte: 'verkn', stufe: 3, familie: 'kette', title: 'Drei Fühler stimmen ab: 2 aus 3',
  gen: erst<P44>({ fest: 1, n: 3, o: [[1, 0, 2, 3]] }, () => ({ fest: pick([0, 1] as Bit[]), n: pick([1, 2, 3] as const), o: ord(4) })),
  text: (p) => `Ein Härteofen hat drei Temperaturfühler E1, E2, E3. Ein Fühler meldet 1, wenn es zu heiss ist. Die Notabschaltung A soll 1 werden, wenn <b>mindestens zwei</b> Fühler 1 melden. So stört ein einzelner defekter Fühler nicht. Stelle selbst die Funktionstabelle mit allen Zeilen auf. a) In wie vielen Zeilen ist A = 1? b) Welche Gleichung passt? (* = UND, + = ODER) c) Fühler E${p.n} ist defekt und meldet immer ${p.fest}. In wie vielen der 4 Kombinationen der beiden anderen Fühler wird jetzt abgeschaltet?`,
  asks: (p) => [
    { k: 'a) Zeilen mit A = 1', unit: '', v: 4, exakt: true, d: 0 },
    { ...W('b) A =', p.o[0], '(E1*E2) + (E1*E3) + (E2*E3)', [
      ['(E1+E2) + (E1+E3) + (E2+E3)', 'Das ist überall ODER. Dann schaltet schon ein einziger Fühler ab.'],
      ['(E1*E2) * (E1*E3) * (E2*E3)', 'Das ist überall UND. Dann müssten alle drei Fühler 1 melden.'],
      [`(E1*${quer('E2')}) + (E1*${quer('E3')}) + (E2*${quer('E3')})`, 'Prüfe die Zeile 1 1 1: Hier käme 0 heraus, und der Ofen liefe weiter.'],
    ]), html: true },
    { k: 'c) Kombinationen', unit: '', v: p.fest ? 3 : 1, exakt: true, d: 0 },
  ],
  fehler: (p) => [
    { ask: 0, v: 3, msg: 'Die Zeile 1 1 1 zählt auch: «mindestens zwei» heisst zwei oder drei.' },
    { ask: 0, v: 7, msg: 'Das wäre «mindestens einer», also ODER.' },
    { ask: 2, v: p.fest ? 1 : 3, msg: `Der defekte Fühler meldet ${p.fest}. ${p.fest ? 'Es braucht nur noch einen zweiten.' : 'Es müssen beide anderen 1 melden.'}` },
  ],
  tipps: () => ['Drei Eingänge ergeben 2 · 2 · 2 = 8 Zeilen.', 'Schreib zu jeder Zeile, wie viele Einsen links stehen. Ab zwei Einsen ist A = 1.', 'Für c) streichst du alle Zeilen, in denen der defekte Fühler den anderen Wert hat. Es bleiben 4.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Zeilen = 2 hoch Anzahl Eingänge')} (hier 8)`,
    'a) 0 1 1, 1 0 1, 1 1 0 und 1 1 1: <b>4 Zeilen</b>.',
    'b) Jedes Paar bildet ein UND, die drei Paare sind mit ODER verbunden: <b>A = (E1*E2) + (E1*E3) + (E2*E3)</b>.',
    `c) Mit E${p.n} = ${p.fest} bleibt eine ${p.fest ? 'ODER' : 'UND'}-Funktion der beiden anderen: <b>${p.fest ? 3 : 1} von 4</b>. ${p.fest ? 'Der Ofen schaltet eher zu früh ab, das ist sicher.' : 'Sind beide anderen in Ordnung, wird weiterhin richtig abgeschaltet.'}`,
  ],
  loesungsbild: () => B.tabelle(['E1', 'E2', 'E3', 'A'], belegungen(['E1', 'E2', 'E3']).map((b) => [b.E1, b.E2, b.E3, zwei(b.E1, b.E2, b.E3)]), { titel: 'Funktionstabelle 2 aus 3' }),
});

// ---------- lo45: Messprotokoll mit Lücke ----------
const GL: Exclude<Gatter, 'NICHT'>[] = ['UND', 'ODER', 'NAND', 'NOR', 'XOR'];
const BEL: [Bit, Bit][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
/** Passende Funktionen, wenn die Zeile fehlt. Nur Fälle mit genau einer passenden Funktion werden verwendet. */
const passend = (g: Gatter, fehlt: number) => GL.filter((h) => BEL.every(([a, b], i) => i === fehlt || gatter(h, a, b) === gatter(g, a, b)));
export const LUECKEN = GL.flatMap((g) => [0, 1, 2, 3].filter((i) => passend(g, i).length === 1).map((i): [Exclude<Gatter, 'NICHT'>, number] => [g, i]));
const GWHY: Record<string, string> = { UND: 'UND gibt nur bei 1 1 eine 1.', ODER: 'ODER gibt nur bei 0 0 eine 0.', NAND: 'NAND gibt nur bei 1 1 eine 0.', NOR: 'NOR gibt nur bei 0 0 eine 1.', XOR: 'XOR gibt eine 1, wenn die Eingänge verschieden sind.' };
type P45 = { g: Exclude<Gatter, 'NICHT'>; f: number; r: number[]; o: number[][] };
const LO45: Task = task<P45>({
  id: 'lo45', karte: 'grund', stufe: 2, familie: 'umgekehrt', title: 'Unbekannter Baustein: Protokoll mit Lücke',
  gen: erst<P45>({ g: 'NAND', f: 3, r: [2, 0, 1], o: [[1, 0, 2, 3, 4], [1, 0]] }, () => { const [g, f] = pick(LUECKEN); return { g, f, r: mischen([0, 1, 2, 3].filter((i) => i !== f)), o: ord(5, 2) }; }),
  text: (p) => `Auf einem alten Logikbaustein ist die Schrift nicht mehr lesbar. Du legst Signale an und misst den Ausgang. Eine Kombination hast du vergessen:<table class="tabelle"><tr><th>Messung</th><th>E1</th><th>E2</th><th>A</th></tr>${p.r.map((i, n) => `<tr><td>${n + 1}</td><td>${BEL[i][0]}</td><td>${BEL[i][1]}</td><td>${gatter(p.g, ...BEL[i])}</td></tr>`).join('')}</table>Der Baustein ist UND, ODER, NAND, NOR oder XOR. Ordne die Messungen zuerst wie im Tabellenbuch: 0 0, 0 1, 1 0, 1 1. a) Welche Funktion passt als einzige? b) Welchen Wert hat A in der fehlenden Zeile? c) In wie vielen der vier Zeilen ist A = 1?`,
  asks: (p) => {
    const a = gatter(p.g, ...BEL[p.f]);
    return [
      W('a) Funktion', p.o[0], p.g, GL.filter((h) => h !== p.g).map((h) => { const i = p.r.find((j) => gatter(h, ...BEL[j]) !== gatter(p.g, ...BEL[j]))!; return [h, `${GWHY[h]} Bei ${BEL[i].join(' ')} wurde aber ${gatter(p.g, ...BEL[i])} gemessen.`]; })),
      W('b) A fehlt', p.o[1], String(a), [[String(1 - a), GWHY[p.g]]]),
      { k: 'c) Zeilen mit A = 1', unit: '', v: BEL.filter((b) => gatter(p.g, ...b)).length, exakt: true, d: 0 },
    ];
  },
  tipps: (p) => [`Welche Kombination fehlt? Es ist ${BEL[p.f].join(' ')}.`, 'Geh die fünf Funktionen durch. Streiche jede, die einer Messung widerspricht.', 'NAND ist das Gegenteil von UND, NOR das Gegenteil von ODER.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Zeilen = 2 hoch Anzahl Eingänge')} (hier 4)`,
    `a) <b>${p.g}</b>: ${GWHY[p.g]} Alle anderen Funktionen widersprechen mindestens einer Messung.`,
    `b) Fehlende Zeile ${BEL[p.f].join(' ')}: <b>A = ${gatter(p.g, ...BEL[p.f])}</b>.`,
    `c) A = 1 in <b>${BEL.filter((b) => gatter(p.g, ...b)).length}</b> von 4 Zeilen.`,
  ],
  loesungsbild: (p) => B.tabelle(['E1', 'E2', 'A'], BEL.map((b) => [...b, gatter(p.g, ...b)]), { hervor: p.f, titel: `Funktionstabelle ${p.g}` }),
});

// ---------- lo46: Selbsthaltung über der Zeit ----------
type P46 = { a: number; b: number; c: number; d: number; o: number[][] };
const T46 = 30;
const LO46: Task = task<P46>({
  id: 'lo46', karte: 'speicher', stufe: 3, familie: 'waswaere', title: 'EIN und AUS zugleich: Zeichne den Verlauf',
  gen: erst<P46>({ a: 2, b: 8, c: 12, d: 20, o: [[1, 0]] }, () => ({ a: pick([1, 2, 3]), b: pick([7, 8, 9]), c: pick([12, 13, 14]), d: pick([18, 20, 22]), o: ord(2) })),
  text: (p) => `Ein Förderband wird mit zwei Tastern bedient: EIN und AUS. Eine Selbsthaltung speichert das Signal. Das passiert:<br>${p.a} s: EIN kurz drücken (1 s lang).<br>${p.b} s: AUS kurz drücken (1 s lang).<br>${p.c} s: EIN kurz drücken (1 s lang).<br>${p.d} s: EIN und AUS zugleich drücken, nach 3 s beide zugleich loslassen.<br>Zeichne untereinander drei Zeilen über der Zeit 0 … ${T46} s: EIN, AUS und Motor. Der Motor steht zu Beginn. a) Wie viele Sekunden läuft der Motor bis ${T46} s, wenn die Schaltung <b>löschdominant</b> ist? b) Und wenn sie <b>setzdominant</b> ist? c) Welche Schaltung gehört an das Förderband?`,
  asks: (p) => [
    { k: 'a) löschdominant', unit: 's', v: p.b - p.a + (p.d - p.c), exakt: true, d: 0 },
    { k: 'b) setzdominant', unit: 's', v: p.b - p.a + (T46 - p.c), exakt: true, d: 0 },
    W('c) Förderband', p.o[0], 'löschdominant, denn AUS gewinnt', [['setzdominant, denn EIN gewinnt', 'Wer AUS drückt, will stoppen. Das muss immer klappen, auch wenn EIN klemmt.']]),
  ],
  fehler: (p) => [
    { ask: 0, v: 2, msg: 'Der Motor läuft auch nach dem Loslassen weiter: Die Selbsthaltung speichert EIN.' },
    { ask: 0, v: p.b - p.a, msg: 'Nach dem zweiten EIN läuft der Motor nochmals. Zähle beide Abschnitte.' },
    { ask: 1, v: p.b - p.a + (p.d + 3 - p.c), msg: 'Setzdominant: Der Motor läuft bei «beide» weiter. Nach dem Loslassen bleibt er gespeichert ein.' },
  ],
  tipps: () => ['Der Motor beginnt, wenn EIN gedrückt wird, und endet erst bei AUS. Loslassen ändert nichts.', 'Bei «beide zugleich» gewinnt der Name: löschdominant heisst Motor aus, setzdominant heisst Motor ein.', 'Danach ist kein Taster gedrückt. Der letzte Zustand bleibt bis zum Schluss.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Laufzeit = Summe (t_aus − t_ein)')}`,
    `a) Lauf von ${p.a} bis ${p.b} s und von ${p.c} bis ${p.d} s: ${eq(`${p.b - p.a} s + ${p.d - p.c} s = <b>${p.b - p.a + p.d - p.c} s</b>`)}`,
    `b) Der zweite Lauf geht bis ${T46} s weiter: ${eq(`${p.b - p.a} s + ${T46 - p.c} s = <b>${p.b - p.a + T46 - p.c} s</b>`)}`,
    'c) <b>Löschdominant.</b> AUS muss gewinnen. Ein Not-Halt braucht dazu noch eine eigene, sichere Schaltung.',
  ],
  loesungsbild: (p) => zeitDiagramm([
    { name: 'EIN', iv: [[p.a, p.a + 1], [p.c, p.c + 1], [p.d, p.d + 3]] }, { name: 'AUS', iv: [[p.b, p.b + 1], [p.d, p.d + 3]] },
    { name: 'M lösch', iv: [[p.a, p.b], [p.c, p.d]] }, { name: 'M setz', iv: [[p.a, p.b], [p.c, T46]] },
  ], T46, { titel: 'Signale und Motor über der Zeit' }),
});

// ---------- lo47: Zweipunktregler ----------
type P47 = { w: number; dx: number; h: number; k: number };
/** Zwei Perioden, jede Minute ein Wert, Beginn am unteren Schaltpunkt. */
export const reglerReihe = (p: P47): Pkt[] => {
  const n = p.h + p.k, unten = p.w - p.dx / 2;
  return Array.from({ length: 2 * n + 1 }, (_, t) => { const i = t % n; return [t, i <= p.h ? unten + (p.dx * i) / p.h : unten + p.dx - (p.dx * (i - p.h)) / p.k]; });
};
const LO47: Task = task<P47>({
  id: 'lo47', karte: 'regeln', stufe: 2, familie: 'umgekehrt', title: 'Regler-Protokoll auswerten',
  gen: erst<P47>({ w: 60, dx: 8, h: 4, k: 2 }, () => { const [dx, h, k] = pick([[8, 4, 2], [6, 3, 2], [12, 4, 3], [10, 5, 2]]); return { dx, h, k, w: pick([50, 60, 80]) }; }),
  text: (p) => { const z = reglerReihe(p), n = Math.ceil(z.length / 2), c = (q?: Pkt) => (q ? `<td>${q[0]}</td><td>${fmt(q[1], 1)}</td>` : '<td></td><td></td>'); return `Ein Zweipunktregler hält ein Waschbad auf ${p.w} °C (Führungsgrösse w). Er kann die Heizung nur ein- oder ausschalten. Jede Minute wird die Badtemperatur x notiert:<table class="tabelle"><tr><th>t in min</th><th>x in °C</th><th>t in min</th><th>x in °C</th></tr>${z.slice(0, n).map((q, i) => `<tr>${c(q)}${c(z[n + i])}</tr>`).join('')}</table>Zeichne den Verlauf. a) Wie gross ist die Schaltdifferenz (Abstand von oberem und unterem Schaltpunkt)? b) Wie lange dauert eine Periode (ein ganzes Auf und Ab)? c) Wie viel Prozent der Zeit ist die Heizung ein? d) Wie gross ist die Regeldifferenz e = w − x am oberen Schaltpunkt? (Vorzeichen eingeben)`; },
  asks: (p) => [
    { k: 'a) Schaltdifferenz', unit: '°C', v: p.dx, exakt: true, d: 0 },
    { k: 'b) Periode', unit: 'min', v: p.h + p.k, exakt: true, d: 0 },
    { k: 'c) Heizung ein', unit: '%', v: (p.h / (p.h + p.k)) * 100, d: 1 },
    { k: 'd) e oben', unit: '°C', v: -p.dx / 2, exakt: true, d: 0, neg: true },
  ],
  fehler: (p) => [
    { ask: 0, v: p.dx / 2, msg: 'Das ist nur der Abstand zum Sollwert. Gefragt ist oben minus unten.' },
    { ask: 1, v: p.h, msg: 'So lange wird nur geheizt. Zur Periode gehört auch das Abkühlen.' },
    { ask: 2, v: (p.h / p.k) * 100, msg: 'Teile durch die ganze Periode, nicht durch die Abkühlzeit.' },
    { ask: 3, v: p.dx / 2, msg: 'Oben ist x grösser als w. Dann ist w − x negativ.' },
  ],
  tipps: () => ['Suche den grössten und den kleinsten Wert.', 'Eine Periode geht von einem Tiefpunkt bis zum nächsten.', 'Heizung ein: solange die Temperatur steigt. Einschaltdauer durch Periode mal 100 %.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Anteil = t_ein : (t_ein + t_aus) · 100 %')} und ${eq('e = w − x')}`,
    `a) ${eq(`${fmt(p.w + p.dx / 2, 0)} °C − ${fmt(p.w - p.dx / 2, 0)} °C = <b>${p.dx} °C</b>`)}`,
    `b) ${eq(`${p.h} min + ${p.k} min = <b>${p.h + p.k} min</b>`)}`,
    `c) ${eq(`${p.h} : ${p.h + p.k} · 100 % = <b>${fmt((p.h / (p.h + p.k)) * 100, 1)} %</b>`)}`,
    `d) ${eq(`e = ${p.w} °C − ${fmt(p.w + p.dx / 2, 0)} °C = <b>−${fmt(p.dx / 2, 0)} °C</b>`)}. Minus heisst: zu warm, die Heizung geht aus.`,
    'Kleinere Schaltdifferenz: genauer, aber der Regler schaltet öfter und nutzt sich schneller ab.',
  ],
  loesungsbild: (p) => { const n = p.h + p.k; return diagramm({ titel: 'Badtemperatur mit Zweipunktregler', x: { von: 0, bis: 2 * n, schritt: 2, text: 't in min' }, y: { von: p.w - 10, bis: p.w + 10, schritt: 5, text: 'x in °C' }, linien: [{ y: p.w, t: 'w', f: '#1f7a4d' }], serien: [{ pts: reglerReihe(p), punkte: true }], marken: [{ x: p.h, y: p.w + p.dx / 2, t: 'Heizung aus', dy: -12, dx: 0, anker: 'middle', punkt: false }, { x: n, y: p.w - p.dx / 2, t: 'Heizung ein', dy: 28, dx: 0, anker: 'middle', punkt: false }] }); },
});

// ---------- lo48: Kennbuchstaben einer Messstelle ----------
/** Kennbuchstaben der Prozessleittechnik, TB S. 458. */
const GROESSE48: Record<string, string> = { T: 'Temperatur', P: 'Druck', L: 'Füllstand', F: 'Durchfluss' };
const FUNKT48: Record<string, [string, string]> = {
  IC: ['anzeigen und selbstständig regeln', 'Regeln hat den Buchstaben C.'], IR: ['anzeigen und den Wert aufzeichnen', 'Aufzeichnen hat den Buchstaben R.'],
  IQ: ['anzeigen und die Menge zählen', 'Zählen (Integral) hat den Buchstaben Q.'], ID: ['anzeigen und die Differenz bilden', 'Die Differenz hat den Buchstaben D.'],
};
const AUSSEN48: Record<string, string> = { AH: 'Alarm beim oberen Grenzwert', AL: 'Alarm beim unteren Grenzwert', SH: 'Schalten beim oberen Grenzwert', SL: 'Schalten beim unteren Grenzwert' };
/** Umgekehrt: Wunsch → Buchstaben. Falsche Antworten mit Erklärung. */
const WUNSCH48: { t: string; r: string; f: [string, string][] }[] = [
  { t: 'Die Drehzahl einer Spindel soll angezeigt werden. Wird sie zu hoch, kommt ein Alarm.', r: 'SI und AH', f: [['DI und AH', 'D als erster Buchstabe heisst Dichte. Drehzahl ist S (Speed).'], ['SI und AL', 'L heisst unterer Grenzwert. «Zu hoch» ist H.'], ['SC und AH', 'C heisst regeln. Verlangt ist nur eine Anzeige, also I.']] },
  { t: 'Der Ölstand im Tank soll angezeigt werden. Ist er zu tief, kommt ein Alarm.', r: 'LI und AL', f: [['TI und AL', 'T heisst Temperatur, nicht Tank. Füllstand ist L (Level).'], ['LI und AH', 'H heisst oberer Grenzwert. «Zu tief» ist L.'], ['LR und AL', 'R heisst aufzeichnen. Verlangt ist nur eine Anzeige, also I.']] },
];
type P48 = { g: string; f: 'IC' | 'IR'; a: string; w: number; o: number[][] };
const LO48: Task = task<P48>({
  id: 'lo48', karte: 'regeln', stufe: 2, familie: 'umgekehrt', title: 'Buchstaben im Anlagenplan nachschlagen', src: 'Kennbuchstaben nach TB S. 458',
  gen: erst<P48>({ g: 'T', f: 'IC', a: 'AH', w: 1, o: [[1, 0, 2, 3], [2, 0, 1, 3], [1, 2, 0, 3], [2, 1, 0, 3]] }, () => ({ g: pick(Object.keys(GROESSE48)), f: pick(['IC', 'IR'] as const), a: pick(Object.keys(AUSSEN48)), w: pick([0, 1]), o: ord(4, 4, 4, 4) })),
  text: (p) => `Du zeichnest das Gestell für eine Kühlanlage. Im Plan der Anlage hängt an einer Rohrleitung ein Oval mit den Buchstaben <b>${p.g}${p.f}</b>. Rechts daneben, ausserhalb des Ovals, steht <b>${p.a}</b>. Schlag die Buchstaben im Tabellenbuch nach (Regelungstechnik, «Prozessleittechnik PCE», drei kleine Tabellen). Skizziere das Oval und schreib zu jedem Buchstaben seine Bedeutung. a) Was wird gemessen? b) Was geschieht mit dem Messwert? c) Was bedeutet ${p.a}? d) Umgekehrt: ${WUNSCH48[p.w].t} Was schreibst du ins Oval und daneben?`,
  asks: (p) => [
    W('a) gemessen wird', p.o[0], GROESSE48[p.g], Object.keys(GROESSE48).filter((x) => x !== p.g).map((x) => [GROESSE48[x], `${GROESSE48[x]} hat als ersten Buchstaben ${x}.`])),
    W('b) Messwert', p.o[1], FUNKT48[p.f][0], Object.keys(FUNKT48).filter((x) => x !== p.f).map((x) => FUNKT48[x])),
    W(`c) ${p.a}`, p.o[2], AUSSEN48[p.a], Object.keys(AUSSEN48).filter((x) => x !== p.a).map((x) => [AUSSEN48[x], `Das wäre ${x}. A = Alarm, S = Schalten, H = oberer, L = unterer Grenzwert.`])),
    W('d) Buchstaben', p.o[3], WUNSCH48[p.w].r, WUNSCH48[p.w].f),
  ],
  tipps: () => ['Die Tabelle hat drei Teile: erster Buchstabe, weitere Buchstaben im Oval, Buchstaben ausserhalb.', 'Der gleiche Buchstabe kann je nach Platz etwas anderes heissen. L ist vorne der Füllstand, ausserhalb der untere Grenzwert.', 'Viele Buchstaben kommen aus dem Englischen: Level, Flow, Pressure, Speed, High, Low.'],
  loesung: (p) => [
    'Regel: zuerst die Messgrösse, dann was damit geschieht, ausserhalb des Ovals die Grenzwerte.',
    `a) ${p.g} = <b>${GROESSE48[p.g]}</b>.`,
    `b) I = anzeigen, ${p.f[1]} = ${p.f === 'IC' ? 'selbstständig regeln' : 'aufzeichnen'}: <b>${FUNKT48[p.f][0]}</b>.`,
    `c) ${p.a[0]} = ${p.a[0] === 'A' ? 'Alarm' : 'Schalten'}, ${p.a[1]} = ${p.a[1] === 'H' ? 'oberer' : 'unterer'} Grenzwert: <b>${AUSSEN48[p.a]}</b>.`,
    `d) <b>${WUNSCH48[p.w].r}</b>.`,
  ],
  loesungsbild: (p) => messstelle(p.g, p.f[1], p.a, GROESSE48[p.g], p.f === 'IC' ? 'regeln' : 'aufzeichnen', AUSSEN48[p.a]),
});

export const ABWECHSLUNG: Task[] = sauber([LO44, LO45, LO46, LO47, LO48]);
