// Eigene Bilder zum Kapitel «Nichteisenmetalle und Sinterwerkstoffe» (keine Buchbilder).
// Bezeichnungen farbig zerlegt (Baustein «zerlegt» aus dem Kapitel Stahlbezeichnungen), Bauteile mit Werkstoffschild,
// Dichtebalken, Aushärten, Sinterablauf, Masskörper für Massenrechnungen.
import { blatt, C, el, line, LB, massH, massV, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { FB, zerlegt, type Seg } from '../bezeichnung/bilder';
import {
  AC_GRUPPE, AC_ZUSTAND, AL_VERFAHREN, AL_ZUSTAND, CU_FORM, CU_VERFAHREN, GRENZE_RHO, SERIE, STOFF, S_KLASSE, S_ZIFFER, elemente, liesCuNr, liesCuZustand, liesSint, type Metall,
} from './daten';

/** Elementnamen (Schreibweise wie FK und TB: Silicium). */
export const NAME: Record<string, string> = {
  Al: 'Aluminium', As: 'Arsen', Bi: 'Bismut', Cr: 'Chrom', Cu: 'Kupfer', Fe: 'Eisen', Mg: 'Magnesium', Mn: 'Mangan', Mo: 'Molybdän', Ni: 'Nickel',
  P: 'Phosphor', Pb: 'Blei', Sb: 'Antimon', Si: 'Silicium', Sn: 'Zinn', Ti: 'Titan', V: 'Vanadium', Zn: 'Zink',
};
const pz = (x: number) => fmt(x, 2);

/** Ein Baustein je Element mit Gehalt, Farben abwechselnd grün/orange. */
function chemSegs(chem: string): Seg[] {
  const out: Seg[] = [];
  let i = 0;
  for (const m of chem.matchAll(/([A-Z][a-z]?)(\d+(?:,\d+)?)?/g)) {
    const g = m[2] ? Number(m[2].replace(',', '.')) : undefined;
    out.push({ t: m[0], farbe: i++ % 2 ? FB.gehalt : FB.elem, label: g === undefined ? `${NAME[m[1]] ?? m[1]}, wenig (ohne Zahl)` : `${pz(g)} % ${NAME[m[1]] ?? m[1]}` });
  }
  return out;
}

// ---------------------------------------------------------------- Aluminium
/** Bausteine einer Al-Knet-Bezeichnung. nr: «5754», k: «Al Mg3», z: «H14». */
export function alKnetSegs(o: { nr?: string; k?: string; z?: string }): Seg[] {
  const s: Seg[] = [
    { t: 'EN ', farbe: FB.grau, label: 'Europäische Norm' },
    { t: 'AW-', farbe: FB.kenn, label: 'Aluminium-Halbzeug (Knetwerkstoff)' },
  ];
  if (o.nr) {
    const d = Number(o.nr[0]);
    s.push({ t: o.nr[0], farbe: FB.elem, label: `Serie ${d}000: ${SERIE[d].gruppe}` });
    s.push({ t: o.nr.slice(1, 4), farbe: FB.zahl, label: 'Sorten-Nummer (ohne Bedeutung)' });
    if (o.nr.length > 4) s.push({ t: o.nr.slice(4), farbe: FB.gehalt, label: 'nationale Variante' });
  }
  if (o.k) {
    const rest = o.k.replace(/^Al\s?/, '');
    if (o.nr) s.push({ t: ' [', farbe: FB.grau });
    s.push({ t: 'Al ', farbe: FB.kenn, label: 'Basismetall Aluminium' });
    const r = rest.match(/^\d+,\d+/);
    if (r) s.push({ t: r[0], farbe: FB.zahl, label: `Reinheit ${r[0]} % Al` });
    s.push(...chemSegs(r ? rest.slice(r[0].length) : rest));
    if (o.nr) s.push({ t: ']', farbe: FB.grau });
  }
  if (o.z) s.push({ t: `-${o.z}`, farbe: FB.zusatz, label: `Zustand: ${AL_ZUSTAND[o.z] ?? 'siehe Tabelle'}` });
  return s;
}
export function alKnet(o: { nr?: string; k?: string; z?: string }, f: { frage?: number | number[]; unten?: string } = {}) {
  return zerlegt('Aluminium-Knetlegierung', alKnetSegs(o), f);
}
export const segIndex = (segs: Seg[], pred: (s: Seg) => boolean) => segs.findIndex(pred);

/** Bausteine einer Al-Guss-Bezeichnung: nr «42000» oder k «Al Si7Mg», v «K», z «T6». */
export function alGussSegs(o: { nr?: string; k?: string; v?: string; z?: string }): Seg[] {
  const s: Seg[] = [
    { t: 'EN ', farbe: FB.grau, label: 'Europäische Norm' },
    { t: 'AC-', farbe: FB.kenn, label: 'Aluminium-Gussstück' },
  ];
  if (o.nr) {
    s.push({ t: o.nr.slice(0, 2), farbe: FB.elem, label: `Legierungsgruppe ${AC_GRUPPE[o.nr.slice(0, 2)]}` });
    s.push({ t: o.nr.slice(2), farbe: FB.zahl, label: 'Sorte in der Gruppe' });
  } else if (o.k) {
    s.push({ t: 'Al ', farbe: FB.kenn, label: 'Basismetall Aluminium' });
    const rest = o.k.replace(/^Al\s?/, '');
    const klam = rest.match(/\(.*\)$/)?.[0] ?? '';
    s.push(...chemSegs(rest.slice(0, rest.length - klam.length)));
    if (klam) s.push({ t: klam, farbe: FB.grau, label: 'Zusatz zur Unterscheidung' });
  }
  if (o.v) s.push({ t: `-${o.v}`, farbe: FB.zusatz, label: `Giessverfahren: ${AL_VERFAHREN[o.v]}` });
  if (o.z) s.push({ t: `-${o.z}`, farbe: FB.gehalt, label: `Zustand: ${AC_ZUSTAND[o.z]}` });
  return s;
}
export function alGuss(o: { nr?: string; k?: string; v?: string; z?: string }, f: { frage?: number | number[]; unten?: string } = {}) {
  return zerlegt('Aluminium-Gusslegierung', alGussSegs(o), f);
}

// ---------------------------------------------------------------- Kupfer
/** Bausteine eines Cu-Kurznamens, z. B. «CuZn38Mn1Al», «CuSn11Pb2-C», Zusatz z = «R420» oder Verfahren v = «GS». */
export function cuSegs(k: string, o: { z?: string; v?: string } = {}): Seg[] {
  const guss = /-C$/.test(k);
  const t = k.replace(/-C$/, '');
  const s: Seg[] = [];
  const u = t.match(/^Cu-([A-Z]+)$/);
  if (u) {
    s.push({ t: 'Cu', farbe: FB.kenn, label: 'Kupfer, unlegiert' });
    s.push({ t: `-${u[1]}`, farbe: FB.elem, label: { ETP: 'Kupfersorte für elektrische Leiter', DHP: 'mit Phosphor desoxidiert, schweiss- und lötbar', OF: 'sauerstofffrei' }[u[1]] ?? 'Kupfersorte' });
  } else {
    s.push({ t: 'Cu', farbe: FB.kenn, label: 'Basismetall Kupfer' });
    s.push(...chemSegs(t.slice(2)));
  }
  if (guss) s.push({ t: '-C', farbe: FB.zahl, label: 'Gussstück (C = cast)' });
  if (o.v) s.push({ t: `-${o.v}`, farbe: FB.zusatz, label: `Giessverfahren: ${CU_VERFAHREN[o.v]}` });
  if (o.z) { const Z = liesCuZustand(o.z); s.push({ t: `-${o.z}`, farbe: FB.zusatz, label: `${Z.was}: ${Z.wert}${Z.unit ? ` ${Z.unit}` : ''}` }); }
  return s;
}
export function cuName(k: string, o: { z?: string; v?: string } = {}, f: { frage?: number | number[]; unten?: string } = {}) {
  return zerlegt('Kupferwerkstoff: Kurzname', cuSegs(k, o), f);
}
export function cuNrSegs(nr: string): Seg[] {
  const N = liesCuNr(nr);
  return [
    { t: 'C', farbe: FB.kenn, label: 'Kupferwerkstoff' },
    { t: N.form, farbe: FB.elem, label: CU_FORM[N.form] ?? 'Erzeugnisform' },
    { t: N.zaehl, farbe: FB.zahl, label: 'Zählnummer (ohne Bedeutung)' },
    { t: N.b, farbe: FB.gehalt, label: N.gruppe.name },
  ];
}
export function cuNr(nr: string, f: { frage?: number | number[]; unten?: string } = {}) {
  return zerlegt('Kupferwerkstoff: Werkstoffnummer', cuNrSegs(nr), f);
}

// ---------------------------------------------------------------- Sinter
export function sintSegs(k: string): Seg[] {
  const S = liesSint(k);
  return [
    { t: 'SINT-', farbe: FB.kenn, label: 'Sintermetall' },
    { t: S.klasse, farbe: FB.elem, label: `Klasse ${S.klasse}: R_x ${S.rxText} %, ${S.verw}` },
    { t: String(S.z1), farbe: FB.gehalt, label: S_ZIFFER[S.z1] },
    { t: String(S.z2), farbe: FB.zahl, label: '2. Ziffer: weitere Unterscheidung' },
  ];
}
export function sint(k: string, f: { frage?: number | number[]; unten?: string } = {}) {
  return zerlegt('Sinterwerkstoff', sintSegs(k), f);
}

// ---------------------------------------------------------------- Dichtebalken
const FARBE: Partial<Record<Metall, string>> = { Mg: '#cfd8cf', Al: '#d3dae4', Ti: '#bcb6cf', Zn: '#c3ccd4', St: C.STAHL, Cu: '#e39a63', CuZn: '#e6c65c', Pb: '#9aa1ab', Sn: '#dde2e6', Ni: '#c9cdd2' };
export const BALKEN_REIHE: Metall[] = ['Mg', 'Al', 'Ti', 'Zn', 'St', 'Cu', 'Pb'];
/** Dichte als Balken. frage = Metall, dessen Name als «?» erscheint. */
export function dichteBalken(o: { frage?: Metall; reihe?: Metall[]; ohneWert?: Metall } = {}) {
  const reihe = o.reihe ?? BALKEN_REIHE;
  const H = 46, y0 = 70;
  const s = blatt(y0 + reihe.length * H + 50, 'Dichte der Metalle');
  const x0 = 180, sc = 34; // 34 Einheiten pro kg/dm³
  txt(s, 30, 34, 'Dichte ρ in kg/dm³', { 'font-size': 21, fill: C.GRAU });
  reihe.forEach((m, i) => {
    const y = y0 + i * H;
    const st = STOFF[m];
    const fr = o.frage === m;
    txt(s, x0 - 12, y + 25, fr ? '?' : st.name.replace(' (CuZn)', ''), { 'font-size': 21, 'text-anchor': 'end', fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 400 });
    s.append(el('rect', { x: x0, y: y + 6, width: st.rho * sc, height: H - 14, fill: FARBE[m] ?? '#ccc', stroke: C.INK, 'stroke-width': LB.schmal }));
    const nah = st.rho > 3.8 && st.rho < GRENZE_RHO; // Wert in den Balken, sonst läuft die Grenzlinie durch die Zahl
    txt(s, x0 + st.rho * sc + (nah ? -8 : 8), y + 26, o.ohneWert === m ? '?' : fmt(st.rho, 2), { 'font-size': 21, fill: o.ohneWert === m ? C.F : C.L, 'font-weight': 600, 'text-anchor': nah ? 'end' : 'start' });
  });
  const xg = x0 + GRENZE_RHO * sc;
  const yEnd = y0 + reihe.length * H;
  line(s, xg, y0 - 8, xg, yEnd, { stroke: C.R, 'stroke-width': 2.4, 'stroke-dasharray': '8 5' });
  txt(s, xg - 8, yEnd + 30, 'Leichtmetalle', { 'font-size': 20, 'text-anchor': 'end', fill: C.R });
  txt(s, xg + 8, yEnd + 30, 'Schwermetalle', { 'font-size': 20, fill: C.R });
  txt(s, xg + 6, y0 - 14, '5 kg/dm³', { 'font-size': 19, fill: C.R });
  return s;
}

// ---------------------------------------------------------------- Aushärten (Temperatur-Zeit)
export const AUSH_SCHRITTE = ['Lösungsglühen', 'Abschrecken', 'Auslagern'] as const;
export function aushaerten(o: { frage?: number } = {}) {
  const s = blatt(330, 'Aushärten von Aluminium');
  const X = (t: number) => 90 + t * 5, Y = (T: number) => 260 - T * 0.4;
  line(s, 80, 270, 620, 270, { stroke: C.INK, 'stroke-width': 2 });
  line(s, 80, 270, 80, 30, { stroke: C.INK, 'stroke-width': 2 });
  txt(s, 600, 300, 'Zeit t', { 'font-size': 20, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 74, 30, 'ϑ in °C', { 'font-size': 20, 'text-anchor': 'end', fill: C.GRAU });
  const pts = [[0, 20], [10, 500], [30, 500], [32, 20], [104, 20]];
  s.append(el('polyline', { points: pts.map(([t, T]) => `${X(t)},${Y(T)}`).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  line(s, 80, Y(500), X(10), Y(500), { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  txt(s, 74, Y(500) + 7, '≈ 500', { 'font-size': 19, 'text-anchor': 'end', fill: C.L });
  txt(s, 74, Y(20) + 7, '20', { 'font-size': 19, 'text-anchor': 'end', fill: C.L });
  const lab: [string, number, number][] = [[AUSH_SCHRITTE[0], X(20), Y(500) - 14], [AUSH_SCHRITTE[1], X(31) + 10, Y(260)], [AUSH_SCHRITTE[2], X(70), Y(20) - 16]];
  lab.forEach(([t, x, y], i) => {
    const fr = o.frage === i;
    txt(s, x, y, `${i + 1}. ${fr ? '?' : t}`, { 'font-size': 21, 'text-anchor': i === 1 ? 'start' : 'middle', fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 600 });
  });
  txt(s, X(70), 205, 'einige Tage (kalt) oder Stunden (warm)', { 'font-size': 19, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Sinterablauf
const SINTER_TEXT = ['Pulver + Gleitmittel', 'Pressling, hoher Druck', 'Ofen, unter Schmelzpunkt', 'Kalibrieren, Tränken …'];
export function sinterAblauf(o: { frage?: number; namen?: readonly string[] } = {}) {
  const namen = o.namen ?? ['Pulver mischen', 'Pressen', 'Sintern', 'Nachbehandeln'];
  const s = blatt(4 * 82 + 30, 'Herstellung von Sinterteilen');
  namen.forEach((n, i) => {
    const y = 20 + i * 82;
    const fr = o.frage === i;
    s.append(el('rect', { x: 30, y, width: 580, height: 58, rx: 8, fill: fr ? '#fdeef4' : '#f3f5f8', stroke: fr ? C.F : C.INK, 'stroke-width': fr ? 2.5 : LB.schmal }));
    txt(s, 48, y + 37, `${i + 1}`, { 'font-size': 24, 'font-weight': 700, fill: C.R });
    txt(s, 80, y + 37, fr ? '?' : n, { 'font-size': 23, 'font-weight': 700, fill: fr ? C.F : C.INK });
    txt(s, 330, y + 37, SINTER_TEXT[i], { 'font-size': 19, fill: C.GRAU });
    if (i < namen.length - 1) s.append(el('path', { d: `M60,${y + 60} v18 m-7,-9 l7,9 l7,-9`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  });
  return s;
}

/** Raumerfüllung schematisch: Pulverkörner und Poren für eine Dichteklasse. */
export function poren(kl: keyof typeof S_KLASSE, o: { frage?: boolean } = {}) {
  const s = blatt(300, `Sinterklasse ${kl}`);
  const K = S_KLASSE[kl];
  const rx = K.rx / 100;
  // Körner im Quadrat 220×220, Radius nach Raumerfüllung (nur Bild, nicht massstäblich)
  // Raster fest (Abstand 2 · r0), Kornradius wächst mit der Raumerfüllung: mehr gelbe Poren bei kleiner Klasse.
  const r0 = 20, r = r0 * (0.55 + 1.6 * (rx - 0.7));
  s.append(el('rect', { x: 40, y: 40, width: 220, height: 220, fill: '#fff3b8', stroke: C.INK, 'stroke-width': LB.breit }));
  for (let yy = 40 + r0; yy < 260; yy += 2 * r0) for (let xx = 40 + r0; xx < 260; xx += 2 * r0) {
    s.append(el('circle', { cx: xx, cy: yy, r: Math.min(r, r0 * 1.12).toFixed(1), fill: '#aeb8c4', stroke: '#5d6a78', 'stroke-width': 1 }));
  }
  s.append(el('rect', { x: 40, y: 40, width: 220, height: 220, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, 290, 90, `Klasse ${kl}`, { 'font-size': 24, 'font-weight': 700, fill: C.R });
  txt(s, 290, 140, `Raumerfüllung R_x: ${o.frage ? '?' : `${K.rxText} %`}`, { 'font-size': 21, fill: o.frage ? C.F : C.L });
  txt(s, 290, 180, 'gelb: Poren (Luft oder Öl)', { 'font-size': 19, fill: C.GRAU });
  txt(s, 290, 214, 'grau: Pulverkörner', { 'font-size': 19, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Masskörper
/** Platte l × b × h oder Rundstange d × l mit blauen Massen (Werkstoff im Titel). */
export function koerper(o: { form: 'platte' | 'stange' | 'buchse'; l: number; b?: number; h?: number; d?: number; D?: number; werkstoff: string; fill?: string }) {
  const fill = o.fill ?? '#d3dae4';
  const s = blatt(300, `Rohteil aus ${o.werkstoff}`);
  if (o.form === 'platte') {
    // Schrägbild: Vorderfläche 330×110, Tiefe schräg
    const x = 120, y = 110, w = 330, h = 90, dx = 70, dy = -45;
    s.append(el('path', { d: `M${x},${y} h${w} v${h} h${-w} z`, fill, stroke: C.INK, 'stroke-width': LB.breit }));
    s.append(el('path', { d: `M${x},${y} l${dx},${dy} h${w} l${-dx},${-dy} z`, fill: '#e6ebf1', stroke: C.INK, 'stroke-width': LB.breit }));
    s.append(el('path', { d: `M${x + w},${y} l${dx},${dy} v${h} l${-dx},${-dy} z`, fill: '#b9c3cf', stroke: C.INK, 'stroke-width': LB.breit }));
    massH(s, x, x + w, y + h + 44, `${fmt(o.l)}`, y + h);
    massV(s, y, y + h, x - 30, `${fmt(o.h!)}`, x);
    // Breite an der unteren rechten Kante, ausserhalb des Körpers
    line(s, x + w + 4, y + h, x + w + 26, y + h); line(s, x + w + dx + 4, y + h + dy, x + w + dx + 26, y + h + dy);
    line(s, x + w + 20, y + h, x + w + dx + 20, y + h + dy, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, x + w + dx / 2 + 32, y + h + dy / 2 + 18, `${fmt(o.b!)}`, { 'font-size': 20, fill: C.L });
  } else {
    const x = 150, y = 150, L = 330;
    const R = 62, r = o.form === 'buchse' ? 62 * (o.d! / o.D!) : 0;
    s.append(el('rect', { x, y: y - R, width: L, height: 2 * R, fill, stroke: C.INK, 'stroke-width': LB.breit }));
    if (r) for (const yy of [y - r, y + r]) line(s, x, yy, x + L, yy, { stroke: C.INK, 'stroke-dasharray': '10 5', 'stroke-width': LB.schmal });
    line(s, x - 20, y, x + L + 20, y, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(L + 40) });
    massH(s, x, x + L, y + R + 44, `${fmt(o.l)}`, y + R);
    massV(s, y - R, y + R, x + L + 44, `⌀${fmt(o.form === 'buchse' ? o.D! : o.d!)}`, x + L);
    if (r) massV(s, y - r, y + r, x - 36, `⌀${fmt(o.d!)}`, x);
  }
  txt(s, 30, 288, 'Masse in mm', { 'font-size': 20, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Bauteile mit Werkstoffschild
export type Teil = 'felge' | 'boot' | 'motorblock' | 'gehaeuse' | 'schaufel' | 'prothese' | 'kabel' | 'armatur' | 'lager' | 'schnecke' | 'sinterlager' | 'filter' | 'drehteil' | 'fenster';
export const TEIL: Record<Teil, string> = {
  felge: 'Pkw-Felge, geschmiedet', boot: 'Bootskörper, geschweisst', motorblock: 'Motorblock, gegossen', gehaeuse: 'Kettensägen-Gehäuse, Druckguss',
  schaufel: 'Schaufel eines Triebwerks', prothese: 'Hüftprothese', kabel: 'Stromkabel', armatur: 'Wasserhahn (Armatur)', lager: 'Gleitlagerbuchse',
  schnecke: 'Schneckenrad', sinterlager: 'Sinter-Gleitlager, ölgetränkt', filter: 'Filter, Flammenrückschlagsperre', drehteil: 'Drehteile vom Automaten', fenster: 'Fensterprofil, stranggepresst',
};
const F_AL = { fill: '#d3dae4', stroke: '#4b5767', 'stroke-width': LB.breit };

const F_MS = { fill: '#e6c65c', stroke: '#7d6415', 'stroke-width': LB.breit };
const F_BZ = { fill: '#c99a5c', stroke: '#6d4c1d', 'stroke-width': LB.breit };
const F_TI = { fill: '#bcb6cf', stroke: '#4d4766', 'stroke-width': LB.breit };
const F_MG = { fill: '#cfd8cf', stroke: '#4c5a4c', 'stroke-width': LB.breit };
const F_SI = { fill: '#b9c1ca', stroke: '#47515c', 'stroke-width': LB.breit };

export function teil(art: Teil, o: { werkstoff?: string } = {}) {
  const yS = 250;
  const s = blatt(yS + 68, TEIL[art]);
  const P = (d: string, a: Record<string, string | number>) => s.append(el('path', { d, ...a }));
  const Ci = (cx: number, cy: number, r: number, a: Record<string, string | number>) => s.append(el('circle', { cx, cy, r, ...a }));
  const R = (x: number, y: number, w: number, h: number, a: Record<string, string | number>) => s.append(el('rect', { x, y, width: w, height: h, ...a }));
  const notiz = (x: number, y: number, t: string) => txt(s, x, y, t, { 'font-size': 19, fill: C.GRAU });
  switch (art) {
    case 'felge':
      Ci(200, 125, 105, { fill: '#3b3f46', stroke: C.INK, 'stroke-width': 2 });
      Ci(200, 125, 80, F_AL);
      for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180, b = a + 0.45; P(`M${200 + 22 * Math.cos(a)},${125 + 22 * Math.sin(a)} L${200 + 72 * Math.cos(a - 0.2)},${125 + 72 * Math.sin(a - 0.2)} A72,72 0 0 1 ${200 + 72 * Math.cos(b)},${125 + 72 * Math.sin(b)} z`, { fill: '#fff', stroke: '#4b5767', 'stroke-width': 1.5 }); }
      Ci(200, 125, 20, F_AL);
      notiz(340, 100, 'leicht, fest,');
      notiz(340, 126, 'korrosionsbeständig');
      break;
    case 'boot':
      P('M80,90 h480 l-40,90 c-60,30 -340,30 -400,0 z', F_AL);
      line(s, 90, 115, 545, 115, { stroke: '#4b5767' });
      P('M40,200 c60,-14 120,14 180,0 s120,-14 180,0 s120,14 200,0', { fill: 'none', stroke: '#5b8fc9', 'stroke-width': 3 });
      notiz(300, 70, 'Meerwasser, geschweisst');
      break;
    case 'motorblock':
      R(150, 60, 300, 150, F_AL);
      for (let i = 0; i < 4; i++) Ci(195 + i * 70, 105, 26, { fill: '#fff', stroke: '#4b5767', 'stroke-width': LB.breit });
      for (let i = 0; i < 6; i++) R(160 + i * 48, 150, 26, 52, { fill: '#c3cbd6', stroke: '#4b5767', 'stroke-width': 1.5 });
      notiz(470, 100, 'kompliziert,');
      notiz(470, 126, 'dünnwandig');
      break;
    case 'gehaeuse':
      P('M120,70 h260 c40,0 60,20 60,60 v70 h-340 v-80 c0,-30 0,-50 20,-50 z', F_MG);
      R(440, 140, 150, 22, { fill: '#9aa3ad', stroke: C.INK, 'stroke-width': 2 });
      for (let i = 0; i < 6; i++) line(s, 150 + i * 30, 90, 150 + i * 30, 180, { stroke: '#4c5a4c', 'stroke-width': 2 });
      notiz(160, 230, 'sehr leicht, Späne können brennen');
      break;
    case 'schaufel':
      R(260, 190, 120, 40, F_TI);
      P('M290,190 c-10,-60 0,-120 20,-160 h30 c10,50 20,110 20,160 z', F_TI);
      notiz(420, 90, 'fest, zäh, heiss,');
      notiz(420, 116, 'Masse sparen');
      break;
    case 'prothese':
      Ci(220, 70, 36, { fill: '#e7e9ee', stroke: C.INK, 'stroke-width': LB.breit });
      P('M240,98 l40,30 l-20,20 l-40,-30 z', F_TI);
      P('M262,140 l24,-10 l40,100 l-20,8 z', F_TI);
      notiz(360, 90, 'im Körper:');
      notiz(360, 116, 'korrosionsbeständig,');
      notiz(360, 142, 'verträglich');
      break;
    case 'kabel':
      R(80, 95, 360, 60, { fill: '#3d7bd1', stroke: C.INK, 'stroke-width': LB.breit });
      R(440, 105, 60, 40, { fill: '#e6e6e6', stroke: C.INK, 'stroke-width': LB.breit });
      for (let i = 0; i < 5; i++) line(s, 500, 110 + i * 8, 580, 108 + i * 9, { stroke: '#b86a35', 'stroke-width': 5, 'stroke-linecap': 'round' });
      notiz(80, 200, 'leitet Strom und Wärme sehr gut');
      break;
    case 'armatur':
      P('M120,190 v-60 c0,-60 60,-80 120,-80 h170 v40 h-170 c-30,0 -60,10 -60,40 v60 z', F_MS);
      R(100, 190, 100, 22, F_MS);
      R(300, 20, 50, 30, F_MS);
      notiz(380, 150, 'giessbar, spanbar,');
      notiz(380, 176, 'korrosionsbeständig');
      break;
    case 'lager':
      R(180, 60, 220, 140, F_BZ);
      R(180, 100, 220, 60, { fill: '#fff', stroke: '#6d4c1d', 'stroke-width': LB.breit });
      R(160, 110, 260, 40, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      notiz(430, 100, 'Welle gleitet,');
      notiz(430, 126, 'Notlauf nötig');
      break;
    case 'schnecke': {
      const cx = 200, cy = 125;
      Ci(cx, cy, 95, F_BZ);
      for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; line(s, cx + 82 * Math.cos(a), cy + 82 * Math.sin(a), cx + 95 * Math.cos(a), cy + 95 * Math.sin(a), { stroke: '#6d4c1d', 'stroke-width': 3 }); }
      Ci(cx, cy, 30, { fill: '#fff', stroke: '#6d4c1d', 'stroke-width': LB.breit });
      R(330, 30, 70, 190, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      for (let y = 40; y < 215; y += 22) line(s, 330, y, 400, y + 14, { stroke: C.STAHLRAND, 'stroke-width': 2 });
      notiz(420, 110, 'Schnecke aus Stahl,');
      notiz(420, 136, 'Rad gleitet');
      break;
    }
    case 'sinterlager': {
      R(170, 60, 240, 140, F_SI);
      R(170, 100, 240, 60, { fill: '#fff', stroke: '#47515c', 'stroke-width': LB.breit });
      for (let i = 0; i < 46; i++) { const x = 178 + (i * 37) % 226, y = 66 + ((i * 53) % 30) + (i % 2 ? 100 : 0); Ci(x, y, 3, { fill: '#e4b93a' }); }
      notiz(430, 100, 'Poren mit Öl:');
      notiz(430, 126, 'wartungsfrei');
      break;
    }
    case 'filter':
      R(120, 70, 120, 120, { fill: '#eef1f4', stroke: C.INK, 'stroke-width': LB.breit });
      R(240, 60, 90, 140, F_SI);
      for (let i = 0; i < 60; i++) Ci(248 + (i * 13) % 76, 68 + ((i * 29) % 126), 5, { fill: '#fff', stroke: '#47515c', 'stroke-width': 1 });
      R(330, 70, 120, 120, { fill: '#eef1f4', stroke: C.INK, 'stroke-width': LB.breit });
      P('M150,130 h60 m-10,-8 l10,8 l-10,8', { fill: 'none', stroke: C.V, 'stroke-width': 3 });
      P('M360,130 h60 m-10,-8 l10,8 l-10,8', { fill: 'none', stroke: C.V, 'stroke-width': 3 });
      notiz(470, 120, 'Gas strömt');
      notiz(470, 146, 'durch die Poren');
      break;
    case 'drehteil':
      for (const [x, k] of [[90, 0], [270, 1], [450, 2]] as [number, number][]) {
        const y = 125;
        R(x, y - 26, 40, 52, F_MS); R(x + 40, y - 18, 50 + k * 10, 36, F_MS); R(x + 90 + k * 10, y - 12, 30, 24, F_MS);
        line(s, x - 10, y, x + 135 + k * 10, y, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(145 + k * 10) });
      }
      notiz(140, 205, 'kurze Späne, schnelle Automaten');
      break;
    case 'fenster':
      P('M140,50 h80 v30 h-40 v120 h40 v30 h-80 z M240,50 h100 v180 h-100 z M260,70 v140 h60 v-140 z', { ...F_AL, 'fill-rule': 'evenodd' });
      notiz(380, 110, 'Strangpressprofil,');
      notiz(380, 136, 'witterungsbeständig');
      break;
  }
  const w = o.werkstoff ?? '?';
  s.append(el('rect', { x: 60, y: yS, width: 520, height: 54, rx: 4, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, 78, yS + 35, 'Werkstoff:', { 'font-size': 22, fill: C.GRAU });
  txt(s, 200, yS + 36, w, { 'font-size': w.length > 22 ? 21 : 25, 'font-weight': 700, fill: w === '?' ? C.F : C.INK });
  return s;
}

export { elemente };
