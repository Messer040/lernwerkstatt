// Bausteine für die Bild-Erklärungen Zeichnungsgrundlagen: Tabellen, Szenen zu jeder Linienanwendung, Blätter und Teilungen.
// Linien nach TB S. 68 und Normen-Auszug S. 40–41, Muster aus bilder.ts (strichmuster). Alles eigene Motive.
import { C, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';
import { bild, massS, massW, schraffur, wort, type S } from '../bemassung/erklaerung-bilder';
import { linie, strichmuster } from './bilder';
import { FORMATE, LINIEN, type FormatId, type LinieId } from './daten';

export { bild, feld, kante, massS, massW, nr, paar, pfeil, ring, schraffur, strich, wort, zahl, type S } from '../bemassung/erklaerung-bilder';

export const ROT = '#d32f2f', TON = '#fff3bf', TONRAND = '#e0b400';
type A = Record<string, string | number>;

export const kasten = (s: S, x: number, y: number, w: number, h: number, fill = '#fff', o: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
export const mitte = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': 18, ...o });

/** Tabelle: Kopf grau, Zeilen `an` gelb. xs = Textanfang jeder Spalte. */
export const tabelle = (titel: string, kopf: string[], zeilen: string[][], xs: number[], an: number[] = [], zh = 38): Bild => bild(54 + zeilen.length * zh, titel, (s) => {
  kopf.forEach((k, j) => txt(s, xs[j], 30, k, { 'font-size': 17, 'font-weight': 700, fill: C.GRAU }));
  line(s, 12, 42, 628, 42, { stroke: C.GRAU, 'stroke-width': 1.5 });
  zeilen.forEach((z, i) => {
    const y = 44 + i * zh, da = an.includes(i);
    if (da) s.append(el('rect', { x: 12, y: y + 1, width: 616, height: zh - 2, rx: 5, fill: TON, stroke: TONRAND, 'stroke-width': 1.5 }));
    z.forEach((t, j) => txt(s, xs[j], y + zh / 2 + 6, t, { 'font-size': 18, 'font-weight': da ? 700 : 400 }));
  });
});

/** Haken (gut) oder Kreuz. */
export const marke = (s: S, x: number, y: number, gut: boolean) => s.append(el('path', {
  d: gut ? `M${x - 9},${y} L${x - 3},${y + 7} L${x + 10},${y - 8}` : `M${x - 8},${y - 8} L${x + 8},${y + 8} M${x + 8},${y - 8} L${x - 8},${y + 8}`,
  fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 4, 'stroke-linecap': 'round',
}));

// ================================================================= Linien im Einsatz
/** Pfad mit einer Linienart. an: gelb unterlegt. */
export const zug = (s: S, id: LinieId, d: string, an = false, ds = 1.2) => {
  const w = LINIEN[id].breit ? 2 * ds : ds, m = LINIEN[id].muster, dash = strichmuster(m, w, 2.4);
  if (an) s.append(el('path', { d, fill: 'none', stroke: '#ffe27a', 'stroke-width': 13, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}), ...(m === 'punkt' ? { 'stroke-linecap': 'round' } : {}) }));
};
const rund = (x: number, y: number, r: number) => `M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y}`;
const block = 'M180,60 H460 V150 H180 Z';
const flaeche = (s: S, d: string, fill = '#eef2f7') => s.append(el('path', { d, fill, stroke: 'none' }));
/** Hebel um den Drehpunkt (230,150), Winkel w in Grad. */
const hebel = (w: number) => {
  const a = (w * Math.PI) / 180, P = (x: number, y: number) => `${(230 + x * Math.cos(a) + y * Math.sin(a)).toFixed(1)},${(150 - x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`;
  return `M${P(0, -20)} L${P(180, -12)} A12,12 0 0 1 ${P(180, 12)} L${P(0, 20)} A20,20 0 0 1 ${P(0, -20)} Z`;
};
const gewinde = (s: S, was: 'grund' | 'spitze') => {
  flaeche(s, 'M170,45 H205 V165 H170 Z M205,70 H452 L460,78 V132 L452,140 H205 Z');
  zug(s, '01.2', 'M170,45 H205 V165 H170 Z'); zug(s, '01.2', 'M205,70 H290 M205,140 H290 M290,70 V140 M452,70 L460,78 V132 L452,140 V70');
  zug(s, '01.2', 'M290,70 H452 M290,140 H452', was === 'spitze'); zug(s, '01.1', 'M290,78 H460 M290,132 H460', was === 'grund');
  mittellinie(s, 155, 105, 476, 105);
};
/** Zu jeder Anwendung aus ANW (aufgaben.ts) ein kleines Bild, die gemeinte Linie gelb unterlegt. Zeichenfläche 640 × 200. */
const SZENE: Record<string, (s: S) => void> = {
  'sichtbare Kanten': (s) => { const d = 'M180,150 V50 H320 V100 H460 V150 Z'; flaeche(s, d); zug(s, '01.2', d, true); },
  'verdeckte Kanten': (s) => { flaeche(s, block); zug(s, '02.1', 'M290,60 V150 M350,60 V150', true); zug(s, '01.2', block); mittellinie(s, 320, 44, 320, 166); },
  'verdeckte Umrisse': (s) => { flaeche(s, block); zug(s, '02.1', 'M250,82 H390 V128 H250 Z', true); zug(s, '01.2', block); wort(s, 320, 186, 'Tasche auf der Rückseite', { 'text-anchor': 'middle' }); },
  Mittellinien: (s) => { flaeche(s, block); zug(s, '01.2', block); zug(s, '04.1', 'M160,105 H480', true); wort(s, 320, 186, 'Bolzen von der Seite', { 'text-anchor': 'middle' }); },
  Symmetrielinien: (s) => { const d = 'M190,150 L230,50 H290 V95 H350 V50 H410 L450,150 Z'; flaeche(s, d); zug(s, '01.2', d); zug(s, '04.1', 'M320,30 V172', true); },
  Masslinien: (s) => { const d = 'M180,90 H460 V160 H180 Z'; flaeche(s, d); s.append(el('path', { d: 'M180,50 H460', stroke: '#ffe27a', 'stroke-width': 13 })); zug(s, '01.2', d); massW(s, 180, 460, 50, '80', 90); },
  Schraffuren: (s) => {
    const h = schraffur(s);
    for (const y of [45, 125]) { flaeche(s, `M180,${y} H460 V${y + 40} H180 Z`, TON); s.append(el('rect', { x: 180, y, width: 280, height: 40, fill: h, style: 'mix-blend-mode:multiply' })); zug(s, '01.2', `M180,${y} H460 V${y + 40} H180 Z`); }
    zug(s, '01.2', 'M180,85 V125 M460,85 V125'); mittellinie(s, 162, 105, 478, 105); wort(s, 320, 188, 'Hülse im Schnitt', { 'text-anchor': 'middle' });
  },
  Lochkreise: (s) => {
    s.append(el('circle', { cx: 320, cy: 100, r: 88, fill: '#eef2f7' })); zug(s, '01.2', rund(320, 100, 88)); zug(s, '04.1', rund(320, 100, 60), true);
    s.append(el('circle', { cx: 320, cy: 100, r: 26, fill: '#fff' })); zug(s, '01.2', rund(320, 100, 26));
    for (let i = 0; i < 6; i++) { const x = 320 + 60 * Math.cos((i * Math.PI) / 3 + 0.52), y = 100 + 60 * Math.sin((i * Math.PI) / 3 + 0.52); s.append(el('circle', { cx: x, cy: y, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 })); }
  },
  'Teilkreise bei Verzahnungen': (s) => {
    s.append(el('circle', { cx: 320, cy: 100, r: 88, fill: '#eef2f7' })); zug(s, '01.2', rund(320, 100, 88)); zug(s, '04.1', rund(320, 100, 74), true);
    s.append(el('circle', { cx: 320, cy: 100, r: 26, fill: '#fff' })); zug(s, '01.2', rund(320, 100, 26)); mittellinie(s, 280, 100, 360, 100); mittellinie(s, 320, 60, 320, 140);
    wort(s, 430, 60, 'Zahnrad'); wort(s, 430, 84, 'vereinfacht');
  },
  Gewindegrund: (s) => gewinde(s, 'grund'),
  Gewindespitzen: (s) => gewinde(s, 'spitze'),
  'Umrisse benachbarter Teile': (s) => {
    zug(s, '05.1', 'M140,130 V178 H500 V130 Z', true); flaeche(s, 'M240,45 H400 V130 H240 Z'); zug(s, '01.2', 'M240,45 H400 V130 H240 Z');
    wort(s, 320, 94, 'Teil', { 'text-anchor': 'middle' }); wort(s, 320, 164, 'Tisch', { 'text-anchor': 'middle' });
  },
  'Endstellungen beweglicher Teile': (s) => {
    zug(s, '05.1', hebel(38), true); s.append(el('path', { d: hebel(0), fill: '#eef2f7' })); zug(s, '01.2', hebel(0));
    s.append(el('circle', { cx: 230, cy: 150, r: 8, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
    wort(s, 430, 156, 'gezeichnete Lage'); wort(s, 392, 40, 'Endstellung');
  },
  'Kennzeichnung von Schnittebenen': (s) => {
    flaeche(s, block); zug(s, '01.2', block); s.append(el('circle', { cx: 320, cy: 105, r: 26, fill: '#fff' })); zug(s, '01.2', rund(320, 105, 26));
    zug(s, '04.2', 'M130,105 H510', true);
    for (const x of [136, 504]) { line(s, x, 158, x, 107, { 'stroke-width': 2.4, 'marker-end': ref(s, 'D') }); mitte(s, x + (x < 320 ? -20 : 20), 150, 'A', { 'font-size': 22, 'font-weight': 700 }); }
  },
  'Hinweis- und Bezugslinien': (s) => {
    const d = 'M150,70 H380 V160 H150 Z'; flaeche(s, d); zug(s, '01.2', d); zug(s, '01.1', 'M300,115 L420,50 H540', true);
    s.append(el('circle', { cx: 300, cy: 115, r: 3.6, fill: C.INK })); mitte(s, 482, 38, 'gehärtet');
  },
  Schwerlinien: (s) => {
    const d = 'M130,55 H510 V145 H130 Z'; flaeche(s, d); zug(s, '01.2', d); zug(s, '01.2', 'M130,134 H510'); zug(s, '05.1', 'M112,112 H528', true);
    wort(s, 320, 182, 'Winkelprofil von der Seite', { 'text-anchor': 'middle' });
  },
  'Lichtkanten bei Durchdringungen': (s) => {
    const d = 'M150,100 H262 Q280,100 280,82 V25 H360 V82 Q360,100 378,100 H490 V170 H150 Z'; flaeche(s, d); zug(s, '01.2', d);
    zug(s, '01.1', 'M276,106 Q320,130 364,106', true); wort(s, 394, 62, 'gerundeter Übergang');
  },
  'Bereiche, in denen Wärmebehandlung nicht zulässig ist': (s) => {
    const d = 'M150,70 H490 V150 H150 Z'; flaeche(s, d); zug(s, '01.2', d); mittellinie(s, 134, 110, 506, 110); zug(s, 'punkt', 'M330,56 H484', true, 1.6);
    wort(s, 330, 38, 'hier nicht härten');
  },
};
/** Szene zu einer Anwendung. name: darunter Linie vergrössert mit Benennung. */
export const szene = (a: string, name?: LinieId): Bild => bild(name ? 252 : 204, `Anwendung: ${a}`, (s) => {
  const z = SZENE[a]; if (!z) throw new Error(`Szene fehlt: ${a}`);
  z(s); if (name) probe(s, name, 230);
});
const probe = (s: S, id: LinieId, y: number) => {
  s.append(el('rect', { x: 8, y: y - 20, width: 624, height: 40, rx: 6, fill: TON, stroke: TONRAND, 'stroke-width': 1.5 }));
  linie(s, id, 24, y, 268, y, { ds: 1.9 }); txt(s, 290, y + 6, LINIEN[id].name, { 'font-size': 19, 'font-weight': 700 });
};
/** Linienart gross unter ein bestehendes Bild. */
export const mitProbe = (b: Bild, id: LinieId): Bild => () => {
  const s = b(), h = Number(s.getAttribute('viewBox')!.split(/\s+/)[3]);
  s.setAttribute('viewBox', `0 0 640 ${h + 48}`); if (s.dataset.blatt) s.dataset.blatt = `640 ${h + 48}`;
  s.append(el('rect', { x: 0, y: h, width: 640, height: 48, fill: '#fff' })); probe(s, id, h + 22); return s;
};
/** Linien untereinander mit Nummern. namen: diese Stellen (0 …) mit Benennung, an: diese gelb. */
export const linien = (ids: LinieId[], o: { namen?: number[]; an?: number[]; nummern?: boolean } = {}): Bild => bild(14 + ids.length * 50, 'Linienarten vergrössert', (s) => ids.forEach((id, i) => {
  const y = 32 + i * 50, x0 = o.nummern === false ? 24 : 62;
  if (o.an?.includes(i)) s.append(el('rect', { x: 8, y: y - 23, width: 624, height: 46, rx: 6, fill: TON, stroke: TONRAND, 'stroke-width': 1.5 }));
  linie(s, id, x0, y, 330, y, { ds: 2.5 });
  if (o.nummern !== false) { s.append(el('circle', { cx: 32, cy: y, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 })); mitte(s, 32, y + 6, String(i + 1), { 'font-size': 17, 'font-weight': 700, fill: C.L }); }
  if (o.namen?.includes(i)) txt(s, 348, y + 6, LINIEN[id].name, { 'font-size': 18, 'font-weight': 700 });
}));

/** Kurzwissen pro Linienart: Muster, Merkhilfe zur Anwendung, Unterschied zur nächsten Verwandten. */
export const LI: Record<LinieId, { muster: string; regel: string; gegen: string }> = {
  '01.1': { muster: 'durchgezogen und dünn', regel: 'Alles, was nur hilft und keine Kante ist, zeichnet man dünn und durchgezogen', gegen: 'Die breite Volllinie gehört den sichtbaren Kanten' },
  freihand: { muster: 'eine dünne, unregelmässige Welle', regel: 'Mit ihr bricht man von Hand eine Ansicht oder einen Schnitt ab', gegen: 'Die Zickzacklinie hat gerade Stücke mit Zacken, sie ist für das CAD' },
  zickzack: { muster: 'dünn und gerade, mit einzelnen Zacken', regel: 'Mit ihr bricht man am CAD eine Ansicht oder einen Schnitt ab', gegen: 'Die Freihandlinie ist eine Welle ohne gerade Stücke' },
  '01.2': { muster: 'durchgezogen und dick', regel: 'Was man am Teil wirklich sieht, zeichnet man dick und durchgezogen', gegen: 'Die schmale Volllinie ist für Masse, Schraffur und Hinweise' },
  '02.1': { muster: 'nur Striche, dünn', regel: 'Was hinter Material liegt, sieht man nicht. Man zeichnet es dünn gestrichelt', gegen: 'Die breite Strichlinie markiert Bereiche mit zulässiger Oberflächenbehandlung' },
  '02.2': { muster: 'nur Striche, dick', regel: 'Sie markiert Bereiche, in denen eine Oberflächenbehandlung zulässig ist', gegen: 'Die schmale Strichlinie ist für verdeckte Kanten' },
  '04.1': { muster: 'langer Strich, ein Punkt, dünn', regel: 'Mitten und Kreise durch Mitten zeichnet man mit Strich und Punkt', gegen: 'Die breite Strich-Punktlinie zeigt Schnittebenen' },
  '04.2': { muster: 'langer Strich, ein Punkt, dick', regel: 'Sie zeigt, wo man schneidet oder wo eine Behandlung verlangt ist', gegen: 'Die schmale Strich-Punktlinie ist für Mitten' },
  '05.1': { muster: 'langer Strich, zwei Punkte, dünn', regel: 'Was nicht zum Teil selbst gehört oder nur eine zweite Lage zeigt, bekommt zwei Punkte', gegen: 'Mit nur einem Punkt ist es die Linie für Mitten' },
  punkt: { muster: 'nur Punkte, dick', regel: 'Sie markiert Bereiche, die nicht wärmebehandelt werden dürfen', gegen: 'Die breite Strichlinie sagt das Gegenteil: Dort ist die Behandlung zulässig' },
};

// ================================================================= Blätter
export const F = (n: number) => FORMATE[`A${n}` as FormatId];
/** Blatt A n quer, aus zwei Hälften A n+1. k, l, halb: Masszahlen (weglassen = kein Mass). */
export const zweiHaelften = (n: number, o: { k?: string; l?: string; halb?: string; an?: 'ganz' | 'halb' } = {}): Bild => bild(396, `A${n} aus zwei Hälften`, (s) => {
  const w = 424, h = w / Math.SQRT2, x = 110, y = 70;
  kasten(s, x, y, w, h, o.an === 'ganz' ? TON : '#fff'); kasten(s, x, y, w / 2, h, o.an === 'halb' ? TON : 'none', { 'stroke-width': 1.2 });
  mitte(s, x + w / 4, y + h / 2 + 10, `A${n + 1}`, { 'font-size': 30, 'font-weight': 700, fill: C.GRAU }); mitte(s, x + (3 * w) / 4, y + h / 2 + 10, `A${n + 1}`, { 'font-size': 30, 'font-weight': 700, fill: C.GRAU });
  txt(s, x + w + 14, y + 26, `A${n}`, { 'font-size': 26, 'font-weight': 700 });
  if (o.l) massW(s, x, x + w, 34, o.l, y); if (o.k) massS(s, y, y + h, 66, o.k, x); // Hälfte: kurze Seite unten
  if (o.halb) { line(s, x, y + h, x, y + h + 9); line(s, x + w / 2, y + h, x + w / 2, y + h + 9); wort(s, x + w / 4, y + h + 22, o.halb, { 'text-anchor': 'middle', fill: C.L }); }
});
/** Blätter massstäblich an der gemeinsamen Ecke links unten (hoch). an: gelb. */
export const stapel = (ns: number[], o: { an?: number; frage?: number; masse?: number[] } = {}): Bild => bild(400, 'Formate im Vergleich', (s) => {
  const max = Math.min(...ns), k = 340 / F(max).l, x0 = 140, y0 = 385;
  [...ns].sort((a, b) => a - b).forEach((n) => {
    const w = F(n).k * k, h = F(n).l * k;
    kasten(s, x0, y0 - h, w, h, o.an === n ? TON : '#fff'); txt(s, x0 + w - 8, y0 - h + 26, o.frage === n ? '?' : `A${n}`, { 'text-anchor': 'end', 'font-size': 20, 'font-weight': 700, ...(o.frage === n ? { fill: C.L } : {}) });
  });
  (o.masse ?? []).forEach((n, i) => txt(s, 410, 90 + i * 40, `${o.frage === n ? '?' : `A${n}`}: ${F(n).k} × ${F(n).l}`, { 'font-size': 22, fill: C.L, 'font-weight': o.an === n ? 700 : 400 }));
});
/** Blatt mit Zeichenfläche: A4 hoch, sonst quer. Masse nur der Zeichenfläche oder auch des Blattes. */
export const rand = (n: number, o: { blatt?: boolean; name?: string; an?: boolean } = {}): Bild => bild(390, `Zeichenfläche und Blatt`, (s) => {
  const f = F(n), hoch = n === 4, B = hoch ? f.k : f.l, H = hoch ? f.l : f.k, b = hoch ? f.zk! : f.zl!, h = hoch ? f.zl! : f.zk!;
  const k = Math.min(400 / B, 250 / H), x = 320 - (B * k) / 2, y = 66, l = x + (B - b) * k * 0.66, t = y + ((H - h) * k) / 2;
  kasten(s, x, y, B * k, H * k, o.an ? TON : '#f3f5f7', { stroke: C.GRAU, 'stroke-width': 1.2 }); kasten(s, l, t, b * k, h * k, '#fff', { 'stroke-width': 2.6 });
  mitte(s, l + (b * k) / 2, t + (h * k) / 2 - 8, 'Zeichenfläche', { fill: C.GRAU }); mitte(s, l + (b * k) / 2, t + (h * k) / 2 + 18, `${f.zk} × ${f.zl}`, { fill: C.L, 'font-weight': 700, 'font-size': 20 });
  if (o.blatt) { massW(s, x, x + B * k, 34, String(B), y); massS(s, y, y + H * k, x - 34, String(H), x); }
  if (o.name) mitte(s, 320, y + H * k + 36, o.name, { 'font-size': 22, 'font-weight': 700 });
});
/** Blatt A n quer, s-mal halbiert. */
export const gitter = (n: number, st: number, o: { an?: number; text?: string } = {}): Bild => bild(358, `A${n} geteilt`, (s) => {
  const w = 424, h = w / Math.SQRT2, x = 108, y = 18;
  let c = 1, r = 1, a = w, b = h; for (let i = 0; i < st; i++) if (a >= b) { c *= 2; a /= 2; } else { r *= 2; b /= 2; }
  for (let i = 0; i < c * r; i++) kasten(s, x + (i % c) * a, y + Math.floor(i / c) * b, a, b, i < (o.an ?? 0) ? TON : '#fff', { 'stroke-width': 1.5 });
  kasten(s, x, y, w, h, 'none', { 'stroke-width': 2.6 }); mitte(s, 320, 346, o.text ?? `A${n}`, { 'font-size': 20, 'font-weight': 700 });
});
