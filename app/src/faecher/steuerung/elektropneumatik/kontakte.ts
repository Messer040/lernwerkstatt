// Karte «Kontakte, Relais, Schaltzeichen», ep2–ep12. Anleitung: docs/SCHALTPLAN.md.
// Referenz: TB S. 429 (Betätigung mit Vorsteuerung), S. 446 (Schaltzeichen), S. 447 (Anschlusszahlen, Kontakttabelle), S. 448 (Kennbuchstaben); FK S. 579–581.
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { mischen, pick } from '../../../core/zahl';
import { task, type ChoiceAsk, type Fehler, type NumAsk, type Task, type TippStelle } from '../../../core/types';
import * as Y from '../pneumatik/symbole';
import { planBild, schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import { zeichneTeil, type Bildzustand, type TKontakt, type Teil } from '../schaltung/teile';

type S = SVGSVGElement;
type Attr = Record<string, string | number>;
type Art = 's' | 'o';
type Bet = NonNullable<TKontakt['bet']>;

// ---------- Hilfen ----------

/** Auswahlfrage. Die erste Antwort ist richtig, die Seite mischt die Reihenfolge selbst. */
const wahl = (k: string, richtig: string, ...falsch: [string, string][]): ChoiceAsk => ({ kind: 'choice', k, opts: [richtig, ...falsch.map((f) => f[0])], a: 0, why: [undefined, ...falsch.map((f) => f[1])] });
const ABCD = ['A', 'B', 'C', 'D'];
/** Frage nach einem der Bilder A–D. */
const zeichen = (k: string, richtig: number, why: (i: number) => string): ChoiceAsk => ({ kind: 'choice', k, opts: ABCD.map((b) => `Zeichen ${b}`), a: richtig, why: ABCD.map((_, i) => (i === richtig ? undefined : why(i))) });
/** Klemmenzahl eintippen. */
const klemme = (k: string, v: number): NumAsk => ({ k, unit: '', v, exakt: true, d: 0 });

const D = { stroke: C.INK, 'stroke-width': 2 };
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: Attr = {}) => line(s, x1, y1, x2, y2, { ...D, ...o });
const T = (s: S, x: number, y: number, t: string, o: Attr = {}) => txt(s, x, y, t, { 'font-size': 20, 'font-weight': 600, ...o });
const MITTE = { 'text-anchor': 'middle' };

/** Zeichnet vergrössert: Der Punkt (0, 0) der Gruppe liegt bei (x, y). */
function gross(s: S, x: number, y: number, k: number, zeichne: (g: S) => void) {
  const g = el('g', { transform: `translate(${x} ${y}) scale(${k})`, 'data-mid': s.getAttribute('data-mid') ?? '' });
  zeichne(g as unknown as S);
  s.append(g);
}
/** Kontakt in Ruhestellung, mit pfeil in Grundstellung betätigt (Doppelpfeil, TB S. 446). Zahlen etwas höher als im Plan, damit sie den Kontakt nicht berühren. */
function kontakt(s: S, x: number, y: number, art: Art, o: { bet?: Bet; n?: string; nr?: [string, string]; pfeil?: boolean } = {}) {
  zeichneTeil(s, { t: 'kontakt', n: o.n ?? '', x, y, art, bet: o.bet ?? 'relais', betaetigt: o.pfeil }, o.pfeil ? {} : { betaetigt: new Set() });
  o.nr?.forEach((z, i) => T(s, x + 5, i ? y + 62 : y + 6, z, { 'font-size': 16, 'font-weight': 400 }));
}
/**
 * Kontakt in Ausgangsstellung betätigt, wie TB S. 446: Ein betätigter Schliesser ist geschlossen und hat das Bild eines Öffners mit Doppelpfeil,
 * ein betätigter Öffner ist offen. Die Art verraten nur die Anschlusszahlen.
 */
const kontaktBetaetigt = (s: S, x: number, y: number, art: Art, bet: Bet, n: string) => kontakt(s, x, y, art, { bet, n, nr: NR[art], pfeil: true });
const NR: Record<Art, [string, string]> = { s: ['3', '4'], o: ['1', '2'] };

/** Wechsler (Umschaltglied) senkrecht, gemeinsamer Anschluss unten bei (x, y + 60). Links oben Öffnerseite 2, rechts oben Schliesserseite 4. */
function wechsler(s: S, x: number, y: number, o: { nr?: boolean; an?: boolean } = {}) {
  L(s, x, y + 44, x, y + 60);
  L(s, x - 20, y, x - 20, y + 16); L(s, x - 20, y + 16, x - 8, y + 16);
  L(s, x + 14, y, x + 14, y + 16);
  if (o.an) L(s, x, y + 44, x + 15, y + 13); else L(s, x, y + 44, x - 13, y + 11);
  if (o.nr) { T(s, x - 26, y + 12, '2', { 'font-size': 18, 'text-anchor': 'end', 'font-weight': 400 }); T(s, x + 19, y + 12, '4', { 'font-size': 18, 'font-weight': 400 }); T(s, x + 5, y + 60, '1', { 'font-size': 18, 'font-weight': 400 }); }
}
const feld = (s: S, i: number, h: number) => {
  if (i) L(s, i * 160, 14, i * 160, h - 14, { stroke: '#c9d1da', 'stroke-width': 1.5 });
  T(s, i * 160 + 14, 32, ABCD[i], { 'font-size': 24, 'font-weight': 700, fill: C.L });
};

// ---------- ep2: Kontaktarten ----------

type K4 = 's' | 'o' | 'w' | 'z';
const K4_NAME: Record<K4, string> = { s: 'Schliesser', o: 'Öffner', w: 'Wechsler', z: 'Schliesser verzögert' };
const K4_WARUM: Record<K4, string> = {
  s: 'Das ist ein Schliesser: in Ruhe offen, betätigt geschlossen.',
  o: 'Das ist ein Öffner: in Ruhe geschlossen, betätigt offen.',
  w: 'Das ist ein Wechsler: Ein gemeinsamer Anschluss schaltet von einem Kontakt auf den anderen.',
  z: 'Das ist ein verzögerter Schliesser. Der Fallschirm bedeutet: Er schaltet später.',
};
function kontaktReihe(r: K4[], namen: boolean): S {
  const h = namen ? 190 : 165, s = blatt(h, 'Vier Kontakte von Relais');
  r.forEach((k, i) => {
    feld(s, i, h);
    gross(s, i * 160 + 86, 44, 1.6, (g) => (k === 'w' ? wechsler(g, 0, 0) : kontakt(g, 0, 0, k === 'o' ? 'o' : 's', { bet: k === 'z' ? 'zeit' : 'relais' })));
    if (namen) T(s, i * 160 + 80, 172, k === 'z' ? 'S. verzögert' : K4_NAME[k], { ...MITTE, 'font-size': 21 });
  });
  return s;
}

// ---------- ep3: Betätigungen ----------

type Handlung = 'taster' | 'schalter' | 'rolle' | 'sensor' | 'notaus';
const BET_WARUM: Record<Handlung, string> = {
  taster: 'Das ist ein Taster: Er wird gedrückt und federt zurück.',
  schalter: 'Das ist ein Schalter: Die Kerbe in der Wirklinie ist die Raste.',
  rolle: 'Der Kreis ist eine Rolle. Ein Maschinenteil fährt darauf.',
  sensor: 'Die Raute ist ein Sensor (Näherungsschalter). Er arbeitet berührungslos.',
  notaus: 'Das ist ein NOT-AUS: Öffner mit Raste. Dazu gehört der Kreis mit Pfeil.',
};
const BET_SATZ: Record<Handlung, string[]> = {
  taster: ['Du drückst kurz. Nach dem Loslassen stellt eine Feder den Kontakt zurück.', 'Der Kontakt ist nur geschlossen, solange dein Finger drückt.'],
  schalter: ['Du schaltest das Licht der Maschine ein. Der Kontakt bleibt auch nach dem Loslassen zu.', 'Der Kontakt rastet ein und schliesst den Stromkreis dauernd.'],
  rolle: ['Ein Nocken am Maschinentisch fährt auf den Kontakt und drückt ihn mechanisch.', 'Die Kolbenstange berührt den Kontakt in der Endlage und drückt ihn.'],
  sensor: ['Der Kontakt schaltet, sobald ein Werkstück nahe kommt. Nichts berührt ihn.', 'Der Kontakt erkennt den Kolben durch das Zylinderrohr, ohne Berührung.'],
  notaus: ['Bei Gefahr schlägst du darauf. Der Stromkreis wird unterbrochen und bleibt unterbrochen.', 'Der Kontakt öffnet beim Drücken und rastet offen ein.'],
};
const BET_KURZ: Record<Handlung, string> = { taster: 'Taster', schalter: 'Schalter', rolle: 'Rolle', sensor: 'Sensor', notaus: 'NOT-AUS' };
function betReihe(r: Handlung[], namen = false): S {
  const h = namen ? 190 : 165, s = blatt(h, 'Vier Kontakte mit verschiedener Betätigung');
  r.forEach((b, i) => {
    feld(s, i, h);
    gross(s, i * 160 + 102, 44, 1.6, (g) => kontakt(g, 0, 0, b === 'notaus' ? 'o' : 's', { bet: b }));
    if (namen) T(s, i * 160 + 80, 172, BET_KURZ[b], { ...MITTE, 'font-size': 21 });
  });
  return s;
}

// ---------- ep4: Doppelpfeil ----------

function endlageBild(p: { art: Art; bet: Bet }, aus: boolean): S {
  const s = blatt(190, aus ? 'Zylinder ausgefahren, –BG1 nicht betätigt' : 'Zylinder eingefahren, daneben der Kontakt –BG1');
  zeichneTeil(s, { t: 'zyl', n: '–MM1', x: 74, y: 80, bg: ['–BG1', '–BG2'] }, { zyl: { '–MM1': aus ? 1 : 0 } });
  L(s, 372, 20, 372, 170, { stroke: '#c9d1da', 'stroke-width': 1.5 });
  gross(s, 545, 48, 1.5, (g) => (aus ? kontakt(g, 0, 0, p.art, { bet: p.bet, n: '–BG1', nr: NR[p.art] }) : kontaktBetaetigt(g, 0, 0, p.art, p.bet, '–BG1')));
  return s;
}

// ---------- ep5: Anschlusszahlen ----------

interface P5 { arten: Art[]; zeit: boolean; frage: [number, number]; ord: number; lese: Art }
const zahlen = (i: number, a: Art, zeit: boolean): [number, number] => { const z = 10 * (i + 1), f = (a === 's' ? 3 : 1) + (zeit ? 4 : 0); return [z + f, z + f + 1]; };
const ZIFFER = (a: Art, zeit: boolean) => ((a === 's' ? (zeit ? '7–8' : '3–4') : zeit ? '5–6' : '1–2').replace('–', '\u2060–\u2060')); // nicht umbrechen
function relaisBild(p: P5, fertig: boolean): S {
  const s = blatt(230, p.zeit ? 'Zeitrelais mit vier Kontakten' : 'Relais mit vier Kontakten');
  gross(s, 0, 50, 1.4, (g) => {
    zeichneTeil(g, { t: 'last', n: '–KF1', x: 88, y: 20, art: p.zeit ? 'zeit' : 'relais' });
    T(g, 94, 30, 'A1', { 'font-size': 17, 'font-weight': 400 }); T(g, 94, 80, 'A2', { 'font-size': 17, 'font-weight': 400 });
    const X = (i: number) => 176 + i * 80;
    // Wirklinie: ein Anker betätigt alle Kontakte gleichzeitig
    L(g, 106, 52, X(3) + (p.arten[3] === 's' ? -5 : 6), 52, { 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
    if (p.zeit) g.append(el('path', { d: 'M136,43 A10,10 0 0 0 136,61', fill: 'none', ...D }));
    p.arten.forEach((a, i) => {
      kontakt(g, X(i), 20, a);
      const nr = zahlen(i, a, p.zeit), j = p.frage.indexOf(i), leer = j >= 0 && !fertig, f: Attr = j >= 0 ? { fill: C.V, 'font-weight': 700 } : { 'font-weight': 400 };
      T(g, X(i) + 5, 26, leer ? 'ac'[j] : String(nr[0]), { 'font-size': 17, ...f });
      T(g, X(i) + 5, 82, leer ? 'bd'[j] : String(nr[1]), { 'font-size': 17, ...f });
    });
  });
  return s;
}

// ---------- ep6: Zwei Stromkreise ----------

function zweiKreise(o: { an?: boolean; motor: string; dritter?: Art } = { motor: '–MA1' }): S {
  const s = blatt(330, 'Stromkreis mit 24 V und Stromkreis mit 230 V'), an = !!o.an, f: Attr = an ? { stroke: C.V, 'stroke-width': 2.4 } : {};
  const z: Bildzustand = an ? { betaetigt: new Set(['–SF1', '–KF1']), last: new Set(['–KF1']) } : {};
  const schiene = (x: number, x2: number, y: number, n: string) => { L(s, x, y, x2, y); s.append(el('circle', { cx: x - 4, cy: y, r: 4, fill: '#fff', ...D })); T(s, x - 12, y + 6, n, { 'font-size': 18, 'text-anchor': 'end' }); };
  schiene(80, 250, 50, '+24 V'); schiene(80, 250, 290, '0 V');
  schiene(420, 600, 50, '230 V'); schiene(420, 600, 290, 'N');
  L(s, 190, 50, 190, 75, f); L(s, 190, 135, 190, 195, f); L(s, 190, 255, 190, 290, f);
  L(s, 540, 50, 540, 75, f); L(s, 540, 135, 540, 203, f); L(s, 540, 257, 540, 290, f);
  zeichneTeil(s, { t: 'kontakt', n: '–SF1', x: 190, y: 75, art: 's' }, z);
  zeichneTeil(s, { t: 'last', n: '–KF1', x: 190, y: 195, art: 'relais' }, z);
  T(s, 197, 206, 'A1', { 'font-size': 18, 'font-weight': 400 }); T(s, 197, 254, 'A2', { 'font-size': 18, 'font-weight': 400 });
  zeichneTeil(s, { t: 'kontakt', n: '–KF1', x: 540, y: 75, art: 's', bet: 'relais', nr: ['13', '14'] }, z);
  s.append(el('circle', { cx: 540, cy: 230, r: 27, fill: an ? '#fdf1e8' : '#fff', ...D }));
  T(s, 540, 227, 'M', { ...MITTE, 'font-size': 20 }); T(s, 540, 247, '1 ~', { ...MITTE, 'font-size': 18 });
  T(s, 502, 236, o.motor, { 'font-size': 18, 'text-anchor': 'end' });
  T(s, 165, 22, 'Steuerstromkreis', { ...MITTE, 'font-size': 18, fill: C.GRAU }); T(s, 510, 22, 'Hauptstromkreis', { ...MITTE, 'font-size': 18, fill: C.GRAU });
  L(s, 315, 14, 315, 316, { stroke: '#c9d1da', 'stroke-width': 1.5 });
  return s;
}

// ---------- ep7: Kontakttabelle ----------

interface P7 { wer: [1 | 2, 1 | 2, 1 | 2]; arten: [Art, Art, Art]; fremd: number; seite: Art }
const X7 = [100, 215, 340, 450, 550];
function tabellenPlan(p: P7): PlanDef {
  const lasten = [{ n: '–PF1', art: 'leuchte' }, { n: '–PF2', art: 'leuchte' }, { n: '–MB1', art: 'magnet' }] as const, zahl = { 1: 0, 2: 0 };
  const kontakte = p.wer.map((w, i): Teil => { const nr = zahlen(zahl[w]++, p.arten[i], false); return { t: 'kontakt', n: `–KF${w}`, id: `k${i}`, x: X7[i + 2], y: 75, art: p.arten[i], bet: 'relais', nr: [String(nr[0]), String(nr[1])] }; });
  return {
    hoehe: 440, faelle: [],
    teile: [
      { t: 'netz', x: 76, x2: 610, yo: 45, yu: 285, pfade: X7 },
      { t: 'kontakt', n: '–SF1', x: X7[0], y: 75, art: 's', nr: ['3', '4'] }, { t: 'last', n: '–KF1', x: X7[0], y: 190, art: 'relais' },
      { t: 'kontakt', n: '–SF2', x: X7[1], y: 75, art: 's', nr: ['3', '4'] }, { t: 'last', n: '–KF2', x: X7[1], y: 190, art: 'relais' },
      ...kontakte, ...lasten.map((l, i): Teil => ({ t: 'last', ...l, x: X7[i + 2], y: 190 })),
    ],
    soll: ['+ > –SF1.o', '–SF1.u > –KF1.o', '–KF1.u > -', '+ > –SF2.o', '–SF2.u > –KF2.o', '–KF2.u > -', ...lasten.flatMap((l, i) => [`+ > k${i}.o`, `k${i}.u > ${l.n}.o`, `${l.n}.u > -`])],
  };
}
const eintraege = (p: P7, r: 1 | 2, a: Art) => p.wer.flatMap((w, i) => (w === r && p.arten[i] === a ? [i + 3] : []));
const pfadText = (x: number[]) => (x.length ? x.join(' und ') : 'leer');
function tabellenBild(p: P7, voll: boolean): S {
  const s = planBild(tabellenPlan(p), 'Stromlaufplan mit Kontakttabellen');
  ([1, 2] as const).forEach((r) => {
    const x = X7[r - 1], y = 360;
    L(s, x, 300, x, 425); L(s, x - 42, y, x + 42, y);
    gross(s, x - 26, 308, 0.75, (g) => kontakt(g, 0, 0, 'o')); gross(s, x + 26, 308, 0.75, (g) => kontakt(g, 0, 0, 's'));
    (['o', 's'] as const).forEach((a) => {
      const e = eintraege(p, r, a), X = x + (a === 'o' ? -22 : 22);
      if (!voll) T(s, X, y + 34, '?', { ...MITTE, 'font-size': 24, fill: C.V });
      else (e.length ? e.map(String) : ['–']).forEach((t, i) => T(s, X, y + 26 + i * 24, t, { ...MITTE, fill: C.V }));
    });
  });
  T(s, 300, 378, 'Kontakttabellen', { 'font-size': 18, fill: C.GRAU }); T(s, 300, 402, 'von –KF1 und –KF2', { 'font-size': 18, fill: C.GRAU });
  return s;
}

// ---------- ep8: Kennzeichen ----------

type Kb = 'SF' | 'BG' | 'KF' | 'MB' | 'PF' | 'QM' | 'MM';
const KB: Record<Kb, { sache: string; nahe: Kb[] }> = {
  SF: { sache: 'Taster', nahe: ['BG', 'KF', 'QM'] }, BG: { sache: 'Näherungsschalter (Sensor)', nahe: ['SF', 'KF', 'MB'] },
  KF: { sache: 'Relais', nahe: ['MB', 'SF', 'QM'] }, MB: { sache: 'Ventilmagnet', nahe: ['MM', 'QM', 'KF'] },
  PF: { sache: 'Meldeleuchte', nahe: ['SF', 'KF', 'MB'] }, QM: { sache: 'Wegeventil', nahe: ['MM', 'MB', 'KF'] }, MM: { sache: 'Zylinder', nahe: ['MB', 'QM', 'BG'] },
};
const KB_REIHE: Kb[] = ['SF', 'BG', 'KF', 'MB', 'PF', 'QM', 'MM'];
/** Klebestation. namen: fertige Kennzeichen, sonst Buchstaben a–g. */
function klebeplan(buchst: Record<Kb, string>): PlanDef {
  const b = buchst;
  return {
    hoehe: 560, faelle: [],
    teile: [
      { t: 'zyl', n: b.MM, x: 130, y: 40 },
      { t: 'ventil', n: b.QM, x: 130, y: 150, art: '5/2', links: 'magnet', rechts: 'feder', mb: [b.MB] },
      { t: 'quelle', x: 130, x2: 230, y: 240 },
      { t: 'netz', x: 90, x2: 580, yo: 300, yu: 530, pfade: [170, 340, 510] },
      { t: 'kontakt', n: b.SF, x: 170, y: 330, art: 's' }, { t: 'last', n: b.KF, id: 'spule', x: 170, y: 440, art: 'relais' },
      { t: 'kontakt', n: b.KF, id: 'k1', x: 340, y: 330, art: 's', bet: 'relais' }, { t: 'last', n: b.MB, id: 'mag', x: 340, y: 440, art: 'magnet' },
      { t: 'kontakt', n: b.BG, x: 510, y: 330, art: 's', bet: 'sensor' }, { t: 'last', n: b.PF, x: 510, y: 440, art: 'leuchte' },
    ],
    soll: ['P > ' + b.QM + '.1', `${b.QM}.4 > ${b.MM}.A`, `${b.QM}.2 > ${b.MM}.B`, `+ > ${b.SF}.o`, `${b.SF}.u > spule.o`, 'spule.u > -', '+ > k1.o', 'k1.u > mag.o', 'mag.u > -', `+ > ${b.BG}.o`, `${b.BG}.u > ${b.PF}.o`, `${b.PF}.u > -`],
  };
}
const KB_NAMEN = Object.fromEntries(KB_REIHE.map((k) => [k, `–${k}1`])) as Record<Kb, string>;

// ---------- ep9: Magnetventil ----------

interface P9 { bi: boolean; vor: boolean }
/** an: Ventil steht in Stellung a. strom: –MB1 hat Strom. Schrägstrich im Magneten wie TB S. 429, 448: aussen unten nach innen oben. */
function magnetventil(p: P9, an: boolean, strom = an): S {
  const s = blatt(240, `5/2-Magnetventil ${p.bi ? 'mit zwei Magneten' : 'mit Magnet und Rückstellfeder'}`);
  gross(s, 190, 60, 1.4, (g) => {
    const bw = 80, n = 2 * bw;
    Y.ventil(g, 0, 0, { art: '5/2', bw, h: 44, entlueft: true, stummel: 14, rechts: p.bi ? null : 'feder', aktiv: an ? 0 : 1 });
    const seite = (x: number, d: 1 | -1, name: string, heiss: boolean) => {
      const X = (a: number) => x + d * a, box = (a: number, b: number) => g.append(el('rect', { x: Math.min(X(a), X(b)), y: 22, width: b - a, height: 22, fill: heiss ? '#fdf1e8' : '#fff', ...D }));
      const m = p.vor ? 20 : 0;
      if (p.vor) { box(0, 20); g.append(el('polygon', { points: `${X(18)},24 ${X(18)},42 ${X(4)},33`, fill: '#fff', ...D })); }
      box(m, m + 26); L(g, X(m + 20), 44, X(m + 6), 22);
      // Handhilfsbetätigung: Druckstift von Hand
      L(g, x, 8, X(18), 8); L(g, x, 14, X(18), 14); L(g, X(18), 2, X(18), 20);
      T(g, X(p.vor ? 31 : 32), 62, name, { ...MITTE, 'font-size': 16 });
    };
    seite(0, -1, '–MB1', strom);
    if (p.bi) seite(n, 1, '–MB2', false);
    const zahl = (x: number, y: number, t: string, ende = false) => T(g, x, y, t, { 'font-size': 15, 'font-weight': 400, ...(ende ? { 'text-anchor': 'end' } : {}) });
    zahl(bw * 1.2 + 4, -4, '4'); zahl(bw * 1.8 + 4, -4, '2'); zahl(bw * 1.2 - 9, 60, '5', true); zahl(bw * 1.5 + 4, 62, '1'); zahl(bw * 1.8 + 9, 60, '3');
    T(g, bw / 2, -6, 'a', { ...MITTE, 'font-size': 16, fill: C.L }); T(g, bw * 1.5, -6, 'b', { ...MITTE, 'font-size': 16, fill: C.L });
  });
  return s;
}

// ---------- ep10: Meldeleuchten ----------

/** Sensor –BG1 (nur ein Schliesser), Relais, zwei Leuchten. erstAus: –PF1 leuchtet ohne Werkstück. */
export const meldeleuchten = (erstAus: boolean): PlanDef => {
  const a1: Art = erstAus ? 'o' : 's', a2: Art = erstAus ? 's' : 'o';
  const platz = (teil: string, name: string, ord: number, r: Art) => ({
    teil, name, richtig: r,
    optionen: (['s', 'o'] as const).map((a) => ({
      id: a, label: `${a === 's' ? 'Schliesser' : 'Öffner'} ${zahlen(ord, a, false).join('–')}`, aendert: { art: a, nr: zahlen(ord, a, false).map(String) },
      msg: a === 's' ? 'Ein Schliesser ist offen, solange das Relais keinen Strom hat.' : 'Ein Öffner ist geschlossen, solange das Relais keinen Strom hat.',
    })),
    warum: r === 's' ? 'Schliesser: Die Leuchte brennt erst, wenn das Relais angezogen hat.' : 'Öffner: Die Leuchte brennt, solange das Relais abgefallen ist.',
  });
  const aus = { '–PF1': erstAus ? 1 : 0, '–PF2': erstAus ? 0 : 1 } as Record<string, 0 | 1>, ein = { '–PF1': erstAus ? 0 : 1, '–PF2': erstAus ? 1 : 0 } as Record<string, 0 | 1>;
  return {
    hoehe: 320,
    teile: [
      { t: 'netz', x: 90, x2: 590, yo: 45, yu: 290, pfade: [190, 370, 540] },
      { t: 'kontakt', n: '–BG1', x: 190, y: 75, art: 's', bet: 'sensor' }, { t: 'last', n: '–KF1', x: 190, y: 195, art: 'relais' },
      { t: 'kontakt', n: '–KF1', id: 'k1', x: 370, y: 75, art: a1, bet: 'relais', nr: zahlen(0, a1, false).map(String) as [string, string] }, { t: 'last', n: '–PF1', x: 370, y: 195, art: 'leuchte' },
      { t: 'kontakt', n: '–KF1', id: 'k2', x: 540, y: 75, art: a2, bet: 'relais', nr: zahlen(1, a2, false).map(String) as [string, string] }, { t: 'last', n: '–PF2', x: 540, y: 195, art: 'leuchte' },
    ],
    fest: ['–BG1.o > +', '–KF1.u > -', '–PF1.u > -', '–PF2.u > -'],
    plaetze: [platz('k1', '1. Kontakt von –KF1 (Pfad 2)', 0, a1), platz('k2', '2. Kontakt von –KF1 (Pfad 3)', 1, a2)],
    soll: [
      ['–BG1.u > –KF1.o', 'Der Sensor schaltet nur die Spule. Das ist seine einzige Last.'],
      ['k1.o > +', 'Der erste Kontakt braucht 24 V.'], ['k1.u > –PF1.o', 'Der erste Kontakt schaltet die Leuchte –PF1.'],
      ['k2.o > +', 'Der zweite Kontakt braucht auch 24 V.'], ['k2.u > –PF2.o', 'Der zweite Kontakt schaltet die Leuchte –PF2.'],
    ],
    faelle: [{ name: 'Kein Werkstück', schritte: [{ dann: aus }] }, { name: 'Werkstück liegt auf', schritte: [{ druecke: ['–BG1'], dann: ein }, { los: ['–BG1'], dann: aus }] }],
  };
};

// ---------- ep11: Zeichenregeln ----------

type F11 = 'name' | 'pfad' | 'ziffer' | 'kenn';
const F11_ALLE: F11[] = ['name', 'pfad', 'ziffer', 'kenn'];
const F11_TEXT: Record<F11, string> = {
  name: 'Der Kontakt über dem Magneten –MB1 heisst –KF3, aber es gibt keine Spule –KF3. Kontakt und Spule tragen den gleichen Namen: –KF1.',
  pfad: 'Strompfade zählt man von links nach rechts: 1, 2, 3, 4.',
  ziffer: 'Der Kontakt über der Leuchte ist ein Schliesser. Er endet auf 3 und 4, also 13–14.',
  kenn: 'Die Leuchte heisst –PF1. MB ist das Kennzeichen für einen Ventilmagneten.',
};
const GRUENDE = ['Kontakt und Spule heissen verschieden', 'Pfade falsch nummeriert', 'Funktionsziffern passen nicht', 'Kennbuchstaben passen nicht', 'An der falschen Schiene'];
const X11 = [130, 270, 410, 550];
function regelplan(f: F11[]): S {
  const hat = (x: F11) => f.includes(x), pf = hat('pfad') ? [X11[0], X11[1], X11[3], X11[2]] : X11, leuchte = hat('kenn') ? '–MB2' : '–PF1', k3 = hat('name') ? '–KF3' : '–KF1';
  return planBild({
    hoehe: 320, faelle: [], titel: 'Stromlaufplan zum Prüfen',
    teile: [
      { t: 'netz', x: 80, x2: 610, yo: 48, yu: 295, pfade: pf },
      { t: 'kontakt', n: '–SF1', x: X11[0], y: 78, art: 's', nr: ['3', '4'] }, { t: 'last', n: '–KF1', id: 'l1', x: X11[0], y: 200, art: 'relais' },
      { t: 'kontakt', n: '–SF2', x: X11[1], y: 78, art: 'o', nr: ['1', '2'] }, { t: 'last', n: '–KF2', id: 'l2', x: X11[1], y: 200, art: 'relais' },
      { t: 'kontakt', n: k3, id: 'k3', x: X11[2], y: 78, art: 's', bet: 'relais', nr: ['13', '14'] }, { t: 'last', n: '–MB1', id: 'l3', x: X11[2], y: 200, art: 'magnet' },
      { t: 'kontakt', n: '–KF2', id: 'k4', x: X11[3], y: 78, art: 's', bet: 'relais', nr: hat('ziffer') ? ['11', '12'] : ['13', '14'] }, { t: 'last', n: leuchte, id: 'l4', x: X11[3], y: 200, art: 'leuchte' },
    ],
    soll: ['–SF1.o > +', '–SF1.u > l1.o', 'l1.u > -', '–SF2.o > +', '–SF2.u > l2.o', 'l2.u > -', 'k3.o > +', 'k3.u > l3.o', 'l3.u > -', 'k4.o > +', 'k4.u > l4.o', 'l4.u > -'],
  });
}
function regelStellen(f: F11[]): TippStelle[] {
  const x = X11, st = (id: string, name: string, X: number, y: number, gut: string, art?: F11, x2?: number): TippStelle => {
    const falsch = !!art && f.includes(art);
    return { id, name, x: X, y, ...(x2 ? { x2, y2: y } : {}), r: 24, msg: falsch ? F11_TEXT[art] : gut, ...(falsch ? { fehler: true, grund: F11_ALLE.indexOf(art) } : {}) };
  };
  return [
    st('p12', 'Nummern der Pfade links', x[0], 30, 'Von links nach rechts gezählt: richtig.', undefined, x[1]),
    st('p34', 'Nummern der Pfade rechts', x[2], 30, 'Von links nach rechts gezählt: richtig.', 'pfad', x[3]),
    st('z1', 'Zahlen am Taster –SF1', x[0] + 12, 114, '3–4 gehört zum Schliesser: richtig.'),
    st('z2', 'Zahlen am Taster –SF2', x[1] + 12, 114, '1–2 gehört zum Öffner: richtig.'),
    st('n3', 'Name am Kontakt über dem Magneten', x[2] - 44, 112, 'Der Kontakt heisst gleich wie seine Spule: richtig.', 'name'),
    st('z4', 'Zahlen am Kontakt über der Leuchte', x[3] + 12, 108, '13–14 gehört zum Schliesser: richtig.', 'ziffer'),
    st('n4', 'Name am Kontakt über der Leuchte', x[3] - 44, 112, 'Zur Spule –KF2 gehört ein Kontakt –KF2: richtig.'),
    st('m', 'Name am Magneten', x[2] - 44, 230, 'MB steht für den Ventilmagneten: richtig.'),
    st('l', 'Name an der Leuchte', x[3] - 44, 230, 'PF steht für die Meldeleuchte: richtig.', 'kenn'),
    st('r2', 'Name an der Spule unter –SF2', x[1] - 44, 230, 'KF steht für das Relais: richtig.'),
  ];
}

// ---------- ep12: Drahtbruch ----------

const entwurfA: PlanDef = {
  hoehe: 440, faelle: [],
  teile: [
    { t: 'netz', x: 76, x2: 200, yo: 70, yu: 400 },
    { t: 'kontakt', n: '–SF1', x: 160, y: 95, art: 's' }, { t: 'kontakt', n: '–BG1', x: 160, y: 190, art: 'o', bet: 'rolle' }, { t: 'last', n: '–KF1', x: 160, y: 310, art: 'relais' },
  ],
  soll: ['–SF1.o > +', '–SF1.u > –BG1.o', '–BG1.u > –KF1.o', '–KF1.u > -'],
};
const entwurfB: PlanDef = {
  hoehe: 440, faelle: [],
  teile: [
    { t: 'netz', x: 330, x2: 610, yo: 70, yu: 400 },
    { t: 'kontakt', n: '–SF1', x: 420, y: 95, art: 's' }, { t: 'kontakt', n: '–KF2', id: 'k', x: 420, y: 190, art: 'o', bet: 'relais' }, { t: 'last', n: '–KF1', x: 420, y: 310, art: 'relais' },
    { t: 'kontakt', n: '–BG1', x: 570, y: 190, art: 's', bet: 'rolle' }, { t: 'last', n: '–KF2', x: 570, y: 310, art: 'relais' },
  ],
  soll: ['–SF1.o > +', '–SF1.u > k.o', 'k.u > –KF1.o', '–KF1.u > -', '–BG1.o > +', '–BG1.u > –KF2.o', '–KF2.u > -'],
};
function entwuerfe(): S {
  const s = planBild(entwurfA, 'Entwurf A und Entwurf B für den Hubtisch');
  [...planBild(entwurfB).children].slice(2).forEach((c) => s.append(c));
  L(s, 234, 20, 234, 420, { stroke: '#c9d1da', 'stroke-width': 1.5 });
  T(s, 20, 34, 'Entwurf A', { 'font-size': 22, fill: C.L }); T(s, 254, 34, 'Entwurf B', { 'font-size': 22, fill: C.L });
  for (const x of [160, 570]) for (const d of [-1, 1]) L(s, x - 11, 280 - 11 * d, x + 11, 280 + 11 * d, { stroke: C.V, 'stroke-width': 4 });
  return s;
}
export const hubtisch: PlanDef = {
  hoehe: 420,
  teile: [
    { t: 'netz', x: 100, x2: 520, yo: 45, yu: 390, pfade: [210, 420] },
    { t: 'kontakt', n: '–SF1', x: 210, y: 75, art: 's' }, { t: 'kontakt', n: '–BG1', x: 210, y: 180, art: 'o', bet: 'rolle' }, { t: 'last', n: '–KF1', x: 210, y: 295, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'k', x: 420, y: 180, art: 's', bet: 'relais', nr: ['13', '14'] }, { t: 'last', n: '–QA1', x: 420, y: 295, art: 'relais' },
  ],
  fest: ['–SF1.o > +', '–KF1.u > -', '–QA1.u > -'],
  plaetze: [{
    teil: '–BG1', name: 'Kontakt des Endschalters –BG1', richtig: 'o', warum: 'Öffner in Reihe: Endlage erreicht oder Draht gebrochen, beides schaltet ab.',
    optionen: [
      { id: 's', label: 'Schliesser mit Rolle', aendert: { art: 's' }, msg: 'Der Schliesser ist offen, solange der Tisch unten ist. Der Tisch fährt gar nicht los.' },
      { id: 'o', label: 'Öffner mit Rolle', aendert: { art: 'o' }, msg: 'Der Öffner ist geschlossen, solange der Tisch nicht oben ist.' },
    ],
  }],
  soll: [
    ['–SF1.u > –BG1.o', 'Taster und Endschalter liegen in Reihe. Beide müssen geschlossen sein.'], ['–BG1.u > –KF1.o', 'Der Strom geht weiter zur Spule –KF1.'],
    ['k.o > +', 'Der Relaiskontakt braucht 24 V.'], ['k.u > –QA1.o', 'Zieht –KF1 an, bekommt das Schütz –QA1 Strom. Der Motor hebt.'],
  ],
  faelle: [{ schritte: [{ druecke: ['–SF1'], dann: { '–QA1': 1 } }, { druecke: ['–BG1'], dann: { '–QA1': 0 } }] }, { schritte: [{ druecke: ['–SF1'], dann: { '–QA1': 1 } }, { los: ['–SF1'], dann: { '–QA1': 0 } }] }],
};

// ---------- Aufgaben ----------

export const AUFGABEN: Task[] = [
  task<{ r: K4[] }>({
    id: 'ep2', karte: 'kontakte', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch Metall S. 446',
    title: 'Vier Kontakte unterscheiden',
    gen: () => ({ r: mischen(['s', 'o', 'w', 'z'] as const) }),
    draw: (p) => kontaktReihe(p.r, false),
    text: () => 'An einer Stanze schalten Relais verschiedene Stromkreise. Im Plan findest du die Kontakte A bis D. Alle sind in <b>Ruhestellung</b> gezeichnet: Das Relais hat keinen Strom. Welches Zeichen passt? Jedes Zeichen kommt <b>genau einmal</b> vor.',
    asks: (p) => {
      const f = (k: string, r: K4) => zeichen(k, p.r.indexOf(r), (i) => K4_WARUM[p.r[i]]);
      return [
        f('a) Eine Leuchte soll brennen, solange das Relais keinen Strom hat.', 'o'),
        f('b) Ein Ventilmagnet soll sofort Strom bekommen, wenn das Relais anzieht.', 's'),
        f('c) Beim Anziehen soll die rote Leuchte ausgehen und die grüne angehen. Dafür gibt es nur einen Kontakt.', 'w'),
        f('d) Ein Zylinder soll erst 3 Sekunden nach dem Einschalten der Spule ausfahren.', 'z'),
      ];
    },
    tipps: () => ['Frage dich zuerst: Ist der Kontakt in Ruhe offen oder geschlossen?', 'Berührt der schräge Strich den kurzen Querstrich, ist der Kontakt geschlossen.', 'Der Halbkreis bremst wie ein Fallschirm: Der Kontakt schaltet verzögert.'],
    loesung: (p) => {
      const b = (k: K4) => `Zeichen ${ABCD[p.r.indexOf(k)]}`;
      return [`a) ${b('o')}, Öffner: in Ruhe geschlossen, also brennt die Leuchte ohne Relaisstrom.`, `b) ${b('s')}, Schliesser: Er schliesst sofort, wenn das Relais anzieht.`, `c) ${b('w')}, Wechsler: Er trennt den einen Stromkreis und schliesst den anderen.`, `d) ${b('z')}, verzögerter Schliesser: Der Fallschirm zeigt die Zeitverzögerung.`];
    },
    loesungsbild: (p) => kontaktReihe(p.r, true),
  }),

  task<{ r: Handlung[]; v: number[] }>({
    id: 'ep3', karte: 'kontakte', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch Metall S. 446',
    title: 'Wer betätigt den Kontakt?',
    gen: () => ({ r: mischen(['taster', 'schalter', 'rolle', 'sensor', 'notaus'] as const).slice(0, 4), v: [0, 1, 2, 3].map(() => pick([0, 1])) }),
    draw: (p) => betReihe(p.r),
    text: () => 'Du liest den Stromlaufplan einer Bohrstation. Links am Kontakt siehst du, <b>wer oder was ihn betätigt</b>. Ordne jeder Beschreibung das Zeichen zu.',
    asks: (p) => (['taster', 'schalter', 'rolle', 'sensor', 'notaus'] as const).filter((b) => p.r.includes(b)).map((b, i) => ({ b, i, o: [2, 0, 3, 1][i] })).sort((x, y) => x.o - y.o)
      .map(({ b }, i) => zeichen(`${'abcd'[i]}) ${BET_SATZ[b][p.v[i]]}`, p.r.indexOf(b), (j) => BET_WARUM[p.r[j]])),
    tipps: () => ['Betätigt eine Hand, ein Maschinenteil oder schon die Nähe eines Teils?', 'Eine Kerbe in der gestrichelten Linie bedeutet: Der Kontakt rastet ein.', 'Kreis = Rolle. Raute = Sensor. Ist der Kontakt in Ruhe geschlossen, ist es ein Öffner.'],
    loesung: (p) => p.r.map((b, i) => `Zeichen ${ABCD[i]}: ${BET_WARUM[b]}`),
    loesungsbild: (p) => betReihe(p.r, true),
  }),

  task<{ art: Art; bet: 'rolle' | 'sensor' }>({
    id: 'ep4', karte: 'kontakte', stufe: 2, familie: 'bild', src: 'nach Fachkunde Metall S. 579',
    title: 'Der Doppelpfeil am Endschalter',
    gen: () => ({ art: pick(['s', 'o'] as const), bet: pick(['rolle', 'sensor'] as const) }),
    draw: (p) => endlageBild(p, false),
    text: () => 'Ein Zylinder schiebt Kartons vom Band. In der Grundstellung ist er <b>eingefahren</b> und steht auf –BG1. Rechts siehst du den Kontakt –BG1 aus dem Stromlaufplan in dieser Grundstellung.',
    asks: (p) => {
      const s = p.art === 's';
      const o = (a: string, z: string) => `${a}, jetzt ${z}`;
      return [
        wahl('a) Was bedeutet der Doppelpfeil?', 'Der Kontakt ist jetzt betätigt',
          ['Der Kontakt rastet ein', 'Die Raste ist eine Kerbe in der gestrichelten Linie.'], ['Der Kontakt schaltet verzögert', 'Die Verzögerung zeigt ein Halbkreis, der Fallschirm.'], ['Der Kontakt ist defekt', 'Ein Schaltplan zeigt keine Defekte.']),
        wahl('b) Was für ein Kontakt ist –BG1?', s ? o('Schliesser', 'geschlossen') : o('Öffner', 'offen'),
          s ? [o('Öffner', 'geschlossen'), 'So sieht es zuerst aus. Aber die Zahlen 3–4 gehören zum Schliesser.'] : [o('Schliesser', 'offen'), 'So sieht es zuerst aus. Aber die Zahlen 1–2 gehören zum Öffner.'],
          [o('Schliesser', s ? 'offen' : 'geschlossen'), s ? 'Der Strich berührt den Querstrich: Der Kontakt ist geschlossen.' : 'Die Zahlen 1–2 gehören zum Öffner.'],
          [o('Öffner', s ? 'offen' : 'geschlossen'), s ? 'Die Zahlen 3–4 gehören zum Schliesser.' : 'Der Strich berührt oben nichts: Der Kontakt ist offen.']),
        wahl('c) Der Zylinder fährt aus. Was macht –BG1?', s ? 'Er öffnet' : 'Er schliesst',
          [s ? 'Er schliesst' : 'Er öffnet', 'Der Kolben fährt von –BG1 weg. Der Kontakt geht in seine Ruhestellung zurück.'], ['Er bleibt, wie er ist', 'Der Kolben gibt –BG1 frei. Dann schaltet der Kontakt um.']),
      ];
    },
    tipps: () => ['Was betätigt –BG1, bevor überhaupt jemand einen Taster drückt?', 'Lies die Art des Kontakts an den Zahlen ab, nicht am Bild: 1–2 Öffner, 3–4 Schliesser.', 'Fährt der Kolben weg, geht der Kontakt in seine normale Ruhestellung.'],
    loesung: (p) => ['a) Der Doppelpfeil sagt: In der Grundstellung ist der Kontakt betätigt. Hier drückt oder erkennt ihn der eingefahrene Kolben.', p.art === 's' ? 'b) 3–4 = Schliesser. Weil er betätigt ist, ist er geschlossen gezeichnet.' : 'b) 1–2 = Öffner. Weil er betätigt ist, ist er offen gezeichnet.', p.art === 's' ? 'c) Der Kolben gibt –BG1 frei. Der Schliesser geht in die Ruhestellung: Er öffnet.' : 'c) Der Kolben gibt –BG1 frei. Der Öffner geht in die Ruhestellung: Er schliesst.'],
    loesungsbild: (p) => endlageBild(p, true),
  }),

  task<P5>({
    id: 'ep5', karte: 'kontakte', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch Metall S. 447',
    title: 'Klemmen am Relais beschriften',
    gen: () => {
      const arten = mischen(pick([['s', 's', 's', 'o'], ['s', 's', 'o', 'o']] as Art[][]));
      const zeig = pick([0, 1, 2, 3].filter((i) => arten.filter((a, j) => j !== i && a === 'o').length && arten.filter((a, j) => j !== i && a === 's').length));
      const s = pick([0, 1, 2, 3].filter((i) => i !== zeig && arten[i] === 's')), o = pick([0, 1, 2, 3].filter((i) => i !== zeig && arten[i] === 'o'));
      const lese: Art = pick(['s', 'o'] as const);
      // Öffner nie als 5. Kontakt: 55–56 liest sich vertauscht gleich
      return { arten, zeit: Math.random() < 0.4, frage: s < o ? [s, o] : [o, s], ord: lese === 's' ? pick([5, 6]) : 6, lese };
    },
    draw: (p) => relaisBild(p, false),
    text: (p) => `Du verdrahtest einen Schaltschrank. Am ${p.zeit ? '<b>Zeitrelais</b> (einschaltverzögert)' : 'Relais'} –KF1 sind vier Anschlusszahlen nicht lesbar: <b>a bis d</b>. Die erste Ziffer zählt die Kontakte von links nach rechts. Die zweite Ziffer nennt die Funktion.`,
    asks: (p) => {
      const [i, j] = p.frage, x = zahlen(i, p.arten[i], p.zeit), y = zahlen(j, p.arten[j], p.zeit);
      // Zweite Teilfrage: Klemmen eines anderen Relais lesen, Verzögerung gerade umgekehrt zum Bild
      const v = !p.zeit, [m, n] = zahlen(p.ord - 1, p.lese, v), f = (o: number, a: Art, z: boolean) => `${o}. Kontakt, ${a === 's' ? 'Schliesser' : 'Öffner'}${z ? ', verzögert' : ''}`, gegen: Art = p.lese === 's' ? 'o' : 's';
      return [
        klemme('a) obere Zahl', x[0]), klemme('b) untere Zahl', x[1]), klemme('c) obere Zahl', y[0]), klemme('d) untere Zahl', y[1]),
        wahl(`e) An einem anderen Relais liest du ${m}–${n}. Was ist das?`, f(p.ord, p.lese, v),
          [f(p.ord, gegen, v), `Die Funktionsziffern ${ZIFFER(p.lese, v)} gehören zum ${p.lese === 's' ? 'Schliesser' : 'Öffner'}.`],
          [f(p.ord, p.lese, !v), `Verzögerte Kontakte enden auf 5–6 oder 7–8. Hier steht ${ZIFFER(p.lese, v)}.`],
          [f(m % 10, p.lese, v), 'Ziffern vertauscht: Zuerst steht die Nummer des Kontakts, dann die Funktion.']),
      ];
    },
    fehler: (p) => {
      const out: Fehler[] = [];
      p.frage.forEach((i, q) => {
        const a = p.arten[i], r = zahlen(i, a, p.zeit), g = zahlen(i, a === 's' ? 'o' : 's', p.zeit), z = zahlen(i, a, !p.zeit);
        [0, 1].forEach((h) => {
          out.push({ ask: 2 * q + h, v: g[h], msg: `Das sind die Ziffern für einen ${a === 's' ? 'Öffner' : 'Schliesser'}. Schau, ob der Kontakt in Ruhe offen oder geschlossen ist.` });
          out.push({ ask: 2 * q + h, v: z[h], msg: p.zeit ? 'Beim Zeitrelais gelten eigene Ziffern: Öffner 5–6, Schliesser 7–8.' : 'Diese Ziffer gehört zu einem verzögerten Kontakt. –KF1 ist ein normales Relais.' });
          out.push({ ask: 2 * q + h, v: (r[h] % 10) * 10 + Math.floor(r[h] / 10), msg: 'Reihenfolge vertauscht: Zuerst die Nummer des Kontakts, dann die Funktionsziffer.' });
        });
      });
      // nur Werte, die wirklich falsch und eindeutig sind (z. B. 44 vertauscht = 44)
      const richtig = p.frage.flatMap((i) => zahlen(i, p.arten[i], p.zeit));
      return out.filter((f, k) => f.v !== richtig[f.ask] && !out.slice(0, k).some((g) => g.ask === f.ask && g.v === f.v));
    },
    tipps: (p) => ['Der wievielte Kontakt von links ist es? Und ist er in Ruhe offen oder geschlossen?', p.zeit ? 'Verzögerte Kontakte: Öffner 5–6, Schliesser 7–8.' : 'Normale Kontakte: Öffner 1–2, Schliesser 3–4.', 'Beispiel: 9. Kontakt, Schliesser, nicht verzögert → 93 oben, 94 unten.'],
    loesung: (p) => [
      ...p.frage.map((i, q) => { const a = p.arten[i], z = zahlen(i, a, p.zeit); return `${q ? 'c, d' : 'a, b'}) ${i + 1}. Kontakt → Ordnungsziffer ${i + 1}. ${a === 's' ? 'Schliesser' : 'Öffner'}${p.zeit ? ', verzögert' : ''} → Funktionsziffern ${ZIFFER(a, p.zeit)}. Zusammen: <b>${z[0]}\u2060–\u2060${z[1]}</b>.`; }),
      `e) ${zahlen(p.ord - 1, p.lese, !p.zeit).join('–')}: vorne ${p.ord} = ${p.ord}. Kontakt, hinten ${ZIFFER(p.lese, !p.zeit)} = ${p.lese === 's' ? 'Schliesser' : 'Öffner'}, ${p.zeit ? 'nicht verzögert' : 'verzögert'}.`,
    ],
    loesungsbild: (p) => relaisBild(p, true),
  }),

  task<{ m: { was: string; laeuft: boolean } }>({
    id: 'ep6', karte: 'kontakte', stufe: 2, familie: 'begruenden', src: 'nach Fachkunde Metall S. 580',
    title: 'Warum nicht direkt schalten?',
    gen: () => ({ m: { was: pick(['Absaugung', 'Kühlmittelpumpe']), laeuft: Math.random() < 0.5 } }),
    draw: () => zweiKreise({ motor: '–MA1' }),
    text: (p) => `Eine Bedienperson schaltet mit dem 24-V-Taster –SF1 die <b>${p.m.was}</b> –MA1 ein. Der Motor läuft nur, solange der Taster gedrückt ist. Er braucht 230 V. Dazwischen liegt das Relais –KF1. <b>Warnung:</b> Den 230-V-Teil darf nur eine Elektrofachperson anschliessen.`,
    asks: (p) => [
      wahl('a) Was verbindet die beiden Stromkreise?', 'Nur das Magnetfeld der Spule',
        ['Eine Leitung von A2 nach 13', 'Zwischen Spule und Kontakt gibt es keine leitende Verbindung.'], ['Der gemeinsame 0-V-Leiter', '0 V gehört zum Steuerstromkreis, N zum Hauptstromkreis. Sie sind getrennt.'], ['Der Taster und der Kontakt', 'Der Taster liegt nur im Steuerstromkreis.']),
      wahl('b) Der Taster ist gedrückt. Welcher Strom fliesst durch –SF1?', 'Nur der kleine Strom der Spule',
        ['Nur der grosse Strom des Motors', 'Der Motorstrom fliesst durch den Relaiskontakt 13–14, nicht durch den Taster.'], ['Spulenstrom plus Motorstrom', 'Die Stromkreise sind getrennt. Der Motorstrom kommt nicht zum Taster.'], ['Gar kein Strom, nur Spannung', 'Ohne Strom hat die Spule kein Magnetfeld. Das Relais zieht nicht an.']),
      wahl(`c) Eine 24-V-Leuchte soll brennen, solange der Motor ${p.m.laeuft ? 'läuft' : 'steht'}. Geht das mit –KF1?`, p.m.laeuft ? 'Ja, mit einem Schliesser 23–24' : 'Ja, mit einem Öffner 21–22',
        p.m.laeuft ? ['Ja, mit einem Öffner 21–22', 'Der Öffner ist offen, wenn das Relais angezogen hat. Dann läuft der Motor, aber die Leuchte ist aus.'] : ['Ja, mit einem Schliesser 23–24', 'Der Schliesser ist offen, wenn der Motor steht. Die Leuchte wäre dann aus.'],
        ['Nein, –KF1 schaltet schon 230 V', 'Jeder Kontakt darf eine andere Spannung schalten. Die Kontakte sind voneinander getrennt.'], ['Nein, es hat nur einen Kontakt', 'Ein Relais hat meist mehrere Schliesser und Öffner. Alle schalten gleichzeitig.']),
    ],
    tipps: () => ['Fahre mit dem Finger beide Stromkreise nach. Berühren sie sich irgendwo?', 'Die Spule zieht mit ihrem Magnetfeld den Anker an. Der Anker bewegt die Kontakte.', 'Schliesser: zu, wenn das Relais angezogen hat. Öffner: zu, wenn es abgefallen ist.'],
    loesung: (p) => ['a) Die Spule und der Kontakt sind elektrisch getrennt (potenzialfrei). Nur das Magnetfeld bewegt den Anker. Darum bleibt der Taster bei ungefährlichen 24 V.', 'b) Durch –SF1 fliesst nur der kleine Spulenstrom. Er schaltet den grossen Motorstrom: Das Relais verstärkt das Signal.', p.m.laeuft ? 'c) Ein Relais hat mehrere Kontakte. Der Schliesser 23–24 ist zu, wenn das Relais angezogen hat und der Motor läuft.' : 'c) Ein Relais hat mehrere Kontakte. Der Öffner 21–22 ist zu, wenn das Relais abgefallen ist und der Motor steht.'],
    loesungsbild: () => zweiKreise({ motor: '–MA1', an: true }),
  }),

  task<P7>({
    id: 'ep7', karte: 'kontakte', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch Metall S. 447',
    title: 'Kontakttabelle ausfüllen',
    gen: () => ({
      wer: pick([[1, 2, 1], [1, 1, 2], [2, 1, 1], [2, 1, 2], [2, 2, 1]] as P7['wer'][]), arten: pick([['s', 'o', 's'], ['o', 's', 's'], ['s', 's', 'o'], ['s', 's', 's']] as P7['arten'][]), fremd: pick([6, 7, 8]), seite: pick(['s', 'o'] as const),
    }),
    draw: (p) => tabellenBild(p, false),
    text: () => 'Unter jeder Relaisspule steht eine <b>Kontakttabelle</b>. Sie sagt dir, in welchen Strompfaden die Kontakte dieses Relais liegen: links die Öffner, rechts die Schliesser. Die Strompfade sind oben nummeriert.',
    asks: (p) => {
      const frage = (k: string, r: 1 | 2, a: Art): ChoiceAsk => {
        const gut = pfadText(eintraege(p, r, a)), g: Art = a === 's' ? 'o' : 's';
        const kand: [string, string][] = [
          [pfadText(eintraege(p, r, g)), `Das wäre die Spalte für die ${g === 's' ? 'Schliesser' : 'Öffner'}.`],
          [pfadText(eintraege(p, r === 1 ? 2 : 1, a)), `Diese Kontakte gehören zu –KF${r === 1 ? 2 : 1}. Schau auf den Namen am Kontakt.`],
          // immer auch ein Paar, sonst verrät die Länge die Antwort
          [gut === '3 und 5' ? '3 und 4' : '3 und 5', 'Prüfe Name und Art der Kontakte in beiden Pfaden.'], [String(r), `Im Strompfad ${r} liegt die Spule von –KF${r}, kein Kontakt dieses Relais.`],
        ];
        const f = kand.filter((x, i) => x[0] !== gut && kand.findIndex((y) => y[0] === x[0]) === i);
        return wahl(k, gut, ...f);
      };
      const ab = p.seite === 'o', n = p.fremd;
      return [
        frage('a) –KF1, Schliesser: Strompfad', 1, 's'), frage('b) –KF1, Öffner: Strompfad', 1, 'o'), frage('c) –KF2, Schliesser: Strompfad', 2, 's'),
        wahl(`d) In einem anderen Plan steht unter –KF3 ${ab ? 'links' : 'rechts'} eine ${n}. Was heisst das?`, `Ein ${ab ? 'Öffner' : 'Schliesser'} liegt in Pfad ${n}`,
          [`Ein ${ab ? 'Schliesser' : 'Öffner'} liegt in Pfad ${n}`, 'Links stehen die Öffner, rechts die Schliesser.'], [`–KF3 hat ${n} ${ab ? 'Öffner' : 'Schliesser'}`, 'Die Zahl nennt den Strompfad, nicht die Anzahl.'], [`Ein ${ab ? 'Öffner' : 'Schliesser'} hat die Klemme ${n}`, 'Die Zahl nennt den Strompfad. Klemmen haben zwei Ziffern.']),
      ];
    },
    tipps: () => ['Welcher Name steht am Kontakt? Nur diese Spule betätigt ihn.', 'Gehe die Strompfade 3, 4 und 5 der Reihe nach durch: Welches Relais? Schliesser oder Öffner?', 'Gibt es keinen solchen Kontakt, bleibt die Spalte leer.'],
    loesung: (p) => [
      ...p.wer.map((w, i) => `Strompfad ${i + 3}: ${p.arten[i] === 's' ? 'Schliesser' : 'Öffner'} von –KF${w} → Tabelle –KF${w}, ${p.arten[i] === 's' ? 'rechts' : 'links'}.`),
      `a) ${pfadText(eintraege(p, 1, 's'))}. b) ${pfadText(eintraege(p, 1, 'o'))}. c) ${pfadText(eintraege(p, 2, 's'))}.`,
      `d) ${p.seite === 'o' ? 'Links = Öffner' : 'Rechts = Schliesser'}, die Zahl ${p.fremd} ist der Strompfad. So findest du den Kontakt schnell im grossen Plan.`,
    ],
    loesungsbild: (p) => tabellenBild(p, true),
  }),

  task<{ b: Record<Kb, string>; frage: Kb[] }>({
    id: 'ep8', karte: 'kontakte', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch Metall S. 432 und 448',
    title: 'Kabel richtig anschreiben',
    gen: () => {
      const b = Object.fromEntries(mischen(KB_REIHE).map((k, i) => [k, 'abcdefg'[i]])) as Record<Kb, string>;
      const frage: Kb[] = mischen(['KF', 'MB', ...mischen(['SF', 'BG', 'PF', 'QM', 'MM'] as const).slice(0, 3)] as Kb[]);
      return { b, frage: frage.sort((x, y) => b[x].localeCompare(b[y])) };
    },
    draw: (p) => planBild(klebeplan(p.b), 'Klebestation: Pneumatikplan und Stromlaufplan ohne Kennzeichen'),
    text: () => 'Du schreibst in einer Klebestation Kabel und Bauteile an. Im Plan stehen noch Buchstaben statt Kennzeichen. Gleicher Buchstabe = <b>gleiches Bauteil</b>. Welches Kennzeichen gehört dazu?',
    asks: (p) => p.frage.map((k) => wahl(`Bauteil ${p.b[k]}`, `–${k}1`, ...KB[k].nahe.map((n): [string, string] => [`–${n}1`, `–${n} steht für: ${KB[n].sache}.`]))),
    tipps: () => ['Erkenne zuerst das Schaltzeichen. Was tut das Bauteil: Signal geben, Signal verarbeiten, bewegen oder anzeigen?', 'S = Handbetätigung, B = Sensor oder Endschalter, K = Signal verarbeiten, P = anzeigen, Q = Luft schalten, M = bewegen.', 'Zweiter Buchstabe bei M: MB arbeitet mit einem Magnetfeld, MM mit Druckluft.'],
    loesung: (p) => p.frage.map((k) => `${p.b[k]} = ${KB[k].sache} → <b>–${k}1</b>`),
    loesungsbild: () => planBild(klebeplan(KB_NAMEN), 'Klebestation mit Kennzeichen'),
  }),

  task<P9>({
    id: 'ep9', karte: 'kontakte', stufe: 2, familie: 'waswaere', src: 'nach Fachkunde Metall S. 581',
    title: 'Magnetventil: Der Strom fällt aus',
    gen: () => ({ bi: Math.random() < 0.5, vor: Math.random() < 0.6 }),
    draw: (p) => magnetventil(p, true),
    text: () => 'Dieses Magnetventil steuert den Spannzylinder einer Bohrvorrichtung. Anschluss 4 führt zur Kolbenseite. <b>–MB1 hat gerade Strom</b>, das Ventil steht in Stellung a (orange), der Zylinder ist ausgefahren und spannt. Jetzt fällt im Stromlaufplan die Spannung aus. Die Druckluft bleibt da.',
    asks: (p) => [
      wahl('a) Was macht der Zylinder?', p.bi ? 'Er bleibt ausgefahren, das Ventil bleibt in Stellung a' : 'Er fährt ein, die Feder schaltet das Ventil in Stellung b',
        p.bi ? ['Er fährt ein, das Ventil geht in Stellung b', 'Dieses Ventil hat keine Rückstellfeder. Ohne Signal an –MB2 schaltet es nicht zurück.'] : ['Er bleibt ausgefahren, das Ventil bleibt in Stellung a', 'Rechts sitzt eine Feder. Ohne Strom drückt sie das Ventil sofort zurück.'],
        ['Er bleibt unterwegs stehen, das Ventil sperrt alles', 'Ein 5/2-Wegeventil hat keine Sperrstellung. Es gibt nur a und b.']),
      wahl('b) Wie heisst dieses Schaltverhalten?', p.bi ? 'bistabil (Impulsventil)' : 'monostabil (mit Grundstellung)',
        p.bi ? ['monostabil (mit Grundstellung)', 'Monostabil heisst: nur eine Stellung bleibt ohne Signal. Hier bleiben beide.'] : ['bistabil (Impulsventil)', 'Bistabil heisst: Beide Stellungen bleiben ohne Signal. Dazu braucht es zwei Magnete.'],
        ['selbsthaltend (mit Haltekontakt)', 'Selbsthaltung ist eine Schaltung mit Relais, keine Eigenschaft des Ventils.']),
      wahl('c) –MB1 bekommt Strom. Was bewegt den Ventilkolben?', p.vor ? 'Druckluft, die der Magnet freigibt' : 'Der Anker des Magneten direkt',
        p.vor ? ['Der Anker des Magneten direkt', 'Neben dem Magneten ist ein Dreieck gezeichnet. Das ist die Vorsteuerung mit Druckluft.'] : ['Druckluft, die der Magnet freigibt', 'Dafür müsste neben dem Magneten ein Dreieck stehen (Vorsteuerung).'],
        ['Die Druckluft aus dem Zylinder', 'Die Abluft aus dem Zylinder strömt ins Freie. Sie schaltet nichts.']),
      wahl('d) Links oben sitzt eine Handhilfsbetätigung. Wozu?', 'Ventil beim Einrichten ohne Strom schalten',
        ['Maschine bei Gefahr sofort ausschalten', 'Dafür gibt es den NOT-AUS. Die Handhilfsbetätigung schaltet nur dieses Ventil.'], ['Druck am Zylinder genau einstellen', 'Den Druck stellst du am Druckregelventil ein.'], ['Zylinder langsam ausfahren lassen', 'Die Geschwindigkeit stellst du am Drosselrückschlagventil ein.']),
    ],
    tipps: (p) => ['Was ist auf der rechten Seite des Ventils: eine Feder oder ein zweiter Magnet?', 'Feder = eine feste Grundstellung. Zwei Magnete = das Ventil merkt sich die letzte Stellung.', p.vor ? 'Das Dreieck neben dem Magneten steht für Druckluft.' : 'Direkt am Ventil sitzt nur der Magnet, kein Dreieck.'],
    loesung: (p) => [
      p.bi ? 'a) Kein Magnet hat Strom und es gibt keine Feder. Das Ventil bleibt in Stellung a, der Zylinder spannt weiter.' : 'a) Ohne Strom drückt die Feder das Ventil in Stellung b. Druckluft kommt auf Anschluss 2, der Zylinder fährt ein. <b>Warnung:</b> Das Werkstück ist dann nicht mehr gespannt.',
      p.bi ? 'b) Beide Stellungen bleiben ohne Signal: bistabil. Ein kurzer Impuls an –MB2 schaltet zurück.' : 'b) Nur eine Stellung bleibt ohne Signal: monostabil.',
      p.vor ? 'c) Magnet mit Dreieck = vorgesteuert. Der kleine Magnet öffnet ein Vorsteuerventil, die Druckluft bewegt den Kolben. Vorteil: kleine Spule, wenig Strom. Ohne Druckluft schaltet es aber nicht.' : 'c) Magnet ohne Dreieck = direkt gesteuert. Der Anker bewegt den Kolben selbst. Das braucht eine stärkere Spule.',
      'd) Mit der Handhilfsbetätigung schaltest du das Ventil beim Einrichten ohne Strom. <b>Warnung:</b> Der Zylinder bewegt sich dabei sofort.',
    ],
    loesungsbild: (p) => magnetventil(p, p.bi, false),
  }),

  task<{ erstAus: boolean }>({
    id: 'ep10', karte: 'kontakte', stufe: 2, familie: 'bild', src: 'nach Fachkunde Metall S. 580',
    title: 'Ein Sensor, zwei Meldeleuchten',
    gen: () => ({ erstAus: Math.random() < 0.5 }),
    text: (p) => `In einer Prüfvorrichtung erkennt der Sensor –BG1 das Werkstück. Er hat <b>nur einen Schliesser</b>. ${p.erstAus ? 'Die rote Leuchte –PF1 soll brennen, solange <b>kein</b> Werkstück da ist. Die grüne Leuchte –PF2 soll brennen, solange ein Werkstück da ist.' : 'Die grüne Leuchte –PF1 soll brennen, solange ein Werkstück da ist. Die rote Leuchte –PF2 soll brennen, solange <b>kein</b> Werkstück da ist.'} Beantworte zuerst a). Wähle dann die beiden Kontakte und verbinde den Plan.`,
    asks: (p) => [
      wahl('a) Was macht das Relais hier mit dem Signal des Sensors?', 'vervielfachen und umkehren',
        ['vervielfachen und verzögern', 'Beide Leuchten schalten sofort. Es ist kein Zeitrelais.'], ['speichern und umkehren', 'Es gibt keinen Haltekontakt. Fehlt das Werkstück, fällt das Relais sofort ab.'], ['speichern und verzögern', 'Es gibt weder einen Haltekontakt noch ein Zeitrelais.']),
      { ...schaltplan(meldeleuchten(p.erstAus)), k: 'b) Kontakte wählen und verbinden' },
    ],
    tipps: () => ['Welche Leuchte brennt, wenn das Relais keinen Strom hat?', 'Diese Leuchte braucht einen Kontakt, der in Ruhe geschlossen ist.', 'Jede Leuchte bekommt ihren eigenen Strompfad: 24 V, Kontakt, Leuchte, 0 V.'],
    loesung: (p) => ['a) Ein Signal schaltet zwei Leuchten: vervielfachen. Eine davon brennt ohne Signal: umkehren.', '–BG1 schaltet nur die Spule –KF1.', `Die rote Leuchte ${p.erstAus ? '–PF1' : '–PF2'} liegt an einem Öffner (${p.erstAus ? '11–12' : '21–22'}): zu, solange das Relais abgefallen ist.`, `Die grüne Leuchte ${p.erstAus ? '–PF2' : '–PF1'} liegt an einem Schliesser (${p.erstAus ? '23–24' : '13–14'}): zu, sobald das Relais anzieht.`],
    loesungsbild: (p) => zustandsbild(meldeleuchten(p.erstAus), [{ druecke: ['–BG1'] }], { titel: 'Werkstück erkannt: orange = an 24 V' }),
  }),

  task<{ f: F11[] }>({
    id: 'ep11', karte: 'kontakte', stufe: 3, familie: 'fehler', src: 'nach Tabellenbuch Metall S. 447–448',
    title: 'Stromlaufplan auf Zeichenregeln prüfen',
    gen: () => { const weg = pick(F11_ALLE); return { f: F11_ALLE.filter((x) => x !== weg) }; },
    text: () => 'Ein Lernender hat den Stromlaufplan für eine Abfüllanlage gezeichnet. Die Leitungen stimmen. Bei der Beschriftung stecken <b>3 Fehler</b>. Tippe sie an und wähle den Grund.',
    asks: (p) => [{ kind: 'fehlerbild', k: 'Fehler antippen', basis: () => regelplan(p.f), korrigiert: () => regelplan([]), gruende: GRUENDE, stellen: regelStellen(p.f) }],
    tipps: () => ['Prüfe der Reihe nach: Nummern der Strompfade, Namen, Zahlen an den Kontakten.', 'Welche Spule betätigt welchen Kontakt? Beide müssen gleich heissen.', 'Schliesser enden auf 3–4, Öffner auf 1–2. Leuchten heissen –PF, Ventilmagnete –MB.'],
    loesung: (p) => [...p.f.map((x) => F11_TEXT[x]), 'Merke: Jeder Verbraucher hat seinen eigenen senkrechten Strompfad. Wo die Teile in der Maschine sitzen, spielt im Plan keine Rolle.'],
  }),

  task<Record<string, never>>({
    id: 'ep12', karte: 'kontakte', stufe: 3, familie: 'waswaere', src: 'nach Fachkunde Metall S. 619',
    title: 'Hubtisch: Was, wenn ein Draht bricht?',
    gen: () => ({}),
    draw: () => entwuerfe(),
    text: () => 'Ein Hubtisch fährt nach oben, <b>solange du –SF1 drückst</b>. Lässt du los, hält er. Oben fährt er auf den Rollen-Endschalter –BG1. Dann muss er halten, auch wenn du weiter drückst. Das Relais –KF1 schaltet das Schütz –QA1 des Hubmotors. Das Senken ist nicht gezeichnet. Es gibt zwei Entwürfe. Beide funktionieren, solange alles ganz ist. Jetzt <b>bricht der Draht beim ×</b>.',
    asks: () => [
      wahl('a) Der Draht ist gebrochen, du drückst –SF1. In welchem Entwurf fährt der Tisch über die Endlage hinaus?', 'Nur in Entwurf B',
        ['Nur in Entwurf A', 'In A liegt der Bruch im Strompfad von –KF1. Das Relais fällt ab, der Tisch hält.'], ['In beiden Entwürfen', 'In A liegt der Bruch im Strompfad von –KF1. Das Relais fällt ab, der Tisch hält.'], ['In keinem Entwurf', 'In B zieht –KF2 nie mehr an. Sein Öffner bleibt zu, der Motor läuft weiter.']),
      { ...schaltplan(hubtisch), k: 'b) Sicheren Plan bauen: Kontakt wählen und verbinden' },
    ],
    tipps: () => ['Ein gebrochener Draht wirkt wie ein offener Kontakt. Fliesst dann noch Strom durch –KF1?', 'In Entwurf B muss –KF2 anziehen, damit der Tisch hält. Kann es das noch?', 'Sicher ist: Fehlt der Strom, hält die Maschine. Darum liegt ein Öffner in Reihe zum Taster.'],
    loesung: () => ['a) Entwurf A: Der Bruch unterbricht den Strom zu –KF1. Das Relais fällt ab oder zieht gar nicht an, der Tisch steht. Du merkst den Fehler sofort.', 'Entwurf B: –KF2 bekommt keinen Strom mehr und zieht nie an. Sein Öffner bleibt geschlossen. <b>Warnung:</b> Der Tisch fährt in den Anschlag, und niemand merkt den Fehler vorher.', 'b) –BG1 als Öffner in Reihe zu –SF1 und –KF1.', 'Der Schliesser 13–14 von –KF1 schaltet das Schütz –QA1. Regel: Abschalten immer mit einem Öffner, das ist drahtbruchsicher.'],
    loesungsbild: () => zustandsbild(hubtisch, [{ druecke: ['–SF1'] }], { titel: '–SF1 gedrückt, Tisch noch nicht oben: orange = an 24 V' }),
  }),
];

// Bilder für «Nachschlagen» (elektropneumatik/extra.ts)
export const bildKontakte = () => kontaktReihe(['s', 'o', 'w', 'z'], true);
export const bildBetaetigung = () => betReihe(['taster', 'schalter', 'rolle', 'sensor'], true);
export const bildDoppelpfeil = () => endlageBild({ art: 's', bet: 'rolle' }, false);
export const bildKlemmen = () => relaisBild({ arten: ['s', 's', 's', 'o'], zeit: false, frage: [-1, -1], ord: 5, lese: 's' }, true);
export const bildTabelle = () => tabellenBild({ wer: [1, 1, 2], arten: ['s', 'o', 's'], fremd: 7, seite: 'o' }, true);
export const bildVentil = () => magnetventil({ bi: true, vor: true }, false);
export const bildKreise = () => zweiKreise({ motor: '–MA1' });
