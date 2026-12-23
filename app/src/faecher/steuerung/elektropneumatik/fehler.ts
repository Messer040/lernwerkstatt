// Karte «Fehler im Plan finden», ep39–ep44. Anleitung: docs/SCHALTPLAN.md.
// Quellen: FK S. 589–590 (Selbsthaltung, Impulsventil), S. 502–503 (Sicherung, Kurzschluss), S. 619 (Drahtbruch), TB S. 432 (Kennzeichnung), S. 446–447 (Schaltzeichen).
// Fremde Pläne: alle Leitungen in `fest`, `soll` leer. Was der falsche Plan macht, ist mit der Simulation nachgeprüft.
import { blatt, C, el, line, txt } from '../../../core/draw/svg';
import { pick } from '../../../core/zahl';
import { task, type Leitung, type SchaltplanAsk, type Task, type TippStelle } from '../../../core/types';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import { planBild, schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import { zeichneTeil, type Bildzustand, type Teil, type TKontakt } from '../schaltung/teile';

const ROT = '#c8281e';
type S = SVGSVGElement;
const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;

// ---------- Bausteine ----------

const taster = (n: string, x: number, y: number, art: 's' | 'o'): TKontakt => ({ t: 'kontakt', n, x, y, art });
const relaisKontakt = (n: string, id: string, x: number, y: number, nr: [string, string], art: 's' | 'o' = 's'): TKontakt => ({ t: 'kontakt', n, id, x, y, art, bet: 'relais', nr });
const spule = (x: number, y: number, n = '–KF1'): Teil => ({ t: 'last', n, x, y, art: 'relais' });
const magnet = (n: string, x: number, y: number): Teil => ({ t: 'last', n, x, y, art: 'magnet' });
/** Fremder Plan: nur zum Lesen, alles verbunden. */
const fremd = (hoehe: number, teile: Teil[], fest: string[]): PlanDef => ({ hoehe, teile, fest, soll: [], faelle: [] });

/** Plan mit einzelnen farbigen Leitungen (Nummern in `fest`) und eigenem Zustand der Bauteile. */
function plan(d: PlanDef, o: { titel?: string; farbe?: (l: Leitung) => string | undefined; z?: Bildzustand } = {}): S {
  const a = schaltplan(d), s = blatt(d.hoehe, o.titel ?? 'Stromlaufplan'), alle = [...(a.fest ?? []), ...a.soll];
  zeichneLeitungen(s, a, alle, 0, (i) => o.farbe?.(alle[i]) ?? C.INK, 2.4);
  d.teile.forEach((t) => zeichneTeil(s, t, o.z));
  return s;
}
/** Unterbruch in einer senkrechten Leitung: Lücke und rotes Kreuz. */
function bruch(s: S, x: number, y: number, text?: string): S {
  line(s, x, y - 9, x, y + 9, { stroke: '#fff', 'stroke-width': 6 });
  for (const d of [-1, 1]) line(s, x - 8, y - 8 * d, x + 8, y + 8 * d, { stroke: ROT, 'stroke-width': 3 });
  if (text) txt(s, x + 14, y + 6, text, { fill: ROT, 'font-size': 18, 'font-weight': 600 });
  return s;
}

// ---------- Selbsthaltung mit AUS-Taster (ep39, ep41) ----------

/** Repariert: –SF1 mit parallelem Haltekontakt, –SF2 (Öffner) in Reihe zu beiden. wahl: –SF2 ist ein leerer Platz. */
const haltAus = (k: string, wahl = false): PlanDef => ({
  k, hoehe: 400,
  teile: [
    { t: 'netz', x: 90, x2: 560, yo: 60, yu: 370, pfade: [170, 300, 430] },
    taster('–SF1', 170, 85, 's'), taster('–SF2', 170, 185, 'o'), spule(170, 285),
    relaisKontakt('–KF1', 'KF1a', 300, 85, ['13', '14']), relaisKontakt('–KF1', 'KF1b', 430, 85, ['23', '24']), magnet('–MB1', 430, 285),
  ],
  fest: ['–SF1.o > +', '–KF1.u > -', '–MB1.u > -', ...(wahl ? ['KF1b.o > +', 'KF1b.u > –MB1.o'] : ['–SF2.u > –KF1.o'])],
  plaetze: wahl ? [{
    teil: '–SF2', name: 'Kontakt im Taster AUS –SF2',
    optionen: [
      { id: 's', label: 'Schliesser', aendert: { art: 's' }, msg: 'Ein Schliesser in Reihe ist in Ruhe offen. Dann zieht das Relais nie an.' },
      { id: 'o', label: 'Öffner', aendert: { art: 'o' }, msg: 'Der Öffner lässt den Strom in Ruhe durch.' },
    ],
    richtig: 'o', warum: 'Öffner: In Ruhe fliesst Strom. Drücken oder ein Drahtbruch unterbricht ihn.',
  }] : undefined,
  soll: [
    ['–SF1.u > –SF2.o', 'AUS liegt in Reihe nach EIN. So kann AUS immer unterbrechen.'],
    ...(wahl ? [['–SF2.u > –KF1.o', 'Nach dem Öffner folgt die Spule –KF1.'] as [string, string]] : []),
    ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
    ['KF1a.u > –SF1.u', 'Der Haltekontakt liegt parallel zu –SF1. Er überbrückt den Taster nach dem Loslassen.'],
    ...(wahl ? [] : [['KF1b.o > +', 'Der zweite Schliesser braucht auch 24 V.'], ['KF1b.u > –MB1.o', 'Zieht –KF1 an, bekommt –MB1 Strom.']] as [string, string][]),
  ],
  faelle: [
    { schritte: [{ druecke: ['–SF1'], dann: { '–KF1': 1, '–MB1': 1 } }, { los: ['–SF1'], dann: { '–KF1': 1, '–MB1': 1 } }, { tippe: ['–SF2'], dann: { '–KF1': 0, '–MB1': 0 } }] },
    { name: 'Beide Taster', schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–KF1': 0, '–MB1': 0 } }] },
    { name: 'AUS, während EIN klemmt', schritte: [{ druecke: ['–SF1'], dann: { '–MB1': 1 } }, { druecke: ['–SF2'], dann: { '–MB1': 0 } }] },
  ],
});

/** ep39: Haltekontakt in Reihe zu –SF1 oder parallel zu –SF2 (statt zu –SF1). */
export const haltFalsch = (art: 'reihe' | 'aus'): PlanDef => art === 'reihe'
  ? fremd(510, [
    { t: 'netz', x: 90, x2: 430, yo: 60, yu: 470, pfade: [170, 300] },
    taster('–SF1', 170, 85, 's'), relaisKontakt('–KF1', 'KF1a', 170, 185, ['13', '14']), taster('–SF2', 170, 285, 'o'), spule(170, 385),
    relaisKontakt('–KF1', 'KF1b', 300, 85, ['23', '24']), magnet('–MB1', 300, 385),
  ], ['–SF1.o > +', '–SF1.u > KF1a.o', 'KF1a.u > –SF2.o', '–SF2.u > –KF1.o', '–KF1.u > -', 'KF1b.o > +', 'KF1b.u > –MB1.o', '–MB1.u > -'])
  : fremd(410, [
    { t: 'netz', x: 90, x2: 560, yo: 60, yu: 370, pfade: [170, 300, 430] },
    taster('–SF1', 170, 85, 's'), taster('–SF2', 170, 185, 'o'), spule(170, 285),
    relaisKontakt('–KF1', 'KF1a', 300, 185, ['13', '14']), relaisKontakt('–KF1', 'KF1b', 430, 85, ['23', '24']), magnet('–MB1', 430, 285),
  ], ['–SF1.o > +', '–SF1.u > –SF2.o', '–SF2.u > –KF1.o', '–KF1.u > -', 'KF1a.o > –SF2.o', 'KF1a.u > –SF2.u', 'KF1b.o > +', 'KF1b.u > –MB1.o', '–MB1.u > -']);

/** ep41: AUS als Schliesser mit Hilfsrelais –KF2 (Drahtbruch) oder als Öffner nur im Haltepfad (EIN gewinnt). */
export const ausFalsch = (art: 'draht' | 'setz'): PlanDef => art === 'draht'
  ? fremd(410, [
    { t: 'netz', x: 90, x2: 570, yo: 60, yu: 370, pfade: [170, 275, 380, 510] },
    taster('–SF1', 170, 85, 's'), relaisKontakt('–KF2', 'KF2a', 170, 185, ['11', '12'], 'o'), spule(170, 285),
    relaisKontakt('–KF1', 'KF1a', 275, 85, ['13', '14']), taster('–SF2', 380, 85, 's'), spule(380, 285, '–KF2'),
    relaisKontakt('–KF1', 'KF1b', 510, 85, ['23', '24']), magnet('–MB1', 510, 285),
  ], ['–SF1.o > +', '–SF1.u > KF2a.o', 'KF2a.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –SF1.u', '–SF2.o > +', '–SF2.u > –KF2.o', '–KF2.u > -', 'KF1b.o > +', 'KF1b.u > –MB1.o', '–MB1.u > -'])
  : fremd(410, [
    { t: 'netz', x: 90, x2: 560, yo: 60, yu: 370, pfade: [170, 300, 430] },
    taster('–SF1', 170, 85, 's'), spule(170, 285),
    relaisKontakt('–KF1', 'KF1a', 300, 85, ['13', '14']), taster('–SF2', 300, 185, 'o'), relaisKontakt('–KF1', 'KF1b', 430, 85, ['23', '24']), magnet('–MB1', 430, 285),
  ], ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –SF2.o', '–SF2.u > –KF1.o', 'KF1b.o > +', 'KF1b.u > –MB1.o', '–MB1.u > -']);
const drahtBild = (s: S) => bruch(s, 380, 215, 'Bruch');
/** Lösungsbild zum Drahtbruch: Ader oben an 24 V, unten ohne Spannung. */
const drahtGedrueckt = () => {
  const s = zustandsbild(drahtOffen(), [{ druecke: ['–SF1'] }, { los: ['–SF1'] }, { druecke: ['–SF2'] }]);
  line(s, 380, 145, 380, 215, { stroke: C.V, 'stroke-width': 2.4 }); line(s, 380, 215, 380, 285, { stroke: C.INK, 'stroke-width': 2.4 });
  return drahtBild(s);
};
/** Repariert mit gebrochener Ader an –SF2 (Öffner): Der Halteweg ist unterbrochen, alles ist abgefallen. */
const haltBruch = (titel?: string) => {
  const d = haltAus('', true), s = zustandsbild({ ...d, soll: d.soll.filter((l) => l[0] !== '–SF2.u > –KF1.o') }, [{ druecke: ['–SF1'] }, { los: ['–SF1'] }], { titel });
  line(s, 170, 245, 170, 285, { stroke: C.INK, 'stroke-width': 2.4 });
  return bruch(s, 170, 265, 'Bruch');
};
/** Nach dem Drahtbruch: Leitung weg, sonst gleich. */
export const drahtOffen = (): PlanDef => { const d = ausFalsch('draht'); return { ...d, fest: d.fest!.filter((l) => l !== '–SF2.u > –KF2.o') }; };

// ---------- ep40: Kontaktart falsch (monostabiles Ventil, Endlage löscht) ----------

/** ohneNr: Anschlusszahlen weglassen. Sonst verraten sie bei leeren Plätzen die Kontaktart. */
const magazinTeile = (a: { bg: 's' | 'o'; mb: 's' | 'o' }, ohneNr = false): Teil[] => [
  { t: 'zyl', n: '–MM1', x: 130, y: 50, bg: ['–BG1', '–BG2'] },
  { t: 'ventil', n: '–QM1', x: 130, y: 160, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
  { t: 'quelle', x: 130, x2: 230, y: 250 },
  { t: 'netz', x: 90, x2: 560, yo: 310, yu: 610, pfade: [170, 300, 430] },
  taster('–SF1', 170, 335, 's'), { t: 'kontakt', n: '–BG2', x: 170, y: 430, art: a.bg, bet: 'sensor' }, spule(170, 525),
  { ...relaisKontakt('–KF1', 'KF1a', 300, 335, ['13', '14']), ...(ohneNr ? { nr: undefined } : {}) },
  { ...relaisKontakt('–KF1', 'KF1b', 430, 335, a.mb === 's' ? ['23', '24'] : ['21', '22'], a.mb), ...(ohneNr ? { nr: undefined } : {}) }, magnet('–MB1', 430, 525),
];
const magazinFest = ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SF1.o > +', '–KF1.u > -', '–MB1.u > -', 'KF1a.o > +', 'KF1b.o > +'];
const magazinSoll: [string, string][] = [
  ['–SF1.u > –BG2.o', 'Die Endlage liegt in Reihe. Sie kann Taster und Haltekontakt unterbrechen.'],
  ['–BG2.u > –KF1.o', 'Danach folgt die Spule –KF1.'],
  ['KF1a.u > –SF1.u', 'Der Haltekontakt liegt parallel zum Taster.'],
  ['KF1b.u > –MB1.o', 'Dieser Kontakt schaltet den Magneten –MB1.'],
];
export const magazinFalsch = (wo: 'bg' | 'mb'): PlanDef => fremd(640, magazinTeile({ bg: wo === 'bg' ? 's' : 'o', mb: wo === 'mb' ? 'o' : 's' }), [...magazinFest, ...magazinSoll.map((x) => x[0])]);
const sOderO = (so: string, oe: string, z?: '1' | '2') => [
  { id: 's', label: 'Schliesser', aendert: { art: 's', ...(z ? { nr: [`${z}3`, `${z}4`] } : {}) }, msg: so },
  { id: 'o', label: 'Öffner', aendert: { art: 'o', ...(z ? { nr: [`${z}1`, `${z}2`] } : {}) }, msg: oe },
];
const magazinGut = (): PlanDef => ({
  k: 'c) Plan reparieren: Kontakte wählen und verbinden', hoehe: 640,
  teile: magazinTeile({ bg: 'o', mb: 's' }, true),
  fest: magazinFest, soll: magazinSoll,
  plaetze: [
    { teil: '–BG2', name: 'Strompfad 1: Kontakt der Endlage –BG2', optionen: sOderO('–BG2 ist in Ruhe nicht betätigt. Ein Schliesser ist dann offen, das Relais zieht nie an.', 'Der Öffner löscht vorne.'), richtig: 'o', warum: 'Öffner: hinten geschlossen, vorne offen. So löscht er die Selbsthaltung.' },
    { teil: 'KF1a', name: 'Strompfad 2: Haltekontakt von –KF1', optionen: sOderO('Der Schliesser hält das Relais.', 'Ein Öffner schaltet das Relais ohne Taster ein und gleich wieder aus. Es flattert.', '1'), richtig: 's', warum: 'Schliesser: Er hält das Relais, sobald es angezogen hat.' },
    { teil: 'KF1b', name: 'Strompfad 3: Kontakt von –KF1 für –MB1', optionen: sOderO('Der Schliesser gibt erst Strom, wenn das Relais anzieht.', 'Ein Öffner gibt dem Magneten schon in Ruhe Strom. Der Zylinder fährt sofort aus.', '2'), richtig: 's', warum: 'Schliesser: Der Magnet hat nur Strom, wenn das Relais angezogen ist.' },
  ],
  faelle: [{ schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }, { dann: { '–KF1': 0, '–MB1': 0, '–MM1': 0 } }] }],
});

// ---------- ep42: Impulsventil mit zwei Magneten ----------

type Impuls = 'tausch' | 'beide';
const impulsKopf: Teil[] = [
  { t: 'zyl', n: '–MM1', x: 130, y: 50, bg: ['–BG1', '–BG2'] },
  { t: 'ventil', n: '–QM1', x: 130, y: 160, art: '5/2', links: 'magnet', rechts: 'magnet', mb: ['–MB1', '–MB2'] },
  { t: 'quelle', x: 130, x2: 230, y: 250 },
  { t: 'netz', x: 90, x2: 480, yo: 310, yu: 610, pfade: [190, 360] },
];
const impulsLuft = ['–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'];
const start = (v: Impuls): Teil => ({ t: 'kontakt', n: '–SF1', x: 190, y: 335, art: 's', bet: v === 'beide' ? 'schalter' : 'taster' });
const bg1: Teil = { t: 'kontakt', n: '–BG1', x: 190, y: 430, art: 's', bet: 'sensor', betaetigt: true };
const bg2: Teil = { t: 'kontakt', n: '–BG2', x: 360, y: 335, art: 's', bet: 'sensor' };
export const impulsFalsch = (v: Impuls): PlanDef => v === 'tausch'
  ? fremd(640, [...impulsKopf, start(v), bg1, bg2, magnet('–MB2', 190, 525), magnet('–MB1', 360, 525)],
    ['P > –QM1.1', ...impulsLuft, '–SF1.o > +', '–SF1.u > –BG1.o', '–BG1.u > –MB2.o', '–MB2.u > -', '–BG2.o > +', '–BG2.u > –MB1.o', '–MB1.u > -'])
  : fremd(640, [...impulsKopf, start(v), bg2, magnet('–MB1', 190, 525), magnet('–MB2', 360, 525)],
    ['P > –QM1.1', ...impulsLuft, '–SF1.o > +', '–SF1.u > –MB1.o', '–MB1.u > -', '–BG2.o > +', '–BG2.u > –MB2.o', '–MB2.u > -']);
const impulsGut = (v: Impuls): PlanDef => ({
  k: 'c) Plan reparieren', hoehe: 640,
  teile: [...impulsKopf, start(v), bg1, bg2, magnet('–MB1', 190, 525), magnet('–MB2', 360, 525)],
  // Luftleitungen fest: Sonst ginge auch «Magnete und Schläuche vertauscht», dabei fährt der Zylinder aber beim Einschalten der Luft aus.
  fest: ['P > –QM1.1', ...impulsLuft, '–SF1.o > +', '–MB1.u > -', '–MB2.u > -'],
  soll: [
    ['–SF1.u > –BG1.o', 'Start nur, wenn der Zylinder eingefahren ist.'],
    ['–BG1.u > –MB1.o', '–MB1 schaltet 1 auf 4, der Zylinder fährt aus. Sobald er losfährt, öffnet –BG1 und –MB1 ist stromlos.'],
    ['–BG2.o > +', 'Die vordere Endlage braucht 24 V.'],
    ['–BG2.u > –MB2.o', '–MB2 schaltet 1 auf 2, wenn der Zylinder vorne ist. Er fährt ein.'],
  ],
  faelle: v === 'tausch'
    ? [{ schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }] }]
    : [
      { schritte: [{ druecke: ['–SF1'], weg: { '–MM1': 'dauernd' } }, { los: ['–SF1'], dann: { '–MM1': 0 } }] },
      { name: 'Beim Ausfahren ausgeschaltet', schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }] },
    ],
});

// ---------- ep43: Kurzschluss ----------

type Kurz = 'null' | 'bruecke';
const kurzTeile = (yHalt: number): Teil[] => [
  { t: 'netz', x: 90, x2: 570, yo: 60, yu: 370, pfade: [170, 280, 390, 510] },
  taster('–SF1', 170, 85, 's'), taster('–SF2', 170, 185, 'o'), spule(170, 285),
  relaisKontakt('–KF1', 'KF1a', 280, yHalt, ['13', '14']), relaisKontakt('–KF1', 'KF1b', 390, 85, ['23', '24']),
  magnet('–MB1', 390, 285), { t: 'last', n: '–PF1', x: 510, y: 285, art: 'leuchte' },
];
const kurzFest = ['–SF1.o > +', '–SF1.u > –SF2.o', '–SF2.u > –KF1.o', '–KF1.u > -', '–MB1.u > -'];
export const kurzFalsch = (v: Kurz): PlanDef => fremd(410, kurzTeile(v === 'null' ? 185 : 85), [
  ...kurzFest, ...(v === 'null' ? ['KF1a.o > –SF1.u', 'KF1a.u > -'] : ['KF1a.o > +', 'KF1a.u > –SF1.u']),
  'KF1b.o > +', '–PF1.o > KF1b.u', 'KF1b.u > –MB1.o', ...(v === 'null' ? ['–PF1.u > -'] : ['–PF1.u > -', '–PF1.o > -']),
]);
const kurzGut = (): PlanDef => ({
  k: 'd) Plan reparieren', hoehe: 410, teile: kurzTeile(85), fest: kurzFest,
  soll: [
    ['KF1a.o > +', 'Der Haltekontakt holt seinen Strom von 24 V, nie von 0 V.'],
    ['KF1a.u > –SF1.u', 'Er liegt parallel zu –SF1.'],
    ['KF1b.o > +', 'Der zweite Schliesser braucht 24 V.'],
    ['KF1b.u > –MB1.o', 'Nach dem Kontakt folgt ein Verbraucher: der Magnet.'],
    ['–PF1.o > –MB1.o', 'Die Leuchte liegt parallel zum Magneten.'],
    ['–PF1.u > -', 'Erst hinter dem Verbraucher kommt 0 V.'],
  ],
  faelle: [
    { schritte: [{ druecke: ['–SF1'], dann: { '–MB1': 1, '–PF1': 1 } }, { los: ['–SF1'], dann: { '–MB1': 1, '–PF1': 1 } }, { tippe: ['–SF2'], dann: { '–MB1': 0, '–PF1': 0 } }] },
    { name: 'Beide Taster', schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–MB1': 0, '–PF1': 0 } }] },
  ],
});
/** Sicherung –FC1 in der 24-V-Schiene (Rechteck mit durchgehender Leitung, TB S. 446). */
function sicherung(s: S): S {
  s.append(el('rect', { x: 104, y: 52, width: 38, height: 16, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 123, 44, '–FC1', { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  return s;
}
const mitSicherung = (a: SchaltplanAsk): SchaltplanAsk => ({ ...a, basis: (w) => sicherung(a.basis(w)) });
/** Weg des Kurzschlussstroms rot, Kontakte gedrückt bzw. angezogen. */
function kurzBild(v: Kurz): S {
  const weg = v === 'null' ? ['–SF1.o > +', 'KF1a.o > –SF1.u', 'KF1a.u > -'] : ['KF1b.o > +', '–PF1.o > KF1b.u', '–PF1.o > -'];
  return sicherung(plan(kurzFalsch(v), { titel: 'Weg des Kurzschlussstroms rot', farbe: (l) => (weg.includes(`${l[0]} > ${l[1]}`) ? ROT : undefined), z: { betaetigt: new Set(['–SF1', '–KF1']) } }));
}

// ---------- ep44: Fehlersuche mit dem Messgerät ----------

type Pfad = 'relais' | 'magnet';
const messPlan: PlanDef = fremd(560, [
  { t: 'netz', x: 90, x2: 560, yo: 60, yu: 440, pfade: [170, 320, 470] },
  taster('–SF1', 170, 85, 's'), { t: 'kontakt', n: '–BG2', x: 170, y: 205, art: 'o', bet: 'sensor' }, spule(170, 325),
  relaisKontakt('–KF1', 'KF1a', 320, 85, ['13', '14']), relaisKontakt('–KF1', 'KF1b', 470, 145, ['23', '24']), magnet('–MB1', 470, 325),
], ['–SF1.o > +', '–SF1.u > –BG2.o', '–BG2.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –SF1.u', 'KF1b.o > +', 'KF1b.u > –MB1.o', '–MB1.u > -']);
/** Messpunkte von oben nach unten: [x, y, y des Anschlusses]. Unterbruch b (1 …) liegt zwischen Punkt b und Punkt b+1 bzw. 0 V. */
const PUNKTE: Record<Pfad, [number, number, number][]> = {
  relais: [[200, 85, 85], [142, 150, 145], [200, 198, 205], [200, 270, 265], [200, 322, 325], [200, 388, 385]],
  magnet: [[442, 141, 145], [442, 209, 205], [442, 318, 325], [442, 390, 385]],
};
/** Name der Stelle b und ihre Lage im Bild. */
const STELLEN: Record<Pfad, { name: string; x: number; y: number }[]> = {
  relais: [
    { name: 'Taster –SF1 (Punkt 1 bis 2)', x: 170, y: 115 }, { name: 'Leitung von Punkt 2 bis 3', x: 170, y: 175 },
    { name: 'Öffner –BG2 (Punkt 3 bis 4)', x: 170, y: 235 }, { name: 'Leitung von Punkt 4 bis 5', x: 170, y: 295 },
    { name: 'Spule –KF1 (Punkt 5 bis 6)', x: 170, y: 355 }, { name: 'Leitung von Punkt 6 bis 0 V', x: 170, y: 414 },
  ],
  magnet: [
    { name: 'Kontakt –KF1 (Punkt 1 bis 2)', x: 470, y: 175 }, { name: 'Leitung von Punkt 2 bis 3', x: 470, y: 262 },
    { name: 'Magnet –MB1 (Punkt 3 bis 4)', x: 470, y: 355 }, { name: 'Leitung von Punkt 4 bis 0 V', x: 470, y: 414 },
  ],
};
const volt = (b: number, punkt: number) => (punkt <= b ? 24 : 0);
/** Letzter Punkt vor dem Verbraucher: So weit gehen die 24 V, wenn alles heil ist. */
const HEIL: Record<Pfad, number> = { relais: 5, magnet: 3 };
function messBild(w: Pfad, b: number | null, o: { loesung?: boolean; ohneTabelle?: boolean } = {}): S {
  const n = PUNKTE[w].length, g = b ?? HEIL[w];
  const x = w === 'relais' ? 170 : 470, heil = b === null;
  // Leitungen an 24 V: alles oberhalb des Unterbruchs, auch in den Nachbarpfaden
  const heiss: Record<string, boolean> = {
    '–SF1.o > +': true, 'KF1a.o > +': true, 'KF1b.o > +': true, 'KF1a.u > –SF1.u': true, '–SF1.u > –BG2.o': true,
    '–BG2.u > –KF1.o': w === 'magnet' || g >= 4, '–KF1.u > -': w === 'relais' && g >= 6,
    'KF1b.u > –MB1.o': w === 'magnet' ? g >= 2 : heil, '–MB1.u > -': w === 'magnet' && g >= 4,
  };
  const zieht = w === 'magnet' || heil;
  const s = plan(o.ohneTabelle ? { ...messPlan, hoehe: 465 } : messPlan, {
    titel: 'Stromlaufplan mit Messpunkten, –SF1 gedrückt', farbe: (l) => (o.loesung && heiss[`${l[0]} > ${l[1]}`] ? C.V : undefined),
    z: { betaetigt: new Set(['–SF1', ...(zieht ? ['–KF1'] : [])]), last: new Set(o.loesung ? [...(zieht ? ['–KF1'] : []), ...(heil ? ['–MB1'] : [])] : []) },
  });
  if (o.loesung && b) {
    const st = STELLEN[w][b - 1];
    // hinter dem Unterbruch ist die Leitung ohne Spannung
    if (b % 2 === 0) line(s, x, st.y, x, w === 'magnet' && b === 2 ? 325 : b === n ? 440 : st.y + 30, { stroke: C.INK, 'stroke-width': 2.6 });
    if (b === n) s.append(el('circle', { cx: x, cy: 440, r: 4, fill: C.INK }));
    bruch(s, x, st.y);
  }
  PUNKTE[w].forEach(([px, py, ky], i) => {
    line(s, x, ky, px, py, { stroke: C.L, 'stroke-width': 1.5 });
    s.append(el('circle', { cx: x, cy: ky, r: 3.5, fill: C.L }));
    s.append(el('circle', { cx: px, cy: py, r: 11, fill: '#fff', stroke: C.L, 'stroke-width': 1.5 }));
    txt(s, px, py + 6, String(i + 1), { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L });
  });
  if (o.ohneTabelle) return s;
  // Messwerte
  const x0 = 60, b0 = 130, bw = 62, y0 = 470, h = 34;
  for (let r = 0; r < 3; r++) line(s, x0, y0 + r * h, x0 + b0 + n * bw, y0 + r * h, { stroke: C.GRAU, 'stroke-width': 1.5 });
  for (let i = -1; i <= n; i++) { const X = i < 0 ? x0 : x0 + b0 + i * bw; line(s, X, y0, X, y0 + 2 * h, { stroke: C.GRAU, 'stroke-width': 1.5 }); }
  txt(s, x0 + 8, y0 + 23, 'Messpunkt', { 'font-size': 18 });
  txt(s, x0 + 8, y0 + h + 23, 'gegen 0 V', { 'font-size': 18 });
  PUNKTE[w].forEach((_, i) => {
    const X = x0 + b0 + (i + 0.5) * bw, v = volt(g, i + 1);
    txt(s, X, y0 + 23, String(i + 1), { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L });
    txt(s, X, y0 + h + 23, `${v} V`, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: v && o.loesung ? C.V : C.INK });
  });
  return s;
}
const bruchStellen = (w: Pfad, b: number): TippStelle[] => STELLEN[w].map((s, i): TippStelle => {
  const nr = i + 1, n = PUNKTE[w].length, last = nr === HEIL[w];
  const nach = nr === n ? '0 V' : `Punkt ${nr + 1}`;
  if (nr === b) return {
    id: `s${nr}`, ...s, fehler: true,
    msg: last ? `Vor dem Verbraucher liegen 24 V, dahinter 0 V. Die Versorgung ist also gut. Weil trotzdem nichts anzieht, ist die Wicklung unterbrochen.`
      : nr === n ? `Hinter dem Verbraucher müssten 0 V sein. Du misst 24 V. Der Rückweg zu 0 V ist unterbrochen.`
        : `Punkt ${nr} hat 24 V, ${nach} hat 0 V. Dazwischen ist der Unterbruch.`,
  };
  return {
    id: `s${nr}`, ...s,
    msg: nr < b ? (last ? 'Hinter dem Verbraucher liegen noch 24 V. Der Fehler sitzt weiter unten.' : `Vorher und nachher liegen 24 V. Hier ist die Verbindung gut.`) : `Schon an Punkt ${nr} fehlen die 24 V. Der Fehler sitzt weiter oben.`,
  };
});

// ---------- Aufgaben ----------

const erklFalle = 'Zuerst reparieren, dann erst überlegen. Lies den Plan immer Strompfad für Strompfad: Was ist in Ruhe zu, was ist gedrückt zu?';

export const AUFGABEN: Task[] = [
  task<{ v: 'reihe' | 'aus' }>({
    id: 'ep39', karte: 'fehler', stufe: 2, familie: 'fehler', src: FK('590'),
    title: 'Der Vakuumsauger hält nicht',
    gen: () => ({ v: pick(['reihe', 'aus'] as const) }),
    text: (p) => `Ein Vakuumsauger hebt Blechplatten. Der Magnet –MB1 schaltet das Vakuum ein. <b>So soll es sein:</b> kurz auf EIN –SF1 tippen, das Vakuum bleibt an. AUS –SF2 schaltet es ab, auch wenn beide Taster gedrückt sind.<br><b>So ist es:</b> ${p.v === 'reihe' ? 'Du drückst –SF1 lange. Nichts passiert, das Relais –KF1 klickt nicht.' : 'Du drückst –SF1, das Vakuum ist da. Lässt du los, ist es sofort wieder weg.'} Finde die Ursache im Bild und repariere den Plan.`,
    draw: (p) => planBild(haltFalsch(p.v), 'Fremder Stromlaufplan mit Fehler'),
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Was ist die Ursache?', a: p.v === 'reihe' ? 0 : 1,
        opts: ['Der Haltekontakt liegt in Reihe zum Taster –SF1.', 'Der Haltekontakt liegt parallel zum Taster –SF2.', 'Der Haltekontakt ist ein Öffner statt ein Schliesser.', 'Der Taster –SF2 ist ein Schliesser statt ein Öffner.'],
        why: ['In Reihe hiesse: im gleichen Strompfad unter –SF1. Hier liegt er neben –SF2.', 'Parallel hiesse: neben dem Taster, beide Enden verbunden. Hier liegt er im gleichen Strompfad.', 'Der Haltekontakt hat die Ziffern 13–14 und ist in Ruhe offen: ein Schliesser. Das stimmt.', '–SF2 ist in Ruhe geschlossen: ein Öffner. Das stimmt.'],
      },
      schaltplan(haltAus('b) Plan reparieren: die fehlenden Leitungen verbinden')),
    ],
    tipps: (p) => ['Suche den Haltekontakt 13–14. Welchen Taster muss er nach dem Loslassen ersetzen?', p.v === 'reihe' ? 'Damit –KF1 anzieht, müsste der Kontakt schon zu sein. Er geht aber erst zu, wenn –KF1 anzieht.' : 'Folge dem Strom nach dem Loslassen von –SF1: Wo kommen die 24 V noch her?', 'Haltekontakt: oben an 24 V, unten zwischen –SF1 und –SF2.'],
    loesung: (p) => [
      p.v === 'reihe' ? 'Der Haltekontakt liegt in Reihe zu –SF1. Er ist offen, solange –KF1 nicht angezogen ist. Darum kommt nie Strom zur Spule.' : 'Der Haltekontakt liegt parallel zu –SF2. Seine 24 V kommen auch über –SF1. Beim Loslassen ist der ganze Strompfad stromlos.',
      'Reparatur: Haltekontakt oben an 24 V, unten an den Punkt zwischen –SF1 und –SF2. Dann liegt er parallel zu –SF1.',
      '–SF2 (Öffner) bleibt in Reihe zu beiden. AUS unterbricht immer.',
      'Der Schliesser 23–24 schaltet den Magneten –MB1.',
      '<b>Warnung:</b> Ohne Strom fällt das Vakuum weg, die Platte kann herunterfallen. Nie unter der Last stehen.',
    ],
    loesungsbild: () => zustandsbild(haltAus(''), [{ druecke: ['–SF1'] }, { los: ['–SF1'] }], { titel: 'Repariert: –SF1 losgelassen, das Relais hält sich' }),
    erklaerung: (p) => ({
      falle: erklFalle,
      schritte: [
        { cap: `Der fremde Plan, –SF1 gedrückt. ${p.v === 'reihe' ? 'Die 24 V kommen nur bis zum Haltekontakt. Er ist noch offen.' : 'Das Relais zieht an, der Magnet hat Strom.'}`, bild: () => zustandsbild(haltFalsch(p.v), [{ druecke: ['–SF1'] }]) },
        ...(p.v === 'aus' ? [{ cap: '–SF1 losgelassen: Kein anderer Weg führt von 24 V zur Spule. Alles ist aus.', bild: () => zustandsbild(haltFalsch('aus'), [{ druecke: ['–SF1'] }, { los: ['–SF1'] }]) }] : []),
        { cap: 'Repariert, –SF1 losgelassen: Der Strom geht jetzt über den Haltekontakt an –SF1 vorbei.', bild: () => zustandsbild(haltAus(''), [{ druecke: ['–SF1'] }, { los: ['–SF1'] }]) },
      ],
    }),
  }),

  task<{ v: 'bg' | 'mb' }>({
    id: 'ep40', karte: 'fehler', stufe: 2, familie: 'fehler', src: FK('590'),
    title: 'Magazin schiebt nicht richtig',
    gen: () => ({ v: pick(['bg', 'mb'] as const) }),
    text: (p) => `Ein Zylinder schiebt Platten aus einem Magazin. <b>So soll es sein:</b> kurz auf –SF1 tippen, der Zylinder fährt aus und an der Endlage –BG2 von selbst zurück.<br><b>So ist es:</b> ${p.v === 'bg' ? 'Du tippst auf –SF1. Nichts bewegt sich, das Relais –KF1 klickt nicht.' : 'Kaum sind Strom und Druckluft da, fährt der Zylinder aus und bleibt draussen. Niemand hat getippt.'} Alle Leitungen stimmen. <b>Ein Kontakt hat die falsche Art.</b>`,
    asks: (p) => {
      const mb = p.v === 'mb';
      const st = (id: string, name: string, x: number, y: number, msg: string, grund?: number): TippStelle => ({ id, name, x, y, msg, ...(grund === undefined ? {} : { fehler: true, grund }) });
      return [
        {
          kind: 'fehlerbild', k: 'a) Tippe das falsche Bauteil an und wähle den Grund', basis: () => planBild(magazinFalsch(p.v), 'Fremder Plan mit einem falschen Kontakt'), korrigiert: () => planBild(magazinGut(), 'Repariert'),
          gruende: ['Ist ein Schliesser, nötig ist ein Öffner', 'Ist ein Öffner, nötig ist ein Schliesser', 'Liegt in Reihe, nötig ist parallel', 'Liegt an 0 V, nötig sind 24 V'],
          stellen: [
            st('sf1', 'Taster –SF1', 170, 365, '–SF1 ist ein Schliesser. Er gibt den Startbefehl: richtig.'),
            st('bg2', 'Kontakt der Endlage –BG2', 170, 460, mb ? '–BG2 ist ein Öffner und liegt in Reihe. Er löscht vorne: richtig.' : 'Hinten ist –BG2 nicht betätigt. Ein Schliesser ist dann offen und sperrt den Strom. Hier braucht es einen Öffner.', mb ? undefined : 0),
            st('kf1', 'Spule –KF1', 170, 555, 'Die Spule liegt richtig zwischen –BG2 und 0 V.'),
            st('halt', 'Kontakt –KF1 in Strompfad 2', 300, 365, 'Haltekontakt: Schliesser, parallel zu –SF1. Richtig.'),
            st('arb', 'Kontakt –KF1 in Strompfad 3', 430, 365, mb ? 'Ein Öffner ist in Ruhe zu. Der Magnet hat sofort Strom. Hier braucht es einen Schliesser.' : 'Schliesser: Der Magnet bekommt erst Strom, wenn –KF1 anzieht. Richtig.', mb ? 1 : undefined),
            st('mb1', 'Magnet –MB1', 430, 555, 'Der Magnet liegt richtig zwischen Kontakt und 0 V.'),
          ],
        },
        {
          kind: 'choice', k: 'b) Grundstellung im reparierten Plan, der Zylinder ist eingefahren. Welche Kontakte lassen Strom durch?', a: 2,
          opts: ['Keiner der vier Kontakte', 'Nur der Kontakt –SF1', 'Nur der Kontakt –BG2', 'Nur der Haltekontakt –KF1'],
          why: ['–BG2 ist ein Öffner. In Ruhe ist er zu.', '–SF1 ist ein Schliesser. In Ruhe ist er offen.', undefined, 'Der Haltekontakt ist ein Schliesser. Er geht erst zu, wenn das Relais anzieht.'],
        },
        schaltplan(magazinGut()),
      ];
    },
    tipps: (p) => ['Öffner sind in Ruhe zu, Schliesser in Ruhe offen. Geh jeden Kontakt in der Grundstellung durch.', p.v === 'bg' ? 'Kann beim Tippen überhaupt Strom bis zur Spule –KF1 fliessen?' : 'Welcher Magnet hat schon in Ruhe Strom? Folge Strompfad 3.', 'Die Endlage löscht: Öffner. Halten und Einschalten: Schliesser.'],
    loesung: (p) => [
      p.v === 'bg' ? 'Der Zylinder ist hinten, –BG2 ist nicht betätigt. Als Schliesser ist –BG2 offen. Darum kommt nie Strom zur Spule –KF1.' : 'Das Relais ist in Ruhe abgefallen. Als Öffner ist der Kontakt in Strompfad 3 zu. Darum hat –MB1 sofort Strom und der Zylinder fährt aus.',
      '–BG2 ist ein <b>Öffner</b>: Beim Start ist er zu, vorne unterbricht er und löscht die Selbsthaltung.',
      'Der Haltekontakt ist ein <b>Schliesser</b> parallel zu –SF1.',
      'Der Kontakt für –MB1 ist ein <b>Schliesser</b>: Strom nur, wenn –KF1 angezogen ist.',
      ...(p.v === 'mb' ? ['<b>Warnung:</b> Ein Zylinder, der beim Einschalten von selbst losfährt, kann Finger quetschen.'] : []),
    ],
    loesungsbild: () => zustandsbild(magazinGut(), [], { titel: 'Repariert, Grundstellung: –BG2 ist zu, alle anderen Kontakte sind offen' }),
    erklaerung: (p) => ({
      falle: erklFalle,
      schritte: [
        { cap: p.v === 'bg' ? 'Falscher Plan, –SF1 gedrückt: Der offene Schliesser –BG2 sperrt. Die Spule bekommt keinen Strom.' : 'Falscher Plan, niemand drückt: Der Öffner gibt –MB1 sofort Strom. Der Zylinder fährt aus.', bild: () => zustandsbild(magazinFalsch(p.v), p.v === 'bg' ? [{ druecke: ['–SF1'] }] : []) },
        { cap: 'Repariert, Grundstellung: Nur der Öffner –BG2 ist zu. Er lässt den Startbefehl durch.', bild: () => zustandsbild(magazinGut(), []) },
      ],
    }),
  }),

  task<{ v: 'draht' | 'setz' }>({
    id: 'ep41', karte: 'fehler', stufe: 3, familie: 'fehler', src: `${FK('590 und 619')}`,
    title: 'AUS muss immer gewinnen',
    gen: () => ({ v: pick(['draht', 'setz'] as const) }),
    text: (p) => `Eine Leimpresse schliesst mit EIN –SF1 und öffnet mit AUS –SF2. Hat –MB1 Strom, ist die Presse zu. <b>So soll es sein:</b> Nach kurzem Druck auf EIN bleibt die Presse zu. AUS öffnet die Presse immer, auch wenn EIN gedrückt ist. Bricht am Taster AUS eine Ader, muss die Presse ebenfalls öffnen.<br>Dieser Plan läuft seit Jahren. ${p.v === 'draht' ? 'Die Presse ist zu, da <b>bricht die Ader am Taster –SF2</b> (rotes Kreuz).' : 'Heute <b>klemmt der Taster –SF1 und bleibt gedrückt</b>. Die Presse ist zu.'} Du drückst –SF2.`,
    draw: (p) => { const s = planBild(ausFalsch(p.v), 'Fremder Stromlaufplan einer Leimpresse'); return p.v === 'draht' ? drahtBild(s) : s; },
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Was macht die Presse, wenn du jetzt –SF2 drückst?', a: 1,
        opts: ['Sie öffnet und bleibt offen.', 'Sie bleibt zu wie vorher.', 'Sie öffnet, solange du drückst.', 'Sie öffnet und schliesst dauernd.'],
        why: p.v === 'draht'
          ? ['Dafür müsste –KF2 anziehen. Die Spule bekommt aber keinen Strom mehr.', undefined, '–KF2 zieht gar nicht an, auch nicht solange du drückst.', '–KF2 bleibt abgefallen. Nichts schaltet hin und her.']
          : ['Dafür müsste die Spule –KF1 stromlos sein. Sie bekommt Strom über –SF1.', undefined, '–SF2 unterbricht nur Strompfad 2. Strompfad 1 bleibt an 24 V.', 'Die Spule hat dauernd Strom über –SF1. Nichts schaltet hin und her.'],
      },
      p.v === 'draht' ? {
        kind: 'choice', k: 'b) Welcher Kontakt für AUS ist bei einem Drahtbruch sicher, und warum?', a: 1,
        opts: ['Öffner: Ein Drahtbruch wirkt wie das Drücken von EIN.', 'Öffner: Ein Drahtbruch wirkt wie das Drücken von AUS.', 'Schliesser: Ein Drahtbruch wirkt wie das Drücken von EIN.', 'Schliesser: Ein Drahtbruch wirkt wie das Drücken von AUS.'],
        why: ['Die Kontaktart stimmt. EIN heisst aber: Strom kommt. Beim Drahtbruch geht der Strom weg.', undefined, 'Ein Drahtbruch gibt nie Strom. Er kann nur Strom wegnehmen.', 'Ein Schliesser gibt beim Drücken Strom. Mit gebrochener Ader kommt dieser Strom nie an.'],
      } : {
        kind: 'choice', k: 'b) Was gilt für –SF2 in diesem Plan?', a: 0,
        opts: ['–SF2 unterbricht nur den Weg über den Haltekontakt.', '–SF2 unterbricht nur den Weg über den Taster –SF1.', '–SF2 ist ein Schliesser und müsste ein Öffner sein.', '–SF2 liegt im Strompfad von –MB1 statt von –KF1.'],
        why: [undefined, 'Über –SF1 fliesst der Strom weiter. –SF2 liegt in Strompfad 2, nicht in Strompfad 1.', '–SF2 ist in Ruhe zu: ein Öffner. Nur der Ort ist falsch.', '–MB1 liegt in Strompfad 3. –SF2 liegt in Strompfad 2.'],
      },
      schaltplan(haltAus('c) Plan sicher machen: Kontakt wählen und verbinden', true)),
    ],
    tipps: (p) => ['Verfolge den Strom zur Spule –KF1. Welcher Weg bleibt übrig?', p.v === 'draht' ? 'AUS wirkt hier nur, wenn Strom durch die Ader von –SF2 fliesst.' : 'Zur Spule führen zwei Wege. –SF2 liegt nur in einem davon.', 'Der sichere Ort für AUS: ein Öffner im gemeinsamen Weg, direkt vor der Spule.'],
    loesung: (p) => [
      ...(p.v === 'draht' ? ['AUS ist ein Schliesser. Er muss –KF2 einschalten, damit –KF1 abfällt. Mit gebrochener Ader zieht –KF2 nie an. Die Presse bleibt zu.', 'Den Fehler merkt man erst, wenn man AUS braucht. <b>Warnung:</b> Das ist gefährlich.']
        : ['–SF2 liegt nur in Reihe zum Haltekontakt. Über den klemmenden –SF1 bekommt –KF1 weiter Strom. EIN gewinnt (setzdominant).', '<b>Warnung:</b> An einer Presse ist das gefährlich. AUS muss gewinnen (löschdominant).']),
      'Reparatur: –SF2 als <b>Öffner</b> in den gemeinsamen Weg, nach –SF1 und Haltekontakt, vor die Spule –KF1.',
      'Jetzt unterbricht AUS beide Wege. Bricht die Ader an –SF2, fällt –KF1 auch ab: Die Presse öffnet.',
    ],
    loesungsbild: (p) => p.v === 'draht' ? haltBruch('Repariert: Ader an –SF2 gebrochen. Das Relais ist abgefallen')
      : zustandsbild(haltAus('', true), [{ druecke: ['–SF1'] }, { druecke: ['–SF2'] }], { titel: 'Repariert: –SF1 klemmt, –SF2 gedrückt. Das Relais ist abgefallen' }),
    erklaerung: (p) => ({
      test: 'AUS ist ein Öffner in Reihe zur Spule, nach EIN und Haltekontakt. So wirken AUS und Drahtbruch immer.',
      falle: 'Im Normalbetrieb testen und zufrieden sein. Prüfe auch: beide Taster gedrückt, und was passiert bei einem Drahtbruch?',
      schritte: [
        p.v === 'draht'
          ? { cap: 'Die Ader ist gebrochen, –SF2 ist gedrückt: –KF2 bekommt keinen Strom. –KF1 hält sich weiter, die Presse bleibt zu.', bild: drahtGedrueckt }
          : { cap: '–SF1 klemmt, –SF2 ist gedrückt: Der Strom geht über –SF1 zur Spule. Die Presse bleibt zu.', bild: () => zustandsbild(ausFalsch('setz'), [{ druecke: ['–SF1'] }, { druecke: ['–SF2'] }]) },
        p.v === 'draht'
          ? { cap: 'Repariert, wieder bricht die Ader an –SF2: Der gemeinsame Weg ist unterbrochen. –KF1 fällt sofort ab, die Presse öffnet.', bild: () => haltBruch() }
          : { cap: 'Repariert, gleiche Lage: –SF2 unterbricht den gemeinsamen Weg. Die Spule ist stromlos, die Presse öffnet.', bild: () => zustandsbild(haltAus('', true), [{ druecke: ['–SF1'] }, { druecke: ['–SF2'] }]) },
      ],
    }),
  }),

  task<{ v: Impuls }>({
    id: 'ep42', karte: 'fehler', stufe: 3, familie: 'fehler', src: FK('590'),
    title: 'Impulsventil: zwei Magnete, ein Fehler',
    gen: () => ({ v: pick(['tausch', 'beide'] as const) }),
    text: (p) => `${p.v === 'tausch'
      ? 'Ein Zylinder biegt Blechlaschen. <b>So soll es sein:</b> kurz auf –SF1 tippen, der Zylinder fährt aus und an –BG2 von selbst zurück.<br><b>So ist es:</b> Du tippst auf –SF1. Es klickt am Ventil –QM1, der Zylinder bleibt aber eingefahren.'
      : 'Ein Zylinder rüttelt ein Sieb. <b>So soll es sein:</b> Solange der Schalter –SF1 ein ist, fährt er dauernd aus und ein. Nach dem Ausschalten bleibt er eingefahren stehen.<br><b>So ist es:</b> Du schaltest –SF1 ein. Der Zylinder fährt aus und bleibt draussen.'} –QM1 ist ein Impulsventil ohne Feder. Finde die Ursache und repariere den Plan.`,
    draw: (p) => planBild(impulsFalsch(p.v), 'Fremder Plan mit Impulsventil und einem Fehler'),
    asks: (p) => [
      {
        kind: 'choice', k: p.v === 'tausch' ? 'a) Du drückst –SF1, der Zylinder ist eingefahren. Welche Magnete haben Strom?' : 'a) Der Schalter ist ein, der Zylinder ist ausgefahren. Welche Magnete haben Strom?', a: p.v === 'tausch' ? 1 : 2,
        opts: ['Nur –MB1', 'Nur –MB2', '–MB1 und –MB2', 'Keiner von beiden'],
        why: p.v === 'tausch' ? ['Lies den Namen in Strompfad 1 genau.', undefined, 'Strompfad 2 hat erst Strom, wenn –BG2 betätigt ist.', '–SF1 und –BG1 sind zu. Strompfad 1 hat Strom.'] : ['–BG2 ist vorne betätigt. Auch Strompfad 2 hat Strom.', 'Der Schalter ist noch ein. Auch Strompfad 1 hat Strom.', undefined, 'Der Schalter und –BG2 sind beide zu.'],
      },
      {
        kind: 'choice', k: 'b) Was ist die Ursache?', a: p.v === 'tausch' ? 0 : 3,
        opts: ['Die beiden Magnete sind im Stromlaufplan vertauscht.', 'Die Leitungen an Anschluss 2 und 4 sind vertauscht.', 'Dem Stellglied –QM1 fehlt die Rückstellfeder.', 'Der Magnet zum Ausfahren behält dauernd Strom.'],
        why: ['–MB1 liegt beim Startbefehl, –MB2 bei der Endlage. Das stimmt.', '4 geht auf die Kolbenseite, 2 auf die Stangenseite. Das stimmt.', 'Ein Impulsventil hat keine Feder. Das ist so gewollt.', '–SF1 ist ein Taster und –BG1 öffnet beim Losfahren. Das wäre in Ordnung.'],
      },
      schaltplan(impulsGut(p.v)),
    ],
    tipps: (p) => ['Schau am Ventil nach: Welcher Magnet lässt den Zylinder ausfahren, welcher einfahren?', p.v === 'tausch' ? 'Vergleiche die Namen der Magnete oben am Ventil und unten im Stromlaufplan.' : 'Ein Impulsventil schaltet nur um, wenn der andere Magnet stromlos ist.', '–SF1 und –BG1 in Reihe zu –MB1. –BG2 zu –MB2.'],
    loesung: (p) => [
      p.v === 'tausch' ? '–SF1 gibt Strom auf –MB2. Dieser Magnet schaltet auf «einfahren». Dort steht das Ventil schon, also bewegt sich nichts.' : 'Der Schalter bleibt ein, –MB1 behält Strom. Vorne kommt –MB2 dazu. Beide Magnete ziehen gleichzeitig, das Ventil bleibt stehen.',
      '–MB1 schaltet 1 auf 4: Kolbenseite, der Zylinder fährt aus. –MB2 schaltet 1 auf 2: Stangenseite, er fährt ein.',
      '–SF1 und –BG1 in Reihe zu –MB1: Sobald der Zylinder losfährt, öffnet –BG1. –MB1 ist stromlos.',
      '–BG2 schaltet vorne –MB2. Jetzt hat nur ein Magnet Strom, das Ventil schaltet zurück.',
    ],
    loesungsbild: (p) => zustandsbild(impulsGut(p.v), [], { titel: 'Repariert, Grundstellung: –BG1 ist betätigt und zu' }),
    erklaerung: (p) => ({
      falle: 'Beim Impulsventil darf nie auf beiden Seiten gleichzeitig ein Signal anstehen.',
      schritte: [
        p.v === 'tausch'
          ? { cap: 'Falscher Plan, –SF1 gedrückt: –MB2 hat Strom. Das Ventil steht aber schon auf «einfahren».', bild: () => zustandsbild(impulsFalsch('tausch'), [{ druecke: ['–SF1'] }]) }
          : { cap: 'Falscher Plan, der Zylinder ist vorne: Beide Magnete haben Strom. Das Ventil bleibt stehen.', bild: () => zustandsbild(impulsFalsch('beide'), [{ druecke: ['–SF1'] }]) },
        { cap: 'Repariert, Grundstellung: –BG1 ist betätigt. –SF1 kann den Magneten –MB1 einschalten.', bild: () => zustandsbild(impulsGut(p.v), []) },
      ],
    }),
  }),

  task<{ v: Kurz; R: number }>({
    id: 'ep43', karte: 'fehler', stufe: 2, familie: 'fehler', src: FK('502–503 und 590'),
    title: 'Die Sicherung löst aus',
    gen: () => ({ v: pick(['null', 'bruecke'] as const), R: pick([0.2, 0.3, 0.4, 0.5]) }),
    text: (p) => `Eine Strahlkabine hat eine Schiebetür. Mit –SF1 öffnet sie: –KF1 hält sich selbst, –MB1 schaltet das Ventil, die Leuchte –PF1 zeigt «Tür offen». –SF2 schaltet alles ab, auch wenn –SF1 noch gedrückt ist.<br><b>So ist es:</b> In Ruhe ist alles gut. Kaum drückst du –SF1, löst die Sicherung –FC1 aus. Die Leitungen im Kurzschlussweg haben zusammen <b>${String(p.R).replace('.', ',')}&nbsp;Ω</b>. Finde die Ursache und repariere den Plan.`,
    draw: (p) => sicherung(planBild(kurzFalsch(p.v), 'Fremder Stromlaufplan mit Kurzschluss')),
    asks: (p) => [
      {
        kind: 'choice', k: 'a) Was ist die Ursache?', a: p.v === 'null' ? 1 : 0,
        opts: ['Eine Leitung überbrückt die Leuchte –PF1.', 'Der Haltekontakt führt auf 0 V statt auf 24 V.', 'Die Leuchte –PF1 liegt parallel zum Magneten.', 'Der Taster –SF2 ist ein Öffner statt ein Schliesser.'],
        why: ['Neben –PF1 liegt keine Leitung von oben nach unten.', 'Der Haltekontakt liegt hier richtig an 24 V.', 'Parallel ist richtig: So haben beide 24 V.', 'Ein Öffner für AUS ist richtig.'],
      },
      {
        kind: 'choice', k: 'b) Warum löst die Sicherung aus?', a: 3,
        opts: ['Zwei Verbraucher liegen parallel, der Strom teilt sich auf.', 'Zwei Verbraucher liegen in Reihe, der Strom wird kleiner.', 'Im Stromweg fehlt die Sicherung, die Spannung steigt an.', 'Im Stromweg liegt kein Verbraucher, der Strom wird riesig.'],
        why: ['Parallele Verbraucher sind normal. Der Strom bleibt klein.', 'Ein kleiner Strom löst keine Sicherung aus.', 'Die Spannung bleibt 24 V. Die Sicherung reagiert auf den Strom.', undefined],
      },
      { k: 'c) Strom beim Kurzschluss (rechne mit 24 V)', unit: 'A', v: 24 / p.R },
      mitSicherung(schaltplan(kurzGut())),
    ],
    tipps: () => ['Suche einen Weg von 24 V nach 0 V, auf dem nur Kontakte und Leitungen liegen.', 'Drücke in Gedanken –SF1. –KF1 zieht an, beide Schliesser gehen zu. Welcher Weg wird frei?', 'Ohmsches Gesetz: I = U : R. Zwischen 24 V und 0 V gehört immer ein Verbraucher.'],
    loesung: (p) => [
      p.v === 'null' ? '–SF1 gedrückt, –KF1 zieht an, der Haltekontakt geht zu. Weg: 24 V, –SF1, Haltekontakt, 0 V. Kein Verbraucher dazwischen: Kurzschluss.' : '–SF1 gedrückt, –KF1 zieht an, der Schliesser 23–24 geht zu. Weg: 24 V, Kontakt, Leitung neben –PF1, 0 V. Kein Verbraucher dazwischen: Kurzschluss.',
      `I = U : R = 24 V : ${String(p.R).replace('.', ',')} Ω = <b>${Math.round(24 / p.R)} A</b>. Ein Relais braucht nur etwa 0,05 A. Darum schaltet die Sicherung sofort ab. (Ein echtes Netzteil begrenzt den Strom oft schon vorher.)`,
      p.v === 'null' ? 'Reparatur: Haltekontakt oben an 24 V, unten an den Punkt nach –SF1.' : 'Reparatur: Leitung neben –PF1 weg. Die Leuchte liegt oben am Magneten, unten an 0 V.',
      '<b>Warnung:</b> Nie eine stärkere Sicherung einsetzen oder sie überbrücken. Zuerst den Fehler beheben.',
    ],
    loesungsbild: () => sicherung(zustandsbild(kurzGut(), [{ druecke: ['–SF1'] }, { los: ['–SF1'] }], { titel: 'Repariert: Jeder Weg führt durch einen Verbraucher' })),
    erklaerung: (p) => ({
      test: 'Auf jedem Weg von 24 V nach 0 V liegt ein Verbraucher. Sonst ist es ein Kurzschluss.',
      lesen: ['<span style="color:#c8281e">Rot</span> = Weg des Kurzschlussstroms.', 'Die Sicherung –FC1 sitzt am Anfang der 24-V-Leitung.', '<span class="cV">Orange</span> = an 24 V.'],
      falle: erklFalle,
      schritte: [
        { cap: 'Falscher Plan, –SF1 gedrückt: Der rote Weg führt nur durch Kontakte von 24 V nach 0 V.', bild: () => kurzBild(p.v) },
        { cap: 'Repariert: Auf jedem Weg von 24 V nach 0 V liegt ein Verbraucher (Relais, Magnet oder Leuchte).', bild: () => sicherung(zustandsbild(kurzGut(), [{ druecke: ['–SF1'] }, { los: ['–SF1'] }])) },
      ],
    }),
  }),

  task<{ w: Pfad; b: number }>({
    id: 'ep44', karte: 'fehler', stufe: 3, familie: 'fehler', src: FK('589–590'),
    title: 'Fehlersuche mit dem Messgerät',
    gen: () => pick([{ w: 'relais', b: 2 }, { w: 'relais', b: 3 }, { w: 'relais', b: 4 }, { w: 'relais', b: 5 }, { w: 'relais', b: 6 }, { w: 'magnet', b: 1 }, { w: 'magnet', b: 2 }, { w: 'magnet', b: 3 }, { w: 'magnet', b: 4 }] as { w: Pfad; b: number }[]),
    text: (p) => `Ein Prägestempel fährt nicht mehr aus. Der Plan ist richtig, aber irgendwo ist ein <b>Unterbruch</b>. Eine zweite Person hält –SF1 gedrückt, der Zylinder ist eingefahren. Die Druckluft ist abgestellt. ${p.w === 'relais' ? 'Das Relais –KF1 klickt nicht.' : 'Das Relais –KF1 klickt, das Ventil schaltet aber nicht.'} Du misst die Spannung an den Punkten 1 bis ${PUNKTE[p.w].length}, immer gegen 0 V (untere Leitung im Plan).<br><b>Warnung:</b> Mit Druckluft könnte der Stempel beim Messen plötzlich ausfahren.`,
    draw: (p) => messBild(p.w, p.b, { ohneTabelle: true }),
    asks: (p) => {
      const h = HEIL[p.w], n = PUNKTE[p.w].length;
      const bis = [h - 2, h - 1, h, n];
      return [
        {
          kind: 'choice', k: 'a) Alles heil und –SF1 gedrückt: Welche Punkte müssen 24 V haben?', a: 2,
          opts: bis.map((x) => (x === 1 ? 'Nur Punkt 1' : `Punkt 1 bis ${x}`)),
          why: bis.map((x) => (x === h ? undefined : x < h ? `Bis zum Verbraucher liegen alle Punkte an 24 V, auch Punkt ${h}.` : `Punkt ${n} liegt hinter dem Verbraucher direkt an 0 V.`)),
        },
        { kind: 'fehlerbild', k: 'b) Das sind deine Messwerte. Tippe die Stelle mit dem Unterbruch an', basis: () => messBild(p.w, p.b), korrigiert: () => messBild(p.w, null), stellen: bruchStellen(p.w, p.b) },
        {
          kind: 'choice', k: 'c) Eine Messspitze liegt direkt vor dem Unterbruch, die andere direkt dahinter. –SF1 ist gedrückt. Was zeigt das Messgerät?', a: 1,
          opts: ['0 V', '24 V', '12 V'],
          why: ['0 V misst du an einer heilen Leitung. Beide Seiten liegen dann gleich hoch.', undefined, 'Es gibt hier keine zwei gleichen Verbraucher in Reihe, die sich 24 V teilen.'],
        },
      ];
    },
    tipps: (p) => ['Geh von oben nach unten. Bis zum Unterbruch misst du 24 V.', p.b === PUNKTE[p.w].length ? 'Schau den letzten Punkt an. Welche Spannung müsste er hinter dem Verbraucher haben?' : 'Zwischen dem letzten Punkt mit 24 V und dem ersten Punkt mit 0 V liegt etwas. Darf dort Spannung abfallen?', p.b === HEIL[p.w] ? 'Die Werte sehen normal aus. Was bleibt dann noch übrig?' : p.b > HEIL[p.w] ? 'Der Verbraucher ist heil. Ist auch der Weg danach bis zu 0 V heil?' : 'An einem geschlossenen Kontakt oder einer heilen Leitung fällt keine Spannung ab.'],
    loesung: (p) => {
      const h = HEIL[p.w], n = PUNKTE[p.w].length, teil = p.w === 'relais' ? 'Spule –KF1' : 'Spule von –MB1';
      return [
        'Eine Messspitze bleibt an 0 V, mit der anderen gehst du von Punkt zu Punkt.',
        `Im heilen Pfad liegen an den Punkten 1 bis ${h} überall 24&nbsp;V. An der ${teil} fällt die ganze Spannung ab. Punkt ${n} hat 0&nbsp;V.`,
        p.b === h ? `Gemessen: genau diese Werte. Vor und nach der Spule stimmt alles. Trotzdem zieht sie nicht an: Die Wicklung ist unterbrochen. Teil ersetzen.`
          : p.b === n ? `Gemessen: Auch Punkt ${n} hat 24 V. Es fliesst kein Strom, darum fällt an der Spule nichts ab. Der Unterbruch liegt zwischen Punkt ${n} und 0 V.`
            : `Gemessen: Punkt ${p.b} hat 24 V, Punkt ${p.b + 1} hat 0 V. Der Unterbruch liegt dazwischen.`,
        'Kontrolle: Über dem Unterbruch liegt die ganze Spannung. Davor 24 V, dahinter 0 V, das Messgerät zeigt 24 V.',
        '<b>Warnung:</b> Vor dem Reparieren auch den Strom abschalten. Die Druckluft erst wieder einschalten, wenn niemand mehr am Stempel arbeitet.',
      ];
    },
    loesungsbild: (p) => messBild(p.w, p.b, { loesung: true }),
    erklaerung: (p) => ({
      lesen: ['Blaue Zahlen = Messpunkte. Die Tabelle zeigt die Spannung gegen 0 V.', '<span class="cV">Orange</span> = an 24 V. Rotes Kreuz = Unterbruch.', '–SF1 ist gedrückt gezeichnet.'],
      alltag: 'Ein Gartenschlauch ist verstopft: Bis zur Stelle ist Druck da, dahinter kommt nichts. So suchst du auch den Unterbruch.',
      test: 'Messpunkte der Reihe nach durchgehen. Bis zum Verbraucher 24 V, dahinter 0 V. Die erste Abweichung zeigt den Fehler. Stimmen alle Werte, ist die Spule selbst unterbrochen.',
      falle: 'Aus «24 V am Verbraucher» schliessen, dass alles gut ist. Prüfe auch den Punkt dahinter: Dort müssen 0 V sein.',
      schritte: [
        { cap: 'So sieht es im heilen Pfad aus: 24\u00a0V bis zum Verbraucher, dahinter 0\u00a0V.', bild: () => messBild(p.w, null, { loesung: true }) },
        { cap: 'So misst du mit dem Unterbruch: Orange reicht bis zum roten Kreuz.', bild: () => messBild(p.w, p.b, { loesung: true }) },
      ],
    }),
  }),
];
