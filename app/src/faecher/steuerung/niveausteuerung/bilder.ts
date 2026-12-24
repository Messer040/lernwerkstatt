// Bilder zum Kapitel «niveausteuerung»: Anlagenbild, Stromlaufplan Blatt 1 bis 3, Montageplatte, Klemmenplan, Bediengerät, Stückliste, Diagramme.
// Eigene Motive. Referenz für den Aufbau: Automatiker-Lehrgang s098-1 (Anlage), s101-1 (Platte), s104-1 (Klemmen), s106-1 (Bediengerät), s108-1 bis s110-1 (Schema); TB S. 446–447 (Schaltzeichen).
import { C, LB, blatt, el, line, massH, massV, ref as url, strichpunkt, txt } from '../../../core/draw/svg';
import { zeichneTeil } from '../schaltung/teile';
import type { Anlage } from '../schaltung/sim';
import { fmt } from '../../../core/zahl';
import { ACHSEN, DRAEHTE, KANAL, KNOTEN, PLATTE, RELAIS, SCHIENE, SCHUTZ, TEILE, VERWEISE, XD1, XG1, ref, teilId, type Geraet, type Klem } from './anlage';

type S = SVGSVGElement;
type A = Record<string, string | number>;
type R4 = [number, number, number, number];
/** Masszahlen am Handy lesbar: mindestens 19 Einheiten. */
const gross = (s: S): S => { s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size') ?? 0) < 17.4) t.setAttribute('font-size', '19'); }); return s; };
const FS = 18, KL = 17.8;
const D = { stroke: C.INK, 'stroke-width': 2 };
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) => line(s, x1, y1, x2, y2, { ...D, ...o });
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const M = { 'text-anchor': 'middle' }, E = { 'text-anchor': 'end' };
const P = (s: S, dd: string, o: A = {}) => s.append(el('path', { d: dd, fill: 'none', ...D, ...o }));
const kreis = (s: S, cx: number, cy: number, r: number, o: A = {}) => s.append(el('circle', { cx, cy, r, fill: '#fff', ...D, ...o }));
const kasten = (s: S, x: number, y: number, width: number, height: number, o: A = {}) => s.append(el('rect', { x, y, width, height, fill: '#fff', ...D, ...o }));
/** Gruppe mit Versatz: darin wie auf einem eigenen Blatt zeichnen. */
function gruppe(s: S, dy: number, zeichne: (g: S) => void) {
  const g = el('g', { transform: `translate(0 ${dy})`, 'data-mid': s.getAttribute('data-mid') ?? '' });
  zeichne(g as unknown as S);
  s.append(g);
}
/** Gelbe Fläche hinter einer Stelle: «hier schaust du jetzt hin». */
const marke = (s: S, [x, y, w, h]: R4) => s.append(el('rect', { x, y, width: w, height: h, rx: 7, fill: '#ffe066', opacity: 0.55, 'data-marke': 1 }));

// ---------- Blatt 2 und 3 ----------

/** Stellen zum Hervorheben: Teile (id), Klemmen (K1 …) und Kontaktspiegel (S:–KF1). */
const quer = (k: Klem) => k.nr === 2 || k.nr === 5;
function ort(n: string): { blatt: 2 | 3; r: R4 } | undefined {
  const t = TEILE.find((x) => teilId(x.teil) === n);
  if (t && (t.teil.t === 'kontakt' || t.teil.t === 'last')) return { blatt: t.blatt, r: [t.teil.x - 78, t.teil.y - 2, 108, 66] };
  const kl = /^K(\d+)$/.exec(n) && XG1.find((x) => x.nr === Number(n.slice(1)));
  if (kl && kl.blatt) return { blatt: kl.blatt, r: quer(kl) ? [kl.x! - 18, kl.y! - 30, 36, 42] : [kl.x! - 11, kl.y! - 13, 46, 26] };
  if (n.startsWith('S:')) { const c = TEILE.find((x) => x.teil.t === 'last' && x.teil.n === n.slice(2)); if (c?.teil.t === 'last') return { blatt: c.blatt, r: [c.teil.x - 82, SCHIENE[c.blatt].u + 8, 164, 50] }; }
  return undefined;
}
export interface BlattOpt {
  /** Zustand: orange = an 24 V */
  a?: Anlage;
  /** gelb hervorheben */
  marke?: string[];
  /** falscher Eintrag im Kontaktspiegel: Schlüssel «–KF1 13–14» → angezeigter Verweis */
  spiegel?: Record<string, string>;
  /** Kontaktspiegel weglassen */
  ohneSpiegel?: boolean;
}
export const HOEHE: Record<2 | 3, number> = { 2: 586, 3: 480 };
const TITEL = { 2: 'Blatt 2: Steuerung 24 V DC', 3: 'Blatt 3: Ausgänge und Meldungen' } as const;

function kopf(s: S, nr: number, titel: string, h: number) {
  s.append(el('rect', { x: 8, y: 4, width: 624, height: h - 8, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
  L(s, 8, 30, 632, 30, { 'stroke-width': 1 });
  for (let i = 0; i < 4; i++) { if (i) L(s, 8 + i * 156, 4, 8 + i * 156, 30, { 'stroke-width': 1 }); T(s, 86 + i * 156, 23, String(i + 1), { ...M, 'font-weight': 600 }); }
  L(s, 8, h - 32, 632, h - 32, { 'stroke-width': 1 });
  T(s, 20, h - 12, titel, { 'font-weight': 600 }); T(s, 622, h - 12, `Blatt ${nr} von 3`, { ...E, 'font-size': KL });
}
function steuerblatt(s: S, b: 2 | 3, o: BlattOpt) {
  const { o: yo, u: yu } = SCHIENE[b], h = HOEHE[b], heiss = (n: string) => !!o.a?.z.druck.has(n);
  o.marke?.forEach((n) => { const x = ort(n); if (x?.blatt === b) marke(s, x.r); });
  kopf(s, b, TITEL[b], h);
  L(s, 14, yo, 626, yo, o.a ? { stroke: C.V, 'stroke-width': 2.4 } : {}); L(s, 14, yu, 626, yu);
  T(s, 16, yo - 8, '+24 V'); T(s, 74, yo - 8, b === 2 ? '/1.3' : '/2.4', { 'font-size': KL, fill: C.L }); if (b === 2) T(s, 624, yo - 8, '/3.1', { ...E, 'font-size': KL, fill: C.L });
  T(s, 16, yu - 7, '0 V');
  for (const x of DRAEHTE.filter((q) => q.blatt === b)) P(s, `M${x.weg.map((p) => p.join(',')).join(' L')}`, heiss(x.von === '+' ? '+' : x.von) && o.a ? { stroke: C.V, 'stroke-width': 2.4 } : {});
  for (const [x, y] of KNOTEN[b]) s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
  const z = o.a ? { betaetigt: new Set([...o.a.z.gedrueckt, ...o.a.z.relais]), last: o.a.z.last } : { betaetigt: new Set<string>(), last: new Set<string>() };
  for (const t of TEILE.filter((x) => x.blatt === b)) {
    zeichneTeil(s, t.teil, z);
    if (t.teil.t !== 'kontakt' && t.teil.t !== 'last') continue;
    const { x, y } = t.teil;
    if (t.ref) T(s, x - 20, y + 58, t.ref, { ...E, 'font-size': KL, fill: C.L });
    if (t.ort) T(s, t.teil.t === 'last' ? x - 24 : x - 20, y + 58, t.ort, { ...E, 'font-size': KL, fill: C.GRAU });
    if (t.teil.t === 'kontakt' && t.teil.bet === 'rolle') P(s, `M${x - 46},${y + 40} q4,-5 8,0 t8,0 t8,0`, { 'stroke-width': 1.5 }); // Schwimmer auf der Wasserlinie
    if (t.teil.t === 'last' && t.teil.art !== 'leuchte') { T(s, x + 7, y + 13, 'A1', { 'font-size': KL }); T(s, x + 7, y + 59, 'A2', { 'font-size': KL }); }
  }
  for (const q of XG1.filter((x) => x.blatt === b)) { kreis(s, q.x!, q.y!, 5); T(s, q.x! + (quer(q) ? 0 : 11), q.y! + (quer(q) ? -10 : 6), `:${q.nr}`, { ...(quer(q) ? M : {}), 'font-size': KL, 'font-weight': 600 }); }
  if (b === 2) { T(s, 104, 174, '–XG1', { ...E, 'font-size': KL }); T(s, 394, 174, '–XG1', { ...E, 'font-size': KL }); }
  else { T(s, 254, 178, '–XG1', { ...E, 'font-size': KL }); T(s, 414, 340, '–XG1', { ...E, 'font-size': KL }); T(s, 270, 318, 'Pumpe läuft', M); T(s, 456, 232, 'Störung'); }
  if (o.ohneSpiegel) return;
  for (const t of TEILE.filter((x) => x.blatt === b && x.teil.t === 'last' && x.teil.art === 'relais')) {
    if (t.teil.t !== 'kontakt' && t.teil.t !== 'last') continue;
    const n = t.teil.n, x = t.teil.x;
    VERWEISE.filter((v) => v.geraet === n).forEach((v, i) => T(s, x, yu + 26 + i * 22, `${v.nr}  ${o.spiegel?.[`${n} ${v.nr}`] ?? ref(v)}`, { ...M, 'font-size': KL, fill: C.L }));
    if (n === '–QA1') T(s, x, yu + 48, '1–6  /1.2', { ...M, 'font-size': KL, fill: C.L });
  }
}
export function blatt2(o: BlattOpt = {}): S { const s = blatt(HOEHE[2], 'Stromlaufplan Blatt 2, Steuerstromkreis'); steuerblatt(s, 2, o); return s; }
export function blatt3(o: BlattOpt = {}): S { const s = blatt(HOEHE[3], 'Stromlaufplan Blatt 3, Ausgänge und Meldungen'); steuerblatt(s, 3, o); return s; }
/** Blatt 2 und 3 untereinander. */
export function beide(o: BlattOpt = {}): S {
  const s = blatt(HOEHE[2] + HOEHE[3] + 14, 'Stromlaufplan Blatt 2 und Blatt 3');
  gruppe(s, 0, (g) => steuerblatt(g, 2, o)); gruppe(s, HOEHE[2] + 14, (g) => steuerblatt(g, 3, o));
  return s;
}

// ---------- Blatt 1: Hauptstromkreis ----------

const ORT1: Record<string, R4> = {
  '–QB1': [18, 100, 190, 68], '–FC1': [168, 284, 142, 104], '–QA1': [168, 408, 142, 68], '–FC2': [424, 284, 146, 68], '–TB1': [366, 392, 134, 74], '–MA1': [204, 528, 104, 78], '–XD1': [18, 60, 150, 36],
};
function pol(s: S, x: number, y: number, art: 'trenn' | 'schutz' | 'schuetz' | 'ls') {
  L(s, x, y, x, y + 16); L(s, x, y + 44, x - 13, y + 18); L(s, x, y + 44, x, y + 60);
  if (art === 'trenn') L(s, x - 5, y + 16, x + 5, y + 16);
  if (art === 'schuetz') P(s, `M${x},${y + 16} a5,5 0 0 1 0,-9`);
  if (art === 'ls' || art === 'schutz') { L(s, x - 5, y + 11, x + 5, y + 21); L(s, x - 5, y + 21, x + 5, y + 11); }
}
/** Hauptstromkreis. ohne: Beschriftung eines Geräts durch «?» ersetzen. */
export function blatt1(o: { marke?: string[]; ohne?: string } = {}): S {
  const h = 680, s = blatt(h, 'Stromlaufplan Blatt 1, Hauptstromkreis'), n = (t: string) => (t === o.ohne ? '?' : t);
  o.marke?.forEach((m) => ORT1[m] && marke(s, ORT1[m]));
  kopf(s, 1, 'Blatt 1: Hauptstromkreis 3 × 400 V AC', h);
  const X = [38, 66, 94], N = 122, PE = 150, y = { L1: 192, L2: 210, L3: 228, N: 246, PE: 264 };
  T(s, 20, 54, '–XD1'); ['L1', 'L2', 'L3', 'N', 'PE'].forEach((t, i) => { const x = [...X, N, PE][i]; T(s, x, 76, t, { ...M, 'font-size': KL }); kreis(s, x, 88, 5); });
  X.forEach((x, i) => { L(s, x, 93, x, 104); pol(s, x, 104, 'trenn'); L(s, x, 164, x, [y.L1, y.L2, y.L3][i]); });
  L(s, 32, 136, 88, 136, { 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
  T(s, 162, 140, n('–QB1'), { 'font-weight': 600 });
  const gest = { 'stroke-dasharray': '10 5' }, pe = (len: number) => ({ 'stroke-dasharray': strichpunkt(len, { d: 1.2 }) });
  L(s, N, 93, N, y.N, gest); L(s, PE, 93, PE, y.PE, pe(170));
  for (const [t, yy] of Object.entries(y)) { const x0 = { L1: X[0], L2: X[1], L3: X[2], N, PE }[t]!; L(s, x0, yy, 590, yy, t === 'N' ? gest : t === 'PE' ? pe(590 - x0) : {}); T(s, 598, yy + 6, t, { 'font-size': KL }); }
  const dot = (x: number, yy: number) => s.append(el('circle', { cx: x, cy: yy, r: 4, fill: C.INK }));
  // Motorzweig
  const G = [232, 260, 288], pm = 322;
  G.forEach((x, i) => {
    const yy = [y.L1, y.L2, y.L3][i]; dot(x, yy); L(s, x, yy, x, 288); pol(s, x, 288, 'schutz'); L(s, x, 348, x, 354);
    kasten(s, x - 14, 354, 28, 28); P(s, `M${x},354 v7 h-7 v14 h7 v7`, { 'stroke-width': 1.6 });
    L(s, x, 382, x, 410); pol(s, x, 410, 'schuetz'); L(s, x, 470, x, 496); kreis(s, x, 501, 5); L(s, x, 506, [240, 260, 280][i], 542);
    T(s, x + 8, 507, 'UVW'[i], { 'font-size': KL });
  });
  L(s, 226, 320, 282, 320, { 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }); L(s, 226, 442, 282, 442, { 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
  T(s, 212, 326, n('–FC1'), { ...E, 'font-weight': 600 }); T(s, 212, 448, n('–QA1'), { ...E, 'font-weight': 600 }); T(s, 212, 468, '/3.1', { ...E, 'font-size': KL, fill: C.L });
  T(s, 212, 507, '–XD1', { ...E, 'font-size': KL });
  T(s, 306, 322, '13–14 /2.1', { 'font-size': KL, fill: C.L }); T(s, 306, 344, '21–22 /3.3', { 'font-size': KL, fill: C.L });
  kreis(s, 260, 568, 34); T(s, 260, 565, 'M', { ...M, 'font-size': 22, 'font-weight': 600 }); T(s, 260, 586, '3~', M);
  dot(pm, y.PE); L(s, pm, y.PE, pm, 300, pe(36)); L(s, pm, 354, pm, 568, pe(214)); L(s, pm, 568, 294, 568); kreis(s, pm, 501, 5); T(s, pm + 9, 507, 'PE', { 'font-size': KL });
  T(s, 212, 574, n('–MA1'), { ...E, 'font-weight': 600 }); T(s, 336, 584, '0,75 kW'); T(s, 336, 606, '1,9 A');
  // Netzteil
  const a = 440, b = 470; dot(a, y.L1); dot(b, y.N);
  L(s, a, y.L1, a, 288); pol(s, a, 288, 'ls'); L(s, a, 348, a, 398); L(s, b, y.N, b, 398, gest);
  T(s, 500, 322, n('–FC2'), { 'font-weight': 600 }); T(s, 500, 344, '6 A', { 'font-size': KL });
  kasten(s, 424, 398, 64, 62); L(s, 424, 460, 488, 398); T(s, 432, 420, '~', { 'font-size': 22 }); T(s, 464, 452, '=', { 'font-size': 22 });
  T(s, 418, 436, n('–TB1'), { ...E, 'font-weight': 600 });
  dot(482, y.PE); L(s, 482, y.PE, 482, 398, pe(134)); L(s, a, 460, a, 520); L(s, b, 460, b, 520); T(s, a - 6, 540, '+24 V', { ...E }); T(s, b + 2, 540, '0 V'); T(s, 455, 562, '/2.1', { ...M, 'font-size': KL, fill: C.L });
  return s;
}

// ---------- Anlagenbild ----------

export interface AnlagenOpt { pegel: number; pumpe?: boolean; frage?: boolean; masse?: { b: string; h: string }; zeigePumpe?: boolean; ein?: string; aus?: string; titel?: string }
/** Schmutztank im Schnitt. pegel 0 (leer) bis 1 (voll). –BL2 bei 0,75, –BL1 bei 0,25. */
export function anlage(o: AnlagenOpt): S {
  const s = blatt(350, o.titel ?? 'KSS-Hebestation: Schmutztank mit zwei Schwimmerschaltern und Pumpe'), x0 = 90, x1 = 360, yo = 110, yu = 300, hoch = (q: number) => yu - q * (yu - yo);
  const yp = hoch(o.pegel);
  s.append(el('rect', { x: x0, y: yp, width: x1 - x0, height: yu - yp, fill: '#cfe6df' })); L(s, x0, yp, x1, yp, { stroke: C.M, 'stroke-width': 2 });
  // Behälterwand im Schnitt
  s.append(el('path', { d: `M${x0 - 10},${yo - 14} H${x0} V${yu} H${x1} V${yo - 14} H${x1 + 10} V${yu + 10} H${x0 - 10} Z`, fill: url(s, 'hat'), ...D }));
  // Zulauf von der Schleifmaschine
  L(s, 20, 72, 128, 72, { 'stroke-width': 3 }); L(s, 128, 72, 128, 100, { 'stroke-width': 3 }); L(s, 20, 84, 116, 84, { 'stroke-width': 3 }); L(s, 116, 84, 116, 100, { 'stroke-width': 3 });
  T(s, 20, 60, o.ein ?? 'von der Schleifmaschine'); s.append(el('path', { d: 'M118,106 L126,106 L122,118 Z', fill: C.M }));
  // Schwimmerschalter: hängt herunter oder schwimmt auf
  const schwimmer = (x: number, q: number, n: string) => {
    const y = hoch(q), auf = o.pegel > q; L(s, x, 84, x, y - 22, { 'stroke-width': 1.6 });
    const g = el('g', { transform: `translate(${x} ${y - 22}) rotate(${auf ? -80 : 0})` }); g.append(el('rect', { x: -9, y: 0, width: 18, height: 34, rx: 8, fill: '#ffd166', ...D })); s.append(g);
    L(s, x - 14, y, x + 54, y, { 'stroke-width': 1, 'stroke-dasharray': '8 5' }); T(s, x + 66, Math.abs(o.pegel - q) < 0.06 ? y - 9 : y + 6, n, { 'font-weight': 600 }); // Wasserspiegel auf Schalthöhe: Name darüber
  };
  schwimmer(166, 0.75, '–BL2'); schwimmer(166, 0.25, '–BL1');
  // Saugleitung, Pumpe, Druckleitung
  L(s, 330, 286, 330, 90, { 'stroke-width': 3 }); L(s, 330, 90, 430, 90, { 'stroke-width': 3 }); L(s, 430, 90, 430, 174, { 'stroke-width': 3 }); P(s, 'M322,286 h16', { 'stroke-width': 3 });
  kreis(s, 430, 198, 24, o.pumpe ? { fill: '#fdf1e8', stroke: C.V } : {}); s.append(el('path', { d: 'M430,222 L418,204 H442 Z', fill: o.pumpe ? C.V : C.INK }));
  L(s, 430, 222, 430, 270, { 'stroke-width': 3 }); L(s, 430, 270, 540, 270, { 'stroke-width': 3 }); s.append(el('path', { d: 'M540,262 L556,270 L540,278 Z', fill: C.INK }));
  L(s, 454, 194, 484, 194); L(s, 454, 202, 484, 202); kreis(s, 508, 198, 24); T(s, 508, 196, 'M', { ...M, 'font-weight': 600 }); T(s, 508, 213, '3~', { ...M, 'font-size': KL });
  T(s, 430, 162, '', M); T(s, 446, 168, '–GP1'); T(s, 542, 204, '–MA1'); T(s, 446, 298, o.aus ?? 'zur Filteranlage');
  if (o.zeigePumpe) T(s, 470, 120, o.pumpe ? 'Pumpe läuft' : 'Pumpe steht', { fill: o.pumpe ? C.V : C.INK, 'font-weight': 600 });
  if (o.masse) { massV(s, hoch(0.75), hoch(0.25), 54, o.masse.h, x0 - 10); massH(s, x0, x1, 338, o.masse.b, yu + 10); }
  return gross(s);
}

/** Pegel über der Zeit. punkte: [Minute, Pegel 0..1]. ein: Bereiche, in denen die Pumpe läuft. */
export function pegelbild(o: { punkte: [number, number][]; ende: number; ein?: [number, number][]; marken?: { t: number; n: string }[]; frage?: number }): S {
  const s = blatt(300, 'Pegel im Tank über der Zeit'), x = (t: number) => 90 + (t / o.ende) * 510, y = (q: number) => 210 - q * 170;
  for (let t = 0; t <= o.ende; t += 2) { L(s, x(t), 40, x(t), 210, { stroke: '#d7dde4', 'stroke-width': 1 }); T(s, x(t), 232, String(t), { ...M, 'font-size': KL }); }
  for (const [q, n] of [[0.75, '–BL2'], [0.25, '–BL1']] as const) { L(s, 90, y(q), 600, y(q), { 'stroke-width': 1.4, 'stroke-dasharray': '8 5' }); T(s, 82, y(q) + 6, n, { ...E, 'font-weight': 600 }); }
  L(s, 90, 210, 610, 210); L(s, 90, 30, 90, 210); T(s, 98, 28, 'Pegel'); T(s, 612, 252, 't in min', E);
  P(s, `M${o.punkte.map(([t, q]) => `${x(t)},${y(q)}`).join(' L')}`, { stroke: C.L, 'stroke-width': 3 });
  o.ein?.forEach(([a, b]) => { s.append(el('rect', { x: x(a), y: 262, width: x(b) - x(a), height: 22, fill: '#fdf1e8', stroke: C.V, 'stroke-width': 2 })); });
  if (o.ein) T(s, 82, 279, 'Pumpe', E);
  o.marken?.forEach((k) => { const q = o.punkte; for (let i = 1; i < q.length; i++) if (q[i][0] >= k.t) { const f = (k.t - q[i - 1][0]) / (q[i][0] - q[i - 1][0]); kreis(s, x(k.t), y(q[i - 1][1] + f * (q[i][1] - q[i - 1][1])), 7, { fill: '#ffe066' }); break; } if (k.n) T(s, x(k.t), 54, k.n, { ...M, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 }); });
  return s;
}

// ---------- Montageplatte ----------

export interface PlattenOpt { marke?: string[]; masse?: boolean; schutz?: Geraet[]; nurSchiene?: boolean; breite?: string; frage?: string }
/** Montageplatte von vorn, Massstab 1 mm = 1,2 Einheiten. Höhen als steigende Bemassung ab Unterkante. */
export function platte(o: PlattenOpt = {}): S {
  const f = 1.2, x0 = 40, y0 = 30, W = PLATTE.b * f, H = PLATTE.h * f, s = blatt(H + 80, 'Montageplatte mit Tragschienen, Kabelkanälen und Geräten'), Y = (mm: number) => y0 + H - mm * f;
  kasten(s, x0, y0, W, H, { fill: '#f6f7f9' });
  for (const [dx, dy] of [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]]) kreis(s, x0 + dx, y0 + dy, 6);
  const kanal = (mm: number, n: string) => { if (o.marke?.includes(n)) marke(s, [x0 + 4, Y(mm) - KANAL * f / 2 - 5, W - 8, KANAL * f + 10]); kasten(s, x0 + 12, Y(mm) - KANAL * f / 2, W - 24, KANAL * f, { fill: o.marke?.includes(n) ? '#fff3bf' : '#fff' }); T(s, x0 + W / 2, Y(mm) + 6, 'Kabelkanal', { ...M, fill: C.GRAU }); };
  const schiene = (mm: number) => { for (const [d, w] of [[-17.5, 0], [-13, 0], [13, 0], [17.5, 0]]) L(s, x0 + 24, Y(mm) + d * f + w, x0 + W - 24, Y(mm) + d * f + w, { 'stroke-width': Math.abs(d) > 15 ? 2 : 1 }); };
  kanal(ACHSEN.kanal1, 'kanal1'); kanal(ACHSEN.kanal2, 'kanal2');
  const reihe = (mm: number, g: Geraet[]) => {
    schiene(mm);
    let x = x0 + 40;
    for (const q of g) {
      const w = q.b * f, h = q.h * f, an = o.marke?.includes(q.n);
      kasten(s, x, Y(mm) - h / 2, w, h, { fill: an ? '#ffe066' : '#fff' });
      const t = q.n === o.frage ? '?' : q.n;
      if (w > 48) T(s, x + w / 2, Y(mm) + 6, t, { ...M, 'font-weight': 600 }); else { const cx = x + w / 2 + 6; T(s, cx, Y(mm), t, { ...M, 'font-weight': 600, transform: `rotate(-90 ${cx} ${Y(mm)})` }); }
      x += w + (g === RELAIS ? 0 : 6);
    }
  };
  reihe(ACHSEN.schutz, o.schutz ?? SCHUTZ); reihe(ACHSEN.relais, RELAIS);
  schiene(ACHSEN.klemmen);
  const kw = 5.2 * f, kh = 48 * f; let x = x0 + 40;
  for (const [n, z] of [['–XD1', XD1.length], ['–XG1', XG1.length]] as const) {
    if (o.marke?.includes(n)) marke(s, [x - 6, Y(ACHSEN.klemmen) - kh / 2 - 6, z * kw + 12, kh + 12]);
    for (let i = 0; i < z; i++) kasten(s, x + i * kw, Y(ACHSEN.klemmen) - kh / 2, kw, kh, { fill: o.marke?.includes(n) ? '#fff3bf' : '#fff', 'stroke-width': 1.2 });
    const w = z * kw; s.append(el('rect', { x: x + w / 2 - 25, y: Y(ACHSEN.klemmen) - 12, width: 50, height: 24, fill: '#fff' })); T(s, x + w / 2, Y(ACHSEN.klemmen) + 6, n, { ...M, 'font-weight': 600 });
    x += w + 26;
  }
  if (o.masse !== false) {
    const xm = x0 + W + 46; L(s, xm, y0 + H, xm, Y(ACHSEN.schutz) - 20, { 'stroke-width': 1 }); kreis(s, xm, y0 + H, 4, { 'stroke-width': 1.2 }); L(s, x0 + W + 4, y0 + H, xm + 10, y0 + H, { 'stroke-width': 1 }); T(s, xm + 16, y0 + H + 6, '0', { fill: C.L });
    for (const mm of Object.values(ACHSEN)) { L(s, x0 + W - 14, Y(mm), xm + 10, Y(mm), { 'stroke-width': 1 }); s.append(el('path', { d: `M${xm},${Y(mm)} l-3,10.5 h6 Z`, fill: C.INK })); T(s, xm + 16, Y(mm) + 6, String(mm), { fill: C.L }); }
  }
  massH(s, x0, x0 + W, y0 + H + 34, String(PLATTE.b), y0 + H);
  return gross(s);
}

/** Ausschnitt: Kabelkanal und Gerät auf der Schiene, für den Achsabstand. */
export function abstandsbild(o: { kanal: string; frei: string; h: string; a: string; hoehe?: number }): S {
  const s = blatt(330, 'Ausschnitt: Kabelkanal und Gerät auf der Tragschiene'), gh = o.hoehe ?? 150, yk = 292 - 24, yg = yk - 24 - 34 - gh / 2;
  kasten(s, 150, yk - 24, 330, 48, { fill: '#f6f7f9' });
  for (const d of [-21, -15, 15, 21]) L(s, 150, yg + d, 480, yg + d, { 'stroke-width': Math.abs(d) > 20 ? 2 : 1 });
  kasten(s, 230, yg - gh / 2, 90, gh); T(s, 275, yg - 28, 'Gerät', M);
  for (const y of [yk, yg]) L(s, 136, y, 494, y, { 'stroke-width': 1, stroke: C.GRAU, 'stroke-dasharray': strichpunkt(358) });
  s.append(el('rect', { x: 196, y: yk - 12, width: 108, height: 24, fill: '#f6f7f9' })); T(s, 250, yk + 6, 'Kabelkanal', { ...M, fill: C.GRAU });
  const mass = (y1: number, y2: number, x: number, t: string, ab: number) => { massV(s, y1, y2, x, '', ab); const r = Math.abs(y1 - y2) > 60; T(s, r ? x + 10 : x + 10, (y1 + y2) / 2 + 6, t, { fill: C.L }); };
  massV(s, yg, yk, 90, o.a, 136); mass(yg + gh / 2, yk - 24, 360, o.frei, 320);
  massV(s, yg - gh / 2, yg + gh / 2, 560, o.h, 320); mass(yk - 24, yk + 24, 520, o.kanal, 480);
  return gross(s);
}

/** Seitenansicht im Schnitt: Schranktiefe. */
export function tiefenbild(o: { schiene: string; geraet: string; luft: string; tuer: string; T: string }): S {
  const s = blatt(330, 'Schaltschrank von der Seite im Schnitt'), x0 = 90, xs = 128, xg = 330, xb = 420, xt = 520;
  kasten(s, x0, 40, xt - x0, 200, { 'stroke-width': 0 });
  s.append(el('path', { d: `M${xt},40 H${x0} V240 H${xt} V230 H${x0 + 10} V50 H${xt} Z`, fill: url(s, 'hat'), ...D })); s.append(el('path', { d: `M${xt},36 h9 v208 h-9 Z`, fill: url(s, 'hat'), ...D }));
  kasten(s, x0 + 10, 62, 6, 156, { fill: C.STAHL }); P(s, `M${x0 + 16},104 h22 v14 M${x0 + 16},118 h14 v44 h-14 M${x0 + 38},176 v-14 M${x0 + 16},176 h22`, { 'stroke-width': 1.6 });
  kasten(s, xs, 86, xg - xs, 108); T(s, (xs + xg) / 2, 134, 'tiefstes', M); T(s, (xs + xg) / 2, 156, 'Gerät', M);
  kasten(s, xb, 116, xt - xb, 48); T(s, (xb + xt) / 2, 146, '–QB1', { ...M, 'font-weight': 600 }); kasten(s, xt + 9, 124, 20, 32); T(s, xt + 16, 62, 'Tür'); T(s, 190, 34, 'Montageplatte'); L(s, 184, 30, x0 + 13, 68, { 'stroke-width': 1 });
  massH(s, x0 + 16, xs, 276, '', 220); T(s, 98, 272, o.schiene, { ...E, fill: C.L }); massH(s, xs, xg, 276, o.geraet, 194); massH(s, xg, xb, 276, o.luft, 194, 164); massH(s, xb, xt, 276, o.tuer, 164, 244);
  massH(s, x0 + 16, xt, 312, o.T, 220, 244);
  return gross(s);
}

// ---------- Klemmenplan, Bediengerät, Stückliste ----------

const FARBE: Record<string, string> = { N: '#9fd0f2', PE: '#cfe26a' };
/** Klemmenplan der Leiste –XG1 (oben im Schrank, unten Kabel nach aussen). lueck: Klemmen, deren Ziel fehlt. */
export function klemmenplan(o: { marke?: number[]; lueck?: number[] } = {}): S {
  const s = blatt(330, 'Klemmenplan –XG1'), w = 47, x = (i: number) => 38 + i * w;
  T(s, 38, 24, '–XG1: im Schrank', { 'font-weight': 600 }); T(s, 38, 322, 'Kabel nach aussen (+B1, +T1)', { 'font-weight': 600 });
  XG1.forEach((k: Klem, i) => {
    const an = o.marke?.includes(k.nr), leer = o.lueck?.includes(k.nr);
    kasten(s, x(i), 132, w, 54, { fill: an ? '#ffe066' : '#eceff2' }); T(s, x(i) + w / 2, 165, String(k.nr), { ...M, 'font-weight': 600 });
    const hoch = (t: string, y: number, a: string) => T(s, x(i) + w / 2 + 6, y, t, { 'text-anchor': a, 'font-size': KL, transform: `rotate(-90 ${x(i) + w / 2 + 6} ${y})` });
    if (k.innen) { hoch(leer ? '?' : k.innen, 122, 'start'); hoch(k.aussen, 196, 'end'); } else hoch('Reserve', 122, 'start');
  });
  return s;
}
/** Leistungs- und Steuerklemmen mit Haltern auf der Schiene, für die Länge. */
export function leiste(o: { L: string; za: string; zb: string }): S {
  const s = blatt(230, 'Klemmenleisten auf der Tragschiene'), wa = 26, wb = 20, xs = 46;
  for (const y of [70, 76, 124, 130]) L(s, 24, y, 616, y, { 'stroke-width': y === 70 || y === 130 ? 2 : 1 });
  const halter = (x: number) => kasten(s, x, 58, 18, 84, { fill: '#c9d1da' });
  halter(xs); let x = xs + 18;
  XD1.forEach((n, i) => { kasten(s, x + i * wa, 50, wa, 100, { fill: FARBE[n] ?? '#eceff2' }); T(s, x + i * wa + wa / 2, 106, n, { ...M, 'font-size': KL }); });
  const xa = x; x += XD1.length * wa; halter(x); const xh = x; x += 18;
  for (let i = 0; i < 12; i++) { kasten(s, x + i * wb, 50, wb, 100, { fill: '#eceff2' }); T(s, x + i * wb + wb / 2, 106, i > 8 ? '' : String(i + 1), { ...M, 'font-size': KL }); }
  const e = x + 12 * wb; halter(e);
  T(s, (xa + xh) / 2, 34, o.za, M); T(s, (x + e) / 2, 34, o.zb, M);
  massH(s, xs, e + 18, 200, o.L, 142);
  return gross(s);
}
/** Bediengerät +B1 von vorn. */
export function bediengeraet(o: { namen?: boolean } = {}): S {
  const s = blatt(250, 'Bediengerät mit zwei Leuchten und zwei Tastern'), x = [170, 270, 370, 470];
  kasten(s, 110, 50, 420, 130, { rx: 8, fill: '#e9edf1' }); kasten(s, 84, 98, 26, 34); L(s, 20, 108, 84, 108, { 'stroke-width': 1.6 }); L(s, 20, 122, 84, 122, { 'stroke-width': 1.6 });
  [['Störung', '#f08a80', '–PF2'], ['läuft', '#fff', '–PF1'], ['EIN', '#fff', '–SF2'], ['AUS', '#4a5560', '–SF1']].forEach(([t, f, n], i) => {
    kreis(s, x[i], 126, 26); kreis(s, x[i], 126, 19, { fill: f }); if (i < 2) { L(s, x[i] - 13, 113, x[i] + 13, 139, { 'stroke-width': 1.4 }); L(s, x[i] + 13, 113, x[i] - 13, 139, { 'stroke-width': 1.4 }); }
    T(s, x[i], 84, t, M); L(s, x[i], 152, x[i], 200, { 'stroke-width': 1 }); T(s, x[i], 218, o.namen === false ? 'ABCD'[i] : n, { ...M, 'font-weight': 600 });
  });
  T(s, 110, 36, 'Bediengerät +B1', { 'font-weight': 600 });
  return s;
}
/** Stückliste, unten mit Position 1 beginnend. */
export function stueckliste(z: { pos: number; menge: string; name: string; kz: string; an?: boolean }[]): S {
  const rh = 32, s = blatt(rh * (z.length + 1) + 30, 'Stückliste'), x = [14, 66, 140, 446, 626], y0 = 15;
  [...z].reverse().forEach((q, i) => {
    const y = y0 + i * rh; if (q.an) s.append(el('rect', { x: x[0], y, width: x[4] - x[0], height: rh, fill: '#fff3bf' }));
    T(s, 40, y + 22, String(q.pos), M); T(s, 103, y + 22, q.menge, { ...M, 'font-weight': 600, fill: q.menge.includes('?') ? C.V : C.INK }); T(s, 148, y + 22, q.name); T(s, 454, y + 22, q.kz);
  });
  const y = y0 + z.length * rh; ['Pos.', 'Menge', 'Benennung', 'Kennzeichen'].forEach((t, i) => T(s, i < 2 ? [40, 103][i] : x[i] + 8, y + 22, t, { 'font-weight': 600, ...(i < 2 ? M : {}) }));
  for (let i = 0; i <= z.length + 1; i++) L(s, x[0], y0 + i * rh, x[4], y0 + i * rh, { 'stroke-width': i >= z.length || !i ? 2 : 1 });
  x.forEach((q, i) => L(s, q, y0, q, y0 + (z.length + 1) * rh, { 'stroke-width': i && i < 4 ? 1 : 2 }));
  return s;
}

/** Kennzeichen zerlegt: +B1 –SF2. */
export function kennzeichen(o: { ort: string; b: string; nr: string; fertig?: boolean; text: [string, string, string] }): S {
  const s = blatt(190, 'Kennzeichen in Teile zerlegt'), t = [o.ort, `–${o.b}`, o.nr], x = [130, 320, 480], f = [C.L, C.V, C.M];
  t.forEach((q, i) => { T(s, x[i], 74, q, { ...M, 'font-size': 52, 'font-weight': 700, fill: f[i] }); L(s, x[i] - 48, 92, x[i] + 48, 92, { stroke: f[i] }); L(s, x[i], 92, x[i], 118, { stroke: f[i] }); T(s, x[i], 142, o.fertig ? o.text[i] : 'abc'[i] + ')', { ...M, 'font-size': 19, fill: f[i] }); });
  return s;
}

/** Fünf Prüfschritte als Kette. fertig: Text aller Schritte, sonst nur die Nummern. */
export function pruefkette(schritte: { t: string; spannung?: boolean }[], o: { bis?: number; an?: number } = {}): S {
  const s = blatt(schritte.length * 54 + 16, 'Reihenfolge der Prüfungen');
  schritte.forEach((q, i) => {
    const y = 10 + i * 54, zeig = i < (o.bis ?? schritte.length); if (i) { L(s, 60, y - 10, 60, y, {}); }
    kasten(s, 30, y, 580, 44, { rx: 6, fill: o.an === i ? '#ffe066' : zeig && q.spannung ? '#fdf1e8' : '#fff', stroke: zeig && q.spannung ? C.V : C.INK });
    T(s, 60, y + 29, String(i + 1), { ...M, 'font-weight': 700 }); T(s, 90, y + 29, zeig ? q.t : '?', {}); if (zeig && q.spannung) T(s, 596, y + 29, 'unter Spannung', { ...E, fill: C.V, 'font-size': KL });
  });
  return s;
}

/** Typenschild des Pumpenmotors. */
export function schild(o: { P: string; U: string; I: string; n: string }): S {
  const s = blatt(210, 'Typenschild des Pumpenmotors');
  kasten(s, 90, 20, 460, 170, { rx: 10, fill: '#eef1f4' }); for (const [x, y] of [[108, 38], [532, 38], [108, 172], [532, 172]]) kreis(s, x, y, 5);
  T(s, 320, 52, 'Pumpenmotor 3~  50 Hz', { ...M, 'font-weight': 600 }); L(s, 110, 66, 530, 66, { 'stroke-width': 1 }); L(s, 320, 66, 320, 178, { 'stroke-width': 1 }); L(s, 110, 122, 530, 122, { 'stroke-width': 1 });
  T(s, 215, 102, o.P, { ...M, 'font-size': 24, 'font-weight': 600 }); T(s, 425, 102, o.U, { ...M, 'font-size': 24, 'font-weight': 600 }); T(s, 215, 158, o.I, { ...M, 'font-size': 24, 'font-weight': 600 }); T(s, 425, 158, o.n, { ...M, 'font-size': 24, 'font-weight': 600 });
  return s;
}
/** Drei Messungen mit Messgerät-Anzeige. */
export function messwerte(z: { wo: string; wert: string; gut?: boolean }[]): S {
  const s = blatt(z.length * 66 + 16, 'Messwerte am Schaltschrank');
  z.forEach((q, i) => { const y = 12 + i * 66; T(s, 24, y + 36, `${'abc'[i]})  ${q.wo}`); kasten(s, 400, y, 216, 54, { rx: 8, fill: q.gut === undefined ? '#eceff2' : q.gut ? '#dff2e3' : '#fbe1de' }); T(s, 508, y + (q.gut === undefined ? 35 : 25), q.wert, { ...M, 'font-size': q.gut === undefined ? 24 : 21, 'font-weight': 600 }); if (q.gut !== undefined) T(s, 508, y + 46, q.gut ? 'in Ordnung' : 'Fehler', { ...M, 'font-weight': 600, fill: q.gut ? '#1d6b35' : '#a3231a' }); });
  return s;
}
export const mm = (x: number) => `${fmt(x)} mm`;

/** Leiterfarben als Drahtstücke. */
export const FARBEN: [string, string, string?][] = [['L1, L2, L3: schwarz', '#1b1b1b'], ['N: hellblau', '#7cc4ee'], ['PE: grün-gelb', '#3fa34d', '#ffd60a'], ['+24 V DC: blau', '#1f3f9e'], ['0 V DC: weiss-blau', '#ffffff', '#1f3f9e']];
export function leiterbild(o: { marke?: number; bis?: number } = {}): S {
  const s = blatt(FARBEN.length * 46 + 16, 'Leiterfarben im Schaltschrank');
  FARBEN.forEach(([t, f, g], i) => {
    if (i >= (o.bis ?? 9)) return;
    const y = 12 + i * 46; if (o.marke === i) marke(s, [16, y, 608, 40]);
    kasten(s, 40, y + 10, 240, 20, { fill: f, rx: 3 }); if (g) for (let x = 48; x < 270; x += 32) s.append(el('rect', { x, y: y + 11, width: 14, height: 18, fill: g })); if (g) kasten(s, 40, y + 10, 240, 20, { fill: 'none', rx: 3 });
    for (const x of [24, 280]) kasten(s, x, y + 16, 16, 8, { fill: '#d99a5b', 'stroke-width': 1 });
    T(s, 316, y + 27, t, { 'font-weight': o.marke === i ? 700 : 400 });
  });
  return s;
}
/** Mehrere Bilder untereinander auf einem Blatt. */
export function stapel(...b: S[]): S {
  const h = b.map((x) => Number(x.getAttribute('viewBox')!.split(' ')[3])), s = blatt(h.reduce((a, x) => a + x + 12, 0), b.map((x) => x.getAttribute('aria-label')).join(', '));
  let y = 0;
  b.forEach((x, i) => { const g = el('g', { transform: `translate(0 ${y})` }); g.append(...Array.from(x.childNodes)); s.append(g); y += h[i] + 12; });
  return s;
}
