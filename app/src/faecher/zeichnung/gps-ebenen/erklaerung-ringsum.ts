// Bild-Erklärung Karte «Ringsum»: eb1–eb3.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { nr, ring, strich } from '../bemassung/erklaerung-bilder';
import { gruen, punkt, wo } from '../bezuege/erklaerung-bilder';
import { RINGSUM, zonenRadien } from './aufgaben';
import * as B from './bilder';
import { antwort, h, kasten, kontur, rundung } from './erklaerung-bilder';
import { indikatorBreite } from '../../../core/draw/gps';
import { z } from '../../../core/gps';

type Bz = 'A' | 'B' | 'C';
const SEITE: Record<Bz, [B.Seite, B.Seite]> = { A: ['vorn', 'hinten'], B: ['unten', 'oben'], C: ['rechts', 'links'] };
const WAS: Record<B.ZonMod, string> = {
  SZ: 'SZ heisst separate Zonen, also getrennt. Jedes der fünf Stücke darf für sich ein wenig verrutschen.',
  CZ: 'CZ heisst kombinierte Zone. Die fünf Zonen hängen fest zusammen wie ein geschlossener Rahmen.',
  UF: 'UF heisst vereinigtes Element. Die fünf Flächen gelten zusammen wie eine einzige, mit einer Zone.',
};

export const RING: SchrittMap = {
  eb1: (p) => {
    const g = { art: p.art as B.ProfilArt, loch: p.loch as boolean, wert: h(p.t), mod: 'CZ' as const }, n = B.flaechen(g.art), l = g.loch ? 1 : 0, ges = n + 2 + l;
    const b = (rund: B.Rund, loesung = false): Bild => () => B.profilteil({ ...g, rund, loesung });
    const pr = B.PROFILE[g.art], q = pr.pts, o = q[pr.oben], li = q[(pr.oben + 1) % q.length], X = (x: number) => 60 + 1.2 * x, yo = 154, px = X(li[0]) + (X(o[0]) - X(li[0])) * 0.28;
    const ix = px + 50 + indikatorBreite([z('flaechenprofil', `${h(p.t)} CZ`)]);
    return E([
      [gegGes('ein Pfeil auf die Oberseite, am Knick ein Kreis', 'Zahl der Flächen, für die das Flächenprofil gilt'), ring(b('ringsum'), px, 60, 14)],
      ['Denk dir den Kreis zuerst weg. Dann gilt die Angabe nur für die eine Fläche am Pfeil. Das wäre <b>1</b> Fläche.', strich(b('ohne'), [X(li[0]), yo, X(o[0]), yo])],
      [`a) Mit dem Kreis läuft die Angabe <b>ringsum</b>. Fahr mit dem Finger einmal um die Vorderansicht. Jede Kante ist eine Fläche von der Seite. Es sind <b>${n}</b> Flächen.`, mitZeilen(b('ringsum', true), [`ringsum: ${n} Flächen`], { resultat: true })],
      [`b) Die Fläche, auf die du schaust, ist keine Kante. Die Rückseite auch nicht.${l ? ' Die Bohrung liegt im Teil drin, nicht am Rand.' : ''} Nicht dabei: <b>${antwort('eb1', p, 1)}</b>.`, dazu(b('ringsum'), (s) => {
        s.append(el('polygon', { points: q.map(([x, y]) => `${X(x)},${310 - 1.2 * y}`).join(' '), fill: C.GRAU, 'fill-opacity': 0.3 }));
        for (const x of [440, 505]) s.append(el('line', { x1: x, y1: yo, x2: x, y2: 310, stroke: C.GRAU, 'stroke-width': 8, 'stroke-opacity': 0.6 }));
      })],
      ['c) Schneide das Teil in Scheiben, jede parallel zu A. Jede Scheibe hat denselben Umriss. Das sagt das Kästchen mit dem Kreis: <b>Die Kontur liegt in Ebenen parallel zu A.</b>', dazu(kasten(b('ringsum'), [ix - 3, 40, 78, 40]), (s) => { gruen(s, 505, yo, 505, 310, 5); for (const x of [456, 472, 488]) s.append(el('line', { x1: x, y1: yo - 12, x2: x, y2: 322, stroke: C.R, 'stroke-width': 2.6, 'stroke-dasharray': '9 5' })); })],
      [`d) Der Doppelkreis heisst rundherum, also das ganze Teil. Nimm die ${n} vom Umriss und zähl Vorderseite und Rückseite dazu${l ? ', dann die Bohrung' : ''}: <b>${ges}</b>.`, mitZeilen(ring(b('rundherum', true), px, 60, 15), [`${n} + 2${l ? ' + 1' : ''} = ${ges} Flächen`], { resultat: true })],
      [`Kontrolle rückwärts: Das Teil hat ${ges} Flächen. ${2 + l} davon gehören nicht zum Umriss. ${ges} − ${2 + l} = ${n}. Das passt zu a).`, mitZeilen(b('ringsum', true), [`${ges} − ${2 + l} = ${n}`])],
    ]);
  },
  eb2: (p) => {
    const b = p.b as Bz, c = p.c as Bz, nrn = p.nr as Record<B.Seite, number>, q = (gefragt: B.Seite[], ind: Bz | undefined = b): Bild => () => B.quader3d({ nr: nrn, b: ind, wert: h(p.t), gefragt });
    const li = (x: Bz) => RINGSUM[x].map((f) => nrn[f]).sort((u, v) => u - v).join(', '), anders: Bz = b === 'A' ? 'C' : 'A', fehlt = SEITE[c];
    const ohne = (g: B.Seite[]): Bild => () => B.quader3d({ nr: nrn, wert: h(p.t), gefragt: g });
    return E([
      ['Lies die zwei Kreise zusammen. Der am Knick sagt: ringsum. Der am Kästchen sagt, <b>in welcher Richtung</b> ringsum. Such den Bezug im letzten Kästchen.', ring(q([]), 255, 45, 14)],
      [`Dort steht parallel zu ${b}. Schneide den Quader in Gedanken wie ein Brot. Das Messer liegt parallel zur Fläche ${b}. Die violette Linie zeigt den Schnitt.`, kontur(q([]), b)],
      [`Die Fläche ${b} selber und die gegenüber trifft das Messer nie. Die Seiten ${SEITE[b][0]} und ${SEITE[b][1]} fallen weg, also Nr. ${nrn[SEITE[b][0]]} und Nr. ${nrn[SEITE[b][1]]}.`, nr(q(SEITE[b]), nrn[SEITE[b][0]], nrn[SEITE[b][1]])],
      [`a) Es bleiben die vier geschnittenen Flächen: ${RINGSUM[b].join(', ')}. Das sind die Nummern <b>${li(b)}</b>.`, kontur(q(RINGSUM[b]), b)],
      [`b) Ohne das Kästchen gäbe es zwei Wege über die Oberseite, einen violetten und einen grünen. <b>${antwort('eb2', p, 1)}</b> Der Pfeil allein sagt nicht, welche gilt.`, kontur(kontur(ohne([]), b), anders, C.M)],
      [`c) Jetzt rückwärts. Bei ${li(c)} fehlen Nr. ${nrn[fehlt[0]]} (${fehlt[0]}) und Nr. ${nrn[fehlt[1]]} (${fehlt[1]}). Diese zwei trifft das Messer nicht. Es liegt also <b>parallel zu ${c}</b>.`, kontur(ohne(RINGSUM[c]), c)],
      [`Kontrolle: Der Bezug im Kästchen darf nie in der Liste stehen. ${c} ist die Fläche ${fehlt[0]}, Nr. ${nrn[fehlt[0]]}. In ${li(c)} kommt sie nicht vor.`, nr(ohne(SEITE[c]), nrn[fehlt[0]])],
    ]);
  },
  eb3: (p) => {
    const mod = p.mod as B.ZonMod, [lo, hi] = zonenRadien(p.R, p.t), t2 = h(p.t / 2), a = fmt(hi, 2), i = fmt(lo, 2), o = { R: p.R as number, wert: h(p.t) }, r = 2 * p.R;
    const b: Bild = () => B.abdeckplatte({ ...o, mod }), zone = (m: B.ZonMod): Bild => () => B.abdeckplatte({ ...o, mod: m, zone: true });
    const q = Math.SQRT1_2, ort: [number, number][] = [[200, 130], [370 - r + r * q, 130 + r - r * q], [370, 240], [250, 290], [110, 210]];
    const modX = (s: SVGSVGElement) => s.append(el('rect', { x: mod === 'UF' ? 396 : 428, y: mod === 'UF' ? 24 : 46, width: mod === 'UF' ? 34 : 68, height: mod === 'UF' ? 24 : 38, rx: 5, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
    return E([
      [gegGes(`Radius R = ${p.R} mm, Toleranzwert t = ${h(p.t)} mm, ${mod}`, 'Zahl der Flächen, Grenzradien R_max und R_min, Bedeutung von ' + mod), b],
      ['a) Zähl die Stücke am Rand. Vier sind gerade. Die Rundung oben rechts ist ein eigenes Stück, nämlich ein Teil eines Zylinders. Zusammen <b>5</b> Flächen.', dazu(b, (s) => ort.forEach(([x, y], k) => { punkt(s, x, y, C.V, 14); wo(s, x, y + 6, String(k + 1), '#fff', 'middle'); }))],
      [`${h(p.t)} mm ist die <b>ganze</b> Breite der Zone. Sie liegt gleich weit aussen und innen. Auf jeder Seite ist es also die Hälfte: ${eq(`${h(p.t)} : 2 = ${t2} mm`)}`, rundung(p.R, a, i, t2, 'halb')],
      [`b) Nach aussen wird der Radius grösser. Zähl die Hälfte dazu: ${eq(`R_max = ${p.R} + ${t2} = <b>${a} mm</b>`)}`, mitZeilen(rundung(p.R, a, i, t2, 'aussen'), [`R_max = ${p.R} + ${t2} = ${a} mm`], { resultat: true })],
      [`c) Nach innen wird er kleiner. Zieh die Hälfte ab: ${eq(`R_min = ${p.R} − ${t2} = <b>${i} mm</b>`)}`, mitZeilen(rundung(p.R, a, i, t2, 'innen'), [`R_min = ${p.R} − ${t2} = ${i} mm`], { resultat: true })],
      [`Kontrolle: Zwischen den zwei Grenzen muss wieder die ganze Breite liegen. ${a} − ${i} = ${h(p.t)} mm. Das ist der Wert im Rahmen.`, mitZeilen(rundung(p.R, a, i, t2, 'halb'), [`${a} − ${i} = ${h(p.t)} mm`])],
      [`d) Such das Zeichen ${mod === 'UF' ? 'über dem Rahmen' : 'hinter dem Wert'}. ${WAS[mod]} <b>${antwort('eb3', p, 3)}</b>`, mod === 'SZ' ? zone('SZ') : dazu(b, modX)],
      ['e) Der Deckel muss als Ganzes in die Vertiefung passen. Bei SZ könnten die Stücke gegeneinander verrutschen, dann klemmt er. Es braucht eine durchgehende Zone: <b>CZ oder UF</b>.', zone(mod === 'UF' ? 'UF' : 'CZ')],
    ]);
  },
};

