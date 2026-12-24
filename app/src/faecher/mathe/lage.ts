// Freie Lage für Beschriftungen: sucht aus mehreren Kandidaten die Stelle, an der der Text
// keine Linie, keine Kante und keinen anderen Text berührt. Grund: Mit Zufallswerten wandern die Linien,
// eine feste Lage passt dann nicht immer (Bildkontrolle S11, 24.12.2026).
import { textBreite } from './formelsatz';

export interface Lage {
  x: number;
  /** Grundlinie des Texts */
  y: number;
  a?: 'start' | 'middle' | 'end';
}
type P = [number, number];
type Box = [number, number, number, number];

const HELLES_NETZ = new Set(['#e6eaf0', '#cfd6df', '#dbe4ee', '#dde3ea']);
const zahl = (e: Element, n: string) => Number(e.getAttribute(n) ?? 0);

/** Alle Strecken, die schon im Bild stehen (Linien, Umrisse, Kreise). Helle Netzlinien zählen nicht. */
function strecken(s: SVGSVGElement): [P, P][] {
  const out: [P, P][] = [];
  const zug = (p: P[], zu: boolean) => p.forEach((q, i) => { const n = p[i + 1] ?? (zu ? p[0] : undefined); if (n) out.push([q, n]); });
  s.querySelectorAll('line,polyline,polygon,circle,rect,path').forEach((e) => {
    const strich = e.getAttribute('stroke');
    if (e.closest('defs') || !strich || strich === 'none' || HELLES_NETZ.has(strich) || e.closest('[transform]')) return;
    if (e.tagName === 'line') out.push([[zahl(e, 'x1'), zahl(e, 'y1')], [zahl(e, 'x2'), zahl(e, 'y2')]]);
    else if (e.tagName === 'circle') zug(Array.from({ length: 36 }, (_, i): P => [zahl(e, 'cx') + zahl(e, 'r') * Math.cos((i * Math.PI) / 18), zahl(e, 'cy') + zahl(e, 'r') * Math.sin((i * Math.PI) / 18)]), true);
    else if (e.tagName === 'rect') { const x = zahl(e, 'x'), y = zahl(e, 'y'), w = zahl(e, 'width'), h = zahl(e, 'height'); zug([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true); }
    else if (e.tagName === 'path') {
      // Nur gerade Stücke: Bögen zählen hier nicht
      let p: P | null = null, m: P | null = null;
      for (const [, b, r] of (e.getAttribute('d') ?? '').matchAll(/([MLAZ])\s*([^A-Za-z]*)/g)) {
        if (b === 'Z') { if (p && m) out.push([p, m]); continue; }
        const z = r.trim().split(/[\s,]+/).map(Number), q: P = [z[z.length - 2], z[z.length - 1]];
        if (b === 'M') m = q;
        if (b === 'L' && p) out.push([p, q]);
        p = q;
      }
    } else {
      const z = (e.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number), p: P[] = [];
      for (let i = 0; i + 1 < z.length; i += 2) p.push([z[i], z[i + 1]]);
      zug(p, e.tagName === 'polygon');
    }
  });
  return out;
}

const kasten = (l: Lage, b: number, gr: number): Box => {
  const x0 = l.a === 'end' ? l.x - b : l.a === 'start' ? l.x : l.x - b / 2;
  return [x0, l.y - gr * 0.78, x0 + b, l.y + gr * 0.22];
};

/** Texte im Bild als Kästen. Gedrehte Texte (±90°) mit vertauschten Seiten, andere schräge Texte ungefähr. */
function texte(s: SVGSVGElement): Box[] {
  return [...s.querySelectorAll('text')].map((e) => {
    const gr = Number(e.getAttribute('font-size') ?? 15), b = textBreite(e.textContent ?? '', gr), x = zahl(e, 'x'), y = zahl(e, 'y');
    const k = kasten({ x, y, a: (e.getAttribute('text-anchor') as Lage['a']) ?? 'start' }, b, gr);
    const w = /rotate\(\s*(-?[\d.]+)/.exec(e.getAttribute('transform') ?? '');
    if (!w || Math.abs(Number(w[1])) < 20) return k;
    return [x - gr * 0.8, y - b / 2, x + gr * 0.3, y + b / 2];
  });
}

/** Länge der Strecke im Kasten (Liang-Barsky). */
function imKasten([a, b]: [P, P], [x0, y0, x1, y1]: Box): number {
  const d: P = [b[0] - a[0], b[1] - a[1]];
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return 0; } else if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p);
  }
  return t1 > t0 ? (t1 - t0) * Math.hypot(d[0], d[1]) + 1 : 0;
}

/** Unterbricht Linien hinter dem zuletzt gesetzten Text (NA: Linien durch Masszahlen unterbrechen). grund = Farbe der Fläche dahinter. */
export function freistellen(s: SVGSVGElement, grund = '#fff') {
  const t = s.lastElementChild!;
  t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', grund); t.setAttribute('stroke-width', '6');
}

/** Beste Lage für den Text t. Bei Gleichstand zählt die Reihenfolge der Kandidaten. */
export function freieLage(s: SVGSVGElement, t: string, kandidaten: Lage[], o: { gr: number; rand?: number }): Lage {
  const st = strecken(s), tx = texte(s), h = Number((s.dataset.blatt ?? '640 9999').split(' ')[1]), b = textBreite(t.replace(/^\*/, ''), o.gr) * 1.05, r = o.rand ?? 2;
  let best = kandidaten[0], wert = Infinity;
  for (const l of kandidaten) {
    const k = kasten(l, b, o.gr), g: Box = [k[0] - r, k[1] - r, k[2] + r, k[3] + r];
    let w = st.reduce((a, q) => a + imKasten(q, g), 0);
    for (const q of tx) { const dx = Math.min(g[2], q[2]) - Math.max(g[0], q[0]), dy = Math.min(g[3], q[3]) - Math.max(g[1], q[1]); if (dx > 0 && dy > 0) w += 200 + dx * dy; }
    if (k[0] < 4 || k[2] > 636 || k[1] < 2 || k[3] > h - 2) w += 1000;
    if (w < wert - 0.5) { best = l; wert = w; }
  }
  return best;
}
