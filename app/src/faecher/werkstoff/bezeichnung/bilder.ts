// Eigene Bilder zum Kapitel «Stahl und Gusseisen: Bezeichnungen» (keine Buchbilder).
// kurzname/nummer: Bezeichnung farbig zerlegt mit Legende. bauteil: Bauteil mit Werkstoffschild.
// grafit/grafitTafel: Schliffbild der Grafitformen. einteilung: Baum der Stähle. kerbTafel, faktorTafel.
import { blatt, C, el, line, LB, ref, txt, zahnrad, strichpunkt } from '../../../core/draw/svg';
import { ELEMENT, FAKTOR_REIHEN, gussNummer, KERB_ARBEIT, lies, liesGuss, nummer as liesNr, pz, stahlgruppe, GRAFIT, MIKRO, C_ZUSATZ, PLUS, KENN, kerb, grad, type Grafit } from './daten';
import { fmt } from '../../../core/zahl';

const GUSS = '#c9ccd6';
const GUSSRAND = '#4b5160';
const DUNKEL = '#2a2d33';

// Farben der Bausteine einer Bezeichnung (fest im ganzen Kapitel)
export const FB = {
  kenn: C.R, // Kennbuchstabe (S, C, X, HS, G, EN-GJ)
  zahl: C.L, // Kennzahl C bzw. Eigenschaftszahl
  elem: C.M, // Legierungselemente bzw. Grafitform
  gehalt: C.V, // Gehalte bzw. Bruchdehnung
  zusatz: C.F, // Zusatzsymbole
  grau: C.GRAU,
};

export interface Seg { t: string; farbe: string; label?: string }

/** Lange Legenden-Zeile in zwei Zeilen teilen (an einem Leerzeichen nahe der Mitte). */
function umbrechen(t: string, max = 40): string[] {
  if (t.length <= max) return [t];
  let best = -1;
  const gut = (i: number) => t[i] === ' ' && i <= max && t.length - i <= max + 4;
  const naeher = (i: number) => best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2);
  // zuerst nach Komma oder Strichpunkt trennen, sonst zwischen zwei Wörtern (nicht vor einer Zahl oder %)
  for (let i = 1; i < t.length; i++) if (gut(i) && /[,;:]/.test(t[i - 1]) && naeher(i)) best = i;
  if (best < 0) for (let i = 1; i < t.length; i++) if (gut(i) && /[A-Za-zÄÖÜäöü(]/.test(t[i + 1]) && /[A-Za-zäöü]/.test(t[i - 1]) && naeher(i)) best = i;
  if (best < 0) for (let i = 1; i < t.length; i++) if (t[i] === ' ' && i <= max && naeher(i)) best = i;
  return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
}

/** Bezeichnung gross und farbig, darunter Klammern und eine Legende (eine Zeile pro Baustein). frage = Index (oder Indizes) der Bausteine mit «?». */
export function zerlegt(titel: string, segs: Seg[], o: { frage?: number | number[]; ohneLegende?: boolean; unten?: string } = {}) {
  const fragen = o.frage === undefined ? [] : Array.isArray(o.frage) ? o.frage : [o.frage];
  const n = segs.reduce((a, s) => a + s.t.length, 0);
  const fs = Math.min(56, 580 / (n * 0.62));
  const cw = fs * 0.62;
  const mitLabel = segs.map((s, i) => ({ s, i })).filter((x) => x.s.label !== undefined);
  const zeilen = o.ohneLegende ? [] : mitLabel.map(({ s: g, i }) => {
    const kopf = g.t.replace(/^[-+.]/, '').replace(/[-.]$/, '') || g.t;
    return umbrechen(`${kopf}: ${fragen.includes(i) ? '?' : g.label}`);
  });
  const yName = 28 + fs * 0.8;
  const yKl = yName + 12;
  const LH = 30;
  const hLeg = zeilen.reduce((a, z) => a + z.length * LH + 8, 0);
  const h = yKl + 30 + hLeg + (o.unten ? 34 : 0) + 6;
  const s = blatt(Math.round(h), titel);
  let x = 30;
  segs.forEach((g, i) => {
    const x0 = x;
    for (const ch of g.t) {
      txt(s, x + cw / 2, yName, ch, { 'font-size': fs.toFixed(1), 'text-anchor': 'middle', fill: g.farbe, 'font-weight': 700, 'font-family': 'Geist Mono, monospace' });
      x += cw;
    }
    if (g.label !== undefined) {
      const fr = fragen.includes(i);
      s.append(el('path', { d: `M${(x0 + 3).toFixed(1)},${yKl} v8 H${(x - 3).toFixed(1)} v-8`, fill: 'none', stroke: g.farbe, 'stroke-width': fr ? 3 : 2 }));
    }
  });
  let y = yKl + 44;
  mitLabel.forEach(({ s: g, i }, j) => {
    if (o.ohneLegende) return;
    const fr = fragen.includes(i);
    s.append(el('rect', { x: 30, y: y - 17, width: 16, height: 16, rx: 2, fill: g.farbe }));
    zeilen[j].forEach((z, k) => txt(s, 56 + (k ? 18 : 0), y + k * LH, z, { 'font-size': 22, fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 400 }));
    y += zeilen[j].length * LH + 8;
  });
  if (o.unten) txt(s, 30, h - 14, o.unten, { 'font-size': 20, fill: C.GRAU });
  return s;
}

/** Stahl-Kurzname farbig zerlegt. frage = Index des Bausteins, der mit «?» erscheint. */
export function kurzname(k: string, o: { frage?: number | number[]; ohneLegende?: boolean; unten?: string } = {}) {
  return zerlegt(`Kurzname ${k}`, kurznameSegs(k), o);
}

/** Bausteine eines Stahl-Kurznamens (Reihenfolge wie im Namen). */
export function kurznameSegs(k: string): Seg[] {
  const L = lies(k);
  const segs: Seg[] = [];
  if (L.guss) segs.push({ t: 'G', farbe: FB.kenn, label: 'Stahlguss' });
  const hauptOhneG = k.split('+')[0].slice(L.guss ? 1 : 0);
  if (L.gruppe === 'hs') {
    segs.push({ t: 'HS', farbe: FB.kenn, label: 'Schnellarbeitsstahl' });
    const zahlen = L.anteile.map((a) => `${a.gehalt} % ${a.sym}`).join(', ');
    segs.push({ t: hauptOhneG.slice(2), farbe: FB.gehalt, label: `${zahlen} (W-Mo-V-Co)` });
  } else if (L.gruppe === 'verwendung') {
    const kb = KENN[L.kenn[0]];
    segs.push({ t: L.kenn, farbe: FB.kenn, label: kb.name });
    segs.push({ t: String(hauptOhneG.match(/\d+/)![0]), farbe: FB.zahl, label: ['S', 'E', 'P', 'L', 'B'].includes(L.kenn[0]) ? `Mindeststreckgrenze R_e = ${L.wert} N/mm²` : kb.zahl });
    if (L.zusatz) {
      const ke = kerb(L.zusatz);
      if (ke) {
        segs.push({ t: L.zusatz.slice(0, 2), farbe: FB.zusatz, label: `Kerbschlagarbeit ${ke.arbeit} J bei ${grad(ke.temp)}` });
        if (L.zusatz.length > 2) segs.push({ t: L.zusatz.slice(2), farbe: FB.gehalt, label: zusatzS(L.zusatz.slice(2)) });
      } else segs.push({ t: L.zusatz, farbe: FB.zusatz, label: zusatzS(L.zusatz) });
    }
  } else {
    if (L.kenn) segs.push({ t: L.kenn, farbe: FB.kenn, label: L.kenn === 'X' ? 'hochlegiert (ein Element ab 5 %)' : 'unlegierter Stahl (Kohlenstoffstahl)' });
    segs.push({ t: String(L.cZahl), farbe: FB.zahl, label: `Kennzahl C: ${L.cZahl} : 100 = ${pz(L.c!)} % C` });
    if (L.anteile.length) {
      segs.push({ t: L.anteile.map((a) => a.sym).join(''), farbe: FB.elem, label: `Legierungselemente: ${L.anteile.map((a) => ELEMENT[a.sym]).join(', ')}` });
      const mit = L.anteile.filter((a) => a.gehalt !== undefined);
      const rest = L.anteile.filter((a) => a.gehalt === undefined).map((a) => a.sym);
      const zt = hauptOhneG.match(/(\d+(?:-\d+)*)$/)?.[1] ?? '';
      if (zt) {
        const lab = L.gruppe === 'hoch'
          ? mit.map((a) => `${a.gehalt} % ${a.sym}`).join(', ')
          : mit.map((a) => `${a.sym} ${a.zahl} : ${a.faktor} = ${pz(a.gehalt!)} %`).join(', ');
        segs.push({ t: zt, farbe: FB.gehalt, label: `${lab}${rest.length ? `; ${rest.join(', ')} wenig` : ''}` });
      }
    }
    if (L.zusatz) segs.push({ t: L.zusatz, farbe: FB.zusatz, label: L.zusatz.split('').map((z) => C_ZUSATZ[z] ?? z).join(', ') });
  }
  for (const p of L.plus) segs.push({ t: `+${p}`, farbe: FB.grau, label: PLUS[p] ?? 'Zusatz für das Erzeugnis' });
  return segs;
}
const zusatzS = (z: string) => z.split('').map((c) => ({ C: 'besonders kaltumformbar', N: 'normalgeglüht', M: 'thermomechanisch gewalzt', Q: 'vergütet', L: 'tiefe Temperaturen', W: 'wetterfest', H: 'Hohlprofil', G: 'andere Merkmale' } as Record<string, string>)[c] ?? c).join(', ');

/** Werkstoffnummer farbig zerlegt (Stahl 1.xxxx oder Gusseisen 5.xxxx). */
export function nummer(nr: string, o: { frage?: number | number[]; unten?: string } = {}) {
  const [haupt, plus] = nr.split('+');
  if (haupt.startsWith('5.')) {
    const g = gussNummer(haupt);
    return zerlegt(`Werkstoffnummer ${nr}`, [
      { t: '5.', farbe: FB.kenn, label: 'Werkstoffgruppe Gusseisen' },
      { t: haupt[2], farbe: FB.elem, label: `Grafitstruktur ${g.grafit}` },
      { t: haupt[3], farbe: FB.gehalt, label: `Matrixstruktur ${g.matrix}` },
      { t: haupt.slice(4), farbe: FB.zahl, label: `Werkstoffkennziffer ${g.kenn}` },
    ], o);
  }
  const n = liesNr(haupt);
  const segs: Seg[] = [
    { t: '1', farbe: FB.kenn, label: 'Werkstoff-Hauptgruppe Stahl' },
    { t: '.', farbe: FB.grau },
    { t: haupt.slice(2, 4), farbe: FB.zahl, label: `Stahlgruppe ${stahlgruppe(n.gruppe)}` },
    { t: n.zaehl, farbe: FB.gehalt, label: 'Zählnummer, ohne Bedeutung' },
  ];
  if (plus) segs.push({ t: `+${plus}`, farbe: FB.grau, label: PLUS[plus] ?? 'Zusatz' });
  return zerlegt(`Werkstoffnummer ${nr}`, segs, o);
}

/** Gusseisen-Kurzname farbig zerlegt. */
export function gussname(k: string, o: { frage?: number | number[]; unten?: string } = {}) {
  const g = liesGuss(k);
  const m = k.match(/^EN-GJ([A-Z])([A-Z]?)-(.+)$/)!;
  const segs: Seg[] = [
    { t: 'EN-', farbe: FB.grau, label: 'Europäische Norm' },
    { t: 'GJ', farbe: FB.kenn, label: 'Gusseisen (G Guss, J Eisen)' },
    { t: m[1] + m[2], farbe: FB.elem, label: `${GRAFIT[g.grafit].name}${m[2] ? `, ${MIKRO[m[2]] ?? m[2]}` : ''}` },
  ];
  const rest = m[3].split('-');
  segs.push({ t: `-${rest[0]}`, farbe: FB.zahl, label: g.hb ? `Brinellhärte höchstens ${g.hb} HB` : `Mindestzugfestigkeit R_m = ${g.rm} N/mm²` });
  if (g.a !== undefined) segs.push({ t: `-${rest[1]}`, farbe: FB.gehalt, label: `Bruchdehnung A = ${g.a} %${g.probe ? ', C: Probe aus dem Gussstück' : ''}` });
  const z: Record<string, string> = { W: 'schweissgeeignet', H: 'wärmebehandelt', LT: 'für tiefe Temperaturen', RT: 'für Raumtemperatur', D: 'Rohgussstück' };
  for (const t of g.zusatz) segs.push({ t: `-${t}`, farbe: FB.zusatz, label: z[t] ?? 'Zusatzanforderung' });
  return zerlegt(`Gusseisen ${k}`, segs, o);
}

// ---------------------------------------------------------------- Bauteile mit Werkstoffschild
export type Teil = 'welle' | 'zahnrad' | 'traeger' | 'gehaeuse' | 'drehteil' | 'stempel' | 'bohrer' | 'behaelter' | 'feder' | 'haken' | 'gesenk';
export const TEIL: Record<Teil, string> = {
  welle: 'Getriebewelle', zahnrad: 'Zahnrad', traeger: 'Träger einer Halle', gehaeuse: 'Getriebegehäuse', drehteil: 'Drehteile in Serie',
  stempel: 'Schneidstempel', bohrer: 'Spiralbohrer', behaelter: 'Milchtank', feder: 'Schraubenfeder', haken: 'Kranhaken', gesenk: 'Druckgiessform',
};

const stahlF = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit };
const gussF = { fill: GUSS, stroke: GUSSRAND, 'stroke-width': LB.breit };

/** Bauteil mit Werkstoffschild unten. werkstoff = Text im Schild ('?' für die Frage). */
export function bauteil(art: Teil, o: { werkstoff?: string } = {}) {
  const s = blatt(330, TEIL[art]);
  const P = (d: string, a: Record<string, string | number> = stahlF) => s.append(el('path', { d, ...a }));
  const R = (x: number, y: number, w: number, h: number, a: Record<string, string | number> = stahlF) => s.append(el('rect', { x, y, width: w, height: h, ...a }));
  const mitte = (x1: number, y: number, x2: number) => line(s, x1, y, x2, y, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.abs(x2 - x1)) });
  switch (art) {
    case 'welle': {
      const y = 130;
      const abs: [number, number][] = [[80, 30], [70, 40], [150, 52], [40, 60], [110, 44], [70, 34]];
      let x = 70;
      for (const [w, d] of abs) { R(x, y - d, w, 2 * d); x += w; }
      // Passfedernut
      s.append(el('rect', { x: 330, y: y - 52, width: 90, height: 12, rx: 6, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': LB.schmal }));
      mitte(50, y, 610);
      break;
    }
    case 'zahnrad':
      zahnrad(s, 210, 125, 95, 28, { h: 10, nabe: false });
      s.append(el('circle', { cx: 210, cy: 125, r: 28, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
      R(203, 93, 14, 8, { fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': LB.schmal });
      // Seitenansicht mit gehärtetem Rand
      R(400, 30, 70, 190);
      R(400, 30, 70, 10, { fill: '#e7b98c', stroke: 'none' });
      R(400, 210, 70, 10, { fill: '#e7b98c', stroke: 'none' });
      R(400, 30, 70, 190, { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      txt(s, 480, 40, 'harter Rand', { 'font-size': 19, fill: '#9a5a1e' });
      txt(s, 480, 128, 'zäher Kern', { 'font-size': 19, fill: C.STAHLRAND });
      break;
    case 'traeger': {
      // Querschnitt I-Profil
      P('M60,40 h120 v16 h-52 v128 h52 v16 h-120 v-16 h52 v-128 h-52 z');
      txt(s, 120, 228, 'Querschnitt', { 'font-size': 19, 'text-anchor': 'middle', fill: C.GRAU });
      // Ansicht Träger auf zwei Stützen
      R(240, 80, 360, 24); line(s, 240, 86, 600, 86, { stroke: C.STAHLRAND }); line(s, 240, 98, 600, 98, { stroke: C.STAHLRAND });
      R(260, 104, 16, 110); R(564, 104, 16, 110);
      s.append(el('path', { d: 'M240,214 h60 M540,214 h60', stroke: C.INK, 'stroke-width': 3 }));
      for (const xs of [250, 262, 274, 286, 550, 562, 574, 586]) line(s, xs, 214, xs - 8, 224, { stroke: C.INK });
      break;
    }
    case 'gehaeuse': {
      // Gehäuse im Schnitt: Wände, zwei Lagerbohrungen, Fussflansch
      P('M90,40 h280 v170 h30 v20 h-340 v-20 h30 z M115,65 v145 h230 v-145 z', { ...gussF, 'fill-rule': 'evenodd' });
      for (const xr of [90, 370]) { s.append(el('rect', { x: xr - 20, y: 95, width: 40, height: 60, fill: GUSS, stroke: GUSSRAND, 'stroke-width': LB.breit })); s.append(el('circle', { cx: xr, cy: 125, r: 15, fill: '#fff', stroke: GUSSRAND, 'stroke-width': LB.breit })); }
      line(s, 40, 125, 420, 125, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(380) });
      // Rippen
      for (const xr of [440, 480, 520, 560]) R(xr, 70, 14, 150, gussF);
      R(430, 210, 150, 14, gussF);
      txt(s, 505, 56, 'Rippen', { 'font-size': 19, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'drehteil':
      for (const [x, k] of [[90, 0], [270, 1], [450, 2]] as [number, number][]) {
        const y = 125;
        R(x, y - 26, 40, 52); R(x + 40, y - 18, 50 + k * 10, 36);
        R(x + 90 + k * 10, y - 12, 30, 24);
        for (let gx = x + 92 + k * 10; gx < x + 118 + k * 10; gx += 5) line(s, gx, y - 12, gx + 3, y + 12, { stroke: C.STAHLRAND });
        mitte(x - 10, y, x + 135 + k * 10);
      }
      txt(s, 320, 205, 'kurze Späne, schnelle Automaten', { 'font-size': 17, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    case 'stempel':
      R(260, 30, 120, 40, gussF); R(295, 70, 50, 90);
      txt(s, 400, 120, 'Stempel', { 'font-size': 19, fill: C.STAHLRAND });
      R(120, 168, 400, 8, { fill: '#d8dde3', stroke: C.INK, 'stroke-width': LB.schmal });
      txt(s, 530, 176, 'Blech', { 'font-size': 19, fill: C.GRAU });
      R(150, 180, 140, 40); R(350, 180, 140, 40);
      txt(s, 320, 245, 'Schneidplatte', { 'font-size': 19, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    case 'bohrer': {
      const y = 125;
      R(70, y - 22, 220, 44);
      P(`M290,${y - 22} h230 l50,22 l-50,22 h-230 z`);
      for (let x = 300; x < 520; x += 34) line(s, x, y + 22, x + 30, y - 22, { stroke: C.STAHLRAND, 'stroke-width': 3 });
      mitte(50, y, 600);
      txt(s, 180, y + 52, 'Schaft', { 'font-size': 19, 'text-anchor': 'middle', fill: C.GRAU });
      txt(s, 420, y + 52, 'Schneidteil, wird heiss', { 'font-size': 19, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'behaelter':
      P('M220,40 h200 a20,20 0 0 1 20,20 v150 a20,20 0 0 1 -20,20 h-200 a20,20 0 0 1 -20,-20 v-150 a20,20 0 0 1 20,-20 z', { fill: '#dfe7ee', stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      R(290, 28, 60, 12);
      R(440, 190, 50, 12); R(478, 182, 12, 28);
      s.append(el('path', { d: 'M232,90 h176', stroke: '#9fc3e6', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
      txt(s, 320, 150, 'Milch', { 'font-size': 18, 'text-anchor': 'middle', fill: C.L });
      line(s, 240, 230, 225, 262, { stroke: C.STAHLRAND, 'stroke-width': 4 }); line(s, 400, 230, 415, 262, { stroke: C.STAHLRAND, 'stroke-width': 4 });
      break;
    case 'feder': {
      const pts: string[] = [];
      for (let i = 0; i <= 16; i++) pts.push(`${130 + i * 24},${i % 2 ? 70 : 180}`);
      s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 7, 'stroke-linejoin': 'round' }));
      R(110, 60, 12, 130, gussF); R(522, 60, 12, 130, gussF);
      break;
    }
    case 'haken':
      R(285, 20, 70, 34, gussF);
      P('M305,54 h30 v60 c0,40 60,40 60,90 c0,50 -70,70 -110,40 c-25,-20 -20,-50 0,-55 l20,10 c-10,10 -5,25 10,28 c30,6 50,-15 45,-35 c-5,-25 -55,-30 -55,-78 z', gussF);
      txt(s, 470, 120, 'gegossen,', { 'font-size': 19, fill: C.GRAU });
      txt(s, 470, 142, 'sehr hoch belastet', { 'font-size': 19, fill: C.GRAU });
      break;
    case 'gesenk':
      R(120, 40, 400, 80, gussF); R(120, 140, 400, 80, gussF);
      P('M230,120 c20,-30 160,-30 180,0 z', { fill: '#f2b38a', stroke: C.V, 'stroke-width': 2 });
      P('M230,140 c20,30 160,30 180,0 z', { fill: '#f2b38a', stroke: C.V, 'stroke-width': 2 });
      s.append(el('rect', { x: 230, y: 119, width: 180, height: 22, fill: '#f2b38a' }));
      txt(s, 320, 28, 'Form mit flüssigem Alu, etwa 700 °C', { 'font-size': 19, 'text-anchor': 'middle', fill: C.V });
      break;
  }
  // Werkstoffschild
  const w = o.werkstoff ?? '?';
  const yS = ({ welle: 200, bohrer: 200, drehteil: 225, feder: 215, behaelter: 274 } as Record<string, number>)[art] ?? 262;
  s.setAttribute('viewBox', `0 0 640 ${yS + 68}`); s.setAttribute('data-blatt', `640 ${yS + 68}`);
  (s.querySelector(':scope > rect') as SVGRectElement | null)?.setAttribute('height', String(yS + 68));
  s.append(el('rect', { x: 120, y: yS, width: 400, height: 54, rx: 4, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, 138, yS + 35, 'Werkstoff:', { 'font-size': 22, fill: C.GRAU });
  txt(s, 262, yS + 36, w, { 'font-size': 25, 'font-weight': 700, fill: w === '?' ? C.F : C.INK });
  return s;
}

// ---------------------------------------------------------------- Grafitformen (Schliffbild, schematisch)
const zufall = (seed: number) => { let a = seed; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; };

function schliff(s: SVGSVGElement, cx: number, cy: number, r: number, art: Grafit | 'stahl', seed = 7) {
  const id = ref(s, `c${cx}`).slice(5, -1);
  s.append(el('clipPath', { id }, el('circle', { cx, cy, r })));
  const g = el('g', { 'clip-path': `url(#${id})` });
  s.append(g);
  g.append(el('circle', { cx, cy, r, fill: art === 'N' ? '#f4f4f1' : '#e6e3dc' }));
  const rnd = zufall(seed + cx);
  const n = Math.round((r * r) / (art === 'L' ? 70 : art === 'V' ? 90 : 55));
  for (let i = 0; i < n; i++) {
    const x = cx - r + rnd() * 2 * r, y = cy - r + rnd() * 2 * r, a = rnd() * Math.PI;
    if (art === 'L') {
      const L = r * (0.12 + rnd() * 0.25), b = (rnd() - 0.5) * L * 0.6;
      const dx = Math.cos(a) * L / 2, dy = Math.sin(a) * L / 2;
      g.append(el('path', { d: `M${(x - dx).toFixed(1)},${(y - dy).toFixed(1)} q${(dx - Math.sin(a) * b).toFixed(1)},${(dy + Math.cos(a) * b).toFixed(1)} ${(2 * dx).toFixed(1)},${(2 * dy).toFixed(1)}`, fill: 'none', stroke: DUNKEL, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    } else if (art === 'S') {
      g.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (r * (0.025 + rnd() * 0.035)).toFixed(1), fill: DUNKEL }));
    } else if (art === 'M') {
      if (i % 3) continue;
      const pts: string[] = [];
      const rr = r * (0.05 + rnd() * 0.05);
      for (let k = 0; k < 9; k++) { const b = (k / 9) * 2 * Math.PI, q = rr * (0.55 + rnd() * 0.7); pts.push(`${(x + q * Math.cos(b)).toFixed(1)},${(y + q * Math.sin(b)).toFixed(1)}`); }
      g.append(el('polygon', { points: pts.join(' '), fill: DUNKEL }));
    } else if (art === 'V') {
      const L = r * (0.08 + rnd() * 0.1);
      const dx = Math.cos(a) * L, dy = Math.sin(a) * L;
      g.append(el('path', { d: `M${x.toFixed(1)},${y.toFixed(1)} q${(dx / 2 + dy / 3).toFixed(1)},${(dy / 2 - dx / 3).toFixed(1)} ${dx.toFixed(1)},${dy.toFixed(1)}`, fill: 'none', stroke: DUNKEL, 'stroke-width': Math.max(3, r / 22).toFixed(1), 'stroke-linecap': 'round' }));
    } else if (art === 'N' || art === 'stahl') {
      // Korngrenzen
      const L = r * 0.3;
      g.append(el('path', { d: `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * L).toFixed(1)},${(Math.sin(a) * L).toFixed(1)}`, stroke: '#9a958c', 'stroke-width': 1.2 }));
    }
  }
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
}

export const GRAFIT_BILD: Record<Grafit | 'stahl', string> = {
  L: 'Lamellen (Blättchen)', S: 'Kugeln', M: 'Flocken (Temperkohle)', V: 'Würmchen', N: 'kein Grafit', stahl: 'kein Grafit (Stahl)',
};

/** Ein Schliffbild gross. name = Beschriftung zeigen. */
export function grafit(art: Grafit | 'stahl', o: { name?: boolean } = {}) {
  const s = blatt(280, `Schliffbild ${GRAFIT_BILD[art]}`);
  schliff(s, 320, 125, 105, art);
  txt(s, 320, 262, o.name ? GRAFIT_BILD[art] : 'Schliffbild, stark vergrössert', { 'font-size': 18, 'text-anchor': 'middle', fill: o.name ? C.M : C.GRAU });
  return s;
}

/** Mehrere Schliffbilder nebeneinander mit A, B, C … */
export function grafitTafel(reihe: (Grafit | 'stahl')[], o: { namen?: boolean } = {}) {
  const n = reihe.length;
  const r = n > 3 ? 62 : 82;
  const s = blatt(n > 3 ? 220 : 260, 'Grafitformen im Schliffbild');
  reihe.forEach((a, i) => {
    const cx = 320 + (i - (n - 1) / 2) * (600 / n);
    schliff(s, cx, 24 + r, r, a, 3 + i);
    txt(s, cx, 24 + 2 * r + 30, o.namen ? `${'ABCD'[i]} ${GRAFIT_BILD[a].split(' ')[0]}` : 'ABCD'[i], { 'font-size': n > 3 ? 19 : 22, 'font-weight': 700, 'text-anchor': 'middle', fill: o.namen ? C.M : C.INK });
  });
  return s;
}

// ---------------------------------------------------------------- Einteilung der Stähle
/** Baum: Stahl → unlegiert / legiert / nichtrostend → Qualitäts- und Edelstähle. frage = Kasten-ID mit «?». */
export function einteilung(o: { hervor?: string; frage?: string } = {}) {
  const s = blatt(310, 'Einteilung der Stähle');
  const box = (id: string, x: number, y: number, w: number, t: string[], farbe: string = C.INK) => {
    const hv = o.hervor === id, fr = o.frage === id;
    s.append(el('rect', { x: x - w / 2, y, width: w, height: 16 + t.length * 22, rx: 6, fill: hv ? '#fde7ef' : '#fff', stroke: hv ? C.F : farbe, 'stroke-width': hv ? 3 : LB.breit }));
    (fr ? ['?'] : t).forEach((z, i) => txt(s, x, y + 26 + i * 22, z, { 'font-size': fr ? 24 : w < 110 ? 17 : 18, 'text-anchor': 'middle', 'font-weight': i === 0 ? 700 : 400, fill: fr ? C.F : C.INK }));
  };
  const v = (x1: number, y1: number, x2: number, y2: number) => s.append(el('path', { d: `M${x1},${y1} V${(y1 + y2) / 2} H${x2} V${y2}`, fill: 'none', stroke: C.GRAU, 'stroke-width': LB.breit }));
  box('stahl', 320, 12, 170, ['Stahl', 'C unter 2 %']);
  v(320, 72, 115, 100); v(320, 72, 320, 100); v(320, 72, 525, 100);
  box('unleg', 115, 100, 200, ['unlegiert', 'kein Element über', 'dem Grenzwert']);
  box('leg', 320, 100, 200, ['andere legierte', 'mindestens ein', 'Element darüber']);
  box('nr', 525, 100, 200, ['nichtrostend', 'Cr ≥ 10,5 %', 'C ≤ 1,2 %']);
  v(115, 182, 63, 212); v(115, 182, 167, 212); v(320, 182, 268, 212); v(320, 182, 372, 212);
  box('uq', 63, 212, 100, ['Qualitäts-', 'stähle'], C.L);
  box('ue', 167, 212, 100, ['Edel-', 'stähle'], C.L);
  box('lq', 268, 212, 100, ['Qualitäts-', 'stähle'], C.L);
  box('le', 372, 212, 100, ['Edel-', 'stähle'], C.L);
  txt(s, 525, 236, 'eigene Gruppe', { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 525, 258, 'korrosions-, hitze-', { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 525, 280, 'beständig, warmfest', { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Tafeln
/** Kerbschlagarbeit-Symbole: Zeilen = Prüftemperatur, Spalten = 27 J, 40 J, 60 J. */
export function kerbTafel(o: { hervor?: string } = {}) {
  const s = blatt(250, 'Kerbschlagarbeit im Kurznamen');
  const temps: [string, string][] = [['R', '+20 °C'], ['0', '0 °C'], ['2', '−20 °C'], ['4', '−40 °C']];
  const cols = Object.entries(KERB_ARBEIT);
  const x0 = 70, cw = 110, y0 = 22, rh = 40;
  const head = ['', ...cols.map(([, j]) => `${j} J`), 'Prüftemp.'];
  head.forEach((t, i) => txt(s, x0 + i * cw + cw / 2, y0 + 26, t, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: i > 0 && i < 4 ? C.F : C.INK }));
  temps.forEach(([z, t], r) => {
    const y = y0 + rh * (r + 1);
    line(s, x0, y, x0 + cw * 5, y, { stroke: '#c7ccd3' });
    cols.forEach(([b], c) => {
      const sym = b + z;
      const hv = o.hervor === sym;
      if (hv) s.append(el('rect', { x: x0 + (c + 1) * cw + 20, y: y + 6, width: cw - 40, height: rh - 12, rx: 5, fill: '#fde7ef', stroke: C.F, 'stroke-width': 2 }));
      txt(s, x0 + (c + 1) * cw + cw / 2, y + 27, sym, { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': hv ? 700 : 400, 'font-family': 'Geist Mono, monospace' });
    });
    txt(s, x0 + 4 * cw + cw / 2, y + 27, t, { 'font-size': 20, 'text-anchor': 'middle', fill: C.L });
  });
  txt(s, 320, 238, 'Beispiel: S355J2 = 27 J bei −20 °C', { 'font-size': 20, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Faktoren für niedriglegierte Stähle (TB S. 133). hervor = Elementsymbol. */
export function faktorTafel(o: { hervor?: string; frage?: boolean } = {}) {
  const s = blatt(270, 'Faktoren für Legierungsgehalte');
  txt(s, 30, 32, 'Gehalt in % = Zahl im Namen : Faktor', { 'font-size': 23, 'font-weight': 700 });
  FAKTOR_REIHEN.forEach(([fak, els], i) => {
    const y = 88 + i * 48;
    const hv = !!o.hervor && els.includes(o.hervor);
    s.append(el('rect', { x: 20, y: y - 31, width: 600, height: 42, rx: 6, fill: hv ? '#fde7ef' : i % 2 ? '#f5f7fa' : '#fff', stroke: hv ? C.F : 'none', 'stroke-width': 2 }));
    txt(s, 75, y - 2, hv && o.frage ? '?' : String(fak), { 'font-size': 25, 'font-weight': 700, 'text-anchor': 'middle', fill: C.V });
    txt(s, 135, y - 2, els.join(', '), { 'font-size': 23, fill: C.M });
  });
  return s;
}

/** Zugfestigkeit von Grauguss und Kugelgrafitguss als Balken (Werte aus dem Namen). */
export function balkenRm(namen: string[], o: { frage?: number } = {}) {
  const s = blatt(70 + namen.length * 46, 'Zugfestigkeit aus dem Kurznamen');
  const max = 1000;
  namen.forEach((k, i) => {
    const g = liesGuss(k);
    const y = 30 + i * 46;
    const w = ((g.rm ?? 0) / max) * 300;
    txt(s, 228, y + 22, k, { 'font-size': 17, 'text-anchor': 'end', 'font-family': 'Geist Mono, monospace' });
    s.append(el('rect', { x: 240, y: y + 4, width: w.toFixed(1), height: 26, fill: '#d6e4f3', stroke: C.L }));
    txt(s, 248 + w, y + 23, o.frage === i ? '?' : `${fmt(g.rm ?? 0, 0)} N/mm²`, { 'font-size': 17, fill: o.frage === i ? C.F : C.L, 'font-weight': o.frage === i ? 700 : 400 });
  });
  return s;
}
