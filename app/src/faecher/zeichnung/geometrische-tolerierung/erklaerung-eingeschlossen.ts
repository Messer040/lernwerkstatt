// Bild-Erklärung Geometrische Tolerierung, Karte «Eingeschlossene Merkmale» (ei1–ei8).
// Kern: Wer in der äusseren Zone liegt, erfüllt automatisch alles, was in dieser Zone Platz haben muss.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { z, type GtZeile } from '../../../core/gps';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilderEingeschlossen';
import { band, bezugL, bild, dp, haken, lin, liste, nr, poly, rahmenListe, rf, t, zonenBild, type ZArt } from './erklaerung-bilder';

const tt = (h: number) => fmt(h / 100);
const fE = 'f<sub>E</sub>', fP = 'f<sub>P</sub>';

/** Obere Zeile (orange) und untere Zeile (grün) als zwei Zonen ineinander, massstäblich zueinander. */
const zweiZonen = (o: { a: number; b: number; ta: string; tb: string; senkrecht?: boolean; ist?: boolean; bezug?: string }): Bild => bild(290, 'Zwei Zonen ineinander', (s) => {
  const k = 92 / Math.max(o.a, o.b), ha = o.a * k, hb = o.b * k, L = o.senkrecht ? 170 : 360, m = Math.max(0, (ha - hb) / 2 - 2);
  const P = (u: number, q: number): [number, number] => (o.senkrecht ? [320 + q, 190 - u] : [110 + u, 100 - q]);
  const vier = (h: number, d: number) => [P(0, -h / 2 - d), P(L, -h / 2 + d), P(L, h / 2 + d), P(0, h / 2 - d)];
  const A = { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.8 }, G = { fill: o.b < o.a ? '#dff0e3' : 'none', stroke: C.M, 'stroke-width': 2, 'stroke-dasharray': '8 5' };
  // Formzone darf schräg liegen; Richtungszone (senkrecht, zu A) steht gleich wie die obere und wandert nur
  const sh = o.senkrecht ? m / 2 : 0, kipp = o.senkrecht ? 0 : m;
  poly(s, vier(ha, 0), A); poly(s, vier(hb, kipp).map(([x, y]) => [x + sh, y]), G);
  if (o.ist !== false) { const h = Math.min(ha, hb) * 0.36, q: string[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40; q.push(P(u * L, h * Math.sin(u * 12) + sh - kipp + 2 * kipp * u).map((x) => x.toFixed(1)).join(',')); } s.append(el('path', { d: `M${q.join('L')}`, fill: 'none', stroke: C.INK, 'stroke-width': 3 })); }
  if (o.bezug !== '') { bezugL(s, 100, 196, 540, 196, true); t(s, 460, 222, o.bezug ?? 'Bezug A', { fill: C.R }); }
  t(s, 100, 250, `orange: ${o.ta}`, { fill: C.V }); t(s, 100, 276, `grün: ${o.tb}`, { fill: C.M });
});

/** Ebene Zone, darin eine Linie der Fläche. */
const linieInFlaeche = (w: string): Bild => dazu(zonenBild('ebenheit', { w }), (s) => {
  s.append(el('path', { d: 'M178,128 Q258,146 330,130 T486,134', fill: 'none', stroke: C.L, 'stroke-width': 4 })); t(s, 330, 220, 'blau: eine Linie der Fläche', { fill: C.L, 'text-anchor': 'middle' });
});

/** Gebogener Zapfen in der Hülle. */
const huelle = (dm: string, f?: string): Bild => bild(270, 'Gebogener Zapfen in der Hülle', (s) => {
  const x0 = 90, x1 = 490, o = 50, H = 130, d = 96, b = H - d, n = (u: number) => b * (1 - (2 * u - 1) ** 2), X = (u: number) => x0 + u * (x1 - x0);
  poly(s, [[x0, o], [x1, o], [x1, o + H], [x0, o + H]], { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.8, 'stroke-dasharray': '9 5' });
  const oben: string[] = [], unten: string[] = [], mi: string[] = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40, y = o + b - n(u); oben.push(`${X(u)},${y.toFixed(1)}`); unten.unshift(`${X(u)},${(y + d).toFixed(1)}`); mi.push(`${X(u)},${(y + d / 2).toFixed(1)}`); }
  s.append(el('path', { d: `M${[...oben, ...unten].join('L')}Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }), el('path', { d: `M${mi.join('L')}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.8, 'stroke-dasharray': '16 4 2 4' }));
  dp(s, 390, o + b - n(0.75) + 1, 390, o + b - n(0.75) + d - 1, 'L'); t(s, 380, o + 50, dm, { fill: C.L, 'text-anchor': 'end' });
  lin(s, x1 + 2, o, x1 + 40, o); lin(s, x1 + 2, o + H, x1 + 40, o + H); dp(s, x1 + 32, o, x1 + 32, o + H); t(s, x1 + 44, o + H / 2 + 6, '20,000', { fill: C.V });
  if (f) { lin(s, x0 + 4, o + b + d / 2, 270, o + b + d / 2, { stroke: C.L, 'stroke-width': 1.4 }); dp(s, 262, o + b + d / 2, 262, o + d / 2 + 2, 'L'); t(s, 252, o + d / 2 + 26, f, { fill: C.L, 'text-anchor': 'end' }); }
  t(s, 90, 222, 'orange: Hülle mit Höchstmass', { fill: C.V }); t(s, 90, 248, 'Krümmung stark überhöht', { fill: C.GRAU });
});

/** f_E (blau) und f_P (grau) je Teil als Säulen, Zone bis t. */
const saeulen = (p: { t: number; fE: number[]; fP: number[] }, o: { nur?: number[]; tol?: boolean; zeichen?: (i: number) => boolean | undefined } = {}): Bild => bild(330, 'f_E und f_P je Teil', (s) => {
  const k = 170 / Math.max(p.t, ...p.fE, ...p.fP), y0 = 225;
  if (o.tol) { poly(s, [[20, y0 - p.t * k], [620, y0 - p.t * k], [620, y0], [20, y0]], { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.6 }); }
  p.fE.forEach((e, i) => {
    const x = 40 + i * 145, an = !o.nur || o.nur.includes(i);
    ([[e, '#9cc3e6', C.L], [p.fP[i], '#b9bfc7', C.INK]] as const).forEach(([w, f, st], j) => {
      s.append(el('rect', { x: x + j * 58, y: y0 - w * k, width: 46, height: w * k, fill: f, stroke: st, 'stroke-width': 1.6, opacity: an ? 1 : 0.25 }));
      t(s, x + j * 58 + 23, y0 - w * k - 7, tt(w), { 'text-anchor': 'middle', 'font-size': 18, fill: st, opacity: an ? 1 : 0.4 });
    });
    t(s, x + 52, 250, `Teil ${i + 1}`, { 'text-anchor': 'middle' });
    const zz = o.zeichen?.(i); if (zz !== undefined) haken(s, x + 52, 270, zz);
  });
  t(s, 40, 308, 'blau: f_E', { fill: C.L }); t(s, 150, 308, 'grau: f_P'); if (o.tol) t(s, 270, 308, `orange: Zone t = ${tt(p.t)} mm`, { fill: C.V });
});

const EI2: Record<string, { name: string; art: ZArt; satz: string; r: string; kurz: string }> = {
  zylinderform: { name: 'Zylindrizität', art: 'zylinderform', satz: 'Der ganze Mantel liegt zwischen zwei Zylindern. Der Querschnitt muss also rund sein, die Mantellinie gerade und parallel.', r: 'Rundheit, Geradheit, Parallelität der Mantellinien', kurz: 'Rundheit, Geradheit, parallele Mantellinien' },
  parallelitaet: { name: 'Parallelität', art: 'parallelitaet', satz: 'Die Fläche liegt zwischen zwei Ebenen. Sie darf darum auch nicht krumm sein. Der Abstand zu A bleibt frei, also keine Position.', r: 'Geradheit und Ebenheit der Fläche', kurz: 'Geradheit, Ebenheit' },
  position: { name: 'Position', art: 'position', satz: 'Die Zone sitzt fest am Ort und steht fest in ihrer Richtung. Schief oder krumm geht nur, soweit es in der Zone Platz hat.', r: 'Form und Richtung, z. B. Parallelität', kurz: 'Form und Richtung' },
  koaxialitaet: { name: 'Koaxialität', art: 'koaxialitaet', satz: 'Toleriert ist die Achse, nicht der Mantel. Sie muss im Zylinder um A bleiben. Rundheit des Mantels gehört nicht dazu.', r: 'Geradheit und Parallelität der Achse', kurz: 'Geradheit, Parallelität der Achse' },
  laufAxial: { name: 'Einfacher Lauf axial', art: 'laufAxial', satz: 'Jeder Kreis auf der Stirnfläche hat seine eigene Zone. Zwischen den Kreisen ist die Fläche frei. Ebenheit ist also nicht dabei.', r: 'keine, es werden nur einzelne Kreise geprüft', kurz: 'keine' },
  gesamtAxial: { name: 'Gesamtlauf axial', art: 'gesamtAxial', satz: 'Die ganze Stirnfläche liegt zwischen zwei Ebenen senkrecht zur Achse. Sie muss also eben sein und unter 90° stehen.', r: 'Ebenheit und Rechtwinkligkeit zur Achse', kurz: 'Ebenheit, Rechtwinkligkeit' },
};

type Paar = [GtZeile, GtZeile];
/** Wie paare() in eingeschlossen.ts: [sinnvoll, überflüssig]. */
const PAARE: [Paar, Paar][] = [
  [[z('parallelitaet', '0,05', ['A']), z('ebenheit', '0,02')], [z('parallelitaet', '0,03', ['A']), z('ebenheit', '0,06')]],
  [[z('position', '0,1', ['A', 'B'], { zone: '⌀' }), z('rechtwinkligkeit', '0,04', ['A'], { zone: '⌀' })], [z('position', '0,05', ['A', 'B'], { zone: '⌀' }), z('rechtwinkligkeit', '0,08', ['A'], { zone: '⌀' })]],
  [[z('rechtwinkligkeit', '0,06', ['A']), z('ebenheit', '0,03')], [z('rechtwinkligkeit', '0,02', ['A']), z('ebenheit', '0,05')]],
  [[z('gesamtlauf', '0,05', ['A']), z('zylinderform', '0,02')], [z('gesamtlauf', '0,02', ['A']), z('zylinderform', '0,04')]],
];
const N8 = [['Parallelität', 'Ebenheit'], ['Position', 'Rechtwinkligkeit'], ['Rechtwinkligkeit', 'Ebenheit'], ['Gesamtlauf', 'Zylindrizität']];
const G8 = ['Die Fläche liegt zwischen zwei Ebenen. Unebener als diese Zone kann sie nicht sein.', 'Die Achse liegt in einem Zylinder senkrecht zu A. Schiefer als diese Zone kann sie nicht stehen.', 'Die Fläche liegt zwischen zwei Ebenen. Unebener als diese Zone kann sie nicht sein.', 'Der Mantel liegt zwischen zwei Zylindern um A. Seine Form kann nicht stärker abweichen.'];

export const EINGESCHLOSSENE: SchrittMap = {
  ei1: (p: { t: number }) => {
    const b: Bild = () => B.platteEbenheit(tt(p.t));
    return E([
      [gegGes(`${v(`Ebenheit t = ${tt(p.t)} mm`)}, sonst keine Formtoleranz`, 'was mit begrenzt ist und wie stark'), b],
      [`Baue die Zone auf: ${v('zwei Ebenen')} im Abstand ${tt(p.t)} mm. Dazwischen liegt die ganze Oberseite. Einen Bezug gibt es nicht.`, zonenBild('ebenheit', { w: tt(p.t) })],
      ['a) Eine Fläche besteht aus vielen Linien. Liegt die ganze Fläche in der Zone, dann auch jede Linie. Mit drin ist <b>die Geradheit jeder Linie der Fläche</b>.', linieInFlaeche(tt(p.t))],
      ['Parallelität zur Unterseite ist nicht dabei. Die Zone darf schräg liegen, denn sie hat keinen Bezug.', dazu(b, (s) => { band(s, 108, 150, 532, 138, 18); haken(s, 566, 190, false); bezugL(s, 120, 226, 520, 226, true); })],
      [`b) Die Linie hat genau so viel Platz wie die Fläche. Nichts wird halbiert: ${eq(`f<sub>G</sub> ≤ ${l(`${tt(p.t)} mm`)}`)}`, mitZeilen(linieInFlaeche(tt(p.t)), [`f_G ≤ ${tt(p.t)} mm`], { resultat: true })],
      ['c) Jetzt umgekehrt: Was steckt in einer einzelnen Linie noch drin? Nichts Kleineres. Darum schliesst die <b>Geradheit</b> kein anderes Merkmal ein.', zonenBild('geradheit')],
      ['Kontrolle: Ebenheit, Zylindrizität und Flächenprofil gelten für ganze Flächen. In jeder Fläche stecken Linien. Diese drei scheiden aus.', liste(['Toleranz', 'schliesst ein'], [['Geradheit', '–'], ['Ebenheit', 'Geradheit'], ['Zylindrizität', 'Rundheit, Geradheit, Parallelität'], ['Flächenprofil', 'Linienprofil']], [0], 200)],
    ]);
  },

  ei2: (p: { offen: string[] }) => {
    const b: Bild = () => B.einschlussTabelle([{ sym: 'geradheit', name: 'Geradheit', rechts: '–' }, { sym: 'ebenheit', name: 'Ebenheit', rechts: 'Geradheit' }, ...p.offen.map((k) => ({ sym: ({ laufAxial: 'lauf', gesamtAxial: 'gesamtlauf' }[k] ?? k) as 'lauf', name: EI2[k].name, rechts: '?' }))]);
    return E([
      ['Baue zu jeder Zeile die Zone auf. Frage dann: Was kann das Element in dieser Zone nicht mehr stark falsch machen? Das ist eingeschlossen.', b],
      ...p.offen.map((k, i): [string, Bild] => [`${'abcd'[i]}) <b>${EI2[k].name}</b>: ${EI2[k].satz} Richtig: <b>${EI2[k].r}</b>.`, zonenBild(EI2[k].art)]),
      ['Kontrolle: Ohne Bezug gibt es nie Richtung oder Ort. Mit Ort sind Richtung und Form immer dabei. Prüfe jede Zeile damit.', liste(['Toleranz', 'schliesst ein'], p.offen.map((k) => [EI2[k].name, EI2[k].kurz] as [string, string]), [], 214)],
    ]);
  },

  ei3: (p: { tp: number; te: number }) => {
    const b: Bild = () => B.leisteGestapelt([z('parallelitaet', tt(p.tp), ['A']), z('ebenheit', tt(p.te))]), n = p.te < p.tp, m = Math.min(p.te, p.tp);
    const zz = (ist: boolean) => zweiZonen({ a: p.tp, b: p.te, ta: `Parallelität ${tt(p.tp)} zu A`, tb: `Ebenheit ${tt(p.te)}`, ist });
    return E([
      [gegGes(`Parallelität ${v(`t<sub>P</sub> = ${tt(p.tp)} mm`)} zu A, Ebenheit ${v(`t<sub>E</sub> = ${tt(p.te)} mm`)}`, `ob die zweite Zeile nötig ist, grösstes ${fE}, grösstes ${fP}`), b],
      [`Zone der Parallelität: ${v('zwei Ebenen')} parallel zu ${r('A')}. Die Fläche muss ganz hinein. Darum kann sie auch höchstens ${tt(p.tp)} mm uneben sein.`, zonenBild('parallelitaet', { w: tt(p.tp) })],
      ['Zone der Ebenheit: auch zwei Ebenen, aber ohne Bezug. Sie darf schräg liegen. Zeichne beide Zonen ineinander.', zz(false)],
      n ? [`a) ${tt(p.te)} mm < ${tt(p.tp)} mm. Die grüne Zone ist schmaler. Sie verlangt mehr. <b>Ja, sie begrenzt die Ebenheit enger als die Parallelität.</b>`, zz(true)]
        : [`a) ${tt(p.te)} mm > ${tt(p.tp)} mm. Die grüne Zone ist breiter als die orange. Sie hält nichts zurück. <b>Nein, die Parallelität begrenzt die Ebenheit schon enger.</b>`, zz(true)],
      [`b) Für die Ebenheit gelten beide Zonen. Die engere gewinnt: ${eq(`${fE} ≤ ${l(`${tt(m)} mm`)}`)}`, mitZeilen(rf(b, n ? 4 : 1), [`f_E ≤ ${tt(m)} mm`], { resultat: true })],
      [`c) Für die Parallelität zählt nur die Zeile mit A: ${eq(`${fP} ≤ ${l(`${tt(p.tp)} mm`)}`)} ${n ? 'Eine ganz ebene Fläche kann trotzdem schief zu A liegen.' : 'Die Ebenheit hat keinen Bezug und sagt nichts zur Richtung.'}`, mitZeilen(rf(b, 1, 2), [`f_P ≤ ${tt(p.tp)} mm`], { resultat: true })],
      n ? [`Kontrolle: Nimm eine Fläche mit ${fE} = ${tt(p.tp)} mm. Die Parallelität lässt sie durch, die zweite Zeile nicht. Die Zeile bewirkt also etwas.`, rahmenListe([[z('parallelitaet', tt(p.tp), ['A'])], `${tt(p.tp)} ≤ ${tt(p.tp)}: gut`, true], [[z('ebenheit', tt(p.te))], `${tt(p.tp)} > ${tt(p.te)}: nicht gut`, false])]
        : [`Kontrolle: Nimm eine Fläche mit ${fE} = ${tt(p.te)} mm. Die Ebenheit lässt sie durch, die Parallelität nicht. Die zweite Zeile ändert also nie ein Urteil.`, rahmenListe([[z('ebenheit', tt(p.te))], `${tt(p.te)} ≤ ${tt(p.te)}: gut`, true], [[z('parallelitaet', tt(p.tp), ['A'])], `${tt(p.te)} > ${tt(p.tp)}: nicht gut`, false])],
    ]);
  },

  ei4: () => {
    const b: Bild = () => B.welleLauf(false);
    return E([
      ['Stell zwei Fragen pro Stelle. Mantel oder Stirnfläche? Einzelne Kreise oder die ganze Fläche?', b],
      ['a) Stelle 1 ist ein Mantel: radial. Verlangt sind nur einzelne Querschnitte. Jeder Kreis bleibt in einem Ring um A.', nr(b, 1)],
      ['Ein Kreis im Ring um A muss rund sein und mittig sitzen. Das ist Rundheit und Koaxialität. Also <b>Einfacher Lauf radial</b>.', zonenBild('lauf')],
      ['b) Stelle 2 ist eine Stirnfläche: axial. Ebenheit gilt für die ganze Fläche. Einzelne Kreise genügen nicht.', nr(b, 2)],
      ['Zwei Ebenen senkrecht zur Achse schliessen die ganze Fläche ein. Das gibt Ebenheit und Rechtwinkligkeit. Also <b>Gesamtlauf axial</b>.', zonenBild('gesamtAxial')],
      ['c) Stelle 3 ist ein Mantel über die ganze Länge: radial und gesamt. Zwei Zylinder um A schliessen ihn ein. Also <b>Gesamtlauf radial</b>.', zonenBild('gesamtlauf')],
      ['Zylindrizität allein genügt bei c) nicht. Ihre Zone hat keinen Bezug. Der Zapfen könnte neben der Achse A sitzen.', nr(b, 3)],
      ['Kontrolle am fertigen Bild: Der Pfeil sagt radial oder axial. Ein Pfeil im Symbol heisst einfach, zwei Pfeile heissen gesamt.', () => B.welleLauf(true)],
    ]);
  },

  ei5: (p: { tp: number; tr: number }) => {
    const pos = z('position', tt(p.tp), ['A', 'B', 'C'], { zone: '⌀' }), re = z('rechtwinkligkeit', tt(p.tr), ['A'], { zone: '⌀' }), b: Bild = () => B.plattePosition([pos]);
    const zz = (ist: boolean) => zweiZonen({ a: p.tp, b: p.tr, ta: `Position ⌀${tt(p.tp)}, Ort fest`, tb: `Rechtwinkligkeit ⌀${tt(p.tr)}, darf darin wandern`, senkrecht: true, ist, bezug: 'A = Unterseite' });
    return E([
      [gegGes(`Position ${v(`⌀${tt(p.tp)} mm`)} zu A, B, C`, 'was mit begrenzt ist, grösste Rechtwinkligkeitsabweichung, engere Angabe'), b],
      ['Von oben siehst du einen Kreis um den Sollort. Die Masse 40 und 25 im Rechteck legen ihn fest.', dazu(b, (s) => s.append(el('circle', { cx: 280, cy: 180, r: 15, fill: '#fde7d9', stroke: C.V, 'stroke-width': 2 })))],
      [`Von der Seite ist die Zone ein ${v('Zylinder')}. Er steht senkrecht auf ${r('A')}. Die Achse muss auf der ganzen Dicke darin bleiben.`, zonenBild('senkAchse', { w: `⌀${tt(p.tp)}`, st: 2 })],
      ['a) Schief oder krumm geht nur, soweit der Zylinder Platz lässt. Mit drin sind <b>die Rechtwinkligkeit zu A und die Geradheit</b>.', zonenBild('senkAchse', { w: `⌀${tt(p.tp)}` })],
      [`b) Im schlimmsten Fall läuft die Achse von einem Rand zum andern. Das ist der ganze Durchmesser: ${eq(l(`⌀${tt(p.tp)} mm`))}`, mitZeilen(dazu(zonenBild('senkAchse', { w: `⌀${tt(p.tp)}`, st: 2 }), (s) => lin(s, 291, 190, 329, 50, { 'stroke-width': 3.2 })), [`f_R ≤ ⌀${tt(p.tp)} mm`], { resultat: true })],
      [`c) Nur die Richtung soll enger werden. Setze darum eine <b>zweite Zeile: Rechtwinkligkeit ⌀${tt(p.tr)} zu A</b>.`, () => B.plattePosition([pos, re])],
      [`Kontrolle: ${tt(p.tr)} < ${tt(p.tp)}. Die grüne Zone ist schmaler und wirkt. Der Ort bleibt grosszügig: Die grüne Zone darf in der orangen wandern.`, zz(true)],
    ]);
  },

  ei6: (p: { dm: number }) => {
    const b: Bild = () => B.bolzenHuelle(), D = (p.dm / 1000).toFixed(3).replace('.', ','), f = fmt((20000 - p.dm) / 1000, 3);
    return E([
      [gegGes(`⌀20 h7 Ⓔ, Höchstmass ${v('20,000 mm')}, Zweipunktmass überall ${l(`${D} mm`)}`, 'was Ⓔ mit begrenzt, grösste Krümmung, Angabe für die Lage zum Bund'), b],
      [`Ⓔ stellt dir eine ${v('Hülle')} hin: einen perfekten Zylinder mit dem Höchstmass. Der ganze Zapfen muss hineinpassen.`, huelle('')],
      ['a) Ein krummer Zapfen stösst oben und unten an. Ⓔ begrenzt also <b>die Geradheit der Achse und der Mantellinien</b>. Der Bund kommt nicht vor.', huelle('')],
      [`Der Zapfen ist dünner als die Hülle. Nur diese Lücke bleibt für die Krümmung f.`, huelle(D, 'f')],
      [`b) Einsetzen: ${eq(`f = 20,000 − ${D} = ${l(`${f} mm`)}`)}`, mitZeilen(huelle(D, f), [`f = 20,000 − ${D} = ${f} mm`], { resultat: true })],
      [`Kontrolle: Dicke plus Krümmung muss genau die Hülle füllen: ${D} + ${f} = 20,000 mm. Stimmt. Wäre der Zapfen 20,000 mm dick, müsste er ganz gerade sein.`, mitZeilen(huelle(D, f), [`${D} + ${f} = 20,000 mm`])],
      [`c) Für «mittig zum Bund» braucht es einen Bezug. Ⓔ hat keinen. Nötig ist <b>eine Koaxialität mit dem Bund als Bezug</b>. h6 wäre nur enger, nicht mittiger.`, dazu(zonenBild('koaxialitaet'), (s) => { const x = Array.from(s.querySelectorAll('text')).find((e) => e.textContent === 'Bezug A')!; x.textContent = 'Bund = Bezug'; })],
    ]);
  },

  ei7: (p: { t: number; fE: number[]; fP: number[]; aus: number; feh: number }) => {
    const b: Bild = () => B.leisteGestapelt([z('parallelitaet', tt(p.t), ['A'])], 'Leiste mit Parallelität'), a = p.aus, h = p.feh;
    return E([
      [gegGes(`Parallelität ${v(`t = ${tt(p.t)} mm`)} zu A, ${fE} und ${fP} von vier Teilen`, 'Ausschuss, Messfehler, grösstes erlaubtes ' + fE), b],
      [`Die Zone sind ${v('zwei Ebenen')} parallel zu ${r('A')}. ${fP} ist die Breite, die die Fläche darin wirklich braucht.`, zonenBild('parallelitaet', { w: tt(p.t) })],
      ['Trage die Werte als Säulen auf. Vergleiche zuerst nur die grauen Säulen mit der Zone.', saeulen(p, { tol: true })],
      [`a) Nur eine graue Säule ist zu hoch: ${fP} = ${tt(p.fP[a])} mm > ${tt(p.t)} mm. <b>Teil ${a + 1}</b> ist Ausschuss.`, saeulen(p, { tol: true, nur: [a], zeichen: (i) => (i === a ? false : undefined) })],
      [`b) Zwei Ebenen, die schon parallel zu A liegen, schliessen die Fläche mit ${fP} ein. Für die Ebenheit darf man sie noch besser drehen. Also gilt immer ${fE} ≤ ${fP}.`, zweiZonen({ a: 5, b: 3, ta: 'Breite f_P, parallel zu A', tb: 'Breite f_E, beste Richtung' })],
      [`In <b>Teil ${h + 1}</b> steht ${fE} = ${tt(p.fE[h])} mm, aber ${fP} = ${tt(p.fP[h])} mm. Die blaue Säule ist höher als die graue. Das ist unmöglich: Messfehler.`, saeulen(p, { nur: [h], zeichen: (i) => (i === h ? false : undefined) })],
      [`c) Es gilt ${fE} ≤ ${fP} und ${fP} ≤ t. Also ${eq(`${fE} ≤ ${l(`${tt(p.t)} mm`)}`)}`, mitZeilen(b, [`f_E ≤ f_P ≤ ${tt(p.t)} mm`], { resultat: true })],
      [`Kontrolle der übrigen Teile: ${[0, 1, 2, 3].filter((i) => i !== a && i !== h).map((i) => `Teil ${i + 1}: ${tt(p.fE[i])} ≤ ${tt(p.fP[i])} ≤ ${tt(p.t)}`).join('. ')}. Beide sind möglich und gut.`, saeulen(p, { tol: true, nur: [0, 1, 2, 3].filter((i) => i !== a && i !== h), zeichen: (i) => (i !== a && i !== h ? true : undefined) })],
    ]);
  },

  ei8: (p: { falsch: number }) => {
    const pp = PAARE.map((x, i) => x[i === p.falsch ? 1 : 0]), b: Bild = () => B.vierPaare(pp), x = pp[p.falsch], N = N8[p.falsch], w = (q: GtZeile) => Number(q.wert.replace(',', '.'));
    const felder = (q: GtZeile) => 2 + q.bezug.filter(Boolean).length;
    const unten = pp.map((q, i) => pp.slice(0, i).reduce((a, y) => a + felder(y[0]) + felder(y[1]), 0) + felder(q[0]) + 1);
    const gut = pp.map((q, i) => [q, i] as const).filter(([, i]) => i !== p.falsch);
    return E([
      ['Die obere Zeile hat eine Zone. Die untere Zeile hat auch eine. Frage: Verlangt die untere wirklich mehr als die obere?', b],
      ['So ist es sinnvoll: Die untere Zone (grün) ist schmaler. Das Element muss in beide hinein. Die untere Zeile macht es also genauer.', zweiZonen({ a: 5, b: 2, ta: 'obere Zeile', tb: 'untere Zeile, schmaler' })],
      [`Prüfe Paar für Paar: ${gut.map(([q, i]) => `Indikator ${i + 1}: ${q[1].zone}${q[1].wert} < ${q[0].zone}${q[0].wert}`).join('. ')}. Diese drei sind sinnvoll.`, rahmenListe(...gut.map(([q, i]): [GtZeile[], string, boolean] => [q, `Indikator ${i + 1}: unten kleiner`, true]))],
      [`a) <b>Indikator ${p.falsch + 1}</b>: Unten steht ${x[1].zone}${x[1].wert}, oben ${x[0].zone}${x[0].wert}. Unten ist grösser.`, nr(b, p.falsch + 1)],
      [`${N[0]} schliesst ${N[1]} ein. ${G8[p.falsch]} Die grüne Zone liegt ganz aussen und hält nichts zurück. Die Zeile ist überflüssig.`, zweiZonen({ a: w(x[0]), b: w(x[1]), ta: `${N[0]} ${x[0].zone}${x[0].wert}`, tb: `${N[1]} ${x[1].zone}${x[1].wert}`, senkrecht: p.falsch === 1 || p.falsch === 2, bezug: p.falsch === 3 ? '' : undefined })],
      ['b) Darum: <b>Ihr Wert muss kleiner sein als der obere.</b> Bei gleichem Wert bringt die Zeile auch nichts. Einen Bezug braucht eine Formtoleranz nie.', rf(b, ...unten)],
    ]);
  },
};
