// Die Anlage des Kapitels: KSS-Hebestation. Eine Pumpe leert den Schmutztank einer Schleifmaschine in die Filteranlage.
// Eigene Anlage (nicht die aus dem Lehrgang): Hier wird geleert, nicht gefüllt. Zwei Schwimmerschalter bilden einen Zweipunktspeicher.
// Alle Blätter hängen an EINEM Modell: Kontakte, Leitungen, Klemmen und Querverweise werden hier beschrieben, gerechnet und gezeichnet.
// Referenz für die Form der Unterlagen: Automatiker-Lehrgang s098-1, s101-1, s104-1, s106-1, s108-1, s109-1, s110-1.
import { Anlage, type Schritt } from '../schaltung/sim';
import type { Teil } from '../schaltung/teile';
import type { Leitung } from '../../../core/types';

// ---------- Bauteile auf Blatt 2 und 3 (Lage = Lage auf dem Blatt) ----------

export interface BlattTeil { blatt: 2 | 3; teil: Teil; ref?: string; ort?: string }
const k = (n: string, id: string, x: number, y: number, art: 's' | 'o', nr: [string, string], bet: 'relais' | 'taster' | 'rolle' = 'relais'): Teil => ({ t: 'kontakt', n, id, x, y, art, bet, nr });

export const TEILE: BlattTeil[] = [
  { blatt: 2, teil: k('–FC1', 'FC1a', 120, 88, 's', ['13', '14']), ref: '/1.2' },
  { blatt: 2, teil: k('–SF1', 'SF1', 120, 188, 'o', ['21', '22'], 'taster'), ort: '+B1' },
  { blatt: 2, teil: k('–SF2', 'SF2', 120, 296, 's', ['13', '14'], 'taster'), ort: '+B1' },
  { blatt: 2, teil: { t: 'last', n: '–KF1', id: 'KF1', x: 120, y: 404, art: 'relais' } },
  { blatt: 2, teil: k('–KF1', 'KF1a', 244, 296, 's', ['13', '14']), ref: '/2.1' },
  { blatt: 2, teil: k('–KF1', 'KF1b', 410, 88, 's', ['23', '24']), ref: '/2.1' },
  { blatt: 2, teil: k('–BL1', 'BL1', 410, 188, 's', ['3', '4'], 'rolle'), ort: '+T1' },
  { blatt: 2, teil: k('–BL2', 'BL2', 410, 296, 's', ['3', '4'], 'rolle'), ort: '+T1' },
  { blatt: 2, teil: { t: 'last', n: '–KF2', id: 'KF2', x: 410, y: 404, art: 'relais' } },
  { blatt: 2, teil: k('–KF2', 'KF2a', 550, 296, 's', ['13', '14']), ref: '/2.3' },
  { blatt: 3, teil: k('–KF2', 'KF2b', 120, 88, 's', ['23', '24']), ref: '/2.3' },
  { blatt: 3, teil: { t: 'last', n: '–QA1', id: 'QA1', x: 120, y: 290, art: 'relais' } },
  { blatt: 3, teil: k('–QA1', 'QA1a', 270, 88, 's', ['13', '14']), ref: '/3.1' },
  { blatt: 3, teil: { t: 'last', n: '–PF1', id: 'PF1', x: 270, y: 196, art: 'leuchte' }, ort: '+B1' },
  { blatt: 3, teil: k('–FC1', 'FC1b', 430, 88, 'o', ['21', '22']), ref: '/1.2' },
  { blatt: 3, teil: { t: 'last', n: '–PF2', id: 'PF2', x: 430, y: 196, art: 'leuchte' }, ort: '+B1' },
];
/** Schienen: 24 V oben, 0 V unten (je Blatt). */
export const SCHIENE = { 2: { o: 66, u: 486 }, 3: { o: 66, u: 380 } } as const;

/** Leitung mit Weg auf dem Blatt. */
export interface Draht { blatt: 2 | 3; von: string; nach: string; weg: [number, number][] }
const d = (blatt: 2 | 3, von: string, nach: string, ...weg: [number, number][]): Draht => ({ blatt, von, nach, weg });
export const DRAEHTE: Draht[] = [
  d(2, '+', 'FC1a.o', [120, 66], [120, 88]),
  d(2, 'FC1a.u', 'SF1.o', [120, 148], [120, 188]),
  d(2, 'SF1.u', 'SF2.o', [120, 248], [120, 296]),
  d(2, 'SF2.u', 'KF1.o', [120, 356], [120, 404]),
  d(2, 'KF1.u', '-', [120, 464], [120, 486]),
  d(2, 'SF1.u', 'KF1a.o', [120, 272], [244, 272], [244, 296]),
  d(2, 'KF1a.u', 'KF1.o', [244, 356], [244, 390], [120, 390]),
  d(2, '+', 'KF1b.o', [410, 66], [410, 88]),
  d(2, 'KF1b.u', 'BL1.o', [410, 148], [410, 188]),
  d(2, 'BL1.u', 'BL2.o', [410, 248], [410, 296]),
  d(2, 'BL2.u', 'KF2.o', [410, 356], [410, 404]),
  d(2, 'KF2.u', '-', [410, 464], [410, 486]),
  d(2, 'BL1.u', 'KF2a.o', [410, 272], [550, 272], [550, 296]),
  d(2, 'KF2a.u', 'KF2.o', [550, 356], [550, 390], [410, 390]),
  d(3, '+', 'KF2b.o', [120, 66], [120, 88]),
  d(3, 'KF2b.u', 'QA1.o', [120, 148], [120, 290]),
  d(3, 'QA1.u', '-', [120, 350], [120, 380]),
  d(3, '+', 'QA1a.o', [270, 66], [270, 88]),
  d(3, 'QA1a.u', 'PF1.o', [270, 148], [270, 196]),
  d(3, '+', 'FC1b.o', [430, 66], [430, 88]),
  d(3, 'FC1b.u', 'PF2.o', [430, 148], [430, 196]),
  d(3, 'PF1.u', 'PF2.u', [270, 256], [270, 290], [430, 290]),
  d(3, 'PF2.u', '-', [430, 256], [430, 380]),
];
export const KNOTEN: Record<2 | 3, [number, number][]> = {
  2: [[120, 66], [410, 66], [120, 486], [410, 486], [120, 272], [120, 390], [410, 272], [410, 390]],
  3: [[120, 66], [270, 66], [430, 66], [120, 380], [430, 380], [430, 290]],
};

// ---------- Klemmenleiste –XG1 (Steuerung) und –XD1 (Leistung) ----------

export interface Klem { nr: number; innen: string; aussen: string; blatt?: 2 | 3; x?: number; y?: number; ziel?: string }
/** Lage der Klemme im Schema wie im Klemmenplan: –SF1 und –SF2 (–BL1 und –BL2) sind draussen verbunden, darum sitzen 2 und 5 im Abzweig zum Haltekontakt.
 *  innen = im Schrank, aussen = Kabel zum Bediengerät (+B1) oder zum Tank (+T1). */
export const XG1: Klem[] = [
  { nr: 1, innen: '–FC1:14', aussen: '–SF1:21', ziel: '+B1', blatt: 2, x: 120, y: 168 },
  { nr: 2, innen: '–KF1:13', aussen: '–SF1:22', ziel: '+B1', blatt: 2, x: 176, y: 272 },
  { nr: 3, innen: '–KF1:A1', aussen: '–SF2:14', ziel: '+B1', blatt: 2, x: 120, y: 373 },
  { nr: 4, innen: '–KF1:24', aussen: '–BL1:3', ziel: '+T1', blatt: 2, x: 410, y: 168 },
  { nr: 5, innen: '–KF2:13', aussen: '–BL1:4', ziel: '+T1', blatt: 2, x: 474, y: 272 },
  { nr: 6, innen: '–KF2:A1', aussen: '–BL2:4', ziel: '+T1', blatt: 2, x: 410, y: 373 },
  { nr: 7, innen: '–QA1:14', aussen: '–PF1', ziel: '+B1', blatt: 3, x: 270, y: 172 },
  { nr: 8, innen: '–FC1:22', aussen: '–PF2', ziel: '+B1', blatt: 3, x: 430, y: 172 },
  { nr: 9, innen: '0 V', aussen: '–PF1, –PF2', ziel: '+B1', blatt: 3, x: 430, y: 334 },
  { nr: 10, innen: '', aussen: '' }, { nr: 11, innen: '', aussen: '' }, { nr: 12, innen: '', aussen: '' },
];
export const XD1 = ['L1', 'L2', 'L3', 'N', 'PE', 'U', 'V', 'W', 'PE'] as const;
/** Adern des Kabels zu einem Ort: belegte Klemmen zählen. */
export const adern = (ort: '+B1' | '+T1') => XG1.filter((x) => x.ziel === ort).length;

// ---------- Kontaktspiegel und Querverweise ----------

/** Kontakt eines Relais oder Schützes: Zahlen, Blatt und Spalte. */
export interface Verweis { geraet: string; nr: string; blatt: number; spalte: number; zweck: string }
const spalteVon = (x: number) => Math.floor((x - 8) / 156) + 1;
const ZWECK: Record<string, string> = {
  KF1a: 'hält –KF1 nach dem Loslassen von EIN', KF1b: 'gibt die Niveausteuerung frei', KF2a: 'hält –KF2, bis der Tank leer ist',
  KF2b: 'schaltet das Schütz –QA1', QA1a: 'schaltet die Leuchte «Pumpe läuft»', FC1a: 'gibt die Steuerung frei', FC1b: 'schaltet die Leuchte «Störung»',
};
export const VERWEISE: Verweis[] = TEILE.flatMap(({ blatt, teil: t }) => (t.t === 'kontakt' && ZWECK[t.id!] ? [{ geraet: t.n, nr: t.nr!.join('–'), blatt, spalte: spalteVon(t.x), zweck: ZWECK[t.id!] }] : []));
export const verweis = (geraet: string, nr: string) => VERWEISE.find((x) => x.geraet === geraet && x.nr === nr)!;
export const ref = (x: { blatt: number; spalte: number }) => `/${x.blatt}.${x.spalte}`;

// ---------- Simulation ----------

const id = (t: Teil) => ('id' in t && t.id ? t.id : 'n' in t ? t.n : '');
/** Defekte: Leitung oder Kontakt unterbrochen (ids der Drähte «von>nach») oder Kontakt klebt (dauernd zu). */
export interface Defekt { offen?: [string, string][]; klebt?: string }
/** Spielt Schritte durch. –FC1 = eingeschaltet, –BL1/–BL2 = Schwimmer oben. */
export function laufen(schritte: Schritt[], def: Defekt = {}): Anlage {
  const weg = new Set((def.offen ?? []).map((x) => x.join('>')));
  const leitungen: Leitung[] = DRAEHTE.filter((x) => !weg.has(`${x.von}>${x.nach}`)).map((x) => [x.von, x.nach]);
  if (def.klebt) leitungen.push([`${def.klebt}.o`, `${def.klebt}.u`]);
  const a = new Anlage(TEILE.map((x) => x.teil), leitungen);
  a.laufe();
  for (const s of schritte) a.schritt(s);
  return a;
}
/** Ist ein Verbraucher eingeschaltet? */
export const an = (a: Anlage, n: string) => a.z.last.has(n);
/** Motorschutzschalter ein, EIN kurz gedrückt. */
export const EIN: Schritt[] = [{ druecke: ['–FC1'] }, { tippe: ['–SF2'] }];
/** Tank steigt bis über beide Schwimmer: Pumpe läuft. */
export const VOLL: Schritt[] = [...EIN, { druecke: ['–BL1'] }, { druecke: ['–BL2'] }];
/** Pegel sinkt wieder unter –BL2, aber noch über –BL1. */
export const SINKT: Schritt[] = [...VOLL, { los: ['–BL2'] }];
export const LEER: Schritt[] = [...SINKT, { los: ['–BL1'] }];
export { id as teilId };

// ---------- Masse der Geräte (mm), Montageplatte und Tabellen ----------

export const PLATTE = { b: 360, h: 460 } as const;
/** Höhenlage der Achsen ab Unterkante Platte. */
export const ACHSEN = { klemmen: 60, kanal2: 135, relais: 215, kanal1: 295, schutz: 385 } as const;
export const KANAL = 40;
export interface Geraet { n: string; b: number; h: number }
export const SCHUTZ: Geraet[] = [{ n: '–FC1', b: 54, h: 90 }, { n: '–FC2', b: 18, h: 85 }, { n: '–TB1', b: 40, h: 100 }];
export const RELAIS: Geraet[] = [{ n: '–QA1', b: 45, h: 80 }, { n: '–KF1', b: 27, h: 78 }, { n: '–KF2', b: 27, h: 78 }];
export const KLEMME = { gross: 6.2, klein: 5.2, halter: 6 } as const;

/** Mindestquerschnitt TB S. 465, Verlegeart B2, 3 belastete Adern (mehradrige Leitung im Rohr oder Kanal). */
export const TB_B2_3: Record<number, number> = { 10: 1.5, 16: 2.5, 20: 2.5 };
/** Verdrahtung im Schaltschrank nach Automatiker-Lehrgang S. 111. */
export const LG_QUER: Record<number, number> = { 10: 1, 16: 1.5, 20: 2.5 };

// ---------- Rechnungen ----------

/** Volumen in Litern, Masse in mm. */
export const liter = (l: number, b: number, h: number) => (l * b * h) / 1e6;
/** Laufzeit der Pumpe in min: Die Pumpe fördert, der Zulauf läuft weiter. */
export const laufzeit = (V: number, Qp: number, Qz: number) => V / (Qp - Qz);
/** Scheinleistung eines Drehstrommotors in VA (Grenze für die Leistung auf dem Typenschild). */
export const schein = (U: number, I: number) => Math.sqrt(3) * U * I;
export const achsabstand = (kanal: number, frei: number, h: number) => kanal / 2 + frei + h / 2;
