// Bilder «Werkstückelemente» (P50): eigene Zeichnungen im weissen Normstil.
// Bausteine (Kantensymbol, Zentrierbohrung, Freistich, Butzen, Neigung) in core/draw/werkstueck.ts.
// Breite Linie = sichtbare Kante, schmale Linie = Mass-, Hinweis- und Hilfslinien. Masse blau.
import { C, LB, blatt, el, gross, line, massH, massV, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';
import {
  WS, butzenAngabe, freistichDetail, freistichVereinfacht, hinweis, kantenSymbol, neigungSymbol, sammelangabe,
  textBreite, zentrierAngabe, zentrierSchnitt, type KantenOpt, type ZbArt,
} from '../../../core/draw/werkstueck';
import type { Fs, Zb } from './tabellen';

type S = SVGSVGElement;
const B = LB.breit;
const pfad = (s: S, d: string, o: Record<string, string | number> = {}) =>
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round', ...o }));
const blau = { 'font-size': WS, fill: C.L, 'font-weight': 600 };
const grau = { 'font-size': 21, fill: C.GRAU };

function schraffur(s: S, w = 10): string {
  const id = `${s.getAttribute('data-mid')}we${w}`;
  if (!s.querySelector(`#${id}`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: w, height: w, patternTransform: 'rotate(45)' },
      el('rect', { width: w, height: w, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: w, stroke: C.INK, 'stroke-width': 0.9 })));
  }
  return `url(#${id})`;
}

/** Nummer im Kreis (Positionsmarke) */
export function marke(s: S, x: number, y: number, n: string | number) {
  s.append(el('circle', { cx: x, cy: y, r: 17, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
  txt(s, x, y + 8, String(n), { ...blau, 'text-anchor': 'middle' });
}

// ---------------------------------------------------------------- Werkstückkanten
/**
 * Bauteil mit Kantenangabe. aussen: Block, Pfeil auf die obere rechte Aussenkante.
 * innen: Absatz an einem Block (prismatisch, darum ohne Mittellinie), Pfeil in die Innenkante. Optional zweite Angabe (z. B. für Aufgaben mit zwei Kanten).
 */
export function kanteBild(kante: 'aussen' | 'innen', opt: KantenOpt, titel = 'Kantenangabe'): S {
  const s = blatt(250, titel);
  if (kante === 'aussen') {
    pfad(s, 'M170,110 L380,110 L380,210 L170,210 Z');
    mittellinie(s, 150, 160, 400, 160);
    kantenSymbol(s, 380, 110, { lang: 48, ...opt });
  } else {
    pfad(s, 'M140,90 L290,90 L290,160 L460,160 L460,210 L140,210 Z');
    kantenSymbol(s, 290, 160, { lang: 52, ...opt });
  }
  return gross(s, 21);
}

/** Flaches Blechteil in einer Ansicht. 1: Kantenangabe mit Kreis (rund um die Kontur), 2: Angabe nur im Bereich b (breite Strichpunktlinie), NA S. 230. */
export function kanteBereich(a: string, c: string, b: number): S {
  const s = blatt(330, 'Kantenangaben an einem flachen Teil');
  pfad(s, 'M130,130 L420,130 A70,70 0 0 1 420,270 L130,270 Z');
  mittellinie(s, 110, 200, 510, 200);
  s.append(el('circle', { cx: 420, cy: 200, r: 26, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
  mittellinie(s, 420, 160, 420, 240);
  // 1 rund um die Kontur
  kantenSymbol(s, 469, 150, { a1: a, ringsum: true, lang: 46 });
  marke(s, 600, 70, 1);
  // 2 begrenzter Bereich: breite Strichpunktlinie neben der Kante, Länge bemasst
  const x1 = 170, x2 = 290, y = 122;
  s.append(el('line', { x1, y1: y, x2, y2: y, stroke: C.INK, 'stroke-width': 2.6, 'stroke-dasharray': strichpunkt(x2 - x1, { d: LB.breit }) }));
  kantenSymbol(s, 250, y - 2, { a1: c, lang: 44 });
  marke(s, 368, 60, 2);
  massH(s, x1, x2, 40, String(b), 118);
  return s;
}

export type Zustand = 'grat' | 'abtrag' | 'uebergang' | 'scharf';
/** Kantenzustand im Schnitt (gross), ideal-geometrische Form schmal gestrichelt. */
export function zustandBild(kante: 'aussen' | 'innen', z: Zustand): S {
  const s = blatt(270, 'Kantenzustand');
  const h = schraffur(s);
  if (kante === 'aussen') {
    // Material links unten, Ecke bei (330, 110)
    const k = {
      grat: 'M150,110 L310,110 Q324,106 338,70 Q346,98 340,122 L330,134 L330,240',
      abtrag: 'M150,110 L284,110 Q328,112 330,156 L330,240',
      scharf: 'M150,110 L330,110 L330,240',
      uebergang: 'M150,110 L330,110 L330,240',
    }[z];
    s.append(el('path', { d: `${k} L150,240 Z`, fill: h, stroke: 'none' }));
    pfad(s, k);
    if (z !== 'scharf') pfad(s, 'M240,110 L330,110 L330,200', { stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
  } else {
    // Material: senkrechte Wand links (x < 300) und Boden unten (y > 170); Innenkante bei (300, 170)
    const k = {
      uebergang: 'M300,40 L300,126 Q302,168 344,170 L480,170',
      abtrag: 'M300,40 L300,142 A28,28 0 1 0 328,170 L480,170',
      scharf: 'M300,40 L300,170 L480,170',
      grat: 'M300,40 L300,170 L480,170',
    }[z];
    s.append(el('path', { d: `${k} L480,250 L160,250 L160,40 Z`, fill: h, stroke: 'none' }));
    pfad(s, k);
    if (z !== 'scharf') pfad(s, 'M300,80 L300,170 L390,170', { stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
  }
  txt(s, 600, 34, 'gestrichelt: ideale Form', { ...grau, 'text-anchor': 'end' });
  return gross(s, 21);
}

/** Sammelangabe neben einem Schriftfeld-Ausschnitt. */
export function sammelBild(art: 'alle' | 'aussen' | 'innen', a1: string, ausnahme?: boolean | KantenOpt): S {
  const s = blatt(220, 'Sammelangabe Werkstückkanten');
  // Schriftfeld-Ausschnitt rechts unten
  s.append(el('rect', { x: 300, y: 136, width: 320, height: 70, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  line(s, 300, 171, 620, 171); line(s, 462, 136, 462, 206);
  txt(s, 308, 162, 'Massstab 1:1', grau); txt(s, 470, 162, 'Werkstoff', grau);
  txt(s, 308, 197, 'Benennung', grau); txt(s, 470, 197, 'Blatt 1', grau);
  sammelangabe(s, art === 'alle' ? 180 : 170, 120, art, a1, { ausnahme });
  return gross(s, 21);
}

// ---------------------------------------------------------------- Zentrierbohrung
/** Wellenende mit Zeichnungsangabe (wie NA Tab. 224/2). */
export function zbAngabeBild(art: ZbArt, text: string): S {
  const s = blatt(200, 'Zentrierbohrung: Zeichnungsangabe');
  const xf = 300, ya = 110;
  pfad(s, `M${xf - 170},60 L${xf},60 L${xf},160 L${xf - 170},160`);
  pfad(s, `M${xf - 170},60 C${xf - 180},85 ${xf - 160},100 ${xf - 170},110 S${xf - 162},140 ${xf - 170},160`, { 'stroke-width': LB.schmal });
  mittellinie(s, xf - 190, ya, art === 'darf' ? xf + 14 : xf, ya);
  zentrierAngabe(s, xf, ya, art, text);
  return gross(s, 21);
}

/** Zentrierbohrung im Schnitt mit Formbuchstaben und Massbuchstaben wie NA Fig. 224/1–3. */
export function zbSchnittBild(form: 'A' | 'B' | 'R', z: Zb, o: { mitWerten?: boolean; zeigeForm?: boolean } = {}): S {
  const s = blatt(300, `Zentrierbohrung Form ${form}`);
  const k = Math.min(140 / (form === 'B' ? z.d3 : z.d2), 220 / (form === 'B' ? z.t2 : z.t1));
  const xf = 330, ya = 140, R = 105;
  const zm = { d1: z.d1, d2: z.d2, d3: z.d3, t: form === 'B' ? z.t2 : z.t1, b: z.b };
  const g = zentrierSchnitt(s, { form, xf, ya, k, z: zm, R, xl: 130 });
  mittellinie(s, 110, ya, xf + 30, ya);
  const v = (x: number) => (o.mitWerten ? String(x).replace('.', ',') : '');
  massV(s, ya - g.r2, ya + g.r2, xf + 50, `⌀d₂${o.mitWerten ? ' = ' + v(z.d2) : ''}`, xf);
  if (form === 'B') massV(s, ya - g.r3, ya + g.r3, xf + 92, `⌀d₃${o.mitWerten ? ' = ' + v(z.d3) : ''}`, xf);
  const tl = form === 'B' ? 't₂' : 't₁';
  massH(s, g.xT, xf, ya + R + 30, `${tl}${o.mitWerten ? ' = ' + v(zm.t) : ''}`, ya + g.r1, ya + R);
  // d₁ als Masslinie in der Bohrung (wie NA Fig. 224/1)
  // Zahl links der Masslinie: bei kurzer Bohrung die Masslinie nach rechts schieben. Mittellinie hinter der Zahl unterbrochen
  const xd = Math.max((g.xT + g.xKegel) / 2, Math.min(g.xT + 30, g.xKegel - 5));
  massV(s, ya - g.r1, ya + g.r1, xd, `⌀d₁${o.mitWerten ? ' = ' + v(z.d1) : ''}`, xd);
  for (const [a, w] of Object.entries({ 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' })) s.lastElementChild!.setAttribute(a, String(w));
  if (o.zeigeForm) txt(s, 130, 290, form === 'A' ? 'Form A' : form === 'B' ? 'Form B' : 'Form R', { 'font-size': WS, fill: C.INK, 'font-weight': 600 });
  return gross(s, 21);
}

// ---------------------------------------------------------------- Freistich
/** Ausführlicher Freistich (Einzelheit) mit Buchstaben r, t₁, f (und t₂ bei Form F). Beschriftung im freien Raum. */
export function fsDetailBild(form: 'E' | 'F', x: Fs, o: { werte?: boolean; zeigeForm?: boolean } = {}): S {
  const s = blatt(300, `Freistich Form ${form}`);
  const ox = 210, oy = 200, H = 130;
  // Form F: ganze Höhe g muss Platz haben, sonst stimmt die Neigung 8° in der Planfläche nicht
  const k = Math.min(75, 300 / (x.f + x.t2 + 1), 95 / x.r, form === 'F' ? (H - 14) / x.g : 75);
  const p = freistichDetail(s, form, ox, oy, k, { r: x.r, t1: x.t1, f: x.f, t2: x.t2, g: x.g }, { H, xl: ox - 120, xe: Math.max(p0(ox, x, k) + 150, 560), tief: 80 });
  const w = (n: number) => (o.werte ? ' = ' + String(n).replace('.', ',') : '');
  massH(s, ox, p.xRampe, 40, '', oy - H, oy);
  txt(s, (ox + p.xRampe) / 2, 32, `f${w(x.f)}`, { ...blau, 'text-anchor': 'middle' });
  // Pfeil auf die Mitte des flachen Grunds (zwischen Radius und 15°-Auslauf)
  const xm = (p.xBund + x.r * k + p.xRampe - (x.t1 * k) / Math.tan(Math.PI / 12)) / 2;
  hinweis(s, xm, p.yGrund, p.xRampe + 40, oy - 45, `t₁${w(x.t1)}`, { farbe: C.L });
  const a = Math.PI / 4, cx = p.xBund + x.r * k, cy = p.yGrund - x.r * k;
  hinweis(s, cx - x.r * k * Math.cos(a), cy + x.r * k * Math.sin(a), ox + 36, oy - 95, `r${w(x.r)}`, { farbe: C.L });
  txt(s, Math.max(p.xRampe + 70, 520), oy - 8, '15°', grau);
  if (form === 'F') hinweis(s, p.xBund + 1, oy - (x.r - x.t1) * k, ox - 40, 30, `t₂${w(x.t2)}`, { links: true, farbe: C.L });
  if (o.zeigeForm) txt(s, 620, 290, `Form ${form}`, { 'font-size': WS, fill: C.INK, 'font-weight': 600, 'text-anchor': 'end' });
  return gross(s, 21);
}
const p0 = (ox: number, x: Fs, k: number) => ox + x.f * k;

/** Welle oder Bohrung mit vereinfacht angegebenem Freistich (NA 2022 Fig. 69/3–4): Volllinie am Ende des Freistichs, der Pfeil zeigt darauf. */
export function fsVereinfachtBild(text: string, o: { bohrung?: boolean } = {}): S {
  const s = blatt(230, o.bohrung ? 'Bohrung mit Freistich' : 'Welle mit Freistich');
  if (!o.bohrung) {
    pfad(s, 'M130,70 L270,70 L270,95 L380,95 L380,185 L270,185 L270,210 L130,210');
    pfad(s, 'M130,70 C120,105 140,125 130,140 S140,180 130,210', { 'stroke-width': LB.schmal });
    mittellinie(s, 110, 140, 400, 140);
    line(s, 270, 95, 270, 185, { 'stroke-width': B });
    line(s, 286, 95, 286, 185, { 'stroke-width': B });
    freistichVereinfacht(s, 286, 116, text, { dx: 30, dy: 71 });
  } else {
    const h = schraffur(s);
    // Buchse im Schnitt: Bohrung mit Absatz (gross links, klein rechts)
    s.append(el('path', { d: 'M150,40 L400,40 L400,80 L290,80 L290,70 L150,70 Z', fill: h, stroke: 'none' }));
    s.append(el('path', { d: 'M150,210 L400,210 L400,170 L290,170 L290,180 L150,180 Z', fill: h, stroke: 'none' }));
    pfad(s, 'M150,40 L400,40 L400,210 L150,210 Z');
    pfad(s, 'M150,70 L290,70 L290,80 L400,80'); pfad(s, 'M150,180 L290,180 L290,170 L400,170');
    line(s, 290, 70, 290, 180, { 'stroke-width': B }); line(s, 150, 70, 150, 180, { 'stroke-width': B });
    mittellinie(s, 130, 125, 420, 125);
    line(s, 274, 70, 274, 180, { 'stroke-width': B });
    freistichVereinfacht(s, 274, 92, text, { dx: 30, dy: 62 });
  }
  return gross(s, 21);
}

// ---------------------------------------------------------------- Rändel
/** Gerändelter Bund: Typ A achsparallel, Typ B gekreuzt 30°. Optional Bezeichnung mit Hinweislinie. */
export type RaendelMuster = 'A' | 'B' | 'R' | 'L' | 'K' | 'leer';
export function raendelBild(typ: RaendelMuster, o: { bez?: string; d1?: string; b?: string } = {}): S {
  const s = blatt(280, `Rändel Typ ${typ}`);
  const x1 = 230, x2 = 390, y1 = 90, y2 = 230, c = 8, ya = (y1 + y2) / 2;
  pfad(s, `M120,120 L${x1},120 M${x2},120 L500,120 M120,200 L${x1},200 M${x2},200 L500,200`);
  pfad(s, `M${x1},${y1 + c} L${x1 + c},${y1} L${x2 - c},${y1} L${x2},${y1 + c} L${x2},${y2 - c} L${x2 - c},${y2} L${x1 + c},${y2} L${x1},${y2 - c} Z`);
  line(s, x1 + c, y1, x1 + c, y2, { 'stroke-width': B }); line(s, x2 - c, y1, x2 - c, y2, { 'stroke-width': B });
  const g = el('g', { 'clip-path': '' }) as SVGGElement;
  const id = `${s.getAttribute('data-mid')}rk`;
  s.querySelector('defs')!.append(el('clipPath', { id }, el('rect', { x: x1 + c, y: y1, width: x2 - x1 - 2 * c, height: y2 - y1 })));
  g.setAttribute('clip-path', `url(#${id})`);
  const ln = (a: number, b: number, c2: number, d: number) => g.append(el('line', { x1: a, y1: b, x2: c2, y2: d, stroke: C.INK, 'stroke-width': 0.9 }));
  if (typ === 'A' || typ === 'K') for (let y = y1 + 7; y < y2; y += 7) ln(x1 + c, y, x2 - c, y);
  if (typ === 'K') for (let x = x1 + c + 7; x < x2 - c; x += 7) ln(x, y1, x, y2);
  if (typ === 'B' || typ === 'R' || typ === 'L') {
    // Riefen unter 30° zur Achse (TB S. 92: Rechts-, Links-, Links-Rechtsrändel)
    const t = Math.tan(Math.PI / 6);
    for (let x = x1 + c - (y2 - y1) * t; x < x2 - c; x += 14) {
      if (typ !== 'L') ln(x, y1, x + (y2 - y1) * t, y2);
      if (typ !== 'R') ln(x, y2, x + (y2 - y1) * t, y1);
    }
  }
  s.append(g);
  pfad(s, `M120,120 C110,145 130,160 120,200`, { 'stroke-width': LB.schmal });
  pfad(s, `M500,120 C490,145 510,160 500,200`, { 'stroke-width': LB.schmal });
  mittellinie(s, 100, ya, 520, ya);
  if (o.d1) massV(s, y1, y2, 560, o.d1, x2);
  if (o.b) massH(s, x1, x2, 265, o.b, y2);
  if (o.bez) hinweis(s, x1 + 40, y1, x1 + 80, 40, o.bez);
  return gross(s, 21);
}

// ---------------------------------------------------------------- Butzen
/** Drehteil mit Butzen: Eintrag nach TB S. 89 (▷ ⌀d₂ × l). Optional Butzen sichtbar gezeichnet. */
export function butzenBild(text: string, o: { gezeichnet?: boolean } = {}): S {
  const s = blatt(200, 'Butzen an Drehteilen');
  const xf = 330, ya = 105;
  pfad(s, `M150,55 L${xf},55 L${xf},155 L150,155`);
  pfad(s, `M150,55 C140,80 160,95 150,105 S158,135 150,155`, { 'stroke-width': LB.schmal });
  mittellinie(s, 130, ya, xf + (o.gezeichnet ? 30 : 12), ya);
  if (o.gezeichnet) {
    s.append(el('rect', { x: xf, y: ya - 7, width: 8, height: 14, fill: 'none', stroke: C.INK, 'stroke-width': B }));
    hinweis(s, xf + 8, ya - 4, xf + 50, ya - 50, 'Butzen', { farbe: C.INK });
  } else butzenAngabe(s, xf, ya, text);
  return gross(s, 21);
}

// ---------------------------------------------------------------- Neigung
/** Keil mit Höhen H, h und Länge L (blau) und Neigungsangabe mit Symbol. Texte frei (z. B. «H = ?»). */
export function neigungBild(o: { H: string; h: string; L: string; angabe?: string; beta?: boolean }): S {
  const s = blatt(270, 'Keil mit Neigung');
  const x1 = 140, x2 = 470, yu = 200, yH = 70, yh = 130;
  pfad(s, `M${x1},${yu} L${x1},${yH} L${x2},${yh} L${x2},${yu} Z`);
  massV(s, yH, yu, x1 - 30, o.H, x1);
  massV(s, yh, yu, x2 + 40, o.h, x2);
  massH(s, x1, x2, yu + 40, o.L, yu);
  if (o.beta) {
    line(s, x1, yH, x1 + 130, yH, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
    const a = Math.atan2(yh - yH, x2 - x1);
    s.append(el('path', { d: `M${x1 + 110},${yH} A110,110 0 0 1 ${x1 + 110 * Math.cos(a)},${yH + 110 * Math.sin(a)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.6 }));
    txt(s, x1 + 118, yH + 20, 'β', { 'font-size': WS, fill: C.L, 'font-weight': 600 });
  }
  if (o.angabe) {
    // Bezugslinie parallel zur Grundfläche, Hinweislinie auf die geneigte Fläche (NA Fig. 222/2)
    const xm = x1 + (x2 - x1) * 0.62, ym = yH + (yh - yH) * 0.62;
    line(s, xm + 30, 32, xm, ym, { 'marker-end': ref(s, 'D') });
    line(s, xm + 30, 32, xm + 30 + 46 + textBreite(o.angabe), 32);
    neigungSymbol(s, xm + 36, 28);
    txt(s, xm + 74, 28, o.angabe, { 'font-size': WS, fill: C.INK });
  }
  return gross(s, 21);
}

// ---------------------------------------------------------------- Übersicht: Welle mit allen Elementen
/** Welle mit nummerierten Werkstückelementen: Zentrierangabe, Freistich, Rändel, Kantenangabe (Nummern per Parameter). */
export function welleElemente(nr: Record<'zb' | 'fs' | 'rd' | 'ka', number>, o: { zbArt?: ZbArt } = {}): S {
  const s = blatt(300, 'Welle mit Werkstückelementen');
  const ya = 185, x0 = 110, x1 = 250, x2 = 370, x3 = 490;
  // Kontur: links Zapfen (x0..x1), Bund gerändelt (x1..x2), rechts Zapfen (x2..x3)
  pfad(s, `M${x0},${ya - 40} L${x1},${ya - 40} L${x1},${ya - 70} L${x2},${ya - 70} L${x2},${ya - 50} L${x3},${ya - 50} L${x3},${ya + 50} L${x2},${ya + 50} L${x2},${ya + 70} L${x1},${ya + 70} L${x1},${ya + 40} L${x0},${ya + 40} Z`);
  const id = `${s.getAttribute('data-mid')}rk`;
  s.querySelector('defs')!.append(el('clipPath', { id }, el('rect', { x: x1 + 8, y: ya - 70, width: x2 - x1 - 16, height: 140 })));
  const g = el('g', { 'clip-path': `url(#${id})` });
  const t = Math.tan(Math.PI / 6);
  for (let x = x1 + 8 - 140 * t; x < x2 - 8; x += 14) {
    g.append(el('line', { x1: x, y1: ya - 70, x2: x + 140 * t, y2: ya + 70, stroke: C.INK, 'stroke-width': 0.8 }));
    g.append(el('line', { x1: x, y1: ya + 70, x2: x + 140 * t, y2: ya - 70, stroke: C.INK, 'stroke-width': 0.8 }));
  }
  s.append(g);
  mittellinie(s, x0 - 20, ya, x3 + (o.zbArt === 'darf' ? 10 : 0), ya);
  zentrierAngabe(s, x3, ya, o.zbArt ?? 'muss', '');
  line(s, x1, ya - 40, x1, ya + 40, { 'stroke-width': B }); line(s, x2, ya - 50, x2, ya + 50, { 'stroke-width': B });
  line(s, x2 + 14, ya - 50, x2 + 14, ya + 50, { 'stroke-width': B });
  freistichVereinfacht(s, x2 + 14, ya - 30, '', { dx: 36, dy: 80 });
  hinweis(s, x1 + 40, ya - 70, x1 - 10, ya - 125, '', { links: true });
  kantenSymbol(s, x0, ya - 40, { links: true, lang: 46 });
  marke(s, x3 + 46, ya, nr.zb);
  marke(s, x2 + 104, ya - 112, nr.fs);
  marke(s, x1 - 70, ya - 140, nr.rd);
  marke(s, x0 - 60, ya - 140, nr.ka);
  return gross(s, 21);
}

/** Zwei Sammelangaben: nur Aussenkanten und nur Innenkanten (für Prüfaufgaben). */
export function sammelZwei(aussen: string, innen: string): S {
  const s = blatt(200, 'Sammelangaben für Aussen- und Innenkanten');
  sammelangabe(s, 160, 90, 'aussen', aussen);
  sammelangabe(s, 380, 120, 'innen', innen);
  txt(s, 120, 180, 'Aussenkanten', grau); txt(s, 360, 180, 'Innenkanten', grau);
  return gross(s, 21);
}
