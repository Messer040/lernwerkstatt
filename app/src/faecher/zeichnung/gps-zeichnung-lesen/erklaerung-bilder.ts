// Bausteine für die Bild-Erklärung «GPS: Ganze Zeichnung lesen» samt Probeklausur.
// Darstellung nach Normen-Auszug S. 126–141: Pfeil in Verlängerung der Masslinie = Achse, daneben = Fläche.
import type { Ask, ChoiceAsk } from '../../../core/types';
import { bezug, hinweislinie, indikator, indikatorBreite, symbol } from '../../../core/draw/gps';
import type { GtZeile, SymId } from '../../../core/gps';
import { achse, bild, kante, linie, paar, schraffur, strich, wort, type S } from '../bemassung/erklaerung-bilder';
import { C, el, ref, txt } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';

export const aufgabe = (id: string) => [...AUFGABEN, ...KLAUSUR].find((t) => t.id === id)!;
export const antworten = (id: string, p: unknown): string[] =>
  (aufgabe(id).asks(p as never) as Ask[]).map((a) => ((a as ChoiceAsk).opts ? `<b>${(a as ChoiceAsk).opts[(a as ChoiceAsk).a]}</b>` : ''));
/** Hundertstel → Text */
export const mitte = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => wort(s, x, y, t, { 'text-anchor': 'middle', fill: C.INK, ...o });
const rot = '#d32f2f';
export const masslinie = (s: S, x1: number, y1: number, x2: number, y2: number) => linie(s, x1, y1, x2, y2, 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
const skaliert = (s: S, x: number, y: number, k: number) => {
  const g = el('g', { transform: `translate(${x},${y}) scale(${k})`, 'data-mid': s.getAttribute('data-mid')! }) as unknown as S;
  s.append(g);
  return g;
};
/** Schrift im Rahmen etwas grösser, damit sie am Handy lesbar bleibt. */
const lesbar = (g: SVGElement) => g.querySelectorAll('text').forEach((e) => { if (e.getAttribute('font-size') === '16.6') { e.setAttribute('font-size', '17.6'); if (!e.hasAttribute('text-anchor')) e.setAttribute('x', String(Number(e.getAttribute('x')) - 3)); } });
const breiteB = (b: string, z: GtZeile) => indikatorBreite([{ ...z, bezug: [b, '', ''] }]) - indikatorBreite([{ ...z, bezug: ['', '', ''] }]);

/** Toleranzrahmen gross, unter jedem Feld ein Wort. */
export const rahmenGross = (z: GtZeile, worte: string[] = []): Bild => bild(150, 'Toleranzrahmen gross', (s) => {
  const k = 2.2, w = indikatorBreite([z]) * k, x0 = 320 - w / 2;
  indikator(skaliert(s, x0, 22, k), 0, 0, [z]);
  const bz = z.bezug.filter(Boolean).map((b) => breiteB(b, z)), wb = w / k - 30 - bz.reduce((a, b) => a + b, 0);
  let x = x0;
  [30, wb, ...bz].forEach((b, i) => { if (worte[i]) mitte(s, x + (b * k) / 2, 118, worte[i], { fill: C.GRAU }); x += b * k; });
});
/** Zwei Toleranzrahmen: falsch gegen richtig. */
export const rahmenPaar = (a: GtZeile, b: GtZeile): Bild => {
  const z = (r: GtZeile) => (s: S) => { const k = 1.55; const g = skaliert(s, 152 - (indikatorBreite([r]) * k) / 2, 16, k); indikator(g, 0, 0, [r]); lesbar(g); };
  return paar({ t: 'falsch', gut: false, z: z(a) }, { t: 'richtig', gut: true, z: z(b) }, 80);
};

/** Einfache Tabelle. breit = Spaltenbreiten (Summe höchstens 600). gelb = [Zeile, Spalte], Zeile 0 = Kopf. */
export const tab = (breit: number[], zeilen: string[][], gelb: [number, number][] = [], farbig: Record<string, string> = {}): Bild => bild(zeilen.length * 40 + 20, 'Tabelle', (s) => {
  zeilen.forEach((r, i) => {
    let x = 20;
    r.forEach((t, j) => {
      const an = gelb.some(([a, b]) => a === i && b === j);
      s.append(el('rect', { x, y: 10 + i * 40, width: breit[j], height: 40, fill: an ? '#ffe98a' : i === 0 ? '#eef2f7' : '#fff', stroke: '#c9ced6' }));
      mitte(s, x + breit[j] / 2, 36 + i * 40, t, { 'font-weight': i === 0 || an ? 600 : 400, fill: farbig[t] ?? C.INK });
      x += breit[j];
    });
  });
});
/** Allgemeintoleranz Klasse m (NA Tab. 114/1), eine Spalte gelb. */
export const tabM = (l?: number): Bild => {
  const i = l === undefined ? -1 : [6, 30, 120, 400].findIndex((g) => l <= g) + 1;
  return tab([120, 90, 110, 130, 150], [['über', '3', '6', '30', '120'], ['bis', '6', '30', '120', '400'], ['± (m)', '0,1', '0,2', '0,3', '0,5']], i > 0 ? [[0, i], [1, i], [2, i]] : []);
};

/** Nennmass mit Grenzen: waagrechter Balken, Toleranz am Ende gross gezeichnet. */
export const grenzen = (nenn: string, a: string, min: string, max: string, welche?: 'min' | 'max'): Bild => bild(190, `Grenzen von ${nenn}`, (s) => {
  kante(s, 'M40,60 H420 V110 H40 Z'); s.append(el('rect', { x: 360, y: 60, width: 120, height: 50, fill: '#f8d9c4', 'fill-opacity': 0.75, stroke: C.V, 'stroke-dasharray': '6 4' }));
  mitte(s, 200, 92, `Nennmass ${nenn}`);
  for (const [x, t, n] of [[360, min, 'min'], [480, max, 'max']] as const) {
    linie(s, x, 48, x, 126, welche === n ? 4 : 1.4, { stroke: welche === n ? C.L : C.INK });
    mitte(s, x, 148, t, { fill: C.L, 'font-weight': welche === n ? 700 : 400 }); mitte(s, x, 170, n === 'min' ? 'Mindestmass' : 'Höchstmass', { fill: C.GRAU });
  }
  linie(s, 420, 40, 420, 116, 1.4, { 'stroke-dasharray': '5 4' }); mitte(s, 390, 34, `−${a}`, { fill: C.V }); mitte(s, 450, 34, `+${a}`, { fill: C.V });
});

// ---------- Achse oder Fläche ----------
const zyl = (s: S) => { kante(s, 'M110,76 H284 V146 H110 Z'); achse(s, 96, 111, 298, 111); linie(s, 107, 76, 52, 76); linie(s, 107, 146, 52, 146); masslinie(s, 60, 76, 60, 146); };
const klRahmen = (s: S, x: number, y: number, sym: SymId, zone: '' | '⌀' = '') => { indikator(s, x, y, [{ sym, zone, wert: '0,02', mod: [], bezug: ['', '', ''] }]); lesbar(s); };
export const achseOderFlaeche: Bild = paar(
  { t: 'neben der Masslinie', z: (s) => { zyl(s); klRahmen(s, 150, 6, 'geradheit'); hinweislinie(s, [[150, 21], [130, 21], [130, 76]]); s.append(el('line', { x1: 110, y1: 76, x2: 284, y2: 76, stroke: C.V, 'stroke-width': 5 })); mitte(s, 204, 136, 'Fläche', { fill: C.V, 'font-weight': 600 }); } },
  { t: 'in der Masslinie', z: (s) => { zyl(s); klRahmen(s, 100, 6, 'geradheit', '⌀'); hinweislinie(s, [[100, 21], [60, 21], [60, 76]]); s.append(el('line', { x1: 96, y1: 111, x2: 298, y2: 111, stroke: C.V, 'stroke-width': 4, 'stroke-dasharray': '24 5 3 5' })); mitte(s, 204, 136, 'Achse', { fill: C.V, 'font-weight': 600 }); } }, 160);

// ---------- Grössenmass oder Stufe ----------
const backe = (s: S, x1: number, x2: number, y: number) => linie(s, x1, y, x2, y, 4, { stroke: C.L, 'marker-end': ref(s, 'L') });
export const groesseOderStufe: Bild = paar(
  { t: 'Grössenmass', z: (s) => { kante(s, 'M110,20 H194 V150 H110 Z', schraffur(s)); backe(s, 40, 106, 85); backe(s, 264, 198, 85); mitte(s, 58, 120, 'fassen', { fill: C.L }); } },
  { t: 'Stufe = Abstand', z: (s) => { kante(s, 'M110,85 H190 V20 H250 V150 H110 Z', schraffur(s)); backe(s, 40, 106, 118); backe(s, 120, 186, 50); mitte(s, 60, 26, 'gleiche Seite', { fill: C.L }); } }, 165);

// ---------- Flansch: Stellen (Masse wie flansch() in bilder.ts) ----------
export const FL = {
  planflaeche: [[284.8, 130, 284.8, 139.6], [284.8, 168.4, 284.8, 178], [284.8, 402, 284.8, 411.6], [284.8, 440.4, 284.8, 450]] as [number, number, number, number][],
  achse: [[228, 290, 398, 290]] as [number, number, number, number][],
  mass70: [[458, 87, 458, 402]] as [number, number, number, number][],
  mass47: [[180, 184, 180, 365]] as [number, number, number, number][],
  bohrungen: [[232, 154, 295, 154], [232, 426, 295, 426]] as [number, number, number, number][],
  mass85: [[538, 154, 538, 426]] as [number, number, number, number][],
  bohrung35: [[342, 234, 384, 234], [342, 346, 384, 346]] as [number, number, number, number][],
  dicke: [[240, 366, 240, 411], [240, 440, 240, 450], [240, 170, 240, 214], [240, 130, 240, 139], [284.8, 402, 284.8, 411], [284.8, 440, 284.8, 450], [284.8, 169, 284.8, 178], [284.8, 130, 284.8, 139]] as [number, number, number, number][],
  stufe: [[240, 170, 240, 214], [240, 366, 240, 411], [342.4, 215, 342.4, 234], [342.4, 346, 342.4, 365]] as [number, number, number, number][],
};
/** Vier Bohrungen mit gemeinsamer Zone (CZ) oder getrennten Zonen (SZ), Verschiebung stark übertrieben. */
export const czSz: Bild = (() => {
  const vier = (cz: boolean) => (s: S) => {
    const P: [number, number][] = [[92, 28], [212, 28], [212, 138], [92, 138]], v: [number, number][] = [[-9, 7], [8, 9], [9, -8], [-8, -9]];
    if (cz) s.append(el('polygon', { points: P.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.L, 'stroke-width': 2.4 }));
    P.forEach(([x, y], i) => { const [a, b] = cz ? [0, 0] : v[i]; s.append(el('circle', { cx: x + a, cy: y + b, r: 16, fill: '#f8d9c4', stroke: C.V, 'stroke-width': 2 })); if (!cz) { linie(s, x - 8, y, x + 8, y); linie(s, x, y - 8, x, y + 8); } });
    mitte(s, 152, 90, cz ? 'fest' : 'jede allein', { fill: cz ? C.L : C.V });
  };
  return paar({ t: 'CZ: gemeinsam', z: vier(true) }, { t: 'SZ: getrennt', z: vier(false) }, 165);
})();

// ---------- Konsole ----------
export const konsMasse = (L: number, h: number) => { const k = Math.min(350 / L, 4.2); return { X: (v: number) => 170 + v * k, Y: (v: number) => 370 - v * k, yh: 370 - h * k, xb: 170 + 18 * k + 40, r: 6 * k }; };
/** Zone der Bohrungsachse vergrössert: zwei Ebenen, Mitte auf der Höhe h über A. */
export const hoehenZone = (h: number, t: string, o: { halb?: string; min?: string; max?: string } = {}): Bild => bild(260, 'Toleranzzone der Achse vergrössert', (s) => {
  s.append(el('rect', { x: 150, y: 50, width: 270, height: 80, fill: '#f8d9c4' }));
  linie(s, 150, 50, 420, 50, 2.6, { stroke: C.V }); linie(s, 150, 130, 420, 130, 2.6, { stroke: C.V });
  achse(s, 150, 90, 420, 90);
  linie(s, 90, 220, 470, 220, 2.6); wort(s, 480, 226, 'A', { fill: C.INK, 'font-weight': 700 });
  linie(s, 147, 50, 100, 50); linie(s, 147, 130, 100, 130); masslinie(s, 108, 50, 108, 130); wort(s, 100, 96, `t = ${t}`, { 'text-anchor': 'end', fill: C.V });
  wort(s, 432, 96, `Sollhöhe ${h}`, { fill: C.L });
  if (o.halb) { masslinie(s, 230, 50, 230, 90); masslinie(s, 230, 90, 230, 130); wort(s, 240, 77, o.halb, { fill: C.V }); wort(s, 240, 117, o.halb, { fill: C.V }); }
  if (o.max) wort(s, 432, 56, `höchste ${o.max}`, { fill: C.L, 'font-weight': 700 });
  if (o.min) wort(s, 432, 136, `tiefste ${o.min}`, { fill: C.L, 'font-weight': 700 });
});
/** Fläche in einer Zone aus zwei Ebenen: senkrecht (90° zu A) oder parallel zu A, Fläche stark krumm gezeichnet. */
export const flaechenZone = (art: 'senkrecht' | 'parallel', t: string): Bild => bild(230, 'Fläche in der Toleranzzone', (s) => {
  if (art === 'senkrecht') {
    s.append(el('path', { d: 'M296,30 Q322,70 304,110 T304,196 H440 V30 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.2 }));
    s.append(el('rect', { x: 292, y: 20, width: 26, height: 176, fill: C.V, 'fill-opacity': 0.25, stroke: C.V, 'stroke-width': 1.6 }));
    linie(s, 180, 196, 500, 196, 2.6); wort(s, 510, 202, 'A', { fill: C.INK, 'font-weight': 700 });
    wort(s, 280, 50, `Zone ${t}`, { 'text-anchor': 'end', fill: C.V }); wort(s, 280, 186, '90°', { 'text-anchor': 'end' });
  } else {
    s.append(el('path', { d: 'M160,74 Q240,56 320,72 T480,62 V170 H160 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.2 }));
    s.append(el('rect', { x: 140, y: 56, width: 360, height: 24, fill: C.V, 'fill-opacity': 0.25, stroke: C.V, 'stroke-width': 1.6 }));
    linie(s, 120, 170, 520, 170, 2.6); wort(s, 530, 176, 'A', { fill: C.INK, 'font-weight': 700 });
    mitte(s, 320, 42, `Zone ${t}, überall gleich hoch über A`, { fill: C.V }); mitte(s, 320, 124, 'Oberseite (krumm gezeichnet)', { fill: C.GRAU });
  }
});

// ---------- Welle ----------
export const wellenMasse = (l: number[]) => {
  const T = l.reduce((a, b) => a + b, 0), k = 480 / T, x = l.reduce<number[]>((a, b) => [...a, a[a.length - 1] + b * k], [70]);
  return { x, r: [25, 34, 30, 25, 18].map((v) => (v / 2) * k), k };
};
/** Mantellinien eines Absatzes (0–4) oben und unten. */
export const mantel = (l: number[], i: number): [number, number, number, number][] => { const { x, r } = wellenMasse(l); return [-1, 1].map((v) => [x[i], 290 + v * r[i], x[i + 1], 290 + v * r[i]]); };
/** Masskette: Teillängen oben, Gesamtlänge unten. frei = Glied ohne Toleranz (Klammer). */
export const kette = (l: number[], frei: number | null): Bild => bild(170, 'Masskette', (s) => {
  const T = l.reduce((a, b) => a + b, 0), k = 560 / T; let x = 40;
  linie(s, 40, 40, 40, 140); linie(s, 600, 40, 600, 140);
  l.forEach((v, i) => {
    const x2 = x + v * k;
    if (i < l.length - 1) linie(s, x2, 40, x2, 86);
    if (i === frei) s.append(el('rect', { x: x + 2, y: 34, width: v * k - 4, height: 48, fill: '#ffe98a' }));
    if (v * k > 24) masslinie(s, x, 72, x2, 72); else linie(s, x, 72, x2, 72, 1.1);
    mitte(s, (x + x2) / 2, 60, i === frei ? `(${v})` : String(v), { fill: C.L, 'font-weight': 600 });
    x = x2;
  });
  masslinie(s, 40, 128, 600, 128); mitte(s, 320, 118, String(T), { fill: C.L, 'font-weight': 600 });
});

// ---------- Richtung / Ort, Hülle ----------
const achsen = (art: 'richtung' | 'ort') => (s: S) => {
  if (art === 'richtung') {
    kante(s, 'M40,20 H70 V146 H40 Z', schraffur(s)); mitte(s, 55, 164, 'A'); linie(s, 70, 83, 280, 83, 1.4, { 'stroke-dasharray': '18 4 3 4' });
    linie(s, 78, 100, 270, 54, 4, { stroke: C.V }); mitte(s, 200, 130, 'steht sie 90°?', { fill: C.V });
  } else { linie(s, 24, 70, 284, 70, 1.4, { 'stroke-dasharray': '18 4 3 4' }); mitte(s, 40, 58, 'B'); linie(s, 80, 92, 270, 92, 4, { stroke: C.V }); mitte(s, 180, 130, 'liegt sie auf B?', { fill: C.V }); }
};
export const richtungOderOrt: Bild = paar({ t: 'Richtung', z: achsen('richtung') }, { t: 'Ort', z: achsen('ort') }, 172);
export const huelle: Bild = (() => {
  const w = (y1: number, y2: number, b: number) => (s: S) => {
    s.append(el('path', { d: `M50,${y1} Q152,${y1 - b} 254,${y1} V${y2} Q152,${y2 - b} 50,${y2} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
    linie(s, 30, 45, 274, 45, 2.2, { stroke: C.R, 'stroke-dasharray': '9 5' }); linie(s, 30, 115, 274, 115, 2.2, { stroke: C.R, 'stroke-dasharray': '9 5' });
    mitte(s, 152, 146, 'Hülle = Höchstmass', { fill: C.R });
  };
  return paar({ t: 'dick und krumm', gut: false, z: w(45, 115, 28) }, { t: 'dünner und krumm', gut: true, z: w(60, 112, 24) }, 160);
})();

// ---------- Klausur ----------
export const symPaar = (a: SymId, ta: string, b: SymId, tb: string): Bild => paar(
  { t: ta, gut: true, z: (s) => symbol(s, a, 152, 58, 84) }, { t: tb, gut: false, z: (s) => symbol(s, b, 152, 58, 84) }, 120);
/** Reihe von Symbolen mit Namen, eines gelb. */
export const symReihe = (ids: SymId[], namen: string[], an: SymId, titel: string): Bild => bild(190, titel, (s) => {
  mitte(s, 320, 26, titel, { 'font-weight': 700 });
  const b = 610 / ids.length;
  ids.forEach((id, i) => {
    const x = 15 + b * i;
    s.append(el('rect', { x: x + 3, y: 44, width: b - 6, height: 130, rx: 6, fill: id === an ? '#ffe98a' : '#fafbfc', stroke: '#c9ced6' }));
    symbol(s, id, x + b / 2, 94, 54); mitte(s, x + b / 2, 158, namen[i], { 'font-size': 17 });
  });
});
/** Gestapelter Balken: Teilwerte und Summe. */
export const stapel = (teile: [number, string][], summe: string): Bild => bild(150, 'Summe der Toleranzen', (s) => {
  const g = teile.reduce((a, [v]) => a + v, 0); let x = 60;
  teile.forEach(([v, t], i) => { const b = Math.max(90, 0) + (v / g) * (520 - 90 * teile.length); s.append(el('rect', { x, y: 46, width: b, height: 40, fill: i ? '#cfe4f7' : '#f8d9c4', stroke: C.INK, 'stroke-width': 1.4 })); mitte(s, x + b / 2, 34, t, { fill: i ? C.L : C.V, 'font-weight': 600 }); x += b; });
  linie(s, 60, 90, 60, 116); linie(s, 580, 90, 580, 116); masslinie(s, 60, 108, 580, 108); mitte(s, 320, 134, summe, { 'font-weight': 700 });
});
/** Bolzen schief (Ausschlag übertrieben) in der idealen Hülle mit dem wirksamen Mass. */
export const bolzenHuelle = (d: string, w: string, schmal = false): Bild => bild(270, 'Bolzen in der wirksamen Hülle', (s) => {
  const h = schmal ? 26 : 40;
  s.append(el('polygon', { points: `${268 - h + 28},50 ${268 + h + 28},50 ${268 + h + 4},200 ${268 - h + 4},200`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  linie(s, 220, 30, 220, 200, 2.2, { stroke: C.R, 'stroke-dasharray': '9 5' }); linie(s, 344, 30, 344, 200, 2.2, { stroke: C.R, 'stroke-dasharray': '9 5' });
  kante(s, 'M120,200 H440 V236 H120 Z'); mitte(s, 460, 222, 'A', { 'font-weight': 700 });
  masslinie(s, 220, 26, 344, 26); wort(s, 356, 32, `Hülle ${w}`, { fill: C.R, 'font-weight': 600 });
  wort(s, 356, 130, `Bolzen ${d}`, { fill: C.L, 'font-weight': 600 });
});
/** Winkelfehler: Soll- und Istlinie auf der Länge L, Abweichung f am Ende. */
export const winkelFehler = (L: string, a: string, f: string): Bild => bild(210, 'Winkelfehler auf der Länge L', (s) => {
  linie(s, 80, 150, 480, 150, 2.4, { 'stroke-dasharray': '12 5' }); linie(s, 80, 150, 480, 70, 3.4, { stroke: C.V });
  linie(s, 480, 66, 516, 66, 0.01); linie(s, 484, 70, 516, 70); linie(s, 484, 150, 516, 150); masslinie(s, 506, 70, 506, 150); wort(s, 518, 116, f, { fill: C.V, 'font-weight': 700 });
  linie(s, 80, 154, 80, 192); linie(s, 480, 154, 480, 192); masslinie(s, 80, 184, 480, 184); mitte(s, 280, 176, L, { fill: C.L });
  s.append(el('path', { d: 'M300,150 A220 220 0 0 0 295.7,106.9', fill: 'none', stroke: C.INK, 'stroke-width': 1.4 })); wort(s, 312, 138, a, { fill: C.L }); wort(s, 80, 60, 'stark übertrieben');
});
/** Zahlenstrahl mit Messwerten in Hundertstel; Klammer vom kleinsten zum grössten. */
export const strahl = (w: number[], text: string, tol?: [number, string]): Bild => bild(tol ? 200 : 150, 'Messwerte auf dem Zahlenstrahl', (s) => {
  const lo = Math.min(...w), hi = Math.max(...w), k = Math.min(70, 480 / Math.max(1, hi - lo, tol?.[0] ?? 0)), x = (v: number) => 90 + (v - lo) * k, u = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + (Math.abs(v) / 100).toFixed(2).replace('.', ',');
  linie(s, 60, 90, 610, 90, 1.6);
  [...new Set(w)].sort((a, b) => a - b).forEach((v, i, q) => { linie(s, x(v), 84, x(v), 96, 1.4); s.append(el('circle', { cx: x(v), cy: 90, r: 7, fill: v === lo || v === hi ? C.V : C.L })); if (i === 0 || i === q.length - 1) mitte(s, x(v), 122, u(v), { fill: C.V, 'font-weight': 600 }); });
  linie(s, x(lo), 46, x(lo), 80); linie(s, x(hi), 46, x(hi), 80); masslinie(s, x(lo), 54, x(hi), 54); mitte(s, Math.max(70, (x(lo) + x(hi)) / 2), 38, text, { 'font-weight': 700 });
  if (tol) { s.append(el('rect', { x: x(lo), y: 140, width: tol[0] * k, height: 22, fill: C.M, 'fill-opacity': 0.35, stroke: C.M })); wort(s, x(lo), 184, tol[1], { fill: C.M }); }
});
/** Sollort, Istort und Zone; Abweichungen in µm. */
export const posBild = (dx: number, dy: number, t: number, o: { dreieck?: boolean; r?: string; zone?: string } = {}): Bild => bild(280, 'Sollort und Istort vergrössert', (s) => {
  const R = Math.hypot(dx, dy), k = 105 / Math.max(R, o.zone ? t / 2 : 0), cx = 300, cy = 140, x = cx + dx * k, y = cy - dy * k;
  if (o.zone) { s.append(el('circle', { cx, cy, r: (t / 2) * k, fill: '#f8d9c4', 'fill-opacity': 0.7, stroke: C.V, 'stroke-width': 2 })); wort(s, 430, 40, o.zone, { fill: C.V, 'font-weight': 600 }); }
  achse(s, cx - 120, cy, cx + 120, cy); achse(s, cx, cy - 120, cx, cy + 120);
  const v = (n: number) => (n < 0 ? '−' : '+') + (Math.abs(n) / 1000).toFixed(3).replace('.', ',');
  if (o.dreieck) {
    linie(s, cx, cy, x, cy, 3.4, { stroke: C.L }); linie(s, x, cy, x, y, 3.4, { stroke: C.M });
    wort(s, 16, 40, `Δx = ${v(dx)}`, { fill: C.L, 'font-weight': 600 }); wort(s, 16, 66, `Δy = ${v(dy)}`, { fill: C.M, 'font-weight': 600 });
  }
  if (o.r) { linie(s, cx, cy, x, y, 3.4, { stroke: C.R }); wort(s, 16, 92, `r = ${o.r}`, { fill: C.R, 'font-weight': 600 }); }
  s.append(el('circle', { cx, cy, r: 6, fill: C.INK }), el('circle', { cx: x, cy: y, r: 8, fill: rot }));
  s.append(el('circle', { cx: 440, cy: 232, r: 6, fill: C.INK }), el('circle', { cx: 440, cy: 258, r: 8, fill: rot })); wort(s, 456, 238, 'Sollort'); wort(s, 456, 264, 'Istort');
});
export { C, achse, bezug, bild, el, hinweislinie, indikator, kante, linie, paar, schraffur, strich, symbol, txt, wort, type Bild, type S };
