// Bild-Erklärung «Material-Bedingung» (m30–m33) und «Allgemeintoleranz, Oberfläche, Bezüge» (m34–m41, m51).
// Regeln: Swissmem ISO-GPS-Guide S. 13, 66–73, 126–131, 142–147; Tabellenbuch Metall S. 112 und S. 398 (Allgemeintoleranzen).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, line, mittellinie, ref } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, stellenKreuz, stellenLinie, symbol, tedMass } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, m, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ab13920B, ab2768m } from './aufgaben4';
import { poly, rect } from './bilderGrund';
import { BLAU, GRAUF, GRUEN, ROT, balken, doppel, grenzen, h2, haken, kreuz, krumm, marke, material, mitte, roh, stufeZone, t, tafel } from './erklaerung2-bilder';

type S = SVGSVGElement;

// ---------- Bilder ----------
/** Platte mit Mittelebene (abgeleitetes Element des Parallelebenenpaars). */
const mittelebene = (): S => {
  const s = blatt(240, 'Platte mit Symmetrieebene');
  rect(s, 120, 70, 400, 90);
  mittellinie(s, 96, 115, 544, 115);
  line(s, 96, 115, 544, 115, { stroke: C.M, 'stroke-width': 7, opacity: 0.3 });
  doppel(s, 180, 70, 180, 160, C.L);
  mitte(s, 320, 46, 'zwei parallele Ebenen', { fill: C.L, 'font-weight': 600 });
  mitte(s, 320, 204, 'dazwischen: die Symmetrieebene', { fill: C.M, 'font-weight': 700 });
  return s;
};

/** Teil mit Bezug A, individuell tolerierter Fläche und Flächen mit Allgemeintoleranz. st = so viele Gruppen sind gefärbt. */
const allgemeinTeil = (st: 0 | 1 | 2 | 3, unten: string): Bild => () => {
  const s = blatt(324, 'Welche Flächen haben die Allgemeintoleranz?');
  poly(s, [[140, 220], [140, 110], [330, 110], [330, 160], [500, 160], [500, 220]]);
  const f = (x1: number, y1: number, x2: number, y2: number, c: string) => line(s, x1, y1, x2, y2, { stroke: c, 'stroke-width': 7, 'stroke-linecap': 'round' });
  bezug(s, 230, 222, 'A', 'down', 6);
  const mi = indikator(s, 400, 60, [z('ebenheit', '0,05')]);
  hinweislinie(s, [[400, mi.ym], [240, mi.ym], [240, 106]]);
  if (st > 0) f(144, 220, 496, 220, C.R);
  if (st > 1) f(144, 110, 326, 110, C.V);
  if (st > 2) { f(140, 116, 140, 214, C.L); f(330, 116, 330, 156, C.L); f(336, 160, 496, 160, C.L); f(500, 166, 500, 214, C.L); }
  if (st > 0) t(s, 330, 252, 'Bezug: nein', { fill: C.R, 'font-weight': 600 });
  if (st > 1) t(s, 20, 60, 'eigene Angabe:', { fill: C.V, 'font-weight': 600 });
  if (st > 1) t(s, 20, 86, 'nein', { fill: C.V, 'font-weight': 600 });
  if (st > 2) t(s, 520, 200, 'Rest: ja', { fill: C.L, 'font-weight': 600 });
  mitte(s, 320, 306, unten, { 'font-weight': 600 });
  return s;
};

/** Pfeile an den zwei Flächen der Stufe: beide zeigen nach links. */
const flaechenPfeile = (b: Bild): Bild => dazu(b, (s) => {
  for (const [x, y] of [[120, 190], [290, 120]]) {
    line(s, x, y - 24, x, y + 24, { stroke: C.V, 'stroke-width': 6 });
    line(s, x, y, x - 62, y, { stroke: C.V, 'stroke-width': 3.2, 'marker-end': ref(s, 'V') });
  }
});

/** Bezugsstellen am Gussteil: Fragezeichen weg, Kreuze und auf Wunsch die Lage mit Massen im Kästchen. */
const stellenBild = (b: Bild, kreuze: boolean, ted: boolean): Bild => dazu(tausche(b, ['?', ''], ['?', ''], ['?', '']), (s) => {
  if (kreuze) for (const x of [170, 330, 490]) stellenKreuz(s, x, 200, C.V, 10);
  if (ted) {
    line(s, 110, 118, 110, 28); for (const x of [170, 330, 490]) line(s, x, 188, x, 28, { 'stroke-dasharray': '5 4', stroke: C.GRAU });
    s.querySelectorAll('text').forEach((e) => { if ((e.textContent ?? '').startsWith('Bezug A aus')) e.remove(); });
    doppel(s, 110, 40, 170, 40); doppel(s, 170, 40, 330, 40); doppel(s, 330, 40, 490, 40); tedMass(s, 140, 60, '15'); tedMass(s, 250, 60, '40'); tedMass(s, 410, 60, '40');
  }
});
/** Draufsicht mit linienförmiger Bezugsstelle, offen oder geschlossen. */
const linienStelle = (art: 'offen' | 'zu', unten: string): Bild => () => {
  const s = blatt(262, 'Linienförmige Bezugsstelle');
  rect(s, 110, 40, 420, 160);
  if (art === 'offen') stellenLinie(s, 190, 120, 450, 120, C.V);
  else s.append(el('circle', { cx: 320, cy: 120, r: 56, fill: 'none', stroke: C.V, 'stroke-width': 1.8, 'stroke-dasharray': '24 4 3 4 3 4' }));
  t(s, 122, 66, 'Draufsicht', { fill: C.GRAU });
  mitte(s, 320, 244, unten, { fill: C.V, 'font-weight': 600 });
  return s;
};

/** Ebene, Gerade und Punkt im Bezugssystem hervorheben (Koordinaten wie bezugssystem in bilderVertieft). */
const situation = (b: Bild, was: 'A' | 'AB' | 'ABC'): Bild => dazu(b, (s) => {
  const o = [260, 200], x = [410, 260], y = [140, 250];
  if (was === 'A') s.append(el('polygon', { points: `${o} ${x} 290,310 ${y}`, fill: C.L, 'fill-opacity': 0.3, stroke: C.L, 'stroke-width': 3.5 }));
  else line(s, o[0], o[1], x[0], x[1], { stroke: C.V, 'stroke-width': was === 'AB' ? 7 : 4 });
  if (was === 'ABC') { line(s, o[0], o[1], y[0], y[1], { stroke: C.GRAU, 'stroke-width': 3 }); line(s, o[0], o[1], 260, 50, { stroke: C.GRAU, 'stroke-width': 3 }); s.append(el('circle', { cx: o[0], cy: o[1], r: 11, fill: ROT, stroke: '#fff', 'stroke-width': 2.5 })); }
  const [z1, z2, f] = was === 'A' ? ['Ebene', 'PL', C.L] : was === 'AB' ? ['Gerade', 'SL', C.V] : ['Punkt', 'PT', ROT];
  t(s, 470, 180, z1, { fill: f, 'font-weight': 700, 'font-size': 24 }); t(s, 470, 210, `[${z2}]`, { fill: f, 'font-weight': 700, 'font-size': 24 });
});

/** Zwei Toleranzzonen als Balken im gleichen Massstab, mit Symbol. */
const zonen = (an?: 0 | 1): Bild => () => {
  const s = blatt(220, 'Weite der Toleranzzonen vergleichen');
  ([['rundheit', '0,01', 34, C.L], ['geradheit', '0,05', 170, C.V]] as const).forEach(([sym, w, h, f], i) => {
    const x = 80 + i * 300;
    if (an === i) marke(s, x - 56, 6, 292, 206);
    s.append(el('rect', { x, y: 110 - h / 2, width: 90, height: h, fill: f, 'fill-opacity': 0.25, stroke: f, 'stroke-width': 2.4 }));
    symbol(s, sym, x + 130, 92, 28);
    t(s, x + 112, 138, w, { fill: f, 'font-weight': 700, 'font-size': 24 });
  });
  return s;
};
const stapel = (oben: '0,05' | '0,01', unten: string, ok: boolean): Bild => () => {
  const s = blatt(262, 'Gestapelte Toleranzindikatoren');
  rect(s, 130, 30, 380, 76); mittellinie(s, 114, 68, 526, 68);
  const ge = z('geradheit', '0,05'), ru = z('rundheit', '0,01'), mi = indikator(s, 250, 142, oben === '0,05' ? [ge, ru] : [ru, ge]);
  hinweislinie(s, [[250, mi.ym], [200, mi.ym], [200, 106]]);
  (ok ? haken : kreuz)(s, 390, 172, 1.4);
  mitte(s, 320, 246, unten, { fill: ok ? C.M : ROT, 'font-weight': 600 });
  return s;
};

/** Auszug der zwei Tabellen: Zeile = Nennmassbereich, Spalte = Norm. an = [Zeile, Spalte] gelb. */
const tabelle = (an?: [number, number][]): Bild => () => {
  const s = blatt(190, 'Grenzabmasse aus dem Tabellenbuch');
  const xs = [14, 250, 440], ws = [236, 190, 186];
  [['Nennmass in mm', '2768-m', '13920-B'], ['über 6 bis 30', '±0,2', '±1'], ['über 30 bis 120', '±0,3', '±2']].forEach((q, i) => q.forEach((x, j) => {
    const g = an?.some(([a, b]) => a === i && b === j);
    s.append(el('rect', { x: xs[j], y: 14 + i * 52, width: ws[j], height: 52, fill: g ? '#ffe680' : i ? '#fff' : '#eef2f7', stroke: C.INK, 'stroke-width': g ? 2.4 : 1.2 }));
    mitte(s, xs[j] + ws[j] / 2, 47 + i * 52, x, { 'font-weight': i && j ? 700 : 600, fill: i && j ? C.L : C.INK });
  }));
  return s;
};

const PL = (c: string) => `<b>${c}</b>`;

export const REST: SchrittMap = {
  m30: (p: { bohrung: boolean; mms: number; t: number; lms: number }) => {
    const b = roh('m30', p), B = p.bohrung, M = h2(p.mms), L = h2(p.lms), T = h2(p.t), MV = h2(B ? p.mms - p.t : p.mms + p.t), LV = h2(B ? p.lms + p.t : p.lms - p.t);
    const a = B ? '−' : '+', c = B ? '+' : '−', d1 = Math.abs(p.mms - p.lms), d2 = d1 + 2 * p.t, gr = B ? [LV, MV] : [MV, LV];
    return E([
      [gegGes(`${B ? 'Bohrung' : 'Welle'}, MMS = ${l(`${M} mm`)}, LMS = ${l(`${L} mm`)}, geometrische Toleranz ${m(`t = ${T} mm`)}`, 'wirksame Grössenmasse MMVS und LMVS'), b],
      [B ? `Bei der Bohrung bleibt viel Material stehen, wenn sie klein ist. Darum ist MMS = ${M} mm das kleinere und LMS = ${L} mm das grössere Mass.` : `Die Welle hat viel Material, wenn sie dick ist. Darum ist MMS = ${M} mm das grössere und LMS = ${L} mm das kleinere Mass.`, material({ bohrung: B, mms: `MMS = ${M}`, lms: `LMS = ${L}` })],
      [B ? 'MMVS: Nimm die engste Bohrung und mach sie noch um t krumm. Durch diese Bohrung passt nur noch ein dünnerer gerader Zylinder. Darum wird t <b>abgezogen</b>.' : 'MMVS: Nimm die dickste Welle und mach sie noch um t krumm. Sie braucht dann mehr Platz, als ihr Durchmesser sagt. Darum wird t <b>dazugezählt</b>.', krumm({ bohrung: B, zyl: B ? 'innen' : 'aussen', oben: 'MMVS', unten: `überall ${M} mm`, f: B ? undefined : `t = ${T}` })],
      [`Einsetzen: ${eq(`${v('MMVS')} = MMS ${a} t = ${M} ${a} ${T} = ${v(`${MV} mm`)}`)}`, mitZeilen(krumm({ bohrung: B, zyl: B ? 'innen' : 'aussen', oben: `MMVS = ${MV} mm` }), [`MMVS = ${M} ${a} ${T} = ${MV} mm`], { resultat: true })],
      [B ? 'LMVS: Nimm die weiteste Bohrung und mach sie um t krumm. Der gerade Zylinder, der sie ganz umschliesst, ist noch weiter. Darum wird t <b>dazugezählt</b>.' : 'LMVS: Nimm die dünnste Welle und mach sie um t krumm. Der gerade Zylinder, der überall im Material liegt, ist noch dünner. Darum wird t <b>abgezogen</b>.', krumm({ bohrung: B, zyl: B ? 'aussen' : 'innen', farbe: C.R, oben: 'LMVS', unten: `überall ${L} mm` })],
      [`Einsetzen: ${eq(`${r('LMVS')} = LMS ${c} t = ${L} ${c} ${T} = ${r(`${LV} mm`)}`)}`, mitZeilen(krumm({ bohrung: B, zyl: B ? 'aussen' : 'innen', farbe: C.R, oben: `LMVS = ${LV} mm` }), [`LMVS = ${L} ${c} ${T} = ${LV} mm`], { resultat: true })],
      [`Kontrolle: Beide wirksamen Masse liegen je um t weiter aussen. Masstoleranz ${h2(d1)} + 2 · ${T} = ${h2(d2)} mm. Und ${gr[0]} − ${gr[1]} = ${h2(d2)} mm. Stimmt.`, grenzen({ u: { v: Math.min(p.mms, p.lms), t: B ? 'MMS' : 'LMS' }, o: { v: Math.max(p.mms, p.lms), t: B ? 'LMS' : 'MMS' }, p: [{ v: B ? p.mms - p.t : p.lms - p.t, t: B ? `MMVS|${MV}` : `LMVS|${LV}`, farbe: B ? C.V : C.R }, { v: B ? p.lms + p.t : p.mms + p.t, t: B ? `LMVS|${LV}` : `MMVS|${MV}`, farbe: B ? C.R : C.V }] })],
    ], { falle: B ? 'Mit den Vorzeichen der Welle rechnen. Bei der Bohrung ist es umgekehrt.' : 'Das Vorzeichen verwechseln. Eine krumme Welle braucht mehr Platz, also MMS + t.' });
  },

  m31: () => {
    const b = roh('m31', {}), zeile = (d: number, an = false) => ({ l: `⌀${(20 - d).toFixed(2).replace('.', ',')}`, seg: [{ w: d, t: d ? fmt(d, 2) : '', f: GRAUF }, { w: 0.1, t: '0,1', f: GRUEN }], r: `= ${(0.1 + d).toFixed(2).replace('.', ',')}`, an });
    const o = { max: 0.22, kopf: 'erlaubte Krümmung in mm', fuss: 'grau: freier Platz · grün: t = 0,1' };
    return E([
      ['Die Welle ist ⌀20 0/−0,1. Die Achse darf 0,1 mm krumm sein. Im Toleranzrahmen steht Ⓜ. Frage dich: Was ändert sich, wenn die Welle dünner ausfällt?', hebe(b, 'M')],
      ['Bei ⌀20,00 hat die Welle am meisten Material. Mit 0,1 mm Krümmung braucht sie einen geraden Raum von 20,1 mm. Dieser Raum ist die Grenze.', krumm({ zyl: 'aussen', oben: 'Grenze: 20 + 0,1 = 20,1 mm', unten: 'Welle ⌀20,00', f: 't = 0,1' })],
      ['Ist die Welle nur 19,90 mm dick, bleibt im gleichen Raum mehr Platz. Sie darf krummer sein und passt trotzdem.', krumm({ form: 'duenn', zyl: 'aussen', oben: 'gleiche Grenze: 20,1 mm', unten: 'Welle ⌀19,90', f: '0,2' })],
      [`Was die Welle dünner ist, bekommt die Geradheit dazu. Bei ⌀19,90 sind das 0,1 + 0,1 = ${m('0,2 mm')}. Die eingetragene Toleranz wird also überschritten, und das ist erlaubt.`, balken([zeile(0), zeile(0.05), zeile(0.1, true)], o)],
      [`Also: ${PL('Die geometrische Toleranz darf überschritten werden, solange die Gesamtsumme stimmt.')} Nie mehr als 20,1 mm für Mass und Krümmung zusammen.`, mitZeilen(balken([zeile(0), zeile(0.05), zeile(0.1)], o), ['19,90 + 0,20 = 20,10 mm'], { resultat: true })],
      ['Die Masstoleranz selbst wächst nicht. Dünner als 19,90 mm oder dicker als 20,00 mm bleibt Ausschuss, auch wenn die Welle ganz gerade ist.', grenzen({ u: { v: 19.9, t: '19,90' }, o: { v: 20, t: '20,00' }, feld: 'Mass bleibt fest', p: [{ v: 19.87, t: 'zu dünn', farbe: ROT }, { v: 20.03, t: 'zu dick', farbe: ROT }] })],
    ]);
  },

  m32: () => {
    const b = roh('m32', {}), ring = (x: number, y: number, ok: boolean): Bild => dazu(b, (s) => { s.append(el('circle', { cx: x, cy: y, r: 16, fill: 'none', stroke: ok ? C.M : ROT, 'stroke-width': 4 })); });
    return E([
      ['Im Bild sind vier Elemente nummeriert. Frage dich bei jedem: Kannst du es anfassen, oder denkst du es dir nur dazu?', b],
      ['Mantelfläche, Planfläche und Kante kannst du anfassen. Eine Fläche des realen Teils heisst <b>integrales</b> Element.', dazu(b, (s) => { line(s, 122, 90, 318, 90, { stroke: C.V, 'stroke-width': 6 }); line(s, 122, 190, 318, 190, { stroke: C.V, 'stroke-width': 6 }); line(s, 320, 92, 320, 188, { stroke: C.V, 'stroke-width': 6 }); })],
      ['Die Achse siehst du am Teil nicht. Du leitest sie aus der Mantelfläche ab. Darum heisst sie <b>abgeleitetes</b> Element.', dazu(ring(470, 60, true), (s) => line(s, 100, 140, 540, 140, { stroke: C.M, 'stroke-width': 7, opacity: 0.35 }))],
      ['Bei zwei parallelen Ebenen ist es die Symmetrieebene in der Mitte. Auch sie ist abgeleitet.', mittelebene],
      [`Die MMR tauscht Mass gegen Lage oder Krümmung der Mitte. Also: ${PL('Auf abgeleitete Elemente (Achsen, Symmetrieebenen) einfacher Elemente.')}`, krumm({ form: 'duenn', zyl: 'aussen', oben: 'dünner: die Achse darf krummer sein', f: 'mehr Platz' })],
      ['«Jede integrale Fläche» ist falsch. Eine einzelne Fläche hat keinen Durchmesser. Es gibt dort kein Mass, das Platz abgeben könnte.', dazu(ring(360, 230, false), (s) => line(s, 320, 92, 320, 188, { stroke: ROT, 'stroke-width': 6 }))],
    ]);
  },

  m33: () => {
    const b = roh('m33', {}), row = (a: number, q: number, l0: string, an = false) => ({ l: l0, seg: [{ w: a, t: a > 0.012 ? fmt(a, 2) : '', f: BLAU }, { w: q, t: q > 0.012 ? fmt(q, 2) : '', f: GRUEN }], r: '= 0,07', an });
    const o = { max: 0.075, kopf: 'Summe beider Toleranzen in mm', fuss: 'blau: Mass · grün: Geradheit' };
    return E([
      ['Lies den Toleranzrahmen: Geradheit der Achse 0,02, dann Ⓜ und zusätzlich Ⓡ. Das Mass ist ⌀16 0/−0,05. Was könnte «wechselseitig» heissen?', hebe(b, 'R')],
      [`Zähle beide Toleranzen zusammen: 0,05 + 0,02 = ${m('0,07 mm')}. Grösster Raum: 16 + 0,02 = 16,02 mm. Dünnste Welle: 16 − 0,05 = 15,95 mm.`, balken([row(0.05, 0.02, 'Zeichnung')], o)],
      ['Mit Ⓜ allein geht es nur in eine Richtung: Eine dünnere Welle darf krummer sein.', krumm({ form: 'duenn', zyl: 'aussen', oben: 'Grenze: 16,02 mm', unten: 'dünner, dafür krummer', f: 'mehr' })],
      ['Mit Ⓡ geht es auch zurück. Ist die Welle fast gerade, darf sie dicker sein. Sogar 16,01 mm ist gut, wenn sie höchstens 0,01 mm krumm ist.', balken([row(0.05, 0.02, 'Zeichnung'), row(0.06, 0.01, 'gerader', true), row(0.03, 0.04, 'krummer')], o)],
      [`Nach unten bleibt die Grenze fest: 15,95 mm. Also: ${PL('Mass- und Geometrietoleranz teilen sich die Summe frei, die Minimum-Material-Grenze bleibt.')}`, grenzen({ u: { v: 15.95, t: '15,95|fest' }, o: { v: 16.02, t: '16,02|nur wenn gerade' }, p: [{ v: 16, t: '16,00', farbe: C.L }], feld: '' })],
      ['«Zur Minimum-Material-Seite wachsen» ist genau verkehrt. Eine Welle mit 15,94 mm bleibt Ausschuss, auch wenn sie ganz gerade ist.', grenzen({ u: { v: 15.95, t: '15,95' }, o: { v: 16.02, t: '16,02' }, p: [{ v: 15.94, t: '15,94|zu dünn', farbe: ROT }] })],
    ]);
  },

  m34: (p: unknown) => {
    const b = roh('m34', p);
    const zeit = (neu: boolean): Bild => () => {
      const s = blatt(204, 'Alte und neue Norm');
      [['ISO 2768-1', 'Längen, Winkel'], ['ISO 2768-2', 'Form und Lage']].forEach(([a, c], i) => {
        const y = 14 + i * 94;
        s.append(el('rect', { x: 20, y, width: 240, height: 76, rx: 8, fill: neu && i ? '#f3f3f3' : '#eef2f7', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
        mitte(s, 140, y + 32, a, { 'font-weight': 700 }); mitte(s, 140, y + 60, c, { fill: C.GRAU });
      });
      if (neu) {
        line(s, 32, 172, 248, 120, { stroke: ROT, 'stroke-width': 3.5 });
        line(s, 266, 146, 366, 146, { stroke: C.M, 'stroke-width': 3.5, 'marker-end': ref(s, 'M') });
        s.append(el('rect', { x: 380, y: 108, width: 240, height: 76, rx: 8, fill: '#e3f3e8', stroke: C.M, 'stroke-width': 2.4 }));
        mitte(s, 500, 140, 'ISO 22081', { 'font-weight': 700, fill: C.M }); mitte(s, 500, 168, 'Form und Lage', { fill: C.GRAU });
      }
      return s;
    };
    return E([
      ['Im Schriftfeld steht eine allgemeine geometrische Spezifikation. An der Welle steht zusätzlich eine eigene Toleranz. Welche Fläche gehört zu welcher Angabe?', b],
      ['Zuerst die Normen. ISO 2768 hat zwei Teile. Teil 1 regelt Längen und Winkel. Teil 2 regelt Form und Lage.', zeit(false)],
      [`Die Frage nennt Form und Lage. Also ersetzt ISO 22081 hier ${PL('ISO 2768-2')}. Teil 1 passt nicht, denn dort geht es um Masse.`, zeit(true)],
      ['Jetzt die Flächen, an einem einfachen Beispielteil. Die untere Fläche ist das Bezugselement A. Steht ein Bezug in einem Toleranzrahmen, ist seine Fläche ausgenommen.', allgemeinTeil(1, 'Bezug A ist ausgenommen')],
      ['Die obere Fläche hat eine eigene Ebenheitstoleranz. Eine einzelne Angabe geht immer vor der allgemeinen.', allgemeinTeil(2, 'eigene Angabe geht vor')],
      [`Übrig bleiben die blauen Flächen. Also gilt sie ${PL('nur für integrale Flächen ohne individuelle Spezifikation')}. Integral heisst: eine Fläche am Teil, keine Achse und keine Mittelebene.`, allgemeinTeil(3, 'nur die blauen Flächen')],
    ]);
  },

  m35: (p: unknown) => {
    const b = roh('m35', p), T = (zeig: number, an?: number): Bild => tafel(['zylinder', 'platte', 'kegel', 'stufe'], [true, true, true, false], { zeig, an });
    return E([
      ['Unten steht: Allgemeintoleranz für lineare <b>Grössenmasse</b>. Oben steht der Abstand 25 ohne Toleranz. Ist dieser Abstand ein Grössenmass?', b],
      ['Prüfe die zwei Flächen. Beide zeigen nach links. Sie liegen sich nicht gegenüber.', flaechenPfeile(b)],
      ['Grössenmasse gibt es am Zylinder, an zwei gegenüberliegenden Flächen und als Winkel am Kegel oder Keil.', T(3)],
      ['Die Stufe gehört nicht dazu. Ihr Abstand ist ein «anderes als lineares Grössenmass». Dafür gibt es eine eigene Norm, ISO 14405-2.', T(4, 3)],
      [`Der Kollege hat also nicht recht: ${PL('Nein, sie gilt nur für lineare Grössenmasse und Winkelgrössenmasse.')}`, dazu(flaechenPfeile(b), (s) => kreuz(s, 205, 22, 1.2))],
      ['Auch mit Ⓔ stimmt es nicht. Die Hülle braucht ein Grössenmasselement, und das fehlt hier. Eindeutig wird der Abstand mit Bezug, Mass im Kästchen und Zone.', stufeZone('25', 3, 'so ist der Abstand eindeutig')],
    ]);
  },

  m36: (p: unknown) => {
    const b = roh('m36', p);
    const real = (zahl: boolean): Bild => () => {
      const s = blatt(280, 'Reales Stufenteil, übertrieben');
      poly(s, [[150, 150], [330, 150], [336, 86], [540, 86], [540, 226], [116, 226]]);
      doppel(s, 144, 164, 329, 164, C.V); doppel(s, 121, 214, 329, 214, C.R);
      line(s, 329, 150, 329, 222, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
      mitte(s, 236, 188, zahl ? 'oben: 49,9' : 'oben gemessen', { fill: C.V, 'font-weight': 700 }); mitte(s, 236, 250, zahl ? 'unten: 50,2' : 'unten gemessen', { fill: C.R, 'font-weight': 700 });
      return s;
    };
    return E([
      ['Zwischen zwei Flächen steht 50 ±0,1. Stell dir vor, du müsstest das Teil prüfen. Wo setzt du an?', hebe(b, '50 ±0,1')],
      ['Beide Flächen zeigen nach links. Du kannst sie nicht zwischen zwei Messschnäbel nehmen. Es ist kein Grössenmass.', flaechenPfeile(b)],
      ['Am realen Teil sind beide Flächen etwas schief. Hier ist das übertrieben. Je nach Höhe misst du einen anderen Abstand.', real(false)],
      ['Ein Beispiel: Oben 49,9 mm, das wäre gut. Unten 50,2 mm, das wäre Ausschuss. Beide Prüfer haben richtig gemessen.', real(true)],
      [`Also: ${PL('Die Plus-Minus-Tolerierung ist hier mehrdeutig und lässt sich nicht deuten.')} Ob ±0,1 klein oder gross ist, spielt keine Rolle.`, mitZeilen(real(true), ['49,9 gut, 50,2 Ausschuss: Was gilt?'])],
      ['Eindeutig wird es so: eine Fläche als Bezug A, 50 im Kästchen, und für die andere Fläche eine Toleranzzone. Ⓔ wäre keine Lösung, denn das geht nur bei Grössenmasselementen.', stufeZone('50', 3, 'eine Deutung, ein Resultat')],
    ]);
  },

  m37: (p: unknown) => {
    const b = roh('m37', p);
    const teil = (n: number): Bild => dazu(b, (s) => {
      const T: [number, number, string, string, number, number, number, number][] = [[210, 84, '1', C.V, 282, 92, 226, 84], [284, 26, '2', C.M, 328, 32, 300, 28], [420, 24, '3', C.R, 376, 38, 406, 28]];
      T.slice(0, n).forEach(([x, y, k, f, tx, ty, ax, ay]) => { line(s, ax, ay, tx, ty, { stroke: f, 'stroke-width': 1.6 }); s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: f, 'stroke-width': 2.4 })); mitte(s, x, y + 7, k, { fill: f, 'font-weight': 700 }); });
      ['1 Symbol', '2 Parameter', '3 Grenzwert'].slice(0, n).forEach((x, i) => mitte(s, 200 + i * 120, 150, x, { fill: [C.V, C.M, C.R][i], 'font-weight': 600, 'font-size': 19 }));
    });
    const rundum: Bild = () => {
      const s = blatt(240, 'Rundum-Symbol, nicht mehr definiert');
      poly(s, [[90, 90], [240, 90], [240, 130], [310, 130], [310, 210], [90, 210]]);
      s.append(el('path', { d: 'M426,96 L440,120 L468,72 L560,72', fill: 'none', stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: 468, cy: 72, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
      line(s, 420, 130, 570, 50, { stroke: ROT, 'stroke-width': 4 });
      mitte(s, 490, 170, 'Kreis am Knick:', { fill: ROT, 'font-weight': 600 }); mitte(s, 490, 196, 'nicht mehr definiert', { fill: ROT, 'font-weight': 600 });
      mitte(s, 200, 160, 'Welche Flächen?', { fill: C.L, 'font-weight': 600 });
      return s;
    };
    return E([
      ['Zerlege die Angabe an der oberen Fläche in ihre Teile. Aus wie vielen Teilen besteht sie?', b],
      ['Das Häkchen ist das grafische Symbol. Es sagt: Hier geht es um die Oberfläche. Ohne Symbol wären Buchstaben und Zahl nur Text.', teil(1)],
      ['Rz ist der Parameter. Er sagt, <b>was</b> gemessen wird. 10 ist der Grenzwert in µm. Er sagt, <b>wie viel</b> erlaubt ist.', teil(3)],
      [`Die Mindestangabe besteht also aus ${PL('grafischem Symbol, Parameter und Grenzwert')}.`, mitZeilen(teil(3), ['Symbol + Rz + 10'], { resultat: true })],
      ['Filter und Auswertelänge fehlen hier mit Absicht. Dafür gelten die Standardwerte der Norm. Du schreibst sie nur, wenn du etwas anderes willst.', hebe(b, 'Rz 10')],
      [`Früher hiess ein Kreis am Knick: alle Flächen rundum. Oft war unklar, welche genau. Darum gilt: Das Rundum-Symbol ${PL('ist in ISO 21920-1 nicht mehr definiert')}.`, rundum],
    ]);
  },

  m38: (p: unknown) => {
    const b = roh('m38', p);
    return E([
      ['Ein Gussteil ist rau und uneben. Es liegt nicht mit der ganzen Fläche auf. Darum legst du fest, <b>wo</b> es aufliegt: an drei Stellen. Wie zeichnest du sie?', hebe(b, /^\?$/)],
      [`Eine punktförmige Bezugsstelle zeichnest du ${PL('mit einem Kreuz')} in breiter Volllinie. Der Kreuzungspunkt zeigt die Stelle genau an.`, stellenBild(b, true, false)],
      ['Das Dreieck wäre falsch. Es gehört zum Bezugselement-Indikator und meint die ganze Fläche, nicht einen Punkt.', () => { const s = blatt(220, 'Bezugsdreieck'); rect(s, 140, 40, 360, 80); bezug(s, 320, 120, 'A', 'down', 16); mitte(s, 140, 180, 'ganze Fläche', { fill: ROT, 'font-weight': 600 }); return s; }],
      [`Liegt das Teil auf einer Linie auf, zeichnest du die Linie. Wo hört sie auf? Das zeigen die Enden: ${PL('mit zwei Kreuzen als Abschluss')}.`, linienStelle('offen', 'offene Linie: zwei Kreuze')],
      ['Nur eine geschlossene Linie, zum Beispiel ein Kreis, hat keine Enden. Dort braucht es keine Kreuze.', linienStelle('zu', 'geschlossene Linie: keine Kreuze')],
      [`Die Lage muss immer genau gleich sein, sonst liegt jedes Teil anders. Darum gibst du sie ${PL('mit TED-Massen')} an, also im Kästchen und ohne Toleranz.`, stellenBild(b, true, true)],
    ]);
  },

  m39: (p: unknown) => {
    const b = roh('m39', p);
    return E([
      ['Drei Ebenen stehen rechtwinklig aufeinander, wie Boden und zwei Wände in einer Zimmerecke. Überlege: Was entsteht, wo sie sich treffen?', b],
      [`Der primäre Bezug A steht allein. Es ist noch nichts geschnitten. Also bleibt es eine ${PL('Ebene [PL]')}, «plane».`, situation(b, 'A')],
      [`Nimm B dazu. Boden und Wand treffen sich in einer Kante. Zwei Ebenen schneiden sich in einer ${PL('Geraden [SL]')}, «straight line».`, situation(b, 'AB')],
      [`Nimm C dazu. Die zweite Wand schneidet diese Kante an einer einzigen Stelle, in der Ecke. Das ist ein ${PL('Punkt [PT]')}, «point».`, situation(b, 'ABC')],
      ['Merke: Mit jedem Bezug wird es genauer. Fläche, Linie, Punkt. Am Schluss ist der Nullpunkt des Bezugssystems festgelegt.', mitZeilen(situation(b, 'ABC'), ['A: Ebene · A|B: Gerade · A|B|C: Punkt'])],
      ['Eine Ebene als Schnitt von A und B ist nicht möglich. Dafür müssten beide Ebenen aufeinander liegen. Hier stehen sie rechtwinklig.', hebe(situation(b, 'AB'), 'A', 'B')],
    ]);
  },

  m40: () => {
    const b = roh('m40', {});
    return E([
      ['Zwei Toleranzrahmen gehören zur gleichen Fläche. Du willst sie zu einem Stapel zusammenfassen. Vergleiche die Zahlen.', hebe(b, '0,01', '0,05')],
      ['Die Zahl ist die Weite der Toleranzzone. 0,05 ist fünfmal so weit wie 0,01. Die Rundheit ist hier die strengere Forderung.', zonen()],
      ['Suche die grösste Weite. Das ist die Geradheit mit 0,05. Sie kommt nach oben.', zonen(1)],
      [`Darunter folgt die kleinere. Regel: ${PL('Nach der Weite der Toleranzzone, die grösste oben.')}`, stapel('0,05', 'oben 0,05, darunter 0,01', true)],
      ['Die kleinste oben ist die umgekehrte Reihenfolge. Von oben nach unten müssen die Werte abnehmen, nicht zunehmen.', stapel('0,01', 'verkehrt: Werte nehmen zu', false)],
    ]);
  },

  m41: () => {
    const b = roh('m41', {});
    return E([
      ['Vergleiche Platte 1 und Platte 2. Suche alle Unterschiede bei Dreieck, Linie und Buchstabe.', b],
      ['Links ist das Dreieck ausgefüllt, rechts ist es leer. Buchstabe, Rahmen und Lage an der Fläche sind gleich.', dazu(b, (s) => { for (const x of [170, 470]) s.append(el('circle', { cx: x, cy: 157, r: 19, fill: 'none', stroke: C.V, 'stroke-width': 3.4 })); })],
      ['Was zählt? Das Dreieck zeigt, <b>welche</b> Fläche der Bezug ist. Der Buchstabe gibt ihr den Namen. Beides stimmt an beiden Platten überein.', hebe(b, 'A')],
      [`Also: ${PL('Es gibt keinen Unterschied.')} Beide Dreiecke bedeuten das Gleiche.`, dazu(b, (s) => mitte(s, 320, 118, '=', { fill: C.M, 'font-size': 44, 'font-weight': 700 }))],
      ['Hauptbezug und Nebenbezug erkennst du nicht am Dreieck. Die Reihenfolge steht im Toleranzrahmen: Der erste Buchstabe ist der primäre Bezug.', () => {
        const s = blatt(210, 'Reihenfolge der Bezüge im Toleranzrahmen');
        const mi = indikator(s, 210, 60, [z('position', '0,2', ['A', 'B'], { zone: '⌀' })]), xA = mi.x + mi.w - 45, xB = mi.x + mi.w - 15;
        line(s, xA, 128, xA, 94, { stroke: C.M, 'stroke-width': 2.4, 'marker-end': ref(s, 'M') }); line(s, xB, 40, xB, 56, { stroke: C.L, 'stroke-width': 2.4, 'marker-end': ref(s, 'L') });
        mitte(s, xA, 152, 'zuerst: primär', { fill: C.M, 'font-weight': 600 }); mitte(s, xB, 32, 'danach: sekundär', { fill: C.L, 'font-weight': 600 });
        return s;
      }],
    ]);
  },

  m51: (p: { a: number; b: number; c: number }) => {
    const b = roh('m51', p), f = (x: number) => fmt(x, 1), a = p.a, c = p.c, m1 = ab2768m(a), w1 = ab13920B(a), wc = ab13920B(c), mc = ab2768m(c), H = c + wc;
    return E([
      [gegGes(`Masse ${l(`${f(a)} mm`)}, ${l(`${f(p.b)} mm`)} und ${l(`${f(c)} mm`)} ohne eigene Toleranz, zwei Allgemeintoleranzen`, `Grenzabmasse für ${f(a)} mm, geltende Toleranz, Höchstmass für ${f(c)} mm`), b],
      [`Suche im Tabellenbuch zuerst die Zeile. ${f(a)} mm liegt im Bereich bis 30 mm. Die Tabelle zeigt nur die zwei Zeilen, die du hier brauchst.`, tabelle([[1, 0]])],
      [`a) Spalte ISO 2768-m, mittel: ${eq(`Grenzabmass = ${l(`±${f(m1)} mm`)}`)}`, tabelle([[1, 0], [1, 1]])],
      [`b) Spalte ISO 13920-B, Schweissen: ${eq(`Grenzabmass = ${l(`±${w1} mm`)}`)} Das ist fünfmal so viel. Schweissen verzieht das Teil stärker als Fräsen.`, tabelle([[1, 0], [1, 2]])],
      ['c) Beide Angaben stehen da, ohne Zuordnung. Sie widersprechen sich. Trage beide Bereiche am Mass auf: Der grüne Bereich ist viel weiter.', grenzen({ u: { v: a - w1, t: `B: ${f(a - w1)}` }, o: { v: a + w1, t: `B: ${f(a + w1)}` }, p: [{ v: a - m1, t: `${f(a - m1)}|m`, farbe: C.V }, { v: a + m1, t: `${f(a + m1)}|m`, farbe: C.V }] })],
      [`Grundsatz der allgemeinen Spezifikation: Bei zwei Angaben ohne Zuordnung gilt ${PL('nur die tolerantere, also die Schweisstoleranz B')}. Wer es genauer braucht, muss es am Mass angeben.`, hebe(b, 'Allgemeintoleranzen ISO 13920-B')],
      [`d) Für ${f(c)} mm brauchst du die untere Zeile, über 30 bis 120 mm. In der Spalte B steht ${l(`±${wc} mm`)}.`, tabelle([[2, 0], [2, 2]])],
      [`Das Höchstmass ist Nennmass plus oberes Abmass: ${eq(`${c} + ${wc} = ${v(`${H} mm`)}`)}`, mitZeilen(grenzen({ u: { v: c - wc, t: `${c - wc}` }, o: { v: H, t: `${H}` }, feld: 'erlaubt nach B', p: [{ v: c, t: `N = ${c}`, farbe: C.L }] }), [`${c} + ${wc} = ${H} mm`], { resultat: true })],
      [`Kontrolle: Nach Klasse m wäre das Höchstmass ${c} + ${f(mc)} = ${f(c + mc)} mm. Das liegt unter ${H} mm. B ist also auch hier die tolerantere Angabe.`, mitZeilen(tabelle([[2, 1], [2, 2]]), [`${f(c + mc)} mm < ${H} mm`])],
    ], { falle: 'Die strengere Toleranz nehmen, weil sie «sicherer» scheint. Der Grundsatz sagt das Gegenteil.' });
  },
};
