// Bilder zum Kapitel «Pneumatik» (Paket P52, 12.12.2026). Eigene Zeichnungen.
// Schaltzeichen und Schaltpläne im weissen Stil nach DIN ISO 1219-1 (wie Tabellenbuch S. 428–435),
// Kennzeichnung nach DIN EN 81346 (–MM1, –QM1, –SJ1, –BG1, –KH1, –AZ1, TB S. 431–433).
// Schaltpläne von unten nach oben: Versorgung → Signalglieder → Steuerglied → Stellglied → Antrieb (FK S. 569, TB S. 433).
// Luft unter Druck im Lösungsbild orange (C.V). Schrift mindestens 18 Einheiten (Handy 390 px ≥ 10 px).
// Der 5/2-Ventilschieber im Schnitt nutzt den Blueprint-Stil (docs/STIL_BLUEPRINT.md).
import { C, blatt, gross, txt, strichpunkt } from '../../../core/draw/svg';
import { BP, bpBlatt, e, medium, metall, oring, strahl, titel } from '../../../core/draw/blueprint';
import type { Belegung, Bit } from '../logik/logik';
import { signalAus, steuerSignal, zylinderNach, type Bet, type Plan, type Signal } from './pneu';
import * as Y from './symbole';
import type { Antrieb, Pt, VentilArt } from './symbole';

type S = SVGSVGElement;
const fett = { 'font-weight': 600 };
const mitte = { 'text-anchor': 'middle' };
const DR = C.V;

/** Orthogonale Leitung durch Punkte. */
function weg(s: S, pts: Pt[], f: string = C.INK, dash?: string, w = 2) {
  for (let i = 1; i < pts.length; i++) Y.L(s, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], f, w, dash);
}
const punkt = (s: S, x: number, y: number, f: string = C.INK) => s.append(e('circle', { cx: x, cy: y, r: 4, fill: f }));
const name = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 18, ...fett, ...o });

// ---------- Einzelne Schaltzeichen ----------

/** Alle Schaltzeichen, die im Kapitel abgefragt werden (TB S. 428–429). */
export type Zeichen =
  | 'zylEW' | 'zylDW' | 'zylDaempf' | 'wechsel' | 'zweidruck' | 'rueckschlag' | 'drossel' | 'drosselRS' | 'schnellentl'
  | 'druckbegr' | 'druckregel' | 'filter' | 'wasser' | 'trockner' | 'oeler' | 'wartung' | 'kompressor' | 'motor' | 'behaelter'
  | 'quelle' | 'schalldaempfer' | 'manometer';
export const ZEICHEN_NAME: Record<Zeichen, string> = {
  zylEW: 'einfachwirkender Zylinder', zylDW: 'doppeltwirkender Zylinder', zylDaempf: 'Zylinder mit Endlagendämpfung',
  wechsel: 'Wechselventil', zweidruck: 'Zweidruckventil', rueckschlag: 'Rückschlagventil', drossel: 'Drosselventil',
  drosselRS: 'Drosselrückschlagventil', schnellentl: 'Schnellentlüftungsventil', druckbegr: 'Druckbegrenzungsventil',
  druckregel: 'Druckregelventil', filter: 'Filter', wasser: 'Wasserabscheider', trockner: 'Lufttrockner', oeler: 'Öler',
  wartung: 'Wartungseinheit', kompressor: 'Kompressor (Verdichter)', motor: 'Druckluftmotor', behaelter: 'Druckbehälter',
  quelle: 'Druckquelle (Druckluft)', schalldaempfer: 'Schalldämpfer', manometer: 'Manometer',
};

/** Ein Schaltzeichen gross in der Mitte. */
export function zeichenBild(z: Zeichen, o: { titel?: string } = {}): S {
  const s = blatt(190, o.titel ?? 'Schaltzeichen');
  const g = e('g', { transform: 'translate(320 95) scale(1.6) translate(-320 -95)' });
  const t = blatt(190); // Hilfsblatt zum Zeichnen, Inhalt wird übernommen
  const cx = 320, cy = 95;
  switch (z) {
    case 'zylEW': Y.zylinder(t, 250, 75, 130, 40, { ew: true }); break;
    case 'zylDW': Y.zylinder(t, 250, 75, 130, 40); break;
    case 'zylDaempf': Y.zylinder(t, 250, 75, 130, 40, { daempfung: true }); break;
    case 'wechsel': Y.wechselventil(t, cx, cy + 8); break;
    case 'zweidruck': Y.zweidruckventil(t, cx, cy + 8); break;
    case 'rueckschlag': Y.rueckschlag(t, cx, cy, 90); break;
    case 'drossel': Y.drossel(t, cx, cy, 90, true); break;
    case 'drosselRS': Y.drosselRueckschlag(t, cx, cy); break;
    case 'schnellentl': Y.schnellentlueftung(t, cx, cy + 12); break;
    case 'druckbegr': Y.druckbegrenzung(t, cx - 10, cy - 6); break;
    case 'druckregel': Y.druckregel(t, cx - 10, cy); break;
    case 'filter': Y.raute(t, cx, cy, 'filter'); break;
    case 'wasser': Y.raute(t, cx, cy - 4, 'wasser'); break;
    case 'trockner': Y.raute(t, cx, cy, 'trockner'); break;
    case 'oeler': Y.raute(t, cx, cy + 4, 'oeler'); break;
    case 'wartung': Y.wartungseinheit(t, cx, cy - 6); break;
    case 'kompressor': Y.kompressor(t, cx + 6, cy + 8); break;
    case 'motor': Y.druckluftmotor(t, cx - 6, cy); break;
    case 'behaelter': Y.druckbehaelter(t, cx, cy); break;
    case 'quelle': Y.druckquelle(t, cx - 30, cy, 40); break;
    case 'schalldaempfer': Y.L(t, cx, cy - 34, cx, cy - 16); Y.schalldaempfer(t, cx, cy - 16); break;
    case 'manometer': Y.manometer(t, cx, cy, 20); Y.L(t, cx, cy + 20, cx, cy + 36); break;
  }
  // Inhalt des Hilfsblatts (ohne Defs und Hintergrund) vergrössert übernehmen
  [...t.children].slice(2).forEach((c) => g.append(c));
  s.append(g);
  return s;
}

/** Ein Wegeventil gross: Bezeichnung, Anschlüsse, Betätigung. */
export function ventilBild(o: { art: VentilArt; links?: Antrieb | null; rechts?: Antrieb | null; nummern?: boolean; frageBox?: number; frageSeite?: 'links' | 'rechts'; aktiv?: number; titel?: string; steuer?: boolean }): S {
  const n = o.art.includes('/3') ? 3 : 2;
  const bw = n === 3 ? 56 : 62, h = 44;
  const s = blatt(220, o.titel ?? 'Wegeventil');
  const g = e('g', { transform: 'translate(320 110) scale(1.5) translate(-320 -110)' });
  const x0 = 320 - (n * bw) / 2, y0 = 88;
  const t = blatt(220);
  const pv = Y.ventil(t, x0, y0, { art: o.art, bw, h, links: o.links, rechts: o.rechts, nummern: o.nummern, frageBox: o.frageBox, aktiv: o.aktiv, stummel: 14,
    farbeL: o.frageSeite === 'links' ? DR : undefined, farbeR: o.frageSeite === 'rechts' ? DR : undefined });
  if (o.steuer) {
    if (pv.links) txt(t, pv.links[0] + 2, pv.links[1] - 10, o.art.startsWith('3/') || o.art.startsWith('2/') ? '12' : '14', { 'font-size': 14, ...fett });
    if (pv.rechts) txt(t, pv.rechts[0] - 18, pv.rechts[1] - 10, '12', { 'font-size': 14, ...fett });
  }
  if (o.frageSeite) {
    const x = o.frageSeite === 'links' ? x0 - 22 : x0 + n * bw + 22;
    t.append(e('circle', { cx: x, cy: y0 + h / 2, r: 24, fill: 'none', stroke: DR, 'stroke-width': 2, 'stroke-dasharray': '5 3' }));
  }
  [...t.children].slice(2).forEach((c) => g.append(c));
  s.append(g);
  return gross(s, 18);
}

/** Vier Wegeventile untereinander mit Buchstaben A–D (für «welches Zeichen passt?»). */
export function ventilReihe(arten: VentilArt[], o: { titel?: string } = {}): S {
  const s = blatt(70 + 95 * arten.length, o.titel ?? 'Vier Wegeventile');
  arten.forEach((a, i) => {
    const n = a.includes('/3') ? 3 : 2, bw = 70, y = 40 + i * 95;
    const x0 = 330 - (n * bw) / 2;
    Y.ventil(s, x0, y, { art: a, bw, h: 44, links: 'hebel', rechts: n === 3 ? null : 'feder', stummel: 12 });
    name(s, 60, y + 30, ['A', 'B', 'C', 'D'][i], { 'font-size': 26 });
  });
  return gross(s, 18);
}

// ---------- Schaltplan ----------

export interface PlanBildO {
  /** gedrückte Taster (Name → 1) für das Lösungsbild */
  b?: Belegung;
  vorher?: Bit;
  /** Luftwege unter Druck orange zeigen */
  druck?: boolean;
  /** Funktionsebenen rechts anschreiben */
  ebenen?: boolean;
  /** Bauteil mit Fragezeichen markieren (Name, z. B. '–KH1') */
  frage?: string;
  titel?: string;
}

const SIG_X = [75, 245];
const SIG_BW = 50;

/** Signalventil (3/2, Federrückstellung) bei x; gibt Anschluss 2 (oben) und 1 (unten). */
function signalventil(s: S, x: number, y: number, sg: Signal, gedrueckt: boolean, f14: boolean): { o: Pt; u: Pt } {
  const pv = Y.ventil(s, x, y, { art: sg.offen ? '3/2o' : '3/2', bw: SIG_BW, h: 40, links: sg.bet, rechts: 'feder', entlueft: true, stummel: 10,
    aktiv: gedrueckt ? 0 : undefined, farbeL: gedrueckt ? DR : undefined, nummern: false });
  if (f14) {
    Y.L(s, pv.p[2][0], pv.p[2][1], pv.p[2][0], pv.p[2][1], DR);
  }
  name(s, x - 4, y - 10, sg.name, { 'text-anchor': 'end' });
  return { o: pv.p[2], u: pv.p[1] };
}

/**
 * Kleiner pneumatischer Schaltplan nach Plan (TB S. 433, FK S. 565–566).
 * Höhe 470. Mit o.b und o.druck: Zustand nach dem Betätigen, Luft unter Druck orange.
 */
export function planBild(p: Plan, o: PlanBildO = {}): S {
  const s = blatt(470, o.titel ?? 'Pneumatischer Schaltplan');
  const b = o.b ?? {}, zeig = !!o.druck;
  const gedr = (sg?: Signal) => !!sg && b[sg.name] === 1;
  const luft = (sg: Signal): Bit => signalAus(sg, b[sg.name] ?? 0);
  const s14 = steuerSignal(p, Object.fromEntries([...p.signale, ...(p.ruck ? [p.ruck] : [])].map((x) => [x.name, b[x.name] ?? 0])));
  const aus = zeig ? zylinderNach(p, b, o.vorher ?? 0) : (o.vorher ?? 0);
  const col = (an: boolean | Bit) => (zeig && an ? DR : C.INK);
  const wd = (an: boolean | Bit) => (zeig && an ? 3 : 2);
  const yV = 430; // Versorgungsleitung

  // Versorgung: Druckquelle und Wartungseinheit
  const q = Y.druckquelle(s, 2, yV, 4);
  const [we, wa] = Y.wartungseinheit(s, 90, yV, 56, 34);
  Y.L(s, q[0], yV, we[0], yV, col(1), wd(1));
  Y.L(s, wa[0], yV, 600, yV, col(1), wd(1));
  name(s, 4, yV - 14, '–GQ1'); name(s, 124, yV + 34, '–AZ1');

  // Zylinder oben
  const zx = 200, zy = 34, zw = 200, zh = 46;
  const z = Y.zylinder(s, zx, zy, zw, zh, { ew: p.zyl === 'ew', aus });
  name(s, zx - 8, zy + 30, '–MM1', { 'text-anchor': 'end' });

  // Signalglieder unten
  const yS = 330;
  const sp = p.signale.map((sg, i) => signalventil(s, SIG_X[i], yS, sg, zeig && gedr(sg), false));
  sp.forEach((x, i) => { Y.L(s, x.u[0], x.u[1], x.u[0], yV, col(1), wd(1)); punkt(s, x.u[0], yV, col(1)); void i; });

  // Ein Signal oder Verknüpfung → Steuersignal bei Punkt st
  let st: Pt;
  if (p.signale.length === 2 && p.logik !== 'keine') {
    const kx = 190, ky = 278;
    const f = o.frage === '–KH1' ? DR : C.INK;
    const k = p.logik === 'UND' ? Y.zweidruckventil(s, kx, ky, 84, 34, f) : Y.wechselventil(s, kx, ky, 80, 34, f);
    name(s, kx - 50, ky - 24, '–KH1', { 'text-anchor': 'end', fill: f });
    if (o.frage === '–KH1') name(s, kx + 52, ky - 22, '?', { fill: DR, 'font-size': 24 });
    weg(s, [sp[0].o, [sp[0].o[0], ky], k.l], col(luft(p.signale[0])), Y.STRICH, wd(luft(p.signale[0])));
    weg(s, [sp[1].o, [sp[1].o[0], ky], k.r], col(luft(p.signale[1])), Y.STRICH, wd(luft(p.signale[1])));
    st = k.o;
  } else st = sp[0].o;

  // Stellglied
  if (p.stell === 'direkt') {
    // Das Signalventil schaltet den Zylinder direkt: Leitung 2 → Zylinder (Arbeitsleitung)
    weg(s, [st, [st[0], 130], [z.a[0], 130], z.a], col(s14), undefined, wd(s14));
  } else {
    const is52 = p.stell !== '32';
    const stLinks = !!(p.vertauscht ? 1 - aus : aus);
    const bw = is52 ? 70 : 60, vx = 285, vy = 176;
    const pv = Y.ventil(s, vx, vy, { art: is52 ? '5/2' : '3/2', bw, h: 42, links: 'pneu', rechts: p.stell === '52i' ? 'pneu' : 'feder', entlueft: true, stummel: 10, nummern: true,
      aktiv: zeig ? (stLinks ? 0 : 1) : undefined });
    name(s, vx - 44, vy - 12, '–QM1', { 'text-anchor': 'end' });
    name(s, pv.links![0] + 2, vy + 4, is52 ? '14' : '12', { 'font-size': 18 });
    // Steuerleitung zum linken Anschluss
    weg(s, [st, [st[0], vy + 21], pv.links!], col(s14), Y.STRICH, wd(s14));
    // Versorgung 1
    Y.L(s, pv.p[1][0], pv.p[1][1], pv.p[1][0], yV, col(1), wd(1)); punkt(s, pv.p[1][0], yV, col(1));
    if (is52) {
      const a4 = p.vertauscht ? z.b! : z.a, a2 = p.vertauscht ? z.a : z.b!;
      // Stellung des Ventils: links (1 → 4) oder rechts (1 → 2)
      const an4 = zeig && stLinks, an2 = zeig && !stLinks;
      weg(s, [pv.p[4], [pv.p[4][0], 140], [a4[0], 140], a4], col(an4), undefined, wd(an4));
      weg(s, [pv.p[2], [pv.p[2][0], 124], [a2[0], 124], a2], col(an2), undefined, wd(an2));
    } else weg(s, [pv.p[2], [pv.p[2][0], 130], [z.a[0], 130], z.a], col(zeig && aus), undefined, wd(zeig && aus));
    if (p.stell === '52i' && p.ruck) {
      const rx = 480;
      const r = signalventil(s, rx, yS, p.ruck, zeig && gedr(p.ruck), false);
      Y.L(s, r.u[0], r.u[1], r.u[0], yV, col(1), wd(1)); punkt(s, r.u[0], yV, col(1));
      weg(s, [r.o, [r.o[0], vy + 21], pv.rechts!], col(luft(p.ruck)), Y.STRICH, wd(luft(p.ruck)));
      name(s, pv.rechts![0] - 8, vy + 4, '12', { 'font-size': 18 });
    }
  }
  if (o.ebenen) {
    const E = (y: number, t: string) => name(s, 632, y, t, { 'text-anchor': 'end', fill: C.L, 'font-size': 18 });
    E(64, 'Antrieb'); if (p.stell !== 'direkt') E(204, 'Stellglied');
    if (p.signale.length === 2 && p.logik !== 'keine') E(284, 'Steuerglied');
    E(356, 'Signalglied'); E(422, 'Versorgung');
  }
  return gross(s, 18);
}

// ---------- Baugruppen und Wartungseinheit ----------

/** Drei Baugruppen einer Pneumatikanlage (FK S. 559–561): Erzeugung, Aufbereitung, Steuerung. frage = Index der markierten Gruppe. */
export function baugruppen(o: { frage?: 0 | 1 | 2; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Baugruppen einer Pneumatikanlage');
  const y = 150;
  Y.kompressor(s, 70, y + 4);
  name(s, 70, y + 66, 'Verdichter', { ...mitte });
  Y.L(s, 70, y - 30, 70, y - 40); Y.L(s, 70, y - 40, 120, y - 40); Y.L(s, 120, y - 40, 120, y);
  Y.raute(s, 158, y, 'wasser', 20);
  name(s, 158, y + 66, 'Kühler,', { ...mitte }); name(s, 158, y + 88, 'Abscheider', { ...mitte });
  Y.druckbehaelter(s, 252, y, 60, 28);
  name(s, 252, y + 66, 'Behälter', { ...mitte });
  Y.L(s, 194, y, 210, y);
  const [, wa] = Y.wartungseinheit(s, 375, y, 66, 36);
  Y.L(s, 294, y, 328, y);
  name(s, 375, y + 66, 'Wartungs-', { ...mitte }); name(s, 375, y + 88, 'einheit', { ...mitte });
  const pv = Y.ventil(s, 452, y - 72, { art: '3/2', bw: 36, h: 30, links: 'druckknopf', rechts: 'feder', entlueft: true, stummel: 8 });
  Y.L(s, wa[0], y, pv.p[1][0], y); Y.L(s, pv.p[1][0], y, pv.p[1][0], pv.p[1][1]);
  const z = Y.zylinder(s, 500, y - 150, 90, 30, { ew: true });
  Y.L(s, pv.p[2][0], pv.p[2][1], pv.p[2][0], y - 104); Y.L(s, pv.p[2][0], y - 104, z.a[0], y - 104); Y.L(s, z.a[0], y - 104, z.a[0], z.a[1]);
  name(s, 545, y + 66, 'Ventile,', { ...mitte }); name(s, 545, y + 88, 'Zylinder', { ...mitte });
  const gr: [number, number, string][] = [[20, 300, 'Drucklufterzeugung'], [330, 420, 'Aufbereitung'], [430, 630, 'Steuerung']];
  gr.forEach(([a, bb, t], i) => {
    const f = o.frage === i ? DR : C.L;
    Y.L(s, a, 264, bb, 264, f, 2); Y.L(s, a, 256, a, 272, f, 2); Y.L(s, bb, 256, bb, 272, f, 2);
    name(s, (a + bb) / 2, 292, o.frage === i ? '?' : t, { ...mitte, fill: f });
  });
  return gross(s, 18);
}

/** Wartungseinheit ausführlich (TB S. 433): Filter, Druckregelventil, Manometer, Öler. frage = markiertes Teil. */
export const WE_TEILE = ['Filter mit Wasserabscheider', 'Druckregelventil', 'Manometer', 'Öler'] as const;
export function wartungAusfuehrlich(o: { frage?: number; namen?: boolean; titel?: string } = {}): S {
  const s = blatt(250, o.titel ?? 'Wartungseinheit ausführlich');
  const y = 110;
  Y.L(s, 20, y, 60, y); Y.dreieck(s, 34, y, 1, 0, 9);
  Y.raute(s, 110, y, 'filter', 24);
  Y.L(s, 110, y + 24, 110, y + 38); Y.dreieck(s, 110, y + 52, 0, 1, 7);
  // Druckregelventil: Luft von unten nach oben durch das Ventil, dann zurück auf die Leitung
  const rx = 240, rcy = y - 36, px = rx - 20 + 13;
  Y.L(s, 148, y, px, y);
  Y.druckregel(s, rx, rcy);
  Y.L(s, px, y - 72, 300, y - 72); Y.L(s, 300, y - 72, 300, y);
  Y.L(s, 300, y, 402, y);
  Y.manometer(s, 345, y - 44, 16); Y.L(s, 345, y - 28, 345, y); punkt(s, 345, y);
  Y.raute(s, 440, y, 'oeler', 24);
  Y.L(s, 478, y, 600, y);
  s.append(e('rect', { x: 64, y: y - 92, width: 430, height: 166, fill: 'none', stroke: C.INK, 'stroke-width': 1.5, 'stroke-dasharray': strichpunkt(2 * (430 + 166), { zu: true, d: 1.5 }) }));
  const pos: [number, number][] = [[110, 216], [240, 216], [345, 216], [440, 216]];
  pos.forEach(([x, yy], i) => {
    const f = o.frage === i ? DR : C.INK;
    const t = o.frage === i ? '?' : o.namen ? ['Filter', 'Regler', 'Manometer', 'Öler'][i] : String(i + 1);
    name(s, x, yy, t, { ...mitte, fill: f, 'font-size': 20 });
  });
  name(s, 550, y - 12, '–AZ1', { ...mitte });
  return gross(s, 18);
}

// ---------- 5/2-Wegeventil im Schnitt (Blueprint) ----------

/**
 * Schieberventil 5/2 im Schnitt mit doppeltwirkendem Zylinder (FK S. 564, Bild 1).
 * Stellung a: 1 → 4, 2 → 3 (Kolben fährt aus). Stellung b: 1 → 2, 4 → 5 (Kolben fährt ein).
 */
export function ventilSchnitt(o: { stellung: 'a' | 'b'; titel?: string }): S {
  const s = bpBlatt(400, o.titel ?? `5/2-Wegeventil im Schnitt, Stellung ${o.stellung}`);
  const a = o.stellung === 'a';
  // Zylinder oben
  const zy = 50, zx = 150, zw = 340, zh = 70;
  metall(s, zx, zy, zw, 10, 'metall'); metall(s, zx, zy + zh - 10, zw, 10, 'metall');
  metall(s, zx - 14, zy, 14, zh, 'platte'); metall(s, zx + zw, zy, 14, zh, 'platte');
  const kx = a ? zx + 200 : zx + 40;
  medium(s, zx, zy + 10, kx - zx, zh - 20, 'luft');
  if (a) s.append(e('rect', { x: zx, y: zy + 10, width: kx - zx, height: zh - 20, fill: BP.V, opacity: 0.35 }));
  else s.append(e('rect', { x: kx + 26, y: zy + 10, width: zx + zw - kx - 26, height: zh - 20, fill: BP.V, opacity: 0.35 }));
  metall(s, kx, zy + 10, 26, zh - 20, 'messing');
  metall(s, kx + 26, zy + zh / 2 - 8, zx + zw - kx + 60, 16, 'metall');
  oring(s, kx + 13, zy + 13, 4); oring(s, kx + 13, zy + zh - 13, 4);
  // Ventilgehäuse unten
  const vy = 230, vx = 110, vw = 420, vh = 70;
  metall(s, vx, vy, vw, vh, 'guss');
  s.append(e('rect', { x: vx + 10, y: vy + 22, width: vw - 20, height: 26, fill: '#0b1830' }));
  // Anschlüsse: oben 4 (links) und 2 (rechts), unten 5, 1, 3
  const X = { 4: vx + 130, 2: vx + 290, 5: vx + 70, 1: vx + 210, 3: vx + 350 } as Record<number, number>;
  // Schieber: drei Bunde. Stellung a nach rechts geschoben? Wir zeigen die Verbindungen als Strahlen.
  const off = a ? -40 : 40;
  for (const bx of [vx + 30, vx + 170, vx + 250, vx + 390]) metall(s, bx + off, vy + 20, 26, 30, 'silber');
  metall(s, vx + 10, vy + 31, vw - 20, 8, 'metall');
  // Bohrungen
  for (const k of [4, 2]) s.append(e('rect', { x: X[k] - 9, y: vy - 2, width: 18, height: 24, fill: '#0b1830' }));
  for (const k of [5, 1, 3]) s.append(e('rect', { x: X[k] - 9, y: vy + 48, width: 18, height: 24, fill: '#0b1830' }));
  // Leitungen 4 → Kolbenseite, 2 → Stangenseite
  const yL = 190;
  const lt = (pts: [number, number][], an: boolean) => an ? strahl(s, pts, BP.V, 4) : s.append(e('path', { d: 'M' + pts.map((p) => p.join(',')).join(' L'), fill: 'none', stroke: BP.TEXT2, 'stroke-width': 4, opacity: 0.6 }));
  lt([[X[4], vy - 2], [X[4], yL], [zx + 20, yL], [zx + 20, zy + zh]], a);
  lt([[X[2], vy - 2], [X[2], yL - 14], [zx + zw - 20, yL - 14], [zx + zw - 20, zy + zh]], !a);
  // Luftweg im Ventil
  if (a) { strahl(s, [[X[1], vy + 72], [X[1], vy + 35], [X[4], vy + 35], [X[4], vy - 2]], BP.V, 4); strahl(s, [[X[2], vy - 2], [X[2], vy + 35], [X[3], vy + 35], [X[3], vy + 92]], BP.STRAHL_BLAU, 3); }
  else { strahl(s, [[X[1], vy + 72], [X[1], vy + 35], [X[2], vy + 35], [X[2], vy - 2]], BP.V, 4); strahl(s, [[X[4], vy - 2], [X[4], vy + 35], [X[5], vy + 35], [X[5], vy + 92]], BP.STRAHL_BLAU, 3); }
  for (const k of [4, 2]) titel(s, X[k] + 22, vy - 8, String(k), { roh: 1, 'font-size': 20 });
  for (const k of [5, 1, 3]) titel(s, X[k] + 22, vy + 96, String(k), { roh: 1, 'font-size': 20 });
  titel(s, 320, 32, a ? 'Stellung a: 1 → 4, 2 → 3, Kolben fährt aus' : 'Stellung b: 1 → 2, 4 → 5, Kolben fährt ein', { 'font-size': 18, roh: 1 });
  titel(s, 320, 386, 'Orange: Druckluft · Blau: Abluft', { 'font-size': 18, roh: 1, fill: BP.TEXT2 });
  return s;
}

/** Bet → Betätigung (für Auswahl). */
export const BET_LISTE: Bet[] = ['druckknopf', 'hebel', 'pedal', 'rolle', 'rollhebel', 'stoessel'];
export { e };
