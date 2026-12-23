// Bauteile für Pneumatik- und Stromlaufpläne: Lage, Anschlüsse und Schaltzeichen.
// Pneumatik nach DIN ISO 1219-1 (TB S. 428–435, Symbole aus pneumatik/symbole.ts), Elektrik nach DIN EN 60617 (TB S. 446–447, FK S. 579–590, RB S. 112–113).
import { C, el, line, txt } from '../../../core/draw/svg';
import type { Klemme } from '../../../core/types';
import * as Y from '../pneumatik/symbole';
import type { Antrieb, VentilArt } from '../pneumatik/symbole';

type S = SVGSVGElement;
type R4 = [number, number, number, number];

/** Zylinder, linke obere Ecke (x, y), Rohr 160 × 40. Anschlüsse A (Kolbenseite) und B (Stangenseite) unten. bg = Endlagen [eingefahren, ausgefahren], die zweite darf fehlen. */
export interface TZyl { t: 'zyl'; n: string; x: number; y: number; ew?: boolean; bg?: [string, string?]; id?: undefined; b?: number }
/** Wegeventil, linke obere Ecke (x, y). Anschlüsse: Zahlen, dazu L (Signal links: 14, bei 3/2: 12) und R (Signal rechts: 12, bei 3/2: 10). mb = Namen der Magnete [links, rechts]. betaetigt: in Grundstellung betätigt gezeichnet (Endlage –BG1), Anschlüsse am linken Rechteck, Doppelpfeil am Namen (FK S. 574). */
export interface TVentil { t: 'ventil'; n: string; id?: string; x: number; y: number; art: VentilArt; links: Antrieb; rechts: Antrieb | null; mb?: [string, string?]; b?: number; betaetigt?: boolean }
/** Wechselventil (oder) oder Zweidruckventil (und), Mitte (x, y). Anschlüsse l, r, a (Ausgang oben). */
export interface TKh { t: 'kh'; n: string; id?: string; x: number; y: number; art: 'oder' | 'und' }
/** Drosselrückschlagventil, senkrecht, Mitte (x, y). Anschlüsse o, u. Standard: nach oben frei, nach unten gedrosselt (= Abluft, wenn der Zylinder oben ist). um: umgekehrt. */
export interface TDrossel { t: 'drossel'; n: string; id?: string; x: number; y: number; um?: boolean }
/** Druckluftschiene von x bis x2 auf Höhe y, Druckquelle links. Anschluss P. */
export interface TQuelle { t: 'quelle'; x: number; x2: number; y: number; id?: undefined }
/** 24-V-Schiene oben (yo) und 0-V-Schiene unten (yu). Anschlüsse + und −. pfade: x der Strompfade für die Nummern. */
export interface TNetz { t: 'netz'; x: number; x2: number; yo: number; yu: number; pfade?: number[]; id?: undefined }
/** Kontakt senkrecht, oberer Anschluss (x, y), Höhe 60. art s = Schliesser, o = Öffner. n = Name des Tasters, Sensors oder Relais. */
export interface TKontakt {
  t: 'kontakt'; n: string; id?: string; x: number; y: number; art: 's' | 'o';
  /** thermo = Hilfskontakt des Motorschutzrelais (löst bei Überlast aus, Klemmen 95–96) */
  bet?: 'taster' | 'schalter' | 'rolle' | 'sensor' | 'relais' | 'notaus' | 'zeit' | 'zeitrueck' | 'thermo';
  /** Anschlusszahlen oben und unten, z. B. ['13', '14'] */
  nr?: [string, string];
  /** in Grundstellung betätigt gezeichnet (Doppelpfeil, TB S. 446) */
  betaetigt?: boolean;
}
/** Verbraucher senkrecht, oberer Anschluss (x, y), Höhe 60: Relaisspule, Zeitrelais, Ventilmagnet, Leuchte. */
export interface TLast { t: 'last'; n: string; id?: string; x: number; y: number; art: 'relais' | 'zeit' | 'magnet' | 'leuchte'; rueck?: boolean }
export type Teil = TZyl | TVentil | TKh | TDrossel | TQuelle | TNetz | TKontakt | TLast;

/** Für das Bild: Zustand der Bauteile (sonst Grundstellung). */
export interface Bildzustand { zyl?: Record<string, number>; ventil?: Record<string, 0 | 1>; betaetigt?: Set<string>; last?: Set<string> }

const ID = (t: Teil) => ('id' in t && t.id ? t.id : 'n' in t ? t.n : '');
const FS = 18;
const breite = (t: string) => t.length * FS * 0.58;
const VB = 50, VH = 40, ZW = 160, ZH = 40;
const is3 = (a: VentilArt) => a.startsWith('3') || a.startsWith('2');
/** Rechteck mit den Anschlüssen */
const ruheBox = (t: TVentil) => (t.betaetigt ? 0 : Y.AUFBAU[t.art].ruhe);
const ventilB = (t: TVentil) => t.b ?? (is3(t.art) ? VB : 60);

/** Anschlüsse, auf 0,1 gerundet: Sonst zeichnet der Router bei fast gleichen x-Werten kleine Schlaufen. */
export const klemmenVon = (t: Teil): Klemme[] => klemmenRoh(t).map((k) => ({ ...k, x: Math.round(k.x * 10) / 10, y: Math.round(k.y * 10) / 10 }));
function klemmenRoh(t: Teil): Klemme[] {
  const id = ID(t);
  switch (t.t) {
    case 'zyl': {
      const w = t.b ?? ZW, a: Klemme = { id: `${id}.A`, name: `${t.n} Kolbenseite`, x: t.x + w * 0.06, y: t.y + ZH + 10, ri: 'u' };
      return t.ew ? [{ ...a, name: `${t.n} Anschluss` }] : [a, { id: `${id}.B`, name: `${t.n} Stangenseite`, x: t.x + w * 0.94, y: t.y + ZH + 10, ri: 'u' }];
    }
    case 'ventil': {
      const a = Y.AUFBAU[t.art], bw = ventilB(t), n = a.boxen.length, rx = t.x + ruheBox(t) * bw, k: Klemme[] = [];
      for (const [p, f] of Object.entries(a.oben)) k.push({ id: `${id}.${p}`, name: `${t.n} Anschluss ${p}`, x: rx + bw * f, y: t.y - 12, ri: 'o' });
      k.push({ id: `${id}.1`, name: `${t.n} Anschluss 1`, x: rx + bw * a.unten[1], y: t.y + VH + 12, ri: 'u' });
      if (t.links === 'pneu') k.push({ id: `${id}.L`, name: `${t.n} Steueranschluss ${is3(t.art) ? 12 : 14}`, x: t.x - 30, y: t.y + VH / 2, ri: 'l', art: 'steuer' });
      if (t.rechts === 'pneu') k.push({ id: `${id}.R`, name: `${t.n} Steueranschluss ${is3(t.art) ? 10 : 12}`, x: t.x + n * bw + 30, y: t.y + VH / 2, ri: 'r', art: 'steuer' });
      return k;
    }
    case 'kh': return [
      { id: `${id}.l`, name: `${t.n} Eingang links`, x: t.x - 54, y: t.y, ri: 'l', art: 'steuer' },
      { id: `${id}.r`, name: `${t.n} Eingang rechts`, x: t.x + 54, y: t.y, ri: 'r', art: 'steuer' },
      { id: `${id}.a`, name: `${t.n} Ausgang`, x: t.x, y: t.y - 31, ri: 'o', art: 'steuer' },
    ];
    case 'drossel': { const x = t.x - 32 + 64 * 0.7; return [{ id: `${id}.o`, name: `${t.n} oben`, x, y: t.y - 46, ri: 'o' }, { id: `${id}.u`, name: `${t.n} unten`, x, y: t.y + 46, ri: 'u' }]; }
    case 'quelle': return [{ id: 'P', name: 'Druckluft', x: t.x + 34, x2: t.x2, y: t.y, ri: 'o', art: 'druck' }];
    case 'netz': return [{ id: '+', name: '+24 V', x: t.x, x2: t.x2, y: t.yo, ri: 'u' }, { id: '-', name: '0 V', x: t.x, x2: t.x2, y: t.yu, ri: 'o' }];
    case 'kontakt': {
      const z = t.nr ? [` Anschluss ${t.nr[0]}`, ` Anschluss ${t.nr[1]}`] : [' oben', ' unten'];
      const w = t.bet === 'relais' || t.bet?.startsWith('zeit') ? `Kontakt ${t.n}` : t.n;
      return [{ id: `${id}.o`, name: w + z[0], x: t.x, y: t.y, ri: 'o' }, { id: `${id}.u`, name: w + z[1], x: t.x, y: t.y + 60, ri: 'u' }];
    }
    case 'last': { const w = t.art === 'leuchte' ? `Leuchte ${t.n}` : t.art === 'magnet' ? `Magnet ${t.n}` : `Spule ${t.n}`; return [{ id: `${id}.o`, name: `${w} oben`, x: t.x, y: t.y, ri: 'o' }, { id: `${id}.u`, name: `${w} unten`, x: t.x, y: t.y + 60, ri: 'u' }]; }
  }
}

const seitenBreite = (a: Antrieb | null) => (!a ? 0 : a === 'pneu' || a === 'rollhebel' ? 34 : 30);
/** Flächen, durch die keine Leitung gehen darf, und Beschriftungen (weich). */
export function flaechen(t: Teil): { sperr: R4[]; weich: R4[] } {
  switch (t.t) {
    case 'zyl': { const w = t.b ?? ZW; return { sperr: [[t.x - 4, t.y - 4, w * 1.58, ZH + 8], ...(t.bg ? [[t.x + w * 1.12 - 24, t.y - 34, (t.bg[1] ? w * 0.42 : 0) + 48, 34] as R4] : [])], weich: [[t.x - 60, t.y, 56, ZH]] }; }
    case 'ventil': {
      const n = Y.AUFBAU[t.art].boxen.length, w = n * ventilB(t), l = seitenBreite(t.links), r = seitenBreite(t.rechts);
      const pl = t.links === 'pneu' ? 12 : l, pr = t.rechts === 'pneu' ? 12 : r;
      return { sperr: [[t.x - pl, t.y - 6, w + pl + pr, VH + 12]], weich: [[t.x - (t.betaetigt ? 32 : 14) - breite(t.n), t.y - 32, breite(t.n) + (t.betaetigt ? 32 : 14), 26], ...Object.entries(Y.AUFBAU[t.art].unten).filter(([p]) => p !== '1').map(([, f]): R4 => [t.x + (ruheBox(t) + f) * ventilB(t) - 8, t.y + VH, 16, 24]), ...klemmenVon(t).filter((k) => k.ri === 'o' || k.ri === 'u').map((k): R4 => [k.x + 3, k.ri === 'o' ? k.y - 9 : k.y + 7, 14, 18])] };
    }
    case 'kh': return { sperr: [[t.x - 44, t.y - 19, 88, 38]], weich: [[t.x - 50 - breite(t.n), t.y - 42, breite(t.n) + 6, 24]] };
    case 'drossel': return { sperr: [[t.x - 34, t.y - 34, 70, 68]], weich: [[t.x + 36, t.y - 12, breite(t.n), 24]] };
    case 'kontakt': return { sperr: [[t.x - 15, t.y + 12, 34, 34]], weich: [[t.x - (t.bet === 'notaus' ? 44 : 22) - breite(t.n), t.y, breite(t.n) + (t.bet === 'notaus' ? 30 : 8), 48], [t.x + 3, t.y + 2, t.nr ? 29 : 4, 56]] };
    case 'last': return { sperr: [[t.x - 20, t.y + 16, t.art === 'magnet' ? 68 : 40, 28]], weich: [[t.x - 26 - breite(t.n), t.y + 16, breite(t.n) + 8, 28]] };
    default: return { sperr: [], weich: [] };
  }
}

const D = { stroke: C.INK, 'stroke-width': 2 };
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: Record<string, string | number> = {}) => line(s, x1, y1, x2, y2, { ...D, ...o });
const name = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, 'font-weight': 600, ...o });
const kreis = (s: S, cx: number, cy: number, r: number, fill = '#fff') => s.append(el('circle', { cx, cy, r, fill, ...D }));
const pfad = (s: S, d: string) => s.append(el('path', { d, fill: 'none', ...D }));

/** Kennzeichen «betätigt dargestellt» (TB S. 446) */
const doppelpfeil = (s: S, x: number, y: number) => pfad(s, `M${x - 7},${y - 5} L${x},${y - 14} L${x + 7},${y - 5} M${x - 3},${y - 10} L${x - 3},${y + 12} M${x + 3},${y - 10} L${x + 3},${y + 12}`);

function kontakt(s: S, t: TKontakt, an: boolean) {
  // In Grundstellung betätigt: Schliesser geschlossen mit Haken, Öffner offen, dazu der Doppelpfeil (TB S. 446, 450)
  const pfeil = !!t.betaetigt && an, haken = pfeil ? t.art === 's' : t.art === 'o';
  const { x, y } = t, zu = t.art === 's' ? an : !an;
  L(s, x, y, x, y + 16); L(s, x, y + 44, x, y + 60);
  let ex: number, ey: number;
  if (!haken) { ex = zu ? x + 1 : x - 13; ey = zu ? y + 14 : y + 18; } else { L(s, x, y + 16, x + 13, y + 16); ex = zu ? x + 15 : x + 22; ey = zu ? y + 12 : y + 20; }
  L(s, x, y + 44, ex, ey);
  const my = y + 32, mx = x + (ex - x) * 0.42, bx = x - 34;
  const strich = (xx = bx) => L(s, xx, my, mx, my, { 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
  switch (t.bet ?? 'taster') {
    case 'taster': strich(); L(s, bx, my - 8, bx, my + 8); for (const d of [-8, 8]) L(s, bx, my + d, bx + 7, my + d); break;
    case 'schalter': strich(); L(s, bx, my - 8, bx, my + 8); pfad(s, `M${x - 24},${my} l4,7 l4,-7`); break;
    case 'notaus': strich(); L(s, bx, my - 8, bx, my + 8); for (const d of [-8, 8]) L(s, bx, my + d, bx + 7, my + d); pfad(s, `M${x - 22},${my} l4,7 l4,-7`);
      kreis(s, x - 18, my - 17, 8); pfad(s, `M${x - 23},${my - 17} h9 m-4,-4 l4,4 l-4,4`); break; // Pfeil im Kreis: Notdruck-Taster, TB S. 446
    case 'rolle': strich(bx + 6); kreis(s, bx, my, 6); break;
    case 'sensor': strich(bx + 11); s.append(el('polygon', { points: `${bx - 11},${my} ${bx},${my - 11} ${bx + 11},${my} ${bx},${my + 11}`, fill: '#fff', ...D })); L(s, bx - 3, my - 7, bx - 3, my + 7); L(s, bx + 3, my - 7, bx + 3, my + 7); break;
    // Fallschirm: verzögerte Wirkung nach rechts (Anzug) bzw. links (Rückfall), TB S. 446
    case 'zeit': case 'zeitrueck': {
      L(s, x - 26, my - 2, mx, my - 2, { 'stroke-width': 1.5 }); L(s, x - 26, my + 2, mx, my + 2, { 'stroke-width': 1.5 });
      pfad(s, t.bet === 'zeit' ? `M${x - 22},${my - 9} A10,10 0 0 0 ${x - 22},${my + 9}` : `M${x - 32},${my - 9} A10,10 0 0 1 ${x - 32},${my + 9}`); break;
    }
    // Überlastauslöser (Motorschutzrelais): eckiges Zeichen wie der Auslöser im Hauptstromkreis
    case 'thermo': strich(x - 24); pfad(s, `M${x - 36},${my - 9} v6 h12 v6 h-12 v6`); break;
    case 'relais': break;
  }
  if (pfeil) { const px = bx - 20; doppelpfeil(s, px, my); }
  name(s, t.bet === 'notaus' ? x - 42 : x - 20, t.bet === 'relais' || t.bet === 'notaus' ? y + 38 : y + 14, t.n, { 'text-anchor': 'end' });
  if (t.nr) { name(s, x + 8, haken ? y + 7 : y + 10, t.nr[0], { 'font-weight': 400 }); name(s, x + 8, y + 60, t.nr[1], { 'font-weight': 400 }); }
}
function verbraucher(s: S, t: TLast, an: boolean) {
  const { x, y } = t, m = y + 30, f = an ? '#fdf1e8' : '#fff';
  if (t.art === 'leuchte') { L(s, x, y, x, y + 60); kreis(s, x, m, 14, f); L(s, x - 10, m - 10, x + 10, m + 10); L(s, x + 10, m - 10, x - 10, m + 10); }
  else {
    L(s, x, y, x, m - 12); L(s, x, m + 12, x, y + 60);
    s.append(el('rect', { x: x - 18, y: m - 12, width: 36, height: 24, fill: f, ...D }));
    if (t.art === 'zeit') {
      if (t.rueck) s.append(el('rect', { x: x - 18, y: m - 12, width: 10, height: 24, fill: C.INK }));
      else { L(s, x - 6, m - 12, x - 6, m + 12); L(s, x - 18, m - 12, x - 6, m + 12, { 'stroke-width': 1.5 }); L(s, x - 6, m - 12, x - 18, m + 12, { 'stroke-width': 1.5 }); }
    }
    if (t.art === 'magnet') {
      L(s, x - 9, m + 12, x + 9, m - 12);
      L(s, x + 18, m, x + 36, m, { 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
      s.append(el('path', { d: `M${x + 30},${m - 12} h14 l-14,24 h14 Z`, fill: '#fff', ...D }));
    }
  }
  name(s, x - 24, m + 6, t.n, { 'text-anchor': 'end' });
}

/** Gestrichelter leerer Platz mit Fragezeichen, Anschlüsse bleiben sichtbar. */
export function leererPlatz(s: S, t: Teil) {
  const f = flaechen(t).sperr[0], [x, y, w, h] = f;
  s.append(el('rect', { x, y, width: w, height: h, rx: 4, fill: '#fff', stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
  for (const k of klemmenVon(t)) L(s, k.x, k.y, Math.max(x, Math.min(x + w, k.x)), Math.max(y, Math.min(y + h, k.y)));
  txt(s, x + w / 2, y + h / 2 + 8, '?', { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle', fill: C.V });
  if (!('n' in t)) return;
  if (t.t === 'ventil') name(s, t.x - 6, t.y - 12, t.n, { 'text-anchor': 'end' });
  else if (t.t === 'kh') name(s, t.x - 46, t.y - 24, t.n, { 'text-anchor': 'end' });
  else if (t.t === 'drossel') name(s, t.x + 38, t.y + 6, t.n);
  else name(s, x - 6, y + h / 2 + 6, t.n, { 'text-anchor': 'end' });
}

export function zeichneTeil(s: S, t: Teil, z: Bildzustand = {}) {
  switch (t.t) {
    case 'zyl': {
      const w = t.b ?? ZW;
      Y.zylinder(s, t.x, t.y, w, ZH, { ew: t.ew, aus: z.zyl?.[t.n] ?? 0 });
      name(s, t.x - 8, t.y + 26, t.n, { 'text-anchor': 'end' });
      t.bg?.forEach((b, i) => { if (!b) return; const X = t.x + w * (1.12 + i * 0.42); L(s, X, t.y - 10, X, t.y + 6); name(s, X, t.y - 15, b, { 'text-anchor': 'middle' }); });
      break;
    }
    case 'ventil': {
      const id = t.id ?? t.n, bw = ventilB(t), st = z.ventil?.[id];
      const a = Y.AUFBAU[t.art], n = a.boxen.length;
      const v = Y.ventil(s, t.x, t.y, { art: t.art, bw, h: VH, links: t.links, rechts: t.rechts, entlueft: true, stummel: 12, anschlussBox: ruheBox(t), aktiv: st === undefined ? undefined : st ? 0 : a.ruhe });
      const pf = !!t.betaetigt && st !== 0;
      name(s, t.x - (pf ? 24 : 6), t.y - 12, t.n, { 'text-anchor': 'end' });
      if (pf) doppelpfeil(s, t.x - 12, t.y - 18);
      for (const [k, [X, yy]] of Object.entries(v.p)) if (!is3(t.art) || k === '1' || k === '2') if (k !== '3' && k !== '5') name(s, X + 5, Number(k) % 2 ? yy + 22 : yy + 6, k, { 'font-weight': 400 });
      if (t.links === 'pneu') name(s, t.x - 34, t.y + VH + 2, is3(t.art) ? '12' : '14', { 'font-weight': 400 });
      if (t.rechts === 'pneu') name(s, t.x + n * bw + 14, t.y + VH + 2, is3(t.art) ? '10' : '12', { 'font-weight': 400 });
      if (t.links === 'magnet' && t.mb?.[0]) name(s, t.x - 26, t.y + 26, t.mb[0], { 'text-anchor': 'end' });
      if (t.rechts === 'magnet' && t.mb?.[1]) name(s, t.x + n * bw + 26, t.y + 26, t.mb[1]);
      break;
    }
    case 'kh': (t.art === 'und' ? Y.zweidruckventil : Y.wechselventil)(s, t.x, t.y, 80, 34); name(s, t.x - 46, t.y - 24, t.n, { 'text-anchor': 'end' }); break;
    case 'drossel': {
      Y.drosselRueckschlag(s, t.x, t.y, 64, 64, t.um);
      name(s, t.x + 38, t.y + 6, t.n); break;
    }
    case 'quelle': Y.druckquelle(s, t.x, t.y, 20); L(s, t.x + 34, t.y, t.x2, t.y); break;
    case 'netz': {
      for (const [y, n] of [[t.yo, '+24 V'], [t.yu, '0 V']] as const) { L(s, t.x, y, t.x2, y); kreis(s, t.x - 4, y, 4); name(s, t.x - 12, y + 6, n, { 'text-anchor': 'end' }); }
      t.pfade?.forEach((x, i) => name(s, x, t.yo - 12, String(i + 1), { 'text-anchor': 'middle', 'font-weight': 400 })); break;
    }
    case 'kontakt': kontakt(s, t, z.betaetigt?.has(t.n) ?? !!t.betaetigt); break;
    case 'last': verbraucher(s, t, z.last?.has(t.n) ?? false); break;
  }
}
