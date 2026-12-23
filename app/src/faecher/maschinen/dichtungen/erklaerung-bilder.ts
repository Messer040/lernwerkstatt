// Bilder nur für die Bild-Erklärung: Stellen auf den Dichtungsbildern aus bilder.ts, die gelb markiert werden.
// Gelb = hierhin schauen, magenta = Druck oder Kraft, orange = Bewegung, Strömung.
import { C, blatt, el, line, mittellinie, ref } from '../../../core/draw/svg';
import type { ChoiceAsk } from '../../../core/types';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import { marke, pfeil, rahmen, ring, wort, type Ort } from '../kupplungen/erklaerung-bilder';
import { AUFGABEN, type Dyn } from './aufgaben';
import { KLAUSUR } from './klausur';
import * as B from './bilder';
import type { Elf, Los, Statisch } from './bilder';

const ALLE = [...AUFGABEN, ...KLAUSUR];
/** Auswahlfrage i der Aufgabe. */
export const frage = (id: string, p: unknown, i: number) => ALLE.find((t) => t.id === id)!.asks(p)[i] as ChoiceAsk;
/** Richtige Antwort im Wortlaut, fett. */
export const R = (id: string, p: unknown, i = 0) => { const a = frage(id, p, i); return `<b>${a.opts[a.a]}</b>`; };

// ---------- Lagerstelle ----------
export const LS: Record<'rwdr' | 'oring' | 'vring' | 'lager' | 'stirn', Ort> = { rwdr: [340, 184, 46, 50], oring: [342, 100, 30, 22], vring: [175, 198, 62, 40], lager: [450, 169, 50, 66], stirn: [220, 180, 16, 26] };
export const stelle = (o: Parameters<typeof B.lagerstelle>[0], ...orte: Ort[]): Bild => ring(() => B.lagerstelle(o), ...orte);
/** Öl bleibt rechts, Schmutz bleibt links. */
export const beidseits: Bild = pfeil(stelle({ text: true }, LS.rwdr), 'V', [400, 190, 378, 190], [250, 262, 300, 238]);

// ---------- Übersicht ----------
export const GRUPPE = Object.keys(B.GRUPPEN);
/** Gruppe in der Übersicht umrahmen. offen = Aufgabenbild mit Fragezeichen. */
export const gruppe = (g: string[], offen?: string): Bild => g.reduce<Bild>((b, x) => {
  const i = GRUPPE.indexOf(x);
  return rahmen(b, 9, 35 + i * 78 + (i === 3 ? 38 : 0), 600, 70);
}, () => B.uebersicht(offen));

// ---------- ruhend ----------
const OS: Record<Statisch, Ort[]> = { flach: [[280, 165, 162, 22]], profil: [[338, 182, 38, 32]], mittel: [[280, 165, 162, 18]], balg: [[322, 78, 142, 44], [322, 252, 142, 44]], schneid: [[350, 196, 68, 34]] };
export const stat = (a: Statisch): Bild => ring(() => B.statisch(a), ...OS[a]);

// ---------- bewegt ----------
const DB: Record<Dyn, Bild> = { stopf: () => B.stopfbuchse(), manschette: () => B.manschette(), ptfe: () => B.kolben('ptfe'), oring: () => B.kolben('oring') };
const OD: Record<Dyn, Ort[]> = { stopf: [[350, 185, 74, 46]], manschette: [[288, 90, 60, 36]], ptfe: [[330, 84, 42, 22], [330, 124, 40, 32]], oring: [[330, 99, 42, 40]] };
export const dyn = (a: Dyn): Bild => ring(DB[a], ...OD[a]);
/** Was die Dichtung anpresst. */
export const presst: Record<Dyn, Bild> = {
  stopf: pfeil(DB.stopf, 'F', [300, 185, 386, 185]),
  manschette: pfeil(ring(DB.manschette, [288, 110, 20, 20]), 'F', [268, 126, 268, 78]),
  ptfe: pfeil(ring(DB.ptfe, [330, 124, 40, 32]), 'F', [330, 128, 330, 74]),
  oring: pfeil(DB.oring, 'F', [312, 126, 312, 74], [348, 126, 348, 74]),
};

export const NUTRING: Ort = [275, 176, 52, 54], ABSTREIFER: Ort = [467, 182, 62, 50];
export const nut = (nr: boolean, ...o: Ort[]): Bild => ring(() => B.nutring(true, nr), ...o);
/** Öl drückt in die Nut und spreizt die Lippen. */
export const spreizt: Bild = pfeil(() => B.nutring(true, true), 'F', [130, 176, 226, 176], [254, 174, 254, 143], [254, 180, 254, 211]);

const GL: Ort[] = [[139, 194, 32, 38], [208, 206, 56, 20], [312, 188, 48, 36], [390, 191, 46, 34], [290, 207, 22, 20]];
export const gleit = (nr: boolean, ...t: number[]): Bild => ring(() => B.gleitring(nr), ...t.map((i) => GL[i - 1]));
export const gleitflaeche: Bild = pfeil(ring(() => B.gleitring(true), [352, 195, 14, 30]), 'F', [276, 176, 330, 190]);

// ---------- Radial-Wellendichtring ----------
export const RT: Ort[] = [[300, 93, 60, 16], [328, 177, 20, 20], [330, 199, 34, 28], [330, 221, 15, 11], [262, 212, 24, 18]];
export const rw = (o: Parameters<typeof B.rwdr>[0], ...t: number[]): Bild => ring(() => B.rwdr(o), ...t.map((i) => RT[i - 1]));
/** Öl drückt die Lippe auf die Welle. */
export const anpressen = (as = false): Bild => pfeil(() => B.rwdr({ as }), 'F', [420, 130, 352, 172], [330, 150, 330, 206]);
/** Verkehrt eingebaut: Öl kommt unter die Lippe und hebt sie ab. */
export const abheben = (as = false): Bild => pfeil(() => B.rwdr({ as, links: true }), 'F', [420, 206, 322, 206], [300, 218, 290, 184]);
/** Teile bei falsch herum eingebautem Ring (gespiegelt). */
export const rwLinks = (as: boolean, ...t: number[]): Bild => ring(() => B.rwdr({ as, links: true }), ...t.map((i): Ort => { const [x, y, a, b] = RT[i - 1]; return [610 - x, y, a, b]; }));
export const KANTE: Bild = ring(() => B.montage(), [350, 198, 24, 22], [280, 212, 56, 24]);
export const HUELSE: Bild = ring(() => B.montage(true), [290, 192, 96, 22]);

// ---------- ohne Berührung ----------
const OL: Record<Los, Ort[]> = { spalt: [[244, 213, 84, 15]], rille: [[246, 206, 84, 24]], lamellen: [[258, 158, 94, 74]], labyrinth: [[262, 148, 102, 86]] };
export const los = (a: Los): Bild => ring(() => B.los(a), ...OL[a]);
/** Einseitiger Druck schiebt das Fett hinaus. */
export const fettWeg = (a: Los): Bild => mitZeilen(pfeil(() => B.los(a), 'F', [332, 178, 332, 208], a === 'labyrinth' ? [172, 106, 96, 106] : a === 'lamellen' ? [170, 158, 96, 158] : [166, 213, 92, 213]), ['Druck schiebt das Fett hinaus']);

export const ENG: Ort[] = [[232, 99, 26, 18], [388, 99, 26, 18]], KAMMER: Ort[] = [[153, 158, 64, 56], [310, 158, 64, 56], [467, 158, 64, 56]];
export const ST: Ort[][] = [[[250, 262, 90, 34]], [[320, 62, 120, 24]], ENG, [KAMMER[1]], [[467, 168, 40, 30]]];
export const strom = (o: Parameters<typeof B.stroemung>[0], ...orte: Ort[]): Bild => ring(() => B.stroemung(o), ...orte);

// ---------- weitere ----------
const OE: Record<Elf, Ort[]> = { filz: [[395, 175, 58, 56]], membrane: [[180, 168, 60, 34], [460, 168, 60, 34]], flach: OS.flach, klemm: [[346, 194, 68, 32]], x: [[330, 99, 42, 40]], balg: OS.balg, nutring: [NUTRING] };
export const elf = (a: Elf): Bild => ring(() => B.elf(a), ...OE[a]);

/** Gewinderille, Welle dreht andersherum. */
export const rueckwaerts: Bild = dazu(pfeil(() => B.gewinderille(), 'V', [380, 156, 222, 156]), (s) => {
  s.querySelector('path[d^="M500,"]')!.setAttribute('d', 'M456,196 C452,240 478,270 502,250');
});
/** O-Ring vor dem Einbau im halben Schnitt. kolben: Fase an der Bohrung, welle: Fase am Wellenende (je 20°). */
export const einbau = (art: 'kolben' | 'welle'): Bild => wort(() => {
  const s = blatt(300, 'O-Ring vor dem Einbau'), id = s.getAttribute('data-mid'), st = { 'stroke-width': 1.6 };
  const muster = (n: string, f: string, w: number, d: string) => el('pattern', { id: `${id}e${n}`, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: `rotate(${w})` },
    el('rect', { width: 10, height: 10, fill: f }), el('path', { d, stroke: '#3d4b5c', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(muster('A', '#bcd3ee', 45, 'M5,0V10'), muster('B', '#d3e6cd', -45, 'M5,0V10'), muster('K', '#aab4bf', 45, 'M5,0V10M0,5H10'));
  const fl = (points: string, fill: string) => s.append(el('polygon', { points, fill, stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' })), m = (n: string) => `url(#${id}e${n})`;
  const k = art === 'kolben', x = k ? 190 : 450, y = k ? 116 : 84;
  if (k) {
    fl('300,30 590,30 590,130 400,130 300,94', m('A'));
    line(s, 300, 94, 300, 270, st); line(s, 400, 130, 400, 270, st); line(s, 590, 130, 590, 270, st);
    fl('70,136 180,136 180,196 262,196 262,136 350,136 350,270 70,270', m('B'));
  } else {
    fl('370,30 590,30 590,144 522,144 522,84 440,84 440,144 370,144', m('A'));
    for (const q of [370, 440, 522, 590]) line(s, q, 144, q, 270, st);
    fl('60,150 250,150 330,179 330,270 60,270', '#e6ebf1');
    line(s, 250, 150, 250, 270, { 'stroke-width': 1.8 });
  }
  s.append(el('rect', { x, y, width: 62, height: 80, rx: 28, fill: m('K'), stroke: C.INK, 'stroke-width': 1.8 }));
  mittellinie(s, 46, 270, 610, 270);
  s.append(el('line', { x1: 100, y1: 232, x2: 190, y2: 232, stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') }));
  return ring(() => s, k ? [350, 112, 66, 34] : [290, 165, 56, 30])();
}, art === 'kolben' ? 445 : 250, art === 'kolben' ? 86 : 122, 'Fase 20°');

export { marke, mitZeilen, pfeil, rahmen, ring, wort, type Ort };
