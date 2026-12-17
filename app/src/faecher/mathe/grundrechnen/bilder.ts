// Bilder zum Kapitel «Grundrechnen» (Paket P21, 11.12.2026). Eigene Zeichnungen.
// Farben: Längen und Masse blau, gesuchte Grösse und Resultat violett, Rechenschritte grün → blau → orange.
import { C, LB, blatt, el, line, massH, massV, strichpunkt, txt } from '../../../core/draw/svg';
import { formel, formelMass, textBreite } from '../formelsatz';

type S = SVGSVGElement;
type O = Record<string, string | number>;
const FS = 22;
const GELB = '#ffe38a';
/** Farben der Rechenschritte 1, 2, 3, 4. */
export const TON = [C.INK, C.M, C.L, C.V, C.F];

/** Hochgestellte Zahl: 2 → ², −6 → ⁻⁶. Auch m, n. */
export const hoch = (n: number | string) => String(n).replace(/[-−]/g, '⁻').replace(/[0-9mn+]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? ({ m: 'ᵐ', n: 'ⁿ', '+': '⁺' } as Record<string, string>)[c]);

const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻ᵐⁿ⁺ˣ', NORMAL = '0123456789−mn+x';
/**
 * Wie txt(), aber Hochzahlen (², ⁻⁶ …) als echte hochgestellte Ziffern in der gleichen Schrift.
 * Die Unicode-Hochzahlen ab ⁴ fehlen in der Schrift Geist und sähen sonst anders aus als ² und ³.
 */
export function txtH(s: S, x: number, y: number, t: string, o: O = {}): SVGTextElement {
  const gr = Number(o['font-size'] ?? 15), d = (gr * 0.4).toFixed(1);
  const esc = (u: string) => u.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = esc(t)
    .replace(/_([A-Za-z0-9]+)/g, `<tspan dy="${(gr * 0.25).toFixed(1)}" font-size="${(gr * 0.7).toFixed(1)}">$1</tspan><tspan dy="-${(gr * 0.25).toFixed(1)}">\u200b</tspan>`)
    .replace(new RegExp(`[${HOCH}]+`, 'g'), (m) => `<tspan dy="-${d}" font-size="${(gr * 0.68).toFixed(1)}">${[...m].map((c) => NORMAL[HOCH.indexOf(c)]).join('')}</tspan><tspan dy="${d}">\u200b</tspan>`);
  const e = el('text', { x, y, 'font-size': gr, fill: C.INK, ...o });
  e.innerHTML = html;
  s.append(e);
  return e;
}

/** Text, blau oder (mit * davor) violett, mit weissem Rand. */
function wort(s: S, x: number, y: number, t: string, o: O = {}) {
  if (!t) return;
  const res = t.startsWith('*');
  txtH(s, x, y, res ? t.slice(1) : t, { 'font-size': FS, 'text-anchor': 'middle', fill: res ? C.R : C.L, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, ...o });
}

// ---------- Rechenreihenfolge ----------
/** Ein Stück eines Terms. s = Schritt (1 = zuerst). */
export interface Stueck { t: string; s?: number }

/**
 * Term in Stücken. Stücke mit Schritt bekommen Farbe, eine Klammer darunter und die Schrittnummer.
 * erg = Resultat darunter (violett).
 */
export function reihenfolge(teile: Stueck[], o: { erg?: string; zeilen?: string[]; titel?: string } = {}): S {
  let gr = 32;
  const breite = (g: number) => teile.reduce((w, x) => w + textBreite(x.t, g), 0);
  while (breite(gr) > 590 && gr > 20) gr--;
  const W = breite(gr), mitS = teile.some((x) => x.s);
  const extra = (o.zeilen?.length ?? 0) * 38 + (o.erg ? 50 : 0);
  const h = Math.round(30 + gr + (mitS ? 80 : 30) + extra);
  const s = blatt(h, o.titel ?? 'Term');
  let x = 320 - W / 2;
  const y = 24 + gr;
  // Ein einziger Text mit farbigen Teilen: So stimmen die Abstände wie im normalen Satz.
  // Die Klammern darunter sitzen an der geschätzten Breite.
  const gruppen: { s: number; a: number; b: number }[] = [];
  const t = el('text', { x: 320, y, 'font-size': gr, 'text-anchor': 'middle', fill: C.INK });
  for (const st of teile) {
    const lead = st.t.length - st.t.trimStart().length, kern = st.t.trim();
    const xa = x + textBreite(st.t.slice(0, lead), gr), w = textBreite(kern, gr);
    const sp = el('tspan', st.s ? { fill: TON[st.s], 'font-weight': 700 } : {});
    sp.textContent = st.t;
    t.append(sp);
    if (st.s) {
      const g = gruppen[gruppen.length - 1];
      if (g && g.s === st.s && Math.abs(g.b - xa) < textBreite('  ', gr)) g.b = xa + w;
      else gruppen.push({ s: st.s, a: xa, b: xa + w });
    }
    x += textBreite(st.t, gr);
  }
  t.setAttribute('xml:space', 'preserve');
  s.append(t);
  for (const g of gruppen) {
    const yk = y + 12;
    const fa = TON[g.s];
    s.append(el('path', { d: `M${g.a.toFixed(1)},${yk} v8 H${g.b.toFixed(1)} v-8`, fill: 'none', stroke: fa, 'stroke-width': 2.5 }));
    const m = (g.a + g.b) / 2;
    s.append(el('circle', { cx: m.toFixed(1), cy: yk + 32, r: 15, fill: fa }));
    txt(s, m, yk + 39, String(g.s), { 'font-size': 20, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700 });
  }
  let yz = y + (mitS ? 80 : 30);
  for (const z of o.zeilen ?? []) {
    txt(s, 320, yz + 10, z, { 'font-size': Math.min(gr, 26), 'text-anchor': 'middle', fill: C.INK });
    yz += 38;
  }
  if (o.erg) txt(s, 320, yz + 22, o.erg, { 'font-size': Math.min(gr, 28), 'text-anchor': 'middle', fill: C.R, 'font-weight': 700 });
  return s;
}

// ---------- Formeltafel ----------
/** Eine oder mehrere Formeln untereinander, gross und zentriert (Bild-Schreibweise wie formelsatz). */
export function tafel(zeilen: string[], o: { titel?: string; gr?: number; farben?: string[] } = {}): S {
  let gr = o.gr ?? 30;
  while (Math.max(...zeilen.map((z) => formelMass(z, gr).w)) > 590 && gr > 18) gr--;
  const m = zeilen.map((z) => formelMass(z, gr));
  const h = Math.round(24 + m.reduce((t, x) => t + x.auf + x.ab + 18, 0) + 10);
  const s = blatt(h, o.titel ?? 'Term');
  let y = 18;
  zeilen.forEach((z, i) => {
    y += m[i].auf;
    // Ohne Bruch und Wurzel: eigener Text, damit Hochzahlen sauber hochgestellt sind
    if (z.includes('[')) formel(s, 320, y, z, { gr, anker: 'middle', fill: o.farben?.[i] ?? C.INK });
    else txtH(s, 320, y, z, { 'font-size': gr, 'text-anchor': 'middle', fill: o.farben?.[i] ?? C.INK });
    y += m[i].ab + 18;
  });
  return s;
}

// ---------- Zahlenstrahl ----------
export interface Strahl {
  von: number;
  bis: number;
  /** Abstand der kleinen Striche */
  teil: number;
  /** Beschriftung bei jedem n-ten Strich */
  jeder?: number;
  text?: (v: number) => string;
  /** zweite Zeile unter der Zahl (z. B. Vorsatz) */
  text2?: (v: number) => string;
  punkte?: { v: number; t: string; farbe?: string }[];
  feld?: { a: number; b: number; t?: string };
  einheit?: string;
  titel?: string;
}

export function zahlenstrahl(o: Strahl): S {
  const x0 = 46, x1 = 594, ya = 150;
  const X = (v: number) => x0 + ((v - o.von) / (o.bis - o.von)) * (x1 - x0);
  const h = o.text2 ? 236 : 206;
  const s = blatt(h, o.titel ?? 'Zahlenstrahl');
  if (o.feld) {
    const a = X(o.feld.a), b = X(o.feld.b);
    s.append(el('rect', { x: a.toFixed(1), y: ya - 34, width: (b - a).toFixed(1), height: 34, fill: GELB, stroke: C.INK, 'stroke-width': LB.schmal }));
  }
  line(s, x0 - 14, ya, x1 + 16, ya, { 'stroke-width': LB.breit });
  s.append(el('path', { d: `M${x1 + 26},${ya} l-12,-6 v12 z`, fill: C.INK }));
  const n = Math.round((o.bis - o.von) / o.teil), jeder = o.jeder ?? 1;
  for (let i = 0; i <= n; i++) {
    const v = +(o.von + i * o.teil).toFixed(10), x = X(v), gross = i % jeder === 0;
    line(s, x, ya - (gross ? 10 : 6), x, ya + (gross ? 10 : 6), { 'stroke-width': gross ? LB.breit : LB.schmal });
    if (gross) {
      txtH(s, x, ya + 34, o.text ? o.text(v) : String(v), { 'font-size': 22, 'text-anchor': 'middle', fill: C.INK });
      if (o.text2) txt(s, x, ya + 60, o.text2(v), { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
    }
  }
  if (o.einheit) txt(s, x1 + 26, ya - 14, o.einheit, { 'font-size': 18, 'text-anchor': 'end', fill: C.GRAU });
  if (o.feld?.t) txt(s, (X(o.feld.a) + X(o.feld.b)) / 2, ya - 11, o.feld.t, { 'font-size': 17, 'text-anchor': 'middle', fill: C.INK, 'font-weight': 600 });
  // Punkte: Pfeil von oben, Beschriftung darüber, gestaffelt, wenn sie sich zu nahe kommen
  const pk = [...(o.punkte ?? [])].sort((a, b) => a.v - b.v);
  const belegt: { a: number; b: number; e: number }[] = [];
  for (const p of pk) {
    const x = X(p.v), w = textBreite(p.t.replace(/^\*/, ''), FS) + 10;
    let e = 0;
    while (belegt.some((q) => q.e === e && !(x + w / 2 < q.a || x - w / 2 > q.b))) e++;
    belegt.push({ a: x - w / 2, b: x + w / 2, e });
    const yt = ya - 50 - e * 30 - (o.feld ? 4 : 0);
    const fa = p.farbe ?? (p.t.startsWith('*') ? C.R : C.L);
    line(s, x, yt + 6, x, ya - 4, { stroke: fa, 'stroke-width': 2 });
    s.append(el('path', { d: `M${x.toFixed(1)},${ya - 2} l-6,-11 h12 z`, fill: fa }));
    const xt = Math.min(Math.max(x, 20 + w / 2), 620 - w / 2);
    wort(s, xt, yt, p.t.startsWith('*') ? p.t : p.t, { fill: fa });
  }
  return s;
}

// ---------- Flachstahl in Teilen ----------
/**
 * Flachstahl der Länge L in n gleiche Teile, die ersten z gelb.
 * Optional ein zweiter Stab darunter mit n2 Teilen (Erweitern: gleich lang, feiner geteilt).
 */
export function stab(o: { n: number; z: number; lL?: string; lTeil?: string; n2?: number; z2?: number; titel?: string }): S {
  const xa = 60, xb = 580, hb = 44;
  const zwei = !!o.n2;
  const h = (zwei ? 272 : 212) + (o.lTeil ? 0 : -40);
  const s = blatt(h, o.titel ?? 'Flachstahl');
  const y0 = o.lTeil ? 84 : 44;
  const balken = (y: number, n: number, z: number) => {
    const w = (xb - xa) / n;
    s.append(el('rect', { x: xa, y, width: xb - xa, height: hb, fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
    s.append(el('rect', { x: xa, y, width: (w * z).toFixed(1), height: hb, fill: GELB, stroke: C.INK, 'stroke-width': LB.breit }));
    for (let i = 1; i < n; i++) line(s, xa + i * w, y, xa + i * w, y + hb, { 'stroke-width': i === z ? LB.breit : LB.schmal, 'stroke-dasharray': i === z ? '' : '6 4' });
    return w;
  };
  const w = balken(y0, o.n, o.z);
  if (o.lTeil) {
    massH(s, xa, xa + w * o.z, y0 - 26, '', y0);
    wort(s, xa + (w * o.z) / 2, y0 - 34, o.lTeil);
  }
  let yu = y0 + hb;
  if (zwei) {
    balken(y0 + hb + 40, o.n2!, o.z2!);
    yu = y0 + 2 * hb + 40;
  }
  if (o.lL) {
    massH(s, xa, xb, yu + 46, '', yu);
    wort(s, 320, yu + 38, o.lL);
  }
  return s;
}

// ---------- Plattenpaket ----------
/** Gestapelte Platten mit Dicken (Verhältnis) und Beschriftungen, rechts das Gesamtmass. */
export function paket(o: { d: number[]; l: string[]; ges: string }): S {
  const sum = o.d.reduce((a, b) => a + b, 0), k = 170 / sum;
  const h = 250;
  const s = blatt(h, 'Plattenpaket');
  let y = 40;
  const xa = 150, xb = 430;
  const farben = [C.STAHL, '#cfe0f3', '#b9d3ee'];
  o.d.forEach((d, i) => {
    const hh = d * k;
    s.append(el('rect', { x: xa, y: y.toFixed(1), width: xb - xa, height: hh.toFixed(1), fill: farben[i % 3], stroke: C.INK, 'stroke-width': LB.breit }));
    massV(s, y, y + hh, xa - 34, '', xa);
    wort(s, xa - 48, y + hh / 2 + 8, o.l[i], { 'text-anchor': 'end' });
    y += hh;
  });
  // Schraube durch das Paket
  line(s, 290, 26, 290, y + 14, { stroke: C.GRAU, 'stroke-width': LB.schmal, 'stroke-dasharray': strichpunkt(y + 14 - 26) });
  massV(s, 40, y, xb + 40, '', xb);
  wort(s, xb + 56, (40 + y) / 2 + 8, o.ges, { 'text-anchor': 'start' });
  return s;
}

// ---------- Quadrat und Würfel ----------
/** Quadratisches Blech (links) und/oder Würfel (rechts). Beschriftungen leer = nicht gezeigt. */
export function wuerfel(o: { art: 'wuerfel' | 'quadrat' | 'beide'; la?: string; lA?: string; lV?: string; ls?: string; lm?: string }): S {
  const h = 300;
  const s = blatt(h, o.art === 'quadrat' ? 'Quadrat' : 'Würfel');
  const quadrat = (x: number, y: number, a: number, ls?: string, lA?: string) => {
    s.append(el('rect', { x, y, width: a, height: a, fill: lA ? GELB : C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
    if (lA) wort(s, x + a / 2, y + a / 2 + 8, lA, { fill: C.INK });
    if (ls) {
      massH(s, x, x + a, y + a + 40, '', y + a);
      wort(s, x + a / 2, y + a + 32, ls);
    }
  };
  const wuerf = (x: number, y: number, a: number) => {
    const dx = a * 0.42, dy = a * 0.32;
    s.append(el('polygon', { points: `${x},${y} ${x + dx},${y - dy} ${x + a + dx},${y - dy} ${x + a},${y}`, fill: '#cfe0f3', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
    s.append(el('polygon', { points: `${x + a},${y} ${x + a + dx},${y - dy} ${x + a + dx},${y + a - dy} ${x + a},${y + a}`, fill: '#8fb4dc', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
    s.append(el('rect', { x, y, width: a, height: a, fill: o.lA && o.art === 'wuerfel' ? GELB : C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
    if (o.lA && o.art === 'wuerfel') wort(s, x + a / 2, y + a / 2 + 8, o.lA, { fill: C.INK });
    if (o.la) {
      massH(s, x, x + a, y + a + 40, '', y + a);
      wort(s, x + a / 2, y + a + 32, o.la);
    }
    if (o.lV) wort(s, x + a + dx + 14, y + a / 2, o.lV, { 'text-anchor': 'start', fill: C.INK });
    if (o.lm) wort(s, x + a + dx + 14, y + a / 2 + 32, o.lm, { 'text-anchor': 'start', fill: C.INK });
  };
  if (o.art === 'quadrat') quadrat(210, 40, 200, o.ls, o.lA);
  else if (o.art === 'wuerfel') wuerf(150, 90, 160);
  else {
    quadrat(40, 60, 170, o.ls, o.lA);
    const a = 150, x = 300, y = 100;
    const dx = a * 0.42, dy = a * 0.32;
    s.append(el('polygon', { points: `${x},${y} ${x + dx},${y - dy} ${x + a + dx},${y - dy} ${x + a},${y}`, fill: '#cfe0f3', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
    s.append(el('polygon', { points: `${x + a},${y} ${x + a + dx},${y - dy} ${x + a + dx},${y + a - dy} ${x + a},${y + a}`, fill: '#8fb4dc', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
    s.append(el('rect', { x, y, width: a, height: a, fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
    if (o.lV) wort(s, x + (a + dx) / 2, y - dy - 16, o.lV, { fill: C.INK });
    if (o.la) {
      massH(s, x, x + a, y + a + 40, '', y + a);
      wort(s, x + a / 2, y + a + 32, o.la);
    }
  }
  return s;
}

// ---------- Welle mit Wärmedehnung ----------
export function welle(o: { ll: string; ldl: string; lt: string }): S {
  const s = blatt(220, 'Welle');
  const xa = 70, xb = 500, y = 70, d = 56;
  s.append(el('rect', { x: xa, y, width: xb - xa, height: d, rx: 4, fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: xb, y, width: 44, height: d, fill: '#fde2c8', stroke: C.V, 'stroke-width': LB.schmal, 'stroke-dasharray': '6 4' }));
  line(s, xa - 16, y + d / 2, xb + 60, y + d / 2, { stroke: C.GRAU, 'stroke-width': LB.schmal, 'stroke-dasharray': strichpunkt(xb - xa + 76) });
  massH(s, xa, xb, y + d + 40, '', y + d);
  wort(s, (xa + xb) / 2, y + d + 32, o.ll);
  massH(s, xb, xb + 44, y - 26, '', y);
  wort(s, xb + 50, y - 30, o.ldl, { 'text-anchor': 'start', fill: C.V });
  wort(s, (xa + xb) / 2, y - 18, o.lt, { fill: C.V });
  return s;
}

// ---------- Teile einer Potenz und einer Wurzel ----------
/** Potenz «b^e = w» oder Wurzel «ⁿ√r = w» mit Namen an den Teilen. namen: [Basis/Wurzelexponent, Exponent/Radikand, Wert]. */
export function teile(art: 'potenz' | 'wurzel', o: { a: string; b: string; w: string; namen: [string, string, string] }): S {
  const s = blatt(300, art === 'potenz' ? 'Potenz' : 'Wurzel');
  const g = 76;
  const zeiger = (x1: number, y1: number, x2: number, y2: number, t: string, anker = 'middle') => {
    line(s, x1, y1, x2, y2, { stroke: C.L, 'stroke-width': 1.5 });
    s.append(el('circle', { cx: x1, cy: y1, r: 4, fill: C.L }));
    wort(s, x2, y2 + (y2 > y1 ? 24 : -8), t, { 'text-anchor': anker, 'font-size': 24 });
  };
  if (art === 'potenz') {
    const wb = textBreite(o.a, g), we = textBreite(o.b, g * 0.55), ww = textBreite(` = ${o.w}`, g);
    const x0 = 320 - (wb + we + ww + 10) / 2, y = 170;
    txt(s, x0, y, o.a, { 'font-size': g, fill: C.INK, 'font-weight': 600 });
    txt(s, x0 + wb + 2, y - g * 0.45, o.b, { 'font-size': g * 0.55, fill: C.INK, 'font-weight': 600 });
    txt(s, x0 + wb + we + 14, y, ` = ${o.w}`, { 'font-size': g, fill: o.w === '?' ? C.R : C.INK, 'font-weight': 600 });
    zeiger(x0 + wb / 2, y + 12, x0 + wb / 2 - 50, y + 62, o.namen[0]);
    zeiger(x0 + wb + we / 2 + 2, y - g * 0.45 - g * 0.4, x0 + wb + we / 2 + 40, y - g - 24, o.namen[1]);
    const xw = x0 + wb + we + 14 + textBreite(' = ', g) + textBreite(o.w, g) / 2;
    zeiger(xw, y + 12, xw + 40, y + 62, o.namen[2]);
  } else {
    const wr = textBreite(o.b, g), ww = textBreite(` = ${o.w}`, g);
    const x0 = 320 - (wr + ww + 60) / 2, y = 180;
    // Wurzelzeichen mit Strich über dem Radikanden
    s.append(el('path', { d: `M${x0},${y - 30} l12,-6 l18,40 l26,-${g + 10} H${x0 + 60 + wr + 8}`, fill: 'none', stroke: C.INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    txt(s, x0 + 4, y - 48, o.a, { 'font-size': g * 0.45, fill: C.INK, 'font-weight': 600 });
    txt(s, x0 + 62, y, o.b, { 'font-size': g, fill: C.INK, 'font-weight': 600 });
    txt(s, x0 + 62 + wr + 10, y, ` = ${o.w}`, { 'font-size': g, fill: o.w === '?' ? C.R : C.INK, 'font-weight': 600 });
    zeiger(x0 + 12, y - 64, x0 - 10, y - 120, o.namen[0], 'start');
    zeiger(x0 + 62 + wr / 2, y + 12, x0 + 62 + wr / 2 - 20, y + 62, o.namen[1]);
    const xw = x0 + 62 + wr + 10 + textBreite(' = ', g) + textBreite(o.w, g) / 2;
    zeiger(xw, y + 12, xw + 30, y + 62, o.namen[2]);
  }
  return s;
}

// ---------- Stellenwerttafel ----------
const POT = (b: number, i: number) => `${b}${hoch(i)}`;
/** Stellenwerttafel für Dual- oder Hexadezimalzahlen. frag: Zeile «Stellenwert» mit Fragezeichen. */
export function stellen(o: { basis: 2 | 16; ziffern: string; werte?: boolean; summe?: string; gruppen?: string[] }): S {
  const n = o.ziffern.length, hex = o.basis === 16;
  const zeilen: [string, (i: number, z: string) => string][] = [
    [hex ? 'Hexadezimalzahl' : 'Dualzahl', (_i, z) => z],
    ...(hex ? [['Ziffernwert', (_i: number, z: string) => String(parseInt(z, 16))] as [string, (i: number, z: string) => string]] : []),
    [hex ? '16er-Potenz' : 'Zweierpotenz', (i) => POT(o.basis, i)],
    ['Stellenwert', (i) => String(o.basis ** i)],
  ];
  const labW = 196, cw = Math.min(70, (600 - labW) / n), rh = 46;
  const h = 30 + zeilen.length * rh + (o.summe ? 70 : 20) + (o.gruppen ? 60 : 0);
  const s = blatt(h, 'Stellenwerttafel');
  const x0 = 320 - (labW + n * cw) / 2;
  zeilen.forEach(([lab, f], r) => {
    const y = 20 + r * rh;
    s.append(el('rect', { x: x0, y, width: labW, height: rh, fill: r === 0 ? '#eef3f9' : '#fff', stroke: C.INK, 'stroke-width': LB.schmal }));
    txt(s, x0 + 10, y + 30, lab, { 'font-size': 19, fill: C.INK, 'font-weight': 600 });
    for (let k = 0; k < n; k++) {
      const i = n - 1 - k, z = o.ziffern[k], x = x0 + labW + k * cw;
      s.append(el('rect', { x: x.toFixed(1), y, width: cw.toFixed(1), height: rh, fill: r === 0 ? (z === '0' ? '#fff' : GELB) : '#fff', stroke: C.INK, 'stroke-width': LB.schmal }));
      txtH(s, x + cw / 2, y + 31, f(i, z), { 'font-size': r === 0 ? 24 : 20, 'text-anchor': 'middle', fill: r === 0 ? C.INK : r === zeilen.length - 1 ? C.L : C.GRAU, 'font-weight': r === 0 ? 700 : 400 });
    }
  });
  let y = 20 + zeilen.length * rh;
  if (o.gruppen) {
    // Vierergruppen von rechts: Klammer und Hex-Ziffer darunter
    let k = n;
    for (let gi = o.gruppen.length - 1; gi >= 0; gi--) {
      const a = Math.max(0, k - 4);
      const xa = x0 + labW + a * cw + 4, xb = x0 + labW + k * cw - 4;
      s.append(el('path', { d: `M${xa.toFixed(1)},${y + 8} v10 H${xb.toFixed(1)} v-10`, fill: 'none', stroke: C.M, 'stroke-width': 2.5 }));
      wort(s, (xa + xb) / 2, y + 48, o.gruppen[gi], { fill: o.gruppen[gi] === '?' ? C.R : C.M, 'font-size': 26 });
      k = a;
    }
    y += 60;
  }
  if (o.summe) {
    let gr = 22;
    while (formelMass(o.summe, gr).w > 600 && gr > 16) gr--;
    formel(s, 320, y + 40, o.summe, { gr, anker: 'middle', fill: C.R });
  }
  return s;
}

// ---------- Restverfahren ----------
/** Restverfahren: z immer durch die Basis teilen, Reste von unten nach oben lesen. */
export function rest(o: { z: number; basis: number; zeige: boolean }): S {
  const zeilen: [number, number, number][] = [];
  let z = o.z;
  while (z > 0) { zeilen.push([z, Math.floor(z / o.basis), z % o.basis]); z = Math.floor(z / o.basis); }
  const rh = 38, h = 40 + zeilen.length * rh + 70;
  const s = blatt(h, 'Restverfahren');
  const gr = 23;
  const xEq = 290;
  zeilen.forEach(([a, q, r], i) => {
    const y = 44 + i * rh;
    txt(s, xEq - 70, y, `${a} : ${o.basis}`, { 'font-size': gr, 'text-anchor': 'end', fill: C.INK });
    txt(s, xEq - 52, y, `=`, { 'font-size': gr, 'text-anchor': 'middle', fill: C.INK });
    txt(s, xEq - 32, y, String(q), { 'font-size': gr, fill: C.INK });
    const rt = r >= 10 ? `${r} → ${r.toString(16).toUpperCase()}` : String(r);
    txt(s, xEq + 40, y, 'Rest', { 'font-size': gr, fill: C.GRAU });
    txt(s, xEq + 100, y, rt, { 'font-size': gr, fill: C.M, 'font-weight': 700 });
  });
  // Pfeil: von unten nach oben lesen
  const xa = xEq + 220, ya = 44 + (zeilen.length - 1) * rh, yb = 26;
  if (zeilen.length > 1) {
    line(s, xa, ya, xa, yb + 10, { stroke: C.M, 'stroke-width': 2.5 });
    s.append(el('path', { d: `M${xa},${yb} l-7,13 h14 z`, fill: C.M }));
    txt(s, xa + 14, (ya + yb) / 2 + 7, 'lesen', { 'font-size': 18, fill: C.M });
  }
  const erg = o.zeige ? o.z.toString(o.basis).toUpperCase() : '?';
  const yE = 44 + zeilen.length * rh + 30;
  line(s, 120, yE - 30, 560, yE - 30, { 'stroke-width': LB.schmal });
  txt(s, 320, yE + 4, `Ergebnis: z_${o.basis} = ${erg}`, { 'font-size': 24, 'text-anchor': 'middle', fill: o.zeige ? C.R : C.INK, 'font-weight': 700 });
  return s;
}

// ---------- Teilkopf: Lochscheibe ----------
/** Lochscheibe mit L Löchern. k > 0: Teilschere über k Lochabstände (gelb). */
export function lochscheibe(o: { L: number; k?: number; titel?: string }): S {
  const s = blatt(380, o.titel ?? 'Lochscheibe');
  const cx = 320, cy = 186, R = 150, r = 122;
  s.append(el('circle', { cx, cy, r: R, fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx, cy, r: 26, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  const pos = (i: number) => { const w = -Math.PI / 2 + (i * 2 * Math.PI) / o.L; return [cx + r * Math.cos(w), cy + r * Math.sin(w)]; };
  if (o.k) {
    const [ax, ay] = pos(0), [bx, by] = pos(o.k), gross = o.k > o.L / 2 ? 1 : 0;
    s.append(el('path', { d: `M${cx},${cy} L${ax.toFixed(1)},${ay.toFixed(1)} A${r},${r} 0 ${gross} 1 ${bx.toFixed(1)},${by.toFixed(1)} Z`, fill: GELB, stroke: C.V, 'stroke-width': 2.5, opacity: 0.9 }));
  }
  for (let i = 0; i < o.L; i++) {
    const [x, y] = pos(i);
    s.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 5, fill: i === 0 || i === o.k ? C.V : '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
  }
  // Kurbel zum Loch 0
  const [kx, ky] = pos(0);
  line(s, cx, cy, kx, ky - 4, { stroke: C.INK, 'stroke-width': 7, 'stroke-linecap': 'round' });
  s.append(el('circle', { cx: kx, cy: ky - 14, r: 11, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, cx, cy + R + 32, `Lochkreis mit ${o.L} Löchern`, { 'font-size': 21, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  if (o.k) {
    const [mx, my] = pos(o.k / 2);
    const tx = cx + (mx - cx) * 0.55, ty = cy + (my - cy) * 0.55;
    wort(s, tx, ty + 8, `${o.k}`, { fill: C.V, 'font-size': 26 });
  }
  return s;
}

// ---------- Taschenrechner ----------
/** Tastenfolgen, je Zeile ein Titel und Tasten. anzeige = was der Rechner zeigt (rechts im Display). */
export function tasten(zeilen: { titel: string; keys: string[]; anzeige?: string; farbe?: string }[]): S {
  const kw = (k: string) => Math.max(44, textBreite(k, 20) + 20);
  const zeilenH = zeilen.map((z) => (z.anzeige ? 132 : 84));
  const h = 20 + zeilenH.reduce((a, b) => a + b, 0);
  const s = blatt(h, 'Taschenrechner');
  let y = 20;
  zeilen.forEach((z, i) => {
    txt(s, 26, y + 18, z.titel, { 'font-size': 19, fill: z.farbe ?? C.GRAU, 'font-weight': 600 });
    const gesamt = z.keys.reduce((t, k) => t + kw(k) + 8, -8);
    const f = Math.min(1, 588 / gesamt);
    let x = 26;
    for (const k of z.keys) {
      const w = kw(k) * f;
      s.append(el('rect', { x: x.toFixed(1), y: y + 28, width: w.toFixed(1), height: 42, rx: 8, fill: /^[0-9,]+$/.test(k) ? '#fff' : '#e8edf3', stroke: z.farbe ?? C.INK, 'stroke-width': 1.5 }));
      txt(s, x + w / 2, y + 56, k, { 'font-size': 20, 'text-anchor': 'middle', fill: C.INK, 'font-weight': 600 });
      x += w + 8 * f;
    }
    if (z.anzeige) {
      s.append(el('rect', { x: 300, y: y + 80, width: 314, height: 42, rx: 6, fill: '#dfe8d8', stroke: C.INK, 'stroke-width': 1.5 }));
      txtH(s, 602, y + 109, z.anzeige, { 'font-size': 23, 'text-anchor': 'end', fill: C.INK, 'font-weight': 600 });
      txt(s, 290, y + 109, 'Anzeige:', { 'font-size': 18, 'text-anchor': 'end', fill: C.GRAU });
    }
    y += zeilenH[i];
  });
  return s;
}
