// Formelsatz für das Fach Mathematik (05.12.2026, Paket P1).
// Brüche mit Bruchstrich und Wurzeln, so wie Elias sie an der Prüfung auf Karopapier schreibt.
// Für alle Mathe-Kapitel gedacht (Formeln umstellen, später Pythagoras, Winkelfunktionen, Flächen …).
//
// Schreibweise im Bild (SVG):
//   [Zähler|Nenner]   Bruch            'P = [F · s|t]'
//   √[…]              Wurzel           'd = √[[4 · A|π]]'
//   {…}               hervorgehoben    'P = [F · s|{t}]'  (violett: die gesuchte Grösse)
//   F_1               Index            wie txt() in core/draw/svg.ts
// Im Text (HTML): bruch('F · s', 't'), wurzel('…'). In Auswahlantworten (nur Text) schreibt man linear: t = F · s : P.
import { C, blatt, el, line, txt } from '../../core/draw/svg';
import { ohneHtml } from '../../core/formel';

type Attrs = Record<string, string | number>;

type Knoten =
  | { t: 'text'; s: string; hervor: boolean }
  | { t: 'bruch'; z: Knoten[]; n: Knoten[] }
  | { t: 'wurzel'; k: Knoten[] };

/** Zerlegt die Bild-Schreibweise in Knoten. */
export function zerlege(s: string): Knoten[] {
  let i = 0;
  let hervor = false;
  const liste = (ende: string[]): Knoten[] => {
    const out: Knoten[] = [];
    let buf = '';
    const raus = () => {
      if (buf) out.push({ t: 'text', s: buf, hervor });
      buf = '';
    };
    while (i < s.length) {
      const c = s[i];
      if (ende.includes(c)) break;
      if (c === '{' || c === '}') {
        raus();
        hervor = c === '{';
        i++;
      } else if (c === '√' && s[i + 1] === '[') {
        raus();
        i += 2;
        const k = liste([']']);
        i++;
        out.push({ t: 'wurzel', k });
      } else if (c === '[') {
        raus();
        i++;
        const z = liste(['|']);
        i++;
        const n = liste([']']);
        i++;
        out.push({ t: 'bruch', z, n });
      } else {
        buf += c;
        i++;
      }
    }
    raus();
    return out;
  };
  return liste([]);
}

// ---------- Breite schätzen ----------
// jsdom kennt keine Textbreiten. Darum Tabelle pro Zeichen, im Browser gemessen (Geist Variable, 05.12.2026),
// plus 4 % Reserve: Lücken stören wenig, Überlappungen schon. Der Bild-Check im Browser prüft das nach.
const BREITE: Record<string, number> = {
  0: 0.68, 1: 0.4, 2: 0.64, 3: 0.63, 4: 0.63, 5: 0.65, 6: 0.61, 7: 0.5, 8: 0.62, 9: 0.61,
  a: 0.55, b: 0.58, c: 0.55, d: 0.58, e: 0.56, f: 0.33, g: 0.59, h: 0.57, i: 0.22, j: 0.25, k: 0.54, l: 0.27, m: 0.9,
  n: 0.6, o: 0.57, p: 0.61, q: 0.59, r: 0.37, s: 0.52, t: 0.36, u: 0.56, v: 0.54, w: 0.82, x: 0.5, y: 0.54, z: 0.54,
  A: 0.66, B: 0.67, C: 0.71, D: 0.71, E: 0.59, F: 0.57, G: 0.71, H: 0.69, I: 0.25, J: 0.61, K: 0.65, L: 0.55, M: 0.86,
  N: 0.72, O: 0.76, P: 0.63, Q: 0.75, R: 0.67, S: 0.66, T: 0.5, U: 0.74, V: 0.64, W: 0.92, X: 0.61, Y: 0.56, Z: 0.56,
  ' ': 0.27, '·': 0.22, '+': 0.58, '−': 0.54, '-': 0.4, '=': 0.56, ':': 0.32, '(': 0.29, ')': 0.29, '|': 0.28, ',': 0.22,
  '.': 0.22, '%': 0.82, µ: 0.59, π: 0.65, '√': 0.67, '≈': 0.7, '²': 0.37, '³': 0.35, '⁻': 0.39, Δ: 0.66, Σ: 0.54,
};
const zeichen = (c: string): number => BREITE[c] ?? 0.62;
const INDEX = /(_[A-Za-z0-9]+(?:,max)?)/;

/** Geschätzte Breite eines Textstücks (Indizes mit 70 % Schriftgrösse). */
export function textBreite(s: string, gr: number): number {
  let w = 0;
  for (const teil of s.split(INDEX)) {
    if (teil.startsWith('_')) for (const c of teil.slice(1)) w += zeichen(c) * 0.7;
    else for (const c of teil) w += zeichen(c);
  }
  return w * gr * 1.04;
}

// ---------- Kästchen-Satz ----------
interface Box {
  w: number;
  /** Höhe über der Grundlinie */
  auf: number;
  /** Tiefe unter der Grundlinie */
  ab: number;
  mal(s: SVGSVGElement, x: number, y: number): void;
}

const ACHSE = 0.32; // Bruchstrich über der Grundlinie (× Schriftgrösse)

function boxText(st: string, hervor: boolean, gr: number, o: Attrs): Box {
  const vorn = st.length - st.trimStart().length;
  const kern = st.trim();
  // Fette Schrift läuft breiter: hervorgehoben (700) plus 10 %, fett (600) plus 5 %
  const w = textBreite(st, gr) * (hervor ? 1.1 : o['font-weight'] ? 1.05 : 1);
  return {
    w,
    auf: gr * 0.74,
    ab: gr * (INDEX.test(st) ? 0.36 : 0.24),
    mal: (s, x, y) => {
      if (!kern) return;
      // SVG verschluckt Leerzeichen am Rand: darum selbst einrücken
      txt(s, x + textBreite(' '.repeat(vorn), gr), y, kern, { 'font-size': gr, ...o, ...(hervor ? { fill: C.R, 'font-weight': 700 } : {}) });
    },
  };
}

function boxReihe(bs: Box[]): Box {
  return {
    w: bs.reduce((t, b) => t + b.w, 0),
    auf: Math.max(0, ...bs.map((b) => b.auf)),
    ab: Math.max(0, ...bs.map((b) => b.ab)),
    mal: (s, x, y) => {
      let xx = x;
      for (const b of bs) {
        b.mal(s, xx, y);
        xx += b.w;
      }
    },
  };
}

function satz(ks: Knoten[], gr: number, o: Attrs): Box {
  const farbe = String(o.fill ?? C.INK);
  return boxReihe(
    ks.map((k) => {
      if (k.t === 'text') return boxText(k.s, k.hervor, gr, o);
      if (k.t === 'bruch') {
        const z = satz(k.z, gr, o), n = satz(k.n, gr, o);
        const pad = gr * 0.22, gap = gr * 0.2, w = Math.max(z.w, n.w) + 2 * pad, achse = gr * ACHSE;
        return {
          w,
          auf: achse + gap + z.ab + z.auf,
          ab: gap + n.auf + n.ab - achse,
          mal: (s, x, y) => {
            const yb = y - achse;
            line(s, x + pad * 0.4, yb, x + w - pad * 0.4, yb, { stroke: farbe, 'stroke-width': Math.max(1.6, gr / 13) });
            z.mal(s, x + (w - z.w) / 2, yb - gap - z.ab);
            n.mal(s, x + (w - n.w) / 2, yb + gap + n.auf);
          },
        } satisfies Box;
      }
      const k2 = satz(k.k, gr, o);
      const haken = gr * 0.6, pad = gr * 0.12, oben = gr * 0.16;
      return {
        w: haken + k2.w + 2 * pad,
        auf: k2.auf + oben + gr * 0.06,
        ab: k2.ab,
        mal: (s, x, y) => {
          const yo = y - k2.auf - oben, yu = y + k2.ab;
          s.append(el('path', {
            d: `M${x + 1},${y - gr * 0.28} L${x + haken * 0.3},${y - gr * 0.36} L${x + haken * 0.6},${yu} L${x + haken},${yo} L${x + haken + k2.w + 2 * pad},${yo}`,
            fill: 'none', stroke: farbe, 'stroke-width': Math.max(1.6, gr / 13), 'stroke-linejoin': 'round',
          }));
          k2.mal(s, x + haken + pad, y);
        },
      } satisfies Box;
    }),
  );
}

/** Masse einer Formel in der Bild-Schreibweise (ohne zu zeichnen). */
export function formelMass(ausdruck: string, gr = 22): { w: number; auf: number; ab: number } {
  const b = satz(zerlege(ausdruck), gr, {});
  return { w: b.w, auf: b.auf, ab: b.ab };
}

/** Zeichnet eine Formel. y = Grundlinie. anker: wo x liegt. Gibt die Masse zurück. */
export function formel(
  s: SVGSVGElement, x: number, y: number, ausdruck: string,
  o: { gr?: number; anker?: 'start' | 'middle' | 'end'; fill?: string; fett?: boolean } = {},
): { w: number; auf: number; ab: number } {
  const gr = o.gr ?? 22;
  const attrs: Attrs = { fill: o.fill ?? C.INK, ...(o.fett ? { 'font-weight': 600 } : {}) };
  const ks = zerlege(ausdruck);
  const b = satz(ks, gr, attrs);
  // Ohne Bruch und Wurzel: ein einziger Text mit echtem Anker. So sitzt die Zeile genau am «=», auch wenn die Breite nur geschätzt ist.
  if (o.anker && o.anker !== 'start' && ks.every((k) => k.t === 'text')) {
    const e = el('text', { x, y, 'font-size': gr, 'text-anchor': o.anker, ...attrs });
    e.innerHTML = (ks as { s: string; hervor: boolean }[]).map((k) => (k.hervor ? `<tspan fill="${C.R}" font-weight="700">${tiefHtml(k.s)}</tspan>` : tiefHtml(k.s))).join('');
    s.append(e);
    return { w: b.w, auf: b.auf, ab: b.ab };
  }
  const x0 = o.anker === 'middle' ? x - b.w / 2 : o.anker === 'end' ? x - b.w : x;
  b.mal(s, x0, y);
  return { w: b.w, auf: b.auf, ab: b.ab };
}

/** Wie txt() in core/draw/svg.ts: «F_G» → F mit tiefgestelltem G (für einen Text aus mehreren Teilen). */
const tiefHtml = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/_([A-Za-z0-9]+(?:,max)?)/g, '<tspan dy="4" font-size="70%">$1</tspan><tspan dy="-4" font-size="1">​</tspan>');

// ---------- HTML ----------
const BR = 'display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.2;margin:0 .12em';
// Versteckter Text: Wer die Zeile ohne HTML liest (Tests, «Formel ohne Zahlen», Suche), bekommt eine lineare Schreibweise.
const still = (t: string) => (t ? `<span style="display:none">${t}</span>` : '');
const summe = (html: string) => /\S\s*[+−-]\s*\S/.test(ohneHtml(html));
/** Bruch im Text (HTML), z. B. bruch('3x', '4'). Ohne HTML gelesen: «3x : 4». */
export const bruch = (z: string, n: string) => {
  const kz = summe(z), kn = summe(n);
  return `<span class="bruch" style="${BR}"><span style="border-bottom:1.5px solid currentColor;padding:0 .2em">${still(kz ? '(' : '')}${z}${still(kz ? ')' : '')}</span>${still(' : ')}<span style="padding:0 .2em">${still(kn ? '(' : '')}${n}${still(kn ? ')' : '')}</span></span>`;
};
/**
 * Wurzel im Text (HTML). Ohne HTML gelesen: «√(…)».
 * Wurzelzeichen wie von Hand (Elias 21.12.): Haken unten, Schrägstrich bis ganz oben, dort geht er in den
 * Strich über den ganzen Radikanden über. Das Zeichen ist ein SVG, das mit der Höhe des Inhalts wächst
 * (Bruch unter der Wurzel), die Strichdicke bleibt dabei gleich (non-scaling-stroke).
 */
const WZ_HAKEN = `<svg aria-hidden="true" viewBox="0 0 10 20" preserveAspectRatio="none" style="flex:none;width:.62em;align-self:stretch;height:auto;overflow:visible"><path d="M0.3 11.6 L2.6 10.2 L5.4 19.4 L10 0.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
export const wurzel = (k: string) =>
  `<span class="wurzel" style="display:inline-flex;align-items:stretch;vertical-align:middle;margin:0 .1em">${still('√(')}${WZ_HAKEN}<span style="display:inline-block;border-top:1.5px solid currentColor;padding:.12em .15em 0 .1em">${k}</span>${still(')')}</span>`;

/** Bild-Schreibweise → HTML (Brüche und Wurzeln wie im Bild). */
export function alsHtml(ausdruck: string): string {
  const html = (ks: Knoten[]): string =>
    ks.map((k) => (k.t === 'text' ? (k.hervor ? `<b style="color:${C.R}">${k.s}</b>` : k.s) : k.t === 'bruch' ? bruch(html(k.z), html(k.n)) : wurzel(html(k.k)))).join('');
  return html(zerlege(ausdruck));
}

/** Bild-Schreibweise → eine Zeile Text (für Auswahlantworten): [a|b] → a : b, Klammern, wo nötig. */
export function linear(ausdruck: string): string {
  // ganz von einem Klammerpaar umschlossen?
  const umschlossen = (t: string) => {
    if (!t.startsWith('(') || !t.endsWith(')')) return false;
    let tiefe = 0;
    for (let i = 0; i < t.length; i++) {
      tiefe += t[i] === '(' ? 1 : t[i] === ')' ? -1 : 0;
      if (tiefe === 0 && i < t.length - 1) return false;
    }
    return true;
  };
  // Zähler braucht Klammern bei Summen, Nenner bei jeder Rechnung (a : b · c wäre falsch gelesen)
  const klammer = (t: string, re: RegExp) => {
    const x = t.trim();
    return re.test(x.replace(/^[−-]/, '')) && !umschlossen(x) ? `(${x})` : x;
  };
  const lin = (ks: Knoten[]): string =>
    ks.map((k) => (k.t === 'text' ? k.s : k.t === 'bruch' ? `${klammer(lin(k.z), /[+−-]/)} : ${klammer(lin(k.n), /[+·:−-]/)}` : `√(${lin(k.k).trim()})`)).join('');
  return lin(zerlege(ausdruck)).replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

// ---------- Bilder ----------

/** Eine Zeile im Rechenweg: links = rechts, rechts daneben der Schritt «| · t». */
export interface Zeile {
  l: string;
  r: string;
  /** Umformung für beide Seiten, z. B. '| · t' oder '| T' */
  op?: string;
  /** Resultat: doppelt unterstrichen (violett) */
  ergebnis?: boolean;
  /** Zeile rot durchgestrichen markieren (Fehler finden) */
  falsch?: boolean;
  /** Nummer vor der Zeile (z. B. bei «Fehler finden») */
  nr?: string;
}

const KARO = '#dbe4ee';

/**
 * Karopapier-Hintergrund (wie das Prüfungsblatt), nur so breit wie der Inhalt.
 * So schneidet einpassen() das Bild zu, und kurze Rechenwege erscheinen am Handy grösser.
 */
function karo(s: SVGSVGElement, xa: number, xb: number, h: number) {
  // Mindestens 14 vom Blattrand weg: einpassen() legt 14 Rand dazu und zeigt sonst Grau ausserhalb des Blatts.
  const a = Math.max(20, Math.floor(xa / 20) * 20), b = Math.min(620, Math.ceil(xb / 20) * 20);
  const oben = 20, unten = Math.max(oben, Math.floor((h - 14) / 20) * 20);
  for (let x = a; x <= b; x += 20) line(s, x, oben, x, unten, { stroke: KARO, 'stroke-width': 0.8 });
  for (let y = oben; y <= unten; y += 20) line(s, a, y, b, y, { stroke: KARO, 'stroke-width': 0.8 });
}

/**
 * Rechenweg auf Karopapier: Zeilen untereinander, am «=» ausgerichtet, rechts die Umformung.
 * So schreibt man an der Prüfung (geg / ges / lös).
 */
export function rechenweg(zeilen: Zeile[], o: { titel?: string; gr?: number; kopf?: string } = {}): SVGSVGElement {
  let gr = o.gr ?? 22;
  // Umformung und Zeilennummer nie unter 18: Ein volles Bild wird am Handy auf etwa 0,52 verkleinert (18 · 0,52 > 9 px).
  const opGr = (g: number) => Math.max(18, g * 0.82);
  const mess = (g: number) => zeilen.map((z) => ({ l: formelMass(z.l, g), r: formelMass(z.r, g), op: z.op ? textBreite(z.op, opGr(g)) : 0, nr: z.nr ? textBreite(z.nr, opGr(g)) + 14 : 0 }));
  /** Masse der Spalten. Die Umformung steht rechts neben der längsten Zeile, die selbst eine Umformung hat. */
  const spalten = (mm: ReturnType<typeof mess>, g: number) => {
    const nrW = Math.max(...mm.map((x) => x.nr));
    const lW = Math.max(...mm.map((x) => x.l.w));
    const rW = Math.max(...mm.map((x) => x.r.w));
    const rOp = Math.max(0, ...mm.filter((x) => x.op).map((x) => x.r.w));
    const opW = Math.max(...mm.map((x) => x.op));
    const links = nrW + lW + g * 0.65 + g * 0.5;
    const rechts = Math.max(g * 0.65 + rW, opW ? g * 0.65 + rOp + 30 + opW : 0);
    return { nrW, lW, rOp, links, rechts, gesamt: links + rechts };
  };
  let m = mess(gr);
  while (spalten(m, gr).gesamt > 608 && gr > 18) {
    gr -= 1;
    m = mess(gr);
  }
  const sp = spalten(m, gr);
  const abst = gr * 0.75;
  const hoehen = m.map((x) => Math.max(x.l.auf, x.r.auf) + Math.max(x.l.ab, x.r.ab) + abst);
  const kopfH = o.kopf ? 44 : 16;
  const h = Math.round(kopfH + hoehen.reduce((t, x) => t + x, 0) + 24);
  const s = blatt(h, o.titel ?? 'Rechenweg');
  const x0 = Math.max(16, (640 - sp.gesamt) / 2);
  const kopfW = o.kopf ? textBreite(o.kopf, 18) + 16 : 0;
  karo(s, Math.min(x0, 320 - kopfW) - 16, Math.max(x0 + sp.gesamt, 320 + kopfW) + 16, h);
  if (o.kopf) txt(s, Math.min(x0, 320 - kopfW) - 8, 30, o.kopf, { 'font-size': 18, fill: C.GRAU, 'font-weight': 600 });
  const xEq = x0 + sp.links; // Mitte des «=»
  const xOp = xEq + gr * 0.65 + sp.rOp + 30;
  let y = kopfH + 8;
  zeilen.forEach((z, i) => {
    const mm = m[i];
    const yb = y + Math.max(mm.l.auf, mm.r.auf);
    if (z.nr) txt(s, x0, yb, z.nr, { 'font-size': opGr(gr), fill: C.GRAU, 'font-weight': 600 });
    formel(s, xEq - gr * 0.65, yb, z.l, { gr, anker: 'end' });
    txt(s, xEq, yb, '=', { 'font-size': gr, 'text-anchor': 'middle' });
    formel(s, xEq + gr * 0.65, yb, z.r, { gr });
    if (z.op) {
      txt(s, xOp, yb, z.op, { 'font-size': opGr(gr), fill: C.GRAU, 'font-weight': 600 });
    }
    if (z.ergebnis) {
      const xa = xEq - gr * 0.65 - mm.l.w - 4, xb = xEq + gr * 0.65 + mm.r.w + 4, yu = yb + Math.max(mm.l.ab, mm.r.ab) + 3;
      line(s, xa, yu, xb, yu, { stroke: C.R, 'stroke-width': 2 });
      line(s, xa, yu + 4, xb, yu + 4, { stroke: C.R, 'stroke-width': 2 });
    }
    if (z.falsch) {
      const xa = xEq - gr * 0.65 - mm.l.w - 6, xb = xEq + gr * 0.65 + mm.r.w + 6;
      s.append(el('rect', { x: xa, y: yb - mm.l.auf - 4, width: xb - xa, height: mm.l.auf + Math.max(mm.l.ab, mm.r.ab) + 8, rx: 6, fill: 'none', stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
    }
    y += hoehen[i];
  });
  return s;
}

/**
 * Balkenwaage: Was links steht, wiegt gleich viel wie rechts. op = Schritt für beide Seiten.
 * Für Gleichungen (Bild deuten, Bild-Erklärung).
 */
export function waage(links: string, rechts: string, o: { op?: string; titel?: string; gr?: number } = {}): SVGSVGElement {
  let gr = o.gr ?? 24;
  while (Math.max(formelMass(links, gr).w, formelMass(rechts, gr).w) > 228 && gr > 16) gr -= 1;
  const ml = formelMass(links, gr), mr = formelMass(rechts, gr);
  const hoch = Math.max(ml.auf, mr.auf), tief = Math.max(ml.ab, mr.ab);
  const yBalken = 64, xL = 170, xR = 470;
  const yTeller = yBalken + 70 + hoch + tief;
  const h = Math.round(yTeller + 60 + (o.op ? 52 : 0));
  const s = blatt(h, o.titel ?? 'Waage');
  // Ständer und Balken
  s.append(el('polygon', { points: `320,${yBalken - 6} 296,${yTeller + 40} 344,${yTeller + 40}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 250, y: yTeller + 40, width: 140, height: 12, rx: 3, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.5 }));
  s.append(el('rect', { x: xL - 30, y: yBalken - 6, width: xR - xL + 60, height: 12, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  s.append(el('circle', { cx: 320, cy: yBalken, r: 7, fill: '#fff', stroke: '#555', 'stroke-width': 1.5 }));
  // Zeiger: Gleichgewicht
  line(s, 320, yBalken - 8, 320, yBalken - 34, { stroke: C.INK, 'stroke-width': 2.5 });
  txt(s, 320, yBalken - 40, '=', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700 });
  const teller = (x: number, ausdruck: string, m: { w: number }) => {
    line(s, x, yBalken, x - 70, yTeller, { stroke: '#555', 'stroke-width': 1.2 });
    line(s, x, yBalken, x + 70, yTeller, { stroke: '#555', 'stroke-width': 1.2 });
    s.append(el('path', { d: `M${x - 112},${yTeller} Q${x},${yTeller + 34} ${x + 112},${yTeller}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
    const bw = Math.max(m.w + 24, 70);
    s.append(el('rect', { x: x - bw / 2, y: yTeller - 12 - hoch - tief - 12, width: bw, height: hoch + tief + 18, rx: 8, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    formel(s, x, yTeller - 12 - tief - 6, ausdruck, { gr, anker: 'middle' });
  };
  teller(xL, links, ml);
  teller(xR, rechts, mr);
  if (o.op) {
    const pill = (x: number) => {
      const w = textBreite(o.op!, 20) + 28;
      s.append(el('rect', { x: x - w / 2, y: yTeller + 30, width: w, height: 34, rx: 17, fill: '#fff4cc', stroke: '#b8860b', 'stroke-width': 1.2 }));
      txt(s, x, yTeller + 54, o.op!, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700 });
    };
    pill(xL);
    pill(xR);
  }
  return s;
}
