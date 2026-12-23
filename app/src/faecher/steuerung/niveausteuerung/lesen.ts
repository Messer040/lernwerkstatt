// Karten «Anlage und Betriebsmittel» (nv1–nv4) und «Über zwei Blätter lesen» (nv5–nv8).
import { erst } from '../../../core/erst';
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { mischen, pick, rng, fmt } from '../../../core/zahl';
import { l, v } from '../../../core/text';
import * as B from './bilder';
import { VERWEISE, VOLL, an, laufen, laufzeit, liter, ref, verweis, type Verweis } from './anlage';
import type { Schritt } from '../schaltung/sim';

/** Auswahlfrage. Die erste Antwort ist richtig, die Seite mischt selbst. */
export const wahl = (k: string, richtig: string, ...falsch: [string, string][]): ChoiceAsk => ({ kind: 'choice', k, opts: [richtig, ...falsch.map((f) => f[0])], a: 0, why: [undefined, ...falsch.map((f) => f[1])] });
export const ganz = (k: string, x: number, unit = ''): NumAsk => ({ k, unit, v: x, exakt: true, d: 0 });
export const TANK = 'Eine Schleifmaschine lässt Kühlschmierstoff (KSS) in den Schmutztank laufen. Die Pumpe hebt ihn in die Filteranlage. Sie startet bei –BL2 (oben) und läuft, bis der Pegel unter –BL1 (unten) fällt.';

// ---------- nv1 ----------

export interface P1 { pegel: number; steigt: boolean }
export const lage = (p: P1) => {
  const b1 = p.pegel > 0.25, b2 = p.pegel > 0.75;
  return { b1, b2, pumpe: b2 || (b1 && !p.steigt) };
};
const SCHALTER = ['keiner', 'nur –BL1', 'nur –BL2', 'beide'];

// ---------- nv2 ----------

export const GERAETE: Record<string, { zweck: string; ist: string }> = {
  '–QB1': { zweck: 'trennt die ganze Anlage vom Netz, zum Beispiel vor einer Reparatur', ist: '–QB1 ist der Hauptschalter' },
  '–FC1': { zweck: 'schaltet ab, wenn der Pumpenmotor überlastet ist', ist: '–FC1 ist der Motorschutzschalter' },
  '–QA1': { zweck: 'schaltet die Pumpe im Betrieb viele Male am Tag ein und aus', ist: '–QA1 ist das Schütz' },
  '–FC2': { zweck: 'schützt die Zuleitung des Netzteils vor zu grossem Strom', ist: '–FC2 ist der Leitungsschutzschalter vor dem Netzteil' },
  '–TB1': { zweck: 'macht aus 230 V AC die 24 V DC für die Steuerung', ist: '–TB1 ist das Netzteil' },
};

// ---------- nv3 ----------

export const KENN: { ort: string; b: string; nr: string; name: string; wo: string; lehr: string; lb: string; falsch: [string, string][] }[] = [
  { ort: '+B1', b: 'SF', nr: '2', name: 'Taster', wo: 'Bediengerät', lehr: '–2S2', lb: 'S', falsch: [['Schütz', 'Ein Schütz hat –QA.'], ['Relais', 'Ein Relais hat –KF.'], ['Leuchte', 'Eine Meldeleuchte hat –PF.']] },
  { ort: '+T1', b: 'BL', nr: '1', name: 'Füllstandsschalter', wo: 'Tank', lehr: '–3B1', lb: 'B', falsch: [['Motorschutzschalter', 'Schutzgeräte beginnen mit F.'], ['Zeitrelais', 'Ein Zeitrelais hat –KF.'], ['Kabelklemme', 'Klemmen beginnen mit X.']] },
  { ort: '+B1', b: 'PF', nr: '1', name: 'Meldeleuchte', wo: 'Bediengerät', lehr: '–2P1', lb: 'P', falsch: [['Pumpe', 'Eine Pumpe hat –GP.'], ['Taster', 'Ein Taster hat –SF.'], ['Netzteil', 'Das Netzteil hat hier –TB.']] },
  { ort: '+A1', b: 'KF', nr: '2', name: 'Relais', wo: 'Schaltschrank', lehr: '–2K2', lb: 'K', falsch: [['Klemme', 'Klemmen beginnen mit X.'], ['Taster', 'Ein Taster hat –SF.'], ['Leitungsschutzschalter', 'Schutzgeräte beginnen mit F.']] },
];
const ORT_NAME: Record<string, string> = { '+B1': 'Bediengerät', '+T1': 'Tank', '+A1': 'Schaltschrank' };

// ---------- nv4 ----------

export const EREIGNIS: { was: string; schritte: Schritt[]; stoerung: boolean; selbst: boolean; grund: string; nachher: Schritt[] }[] = [
  { was: 'Der Motorschutzschalter –FC1 löst aus.', schritte: [{ los: ['–FC1'] }], stoerung: true, selbst: false, grund: 'Der Schliesser 13–14 öffnet, –KF1 fällt ab. Der Öffner 21–22 schliesst, –PF2 leuchtet.', nachher: [{ druecke: ['–FC1'] }] },
  { was: 'Jemand drückt kurz –SF1 (AUS).', schritte: [{ tippe: ['–SF1'] }], stoerung: false, selbst: false, grund: '–SF1 unterbricht den Weg zur Spule –KF1. Die Selbsthaltung ist gelöscht.', nachher: [] },
  { was: 'Der Tank ist leer, –BL1 öffnet.', schritte: [{ los: ['–BL2'] }, { los: ['–BL1'] }], stoerung: false, selbst: true, grund: 'Nur –KF2 fällt ab. –KF1 bleibt angezogen, die Steuerung ist weiter bereit.', nachher: [{ druecke: ['–BL1'] }, { druecke: ['–BL2'] }] },
];

// ---------- nv7 ----------

export interface P7 { start: number; t1: number; t2: number; t3: number; t4: number; ende: number; frage: number }
/** Pegelverlauf: beginnt tief, erreicht –BL2 bei t1, –BL1 bei t2, –BL2 bei t3, –BL1 bei t4. */
export const verlauf = (p: P7): [number, number][] => [[0, p.start], [p.t1, 0.75], [p.t2, 0.25], [p.t3, 0.75], [p.t4, 0.25], [p.ende, 0.25 + 0.5 * Math.min(1, (p.ende - p.t4) / (p.t3 - p.t2))]];

/** Kontaktspiegel-Einträge von –KF1 und –KF2. */
export const SP: Verweis[] = [verweis('–KF1', '13–14'), verweis('–KF1', '23–24'), verweis('–KF2', '13–14'), verweis('–KF2', '23–24')];
/** Bild-Stelle zu einem Verweis: –KF2 23–24 → KF2b */
export const kontaktId = (x: Verweis) => ({ '–KF1 13–14': 'KF1a', '–KF1 23–24': 'KF1b', '–KF2 13–14': 'KF2a', '–KF2 23–24': 'KF2b', '–QA1 13–14': 'QA1a', '–FC1 13–14': 'FC1a', '–FC1 21–22': 'FC1b' } as Record<string, string>)[`${x.geraet} ${x.nr}`]!;

export const LESEN: Task[] = [
  task<P1>({
    id: 'nv1', karte: 'anlage', stufe: 1, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 98', title: 'Läuft die Pumpe?',
    gen: erst<P1>({ pegel: 0.5, steigt: false }, () => ({ pegel: pick([0.12, 0.45, 0.5, 0.55, 0.9]), steigt: Math.random() < 0.5 })),
    draw: (p) => B.anlage({ pegel: p.pegel }),
    text: (p) => `${TANK} Ein Schwimmerschalter ist betätigt, wenn der Pegel darüber liegt.<br><b>Jetzt: ${p.pegel < 0.25 ? 'Der Tank ist fast leer.' : p.pegel > 0.75 ? 'Der Tank ist fast voll.' : p.steigt ? 'Der Pegel ist zuletzt von unten her gestiegen.' : 'Der Pegel ist zuletzt von oben her gesunken.'}</b> Die Steuerung ist eingeschaltet.`,
    asks: (p) => {
      const z = lage(p), i = (z.b1 ? 1 : 0) + (z.b2 ? 2 : 0);
      return [
        wahl('a) Betätigt ist', SCHALTER[i], ...SCHALTER.filter((_, j) => j !== i).map((t): [string, string] => [t, 'Vergleiche die Höhe des Pegels mit den beiden gestrichelten Linien.'])),
        wahl('b) Die Pumpe', z.pumpe ? 'läuft' : 'steht', [z.pumpe ? 'steht' : 'läuft', z.b1 && !z.b2 ? 'Zwischen den Schwimmern zählt, was vorher war: Von oben her läuft sie weiter, von unten her wartet sie.' : z.pumpe ? 'Über –BL2 läuft die Pumpe immer.' : 'Unter –BL1 steht die Pumpe immer. Sie darf nicht trocken laufen.']),
        wahl('c) Als Nächstes schaltet sie um bei', z.pumpe ? '–BL1' : '–BL2', [z.pumpe ? '–BL2' : '–BL1', z.pumpe ? 'Der Pegel sinkt jetzt. Erst –BL1 schaltet die Pumpe aus.' : 'Der Pegel steigt jetzt. Erst –BL2 schaltet die Pumpe ein.']),
      ];
    },
    tipps: () => ['Zwischen den beiden Schwimmern gibt es zwei mögliche Zustände.', 'Die Steuerung merkt sich, ob sie gerade pumpt.', 'Von oben her: läuft weiter bis –BL1. Von unten her: wartet bis –BL2.'],
    loesung: (p) => { const z = lage(p); return [`Betätigt: ${SCHALTER[(z.b1 ? 1 : 0) + (z.b2 ? 2 : 0)]}. Betätigt heisst: Der Pegel liegt darüber.`, p.pegel > 0.75 ? 'Über –BL2: Die Pumpe läuft.' : p.pegel < 0.25 ? 'Unter –BL1: Die Pumpe steht.' : p.steigt ? 'Dazwischen und gestiegen: Die Pumpe steht noch und wartet auf –BL2.' : 'Dazwischen und gesunken: Die Pumpe läuft noch, bis –BL1 öffnet.', `Nächster Schaltpunkt: ${z.pumpe ? '–BL1 (AUS)' : '–BL2 (EIN)'}.`]; },
    loesungsbild: (p) => B.anlage({ pegel: p.pegel, pumpe: lage(p).pumpe, zeigePumpe: true }),
  }),
  task<{ q: string[]; o: string[][] }>({
    id: 'nv2', karte: 'anlage', stufe: 1, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 108', title: 'Wer macht was im Hauptstromkreis?',
    gen: erst({ q: ['–QA1', '–FC1', '–TB1'], o: [['–FC1', '–QB1', '–TB1'], ['–FC2', '–QA1', '–QB1'], ['–FC2', '–QA1', '–QB1']] }, () => { const q = mischen(Object.keys(GERAETE)).slice(0, 3); return { q, o: q.map((x) => mischen(Object.keys(GERAETE).filter((y) => y !== x)).slice(0, 3)) }; }),
    draw: () => B.blatt1(),
    text: () => 'Du bekommst Blatt 1 der Hebestation: den Hauptstromkreis mit 3 × 400 V. Ordne den Aufgaben das richtige Betriebsmittel zu.<br><b>Warnung:</b> 400 V sind lebensgefährlich. Den Schrank öffnet und verdrahtet nur eine Elektrofachperson.',
    asks: (p) => p.q.map((g, i) => wahl(`${'abc'[i]}) Es ${GERAETE[g].zweck}`, g, ...p.o[i].map((x): [string, string] => [x, `${GERAETE[x].ist}. Aufgabe: ${GERAETE[x].zweck}.`]))),
    tipps: () => ['F = Schutz, Q = Schalten, T = Umwandeln, M = Motor.', 'Folge dem Strom von oben (L1, L2, L3) bis zum Motor.', 'Q mit B trennt vom Netz, Q mit A schaltet im Betrieb. F schützt.'],
    loesung: (p) => p.q.map((g) => `${GERAETE[g].ist}: ${GERAETE[g].zweck}.`),
    loesungsbild: (p) => B.blatt1({ marke: p.q }),
  }),
  task<{ i: number }>({
    id: 'nv3', karte: 'anlage', stufe: 1, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 106–110', title: 'Ein Kennzeichen zerlegen',
    gen: erst({ i: 0 }, () => ({ i: rng(0, KENN.length - 1, 1) })),
    draw: (p) => { const q = KENN[p.i]; return B.kennzeichen({ ort: q.ort, b: q.b, nr: q.nr, text: [q.wo, q.name, 'Nummer'] }); },
    text: (p) => `In der Stückliste steht <b>${KENN[p.i].ort}–${KENN[p.i].b}${KENN[p.i].nr}</b>. Im Lehrgang (ältere Schreibweise) heisst so ein Teil <b>${KENN[p.i].lehr}</b>. Dort steht vor dem Buchstaben die Nummer des Schemablatts. Was sagen die Zeichen?`,
    asks: (p) => {
      const q = KENN[p.i], blatt = q.lehr[1];
      return [
        wahl(`a) ${q.ort} bedeutet`, `Einbauort: ${q.wo}`, ...Object.entries(ORT_NAME).filter(([o]) => o !== q.ort).map(([o, n]): [string, string] => [`Einbauort: ${n}`, `Das wäre ${o}.`]), ['Anschluss an den Pluspol', 'Das Plus vor einem Kennzeichen heisst «wo», nicht «24 V».']),
        wahl(`b) –${q.b} ist ein(e)`, q.name, ...q.falsch),
        wahl(`c) Die ${blatt} vor dem ${q.lb} in ${q.lehr} heisst`, `gezeichnet auf Blatt ${blatt}`, [`${blatt}. Teil dieser Art`, 'Die Zählnummer steht nach dem Buchstaben, nicht davor.'], [`${blatt} Stück bestellen`, 'Die Menge steht in der Stückliste, nicht im Kennzeichen.'], [`${blatt} Kontakte im Gerät`, 'Die Kontakte zeigen die Anschlusszahlen, zum Beispiel 13–14.']),
      ];
    },
    tipps: () => ['+ fragt «wo?», – fragt «was?».', 'S = von Hand betätigt, B = misst oder meldet, K = verarbeitet, P = zeigt an, Q = schaltet, F = schützt.', 'Der Lehrgang zählt pro Blatt: Blattnummer, Buchstabe, Zählnummer.'],
    loesung: (p) => { const q = KENN[p.i]; return [`+ steht für den Einbauort: ${q.ort} = ${q.wo}.`, `– steht für das Produkt: –${q.b} = ${q.name}, ${q.nr} = Zählnummer.`, `Lehrgang ${q.lehr}: Blatt ${q.lehr[1]}, Buchstabe ${q.lb}, Zählnummer ${q.lehr.slice(-1)}.`, ...(q.b === 'BL' ? ['L kommt von «Level» (Füllstand). Das Tabellenbuch zeigt nur eine Auswahl der Kennbuchstaben, dort fehlt BL.'] : [])]; },
    loesungsbild: (p) => { const q = KENN[p.i]; return B.kennzeichen({ ort: q.ort, b: q.b, nr: q.nr, fertig: true, text: [q.wo, q.name, 'Nummer'] }); },
  }),
  task<{ i: number }>({
    id: 'nv4', karte: 'anlage', stufe: 2, familie: 'waswaere', src: 'nach Automatiker-Lehrgang S. 113', title: 'Was passiert, wenn …?',
    gen: erst({ i: 0 }, () => ({ i: rng(0, 2, 1) })),
    draw: () => B.beide({ a: laufen(VOLL) }),
    text: (p) => `Die Pumpe läuft, der Tank ist voll. Orange Leitungen liegen an 24 V. Schwimmer = Kreis auf der Wasserlinie.<br><b>${EREIGNIS[p.i].was}</b>`,
    asks: (p) => {
      const e = EREIGNIS[p.i], a = laufen([...VOLL, ...e.schritte]);
      return [
        wahl('a) Die Pumpe', an(a, '–QA1') ? 'läuft weiter' : 'bleibt stehen', [an(a, '–QA1') ? 'bleibt stehen' : 'läuft weiter', 'Prüfe, ob –KF2 noch Strom bekommt. Ohne –KF2 fällt –QA1 ab.']),
        wahl('b) Die Leuchte «Störung»', an(a, '–PF2') ? 'leuchtet' : 'bleibt dunkel', [an(a, '–PF2') ? 'bleibt dunkel' : 'leuchtet', an(a, '–PF2') ? 'Der Öffner –FC1 21–22 schliesst beim Auslösen.' : '–PF2 hängt nur am Öffner von –FC1. Der ist hier offen.']),
        wahl('c) Später ist alles wieder normal und der Tank voll. Die Pumpe startet', e.selbst ? 'von selbst' : 'erst nach EIN', [e.selbst ? 'erst nach EIN' : 'von selbst', e.selbst ? '–KF1 ist nie abgefallen. Die Steuerung ist noch eingeschaltet.' : 'Die Selbsthaltung von –KF1 ist gelöscht. Sie kommt nicht von allein zurück.']),
      ];
    },
    tipps: () => ['Suche das Teil auf beiden Blättern. –FC1 hat zwei Hilfskontakte.', 'Frage zuerst: Hält –KF1 noch? Dann: Hält –KF2 noch?', 'Fällt –KF1 ab, ist die Selbsthaltung gelöscht.'],
    loesung: (p) => [EREIGNIS[p.i].grund, 'Ohne –KF2 bekommt –QA1 keinen Strom: Die Pumpe steht.', EREIGNIS[p.i].selbst ? 'Steigt der Pegel wieder bis –BL2, zieht –KF2 an. Niemand muss etwas drücken.' : 'Neustart nur mit –SF2. Das ist gewollt: Die Pumpe darf nicht unerwartet anlaufen.'],
    loesungsbild: (p) => B.beide({ a: laufen([...VOLL, ...EREIGNIS[p.i].schritte]) }),
  }),

  // ---------- Karte «Über zwei Blätter lesen» ----------
  task<{ i: number; o: number[] }>({
    id: 'nv5', karte: 'blaetter', stufe: 1, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 109–110', title: 'Der Kontakt auf dem anderen Blatt',
    gen: erst({ i: VERWEISE.findIndex((x) => x.geraet === '–KF2' && x.nr === '23–24'), o: [0, 1, 2] }, () => { const [i, ...o] = mischen(VERWEISE.map((_, j) => j)); return { i, o: o.slice(0, 3) }; }),
    draw: () => B.beide(),
    text: (p) => `Gesucht ist der Kontakt <b>${VERWEISE[p.i].nr} von ${VERWEISE[p.i].geraet}</b>. ${VERWEISE[p.i].geraet === '–FC1' ? 'Das Gerät sitzt auf Blatt 1, seine Hilfskontakte liegen im Steuerstromkreis.' : 'Unter jeder Spule steht der Kontaktspiegel: Anschlusszahlen und Fundort.'} Ein Querverweis hat die Form <b>/Blatt.Spalte</b>.`,
    asks: (p) => { const x = VERWEISE[p.i]; return [ganz('a) Blatt', x.blatt), ganz('b) Spalte', x.spalte), wahl('c) Aufgabe dieses Kontakts', x.zweck, ...p.o.map((j): [string, string] => [VERWEISE[j].zweck, `Dafür ist ${VERWEISE[j].geraet} ${VERWEISE[j].nr} da, in ${ref(VERWEISE[j])}.`]))]; },
    tipps: () => ['Suche zuerst die Spule mit dem gleichen Namen.', 'Zahl vor dem Punkt = Blatt, Zahl danach = Spalte (oben am Rand).', 'Gehe an diesen Ort und folge der Leitung nach unten: Was hängt daran?'],
    loesung: (p) => { const x = VERWEISE[p.i]; return [`${x.geraet} ${x.nr} steht in ${ref(x)}: Blatt ${x.blatt}, Spalte ${x.spalte}.`, `Seine Aufgabe: ${x.zweck}.`, 'Am Kontakt selbst steht der Rückweg: der Ort der Spule oder des Geräts.']; },
    loesungsbild: (p) => B.beide({ marke: [kontaktId(VERWEISE[p.i]), `S:${VERWEISE[p.i].geraet}`] }),
  }),
  task<{ i: number; falsch: string }>({
    id: 'nv6', karte: 'blaetter', stufe: 2, familie: 'fehler', src: 'nach Automatiker-Lehrgang S. 109–110', title: 'Falscher Eintrag im Kontaktspiegel',
    gen: erst({ i: 1, falsch: '/2.4' }, () => { const i = rng(0, 3, 1); return { i, falsch: pick(['/2.1', '/2.2', '/2.3', '/2.4', '/3.1', '/3.2'].filter((x) => x !== ref(SP[i]))) }; }),
    draw: (p) => B.beide({ spiegel: { [`${SP[p.i].geraet} ${SP[p.i].nr}`]: p.falsch } }),
    text: () => 'Beim Ändern des Schemas ist ein Fehler passiert: In den Kontaktspiegeln von –KF1 und –KF2 (blau unter den Spulen auf Blatt 2) stimmt <b>ein Fundort</b> nicht. Finde ihn.',
    asks: (p) => { const x = SP[p.i]; return [wahl('a) Falsch ist der Eintrag', `${x.geraet} ${x.nr}`, ...SP.filter((y) => y !== x).map((y): [string, string] => [`${y.geraet} ${y.nr}`, `Dieser Kontakt steht wirklich in ${ref(y)}.`])), ganz('b) Richtig: Blatt', x.blatt), ganz('c) Richtig: Spalte', x.spalte)]; },
    tipps: () => ['Prüfe jeden Eintrag einzeln: Steht dort wirklich dieser Kontakt?', 'Name und Zahlen müssen beide stimmen.', 'Suche den Kontakt, den kein Eintrag trifft, und lies seine Spalte oben ab.'],
    loesung: (p) => { const x = SP[p.i]; return [`Im Kontaktspiegel steht ${x.geraet} ${x.nr} bei ${p.falsch}. Dort ist dieser Kontakt nicht.`, `Er steht auf Blatt ${x.blatt} in Spalte ${x.spalte}. Richtig ist ${ref(x)}.`]; },
    loesungsbild: (p) => B.beide({ marke: [kontaktId(SP[p.i]), `S:${SP[p.i].geraet}`] }),
  }),
  task<P7>({
    id: 'nv7', karte: 'blaetter', stufe: 2, familie: 'bild', title: 'Pegel über der Zeit',
    gen: erst<P7>({ start: 0.1, t1: 6, t2: 10, t3: 16, t4: 20, ende: 24, frage: 13 }, () => { const auf = rng(4, 8, 2), ab = rng(2, 4, 2), t1 = rng(4, 8, 2); return { start: pick([0.05, 0.1, 0.15]), t1, t2: t1 + ab, t3: t1 + ab + auf, t4: t1 + 2 * ab + auf, ende: t1 + 2 * ab + auf + 2, frage: pick([t1 + ab / 2, t1 + ab + auf / 2]) }; }),
    draw: (p) => B.pegelbild({ punkte: verlauf(p), ende: p.ende, marken: [{ t: p.frage, n: '' }] }),
    text: (p) => `Das Diagramm zeigt den Pegel im Schmutztank. Bei t = 0 steht die Pumpe. Sie startet bei –BL2 und stoppt bei –BL1. Gelber Punkt: t = ${fmt(p.frage)} min.`,
    asks: (p) => [
      ganz('a) Erster Start der Pumpe', p.t1, 'min'), ganz('b) Laufzeit pro Durchgang', p.t2 - p.t1, 'min'),
      wahl('c) Beim gelben Punkt ist –KF2', p.frage < p.t2 ? 'angezogen' : 'abgefallen', [p.frage < p.t2 ? 'abgefallen' : 'angezogen', p.frage < p.t2 ? 'Der Pegel sinkt: Die Pumpe läuft, also hält –KF2.' : 'Der Pegel steigt: Die Pumpe steht, also ist –KF2 abgefallen.']),
    ],
    fehler: (p) => (p.t3 - p.t2 !== p.t2 - p.t1 ? [{ ask: 1, v: p.t3 - p.t2, msg: 'Das ist die Pause: Der Pegel steigt, die Pumpe steht.' }] : []),
    tipps: () => ['Steigt der Pegel, steht die Pumpe. Sinkt er, läuft sie.', 'Start = Schnittpunkt der Kurve mit der Linie –BL2.', 'Laufzeit = Zeit von –BL2 hinunter bis –BL1.'],
    loesung: (p) => ['t_P = t_aus − t_ein', `Die Kurve erreicht –BL2 bei t_ein = ${p.t1} min.`, `Sie erreicht –BL1 bei t_aus = ${p.t2} min.`, `t_P = ${p.t2} min − ${p.t1} min = <b>${p.t2 - p.t1} min</b>`, `Bei ${fmt(p.frage)} min ${p.frage < p.t2 ? 'sinkt der Pegel: –KF2 ist angezogen.' : 'steigt der Pegel: –KF2 ist abgefallen.'}`],
    loesungsbild: (p) => B.pegelbild({ punkte: verlauf(p), ende: p.ende, marken: [{ t: p.frage, n: '' }], ein: [[p.t1, p.t2], [p.t3, p.t4]] }),
  }),
  task<{ L: number; b: number; h: number; Qp: number; Qz: number }>({
    id: 'nv8', karte: 'blaetter', stufe: 3, familie: 'rechnen', title: 'Wie lange pumpt sie?',
    gen: erst({ L: 800, b: 500, h: 300, Qp: 40, Qz: 10 }, () => { const Qz = rng(5, 15, 5); return { L: rng(600, 1200, 100), b: rng(400, 800, 100), h: rng(200, 500, 50), Qp: Qz + pick([20, 25, 30, 40]), Qz }; }),
    draw: (p) => B.anlage({ pegel: 0.75, masse: { b: String(p.L), h: String(p.h) } }),
    text: (p) => `Der Schmutztank ist innen ${l(`${p.L} mm`)} lang und ${l(`${p.b} mm`)} breit. Die Schaltpunkte –BL2 und –BL1 liegen ${l(`h = ${p.h} mm`)} auseinander. Die Pumpe fördert ${v(`Q_P = ${p.Qp} l/min`)}. Während sie pumpt, laufen weiter ${v(`Q_Z = ${p.Qz} l/min`)} aus der Schleifmaschine zu.`,
    asks: (p) => { const V = liter(p.L, p.b, p.h); return [{ k: 'a) Volumen zwischen den Schaltpunkten V', unit: 'l', v: V }, { k: 'b) Laufzeit der Pumpe t', unit: 'min', v: laufzeit(V, p.Qp, p.Qz) }]; },
    fehler: (p) => { const V = liter(p.L, p.b, p.h); return [{ ask: 1, v: V / p.Qp, msg: 'Der Zulauf fehlt. Er füllt nach, während die Pumpe leert.' }, { ask: 1, v: V / (p.Qp + p.Qz), msg: 'Der Zulauf arbeitet gegen die Pumpe. Darum abziehen, nicht dazuzählen.' }, { ask: 0, v: V * 1000, msg: 'Umrechnung prüfen: 1 l = 1 dm³ = 1 000 000 mm³.' }]; },
    tipps: () => ['Rechne die Längen in dm um. 1 dm³ = 1 l.', 'Der Pegel sinkt nur um das, was die Pumpe mehr fördert als zuläuft.', 'V = l · b · h, dann t = V : (Q_P − Q_Z).'],
    loesung: (p) => { const V = liter(p.L, p.b, p.h); return ['V = l · b · h', `V = ${fmt(p.L / 100)} dm · ${fmt(p.b / 100)} dm · ${fmt(p.h / 100)} dm = <b>${fmt(V)} dm³ = ${fmt(V)} l</b>`, 't = V : (Q_P − Q_Z)', `t = ${fmt(V)} l : (${p.Qp} − ${p.Qz}) l/min = <b>${fmt(laufzeit(V, p.Qp, p.Qz))} min</b>`]; },
  }),
];
