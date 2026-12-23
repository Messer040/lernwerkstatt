// Bild-Erklärung «Richtung und Ort», Karten «Richtung» und «Neigung»: ro1–ro5.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { z, type GtZeile, type SymId } from '../../../core/gps';
import { E, dazu, gegGes, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { band, bezugL, bild, dp, dreieck, einPfeil, haken, kr, lin, poly, rahmenListe, rf, strich, t, welle, zonenBild } from '../geometrische-tolerierung/erklaerung-bilder';
import * as B from './bilder';
import { aufLaenge, neigungsAbweichung, zulWinkelfehler } from './rechnen';

const um = (n: number) => (n / 1000).toFixed(3).replace('.', ',').replace('-', '−');
const h2 = (n: number) => fmt(n / 100, 2);
const ja = (g: boolean) => (g ? '<b>gut</b>' : '<b>Ausschuss</b>');

// ---------- ro1 (Lage wie gelenkbock: obere Achse y = 164, untere y = 252, B y = 320) ----------
const bock = (o: { zyl?: boolean; eb?: boolean; ist?: number }, zeilen?: GtZeile[]): Bild => dazu(() => B.gelenkbock(zeilen), (s) => {
  if (o.zyl) { bezugL(s, 96, 252, 448, 252); band(s, 104, 164, 440, 164, 24); }
  if (o.eb) { bezugL(s, 112, 320, 432, 320, true); band(s, 104, 164, 440, 164, 16); }
  if (o.ist) lin(s, 112, 164 + o.ist / 2, 432, 164 - o.ist / 2, { 'stroke-width': 3.4 });
});
/** Bock von oben: die Achse schwenkt zur Seite. */
const schwenk = (): Bild => bild(250, 'Achse schwenkt, von oben gesehen', (s) => {
  t(s, 120, 26, 'Blick von oben auf B'); poly(s, [[120, 50], [480, 50], [480, 200], [120, 200]]);
  bezugL(s, 90, 125, 510, 125); lin(s, 120, 152, 480, 98, { 'stroke-width': 3.4 });
  einPfeil(s, 450, 125, 450, 106, 'M'); einPfeil(s, 150, 125, 150, 144, 'M'); t(s, 300, 90, 'Achse schwenkt', { 'text-anchor': 'middle' }); t(s, 300, 232, 'Höhe über B bleibt überall gleich', { 'text-anchor': 'middle', fill: C.L });
});

// ---------- ro2 (Lage wie platteDraufsicht: Stirnfläche von 120/250 nach 460/276) ----------
const drauf = (b: number, o: { fest?: number; dreh?: boolean; w?: string; gut?: boolean }): Bild => dazu(() => B.platteDraufsicht({ b }), (s) => {
  const q = Array.from(s.querySelectorAll('text')).find((e) => e.textContent === '?')!;
  if (o.w) { q.textContent = o.w; q.setAttribute('x', '488'); } else if (o.fest) q.remove();
  if (o.fest) { bezugL(s, 460, 80, 460, 276, true); const W = Math.min(60, 26 * o.fest + 3); band(s, 100, 279 - W / 2, 480, 279 - W / 2, W, { 'fill-opacity': 0.55 }); }
  if (o.dreh) band(s, 100, 248.5, 480, 277.5, 20, { 'fill-opacity': 0.55 });
  if (o.gut !== undefined) haken(s, 560, 200, o.gut);
});
const zylDreh = (): Bild => bild(230, 'Zylinder senkrecht auf A', (s) => {
  t(s, 90, 30, 'von der Seite'); poly(s, [[90, 60], [300, 60], [300, 160], [90, 160]]); bezugL(s, 80, 163, 310, 163, true); t(s, 250, 190, 'A', { fill: C.R }); band(s, 195, 50, 195, 172, 34);
  t(s, 400, 30, 'von oben'); kr(s, 460, 115, 40, { fill: '#fde7d9', stroke: C.V }); s.append(el('path', { d: 'M520,115 A60 60 0 0 0 490,63', fill: 'none', stroke: C.M, 'stroke-width': 2.4 })); einPfeil(s, 497, 67, 488, 62, 'M'); t(s, 400, 205, 'drehen: sieht gleich aus', { fill: C.M });
});

// ---------- ro4 (Lage wie SB in bilder.ts: Fuss 240/320, Oberseite y = 150) ----------
const schraeg = (w: number, d: number, zeilen: GtZeile[], o: { zone?: boolean; setz?: boolean; ab?: boolean } = {}): Bild => () => {
  const s = B.schraegBohrung(w, d), a = (w * Math.PI) / 180, L = 170 / Math.sin(a), P = (k: number): [number, number] => [240 + k * Math.cos(a), 320 - k * Math.sin(a)];
  if (o.zone) { band(s, ...P(-12), ...P(L + 12), 18); welle(s, ...P(0), ...P(L), 3); }
  if (o.ab) { bezugL(s, 120, 320, 500, 320, true); bezugL(s, 500, 150, 500, 320, true); t(s, 420, 350, 'A', { fill: C.R }); t(s, 516, 240, 'B', { fill: C.R }); }
  B.sbRahmen(s, zeilen);
  if (o.setz) { const g = el('g', {}), q = B.sbOrte(w); B.sbSetzen(g, w, zeilen, q.pfeil.find((x) => x.id === 'mass')!, [q.a.find((x) => x.id === 'unten')!, q.b.find((x) => x.id === 'rechts')!]); s.append(g); }
  return s;
};
/** Von oben: ohne B kann die schräge Zone in jede Richtung zeigen. */
const kompass = (mitB: boolean): Bild => bild(250, 'Schräge Zone von oben gesehen', (s) => {
  poly(s, [[150, 40], [450, 40], [450, 210], [150, 210]]); if (mitB) bezugL(s, 450, 40, 450, 210, true); if (mitB) t(s, 464, 130, 'B', { fill: C.R });
  for (const g of mitB ? [0] : [0, 60, 120, 180, 240, 300]) { const a = (g * Math.PI) / 180; band(s, 300, 125, 300 + 72 * Math.cos(a), 125 - 72 * Math.sin(a), 16, { 'fill-opacity': 0.7 }); }
  kr(s, 300, 125, 9, { fill: '#fff' }); t(s, 300, 238, mitB ? 'mit B: eine Richtung' : 'nur A: jede Richtung möglich', { 'text-anchor': 'middle' });
});
type F4 = 'ohneD' | 'symbol' | 'tausch' | 'nurA';
const F4T: Record<F4, { z: (t: string) => GtZeile; feld: number[]; text: string; weil: string }> = {
  ohneD: { z: (w) => z('neigung', w, ['A', 'B']), feld: [1], text: 'Vor dem Wert fehlt ⌀.', weil: 'Ohne ⌀ wären es zwei Ebenen. Toleriert ist aber eine Achse, und verlangt ist ein Zylinder.' },
  symbol: { z: (w) => z('rechtwinkligkeit', w, ['A', 'B'], { zone: '⌀' }), feld: [0], text: 'Das Symbol ist falsch.', weil: '⊥ heisst genau 90°. Die Bohrung steht aber schräg. Dafür gibt es den Neigungswinkel ∠.' },
  tausch: { z: (w) => z('neigung', w, ['B', 'A'], { zone: '⌀' }), feld: [2, 3], text: 'Die Bezüge sind vertauscht.', weil: 'Der Winkel zählt ab der Unterseite A. Darum steht A zuerst, B richtet nur noch den Rest aus.' },
  nurA: { z: (w) => z('neigung', w, ['A'], { zone: '⌀' }), feld: [2], text: 'Der Bezug B fehlt.', weil: 'Nur mit A stimmt zwar der Winkel. Von oben gesehen dürfte die Bohrung aber in jede Richtung zeigen.' },
};

// ---------- ro5 ----------
const bz = (b: Bild, alt: string, neu: string): Bild => tausche(b, [alt, neu]);
const Z5: Record<B.ZonenArt, { el: string; elT: string; form: string; formT: string; sym: SymId; n: string; d: boolean; zb: (p: { t: string; w: number }) => Bild; falle: string }> = {
  achseEbene: { el: 'eine Achse', elT: 'Schwarz ist eine einzelne Linie.', form: 'zwei Ebenen, parallel zu A', formT: 'Oben und unten liegt je eine orange Platte. Beide liegen gleich wie A.', sym: 'parallelitaet', n: 'Parallelität', d: false, zb: (p) => zonenBild('parEbene', { w: p.t }), falle: 'Achse heisst nicht automatisch ⌀. Hier ist die Zone flach.' },
  achseAchse: { el: 'eine Achse', elT: 'Schwarz ist eine einzelne Linie.', form: 'ein Zylinder, parallel zu A', formT: 'Die Zone ist rund wie ein Rohr. Sie läuft gleich wie die Bezugsachse.', sym: 'parallelitaet', n: 'Parallelität', d: true, zb: (p) => zonenBild('parallelAchse', { w: `⌀${p.t}` }), falle: 'Koaxialität wäre falsch: Zone und Bezugsachse liegen nicht aufeinander.' },
  achseSenkrecht: { el: 'eine Achse', elT: 'Schwarz ist eine einzelne Linie.', form: 'ein Zylinder, senkrecht zu A', formT: 'Die Zone ist rund wie ein Rohr. Sie steht unter 90° auf der Bezugsebene.', sym: 'rechtwinkligkeit', n: 'Rechtwinkligkeit', d: true, zb: (p) => zonenBild('senkAchse', { w: `⌀${p.t}` }), falle: 'Position wäre falsch: Kein Mass sagt, wo die Zone steht.' },
  flaecheSchraeg: { el: 'eine Fläche', elT: 'Schwarz ist eine ganze Fläche mit Umriss.', form: 'zwei Ebenen, geneigt zu A', formT: 'Zwei orange Platten liegen schräg. Der Winkel zu A steht im Rechteck.', sym: 'neigung', n: 'Neigungswinkel', d: false, zb: (p) => bz(zonenBild('neigung', { w: p.t }), '27°', `${p.w}°`), falle: 'Der Winkel gehört nicht in den Rahmen. Er steht in der Zeichnung im Rechteck.' },
  flaecheAchse: { el: 'eine Fläche', elT: 'Schwarz ist eine ganze Fläche mit Umriss.', form: 'zwei Ebenen, senkrecht zu A', formT: 'Zwei orange Platten stehen unter 90° zur Bezugsachse.', sym: 'rechtwinkligkeit', n: 'Rechtwinkligkeit', d: false, zb: (p) => zonenBild('gesamtAxial', { w: p.t }), falle: 'Der Bezug ist eine Achse, toleriert ist aber die Fläche. Darum kein ⌀.' },
};

export const RICHTUNG: SchrittMap = {
  ro1: (p: { t1: number; t2: number; LM: number; dh: number }) => {
    const z1 = z('parallelitaet', fmt(p.t1 / 1000, 3), ['A'], { zone: '⌀' }), z2 = z('parallelitaet', fmt(p.t2 / 1000, 3), ['B']), f = aufLaenge(p.dh, 80, p.LM), F = fmt(f / 1000, 4), T2 = fmt(p.t2 / 1000, 3), gut = f <= p.t2;
    return E([
      [gegGes(`${v(`⌀${fmt(p.t1 / 1000, 3)}`)} parallel zu A, ${v(T2)} parallel zu B, ${l(`Δh = ${um(p.dh)} mm`)} auf ${l(`L<sub>M</sub> = ${p.LM} mm`)}, Bohrung ${l('L = 80 mm')}`, 'zwei Rahmen, Abweichung f zu B, Urteil'), bock({})],
      [`Anforderung 1: Baue einen ${v('Zylinder')} um die obere Achse. Er liegt parallel zur ${r('Achse A')} unten.`, bock({ zyl: true })],
      [`a) Achse zu Achse, runde Zone. Darum mit ⌀: <b>Parallelität | ⌀${fmt(p.t1 / 1000, 3)} | A</b>.`, rf(bock({ zyl: true }, [z1]), 0, 1, 2)],
      [`b) Anforderung 2: ${v('zwei Ebenen')} parallel zur ${r('Unterseite B')}. Flache Zone, also kein ⌀: <b>Parallelität | ${T2} | B</b>.`, rf(bock({ eb: true }, [z2]), 0, 1, 2)],
      [`Der Dorn ist länger als die Bohrung. Auf ${p.LM} mm steigt er um ${um(p.dh)} mm. Auf 80 mm steigt er im gleichen Verhältnis weniger.`, dreieck({ L: `L_M = ${p.LM} mm`, a: '', f: um(p.dh) })],
      [`c) Einsetzen: ${eq(`f = ${um(p.dh)} mm · 80 : ${p.LM} = ${l(`${F} mm`)}`)}`, mitZeilen(dreieck({ L: 'L = 80 mm', a: '', f: F }), [`f = ${um(p.dh)} · 80 : ${p.LM} = ${F} mm`], { resultat: true })],
      [`d) ${F} mm ${gut ? '≤' : '>'} ${T2} mm. ${gut ? 'Die Achse bleibt zwischen den zwei Ebenen' : 'Die Achse stösst aus den zwei Ebenen'}: ${ja(gut)}.`, tausche(zonenBild('parEbene', { w: T2, raus: !gut }), ['Bezug A (Ebene)', 'Bezug B (Unterseite)'])],
      [`Kontrolle rückwärts: ${F} mm · ${p.LM} : 80 = ${um(p.dh)} mm. Das ist wieder der Wert am Dorn. f muss kleiner sein, denn die Bohrung ist kürzer als die Messlänge.`, bock({ eb: true, ist: Math.min(34, (14 * f) / p.t2) })],
      ['e) Die Ebenen begrenzen nur die Höhe. Frei bleibt <b>das Schwenken nach vorne oder hinten</b>. Steigen oder Durchbiegen ändert die Höhe und ist begrenzt.', schwenk()],
    ]);
  },

  ro2: (p: { b: number; w: number; t: number }) => {
    const f = neigungsAbweichung(p.b, p.w / 100), F = fmt(f, 4), W = `${fmt(p.w / 100, 2)}°`, T = h2(p.t), gut = f <= p.t / 100, zz = (...k: string[]) => z('rechtwinkligkeit', T, k);
    return E([
      [gegGes(`Breite ${l(`b = ${p.b} mm`)}, verdreht um α = ${W}, Zone ${v(`${T} mm`)}`, 'Rahmen, Abweichung f, Urteil mit A und B, Urteil nur mit A'), drauf(p.b, {})],
      [`Die Zone sind ${v('zwei Ebenen')}. Sie stehen senkrecht auf A. Erst ${r('B')} sagt, wohin sie von oben gesehen zeigen.`, drauf(p.b, { fest: p.t / 100 / f })],
      [`a) Fläche, also kein ⌀. A trägt das Teil und kommt zuerst: <b>Rechtwinkligkeit | ${T} | A | B</b>.`, rahmenListe([[zz('A', 'B')], 'A primär, B sekundär', true])],
      ['Von oben siehst du ein schmales rechtwinkliges Dreieck. b liegt am Winkel α an, f liegt gegenüber. Darum Tangens.', dreieck({ L: `b = ${p.b} mm`, a: W, f: 'f = ?' })],
      [`b) Einsetzen: ${eq(`f = ${p.b} mm · tan ${W} = ${l(`${F} mm`)}`)}`, mitZeilen(dreieck({ L: `b = ${p.b} mm`, a: W, f: F }), [`f = ${p.b} · tan ${W} = ${F} mm`], { resultat: true })],
      [`c) Mit A und B steht die Zone still. ${F} mm ${gut ? '≤' : '>'} ${T} mm. ${gut ? 'Die Fläche hat Platz' : 'Die Fläche ragt heraus'}: ${ja(gut)}.`, drauf(p.b, { fest: p.t / 100 / f, w: F, gut })],
      ['d) Nur mit A darf sich die Zone um die Senkrechte drehen. Sie dreht mit der Fläche mit. Die Fläche ist eben und senkrecht auf A: <b>gut</b>.', drauf(p.b, { dreh: true, w: F, gut: true })],
      [`Kontrolle mit der Faustregel 1° auf 100 mm ≈ 1,75 mm: 1,75 · ${fmt(p.b / 100)} · ${fmt(p.w / 100, 2)} ≈ ${fmt((1.75 * p.b * p.w) / 10000, 3)} mm. Das passt zu ${F} mm.`, dreieck({ L: '100 mm', a: '1°', f: '1,75' })],
      ['e) <b>Nein, der Zylinder steht schon mit A fest.</b> Senkrecht auf A gibt es nur eine Richtung. Dreht man ihn um sich selbst, sieht er gleich aus.', zylDreh()],
    ]);
  },

  ro3: (p: { w: number; L: number; m: number; t: number }) => {
    const T = h2(p.t), b: Bild = () => B.keilstueck({ w: p.w, L: p.L, t: T }), zo: Bild = () => B.keilstueck({ w: p.w, L: p.L, t: T, zone: T }), g = fmt(p.m / 60, 4), f = neigungsAbweichung(p.L, p.m / 60), F = fmt(f, 3), gut = f <= p.t / 100, zg = zulWinkelfehler(p.t / 100, p.L), G = fmt(zg, 4), M = fmt(zg * 60, 2);
    return E([
      [gegGes(`${v(`t = ${T} mm`)} zu A, Sollwinkel ${p.w}°, gemessen ${p.w}° ${p.m}′, ${l(`L = ${p.L} mm`)}`, 'Winkelfehler Δα, Abweichung f, Urteil, grösster Winkelfehler'), b],
      [`Die Zone sind ${v('zwei Ebenen')} unter genau ${p.w}° zu ${r('A')}. Der Winkel im Rechteck ist perfekt. Nur die Fläche darf abweichen, und zwar in mm.`, dazu(zo, (s) => bezugL(s, 110, 280, 530, 280, true))],
      [`a) Der Fehler ist nur der Rest: ${p.m}′. Ein Grad hat 60 Minuten: ${eq(`Δα = ${p.m} : 60 = ${l(`${g}°`)}`)}`, mitZeilen(b, [`Δα = ${p.m}′ : 60 = ${g}°`], { resultat: true })],
      ['Auf der Länge L wird aus dem Winkelfehler eine Abweichung in mm. L liegt am Winkel an, f liegt gegenüber.', dreieck({ L: `L = ${p.L} mm`, a: `${g}°`, f: 'f = ?' })],
      [`b) Einsetzen: ${eq(`f = ${p.L} mm · tan (${p.m}° : 60) = ${l(`${F} mm`)}`)}`, mitZeilen(dreieck({ L: `L = ${p.L} mm`, a: `${g}°`, f: F }), [`f = ${p.L} · tan (${p.m}° : 60) = ${F} mm`], { resultat: true })],
      [`c) ${F} mm ${gut ? '≤' : '>'} ${T} mm. ${gut ? 'Die Fläche hat zwischen den Ebenen Platz' : 'Die Fläche ragt aus der Zone'}: ${ja(gut)}.`, dreieck({ L: `L = ${p.L} mm`, a: '', f: F, zone: `${T} mm`, passt: gut })],
      [`d) Umgekehrt, f darf höchstens t sein: ${eq(`tan Δα = ${T} : ${p.L}`)} Mit arctan: ${eq(`Δα = ${G}°`)} Mal 60, mit allen Stellen im Rechner: ${eq(l(`${M}′`))}`, mitZeilen(dreieck({ L: `L = ${p.L} mm`, a: 'Δα', f: T }), [`Δα = arctan(${T} : ${p.L}) = ${G}°`, `arctan(${T} : ${p.L}) · 60 = ${M}′`], { resultat: true })],
      [`Kontrolle: Gemessen sind ${p.m}′, erlaubt ${M}′. ${p.m <= zg * 60 ? 'Das ist weniger' : 'Das ist mehr'}. Gleiches Urteil wie in c).`, zo],
      ['e) Doppelte Länge macht aus demselben Winkel doppelt so viele mm. Die Zone bleibt aber gleich breit. Der Winkelfehler darf nur <b>etwa halb so gross</b> sein.', bild(240, 'Gleiche Abweichung auf doppelter Länge', (s) => {
        poly(s, [[60, 90], [300, 90], [300, 40]], { fill: 'none', 'stroke-width': 1.4 }); lin(s, 60, 90, 300, 40, { 'stroke-width': 3.2 }); dp(s, 316, 90, 316, 40); t(s, 328, 72, 't', { fill: C.V }); t(s, 180, 116, 'L', { fill: C.L, 'text-anchor': 'middle' });
        poly(s, [[60, 190], [540, 190], [540, 140]], { fill: 'none', 'stroke-width': 1.4 }); lin(s, 60, 190, 540, 140, { 'stroke-width': 3.2 }); dp(s, 556, 190, 556, 140); t(s, 568, 172, 't', { fill: C.V }); t(s, 300, 216, '2 · L, halber Winkel', { fill: C.L, 'text-anchor': 'middle' });
      })],
    ]);
  },

  ro4: (p: { f: F4; w: number; d: number; t: string }) => {
    const q = F4T[p.f], falsch = [q.z(p.t)], soll = [z('neigung', p.t, ['A', 'B'], { zone: '⌀' })];
    return E([
      ['Prüfe den Rahmen Feld für Feld mit dem Text: Welche Zone? Welcher Winkel? Welcher Bezug zuerst, welcher danach?', schraeg(p.w, p.d, falsch)],
      [`Baue die verlangte Zone auf: ein ${v(`Zylinder ⌀${p.t}`)} unter ${p.w}° zur ${r('Unterseite A')}. Die ${r('rechte Seite B')} gibt die Richtung von oben vor.`, schraeg(p.w, p.d, falsch, { zone: true, ab: true })],
      [`a) ${q.feld.length > 1 ? 'Diese Felder passen' : 'Dieses Feld passt'} nicht dazu. <b>${q.text}</b>`, rf(schraeg(p.w, p.d, falsch), ...q.feld)],
      [`${q.weil} Richtig: <b>Neigungswinkel | ⌀${p.t} | A | B</b>.`, p.f === 'nurA' ? kompass(false) : rf(schraeg(p.w, p.d, soll, p.f === 'tausch' ? { ab: true } : { zone: true }), ...q.feld)],
      ['b) Der Pfeil gehört in die <b>Verlängerung der Masslinie ⌀</b>. So ist die Achse gemeint. Auf der Bohrungswand meinte er die Wand.', schraeg(p.w, p.d, soll, { setz: true })],
      ['Das Dreieck A sitzt auf der <b>Unterseite</b>, das Dreieck B auf der <b>rechten Seitenfläche</b>. Beide stehen direkt auf der Fläche.', strich(schraeg(p.w, p.d, soll, { setz: true }), [120, 320, 500, 320], [500, 150, 500, 320])],
      [`c) ${p.w}° sagt nur, wie die Zone steht. <b>Der Winkel ist theoretisch genau, ohne Toleranz.</b> Wie schief die Achse sein darf, sagt ⌀${p.t}. In runden Klammern wäre es ein Hilfsmass.`, schraeg(p.w, p.d, soll, { zone: true })],
      ['Kontrolle: Nimm B in Gedanken weg. Die Zone könnte rundum in jede Richtung zeigen. Mit B bleibt genau eine. Beide Bezüge sind nötig.', kompass(true)],
    ]);
  },

  ro5: (p: { art: B.ZonenArt; t: string; w: number }) => {
    const b: Bild = () => B.zone3d(p), q = Z5[p.art], W = `${q.d ? '⌀' : ''}${p.t}`;
    const richtig = z(q.sym, p.t, ['A'], q.d ? { zone: '⌀' } : {}), falsch = p.art === 'achseAchse' ? z('koaxialitaet', p.t, ['A'], { zone: '⌀' }) : p.art === 'achseSenkrecht' ? z('position', p.t, ['A'], { zone: '⌀' }) : z(q.sym, p.t, ['A'], { zone: '⌀' });
    return E([
      ['Lies das Bild in dieser Reihenfolge: zuerst Schwarz (was?), dann Orange (welche Form?), dann Violett (wozu?).', b],
      [`a) ${q.elT} Toleriert ist also <b>${q.el}</b>.`, b],
      [`b) ${q.formT} Also <b>${q.form}</b>.`, q.zb(p)],
      [`c) Diese Lage zum Bezug heisst <b>${q.n}</b>. ${q.d ? 'Die Zone ist rund, darum ⌀ vor dem Wert.' : 'Die Zone ist flach, darum kein ⌀.'} Rahmen: <b>${q.n} | ${W} | A</b>.`, rahmenListe([[richtig], q.d ? 'runde Zone: mit ⌀' : 'flache Zone: ohne ⌀', true])],
      [p.art === 'flaecheSchraeg' ? `${q.falle} Und ⌀ gäbe einen Zylinder, das passt nicht zu einer Fläche.` : q.falle, rahmenListe([[richtig], 'passt zum Bild', true], [[falsch], p.art === 'achseAchse' ? 'gleiche Achse nötig' : p.art === 'achseSenkrecht' ? 'Ort nötig' : 'wäre ein Zylinder', false])],
    ]);
  },
};
