// Bilder zum Kapitel «Störungssuche in Schaltungen». Eigene Schaltungen und Motive.
// Referenz: Automatiker-Lehrgang s115-1, s116-1, s116-3, s116-4, s117-2, s118-3, s119-1, s122-1, s123-2, s125-4. Schaltzeichen: TB S. 446–449.
import { blatt, C, el, line, ref, txt } from '../../../core/draw/svg';
import type { Klemme, SchaltplanAsk } from '../../../core/types';
import { netze } from '../../../core/schaltplan';
import { schaltung } from '../../elektro/gemischt/bilder';
import { flaechen, zeichneTeil, type Teil, type TKontakt } from '../schaltung/teile';
import { blitz, kreuz, lesePlan, messplan, nummer, ROT, sicherungStehend, stromweg, tabelle, type Blitz, type MessOpt } from './messplan';

type S = SVGSVGElement;
const FETT = { 'font-size': 18, 'font-weight': 600 }, NORM = { 'font-size': 18 };
const D2 = { 'stroke-width': 2 };
const mitte = { 'text-anchor': 'middle' as const };
const taster = (n: string, x: number, y: number, art: 's' | 'o' = 's'): TKontakt => ({ t: 'kontakt', n, x, y, art });
const kontakt = (n: string, id: string, x: number, y: number, art: 's' | 'o' = 's'): TKontakt => ({ t: 'kontakt', n, id, x, y, art, bet: 'relais' });
const last = (n: string, x: number, y: number, art: 'relais' | 'leuchte' | 'magnet' = 'relais'): Teil => ({ t: 'last', n, x, y, art });
const punkt = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));

// ---------- Fehlerarten im Schema (sb1, sb2) ----------

export type Art = 'kurz' | 'leiter' | 'erd' | 'bruch' | 'windung' | 'kontakt';
export const ARTNAME: Record<Art, string> = { kurz: 'Kurzschluss', leiter: 'Leiterschluss', erd: 'Erdschluss', bruch: 'Leiterunterbruch', windung: 'Windungsschluss', kontakt: 'Schlechter Kontakt' };
const artPlan = lesePlan(400, [
  { t: 'netz', x: 90, x2: 500, yo: 50, yu: 360 },
  taster('–SF1', 200, 130), last('–KF1', 200, 265), { ...taster('–SF2', 380, 130) }, last('–KF2', 380, 265),
], ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', '–SF2.o > +', '–SF2.u > –KF2.o', '–KF2.u > -']);
/** Zwei Relais mit je einem Taster, dazu eine Fehlerstelle. weg = Strom im Fehlerfall einfärben. */
export function fehlerSchema(art: Art | null, o: { weg?: boolean; titel?: string } = {}): S {
  if (art === 'windung') return wicklung({ mark: true, titel: o.titel });
  if (art === 'kontakt') return klemme({ titel: o.titel });
  const heiss: Record<string, string[]> = { kurz: ['–SF1.o > +', '–SF1.u > –KF1.o'], leiter: ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', '–SF2.u > –KF2.o', '–KF2.u > -'], erd: ['–SF1.o > +', '–SF1.u > –KF1.o'], bruch: ['–SF1.o > +', '–SF1.u > –KF1.o'] };
  const w = o.weg && art ? heiss[art] : [];
  const s = messplan(artPlan, {
    titel: o.titel ?? 'Stromlaufplan mit zwei Tastern und zwei Relais', sicherung: [{ x: 200, y: 90 }, { x: 380, y: 90, n: '–FC2' }],
    farbe: (l) => (w.includes(`${l[0]} > ${l[1]}`) ? C.V : undefined),
    z: { betaetigt: new Set(o.weg ? ['–SF1'] : []), last: new Set(o.weg && art === 'leiter' ? ['–KF1', '–KF2'] : []) },
    blitz: art === 'kurz' ? [{ x1: 204, y1: 228, x2: 262, y2: 357 }] : art === 'leiter' ? [{ x1: 204, y1: 228, x2: 376, y2: 228 }] : art === 'erd' ? [{ x1: 204, y1: 228, x2: 268, y2: 287 }] : [],
    bruch: art === 'bruch' ? [[200, 228]] : [], kalt: art === 'bruch' ? ['–KF1.o'] : [],
  });
  if (art === 'bruch' && o.weg) line(s, 200, 238, 200, 266, { 'stroke-width': 2.6 }); // hinter dem Unterbruch kein Strom
  erde(s, 470, 360); // 0 V ist geerdet
  if (art === 'erd') erde(s, 272, 292);
  return s;
}
/** Erdzeichen, Anschluss oben (x, y). */
function erde(s: S, x: number, y: number) {
  line(s, x, y, x, y + 12, D2);
  [18, 11, 5].forEach((b, i) => line(s, x - b, y + 12 + i * 7, x + b, y + 12 + i * 7, D2));
}

// ---------- Fünf Fehlerstellen (sb3) ----------

export type Stelle5 = 1 | 2 | 3 | 4 | 5;
/** kurz = löst die Sicherung aus, sobald –SF1 gedrückt ist. */
export const STELLEN5: Record<Stelle5, { kurz: boolean; b: Blitz; msg: string }> = {
  1: { kurz: true, b: { x1: 164, y1: 232, x2: 214, y2: 367, nx: 224, ny: 286 }, msg: 'Weg: +24 V, –SF1, Blitz, 0 V. Kein Verbraucher liegt dazwischen: Kurzschluss.' },
  2: { kurz: true, b: { x1: 334, y1: 232, x2: 384, y2: 367, nx: 394, ny: 286 }, msg: 'Die Leuchte –PF1 ist überbrückt. Zieht –KF1 an, führt der Weg ohne Verbraucher nach 0 V: Kurzschluss.' },
  3: { kurz: false, b: { x1: 164, y1: 214, x2: 326, y2: 214, nx: 246, ny: 238 }, msg: 'Zwei Leitungen sind verbunden, auf jedem Weg liegt aber noch ein Verbraucher: Leiterschluss, keine Auslösung.' },
  4: { kurz: false, b: { x1: 184, y1: 64, x2: 166, y2: 206, nx: 206, ny: 150 }, msg: 'Der Blitz überbrückt nur den Taster –SF1. Die Spule –KF1 liegt noch im Weg: Leiterschluss. Das Relais zieht dauernd an.' },
  5: { kurz: false, b: { x1: 334, y1: 214, x2: 486, y2: 214, nx: 416, ny: 238 }, msg: 'Hinter dem Blitz liegt noch der Magnet –MB1: Leiterschluss. Der Magnet bekommt Strom, obwohl –BG1 nicht betätigt ist.' },
};
const fuenfPlan = lesePlan(400, [
  { t: 'netz', x: 90, x2: 550, yo: 60, yu: 370 },
  taster('–SF1', 160, 125), last('–KF1', 160, 285), kontakt('–KF1', 'KF1a', 330, 125), last('–PF1', 330, 285, 'leuchte'),
  { t: 'kontakt', n: '–BG1', x: 490, y: 125, art: 's', bet: 'sensor' }, last('–MB1', 490, 285, 'magnet'),
], ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –PF1.o', '–PF1.u > -', '–BG1.o > +', '–BG1.u > –MB1.o', '–MB1.u > -']);
/** Fehlerstellen als Blitze 1 bis 5. nur: Auswahl. loesung: Leiterschlüsse grau. */
export function fuenfFehler(nur: Stelle5[], o: { loesung?: boolean; gedrueckt?: boolean } = {}): S {
  const s = messplan(fuenfPlan, {
    titel: 'Stromlaufplan mit nummerierten Fehlerstellen',
    z: { betaetigt: new Set(o.gedrueckt ? ['–SF1', '–KF1'] : []) },
    blitz: nur.map((n) => ({ ...STELLEN5[n].b, nr: String(n), farbe: o.loesung && !STELLEN5[n].kurz ? C.GRAU : ROT })),
  });
  s.append(el('rect', { x: 102, y: 52, width: 34, height: 16, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 119, 42, '–FC1', { ...FETT, ...mitte });
  return s;
}

// ---------- Umkehrsteuerung (sb4) ----------

export type Umkehr = 'verriegelung' | 'taster';
const umPlan = lesePlan(500, [
  { t: 'netz', x: 90, x2: 560, yo: 45, yu: 470 },
  taster('–SF0', 170, 80, 'o'), taster('–SF1', 170, 185), kontakt('–QA1', 'QA1h', 270, 185), kontakt('–QA2', 'QA2v', 170, 285, 'o'), last('–QA1', 170, 380),
  taster('–SF2', 420, 185), kontakt('–QA2', 'QA2h', 545, 185), kontakt('–QA1', 'QA1v', 420, 285, 'o'), last('–QA2', 420, 380),
], ['–SF0.o > +', '–SF0.u > –SF1.o', 'QA1h.o > –SF1.o', '–SF1.u > QA2v.o', 'QA1h.u > –SF1.u', 'QA2v.u > –QA1.o', '–QA1.u > -',
  '–SF2.o > –SF1.o', 'QA2h.o > –SF2.o', '–SF2.u > QA1v.o', 'QA2h.u > –SF2.u', 'QA1v.u > –QA2.o', '–QA2.u > -']);
/** Umkehrsteuerung für ein Hubtor: –QA1 auf, –QA2 zu. fehler: Leiterschluss über dem Öffner –QA1 bzw. über dem Taster –SF2. */
export function umkehr(fehler: Umkehr | null, o: { an?: ('–QA1' | '–QA2')[]; druck?: string[]; titel?: string } = {}): S {
  const s = messplan(umPlan, {
    titel: o.titel ?? 'Steuerstromkreis einer Umkehrsteuerung mit zwei Schützen',
    z: { betaetigt: new Set([...(o.druck ?? []), ...(o.an ?? [])]), last: new Set(o.an ?? []) },
    blitz: fehler === 'verriegelung' ? [{ x1: 460, y1: 274, x2: 460, y2: 362 }] : fehler === 'taster' ? [{ x1: 440, y1: 170, x2: 440, y2: 262 }] : [],
  });
  // Der Öffner ragt rechts vor: Blitz daneben, mit kurzen Stichen zur Leitung
  if (fehler === 'verriegelung') for (const y of [274, 362]) line(s, 420, y, 460, y, { stroke: ROT, 'stroke-width': 2.6 });
  txt(s, 170, 494, 'Tor auf', { ...NORM, ...mitte }); txt(s, 420, 494, 'Tor zu', { ...NORM, ...mitte });
  return s;
}

// ---------- Schutzdiode (sb5) ----------

/** Relais mit paralleler Diode. richtig: Kathode (Strich) an +24 V. strom: –SF1 gedrückt, Stromweg orange. */
export function diodeSchema(richtig: boolean, o: { gedrueckt?: boolean; strom?: boolean } = {}): S {
  const s = messplan(lesePlan(390, [{ t: 'netz', x: 90, x2: 480, yo: 50, yu: 355 }, taster('–SF1', 220, 125), last('–KF1', 220, 260)],
    ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -']), {
    titel: 'Relais mit paralleler Diode', sicherung: [{ x: 220, y: 88 }], z: { betaetigt: new Set(o.gedrueckt ? ['–SF1'] : []), last: new Set(o.gedrueckt && richtig ? ['–KF1'] : []) },
    farbe: (l) => (o.strom && (l[0].startsWith('–SF1') || (richtig && l[0] === '–KF1.u')) ? C.V : undefined),
  });
  const x = 340, f = o.strom && !richtig ? C.V : C.INK, L = { stroke: f, 'stroke-width': 2.4 };
  line(s, 220, 222, x, 222, L); line(s, x, 222, x, 355, L);
  punkt(s, 220, 222); punkt(s, x, 355);
  const y = 290, k = richtig ? -1 : 1; // Spitze zeigt zur Kathode
  s.append(el('polygon', { points: `${x - 14},${y - 13 * k} ${x + 14},${y - 13 * k} ${x},${y + 13 * k}`, fill: '#fff', stroke: f, 'stroke-width': 2.4 }));
  line(s, x, y - 13, x, y + 13, L); line(s, x - 14, y + 13 * k, x + 14, y + 13 * k, L);
  txt(s, x + 26, y + 6, '–RA1', FETT);
  return s;
}

// ---------- Wicklung (sb1, sb8, sb9) ----------

/** Spule auf einem Kern mit 6 Windungen. teil = überbrückter Anteil in Sechsteln von unten. mark: nur Fehlerpfeil. */
export function wicklung(o: { mark?: boolean; teil?: number; ohneFehler?: boolean; oben?: string; unten?: string; RU?: string; titel?: string; I?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Spule mit Fehler zwischen zwei Windungen');
  s.append(el('rect', { x: 230, y: 24, width: 60, height: 282, fill: '#e6e8ee', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 260, 45, 'Kern', { ...NORM, ...mitte });
  const n = 6, y0 = 58, d = 38, teil = o.teil ?? 2, yk = (i: number) => y0 + i * d;
  line(s, 120, y0, 230, y0, { 'stroke-width': 3 }); line(s, 120, yk(n), 290, yk(n), { 'stroke-width': 3 });
  for (let i = 0; i < n; i++) {
    const kurz = !o.ohneFehler && !o.mark && i >= n - teil, f = kurz ? ROT : C.INK;
    s.append(el('path', { d: `M230,${yk(i)} C212,${yk(i)} 212,${yk(i) + 4} 230,${yk(i) + 5} L290,${yk(i) + 14} C312,${yk(i) + 17} 312,${yk(i + 1) - 2} 290,${yk(i + 1)}${i < n - 1 ? ` L230,${yk(i + 1)}` : ''}`, fill: 'none', stroke: f, 'stroke-width': 3 }));
  }
  for (const [y, t] of [[y0, 'A1'], [yk(n), 'A2']] as const) { s.append(el('circle', { cx: 116, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); txt(s, 100, y + 6, t, { ...FETT, 'text-anchor': 'end' }); }
  if (!o.ohneFehler) {
    const a = yk(n - teil) - 8, b = yk(n) - 10;
    blitz(s, { x1: 316, y1: a, x2: 316, y2: b });
    if (o.RU) txt(s, 338, (a + b) / 2 + 6, o.RU, { ...FETT, fill: ROT });
    if (o.unten) txt(s, 338, (a + b) / 2 + 34, o.unten, NORM);
    if (o.oben) txt(s, 338, (y0 + a) / 2 + 6, o.oben, NORM);
  } else if (o.oben) txt(s, 338, 170, o.oben, NORM);
  if (o.I) { line(s, 134, y0 - 16, 196, y0 - 16, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }); txt(s, 126, y0 - 28, o.I, { ...FETT, fill: C.M }); }
  return s;
}
/** Ersatzschaltung: heiler Teil in Reihe zu (überbrückter Teil parallel R_F). */
export const ersatz = (o: { heil: string; kurz: string; RU: string; I?: string; U?: string; Uk?: string }) => schaltung(
  { t: 'S', k: [{ t: 'R', n: 'R_h', w: o.heil }, { t: 'P', u: o.Uk, k: [{ t: 'R', n: 'R_k', w: o.kurz }, { t: 'R', n: 'R_F', w: o.RU, hl: true }] }] },
  { titel: 'Ersatzschaltung der Spule mit Windungsschluss', U: o.U, I: o.I });

/** Quelle mit Innenwiderstand, Leitung und Übergangswiderstand am Fehlerort in Reihe. */
export const kurzKreis = (o: { U: string; r: [string, string][]; I?: string; hl?: number; ac?: boolean }) => {
  const s = kreisDC(o);
  // Wechselspannung: Klemmen heissen L und N statt + und −
  if (o.ac) s.querySelectorAll('text').forEach((t) => { if (t.textContent === '+') t.textContent = 'L'; else if (/^[−–-]$/.test(t.textContent ?? '')) t.textContent = 'N'; });
  return s;
};
const kreisDC = (o: { U: string; r: [string, string][]; I?: string; hl?: number }) => schaltung(
  { t: 'S', k: o.r.map(([n, w], i) => ({ t: 'R' as const, n, w, hl: o.hl === i })) }, { titel: 'Kurzschlusskreis: nur kleine Widerstände in Reihe', U: o.U, I: o.I });

// ---------- Klemme mit Übergangswiderstand (sb10) ----------

/** Schraubklemme im Schnitt mit eingeklemmtem Leiter. heiss: Übergangswiderstand glüht. */
export function klemme(o: { RU?: string; I?: string; P?: string; heiss?: boolean; titel?: string } = {}): S {
  const s = blatt(270, o.titel ?? 'Schraubklemme mit Übergangswiderstand');
  s.append(el('rect', { x: 240, y: 90, width: 160, height: 96, fill: '#f0dfa8', stroke: C.INK, 'stroke-width': 2 }), el('rect', { x: 240, y: 132, width: 160, height: 26, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  // Klemmschraube
  s.append(el('rect', { x: 306, y: 62, width: 28, height: 66, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 2 }), el('rect', { x: 294, y: 44, width: 52, height: 20, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 2 }));
  line(s, 311, 64, 311, 128); line(s, 329, 64, 329, 128); // Gewinde
  // Leiter links (gut verschraubt: Schiene), rechts lose Litze
  s.append(el('rect', { x: 60, y: 138, width: 230, height: 14, fill: '#d08a4e', stroke: C.INK, 'stroke-width': 1.5 }), el('rect', { x: 306, y: 138, width: 94, height: 14, fill: '#d08a4e', stroke: C.INK, 'stroke-width': 1.5 }), el('rect', { x: 400, y: 134, width: 170, height: 22, fill: '#8fa3b8', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 60, y: 134, width: 180, height: 22, fill: '#8fa3b8', stroke: C.INK, 'stroke-width': 1.5 }));
  if (o.heiss) for (const [r, a] of [[34, 0.16], [22, 0.28], [11, 0.55]] as const) s.append(el('circle', { cx: 298, cy: 145, r, fill: '#ff6a00', opacity: a }));
  blitz(s, { x1: 196, y1: 232, x2: 294, y2: 158 });
  txt(s, 190, 246, o.RU ?? 'Übergangswiderstand R_K', { ...FETT, fill: ROT, 'text-anchor': 'end', ...(o.RU ? {} : { x: 260, y: 254 }) });
  if (o.I) { line(s, 90, 116, 170, 116, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }); txt(s, 90, 102, o.I, { ...FETT, fill: C.M }); }
  if (o.P) txt(s, 420, 208, o.P, { ...FETT, fill: C.V });
  return s;
}

// ---------- Strompfad mit Messpunkten A bis E (sb11–sb15) ----------

const PX = 190;
export const BUCHST = ['A', 'B', 'C', 'D', 'E'] as const;
const PY = [118, 203, 289, 375, 468];
export const PUNKTE = BUCHST.map((n, i) => ({ n, x: PX, y: PY[i], lx: PX - 36 }));
const pfadPlan = lesePlan(520, [
  { t: 'netz', x: 90, x2: 600, yo: 50, yu: 496 },
  taster('–SF0', PX, 130, 'o'), taster('–SF1', PX, 216), { t: 'kontakt', n: '–BG1', x: PX, y: 302, art: 's', bet: 'sensor' }, last('–KF1', PX, 388),
  kontakt('–KF1', 'KF1a', 560, 216), last('–PF1', 560, 388, 'leuchte'),
], ['–SF0.o > +', '–SF0.u > –SF1.o', '–SF1.u > –BG1.o', '–BG1.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –PF1.o', '–PF1.u > -']);
/** Unterbruchstelle b: 0 Sicherung, 1 –SF0, 2 –SF1, 3 –BG1, 4 Spule –KF1, 5 Leitung nach E. null = heil. */
export const ORT = ['zwischen +24 V und A', 'zwischen A und B', 'zwischen B und C', 'zwischen C und D', 'zwischen D und E', 'zwischen E und 0 V'];
export const ORTTEIL = ['die Sicherung –FC1', 'der Taster –SF0', 'der Taster –SF1', 'der Sensor –BG1', 'die Spule –KF1', 'die Leitung nach 0 V'];
const ORTXY: [number, number][] = [[PX, 88], [PX, 162], [PX, 248], [PX, 334], [PX, 418], [PX, 482]];
/** Spannung der Punkte A bis E gegen 0 V, wenn –SF1 gedrückt und –BG1 bedämpft ist. */
export const spannungen = (b: number | null) => BUCHST.map((_, i) => (b === null ? (i <= 3 ? 24 : 0) : i < b ? 24 : 0));
export interface PfadOpt { b?: number | null; loesung?: boolean; ruhe?: boolean; meter?: MessOpt['meter']; werte?: string[]; ohnePunkte?: boolean; hoehe?: number; zeigeBruch?: boolean; /** Relais –KF1 fällt nicht an, obwohl der Unterbruch nicht gezeigt wird */ aus?: boolean; /** Beschriftung der Messzeile */ zeile?: string }
export function pfad(o: PfadOpt = {}): S {
  const b = o.b === undefined ? null : o.b, u = spannungen(b), zu = !o.ruhe;
  const w = (i: number) => (o.loesung && u[i] ? C.V : undefined);
  const s = messplan({ ...pfadPlan, hoehe: o.hoehe ?? 520 }, {
    titel: 'Strompfad des Relais –KF1 mit Messpunkten', sicherung: [{ x: PX, y: 88 }],
    farbe: (l) => (l[0] === '–SF0.o' ? w(0) : l[0] === '–SF0.u' ? w(1) : l[0] === '–SF1.u' ? w(2) : l[0] === '–BG1.u' ? w(3) : l[0] === '–KF1.u' ? w(4) : o.loesung && b === null && l[0].startsWith('KF1a') ? C.V : undefined),
    z: { betaetigt: new Set([...(zu ? ['–SF1', '–BG1'] : []), ...(zu && b === null && !o.aus ? ['–KF1'] : [])]), last: new Set(o.loesung && b === null ? ['–KF1', '–PF1'] : []) },
    bruch: (o.loesung || o.zeigeBruch) && b !== null ? [ORTXY[b]] : [],
    punkte: o.ohnePunkte ? [] : PUNKTE, meter: o.meter,
    tabelle: o.werte ? { x: 60, y: 528, b0: 130, bw: 70, zeilen: [['Punkt', ...BUCHST], [o.zeile ?? 'gegen 0 V', ...o.werte]], farbe: (z, j) => (z && j && o.loesung && o.werte![j - 1].startsWith('24') ? C.V : z === 0 && j ? C.L : undefined) } : undefined,
  });
  // Unterbruch auf einer Leitung: davor 24 V, dahinter nicht
  if (o.loesung && b === 0) { line(s, PX, 50, PX, 78, { stroke: C.V, 'stroke-width': 2.4 }); }
  if (o.loesung && b === 5) { line(s, PX, 491, PX, 496, { 'stroke-width': 2.8 }); punkt(s, PX, 496); }
  return s;
}
export const VOLT = (i: number, wert?: string): NonNullable<MessOpt['meter']> => ({ art: 'V', x: 380, y: 270, rot: [PX, PY[i]], schwarz: [380, 496], wert });
/** Voltmeter über einem Bauteil: zwischen Punkt i und i+1. */
export const VOLTUEBER = (i: number, wert?: string): NonNullable<MessOpt['meter']> => ({ art: 'V', x: 370, y: (PY[i] + PY[i + 1]) / 2 - 30, rot: [PX, PY[i]], schwarz: [PX, PY[i + 1]], wert });

/** sb13: Voltmeter selbst anschliessen. von, nach = Index des Messpunkts (rot, schwarz). */
export function meterAnschliessen(k: string, von: number, nach: number, warum: [string, string]): SchaltplanAsk {
  const mx = 400, my = 290;
  const klemmen: Klemme[] = [
    ...PUNKTE.map((p): Klemme => ({ id: p.n, name: `Punkt ${p.n}`, x: p.x, y: p.y, ri: 'r' })),
    { id: 'V', name: 'Voltmeter Buchse V (rot)', x: mx - 60, y: my - 22, ri: 'l' }, { id: 'COM', name: 'Voltmeter Buchse COM (schwarz)', x: mx - 60, y: my + 22, ri: 'l' },
  ];
  const teile = pfadPlan.teile, soll: [string, string][] = [['V', BUCHST[von]], ['COM', BUCHST[nach]]];
  const wo = (n: Map<string, string>, q: string) => BUCHST.filter((p) => n.get(p) === n.get(q));
  return {
    kind: 'schaltplan', k, klemmen, soll, warum,
    sperr: [[mx - 40, my - 60, 100, 120], ...teile.flatMap((t) => flaechen(t).sperr)], weich: teile.flatMap((t) => flaechen(t).weich),
    basis: () => {
      const s = pfad({ b: null });
      s.append(el('rect', { x: mx - 40, y: my - 58, width: 96, height: 116, rx: 8, fill: '#f4f6f9', stroke: C.INK, 'stroke-width': 2.4 }));
      txt(s, mx + 14, my + 9, 'V', { 'font-size': 28, 'font-weight': 700, ...mitte });
      for (const [t, y, f] of [['rot', my - 22, ROT], ['COM', my + 22, '#3a3f45']] as const) {
        line(s, mx - 60, y, mx - 40, y, { 'stroke-width': 2.4 });
        s.append(el('circle', { cx: mx - 28, cy: y, r: 6, fill: f })); txt(s, mx - 34, y + (t === 'COM' ? 28 : -16), t, { 'font-size': 17 });
      }
      return s;
    },
    probe: (leitungen) => {
      const n = netze(klemmen.map((x) => x.id), leitungen), r = wo(n, 'V'), c = wo(n, 'COM');
      const z: { text: string; ok: boolean }[] = [];
      if (n.get('V') === n.get('COM')) z.push({ text: 'Beide Buchsen hängen am gleichen Punkt. Das Voltmeter zeigt 0 V.', ok: false });
      else if (r.length !== 1 || c.length !== 1) z.push({ text: 'Jede Buchse gehört an genau einen Messpunkt.', ok: false });
      else if (r[0] === BUCHST[nach] && c[0] === BUCHST[von]) z.push({ text: 'Die Messspitzen sind vertauscht. Die Anzeige wird negativ. Rot gehört auf die Seite von +24 V.', ok: false });
      else if (r[0] === BUCHST[von] && c[0] === BUCHST[nach]) z.push({ text: `Das Voltmeter misst zwischen ${r[0]} und ${c[0]}.`, ok: true });
      else z.push({ text: `Das Voltmeter misst zwischen ${r[0]} und ${c[0]}. Gesucht ist ein anderes Bauteil.`, ok: false });
      return { ok: z.every((x) => x.ok), zeilen: z };
    },
  };
}

// ---------- Symptome eingrenzen (sb16) ----------

const syPlan = lesePlan(440, [
  { t: 'netz', x: 90, x2: 560, yo: 55, yu: 405 },
  taster('–SF1', 170, 115), last('–KF1', 170, 285), kontakt('–KF1', 'KF1a', 350, 115), last('–PF1', 350, 285, 'leuchte'), last('–MB1', 500, 285, 'magnet'),
], ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –PF1.o', '–PF1.u > -', '–MB1.o > –PF1.o', '–MB1.u > -']);
export const SY_ORT: { x: number; y: number; name: string }[] = [
  { x: 170, y: 85, name: 'Leitung vor –SF1' }, { x: 170, y: 230, name: 'Leitung zwischen –SF1 und –KF1' }, { x: 170, y: 375, name: 'Leitung von –KF1 nach 0 V' },
  { x: 350, y: 85, name: 'Leitung vor dem Kontakt –KF1' }, { x: 350, y: 205, name: 'Leitung nach dem Kontakt –KF1' }, { x: 350, y: 375, name: 'Leitung von –PF1 nach 0 V' }, { x: 500, y: 375, name: 'Leitung von –MB1 nach 0 V' },
];
export function symptomBild(o: { an?: string[]; bruch?: number[]; ohneNr?: boolean } = {}): S {
  const an = o.an ?? [];
  const s = messplan(syPlan, { titel: 'Relais schaltet Leuchte und Magnetventil', z: { betaetigt: new Set(['–SF1', ...(an.includes('–KF1') ? ['–KF1'] : [])]), last: new Set(an) }, bruch: (o.bruch ?? []).map((i) => [SY_ORT[i].x, SY_ORT[i].y]) });
  if (!o.ohneNr) SY_ORT.forEach((p, i) => { line(s, p.x, p.y, p.x + 24, p.y, { stroke: C.L, 'stroke-width': 1.5 }); s.append(el('circle', { cx: p.x, cy: p.y, r: o.bruch?.includes(i) ? 0 : 4, fill: C.L })); nummer(s, p.x + 34, p.y, String(i + 1)); });
  return s;
}

// ---------- Kurzschlussort eingrenzen (sb17) ----------

const kPlan = lesePlan(520, [
  { t: 'netz', x: 90, x2: 600, yo: 50, yu: 496 },
  taster('–SF1', PX, 130), taster('–SF2', PX, 216, 'o'), { t: 'kontakt', n: '–BG1', x: PX, y: 302, art: 'o', bet: 'rolle' }, last('–KF1', PX, 388),
  kontakt('–KF1', 'KF1a', 560, 216), last('–PF1', 560, 388, 'leuchte'),
], ['–SF1.o > +', '–SF1.u > –SF2.o', '–SF2.u > –BG1.o', '–BG1.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –PF1.o', '–PF1.u > -']);
const KPU = [{ n: 'A', x: PX, y: 203, lx: PX - 36 }, { n: 'B', x: PX, y: 289, lx: PX - 36 }, { n: 'C', x: PX, y: 375, lx: PX - 36 }];
/** Ohmmeter gegen 0 V, –SF2 und –BG1 offen gehalten. ort 0..2 = Kurzschluss bei A, B, C. */
export function kurzSuche(o: { ort?: number; werte?: string[]; meterAn?: number; offen?: boolean; wert?: string; gedrueckt?: boolean } = {}): S {
  const y = o.ort === undefined ? 0 : KPU[o.ort].y;
  return messplan(kPlan, {
    titel: 'Strompfad mit Kurzschluss, Punkte A bis C', sicherung: [{ x: PX, y: 88 }],
    z: { betaetigt: new Set([...(o.offen ? ['–SF2', '–BG1'] : []), ...(o.gedrueckt ? ['–SF1'] : [])]) }, punkte: KPU,
    farbe: (l) => (o.gedrueckt && o.ort !== undefined && ['–SF1.o', '–SF1.u', '–SF2.u', '–BG1.u'].indexOf(l[0]) <= o.ort + 1 && ['–SF1.o', '–SF1.u', '–SF2.u', '–BG1.u'].includes(l[0]) ? ROT : undefined),
    meter: o.meterAn === undefined ? undefined : { art: 'Ω', x: 420, y: 270, rot: [PX, KPU[o.meterAn].y], schwarz: [420, 496], wert: o.wert },
    blitz: o.ort === undefined ? [] : [{ x1: PX + 5, y1: y, x2: PX + 90, y2: 492 }],
    tabelle: o.werte ? { x: 60, y: 528, b0: 160, bw: 90, zeilen: [['Punkt', 'A', 'B', 'C'], ['gegen 0 V', ...o.werte]], farbe: (z, j) => (z === 0 && j ? C.L : z && j && o.ort === j - 1 ? ROT : undefined) } : undefined,
  });
}

// ---------- Paralleler Verbraucher (sb18) ----------

/** Spule und Leuchte parallel hinter dem Taster, Ohmmeter an der Spule. ab: Spule einseitig abgeklemmt. bruch: Spule defekt. */
export function parallelMess(o: { R1: string; R2: string; wert?: string; ab?: boolean; bruch?: boolean }): S {
  const s = messplan(lesePlan(400, [{ t: 'netz', x: 90, x2: 570, yo: 45, yu: 360 }, taster('–SF1', 230, 80), last('–KF1', 230, 240), last('–PF1', 440, 240, 'leuchte')],
    ['–SF1.o > +', '–SF1.u > –KF1.o', '–PF1.o > –SF1.u', '–KF1.u > -', '–PF1.u > -']), {
    titel: 'Spule und Leuchte parallel, Ohmmeter an der Spule', meter: { art: 'Ω', x: 70, y: 230, rot: [230, 232], schwarz: [230, 310], wert: o.wert }, bruch: o.bruch ? [[230, 270]] : [],
  });
  txt(s, 256, 262, o.R1, NORM); txt(s, 464, 276, o.R2, NORM);
  // Trennstelle zwischen Spule und 0 V: Dort läuft nur der Strom der Spule. Über der Verzweigung bliebe die Leuchte parallel.
  if (o.ab) { line(s, 230, 326, 230, 344, { stroke: '#fff', 'stroke-width': 7 }); s.append(el('circle', { cx: 230, cy: 325, r: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: 230, cy: 346, r: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); txt(s, 246, 341, 'abgeklemmt', { ...FETT, fill: C.L }); }
  return s;
}

// ---------- Bauteile prüfen: Spule, Sensor, Trafo (sb19–sb21) ----------

/** Relaisspule ausgebaut am Ohmmeter, mit Typenschild. */
export function spuleMessen(o: { schild: string; wert?: string }): S {
  const s = blatt(250, 'Relaisspule am Ohmmeter');
  s.append(el('rect', { x: 90, y: 70, width: 170, height: 110, rx: 8, fill: '#f4f6f9', stroke: C.INK, 'stroke-width': 2.4 }), el('rect', { x: 142, y: 92, width: 66, height: 40, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  txt(s, 175, 164, o.schild, { ...FETT, ...mitte }); txt(s, 175, 56, '–KF1', { ...FETT, ...mitte });
  line(s, 142, 112, 90, 112, D2); line(s, 208, 112, 260, 112, D2);
  for (const [x, t] of [[90, 'A1'], [260, 'A2']] as const) { s.append(el('circle', { cx: x, cy: 112, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); txt(s, x + (x < 100 ? -12 : 12), 100, t, { ...FETT, 'text-anchor': x < 100 ? 'end' : 'start' }); }
  // Multimeter
  s.append(el('rect', { x: 420, y: 34, width: 150, height: 184, rx: 12, fill: '#2f3a48', stroke: C.INK, 'stroke-width': 2 }), el('rect', { x: 436, y: 50, width: 118, height: 50, rx: 4, fill: '#dfe8d4' }));
  txt(s, 495, 83, o.wert ?? '?', { 'font-size': 23, 'font-weight': 700, ...mitte });
  s.append(el('circle', { cx: 495, cy: 142, r: 22, fill: '#18212b', stroke: '#8fa3b8', 'stroke-width': 2 })); line(s, 495, 142, 508, 126, { stroke: '#fff', 'stroke-width': 4 });
  txt(s, 530, 126, 'Ω', { ...FETT, fill: '#fff' }); txt(s, 446, 126, 'V', { ...FETT, fill: '#fff' });
  s.append(el('circle', { cx: 462, cy: 196, r: 6, fill: ROT }), el('circle', { cx: 528, cy: 196, r: 6, fill: '#000' }));
  s.append(el('path', { d: 'M260,112 C330,112 340,196 462,196', fill: 'none', stroke: ROT, 'stroke-width': 3 }), el('path', { d: 'M90,112 C20,150 20,236 180,236 L470,236 C520,236 528,226 528,196', fill: 'none', stroke: '#3a3f45', 'stroke-width': 3 }));
  return s;
}

export type SensorFall = 'speisung' | 'sensor' | 'spule' | 'lampe';
/** Dreileitersensor mit Relais und Leuchte. werte: Messwerte [BN–BU, BK–BU], Relais, Leuchte. */
export function sensorBild(o: { fall?: SensorFall; werte?: string[]; loesung?: boolean } = {}): S {
  const s = blatt(o.werte ? 540 : 380, 'Sensor –BG1 mit Relais –KF1 und Leuchte –PF1'), yo = 40, yu = 345;
  const f = o.loesung ? o.fall : undefined;
  for (const [y, n] of [[yo, '+24 V'], [yu, '0 V']] as const) { line(s, 110, y, 580, y, D2); s.append(el('circle', { cx: 106, cy: y, r: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); txt(s, 94, y + 6, n, { ...FETT, 'text-anchor': 'end' }); }
  line(s, 200, yo, 200, 130, { 'stroke-width': 2.4, stroke: f && f !== 'speisung' ? C.V : C.INK }); line(s, 200, 240, 200, yu, { 'stroke-width': 2.4 });
  s.append(el('rect', { x: 140, y: 130, width: 120, height: 110, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }), el('polygon', { points: '180,168 196,184 180,200 164,184', fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  line(s, 176, 173, 176, 195, D2); line(s, 184, 173, 184, 195, D2);
  txt(s, 128, 190, '–BG1', { ...FETT, 'text-anchor': 'end' });
  const sig = f === 'spule' || f === 'lampe' ? C.V : C.INK;
  line(s, 260, 185, 380, 185, { 'stroke-width': 2.4, stroke: sig }); line(s, 380, 185, 380, 215, { 'stroke-width': 2.4, stroke: sig });
  const kf = last('–KF1', 380, 215), ko = kontakt('–KF1', 'k', 520, 85), pf = last('–PF1', 520, 215, 'leuchte'), z = { betaetigt: new Set(f === 'lampe' ? ['–KF1'] : []) };
  zeichneTeil(s, kf, { last: new Set(f === 'lampe' ? ['–KF1'] : []) }); line(s, 380, 275, 380, yu, { 'stroke-width': 2.4 });
  line(s, 520, yo, 520, 85, { 'stroke-width': 2.4, stroke: f === 'lampe' ? C.V : C.INK }); zeichneTeil(s, ko, z); line(s, 520, 145, 520, 215, { 'stroke-width': 2.4, stroke: f === 'lampe' ? C.V : C.INK });
  zeichneTeil(s, pf); line(s, 520, 275, 520, yu, { 'stroke-width': 2.4 });
  stromweg(s, [kf, ko, pf], (k) => ((k === '–KF1.o' && (f === 'spule' || f === 'lampe')) || (f === 'lampe' && ['k.o', 'k.u', '–PF1.o'].includes(k)) ? C.V : undefined), z);
  for (const [x, y] of [[200, yo], [200, yu], [380, yu], [520, yo], [520, yu]]) punkt(s, x, y);
  txt(s, 210, 112, 'BN', FETT); txt(s, 210, 266, 'BU', FETT); txt(s, 274, 176, 'BK', FETT);
  if (f === 'speisung') kreuz(s, 200, 80); if (f === 'sensor') { blitz(s, { x1: 300, y1: 100, x2: 262, y2: 140 }); } if (f === 'spule') kreuz(s, 380, 245); if (f === 'lampe') kreuz(s, 520, 245);
  if (o.werte) tabelle(s, { x: 60, y: 388, b0: 380, bw: 130, zeilen: [['Teil steht vor dem Sensor', 'Befund'], ['Spannung BN gegen BU', o.werte[0]], ['Spannung BK gegen BU', o.werte[1]], ['Relais –KF1 klickt', o.werte[2]]], h: 34 });
  return s;
}

/** Transformator mit Klemmen 1–2 (primär) und 3–4 (sekundär), daneben Messwerttabelle. */
export function trafoMessen(o: { fall?: TrafoFall; werte?: [string, string, string]; loesung?: boolean } = {}): S {
  const s = blatt(o.werte ? 420 : 250, 'Kleintransformator mit Klemmen 1 bis 4');
  const w = (x: number, k: 1 | -1, farbe: string = C.INK) => { let d = `M${x},60`; for (let i = 0; i < 4; i++) d += ` a16,16 0 0 ${k > 0 ? 1 : 0} 0,32`; s.append(el('path', { d, fill: 'none', stroke: farbe, 'stroke-width': 3 })); };
  w(250, 1); w(390, -1);
  for (const x of [313, 327]) line(s, x, 48, x, 200, { 'stroke-width': 3 });
  for (const [x, y, n] of [[250, 60, '1'], [250, 188, '2'], [390, 60, '3'], [390, 188, '4']] as const) {
    const a = x < 300 ? 150 : 490; line(s, x, y, a, y, { 'stroke-width': 2.4 }); s.append(el('circle', { cx: a, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); txt(s, a + (x < 300 ? -14 : 14), y + 6, n, { ...FETT, 'text-anchor': x < 300 ? 'end' : 'start' });
  }
  txt(s, 170, 130, 'primär', { ...NORM, ...mitte }); txt(s, 170, 154, '230 V', { ...NORM, ...mitte }); txt(s, 474, 130, 'sekundär', { ...NORM, ...mitte }); txt(s, 474, 154, '24 V', { ...NORM, ...mitte });
  txt(s, 320, 34, '–TA1', { ...FETT, ...mitte });
  const f = o.loesung ? o.fall : undefined;
  if (f === 'bruch') kreuz(s, 250, 124); if (f === 'windung') blitz(s, { x1: 362, y1: 74, x2: 362, y2: 142 }); if (f === 'wicklung') blitz(s, { x1: 276, y1: 108, x2: 366, y2: 140 });
  if (o.werte) tabelle(s, { x: 60, y: 238, b0: 170, bw: 165, h: 36, zeilen: [['Klemmen', 'neu', 'jetzt'], ['1–2 (primär)', TRAFO_NEU[0], o.werte[0]], ['3–4 (sekundär)', TRAFO_NEU[1], o.werte[1]], ['1–3 (Trennung)', TRAFO_NEU[2], o.werte[2]]], farbe: (z, j) => (o.loesung && z && j === 2 && o.werte![z - 1] !== TRAFO_NEU[z - 1] ? ROT : undefined) });
  return s;
}
export type TrafoFall = 'bruch' | 'windung' | 'wicklung';
export const TRAFO_NEU: [string, string, string] = ['46 Ω', '1,2 Ω', '∞'];

// ---------- Ablauf, Ausfallkurve, Protokoll (sb22–sb24) ----------

export const ABLAUF = ['Informieren', 'Fehler überlegen', 'Sichtprüfung', 'Funktionsprüfung', 'Diagnose', 'Messen: Befund', 'Beheben'];
/** Sieben Schritte untereinander. luecken = Index der leeren Kästen. */
export function ablauf(o: { luecken?: number[]; hervor?: number[]; bis?: number } = {}): S {
  const s = blatt(396, 'Ablauf der Störungsbehebung in sieben Schritten');
  ABLAUF.slice(0, o.bis ?? 7).forEach((t, i) => {
    const y = 14 + i * 54, leer = o.luecken?.includes(i), hell = o.hervor?.includes(i);
    if (i) { line(s, 330, y - 14, 330, y - 3, { stroke: C.GRAU, 'stroke-width': 2 }); s.append(el('polygon', { points: `324,${y - 8} 336,${y - 8} 330,${y}`, fill: C.GRAU })); }
    s.append(el('rect', { x: 170, y, width: 320, height: 40, rx: 8, fill: leer ? '#fff' : hell ? '#fff3bf' : '#eef2f7', stroke: leer ? C.V : hell ? '#e0b400' : C.INK, 'stroke-width': 2, ...(leer ? { 'stroke-dasharray': '7 5' } : {}) }));
    txt(s, 146, y + 27, `${i + 1}`, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'end', fill: C.L });
    txt(s, 330, y + 27, leer ? '?' : t, { 'font-size': 20, 'font-weight': 600, ...mitte, fill: leer ? C.V : C.INK });
  });
  return s;
}

/** Ausfallrate über dem Alter («Badewannenkurve»). phase 0..2 hervorheben, namen anschreiben. */
export function badewanne(o: { phase?: number; namen?: boolean; bis?: number } = {}): S {
  const s = blatt(320, 'Ausfallrate über dem Alter eines Bauteils'), x0 = 90, y0 = 260, G = [x0, 210, 450, 580];
  if (o.phase !== undefined) s.append(el('rect', { x: G[o.phase], y: 40, width: G[o.phase + 1] - G[o.phase], height: y0 - 40, fill: '#fff3bf' }));
  line(s, x0, y0, 606, y0, { ...D2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, 26, { ...D2, 'marker-end': ref(s, 'D') });
  for (const x of G.slice(1, 3)) line(s, x, 50, x, y0, { stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
  s.append(el('path', { d: `M${x0 + 8},64 C130,160 160,200 ${G[1]},206 L${G[2]},206 C500,200 540,150 574,66`, fill: 'none', stroke: C.V, 'stroke-width': 3.4 }));
  txt(s, 606, y0 + 48, 'Alter', { ...NORM, 'text-anchor': 'end' });
  txt(s, 60, 160, 'Ausfallrate', { ...NORM, ...mitte, transform: 'rotate(-90 60 160)' });
  [0, 1, 2].slice(0, o.bis ?? 3).forEach((i) => { const m = (G[i] + G[i + 1]) / 2; nummer(s, m, y0 + 22, String(i + 1)); if (o.namen) txt(s, i === 0 ? m + 14 : m, i === 1 ? 176 : 34, ['Frühausfälle', 'Zufallsausfälle', 'Verschleiss'][i], { ...FETT, ...mitte }); });
  return s;
}

/** Ausgefülltes Reparaturprotokoll als Tabelle [Feld, Eintrag]. rot = Zeile hervorheben. */
export function protokoll(zeilen: [string, string][], o: { rot?: number; titel?: string } = {}): S {
  const h = 42, s = blatt(60 + zeilen.length * h, 'Ausgefülltes Reparaturprotokoll');
  txt(s, 40, 30, o.titel ?? 'Reparaturprotokoll', { 'font-size': 20, 'font-weight': 700 });
  zeilen.forEach(([a, b], i) => {
    const y = 44 + i * h, r = o.rot === i;
    s.append(el('rect', { x: 40, y, width: 170, height: h, fill: '#eef2f7', stroke: C.GRAU, 'stroke-width': 1.4 }), el('rect', { x: 210, y, width: 394, height: h, fill: r ? '#fff3bf' : '#fff', stroke: r ? ROT : C.GRAU, 'stroke-width': r ? 2.4 : 1.4 }));
    txt(s, 50, y + 27, a, { 'font-size': 17, 'font-weight': 600 }); txt(s, 220, y + 27, b, { 'font-size': 17, fill: r ? ROT : C.INK });
  });
  return s;
}
export { sicherungStehend };
