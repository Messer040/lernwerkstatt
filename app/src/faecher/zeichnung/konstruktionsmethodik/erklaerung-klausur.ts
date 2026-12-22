// Bild-Erklärung Probeklausur Konstruktionsmethodik (kmk1–kmk10): Feststellbremse für einen Werkstattwagen.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bew, feldVon } from './aufgaben';
import * as B from './bilder';
import { KLAUSUR } from './klausur';
import { DOKU_FALL, DOKU_TEIL, dokuListe } from './erklaerung-bewerten';
import { anteil, antwort, baum, frage, karten, kette, kostenLinien, kreis635, methode, roh, sDia, spalteLinks, spanne, statt, tabelle, tagEnde, zaehlen, ziel, zu } from './erklaerung-bilder';

const PH = B.PHASEN, ABC = 'abc', zz = (x: number) => fmt(x, 2);
/** Text der Teilfrage ohne «a) ». */
const teil = (id: string, p: unknown, n: number) => frage(id, p, n).k.replace(/^[a-e]\) /, '');
const KL = (id: string, p: unknown) => KLAUSUR.find((t) => t.id === id)!.text(p);
const tage = (n: number) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;

const UNT: Record<string, string> = {
  'Notiz vom Gespräch': 'Im Gespräch erfährst du, was der Kunde will. Lösungen gibt es noch keine.',
  'Liste mit Muss': 'Du ordnest Forderungen aus dem Pflichtenheft. Das sind noch keine Ideen.',
  'Kärtchen mit': 'Ideen sammelst du, wenn die Ziele klar sind. Gezeichnet ist noch nichts.',
  'Matrix mit': 'Diese Matrix ist der morphologische Kasten. Damit suchst du Lösungen.',
  'massstäbliche Entwürfe': '«Zwei Varianten» heisst: Die Wahl steht noch aus. Aus Ideen sind Zeichnungen geworden.',
  'S-Diagramm mit': 'Du vergleichst zwei gezeichnete Varianten und wählst die bessere.',
  'Detailzeichnung vom': 'Toleranzen braucht die Werkstatt zum Fertigen. Die Lösung ist also schon gewählt.',
  Stückliste: 'Normteile bestellen kann man erst, wenn die Lösung feststeht.',
};

/** Satz: gut, schlecht, kurz, Signalwort, Probe, Hinweis auf den Punkt im Pflichtenheft. */
const SATZ: Record<string, [string, string, string, string, string]> = {
  'Die Bremse muss den Wagen': ['Wagen steht', 'Wagen rollt weg', 'Wagen mit 300 kg auf 3° halten', '«muss»', 'Der Satz sagt, was die Bremse tut: halten. Das ist eine Funktion.'],
  'Die Herstellkosten': ['bis CHF 18.–', 'über CHF 18.–', 'Herstellkosten höchstens CHF 18.–', '«dürfen nicht übersteigen»', 'Im Satz steht ein Betrag in Franken. Das gehört zu den Kosten.'],
  'Der Prototyp': ['bis Woche 14', 'nach Woche 14', 'Prototyp bereit in Woche 14', '«muss»', 'Im Satz steht eine Kalenderwoche. Das gehört zu den Terminen.'],
  'Die Bremse sollte sich': ['mit einem Fuss', 'umständlich', 'mit einem Fuss lösen', '«sollte möglichst»', 'Der Satz sagt, was man mit der Bremse tun kann: lösen. Das ist eine Funktion.'],
  'Der Bremsbelag': ['hält lange', 'hält kurz', 'Bremsbelag hält etwa 5 Jahre', '«sollte etwa»', 'Der Satz fragt, wie lange der Belag hält. Das ist Qualität.'],
  'Die Teile sollten': ['gut trennbar', 'nicht trennbar', 'Teile nach Werkstoffen trennbar', '«sollten»', 'Trennen braucht man für das Recycling. Das gehört zur Umwelt.'],
};

// Kasten der Bremse und Black-Boxen wie in klausur.ts (dort nicht exportiert)
const FKT = ['Kraft einleiten', 'Kraft übertragen', 'Rad festhalten', 'Bremse lösen'];
const LOES = [['Fusspedal', 'Handhebel', 'Drehknopf'], ['Seilzug', 'Gestänge', 'Öldruck', 'Keil'], ['Gummiklotz', 'Stift im Rad', 'Bremsband'], ['Feder', 'zweites Pedal']];
const BOX = [
  { titel: 'Akkuschrauber', ein: ['Strom', 'Tastendruck'], aus: ['Drehmoment', 'Wärme', 'Lärm'], rand: ['Gewicht', 'Staub'] },
  { titel: 'Werkstattkompressor', ein: ['Strom', 'Luft', 'Startsignal'], aus: ['Druckluft', 'Abwärme', 'Kondensat'], rand: ['Lärmgrenze', 'Raumtemp.'] },
  { titel: 'Bandsäge', ein: ['Strom', 'Stange', 'Längenmass'], aus: ['Abschnitt', 'Späne', 'Lärm'], rand: ['Platz', 'Schutz'] },
];
const EIN_WARUM: Record<string, string> = { Strom: 'treibt den Motor an', Tastendruck: 'sagt: jetzt drehen', Luft: 'wird angesaugt', Startsignal: 'sagt: jetzt verdichten', Stange: 'wird zersägt', Längenmass: 'sagt, wie lang der Abschnitt wird' };
const AUS_WARUM: Record<string, string> = { Drehmoment: 'Das Drehmoment ist der Zweck der Maschine. Vor dem Start gibt es keines.', Wärme: 'Wärme entsteht erst im laufenden Motor. Niemand führt sie zu.', Lärm: 'Lärm gibt es erst, wenn die Maschine läuft.', Druckluft: 'Hinein geht normale Luft. Druckluft wird daraus erst in der Maschine.', Abwärme: 'Beim Verdichten wird die Luft warm. Die Wärme muss hinaus.', Kondensat: 'Beim Abkühlen wird Feuchte zu Wasser. Das lässt man ab.', Abschnitt: 'Hinein geht die ganze Stange. Den Abschnitt gibt es erst nach dem Sägen.', Späne: 'Späne entstehen erst beim Sägen.' };

const KRIT: [string, number][] = [['sichere Bremswirkung', 5], ['leicht zu bedienen', 3], ['wenig Verschleiss', 4], ['geringes Gewicht', 2]];
const FELDNAME = ['technisch und wirtschaftlich gut', 'technisch gut, wirtschaftlich unbefriedigend', 'technisch unbefriedigend, wirtschaftlich gut', 'technisch und wirtschaftlich unbefriedigend'];
const NAECHST = ['Beide Werte reichen. Du darfst mit dieser Variante in die nächste Phase.', 'Zu tief ist nur y, die Wirtschaft. Dort musst du ansetzen.', 'Zu tief ist nur x, die Technik. Dort musst du ansetzen.', 'Beide Werte sind zu tief. Eine einzelne kleine Verbesserung reicht nicht.'];

const rahmen = (bild: Bild, x: number, y: number, w: number, h: number): Bild => dazu(bild, (s) => s.append(el('rect', { x, y, width: w, height: h, fill: 'none', stroke: '#e0b400', 'stroke-width': 5, rx: 8 })));

export const KLAUSUR_SCHRITTE: SchrittMap = {
  kmk1: (p: { u: number[] }) => {
    const t = p.u.map((_, n) => teil('kmk1', p, n)), ph = p.u.map((_, n) => PH.indexOf(antwort('kmk1', p, n)));
    const idee = ph.includes(1) && ph.includes(2), fertig = ph.includes(2) && ph.includes(3);
    return E([
      ['Frage bei jeder Unterlage: Gibt es schon Ziele, schon Ideen, schon eine gewählte Lösung?', () => karten('Im Projektordner', t.map((k, n) => ({ k: `${ABC[n]}) ${k}` })), 1)],
      ['Halte jede Unterlage neben die vier Leitfragen. Keine zwei gehören hier in die gleiche Phase.', () => kette()],
      ...t.map((k, n): [string, Bild] => [`${ABC[n]}) ${zu(UNT, k)} Das ist die Phase <b>${PH[ph[n]]}</b>.`, () => kette({ zettel: `${ABC[n]}) ${k}`, an: ph[n], mark: ph[n] })]),
      idee ? ['Leicht verwechselt: Konzipieren und Entwerfen. Ideen und Stichworte gehören zum Konzipieren. Massstäblich gezeichnet oder mit Punkten verglichen wird im Entwerfen.', statt('Konzipieren', 'Ideen, Stichworte', 'nicht Entwerfen', 'dort massstäblich gezeichnet')]
        : fertig ? ['Leicht verwechselt: Entwerfen und Ausarbeiten. Solange noch Varianten im Spiel sind, bist du im Entwerfen.', statt('Entwerfen', 'mehrere Varianten', 'nicht Ausarbeiten', 'dort nur noch eine Lösung')]
          : ['Leicht verwechselt: Planen und Konzipieren. Beim Planen ordnest du Forderungen, beim Konzipieren Ideen.', statt('Planen', 'Forderungen ordnen', 'nicht Konzipieren', 'dort Ideen suchen und ordnen')],
    ]);
  },
  kmk2: (p: { i: number[] }) => {
    const roht = /Bremse: (.*?) Sind das/.exec(KL('kmk2', p))![1], t = roht.split(/ ?[abc]\) /).filter(Boolean), q = t.map((x) => zu(SATZ, x)), mu = t.map((_, n) => antwort('kmk2', p, n) === 'Mussziel'), pk = antwort('kmk2', p, 3);
    return E([
      ['Lies in jedem Satz zuerst das Verb: muss, darf nicht oder sollte?', () => karten('Aus dem Pflichtenheft', t.map((k, n) => ({ k: `${ABC[n]}) ${k}` })), 1)],
      ...q.map(([gut, schlecht, kurz, wort], n): [string, Bild] => [`${ABC[n]}) Hier steht ${wort}. ${mu[n] ? `«${schlecht[0].toUpperCase() + schlecht.slice(1)}» wäre unbrauchbar.` : 'Etwas weniger gut ginge auch noch.'} Es ist ein <b>${mu[n] ? 'Mussziel' : 'Wunschziel'}</b>.`, () => ziel(mu[n], `${ABC[n]}) ${kurz}`, gut, schlecht)]),
      [`d) Schau nochmals auf Satz a). ${q[0][4]} Punkt: <b>${pk}</b>.`, hebe(() => B.pflichtenheft(), pk)],
      ['Häufiger Fehler: Eine Zahl im Satz macht noch kein Mussziel. Entscheidend ist, ob die Grenze verletzt werden darf.', () => karten('Zahl allein genügt nicht', [{ k: '«muss … 300 kg halten»', t: 'Grenze fest: Mussziel' }, { k: '«sollte etwa fünf Jahre»', t: 'Spielraum: Wunschziel' }])],
    ]);
  },
  kmk3: (p: { a: number; b: number; e: number; r: number; c: number; z: number }) => {
    const s = p.a + p.b, kauf = p.e - p.r, neuK = kauf + p.z, V = p.z - p.r, end = s + p.e + p.c, bild = roh('kmk3', p);
    const plan2: Bild = () => B.zeitplan([
      { name: 'Planen', soll: [1, p.a] }, { name: 'Konzipieren', soll: [p.a + 1, s] }, { name: 'Entwerfen', soll: [s + 1, s + p.e] },
      { name: 'Kaufteile holen', soll: [s + 1, s + neuK] }, { name: 'Ausarbeiten', soll: [s + neuK + 1, s + neuK + p.c] }], 20, { titel: 'neuer Zeitplan mit Verspätung' });
    return E([
      [gegGes(`Entwerfen ${tage(p.e)}, Kaufteile ${tage(kauf)}, Ende Tag ${end}; Kaufteile brauchen ${tage(p.z)} länger`, 'Reserve, Verspätung, neues Ende'), bild],
      ['Zwei Balken laufen gleichzeitig: «Entwerfen» und «Kaufteile holen». Das Ausarbeiten wartet auf den längeren von beiden.', tagEnde(bild, 20, 5, s + p.e, C.L)],
      [`a) Die Kaufteile sind früher da und warten. Diese Lücke ist die Reserve: ${eq(`${p.e} − ${kauf} = ${m(tage(p.r))}`)}`, mitZeilen(spanne(bild, 20, 3, s + kauf, s + p.e, ''), [`Reserve = ${p.e} − ${kauf} = ${tage(p.r)}`], { resultat: true })],
      [`Verlängere jetzt den Balken der Kaufteile um ${tage(p.z)}: ${eq(`${kauf} + ${p.z} = ${neuK} Tage`)}. Er füllt zuerst die Reserve und ragt dann über das Entwerfen hinaus.`, tagEnde(spanne(bild, 20, 3, s + kauf, s + neuK, '', C.V), 20, 5, s + p.e, C.L)],
      [`b) Nur der Teil über die Reserve hinaus verschiebt das Projekt: ${eq(`${p.z} − ${p.r} = ${v(tage(V))}`)}`, mitZeilen(tagEnde(tagEnde(plan2, 20, 5, s + p.e, C.L), 20, 5, s + neuK, C.V), [`Verspätung = ${p.z} − ${p.r} = ${tage(V)}`], { resultat: true })],
      [`c) Das Ende rutscht um gleich viel nach hinten: ${eq(`${end} + ${V} = ${v(`Tag ${end + V}`)}`)}`, mitZeilen(tagEnde(plan2, 20, 5, end + V, C.V), [`Ende = ${end} + ${V} = Tag ${end + V}`], { resultat: true })],
      [`Kontrolle: Zähle den neuen Weg durch. Planen ${p.a}, Konzipieren ${p.b}, Kaufteile ${neuK}, Ausarbeiten ${p.c}: ${eq(`${p.a} + ${p.b} + ${neuK} + ${p.c} = ${end + V}`)}`, mitZeilen(plan2, [`${p.a} + ${p.b} + ${neuK} + ${p.c} = ${end + V}`])],
    ]);
  },
  kmk4: (p: { n: number; dk: number; fa: number; kb: number; N: number }) => {
    const F = { fix: p.fa, stk: p.kb + p.dk, name: 'Fräsen' }, G = { fix: p.fa + p.n * p.dk, stk: p.kb, name: 'Giessen' }, kF = F.fix + p.N * F.stk, kG = G.fix + p.N * G.stk, gi = p.N > p.n, D = Math.abs(kF - kG);
    return E([
      [gegGes(`Fräsen: CHF ${F.fix}.– einmalig und CHF ${F.stk}.– pro Stück. Giessen: CHF ${G.fix}.– einmalig und CHF ${G.stk}.– pro Stück. Geplant: ${p.N} Stück`, 'Grenzstückzahl, Kosten Fräsen, Entscheid'), () => kostenLinien(F, G, p.n, p.N, { linien: 0 })],
      ['Fräsen beginnt tief, steigt aber steil: Jedes Stück ist teuer. Giessen beginnt hoch wegen dem Modell, steigt aber flach. Irgendwo kreuzen sich die Linien.', () => kostenLinien(F, G, p.n, p.N)],
      [`Beim Start ist Giessen teurer um ${eq(`${G.fix} − ${F.fix} = CHF ${p.n * p.dk}`)}. Bei jedem Stück spart es ${eq(`${F.stk} − ${G.stk} = CHF ${p.dk}`)}.`, () => karten('Giessen verglichen mit Fräsen', [{ k: 'einmalig', t: `CHF ${p.n * p.dk} teurer`, farbe: '#fbe3e1' }, { k: 'pro Stück', t: `CHF ${p.dk} günstiger`, farbe: '#e3f1e6' }])],
      [`a) Wie oft muss man CHF ${p.dk} sparen, bis das Modell bezahlt ist? ${eq(`${p.n * p.dk} : ${p.dk} = ${m(`${p.n} Stück`)}`)}. Dort kreuzen sich die Linien.`, () => kostenLinien(F, G, p.n, p.N, { schnitt: true })],
      [`b) Fräsen für ${p.N} Stück: ${eq(`${F.fix} + ${p.N} · ${F.stk} = ${F.fix} + ${p.N * F.stk} = ${v(`CHF ${kF}`)}`)}. Vergiss die Vorrichtung nicht.`, () => kostenLinien(F, G, p.n, p.N, { schnitt: true, plan: true })],
      [`c) ${p.N} liegt ${gi ? 'über' : 'unter'} der Grenze ${p.n}. Rechts davon ist Giessen günstiger, links davon Fräsen. Also: <b>${antwort('kmk4', p, 2)}</b>.`, () => kostenLinien(F, G, p.n, p.N, { schnitt: true, plan: true })],
      [`Kontrolle: Giessen kostet ${eq(`${G.fix} + ${p.N} · ${G.stk} = CHF ${kG}`)}. Das ist CHF ${D} ${gi ? 'weniger' : 'mehr'} als Fräsen.`, () => karten(`Kosten für ${p.N} Stück`, [{ k: `Fräsen CHF ${kF}`, ok: !gi, mark: !gi }, { k: `Giessen CHF ${kG}`, ok: gi, mark: gi }])],
      [`Achtung: ${gi ? 'Nur auf die kleineren einmaligen Kosten zu schauen, führt zum falschen Entscheid' : 'Nur auf die kleineren Kosten pro Stück zu schauen, führt zum falschen Entscheid'}. Es zählt immer die ganze Summe.`, () => kostenLinien(F, G, p.n, p.N, { plan: true })],
    ]);
  },
  kmk5: (p) => {
    const q = frage('kmk5', p, 0), a = q.opts[q.a], rest = q.opts.filter((_, i) => i !== q.a), b = antwort('kmk5', p, 1);
    const [grund, besser] = zu<[string, string]>({
      'Ein Teilnehmer rechnet': ['Er bewertet mitten im Sammeln. Die andern trauen sich dann nicht mehr.', 'Kosten erst nach der Sitzung rechnen'],
      'Der Leiter streicht': ['Durchstreichen ist Kritik. Aus einer verrückten Idee kann noch eine gute werden.', 'Alle Ideen bleiben stehen'],
      'Jeder schreibt': ['So sieht niemand die Ideen der andern. Keine Idee kann eine neue auslösen.', 'Ideen für alle sichtbar notieren'],
    }, a);
    return E([
      ['Erinnere dich an die drei Hauptregeln: keine Kritik, viele Ideen, für alle sichtbar. Prüfe jede Notiz daran.', () => methode(0)],
      ['Diese zwei Notizen passen zu den Regeln.', () => karten('Regeln eingehalten', rest.map((k) => ({ k, ok: true })), 1)],
      [`a) Eine Regel verletzt: <b>«${a}»</b> ${grund}`, () => karten('So wäre es richtig', [{ k: a, ok: false }, { k: besser, ok: true, mark: true }], 1)],
      [`b) Sammeln und Beurteilen sind zwei getrennte Schritte. Beurteilt wird <b>${b}</b>.`, () => karten('Zeitlicher Ablauf', [{ k: 'Sitzung', t: 'etwa 20 min nur sammeln', farbe: '#e3f1e6' }, { k: 'danach', t: 'Ideen beurteilen', mark: true }])],
      ['Die drei Gruppen: sofort ausarbeiten, später aufgreifen, nicht geeignet. «Während der Sitzung, nach jeder Idee» wäre genau die Kritik, die man vermeiden will.', () => karten('Drei Gruppen nach der Sitzung', [{ k: 'sofort ausarbeiten', farbe: '#e3f1e6' }, { k: 'später aufgreifen', farbe: '#fff6d6' }, { k: 'nicht geeignet', farbe: '#fbe3e1' }], 3)],
    ]);
  },
  kmk6: (p: { n: number; m: number }) => {
    const N = p.n * 3 * p.n, r = p.n * 3;
    return E([
      [gegGes(`${p.n} Personen, 3 Ideen pro Runde, ${p.m} min pro Runde`, 'Anzahl Ideen, Dauer'), () => kreis635(p.n, 0, { pfeile: false })],
      [`Zähle zuerst die Runden. Jedes Blatt muss einmal zu jeder Person. Das sind ${p.n} Runden, nicht 6. Die 6 im Namen gilt nur für 6 Personen.`, () => kreis635(p.n, 1, { text: `${p.n} Personen|${p.n} Runden` })],
      [`In einer Runde schreiben alle gleichzeitig: ${eq(`${p.n} · 3 = ${r} Ideen`)}`, () => kreis635(p.n, 1, { pfeile: false, text: `eine Runde|${r} Ideen` })],
      [`a) Nach allen Runden: ${eq(`${r} · ${p.n} = ${v(`${N} Ideen`)}`)}`, mitZeilen(() => kreis635(p.n, p.n, { pfeile: false, text: `${p.n} Runden|Blätter voll` }), [`${p.n} · 3 · ${p.n} = ${N} Ideen`], { resultat: true })],
      [`b) Weil alle gleichzeitig schreiben, zählt die Zeit nur einmal pro Runde: ${eq(`${p.n} · ${p.m} min = ${m(`${p.n * p.m} min`)}`)}`, () => karten('Zeit pro Runde', [...Array(p.n).keys()].map((i) => ({ k: `Runde ${i + 1}`, t: `bis ${(i + 1) * p.m} min`, mark: i === p.n - 1 })), p.n > 4 ? 3 : 2)],
      [`Kontrolle: Ein volles Blatt hat ${p.n} Zeilen zu 3 Ideen, also ${r}. ${p.n} Blätter zu ${r} Ideen sind ${N}. Die erste Runde ist mitgezählt.`, mitZeilen(() => B.blatt635(p.n, 3, p.n), [`${p.n} Blätter · ${r} Ideen = ${N}`])],
    ]);
  },
  kmk7: (p: { a: number; b: number }) => {
    const n = LOES.map((z) => z.length), A1 = LOES[0][p.a], B1 = LOES[1][p.b], kasten: Bild = () => B.morphKasten(FKT, LOES);
    return E([
      [gegGes(`Kasten mit vier Zeilen; «${A1}» und «${B1}» passen nicht zusammen`, 'alle Kombinationen, davon wegfallende, Inhalt der linken Spalte'), hebe(kasten, A1, B1)],
      ['Zähle in jeder Zeile die Teillösungen: 3, 4, 3 und 2. Aus jeder Zeile nimmst du genau eine.', () => zaehlen(FKT, n, 4)],
      [`a) Jede Wahl geht mit jeder anderen zusammen. Darum malnehmen: ${eq(`3 · 4 · 3 · 2 = ${v('72')}`)}`, mitZeilen(() => zaehlen(FKT, n, 4), ['N = 3 · 4 · 3 · 2 = 72'], { resultat: true })],
      [`b) Halte das verbotene Paar fest. In den oberen zwei Zeilen bleibt je eine Möglichkeit. Unten ist noch alles frei.`, () => zaehlen(FKT, n, 4, { fest: [p.a, p.b] })],
      [`Das Paar kommt also mehrmals vor: ${eq(`1 · 1 · 3 · 2 = ${v('6')}`)}. So viele Kombinationen fallen weg.`, () => baum(LOES[2], LOES[3])],
      [`Kontrolle: Oben gibt es 3 · 4 = 12 Paare. Eines davon ist verboten, es bleiben 11. Brauchbar sind ${eq('11 · 6 = 66')}, und ${eq('72 − 6 = 66')}. Das passt.`, mitZeilen(() => zaehlen(FKT, n, 4, { fest: [p.a, p.b] }), ['11 · 6 = 66', '72 − 6 = 66'])],
      ['c) Links steht, was die Bremse tun muss: einleiten, übertragen, festhalten, lösen. Das sind <b>die Teilfunktionen</b>. Die Teillösungen stehen rechts, zum Beispiel der Seilzug.', spalteLinks(kasten, 4)],
    ]);
  },
  kmk8: (p: { k: number; f: number }) => {
    const b = BOX[p.k], x = b.aus[p.f], sig = antwort('kmk8', p, 1), bild = roh('kmk8', p), gut: Bild = () => B.blackBox(b);
    return E([
      ['Frage bei jeder Angabe: Ist sie schon da, bevor die Maschine läuft? Dann ist sie Input. Entsteht sie erst durch die Maschine? Dann ist sie Output.', bild],
      [`Gehe die linke Seite durch. ${b.ein.map((t) => `«${t}» ${EIN_WARUM[t]}`).join(', ')}. Das alles braucht die Maschine von aussen.`, rahmen(bild, 4, 44, 236, 178)],
      [`a) Übrig bleibt links <b>${x}</b>. ${AUS_WARUM[x]} Diese Angabe gehört nach rechts zum Output.`, hebe(bild, x)],
      ['So ist die Black-Box richtig: links nur, was hineingeht, rechts nur, was herauskommt.', hebe(gut, x)],
      [`b) Ein Signal ist eine Information. «${sig}» ${EIN_WARUM[sig]}. Das Signal ist also <b>${sig}</b>. Strom ist keines, denn er liefert die Energie.`, hebe(gut, sig)],
      [`c) Weglassen darfst du zuerst <b>${antwort('kmk8', p, 2)}</b>. Darum ist der Kasten schwarz. Die Ein- und Ausgänge sind gerade das, was man anschaut.`, rahmen(gut, 243, 68, 154, 154)],
    ]);
  },
  kmk9: (p: { n: number[]; sy: number; gy: number }) => {
    const b = bew(KRIT, p.n), id = 5 * b.sg, y = p.sy / (5 * p.gy), f = feldVon(b.x, y), ti = 'Variante A, Fusspedal mit Seilzug: technisch', w = b.z.map((r) => r.g * (r.n ?? 0)), P = [{ x: b.x, y, name: 'A' }];
    return E([
      [gegGes(`Tabelle mit g und n; wirtschaftlich: Gesamtwert ${p.sy}, Summe der Gewichtungen ${p.gy}; Grenze 0,7`, 'Gesamtwert, x, y, Feld, nächster Schritt'), () => tabelle(ti, b.z)],
      [`Rechne in jeder Zeile g · n: ${b.z.map((r, i) => `${r.g} · ${r.n} = ${w[i]}`).join(', ')}.`, () => tabelle(ti, b.z, { bis: 9 })],
      [`a) Technischer Gesamtwert: ${eq(`${w.join(' + ')} = ${v(`${b.sgn} Punkte`)}`)}`, () => tabelle(ti, b.z, { bis: 9, sgn: true })],
      [`Die Ideallösung hätte überall 5 Punkte: ${eq(`5 · (5 + 3 + 4 + 2) = 5 · ${b.sg} = ${l(String(id))}`)}`, () => tabelle(ti, b.z, { bis: 9, sg: true, sgn: true, ideal: true })],
      [`b) Technische Wertigkeit: ${eq(`x = ${b.sgn} : ${id} = ${m(zz(b.x))}`)}`, () => anteil(b.sgn, id, { wert: `x = ${b.sgn} : ${id} = ${zz(b.x)}`, grenze: true })],
      [`c) Für y fehlt nur der Idealwert: ${eq(`5 · ${p.gy} = ${5 * p.gy}`)}. Dann ${eq(`y = ${p.sy} : ${5 * p.gy} = ${m(zz(y))}`)}`, () => anteil(p.sy, 5 * p.gy, { wert: `y = ${p.sy} : ${5 * p.gy} = ${zz(y)}`, grenze: true })],
      [`d) Trage den Punkt ein. x ist ${b.x >= 0.7 ? 'mindestens' : 'kleiner als'} 0,7, y ist ${y >= 0.7 ? 'mindestens' : 'kleiner als'} 0,7. Das ist Feld ${f + 1}: <b>${antwort('kmk9', p, 3)}</b>.`, () => sDia(P, { flaeche: [f], lotX: 0, lotY: 0 })],
      [`e) ${NAECHST[f]} Nächster Schritt: <b>${antwort('kmk9', p, 4)}</b>.`, () => sDia(P, { flaeche: [0], weg: [b.x < 0.7, y < 0.7] })],
      [`Kontrolle: Beide Werte liegen zwischen 0,2 und 1. ${eq(`${zz(b.x)} · ${id} = ${fmt(+zz(b.x).replace(',', '.') * id, 1)}`)}, also rund ${b.sgn}. ${f === 1 || f === 2 ? `Verwechsle die Felder nicht: «${FELDNAME[3 - f]}» wäre es, wenn x und y vertauscht wären.` : 'Beide Werte liegen auf der gleichen Seite der Grenze.'}`, () => sDia(P, { flaeche: [f] })],
    ]);
  },
  kmk10: (p: { i: number[] }) => {
    const t = p.i.map((_, n) => teil('kmk10', p, n)), i = p.i.map((_, n) => B.DOKU.indexOf(antwort('kmk10', p, n)));
    return E([
      ['Überlege bei jeder Unterlage, in welcher Phase sie entstanden ist. Der Ordner folgt der Reihenfolge der Arbeit.', () => karten('Diese Unterlagen einordnen', t.map((k, n) => ({ k: `${ABC[n]}) ${k}` })), 1)],
      ['Teil 3 bis 6 gehören zu den vier Phasen, Teil 7 zum Rückblick.', dokuListe()],
      ...t.map((k, n): [string, Bild] => [`${ABC[n]}) ${zu(DOKU_FALL, k)[0]} Teil: <b>${B.DOKU[i[n]]}</b>.`, () => B.doku(undefined, i[n])]),
      ...t.slice(0, 1).map((k, n): [string, Bild] => { const [, fa, nicht] = zu(DOKU_FALL, k); return [`Warum a) nicht zu «${B.DOKU[fa]}»? ${nicht}`, statt(B.DOKU[i[n]], DOKU_TEIL[i[n]], B.DOKU[fa], DOKU_TEIL[fa])]; }),
    ]);
  },
};
